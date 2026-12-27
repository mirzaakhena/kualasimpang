// Lingkungan: jalan, taman, gerbang, tembok, pohon, mobil, dan rumah tetangga (posisi ditelusuri dari citra satelit).
import * as THREE from 'three';
import { Kit, jadikanGrup } from './kit.js';
import { acak } from './bahan.js';
import { BATAS, ROW, PUTAR, X_KAP, klip, didalam, dariPx1, S1, SKALA, SUDUT } from './site.js';

export const MUKA = .3;     // muka tanah kapling di atas jalan
const lingkar = (x, z, r, n = 48, a0 = 0, a1 = Math.PI * 2) => [...Array(n + (a1 - a0 < 6.28 ? 1 : 0))].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const xJalan = z => { const [a, b] = [BATAS[5], BATAS[6]]; return b[0] + (a[0] - b[0]) * (z - b[1]) / (a[1] - b[1]); };
export const GERBANG = { x: xJalan(ROW.cz), z: ROW.cz };

/* ---------- pohon ---------- */
function geoPohon(benih, tinggi, lebar, hijau) {
  const k = new Kit(), q = acak(benih);
  k.tabung('cat', '#6d4c35', 0, tinggi * .25, 0, .1, .19, tinggi * .5, 8);
  const gugus = []; const n = 6;
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + q(), d = i === 0 ? 0 : lebar * (.28 + q() * .14); gugus.push([Math.cos(a) * d, tinggi * (.6 + q() * .22) + (i === 0 ? tinggi * .12 : 0), Math.sin(a) * d, lebar * (.27 + q() * .08)]); }
  for (const g of gugus) { k.tabung('cat', '#6d4c35', g[0] / 2, tinggi * .48 + (g[1] - tinggi * .48) / 2, g[2] / 2, .03, .07, Math.hypot(g[0], g[1] - tinggi * .45, g[2]), 5, [g[2] / 2 / (g[1] - tinggi * .4), 0, -g[0] / 2 / (g[1] - tinggi * .4)]); k.bola('cat', hijau[0], g[0], g[1], g[2], g[3] * .86, 10); }
  const geos = k.buat();
  const p = [], nn = [], c = [], col = new THREE.Color(), N = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), o = new THREE.Vector3();
  for (const g of gugus) for (let i = 0; i < 170; i++) {
    N.set(q() * 2 - 1, q() * 2 - .8, q() * 2 - 1).normalize(); o.set(g[0], g[1], g[2]).addScaledVector(N, g[3] * (.84 + q() * .24));
    const mir = N.clone().add(new THREE.Vector3(q() - .5, q() - .5, q() - .5).multiplyScalar(1.1)).normalize();
    t.set(q() - .5, q() - .5, q() - .5).cross(mir).normalize(); b.crossVectors(mir, t); const s = lebar * (.028 + q() * .03);
    const tepi = [[-s, 0], [0, -s * .55], [s, 0], [0, s * .55]].map(([a, d]) => o.clone().addScaledVector(t, a).addScaledVector(b, d));
    col.set(hijau[1 + (q() * (hijau.length - 1) | 0)]);
    for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...tepi[j].toArray()); nn.push(N.x, N.y + .25, N.z); c.push(col.r, col.g, col.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return { cat: geos.cat, daun: g };
}
function geoKelapa(benih, tinggi) {
  const k = new Kit(), q = acak(benih); let x = 0;
  for (let i = 0; i < 8; i++) { k.tabung('cat', i % 2 ? '#8b7258' : '#80684f', x, tinggi * (i + .5) / 8, 0, .13 - i * .005, .15 - i * .005, tinggi / 8 + .02, 8); x += .02 * i; }
  for (let i = 0; i < 5; i++) k.bola('cat', '#7f8f3c', x + Math.cos(i * 1.3) * .25, tinggi - .15, Math.sin(i * 1.3) * .25, .14, 7);
  const p = [], n = [], c = [], col = new THREE.Color(), A = new THREE.Vector3();
  const tri = (a, b, d) => { for (const [u, v, w] of [[a, b, d], [a, d, b]]) { p.push(...u, ...v, ...w); for (let i = 0; i < 3; i++) { n.push(0, 1, 0); c.push(col.r, col.g, col.b); } } };
  for (let f = 0; f < 15; f++) { const a = f / 15 * 6.28 + q() * .3, naik = .3 + (f % 3) * .55, L = 2.5 + q() * .6, ca = Math.cos(a), sa = Math.sin(a); col.set(['#4d8a3a', '#5f9c45', '#3d7431'][f % 3]);
    const ttk = s => [x + ca * s * L, tinggi + naik * s * 1.6 - 2.3 * s * s, sa * s * L];
    for (let i = 1; i < 13; i++) { const s = i / 13, P = ttk(s), P2 = ttk(s + .045), l = .75 * Math.sin(Math.PI * Math.min(1, s * .85 + .12)); for (const sd of [-1, 1]) tri(P, P2, [P[0] - sa * sd * l + ca * .25, P[1] - .28, P[2] + ca * sd * l + sa * .25]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return { cat: k.buat().cat, daun: g };
}
let POLA;
export function tanam(daftar, M) {          // daftar: [x, y, z, jenis, skala]
  POLA ??= [geoPohon(11, 5.2, 4.2, ['#356b2f', '#4b8b3c', '#5fa348', '#76b455']), geoPohon(29, 6.8, 5.2, ['#2e5f2c', '#3f7d38', '#548f41', '#6ba34d']), geoPohon(53, 3.4, 2.6, ['#4a7d34', '#6ea848', '#86bb57', '#93c463']), geoKelapa(5, 7.5)];
  const g = new THREE.Group(), m = new THREE.Matrix4();
  POLA.forEach((pola, j) => { const d = daftar.filter(t => t[3] === j); if (!d.length) return;
    for (const k of ['cat', 'daun']) { const im = new THREE.InstancedMesh(pola[k], M[k], d.length); d.forEach((t, i) => { m.makeRotationY(t[0] * 7.3 + t[2] * 3.1).scale(new THREE.Vector3(t[4], t[4], t[4])).setPosition(t[0], t[1], t[2]); im.setMatrixAt(i, m); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); } });
  return g;
}

/* ---------- mobil & orang ---------- */
export function mobil(warna, M, bayang = true) {   // menghadap +z
  const k = new Kit();
  k.bulat('kilap', warna, 0, .62, 0, 1.74, .52, 4.3, .16); k.bulat('kilap', warna, 0, .82, -.15, 1.68, .32, 3.4, .12);
  k.bulat('kacaMobil', '#1b242b', 0, 1.18, -.32, 1.5, .52, 2.5, .2); k.bulat('kilap', warna, 0, 1.44, -.38, 1.36, .09, 1.95, .04);
  for (const s of [-1, 1]) { for (const z of [-.95, -.1]) k.kotak('kilap', warna, s * .735, 1.18, z, .07, .5, .08);
    for (const z of [-1.35, 1.35]) { k.tabung('cat', '#1d1e20', s * .78, .34, z, .34, .34, .22, 20, [0, 0, Math.PI / 2]); k.tabung('logam', '#c4c8cb', s * .895, .34, z, .2, .2, .02, 12, [0, 0, Math.PI / 2]); }
    k.bulat('lampu', '#fff6df', s * .6, .7, 2.12, .36, .13, .08, .03); k.bulat('kilap', '#b3261e', s * .62, .76, -2.13, .32, .15, .06, .02); k.bulat('kilap', warna, s * .95, 1.02, .75, .16, .12, .09, .03); }
  k.kotak('cat', '#26282a', 0, .5, 2.14, 1.1, .16, .04); k.kotak('cat', '#f1efe8', 0, .5, 2.165, .42, .11, .01);
  return jadikanGrup(k.buat(), M, bayang);
}
export function orang(baju, bawah, M, o = {}) {
  const k = new Kit(), kulit = '#c98f64';
  for (const s of [-1, 1]) { k.tabung('cat', bawah, s * .1, .44, 0, .09, .11, .78, 10); k.bulat('cat', '#f4f1ea', s * .1, .05, .04, .13, .1, .27, .04); k.tabung('cat', baju, s * .26, 1.12, 0, .055, .065, .5, 10, [0, 0, s * .28]); k.bola('cat', kulit, s * .34, .85, 0, .06, 8); }
  k.bulat('cat', baju, 0, 1.08, 0, .42, .6, .26, .11); k.tabung('cat', kulit, 0, 1.4, 0, .06, .06, .1, 8); k.bola('cat', kulit, 0, 1.58, 0, .175, 16);
  for (const s of [-1, 1]) { k.bola('cat', '#24201e', s * .065, 1.6, .16, .02, 6); }
  if (o.jilbab) { k.bola('cat', o.jilbab, 0, 1.6, -.03, .2, 16); k.tabung('cat', o.jilbab, 0, 1.34, 0, .13, .25, .26, 14); } else { k.bola('cat', '#2a211c', 0, 1.64, -.035, .18, 14); if (o.peci) k.tabung('cat', '#1c1c20', 0, 1.77, -.01, .155, .165, .1, 16); }
  const g = jadikanGrup(k.buat(), M); g.scale.setScalar(o.s || 1); return g;
}

/* ---------- lahan proyek (tidak bergantung jumlah kapling) ---------- */
export function bangunLahan(M) {
  const k = new Kit(), ruas = [], pohon = [], lampu = [];
  const segmen = (a, b, t = .1) => ruas.push([a[0], a[1], b[0], b[1], t]);
  // tanah hijau: sudut barat (dikurangi putaran) dan sudut gerbang
  const barat = klip(-9, X_KAP, -1, 99);
  const lubang = [...lingkar(PUTAR.x, PUTAR.z, PUTAR.R, 60, .42, Math.PI * 2 - .42)];
  // poligon barat dengan cekungan putaran yang terbuka ke jalan
  const A = barat.filter(p => p[0] < 21), nw = BATAS[0], sw = BATAS[1];
  const tepiS = (sw[1] + (BATAS[2][1] - sw[1]) * (X_KAP - sw[0]) / (BATAS[2][0] - sw[0]));
  k.pelat('rumput', '#7aa84f', [nw, [X_KAP, 0], [X_KAP, ROW.z0], ...lubang.slice().reverse(), [X_KAP, ROW.z1], [X_KAP, tepiS], sw], 0, MUKA);
  k.pelat('rumput', '#7aa84f', klip(172.2, 999, -1, ROW.z0), 0, MUKA);
  // perkerasan
  const ujung = z => xJalan(z) + 6;
  k.pelat('aspal', '#5b5e62', lingkar(PUTAR.x, PUTAR.z, PUTAR.R - .35, 64), 0, .02, [lingkar(PUTAR.x, PUTAR.z, PUTAR.r, 40)]);
  k.pelat('aspal', '#5b5e62', [[PUTAR.x + 7.5, ROW.a0], [ujung(ROW.a0) - 3.5, ROW.a0], [ujung(ROW.a0) + .5, ROW.a0 - 4], [ujung(ROW.a1) + .5, ROW.a1 + 4], [ujung(ROW.a1) - 3.5, ROW.a1], [PUTAR.x + 7.5, ROW.a1]], .004, .024);
  const cin = (r0, r1, y, w, a0 = 0, a1 = Math.PI * 2) => { const penuh = a1 - a0 > 6.2; if (penuh) k.pelat('cat', w, lingkar(PUTAR.x, PUTAR.z, r1, 56), 0, y, [lingkar(PUTAR.x, PUTAR.z, r0, 56)]); else k.pelat('cat', w, [...lingkar(PUTAR.x, PUTAR.z, r1, 56, a0, a1), ...lingkar(PUTAR.x, PUTAR.z, r0, 56, a0, a1).reverse()], 0, y); };
  cin(PUTAR.r - .18, PUTAR.r + .02, .22, '#ded8ca'); cin(PUTAR.R - .36, PUTAR.R + .02, .32, '#ded8ca', .4, Math.PI * 2 - .4);
  k.pelat('rumput', '#7fb053', lingkar(PUTAR.x, PUTAR.z, PUTAR.r - .15, 40), 0, .3); pohon.push([PUTAR.x, .3, PUTAR.z, 1, 1]); ruas.push([PUTAR.x, PUTAR.z, PUTAR.x, PUTAR.z, .3]);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; k.bola('daunPadat', ['#e2607a', '#5f9a4c', '#f0b84a', '#4f8a45'][i % 4], PUTAR.x + Math.cos(a) * 2.2, .42, PUTAR.z + Math.sin(a) * 2.2, .26, 8); }
  // bahu: saluran U tertutup + trotoar, dua sisi
  for (const [z0, z1, tepi, zz] of [[ROW.z0, ROW.a0, ROW.a0, ROW.z0], [ROW.a1, ROW.z1, ROW.a1, ROW.z1]]) {
    const xe = xJalan((z0 + z1) / 2) + (zz < 22 ? 0 : 0), x0 = X_KAP - 1.6;
    k.isi('cat', '#d2ccbf', x0, 0, z0, xe, .12, z1);
    const zd = zz < 22 ? z0 + .32 : z1 - .32; k.isi('cat', '#aaa597', x0, .12, zd - .27, xe, .135, zd + .27);
    for (let x = x0 + .5; x < xe; x += 1.2) k.isi('cat', '#75726a', x, .135, zd - .2, x + .05, .14, zd + .2);
    k.isi('cat', '#e8e3d7', x0, 0, tepi - .08, xe, .14, tepi + .08);
  }
  // marka: garis tengah putus-putus, panah arah (lajur kiri)
  for (let x = PUTAR.x + 11; x < GERBANG.x - 4; x += 5) k.isi('marka', '#f4f1e6', x, .024, ROW.cz - .06, x + 2.4, .03, ROW.cz + .06);
  const panah = (x, z, d) => { k.isi('marka', '#f4f1e6', x - .9, .024, z - .07, x + .9, .03, z + .07); const q = [[x + d * 1.9, z], [x + d * .8, z - .38], [x + d * .8, z + .38]]; k.pelat('marka', '#f4f1e6', d > 0 ? q : q.reverse(), .024, .03); };
  for (const x of [38, 82, 126, 164]) { panah(x, 20.7, 1); panah(x + 6, 23.9, -1); }

  // tembok batas: bata dengan kolom beton
  const tembok = (a, b, h = 2.2, rendah = false) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)), th = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; k.kotak('bata', '#c4694b', mx, h / 2, mz, L, h, .14, [0, th, 0]); k.kotak('cat', '#cfc9bc', mx, h + .05, mz, L, .1, .24, [0, th, 0]); k.kotak('cat', '#cfc9bc', mx, .2, mz, L, .4, .2, [0, th, 0]);
    for (let i = 0; i <= n; i++) k.kotak('cat', '#cfc9bc', a[0] + (b[0] - a[0]) * i / n, (h + (rendah ? .35 : .1)) / 2, a[1] + (b[1] - a[1]) * i / n, .24, h + (rendah ? .35 : .1), .24, [0, th, 0]);
    if (rendah) { k.kotak('logam', '#2d2f31', mx, h + .32, mz, L, .05, .05, [0, th, 0]); } segmen(a, b, .15);
  };
  const B = BATAS; [[8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [7, 8]].forEach(([i, j]) => tembok(B[i], B[j]));
  const g0 = [xJalan(17.7), 17.7], g1 = [xJalan(26.9), 26.9]; tembok(B[5], g1, 1.2, true); tembok(B[6], B[7], 1.2, true);

  // gapura & pos jaga
  for (const [x, z] of [[g0[0] - .2, g0[1] - .3], [g1[0] - .2, g1[1] + .3]]) { k.kotak('cat', '#f3efe6', x, 2.7, z, .9, 5.4, .9); k.kotak('bata', '#c4694b', x, .8, z, 1, 1.6, 1); k.kotak('lampu', '#ffe2ae', x, 3.6, z, .94, .5, .5); ruas.push([x, z, x, z, .5]); }
  const gx = GERBANG.x - .2, gm = (g0[0] + g1[0]) / 2 - .2, gth = Math.atan2(g1[0] - g0[0], g1[1] - g0[1]);
  k.kotak('cat', '#8a5a36', gm, 5.1, ROW.cz, .5, .7, 10.2, [0, gth, 0]);
  for (const s of [-1, 1]) k.kotak('genteng', '#a9452c', gm + s * .72, 5.95, ROW.cz - s * 0, 1.75, .1, 11.4, [0, gth, -s * .6]);
  const papan = document.createElement('canvas'); papan.width = 1024; papan.height = 80; const x = papan.getContext('2d'); x.fillStyle = '#8a5a36'; x.fillRect(0, 0, 1024, 80); x.fillStyle = '#ffe9c4'; x.font = '700 54px "Plus Jakarta Sans Variable",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SELAMAT DATANG', 512, 42);
  const tx = new THREE.CanvasTexture(papan); tx.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.Mesh(new THREE.PlaneGeometry(8, .62), new THREE.MeshStandardMaterial({ map: tx, roughness: .8 })); pm.position.set(gm + .27, 5.1, ROW.cz); pm.rotation.y = Math.PI / 2 + gth;
  { const px = 174.3, pz = 14.6; k.kotak('cat', '#f3efe6', px, MUKA + .55, pz, 2.4, 1.1, 2.4); k.kotak('kaca', '#bcd9e2', px, MUKA + 1.65, pz, 2.3, 1.1, 2.3); for (const a of [-1.14, 1.14]) for (const c of [-1.14, 1.14]) k.kotak('cat', '#8a5a36', px + a, MUKA + 1.25, pz + c, .12, 2.5, .12); k.geo('genteng', '#a9452c', new THREE.ConeGeometry(2.5, 1.2, 4, 1).rotateY(Math.PI / 4), px, MUKA + 3.1, pz); for (const [a, b] of [[[-1.2, -1.2], [1.2, -1.2]], [[1.2, -1.2], [1.2, 1.2]], [[1.2, 1.2], [-1.2, 1.2]], [[-1.2, 1.2], [-1.2, -1.2]]]) segmen([px + a[0], pz + a[1]], [px + b[0], pz + b[1]]); }

  // taman bermain (barat laut)
  const y = MUKA; k.pelat('cat', '#e3cc98', lingkar(8.2, 5.8, 4.4, 40), y, y + .03); cincinTaman(k, 8.2, 5.8, 4.4, y);
  for (const s of [-1, 1]) for (const c of [-1, 1]) k.tabung('kilap', '#d94f3d', 6.3 + s * 1.5, y + 1.15, 4 + c * .55, .05, .05, 2.45, 8, [c * -.42, 0, 0]);
  k.tabung('kilap', '#d94f3d', 6.3, y + 2.25, 4, .05, .05, 3.2, 8, [0, 0, Math.PI / 2]);
  for (const s of [-.7, .7]) { k.bulat('cat', '#2f6f8f', 6.3 + s, y + .5, 4, .5, .05, .24, .02); for (const a of [-.2, .2]) k.tabung('logam', '#555555', 6.3 + s + a, y + 1.38, 4, .012, .012, 1.75, 5); }
  { const sx = 10.4, sz = 6.6; for (const a of [-.5, .5]) for (const c of [-.5, .5]) k.kotak('kilap', '#3a86a8', sx + a, y + 1.2, sz + c, .1, 2.4, .1); k.kotak('kilap', '#f0b84a', sx, y + 1.35, sz, 1.1, .08, 1.1); k.geo('kilap', '#d94f3d', new THREE.ConeGeometry(1.05, .7, 4).rotateY(Math.PI / 4), sx, y + 2.75, sz); k.kotak('kilap', '#f2d04e', sx - 1.55, y + .72, sz, 2.35, .06, .7, [0, 0, .55]); for (const c of [-.36, .36]) k.kotak('kilap', '#e2853a', sx - 1.55, y + .84, sz + c, 2.35, .22, .05, [0, 0, .55]); for (let i = 0; i < 5; i++) k.kotak('logam', '#c4c8cb', sx + .62 + (4 - i) * .07, y + .25 + i * .25, sz, .05, .05, .7); ruas.push([sx, sz, sx, sz, .7]); }
  const bangku = (x, z, r) => { const c = Math.cos(r), s = Math.sin(r); k.kotak('cat', '#a87a50', x, y + .45, z, 1.6, .06, .42, [0, r, 0]); k.kotak('cat', '#a87a50', x - s * .22, y + .78, z - c * .22, 1.6, .34, .05, [0, r, 0]); for (const a of [-.6, .6]) k.kotak('logam', '#333333', x + c * a, y + .22, z - s * a, .06, .44, .4, [0, r, 0]); };
  bangku(14.8, 4.2, -1.2); bangku(3, 9.6, 1.1); bangku(15.5, 10.4, Math.PI);
  // taman resapan & balai warga (barat daya)
  const kolam = [...Array(36)].map((_, i) => { const a = i / 36 * 6.283, r = 1 + .13 * Math.sin(a * 3 + 1); return [6 + Math.cos(a) * 4.7 * r, 38.4 + Math.sin(a) * 2.9 * r]; });
  k.pelat('cat', '#b7ad98', kolam.map(p => [6 + (p[0] - 6) * 1.09, 38.4 + (p[1] - 38.4) * 1.12]), y - .1, y + .05, [kolam]); k.pelat('air', '#4d95a0', kolam, y - .05, y + .02);
  for (let i = 0; i < 36; i += 2) if (i % 6) k.bola('daunPadat', i % 4 ? '#5f9a4c' : '#7fae55', 6 + (kolam[i][0] - 6) * 1.14, y + .18, 38.4 + (kolam[i][1] - 38.4) * 1.18, .26, 7);
  ruas.push([3.5, 38.4, 8.5, 38.4, 2.9]);
  { const bx = 16.7, bz = 38.6; k.kotak('papan', '#b98650', bx, y + .5, bz, 5, .1, 5); for (const a of [-2.3, 0, 2.3]) for (const c of [-2.3, 2.3]) { k.kotak('cat', '#7b4c2b', bx + a, y + 1.6, bz + c, .16, 3.2, .16); ruas.push([bx + a, bz + c, bx + a, bz + c, .1]); }
    for (const s of [-1, 1]) k.kotak('genteng', '#a9452c', bx + s * 1.55, y + 4.05, bz, 3.75, .1, 6.2, [0, 0, -s * .6]);
    for (const c of [-2.35, 2.35]) { const sh = new THREE.Shape([new THREE.Vector2(-2.5, 0), new THREE.Vector2(2.5, 0), new THREE.Vector2(0, 1.7)]); k.geo('cat', '#d19a3f', new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false }), bx, y + 3.2, bz + c - .04); for (let i = -4; i <= 4; i++) k.kotak('cat', '#7b4c2b', bx + i * .42, y + 3.28 + (1.7 - Math.abs(i) * .29) / 2, bz + c, .06, Math.max(.1, 1.5 - Math.abs(i) * .3), .14); }
    for (const c of [-2.35, 2.35]) k.kotak('cat', '#8a5a36', bx, y + 1.25, bz + c, 4.6, .07, .07); k.kotak('cat', '#cfc7b8', bx, y + .13, bz - 2.8, 1.8, .26, .5); }
  pohon.push([2.2, y, 13, 0, 1], [18.5, y, 2.4, 0, .95], [3, y, 1.8, 2, 1.1], [19.5, y, 11, 2, 1], [1.5, y, 30.5, 1, .9], [12.2, y, 35, 2, 1], [1.2, y, 43, 3, .9], [12, y, 43, 0, .9], [20.3, y, 33.5, 2, 1],
    [181, y, 7.6, 0, .85], [175.6, y, 4.5, 2, 1.1], [178, y, 11.2, 2, .9]);
  for (const p of pohon) if (p !== pohon[0]) ruas.push([p[0], p[2], p[0], p[2], .22]);
  // lampu jalan
  for (let i = 0; i < 9; i++) { const lx = 27 + i * 17.6, u = i % 2 === 0, z = u ? ROW.a0 - .28 : ROW.a1 + .28, d = u ? 1 : -1; k.tabung('logam', '#33373a', lx, 2.6, z, .05, .075, 5.2, 8); k.kotak('logam', '#33373a', lx, 5.15, z + d * .55, .07, .07, 1.2); k.bulat('lampu', '#ffe2ae', lx, 5.08, z + d * 1.05, .24, .07, .5, .03); lampu.push([lx, 4.9, z + d * 1.1]); ruas.push([lx, z, lx, z, .08]); }
  { k.tabung('kilap', '#c9302c', 98.4, .5, 18.3, .11, .13, .75, 12); k.bola('kilap', '#c9302c', 98.4, .9, 18.3, .13, 10); k.tabung('kilap', '#c9302c', 98.4, .62, 18.3, .05, .05, .42, 8, [Math.PI / 2, 0, 0]); }
  const g = jadikanGrup(k.buat(), M); pm.castShadow = false; g.add(pm);
  return { g, ruas, pohon, lampu };
}
function cincinTaman(k, x, z, r, y) { k.pelat('cat', '#cfc7b8', lingkar(x, z, r + .18, 40), y, y + .1, [lingkar(x, z, r, 40)]); }

