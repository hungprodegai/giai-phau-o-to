// CHUYỂN ĐỘNG CỦA XE: từ số vòng quay của máy suy ra vị trí pít-tông, xu-páp, xích, bánh răng, láp, bánh xe…
// Mọi góc quay đều tính theo số răng thật nên các bánh răng luôn khớp nhau. Cảnh được chiếu chậm SLOW lần cho mắt kịp nhìn.
import * as THREE from 'three';

export const SLOW = 40;
const { PI, sin, cos, asin, atan2, sqrt, hypot, min, max, abs, sign } = Math, TAU = 2 * PI, D = PI / 180;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), vt = vec(), vu = vec(), m3 = new THREE.Matrix4();
const clamp = (v, a, b) => min(b, max(a, v)), ease = (a, b, k, dt) => { const r = a + (b - a) * (1 - Math.exp(-k * dt)); return abs(b - r) < 1e-4 ? b : r; };
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// động cơ (mm): bán kính khuỷu, chiều dài tay biên, góc nổ của từng xi-lanh
const R = 43, L = 146, PHASE = [0, PI, PI, 0], FIRE = [0, 540, 180, 360];
export const GEARS = { R: -36 / 14, 1: 42 / 18, 2: 34 / 26, 3: 27 / 33, 4: 0, 5: 20 / 40 }, IN = 38 / 22, FINAL = 4.1, LOW = 2.8, RW = 0.385;
export const ratioOf = (g) => (g === 0 ? 0 : g === 4 ? 1 : IN * GEARS[g === -1 ? 'R' : g]);
/** kỳ làm việc của xi-lanh i (0..3) ở góc khuỷu th (độ): 0 nổ, 1 xả, 2 nạp, 3 nén */
export const strokeOf = (i, deg) => Math.floor((((deg - FIRE[i]) % 720) + 720) % 720 / 180);

