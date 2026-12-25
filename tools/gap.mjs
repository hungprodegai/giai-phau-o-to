// Tìm mặt bị gập hoặc lộn trong ra ngoài, thứ làm mặt cắt lem nhem và lỗ khoan biến mất:  node tools/gap.mjs [mẫu tên chi tiết]
// Cách dò: chấm điểm ngẫu nhiên trên mặt, nhích vào trong một chút rồi bắn tia ra ngoài. Đang ở trong lòng vật thì phải gặp mặt sau nhiều hơn mặt trước.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
const mau = process.argv[2] ? new RegExp(process.argv[2]) : null, { nodes, sys, geos } = JSON.parse(readFileSync('data/car.json', 'utf8')), buf = gunzipSync(readFileSync('data/car.bin')), luoi = [], V = THREE.Vector3;
let off = 0, gi = 0; for (const s of sys) { // đọc y như src/data.js
  const P = [], I = [], lay = (n) => { const a = buf.subarray(off, off + n); off += n; return a; }; for (let k = 0; k < 10; k++) P.push(lay(s.v)); for (let k = 0; k < 3; k++) I.push(lay(s.i)); off += 3 * (s.j ?? 0);
  for (let q = 0, v = 0, w = 0; q < s.g; q++) {
    const { b, v: nv, i: ni } = geos[gi++], pos = new Float32Array(nv * 3), idx = new Uint32Array(ni), L = [0, 0, 0]; let hi = 0;
    for (let i = 0; i < nv; i++, v++) for (let k = 0; k < 3; k++) { const z = P[k * 2][v] | (P[k * 2 + 1][v] << 8); L[k] = (L[k] + ((z >>> 1) ^ -(z & 1))) & 0xffff; pos[i * 3 + k] = b[k] + L[k] * (b[k + 3] - b[k]) / 65535; }
    for (let i = 0; i < ni; i++, w++) { const d = I[0][w] | (I[1][w] << 8) | (I[2][w] << 16); idx[i] = hi - d; if (!d) hi++; } luoi.push({ pos, idx });
  }
}
const dung = new Map(); for (const n of nodes) if (n.g >= 0 && !dung.has(n.g) && (!mau || mau.test(n.id))) dung.set(n.g, n.id);
let hat = 12345; const ngau = () => (hat = (hat * 48271) % 2147483647) / 2147483647, a = new V(), b = new V(), c = new V(), n = new V(), d = new V(), ray = new THREE.Ray(), xau = [];
for (const [g, id] of dung) {
  const { pos, idx } = luoi[g], nt = idx.length / 3, cong = new Float64Array(nt), G = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)).setIndex(new THREE.BufferAttribute(idx, 1)), cay = new MeshBVH(G, { indirect: true }); let S = 0, cho = '';
  const goc = (t) => { a.fromArray(pos, idx[t * 3] * 3); b.fromArray(pos, idx[t * 3 + 1] * 3).sub(a); c.fromArray(pos, idx[t * 3 + 2] * 3).sub(a); n.copy(b).cross(c); }; for (let t = 0; t < nt; t++) { goc(t); cong[t] = S += n.length() / 2; }
  const dem = (N) => { let k = 0; for (let q = 0; q < N; q++) { const x = ngau() * S; let lo = 0, hi = nt - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cong[m] < x) lo = m + 1; else hi = m; } goc(lo); let u = ngau(), v = ngau(); if (u + v > 1) { u = 1 - u; v = 1 - v; } a.addScaledVector(b, u).addScaledVector(c, v); ray.origin.copy(a).addScaledVector(n.normalize(), -0.004); ray.direction.set(ngau() - 0.5, ngau() - 0.5, ngau() - 0.5).normalize(); let w = 0; for (const h of cay.raycast(ray, THREE.DoubleSide)) w += Math.sign(h.face.normal.dot(ray.direction)); if (w < 1) { k++; cho = a.toArray().map((z) => z.toFixed(0)).join(', '); } } return k / N; };
  if (dem(200) > 0.005) { const r = dem(6000); if (r > 0.004) xau.push([r, `${id}: ${(r * 100).toFixed(1)}% mặt bị gập (${Math.round(r * S)} mm²), gần điểm ${cho}`]); }
}
console.log(xau.length ? xau.sort((x, y) => y[0] - x[0]).map((x) => x[1]).join('\n') : `Ổn: ${dung.size} hình, không có mặt nào bị gập.`); process.exit(xau.length ? 1 : 0);
