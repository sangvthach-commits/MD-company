# MD AUTOBOT Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng trang tĩnh giới thiệu nhóm MD AUTOBOT và robot AMR, có robot 3D và kho hàng mini, đạt các con số ở mục 6 của bản thiết kế.

**Architecture:** `cong-cu/dung.mjs` đọc `noi-dung.json`, kiểm tra, ghép HTML + CSS nhúng sẵn, rút gọn phông chữ, nén ảnh, đóng gói JS bằng esbuild rồi ghi ra `dist/`. JS chính rất nhỏ, chỉ tải `robot3d` và `kho` khi người xem cuộn gần tới. Phần tính toán (tìm đường, quét, ma trận) tách khỏi phần vẽ để kiểm thử bằng `node --test`.

**Tech Stack:** Node ≥ 22, esbuild 0.28, sharp 0.35, subset-font 2.10, @expo-google-fonts/be-vietnam-pro 0.4 (tất cả chỉ dùng lúc dựng). Trang khi chạy: HTML, CSS, WebGL2, Canvas 2D, không thư viện.

**Spec:** `tai-lieu/thiet-ke.md`

## Global Constraints

- Mọi thứ nằm trong `MD-AUTOBOT/`. Không đụng dự án cũ và `package.json` ở gốc.
- Màu nhấn duy nhất `#0047B3`. Nền trắng và xám rất nhạt. Phông Be Vietnam Pro lưu kèm.
- Lần tải đầu ≤ 150 KB (chưa tính 3D và kho mini). Robot ≤ 10 KB. Kho mini ≤ 10 KB. Tính sau khi nén brotli.
- Lighthouse điện thoại ≥ 95 cả bốn mục. LCP < 2 s. CLS < 0,02. Vẽ một hình 3D < 8 ms. Đứng yên: 0 hình vẽ thêm.
- Không vỡ ở 390, 768, 1280 px.
- Dùng "mục tiêu", "đang phát triển". Không viết như thể robot đã chạy được. Không nói kho mini dùng Deep Reinforcement Learning.
- Không có số điện thoại, mã sinh viên, địa chỉ, email riêng, kinh phí. Không ảnh công ty khác. Tên trường, khoa chỉ bằng chữ.
- Không theo dõi, không mã bên thứ ba. Ảnh dùng SVG, WebP, JPG.
- Lỗi khi dựng viết bằng tiếng Việt, chỉ rõ chỗ sai.
- Chỉ commit khi người dùng yêu cầu.

## Review Focus

1. Sửa `noi-dung.json` thiếu dấu phẩy hoặc ngoặc: lệnh dựng báo đúng số dòng bằng tiếng Việt, không in lỗi tiếng Anh khó hiểu. (Việc 1)
2. Chữ có `<`, `&`, dấu nháy: hiện đúng ký tự, không làm hỏng trang. (Việc 1)
3. Ảnh điện thoại rất lớn và bị xoay, hoặc định dạng không đọc được (HEIC): ảnh ra đúng chiều và nhẹ, hoặc báo rõ cần đổi sang JPG. (Việc 1)
4. Đặt vật cản lên robot hay điểm giao, hoặc chặn đường khi robot đang chạy: từ chối nhẹ nhàng hoặc tìm đường mới, robot không đi xuyên vật cản. (Việc 3)
5. Máy không có WebGL2 hoặc mất ngữ cảnh đồ họa giữa chừng: hiện hình vẽ thay thế, các phần khác vẫn chạy. (Việc 4)

## Hướng thiết kế

- **Màu:** trắng `#FFFFFF`, sương `#F3F5F8`, mực `#0A1A33`, chữ phụ `#48566E`, nét `#D3DAE6`, xanh `#0047B3`.
- **Chữ:** Be Vietnam Pro 400 và 600. Tiêu đề lớn, sát dòng, canh trái.
- **Điểm nhớ:** hình robot nét vẽ kỹ thuật đứng trên một đường sàn chạy hết bề ngang. Lúc mở trang robot lăn vào gầm kệ rồi nâng kệ lên, đúng một lần. Đây là chuyển động tự chạy duy nhất.
- **Ý từ logo:** lộ trình 5 bước vẽ như đường mạch trong logo (vòng tròn rỗng, bẻ góc 45°), vì đây thật sự là một chuỗi bước.
- **Tránh:** thẻ bo góc giống hệt nhau, nhãn in hoa trên mỗi tiêu đề, dấu mũi tên sau nút, hiệu ứng trồi lên ở từng phần.

## Cấu trúc file

```
MD-AUTOBOT/
  noi-dung.json          chữ, thành viên, lộ trình (người trong nhóm sửa)
  anh/                   ảnh thành viên (người trong nhóm bỏ vào)
  cong-cu/noi-dung.mjs   đọc và kiểm tra noi-dung.json
  cong-cu/anh.mjs        thu nhỏ, nén ảnh; tạo ảnh chia sẻ
  cong-cu/dung.mjs       lệnh dựng
  cong-cu/kiem-tra.mjs   kiểm tra dung lượng, link, chỗ cần bổ sung
  cong-cu/may-chu.mjs    xem thử trên máy, có nén brotli
  src/trang.mjs          nội dung -> HTML
  src/net-ve.mjs         các hình SVG nét vẽ
  src/kieu.css
  src/chinh.js           tải lười, thanh trên cùng
  src/robot/{ma-tran,hinh-khoi,canh,robot3d}.js
  src/kho/{tim-duong,mo-phong,kho}.js
  src/hinh/logo*.svg     logo đã làm sạch
  test/*.test.mjs
```

