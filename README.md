# MyLịch Pro – Zero Cost V2.0.4
Lịch vạn niên Việt Nam, một PWA độc lập với MyPDF Pro. Biết tuốt × ChatGPT.

## Chức năng
- Lịch ngày, tháng, năm (1800–2199 dương lịch); ngày âm, tháng nhuận, Can Chi, tiết khí, nạp âm.
- Ngày hoàng/hắc đạo, 12 giờ hoàng/hắc đạo, giờ xuất hành Lục Nhâm (Lý Thuần Phong), Hỷ thần, Tài thần, tuổi xung, việc nên/không nên theo 12 trực.
- Chọn ngày, chuyển ngày/tháng/năm, vuốt ngang ở vùng không có nút trên màn hình ngày/tháng, về hôm nay; tháng nhuận có hậu tố N trên ô lịch.
- Tra cứu ngày âm ↔ dương, có kiểm tra ngày không tồn tại.
- Ngày lễ Việt Nam (danh sách chọn lọc, không phải lịch nghỉ chính thức).
- Sáng/tối/theo hệ thống, PWA, offline sau lần tải và kích hoạt service worker thành công.
- Tất cả thư viện, biểu tượng, CSS, JavaScript nằm cùng dự án. Không backend, API, quảng cáo, analytics, tài khoản, CDN hoặc font tải mạng.

## V2.0.4 – Tờ lịch minh họa và lịch năm thu phóng

- Tờ lịch ngày ưu tiên số ngày dương lớn trên nền tranh chìm. Bên dưới là lời hay, thứ trong tuần, ngày lễ nếu có, ngày âm và Can Chi. Chạm **Xem chi tiết ngày** để mở lịch tháng nhỏ, sự kiện, giờ, hướng, việc nên làm và các thông tin khác. Hai lối tắt **Giờ hoàng đạo** và **Xuất hành** tự mở phần chi tiết rồi cuộn đến bảng tương ứng.
- 200 câu được xáo trộn theo thứ tự cố định, rồi chọn theo ngày dương đang xem. Mỗi ngày kế tiếp dùng câu khác, và mở lại cùng một ngày sẽ thấy cùng câu. V2.0.4 bổ sung 40 câu dân gian, nâng tổng lên 120 câu dân gian và 80 lời vui. Hai công tắc **Nền tranh lịch ngày** và **Lời hay mỗi ngày** hoạt động độc lập.
- 36 tranh đóng gói trong bốn tệp WebP. Ngày thường xoay vòng 18 phong cảnh. Các ngày lễ sẵn có trong MyLịch dùng minh họa theo chủ đề, với một số tranh dùng chung cho các dịp gần nhau. Khi một ngày có cả lễ âm và lễ dương, tranh ưu tiên lễ âm và tờ lịch ghi cả hai tên lễ. Khi ngoại tuyến, app dùng cùng bộ tranh đã tải sẵn.
- Lịch năm luôn có **3 cột × 4 hàng**. Dùng **− / +** để chuyển giữa **100%, 150%, 200% và 300%**, rồi cuộn ngang trong vùng lịch khi phóng to. Chạm tiêu đề tháng để mở lịch tháng hoặc chạm một ngày để mở tờ lịch ngày.

