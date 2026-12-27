// Dua tipe rumah lengkap dengan denah ruang, dinding, perabot, tangga, dan data tabrakan.
// Koordinat rumah: u = lebar (0..W), v = kedalaman dari muka (0..D), y = 0 di muka tanah kapling.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { TIPE } from './site.js';

export const F1 = .6, F2 = 3.8, T = .15;           // lantai 1, lantai 2 (m di atas tanah kapling), tebal dinding
const PALET = [
  { dinding: '#f3efe6', aksen: '#b5603c', atap: '#a9452c', kayu: '#8a5a36', pintu: '#6f4427' },
  { dinding: '#f0ece2', aksen: '#5d7a63', atap: '#59524e', kayu: '#9a6a40', pintu: '#7b4c2b' },
  { dinding: '#f5f0e4', aksen: '#d19a3f', atap: '#8d3b28', kayu: '#7d5030', pintu: '#5f3a22' },
];

export const RUANG = {
  A: [
    { lt: 1, n: 'Kamar orang tua', r: [0, 0, 3.6, 3.5], p: [2.7, 2.35, -.9] },
    { lt: 1, n: 'Ruang tamu', r: [3.6, 0, 9, 3.3], p: [4.6, 2.6, 1.1] },
    { lt: 1, n: 'Ruang keluarga', r: [3.6, 3.3, 9, 6.5], p: [4.4, 5.9, 1.9] },
    { lt: 1, n: 'Dapur & makan', r: [3.6, 6.5, 9, 10], p: [4.3, 7.1, 2.3], lantai: 'ubin' },
    { lt: 1, n: 'Tangga', r: [0, 3.5, 3.6, 5.8], p: [4.3, 4.5, -1.75] },
    { lt: 1, n: 'Kamar mandi', r: [0, 5.8, 2, 7.8], p: [1.6, 7.1, -.75], lantai: 'ubin', kecil: 1 },
    { lt: 1, n: 'Lorong', r: [2, 5.8, 3.6, 7.8], p: [3, 6.4, 3.1], kecil: 1 },
    { lt: 1, n: 'Ruang cuci', r: [0, 7.8, 3.6, 10], p: [3, 8.9, -1.2], lantai: 'ubin' },
    { lt: 2, n: 'Kamar anak 1', r: [0, 0, 3.6, 3.5], p: [2.7, 2.4, -.8] },
    { lt: 2, n: 'Selasar balkon', r: [3.6, 0, 5, 3.5], p: [4.3, 2.8, 0], kecil: 1 },
    { lt: 2, n: 'Kamar anak 2', r: [5, 0, 9, 3.5], p: [5.9, 2.7, .9] },
    { lt: 2, n: 'Ruang keluarga atas', r: [3.6, 3.5, 9, 6.7], p: [4.2, 6, 1.1] },
    { lt: 2, n: 'Kamar mandi atas', r: [0, 5.8, 3.6, 7.8], p: [3, 6.4, -1.9], lantai: 'ubin' },
    { lt: 2, n: 'Kamar utama', r: [3.6, 6.7, 9, 10], p: [4.3, 7.6, 2.1] },
    { lt: 2, n: 'Kamar mandi utama', r: [0, 7.8, 3.6, 10], p: [3, 8.7, -1.6], lantai: 'ubin' },
    { lt: 2, n: 'Balkon', r: [3.6, -1.7, 9, 0], p: [4.4, -.6, .5], luar: 1 },
  ],
  B: [
    { lt: 1, n: 'Kamar utama', r: [0, 0, 4, 3.8], p: [3.2, 2.7, -.9] },
    { lt: 1, n: 'Ruang tamu', r: [4, 0, 7.6, 3.6], p: [4.6, 3.1, .8] },
    { lt: 1, n: 'Kamar anak 1', r: [7.6, 0, 11, 3.6], p: [8.2, 2.8, .9] },
    { lt: 1, n: 'Ruang keluarga', r: [4, 3.6, 11, 7.2], p: [4.7, 6.5, 1.3] },
    { lt: 1, n: 'Kamar mandi utama', r: [0, 3.8, 2.2, 5.8], p: [1.3, 4.4, -2.6], lantai: 'ubin', kecil: 1 },
    { lt: 1, n: 'Gudang', r: [2.2, 3.8, 4, 5.8], p: [3.5, 4.9, -1.57], kecil: 1 },
    { lt: 1, n: 'Kamar anak 2', r: [0, 5.8, 4, 8.9], p: [3.3, 6.5, -2.2] },
    { lt: 1, n: 'Dapur & makan', r: [4, 7.2, 11, 11], p: [4.7, 7.9, 2.2], lantai: 'ubin' },
    { lt: 1, n: 'Kamar mandi', r: [0, 8.9, 2.2, 11], p: [1.7, 9.8, -1.2], lantai: 'ubin', kecil: 1 },
    { lt: 1, n: 'Ruang cuci', r: [2.2, 8.9, 4, 11], p: [3.5, 9.7, -2.6], lantai: 'ubin', kecil: 1 },
  ],
};
// p = [u, v, arah]; arah 0 menghadap muka rumah (−v), π/2 ke +u, π ke belakang

/* ---------- dinding dengan bukaan ----------
   bukaan: {c: pusat, w: lebar, j: 'pintu'|'jendela'|'geser'|'los', s: ambang bawah, h: tinggi atas, b: arah daun} */
