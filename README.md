# MyLịch Pro – Zero Cost V1.0
Lịch vạn niên Việt Nam, một PWA độc lập với MyPDF Pro. Biết tuốt × ChatGPT.

## Chức năng
- Lịch ngày, tháng, năm (1800–2199 dương lịch); ngày âm, tháng nhuận, Can Chi, tiết khí, nạp âm.
- Ngày hoàng/hắc đạo, 12 giờ hoàng/hắc đạo, giờ xuất hành Lục Nhâm (Lý Thuần Phong), Hỷ thần, Tài thần, tuổi xung, việc nên/không nên theo 12 trực.
- Chọn ngày, chuyển ngày/tháng/năm, vuốt ngang ở vùng không có nút trên màn hình ngày/tháng, về hôm nay; tháng nhuận có hậu tố N trên ô lịch.
- Tra cứu ngày âm ↔ dương, có kiểm tra ngày không tồn tại.
- Ngày lễ Việt Nam (danh sách chọn lọc, không phải lịch nghỉ chính thức).
- Sáng/tối/theo hệ thống, PWA, offline sau lần tải và kích hoạt service worker thành công.
- Tất cả thư viện, biểu tượng, CSS, JavaScript nằm cùng dự án. Không backend, API, quảng cáo, analytics, tài khoản, CDN hoặc font tải mạng.

## Chạy thử trên Windows/PC
1. Giải nén ZIP; mở thư mục **MyLich** chứa index.html, sw.js, manifest.webmanifest.
2. Nếu đã cài Python, mở CMD hoặc PowerShell tại thư mục MyLich:
   ```bat
   py -m http.server 8080
   ```
   Nếu dùng hệ điều hành khác: `python3 -m http.server 8080`.
3. Mở http://localhost:8080/ trong Chrome/Edge.
4. Không mở index.html bằng file:// vì module JavaScript và service worker yêu cầu web origin.
5. Kiểm thử offline: đợi trạng thái “Offline sẵn sàng” ở thanh bên hoặc trong Cài đặt. F12 → Application → Service Workers để xem service worker activated; vào Network → Offline rồi tải lại. Tắt Offline khi hoàn tất.

## Đưa lên GitHub Pages (khuyến nghị repo mới riêng)
1. Đăng nhập GitHub, dấu + → New repository. Tên đề xuất: **MyLich-Pro**. Chọn Public để dùng GitHub Pages miễn phí thông thường; lưu ý mã nguồn repo public hiển thị công khai.
2. Tạo repository. Ở Code chọn Add file → Upload files (hoặc creating a new file nếu repo trống).
3. Giải nén và tải lên **toàn bộ nội dung bên trong thư mục MyLich**, không phải chính thư mục cha hay file ZIP. Cấu trúc root phải là index.html, manifest.webmanifest, sw.js, các thư mục css/, js/, libs/, icons/, tests/.
4. Commit changes vào nhánh main. Nếu trình kéo thả của GitHub bỏ sót .nojekyll, tạo file .nojekyll rỗng ở root thông qua Add file → Create new file. File này giúp tránh xử lý Jekyll không cần thiết.
5. Settings → Pages → Build and deployment → Source: Deploy from a branch → main, / (root) → Save.
6. Chờ Pages báo triển khai thành công. URL dự kiến: `https://TEN-GITHUB.github.io/MyLich-Pro/` (thay TEN-GITHUB bằng username và tên repo thật). Bật Enforce HTTPS nếu có tùy chọn.
7. Mở URL, kiểm tra ngày/tháng, chuyển đổi, thao tác offline.

### Nếu dùng chung repository hiện có với MyPDF
- Có thể đặt toàn bộ nội dung MyLich trong thư mục riêng `mylich/`, không ghi đè index.html, manifest, sw.js hay thư mục của MyPDF.
- URL dự kiến: `https://TEN-GITHUB.github.io/TEN-REPO/mylich/` nếu thư mục nằm trong nguồn Pages đang publish.
- Tất cả tài nguyên của MyLịch được dùng đường dẫn tương đối. Manifest ID, scope, start_url và bộ đệm service worker riêng theo đường dẫn.
- Nếu MyPDF có service worker ở thư mục gốc hoặc cùng origin, cần kiểm tra quy tắc fetch/cache của MyPDF không chặn hoặc ghi đè yêu cầu /mylich/. Repo riêng là cách dễ bảo trì và ít rủi ro nhất.
- Các project Pages cùng username.github.io thường có chung origin. Không xóa bộ nhớ đệm chung của origin khi cập nhật một app. MyLịch chỉ xóa cache của chính phạm vi đăng ký. Nếu MyPDF có SW xóa mọi cache của origin, cần sửa MyPDF hoặc dùng origin riêng.

Tài liệu GitHub: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Cài trên iPhone
1. Mở URL HTTPS bằng Safari (không phải trình duyệt trong Facebook/Zalo).
2. Chạm Chia sẻ → Thêm vào MH chính / Add to Home Screen → bật Mở dưới dạng ứng dụng web (Open as Web App) nếu có → Thêm.
3. Mở icon MyLịch Pro trên màn hình chính, chờ ứng dụng tải đầy đủ. Vào Cài đặt kiểm tra “Bộ nhớ đệm đã sẵn sàng”.
4. Bật chế độ máy bay (tắt cả Wi-Fi), mở lại icon và thử lịch ngày, tháng, năm, chuyển đổi.
5. iOS có thể thu hồi cache khi thiếu bộ nhớ hoặc sau khi xóa dữ liệu Safari. Nếu gặp lỗi, mở lại có mạng. Chỉ cần lưu cache lần đầu, không cần mạng cho các chức năng chính.

