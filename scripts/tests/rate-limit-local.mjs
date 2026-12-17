import assert from 'node:assert/strict';
// Run against `npm run dev:api` WITHOUT RATE_LIMIT=off in .dev.vars.
const origin = 'http://127.0.0.1:' + (process.env.WEDDING_TEST_PORT || '5173');
let status = [];
for (let i = 0; i < 14; i++) {
  const res = await fetch(origin + '/api/admin?kind=responses', {headers: {Authorization: 'Bearer wrong-token-wrong-token-wrong'}, signal: AbortSignal.timeout(10000)});
  status.push(res.status);
  if (res.status === 429) { assert.equal(res.headers.get('Retry-After'), '60'); break; }
}
assert.ok(status.includes(429), `Admin token guessing must be rate limited (got ${status.join(',')}).`);
assert.ok(status.filter(s => s === 401).length <= 10, 'At most 10 admin attempts per minute.');
const ok = await fetch(origin + '/api/wishes');
assert.equal(ok.status, 200, 'Reading the guestbook is never rate limited.');
console.log(`PASS: admin guessing blocked after ${status.length - 1} tries with 429 + Retry-After; public reads unaffected.`);
