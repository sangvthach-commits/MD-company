# Thiết kế web giới thiệu nhóm MD AUTOBOT

Ngày 25/12/2026. Trạng thái: đã duyệt.

## 1. Web này để làm gì

Giới thiệu nhóm MD AUTOBOT và đề tài robot AMR, chỉn chu như web doanh nghiệp, tối giản như Apple. Bản thân trang web cũng là thứ để thể hiện trình độ, nên phải làm tốt ở những chỗ đo được, không chỉ đẹp.

Người xem chính (mình đoán, nhóm sửa nếu sai): thầy cô và hội đồng, nhà tài trợ hoặc doanh nghiệp, sinh viên muốn tham gia.

**Thành công là khi**
- Trong 10 giây đầu, người lạ hiểu nhóm đang làm robot gì.
- Người xem tự tay xoay robot và thử kho hàng mini.
- Trang đạt các con số ở mục 6, có ảnh chụp kết quả đo.
- Người không biết code vẫn sửa được chữ, ảnh, thành viên.

**Điều phải tránh**
- Nói như thể robot đã chạy được. Đề tài đang nghiên cứu, nên dùng "mục tiêu", "đang phát triển".
- Hiệu ứng nhiều nhưng nặng, giật, hoặc làm khó đọc.
- Lộ số điện thoại, mã sinh viên, địa chỉ, email riêng, kinh phí.

**Chưa làm ở bản đầu:** tiếng Anh, tin tức, đăng nhập, chatbot, âm thanh tự phát.

## 2. Các cách đã cân nhắc

### Robot 3D

Mỗi cách được đóng gói thử và đo dung lượng sau khi nén (brotli).

| Cách | Dung lượng tải | Nhận xét |
|---|---|---|
| Three.js (thư viện phổ biến nhất) | 116,3 KB | Chưa tính phần robot. Nhiều tính năng web này không dùng tới |
| OGL (thư viện nhỏ) | 13,1 KB | Chưa tính phần robot |
| **Tự viết, không thư viện** | **3,1 KB** | **Đã gồm cả robot, xoay, nâng hàng, xem bên trong** |

**Chọn: tự viết.** Đổi lại, thêm chi tiết phức tạp sẽ tốn công hơn. Nếu sau này nhóm muốn dùng nguyên file SolidWorks thì nên chuyển sang Three.js, lúc đó chỉ thay phần robot, không phải làm lại trang.

### Khung trang web

| Cách | Được | Mất |
|---|---|---|
| WordPress, Wix | Tự sửa bằng chuột | Nặng hơn, khó đạt mục 6, có thể tốn phí |
| React hoặc tương tự | Hợp với ứng dụng lớn | Thừa so với một trang giới thiệu |
| **Trang tĩnh, nội dung để riêng một file** | Rất nhẹ, ít thứ để hỏng, đăng miễn phí được | Sửa chữ trong file thay vì kéo thả |

**Chọn: trang tĩnh.** Một lệnh dựng đọc file nội dung rồi tạo ra trang hoàn chỉnh.

## 3. Bố cục

*Làm lại ngày 25/12/2026. Bản đầu xếp mỗi phần thành "tiêu đề, một câu dẫn, khoảng trống lớn" nên nhìn giống slide. Đã xem 11 trang của các hãng robot và sản phẩm để có cái nhìn chung, không lấy bố cục của trang nào.*

**Ý tưởng riêng: trang web chính là mặt sàn kho, và robot tự tìm đường đi qua nó.**

- Các khối nội dung đóng vai kệ hàng. Robot nhỏ nhìn từ trên xuống đi từ màn hình đầu tới "bến" ở phần Liên hệ khi người xem cuộn trang.
- Đường đi được tính thật bằng thuật toán A* trên bố cục đang hiện, nên mỗi cỡ màn hình có một đường khác nhau. Đổi cỡ cửa sổ thì tính lại.
- Dòng chữ giải thích robot nhỏ chỉ là minh họa đã bỏ theo ý nhóm (26/12/2026).
- Chỉ có một điểm nhấn này. Mọi thứ xung quanh giữ yên: không thẻ bo góc đổ bóng, không dải màu chuyển, không hiệu ứng trồi lên khi cuộn.

