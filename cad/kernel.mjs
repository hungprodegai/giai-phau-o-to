// ─────────────────────────────────────────────────────────────────────────────
//  BỘ CÔNG CỤ TẠO HÌNH (nhân CAD)
//  Đơn vị: milimét.  Hệ trục của xe:  X = phía trước,  Y = lên trên,  Z = bên phải.
//  Mỗi hàm trả về một khối S; các khối cộng (add), khoét (cut), giao (and) được với nhau.
// ─────────────────────────────────────────────────────────────────────────────
import Module from 'manifold-3d';

const W = await Module();
W.setup();
export const { Manifold, CrossSection, Mesh, triangulate } = W;

export const D2R = Math.PI / 180;
export const sin = (d) => Math.sin(d * D2R);
export const cos = (d) => Math.cos(d * D2R);
export const tan = (d) => Math.tan(d * D2R);
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** nhớ kết quả: gọi nhiều lần vẫn chỉ dựng hình một lần (để 4 bánh xe dùng chung 1 lưới) */
export const once = (fn) => { let v; return () => (v ??= fn()); };
export const memo = (fn) => { const c = new Map(); return (...a) => { const k = JSON.stringify(a); if (!c.has(k)) c.set(k, fn(...a)); return c.get(k); }; };

const TOL = 0.07;
export const segs = (r) => {
  r = Math.abs(r);
  if (r < 0.6) return 10;
  const n = Math.PI / Math.acos(Math.max(0, 1 - TOL / r));
  return clamp(Math.ceil(n / 4) * 4, 12, 96);
};
const Q = (n) => ({ segments: n });

// ───────────────────────── Hình phẳng 2D ─────────────────────────
export class P {
  constructor(cs) { this.cs = cs; }
  at(x, y = 0) { return new P(this.cs.translate(x, y)); }
  rot(d) { return new P(this.cs.rotate(d)); }
  sc(x, y = x) { return new P(this.cs.scale([x, y])); }
  mx() { return new P(this.cs.mirror([1, 0])); }
  my() { return new P(this.cs.mirror([0, 1])); }
  add(...p) { return new P(CrossSection.union([this.cs, ...p.flat(Infinity).map((q) => q.cs)])); }
  cut(...p) { p = p.flat(Infinity); return p.length ? new P(CrossSection.difference([this.cs, ...p.map((q) => q.cs)])) : this; }
  and(...p) { return new P(CrossSection.intersection([this.cs, ...p.flat(Infinity).map((q) => q.cs)])); }
  off(d, j = 'Round') { return new P(this.cs.offset(d, j, 3, Q(Math.max(20, segs(Math.abs(d)))))); }
  /** bo tròn góc lồi */
  soft(r) { return this.off(-r).off(r); }
  /** bo tròn góc lõm */
  fill(r) { return this.off(r).off(-r); }
  hull() { return new P(this.cs.hull()); }
  polys() { return this.cs.toPolygons(); }
  bounds() { return this.cs.bounds(); }
}
export const circ = (r, x = 0, y = 0, n = segs(r)) => new P(CrossSection.circle(r, Q(n)).translate(x, y));
export const rect = (w, h, r = 0, x = 0, y = 0) => {
  if (r <= 0) return new P(CrossSection.square([w, h], true).translate(x, y));
  r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01);
  return poly([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]]).at(x, y);
};
/** hình chữ nhật theo toạ độ góc */
export const rc = (x0, y0, x1, y1, r = 0) => rect(Math.abs(x1 - x0), Math.abs(y1 - y0), r, (x0 + x1) / 2, (y0 + y1) / 2);
/** bo góc của đường gấp khúc: mỗi điểm [x, y, bán kính] */
export function roundPts(pts, r0 = 0, closed = true) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], r = p[2] ?? r0;
    if (!r || (!closed && (i === 0 || i === n - 1))) { out.push([p[0], p[1]]); continue; }
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    let ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (la < 1e-9 || lb < 1e-9) { out.push([p[0], p[1]]); continue; }
    ax /= la; ay /= la; bx /= lb; by /= lb;
    const dot = clamp(ax * bx + ay * by, -1, 1), th = Math.acos(dot);
    if (Math.PI - th < 0.02) { out.push([p[0], p[1]]); continue; }
    let t = r / Math.tan(th / 2);
    const tm = Math.min(la, lb) * 0.497;
    let rr = r;
    if (t > tm) { rr = r * tm / t; t = tm; }
    const cx0 = p[0] + ax * t, cy0 = p[1] + ay * t, cx1 = p[0] + bx * t, cy1 = p[1] + by * t;
    const h = rr / Math.sin(th / 2);
    let mx = ax + bx, my = ay + by; const ml = Math.hypot(mx, my); mx /= ml; my /= ml;
    const ox = p[0] + mx * h, oy = p[1] + my * h;
    let a0 = Math.atan2(cy0 - oy, cx0 - ox), a1 = Math.atan2(cy1 - oy, cx1 - ox);
    let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const k = Math.max(2, Math.ceil(Math.abs(da) / (2 * Math.PI) * segs(rr)));
    for (let j = 0; j <= k; j++) out.push([ox + rr * Math.cos(a0 + da * j / k), oy + rr * Math.sin(a0 + da * j / k)]);
  }
  return out;
}
export const poly = (pts, r = 0) => new P(CrossSection.nonZero([roundPts(pts, r)]));
export const hull2 = (...p) => new P(CrossSection.hull(p.flat(Infinity).map((q) => q.cs)));
export const uni2 = (...p) => new P(CrossSection.union(p.flat(Infinity).map((q) => q.cs)));
/** hình quạt vành khăn từ góc a0 đến a1 (độ) */
export const sector = (r0, r1, a0, a1) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 360 * segs(r1))), pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([r1 * cos(a), r1 * sin(a)]); }
  if (r0 <= 0) pts.push([0, 0]);
  else for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n); pts.push([r0 * cos(a), r0 * sin(a)]); }
  return new P(CrossSection.nonZero([pts]));
};
/** khe dài hai đầu tròn */
export const slot = (x0, y0, x1, y1, r) => hull2(circ(r, x0, y0), circ(r, x1, y1));
export const ring2 = (ro, ri) => circ(ro).cut(circ(ri));

