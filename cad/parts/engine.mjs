// ĐỘNG CƠ – phần dưới: thân máy, trục khuỷu, pít-tông, dẫn động cam, bôi trơn
import {
  S, P, V, sin, cos, range, lerp, once, circ, rect, rc, poly, hull2, uni2, sector, ring2, slot, ex, ey, ez, lx, ly, lz, cx, cy, cz, box, bx, ball,
  grp, hull, polar, aim, rod, pipe, sweep, spline, loft, cast, F, beltPath, circlePts, rrPts, resample,
} from '../kernel.mjs';
import { bolt, boltsAt, nut, washer, gear, gearP, sprocket, chain, chainPath, belt, coil, oring, oilSeal, circlip, plug, thread, bearing, spline_, hexP } from '../shapes.mjs';
import { N } from '../dsl.mjs';
import { ballBearing } from '../common.mjs';
import { E, CAR, BELL } from '../spec.mjs';

const X = E.cyl, M = E.main, DK = E.deck, R = E.r, L = E.rod, H = E.half;

// ═════════ THÂN MÁY ═════════
export const headBolt = [178, 96, 0, -96, -178].flatMap((x) => [[x, -62], [x, 62]]);
const blockG = () => {
  const f = F.u(16,
    F.box(-H, H, 40, DK, -66, 66, 8), ...X.map((x) => F.cyl('y', x, 0, 60, DK, 64, 6)),
    F.i(10, F.cyl('x', 0, 0, -H, H, 122, 10), F.half([0, -1, 0], 60)),
    F.box(-H, H, -62, -44, -134, 134, 5),
    F.box(-H, -H + 20, -62, 150, -128, 128, 8), F.box(H - 16, H, -62, DK, -96, 96, 6),
    F.box(-H, H, DK - 16, DK, -80, 80, 4), F.box(-H, -H + 34, 132, DK, -77, 77, 7), F.box(H - 34, H, 132, DK, -77, 77, 7));
  const ribs = F.u(5, ...M.slice(1, 4).flatMap((x) => [F.box(x - 6.5, x + 6.5, -50, DK - 10, -92, 92, 6)]), ...X.map((x) => F.box(x - 5.5, x + 5.5, -45, 30, -121, 121, 5)),
    F.box(-H + 8, H - 8, 60, 72, -84, 84, 5.5));
  const boss = F.u(8,
    F.cyl('z', -10, 58, -112, -70, 17, 3), F.cyl('z', 70, 58, -112, -70, 17, 3), F.cyl('z', -10, 58, 70, 112, 17, 3), F.cyl('z', 70, 58, 70, 112, 17, 3), // chân máy
    F.cyl('z', -78, 26, -134, -80, 34, 4), // đế lọc dầu
    F.cyl('z', 110, 135, 60, 88, 12, 2));
  const bell = F.i(6, F.cyl('x', 6, 0, -H, -H + 15, 193, 3), F.half([0, -1, 0], 60), F.half([0, 1, 0], 150));
  // hốc cho máy đề nằm lọt vào sườn máy
  const st = F.u(6, F.cyl('x', 33, 148.9, -H - 40, -92, 42, 4), F.box(-H - 40, -92, -9, 75, 148.9, 300, 4), F.cyl('x', 85, 148.9, -H - 40, -92, 28, 4), F.box(-H - 40, -92, 57, 113, 148.9, 300, 4), F.box(-H - 40, -H + 17, -29, 111, 118, 300, 9), F.box(-H - 40, -H + 17, -29, 20, 101, 300, 9), F.cyl('x', 105, 172, -H - 40, -H + 17, 27, 4));
  const all = F.d(5, F.u(9, f, ribs, boss, bell), st);
  let s = cast(all, [-H, H, -64, DK, -198, 198], 4.2, 0.22);
  s = s.and(box(-H, H, -62, DK, -300, 300));
  const jacket = jacketP(0);
  const cav = X.map((x) => hull(cx(98, x - 35, x + 35, 6), box(x - 35, x + 35, -70, -40, -112, 112, 4)).and(box(-300, 300, -80, 78, -200, 200)));
  return s.cut(
    ...X.map((x) => cy(E.bore / 2, -20, DK + 1).at(x)), ...X.map((x) => ly([[DK - 1.4, 0], [DK - 1.4, 43], [DK + 0.1, 44.6], [DK + 0.1, 0]]).at(x)),
    ey(jacket, 104, DK + 1), ...cav,
    cx(30.5, -H - 1, H + 1), ...M.map((x) => box(x - 14, x + 14, -70, 0, -58, 58)), ...M.flatMap((x) => [44, -44].map((z) => cy(5.6, -60, 27).at(x, 0, z))), box(H - 60, H + 1, 121, 187, -97, -83.9),
    ...headBolt.map(([x, z]) => cy(5.6, 118, DK + 1).at(x, 0, z)),
    ...headBolt.map(([x, z]) => ly([[DK - 1, 0], [DK - 1, 5.6], [DK + 0.1, 7], [DK + 0.1, 0]]).at(x, 0, z)),
    ...[96, 0, -96].flatMap((x) => [cz(17, 58, 90).at(x + 48, 158), cz(17, -90, -58).at(x - 48 + 96 * 0, 158)]),
    ...[-10, 70].flatMap((x) => [cz(6, 90, 114).at(x, 58), cz(6, -114, -90).at(x, 58)]),
    cz(11, -136, -100).at(-78, 26), ez(ring2(27, 21).at(-78, 26), -135, -126), cx(41, -H - 1, -H + 14),
    ...BELL.map((a) => cx(5.5, -H - 1, -H + 16).at(0, 6 + 183 * sin(a), 183 * cos(a))),
    ...range(7, (i) => grp(cy(3.4, -70, -40).at(-180 + i * 60, 0, 126), cy(3.4, -70, -40).at(-180 + i * 60, 0, -126))),
  ).crease(50);
};
/** áo nước: khe rỗng rộng 10 mm bọc quanh cả hàng xi-lanh */
const jacketP = (o) => uni2(X.map((x) => circ(58.6 - o, x, 0))).cut(uni2(X.map((x) => circ(48.6 + o, x, 0)))).and(rc(o - 191, -70, 191 - o, 70)); // chặn hai đầu để không thủng mặt trước và mặt sau thân máy
const waterG = () => ey(jacketP(0.35), 104.6, DK - 1.5, 1).add(...[96, 0, -96].flatMap((x) => [cz(16.4, 50, 76.4, 0.6).at(x + 48, 158), cz(16.4, -76.4, -50, 0.6).at(x - 48, 158)])).crease(40);
const capG = () => {
  const p = poly([[-57, -1], [-57, -20, 6], [-44, -52, 10], [44, -52, 10], [57, -20, 6], [57, -1]]).cut(circ(30.5));
  const c = ex(p, -12, 12, 1.4).cut(cy(6, -60, 0).at(0, 0, 44), cy(6, -60, 0).at(0, 0, -44), box(-3, 3, -54, -48, -30, 30, 1));
  return grp(M.map((x) => c.at(x)));
};
const shell = (ro, ri, w, up) => lx([[-w / 2, ri], [-w / 2, ro], [w / 2, ro], [w / 2, ri]], { c: 0.5, deg: 180, from: up ? 0 : 180 }).cut(cx(2.4, -50, 50).rz(90).at(0, up ? 0 : 999, 0));

