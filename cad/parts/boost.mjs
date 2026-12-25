// CỔ XẢ & TURBO TĂNG ÁP
import {
  S, P, V, sin, cos, range, lerp, once, circ, rect, rc, poly, hull2, uni2, sector, ring2, slot, ex, ey, ez, lx, ly, lz, cx, cy, cz, box, bx, ball,
  grp, hull, polar, aim, rod, pipe, sweep, spline, loft, cast, F,
} from '../kernel.mjs';
import { bolt, boltsAt, coil, oring, thread, nut, circlip, impeller } from '../shapes.mjs';
import { N } from '../dsl.mjs';
import { E } from '../spec.mjs';
const X = E.cyl, T = [0, 190, 238];      // tâm trục turbo trong hệ động cơ
const XT = -38, XC = 72;                 // mặt phẳng tua-bin / máy nén
const FL = [XT, 268, T[2] - 47];         // mặt bích nối cổ xả – tua-bin

const runP = (x, z0) => spline([[x, 271, z0], [x, 273, 128], [x * 0.92, 284, 152], [lerp(x, XT, 0.28), 292, 176]], 5), logP = spline([[132, 292, 172], [60, 294, 178], [XT, 296, 184], [-132, 292, 172]], 5), downP = (y) => [[XT, 296, 184], [XT, 280, FL[2]], [XT, y, FL[2]]];
const manG = () => {
  let s = cast(F.u(12, ...X.map((x) => F.path(runP(x, 104), 20)), F.path(logP, 25), F.path(downP(262), 28)), [-170, 170, 266, 326, 104, 232], 4.6, 0.2).and(box(-300, 300, 200, 400, 107, 400), box(-300, 300, FL[1], 400, -300, 400));
  s = s.add(...X.map((x) => ez(hull2(circ(27, x, 271), circ(12, x + 33, 252), circ(12, x - 33, 290)), 107, 118, 1.2)), ey(rect(78, 70, 12, XT, FL[2]), FL[1], FL[1] + 11, 1.4));
  return s.cut(...X.map((x) => pipe(runP(x, 90), 15)), pipe(logP, 19.5), pipe(downP(240), 22, { bend: 40 }), ...X.flatMap((x) => [cz(4.6, 90, 130).at(x + 33, 252), cz(4.6, 90, 130).at(x - 33, 290)]), ...cor.map(([a, b]) => cy(4.6, 200, 300).at(XT + a, 0, FL[2] + b))).crease(60);
};
const cor = [[29, 25], [29, -25], [-29, 25], [-29, -25]];
const shieldG = () => { const c = spline([[124, 256], [130, 300], [160, 328], [200, 330], [218, 322]], 5), side = (d) => c.map(([z, y], i) => { const a = c[Math.max(0, i - 1)], e = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]); return [z - (e[1] - a[1]) / l * d, y + (e[0] - a[0]) / l * d]; }); return ex(new P(poly([...side(-0.6), ...side(0.6).reverse()]).cs), -168, 168, 0).cut(...range(6, (i) => box(-150 + i * 54, -118 + i * 54, 335, 325.4, 180, 187, 0)), box(XT - 46, XT + 46, 300, 340, 196, 240)).crease(30); };

