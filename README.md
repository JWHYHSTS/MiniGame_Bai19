# Maze Escape 3D · Bí ẩn mê cung cổ đại

Toán 9 · Bài 19 · Phương trình bậc hai một ẩn

## Chạy trò chơi

Giải nén và mở `index.html` bằng trình duyệt hỗ trợ WebGL. Có thể dùng máy chủ tĩnh nếu trình duyệt hạn chế lưu dữ liệu khi mở trực tiếp. Mã nguồn, thư viện, phông chữ và ảnh quái vật đều có sẵn trong gói.

Để đưa lên GitHub Pages, chép **toàn bộ nội dung sau khi giải nén** vào thư mục gốc của kho mã, gồm cả `fonts/` và `portraits/`. Tệp `index.html` phải nằm ngay ở cấp gốc. Trong Settings → Pages, chọn Deploy from a branch → main → / (root) rồi bấm Save. Khi thay bản cũ, tải lại bằng Ctrl + F5 nếu trình duyệt còn hiển thị bản trước.

## Góc nhìn và điều khiển

Góc 60° giữ chiều sâu của khung cảnh. Góc 90° nhìn thẳng xuống lối đi. Cả hai dùng camera trực giao, giữ cố định hướng lên của bản đồ, không rung khi bị đánh và không tự thu phóng. Máy lưu góc nhìn và mức phóng đã chọn. Mặc định bật **Giảm chuyển động** trong phần cài đặt. Có thể bỏ chọn để thấy thêm các hạt sáng, hiệu ứng và sinh vật đồng hành. Nếu máy yếu, chọn đồ họa **Nhẹ** để giảm độ phân giải và tắt bóng đổ.

| Thao tác | Bàn phím và chuột | Cảm ứng |
| --- | --- | --- |
| Di chuyển theo hướng màn hình | WASD hoặc phím mũi tên | Kéo cần tròn |
| Tăng tốc | Giữ Shift | Giữ Chạy khi di chuyển |
| Đổi góc nhìn | V | Chạm nút 60° hoặc 90° |
| Thu phóng từ 80% đến 150% | Cuộn chuột, phím + hoặc − | Chụm hoặc tách hai ngón trên nền mê cung, hoặc bấm + và − |
| Về 100% | Bấm chỉ số phần trăm | Chạm chỉ số phần trăm |
| Mở hoặc thu bản đồ | M | Chạm bản đồ |
| Soi đường | G | Dẫn đường |
| Giải câu hỏi gần pha lê | E | Giải mã |

## Vượt mê cung

Mỗi lượt tạo đường đi mới. Thu thập 4 pha lê bằng cách giải toán, sau đó bước vào cổng đã mở. Khi hết máu, nhân vật trở về điểm xuất phát và vẫn giữ kết quả giải toán. Rương vàng cấp vật phẩm. Vòng đỏ trên nền báo vị trí bẫy.

| Màn | Kích thước | Thủ lĩnh | Quái tuần tra | Thời gian cảnh báo |
| --- | --- | --- | --- | --- |
| Rừng cổ đại | 6 × 6 | Hộ vệ đá | Dơi lá, Sói rêu | 1,15 giây |
| Đền dung nham | 8 × 8 | Quỷ lửa | Phượng hoàng tro, Bọ cạp mắc-ma, Nhện hỏa ngục, Mắt lửa | 0,90 giây |
| Thành băng vĩnh cửu | 10 × 10 | Rồng băng | Người tuyết nổi giận, Voi ma mút, Sứa cực quang, Hiệp sĩ cánh cụt, Bọ tê giác băng, Hồn ma sương giá | 0,68 giây |

Quái chỉ bắt đầu tuần tra sau khi bạn di chuyển. Dấu chấm than màu cam báo bạn vừa bị phát hiện. Khi quái đuổi, mũi tên chỉ về mối đe dọa gần nhất, còn số cộng thêm cho biết có bao nhiêu con khác cũng đang chú ý. Rẽ khuất sau tường để cắt tầm nhìn. Dấu hỏi báo quái đang tìm kiếm. Quái và bẫy dừng khi bạn giải toán hoặc mở bản đồ lớn.

Từ trang chủ, chọn **Khám phá quái vật 3D**, chọn vùng và ảnh của từng con. Kéo để xoay mô hình, dùng hai mũi tên để chuyển mẫu và nhấn Esc để về trang chủ.

## Giáo viên

Ngân hàng 36 câu, chia thành ba màn. Mỗi màn có 4 nhóm, mỗi nhóm 3 câu. Mỗi lượt chọn một câu trong từng nhóm, tổng cộng 12 câu. Chế độ giáo viên cho phép thử từng màn, đặt thủ lĩnh gần điểm xuất phát để xem cách truy đuổi, điều chỉnh độ khó và thời gian, sửa câu hỏi, xuất hoặc nhập JSON và xuất thành tích CSV. Khi sửa JSON, giữ nguyên cấu trúc và thứ tự các nhóm. Lượt chơi thử không ghi vào thành tích.

Mã giáo viên trên trang tĩnh chỉ giúp hạn chế truy cập thông thường. Dữ liệu và thay đổi câu hỏi lưu cục bộ theo trình duyệt và tên miền. Nên dùng biệt danh trên máy chung và xuất kết quả trước khi xóa dữ liệu trang.

## Mã nguồn

- `main.js` quản lý trò chơi, mê cung, điều khiển, câu hỏi và chế độ giáo viên. `bank.js` chứa câu hỏi gốc.
- `tactical.js` và `tactical.css` quản lý camera, sương mù, các điểm đánh dấu và giao diện cảm ứng.
- `hunt.js` quản lý đội hình, phát hiện và truy đuổi. `bestiary.js` bổ sung mô hình, chuyển động và hành vi riêng của các loài.
- `art.js` phụ trách vật liệu, môi trường, hiệu ứng và phòng trưng bày. `portraits/` chứa ảnh thu nhỏ kết xuất từ chính mô hình 3D.
- Three.js và KaTeX đi kèm giấy phép trong `LICENSE-three` và `LICENSE-katex`. Âm thanh được tổng hợp bằng Web Audio.
