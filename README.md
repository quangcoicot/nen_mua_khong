# Nên Mua Không?

Trợ lý cân nhắc chi tiêu chạy ngay trên trình duyệt. Gõ tên món đồ để tra giá và review trên nhiều nền tảng, sau đó chấm điểm xem có nên mua không và chờ hạ nhiệt trước khi xuống tiền.

Cả app nằm trong một file `nen-mua-khong.html`, không cần cài đặt hay chạy server.

## Cách dùng

1. Mở `nen-mua-khong.html` bằng trình duyệt (Chrome, Edge, Safari, Firefox đều được).
2. Cần có mạng để tải Tailwind CSS và font từ CDN.

## Hai tab chính

### Tra cứu

- Nhập tên sản phẩm một lần, app ghép sẵn đường dẫn tìm kiếm cho 11 nền tảng:
  - **Mạng xã hội và cộng đồng:** Facebook, TikTok, Threads, Reddit
  - **Tìm kiếm và đánh giá:** Google Search, Google Shopping, Websosanh.vn, YouTube
  - **Sàn thương mại điện tử:** Shopee, Lazada, Tiki
- Chọn thêm từ khóa mở rộng như review chân thực, có nên mua, thanh lý/pass đồ, giá rẻ, chính hãng, phốt/lừa đảo, so sánh, lỗi thường gặp. Chuỗi từ khóa hoàn chỉnh hiện ngay bên dưới ô tìm kiếm.
- Bấm vào từng nền tảng để mở tab tìm kiếm, hoặc "Mở tất cả" để mở cả nhóm cùng lúc (trình duyệt có thể chặn pop-up, hãy cho phép nếu được hỏi).
- Lưu 10 sản phẩm tra cứu gần nhất để bấm lại nhanh.
- "Đưa vào cân nhắc" chuyển thẳng tên món sang tab Cân nhắc.

### Cân nhắc

Điền form "Món muốn mua" gồm ba nhóm:

| Nhóm | Thông tin |
|---|---|
| Về món đồ | Tên, giá, link, mục đích mua |
| Mức độ cần thiết | Mức cấp thiết, tần suất dùng, đã có món tương tự chưa, dùng được bao lâu |
| Tài chính | Ngân sách còn lại, thu nhập hằng tháng (không bắt buộc), có đang bị kích thích bởi khuyến mãi không, có muốn món này hơn 2 tuần chưa |

Kết quả hiện ngay khi bạn nhập giá và ngân sách. Bấm "Lưu vào danh sách" để đưa món vào hàng chờ hạ nhiệt.

## Cách chấm điểm

Điểm bắt đầu từ 50 rồi cộng trừ theo các yếu tố sau:

- Giá so với ngân sách còn lại (vượt ngân sách bị trừ nặng)
- Chi phí mỗi lần dùng, tính từ tần suất và thời gian dùng (chỉ xét với món từ 200.000 đ)
- Mức cấp thiết và tần suất dùng
- Đã có món tương tự dùng tốt hay chưa
- Bị kích thích bởi khuyến mãi hoặc đám đông (trừ điểm)
- Đã muốn món này hơn 2 tuần (cộng điểm)
- Có nêu được mục đích mua hay không
- Giá quy ra giờ công, nếu có nhập thu nhập (tính trên 176 giờ làm mỗi tháng)

Điểm cuối nằm trong khoảng 0 đến 100, kèm độ tin cậy của kết quả:

| Kết luận | Điều kiện |
|---|---|
| Nên mua | Điểm từ 65 trở lên và giá không vượt ngân sách |
| Cân nhắc kỹ | Điểm từ 40 đến 64 |
| Không nên mua | Điểm dưới 40, hoặc giá vượt ngân sách |

## Thời gian hạ nhiệt

Mỗi món lưu vào danh sách phải chờ một khoảng thời gian trước khi được đánh dấu "Đã mua":

| Giá | Thời gian chờ cơ bản |
|---|---|
| Dưới 200.000 đ | 6 giờ |
| Dưới 1.000.000 đ | 24 giờ |
| Dưới 5.000.000 đ | 48 giờ |
| Từ 5.000.000 đ | 72 giờ |

Điều chỉnh thêm: món "cực kỳ cần thiết" chờ ngắn lại còn 1/4, món "chỉ là nhất thời" chờ lâu gấp 1,5 lần, và bị kích thích bởi khuyến mãi thì cộng thêm 24 giờ.

Nút "Tua nhanh" chỉ để thử app, bấm vào là bỏ qua thời gian chờ.

## Danh sách và thống kê

- Ba trạng thái: **Đang chờ**, **Đã mua**, **Đã bỏ qua**. Có thể hoàn tác hoặc xóa (bấm xóa hai lần để xác nhận).
- Bấm "Đã mua" sẽ tự trừ vào ngân sách còn lại. Hoàn tác thì cộng lại.
- Ba ô thống kê hiển thị tiền đã tránh được, tổng chi tiêu đã mua và tổng giá trị các món đang chờ.
- Khi đã quyết định từ 3 món trở lên, app đưa ra nhận xét về tỷ lệ bạn bỏ qua và cảnh báo nếu bạn vẫn mua món mà app khuyên không nên.

## Dữ liệu

- Danh sách, ngân sách và thu nhập được lưu tự động trong `localStorage` của trình duyệt (khóa `nmk_v3`). Lịch sử tra cứu lưu ở khóa `nmk_search_hist`.
- Dữ liệu chỉ nằm trên trình duyệt và thiết bị đang dùng, không gửi đi đâu. Xóa dữ liệu trình duyệt thì mất, nên hãy sao lưu định kỳ.
- **Xuất file backup** tải về một file `.json`. **Nhập từ file** gộp thêm các món từ file đó vào danh sách hiện tại, không ghi đè dữ liệu cũ.

## Công nghệ

- HTML, CSS và JavaScript thuần trong một file
- [Tailwind CSS](https://tailwindcss.com) qua CDN
- Font Be Vietnam Pro và Plus Jakarta Sans từ Google Fonts
- Bảng màu: xanh cobalt làm màu chính, vàng nắng làm màu nhấn

## Giới hạn

- Các nền tảng có thể đổi cấu trúc đường dẫn tìm kiếm, khi đó nút tương ứng có thể không còn mở đúng kết quả.
- Điểm số là gợi ý dựa trên quy tắc đơn giản, không thay thế việc tự cân nhắc hoàn cảnh tài chính của bạn.
