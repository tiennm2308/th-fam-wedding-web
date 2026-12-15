# Minh Tiến & Ngọc Hân — Together we go, together we grow

Website cưới phong cách vintage trẻ trung của Nguyễn Minh Tiến & Trần Thị Ngọc Hân.

**Website:** https://tiennm2308.github.io/th-fam-wedding-web/

**Mã nguồn:** https://github.com/tiennm2308/th-fam-wedding-web

Giao diện được triển khai trên GitHub Pages. API và các bản media đã xuất bản tiếp tục do máy chủ hiện tại phục vụ; bản gốc media nằm riêng trên Google Drive.

## Có gì trong website?

- Trang chủ, câu chuyện, album ảnh, thước phim, thiệp mời, lời chúc, quà tặng và xác nhận tham dự.
- Tiếng Việt, English và 日本語; ghi nhớ lựa chọn ngôn ngữ.
- Thiệp cá nhân hóa tên khách, mở phong bì có hoạt ảnh, in/lưu PDF.
- RSVP và lời chúc lưu tại máy chủ; xuất thành hai file riêng.
- Sửa/xóa lời chúc của chính mình; quyền quản trị lời chúc kiểm tra bằng Google.
- Ảnh và clip chia thư mục theo từng trang trong Google Drive, dễ thay bằng ảnh thật.

## Cập nhật nội dung

Sửa `public/content/wedding.json` để cập nhật chữ, ngày cưới và đường dẫn media đã được chọn cho website. Bản gốc ảnh, video và âm thanh được quản lý trong thư mục **Wedding trên Google Drive**, tách khỏi GitHub. Đọc [hướng dẫn sử dụng](HUONG-DAN.md) trước khi thay media, ngày/địa điểm cưới hay bật đăng nhập Google.

Kho GitHub chỉ nhận mã nguồn, cấu hình website và tài liệu. Không commit file media, bản ZIP, dữ liệu khách mời hay manifest Drive riêng tư. `.gitignore` loại toàn bộ `public/media/`; script `scripts/check-code-only.mjs` kiểm tra cả những file bị ép thêm bằng `git add -f`.

Drive là nơi giữ bản gốc riêng tư, không phải URL ảnh/video công khai. Link chia sẻ một file Drive riêng tư không thể dùng thẳng làm nguồn `<img>`, `<video>` hoặc `<audio>` cho khách chưa đăng nhập. Website đang chạy vẫn có thể phục vụ những bản media mẫu đã xuất bản trên máy chủ Sites. Khi thay media thật, chỉ xuất bản những file được chọn cho khách xem; không tự đổi cả thư mục Wedding sang chia sẻ công khai.

Các ảnh, phim và câu chuyện hiện có nội dung minh họa. Google sign-in cần cấu hình `GOOGLE_CLIENT_ID`. Nhạc “Lỡ Thương Nhau” hiện mở liên kết bản chính thức, chưa phát trực tiếp làm nhạc nền.

## Chạy trên máy

Yêu cầu Node.js >=22.13.0 và npm.

```sh
npm ci
npm run build:pages
```

Bản clone GitHub không chứa media gốc. Mặc định, các đường dẫn `/media/...` lấy bản đã xuất bản tại `https://tien-han-wedding-new-start.tamerowan2.chatgpt.site`. Chỉ tải file lên Drive hoặc chép vào `public/media/` chưa đổi ảnh đang hiển thị.

Muốn dùng bản cục bộ đã lấy từ Drive vào `public/media/`, đặt `NEXT_PUBLIC_MEDIA_BASE_URL=local` (hoặc đặt giá trị rỗng rõ ràng) rồi **build và xuất bản lại**:

```sh
NEXT_PUBLIC_MEDIA_BASE_URL=local npm run build
```

