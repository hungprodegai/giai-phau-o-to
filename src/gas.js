// KHÍ TRONG BỐN XI-LANH: xanh = nạp, tím = nén, cam = nổ, xám = xả. Chỉ hiện khi đang nhìn vào bên trong máy
import * as THREE from 'three';
import { material } from './materials.js';
import { strokeOf } from './motion.js';
export const STROKES = [{ vi: 'Nổ', c: '#ff6a1f' }, { vi: 'Xả', c: '#7d8184' }, { vi: 'Nạp', c: '#3f9bea' }, { vi: 'Nén', c: '#8a5cd6' }];
const C = STROKES.map((s) => new THREE.Color(s.c)), white = new THREE.Color('#ffd9a0'), lerp = (a, b, t) => a + (b - a) * t;

export class Gas {
  constructor(model, motion) {
    this.mo = motion; const e = model.byId.get('engine'), g = new THREE.CylinderGeometry(42.4, 42.4, 1, 48, 1).translate(0, 0.5, 0);
    this.list = [144, 48, -48, -144].map((x, i) => { const m = new THREE.Mesh(g, material('gas' + i)); m.position.x = x; m.renderOrder = 1; m.visible = false; m.frustumCulled = false; e.obj.add(m); return m; });
  }
  update(show) {
    this.list.forEach((m, i) => {
      m.visible = !!show; if (!show) return; const k = this.mo.deg - [0, 540, 180, 360][i], a = ((k % 720) + 720) % 720, s = strokeOf(i, this.mo.deg), t = (a % 180) / 180, y0 = 221 + this.mo.pist[i].y - 1, h = Math.max(1, 227 - y0), M = m.material; m.position.y = y0; m.scale.set(1, h, 1); m.updateMatrix();
      M.color.copy(C[s]); M.emissive.copy(C[s]); let o = 0.4, em = 0.25;
      if (s === 0) { M.emissive.lerp(white, Math.max(0, 1 - t * 2.2)); em = lerp(2.6, 0.35, Math.min(1, t * 1.4)); o = lerp(0.95, 0.5, t); } else if (s === 1) { o = 0.5; em = 0.1; } else if (s === 2) { o = 0.38; em = 0.22; } else { o = lerp(0.4, 0.9, t * t); em = lerp(0.2, 0.6, t); }
      M.opacity = o; M.emissiveIntensity = em;
    });
  }
}
