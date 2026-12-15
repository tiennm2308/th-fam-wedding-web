const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
const SITE_BASE_PATH = process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? '/';
const OWNER_KEY = 'tien-han-wedding-owner-v1';
const GOOGLE_KEY = 'tien-han-wedding-google-v1';
type GoogleSession = {credential: string; expiresAt: number};
type Browser = Pick<Window, 'location' | 'localStorage' | 'sessionStorage' | 'crypto'>;
type Options = {
  apiBaseUrl?: string;
  siteBasePath?: string;
  browser?: () => Browser | undefined;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

// The Pages client uses explicit credentials; the Sites client keeps its cookies.
export function createApiClient(options: Options = {}) {
  const base = (options.apiBaseUrl ?? API_BASE_URL).replace(/\/+$/, '');
  const siteBase = options.siteBasePath ?? SITE_BASE_PATH;
  const browser = options.browser ?? (() => typeof window === 'undefined' ? undefined : window);
  const request = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const now = options.now ?? Date.now;
  let memoryOwner = '';
  let memorySession: GoogleSession | null = null;
  if (base && new URL(base).protocol !== 'https:') throw new Error('API base must use HTTPS.');
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(siteBase)) throw new Error('Invalid site base path.');

  function sitePath(path: string) {
    if (!path.startsWith('/') || path.startsWith('//') || path.includes('..') || /[\\\u0000-\u001f]/.test(path)) throw new Error('Invalid site path.');
    return siteBase + path.slice(1);
  }
  function isCrossOriginApi() {
    const current = browser();
    return !!(base && current && new URL(base).origin !== current.location.origin);
  }
  function ownerToken() {
    const current = browser();
    if (!current) throw new Error('Browser required for guest ownership.');
    if (memoryOwner) return memoryOwner;
    try {const saved = current.localStorage.getItem(OWNER_KEY); if (saved && /^[a-f0-9]{64}$/.test(saved)) return memoryOwner = saved;} catch {}
    memoryOwner = Array.from(current.crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
    try {current.localStorage.setItem(OWNER_KEY, memoryOwner);} catch {}
    return memoryOwner;
  }
  function clearGoogleSession() {
    memorySession = null;
    try {browser()?.sessionStorage.removeItem(GOOGLE_KEY);} catch {}
  }
  function readSession() {
    if (!memorySession) {
      try {memorySession = JSON.parse(browser()?.sessionStorage.getItem(GOOGLE_KEY) || 'null');} catch {}
    }
    if (!memorySession || typeof memorySession.credential !== 'string' || !memorySession.credential || !Number.isFinite(memorySession.expiresAt) || memorySession.expiresAt * 1000 <= now()) {
      clearGoogleSession();
      return null;
    }
    return memorySession;
  }
  // Call only after the API has verified the Google credential and its nonce.
  function rememberGoogleSession(credential: string, expiresAt: number) {
    if (!isCrossOriginApi()) return;
    if (!credential || !Number.isFinite(expiresAt) || expiresAt * 1000 <= now()) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng thử lại.');
    memorySession = {credential, expiresAt};
    try {browser()?.sessionStorage.setItem(GOOGLE_KEY, JSON.stringify(memorySession));} catch {}
  }
  async function apiFetch(path: string, init: RequestInit = {}) {
    if (!path.startsWith('/api/') || /[\\\u0000-\u001f]/.test(path) || !new URL(path, 'https://local.invalid').pathname.startsWith('/api/')) throw new Error('Invalid API path.');
    if (!isCrossOriginApi()) return request(base + path, init);
    const headers = new Headers(init.headers);
    const pathname = new URL(path, 'https://local.invalid').pathname;
    const guestAuth = pathname === '/api/wishes' || pathname === '/api/auth/google';
    let addedGoogle = false;
    if (guestAuth) {
      headers.set('X-Wedding-Owner', ownerToken());
      const session = readSession();
      if (session && !headers.has('Authorization')) {
        headers.set('Authorization', 'Bearer ' + session.credential);
        addedGoogle = true;
      }
    }
    const response = await request(base + path, {...init, headers, credentials: 'omit'});
    if (response.status === 401 && addedGoogle) clearGoogleSession();
    return response;
  }
  async function logoutGoogle() {
    if (isCrossOriginApi()) {
      clearGoogleSession();
      return Response.json({ok: true});
    }
    return apiFetch('/api/auth/google', {method: 'DELETE'});
  }
  return {apiFetch, sitePath, isCrossOriginApi, rememberGoogleSession, clearGoogleSession, logoutGoogle};
}

export const {apiFetch, sitePath, isCrossOriginApi, rememberGoogleSession, clearGoogleSession, logoutGoogle} = createApiClient();
