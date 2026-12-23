// Kiểm tra dữ liệu gia phả trước khi render: từng tệp có đúng mẫu không (mau.ts),
// và các tệp có khớp với nhau không (quan hệ, link, ảnh).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markdownToMdast } from 'satteri';
import { parseDocument } from 'yaml';
import { docLink } from './link.ts';
import { DANG_MA, duongDanAnh, taoMau, type DuLieuNguoi } from './mau.ts';

export interface Loi {
  /** Tên tệp trong thư mục nguoi, ví dụ "ng-b002.md". */
  tep: string;
  /** Tên trường, hoặc "dòng 12" với lỗi trong phần văn bản. */
  vi_tri?: string;
  noi_dung: string;
}

export type Nguoi = DuLieuNguoi & { ma: string };

export interface KetQua {
  nguoi: Nguoi[];
  loi: Loi[];
}

const mau = taoMau(duongDanAnh);
const CAC_TRUONG = Object.keys(mau.shape).join(', ');

// Cùng cách nhận ra phần thông tin với Astro: nằm giữa hai dòng ---.
const PHAN_THONG_TIN = /(?:^\uFEFF?|^\s*\n)---([\s\S]*?\n)---/;

export function kiemTra(thuMuc: string): KetQua {
  const loi: Loi[] = [];
  const { cacMa, cacAnh } = lietKe(thuMuc, loi);

  const nguoi: Nguoi[] = [];
  for (const ma of cacMa) {
    const tep = `${ma}.md`;
    const { thongTin, vanBan, dongDau } = tachTep(readFileSync(join(thuMuc, tep), 'utf8'));
    const duLieu = docThongTin(tep, thongTin, loi);
    if (duLieu) nguoi.push({ ...duLieu, ma });
    kiemTraLink(tep, vanBan, dongDau, cacMa, cacAnh, loi);
  }

  kiemTraQuanHe(nguoi, cacMa, loi);
  for (const { ma, anh } of nguoi) {
    if (anh && !cacAnh.has(anh.slice('./anh/'.length))) {
      loi.push({ tep: `${ma}.md`, vi_tri: 'anh', noi_dung: khongCoAnh(anh) });
    }
  }

  loi.sort((a, b) => (a.tep < b.tep ? -1 : a.tep > b.tep ? 1 : 0));
  return { nguoi, loi };
}

const khongCoAnh = (duongDan: string) =>
  `không có tệp ảnh "${duongDan}". Kiểm tra lại tên tệp, chữ hoa và chữ thường`;

/** Liệt kê mã của mọi người và tên của mọi ảnh. */
function lietKe(thuMuc: string, loi: Loi[]) {
  const cacMa = new Set<string>();
  let cacAnh = new Set<string>();
  const tenTep = (duongDan: string) =>
    readdirSync(duongDan, { withFileTypes: true })
      .filter((muc) => !muc.name.startsWith('.'))
      .sort((a, b) => (a.name < b.name ? -1 : 1));

  for (const muc of tenTep(thuMuc)) {
    if (muc.isDirectory() && muc.name === 'anh') {
      cacAnh = new Set(tenTep(join(thuMuc, 'anh')).map((anh) => anh.name));
    } else if (muc.isFile() && muc.name.endsWith('.md') && DANG_MA.test(muc.name.slice(0, -3))) {
      cacMa.add(muc.name.slice(0, -3));
    } else {
      loi.push({
        tep: muc.name,
        noi_dung:
          'tên không đúng. Mỗi người là một tệp có tên dạng "ng-a001.md" (chữ thường, không dấu), ảnh nằm trong thư mục "anh"',
      });
    }
  }
  return { cacMa, cacAnh };
}

function tachTep(noiDung: string) {
  const khop = PHAN_THONG_TIN.exec(noiDung);
  const ketThuc = khop ? khop.index + khop[0].length : 0;
  return {
    thongTin: khop?.[1],
    vanBan: noiDung.slice(ketThuc),
    /** Số dòng đứng trước phần văn bản, để báo đúng số dòng trong tệp. */
    dongDau: noiDung.slice(0, ketThuc).split('\n').length - 1,
  };
}

