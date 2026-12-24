// CHỮ NỔI: lấy nét chữ từ phông Barlow (có đủ dấu tiếng Việt) thành hình phẳng để đùn khối
import opentype from 'opentype.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { P, CrossSection } from './kernel.mjs';
const dir = fileURLToPath(new URL('../node_modules/@fontsource/barlow-condensed/files/', import.meta.url)), F = {};
const font = (w, sub) => (F[w + sub] ??= (() => { const b = readFileSync(`${dir}barlow-condensed-${sub}-${w}-normal.woff`); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); })());
/** chữ cao h (chữ in hoa), căn giữa (a=0.5), trái (0) hoặc phải (1); track: giãn chữ (tỉ lệ của h) */
export function txt(str, h = 10, { w = 600, a = 0.5, track = 0.04, n = 2 } = {}) {
  const polys = []; let x = 0; const cap = 0.7;
  for (const ch of String(str)) {
    const f = ['latin', 'vietnamese', 'latin-ext'].map((s) => { try { return font(w, s); } catch { return null; } }).find((q) => q && q.charToGlyphIndex(ch) > 0);
    if (!f) { x += h * 0.3; continue; }
    const g = f.charToGlyph(ch), k = h / cap, p = g.getPath(0, 0, k); let cur = null, lx = 0, ly = 0;
    for (const c of p.commands) {
      if (c.type === 'M') { if (cur?.length > 2) polys.push(cur); cur = [[x + c.x, -c.y]]; } else if (c.type === 'L') cur.push([x + c.x, -c.y]);
      else if (c.type === 'Q') for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; cur.push([x + u * u * lx + 2 * u * t * c.x1 + t * t * c.x, -(u * u * ly + 2 * u * t * c.y1 + t * t * c.y)]); }
      else if (c.type === 'C') for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; cur.push([x + u * u * u * lx + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x, -(u * u * u * ly + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y)]); }
      if (c.x !== undefined) { lx = c.x; ly = c.y; }
    }
    if (cur?.length > 2) polys.push(cur);
    x += g.advanceWidth / f.unitsPerEm * k + h * track;
  }
  x -= h * track; return new P(CrossSection.nonZero(polys).simplify(h * 0.008)).at(-x * a, -h / 2);
}
