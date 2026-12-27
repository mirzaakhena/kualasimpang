import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buatBahan, langit } from './bahan.js';
import { jadikanGrup } from './kit.js';
import { bangun, RUANG, F1, F2, tinggiPijak, dorong } from './house.js';
import { bangunLahan, bangunKapling, bangunSekitar, lembarSatelit, tanam, mobil, orang, MUKA, GERBANG, JALAN_RAYA } from './dunia.js';
import { susun, taruh, neraca, TIPE, BATAS, ROW, PUTAR, GSB, LUAS_SERTIFIKAT, didalam, klip, X_KAP } from './site.js';
import SATELIT from './satelit.jpg';

const $ = s => document.querySelector(s), kv = $('#kanvas'), wadah = $('#label');
const koma = (n, d = 1) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const sentuh = matchMedia('(pointer: coarse)').matches, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

let render;
try { render = new THREE.WebGLRenderer({ canvas: kv, antialias: true, powerPreference: 'high-performance' }); }
catch { $('#muat').textContent = 'Peramban ini tidak mendukung WebGL, jadi model 3D tidak bisa ditampilkan. Coba Chrome, Edge, atau Safari terbaru.'; throw new Error('WebGL tidak tersedia'); }
render.setPixelRatio(Math.min(devicePixelRatio, sentuh ? 1.5 : 2));
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.shadowMap.autoUpdate = false;
render.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), kam = new THREE.PerspectiveCamera(42, 1, .08, 900);
scene.fog = new THREE.Fog('#e4f1f3', 260, 620);
const pm = new THREE.PMREMGenerator(render); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const M = buatBahan();
const hemi = new THREE.HemisphereLight('#e8f4ff', '#8a8a68', 1), surya = new THREE.DirectionalLight('#fff3dc', 3);
surya.castShadow = true; surya.shadow.mapSize.set(sentuh ? 2048 : 4096, sentuh ? 2048 : 4096); surya.shadow.normalBias = .05; surya.shadow.bias = -.0003;
scene.add(hemi, surya, surya.target);
const orbit = new OrbitControls(kam, kv); orbit.enableDamping = true; orbit.dampingFactor = .08; orbit.maxPolarAngle = 1.5; orbit.minDistance = 6; orbit.maxDistance = 330; orbit.zoomToCursor = true;

const S = { n: 20, mode: 'udara', jam: 'siang', pilih: null, lapis: 'utuh', ukuran: false, label: true, satelit: false };
const PUSAT = V(90, 0, 24);

/* ---------- dunia tetap ---------- */
const lahan = bangunLahan(M); scene.add(lahan.g, tanam(lahan.pohon, M));
const sekitar = bangunSekitar(M); scene.add(sekitar);
const alasLuar = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6b9148', roughness: 1 })); alasLuar.position.y = -.16; scene.add(alasLuar);
const satelit = lembarSatelit(SATELIT); satelit.visible = false; scene.add(satelit);
const warga = [[orang('#c8744f', '#2f4a6b', M, { jilbab: '#e9d8b8' }), 60, ROW.z0 + .5, 1.2], [orang('#3f7f78', '#3a3a40', M, { peci: 1 }), 61.1, ROW.z0 + .55, -1.2], [orang('#e2b04a', '#7d4a63', M, { s: .68 }), 9.6, 9.4, 2.6], [orang('#5a86b8', '#40444c', M, { s: .62 }), 5.2, 7.6, .8], [orang('#a65a72', '#444a5c', M, { jilbab: '#6f8f86' }), 13.6, 5.4, -1.9], [orang('#f0ece0', '#3b4a40', M, { peci: 1 }), 128, ROW.z1 - .5, 2.8], [orang('#4a6fa5', '#23262b', M), 174.6, 17.1, .6]];
for (const [o, x, z, r] of warga) { o.position.set(x, z > ROW.z0 && z < ROW.z1 ? .13 : MUKA, z); o.rotation.y = r; scene.add(o); }
const lampuJalan = [...Array(5)].map(() => { const l = new THREE.PointLight('#ffcf8a', 0, 22, 1.6); scene.add(l); return l; });
const lampuDalam = new THREE.PointLight('#ffe3bd', 0, 13, 1.4); scene.add(lampuDalam);

/* ---------- rumah per kapling ---------- */
const pola = {}; const ambilPola = (t, p) => pola[t + p] ??= bangun(t, p);
let kap = [], grupKap = null, ruasKap = [];
const pilihanTipe = {};       // pilihan tipe per susunan disimpan selama sesi
function buatRumah(k) {
  k.rumah = ambilPola(k.tipe, k.palet); k.letak = taruh(k);
  const g = new THREE.Group(); k.lap = {};
  for (const l in k.rumah.geos) { k.lap[l] = jadikanGrup(k.rumah.geos[l], M, l !== 'i1' && l !== 'i2'); g.add(k.lap[l]); }
  g.position.set(k.letak.cx, MUKA, k.letak.z); g.scale.set(k.letak.tanda, 1, k.letak.arah);
  const warna = ['#c9302c', '#e9ebec', '#28456b', '#8d9499', '#25282c', '#3f6b57'][k.no % 6];
  if (k.no % 4 !== 3) { const m = mobil(warna, M); const c = k.rumah.carport; m.position.set((c[0] + c[1]) / 2 - k.rumah.W / 2, .03, k.tipe === 'A' ? -1.9 : -2.6); m.rotation.y = k.no % 2 ? 0 : Math.PI; g.add(m); k.mobil = m; }
  k.g = g; return g;
}
function susunUlang() {
  if (grupKap) { scene.remove(grupKap); grupKap.userData.sekali.traverse(o => o.isMesh && !o.isInstancedMesh && o.geometry.dispose()); }
  grupKap = new THREE.Group(); kap = susun(S.n);
  for (const k of kap) { k.tipe = pilihanTipe[S.n + ':' + k.no] || k.tipe; grupKap.add(buatRumah(k)); }
  const b = bangunKapling(kap, M); ruasKap = b.ruas; grupKap.add(b.g); grupKap.userData.sekali = b.g; scene.add(grupKap);
  buatLabel(); terapkan();
}
const dunia = (k, u, v, y = 0) => V(k.letak.cx + k.letak.tanda * (u - k.rumah.W / 2), MUKA + y, k.letak.z + k.letak.arah * v);
const lokal = (k, x, z) => [(x - k.letak.cx) * k.letak.tanda + k.rumah.W / 2, (z - k.letak.z) * k.letak.arah];