// ═════════ TRỤC KHUỶU ═════════
const web = (pin) => hull2(circ(30, 0, R), circ(35)).add(sector(0, 76, 205, 335).soft(5)).cut(circ(9, 0, R - 2)).fill(8);
const crankG = once(() => {
  const parts = [];
  M.forEach((x) => parts.push(cx(E.jm, x - 14, x + 14)));
  X.forEach((x, i) => {
    const a = E.phase[i], w = web(), t0 = 13, t1 = 34.5;
    parts.push(cx(E.jr, x - t0 - 1, x + t0 + 1).at(0, R).rx(a), ex(w, x - t1, x - t0, 2.4).rx(a), ex(w, x + t0, x + t1, 2.4).rx(a),
      cx(E.jr + 2.6, x - t0 - 0.01, x - t0 + 1.6, 0.8).at(0, R).rx(a), cx(E.jr + 2.6, x + t0 - 1.6, x + t0 + 0.01, 0.8).at(0, R).rx(a));
  });
  parts.push(lx([[200, 0], [200, 24], [216, 24], [216, 19], [292, 19], [292, 0]], { c: 1.2 }), lx([[-206, 0], [-206, 40], [-212, 40], [-212, 45], [-228, 45], [-228, 0]], { c: 1.5 }));
  let s = parts[0].add(parts.slice(1));
  return s.cut(...M.map((x) => cy(2.6, 10, 40).at(x)), ...X.map((x, i) => cy(2.6, 0, 40).at(x, R).rx(E.phase[i])),
    cx(12, -230, -214, 0.6), ...polar(8, (a) => cx(4.6, -230, -205).at(0, 33 * sin(a), 33 * cos(a))), cx(6, 262, 294), box(222, 290, 16, 21, -3, 3)).crease(46);
});

// ═════════ PÍT-TÔNG & THANH TRUYỀN (gốc = tâm chốt pít-tông) ═════════
const pistonG = once(() => {
  const r = 42.9, g = (y0, y1, d) => [[y0, r], [y0, r - d], [y1, r - d], [y1, r]];
  let s = ly([[-25, 36.5], [-25, r - 0.2], ...g(11.6, 14.8, 3.6), ...g(18.6, 20.4, 3.4), ...g(24.4, 26, 3.4), [32, r - 0.3], [32, 0], [23, 0], [20, 26], [8, 35], [-4, 37]], { c: 0.35, seg: 96 });
  const bossP = hull2(circ(15.5), rect(24, 16, 0, 0, 14));
  s = s.add(ex(bossP, 13, 36, 1).and(cy(41, -30, 30)), ex(bossP, -36, -13, 1).and(cy(41, -30, 30)));
  // vát hai bên hông, bệ chốt, túi tránh xu-páp, lòng chảo
  s = s.cut(box(33, 60, -40, 9, -60, 60, 0), box(-60, -33, -40, 9, -60, 60, 0));
  s = s.add(ex(circ(15.5).cut(rect(60, 60, 0, 0, 44)), 13, 36, 1), ex(circ(15.5).cut(rect(60, 60, 0, 0, 44)), -36, -13, 1));
  s = s.cut(cx(11, -60, 60), cx(12.2, 31.4, 33.4), cx(12.2, -33.4, -31.4),
    new S(ball(120, 48).ms).at(0, 148.6).and(cy(30, 20, 40)),
    ...[[19, -21], [-19, -21]].map(([x, z]) => cy(17.5, 0, 12).rx(-20).at(x, 30.6, z)), ...[[19, 21], [-19, 21]].map(([x, z]) => cy(15, 0, 12).rx(20).at(x, 30.9, z)),
    ...polar(8, (a) => cx(1.5, 34, 44).ry(a).at(0, 13.2)));
  return s.crease(40);
});
const ringG = (y0, y1, ri, gap) => ly([[y0, ri], [y0, 43], [y1, 43], [y1, ri]], { c: 0.25, seg: 96, deg: 360 - gap });
const oilExp = () => grp(polar(48, (a, i) => bx(3.2, 1.9, 2.6, 0.3).at(0, i % 2 ? 0.35 : -0.35, 41).ry(a)), cy(40.5, 12.6, 13.8, 0, 39.7).at(0, -13.2)).at(0, 13.2);
const pinG = once(() => cx(11, -31, 31, 0.8, 6.4));
const clipG = once(() => grp([32.4, -32.4].map((x) => ex(sector(10.4, 11.9, 25, 335), x - 0.8, x + 0.8, 0.2))));
const rodP = () => {
  const beam = poly([[-11.5, 0], [-17, -108, 20], [-33, -L + 4, 6], [33, -L + 4, 6], [17, -108, 20], [11.5, 0]]);
  return { beam, small: circ(17.5), big: circ(35.5, 0, -L).add(rect(84, 34, 4, 0, -L)) };
};
const rodHalf = () => {
  const { beam, small, big } = rodP();
  let s = ex(beam.add(circ(16)).fill(10), -9, 9, 1.6).add(ex(small, -12.5, 12.5, 1.2), ex(big, -12.2, 12.2, 1.2));
  const rec = poly([[-6.6, -20, 5], [-9.8, -106, 5], [9.8, -106, 5], [6.6, -20, 5]]);
  s = s.cut(ex(rec, 3.4, 12, 0), ex(rec, -12, -3.4, 0), cx(12.6, -20, 20), cx(26, -20, 20).at(0, -L));
  return s;
};
const rodUp = once(() => rodHalf().and(box(-30, 30, -L, 60, -60, 60)).cut(cy(4.6, -L - 1, -L + 30).at(0, 0, 33), cy(4.6, -L - 1, -L + 30).at(0, 0, -33)).crease(44));
const rodCap = once(() => rodHalf().and(box(-30, 30, -L - 60, -L, -60, 60)).add(ex(rect(52, 8, 3, 0, -L - 34), -9, 9, 1)).cut(cx(26, -20, 20).at(0, -L), cy(4.7, -L - 60, -L + 1).at(0, 0, 33), cy(4.7, -L - 60, -L + 1).at(0, 0, -33)).crease(44));
const pistonAsm = (i) => N(`piston${i + 1}`, `Pít-tông – thanh truyền số ${i + 1}`, `Piston & rod assembly ${i + 1}`, {
  at: [X[i], R + L, 0], ex: [0, 330, 0],
  d: 'Biến sức ép của khí cháy thành lực quay trục khuỷu. Pít-tông chạy lên xuống trong xi-lanh, thanh truyền nối nó với trục khuỷu.',
  how: 'Khí cháy đẩy pít-tông xuống với lực tới vài tấn. Thanh truyền đẩy lệch tâm trục khuỷu nên chuyển động thẳng thành chuyển động quay. Ở 6.000 vòng/phút, mỗi pít-tông lên xuống 100 lần trong một giây.',
  bad: 'Máy yếu, hao dầu, khói xanh (xéc-măng mòn) hoặc gõ "cộc cộc" theo ga (bạc biên mòn).',
  care: 'Thay dầu đúng hạn là cách rẻ nhất để giữ cụm này bền.',
  spec: [['Đường kính nòng', '86 mm'], ['Hành trình', '86 mm'], ['Chiều dài thanh truyền', '146 mm']],
}, [
  N('ring1', 'Xéc-măng khí số 1', 'Top compression ring', { mat: 'chrome', g: r1(), ex: [0, 118, 0], d: 'Bịt kín khí cháy không lọt xuống dưới và truyền nhiệt từ pít-tông sang thành xi-lanh.', v: 'Thép mạ crôm hoặc phủ molypden', bad: 'Mòn hoặc gãy làm máy tụt áp suất nén, yếu và khó nổ.' }),
  N('ring2', 'Xéc-măng khí số 2', 'Second ring', { mat: 'castIron', g: r2(), ex: [0, 92, 0], d: 'Giữ phần khí lọt qua vòng số 1 và gạt bớt dầu trên thành xi-lanh.', v: 'Gang xám' }),
  N('oilring', 'Xéc-măng dầu', 'Oil control ring', { ex: [0, 64, 0], d: 'Bộ ba vòng mỏng gạt dầu thừa trên thành xi-lanh trả về các-te. Hỏng là máy ăn dầu, xả khói xanh.' }, [
    N('rail1', 'Vòng gạt trên', 'Upper rail', { mat: 'chrome', g: rl(1), ex: [0, 22, 0], d: 'Lá thép mỏng gạt dầu khi pít-tông đi xuống.', v: 'Thép mạ crôm' }),
    N('exp', 'Vòng đàn hồi', 'Expander', { mat: 'steel', g: oe(), ex: [0, 0, 0], d: 'Lò xo lượn sóng, vừa tách vừa ép hai vòng gạt ra sát thành xi-lanh.', v: 'Thép lò xo' }),
    N('rail2', 'Vòng gạt dưới', 'Lower rail', { mat: 'chrome', g: rl(0), ex: [0, -22, 0], d: 'Cùng vòng trên gạt sạch màng dầu.', v: 'Thép mạ crôm' }),
  ]),
  N('body', 'Pít-tông', 'Piston', { mat: 'aluMach', g: pistonG, ex: [0, 0, 0], d: 'Đỉnh pít-tông hứng trực tiếp ngọn lửa hơn 2.000 °C và lực nổ. Ba rãnh trên thân để lắp xéc-măng, bốn vết lõm trên đỉnh để tránh xu-páp.', v: 'Hợp kim nhôm – silic: nhẹ và dẫn nhiệt nhanh', bad: 'Thủng hoặc nứt đỉnh khi máy bị kích nổ hay quá nhiệt.' }),
  N('pin', 'Chốt pít-tông (ắc)', 'Wrist pin', { mat: 'chrome', g: pinG, ex: [74, 0, 0], d: 'Khớp bản lề nối pít-tông với đầu nhỏ thanh truyền. Rỗng ruột cho nhẹ.', v: 'Thép thấm cacbon, mài bóng' }),
  N('clips', 'Phanh hãm chốt', 'Pin circlips', { mat: 'steelDark', g: clipG, ex: [112, 0, 0], k: 1, d: 'Hai vòng lò xo giữ chốt không trượt ra cào xước xi-lanh.', v: 'Thép lò xo' }),
  N('bushing', 'Bạc đầu nhỏ', 'Small-end bushing', { mat: 'bronze', g: sbG, ex: [0, -34, 0], rod: 1, d: 'Lớp lót đồng cho chốt xoay trơn trong đầu nhỏ thanh truyền.', v: 'Đồng thanh' }),
  N('rod', 'Thanh truyền (tay biên)', 'Connecting rod', { mat: 'steelForged', g: rodUp, ex: [0, -72, 0], rod: 1, d: 'Truyền lực từ pít-tông xuống trục khuỷu. Thân có mặt cắt chữ I: nhẹ mà không cong khi bị nén hàng tấn.', v: 'Thép rèn', bad: 'Gãy tay biên sẽ đâm thủng thân máy, coi như hỏng cả động cơ.' }),
  N('shellU', 'Bạc biên trên', 'Upper rod bearing', { mat: 'bearingShell', g: bsU, ex: [0, -104, 0], rod: 1, d: 'Nửa bạc lót mỏng chịu lực nén. Trục nổi trên màng dầu chứ không chạm bạc.', v: 'Thép tráng hợp kim nhôm – thiếc' }),
  N('shellL', 'Bạc biên dưới', 'Lower rod bearing', { mat: 'bearingShell', g: bsL, ex: [0, -136, 0], rod: 1, d: 'Nửa bạc lót phía nắp biên.', v: 'Thép tráng hợp kim nhôm – thiếc' }),
  N('cap', 'Nắp biên', 'Rod cap', { mat: 'steelForged', g: rodCap, ex: [0, -164, 0], rod: 1, d: 'Ôm nửa dưới cổ biên trục khuỷu. Mỗi nắp chỉ khớp với đúng thanh truyền của nó.', v: 'Thép rèn' }),
  N('bolts', 'Bu-lông biên', 'Rod bolts', { mat: 'steelDark', g: rbG, ex: [0, -208, 0], rod: 1, d: 'Hai bu-lông chịu lực giật lớn nhất trong máy. Đã tháo ra là phải thay mới.', v: 'Thép hợp kim cường độ 12.9' }),
]);
const r1 = once(() => ringG(24.45, 25.95, 39.6, 3)), r2 = once(() => ringG(18.65, 20.35, 39.6, 3)), rlA = [once(() => ringG(11.7, 12.2, 40, 3)), once(() => ringG(14.2, 14.7, 40, 3))], rl = (i) => rlA[i](), oe = once(oilExp);
const sbG = once(() => cx(12.6, -12.3, 12.3, 0.4, 11.05));
const bsU = once(() => shell(26, 24.2, 21, true).at(0, -L)), bsL = once(() => shell(26, 24.2, 21, false).at(0, -L));
const rbG = once(() => grp([33, -33].map((z) => bolt(8.6, 52, { head: 'flange', thr: 20 }).rx(180).at(0, -L - 17, z))));

