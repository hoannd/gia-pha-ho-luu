import { describe, expect, it } from 'vitest';
import { dungCay, type Nut, type QuanHe } from '../src/lib/cay.ts';
import { kiemTra } from '../src/lib/kiem-tra.ts';

/** Viết cây thành các dòng lùi vào, giống cây trên trang chủ. */
const veCay = <T extends QuanHe>(nut: Nut<T>, ten: (n: T) => string, bac = 0): string[] => [
  '  '.repeat(bac) + [nut.nguoi, ...nut.vo_chong].map(ten).join(' + '),
  ...nut.cac_con.flatMap((con) => veCay(con, ten, bac + 1)),
];

describe('dựng cây', () => {
  it('sắp anh em và vợ chồng theo thu_tu, không theo thứ tự tệp', () => {
    const cay = dungCay([
      { ma: 'c', nut_cha: 'a', thu_tu: 10 },
      { ma: 'n', vo_chong_cua: 'a', thu_tu: 2 },
      { ma: 'x', vo_chong_cua: 'a' },
      { ma: 'a' },
      { ma: 'm', vo_chong_cua: 'a', thu_tu: 1 },
      { ma: 'b', nut_cha: 'a', thu_tu: 2 },
    ]);
    expect(veCay(cay, (n) => n.ma)).toEqual(['a + m + n + x', '  b', '  c']);
  });

  it('di chuyển một node thì vợ chồng và con cháu đi theo (R13)', () => {
    const ds = (chaCuaC: string) => [
      { ma: 'a' },
      { ma: 'b', nut_cha: 'a', thu_tu: 1 },
      { ma: 'c', nut_cha: chaCuaC, thu_tu: 2 },
      { ma: 'h', vo_chong_cua: 'c' },
      { ma: 'e', nut_cha: 'c', thu_tu: 1 },
    ];
    expect(veCay(dungCay(ds('a')), (n) => n.ma)).toEqual(['a', '  b', '  c + h', '    e']);
    expect(veCay(dungCay(ds('b')), (n) => n.ma)).toEqual(['a', '  b', '    c + h', '      e']);
  });

  it('không dựng cây thiếu người', () => {
    expect(() => dungCay([])).toThrow('đúng một node gốc');
    expect(() => dungCay([{ ma: 'a' }, { ma: 'b' }])).toThrow('đúng một node gốc');
    expect(() => dungCay([{ ma: 'a' }, { ma: 'b', nut_cha: 'z' }])).toThrow('1 người không nối được');
    expect(() =>
      dungCay([{ ma: 'a' }, { ma: 'b', nut_cha: 'c' }, { ma: 'c', nut_cha: 'b' }]),
    ).toThrow('2 người không nối được');
  });
});

// Khi dữ liệu thật thay dữ liệu giả định ở bước 4.4, thay cả kiểm thử này.
it('dựng đúng dòng họ giả định trong src/content/nguoi', () => {
  const { nguoi, loi } = kiemTra('src/content/nguoi');
  expect(loi).toEqual([]);
  expect(veCay(dungCay(nguoi), (n) => n.ho_ten)).toEqual([
    'Lưu Văn A + Phạm Thị K',
    '  Lưu Văn B + Trần Thị H',
    '    Lưu Văn E + Đỗ Thị R',
    '      Lưu Văn Q',
    '      Lưu Thị S',
    '    Lưu Thị F',
    '      Vũ Văn T',
    '  Lưu Thị C',
    '  Lưu Văn D + Lê Thị M + Hoàng Thị N',
    '    Lưu Văn G',
    '    Lưu Thị P',
  ]);
});