## V2.0.3 – Đưa tranh vào tờ lịch ngày
- Đưa 9 tranh minh họa có sẵn từ V2.0.2 vào **nền tờ lịch ngày lớn**, thay cho nền xanh mặc định, theo yêu cầu thay vị trí minh họa. Tranh chọn theo ngày đang xem, không kéo méo hình; có lớp chuyển màu sáng/tối bảo vệ độ tương phản. Ngày dương ở bên trái, phần tranh chính ở bên phải; ngày âm, tháng/năm âm lịch, hoàng/hắc đạo nằm trong dải bán trong suốt riêng. Điều hướng ngày và thông tin tiết khí, 12 thần/nạp âm giữ nguyên.
- Thẻ **Lời hay mỗi ngày** bên dưới chỉ chứa chữ và nút **Đổi**, không lặp lại ảnh nhỏ khi tờ lịch đang có nền tranh. Chạm Đổi thay cả câu và tranh, vẫn giữ ngày đang xem. Khi tắt nền tranh, giao diện V2.0.2 cũ trở lại và thẻ câu nói có ảnh nhỏ như cũ.
- Tùy chọn riêng **Nền tranh lịch ngày** và **Lời hay mỗi ngày** tại Thêm → Cài đặt. Mặc định bật nền tranh; tùy chọn ẩn câu nói cũ được giữ khi nâng cấp. Hai tùy chọn độc lập, lưu cục bộ theo scope. Nếu tắt lời hay nhưng bật nền tranh, tranh vẫn thay theo ngày. Không tạo một ảnh cho từng ngày hoặc dùng API.
- Tăng độ phân giải sheet WebP gốc lên 1050×1050 (mỗi ô 350×350, khoảng 257 KiB tổng cộng), dùng chung một tệp cho cả 9 tranh để hình nền lớn nét hơn. Vẫn chọn từng ô bằng CSS, cache offline toàn bộ ảnh. Thuật toán lịch/Tử Vi, dữ liệu, 160 câu và chức năng còn lại không thay đổi.

## V2.0.2 – Lời hay mỗi ngày
- Thêm thẻ nhỏ ngay dưới tờ lịch ngày: **Lời hay mỗi ngày**, gồm 160 câu đã biên soạn (80 câu dân gian quen thuộc trong tiếng Việt và 80 câu nói vui nguyên bản của MyLịch, gồm cả vài câu vui dân IT), 9 minh họa màu nước tạo riêng cho ứng dụng. Không sao chép ảnh lịch mẫu hay gán tác giả nổi tiếng khi chưa xác minh.
- Câu và tranh mặc định được chọn theo ngày dương đang xem, dùng thứ tự xáo trộn cố định. Cùng ngày sẽ có cùng nội dung khi mở lại, mỗi ngày kế tiếp có câu khác; chu kỳ mặc định 160 ngày không lặp câu. Bộ tranh xoay vòng qua 9 ảnh. Chạm **Đổi** để xem một câu/tranh khác ngay trong phiên; xem ngày khác rồi quay lại hoặc tải lại trang sẽ khôi phục nội dung mặc định theo ngày.
- Tắt/bật **Lời hay mỗi ngày** tại **Thêm → Cài đặt** (desktop: Cài đặt). Mặc định bật; chỉ lưu tùy chọn hiển thị theo đúng scope app, không lưu nhật ký đọc/đổi câu, không tải thêm dữ liệu cá nhân. Tắt thẻ giữ bố cục V2.0.1.
- Mã câu nói tại `js/daily-note.js`; ảnh `assets/daily-notes.webp` (ban đầu 768×768; V2.0.3 tăng lên 1050×1050, 9 ô), cache cả hai khi tải app lần đầu. Phần này không cần API, token, generator hoặc Internet khi chạy app. Không dùng câu nói để dự đoán vận hạn. Các thuật toán và chức năng V2.0/V2.0.1 giữ nguyên; đây không phải V2.1 luận giải.

