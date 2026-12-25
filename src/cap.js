// MẶT CẮT: tô kín đúng chỗ bị cắt đôi, trên cả ba hướng cắt.
// Cách biết một điểm của mặt phẳng cắt nằm trong lòng chi tiết nào: đi từ điểm đó vào trong theo hướng nhìn, gặp mặt sau thì cộng 1, gặp mặt trước thì trừ 1.
// Chi tiết nào cộng ra 1 là đang bị cắt ở đó. Cộng kèm số hiệu của chi tiết thì biết luôn đó là chi tiết nào, kể cả khi hai chi tiết lồng vào nhau.
import * as THREE from 'three';
import { CUTS, cutClass, FADE, U } from './materials.js';

const MAX = 2048, HOP = 64, mid = new THREE.Vector3(), half = new THREE.Vector3(), box = new THREE.Box3(), Z = new THREE.Vector3(0, 0, 1);
/** thể tích một lưới kín. Chi tiết nhỏ nằm lẫn trong chi tiết lớn (chốt trong khối đúc, mút trong bọc da) thì mặt cắt hiện chi tiết nhỏ */
export const volume = (g) => {
  if (g.vol !== undefined) return g.vol; const p = g.attributes.position.array, q = g.index.array; let v = 0;
  for (let i = 0; i < q.length; i += 3) { const a = q[i] * 3, b = q[i + 1] * 3, c = q[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }
  return (g.vol = Math.abs(v) / 6);
};

export class Cap {
  constructor(stage, model) {
    this.s = stage; this.m = model; this.list = []; this.sc = new THREE.Scene(); this.sc.matrixWorldAutoUpdate = false; const u = stage.mOut.uniforms;
    this.ids = new THREE.DataTexture(new Uint8Array(MAX * 4), MAX, 1); this.ids.needsUpdate = true;
    const uni = this.uni = { tS: { value: null }, tL: { value: this.ids }, nV: { value: new THREE.Vector3() }, cls: { value: CUTS.map(([c, h]) => { const k = new THREE.Color(c); return new THREE.Vector4(k.r, k.g, k.b, h); }) }, uMarkCol: U.uMarkCol, ink: u.ink, line: u.line, dpr: u.dpr };
    this.count = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uSec: U.uSec, id: { value: 0 }, fade: { value: 1 } },
      vertexShader: 'uniform vec4 uSec; varying float d; void main(){ vec4 w=modelMatrix*vec4(position,1.); d=dot(w.xyz,uSec.xyz)-uSec.w; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float id,fade; varying float d; void main(){ if(d>0.) discard;
        if(fade<.999 && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=fade) discard;
        float s=gl_FrontFacing?-1.:1.;
        #ifdef HALF
        gl_FragColor=s*vec4(1.,mod(id,32.),floor(id/32.),mod(id*id,29.));
        #else
        gl_FragColor=s*vec4(1.+${HOP}.*id,id*id,0.,0.);
        #endif
      }`,
    });
    // tấm phẳng đặt đúng mặt cắt: tô màu gạch chéo của từng chi tiết, kẻ nét mực chỗ hai chi tiết giáp nhau
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: uni, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
      vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `layout(location=1) out highp vec4 gAux;
        uniform highp sampler2D tS; uniform sampler2D tL; uniform vec3 nV,uMarkCol,ink; uniform vec4 cls[${CUTS.length}]; uniform float line,dpr;
        // số hiệu chi tiết bị cắt ở điểm ảnh p; 0 là chỗ trống, âm là có vật mà không rõ vật nào
        float who(ivec2 p){
          #ifdef HALF
          vec4 v=texelFetch(tS,p,0); float n=floor(v.x+.5); if(n<.5) return 0.; vec3 m=v.yzw/n; float k=floor(m.x+.5)+32.*floor(m.y+.5); return n<1.5 || (abs(m.x+32.*m.y-k)<.02 && abs(m.z-mod(k*k,29.))<.02) ? k : -1.;
          #else
          vec2 v=texelFetch(tS,p,0).xy; float s=floor((v.x+.5)/${HOP}.),n=floor(v.x-${HOP}.*s+.5); if(n<.5) return 0.; if(n<1.5) return s; float m=s/n,q=sqrt(max(0.,v.y/n-m*m)); if(n<2.5) return floor(m+q+.5);
          float a=m+q*1.41421356,b=m+q*.70710678; return n>3.5 ? floor(m+.5) : floor((abs(a-floor(a+.5))<abs(b-floor(b+.5))?a:b)+.5);
          #endif
        }
        void main(){ ivec2 p=ivec2(gl_FragCoord.xy); int r=max(1,int(.75*dpr+.5)); float c=who(p),k[8]; k[0]=who(p+ivec2(r,0)); k[1]=who(p-ivec2(r,0)); k[2]=who(p+ivec2(0,r)); k[3]=who(p-ivec2(0,r)); k[4]=who(p+ivec2(r,r)); k[5]=who(p-ivec2(r,r)); k[6]=who(p+ivec2(r,-r)); k[7]=who(p-ivec2(r,-r));
          bool dong=true; for(int i=1;i<8;i++) if(k[i]!=k[0]) dong=false; if(dong) c=k[0]; // một điểm lẻ loi: hai mép lưới chưa khít nhau
          float e=0.; if(c==0.){ for(int i=0;i<8;i+=2) if(k[i]>0. && k[i+1]>0. && k[i]!=k[i+1]){ c=k[i]; e=1.; } } // khe hẹp hơn một điểm ảnh giữa hai chi tiết: là nét mực
          if(c<=0.) discard; for(int i=0;i<8;i++) if(k[i]>0. && k[i]!=c) e=1.;
          vec4 l=texelFetch(tL,ivec2(int(c),0),0),g=cls[int(l.r*255.+.5)]; float hs=smoothstep(.62,.72,abs(fract((gl_FragCoord.x*g.a+gl_FragCoord.y)/10.)*2.-1.));
          vec3 col=mix(g.rgb,g.rgb*.66,hs); col=mix(col,uMarkCol,l.g*.5); gl_FragColor=vec4(mix(col,ink,e*line),1.); gAux=vec4(nV.xy*.5+.5,l.g,1.); }`,
    }));
    this.quad.matrixAutoUpdate = false; this.quad.frustumCulled = false; this.quad.renderOrder = -10; this.quad.visible = false; stage.scene.add(this.quad);
  }
  /** nơi cộng số: số thực 32 bit nếu máy cộng được, không thì 16 bit; máy quá cũ thì thôi, vẫn còn cách tô đơn giản trong vật liệu */
  target(W, H) {
    const ex = this.s.renderer.extensions, full = ex.has('EXT_color_buffer_float') && ex.has('EXT_float_blend') && !this.weak; if (!full && !ex.has('EXT_color_buffer_float') && !ex.has('EXT_color_buffer_half_float')) return null;
    if (this.rt && this.full !== full) { this.rt.dispose(); this.rt = null; }
    if (!this.rt) {
      this.full = full; this.rt = new THREE.WebGLRenderTarget(W, H, { type: full ? THREE.FloatType : THREE.HalfFloatType, format: full ? THREE.RGFormat : THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); this.uni.tS.value = this.rt.texture;
      for (const m of [this.count, this.quad.material]) { m.defines = full ? {} : { HALF: '' }; m.needsUpdate = true; }
    } else if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H);
    return this.rt;
  }
  /** bản sao của chi tiết, chỉ dùng để đếm */
  twin(n) { if (n.twin) return n.twin; const t = n.twin = new THREE.Mesh(n.geo, this.count); t.matrixAutoUpdate = t.matrixWorldAutoUpdate = false; t.matrixWorld = n.mesh.matrixWorld; t.onBeforeRender = (r, s, c, g, m) => { m.uniforms.id.value = n.no; m.uniforms.fade.value = n.cur === 'in' ? FADE.in.value : n.cur === 'out' ? FADE.out.value : 1; m.uniformsNeedUpdate = true; }; return t; }
  /** gọi trước mỗi lần vẽ hình chính */
  draw() {
    const { s, list } = this, sec = U.uSec.value, c = s.camera, { x: X, y: Y, z: V, w: W } = sec; this.quad.visible = false; if (U.uSecOn.value < 0.5) return;
    if (c.position.x * X + c.position.y * Y + c.position.z * V <= W) return; const rt = this.target(s.rt.width, s.rt.height); if (!rt) return; // đứng ở phía còn lại thì không nhìn thấy mặt cắt
    s.scene.updateMatrixWorld(); c.updateMatrixWorld(); list.length = 0; box.makeEmpty();
    for (const n of this.m.meshes) {
      if (!n.solid || !n.mesh.visible || n.cur === 'ghost') continue; const e = n.mesh.matrixWorld.elements, b = n.geo.boundingBox; b.getCenter(mid); b.getSize(half).multiplyScalar(0.5);
      const p = X * e[0] + Y * e[1] + V * e[2], q = X * e[4] + Y * e[5] + V * e[6], r = X * e[8] + Y * e[9] + V * e[10]; if (Math.abs(p * mid.x + q * mid.y + r * mid.z + X * e[12] + Y * e[13] + V * e[14] - W) >= Math.abs(p) * half.x + Math.abs(q) * half.y + Math.abs(r) * half.z) continue;
      const hx = Math.abs(e[0]) * half.x + Math.abs(e[4]) * half.y + Math.abs(e[8]) * half.z, hy = Math.abs(e[1]) * half.x + Math.abs(e[5]) * half.y + Math.abs(e[9]) * half.z, hz = Math.abs(e[2]) * half.x + Math.abs(e[6]) * half.y + Math.abs(e[10]) * half.z; mid.applyMatrix4(n.mesh.matrixWorld);
      box.min.min(half.set(mid.x - hx, mid.y - hy, mid.z - hz)); box.max.max(half.set(mid.x + hx, mid.y + hy, mid.z + hz)); list.push(n);
    }
    if (!list.length) return; if (list.length >= MAX) list.length = MAX - 1; list.sort((a, b) => volume(b.geo) - volume(a.geo) || a.i - b.i);
    const L = this.ids.image.data, kids = this.sc.children; kids.length = 0; let moi = false;
    list.forEach((n, i) => { const k = (n.no = i + 1) * 4, a = cutClass(n.mat.split('@')[0]), b = n.cur === 'hover' ? 255 : 0; if (L[k] !== a || L[k + 1] !== b) { L[k] = a; L[k + 1] = b; moi = true; } kids.push(this.twin(n)); }); if (moi) this.ids.needsUpdate = true;
    s.renderer.setRenderTarget(rt); s.renderer.render(this.sc, c);
    box.getCenter(mid); half.set(X, Y, V); mid.addScaledVector(half, W - mid.dot(half)); this.quad.position.copy(mid); this.quad.quaternion.setFromUnitVectors(Z, half); this.quad.scale.setScalar(box.min.distanceTo(box.max) / 2 * 1.01); this.quad.updateMatrix(); this.quad.updateMatrixWorld(true);
    this.uni.nV.value.copy(half).transformDirection(c.matrixWorldInverse); this.quad.visible = true;
  }
}