/* ---------- label & garis ukur ---------- */
let label = []; const garis = new THREE.Group(); scene.add(garis);
const matGaris = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, depthTest: false, transparent: true }), matGarisD = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), matGaris2 = new THREE.MeshBasicMaterial({ color: '#17232b', toneMapped: false, depthTest: false, transparent: true });
const tag = (kls, html, pos, syarat, el = 'div') => { const e = document.createElement(el); e.className = kls; e.innerHTML = html; wadah.append(e); const l = { e, pos, syarat, tampil: null }; label.push(l); return l; };
function ukur(a, b, teks, syarat, grup, y = MUKA + .25, tipis = false) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = -Math.atan2(b[1] - a[1], b[0] - a[0]), g = new THREE.Group();
  const w = tipis ? .07 : L > 60 ? .34 : L > 12 ? .2 : .13;
  for (const [m, t, o] of tipis ? [[matGarisD, w, 0]] : [[matGaris2, w * 2.1, 8], [matGaris, w, 9]]) { const p = (x, l, d) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(l, d).rotateX(-Math.PI / 2), m); q.position.x = x; q.renderOrder = o; g.add(q); }; p(0, L, t); const e = (t - w) / 2; for (const s of [-1, 1]) p(s * (L / 2 - w / 2), w + e * 2, w * 6 + e * 2); }
  g.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); g.rotation.y = r; g.userData.syarat = syarat; grup.add(g);
  tag('l-ukur', teks, V(g.position.x, y, g.position.z), syarat);
}
function buatLabel() {
  wadah.innerHTML = ''; label = []; garis.traverse(o => o.isMesh && o.geometry.dispose()); garis.clear();
  const luar = () => (S.mode === 'udara' || S.mode === 'denah') && !S.pilih, uk = () => S.ukuran && luar();
  for (const k of kap) {
    const z = k.sisi === 'U' ? 9 : ROW.z1 + 9; const cx = k.letak.cx;
    const l = tag('l-kap', `${k.no}<small>${koma(k.luas, 0)} m²</small>`, V(cx, k.tipe === 'A' ? 10.5 : 7, z), () => S.label && (S.mode === 'udara' || S.mode === 'denah') && S.pilih !== k, 'button'); l.k = k; l.posU = l.pos; l.posD = V(cx, 1, k.sisi === 'U' ? 1.2 : ujungZ(k.poli, cx) - 1.2); l.e.tabIndex = -1; l.e.onclick = () => pilih(k);
    const xs = k.poli.filter(p => Math.abs(p[1] - k.zf) < .01).map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs), zz = k.zf + k.letak.arah * 1.1; k.lebarMuka = b - a;
    ukur([a + .1, zz], [b - .1, zz], `${koma(b - a)} m`, () => S.ukuran && luar() && innerWidth > 820, garis); ukur([a + .1, zz], [b - .1, zz], `${koma(b - a)} m`, () => S.ukuran && S.pilih === k, garis, MUKA + .06, true);
    const zs = k.poli.map(p => p[1]), ujung = k.sisi === 'U' ? 0 : Math.min(...k.poli.filter(p => p[1] > ROW.z1 + 2).map(p => p[1])); void zs;
    const xk = a + .5; const zi = k.sisi === 'U' ? 0 : ujungZ(k.poli, xk); void ujung;
    ukur([xk, k.zf], [xk, zi], `${koma(Math.abs(zi - k.zf))} m`, () => S.pilih === k && S.ukuran, garis, MUKA + .06, true);
    const xg = k.letak.tanda > 0 ? k.letak.cx + 2 : k.letak.cx - 2; ukur([xg, k.zf], [xg, k.letak.z], `${GSB} m`, () => S.pilih === k && S.ukuran, garis, MUKA + .06, true);
    for (const r of RUANG[k.tipe]) { const y = r.lt === 1 ? F1 : F2; tag('l-ruang', `${r.n}<small>${koma(r.r[2] - r.r[0])} × ${koma(r.r[3] - r.r[1])} m</small>`, dunia(k, (r.r[0] + r.r[2]) / 2, (r.r[1] + r.r[3]) / 2, y + .4), () => S.pilih === k && S.mode !== 'jalan' && S.lapis === 'l' + r.lt && !r.kecil || S.pilih === k && S.mode !== 'jalan' && S.lapis === 'l' + r.lt && kam.position.distanceTo(k.g.position) < 21); }
  }
  const B = BATAS, geser = (i, j, d) => { const [a, b] = [B[i], B[j]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * d, nz = (b[0] - a[0]) / L * d; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]]; };
  for (const [i, j] of [[8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]]) { const [a, b] = geser(i, j, 4.6), L = Math.hypot(B[j][0] - B[i][0], B[j][1] - B[i][1]); ukur(a, b, `${koma(L)} m`, uk, garis, 2.6); }
  ukur([103, ROW.a0], [103, ROW.a1], `Jalan ${koma(ROW.a1 - ROW.a0)} m`, () => (S.mode !== 'jalan') && (uk() || S.turUkur === 'jalan'), garis, .2);
  ukur([PUTAR.x - PUTAR.R, PUTAR.z + 5], [PUTAR.x + PUTAR.R, PUTAR.z + 5], `Putaran ⌀ ${koma(PUTAR.R * 2)} m`, () => uk() || S.turUkur === 'putar', garis, .4);
  for (const [t, x, y, z] of [['Taman bermain', 8, 4, 5], ['Kolam resapan', 6, 1, 41], ['Balai warga', 16.7, 6.5, 35.5], ['Gerbang', GERBANG.x, 8.5, ROW.cz], ['Pos jaga', 174.3, 5, 14]]) tag('l-tempat', t, V(x, y, z), () => S.label && luar());
  { const [x, z] = [161, 75]; tag('l-tempat', 'Masjid Nurul Iman', V(x, 15, z), () => S.label && luar()); }
}
function ujungZ(p, x) { let m = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[0] - x) * (b[0] - x) < 0) m = Math.max(m, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); }); return m; }
const _p = V();
function gambarLabel() {
  const W = innerWidth, H = innerHeight;
  for (const l of label) {
    let t = l.syarat(); if (t) { _p.copy(l.pos).project(kam); t = _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1; }
    if (t !== l.tampil) { l.e.style.display = t ? '' : 'none'; l.tampil = t; }
    if (t) l.e.style.transform = `translate(-50%,-50%) translate(${((_p.x + 1) * W / 2).toFixed(1)}px,${((1 - _p.y) * H / 2).toFixed(1)}px)`;
  }
}

