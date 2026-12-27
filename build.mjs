// Menggabungkan seluruh aplikasi menjadi satu berkas HTML yang bisa dibuka langsung tanpa server.
import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'node:fs';
const o = { bundle: true, minify: true, write: false, loader: { '.jpg': 'dataurl', '.woff2': 'dataurl' }, legalComments: 'none' };
const js = (await build({ ...o, entryPoints: ['src/main.js'], format: 'iife' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = (await build({ ...o, entryPoints: ['src/gaya.css'] })).outputFiles[0].text;
const html = readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
for (const f of ['Denah Perumahan.html', 'index.html']) writeFileSync(f, html);   // index.html untuk GitHub Pages
console.log('Denah Perumahan.html', (js.length / 1e6).toFixed(2), 'MB');