// ═════════ DẪN ĐỘNG CAM ═════════
const PZ = 9.525, SPX = 219, cp = beltPath([[0, 0, 28.93], [E.camZ, E.camY, 57.66], [-E.camZ, E.camY, 57.66]], 9);
const guideG = (side) => {
  // thanh dẫn hướng cong ôm nhánh xích
  const pts = side > 0 ? [[37, 40], [50, 120], [72, 220], [105, 292], [119, 316]] : [[-37, 40], [-52, 120], [-76, 220], [-108, 292], [-121, 316]];
  const c = spline(pts.map(([z, y]) => [0, y, z]), 5), s = side;
  const mk = (a, b, x0, x1) => {
    const top = c.map((p, i) => { const q = c[Math.max(0, i - 1)], r = c[Math.min(c.length - 1, i + 1)], t = V.norm(V.sub(r, q)); return [p[2] + t[1] * a * s, p[1] - t[2] * a * s]; });
    const bot = c.map((p, i) => { const q = c[Math.max(0, i - 1)], r = c[Math.min(c.length - 1, i + 1)], t = V.norm(V.sub(r, q)); return [p[2] + t[1] * b * s, p[1] - t[2] * b * s]; }).reverse();
    return ex(new P(poly([...top, ...bot]).cs), x0, x1, 0.8);
  };
  return { pad: mk(0, 4, SPX - 9, SPX + 9), arm: mk(4, 14, SPX - 6, SPX + 6).add(cx(10, SPX - 8, SPX + 8, 1).at(0, side > 0 ? 312 : 46, side > 0 ? 128 : -46)).cut(cx(4.5, 180, 260).at(0, side > 0 ? 312 : 46, side > 0 ? 128 : -46)) };
};
const gR = once(() => guideG(1)), gL = once(() => guideG(-1));
const coverOut = poly([[-108, -80, 8], [108, -80, 8], [112, 40, 40], [100, 150, 60], [149, 300, 30], [151, 433, 30], [-151, 433, 30], [-149, 300, 30], [-100, 150, 60], [-112, 40, 40]]);
const pumpOut = () => circ(56).add(rect(40, 70, 10, 46, -34), rect(30, 40, 8, -44, 26)).fill(10);
const covPer = once(() => resample(coverOut.off(-6).polys()[0], 18).pts.map((q, i) => (i === 2 ? [-134.5, 276] : i === 3 ? [-108.8, 196] : q))); // hai bu-lông né bộ căng xích
const coverG = () => {
  const inn = coverOut.off(-11).soft(8);
  let s = ex(coverOut, 203, 244, 2.5).cut(ex(inn, 200, 238, 0));
  s = s.add(cx(40, 236, 254, 2), cx(24, 236, 250, 2).at(0, 150, 20), ...[[60, 80, 9], [-60, 80, 9], [0, 230, 12]].map(([z, y, r]) => cx(r, 236, 250, 1.5).at(0, y, z)),
    ex(uni2(slot(0, 40, 0, 400, 3), slot(-30, 30, -112, 390, 3), slot(30, 30, 112, 390, 3), slot(-92, 200, 92, 200, 3), slot(-110, 310, 110, 310, 3)).and(inn.off(4)), 243, 249, 1.4),
    cx(56, 238, 256, 2).at(0, E.camY, -E.camZ), ex(pumpOut().off(7), 238, 251.4, 2));
  const per = covPer(); s = s.add(box(SPX - 13, SPX + 13, 204, 268, -138, -110, 2).cut(ex(inn, 200, 238, 0)));
  s = s.add(...per.map(([z, y]) => cx(8, 203, 246, 1).at(0, y, z)));
  return s.cut(box(SPX - 10.3, SPX + 10.3, 220.7, 251.3, -150, -95), [259, 213].map((y) => cz(2.6, -142, -118).at(SPX, y)), cx(26, 190, 260), cx(30, 246, 260), ...per.map(([z, y]) => cx(3.4, 190, 260).at(0, y, z)), cx(30, 253.6, 262).at(0, E.camY, -E.camZ), cx(52, 236, 251).at(0, E.camY, -E.camZ), ex(pumpOut().off(1.8), 230, 247.8), box(202, 221, 122, 186, -112, -83.6)).crease(46);
};
const coverBolts = () => boltsAt(covPer().map((q) => [246, q[1], q[0]]), 6, 40, {}, [1, 0, 0]);
const phaser = () => {
  const rot = polar(4, (a) => sector(18, 39, a - 14, a + 14)), stat = polar(4, (a) => sector(26, 46, a + 24, a + 66));
  return {
    sprocket: once(() => sprocket(38, PZ, SPX - 3.6, SPX + 3.6, { bore: 14 }).cut(polar(4, (a) => cx(3, 200, 240).at(0, 43 * sin(a + 45), 43 * cos(a + 45))))),
    stator: once(() => ex(ring2(50, 40).add(...stat).fill(1.5), SPX + 4, SPX + 24, 0.8).cut(polar(4, (a) => cx(3, 200, 260).at(0, 43 * sin(a + 45), 43 * cos(a + 45))))),
    rotor: once(() => ex(circ(25).add(...rot).fill(2).cut(circ(9)), SPX + 4.5, SPX + 23.5, 0.8)),
    cover: once(() => cx(50, SPX + 24.2, SPX + 28, 0.8, 14).cut(polar(4, (a) => cx(3, 200, 260).at(0, 43 * sin(a + 45), 43 * cos(a + 45))))),
  };
};
const PH = phaser();

