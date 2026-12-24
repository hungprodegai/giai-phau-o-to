// ẢNH NHỎ của từng bộ phận: vẽ lần lượt lúc máy rảnh, vẽ xong thì nhớ lại
import * as THREE from 'three';
import { material, level, U } from './materials.js';
const W = 208, H = 156;

export class Thumbs {
  constructor(stage, model, frame) { this.s = stage; this.m = model; this.frame = frame; this.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); this.rt.texture.colorSpace = THREE.SRGBColorSpace; this.cam = new THREE.PerspectiveCamera(24, W / H, 0.001, 60); this.q = []; this.mem = new Map(); }
  /** đưa danh sách [nút, canvas] vào hàng chờ, thay cho hàng cũ */
  want(list) { this.q = []; for (const [n, cv] of list) { cv.width = W; cv.height = H; const d = this.mem.get(n.id); if (d) cv.getContext('2d').putImageData(d, 0, 0); else this.q.push([n, cv]); } }
  forget(test) { for (const k of [...this.mem.keys()]) if (test(k)) this.mem.delete(k); }
  /** vẽ một ảnh, trả về true nếu còn việc */
  step() {
    const off = () => this.s.renderer.getContext().isContextLost(); if (off()) return false; const job = this.q.shift(); if (!job) return false; const [n, cv] = job, { m, s } = this, r = s.renderer, parts = m.parts(n), keep = m.meshes.map((x) => x.mesh.visible), mats = parts.map((x) => x.mesh.material), sec = U.uSecOn.value, gv = s.ground.visible, si = s.key.shadow.intensity;
    for (const x of m.meshes) x.mesh.visible = false; for (const x of parts) { x.mesh.visible = true; x.mesh.material = material(x.mat); if (parts.length > 60) x.mesh.geometry = x.far; } U.uSecOn.value = 0; s.ground.visible = false; s.key.shadow.intensity = 0; s.light(0); const dome = U.uDome.value.w; U.uDome.value.w = 0; const ex = (s.extra ?? []).map((o) => { const k = o.visible; o.visible = false; return k; });
    const f = this.frame(n, { cam: this.cam, now: true, pad: 1.1 }), c = this.cam, cp = Math.cos(f.pitch); c.position.set(f.t.x + f.dist * cp * Math.cos(f.yaw), f.t.y + f.dist * Math.sin(f.pitch), f.t.z + f.dist * cp * Math.sin(f.yaw)); c.lookAt(f.t); c.near = Math.max(0.0005, f.dist - f.r * 1.3); c.far = f.dist + f.r * 1.5; c.updateProjectionMatrix();
    const au = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(s.scene, c); r.setRenderTarget(null); r.shadowMap.needsUpdate = au;
    m.meshes.forEach((x, i) => { x.mesh.visible = keep[i]; }); parts.forEach((x, i) => { x.mesh.material = mats[i]; x.mesh.geometry = m.far ? x.far : x.geo; }); U.uSecOn.value = sec; s.light(s.dusk); U.uDome.value.w = dome; s.ground.visible = gv; s.key.shadow.intensity = si; (s.extra ?? []).forEach((o, i) => { o.visible = ex[i]; });
    const buf = new Uint8Array(W * H * 4), id = n.id, lit = parts.some((x) => x.d.glow && level(x.lamp) > 0); r.readRenderTargetPixelsAsync(this.rt, 0, 0, W, H, buf).then(() => {
      const d = new ImageData(W, H), o = d.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, j = (y * W + x) * 4, a = buf[i + 3]; if (!a) continue; const k = 255 / a; o[j] = Math.min(255, buf[i] * k); o[j + 1] = Math.min(255, buf[i + 1] * k); o[j + 2] = Math.min(255, buf[i + 2] * k); o[j + 3] = a; }
      if (!lit) this.mem.set(id, d); cv.getContext('2d').putImageData(d, 0, 0);
    }).catch(() => { if (off()) this.q.unshift(job); }); return this.q.length > 0;
  }
}
