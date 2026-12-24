// ĐỘNG CƠ – phần trên: nắp máy, trục cam, xu-páp, nắp đậy, bu-gi, bô-bin
import {
  S, P, V, sin, cos, range, lerp, once, circ, rect, rc, poly, hull2, uni2, sector, ring2, slot, ex, ey, ez, lx, ly, lz, cx, cy, cz, box, bx, ball,
  grp, hull, polar, aim, rod, pipe, sweep, cast, F,
} from '../kernel.mjs';
import { bolt, boltsAt, coil, oring, plug, thread, hexP } from '../shapes.mjs';
import { N } from '../dsl.mjs';
import { E } from '../spec.mjs';

const X = E.cyl, H = E.half, DK = E.deck + 1.2, CY = E.camY, CZ = E.camZ, A = E.va, TC = 134;
const V0 = [CY - TC * cos(A), CZ - TC * sin(A)]; // tâm đáy nấm xu-páp (y, |z|)
const along = (t, s) => [V0[0] + t * cos(A), s * (V0[1] + t * sin(A))];
const VX = X.flatMap((x) => [x + 19, x - 19]), BX = [178, 96, 0, -96, -178], TOP = 352;
const JX = [184, ...X]; // cổ trục cam

const headG = () => {
  const ax = (x, s, t0, t1, r) => { const [y0, z0] = along(t0, s), [y1, z1] = along(t1, s); return F.rod([x, y0, z0], [x, y1, z1], r); };
  const cavity = F.d(6, F.box(-H + 9, H - 12, 294, 400, -90, 90, 8), F.box(-H, H, 200, 400, -17, 17, 6),
    ...X.flatMap((x) => [F.box(x - 9, x + 9, 200, 400, -100, 100, 3)]), ...VX.flatMap((x) => [ax(x, 1, 40, 98, 19.5), ax(x, -1, 40, 98, 19.5)]));
  const port = (x, s) => { const e = s > 0 ? 12.5 : 14.5; return F.u(6, ...[19, -19].map((d) => F.path([[x + d, ...along(3, s)], [x + d, ...along(20, s)], [x + d * 0.75, 266, s * 52], [x + d * 0.35, s > 0 ? 270 : 276, s * 78], [x + d * 0.25, s > 0 ? 271 : 279, s * 112]], e))); };
  const outer = F.u(8, F.box(-H, H, DK - 8, TOP + 8, -99, 99, 6), ...X.flatMap((x) => [F.box(x - 40, x + 40, 246, 306, -108, 0, 6), F.box(x - 40, x + 40, 244, 298, 0, 108, 6)]), F.box(-H - 6, -H + 20, 240, 330, -60, 60, 5));
  let s = cast(F.d(4, outer, cavity, ...X.flatMap((x) => [port(x, 1), port(x, -1)])), [-H - 6, H, DK, TOP, -108, 108], 5.4, 0.3);
  s = s.and(box(-H - 5, H, DK, TOP, -106, 106)).add([-190, -98, -2, 94, 184].map((x) => [1, -1].map((q) => box(x, x + 4.5, DK + 3, 340, q * 95, q * 104.5, 1.4))), [1, -1].map((q) => box(-H + 6, H - 6, 322, 327, q * 95, q * 103, 1.4)));
  s = s.cut([[-H, -99], [-H, 99], [H, -99], [H, 99]].map(([x, z]) => ey(rect(15, 15).rot(45).at(x, z), DK - 1, TOP + 1)));
  // buồng đốt mái vát, lỗ bu-gi, lỗ dẫn hướng, bệ con đội, bệ trục cam
  const roof = (s2) => { const [y, z] = along(0, s2); return poly([[0, 200], [s2 * 60, 200], [s2 * 60, y + (60 - Math.abs(z)) * -0.364], [0, y + Math.abs(z) * 0.364]]); };
  const ch = X.map((x) => cy(43, 200, 260).at(x).and(ex(uni2(roof(1), roof(-1)), -300, 300)));
  const saddles = JX.map((x) => [CZ, -CZ].map((z) => box(x - (x > 180 ? 6 : 8), x + (x > 180 ? 6 : 8), 292, CY, z - 28, z + 28, 1.2)));
  s = s.add(...saddles.flat()).cut(...ch, ...X.map((x) => grp(plugThread().sc(1.008, 1, 1.008).at(x, SPY), cy(6.3, 230, 262).at(x), cy(12.5, SPY - 1.6, 400).at(x), cy(20, 344, 400).at(x))), // lỗ ren và mặt tì của bu-gi
    ...VX.flatMap((x) => [1, -1].map((q) => { const [y, z] = along(0, q); return grp(cy(5.6, 20, 74), cy(15.6, 78, 140), cy(q > 0 ? 14 : 16.4, -2, 8)).rx(q * A).at(x, y, z); })),
    cx(14.2, -170, 210).at(0, CY, CZ), cx(14.2, -170, 210).at(0, CY, -CZ),
    ...BX.flatMap((x) => [62, -62].map((z) => grp(cy(6.2, 200, 400), cy(12, 291, 400)).at(x, 0, z))),
    ...JX.flatMap((x) => [CZ, -CZ].flatMap((z) => [21.5, -21.5].map((d) => cy(3, CY - 22, CY + 5).at(x, 0, z + d)))),
    ...X.map((x) => ey(uni2(...polar(7, (a) => slot(53 * cos(a), 53 * sin(a), 53 * cos(a + 18), 53 * sin(a + 18), 2.8))).at(x, 0), DK - 1, DK + 12)),
    ...X.flatMap((x) => [cz(4, 90, 130).at(x + 33, 252), cz(4, 90, 130).at(x - 33, 290), cz(4, -130, -90).at(x + 33, 256), cz(4, -130, -90).at(x - 33, 298)]));
  return s.crease(50);
};
const gasketG = () => { let p = rc(-H, -92, H, 92, 8).cut(...X.map((x) => circ(43.8, x, 0)), ...BX.flatMap((x) => [circ(6.4, x, 62), circ(6.4, x, -62)]), ...X.map((x) => uni2(...polar(9, (a) => slot(53 * cos(a + 8), 53 * sin(a + 8), 53 * cos(a + 22), 53 * sin(a + 22), 2.6))).at(x, 0))); return grp(ey(p, DK - 1.1, DK - 0.1, 0.2), ...X.map((x) => ly([[DK - 1.35, 43.4], [DK - 1.35, 45.6], [DK + 0.05, 45.6], [DK + 0.05, 43.4]], { c: 0.3 }).at(x))); };

