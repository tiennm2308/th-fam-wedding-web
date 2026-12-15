// Integration checks against the hardcoded LOCAL preview only.
// Every mutation targets records created by this run; their owners clean up afterward.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const origin = 'http://127.0.0.1:5173';
const run = crypto.randomUUID().replaceAll('-', '').slice(0, 16);
const prefix = `QA WISH PERMISSIONS ${run}`;
const envFile = new URL('../../.dev.vars', import.meta.url);
const secretLine = fs.existsSync(envFile)
  ? fs.readFileSync(envFile, 'utf8').match(/^\s*ADMIN_TOKEN\s*=\s*(.+)\s*$/m)?.[1]?.trim()
  : undefined;
const adminToken = secretLine?.replace(/^(["'])(.*)\1$/, '$2');

class Visitor {
  cookies = new Map();
  setCookies = [];
  async request(path, {method = 'GET', body, source = origin, headers = {}} = {}) {
    const url = new URL(path, origin);
    assert.equal(url.origin, origin, 'Never send test requests to production or another origin.');
    const response = await fetch(url, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
      headers: {
        ...(this.cookies.size ? {Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; ')} : {}),
        ...(method !== 'GET' ? {Origin: source, 'Content-Type': 'application/json'} : {}),
        ...headers,
      },
      ...(body === undefined ? {} : {body: JSON.stringify(body)}),
    });
    this.setCookies = response.headers.getSetCookie();
    for (const value of this.setCookies) {
      const pair = value.split(';', 1)[0];
      const index = pair.indexOf('=');
      if (index < 1) continue;
      const key = pair.slice(0, index), cookie = pair.slice(index + 1);
      if (/max-age=0(?:;|$)/i.test(value) || !cookie) this.cookies.delete(key);
      else this.cookies.set(key, cookie);
    }
    return response;
  }
  async list() {
    const response = await this.request('/api/wishes');
    assert.equal(response.status, 200, 'Guestbook must load.');
    assert.match(response.headers.get('cache-control') || '', /no-store/i);
    const rows = await response.json();
    assert.ok(Array.isArray(rows));
    for (const row of rows) {
      assert.equal(typeof row.isOwner, 'boolean');
      assert.equal(typeof row.canManage, 'boolean');
      assert.ok(Object.keys(row).every(key => ['id', 'name', 'message', 'createdAt', 'updatedAt', 'isOwner', 'canManage'].includes(key)), 'Guestbook must expose only public fields and viewer permissions.');
    }
    return rows;
  }
}

const visitorA = new Visitor(), visitorB = new Visitor(), anonymous = new Visitor();
const created = [];
let failure;

async function create(visitor, label) {
  const name = `${prefix} ${label}`;
  const response = await visitor.request('/api/wishes', {
    method: 'POST',
    body: {
      name, message: `Dữ liệu thử ${run}; chúc hai bạn luôn lắng nghe và cùng trưởng thành.`,
      // These untrusted fields must not grant admin or choose an existing row ID.
      email: 'tiennm2308@gmail.com', isAdmin: true, ownerId: 'admin', id: 'client-selected-id',
    },
  });
  assert.equal(response.status, 201, 'Anonymous visitor must be able to post a wish.');
  const result = await response.json();
  if (typeof result.id === 'string') created.push({visitor, id: result.id, name});
  assert.equal(result.ok, true);
  assert.equal(typeof result.id, 'string', 'New wish must identify its server-created record.');
  assert.notEqual(result.id, 'client-selected-id');
  assert.ok(visitor.setCookies.some(cookie => /^wedding_wish_owner=/.test(cookie) && /HttpOnly/i.test(cookie) && /SameSite=Lax/i.test(cookie) && /Path=\//i.test(cookie)), 'Anonymous ownership must be stored in an HttpOnly same-site cookie.');
  return result.id;
}

async function unchanged(id, name, message) {
  const row = (await anonymous.list()).find(item => item.id === id);
  assert.ok(row, 'Rejected request must preserve the target wish.');
  assert.equal(row.name, name);
  assert.equal(row.message, message);
}

try {
  const idA = await create(visitorA, 'A');
  const idB = await create(visitorB, 'B');
  const beforeA = (await visitorA.list()).find(row => row.id === idA);
  assert.ok(beforeA?.isOwner && beforeA?.canManage, 'Creator A must own A.');
  assert.ok((await visitorB.list()).some(row => row.id === idB && row.isOwner && row.canManage), 'Creator B must own B.');
  assert.ok((await visitorA.list()).some(row => row.id === idB && !row.isOwner && !row.canManage), 'A must not own B.');
  assert.ok((await visitorB.list()).some(row => row.id === idA && !row.isOwner && !row.canManage), 'B must not own A.');
  assert.ok((await anonymous.list()).some(row => row.id === idA && !row.isOwner && !row.canManage), 'An unrelated browser must not inherit ownership.');

  for (const visitor of [visitorB, anonymous]) {
    for (const method of ['PATCH', 'DELETE']) {
      const response = await visitor.request('/api/wishes', {
        method,
        body: {id: idA, name: `${prefix} forged`, message: 'Unauthorized replacement', email: 'tiennm2308@gmail.com', isAdmin: true, isOwner: true, canManage: true, ownerId: idA},
        headers: {'oai-authenticated-user-email': 'tiennm2308@gmail.com', 'oai-authenticated-user-id': 'forged'},
      });
      assert.equal(response.status, 403, 'A non-owner cannot change another wish by spoofing identity fields or headers.');
      assert.equal((await response.json()).code, 'FORBIDDEN');
    }
  }
  await unchanged(idA, beforeA.name, beforeA.message);

  if (adminToken) {
    const headers = {Authorization: `Bearer ${adminToken}`};
    assert.equal((await visitorB.request('/api/wishes', {method: 'PATCH', headers, body: {id: idA, name: `${prefix} bypass`, message: 'The old token must not grant Google-admin rights.'}})).status, 403);
    assert.equal((await visitorB.request('/api/admin', {method: 'DELETE', headers, body: {kind: 'wishes', id: idA}})).status, 403, 'Legacy admin-token endpoint must not bypass the Google admin requirement for wishes.');
    await unchanged(idA, beforeA.name, beforeA.message);
  }

  for (const method of ['PATCH', 'DELETE']) {
    assert.equal((await visitorA.request('/api/wishes', {method, source: 'https://example.invalid', body: {id: idA, name: `${prefix} CSRF`, message: 'Cross-origin mutation must be denied.'}})).status, 403, 'Even the owner must pass the same-origin mutation check.');
  }
  await unchanged(idA, beforeA.name, beforeA.message);

  assert.equal((await visitorA.request('/api/wishes', {method: 'PATCH', body: {id: idA, name: '', message: 'Valid message but empty name.'}})).status, 400);
  assert.equal((await visitorA.request('/api/wishes', {method: 'PATCH', body: {id: idA, name: `${prefix} A`, message: 'a'.repeat(1001)}})).status, 400);
  const editedName = `${prefix} A đã sửa`;
  const editedMessage = `Chúc Tiến & Hân cùng đi, cùng lớn lên.\nBản sửa ${run} có "dấu nháy" và tiếng Việt.`;
  const edited = await visitorA.request('/api/wishes', {method: 'PATCH', body: {id: idA, name: editedName, message: editedMessage}});
  assert.equal(edited.status, 200, 'The true owner can edit their own wish.');
  assert.equal((await edited.json()).ok, true);
  await unchanged(idA, editedName, editedMessage);
  const afterEdit = (await visitorA.list()).find(row => row.id === idA);
  assert.equal(afterEdit.createdAt, beforeA.createdAt, 'Editing must preserve original submission time.');
  assert.ok(afterEdit.isOwner && afterEdit.canManage, 'Editing a name must not change ownership.');
  assert.ok((await visitorB.list()).some(row => row.id === idB), 'Editing A must preserve B.');

  const deleted = await visitorA.request('/api/wishes', {method: 'DELETE', body: {id: idA}});
  assert.equal(deleted.status, 200, 'The true owner can delete their own wish.');
  assert.ok(!(await anonymous.list()).some(row => row.id === idA), 'Deleted wish must disappear from the public guestbook.');
  assert.ok((await visitorB.list()).some(row => row.id === idB && row.isOwner), 'Deleting A must preserve B and its ownership.');

  const auth = await anonymous.request('/api/auth/google');
  assert.equal(auth.status, 200, 'Google login availability should be readable without signing in.');
  const state = await auth.json();
  assert.equal(typeof state.configured, 'boolean');
  assert.equal(state.user, null);
  assert.equal((await anonymous.request('/api/auth/google', {method: 'POST', source: 'https://example.invalid', body: {credential: 'fake.token.value'}})).status, 403, 'Google login must reject cross-origin token submissions.');
  const fakeLogin = await anonymous.request('/api/auth/google', {method: 'POST', body: {credential: 'fake.token.value', email: 'tiennm2308@gmail.com', isAdmin: true}});
  assert.ok([400, 401, 503].includes(fakeLogin.status), 'Invalid Google credential must never establish identity.');
  assert.equal((await (await anonymous.request('/api/auth/google')).json()).user, null, 'Forged login must leave the visitor anonymous.');
} catch (error) {
  failure = error;
} finally {
  // Only the IDs returned by this run are ever cleanup targets; no admin deletion is used.
  for (const {visitor, id} of created) {
    try {
      const response = await visitor.request('/api/wishes', {method: 'DELETE', body: {id}});
      assert.ok([200, 404].includes(response.status), 'Synthetic owner cleanup must succeed.');
      assert.ok(!(await visitor.list()).some(row => row.id === id));
    } catch {
      failure ||= new Error('Synthetic wish cleanup could not complete. No unrelated records were touched.');
    }
  }
}
if (failure) throw failure;
console.log('PASS: anonymous ownership, owner edit/delete, cross-visitor denial, spoofed identity/token denial, origin checks, validation, no private-data leakage, invalid Google login rejection and isolated cleanup.');
