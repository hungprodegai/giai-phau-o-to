// Tạo thư mục web/ để đăng lên mạng:  node tools/web.mjs  (chạy sau vite build và tools/pack.mjs)
// Khác với Xe-Oto.html: dữ liệu xe nằm riêng nên trang hiện ngay, có thanh báo đang tải, lần sau mở lại không phải tải lại.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { giayPhep } from './giay-phep.mjs';
const { homepage } = JSON.parse(readFileSync('package.json', 'utf8')), site = homepage.replace(/\/?$/, '/'), F = ['car.json', 'car.bin', 'vis.json'], h = createHash('sha256'); F.forEach((f) => h.update(readFileSync('data/' + f)));
mkdirSync('web/data', { recursive: true }); for (const f of F) copyFileSync('data/' + f, 'web/data/' + f);
let html = readFileSync('dist/index.html', 'utf8'); const a = html.indexOf('<script type="module"'), z = html.indexOf('</script>', a) + 9, code = html.slice(a, z); html = html.slice(0, a) + html.slice(z).replace('</body>', () => code + '\n</body>'); // chữ hiện ra trước, chương trình nằm cuối trang
const mo = html.match(/<meta name="description" content="([^"]*)">/)[1], ten = html.match(/<title>([^<]*)</)[1];
const doi = (a, b) => { if (html.split(a).length !== 2) throw new Error('dist/index.html khác thường ở ' + a); html = html.replace(a, () => b); };
doi('<html lang="vi">', `<html lang="vi" data-v="${h.digest('hex').slice(0, 10)}" data-n="${statSync('data/car.bin').size}">`);
doi('Đang lắp hơn 2.100 chi tiết của chiếc xe…</p>', 'Đang tải chiếc xe về…</p>');
// ảnh và lời giới thiệu hiện ra khi gửi link qua Zalo, Facebook, Messenger
doi('</title>', `</title>
<link rel="canonical" href="${site}">
<link rel="apple-touch-icon" href="icon.png">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:url" content="${site}"><meta property="og:title" content="${ten}"><meta property="og:description" content="${mo}">
<meta property="og:image" content="${site}bia.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<!-- Giấy phép của các thư viện: giay-phep.txt -->`);
writeFileSync('web/index.html', html); writeFileSync('web/giay-phep.txt', giayPhep()); copyFileSync('anh/bia.jpg', 'web/bia.jpg'); copyFileSync('anh/icon.png', 'web/icon.png'); copyFileSync('Xe-Oto.html', 'web/Xe-Oto.html');
console.log('web/: ' + readdirSync('web', { recursive: true }).filter((f) => statSync('web/' + f).isFile()).map((f) => `${f.replaceAll('\\', '/')} ${(statSync('web/' + f).size / 1048576).toFixed(2)} MB`).join(', '));
