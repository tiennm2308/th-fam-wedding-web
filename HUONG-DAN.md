# Lời Hẹn — Minh Tiến & Ngọc Hân

Website cưới nhiều tab, tối ưu điện thoại. Trang chủ, câu chuyện, album có bộ lọc/phóng to, video, thiệp cá nhân hóa, RSVP và sổ lời chúc.

## Mã nguồn GitHub và media riêng trên Drive

GitHub chỉ giữ mã nguồn, cấu hình website và tài liệu. File gốc ảnh, video, âm thanh cùng thông tin theo dõi media được quản lý trong **Google Drive → Wedding**, chia theo các mục `home`, `story`, `gallery`, `films`, `prewedding`, `invitation`, `rsvp`, `wishes`, `audio`. Giữ các thư mục này riêng tư theo mặc định.

Những đường dẫn `public/media/...` được nhắc bên dưới là vị trí trong bộ đệm làm việc/xuất bản trên máy, không phải file được lưu trong repository. Cấu trúc thư mục được giữ để sau này lấy đúng file từ Drive và thay media theo tab. Không commit ảnh, clip, nhạc hoặc file nén, kể cả media mẫu. Manifest có ID/link file Drive và nhật ký tải lên cũng được giữ ngoài Git.

Link Google Drive riêng tư không tự trở thành URL media có thể phát trên website công khai. Bản web đang chạy tiếp tục dùng những bản media đã xuất bản trên máy chủ hiện tại. Muốn thay bằng ảnh/video thật, lấy các bản được chủ dự án chọn từ Drive vào bộ đệm xuất bản hoặc một nguồn phục vụ HTTPS đã được cấu hình; chỉ những bản được phép hiển thị mới được đưa lên website. Không công khai toàn bộ thư mục Wedding để giải quyết lỗi ảnh hoặc video.

Ảnh và video hiển thị trên website được lấy **trực tiếp từ Google Drive**, thư mục `Wedding/web`, chia theo từng mục của trang:

| Thư mục trên Drive | Hiển thị ở |
|---|---|
| `web/home` | Ảnh trang chủ (together-walk, together-close, together-portrait) |
| `web/story` | Ảnh bìa câu chuyện; `story/journey/01-…06-…` là 6 chương, mỗi chương 2 ảnh |
| `web/gallery` | Album ảnh `sample-01` … `sample-10` |
| `web/prewedding` | 2 phim (Romantic, Cinematic), ảnh bìa và 3 ảnh chương |

Hai phim trong `web/prewedding` là bản đã đổi tiêu đề sang "Minh Tiến & Ngọc Hân" và nén còn khoảng 6–7 MB; bản gốc vẫn để riêng tư trong `Wedding/media/prewedding`. Drive không cho trang web khác phát thẳng video, nên phim được API Cloudflare (`/media/film/...`, file `api-worker/drive-film.ts`) chuyển tiếp từ Drive; API chỉ phục vụ các phim có trong `lib/drive-media.mjs`. Bảng ghép đường dẫn `/media/...` → file ID nằm trong `lib/drive-media.mjs`. Các thư mục `originals`, `private` và `previews` vẫn riêng tư.

**Thay một ảnh/video:** tải file lên đúng thư mục con trong `Wedding/web` → chuột phải **Chia sẻ** → *Quyền truy cập chung*: **Bất kỳ ai có đường liên kết** (Người xem) → sao chép đường liên kết, lấy phần ID giữa `/d/` và `/view` → dán vào dòng tương ứng trong `lib/drive-media.mjs` → push lên `main`. Chỉ bật chia sẻ cho đúng file sẽ hiển thị, không chia sẻ cả thư mục.

Biến build `NEXT_PUBLIC_MEDIA_BASE_URL` chọn nguồn: `drive` (mặc định), `local` (dùng `public/media/` khi chạy trên máy) hoặc một URL HTTPS của CDN riêng. Video trên Drive phát tốt cho khách mời, nhưng Google có thể tạm giới hạn nếu một file bị tải quá nhiều trong thời gian ngắn.

