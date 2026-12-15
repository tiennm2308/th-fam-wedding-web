import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createApiClient} from '../../lib/client-api.ts';

const origin = 'https://tiennm2308.github.io';
const apiBaseUrl = 'https://tien-han-wedding-new-start.tamerowan2.chatgpt.site';
const storage = () => {
  const values = new Map();
  return {getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key)};
};
const browser = {location: {origin}, localStorage: storage(), sessionStorage: storage(), crypto: webcrypto};
let now = 1_800_000_000_000;
const calls = [];
let status = 200;
const options = {apiBaseUrl, siteBasePath: '/th-fam-wedding-web/', browser: () => browser, now: () => now, fetchImpl: async (url, init) => {
  calls.push({url, init});
  return Response.json({ok: status === 200}, {status});
}};
const client = createApiClient(options);
assert.equal(client.sitePath('/content/wedding.json'), '/th-fam-wedding-web/content/wedding.json');
assert.equal(client.sitePath('/#wishes'), '/th-fam-wedding-web/#wishes');
assert.equal(client.sitePath('/admin/'), '/th-fam-wedding-web/admin/');
assert.equal(client.isCrossOriginApi(), true);
await client.apiFetch('/api/wishes');
const owner = calls.at(-1).init.headers.get('X-Wedding-Owner');
assert.match(owner, /^[a-f0-9]{64}$/);
assert.equal(calls.at(-1).url, apiBaseUrl + '/api/wishes');
assert.equal(calls.at(-1).init.credentials, 'omit');
assert.equal(calls.at(-1).init.headers.has('Authorization'), false);
await client.apiFetch('/api/auth/google');
assert.equal(calls.at(-1).init.headers.get('X-Wedding-Owner'), owner);
assert.equal(browser.localStorage.getItem('tien-han-wedding-owner-v1'), owner);

client.rememberGoogleSession('verified.google.token', now / 1000 + 3600);
await client.apiFetch('/api/wishes', {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: '{}', credentials: 'include'});
assert.equal(calls.at(-1).init.headers.get('Authorization'), 'Bearer verified.google.token');
assert.equal(calls.at(-1).init.headers.get('Content-Type'), 'application/json');
assert.equal(calls.at(-1).init.credentials, 'omit');
assert.equal(browser.localStorage.getItem('tien-han-wedding-google-v1'), null);
assert.ok(browser.sessionStorage.getItem('tien-han-wedding-google-v1'));

const restored = createApiClient(options);
await restored.apiFetch('/api/auth/google');
assert.equal(calls.at(-1).init.headers.get('X-Wedding-Owner'), owner);
assert.equal(calls.at(-1).init.headers.get('Authorization'), 'Bearer verified.google.token');
for (const path of ['/api/admin?kind=wishes', '/api/raffle']) {
  await restored.apiFetch(path, {headers: {Authorization: 'Bearer ADMIN_TOKEN'}});
  assert.equal(calls.at(-1).init.headers.get('Authorization'), 'Bearer ADMIN_TOKEN');
  assert.equal(calls.at(-1).init.headers.has('X-Wedding-Owner'), false);
}
await restored.apiFetch('/api/wishes', {headers: {Authorization: 'Bearer explicit'}});
assert.equal(calls.at(-1).init.headers.get('Authorization'), 'Bearer explicit');
for (const path of ['/api/locale', '/api/rsvp']) {
  await restored.apiFetch(path);
  assert.equal(calls.at(-1).init.headers.has('Authorization'), false);
  assert.equal(calls.at(-1).init.headers.has('X-Wedding-Owner'), false);
}
const beforeLogout = calls.length;
await restored.logoutGoogle();
assert.equal(calls.length, beforeLogout, 'Cross-origin logout is entirely local');
assert.equal(browser.sessionStorage.getItem('tien-han-wedding-google-v1'), null);
await restored.apiFetch('/api/wishes');
assert.equal(calls.at(-1).init.headers.has('Authorization'), false);
assert.equal(calls.at(-1).init.headers.get('X-Wedding-Owner'), owner, 'Logout preserves guest ownership');

restored.rememberGoogleSession('short.session', now / 1000 + 1);
now += 2000;
await restored.apiFetch('/api/wishes');
assert.equal(calls.at(-1).init.headers.has('Authorization'), false);
assert.equal(browser.sessionStorage.getItem('tien-han-wedding-google-v1'), null);
assert.throws(() => restored.rememberGoogleSession('expired', now / 1000 - 1));
restored.rememberGoogleSession('rejected.session', now / 1000 + 60);
status = 401;
await restored.apiFetch('/api/wishes');
status = 200;
await restored.apiFetch('/api/wishes');
assert.equal(calls.at(-1).init.headers.has('Authorization'), false, 'Rejected session is discarded');