// ───────────────────────── Khối 3D ─────────────────────────
const AX = {
  x: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1], // (u,v,w) → z,y,x
  y: [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1], // (u,v,w) → x,z,y
  z: null,
};
export class S {
  constructor(ms, cr) { this.ms = Array.isArray(ms) ? ms : [ms]; this.cr = cr; }
  _map(f) { return new S(this.ms.map(f), this.cr); }
  at(x = 0, y = 0, z = 0) { return this._map((m) => m.translate(x, y, z)); }
  rx(d) { return this._map((m) => m.rotate(d, 0, 0)); }
  ry(d) { return this._map((m) => m.rotate(0, d, 0)); }
  rz(d) { return this._map((m) => m.rotate(0, 0, d)); }
  sc(x, y = x, z = x) { return this._map((m) => m.scale([x, y, z])); }
  mir(ax = 'z') { return this._map((m) => m.mirror(ax === 'x' ? [1, 0, 0] : ax === 'y' ? [0, 1, 0] : [0, 0, 1])); }
  /** khối này + bản đối xứng của nó */
  both(ax = 'z') { return new S([...this.ms, ...this.mir(ax).ms], this.cr); }
  mat(a) { return this._map((m) => m.transform(a)); }
  axis(a) { return AX[a] ? this.mat(AX[a]) : this; }
  one() { return this.ms.length === 1 ? this.ms[0] : Manifold.union(this.ms); }
  fuse() { return new S(this.one(), this.cr); }
  add(...s) { return new S(Manifold.union([...this.ms, ...s.flat(Infinity).flatMap((q) => q.ms)]), this.cr); }
  cut(...s) {
    s = s.flat(Infinity).flatMap((q) => q.ms); if (!s.length) return this;
    const t = s.length === 1 ? s[0] : Manifold.union(s);
    return this._map((m) => m.subtract(t));
  }
  and(...s) { const t = s.flat(Infinity).map((q) => q.one()); return this._map((m) => t.reduce((a, b) => a.intersect(b), m)); }
  warp(f) { return this._map((m) => m.warp(f)); }
  refine(l) { return this._map((m) => m.refineToLength(l)); }
  hull() { return new S(Manifold.hull(this.ms), this.cr); }
  /** góc gãy: cạnh gãy hơn góc này thì hiện sắc, nhỏ hơn thì mượt */
  crease(d) { return new S(this.ms, d); }
  simp(t) { return this._map((m) => m.simplify(t)); }
  bb() {
    const b = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
    for (const m of this.ms) { const q = m.boundingBox(); for (let i = 0; i < 3; i++) { b.min[i] = Math.min(b.min[i], q.min[i]); b.max[i] = Math.max(b.max[i], q.max[i]); } }
    return b;
  }
}
/** gom nhiều khối rời thành một chi tiết (không trộn) */
export const grp = (...s) => { s = s.flat(Infinity).filter(Boolean); return new S(s.flatMap((q) => q.ms), s[0]?.cr); };
export const hull = (...s) => new S(Manifold.hull(s.flat(Infinity).flatMap((q) => q.ms)));
export const polar = (n, f, a0 = 0, sweep = 360) => range(n, (i) => f(a0 + sweep * i / n, i));

