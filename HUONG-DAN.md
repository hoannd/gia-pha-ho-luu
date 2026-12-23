# Hướng dẫn cho Admins

Tài liệu này dành cho người quản lý gia phả họ Lưu, gọi là Admins. Sau khi đọc, bạn có thể thêm, sửa, di chuyển và xóa một người, và lấy lại bản cũ khi cần. Mọi việc đều làm trên trang web của GitHub, bằng trình duyệt. Bạn không phải cài phần mềm nào.

Mỗi người trong gia phả là một tệp chữ. Khi bạn lưu một tệp, website tự kiểm tra rồi tự cập nhật sau khoảng hai phút. Nếu tệp có lỗi, website giữ nguyên bản cũ, nên bạn không thể làm hỏng website vì gõ sai.

**Mục lục**

1. [Chuẩn bị một lần](#1-chuẩn-bị-một-lần)
2. [Thông tin nào không được ghi](#2-thông-tin-nào-không-được-ghi)
3. [Một tệp gồm những gì](#3-một-tệp-gồm-những-gì)
4. [Sửa thông tin và lưu](#4-sửa-thông-tin-và-lưu)
5. [Thêm một người](#5-thêm-một-người)
6. [Thêm hoặc đổi ảnh](#6-thêm-hoặc-đổi-ảnh)
7. [Di chuyển một người](#7-di-chuyển-một-người)
8. [Xóa một người](#8-xóa-một-người)
9. [Lấy lại bản cũ](#9-lấy-lại-bản-cũ)
10. [Khi website báo lỗi](#10-khi-website-báo-lỗi)
11. [Bài thực hành](#11-bài-thực-hành)

## 1. Chuẩn bị một lần

Bạn chỉ làm phần này một lần, trước khi sửa tệp đầu tiên. Bảng 1 có bốn việc, làm theo thứ tự từ trên xuống.

**Bảng 1. Bốn việc chuẩn bị**

| Việc | Cách làm | Vì sao |
| --- | --- | --- |
| 1. Có tài khoản GitHub | Đăng ký tại [github.com/signup](https://github.com/signup), rồi gửi tên tài khoản cho chủ repo | Mỗi Admin dùng tài khoản riêng, để biết ai đã sửa gì |
| 2. Nhận lời mời | Mở email mời từ GitHub và chấp nhận lời mời | Khi chưa nhận lời mời, bạn chưa có quyền lưu |
| 3. Ẩn địa chỉ email | Mở [phần Emails trong cài đặt](https://github.com/settings/emails), chọn **Keep my email addresses private** | Repo này công khai. Nếu không ẩn, email của bạn có thể hiện trong lịch sử sửa |
| 4. Bật thông báo lỗi | Mở [phần Notifications trong cài đặt](https://github.com/settings/notifications), tìm mục **Actions**, bật email cho các lần chạy bị lỗi | GitHub gửi email cho bạn khi lần sửa của bạn có lỗi |

Trong Bảng 1, việc 3 cần làm trước lần lưu đầu tiên. Lịch sử sửa không tự thay đổi, nên việc ẩn email sau đó không có tác dụng với những lần đã lưu.

## 2. Thông tin nào không được ghi

Website và repo đều công khai. Người lạ và công cụ tìm kiếm cũng đọc được. Phần này quan trọng nhất trong tài liệu, vì **thông tin đã lưu một lần thì vẫn còn trong lịch sử, kể cả khi bạn xóa đi**. Trước khi ghi một thông tin, hãy đi theo Hình 1.

**Hình 1. Có được ghi thông tin này không?**

```mermaid
flowchart TD
  A["Một thông tin về một người"] --> B{"Là số điện thoại, Zalo,<br/>email hoặc địa chỉ nhà?"}
  B -->|"Có"| N["Không ghi"]
  B -->|"Không"| C{"Người đó còn sống?"}
  C -->|"Không"| Y["Được ghi"]
  C -->|"Có"| D{"Người đó đã đồng ý?"}
  D -->|"Có"| Y
  D -->|"Chưa"| H["Chưa ghi, hãy hỏi trước"]
```

Theo Hình 1, im lặng không phải là đồng ý. Với trẻ em, hãy hỏi cha mẹ và cân nhắc kỹ hơn. Quy tắc này áp dụng cho mọi nơi trong repo: nội dung tệp, tên tệp, ảnh, và cả câu mô tả khi lưu.

**Ảnh cũng có thể chứa thông tin riêng.** Ảnh chụp bằng điện thoại thường ghi kèm vị trí nơi chụp. Cách đơn giản để bỏ vị trí là mở ảnh, chụp lại màn hình, rồi dùng ảnh chụp màn hình đó.

**Nếu lỡ ghi thông tin riêng:** hãy báo ngay cho chủ repo. Sửa hoặc xóa tệp là chưa đủ, vì bản cũ vẫn đọc được. Chủ repo cần làm thêm [các bước xóa khỏi lịch sử](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

## 3. Một tệp gồm những gì

Khi đã biết được ghi gì, bạn cần biết ghi ở đâu. Mọi tệp nằm trong thư mục [`src/content/nguoi`](src/content/nguoi). Đây là thư mục duy nhất bạn cần sửa. Hình 2 là một tệp đầy đủ.

**Hình 2. Tệp `ng-b002.md`**

```yaml
---
ho_ten: "Lưu Văn B"
anh: "./anh/ng-b002.jpg"
ngay_sinh: "1950-03-12"
gioi_tinh: "nam"
noi_sinh: "Hà Nội"
que_quan: "Nam Định"
tinh_trang: "con_song"
nut_cha: "ng-a001"
thu_tu: 1
---

## Quá trình công tác

- 1972 đến 1980: Giáo viên.
- 1980 đến 2010: Làm việc cùng em gái, [Lưu Thị C](./ng-c003.md).
```

Hình 2 có hai phần. Phần giữa hai dòng `---` là thông tin theo mẫu, máy đọc phần này để dựng cây. Phần bên dưới là văn bản tự do. Dấu `##` ở đầu dòng tạo tiêu đề, dấu `-` tạo danh sách, và `[Lưu Thị C](./ng-c003.md)` tạo link tới trang của người khác.

**Mã của một người** là tên tệp, bỏ đuôi `.md`. Tệp `ng-b002.md` có mã là `ng-b002`. Để tìm mã, hãy mở trang của người đó trên website và nhìn phần cuối của địa chỉ: `hoannd.github.io/gia-pha-ho-luu/nguoi/ng-b002/`. Mã không bao giờ đổi, kể cả khi bạn sửa tên của người đó.

Bảng 2 giải thích từng dòng trong phần thông tin.

**Bảng 2. Các dòng thông tin**

| Dòng | Ý nghĩa | Bắt buộc | Giá trị được dùng |
| --- | --- | --- | --- |
| `ho_ten` | Họ và tên | Có | Văn bản |
| `anh` | Ảnh chân dung | Không | `"./anh/ng-b002.jpg"` |
| `ngay_sinh` | Ngày sinh | Không | `"1950-03-12"` (năm, tháng, ngày), `"1950-03"`, `"1950"` hoặc `"khong_ro"` |
| `gioi_tinh` | Giới tính | Có | `"nam"`, `"nu"` hoặc `"khong_ro"` |
| `noi_sinh` | Nơi sinh | Không | Văn bản. Chỉ ghi tỉnh, huyện hoặc xã |
| `que_quan` | Quê quán | Không | Văn bản. Chỉ ghi tỉnh, huyện hoặc xã |
| `tinh_trang` | Còn sống hay đã mất | Có | `"con_song"`, `"da_chet"` hoặc `"khong_ro"` |
| `nut_cha` | Cha hoặc mẹ thuộc dòng họ | Với người thuộc dòng họ | Mã của người đó. Chỉ người đứng đầu cây không có dòng này |
| `thu_tu` | Con thứ mấy | Khi có `nut_cha` | Số `1`, `2`, `3`, không có dấu ngoặc kép |
| `vo_chong_cua` | Vợ hoặc chồng của ai | Với người đến từ họ khác | Mã của người thuộc dòng họ |
| `cha_me_con_lai` | Người mẹ hoặc cha còn lại | Không | Mã của người đó. Chỉ dùng khi người trong `nut_cha` có nhiều vợ hoặc nhiều chồng |

Từ Bảng 2, hãy nhớ ba quy tắc khi gõ:

- Không đổi tên dòng ở bên trái dấu hai chấm. Sau dấu hai chấm luôn có một khoảng trắng.
- Đặt giá trị trong dấu ngoặc kép `"..."`, trừ `thu_tu`.
- Mỗi người chỉ có `nut_cha` hoặc `vo_chong_cua`, không có cả hai.

## 4. Sửa thông tin và lưu

Đây là việc bạn làm nhiều nhất. Cách lưu trong phần này cũng được dùng cho mọi việc ở các phần sau.

1. Mở thư mục [`src/content/nguoi`](src/content/nguoi) và bấm vào tệp cần sửa.
2. Bấm biểu tượng **bút chì** ở góc trên bên phải, như Hình 3.
3. Sửa nội dung.
4. Bấm nút xanh **Commit changes...** ở góc trên bên phải.
5. Trong ô **Commit message**, ghi ngắn gọn bạn đã làm gì, ví dụ: `Sửa quê quán của Lưu Văn E`.
6. Chọn **Commit directly to the main branch**, như Hình 4, rồi bấm **Commit changes**.

**Hình 3. Nút sửa tệp**

![Đầu trang của một tệp trên GitHub. Biểu tượng bút chì ở bên phải được khoanh màu cam.](huong-dan/nut-sua.png)

**Hình 4. Lưu thẳng vào nhánh main**

![Hai lựa chọn khi lưu. Dòng thứ nhất, Commit directly to the main branch, được khoanh màu cam.](huong-dan/chon-nhanh-main.png)

Ở Hình 4, hãy chọn dòng thứ nhất, là dòng được khoanh. Nếu chọn dòng thứ hai, thay đổi của bạn nằm ở một nơi riêng và không lên website. Khi chọn đúng, nút xanh ghi **Commit changes**, không phải **Propose changes**.

Sau khi bạn lưu, các bước trong Hình 5 tự chạy.

**Hình 5. Từ lúc lưu tới lúc website thay đổi**

```mermaid
flowchart LR
  A["Bạn lưu tệp"] --> B{"Dữ liệu đúng?"}
  B -->|"Đúng"| C["Website có bản mới<br/>sau khoảng hai phút"]
  B -->|"Có lỗi"| D["Website giữ bản cũ<br/>GitHub ghi lỗi lại"]
  D --> E["Bạn sửa tệp và lưu lại"]
  E --> B
```

Theo Hình 5, bạn nên chờ khoảng hai phút rồi mở lại [website](https://hoannd.github.io/gia-pha-ho-luu/) để xem kết quả. Nếu chưa thấy thay đổi, hãy xem [phần 10](#10-khi-website-báo-lỗi).

## 5. Thêm một người

Thêm một người là tạo một tệp mới từ tệp mẫu. Hãy thêm người cha trước, rồi mới thêm các con, vì tệp của con cần mã của cha.

1. **Chọn mã.** Mã gồm `ng-`, chữ cái đầu của tên gọi, và số tiếp theo của chữ đó. Ví dụ, để thêm Lưu Văn Bình, bạn tìm các tệp bắt đầu bằng `ng-b`. Nếu số lớn nhất là `ng-b002`, mã mới là `ng-b003`. Mã chỉ có chữ thường không dấu và số. Với chữ Đ, dùng `d`.
2. **Mở tệp mẫu:** bấm vào link [Tạo tệp cho người mới](https://github.com/hoannd/gia-pha-ho-luu/new/main/src/content/nguoi?filename=ng-.md&value=---%0Aho_ten%3A%20%22%22%0Aanh%3A%20%22%22%20%20%20%20%20%20%20%20%20%20%20%20%20%20%23%20B%E1%BB%8F%20tr%E1%BB%91ng%20n%E1%BA%BFu%20ch%C6%B0a%20c%C3%B3%20%E1%BA%A3nh.%20V%C3%AD%20d%E1%BB%A5%3A%20%22.%2Fanh%2Fng-b002.jpg%22%0Angay_sinh%3A%20%22%22%20%20%20%20%20%20%20%20%23%20%221950-03-12%22%2C%20%221950-03%22%2C%20%221950%22%20ho%E1%BA%B7c%20%22khong_ro%22%0Agioi_tinh%3A%20%22%22%20%20%20%20%20%20%20%20%23%20%22nam%22%2C%20%22nu%22%20ho%E1%BA%B7c%20%22khong_ro%22%0Anoi_sinh%3A%20%22%22%0Aque_quan%3A%20%22%22%0Atinh_trang%3A%20%22%22%20%20%20%20%20%20%20%23%20%22con_song%22%2C%20%22da_chet%22%20ho%E1%BA%B7c%20%22khong_ro%22%0A%0A%23%20Ng%C6%B0%E1%BB%9Di%20thu%E1%BB%99c%20d%C3%B2ng%20h%E1%BB%8D%3A%20%C4%91i%E1%BB%81n%20hai%20d%C3%B2ng%20n%C3%A0y.%0Anut_cha%3A%20%22%22%20%20%20%20%20%20%20%20%20%20%23%20M%C3%A3%20c%E1%BB%A7a%20cha%20ho%E1%BA%B7c%20m%E1%BA%B9%20thu%E1%BB%99c%20d%C3%B2ng%20h%E1%BB%8D.%20V%C3%AD%20d%E1%BB%A5%3A%20%22ng-b002%22%0Athu_tu%3A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%23%20Con%20th%E1%BB%A9%20m%E1%BA%A5y.%20Ch%E1%BB%89%20ghi%20s%E1%BB%91%2C%20v%C3%AD%20d%E1%BB%A5%3A%201%0A%0A%23%20V%E1%BB%A3%20ho%E1%BA%B7c%20ch%E1%BB%93ng%20%C4%91%E1%BA%BFn%20t%E1%BB%AB%20h%E1%BB%8D%20kh%C3%A1c%3A%20ch%E1%BB%89%20%C4%91i%E1%BB%81n%20d%C3%B2ng%20n%C3%A0y%2C%20b%E1%BB%8F%20tr%E1%BB%91ng%20hai%20d%C3%B2ng%20tr%C3%AAn.%0Avo_chong_cua%3A%20%22%22%20%20%20%20%20%23%20M%C3%A3%20c%E1%BB%A7a%20ng%C6%B0%E1%BB%9Di%20thu%E1%BB%99c%20d%C3%B2ng%20h%E1%BB%8D.%20V%C3%AD%20d%E1%BB%A5%3A%20%22ng-b002%22%0A%0A%23%20Ch%E1%BB%89%20%C4%91i%E1%BB%81n%20khi%20ng%C6%B0%E1%BB%9Di%20trong%20nut_cha%20c%C3%B3%20nhi%E1%BB%81u%20v%E1%BB%A3%20ho%E1%BA%B7c%20nhi%E1%BB%81u%20ch%E1%BB%93ng.%0Acha_me_con_lai%3A%20%22%22%20%20%20%23%20M%C3%A3%20c%E1%BB%A7a%20ng%C6%B0%E1%BB%9Di%20v%E1%BB%A3%20ho%E1%BA%B7c%20ch%E1%BB%93ng%20%C4%91%C3%B3.%20V%C3%AD%20d%E1%BB%A5%3A%20%22ng-h008%22%0A---%0A). GitHub mở một tệp mới đã có sẵn mẫu.
3. **Đặt tên tệp:** ở ô tên tệp, sửa `ng-.md` thành mã bạn đã chọn, ví dụ `ng-b003.md`.
4. **Điền thông tin** theo Bảng 3. Phần chữ sau dấu `#` là ghi chú, bạn có thể để nguyên.
5. Nếu có quá trình công tác, viết ở dưới dòng `---` cuối cùng, giống Hình 2.
6. **Lưu** như ở [phần 4](#4-sửa-thông-tin-và-lưu).

Nếu link ở bước 2 mở ra một tệp trống, hãy mở [TEP-MAU.md](TEP-MAU.md), bấm nút **Copy raw file** (hình hai ô vuông), rồi dán vào tệp mới.

Bảng 3 cho biết cần điền dòng quan hệ nào.

**Bảng 3. Điền quan hệ cho người mới**

| Người mới là | `nut_cha` | `thu_tu` | `vo_chong_cua` | `cha_me_con_lai` |
| --- | --- | --- | --- | --- |
| Con của người trong họ | Mã của cha hoặc mẹ thuộc dòng họ | Con thứ mấy | Bỏ trống | Bỏ trống |
| Con của người có nhiều vợ hoặc nhiều chồng | Mã của cha hoặc mẹ thuộc dòng họ | Con thứ mấy | Bỏ trống | Mã của người vợ hoặc chồng sinh ra người này |
| Vợ hoặc chồng, đến từ họ khác | Bỏ trống | Bỏ trống. Chỉ ghi số khi có nhiều vợ hoặc nhiều chồng | Mã của người trong họ | Bỏ trống |

Theo Bảng 3, bạn không cần sửa tệp của cha mẹ hay anh em. Website tự tìm ra anh em, vợ chồng và các con từ những dòng này.

## 6. Thêm hoặc đổi ảnh

Ảnh là một tệp riêng, nên việc này có hai lần lưu: tải ảnh lên trước, rồi ghi tên ảnh vào tệp của người đó. Trước khi tải, hãy đọc lại lời nhắc về ảnh ở [phần 2](#2-thông-tin-nào-không-được-ghi).

1. Đặt tên ảnh theo mã của người đó, ví dụ `ng-e005.jpg`. Dùng chữ thường, kể cả phần đuôi. Ảnh có đuôi `jpg`, `jpeg`, `png` hoặc `webp`, và nên nhỏ hơn 5 MB.
2. Mở thư mục [`src/content/nguoi/anh`](src/content/nguoi/anh). Bấm **Add file**, chọn **Upload files** như Hình 6, rồi kéo ảnh vào.
3. Lưu bằng nút **Commit changes**, và vẫn chọn nhánh `main`.
4. Mở tệp của người đó và thêm dòng `anh: "./anh/ng-e005.jpg"`. Nếu đã có dòng `anh`, sửa dòng đó.
5. Lưu như ở [phần 4](#4-sửa-thông-tin-và-lưu).

**Hình 6. Nút tải tệp lên**

![Menu Add file trên GitHub đang mở. Dòng Upload files được khoanh màu cam.](huong-dan/nut-tai-tep-len.png)

Để đổi ảnh cũ bằng ảnh mới, hãy tải lên một ảnh có đúng tên cũ, theo cách ở Hình 6. Khi đó bạn không cần làm bước 4 và 5.

## 7. Di chuyển một người

Di chuyển một người là đổi dòng `nut_cha` trong tệp của người đó. Vợ chồng và con cháu tự đi theo. Hình 7 là ví dụ chuyển Lưu Văn E từ node của Lưu Văn B sang node của Lưu Văn D.

**Hình 7. Cây trước và sau khi di chuyển**

![Hai cây đặt cạnh nhau. Lưu Văn E, Đỗ Thị R và hai con chuyển từ dưới Lưu Văn B sang dưới Lưu Văn D.](huong-dan/di-chuyen.png)

Để có kết quả như Hình 7, bạn mở tệp `ng-e005.md` và kiểm tra ba dòng:

1. `nut_cha`: đổi `"ng-b002"` thành `"ng-d004"`.
2. `thu_tu`: chọn một số chưa ai dùng trong các con của cha mới. Ông D đã có con thứ 1 và 2, nên ghi `3`.
3. `cha_me_con_lai`: nếu tệp có dòng này, hãy xóa dòng đó hoặc đổi thành vợ hoặc chồng của cha mới.

Hai lỗi hay gặp nhất khi di chuyển nằm ở dòng 2 và dòng 3. Nếu bạn quên, website giữ bản cũ và báo cho bạn biết.

**Đổi thứ tự hai anh em** cần sửa hai tệp, mỗi tệp lưu một lần. Sau lần lưu thứ nhất, hai người tạm thời trùng số nên GitHub sẽ báo lỗi. Bạn cứ lưu tệp thứ hai, lỗi sẽ hết.

## 8. Xóa một người

Chỉ xóa khi người đó được thêm nhầm. Nếu thông tin sai, hãy sửa. Nếu người đó đã mất, hãy đổi `tinh_trang` thành `"da_chet"`.

1. Kiểm tra trước: người đó không còn con hoặc vợ chồng trong cây, và không tệp nào có link tới người đó. Nếu còn, hãy sửa hoặc xóa những tệp kia trước.
2. Mở tệp của người đó. Bấm nút **ba chấm** ở góc trên bên phải, như Hình 8, rồi chọn **Delete file**.
3. Lưu như ở [phần 4](#4-sửa-thông-tin-và-lưu).
4. Nếu người đó có ảnh, mở ảnh trong thư mục [`anh`](src/content/nguoi/anh) và xóa theo cách tương tự.

**Hình 8. Nút ba chấm và nút History**

![Đầu trang của một tệp trên GitHub. Nút ba chấm ở góc trên bên phải được khoanh màu cam. Nút History nằm ngay bên dưới.](huong-dan/nut-ba-cham.png)

Hình 8 cũng có nút **History**, được dùng ở phần tiếp theo. Tệp đã xóa vẫn còn trong lịch sử, nên bạn lấy lại được nếu xóa nhầm.

## 9. Lấy lại bản cũ

GitHub giữ mọi bản của mọi tệp, cùng với tên người sửa và thời điểm sửa. Vì vậy hầu như không có sai sót nào là không sửa được. Có hai trường hợp.

**Tệp bị sửa sai:**

1. Mở tệp, bấm **History** (xem Hình 8). Bạn thấy danh sách các lần sửa, mới nhất ở trên.
2. Bấm vào lần sửa bị sai. Dòng có nền đỏ là nội dung cũ, dòng có nền xanh lá là nội dung mới.
3. Mở lại tệp, bấm bút chì, và gõ lại nội dung cũ theo các dòng nền đỏ. Lưu như ở [phần 4](#4-sửa-thông-tin-và-lưu).

**Tệp bị xóa nhầm:**

1. Mở [lịch sử của thư mục người](https://github.com/hoannd/gia-pha-ho-luu/commits/main/src/content/nguoi) và bấm vào lần xóa.
2. Bấm nút ba chấm ở góc phải của tệp bị xóa, chọn **View file**. Sau đó bấm nút **Copy raw file** (hình hai ô vuông).
3. Mở thư mục [`src/content/nguoi`](src/content/nguoi), bấm **Add file**, chọn **Create new file**. Đặt đúng tên cũ, dán nội dung vào, rồi lưu.

Cả hai cách đều tạo ra một lần sửa mới và không xóa lịch sử, nên bạn có thể yên tâm thử.

## 10. Khi website báo lỗi

Nếu website chưa thay đổi sau vài phút, hãy mở [trang Xuất bản trong mục Actions](https://github.com/hoannd/gia-pha-ho-luu/actions/workflows/xuat-ban.yml). Mỗi dòng ở đó là một lần lưu, mới nhất ở trên. Bảng 4 giải thích các dấu ở đầu dòng.

**Bảng 4. Trạng thái của một lần lưu**

| Dấu | Ý nghĩa | Bạn cần làm gì |
| --- | --- | --- |
| Vàng | Đang chạy, hoặc đang chờ | Chờ thêm một hoặc hai phút |
| Xanh | Đã xuất bản | Tải lại trang. Nếu vẫn thấy bản cũ, nhấn Ctrl+F5 |
| Đỏ | Có lỗi, website giữ bản cũ | Bấm vào dòng đó và đọc phần **Annotations** |
| Xám | Bị bỏ qua, vì có lần lưu mới hơn | Không cần làm gì. Hãy xem lần mới nhất |

Khi gặp dấu đỏ trong Bảng 4, phần **Annotations** cho biết tệp nào sai và sai ở đâu. Hình 9 là một lỗi thật.

**Hình 9. Một thông báo lỗi**

```text
ng-e005.md
gioi_tinh: phải là một trong các giá trị: nam, nu, khong_ro
```

Hình 9 có ba phần: tên tệp cần mở, tên dòng bị sai, và cách sửa. Đôi khi phần thứ hai là số dòng, ví dụ `dòng 14`. Phần **Annotations** có thể có thêm câu `Process completed with exit code 1`. Câu này chỉ có nghĩa là bước kiểm tra đã dừng, bạn có thể bỏ qua. Bảng 5 là các lỗi hay gặp.

**Bảng 5. Các lỗi hay gặp**

| Thông báo | Nguyên nhân | Cách sửa |
| --- | --- | --- |
| `viết sai cú pháp` | Thiếu dấu ngoặc kép, thiếu dấu hai chấm, hoặc thừa khoảng trắng ở đầu dòng | So dòng đó với Hình 2 |
| `phải là một trong các giá trị` | Giá trị không đúng mẫu, ví dụ `"trai"` | Chép một giá trị trong thông báo |
| `trùng số 2 với ng-f006.md` | Hai anh em có cùng `thu_tu` | Đổi số ở một trong hai tệp |
| `không có người nào mang mã` | Gõ sai mã, hoặc người đó đã bị xóa | Tìm lại mã đúng trên website |
| `không phải là vợ hoặc chồng của` | Đã đổi `nut_cha` nhưng quên `cha_me_con_lai` | Xóa hoặc đổi dòng `cha_me_con_lai` |
| `chỉ một người đứng đầu cây được thiếu trường này` | Người mới chưa có `nut_cha` hoặc `vo_chong_cua` | Điền dòng quan hệ theo Bảng 3, ở tệp của người mới |
| `không có tệp ảnh` | Chưa tải ảnh lên, hoặc tên ảnh khác chữ hoa và chữ thường | Kiểm tra tên trong thư mục `anh` |
| `tên không đúng` | Tên tệp chưa đúng dạng `ng-b003.md` | Mở tệp, bấm bút chì, sửa tên ở ô trên cùng |

Các lỗi trong Bảng 5 đều sửa được bằng cách sửa tệp rồi lưu lại. Một chỗ sai có thể tạo ra nhiều lỗi ở nhiều tệp, nên hãy sửa lỗi dễ hiểu nhất trước rồi xem lại. Nếu bạn không hiểu một lỗi, hãy gửi link của trang lỗi cho chủ repo.

## 11. Bài thực hành

Phần này giúp bạn thử mọi việc ở trên với **dữ liệu giả định**, trước khi có dữ liệu thật. Mỗi Admin làm một mình, lần lượt, không làm cùng lúc với người khác. Tổng cộng có bảy bài trong Bảng 6. Sau mỗi bài, hãy chờ website cập nhật rồi mới làm bài tiếp theo.

**Bảng 6. Bảy bài thực hành**

| Bài | Việc cần làm | Kết quả đúng |
| --- | --- | --- |
| 1. Sửa | Trong `ng-e005.md`, đổi `que_quan` thành `"Hà Nội"` | Trang của Lưu Văn E ghi quê quán Hà Nội |
| 2. Thêm | Thêm Lưu Văn U, mã `ng-u001`, nam, còn sống, con thứ 3 của Lưu Văn E (`ng-e005`) | Mở node của Lưu Văn E, thấy Lưu Văn U ở cuối |
| 3. Di chuyển | Chuyển Lưu Văn U thành con thứ 2 của Lưu Thị F (`ng-f006`) | Lưu Văn U nằm dưới Lưu Thị F, sau Vũ Văn T |
| 4. Cố ý làm sai | Trong `ng-u001.md`, đổi `gioi_tinh` thành `"trai"` rồi lưu | Mục Actions có dấu đỏ và lỗi ở `gioi_tinh`. Website không đổi. Sau đó sửa lại thành `"nam"` |
| 5. Xóa | Xóa tệp `ng-u001.md` | Lưu Văn U không còn trong cây |
| 6. Lấy lại tệp | Lấy lại tệp `ng-u001.md` từ lịch sử | Lưu Văn U trở lại dưới Lưu Thị F |
| 7. Trả lại như cũ | Xóa lại `ng-u001.md`, và đổi `que_quan` ở bài 1 về `"Nam Định"` | Gia phả giống như trước khi bạn thực hành |

Khi làm Bảng 6, hãy ghi lại ba điều và gửi cho chủ repo:

- Bài nào bạn không làm được, hoặc phải làm lại nhiều lần.
- Câu nào trong hướng dẫn, hoặc trong thông báo lỗi, khó hiểu.
- Màn hình nào trên GitHub khác với hướng dẫn. Nếu được, hãy gửi ảnh chụp màn hình.

Những góp ý này được dùng để sửa hướng dẫn trước khi nhập dữ liệu thật.

## Nguồn

Các bước trên GitHub dựa theo tài liệu chính thức: [sửa tệp](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files), [tạo tệp](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files), [tải tệp lên](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), [xóa tệp](https://docs.github.com/en/repositories/working-with-files/managing-files/deleting-files-in-a-repository) và [thông báo của Actions](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs).

Hình 3, 4, 6 và 8 lấy từ [GitHub Docs](https://github.com/github/docs), theo giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hình 4 được thêm khung màu cam, Hình 8 được cắt bớt viền. Hình 7 chụp từ website này, với dữ liệu giả định.
