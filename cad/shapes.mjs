// ─────────────────────────────────────────────────────────────────────────────
//  THƯ VIỆN CHI TIẾT MÁY TIÊU CHUẨN: bu-lông, đai ốc, bánh răng, lò xo, ổ bi, phớt, xích…
//  Quy ước: chi tiết "đứng" dựng dọc trục +Y, chi tiết "quay" dựng dọc trục X.
// ─────────────────────────────────────────────────────────────────────────────
import {
  S, P, V, D2R, sin, cos, tan, range, lerp, clamp, circ, rect, poly, hull2, uni2, sector, ring2, rc,
  ex, ey, ez, lx, ly, lz, cx, cy, cz, box, bx, ball, grp, hull, polar, aim, rod, pipe, sweep, spline, circlePts, segs, resample, CrossSection,
} from './kernel.mjs';

// ───────── Ren, bu-lông, đai ốc ─────────
/** thân ren (các gân tròn mô phỏng ren) dọc Y từ y0 đến y1 */
export function thread(r, y0, y1, pitch = r * 0.32, depth = pitch * 0.55) {
  const n = Math.max(1, Math.min(r < 4.6 ? 6 : r < 8 ? 8 : 11, Math.round(Math.abs(y1 - y0) / pitch))), p = (y1 - y0) / n, pts = [[y0, 0]];
  for (let i = 0; i < n; i++) pts.push([y0 + p * i, r - depth], [y0 + p * (i + 0.5), r]);
  pts.push([y1, r - depth], [y1, 0]);
  return ly(pts, { seg: r < 4.6 ? 10 : r < 8 ? 12 : 16 }).crease(30);
}
export const hexP = (af) => new P(CrossSection.circle(af / Math.sqrt(3), 6)); // af: khoảng cách hai cạnh song song
/**
 * Bu-lông: gốc toạ độ ở mặt tì dưới mũ, mũ hướng +Y, thân hướng −Y.
 * head: hex | flange | socket | torx | pan | stud
 */
export function bolt(d, L, { head = 'flange', thr = Math.min(L * 0.55, d * 3), af = d * 1.55, hh = d * 0.75, washer = 0, plain = false } = {}) {
  const r = d / 2, out = [];
  const shank = ly([[-L + thr, 0], [-L + thr, r * 0.96], [0.2, r * 0.96], [0.2, 0]], { seg: r < 4.6 ? 10 : r < 8 ? 12 : 16 });
  if (L > thr + 0.5) out.push(shank);
  out.push(plain ? cy(r * 0.96, -L, -L + thr + 0.3, d * 0.09) : thread(r, -L, -L + thr + 0.3));
  if (head === 'hex' || head === 'flange') {
    let h = ey(hexP(af), 0, hh).and(ly([[-1, 0], [-1, af], [hh - d * 0.02, af * 0.56], [hh, af * 0.47], [hh, 0]]));
    if (head === 'flange') h = h.add(ly([[0, 0], [0, af * 0.72], [d * 0.12, af * 0.72], [d * 0.3, af * 0.5], [d * 0.3, 0]]));
    out.push(h);
  } else if (head === 'socket') out.push(cy(d * 0.76, 0, d, d * 0.08).cut(ey(hexP(d * 0.8), d * 0.42, d * 1.2)));
  else if (head === 'torx') out.push(ly([[0, 0], [0, d * 0.95], [d * 0.15, d * 0.95], [d * 0.55, d * 0.6], [d * 0.55, 0]]).cut(ey(hexP(d * 0.62).add(hexP(d * 0.62).rot(30)), d * 0.2, d)));
  else if (head === 'pan') out.push(ly([[0, 0], [0, d * 0.95], [d * 0.25, d * 0.9], [d * 0.5, d * 0.6], [d * 0.55, 0]]).cut(ey(rect(d * 1.1, d * 0.2).add(rect(d * 0.2, d * 1.1)), d * 0.3, d)));
  if (washer) out.push(cy(d * 1.05, -d * 0.16, 0, 0.2, r));
  return grp(out);
}
export const nut = (d, { flange = false, h = d * 0.85, af = d * 1.55 } = {}) => {
  let n = ey(hexP(af), 0, h).and(ly([[0, 0], [0, af * 0.52], [d * 0.05, af * 0.57], [h - d * 0.05, af * 0.57], [h, af * 0.5], [h, 0]]));
  if (flange) n = n.add(ly([[0, 0], [0, af * 0.72], [d * 0.12, af * 0.72], [d * 0.3, af * 0.5], [d * 0.3, 0]]));
  return n.cut(cy(d * 0.47, -1, h + 1));
};
export const washer = (d, D = d * 2.1, t = d * 0.18) => cy(D / 2, 0, t, t * 0.2, d / 2);
/** các bu-lông giống nhau đặt tại nhiều điểm; dir = hướng mũ */
export const boltsAt = (pts, d, L, o = {}, dir = [0, 1, 0]) => { const b = bolt(d, L, o); return grp(pts.map((p) => aim(b, p, p[3] ? p[3] : dir))); };
/** phanh hãm (vòng khuyên hở) trong mặt phẳng ⟂ trục X */
export const circlip = (R, t = 1.6, w = 2.6, gap = 50) => ex(sector(R - w, R, gap / 2, 360 - gap / 2).add(circ(w * 0.75, (R - w * 0.6) * cos(gap / 2), (R - w * 0.6) * sin(gap / 2)), circ(w * 0.75, (R - w * 0.6) * cos(gap / 2), -(R - w * 0.6) * sin(gap / 2))), -t / 2, t / 2, 0.2);