// ═════════ BÔI TRƠN ═════════
const panG = () => {
  const out = F.u(22, F.box(-H, H, -112, -40, -112, 112, 14), F.box(-H, 6, -178, -60, -104, 104, 22));
  const inn = F.u(20, F.box(-H + 6, H - 6, -106, 0, -106, 106, 10), F.box(-H + 6, 0, -172, -50, -98, 98, 18));
  const rib = rc(-110, -185, 110, -84, 24).cut(rc(-101, -175, 101, -40, 18));
  let s = cast(F.d(3, out, inn), [-H, H, -182, -62, -116, 116], 5, 0.26).and(box(-H, H, -190, -63, -200, 200));
  s = s.add(range(7, (i) => ex(rib, -189 + i * 27, -184.5 + i * 27, 1.2)));
  s = s.add(ey(rc(-H, -136, H, 136, 10).cut(rc(-H + 9, -104, H - 9, 104, 8)), -70, -63, 1.2));
  return s.add(cz(15, -104.6, -92, 1.5).at(-150, -150)).cut(cz(7, -110, -70).at(-150, -150), ...range(7, (i) => grp(cy(3.6, -80, -50).at(-180 + i * 60, 0, 126), cy(3.6, -80, -50).at(-180 + i * 60, 0, -126)))).crease(56);
};
// bơm rô-to (gerotor): rô-to trong 6 đỉnh, rô-to ngoài 7 hốc
const lobes = (n, r, a) => new P(poly(range(n * 16, (i) => { const t = 360 * i / (n * 16), q = r + a * cos(n * t); return [q * cos(t), q * sin(t)]; })).cs);
const rotorIn = once(() => ex(lobes(6, 29.5, 4.4), 230.5, 239.5, 0.3).cut(cx(19.2, 200, 260)));
const rotorOut = once(() => ex(circ(46).cut(lobes(7, 34, 4.4)), 230.5, 239.5, 0.3).crease(30));
const pumpHouse = once(() => ex(pumpOut(), 226, 242, 1.6).cut(cx(46.3, 230, 260).at(0, 4.4), cx(20, 200, 260), ex(sector(24, 40, 20, 150), 227.6, 231), ex(sector(24, 40, 200, 330), 227.6, 231), cz(7, 20, 90).at(234, -54), ...[[60, -58], [32, -10], [58, 10], [-52, 40], [-52, 12]].map(([z, y]) => cx(3.4, 200, 260).at(0, y, z))));
const pumpCover = once(() => ex(circ(53).add(rect(34, 60, 8, 44, -30)).fill(8), 242.4, 246.4, 0.8).cut(cx(24, 200, 260), ...polar(6, (a) => cx(3, 200, 260).at(0, 49.5 * sin(a), 49.5 * cos(a)))));
const pickup = () => grp(pipe([[234, -54, 74], [234, -80, 74], [150, -92, 60], [-60, -120, 20], [-96, -150, 0]], 9, { ri: 7.4, bend: 26 }), ly([[-168, 38], [-152, 34], [-146, 12], [-146, 7.5], [-150, 7.5], [-154, 31], [-168, 35.6]]).at(-96), rectPlate());
const rectPlate = () => ex(rect(30, 26, 5, 74, -54), 229, 233, 0.6).cut(cx(7.4, 200, 260).at(0, -54, 74));
const strainer = () => { const hs = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (i * i + j * j < 28) hs.push(rect(4.6, 4.6, 0, i * 6, j * 6)); return ey(circ(36).cut(hs), -169, -168).at(-96); };
// lọc dầu (dọc trục −Z, gốc ở đế lọc)
const OF = {
  can: once(() => lz([[0, 37], [-4, 38], [-84, 38], [-94, 33], [-97, 20], [-97, 0], [-96, 0], [-96, 20], [-93, 32], [-84, 37], [-4, 37]], { c: 0 }).add(...polar(12, (a) => bx(3, 5, 22, 1).at(37.4 * cos(a), 37.4 * sin(a), -80)))),
  base: once(() => cz(37, -7, -3, 1).cut(cz(9.5, -10, 0), polar(8, (a) => cz(4, -10, 0).at(20 * cos(a), 20 * sin(a)))).add(cz(12, -13, -4, 0.5, 9.5))),
  seal: once(() => lz(range(12, (i) => [-1.4 + 2.6 * cos(i * 30), 31 + 2.6 * sin(i * 30)]))),
  anti: once(() => lz([[-15, 10], [-15, 13], [-10, 28], [-8.4, 29], [-8.4, 27], [-11, 14], [-11, 10]])),
  paper: once(() => { const n = 52, o = [], q = []; for (let i = 0; i < n; i++) { const a = 360 * i / n, h = 180 / n; o.push([33 * cos(a - 0.7), 33 * sin(a - 0.7)], [33 * cos(a + 0.7), 33 * sin(a + 0.7)], [17.5 * cos(a + h - 1), 17.5 * sin(a + h - 1)], [17.5 * cos(a + h + 1), 17.5 * sin(a + h + 1)]); } return ez(new P(poly(o).cs).cut(circ(16.2)), -76, -19).crease(20); }),
  tube: once(() => cz(15.4, -77, -18, 0.3, 14.6).cut(polar(8, (a) => range(6, (j) => cx(2.6, 0, 40).rz(a + (j % 2) * 22.5).at(0, 0, -25 - j * 9.4))))),
  caps: once(() => grp(cz(34.5, -79, -76.5, 0.5, 6), cz(34.5, -18.5, -16.5, 0.5, 14))),
  bypass: once(() => grp(cz(11, -84, -79, 0.6), coil(6, 0.9, 5, 9).rx(-90).at(0, 0, -84), cz(8.5, -94, -92.6, 0.3))),
};
const FP = [-78, 26, -134];

