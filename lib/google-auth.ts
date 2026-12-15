import {env} from 'cloudflare:workers';
import {verifyGoogleIdToken, type GoogleUser} from './google-token';
import {externalGoogleNonce, isExternalFrontend} from './api-request';
export {GOOGLE_ADMIN_EMAIL, type GoogleUser} from './google-token';

export const googlePrivateHeaders = {'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie, Authorization, Origin, X-Wedding-Owner'};

export function getGoogleClientId(): string | null {
  const value = (env as unknown as Record<string, string | undefined>).GOOGLE_CLIENT_ID?.trim();
  return value && /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value) ? value : null;
}
export function googleCookieName(req: Request, kind: 'session' | 'nonce'): string {
  // __Host- prevents another subdomain from injecting the production cookie.
  const prefix = new URL(req.url).protocol === 'https:' ? '__Host-' : '';
  return prefix + 'wedding_google_' + kind;
}
export function readGoogleCookie(req: Request, kind: 'session' | 'nonce'): string | null {
  const name = googleCookieName(req, kind);
  const values = (req.headers.get('cookie') || '').split(';').map(part => part.trim()).filter(part => part.startsWith(name + '='));
  if (values.length !== 1) return null;
  const value = values[0].slice(name.length + 1);
  return value && value.length <= 3800 ? value : null;
}
export function googleCookie(req: Request, kind: 'session' | 'nonce', value: string, maxAge: number): string {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${googleCookieName(req, kind)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.max(0, Math.floor(maxAge))}${secure}`;
}
export function googleSameOrigin(req: Request): boolean {
  return req.headers.get('origin') === new URL(req.url).origin && req.headers.get('sec-fetch-site') !== 'cross-site';
}
export async function getGoogleUser(req: Request): Promise<GoogleUser | null> {
  const clientId = getGoogleClientId();
  if (isExternalFrontend(req)) {
    const bearer = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(req.headers.get('authorization') || '');
    const nonce = await externalGoogleNonce(req);
    if (!clientId || !bearer || !nonce) return null;
    try {
      const {id, email, isAdmin} = await verifyGoogleIdToken(bearer[1], {clientId, nonce});
      return {id, email, isAdmin};
    } catch {return null;}
  }
  // A forged/foreign origin can never borrow the original site's cookie session.
  const origin = req.headers.get('origin');
  if ((origin && origin !== new URL(req.url).origin) || req.headers.get('sec-fetch-site') === 'cross-site') return null;
  const token = readGoogleCookie(req, 'session');
  if (!clientId || !token) return null;
  try {
    const {id, email, isAdmin} = await verifyGoogleIdToken(token, {clientId});
    return {id, email, isAdmin};
  } catch {return null;}
}