Tài liệu Apple: https://support.apple.com/en-my/guide/iphone/iphea86e5236/ios

## Kiến trúc
```
index.html                   App shell
css/style.css                Responsive, theme sáng/tối
js/app.js                    UI & điều hướng & thiết lập
js/lunar-engine.js            Adapter thuần JS (ngày, Can Chi, tiết khí, lịch tháng)
js/departure.js              Quy tắc giờ xuất hành riêng
js/holidays.js                Danh sách ngày lễ
libs/vnlunar/                vnLunar 1.0.7, MIT + bản quyền
icons/                       180/192/512 + maskable
manifest.webmanifest         Cấu hình PWA độc lập
sw.js                         Cache offline theo scope/version
tests/                        Kiểm thử lõi, kiểm thử trình duyệt
```
Mở rộng: thêm module riêng cho tử vi/bát tự/thần số học; sử dụng adapter ngày thay vì sửa thư viện. Các tính năng này **chưa có trong V1.0**.

## Nguồn & quy ước
- @min98/vnlunar 1.0.7 từ npm: https://www.npmjs.com/package/@min98/vnlunar
- Mã upstream: https://github.com/MinServices/vnlunar (theo package.json). Gói MIT đi kèm LICENSE, ghi công Min và thuật toán của Hồ Ngọc Đức. Mã JS ESM đóng gói cục bộ chỉ sửa import thêm đuôi .js để chạy trên trình duyệt, bỏ chỉ dẫn source map không cần thiết.
- Quy tắc lịch Việt Nam: https://xemamlich.uhm.vn/calrules_en.html
- Dùng bảng lịch Việt Nam có sẵn của vnLunar (UTC+7); đầu năm 1800 trước Tết, thư viện dùng thuật toán thiên văn gần đúng. Lịch áp dụng quy ước UTC+7 cố định cả giai đoạn, không phục dựng thay đổi múi giờ/địa phương lịch sử. Ngày dương theo Gregorian.
- Tiết khí: nhãn ngày theo vnLunar; không hiển thị thời điểm chính xác trong ngày. 12 trực lấy tháng tiết khí, 12 thần lấy tháng âm. Hướng Hỷ/Tài thần theo bảng Can ngày của thư viện. Có thể khác cách chọn trường phái.
- Lục Nhâm: tham khảo https://www.damayman.com/phong-thuy/xuat-hanh-ly-thuan-phong.html. (ngày âm + tháng âm + khắc - 2) mod 6; Tý/Ngọ khắc 1, Sửu/Mùi khắc 2, ...; 1 Đại An, 2 Tốc Hỷ, 3 Lưu Niên, 4 Xích Khẩu, 5 Tiểu Cát, 0 Không Vong (còn gọi Tuyệt Lộ). Tháng nhuận dùng cùng số tháng. Các khung giờ Tý quy ước dùng ngày đang xem cho cả hai đầu. Đây không phải bảng giờ hoàng đạo.
- Không sử dụng thông tin dân gian để trì hoãn chữa bệnh, hành trình khẩn cấp hoặc quyết định có rủi ro. Việc nên/không nên, tuổi xung và hướng chỉ là tham khảo phong tục, không phải lời dự đoán có cơ sở khoa học.
- Danh sách ngày lễ là danh sách cố định, không phải dữ liệu lịch nghỉ bù hoặc quyết định nghỉ hàng năm.

## Kiểm thử
### Lõi (chỉ cần Node.js >= 18, không cần npm install)
```sh
npm test
```
8 nhóm kiểm thử gồm mốc ngày 28/12/2026, mốc Tết và tháng nhuận, bảng lịch 10–11/2026, xử lý ngày sai, múi giờ, công thức Lục Nhâm, ngày lễ/lưới tháng, và kiểm tra đổi đi-về toàn bộ 146.097 ngày dương từ 1800 đến 2199.

### Trình duyệt tùy chọn (chỉ dành cho phát triển)
Chạy web server ở localhost:8080 trước; một cửa sổ terminal khác:
```sh
npm install --no-save playwright
npx playwright install chromium
npm run test:ui
```
Có thể đặt BASE_URL và CHROMIUM_PATH để dùng server và Chromium khác. App khi triển khai Pages **không** cần các công cụ kiểm thử này, không tải node_modules lên.

### Nâng cấp V1.0 → phiên bản sau
- Sao lưu mã nguồn cũ. Sửa module tương ứng. Chạy test rồi cập nhật VERSION trong sw.js và version trong package.json.
- Nếu thêm file được import khi offline, thêm vào ASSETS trong sw.js. Commit và kiểm tra lại Pages.
- Service worker cài cache mới trước khi kích hoạt; chỉ xóa cache cũ đúng scope MyLịch.
- Nếu đang dùng phiên bản cũ, thử đóng/mở app khi có mạng và reload. Xóa dữ liệu ứng dụng là phương án cuối.