// ───── turbo: gốc = tâm trục, trục dọc X, phía +X là máy nén ─────
// đường tâm vỏ xoắn: Rw = bán kính vành trong, r0→r1 bán kính ống, a0→a0+sw góc quanh trục, xo(r) = độ lệch dọc trục, tail = đoạn ống thẳng nối tiếp
const volute = (Rw, r0, r1, a0, sw, xo, { head = 0, tail = 0, n = 30 } = {}) => {
  const pts = [], rad = [], g = Math.sign(sw), P0 = (r, a) => [xo(r), (Rw + r) * cos(a), (Rw + r) * sin(a)], D0 = (a) => [0, -sin(a) * g, cos(a) * g];
  if (head) range(3, (i) => { pts.push(V.add(P0(r0, a0), V.mul(D0(a0), -head * (3 - i) / 3))); rad.push(r0); });
  for (let i = 0; i <= n; i++) { const f = i / n, r = lerp(r0, r1, f); pts.push(P0(r, a0 + sw * f)); rad.push(r); }
  const e = P0(r1, a0 + sw), d = D0(a0 + sw); if (tail) range(3, (i) => { pts.push(V.add(e, V.mul(d, tail * (i + 1) / 3))); rad.push(r1); });
  return { sdf: (t) => F.path(pts, rad.map((r) => r + t)), hole: (ext = 0) => { const p = [...pts], q = [...rad]; if (head) { p.unshift(V.add(p[0], V.mul(D0(a0), -ext))); q.unshift(r0); } if (tail) { p.push(V.add(p.at(-1), V.mul(d, ext))); q.push(r1); } return sweep(p, range(24, (i) => [cos(i * 15), sin(i * 15)]), { scale: (_, i) => q[i] }); }, end: pts.at(-1), dir: d };
};
// tua-bin: khí vào từ trên xuống ở phía trong (−Z), ống nhỏ dần; máy nén: ống to dần, miệng ra ở đáy chỉ ra ngoài (+Z)
const tbV = volute(26, 21, 5, 270, -330, () => 0, { head: 66 }), cpV = volute(31, 6, 19.5, 505, -325, (r) => r - 5, { tail: 64 });
const tHouse = once(() => {
  const o = F.u(9, F.at(tbV.sdf(5.5), XT, 0, 0), F.cyl('x', 0, 0, XT - 38, XT + 20, 36, 4), F.cyl('x', 0, 0, XT + 8, XT + 22, 45, 4));
  const s = cast(o, [XT - 40, XT + 26, -84, 78, -84, 84], 3.8, 0.15).and(box(-300, XT + 22, -200, 67, -200, 200))
    .add(ey(rect(78, 70, 12, XT, -47), 67, 78, 1.2), ex(hull2(circ(38), circ(9, 44, 26), circ(9, -44, 26), circ(9, 0, -50)), XT - 40, XT - 30, 1.2), cz(9, 26, 60, 1.5).at(XT - 26, 34));
  return s.cut(tbV.hole(40).at(XT), cx(24, XT - 60, XT - 6), cx(27.5, XT - 12, XT + 40), cx(34, XT - 5, XT + 6), ...cor.map(([a, b]) => cy(4.6, 50, 100).at(XT + a, 0, -47 + b)), ...[[44, 26], [-44, 26], [0, -50]].map(([z, y]) => cx(4.4, XT - 60, XT - 20).at(0, y, z)), cx(8, XT - 60, XT - 24).at(0, 34, 30), cz(4.2, 20, 70).at(XT - 26, 34)).crease(60);
});
const cHouse = once(() => {
  const o = F.u(8, F.at(cpV.sdf(3.6), XC, 0, 0), F.cyl('x', 0, 0, XC - 8, XC + 50, 33, 3), F.cyl('x', 0, 0, XC - 10, XC + 4, 50, 3));
  const s = cast(o, [XC - 12, XC + 52, -82, 62, -82, 72], 3.8, 0.15).and(box(XC - 10, 400, -300, 300, -300, 61)).add(cx(35, XC + 44, XC + 49, 1), cz(24.6, 53, 57, 1.2).at(XC + 14.5, -50.5));
  return s.cut(cpV.hole(40).at(XC), cx(27, XC + 13, XC + 99), lx([[XC - 6, 0], [XC - 6, 37], [XC + 1, 37], [XC + 1.4, 26.8], [XC + 4.4, 23.4], [XC + 10, 21.4], [XC + 24, 21.2], [XC + 24, 0]]), cx(47, XC - 30, XC - 6)).crease(58);
});
const tWheel = once(() => grp(lx([[XT - 22, 0], [XT - 22, 5], [XT - 14, 7.5], [XT - 6, 13], [XT + 0.5, 23], [XT + 3, 24.6], [XT + 4.6, 24.6], [XT + 4.6, 9], [XT + 14, 8.4], [XT + 14, 0]], { c: 0.6 }), ex(hexP2(9), XT - 27, XT - 22, 0.5), impeller({ n: 11, hub: [[XT - 21, 5.5], [XT - 12, 8.5], [XT - 5, 13.5], [XT + 2, 24.6]], shr: [[XT - 21, 22.5], [XT - 12, 22.8], [XT - 7.5, 24], [XT - 6, 26]], wrap: 42, t: 1.2, dir: 1 }), lx([[XT + 13, 0], [XT + 13, 7.6], [XT + 22, 7.6], [XT + 22, 5], [XC - 10, 5], [XC - 10, 3.2], [XC + 24, 3.2], [XC + 24, 0]], { c: 0.4 })));
const hexP2 = (af) => new P(circ(af / Math.sqrt(3), 0, 0, 6).cs);
const cWheel = once(() => grp(lx([[XC - 5, 3.3], [XC - 5, 25], [XC - 3.4, 25.4], [XC + 0, 17], [XC + 5, 11.4], [XC + 12, 8], [XC + 19, 6.6], [XC + 20, 3.3]], { c: 0.4 }), impeller({ n: 6, hub: [[XC + 18.5, 6.4], [XC + 8, 9.4], [XC + 1, 16], [XC - 3.4, 25.4]], shr: [[XC + 18.5, 20.3], [XC + 9, 20.6], [XC + 3.4, 22.6], [XC + 0.4, 25.8]], wrap: 58, t: 0.75, split: 0.34, dir: -1 })));
const chra = once(() => {
  let s = lx([[XT + 22, 14], [XT + 22, 44], [XT + 30, 44], [XT + 33, 27], [XT + 44, 24], [XC - 34, 26], [XC - 24, 45], [XC - 15, 45], [XC - 15, 14]], { c: 1.5 }).add(cy(14, 0, 40, 1.5).at(18), box(4, 32, 34, 44, -20, 20, 3), cy(16, -44, 0, 1.5).at(18), box(0, 36, -48, -38, -24, 24, 3), cz(12, -42, 42, 2).at(18, 12));
  return s.cut(cx(8.2, -100, 100), cy(3, 4, 60).at(18), cy(9.5, -60, -8).at(18), cz(7, -60, 60).at(18, 13), cx(13, XT + 20, XT + 26), cx(18, XC - 20, XC - 10), ...[[-15, 0], [15, 0]].map(([d]) => cy(2.8, 30, 60).at(18, 0, d)), ...[[-18, 0], [18, 0]].map(([d]) => cy(3, -60, -30).at(18, 0, d))).crease(50);
});
const vclamp = () => lx([[XC - 25, 45.4], [XC - 27, 49], [XC - 25, 53], [XC - 6, 53], [XC - 4, 49], [XC - 6, 47.4], [XC - 8, 51], [XC - 23, 51]], { c: 0.6, deg: 350, from: 95 }).add(bolt(5, 26, { head: 'hex' }).rx(90).at(XC - 15, 57, 16), box(XC - 21, XC - 9, 50, 62, -9, -6, 0.6), box(XC - 21, XC - 9, 50, 62, 6, 9, 0.6));
const act = { x: 104, y: 74, z: 18 };

