// Chụp cả giao diện:  node tools/ui.mjs ra.jpg "<js chạy trong trang, có biến xe>" [rộng] [cao] [chờ ms] [thêm vào địa chỉ]
import puppeteer from 'puppeteer-core';
const [out, js = '', w = 1440, h = 860, wait = 1500, extra = ''] = process.argv.slice(2), mob = +w < 700;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars'], defaultViewport: { width: +w, height: +h, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob } });
const p = await b.newPage(), log = []; p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/X3595|404/.test(m.text())) log.push(m.text().slice(0, 500)); }); p.on('pageerror', (e) => log.push('LỖI ' + e.message + (e.stack ?? '').split('\n').slice(1, 4).join('|')));
try {
  const t0 = Date.now(); await p.goto((process.env.URL ?? 'http://localhost:5178/') + extra, { waitUntil: 'load', timeout: 60000 }); await p.waitForFunction('window.ready', { timeout: 60000 }); const t1 = Date.now(); await new Promise((r) => setTimeout(r, 1200));
  const steps = js.split('||'); let k = 0; for (const s of steps) { if (s.trim()) { const r = await p.evaluate(s); if (r !== undefined && r !== null) console.log('→', JSON.stringify(r).slice(0, 1500)); } await new Promise((r) => setTimeout(r, +wait)); await p.screenshot({ path: steps.length > 1 ? out.replace('.jpg', ++k + '.jpg') : out, type: 'jpeg', quality: 88 }); }
  console.log(`tải ${t1 - t0} ms`);
} finally { if (log.length) console.log([...new Set(log)].slice(0, 14).join('\n')); await b.close(); }
