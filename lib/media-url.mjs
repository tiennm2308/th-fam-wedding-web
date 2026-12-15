/**
 * Published web media is separate from the private originals in Google Drive.
 * This setting is public and is embedded at build time by Next/Vinext.
 * Use an HTTPS origin (optionally with a path prefix), or "" / "local" when
 * authorized media files have been restored into this deployment's public/media.
 */
export const DEFAULT_MEDIA_BASE_URL =
  "https://tien-han-wedding-new-start.tamerowan2.chatgpt.site";

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL;

/**
 * Resolve a logical /media path without changing API/content routes or already
 * published HTTPS links. Never turn a private Drive reference into a hotlink.
 * @param {string} value
 * @param {string} [base]
 * @returns {string}
 */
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

  // Keep traversal or normalization from escaping the media namespace.
  if (!new URL(value, "https://local.invalid").pathname.startsWith("/media/")) return "";

  const configured = base.trim();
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