/** Đọc phần thông tin và so với mẫu. Trả về undefined nếu có lỗi. */
function docThongTin(tep: string, thongTin: string | undefined, loi: Loi[]) {
  if (thongTin === undefined) {
    loi.push({ tep, noi_dung: 'không thấy phần thông tin. Phần này nằm ở đầu tệp, giữa hai dòng ---' });
    return undefined;
  }

  const yaml = parseDocument(thongTin, { schema: 'core', merge: true });
  const [loiYaml] = yaml.errors;
  if (loiYaml) {
    const dong = loiYaml.linePos?.[0].line;
    loi.push({
      tep,
      ...(dong && { vi_tri: `dòng ${dong}` }),
      noi_dung:
        loiYaml.code === 'DUPLICATE_KEY'
          ? 'trường này được ghi hai lần'
          : 'viết sai cú pháp. Kiểm tra dấu hai chấm, dấu ngoặc kép và khoảng trắng ở dòng này và dòng ngay trên',
    });
    return undefined;
  }

  const ketQua = mau.safeParse(yaml.toJS() ?? {});
  if (ketQua.success) return ketQua.data;
  for (const vanDe of ketQua.error.issues) {
    if (vanDe.code === 'unrecognized_keys') {
      for (const truong of vanDe.keys) {
        loi.push({ tep, vi_tri: truong, noi_dung: `trường này không có trong mẫu. Các trường được dùng: ${CAC_TRUONG}` });
      }
    } else if (vanDe.path.length === 0) {
      loi.push({ tep, noi_dung: 'phần thông tin phải gồm các dòng dạng "ten_truong: giá trị"' });
    } else {
      loi.push({ tep, vi_tri: vanDe.path.join('.'), noi_dung: vanDe.message });
    }
  }
  return undefined;
}

/**
 * Kiểm tra quan hệ giữa các tệp. `cacMa` gồm cả tệp sai mẫu, để một tệp sai
 * không kéo theo lỗi "không có tệp" ở các tệp khác.
 */
function kiemTraQuanHe(nguoi: Nguoi[], cacMa: Set<string>, loi: Loi[]) {
  const theoMa = new Map(nguoi.map((n) => [n.ma, n]));
  const bao = (n: Nguoi, vi_tri: keyof Nguoi, noi_dung: string) =>
    loi.push({ tep: `${n.ma}.md`, vi_tri, noi_dung });

  for (const n of nguoi) {
    for (const truong of ['nut_cha', 'vo_chong_cua'] as const) {
      const ma = n[truong];
      if (!ma) continue;
      const voChongCua = theoMa.get(ma)?.vo_chong_cua;
      if (!cacMa.has(ma)) {
        bao(n, truong, `không có người nào mang mã "${ma}"`);
      } else if (ma === n.ma) {
        bao(n, truong, 'không được trỏ tới chính người này');
      } else if (voChongCua) {
        bao(n, truong, `"${ma}" là vợ hoặc chồng đến từ họ khác. Hãy ghi mã của người thuộc dòng họ: "${voChongCua}"`);
      }
    }

    const conLai = n.cha_me_con_lai;
    if (conLai && !cacMa.has(conLai)) {
      bao(n, 'cha_me_con_lai', `không có người nào mang mã "${conLai}"`);
    } else if (conLai && theoMa.has(conLai) && theoMa.get(conLai)?.vo_chong_cua !== n.nut_cha) {
      bao(n, 'cha_me_con_lai', `"${conLai}" không phải là vợ hoặc chồng của "${n.nut_cha}" (người trong nut_cha)`);
    }
  }

  kiemTraThuTu(nguoi, bao);
  kiemTraVongLap(nguoi, theoMa, bao);

  const goc = nguoi.filter((n) => !n.nut_cha && !n.vo_chong_cua);
  if (goc.length > 1) {
    for (const n of goc) {
      const khac = goc.filter((g) => g !== n).map((g) => g.ma);
      bao(n, 'nut_cha', `chỉ một người đứng đầu cây được thiếu trường này, nhưng ${khac.join(', ')} cũng thiếu`);
    }
  } else if (goc.length === 0 && nguoi.length === cacMa.size) {
    // Nếu còn tệp sai mẫu, người đứng đầu có thể nằm trong tệp đó, nên chưa báo.
    loi.push({ tep: '(cả gia phả)', noi_dung: 'không có người đứng đầu cây, tức là người không có nut_cha và vo_chong_cua' });
  }
}

