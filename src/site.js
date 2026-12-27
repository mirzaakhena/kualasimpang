// Geometri bidang tanah & pembagian kapling (tanpa three.js, supaya bisa diuji di Node).
// Sistem koordinat lokal (meter): x = sejajar batas utara, ke arah Jl. Ir. H. Juanda; z = ke arah selatan.
// Titik batas ditelusuri dari screenshot pengukuran Google Maps, lalu diskalakan ke luas sertifikat.
export const LUAS_SERTIFIKAT = 8355;
const PX = [[208,786],[356,1203],[1058,933],[1597,817],[1684,670],[1937,641],[1916,299],[1944,168],[1796,159]];
export const luas = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
export const SKALA = Math.sqrt(LUAS_SERTIFIKAT / luas(PX));
export const SUDUT = Math.atan2(159 - 786, 1796 - 208);
const c = Math.cos(SUDUT), s = Math.sin(SUDUT);
export const dariPx = (x, y) => { const dx = (x - 208) * SKALA, dy = (y - 786) * SKALA; return [dx * c + dy * s, -dx * s + dy * c]; };
// Screenshot pertama (tanpa garis ukur) didaftarkan ke screenshot kedua lewat kubah masjid & atap rumah tetangga.
export const S1 = { k: 0.6875, ox: 131.4, oy: 223, w: 1850, h: 1196 };
export const dariPx1 = (x, y) => dariPx((x - S1.ox) / S1.k, (y - S1.oy) / S1.k);
export const BATAS = PX.map(p => dariPx(...p));

export const ROW = { z0: 18, z1: 26.6, a0: 19.05, a1: 25.55, cz: 22.3 };   // ruang milik jalan 8,6 m; perkerasan 6,5 m
export const PUTAR = { x: 12, z: 22.3, R: 9.3, r: 3 };                     // putaran: jari-jari luar & pulau tengah
export const X_KAP = 22, X_UJUNG = 172.2;                                  // awal & akhir deret kapling

const potong = (p, sumbu, nilai, lebih) => {          // Sutherland–Hodgman satu sisi
  const o = [], d = q => (lebih ? q[sumbu] - nilai : nilai - q[sumbu]);
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = d(a), db = d(b);
    if (da >= 0) o.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return o;
};
export const klip = (x0, x1, z0, z1) => potong(potong(potong(potong(BATAS, 0, x0, true), 0, x1, false), 1, z0, true), 1, z1, false);
export const didalam = (p, x, z) => { let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
  return r; };
// rentang x yang benar-benar tersedia pada kedalaman z di dalam poligon kapling
const rentang = (p, z) => { const xs = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length];
  if ((a[1] - z) * (b[1] - z) < 0) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }); return [Math.min(...xs), Math.max(...xs)]; };

export const TIPE = {
  A: { nama: 'Tipe 180', lantai: 2, W: 9, D: 10, kiri: 3.9, kanan: 0 },    // kiri = ruang carport di samping rumah
  B: { nama: 'Tipe 120', lantai: 1, W: 11, D: 11, kiri: 0, kanan: 0 },
};
export const GSB = 5;

export function susun(jumlah) {
  const n = jumlah / 2, kap = [];
  const langkahU = (X_UJUNG - X_KAP) / n, langkahS = jumlah === 20 ? 14.7 : 18.4;
  for (let i = 0; i < n; i++) kap.push({ sisi: 'U', x0: X_KAP + i * langkahU, x1: X_KAP + (i + 1) * langkahU });
  for (let i = 0; i < n; i++) kap.push({ sisi: 'S', x0: X_KAP + i * langkahS, x1: i === n - 1 ? 999 : X_KAP + (i + 1) * langkahS });
  // nomor: dari gerbang masuk; sisi utara ganjil, sisi selatan genap
  kap.forEach((k, i) => {
    k.no = k.sisi === 'U' ? 2 * (n - i) - 1 : 2 * (n - (i - n));
    k.poli = k.sisi === 'U' ? klip(k.x0, k.x1, -1, ROW.z0) : klip(k.x0, k.x1, ROW.z1, 99);
    k.luas = luas(k.poli);
    const zs = k.poli.map(p => p[1]);
    k.dalam = Math.max(...zs) - Math.min(...zs);
    k.zf = k.sisi === 'U' ? ROW.z0 : ROW.z1;
    k.tipe = [6, 13].includes(k.no) ? 'B' : 'A';
    k.palet = (k.no * 7 >> 1) % 3;
    k.cermin = Math.floor((k.no - 1) / 2) % 2 === 1;
  });
  return kap.sort((a, b) => a.no - b.no);
}
// Posisi rumah: pusat x dari lebar yang tersedia sepanjang tapak rumah
export function taruh(k, tipe = k.tipe) {
  const T = TIPE[tipe], arah = k.sisi === 'U' ? -1 : 1;
  let a = -1e9, b = 1e9;
  for (let v = 1.5; v <= GSB + T.D; v += .5) { const [p, q] = rentang(k.poli, k.zf + arah * v); a = Math.max(a, p); b = Math.min(b, q); }
  // sumbu lokal u rumah: U diputar 180°, lalu bisa dicerminkan
  const tanda = (arah === 1 ? 1 : -1) * (k.cermin ? -1 : 1);
  const lebar = b - a, sisa = lebar - T.W - T.kiri;
  const uKiri = T.kiri + sisa / 2;                                          // jarak batas → dinding pada sisi carport
  const cx = tanda === 1 ? a + uKiri + T.W / 2 : b - uKiri - T.W / 2;
  return { cx, z: k.zf + arah * GSB, arah, tanda, sisa, a, b };
}
export function neraca(kap) {
  const kavling = kap.reduce((t, k) => t + k.luas, 0);
  // ruang jalan: badan ROW di antara deret + putaran barat (integrasi grid 10 cm)
  const badan = luas(klip(X_KAP, 999, ROW.z0, ROW.z1));
  let g = 0; for (let x = 0; x < X_KAP; x += .1) for (let z = 5; z < 40; z += .1)
    if (Math.hypot(x - PUTAR.x, z - PUTAR.z) < PUTAR.R && Math.hypot(x - PUTAR.x, z - PUTAR.z) > PUTAR.r || (x > PUTAR.x + 8 && z > ROW.z0 && z < ROW.z1 && Math.hypot(x - PUTAR.x, z - PUTAR.z) >= PUTAR.R)) g += .01;
  const jalan = badan + g;
  return { kavling, jalan, rth: LUAS_SERTIFIKAT - kavling - jalan };
}