// ───────── trục cam: vấu quay theo thứ tự nổ 1-3-4-2 ─────────
const FIRE = [0, 540, 180, 360], LOBE = hull2(circ(17), circ(6, 0, 20.5));
const camG = (intake) => {
  const s = intake ? -1 : 1, ctr = intake ? 468 : 252, parts = [cx(12.4, -186, 200, 1)];
  JX.forEach((x) => parts.push(cx(14, x - (x > 180 ? 7 : 8.5), x + (x > 180 ? 5 : 8.5), 0.6)));
  parts.push(cx(18, 175.8, 177.6, 0.4), cx(18, 190.4, 192.2, 0.4), cx(9, 200, 223, 0.8));
  X.forEach((x, i) => { const dir = 180 + s * A, b = dir + (FIRE[i] + ctr) / 2; for (const d of [19, -19]) parts.push(ex(LOBE, x + d - 6.5, x + d + 6.5, 0.8).rx(b)); });
  parts.push(ex(circ(22).cut(sector(16, 40, 20, 60), sector(16, 40, 130, 215), sector(16, 40, 260, 285)), -190, -183, 0.6));
  return parts[0].add(parts.slice(1)).cut(cx(5, -200, 230), ...JX.map((x) => cy(1.8, 6, 30).at(x))).crease(30);
};
const capsG = (z) => grp(JX.map((x) => { const w = x > 180 ? 6 : 8; return ex(poly([[-29, 0], [29, 0], [29, 8, 3], [18, 19, 9], [-18, 19, 9], [-29, 8, 3]]).cut(circ(14.2)), x - w, x + w, 1.1).cut(cy(3.3, -5, 30).at(x, 0, 21.5), cy(3.3, -5, 30).at(x, 0, -21.5), cy(7, 8, 30).at(x, 0, 21.5), cy(7, 8, 30).at(x, 0, -21.5)); })).at(0, CY + 0.1, z);
const capBolts = () => grp(JX.flatMap((x) => [CZ, -CZ].flatMap((z) => [21.5, -21.5].map((d) => bolt(6, 26, { head: 'flange', thr: 12 }).at(x, CY + 8, z + d)))));

