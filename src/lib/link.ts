// Hiểu các link trong tệp Markdown. Bước kiểm tra và bước render dùng chung.
import { posix } from 'node:path';
import type { MdastPluginDefinition } from 'satteri';

export type LinkMarkdown =
  /** Website khác, hoặc một mục trong cùng trang: giữ nguyên. */
  | { loai: 'ngoai' }
  | { loai: 'nguoi'; ma: string; muc: string }
  | { loai: 'anh'; ten: string }
  | { loai: 'sai' };

export function docLink(url: string): LinkMarkdown {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) return { loai: 'ngoai' };

  const [, duongDanTho = '', muc = ''] = /^([^?#]*)(?:\?[^#]*)?(#.*)?$/.exec(url) ?? [];
  let duongDan: string;
  try {
    duongDan = posix.normalize(decodeURIComponent(duongDanTho));
  } catch {
    return { loai: 'sai' };
  }
  const [, ma] = /^([^/]+)\.md$/.exec(duongDan) ?? [];
  if (ma) return { loai: 'nguoi', ma, muc };
  const [, ten] = /^anh\/([^/]+)$/.exec(duongDan) ?? [];
  if (ten) return { loai: 'anh', ten };
  return { loai: 'sai' };
}

/** Địa chỉ trang của một người, ví dụ /gia-pha-ho-luu/nguoi/ng-b002/. */
export const trangCuaNguoi = (goc: string, ma: string) => `${goc.replace(/\/$/, '')}/nguoi/${ma}/`;

/** Đổi link tới tệp .md thành link tới trang của người đó (R2). */
export function doiLinkNguoi(goc: string): MdastPluginDefinition {
  const diaChiMoi = (url: string) => {
    const link = docLink(url);
    return link.loai === 'nguoi' ? trangCuaNguoi(goc, link.ma) + link.muc : url;
  };
  return {
    name: 'doi-link-nguoi',
    link: (nut, ctx) => ctx.setField(nut, 'url', diaChiMoi(nut.url)),
    definition: (nut, ctx) => ctx.setField(nut, 'url', diaChiMoi(nut.url)),
  };
}
