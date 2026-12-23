import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { taoMau } from './lib/mau.ts';

const nguoi = defineCollection({
  loader: glob({
    base: './src/content/nguoi',
    pattern: '*.md',
    // Mã của một người là tên tệp, bỏ đuôi .md.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: ({ image }) => taoMau(image()),
});

export const collections = { nguoi };