## V2.0.1 – Giao diện mới, giữ nguyên chức năng V2.0
- Bản cập nhật tập trung vào trải nghiệm sử dụng, không thêm tính năng luận giải hay thay đổi công thức lịch, hồ sơ bản mệnh, bộ máy an 109 sao, cấu trúc dữ liệu hay khóa lưu trữ. PWA vẫn có cùng URL, manifest ID, scope và biểu tượng.
- Lịch ngày mới: tách ngày dương lớn, ô lịch âm nổi bật, ngày trong tuần, Hoàng/Hắc đạo; lối tắt **Giờ hoàng đạo**, **Xuất hành**, **Thêm sự kiện** ngay bên dưới. Hai lối tắt đầu cuộn đến bảng hiện có; nút thêm mở cùng form sự kiện của ngày đang xem. Trên điện thoại các bảng giờ được đưa lên trước, mọi mục cũ vẫn có bên dưới.
- Thanh điều hướng 6 mục giữ nguyên: Ngày, Tháng, Năm, Ngày tốt, Sổ lịch, Thêm. Hiển thị tiêu đề màn hình và trạng thái offline trên đầu trang điện thoại; tab đang chọn dễ nhận biết. Nút chính, điều hướng, nhiều nút lọc và nút trong form được tăng vùng chạm lên khoảng 44px trở lên; ô lịch 7 cột ở máy rất hẹp cần nhỏ hơn theo chiều ngang để không tràn.
- Lịch tháng gọn hơn, âm/dương và dấu ngày tốt/xấu, ngày lễ/cá nhân dễ phân biệt; bảng ngày đã chọn đặt 2 hành động cạnh nhau trên điện thoại. Lịch năm hiển thị một tháng mỗi hàng trên máy nhỏ để dễ chạm ngày; màn hình rộng giữ nhiều cột.
- Mục Thêm chia thành hai nhóm Bản mệnh & Tử vi và Công cụ & Cài đặt; form, dialog ở đáy màn hình, nút, thẻ, danh sách và màu tối đồng nhất. Form ngày/giờ dùng điều khiển gốc của thiết bị, định dạng trình bày theo trình duyệt/iOS.
- Lưới Tử Vi 12 cung và danh sách đủ sao giữ nguyên; cải thiện chữ/dấu cung, thêm nút **Trở về lá số** ở cuối chi tiết cung. Bản in A4 cũ không đổi. CSS mới `css/interface.css` chỉ áp dụng cho màn hình và được cache offline. Không font/CDN/ảnh tải mạng.
- Bản số hiệu 2.0.1 dành riêng cho UI/UX và cache. Không phải V2.1 luận giải. Vẫn Zero Cost, Offline First, không quảng cáo, không API; không gửi dữ liệu sinh đi. iPhone thật cần được thử sau khi cài từ Pages.
 
## Mới trong V2.0 – Tử Vi Đẩu Số
- Mở **Tử Vi Đẩu Số** ở thanh bên máy tính hoặc **Thêm → Tử Vi Đẩu Số** trên điện thoại. Chọn hồ sơ V1.3 đã lưu hoặc nhập thông tin mới; có thể nhấn **Lập lá số Tử Vi** ngay trong kết quả hồ sơ bản mệnh. Không bắt buộc tên thật.
- Nhập ngày dương hoặc âm (gồm tháng nhuận), chọn Nam/Nữ theo phương pháp truyền thống, giờ sinh chính xác hoặc giờ địa chi. Nếu hồ sơ chưa có giờ sinh hoặc đang chọn Cả Nam/Nữ thì cần bổ sung ở màn hình Tử Vi; không tự giả định. Việc lập lá số không sửa hồ sơ đã lưu.
- Nhấn **Lập lá số**: an Mệnh, Thân, 12 cung, Ngũ hành cục, 109 sao nguyên cục (gồm 14 chính tinh, Lục Cát/Lục Sát, Tứ Hóa năm sinh, ba vòng Thái Tuế, Bác Sĩ, Tràng Sinh và các phụ tinh), Tuần, Triệt, Mệnh chủ/Thân chủ, nạp âm và sinh khắc Mệnh–Cục. Hiển thị độ sáng M/V/Đ/B/H ở những sao có bảng dữ liệu nguồn.
- Lưới 12 cung ưu tiên chính tinh/sao tiêu biểu để đọc trên màn hình nhỏ; chạm vào từng cung để đọc đủ sao, chi tiết, tam hợp và xung chiếu. Chế độ **Danh sách đủ sao** hiển thị toàn bộ 109 sao. **In / lưu PDF** gọi hộp thoại in của trình duyệt, với bố cục riêng gồm 12 cung và toàn bộ sao, khổ A4. Có thể chọn lưu PDF nếu hệ điều hành hỗ trợ.
- Chọn năm âm lịch xem (mặc định năm âm hiện tại, hoặc năm sinh nếu sinh trong tương lai). Hiển thị Can Chi năm, tuổi mụ, cung đại hạn 10 năm, cung tiểu hạn, bảng đại hạn cả 12 cung. Nếu chưa tới tuổi bắt đầu đại hạn hoặc đã vượt 12 đại hạn, không tô cung đại hạn. **Chỉ xác định vị trí đại/tiểu hạn**, chưa an hệ sao lưu niên, chưa luận đoán vận hạn, chưa có Bát tự hay thần số học.
- Toàn bộ an sao chạy bằng JavaScript thuần tại máy, không API, không AI, không CDN. Không lưu lá số, thông tin nhập mới hoặc năm xem vào bộ nhớ bền vững; chỉ tồn tại trong phiên. Muốn giữ thông tin sinh, dùng chức năng lưu/backup hồ sơ V1.3. Bản in/PDF và JSON có thể chứa dữ liệu riêng tư; ứng dụng không mã hóa chúng. Không đưa dữ liệu thật lên GitHub.

