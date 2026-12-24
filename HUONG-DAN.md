# Hướng dẫn sửa trang web MD AUTOBOT

Không cần biết lập trình. Gần như mọi chữ trên trang nằm trong một file: `noi-dung.json`.

## Sửa chữ

1. Mở `noi-dung.json` bằng Notepad hoặc VS Code.
2. Chỉ sửa phần nằm giữa hai dấu ngoặc kép ở **bên phải** dấu hai chấm. Ví dụ: `"tieuDe": "sửa chỗ này"`.
3. Không xóa dấu ngoặc kép, dấu phẩy, ngoặc nhọn.
4. Lưu lại.

| Phần trên trang | Tìm mục |
|---|---|
| Màn hình đầu | `moDau` |
| Vì sao làm robot này | `viSao` |
| Robot và tên các bộ phận | `robot` |
| Kho nhiều robot | `kho` |
| Hướng phát triển, lộ trình | `huongPhatTrien`, `loTrinh` |
| Thành viên, giảng viên | `nhom` |
| Email, đơn vị | `lienHe` |

Chỗ nào để trống `""` thì bản xem thử ghi "cần bổ sung", và lệnh đăng sẽ dừng. Nếu không muốn có vai trò của một người hoặc email của nhóm, xóa hẳn phần `"vaiTro": ""` hoặc `"email": ""` cùng dấu phẩy đi kèm. Ảnh (`anh`) và địa chỉ web (`diaChi`) thì được để trống.

## Thêm ảnh thành viên

1. Chép ảnh vào thư mục `anh`, đặt tên không dấu, ví dụ `xuan-lam.jpg`.
2. Trong `noi-dung.json`, ở đúng tên người đó, ghi `"anh": "xuan-lam.jpg"`.

Ảnh lớn cũng được, trang tự thu nhỏ. Ảnh iPhone đuôi `.heic` phải đổi sang `.jpg` trước.

## Xem thử trên máy

Máy cần có Node.js bản 24 trở lên. Mở PowerShell trong thư mục này. Lần đầu tiên chạy:

```powershell
npm ci
```

Mỗi lần muốn xem:

```powershell
npm run xem
```

Rồi mở `http://localhost:4173` trong trình duyệt. Nếu gõ sai, dòng báo lỗi bằng tiếng Việt sẽ chỉ ra chỗ sai. Bấm Ctrl + C để tắt.

## Đăng lên mạng

Trước lần đăng đầu tiên phải trả lời hai câu trong `noi-dung.json`, mục `xacNhanTruocKhiDang`. Đổi `false` thành `true` khi điều đó là đúng:

- `banVeRobotLaCuaNhom`: hình dáng robot trên trang là thiết kế của nhóm.
- `moiNguoiDongYDuaTenVaAnh`: mọi người có tên hoặc ảnh trên trang đều đã đồng ý, kể cả giảng viên.

Khi còn `false`, lệnh đăng `npm run dang` sẽ dừng lại và liệt kê phần còn thiếu.

Cài đặt trên Render, chọn **New → Static Site** (không chọn Web Service, vì gói miễn phí của loại đó tự ngủ khi vắng khách):

| Ô | Điền |
|---|---|
| Build Command | `npm ci --include=dev && npm run dang` |
| Publish Directory | `dist` |
| Headers, đường dẫn `/tai/*` | `Cache-Control` là `public, max-age=31536000, immutable` |

Có địa chỉ rồi thì ghi vào `trang.diaChi` để khi chia sẻ link có ảnh xem trước.

Sau đó, mỗi lần file trên GitHub thay đổi, Render tự dựng lại trang. Có thể sửa `noi-dung.json` ngay trên trang GitHub bằng nút hình bút chì.

## Lệnh khác

| Lệnh | Việc |
|---|---|
| `npm run thu` | Chạy toàn bộ bài thử tự động |
| `npm run dung` | Dựng trang vào thư mục `dist` và in dung lượng từng phần |
| `python cong-cu/chup-robot.py` | Chụp lại hình tĩnh của robot, chỉ cần khi đổi hình dáng 3D (cần Python và Playwright) |
