# Hồ sơ tối ưu

Trang này đã làm gì để nhẹ và nhanh, vì sao, và đo được bao nhiêu. Mọi số dưới đây đo ngày 25/12/2026 trên một máy tính Windows có card Intel UHD, trang chạy ngay trên máy đó. Chưa đo trên điện thoại thật và chưa đo sau khi đưa lên mạng.

## Kết quả

| Đo cái gì | Kết quả | Mức tự đặt |
|---|---|---|
| Điểm tốc độ Lighthouse, giả lập điện thoại, 3 lượt | 99, 100, 100 | |
| Điểm dễ tiếp cận, cách làm đúng chuẩn, tìm kiếm | 100, 100, 100 | |
| Nội dung chính hiện ra (giả lập mạng điện thoại chậm) | khoảng 1,4 giây | |
| Trang bị nhảy khi tải (thang 0 là không nhảy) | 0 | |
| Dung lượng lần tải đầu | 95,2 KB | tối đa 150 KB |
| Robot 3D | 6,8 KB | tối đa 10 KB |
| Kho nhiều robot | 5 KB | tối đa 10 KB |
| Bài thử tự động | 100/100 đạt | |

Dung lượng tính sau khi nén, đúng như lúc gửi qua mạng.

## Năm việc đáng kể nhất

**1. Tự viết phần vẽ 3D thay vì dùng thư viện.** Thư viện phổ biến Three.js nặng 116,3 KB trong bản thử của chúng tôi. Robot chỉ gồm các khối đơn giản nên phần tự viết còn 5,4 KB.

**2. Đưa việc vẽ robot sang luồng riêng.** Trước đó điểm tốc độ là 72 đến 73, vì trình duyệt bận dựng 3D nên trang đứng khoảng 1,6 đến 2,3 giây. Khi việc này chạy ở luồng nền, thời gian đứng còn 50 đến 143 phần nghìn giây.

**3. Tải khi cần.** Chữ hiện trước. Robot 3D và kho chỉ tải khi người xem sắp cuộn tới. Trong lúc chờ có hình tĩnh cùng kích thước nên trang không nhảy.

**4. Chỉ vẽ khi có thay đổi.** Robot 3D đứng yên thì không vẽ lại khung nào. Kho ngừng hẳn khi bấm Tạm dừng hoặc khi cuộn đi chỗ khác, nên đỡ tốn pin.

**5. Font và ảnh vừa đủ.** Font chỉ giữ những chữ thật sự dùng, có đủ tiếng Việt. Ảnh có hai cỡ để điện thoại không phải tải cỡ lớn.

## Kho nhiều robot hoạt động thế nào

Kho có 72 kệ, 3 trạm lấy hàng, 8 ô sạc và 2, 5 hoặc 8 robot. Mỗi robot tự lặp lại: nhận một kệ, chui xuống gầm, nâng kệ, chở tới trạm, chờ người lấy hàng, trả kệ về chỗ cũ. Pin yếu thì về sạc. Mỗi kệ có mã riêng từ A1 đến I8. Hệ thống giao lệnh lần lượt cho từng robot: mã kệ bay từ hàng đơn chờ xuống robot, kệ đó sáng lên kèm số robot, và bảng bên dưới ghi rõ robot nào đang lấy kệ nào, giao tới trạm nào.

Các robot tránh nhau bằng bốn luật:

1. Mỗi ô chỉ một robot được giữ. Trước khi đi, robot phải giữ được ô kế tiếp.
2. Robot đợi lâu nhất được chọn ô trước. Robot chắn đường phải tránh sang ô khác.
3. Robot đứng yên quá lâu thì nhường lượt, vì có thể chính nó đang chặn lối ra của robot kia.
4. Lối đi có chiều ưu tiên, nên các robot ít gặp nhau đối đầu.

Hai luật đầu dựa trên ý tưởng PIBT trong nghiên cứu về nhiều robot cùng tìm đường (Priority Inheritance with Backtracking).

| Đã thử | Kết quả |
|---|---|
| 175 kho ngẫu nhiên, từ 2 đến 8 robot, mỗi kho 10 phút mô phỏng | Không lần nào chạm nhau |
| Lâu nhất không có kệ nào được giao | 43,6 giây |
| Kho chậm nhất trong số đó | mỗi robot giao trung bình 19,6 kệ trong 10 phút |
| Tính và vẽ một khung, 8 robot | giữa 0,6 ms trên máy tính, 1,6 ms khi giả lập máy chậm hơn 4 lần |

Màn hình 60 hình mỗi giây cho phép 16,7 ms mỗi khung, nên phần này còn dư nhiều.

**Nói đúng khi có người hỏi:** đây là mô phỏng để hình dung, không phải phần mềm của robot thật, và không dùng Deep Reinforcement Learning. Robot thật còn phải xử lý sai số cảm biến, mất sóng và người đi lại.

## Khi máy người xem không thuận lợi

| Tình huống | Trang làm gì |
|---|---|
| Không hỗ trợ 3D hoặc 3D bị lỗi giữa chừng | Hiện hình tĩnh của robot |
| Tắt JavaScript | Vẫn đọc được toàn bộ chữ |
| Cài đặt "giảm chuyển động" | Kho đứng yên tới khi bấm Chạy |
| Chỉ dùng bàn phím | Đi được tới mọi nút, gọi kệ và đặt vật cản bằng phím mũi tên và Enter |

## Còn hạn chế

- Lần cuộn đầu tiên trong trình duyệt vừa mở có vài khung hình khựng 0,08 đến 0,27 giây. Tắt robot 3D và kho đi vẫn còn, nên nhiều khả năng do trình duyệt vẽ lần đầu.
- Chưa thử trên điện thoại thật.