Chạy `node scripts/check-code-only.mjs` trước khi commit/push. Script kiểm tra file thật được Git theo dõi, chặn media nhị phân, bản nén, dữ liệu khách và đường dẫn riêng tư; SVG giao diện dạng văn bản bên ngoài `public/media/` vẫn được phép. `.gitignore` không loại file đã commit trong quá khứ: cần kiểm tra và làm sạch lịch sử riêng trước khi mở repository cho công chúng.

## Cập nhật bằng Git

Nguồn nội dung: `public/content/wedding.json`. Sửa file và push nhánh `main` của `tiennm2308/th-fam-wedding-web`; GitHub Actions tự build và triển khai giao diện. Kiểm tra workflow thành công trước khi gửi link cho khách. Các thay đổi backend/API cần được triển khai riêng qua Sites. Trang đang mở kiểm tra nội dung và lời chúc mỗi 15 giây; đây là polling gần thời gian thực, không phải WebSocket. Nội dung mới chỉ xuất hiện sau khi phiên bản được triển khai thành công.

- `bride`, `groom`: họ tên đầy đủ.
- `date`: ISO 8601 có múi giờ, ví dụ `2027-06-20T17:00:00+07:00`; để `null` khi chưa chốt.
- `venue`, `address`, `mapUrl`: địa điểm và liên kết bản đồ HTTPS.
- `hero`: đường dẫn ảnh bìa.
- `photos`: mỗi ảnh có `id`, `url`, `caption`, `category`.
- `videos`: mỗi video có `id`, `url` (MP4/WebM trực tiếp), `title`, `poster` tùy chọn. Link trang YouTube không phải URL video trực tiếp.
- `story`: mỗi chương có `date`, `title`, `shortTitle` (nút chuyển chương), `text`, `paragraphs` (các đoạn tiếp theo), `quote` và `photos` tùy chọn. Thay nội dung mẫu bằng câu chuyện thật; bổ sung bản dịch ở `lib/i18n/messages.json`.
- `demo`: đặt `false` khi đã thay ảnh minh họa bằng ảnh của hai bạn.
- `revision`: tăng sau mỗi cập nhật để theo dõi phiên bản.

Ảnh và video gốc đặt trong Drive. Khi xuất bản bằng file cục bộ, lấy bản được chọn vào `public/media/`, đặt `NEXT_PUBLIC_MEDIA_BASE_URL=local` (hoặc rỗng), rồi build và xuất bản lại; website sẽ dùng URL `/media/ten-anh.jpg` từ chính bản triển khai đó. Thư mục cục bộ này luôn nằm ngoài Git. Với nguồn media HTTPS riêng, cấu hình base như trên hoặc dùng URL trực tiếp đã kiểm tra. Không đưa mật khẩu hay danh sách khách mời vào file nội dung công khai.

## Dữ liệu khách mời

RSVP và lời chúc được lưu trong Cloudflare D1, không phụ thuộc localStorage. API không công khai danh sách RSVP. Lời chúc hiển thị công khai (100 mục gần nhất). Các biểu mẫu có kiểm tra dữ liệu, honeypot và kiểm tra nguồn được phép. Backend chỉ cho phép giao diện cùng nguồn hoặc origin GitHub Pages đã cấu hình chính xác. Khi mở site công khai cho lượng khách lớn, nên thêm giới hạn tần suất/CAPTCHA theo lưu lượng thực tế.

Trang `/admin` có hai sổ riêng Tham gia và Lời chúc: xem/tìm kiếm toàn bộ dữ liệu, tải `tham-gia.csv` hoặc `loi-chuc.csv`, xóa từng phản hồi tham gia bằng mã quản trị. Việc sửa/xóa lời chúc của người khác yêu cầu tài khoản Google quản trị đã xác thực; mã quản trị cũ không cấp quyền này. Mã đặt trong biến môi trường bí mật `ADMIN_TOKEN`, không nằm trong Git. Xem file riêng `ADMIN-ACCESS.txt` (đã bỏ qua Git) trong thư mục dự án để lấy mã của phiên bản này.

## Thiệp riêng

Dùng trang Thiệp mời, nhập tên khách rồi bấm sao chép liên kết. Tham số `?guest=...#invitation` cá nhân hóa lời mời, không phải cơ chế xác thực khách. Mở thiệp rồi dùng In/Lưu PDF. Khi có ngày cưới, nút lưu lịch và đếm ngược tự hoạt động. Lịch dùng thời lượng mặc định 3 giờ.

