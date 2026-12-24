// Gộp trình xem và dữ liệu xe vào một file duy nhất, bấm đúp là chạy:  node tools/pack.mjs  → Xe-Oto.html
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { giayPhep } from './giay-phep.mjs';
let html = readFileSync('dist/index.html', 'utf8'); const a = html.indexOf('<script type="module"'), z = html.indexOf('</script>', a) + 9; if (a < 0) throw new Error('dist/index.html không có mã chương trình, hãy chạy vite build trước');
const code = html.slice(a, z); html = html.slice(0, a) + html.slice(z); // chữ hiện ra trước, chương trình nằm cuối trang
const tag = (id, s) => `<script type="text/plain" id="${id}">${s}</script>\n`, nodes = JSON.parse(readFileSync('data/car.json', 'utf8')).nodes.length;
const vis = existsSync('data/vis.json') ? readFileSync('data/vis.json', 'utf8') : ''; if (!vis || JSON.parse(vis).n !== nodes) console.log('Lưu ý: data/vis.json thiếu hoặc cũ, chạy node tools/vis.mjs để xe chạy nhẹ hơn.');
const data = tag('car-json', gzipSync(readFileSync('data/car.json'), { level: 9 }).toString('base64')) + tag('car-bin', readFileSync('data/car.bin').toString('base64')) + (vis ? tag('car-vis', vis) : '') + tag('giay-phep', giayPhep().replaceAll('</', '<\\/')), e = html.lastIndexOf('</body>');
html = html.slice(0, e) + data + code + '\n' + html.slice(e); writeFileSync('Xe-Oto.html', html); console.log(`Xe-Oto.html: ${(html.length / 1048576).toFixed(1)} MB`);
