# Giải phẫu ô tô

[![Chiếc xe Trường Sơn 4×4 được tháo rời](anh/bia.jpg)](https://hungprodegai.github.io/giai-phau-o-to/)

**Mở xem ngay: https://hungprodegai.github.io/giai-phau-o-to/**

Mô hình 3D một chiếc xe 4×4 với hơn 2.100 chi tiết, xem thẳng trên trình duyệt, không phải cài gì. Bấm vào bộ phận nào thì phóng to bộ phận đó, bấm tiếp thì vào sâu hơn, tới từng vòng bi và bu-lông. Tên gọi và lời giải thích đều bằng tiếng Việt.

Lần đầu mở, trang cần tải khoảng 13 MB.

| Nhìn xuyên | Cắt đôi | Tháo rời |
| --- | --- | --- |
| ![Xe nhìn xuyên lớp vỏ, thấy máy, ghế và khung gầm](anh/nhin-xuyen.jpg) | ![Động cơ cắt đôi, thấy pít-tông và trục khuỷu](anh/cat-doi.jpg) | ![Động cơ tháo rời từng phần](anh/thao-roi.jpg) |

## Làm được gì

- Nổ máy rồi xem pít-tông, xu-páp, bánh răng chạy.
- Vào số, gài hai cầu, đánh lái, đạp phanh, qua ổ gà, mở cửa, bật đèn, gạt mưa.
- Đi theo sáu câu chuyện, ví dụ giọt xăng đi từ bình tới bánh xe ra sao, hay đạp phanh thì chuyện gì xảy ra.
- Tìm bộ phận bằng tên miền Bắc, tên miền Nam hoặc tiếng thợ: vỏ xe, nhớt, thắng, bạc đạn, củ đề.

Cách dùng đầy đủ nằm trong [HUONG-DAN.md](HUONG-DAN.md).

## Dùng khi không có mạng

Bấm chuột phải vào [Xe-Oto.html](https://hungprodegai.github.io/giai-phau-o-to/Xe-Oto.html), chọn "Lưu liên kết thành…", rồi bấm đúp vào file vừa lưu. Cả chiếc xe nằm trong một file 17 MB.

## Chạy và sửa trên máy của bạn

Cần [Node.js](https://nodejs.org) bản 22 trở lên.

```
git clone https://github.com/hungprodegai/giai-phau-o-to.git
cd giai-phau-o-to
npm install
npm run dev
```

| Thư mục | Bên trong có gì |
| --- | --- |
| `cad/` | Hình của từng chi tiết, dựng bằng mã. `cad/parts/` chia theo từng hệ thống, kèm lời giải thích |
| `src/` | Trình xem 3D |
| `data/` | Kết quả dựng hình để trình xem đọc |
| `tools/` | Đóng gói, chụp ảnh, kiểm tra, tự bấm thử mọi nút |

Khi nhánh `main` có thay đổi, trang web tự cập nhật sau vài phút.

## Lưu ý

Đây là chiếc xe tưởng tượng, vẽ ra để học. Hình dạng và cách hoạt động theo nguyên lý chung của ô tô, không phải bản vẽ hay tài liệu sửa chữa của một xe có thật.

## Thư viện đã dùng

[three.js](https://threejs.org) và [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) để vẽ hình, [manifold](https://github.com/elalish/manifold) để dựng khối, phông chữ [Barlow](https://github.com/jpt/barlow).