## Chạy trên máy

Yêu cầu Node >=22.13 và npm. Chạy `npm ci` rồi `npm run build:pages` để tạo giao diện tĩnh trong `dist-pages/`. Giao diện dùng base `/th-fam-wedding-web/`; trang quản trị ở `/th-fam-wedding-web/admin/`. Biến `NEXT_PUBLIC_API_BASE_URL` chọn origin HTTPS của backend; `NEXT_PUBLIC_MEDIA_BASE_URL` chọn nguồn media. Không đặt token/mật khẩu vào các biến `NEXT_PUBLIC_*`.

Để chạy API trên máy: `npm run db:migrate:local` (lần đầu) rồi `npm run dev:api` (API ở `http://127.0.0.1:5173`). Chỉ dùng `npm run db:generate` khi thay schema. Local và production có hai cơ sở dữ liệu riêng. API production nằm trên Cloudflare Workers và tự triển khai qua GitHub Actions (`.github/workflows/deploy-api.yml`) khi đẩy thay đổi API lên `main`.

Khách không cần đăng nhập để xem website. Trang quản trị vẫn yêu cầu mã riêng. Ngày cưới, địa điểm, câu chuyện, ảnh và video thật vẫn cần được bổ sung.

## Bản vintage trẻ trung

Tên hiển thị theo thứ tự Minh Tiến & Ngọc Hân. Kho media riêng trên Drive chia theo các tab; bản cục bộ để xuất bản giữ cùng cấu trúc trong `public/media/` và không được commit. Giữ tài liệu nguồn/giấy phép cùng kho media. Các ảnh stock và phim mẫu là tư liệu minh họa; thay bằng ảnh/video thật bằng cách cập nhật bản được chọn và manifest nội dung.

Hiệu ứng gồm slideshow ảnh bìa, cánh hoa rơi, cành lá đung đưa, chuyển tab, xuất hiện khi cuộn, ảnh Polaroid tương tác và mở phong bì. Nút Dừng hiệu ứng tắt chuyển động; website cũng tôn trọng cài đặt giảm chuyển động của thiết bị.

## In thiệp theo tên, prewedding và bốc thăm

- Trang Thiệp mời: nhập tên ở ô phía trên phong bì. Dòng người nhận tự đổi thành `[Tên] thân mến`; khi mở thiệp, nút In/Lưu PDF yêu cầu có tên. Liên kết thiệp riêng cũng giữ tên qua tham số `guest`. Ô chỉnh sửa không xuất hiện trên bản in.
- Clip prewedding mẫu riêng ở `public/media/prewedding/prewedding-sample-40s.mp4`, poster cùng thư mục. Clip dài 40 giây, là montage ảnh stock không âm thanh. Thay bằng video thật rồi cập nhật `videos` trong `public/content/wedding.json` nếu đổi tên file.
- Trang Gieo quẻ (`#funnygame`, link cũ `#gifts` tự chuyển sang) là trò bói vui: nhập ngày sinh, lắc ống quẻ omikuji, xem cung hoàng đạo, số chủ đạo và nhận nhiệm vụ tại tiệc. Ngày sinh không được lưu hay gửi đi. Trò này không liên quan đến bốc thăm quà thật; công cụ bốc thăm thật chỉ dành cho ban tổ chức ở `/admin`. Ban tổ chức mở `/admin`, nhập mã, dùng danh sách RSVP hoặc dán danh sách tên, mỗi dòng một người; nhập tên món quà rồi bốc thăm. Mỗi lượt chọn một người bằng số ngẫu nhiên từ máy chủ và lưu D1. Kết quả được lưu trong D1; trang Gieo quẻ không hiển thị danh sách này.
- Tên trùng được gộp (không phân biệt hoa thường); người đã trúng bị loại ở các lượt tiếp theo. Người trùng họ tên cần thêm mã khách/số bàn. Khách đi cùng không tự có vé riêng nếu chưa nhập tên. Tối đa 500 tên mỗi lượt. Mỗi người có xác suất ngang nhau trong danh sách hợp lệ.
- Nếu mất mạng, nút Thử lại cùng lượt lấy lại kết quả đã lưu, không quay lại giải đã xác nhận. Kết quả không có nút xóa để giữ lịch sử. Chỉ quay thật khi đã xác nhận danh sách và món quà; không dùng trang production để thử với dữ liệu giả.

