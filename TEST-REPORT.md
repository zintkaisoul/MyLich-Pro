# Báo cáo kiểm thử V2.0.4

Ngày kiểm thử: 30/12/2026. Môi trường Windows, Node.js 24.24.0, Playwright 1.62.1 và Chrome 159 tại localhost dưới đường dẫn `/MyLich/`.

- **54/54 nhóm lõi đạt.** Chạy đủ kiểm thử lịch, ngày tốt, sổ lịch, bản mệnh, Tử Vi và lời hay. Đối chiếu 200 câu duy nhất, vòng 18 tranh thường, đủ 36 tranh qua ngày thường và ngày lễ, 27 mục ngày lễ hiện có, ưu tiên tranh lễ âm khi trùng và xử lý ngày biên. Các bộ quy tắc nghiệp vụ và định dạng lưu trữ giữ nguyên.
- **7/7 bộ giao diện đạt.** Kiểm tra tờ lịch ngày ở 320/393/1440 px, thu gọn và mở chi tiết, lối tắt, ngày lễ âm/dương, đổi ngày tự chọn câu, hai công tắc độc lập, giao diện tối và giải mã ngoại tuyến đủ bốn WebP. Bộ giao diện ở 320/390/430/768/1440 px xác nhận lịch năm 3 cột × 4 hàng, phóng to/thu nhỏ và cuộn ngang trong vùng lịch, với các thao tác mở tháng/ngày giữ được. Không ghi nhận lỗi JavaScript hoặc request ngoài origin trong các luồng đã theo dõi.
- **2/2 đường nâng cấp đạt**, từ V2.0.3 và V2.0.2 lên V2.0.4, dùng các commit cũ trên cùng URL cục bộ. Kiểm tra dọn cache đúng phiên bản, giữ cache/key MyPDF giả lập, dữ liệu sổ lịch và hồ sơ, theme tối, tùy chọn lời hay/nền tranh đã lưu, tra ngày và lập lá số ngoại tuyến, cùng ảnh Giáng sinh ngoại tuyến sau cập nhật.
- Đã xem ảnh chụp giao diện Tết, Giáng sinh và lịch năm ở viewport 393 px. Bốn tệp WebP có tổng dung lượng 1.133.374 byte, khoảng 1,08 MiB, và được tải sẵn khi service worker cài đặt thành công.
- Chưa kiểm tra Safari, cài PWA và cập nhật trên iPhone 15 Pro thật. Lần kiểm thử này dùng bản clone cục bộ.

## V2.0.3 – Lịch ngày nền tranh (lịch sử)
Ngày kiểm thử: 28/12/2026.

## Kết quả V2.0.3
- 54/54 nhóm test lõi kế thừa đạt. Toàn bộ 7 bộ test Chromium/Playwright từ V1.0 đến V2.0.3 đạt, gồm giao diện 320/390/430/768/1440 px, không request ngoài hoặc lỗi JS trong các luồng test.
- Nền tranh lớn mặc định nằm trong tờ lịch, không lặp thumbnail; 160 câu và 9 tranh đổi được bằng nút Đổi, ngày tháng không đổi, ảnh vẫn vuông và không tràn ngang. Kiểm tra 320/390/1440 px, bật/tắt nền tranh và câu nói độc lập; tắt nền khôi phục thẻ ảnh nhỏ, bật/tắt được giữ qua tải lại offline. Kiểm tra CSS nền và giải mã WebP 1050×1050 khi mất mạng.
- QA ảnh chụp tờ lịch ngày 25/07/2025 (1/6 âm nhuận) trên 390 px với cả 9 nền, theme sáng và tối; đối chiếu ngày dương, âm, dấu hắc đạo, 12 thần/tiết khí/nạp âm và điều khiển ngày. Kiểm tra 390 px sáng/tối và desktop 1440 px ngày 28/12/2026. Không thấy che mất nội dung. Ảnh nền có thể bị cắt theo khung (không kéo méo); số ngày vẫn hiển thị bằng chữ thực.
- Thay ảnh bằng bản WebP 263.296 byte, 1050×1050, mỗi ô 350×350 từ tranh gốc V2.0.2, tăng khoảng 117 KiB để xem nền lớn. Không phát sinh API/asset ngoài; service worker cache phiên bản mới.
- Nâng cấp thật V2.0.2 → V2.0.3 đạt: cache đúng scope, giữ theme, dữ liệu sổ lịch/hồ sơ, cache/key MyPDF giả lập và tùy chọn ẩn câu nói bản cũ; nền tranh độc lập, bật lại lời hay và đổi tranh khi offline, lập lá số offline.
- Giữ nguyên tất cả module nghiệp vụ, dữ liệu lịch/an sao, câu nói, cấu trúc lưu hồ sơ/sổ lịch, biểu tượng, manifest ID/scope. Thay giao diện, thêm duy nhất tùy chọn nền tranh, cập nhật WebP và version cache. Chưa thử iPhone/Safari thật; chưa deploy GitHub Pages của người dùng.

