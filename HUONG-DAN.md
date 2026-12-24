# Giải phẫu ô tô: xe Trường Sơn 4×4

Có hai cách mở, dùng giống hệt nhau:
- Có mạng: vào https://hungprodegai.github.io/giai-phau-o-to/ bằng máy tính hoặc điện thoại.
- Không có mạng: bấm đúp vào `Xe-Oto.html` để mở bằng Chrome hoặc Edge. Không cần cài gì.

## Cách xem
- Bấm một bộ phận để phóng to, bấm tiếp để vào sâu hơn. Phím Esc hoặc mũi tên trên cùng để lùi ra.
- Kéo để xoay, lăn chuột để tới gần, kéo chuột phải để dời hình.
- Bốn cách xem: Nguyên khối, Nhìn xuyên, Cắt đôi, Tháo rời (phím 1 đến 4).
- Nút Tên gọi bật hoặc tắt tên các bộ phận quanh xe.
- Chưa biết bắt đầu từ đâu thì chọn một trong sáu câu chuyện ở bảng bên phải.

## Cho xe hoạt động
- Nổ máy (phím M) để xem chi tiết chạy.
- Điều khiển mở bảng ở bên phải: vào số, dẫn động hai cầu, đánh lái, phanh, qua ổ gà, mở cửa, bật đèn, gạt mưa. Bật đèn thì phòng tự tối đi cho dễ nhìn.
- Tiếng máy lúc đầu tắt, bấm nút Tiếng máy để nghe.
- Đưa về ban đầu để tắt hết và đóng hết.

## Tìm bộ phận
Gõ có dấu hay không dấu đều được. Tên miền Nam và tiếng thợ cũng hiểu: vỏ xe, nhớt, thắng, bố thắng, bạc đạn, phuộc, củ đề, lazang, béc phun.

## Trên điện thoại
Chạm để phóng to, vuốt để xoay, chụm hai ngón để tới gần. Vuốt bảng chữ phía dưới lên để đọc giải thích.

## Sửa chiếc xe (cần Node.js)
- `npm install` một lần, rồi `npm run dev` để xem thử khi đang sửa.
- `cad/parts/` chứa hình và lời giải thích của từng hệ thống. `src/` là trình xem. `src/tours.js` là các câu chuyện.
- `node tools/check.mjs` kiểm tra tên và mã. `npm run build` tạo lại `Xe-Oto.html`.
- `npm run thu` tự bấm thử mọi nút bằng Chrome, mất vài phút. Thêm `-- edge` để thử bằng Edge.

## Đăng bản mới lên trang web
Sửa hình trong `cad/` thì chạy `npm run build` trước. Sau đó chạy lần lượt:
- `git add -A`
- `git commit -m "Ghi ngắn gọn đã sửa gì"`
- `git push`

Vài phút sau trang web tự đổi theo.
