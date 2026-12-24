// BỀ MẶT VỎ XE. Mọi tấm vỏ dựng phẳng ở toạ độ (u, v) rồi uốn lên cùng một mặt cong, nhờ vậy khe hở luôn đều.
import { V, Raw, clamp, lerp, poly, rc, circ, uni2, ez, bend, rawJoin, toRaw } from './kernel.mjs';

const H = Math.PI / 2;
export const SK = { xf: 1890, rf: 72, xb: -1946, rb: 62, belt: 1150, R: 434, ay: 402, uB: -2140 };
export const bow = (x) => 20 * (x / 2000) ** 2;
/** sườn xe lùi vào trong theo độ cao */
export const inset = (y) => (y <= 1150 ? 14 * ((y - 900) / 350) ** 2 : 7.14 + 0.16 * (y - 1150) + 6.07e-5 * (y - 1150) ** 2);
/** đường bao nhìn từ trên xuống: [x, z, nx, nz]; đi hết sườn thì vòng qua góc trước / góc sau */
const plan = (u) => {
  if (u > SK.xf) { const z = 868 - bow(SK.xf), a = (u - SK.xf) / SK.rf; return a < H ? [SK.xf + SK.rf * Math.sin(a), z - SK.rf * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)] : [SK.xf + SK.rf, z - SK.rf - (u - SK.xf - SK.rf * H), 1, 0]; }
  if (u < SK.xb) { const z = 868 - bow(SK.xb), a = (SK.xb - u) / SK.rb; return a < H ? [SK.xb - SK.rb * Math.sin(a), z - SK.rb * (1 - Math.cos(a)), -Math.sin(a), Math.cos(a)] : [SK.xb - SK.rb, z - SK.rb - (SK.xb - u - SK.rb * H), -1, 0]; }
  return [u, 868 - bow(u), 0, 1];
};
/** sườn phải: u = x, v = y (mặt ngoài hướng +Z) */
export const side = (u, v) => { const [x, z, nx] = plan(u), d = inset(v); return [x + (nx < 0 ? -nx * 0.45 * d : 0), v, z - d]; };
/** tai xe trước: như sườn, nhưng phía trên uốn tròn vào mặt phẳng nắp máy */
const RT = 46;
/** giá trị v trên tai xe ứng với chỗ cách mép ngoài d mm (d ≥ 46) */
export const fv = (d) => 1104 + RT * H + d - RT;
export const fend = (u, v) => {
  const [px, z, nx, nz] = plan(u), a = (v - 1104) / RT, d = v <= 1104 ? 0 : a <= H ? RT * (1 - Math.cos(a)) : RT + v - 1104 - RT * H, y = v <= 1104 ? v : 1104 + RT * (a <= H ? Math.sin(a) : 1);
  const x = px - nx * d, t = clamp((v - 700) / 404, 0, 1);
  return [x, y - (x - 790) * 0.036 * t * t * (3 - 2 * t), z - inset(Math.min(v, 1104)) - nz * d];
};
/** nửa bề rộng nắp máy tại x */
export const hoodW = (x) => 868 - 4.76 - bow(Math.min(x, SK.xf)) - 165;
const ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** nắp máy: u = z, v = x (mặt ngoài hướng +Y) */
export const hood = (u, v) => {
  const R = 40, x1 = 1919, a = (v - x1) / R, x = v <= x1 ? v : x1 + R * Math.sin(Math.min(a, 1.45)), dr = v <= x1 ? 0 : R * (1 - Math.cos(Math.min(a, 1.45))) + Math.max(0, a - 1.45) * R;
  const b = 13 * ss((330 + (x - 860) * -0.05 - Math.abs(u)) / 42) * ss((1900 - v) / 150), e = Math.max(0, Math.abs(u) - hoodW(x) + 16);
  return [x, 1153.5 - (x - 790) * 0.036 + 9 * (1 - (u / 700) ** 2) + b - dr - e * e / 26, u];
};
/** cạnh bên kính chắn gió (cột A): x theo độ cao */
export const xA = (y) => 806 - 0.6115 * (y - 1160);
/** kính chắn gió: u = −z (±760), v = y */
export const wsZ = (y) => side(xA(y), y)[2] - 15;
export const ws = (u, v) => [xA(v) + 44 * (1 - (u / 760) ** 2), v, -u * wsZ(v) / 760];
/** nóc: u = z, v = x */
export const roof = (u, v) => {
  const a = (v - 407) / 110, b = (-1888 - v) / 92, x = v > 407 ? 407 + 110 * Math.sin(a) : v < -1888 ? -1888 - 92 * Math.sin(b) : v, dx = v > 407 ? 110 * (1 - Math.cos(a)) : v < -1888 ? 92 * (1 - Math.cos(b)) : 0;
  const q = Math.abs(u), c = (q - 676) / 72, z = q > 676 ? 676 + 72 * Math.sin(c) : q, dz = 30 * (Math.min(q, 700) / 700) ** 2 + (q > 676 ? 72 * (1 - Math.cos(c)) : 0), h = 1792 - dx - 8 * ((v + 700) / 1200) ** 2;
  return [x - 44 * ss((v - 250) / 200) * (z / 745) ** 2, 1720 + (h - 1720) * (1 - dz / 72), Math.sign(u) * (z - bow(x) * z / 745)];
};
/** mặt trước: u = −z, v = y */
export const front = (u, v) => [1961 + 5 * (1 - (u / 740) ** 2), v, -u];
/** mặt sau / cửa hậu: u = z, v = y */
export const rear = (u, v) => { const d = inset(v); return [-2008 + 0.45 * d - 7 * (1 - (u / 690.5) ** 2), v, u * (1 - d / 690.5)]; };

