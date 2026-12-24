// Chỉ dùng khi phát triển: chụp hình bộ phận không kèm giao diện (tools/shot.mjs)
import { lampOn, U } from './materials.js';
export function dev(app) {
  const { model, motion, stage, root, frame, THREE } = app; document.querySelectorAll('.app > :not(canvas)').forEach((e) => e.remove());
  const drive = (m = {}) => { const a = motion.a, s = motion.s; for (const k in a) a[k] = (m[k] ?? 0) * Math.PI / 180; for (const k of ['steer', 'bump', 'brake', 'hand', 'thr', 'wph']) s[k] = s[k + 'T'] = m[k] ?? 0; for (const k in s.open) s.open[k] = s.openT[k] = m[k] ?? 0; s.gear = s.gearT = m.gear ?? 0; motion.lever = motion.gateOf(s.gear); motion.apply(); for (const k of ['pos', 'head', 'tail', 'sigR', 'sigL', 'rev', 'fog', 'bar', 'brake', 'dome']) lampOn(k, m[k + 'On'] ?? 0); };
  window.xe = { ...app, set({ id, open, yaw, pitch, xray = false, theme, pad = 1.08, look, dist, m, cut, gas = false, hide = [], only, fine = true }) {
    const f = app.node(id); if (!f) throw new Error('không có ' + id); Object.assign(stage.inset, { l: 0, r: 0, t: 0, b: 0 }); stage.size(innerWidth, innerHeight, 1, 1); if (theme) stage.theme(theme === 'dark');
    model.xray = xray; for (const n of model.nodes) n.openT = n.open = 0; root.openT = root.open = 0; const own = f.virtual ? root : f; model.apart = !!open; if (open !== undefined) own.openT = own.open = open; for (const n of [root, ...model.nodes]) n.moved = true; model.update(0.001); drive(m); app.gas.update(gas); model.setFocus(f, false);
    if (only || hide.length) for (const n of model.meshes) { let q = n; while (!q.parent.root) q = q.parent; if (hide.includes(q.id) || hide.includes(n.sys) || (only && !only.includes(q.id) && !only.includes(n.sys))) model.put(n, 'hide'); }
    U.uSecOn.value = cut ? 1 : 0; if (cut) U.uSec.value.set(cut[0], cut[1], cut[2], cut[3] / 1000); const v = frame(f, { yaw, pitch, pad }); if (look) { v.t = new THREE.Vector3(...look).multiplyScalar(0.001); v.dist = dist ?? 1; } stage.radius = v.r; stage.fly(v); stage.jump(); stage.shadow(v.t, v.r); stage.ground.visible = (!!f.root || !!f.virtual) && !open; stage.ground.material.userData.blob.value.w = 1; stage.update(0.016); stage.render(); if (fine) while (stage.refine()); return v.r;
  } };
  /** tìm chi tiết nhìn thấy được từ ngoài: vẽ mỗi chi tiết một màu từ nhiều hướng rồi đếm điểm ảnh (tools/vis.mjs) */
  window.xe.seen = (jobs) => {
    const R = stage.renderer, W = 1400, rt = new THREE.WebGLRenderTarget(W, W), buf = new Uint8Array(W * W * 4), cam = new THREE.OrthographicCamera(), M = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3() } }, side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }' }), out = {};
    for (const n of model.nodes) n.openT = n.open = 0; root.open = root.openT = 0; for (const n of [root, ...model.nodes]) n.moved = true; model.update(0.001); stage.ground.visible = false; app.gas.list.forEach((g) => (g.visible = false)); model.detail(false, false, false);
    model.meshes.forEach((n, i) => { const c = new THREE.Vector3((i + 1) & 255, (i + 1) >> 8, 0).divideScalar(255); n.mesh.material = M; n.mesh.onBeforeRender = (a, b, d, e, m) => { m.uniforms.c.value.copy(c); m.uniformsNeedUpdate = true; }; });
    for (const { key, ids, dirs, size, m } of jobs) {
      drive(m); const hit = new Set(); for (const id of ids) {
        const f = app.node(id), parts = new Set(model.parts(f)), see = new Set(); if (parts.size < 2) { parts.forEach((n) => hit.add(n)); continue; } for (const n of model.meshes) { n.mesh.visible = parts.has(n) && n.solid; if (parts.has(n) && !n.solid) hit.add(n); }
        root.obj.updateMatrixWorld(true); const box = new THREE.Box3(); for (const n of parts) box.union(new THREE.Box3().copy(n.geo.boundingBox).applyMatrix4(n.mesh.matrixWorld)); const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2 * 1.01, cnt = new Uint32Array(model.meshes.length + 1); rt.viewport.set(0, 0, size, size); rt.scissor.set(0, 0, size, size);
        for (let i = 0; i < dirs; i++) { const y = 1 - 2 * (i + 0.5) / dirs, a = i * 2.399963, q = Math.sqrt(1 - y * y); Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, near: 0, far: r * 4 }); cam.position.set(c.x + q * Math.cos(a) * r * 2, c.y + y * r * 2, c.z + q * Math.sin(a) * r * 2); cam.lookAt(c); cam.updateProjectionMatrix(); R.setRenderTarget(rt); R.clear(); R.render(stage.scene, cam); R.readRenderTargetPixels(rt, 0, 0, size, size, buf); for (let p = 0, e = size * size * 4; p < e; p += 4) if (buf[p + 3]) cnt[buf[p] | (buf[p + 1] << 8)]++; }
        for (let i = 1; i < cnt.length; i++) if (cnt[i] > 2) hit.add(model.meshes[i - 1]);
      } out[key] = model.meshes.filter((n) => !hit.has(n)).map((n) => n.i);
    } return { n: model.nodes.length, all: model.meshes.length, out };
  };
  window.ready = true;
}
