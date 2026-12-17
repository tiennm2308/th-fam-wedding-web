import {env} from 'cloudflare:workers';

type Limiter = {limit(options: {key: string}): Promise<{success: boolean}>};
const WRITE = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

// Per-IP limits (wrangler.api.jsonc → ratelimits). Guests write a few times at most;
// scripts that flood wishes/RSVPs or guess the admin token get HTTP 429.
export async function rateLimited(req: Request, path: string): Promise<boolean> {
  if (req.method === 'OPTIONS' || !path.startsWith('/api/')) return false;
  const bindings = env as unknown as {WRITE_LIMITER?: Limiter; ADMIN_LIMITER?: Limiter; RATE_LIMIT?: string};
  if (bindings.RATE_LIMIT === 'off') return false; // local functional tests only (.dev.vars)
  const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const admin = path === '/api/admin' || (path === '/api/raffle' && req.method !== 'GET');
  const limiter = admin ? bindings.ADMIN_LIMITER : WRITE.has(req.method) ? bindings.WRITE_LIMITER : undefined;
  if (!limiter) return false;
  try {
    return !(await limiter.limit({key: `${admin ? 'admin' : 'write'}:${ip}`})).success;
  } catch {
    return false; // never lock guests out because the limiter itself failed
  }
}
