// Kiểm tra nhanh dữ liệu, không cần trình duyệt:  node tools/check.mjs
import { readFileSync } from 'node:fs';
import { TOURS } from '../src/tours.js';
import { SYSTEMS } from '../src/systems.js';
const { nodes } = JSON.parse(readFileSync('data/car.json', 'utf8')), byId = new Map(nodes.map((n) => [n.id, n])), bad = [], keys = new Set(SYSTEMS.map((s) => s.key));
const has = (id) => id === 'xe' || (id.startsWith('sys-') ? keys.has(id.slice(4)) : byId.has(id));
for (const t of TOURS) t.steps.forEach((s, i) => { for (const k of ['go', 'hi', 'aim']) if (s[k] && !has(s[k])) bad.push(`chuyến ${t.id} bước ${i + 1}: không có bộ phận "${s[k]}"`); });
if (byId.size !== nodes.length) bad.push('có mã bộ phận bị trùng');
for (const n of nodes) { if (!n.vi) bad.push(n.id + ': thiếu tên'); if (!n.d) bad.push(n.id + ': thiếu mô tả'); if (/[-]{2}/.test(n.id)) bad.push(n.id + ': mã không được có hai gạch nối liền nhau'); if (/\b(undefined|NaN|null)\b/.test(JSON.stringify([n.vi, n.en, n.d, n.how, n.bad, n.care, n.spec].filter((x) => x !== undefined)))) bad.push(n.id + ': chữ hỏng'); }
for (const n of nodes) if (n.sys && !keys.has(n.sys)) bad.push(`${n.id}: hệ thống lạ "${n.sys}"`);
console.log(bad.length ? bad.slice(0, 40).join('\n') : `Ổn: ${nodes.length} nút, ${TOURS.reduce((a, t) => a + t.steps.length, 0)} bước dẫn đường, tên và mô tả đầy đủ.`); process.exit(bad.length ? 1 : 0);