const DINDING = {
  A: [
    // lantai 1
    { lt: 1, a: [0, 0], b: [9, 0], o: [{ c: 1.8, w: 1.9, j: 'jendela' }, { c: 5.1, w: 1.05, j: 'pintu', utama: 1 }, { c: 7.4, w: 2.2, j: 'jendela', s: .5 }] },
    { lt: 1, a: [0, 0], b: [0, 10], o: [{ c: 1.75, w: 1.1, j: 'jendela' }, { c: 6.8, w: .7, j: 'jendela', s: 1.7 }, { c: 9.2, w: .85, j: 'pintu', b: 1 }] },
    { lt: 1, a: [9, 0], b: [9, 10], o: [{ c: 4.9, w: 2, j: 'jendela' }, { c: 8.3, w: 1.6, j: 'jendela', s: 1.15 }] },
    { lt: 1, a: [0, 10], b: [9, 10], o: [{ c: 6, w: 2.4, j: 'geser' }] },
    { lt: 1, a: [3.6, 0], b: [3.6, 3.5], o: [{ c: 2.9, w: .85, j: 'pintu', b: -1 }] },
    { lt: 1, a: [0, 3.5], b: [3.6, 3.5] }, { lt: 1, a: [0, 5.8], b: [3.6, 5.8] },
    { lt: 1, a: [2, 5.8], b: [2, 7.8], o: [{ c: 6.8, w: .75, j: 'pintu', b: -1 }] },
    { lt: 1, a: [0, 7.8], b: [3.6, 7.8], o: [{ c: 2.8, w: .8, j: 'pintu', b: 1 }] },
    { lt: 1, a: [3.6, 7.8], b: [3.6, 10] },
    // lantai 2
    { lt: 2, a: [0, 0], b: [9, 0], o: [{ c: 1.8, w: 1.9, j: 'jendela' }, { c: 4.3, w: .9, j: 'geser' }, { c: 7, w: 2, j: 'jendela' }] },
    { lt: 2, a: [0, 0], b: [0, 10], o: [{ c: 1.75, w: 1.1, j: 'jendela' }, { c: 4.65, w: 1.1, j: 'jendela' }, { c: 6.8, w: .7, j: 'jendela', s: 1.7 }, { c: 8.9, w: .7, j: 'jendela', s: 1.7 }] },
    { lt: 2, a: [9, 0], b: [9, 10], o: [{ c: 1.75, w: 1.3, j: 'jendela' }, { c: 5.1, w: 2, j: 'jendela' }, { c: 8.3, w: 1.4, j: 'jendela', s: 1.25 }] },
    { lt: 2, a: [0, 10], b: [9, 10], o: [{ c: 6.4, w: 2.4, j: 'jendela' }] },
    { lt: 2, a: [3.6, 0], b: [3.6, 3.5], o: [{ c: 2.8, w: .85, j: 'pintu', b: -1 }] },
    { lt: 2, a: [5, 0], b: [5, 3.5] },
    { lt: 2, a: [0, 3.5], b: [3.6, 3.5] },
    { lt: 2, a: [5, 3.5], b: [9, 3.5], o: [{ c: 5.65, w: .85, j: 'pintu', b: -1 }] },
    { lt: 2, a: [0, 5.8], b: [3.6, 5.8] },
    { lt: 2, a: [3.6, 5.8], b: [3.6, 10], o: [{ c: 6.23, w: .7, j: 'pintu', b: -1 }, { c: 8.8, w: .75, j: 'pintu', b: -1 }] },
    { lt: 2, a: [0, 7.8], b: [3.6, 7.8] },
    { lt: 2, a: [3.6, 6.7], b: [9, 6.7], o: [{ c: 4.5, w: .9, j: 'pintu', b: 1 }] },
  ],
  B: [
    { lt: 1, a: [0, 0], b: [11, 0], o: [{ c: 2, w: 2, j: 'jendela' }, { c: 5, w: 1.05, j: 'pintu', utama: 1 }, { c: 6.65, w: 1.1, j: 'jendela', s: .5 }, { c: 9.3, w: 1.9, j: 'jendela' }] },
    { lt: 1, a: [0, 0], b: [0, 11], o: [{ c: 1.9, w: 1.2, j: 'jendela' }, { c: 4.8, w: .7, j: 'jendela', s: 1.7 }, { c: 7.3, w: 1.6, j: 'jendela' }, { c: 9.95, w: .7, j: 'jendela', s: 1.7 }] },
    { lt: 1, a: [11, 0], b: [11, 11], o: [{ c: 1.8, w: 1.3, j: 'jendela' }, { c: 5.4, w: 2.2, j: 'jendela' }, { c: 9, w: 1.6, j: 'jendela', s: 1.15 }] },
    { lt: 1, a: [0, 11], b: [11, 11], o: [{ c: 3.1, w: .7, j: 'jendela', s: 1.7 }, { c: 6, w: 2.4, j: 'geser' }] },
    { lt: 1, a: [4, 0], b: [4, 11], o: [{ c: 3.1, w: .85, j: 'pintu', b: -1 }, { c: 4.9, w: .8, j: 'pintu', b: -1 }, { c: 6.45, w: .85, j: 'pintu', b: -1 }, { c: 9.9, w: .9, j: 'los' }] },
    { lt: 1, a: [0, 3.8], b: [4, 3.8], o: [{ c: 1.1, w: .75, j: 'pintu', b: 1 }] },
    { lt: 1, a: [2.2, 3.8], b: [2.2, 5.8] }, { lt: 1, a: [0, 5.8], b: [4, 5.8] }, { lt: 1, a: [0, 8.9], b: [4, 8.9] },
    { lt: 1, a: [2.2, 8.9], b: [2.2, 11], o: [{ c: 9.9, w: .75, j: 'pintu', b: -1 }] },
    { lt: 1, a: [7.6, 0], b: [7.6, 3.6] },
    { lt: 1, a: [7.6, 3.6], b: [11, 3.6], o: [{ c: 8.25, w: .85, j: 'pintu', b: -1 }] },
  ],
};

/* ---------- perabot: [jenis, lantai, u, v, putaran×90°, opsi] ----------
   putaran 0 = muka perabot ke +v; 1 = ke +u; 2 = ke −v; 3 = ke −u */