// ───────── cụm xu-páp (dọc +Y, gốc ở đáy nấm) ─────────
const valveG = (r) => ly([[0, 0], [0, r - 1.2], [1, r], [2.4, r], [5, r - 3.4], [9, r * 0.52], [15, r * 0.3], [24, 3.6], [32, 3], [104, 3], [104, 2.45], [106, 2.45], [106, 3], [111, 3], [111, 0]], { c: 0.35 }).cut(ly([[-1, 0], [-1, r * 0.5], [0.9, r * 0.35], [0.9, 0]])).crease(34);
const VG = {
  in: once(() => valveG(16.2)), ex: once(() => valveG(13.8)),
  seatI: once(() => ly([[1.2, 18], [7.5, 18], [7.5, 13.4], [4.6, 13.4], [1.2, 16]], { c: 0.4 })), seatE: once(() => ly([[1.2, 15.6], [7.5, 15.6], [7.5, 11], [4.6, 11], [1.2, 13.6]], { c: 0.4 })),
  guide: once(() => cy(5.6, 32, 73, 0.9, 3.05)), seal: once(() => grp(ly([[69, 5.7], [69, 7.4], [78, 7.2], [81, 5.4], [81, 3.1], [79, 3.1], [77, 5.4], [74, 5.7]], { c: 0.4 }), oring(6.3, 0.6, 'y').at(0, 79))),
  washer: once(() => cy(13, 66.4, 67.8, 0.3, 7.6)), spring: once(() => coil(10.4, 1.75, 7.2, 38)),
  ret: once(() => ly([[105, 5.2], [105, 9], [107, 9.2], [107, 12.8], [109.6, 12.8], [110.4, 8.6], [110.4, 4.3]], { c: 0.4 })),
  keep: once(() => grp([4, 184].map((a) => ly([[103.4, 3.05], [103.4, 4.4], [110.2, 5.15], [110.2, 3.05], [106, 3.05], [106, 2.5], [104, 2.5], [104, 3.05]], { deg: 172, from: a })))),
  bucket: once(() => ly([[91, 14.2], [91, 15.4], [117, 15.4], [117, 0], [113.6, 0], [113.6, 12.8], [111, 14.2]], { c: 0.6 }).add(cy(5, 111, 114, 0.4))),
};
const valveAsm = (i, intake) => {
  const s = intake ? -1 : 1, [y, z] = along(0, s), x = VX[i], nm = intake ? 'nạp' : 'xả';
  return N(`v${i + 1}`, `Cụm xu-páp ${nm} ${i + 1}`, `${intake ? 'Intake' : 'Exhaust'} valve ${i + 1}`, {
    at: [x, y, z], rot: [s * A, 0, 0], ex: [0, 0, 0], view: [-0.6, 0.12],
    d: intake ? 'Cánh cửa cho hỗn hợp xăng – khí vào xi-lanh. Vấu cam ấn xuống thì mở, lò xo kéo lên thì đóng.' : 'Cánh cửa cho khí cháy thoát ra ống xả. Nấm nhỏ hơn xu-páp nạp nhưng chịu nóng tới 800 °C.',
    how: 'Vấu cam đè lên con đội, con đội ấn thân xu-páp xuống khoảng 9,5 mm. Khi vấu quay qua, lò xo đẩy trở lại. Ở 6.000 vòng/phút việc này lặp lại 50 lần mỗi giây.', bad: 'Xu-páp cháy hoặc hở làm máy bỏ nổ, tụt áp suất nén.',
  }, [
    N('bucket', 'Con đội', 'Bucket tappet', { mat: 'steelBright', g: VG.bucket, ex: [0, 128, 0], mv: 1, d: 'Chiếc cốc thép úp trên đầu xu-páp, nhận lực miết của vấu cam thay cho thân xu-páp mảnh.', v: 'Thép tôi, phủ carbon cứng (DLC)' }),
    N('keepers', 'Móng hãm', 'Collets', { mat: 'steelDark', g: VG.keep, ex: [0, 96, 0], mv: 1, d: 'Hai nửa côn bé xíu cài vào rãnh thân xu-páp để khoá đĩa lò xo. Rơi mất một móng là xu-páp tụt vào xi-lanh.', v: 'Thép tôi' }),
    N('retainer', 'Đĩa chặn lò xo', 'Spring retainer', { mat: 'steel', g: VG.ret, ex: [0, 76, 0], mv: 1, d: 'Truyền lực lò xo vào thân xu-páp.', v: 'Thép hoặc titan' }),
    N('spring', 'Lò xo xu-páp', 'Valve spring', { mat: 'spring', at: [0, 67.8, 0], g: VG.spring, ex: [0, 54, 0], sp: 1, d: 'Kéo xu-páp đóng kín. Yếu thì xu-páp "bay" không kịp đóng ở tua cao.', v: 'Thép lò xo silic – crôm' }),
    N('washer', 'Đệm lò xo', 'Spring seat', { mat: 'steelBright', g: VG.washer, ex: [0, 42, 0], k: 1, d: 'Lót cho lò xo khỏi ăn vào nắp máy nhôm.', v: 'Thép' }),
    N('seal', 'Phớt git xu-páp', 'Stem seal', { mat: 'plasticGreen', g: VG.seal, ex: [0, 26, 0], d: 'Gạt dầu trên thân xu-páp để dầu không lọt xuống buồng đốt.', v: 'Cao su Viton', bad: 'Chai cứng thì sáng nổ máy xả khói xanh.' }),
    N('guide', 'Ống dẫn hướng', 'Valve guide', { mat: 'bronze', g: VG.guide, ex: [0, 8, 0], d: 'Ép trong nắp máy, giữ xu-páp trượt thẳng và truyền nhiệt ra ngoài.', v: 'Đồng thanh hoặc thép thiêu kết' }),
    N('seat', 'Đế xu-páp', 'Valve seat', { mat: 'steelMach', g: intake ? VG.seatI : VG.seatE, ex: [0, -6, 0], d: 'Vành thép cứng để nấm xu-páp tì kín vào, mài nghiêng 45°.', v: 'Thép thiêu kết chịu nhiệt' }),
    N('valve', intake ? 'Xu-páp nạp' : 'Xu-páp xả', 'Valve', { mat: intake ? 'steelBright' : 'exhaustHot', g: intake ? VG.in : VG.ex, ex: [0, -46, 0], mv: 1, d: 'Nấm tròn đóng mở cửa buồng đốt, thân dài trượt trong ống dẫn hướng.', v: intake ? 'Thép crôm – silic' : 'Thép austenit chịu nhiệt, thân có thể chứa natri để tản nhiệt' }),
  ]);
};

