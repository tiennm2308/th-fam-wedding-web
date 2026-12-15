import {env} from 'cloudflare:workers';
import {desc, eq} from 'drizzle-orm';
import {getDb} from '../../../db';
import {responses, wishes} from '../../../db/schema';
import {isRecordKind, recordsCsv} from '../../../lib/admin-records';
import {getGoogleUser} from '../../../lib/google-auth';
import {trustedMutationOrigin} from '../../../lib/api-request';

const privateHeaders = {'Cache-Control': 'private, no-store, max-age=0', 'Vary': 'Authorization, Cookie'};
function json(body: unknown, status = 200) {
  return Response.json(body, {status, headers: privateHeaders});
}
function authorized(req: Request) {
  const token = (env as unknown as Record<string, string>).ADMIN_TOKEN;
  return Boolean(token && req.headers.get('Authorization') === `Bearer ${token}`);
}

export async function GET(req: Request) {
  if (!authorized(req)) return json({error: 'Mã quản trị không đúng.'}, 401);
  const params = new URL(req.url).searchParams;
  const kind = params.get('kind') ?? 'responses';
  const format = params.get('format') ?? 'json';
  if (!isRecordKind(kind) || !['json', 'csv'].includes(format)) {
    return json({error: 'Loại danh sách hoặc định dạng không hợp lệ.'}, 400);
  }
  try {
    const db = getDb();
    const rows = kind === 'responses'
      ? await db.select().from(responses).orderBy(desc(responses.createdAt), desc(responses.id))
      : await db.select({id: wishes.id, name: wishes.name, message: wishes.message, createdAt: wishes.createdAt})
        .from(wishes).orderBy(desc(wishes.createdAt), desc(wishes.id));
    if (format === 'json') return json(rows);
    return new Response(recordsCsv(kind, rows), {
      headers: {
        ...privateHeaders,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${kind === 'responses' ? 'tham-gia.csv' : 'loi-chuc.csv'}"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return json({error: 'Chưa tải được danh sách. Bạn thử lại nhé.'}, 503);
  }
}

export async function DELETE(req: Request) {
  if (!trustedMutationOrigin(req)) {
    return json({error: 'Yêu cầu xóa không hợp lệ.'}, 403);
  }
  let body: unknown;
  try {body = await req.json();} catch {
    return json({error: 'Dữ liệu xóa không hợp lệ.'}, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json({error: 'Dữ liệu xóa không hợp lệ.'}, 400);
  }
  const input = body as {kind?: unknown; id?: unknown};
  // Earlier admin versions only sent an id when deleting a wish.
  const kind: unknown = input.kind === undefined ? 'wishes' : input.kind;
  if (!isRecordKind(kind) || typeof input.id !== 'string' || !input.id.trim() || input.id.length > 128) {
    return json({error: 'Loại danh sách hoặc mã mục cần xóa không hợp lệ.'}, 400);
  }
  try {
    if (kind === 'wishes') {
      // The legacy admin token must not bypass the Google-only moderation rule.
      if (!(await getGoogleUser(req))?.isAdmin) return json({error: 'Bạn không có quyền sửa hoặc xóa lời chúc này.', code: 'FORBIDDEN'}, 403);
    } else if (!authorized(req)) return json({error: 'Mã quản trị không đúng.'}, 401);
    const db = getDb();
    const deleted = kind === 'responses'
      ? await db.delete(responses).where(eq(responses.id, input.id)).returning({id: responses.id})
      : await db.delete(wishes).where(eq(wishes.id, input.id)).returning({id: wishes.id});
    if (!deleted.length) return json({error: 'Mục này không còn trong danh sách. Hãy tải lại sổ tay.'}, 404);
    return json({ok: true});
  } catch {
    return json({error: 'Chưa xóa được mục này. Bạn thử lại nhé.'}, 503);
  }
}