const PERABOT = {
  A: [
    ['ranjang', 1, 1.12, 1.55, 1, { w: 1.4, sprei: '#7fa3a0' }], ['lemari', 1, 1.1, 3.1, 2, { w: 1.8 }],
    ['karpet', 1, 7.2, 1.75, 0, { w: 2.6, d: 2 }], ['sofa', 1, 8.4, 1.75, 3, { w: 2.1, c: '#c8744f' }], ['mejaRendah', 1, 7.1, 1.75, 1], ['pot', 1, 8.6, .4, 0],
    ['sekat', 1, 7.95, 3.3, 0, { w: 1.95 }],
    ['karpet', 1, 7.4, 4.75, 0, { w: 2.4, d: 1.8 }], ['tv', 1, 7.9, 3.63, 0], ['sofa', 1, 7.7, 6.02, 2, { w: 2.2, c: '#6b8794' }],
    ['dapur', 1, 8.62, 8.35, 3, { w: 3 }], ['makan', 1, 5.75, 8.1, 0], ['lampuGantung', 1, 5.75, 8.1, 0],
    ['kloset', 1, .42, 7.3, 1], ['wastafel', 1, 1.3, 6.1, 0], ['pancuran', 1, .42, 6.25, 0],
    ['mesinCuci', 1, .95, 8.2, 0], ['mejaCuci', 1, 2.6, 9.6, 2, { w: 1.6 }],
    ['ranjang', 2, 1.12, 1, 1, { w: 1.2, sprei: '#e0a458' }], ['lemari', 2, 1.1, 3.1, 2, { w: 1.6 }],
    ['pot', 2, 4.75, .35, 0],
    ['ranjang', 2, 7.88, 1.6, 3, { w: 1.2, sprei: '#c77d8e' }], ['meja', 2, 7.9, 3.1, 2, { w: 1.3 }], ['lemari', 2, 5.42, 1.15, 1, { w: 1.4 }],
    ['karpet', 2, 7.2, 5.1, 0, { w: 2.4, d: 2 }], ['sofa', 2, 8.4, 5.1, 3, { w: 2, c: '#8fa37c' }], ['rak', 2, 7, 3.78, 0, { w: 1.8 }],
    ['ranjang', 2, 7.85, 8.4, 3, { w: 1.8, sprei: '#5f7f95' }], ['lemari', 2, 6.75, 7.08, 0, { w: 1.7 }], ['mejaRias', 2, 4.35, 9.68, 2, { w: 1.1 }],
    ['kloset', 2, .42, 7.3, 1], ['wastafel', 2, 1.9, 6.1, 0], ['pancuran', 2, .42, 6.25, 0],
    ['kloset', 2, .42, 8.35, 1], ['wastafel', 2, 1.7, 9.7, 2], ['pancuran', 2, .42, 9.5, 0],
    ['kursiTeras', 2, 7.6, -.85, 0], ['kursiTeras', 1, 7.8, -.8, 0, { y: -.15 }],
  ],
  B: [
    ['ranjang', 1, 1.15, 1.3, 1, { w: 1.8, sprei: '#5f7f95' }], ['lemari', 1, 2.75, 3.42, 2, { w: 1.2 }],
    ['karpet', 1, 6.3, 1.9, 0, { w: 1.9, d: 1.9 }], ['sofa', 1, 7.02, 1.95, 3, { w: 1.9, c: '#c8744f' }], ['mejaRendah', 1, 5.95, 1.95, 1],
    ['ranjang', 1, 9.88, 1.1, 3, { w: 1.2, sprei: '#e0a458' }], ['lemari', 1, 10.1, 3.2, 2, { w: 1.5 }],
    ['karpet', 1, 8.3, 5.4, 0, { w: 2.4, d: 2.2 }], ['sofa', 1, 8.3, 6.55, 2, { w: 2.2, c: '#6b8794' }], ['tv', 1, 9.7, 3.95, 0], ['mejaRendah', 1, 8.3, 5.35, 0], ['pot', 1, 10.6, 6.7, 0],
    ['kloset', 1, .42, 5.3, 1], ['wastafel', 1, 1.6, 5.5, 2], ['pancuran', 1, .42, 4.25, 0],
    ['rak', 1, 3.1, 5.55, 2, { w: 1.4 }],
    ['ranjang', 1, 1.12, 8.1, 1, { w: 1.2, sprei: '#c77d8e' }], ['meja', 1, 1, 6.2, 0, { w: 1.2 }],
    ['dapur', 1, 10.62, 9.1, 3, { w: 3.2 }], ['makan', 1, 7.7, 9.1, 0], ['lampuGantung', 1, 7.7, 9.1, 0],
    ['kloset', 1, .42, 10.5, 1], ['wastafel', 1, 1.3, 9.2, 0], ['pancuran', 1, .42, 9.35, 0],
    ['mesinCuci', 1, 3.1, 10.6, 2],
    ['kursiTeras', 1, 6.9, -.8, 0, { y: -.15 }],
  ],
};
// ukuran tapak untuk tabrakan [lebar, dalam, tinggi]
const TAPAK = { ranjang: o => [o.w + .1, 2.05, .6], lemari: o => [o.w, .58, 2.1], sofa: o => [o.w, .9, .8], mejaRendah: () => [1, .55, .42], sekat: o => [o.w, .1, 2.4],
  tv: () => [1.7, .4, 1], dapur: o => [o.w, .62, .9], makan: () => [1.7, 1.5, .8], kloset: () => [.42, .65, .8], wastafel: () => [.6, .45, .9],
  mesinCuci: () => [.62, .62, .9], mejaCuci: o => [o.w, .55, .9], meja: o => [o.w, .6, .8], rak: o => [o.w, .32, 1.8], mejaRias: o => [o.w, .45, .8], pot: () => [.4, .4, .8], kursiTeras: () => [1.7, .7, .7] };

