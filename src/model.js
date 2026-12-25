// CHIẾC XE: cây chi tiết, bung ra / thu vào, ẩn hiện, và dò xem con trỏ đang chỉ vào chi tiết nào
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { material, pane, caster, FADE, U } from './materials.js';
import { volume } from './cap.js';

const FLUID = /^(oil|coolant|fluid)$/, SEE = /glass|lens|Clear|oil|coolant|fluid/i; // chất lỏng, vật trong suốt
const D = Math.PI / 180, v0 = new THREE.Vector3(), m0 = new THREE.Matrix4();

export class Model {
  constructor({ nodes, geos, vis }, SYS) {
    this.root = { id: 'xe', vi: 'Toàn bộ xe', en: 'Whole car', d: {}, kids: [], open: 0, openT: 0, root: true, obj: new THREE.Group() };
    this.root.obj.scale.setScalar(0.001);
    this.byId = new Map(); this.meshes = []; const list = [];
    nodes.forEach((d, i) => {
      const parent = d.p < 0 ? this.root : list[d.p];
      const n = { i, d, id: d.id, vi: d.vi, en: d.en, parent, kids: [], open: 0, openT: 0, ex: new THREE.Vector3(...(d.ex ?? [0, 0, 0])), at: new THREE.Vector3(...(d.at ?? [0, 0, 0])), off: new THREE.Vector3(), sys: d.sys ?? parent.sys, shell: d.shell ?? parent.shell, skin: parent.skin ?? (d.sys === 'body' || /^(ceil|carpet)$/.test(d.id)), lamp: d.lamp ?? parent.lamp, depth: (parent.depth ?? -1) + 1 };
      const o = n.obj = new THREE.Group(); if (d.rot) o.rotation.set(d.rot[0] * D, d.rot[1] * D, d.rot[2] * D); if (d.mir) o.scale.set(d.mir === 'x' ? -1 : 1, d.mir === 'y' ? -1 : 1, d.mir === 'z' ? -1 : 1);
      o.position.copy(n.at); o.matrixAutoUpdate = false; o.updateMatrix(); parent.obj.add(o); parent.kids.push(n); list.push(n); this.byId.set(d.id, n);
      if (d.g >= 0) {
        n.mat = (d.mat ?? 'steel') + (d.glow && n.lamp ? '@' + n.lamp : ''); n.geo = geos[d.g]; n.far = n.geo.far ?? n.geo; n.skip = false; const m = n.mesh = new THREE.Mesh(n.geo, material(n.mat)); m.matrixAutoUpdate = false; m.customDepthMaterial = caster; n.solid = m.castShadow = m.receiveShadow = !SEE.test(n.mat); n.order = m.renderOrder = FLUID.test(n.mat) ? 2 : 0; m.userData.n = n; n.look = 'base'; n.cur = 'base'; o.add(m); this.meshes.push(n);
      }
    });
    this.nodes = list; this.root.obj.updateMatrixWorld(true);
    this.sys = new Map(SYS.map((s) => [s.key, { id: 'sys-' + s.key, key: s.key, sys: s.key, vi: s.vi, en: s.en, d: s, virtual: true, parent: this.root, open: 0, openT: 0,
      kids: list.filter((n) => n.sys === s.key && (n.parent.root || n.parent.sys !== s.key)) }])); // gồm cả cụm gắn nhờ trên hệ thống khác, ví dụ máy phát điện gắn trên động cơ
    for (const [k, s] of this.sys) if (!s.kids.length) this.sys.delete(k);
    this.focus = this.root; this.hover = null; this.xray = false; this.apart = false; this.fade = null; this.far = false; this.key = '';
    if (vis) { this.hid = {}; for (const k of ['r0', 'r1', 'c']) { const s = new Set(); let i = 0; for (const d of vis[k]) s.add(list[i += d]); this.hid[k] = s; } } // những chi tiết khuất hẳn khi nhìn từ ngoài
  }
  under(n, f) { if (f.root) return true; if (f.virtual) return n.sys === f.key; for (let q = n; q; q = q.parent) if (q === f) return true; return false; }
  /** nút con trực tiếp của tiêu điểm chứa chi tiết n */
  childOf(n, f = this.focus) { for (let q = n; q; q = q.parent) if (f.virtual ? f.kids.includes(q) : q.parent === f) return q; return null; }
  parts(f) { return this.meshes.filter((n) => this.under(n, f)); }
  lookOf(n) {
    const f = this.focus;
    if (this.under(n, f)) return this.xray && ((n.d.x && n !== f) || (f.root && n.skin)) ? 'ghost' : 'base';
    if (f.virtual && n.shell && !this.apart) return 'ghost';
    return 'hide';
  }
  put(n, variant) {
    if (n.cur === variant) return; n.cur = variant; n.mesh.visible = variant !== 'hide' && !n.skip;
    if (variant !== 'hide') n.mesh.material = material(n.mat, variant);
    n.mesh.renderOrder = variant === 'ghost' ? 5 : n.order; n.mesh.castShadow = n.solid && variant !== 'ghost';
  }
  /** nhìn từ xa thì dùng lưới thưa và bỏ qua những chi tiết khuất hẳn bên trong. cut: đang cắt đôi, ajar: có cửa hoặc nắp đang mở */
  detail(far, cut, ajar) {
    const f = this.focus, key = [far, cut, ajar, this.xray, f.root || f.virtual ? f.id : '-', this.root.open > 0.002].join(); if (key === this.key) return false; this.key = key;
    if (far !== this.far) { this.far = far; for (const n of this.meshes) n.mesh.geometry = far ? n.far : n.geo; }
    const H = this.hid, set = !far || !H || cut || this.xray ? null : f.root && this.root.open <= 0.002 ? (ajar ? H.r1 : H.r0) : f.root || f.virtual ? H.c : null; for (const n of this.meshes) { n.skip = !!set && set.has(n); n.mesh.visible = n.cur !== 'hide' && !n.skip; } return true;
  }
  refresh(anim = true) {
    if (this.fade) this.endFade(); this.setHover(null); pane(/^windF/.test(this.focus.id) ? 1 : 0.42, this.focus.root || this.focus.virtual); const ins = [], outs = [];
    for (const n of this.meshes) {
      const l = this.lookOf(n), p = n.look; n.look = l; if (l === p) { this.put(n, l); continue; }
      if (anim && p === 'base' && l === 'hide') { outs.push(n); this.put(n, 'out'); } else if (anim && p === 'hide' && l === 'base') { ins.push(n); this.put(n, 'in'); } else this.put(n, l);
    }
    if (ins.length || outs.length) { this.fade = { ins, outs, t: 0 }; FADE.in.value = 0; FADE.out.value = 1; }
  }
  endFade() { for (const n of [...this.fade.ins, ...this.fade.outs]) this.put(n, n.look); this.fade = null; FADE.in.value = FADE.out.value = 1; }
  setFocus(f, anim = true) { this.focus = f; this.refresh(anim); }
  setHover(n) {
    if (n === this.hover) return false;
    if (this.hover) for (const m of this.parts(this.hover)) if (m.cur === 'hover') this.put(m, m.look);
    this.hover = n; if (n && !this.fade) for (const m of this.parts(n)) if (m.look === 'base') this.put(m, 'hover');
    return true;
  }
  update(dt) {
    let act = false;
    if (this.fade) { const f = this.fade; f.t += dt / 0.42; FADE.out.value = Math.max(0, 1 - f.t * 1.25); FADE.in.value = Math.min(1, f.t * 1.1); if (f.t >= 1) this.endFade(); act = true; }
    for (const n of [this.root, ...this.nodes]) {
      if (n.open !== n.openT) { const d = n.openT - n.open, s = 1 - Math.exp(-dt * 5.2); n.open = Math.abs(d) < 0.0008 ? n.openT : n.open + d * s; n.moved = true; act = true; }
      if (n.moved) { for (const k of n.kids) this.place(k); n.moved = false; }
    }
    return act;
  }
  place(n) { n.obj.position.copy(n.at).add(n.off).addScaledVector(n.ex, n.parent.open); n.obj.updateMatrix(); }
  /** 8 góc hộp bao của mọi chi tiết thuộc f, tính ở trạng thái đích của việc bung */
  corners(f, now = false) {
    const out = [], walk = (n, M) => {
      const o = now ? n.parent.open : n.parent.openT, L = m0.clone().compose(v0.copy(n.at).add(n.off).addScaledVector(n.ex, o), (!now && n.hq?.()) || n.obj.quaternion, n.obj.scale), W = M.clone().multiply(L);
      if (n.mesh) { const b = n.geo.boundingBox; for (let i = 0; i < 8; i++) out.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(W)); }
      for (const k of n.kids) walk(k, W);
    };
    const R = new THREE.Matrix4().makeScale(0.001, 0.001, 0.001);
    const from = (n) => { const chain = []; for (let q = n.parent; q && !q.root; q = q.parent) chain.unshift(q); let M = R; for (const q of chain) M = M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3().copy(q.at).add(q.off).addScaledVector(q.ex, now ? q.parent.open : q.parent.openT), (!now && q.hq?.()) || q.obj.quaternion, q.obj.scale)); walk(n, M); };
    if (f.root || f.virtual) f.kids.forEach(from); else from(f);
    return out;
  }
  bvh(n) { return n.geo.boundsTree ??= new MeshBVH(n.geo, { indirect: true }); }
  /** chi tiết đặc bị cắt ngay tại điểm p của mặt cắt, tính giống hệt lúc tô màu (cap.js) */
  cutAt(p, dir) {
    let best = null; const inv = new THREE.Matrix4(), lr = new THREE.Ray();
    for (const n of this.meshes) {
      if (n.look !== 'base' || !n.solid || !n.mesh.visible) continue; inv.copy(n.mesh.matrixWorld).invert(); lr.origin.copy(p).applyMatrix4(inv); if (!n.geo.boundingBox.containsPoint(lr.origin) || (best && volume(best.geo) < volume(n.geo))) continue;
      lr.direction.copy(dir).transformDirection(inv); let k = 0; for (const h of this.bvh(n).raycast(lr, THREE.DoubleSide)) k += Math.sign(h.face.normal.dot(lr.direction)); if (k > 0) best = n;
    }
    return best;
  }
  /** chi tiết đầu tiên mà tia ray chạm vào */
  pick(ray) {
    let best = null, bd = Infinity; const inv = new THREE.Matrix4(), lr = new THREE.Ray(), p = new THREE.Vector3(), sec = U.uSecOn.value > 0.5 ? U.uSec.value : null;
    if (sec) { const s = v0.set(sec.x, sec.y, sec.z), k = (sec.w - ray.origin.dot(s)) / ray.direction.dot(s); if (k > 0 && ray.direction.dot(s) < 0) { ray.at(k, p); const n = this.cutAt(p, ray.direction); if (n) return { n, p: p.clone(), d: k }; } } // con trỏ đang ở trên mặt cắt
    for (const n of this.meshes) {
      if (n.look !== 'base' || !n.mesh.visible) continue; const m = n.mesh, g = n.geo;
      inv.copy(m.matrixWorld).invert(); lr.copy(ray).applyMatrix4(inv); if (!lr.intersectBox(g.boundingBox, p)) continue;
      if (!sec && p.applyMatrix4(m.matrixWorld).distanceTo(ray.origin) > bd && !g.boundingBox.containsPoint(lr.origin)) continue;
      this.bvh(n);
      const hits = sec ? g.boundsTree.raycast(lr, THREE.DoubleSide) : [g.boundsTree.raycastFirst(lr, THREE.DoubleSide)];
      for (const h of hits) { if (!h) continue; p.copy(h.point).applyMatrix4(m.matrixWorld); if (sec && p.x * sec.x + p.y * sec.y + p.z * sec.z > sec.w) continue; const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = { n, p: p.clone(), d }; } }
    }
    return best;
  }
}