// ───────── Bánh răng ─────────
/** biên dạng răng thân khai; z: số răng, m: mô-đun */
export function gearP(z, m, { alpha = 20, x = 0, add = 1, ded = 1.25, back = 0.03, nf = 4, ph = 0 } = {}) {
  const rp = m * z / 2, rb = rp * cos(alpha), ra = rp + m * (add + x), rf = Math.max(rp - m * (ded - x), m), inv = (a) => Math.tan(a) - a;
  const half = Math.PI / (2 * z) + 2 * x * tan(alpha) / z + inv(alpha * D2R) - back / z;
  const psi = (r) => half - (r > rb ? inv(Math.acos(rb / r)) : 0), r0 = Math.max(rb, rf);
  const rs = range(nf + 1, (i) => lerp(r0, ra, i / nf)); if (rf < r0 - 0.01) rs.unshift(rf);
  const pts = [];
  for (let i = 0; i < z; i++) {
    const t = 2 * Math.PI * i / z + ph * D2R;
    for (const r of rs) pts.push([r * Math.cos(t - psi(r)), r * Math.sin(t - psi(r))]);
    for (const r of [...rs].reverse()) pts.push([r * Math.cos(t + psi(r)), r * Math.sin(t + psi(r))]);
  }
  return new P(CrossSection.nonZero([pts]));
}
/**
 * Bánh răng trụ dọc trục X từ x0 đến x1. helix: góc nghiêng (độ, dấu = chiều xoắn)
 * bore: lỗ; hub: [bán kính, thò ra trái, thò ra phải]; web: bề dày thân mỏng giữa vành và moay-ơ
 */