const buatPerabot = {
  ranjang(b, o) { const w = o.w; b.r('kayu', '#a87a50', 0, .18, 0, w + .08, .2, 2.05, .03); b.r('cat', '#fbf8f1', 0, .4, .02, w, .26, 1.96, .09); b.r('cat', o.sprei, 0, .44, .32, w + .05, .24, 1.36, .09);
    b.r('kayu', '#8f6440', 0, .55, -1.0, w + .1, 1, .07, .03); const n = w > 1.3 ? 2 : 1; for (let i = 0; i < n; i++) b.r('cat', '#ffffff', n === 1 ? 0 : (i - .5) * w * .48, .58, -.68, w / n * .8, .15, .42, .07); },
  lemari(b, o) { b.r('kayu', '#b98d61', 0, 1.05, 0, o.w, 2.1, .56, .015); const n = Math.round(o.w / .55); for (let i = 0; i < n; i++) { const x = (i + .5) * o.w / n - o.w / 2; b.r('kayu', '#cfa679', x, 1.06, .285, o.w / n - .03, 2, .02, .008); b.k('logam', '#3a3a3a', x + (i % 2 ? -1 : 1) * (o.w / n / 2 - .07), 1.05, .305, .015, .25, .02); } },
  sofa(b, o) { const w = o.w; b.r('cat', o.c, 0, .24, 0, w, .3, .88, .07); b.r('cat', o.c, 0, .52, -.34, w, .6, .22, .09); for (const s of [-1, 1]) b.r('cat', o.c, s * (w / 2 - .1), .4, .02, .2, .42, .86, .08);
    for (const s of [-1, 1]) b.r('cat', o.c, s * (w - .4) / 4, .44, .06, (w - .44) / 2, .18, .64, .06); b.r('cat', '#f2e2c4', -w / 2 + .42, .66, -.12, .4, .36, .14, .06, [-.3, .1, 0]); b.r('cat', '#e9c46a', w / 2 - .42, .66, -.12, .38, .34, .14, .06, [-.3, -.1, 0]); },
  mejaRendah(b) { b.r('kayu', '#9c6d43', 0, .38, 0, 1, .06, .55, .025); for (const x of [-.4, .4]) for (const z of [-.18, .18]) b.k('logam', '#2e2e2e', x, .18, z, .035, .36, .035); b.t('cat', '#e7e0d2', .15, .45, 0, .05, .07, .09); b.k('cat', '#4f7d8c', -.2, .425, .03, .25, .03, .18); },
  karpet(b, o) { b.r('cat', '#e2d4b8', 0, .012, 0, o.w, .02, o.d, .009); b.r('cat', '#b86f4c', 0, .016, 0, o.w - .3, .02, o.d - .3, .009); b.r('cat', '#e9dcc3', 0, .02, 0, o.w - .44, .02, o.d - .44, .009); },
  tv(b) { b.r('kayu', '#a87a50', 0, .24, 0, 1.7, .4, .38, .02); b.r('kilap', '#16181b', 0, 1.02, -.12, 1.35, .78, .05, .015); b.k('cat', '#24435a', 0, 1.02, -.09, 1.28, .71, .01); b.k('logam', '#222222', 0, .53, -.12, .3, .2, .05); },
  sekat(b, o) { b.k('kayu', '#8f6440', 0, .05, 0, o.w, .1, .1); b.k('kayu', '#8f6440', 0, 2.95, 0, o.w, .1, .1); const n = Math.round(o.w / .16); for (let i = 0; i <= n; i++) b.k('kayu', '#a87a50', -o.w / 2 + i * o.w / n, 1.5, 0, .045, 2.85, .09); },
  dapur(b, o) { const w = o.w; b.k('cat', '#5c7466', .3, .45, 0, w - .6, .86, .56); b.k('kilap', '#e9e4da', .3, .9, 0, w - .6, .04, .62); const n = 4; for (let i = 0; i < n; i++) b.r('cat', '#6b8575', .3 - (w - .6) / 2 + (i + .5) * (w - .6) / n, .45, .285, (w - .6) / n - .03, .78, .02, .008);
    b.r('logam', '#c9cdd0', -w / 2 + .3, .92, 0, .58, 1.84, .6, .03); b.k('cat', '#7d8284', -w / 2 + .3, 1.2, .305, .56, .012, .01); b.k('kilap', '#17181a', .1, .926, .02, .58, .015, .42); for (const x of [-.04, .24]) b.t('logam', '#3f4143', x, .94, .02, .09, .09, .02); b.k('logam', '#b9bec1', .95, .925, .02, .5, .012, .36); b.t('logam', '#b9bec1', .95, 1.05, -.2, .015, .015, .26);
    b.k('kayu', '#b98d61', .3, 2.62, -.13, w - .6, .5, .32); },
  makan(b) { b.r('kayu', '#a87a50', 0, .74, 0, 1.6, .05, .85, .02); for (const x of [-.68, .68]) for (const z of [-.33, .33]) b.k('kayu', '#8f6440', x, .36, z, .06, .72, .06);
    for (const s of [-1, 1]) for (const x of [-.4, .4]) { b.r('cat', '#d8c3a0', x, .45, s * .6, .42, .06, .42, .025); b.r('kayu', '#8f6440', x, .72, s * .8, .42, .42, .04, .015); for (const a of [-.17, .17]) for (const c of [-.17, .17]) b.k('kayu', '#8f6440', x + a, .21, s * .6 + c, .035, .42, .035); }
    b.t('cat', '#f2ede2', 0, .8, 0, .17, .09, .08); for (const [x, z, c] of [[-.05, .03, '#e08a3a'], [.06, 0, '#d8b23c'], [0, -.06, '#7ba34a']]) b.s('cat', c, x, .87, z, .055, 8); },
  lampuGantung(b) { b.t('logam', '#333333', 0, 2.5, 0, .008, .008, 1); b.t('cat', '#c8744f', 0, 1.95, 0, .06, .22, .18, 16); b.s('lampu', '#ffe2ae', 0, 1.87, 0, .07, 10); },
  kloset(b) { b.r('kilap', '#ffffff', 0, .2, .06, .36, .4, .5, .1); b.r('kilap', '#ffffff', 0, .56, -.22, .38, .36, .18, .04); b.r('kilap', '#f0f0f0', 0, .42, .08, .37, .04, .46, .02); },
  wastafel(b) { b.k('kayu', '#a87a50', 0, .4, 0, .58, .76, .4); b.r('kilap', '#ffffff', 0, .84, .01, .6, .12, .44, .04); b.t('logam', '#c4c9cc', 0, .99, -.12, .014, .014, .2); b.k('cermin', '#cfe0e6', 0, 1.55, -.2, .5, .75, .02); },
  pancuran(b) { b.t('logam', '#c4c9cc', -.12, 1.55, -.28, .012, .012, 1.1); b.t('logam', '#c4c9cc', -.12, 2.1, -.16, .09, .09, .02); b.r('cat', '#3f86a8', .16, .2, -.05, .3, .4, .3, .05); },
  mesinCuci(b) { b.r('kilap', '#f7f7f5', 0, .44, 0, .6, .86, .6, .03); b.t('logam', '#8c9498', 0, .42, .3, .2, .2, .03, 20, [Math.PI / 2, 0, 0]); b.t('kilap', '#23303a', 0, .42, .315, .15, .15, .03, 20, [Math.PI / 2, 0, 0]); },
  mejaCuci(b, o) { b.k('cat', '#d8d3c7', 0, .43, 0, o.w, .84, .5); b.k('kilap', '#efebe2', 0, .87, 0, o.w + .04, .04, .55); b.k('logam', '#b0b6b9', .3, .895, 0, .55, .012, .38); },
  meja(b, o) { b.r('kayu', '#b98d61', 0, .74, 0, o.w, .04, .58, .015); for (const s of [-1, 1]) b.k('kayu', '#a87a50', s * (o.w / 2 - .03), .36, 0, .04, .72, .54); b.k('kilap', '#1c1e21', 0, 1, -.12, .5, .32, .02); b.r('cat', '#4f7d8c', 0, .46, .55, .44, .07, .42, .03); b.r('cat', '#4f7d8c', 0, .75, .75, .42, .45, .05, .02); b.t('logam', '#333333', 0, .22, .55, .02, .15, .44); },
  mejaRias(b, o) { b.r('kayu', '#b98d61', 0, .4, 0, o.w, .76, .42, .015); b.t('cermin', '#cfe0e6', 0, 1.3, -.17, .34, .34, .02, 28, [Math.PI / 2, 0, 0]); },
  rak(b, o) { const w = o.w; for (const s of [-1, 1]) b.k('kayu', '#8f6440', s * (w / 2 - .015), .9, 0, .03, 1.8, .3); for (let i = 0; i < 5; i++) b.k('kayu', '#a87a50', 0, .03 + i * .44, 0, w, .03, .3);
    const c = ['#c8744f', '#4f7d8c', '#e0a458', '#6f8f6a', '#efe6d4', '#8c4a4a']; for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) if ((i * 5 + k * 3) % 4) b.k('cat', c[(i * 2 + k) % 6], -w / 2 + .12 + k * (w - .24) / 9, .045 + i * .44 + .13 + ((k * 7) % 3) * .02, 0, .06, .26 + ((k * 7) % 3) * .04, .2); },
  pot(b) { b.t('cat', '#d9cdb8', 0, .17, 0, .18, .13, .34); for (let i = 0; i < 9; i++) { const a = i * 2.4; b.s('cat', i % 2 ? '#4f8a45' : '#68a353', Math.cos(a) * .13, .55 + (i % 4) * .13, Math.sin(a) * .13, .13, 7); } },
  kursiTeras(b) { for (const s of [-1, 1]) { b.r('kayu', '#a87a50', s * .55, .4, 0, .55, .05, .5, .02); b.r('kayu', '#8f6440', s * .55, .66, -.24, .55, .48, .04, .015, [-.15, 0, 0]); for (const a of [-.23, .23]) for (const c of [-.2, .2]) b.k('kayu', '#8f6440', s * .55 + a, .2, c, .04, .4, .04); } b.t('kayu', '#a87a50', 0, .42, 0, .22, .22, .03); b.t('logam', '#333333', 0, .2, 0, .02, .14, .4); },
};

