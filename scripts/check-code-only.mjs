#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

// Validate the actual proposed Git tree, including files added with git add -f.
// A private manifest stays outside the repository; only its path is passed here.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.length && !(args.length === 2 && args[0] === '--manifest')) {
  console.error('Usage: node scripts/check-code-only.mjs [--manifest /absolute/path/to/file-list.json]');
  process.exit(2);
}

let paths;
try {
  if (args[0] === '--manifest') {
    const entries = JSON.parse(readFileSync(resolve(args[1]), 'utf8'));
    if (!Array.isArray(entries)) throw new Error('Manifest must be an array of paths or objects with a path field.');
    paths = entries.map((entry) => typeof entry === 'string' ? entry : entry?.path);
    if (paths.some((path) => typeof path !== 'string' || !path)) throw new Error('Manifest contains an invalid path.');
  } else {
    const gitRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, encoding: 'utf8' }).trim();
    if (resolve(gitRoot) !== root) throw new Error('Run from a standalone checkout of this repository, or pass --manifest.');
    paths = execFileSync('git', ['ls-files', '-z', '--cached'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  }
} catch (error) {
  console.error(`Cannot inspect proposed source files: ${error.message}`);
  process.exit(2);
}

const mediaOrPrivate = /(?:^|\/)(?:public\/media|private|private-data|media-cache|drive-sync|video-production|\.wrangler|\.sites-runtime|\.agents|\.codex|node_modules)(?:\/|$)/i;
const extension = /\.(?:jpe?g|png|gif|webp|avif|heic|heif|tiff?|bmp|ico|mp4|mov|webm|mkv|avi|m4v|mp3|m4a|wav|flac|aac|ogg|opus|pdf|docx?|xlsx?|pptx?|zip|tar|tgz|gz|bz2|xz|7z|rar|csv|tsv|sqlite3?|db|pem|key|p12|pfx)(?:-(?:wal|shm))?$/i;
const privateName = /(?:^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|ADMIN-ACCESS\.txt|drive-manifest[^/]*\.json|media-manifest\.private[^/]*\.json|[^/]*(?:upload-state|upload-checkpoint|uploaded-blobs)[^/]*\.json)$/i;
const rejected = [];
const decoder = new TextDecoder('utf-8', { fatal: true });
for (const path of [...new Set(paths)]) {
  const normalized = path.replaceAll('\\', '/');
  const absolute = resolve(root, normalized);
  const inside = relative(root, absolute);
  if (isAbsolute(normalized) || inside.startsWith('..') || isAbsolute(inside)) {
    rejected.push(`${path} (outside source checkout)`);
    continue;
  }
  if (mediaOrPrivate.test(normalized) || extension.test(normalized) || privateName.test(normalized)) {
    rejected.push(`${path} (media or private data)`);
    continue;
  }
  try {
    if (!lstatSync(absolute).isFile()) throw new Error('not a regular file');
    const bytes = readFileSync(absolute);
    if (bytes.includes(0)) throw new Error('binary data');
    decoder.decode(bytes);
  } catch {
    rejected.push(`${path} (missing, binary, or non-UTF-8 file)`);
  }
}

if (rejected.length) {
  console.error(`Code-only check rejected ${rejected.length} file(s):\n${rejected.map((path) => `- ${path}`).join('\n')}`);
  console.error('Keep these files in private Drive/local storage and remove them from the proposed Git tree. No local files were deleted.');
  process.exit(1);
}
console.log(`Code-only check passed: ${paths.length} source files; no binary media or private-data paths.`);
