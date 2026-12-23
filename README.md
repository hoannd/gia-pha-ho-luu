# Gia phả họ Lưu

Website tĩnh hiển thị gia phả họ Lưu dưới dạng cây thư mục. Mỗi người có một tệp Markdown. Khi tệp thay đổi, website tự kiểm tra, render và xuất bản lại trên GitHub Pages.

- **Trang chủ:** https://hoannd.github.io/gia-pha-ho-luu/
- **Dành cho Admins:** xem [HUONG-DAN.md](HUONG-DAN.md) để thêm, sửa, di chuyển hoặc xóa một người. Tệp mẫu là [TEP-MAU.md](TEP-MAU.md).
- **Trạng thái:** đang xây dựng. Dữ liệu trong giai đoạn này là dữ liệu giả định.

## Quy tắc về thông tin cá nhân

Repo này công khai, và lịch sử sửa đổi cũng công khai. Vì vậy:

- Không ghi số điện thoại hoặc link Zalo vào bất kỳ tệp nào.
- Chỉ nhập thông tin của người còn sống khi người đó đã đồng ý.

## Cấu trúc và các lệnh

Mỗi người là một tệp trong `src/content/nguoi/`, ví dụ `ng-b002.md`. Mã dựng cây và mã kiểm tra dữ liệu nằm trong `src/lib/`. Mẫu của các trang nằm trong `src/pages/` và `src/components/`. Để chạy trên máy tính, cần [Node.js](https://nodejs.org/) 26 và lệnh `npm install`. Sau đó dùng các lệnh trong Bảng 1.

**Bảng 1. Các lệnh của dự án**

| Lệnh | Việc làm |
| --- | --- |
| `npm run kiem-tra` | Kiểm tra mọi tệp Markdown và in lỗi bằng tiếng Việt |
| `npm run build` | Kiểm tra dữ liệu, rồi render website vào thư mục `dist` |
| `npm run dev` | Xem thử website trên máy |
| `npm test` | Kiểm thử mã dựng cây và mã kiểm tra dữ liệu |
| `npm run test:thao-tac` | Kiểm thử thao tác của người xem trên các trình duyệt. Lần đầu cần chạy `npx playwright install` |
| `npm run kiem-kieu` | Kiểm tra kiểu dữ liệu của mã TypeScript |

Theo Bảng 1, `npm run build` luôn kiểm tra dữ liệu trước. Nếu có lỗi, website không được render.

Khi nhánh `main` thay đổi, GitHub Actions tự kiểm tra dữ liệu, render và xuất bản. Kết quả nằm trong [mục Actions](https://github.com/hoannd/gia-pha-ho-luu/actions). Nếu có lỗi, website vẫn giữ bản cũ. Các kiểm thử dùng dữ liệu riêng trong `tests/du-lieu/`, nên việc sửa gia phả không ảnh hưởng tới chúng.

## Giấy phép

Repo này có hai phần với quyền sử dụng khác nhau:

- **Mã nguồn** dùng giấy phép GPL-3.0, theo tệp [LICENSE](LICENSE).
- **Dữ liệu gia phả** là mọi tệp trong thư mục `src/content/nguoi/`, gồm tệp Markdown và ảnh. Phần này **không** thuộc GPL-3.0. Dòng họ giữ toàn bộ quyền. Không được sao chép, sửa hoặc phân phối lại khi chưa có sự đồng ý của chủ repo.