### Quy ước và nguồn Tử Vi
- Lịch Việt Nam UTC+7, phạm vi ngày dương 1800–2199; năm lấy theo Tết âm lịch, không theo Lập Xuân. Tháng nhuận dùng số tháng âm gốc (không chia nửa đầu/nửa cuối tháng). Giờ Tý dùng ngày dân sự đã nhập cho cả 23h và 0h; không tự chuyển ngày, không hiệu chỉnh giờ mặt trời hoặc múi giờ nơi sinh. Trường phái dùng quy ước khác có thể cho lá số khác.
- Quy tắc an sao chuyển từ **lasotuvi 0.1.2** của doanguyen (MIT) sang JS, giữ giấy phép tại `libs/lasotuvi/LICENSE`, dữ liệu sao tại `libs/lasotuvi/star-data.js`, không phụ thuộc Python khi chạy app. Nguồn: https://github.com/doanguyen/lasotuvi ; bản đối chiếu: https://pypi.org/project/lasotuvi/0.1.2/ .
- Đối chiếu 136 lá số tổng hợp từ bản Python nguyên gốc: vị trí 107 sao, Mệnh/Thân, Cục, Tuần/Triệt, đại hạn và tiểu hạn đều khớp. Hai sao Thai/Dưỡng được chủ động sửa về thứ tự Tuyệt → Thai → Dưỡng trong vòng Tràng Sinh (upstream đảo hai sao). Hai mục Quan Phù/Quan Phủ được phân biệt theo vòng. Độ sáng sao chỉ hiện nếu bảng nguồn có dữ liệu (ví dụ Thiên Phủ không có bảng độ sáng trong bản nguồn). Mệnh chủ tra theo địa chi cung Mệnh, Thân chủ theo chi năm sinh.
- Mọi quy tắc là hệ thống văn hóa truyền thống, không có giá trị dự báo khoa học. Kiểm thử xác nhận phép an sao và xử lý phần mềm; không xác nhận sự kiện, tài vận, sức khỏe, tính cách hoặc tương lai của người dùng.