**Màu.** Nền trắng `#FFFFFF`, xám sàn `#F3F5F8`, chữ `#0A1A33`, chữ phụ `#48566E`, nét `#D3DAE6`, xanh logo `#0047B3`. Màn hình đầu và phần Liên hệ là mặt sàn màu xanh logo, phần giữa nền trắng.

**Chữ.** Tiêu đề dùng Archivo bản rộng, nét đậm vừa. Nội dung dùng Be Vietnam Pro. Cả hai lưu kèm trang, chỉ giữ chữ cần dùng.

Thanh trên cùng: logo, Robot, Kho mini, Lộ trình, Nhóm, Liên hệ.

1. **Mở đầu, sàn xanh.** Robot 3D lớn đứng giữa, vỏ trắng, đang chở thùng hàng. Không có nút, không ghi chú: bấm vào robot thì nó phóng to ra toàn màn hình, nhìn thẳng mặt trước, vỏ đóng. Ở đó chỉ bấm vào mô hình mới có tác dụng: bấm thùng hàng thì nâng, bấm nữa thì hạ; bấm thân robot thì mở vỏ, bấm thân lần nữa thì đóng; kéo trên mô hình thì xoay; bấm hoặc kéo ra ngoài thì không có gì xảy ra. Vỏ đang mở, bấm chấm tròn nào thì máy quay tiến lại linh kiện đó, có mũi tên nối tới ô chú thích, các phần khác mờ đi. Câu giới thiệu nằm góc dưới bên trái. Vạch đường trắng chạy từ gầm robot xuống phần dưới.
2. **Vì sao.** Đoạn chữ lớn, lệch trái, chừa lối đi bên phải.
3. **Bên trong robot.** Robot đóng vỏ đứng dưới gầm kệ có thùng hàng, bên cạnh là bảng 6 linh kiện, không có nút. Bấm vào dòng nào thì robot mở vỏ, phóng to đúng linh kiện đó kèm mũi tên và ô chú thích; bấm lại thì về hình ban đầu.
4. **Bốn chức năng mục tiêu.** Bốn khối đặt so le như kệ trong kho, robot luồn qua giữa.
5. **Kho hàng mini.** Rộng hết trang. Xem mục 5.
6. **Hướng phát triển và lộ trình.** Lộ trình là chuỗi năm giai đoạn nối tiếp, tổng 7 tháng. Không ghi ngày cụ thể vì tài liệu chưa có.
7. **Nhóm.** Tên lớn, vai trò bên cạnh. Có ảnh thì ảnh hiện cùng tên, chưa có thì không để ô trống.
8. **Liên hệ, sàn xanh.** Bến đỗ của robot. Email chung, tên trường và khoa.

Trên điện thoại, các phần xếp một cột, chừa lối đi hẹp cho robot. Kéo ngang để xoay robot 3D, vuốt dọc vẫn cuộn bình thường. Tắt JavaScript vẫn đọc đủ nội dung.

## 4. Robot 3D

Dựng theo bản vẽ robot có bàn nâng trong slide của nhóm, có nhãn "Mô hình minh họa".

- **Kéo để xoay**, hoặc dùng phím mũi tên.
- **Nâng hàng:** cơ cấu nâng đưa bàn và thùng hàng lên.
- **Xem bên trong:** vỏ tách lên, hiện linh kiện. Chạm vào từng linh kiện để đọc tên và công dụng.

| Linh kiện | Giải thích trên web |
|---|---|
| Raspberry Pi 4, 4 GB | Bộ xử lý chính |
| STM32F103C8T6 | Vi điều khiển, ra lệnh cho phần chuyển động |
| RPLIDAR A1M8 | Cảm biến quét xung quanh 360° |
| Webcam Logitech 720p | Camera, dự kiến dùng nhận diện vật thể và mã QR |
| Ruwin RM570 | Mạch điều khiển động cơ |
| RW57STH56-3004A | Động cơ bước |

