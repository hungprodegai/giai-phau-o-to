// Đo thời gian vẽ thật (chờ card đồ hoạ vẽ xong) ở vài cảnh nặng:  node tools/fps.mjs [rộng] [cao]
import puppeteer from 'puppeteer-core';
const [w = 1440, h = 860, extra = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], defaultViewport: { width: +w, height: +h, deviceScaleFactor: 1 } });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('LỖI ' + e.message));
try {
  await p.goto((process.env.URL ?? 'http://localhost:5178/') + extra, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 60000 }); await new Promise((r) => setTimeout(r, 900));
  const S = [['xe', 'solid'], ['xe', 'xray'], ['xe', 'cut'], ['xe', 'open'], ['engine', 'open'], ['engine', 'cut'], ['sys-drivetrain', 'solid'], ['gearbox', 'xray']];
  for (const [id, mode] of S) console.log(await p.evaluate(async (id, mode) => {
    xe.go(xe.node(id)); xe.setMode(mode); await new Promise((r) => setTimeout(r, 1300)); const st = xe.stage, g = st.renderer.getContext(), px = new Uint8Array(4); st.size(st.w, st.h, undefined, 1); const run = (sh) => { let t = 0; for (let i = 0; i < 9; i++) { st.cam.yaw += 0.02; st.to.yaw = st.cam.yaw; st.update(0.001); if (sh) st.renderer.shadowMap.needsUpdate = true; const a = performance.now(); st.render(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i) t += performance.now() - a; } return (t / 8).toFixed(1); };
    const a = run(false), i = st.renderer.info.render, c = i.calls, tr = i.triangles; return `${(id + ' ' + mode).padEnd(24)} ${a} ms  (có vẽ lại bóng: ${run(true)} ms)  lệnh ${c}  tam giác ${(tr / 1e3).toFixed(0)}k`;
  }, id, mode));
} finally { await b.close(); }
