// Đọc các tệp Markdown qua Astro và dựng cây, dùng trong các trang.
import { getCollection } from 'astro:content';
import { dungCay } from './cay.ts';
import { tinhQuanHe } from './quan-he.ts';

const danhSach = (await getCollection('nguoi')).map((muc) => ({ ...muc.data, ma: muc.id, muc }));

export type NguoiTrenWeb = (typeof danhSach)[number];

export const cay = dungCay(danhSach);
export const quanHe = tinhQuanHe(cay);
export { danhSach };
