// ĐƯỜNG NẠP & PHUN XĂNG: hộp lọc gió, cổ hút, bướm ga, giàn phun
import {
  S, P, V, sin, cos, range, lerp, once, circ, rect, rc, poly, hull2, uni2, sector, ring2, slot, ex, ey, ez, lx, ly, lz, cx, cy, cz, box, bx, ball,
  grp, hull, polar, aim, rod, pipe, sweep, spline, loft, cast, F, rrPts, bendPath, circlePts,
} from '../kernel.mjs';
import { bolt, boltsAt, coil, oring, plug, thread, gear, hoseClamp, winding, hexP, nut } from '../shapes.mjs';
import { N } from '../dsl.mjs';
import { E, CAR } from '../spec.mjs';
const X = E.cyl, PL = [188, -262]; // tâm bầu góp (y, z)

const manifoldG = () => {
  const run = (x, dr) => F.path(spline([[x, 279, -104], [x, 292, -140], [x * 0.97, 322, -190], [x * 0.93, 322, -250], [x * 0.9, 278, -300], [x * 0.88, 222, -296]], 5), 19 + dr);
  const pl = (d) => F.u(14, F.rod([-150, PL[0], PL[1]], [118, PL[0], PL[1]], 44 + d), F.rod([110, PL[0], PL[1]], [164, PL[0], PL[1]], 32 + d));
  const out = F.u(12, pl(4), ...X.map((x) => run(x, 3.4)));
  const boss = F.u(5, out, ...X.map((x) => F.rod([x, 291, -134], [x, 316, -151], 13)), F.box(-184, 184, 262, 296, -116, -104, 4), ...X.map((x) => F.box(x - 30, x + 30, 259, 300, -124, -100, 10)));
  let s = cast(boss, [-206, 186, 130, 350, -330, -100], 6, 0.3).and(box(-300, 160, 0, 500, -500, -104.5).add(box(-300, 192, 255, 500, -215, -104.5)));
  s = s.add(range(5, (i) => cx(50, -132 + i * 56, -128 + i * 56, 1).at(0, ...PL)));
  const fl = rc(-186, 246, 186, 308, 10).cut(rc(-130, 262, -62, 290, 6).at(1000, 0));
  const tube = (x) => pipe(spline([[x, 279, -100], [x, 292, -140], [x * 0.97, 322, -190], [x * 0.93, 322, -250], [x * 0.9, 278, -300], [x * 0.88, 215, -290]], 6), 19);
  s = s.add(ez(fl, -114, -104, 1.4), ex(rect(86, 86, 12, PL[1], PL[0]), 150, 160, 1.4)).cut(hull(ball(44).at(-150), ball(44).at(116)).at(0, ...PL), ...X.map(tube), ...X.map((x) => ez(rect(47, 29, 14, x, 279), -118, -100)), cx(30, 100, 170).at(0, ...PL), ...X.flatMap((x) => [cz(4.4, -130, -90).at(x + 33, 256), cz(4.4, -130, -90).at(x - 33, 298)]),
    ...X.map((x) => cy(7, -14, 40).rx(-35).at(x, 292, -134)), ...TF.map(([a, b]) => cx(3.3, 140, 170).at(0, PL[0] + a, PL[1] + b)));
  return s.crease(58);
};
const intakeBolts = () => grp(X.flatMap((x) => [[x + 33, 256], [x - 33, 298]]).map(([x, y]) => bolt(8, 34).rx(-90).at(x, y, -114)));

