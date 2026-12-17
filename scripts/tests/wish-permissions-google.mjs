import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const ADMIN_EMAIL = process.env.WEDDING_ADMIN_EMAIL?.trim().toLowerCase();
if (!ADMIN_EMAIL) { console.error('Set WEDDING_ADMIN_EMAIL to the admin Google email to run this test.'); process.exit(2); }

const source = fs.readFileSync(new URL('../../lib/google-token.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
const {verifyGoogleIdToken} = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const now = 1_800_000_000;
const clientId = 'local-fixture.apps.googleusercontent.com';
const nonce = 'fixture-nonce-bound-to-the-login-browser';
const keypair = await crypto.subtle.generateKey({name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'}, true, ['sign', 'verify']);
const publicKey = {...await crypto.subtle.exportKey('jwk', keypair.publicKey), kid: 'fixture-key', use: 'sig', alg: 'RS256'};
const jwks = {keys: [publicKey]};
const baseClaim = {iss: 'https://accounts.google.com', aud: clientId, sub: 'google-sub-123', email: ADMIN_EMAIL, email_verified: true, iat: now - 60, exp: now + 3600, nonce};
const baseHeader = {alg: 'RS256', kid: publicKey.kid, typ: 'JWT'};
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
async function signed(claim = baseClaim, header = baseHeader, key = keypair.privateKey) {
  const input = encode(header) + '.' + encode(claim);
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(input));
  return input + '.' + Buffer.from(signature).toString('base64url');
}
function verify(token, options = {}) {return verifyGoogleIdToken(token, {clientId, now, nonce, jwks, ...options});}
async function rejects(claim, label, header = baseHeader, options = {}) {
  await assert.rejects(() => verifyGoogleIdToken(claim, {clientId, now, nonce, jwks, ...options}), label);
}

const valid = await signed();
assert.deepEqual(await verify(valid), {id: baseClaim.sub, email: ADMIN_EMAIL, isAdmin: true, expiresAt: baseClaim.exp});
assert.equal((await verify(await signed({...baseClaim, iss: 'accounts.google.com'}))).isAdmin, true, 'Both documented Google issuer forms are supported.');
assert.equal((await verify(await signed({...baseClaim, email: ADMIN_EMAIL.toUpperCase()}))).isAdmin, true, 'Verified email casing is normalized.');
for (const email of ['guest@gmail.com', ADMIN_EMAIL.replace('@', '+guest@'), 'x' + ADMIN_EMAIL, ADMIN_EMAIL + '.evil.invalid']) {
  assert.equal((await verify(await signed({...baseClaim, email}))).isAdmin, false, 'Only the exact configured verified email receives admin access.');
}
assert.equal((await verify(await signed({...baseClaim, azp: clientId}))).id, baseClaim.sub);
assert.equal((await verify(await signed({...baseClaim, nbf: now}))).id, baseClaim.sub);
assert.equal((await verify(valid, {nonce: undefined})).id, baseClaim.sub, 'A previously verified session can revalidate its signed token without a new login nonce.');

const invalidClaims = [
  [{iss: 'https://accounts.example.invalid'}, 'Wrong issuer'],
  [{aud: 'other-client.apps.googleusercontent.com'}, 'Token intended for another application'],
  [{aud: [clientId, 'another-client']}, 'Ambiguous audience'],
  [{azp: 'other-client.apps.googleusercontent.com'}, 'Wrong authorized party'],
  [{exp: now}, 'Expired token at exact boundary'],
  [{exp: now - 1}, 'Expired token'],
  [{exp: String(now + 3600)}, 'String expiry'],
  [{exp: now + 0.5}, 'Fractional expiry'],
  [{iat: now + 61}, 'Future-issued token'],
  [{iat: baseClaim.exp}, 'Issued after expiry'],
  [{iat: undefined}, 'Missing issue time'],
  [{nbf: now + 1}, 'Not yet valid'],
  [{nbf: 'yesterday'}, 'Invalid not-before type'],
  [{sub: ''}, 'Empty subject'],
  [{sub: 'contains whitespace'}, 'Malformed subject'],
  [{sub: 'a'.repeat(256)}, 'Oversized subject'],
  [{sub: undefined}, 'Missing subject'],
  [{email_verified: false}, 'Unverified email'],
  [{email_verified: 'true'}, 'String is not a verified boolean'],
  [{email_verified: undefined}, 'Missing verified email'],
  [{email: 'not-an-email'}, 'Malformed email'],
  [{email: ' ' + ADMIN_EMAIL}, 'Email whitespace'],
  [{email: undefined}, 'Missing email'],
  [{nonce: 'some-other-browser'}, 'Cross-browser login nonce'],
  [{nonce: undefined}, 'Missing required login nonce'],
];
for (const [changes, label] of invalidClaims) await rejects(await signed({...baseClaim, ...changes}), label);
for (const [changes, label] of [
  [{alg: 'none'}, 'Unsigned-token algorithm'],
  [{alg: 'HS256'}, 'Algorithm confusion'],
  [{kid: 'unknown-key'}, 'Unknown key'],
  [{kid: undefined}, 'Missing key ID'],
  [{typ: 'not-a-jwt'}, 'Invalid type'],
  [{crit: ['exp']}, 'Unsupported critical extension'],
]) await rejects(await signed(baseClaim, {...baseHeader, ...changes}), label);
await rejects(valid, 'Signing keys must be intended for signatures', baseHeader, {jwks: {keys: [{...publicKey, use: 'enc'}]}});
await rejects(valid, 'Signing key algorithm must match', baseHeader, {jwks: {keys: [{...publicKey, alg: 'RS512'}]}});
await rejects(valid, 'Missing client ID', baseHeader, {clientId: ''});
await rejects(valid, 'A login nonce cannot be an empty string', baseHeader, {nonce: ''});

const parts = valid.split('.');
await rejects(parts[0] + '.' + encode({...baseClaim, sub: 'attacker'}) + '.' + parts[2], 'Payload tampering invalidates the signature.');
const otherKeypair = await crypto.subtle.generateKey({name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'}, false, ['sign', 'verify']);
await rejects(await signed(baseClaim, baseHeader, otherKeypair.privateKey), 'A token signed with an attacker key must not be accepted.');
for (const value of ['', 'not.a.token', 'one.two', 'one.two.three.four', valid + 'x', 'a'.repeat(3801), parts[0] + '.' + parts[1] + '.', '%%.' + parts[1] + '.' + parts[2]]) {
  await rejects(value, 'Malformed or oversized token must be rejected.');
}
console.log('PASS: RSA signature verification, Google issuer/audience/authorized-party, expiry/not-before, nonce binding, verified-email/admin allowlist, malformed-token and key/algorithm confusion rejection.');
