// Gom giấy phép của các thư viện nằm trong trang, vì bản đăng công khai phải kèm theo
import { readdirSync, readFileSync } from 'node:fs';
const L = { 'three': 'vẽ hình 3D', 'three-mesh-bvh': 'tìm nhanh chi tiết dưới con trỏ', '@fontsource/barlow': 'phông chữ', '@fontsource/barlow-condensed': 'phông chữ' };
export const giayPhep = () => 'Trang này có dùng các thư viện dưới đây.\n\n' + Object.entries(L).map(([p, d]) => { const j = JSON.parse(readFileSync(`node_modules/${p}/package.json`, 'utf8')), f = readdirSync('node_modules/' + p).find((x) => /^licen[sc]e/i.test(x)); return `==== ${j.name} ${j.version} (${d}) · ${j.license} ====\n\n${readFileSync(`node_modules/${p}/${f}`, 'utf8').trim()}\n`; }).join('\n');