### Việc 1: Nội dung, dựng trang, kiểm tra

**Interfaces — Produces:**
- `docNoiDung(vanBan: string): object`, ném `LoiNoiDung` (có `.message` tiếng Việt)
- `timChoThieu(noiDung): string[]` trả về đường dẫn như `lienHe.email`
- `thoat(s: string): string` thoát ký tự HTML
- `taoTrang(noiDung, {css, js, anh, xemThu, bam}): string`
- `xuLyAnh(duongDan, thuMucRa): Promise<{webp, jpg, rong, cao}>`
- `kiemTraDist(thuMuc, {dang: boolean}): Promise<{loi: string[], bang: {ten, kb, toiDa}[]}>`

- [ ] Viết test: `{"a":1\n"b":2}` báo lỗi chứa `dòng 2`; thiếu `nhom.thanhVien` báo tên mục; `thoat('<b>&"')` = `&lt;b&gt;&amp;&quot;`; `timChoThieu` tìm ra `lienHe.email`; ảnh EXIF xoay ra đúng chiều và ≤ 60 KB; file giả `.heic` báo lỗi chứa `JPG`; link `#khong-co` và file thiếu bị `kiemTraDist` bắt; số điện thoại trong nội dung bị chặn.
- [ ] Chạy `node --test test/`, thấy hỏng.
- [ ] Viết các hàm trên. `npm run xem` hiện nhãn "cần bổ sung"; `npm run dang` dừng nếu còn chỗ thiếu.
- [ ] Chạy lại, tất cả đạt.

### Việc 2: Giao diện

**Interfaces — Consumes:** `taoTrang`. **Produces:** `#robot-khung`, `#kho-khung` là chỗ gắn hai phần tương tác; `chinh.js` gọi `import('./robot/robot3d.js').then(m => m.gan(khung))` và `import('./kho/kho.js').then(m => m.gan(khung))`.

- [ ] Viết test: HTML có đúng một `h1`; đủ 6 linh kiện, 4 thành viên, 5 giai đoạn ở dạng chữ; có câu ghi chú kho mini nguyên văn; không có `http` trỏ ra ngoài.
- [ ] Viết `trang.mjs`, `net-ve.mjs`, `kieu.css`, `chinh.js`.
- [ ] Xem ở 390, 768, 1280 px: `scrollWidth <= innerWidth`, chụp ảnh và tự soi lại.

### Việc 3: Kho hàng mini

**Interfaces — Produces:**
- `timDuong({w,h,chan}, tu, den): number[] | null` (A*, 8 hướng, không cắt góc)
- `quet({w,h,chan}, o, tam): number[]` các ô nhìn thấy
- `taoMoPhong(banDo): {trangThai, datVatCan(o): 'dat'|'bo'|'tu-choi', chonDiem(i), batQuet(b), buoc(dt), lamLai()}`
- `gan(khung)`

- [ ] Viết test: đường ngắn nhất trên lưới trống; trả `null` khi bị bịt; không cắt góc giữa hai vật cản chéo; tia quét không xuyên tường; đặt lên robot hoặc điểm giao trả `'tu-choi'`; 300 kịch bản ngẫu nhiên đặt vật cản lúc đang chạy, robot không bao giờ nằm trên ô bị chặn; bật quét thì robot vẫn tới nơi dù chưa biết vật cản; tới nơi thì `buoc` báo đã đứng yên; `buoc(1)` một lần bằng 60 lần `buoc(1/60)`.
- [ ] Viết `tim-duong.js`, `mo-phong.js` cho đạt test, rồi `kho.js` (vẽ, chạm, bàn phím, thông báo cho trình đọc màn hình).
- [ ] Thử thật trong trình duyệt bằng chuột và bàn phím.

### Việc 4: Robot 3D

**Interfaces — Produces:** `nhan, dich, xoayZ, phoiCanh, nhin, chieu` (ma-tran.js); `dia, hop` (hinh-khoi.js); `tienToi(hienTai, dich, dt): number`, `khoangCachVua(banKinh, nuaCao, tiLe): number` (canh.js); `gan(khung)`.

- [ ] Viết test: `tienToi` chạy 60 bước 1/60 s và 10 bước 1/10 s cho kết quả lệch < 0,001; chiếu các góc bàn ở tỉ lệ 0,7 / 1 / 2,4, mọi góc xoay, đều nằm trong khung; lưới hình không có chỉ số vượt quá số đỉnh.
- [ ] Viết lại bản nháp thành các file trên, sửa ba lỗi: mép bàn bị cắt, chạy theo khung hình, mặt trắng lóa.
- [ ] Điểm chạm linh kiện là nút HTML đặt theo vị trí chiếu 3D, bàn phím dùng được.
- [ ] Thử tắt WebGL2 và gọi `WEBGL_lose_context`: hiện hình thay thế.

### Việc 5: Đo, sửa, viết tài liệu

- [ ] Lighthouse điện thoại 3 lần, lấy số giữa. Đo thời gian vẽ 3D, số hình khi đứng yên, CLS. Lưu báo cáo vào `so-do/`.
- [ ] Kiểm tra bàn phím, giảm chuyển động, tắt JavaScript, ba cỡ màn hình.
- [ ] Viết `HUONG-DAN.md` và `HO-SO-TOI-UU.md` bằng lời thường, chỉ ghi số đã đo thật.
