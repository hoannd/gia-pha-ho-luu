// Dựng cây gia phả từ danh sách người. Dữ liệu phải qua kiem-tra.ts trước.

/** Các trường cần để dựng cây. Người thật có thêm các trường khác trong mau.ts. */
export interface QuanHe {
  ma: string;
  nut_cha?: string | undefined;
  thu_tu?: number | undefined;
  vo_chong_cua?: string | undefined;
}

/** Một node: một người thuộc dòng họ, cùng vợ hoặc chồng của người đó (D4). */
export interface Nut<T extends QuanHe> {
  nguoi: T;
  vo_chong: T[];
  cac_con: Nut<T>[];
}

/** Theo thu_tu; người không ghi thu_tu đứng sau, rồi xếp theo mã. */
const theoThuTu = (a: QuanHe, b: QuanHe) => {
  const [x, y] = [a.thu_tu ?? Number.MAX_SAFE_INTEGER, b.thu_tu ?? Number.MAX_SAFE_INTEGER];
  if (x !== y) return x - y;
  return a.ma < b.ma ? -1 : 1;
};

/** Trả về node gốc của cây. */
export function dungCay<T extends QuanHe>(danhSach: readonly T[]): Nut<T> {
  const conCua = new Map<string, T[]>();
  const voChongCua = new Map<string, T[]>();
  const goc: T[] = [];
  const them = (nhom: Map<string, T[]>, ma: string, nguoi: T) => {
    const daCo = nhom.get(ma);
    if (daCo) daCo.push(nguoi);
    else nhom.set(ma, [nguoi]);
  };

  for (const nguoi of danhSach) {
    if (nguoi.vo_chong_cua) them(voChongCua, nguoi.vo_chong_cua, nguoi);
    else if (nguoi.nut_cha) them(conCua, nguoi.nut_cha, nguoi);
    else goc.push(nguoi);
  }

  const [nguoiGoc] = goc;
  if (!nguoiGoc || goc.length > 1) {
    throw new Error(`Cây phải có đúng một node gốc, nhưng có ${goc.length}.`);
  }

  let soNguoi = 0;
  const taoNut = (nguoi: T): Nut<T> => {
    const vo_chong = (voChongCua.get(nguoi.ma) ?? []).sort(theoThuTu);
    soNguoi += 1 + vo_chong.length;
    return { nguoi, vo_chong, cac_con: (conCua.get(nguoi.ma) ?? []).sort(theoThuTu).map(taoNut) };
  };
  const cay = taoNut(nguoiGoc);

  // Người nằm trong vòng lặp, hoặc trỏ tới mã không có, không nối được vào gốc.
  if (soNguoi !== danhSach.length) {
    throw new Error(`Có ${danhSach.length - soNguoi} người không nối được vào cây.`);
  }
  return cay;
}

export const soDoi = <T extends QuanHe>(nut: Nut<T>): number => 1 + Math.max(0, ...nut.cac_con.map(soDoi));