## Âm nhạc

Bài được chọn hiện tại là **Lỡ Thương Nhau — Nguyễn Hùng × Mounter**. Nút “Bài hát của chúng mình” mở thông tin và liên kết tới bản chính thức. YouTube trả mã 150 khi nhúng, nên chưa phát bài này trực tiếp làm nhạc nền. Cần file MP3 được phép sử dụng để hoàn tất phát nền. Nhạc waltz cũ không còn phát; âm click vẫn tắt hoàn toàn. Xem `public/media/audio/README.md`.


## Ngôn ngữ
Bộ chọn ở đầu trang hỗ trợ Tiếng Việt, English và 日本語. Lần đầu: quốc gia từ hạ tầng phục vụ trang (VN → vi, JP → ja, quốc gia khác → en); nếu không có thông tin quốc gia thì ước lượng theo múi giờ thiết bị (Tokyo → ja, Hồ Chí Minh/Saigon → vi, khu vực khác → en); nếu múi giờ cũng không xác định thì dùng ngôn ngữ trình duyệt, cuối cùng là tiếng Anh. Không xin GPS. VPN có thể làm thay đổi quốc gia nhận diện. Lựa chọn thủ công được lưu trên trình duyệt và luôn được ưu tiên. Khi chuyển mục, tải lại hay quay lại lần sau, website đọc lựa chọn cũ trước khi hiển thị nội dung; chỉ nhận diện khu vực/ngôn ngữ máy khi chưa có lựa chọn hợp lệ. Giữ khóa cũ `wedding-language` để nhận lại lựa chọn từ phiên bản trước; dùng localStorage, cookie tối đa một năm và sessionStorage dự phòng. Các tab cùng địa chỉ website đồng bộ lựa chọn mới. Đổi từ địa chỉ Sites sang GitHub Pages tạo một vùng lưu trữ trình duyệt mới; lựa chọn cũ không tự chuyển giữa hai địa chỉ. Xóa toàn bộ dữ liệu website hoặc dùng trình duyệt/thiết bị khác thì sẽ nhận diện lại.

Bản dịch nằm trong `lib/i18n/messages.json`, dùng nội dung Việt làm khóa. Khi thay nội dung mẫu trong `public/content/wedding.json`, thêm bản dịch cho nội dung mới tại đây; chưa có bản dịch sẽ giữ nguyên nội dung nguồn. Tên riêng, lời chúc khách nhập và tên giải thưởng không dịch tự động. Trang quản trị giữ tiếng Việt.


## Thư lời chúc và quà mẫu
Lời chúc mới và cũ hiển thị thành phong thư “From [tên người gửi]”; nhấn để mở/khép. Nội dung khách gửi giữ nguyên, không dịch tự động. Hiệu ứng tôn trọng nút dừng chuyển động và cài đặt giảm chuyển động của thiết bị.

Tab Quà tặng là hộp quà demo cho khách tự mở. Danh sách mẫu ở `public/content/gifts.json`, mỗi món có `id`, `icon`, `name` và `description` với ba bản `vi/en/ja`. Các món có xác suất bằng nhau; được thử lại và không ghi thành kết quả trúng giải thật. Khi có danh sách quà chính thức cần bổ sung quy tắc số lượng/lượt nhận và lưu kết quả trên máy chủ trước khi dùng để phát quà thật. Công cụ quay giải dành cho ban tổ chức vẫn giữ ở `/admin`.


## Phim cinematic và âm thanh
Đã bỏ âm click menu. Nút trái chỉ điều khiển nhạc nền; nút phải có nhãn “Hiệu ứng: bật/tắt” và chỉ điều khiển hoạt ảnh trang trí. Nhạc nền tự dừng khi phát video để không chồng âm.