## Kết quả V2.0.2 (lịch sử)
- Toàn bộ 54/54 nhóm test lõi đạt: 50 nhóm kế thừa và 4 nhóm mới. Kiểm tra 160 câu duy nhất (80 câu dân gian phổ biến, 80 câu vui nguyên bản), độ dài, chu kỳ 160 ngày không lặp mặc định, 9 tranh trong 9 ngày, ngày biên 1800–2199, ngày trước 1970, năm nhuận, dữ liệu sai, đổi tay 160 câu không lặp.
- Chromium/Playwright: chạy lại đủ 6 bộ test V1.0–V2.0.1 và bộ mới V2.0.2, đều đạt. Bộ mới ở 320, 390, 1440 px: thêm thẻ đúng ngày, 160 câu và 9 tranh qua thao tác đổi, ngày hiện tại không đổi khi đổi câu, không ghi localStorage khi xem, 160 câu không tràn ngang, nút bật/tắt giữ qua tải lại offline, chọn dark mode, artwork decode đúng 768×768 pixel và nằm trong cache, thao tác khi mất mạng, không request origin ngoài hoặc lỗi JS.
- 9 minh họa gốc từ công cụ tạo ảnh, nén chung 1 WebP 143.864 byte; chỉ lấy dữ liệu trong gói nguồn khi chạy. Kiểm tra ảnh chụp giao diện 390px (sáng/tối) và 1440px; nội dung nằm dưới tờ lịch ngày, nút nhanh vẫn ngay bên dưới.
- Nâng cấp thử V2.0.1 → V2.0.2: đạt, worker/cache đúng version, giữ dữ liệu sổ lịch và hồ sơ theo byte, theme, cache/key giả lập MyPDF. Lập lá số, decode tranh và đổi câu offline thành công. Các file lõi lịch, ngày tốt, lịch cá nhân, bản mệnh, an sao, thư viện, icon không đổi.
- Giới hạn: bộ 160 câu/9 tranh được đóng gói, không tạo tranh/câu mới theo thời gian thực; câu mặc định lặp sau 160 ngày và tranh lặp theo vòng 9. Đổi câu chỉ trong phiên. Các câu dân gian là cách nói quen thuộc, không xác minh tác giả riêng và không phải lời tiên đoán. Kiểm thử màn hình mô phỏng Chromium, chưa thử iPhone/Safari thật hoặc triển khai Pages của người dùng.

