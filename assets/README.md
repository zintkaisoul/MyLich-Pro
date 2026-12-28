# Minh họa Lời hay mỗi ngày
- daily-notes.webp: bộ 9 tranh minh họa màu nước nguyên bản được tạo riêng cho MyLịch Pro V2.0.2 bằng công cụ tạo ảnh, không sử dụng ảnh mẫu của người dùng làm tài sản ứng dụng.
- Bố cục 3×3, không chữ, nén WebP 1050×1050 (V2.0.3, mỗi tranh 350×350) để làm nền lớn mà vẫn gọn. CSS chọn ô tranh bằng background-position; không tải tranh từ mạng hoặc dịch vụ tạo ảnh khi chạy app.
- Tranh được đưa vào bộ nhớ đệm service worker cùng mã nguồn; có thể thay ảnh bằng một sheet 3×3 cùng bố cục và tăng phiên bản cache. Không có dữ liệu cá nhân trong tranh.