Phim mẫu chính: `public/media/prewedding/cinematic-sample-40s.mp4`; poster: `public/media/prewedding/cinematic-poster.jpg`. Đây là bản dựng tham khảo từ ảnh minh họa, có nhạc riêng, không phải tư liệu thật của cô dâu chú rể. Trang Thước phim có nút mở video gốc; với video cùng nguồn sẽ có chức năng tải. Với video ở nguồn HTTPS khác, dùng chức năng tải của trình phát/trình duyệt. Hướng dẫn bố cục và thay tư liệu nằm trong `public/media/prewedding/README.md`.

## Hành trình ảnh và phim romantic

Mục Chuyện chúng mình hiển thị sáu chương scrapbook dài hơn, mỗi chương hai ảnh; có lời mở đầu, câu trích dẫn, khoảng nghỉ giữa câu chuyện và lá thư kết. Tư liệu nằm riêng trong `public/media/story/journey/`, chia sáu folder; ảnh mở lớn có điều khiển bàn phím. Các mốc và lời kể ở `public/content/wedding.json`. Bản thảo vẫn ghi rõ là nội dung mẫu, chưa phải tiểu sử thật của Tiến và Hân.

Các nút đầu câu chuyện cuộn tới từng chương mà không đổi tab. Chữ và ảnh xuất hiện nhẹ khi cuộn, nét vẽ được vẽ dần, điểm sáng chuyển động khi nằm trong màn hình. Nút dừng hiệu ứng và cài đặt giảm chuyển động trên thiết bị hiển thị toàn bộ nội dung ngay.

Phim romantic mới dùng cảnh quay chuyển động, ba phong cách đồ thường ngày, dạo biển và trang phục cưới. Phim, poster và ảnh xem trước chương nằm trong `public/media/prewedding/`. Mỗi video có thể thêm `chapters` với `start` (giây), `label`, `outfit`, `image` để người xem bấm chuyển đến cảnh. Khi thay phim, cập nhật các mốc theo bản dựng mới.

Nhạc trong bản mẫu mới là hòa âm không lời nguyên bản mang màu sắc Việt; chưa ghép ca khúc Việt có lời. Khi hai bạn chọn bài và cung cấp bản nhạc được phép sử dụng, có thể dựng lại nhịp cắt theo bản nhạc đó. Xem README và danh sách nguồn trong thư mục prewedding để dùng mẫu khi làm việc với ekip quay.

## Hai file dữ liệu khách mời

Mọi biểu mẫu gửi thành công tự lưu trong D1, tách riêng bảng phản hồi tham gia và lời chúc. Dữ liệu cũ được giữ nguyên qua lần cập nhật này. Không lưu thông tin liên hệ vào file công khai hoặc Git.

- Mở `/admin`, nhập mã quản trị, chọn **Tham gia** hoặc **Lời chúc**. Nút **Làm mới** lấy dữ liệu mới nhất.
- **Tải file tham gia** xuất `tham-gia.csv`: mã mục, họ tên, liên hệ, có/không đến, số khách, ghi chú, ngày gửi.
- **Tải file lời chúc** xuất `loi-chuc.csv`: mã mục, người gửi, lời chúc, ngày gửi. Bao gồm toàn bộ lời chúc, không giới hạn 100 mục như trang công khai.
- CSV có UTF-8 BOM để Excel nhận tiếng Việt; giữ xuống dòng và dấu ngoặc kép. Ngày trong CSV theo UTC, trang quản trị hiển thị giờ Việt Nam.
- Nút **Xóa** yêu cầu xác nhận đúng người gửi trước khi xóa vĩnh viễn trên website. File đã tải trước đó vẫn là bản lưu độc lập; sửa/xóa file trên máy không thay đổi website.
- File luôn được xuất lại từ dữ liệu mới nhất khi bấm tải; không tự đồng bộ vào máy khi website đang đóng.

Có thể xuất hai file bằng `npm run export:guests`. Mặc định lưu ở `../DuLieuKhachMoi/`, nằm ngoài kho mã nguồn. **Sau khi xuất, tải hai file lên thư mục riêng tư `Wedding/private` trên Google Drive rồi xoá bản trên máy**: dữ liệu khách chỉ nên nằm ở Drive. Script đọc mã quản trị từ `ADMIN_TOKEN` hoặc `.dev.vars`, không ghi mã vào file. Nếu thư mục đã có hai file, script từ chối ghi đè; truyền URL website và một đường dẫn thư mục mới làm hai đối số để tạo lần lưu tiếp theo. Chỉ hai nguồn website cưới hiện tại và localhost được cho phép.

