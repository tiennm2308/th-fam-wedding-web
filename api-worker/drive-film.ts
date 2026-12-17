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
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
  const rel = path.slice(PREFIX.length);
  const key = '/media/' + rel;
  const id = VIDEO.test(rel) && !rel.includes('..') && Object.hasOwn(DRIVE_MEDIA, key) ? (DRIVE_MEDIA as Record<string, string>)[key] : null;
  if (!id) return new Response('Not found', {status: 404});
  const ext = rel.split('.').pop()!.toLowerCase();
  const upstreamHeaders = new Headers();
  const range = req.headers.get('Range');
  if (range && /^bytes=\d*-\d*$/.test(range)) upstreamHeaders.set('Range', range);
  const upstream = await fetch(`https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download`, {
    method: req.method,
    headers: upstreamHeaders,
    redirect: 'follow',
    cf: {cacheEverything: true, cacheTtl: 86400},
  } as RequestInit);
  const type = upstream.headers.get('Content-Type') || '';
  if (!upstream.ok || type.startsWith('text/html')) {
    return new Response('Film is temporarily unavailable', {status: 502, headers: {'Cache-Control': 'no-store'}});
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
  return new Response(req.method === 'HEAD' ? null : upstream.body, {status: upstream.status, headers});
}
