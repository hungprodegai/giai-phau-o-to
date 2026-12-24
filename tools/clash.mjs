// Dò các chi tiết đâm xuyên vào nhau hoặc lơ lửng không chạm vào đâu:  node tools/clash.mjs [thư mục ghi kết quả] [mẫu tên chi tiết cần xem]
// Lần sau chỉ tính lại những cặp có hình dạng hoặc vị trí đã đổi (nhớ kết quả cũ trong data/cache/clash-cache.json theo dấu vân tay của từng chi tiết).
// Xe ở tư thế đứng yên, lắp đủ. Kết quả: clash.json (từng cặp: thể tích lấn, độ dày lấn trung bình, vị trí) và danh sách cụm không chạm vào xe.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const D = Math.PI / 180;
const shared = (a) => { const s = new SharedArrayBuffer(a.byteLength), r = new a.constructor(s); r.set(a); return r; };
if (!isMainThread) {
  const K = await import('../cad/kernel.mjs'), { Manifold, Mesh, Raw, toRaw } = K;
  if (workerData.phase === 1) {
    const { W } = workerData;
    parentPort.on('message', async (sys) => {
      const out = [], bad = [], T = process.hrtime.bigint(); const mod = await import(`../cad/parts/${sys}.mjs`), roots = [mod.default()].flat();
      const walk = (n, path) => {
        const id = path ? `${path}/${n.id}` : n.id;
        if (n.g) try {
          let s = typeof n.g === 'function' ? n.g() : n.g, m;
          if (s instanceof Raw) { const r = toRaw(s), me = new Mesh({ numProp: 3, vertProperties: Float32Array.from(r.pos), triVerts: Uint32Array.from(r.idx) }); me.merge(); m = new Manifold(me); } else m = s.ms.length > 1 ? Manifold.union(s.ms) : s.ms[0];
          const w = m.transform(W[id]), g = w.getMesh(), b = w.boundingBox(); out.push({ h: createHash('md5').update(Buffer.from(g.vertProperties.buffer, g.vertProperties.byteOffset, g.vertProperties.byteLength)).update(Buffer.from(g.triVerts.buffer, g.triVerts.byteOffset, g.triVerts.byteLength)).digest('base64').slice(0, 16), id, sys, mat: n.mat, b: [...b.min, ...b.max], vol: w.volume(), np: g.numProp, vp: shared(g.vertProperties), tv: shared(g.triVerts), mf: shared(g.mergeFromVert ?? new Uint32Array(0)), mt: shared(g.mergeToVert ?? new Uint32Array(0)) }); w.delete();
        } catch (e) { bad.push(id + ': ' + String(e.message ?? e).slice(0, 60)); }
        for (const k of n.kids) walk(k, id);
      };
      for (const r of roots) walk(r, r.up ?? ''); parentPort.postMessage({ sys, out, bad, ms: Number(process.hrtime.bigint() - T) / 1e6 });
    });
  } else {
    const { P } = workerData, cache = new Map(); let tri = 0;
    const get = (i) => { let m = cache.get(i); if (m) { cache.delete(i); cache.set(i, m); return m; } const p = P[i], o = { numProp: p.np, vertProperties: new Float32Array(p.vp), triVerts: new Uint32Array(p.tv) }; if (p.mf.length) { o.mergeFromVert = new Uint32Array(p.mf); o.mergeToVert = new Uint32Array(p.mt); } m = new Manifold(new Mesh(o)); cache.set(i, m); tri += p.tv.length / 3; while (tri > 2.5e6 && cache.size > 2) { const [k, v] = cache.entries().next().value; cache.delete(k); tri -= P[k].tv.length / 3; v.delete(); } return m; };
    parentPort.on('message', (pairs) => {
      const out = []; for (const [i, j] of pairs) {
        try { const a = get(i), b = get(j), c = a.intersect(b), v = c.isEmpty() ? 0 : c.volume(); if (v > 0.5) { const s = c.surfaceArea(), q = c.boundingBox(); out.push([i, j, v, 2 * v / s, ...q.min.map((x, k) => (x + q.max[k]) / 2), ...q.min.map((x, k) => q.max[k] - x)]); } else { const g = a.minGap(b, 6); out.push([i, j, 0, -g]); } c.delete(); } catch (e) { out.push([i, j, -1, 0, String(e.message ?? e).slice(0, 50)]); }
      } parentPort.postMessage(out);
    });
  }
  parentPort.postMessage('ready');
} else {
  const t0 = performance.now(), dir = process.argv[2] ?? 'data/cache', car = JSON.parse(readFileSync('data/car.json', 'utf8')), N = car.nodes, W = {}, M = [];
  const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  N.forEach((n, i) => { const [x, y, z] = n.at ?? [0, 0, 0], [a, b, c] = (n.rot ?? [0, 0, 0]).map((v) => v * D), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c), qx = n.mir === 'x' ? -1 : 1, qy = n.mir === 'y' ? -1 : 1, q = n.mir === 'z' ? -1 : 1;
    const L = [cb * cc * qx, (ca * sc + sa * sb * cc) * qx, (sa * sc - ca * sb * cc) * qx, 0, -cb * sc * qy, (ca * cc - sa * sb * sc) * qy, (sa * cc + ca * sb * sc) * qy, 0, sb * q, -sa * cb * q, ca * cb * q, 0, x, y, z, 1]; M[i] = n.p >= 0 ? mul(M[n.p], L) : L; W[n.id] = M[i]; });
  const all = readdirSync('cad/parts').filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)), P = [], bad = [], self = fileURLToPath(import.meta.url);
  const pool = (phase, data, jobs, n, onRes) => new Promise((done) => { let left = jobs.length; for (let k = 0; k < n; k++) { const w = new Worker(self, { workerData: { phase, ...data } }); w.on('error', (e) => { console.error(e); process.exit(1); }); w.on('message', (m) => { if (m !== 'ready') { onRes(m); if (--left === 0) done(); } const j = jobs.shift(); if (j) w.postMessage(j); else w.terminate(); }); } });
  await pool(1, { W }, ['engine', 'gearbox', 'accessory', 'head', 'drivetrain', ...all].filter((v, i, a) => a.indexOf(v) === i), 5, (m) => { P.push(...m.out); bad.push(...m.bad); }); const t1 = performance.now();
  // các cặp có hộp bao chồng nhau (nới 3 mm để còn biết chi tiết nào chạm nhau)
  const E = 1.5, ord = P.map((_, i) => i).sort((a, b) => P[a].b[0] - P[b].b[0]), pairs = []; for (let a = 0; a < ord.length; a++) { const A = P[ord[a]].b; for (let b = a + 1; b < ord.length; b++) { const B = P[ord[b]].b; if (B[0] > A[3] + E) break; if (A[1] - E < B[4] && B[1] - E < A[4] && A[2] - E < B[5] && B[2] - E < A[5]) pairs.push([ord[a], ord[b]]); } }
  const only = process.argv[3] ? new RegExp(process.argv[3]) : null; if (only) { const k = pairs.filter(([a, b]) => only.test(P[a].id) !== only.test(P[b].id) || (only.test(P[a].id) && only.test(P[b].id))); pairs.length = 0; pairs.push(...k); }
  const np = pairs.length, CF = 'data/cache/clash-cache.json', old = new Map(existsSync(CF) ? JSON.parse(readFileSync(CF, 'utf8')) : []), key = (i, j) => P[i].h < P[j].h ? P[i].h + P[j].h : P[j].h + P[i].h, R = [], todo = []; for (const p of pairs) { const c = old.get(key(...p)); if (c) R.push([...p, ...c]); else todo.push(p); }
  pairs.length = 0; pairs.push(...todo); pairs.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const jobs = []; for (let i = 0; i < pairs.length; i += only ? 12 : 60) jobs.push(pairs.slice(i, i + (only ? 12 : 60)));
  if (jobs.length) await pool(2, { P }, jobs, Math.max(2, Math.min(7, cpus().length - 3)), (m) => R.push(...m));
  for (const r of R) if (r[2] >= 0) old.set(key(r[0], r[1]), r.slice(2)); if (!only) { const live = new Set(R.map((r) => key(r[0], r[1]))); for (const k of old.keys()) if (!live.has(k)) old.delete(k); } writeFileSync(CF, JSON.stringify([...old]));
  // cụm nào không chạm vào phần còn lại của xe
  const par = P.map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const r of R) if (r[2] > 0 || (r[2] === 0 && -r[3] < 0.8)) par[find(r[0])] = find(r[1]); const comp = new Map(); P.forEach((_, i) => { const k = find(i); comp.set(k, [...(comp.get(k) ?? []), i]); });
  const islands = [...comp.values()].sort((a, b) => b.length - a.length).slice(1).map((c) => { let g = 99, to = ''; const s = new Set(c); for (const r of R) if (r[2] === 0 && s.has(r[0]) !== s.has(r[1]) && -r[3] < g) { g = -r[3]; to = P[s.has(r[0]) ? r[1] : r[0]].id; } return { n: c.length, ids: c.map((i) => P[i].id), gap: +g.toFixed(2), to }; });
  const C = R.filter((r) => r[2] > 0).map((r) => ({ a: P[r[0]].id, b: P[r[1]].id, v: +r[2].toFixed(1), t: +r[3].toFixed(2), at: r.slice(4, 7).map(Math.round), size: r.slice(7, 10).map((x) => +x.toFixed(1)), f: +(r[2] / Math.min(P[r[0]].vol, P[r[1]].vol)).toFixed(3) })).sort((a, b) => b.v * b.t - a.v * a.t), err = R.filter((r) => r[2] < 0);
  writeFileSync(dir + (only ? '/clash-1.json' : '/clash.json'), JSON.stringify({ C, islands, bad, err: err.map((r) => [P[r[0]].id, P[r[1]].id, r[4]]) }));
  if (only) for (const c of C.filter((c) => c.t > 0.25 && c.v > 20)) console.log(`${c.a} × ${c.b}  V${Math.round(c.v)} t${c.t} @${c.at} [${c.size.map(Math.round)}]`);
  console.log(`${P.length} chi tiết (không dựng được khối đặc: ${bad.length}), ${np} cặp gần nhau (tính mới ${todo.length}), ${C.length} cặp lấn vào nhau, ${islands.length} cụm không chạm xe, lỗi ${err.length} · dựng ${((t1 - t0) / 1000).toFixed(1)}s, so ${((performance.now() - t1) / 1000).toFixed(1)}s`);
}
