// ───────── KÍCH THƯỚC CHUNG CỦA XE (mm) ─────────
// Gốc toạ độ: mặt đất, giữa hai trục bánh. X trước, Y lên, Z phải (bên phụ).
export const CAR = {
  xF: 1350, xR: -1350,          // tâm cầu trước / cầu sau
  track: 780,                   // nửa vệt bánh
  Rw: 390,                      // bán kính bánh xe
  engine: [1250, 655, 0],       // tâm trục khuỷu
  rail: 420, railY: 540,        // dầm dọc khung gầm
  floor: 660, belt: 1150, roof: 1790,
};
// ───────── ĐỘNG CƠ (hệ toạ độ riêng: gốc = tâm trục khuỷu, giữa máy) ─────────
export const E = {
  bore: 86, stroke: 86, rod: 146, comp: 32, pitch: 96,
  get r() { return this.stroke / 2; },
  get deck() { return this.r + this.rod + this.comp; },           // 221
  cyl: [144, 48, -48, -144],                                      // vị trí 4 xi-lanh dọc X
  phase: [0, 180, 180, 0],                                        // góc khuỷu
  main: [192, 96, 0, -96, -192],                                  // 5 cổ trục chính
  jm: 27.5, jr: 24,                                               // bán kính cổ chính / cổ biên
  half: 200,                                                      // nửa chiều dài thân máy
  camY: 357, camZ: 65, va: 20,                                    // tâm trục cam, góc nghiêng xu-páp
  beltX: 285,                                                     // mặt phẳng dây đai
};
// ───────── HỘP SỐ (gốc = tâm trục sơ cấp, mặt trước vỏ hộp) ─────────
export const G = { x: 880, cd: 78 };
// góc đặt 8 bu-lông giữa thân máy và vỏ côn (0° = sang phải, 90° = lên), tránh chỗ máy đề
export const BELL = [-17, 45, 74, 106, 135, 155, 176, 197];
