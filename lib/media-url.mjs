export const DEFAULT_MEDIA_BASE_URL =
  "https://tien-han-wedding-new-start.tamerowan2.chatgpt.site";

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL;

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