// ── đường bao cửa, kính, hốc bánh trong toạ độ sườn (x, y) ──
export const OUT = {
  dF: () => poly([[-127, 588, 28], [738, 588, 55], [738, 1150, 16], [404, 1694, 46], [-127, 1694, 22]]), dR: () => poly([[-133, 588, 28], [-133, 1694, 22], [-926, 1694, 30], [-926, 700, 60], [-880, 588, 46]]),
  oF: () => poly([[-92, 620, 40], [710, 620, 60], [710, 1156, 20], [390, 1666, 45], [-92, 1666, 30]]), oR: () => poly([[-172, 620, 40], [-172, 1666, 30], [-896, 1666, 40], [-896, 760, 110], [-842, 620, 60]]),
  wF: () => poly([[-72, 1176, 18], [662, 1176, 22], [372, 1648, 32], [-72, 1648, 16]]), wR: () => poly([[-186, 1176, 18], [-186, 1648, 16], [-872, 1648, 24], [-872, 1176, 18]]), wQ: () => poly([[-1006, 1182, 42], [-1006, 1644, 42], [-1842, 1644, 42], [-1868, 1182, 42]]),
  arF: (r = SK.R) => circ(r, 1350, SK.ay, 96), arR: (r = SK.R) => circ(r, -1350, SK.ay, 96),
};
// độ mịn: chỗ uốn gắt cắt sẵn thành dải hẹp, chỗ phẳng để thưa
const R0 = (n, a, d) => Array.from({ length: n + 1 }, (_, i) => a + i * d), pm = (l) => [...l, ...l.map((v) => -v)];
side.L = [90, 100]; side.cuts = { u: R0(8, SK.xb, -12.17), v: [1150] };
fend.L = [90, 100]; fend.cuts = { u: R0(8, SK.xf, 14.14), v: R0(6, 1104, 12.04) };
hood.L = [100, 120]; hood.cuts = { u: pm([...R0(7, 232, 14), 668, 676, 684, 690, 695]), v: [...R0(3, 1750, 50), ...R0(6, 1919, 9.67)] };
roof.L = [120, 170]; roof.cuts = { u: pm(R0(6, 676, 13.6)), v: [...R0(6, 407, 20), ...R0(7, -1888, -17)] };
ws.L = [80, 130]; front.L = 130; rear.L = [130, 100];
export const J = (...g) => rawJoin(...g.flat(9).map(toRaw));
/** soi gương trái / phải cho lưới thô */
export const mirZ = (g) => { g = toRaw(g); const pos = Float32Array.from(g.pos, (v, i) => (i % 3 === 2 ? -v : v)), nor = Float32Array.from(g.nor, (v, i) => (i % 3 === 2 ? -v : v)), idx = g.idx.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } return new Raw(pos, nor, idx); };
/** điểm trên mặt cong, nhích ra ngoài w mm */
export const at3 = (map, u, v, w = 0, o = [0, 0, 0]) => { const e = 0.5, n = V.norm(V.cross(V.sub(map(u + e, v), map(u - e, v)), V.sub(map(u, v + e), map(u, v - e)))); return V.sub(V.add(map(u, v), V.mul(n, w)), o); };
export const ccw = (s) => (s.reduce((a, p, i) => { const q = s[(i + 1) % s.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? s : s.slice().reverse());
/** tấm vỏ: hình phẳng p, dày t, mép gập vào trong hem mm */
export const sheet = (p, map, { t = 1.3, w = 0, L = map.L ?? 64, hem = 0, hw = 1.4, o } = {}) => { let s = ez(p, w - t, w); if (hem) s = s.add(ez(p.cut(p.off(-hw)), w - hem, w - t * 0.4)); const m = o ? (u, v) => V.sub(map(u, v), o) : map; return bend(s, m, L, map.cuts); };
export const wrap = (s, map, L = map.L ?? 64, o) => bend(s, o ? (u, v) => V.sub(map(u, v), o) : map, L, map.cuts);