Danh sách này cũng có dạng chữ thường ngay bên dưới, để ai không dùng được 3D vẫn đọc đủ.

**Giữ cho nhẹ**
- Hình khối tạo bằng code, không tải file mô hình hay ảnh bề mặt.
- Robot tải sau khi chữ đã hiện, trong lúc chờ có hình tĩnh y hệt. Kho mini chỉ tải khi cuộn gần tới.
- Chỉ vẽ khi có chuyển động. Đứng yên hoặc cuộn qua thì dừng hẳn.
- Robot ở trang chủ tự xoay chậm (khoảng 31 giây một vòng). Mở toàn màn hình cũng xoay. Người xem chạm vào hoặc mở vỏ thì dừng ngay, để yên 2,5 giây (và đã đóng vỏ) mới xoay tiếp. Đổi tốc độ ở `src/robot/tu-quay.js`.
- Giới hạn độ nét trên màn hình quá sắc nét.
- Máy không hỗ trợ 3D thì giữ hình tĩnh.

**Bản nháp đã chỉ ra ba lỗi phải sửa khi làm thật**
- Mép bàn bị cắt trên màn hình điện thoại.
- Hiệu ứng chạy theo số khung hình, nên máy chậm sẽ thấy chậm theo. Phải tính theo thời gian thật.
- Mặt trắng bị lóa, mất chi tiết. Phải chỉnh lại ánh sáng.

## 5. Kho hàng mini

Đổi ngày 25/12/2026 theo yêu cầu: từ một robot thành nhiều robot, để người xem hình dung cách vận hành cả đội trong một kho.

- Kho 22 × 10 ô, nhìn từ trên xuống: 72 kệ, 3 trạm lấy hàng, 8 ô sạc. Điện thoại xoay dọc.
- 2, 5 hoặc 8 robot tự làm việc: nhận kệ, chui xuống gầm, nâng lên, chở tới trạm, xếp hàng chờ, trả kệ về chỗ cũ, pin yếu thì về sạc.
- Robot chở kệ chỉ đi trong lối. Robot không chở đi được dưới gầm kệ. Lối đi có chiều ưu tiên.
- Mỗi nhịp, robot đợi lâu nhất chọn ô trước, robot chắn đường phải tránh ra. Robot đứng yên quá lâu thì nhường lượt.
- Chạm vào kệ để gọi robot tới lấy. Chạm vào lối đi để đặt hoặc bỏ vật cản, các robot tính lại đường.
- Có nút tạm dừng. Ngừng vẽ khi cuộn đi chỗ khác. Máy đặt "giảm chuyển động" thì kho đứng yên tới khi bấm Chạy.
- Dòng ghi chú "đây là mô phỏng" dưới kho đã bỏ theo ý nhóm (26/12/2026).
- Câu dẫn dưới tiêu đề của phần robot, chức năng, kho và dòng "Chạm vào một kệ..." cũng đã bỏ (26/12/2026). Dưới bản đồ chỉ còn câu báo kết quả sau khi bấm.

## 6. Mục tiêu tối ưu, đo được

| Hạng mục | Mục tiêu |
|---|---|
| Điểm Lighthouse trên điện thoại (tốc độ, dễ tiếp cận, chuẩn web, tìm kiếm) | Từ 95/100 ở cả bốn mục |
| Dung lượng lần tải đầu, chưa tính 3D và kho mini | Tối đa 150 KB |
| Robot 3D | Tối đa 10 KB |
| Kho mini | Tối đa 10 KB |
| Nội dung chính hiện ra (điện thoại, mạng chậm giả lập) | Dưới 2 giây |
| Trang bị xô lệch khi tải | Gần như không (CLS dưới 0,02) |
| Thời gian vẽ một hình 3D | Dưới 8 ms trên máy đã thử, 16,7 ms là đủ 60 hình/giây |
| Khi robot đứng yên hoặc đã cuộn qua | 0 hình vẽ thêm |
| Kích thước màn hình | Không vỡ ở 390, 768 và 1280 px |

