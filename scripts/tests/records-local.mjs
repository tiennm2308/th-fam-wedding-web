// Integration checks for the local preview only. Never point this script at production.
// All mutations target two uniquely named synthetic records and clean them up afterward.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:5173';
const secretLine = fs.readFileSync(new URL('../../.dev.vars', import.meta.url), 'utf8')
  .match(/^\s*ADMIN_TOKEN\s*=\s*(.+)\s*$/m)?.[1]?.trim();
const token = secretLine?.replace(/^(["'])(.*)\1$/, '$2');
assert.ok(token, 'Local ADMIN_TOKEN must be configured; its value is never logged.');

const suffix = crypto.randomUUID().replaceAll('-', '').slice(0, 12);
const responseName = `QA LOCAL ${suffix} — Nguyễn "Mẫu", A`;
const wishName = `QA LOCAL ${suffix} — Trần "Mẫu", B`;
const participation = {
  name: responseName,
  contact: '=SUM(1,2)',
  attendance: 'yes',
  guests: 2,
  note: 'Dữ liệu thử trên máy, không phải khách thật.\nDòng hai có "dấu nháy", và dấu phẩy.',
};
const wish = {
  name: wishName,
  message: '=HYPERLINK("https://example.invalid","Chúc Tiến & Hân")\nDữ liệu thử trên máy, "hạnh phúc" nhé!',
};
const attemptedKinds = new Set();
const cookies = new Map();

async function request(path, {method = 'GET', auth = true, source = origin, body} = {}) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin, 'This test may only call the hardcoded local preview.');
  const response = await fetch(url, {
    method,
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
    headers: {
      ...(auth ? {Authorization: `Bearer ${token}`} : {}),
      ...(cookies.size ? {Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; ')} : {}),
      ...(method !== 'GET' ? {Origin: source, 'Content-Type': 'application/json'} : {}),
    },
    ...(body === undefined ? {} : {body: JSON.stringify(body)}),
  });
  for (const header of response.headers.getSetCookie()) {
    const pair = header.split(';', 1)[0], equals = pair.indexOf('=');
    if (equals > 0) cookies.set(pair.slice(0, equals), pair.slice(equals + 1));
  }
  return response;
}

async function records(kind) {
  const result = await request(`/api/admin?kind=${kind}`);
  assert.equal(result.status, 200, `Authenticated ${kind} list must be available.`);
  assert.match(result.headers.get('cache-control') || '', /no-store/i);
  const rows = await result.json();
  assert.ok(Array.isArray(rows), `${kind} must return an array.`);
  return rows;
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {cell += '"'; i++;}
      else quoted = !quoted;
    } else if (char === ',' && !quoted) {row.push(cell); cell = '';}
    else if ((char === '\r' || char === '\n') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += char;
  }
  assert.equal(quoted, false, 'CSV quotation marks must be balanced.');
  if (cell.length || row.length) {row.push(cell); rows.push(row);}
  return rows;
}

async function csvRows(kind, filename) {
  const result = await request(`/api/admin?kind=${kind}&format=csv`);
  assert.equal(result.status, 200, `${kind} CSV export must succeed.`);
  assert.match(result.headers.get('content-type') || '', /text\/csv.*charset=utf-8/i);
  assert.ok((result.headers.get('content-disposition') || '').includes(filename), 'The CSV filename must match its record type.');
  assert.match(result.headers.get('cache-control') || '', /no-store/i);
  const bytes = new Uint8Array(await result.arrayBuffer());
  assert.ok(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, 'CSV must include the UTF-8 BOM for Vietnamese in Excel.');
  return parseCsv(new TextDecoder().decode(bytes.subarray(3)));
}

async function remove(kind, id, options = {}) {
  // Wishes now use the submitting browser's ownership cookie. The legacy admin
  // token continues to manage participation, but cannot bypass Google moderation.
  return request(kind === 'wishes' ? '/api/wishes' : '/api/admin', {method: 'DELETE', body: {kind, id}, ...options});
}

let failure;
try {
  for (const kind of ['responses', 'wishes']) {
    assert.equal((await request(`/api/admin?kind=${kind}`, {auth: false})).status, 401, 'Unauthenticated lists must be rejected.');
    assert.equal((await request(`/api/admin?kind=${kind}&format=csv`, {auth: false})).status, 401, 'Unauthenticated exports must be rejected.');
  }
  assert.equal((await request('/api/admin?kind=unknown')).status, 400, 'Invalid record kinds must be rejected.');
  assert.equal((await remove('responses', crypto.randomUUID(), {auth: false})).status, 401, 'Unauthenticated deletion must be rejected.');
  assert.equal((await remove('unknown', crypto.randomUUID())).status, 400, 'Deletion must validate the record kind.');
  assert.equal((await remove('responses', 123)).status, 400, 'Deletion must validate the record ID.');

  attemptedKinds.add('responses');
  assert.equal((await request('/api/rsvp', {method: 'POST', auth: false, body: participation})).status, 201, 'Synthetic participation must be saved.');
  attemptedKinds.add('wishes');
  assert.equal((await request('/api/wishes', {method: 'POST', auth: false, body: wish})).status, 201, 'Synthetic wish must be saved.');

  const rsvpRows = await records('responses');
  const wishRows = await records('wishes');
  const rsvp = rsvpRows.find(row => row.name === responseName);
  const greeting = wishRows.find(row => row.name === wishName);
  assert.ok(rsvp && greeting, 'Both independently stored records must be retrievable.');
  assert.equal(rsvp.note, participation.note, 'Participation must preserve Vietnamese, quotes and newlines.');
  assert.equal(greeting.message, wish.message, 'Wishes must preserve the original message.');
  assert.equal((await request('/api/admin', {method: 'DELETE', body: {kind: 'wishes', id: greeting.id}})).status, 403, 'The old admin token must not bypass Google-only wish moderation.');
  assert.ok(!Number.isNaN(Date.parse(rsvp.createdAt)) && !Number.isNaN(Date.parse(greeting.createdAt)), 'Records must retain their submission times.');
  const defaults = await request('/api/admin');
  assert.equal(defaults.status, 200);
  assert.ok((await defaults.json()).some(row => row.id === rsvp.id), 'Default admin list remains participation for compatibility.');

  const rsvpCsv = await csvRows('responses', 'tham-gia.csv');
  const wishCsv = await csvRows('wishes', 'loi-chuc.csv');
  const exportedRsvp = rsvpCsv.find(row => row[0] === rsvp.id);
  const exportedWish = wishCsv.find(row => row[0] === greeting.id);
  assert.equal(rsvpCsv[0].length, 7, 'Participation file must include ID and all six data fields.');
  assert.equal(wishCsv[0].length, 4, 'Wishes file must include ID, sender, message and timestamp.');
  assert.ok(exportedRsvp && exportedWish, 'Exports must contain the newly saved rows.');
  assert.equal(exportedRsvp[1], responseName);
  assert.equal(exportedRsvp[2], `'${participation.contact}`, 'Formula-like contact must be exported as text.');
  assert.equal(exportedRsvp[4], '2');
  assert.equal(exportedRsvp[5], participation.note, 'CSV must round-trip quoted multiline Vietnamese.');
  assert.equal(exportedWish[1], wishName);
  assert.equal(exportedWish[2], `'${wish.message}`, 'Formula-like wish must be escaped without losing its text.');
  for (const cell of [...exportedRsvp, ...exportedWish]) {
    assert.ok(!/^[\s\u0000-\u001f]*[=+@-]/.test(cell), 'Synthetic CSV fields must not start executable spreadsheet formulas.');
  }

  assert.equal((await remove('responses', rsvp.id, {source: 'https://example.invalid'})).status, 403, 'Cross-origin deletion must be rejected.');
  assert.equal((await remove('responses', greeting.id)).status, 404, 'A wish ID cannot delete from participation.');
  assert.equal((await remove('wishes', rsvp.id)).status, 404, 'A participation ID cannot delete from wishes.');
  assert.ok((await records('responses')).some(row => row.id === rsvp.id), 'Rejected deletion must preserve participation.');
  assert.ok((await records('wishes')).some(row => row.id === greeting.id), 'Rejected deletion must preserve wishes.');

  assert.equal((await remove('responses', rsvp.id)).status, 200, 'Participation can be removed independently.');
  assert.ok(!(await records('responses')).some(row => row.id === rsvp.id), 'Deleted participation must no longer be listed.');
  assert.ok((await records('wishes')).some(row => row.id === greeting.id), 'Deleting participation must preserve the separate wish.');
  assert.equal((await remove('wishes', greeting.id)).status, 200, 'A wish can be removed independently.');
  assert.ok(!(await records('wishes')).some(row => row.id === greeting.id), 'Deleted wish must no longer be listed.');
  const publicWishes = await request('/api/wishes', {auth: false});
  assert.equal(publicWishes.status, 200);
  assert.ok(!(await publicWishes.json()).some(row => row.id === greeting.id), 'Deleted wish must also disappear from the public guestbook.');
  assert.equal((await remove('responses', rsvp.id)).status, 404, 'Repeated deletion reports the record is absent.');
  assert.equal((await remove('wishes', greeting.id)).status, 404, 'Repeated wish deletion reports the record is absent.');
  assert.ok(!(await csvRows('responses', 'tham-gia.csv')).some(row => row[0] === rsvp.id), 'A fresh participation file must reflect deletion.');
  assert.ok(!(await csvRows('wishes', 'loi-chuc.csv')).some(row => row[0] === greeting.id), 'A fresh wishes file must reflect deletion.');
} catch (error) {
  failure = error;
} finally {
  // Discover by the exact random names even if a POST succeeded before a failed assertion.
  // Never remove pre-existing local records or call the production site.
  for (const kind of attemptedKinds) {
    try {
      const expectedName = kind === 'responses' ? responseName : wishName;
      const ownRows = (await records(kind)).filter(row => row.name === expectedName);
      for (const row of ownRows) {
        const result = await remove(kind, row.id);
        assert.ok(result.status === 200 || result.status === 404, 'Synthetic record cleanup must succeed.');
      }
    } catch {
      failure ||= new Error('Local synthetic record cleanup could not complete. No unrelated records were touched.');
    }
  }
}
if (failure) throw failure;
console.log('PASS: local persistence, separate CSV files, Vietnamese/multiline escaping, formula protection, auth/origin validation, isolated deletion, public guestbook removal and synthetic-data cleanup.');
