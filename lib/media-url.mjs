import {DRIVE_MEDIA} from "./drive-media.mjs";

// "drive" (mặc định): ảnh/video lấy từ Google Drive theo lib/drive-media.mjs.
// "local" hoặc rỗng: dùng file trong public/media khi chạy trên máy.
// URL HTTPS: CDN riêng, ghép thành <base>/media/...
export const DEFAULT_MEDIA_BASE_URL = "drive";

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL;

const DRIVE_ID = /^[A-Za-z0-9_-]{20,}$/;
const VIDEO_OR_AUDIO = /\.(?:mp4|m4v|webm|mov|mp3|m4a|wav|ogg)$/i;

export function driveMediaUrl(path, id) {
  if (!DRIVE_ID.test(id)) return "";
  return VIDEO_OR_AUDIO.test(path)
    ? `https://drive.usercontent.google.com/download?id=${id}&export=download`
    : `https://lh3.googleusercontent.com/d/${id}=w2000`;
}

// Drive không cho thẻ <video> phát thẳng file, nên phim trên Drive dùng trình phát nhúng của Drive.
export function driveFilmEmbedUrl(value, base = MEDIA_BASE_URL) {
  if (base.trim() !== "drive" || typeof value !== "string" || !VIDEO_OR_AUDIO.test(value)) return "";
  const id = Object.hasOwn(DRIVE_MEDIA, value) ? DRIVE_MEDIA[value] : null;
  return id && DRIVE_ID.test(id) ? `https://drive.google.com/file/d/${id}/preview` : "";
}

export function driveFilmPageUrl(value, base = MEDIA_BASE_URL) {
  const embed = driveFilmEmbedUrl(value, base);
  return embed ? embed.replace(/\/preview$/, "/view") : "";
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