/* ---------- bagian per susunan kapling: tanah, pembatas, jalur masuk ---------- */
export function bangunKapling(kap, M) {
  const k = new Kit(), ruas = [], pohon = [];
  for (const q of kap) {
    k.pelat('rumput', q.no % 4 < 2 ? '#86b257' : '#7aa84f', q.poli, 0, MUKA);
    const u = q.sisi === 'U', zf = q.zf, d = u ? -1 : 1, T = q.letak, cp = q.rumah.carport, tx = a => T.cx + T.tanda * (a - q.rumah.W / 2);
    const a = tx(cp[0]), b = tx(cp[1]), ze = u ? ROW.a0 : ROW.a1, L = Math.hypot(1.35, MUKA), rx = Math.atan2(MUKA, 1.35);
    k.kotak('paving', '#cbc4b6', (a + b) / 2, .165, (ze + (zf + d * .3)) / 2, Math.abs(b - a), .05, L, [d * -1 * rx * 1, 0, 0]);
    // dinding samping antar kapling, mulai dari garis muka rumah
    const sisi = (x, zz) => { const z0 = zf + d * 5; k.isi('cat', '#ece6d9', x - .06, 0, z0, x + .06, MUKA + 1.5, zz); k.isi('cat', '#b9b2a3', x - .1, MUKA + 1.5, z0, x + .1, MUKA + 1.57, zz); ruas.push([x, z0, x, zz, .08]); };
    const zAkhir = x => { const zs = []; q.poli.forEach((p, i) => { const r = q.poli[(i + 1) % q.poli.length]; if (Math.abs(p[0] - r[0]) > .5 && (p[0] - x) * (r[0] - x) <= 1e-6) zs.push(p[1] + (r[1] - p[1]) * (x - p[0]) / (r[0] - p[0])); }); return u ? Math.min(...zs) : Math.max(...zs); };
    const xs = q.poli.map(p => p[0]), xa = Math.min(...xs); sisi(xa + .001, zAkhir(xa + .01)); if (u && q.no === 1) sisi(q.x1, 0);
    // pohon peneduh di halaman depan, sisi yang bukan carport
    const xp = tx(q.rumah.W + (q.tipe === 'A' ? .2 : -.4)); pohon.push([xp, MUKA, zf + d * 1.5, q.no % 3 ? 2 : 0, q.no % 3 ? 1 : .72]); ruas.push([xp, zf + d * 1.5, xp, zf + d * 1.5, .2]);
    const zb = zAkhir(T.cx); if (Math.abs(zb - zf) > 20.5) pohon.push([T.cx + 3, MUKA, zb - d * 2.4, 0, .8], [T.cx - 3.5, MUKA, zb - d * 2, 2, 1]);
  }
  const g = jadikanGrup(k.buat(), M); g.add(tanam(pohon, M)); return { g, ruas };
}