// đùn có vát mép
function bevelPolys(polys, c) {
  return polys.map((pts) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let e1x = p[0] - a[0], e1y = p[1] - a[1], e2x = b[0] - p[0], e2y = b[1] - p[1];
      const l1 = Math.hypot(e1x, e1y) || 1, l2 = Math.hypot(e2x, e2y) || 1;
      const n1x = -e1y / l1, n1y = e1x / l1, n2x = -e2y / l2, n2y = e2x / l2;
      const d = Math.max(0.35, 1 + n1x * n2x + n1y * n2y);
      out.push([p[0] + (n1x + n2x) / d * c, p[1] + (n1y + n2y) / d * c]);
    }
    return out;
  });
}
function flips(a, b) {
  for (let k = 0; k < a.length; k++) {
    const p = a[k], q = b[k], n = p.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if ((p[j][0] - p[i][0]) * (q[j][0] - q[i][0]) + (p[j][1] - p[i][1]) * (q[j][1] - q[i][1]) <= 0) return true;
    }
  }
  return false;
}
/** phép nở rồi co đường viền đôi khi để lại một gai tí hon gập ngược: bỏ đỉnh gai đi */
function boGai(q) {
  q = q.slice(); for (let i = 0, dem = 0; q.length > 3 && dem < q.length; dem++) {
    const n = q.length, a = q[(i + n - 1) % n], p = q[i], b = q[(i + 1) % n], ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1], lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    if (Math.min(lu, lv) < 1 && ux * vx + uy * vy < -0.95 * lu * lv) { q.splice(i, 1); i = (i + q.length - 1) % q.length; dem = -1; } else i = (i + 1) % n;
  }
  return q;
}
/** chia mặt đã vát thành tam giác. Mép vát chồm qua nhau (gờ mỏng hơn hai lần cạnh vát) thì có tam giác bị lật: trả về null */
function capTris(polys) {
  let T, lat = 0; try { T = triangulate(polys, 1e-5); } catch { return null; }
  const p = polys.flat(); for (const [i, j, k] of T) lat += Math.max(0, (p[k][0] - p[i][0]) * (p[j][1] - p[i][1]) - (p[j][0] - p[i][0]) * (p[k][1] - p[i][1])) / 2;
  return lat < 0.02 ? T : null;
}
function meshS(pos, tri, cr) {
  return new S(new Manifold(new Mesh({ numProp: 3, vertProperties: new Float32Array(pos), triVerts: new Uint32Array(tri) })), cr);
}
function extrudeW(p, a, b, c0 = 0, c1 = c0) {
  if (b < a) [a, b, c0, c1] = [b, a, c1, c0];
  const h = b - a;
  c0 = Math.min(c0, h * 0.45); c1 = Math.min(c1, h * 0.45);
  if (c0 <= 0 && c1 <= 0) return new S(p.cs.extrude(h).translate(0, 0, a));
  const polys = p.cs.simplify(0.004).toPolygons().filter((q) => q.length > 2).map(boGai);
  if (!polys.length) return new S(p.cs.extrude(h).translate(0, 0, a));
  let k = 1, lo, hi, tLo, tHi, ok = false;
  for (let t = 0; t < 5 && !ok; t++, k *= 0.55) {
    lo = bevelPolys(polys, c0 * k); hi = bevelPolys(polys, c1 * k);
    ok = !flips(polys, lo) && !flips(polys, hi) && !!(tLo = capTris(c0 > 0 ? lo : polys)) && !!(tHi = capTris(c1 > 0 ? hi : polys));
  }
  if (!ok) return new S(p.cs.extrude(h).translate(0, 0, a));
  const layers = [];
  if (c0 > 0) layers.push([lo, a]);
  layers.push([polys, a + c0], [polys, b - c1]);
  if (c1 > 0) layers.push([hi, b]);
  const pos = [], tri = [], N = polys.reduce((s, q) => s + q.length, 0);
  for (const [pp, z] of layers) for (const q of pp) for (const v of q) pos.push(v[0], v[1], z);
  for (let l = 0; l < layers.length - 1; l++) {
    let o = 0;
    for (const q of polys) {
      const n = q.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, A = l * N + o + i, B = l * N + o + j, C = A + N, D = B + N;
        tri.push(A, B, D, A, D, C);
      }
      o += n;
    }
  }
  try {
    const top = (layers.length - 1) * N;
    for (const [i, j, l] of tLo) tri.push(j, i, l);
    for (const [i, j, l] of tHi) tri.push(top + i, top + j, top + l);
    return meshS(pos, tri);
  } catch { return new S(p.cs.extrude(h).translate(0, 0, a)); }
}
/** đùn dọc trục X: hình phẳng vẽ theo (z, y) */
export const ex = (p, a, b, c = 0, c1 = c) => extrudeW(p, a, b, c, c1).axis('x');
/** đùn dọc trục Y: hình phẳng vẽ theo (x, z) */
export const ey = (p, a, b, c = 0, c1 = c) => extrudeW(p, a, b, c, c1).axis('y');
/** đùn dọc trục Z: hình phẳng vẽ theo (x, y) */
export const ez = (p, a, b, c = 0, c1 = c) => extrudeW(p, a, b, c, c1);

// vát góc của biên dạng tiện
function chamferProfile(pts, c) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], cc = p[2] ?? c;
    const e1 = [a[0] - p[0], a[1] - p[1]], e2 = [b[0] - p[0], b[1] - p[1]];
    const l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
    const dt = (e1[0] * e2[0] + e1[1] * e2[1]) / (l1 * l2 || 1);
    if (!cc || p[1] < 1e-6 || dt < -0.85 || l1 < 1e-6 || l2 < 1e-6) { out.push([p[0], p[1]]); continue; }
    const t1 = Math.min(cc, l1 * 0.42), t2 = Math.min(cc, l2 * 0.42);
    out.push([p[0] + e1[0] / l1 * t1, Math.max(0, p[1] + e1[1] / l1 * t1)], [p[0] + e2[0] / l2 * t2, Math.max(0, p[1] + e2[1] / l2 * t2)]);
  }
  return out;
}
function latheW(pts, { c = 0, seg, deg = 360, from = 0 } = {}) {
  const q = c || pts.some((p) => p[2]) ? chamferProfile(pts, c) : pts;
  const rm = Math.max(...pts.map((p) => p[1]));
  const cs = CrossSection.nonZero([q.map((p) => [p[1], p[0]])]);
  let m = cs.revolve(Q(seg ?? segs(rm)), deg);
  if (from) m = m.rotate(0, 0, from);
  return new S(m);
}
/** tiện tròn quanh trục X / Y / Z: biên dạng là các điểm [vị trí dọc trục, bán kính] */
export const lx = (pts, o) => latheW(pts, o).axis('x');
export const ly = (pts, o) => latheW(pts, o).axis('y');
export const lz = (pts, o) => latheW(pts, o);
const cylP = (r, a, b, ri) => (ri ? [[a, ri], [a, r], [b, r], [b, ri]] : [[a, 0], [a, r], [b, r], [b, 0]]);
/** trụ (hoặc ống nếu có ri) dọc trục, từ a đến b */
export const cx = (r, a, b, c = 0, ri = 0, o) => lx(cylP(r, a, b, ri), { c, ...o });
export const cy = (r, a, b, c = 0, ri = 0, o) => ly(cylP(r, a, b, ri), { c, ...o });
export const cz = (r, a, b, c = 0, ri = 0, o) => lz(cylP(r, a, b, ri), { c, ...o });
export const ball = (r, n = segs(r)) => new S(Manifold.sphere(r, Q(Math.max(12, Math.min(n, 48)))));
/** hộp theo toạ độ hai góc, có vát cạnh */
export function box(x0, x1, y0, y1, z0, z1, c = 0) {
  if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0]; if (z1 < z0) [z0, z1] = [z1, z0];
  if (!c) return new S(Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate(x0, y0, z0));
  c = Math.min(c, (x1 - x0) * 0.45, (y1 - y0) * 0.45, (z1 - z0) * 0.45);
  const pts = [], X = [x0, x1], Y = [y0, y1], Z = [z0, z1], s = [1, -1];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    const a = s[i] * c, b = s[j] * c, d = s[k] * c;
    pts.push([X[i], Y[j] + b, Z[k] + d], [X[i] + a, Y[j], Z[k] + d], [X[i] + a, Y[j] + b, Z[k]]);
  }
  return new S(Manifold.hull(pts), 50);
}
/** hộp đặt tâm tại gốc */
export const bx = (w, h, d, c = 0) => box(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2, c);