// ═════════ PULY GIẢM CHẤN ═════════
const DX = E.beltX;
const dampRing = once(() => { const g = [[DX - 13, 60], [DX - 13, 74]]; for (let i = 0; i < 6; i++) { const a = DX - 11 + i * 3.6; g.push([a, 74], [a + 1.8, 70.6]); } g.push([DX + 10.6, 74], [DX + 13, 74], [DX + 13, 60]); return lx(g, { c: 0.2 }).crease(28); });
const dampRub = once(() => cx(59.9, DX - 12.5, DX + 12.5, 0.3, 55));
const dampHub = once(() => lx([[DX - 13, 54.9], [DX + 13, 54.9], [DX + 13, 47], [DX + 3, 45], [DX + 3, 30], [DX + 9, 28], [DX + 9, 19.1], [DX - 38, 19.1], [DX - 38, 25.8], [DX - 8, 25.8], [DX - 6, 45], [DX - 13, 47]], { c: 1 }).cut(polar(5, (a) => cx(7, DX - 20, DX + 20, 0).at(0, 37 * sin(a), 37 * cos(a)))));

export default function () {
  return N('engine', 'Cụm động cơ', 'Engine assembly', {
    at: CAR.engine, sys: 'engine',
    d: 'Trái tim của xe: đốt hỗn hợp xăng – không khí trong 4 xi-lanh để tạo lực quay. Đây là máy xăng 2.0L, 4 xi-lanh thẳng hàng, 16 xu-páp, tăng áp.',
    how: 'Mỗi xi-lanh lặp lại 4 kỳ: hút – nén – nổ – xả. Bốn xi-lanh nổ lần lượt theo thứ tự 1-3-4-2, nên lúc nào cũng có một pít-tông đang sinh lực. Bấm "Nổ máy" rồi kéo thanh bóc tách để thấy từng chi tiết chuyển động.',
    bad: 'Đèn cá vàng sáng, máy rung giật, khói lạ, nước làm mát hoặc dầu hụt nhanh.',
    care: 'Thay dầu và lọc dầu mỗi 5.000–10.000 km, kiểm tra nước làm mát hằng tháng.',
    spec: [['Dung tích', '1.998 cc'], ['Cấu hình', 'I4, DOHC 16 van, tăng áp'], ['Nòng × hành trình', '86 × 86 mm'], ['Thứ tự nổ', '1 – 3 – 4 – 2']],
  }, [
    // ── thân máy
    N('block', 'Cụm thân máy', 'Cylinder block assembly', { ex: [0, 0, 0], d: 'Khung xương của động cơ: chứa 4 xi-lanh, đỡ trục khuỷu và là chỗ bắt mọi bộ phận khác.', how: 'Quanh mỗi xi-lanh có áo nước làm mát (khe rỗng nhìn thấy từ mặt trên). Dầu bôi trơn chạy trong các đường khoan ngầm tới từng ổ trục.', bad: 'Nứt thân máy vì quá nhiệt hoặc nước đóng băng: nước lẫn vào dầu, dầu đục như cà phê sữa.', spec: [['Khoảng cách tâm xi-lanh', '96 mm'], ['Số ổ trục chính', '5']] }, [
      N('casting', 'Thân máy (lốc máy)', 'Cylinder block', { mat: 'castIron', g: blockG, ex: [0, 0, 0], d: 'Khối gang đúc liền, bốn lỗ xi-lanh được mài bóng có vân chéo để giữ màng dầu.', v: 'Gang xám hoặc hợp kim nhôm' }),
      N('water', 'Nước trong áo nước', 'Coolant in the jacket', { mat: 'coolant', g: waterG, ex: [0, 330, 0], d: 'Đây là phần nước chảy trong khe rỗng quanh bốn xi-lanh. Bình thường nằm kín bên trong, bóc tách ra mới thấy hình dạng của nó.', how: 'Lửa trong xi-lanh nóng khoảng 2.000 °C. Nước chảy sát vách mang nhiệt ra két nước, nhờ vậy vách chỉ nóng khoảng 150 °C.', v: 'Nước pha chất chống gỉ' }),
      N('plugs', 'Nút chống đông (nút nước)', 'Core plugs', { mat: 'brass', g: () => grp([144, 48, -48].map((x) => lz([[77, 0], [77, 16.9], [84, 16.9], [84, 15], [79, 15], [79, 0]], { c: 0.6 }).at(x, 158)), [48, -48, -144].map((x) => lz([[-77, 0], [-77, 16.9], [-84, 16.9], [-84, 15], [-79, 15], [-79, 0]], { c: 0.6 }).at(x, 158))), ex: [0, 0, 150], k: 1, d: 'Bịt các lỗ công nghệ khi đúc áo nước. Nếu nước đóng băng, nút bật ra trước để cứu thân máy khỏi nứt.', v: 'Đồng thau hoặc thép mạ' }),
      N('bearU', 'Bạc cổ trục chính trên', 'Upper main bearings', { mat: 'bearingShell', g: () => grp(M.map((x) => shell(30.4, 27.7, 23, true).at(x))), ex: [0, -92, 0], d: 'Năm nửa bạc lót phía thân máy, có rãnh và lỗ dẫn dầu vào trục khuỷu.', v: 'Thép tráng hợp kim nhôm – thiếc' }),
      N('bearL', 'Bạc cổ trục chính dưới', 'Lower main bearings', { mat: 'bearingShell', g: () => grp(M.map((x) => shell(30.4, 27.7, 23, false).at(x))), ex: [0, -140, 0], d: 'Năm nửa bạc phía nắp, chịu lực nổ đè xuống.', v: 'Thép tráng hợp kim nhôm – thiếc' }),
      N('thrust', 'Căn dọc trục', 'Thrust washers', { mat: 'bronze', g: () => grp([-13, 13].map((x) => ex(sector(29, 40, 5, 175), x - 1, x + 1, 0.3))), ex: [0, -92, 70], k: 1, d: 'Chặn trục khuỷu xê dịch trước sau, nhất là khi đạp côn.', v: 'Hợp kim đồng' }),
      N('caps', 'Nắp ổ trục chính', 'Main bearing caps', { mat: 'castIron', g: capG, ex: [0, -205, 0], d: 'Ôm nửa dưới trục khuỷu vào thân máy. Mỗi nắp được khoan cùng thân nên không lắp lẫn được.', v: 'Gang cầu' }),
      N('capbolts', 'Bu-lông nắp ổ', 'Main cap bolts', { mat: 'steelDark', g: () => grp(M.flatMap((x) => [44, -44].map((z) => bolt(11, 78, { head: 'flange', thr: 28 }).rx(180).at(x, -52, z)))), ex: [0, -290, 0], k: 1, d: 'Mười bu-lông giữ trục khuỷu, siết bằng cần lực đúng thứ tự.', v: 'Thép cường độ 10.9' }),
      N('knock', 'Cảm biến kích nổ', 'Knock sensor', { mat: 'plastic', g: () => grp(cz(14, -96, -76.8, 1.5, 5), cz(9.5, -104, -96, 1), plug(14, 12, 24).rx(-90).at(0, 14, -88)).at(20, 118), ex: [0, 0, -130], d: 'Tai nghe của máy: nghe tiếng gõ khi xăng nổ sớm để ECU chỉnh lại thời điểm đánh lửa.', v: 'Gốm áp điện' }),
    ]),
    // ── trục khuỷu
    N('crank', 'Cụm trục khuỷu', 'Crankshaft assembly', { ex: [0, -190, 0], d: 'Biến chuyển động lên xuống của 4 pít-tông thành chuyển động quay, đưa ra bánh đà rồi tới hộp số.', bad: 'Gõ trầm "cục cục" dưới gầm máy, áp suất dầu thấp.', spec: [['Bán kính quay', '43 mm'], ['Cổ trục chính', 'Ø 55 mm'], ['Cổ biên', 'Ø 48 mm']] }, [
      N('shaft', 'Trục khuỷu (cốt máy)', 'Crankshaft', { mat: 'steelMach', g: crankG, ex: [0, 0, 0], d: 'Các cổ biên lệch tâm nhận lực từ thanh truyền. Những khối hình quạt là đối trọng để máy chạy không rung.', v: 'Thép rèn hoặc gang cầu, cổ trục tôi cứng' }),
      N('key', 'Then bán nguyệt', 'Woodruff key', { mat: 'steelBright', g: () => ez(sector(0, 9, 180, 360), -2.9, 2.9, 0.4).rx(0).at(240, 21), ex: [0, 60, 0], k: 1, d: 'Miếng thép nhỏ khoá bánh răng và puly quay cùng trục.', v: 'Thép' }),
      N('reluctor', 'Vành tín hiệu vòng quay', 'Reluctor ring', { mat: 'steel', g: () => { const t = range(58, (i) => rect(5, 4.6, 0.6, 0, 58).rot(i * 6)); return ex(circ(57).add(t).cut(circ(41)), -205, -202, 0.4); }, ex: [-110, 0, 0], d: 'Vành 60 răng thiếu 2. Cảm biến đếm răng để ECU biết trục khuỷu đang ở góc nào và quay nhanh bao nhiêu.', v: 'Thép dập' }),
      N('seal', 'Phớt đuôi trục', 'Rear main seal', { mat: 'rubber', g: () => oilSeal(62, 45.2, 9, -224), ex: [-170, 0, 0], d: 'Chặn dầu chảy từ thân máy sang bộ ly hợp.', v: 'Cao su chịu dầu (Viton/PTFE)', bad: 'Rỉ dầu ở chỗ nối máy và hộp số, côn bị trượt.' }),
      N('damper', 'Puly giảm chấn', 'Harmonic damper pulley', { ex: [150, 0, 0], d: 'Puly đầu trục kéo dây đai phụ kiện, đồng thời dập dao động xoắn của trục khuỷu nhờ lớp cao su ở giữa.', bad: 'Cao su bong làm puly đảo, đai kêu rít.' }, [
        N('ring', 'Vành ngoài', 'Inertia ring', { mat: 'steelDark', g: dampRing, ex: [55, 0, 0], d: 'Vành nặng có rãnh chữ V cho dây đai bám vào.', v: 'Gang' }),
        N('rubber', 'Lớp cao su giảm chấn', 'Damper rubber', { mat: 'rubber', g: dampRub, ex: [18, 0, 0], d: 'Cho vành ngoài trễ một chút so với trục, hút bớt rung xoắn.', v: 'Cao su EPDM' }),
        N('hub', 'Moay-ơ puly', 'Hub', { mat: 'steelMach', g: dampHub, ex: [-20, 0, 0], d: 'Lắp lên đầu trục khuỷu qua then.', v: 'Gang cầu' }),
        N('bolt', 'Bu-lông đầu trục', 'Crank bolt', { mat: 'steelBright', g: () => grp(bolt(12, 30, { head: 'flange', washer: 1 }).rz(-90).at(DX + 9), cx(20, DX + 5.5, DX + 9, 0.8, 7)), ex: [105, 0, 0], k: 1, d: 'Siết rất chặt (hơn 100 N·m) để giữ puly.', v: 'Thép 10.9' }),
      ]),
    ]),
    ...X.map((_, i) => pistonAsm(i)),
    // ── xích cam
    N('timing', 'Bộ xích cam', 'Timing drive', { ex: [330, 0, 0], view: [-1.25, 0.22], d: 'Nối trục khuỷu với hai trục cam để xu-páp mở đúng lúc pít-tông đi tới. Cam quay chậm bằng đúng nửa trục khuỷu.', how: 'Đĩa xích trục khuỷu 19 răng, đĩa cam 38 răng, nên tỉ số là 2:1. Sai một mắt xích là máy chạy sai kỳ.', bad: 'Kêu lạch xạch vài giây khi mới nổ máy. Xích đứt hoặc nhảy răng thì pít-tông có thể đập vào xu-páp.', care: 'Xích thường bền theo đời máy nếu thay dầu đều.' }, [
      N('sprCrank', 'Đĩa xích trục khuỷu', 'Crank sprocket', { mat: 'steel', g: () => sprocket(19, PZ, SPX - 3.6, SPX + 3.6, { hub: [24, 0, 7], bore: 19.1 }), ex: [30, 0, 0], d: '19 răng, quay cùng trục khuỷu và kéo xích.', v: 'Thép tôi' }),
      N('chain', 'Xích cam', 'Timing chain', { mat: 'steelDark', g: () => chain(cp, PZ, SPX, 8.5), ch: chainPath(cp, PZ), ex: [90, 0, 0], d: 'Hơn 100 mắt xích truyền chuyển động lên hai trục cam, chạy trong màng dầu.', v: 'Thép hợp kim' }),
      N('sprEx', 'Đĩa xích cam xả', 'Exhaust cam sprocket', { mat: 'steel', at: [0, E.camY, E.camZ], g: () => sprocket(38, PZ, SPX - 3.6, SPX + 3.6, { hub: [20, 3, 4], bore: 6.5 }).cut(polar(6, (a) => cx(9.5, 200, 240, 0).at(0, 34 * sin(a), 34 * cos(a)))), ex: [30, 0, 0], d: '38 răng, gấp đôi đĩa trục khuỷu nên cam quay chậm một nửa.', v: 'Thép thiêu kết' }),
      N('vvt', 'Bộ điều khiển cam biến thiên', 'VVT phaser', { at: [0, E.camY, -E.camZ], ex: [30, 0, 0], d: 'Xoay trục cam nạp sớm hoặc muộn hơn vài chục độ khi máy đang chạy: ga nhỏ thì êm và tiết kiệm, ga lớn thì mạnh.', how: 'Dầu có áp suất được bơm vào các khoang giữa rô-to và vỏ, đẩy rô-to (gắn với cam) xoay lệch so với đĩa xích.', bad: 'Kêu lạch cạch khi khởi động, máy yếu ở tua thấp, báo lỗi P0010–P0014.' }, [
        N('spr', 'Đĩa xích cam nạp', 'Intake cam sprocket', { mat: 'steel', g: PH.sprocket, ex: [-28, 0, 0], d: 'Được xích kéo, gắn cứng với vỏ ngoài.', v: 'Thép thiêu kết' }),
        N('stator', 'Vỏ có vách ngăn', 'Stator', { mat: 'aluMach', g: PH.stator, ex: [22, 0, 0], d: 'Bốn vách chia thành các khoang dầu.', v: 'Nhôm hoặc thép thiêu kết' }),
        N('rotor', 'Rô-to 4 cánh', 'Rotor', { mat: 'steelMach', g: PH.rotor, ex: [66, 0, 0], d: 'Gắn vào trục cam. Dầu đẩy cánh nào thì cam xoay về phía đó.', v: 'Thép thiêu kết' }),
        N('cover', 'Nắp phaser', 'Front plate', { mat: 'steelBright', g: PH.cover, ex: [104, 0, 0], d: 'Đậy kín khoang dầu.', v: 'Thép' }),
        N('bolts', 'Bu-lông phaser', 'Phaser bolts', { mat: 'steelDark', g: () => grp(polar(4, (a) => bolt(5.5, 26, { head: 'socket' }).rz(-90).at(SPX + 28, 43 * sin(a + 45), 43 * cos(a + 45))), bolt(12, 40, { head: 'flange' }).rz(-90).at(SPX + 24)), ex: [146, 0, 0], k: 1, d: 'Giữ các tấm ép chặt vào nhau.', v: 'Thép 10.9' }),
      ]),
      N('guideR', 'Ray dẫn hướng cố định', 'Fixed chain guide', { ex: [60, 0, 90], d: 'Máng trượt giữ nhánh xích căng không vẫy.' }, [
        N('pad', 'Mặt trượt', 'Wear pad', { mat: 'nylon', g: () => gR().pad, ex: [0, 0, -26], d: 'Lớp nhựa trơn mà xích lướt qua.', v: 'Nhựa PA66' }), N('arm', 'Thanh đỡ', 'Backing arm', { mat: 'aluCast', g: () => gR().arm, ex: [0, 0, 14], d: 'Khung nhôm đỡ mặt trượt, bắt cứng vào thân máy.', v: 'Nhôm đúc' })]),
      N('guideL', 'Cần căng xích', 'Tensioner arm', { ex: [60, 0, -90], d: 'Xoay quanh chốt dưới, bị bộ căng đẩy vào để xích luôn căng.' }, [
        N('pad', 'Mặt trượt', 'Wear pad', { mat: 'nylon', g: () => gL().pad, ex: [0, 0, 26], d: 'Lớp nhựa trơn mà xích lướt qua.', v: 'Nhựa PA66' }), N('arm', 'Cần đỡ', 'Arm', { mat: 'aluCast', g: () => gL().arm, ex: [0, 0, -14], d: 'Nhận lực đẩy từ bộ căng xích.', v: 'Nhôm đúc' })]),
      N('tens', 'Bộ căng xích thuỷ lực', 'Chain tensioner', { at: [SPX, 236, -112], ex: [40, 0, -170], d: 'Pít-tông nhỏ dùng áp suất dầu và lò xo đẩy cần căng, tự bù khi xích giãn.', bad: 'Kêu xích lúc máy nguội vì dầu chưa kịp lên.' }, [
        N('body', 'Vỏ bộ căng', 'Body', { mat: 'aluCast', g: () => box(-10, 10, -15, 15, -34, -4, 2).add(box(-7, 7, -30, 30, -34, -26, 1.5)).cut(cz(8, -30, 10), cz(3.4, -40, 0).at(0, 23), cz(3.4, -40, 0).at(0, -23)), ex: [0, 0, -34], d: 'Bắt vào thân máy, có lỗ nhận dầu.', v: 'Nhôm đúc' }),
        N('spring', 'Lò xo', 'Spring', { mat: 'spring', g: () => coil(4.6, 0.8, 8, 26).rx(90).at(0, 0, -29), ex: [0, 0, 8], d: 'Giữ xích căng khi máy chưa có áp suất dầu.', v: 'Thép lò xo' }),
        N('plunger', 'Pít-tông đẩy', 'Plunger', { mat: 'steelBright', g: () => cz(7.8, -22, 8, 1).cut(cz(5.6, -23, 2)).add(...range(6, (i) => cz(8.3, -18 + i * 3, -16.6 + i * 3, 0.3, 7))), ex: [0, 0, 44], d: 'Có răng cóc chống tụt lại.', v: 'Thép tôi' }), N('b', 'Hai bu-lông', 'Bolts', { mat: 'steelDark', g: () => grp([23, -23].map((y) => bolt(6, 18, { head: 'flange' }).rx(-90).at(0, y, -34))), ex: [0, 0, -78], k: 1, d: 'Siết bộ căng vào hông nắp che xích, thay được mà không phải mở nắp.', v: 'Thép 8.8' })]),
      N('cover', 'Nắp che xích cam', 'Timing cover', { mat: 'aluCast', g: coverG, ex: [235, 0, 0], d: 'Đậy kín khoang xích và giữ dầu. Phía trong gắn luôn bơm dầu.', v: 'Nhôm đúc áp lực' }),
      N('coverbolts', 'Bu-lông nắp xích', 'Cover bolts', { mat: 'steelBright', g: coverBolts, ex: [320, 0, 0], k: 1, d: 'Siết quanh viền để nắp ép đều lên keo làm kín.', v: 'Thép 8.8' }),
      N('seal', 'Phớt đầu trục', 'Front crank seal', { mat: 'rubber', g: () => oilSeal(30, 25.8, 8, 246), ex: [290, 0, 0], k: 1, d: 'Chặn dầu rỉ ra chỗ puly.', v: 'Cao su FKM' }),
    ]),
    // ── bơm dầu
    N('oilpump', 'Bơm dầu', 'Oil pump', { ex: [330, -330, 0], d: 'Hút dầu từ các-te, nén lên 3–5 bar rồi đẩy tới mọi ổ trục, trục cam và turbo.', how: 'Rô-to trong 6 đỉnh nằm lệch tâm trong rô-to ngoài 7 hốc. Khoang giữa chúng nở ra để hút rồi thu lại để ép dầu đi.', bad: 'Đèn áp suất dầu đỏ sáng: tắt máy ngay, chạy tiếp là bó máy.' }, [
      N('house', 'Vỏ bơm', 'Housing', { mat: 'aluCast', g: pumpHouse, ex: [-40, 0, 0], d: 'Có hai khoang bán nguyệt: một bên hút, một bên đẩy.', v: 'Nhôm đúc' }),
      N('outer', 'Rô-to ngoài', 'Outer rotor', { mat: 'steelMach', at: [0, 4.4, 0], g: rotorOut, ex: [0, 0, 0], d: '7 hốc, bị rô-to trong kéo quay theo.', v: 'Thép thiêu kết' }),
      N('inner', 'Rô-to trong', 'Inner rotor', { mat: 'bronze', g: rotorIn, ex: [36, 0, 0], d: '6 đỉnh, quay cùng trục khuỷu.', v: 'Thép thiêu kết' }),
      N('cover', 'Nắp bơm', 'Cover plate', { mat: 'steelBright', g: pumpCover, ex: [74, 0, 0], d: 'Mài phẳng để khe hở chỉ vài phần trăm milimét.', v: 'Thép' }),
      N('relief', 'Van an toàn', 'Relief valve', { ex: [0, 0, 90], d: 'Áp suất quá cao thì mở cho dầu chảy về, tránh nổ lọc dầu.' }, [
        N('valve', 'Con trượt', 'Plunger', { mat: 'steelBright', g: () => cz(6.6, 22, 40, 0.8).cut(cz(4.6, 27, 50)).at(234, -54), ex: [0, 0, 0], d: 'Bị dầu đẩy lùi khi quá áp.', v: 'Thép tôi' }),
        N('spr', 'Lò xo van', 'Spring', { mat: 'spring', g: () => coil(3.7, 0.7, 9, 30).rx(90).at(234, -54, 30), ex: [0, 0, 24], d: 'Độ cứng của nó quyết định áp suất dầu tối đa.', v: 'Thép lò xo' }),
        N('cap', 'Nút van', 'Plug', { mat: 'steelDark', g: () => cz(6.9, 60.4, 67.4, 0.7).cut(ez(hexP(7), 63.6, 70)).at(234, -54), ex: [0, 0, 40], k: 1, d: 'Vặn kín đầu van.', v: 'Thép' })]),
      N('pickup', 'Ống hút dầu', 'Pickup tube', { mat: 'steel', g: pickup, ex: [-60, -60, 40], d: 'Miệng ống nằm sát đáy các-te để luôn hút được dầu, kể cả khi xe nghiêng.', v: 'Thép hàn' }),
      N('screen', 'Lưới lọc thô', 'Strainer', { mat: 'steelBright', g: strainer, ex: [-60, -110, 40], d: 'Giữ lại cặn lớn trước khi vào bơm.', v: 'Lưới thép' }),
    ]),
    // ── các-te
    N('pan', 'Các-te dầu', 'Oil pan assembly', { ex: [0, -320, 0], d: 'Đáy chứa khoảng 5 lít dầu máy. Dầu bôi trơn xong rơi về đây, nguội bớt rồi được hút lên lại.', bad: 'Va đá làm móp, thủng; rỉ dầu ở gioăng.', care: 'Xả dầu qua ốc đáy khi thay dầu.' }, [
      N('pan', 'Thân các-te', 'Oil pan', { mat: 'aluCast', g: panG, ex: [0, 0, 0], d: 'Phần sau sâu hơn để dầu dồn về miệng ống hút. Gân bên dưới giúp toả nhiệt.', v: 'Nhôm đúc' }),
      N('gasket', 'Gioăng các-te', 'Pan gasket', { mat: 'gasket', g: () => ey(rc(-H, -135, H, 135, 10).cut(rc(-H + 10, -112, H - 10, 112, 8), ...range(7, (i) => [circ(3.6, -180 + i * 60, 126), circ(3.6, -180 + i * 60, -126)]).flat()), -63, -62), ex: [0, 70, 0], d: 'Làm kín giữa các-te và thân máy.', v: 'Cao su – thép' }),
      N('baffle', 'Tấm chắn sóng dầu', 'Windage tray', { mat: 'steel', g: () => ey(rc(-H + 14, -92, -8, 92, 8).cut(...range(5, (i) => range(3, (j) => rect(20, 26, 5, -165 + i * 34, -50 + j * 50))).flat()), -112, -110, 0.4), ex: [0, 38, 0], d: 'Ngăn dầu văng và dồn sang một bên khi vào cua.', v: 'Thép dập' }),
      N('drain', 'Ốc xả dầu', 'Drain plug', { mat: 'steelBright', g: () => grp(bolt(14, 16, { head: 'flange' }).rx(-90).at(-150, -150, -106.6), cz(11.5, -106.4, -104.8, 0.3, 7.4).at(-150, -150)), ex: [0, 0, -90], d: 'Tháo ốc này để xả dầu cũ. Nhớ thay vòng đệm.', v: 'Thép, đệm đồng hoặc nhôm' }),
      N('bolts', 'Bu-lông các-te', 'Pan bolts', { mat: 'steelBright', g: () => grp(range(7, (i) => [126, -126].map((z) => bolt(6, 22).rx(180).at(-180 + i * 60, -70, z)))), ex: [0, -110, 0], k: 1, d: 'Siết đều quanh viền.', v: 'Thép 8.8' }),
    ]),
    // ── lọc dầu
    N('oilfilter', 'Lọc dầu', 'Oil filter', { at: FP, ex: [0, -40, -330], d: 'Giữ lại mạt kim loại và cặn bẩn trước khi dầu tới các ổ trục.', how: 'Dầu vào từ vòng lỗ bên ngoài, thấm qua giấy lọc rồi ra bằng lỗ giữa.', care: 'Thay mỗi lần thay dầu, hoặc cách một lần.', bad: 'Tắc lọc thì van tắt mở, dầu bẩn chạy thẳng vào máy.' }, [
      N('seal', 'Gioăng lọc', 'Seal ring', { mat: 'rubber', g: OF.seal, ex: [0, 0, 60], d: 'Bôi chút dầu mới lên gioăng này trước khi vặn lọc vào.', v: 'Cao su nitril' }),
      N('base', 'Đế lọc', 'Base plate', { mat: 'steelBright', g: OF.base, ex: [0, 0, 36], d: 'Vòng lỗ ngoài cho dầu vào, lỗ ren giữa cho dầu ra.', v: 'Thép dập' }),
      N('anti', 'Van chống chảy ngược', 'Anti-drain valve', { mat: 'silicone', g: OF.anti, ex: [0, 0, 14], d: 'Giữ dầu ở lại trong lọc khi tắt máy, để lần nổ sau có dầu ngay.', v: 'Silicone' }),
      N('caps', 'Hai nắp đầu lõi', 'End caps', { mat: 'steel', g: OF.caps, ex: [0, 0, -12], k: 1, d: 'Giữ hai đầu giấy lọc.', v: 'Thép' }),
      N('paper', 'Giấy lọc xếp nếp', 'Filter element', { mat: 'paper', g: OF.paper, ex: [0, -70, -10], d: 'Xếp nếp để trải ra được cả nghìn cm², giữ hạt nhỏ cỡ 20–30 micron.', v: 'Sợi xenlulô tẩm nhựa' }),
      N('tube', 'Ống lõi đục lỗ', 'Center tube', { mat: 'steel', g: OF.tube, ex: [0, 72, -10], d: 'Giữ giấy lọc không bị áp suất dầu ép bẹp.', v: 'Thép đục lỗ' }),
      N('bypass', 'Van tắt', 'Bypass valve', { mat: 'brass', g: OF.bypass, ex: [0, 0, -52], d: 'Lọc tắc thì mở, thà có dầu bẩn còn hơn không có dầu.', v: 'Thép, lò xo' }),
      N('can', 'Vỏ lọc', 'Canister', { mat: 'paintFilter', g: OF.can, ex: [0, 0, -150], d: 'Vỏ thép dập, có gân để vặn bằng cảo.', v: 'Thép dập sơn tĩnh điện' }),
    ]),
    N('dipstick', 'Que thăm dầu', 'Dipstick', { ex: [-40, 60, -260], d: 'Rút ra, lau sạch, cắm lại rồi rút ra xem: vệt dầu nằm giữa hai vạch là đủ.', care: 'Xem mỗi 1.000 km, lúc máy nguội, xe đỗ chỗ phẳng.' }, [
      N('tube', 'Ống dẫn que', 'Guide tube', { mat: 'steel', g: () => pipe([[-30, -40, -122], [-30, 60, -140], [-24, 200, -150], [-20, 300, -168]], 6, { ri: 4.6, bend: 60 }), ex: [0, 0, 0], d: 'Dẫn que thẳng xuống các-te.', v: 'Thép' }),
      N('stick', 'Que thăm', 'Stick', { mat: 'steelBright', g: () => grp(pipe([[-30, -150, -112], [-30, 60, -140], [-24, 200, -150], [-20, 302, -168]], 1.9, { bend: 60, seg: 8 })), ex: [0, 210, -30], d: 'Dải thép dẻo có vạch MIN và MAX.', v: 'Thép lò xo' }),
      N('grip', 'Tay cầm', 'Handle', { mat: 'plasticYellow', g: () => grp(ez(ring2(15, 9), -3.4, 3.4, 1.6).at(0, 26), cy(8, 0, 14, 1.4), cy(4.4, -14, 0, 1)).rx(-10).at(-20, 302, -168), ex: [0, 240, -34], d: 'Màu vàng để dễ tìm trong khoang máy.', v: 'Nhựa ABS' }),
    ]),
  ]);
}
