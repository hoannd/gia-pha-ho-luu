// Chữ hiện trên website cho các giá trị trong tệp Markdown.
import type { DuLieuNguoi } from './mau.ts';

const KHONG_RO = 'Không rõ';

export const GIOI_TINH: Record<DuLieuNguoi['gioi_tinh'], string> = {
  nam: 'Nam',
  nu: 'Nữ',
  khong_ro: KHONG_RO,
};

export const TINH_TRANG: Record<DuLieuNguoi['tinh_trang'], string> = {
  con_song: 'Còn sống',
  da_chet: 'Đã mất',
  khong_ro: KHONG_RO,
};

/** "1950-03-12" thành "12/03/1950", "1950-03" thành "03/1950". */
export const ngaySinh = (ngay: string | undefined) =>
  !ngay || ngay === 'khong_ro' ? KHONG_RO : ngay.split('-').reverse().join('/');

export const namSinh = (ngay: string | undefined) =>
  !ngay || ngay === 'khong_ro' ? KHONG_RO : ngay.slice(0, 4);

export const coHoacKhongRo = (vanBan: string | undefined) => vanBan ?? KHONG_RO;

/** "B và H", hoặc "D, M và N". */
export const noiTen = (cacTen: string[]) =>
  new Intl.ListFormat('vi', { type: 'conjunction' }).format(cacTen);
