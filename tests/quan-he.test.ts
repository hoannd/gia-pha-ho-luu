import { expect, it } from 'vitest';
import { dungCay } from '../src/lib/cay.ts';
import { tinhQuanHe } from '../src/lib/quan-he.ts';

// D có hai vợ là M và N. G ghi rõ mẹ là M, P không ghi.
const quanHe = tinhQuanHe(
  dungCay([
    { ma: 'a' },
    { ma: 'k', vo_chong_cua: 'a' },
    { ma: 'b', nut_cha: 'a', thu_tu: 1 },
    { ma: 'd', nut_cha: 'a', thu_tu: 2 },
    { ma: 'm', vo_chong_cua: 'd', thu_tu: 1 },
    { ma: 'n', vo_chong_cua: 'd', thu_tu: 2 },
    { ma: 'g', nut_cha: 'd', thu_tu: 1, cha_me_con_lai: 'm' },
    { ma: 'p', nut_cha: 'd', thu_tu: 2 },
  ]),
);
const cua = (ma: string) =>
  Object.fromEntries(Object.entries(quanHe.get(ma)!).map(([ten, ds]) => [ten, ds.map((n: { ma: string }) => n.ma).join(' ')]));

it.each([
  ['a', { cha_me: '', vo_chong: 'k', anh_chi_em: '', cac_con: 'b d' }],
  ['k', { cha_me: '', vo_chong: 'a', anh_chi_em: '', cac_con: 'b d' }],
  ['b', { cha_me: 'a k', vo_chong: '', anh_chi_em: 'd', cac_con: '' }],
  ['d', { cha_me: 'a k', vo_chong: 'm n', anh_chi_em: 'b', cac_con: 'g p' }],
  ['m', { cha_me: '', vo_chong: 'd', anh_chi_em: '', cac_con: 'g' }],
  ['n', { cha_me: '', vo_chong: 'd', anh_chi_em: '', cac_con: '' }],
  ['g', { cha_me: 'd m', vo_chong: '', anh_chi_em: 'p', cac_con: '' }],
  // Không đoán mẹ của P khi D có hai vợ.
  ['p', { cha_me: 'd', vo_chong: '', anh_chi_em: 'g', cac_con: '' }],
])('quan hệ gần của %s', (ma, ketQua) => {
  expect(cua(ma)).toEqual(ketQua);
});
