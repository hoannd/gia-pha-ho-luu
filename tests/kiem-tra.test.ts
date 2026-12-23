import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { kiemTra } from '../src/lib/kiem-tra.ts';
import { hopLe, taoThuMuc, tep } from './ho-tro.ts';

/** Thêm hoặc thay tệp trong gia phả hợp lệ, rồi trả về lỗi dạng "tệp | vị trí | nội dung". */
const loiKhi = (thayDoi: Record<string, string>) =>
  kiemTra(taoThuMuc({ ...hopLe, ...thayDoi })).loi.map((l) => [l.tep, l.vi_tri, l.noi_dung].join(' | '));

const co = (...phan: string[]) => expect.stringMatching(new RegExp(`^${phan.join('.*')}`));

it('gia phả hợp lệ không có lỗi', () => {
  expect(loiKhi({})).toEqual([]);
});

// Mỗi khối dưới đây là một dòng của Bảng 4 trong kế hoạch thực hiện.
describe('thiếu trường bắt buộc hoặc sai giá trị', () => {
  it('báo đúng tệp và trường', () => {
    expect(loiKhi({ 'ng-b1.md': tep({ ho_ten: null, gioi_tinh: 'abc', nut_cha: 'ng-a1', thu_tu: 1 }) })).toEqual([
      'ng-b1.md | ho_ten | thiếu trường bắt buộc này',
      'ng-b1.md | gioi_tinh | phải là một trong các giá trị: nam, nu, khong_ro',
    ]);
  });

  it('tệp sai mẫu không kéo theo lỗi ở tệp của con và của vợ', () => {
    expect(loiKhi({ 'ng-a1.md': tep({ gioi_tinh: 'abc' }) })).toHaveLength(1);
  });

  it('ngày không có thật vẫn bị báo khi quên dấu ngoặc kép', () => {
    const noiDung = tep().replace('---\nho_ten', '---\nngay_sinh: 1950-02-30\nho_ten');
    expect(loiKhi({ 'ng-a1.md': noiDung })).toEqual([co('ng-a1.md \\| ngay_sinh', 'ngày có thật')]);
  });
});

describe('phần thông tin viết sai', () => {
  it.each([
    ['không có hai dòng ---', 'Lưu Văn A', 'ng-a1.md \\|', 'không thấy phần thông tin'],
    ['tệp trống', '', 'ng-a1.md \\|', 'không thấy phần thông tin'],
    ['phần thông tin trống', '---\n\n---\n', 'ng-a1.md \\| ho_ten', 'thiếu trường'],
    ['chỉ có chữ', '---\nLưu Văn A\n---\n', 'ng-a1.md \\|', 'ten_truong: giá trị'],
    ['trường ghi hai lần', tep().replace('---\nho', '---\nho_ten: "B"\nho'), 'ng-a1.md \\| dòng 3', 'hai lần'],
    ['thiếu dấu ngoặc kép', '---\nho_ten: "A\ngioi_tinh: "nam"\n---\n', 'ng-a1.md \\| dòng \\d', 'sai cú pháp'],
  ])('%s', (_ten, noiDung, ...phan) => {
    expect(loiKhi({ 'ng-a1.md': noiDung })[0]).toEqual(co(...phan));
  });

  it('nhận tệp lưu trên Windows (CRLF và BOM)', () => {
    expect(loiKhi({ 'ng-a1.md': `\uFEFF${tep().replaceAll('\n', '\r\n')}` })).toEqual([]);
  });

  it('nhận dòng --- trong phần văn bản', () => {
    expect(loiKhi({ 'ng-a1.md': tep({}, '\nĐoạn một\n\n---\n\nĐoạn hai\n') })).toEqual([]);
  });
});

it('trường lạ', () => {
  expect(loiKhi({ 'ng-a1.md': tep({ so_dien_thoai: 'x', zalo: 'y' }) })).toEqual([
    co('ng-a1.md \\| so_dien_thoai', 'không có trong mẫu'),
    co('ng-a1.md \\| zalo', 'không có trong mẫu'),
  ]);
});

