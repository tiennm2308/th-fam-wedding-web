import assert from 'node:assert/strict';
// Against `npm run dev:api` (local D1 only).
const backend = `http://127.0.0.1:${process.env.WEDDING_TEST_PORT || '5173'}`;
const pages = 'https://tiennm2308.github.io';
const hex = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex');
const post = (body, origin = pages) => fetch(backend + '/api/visits', {method: 'POST', headers: {Origin: origin, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
const before = await (await fetch(backend + '/api/visits', {headers: {Origin: pages}})).json();
const a = hex(), b = hex();
let r = await post({sid: a, first: true}); assert.equal(r.status, 200);
assert.equal(r.headers.get('Access-Control-Allow-Origin'), pages);
let s = await r.json(); assert.equal(s.total, before.total + 1); assert.ok(s.online >= 1);
s = await (await post({sid: a})).json(); assert.equal(s.total, before.total + 1, 'heartbeat does not count a visit');
s = await (await post({sid: b, first: true})).json(); assert.equal(s.total, before.total + 2); assert.ok(s.online >= 2);
assert.equal((await post({sid: 'not-hex', first: true})).status, 400);
assert.equal((await post({sid: hex(), first: true}, 'https://evil.invalid')).status, 403);
const after = await (await fetch(backend + '/api/visits')).json();
assert.equal(after.total, before.total + 2);
console.log('visits-local ok', {before, after});
