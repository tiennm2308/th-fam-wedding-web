// SHA-256 of each lowercase admin Google email. Only hashes live in this public repo.
// Add one: printf '%s' 'name@gmail.com' | shasum -a 256
export const GOOGLE_ADMIN_EMAIL_SHA256: readonly string[] = [
  '843fbca17ea3fe7d4787212a1967b183d2c9780ece75f9d9b9b6f8c94a9a0681',
];
export async function isAdminEmail(email: string): Promise<boolean> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.toLowerCase()));
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return GOOGLE_ADMIN_EMAIL_SHA256.includes(hex);
}
export type GoogleUser = {id: string; email: string; isAdmin: boolean};
export type GoogleJwk = JsonWebKey & {kid?: string; alg?: string; use?: string};
export type GoogleJwks = {keys: GoogleJwk[]};
export type VerifiedGoogleToken = GoogleUser & {expiresAt: number};

const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let cachedKeys: {value: GoogleJwks; until: number} | undefined;
let fetchingKeys: Promise<GoogleJwks> | undefined;
let lastKeysRequest = 0;

function invalid(): never {throw new Error('Invalid Google identity token.');}
function bytes(value: string): Uint8Array<ArrayBuffer> {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value) || value.length % 4 === 1) return invalid();
  const decoded = atob(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4));
  return Uint8Array.from(decoded, char => char.charCodeAt(0));
}
function decode(value: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes(value)));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return invalid();
  return parsed as Record<string, unknown>;
}
async function googleKeys(refresh = false): Promise<GoogleJwks> {
  const now = Date.now();
  if (cachedKeys && cachedKeys.until > now && (!refresh || now - lastKeysRequest < 60_000)) return cachedKeys.value;
  if (fetchingKeys) return fetchingKeys;
  lastKeysRequest = now;
  fetchingKeys = (async () => {
    const response = await fetch(JWKS_URL, {signal: AbortSignal.timeout(5000)});
    if (!response.ok) throw new Error('Google signing keys are temporarily unavailable.');
    const value = await response.json() as GoogleJwks;
    if (!value || !Array.isArray(value.keys) || !value.keys.length || value.keys.length > 20) return invalid();
    const age = /(?:^|,)\s*max-age=(\d+)/i.exec(response.headers.get('Cache-Control') || '');
    const maxAge = age ? Math.min(Number(age[1]), 86400) : 300;
    cachedKeys = {value, until: Date.now() + Math.max(0, maxAge) * 1000};
    return value;
  })();
  try {return await fetchingKeys;} finally {fetchingKeys = undefined;}
}

export async function verifyGoogleIdToken(token: string, options: {
  clientId: string; nonce?: string; now?: number; jwks?: GoogleJwks;
}): Promise<VerifiedGoogleToken> {
  if (typeof token !== 'string' || token.length > 3800 || !options.clientId) return invalid();
  const parts = token.split('.');
  if (parts.length !== 3) return invalid();
  const header = decode(parts[0]);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid || header.kid.length > 128 || (header.typ !== undefined && header.typ !== 'JWT') || header.crit !== undefined) return invalid();
  let keys = options.jwks ?? await googleKeys();
  let key = keys.keys.find(item => item.kid === header.kid && item.kty === 'RSA' && (!item.alg || item.alg === 'RS256') && (!item.use || item.use === 'sig'));
  if (!key && !options.jwks) {
    keys = await googleKeys(true);
    key = keys.keys.find(item => item.kid === header.kid && item.kty === 'RSA' && (!item.alg || item.alg === 'RS256') && (!item.use || item.use === 'sig'));
  }
  if (!key) return invalid();
  const publicKey = await crypto.subtle.importKey('jwk', key, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, bytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!valid) return invalid();
  const claim = decode(parts[1]);
  const now = options.now ?? Math.floor(Date.now() / 1000);
  if (claim.iss !== 'accounts.google.com' && claim.iss !== 'https://accounts.google.com') return invalid();
  if (claim.aud !== options.clientId || (claim.azp !== undefined && claim.azp !== options.clientId)) return invalid();
  if (typeof claim.exp !== 'number' || !Number.isSafeInteger(claim.exp) || claim.exp <= now) return invalid();
  if (typeof claim.iat !== 'number' || !Number.isSafeInteger(claim.iat) || claim.iat > now + 60 || claim.iat >= claim.exp) return invalid();
  if (claim.nbf !== undefined && (typeof claim.nbf !== 'number' || !Number.isSafeInteger(claim.nbf) || claim.nbf > now)) return invalid();
  if (typeof claim.sub !== 'string' || !claim.sub || claim.sub.length > 255 || /\s/.test(claim.sub)) return invalid();
  if (claim.email_verified !== true || typeof claim.email !== 'string' || claim.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claim.email)) return invalid();
  if (options.nonce !== undefined && (!options.nonce || claim.nonce !== options.nonce)) return invalid();
  const email = claim.email.toLowerCase();
  return {id: claim.sub, email, isAdmin: await isAdminEmail(email), expiresAt: claim.exp};
}
