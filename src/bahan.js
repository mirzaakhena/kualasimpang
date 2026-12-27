// Material & tekstur prosedural (digambar di canvas, tanpa berkas luar)
import * as THREE from 'three';
export const acak = (b => () => { b |= 0; b = b + 0x6D2B79F5 | 0; let t = Math.imul(b ^ b >>> 15, 1 | b); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; });
const R = acak(7);
function tekstur(px, meter, gambar) {
  const c = document.createElement('canvas'); c.width = c.height = px; gambar(c.getContext('2d'), px);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / meter, 1 / meter); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const abu = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
const bintik = (x, s, n, lo, hi, r, a) => { for (let i = 0; i < n; i++) { x.fillStyle = abu(lo + R() * (hi - lo) | 0, a); x.fillRect(R() * s, R() * s, r * (.5 + R()), r * (.5 + R())); } };
const susunan = (kol, baris, celah, dasar, lo, hi) => (x, s) => { x.fillStyle = abu(dasar); x.fillRect(0, 0, s, s); const w = s / kol, h = s / baris;
  for (let j = 0; j < baris; j++) for (let i = 0; i < kol; i++) { const v = lo + R() * (hi - lo) | 0, ox = j % 2 ? w / 2 : 0; x.fillStyle = abu(v); for (const o of [0, -s]) { x.fillRect(i * w + ox + o + celah / 2, j * h + celah / 2, w - celah, h - celah); } } bintik(x, s, 900, 90, 255, 3, .08); };

export function buatBahan() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o });
  const M = {
    cat: std({}), kilap: std({ roughness: .28 }), logam: std({ roughness: .4, metalness: .45 }),
    kaca: std({ emissive: '#ffb65a', emissiveIntensity: 0, roughness: .06, metalness: .1, transparent: true, opacity: .32, depthWrite: false }), kacaMobil: std({ roughness: .1, metalness: .3 }),
    cermin: std({ roughness: .04, metalness: .95 }),
    lampu: std({ emissive: '#ffca7a', emissiveIntensity: .5 }),
    genteng: std({ roughness: .8, map: tekstur(512, 2, (x, s) => { x.fillStyle = abu(205); x.fillRect(0, 0, s, s); const n = 8, h = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 200 + R() * 55 | 0, w = s / n; const g = x.createLinearGradient(i * w, 0, (i + 1) * w, 0); g.addColorStop(0, abu(v - 85)); g.addColorStop(.25, abu(v)); g.addColorStop(.7, abu(v - 15)); g.addColorStop(1, abu(v - 85)); x.fillStyle = g; x.fillRect(i * w, j * h, w, h); x.fillStyle = 'rgba(0,0,0,.33)'; x.fillRect(i * w, j * h, w, 6); } }) }),
    bata: std({ map: tekstur(512, 1.2, susunan(5, 12, 5, 238, 135, 215)) }),
    paving: std({ map: tekstur(512, 1.2, susunan(6, 12, 4, 120, 185, 245)) }),
    ubin: std({ roughness: .3, map: tekstur(256, 1.2, (x, s) => { x.fillStyle = abu(205); x.fillRect(0, 0, s, s); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = abu(244 + R() * 11 | 0); x.fillRect(i * s / 2 + 1, j * s / 2 + 1, s / 2 - 2, s / 2 - 2); } }) }),
    papan: std({ roughness: .5, map: tekstur(512, 1.6, (x, s) => { const n = 10; for (let j = 0; j < n; j++) { x.fillStyle = abu(198 + R() * 55 | 0); x.fillRect(0, j * s / n, s, s / n); for (let k = 0; k < 14; k++) { x.fillStyle = abu(120, .07); x.fillRect(0, (j + R()) * s / n, s, 1.5); } x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, j * s / n, s, 1.5); x.fillRect(R() * s, j * s / n, 2, s / n); } }) }),
    aspal: std({ roughness: .95, map: tekstur(512, 4, (x, s) => { x.fillStyle = abu(215); x.fillRect(0, 0, s, s); bintik(x, s, 14000, 130, 255, 3, .3); }) }),
    rumput: std({ roughness: 1, map: tekstur(1024, 9, (x, s) => { x.fillStyle = '#d9dfcf'; x.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { const a = R() * s, b = R() * s, r = 40 + R() * 90; for (const ox of [0, s, -s]) for (const oy of [0, s, -s]) { const g = x.createRadialGradient(a + ox, b + oy, 0, a + ox, b + oy, r), c = R() > .5 ? '255,255,225' : '120,150,100'; g.addColorStop(0, `rgba(${c},.16)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(a + ox - r, b + oy - r, 2 * r, 2 * r); } }
      for (let i = 0; i < 26000; i++) { x.strokeStyle = R() > .5 ? 'rgba(255,255,215,.28)' : 'rgba(50,85,35,.24)'; x.lineWidth = 1.3; const a = R() * s, b = R() * s; x.beginPath(); x.moveTo(a, b); x.lineTo(a + R() * 6 - 3, b - 3 - R() * 7); x.stroke(); } }) }),
    daun: std({ roughness: .75 }), air: std({ roughness: .06, metalness: .2 }), marka: std({ roughness: .7 }),
  };
  return M;
}
export function langit(jam) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const W = { siang: ['#3f8fd0', '#9fd0ec', '#e4f1f3'], sore: ['#5c7fae', '#eebd8f', '#fbdcae'], malam: ['#070d1c', '#14233f', '#2a3b57'] }[jam];
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, W[0]); g.addColorStop(.4, W[1]); g.addColorStop(.5, W[2]); g.addColorStop(1, W[2]); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const q = acak(21);
  if (jam === 'malam') for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${.3 + q() * .6})`; x.fillRect(q() * 1024, q() * 230, 1.2, 1.2); }
  else for (let i = 0; i < 26; i++) { const cx = q() * 1024, cy = 120 + q() * 100, w = 30 + q() * 60; for (let k = 0; k < 14; k++) { const a = cx + (q() - .5) * w * 2, b = cy + (q() - .6) * w * .28, rr = w * (.15 + q() * .3), gr = x.createRadialGradient(a, b, 0, a, b, rr); gr.addColorStop(0, jam === 'sore' ? 'rgba(255,232,210,.32)' : 'rgba(255,255,255,.36)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); for (const o of [0, 1024, -1024]) { x.setTransform(1, 0, 0, 1, o, 0); x.fillStyle = gr; x.fillRect(a - rr, b - rr, 2 * rr, 2 * rr); } x.setTransform(1, 0, 0, 1, 0, 0); } }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return { t, kabut: W[2] };
}