## V1.3 – Hồ sơ bản mệnh
- Máy tính: chọn **Hồ sơ bản mệnh** trên thanh bên. Điện thoại: chọn **Thêm → Hồ sơ bản mệnh**.
- Nhập tên/biệt danh (tùy chọn), ngày sinh dương hoặc âm (cho phép tháng nhuận), giờ sinh chính xác, giờ địa chi hoặc không biết. Chọn Nam, Nữ hoặc Cả Nam/Nữ cho hệ tính cung phi. Khi đổi loại lịch, ngày hợp lệ được chuyển đổi; ngày âm sai/tháng nhuận không tồn tại được báo lỗi.
- Nhấn **Tra cứu** để tính trong bộ nhớ phiên, không ghi hồ sơ. Chọn **Lưu hồ sơ** để ghi dữ liệu vào bộ nhớ cục bộ. Tối đa 50 hồ sơ; tên tối đa 100 ký tự. Mở, sửa, xóa có xác nhận; có mở nhanh hồ sơ trên điện thoại.
- Kết quả: ngày sinh âm/dương, Can Chi năm/tháng âm/ngày/giờ (nếu có), âm dương Can năm, con giáp, hành của Can/Chi, **nạp âm năm sinh** và ngũ hành sinh/khắc theo nạp âm. Hiển thị cung phi, hành cung, Đông/Tây tứ mệnh, bốn hướng Sinh Khí/Thiên Y/Diên Niên/Phục Vị. Nếu không chọn Nam/Nữ thì hiển thị cả hai. Quan hệ tuổi gồm tam hợp, lục hợp, lục xung trực tiếp và nhóm tứ hành xung.
- Nút **Tra ngày tốt theo năm sinh** lấy năm sinh âm lịch đã quy đổi, chuyển sang bộ lọc địa chi lục xung của V1.1 trong phiên. Không chuyển tên/ngày/giờ vào bộ lọc.
- Mã nguồn tính toán hoàn toàn tại máy, không gọi API. Lưu dữ liệu riêng theo scope, không ảnh hưởng key sự kiện V1.2. Tệp **MyLich_BanMenh_YYYY-MM-DD.json** là bản sao lưu riêng cho hồ sơ (tệp sổ lịch V1.2 vẫn xuất riêng). Gộp giữ bản đang có khi trùng ID hoặc Thay thế sau xác nhận. Giới hạn 1 MB, kiểm tra schema, số hồ sơ, trùng mã, ngày/giờ.
- Không mặc định lưu thông tin đã tra cứu; không yêu cầu tên thật, giấy tờ hoặc tài khoản. Dữ liệu localStorage và JSON không mã hóa, script cùng origin có thể đọc bộ nhớ; đừng nhập thông tin nhạy cảm, giữ bản sao lưu riêng tư. Trình duyệt/iOS có thể thu hồi bộ nhớ hoặc xóa khi đổi địa chỉ ứng dụng.
- **Lá số Tử Vi nay có ở V2.0; chưa có Bát tự hay thần số học.** Profile lưu ngày dương chuẩn ISO, loại lịch nhập, lựa chọn theo hệ cung phi, kiểu giờ và giá trị giờ để module Tử Vi tái sử dụng. Chưa hỗ trợ nơi sinh/múi giờ ngoài UTC+7 hoặc hiệu chỉnh giờ mặt trời.

