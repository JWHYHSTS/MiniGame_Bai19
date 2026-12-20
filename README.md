# Maze Escape 3D · Survival Edition

Toán 9 · Bài 19 · Phương trình bậc hai một ẩn

## Chạy trò chơi

Giải nén và mở `index.html` bằng trình duyệt hỗ trợ WebGL. Có thể dùng máy chủ tĩnh nếu trình duyệt hạn chế lưu dữ liệu khi mở trực tiếp. Mã nguồn, thư viện, phông chữ và ảnh quái vật đều có sẵn trong gói.

Để đưa lên GitHub Pages, chép **toàn bộ nội dung sau khi giải nén** vào thư mục gốc của kho mã, gồm cả `fonts/` và `portraits/`. Tệp `index.html` phải nằm ngay ở cấp gốc. Trong Settings → Pages, chọn Deploy from a branch → main → / (root) rồi bấm Save. Khi thay bản cũ, tải lại bằng Ctrl + F5 nếu trình duyệt còn hiển thị bản trước.

## Chơi màn hình ngang trên điện thoại

1. Mở **index.html** hoặc đường dẫn GitHub Pages. Ở sảnh, chạm **Chơi màn hình ngang** ngay dưới tên bài học khi máy đang dọc. Nút này cũng có ở sân tập, trong mê cung, màn giới thiệu và menu tạm nghỉ **Ⅱ**.
2. Cầm máy ngang. Nếu trình duyệt hỗ trợ, game sẽ yêu cầu toàn màn hình và khóa hướng ngang. Khi máy khóa dọc, game sẽ xoay phần hiển thị trong trang. Lúc đó, đặt cạnh trên của điện thoại ở bên trái. Thanh địa chỉ có thể vẫn hiện.
3. Kéo cần tròn bên trái để đi. Vuốt vùng trống bên phải để xoay camera trong TPP hoặc FPP. Chạm **Cao** để nhìn từ trên xuống và chạm bản đồ nhỏ để phóng to. Chạm lại bản đồ để đóng.
4. Chạm **Tự động** rồi cầm máy theo chiều bạn muốn. Nếu đang bị quái đuổi, có thể bấm **Ⅱ** trước khi đổi hướng. Chế độ ngang được giữ khi chuyển giữa sảnh, sân tập và các màn trong cùng phiên. Khi mở lại trang, game mặc định theo hướng máy.

Ví dụ, trong sân tập, đẩy cần tròn lên tới pha lê, thả tay, chạm **Giải mã** rồi chọn B. Khi giải phương trình có ô nhập, chạm ô cần điền, dùng các nút số và ký hiệu trong game. Có thể chọn **Vô nghiệm** hoặc **Bàn phím** để nhập chữ. Cuộn trong hộp thoại để xem các nút phía dưới.

**Khi cập nhật GitHub Pages**, tải lên cả `index.html`, `maze.html`, `screen.js`, `mobile.js`, `mobile.css` cùng toàn bộ mã nguồn, phông chữ và hình ảnh trong gói. Mở trang qua `index.html` để có điều khiển xoay. Tệp `maze.html` chứa trò chơi chạy bên trong trang này.

## Lần đầu chơi

1. Chọn **Tập chơi** ở sảnh. Sân tập có một pha lê, không có bẫy hay quái và không ghi đè lượt đã lưu.
2. Đi thẳng tới pha lê xanh. Trên máy tính, giữ W khoảng một giây rồi thả. Trên điện thoại, đẩy cần tròn bên trái lên rồi thả tay.
3. Khi hiện **Giải mã**, nhấn F hoặc chạm nút Giải mã. Câu mẫu hỏi hai nghiệm của x² − 9 = 0. Chọn B vì cả −3 và 3 đều có bình phương bằng 9.
4. Góc nhìn chuyển lên cao để bạn tập đọc đường. Bấm G hoặc Dẫn đường, sau đó giữ S hoặc kéo cần xuống để về cổng vàng. Chọn **Chơi chính thức** hoặc về sảnh để tiếp tục lượt cũ.

Trong hành trình thật, mở Hướng dẫn bất cứ lúc nào bằng H hoặc dấu hỏi. Trên máy tính, nếu chuột đang xoay camera thì nhấn Esc để tạm nghỉ và chọn Hướng dẫn. Menu này có ba mục gồm Máy tính, Điện thoại và Mẹo & ví dụ.

## Góc nhìn và điều khiển

TPP đặt camera sau vai, giúp quan sát nhân vật. FPP nhìn qua mắt nhân vật, với đèn pin bên phải và la bàn bên trái. Góc chiến thuật giữ hướng Bắc ở phía trên. Chọn 60° để nhìn nghiêng hoặc 90° để nhìn thẳng xuống. Nếu thấy khó chịu khi xoay, chuyển sang góc chiến thuật, bật Giảm chuyển động và giảm độ nhạy trong Cài đặt.