/* ---------- lingkungan sekitar dari citra satelit (px screenshot pertama) ---------- */
export const JALAN_RAYA = [[1600, -260], [1557, 30], [1525, 180], [1492, 330], [1488, 480], [1497, 620], [1517, 720], [1545, 900], [1590, 1190], [1640, 1480]].map(p => dariPx1(...p));
export function bangunSekitar(M) {
  const g3 = new THREE.Group(), k = new Kit(), MPX = SKALA / S1.k, q = acak(99);
  k.isi('rumput', '#739e4c', -170, -.12, -170, 360, -.02, 215);
  const pita = (pts, w, y, warna, mat) => pts.slice(1).forEach((b, i) => { const a = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.kotak(mat, warna, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, L + w * .25, .02, w, [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]); });
  pita(JALAN_RAYA, 6.4, -.012, '#b9ad93', 'cat'); JALAN_RAYA.slice(1).forEach((b, i) => pita([JALAN_RAYA[i], b], 5, -.002 + i * .0012, '#6a6c6f', 'aspal'));
  pita([[1530, 70], [1300, 160], [1000, 285], [850, 350], [670, 420]].map(p => dariPx1(...p)), 2.6, -.008, '#b5a27c', 'cat'); pita([[1100, 1010], [900, 1090], [690, 1170]].map(p => dariPx1(...p)), 2.6, -.008, '#b5a27c', 'cat');
  const merah = '#a5472f', coklat = '#7d4a38', kelabu = '#8d9092', gelap = '#4a4c52', putih = '#d9d9d4';
  const rumah = [[785, 497, 84, 84, -14, gelap], [1275, 270, 96, 104, -18, merah], [1418, 198, 96, 104, -14, gelap], [523, 52, 105, 105, -18, gelap], [697, 305, 70, 100, -14, putih], [100, 22, 105, 55, -18, merah], [325, 18, 100, 50, -14, merah],
    [1088, 862, 138, 52, -15, coklat], [990, 890, 58, 54, -15, coklat], [912, 912, 100, 64, -17, kelabu], [820, 958, 78, 66, -17, kelabu], [886, 1020, 140, 104, -17, coklat], [736, 1076, 146, 100, -17, kelabu], [535, 1050, 96, 64, -17, kelabu], [334, 1083, 58, 84, -20, kelabu], [280, 1130, 66, 100, -20, coklat], [1035, 1130, 116, 94, -17, merah], [1190, 836, 48, 58, -8, putih], [900, 1172, 120, 76, -17, merah], [1412, 1010, 126, 90, -10, merah], [1205, 1032, 128, 74, -4, coklat], [1205, 935, 94, 60, -4, coklat], [1420, 1130, 150, 84, -4, kelabu], [1210, 1140, 100, 100, -4, kelabu],
    [1625, 590, 184, 130, -6, coklat], [1735, 440, 220, 90, -2, kelabu], [1655, 350, 105, 56, -4, merah], [1712, 200, 120, 76, 4, merah], [1590, 277, 90, 54, 2, kelabu], [1722, 95, 120, 70, 6, putih], [1655, 765, 110, 86, -4, coklat], [1737, 735, 48, 108, -6, merah], [1812, 705, 100, 110, -4, kelabu], [1655, 850, 104, 54, -6, merah], [1690, 906, 80, 58, -4, kelabu], [1812, 870, 96, 96, -10, merah], [1660, 1035, 100, 74, -4, kelabu], [1735, 1100, 86, 56, -4, kelabu], [1650, 1155, 110, 60, -4, coklat],
    [225, 962, 60, 76, -20, kelabu], [45, 430, 74, 100, -18, coklat], [30, 340, 54, 84, -18, coklat], [153, 540, 48, 48, -18, kelabu], [150, 655, 44, 70, -18, coklat], [165, 745, 60, 90, -18, coklat], [90, 1130, 110, 80, -20, kelabu]];
  const dinding = ['#e9dfc9', '#dbe3dd', '#e5cfb2', '#d7dbe2', '#e3d6a8'];
  rumah.forEach(([px, py, w, d, r, atap], i) => { const [x, z] = dariPx1(px, py), a = -r * Math.PI / 180 + SUDUT; let W = w * MPX, D = d * MPX; const h = 3 + (i % 5 === 0 ? 1.6 : 0) + (i % 3) * .2, mat = atap === kelabu || atap === putih ? 'cat' : 'genteng';
    const lok = (dx, dz) => [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)];
    k.kotak('cat', dinding[i % 5], x, h / 2, z, W * .88, h, D * .88, [0, a, 0]);
    const sumbuX = W >= D, half = (sumbuX ? D : W) / 2, s = .38, t = Math.tan(s) * half, pj = half / Math.cos(s) + .1;
    for (const sd of [-1, 1]) { const [px2, pz2] = sumbuX ? lok(0, sd * half / 2) : lok(sd * half / 2, 0); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)).multiply(new THREE.Quaternion().setFromEuler(sumbuX ? new THREE.Euler(sd * s, 0, 0) : new THREE.Euler(0, 0, -sd * s)))); k.kotak(mat, atap, px2, h + t / 2, pz2, sumbuX ? W : pj, .12, sumbuX ? pj : D, [e.x, e.y, e.z]); }
    const sh = new THREE.Shape([new THREE.Vector2(-half * .88, 0), new THREE.Vector2(half * .88, 0), new THREE.Vector2(0, t * .9)]), L = (sumbuX ? W : D) * .88; k.geo('cat', dinding[i % 5], new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }).translate(0, 0, -L / 2), x, h, z, [0, a + (sumbuX ? Math.PI / 2 : 0), 0]);
    for (const [dx, dz, rr] of [[0, D * .44 + .03, 0], [0, -D * .44 - .03, 0], [W * .44 + .03, 0, Math.PI / 2], [-W * .44 - .03, 0, Math.PI / 2]]) for (const o of [-.25, .25]) { const l = (rr ? D : W) * o, [wx, wz] = rr ? lok(dx, l) : lok(l, dz); k.kotak('kacaMobil', '#33444f', wx, 1.6, wz, 1.1, 1.1, .05, [0, a + rr, 0]); k.kotak('cat', '#f7f4ec', wx, 1.6, wz, 1.3, 1.3, .03, [0, a + rr, 0]); } });
  // Masjid Nurul Iman
  { const [x, z] = dariPx1(1371, 804), a = SUDUT - .52; k.kotak('paving', '#d8cfbe', ...(([p, r]) => [p, -.0, r])(dariPx1(1385, 815)), 34, .06, 33, [0, SUDUT + .1, 0]); k.kotak('cat', '#efece2', x, 3, z, 19, 6, 17, [0, a, 0]); k.kotak('cat', '#d8d4c8', x, 6.15, z, 20.5, .4, 18.5, [0, a, 0]); k.tabung('cat', '#efece2', x, 7.2, z, 5, 5.2, 1.9, 24); k.bola('logam', '#9fb0b4', x, 8.1, z, 4.9, 28); k.tabung('logam', '#d8b24a', x, 13.8, z, .05, .12, 1.8, 8); for (let i = 0; i < 4; i++) for (const o of [-.33, 0, .33]) { const b = a + i * Math.PI / 2, L = i % 2 ? 19 : 17, w = i % 2 ? 17 : 19; k.kotak('kacaMobil', '#3f6a63', x + Math.sin(b) * (L / 2 + .02) + Math.cos(b) * w * o, 2.7, z + Math.cos(b) * (L / 2 + .02) - Math.sin(b) * w * o, 2.2, 3.4, .06, [0, b, 0]); }
    for (const [p, r, w, d] of [[1290, 900, 48, 88], [1430, 938, 165, 32]]) { const [u, v] = dariPx1(p, r); k.kotak('kilap', '#5d79b8', u, 3.2, v, w * MPX, .1, d * MPX, [0, SUDUT, 0]); } }
  g3.add(jadikanGrup(k.buat(), M));
  const pohon = [], kotak = rumah.map(r => [...dariPx1(r[0], r[1]), Math.max(r[2], r[3]) * MPX * .6 + 1.6]); kotak.push([...dariPx1(1385, 815), 19]);
  const dekatJalan = (x, z) => JALAN_RAYA.slice(1).some((b, i) => { const a = JALAN_RAYA[i], t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) < 5; });
  for (let i = 0; i < 1500 && pohon.length < 330; i++) { const x = -70 + q() * 340, z = -95 + q() * 235; if (didalam(BATAS, x, z) || [[3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => didalam(BATAS, x + a, z + b)) || dekatJalan(x, z) || kotak.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2]) || pohon.some(p => Math.hypot(p[0] - x, p[2] - z) < 4.6)) continue; const j = q(); pohon.push([x, 0, z, j < .38 ? 0 : j < .68 ? 1 : j < .8 ? 2 : 3, .8 + q() * .4]); }
  g3.add(tanam(pohon, M)); return g3;
}
export function lembarSatelit(url, siap) {
  const w = 1850, h = 1196, t = new THREE.TextureLoader().load(url, siap); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const s = [[0, 0], [w, 0], [w, h], [0, h]].map(p => dariPx1(...p)), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(s.flatMap(p => [p[0], 0, p[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.y = -.03; return m;
}