### Quy ước bản mệnh
- Năm tính theo **Tết âm lịch** của lịch Việt Nam UTC+7, áp dụng nhất quán cho Can Chi/nạp âm/cung phi. Cung phi theo phương pháp tra năm sinh âm lịch. Một số trường phái Bát Trạch/Bát tự dùng Lập Xuân; kết quả có thể khác ở khoảng giữa hai mốc. Tháng Can Chi ở đây theo tháng âm, không phải tháng tiết khí. Giờ Tý (23:00–01:00) dùng Can Chi ngày dương đang nhập cho cả hai đầu; không tự đổi sang ngày hôm sau ở 23:00.
- Cung phi: rút gọn tổng chữ số của đủ bốn chữ số năm âm về 1–9; nam rút gọn 11 trừ số đó, nữ rút gọn số đó cộng 4. Trung cung số 5 quy về Khôn cho nam, Cấn cho nữ. Bảng 1 Khảm, 2 Khôn, 3 Chấn, 4 Tốn, 6 Càn, 7 Đoài, 8 Cấn, 9 Ly. Đối chiếu bảng bốn hướng truyền thống; không phải phép đánh giá kỹ thuật phương hướng nhà.
- Can Chi năm và nạp âm dùng bảng 60 hoa giáp vnLunar; không nhầm hành của Thiên Can/Địa Chi với hành nạp âm hoặc hành cung phi. Nạp âm giữ chính tả của thư viện (ví dụ Phúc Đăng Hỏa).
- Tam hợp lấy các chi cách 4 vị trí, lục hợp theo 6 cặp, lục xung cách 6 vị trí. Nhóm tứ hành xung gồm 4 chi cách nhau 3 vị trí, không phải bốn chi đều xung trực tiếp với nhau.
- Các quy tắc trên là thông tin văn hóa truyền thống, không dự báo tính cách, sức khỏe, tình duyên, tài chính hay kết quả thực tế; không dùng để quyết định quan hệ hoặc hướng nhà thay cho tiêu chí kỹ thuật.
- Nguồn công thức cung phi: https://langdanonnuoc.danang.vn/bang-tra-cuu-cung-menh/
- Bảng cung phi, hành và hướng: https://amlichvietnam.vn/kien-thuc/ngu-hanh/cung-menh
- Quan hệ địa chi: https://www.bat-tu.vn/blog/luc-hop-luc-xung-12-dia-chi
- Nạp âm đối chiếu: https://tracuutuvi.com.vn/article/luc-thap-hoa-giap-la-gi
- Nguồn chỉ dùng đối chiếu quy tắc; không tải nội dung của chúng trong ứng dụng.

## V1.2 – Sổ lịch cá nhân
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

## Cập nhật từ V2.0.3 đang chạy

1. Xuất JSON sổ lịch và hồ sơ bản mệnh. Giữ nguyên địa chỉ GitHub Pages của ứng dụng.
2. Dùng **V2.0.4 Update** để chép đè các tệp trong thư mục `MyLich` vào bản clone V2.0.3, hoặc dùng **V2.0.4 Full Source** để lấy đầy đủ mã nguồn. Nếu đã có bản clone vừa được sửa trực tiếp, các tệp cập nhật đã nằm đúng vị trí trong kho mã.
3. Sau khi đưa mã mới lên GitHub Pages, mở app khi có mạng, tải lại và đợi trạng thái **Offline sẵn sàng**. Nếu bản PWA đang mở chưa hiển thị phiên bản mới, đóng hẳn rồi mở lại.
4. Kiểm tra tờ lịch ngày có tranh đúng chủ đề, các mục mở khi chạm, lịch năm 3 × 4, dữ liệu sổ lịch/hồ sơ và mở lại ở chế độ máy bay.

## Cập nhật V2.0.2 → V2.0.3 (lịch sử)
1. Sao lưu bản V2.0.2 (tag hoặc tải ZIP GitHub), xuất JSON sổ lịch và hồ sơ bản mệnh.
2. Dùng **V2.0.3 Update**; giải nén, ghép/chép đè nội dung bên trong thư mục MyLich vào thư mục dự án cũ. Các file thay đổi gồm ảnh WebP độ phân giải cao hơn, CSS/giao diện, service worker, tài liệu và kiểm thử. Giữ nguyên các file không có trong Update. Nếu đang dùng V2.0.1/cũ hơn chọn **V2.0.3 Full Source**.
3. Upload đúng vị trí kể cả thư mục con, commit main, đợi GitHub Pages triển khai. Không upload file ZIP thay cho mã nguồn.
4. Mở lại app khi có mạng, tải lại. Nếu chưa thấy tranh lớn/V2.0.3, đóng hẳn app rồi mở lại/tải lại. Kiểm tra trạng thái offline sẵn sàng.
5. Vào Lịch ngày, thử chuyển ngày, nút Đổi, Cài đặt (bật/tắt Nền tranh lịch ngày), sáng/tối và mở lại ở chế độ máy bay. Giữ URL và không xóa dữ liệu web.
 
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
4. Bật chế độ máy bay (tắt cả Wi-Fi), mở lại icon và thử lịch ngày, tháng, năm, chuyển đổi, tra cứu ngày tốt, sổ lịch cá nhân, hồ sơ bản mệnh và lập lá số Tử Vi.
5. iOS có thể thu hồi cache khi thiếu bộ nhớ hoặc sau khi xóa dữ liệu Safari. Nếu gặp lỗi, mở lại có mạng. Chỉ cần lưu cache lần đầu, không cần mạng cho các chức năng chính. Sự kiện cá nhân có thể mất khi trình duyệt thu hồi dữ liệu; khôi phục từ tệp JSON đã lưu.