export class Motion {
  constructor(model) {
    this.m = model; this.g = (id) => model.byId.get(id);
    this.s = { on: false, rpm: 0, rpmT: 850, gear: 0, gearT: 0, low: false, four: false, steer: 0, steerT: 0, brake: 0, brakeT: 0, clutch: 1, bump: 0, bumpT: 0, hand: 0, handT: 0, thr: 0, v: 0, temp: 0.12, wipe: false, wph: 0, fan: 0, open: { door: 0, hood: 0, gate: 0, win: 0 }, openT: { door: 0, hood: 0, gate: 0, win: 0 }, lamps: { pos: 0, head: 0, fog: 0, bar: 0, haz: 0, turn: 0, dome: 0 }, blink: 0 };
    // góc quay tích luỹ (rad)
    this.a = { th: 0, in: 0, main: 0, out: 0, wR: 0, wL: 0, wfR: 0, wfL: 0, turbo: 0, fan: 0, ink: 0 };
    this.K = {}; this.shiftX = { 12: 0, 34: 0, '5r': 0 }; this.lever = [0, 0]; this.rangeX = 0; this.fourX = 0;
    this.build(); this.apply(true);
  }
  // ───────── gom các chi tiết quay: mỗi chi tiết có trục quay riêng, chiều quay suy từ hướng của nó trong xe ─────────
  build() {
    const { byId } = this.m, S = this.spin = []; this.m.root.obj.updateMatrixWorld(true);
    const HAND = /^(prop[RF]|cv[RL])\//; // các-đăng và láp được đặt góc riêng ở dưới
    const add = (n, key, k = 1, axis = null, ref = X, pv = null) => {
      if (!n || n.spun || HAND.test(n.id)) return; const W = m3.copy(n.obj.matrixWorld), e = new THREE.Matrix3().setFromMatrix4(W), det = sign(e.determinant());
      let u; if (axis) { u = axis.clone(); const w = u.clone().applyMatrix3(e).normalize(); k *= det * (w.dot(ref) < 0 ? -1 : 1); } else { u = ref.clone().applyMatrix3(e.clone().invert()).normalize(); k *= det; }
      S.push(n.spun = { n, key, k, u, q0: n.obj.quaternion.clone(), pv }); return n.spun;
    };
    const ID = (l, key, k, ax, ref, pv) => l.split(' ').forEach((id) => add(byId.get(id), key, k, ax, ref, pv));
    // khai báo sẵn trong dữ liệu
    for (const n of this.m.nodes) {
      const d = n.d, zk = { axR: 'axR', axF: 'axF', wrF: 'wrF', wlF: 'wlF', wrR: 'wrR', wlR: 'wlR' };
      if (d.tr) { const isW = zk[d.tr]; add(n, d.tr, d.trk ?? 1, X, isW ? Z : X); }
      if (d.tz) add(n, d.tz, 1, Z, Z);
      if (d.ty) { const up = n.at.y > 0; add(n, d.ty.replace('-', ''), up ? 1 : -1, null, Y); }
      if (d.tq) { if (d.pv) add(n, d.tq, 1, null, Z, vec(...d.pv)); else { const c = n.parent.obj.getWorldPosition(vec()), p = n.obj.getWorldPosition(vec()), f = d.tq.endsWith('F') ? 'F' : 'R'; add(n, (p.z > c.z ? 'sr' : 'sl') + f, 1, null, Z); } }
      if (d.fan) add(n, 'fan', 1, X); if (d.blow) add(n, 'fan', 1, Y, Y); if (d.sw) add(n, 'sw', 1, X, X);
      if (d.sp2) { const r = { tens: -30, wpump: 50, alt: 28, accomp: 58 }[n.id.split('/')[1]]; add(n, 'th', 72 / r, X); }
      if (d.gx) { n.gx = d.gx; (this.gauges ??= []).push(n); }
    }
    ID('engine/crank/shaft engine/crank/key engine/crank/reluctor engine/crank/damper engine/timing/sprCrank engine/oilpump/inner', 'th');
    ID('engine/timing/sprEx engine/timing/vvt engine/head/camIn engine/head/camEx', 'th', 0.5); ID('engine/oilpump/outer', 'th', 6 / 7);
    ID('engine/alt/nut engine/alt/rotor', 'th', 72 / 28); ID('engine/wpump/pbolts engine/wpump/cart/shaft engine/wpump/seal/ring', 'th', 72 / 50); ID('engine/wpump/cart/balls engine/wpump/cart/rolls', 'th', 72 / 50 * 0.42);
    ID('engine/turbo/wheel engine/turbo/cwheel engine/turbo/nut', 'turbo'); ID('ftank/pump/pu/a ftank/pump/pu/i', 'fan', 1, null, Y, vec(12, 0, -8));
    const T = vec(28, 0, 0); ID('engine/throttle/plate engine/throttle/shaft engine/throttle/screws engine/throttle/sector', 'thr', 1, null, Y, T); ID('engine/throttle/idler', 'thr', -40 / 13, null, Y); ID('engine/throttle/pinion', 'thr', 40 / 13 * 4, null, Y);
    // ổ lăn: vòng trong quay theo trục, bi và vòng cách chạy chậm hơn một nửa
    const BR = { input: 'gearbox/input/brg', main: 'gearbox/main/brgM gearbox/main/brgR transfer/b1', counter: 'gearbox/counter/b1 gearbox/counter/b2 gearbox/counter/b3', tcout: 'transfer/b2', tcf: 'transfer/b3 transfer/b4', pinR: 'raxle/inner/pb1 raxle/inner/pb2', pinF: 'fdiff/inner/pb1 fdiff/inner/pb2', sw: 'column/up/b1 column/up/b2' };
    for (const k in BR) for (const b of BR[k].split(' ')) { ID(`${b}/inner ${b}/cone`, k, 1, X); ID(`${b}/balls ${b}/cage ${b}/rollers`, k, 0.42, X); }
    const BZ = { axR: 'raxle/inner/cb1 raxle/inner/cb2', axF: 'fdiff/inner/cb1 fdiff/inner/cb2', wrR: 'raxle/axR/brg', wlR: 'raxle/axL/brg', wrF: 'hubR/b1 hubR/b2', wlF: 'hubL/b1 hubL/b2' };
    for (const k in BZ) for (const b of BZ[k].split(' ')) { ID(`${b}/inner ${b}/cone`, k, 1, X, Z); ID(`${b}/balls ${b}/cage ${b}/rollers`, k, 0.42, X, Z); }
    for (const b of ['engine/alt/brgF', 'engine/alt/brgR']) { ID(`${b}/inner`, 'th', 72 / 28, X); ID(`${b}/balls ${b}/cage`, 'th', 72 / 28 * 0.42, X); }

    // pít-tông, xu-páp
    this.pist = [1, 2, 3, 4].map((i) => ({ n: byId.get('engine/piston' + i), rod: this.m.nodes.filter((n) => n.d.rod && n.id.startsWith(`engine/piston${i}/`)) }));
    this.valves = this.m.nodes.filter((n) => n.d.mv || n.d.sp).map((n) => { const p = n.id.split('/'), v = +p[3].slice(1) - 1; return { n, spring: !!n.d.sp, c: p[2] === 'valvesIn' ? 468 : 252, cyl: v >> 1 }; });
    // bánh xe
    this.wheels = this.m.nodes.filter((n) => n.d.roll).map((n) => ({ n, key: n.d.roll, k: n.d.rot ? -1 : 1, q0: n.obj.quaternion.clone() }));
    // cửa, nắp máy, cửa hậu
    this.hinges = this.m.nodes.filter((n) => n.d.hg).map((n) => ({ n, ax: n.d.hg[0] === 'z' ? Z : Y, a: n.d.hg[1] * D * (n.d.mir ? -1 : 1), k: n.d.hg[2] })); const qh = new THREE.Quaternion(); for (const h of this.hinges) { h.n.hinge = h.k; h.n.hq = () => qh.setFromAxisAngle(h.ax, smooth(this.s.openT[h.k]) * h.a); } // hq: tư thế khi đã mở xong, để máy quay lùi ra vừa đủ
    this.wins = this.m.nodes.filter((n) => n.d.win); for (const n of this.wins) if (n.mesh) n.box = n.geo.boundingBox;
    const pr = byId.get('prop'); if (pr) { const d = vec(1418.2, 1767.1, 0).sub(pr.at).normalize(); this.prop = { n: pr, q: new THREE.Quaternion().setFromUnitVectors(vec(0, 0, -1), d) }; }
    // hai xích: ghi lại mỗi đỉnh thuộc mắt xích nào
    this.chains = this.m.nodes.filter((n) => n.d.ch && n.mesh).map((n) => this.chain(n));
    // các-đăng
    this.props = [['propR', 'pinR'], ['propF', 'tcf']].filter(([id]) => byId.has(id)).map(([id, key]) => { const g = (k) => { const c = byId.get(`${id}/${k}`); if (c) c.q0 = c.obj.quaternion.clone(); return c; }; return { n: byId.get(id), key, fl: [g('fr'), g('ff')], uj: [g('uj1'), g('uj2')], tb: ['ty', 'tube', 'wt', 'stub', 'boot', 'slip'].map(g), q: byId.get(id).obj.quaternion.clone() }; });
    // lái
    const c = (id) => byId.get(id), ax = (n) => X.clone().applyQuaternion(n.obj.quaternion).normalize();
    const S1 = c('column/s1'), S2 = c('column/s2'), pinAx = vec(0, -cos(25.5 * D), sin(25.5 * D));
    this.col = { up: c('column/up'), s1: S1, s2: S2, u: ['u1', 'u2', 'u3'].map((k) => c('column/' + k)), yp: c('column/yp'), d: [ax(c('column/up')), ax(S1), ax(S2), pinAx], q0: [S1, S2, c('column/yp')].map((n) => n.obj.quaternion.clone()) };
    this.rack = { bar: c('rack/bar'), pin: c('rack/pinion'), bell: [c('rack/bellR'), c('rack/bellL')], tie: [c('rack/tieR'), c('rack/tieL')].map((n) => ({ n, q0: n.obj.quaternion.clone(), d0: X.clone().applyQuaternion(n.obj.quaternion).normalize() })), clp: [c('rack/clpR'), c('rack/clpL')] };
    // treo trước, ngõng quay (mỗi bên một bộ; q = +1 phải, −1 trái)
    const LB = vec(1350, 282, 698), UB = vec(1350, 552, 680), OB = vec(1490, 372, 690);
    this.side = [1, -1].map((q) => { const t = q > 0 ? 'R' : 'L', mz = (v) => vec(v.x, v.y, v.z * q), parts = ['hub', 'br', 'wF'].map((k) => c(k + t)).filter(Boolean); return { q, t, LB: mz(LB), UB: mz(UB), OB: mz(OB), IB: vec(1520, 400, 338 * q), k: mz(UB).sub(mz(LB)).normalize(), parts: parts.map((n) => ({ n, q0: n.obj.quaternion.clone() })), del: 0,
      up: c(`fs${t}/up`), low: c(`fs${t}/low`), link: c(`fs${t}/link`), coil: c(`fs${t}/coil`), cv: c('cv' + t) }; });
    for (const s of this.side) { s.len = s.OB.distanceTo(s.IB); const f = (k) => c(`fs${s.t}/coil/${k}`); s.topk = ['rnut', 'studs', 'top', 'rub', 'pad', 'bump', 'dust'].map(f).concat(this.m.nodes.filter((n) => n.d.sq && n.id.startsWith(`fs${s.t}/`))).filter(Boolean); s.spr = f('spring'); const cv = (k) => c(`cv${s.t}/${k}`); s.cvn = { out: cv('out'), shaft: cv('shaft'), b1: cv('b1'), b2: cv('b2'), cl: cv('cl'), clip: cv('clip'), in: cv('in') }; }
    // hộp số
    this.sh = this.m.nodes.filter((n) => n.d.sh); this.slv = { 12: c('gearbox/main/s12/sleeve'), 34: c('gearbox/main/s34/sleeve'), '5r': c('gearbox/main/s5r/sleeve') };
    this.lev = ['knob', 'pat', 'stick'].map((k) => c('gearbox/shift/lever/' + k)).filter(Boolean); this.levPv = vec(-392, 108, 0);
    this.tc = { range: [c('transfer/range'), c('transfer/shift/f1')], four: [c('transfer/hub4'), c('transfer/shift/f2')] };
    // bàn đạp, phanh tay, má phanh
    this.ped = { brake: ['brake', 'bpad'], clutch: ['clutch', 'cpad'], acc: ['acc', 'apad'] }; for (const k in this.ped) this.ped[k] = this.ped[k].map((i) => c('pedals/' + i)).filter(Boolean);
    this.hb = ['btn', 'grip', 'lever'].map((k) => c('hand/' + k)).filter(Boolean); this.padsN = ['brR', 'brL'].flatMap((b) => [[c(b + '/cal/padI'), 1], [c(b + '/cal/padO'), -1]]).filter((p) => p[0]);
    // gạt mưa
    const lk = c('wiper/lk'), W = lk?.d.wk; if (W) this.wip = { W, cr: c('wiper/lk/cr'), li: [c('wiper/lk/liL'), c('wiper/lk/liR')], le: [c('wiper/lk/leL'), c('wiper/lk/leR')], sh: [c('wiper/lk/shL'), c('wiper/lk/shR')], arm: [c('wiper/armL'), c('wiper/armR')].map((n) => ({ n, q0: n.obj.quaternion.clone() })) };
  }
  chain(n) {
    const g = n.geo, P = g.attributes.position, Q = g.attributes.normal, N = P.count, { n: cnt, p } = n.d.ch, F = p.length / 2, acc = new Float64Array(F + 1);
    for (let i = 0; i < F; i++) { const j = (i + 1) % F; acc[i + 1] = acc[i] + hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]); }
    const len = acc[F], at = (s, o) => { s = ((s % len) + len) % len; let i = min(F - 1, Math.floor(s / len * F)); while (acc[i] > s) i--; while (acc[i + 1] < s) i++; const j = (i + 1) % F, t = (s - acc[i]) / (acc[i + 1] - acc[i]); o[0] = p[i * 2] + (p[j * 2] - p[i * 2]) * t; o[1] = p[i * 2 + 1] + (p[j * 2 + 1] - p[i * 2 + 1]) * t; return o; };
    const pitch = len / cnt, a = [0, 0], b = [0, 0], fr = (i, sh) => { at((i + sh) * pitch, a); at((i + 1 + sh) * pitch, b); const dz = b[0] - a[0], dy = b[1] - a[1], l = hypot(dz, dy); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dz / l, dy / l]; };
    const rest = Array.from({ length: cnt }, (_, i) => fr(i, 0)), idx = new Uint16Array(N), loc = new Float32Array(N * 2), nl = new Float32Array(N * 2);
    for (let v = 0; v < N; v++) { const z = P.getZ(v), y = P.getY(v); let bi = 0, bd = 1e9; for (let i = 0; i < cnt; i++) { const r = rest[i], d = (z - r[0]) ** 2 + (y - r[1]) ** 2; if (d < bd) { bd = d; bi = i; } } const r = rest[bi], dz = z - r[0], dy = y - r[1]; idx[v] = bi; loc[v * 2] = dz * r[2] + dy * r[3]; loc[v * 2 + 1] = -dz * r[3] + dy * r[2]; const nz = Q.getZ(v), ny = Q.getY(v); nl[v * 2] = nz * r[2] + ny * r[3]; nl[v * 2 + 1] = -nz * r[3] + ny * r[2]; }
    let ar = 0; for (let i = 0; i < F; i++) { const j = (i + 1) % F; ar += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; } // chiều của đường xích
    return { n, cnt, pitch, fr, idx, loc, nl, P, Q, N, last: 0, sgn: ar > 0 ? 1 : -1, z: n.id.includes('timing') ? 19 : 28 };
  }
  runChain(c, turns) { // turns: số vòng quay của đĩa xích chủ động (dương = theo chiều máy chạy)
    let s = (turns * c.z) % 2; if (s < 0) s += 2; if (abs(s - c.last) < 1e-4) return; c.last = s; const { idx, loc, nl, P, Q, N } = c, f = Array.from({ length: c.cnt }, (_, i) => c.fr(i, c.sgn * s)), pa = P.array, qa = Q.array;
    for (let v = 0; v < N; v++) { const r = f[idx[v]], u = loc[v * 2], w = loc[v * 2 + 1]; pa[v * 3 + 2] = r[0] + u * r[2] - w * r[3]; pa[v * 3 + 1] = r[1] + u * r[3] + w * r[2]; const a = nl[v * 2], b = nl[v * 2 + 1]; qa[v * 4 + 2] = (a * r[2] - b * r[3]) * 32767; qa[v * 4 + 1] = (a * r[3] + b * r[2]) * 32767; }
    P.needsUpdate = Q.needsUpdate = true;
  }
  put(n) { this.m.place(n); }
  /** xoay một chi tiết quanh trục u (hệ toạ độ cha) đi qua điểm pv */
  swing(n, u, a, pv) { if (!n) return; n.q00 ??= n.obj.quaternion.clone(); qx.setFromAxisAngle(u, a); n.obj.quaternion.copy(qx).multiply(n.q00); n.off.copy(n.at).sub(pv).applyQuaternion(qx).add(pv).sub(n.at); this.put(n); }

  // ───────── mỗi khung hình ─────────
  step(dt) {
    const s = this.s, a = this.a, e = (k, r) => { const v = s[k], t = s[k + 'T']; if (v === t) return false; s[k] = ease(v, t, r, dt); return true; }; let act = false;
    act = e('steer', 7) || act; act = e('brake', 12) || act; act = e('bump', 6) || act; act = e('hand', 7) || act;
    for (const k in s.open) if (s.open[k] !== s.openT[k]) { const d = s.openT[k] - s.open[k], st = dt / (k === 'win' ? 1.6 : 1.1); s.open[k] = abs(d) <= st ? s.openT[k] : s.open[k] + sign(d) * st; act = true; }
    // máy
    const idle = s.on ? s.rpmT : 0; if (s.rpm !== idle) { s.rpm = ease(s.rpm, idle, s.on ? 3 : 2.2, dt); if (abs(s.rpm - idle) < 2) s.rpm = idle; act = true; }
    const we = s.rpm / 60 * TAU / SLOW; s.thr = ease(s.thr, s.on ? clamp((s.rpmT - 700) / 4300, 0.04, 1) : 0, 5, dt); s.temp = ease(s.temp, s.on ? 0.5 : 0.12, 0.12, dt);
    // vào số: cắt côn, gạt cần, nhả côn
    if (s.gear !== s.gearT) { s.clutch = max(0, s.clutch - dt * 4.5); if (s.clutch === 0) { const t = this.gateOf(s.gearT); const c = this.gateOf(s.gear); this.sh01 = (this.sh01 ?? 0) + dt * 2.6; const k = this.sh01; this.lever = k < 0.4 ? [c[0] * (1 - k / 0.4), c[1]] : k < 0.6 ? [0, c[1] + (t[1] - c[1]) * (k - 0.4) / 0.2] : [t[0] * min(1, (k - 0.6) / 0.4), t[1]]; if (k >= 1) { s.gear = s.gearT; this.sh01 = 0; this.lever = t; } } act = true; }
    const stall = s.brake > 0.3 || s.hand > 0.5, cT = s.gear !== s.gearT ? 0 : s.gear && stall ? 0 : 1; if (s.gear === s.gearT && s.clutch !== cT) { s.clutch = cT ? min(1, s.clutch + dt * 1.1) : max(0, s.clutch - dt * 5); act = true; }
    if (s.gearT) this.halt = false; const r = ratioOf(s.gear), tgt = r ? we / r : 0, k = r ? 5 * s.clutch * s.clutch : 0; if (r) s.v += (tgt - s.v) * (1 - Math.exp(-k * dt)); if (!r || s.clutch < 0.05) s.v *= Math.exp(-(s.brake * 7 + s.hand * 6 + (this.halt ? 5 : s.on ? 0.35 : 1.6)) * dt); else if (stall) s.v *= Math.exp(-s.brake * 7 * dt); if (abs(s.v) < 1e-3) s.v = 0;
    const wi = r ? s.v * r : we * s.clutch; this.wi = wi; a.th += we * dt; a.in += wi * dt; a.main += s.v * dt; const rg = s.low ? 1 / LOW : 1, vo = s.v * rg; a.out += vo * dt;
    const vw = vo / FINAL, kap = s.steer * 0.16; a.wR += vw * (1 - kap) * dt; a.wL += vw * (1 + kap) * dt; a.wfR += vw * (1 - kap * 0.9) * dt; a.wfL += vw * (1 + kap * 0.9) * dt; a.turbo += we * 3.2 * dt; if (s.on) a.fan += dt * 9;
    if (s.wipe || s.wph % TAU > 0.02) { const p = s.wph; s.wph += dt * 3.6; if (!s.wipe && Math.floor(s.wph / TAU) > Math.floor(p / TAU)) s.wph = 0; act = true; }
    const lx = s.low ? -9 : 0, fx = s.four || s.low ? -14 : 0; if (this.rangeX !== lx) { this.rangeX = ease(this.rangeX, lx, 7, dt); act = true; } if (this.fourX !== fx) { this.fourX = ease(this.fourX, fx, 7, dt); act = true; }
    if (s.lamps.turn || s.lamps.haz) { s.blink = (s.blink + dt / 0.7) % 1; act = true; }
    if (s.on || s.v || act) { this.apply(); return true; } return false;
  }
  /** vị trí cần số [tiến/lùi, trái/phải] của từng số */
  gateOf(g) { return { 0: [0, 0], 1: [1, -1], 2: [-1, -1], 3: [1, 0], 4: [-1, 0], 5: [1, 1], '-1': [-1, 1] }[g]; }
  get kmh() { return abs(this.s.v) * (this.s.low ? 1 / LOW : 1) / FINAL * SLOW * RW * 3.6; }
  get deg() { return this.a.th / D; }
  get ajar() { const o = this.s.open; return o.door + o.hood + o.gate + o.win > 0; }

  apply() {
    const s = this.s, a = this.a, K = this.K, c = a.in / IN;
    K.th = K.crank = -a.th; K.turbo = -a.turbo; K.fan = -a.fan; K.thr = s.thr * 1.32; K.input = -a.in; K.counter = c; K.idler = -c * 14 / 17; K.g1 = -c * 18 / 42; K.g2 = -c * 26 / 34; K.g3 = -c * 33 / 27; K.g5 = -c * 40 / 20; K.gR = c * 14 / 36; K.main = -a.main; K.plan = (a.main - a.main * 0.35714) * 30 / 12;
    K.tcout = K.tcf = K.pinR = -a.out; K.pinF = -a.out; K.axR = K.axF = -a.out / FINAL; K.wrR = -a.wR; K.wlR = -a.wL; K.wrF = -a.wfR; K.wlF = -a.wfL;
    K.srR = K.wrR - K.axR; K.slR = K.wlR - K.axR; K.srF = K.wrF - K.axF; K.slF = K.wlF - K.axF; K.spR = -K.srR * 1.6; K.spF = -K.srF * 1.6;
    this.steering(K);
    for (const p of this.spin) { const v = K[p.key] ?? 0; if (p.v === v) continue; p.v = v; qx.setFromAxisAngle(p.u, v * p.k); const o = p.n.obj; o.quaternion.copy(p.q0).multiply(qx); if (p.pv) { p.n.off.copy(p.n.at).sub(p.pv).applyQuaternion(qx).add(p.pv).sub(p.n.at); this.put(p.n); } else o.updateMatrix(); }
    // tay quay – thanh truyền
    if (this.th !== a.th) {
      this.th = a.th; const deg = a.th / D;
      this.pist.forEach((p, i) => { const w = a.th + PHASE[i], sn = R * sin(w), y = R * cos(w) + sqrt(L * L - sn * sn) - R - L; p.n.off.y = y; this.put(p.n); qx.setFromAxisAngle(X, asin(sn / L)); for (const n of p.rod) { n.obj.quaternion.copy(qx); n.obj.updateMatrix(); } p.y = y; });
      for (const v of this.valves) { let f = ((deg - FIRE[v.cyl] - v.c) % 720 + 720) % 720; if (f > 360) f -= 720; const lift = abs(f) > 180 ? 0 : max(0, 20.5 * cos(f / 2 * D) - 11), n = v.n; if (v.last === lift) continue; v.last = lift; if (v.spring) n.obj.scale.y = (38 - lift) / 38; else n.off.y = -lift; this.put(n); }
      const t = this.chains.find((q) => q.z === 19); if (t) this.runChain(t, a.th / TAU);
    }
    if (this.ot !== a.out) { this.ot = a.out; const t = this.chains.find((q) => q.z === 28); if (t) this.runChain(t, a.out / TAU); this.propshafts(K); }
    // cửa
    for (const h of this.hinges) { const t = smooth(s.open[h.k]) * h.a; if (h.v !== t) { h.v = t; h.n.obj.quaternion.setFromAxisAngle(h.ax, t); h.n.obj.updateMatrix(); } }
    if (this.prop) { const t = smooth((s.open.hood - 0.35) / 0.65); if (this.prop.v !== t) { this.prop.v = t; this.prop.n.obj.quaternion.identity().slerp(this.prop.q, t); this.prop.n.obj.updateMatrix(); } }
    const od = this.wins.reduce((k, n) => k + n.parent.open, 0); if (this.wv !== s.open.win || this.od !== od) { // kính hạ xuống: khi cửa còn ráp thì thu theo mặt nghiêng, khi cửa đã bung thì trượt thẳng
      this.wv = s.open.win; this.od = od; const w = smooth(s.open.win); for (const n of this.wins) { if (n.id.endsWith('glass')) { const o = n.parent.open, sc = 1 - w * 0.985 * (1 - o), b = n.box; n.obj.scale.set(1, sc, sc); n.off.set(0, b.min.y * (1 - sc) - 500 * w * o, b.max.z * (1 - sc)); } else n.off.y = -430 * w; this.put(n); } }
    // hộp số
    const [lv, lh] = this.lever; if (this.l0 !== lv || this.l1 !== lh) { this.l0 = lv; this.l1 = lh; qx.setFromAxisAngle(Z, -lv * 8.5 * D); qy.setFromAxisAngle(X, lh * 6.5 * D); qx.multiply(qy); for (const n of this.lev) { n.obj.quaternion.copy(qx); n.off.copy(this.levPv).negate().applyQuaternion(qx).add(this.levPv); this.put(n); }
      const x = { 12: lh < -0.5 ? -lv * 10 : 0, 34: abs(lh) < 0.5 ? -lv * 10 : 0, '5r': lh > 0.5 ? lv * 10 : 0 }; for (const n of this.sh) { n.off.x = x[n.d.sh]; this.put(n); } for (const k in this.slv) if (this.slv[k]) { this.slv[k].off.x = x[k]; this.put(this.slv[k]); } }
    if (this.rx0 !== this.rangeX) { this.rx0 = this.rangeX; for (const n of this.tc.range) if (n) { n.off.x = this.rangeX; this.put(n); } } if (this.fx0 !== this.fourX) { this.fx0 = this.fourX; for (const n of this.tc.four) if (n) { n.off.x = this.fourX; this.put(n); } }
    // bàn đạp, phanh tay, má phanh
    const P1 = vt.set(800, 1012, 0); if (this.b0 !== s.brake) { this.b0 = s.brake; for (const n of this.ped.brake) this.swing(n, Z, s.brake * 0.2, P1); for (const [n, q] of this.padsN) { n.off.z = q * s.brake * 0.8; this.put(n); } }
    if (this.c0 !== s.clutch) { this.c0 = s.clutch; for (const n of this.ped.clutch) this.swing(n, Z, (1 - s.clutch) * 0.26, vt.set(800, 1012, 0)); } if (this.t0 !== s.thr) { this.t0 = s.thr; for (const n of this.ped.acc) if (n.id.endsWith('apad')) this.swing(n, Z, s.thr * 0.14, vt.set(824, 890, 0)); }
    if (this.h0 !== s.hand) { this.h0 = s.hand; for (const n of this.hb) this.swing(n, Z, s.hand * 0.3, vt.set(-60, 787, 0)); }
    this.wipers(); for (const n of this.gauges ?? []) { const v = { spd: this.kmh / 200, rpm: s.rpm / 7000, fuel: 0.72, temp: s.temp }[n.gx], t = (n.gx === 'spd' || n.gx === 'rpm' ? clamp(v, 0, 1.03) : v) * 270 * D; if (n.gv !== t) { n.gv = t; n.obj.rotation.x = t; n.obj.updateMatrix(); } }
  }
  // ───────── các-đăng: hai khớp chữ thập đặt đúng góc ─────────
  propshafts(K) {
    for (const p of this.props) {
      const al = K[p.key], qi = qy.copy(p.q).invert(), A = vec(0, cos(al), sin(al)), t = X.clone().applyQuaternion(p.q), B = t.clone().cross(A).normalize(), a = A.applyQuaternion(qi), b = B.applyQuaternion(qi), psi = atan2(-b.y, b.z);
      for (const f of p.fl) if (f) { const w = X.clone().applyQuaternion(f.q0).applyQuaternion(p.q); qx.setFromAxisAngle(X, al * (w.x < 0 ? -1 : 1)); f.obj.quaternion.copy(f.q0).multiply(qx); f.obj.updateMatrix(); }
      for (const f of p.tb) if (f) { const w = X.clone().applyQuaternion(f.q0); qx.setFromAxisAngle(X, psi * (w.x < 0 ? -1 : 1)); f.obj.quaternion.copy(f.q0).multiply(qx); f.obj.updateMatrix(); }
      this.cross(p.uj[0], a, b); this.cross(p.uj[1], a, b);
    }
  }
  /** đặt chữ thập: ngõng Y theo a, ngõng Z theo b (hệ toạ độ của nút cha) */
  cross(n, a, b) { if (!n) return; const y = a.clone().normalize(), z = b.clone().addScaledVector(y, -b.dot(y)).normalize(), x = y.clone().cross(z); n.obj.quaternion.setFromRotationMatrix(m3.makeBasis(x, y, z)); n.obj.updateMatrix(); }
  // ───────── lái: vô lăng → ba khớp chữ thập → bánh răng → thanh răng → hai bánh ─────────
  steering(K) {
    const s = this.s, C = this.col, rk = this.rack, SW = 8.1; if (this.st0 === s.steer && this.bp0 === s.bump && K.sw !== undefined) { this.hubsSpin(K); return; } this.st0 = s.steer; this.bp0 = s.bump;
    const sg = s.steer * SW; K.sw = sg;
    // trục 1..3: tai nạng lần lượt vuông góc nhau
    const [d0, d1, d2, d3] = C.d; const yc = Y.clone().applyQuaternion(C.up.obj.quaternion), a1 = yc.applyAxisAngle(d0, sg);
    const unwrap = (v) => v + Math.round((sg - v) / PI) * PI, angOf = (d, from, to) => atan2(vt.copy(from).cross(to).dot(d), from.dot(to));
    const z1 = Z.clone().applyQuaternion(C.q0[0]), b1 = d1.clone().cross(a1).normalize(), p1 = unwrap(angOf(d1, z1, b1)); qx.setFromAxisAngle(X, p1); C.s1.obj.quaternion.copy(C.q0[0]).multiply(qx); C.s1.obj.updateMatrix();
    const y2 = Y.clone().applyQuaternion(C.q0[1]), a2 = d2.clone().cross(b1).normalize(), p2 = unwrap(angOf(d2, y2, a2)); qx.setFromAxisAngle(X, p2); C.s2.obj.quaternion.copy(C.q0[1]).multiply(qx); C.s2.obj.updateMatrix();
    const b3 = d3.clone().cross(a2).normalize(); C.e3 ??= b3.clone(); const p3 = unwrap(angOf(d3, C.e3, b3));
    this.cross(C.u[0], a1, b1); this.cross(C.u[1], a2, b1); this.cross(C.u[2], a2, b3);
    if (C.yp) { qx.setFromAxisAngle(d3, angOf(d3, X, b3)); C.yp.obj.quaternion.copy(qx).multiply(C.q0[2]); C.yp.obj.updateMatrix(); }
    const pin = sg === 0 ? 0 : p3, rz = clamp(pin * 8.92, -74, 74); this.rz = rz; rk.bar.off.z = rz; this.put(rk.bar); this.swing(rk.pin, d3, pin, vec(-15.5, 0, -250));
    for (const S of this.side) this.knuckle(S, rz, s.bump);
    rk.bell.forEach((n, i) => { const q = i ? -1 : 1; n.obj.scale.z = clamp((118 + q * rz) / 118, 0.35, 1.8); this.put(n); }); rk.tie.forEach((t, i) => { const S = this.side[i], d = S.ob.clone().sub(S.IB).setZ(S.ob.z - S.IB.z - rz).normalize(); qx.setFromUnitVectors(t.d0, d); t.n.obj.quaternion.copy(qx).multiply(t.q0); t.n.off.z = rz; this.put(t.n); });
    this.hubsSpin(K);
  }
  knuckle(S, rz, bump) {
    const q = S.q, x0 = 1350, PL = [300, 300], PU = [565, 486]; // làm việc ở mặt phẳng (y, |z|)
    const al = asin(clamp(bump / 398, -0.4, 0.4)), r0 = [282 - PL[0], 698 - PL[1]], lb = [PL[0] + r0[0] * cos(al) + r0[1] * sin(al), PL[1] - r0[0] * sin(al) + r0[1] * cos(al)];
    const u0 = [552 - PU[0], 680 - PU[1]], ru = hypot(...u0), H = hypot(270, 18), dy = PU[0] - lb[0], dz = PU[1] - lb[1], dd = hypot(dy, dz), aa = (H * H - ru * ru + dd * dd) / (2 * dd), hh = sqrt(max(0, H * H - aa * aa)), ub = [1, -1].map((e) => [lb[0] + (dy * aa + e * dz * hh) / dd, lb[1] + (dz * aa - e * dy * hh) / dd]).sort((p, r) => r[1] - p[1])[0];
    const cam = atan2(ub[1] - lb[1], ub[0] - lb[0]) - atan2(-18, 270), beU = atan2(ub[1] - PU[1], ub[0] - PU[0]) - atan2(u0[1], u0[0]); // góc nghiêng (quay từ Y sang Z)
    const LBn = vec(x0, lb[0], lb[1] * q), qc = new THREE.Quaternion().setFromAxisAngle(X, cam * q), IB = vt.copy(S.IB).setZ(S.IB.z + rz).clone(), rel = S.OB.clone().sub(S.LB);
    const at = (d, o) => { qx.setFromAxisAngle(S.k, d); return o.copy(rel).applyQuaternion(qx).applyQuaternion(qc).add(LBn); }, f = (d) => at(d, vu).distanceTo(IB) - S.len; let lo = -0.85, hi = 0.85, fl = f(lo); const up = f(hi) > fl; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, v = f(m); if ((v < 0) === up) lo = m; else hi = m; } const de = (lo + hi) / 2; S.del = de; S.ob = at(de, vec());
    const qs = S.qs = qc.clone().multiply(qx.setFromAxisAngle(S.k, de)); S.LBn = LBn; for (const p of S.parts) { p.n.off.copy(p.n.at).sub(S.LB).applyQuaternion(qs).add(LBn).sub(p.n.at); p.n.obj.quaternion.copy(qs).multiply(p.q0); this.put(p.n); }
    // càng A, lò xo (hệ riêng của cụm treo, bên trái đã soi gương sẵn nên chỉ tính một phía)
    this.swing(S.up, X, beU, vu.set(0, PU[0], PU[1])); this.swing(S.low, X, -al, vu.set(0, PL[0], PL[1])); this.swing(S.link, X, -al, vu.set(0, PL[0], PL[1]));
    const n = S.coil; if (n) { const ti = -10.97 * D, sb = [336 - PL[0], 590 - PL[1]], b = [PL[0] + sb[0] * cos(al) + sb[1] * sin(al), PL[1] - sb[0] * sin(al) + sb[1] * cos(al)], T = [336 + 455 * cos(ti), 590 + 455 * sin(ti)], len = hypot(T[0] - b[0], T[1] - b[1]), dl = len - 455; n.off.set(0, b[0] - 336, b[1] - 590); n.obj.quaternion.setFromAxisAngle(X, atan2(T[1] - b[1], T[0] - b[0])); this.put(n); for (const k of S.topk) { k.off.y = dl; this.put(k); } if (S.spr) { const sc = (246 + dl) / 246; S.spr.obj.scale.y = sc; S.spr.off.y = 184 * (1 - sc); this.put(S.spr); } }
  }
  /** bánh trước và khớp láp ngoài vừa lái vừa lăn */
  hubsSpin(K) {
    for (const w of this.wheels) { const st = this.side.find((S) => S.parts.some((p) => p.n === w.n)); qx.setFromAxisAngle(Z, K[w.key] * w.k); if (st) w.n.obj.quaternion.copy(st.qs).multiply(w.q0).multiply(qx); else w.n.obj.quaternion.copy(w.q0).multiply(qx); w.n.obj.updateMatrix(); }
    for (const S of this.side) {
      if (!S.cv || !S.qs) continue; const { out, shaft, b1, b2, cl, clip, in: inn } = S.cvn, qp = S.cv.qp ??= S.cv.obj.quaternion.clone(), qi = qy.copy(qp).invert().clone(), a = K['w' + S.t.toLowerCase() + 'F'], sp = new THREE.Quaternion().setFromAxisAngle(X, S.q * a); // trục X riêng của láp luôn hướng ra ngoài
      const cO = vec(1350, 390, 690.8 * S.q).sub(S.LB).applyQuaternion(S.qs).add(S.LBn).sub(vec(1350, 390, 0)).applyQuaternion(qi), cI = vec(292, 0, 0), d = cO.clone().sub(cI).normalize(), qd = new THREE.Quaternion().setFromUnitVectors(X, d), qk = qi.clone().multiply(S.qs).multiply(qp);
      const set = (n, q, pv, to) => { if (!n) return; n.obj.quaternion.copy(q).multiply(sp); n.off.copy(pv).negate().applyQuaternion(q).add(to); this.put(n); };
      if (inn) { inn.obj.quaternion.copy(sp); inn.obj.updateMatrix(); } const I = new THREE.Quaternion(), pO = vec(690.8, 0, 0); set(shaft, qd, cI, cI); set(clip, qd, cI, cI); set(b1, I.clone().slerp(qd, 0.5), cI, cI); set(out, qk, pO, cO); set(b2, qd.clone().slerp(qk, 0.5), pO, cO); set(cl, qd, cI, cI);
    }
  }
  // ───────── gạt mưa: tay quay – thanh kéo – tay lắc ─────────
  wipers() {
    const w = this.wip, s = this.s; if (!w || this.wp0 === s.wph) return; this.wp0 = s.wph; const { W } = w, th = -PI / 2 + s.wph, cy = W.uc + W.r * cos(th), cz = W.zc + W.r * sin(th); // chốt tay quay (y, z)
    qx.setFromAxisAngle(X, -(th + PI / 2)); w.cr.obj.quaternion.copy(qx); w.cr.obj.updateMatrix();
    [W.zL, W.zR].forEach((zp, i) => { // giao của hai đường tròn: tâm chốt quay bán kính len, tâm trục gạt bán kính L
      const dy = cy, dz = cz - zp, dd = hypot(dy, dz), aa = (W.L * W.L - W.len * W.len + dd * dd) / (2 * dd), hh = sqrt(max(0, W.L * W.L - aa * aa)); let y = (dy * aa + dz * hh) / dd, z = (dz * aa - dy * hh) / dd; if (y > (dy * aa - dz * hh) / dd) { y = (dy * aa - dz * hh) / dd; z = (dz * aa + dy * hh) / dd; }
      const psi = atan2(z, -y), le = w.le[i], li = w.li[i], sh = w.sh[i]; le.obj.quaternion.setFromAxisAngle(X, -psi); le.obj.updateMatrix(); if (sh) { sh.obj.quaternion.copy(le.obj.quaternion); sh.obj.updateMatrix(); }
      li.off.set(0, cy - li.at.y, cz - li.at.z); li.obj.quaternion.setFromAxisAngle(X, atan2(-(y - cy), zp + z - cz)); this.put(li); qx.setFromAxisAngle(X, -(psi + W.park * D)); const A = w.arm[i]; A.n.obj.quaternion.copy(A.q0).multiply(qx); A.n.obj.updateMatrix();
    });
  }
  /** đặt ngay về trạng thái đích, không chờ chuyển động */
  snap() { const s = this.s; for (const k of ['steer', 'brake', 'bump', 'hand']) s[k] = s[k + 'T']; this.apply(); }
  reset() { const s = this.s; this.halt = true; s.on = false; s.gearT = 0; s.steerT = 0; s.brakeT = 0; s.bumpT = 0; s.handT = 0; s.wipe = false; s.low = s.four = false; s.rpmT = 850; for (const k in s.openT) s.openT[k] = 0; for (const k in s.lamps) s.lamps[k] = 0; }
}
