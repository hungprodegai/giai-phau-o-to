// Đọc dữ liệu chi tiết xe (car.json + car.bin do cad/build.mjs xuất ra)
import * as THREE from 'three';

const b64 = (id) => document.getElementById(id)?.textContent.trim();
const fromB64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const gunzip = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const tick = () => new Promise((r) => setTimeout(r));

/** tải một file; mạng chập chờn thì thử lại hai lần. on(đã tải, tổng) báo tiến độ, n là dung lượng ước lượng khi máy chủ không báo trước */
async function get(url, on, n) {
  for (let lan = 0; ; lan++) try {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
    const du = r.headers.get('content-encoding') ? 0 : +r.headers.get('content-length'), all = du || n; if (!on || !all || !r.body) return new Uint8Array(await r.arrayBuffer());
    const rd = r.body.getReader(), L = []; let k = 0; for (let x; !(x = await rd.read()).done;) { L.push(x.value); k += x.value.length; on(Math.min(k, all), all); } if (du && k !== du) throw new Error(url + ' thiếu');
    const out = new Uint8Array(k); k = 0; for (const c of L) { out.set(c, k); k += c.length; } return out;
  } catch (e) { if (lan > 1) throw Object.assign(new Error('không tải được ' + url), { net: true, cause: e }); await new Promise((r) => setTimeout(r, 700 * (lan + 1))); }
}

/** bao(phần đã xong 0..1, lời nhắn): mở từ file thì dữ liệu có sẵn trong trang, mở từ web thì phải tải về trước */
export async function loadCar(bao) {
  const web = !b64('car-json'), { v, n } = document.documentElement.dataset, url = (f) => 'data/' + f + (v ? '?v=' + v : ''), chu = (u8) => JSON.parse(new TextDecoder().decode(u8)), mb = (x) => (x / 1048576).toFixed(1).replace('.', ','), onProgress = (p) => bao(web ? 0.6 + 0.4 * p : p);
  let json, bin; if (web) bao(0, 'Đang tải chiếc xe về…');
  if (!web) { json = chu(await gunzip(fromB64(b64('car-json')))); onProgress(0.1); await tick(); bin = fromB64(b64('car-bin')); }
  else { [json, bin] = await Promise.all([get(url('car.json')).then(chu), get(url('car.bin'), (a, b) => bao(0.6 * a / b, `Đang tải chiếc xe về: ${mb(a)} trên ${mb(b)} MB`), +n)]); bao(0.6, 'Đang lắp hơn 2.100 chi tiết của chiếc xe…'); await tick(); }
  onProgress(0.2);
  const buf = await gunzip(bin); onProgress(0.3);
  const geos = []; let off = 0, gi = 0, done = 0; const total = json.geos.reduce((s, g) => s + g.v, 0);
  for (const s of json.sys) {
    const nv = s.v, ni = s.i, nj = s.j ?? 0, P = [], I = [], J = [];
    for (let k = 0; k < 10; k++) { P.push(buf.subarray(off, off + nv)); off += nv; }
    for (let k = 0; k < 3; k++) { I.push(buf.subarray(off, off + ni)); off += ni; }
    for (let k = 0; k < 3; k++) { J.push(buf.subarray(off, off + nj)); off += nj; }
    let v = 0, w = 0, u = 0;
    for (let q = 0; q < s.g; q++) {
      const g = json.geos[gi++], b = g.b, pos = new Float32Array(g.v * 3), nor = new Int16Array(g.v * 4), L = [0, 0, 0, 0, 0];
      const sx = (b[3] - b[0]) / 65535, sy = (b[4] - b[1]) / 65535, sz = (b[5] - b[2]) / 65535;
      for (let i = 0; i < g.v; i++, v++) {
        for (let k = 0; k < 5; k++) { const z = P[k * 2][v] | (P[k * 2 + 1][v] << 8); L[k] = (L[k] + ((z >>> 1) ^ -(z & 1))) & 0xffff; }
        pos[i * 3] = b[0] + L[0] * sx; pos[i * 3 + 1] = b[1] + L[1] * sy; pos[i * 3 + 2] = b[2] + L[2] * sz;
        let x = L[3] / 4095 * 2 - 1, y = L[4] / 4095 * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
        if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), c = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = c; }
        const l = 32767 / Math.hypot(x, y, z); nor[i * 4] = x * l; nor[i * 4 + 1] = y * l; nor[i * 4 + 2] = z * l;
      }
      const idx = g.v > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i); let hi = 0;
      for (let i = 0; i < g.i; i++, w++) { const d = I[0][w] | (I[1][w] << 8) | (I[2][w] << 16); idx[i] = hi - d; if (d === 0) hi++; }
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); G.setIndex(new THREE.BufferAttribute(idx, 1));
      G.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); G.boundingSphere = G.boundingBox.getBoundingSphere(new THREE.Sphere());
      if (g.j) { // bản lưới thưa dùng chung đỉnh, chỉ khác danh sách tam giác
        const jx = g.v > 65535 ? new Uint32Array(g.j) : new Uint16Array(g.j); let la = 0; for (let i = 0; i < g.j; i++, u++) { const z = J[0][u] | (J[1][u] << 8) | (J[2][u] << 16); la += (z >>> 1) ^ -(z & 1); jx[i] = la; }
        const F = new THREE.BufferGeometry(); F.setAttribute('position', G.attributes.position); F.setAttribute('normal', G.attributes.normal); F.setIndex(new THREE.BufferAttribute(jx, 1)); F.boundingBox = G.boundingBox; F.boundingSphere = G.boundingSphere; G.far = F;
      }
      geos.push(G); done += g.v;
    }
    onProgress(0.3 + 0.55 * done / total); await tick();
  }
  let vis = null; try { vis = b64('car-vis') ? JSON.parse(b64('car-vis')) : b64('car-json') ? null : await fetch(url('vis.json')).then((r) => (r.ok ? r.json() : null)); } catch { /* chưa có thì vẽ hết */ }
  return { nodes: json.nodes, geos, vis: vis?.n === json.nodes.length ? vis : null };
}