Tài liệu Apple: https://support.apple.com/en-my/guide/iphone/iphea86e5236/ios

## Kiến trúc
```
index.html                   App shell
css/style.css                Giao diện gốc và bản in Tử Vi
css/interface.css            Giao diện màn hình, sáng/tối và mobile
js/daily-note.js              200 câu, chọn theo ngày và tranh theo chủ đề
assets/*.webp                 36 minh họa nguyên bản, WebP offline
js/app.js                    UI & điều hướng & thiết lập
js/lunar-engine.js            Adapter thuần JS (ngày, Can Chi, tiết khí, lịch tháng)
js/departure.js              Quy tắc giờ xuất hành riêng
js/holidays.js                Danh sách ngày lễ
js/good-days.js               Bộ quy tắc tra cứu ngày theo công việc
js/good-days-view.js          Giao diện, bộ lọc và trạng thái phiên
js/personal-events.js         Kiểm tra dữ liệu, lịch lặp, đếm ngược
js/personal-storage.js        Lưu cục bộ, sao lưu và khôi phục
js/personal-view.js           Sổ lịch, hội thoại sự kiện và dấu lịch
js/birth-profile.js           Schema và quy tắc bản mệnh thuần JS
js/profile-store.js           Lưu/sao lưu hồ sơ riêng theo scope
js/profile-view.js            Form, kết quả, danh sách và khôi phục hồ sơ
js/tuvi-engine.js             Lõi an cung, an sao, đại/tiểu hạn thuần JS
js/tuvi-view.js               Form, lá số tương tác, danh sách, bản in
libs/lasotuvi/               Dữ liệu sao chuyển từ lasotuvi 0.1.2, MIT
libs/vnlunar/                vnLunar 1.0.7, MIT + bản quyền
icons/                       180/192/512 + maskable
manifest.webmanifest         Cấu hình PWA độc lập
sw.js                         Cache offline theo scope/version
tests/                        Kiểm thử lõi, kiểm thử trình duyệt
```
Mở rộng: thêm module riêng cho lưu niên, Bát tự, thần số học; sử dụng adapter ngày và hồ sơ hiện có thay vì sửa thư viện. Các phần mở rộng này chưa có trong V2.0.1 và đang tạm hoãn để ưu tiên trải nghiệm.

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
54 nhóm kiểm thử (8 của V1.0, 9 của V1.1, 11 của V1.2, 12 của V1.3, 10 của V2.0 và 4 của V2.0.2) gồm mốc ngày 28/12/2026, mốc Tết và tháng nhuận, bảng lịch 10–11/2026, xử lý ngày sai, múi giờ, công thức Lục Nhâm, ngày lễ/lưới tháng, và kiểm tra đổi đi-về toàn bộ 146.097 ngày dương từ 1800 đến 2199; 8 nhóm công việc, ngày kiêng, lục xung, giới hạn 366 ngày, lọc/sắp xếp và phân loại không mâu thuẫn. V1.2 kiểm tra lịch lặp âm/dương, ngày thiếu, tháng nhuận, năm biên, tính đếm ngược, giới hạn dữ liệu, JSON, bộ nhớ lỗi và khôi phục. V1.3 kiểm tra Can Chi/nạp âm năm, mốc Tết, tháng nhuận, cung phi đủ năm âm 1799–2199, giờ địa chi đủ 1.440 phút, quan hệ 12 chi/ngũ hành, schema, nhập xuất và lưu bộ nhớ. V2.0 đối chiếu 136 lá số Python trong `tests/fixtures/lasotuvi-0.1.2.json` (điều chỉnh có chủ đích Thai/Dưỡng), 109 sao không trùng, 14 chính tinh, 12 cung, Cục, Tứ Hóa, vòng sao, đại/tiểu hạn, tam phương tứ chính, 150 trường hợp ngày/Cục, tháng nhuận, giờ Tý, năm biên, độ sáng, dữ liệu thiếu/sai và không sửa hồ sơ gốc. V2.0.4 kiểm tra 200 câu duy nhất, 18 tranh thường, tranh theo chủ đề của 27 mục ngày lễ, thứ tự ưu tiên khi trùng lễ, ngày biên và ngày sai.