export function gear({ z, m, x0, x1, helix = 0, bore = 0, hub, web = 0, rim = m * 3, holes = 0, c = m * 0.28, ph = 0, ...o }) {
  const b = x1 - x0, rp = m * z / 2, ra = rp + m * ((o.add ?? 1) + (o.x ?? 0)), tw = helix ? b * tan(helix) / rp / D2R : 0;
  const n = helix ? Math.max(2, Math.ceil(Math.abs(tw) / 5)) : 0;
  // (u,v)=(z,y): quay thuận theo hướng z→y
  let g = new S(gearP(z, m, { ph, ...o }).cs.extrude(b, n, tw).translate(0, 0, x0), 32).axis('x');
  g = g.and(lx([[x0, 0], [x0, ra + 1 - c * 2], [x0 + c * 1.2, ra + 1], [x1 - c * 1.2, ra + 1], [x1, ra + 1 - c * 2], [x1, 0]]));
  if (web && web < b) {
    const ri = rp - m * 1.25 - rim, rh = hub ? hub[0] : bore + 8, xm = (x0 + x1) / 2;
    if (ri > rh + 4) g = g.cut(
      lx([[x0 - 1, rh], [x0 - 1, ri + 1.5], [xm - web / 2, ri], [xm - web / 2, rh + 1.5]], { c: 1 }),
      lx([[x1 + 1, rh], [x1 + 1, ri + 1.5], [xm + web / 2, ri], [xm + web / 2, rh + 1.5]], { c: 1 }));
    if (holes) { const rm = (ri + rh) / 2, q = Math.min((ri - rh) * 0.36, rm * Math.sin(Math.PI / holes) * 0.62); g = g.cut(polar(holes, (a) => cx(q, x0 - 1, x1 + 1).at(0, rm * sin(a), rm * cos(a)))); }
  }
  if (hub) g = g.add(cx(hub[0], x0 - (hub[1] || 0), x1 + (hub[2] || 0), 1));
  if (bore) g = g.cut(cx(bore, x0 - 99, x1 + 99), lx([[x0 - (hub?.[1] || 0) - 0.01, 0], [x0 - (hub?.[1] || 0) - 0.01, bore + 1.2], [x0 - (hub?.[1] || 0) + 1.2, 0]]), lx([[x1 + (hub?.[2] || 0) + 0.01, 0], [x1 + (hub?.[2] || 0) + 0.01, bore + 1.2], [x1 + (hub?.[2] || 0) - 1.2, 0]]));
  g.cr = 32;
  return g;
}
/** bánh răng trong (vành răng trong) */
export const ringGear = ({ z, m, x0, x1, R, helix = 0, ph = 0 }) => {
  const b = x1 - x0, tw = helix ? b * tan(helix) / (m * z / 2) / D2R : 0;
  const t = new S(gearP(z, m, { add: 1.2, ded: 0.95, back: -0.05, ph }).cs.extrude(b + 2, helix ? 4 : 0, tw).translate(0, 0, x0 - 1), 32).axis('x');
  return cx(R, x0, x1, 1).cut(t).crease(32);
};
/** then hoa (trục có răng then) dọc X */
export const spline_ = (r, n, x0, x1, dep = r * 0.09) => {
  const pts = []; for (let i = 0; i < n; i++) { const a = 360 * i / n, w = 360 / n; for (const [q, k] of [[-0.27, 0], [-0.22, 1], [0.22, 1], [0.27, 0]]) pts.push([(r - dep + dep * k) * cos(a + q * w), (r - dep + dep * k) * sin(a + q * w)]); }
  return ex(new P(CrossSection.nonZero([pts])), x0, x1, dep * 0.4).crease(28);
};
/** đĩa xích dọc X: z răng, bước p, bán kính con lăn rr */
export function sprocket(z, p, x0, x1, { rr = p * 0.31, bore = 0, hub, ph = 0 } = {}) {
  const R = p / 2 / Math.sin(Math.PI / z), pts = [];
  for (let i = 0; i < z; i++) {
    const a = 360 * i / z + ph, st = 360 / z;
    for (const q of [-62, -31, 0, 31, 62]) { const t = a + 180 + q; pts.push([R * cos(a) + rr * cos(t), R * sin(a) + rr * sin(t)]); }
    const tp = R + p * 0.3; pts.push([tp * cos(a + st * 0.42), tp * sin(a + st * 0.42)], [tp * cos(a + st * 0.58), tp * sin(a + st * 0.58)]);
  }
  let s = ex(new P(CrossSection.nonZero([pts])), x0, x1, (x1 - x0) * 0.14).crease(36);
  if (hub) s = s.add(cx(hub[0], x0 - (hub[1] || 0), x1 + (hub[2] || 0), 1));
  if (bore) s = s.cut(cx(bore, x0 - 60, x1 + 60));
  return s;
}
/** xích con lăn đặt theo đường 2D (z,y) khép kín, tâm mặt phẳng x = xc */
export function chain(path, pitch, xc, w = 7, kind = 'roller') {
  let { len } = resample(path, 4); const n = Math.round(len / pitch / 2) * 2, { pts } = resample(path, n);
  const mk = (off, t) => { const h = pitch * 0.74; return ex(hull2(circ(h / 2, -pitch / 2, 0, 12), circ(h / 2, pitch / 2, 0, 12)), xc + off - t / 2, xc + off + t / 2); };
  const inner = grp(mk(w * 0.36, w * 0.14), mk(-w * 0.36, w * 0.14)), outer = grp(mk(w * 0.53, w * 0.14), mk(-w * 0.53, w * 0.14), ...(kind === 'silent' ? [mk(0, w * 0.4)] : []));
  const pin = grp(cx(pitch * 0.31, xc - w * 0.28, xc + w * 0.28, 0, 0, { seg: 10 }), cx(pitch * 0.17, xc - w * 0.68, xc + w * 0.68, 0, 0, { seg: 8 }));
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], an = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
    out.push((i % 2 ? outer : inner).rx(-an).at(0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2), pin.at(0, a[1], a[0]));
  }
  return grp(out);
}
/** đường tâm của xích, để phần xem cho xích chạy */
export const chainPath = (path, pitch) => { const n = Math.round(resample(path, 4).len / pitch / 2) * 2; return { n, p: resample(path, n * 4).pts.flatMap(([a, b]) => [a, b]).map((v) => Math.round(v * 100) / 100) }; };
/** dây đai: quét tiết diện theo đường (z,y) khép kín; w: bề rộng dọc X, t: bề dày; ribs: số gân */
export function belt(path, xc, w, t, ribs = 0, side = -1) {
  const sec = [];
  if (!ribs) sec.push([-t / 2, -w / 2], [t / 2, -w / 2], [t / 2, w / 2], [-t / 2, w / 2]);
  else {
    sec.push([t * 0.5 * -side, -w / 2], [t * 0.5 * -side, w / 2]);
    for (let i = ribs - 1; i >= 0; i--) { const a = -w / 2 + w * i / ribs, b = w / ribs; sec.push([0, a + b], [t * 0.5 * side, a + b * 0.7], [t * 0.5 * side, a + b * 0.3], [0, a]); }
  }
  let ar = 0; sec.forEach((p, i) => { const q = sec[(i + 1) % sec.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (ar < 0) sec.reverse();
  const F3 = path.map(([z, y]) => [0, y, z]), n = F3.length, pos = [], tri = [], m = sec.length;
  // pháp tuyến trong mặt phẳng (y,z), chiều rộng dọc X
  return planarSweep(F3, sec, xc);
}
function planarSweep(pts, sec, xc) {
  const n = pts.length, rows = pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], t = V.norm(V.sub(b, a)), nn = [0, t[2], -t[1]];
    return sec.map(([u, w]) => [xc + w, p[1] + nn[1] * u, p[2] + nn[2] * u]);
  });
  return loftClosed(rows);
}
import { loft } from './kernel.mjs';
const loftClosed = (rows) => loft(rows, { closed: true, cr: 40 });

