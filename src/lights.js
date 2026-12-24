// ĐÈN XE: bật đèn thì phòng chụp tối dần, quanh bóng có quầng sáng, phía trước có luồng sáng và vệt sáng trên mặt đất, đèn trần soi khoang ghế
import * as THREE from 'three';
import { level, U } from './materials.js';

const ADD = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }; // cộng thêm ánh sáng, không che hình phía sau; gAux.a báo chỗ chói để lớp hoàn thiện bớt bóng khe và nét mực
const AUX = 'layout(location=1) out highp vec4 gAux;\n', v = new THREE.Vector3(), w = new THREE.Vector3(), V3 = THREE.Vector3, smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// [bộ phận, nhóm đèn (null: theo bộ phận), màu, bán kính quầng (m), hướng chiếu: trước, lên, ra ngoài]
const SPOTS = [
  [/^lamp[RL]\/lens$/, 'head', '#ffdc98', 0.5, [1, 0, 0]], [/^lamp[RL]\/drl$/, 'pos', '#ffffff', 0.16, [1, 0, 0]], [/^bumpF\/fog[RL]\/lens$/, 'fog', '#ffdf9c', 0.32, [1, 0, 0]], [/^carry\/lbar\/l$/, 'bar', '#e6efff', 0.32, [1, 0, 0]],
  [/^tail[RL]\/lr$/, 'tail', '#ff2410', 0.32, [-1, 0, 0.3]], [/^gate\/stop$/, 'brake', '#ff2410', 0.2, [-1, 0, 0]], [/^tail[RL]\/lw$/, 'rev', '#fff2d8', 0.24, [-1, 0, 0.2]],
  [/^tail[RL]\/la$/, null, '#ff8f10', 0.26, [-1, 0, 0.3]], [/^fend[RL]\/cor\/lens$/, null, '#ff8f10', 0.28, [0.7, 0, 0.7]], [/^d[FR][RL]\/mir\/l$/, null, '#ff8f10', 0.2, [1, 0, 0.2]],
];
// [nhóm đèn, gốc (m), dài, nửa cao và nửa rộng ở gốc, ở ngọn, chúc xuống, độ sáng, màu]
const BEAMS = [['head', [1.966, 0.928, 0.606], 3.4, [0.075, 0.075], [0.42, 0.66], 0.22, 1, '#ffdfa6'], ['head', [1.966, 0.928, -0.606], 3.4, [0.075, 0.075], [0.42, 0.66], 0.22, 1, '#ffdfa6'], ['fog', [2.063, 0.625, 0.56], 1.7, [0.035, 0.04], [0.16, 0.62], 0.2, 0.8, '#ffdc98'], ['fog', [2.063, 0.625, -0.56], 1.7, [0.035, 0.04], [0.16, 0.62], 0.2, 0.8, '#ffdc98'], ['bar', [0.382, 1.909, 0], 4, [0.02, 0.44], [0.5, 1.25], 0.7, 0.55, '#dfeaff']];
const W = 1.6; // khối bao rộng hơn luồng sáng ngần này lần, ra tới đó thì ánh sáng đã tan hết

/** khối bao của một luồng sáng: hình nón cụt bầu dục, bịt kín hai đầu, mặt quay vào trong để đứng trong luồng sáng vẫn thấy */
function hull([, o, len, a, b, drop]) {
  const N = 32, p = [], ix = []; for (const t of [0, 1]) for (let i = 0; i < N; i++) { const q = i / N * 2 * Math.PI, y = (a[0] + (b[0] - a[0]) * t) * W, z = (a[1] + (b[1] - a[1]) * t) * W; p.push(o[0] + len * t, o[1] - drop * t + y * Math.cos(q), o[2] + z * Math.sin(q)); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(i, i + N, j, j, i + N, j + N); if (i > 1) ix.push(0, i - 1, i, N, N + i, N + i - 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.map((x) => x * 1000), 3)); g.setIndex(ix); return g;
}

