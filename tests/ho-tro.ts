import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished } from 'vitest';

type Truong = Record<string, string | number | null>;

/** Nội dung của một tệp Markdown. Giá trị null là bỏ trường đó. */
export function tep(truong: Truong = {}, vanBan = ''): string {
  const day: Truong = { ho_ten: 'Lưu Văn A', gioi_tinh: 'nam', tinh_trang: 'khong_ro', ...truong };
  const dong = Object.entries(day)
    .filter(([, giaTri]) => giaTri !== null)
    .map(([ten, giaTri]) => `${ten}: ${JSON.stringify(giaTri)}`);
  return `---\n${dong.join('\n')}\n---\n${vanBan}`;
}

/** A là gốc, H là vợ của A, B và C là con của A, E là con của B. */
export const hopLe: Record<string, string> = {
  'ng-a1.md': tep(),
  'ng-h1.md': tep({ vo_chong_cua: 'ng-a1' }),
  'ng-b1.md': tep({ nut_cha: 'ng-a1', thu_tu: 1 }),
  'ng-c1.md': tep({ nut_cha: 'ng-a1', thu_tu: 2 }),
  'ng-e1.md': tep({ nut_cha: 'ng-b1', thu_tu: 1 }),
};

/** Ghi các tệp vào một thư mục tạm, tự xóa khi kiểm thử xong. */
export function taoThuMuc(cacTep: Record<string, string>): string {
  const thuMuc = mkdtempSync(join(tmpdir(), 'gia-pha-'));
  onTestFinished(() => rmSync(thuMuc, { recursive: true }));
  mkdirSync(join(thuMuc, 'anh'));
  for (const [ten, noiDung] of Object.entries(cacTep)) writeFileSync(join(thuMuc, ten), noiDung);
  return thuMuc;
}