// ───────── nắp đậy ─────────
const coverG = () => {
  const o = F.u(14, F.box(-H, H, TOP - 4, 372, -100, 100, 8), F.box(-H, H - 2, 360, 408, -96, -34, 16), F.box(-H, H - 2, 360, 408, 34, 96, 16), F.box(-H + 4, H - 6, 360, 398, -40, 40, 8));
  const inn = F.u(12, F.box(-H + 6, H - 6, 300, 366, -94, 94, 6), F.box(-H + 6, H - 8, 340, 402, -90, -40, 12), F.box(-H + 6, H - 8, 340, 402, 40, 90, 12));
  const ribs = [-1, 1].flatMap((q) => range(5, (i) => box(-174, 170, 404, 411.6, q * (48 + i * 8.6) - 1.8, q * (48 + i * 8.6) + 1.8, 1.2)));
  let s = cast(F.d(3, o, inn), [-H, H, TOP, 412, -100, 100], 4.4, 0.24).add(ribs).and(box(-H, H, TOP, 420, -200, 200));
  s = s.add(ey(rc(-H - 1.2, -106, H + 1.2, 106, 9).cut(rc(-H + 9, -96, H - 9, 96, 6)), TOP, TOP + 7, 1.2), ...X.map((x) => cy(23, 380, 402, 2).at(x)), cy(25, 396, 418, 2).at(118, 0, -65), cy(15.5, 396, 410, 1).at(-120, 0, -65));
  return s.cut(...X.map((x) => cy(14.5, 300, 420).at(x)), ...X.map((x) => cy(3, 392, 420).at(x - 19, 0, 0)), cy(19, 300, 430).at(118, 0, -65), cy(9.4, 380, 430).at(-120, 0, -65), cy(12.6, 410, 430).at(-120, 0, -65), cx(15, 186, 210).at(0, CY, CZ), cx(15, 186, 210).at(0, CY, -CZ), cx(9, -210, -184).at(0, CY, CZ), ...covB.map(([x, z]) => cy(3.4, 340, 370).at(x, 0, z))).crease(52);
};
const covB = [[-190, 101], [-95, 101], [0, 101], [95, 101], [190, 101], [-190, -101], [-95, -101], [0, -101], [95, -101], [190, -101]];