// bướm ga: gốc = tâm lỗ, trục gió dọc X, trục cánh bướm dọc Y
// các trục (x, z): cánh bướm (28, 0), bánh răng trung gian TI, mô-tơ TM; TF = 3 bu-lông bắt vào cổ hút (y, z)
const TI = [29.65, -27.75], TM = [28, -53], TF = [[35, 35], [-35, 35], [-35, -35]], dirTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, aS = dirTo([28, 0], TI), aM = dirTo(TI, TM);
const gearY = (z, m, y0, y1, ph, o = {}) => gear({ z, m, x0: y0, x1: y1, ph: ph - 90, ...o }).rz(90), coverP = () => rc(1, -50, 61, 28, 8).add(circ(24, ...TM)).fill(5);
const TB = {
  body: once(() => ex(rect(84, 84, 12), 0, 9, 1.2).add(cx(37, 0, 52, 1.5), cx(35, 52, 62, 1.2), cx(37, 58, 62, 1), cy(13, -48, 58, 1.2).at(28), box(2, 60, 28, 76, -50, 27, 4), cy(23, 4, 76, 2).at(TM[0], 0, TM[1])).cut(cx(30, -5, 70), cy(4.2, -60, 90).at(28), box(5.4, 56.6, 44, 80, -50, 23.6, 3), cy(19, 7, 80).at(TM[0], 0, TM[1]), TF.map(([a, b]) => cx(3.4, -5, 20).at(0, a, b))).add(cy(5, 43, 60.6, 0.6).at(TI[0], 0, TI[1]), cy(2.3, 58, 77.4, 0.4).at(TI[0], 0, TI[1]))),
  plate: once(() => cx(29.7, 27.2, 28.8, 0.4).cut(cx(1.6, 0, 60).at(0, 14), cx(1.6, 0, 60).at(0, -14)).at(-28).rz(0)), shaft: once(() => cy(4.1, -46, 72, 0.6).cut(box(-0.9, 0.9, -30, 30, -10, 10)).add(cy(5.6, 70, 73, 0.5))),
  screws: once(() => grp([14, -14].map((y) => bolt(3, 5, { head: 'pan' }).rz(-90).at(1.6, y)))),
  motor: once(() => grp(cy(18.4, 9, 52, 2), cy(6, 51, 56, 1), cy(1.6, 50, 77, 0.3), box(9, 13, 50, 58, -2, 2, 0.6), box(-13, -9, 50, 58, -2, 2, 0.6))), pinion: once(() => gearY(11, 0.92, 69.6, 75.8, aM + 180 + 180 / 11, { bore: 1.6 })),
  idler: once(() => gearY(13, 1.05, 0, 9.6, aS + 180 + 180 / 13, { bore: 2.4 }).add(gearY(44, 0.92, 9.5, 14, aM, { bore: 2.4, web: 2.4, rim: 2.6 }))),
  sector: once(() => gearY(40, 1.05, 0, 7, aS).and(ey(sector(0, 40, aS - 11, aS + 87).add(circ(10)), -1, 9)).cut(cy(4.1, -5, 20))),
  spring: once(() => coil(9.5, 1.1, 4, 14, { dead: 0.8, ground: false })), cover: once(() => ey(coverP(), 76, 84, 2.4).cut(ey(coverP().off(-3.6), 75, 81)).add(box(57.4, 84, 60, 82, -12, 14, 3)).cut(box(63, 88, 64, 78, -8.5, 10.5, 1.5))),
  tps: once(() => grp(ey(rc(9, -5, 55, 23, 3), 73, 74.4, 0.2), range(4, (i) => ey(sector(8 + i * 3, 9.6 + i * 3, 20, 150), 72.4, 73.1).at(28)), box(40, 48, 74, 76, 12, 19, 0.3), box(12, 20, 74, 75.6, 11, 19, 0.3))),
};
// kim phun: trục +Y, đầu phun ở −Y
const IJ = {
  body: once(() => ly([[-12, 0], [-12, 5.6], [-3, 5.6], [-2, 7.6], [6, 7.6], [6, 0]], { c: 0.5 }).add(ly([[34, 0], [34, 5], [62, 5], [62, 0]], { c: 0.6 })).cut(cy(3, -20, 70))),
  mold: once(() => ly([[6, 3], [6, 10], [30, 10], [34, 7.4], [42, 6.8], [42, 3]], { c: 1 }).add(box(4, 30, 20, 35, -8, 8, 2).rz(28).at(6, -6)).cut(box(16, 34, 23, 32, -5.6, 5.6, 1).rz(28).at(6, -6), cy(3, 0, 60))),
  coil: once(() => winding(4.4, 7.8, 9, 27, 5, 13).rz(90)), needle: once(() => ly([[-10.4, 0], [-10.4, 0.6], [-8.6, 1.5], [6, 1.5], [6, 2.7], [16, 2.7], [16, 0]], { c: 0.3 })),
  spring: once(() => coil(1.9, 0.42, 8, 14)), filter: once(() => ly([[50, 1.6], [50, 2.7], [60, 2.7], [61, 3.5], [62.5, 3.5], [62.5, 1.6]], { c: 0.2 }).cut(polar(6, (a) => box(0, 5, 52, 59, -0.7, 0.7).ry(a)))),
  orU: once(() => oring(6.4, 1.8, 'y').at(0, 57)), orL: once(() => oring(6.8, 1.6, 'y').at(0, -7)), tip: once(() => cy(4.8, -14, -11.6, 0.4).cut(polar(4, (a) => cy(0.45, -20, 0).at(1.9 * cos(a), 0, 1.9 * sin(a))))), pins: once(() => grp(box(20, 30, 26.6, 27.4, -3.6, -2, 0.1), box(20, 30, 26.6, 27.4, 2, 3.6, 0.1)).rz(28).at(6, -6)),
};
const inj = (i) => N(`inj${i + 1}`, `Kim phun ${i + 1}`, `Injector ${i + 1}`, { at: [X[i], 292, -134], rot: [-35, 0, 0], ex: [0, 0, 0], view: [-0.6, 0.15], d: 'Van điện phun xăng thành sương mịn vào cổ nạp, mở mỗi lần chỉ vài phần nghìn giây.', how: 'ECU cấp điện cho cuộn dây, nam châm nhấc kim lên khoảng 0,1 mm, xăng áp suất 3–4 bar phun qua các lỗ nhỏ hơn sợi tóc. ECU chỉnh lượng xăng bằng thời gian mở.', bad: 'Nghẹt làm máy rung, hao xăng; rỉ làm khó nổ khi máy nóng.', care: 'Vệ sinh kim phun khoảng mỗi 40.000 km.' }, [
  N('orU', 'Gioăng trên', 'Upper O-ring', { mat: 'plasticGreen', g: IJ.orU, ex: [0, 46, 0], k: 1, d: 'Làm kín phía ống rail áp suất cao.', v: 'Cao su Viton' }),
  N('filter', 'Lưới lọc nhỏ', 'Inlet filter', { mat: 'nylon', g: IJ.filter, ex: [0, 26, 0], d: 'Chặn cặn cuối cùng trước khi xăng vào kim.', v: 'Nhựa và lưới mịn' }),
  N('body', 'Thân kim phun', 'Body', { mat: 'steelBright', g: IJ.body, ex: [0, 0, 0], d: 'Ống thép dẫn xăng từ trên xuống.', v: 'Thép không gỉ' }),
  N('mold', 'Vỏ nhựa và giắc cắm', 'Overmold', { mat: 'plastic', g: IJ.mold, ex: [46, 4, 0], d: 'Bọc cuộn dây, có giắc nối ECU.', v: 'Nhựa PA66 sợi thuỷ tinh' }),
  N('pins', 'Chân điện', 'Terminals', { mat: 'gold', g: IJ.pins, ex: [70, 16, 0], k: 1, d: 'Hai chân cấp điện cho cuộn dây.', v: 'Đồng mạ' }),
  N('coil', 'Cuộn dây điện từ', 'Solenoid coil', { mat: 'copperRed', g: IJ.coil, ex: [-34, 0, 0], d: 'Có điện thì thành nam châm hút kim lên.', v: 'Dây đồng tráng men' }),
  N('spring', 'Lò xo hồi', 'Return spring', { mat: 'spring', at: [0, 16, 0], g: IJ.spring, ex: [-52, 0, 0], d: 'Ép kim đóng kín khi ngắt điện.', v: 'Thép lò xo' }),
  N('needle', 'Kim van', 'Needle', { mat: 'steelBright', g: IJ.needle, ex: [-52, -26, 0], d: 'Đầu côn bịt kín lỗ phun, chỉ nhấc lên 0,1 mm.', v: 'Thép tôi' }),
  N('orL', 'Gioăng dưới', 'Lower O-ring', { mat: 'rubber', g: IJ.orL, ex: [0, -20, 0], k: 1, d: 'Làm kín với cổ hút, chống hở gió.', v: 'Cao su Viton' }),
  N('tip', 'Đầu phun', 'Spray plate', { mat: 'steel', g: IJ.tip, ex: [0, -34, 0], d: 'Đĩa mỏng khoan 4–12 lỗ cực nhỏ, chia xăng thành tia sương hình nón.', v: 'Thép không gỉ' }),
]);
const RY = [351, -175.5];
const railG = () => cx(9.5, -176, 182, 1.4, 7).at(0, ...RY).add(...X.map((x) => cy(9.6, 50, 70, 1).rx(-35).at(x, 292, -134)), cx(9.5, -178, -175, 0.5).at(0, ...RY), ...[96, -96].map((x) => ey(slot(x, RY[1], x, RY[1] + 34, 8), RY[0] - 6, RY[0] - 1, 0.6))).cut(...X.map((x) => cy(8.2, 40, 62).rx(-35).at(x, 292, -134)), ...[96, -96].map((x) => cy(3.4, 300, 400).at(x, 0, RY[1] + 34)));