const sameOrigin = createApiClient({...options, apiBaseUrl: '', siteBasePath: '/'});
assert.equal(sameOrigin.isCrossOriginApi(), false);
assert.equal(sameOrigin.sitePath('/content/wedding.json'), '/content/wedding.json');
const cookieInit = {cache: 'no-store'};
await sameOrigin.apiFetch('/api/wishes', cookieInit);
assert.equal(calls.at(-1).url, '/api/wishes');
assert.equal(calls.at(-1).init, cookieInit, 'Same-origin credentials and nonce cookies stay unchanged');
await sameOrigin.logoutGoogle();
assert.equal(calls.at(-1).url, '/api/auth/google');
assert.equal(calls.at(-1).init.method, 'DELETE');

const blockedStorage = {getItem() {throw Error('blocked');}, setItem() {throw Error('blocked');}, removeItem() {throw Error('blocked');}};
const privateClient = createApiClient({...options, browser: () => ({...browser, localStorage: blockedStorage, sessionStorage: blockedStorage})});
await privateClient.apiFetch('/api/wishes');
const memoryOwner = calls.at(-1).init.headers.get('X-Wedding-Owner');
await privateClient.apiFetch('/api/auth/google');
assert.equal(calls.at(-1).init.headers.get('X-Wedding-Owner'), memoryOwner);
assert.match(memoryOwner, /^[a-f0-9]{64}$/);
assert.notEqual(memoryOwner, owner);
privateClient.rememberGoogleSession('memory.session', now / 1000 + 60);
await privateClient.apiFetch('/api/wishes');
assert.equal(calls.at(-1).init.headers.get('Authorization'), 'Bearer memory.session');
for (const path of ['https://evil.example/api/wishes', '//evil.example/api/wishes', '/api/../other', '/api/%2e%2e/other', '/api/\\evil']) await assert.rejects(client.apiFetch(path));
assert.throws(() => client.sitePath('//evil.example'));
assert.throws(() => createApiClient({siteBasePath: '//evil.example/'}));
console.log('Client API: Pages base paths, guest ownership, verified Google sessions, admin headers, logout, expiry and same-origin cookies passed.');

const redirectBrowser = {location: {origin, pathname: '/th-fam-wedding-web/', search: '', hash: ''}, localStorage: storage(), sessionStorage: storage(), crypto: webcrypto, history: {replaceState: (_s, _t, url) => {redirectBrowser.location.hash = url.slice(url.indexOf('#'));}}};
const redirectClient = createApiClient({...options, browser: () => redirectBrowser});
const link = redirectClient.googleLoginLink('123-abc.apps.googleusercontent.com', 'a'.repeat(64), 'ja', {kind: 'delete', wishId: 'w1'});
const google = new URL(link.href);
assert.equal(google.origin + google.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
assert.equal(google.searchParams.get('redirect_uri'), origin + '/th-fam-wedding-web/');
assert.equal(google.searchParams.get('response_type'), 'id_token');
assert.equal(google.searchParams.get('nonce'), 'a'.repeat(64));
assert.equal(google.searchParams.get('hl'), 'ja');
const state = google.searchParams.get('state');
assert.match(state, /^[a-f0-9]{32}$/);
assert.equal(redirectClient.captureGoogleRedirect(), false);
link.remember();
redirectBrowser.location.hash = `#state=${state}&id_token=head.body.sig&authuser=0`;
assert.equal(redirectClient.captureGoogleRedirect(), true);
assert.equal(redirectBrowser.location.hash, '#wishes');
assert.deepEqual(redirectClient.takeGoogleReturn(), {credential: 'head.body.sig', intent: {kind: 'delete', wishId: 'w1'}});
assert.equal(redirectClient.takeGoogleReturn(), null);
redirectBrowser.location.hash = `#state=forged&id_token=head.body.sig`;
assert.equal(redirectClient.captureGoogleRedirect(), true);
assert.equal(redirectClient.takeGoogleReturn().credential, undefined);
const cancelled = redirectClient.googleLoginLink('123-abc.apps.googleusercontent.com', 'b'.repeat(64), 'vi');
cancelled.remember();
redirectBrowser.location.hash = `#error=access_denied&state=${new URL(cancelled.href).searchParams.get('state')}`;
redirectClient.captureGoogleRedirect();
assert.deepEqual(redirectClient.takeGoogleReturn(), {error: 'Bạn đã hủy đăng nhập Google.', intent: null});
console.log('Google redirect sign-in: link, state check, intent restore and cancel passed.');