## Kết quả cập nhật giao diện V2.0.1 (lịch sử)
- So sánh byte-for-byte với gói Full Source V2.0: các lõi lịch/ngày tốt, lịch lặp, hồ sơ bản mệnh, storage, engine Tử Vi, dữ liệu sao, toàn bộ thư viện và icon không thay đổi. Thay đổi là app shell, CSS màn hình, bố cục/điều hướng, nút quay lại lá số, metadata màu và version cache. Không thay schema/localStorage hoặc đường dẫn app.
- Node.js: chạy lại đủ 50/50 test lõi cũ, tất cả đạt. Chromium/Playwright: chạy lại toàn bộ 5 bộ test trình duyệt V1.0–V2.0, tất cả đạt.
- Bộ test giao diện mới tại 320, 390, 430, 768 và 1440 px: 5/5 kích thước đạt, 6 mục điều hướng điện thoại, vùng chạm mỗi tab >=44×44 px, hiển thị title và offline, bảng giờ/xuất hành qua lối tắt, thêm sự kiện đúng ngày đang xem, ngày/tháng/năm, ngày tốt, sổ lịch, hồ sơ, Tử Vi, nút quay lại lưới và danh sách đủ sao, đổi lịch/cài đặt, theme tối, tải CSS mới khi reload offline; không tràn ngang qua các luồng test, không request ra origin bên ngoài, không lỗi JavaScript.
- Kiểm tra ảnh chụp giao diện màn hình ngày, tháng, năm, ngày tốt, sổ lịch, hồ sơ, Thêm, lá số lưới/danh sách, dark mode trên desktop và mobile. Đã điều chỉnh để lịch tháng 5 tuần và hành động ngày chọn hiển thị vừa màn hình 390×844; các tháng 6 tuần hoặc viewport nhỏ hơn có thể cuộn. Ô lịch 7 cột trên máy rất hẹp không thể luôn đủ 44px ngang; giữ toàn bộ ô ngày nhìn được với thao tác chạm.
- Xuất lại PDF lá số bằng Chromium: 1 trang A4, đủ 12 cung, giữ layout in cũ; CSS giao diện mới chỉ áp dụng cho màn hình. Tên thử cố ý chứa HTML hiển thị như văn bản, không chạy script.
- Nâng cấp thực tế qua máy chủ cục bộ V2.0 → V2.0.1 và V1.3 → V2.0.1: cả hai đạt; cache đúng scope/version, cache và localStorage giả lập MyPDF còn nguyên, dữ liệu sự kiện và hồ sơ giữ nguyên, theme cũ được giữ, lập lá số và giao diện mới offline thành công.
- Kiểm tra bằng trình duyệt Chromium với viewport mô phỏng. Chưa thử thiết bị iPhone/Safari thật, bàn phím iOS hay cài app màn hình chính thật. Chưa deploy GitHub Pages của người dùng. Cần người dùng thử trong thiết bị sau khi nâng cấp.

