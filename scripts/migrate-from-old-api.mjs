import {randomBytes} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const [oldApi, outFile] = process.argv.slice(2);
if (!oldApi?.startsWith('https://') || !outFile) throw new Error('Usage: node migrate-from-old-api.mjs <old-api-https-url> <out.sql>');
const base = oldApi.replace(/\/+$/, '');
const sql = value => value === null || value === undefined ? 'NULL' : typeof value === 'number' ? String(Math.trunc(value)) : `'${String(value).replaceAll("'", "''")}'`;
const text = value => typeof value === 'string' && value.length > 0 && value.length < 5000;

async function getJson(path, headers) {
  const response = await fetch(base + path, {headers: {Accept: 'application/json', ...headers}});
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response.json();
}

const lines = [];
const wishes = await getJson('/api/wishes', {Origin: 'https://tiennm2308.github.io', 'X-Wedding-Owner': randomBytes(32).toString('hex')});
let wishCount = 0;
for (const wish of Array.isArray(wishes) ? wishes : []) {
  if (![wish.id, wish.name, wish.message, wish.createdAt].every(text)) continue;
  lines.push(`INSERT OR IGNORE INTO wishes (id, name, message, created_at) VALUES (${sql(wish.id)}, ${sql(wish.name)}, ${sql(wish.message)}, ${sql(wish.createdAt)});`);
  wishCount++;
}

let responseCount = 0;
const token = process.env.OLD_ADMIN_TOKEN?.trim();
if (token) {
  const rows = await getJson('/api/admin?kind=responses', {Authorization: `Bearer ${token}`});
  for (const row of Array.isArray(rows) ? rows : []) {
    if (![row.id, row.name, row.attendance, row.createdAt].every(text) || typeof row.contact !== 'string' || typeof row.note !== 'string' || !Number.isFinite(row.guests)) continue;
    lines.push(`INSERT OR IGNORE INTO responses (id, name, contact, attendance, guests, note, created_at) VALUES (${sql(row.id)}, ${sql(row.name)}, ${sql(row.contact)}, ${sql(row.attendance)}, ${sql(row.guests)}, ${sql(row.note)}, ${sql(row.createdAt)});`);
    responseCount++;
  }
}

writeFileSync(outFile, lines.join('\n') + '\n');
console.log(`Prepared ${wishCount} wishes and ${token ? responseCount + ' RSVP responses' : 'no RSVP responses (OLD_ADMIN_TOKEN not set)'}.`);
