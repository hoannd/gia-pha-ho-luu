import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { taoMau } from './lib/mau.ts';

const nguoi = defineCollection({
  loader: glob({
    // Kiểm thử thao tác dùng thư mục khác, xem playwright.config.ts.
    base: process.env['THU_MUC_NGUOI'] ?? './src/content/nguoi',
    pattern: '*.md',
    // Mã của một người là tên tệp, bỏ đuôi .md.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: ({ image }) => taoMau(image()),
});

export const collections = { nguoi };