**Số đo của bản nháp robot**
- Dung lượng 3,1 KB sau nén.
- Vẽ một hình mất 3,4 ms, 95% số lần dưới 4,3 ms. Đo trên card đồ họa tích hợp Intel UHD, khung 1319×543.
- Đứng yên 4 giây: 0 hình vẽ thêm.
- **Chưa đo trên điện thoại thật.** Phải làm trước khi đăng.

**Ngoài tốc độ**
- Dễ tiếp cận: đủ tương phản, dùng được bằng bàn phím, có mô tả cho trình đọc màn hình, tôn trọng cài đặt giảm chuyển động (trừ robot 3D: luôn chuyển động, theo ý của nhóm).
- Tìm kiếm và chia sẻ: tiêu đề, mô tả và ảnh xem trước khi gửi link qua Zalo, Facebook.
- An toàn: không thu thập dữ liệu người xem, không nhúng mã của bên thứ ba.
- Mỗi lần dựng trang tự kiểm tra dung lượng và link hỏng. Vượt mức thì báo lỗi.

## 7. Dễ sửa và dễ giải thích

- Toàn bộ chữ, thành viên và lộ trình nằm trong một file `noi-dung.json`. Gõ sai thì lệnh dựng báo bằng tiếng Việt, chỉ rõ chỗ sai.
- Thay ảnh thành viên bằng cách bỏ ảnh vào thư mục `anh/`. Lệnh dựng tự thu nhỏ và nén.
- Kèm file `HUONG-DAN.md`: cách sửa, cách xem thử, cách đăng.
- Kèm file `HO-SO-TOI-UU.md`: đã tối ưu gì, vì sao, số đo ra sao, viết bằng lời thường để người trong nhóm tự trình bày được khi có người hỏi.

## 8. Ràng buộc khi làm

- Đặt trong thư mục riêng `MD-AUTOBOT/`, không đụng tới dự án cũ.
- Ảnh dùng SVG, WebP hoặc JPG cho nhẹ.
- Không đưa bốn tài liệu gốc vào thư mục web vì có thông tin cá nhân.
- Không dùng ảnh kho của công ty khác, không sao chép hình hay mã của Apple.
- Tên trường và khoa chỉ ghi bằng chữ cho tới khi được phép dùng logo.
- Lệnh dựng dùng Node và esbuild. Trang khi chạy không cần thư viện nào.

## 9. Mình tự quyết, nhóm sửa nếu muốn

- Dùng bản robot có bàn nâng, không dùng bản nhỏ có LiDAR trên nóc.
- Đăng ở dịch vụ trang tĩnh miễn phí, chọn cụ thể lúc sắp đăng. Nhóm tự tạo tài khoản.
- Chỉ có tiếng Việt, nhưng tách nội dung sẵn để thêm tiếng Anh sau.

## Trang "Xem thêm về dự án"

Trang riêng `xem-them.html`: mục mới nhất ở ô lớn, tài liệu xếp thành một tuyến chạy của robot (mỗi mục một điểm dừng), bài báo ở cột bên. Nội dung lấy từ `xemThem` trong `noi-dung.json`, để trống được.

## Hai thứ tiếng

Mỗi thứ tiếng có trang riêng (`index.html`, `xem-them.html` và `en.html`, `more.html`) dựng sẵn từ `noi-dung.json` và `noi-dung.en.json`, nên đổi ngôn ngữ không cần tải thêm gì và máy tìm kiếm đọc được cả hai. Nút quả địa cầu có mũi tên dùng thẻ `details` sẵn có của trình duyệt, tắt JavaScript vẫn bấm được. Bài báo, tài liệu khai một lần, hiện ở cả hai.

## 10. Cần nhóm bổ sung

Không chặn việc bắt đầu. Chỗ thiếu ghi "cần bổ sung" trong bản xem thử và phải điền xong hoặc bỏ đi trước khi đăng. Riêng địa chỉ web được để trống, vì đăng lần đầu xong mới có.

- Bản vẽ robot có phải do nhóm tự làm không.
- Ảnh, vai trò của từng người và sự đồng ý đưa lên web, gồm cả thầy hướng dẫn.
- Email chung của nhóm.
- Phép dùng logo trường và khoa, nếu muốn đặt logo.
