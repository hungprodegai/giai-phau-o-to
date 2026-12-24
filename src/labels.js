// NHÃN TÊN: xếp hai cột hai bên, kẻ đường chỉ vào đúng chỗ nhìn thấy được của bộ phận
import * as THREE from 'three';
const v = new THREE.Vector3(), NS = 'http://www.w3.org/2000/svg';
/** giữ liền các từ có gạch nối (ca-pô, xi-lanh) để không bị ngắt đôi ở cuối dòng; nhận và trả về HTML */
export const glue = (h) => h.replace(/\(?\p{L}+(?:-\p{L}+)+\)?/gu, '<span class="nb">$&</span>');

export class Labels {
  constructor(box, api) { this.box = box; this.api = api; this.svg = document.createElementNS(NS, 'svg'); this.svg.setAttribute('aria-hidden', 'true'); box.append(this.svg); this.on = false; this.t = 0; this.done = false; this.items = [];
    box.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b) api.hover(b.n); }); box.addEventListener('pointerout', (e) => { if (e.target.closest('button')) api.hover(null); }); box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) api.go(b.n); }); }
  reset() { this.key = null; }
  /** key: tả chỗ máy quay sắp tới và cách xem, đổi là phải xếp lại (rỗng: hình còn đang dịch chuyển); near: máy quay đã gần tới nơi */
  update(dt, key, near) {
    if (!this.on || !key || key !== this.key) { if (!this.off) { this.off = true; this.box.classList.add('off'); } this.key = this.on && key; this.done = false; this.job = null; this.t = 0; return; }
    if (!this.done) { this.t += dt; if (this.t < 0.08) return; this.job ??= this.layout(this.api.stage.goal()); const t0 = performance.now(), most = near ? 18 : 9; let r; do r = this.job.next(); while (!r.done && performance.now() - t0 < most); if (!r.done) return; this.job = null; this.done = true; } // dò chỗ nhìn thấy được cần nhiều lần thử, chia ra nhiều khung hình cho khỏi khựng
    if (near && this.off) { this.off = false; this.box.classList.remove('off'); }
  }
  hot(n) { for (const i of this.items) { const h = !!n && i.set.has(n); for (const e of [i.b, i.l, i.c]) e.classList.toggle('hot', h); } }
  *layout(cam) {
    const { stage, model, pick } = this.api, f = model.focus, { w, h, inset: q } = stage, x0 = q.l0 ?? q.l, x1 = w - (q.r0 ?? q.r), apart = (f.virtual || f.root ? model.root : f).openT > 0.02, stack = this.stack, T0 = q.t - (stack ? 66 : 0) + 16, B0 = h - q.b + (stack ? 66 : 0) - 16, cap = Math.min(apart ? 15 : 11, Math.max(2, Math.floor((h - q.t - q.b) / (x1 - x0 > 620 ? 35 : 44)))), by = new Map(); let ya = 1e9, yb = -1e9;
    const box = new THREE.Box3(), b2 = new THREE.Box3(), pr = (p) => { v.copy(p).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    for (const k of f.kids) {
      const ps = model.parts(k).filter((n) => n.look === 'base' && n.mesh.visible); if (!ps.length) continue; box.makeEmpty(); let big = ps[0], bs = 0; for (const n of ps) { b2.copy(n.geo.boundingBox).applyMatrix4(n.mesh.matrixWorld); box.union(b2); const s = b2.max.distanceTo(b2.min); if (s > bs) { bs = s; big = n; } }
      if (stack) for (let i = 0; i < 8; i++) { const y = pr(v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).clone())[1]; ya = Math.min(ya, y); yb = Math.max(yb, y); }
      const c = box.getCenter(new THREE.Vector3()), s = box.max.distanceTo(box.min), p = pr(c), g = by.get(k.vi); if (g) { g.set.add(k); if (s > g.s * 1.02) Object.assign(g, { k, s, p, big }); } else by.set(k.vi, { k, s, p, big, set: new Set([k]) });
    }
    let L = [...by.values()].filter((o) => o.p[0] > x0 && o.p[0] < x1 && o.p[1] > 0 && o.p[1] < h).sort((a, b) => b.s - a.s).slice(0, apart ? cap * 2 : cap * 3 + 24), found = 0;
    for (const o of L) { if (!apart && found >= cap * 2) break; // điểm chỉ: một đỉnh gần tâm và không bị che
      const m = o.big.mesh, P = o.big.geo.attributes.position, N = P.count, st = Math.max(1, Math.floor(N / 60)), C = []; for (let i = (st >> 1); i < N; i += st) { const a = pr(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).clone()); C.push([Math.hypot(a[0] - o.p[0], a[1] - o.p[1]), a]); } C.sort((a, b) => a[0] - b[0]); o.a = C[0][1];
      for (const [, a] of [[0, o.p], ...C.slice(0, 4), ...C.slice(8, 40).filter((_, i) => i % 8 === 0)]) { yield; const r = pick(a[0], a[1], cam); if (r && model.childOf(r.n) && o.set.has(model.childOf(r.n))) { o.a = a; o.ok = true; found++; break; } }
    }
    this.svg.replaceChildren(); for (const i of this.items) i.b.remove(); this.items = []; const na = stack ? Math.max(0, Math.floor((ya - T0) / 33)) : 0, nb = stack ? Math.max(0, Math.floor((B0 - yb) / 33)) : 0; if (!apart || stack) L = L.filter((o) => o.ok); this.box.classList.toggle('stack', na + nb > 1);
    const halves = (l, m, T, B) => { l.sort((a, b) => a.a[0] - b.a[0]); const nl = Math.min(m, Math.max(l.length - m, l.filter((o) => o.a[0] < (x0 + x1) / 2).length)); return [[l.slice(0, nl), true, T, B], [l.slice(nl), false, T, B]]; }; let cols;
    if (na + nb > 1) { L = L.slice(0, Math.min(16, 2 * (na + nb))).sort((a, b) => a.a[1] - b.a[1]); const k = Math.min(2 * na, Math.max(L.length - 2 * nb, Math.round(L.length * na / (na + nb)))); cols = [...halves(L.slice(0, k), na, T0, ya - 4), ...halves(L.slice(k), nb, yb + 4, B0)]; } else cols = halves(L.slice(0, cap * 2), cap, T0, B0);
    for (const [col, left, T, B] of cols) {
      col.sort((a, b) => a.a[1] - b.a[1]);
      for (const o of col) { const b = o.b = document.createElement('button'); b.n = o.k; b.className = left ? 'l' : 'r'; b.innerHTML = glue(o.k.vi.replace(/&/g, '&amp;')).replace(/ (\d+)$/, '\u00a0$1') + (o.set.size > 1 ? '\u00a0×' + o.set.size : ''); b.style[left ? 'left' : 'right'] = (left ? x0 + 10 : w - x1 + 10) + 'px'; this.box.append(b); }
      for (const o of col) { o.hh = o.b.offsetHeight + 5; o.ww = o.b.offsetWidth; } const place = () => { let y = T; for (const o of col) { o.y = Math.max(o.a[1], y + o.hh / 2); y = o.y + o.hh / 2; } y = B; for (let i = col.length - 1; i >= 0; i--) { const o = col[i]; o.y = Math.min(o.y, y - o.hh / 2); y = o.y - o.hh / 2; } }; place();
      const side = (p, q2, r) => (q2[0] - p[0]) * (r[1] - p[1]) - (q2[1] - p[1]) * (r[0] - p[0]), xe = (o) => (left ? x0 + 12 + o.ww : x1 - 12 - o.ww); // hai đường chỉ cắt nhau thì đổi chỗ hai nhãn
      for (let pass = 0, sw = true; sw && pass < 24; pass++) { sw = false; for (let i = 0; i < col.length - 1; i++) { const a = col[i], b = col[i + 1], A = [xe(a), a.y], C = [xe(b), b.y]; if (side(A, a.a, C) * side(A, a.a, b.a) < 0 && side(C, b.a, A) * side(C, b.a, a.a) < 0) { col[i] = b; col[i + 1] = a; const t = a.y; a.y = b.y; b.y = t; sw = true; } } if (sw) { let y = T; for (const o of col) { o.y = Math.max(o.y, y + o.hh / 2); y = o.y + o.hh / 2; } y = B; for (let i = col.length - 1; i >= 0; i--) { const o = col[i]; o.y = Math.min(o.y, y - o.hh / 2); y = o.y - o.hh / 2; } } }
      for (const o of col) { o.b.style.top = o.y + 'px'; const xs = left ? x0 + 12 + o.ww : x1 - 12 - o.ww, l = o.l = document.createElementNS(NS, 'line'), c = o.c = document.createElementNS(NS, 'circle'); for (const [k, val] of Object.entries({ x1: xs, y1: o.y, x2: o.a[0], y2: o.a[1] })) l.setAttribute(k, val.toFixed(1)); c.setAttribute('cx', o.a[0].toFixed(1)); c.setAttribute('cy', o.a[1].toFixed(1)); c.setAttribute('r', 2.4); this.svg.append(l, c); this.items.push(o); }
    }
  }
}