// ───────── Lò xo ─────────
/** lò xo trụ dọc Y từ 0 đến H; R: bán kính tâm dây, r: bán kính dây, n: số vòng; mài phẳng hai đầu */
export function coil(R, r, n, H, { dead = 1, R2 = R, left = false, ground = true, step = 20, sec } = {}) {
  const N = Math.ceil(n * 360 / step), pts = [], dy = 2 * r, act = n - 2 * dead, pit = (H - 2 * r - 2 * dead * dy * 0.98) / act;
  for (let i = 0; i <= N; i++) {
    const t = n * i / N; let y;
    if (t < dead) y = t * dy * 0.98; else if (t < n - dead) y = dead * dy * 0.98 + (t - dead) * pit; else y = dead * dy * 0.98 + act * pit + (t - n + dead) * dy * 0.98;
    const a = 360 * t * (left ? -1 : 1), q = lerp(R, R2, t / n); pts.push([q * cos(a), y + r, q * sin(a)]);
  }
  let s = sweep(pts, sec ?? circlePts(r, clamp(segs(r), 8, 14)));
  if (ground) s = s.and(box(-R - R2, R + R2, r * 0.45, H - r * 0.45, -R - R2, R + R2));
  return s;
}

// ───────── Phớt, gioăng, cao su chụp bụi ─────────
export const oring = (R, r, ax = 'x') => (ax === 'x' ? lx : ax === 'y' ? ly : lz)(range(10, (i) => [r * cos(i * 36), R + r * sin(i * 36)]));
/** phớt chặn dầu dọc X, mặt ngoài bán kính R, ôm trục bán kính r, dày w */
export const oilSeal = (R, r, w = 8, x = 0) => lx([[x, R], [x + w, R], [x + w, R - 2], [x + 2, R - 2.4], [x + 2, r + 4], [x + w * 0.5, r + 0.1], [x + w * 0.62, r + 0.1], [x + w * 0.8, r + 3.2], [x + w * 0.45, r + 4.4], [x + w * 0.4, r + 5], [x, r + 5]]);
/** cao su xếp (dọc X): từ bán kính r0 đến r1, n nếp */
export function boot(x0, x1, r0, r1, n, amp, t = 1.8, crv = 0) {
  const o = [], N = n * 2;
  for (let i = 0; i <= N; i++) { const f = i / N, base = lerp(r0, r1, crv ? Math.pow(f, crv) : f); o.push([lerp(x0, x1, f), base + (i % 2 ? amp : 0)]); }
  const e = Math.sign(x1 - x0) * 7; o.unshift([x0 - e, r0]); o.push([x1 + e, r1]);
  const out = o.map(([a, r]) => [a, r + t]), inn = o.map(([a, r]) => [a, r]).reverse();
  return lx([...out, ...inn], { c: Math.min(1.8, amp * 0.25) }).crease(60);
}
/** đai kẹp ống dọc X */
export const hoseClamp = (R, x = 0, w = 9) => grp(cx(R + 1.1, x - w / 2, x + w / 2, 0.3, R), box(x - w * 0.62, x + w * 0.62, R + 0.6, R + 7, -8, 8, 1), cz(3, -12, 12, 0.5).at(x, R + 5, 0), cz(4.2, 9, 14, 0.5).at(x, R + 5, 0));
/** giắc điện: hộp nhựa + dây, hướng +Y */
export const plug = (w = 18, d = 14, h = 20) => grp(box(-w / 2, w / 2, 0, h, -d / 2, d / 2, 1.6), box(-w * 0.2, w * 0.2, h * 0.15, h * 0.95, d / 2 - 0.5, d / 2 + 3, 0.8), box(-w / 2 - 1.4, w / 2 + 1.4, 1.5, 4.5, -d / 2 - 1.4, d / 2 + 1.4, 0.6));