type Bao = (n: Nguoi, vi_tri: keyof Nguoi, noi_dung: string) => void;

/** Hai anh em, hoặc hai vợ chồng của cùng một người, không được trùng thu_tu. */
function kiemTraThuTu(nguoi: Nguoi[], bao: Bao) {
  const daCo = new Map<string, Nguoi>();
  for (const n of nguoi) {
    if (n.thu_tu === undefined) continue;
    const khoa = `${n.nut_cha ? 'con' : 'vo_chong'} ${n.nut_cha ?? n.vo_chong_cua} ${n.thu_tu}`;
    const truoc = daCo.get(khoa);
    if (truoc) bao(n, 'thu_tu', `trùng số ${n.thu_tu} với ${truoc.ma}.md`);
    else daCo.set(khoa, n);
  }
}

/** Đi từ mỗi người lên theo nut_cha. Gặp lại người đã đi qua là có vòng lặp. */
function kiemTraVongLap(nguoi: Nguoi[], theoMa: Map<string, Nguoi>, bao: Bao) {
  const daXet = new Set<string>();
  for (const batDau of nguoi) {
    const duong: Nguoi[] = [];
    let n: Nguoi | undefined = batDau;
    while (n && !daXet.has(n.ma)) {
      daXet.add(n.ma);
      duong.push(n);
      n = n.nut_cha ? theoMa.get(n.nut_cha) : undefined;
    }
    const dau = n ? duong.indexOf(n) : -1;
    // Vòng một người đã được báo là "trỏ tới chính người này".
    if (dau === -1 || duong.length - dau < 2) continue;
    const vong = [...duong.slice(dau), duong[dau]!].map((v) => v.ma).join(' → ');
    for (const v of duong.slice(dau)) {
      bao(v, 'nut_cha', `tạo thành vòng lặp, một người trở thành con cháu của chính mình: ${vong}`);
    }
  }
}

interface NutMarkdown {
  type: string;
  url?: string;
  position?: { start: { line: number } } | undefined;
  children?: NutMarkdown[];
}

/** Kiểm tra mọi link và ảnh trong phần văn bản. */
function kiemTraLink(
  tep: string,
  vanBan: string,
  dongDau: number,
  cacMa: Set<string>,
  cacAnh: Set<string>,
  loi: Loi[],
) {
  const xet = (nut: NutMarkdown) => {
    if (nut.url !== undefined) {
      const noi_dung = loiCuaLink(nut.type, nut.url, cacMa, cacAnh);
      const dong = dongDau + (nut.position?.start.line ?? 1);
      if (noi_dung) loi.push({ tep, vi_tri: `dòng ${dong}`, noi_dung });
    }
    nut.children?.forEach(xet);
  };
  xet(markdownToMdast(vanBan) as NutMarkdown);
}

function loiCuaLink(loaiNut: string, url: string, cacMa: Set<string>, cacAnh: Set<string>) {
  if (/^tel:|^(?:https?:)?\/\/(?:[^/]*\.)?zalo\.me(?:[/?#]|$)/i.test(url)) {
    return 'không được ghi số điện thoại hoặc link Zalo vào gia phả';
  }
  const link = docLink(url);
  if (link.loai === 'ngoai') return undefined;
  // Ảnh viết ![chữ](./anh/...), link viết [chữ](./ng-....md). Phần định nghĩa của
  // link kiểu tham chiếu ([1]: ...) dùng được cho cả hai.
  if (link.loai === 'anh' && loaiNut !== 'link') {
    return cacAnh.has(link.ten) ? undefined : khongCoAnh(url);
  }
  if (link.loai === 'anh') return `muốn chèn ảnh "${url}" thì viết thêm dấu ! ở trước: ![chữ](${url})`;
  if (loaiNut === 'image') return `ảnh "${url}" không nằm trong thư mục "anh"`;
  if (link.loai === 'nguoi' && cacMa.has(link.ma)) return undefined;
  return `link "${url}" không trỏ tới người nào. Link đúng có dạng "./ng-a001.md"`;
}
