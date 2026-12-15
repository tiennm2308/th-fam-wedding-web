import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {
  DEFAULT_MEDIA_BASE_URL,
  resolveMediaUrl,
} from "../../lib/media-url.mjs";

const photo = "/media/gallery/sample-01.jpg";
assert.equal(resolveMediaUrl(photo), DEFAULT_MEDIA_BASE_URL + photo);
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

// Exercise the actual content contract: nested film posters/chapter images,
// album photos and hero images can remain logical paths in the code repository.
const content = JSON.parse(readFileSync(new URL("../../public/content/wedding.json", import.meta.url)));
let mediaPaths = 0;
function check(value) {
  if (typeof value === "string" && value.startsWith("/media/")) {
    assert.equal(resolveMediaUrl(value), DEFAULT_MEDIA_BASE_URL + value);
    mediaPaths++;
  } else if (Array.isArray(value)) {
    value.forEach(check);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(check);
  }
}
check(content);
assert.ok(mediaPaths > 0);

// NEXT_PUBLIC_* is a build-time setting; read it before importing the module.
for (const configured of ["https://cdn.example.test", ""]) {
  const probe = spawnSync(process.execPath, ["--input-type=module", "-e",
    'import {resolveMediaUrl} from "./lib/media-url.mjs"; process.stdout.write(resolveMediaUrl("/media/photo.jpg"));'],
    {cwd: new URL("../../", import.meta.url), encoding: "utf8",
      env: {...process.env, NEXT_PUBLIC_MEDIA_BASE_URL: configured}});
  assert.equal(probe.status, 0, probe.stderr);
  assert.equal(probe.stdout, configured + "/media/photo.jpg");
}
console.log("Media URL resolution passed: external/local modes, nested content, and unsafe URL rejection.");
