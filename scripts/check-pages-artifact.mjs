import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../dist-pages/', import.meta.url));
const decoder = new TextDecoder('utf-8', {fatal: true});
let count = 0;
async function check(directory = '') {
  for (const entry of await readdir(root + directory, {withFileTypes: true})) {
    const name = directory + entry.name;
    assert.equal(entry.isSymbolicLink(), false, `Symlinks are not public artifacts: ${name}`);
    if (entry.isDirectory()) {
      assert.ok(['assets', 'admin', 'content'].includes(name), `Unexpected public directory: ${name}`);
      await check(name + '/');
    } else {
      assert.ok(/^(?:\.nojekyll|favicon\.svg|(?:admin\/)?index\.html|content\/(?:wedding|gifts)\.json|assets\/[\w.-]+\.(?:js|css))$/.test(name), `Unexpected public file: ${name}`);
      const text = decoder.decode(await readFile(root + name));
      assert.equal(/data:(?:image\/(?:jpeg|png|webp|gif)|audio\/|video\/)/i.test(text), false, `Embedded media bytes: ${name}`);
      count++;
    }
  }
}
await check();
for (const name of ['index.html', 'admin/index.html', 'content/wedding.json', 'content/gifts.json']) await readFile(root + name);
console.log(`Pages artifact passed: ${count} UTF-8 code/content files, no media binaries or symlinks.`);
