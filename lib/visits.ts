// Visitor counter rules shared by the API and its tests (no Cloudflare or browser APIs here).
export const ONLINE_WINDOW_MS = 100_000;   // a tab counts as "online" for 100 s after its last ping
export const HEARTBEAT_MS = 45_000;        // visible tabs ping every 45 s
export type VisitStats = {total: number; online: number};

/** Tab id from the browser: 64 hex chars (random, per tab session). Anything else is rejected. */
export function validTabId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

export function parseVisit(input: unknown): {sid: string; first: boolean} | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const {sid, first} = input as Record<string, unknown>;
  return validTabId(sid) && (first === undefined || typeof first === 'boolean') ? {sid, first: first === true} : null;
}

/** Online count never below 1 for the caller that just pinged, never above the total. */
export function normalizeStats(total: number, online: number, pinged: boolean): VisitStats {
  const t = Math.max(0, Math.floor(total || 0));
  const o = Math.max(pinged ? 1 : 0, Math.floor(online || 0));
  return {total: Math.max(t, o), online: o};
}

export function formatCount(n: number, locale: 'vi' | 'en' | 'ja'): string {
  return new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : locale === 'ja' ? 'ja-JP' : 'en-US').format(n);
}