/* ---------- tampilan lapis, cahaya, waktu ---------- */
function terapkan() {
  const denah = S.mode === 'denah';
  for (const k of kap) {
    const p = S.pilih === k && S.mode !== 'jalan', buka = p ? S.lapis : denah && !S.pilih ? 'l1' : 'utuh', dekat = p || denah && !S.pilih;
    k.lap.atap.visible = buka === 'utuh'; k.lap.l2.visible = buka !== 'l1'; k.lap.i2.visible = buka !== 'l1' && (dekat || k.dekat); k.lap.i1.visible = dekat || !!k.dekat;
  }
  sekitar.visible = !S.satelit; satelit.visible = S.satelit;
  for (const g of garis.children) g.visible = g.userData.syarat();
  for (const l of label) if (l.k) l.pos = denah && !S.pilih ? l.posD : l.posU;
  aturGeser();
  document.body.classList.toggle('jalan', S.mode === 'jalan'); document.body.classList.toggle('tur', S.mode === 'tur');
  $('#lokasi').hidden = S.mode !== 'jalan'; $('#tuas').hidden = !(S.mode === 'jalan' && sentuh); $('#takarir').hidden = S.mode !== 'tur';
  document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
  kacaMalam(); bayangan(true);
}
const CAHAYA = { siang: { a: [.42, .82, .4], w: '#fff1d8', i: 3.1, h: 1, e: .38, x: .92, l: 0 }, sore: { a: [-.72, .4, -.02], w: '#ffb871', i: 3, h: .75, e: .3, x: .92, l: .5 }, malam: { a: [.3, .8, -.4], w: '#8fb0e8', i: .8, h: .55, e: .1, x: 1.1, l: 1 } };
const cacheLangit = {};
// malam: jendela tampak menyala dari luar, tetap bening saat berada di dalam
function kacaMalam() { const l = CAHAYA[S.jam].l, luar = S.mode !== 'jalan'; M.kaca.emissiveIntensity = l * (luar ? 2.4 : .12); M.kaca.opacity = luar && l === 1 ? .7 : .32; }
function aturJam(j) {
  S.jam = j; const c = CAHAYA[j], l = cacheLangit[j] ??= langit(j);
  scene.background = l.t; scene.fog.color.set(l.kabut); surya.color.set(c.w); surya.intensity = c.i; hemi.intensity = c.h; hemi.color.set(j === 'malam' ? '#7f9cd0' : j === 'sore' ? '#ffe3cc' : '#e8f4ff');
  scene.environmentIntensity = c.e; render.toneMappingExposure = c.x; M.lampu.emissiveIntensity = [.35, 1.4, 3][c.l * 2];
  kacaMalam();
  satelit.material.color.setScalar(j === 'malam' ? .25 : 1);
  document.querySelectorAll('#jam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === j)); bayangan(true);
}
const pusatBayang = V(1e9, 0, 0); let jariBayang = 0;
function bayangan(paksa) {
  let p, r;
  if (S.mode === 'jalan') { p = jalan.pos; r = 34; } else if (S.pilih) { p = S.pilih.g.position; r = 48; } else if (S.mode === 'tur' && kam.position.y < 14) { p = kam.position; r = 45; } else { p = PUSAT; r = 122; }
  if (!paksa && r === jariBayang && Math.hypot(p.x - pusatBayang.x, p.z - pusatBayang.z) < (r > 100 ? 1e9 : 7)) return;
  pusatBayang.copy(p); pusatBayang.y = 0; jariBayang = r; const c = surya.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 10; c.far = 420; c.updateProjectionMatrix();
  surya.shadow.normalBias = r > 100 ? .09 : .035;
  surya.target.position.copy(pusatBayang); surya.position.copy(pusatBayang).addScaledVector(V(...CAHAYA[S.jam].a).normalize(), 200); render.shadowMap.needsUpdate = true;
}

/* ---------- kamera ---------- */
const geserPusat = { x: 0, y: 0, tx: 0, ty: 0 };
function aturGeser() { const p = !$('#panel').hidden && S.mode !== 'jalan'; geserPusat.tx = p && innerWidth > 820 ? 164 : 0; geserPusat.ty = p && innerWidth <= 820 ? innerHeight * .2 : 0; }
function terapGeser(dt) { const g = geserPusat, f = Math.min(1, dt * 6); g.x += (g.tx - g.x) * f; g.y += (g.ty - g.y) * f; if (Math.abs(g.x) + Math.abs(g.y) > .5) kam.setViewOffset(innerWidth, innerHeight, g.x, g.y, innerWidth, innerHeight); else if (kam.view?.enabled) kam.clearViewOffset(); }
let gerak = null;
function terbang(pos, tuju, lama = 1.5, fov = 42) {
  if (tenang) lama = .01;
  gerak = { a: kam.position.clone(), b: pos.clone(), c: orbit.target.clone(), d: tuju.clone(), f: kam.fov, g: fov, t: 0, lama }; orbit.enabled = false;
}
const lebarLayar = () => Math.max(1, 1.62 / (innerWidth / innerHeight));
const arahUdara = () => { if (innerWidth < innerHeight) return [V(258, 150, 62), V(84, 0, 22)]; const f = Math.min(2.1, lebarLayar()); return [V(94, 0, 27).add(V(26, 98, 116).multiplyScalar(f)), V(94, 0, 27)]; };
function kamUdara(l) { const [a, b] = arahUdara(); terbang(a, b, l); }
function kamDenah(l) {   // hampir ortografis: sudut pandang sempit dari tinggi
  const potret = innerWidth < innerHeight, asp = innerWidth / innerHeight, t = Math.tan(8 * Math.PI / 180), h = Math.max((potret ? 262 : 232) / (2 * t * (potret ? 1 : asp)), (potret ? 86 : 84) / (2 * t * (potret ? asp : 1)));
  orbit.maxDistance = 1200; terbang(potret ? V(87.4, h, 25) : V(88, h, 25.5), V(88, 0, 25), l, 16);
}
function pilih(k, lapis = 'utuh') {
  if (S.mode === 'jalan' || S.mode === 'tur') keluarMode();
  S.pilih = k; S.lapis = lapis; panelKapling(); terapkan(); kamRumah();
}
function kamRumah() {
  const k = S.pilih, a = k.letak.arah, atas = S.lapis !== 'utuh', c = dunia(k, k.rumah.W / 2, k.rumah.D / 2 - 1, atas ? (S.lapis === 'l2' ? F2 : F1) : 2.5), f = Math.min(1.9, lebarLayar());
  terbang(c.clone().add(atas ? V(0, 19 * f, -a * 9.5 * f) : V(a * -9 * f, 10.5 * f, -a * 21 * f)), c, 1.3);
}
function keluarMode() { if (S.mode === 'tur') hentikanTur(); S.mode = 'udara'; S.turUkur = null; $('#petunjuk').hidden = true; kam.near = .08; }
function aturMode(m) {
  if (m === S.mode && m !== 'udara' && m !== 'denah') return;
  const asal = S.pilih; keluarMode(); S.mode = m;
  if (m !== 'jalan') { S.pilih = null; $('#panel').hidden = true; for (const k of kap) k.dekat = false; }
  orbit.maxDistance = 330; orbit.enableRotate = true;
  if (m === 'udara') { S.ukuran = $('#c-ukuran').checked; kamUdara(); }
  if (m === 'denah') { $('#c-ukuran').checked = S.ukuran = true; kamDenah(); }
  if (m === 'jalan') { if (asal) masuk(asal); else mulaiJalan(V(GERBANG.x + 4, 0, ROW.cz + 1.5), Math.PI / 2); }
  if (m === 'tur') mulaiTur(0);
  terapkan();
}

/* ---------- jalan kaki ---------- */
const jalan = { pos: V(0, 0, 0), kaki: 0, y: 0, yaw: 0, pitch: 0, tuas: [0, 0] }, tombol = new Set();
function mulaiJalan(p, yaw, kaki = 0) {
  gerak = null; S.mode = 'jalan'; orbit.enabled = false; $('#panel').hidden = true; S.pilih = null; jalan.pos.copy(p); jalan.kaki = jalan.y = kaki; jalan.yaw = yaw; jalan.pitch = -.06; kam.fov = innerWidth < innerHeight ? 78 : 66; kam.updateProjectionMatrix();
  const t = $('#petunjuk'); t.textContent = sentuh ? 'Geser tuas kiri untuk berjalan, geser layar untuk menoleh' : 'W A S D atau tombol panah untuk berjalan, seret untuk menoleh, Shift untuk lebih cepat'; t.hidden = false; clearTimeout(mulaiJalan.t); mulaiJalan.t = setTimeout(() => t.hidden = true, 7000); kv.focus({ preventScroll: true });
}
function masuk(k, r) {   // berdiri di ruang r, atau di teras depan pintu
  const [u, v, a] = r ? r.p : [k.tipe === 'A' ? 5.1 : 5, -3.4, Math.PI], y = r ? (r.lt === 1 ? F1 : F2) - (r.luar ? .06 : 0) : 0, q = dunia(k, u, v), fx = k.letak.tanda * Math.sin(a), fz = -k.letak.arah * Math.cos(a);
  if (S.mode === 'tur') hentikanTur(); mulaiJalan(q, Math.atan2(-fx, -fz), MUKA + y); perbaruiDekat(); terapkan();
}
const LOT_HIJAU = [klip(172.2, 999, -1, ROW.z0)];
function tinggiDunia(x, z, kaki) {
  for (const k of kap) { const [u, v] = lokal(k, x, z); if (u > -4.6 && u < k.rumah.W + 1 && v > -5 && v < k.rumah.D + 2) { const h = tinggiPijak(k.rumah, u, v, kaki - MUKA); return MUKA + h; } }
  if (!didalam(BATAS, x, z)) return 0;
  const d = Math.hypot(x - PUTAR.x, z - PUTAR.z);
  if (x < X_KAP) { if (d < PUTAR.r) return .3; if (d < PUTAR.R) return 0; if (x > PUTAR.x && z > ROW.a0 && z < ROW.a1) return 0; if (Math.abs(x - 16.7) < 2.5 && Math.abs(z - 38.6) < 2.5) return MUKA + .55; if (Math.abs(x - 16.7) < .9 && z > 35.5 && z < 36.2) return MUKA + .26; return MUKA; }
  if (z > ROW.z0 && z < ROW.z1) return z > ROW.a0 && z < ROW.a1 ? 0 : .13; return MUKA;
}
function dorongDunia(x, z, kaki) {
  for (const k of kap) { const [u, v] = lokal(k, x, z); if (u > -5 && u < k.rumah.W + 2 && v > -5.5 && v < k.rumah.D + 3) { const [a, b] = dorong(k.rumah, u, v, kaki - MUKA), p = dunia(k, a, b); x = p.x; z = p.z; } }
  for (let n = 0; n < 2; n++) for (const l of [lahan.ruas, ruasKap]) for (const [ax, az, bx, bz, t] of l) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, s = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0, px = x - ax - s * dx, pz = z - az - s * dz, d = Math.hypot(px, pz), r = t + .22; if (d < r && d > 1e-6) { x += px / d * (r - d); z += pz / d * (r - d); } }
  return [Math.max(-20, Math.min(215, x)), Math.max(-40, Math.min(95, z))];
}
function langkah(dt) {
  let f = (tombol.has('w') || tombol.has('arrowup') ? 1 : 0) - (tombol.has('s') || tombol.has('arrowdown') ? 1 : 0) - jalan.tuas[1], s = (tombol.has('d') ? 1 : 0) - (tombol.has('a') ? 1 : 0) + jalan.tuas[0];
  jalan.yaw += ((tombol.has('arrowleft') || tombol.has('q') ? 1 : 0) - (tombol.has('arrowright') || tombol.has('e') ? 1 : 0)) * dt * 1.8;
  const L = Math.hypot(f, s); if (L > 1) { f /= L; s /= L; }
  if (L > .05) { const v = (tombol.has('shift') ? 6.5 : 2.8) * dt, n = Math.max(1, Math.ceil(v / .08)), sn = Math.sin(jalan.yaw), cs = Math.cos(jalan.yaw), dx = (-sn * f + cs * s) * v / n, dz = (-cs * f - sn * s) * v / n;
    for (let i = 0; i < n; i++) { let [x, z] = dorongDunia(jalan.pos.x + dx, jalan.pos.z + dz, jalan.kaki); const h = tinggiDunia(x, z, jalan.kaki); if (h > jalan.kaki + .37) break; jalan.pos.x = x; jalan.pos.z = z; jalan.kaki = h; } }
  jalan.y += (jalan.kaki - jalan.y) * Math.min(1, dt * 11);
  kam.position.set(jalan.pos.x, jalan.y + 1.6, jalan.pos.z); kam.rotation.set(jalan.pitch, jalan.yaw, 0, 'YXZ');
}
let ketDekat = '';
function perbaruiDekat() {
  let ganti = false, teks = '', dalam = null; const p = S.mode === 'jalan' ? jalan.pos : kam.position, rendah = S.mode === 'jalan' || kam.position.y < 16;
  for (const k of kap) { const d = rendah && Math.hypot(p.x - k.letak.cx, p.z - k.letak.z - k.letak.arah * 5) < 26; if (d !== !!k.dekat) { k.dekat = d; ganti = true; }
    if (didalam(k.poli, p.x, p.z)) { const [u, v] = lokal(k, p.x, p.z), lt = jalan.kaki - MUKA > 2.4 ? 2 : 1, r = RUANG[k.tipe].find(r => r.lt === lt && u > r.r[0] && u < r.r[2] && v > r.r[1] && v < r.r[3]) || RUANG[k.tipe].find(r => r.n === 'Tangga' && u > r.r[0] && u < r.r[2] && v > r.r[1] && v < r.r[3]); dalam = r ? k : null; teks = `Kapling ${k.no}, ${r ? r.n.toLowerCase() : v < 0 ? 'halaman depan' : 'halaman'}`; } }
  if (ganti) terapkan();
  if (!teks) teks = !didalam(BATAS, p.x, p.z) ? 'Jl. Ir. H. Juanda Dalam' : p.x < 22 ? (p.z < 13 ? 'Taman bermain' : p.z > 31.6 ? 'Taman resapan' : 'Putaran kendaraan') : p.x > 172 && p.z < 18 ? 'Pos jaga' : 'Jalan perumahan';
  if (S.mode === 'jalan' && teks !== ketDekat) $('#lokasi').textContent = ketDekat = teks;
  const c = CAHAYA[S.jam].l; lampuDalam.intensity = S.mode === 'jalan' && dalam ? 4 + c * 9 : S.pilih ? c * 26 : 0;
  if (S.mode === 'jalan') lampuDalam.position.set(p.x, jalan.kaki + 2.4, p.z); else if (S.pilih) lampuDalam.position.copy(S.pilih.g.position).add(V(0, 6, S.pilih.letak.arah * 5));
  if (c) { const t = S.mode === 'jalan' || S.mode === 'tur' ? p : orbit.target; [...lahan.lampu].sort((a, b) => Math.abs(a[0] - t.x) - Math.abs(b[0] - t.x)).slice(0, 5).forEach((q, i) => { lampuJalan[i].position.set(...q); lampuJalan[i].intensity = c * 45; }); } else lampuJalan.forEach(l => l.intensity = 0);
}

