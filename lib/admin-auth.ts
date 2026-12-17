import {env} from 'cloudflare:workers';
import {hashCapability} from './api-request';

// Admin token check: compares SHA-256 digests (no early-exit on the secret itself)
// and refuses tokens too short to resist guessing.
export const MIN_ADMIN_TOKEN_LENGTH = 24;

export async function hasAdminToken(req: Request): Promise<boolean> {
  const token = (env as unknown as Record<string, string | undefined>).ADMIN_TOKEN?.trim();
  if (!token || token.length < MIN_ADMIN_TOKEN_LENGTH) return false;
  const header = req.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ') || header.length > 512) return false;
  const [given, expected] = await Promise.all([hashCapability(header.slice(7)), hashCapability(token)]);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
