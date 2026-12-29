// Packs the built room into ONE self-contained HTML file, for places that
// only take a single page (a Muse Space, for example). Everything is
// embedded: code, styles, window images and the doll. The doll goes in as
// base64 text because such pages often block relative paths, fetch() and
// blob: URLs, which leaves the doll missing or white.
import { build } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = process.argv[2] || `${root}dist-single/muse-furball-room.html`;

const { output } = await build({
  root, base: './', logLevel: 'warn',
  build: { write: false, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5, cssCodeSplit: false,
    minify: false, // readable, so that people and their assistants can see what the page does
    // plain script, because a Muse Space does not run type="module"
    rollupOptions: { output: { format: 'iife' } } },
});
const js = output.find((f) => f.type === 'chunk').code;
const css = output.find((f) => f.fileName.endsWith('.css')).source;
const doll = await readFile(`${root}public/assets/maoqiu-3d.glb`, 'base64').then((t) => t.replace(/.{1,120}/g, '$&\n')); // short lines, easier to open and copy

let html = await readFile(`${root}index.html`, 'utf8');
const swap = (find, put) => {
  if (!html.includes(find)) throw new Error(`index.html no longer contains ${find}`);
  html = html.replace(find, () => put);
};
// Which version this is, in the page and as a small file next to it, so that a
// room can be compared with the newest one without reading the whole page.
const version = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
swap('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="furball-room-version" content="${version}">`);
swap('</head>', `<style>${css}</style>\n</head>`);
swap('<script type="module" src="/src/main.js"></script>',
  `<!-- the 3D doll (room/public/assets/maoqiu-3d.glb) as text, data only -->\n<script id="doll-glb" type="text/plain">${doll}</script>\n` +
  `<script>${js.replaceAll('</script', '<\\/script')}</script>`);

await mkdir(new URL('.', `file:///${out.replaceAll('\\', '/')}`), { recursive: true });
await writeFile(out, html);
await writeFile(new URL('version.txt', `file:///${out.replaceAll('\\', '/')}`), `${version}\n`);
console.log(`${out} (${(html.length / 1e6).toFixed(1)} MB)`);
