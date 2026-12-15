// Integration check for the built Worker on LOOPBACK ONLY. Never production.
// Creates one synthetic wish and one RSVP; both are removed in finally.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const port = process.env.WEDDING_TEST_PORT || '5174';
assert.match(port, /^\d{2,5}$/);
assert.ok(Number(port) > 0 && Number(port) <= 65535);
const backend = `http://127.0.0.1:${port}`;
const pages = 'https://tiennm2308.github.io';
const owner = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex');
const other = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex');
const fixture = `QA PAGES LOCAL ${crypto.randomUUID()}`;
const vars = fs.readFileSync(new URL('../../.dev.vars', import.meta.url), 'utf8');
const adminToken = vars.match(/^\s*ADMIN_TOKEN\s*=\s*(.+)\s*$/m)?.[1]?.trim().replace(/^(["'])(.*)\1$/, '$2');
assert.ok(adminToken, 'Local admin credential is required for test cleanup; its value is never printed.');
async function request(path, {method = 'GET', body, origin = pages, headers = {}} = {}) {
  const url = new URL(path, backend);
  assert.equal(url.origin, backend, 'Test requests cannot leave the hardcoded loopback origin.');
  return fetch(url, {method, redirect: 'error', signal: AbortSignal.timeout(15000), headers: {
    ...(origin === null ? {} : {Origin: origin}),
    'X-Wedding-Owner': owner,
    ...(body === undefined ? {} : {'Content-Type': 'application/json'}),
    ...headers,
  }, ...(body === undefined ? {} : {body: JSON.stringify(body)})});
}
function cors(response) {
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), pages);
  assert.equal(response.headers.get('Access-Control-Allow-Credentials'), null);
  assert.match(response.headers.get('Cache-Control') || '', /no-store/);
}
let wishId;
try {
  let response = await request('/api/wishes', {method: 'OPTIONS', headers: {'Access-Control-Request-Method': 'PATCH', 'Access-Control-Request-Headers': 'Content-Type, X-Wedding-Owner, Authorization'}});
  assert.equal(response.status, 204); cors(response);
  response = await request('/api/locale'); assert.equal(response.status, 200); cors(response);
  response = await request('/api/auth/google'); assert.equal(response.status, 200); cors(response);
  const auth = await response.json(); assert.equal(typeof auth.configured, 'boolean');
  if (!auth.configured) assert.equal(auth.clientId, null);
  for (const origin of ['https://evil.invalid', 'https://tiennm2308.github.io.evil.invalid', 'null', null]) {
    response = await request('/api/wishes', {method: 'POST', origin, body: {name: fixture, message: 'This write must be denied.'}});
    assert.equal(response.status, 403);
  }
  response = await request('/api/wishes', {method: 'POST', body: {name: fixture, message: 'A synthetic Pages greeting for local testing.'}});
  assert.equal(response.status, 201); cors(response); assert.equal(response.headers.get('Set-Cookie'), null);
  wishId = (await response.json()).id;
  const wishes = await (await request('/api/wishes')).json();
  assert.equal(wishes.find(row => row.id === wishId)?.isOwner, true);
  assert.ok(wishes.every(row => !('ownerHash' in row) && !('googleId' in row)));
  response = await request('/api/wishes', {method: 'PATCH', body: {id: wishId, name: fixture, message: 'Edited by the same Pages browser.'}});
  assert.equal(response.status, 200); cors(response);
  response = await request('/api/wishes', {method: 'DELETE', headers: {'X-Wedding-Owner': other}, body: {id: wishId}});
  assert.equal(response.status, 403); cors(response);
  response = await request('/api/rsvp', {method: 'POST', body: {name: fixture, contact: 'fixture@example.invalid', attendance: 'yes', guests: 1, note: 'Synthetic local-only test.'}});
  assert.equal(response.status, 201); cors(response);
  response = await request('/api/admin?kind=responses', {headers: {Authorization: `Bearer ${adminToken}`}});
  assert.equal(response.status, 200); cors(response);
  assert.ok((await response.json()).some(row => row.name === fixture));
} finally {
  if (wishId) {
    const response = await request('/api/wishes', {method: 'DELETE', body: {id: wishId}});
    assert.ok([200, 404].includes(response.status), 'Synthetic wish cleanup must succeed.');
  }
  const listing = await request('/api/admin?kind=responses', {headers: {Authorization: `Bearer ${adminToken}`}});
  if (listing.ok) for (const row of await listing.json()) {
    if (row.name !== fixture) continue;
    const response = await request('/api/admin', {method: 'DELETE', headers: {Authorization: `Bearer ${adminToken}`}, body: {kind: 'responses', id: row.id}});
    assert.ok([200, 404].includes(response.status), 'Synthetic RSVP cleanup must succeed.');
  }
}
console.log('PASS: built Worker Pages CORS/preflight, locale/auth, RSVP, owner edit/delete, denied origins and guest isolation; synthetic records cleaned.');