## Kiểm thử chức năng kế thừa từ V2.0 (đã chạy lại) 
- Node.js 24: 50/50 nhóm test đạt (8 nhóm V1.0 + 9 nhóm V1.1 + 11 nhóm V1.2 + 12 nhóm V1.3 + 10 nhóm V2.0), gồm 146.097/146.097 ngày chuyển đổi âm-dương-âm hai chiều theo bảng thư viện. Đối chiếu mốc tham khảo độc lập; không đồng nghĩa đã xác minh thiên văn từng ngày với nguồn độc lập.
- Chromium 158, Playwright: tải app ở đường dẫn con /MyLich/, chọn ngày, chuyển ngày, lọc giờ, lịch tháng/năm, đổi ngày thuận/nghịch và từ chối tháng nhuận sai, lưu dark mode qua reload, tải lại và điều hướng ở chế độ offline đều đạt.
- V1.1: 8 loại công việc, 3 mức kết quả, bộ lọc Tam nương/Nguyệt kỵ, cuối tuần, lục xung theo năm âm, khoảng 1–366 ngày, giao của giờ hoàng đạo và Lục Nhâm; ngày nhuận và biên 1800/2199; phân loại toàn bộ 8 nhóm trên 365 ngày năm 2026.
- Playwright V1.1: tra cứu khoảng tùy chỉnh, phân nhóm, sắp xếp, hiện thêm, mở lịch ngày rồi quay lại giữ bộ lọc; năm sinh, cuối tuần, chọn công việc, ngày kết thúc sai, khoảng quá dài, preset tháng, dark mode; tải lại và tra cứu trong chế độ offline. Kiểm tra màn hình desktop 1440 × 1000, mobile 320 × 844 và 390 × 844, không tràn ngang ở các luồng chính.
- V1.2: kiểm tra sự kiện một lần và lặp hằng năm âm/dương; ngày 30 âm tháng thiếu, 29/2 năm không nhuận, tháng nhuận, biên năm, đếm ngược, kiểm tra schema và giới hạn dữ liệu, sao lưu, khôi phục, lỗi bộ nhớ và key theo scope.
- Playwright V1.2: thêm ngày giỗ và lịch hẹn; sửa/xóa và hủy xóa; đối chiếu ngày âm/dương; dấu lịch tháng/ngày và giỗ lặp năm sau; tìm tên/ghi chú, lọc loại; ghi chú chứa HTML chỉ hiển thị văn bản; tải thật JSON, nhập lỗi không mất dữ liệu, gộp/giữ mã trùng và thay thế; reload offline giữ dữ liệu, tạo sự kiện mới offline; chế độ tối.
- Mobile mô phỏng 320 và 390 px: sổ lịch, form, ngày sinh nhật 29/2 lặp hằng năm, lưu sự kiện, menu Thêm, Đổi ngày/Cài đặt, không tràn ngang.
- V1.3 lõi: 12 nhóm mới gồm Can Chi và nạp âm năm, ngày 09/02/2024 trước Tết và 10/02/2024 là Tết, tháng nhuận 2/2023, ngày không tồn tại, đối chiếu cung phi các mốc năm 1900–2024 (bao gồm 1990/2000, quy đổi số 5); kiểm tra tất cả năm âm 1799–2199 cho hai lựa chọn, đủ 1.440 phút giờ địa chi, đối xứng 12 chi, vòng sinh/khắc, ngày biên, schema, JSON, tách key, quota và lỗi bộ nhớ.
- Playwright V1.3: tra cứu không gây ghi localStorage, tên chứa HTML hiển thị văn bản, đổi âm↔dương, tháng nhuận đúng/sai, lựa chọn giờ chính xác/địa chi/không biết, cung phi cả hai hoặc một, sửa/xóa/hủy xóa, mở hồ sơ, chuyển năm âm 2023 sang bộ lọc ngày tốt, tải thực JSON, từ chối tệp sổ lịch, gộp/trùng mã/thay thế, lưu/reload offline, dark mode. Mô phỏng 320 và 390 px, menu Thêm/mở nhanh hồ sơ và không tràn ngang.
- V2.0 lõi: 136 lá số tổng hợp từ lasotuvi==0.1.2 Python. Đối chiếu âm-dương, Mệnh/Thân, Cục, Tuần/Triệt, đại/tiểu hạn và vị trí 107 sao khớp; Thai và Dưỡng đổi có chủ đích về thứ tự Tuyệt → Thai → Dưỡng. Sau quy đổi hai ID tương ứng, vị trí đủ 109 sao khớp toàn bộ 136 mẫu. Kiểm tra mỗi lá số 109 sao duy nhất, 14 chính tinh, 12 cung, Tứ Hóa, 150 cặp ngày/Cục, Can cung, 4 nhóm âm dương Nam/Nữ, ngày biên, tháng nhuận, giờ Tý, tuổi mụ/hạn, tam phương tứ chính, độ sáng theo dữ liệu nguồn và dữ liệu đầu vào không hợp lệ. Không sửa hồ sơ hoặc trạng thái lá số trước.
- V2.0 Playwright: ngày thiếu/sai và thiếu giờ/giới tính, lập 12 cung/109 sao, đổi năm xem, chọn cung, danh sách, bản in, tên chứa HTML chỉ là văn bản, đổi lịch/tháng nhuận; lập từ hồ sơ V1.3, không ghi đè hồ sơ, tải lại và lập lá số offline, dark mode. Mobile mô phỏng 320 và 390 px: điều hướng tới Tử Vi, lưới, danh sách, chọn cung, không tràn ngang. Kiểm tra hình chụp giao diện. In thật PDF từ Chromium (1 trang A4, đủ 12 cung); nút in gọi window.print, hộp thoại hệ thống được mô phỏng trong test.
- Kiểm thử nâng cấp thật trên máy chủ cục bộ: cài V1.3, lưu sự kiện và hồ sơ, đổi nguồn sang V2.0, đợi controller mới, reload. Cache cũ được loại, cache/key localStorage giả lập MyPDF và theme tối còn nguyên; sổ lịch/hồ sơ giữ nguyên; tra ngày tốt và lập lá số từ hồ sơ ngoại tuyến thành công.
- Giới hạn V2.0: an nguyên cục và vị trí đại/tiểu hạn, chưa có sao lưu niên, luận giải vận hạn hay Bát tự/thần số học. Chọn UTC+7, Tết âm, tháng nhuận cùng số tháng, ngày dân sự giờ Tý; không tự giả định giờ/giới tính. Kiểm thử công thức không xác nhận dự báo khoa học.
- Giới hạn V1.2: chưa có push notification hoặc nhắc ngoài app; localStorage và JSON không mã hóa, dữ liệu có thể bị trình duyệt thu hồi, cần sao lưu định kỳ.
- Theo dõi request thực tế trong các luồng trên: không có request đến origin bên ngoài; không có lỗi JavaScript.
- Kiểm tra viewport desktop 1440 × 1000 và mobile 390 × 844 (mô phỏng): lịch ngày/tháng/năm không tràn ngang. Đã kiểm tra hình chụp giao diện desktop và mobile.
- Chưa có kiểm thử trực tiếp trên iPhone/Safari thật; cần người dùng thử thao tác Add to Home Screen, cache, cảm ứng, hiển thị và cập nhật bản mới.
- Chưa deploy trên GitHub của người dùng; mã nguồn đã chuẩn bị đường dẫn tương đối cho GitHub Pages.
- Các bảng dân gian không có chuẩn duy nhất. Kiểm thử Lục Nhâm xác nhận đúng công thức chọn; không xác nhận dự báo tốt/xấu hay hiệu quả thực tế.