// ───────── Ổ bi ─────────
/** các phần của ổ bi cầu dọc trục X: d lỗ trong (bk), D ngoài (bk), bề rộng B tâm tại x */
export function bearingParts(ri, ro, B, x = 0, n) {
  const pr = (ri + ro) / 2, br = (ro - ri) * 0.3, t = (ro - ri) * 0.27; n ??= Math.floor(Math.PI / Math.asin(br / pr) * 0.8);
  const c = Math.min(1.2, B * 0.08);
  const outer = lx([[x - B / 2, ro], [x + B / 2, ro], [x + B / 2, ro - t], [x - B / 2, ro - t]], { c }).cut(lx(range(24, (i) => [x + br * 1.03 * cos(i * 15), pr + br * 1.03 * sin(i * 15)])));
  const inner = lx([[x - B / 2, ri], [x + B / 2, ri], [x + B / 2, ri + t], [x - B / 2, ri + t]], { c }).cut(lx(range(24, (i) => [x + br * 1.03 * cos(i * 15), pr + br * 1.03 * sin(i * 15)])));
  const balls = grp(polar(n, (a) => ball(br, 16).at(x, pr * sin(a), pr * cos(a))));
  const w = br * 0.62, cage = cx(pr + w * 0.34, x - br * 0.98, x + br * 0.98, 0.3, pr - w * 0.34).cut(polar(n, (a) => ball(br * 1.06, 16).at(x, pr * sin(a), pr * cos(a))));
  return { outer, inner, balls, cage };
}
/** ổ bi nguyên khối (khi không cần bóc rời) */
export const bearing = memo_((ri, ro, B, n) => { const p = bearingParts(ri, ro, B, 0, n); return grp(p.outer, p.inner, p.balls, p.cage); });
function memo_(fn) { const c = new Map(); return (...a) => { const k = a.join(); if (!c.has(k)) c.set(k, fn(...a)); return c.get(k); }; }
/** các phần của ổ đũa côn dọc X; mặt nhỏ hướng về +X nếu dir = 1 */
export function taperParts(ri, ro, B, dir = 1, n = 16) {
  const s = (p) => p.map(([a, r]) => [a * dir, r]), pr = (ri + ro) / 2, t = (ro - ri), a0 = 14;
  const cone = lx(s([[-B / 2, ri], [-B / 2, ri + t * 0.5], [-B / 2 + B * 0.1, ri + t * 0.5], [-B / 2 + B * 0.1, ri + t * 0.4], [B * 0.36, ri + t * 0.18], [B * 0.36, ri + t * 0.25], [B * 0.44, ri + t * 0.25], [B * 0.44, ri]]), { c: 0.6 });
  const cup = lx(s([[-B * 0.32, ro], [B / 2, ro], [B / 2, ro - t * 0.38], [-B * 0.32, ro - t * 0.16]]), { c: 0.6 });
  const L = B * 0.7, r1 = t * 0.185, r2 = t * 0.15, one = lx(s([[-L / 2, 0], [-L / 2, r1], [L / 2, r2], [L / 2, 0]]), { c: 0.6, seg: 14 });
  const rollers = grp(polar(n, (a) => one.rz(-a0 * dir * 0.86).at(0, pr + t * 0.045, 0).rx(a)));
  const pc = (x, d) => pr + t * 0.045 - x * 0.24 + d;
  const cage = lx(s([[-B * 0.42, pc(-B * 0.42, 1.2)], [B * 0.42, pc(B * 0.42, 1.2)], [B * 0.42, pc(B * 0.42, -1.2)], [-B * 0.42, pc(-B * 0.42, -1.2)]])).cut(polar(n, (a) => one.sc(1.04, 1.12, 1.12).rz(-a0 * dir * 0.86).at(0, pr + t * 0.045, 0).rx(a)));
  return { cone, cup, rollers, cage };
}
/** bạc cao su (cao su + ống thép) dọc trục X, tâm tại gốc */
export const bush = memo_((R, r, L) => ({ sleeve: cx(R, -L / 2, L / 2, 1, R - 2.5), rubber: lx([[-L / 2 - 2, r + 2.5], [-L / 2 - 2, R - 4], [-L / 2 + 5, R - 2.5], [L / 2 - 5, R - 2.5], [L / 2 + 2, R - 4], [L / 2 + 2, r + 2.5]], { c: 1.5 }), pin: cx(r + 2.5, -L / 2 - 4, L / 2 + 4, 0.8, r) }));
/** cánh tản nhiệt / cánh quạt xoắn: tấm mỏng từ r0 đến r1, quét góc, đặt dọc X */
export function blade(r0, r1, chord, pitch0, pitch1, t = 2.4, { sweepA = 12, n = 7, camber = 0.08 } = {}) {
  const secs = range(n + 1, (i) => {
    const f = i / n, r = lerp(r0, r1, f), p = lerp(pitch0, pitch1, f), c = chord * (0.8 + 0.5 * f - 0.35 * f * f), sw = sweepA * f * f, out = [];
    const half = range(9, (k) => k / 8);
    const top = half.map((q) => [(q - 0.5) * c, camber * c * 4 * q * (1 - q) + t / 2 * Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)) * (1.2 - q * 0.6)]);
    const bot = half.slice(1, -1).reverse().map((q) => [(q - 0.5) * c, camber * c * 4 * q * (1 - q) - t / 2 * Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)) * (1.2 - q * 0.6)]);
    for (const [u, v] of [...top, ...bot]) {
      const a = u * cos(p) - v * sin(p), x = u * sin(p) + v * cos(p), an = a / r / D2R + sw;
      out.push([x, r * cos(an), r * sin(an)]);
    }
    return out;
  });
  return loft(secs, { cr: 60 });
}
export const fan = (n, ...a) => { const b = blade(...a); return grp(polar(n, (g) => b.rx(g))); };
/** lưới tổ ong / lưới lỗ: tấm 2D có dãy lỗ */
export const perforate = (p, w, h, step, r, n = 6) => {
  const hs = []; const dy = step * 0.866;
  for (let j = -Math.ceil(h / 2 / dy); j <= Math.ceil(h / 2 / dy); j++) for (let i = -Math.ceil(w / 2 / step) - 1; i <= Math.ceil(w / 2 / step); i++) hs.push(range(n, (k) => [i * step + (j & 1 ? step / 2 : 0) + r * cos(k * 360 / n + 30), j * dy + r * sin(k * 360 / n + 30)]));
  return p.cut(new P(CrossSection.evenOdd(hs)));
};
/**
 * Bánh công tác (turbo, bơm nước, quạt lồng) quay quanh X.
 * hub, shr: đường gân trong / ngoài của cánh – danh sách [x, r]; wrap: góc xoắn (độ) từ miệng vào tới miệng ra
 */