describe('quan hệ trỏ tới người không tồn tại', () => {
  it.each([
    ['nut_cha', { nut_cha: 'ng-x999', thu_tu: 1 }],
    ['vo_chong_cua', { vo_chong_cua: 'ng-x999' }],
    ['cha_me_con_lai', { nut_cha: 'ng-a1', thu_tu: 9, cha_me_con_lai: 'ng-x999' }],
  ])('%s', (truong, quanHe) => {
    expect(loiKhi({ 'ng-m1.md': tep(quanHe) })).toEqual([co(`ng-m1.md \\| ${truong}`, 'không có người nào', 'ng-x999')]);
  });

  it('xóa một người đang có con và có vợ', () => {
    const { 'ng-a1.md': _xoa, ...conLai } = hopLe;
    const loi = kiemTra(taoThuMuc(conLai)).loi.map((l) => l.tep);
    expect(loi).toEqual(expect.arrayContaining(['ng-b1.md', 'ng-c1.md', 'ng-h1.md']));
  });
});

it('quan hệ trỏ tới người đến từ họ khác', () => {
  expect(loiKhi({ 'ng-b1.md': tep({ nut_cha: 'ng-h1', thu_tu: 1 }) })).toEqual([
    co('ng-b1.md \\| nut_cha', 'họ khác', '"ng-a1"'),
  ]);
  expect(loiKhi({ 'ng-m1.md': tep({ vo_chong_cua: 'ng-h1' }) })).toEqual([
    co('ng-m1.md \\| vo_chong_cua', 'họ khác', '"ng-a1"'),
  ]);
});

describe('số node gốc', () => {
  it('có nhiều hơn một', () => {
    expect(loiKhi({ 'ng-m1.md': tep() })).toEqual([
      co('ng-a1.md \\| nut_cha', 'ng-m1 cũng thiếu'),
      co('ng-m1.md \\| nut_cha', 'ng-a1 cũng thiếu'),
    ]);
  });

  it('không có', () => {
    expect(kiemTra(taoThuMuc({})).loi).toEqual([
      expect.objectContaining({ noi_dung: expect.stringContaining('không có người đứng đầu cây') }),
    ]);
  });
});

describe('vòng lặp', () => {
  it('người cha trở thành con của người cháu', () => {
    const loi = loiKhi({ 'ng-b1.md': tep({ nut_cha: 'ng-e1', thu_tu: 1 }) });
    expect(loi).toEqual([
      co('ng-b1.md \\| nut_cha', 'vòng lặp', 'ng-b1 → ng-e1 → ng-b1'),
      co('ng-e1.md \\| nut_cha', 'vòng lặp', 'ng-b1 → ng-e1 → ng-b1'),
    ]);
  });

  it('người đứng đầu cây trở thành con của người cháu', () => {
    const loi = loiKhi({ 'ng-a1.md': tep({ nut_cha: 'ng-e1', thu_tu: 1 }) });
    expect(loi.filter((l) => l.includes('vòng lặp'))).toHaveLength(3);
    // C là con của A nhưng không nằm trong vòng.
    expect(loi.some((l) => l.startsWith('ng-c1.md'))).toBe(false);
  });

  it.each(['nut_cha', 'vo_chong_cua'])('%s trỏ tới chính người đó', (truong) => {
    expect(loiKhi({ 'ng-c1.md': tep({ [truong]: 'ng-c1', thu_tu: 2 }) })).toEqual([
      co(`ng-c1.md \\| ${truong}`, 'chính người này'),
    ]);
  });
});

it('có cả nut_cha và vo_chong_cua', () => {
  expect(loiKhi({ 'ng-c1.md': tep({ nut_cha: 'ng-a1', thu_tu: 2, vo_chong_cua: 'ng-b1' }) })).toEqual([
    co('ng-c1.md \\| vo_chong_cua', 'không dùng cùng lúc'),
  ]);
});

describe('cha_me_con_lai', () => {
  it('nhận vợ hoặc chồng của người trong nut_cha', () => {
    expect(loiKhi({ 'ng-c1.md': tep({ nut_cha: 'ng-a1', thu_tu: 2, cha_me_con_lai: 'ng-h1' }) })).toEqual([]);
  });

  it('từ chối người không cùng node', () => {
    expect(loiKhi({ 'ng-e1.md': tep({ nut_cha: 'ng-b1', thu_tu: 1, cha_me_con_lai: 'ng-h1' }) })).toEqual([
      co('ng-e1.md \\| cha_me_con_lai', '"ng-h1" không phải là vợ hoặc chồng của "ng-b1"'),
    ]);
  });
});

it('trùng thứ tự', () => {
  expect(loiKhi({ 'ng-c1.md': tep({ nut_cha: 'ng-a1', thu_tu: 1 }) })).toEqual([
    'ng-c1.md | thu_tu | trùng số 1 với ng-b1.md',
  ]);
  expect(
    loiKhi({
      'ng-m1.md': tep({ vo_chong_cua: 'ng-a1', thu_tu: 1 }),
      'ng-n1.md': tep({ vo_chong_cua: 'ng-a1', thu_tu: 1 }),
    }),
  ).toEqual(['ng-n1.md | thu_tu | trùng số 1 với ng-m1.md']);
});