Thư mục media cục bộ vẫn luôn nằm ngoài Git. Với CDN riêng, đặt biến này thành URL HTTPS gốc đã cấu hình, rồi build lại; ví dụ base `https://cdn.example.com/wedding` sẽ ghép thành `https://cdn.example.com/wedding/media/...`. Không đặt biến sẽ quay về máy chủ Sites mặc định; đặt rỗng có nghĩa dùng media cục bộ. Link Drive riêng tư không phải nguồn media công khai.

Build giao diện GitHub Pages tạo `dist-pages/` (không đưa thư mục build vào Git). Trang quản trị tại `/th-fam-wedding-web/admin/`; mở thẳng URL này hoặc tải lại đều được hỗ trợ.

Muốn chạy đầy đủ backend trên máy, dùng `npm run build` và `npm run dev`. Trên cơ sở dữ liệu local mới, áp dụng lần lượt các migration SQL trong `drizzle/` bằng lệnh dưới đây (thay tên file cho từng migration chưa chạy), rồi chạy:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_cute_medusa.sql
```

Sau đó chạy:

```sh
npm run dev
```

Không chạy lại migration đã áp dụng. Dữ liệu local và production là hai cơ sở dữ liệu khác nhau. Chỉ chạy `npm run db:generate` khi sửa schema.

## Xuất bản và bảo mật dữ liệu

Đẩy code hoặc nội dung vào nhánh `main` kích hoạt GitHub Actions để kiểm tra, build và triển khai giao diện lên GitHub Pages. Đợi workflow thành công rồi mở link website. GitHub Pages chỉ chạy giao diện tĩnh. RSVP, lời chúc, quyền sửa/xóa, xuất CSV và bốc thăm thật dùng API Cloudflare/D1 đang được triển khai qua Sites.

Sửa code trong `app/api/`, `worker/`, schema hoặc cấu hình máy chủ cần triển khai backend riêng qua Sites; đẩy GitHub không tự cập nhật backend. `.openai/hosting.json` giữ liên kết tới backend hiện tại. Không xóa backend khi chuyển URL giao diện sang GitHub Pages.

Mật khẩu, `.dev.vars`, `.env*`, `ADMIN-ACCESS.txt`, dữ liệu khách mời, cơ sở dữ liệu local và file CSV riêng không được đưa vào kho mã. Thiết lập `ADMIN_TOKEN` và `GOOGLE_CLIENT_ID` trong môi trường triển khai theo [HUONG-DAN.md](HUONG-DAN.md).

## Kiểm tra

```sh
node scripts/tests/locale.mjs
node scripts/tests/wish-permissions-google.mjs
node scripts/tests/wish-permissions-policy.mjs
node scripts/check-code-only.mjs
```

Kiểm tra một danh sách file trước khi đưa lên GitHub (manifest JSON đặt ngoài repository):

```sh
node scripts/check-code-only.mjs --manifest /absolute/path/to/proposed-source-files.json
```

Manifest là mảng đường dẫn tương đối hoặc các object có trường `path`. Script chỉ kiểm tra, không xóa file. Nếu một file media từng được commit, thêm `.gitignore` không xóa bản cũ khỏi lịch sử Git; cần chuẩn bị bản sao riêng và làm sạch lịch sử trước khi đổi repository sang Public.

Các kiểm thử có tên `*-local.mjs` cần bản thử chạy tại `http://127.0.0.1:5173` và dữ liệu local đã được khởi tạo. Không dùng dữ liệu production để thử.

## Nguồn mã

Mã website dựa trên website phiên bản 14, bổ sung bản build GitHub Pages và giao tiếp API khác nguồn. Repository công khai mới có lịch sử riêng, không kế thừa các commit chứa media của repository cũ. Bản xuất GitHub tách mã nguồn khỏi media và dữ liệu khách mời. Bản gốc media và các file theo dõi việc chuyển sang Drive được giữ ngoài repository.

## Repository GitHub

https://github.com/tiennm2308/th-fam-wedding-web

Clip áo dài Việt là bản mẫu AI 15 giây, được tổ chức dưới mục `prewedding/vietnamese-traditional` trong kho media riêng. Việc lưu clip vào Drive không tự thay video đang chạy trên website.
