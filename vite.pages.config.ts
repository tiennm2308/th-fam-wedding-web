import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {DEFAULT_MEDIA_BASE_URL} from './lib/media-url.mjs';

const DEFAULT_API_BASE_URL = 'https://th-fam-wedding-api.tiennm2308.workers.dev';

const project = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig(({mode}) => {
  const env = {...loadEnv(mode, project, 'NEXT_PUBLIC_'), ...process.env};
  const base = env.NEXT_PUBLIC_SITE_BASE_PATH || '/th-fam-wedding-web/';
  const apiBase = env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL;
  const mediaBase = env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL;
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) throw new Error('Use an absolute site base with a trailing slash.');
  const api = new URL(apiBase);
  if (api.protocol !== 'https:' || api.username || api.password || api.search || api.hash || api.pathname !== '/') throw new Error('Pages API base must be an HTTPS origin.');
  return {
    root: resolve(project, 'static-app'),
    base,
    publicDir: false,
    plugins: [react(), {
      name: 'wedding-public-code-only',
      async generateBundle() {
        for (const fileName of ['content/wedding.json', 'content/gifts.json', 'favicon.svg']) {
          this.emitFile({type: 'asset', fileName, source: await readFile(resolve(project, 'public', fileName), 'utf8')});
        }
        this.emitFile({type: 'asset', fileName: '.nojekyll', source: ''});
      },
    }],
    resolve: {alias: {'@': project}},
    define: {
      'process.env.NEXT_PUBLIC_API_BASE_URL': JSON.stringify(apiBase),
      'process.env.NEXT_PUBLIC_MEDIA_BASE_URL': JSON.stringify(mediaBase),
      'process.env.NEXT_PUBLIC_SITE_BASE_PATH': JSON.stringify(base),
    },
    build: {
      outDir: resolve(project, 'dist-pages'),
      emptyOutDir: true,
      sourcemap: false,
      rolldownOptions: {input: {
        wedding: resolve(project, 'static-app/index.html'),
        admin: resolve(project, 'static-app/admin/index.html'),
      }},
    },
  };
});