// hộp lọc gió (toạ độ xe)
const AB = { x0: 1440, x1: 1700, z0: 330, z1: 545, y0: 830 };
const abOut = (g = 0) => rc(AB.x0 + g, AB.z0 + g, AB.x1 - g, AB.z1 - g, 24);
const airLow = () => { const o = ey(abOut(), AB.y0, 930, 6, 1).add(ey(abOut(-7), 922, 930, 1.5), cx(36, 1690, 1760, 2).at(0, 880, 440)); return o.cut(ey(abOut(4), AB.y0 + 4, 940, 3, 0), cx(32, 1680, 1770).at(0, 880, 440)).add(...range(4, (i) => box(1470 + i * 62, 1474 + i * 62, AB.y0 - 6, AB.y0 + 60, AB.z0 - 4, AB.z0 + 6, 1))); };
const airTop = () => { let o = ey(abOut(-7), 938, 946, 1.5).add(ey(abOut(), 938, 990, 1, 12), cz(40, 268, 345, 2).at(1550, 962)); o = o.cut(ey(abOut(4), 930, 985, 0, 9), cz(35.5, 260, 350).at(1550, 962)); return o.add(...range(5, (i) => box(1465 + i * 50, 1470 + i * 50, 988, 995, 350, 525, 1.6))); };
const airEl = () => { const n = 46, w = AB.x1 - AB.x0 - 26, st = w / n, pts = []; for (let i = 0; i <= n; i++) pts.push([AB.x0 + 13 + i * st, i % 2 ? 944 : 905]); const p = [...pts.map(([x, y]) => [x, y + 0.5]), ...pts.map(([x, y]) => [x, y - 0.5]).reverse()]; return ez(new P(poly(p).cs), AB.z0 + 13, AB.z1 - 13).crease(16); };
// ống vào turbo: đầu loe lọt lòng cảm biến MAF, đầu kia áp vào miệng hút máy nén; bán kính uốn luôn lớn hơn bán kính ống
const ductG = () => sweep([[1550, 962, 210], ...bendPath([[1550, 962, 205.5], [1550, 962, 130, 38], [1450, 845, 235], [1372.1, 845, 235]], 60, 6, true)], circlePts(31, 32), { hole: circlePts(28, 32), scale: (_, i) => (i < 2 ? 35.3 / 31 : 1) });
const mafG = () => grp(cz(40, 200, 268, 1.4, 35.5), cz(43, 200, 208, 1, 35.5), cz(43, 259, 268, 1, 35.5), box(-15, 15, 38, 58, 216, 246, 3), box(-4, 4, 2, 39, 223, 239, 1).cut(box(-6, 6, 7, 17, 226.5, 235.5)), ...[10, 14].map((y) => cz(0.6, 226, 236).at(0, y)), plug(18, 14, 20).at(0, 56, 231)).at(1550, 962);

