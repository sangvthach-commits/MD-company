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
| Trang "Xem thêm về dự án" | `xemThem` |

Chỗ nào để trống `""` thì bản xem thử ghi "cần bổ sung", và lệnh đăng sẽ dừng. Nếu không muốn có vai trò của một người hoặc email của nhóm, xóa hẳn phần `"vaiTro": ""` hoặc `"email": ""` cùng dấu phẩy đi kèm. Ảnh (`anh`) và địa chỉ web (`diaChi`) thì được để trống.

## Sửa bản tiếng Anh

Trang có hai thứ tiếng, đổi bằng nút quả địa cầu **Ngôn ngữ** ở góc phải. Chữ tiếng Anh nằm riêng trong `noi-dung.en.json`, các mục xếp giống hệt `noi-dung.json` và sửa cùng một cách. Hai file không tự dịch cho nhau: sửa một câu tiếng Việt thì nhớ sửa câu tương ứng bên tiếng Anh.

Bài báo, tài liệu chỉ cần thêm một lần vào `noi-dung.json`, cả hai thứ tiếng đều hiện. Tên các nút và mục trên menu nằm trong `src/ngon-ngu.mjs`.

## Thêm ảnh thành viên

1. Chép ảnh vào thư mục `anh`, đặt tên không dấu, ví dụ `xuan-lam.jpg`.
2. Trong `noi-dung.json`, ở đúng tên người đó, ghi `"anh": "xuan-lam.jpg"`.

Ảnh lớn cũng được, trang tự thu nhỏ. Ảnh iPhone đuôi `.heic` phải đổi sang `.jpg` trước.

## Thêm bài báo, tài liệu

Làm ngay trên GitHub, không cần cài gì:

1. Nếu là file (PDF, Word, PowerPoint, Excel, ảnh, video, zip): mở thư mục `xem-them/`, bấm **Add file → Upload files**, kéo file vào rồi bấm **Commit changes**. Nếu là bài trên web thì bỏ qua bước này.
2. Mở `noi-dung.json`, bấm hình cây bút, tìm `"muc": []` trong mục `xemThem` và điền vào giữa hai dấu ngoặc vuông.
3. Bấm **Commit changes**. Vài phút sau trang tự cập nhật.

Mẫu có một file và một bài báo:

```json
"muc": [
  { "ten": "Tên tài liệu", "ngay": "24/12/2026", "tep": "bao-cao.pdf" },
  { "ten": "Tên bài báo", "ngay": "12/2026", "link": "https://dia-chi-bai-bao" }
]
```

- Mỗi mục có `ten` và đúng một trong hai: `tep` (tên file trong `xem-them/`, giống hệt cả chữ hoa, chữ thường) hoặc `link` (bắt đầu bằng `https://`).
- Không bắt buộc: `ngay` (viết `24/12/2026`, `12/2026` hoặc `2026`), `moTa` (một câu tóm tắt), `anh` (tên ảnh trong `xem-them/`).
- `tep` tự vào cột Tài liệu, `link` tự vào cột Bài báo. Muốn đổi cột thì thêm `"loai": "tài liệu"` hoặc `"loai": "bài báo"`.
- Mục có ngày mới nhất tự lên ô lớn. Giữa hai mục phải có dấu phẩy, sau mục cuối thì không.
- Chỉ đăng file mà nhóm có quyền chia sẻ. Bài của báo khác thì dẫn `link`, không tải bài về đăng lại.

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
