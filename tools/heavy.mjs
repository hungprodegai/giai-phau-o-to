import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync('data/car.json')), f = {}; for (const n of j.nodes) if (n.g >= 0 && !(n.g in f)) f[n.g] = n.id;
const r = j.geos.map((g, i) => [g.i / 3, f[i]]).sort((a, b) => b[0] - a[0]); console.log(r.slice(0, +(process.argv[2] ?? 16)).map(([t, n]) => `${(t / 1000).toFixed(1).padStart(6)}k ${n}`).join('\n'));