/* ---------- mobil lewat: masuk di lajur kiri, memutar, keluar lagi ---------- */
const jalur = (() => {
  const c = PUTAR, r = 6.1, p = [], jl = (z, o) => { for (let i = 1; i < JALAN_RAYA.length; i++) { const a = JALAN_RAYA[i - 1], b = JALAN_RAYA[i]; if (z <= b[1]) { const t = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t + o; } } };
  for (const z of [120, 95, 75, 58, 42, 32]) p.push(V(jl(z, -1.2), 0, z)); p.push(V(GERBANG.x + 3, 0, 24.4), V(GERBANG.x - 4, 0, 23.9), V(150, 0, 23.9), V(100, 0, 23.9), V(50, 0, 23.9), V(26, 0, 23.9), V(20, 0, 25.1));
  for (let a = .95; a < Math.PI * 2 - .9; a += .5) p.push(V(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r)); p.push(V(20, 0, 19.7), V(26, 0, 20.7), V(50, 0, 20.7), V(100, 0, 20.7), V(150, 0, 20.7), V(GERBANG.x - 4, 0, 20.7), V(GERBANG.x + 3.5, 0, 19.4)); for (const z of [9, -5, -25, -50, -85]) p.push(V(jl(z, -1.2), 0, z));
  return new THREE.CatmullRomCurve3(p, false, 'centripetal');
})();
const PJ = jalur.getLength(); jalur.arcLengthDivisions = 600; jalur.updateArcLengths();
const lewat = ['#c9302c', '#eceeef', '#2b4d78'].map((w, i) => { const g = mobil(w, M, false), b = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: noda(), transparent: true, depthWrite: false })); b.position.y = .035; g.add(b); scene.add(g); return { g, s: PJ * (.2 + i / 3) % PJ }; });
function noda() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function jalankanMobil(dt) { for (const m of lewat) { const p = jalur.getPointAt(m.s / PJ), t = jalur.getTangentAt(m.s / PJ); const henti = S.mode === 'jalan' && Math.hypot(p.x + t.x * 4 - jalan.pos.x, p.z + t.z * 4 - jalan.pos.z) < 5; if (!henti) m.s = (m.s + dt * 5.5) % PJ; m.g.position.set(p.x, .02, p.z); m.g.rotation.y = Math.atan2(t.x, t.z); const e = Math.min(1, m.s / 8, (PJ - m.s) / 8); m.g.scale.setScalar(Math.max(.01, e)); } }

