import assert from "node:assert/strict";
import {serveFilm, isFilmPath} from "../../api-worker/drive-film.ts";

let fetched = [];
globalThis.fetch = async (url, init) => {
  fetched.push({url, range: init.headers.get("Range")});
  return new Response("video", {status: 206, headers: {"Content-Type": "application/octet-stream", "Content-Range": "bytes 0-4/5", "Content-Length": "5"}});
};
const get = (path, headers = {}) => serveFilm(new Request("https://api.test" + path, {headers}), path);

assert.ok(isFilmPath("/media/film/prewedding/cinematic-sample-40s.mp4"));
for (const path of [
  "/media/film/gallery/sample-01.jpg",          // listed, but not a film
  "/media/film/prewedding/unknown.mp4",          // not listed
  "/media/film/../prewedding/cinematic-sample-40s.mp4",
  "/media/film/prewedding%2Fcinematic-sample-40s.mp4",
]) assert.equal((await get(path)).status, 404, path);
assert.equal(fetched.length, 0, "Unlisted paths never reach Drive.");

const res = await get("/media/film/prewedding/cinematic-sample-40s.mp4", {Range: "bytes=0-4"});
assert.equal(res.status, 206);
assert.equal(res.headers.get("Content-Type"), "video/mp4");
assert.equal(res.headers.get("Content-Range"), "bytes 0-4/5");
assert.equal(fetched[0].range, "bytes=0-4");
assert.match(fetched[0].url, /^https:\/\/drive\.usercontent\.google\.com\/download\?id=[A-Za-z0-9_-]+&export=download$/);
assert.equal((await get("/media/film/prewedding/cinematic-sample-40s.mp4", {Range: "bytes=0-1,5-9"})).status, 206);
assert.equal(fetched[1].range, null, "Multi-range requests are not forwarded.");

fetched = [];
const head = await serveFilm(new Request("https://api.test/media/film/prewedding/cinematic-sample-40s.mp4", {method: "HEAD"}), "/media/film/prewedding/cinematic-sample-40s.mp4");
assert.equal(head.status, 200, "HEAD answers 200 with the full length.");
assert.equal(head.headers.get("Content-Length"), "5");
assert.equal(head.headers.get("Content-Range"), null);
assert.equal(fetched[0].range, "bytes=0-0", "HEAD is served from a 1-byte GET.");
assert.equal(head.headers.get("Access-Control-Allow-Origin"), "*");
assert.equal((await get("/media/film/prewedding/unknown.mp4")).headers.get("Access-Control-Allow-Origin"), "*", "Errors are readable cross-origin.");

globalThis.fetch = async () => new Response("<html>quota</html>", {status: 200, headers: {"Content-Type": "text/html"}});
assert.equal((await get("/media/film/prewedding/romantic-sample-40s.mp4")).status, 502, "Drive warning pages are not passed off as video.");
console.log("Drive film proxy: allow-list, range forwarding, video headers and Drive error pages passed.");
