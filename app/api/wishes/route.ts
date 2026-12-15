import {desc, eq} from 'drizzle-orm';
import {getDb} from '../../../db';
import {wishes, wishOwnership} from '../../../db/schema';
import {getGoogleUser} from '../../../lib/google-auth';
import {hashCapability, isExternalFrontend, readOwnerHeader, trustedMutationOrigin} from '../../../lib/api-request';

const privateHeaders = {'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie, Authorization, Origin, X-Wedding-Owner'};
const forbidden = 'Bạn không có quyền sửa hoặc xóa lời chúc này.';
const publicFields = {id: wishes.id, name: wishes.name, message: wishes.message, createdAt: wishes.createdAt};
type Viewer = {ownerHash: string | null; googleId: string | null; isAdmin: boolean};
function json(body: unknown, status = 200, extraHeaders?: Record<string, string>) {
  return Response.json(body, {status, headers: {...privateHeaders, ...extraHeaders}});
}
function cookieName(req: Request) {return new URL(req.url).protocol === 'https:' ? '__Host-wedding_wish_owner' : 'wedding_wish_owner';}
function ownerToken(req: Request) {
  if (isExternalFrontend(req)) return readOwnerHeader(req);
  const name = cookieName(req) + '=';
  const values = (req.headers.get('cookie') ?? '').split(';').map(value => value.trim()).filter(value => value.startsWith(name));
  if (values.length !== 1) return null;
  const value = values[0].slice(name.length);
  return /^[a-f0-9]{64}$/.test(value) ? value : null;
}
function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), value => value.toString(16).padStart(2, '0')).join('');
}
async function hashToken(token: string) {
  return hashCapability(token);
}
function ownerCookie(req: Request, token: string) {
  return `${cookieName(req)}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;
}
async function viewer(req: Request): Promise<Viewer> {
  const token = ownerToken(req);
  const [user, ownerHash] = await Promise.all([getGoogleUser(req), token ? hashToken(token) : null]);
  return {ownerHash, googleId: user?.id ?? null, isAdmin: user?.isAdmin === true};
}
function isOwner(current: Viewer, ownership: {ownerHash: string | null; googleId: string | null}) {
  // Account-bound posts never fall back to a shared browser's anonymous capability.
  if (ownership.googleId) return current.googleId === ownership.googleId;
  return Boolean(ownership.ownerHash && current.ownerHash === ownership.ownerHash);
}
async function readInput(req: Request) {
  try {
    const input: unknown = await req.json();
    return input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : null;
  } catch {return null;}
}
function wishText(input: Record<string, unknown>) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  return name && name.length <= 80 && message.length >= 5 && message.length <= 1000 ? {name, message} : null;
}
function validId(value: unknown): value is string {return typeof value === 'string' && value.length > 0 && value.length <= 128 && value.trim() === value;}

export async function GET(req: Request) {
  try {
    const current = await viewer(req);
    const rows = await getDb().select({...publicFields, ownerHash: wishOwnership.ownerHash, googleId: wishOwnership.googleId})
      .from(wishes).leftJoin(wishOwnership, eq(wishes.id, wishOwnership.wishId))
      .orderBy(desc(wishes.createdAt), desc(wishes.id)).limit(100);
    return json(rows.map(({ownerHash, googleId, ...wish}) => {
      const owned = isOwner(current, {ownerHash, googleId});
      return {...wish, isOwner: owned, canManage: owned || current.isAdmin};
    }));
  } catch {return json({error: 'Chưa tải được lời chúc.'}, 503);}
}

export async function POST(req: Request) {
  if (!trustedMutationOrigin(req)) return json({error: forbidden, code: 'FORBIDDEN'}, 403);
  if (isExternalFrontend(req) && !readOwnerHeader(req)) return json({error: 'Thiếu mã trình duyệt để quản lý lời chúc.'}, 400);
  const input = await readInput(req);
  const content = input && !input.website ? wishText(input) : null;
  if (!content) return json({error: 'Vui lòng nhập tên và lời chúc từ 5 đến 1.000 ký tự.'}, 400);
  try {
    const user = await getGoogleUser(req);
    if (isExternalFrontend(req) && req.headers.has('authorization') && !user) return json({error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'}, 401);
    const token = user ? null : (ownerToken(req) ?? randomToken());
    const id = crypto.randomUUID();
    const db = getDb();
    // D1 batch is transactional: the post and its ownership must be stored together.
    await db.batch([
      db.insert(wishes).values({id, ...content, createdAt: new Date().toISOString()}),
      db.insert(wishOwnership).values({wishId: id, ownerHash: token ? await hashToken(token) : null, googleId: user?.id ?? null}),
    ]);
    return json({ok: true, id}, 201, token && !isExternalFrontend(req) ? {'Set-Cookie': ownerCookie(req, token)} : undefined);
  } catch {return json({error: 'Chưa gửi được lời chúc. Bạn thử lại nhé.'}, 503);}
}

async function change(req: Request, deleting: boolean) {
  if (!trustedMutationOrigin(req)) return json({error: forbidden, code: 'FORBIDDEN'}, 403);
  const input = await readInput(req);
  if (!input || !validId(input.id)) return json({error: 'Lời chúc không hợp lệ.'}, 400);
  const content = deleting ? null : wishText(input);
  if (!deleting && !content) return json({error: 'Vui lòng nhập tên và lời chúc từ 5 đến 1.000 ký tự.'}, 400);
  try {
    const current = await viewer(req);
    const db = getDb();
    const [row] = await db.select({...publicFields, ownerHash: wishOwnership.ownerHash, googleId: wishOwnership.googleId})
      .from(wishes).leftJoin(wishOwnership, eq(wishes.id, wishOwnership.wishId)).where(eq(wishes.id, input.id)).limit(1);
    if (!row) return json({error: 'Lời chúc này không còn trong sổ lưu bút.'}, 404);
    if (!current.isAdmin && !isOwner(current, row)) return json({error: forbidden, code: 'FORBIDDEN'}, 403);
    // Ownership is immutable and IDs are server-generated. Ignore all body claims
    // about owner, email or admin and mutate only the authorized record.
    if (deleting) {
      const result = await db.delete(wishes).where(eq(wishes.id, input.id)).returning({id: wishes.id});
      if (!result.length) return json({error: 'Lời chúc này không còn trong sổ lưu bút.'}, 404);
      return json({ok: true});
    }
    const [updated] = await db.update(wishes).set(content!).where(eq(wishes.id, input.id)).returning(publicFields);
    if (!updated) return json({error: 'Lời chúc này không còn trong sổ lưu bút.'}, 404);
    return json({ok: true, wish: {...updated, isOwner: isOwner(current, row), canManage: true}});
  } catch {return json({error: deleting ? 'Chưa xóa được lời chúc. Bạn thử lại nhé.' : 'Chưa sửa được lời chúc. Bạn thử lại nhé.'}, 503);}
}
export async function PATCH(req: Request) {return change(req, false);}
export async function DELETE(req: Request) {return change(req, true);}
