# Nên mua không? (v2)

Cấu trúc:
- index.html       giao diện
- css/style.css    kiểu dáng (tự đổi sáng/tối theo máy)
- js/app.js        logic, luật gợi ý BUY / WAIT / THINK AGAIN
- api.php          lưu dữ liệu vào data/data.json, có đăng nhập tuỳ chọn
- config.php       đặt mật khẩu (để trống = không cần đăng nhập)
- data/            chứa dữ liệu (.htaccess chặn truy cập trực tiếp)

## Có gì mới ở v2
- Thống kê: tiền đã tránh được (món bỏ qua), đã mua, đang chờ
- Tab Đang chờ / Đã mua / Đã bỏ qua, có thể đưa món về lại danh sách chờ
- Câu hỏi "đã có món tương tự?" ảnh hưởng điểm cần thiết
- Mua sớm trước 24 giờ phải bấm xác nhận lần hai
- Xuất / nhập file backup JSON
- Mật khẩu tuỳ chọn (config.php), dữ liệu v1 cũ vẫn đọc được

## Chạy thử (cần PHP)
    php -S localhost:8000
rồi mở http://localhost:8000

## Bật mật khẩu
Mở config.php, sửa 'password' => 'mat-khau-cua-ban'. Nhớ dùng HTTPS khi đưa lên mạng.

## Đưa lên hosting
Upload cả thư mục, cho data/ quyền ghi (chmod 755 hoặc 775).
Host không có PHP (Netlify, GitHub Pages): web vẫn chạy, tự chuyển sang localStorage (không có mật khẩu).
Nginx: thêm "location /data { deny all; }" vì .htaccess không có tác dụng.
