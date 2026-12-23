import { describe, expect, it } from 'vitest';
import { duongDanAnh, taoMau } from '../src/lib/mau.ts';

const mau = taoMau(duongDanAnh);
const toiThieu = { ho_ten: 'Lưu Văn A', gioi_tinh: 'nam', tinh_trang: 'da_chet' };
const doc = (them: object) => mau.safeParse({ ...toiThieu, ...them });
const loiO = (them: object) => doc(them).error?.issues.map((l) => l.path.join('.')) ?? [];

describe('mẫu dữ liệu', () => {
  it('chỉ cần ba trường: họ tên, giới tính, tình trạng', () => {
    expect(doc({}).success).toBe(true);
    for (const truong of Object.keys(toiThieu)) expect(loiO({ [truong]: undefined })).toEqual([truong]);
  });

  it('nhận đủ các trường của Bảng 4', () => {
    const day = {
      ...toiThieu,
      anh: './anh/ng-a001.jpg',
      ngay_sinh: '1950-03-12',
      noi_sinh: 'Hà Nội',
      que_quan: 'Hà Nội',
      nut_cha: 'ng-a001',
      thu_tu: 1,
      cha_me_con_lai: 'ng-h008',
    };
    expect(mau.parse(day)).toEqual(day);
  });

  it.each([
    ['đủ ngày', '1950-03-12', '1950-03-12'],
    ['tháng và năm', '1950-03', '1950-03'],
    ['chỉ năm', '1950', '1950'],
    ['không rõ', 'khong_ro', 'khong_ro'],
    ['năm nhuận', '2008-02-29', '2008-02-29'],
    ['năm trước 100', '0099-01-01', '0099-01-01'],
    ['số, khi quên dấu ngoặc kép', 1950, '1950'],
    ['Date, khi quên dấu ngoặc kép', new Date('1950-03-12'), '1950-03-12'],
    ['để trống', '', undefined],
    ['null', null, undefined],
  ])('nhận ngày sinh: %s', (_ten, giaTri, ketQua) => {
    expect(doc({ ngay_sinh: giaTri }).data?.ngay_sinh).toBe(ketQua);
  });

  it.each(['12/03/1950', '1950-00', '1950-13', '1950-02-30', '1950-04-31', '1950-01-00', '2007-02-29', '50', '1950-3-12', 'khoảng 1950'])(
    'từ chối ngày sinh: %s',
    (giaTri) => {
      expect(loiO({ ngay_sinh: giaTri })).toEqual(['ngay_sinh']);
    },
  );

  it.each([
    ['họ tên trống', 'ho_ten', '  '],
    ['giới tính lạ', 'gioi_tinh', 'abc'],
    ['tình trạng lạ', 'tinh_trang', 'còn sống'],
    ['ảnh ngoài thư mục anh', 'anh', '../ng-a001.jpg'],
    ['ảnh từ website khác', 'anh', 'https://example.com/a.jpg'],
    ['mã có đuôi .md', 'vo_chong_cua', 'ng-a001.md'],
  ])('từ chối %s', (_ten, truong, giaTri) => {
    expect(loiO({ [truong]: giaTri })).toEqual([truong]);
  });

  it.each([0, -1, 1.5, '1'])('từ chối thứ tự: %j', (thu_tu) => {
    expect(loiO({ nut_cha: 'ng-a001', thu_tu })).toEqual(['thu_tu']);
  });

  it('kiểm tra các trường quan hệ trong cùng một tệp', () => {
    expect(loiO({ nut_cha: 'ng-a001' })).toEqual(['thu_tu']);
    expect(loiO({ nut_cha: 'ng-a001', thu_tu: 1, vo_chong_cua: 'ng-b002' })).toEqual(['vo_chong_cua']);
    expect(loiO({ cha_me_con_lai: 'ng-h008' })).toEqual(['cha_me_con_lai']);
  });
});