/* ---------- tur ---------- */
const TUR = () => { const a = kap.find(k => k.no === 9), P = (k, u, v, y) => dunia(k, u, v, y), nr = neraca(kap), dl = RUANG.A, R = n => { const r = dl.find(r => r.n === n), [u, v, s] = r.p, y = (r.lt === 1 ? F1 : F2) + 1.6, q = P(a, u, v, y); return [q, q.clone().add(V(a.letak.tanda * Math.sin(s) * 3, -.35, -a.letak.arah * Math.cos(s) * 3))]; }, [u1, u2] = arahUdara();
  return [
    { p: u1, t: u2, s: `Tanah <b>${LUAS_SERTIFIKAT.toLocaleString('id-ID')} m²</b> ini dibagi menjadi ${S.n} kapling`, d: 7 },
    { p: V(202, 13, 40), t: V(172, 2, 21), s: 'Satu <b>gerbang</b> di Jl. Ir. H. Juanda Dalam, dengan pos jaga di sampingnya', d: 7 },
    { p: V(122, 9, 23.4), t: V(98, 0, 22), s: `Jalan <b>${koma(ROW.a1 - ROW.a0)} meter</b>, cukup untuk dua mobil berpapasan`, d: 8, ukur: 'jalan' },
    { p: V(40, 21, 30), t: V(12, 0, 22), s: 'Di ujung ada <b>putaran</b>, jadi mobil keluar tanpa harus mundur', d: 8, ukur: 'putar' },
    { p: V(24, 6, 15.5), t: V(8, 1, 5), s: 'Taman bermain ada di ujung barat, paling <b>jauh</b> dari jalan raya', d: 7 },
    { p: V(23, 8, 30.5), t: V(9, 0, 39), s: '<b>Kolam resapan</b> dan balai warga di sudut selatan', d: 7 },
    { p: P(a, 13, -13.5, 6), t: P(a, 4, 2, 2.6), s: 'Lantai rumah dinaikkan sekitar <b>0,9 meter</b> dari jalan', d: 7 },
    { p: P(a, 4.5, -7.5, 19), t: P(a, 4.5, 4.6, .6), s: 'Lantai satu: ruang tamu, keluarga, dapur, dan <b>kamar orang tua</b>', d: 8, buka: 'l1', k: a },
    { p: R('Ruang keluarga')[0], t: R('Ruang keluarga')[1], s: '<b>Ruang keluarga</b> menyambung ke dapur dan halaman belakang', d: 7 },
    { p: P(a, 4.5, -7.5, 23), t: P(a, 4.5, 4.6, 3.8), s: 'Lantai dua: tiga kamar tidur, sekaligus <b>tempat naik</b> saat banjir', d: 8, buka: 'l2', k: a },
    { p: R('Kamar utama')[0], t: R('Kamar utama')[1], s: '<b>Kamar utama</b> dengan kamar mandi sendiri', d: 7 },
    { p: V(60, 74, 104), t: V(88, 0, 24), s: `Lahan kapling ${koma(nr.kavling / LUAS_SERTIFIKAT * 100, 0)}%, jalan ${koma(nr.jalan / LUAS_SERTIFIKAT * 100, 0)}%, dan <b>ruang hijau ${koma(nr.rth / LUAS_SERTIFIKAT * 100, 0)}%</b>`, d: 9 },
  ]; };
