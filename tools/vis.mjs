// Tính sẵn những chi tiết khuất hẳn khi nhìn từ ngoài để trình xem khỏi vẽ:  node tools/vis.mjs  → data/vis.json
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!chrome) { console.log('Không thấy Chrome hoặc Edge, bỏ qua bước này (xe vẫn chạy, chỉ nặng hơn).'); process.exit(0); }
const roots = JSON.parse(readFileSync('data/car.json', 'utf8')).nodes.filter((n) => n.p < 0).map((n) => n.id), t0 = Date.now(), dc = (a) => a.map((v, i) => v - (i ? a[i - 1] : 0));
const srv = await createServer({ server: { port: 5199, strictPort: false }, logLevel: 'error' }); await srv.listen(); const url = srv.resolvedUrls.local[0] + '?still';
const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], defaultViewport: { width: 400, height: 300 } });
try {
  const run = async (jobs) => { const p = await b.newPage(); p.on('pageerror', (e) => console.log('LỖI ' + e.message)); await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 60000 }); const r = await p.evaluate((j) => xe.seen(j), jobs); await p.close(); return r; };
  const a = await run([{ key: 'r0', ids: ['xe'], dirs: 90, size: 1400 }, { key: 'r1', ids: ['xe'], dirs: 90, size: 1400, m: { door: 1, hood: 1, gate: 1 } }, { key: 'c', ids: roots, dirs: 30, size: 640 }]);
  writeFileSync('data/vis.json', JSON.stringify({ n: a.n, ...Object.fromEntries(Object.entries(a.out).map(([k, v]) => [k, dc(v)])) }));
  console.log(`Khuất khi đóng kín: ${a.out.r0.length}/${a.all} · khi mở cửa, nắp: ${a.out.r1.length} · trong từng cụm: ${a.out.c.length} · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} finally { await b.close(); await srv.close(); }
