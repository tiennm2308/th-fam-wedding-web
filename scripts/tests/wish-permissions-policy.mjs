// Route-level authorization tests with an isolated in-memory D1 double.
// getGoogleUser is stubbed only in this test loader. No test identity path exists in the app.
// The separate google test verifies the cryptographic trust boundary for that helper.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const requestSource = fs.readFileSync(new URL('../../lib/api-request.ts', import.meta.url), 'utf8');
const requestJs = ts.transpileModule(requestSource, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
const requestPolicy = await import('data:text/javascript;base64,' + Buffer.from(requestJs).toString('base64'));

const origin = 'https://wedding.example.invalid';
const rows = new Map(), owners = new Map();
const wishes = {id: 'wishes.id', name: 'wishes.name', message: 'wishes.message', createdAt: 'wishes.createdAt'};
const wishOwnership = {wishId: 'owners.wishId', ownerHash: 'owners.ownerHash', googleId: 'owners.googleId'};
const schema = {wishes, wishOwnership, responses: {id: 'responses.id'}};
let identity = null;
function raw(row) {
  const ownership = owners.get(row.id) || {};
  return {...Object.fromEntries(Object.entries(row).map(([key, value]) => ['wishes.' + key, value])), 'owners.ownerHash': ownership.ownerHash ?? null, 'owners.googleId': ownership.googleId ?? null};
}
const db = {
  select(fields) {
    let condition;
    const query = {
      from() {return query;}, leftJoin() {return query;}, orderBy() {return query;},
      where(value) {condition = value; return query;},
      async limit(count) {
        return [...rows.values()].filter(row => !condition || raw(row)[condition.column] === condition.value).slice(0, count).map(row => Object.fromEntries(Object.entries(fields).map(([key, column]) => [key, raw(row)[column]])));
      },
    };
    return query;
  },
  insert(table) {return {values(value) {return () => (table === wishes ? rows : owners).set(value.id ?? value.wishId, structuredClone(value));}};},
  async batch(operations) {for (const operation of operations) operation();},
  update(table) {
    assert.equal(table, wishes);
    return {set(content) {return {where(condition) {return {async returning() {
      const row = rows.get(condition.value); if (!row) return [];
      const next = {...row, ...content}; rows.set(row.id, next); return [structuredClone(next)];
    }}}}}};
  },
  delete(table) {
    assert.equal(table, wishes);
    return {where(condition) {return {async returning() {
      const existed = rows.delete(condition.value); owners.delete(condition.value);
      return existed ? [{id: condition.value}] : [];
    }}}};
  },
};
function loadRoute(path) {
  const text = fs.readFileSync(new URL(path, import.meta.url), 'utf8');
  const js = ts.transpileModule(text, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  const module = {exports: {}};
  const dependencies = {
    'drizzle-orm': {eq: (column, value) => ({column, value}), desc: value => value},
    '../../../db': {getDb: () => db},
    '../../../db/schema': schema,
    '../../../lib/google-auth': {getGoogleUser: async () => identity},
    '../../../lib/api-request': requestPolicy,
    'cloudflare:workers': {env: {ADMIN_TOKEN: 'test-only-old-token'}},
    '../../../lib/admin-records': {isRecordKind: value => ['wishes', 'responses'].includes(value), recordsCsv: () => {throw new Error('Unexpected CSV path');}},
  };
  new Function('module', 'exports', 'require', js)(module, module.exports, name => {
    assert.ok(name in dependencies, `Unexpected route dependency: ${name}`);
    return dependencies[name];
  });
  return module.exports;
}
const api = loadRoute('../../app/api/wishes/route.ts');
const adminApi = loadRoute('../../app/api/admin/route.ts');
function request(method, body, extra = {}) {
  return new Request(origin + '/api/wishes', {method, headers: {Origin: origin, 'Content-Type': 'application/json', ...extra}, ...(body ? {body: JSON.stringify(body)} : {})});
}
function seed(id, owner) {
  rows.set(id, {id, name: 'Fixture ' + id, message: 'A sample greeting for isolated tests.', createdAt: '2026-01-01T00:00:00.000Z'});
  if (owner) owners.set(id, {wishId: id, ...owner});
}
const changes = {name: 'Edited fixture', message: 'Only an authorized visitor may edit this greeting.'};
seed('legacy');
seed('account-A', {ownerHash: null, googleId: 'google-A'});
seed('account-B', {ownerHash: null, googleId: 'google-B'});
const originalLegacy = structuredClone(rows.get('legacy'));

identity = null;
assert.equal((await api.PATCH(request('PATCH', {id: 'legacy', ...changes, email: 'tiennm2308@gmail.com', isAdmin: true}))).status, 403);
assert.equal((await api.DELETE(request('DELETE', {id: 'legacy'}))).status, 403, 'Ownerless historical wishes cannot be claimed by an anonymous visitor.');
identity = {id: 'google-A', email: 'guest-a@gmail.com', isAdmin: false};
assert.equal((await api.PATCH(request('PATCH', {id: 'legacy', ...changes}))).status, 403, 'A normal Google account cannot claim a historical wish.');
assert.equal((await api.PATCH(request('PATCH', {id: 'account-A', ...changes}))).status, 200, 'Stable Google subject owns the account-bound wish.');
assert.equal((await api.DELETE(request('DELETE', {id: 'account-B'}))).status, 403, 'A signed-in guest cannot delete another account\'s wish.');
assert.deepEqual(rows.get('legacy'), originalLegacy);
let visible = await (await api.GET(request('GET'))).json();
assert.ok(visible.find(row => row.id === 'account-A').canManage);
assert.equal(visible.find(row => row.id === 'account-B').canManage, false);
assert.equal(visible.find(row => row.id === 'legacy').canManage, false);
assert.ok(visible.every(row => !('googleId' in row) && !('ownerHash' in row)), 'Private owner references cannot leak from public GET.');

// Account posts must bind the verified subject, ignoring an existing anonymous cookie.
const cookie = '__Host-wedding_wish_owner=' + 'a'.repeat(64);
const posted = await api.POST(request('POST', {name: 'Account post', message: 'Created while signed in with Google.'}, {Cookie: cookie}));
assert.equal(posted.status, 201);
const postedId = (await posted.json()).id;
assert.equal(owners.get(postedId).googleId, 'google-A');
assert.equal(owners.get(postedId).ownerHash, null);
identity = null;
assert.equal((await api.PATCH(request('PATCH', {id: postedId, ...changes}, {Cookie: cookie}))).status, 403, 'Signing out must not leave anonymous ownership of an account-bound post.');
identity = {id: 'google-B', email: 'guest-b@gmail.com', isAdmin: false};
assert.equal((await api.DELETE(request('DELETE', {id: postedId}, {Cookie: cookie}))).status, 403, 'Another account on the same browser cannot delete the signed-in author\'s post.');
assert.equal((await adminApi.DELETE(request('DELETE', {kind: 'wishes', id: 'legacy'}, {Authorization: 'Bearer test-only-old-token'}))).status, 403, 'Legacy admin token is insufficient even for a signed-in non-admin.');

identity = {id: 'verified-google-admin', email: 'tiennm2308@gmail.com', isAdmin: true};
visible = await (await api.GET(request('GET'))).json();
assert.ok(visible.every(row => row.canManage), 'Verified admin can manage all wishes.');
assert.equal(visible.find(row => row.id === 'legacy').isOwner, false, 'Moderator permission does not fabricate ownership.');
assert.equal((await api.PATCH(request('PATCH', {id: 'legacy', ...changes}))).status, 200, 'Verified admin can edit a historical wish.');
assert.equal((await api.PATCH(request('PATCH', {id: 'account-B', ...changes}))).status, 200, 'Verified admin can edit another author\'s wish.');
assert.equal((await api.DELETE(request('DELETE', {id: 'account-B'}))).status, 200, 'Verified admin can delete another author\'s wish.');
assert.equal((await adminApi.DELETE(request('DELETE', {kind: 'wishes', id: 'legacy'}))).status, 200, 'Legacy moderation route accepts verified Google admin without requiring the unrelated old token.');
assert.ok(rows.has('account-A') && rows.has(postedId), 'Moderation changes only the selected records.');
assert.equal((await api.DELETE(request('DELETE', {id: 'missing'}))).status, 404);
// Pages capabilities replace third-party cookies, without changing existing owners.
identity = null;
const pages = requestPolicy.WEDDING_FRONTEND_ORIGIN;
const capability = 'b'.repeat(64), otherCapability = 'c'.repeat(64);
const external = {Origin: pages, 'X-Wedding-Owner': capability, Cookie: cookie};
const externalPost = await api.POST(request('POST', {name: 'Pages author', message: 'A browser-owned greeting from Pages.', email: 'tiennm2308@gmail.com', isAdmin: true}, external));
assert.equal(externalPost.status, 201);
assert.equal(externalPost.headers.get('Set-Cookie'), null, 'Pages must never depend on a third-party owner cookie.');
const externalId = (await externalPost.json()).id;
assert.equal(owners.get(externalId).ownerHash, await requestPolicy.hashCapability(capability));
assert.notEqual(owners.get(externalId).ownerHash, capability, 'Only a digest is stored.');
assert.equal(owners.get(externalId).googleId, null, 'Body identity claims have no authority.');
assert.equal((await api.PATCH(request('PATCH', {id: externalId, ...changes}, external))).status, 200);
assert.equal((await api.DELETE(request('DELETE', {id: externalId}, {...external, 'X-Wedding-Owner': otherCapability}))).status, 403);
assert.equal((await api.DELETE(request('DELETE', {id: externalId}, {Origin: pages, Cookie: cookie}))).status, 403, 'Cross-site cookies cannot own a Pages post.');
assert.equal((await api.POST(request('POST', {name: 'Missing', message: 'Missing capability.'}, {Origin: pages}))).status, 400);
assert.equal((await api.POST(request('POST', {name: 'Invalid', message: 'Malformed capability.'}, {...external, 'X-Wedding-Owner': 'short'}))).status, 400);
assert.equal((await api.POST(request('POST', {name: 'Expired', message: 'Expired account session.'}, {...external, Authorization: 'Bearer invalid'}))).status, 401, 'Invalid explicit identity must not silently create an anonymous post.');
for (const bad of ['https://evil.invalid', 'https://tiennm2308.github.io.evil.invalid', 'null', '']) {
  assert.equal((await api.PATCH(request('PATCH', {id: externalId, ...changes}, {...external, Origin: bad}))).status, 403);
}
// The original site still reads the old HttpOnly owner cookie and can manage its posts.
const legacyPost = await api.POST(request('POST', {name: 'Original site', message: 'Old cookie ownership remains valid.'}, {Cookie: cookie}));
assert.equal(legacyPost.status, 201);
const legacyId = (await legacyPost.json()).id;
assert.equal((await api.PATCH(request('PATCH', {id: legacyId, ...changes}, {Cookie: cookie}))).status, 200);
assert.equal((await api.PATCH(request('PATCH', {id: legacyId, ...changes}, external))).status, 403, 'Pages cannot inherit a Sites cookie accidentally.');
identity = {id: 'pages-google-A', email: 'guest@gmail.com', isAdmin: false};
const accountPost = await api.POST(request('POST', {name: 'Account', message: 'Signed-in Pages account.'}, external));
const accountId = (await accountPost.json()).id;
assert.equal(owners.get(accountId).ownerHash, null);
assert.equal(owners.get(accountId).googleId, identity.id);
identity = null;
assert.equal((await api.DELETE(request('DELETE', {id: accountId}, external))).status, 403, 'Signing out cannot use the owner header to bypass Google account ownership.');
identity = {id: 'pages-google-B', email: 'another@gmail.com', isAdmin: false};
assert.equal((await api.DELETE(request('DELETE', {id: accountId}, external))).status, 403);
identity = {id: 'admin', email: 'tiennm2308@gmail.com', isAdmin: true};
assert.equal((await api.DELETE(request('DELETE', {id: accountId}, external))).status, 200);
console.log('PASS: Google subject ownership, account-switch isolation, historical-wish protection, verified admin edit/delete, legacy-token bypass prevention and public ownership privacy.');
console.log('PASS: Pages header ownership, digest storage, missing/invalid tokens, cross-site cookie isolation, exact-origin writes and original cookie compatibility.');
