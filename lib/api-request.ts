// GitHub Pages uses explicit bearer capabilities, never third-party cookies.
export const WEDDING_FRONTEND_ORIGIN = 'https://tiennm2308.github.io';
export const OWNER_HEADER = 'X-Wedding-Owner';
const methods: Record<string, string[]> = {
  '/api/locale': ['GET'], '/api/rsvp': ['POST'],
  '/api/wishes': ['GET', 'POST', 'PATCH', 'DELETE'],
  '/api/auth/google': ['GET', 'POST', 'DELETE'],
  '/api/admin': ['GET', 'DELETE'], '/api/raffle': ['GET', 'POST'],
};
const allowedHeaders = new Set(['accept', 'content-type', 'authorization', 'x-wedding-owner']);

export function isExternalFrontend(req: Request): boolean {
  return req.headers.get('origin') === WEDDING_FRONTEND_ORIGIN && new URL(req.url).origin !== WEDDING_FRONTEND_ORIGIN;
}
export function isSameOriginRequest(req: Request): boolean {
  return req.headers.get('origin') === new URL(req.url).origin && req.headers.get('sec-fetch-site') !== 'cross-site';
}
export function trustedMutationOrigin(req: Request): boolean {
  return isSameOriginRequest(req) || isExternalFrontend(req);
}
export function readOwnerHeader(req: Request): string | null {
  const value = req.headers.get(OWNER_HEADER);
  return value && /^[a-f0-9]{64}$/.test(value) ? value : null;
}
export async function hashCapability(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
export async function externalGoogleNonce(req: Request): Promise<string | null> {
  const owner = isExternalFrontend(req) ? readOwnerHeader(req) : null;
  return owner ? hashCapability(`wedding-google-login-v1\n${WEDDING_FRONTEND_ORIGIN}\n${owner}`) : null;
}
export function withApiCors(req: Request, response: Response): Response {
  if (!new URL(req.url).pathname.startsWith('/api/')) return response;
  const headers = new Headers(response.headers);
  const vary = new Set((headers.get('Vary') || '').split(',').map(value => value.trim()).filter(Boolean));
  for (const name of ['Origin', 'Authorization', 'Cookie', OWNER_HEADER]) vary.add(name);
  headers.set('Vary', [...vary].join(', '));
  headers.set('Cache-Control', 'private, no-store, max-age=0');
  if (trustedMutationOrigin(req)) {
    headers.set('Access-Control-Allow-Origin', req.headers.get('origin')!);
    headers.set('Access-Control-Expose-Headers', 'Content-Disposition');
  }
  // No Access-Control-Allow-Credentials: cross-site clients use credentials: omit.
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}
export function apiRequestGate(req: Request): Response | null {
  const path = new URL(req.url).pathname;
  if (!path.startsWith('/api/')) return null;
  const origin = req.headers.get('origin');
  const deny = () => withApiCors(req, Response.json({error: 'Nguồn yêu cầu không hợp lệ.'}, {status: 403}));
  if (origin !== null && !trustedMutationOrigin(req)) return deny();
  if (req.method === 'OPTIONS') {
    if (!trustedMutationOrigin(req)) return deny();
    const requestedMethod = req.headers.get('access-control-request-method') || '';
    const requestedHeaders = (req.headers.get('access-control-request-headers') || '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
    if (!methods[path]?.includes(requestedMethod) || requestedHeaders.some(header => !allowedHeaders.has(header))) return deny();
    return withApiCors(req, new Response(null, {status: 204, headers: {
      'Access-Control-Allow-Methods': methods[path].join(', '),
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Wedding-Owner, Accept',
      'Access-Control-Max-Age': '600',
    }}));
  }
  if (!['GET', 'HEAD'].includes(req.method) && !trustedMutationOrigin(req)) return deny();
  return null;
}
