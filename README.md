# MyLịch Pro – Zero Cost V1.2
Lịch vạn niên Việt Nam, một PWA độc lập với MyPDF Pro. Biết tuốt × ChatGPT.

## Chức năng
- Lịch ngày, tháng, năm (1800–2199 dương lịch); ngày âm, tháng nhuận, Can Chi, tiết khí, nạp âm.
- Ngày hoàng/hắc đạo, 12 giờ hoàng/hắc đạo, giờ xuất hành Lục Nhâm (Lý Thuần Phong), Hỷ thần, Tài thần, tuổi xung, việc nên/không nên theo 12 trực.
- Chọn ngày, chuyển ngày/tháng/năm, vuốt ngang ở vùng không có nút trên màn hình ngày/tháng, về hôm nay; tháng nhuận có hậu tố N trên ô lịch.
- Tra cứu ngày âm ↔ dương, có kiểm tra ngày không tồn tại.
- Ngày lễ Việt Nam (danh sách chọn lọc, không phải lịch nghỉ chính thức).
- Sáng/tối/theo hệ thống, PWA, offline sau lần tải và kích hoạt service worker thành công.
- Tất cả thư viện, biểu tượng, CSS, JavaScript nằm cùng dự án. Không backend, API, quảng cáo, analytics, tài khoản, CDN hoặc font tải mạng.

## Mới trong V1.2 – Sổ lịch cá nhân
- Mở **Sổ lịch** (điện thoại) hoặc **Sổ lịch cá nhân** (máy tính). Có thể thêm sự kiện từ lịch ngày/tháng và tìm các ngày có dấu tím.
- Sáu nhóm: sinh nhật, ngày giỗ, kỷ niệm, lịch hẹn, ghi chú và khác. Mỗi sự kiện có tên, ngày, loại và ghi chú tùy chọn. Chọn ngày âm (bao gồm tháng nhuận) hoặc dương, lặp một lần hoặc hằng năm. Khi chọn ngày giỗ mới, mặc định lịch âm và lặp hằng năm; có thể sửa tùy ý.
- Danh sách đếm ngược, sự kiện hôm nay, sắp tới (sau hôm nay), đã qua/không có lần tới; tìm theo tên hoặc nội dung, lọc loại, sửa, xóa có xác nhận. Sự kiện lặp được đối chiếu từng năm bằng lõi lịch Việt Nam theo UTC+7.
- **Ngày thiếu:** chọn dùng ngày cuối tháng (30 âm → 29 nếu tháng thiếu; 29/2 → 28/2 nếu năm không nhuận) hoặc bỏ qua năm thiếu ngày. **Tháng nhuận:** nếu năm không có tháng nhuận tương ứng, chọn dùng tháng thường cùng số hoặc bỏ qua năm đó. Khi cần điều chỉnh, ứng dụng hiển thị quy ước đã áp dụng. Ngày gốc vẫn giữ nguyên.
- Tối đa 500 sự kiện, tên 120 ký tự, ghi chú 2.000 ký tự; phạm vi ngày dương 1800–2199. Ngày gốc phải hợp lệ.
- Dữ liệu nằm trong localStorage theo đường dẫn ứng dụng, không gửi đến máy chủ. Không mã hóa dữ liệu trong trình duyệt; các script cùng origin có thể đọc localStorage, nên tránh ghi mật khẩu và thông tin nhạy cảm.
- **Sao lưu & khôi phục:** xuất JSON, lưu vào thiết bị (hoặc tự chuyển qua thiết bị khác). Chọn JSON để xem số sự kiện/mã trùng và chọn Gộp (giữ bản hiện có khi trùng ID) hoặc Thay thế toàn bộ (có xác nhận). Tệp lỗi không được nhập. Tệp tối đa 8 MB; bản sao lưu chứa văn bản đọc được.
- Đếm ngược chỉ xuất hiện trong ứng dụng, chưa có nhắc lịch nền/push notification, tài khoản hoặc đồng bộ đám mây. iOS/trình duyệt có thể thu hồi dữ liệu, nên xuất bản sao lưu định kỳ và trước khi xóa dữ liệu web hoặc đổi đường dẫn/thiết bị.
- Trên điện thoại, mục **Thêm** chứa Đổi ngày và Cài đặt; máy tính giữ các mục riêng trong thanh bên.

