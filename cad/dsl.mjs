// Cách khai báo một chi tiết / cụm chi tiết:
//   N('id', 'Tên tiếng Việt', 'English name', { mat, g, at, rot, mir, ex, d, ... }, [các chi tiết con])
//     g   : hình khối            mat : vật liệu (xem src/materials.js)
//     at  : gốc toạ độ (cũng là tâm quay)   rot : góc xoay [x,y,z] độ   mir : 'z' = đối xứng gương trái/phải
//     ex  : hướng bung ra khi bóc tách (mm)
//     d   : nó làm gì    how : hoạt động ra sao   bad : dấu hiệu hỏng   care : bảo dưỡng   spec : thông số [[tên, giá trị]…]
//     v   : chất liệu    k : 1 = chi tiết phụ (bu-lông, gioăng nhỏ) – ẩn nhãn khi đông
export const N = (id, vi, en, o = {}, kids = []) => ({ id, vi, en, ...o, kids: kids.flat(9).filter(Boolean) });
/** dịch chuyển hướng bung của một nút */
export const EX = (n, ex) => ({ ...n, ex });