| Thao tác | Máy tính | Điện thoại |
| --- | --- | --- |
| Di chuyển | WASD hoặc các phím mũi tên | Kéo cần tròn, thả để dừng |
| Nhìn quanh khi chơi TPP/FPP | Di chuột sau khi vào game. Nếu chưa khóa được chuột, bấm nền hoặc giữ chuột trái và kéo | Vuốt trên vùng trống, kết hợp với cần bên trái |
| Quan sát tự do | Giữ Alt rồi rê chuột, thả để trở lại | Vuốt nền để xoay hướng nhìn và hướng đi |
| Chạy | Giữ Shift khi di chuyển | Chạm Chạy để bật, chạm Đi bộ để tắt |
| TPP ↔ FPP | V | Chạm tên góc đang dùng |
| Đổi vai trong TPP | Q sang trái, E sang phải | Đổi vai |
| Vào hoặc rời góc chiến thuật | C | Cao hoặc Trở về |
| Chỉnh góc chiến thuật | Bấm 60° hoặc 90°. Cuộn chuột để thu phóng | Chạm 60° hoặc 90°. Chụm hoặc tách hai ngón |
| Giải mã pha lê hoặc mở rương | Đến gần rồi bấm F | Chạm Giải mã hoặc Mở rương |
| Hiện đường sáng | G | Dẫn đường |
| Bản đồ lớn | M | Chạm bản đồ để mở hoặc đóng |
| Đèn pin | L | Đèn |
| Xem vật phẩm | Tab | Túi |
| Tạm nghỉ, trả con trỏ | Esc | Ⅱ |

Thanh trắng là máu, thanh vàng là thể lực. Thả Shift hoặc chọn Đi bộ để hồi sức. Nếu vừa ra khỏi menu mà chuột chưa điều khiển được camera, bấm lại nền game hoặc giữ và kéo chuột trái. Một số trình duyệt giới hạn việc khóa chuột sau khi nhấn Esc.

Đường sáng tồn tại 9 giây và dùng lại được sau 15 giây kể từ lúc kích hoạt. Trên bản đồ, mũi tên trắng là bạn, đỏ là quái, xanh ngọc là pha lê, cam là rương, vàng là cổng và hồng là bẫy. Chỉ những vùng đã khám phá mới được hiển thị.

Khi trả lời, dùng các nút −, / và √ dưới ô nhập nếu bàn phím điện thoại thiếu ký hiệu. Hai nghiệm có thể nhập theo bất kỳ thứ tự nào. Với bài toán hình chữ nhật, điền theo nhãn Rộng và Dài. Đúng ngay được 100 điểm, mỗi lần sai giảm 30, hết giờ giảm 20, tối thiểu 40 điểm khi giải đúng. Qua mỗi cổng được 150 điểm, vàng cộng vào tổng điểm.

## Vượt mê cung

Mỗi lượt tạo đường đi mới. Thu thập 4 pha lê bằng cách giải toán, sau đó bước vào cổng đã mở. Khi hết máu, nhân vật trở về điểm xuất phát và vẫn giữ kết quả giải toán. Mở rương bằng F hoặc nút Mở rương để nhận 25 vàng và kích hoạt ngay một vật phẩm. Hồi máu cộng tối đa 40. Tăng tốc, tàng hình, đóng băng và khiên kéo dài 15 giây. Vòng đỏ trên nền báo vị trí bẫy.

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

- `expedition.js` điều khiển camera, ánh sáng, bàn tay, hiệu ứng môi trường, âm thanh định hướng và chuyển động áo choàng. `interface.js` và `survival.css` phụ trách sảnh, HUD, sân tập, hướng dẫn và các nút điều khiển.
- `main.js` quản lý trò chơi, mê cung, điều khiển, câu hỏi và chế độ giáo viên. `bank.js` chứa câu hỏi gốc.
- `tactical.js` và `tactical.css` quản lý camera, sương mù, các điểm đánh dấu và giao diện cảm ứng.
- `hunt.js` quản lý đội hình, phát hiện và truy đuổi. `bestiary.js` bổ sung mô hình, chuyển động và hành vi riêng của các loài.
- `art.js` phụ trách vật liệu, môi trường, hiệu ứng và phòng trưng bày. `portraits/` chứa ảnh thu nhỏ kết xuất từ chính mô hình 3D.
- Three.js và KaTeX đi kèm giấy phép trong `LICENSE-three` và `LICENSE-katex`. Âm thanh được tổng hợp bằng Web Audio.

## Hiệu năng và lưu trữ

Có bốn mức đồ họa từ Thấp tới Ultra. Trên điện thoại nên xoay ngang và chọn mức Thấp hoặc Trung bình nếu hình ảnh giật. Game dựng mô hình trực tiếp bằng Three.js và dùng bộ xương cho áo choàng. Hiệu ứng phát sáng sử dụng vật liệu và quầng sáng cục bộ. Trò chơi chạy độc lập, không cần tải tệp mô hình hoặc gọi API. Không có máy chủ đồng bộ dữ liệu.