// ───────── bu-gi (gốc = mặt tì, đầu đánh lửa hướng −Y) ─────────
const plugThread = once(() => thread(7, -19, 0.6, 1.6, 0.85)); // ren M14, đầu trên chui vào vai bu-gi cho liền khối
const SP = {
  shell: once(() => ey(hexP(16), 3, 15).and(ly([[0, 0], [0, 10], [14, 10], [15, 8.6], [15, 0]])).add(ly([[0, 0], [0, 9.8], [5, 9.8], [5, 0]], { c: 0.5 }), ly([[13, 0], [13, 7.6, 0], [15, 7.6], [18, 7.4], [19.5, 6], [19.5, 0]], { c: 0.4 }), plugThread()).cut(ly([[-30, 0], [-30, 4.7], [17.05, 4.7], [19.7, 5.42], [30, 5.42], [30, 0]]))),
  ins: once(() => ly([[-17.5, 0], [-17.5, 1.9], [-3, 3.4], [1, 4.6], [17, 4.6], [19.6, 5.3], ...range(5, (i) => [[22 + i * 4.4, 5.3], [23.4 + i * 4.4, 4.5], [25 + i * 4.4, 4.5], [26 + i * 4.4, 5.3]]).flat(), [46.98, 4.4], [46.98, 0]], { c: 0.25 }).cut(cy(1.25, -30, 60))),
  ctr: once(() => ly([[-21, 0], [-21, 0.6], [-19.4, 0.6], [-18.6, 1.2], [6, 1.2], [6, 0]])), tip: once(() => cy(0.45, -21.9, -21.01, 0.08)),
  gnd: once(() => { const w = [[-1.3, -0.7], [1.3, -0.7], [1.3, 0.7], [-1.3, 0.7]]; return sweep([[0, -19.02, 5.5], [0, -20.6, 5.5], [0, -22.3, 5], [0, -23.1, 3.8], [0, -23.2, 1.6], [0, -23.2, -1.1]], w, { up: [1, 0, 0] }).crease(36); }),
  res: once(() => grp(cy(1.2, 6.02, 13.38, 0.1), cy(1.2, 24.62, 27.48, 0.1))), core: once(() => cy(1.2, 13.4, 24.6, 0.1)),
  term: once(() => ly([[27.5, 0], [27.5, 1.15], [47, 1.15], [47, 3.4], [49, 3.4], [50, 2.6], [52, 2.6], [53, 3.2], [55, 3.2], [56, 2.4], [56, 0]], { c: 0.3 })), gas: once(() => ly([[-1.58, 7.1], [-1.58, 10], [-0.02, 10], [-0.02, 7.1]], { c: 0.5 })),
};
const SPY = 258;
const plugAsm = (i) => N(`plug${i + 1}`, `Bu-gi số ${i + 1}`, `Spark plug ${i + 1}`, { at: [X[i], SPY, 0], ex: [0, 620, 0], view: [-0.6, 0.1], d: 'Tạo tia lửa điện đốt hỗn hợp xăng – khí, hàng nghìn lần mỗi phút.', how: 'Điện áp 20.000–30.000 V phóng qua khe hở chưa tới 1 mm giữa hai điện cực, nhiệt độ tia lửa cỡ 10.000 °C.', bad: 'Khó nổ, rung giật, hao xăng. Đầu bu-gi đen muội là thừa xăng, trắng là quá nóng.', care: 'Bu-gi thường thay mỗi 20.000–40.000 km, iridium tới 100.000 km.', spec: [['Ren', 'M14 × 1,25'], ['Khe hở', '0,8 – 1,1 mm']] }, [
  N('term', 'Đầu cực cao áp', 'Terminal', { mat: 'steelBright', g: SP.term, ex: [0, 62, 0], d: 'Nhận điện cao áp từ bô-bin.', v: 'Thép mạ niken' }),
  N('ins', 'Sứ cách điện', 'Insulator', { mat: 'ceramic', g: SP.ins, ex: [0, 32, 0], d: 'Giữ điện cao áp không phóng ra vỏ. Các gân làm đường rò dài thêm.', v: 'Gốm nhôm ô-xít' }),
  N('res', 'Thuỷ tinh dẫn điện', 'Glass seal', { mat: 'copper', g: SP.res, ex: [-26, 24, 0], k: 1, d: 'Nối các đoạn lõi và bịt kín khí cháy.', v: 'Bột đồng – thuỷ tinh' }),
  N('core', 'Điện trở chống nhiễu', 'Resistor', { mat: 'plastic', g: SP.core, ex: [-26, 24, 0], d: 'Khoảng 5 kΩ, dập nhiễu để đài và ECU không bị ảnh hưởng.', v: 'Hỗn hợp carbon – gốm' }),
  N('ctr', 'Điện cực giữa', 'Center electrode', { mat: 'steelBright', g: SP.ctr, ex: [-26, 8, 0], d: 'Lõi đồng dẫn nhiệt, vỏ niken chịu mòn.', v: 'Hợp kim niken, lõi đồng' }),
  N('tip', 'Đầu iridium', 'Iridium tip', { mat: 'chrome', g: SP.tip, ex: [-26, -4, 0], d: 'Mũi kim 0,6–0,9 mm rất cứng và chịu nhiệt, giúp tia lửa dễ phóng.', v: 'Iridium, nóng chảy ở 2.446 °C' }),
  N('shell', 'Thân ren', 'Metal shell', { mat: 'steel', g: SP.shell, ex: [0, 0, 0], d: 'Vặn vào nắp máy, là đường dẫn điện về âm và thoát nhiệt.', v: 'Thép mạ niken' }),
  N('gasket', 'Vòng đệm', 'Gasket', { mat: 'steelBright', g: SP.gas, ex: [0, -14, 0], k: 1, d: 'Bẹp xuống khi siết để làm kín khí.', v: 'Thép mềm' }),
  N('gnd', 'Điện cực mát', 'Ground electrode', { mat: 'steel', g: SP.gnd, ex: [0, -26, 0], d: 'Tia lửa nhảy từ điện cực giữa sang đây. Bẻ nhẹ để chỉnh khe hở.', v: 'Hợp kim niken' }),
]);

