import './style.css';
import * as THREE from 'three';
import { Stage } from './stage.js';
import { loadCar } from './data.js';
import { Model } from './model.js';
import { Motion } from './motion.js';
import { SYSTEMS } from './systems.js';
import { TOURS } from './tours.js';
import { cutOf } from './cuts.js';
import { Controls } from './controls.js';
import { Labels } from './labels.js';
import { Thumbs } from './thumbs.js';
import { Gas } from './gas.js';
import { Lights } from './lights.js';
import { Cap } from './cap.js';
import { Sound } from './sound.js';
import { createUI, PAINTS } from './ui.js';
import { lampOn, tint, U } from './materials.js';

const $ = (s) => document.querySelector(s), html = document.documentElement, cv = $('#c'), V3 = THREE.Vector3, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = { get(k) { try { return localStorage.getItem('xe.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('xe.' + k, v); } catch { /* không lưu được cũng không sao */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), night = matchMedia('(prefers-color-scheme: dark)'), tall = matchMedia('(max-width: 900px) and (min-height: 501px)'), small = matchMedia('(max-width: 900px), (max-width: 1000px) and (max-height: 500px)'); // tall: bảng giải thích là tấm trượt ở đáy, small: màn hình điện thoại

async function start() {
  // phần vẽ 3D bị ngắt mà 5 giây không tự nối lại thì tải lại trang, mỗi phút nhiều nhất một lần
  let gap = 0; cv.addEventListener('webglcontextrestored', () => clearInterval(gap)); cv.addEventListener('webglcontextlost', () => { let s = 0; clearInterval(gap); gap = setInterval(() => { if (document.hidden || ++s < 5) return; clearInterval(gap); if (Date.now() - (+store.get('lai') || 0) > 6e4) { store.set('lai', Date.now()); location.reload(); } }, 1000); });
  const stage = new Stage(cv), data = await loadCar((p, chu) => { $('#pct').style.transform = `scaleX(${p})`; if (chu) $('#say').textContent = chu; });
  const model = new Model(data, SYSTEMS), { root } = model, motion = new Motion(model), gas = new Gas(model, motion), lights = new Lights(model, stage), ray = new THREE.Raycaster(); stage.scene.add(root.obj); stage.extra = [...gas.list, ...lights.list]; stage.cap = new Cap(stage, model);

  // ───────── khung hình vừa khít một bộ phận ─────────
  const viewOf = (n) => { if (n.root) return [-0.66, 0.2]; for (let q = n; q && !q.root; q = q.parent) if (q.d.view) return q.d.view; return [-0.7, 0.25]; };
  /** đang cắt đôi thì chỉ tính nửa còn lại */
  const kept = (cs) => { const p = U.uSec.value, k = p.x ? 'x' : p.y ? 'y' : 'z', s = p[k], out = []; for (let i = 0; i < cs.length; i += 8) { const b = cs.slice(i, i + 8); if (b.every((c) => c[k] * s > p.w)) continue; for (const c of b) { if (c[k] * s > p.w) c[k] = p.w * s; out.push(c); } } return out.length ? out : cs; };
  function frame(n, { yaw = viewOf(n)[0], pitch = viewOf(n)[1], pad = 1.06, now = false, whole = false, cam } = {}) {
    const all = model.corners(n, now), cs = U.uSecOn.value > 0.5 && !cam && !whole ? kept(all) : all, dir = new V3(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw)), back = dir.clone().negate(), R = new V3().crossVectors(back, new V3(0, 1, 0)).normalize(), Up = new V3().crossVectors(R, back), mm = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    const P3 = cs.map((c) => { const p = [c.dot(R), c.dot(Up), c.dot(dir)]; for (let i = 0; i < 3; i++) { mm[i * 2] = Math.min(mm[i * 2], p[i]); mm[i * 2 + 1] = Math.max(mm[i * 2 + 1], p[i]); } return p; }), c = [0, 1, 2].map((i) => (mm[i * 2] + mm[i * 2 + 1]) / 2), i = stage.inset;
    const th = Math.tan((cam ?? stage.camera).fov * Math.PI / 360), tw = cam ? th * cam.aspect : th * (stage.w - i.l - i.r) / stage.h, tv = cam ? th : th * (stage.h - i.t - i.b) / stage.h; let d = 0; for (const p of P3) d = Math.max(d, Math.abs(p[0] - c[0]) / tw + p[2] - c[2], Math.abs(p[1] - c[1]) / tv + p[2] - c[2]);
    return { t: new V3().addScaledVector(R, c[0]).addScaledVector(Up, c[1]).addScaledVector(dir, c[2]), yaw, pitch, dist: d * pad, r: Math.max(0.004, Math.hypot(mm[1] - mm[0], mm[3] - mm[2], mm[5] - mm[4]) / 2) };
  }
  const bounds = (n) => new THREE.Box3().setFromPoints(model.corners(n));

  // ───────── trạng thái chung ─────────
  const memo = new Map(), sound = new Sound(); let shade = null, tapLock = 0, busy = 0;
  const app = {
    model, motion, stage, sound, root, trail: [root], f: root, lens: {}, st: null, can: {}, tour: null, wave: null, dark: false, names: (store.get('names') ?? (small.matches ? '0' : '1')) !== '0', rootNames: false, thumbs: null,
    v3: () => new V3(), node: (id) => (!id || id === 'xe' ? root : id.startsWith('sys-') ? model.sys.get(id.slice(4)) : model.byId.get(id)),
    physical(n) { if (n.root) return [root]; if (n.virtual) return [root, n]; const t = [n]; for (let q = n.parent; q && !q.root; q = q.parent) t.unshift(q); const s = model.sys.get(t[0].sys); if (s && s.kids.length > 1) t.unshift(s); return [root, ...t]; },
    extent: (n) => bounds(n).getSize(new V3()).multiplyScalar(1000).toArray(),
    wake() { stage.dirty = Math.max(stage.dirty, 2); },
    /** bảng đang trượt vào / ra: bỏ qua cú chạm kế tiếp lên xe, để chạm liền hai cái vào tay nắm không nhảy nhầm sang bộ phận khác */
    hold() { tapLock = Math.max(tapLock, performance.now() + 450); },

    /** đi tới một bộ phận */
    go(n, o = {}) {
      if (!n) return; if (n.kids.length === 1 && (n.virtual || n.kids[0].kids.length)) n = n.kids[0]; if (this.tour && !o.tour) this.endTour(false); this.lens = { zoom: o.zoom, aim: o.aim };
      const old = this.f, at = this.trail.indexOf(n); this.trail = o.trail ?? (at >= 0 ? this.trail.slice(0, at + 1) : !old.root && old.kids.includes(n) ? [...this.trail, n] : this.physical(n)); this.f = n;
      if (!memo.has(n.id)) memo.set(n.id, { mode: n.root || n.virtual || !n.kids.length ? 'solid' : 'open', open: 1, cut: { axis: null, t: null, side: 0 } }); this.st = memo.get(n.id); if (o.mode) this.st.mode = o.mode;
      const deep = !n.virtual && !n.root, anc = new Set(); if (deep) for (let q = n.parent; q; q = q.parent) anc.add(q); for (const k of [root, ...model.nodes]) if (!anc.has(k) && k !== n) k.openT = 0;
      this.can = { solid: true, cut: true, xray: n.root || n.virtual ? true : model.nodes.some((k) => k.d.x && k !== n && model.under(k, n)), open: n.kids.length > 1 }; if (!this.can[this.st.mode]) this.st.mode = 'solid';
      model.focus = n; if (!o.keep) ui.shut(); tapLock = performance.now() + 380; motionHint(); this.hover(null); ui.tip(null); if (!o.first) ui.hint(false);
      const own = n.d.view || n.virtual || n.root || !old.kids.includes(n), v = viewOf(n); this.apply({ yaw: o.yaw ?? (own ? v[0] : undefined), pitch: o.pitch ?? (own ? v[1] : undefined), first: o.first }); ui.all();
      if (o.hash !== false) { const h = n.root ? '' : '#' + n.id.replace(/\//g, '--'); if (location.hash !== h) { try { history.pushState(null, '', h || location.pathname + location.search); } catch { /* khung nhúng có thể chặn */ } } }
    },
    up() { if (this.trail.length > 1) this.go(this.trail.at(-2), { trail: this.trail.slice(0, -1) }); },
    /** áp dụng cách xem hiện tại rồi đưa camera tới */
    apply({ yaw, pitch, first, stay } = {}) {
      const { f, st } = this, { zoom = 1, aim } = this.lens, own = f.virtual ? root : f; own.openT = st.mode === 'open' ? st.open : 0; model.xray = st.mode === 'xray'; model.apart = st.mode === 'open'; if (calm.matches || first) for (const n of [root, ...model.nodes]) if (n.open !== n.openT) { n.open = n.openT; n.moved = true; }
      if (st.mode === 'cut') this.aimCut(yaw ?? stage.to.yaw);
      U.uSecOn.value = st.mode === 'cut' ? 1 : 0; if (st.mode === 'cut') this.plane(); model.refresh(!first && !calm.matches); this.layout(true); if (stay) { this.wake(); return; }
      const k = own.openT; if (st.mode === 'open') own.openT = 1; const at = { yaw: yaw ?? stage.to.yaw, pitch: pitch ?? clamp(stage.to.pitch, -0.25, 0.75) }, v = frame(f, at); if (aim) { const a = frame(aim, at); v.t = a.t; v.dist = a.dist; } own.openT = k;
      stage.fly({ ...v, dist: v.dist * zoom }, calm.matches ? 0.001 : 0.36); if (first || calm.matches) stage.jump(); stage.radius = v.r; ctl.region(v.t, v.r); const w = st.mode === 'cut' ? frame(f, { ...at, whole: true }) : v, now = first || !shade || w.r > shade.r; shade = { t: w.t, r: w.r, at: now ? 0 : performance.now() + 480 }; if (now) stage.shadow(w.t, w.r); labels.reset(); this.wake();
    },
    /** chọn nhát cắt: mặt cắt đi qua chi tiết chính của cụm, và bỏ đi phần nhỏ hơn hoặc phần đang che trước mắt */
    aimCut(y) {
      const c = this.st.cut, { f } = this, b = bounds(f), s = b.getSize(new V3()), [axis, id] = cutOf(f.id); c.axis ??= axis ?? (s.z < s.x * 0.62 && s.z < s.y * 0.62 ? 'x' : 'z');
      const k = c.axis, m = id && (this.node(f.id + '/' + id) ?? this.node(id)), q = m && bounds(m), u = q ? clamp(((q.min[k] + q.max[k]) / 2 - b.min[k]) / s[k], 0.02, 0.98) : 0.5;
      if (!c.side) c.side = c.t === null && u < 0.36 ? -1 : c.t === null && u > 0.64 ? 1 : k === 'x' ? (Math.cos(y) >= 0 ? 1 : -1) : k === 'z' ? (Math.sin(y) >= 0 ? 1 : -1) : 1;
      c.t ??= c.side > 0 ? 1 - u : u;
    },
    setMode(m) {
      if (!this.can[m]) return; const st = this.st, was = st.mode; if (was === m) { if (m === 'open') { st.open = 1; } } st.mode = m; this.lens = {}; let yaw, pitch; ui.hint(false);
      if (m === 'open' && st.open < 0.05) st.open = 1; if (m === 'cut') { const c = st.cut, y = stage.to.yaw; this.apply({ stay: true }); [yaw, pitch] = this.face(c, y); } this.apply({ yaw, pitch }); ui.dock();
    },
    /** xoay camera để nhìn thẳng vào mặt cắt */
    face(c, y) { if (c.axis === 'y') return [y, c.side > 0 ? 0.85 : -0.7]; const n = c.axis === 'x' ? (c.side > 0 ? 0 : Math.PI) : c.side * Math.PI / 2, d = Math.atan2(Math.sin(y - n), Math.cos(y - n)), lim = 0.55; return [n + clamp(d, -lim, lim), clamp(stage.to.pitch, 0.02, 0.3)]; },
    setOpen(v) { this.st.open = v; (this.f.virtual ? root : this.f).openT = v; labels.reset(); this.wake(); },
    setCut({ axis, t }) { const c = this.st.cut; if (t !== undefined) { c.t = t; this.plane(); if (shade) shade.at = performance.now() + 250; this.wake(); return; } if (axis) { c.axis = axis; c.side = 0; c.t = null; this.apply({ stay: true }); } this.plane(); const [yaw, pitch] = this.face(c, stage.to.yaw); this.apply({ yaw, pitch }); ui.dock(); },
    /** đặt mặt phẳng cắt; nhích đi một phần trăm milimét để không trùng khít với mặt phẳng nào của chi tiết */
    plane() { const c = this.st.cut, b = bounds(this.f), k = c.axis, e = (b.max[k] - b.min[k]) * 0.002, L = b.max[k] - b.min[k] + 2 * e, p = c.side > 0 ? b.max[k] + e - L * c.t : b.min[k] - e + L * c.t; U.uSec.value.set(k === 'x' ? c.side : 0, k === 'y' ? c.side : 0, k === 'z' ? c.side : 0, p * c.side - 1.37e-5); labels.reset(); },
    home() { this.lens = {}; const v = viewOf(this.f); let [yaw, pitch] = v; if (this.st.mode === 'cut') [yaw, pitch] = this.face(this.st.cut, yaw); this.apply({ yaw, pitch }); },
    labelsOn() { return this.f.root && this.st.mode === 'solid' ? this.rootNames : this.names; },
    toggleLabels() { const v = !this.labelsOn(), home = this.f.root && this.st.mode === 'solid', one = small.matches; if (home || one) this.rootNames = v; if (!home || one) { this.names = v; store.set('names', v ? '1' : '0'); } /* điện thoại: một công tắc chung cho mọi cách xem */ ui.dock(); this.apply({ stay: true }); this.refit(); },

    // ── nổ máy và lái ──
    run(on) { const s = motion.s; s.on = on; if (on) s.rpmT = Math.max(850, s.rpmT); if (!on && s.gearT) s.gearT = 0; ui.dock(); ui.controls(); this.wake(); },
    /** thôi cho một thứ tự lặp qua lại, những thứ khác vẫn chạy tiếp */
    free(k) { if (!this.wave?.[k]) return; const r = { ...this.wave }; delete r[k]; this.wave = Object.keys(r).length ? r : null; },
    /** thứ vừa bật nằm khuất phía bên kia thì xoay xe lại: 1 là nhìn đầu xe, -1 là nhìn đuôi xe */
    turn(d) { if (!d || !this.f.root || this.st.mode === 'cut' || Math.cos(stage.to.yaw) * d > 0.3) return; this.apply({ yaw: d > 0 ? -0.66 : -2.5, pitch: 0.2 }); },
    car(k, v) {
      const s = motion.s, L = s.lamps; ui.hint(false);
      if (k === 'gear') { s.gearT = v; if (v && !s.on) this.run(true); if (v && s.handT) s.handT = 0; }
      else if (k === 'drive') { s.low = v === '4L'; s.four = v !== '2H'; }
      else if (k === 'steer') { this.free(k); s.steerT = v; }
      else if (k === 'brake' || k === 'hand') { this.free(k); s[k + 'T'] = s[k + 'T'] ? 0 : 1; if (k === 'brake' && s.brakeT) this.turn(-1); }
      else if (k === 'bump') { if (this.wave?.bump) { this.free(k); s.bumpT = 0; } else this.wave = { ...this.wave, bump: [42, 1.5] }; }
      else if (k in s.openT) { s.openT[k] = s.openT[k] ? 0 : 1; this.show(motion.hinges.map((h) => h.k === k && h.n).concat(k === 'win' ? motion.wins : [])); if (s.openT[k]) this.turn({ hood: 1, gate: -1 }[k]); if (k !== 'win') this.refit(); }
      else if (k === 'wipe') { s.wipe = !s.wipe; this.show([this.node('wiper')]); if (s.wipe) this.turn(1); }
      else if (k === 'sound') { sound.toggle(!sound.on); if (sound.on && !s.on) this.run(true); }
      else if (k in L) { L[k] = L[k] ? 0 : 1; if (k === 'head' || k === 'fog') L.pos = L.head || L.fog ? 1 : 0; this.show(model.nodes.filter((n) => n.d.lamp && (n.d.lamp === k || (k === 'haz' && n.d.lamp.startsWith('sig'))))); if (L[k]) this.turn({ head: 1, fog: 1, bar: 1 }[k]); }
      ui.controls(); this.wake();
    },
    /** thứ vừa điều khiển nằm ngoài khung đang xem thì lùi ra toàn xe */
    show(ns) { ns = ns.filter(Boolean); if (ns.length && !ns.some((n) => model.under(n, this.f) || model.under(this.f, n))) this.go(root, { mode: 'solid', keep: true }); else if (this.f.root && this.st.mode === 'open') this.setMode('solid'); },
    park() { motion.reset(); this.wave = null; ui.dock(); ui.controls(); this.wake(); },

    // ── dẫn đường ──
    startTour(id) { this.tour = { t: TOURS.find((t) => t.id === id), i: 0 }; this.step(0); },
    step(d) {
      const T = this.tour; if (!T) return; T.i += d; if (T.i >= T.t.steps.length) { this.endTour(); return; } T.i = Math.max(0, T.i); const s = T.t.steps[T.i], c = s.car ?? {}, m = motion.s; motion.reset(); this.wave = s.wave ?? null; m.on = !!c.on; m.rpmT = c.rpm ?? 850; m.gearT = c.gear ?? 0; m.four = !!c.four; m.low = !!c.low; m.steerT = c.steer ?? 0; Object.assign(m.lamps, c.lamps); Object.assign(m.openT, c.open); motion.snap();
      const n = this.node(s.go), v = { yaw: s.view?.[0], pitch: s.view?.[1], zoom: s.zoom, aim: s.aim && this.node(s.aim) }; memo.delete(n.id); this.go(n, { tour: true, mode: s.mode, ...v }); if (s.open) this.setOpen(s.open);
      if (s.cut) { Object.assign(this.st.cut, { axis: s.cut[0], side: 0, t: s.cut[1] || 0.5 }); this.apply(v); ui.dock(); } if (s.hi) setTimeout(() => { if (this.tour === T && T.t.steps[T.i] === s) this.hover(this.node(s.hi), 'tour'); }, 900);
    },
    endTour(back = true) { this.tour = null; this.wave = null; motion.reset(); if (back) this.go(root); },

    // ── tô sáng ──
    hover(n, from) {
      let k = n; if (n && !n.virtual && !model.under(n, this.f)) k = null; if (n?.virtual && !this.f.root) k = null; if (k === this.f || k?.root) k = null; if (from !== 'tour' && this.tour && !n) k = this.tour.t.steps[this.tour.i].hi ? this.node(this.tour.t.steps[this.tour.i].hi) : null;
      if (model.setHover(k)) { this.wake(); labels.hot(k); ui.mark(k); }
    },
    setPaint(c) { tint('paint', c); store.set('paint', c); html.style.setProperty('--paint', c); const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)), Y = 0.2126 * r + 0.7152 * g + 0.0722 * b; html.style.setProperty('--on-paint', Y > 0.24 ? '#17201e' : '#f8f3e7'); ui.paint(c); app.thumbs.forget(() => true); if (app.st) ui.pics(); this.wake(); },
    setDark(v, keep = true) { this.dark = v; html.dataset.look = v ? 'dark' : 'light'; if (keep) store.set('dark', v ? '1' : '0'); stage.theme(v); ui.dark(v); },

    // ── chừa chỗ cho bảng và thanh công cụ ──
    layout(quiet) {
      const w = innerWidth, h = innerHeight, mob = tall.matches, cs = getComputedStyle(html), px = (k) => parseFloat(cs.getPropertyValue(k)) || 0, q = stage.inset, bw = px('--bw'), pw = px('--pw'), dock = ui.$('.dock').offsetHeight, drv = mob ? ui.$('.drive').offsetHeight : 0, was = [q.l, q.r, q.t, q.b].join(); q.l0 = bw; q.r0 = pw; const free = w - bw - pw, on = labels.on = !!this.st && this.labelsOn(), top = mob ? 66 : small.matches ? 52 : 64, foot = drv ? drv + 14 : (mob ? px('--sheet') + 8 : small.matches ? 6 : 14) + dock + 12, stack = labels.stack = on && free <= 620 && h - top - foot > free * 0.9, lab = !on || stack ? (mob ? 8 : 20) : free > 620 ? Math.min(156, free * 0.18) : Math.min(104, free * 0.205); // khung hẹp mà cao thì xếp tên ở trên và dưới xe
      q.l = bw + lab; q.r = pw + lab; q.t = top + (stack ? 66 : 0); q.b = foot + (stack ? 66 : 0); if (stage.w !== w || stage.h !== h) stage.size(w, h, devicePixelRatio); if (!quiet && was !== [q.l, q.r, q.t, q.b].join()) this.refit();
    },
    refit(must) { if (!this.st) return; if (must) touched = false; clearTimeout(this.rf); this.rf = setTimeout(() => { if (!touched) this.apply({}); else this.wake(); }, 60); },
  };

  // ───────── chuột và phím ─────────
  const pick = (x, y, cam = stage.camera) => { ray.setFromCamera(new THREE.Vector2(x / stage.w * 2 - 1, 1 - y / stage.h * 2), cam); return model.pick(ray.ray); }; let point = null, touched = false;
  const ctl = new Controls(cv, stage, {
    tap(x, y, t) { if (t < tapLock || ui.sliding()) return; const r = pick(x, y), k = r && model.childOf(r.n); if (k) { touched = false; app.go(k); } }, dbl(x, y, t) { if (t > tapLock && !ui.sliding() && !pick(x, y)) { touched = false; app.home(); } },
    hover(x, y) { point = [x, y]; }, leave() { point = null; app.hover(null); ui.tip(null); cv.classList.remove('hit'); }, start(w) { touched = true; if (w) ui.tip(null); },
  });
  const ui = createUI(app, tall), labels = new Labels(ui.box, { stage, model, pick, go: (n) => app.go(n), hover: (n) => app.hover(n) }); app.thumbs = new Thumbs(stage, model, frame); app.ui = ui; app.labels = labels;
  const motionHint = () => { touched = false; };
  addEventListener('keydown', (e) => {
    if (e.target.matches?.('input:not([type=range])') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'backspace') { if (!ui.closeAll()) { if (app.tour) app.endTour(); else app.up(); } e.preventDefault(); } else if (k === '/') { ui.find(); e.preventDefault(); } else if ('1234'.includes(k) && k) app.setMode(['solid', 'xray', 'cut', 'open'][k - 1]); else if (k === 'l') app.toggleLabels(); else if (k === 'm') app.run(!motion.s.on); else if (k === 'c') app.home();
  });
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)).replace(/--/g, '/'); return app.node(id) ?? root; }; addEventListener('popstate', () => { const n = fromHash(); if (n !== app.f) app.go(n, { hash: false }); });
  addEventListener('resize', () => { app.layout(true); touched = false; app.refit(); }); new MutationObserver(() => { const t = html.dataset.theme; if (t) app.setDark(t === 'dark', false); }).observe(html, { attributes: true, attributeFilter: ['data-theme'] }); night.addEventListener('change', () => { if (!html.dataset.theme && store.get('dark') === null) app.setDark(night.matches, false); });

  // ───────── đèn ─────────
  function lamps() { const s = motion.s, L = s.lamps, b = s.brake > 0.25 ? 1 : 0, fl = L.haz && s.blink < 0.5 ? 1 : 0; let c = lampOn('pos', L.pos); for (const [k, v] of [['head', L.head], ['tail', b ? 1 : L.pos * 0.3], ['brake', b], ['sigR', fl], ['sigL', fl], ['rev', s.gear === -1 ? 1 : 0], ['fog', L.fog], ['bar', L.bar], ['dome', L.dome]]) c = lampOn(k, v) || c; if (c) app.wake(); }

  // ───────── vòng lặp ─────────
  let last = 0, slow = 0, fast = 0, rest = 0, sh = 0, lag = 0, warm = null; const inEngine = () => { const id = app.f.id; return id === 'engine' || id === 'sys-engine' || app.f.root; };
  function tick(t) {
    requestAnimationFrame(tick); const raw = t - last, dt = Math.min(0.05, raw / 1000); last = t; if (document.hidden) return;
    if (app.wave) { const s = motion.s; for (const k in app.wave) { const [A, T] = app.wave[k], p = Math.sin(t / 1000 * 2 * Math.PI / T); s[k + 'T'] = k === 'brake' ? A * clamp(p * 1.6 + 0.3, 0, 1) : A * (k === 'bump' ? Math.max(p, -0.45) : p); } }
    const a = motion.step(dt), b = model.update(dt), s = motion.s, asis = root.open < 0.01 && (app.st.mode === 'solid' || app.st.mode === 'xray'); lamps(); lights.haz = s.lamps.haz; if (lights.update(dt, app.f.root || app.f.virtual, asis, calm.matches)) app.wake(); if (a) { ui.live(); sound.set(s.rpm, s.thr, s.on ? clamp((s.rpmT - s.rpm) / 1500, 0, 1) : 0); }
    const inside = inEngine() && root.open < 0.01 && model.byId.get('engine').open < 0.01 && (app.st.mode === 'cut' || app.st.mode === 'xray'); gas.update(inside && (motion.s.on || motion.s.rpm > 0)); ui.strokes(motion.s.on && !!app.f.sys && app.f.sys === 'engine' && app.st.mode !== 'open');
    if (shade?.at && performance.now() > shade.at) { stage.shadow(shade.t, shade.r); shade.at = 0; } if (b || (a && ++sh % 3 === 0)) stage.renderer.shadowMap.needsUpdate = true;
    const g = stage.ground, gk = (app.f.root || app.f.virtual) ? clamp(1 - root.open * 4, 0, 1) : 0; g.visible = gk > 0; g.material.userData.blob.value.w = gk; stage.update(dt);
    const mm = 2000 * stage.cam.dist * Math.tan(stage.camera.fov * Math.PI / 360) / (stage.h * stage.dpr); if (model.detail(app.st.mode !== 'cut' && (model.far ? mm > 1.7 : mm > 2.1), app.st.mode === 'cut', motion.ajar)) { stage.renderer.shadowMap.needsUpdate = true; app.wake(); } const live = stage.dirty > 0 || a || b;
    if (live) {
      stage.dirty = Math.max(0, stage.dirty - 1); busy++; rest = lag = 0; // đổi độ nét phải xong trước khi vẽ, nếu không màn hình chớp trắng một nhịp
      if (busy < 7) slow = 30; else if (raw < 400) { slow += (Math.min(raw, 90) - slow) * 0.07; if (raw < 19) fast++; else if (raw > 34) fast = 0; const nx = stage.res > 0.8 ? 0.75 : 0.55; // slow: số mili giây trung bình cho một hình. Dưới 25 hình/giây mới giảm nét; màn hình thường chỉ giảm tới 0,75, quá chậm mới giảm nữa
        if (nx < stage.res && slow > (nx * Math.min(stage.dpr0, 2) < 0.7 ? 62 : 40)) { stage.size(stage.w, stage.h, undefined, nx); slow = 30; app.lowAt = t; } if (fast > 90 && stage.res < 1 && t - (app.lowAt ?? 0) > 8000) { stage.size(stage.w, stage.h, undefined, stage.res < 0.7 ? 0.75 : 1); fast = 0; app.lowAt = t; } }
      stage.render();
    } else { busy = 0; rest++; if (stage.res < 1 && rest === 5) { const r = stage.res; stage.size(stage.w, stage.h, undefined, 1); stage.render(); stage.dirty = 0; app.lowRes = r; } }
    const still = !b && stage.dirty === 0 && !model.fade; labels.update(dt, labels.on && !b && !model.fade && !ctl.p.size && place(), stage.gap < 3e-3);
    if (still) { if (point && !ctl.p.size) { const r = pick(...point), k = r && model.childOf(r.n); app.hover(k ?? null); ui.tip(k, ...point); cv.classList.toggle('hit', !!k); if (!a) point = null; } else if ((rest > 3 || a) && !labels.job) { if (!app.thumbs.step() && !a) { if (stage.n > 1 && raw > 160 && ++lag > 2) stage.n = 99; /* máy khựng một nhịp thì vẫn làm mịn tiếp, khựng ba lần mới thôi */ if (rest < 7 || !stage.refine()) prebuild(); } } }
  }
  /** tả chỗ máy quay sắp tới, khung trống, cách xem, cửa và vô lăng: một thứ đổi thì tên gọi phải xếp lại */
  function place() { const g = stage.to, q = stage.inset, u = U.uSec.value, s = motion.s; return [g.t.x, g.t.y, g.t.z, g.yaw, g.pitch, Math.log(g.dist), u.w].map((x) => x.toFixed(4)) + [stage.w, stage.h, q.l, q.r, q.t, q.b, labels.stack, app.f.id, app.st.mode, app.st.open, u.x, u.y, u.z, Math.round(s.steer * 12), ...Object.values(s.open).map((x) => Math.round(x * 40))].join(); }
  /** dựng sẵn cây dò tìm lúc rảnh để rê chuột không bị khựng */
  function prebuild() { warm ??= [...model.meshes].sort((x, y) => (y.sys === 'body') - (x.sys === 'body')); const t0 = performance.now(); while (warm.length && performance.now() - t0 < 6) model.bvh(warm.shift()); }

  // ───────── mở màn ─────────
  const c0 = store.get('paint'); app.setDark(html.dataset.theme ? html.dataset.theme === 'dark' : store.get('dark') !== null ? store.get('dark') === '1' : night.matches, false); app.st = { mode: 'solid' }; app.setPaint(PAINTS.some((p) => p[1] === c0) ? c0 : PAINTS[0][1]); app.st = null; stage.size(innerWidth, innerHeight, devicePixelRatio); app.go(fromHash(), { first: true, hash: false });
  document.addEventListener('visibilitychange', () => sound.rest(document.hidden)); window.xe = Object.assign(app, { THREE, gas, lights, ctl, frame, U, lampOn }); if (import.meta.env.DEV && location.search.includes('still')) { const { dev } = await import('./dev.js'); dev(app); return; }
  stage.update(0.001); stage.render(); if (!calm.matches) { stage.cam.dist *= 1.25; stage.cam.yaw -= 0.5; } requestAnimationFrame((t) => { last = t; tick(t); $('#load').classList.add('gone'); setTimeout(() => $('#load')?.remove(), 700); window.ready = true; });
}
start().catch((e) => { console.error(e); $('#say').textContent = e.net ? 'Mạng bị ngắt giữa chừng nên chưa tải xong chiếc xe. Kiểm tra mạng rồi tải lại trang nhé.' : 'Máy này chưa mở được hình 3D. Hãy thử lại bằng Chrome hoặc Edge bản mới, và bật tăng tốc đồ hoạ trong phần cài đặt trình duyệt.'; $('.rail')?.remove(); if (e.net) $('.load').append(Object.assign(document.createElement('button'), { textContent: 'Tải lại', onclick: () => location.reload() })); });