const tur = { i: 0, t: 0, jeda: false, langkah: [] };
function mulaiTur(i) { tur.langkah = TUR(); tur.jeda = false; $('#t-jeda').textContent = 'Jeda'; tampilTur(i); }
function tampilTur(i) {
  tur.i = Math.max(0, Math.min(tur.langkah.length - 1, i)); tur.t = 0; const l = tur.langkah[tur.i]; S.turUkur = l.ukur; S.pilih = l.k || null; S.lapis = l.buka || 'utuh'; $('#takarir p').innerHTML = l.s; terapkan();
  const jauh = innerWidth < innerHeight && l.p.y > 3.2 && !l.buka || innerWidth < innerHeight && l.buka ? 1.45 : 1; terbang(tur.i === 0 ? l.p : l.t.clone().add(l.p.clone().sub(l.t).multiplyScalar(jauh)), l.t, 2.2, l.p.distanceTo(l.t) < 4 ? (innerWidth < innerHeight ? 80 : 66) : 42);
}
function hentikanTur() { S.turUkur = null; S.pilih = null; S.lapis = 'utuh'; }
$('#t-maju').onclick = () => tur.i === tur.langkah.length - 1 ? aturMode('udara') : tampilTur(tur.i + 1); $('#t-mundur').onclick = () => tampilTur(tur.i - 1);
$('#t-jeda').onclick = e => { tur.jeda = !tur.jeda; e.target.textContent = tur.jeda ? 'Lanjut' : 'Jeda'; }; $('#t-tutup').onclick = () => aturMode('udara');