## V1.1 – Tra cứu ngày tốt
- Vào tab **Ngày tốt** (desktop: **Tra cứu ngày tốt**), chọn một trong 8 nhóm công việc, chọn ngày bắt đầu và kết thúc, nhấn Tra cứu.
- Khoảng tra cứu nhanh: 30 ngày tới, tháng đang xem, 90 ngày tới; hoặc tự chọn tối đa 366 ngày. Có thể mở ngay từ lịch ngày hoặc lịch tháng.
- Ba nhóm kết quả: Phù hợp, Cân nhắc, Không khớp; xem tất cả ngày, sắp xếp theo thời gian hoặc nhóm phù hợp, hiển thị thêm kết quả. Mỗi ngày cho thấy âm lịch, Can Chi, trực, hoàng/hắc đạo, lý do và giờ.
- Tùy chọn nâng cao: mặc định loại Tam nương và Nguyệt kỵ; có thể bỏ từng loại, lọc cuối tuần, hoặc nhập năm sinh âm lịch để loại địa chi lục xung. Nếu sinh trước Tết, dùng năm âm lịch tương ứng (có thể là năm dương trước đó). Chỉ xét địa chi đối xung 6 vị trí, không phải xem tuổi đầy đủ.
- Với xuất hành, hiển thị giờ đồng thời thuộc Hoàng đạo và giờ Lục Nhâm (Đại An/Tốc Hỷ/Tiểu Cát). Chọn ngày để xem toàn bộ 12 khung giờ và hướng.
- Dữ liệu tra cứu, bao gồm năm sinh, chỉ tồn tại trong bộ nhớ phiên đang mở; không gửi đi hay ghi vào localStorage. Bộ lọc đã tra cứu được giữ khi chuyển giữa các màn hình trong phiên. Khi tải lại ứng dụng, bộ lọc trở về mặc định.
- Không gán điểm "may mắn", không dự đoán kết quả thực tế.

### Quy tắc tra cứu ngày
Tính hoàng đạo theo tháng âm, trực theo tiết khí (cùng quy ước V1.0). Nếu có trực kiêng, ngày kiêng theo tùy chọn hoặc lục xung tuổi thì phân loại Không khớp. Nếu không vướng tiêu chí loại:
* Phù hợp: đồng thời hoàng đạo và trực thuộc nhóm ưu tiên.
* Cân nhắc: chỉ đạt một trong hai tiêu chí chính.
* Không khớp: không đạt cả hai.

Bảng ưu tiên của 5 nhóm đầu kế thừa `GOOD_CONSTRUCTIONS_FOR_ACTIVITY` trong vnLunar 1.0.7; ba nhóm mới và các trực kiêng được ứng dụng chọn rõ ràng dựa trên mô tả 12 trực. Đây là bộ quy tắc tra cứu giản lược, không phải chuẩn duy nhất.

| Công việc | Trực ưu tiên | Trực kiêng |
| --- | --- | --- |
| Xuất hành | Kiến, Mãn, Thành, Khai | Trừ, Bình, Định, Chấp, Phá, Nguy, Thu, Bế |
| Khai trương | Mãn, Định, Thành, Khai | Trừ, Bình, Chấp, Phá, Nguy, Thu, Bế |
| Cưới hỏi/đính hôn | Định, Thành, Khai | Trừ, Bình, Phá, Bế |
| Động thổ/khởi công | Định, Thành, Khai | Kiến, Phá |
| Nhập trạch/chuyển nhà | Định, Thành, Khai | Chấp |
| Ký kết/giao dịch | Định, Thành | Trừ, Phá |
| Sửa chữa nhà cửa | Bình, Chấp | Phá |
| Nhập học/khai giảng | Định, Thành, Khai | Không quy định riêng |

Tam nương áp dụng các ngày âm 3, 7, 13, 18, 22, 27; Nguyệt kỵ áp dụng ngày 5, 14, 23. Quy ước này áp dụng cả tháng nhuận. Một số tài liệu và trường phái có cách khác nhau. Tham khảo: *100 điều nên biết về phong tục Việt Nam*, phần "Những ngày tốt xấu": https://medialib.qlgd.edu.vn/Uploads/THU_VIEN/shn/2/2016/UserFiles/SachMoi.Net-100-dieu-nen-biet-ve-phong-tuc-viet-nam-f7dacc99-1b63-415b-8252-9f3cba99882c.pdf#page=140

## Cập nhật từ V1.1 đang chạy
1. Sao lưu V1.1 (tạo tag hoặc tải ZIP từ GitHub).
2. Dùng gói **V1.2 Update**; giải nén và chép đè nội dung bên trong thư mục MyLich vào đúng thư mục dự án cũ. Gói cập nhật chỉ chứa các file thay đổi hoặc thêm mới; thư viện MIT, icon, manifest và các file không đổi giữ nguyên.
3. Upload các file vào đúng vị trí, commit main. Không tạo repo mới, đổi URL hay upload file ZIP lên Pages. Nếu dùng **Full Source**, có thể chép đè toàn bộ nội dung.
4. Chờ GitHub Pages triển khai. Mở app bằng Internet, tải lại; nếu vẫn hiện V1.1, đóng hẳn ứng dụng rồi mở lại/tải lại lần nữa để worker mới tiếp quản. Vào Cài đặt kiểm tra V1.2 và trạng thái ngoại tuyến.
5. Thêm một sự kiện thử, xuất JSON, bật chế độ máy bay và mở lại Sổ lịch. Không cần cài lại PWA hoặc xóa dữ liệu web; sao lưu sự kiện trước khi cân nhắc xóa dữ liệu.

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
4. Bật chế độ máy bay (tắt cả Wi-Fi), mở lại icon và thử lịch ngày, tháng, năm, chuyển đổi, tra cứu ngày tốt và sổ lịch cá nhân.
5. iOS có thể thu hồi cache khi thiếu bộ nhớ hoặc sau khi xóa dữ liệu Safari. Nếu gặp lỗi, mở lại có mạng. Chỉ cần lưu cache lần đầu, không cần mạng cho các chức năng chính. Sự kiện cá nhân có thể mất khi trình duyệt thu hồi dữ liệu; khôi phục từ tệp JSON đã lưu.

