import {apiRequestGate, withApiCors} from '../lib/api-request';
import * as admin from '../app/api/admin/route';
import * as googleAuth from '../app/api/auth/google/route';
import * as raffle from '../app/api/raffle/route';
import * as rsvp from '../app/api/rsvp/route';
import * as visits from '../app/api/visits/route';
import * as wishes from '../app/api/wishes/route';
import {isFilmPath, serveFilm} from './drive-film';
import {rateLimited} from './rate-limit';

type Handler = (req: Request) => Response | Promise<Response>;
const routes: Record<string, Partial<Record<string, Handler>>> = {
  '/api/admin': admin,
  '/api/auth/google': googleAuth,
  '/api/raffle': raffle,
  '/api/rsvp': rsvp,
  '/api/visits': visits,
  '/api/wishes': wishes,
};

function locale(req: Request) {
  const country = (req as Request & {cf?: {country?: string}}).cf?.country || req.headers.get('CF-IPCountry');
  return Response.json({country: typeof country === 'string' ? country : null}, {headers: {'Cache-Control': 'private, no-store', Vary: 'Accept-Language'}});
}

const worker = {
  async fetch(req: Request): Promise<Response> {
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (path === '/') return Response.json({ok: true, service: 'th-fam-wedding-api'});
    if (isFilmPath(path)) return serveFilm(req, path);
    const blocked = apiRequestGate(req);
    if (blocked) return blocked;
    if (await rateLimited(req, path)) return withApiCors(req, Response.json({error: 'Bạn thao tác hơi nhanh. Đợi một phút rồi thử lại nhé.'}, {status: 429, headers: {'Retry-After': '60'}}));
    if (path === '/api/locale') return withApiCors(req, locale(req));
    const route = routes[path];
    if (!route) return withApiCors(req, Response.json({error: 'Không tìm thấy.'}, {status: 404}));
    const handler = route[req.method];
    if (!handler) return withApiCors(req, Response.json({error: 'Phương thức không được hỗ trợ.'}, {status: 405, headers: {Allow: Object.keys(route).filter(key => /^[A-Z]+$/.test(key)).join(', ')}}));
    try {
      return withApiCors(req, await handler(req));
    } catch {
      return withApiCors(req, Response.json({error: 'Chưa thực hiện được yêu cầu. Bạn thử lại nhé.'}, {status: 500}));
    }
  },
};

export default worker;
