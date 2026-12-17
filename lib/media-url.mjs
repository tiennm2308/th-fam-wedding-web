import {DRIVE_MEDIA} from "./drive-media.mjs";

// "drive" (mặc định): ảnh/video lấy từ Google Drive theo lib/drive-media.mjs.
// "local" hoặc rỗng: dùng file trong public/media khi chạy trên máy.
// URL HTTPS: CDN riêng, ghép thành <base>/media/...
export const DEFAULT_MEDIA_BASE_URL = "drive";

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL;

// Drive does not serve files to a <video> on another site, so films on Drive are
// streamed through the wedding API worker (api-worker/drive-film.ts).
export const FILM_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://th-fam-wedding-api.tiennm2308.workers.dev";

const DRIVE_ID = /^[A-Za-z0-9_-]{20,}$/;
const VIDEO_OR_AUDIO = /\.(?:mp4|m4v|webm|mov|mp3|m4a|wav|ogg)$/i;

export function driveMediaUrl(path, id, filmBase = FILM_BASE_URL) {
  if (!DRIVE_ID.test(id)) return "";
  return VIDEO_OR_AUDIO.test(path)
    ? `${filmBase.replace(/\/+$/, "")}/media/film/${path.slice("/media/".length)}`
    : `https://lh3.googleusercontent.com/d/${id}=w2000`;
}

export function resolveMediaUrl(value, base = MEDIA_BASE_URL) {
  if (typeof value !== "string" || !value || value.trim() !== value ||
      /[\u0000-\u001f\u007f\\]/.test(value)) return "";

  if (value.startsWith("https://")) {
    try {
      const parsed = new URL(value);
      return parsed.username || parsed.password ? "" : value;
    } catch {
      return "";
    }
  }

  if (!value.startsWith("/") || value.startsWith("//")) return "";
  if (!value.startsWith("/media/")) return value;

  if (!new URL(value, "https://local.invalid").pathname.startsWith("/media/")) return "";

  const configured = base.trim();
  if (configured === "drive") {
    const id = Object.hasOwn(DRIVE_MEDIA, value) ? DRIVE_MEDIA[value] : null;
    return id ? driveMediaUrl(value, id) : "";
  }
  if (configured === "" || configured === "local") return value;
  try {
    const target = new URL(configured);
    if (target.protocol !== "https:" || target.username || target.password ||
        target.search || target.hash) return "";
    return target.href.replace(/\/+$/, "") + value;
  } catch {
    return "";
  }
}