describe('link và ảnh', () => {
  it.each([
    ['link tới người khác', '[B](./ng-b1.md)'],
    ['link không có ./', '[B](ng-b1.md)'],
    ['link tới một mục của trang khác', '[B](./ng-b1.md#gia-dinh)'],
    ['link tới website khác', '[X](https://example.com/ng-x999.md)'],
    ['chữ giống link trong đoạn mã', '`[B](./ng-x999.md)`'],
  ])('nhận %s', (_ten, vanBan) => {
    expect(loiKhi({ 'ng-a1.md': tep({}, vanBan) })).toEqual([]);
  });

  it.each([
    ['link tới người không có', '[X](./ng-x999.md)', 'không trỏ tới người nào'],
    ['link kiểu tham chiếu', '[X][1]\n\n[1]: ./ng-x999.md', 'không trỏ tới người nào'],
    ['link tới địa chỉ trên website', '[B](/gia-pha-ho-luu/nguoi/ng-b1/)', 'không trỏ tới người nào'],
    ['link ra ngoài thư mục', '[X](../../../README.md)', 'không trỏ tới người nào'],
    ['link có ký tự hỏng', '[X](./%E0%A4%A.md)', 'không trỏ tới người nào'],
    ['ảnh không có', '![X](./anh/x.jpg)', 'không có tệp ảnh'],
    ['ảnh ngoài thư mục anh', '![X](./x.jpg)', 'không nằm trong thư mục "anh"'],
    ['link tới ảnh, thiếu dấu !', '[X](./anh/x.jpg)', 'viết thêm dấu !'],
    ['link Zalo', '[Zalo](https://zalo.me/0000)', 'số điện thoại hoặc link Zalo'],
    ['link gọi điện', '[Gọi](tel:0000)', 'số điện thoại hoặc link Zalo'],
  ])('từ chối %s', (_ten, vanBan, noiDung) => {
    expect(loiKhi({ 'ng-a1.md': tep({}, vanBan) })).toEqual([co('ng-a1.md \\| dòng \\d+', noiDung)]);
  });

  it('báo đúng số dòng trong tệp', () => {
    // Phần thông tin dài 5 dòng, link nằm ở dòng thứ 3 của phần văn bản.
    expect(loiKhi({ 'ng-a1.md': tep({}, 'Một\n\n[X](./ng-x999.md)') })).toEqual([co('ng-a1.md \\| dòng 8 ')]);
  });

  it('ảnh chân dung phải có thật, đúng chữ hoa và chữ thường', () => {
    const thuMuc = taoThuMuc({ ...hopLe, 'ng-a1.md': tep({ anh: './anh/ng-a1.jpg' }) });
    writeFileSync(join(thuMuc, 'anh', 'NG-A1.jpg'), '');
    expect(kiemTra(thuMuc).loi).toEqual([expect.objectContaining({ tep: 'ng-a1.md', vi_tri: 'anh' })]);
    writeFileSync(join(thuMuc, 'anh', 'ng-a1.jpg'), '');
    expect(kiemTra(thuMuc).loi).toEqual([]);
  });
});

it.each(['NG-B2.md', 'luu-van-b.md', 'ng-b2.MD', 'ng-b2.txt', 'ng-ă2.md'])('tên tệp sai: %s', (ten) => {
  expect(loiKhi({ [ten]: tep() })).toEqual([co(`${ten} \\|`, 'tên không đúng')]);
});

it('lệnh kiem-tra dừng với mã lỗi 1 khi dữ liệu sai, và 0 khi đúng', () => {
  const chay = (cacTep: Record<string, string>) =>
    spawnSync(process.execPath, ['src/lib/chay-kiem-tra.ts', taoThuMuc(cacTep)], { encoding: 'utf8' });

  const dung = chay(hopLe);
  expect([dung.status, dung.stdout]).toEqual([0, 'Đã kiểm tra 5 người. Không có lỗi.\n']);

  const sai = chay({ ...hopLe, 'ng-b1.md': tep({ nut_cha: 'ng-x999', thu_tu: 1 }) });
  expect(sai.status).toBe(1);
  expect(sai.stderr).toContain('\nng-b1.md\n  - nut_cha: không có người nào mang mã "ng-x999"');
});
