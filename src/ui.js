// GIAO DIỆN: dải danh sách bên trái, bảng giải thích bên phải, thanh công cụ ở dưới
import { SYSTEMS, GROUPS } from './systems.js';
import { STUFF } from './materials.js';
import { TOURS } from './tours.js';
import { STROKES } from './gas.js';
import { strokeOf } from './motion.js';
import { glue } from './labels.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), txt = (s) => glue(esc(s));
const P = { solid: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', cut: 'M12 3 4 7.5v9L12 21zM12 3v18M12 8l-4 2.2M12 13l-5 2.8M16 5.3l1.6.9M20 9v2.5M20 15v1.5l-1.4.8M15.6 19l-1.6.9', open: 'M12 2.5l7.5 3.7L12 10 4.5 6.200zM4.500 12l7.500 3.800L19.500 12M4.500 17l7.500 3.800L19.500 17',
  run: 'M12 3v8M6.600 6.800a8 8 0 1 0 10.800 0', stop: 'M7 7h10v10H7z', car: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM3.300 10.500l6.600.800M20.700 10.500l-6.600.800M12 14.200V21', tag: 'M4 5h9.500l6.500 7-6.500 7H4zM8.500 10.700a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z', home: 'M4.500 4.500v5h5M5 9.300A8 8 0 1 1 4 12.500',
  find: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.300 15.300 20 20', menu: 'M4 7h16M4 12h16M4 17h16', up: 'M14.500 5.500 8 12l6.500 6.500', next: 'M9.500 5.500 16 12l-6.500 6.500', x: 'M6 6l12 12M18 6 6 18', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z' };
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${k === 'xray' ? '<path stroke-dasharray="2.400 2.600" d="' + P.solid + '"/><path d="M12 9.500l2.600 1.500v3L12 15.500 9.400 14v-3z"/>' : `<path d="${P[k]}"/>`}</svg>`;
/** cách gọi khác (viết không dấu) → tên dùng trong xe; gồm tiếng miền Nam, tiếng thợ và lỗi gõ hay gặp */
const ALIAS = Object.entries({
  thang: 'phanh', 'bo thang': 'bố phanh|má phanh', 'bo phanh': 'má phanh', 'thang dum': 'phanh tang trống', 'tam bua': 'trống phanh', 'tang bua': 'trống phanh', 'heo thang': 'cùm phanh', heo: 'cùm phanh', 'chan thang': 'bàn đạp phanh', 'chan phanh': 'bàn đạp phanh', 'chan ga': 'bàn đạp ga', 'chan con': 'bàn đạp côn',
  nhot: 'dầu', 'bac dan': 'ổ bi', 'vong bi': 'ổ bi', 'bi moay o': 'ổ bi bánh', 'bac dan banh': 'ổ bi bánh', nhong: 'bánh răng', sen: 'xích', curoa: 'dây đai', 'cu roa': 'dây đai', ron: 'gioăng', roang: 'gioăng', zoang: 'gioăng', 'oc vit': 'bu lông', 'bu loong': 'bu lông', 'con tan': 'đai ốc',
  vo: 'lốp', 'vo xe': 'lốp', 'lop xe': 'lốp', lop: 'lốp', mam: 'vành bánh', 'mam xe': 'vành bánh', niem: 'vành bánh', 'so cua': 'dự phòng', 'xo cua': 'dự phòng', phuoc: 'giảm xóc', nhun: 'giảm xóc', 'giam chan': 'giảm xóc', 'ro tin': 'rô tuyn', rotuin: 'rô tuyn', 'bot lai': 'thước lái', 'tay lai': 'vô lăng', 'banh lai': 'vô lăng', volang: 'vô lăng', 'sat si': 'sát xi', 'sac xi': 'sát xi', chassi: 'sát xi',
  kieng: 'kính|gương', 'kinh lai': 'kính chắn gió', 'kinh truoc': 'kính chắn gió', 'kieng lai': 'kính chắn gió', 'kinh hau': 'gương chiếu hậu', 'kieng hau': 'gương chiếu hậu', 'kinh chieu hau': 'gương chiếu hậu', 'kieng chieu hau': 'gương chiếu hậu', 'cop xe': 'cửa hậu', 'cop sau': 'cửa hậu', cop: 'cửa hậu', 'ca bo': 'ca pô', cabo: 'ca pô', capo: 'ca pô', 'mui xe': 'nóc xe', 'ba ga': 'giá nóc', baga: 'giá nóc', 've xe': 'tai xe', 'de xe': 'tai xe', 'ba do soc': 'cản trước', badosoc: 'cản trước', 'gat nuoc': 'gạt mưa',
  'may lanh': 'điều hoà', 'loc dieu hoa': 'lốc lạnh', 'ong bo': 'ống xả', 'ong po': 'ống xả', 'co po': 'cổ xả', 'lon po': 'giảm thanh', po: 'ống xả', 'tieu am': 'giảm thanh', 'hong ga': 'bướm ga', 'bec phun': 'kim phun', 'bec xang': 'kim phun', 'voi phun': 'kim phun', 'thung xang': 'bình xăng', 'nuoc mat': 'nước làm mát',
  'may no': 'động cơ', 'may xe': 'động cơ', 'xy lanh': 'xi lanh', piston: 'pít tông', 'sec mang': 'xéc măng', 'sup bap': 'xu páp', 'xu bap': 'xu páp', 'tay den': 'thanh truyền', dinamo: 'máy phát', dynamo: 'máy phát', 'mo bin': 'bô bin', bobin: 'bô bin', ambraya: 'ly hợp', 'am bra ya': 'ly hợp',
  'binh dien': 'ắc quy', 'binh ac quy': 'ắc quy', 'hop den': 'máy tính', 'den bao re': 'đèn xi nhan', 'den cot': 'đèn pha', 'den cos': 'đèn pha', 'den stop': 'đèn phanh', ken: 'còi', 'cong to met': 'cụm đồng hồ', 'ghe lai': 'ghế người lái', 'ghe tai xe': 'ghế người lái', 'ghe phu': 'ghế bên phụ',
}).sort((a, b) => b[0].length - a[0].length);
const squash = (s) => s.replace(/[^a-z0-9]/g, '').replace(/y/g, 'i').replace(/x/g, 's').replace(/tr/g, 'ch'); // viết liền và viết sai hay gặp: bugi, giảm sóc
const line = (s) => s.toLowerCase().normalize('NFD').replace(/(o)([\u0300\u0301\u0303\u0309\u0323])([ae])/g, '$1$3$2').replace(/(?<!q)(u)([\u0300\u0301\u0303\u0309\u0323])(y)/g, '$1$3$2').normalize('NFC').replace(/[–—-]/g, ' ').trim().replace(/\s+/g, ' '); // hòa = hoà
export const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[–—-]/g, ' ');
const soft = (s) => line(s).normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC'); // bỏ dấu thanh, giữ chữ: "lốp" khác "lớp", "dầu" khác "đầu"
const MODES = [['solid', 'Nguyên khối'], ['xray', 'Nhìn xuyên'], ['cut', 'Cắt đôi'], ['open', 'Tháo rời']];
export const PAINTS = [['Xanh rừng', '#1c6b66'], ['Cam đất', '#b4532a'], ['Xanh biển', '#25557f'], ['Rêu', '#5c6640'], ['Đỏ gạch', '#8f2f27'], ['Vàng cát', '#c39a4a']];

export function createUI(app, tall) {
  const el = document.getElementById('app'), { model } = app, total = model.meshes.length;
  el.insertAdjacentHTML('beforeend', `
    <div class="labels off"></div>
    <header class="top"><button class="sq menu" data-do="nav" aria-label="Mở danh sách hệ thống">${ic('menu')}</button><button class="sq up" data-do="up" aria-label="Lùi ra một cấp">${ic('up')}</button><nav class="crumbs" aria-label="Bạn đang ở"></nav></header>
    <div class="strip" hidden>${[1, 2, 3, 4].map((i) => `<div><span>Xi-lanh ${i}</span><b><i></i><em style="font-style:normal"></em></b></div>`).join('')}</div>
    <div class="scrim" data-do="nav"></div>
    <aside class="band" aria-label="Danh sách bộ phận"><div class="roof"><h1>Giải phẫu ô tô</h1><p>${total.toLocaleString('vi-VN')} chi tiết, bấm đâu mở đó</p><div class="find">${ic('find')}<input type="search" id="q" placeholder="Tìm bộ phận" aria-label="Tìm bộ phận" autocomplete="off" spellcheck="false"></div></div>
      <div class="list"></div>
      <div class="foot">${PAINTS.map(([n, c]) => `<button class="sw" data-paint="${c}" aria-label="Sơn màu ${n}" title="${n}" style="--c:${c}"><i></i></button>`).join('')}<button class="btn" data-do="theme" aria-label="Đổi nền sáng hoặc tối"></button></div></aside>
    <section class="panel" aria-label="Giải thích"><button class="grab" data-do="sheet" aria-label="Mở hoặc thu bảng giải thích"><i></i></button><div class="in"></div></section>
    <div class="drive" hidden role="dialog" aria-label="Điều khiển xe"></div>
    <div class="dock"><div class="hint">Bấm vào một bộ phận để phóng to. Kéo để xoay, lăn chuột để tới gần.</div><div class="ctx" hidden></div>
      <div class="bar" role="toolbar" aria-label="Cách xem"><div class="modes">${MODES.map(([k, t]) => `<button data-mode="${k}">${ic(k)}${t}</button>`).join('')}</div>
        <div class="acts"><button data-do="run">${ic('run')}<span>Nổ máy</span></button><button data-do="drive" aria-expanded="false">${ic('car')}Điều khiển</button><button data-do="labels">${ic('tag')}Tên gọi</button><button data-do="home">${ic('home')}Căn giữa</button></div></div></div>
    <div class="tip"></div><p class="sr" role="status" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p>`);
  const $ = (s) => el.querySelector(s), list = $('.list'), pane = $('.panel .in'), ctx = $('.ctx'), drive = $('.drive'), tip = $('.tip'), touch = matchMedia('(pointer: coarse)').matches;
  if (touch) $('.hint').textContent = 'Chạm vào một bộ phận để phóng to. Vuốt để xoay, chụm hai ngón để tới gần.';
  const nameOf = (n) => (n.root ? 'Toàn bộ xe' : n.vi), count = (n) => (n.root ? total : model.parts(n).length), num = (v) => v.toLocaleString('vi-VN');

  // ── tìm kiếm ──
  const index = [...[...model.sys.values()].map((n) => [n, flat(n.vi), flat(n.en ?? ''), '', -1, squash(flat(n.vi)), soft(n.vi), line(n.vi)]), ...model.nodes.map((n) => [n, flat(n.vi), flat(n.en ?? ''), flat(n.d.d ?? ''), n.depth, squash(flat(n.vi)), soft(n.vi), line(n.vi)])];
  const where = (n) => app.physical(n).slice(1, -1).map(nameOf).join(' › ');
  const rank = (a, k, ws) => (a === k ? 0 : a.startsWith(k) ? 1 : a.includes(' ' + k) ? 2 : ws.every((w) => a.includes(w)) ? 3 : -1); // khớp cả tên, đầu tên, đầu một từ, đủ các từ
  function results(q) {
    const q0 = line(q), hit = [], tries = [q0], more = (v) => { if (v && !tries.includes(v) && tries.length < 8) tries.push(v); };
    for (let i = 0; i < Math.min(3, tries.length); i++) { const f = ' ' + flat(tries[i]) + ' '; for (const [a, b] of ALIAS) { const at = f.indexOf(` ${a} `); if (at >= 0) for (const x of b.split('|')) more(tries[i].slice(0, at) + x + tries[i].slice(at + a.length)); } more(tries[i].replace(/^(cái|cai|con|chiếc|chiec) | (xe|ô tô|o to|oto)$/g, '')); }
    tries.forEach((t, j) => { // khớp đúng dấu xếp trước, rồi tới khớp chữ mà sai dấu thanh, rồi mới tới không dấu
      const k = flat(t), ks = soft(t), ws = k.split(' '), wt = t.split(' '), wq = ks.split(' '), sk = squash(k); for (const [n, vi, en, d, dep, sq, sv, full] of index) { let s = rank(full, t, wt), add = 0; if (s < 0 && t !== k) { s = rank(sv, ks, wq); add = 22; } if (s < 0) { s = rank(vi, k, ws); add = t === k ? 13 : ks === k ? 30 : 60; }
        if (s < 0) { add = 0; if (en.includes(k)) s = 5; else if (sk.length > 3 && sq.includes(sk)) s = 6; else if (!j && k.length > 3 && ws.every((w) => d.includes(w))) s = 12; } if (s >= 0) hit.push([s * 10 + dep + j * 7 + add, n]); } });
    const w0 = flat(q0).split(' '); if (!hit.length && w0.length > 1) for (const [n, vi, , , dep] of index) { const c = w0.filter((w) => ` ${vi} `.includes(` ${w} `)).length; if (c * 2 >= w0.length) hit.push([(w0.length - c) * 100 + dep, n]); } // không có tên nào đủ các từ thì lấy tên khớp quá nửa
    hit.sort((a, b) => a[0] - b[0]); const by = new Map(); for (const [, n] of hit) { const key = n.vi + '|' + (n.parent.root || n.virtual ? '' : flat(where(n))); const g = by.get(key); if (g) g.s.add(n); else if (by.size < 40) by.set(key, { n, s: new Set([n]) }); }
    return [...by.values()].map(({ n, s }) => ({ n, c: s.size }));
  }
  /** thay ruột một khung mà vẫn giữ chỗ con trỏ bàn phím đang đứng */
  const swap = (box, html) => { const a = document.activeElement, k = a && box.contains(a) && ['go', 'axis', 'do', 'r'].filter((q) => a.dataset[q]).map((q) => `[data-${q}="${a.dataset[q]}"]`)[0]; box.innerHTML = html; if (k) box.querySelector(k)?.focus({ preventScroll: true }); };
  function band() {
    const q = $('#q').value; if (q.trim()) { const r = results(q); list.innerHTML = `<div class="res">${r.length ? r.map(({ n, c }) => `<button class="row" data-go="${n.id}">${esc(n.vi)}${c > 1 ? ' ×' + c : ''}<span>${esc(n.virtual ? 'Hệ thống' : where(n) || 'Toàn bộ xe')}</span></button>`).join('') : '<p class="none">Không thấy bộ phận nào tên như vậy. Thử từ ngắn hơn, ví dụ “bơm” hoặc “phanh”.</p>'}</div>`; return; }
    const cur = app.trail, sys = cur.find((n) => n.virtual) ?? (app.f.root ? null : model.sys.get(app.f.sys)), kids = (s) => `<div class="sub">${s.kids.map((k) => `<button class="row" data-go="${k.id}"${cur.includes(k) ? ' aria-current="true"' : ''}>${esc(k.vi)}</button>`).join('')}</div>`;
    swap(list, `<button class="row" data-go="xe"${app.f.root ? ' aria-current="page"' : ''}>Toàn bộ xe<small>${num(total)}</small></button>` + GROUPS.map((g) => `<h2>${g}</h2>` + SYSTEMS.filter((s) => s.nhom === g && model.sys.has(s.key)).map((s) => { const n = model.sys.get(s.key), on = n === sys; return `<button class="row" data-go="${n.id}"${on && (app.f === n || (n.kids.length === 1 && app.f === n.kids[0])) ? ' aria-current="page"' : ''}${on ? ' aria-expanded="true"' : ''}>${esc(s.vi)}<small>${num(count(n))}</small></button>${on && n.kids.length > 1 ? kids(n) : ''}`; }).join('')).join(''));
    const a = list.querySelector('.sub [aria-current]') ?? list.querySelector('[aria-current]'); if (a) { const t = a.offsetTop - list.offsetTop; if (t < list.scrollTop + 20 || t > list.scrollTop + list.clientHeight - 60) list.scrollTop = t - list.clientHeight / 2; }
  }

  // ── bảng giải thích ──
  const sec = (t, p) => (p ? `<section><h3>${t}</h3><p>${txt(p)}</p></section>` : ''), specs = (a) => (a.length ? `<dl class="spec">${a.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '');
  function sizeOf(n) { // kích thước thật, đo từ hình
    if (n.virtual) return null; const s = n.mesh ? n.geo.boundingBox.getSize(app.v3()).toArray() : app.extent(n), r = s.map((x) => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x))).sort((a, b) => b - a), m = r[0] >= 1000; return m ? r.map((x) => (x / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })).join(' × ') + ' m' : r.map(num).join(' × ') + ' mm';
  }
  const twins = (n) => (n.d.g >= 0 ? model.meshes.filter((m) => m.d.g === n.d.g).length : 1), kidRow = (k) => { const c = k.kids.length ? count(k) : 0; return `<button class="kid" data-go="${k.id}"><canvas data-th="${k.id}" aria-hidden="true"></canvas><div>${esc(k.vi)}${c ? `<span>${num(c)} chi tiết</span>` : ''}</div></button>`; };
  const card = (n) => `<button class="card" data-go="${n.id}"><canvas data-th="${n.id}" aria-hidden="true"></canvas>${esc(n.vi)}</button>`;
  const pics = () => app.thumbs.want([...pane.querySelectorAll('[data-th]')].map((c) => [app.node(c.dataset.th), c]));
  function panel() {
    const n = app.f, T = app.tour; $('.panel').scrollTop = 0; let h;
    if (T) { const s = T.t.steps[T.i], last = T.i === T.t.steps.length - 1; h = `<div class="step"><span>${esc(T.t.vi)}</span><button class="sq" data-do="endtour" aria-label="Thoát chuyến dẫn đường">${ic('x')}</button></div><h2>${txt(s.t)}</h2><p class="lead">${txt(s.p)}</p><div class="pips" aria-hidden="true">${T.t.steps.map((_, i) => `<i class="${i <= T.i ? 'on' : ''}"></i>`).join('')}</div><div class="go"><button class="soft" data-do="prev"${T.i ? '' : ' disabled'}>Trước</button><button class="solid" data-do="next">${last ? 'Xong' : 'Tiếp theo'}</button></div><p class="note">Bước ${T.i + 1} trên ${T.t.steps.length}. Bạn vẫn xoay và phóng to được trong lúc xem.</p>`; } else if (n.root) {
      h = `<p class="en">Xe 4×4 thân rời khung</p><h2>Trường Sơn 4×4</h2><p class="lead">Chiếc xe này được vẽ riêng cho dự án, không theo hãng nào, nhưng mọi bộ phận ăn khớp và chuyển động như xe thật. Bấm vào bất cứ chỗ nào để phóng to và xem bên trong.</p>
        <section><h3>Chưa biết bắt đầu từ đâu? Đi theo một câu chuyện</h3><div class="tours">${TOURS.map((t) => `<button class="tour" data-tour="${t.id}">${esc(t.vi)}<span>${esc(t.d)} ${t.steps.length} bước.</span>${ic('next')}</button>`).join('')}</div></section>
        <section><h3>Các hệ thống trên xe</h3><div class="grid">${[...model.sys.values()].map(card).join('')}</div></section>
        <section><h3>Thông số</h3>${specs([['Động cơ', 'Xăng 2.0 tăng áp, 4 xi-lanh'], ['Hộp số', 'Sàn 5 cấp'], ['Dẫn động', '2H – 4H – 4L'], ['Khung', 'Thân rời, khung thang'], ['Dài × rộng × cao', [0, 2, 1].map((i) => app.extent(n)[i]).map((v) => (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })).join(' × ') + ' m'], ['Lốp', '245/70 R17']])}</section>`;
    } else {
      const kids = n.kids.length === 1 && n.kids[0].kids.length ? n.kids[0].kids : n.kids, sib = app.trail.at(-2)?.kids ?? [], i = sib.indexOf(n), pv = sib[i - 1], nx = sib[i + 1], sz = sizeOf(n), tw = twins(n), rows = [...(n.d.spec ?? [])];
      if (n.mat && STUFF[n.mat.split('@')[0]]) rows.push(['Chất liệu', STUFF[n.mat.split('@')[0]]]); if (sz) rows.push(['Kích thước', sz]); if (tw > 1) rows.push(['Trên xe có', num(tw) + ' cái giống vậy']); if (kids.length) rows.push(['Gồm', num(count(n)) + ' chi tiết']);
      const D = n.d; h = `<p class="en" lang="en">${esc(n.en)}</p><h2>${txt(n.vi)}</h2><p class="lead">${txt(D.d)}</p>${sec('Hoạt động thế nào', D.how)}${kids.length ? `<section><h3>Bên trong có ${kids.length} phần</h3><div class="kids">${kids.map(kidRow).join('')}</div></section>` : ''}${sec('Dấu hiệu khi hỏng', D.bad)}${sec('Chăm sóc', D.care)}<section><h3>Thông số</h3>${specs(rows)}</section>${pv || nx ? `<nav class="sib" aria-label="Bộ phận bên cạnh">${pv ? `<button data-go="${pv.id}"><span>Trước đó</span>${esc(pv.vi)}</button>` : ''}${nx ? `<button data-go="${nx.id}"><span>Kế tiếp</span>${esc(nx.vi)}</button>` : ''}</nav>` : ''}`;
    }
    pane.innerHTML = h; pics(); $('.sr').textContent = T ? T.t.steps[T.i].t : nameOf(n);
  }
  function top() { const t = app.trail; $('.up').style.display = t.length > 1 ? '' : 'none'; $('.crumbs').innerHTML = t.map((n, i) => (i < t.length - 1 ? `<button data-go="${n.id}" data-lv="${i}">${esc(nameOf(n))}</button><i aria-hidden="true">›</i>` : `<b aria-current="page">${esc(nameOf(n))}</b>`)).join(''); }

  // ── thanh dưới ──
  const fill = (r) => r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
  function dock() {
    const { st } = app, can = app.can, s = app.motion.s; for (const b of el.querySelectorAll('[data-mode]')) { b.disabled = !can[b.dataset.mode]; b.setAttribute('aria-pressed', st.mode === b.dataset.mode); }
    const rb = $('[data-do=run]'); rb.setAttribute('aria-pressed', s.on); rb.querySelector('span').textContent = s.on ? 'Tắt máy' : 'Nổ máy'; $('[data-do=labels]').setAttribute('aria-pressed', app.labelsOn()); const db = $('.bar [data-do=drive]'); db.setAttribute('aria-expanded', !drive.hidden); db.setAttribute('aria-pressed', !drive.hidden);
    const p = []; if (st.mode === 'open') p.push(`<label class="pill">Độ tách <input type="range" min="0" max="100" value="${st.open * 100}" data-r="open"></label>`);
    if (st.mode === 'cut') p.push(`<div class="grp pill"><div class="seg" role="group" aria-label="Hướng cắt">${[['z', 'Dọc'], ['x', 'Ngang'], ['y', 'Bằng']].map(([k, t]) => `<button data-axis="${k}" aria-pressed="${st.cut.axis === k}">${t}</button>`).join('')}</div><input type="range" min="0" max="100" value="${st.cut.t * 100}" data-r="cut" aria-label="Vị trí cắt"><button class="chip" data-do="flip">Đổi bên</button></div>`);
    if (s.on) p.push(`<label class="pill">Vòng quay <input type="range" min="700" max="5000" step="50" value="${s.rpmT}" data-r="rpm"><output class="rpm"></output></label>`);
    swap(ctx, p.join('')); ctx.hidden = !p.length; ctx.querySelectorAll('input').forEach(fill); app.layout();
  }

  // ── điều khiển xe: dựng một lần rồi chỉ đổi trạng thái, nhờ vậy đang kéo vô lăng không bị ngắt ──
  function build() {
    const seg = (k, t, a) => `<div class="seg" role="group" aria-label="${t}">${a.map(([v, s]) => `<button data-${k}="${v}">${s}</button>`).join('')}</div>`, chips = (a, more = '') => `<div class="chips">${a.map(([k, t]) => `<button class="chip" data-car="${k}">${t}</button>`).join('')}${more}</div>`, row = (t, id, body, c = '') => `<div class="f${c}"><span>${t} <b data-n="${id}"></b></span>${body}</div>`;
    drive.innerHTML = `<header><h2>Điều khiển xe</h2><button class="sq" data-do="drive" aria-label="Đóng">${ic('x')}</button></header>` + row('Số', 'gear', seg('gear', 'Số', [[-1, 'R'], [0, 'N'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']])) + row('Chân ga', 'gas', '<input type="range" min="700" max="5000" step="50" data-r="rpm" aria-label="Chân ga">', ' gas')
      + row('Dẫn động', 'drive', seg('drive', 'Dẫn động', [['2H', '2H'], ['4H', '4H'], ['4L', '4L']])) + row('Vô lăng', 'steer', '<input type="range" class="mid" min="-100" max="100" data-r="steer" aria-label="Vô lăng">')
      + row('Chân và tay', 'feet', chips([['brake', 'Đạp phanh'], ['hand', 'Phanh tay'], ['bump', 'Qua ổ gà']])) + row('Mở ra', 'doors', chips([['door', 'Bốn cửa'], ['hood', 'Nắp máy'], ['gate', 'Cửa hậu'], ['win', 'Hạ kính']]))
      + row('Đèn và gạt mưa', 'lamps', chips([['head', 'Đèn pha'], ['fog', 'Sương mù'], ['bar', 'Đèn nóc'], ['haz', 'Khẩn cấp'], ['dome', 'Đèn trần'], ['wipe', 'Gạt mưa']])) + `<div class="f">${chips([['sound', 'Tiếng máy']], '<button class="chip" data-do="park">Đưa về ban đầu</button>')}</div>`;
  }
  const gearOf = (s) => (s.low ? '4L' : s.four ? '4H' : '2H');
  function controls() {
    if (drive.hidden) return; if (!drive.firstChild) build(); const s = app.motion.s, press = (q, on) => { for (const b of drive.querySelectorAll(`[data-${q}]`)) b.setAttribute('aria-pressed', !!on(b.dataset[q])); };
    press('gear', (g) => s.gearT === +g); press('drive', (k) => gearOf(s) === k); press('car', (k) => ({ brake: s.brakeT, hand: s.handT, bump: app.wave?.bump, wipe: s.wipe, sound: app.sound.on })[k] ?? s.openT[k] ?? s.lamps[k]);
    const v = drive.querySelector('.mid'), g = drive.querySelector('[data-r=rpm]'); v.value = Math.round(s.steerT * 100); g.value = s.on ? s.rpmT : 700; fill(g); live(true);
  }
  const put = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  let lt = 0; function live(now) { // số và lời chú chạy theo thời gian thật
    const t = performance.now(); if (!now && t - lt < 160) return; lt = t; const m = app.motion, s = m.s, rpm = num(Math.round(s.rpm / 10) * 10) + ' vòng/phút'; put(ctx.querySelector('.rpm'), rpm); if (drive.hidden || !drive.firstChild) return;
    const note = (k, x) => put(drive.querySelector(`b[data-n=${k}]`), x), st = Math.abs(s.steer) < 0.02 ? 0 : s.steer, a = Math.round(Math.max(...m.side.map((q) => Math.abs(q.del))) * 57.3);
    note('gear', s.gearT === 0 ? 'Số 0, xe không kéo' : `${num(Math.round(m.kmh))} km/h`); note('gas', s.on || s.rpm ? rpm : 'Máy đang tắt'); note('drive', { '2H': 'Chỉ hai bánh sau kéo', '4H': 'Cả bốn bánh kéo', '4L': 'Bốn bánh, chậm và khoẻ' }[gearOf(s)]);
    note('steer', st ? `Rẽ ${st < 0 ? 'trái' : 'phải'}, bánh xe quay ${a}°` : 'Bánh xe thẳng'); note('feet', s.brakeT ? 'Má kẹp đĩa, đèn phanh sáng' : s.handT ? 'Dây cáp giữ hai bánh sau' : app.wave?.bump ? 'Bánh nhún, thân xe đứng yên' : '');
  }
  const strip = $('.strip'), cells = [...strip.children]; let sv = ''; function strokes(show) { if (strip.hidden === show) { strip.hidden = !show; } if (!show) return; const v = [0, 1, 2, 3].map((i) => strokeOf(i, app.motion.deg)), k = v.join(''); if (k === sv) return; sv = k; v.forEach((x, i) => { const c = cells[i]; c.style.setProperty('--k', STROKES[x].c); c.querySelector('em').textContent = STROKES[x].vi; }); }

  // ── sự kiện ──
  const sliding = () => [$('.band'), $('.panel')].some((e) => e.getAnimations().some((a) => a.transitionProperty === 'transform')); // danh sách hoặc bảng giải thích còn đang trượt
  const act = { nav: () => { if (sliding()) return; el.classList.toggle('nav'); app.hold(); }, up: () => app.up(), sheet: () => { if (sliding()) return; el.classList.toggle('sheet'); app.hold(); app.layout(); }, theme: () => app.setDark(!app.dark), run: () => app.run(!app.motion.s.on), drive: () => { app.hold(); drive.hidden = !drive.hidden; controls(); dock(); if (tall.matches) app.refit(true); if (!drive.hidden) { drive.scrollTop = 0; drive.querySelector('button').focus({ preventScroll: true }); } else $('.bar [data-do=drive]').focus({ preventScroll: true }); }, labels: () => app.toggleLabels(), home: () => app.home(), flip: () => { const c = app.st.cut; c.side *= -1; c.t = 1 - c.t; app.setCut({}); /* mặt cắt đứng yên, chỉ đổi nửa còn lại */ }, next: () => app.step(1), prev: () => app.step(-1), endtour: () => app.endTour(), park: () => app.park() };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, .scrim'); if (!b) { if (tall.matches && !el.classList.contains('sheet') && e.target.closest('.panel')) act.sheet(); return; } if (b.closest('.labels')) return; const d = b.dataset;
    if (d.go) { el.classList.remove('nav'); const n = app.node(d.go); app.go(n, d.lv ? { trail: app.trail.slice(0, +d.lv + 1) } : {}); if (b.closest('.panel')) $('.panel').scrollTop = 0; } else if (d.do) act[d.do](); else if (d.mode) app.setMode(d.mode); else if (d.axis) app.setCut({ axis: d.axis }); else if (d.paint) app.setPaint(d.paint); else if (d.tour) app.startTour(d.tour); else if (d.gear) app.car('gear', +d.gear); else if (d.drive) app.car('drive', d.drive); else if (d.car) app.car(d.car);
  });
  el.addEventListener('input', (e) => { const t = e.target, r = t.dataset.r; if (t.id === 'q') { band(); return; } if (!r) return; if (!t.classList.contains('mid')) fill(t); if (r === 'open') app.setOpen(t.value / 100); else if (r === 'cut') app.setCut({ t: t.value / 100 }); else if (r === 'rpm') { app.motion.s.rpmT = +t.value; if (!app.motion.s.on) app.run(true); else if (!drive.hidden) { const o = ctx.querySelector('[data-r=rpm]'), g = drive.querySelector('[data-r=rpm]'); for (const x of [o, g]) if (x && x !== t) { x.value = t.value; fill(x); } } app.wake(); } else if (r === 'steer') app.car('steer', Math.abs(t.value) < 6 ? 0 : t.value / 100); });
  el.addEventListener('change', (e) => { if (e.target.dataset.r === 'cut') app.refit(); }); // thả thanh cắt ra thì đưa phần còn lại vào giữa khung
  el.addEventListener('dblclick', (e) => { if (e.target.classList.contains('mid')) { e.target.value = 0; app.car('steer', 0); } });
  pane.addEventListener('pointerover', (e) => { const b = e.target.closest('.kid, .card'); if (b) app.hover(app.node(b.dataset.go), 'list'); }); pane.addEventListener('pointerout', (e) => { if (e.target.closest('.kid, .card')) app.hover(null, 'list'); });
  list.addEventListener('pointerover', (e) => { const b = e.target.closest('.row'); if (b) app.hover(app.node(b.dataset.go), 'list'); }); list.addEventListener('pointerleave', () => app.hover(null, 'list'));
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.target.value = ''; band(); e.target.blur(); e.stopPropagation(); } if (e.key === 'Enter') list.querySelector('.res .row')?.click(); });
  let gy = null; const pn = $('.panel'); pn.addEventListener('focusin', (e) => { if (tall.matches && !el.classList.contains('sheet') && !e.target.closest('.grab') && e.target.matches(':focus-visible')) act.sheet(); }); pn.addEventListener('touchstart', (e) => { gy = tall.matches && pn.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true }); pn.addEventListener('touchend', (e) => { if (gy === null) return; const d = e.changedTouches[0].clientY - gy, on = el.classList.contains('sheet'); if ((d > 60 && on) || (d < -40 && !on)) act.sheet(); }, { passive: true });

  return {
    el, $, band, panel, dock, controls, live, strokes, pics, all() { band(); top(); panel(); dock(); controls(); }, shut() { drive.hidden = true; },
    hint(on) { const h = $('.hint'); if (!on && !h.hidden) { h.hidden = true; app.layout(); } },
    dark(v) { const b = $('[data-do=theme]'); b.innerHTML = ic(v ? 'sun' : 'moon'); }, paint(c) { for (const b of el.querySelectorAll('[data-paint]')) b.setAttribute('aria-pressed', b.dataset.paint === c); },
    tip(n, x, y) { if (!n) { tip.classList.remove('on'); return; } const c = n.kids.length ? count(n) : 0; if (tip.n !== n) { tip.n = n; tip.innerHTML = `${esc(n.vi)}${c > 1 ? `<span>Bấm để mở, ${num(c)} chi tiết</span>` : ''}`; } tip.classList.add('on'); const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.min(x + 16, innerWidth - w - 8)}px, ${Math.max(8, y + 20 + h > innerHeight ? y - h - 12 : y + 20)}px)`; },
    mark(n) { for (const b of pane.querySelectorAll('.kid')) b.classList.toggle('on', !!n && b.dataset.go === n.id); },
    sliding, box: $('.labels'), find: () => { el.classList.add('nav'); $('#q').focus(); $('#q').select(); }, closeAll() { if (!drive.hidden) { act.drive(); return true; } if (el.classList.contains('nav')) { el.classList.remove('nav'); return true; } if (el.classList.contains('sheet')) { act.sheet(); return true; } return false; },
  };
}