export default function () {
  const up = 'engine', sys = 'engine';
  return [
    N('exman', 'Cụm cổ xả', 'Exhaust manifold', { up, sys, ex: [0, 130, 330], view: [0.9, 0.35], d: 'Gom khí cháy từ 4 xi-lanh đưa thẳng vào turbo. Khi chạy nhanh có thể đỏ rực hơn 800 °C.', bad: 'Nứt hoặc hở: tiếng phạch phạch theo ga, mùi khí xả trong khoang máy.' }, [
      N('gasket', 'Gioăng cổ xả', 'Manifold gasket', { mat: 'steelBright', g: () => ez(uni2(...X.map((x) => hull2(circ(27, x, 271), circ(12, x + 33, 252), circ(12, x - 33, 290)))).cut(...X.map((x) => circ(16, x, 271)), ...X.flatMap((x) => [circ(4.8, x + 33, 252), circ(4.8, x - 33, 290)])), 105, 106.6, 0.2), ex: [0, 0, -80], d: 'Chịu nhiệt cao, giữ khí xả không xì ra.', v: 'Thép nhiều lớp – graphite' }),
      N('body', 'Cổ xả', 'Manifold', { mat: 'exhaustHot', g: manG, ex: [0, 0, 0], d: 'Gang đúc chịu nhiệt, ống ngắn để khí còn nóng và mạnh khi tới tua-bin.', v: 'Gang niken hoặc thép không gỉ' }),
      N('nuts', 'Gu-giông và ốc', 'Studs & nuts', { mat: 'copper', g: () => grp(X.flatMap((x) => [[x + 33, 252], [x - 33, 290]]).map(([x, y]) => grp(nut(8, { flange: true }), thread(4, -22, 14)).rx(90).at(x, y, 118))), ex: [0, 0, 80], k: 1, d: 'Ốc đồng để không bị kẹt chết vì nhiệt.', v: 'Thép chịu nhiệt, ốc đồng' }),
      N('shield', 'Tấm chắn nhiệt', 'Heat shield', { mat: 'aluMach', g: shieldG, ex: [0, 130, 40], d: 'Che nhiệt cho dây điện và ống nhựa gần đó.', v: 'Thép tráng nhôm' }),
    ]),
    N('turbo', 'Turbo tăng áp', 'Turbocharger', { up, sys, at: T, ex: [0, 60, 620], view: [0.55, 0.22], d: 'Dùng khí xả bỏ đi để quay máy nén, nhồi thêm không khí vào xi-lanh. Máy 2.0L nhờ vậy mạnh như máy 3.0L.', how: 'Khí xả thổi bánh tua-bin, tua-bin cùng trục với bánh nén ở đầu kia. Trục quay tới 200.000 vòng/phút, nổi trên màng dầu. Khi áp suất đủ, van xả mở cho bớt khí đi tắt.', bad: 'Hú to, khói xanh, mất công suất.', care: 'Thay dầu đúng hạn. Chạy nhanh đường dài xong nên để nổ không tải 1–2 phút rồi mới tắt.', spec: [['Tốc độ tối đa', '~200.000 vòng/phút'], ['Áp suất tăng', '~1 bar']] }, [
      N('thouse', 'Vỏ tua-bin', 'Turbine housing', { mat: 'exhaustHot', x: 1, g: tHouse, ex: [-190, 0, 0], d: 'Vỏ xoắn ốc nhỏ dần, ép khí xả tăng tốc và đập đều vào cánh.', v: 'Gang chịu nhiệt' }),
      N('wheel', 'Bánh tua-bin và trục', 'Turbine wheel & shaft', { mat: 'steelMach', g: tWheel, ex: [-92, 0, 0], d: '11 cánh cong hứng khí xả, hàn liền với trục thép.', v: 'Hợp kim Inconel, trục thép tôi' }),
      N('hshield', 'Đĩa chắn nhiệt', 'Heat shield', { mat: 'steel', g: () => lx([[XT + 14, 9.2], [XT + 14, 33], [XT + 18, 40], [XT + 21, 40], [XT + 21, 38.6], [XT + 18.6, 38.6], [XT + 15.4, 32], [XT + 15.4, 9.2]], { c: 0.3 }), ex: [-52, 0, 0], d: 'Ngăn nhiệt tua-bin lan sang cụm ổ bạc.', v: 'Thép không gỉ' }),
      N('chra', 'Thân giữa (cụm ổ trục)', 'Center housing', { mat: 'castIron', x: 1, g: chra, ex: [0, 0, 0], d: 'Có đường dầu bôi trơn và đường nước làm mát.', v: 'Gang xám' }),
      N('brg', 'Bạc nổi', 'Journal bearings', { mat: 'brass', g: () => grp([2, 32].map((x) => cx(8, x - 4.5, x + 4.5, 0.5, 5.1).cut(polar(4, (a) => cy(1.3, 3, 12).rx(a + 45).at(x))))), ex: [0, 78, 0], d: 'Hai ống đồng xoay lơ lửng giữa hai màng dầu.', v: 'Đồng thau' }),
      N('thrust', 'Bạc chặn', 'Thrust bearing', { mat: 'bronze', g: () => ex(circ(16).cut(circ(6), rect(9, 20, 0, 0, -12)), XC - 22, XC - 18, 0.4).cut(polar(6, (a) => cx(1.6, 0, 99).at(0, 11 * sin(a), 11 * cos(a)))), ex: [46, 0, 0], d: 'Chặn trục không xê dịch dọc.', v: 'Đồng' }),
      N('rings', 'Vòng găng làm kín', 'Piston ring seals', { mat: 'steelDark', g: () => grp(circlip(8.6, 1.2, 1.2, 14).at(XT + 18.4), circlip(8.2, 1.2, 1.2, 14).at(XC - 13)), ex: [70, 0, 0], k: 1, d: 'Giữ dầu không lọt sang hai đầu.', v: 'Gang đặc biệt' }),
      N('backplate', 'Mặt bích lưng', 'Backplate', { mat: 'aluMach', g: () => lx([[XC - 16, 8.6], [XC - 16, 18], [XC - 14.6, 46.6], [XC - 7, 46.6], [XC - 7, 8.6]], { c: 0.8 }).cut(oring(43, 1.5).at(XC - 11)), ex: [94, 0, 0], d: 'Đậy lưng bánh nén.', v: 'Nhôm' }),
      N('cwheel', 'Bánh nén', 'Compressor wheel', { mat: 'aluMach', g: cWheel, ex: [142, 0, 0], d: '6 cánh dài xen 6 cánh ngắn, hút khí ở giữa rồi văng ra mép với tốc độ gần âm thanh.', v: 'Nhôm phay CNC' }),
      N('nut', 'Ốc đầu trục', 'Shaft nut', { mat: 'steelBright', g: () => nut(6, { h: 5.6 }).rz(-90).at(XC + 20.2), ex: [178, 0, 0], k: 1, d: 'Ren ngược chiều quay để càng chạy càng chặt.', v: 'Thép' }),
      N('chouse', 'Vỏ máy nén', 'Compressor housing', { mat: 'aluCast', x: 1, g: cHouse, ex: [250, 0, 0], d: 'Vỏ xoắn ốc to dần, biến tốc độ gió thành áp suất.', v: 'Nhôm đúc' }),
      N('clamp', 'Đai kẹp chữ V', 'V-band clamp', { mat: 'steelBright', g: vclamp, ex: [118, 80, 0], k: 1, d: 'Ép vỏ máy nén vào thân giữa.', v: 'Thép không gỉ' }),
      N('wg', 'Van xả áp', 'Wastegate valve', { mat: 'steel', g: () => grp(cx(11, XT - 28, XT - 24, 0.8).at(0, 34, 30), cx(4, XT - 34, XT - 26, 0.5).at(0, 34, 30), rod([XT - 32, 34, 30], [XT - 26, 34, 50], 3.6), cz(4, 44, 74, 0.6).at(XT - 26, 34), box(XT - 30, XT - 22, 32, 62, 70, 74, 1)), ex: [-190, 60, 70], d: 'Mở lối tắt cho khí xả khi áp suất nạp đã đủ, giữ turbo không quay quá tốc.', v: 'Thép chịu nhiệt' }),
      N('act', 'Bầu điều khiển van xả', 'Wastegate actuator', { ex: [60, 150, 40], d: 'Áp suất nạp đẩy màng cao su, kéo cần mở van xả.' }, [
        N('can', 'Vỏ bầu', 'Canister', { mat: 'gold', g: () => grp(lx([[act.x - 26, 0], [act.x - 26, 20], [act.x - 6, 25], [act.x - 6, 29], [act.x, 29], [act.x, 0]], { c: 1.4 }), lx([[act.x + 0.2, 0], [act.x + 0.2, 29], [act.x + 4, 29], [act.x + 4, 24], [act.x + 14, 18], [act.x + 14, 0]], { c: 1.4 }), cx(4, act.x + 13, act.x + 30, 0.6), box(act.x - 1, act.x + 1.4, -44, -20, -12, 12, 0.5)).at(0, act.y, act.z), ex: [40, 0, 0], d: 'Hai nửa thép mạ kẽm ghép mí.', v: 'Thép mạ' }),
        N('dia', 'Màng cao su', 'Diaphragm', { mat: 'rubber', g: () => lx([[act.x - 2, 0], [act.x - 2, 14], [act.x - 5, 18], [act.x - 1, 27], [act.x + 0.4, 27], [act.x - 3, 18], [act.x - 0.4, 14], [act.x - 0.4, 0]]).at(0, act.y, act.z), ex: [0, 60, 0], d: 'Bị khí nén đẩy lùi.', v: 'Cao su chịu dầu' }),
        N('spr', 'Lò xo', 'Spring', { mat: 'spring', g: () => coil(12, 1.5, 5, 22).rz(90).at(act.x - 2, act.y, act.z), ex: [-40, 60, 0], d: 'Độ cứng quyết định áp suất nạp tối đa.', v: 'Thép lò xo' }),
        N('rod', 'Cần đẩy', 'Rod', { mat: 'steelBright', g: () => grp(rod([act.x - 4, act.y, act.z], [XT - 22, 60, 72], 2.6), cz(5, 68, 76, 0.6).at(XT - 25, 60)), ex: [-60, 0, 0], d: 'Nối màng với tay van.', v: 'Thép' })]),
      N('oilin', 'Ống dầu vào', 'Oil feed line', { mat: 'steelBright', g: () => grp(pipe([[18, 46, 0], [18, 62, 0], [40, 62, -34], [62, 14, -92], [62, -44, -150]], 3.4, { bend: 14 }), cy(6, 60, 66, 0.6).at(18), aim(cy(7, -10, 0, 0.6), [62, -44, -150], [0, 0.7, 0.7]), cy(8, 42, 50, 0.6).at(18)), ex: [0, 110, -90], d: 'Đưa dầu sạch, có áp từ thân máy tới bạc turbo.', v: 'Thép không gỉ' }),
      N('oilout', 'Ống dầu về', 'Oil drain', { mat: 'rubber', g: () => grp(pipe([[18, -48, 0], [22, -84, 0], [66, -132, -26], [94, -184, -68], [96, -222, -112]], 10, { smooth: 7, ri: 7 }), ey(rect(48, 26, 8, 18, 0), -53, -48, 0.8)), ex: [0, -130, 0], d: 'Dầu tự chảy về các-te, vì vậy ống phải to và dốc xuống.', v: 'Cao su chịu nhiệt' }),
    ]),
  ];
}