// ───────────────────────── Véc-tơ ─────────────────────────
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
};
/** đặt khối (dựng dọc trục +Y tại gốc) sao cho trục Y chỉ theo hướng d, gốc về điểm p */
export function aim(s, p, d, up = [0, 0, 1]) {
  const y = V.norm(d); let x = V.cross(y, up);
  if (V.len(x) < 1e-4) x = V.cross(y, [1, 0, 0]);
  x = V.norm(x); const z = V.cross(x, y);
  return s.mat([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]);
}
/** thanh tròn nối hai điểm */
export const rod = (a, b, r, r2 = r, c = 0) => {
  const L = V.len(V.sub(b, a));
  return aim(ly([[0, 0], [0, r], [L, r2], [L, 0]], { c }), a, V.sub(b, a));
};

// ───────────────────────── Uốn ống, quét biên dạng ─────────────────────────
/** đường gấp khúc 3D được bo góc bán kính `bend`; full: hai đoạn ở đầu mút được uốn hết chiều dài */
export function bendPath(pts, bend = 0, step = 11, full = false) {
  if (!bend) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = V.sub(pts[i - 1], p), b = V.sub(pts[i + 1], p), la = V.len(a), lb = V.len(b);
    const u = V.norm(a), v = V.norm(b), th = Math.acos(clamp(V.dot(u, v), -1, 1)), rb = p[3] ?? bend;
    if (Math.PI - th < 0.03) { out.push(p); continue; }
    let t = rb / Math.tan(th / 2), r = rb; const tm = Math.min(la * (full && i === 1 ? 1 : 0.49), lb * (full && i === pts.length - 2 ? 1 : 0.49));
    if (t > tm) { r *= tm / t; t = tm; }
    const m = V.norm(V.add(u, v)), o = V.add(p, V.mul(m, r / Math.sin(th / 2)));
    const s = V.sub(V.add(p, V.mul(u, t)), o), e = V.sub(V.add(p, V.mul(v, t)), o), tot = Math.PI - th;
    const k = Math.max(2, Math.ceil(tot / D2R / step));
    // hai cung sát nhau thì nhập điểm nối làm một, để vành ống không nghiêng đè lên vành bên cạnh
    const gan = 0.8 * r * Math.sin(tot / k / 2), sat = (q, w) => V.len(V.sub(q, w)) < gan;
    for (let j = 0; j <= k; j++) {
      const f = j / k, w0 = Math.sin((1 - f) * tot) / Math.sin(tot), w1 = Math.sin(f * tot) / Math.sin(tot);
      const q = V.add(o, V.add(V.mul(s, w0), V.mul(e, w1))); if ((j === 0 && sat(q, out.at(-1))) || (j === k && i === pts.length - 2 && sat(q, pts.at(-1)))) continue; out.push(q);
    }
  }
  out.push(pts.at(-1));
  return out;
}
/** đường cong mềm đi qua các điểm (Catmull–Rom) */
export function spline(pts, n = 8, closed = false) {
  const out = [], N = pts.length, g = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push(a.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  if (!closed) out.push(pts.at(-1));
  return out;
}
export function frames(path, closed, up) {
  const n = path.length, T = path.map((p, i) => {
    const a = closed ? path[(i + n - 1) % n] : path[Math.max(0, i - 1)], b = closed ? path[(i + 1) % n] : path[Math.min(n - 1, i + 1)];
    return V.norm(V.sub(b, a));
  });
  let N0 = up ? V.norm(V.sub(up, V.mul(T[0], V.dot(up, T[0])))) : V.norm(V.cross(T[0], Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const N = [N0];
  for (let i = 1; i < n; i++) {
    if (up) { N.push(V.norm(V.sub(up, V.mul(T[i], V.dot(up, T[i]))))); continue; }
    const v = V.cross(T[i - 1], T[i]), s = V.len(v), c = V.dot(T[i - 1], T[i]); let q = N[i - 1];
    if (s > 1e-7) {
      const k = V.mul(v, 1 / s), a = Math.atan2(s, c), ca = Math.cos(a), sa = Math.sin(a);
      q = V.add(V.add(V.mul(q, ca), V.mul(V.cross(k, q), sa)), V.mul(k, V.dot(k, q) * (1 - ca)));
    }
    N.push(V.norm(V.sub(q, V.mul(T[i], V.dot(q, T[i])))));
  }
  return path.map((p, i) => ({ p, t: T[i], n: N[i], b: V.cross(T[i], N[i]) }));
}
/** quét một biên dạng 2D [[u,v]…] (ngược chiều kim đồng hồ) dọc theo đường 3D */
export function sweep(path, sec, { closed = false, up, scale, hole } = {}) {
  const F = frames(path, closed, up), n = F.length, pos = [], tri = [];
  const rings = [sec, ...(hole ? [hole] : [])];
  for (const [ri, ring] of rings.entries()) {
    const base = pos.length / 3, m = ring.length;
    F.forEach((f, i) => {
      const k = scale ? scale(n > 1 ? i / (n - 1) : 0, i) : 1;
      for (const [u, v] of ring) pos.push(
        f.p[0] + (f.n[0] * u + f.b[0] * v) * k, f.p[1] + (f.n[1] * u + f.b[1] * v) * k, f.p[2] + (f.n[2] * u + f.b[2] * v) * k);
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < m; j++) {
      const a = base + i * m + j, b = base + i * m + (j + 1) % m, c = base + ((i + 1) % n) * m + j, d = base + ((i + 1) % n) * m + (j + 1) % m;
      if (ri === 0) tri.push(a, b, d, a, d, c); else tri.push(b, a, d, d, a, c);
    }
  }
  if (!closed) {
    const m = sec.length, e = (n - 1) * m;
    if (hole) {
      const h = n * m;
      for (let j = 0; j < m; j++) {
        const k = (j + 1) % m;
        tri.push(h + j, k, j, h + j, h + k, k);
        tri.push(e + j, e + k, h + e + j, e + k, h + e + k, h + e + j);
      }
    } else for (const [a, b, c] of triangulate([sec], 1e-6)) tri.push(b, a, c, e + a, e + b, e + c);
  }
  return meshS(pos, tri);
}
export const circlePts = (r, n = segs(r)) => range(n, (i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n)]);
/** ống / dây tròn bán kính r đi qua các điểm; ri: lỗ rỗng; bend: bán kính uốn; smooth: đường cong mềm */
export function pipe(pts, r, { ri = 0, bend = 0, smooth = 0, closed = false, seg, scale, full, step = 11 } = {}) {
  const path = smooth ? spline(pts, smooth, closed) : bendPath(pts, bend, step, full);
  const n = seg ?? clamp(segs(r), 8, 32);
  return sweep(path, circlePts(r, n), { closed, scale, hole: ri ? circlePts(ri, n) : null });
}
/** nối các mặt cắt 3D (cùng số điểm) thành khối kín */
export function loft(secs, { closed = false, cr } = {}) {
  const m = secs[0].length, n = secs.length, pos = secs.flat(2), tri = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < m; j++) {
    const k = (j + 1) % m, i2 = (i + 1) % n, a = i * m + j, b = i * m + k, c = i2 * m + j, d = i2 * m + k;
    tri.push(a, b, d, a, d, c);
  }
  if (!closed) {
    const cap = (s, off, flip) => {
      const c = s.reduce((q, p) => V.add(q, p), [0, 0, 0]).map((v) => v / m), id = pos.length / 3;
      pos.push(...c);
      for (let j = 0; j < m; j++) { const k = (j + 1) % m; flip ? tri.push(id, off + k, off + j) : tri.push(id, off + j, off + k); }
    };
    cap(secs[0], 0, true); cap(secs.at(-1), (n - 1) * m, false);
  }
  let s = meshS(pos, tri, cr);
  if (s.ms[0].volume() < 0) { for (let i = 0; i < tri.length; i += 3) [tri[i], tri[i + 1]] = [tri[i + 1], tri[i]]; s = meshS(pos, tri, cr); }
  return s;
}
/** mặt cắt chữ nhật bo góc dùng cho loft: trả về k điểm đều quanh biên */
export function rrPts(w, h, r, k = 8) {
  const out = []; r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01);
  for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]])
    for (let i = 0; i <= k; i++) { const a = a0 + 90 * i / k; out.push([sx * (w / 2 - r) + r * cos(a), sy * (h / 2 - r) + r * sin(a)]); }
  return out;
}
/** đường dây đai ôm quanh các puly [u, v, bán kính, chiều(1|-1)] → các điểm 2D khép kín */
export function beltPath(pul, step = 7) {
  const n = pul.length, tg = [];
  for (let i = 0; i < n; i++) {
    const [x0, y0, r0, s0 = 1] = pul[i], [x1, y1, r1, s1 = 1] = pul[(i + 1) % n];
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const q = Math.asin(clamp((s0 * r0 - s1 * r1) / d, -1, 1)); // tiếp tuyến chung
    const th = a + q - Math.PI / 2;
    tg.push([[x0 + s0 * r0 * Math.cos(th), y0 + s0 * r0 * Math.sin(th)], [x1 + s1 * r1 * Math.cos(th), y1 + s1 * r1 * Math.sin(th)]]);
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    const [x, y, r, s = 1] = pul[i], p = tg[(i + n - 1) % n][1], q = tg[i][0];
    const a0 = Math.atan2(p[1] - y, p[0] - x); let a1 = Math.atan2(q[1] - y, q[0] - x);
    if (s > 0) while (a1 < a0 - 1e-9) a1 += 2 * Math.PI; else while (a1 > a0 + 1e-9) a1 -= 2 * Math.PI;
    const k = Math.max(1, Math.ceil(Math.abs(a1 - a0) / D2R / step));
    for (let j = 0; j <= k; j++) out.push([x + r * Math.cos(lerp(a0, a1, j / k)), y + r * Math.sin(lerp(a0, a1, j / k))]);
  }
  return out;
}
/** chia đều một đường khép kín thành n điểm kèm góc tiếp tuyến */
export function resample(pts, n) {
  const L = [0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const tot = L.at(-1), at = (s) => {
    s = ((s % tot) + tot) % tot; let i = 0; while (L[i + 1] < s) i++;
    const a = pts[i], b = pts[(i + 1) % pts.length], t = (s - L[i]) / (L[i + 1] - L[i] || 1);
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  };
  return { len: tot, pts: range(n, (i) => { const s = tot * i / n, p = at(s), q = at(s + 0.5), r = at(s - 0.5); return [p[0], p[1], Math.atan2(q[1] - r[1], q[0] - r[0]) / D2R]; }) };
}

// ───────────────────────── Khối đúc (SDF): các khối tự hoà vào nhau có bo góc ─────────────────────────
export const F = {
  box: (x0, x1, y0, y1, z0, z1, r = 0) => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2, hx = Math.abs(x1 - x0) / 2 - r, hy = Math.abs(y1 - y0) / 2 - r, hz = Math.abs(z1 - z0) / 2 - r;
    return (x, y, z) => {
      const a = Math.abs(x - mx) - hx, b = Math.abs(y - my) - hy, c = Math.abs(z - mz) - hz;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
    };
  },
  ball: (px, py, pz, r) => (x, y, z) => Math.hypot(x - px, y - py, z - pz) - r,
  /** trụ dọc trục ax, tâm (p,q) trên hai trục còn lại, từ a đến b */
  cyl: (ax, p, q, a, b, R, r = 0) => {
    const m = (a + b) / 2, h = Math.abs(b - a) / 2 - r, RR = R - r;
    const g = (u, v, w) => { const d = Math.hypot(u - p, v - q) - RR, e = Math.abs(w - m) - h; return Math.hypot(Math.max(d, 0), Math.max(e, 0)) + Math.min(Math.max(d, e), 0) - r; };
    return ax === 'x' ? (x, y, z) => g(y, z, x) : ax === 'y' ? (x, y, z) => g(x, z, y) : (x, y, z) => g(x, y, z);
  },
  /** thanh tròn nối hai điểm, bán kính r1→r2 */
  rod: (a, b, r1, r2 = r1) => {
    const d = V.sub(b, a), L = V.dot(d, d);
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * d[0] + py * d[1] + pz * d[2]) / L, 0, 1);
      return Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - lerp(r1, r2, t);
    };
  },
  path: (pts, r) => { const q = range(pts.length - 1, (i) => F.rod(pts[i], pts[i + 1], Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r)); return (x, y, z) => { let d = 1e9; for (const f of q) d = Math.min(d, f(x, y, z)); return d; }; },
  ell: (px, py, pz, a, b, c) => (x, y, z) => { const u = (x - px) / a, v = (y - py) / b, w = (z - pz) / c, k0 = Math.hypot(u, v, w), k1 = Math.hypot(u / a, v / b, w / c); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; },
  torus: (ax, px, py, pz, R, r) => (x, y, z) => { x -= px; y -= py; z -= pz; const [u, v, w] = ax === 'x' ? [y, z, x] : ax === 'y' ? [x, z, y] : [x, y, z]; return Math.hypot(Math.hypot(u, v) - R, w) - r; },
  /** nửa không gian: bên trong khi n·p < d */
  half: (n, d) => { n = V.norm(n); return (x, y, z) => n[0] * x + n[1] * y + n[2] * z - d; },
  /** hợp có bo góc bán kính k */
  u: (k, ...f) => { f = f.flat(); return (x, y, z) => { let a = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const b = f[i](x, y, z), h = Math.max(k - Math.abs(a - b), 0) / k; a = Math.min(a, b) - h * h * k * 0.25; } return a; }; },
  /** khoét có bo mép */
  d: (k, a, ...f) => { f = f.flat(); return (x, y, z) => { let d = a(x, y, z); for (const g of f) { const b = -g(x, y, z), h = Math.max(k - Math.abs(d - b), 0) / k; d = Math.max(d, b) + h * h * k * 0.25; } return d; }; },
  i: (k, a, ...f) => { f = f.flat(); return (x, y, z) => { let d = a(x, y, z); for (const g of f) { const b = g(x, y, z), h = Math.max(k - Math.abs(d - b), 0) / k; d = Math.max(d, b) + h * h * k * 0.25; } return d; }; },
  off: (a, t) => (x, y, z) => a(x, y, z) - t,
  shell: (a, t) => (x, y, z) => { const d = a(x, y, z); return Math.max(d, -d - t); },
  at: (a, X, Y, Z) => (x, y, z) => a(x - X, y - Y, z - Z),
  sym: (a) => (x, y, z) => a(x, y, Math.abs(z)),
};
/** đúc khối từ hàm khoảng cách; cell = độ mịn lưới (mm), tol = sai số cho phép khi gọn lưới */
export function cast(f, [x0, x1, y0, y1, z0, z1], cell = 5, tol = 0.12) {
  const p = cell * 1.5;
  let m = Manifold.levelSet((q) => -f(q[0], q[1], q[2]), { min: [x0 - p, y0 - p, z0 - p], max: [x1 + p, y1 + p, z1 + p] }, cell, 0, 0.03);
  if (tol) m = m.simplify(tol);
  return new S(m, 62);
}

