// Uji: luas pas dengan sertifikat, semua rumah muat di kaplingnya, dan semua ruang bisa dicapai berjalan kaki.
import assert from 'node:assert';
import { susun, taruh, neraca, luas, BATAS, TIPE, LUAS_SERTIFIKAT, didalam } from '../src/site.js';
import { bangun, RUANG, tinggiPijak, dorong, F1, F2 } from '../src/house.js';
assert(Math.abs(luas(BATAS) - LUAS_SERTIFIKAT) < .01);
for (const n of [16, 20]) {
  const kap = susun(n), N = neraca(kap);
  assert.equal(kap.length, n); assert.deepEqual(kap.map(k => k.no), [...Array(n)].map((_, i) => i + 1));
  for (const k of kap) for (const t of ['A', 'B']) {
    const p = taruh(k, t), T = TIPE[t];
    assert(p.sisa >= 1.5, `kapling ${k.no}/${n} tipe ${t} sisa ${p.sisa}`);
    for (const u of [-T.kiri, T.W]) for (const v of [0, T.D]) assert(didalam(k.poli, p.cx + p.tanda * (u - T.W / 2), p.z + p.arah * v), `rumah keluar kapling ${k.no}/${n} ${t}`);
  }
  console.log(n, 'kapling OK', Object.fromEntries(Object.entries(N).map(([a, b]) => [a, Math.round(b)])), 'luas', Math.round(Math.min(...kap.map(k => k.luas))), '–', Math.round(Math.max(...kap.map(k => k.luas))));
}
for (const t of ['A', 'B']) {
  const r = bangun(t), g = .1, key = (a, b, h) => `${a},${b},${h.toFixed(2)}`;
  const q = [[50, -40, 0]], seen = new Set([key(50, -40, 0)]), tiba = new Map(); let i = 0;
  while (i < q.length) {
    const [a, b, h] = q[i++], u = a * g, v = b * g;
    for (const m of RUANG[t]) if (u > m.r[0] && u < m.r[2] && v > m.r[1] && v < m.r[3] && (m.n === 'Tangga' ? h > F1 + .5 : Math.abs(h - (m.lt === 1 ? F1 : F2)) < .1)) tiba.set(m.lt + m.n, 1 + (tiba.get(m.lt + m.n) || 0));
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = a + da, y = b + db; if (x < -45 || x > 125 || y < -45 || y > 125) continue;
      const nh = tinggiPijak(r, x * g, y * g, h), [pu, pv] = dorong(r, x * g, y * g, h);
      if (Math.hypot(pu - x * g, pv - y * g) > .02) continue;
      const k = key(x, y, nh); if (!seen.has(k)) { seen.add(k); q.push([x, y, nh]); }
    }
  }
  for (const m of RUANG[t]) { const c = tiba.get(m.lt + m.n) || 0; console.log(t, m.lt, m.n, 'sel', c); assert(c > 15, `ruang tak tercapai: ${t} ${m.n}`);
    const y = m.lt === 1 ? F1 : F2, [pu, pv] = dorong(r, m.p[0], m.p[1], m.luar ? y - .06 : y); assert(Math.hypot(pu - m.p[0], pv - m.p[1]) < .02, `titik awal menabrak: ${t} ${m.lt} ${m.n} → ${pu.toFixed(2)},${pv.toFixed(2)}`); }
}
console.log('Semua uji lolos');