/* ---------- panel ---------- */
const panel = $('#panel');
function panelKapling() {
  const k = S.pilih, T = TIPE[k.tipe], dua = T.lantai === 2, lb = T.W * T.D * T.lantai, lap = [['utuh', 'Utuh'], ...(dua ? [['l2', 'Lantai 2']] : []), ['l1', dua ? 'Lantai 1' : 'Tanpa atap']];
  const daftar = lt => `<ul class="ruang">${RUANG[k.tipe].map((r, i) => r.lt === lt && r.n !== 'Lorong' ? `<li><button data-r="${i}">${r.n}<span>${koma(r.r[2] - r.r[0])} × ${koma(r.r[3] - r.r[1])} m</span></button></li>` : '').join('')}</ul>`;
  panel.innerHTML = `<button class="tutup" aria-label="Tutup">×</button><h2>Kapling ${k.no}</h2><p>Sisi ${k.sisi === 'U' ? 'utara' : 'selatan'}, muka rumah menghadap ${k.sisi === 'U' ? 'selatan' : 'utara'}</p>
  <dl><dt>Luas tanah</dt><dd>${koma(k.luas, 0)} m²</dd><dt>Lebar muka</dt><dd>${koma(k.lebarMuka)} m</dd><dt>Luas bangunan</dt><dd>${lb} m²</dd><dt>Tapak bangunan</dt><dd>${koma(T.W * T.D / k.luas * 100, 0)}% dari tanah</dd></dl>
  <h3>Rumah di kapling ini</h3><div class="segmen" data-g="tipe">${Object.entries(TIPE).map(([t, v]) => `<button data-t="${t}" aria-pressed="${t === k.tipe}">${v.nama}, ${v.lantai} lantai</button>`).join('')}</div>
  <h3>Lihat bagian</h3><div class="segmen">${lap.map(([v, n]) => `<button data-l="${v}" aria-pressed="${v === S.lapis}">${n}</button>`).join('')}</div>
  <button class="utama" id="masuk">Masuk ke rumah ini</button>
  <h3>Langsung ke ruang${dua ? ', lantai 1' : ''}</h3>${daftar(1)}${dua ? `<h3>Lantai 2</h3>${daftar(2)}` : ''}`;
  panel.hidden = false;
}
function panelDaftar() {
  const n = neraca(kap), ps = v => koma(v / LUAS_SERTIFIKAT * 100, 0) + '%', b = [['Lahan kapling', n.kavling, '#d08b5b'], ['Jalan dan saluran', n.jalan, '#7b858c'], ['Taman dan resapan', n.rth, '#5f9a4c']];
  panel.innerHTML = `<button class="tutup" aria-label="Tutup">×</button><h2>${S.n} kapling</h2><p>Rata-rata ${koma(n.kavling / S.n, 0)} m² per kapling</p><div class="neraca">${b.map(([, v, w]) => `<i style="flex:${v};background:${w}"></i>`).join('')}</div>
  <dl>${b.map(([t, v, w]) => `<dt><span class="kotak" style="background:${w}"></span>${t}</dt><dd>${koma(v, 0)} m² (${ps(v)})</dd>`).join('')}<dt>Total sesuai sertifikat</dt><dd>${LUAS_SERTIFIKAT.toLocaleString('id-ID')} m²</dd></dl>
  <table><thead><tr><th>Kapling</th><th>Muka</th><th>Rumah</th><th>Luas</th></tr></thead><tbody>${kap.map(k => `<tr><td><button data-k="${k.no}">Nomor ${k.no}</button></td><td>${koma(k.lebarMuka)} m</td><td>${TIPE[k.tipe].nama}</td><td>${koma(k.luas, 0)} m²</td></tr>`).join('')}</tbody></table>
  <p class="catatan">Titik batas ditelusuri dari Google Maps lalu disesuaikan ke luas sertifikat. Angka final perlu pengukuran di lapangan.</p>`; panel.hidden = false; panel.scrollTop = 0; aturGeser();
}
panel.onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const k = S.pilih, d = b.dataset;
  if (b.className === 'tutup') { panel.hidden = true; aturGeser(); if (S.pilih) { S.pilih = null; terapkan(); S.mode === 'denah' ? kamDenah() : kamUdara(); } }
  else if (d.k) pilih(kap.find(q => q.no == d.k));
  else if (d.l) { S.lapis = d.l; panelKapling(); terapkan(); kamRumah(); }
  else if (d.t && d.t !== k.tipe) { pilihanTipe[S.n + ':' + k.no] = d.t; const no = k.no; S.pilih = null; susunUlang(); S.pilih = kap.find(q => q.no === no); S.lapis = 'utuh'; panelKapling(); terapkan(); }
  else if (b.id === 'masuk') masuk(k);
  else if (d.r) masuk(k, RUANG[k.tipe][d.r]);
};
$('#jumlah').onclick = e => { const n = +e.target.dataset?.n; if (!n || n === S.n) return; const m = S.mode; S.n = n; S.pilih = null; const terbuka = !panel.hidden; panel.hidden = true; document.querySelectorAll('#jumlah button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); if (m === 'jalan' || m === 'tur') aturMode('udara'); susunUlang(); if (terbuka) panelDaftar(); if (m !== 'denah') kamUdara(); else kamDenah(); };
$('#buka-daftar').onclick = () => { if (S.mode === 'jalan' || S.mode === 'tur') aturMode('udara'); S.pilih = null; terapkan(); panelDaftar(); };
$('#mode').onclick = e => e.target.dataset.m && aturMode(e.target.dataset.m);
$('#jam').onclick = e => e.target.dataset.j && aturJam(e.target.dataset.j);
$('#c-ukuran').onchange = e => { S.ukuran = e.target.checked; terapkan(); }; $('#c-label').onchange = e => { S.label = e.target.checked; terapkan(); }; $('#c-satelit').onchange = e => { S.satelit = e.target.checked; terapkan(); };

/* ---------- masukan ---------- */
let seret = null; const sinar = new THREE.Raycaster();
kv.addEventListener('pointerdown', e => { seret = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, t: performance.now() }; if (S.mode === 'jalan') kv.setPointerCapture(e.pointerId); });
kv.addEventListener('pointermove', e => { if (!seret || seret.id !== e.pointerId || S.mode !== 'jalan') return; const q = sentuh ? .0052 : .0036; jalan.yaw += (e.clientX - seret.x) * q; jalan.pitch = Math.max(-1.3, Math.min(1.3, jalan.pitch + (e.clientY - seret.y) * q)); seret.x = e.clientX; seret.y = e.clientY; });
addEventListener('pointerup', e => {
  if (!seret || seret.id !== e.pointerId) return; const s = seret; seret = null;
  if (e.target !== kv || Math.hypot(e.clientX - s.x0, e.clientY - s.y0) > 6 || performance.now() - s.t > 500 || (S.mode !== 'udara' && S.mode !== 'denah')) return;
  sinar.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); let best = null, bd = 1e9;
  for (const k of kap) { const [a, b] = [dunia(k, -.5, -1, 0), dunia(k, k.rumah.W + .5, k.rumah.D, k.lap.atap.visible ? 8 : 3)], bx = new THREE.Box3().setFromPoints([a, b]), h = sinar.ray.intersectBox(bx, V(0, 0, 0)); if (h && h.distanceTo(kam.position) < bd) { bd = h.distanceTo(kam.position); best = k; } }
  if (!best) { const h = sinar.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -MUKA), V(0, 0, 0)); if (h) best = kap.find(k => didalam(k.poli, h.x, h.z)); }
  if (best && best !== S.pilih) pilih(best);
});
addEventListener('pointercancel', () => seret = null);
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (S.mode === 'jalan' && /^([wasdqe]|arrow.*|shift)$/.test(k) && !e.metaKey && !e.ctrlKey) { tombol.add(k); e.preventDefault(); } if (k === 'escape') { if (S.mode !== 'udara') aturMode('udara'); else if (!panel.hidden) panel.querySelector('.tutup').click(); } });
addEventListener('keyup', e => tombol.delete(e.key.toLowerCase())); addEventListener('blur', () => tombol.clear());
{ const t = $('#tuas'), i = t.firstElementChild; let id = null; const g = e => { const r = t.getBoundingClientRect(); let x = (e.clientX - r.left - 58) / 46, y = (e.clientY - r.top - 58) / 46; const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } jalan.tuas = [x, y]; i.style.transform = `translate(${x * 36}px,${y * 36}px)`; }; t.onpointerdown = e => { id = e.pointerId; t.setPointerCapture(id); g(e); }; t.onpointermove = e => e.pointerId === id && g(e); t.onpointerup = t.onpointercancel = () => { id = null; jalan.tuas = [0, 0]; i.style.transform = ''; }; }
function ukuranLayar() { render.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); }
addEventListener('resize', ukuranLayar);

