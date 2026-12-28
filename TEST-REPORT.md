# Báo cáo kiểm thử V1.0
Ngày kiểm thử: 28/12/2026.
- Node.js 24: 8/8 nhóm test đạt, gồm 146.097/146.097 ngày chuyển đổi âm-dương-âm hai chiều theo bảng thư viện. Đối chiếu mốc tham khảo độc lập; không đồng nghĩa đã xác minh thiên văn từng ngày với nguồn độc lập.
- Chromium 158, Playwright: tải app ở đường dẫn con /MyLich/, chọn ngày, chuyển ngày, lọc giờ, lịch tháng/năm, đổi ngày thuận/nghịch và từ chối tháng nhuận sai, lưu dark mode qua reload, tải lại và điều hướng ở chế độ offline đều đạt.
- Theo dõi request thực tế trong các luồng trên: không có request đến origin bên ngoài; không có lỗi JavaScript.
- Kiểm tra viewport desktop 1440 × 1000 và mobile 390 × 844 (mô phỏng): lịch ngày/tháng/năm không tràn ngang. Đã kiểm tra hình chụp giao diện desktop và mobile.
- Chưa có kiểm thử trực tiếp trên iPhone/Safari thật; cần người dùng thử thao tác Add to Home Screen, cache, cảm ứng, hiển thị và cập nhật bản mới.
- Chưa deploy trên GitHub của người dùng; mã nguồn đã chuẩn bị đường dẫn tương đối cho GitHub Pages.
- Các bảng dân gian không có chuẩn duy nhất. Kiểm thử Lục Nhâm xác nhận đúng công thức chọn; không xác nhận dự báo tốt/xấu hay hiệu quả thực tế.

## Nguồn đối chiếu
- BNEWS 28/12/2026: https://bnews.vn/lich-am-duong-hom-nay-ngay-28-12-2026-xem-ngay-tot-xau-gio-hoang-dao/466424.html
- Báo Hà Tĩnh 28/12/2026: https://baohatinh.vn/lich-van-nien/ngay-28-12-2026.html
- Hồ Ngọc Đức: https://xemamlich.uhm.vn/JavaScript/vncal_js.html
- Công thức Lục Nhâm: https://www.damayman.com/phong-thuy/xuat-hanh-ly-thuan-phong.html
