# Lời Hẹn — Minh Tiến & Ngọc Hân

Website cưới nhiều tab, tối ưu điện thoại: trang chủ, thiệp mời cá nhân hóa, câu chuyện, album, phim, RSVP, sổ lời chúc và trò Gieo quẻ. Có ba ngôn ngữ (Tiếng Việt, English, 日本語).

- Website: https://tiennm2308.github.io/th-fam-wedding-web/
- Trang quản trị: https://tiennm2308.github.io/th-fam-wedding-web/admin/

## Mọi thứ nằm ở đâu

| Thứ | Nơi lưu | Ai xem được |
|---|---|---|
| Mã nguồn, nội dung chữ (`public/content/wedding.json`) | GitHub `tiennm2308/th-fam-wedding-web` | Công khai |
| Ảnh, phim hiển thị trên web | Google Drive → `Wedding/web` (mỗi file chia sẻ “ai có link”) | Ai có link |
| Ảnh, phim gốc; file CSV khách đã xuất | Google Drive → `Wedding/media`, `originals`, `private` | Chỉ bạn |
| RSVP, lời chúc, kết quả bốc thăm | Cloudflare D1, qua API `th-fam-wedding-api` | RSVP: chỉ người có mã quản trị |
| Mã quản trị | Secret `ADMIN_TOKEN` trên GitHub/Cloudflare; bản trên máy ở `.dev.vars` | Chỉ bạn |

GitHub **chỉ chứa code**. Không commit ảnh, phim, nhạc, file nén, CSV, `.env*`, `.dev.vars` hay danh sách khách. `npm run check:code-only` (chạy cả trong CI) chặn các file này.

## Ảnh và phim (Google Drive)

Thư mục `Wedding/web` trên Drive chia giống đường dẫn trong code:

| Thư mục trên Drive | Hiển thị ở |
|---|---|
| `web/home` | Ảnh trang chủ (together-walk, together-close, together-portrait) |
| `web/story` | Ảnh bìa câu chuyện; `story/journey/01-…06-…` là 6 chương, mỗi chương 2 ảnh |
| `web/gallery` | Album ảnh `sample-01` … `sample-10` |
| `web/prewedding` | 2 phim (Romantic, Cinematic), ảnh bìa và 3 ảnh chương |

Bảng ghép đường dẫn `/media/...` → file ID nằm trong `lib/drive-media.mjs`, ví dụ `/media/gallery/sample-01.jpg` ↔ `Wedding/web/gallery/sample-01.jpg`.

- **Ảnh** tải thẳng từ Google (`lh3.googleusercontent.com`).
- **Phim**: Drive không cho trang web khác phát thẳng video, nên API Cloudflare chuyển tiếp phim tại `/media/film/...` (`api-worker/drive-film.ts`). API chỉ phục vụ các phim có trong `lib/drive-media.mjs`, không phải file bất kỳ trên Drive. Mỗi file phim phải dưới 100 MB: file lớn hơn thì Drive chèn trang cảnh báo quét virus và phim sẽ không phát.

**Thay một ảnh hoặc phim**

1. Tải file lên đúng thư mục con trong `Wedding/web`.
2. Chuột phải → **Chia sẻ** → *Quyền truy cập chung*: **Bất kỳ ai có đường liên kết** (Người xem). Chỉ chia sẻ đúng file đó, không chia sẻ cả thư mục.
3. Sao chép đường liên kết, lấy phần ID giữa `/d/` và `/view`, dán vào dòng tương ứng trong `lib/drive-media.mjs`.
4. Push lên `main`. Khi thay phim, workflow API cũng tự deploy lại.
5. Bản cũ không dùng nữa thì tắt chia sẻ (chuyển về **Bị hạn chế**).

Ảnh và phim hiện tại đều là **tư liệu minh họa**, chưa phải ảnh thật của hai bạn. Khi thay xong thì đặt `"demo": false` trong `wedding.json`.

Biến build `NEXT_PUBLIC_MEDIA_BASE_URL`: `drive` (mặc định), `local` (dùng `public/media/` khi chạy trên máy; thư mục này không vào Git) hoặc URL HTTPS của một CDN riêng.

## Sửa nội dung chữ

Sửa `public/content/wedding.json` rồi push lên `main`; GitHub Actions tự build và triển khai trong khoảng 1 phút. Kiểm tra tab **Actions** báo xanh trước khi gửi link cho khách.

