import {DRIVE_MEDIA} from '../lib/drive-media.mjs';

// Streams the wedding films kept on Google Drive so the site can use a plain <video>
// (Drive itself does not serve files to <video> on other sites). Only video paths
// listed in lib/drive-media.mjs are served; nothing else on Drive is reachable here.
const PREFIX = '/media/film/';
const VIDEO = /^[a-z0-9][a-z0-9/_-]*\.(mp4|webm|m4v)$/i;
const TYPES: Record<string, string> = {mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm'};

export function isFilmPath(path: string) {
  return path.startsWith(PREFIX);
}

export async function serveFilm(req: Request, path: string): Promise<Response> {
  const plain = {'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin', 'Cache-Control': 'no-store'};
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, {status: 405, headers: {...plain, Allow: 'GET, HEAD'}});
  const rel = path.slice(PREFIX.length);
  const key = '/media/' + rel;
  const id = VIDEO.test(rel) && !rel.includes('..') && Object.hasOwn(DRIVE_MEDIA, key) ? (DRIVE_MEDIA as Record<string, string>)[key] : null;
  if (!id) return new Response('Not found', {status: 404, headers: plain});
  const ext = rel.split('.').pop()!.toLowerCase();
  const upstreamHeaders = new Headers();
  const range = req.headers.get('Range');
  if (range && /^bytes=\d*-\d*$/.test(range)) upstreamHeaders.set('Range', range);
  // Drive does not answer HEAD, so a HEAD is served from a 1-byte GET.
  if (req.method === 'HEAD' && !upstreamHeaders.has('Range')) upstreamHeaders.set('Range', 'bytes=0-0');
  const upstream = await fetch(`https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download`, {
    method: 'GET',
    headers: upstreamHeaders,
    redirect: 'follow',
    cf: {cacheEverything: true, cacheTtl: 86400},
  } as RequestInit);
  const type = upstream.headers.get('Content-Type') || '';
  if (!upstream.ok || type.startsWith('text/html')) {
    await upstream.body?.cancel();
    return new Response('Film is temporarily unavailable', {status: 502, headers: plain});
  }
  const headers = new Headers({
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Access-Control-Allow-Origin': '*',
    'X-Content-Type-Options': 'nosniff',
  });
  for (const name of ['Content-Length', 'Content-Range', 'ETag', 'Last-Modified']) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (req.method === 'HEAD') {
    await upstream.body?.cancel();
    const total = upstream.headers.get('Content-Range')?.match(/\/(\d+)$/)?.[1];
    if (!req.headers.has('Range')) {
      headers.delete('Content-Range');
      if (total) headers.set('Content-Length', total);
      return new Response(null, {status: 200, headers});
    }
    return new Response(null, {status: upstream.status, headers});
  }
  headers.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
  return new Response(upstream.body, {status: upstream.status, headers});
}
