// HUONG-DAN.md và TEP-MAU.md phải luôn khớp với mẫu dữ liệu và thông báo lỗi thật.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { kiemTra } from '../src/lib/kiem-tra.ts';
import { duongDanAnh, taoMau } from '../src/lib/mau.ts';
import { taoThuMuc } from './ho-tro.ts';

const huongDan = readFileSync('HUONG-DAN.md', 'utf8');
const tepMau = readFileSync('TEP-MAU.md', 'utf8');
const cacTruong = Object.keys(taoMau(duongDanAnh).shape);

/** Gia phả giả định trong một thư mục tạm, để làm theo các bài thực hành. */
function giaPhaThu() {
  const thuMuc = taoThuMuc({});
  cpSync('tests/du-lieu/nguoi', thuMuc, { recursive: true });
  const duongDan = (ma: string) => join(thuMuc, `${ma}.md`);
  return {
    ghi: (ma: string, noiDung: string) => writeFileSync(duongDan(ma), noiDung),
    xoa: (ma: string) => rmSync(duongDan(ma)),
    sua(ma: string, thay: Record<string, string>) {
      let noiDung = readFileSync(duongDan(ma), 'utf8');
      for (const [cu, moi] of Object.entries(thay)) {
        expect(noiDung).toContain(cu);
        noiDung = noiDung.replace(cu, moi);
      }
      writeFileSync(duongDan(ma), noiDung);
    },
    loi: () => kiemTra(thuMuc).loi.map((l) => `${l.tep} | ${l.vi_tri} | ${l.noi_dung}`),
  };
}

/** Điền giá trị vào tệp mẫu, giữ nguyên các ghi chú, giống cách Admin làm. */
const dienMau = (giaTri: Record<string, string>) =>
  Object.entries(giaTri).reduce(
    (noiDung, [truong, gt]) => noiDung.replace(new RegExp(`^${truong}:(?: "")?`, 'm'), `${truong}: ${gt}`),
    tepMau,
  );

const nguoiU = dienMau({
  ho_ten: '"Lưu Văn U"',
  gioi_tinh: '"nam"',
  tinh_trang: '"con_song"',
  nut_cha: '"ng-e005"',
  thu_tu: '3',
});

describe('tệp mẫu', () => {
  it('có đủ các trường, đúng thứ tự như Bảng 2 của hướng dẫn', () => {
    const trongMau = [...tepMau.matchAll(/^([a-z_]+):/gm)].map((k) => k[1]);
    const trongBang = [...huongDan.matchAll(/^\| `([a-z_]+)` \|/gm)].map((k) => k[1]);
    expect([...trongMau].sort()).toEqual([...cacTruong].sort());
    expect(trongBang).toEqual(trongMau);
  });

  it('báo lỗi nếu Admin quên điền trường bắt buộc', () => {
    const g = giaPhaThu();
    g.ghi('ng-u001', tepMau);
    const loi = g.loi().filter((l) => l.startsWith('ng-u001.md'));
    expect(loi.map((l) => l.split(' | ')[1])).toEqual(['ho_ten', 'gioi_tinh', 'tinh_trang']);
  });

  it.each([
    ['con', { nut_cha: '"ng-e005"', thu_tu: '3' }],
    ['con của người có hai vợ', { nut_cha: '"ng-d004"', thu_tu: '3', cha_me_con_lai: '"ng-m010"' }],
    ['vợ hoặc chồng', { vo_chong_cua: '"ng-c003"' }],
  ])('điền theo Bảng 3 cho %s thì không có lỗi', (_ten, quanHe) => {
    const g = giaPhaThu();
    g.ghi('ng-u001', dienMau({ ho_ten: '"Lưu Văn U"', gioi_tinh: '"nam"', tinh_trang: '"con_song"', ...quanHe }));
    expect(g.loi()).toEqual([]);
  });

  it('link tạo tệp mới chứa đúng tệp mẫu', () => {
    const link = /\[Tạo tệp cho người mới\]\((\S+)\)/.exec(huongDan)?.[1];
    const url = new URL(link!);
    expect(url.pathname).toBe('/hoannd/gia-pha-ho-luu/new/main/src/content/nguoi');
    expect(url.searchParams.get('value')).toBe(tepMau);
    // Quên đổi tên tệp thì bước kiểm tra phải báo lỗi.
    expect(url.searchParams.get('filename')).toBe('ng-.md');
    const g = giaPhaThu();
    g.ghi('ng-', nguoiU);
    expect(g.loi()).toEqual([expect.stringContaining('tên không đúng')]);
  });
});

