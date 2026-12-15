import {getGoogleClientId, getGoogleUser, googleCookie, googlePrivateHeaders, readGoogleCookie} from '../../../../lib/google-auth';
import {verifyGoogleIdToken} from '../../../../lib/google-token';
import {externalGoogleNonce, isExternalFrontend, trustedMutationOrigin} from '../../../../lib/api-request';

function json(body: unknown, status = 200, cookies: string[] = []) {
  const headers = new Headers(googlePrivateHeaders);
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return Response.json(body, {status, headers});
}
function newNonce() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function GET(req: Request) {
  const clientId = getGoogleClientId();
  if (!clientId) return json({configured: false, clientId: null, nonce: null, user: null});
  if (isExternalFrontend(req)) {
    const nonce = await externalGoogleNonce(req);
    if (!nonce) return json({error: 'Thiếu mã trình duyệt để đăng nhập.'}, 400);
    return json({configured: true, clientId, nonce, user: await getGoogleUser(req)});
  }
  const oldNonce = readGoogleCookie(req, 'nonce');
  const nonce = oldNonce && /^[a-f0-9]{64}$/.test(oldNonce) ? oldNonce : newNonce();
  const user = await getGoogleUser(req);
  // Reuse an unexpired cookie so a session refresh never breaks an open popup.
  return json({configured: true, clientId, nonce, user}, 200, nonce === oldNonce ? [] : [googleCookie(req, 'nonce', nonce, 600)]);
}

export async function POST(req: Request) {
  if (!trustedMutationOrigin(req)) return json({error: 'Yêu cầu đăng nhập không hợp lệ.'}, 403);
  const clientId = getGoogleClientId();
  if (!clientId) return json({error: 'Đăng nhập Google chưa được cấu hình.'}, 503);
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json({error: 'Yêu cầu đăng nhập không hợp lệ.'}, 400);
  const external = isExternalFrontend(req);
  const nonce = external ? await externalGoogleNonce(req) : readGoogleCookie(req, 'nonce');
  if (!nonce || !/^[a-f0-9]{64}$/.test(nonce)) return json({error: 'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.'}, 401);
  try {
    if (Number(req.headers.get('content-length') || 0) > 8192) return json({error: 'Yêu cầu đăng nhập không hợp lệ.'}, 400);
    const text = await req.text();
    if (text.length > 8192) return json({error: 'Yêu cầu đăng nhập không hợp lệ.'}, 400);
    const body: unknown = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body) || typeof (body as {credential?: unknown}).credential !== 'string') return json({error: 'Yêu cầu đăng nhập không hợp lệ.'}, 400);
    const credential = (body as {credential: string}).credential;
    const {id, email, isAdmin, expiresAt} = await verifyGoogleIdToken(credential, {clientId, nonce});
    if (external) return json({ok: true, user: {id, email, isAdmin}, expiresAt});
    return json({ok: true, user: {id, email, isAdmin}}, 200, [
      googleCookie(req, 'session', credential, expiresAt - Math.floor(Date.now() / 1000)),
      googleCookie(req, 'nonce', '', 0),
    ]);
  } catch {return json({error: 'Không xác minh được tài khoản Google. Vui lòng đăng nhập lại.'}, 401);}
}

export async function DELETE(req: Request) {
  if (!trustedMutationOrigin(req)) return json({error: 'Yêu cầu đăng xuất không hợp lệ.'}, 403);
  if (isExternalFrontend(req)) return json({ok: true});
  return json({ok: true}, 200, [googleCookie(req, 'session', '', 0), googleCookie(req, 'nonce', '', 0)]);
}