export default function () {
  const up = 'engine', sys = 'engine';
  return [
    N('manifold', 'Cụm cổ hút', 'Intake manifold', { up, sys, ex: [0, 40, -430], view: [-1.1, 0.35], d: 'Chia đều không khí từ bướm ga cho 4 xi-lanh qua 4 ống dài bằng nhau.', how: 'Ống dài và cong giúp dòng khí có đà, tự nén thêm vào xi-lanh khi xu-páp sắp đóng.', bad: 'Hở gioăng: máy rú ga, chạy không đều.' }, [
      N('body', 'Thân cổ hút', 'Manifold', { mat: 'aluCast', g: manifoldG, ex: [0, 0, 0], d: 'Bầu góp hình trụ nối 4 ống nạp cong.', v: 'Nhôm đúc hoặc nhựa sợi thuỷ tinh' }),
      N('gasket', 'Gioăng cổ hút', 'Manifold gasket', { mat: 'gasket', g: () => ez(rc(-186, 246, 186, 308, 10).cut(...X.map((x) => rect(48, 30, 14, x, 279)), ...X.flatMap((x) => [circ(4.6, x + 33, 256), circ(4.6, x - 33, 298)])), -104.4, -103, 0.2), ex: [0, 0, 70], d: 'Làm kín giữa cổ hút và nắp máy.', v: 'Giấy – graphite hoặc cao su' }),
      N('bolts', 'Bu-lông cổ hút', 'Bolts', { mat: 'steelBright', g: intakeBolts, ex: [0, 0, -60], k: 1, d: 'Tám bu-lông bắt vào nắp máy.', v: 'Thép 8.8' }),
      N('map', 'Cảm biến áp suất nạp (MAP)', 'MAP sensor', { mat: 'plastic', g: () => grp(box(-22, 22, 234, 250, -276, -250, 2.5), plug(16, 13, 20).rz(-90).at(20, 243, -263), cy(5, 222, 236, 0.6).at(0, 0, -263)).at(-40), ex: [0, 90, 0], d: 'Đo áp suất trong cổ hút để ECU tính ra lượng khí vào máy.', v: 'Cảm biến silic' }),
    ]),
    N('throttle', 'Cụm bướm ga', 'Throttle body', { up, sys, at: [160, ...PL], ex: [290, 90, -430], view: [-0.55, 0.3], d: 'Chiếc van tròn quyết định bao nhiêu không khí được vào máy. Đạp ga chính là mở cánh bướm này.', how: 'Bàn đạp ga chỉ là công tắc. ECU ra lệnh cho mô-tơ quay cánh bướm qua hai cấp bánh răng, cảm biến báo lại góc mở thật.', bad: 'Bám muội: ga lăng tăng, hụt ga, dễ chết máy lúc dừng.', care: 'Vệ sinh họng ga mỗi 20.000–30.000 km.', spec: [['Đường kính họng', '60 mm']] }, [
      N('body', 'Thân bướm ga', 'Housing', { mat: 'aluCast', g: TB.body, ex: [0, 0, 0], d: 'Họng tròn mài chính xác để cánh bướm đóng khít.', v: 'Nhôm đúc' }),
      N('plate', 'Cánh bướm', 'Throttle plate', { mat: 'brass', at: [28, 0, 0], g: TB.plate, ex: [96, 0, 0], d: 'Đĩa mỏng xoay từ 0 đến 90°.', v: 'Đồng thau' }),
      N('shaft', 'Trục cánh bướm', 'Shaft', { mat: 'steelBright', at: [28, 0, 0], g: TB.shaft, ex: [0, -96, 0], d: 'Xuyên qua họng, giữ cánh bướm.', v: 'Thép không gỉ' }),
      N('screws', 'Vít cánh bướm', 'Plate screws', { mat: 'steelDark', at: [28, 0, 0], g: TB.screws, ex: [128, 0, 0], k: 1, d: 'Hai vít được tán đầu để không bao giờ lỏng rơi vào máy.', v: 'Thép' }),
      N('motor', 'Mô-tơ điện', 'DC motor', { mat: 'steel', at: [TM[0], 0, TM[1]], g: TB.motor, ex: [0, 62, -64], d: 'Mô-tơ một chiều nhỏ quay cánh bướm.', v: 'Mô-tơ nam châm vĩnh cửu' }),
      N('pinion', 'Bánh răng mô-tơ', 'Pinion', { mat: 'brass', at: [TM[0], 0, TM[1]], g: TB.pinion, ex: [0, 84, -64], d: 'Truyền lực từ mô-tơ sang bánh răng trung gian.', v: 'Đồng thau' }),
      N('idler', 'Bánh răng trung gian', 'Idler gear', { mat: 'nylon', at: [TI[0], 61, TI[1]], g: TB.idler, ex: [0, 62, -14], d: 'Giảm tốc, tăng lực.', v: 'Nhựa kỹ thuật' }),
      N('sector', 'Bánh răng quạt', 'Sector gear', { mat: 'nylon', at: [28, 62, 0], g: TB.sector, ex: [0, 48, 26], d: 'Gắn trên trục cánh bướm.', v: 'Nhựa kỹ thuật' }),
      N('spring', 'Lò xo hồi vị', 'Return spring', { mat: 'spring', at: [28, 44, 0], g: TB.spring, ex: [0, 34, 40], d: 'Mất điện thì kéo cánh bướm về gần đóng để an toàn.', v: 'Thép lò xo' }),
      N('tps', 'Cảm biến vị trí bướm ga', 'Position sensor', { mat: 'pcb', g: TB.tps, ex: [0, 78, 26], d: 'Hai mạch đo góc mở độc lập, luôn đối chiếu nhau cho an toàn.', v: 'Mạch điện trở / Hall' }),
      N('cover', 'Nắp che bánh răng', 'Gear cover', { mat: 'plastic', g: TB.cover, ex: [0, 124, 0], d: 'Đậy kín, có giắc 6 chân nối ECU.', v: 'Nhựa PBT' }),
      N('bolts', 'Bu-lông bắt vào cổ hút', 'Mounting bolts', { mat: 'steelBright', g: () => boltsAt(TF.map(([a, b]) => [9, a, b]), 6, 26, {}, [1, 0, 0]), ex: [70, 0, 0], k: 1, d: 'Ba con bu-lông ép bướm ga vào bầu góp, giữa có gioăng cao su.', v: 'Thép 8.8' }),
    ]),
    N('rail', 'Giàn phun xăng', 'Fuel rail & injectors', { up, sys, ex: [0, 330, -330], view: [-1.0, 0.3], d: 'Ống dẫn xăng chung cấp cho 4 kim phun với áp suất bằng nhau.', spec: [['Áp suất xăng', '3 – 4 bar']] }, [
      N('tube', 'Ống rail', 'Fuel rail', { mat: 'steelBright', g: railG, ex: [0, 90, -60], d: 'Ống kim loại chứa sẵn xăng có áp, bốn cốc bên dưới ôm đầu kim phun.', v: 'Thép không gỉ hoặc nhôm' }),
      N('feed', 'Đầu nối ống xăng', 'Feed connector', { mat: 'plasticGrey', g: () => grp(cx(7, 182, 204, 0.8), cx(9.5, 190, 200, 1), cx(5, 204, 222, 0.6)).at(0, ...RY), ex: [50, 90, -60], d: 'Khớp nối nhanh với ống xăng từ bình lên.', v: 'Nhựa PA12' }),
      N('damper', 'Bộ giảm xung', 'Pulsation damper', { mat: 'steel', g: () => grp(cy(16, 8, 22, 2), cy(18, 13, 16, 0.6), cy(5, -2, 9, 0.5)).at(-150, ...RY), ex: [-20, 130, -60], d: 'Màng lò xo dập các xung áp suất mỗi lần kim đóng mở.', v: 'Thép, màng cao su' }),
      N('bolts', 'Bu-lông giữ rail', 'Rail bolts', { mat: 'steelDark', g: () => boltsAt([96, -96].map((x) => [x, RY[0] - 1, RY[1] + 34]), 6.6, 24), ex: [0, 150, -40], k: 1, d: 'Giữ giàn phun xuống cổ hút.', v: 'Thép 8.8' }),
      ...range(4, inj),
    ]),
    N('airbox', 'Hộp lọc gió', 'Air filter box', { sys, ex: [350, 900, 700], view: [-0.4, 0.4], d: 'Mũi của động cơ: lọc sạch bụi trước khi không khí vào máy. Máy 2.0L chạy nhanh hút hàng nghìn lít khí mỗi phút.', bad: 'Lọc bẩn làm máy bí, hao xăng, tăng tốc kém.', care: 'Vệ sinh mỗi 5.000 km, thay khoảng 20.000 km. Đi đường bụi thì sớm hơn.' }, [
      N('top', 'Nắp trên', 'Upper housing', { mat: 'plastic', g: airTop, ex: [0, 170, 0], d: 'Nửa sạch: khí đã lọc đi ra từ đây.', v: 'Nhựa PP' }),
      N('element', 'Lõi lọc gió', 'Air filter element', { mat: 'paper', g: airEl, ex: [0, 80, 0], d: 'Giấy xếp nếp giữ bụi nhỏ cỡ vài micron. Giơ ra nắng không thấy sáng xuyên qua là nên thay.', v: 'Giấy lọc hoặc sợi tổng hợp' }),
      N('seal', 'Viền cao su', 'Filter seal', { mat: 'silicone', g: () => ey(abOut(-3).cut(abOut(12)), 930, 938, 2), ex: [0, 80, 0], d: 'Ép kín quanh lõi để bụi không đi tắt.', v: 'PU xốp' }),
      N('low', 'Nửa dưới', 'Lower housing', { mat: 'plastic', g: airLow, ex: [0, 0, 0], d: 'Nửa bẩn: khí ngoài vào đây trước, lá cây và nước rơi lại đáy.', v: 'Nhựa PP' }),
      N('clips', 'Kẹp cài', 'Clips', { mat: 'steelBright', g: () => grp([1480, 1660].flatMap((x) => [[AB.z0 - 9, -1], [AB.z1 + 9, 1]].map(([z, s]) => grp(box(x - 9, x + 9, 916, 950, z - 1, z + 1, 0.4), box(x - 9, x + 9, 948, 950.5, z - s * 9 - 1, z + 1, 0.3))))), ex: [0, 40, 0], k: 1, d: 'Bật bằng tay để mở nắp, không cần dụng cụ.', v: 'Thép lò xo' }),
      N('maf', 'Cảm biến lưu lượng khí (MAF)', 'Mass air flow sensor', { mat: 'plastic', g: mafG, ex: [0, 90, -170], d: 'Sợi dây nung nóng bị gió làm nguội. Gió càng nhiều càng tốn điện để giữ nóng, nhờ đó ECU biết lượng khí.', v: 'Nhựa, dây platin', bad: 'Bám bụi thì đo sai, máy hao xăng và yếu.' }),
      N('snorkel', 'Ống hút gió', 'Intake snorkel', { mat: 'plastic', g: () => pipe([[1760.1, 880, 440], [1806, 880, 440], [1806, 990, 440]], 36, { bend: 41, ri: 33, full: true, step: 6 }), ex: [150, 0, 0], d: 'Lấy gió mát phía sau mặt ca-lăng, đặt cao để tránh hút nước khi lội.', v: 'Nhựa PP' }),
      N('duct', 'Ống gió vào turbo', 'Turbo inlet duct', { mat: 'rubber', g: ductG, ex: [-120, 60, -300], d: 'Dẫn khí sạch tới miệng hút của turbo.', v: 'Cao su bố vải' }),
    ]),
  ];
}
