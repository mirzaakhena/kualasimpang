// Perakit geometri: kumpulkan bentuk per material lalu gabung menjadi satu mesh per material.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map();
const siap = (kunci, buat) => {          // geometri non-indexed, UV planar dalam meter
  if (cache.has(kunci)) return cache.get(kunci);
  let g = buat(); if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  const d = { p: p.array, n: n.array, uv, c: p.count };
  if (cache.size < 4000) cache.set(kunci, d);
  return d;
};

const ALIAS = { kayu: 'cat', batu: 'cat', daunPadat: 'cat' };   // satu material = lebih sedikit draw call
export class Kit {
  constructor() { this.b = {}; }
  tambah(mat, warna, d, m) {
    mat = ALIAS[mat] || mat;
    const b = this.b[mat] ??= { p: [], n: [], uv: [], c: [] };
    const nm = new THREE.Matrix3().getNormalMatrix(m), v = V(), w = V(); _c.set(warna);
    for (let i = 0; i < d.c; i++) {
      v.fromArray(d.p, i * 3).applyMatrix4(m); w.fromArray(d.n, i * 3).applyMatrix3(nm).normalize();
      b.p.push(v.x, v.y, v.z); b.n.push(w.x, w.y, w.z); b.uv.push(d.uv[i * 2], d.uv[i * 2 + 1]); b.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  _t(x, y, z, r = [0, 0, 0], s = 1) { return _m.compose(V(x, y, z), _q.setFromEuler(_e.set(...r)), V(s, s, s)).clone(); }
  // kotak dengan titik pusat; UV digeser ke koordinat dunia agar pola bata/ubin menyambung
  kotak(mat, warna, x, y, z, w, h, d, r) {
    const g = siap(`k${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
    return this.tambah(mat, warna, r ? g : { ...g, uv: geser(g, x, y, z) }, this._t(x, y, z, r));
  }
  // kotak dari sudut ke sudut
  isi(mat, warna, x0, y0, z0, x1, y1, z1) { return this.kotak(mat, warna, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); }
  bulat(mat, warna, x, y, z, w, h, d, rad = .06, r) {
    rad = Math.min(rad, w / 2.01, h / 2.01, d / 2.01);
    return this.tambah(mat, warna, siap(`r${w},${h},${d},${rad}`, () => new RoundedBoxGeometry(w, h, d, 2, rad)), this._t(x, y, z, r));
  }
  tabung(mat, warna, x, y, z, r1, r2, h, seg = 14, r) { return this.tambah(mat, warna, siap(`t${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), this._t(x, y, z, r)); }
  bola(mat, warna, x, y, z, rad, seg = 14, r) { return this.tambah(mat, warna, siap(`b${rad},${seg}`, () => new THREE.SphereGeometry(rad, seg, Math.ceil(seg * .7))), this._t(x, y, z, r)); }
  geo(mat, warna, g, x = 0, y = 0, z = 0, r) { return this.tambah(mat, warna, siap(g.uuid, () => g), this._t(x, y, z, r)); }
  // pelat datar dari poligon [x,z]
  pelat(mat, warna, poli, y0, y1, lubang = []) {
    const sh = new THREE.Shape(poli.map(p => new THREE.Vector2(p[0], -p[1])));
    lubang.forEach(l => sh.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(p[0], -p[1])))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    return this.geo(mat, warna, g, 0, y0, 0);
  }
  buat() {                                   // → { namaMaterial: BufferGeometry }
    const o = {};
    for (const [k, b] of Object.entries(this.b)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      o[k] = g;
    }
    return o;
  }
}
function geser(g, x, y, z) {
  const uv = new Float32Array(g.uv.length);
  for (let i = 0; i < g.c; i++) {
    const ax = Math.abs(g.n[i * 3]), ay = Math.abs(g.n[i * 3 + 1]);
    const [a, b] = ay > .5 ? [x, z] : ax > .5 ? [z, y] : [x, y];
    uv[i * 2] = g.uv[i * 2] + a; uv[i * 2 + 1] = g.uv[i * 2 + 1] + b;
  }
  return uv;
}
const TANPA_BAYANG = new Set(['kaca', 'kacaMobil', 'aspal', 'rumput', 'marka']);
export function jadikanGrup(geos, mats, bayang = true) {
  const g = new THREE.Group();
  for (const k in geos) { const m = new THREE.Mesh(geos[k], mats[k]); if (!mats[k]) throw new Error('material? ' + k);
    m.castShadow = bayang && !TANPA_BAYANG.has(k); m.receiveShadow = k !== 'kaca'; g.add(m); }
  return g;
}
