// Thư viện thử nút: mở trang, bấm chuột thật vào giữa nút, chụp hình, đọc trạng thái
import puppeteer from 'puppeteer-core';
import fs from 'fs';
export const FILE = process.env.URL ?? new URL('../../Xe-Oto.html', import.meta.url).href, z = (t) => new Promise((r) => setTimeout(r, t));
const EXE = { chrome: 'C:/Program Files/Google/Chrome/Application/chrome.exe', edge: ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f)) };
export async function open({ exe = process.env.EXE ?? 'chrome', w = 1440, h = 860, touch = false, dpr = 1, out, url = FILE, dark = false, hash = '' }) {
  fs.mkdirSync(out, { recursive: true }); // bài thử không xoá gì cả: muốn chạy lại thì đưa thư mục mới
  const b = await puppeteer.launch({ executablePath: EXE[exe], headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'], defaultViewport: { width: w, height: h, deviceScaleFactor: dpr, isMobile: touch, hasTouch: touch } });
  const p = await b.newPage(), log = [], rows = []; p.on('pageerror', (e) => log.push('LỖI ' + e.message + (e.stack ?? '').split('\n').slice(1, 3).join('|'))); p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/X3595/.test(m.text())) log.push(m.type() + ' ' + m.text().slice(0, 300)); });
  if (dark) await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  // sổ đếm giữ ở phía Node nên tải lại trang cũng không mất
  const D = { hien: new Set(), bam: new Set() }; await p.exposeFunction('__ghi', (h, b) => { h.forEach((x) => D.hien.add(x)); b.forEach((x) => { D.hien.add(x); D.bam.add(x); }); });
  await p.evaluateOnNewDocument(() => { addEventListener('DOMContentLoaded', () => {
    const co = new Set(), noi = [['.drive', 'điều khiển'], ['.panel', 'bảng giải thích'], ['.ctx', 'thanh phụ'], ['.bar', 'thanh nút'], ['.labels', 'nhãn tên'], ['.res', 'kết quả tìm'], ['.list', 'danh sách'], ['.band', 'cột trái'], ['.top', 'đầu trang']];
    const ten = (e) => { const w = noi.find(([c]) => e.closest(c))?.[1] ?? 'khác'; if (w === 'nhãn tên') return w; const d = { ...e.dataset }; if (d.go !== undefined) { d.go = '…'; delete d.lv; } if (d.i !== undefined) d.i = '…'; delete d.d; const a = Object.entries(d).map((x) => x.join('=')).join(' '), k = e.classList.contains('kid') ? ' (phần con)' : e.closest('.near, .nb2, .sib') ? ' (trước/sau)' : e.closest('.sys, .cards') ? ' (thẻ hệ thống)' : ''; return w + ': ' + (e.tagName === 'INPUT' ? 'thanh trượt/ô nhập ' + (e.id || e.name || a || e.getAttribute('aria-label')) : (a || e.className || e.getAttribute('aria-label') || e.innerText.slice(0, 24)) + k) + (e.disabled ? ' (mờ)' : ''); };
    const Q = 'button, input, [data-go], [data-do], a', gom = () => { const h = []; for (const e of document.querySelectorAll(Q)) { const r = e.getBoundingClientRect(); if (r.width > 2 && getComputedStyle(e).visibility !== 'hidden') { const t = ten(e); if (!co.has(t)) { co.add(t); h.push(t); } } } if (h.length) __ghi(h, []); }; setInterval(gom, 250);
    addEventListener('click', (e) => { const b = e.target.closest?.(Q); if (b) __ghi([], [ten(b)]); }, true); addEventListener('input', (e) => __ghi([], [ten(e.target)]), true);
  }); });
  await p.goto(url + hash, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 40000 }); await z(1600);
  let k = 0; const T = { b, p, log, rows,
    /** chụp hình, tên có số thứ tự */
    async shot(name) { const f = `${String(k++).padStart(2, '0')}-${name}.png`; await p.screenshot({ path: `${out}/${f}` }); return f; },
    /** bấm thật vào giữa nút; báo nếu nút bị che, khuất ngoài màn hình hoặc bị mờ */
    async hit(sel, { dx = 0.5, dy = 0.5, n = 1, tap = touch } = {}) {
      const r = await p.evaluate((sel, dx, dy) => { const e = typeof sel === 'string' ? document.querySelector(sel) : null; if (!e) return { err: 'không có nút' }; const sc = e.closest('.panel, .drive, .list'); if (sc) { const a = e.getBoundingClientRect(), c = sc.getBoundingClientRect(); if (a.top < c.top || a.bottom > c.bottom) e.scrollIntoView({ block: 'center' }); } const q = e.getBoundingClientRect(), x = q.left + q.width * dx, y = q.top + q.height * dy, t = document.elementFromPoint(x, y); return { x, y, w: Math.round(q.width), h: Math.round(q.height), dis: e.disabled, err: x < 0 || y < 0 || x > innerWidth || y > innerHeight ? 'ngoài màn hình' : t && (e === t || e.contains(t)) ? '' : 'bị che bởi ' + (t ? t.tagName + '.' + t.className : '?') }; }, sel, dx, dy);
      if (r.err) { rows.push(['HỎNG', sel, r.err]); return r; } if (tap) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y, { clickCount: n }); return r;
    },
    /** kéo chuột trên thanh trượt từ phần a tới phần b (0..1) */
    async drag(sel, a, b2, steps = 12) { const q = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoViewIfNeeded?.(); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, w: r.width }; }, sel); if (!q) { rows.push(['HỎNG', sel, 'không có thanh trượt']); return; } const X = (t) => q.x + 10 + (q.w - 20) * t; await p.mouse.move(X(a), q.y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(X(a + (b2 - a) * i / steps), q.y); await z(30); } await p.mouse.up(); },
    st: () => p.evaluate(() => { const s = xe.motion.s; return { f: xe.f.id, mode: xe.st.mode, on: s.on, rpm: Math.round(s.rpm), rpmT: s.rpmT, gear: s.gear, gearT: s.gearT, low: s.low, four: s.four, steer: +s.steer.toFixed(2), steerT: +s.steerT.toFixed(2), brake: +s.brake.toFixed(2), hand: +s.hand.toFixed(2), bumpT: +s.bumpT.toFixed(1), open: { ...s.openT }, lamps: { ...s.lamps }, wipe: s.wipe, kmh: +xe.motion.kmh.toFixed(1), sound: !!xe.sound.on, wave: xe.wave, tour: xe.tour && xe.tour.t.id + xe.tour.i, dark: xe.dark, n: xe.stage.n, res: xe.stage.res }; }),
    text: (sel) => p.evaluate((s) => document.querySelector(s)?.innerText?.replace(/\s+/g, ' ').trim(), sel), on: (sel) => p.evaluate((s) => document.querySelector(s)?.getAttribute('aria-pressed'), sel),
    /** chờ hình đứng yên và mịn xong */
    async calm(max = 3500) { await p.evaluate((max) => new Promise((r) => { const t0 = performance.now(), f = () => { if (xe.stage.n >= 16 || performance.now() - t0 > max) r(); else setTimeout(f, 60); }; setTimeout(f, 200); }), max); },
    ok(c, name, note = '') { rows.push([c ? 'đạt' : 'HỎNG', name, note]); }, async done() { if (process.env.DEM) fs.appendFileSync(process.env.DEM, JSON.stringify({ hien: [...D.hien], bam: [...D.bam] }) + '\n'); for (const r of rows) console.log(r.join(' | ')); console.log(log.length ? [...new Set(log)].join('\n') : 'không có lỗi trong bảng báo lỗi'); console.log(`${rows.filter((r) => r[0] === 'đạt').length} đạt, ${rows.filter((r) => r[0] !== 'đạt').length} hỏng`); await b.close(); } };
  return T;
}
