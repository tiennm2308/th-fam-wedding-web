import {env} from 'cloudflare:workers';
import {hashCapability, trustedMutationOrigin} from '../../../lib/api-request';
import {normalizeStats, ONLINE_WINDOW_MS, parseVisit} from '../../../lib/visits';

// GET: public totals. POST {sid, first}: a page view (first=true once per tab) or a heartbeat.
// Only a SHA-256 of the random tab id is stored, with the time it was last seen; nothing else.
type Stmt = {bind(...v: unknown[]): Stmt; first<T>(): Promise<T | null>};
type D1 = {prepare(sql: string): Stmt; batch(s: Stmt[]): Promise<unknown>};
const headers = {'Cache-Control': 'no-store'};
const json = (data: unknown, status = 200) => Response.json(data, {status, headers});
const db = () => (env as unknown as {DB: D1}).DB;

async function stats(pinged: boolean) {
  const [t, o] = await Promise.all([
    db().prepare("SELECT value FROM site_counters WHERE key = 'total'").first<{value: number}>(),
    db().prepare('SELECT COUNT(*) AS n FROM visitor_presence WHERE last_seen >= ?').bind(Date.now() - ONLINE_WINDOW_MS).first<{n: number}>(),
  ]);
  return normalizeStats(t?.value ?? 0, o?.n ?? 0, pinged);
}

export async function GET() {
  try {return json(await stats(false));} catch {return json({error: 'Chưa tải được lượt truy cập.'}, 503);}
}

export async function POST(req: Request) {
  if (!trustedMutationOrigin(req)) return json({error: 'Nguồn yêu cầu không hợp lệ.'}, 403);
  let visit: ReturnType<typeof parseVisit> = null;
  try {visit = parseVisit(await req.json());} catch {/* invalid JSON */}
  if (!visit) return json({error: 'Dữ liệu không hợp lệ.'}, 400);
  try {
    const now = Date.now();
    const sid = await hashCapability(`wedding-visit-v1\n${visit.sid}`);
    const d = db();
    const steps: Stmt[] = [
      d.prepare('INSERT INTO visitor_presence (sid, last_seen) VALUES (?, ?) ON CONFLICT(sid) DO UPDATE SET last_seen = excluded.last_seen').bind(sid, now),
      d.prepare('DELETE FROM visitor_presence WHERE last_seen < ?').bind(now - 10 * ONLINE_WINDOW_MS),
    ];
    if (visit.first) steps.push(d.prepare("INSERT INTO site_counters (key, value) VALUES ('total', 1) ON CONFLICT(key) DO UPDATE SET value = value + 1"));
    await d.batch(steps);
    return json(await stats(true));
  } catch {return json({error: 'Chưa ghi được lượt truy cập.'}, 503);}
}
