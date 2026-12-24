// CHUỘT, NGÓN TAY, BÀN PHÍM: xoay, kéo, phóng to về phía con trỏ, bấm chọn
import * as THREE from 'three';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** lúc ngón tay thật sự chạm (máy đang bận vẽ thì sự kiện tới trễ hơn nhiều) */
const when = (e) => { const n = performance.now(), t = e.timeStamp; return t <= n && n - t < 3000 ? t : n; };

export class Controls {
  /** cb: { tap(x,y,lúc chạm), dbl(x,y,lúc chạm), hover(x,y), leave(), start(), key(e) } */
  constructor(el, stage, cb) {
    this.el = el; this.s = stage; this.cb = cb; this.p = new Map(); this.center = new THREE.Vector3(); this.r = 1; this.moved = false;
    el.addEventListener('pointerdown', (e) => this.down(e)); el.addEventListener('pointermove', (e) => this.move(e)); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => this.up(e, k));
    el.addEventListener('pointerleave', () => { if (!this.p.size) cb.leave(); }); el.addEventListener('contextmenu', (e) => e.preventDefault()); el.addEventListener('wheel', (e) => this.wheel(e), { passive: false });
    el.addEventListener('dblclick', (e) => cb.dbl(e.offsetX, e.offsetY, when(e))); el.addEventListener('keydown', (e) => this.key(e));
  }
  /** vùng được phép xem: tâm và bán kính của bộ phận đang chọn */
  region(c, r) { this.center.copy(c); this.r = r; }
  soft() { this.s.smooth = 0.085; this.s.dirty = Math.max(this.s.dirty, 2); }
  orbit(dx, dy) { const t = this.s.to; t.yaw += dx; t.pitch = clamp(t.pitch + dy, -1.5, 1.5); this.soft(); }
  axes() { const c = this.s.cam, R = new THREE.Vector3(Math.sin(c.yaw), 0, -Math.cos(c.yaw)), F = new THREE.Vector3(-Math.cos(c.pitch) * Math.cos(c.yaw), -Math.sin(c.pitch), -Math.cos(c.pitch) * Math.sin(c.yaw)); return { R, U: R.clone().cross(F) }; }
  unit() { return 2 * this.s.to.dist * Math.tan(this.s.camera.fov * Math.PI / 360) / this.s.h; }
  pan(dx, dy) { const { R, U } = this.axes(), k = this.unit(), t = this.s.to.t; t.addScaledVector(R, -dx * k).addScaledVector(U, dy * k); this.hold(); this.soft(); }
  hold() { const t = this.s.to.t, d = t.distanceTo(this.center), m = this.r * 1.15; if (d > m) t.sub(this.center).multiplyScalar(m / d).add(this.center); }
  /** phóng to: giữ nguyên điểm nằm dưới con trỏ */
  zoom(f, x, y) {
    const s = this.s, d0 = s.to.dist, d1 = clamp(d0 * f, Math.max(0.02, this.r * 0.22), Math.max(1, this.r * 12)); if (d1 === d0) return;
    if (x !== undefined) { const i = s.inset, k = this.unit(), { R, U } = this.axes(), cx = x - (i.l + (s.w - i.l - i.r) / 2), cy = y - (i.t + (s.h - i.t - i.b) / 2), q = 1 - d1 / d0; s.to.t.addScaledVector(R, cx * k * q).addScaledVector(U, -cy * k * q); this.hold(); }
    s.to.dist = d1; this.soft();
  }
  at(e) { const b = this.el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  down(e) {
    const q = this.at(e); this.el.setPointerCapture(e.pointerId); this.p.set(e.pointerId, { ...q, x0: q.x, y0: q.y, b: e.button, pan: e.button > 0 || e.shiftKey }); if (this.p.size === 1) { this.moved = false; this.t0 = when(e); this.h0 = performance.now(); } else this.moved = true;
    this.cb.start(); this.el.focus({ preventScroll: true });
  }
  move(e) {
    const q = this.at(e), p = this.p.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') this.cb.hover(q.x, q.y); return; }
    const dx = q.x - p.x, dy = q.y - p.y; if (!this.moved && Math.hypot(q.x - p.x0, q.y - p.y0) > (e.pointerType === 'mouse' ? 4 : 9)) { this.moved = true; this.el.classList.add('drag'); this.cb.leave(); } if (!this.moved) return;
    if (this.p.size >= 2) { const o = [...this.p.entries()].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(q.x - o.x, q.y - o.y); p.x = q.x; p.y = q.y; if (a > 8 && b > 8) this.zoom(a / b, (q.x + o.x) / 2, (q.y + o.y) / 2); this.pan(dx / 2, dy / 2); return; }
    p.x = q.x; p.y = q.y; if (p.pan) this.pan(dx, dy); else this.orbit(dx * 0.0062, dy * 0.0052);
  }
  up(e, kind) { const p = this.p.get(e.pointerId); this.p.delete(e.pointerId); this.el.classList.remove('drag'); if (p && !this.p.size && !this.moved && kind === 'pointerup' && p.b === 0 && Math.min(when(e) - this.t0, performance.now() - this.h0) < 900) this.cb.tap(p.x0, p.y0, this.t0); }
  wheel(e) { e.preventDefault(); const q = this.at(e), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1) * (e.ctrlKey ? 5 : 1); this.zoom(Math.exp(clamp(d, -240, 240) * 0.0016), q.x, q.y); this.cb.start(true); }
  key(e) {
    const k = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (k) { this.orbit(k[0], k[1]); this.s.smooth = 0.2; e.preventDefault(); return; }
    if (e.key === '+' || e.key === '=') this.zoom(0.8); else if (e.key === '-' || e.key === '_') this.zoom(1.25);
  }
}