export function bangun(tipe, ip = 0) {
  const P = PALET[ip], { W, D } = TIPE[tipe], dua = tipe === 'A';
  const L = { l1: new Kit(), l2: new Kit(), atap: new Kit(), i1: new Kit(), i2: new Kit(), luar: new Kit() };
  const kol = [], pijak = [];                 // kotak penghalang & bidang pijak
  const X = u => u - W / 2;
  const isi = (k, m, w, u0, y0, v0, u1, y1, v1) => k.isi(m, w, X(u0), y0, v0, X(u1), y1, v1);
  const halang = (u0, v0, u1, v1, y0, y1) => kol.push([Math.min(u0, u1), Math.min(v0, v1), Math.max(u0, u1), Math.max(v0, v1), y0, y1]);
  const injak = (u0, v0, u1, v1, y) => pijak.push([u0, v0, u1, v1, y]);
  const h1 = dua ? 3 : 3.1;
  const y0 = lt => lt === 1 ? F1 : F2, hh = lt => lt === 1 ? h1 : 2.85;

  /* pondasi & lantai */
  isi(L.l1, 'batu', '#a39d92', -.1, 0, -.1, W + .1, F1 - .05, D + .1);
  injak(-.1, -.1, W + .1, D + .1, F1);
  const alas = (r, lt) => { const [a, b, c, d] = r.r, y = y0(lt), k = lt === 1 ? L.l1 : L.l2; const e = v => v; isi(k, r.lantai || 'papan', r.lantai ? '#e6e2d8' : '#c99f6d', e(a), y - .05, e(b), c, y, d); };
  RUANG[tipe].filter(r => !r.luar && !(r.lt === 2 && r.n === 'Tangga')).forEach(r => alas(r, r.lt));
  if (dua) {                                     // pelat lantai 2 dengan lubang tangga
    const s = (a, b, c, d) => isi(L.l2, 'cat', '#f4f1ea', a, F2 - .2, b, c, F2 - .05, d);
    s(-.08, -.08, 3.6, 3.5); s(-.08, 5.8, 3.6, 10.08); s(3.6, -.08, 9.08, 10.08);
    injak(0, 0, 3.6, 3.5, F2); injak(0, 5.8, 3.6, 10, F2); injak(3.6, 0, 9, 10, F2);
    isi(L.l2, 'cat', P.aksen, -.1, F2 - .26, -.1, 9.1, F2 - .02, -.02);
  }

  /* dinding */
  for (const w of DINDING[tipe]) {
    const k = w.lt === 1 ? L.l1 : L.l2, y = y0(w.lt), H = hh(w.lt), sepU = w.a[1] === w.b[1], tetap = sepU ? w.a[1] : w.a[0];
    const s0 = sepU ? w.a[0] : w.a[1], s1 = sepU ? w.b[0] : w.b[1], luar = sepU ? (tetap === 0 || tetap === D) : (tetap === 0 || tetap === W);
    const t2 = T / 2, seg = (a, b, ya, yb, m = 'cat', c = P.dinding, tt = t2, ge = 0) => sepU ? isi(k, m, c, a, y + ya, tetap - tt + ge, b, y + yb, tetap + tt + ge) : isi(k, m, c, tetap - tt + ge, y + ya, a, tetap + tt + ge, y + yb, b);
    const blok = (a, b, ya = 0, yb = H) => sepU ? halang(a, tetap - t2, b, tetap + t2, y + ya, y + yb) : halang(tetap - t2, a, tetap + t2, b, y + ya, y + yb);
    let c = s0 - (luar || s0 === 0 ? t2 : 0);
    const akhir = s1 + (luar ? t2 : 0);
    for (const o of [...(w.o || [])].sort((p, q) => p.c - q.c)) {
      const a = o.c - o.w / 2, b = o.c + o.w / 2, top = o.j === 'los' ? 2.3 : o.j === 'geser' ? 2.35 : o.j === 'pintu' ? 2.15 : 2.3, sill = o.j === 'jendela' ? (o.s ?? .9) : 0;
      seg(c, a, 0, H); blok(c, a); seg(a, b, top, H);
      if (sill) { seg(a, b, 0, sill); blok(a, b); }
      if (o.j !== 'los') {                       // kusen
        const kc = luar ? '#37302b' : P.kayu, kt = t2 + .02;
        seg(a, a + .05, sill, top, 'kayu', kc, kt); seg(b - .05, b, sill, top, 'kayu', kc, kt); seg(a, b, top - .05, top, 'kayu', kc, kt);
        if (sill) seg(a - .04, b + .04, sill - .04, sill + .01, 'batu', '#cfc8ba', t2 + .06);
      }
      if (o.j === 'jendela') { seg(a + .05, b - .05, sill, top - .05, 'kaca', '#bcd9e2', .012); const n = Math.max(1, Math.round(o.w / .75)); for (let i = 1; i < n; i++) seg(a + i * o.w / n - .02, a + i * o.w / n + .02, sill, top - .05, 'kayu', '#37302b', .03); if (o.w >= 1.5 && luar && !(sill > 1)) seg(a, b, top - .45, top - .42, 'kayu', '#37302b', .025); }
      if (o.j === 'geser') { const m = o.w > 1.5 ? (a + b) / 2 : b - .08; if (o.w > 1.5) { seg(m, b - .05, .03, top - .05, 'kaca', '#bcd9e2', .012, .02); seg(m, m + .05, 0, top - .05, 'kayu', '#37302b', .03, .02); blok(m, b); } else seg(m, b - .05, .03, top - .05, 'kayu', '#37302b', .03); }
      if (o.j === 'pintu') {                     // daun pintu terbuka ±80°
        const arah = o.b ?? 1, lw = o.w - .1, sud = 1.38, wrn = o.utama ? P.pintu : '#c6a077';
        const hx = a + .06, dx = Math.cos(sud) * lw / 2, dz = Math.sin(sud) * lw / 2 * arah;
        if (sepU) k.kotak('kayu', wrn, X(hx + dx), y + 1.06, tetap + dz, lw, 2.06, .045, [0, -sud * arah, 0]);
        else k.kotak('kayu', wrn, X(tetap + dz), y + 1.06, hx + dx, .045, 2.06, lw, [0, sud * arah, 0]);
      }
      c = b;
    }
    seg(c, akhir, 0, H); blok(c, akhir);
  }

  /* tangga (Tipe 180): bordes di sisi kiri, 18 tanjakan × 17,8 cm */
  if (dua) {
    const r = (F2 - F1) / 18, tr = .3, k = L.l1;
    const anak = (u0, u1, v0, v1, y) => { isi(k, 'cat', '#efe9dd', u0, F1, v0, u1, y - .04, v1); isi(k, 'papan', '#b98650', u0 - .02, y - .04, v0, u1 + .02, y, v1); injak(u0, v0, u1, v1, y); halang(u0, v0, u1, v1, F1, y); };
    for (let i = 1; i <= 8; i++) anak(3.6 - i * tr, 3.6 - (i - 1) * tr, 3.58, 4.62, F1 + i * r);
    anak(.08, 1.2, 3.58, 5.72, F1 + 9 * r);
    for (let i = 1; i <= 8; i++) anak(1.2 + (i - 1) * tr, 1.2 + i * tr, 4.68, 5.72, F1 + (9 + i) * r);
    // pagar lubang tangga
    isi(L.l2, 'kayu', P.kayu, 3.57, F2 + .92, 3.55, 3.63, F2 + .98, 4.65); for (let v = 3.62; v < 4.66; v += .13) isi(L.l2, 'logam', '#2d2d2d', 3.59, F2, v, 3.61, F2 + .92, v + .02);
    halang(3.55, 3.5, 3.65, 4.66, F2, F2 + 1);
    // pegangan di antara dua jalur
    k.kotak('kayu', P.kayu, X(2.4), F1 + 4.5 * r + .9, 4.65, 2.78, .05, .05, [0, 0, -Math.atan(r / tr)]);
    k.kotak('kayu', P.kayu, X(2.4), F1 + 13.5 * r + .9, 4.65, 2.78, .05, .05, [0, 0, Math.atan(r / tr)]);
    for (let i = 0; i < 9; i++) isi(k, 'logam', '#2d2d2d', 1.24 + i * .28, F1 + (9 - i) * r - .2, 4.64, 1.26 + i * .28, F1 + (9 + i) * r + 1, 4.66);
  }

  /* teras, balkon, undakan */
  const [ta, tb] = dua ? [3.6, 9] : [3.8, 7.7];
  isi(L.l1, 'batu', '#a39d92', ta, 0, -1.7, tb, F1 - .19, -.1); isi(L.l1, 'ubin', '#d9d2c4', ta, F1 - .19, -1.7, tb, F1 - .15, -.1); injak(ta, -1.7, tb, -.05, F1 - .15);
  isi(L.l1, 'ubin', '#cfc7b8', ta + .5, 0, -2.05, ta + 2.3, .22, -1.7); injak(ta + .5, -2.05, ta + 2.3, -1.7, .22);
  for (const u of dua ? [3.75, 8.85] : [3.95, 7.55]) { isi(L.l1, 'kayu', P.kayu, u - .09, F1 - .15, -1.62, u + .09, dua ? F2 - .3 : 3.3, -1.44); halang(u - .09, -1.62, u + .09, -1.44, 0, 3); }
  L.l1.kotak('lampu', '#ffe2ae', X(dua ? 5.85 : 4.25), F1 + 1.9, -.12, .1, .26, .08);
  isi(L.l1, 'batu', '#a39d92', dua ? 3.8 : 4.2, 0, D + .1, dua ? 8.2 : 8.4, .4, D + 1.4); isi(L.l1, 'ubin', '#d9d2c4', dua ? 3.8 : 4.2, .4, D + .1, dua ? 8.2 : 8.4, .43, D + 1.4);
  injak(dua ? 3.8 : 4.2, D, dua ? 8.2 : 8.4, D + 1.4, .43); isi(L.l1, 'ubin', '#cfc7b8', 5, 0, D + 1.4, 7, .22, D + 1.7); injak(5, D + 1.4, 7, D + 1.7, .22);
  if (dua) {
    isi(L.l1, 'batu', '#cfc7b8', -.75, 0, 8.7, -.1, .3, 9.7); injak(-.75, 8.7, -.05, 9.7, .3);
    isi(L.l2, 'cat', '#efe9dd', 3.5, F2 - .3, -1.75, 9.08, F2 - .1, -.08); isi(L.l2, 'ubin', '#d9d2c4', 3.6, F2 - .1, -1.7, 9, F2 - .06, -.08); injak(3.6, -1.7, 9, .05, F2 - .06);
    const pagar = (a, b, c, d) => { isi(L.l2, 'kayu', P.kayu, a, F2 + .88, b, c, F2 + .95, d); };
    pagar(3.55, -1.75, 9.05, -1.67); pagar(3.55, -1.75, 3.63, -.08); pagar(8.97, -1.75, 9.05, -.08);
    for (let u = 3.6; u <= 9.01; u += .18) isi(L.l2, 'logam', '#2d2d2d', u - .01, F2 - .06, -1.72, u + .01, F2 + .88, -1.7);
    for (let v = -1.6; v < -.1; v += .18) for (const u of [3.59, 9.01]) isi(L.l2, 'logam', '#2d2d2d', u - .01, F2 - .06, v, u + .01, F2 + .88, v + .02);
    halang(3.5, -1.8, 9.1, -1.66, F2 - .1, F2 + 1); halang(3.5, -1.8, 3.64, 0, F2 - .1, F2 + 1); halang(8.96, -1.8, 9.1, 0, F2 - .1, F2 + 1);
    // panel aksen muka
    isi(L.l2, 'kayu', P.kayu, 2.98, F2, -.13, 3.5, F2 + 2.85, -.08); for (let i = 0; i < 6; i++) isi(L.l2, 'kayu', '#5b3a24', 2.99 + i * .09, F2 + .02, -.16, 3.02 + i * .09, F2 + 2.83, -.13);
    isi(L.l1, 'bata', '#c98f74', 6.1, F1 - .1, -.12, 6.28, F1 + 3, -.08); isi(L.l1, 'bata', '#c98f74', 8.52, F1 - .1, -.12, 9.07, F1 + 3, -.08);
  } else {
    isi(L.atap, 'cat', '#efe9dd', 3.7, 3.3, -1.8, 7.8, 3.45, 0); isi(L.l1, 'bata', '#c98f74', 7.72, F1 - .1, -.12, 8.3, F1 + 3.1, -.08);
  }

  /* atap pelana curam (hujan tropis), bidang segitiga muka berkisi-kisi */
  {
    const k = L.atap, ye = dua ? F2 + 2.85 : F1 + h1, ov = .85, ovv = 1, sud = .54, half = W / 2, tinggi = Math.tan(sud) * half, pj = (half + ov) / Math.cos(sud), tb2 = dua ? -1.9 : -ovv, len = D + ovv - tb2, cz = (D + ovv + tb2) / 2;
    isi(k, 'cat', '#f7f4ec', -.05, ye, -.05, W + .05, ye + .08, D + .05);
    for (const s of [-1, 1]) {
      const cx = s * (half + ov) / 2, cy = ye + .12 + tinggi - Math.tan(sud) * (half + ov) / 2;
      k.kotak('genteng', P.atap, cx, cy + .07, cz, pj, .1, len, [0, 0, -s * sud]);
      k.kotak('kayu', '#efe4cf', cx, cy, cz, pj, .03, len - .04, [0, 0, -s * sud]);
      for (const z of [tb2, D + ovv]) k.kotak('kayu', P.kayu, cx, cy + .01, z, pj, .24, .05, [0, 0, -s * sud]);
      k.kotak('logam', '#d8d5cd', s * (half + ov + .05), ye + .1 - Math.tan(sud) * ov + .08, cz, .13, .1, len);
      k.tabung('logam', '#d8d5cd', s * (half + .12), ye / 2, D - .3, .045, .045, ye, 8);
    }
    k.kotak('genteng', P.atap, 0, ye + .12 + tinggi + .12, cz, .34, .12, len + .04);
    for (const [z, a] of [[0, P.dinding], [D, P.dinding]]) {
      const sh = new THREE.Shape([new THREE.Vector2(-half - .07, 0), new THREE.Vector2(half + .07, 0), new THREE.Vector2(0, tinggi + .04)]);
      k.geo('cat', a, new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }), 0, ye + .06, z - .07);
    }
    for (let i = -9; i <= 9; i++) { const u = i * .2, h = (tinggi - Math.tan(sud) * Math.abs(u)) * .62; k.kotak('kayu', i % 2 ? P.kayu : P.aksen, u, ye + .35 + h / 2, -.1, .07, h, .05); }
    k.kotak('kayu', P.kayu, 0, ye + .33, -.1, 4, .08, .08);
    // panel surya & jalur kabel
    const s = 1, cx = s * 2.4, cy = ye + .12 + tinggi - Math.tan(sud) * 2.4; for (const z of [D * .45, D * .45 + 1.15, D * .45 + 2.3]) { k.kotak('kilap', '#1d2c47', cx, cy + .19, z, 1.8, .04, 1.05, [0, 0, -sud]); k.kotak('logam', '#c9cdd0', cx, cy + .175, z, 1.86, .035, 1.11, [0, 0, -sud]); }
  }

  /* carport & halaman */
  const cp = dua ? [-3.55, -.3, -4.6, 5.6] : [-.4, 3.1, -4.7, -.25];
  isi(L.luar, 'paving', '#cbc4b6', cp[0], 0, -5, cp[1], .03, cp[3]);
  { const [a, b, c, d] = cp, cd = dua ? .3 : c + .3; for (const u of [a + .1, b - .1]) for (const v of [cd, d - .1]) { isi(L.luar, 'logam', '#2f3133', u - .05, 0, v - .05, u + .05, 2.55, v + .05); halang(u - .05, v - .05, u + .05, v + .05, 0, 2.5); }
    isi(L.luar, 'logam', '#3a3d40', a - .1, 2.55, cd - .3, b + .1, 2.7, d + .1); isi(L.luar, 'cat', P.kayu, a, 2.5, cd - .2, b, 2.55, d); }
  isi(L.luar, 'paving', '#d6cfc1', ta + .6, 0, -5, ta + 2.2, .025, -2.05);
  { const tu = dua ? -1.3 : W - .7, tv = D + 1.1; for (const a of [-.45, .45]) for (const c of [-.45, .45]) L.luar.kotak('logam', '#5d6164', X(tu + a), 1.1, tv + c, .07, 2.2, .07); isi(L.luar, 'logam', '#5d6164', tu - .55, 2.2, tv - .55, tu + .55, 2.26, tv + .55);
    L.luar.tabung('kilap', '#e8792b', X(tu), 2.85, tv, .52, .52, 1.15, 24); L.luar.tabung('kilap', '#d96b20', X(tu), 3.5, tv, .2, .52, .18, 24); for (const h of [2.55, 2.85, 3.15]) L.luar.tabung('kilap', '#d96b20', X(tu), h, tv, .535, .535, .05, 24); halang(tu - .5, tv - .5, tu + .5, tv + .5, 0, 2.2); }
  // semak & taman muka
  const tm = dua ? [6.4, 8.8] : [8.2, 10.8];
  for (let i = 0; i < 7; i++) L.luar.bola('daunPadat', ['#4f8a45', '#5f9a4c', '#3f7a3d'][i % 3], X(tm[0] + i * (tm[1] - tm[0]) / 6), .28, -2.35 + (i % 2) * .15, .34, 9);
  for (let i = 0; i < 6; i++) L.luar.bola('daunPadat', ['#e2607a', '#f0b84a', '#f4efe6'][i % 3], X(tm[0] + .2 + i * .4), .5, -2.6, .09, 6);

  /* perabot */
  for (const [jenis, lt, u, v, rot, o = {}] of PERABOT[tipe]) {
    const k = lt === 1 ? L.i1 : L.i2, y = y0(lt) + (o.y ?? (v < 0 ? -.06 : 0)), a = rot * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    const pos = (x, h, z) => [X(u) + x * ca + z * sa, y + h, v - x * sa + z * ca];
    const putar = r => { const m = new THREE.Matrix4().makeRotationY(a); if (r) m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); const e = new THREE.Euler().setFromRotationMatrix(m); return [e.x, e.y, e.z]; };
    const b = { k: (m, c, x, h, z, w, t, d) => k.kotak(m, c, ...pos(x, h, z), w, t, d, putar()), r: (m, c, x, h, z, w, t, d, rad, r) => k.bulat(m, c, ...pos(x, h, z), w, t, d, rad, putar(r)),
      t: (m, c, x, h, z, r1, r2, t, s, r) => k.tabung(m, c, ...pos(x, h, z), r1, r2, t, s, putar(r)), s: (m, c, x, h, z, r, s) => k.bola(m, c, ...pos(x, h, z), r, s) };
    buatPerabot[jenis](b, o);
    if (TAPAK[jenis]) { let [w, d, t] = TAPAK[jenis](o); if (rot % 2) [w, d] = [d, w]; halang(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y, y + t); }
  }
  const geos = {}; for (const k in L) geos[k] = L[k].buat();
  return { tipe, geos, kol, pijak, W, D, carport: cp };
}

