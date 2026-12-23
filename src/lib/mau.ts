// Mẫu dữ liệu của một người, theo Bảng 4 của tài liệu yêu cầu.
// Astro (src/content.config.ts) và bước kiểm tra (kiem-tra.ts) dùng chung mẫu này.
import { z } from 'astro/zod';

export const DANG_MA = /^ng-[a-z0-9]+$/;
export const DANG_ANH = /^\.\/anh\/[^/]+\.(?:jpe?g|png|webp)$/i;

/** Thông báo cho một trường: thiếu trường, hoặc có trường nhưng sai giá trị. */
const baoLoi = (saiGiaTri: string) => ({
  error: (loi: { input?: unknown }) =>
    loi.input === undefined || loi.input === null ? 'thiếu trường bắt buộc này' : saiGiaTri,
});

/** Trường không bắt buộc: để trống cũng được coi là không ghi. */
const khongBatBuoc = <T extends z.ZodType>(kieu: T) =>
  z.preprocess((giaTri) => (giaTri === null || giaTri === '' ? undefined : giaTri), kieu.optional());

const vanBan = z.string(baoLoi('phải là văn bản')).trim().min(1, 'không được để trống');

const ma = z
  .string(baoLoi('phải là mã của một người, ví dụ "ng-a001"'))
  .regex(DANG_MA, 'phải là mã của một người, ví dụ "ng-a001", không có đuôi .md');

function laNgayDung(giaTri: string): boolean {
  if (giaTri === 'khong_ro') return true;
  const phan = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(giaTri);
  if (!phan) return false;
  const [nam, thang, ngay] = [Number(phan[1]), Number(phan[2] ?? 1), Number(phan[3] ?? 1)];
  // Date tự chuyển ngày không có thật sang tháng khác (30/02 thành 02/03), nên phải so lại.
  const d = new Date(0);
  d.setUTCFullYear(nam, thang - 1, ngay);
  return d.getUTCFullYear() === nam && d.getUTCMonth() === thang - 1;
}

// Nếu Admin quên dấu ngoặc kép, YAML đọc 1950 thành số và 1950-03-12 thành Date.
const ngay = z.preprocess(
  (giaTri) => {
    if (typeof giaTri === 'number') return String(giaTri).padStart(4, '0');
    if (giaTri instanceof Date) return giaTri.toISOString().slice(0, 10);
    return giaTri;
  },
  z
    .string()
    .refine(laNgayDung, 'phải là ngày có thật, dạng "1950-03-12", "1950-03", "1950" hoặc "khong_ro"'),
);

const luaChon = <const T extends readonly [string, ...string[]]>(cacGiaTri: T) =>
  z.enum(cacGiaTri, baoLoi(`phải là một trong các giá trị: ${cacGiaTri.join(', ')}`));

/** Mẫu cho ảnh khi chỉ kiểm tra dữ liệu. Khi render, Astro truyền vào image(). */
export const duongDanAnh = z
  .string(baoLoi('phải là đường dẫn tới ảnh'))
  .regex(DANG_ANH, 'phải có dạng "./anh/ng-a001.jpg" (đuôi jpg, jpeg, png hoặc webp)');

export const taoMau = <T extends z.ZodType>(anh: T) =>
  z
    .strictObject({
      ho_ten: vanBan,
      anh: khongBatBuoc(anh),
      ngay_sinh: khongBatBuoc(ngay),
      gioi_tinh: luaChon(['nam', 'nu', 'khong_ro']),
      noi_sinh: khongBatBuoc(vanBan),
      que_quan: khongBatBuoc(vanBan),
      tinh_trang: luaChon(['con_song', 'da_chet', 'khong_ro']),
      nut_cha: khongBatBuoc(ma),
      thu_tu: khongBatBuoc(
        z
          .int(baoLoi('phải là số nguyên, bắt đầu từ 1, không có dấu ngoặc kép'))
          .min(1, 'phải là số nguyên, bắt đầu từ 1'),
      ),
      vo_chong_cua: khongBatBuoc(ma),
      cha_me_con_lai: khongBatBuoc(ma),
    })
    .superRefine((nguoi, ctx) => {
      const them = (truong: string, message: string) =>
        ctx.addIssue({ code: 'custom', path: [truong], message });

      if (nguoi.nut_cha && nguoi.vo_chong_cua) {
        them('vo_chong_cua', 'không dùng cùng lúc với nut_cha, vì một người chỉ nằm ở một chỗ trong cây');
      }
      if (nguoi.nut_cha && nguoi.thu_tu === undefined) {
        them('thu_tu', 'thiếu trường này, cần có khi đã ghi nut_cha');
      }
      if (nguoi.cha_me_con_lai && !nguoi.nut_cha) {
        them('cha_me_con_lai', 'chỉ dùng khi đã ghi nut_cha');
      }
    });

export type DuLieuNguoi = z.infer<ReturnType<typeof taoMau<typeof duongDanAnh>>>;