// ───────── bô-bin (gốc = mặt nắp đậy, thân cắm xuống −Y) ─────────
const CO = {
  body: once(() => ey(hull2(circ(17), rc(-30, -11, 0, 11, 4)), -3, 22, 2).add(cy(12.6, -58, 0, 1), box(-52, -26, 2, 19, -9.5, 9.5, 2), cy(6.5, -3, 9, 0.8).at(-19)).cut(cy(3.4, -10, 30).at(-19), cy(10.8, -60, 18), box(-54, -34, 4.5, 16.5, -7, 7, 1))),
  prim: once(() => grp(range(19, (i) => ly([[-54 + i * 2.8, 9.4], [-53.6 + i * 2.8, 10.6], [-51.8 + i * 2.8, 10.6], [-51.4 + i * 2.8, 9.4]], { seg: 20 })))), sec: once(() => grp(cy(6, -54, 0, 0.2, 5.4, { seg: 16 }), range(20, (i) => ly([[-54 + i * 2.7, 5.8], [-53.6 + i * 2.7, 8.6], [-51.8 + i * 2.7, 8.6], [-51.4 + i * 2.7, 5.8]], { seg: 16 })))),
  core: once(() => grp(range(7, (i) => box(-3.6 + i * 1.03, -2.7 + i * 1.03, -56, 2, -Math.sqrt(14 - (-3.1 + i * 1.03) ** 2), Math.sqrt(14 - (-3.1 + i * 1.03) ** 2))))),
  pcb: once(() => grp(box(-32, -10, 13, 14.4, -9, 9, 0.2), box(-28, -20, 14.4, 16.4, -4, 4, 0.4), box(-17, -13, 14.4, 15.6, -6, -2, 0.2))),
  pins: once(() => grp(range(3, (i) => box(-50, -30, 10, 11, -5 + i * 4.4, -3.6 + i * 4.4, 0.2)))),
  boot: once(() => ly([[-104, 7.2], [-104, 11.6], [-98, 12], [-62, 11.4], [-58, 12.6], [-55, 12.6], [-55, 10], [-62, 5.2], [-86, 5.2], [-90, 6.8]], { c: 0.8 })), spr: once(() => coil(3.6, 0.5, 11, 34, { dead: 1.2 }).at(0, -92)),
};
const coilAsm = (i) => N(`coil${i + 1}`, `Bô-bin đánh lửa ${i + 1}`, `Ignition coil ${i + 1}`, { at: [X[i], 402.5, 0], ex: [0, 640, 0], view: [-0.5, 0.15], d: 'Biến điện ắc-quy 12 V thành hơn 25.000 V cho bu-gi. Mỗi xi-lanh có một bô-bin riêng.', how: 'ECU cho dòng điện chạy qua cuộn sơ cấp ít vòng rồi ngắt đột ngột. Từ trường sụp xuống làm cuộn thứ cấp hàng vạn vòng bật lên điện áp cao.', bad: 'Đèn cá vàng nhấp nháy, máy rung vì mất một xi-lanh (lỗi P0300–P0304).' }, [
  N('body', 'Vỏ bô-bin', 'Housing', { mat: 'plastic', g: CO.body, ex: [0, 0, 0], d: 'Vỏ nhựa chịu nhiệt, đổ keo epoxy cách điện bên trong.', v: 'Nhựa PBT' }),
  N('pcb', 'Mạch đóng ngắt', 'Igniter', { mat: 'pcb', g: CO.pcb, ex: [0, 40, 0], d: 'Công tắc điện tử IGBT, nhận lệnh từ ECU.', v: 'Mạch bán dẫn' }),
  N('pins', 'Chân cắm', 'Pins', { mat: 'gold', g: CO.pins, ex: [-40, 0, 0], k: 1, d: 'Nguồn 12 V, mát và tín hiệu ECU.', v: 'Đồng mạ thiếc' }),
  N('prim', 'Cuộn sơ cấp', 'Primary winding', { mat: 'copperRed', g: CO.prim, ex: [0, -74, 0], d: 'Khoảng 150 vòng dây to.', v: 'Dây đồng tráng men' }),
  N('sec', 'Cuộn thứ cấp', 'Secondary winding', { mat: 'copper', g: CO.sec, ex: [0, -140, 0], d: 'Khoảng 15.000 vòng dây mảnh như tóc.', v: 'Dây đồng tráng men' }),
  N('core', 'Lõi thép', 'Iron core', { mat: 'steelDark', g: CO.core, ex: [0, -206, 0], d: 'Ghép từ lá thép mỏng để dẫn từ mà ít nóng.', v: 'Thép silic' }),
  N('spr', 'Lò xo tiếp điện', 'Contact spring', { mat: 'spring', g: CO.spr, ex: [0, -186, 0], d: 'Đưa điện cao áp xuống đầu bu-gi.', v: 'Thép không gỉ' }),
  N('boot', 'Chụp cao su', 'Boot', { mat: 'rubberGrey', g: CO.boot, ex: [0, -226, 0], d: 'Ôm kín đầu bu-gi, chống phóng điện ra nắp máy.', v: 'Silicone' }),
]);

