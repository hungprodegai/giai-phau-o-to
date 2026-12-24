// Dựng toàn bộ chi tiết xe và xuất dữ liệu cho trình xem.
//   node cad/build.mjs            → dựng mọi hệ thống (chỉ dựng lại phần đã sửa)
//   node cad/build.mjs engine     → chỉ dựng lại hệ thống "engine"
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'data'), CACHE = join(OUT, 'cache');

if (!isMainThread) {
  const { toRaw } = await import('./kernel.mjs');
  const { MeshoptEncoder, MeshoptSimplifier: MS } = await import('meshoptimizer');
  await MeshoptEncoder.ready; await MS.ready;
  /** lưới thưa để nhìn từ xa. Mặt bóng (sơn, kính, mạ) soi rõ từng vết nên giữ sát hướng mặt; tấm mỏng và chữ nổi thì sai số nhỏ hơn bề dày nhiều lần */
  const GLOSS = /^(paint(?!Frame|Filter)|glass|chrome|mirror|lens|reflector|plasticWhite|dial|led)/;
  const coarse = (idx, pos, nor, ext, thin, mat) => { if (idx.length < 72) return null; const gl = GLOSS.test(mat ?? ''), w = (gl ? 45 : 4) / ext, tol = Math.min(gl ? 0.7 : 1.3, Math.max(0.03, thin * 0.12)); const [r] = MS.simplifyWithAttributes(new Uint32Array(idx), pos, 3, nor, 3, [w, w, w], null, 0, tol, ['ErrorAbsolute', 'Permissive', 'Prune']); return r.length >= 3 && r.length < idx.length * 0.85 ? r : null; };
  parentPort.on('message', async (sys) => {
    const t0 = performance.now();
    try {
      const mod = await import(`./parts/${sys}.mjs`);
      const roots = [mod.default()].flat(), nodes = [], geos = [], chunks = [], ids = new Map(), warn = [];
      const geo = (s, id, mat) => {
        if (typeof s === 'function') s = s();
        if (ids.has(s)) return ids.get(s);
        let r; try { r = toRaw(s); } catch (e) { warn.push(`${id}: ${e.message}`); return -1; }
        const nv0 = r.pos.length / 3; if (!nv0 || !r.idx.length) { warn.push(`${id}: hình rỗng`); return -1; }
        const idx = r.idx, [remap, nv] = MeshoptEncoder.reorderMesh(idx, true, true);
        const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        for (let i = 0; i < nv0; i++) { if (remap[i] === 0xffffffff) continue; for (let k = 0; k < 3; k++) { const v = r.pos[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; } }
        const q = new Uint16Array(nv * 3), n = new Uint16Array(nv * 2), fp = new Float32Array(nv * 3), fn = new Float32Array(nv * 3);
        for (let i = 0; i < nv0; i++) {
          const j = remap[i]; if (j === 0xffffffff) continue; for (let k = 0; k < 3; k++) { fp[j * 3 + k] = r.pos[i * 3 + k]; fn[j * 3 + k] = r.nor[i * 3 + k]; }
          for (let k = 0; k < 3; k++) q[j * 3 + k] = Math.round((r.pos[i * 3 + k] - mn[k]) / ((mx[k] - mn[k]) || 1) * 65535);
          let x = r.nor[i * 3], y = r.nor[i * 3 + 1], z = r.nor[i * 3 + 2]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; z /= l;
          if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = b; }
          n[j * 2] = Math.round((x * 0.5 + 0.5) * 4095); n[j * 2 + 1] = Math.round((y * 0.5 + 0.5) * 4095);
        }
        const g = geos.length; ids.set(s, g); const lod = /\/(fins|tubes|evf|htf|evt|htt)$/.test(id) ? null : coarse(idx, fp, fn, Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), Math.min(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), mat);
        geos.push({ v: nv, i: idx.length, j: lod?.length ?? 0, b: [...mn, ...mx].map((v) => +v.toFixed(3)) });
        chunks.push({ q, n, idx: new Uint32Array(idx), lod: lod ? new Uint32Array(lod) : new Uint32Array(0) });
        return g;
      };
      const walk = (n, p, path) => {
        const id = path ? `${path}/${n.id}` : n.id, i = nodes.length, { g, kids, id: _, ...rest } = n;
        nodes.push({ id, p, ...rest, g: g ? geo(g, id, rest.mat) : -1 });
        for (const k of kids) walk(k, i, id);
      };
      for (const r of roots) walk(r, -1, r.up ?? '');
      const seen = new Set(); for (const n of nodes) { if (seen.has(n.id)) warn.push(`trùng id: ${n.id}`); seen.add(n.id); if (!n.vi) warn.push(`thiếu tên: ${n.id}`); }
      parentPort.postMessage({ sys, nodes, geos, chunks, warn, ms: performance.now() - t0 });
    } catch (e) { parentPort.postMessage({ sys, err: e.stack }); }
  });
  parentPort.postMessage('ready');
} else {
  const ORDER = ['body', 'doors', 'chassis', 'engine', 'head', 'intake', 'drivetrain', 'gearbox', 'suspension', 'steering', 'brakes', 'wheels', 'cooling', 'electric', 'exhaust', 'fuel', 'interior'];
  const t0 = performance.now(); mkdirSync(CACHE, { recursive: true });
  const all = readdirSync(join(HERE, 'parts')).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-')), force = process.argv.includes('--force');
  const base = ['kernel', 'shapes', 'dsl', 'spec', 'common', 'text', 'skin'].filter((f) => existsSync(join(HERE, f + '.mjs'))).map((f) => readFileSync(join(HERE, f + '.mjs'))).join('') + readFileSync(fileURLToPath(import.meta.url));
  const key = (s) => createHash('sha1').update(base).update(readFileSync(join(HERE, 'parts', s + '.mjs'))).digest('hex');
  const res = {}, todo = [];
  for (const s of all) {
    const f = join(CACHE, s + '.json'), k = key(s);
    if (!force && !only.includes(s) && existsSync(f)) { const c = JSON.parse(readFileSync(f)); if (c.key === k) { res[s] = { ...c, buf: readFileSync(join(CACHE, s + '.bin')) }; continue; } }
    todo.push(s);
  }
  // luồng dữ liệu: vị trí (6 mặt phẳng byte, mã hoá hiệu), pháp tuyến (4), chỉ số (3), chỉ số lưới thưa (3)
  const pack = (chunks) => {
    let nv = 0, ni = 0, nj = 0; for (const c of chunks) { nv += c.q.length / 3; ni += c.idx.length; nj += c.lod.length; }
    const P = Array.from({ length: 10 }, () => new Uint8Array(nv)), I = Array.from({ length: 3 }, () => new Uint8Array(ni)), J = Array.from({ length: 3 }, () => new Uint8Array(nj)); let v = 0, w = 0, u = 0;
    const zz = (d) => ((d << 1) ^ (d >> 31));
    for (const { q, n, idx, lod } of chunks) {
      const L = [0, 0, 0, 0, 0], m = q.length / 3;
      for (let i = 0; i < m; i++, v++) for (let k = 0; k < 5; k++) {
        const x = k < 3 ? q[i * 3 + k] : n[i * 2 + k - 3]; let d = (x - L[k]) << 16 >> 16; L[k] = x; d = zz(d) & 0xffff;
        P[k * 2][v] = d & 255; P[k * 2 + 1][v] = d >> 8;
      }
      let hi = 0; for (let i = 0; i < idx.length; i++, w++) { const d = hi - idx[i]; if (d === 0) hi++; I[0][w] = d & 255; I[1][w] = (d >> 8) & 255; I[2][w] = d >> 16; }
      let la = 0; for (let i = 0; i < lod.length; i++, u++) { const d = zz(lod[i] - la); la = lod[i]; J[0][u] = d & 255; J[1][u] = (d >> 8) & 255; J[2][u] = d >> 16; }
    }
    return Buffer.concat([...P, ...I, ...J].map((a) => Buffer.from(a.buffer, a.byteOffset, a.length)));
  };
  if (todo.length) await new Promise((done) => {
    let left = todo.length; const q = [...todo], n = Math.min(todo.length, 5, Math.max(1, (cpus().length >> 1)));
    for (let i = 0; i < n; i++) {
      const w = new Worker(fileURLToPath(import.meta.url)); w.on('error', (e) => { console.error(e); process.exit(1); });
      w.on('message', (m) => {
        if (m !== 'ready') {
          if (m.err) { console.error(`✗ ${m.sys}\n${m.err}`); process.exitCode = 1; }
          else {
            const buf = pack(m.chunks), k = key(m.sys), r = { key: k, nodes: m.nodes, geos: m.geos };
            writeFileSync(join(CACHE, m.sys + '.json'), JSON.stringify(r)); writeFileSync(join(CACHE, m.sys + '.bin'), buf);
            res[m.sys] = { ...r, buf }; const tri = m.geos.reduce((s, g) => s + g.i / 3, 0);
            console.log(`✓ ${m.sys.padEnd(11)} ${String(m.nodes.length).padStart(4)} nút  ${String(m.geos.length).padStart(4)} lưới  ${(tri / 1000).toFixed(0).padStart(4)}k tam giác  ${(m.ms / 1000).toFixed(1)}s`);
            for (const x of m.warn) console.log('   ⚠ ' + x);
          }
          if (--left === 0) { done(); }
        }
        const s = q.shift(); if (s) w.postMessage(s); else w.terminate();
      });
    }
  });
  const nodes = [], geos = [], sys = []; const bufs = [];
  for (const s of all) {
    const r = res[s]; if (!r) continue; const n0 = nodes.length, g0 = geos.length;
    for (const n of r.nodes) nodes.push({ ...n, p: n.p < 0 ? (n.up ? 'up' : -1) : n.p + n0, g: n.g < 0 ? -1 : n.g + g0 });
    geos.push(...r.geos); bufs.push(r.buf); sys.push({ s, v: r.geos.reduce((a, g) => a + g.v, 0), i: r.geos.reduce((a, g) => a + g.i, 0), j: r.geos.reduce((a, g) => a + g.j, 0), g: r.geos.length });
  }
  // nút gắn vào cụm ở hệ thống khác (up): sắp lại để cha luôn đứng trước con
  { const pos = new Map(nodes.map((n, i) => [n.id, i])); for (const n of nodes) if (n.p === 'up') { if (!pos.has(n.up)) { console.log('   ⚠ không thấy cụm cha ' + n.up); n.p = -1; } else n.p = pos.get(n.up); }
    const dep = (i) => { let d = 0; for (let q = nodes[i].p; q >= 0; q = nodes[q].p) d++; return d; }, ord = nodes.map((_, i) => i), dd = ord.map(dep); ord.sort((a, b) => dd[a] - dd[b] || a - b); const inv = []; ord.forEach((o, i) => (inv[o] = i));
    const re = ord.map((o) => ({ ...nodes[o], p: nodes[o].p < 0 ? -1 : inv[nodes[o].p] })); nodes.length = 0; nodes.push(...re); }
  const bin = gzipSync(Buffer.concat(bufs), { level: 6 }), json = JSON.stringify({ sys, geos, nodes });
  writeFileSync(join(OUT, 'car.bin'), bin); writeFileSync(join(OUT, 'car.json'), json);
  const parts = nodes.filter((n) => n.g >= 0).length, tri = geos.reduce((s, g) => s + g.i / 3, 0);
  if (process.exitCode) console.error('⚠ CÓ HỆ THỐNG DỰNG LỖI, xe bị thiếu bộ phận. Xem dòng ✗ ở trên.');
  console.log(`Tổng: ${nodes.length} nút, ${parts} chi tiết, ${geos.length} lưới, ${(tri / 1000).toFixed(0)}k tam giác (thưa: ${(geos.reduce((s, g) => s + (g.j || g.i) / 3, 0) / 1000).toFixed(0)}k) · ${(bin.length / 1e6).toFixed(2)} MB + ${(json.length / 1e6).toFixed(2)} MB · ${((performance.now() - t0) / 1000).toFixed(1)}s`);
}