Tài liệu Apple: https://support.apple.com/en-my/guide/iphone/iphea86e5236/ios

## Kiến trúc
```
index.html                   App shell
css/style.css                Responsive, theme sáng/tối
js/app.js                    UI & điều hướng & thiết lập
js/lunar-engine.js            Adapter thuần JS (ngày, Can Chi, tiết khí, lịch tháng)
js/departure.js              Quy tắc giờ xuất hành riêng
js/holidays.js                Danh sách ngày lễ
js/good-days.js               Bộ quy tắc tra cứu ngày theo công việc
js/good-days-view.js          Giao diện, bộ lọc và trạng thái phiên
js/personal-events.js         Kiểm tra dữ liệu, lịch lặp, đếm ngược
js/personal-storage.js        Lưu cục bộ, sao lưu và khôi phục
js/personal-view.js           Sổ lịch, hội thoại sự kiện và dấu lịch
libs/vnlunar/                vnLunar 1.0.7, MIT + bản quyền
icons/                       180/192/512 + maskable
manifest.webmanifest         Cấu hình PWA độc lập
sw.js                         Cache offline theo scope/version
tests/                        Kiểm thử lõi, kiểm thử trình duyệt
```
Mở rộng: thêm module riêng cho tử vi/bát tự/thần số học; sử dụng adapter ngày thay vì sửa thư viện. Các tính năng này **chưa có trong V1.2**.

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
28 nhóm kiểm thử (8 của V1.0, 9 của V1.1, 11 của V1.2) gồm mốc ngày 28/12/2026, mốc Tết và tháng nhuận, bảng lịch 10–11/2026, xử lý ngày sai, múi giờ, công thức Lục Nhâm, ngày lễ/lưới tháng, và kiểm tra đổi đi-về toàn bộ 146.097 ngày dương từ 1800 đến 2199; 8 nhóm công việc, ngày kiêng, lục xung, giới hạn 366 ngày, lọc/sắp xếp và phân loại không mâu thuẫn. V1.2 kiểm tra lịch lặp âm/dương, ngày thiếu, tháng nhuận, năm biên, tính đếm ngược, giới hạn dữ liệu, JSON, bộ nhớ lỗi và khôi phục.

### Trình duyệt tùy chọn (chỉ dành cho phát triển)
Chạy web server ở localhost:8080 trước; một cửa sổ terminal khác:
```sh
npm install --no-save playwright
npx playwright install chromium
npm run test:ui
```
Có thể đặt BASE_URL và CHROMIUM_PATH để dùng server và Chromium khác. App khi triển khai Pages **không** cần các công cụ kiểm thử này, không tải node_modules lên.

### Kiểm tra nâng cấp cache V1.1 → V1.2 tùy chọn
Giải nén bản V1.1 trong thư mục riêng, đã cài Playwright như trên. Trên PowerShell:
```powershell
$env:V11_PATH = "C:\duong-dan\MyLich-V1.1"
npm run test:upgrade
```
Trên Linux/macOS: `V11_PATH=/path/to/MyLich-V1.1 npm run test:upgrade`. Test tự khởi động máy chủ cục bộ, nạp ứng dụng cũ, thay mã nguồn V1.2, kiểm tra worker mới, cache và localStorage không liên quan, giữ theme, tra cứu và lưu sự kiện offline.
 
### Nâng cấp V1.2 → phiên bản sau
- Sao lưu mã nguồn cũ. Sửa module tương ứng. Chạy test rồi cập nhật VERSION trong sw.js và version trong package.json.
- Nếu thêm file được import khi offline, thêm vào ASSETS trong sw.js. Commit và kiểm tra lại Pages.
- Service worker cài cache mới trước khi kích hoạt; chỉ xóa cache cũ đúng scope MyLịch.
- Nếu đang dùng phiên bản cũ, thử đóng/mở app khi có mạng và reload. Xóa dữ liệu ứng dụng là phương án cuối; phải xuất bản sao lưu JSON trước.
