import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { doiLinkNguoi } from './src/lib/link.ts';

// Link trang chủ: https://hoannd.github.io/gia-pha-ho-luu/
const base = '/gia-pha-ho-luu';

export default defineConfig({
  site: 'https://hoannd.github.io',
  base,
  markdown: {
    processor: satteri({ mdastPlugins: [doiLinkNguoi(base)] }),
  },
});