- `bride`, `groom`: tên hiển thị (đang dùng tên ngắn “Ngọc Hân”, “Minh Tiến”).
- `date`: ISO 8601 có múi giờ, ví dụ `2027-06-20T17:00:00+07:00`; để `null` khi chưa chốt. Có ngày thì nút lưu lịch và đếm ngược tự bật.
- `venue`, `address`, `mapUrl`: địa điểm và link bản đồ HTTPS.
- `hero`, `photos` (`id`, `url`, `caption`, `category`), `videos` (`id`, `url`, `title`, `poster`, `chapters` với `start` giây, `label`, `outfit`, `image`).
- `story`: mỗi chương có `date`, `title`, `shortTitle`, `text`, `paragraphs`, `quote`, `photos`.
- `demo`: đặt `false` khi đã thay ảnh thật. `revision`: tăng sau mỗi lần cập nhật.

Bản dịch nằm trong `lib/i18n/messages.json`, dùng câu tiếng Việt làm khóa. Nội dung mới chưa có bản dịch sẽ hiện bằng tiếng Việt. Tên riêng, lời chúc của khách và tên giải không dịch tự động.

Trang đang mở tự kiểm tra nội dung mới mỗi 5 phút (chỉ khi tab đang hiển thị), và tự làm mới sổ lời chúc mỗi 15 giây khi đang ở tab Lời chúc.

## Dữ liệu khách mời

RSVP và lời chúc lưu trong Cloudflare D1.

- API **không bao giờ** trả danh sách RSVP (tên, liên hệ, ghi chú) cho người ngoài; chỉ ai có mã quản trị mới xem được.
- Công khai chỉ có: lời chúc (tên người gửi, lời chúc, thời gian; 100 mục gần nhất) và kết quả bốc thăm (tên người trúng, giải).
- Chống spam: honeypot, kiểm tra nguồn gọi, giới hạn độ dài, và **giới hạn tần suất theo IP**: 40 lần ghi mỗi phút (đủ cho cả bàn tiệc dùng chung Wi‑Fi), 10 lần mỗi phút cho các thao tác cần mã quản trị. Vượt mức thì nhận lỗi 429 “Bạn thao tác hơi nhanh”.
- Mã quản trị phải dài ít nhất 24 ký tự. Workflow deploy sẽ dừng nếu secret `ADMIN_TOKEN` ngắn hơn.

**Trang `/admin`**: nhập mã quản trị để xem/tìm trong hai sổ **Tham gia** và **Lời chúc**, tải `tham-gia.csv` / `loi-chuc.csv` (UTF-8 có BOM để Excel đọc đúng tiếng Việt; ngày theo UTC), xóa từng phản hồi, và bốc thăm quà. Mã quản trị trên máy nằm trong `th-fam-wedding-web/.dev.vars`.

**Xuất file bằng lệnh**: `npm run export:guests` ghi hai file vào `../DuLieuKhachMoi/` (ngoài repo). Sau đó **tải lên `Wedding/private` trên Drive rồi xoá bản trên máy**. Script không ghi đè file sẵn có.

## Quyền sửa và xóa lời chúc

- Khách chưa đăng nhập: lời chúc gắn với một mã ngẫu nhiên lưu trong trình duyệt; máy chủ chỉ giữ mã băm. Xóa dữ liệu trình duyệt hoặc đổi máy thì mất quyền sửa.
- Khách đăng nhập Google trước khi gửi: quyền gắn với tài khoản Google, dùng được trên máy khác.
- Chỉ tài khoản Google quản trị mới sửa/xóa được lời chúc của người khác. Repo chỉ lưu **mã băm SHA-256** của email quản trị trong `lib/google-token.ts` (`GOOGLE_ADMIN_EMAIL_SHA256`). Thêm quản trị viên: chạy `printf '%s' 'email@gmail.com' | shasum -a 256`, rồi thêm mã băm vào danh sách. Mã quản trị (`ADMIN_TOKEN`) không cấp quyền sửa lời chúc.
- Lời chúc gửi từ địa chỉ Sites cũ (trước khi chuyển sang GitHub Pages) chỉ tài khoản quản trị Google quản lý được.

### Đăng nhập Google

Client ID dạng `….apps.googleusercontent.com` (loại Web application, không cần Client Secret). Mặc định dùng Client ID trong `lib/google-auth.ts`; muốn đổi thì đặt biến `GOOGLE_CLIENT_ID` cho Worker. Trong Google Auth Platform, Authorized JavaScript origin phải là đúng `https://tiennm2308.github.io` (thêm `http://127.0.0.1:5173` nếu thử trên máy). Nếu ứng dụng đang ở chế độ Testing, thêm tài khoản thử vào Test users. Website chỉ xác thực danh tính/email, không đọc Gmail.