export default function () {
  return [
    N('head', 'Cụm nắp máy', 'Cylinder head assembly', { up: 'engine', ex: [0, 350, 0], sys: 'engine', d: 'Đậy kín 4 xi-lanh và chứa toàn bộ cơ cấu đóng mở cửa nạp, cửa xả: 2 trục cam, 16 xu-páp.', how: 'Trục cam quay, vấu cam lần lượt ấn từng xu-páp mở ra đúng kỳ. Khí mới vào từ bên trái, khí cháy ra bên phải.', bad: 'Thổi gioăng nắp máy: nước sôi, khói trắng, dầu đục.', spec: [['Kiểu', 'DOHC, 4 xu-páp mỗi xi-lanh'], ['Góc nghiêng xu-páp', '20° mỗi bên']] }, [
      N('casting', 'Thân nắp máy (mặt quy-lát)', 'Head casting', { mat: 'aluCast', x: 1, g: headG, ex: [0, 0, 0], d: 'Khối nhôm đúc có sẵn đường nạp, đường xả, đường nước và 4 buồng đốt ở mặt dưới.', v: 'Hợp kim nhôm đúc' }),
      N('gasket', 'Gioăng nắp máy (gioăng quy-lát)', 'Head gasket', { mat: 'steelBright', g: gasketG, ex: [0, -90, 0], d: 'Tấm mỏng 1 mm phải giữ kín cùng lúc khí cháy 100 bar, nước và dầu.', v: 'Nhiều lớp thép mỏng (MLS)', bad: 'Cháy gioăng là lỗi đắt tiền thường gặp nhất khi để máy quá nhiệt.' }),
      N('bolts', 'Bu-lông nắp máy', 'Head bolts', { mat: 'steelDark', g: () => boltsAt(BX.flatMap((x) => [[x, 291, 62], [x, 291, -62]]), 11, 150, { head: 'socket', thr: 45, washer: 1 }), ex: [0, 330, 0], d: 'Mười bu-lông dài, siết từ giữa ra ngoài theo nhiều bước rồi xoay thêm góc.', v: 'Thép 10.9, dùng một lần' }),
      N('valvesIn', 'Xu-páp nạp (8 cụm)', 'Intake valves', { ex: [0, 80, -210], d: 'Tám cửa nạp, hai cái mỗi xi-lanh. Bấm vào từng cụm để tháo rời.' }, range(8, (i) => valveAsm(i, true))),
      N('valvesEx', 'Xu-páp xả (8 cụm)', 'Exhaust valves', { ex: [0, 80, 210], d: 'Tám cửa xả, hai cái mỗi xi-lanh. Bấm vào từng cụm để tháo rời.' }, range(8, (i) => valveAsm(i, false))),
      N('camIn', 'Trục cam nạp', 'Intake camshaft', { mat: 'steelMach', at: [0, CY, -CZ], g: once(() => camG(true)), ex: [0, 185, -50], d: 'Tám vấu cam hình quả trứng, mỗi vấu mở một xu-páp nạp.', v: 'Gang cầu hoặc thép, mặt vấu tôi cứng' }),
      N('camEx', 'Trục cam xả', 'Exhaust camshaft', { mat: 'steelMach', at: [0, CY, CZ], g: once(() => camG(false)), ex: [0, 185, 50], d: 'Tám vấu mở xu-páp xả. Vấu đặt lệch nhau theo thứ tự nổ 1-3-4-2.', v: 'Gang cầu hoặc thép, mặt vấu tôi cứng' }),
      N('caps', 'Nắp ổ trục cam', 'Cam bearing caps', { mat: 'aluMach', g: () => grp(capsG(CZ), capsG(-CZ)), ex: [0, 250, 0], d: 'Giữ hai trục cam nằm trên gối. Có đánh số, không được lắp lẫn.', v: 'Nhôm' }),
      N('capbolts', 'Bu-lông nắp cam', 'Cam cap bolts', { mat: 'steelBright', g: capBolts, ex: [0, 296, 0], k: 1, d: 'Siết đều từng chút để trục cam không cong.', v: 'Thép 8.8' }),
      N('cmp', 'Cảm biến trục cam', 'Cam position sensor', { mat: 'plastic', g: () => grp(cx(8.5, -226, -194, 1), box(-232, -222, -13, 13, -9, 9, 2), plug(16, 13, 22).rz(90).at(-230)).at(0, CY, CZ), ex: [-130, 0, 0], d: 'Báo cho ECU biết xi-lanh số 1 đang ở kỳ nào để phun xăng, đánh lửa đúng máy.', v: 'Cảm biến Hall' }),
    ]),
    N('vcover', 'Nắp đậy nắp máy (nắp dàn cò)', 'Valve cover assembly', { up: 'engine', ex: [0, 500, 0], sys: 'engine', d: 'Đậy kín hai trục cam, giữ dầu không bắn ra ngoài. Lỗ đổ dầu máy nằm ở đây.', bad: 'Gioăng chai làm rỉ dầu xuống cổ xả, có mùi khét.' }, [
      N('cover', 'Nắp đậy', 'Cover', { mat: 'paintCover', x: 1, g: coverG, ex: [0, 0, 0], d: 'Bốn lỗ giữa để cắm bô-bin, bên trong có vách tách hơi dầu.', v: 'Nhôm hoặc magiê đúc, sơn nhăn' }),
      N('gasket', 'Gioăng nắp đậy', 'Cover gasket', { mat: 'rubber', g: () => grp(ey(rc(-H + 1, -104, H - 1, 104, 8).cut(rc(-H + 6, -99, H - 6, 99, 6)), TOP - 2, TOP + 1.5, 0.6).cut([CZ, -CZ].map((z) => cx(15.4, 180, 215).at(0, CY, z)), cx(9.4, -215, -180).at(0, CY, CZ)), ...X.map((x) => cy(17.5, TOP - 2, TOP + 2, 0.6, 14.8).at(x))), ex: [0, -70, 0], d: 'Sợi cao su chạy quanh mép và quanh 4 lỗ bu-gi.', v: 'Cao su ACM' }),
      N('cap', 'Nắp đổ dầu máy', 'Oil filler cap', { mat: 'plasticYellow', g: () => grp(ey(circ(26).add(polar(10, (a) => circ(3.4, 25.4 * cos(a), 25.4 * sin(a)))), 419, 432, 2), box(-21, 21, 431, 439, -4.4, 4.4, 1.6), cy(18, 402, 420, 1)).at(118, 0, -65), ex: [0, 90, 0], d: 'Vặn mở để châm dầu máy. Mặt dưới nắp có lớp như sữa là dấu hiệu nước lẫn vào dầu.', v: 'Nhựa chịu nhiệt' }),
      N('pcv', 'Van thông hơi PCV', 'PCV valve', { mat: 'plastic', g: () => grp(cy(9, 400, 424, 1), cy(12, 410, 416, 1), pipe([[0, 422, 0], [0, 436, 0], [0, 440, -22]], 6.5, { bend: 10, ri: 4.5 })).at(-120, 0, -65), ex: [0, 80, 0], d: 'Hút hơi xăng, hơi dầu trong máy trả về đường nạp để đốt lại thay vì xả ra trời.', v: 'Nhựa, lò xo', bad: 'Tắc thì áp suất trong máy tăng, đẩy dầu rỉ khắp nơi.' }),
      N('bolts', 'Bu-lông nắp đậy', 'Cover bolts', { mat: 'steelBright', g: () => boltsAt(covB.map(([x, z]) => [x, TOP + 7, z]), 6, 24), ex: [0, 56, 0], k: 1, d: 'Siết nhẹ và đều, quá tay sẽ nứt nắp.', v: 'Thép 8.8' }),
    ]),
    N('coils', 'Bô-bin (4 cái)', 'Ignition coils', { up: 'engine', ex: [0, 660, 0], sys: 'engine', d: 'Bốn bô-bin cắm thẳng xuống đầu bu-gi qua nắp đậy, không cần dây cao áp dài.' }, range(4, (i) => ({ ...coilAsm(i), ex: [0, 0, 0] }))),
    N('plugs', 'Bu-gi (4 cái)', 'Spark plugs', { up: 'engine', ex: [0, 500, 260], sys: 'engine', d: 'Mỗi xi-lanh một bu-gi, đầu điện cực thò vào giữa buồng đốt.' }, range(4, (i) => ({ ...plugAsm(i), ex: [0, 0, 0] }))),
  ];
}