## Ví dụ đối chiếu bộ lọc V1.1
Từ 28/12/2026 đến 26/01/2027, mục xuất hành, loại Tam nương và Nguyệt kỵ, không lọc tuổi/cuối tuần: 30 ngày được tra; 4 Phù hợp, 2 Cân nhắc, 24 Không khớp. Ngày 28/12/2026 (20/11 âm, Bính Tý, Hoàng đạo, Trực Kiến) phù hợp bộ quy tắc; giao khung giờ hoàng đạo và Lục Nhâm là Sửu (01:00–03:00) và Thân (15:00–17:00). Khi nhập tuổi Canh Ngọ 1990 thì ngày Bính Tý bị loại theo quy tắc lục xung. Đây chỉ là kiểm chứng cơ chế tra cứu truyền thống.

## Nguồn đối chiếu
- BNEWS 28/12/2026: https://bnews.vn/lich-am-duong-hom-nay-ngay-28-12-2026-xem-ngay-tot-xau-gio-hoang-dao/466424.html
- Báo Hà Tĩnh 28/12/2026: https://baohatinh.vn/lich-van-nien/ngay-28-12-2026.html
- Hồ Ngọc Đức: https://xemamlich.uhm.vn/JavaScript/vncal_js.html
- Công thức Lục Nhâm: https://www.damayman.com/phong-thuy/xuat-hanh-ly-thuan-phong.html

- *100 điều nên biết về phong tục Việt Nam*, phần ngày tốt xấu: https://medialib.qlgd.edu.vn/Uploads/THU_VIEN/shn/2/2016/UserFiles/SachMoi.Net-100-dieu-nen-biet-ve-phong-tuc-viet-nam-f7dacc99-1b63-415b-8252-9f3cba99882c.pdf#page=140

## Nguồn đối chiếu bổ sung V1.3
- Cung phi và quy đổi số 5: https://langdanonnuoc.danang.vn/bang-tra-cuu-cung-menh/
- Bảng cung phi/hướng: https://amlichvietnam.vn/kien-thuc/ngu-hanh/cung-menh
- Tam hợp, lục hợp, lục xung: https://www.bat-tu.vn/blog/luc-hop-luc-xung-12-dia-chi
- Nạp âm: https://tracuutuvi.com.vn/article/luc-thap-hoa-giap-la-gi

## Nguồn đối chiếu bổ sung V2.0
- lasotuvi 0.1.2 (MIT), doanguyen: https://github.com/doanguyen/lasotuvi ; https://pypi.org/project/lasotuvi/0.1.2/ . Giấy phép kèm trong libs/lasotuvi/LICENSE.
- Bộ mẫu Python có thể tái tạo bằng tests/generate-tuvi-fixtures.py, xem README.
