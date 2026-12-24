// Chụp hàng loạt góc nhìn để kiểm tra bằng mắt:  node tools/shot.mjs ra.png '[{"id":"engine","open":1}]' [cột] [rộng] [cao]
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const [out, views, cols = 2, w = 900, h = 640] = process.argv.slice(2), V = JSON.parse(views), url = process.env.URL ?? 'http://localhost:5178/?still';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'], defaultViewport: { width: +w, height: +h, deviceScaleFactor: 1 } });
const p = await b.newPage(), log = []; p.on('console', (m) => { if (['error', 'warn'].includes(m.type())) log.push(m.text().slice(0, 700)); }); p.on('pageerror', (e) => log.push('LỖI ' + e.message));
try {
  await p.goto(url, { waitUntil: 'load', timeout: 40000 }); await p.waitForFunction('window.ready', { timeout: 40000 });
  const png = await p.evaluate(async (V, cols, w, h) => {
    const n = V.length, c = Math.min(cols, n), r = Math.ceil(n / c), cv = document.createElement('canvas'); cv.width = c * w; cv.height = r * h; const g = cv.getContext('2d');
    for (const [i, v] of V.entries()) { try { xe.set(v); } catch (e) { console.error(v.id + ': ' + e.message); continue; } g.drawImage(xe.stage.renderer.domElement, (i % c) * w, Math.floor(i / c) * h, w, h); g.font = '15px sans-serif'; g.fillStyle = '#c30'; g.fillText((v.id ?? 'xe') + (v.open !== undefined ? ' ' + v.open : ''), (i % c) * w + 8, Math.floor(i / c) * h + 20); }
    return cv.toDataURL('image/jpeg', 0.9);
  }, V, +cols, +w, +h);
  writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
  console.log(await p.evaluate(() => { const g = xe.stage.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), i = xe.stage.renderer.info; return (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?') + ` | lệnh vẽ ${i.render.calls} | tam giác ${(i.render.triangles / 1e3).toFixed(0)}k`; }));
} finally { if (log.length) console.log([...new Set(log)].slice(0, 12).join('\n')); await b.close(); }
