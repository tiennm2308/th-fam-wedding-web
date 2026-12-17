import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {DEFAULT_MEDIA_BASE_URL, resolveMediaUrl, driveFilmEmbedUrl} from "../../lib/media-url.mjs";
import {DRIVE_MEDIA} from "../../lib/drive-media.mjs";

assert.equal(DEFAULT_MEDIA_BASE_URL, "drive");

const photo = "/media/gallery/sample-01.jpg";
assert.equal(resolveMediaUrl(photo), `https://lh3.googleusercontent.com/d/${DRIVE_MEDIA[photo]}=w2000`);
const film = "/media/prewedding/cinematic-sample-40s.mp4";
assert.equal(resolveMediaUrl(film), `https://drive.usercontent.google.com/download?id=${DRIVE_MEDIA[film]}&export=download`);
assert.equal(resolveMediaUrl("/media/not-on-drive.jpg"), "", "Unknown media is not guessed.");
assert.equal(driveFilmEmbedUrl(film), `https://drive.google.com/file/d/${DRIVE_MEDIA[film]}/preview`);
assert.equal(driveFilmEmbedUrl(photo), "", "Photos are not embedded as films.");
assert.equal(driveFilmEmbedUrl(film, "local"), "", "Local mode keeps the <video> player.");
assert.equal(resolveMediaUrl("/media/constructor"), "", "Prototype keys are not media.");
assert.equal(resolveMediaUrl(photo, "https://cdn.example.test/wedding/"),
  "https://cdn.example.test/wedding" + photo);
assert.equal(resolveMediaUrl("/media/prewedding/film.mp4?version=2#t=3",
  "https://cdn.example.test"), "https://cdn.example.test/media/prewedding/film.mp4?version=2#t=3");
assert.equal(resolveMediaUrl("/media/audio/music.mp3", "https://cdn.example.test"),
  "https://cdn.example.test/media/audio/music.mp3");
assert.equal(resolveMediaUrl(photo, ""), photo);
assert.equal(resolveMediaUrl(photo, "local"), photo);
assert.equal(resolveMediaUrl("/media/gallery/ảnh cưới.jpg", "https://cdn.example.test"),
  "https://cdn.example.test/media/gallery/ảnh cưới.jpg");
assert.equal(resolveMediaUrl("/content/wedding.json"), "/content/wedding.json");
assert.equal(resolveMediaUrl("/api/wishes"), "/api/wishes");
assert.equal(resolveMediaUrl("https://cdn.example.test/photo.jpg"),
  "https://cdn.example.test/photo.jpg");

for (const invalid of [
  "", "//untrusted.test/picture.jpg", "javascript:alert(1)", "data:image/png;base64,AAAA",
  "http://untrusted.test/picture.jpg", "https://user:password@example.test/image.jpg",
  "/media/../../api/admin", "/media/%2e%2e/private", "/media/\\\\host/image.jpg",
  "/media/image.jpg\n",
]) assert.equal(resolveMediaUrl(invalid), "", invalid);

for (const invalidBase of [
  "http://cdn.example.test", "javascript:alert(1)", "https://user:password@cdn.example.test",
  "https://cdn.example.test?token=private", "https://cdn.example.test#fragment", "/relative",
]) assert.equal(resolveMediaUrl(photo, invalidBase), "", invalidBase);

const content = JSON.parse(readFileSync(new URL("../../public/content/wedding.json", import.meta.url)));
let mediaPaths = 0;
function check(value) {
  if (typeof value === "string" && value.startsWith("/media/")) {
    assert.match(resolveMediaUrl(value), /^https:\/\/(?:lh3\.googleusercontent\.com\/d\/|drive\.usercontent\.google\.com\/download\?id=)[A-Za-z0-9_-]{20,}/, `Missing Drive file for ${value}`);
    mediaPaths++;
  } else if (Array.isArray(value)) {
    value.forEach(check);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(check);
  }
}
check(content);
assert.ok(mediaPaths > 0);

for (const configured of ["https://cdn.example.test", ""]) {
  const probe = spawnSync(process.execPath, ["--input-type=module", "-e",
    'import {resolveMediaUrl} from "./lib/media-url.mjs"; process.stdout.write(resolveMediaUrl("/media/photo.jpg"));'],
    {cwd: new URL("../../", import.meta.url), encoding: "utf8",
      env: {...process.env, NEXT_PUBLIC_MEDIA_BASE_URL: configured}});
  assert.equal(probe.status, 0, probe.stderr);
  assert.equal(probe.stdout, configured + "/media/photo.jpg");
}
// Every /media path used by components must also be on Drive.
for (const file of ["components/wedding/Journey.tsx"]) {
  for (const path of readFileSync(new URL("../../" + file, import.meta.url), "utf8").match(/\/media\/[A-Za-z0-9_./-]+\.(?:jpg|png|webp|mp4|mp3)/g) ?? []) {
    assert.ok(DRIVE_MEDIA[path], `Missing Drive file for ${path} in ${file}`);
    mediaPaths++;
  }
}
console.log(`Media URL resolution passed: Google Drive default (${mediaPaths} paths), local/CDN modes, and unsafe URL rejection.`);