export class Lights {
  constructor(model, stage) {
    this.s = stage; this.m = model; this.d = 0; this.k = { head: 0, fog: 0, bar: 0, dome: 0 }; const quad = new THREE.PlaneGeometry(2, 2), root = model.root.obj; root.updateMatrixWorld(true);
    const mesh = (g, m, o, at) => { const q = new THREE.Mesh(g, m); q.visible = false; q.frustumCulled = false; q.renderOrder = o; q.matrixAutoUpdate = false; at.add(q); q.updateMatrix(); return q; };
    this.halos = []; for (const n of model.meshes) for (const [re, g, col, R, dir] of SPOTS) if (re.test(n.id)) {
      const b = n.geo.boundingBox, c = b.getCenter(new V3()), e = b.getSize(new V3()).multiplyScalar(0.5), ax = e.x > e.y && e.x > e.z ? 'x' : e.y > e.z ? 'y' : 'z', s = [e.x, e.y, e.z].sort((x, y) => y - x), h = s[0] > s[1] * 2 ? s[0] - s[1] : 0, A = c.clone(), B = c.clone(); A[ax] -= h; B[ax] += h; // bóng dài thì quầng cũng dài
      const W = n.mesh.matrixWorld, side = Math.sign(v.copy(c).applyMatrix4(W).z) || 1, d = new V3(dir[0], dir[1], dir[2] * side).normalize().applyMatrix3(new THREE.Matrix3().setFromMatrix4(W).invert()).normalize();
      this.halos.push({ n, g: g ?? n.lamp, c, d, m: mesh(quad, new THREE.ShaderMaterial({ ...ADD, uniforms: { a: { value: A }, b: { value: B }, R: { value: R }, col: { value: new THREE.Color(col) }, k: { value: 0 } },
        vertexShader: 'uniform vec3 a,b; uniform float R; varying vec2 q; varying float L; void main(){ vec3 A=(modelViewMatrix*vec4(a,1.)).xyz,B=(modelViewMatrix*vec4(b,1.)).xyz; vec2 d=B.xy-A.xy; L=length(d); vec2 t=L>1e-5?d/L:vec2(1.,0.),n=vec2(-t.y,t.x); vec3 c=position.x<0.?A:B; q=vec2(position.x<0.?-R:L+R,position.y*R); c.xy+=(t*position.x+n*position.y)*R; c*=1.-min(.5,.17/length(c)); gl_Position=projectionMatrix*vec4(c,1.); }', // kéo về phía mắt 17 cm để thân xe quanh đèn không cắt mất quầng
        fragmentShader: AUX + 'uniform vec3 col; uniform float R,k; varying vec2 q; varying float L; void main(){ float r=length(vec2(q.x-clamp(q.x,0.,L),q.y))/R,g=max(0.,1.-r),c=exp(-r*r*46.); gl_FragColor=vec4(col*k*(.42*g*g*g+.9*c),0.); gAux=vec4(0.,0.,0.,k*min(1.,c*1.6+g*g*g*.5)); }' }), 8, n.obj) });
    }
    // luồng sáng: đi dọc tia nhìn, cộng dần lượng sáng gặp trên đường, nhờ vậy nhìn từ hướng nào cũng mềm
    this.beams = BEAMS.map((b) => { const [g, o, L, a, e, dr, K, col] = b; return { g, K, m: mesh(hull(b), new THREE.ShaderMaterial({ ...ADD, side: THREE.FrontSide, uniforms: { o: { value: new V3(...o) }, ab: { value: new THREE.Vector4(...a, ...e) }, L: { value: L }, dr: { value: dr }, col: { value: new THREE.Color(col) }, k: { value: 0 } },
      vertexShader: 'varying vec3 P; void main(){ vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: AUX + `uniform vec3 o,col; uniform vec4 ab; uniform float L,dr,k; varying vec3 P;
        void main(){ vec3 C=cameraPosition,d=P-C; float fr=length(d); d/=fr; vec2 h=ab.zw*${W.toFixed(1)}; vec3 a=(vec3(o.x,max(0.,o.y-dr-h.x),o.z-h.y)-C)/d,b=(vec3(o.x+L,o.y+h.x,o.z+h.y)-C)/d,lo=min(a,b),hi=max(a,b); float n=max(max(lo.x,lo.y),max(lo.z,0.)),f=min(min(hi.x,hi.y),min(hi.z,fr)); if(f<=n) discard;
          float s=(f-n)/16.,j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),S=0.;
          for(int i=0;i<16;i++){ vec3 p=C+d*(n+s*(float(i)+j))-o; float t=clamp(p.x/L,0.,1.); vec2 q=vec2(p.y+dr*t,p.z)/mix(ab.xy,ab.zw,t); S+=exp(-2.4*dot(q,q))*(1.-t)*sqrt(1.-t)/(.42+t); }
          gl_FragColor=vec4(col*k*(1.-exp(-S*s*.34))*(1.-.8*smoothstep(.4,.92,-d.x)),0.); gAux=vec4(0.); } // nhìn thẳng vào đầu xe thì luồng sáng nhạt đi, nếu không nó phủ lên bánh trước làm bánh trông như trong suốt` }), 7, root) }; });
    const G = new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2).translate(3600, 4, 0); this.pool = mesh(G, new THREE.ShaderMaterial({ ...ADD, uniforms: { k: { value: new V3() } }, vertexShader: 'varying vec2 p; void main(){ p=position.xz*.001; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: AUX + 'uniform vec3 k; varying vec2 p; float el(vec2 c,vec2 r){ vec2 q=(p-c)/r; return exp(-dot(q,q)); } void main(){ vec3 c=vec3(1.,.86,.6)*k.x*.34*(el(vec2(4.3,.62),vec2(1.35,.6))+el(vec2(4.3,-.62),vec2(1.35,.6)))+vec3(1.,.84,.55)*k.y*.26*el(vec2(3.15,0.),vec2(.62,1.25))+vec3(.86,.93,1.)*k.z*.3*el(vec2(4.6,0.),vec2(1.7,1.9)); c*=smoothstep(4.5,3.2,abs(p.x-3.6))*smoothstep(4.5,3.2,abs(p.y)); gl_FragColor=vec4(c,0.); gAux=vec4(0.); }' }), -4, root);
    this.list = [...this.halos.map((h) => h.m), ...this.beams.map((b) => b.m), this.pool]; this.glow = model.meshes.filter((n) => n.d.glow && n.lamp);
  }
  /** car: đang nhìn cả xe hoặc một hệ thống; look: xe còn nguyên, chưa tháo rời hay cắt đôi. Trả về true khi còn thay đổi */
  update(dt, car, look, calm) {
    const S = this.s, st = calm ? 1 : 1 - Math.exp(-dt * 6), go = (a, b) => (Math.abs(b - a) < 0.004 ? b : a + (b - a) * st), lit = (g) => (car && look && this.glow.some((n) => n.lamp === g && n.look === 'base') ? level(g) : 0); let act = false;
    const dark = look && this.glow.some((n) => /^(head|fog|bar|dome|pos|sig)/.test(n.lamp) && (level(n.lamp) > 0 || (n.lamp.startsWith('sig') && this.haz)) && n.look === 'base') ? 1 : 0; if (this.on !== dark) { this.on = dark; document.documentElement.toggleAttribute('data-dusk', !!dark); } if (this.d !== dark) { this.d = go(this.d, dark); S.dim(this.d); act = true; }
    for (const k in this.k) { const t = lit(k); if (this.k[k] !== t) { this.k[k] = go(this.k[k], t); act = true; } }
    for (const b of this.beams) { b.m.visible = this.k[b.g] > 0; b.m.material.uniforms.k.value = this.k[b.g] * b.K; } this.pool.material.uniforms.k.value.set(this.k.head, this.k.fog, this.k.bar); this.pool.visible = this.k.head + this.k.fog + this.k.bar > 0 && S.ground.visible; U.uDome.value.w = this.k.dome;
    for (const h of this.halos) { const k = car && look && h.n.look === 'base' ? level(h.g) : 0; h.m.visible = k > 0; if (!h.m.visible) continue; const M = h.n.mesh.matrixWorld; v.copy(h.c).applyMatrix4(M); w.copy(h.d).transformDirection(M); h.m.material.uniforms.k.value = k * smooth((w.dot(v.subVectors(S.camera.position, v).normalize()) + 0.05) / 0.45); }
    return act;
  }
}