/* Logika jalan kaki dalam koordinat rumah — dipakai aplikasi dan uji otomatis */
export const NAIK = .36, TINGGI = 1.62, RAD = .2;
export function tinggiPijak(r, u, v, kaki) { let h = 0; for (const p of r.pijak) if (u >= p[0] && u <= p[2] && v >= p[1] && v <= p[3] && p[4] <= kaki + NAIK && p[4] > h) h = p[4]; return h; }
export function dorong(r, u, v, kaki) {
  for (let n = 0; n < 3; n++) for (const c of r.kol) {
    if (c[5] <= kaki + NAIK || c[4] >= kaki + TINGGI) continue;
    const pu = Math.max(c[0], Math.min(u, c[2])), pv = Math.max(c[1], Math.min(v, c[3])); let du = u - pu, dv = v - pv, d = Math.hypot(du, dv);
    if (d >= RAD) continue;
    if (d > 1e-6) { u = pu + du / d * RAD; v = pv + dv / d * RAD; }
    else { const k = [u - c[0], c[2] - u, v - c[1], c[3] - v], i = k.indexOf(Math.min(...k)); if (i === 0) u = c[0] - RAD; else if (i === 1) u = c[2] + RAD; else if (i === 2) v = c[1] - RAD; else v = c[3] + RAD; }
  }
  return [u, v];
}
