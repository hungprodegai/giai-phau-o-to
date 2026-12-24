// Cụm dùng lại nhiều nơi: ổ bi, ổ đũa côn, bạc cao su… để chỗ nào cũng bóc ra xem được bên trong
import { N } from './dsl.mjs';
import { memo, range, cx, cy, cz, lx, ly, box, ball, polar, sin, cos, grp } from './kernel.mjs';
import { bearingParts, taperParts, bush, oring, circlip, thread, nut } from './shapes.mjs';

const bp = memo((ri, ro, B, n) => bearingParts(ri, ro, B, 0, n)), tp = memo((ri, ro, B, dir, n) => taperParts(ri, ro, B, dir, n));

/** cụm ổ bi cầu, trục quay dọc X */
export const ballBearing = (id, vi, [ri, ro, B, n], o = {}) => {
  const p = bp(ri, ro, B, n), s = Math.max(B * 1.6, 14);
  return N(id, vi, 'Ball bearing', { d: 'Cho trục quay êm quanh vỏ đứng yên: các viên bi lăn thay cho hai mặt kim loại trượt lên nhau, ma sát giảm hàng chục lần.', bad: 'Kêu o o tăng dần theo tốc độ, sờ vào thấy rơ hoặc nóng.', spec: [['Lỗ trong', `${ri * 2} mm`], ['Đường kính ngoài', `${ro * 2} mm`], ['Bề rộng', `${B} mm`]], ...o }, [
    N('outer', 'Vòng ngoài', 'Outer race', { mat: 'bearing', g: p.outer, ex: [s, 0, 0], d: 'Ép chặt vào vỏ và đứng yên. Mặt trong có rãnh tròn cho bi lăn.', v: 'Thép ổ lăn 100Cr6, tôi cứng' }),
    N('balls', 'Bi thép', 'Balls', { mat: 'chrome', g: p.balls, ex: [0, 0, 0], d: 'Lăn giữa hai vòng, gánh toàn bộ lực. Độ tròn chính xác tới phần nghìn milimét.', v: 'Thép ổ lăn 100Cr6' }),
    N('cage', 'Vòng cách', 'Cage', { mat: 'brass', g: p.cage, ex: [-s, 0, 0], d: 'Giữ các viên bi cách đều nhau, không cho chúng chạm và mài vào nhau.', v: 'Đồng thau hoặc nhựa chịu nhiệt' }),
    N('inner', 'Vòng trong', 'Inner race', { mat: 'bearing', g: p.inner, ex: [-s * 2, 0, 0], d: 'Ép chặt lên trục và quay cùng trục.', v: 'Thép ổ lăn 100Cr6, tôi cứng' }),
  ]);
};
/** cụm ổ đũa côn, trục quay dọc X */
export const taperBearing = (id, vi, [ri, ro, B, dir = 1, n = 16], o = {}) => {
  const p = tp(ri, ro, B, dir, n), s = Math.max(B * 1.4, 16) * dir;
  return N(id, vi, 'Tapered roller bearing', { d: 'Ổ dùng con lăn hình côn nên chịu được cùng lúc lực đè ngang trục và lực đẩy dọc trục.', bad: 'Kêu ù ù khi chạy, trục bị rơ dọc.', ...o }, [
    N('cup', 'Vòng ngoài côn', 'Cup', { mat: 'bearing', g: p.cup, ex: [s * 1.3, 0, 0], d: 'Mặt côn ngoài, ép trong vỏ.', v: 'Thép ổ lăn tôi cứng' }),
    N('cage', 'Vòng cách', 'Cage', { mat: 'steelDark', g: p.cage, ex: [s * 0.4, 0, 0], d: 'Giữ các con lăn cách đều nhau.', v: 'Thép dập' }),
    N('rollers', 'Con lăn côn', 'Tapered rollers', { mat: 'chrome', g: p.rollers, ex: [-s * 0.5, 0, 0], d: 'Lăn trên hai mặt côn, tiếp xúc theo đường nên chịu tải nặng hơn viên bi.', v: 'Thép ổ lăn' }),
    N('cone', 'Vòng trong côn', 'Cone', { mat: 'bearing', g: p.cone, ex: [-s * 1.5, 0, 0], d: 'Mặt côn trong, ép lên trục.', v: 'Thép ổ lăn tôi cứng' }),
  ]);
};
/** cụm bạc cao su dọc X */
export const rubberBush = (id, vi, [R, r, L], o = {}) => {
  const p = bush(R, r, L);
  return N(id, vi, 'Rubber bushing', { d: 'Khớp xoay có đệm cao su: cho càng lắc lên xuống mà không truyền tiếng ồn và rung vào khung xe.', bad: 'Cao su nứt, xe kêu lộc cộc khi qua gờ, lái bị lỏng.', ...o }, [
    N('sleeve', 'Ống ngoài', 'Outer sleeve', { mat: 'steel', g: p.sleeve, ex: [L * 1.3, 0, 0], d: 'Ép chặt vào lỗ của càng.', v: 'Thép' }),
    N('rubber', 'Lõi cao su', 'Rubber', { mat: 'rubber', g: p.rubber, ex: [0, 0, 0], d: 'Cao su lưu hoá dính chặt hai ống, tự xoắn khi càng lắc nên không cần bôi trơn.', v: 'Cao su thiên nhiên' }),
    N('pin', 'Ống trong', 'Inner sleeve', { mat: 'steelBright', g: p.pin, ex: [-L * 1.4, 0, 0], d: 'Bu-lông xuyên qua ống này và siết cứng vào khung.', v: 'Thép' }),
  ]);
};
/** chữ thập các-đăng (khớp chữ U), trục quay dọc X, tâm tại gốc */
const uj = memo((R, r) => {
  const cross = ball(r * 1.75).add(cy(r, -R - 1, R + 1, 0.8), cz(r, -R - 1, R + 1, 0.8)), cap = ly([[R - 11, r + 0.4], [R - 11, r + 4], [R + 4, r + 4], [R + 4, 0], [R + 1.4, 0], [R + 1.4, r + 0.4]], { c: 0.8 }), four = (s) => grp([0, 90, 180, 270].map((a) => s.rx(a)));
  return { cross: cross.cut(cx(2, -99, 99)), caps: four(cap), needles: four(grp(polar(18, (a) => cy(0.95, R - 9, R + 1, 0, 0, { seg: 6 }).at((r + 1.2) * cos(a), 0, (r + 1.2) * sin(a))))), clips: four(circlip(r + 5.2, 1.4, 2.2, 40).rz(90).at(0, R + 5)), nip: cx(2.6, 0, 6, 0.4).add(ball(2.6).at(7)).at(r * 1.5).ry(-45) };
});
export const uJoint = (id, vi, [R, r], o = {}) => {
  const p = uj(R, r);
  return N(id, vi, 'Universal joint', { d: 'Khớp chữ thập cho phép hai trục nghiêng với nhau mà vẫn truyền được lực quay.', how: 'Hai nạng đặt vuông góc cùng ôm một chữ thập. Trục nghiêng bao nhiêu thì chữ thập lắc bấy nhiêu.', bad: 'Kêu cạch khi vào số, rung sàn xe khi chạy nhanh.', care: 'Bơm mỡ mỗi 10.000 km nếu có vú mỡ.', ...o }, [
    N('cross', 'Chữ thập', 'Cross', { mat: 'steelMach', g: p.cross, ex: [0, 0, 0], d: 'Bốn ngõng trục tôi cứng, bên trong khoan đường mỡ.', v: 'Thép thấm cacbon' }),
    N('needles', 'Bi đũa', 'Needle rollers', { mat: 'chrome', g: p.needles, ex: [60, 0, 0], d: 'Hàng chục que thép nhỏ lăn quanh mỗi ngõng trục.', v: 'Thép ổ lăn' }),
    N('caps', 'Bốn chụp bi', 'Bearing caps', { mat: 'bearing', g: p.caps, ex: [110, 0, 0], d: 'Ép vào tai nạng.', v: 'Thép ổ lăn' }),
    N('clips', 'Phanh hãm', 'Snap rings', { mat: 'steelDark', g: p.clips, ex: [160, 0, 0], k: 1, d: 'Giữ chụp bi không văng ra.', v: 'Thép lò xo' }),
    N('nip', 'Vú mỡ', 'Grease nipple', { mat: 'brass', g: p.nip, ex: [-40, 0, 0], k: 1, d: 'Chỗ cắm súng bơm mỡ.', v: 'Đồng thau' }),
  ]);
};
/** khớp cầu (rô-tuyn): gốc = tâm quả cầu, chốt hướng +Y */
const bj = memo((R, k) => ({
  stud: ball(R).add(cy(R * 0.62, R * 0.5, R + 6), ly([[R + 4, 0], [R + 4, R * 0.7], [R + 30, R * 0.56], [R + 30, 0]], { c: 0.6 }), thread(R * 0.46, R + 30, R + 48)).crease(40),
  seat: ball(R + 2.6).cut(ball(R + 0.15), cy(R * 0.84, 0, 60), ...polar(4, (a) => box(-1, 1, -R * 0.2, 60, 4, 60).ry(a)), cy(R * 0.3, -60, 0)),
  house: ly([[-R - 8, 0], [-R - 8, R * 0.9], [-R - 4, R + 6.4], [R * 0.72, R + 6.4], [R * 0.72, R * 0.94], [R * 0.4, R * 1.05], [-R * 0.2, R + 2.8], [-R * 0.8, R * 0.86], [-R - 2.8, R * 0.3], [-R - 2.8, 0]], { c: 0.8 }).crease(40),
  boot: ly([[R * 0.72, R * 0.98], [R * 0.74, R + 7], [R * 0.95, R + 8.6], [R * 1.2, R + 6.6], [R * 1.46, R * 0.98], [R * 1.62, R * 0.74], [R * 1.62, R * 0.62], [R * 1.4, R * 0.74], [R * 1.12, R + 3.6], [R * 0.92, R + 5.6]]).crease(60),
  clips: grp(oring(R + 7.4, 0.9, 'y').at(0, R * 0.84), oring(R * 0.8, 0.8, 'y').at(0, R * 1.56)), nut: nut(Math.round(R * 0.92), { flange: true }).at(0, R + 30.5),
}));
export const ballJoint = (id, vi, R, o = {}) => { const p = bj(R), e = R * 2.6; return N(id, vi, 'Ball joint', { d: 'Khớp xoay được mọi hướng, giống khớp háng: bánh xe vừa nhấp nhô vừa bẻ lái được.', how: 'Quả cầu thép xoay trong chén nhựa có mỡ, cao su chụp giữ mỡ và chặn bụi.', bad: 'Kêu lộc cộc khi qua ổ gà, lái lệch, lốp mòn vẹt. Gãy rô-tuyn là mất lái.', care: 'Kiểm tra độ rơ và cao su chụp mỗi 10.000 km.', ...o }, [
  N('nut', 'Đai ốc', 'Nut', { mat: 'steelBright', g: p.nut, ex: [0, e * 2.6, 0], k: 1, d: 'Kéo chốt côn vào lỗ côn cho chặt.', v: 'Thép' }), N('clips', 'Hai vòng kẹp', 'Clips', { mat: 'spring', g: p.clips, ex: [0, e * 1.9, 0], k: 1, d: 'Giữ cao su chụp.', v: 'Thép lò xo' }), N('boot', 'Cao su chụp bụi', 'Dust boot', { mat: 'rubber', g: p.boot, ex: [0, e * 1.3, 0], d: 'Rách là nước vào, khớp hỏng rất nhanh.', v: 'Cao su' }),
  N('stud', 'Chốt cầu', 'Ball stud', { mat: 'steelMach', g: p.stud, ex: [0, e * 0.35, 0], d: 'Quả cầu liền thân côn và ren.', v: 'Thép hợp kim, đánh bóng' }), N('seat', 'Chén nhựa', 'Bearing seat', { mat: 'nylon', g: p.seat, ex: [0, -e * 0.55, 0], d: 'Ôm quả cầu, tự bôi trơn.', v: 'Nhựa POM' }), N('house', 'Vỏ khớp', 'Housing', { mat: 'steelForged', g: p.house, ex: [0, -e * 1.5, 0], d: 'Ép hoặc siết vào càng.', v: 'Thép rèn' })]); };
