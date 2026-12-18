# Kiến trúc: Website cưới gia đình (th-fam-wedding-web)

Website cưới công khai (giao diện) với API nhỏ cho lời chúc, RSVP và bốc thăm.
Repo **chỉ chứa code**. Ảnh/video nằm trên Google Drive, dữ liệu khách nằm trong D1.

## Sơ đồ

```mermaid
flowchart LR
  V[Khách] --> PAGES[GitHub Pages<br/>static-app/ + app/ + components/]
  PAGES -->|fetch| API[Cloudflare Worker<br/>api-worker/index.ts]
  API --> D1[(D1 th-fam-wedding-db<br/>lời chúc, RSVP, bốc thăm)]
  API -->|/media/film/*| DRIVE[(Google Drive Wedding/web<br/>file chia sẻ theo link)]
  PAGES -->|ảnh| DRIVE
  ADM[Quản trị<br/>ADMIN_TOKEN hoặc Google admin] --> API
```

## Thành phần

| Phần | Nằm ở đâu |
|---|---|
| Giao diện | `static-app/` (Vite entry, trang admin), `app/` (trang và CSS), `components/`, nội dung chữ `public/content/*.json`, `lib/i18n` |
| API | `api-worker/` (định tuyến, giới hạn tần suất, proxy phim từ Drive), `app/api/` |
| Dữ liệu | `db/schema.ts`, migration `drizzle/`, cấu hình `wrangler.api.jsonc` (D1, rate limiter) |
| Xác thực quản trị | `lib/admin-auth.ts`, `lib/google-auth.ts`, `lib/google-token.ts`. Email admin chỉ lưu dạng SHA-256 |
| Media | `lib/drive-media.mjs` (danh sách ID file Drive được phép), `lib/media-url.mjs` |
| CI/CD | `.github/workflows/pages.yml` (push `main` → Pages), `deploy-api.yml` (Worker, migration D1 remote) |

## Ranh giới

- Công khai: `GET /api/wishes`, `GET /api/raffle`, `GET/POST /api/visits` (bộ đếm: tổng lượt ghé thăm, mỗi tab tính một lần; số người đang xem = tab gửi tín hiệu trong 100 giây gần nhất, tab đang hiện mỗi 45 giây gửi một lần; chỉ lưu SHA-256 của mã tab ngẫu nhiên và thời điểm). Mọi thao tác khác cần quyền quản trị. Giới hạn 40 lần ghi/phút và 10 thao tác quản trị/phút.
- **Đẩy lên `main` là deploy production (Pages + Worker + migration D1 remote).** AI không được push; làm việc trên nhánh task.
- Không commit media, CSV, `.env*`, `.dev.vars` (được chặn bằng `npm run check:code-only`).

Kiểm tra: `npm run check:code-only && npm run typecheck && npm run test:pages && npm run build:pages`.