/* ---------- putaran utama ---------- */
let lalu = performance.now(), hitung = 0;
function bingkai(kini) {
  const dt = Math.min(.05, (kini - lalu) / 1000); lalu = kini;
  if (gerak) { gerak.t += dt / gerak.lama; const s = Math.min(1, gerak.t), e = s < .5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2; kam.position.lerpVectors(gerak.a, gerak.b, e); orbit.target.lerpVectors(gerak.c, gerak.d, e); kam.fov = gerak.f + (gerak.g - gerak.f) * e; kam.near = kam.position.y > 60 ? 2 : .08; kam.far = kam.position.y > 250 ? 2500 : 900; kam.updateProjectionMatrix(); kam.lookAt(orbit.target); if (s === 1) { gerak = null; orbit.enabled = S.mode !== 'jalan' && S.mode !== 'tur'; if (orbit.enabled) orbit.update(); } }
  else if (S.mode === 'jalan') langkah(dt); else if (S.mode !== 'tur') orbit.update();
  if (S.mode === 'tur') { if (!tur.jeda) { tur.t += dt; if (!gerak) { const a = dt * .018; if (kam.position.distanceTo(orbit.target) < 4) orbit.target.sub(kam.position).applyAxisAngle(V(0, 1, 0), a * 1.6).add(kam.position); else kam.position.sub(orbit.target).applyAxisAngle(V(0, 1, 0), a).add(orbit.target); kam.lookAt(orbit.target); } if (tur.t > tur.langkah[tur.i].d) tur.i === tur.langkah.length - 1 ? aturMode('udara') : tampilTur(tur.i + 1); } }
  const jk = kam.position.distanceTo(S.mode === 'jalan' ? kam.position : orbit.target); scene.fog.near = Math.max(260, jk * 1.25); scene.fog.far = Math.max(620, jk * 2.2);
  if (hitung++ % 8 === 0) { perbaruiDekat(); bayangan(); const d = kam.getWorldDirection(V(0, 0, 0)); let a = Math.hypot(d.x, d.z) > .02 ? Math.atan2(d.x, -d.z) : 0; $('#jarum').setAttribute('transform', `rotate(${(21.55 - a * 180 / Math.PI).toFixed(1)} 20 20)`); }
  terapGeser(dt); jalankanMobil(dt); render.render(scene, kam); gambarLabel(); requestAnimationFrame(bingkai);
}
async function mulai() {
  await document.fonts?.load('700 54px "Plus Jakarta Sans Variable"').catch(() => {});
  ukuranLayar(); susunUlang(); aturJam('siang'); const [a, b] = arahUdara(); kam.position.copy(a).add(V(30, 40, 40)); orbit.target.copy(b); kamUdara(2.4);
  requestAnimationFrame(t => { lalu = t; bingkai(t); $('#muat').remove(); });
}
window.__uji = { S, kam, orbit, jalan, aturMode, aturJam, pilih, masuk, tampilTur, tur, RUANG, get kap() { return kap; }, info: () => render.info.render, langsung: () => { if (gerak) gerak.t = 1; } };
setTimeout(mulai, 30);