## Quyền sửa và xóa lời chúc

- Trên GitHub Pages, lời chúc mới của khách chưa đăng nhập gắn với mã ngẫu nhiên bí mật lưu tại trình duyệt. Máy chủ chỉ lưu mã băm; tên hiển thị không cấp quyền sửa/xóa. Giữ dữ liệu trình duyệt để quản lý các lời chúc đã gửi. Xóa dữ liệu website, đổi trình duyệt hoặc thiết bị sẽ mất quyền này.
- Với lời chúc đã gửi ở địa chỉ Sites cũ, bằng chứng sở hữu vẫn nằm trong cookie HttpOnly của địa chỉ cũ. Mở lại website cũ bằng đúng trình duyệt để sửa/xóa; quyền đó không tự chuyển sang origin GitHub Pages. Lời chúc vẫn xuất hiện chung trong cùng sổ lưu bút.
- Nếu khách đăng nhập Google trước khi gửi, quyền sở hữu gắn với tài khoản Google và dùng được trên thiết bị khác sau khi đăng nhập lại. Tên hiển thị có thể sửa nhưng không thay đổi người sở hữu.
- Chỉ tài khoản Google quản trị đã xác thực được sửa/xóa lời chúc của người khác. Repo công khai chỉ lưu **mã băm SHA-256** của email quản trị trong `lib/google-token.ts` (`GOOGLE_ADMIN_EMAIL_SHA256`), không lưu email. Thêm quản trị viên: chạy `printf '%s' 'email@gmail.com' | shasum -a 256` rồi thêm mã băm vào danh sách. Tài khoản khác nhận thông báo không có quyền. Mã quản trị cũ không cấp quyền sửa/xóa lời chúc; vẫn dùng cho danh sách tham gia, xuất file và bốc thăm hiện có.
- Lời chúc cũ chưa có bằng chứng người sở hữu nên chỉ tài khoản quản trị Google được quản lý. Dữ liệu cũ được giữ nguyên.
- Trang công khai và việc gửi lời chúc không yêu cầu đăng nhập. Mỗi thao tác sửa/xóa đều được kiểm tra lại ở máy chủ.

### Bật đăng nhập Google

Cần một **Google OAuth Client ID** loại **Web application**, không cần Client Secret cho cách đăng nhập hiện tại.

1. Mở [Google Auth Platform](https://console.cloud.google.com/auth/overview), chọn/tạo dự án, điền tên ứng dụng và thông tin hỗ trợ theo yêu cầu của Google.
2. Chọn **Clients → Create client → Web application**. Thêm Authorized JavaScript origin chính xác: `https://tiennm2308.github.io` (không có đường dẫn hay dấu `/` cuối). Cách đăng nhập popup hiện tại không cần Authorized redirect URI.
3. Nếu ứng dụng đang ở chế độ Testing, thêm tài khoản quản trị và các tài khoản thử vào Test users. Muốn mở cho mọi khách, hoàn tất bước công bố mà Google yêu cầu cho ứng dụng.
4. Lấy Client ID dạng `….apps.googleusercontent.com`, đặt biến **GOOGLE_CLIENT_ID** cho Worker `th-fam-wedding-api` trên Cloudflare (nếu không đặt, dùng Client ID mặc định trong `lib/google-auth.ts`). Đây là mã công khai; không gửi mật khẩu Google hay Client Secret.
5. Để kiểm tra trên máy, thêm origin `http://127.0.0.1:5173` vào cùng client và đặt `GOOGLE_CLIENT_ID` trong `.dev.vars` (file không đưa vào Git). Khi đổi tên miền, phải thêm origin mới vào Google trước.

Khi chưa có Client ID, website ghi rõ đăng nhập Google đang chờ cấu hình và không cấp quyền quản trị cho bất kỳ ai. Website chỉ xác thực danh tính/email; không đọc hộp thư Gmail. Phiên Google hết hạn theo chứng thực Google, khi đó cần đăng nhập lại.

Tài liệu chính thức: [thiết lập Client ID](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), [xác minh danh tính tại máy chủ](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).