Tùy chọn tái tạo fixtures (chỉ phát triển, cần Python và Internet để tải nguồn đúng phiên bản):
```sh
python -m pip install --no-deps lasotuvi==0.1.2
python tests/generate-tuvi-fixtures.py
npm test
```

### Trình duyệt tùy chọn (chỉ dành cho phát triển)
Chạy web server ở localhost:8080 trước; một cửa sổ terminal khác:
```sh
npm install --no-save playwright
npx playwright install chromium
npm run test:ui
```
Có thể đặt `BASE_URL` và `CHROMIUM_PATH` để dùng máy chủ và Chromium khác. Bộ giao diện kiểm tra 320/390/430/768/1440 px, mở chi tiết bằng lối tắt và lưới năm 3 × 4 có thu phóng. Bộ tờ lịch kiểm tra 320/393/1440 px, câu tự chọn theo ngày, tranh lễ âm/dương, hiển thị sáng/tối, tùy chọn độc lập và giải mã đủ bốn WebP khi ngoại tuyến. Các công cụ kiểm thử dùng trong phát triển. GitHub Pages chỉ cần mã tĩnh của ứng dụng.

### Kiểm tra nâng cấp cache lên V2.0.4

Giải nén nguồn V2.0.3 ở thư mục riêng, đã cài Playwright. Trên PowerShell:

```powershell
$env:V203_PATH = "C:\duong-dan\MyLich-V2.0.3"
npm run test:upgrade
```

Trên Linux/macOS dùng `V203_PATH=/path/to/MyLich-V2.0.3 npm run test:upgrade`. Có thể dùng `V202_PATH`, `V201_PATH`, `V20_PATH` hoặc `V13_PATH` khi đối chiếu các bản cũ tương ứng. Test đổi nguồn sang V2.0.4 tại cùng một URL, kiểm tra dữ liệu cá nhân, cài đặt hiển thị, cache, tranh theo ngày lễ và lá số dùng ngoại tuyến.

### Nâng cấp V2.0.4 → phiên bản sau
- Sao lưu mã nguồn cũ. Sửa module tương ứng. Chạy test rồi cập nhật VERSION trong sw.js và version trong package.json.
- Nếu thêm file được import khi offline, thêm vào ASSETS trong sw.js. Commit và kiểm tra lại Pages.
- Service worker cài cache mới trước khi kích hoạt; chỉ xóa cache cũ đúng scope MyLịch.
- Nếu đang dùng phiên bản cũ, thử đóng/mở app khi có mạng và reload. Xóa dữ liệu ứng dụng là phương án cuối; phải xuất bản sao lưu JSON trước.