it('các bài thực hành cho kết quả như Bảng 6', () => {
  const g = giaPhaThu();
  g.sua('ng-e005', { 'que_quan: "Nam Định"': 'que_quan: "Hà Nội"' });
  g.ghi('ng-u001', nguoiU);
  expect(g.loi()).toEqual([]);

  g.sua('ng-u001', { 'nut_cha: "ng-e005"': 'nut_cha: "ng-f006"', 'thu_tu: 3': 'thu_tu: 2' });
  expect(g.loi()).toEqual([]);

  g.sua('ng-u001', { 'gioi_tinh: "nam"': 'gioi_tinh: "trai"' });
  expect(g.loi()).toEqual([expect.stringContaining('ng-u001.md | gioi_tinh')]);

  g.xoa('ng-u001');
  expect(g.loi()).toEqual([]);
});

describe('phần 7: di chuyển Lưu Văn E từ B sang D', () => {
  it('đổi nut_cha và thu_tu thì không có lỗi', () => {
    const g = giaPhaThu();
    g.sua('ng-e005', { 'nut_cha: "ng-b002"': 'nut_cha: "ng-d004"', 'thu_tu: 1': 'thu_tu: 3' });
    expect(g.loi()).toEqual([]);
  });

  it('quên thu_tu thì bị báo trùng số', () => {
    const g = giaPhaThu();
    g.sua('ng-e005', { 'nut_cha: "ng-b002"': 'nut_cha: "ng-d004"' });
    expect(g.loi()).toEqual([expect.stringContaining('trùng số 1')]);
  });
});

describe('thông báo lỗi trong hướng dẫn là thông báo thật', () => {
  const bang5 = huongDan.slice(huongDan.indexOf('**Bảng 5.'), huongDan.indexOf('## 11.'));
  const cacThongBao = [...bang5.matchAll(/^\| `([^`]+)` \|/gm)].map((k) => k[1]!);
  const E = 'ng-e005';

  const tinhHuong: Record<string, (g: ReturnType<typeof giaPhaThu>) => void> = {
    'viết sai cú pháp': (g) => g.sua(E, { '"Lưu Văn E"': '"Lưu Văn E' }),
    'phải là một trong các giá trị': (g) => g.sua(E, { '"nam"': '"trai"' }),
    'trùng số 2 với ng-f006.md': (g) => g.ghi('ng-u001', nguoiU.replace('ng-e005', 'ng-b002').replace('thu_tu: 3', 'thu_tu: 2')),
    'không có người nào mang mã': (g) => g.sua(E, { '"ng-b002"': '"ng-b999"' }),
    'không phải là vợ hoặc chồng của': (g) => g.sua('ng-g007', { '"ng-d004"': '"ng-b002"', 'thu_tu: 1': 'thu_tu: 3' }),
    'chỉ một người đứng đầu cây được thiếu trường này': (g) => g.sua(E, { 'nut_cha: "ng-b002"\nthu_tu: 1\n': '' }),
    'không có tệp ảnh': (g) => g.sua(E, { 'gioi_tinh:': 'anh: "./anh/ng-e005.jpg"\ngioi_tinh:' }),
    'tên không đúng': (g) => g.ghi('Bình', nguoiU),
  };

  it('mỗi dòng của Bảng 5 có một tình huống', () => {
    expect(cacThongBao).toEqual(Object.keys(tinhHuong));
  });

  it.each(cacThongBao)('%s', (thongBao) => {
    const g = giaPhaThu();
    tinhHuong[thongBao]!(g);
    expect(g.loi().join('\n')).toContain(thongBao);
  });

  it('Hình 9', () => {
    const g = giaPhaThu();
    g.sua(E, { '"nam"': '"trai"' });
    const [tep, viTri, noiDung] = g.loi()[0]!.split(' | ');
    expect(huongDan).toContain(`\`\`\`text\n${tep}\n${viTri}: ${noiDung}\n\`\`\``);
  });
});

it('mọi link và hình trong hướng dẫn trỏ tới tệp hoặc mục có thật', () => {
  const cacMuc = [...huongDan.matchAll(/^#+ (.+)$/gm)].map(([, ten]) =>
    `#${ten!.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replaceAll(' ', '-')}`,
  );
  const ngoaiMa = huongDan.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`(?!\])/g, '');
  const cacLink = [...ngoaiMa.matchAll(/\]\((?!https?:)([^)]+)\)/g)].map((k) => k[1]!);
  expect(cacLink.length).toBeGreaterThan(20);
  expect(cacLink.filter((l) => (l.startsWith('#') ? !cacMuc.includes(l) : !existsSync(l)))).toEqual([]);
});