Tài liệu: [thiết lập Client ID](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), [xác minh token ở máy chủ](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## Thiệp riêng, Gieo quẻ và bốc thăm

- **Thiệp riêng**: ở tab Thiệp mời, nhập tên khách rồi sao chép link (`?guest=...#invitation`). Đây chỉ là cá nhân hóa lời chào, không phải xác thực. Mở thiệp rồi dùng In/Lưu PDF (bắt buộc có tên).
- **Gieo quẻ** (`#funnygame`; link cũ `#gifts` tự chuyển sang): trò bói vui với ngày sinh, ống quẻ omikuji, cung hoàng đạo và số chủ đạo. Ngày sinh không được lưu hay gửi đi.
- **Bốc thăm quà thật** chỉ ở `/admin`: dán danh sách tên (hoặc lấy từ RSVP), nhập tên quà rồi bốc. Máy chủ chọn ngẫu nhiên và lưu kết quả; người đã trúng bị loại ở lượt sau, tên trùng được gộp, tối đa 500 tên mỗi lượt. Mất mạng thì bấm Thử lại để lấy đúng kết quả đã lưu, không quay lại. Không thử bằng dữ liệu giả trên production.

## Âm nhạc, phim và hiệu ứng

- Nhạc nền: **Lỡ Thương Nhau — Nguyễn Hùng × Mounter**, phát qua trình phát YouTube nhúng (`components/wedding/WeddingAudio.tsx`). Nhạc tự dừng khi khách phát phim. Nút “Xem video bài hát” mở bản chính thức trên YouTube.
- Hai phim mẫu (40 giây) đã đổi tiêu đề sang “Minh Tiến & Ngọc Hân”. Phim Romantic có 3 chương; bấm chương sẽ tua đến đúng đoạn. Khi thay phim thật, cập nhật `chapters` cho khớp.
- Hiệu ứng (ảnh bìa trượt, hoa rơi, mở phong bì, xuất hiện khi cuộn) tắt được bằng nút “Hiệu ứng”, và tự tắt nếu thiết bị bật chế độ giảm chuyển động.

## Ngôn ngữ

Lần đầu vào, trang chọn ngôn ngữ theo quốc gia (VN → vi, JP → ja, nơi khác → en); nếu không biết quốc gia thì theo múi giờ, rồi tới ngôn ngữ trình duyệt. Không xin GPS. Lựa chọn thủ công được lưu (localStorage, cookie 1 năm) và luôn được ưu tiên.

## Chạy và kiểm tra trên máy

Yêu cầu Node ≥ 22.13.

```sh
npm ci
npm run build:pages        # giao diện tĩnh -> dist-pages/
npm run dev:pages          # xem giao diện
npm run db:migrate:local   # lần đầu: tạo D1 local
npm run dev:api            # API local ở http://127.0.0.1:5173
```

Bí mật local đặt trong `.dev.vars` (không vào Git): `ADMIN_TOKEN=...`, tùy chọn `GOOGLE_CLIENT_ID=...`. Khi chạy test chức năng, thêm dòng `RATE_LIMIT=off` để bộ giới hạn tần suất không chặn test (chỉ dùng trên máy, không đặt trên Cloudflare).

```sh
npm run test:pages                         # chạy được ở mọi nơi, CI cũng chạy
WEDDING_ADMIN_EMAIL=<email quản trị> npm run test:local   # cần npm run dev:api đang chạy
node scripts/tests/rate-limit-local.mjs    # chạy khi KHÔNG có RATE_LIMIT=off
npm run typecheck
```

Deploy: push lên `main`. `.github/workflows/pages.yml` build và đưa giao diện lên GitHub Pages; `.github/workflows/deploy-api.yml` deploy API lên Cloudflare khi thay đổi `api-worker/`, `app/api/`, `lib/`, `db/`, `drizzle/` hoặc `wrangler.api.jsonc` (cần secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ADMIN_TOKEN`).

## Việc còn lại trước ngày cưới

- Điền `date`, `venue`, `address`, `mapUrl` thật.
- Thay ảnh/phim minh họa bằng ảnh thật, viết lại câu chuyện, đặt `"demo": false`.
- Bổ sung bản dịch cho nội dung mới trong `lib/i18n/messages.json`.
