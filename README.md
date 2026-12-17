# Minh Tiến & Ngọc Hân — Together we go, together we grow

Website cưới phong cách vintage của Minh Tiến & Ngọc Hân.

- **Website:** https://tiennm2308.github.io/th-fam-wedding-web/
- **Hướng dẫn sử dụng chi tiết:** [HUONG-DAN.md](HUONG-DAN.md)

## Kiến trúc

| Phần | Nằm ở đâu | Công khai? |
|---|---|---|
| Giao diện (`static-app/`, `app/`, `components/`) | GitHub Pages, build từ nhánh `main` | Có |
| Nội dung chữ (`public/content/*.json`) | Repo này | Có |
| API lời chúc / RSVP / bốc thăm (`api-worker/`, `app/api/`, `db/`) | Cloudflare Workers + D1 (`th-fam-wedding-api`) | Chỉ lời chúc và kết quả bốc thăm |
| Danh sách khách (RSVP: tên, liên hệ, ghi chú) | D1, chỉ đọc được bằng `ADMIN_TOKEN` | Không |
| Ảnh, video, nhạc gốc; file CSV khách đã xuất | Google Drive → thư mục **Wedding** (riêng tư) | Không |
| Ảnh/video đang hiển thị | Google Drive → `Wedding/web/{home,story,gallery,prewedding}` (từng file chia sẻ “ai có link”), ID trong `lib/drive-media.mjs` | Có |

Repo **chỉ chứa code**. Không commit ảnh, video, CSV, `.env*`, `.dev.vars`, `ADMIN-ACCESS.txt` hay dữ liệu khách; `.gitignore` và `npm run check:code-only` (chạy trong CI) chặn các file này. Email quản trị chỉ lưu dưới dạng mã băm SHA-256.

API công khai trả về:
- `GET /api/wishes`: tên người gửi, lời chúc, thời gian (không có email, liên hệ hay mã sở hữu).
- `GET /api/raffle`: tên người trúng, giải, số người tham gia.
- Mọi dữ liệu khác (RSVP, xuất CSV, xoá) cần `ADMIN_TOKEN` (≥ 24 ký tự) hoặc tài khoản Google quản trị.
- `GET /media/film/*`: chỉ các phim có trong `lib/drive-media.mjs`, chuyển tiếp từ Drive.
- Giới hạn tần suất theo IP: 40 lần ghi/phút, 10 thao tác quản trị/phút (HTTP 429 khi vượt).

## Chạy trên máy

Yêu cầu Node.js >= 22.13.

```sh
npm ci
npm run build:pages        # giao diện tĩnh -> dist-pages/
npm run dev:pages          # xem giao diện ở chế độ dev
npm run db:migrate:local   # lần đầu: tạo D1 local
npm run dev:api            # API local ở http://127.0.0.1:5173
```

Bí mật local (`ADMIN_TOKEN`, `GOOGLE_CLIENT_ID`, và `RATE_LIMIT=off` khi chạy test) đặt trong `.dev.vars` ở gốc repo; file này không vào Git.

## Xuất bản

- Đẩy lên `main` → `.github/workflows/pages.yml` kiểm tra, build và triển khai GitHub Pages.
- Thay đổi API (`api-worker/`, `app/api/`, `lib/`, `db/`, `drizzle/`) → `.github/workflows/deploy-api.yml` triển khai Worker. Cần secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ADMIN_TOKEN`.

## Kiểm tra

```sh
npm run check:code-only
npm run test:pages
npm run typecheck
npm run typecheck
# cần `npm run dev:api` đang chạy và RATE_LIMIT=off trong .dev.vars:
WEDDING_ADMIN_EMAIL=<email quản trị> npm run test:local
```