// ───────────────────────── Tấm vỏ cong ─────────────────────────
/** Lưới "thô" có sẵn pháp tuyến, dùng cho vỏ xe cần phản chiếu mượt */
export class Raw { constructor(pos, nor, idx) { this.pos = pos; this.nor = nor; this.idx = idx; } }
/**
 * Uốn một khối phẳng lên mặt cong: khối dựng ở toạ độ (u, v, w) với w = bề dày,
 * map(u, v) → điểm 3D trên mặt cong.
 * L: cỡ ô lưới (một số, hoặc [theo u, theo v]); cuts {u:[…], v:[…]}: thêm đường chia ở chỗ uốn gắt.
 * Mặt phẳng lớn được lưới lại theo ô vuông cho gọn; thành đứng và cạnh vát thì cắt theo đúng các đường ấy.
 */
export function bend(s, map, L = map.L ?? 40, cuts = map.cuts) {
  const [Lu, Lv] = typeof L === 'number' ? [L, L] : L, P0 = [], N0 = [], I0 = [];
  const fill = (a, b, step, c = []) => {
    const k = [a, ...c.filter((v) => v > a + 0.5 && v < b - 0.5).sort((x, y) => x - y), b], out = [];
    for (let i = 0; i < k.length - 1; i++) { const n = Math.ceil((k[i + 1] - k[i]) / (step * 1.001)); for (let q = i ? 0 : 1; q < n; q++) out.push(k[i] + (k[i + 1] - k[i]) * q / n + 0.0137); }
    return out;
  };
  for (const m of s instanceof Raw ? [s] : s.ms) {
    const g = m instanceof Raw ? m : finishMesh(m, s.cr), pos = Array.from(g.pos), nor = Array.from(g.nor), src = g.idx;
    const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity]; for (let i = 0; i < pos.length; i += 3) for (let q = 0; q < 2; q++) { lo[q] = Math.min(lo[q], pos[i + q]); hi[q] = Math.max(hi[q], pos[i + q]); }
    const U = fill(lo[0], hi[0], Lu, cuts?.u), W2 = fill(lo[1], hi[1], Lv, cuts?.v), lev = new Map(); let idx = [];
    for (let i = 0; i < src.length; i += 3) {
      const [a, b, c] = [src[i] * 3, src[i + 1] * 3, src[i + 2] * 3], e = V.sub([pos[b], pos[b + 1], pos[b + 2]], [pos[a], pos[a + 1], pos[a + 2]]), f = V.sub([pos[c], pos[c + 1], pos[c + 2]], [pos[a], pos[a + 1], pos[a + 2]]), n = V.norm(V.cross(e, f));
      if (!(m instanceof Raw) && Math.abs(n[2]) > 0.9999) { const k = Math.round(pos[a + 2] * 1e3) * Math.sign(n[2]) + (n[2] > 0 ? 0 : 0.5); lev.set(k, [pos[a + 2], Math.sign(n[2])]); } else idx.push(src[i], src[i + 1], src[i + 2]);
    }
    for (const [w, sg] of lev.values()) {
      const above = m.slice(w + 0.02), below = m.slice(w - 0.02), face = (sg > 0 ? below.subtract(above) : above.subtract(below)).simplify(0.01), seen = new Map();
      const us = [-1e6, ...U, 1e6], vs = [-1e6, ...W2, 1e6];
      for (let i = 0; i < us.length - 1; i++) {
        const col = us.length > 2 ? face.intersect(CrossSection.square([us[i + 1] - us[i], 2e6]).translate(us[i], -1e6)) : face; if (col.isEmpty()) continue;
        const cb = col.bounds();
        for (let j = 0; j < vs.length - 1; j++) {
          if (vs[j] > cb.max[1] || vs[j + 1] < cb.min[1]) continue;
          const cell = vs.length > 2 ? col.intersect(CrossSection.square([2e6, vs[j + 1] - vs[j]]).translate(-1e6, vs[j])) : col; if (cell.isEmpty() || cell.area() < 0.02) continue;
          const ps = cell.toPolygons(), fl = ps.flat(), id = fl.map(([x, y]) => { const k = Math.round(x * 200) * 1e8 + Math.round(y * 200); let q = seen.get(k); if (q === undefined) { q = pos.length / 3; seen.set(k, q); pos.push(x, y, w); nor.push(0, 0, sg); } return q; });
          for (const [a, b, c] of triangulate(ps, 1e-5)) if (id[a] !== id[b] && id[b] !== id[c] && id[a] !== id[c]) sg > 0 ? P1(id[a], id[b], id[c]) : P1(id[a], id[c], id[b]);
        }
      }
    }
    function P1(a, b, c) { I0.push(a + P0.length / 3, b + P0.length / 3, c + P0.length / 3); }
    for (const [ax, vals] of [[0, U], [1, W2]]) for (const c of vals) {
      const at = new Map(), out = [], d = (i) => { const v = pos[i * 3 + ax] - c; return Math.abs(v) < 1e-3 ? 0 : v; };
      const mix = (a, b) => {
        const k = a < b ? a * 4194304 + b : b * 4194304 + a; let q = at.get(k);
        if (q === undefined) {
          q = pos.length / 3; at.set(k, q); const t = d(a) / (d(a) - d(b));
          for (let r = 0; r < 3; r++) pos.push(pos[a * 3 + r] + (pos[b * 3 + r] - pos[a * 3 + r]) * t);
          nor.push(...V.norm([0, 1, 2].map((r) => nor[a * 3 + r] + (nor[b * 3 + r] - nor[a * 3 + r]) * t)));
        }
        return q;
      };
      for (let i = 0; i < idx.length; i += 3) {
        const t = [idx[i], idx[i + 1], idx[i + 2]], s3 = t.map((q) => Math.sign(d(q)));
        if (!(s3.includes(1) && s3.includes(-1))) { out.push(...t); continue; }
        if (s3.includes(0)) { while (s3[0] !== 0) { t.push(t.shift()); s3.push(s3.shift()); } const q = mix(t[1], t[2]); out.push(t[0], t[1], q, t[0], q, t[2]); continue; }
        while (s3[1] !== s3[2]) { t.push(t.shift()); s3.push(s3.shift()); } // đỉnh 0 nằm riêng một phía
        const p = mix(t[0], t[1]), q = mix(t[0], t[2]); out.push(t[0], p, q, p, t[1], t[2], p, t[2], q);
      }
      idx = out;
    }
    const base = P0.length / 3; for (const v of idx) I0.push(v + base); for (const v of pos) P0.push(v); for (const v of nor) N0.push(v);
  }
  const n = P0.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), e = 0.5; let flip = false;
  for (let i = 0; i < n; i++) {
    const u = P0[i * 3], v = P0[i * 3 + 1], w = P0[i * 3 + 2];
    const p = map(u, v), du = V.mul(V.sub(map(u + e, v), map(u - e, v)), 1 / (2 * e)), dv = V.mul(V.sub(map(u, v + e), map(u, v - e)), 1 / (2 * e));
    const c = V.cross(du, dv), g = V.norm(c);
    const q = V.add(p, V.mul(g, w)); pos.set(q, i * 3);
    // nghịch đảo chuyển vị của ma trận [du dv g]
    const det = V.dot(c, g), a = V.mul(V.cross(dv, g), 1 / det), b = V.mul(V.cross(g, du), 1 / det);
    const nx = N0[i * 3], ny = N0[i * 3 + 1], nz = N0[i * 3 + 2];
    nor.set(V.norm(V.add(V.add(V.mul(a, nx), V.mul(b, ny)), V.mul(g, nz))), i * 3);
  }
  return new Raw(pos, nor, new Uint32Array(flip ? I0.reverse() : I0));
}
export const rawJoin = (...g) => {
  g = g.flat(); let nv = 0, ni = 0; for (const q of g) { nv += q.pos.length; ni += q.idx.length; }
  const pos = new Float32Array(nv), nor = new Float32Array(nv), idx = new Uint32Array(ni); let a = 0, b = 0;
  for (const q of g) { pos.set(q.pos, a); nor.set(q.nor, a); for (let i = 0; i < q.idx.length; i++) idx[b + i] = q.idx[i] + a / 3; a += q.pos.length; b += q.idx.length; }
  return new Raw(pos, nor, idx);
};
export const toRaw = (s) => (s instanceof Raw ? s : rawJoin(s.ms.map((m) => finishMesh(m, s.cr))));