export function impeller({ n, hub, shr, wrap = 40, t = 1.1, pow = 1.6, split = 0, k = 9, dir = 1 }) {
  const at = (c, f) => { const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const s = f * L.at(-1); let i = 0; while (i < c.length - 2 && L[i + 1] < s) i++; const q = (s - L[i]) / (L[i + 1] - L[i]); return [lerp(c[i][0], c[i + 1][0], q), lerp(c[i][1], c[i + 1][1], q)]; };
  const mk = (f0) => loft(range(k + 1, (i) => {
    const f = lerp(f0, 1, i / k), h = at(hub, f), s = at(shr, f), a = dir * wrap * Math.pow(1 - f, pow), P3 = ([x, r], th) => { const q = a + th / r / D2R; return [x, r * cos(q), r * sin(q)]; };
    const tk = t * (i === 0 || i === k ? 0.5 : 1); return [P3(h, tk), P3(s, tk * 0.6), P3(s, -tk * 0.6), P3(h, -tk)];
  }), { cr: 40 });
  const a = mk(0), b = split ? mk(split) : null;
  return grp(range(n, (i) => [a.rx(360 * i / n), b ? b.rx(360 * (i + 0.5) / n) : null]));
}
/** vỏ xoắn ốc (volute) quanh trục X tại x=0: trả về hàm khoảng cách của lòng rỗng */
export const scroll = (Rw, r0, r1, a0, sweepDeg, thick, tail = 0, n = 22) => {
  const pts = [], rad = [], sg = Math.sign(sweepDeg);
  for (let i = 0; i <= n; i++) { const f = i / n, r = lerp(r0, r1, f), a = a0 + sweepDeg * f, R = Rw + r; pts.push([0, R * cos(a), R * sin(a)]); rad.push(r); }
  if (tail) { const a = a0, R = Rw + r0; pts.unshift([0, R * cos(a) + sg * tail * sin(a), R * sin(a) - sg * tail * cos(a)]); rad.unshift(r0); }
  return { pts, rad, out: F.path(pts, rad.map((r) => r + thick)), inn: F.path(pts, rad) };
};
import { F } from './kernel.mjs';
/** cuộn dây: chồng các vòng tròn (dọc X) */
export const winding = (r0, r1, x0, x1, layers, turns) => { const dr = (r1 - r0) / layers, dx = (x1 - x0) / turns; return grp(cx(r1 - dr * 0.5, x0, x1, 0.2, r0), range(turns, (i) => lx([[x0 + dx * i + dx * 0.06, r1 - dr], [x0 + dx * i + dx * 0.24, r1], [x0 + dx * (i + 1) - dx * 0.24, r1], [x0 + dx * (i + 1) - dx * 0.06, r1 - dr]], { seg: r1 < 14 ? 16 : r1 < 30 ? 24 : 36 }))); };
/** bánh răng côn dọc X: đáy lớn ở x=0, nhỏ dần về +X. cone: góc côn chia (độ), twist: góc xoắn tổng */
export function bevel({ z, m, b, cone, bore = 0, twist = 0, back = 5, hub = 0, ph = 0 }) {
  const rp = m * z / 2, h = b * cos(cone), s = (rp - b * sin(cone)) / rp, ra = rp + m * 1.1 * cos(cone);
  let g = new S(gearP(z, m, { add: 0.95 * cos(cone), ded: 1.15 * cos(cone) + 0.1, ph }).cs.extrude(h, twist ? 9 : 2, twist, [s, s]), 34).axis('x');
  g = g.add(lx([[-back, 0], [-back, hub || rp * 0.72], [0.05, rp - m * 0.9], [0.05, 0]], { c: 0.6 })).and(lx([[-back - 1, 0], [-back - 1, ra + 9], [h * 0.02, ra - 0.2], [h, ra * s - 0.2], [h + 1, 0]]));
  if (bore) g = g.cut(cx(bore, -back - 50, h + 50)); g.cr = 34; return g;
}
/** vành răng chậu (hypoid) dọc X, răng cong nằm trên mặt côn phía +X */
export function crown({ z, ro, ri, h = 16, face = 9, spiral = 22, tooth = 7, bolts = 0, rb = 0, bore = ri }) {
  const base = lx([[0, bore], [0, ro - 2], [h - face - 1.5, ro], [h - face, ro], [h, ri + 3], [h - 3, ri], [h * 0.5, ri], [h * 0.5, bore]], { c: 1 });
  const w = Math.PI * (ro + ri) / 2 / z * 0.62, K = 6, path = range(K + 1, (i) => { const f = i / K, r = lerp(ri + 1.5, ro - 0.6, f), a = spiral * (f - 0.5) - 5 * (f - 0.5) ** 2; return [lerp(h, h - face, (r - ri - 3) / (ro - ri - 3)) - 0.4, r * cos(a), r * sin(a)]; });
  const t = sweep(path, [[-2.5, -w * 0.62], [tooth, -w * 0.24], [tooth, w * 0.24], [-2.5, w * 0.62]].reverse(), { up: [1, 0, 0], scale: (f) => lerp(0.68, 1, f) });
  let v = t; if (v.ms[0].volume() < 0) v = t; const teeth = polar(z, (a) => v.rx(a));
  let g = grp(base, teeth); if (bolts) g = grp(base.cut(polar(bolts, (a) => cx(5, -1, h).at(0, rb * sin(a), rb * cos(a)))), teeth); g.cr = 36; return g;
}
/** nạng chữ U của khớp các-đăng: hai tai có lỗ (trục lỗ dọc Y nếu ax='y'), miệng hướng +X, gốc = tâm chữ thập */
export const yoke = ({ R = 34, w = 26, hole = 14, back = 46, neck = 24, ax = 'y' }) => {
  const ear = (s) => hull(cy(w / 2 + 4, s * (R - 9), s * (R + 5), 1.5), box(-back - 1, -back + 8, s * 10, s * (R + 3), -w / 2, w / 2, 2));
  let y = ear(1).add(ear(-1), cx(neck, -back - 12, -back + 8, 2)).cut(cy(hole, -R - 20, R + 20), hull(cx(R - 10, -back + 14, -back + 15), cx(R - 9, 0, 40)).and(box(-back, 60, -R + 9, R - 9, -60, 60)));
  y.cr = 48; return ax === 'z' ? y.rx(90) : y;
};
