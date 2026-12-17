import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const ADMIN_EMAIL = process.env.WEDDING_ADMIN_EMAIL?.trim().toLowerCase();
if (!ADMIN_EMAIL) { console.error('Set WEDDING_ADMIN_EMAIL to the admin Google email to run this test.'); process.exit(2); }
function load(path, dependencies = {}) {
  const source = fs.readFileSync(new URL(path, import.meta.url), 'utf8');
  const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  const module = {exports: {}};
  new Function('module', 'exports', 'require', js)(module, module.exports, name => {
    assert.ok(name in dependencies, `Unexpected dependency ${name}`);
    return dependencies[name];
  });
  return module.exports;
}
const policy = load('../../lib/api-request.ts');
const origin = policy.WEDDING_FRONTEND_ORIGIN;
const backend = 'https://wedding.example.invalid';
const owner = 'a'.repeat(64), ownerB = 'b'.repeat(64);
const req = (path = '/api/wishes', method = 'GET', headers = {}, body) => new Request(backend + path, {method, headers: {Origin: origin, ...headers}, ...(body ? {body: JSON.stringify(body)} : {})});
for (const [path, method] of [['/api/wishes', 'PATCH'], ['/api/wishes', 'DELETE'], ['/api/rsvp', 'POST'], ['/api/auth/google', 'POST'], ['/api/admin', 'GET'], ['/api/raffle', 'POST'], ['/api/locale', 'GET']]) {
  const response = policy.apiRequestGate(req(path, 'OPTIONS', {'Access-Control-Request-Method': method, 'Access-Control-Request-Headers': 'Content-Type, Authorization, X-Wedding-Owner'}));
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.equal(response.headers.get('Access-Control-Allow-Credentials'), null);
}
for (const bad of ['https://evil.invalid', 'https://tiennm2308.github.io.evil.invalid', 'http://tiennm2308.github.io', 'https://tiennm2308.github.io:443', 'null', '']) {
  const response = policy.apiRequestGate(req('/api/wishes', 'PATCH', {Origin: bad}));
  assert.equal(response.status, 403, bad);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
}
assert.equal(policy.apiRequestGate(new Request(backend + '/api/wishes', {method: 'POST'})).status, 403);
assert.equal(policy.apiRequestGate(req('/api/wishes', 'OPTIONS', {'Access-Control-Request-Method': 'PUT'})).status, 403);
assert.equal(policy.apiRequestGate(req('/api/wishes', 'OPTIONS', {'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'X-Admin-Email'})).status, 403);
assert.equal(policy.apiRequestGate(req('/api/wishes', 'POST', {Origin: backend})), null);
for (const status of [200, 400, 401, 403, 404, 503]) {
  const response = policy.withApiCors(req(), Response.json({status}, {status}));
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.match(response.headers.get('Cache-Control'), /private, no-store/);
  assert.match(response.headers.get('Vary'), /Origin/);
  assert.match(response.headers.get('Vary'), /X-Wedding-Owner/);
}
assert.equal(policy.readOwnerHeader(req('/api/wishes', 'GET', {'X-Wedding-Owner': owner})), owner);
for (const bad of ['a'.repeat(63), 'a'.repeat(65), 'A'.repeat(64), owner + ',' + ownerB]) assert.equal(policy.readOwnerHeader(req('/api/wishes', 'GET', {'X-Wedding-Owner': bad})), null);
const externalHeaders = {'X-Wedding-Owner': owner};
const nonce = await policy.externalGoogleNonce(req('/api/auth/google', 'GET', externalHeaders));
assert.match(nonce, /^[a-f0-9]{64}$/);
assert.notEqual(nonce, await policy.externalGoogleNonce(req('/api/auth/google', 'GET', {'X-Wedding-Owner': ownerB})));

const verifier = load('../../lib/google-token.ts');
const clientId = 'fixture-client.apps.googleusercontent.com';
const env = {GOOGLE_CLIENT_ID: clientId};
const keypair = await crypto.subtle.generateKey({name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'}, true, ['sign', 'verify']);
const publicKey = {...await crypto.subtle.exportKey('jwk', keypair.publicKey), kid: 'fixture', use: 'sig', alg: 'RS256'};
const originalFetch = globalThis.fetch;
globalThis.fetch = async url => {
  assert.equal(url, 'https://www.googleapis.com/oauth2/v3/certs');
  return Response.json({keys: [publicKey]}, {headers: {'Cache-Control': 'max-age=3600'}});
};
try {
  const auth = load('../../lib/google-auth.ts', {'cloudflare:workers': {env}, './google-token': verifier, './api-request': policy});
  const route = load('../../app/api/auth/google/route.ts', {'../../../../lib/google-auth': auth, '../../../../lib/google-token': verifier, '../../../../lib/api-request': policy});
  const now = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  async function signed(changes = {}) {
    const input = encode({alg: 'RS256', typ: 'JWT', kid: 'fixture'}) + '.' + encode({iss: 'https://accounts.google.com', aud: clientId, sub: 'fixture-user', email: ADMIN_EMAIL, email_verified: true, iat: now - 30, exp: now + 3600, nonce, ...changes});
    return input + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keypair.privateKey, new TextEncoder().encode(input))).toString('base64url');
  }
  const credential = await signed();
  let response = await route.GET(req('/api/auth/google', 'GET', externalHeaders));
  const configured = await response.json();
  assert.equal(configured.configured, true); assert.equal(configured.nonce, nonce); assert.equal(configured.user, null);
  assert.equal(response.headers.get('Set-Cookie'), null);
  response = await route.POST(req('/api/auth/google', 'POST', {...externalHeaders, 'Content-Type': 'application/json'}, {credential, email: 'ignored'}));
  assert.equal(response.status, 200); assert.equal(response.headers.get('Set-Cookie'), null);
  const login = await response.json(); assert.equal(login.user.isAdmin, true); assert.equal(login.expiresAt, now + 3600);
  const authenticated = {...externalHeaders, Authorization: `Bearer ${credential}`};
  assert.equal((await auth.getGoogleUser(req('/api/wishes', 'GET', authenticated))).isAdmin, true);
  assert.equal(await auth.getGoogleUser(req('/api/wishes', 'GET', {...authenticated, 'X-Wedding-Owner': ownerB})), null, 'Nonce binding is revalidated on every request.');
  assert.equal(await auth.getGoogleUser(req('/api/wishes', 'GET', {Authorization: `Bearer ${credential}`})), null);
  assert.equal(await auth.getGoogleUser(req('/api/wishes', 'GET', {...externalHeaders, Cookie: `__Host-wedding_google_session=${credential}`})), null, 'Cross-site cookie cannot authenticate.');
  for (const changes of [{nonce: 'wrong'}, {aud: 'another-client'}, {iss: 'https://evil.invalid'}, {exp: now - 1}, {email_verified: false}]) {
    const invalid = await signed(changes);
    assert.equal(await auth.getGoogleUser(req('/api/wishes', 'GET', {...externalHeaders, Authorization: `Bearer ${invalid}`})), null);
    assert.equal((await route.POST(req('/api/auth/google', 'POST', {...externalHeaders, 'Content-Type': 'application/json'}, {credential: invalid}))).status, 401);
  }
  const tampered = credential.slice(0, -5) + 'AAAAA';
  assert.equal(await auth.getGoogleUser(req('/api/wishes', 'GET', {...externalHeaders, Authorization: `Bearer ${tampered}`})), null);
  const guestToken = await signed({email: 'another@gmail.com'});
  assert.equal((await auth.getGoogleUser(req('/api/wishes', 'GET', {...externalHeaders, Authorization: `Bearer ${guestToken}`}))).isAdmin, false);
  const sameOriginHeaders = {Origin: backend, Cookie: `__Host-wedding_google_nonce=${nonce}`, 'Content-Type': 'application/json'};
  response = await route.POST(req('/api/auth/google', 'POST', sameOriginHeaders, {credential}));
  assert.equal(response.status, 200); assert.match(response.headers.get('Set-Cookie'), /__Host-wedding_google_session/);
  assert.equal((await auth.getGoogleUser(req('/api/wishes', 'GET', {Origin: backend, Cookie: `__Host-wedding_google_session=${credential}`}))).isAdmin, true);
  response = await route.DELETE(req('/api/auth/google', 'DELETE', externalHeaders));
  assert.equal(response.status, 200); assert.equal(response.headers.get('Set-Cookie'), null);
  // A malformed client ID disables Google sign-in instead of falling back to the default one.
  env.GOOGLE_CLIENT_ID = 'not a google client id';
  assert.deepEqual(await (await route.GET(req('/api/auth/google'))).json(), {configured: false, clientId: null, nonce: null, user: null});
  delete env.GOOGLE_CLIENT_ID;
} finally {globalThis.fetch = originalFetch;}
console.log('PASS: exact CORS/preflight allowlist, private error responses, owner capability validation, cross-site Google signature/claims/nonce checks, and original cookie compatibility.');
