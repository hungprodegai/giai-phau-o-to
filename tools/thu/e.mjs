// E: đi hết các câu chuyện bằng nút Tiếp theo.  node e.mjs <thư mục> <tên nhóm> id,id,id
import { open, z } from './lib.mjs';
const [, , S, g, ids] = process.argv, T = await open({ out: S + '/e' + g }), { p } = T;
for (const id of ids.split(',')) {
  await T.hit(`[data-tour=${id}]`); await z(1500); const n = await p.evaluate(() => xe.tour.t.steps.length);
  for (let i = 0; i < n; i++) { const w = await p.evaluate(() => { const s = xe.tour.t.steps[xe.tour.i]; return { go: s.go, mode: s.mode, t: s.t, on: !!s.car?.on, wave: Object.keys(s.wave ?? {})[0], hi: s.hi }; }); await T.calm(w.on || w.wave ? 900 : 2200); const s = await T.st(), h = await T.text('.panel h2'), ok = s.tour === id + i && (s.f === w.go || (w.go === 'xe' && s.f === 'xe')) && s.mode === w.mode && h === w.t && s.on === w.on; T.ok(ok, `${id} ${i + 1}/${n} ${w.t}`, ok ? '' : JSON.stringify([w, s, h])); await T.shot(`${id}${i + 1}`);
    if (i === 1) { await T.hit('[data-do=prev]'); await z(700); T.ok((await T.st()).tour === id + 0, `${id}: nút Trước`); await T.hit('[data-do=next]'); await z(1200); }
    if (i < n - 1) { await T.hit('[data-do=next]'); await z(1300); } else { T.ok((await T.text('[data-do=next]')) === 'Xong', `${id}: bước cuối ghi "Xong"`); await T.hit('[data-do=next]'); await z(1000); const s = await T.st(); T.ok(!s.tour && s.f === 'xe' && !s.on && !s.wave, `${id}: Xong thì về cả xe`, JSON.stringify([s.f, s.on])); } }
}
await T.hit(`[data-tour=${ids.split(',')[0]}]`); await z(900); await T.hit('[data-do=endtour]'); await z(700); const s = await T.st(); T.ok(!s.tour && s.f === 'xe', 'Dấu X thoát giữa chừng'); await T.done();