// ───────────────────────── Hoàn thiện: tính pháp tuyến để cạnh vát nhìn như bo tròn ─────────────────────────
export function finishMesh(m, crease = 48) {
  const mesh = m.getMesh(), np = mesh.numProp, vp = mesh.vertProperties, tv = mesh.triVerts;
  const nv0 = vp.length / np, remap = new Uint32Array(nv0); for (let i = 0; i < nv0; i++) remap[i] = i;
  if (mesh.mergeFromVert) for (let i = 0; i < mesh.mergeFromVert.length; i++) remap[mesh.mergeFromVert[i]] = mesh.mergeToVert[i];
  const nt = tv.length / 3, T = new Uint32Array(tv.length); for (let i = 0; i < tv.length; i++) T[i] = remap[tv[i]];
  const fn = new Float64Array(nt * 3), area = new Float64Array(nt), ang = new Float32Array(nt * 3);
  const px = (i, k) => vp[i * np + k];
  for (let t = 0; t < nt; t++) {
    const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
    const ux = px(b, 0) - px(a, 0), uy = px(b, 1) - px(a, 1), uz = px(b, 2) - px(a, 2), vx = px(c, 0) - px(a, 0), vy = px(c, 1) - px(a, 1), vz = px(c, 2) - px(a, 2);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    area[t] = l / 2; if (l > 1e-12) { fn[t * 3] = nx / l; fn[t * 3 + 1] = ny / l; fn[t * 3 + 2] = nz / l; }
    const wx = vx - ux, wy = vy - uy, wz = vz - uz, lu = Math.hypot(ux, uy, uz) || 1, lv = Math.hypot(vx, vy, vz) || 1, lw = Math.hypot(wx, wy, wz) || 1;
    ang[t * 3] = Math.acos(clamp((ux * vx + uy * vy + uz * vz) / (lu * lv), -1, 1));
    ang[t * 3 + 1] = Math.acos(clamp(-(ux * wx + uy * wy + uz * wz) / (lu * lw), -1, 1));
    ang[t * 3 + 2] = Math.max(0, Math.PI - ang[t * 3] - ang[t * 3 + 1]);
  }
  // gom các tam giác đồng phẳng kề nhau → diện tích mặt
  const par = new Int32Array(nt).map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const em = new Map(), cf = Math.cos(0.7 * D2R);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3], key = a < b ? a * 16777216 + b : b * 16777216 + a, o = em.get(key);
    if (o === undefined) em.set(key, t);
    else if (fn[t * 3] * fn[o * 3] + fn[t * 3 + 1] * fn[o * 3 + 1] + fn[t * 3 + 2] * fn[o * 3 + 2] > cf || area[t] < 1e-7 || area[o] < 1e-7) { const x = find(t), y = find(o); if (x !== y) par[x] = y; }
  }
  const ca = new Float64Array(nt); for (let t = 0; t < nt; t++) ca[find(t)] += area[t];
  const head = new Int32Array(nv0).fill(-1), next = new Int32Array(nt * 3);
  for (let c = 0; c < nt * 3; c++) { next[c] = head[T[c]]; head[T[c]] = c; }
  // tại mỗi đỉnh: gom các mặt gần đồng hướng thành "nhóm mượt", rồi nhóm lớn lấn át nhóm nhỏ (cạnh vát trông như bo tròn)
  const cc = Math.cos(crease * D2R), cs = Math.cos(Math.min(24, crease) * D2R), pos = [], nor = [], idx = new Uint32Array(nt * 3), cn = new Float32Array(nt * 9);
  for (let v = 0; v < nv0; v++) {
    if (head[v] < 0) continue; const cl = [];
    for (let c = head[v]; c >= 0; c = next[c]) { const t = (c / 3) | 0; if (area[t] < 1e-9) continue; const r = find(t); let q = cl.find((e) => e.r === r); if (!q) cl.push(q = { r, n: [fn[t * 3], fn[t * 3 + 1], fn[t * 3 + 2]], a: ca[r], w: 0, g: -1, cs: [] }); q.w += ang[c]; q.cs.push(c); }
    const gs = [];
    for (const q of cl) { if (q.g >= 0) continue; const st = [q], id = gs.length; q.g = id; const g = []; while (st.length) { const e = st.pop(); g.push(e); for (const o of cl) if (o.g < 0 && o.n[0] * e.n[0] + o.n[1] * e.n[1] + o.n[2] * e.n[2] > cs) { o.g = id; st.push(o); } } gs.push(g); }
    const gn = gs.map((g) => { let x = 0, y = 0, z = 0, A = 0; const inv = g.length === 2; for (const e of g) { const w = inv ? 1 / e.a : e.w; x += e.n[0] * w; y += e.n[1] * w; z += e.n[2] * w; A += e.a; } const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l, A]; });
    for (const q of cl) { const m = gn[q.g]; let x = 0, y = 0, z = 0; for (const o of gn) { const dt = o[0] * m[0] + o[1] * m[1] + o[2] * m[2]; if (o === m || dt > cc || (crease >= 45 && dt > 0.53 && m[3] < 0.06 * o[3])) { const w = o[3] * o[3]; x += o[0] * w; y += o[1] * w; z += o[2] * w; } } const l = Math.hypot(x, y, z) || 1; for (const c of q.cs) { cn[c * 3] = x / l; cn[c * 3 + 1] = y / l; cn[c * 3 + 2] = z / l; } }
  }
  const seen = new Map(); let no = 0, w = 0;
  for (let t = 0; t < nt; t++) {
    if (area[t] < 1e-9) continue;
    for (let k = 0; k < 3; k++) {
      const c = t * 3 + k, v = T[c], x = cn[c * 3], y = cn[c * 3 + 1], z = cn[c * 3 + 2];
      const key = v * 4096 * 4096 + ((Math.round(x * 60) + 64) * 16384 + (Math.round(y * 60) + 64) * 128 + (Math.round(z * 60) + 64));
      let id = seen.get(key);
      if (id === undefined) { id = no++; seen.set(key, id); pos.push(px(v, 0), px(v, 1), px(v, 2)); nor.push(x, y, z); }
      idx[w++] = id;
    }
  }
  return new Raw(new Float32Array(pos), new Float32Array(nor), idx.slice(0, w));
}
