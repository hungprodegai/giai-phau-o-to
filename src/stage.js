// SÂN KHẤU: máy vẽ, ánh sáng phòng chụp, camera xoay quanh vật, và lớp hoàn thiện hình (bóng khe, nét mực, viền chọn)
import * as THREE from 'three';
import { groundMaterial } from './materials.js';

const QUAD = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const damp = (cur, vel, to, st, dt) => { // lò xo tắt dần: vào êm, ra êm
  const w = 2 / Math.max(1e-4, st), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = cur - to, t = (vel + w * ch) * dt;
  return [to + (ch + t) * e, (vel - w * t) * e];
};

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0); r.info.autoReset = false;
    // điện thoại hay ngắt phần vẽ 3D khi chuyển ứng dụng; lúc nối lại phải dựng lại nền trong suốt, phòng chụp và bóng đổ
    canvas.addEventListener('webglcontextrestored', () => { r.setClearColor(0, 0); this.room(); r.shadowMap.needsUpdate = true; this.dirty = 3; });
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(28, 1, 0.01, 60);
    this.cam = { t: new THREE.Vector3(0, 0.8, 0), yaw: -0.6, pitch: 0.24, dist: 9 }; this.to = { t: this.cam.t.clone(), yaw: -0.6, pitch: 0.24, dist: 9 };
    this.vel = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, dist: 0 }; this.smooth = 0.32; this.inset = { l: 0, r: 0, t: 0, b: 0 };
    this.res = 1; this.ao = true; this.dirty = 3; this.radius = 2.5; this.n = 0;
    this.lights(); this.post();
  }
  lights() {
    const env = this.env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; float bx(vec2 p,vec2 c,vec2 h,float s){ vec2 q=smoothstep(h+s,h-s,abs(p-c)); return q.x*q.y; }
      void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(vec3(.36,.36,.355),vec3(.52,.54,.56),smoothstep(-.5,.02,y)); c*=1.-.62*exp(-pow((y+.12)/.13,2.)); c=mix(c,vec3(.30,.33,.36),smoothstep(.05,.75,y));
        if(y>.08){ vec2 p=v.xz/y; c+=6.2*bx(p,vec2(.25,-.15),vec2(1.25,.36),.1); c+=2.3*bx(p,vec2(-.2,1.75),vec2(1.7,.2),.12); c+=1.6*bx(p,vec2(-2.7,-.3),vec2(.25,1.5),.15); }
        if(v.x>.15){ vec2 p=v.yz/v.x; c+=vec3(2.6,2.5,2.35)*bx(p,vec2(.42,-.5),vec2(.32,.55),.08); }
        if(v.z<-.2){ vec2 p=v.xy/-v.z; c+=vec3(1.9,2.,2.1)*bx(p,vec2(-.35,.45),vec2(.75,.24),.08); }
        if(v.z>.2){ vec2 p=v.xy/v.z; c+=vec3(1.7,1.8,1.95)*bx(p,vec2(.3,.5),vec2(.95,.18),.08); }
        if(v.x<-.25){ vec2 p=v.yz/-v.x; c+=1.6*bx(p,vec2(.5,.25),vec2(.24,.7),.08); }
        gl_FragColor=vec4(c,1.); }` })));
    this.room();
    const k = this.key = new THREE.DirectionalLight('#fff6ea', 1.7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 3; k.shadow.bias = -0.0004; k.shadow.normalBias = 0.5;
    this.scene.add(k, k.target); const f = this.fill = new THREE.DirectionalLight('#dfeaff', 0.55); this.dusk = 0; this.light(0); f.position.set(-3, 2, 4); this.scene.add(f); this.keyDir = new THREE.Vector3(0.42, 1, -0.5).normalize();
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), groundMaterial(6)); this.ground.scale.setScalar(6); this.ground.receiveShadow = true; this.ground.renderOrder = -5; this.scene.add(this.ground);
  }
  /** chụp phòng thành ảnh phản chiếu lên xe */
  room() { const pm = new THREE.PMREMGenerator(this.renderer); this.scene.environment = pm.fromScene(this.env, 0.012, 0.1, 40).texture; pm.dispose(); }
  post() {
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const o = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 4, type: THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.rt.textures[0].colorSpace = THREE.SRGBColorSpace; this.rt.textures[1].colorSpace = THREE.NoColorSpace; this.ao1 = new THREE.WebGLRenderTarget(4, 4, o); this.ao2 = new THREE.WebGLRenderTarget(4, 4, o);
    const c = this.com = { tC: { value: this.rt.textures[0] }, tA: { value: this.rt.textures[1] }, tD: { value: this.rt.depthTexture }, tO: { value: this.ao1.texture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, iP: { value: new THREE.Matrix4() } };
    this.mAO = mk(`varying vec2 vUv; uniform sampler2D tA,tD; uniform mat4 iP; uniform vec2 px; uniform float R,K,sd; 
      vec3 vp(vec2 u){ vec4 p=iP*vec4(u*2.-1.,texture2D(tD,u).x*2.-1.,1.); return p.xyz/p.w; }
      void main(){ float d=texture2D(tD,vUv).x; if(d>=1.){ gl_FragColor=vec4(1.); return; }
        vec3 P=vp(vUv); vec2 e=texture2D(tA,vUv).xy*2.-1.; vec3 N=vec3(e,sqrt(max(0.,1.-dot(e,e)))); float rp=min(K*R/-P.z,.13);
        float a=6.2831853*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+sd),s=0.; float asp=px.x/px.y;
        for(int i=0;i<14;i++){ float f=(float(i)+.5)/14.,t=a+float(i)*2.399963; vec2 u=vUv+vec2(cos(t)*asp,sin(t))*rp*sqrt(f)*(.35+.65*f); vec3 v=vp(u)-P; float l2=dot(v,v); float fa=max(0.,1.-l2/(R*R)); s+=fa*fa*max(0.,dot(v,N)/sqrt(l2+1e-9)-.06); }
        gl_FragColor=vec4(clamp(1.-s*2.6/14.*1.9,0.,1.),0.,0.,1.); }`, { tA: c.tA, tD: c.tD, iP: c.iP, px: c.px, R: { value: 0.1 }, K: { value: 1 }, sd: { value: 0 } });
    this.mBl = mk(`varying vec2 vUv; uniform sampler2D tO,tD; uniform vec2 dir,nf; float L(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      void main(){ float c=L(texture2D(tD,vUv).x),s=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 u=vUv+dir*float(i); float k=exp(-float(i*i)*.16)*max(0.,1.-abs(L(texture2D(tD,u).x)-c)/(c*.012)); s+=texture2D(tO,u).x*k; w+=k; } gl_FragColor=vec4(s/max(w,1e-4),0.,0.,1.); }`, { tO: { value: null }, tD: c.tD, dir: { value: new THREE.Vector2() }, nf: c.nf });
    this.mOut = mk(`varying vec2 vUv; uniform sampler2D tC,tA,tD,tO; uniform vec2 px,nf; uniform vec3 bg0,bg1,ink,mark; uniform float line,aoK,dpr; uniform vec2 ctr;
      float L(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      vec3 sr(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
      void main(){ vec4 c=texture2D(tC,vUv),a=texture2D(tA,vUv); float ao=mix(1.,texture2D(tO,vUv).x,aoK);
        vec2 q=(vUv-ctr)*vec2(px.y/px.x,1.); vec3 bg=mix(bg0,bg1,smoothstep(.15,1.05,length(q)));
        vec2 o=px*.75*dpr; float d0=L(texture2D(tD,vUv).x),d1=L(texture2D(tD,vUv+vec2(o.x,0.)).x),d2=L(texture2D(tD,vUv-vec2(o.x,0.)).x),d3=L(texture2D(tD,vUv+vec2(0.,o.y)).x),d4=L(texture2D(tD,vUv-vec2(0.,o.y)).x);
        float t1=L(texture2D(tD,vUv+vec2(o.x,0.)*2.2).x),t2=L(texture2D(tD,vUv-vec2(o.x,0.)*2.2).x),t3=L(texture2D(tD,vUv+vec2(0.,o.y)*2.2).x),t4=L(texture2D(tD,vUv-vec2(0.,o.y)*2.2).x);
        vec4 g=abs(vec4(d1,d2,d3,d4)-d0),h=abs(vec4(t1,t2,t3,t4)-d0); float sx=min(g.x,g.y),sy=min(g.z,g.w); vec4 sl=vec4(sx,sx,sy,sy),st=max(vec4(0.),min(g-sl,h-sl*2.2));
        float ed=max(max(st.x,st.y),max(st.z,st.w))/(min(d0,min(min(d1,d2),min(d3,d4))));
        vec4 n1=texture2D(tA,vUv+vec2(o.x,o.y)*.7),n2=texture2D(tA,vUv-vec2(o.x,o.y)*.7),n3=texture2D(tA,vUv+vec2(o.x,-o.y)*.7),n4=texture2D(tA,vUv+vec2(-o.x,o.y)*.7);
        vec2 w1=texture2D(tA,vUv+vec2(o.x,o.y)*2.).xy,w2=texture2D(tA,vUv-vec2(o.x,o.y)*2.).xy,w3=texture2D(tA,vUv+vec2(o.x,-o.y)*2.).xy,w4=texture2D(tA,vUv+vec2(-o.x,o.y)*2.).xy;
        float en=min(length(n1.xy-n2.xy)+length(n3.xy-n4.xy),1.25*(length(w1-w2)+length(w3-w4))); float cv=min(min(n1.a,n2.a),min(n3.a,n4.a));
        float e=max(smoothstep(.006,.03,ed),smoothstep(.45,1.15,en)*.55*cv)*line*smoothstep(0.,.4,max(a.a,max(max(n1.a,n2.a),max(n3.a,n4.a))));
        vec3 col=c.rgb*mix(1.,ao,min(1.,a.a));
        col=col+bg*(1.-c.a); col=mix(col,ink,e);
        float m=0.; for(int i=0;i<12;i++){ float t=float(i)*.5236; m=max(m,texture2D(tA,vUv+vec2(cos(t),sin(t))*px*1.9*dpr).z); }
        float mo=clamp(m-a.z,0.,1.); col=mix(col,mark,smoothstep(.15,.75,mo));
        gl_FragColor=vec4(sr(col)+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.); }`,
      { ...c, bg0: { value: new THREE.Color() }, bg1: { value: new THREE.Color() }, ink: { value: new THREE.Color() }, mark: { value: new THREE.Color('#ff4a10') }, line: { value: 0.75 }, aoK: { value: 1 }, dpr: { value: 1 }, ctr: { value: new THREE.Vector2(0.5, 0.5) } });
    this.rf = new THREE.WebGLRenderTarget(4, 4, o);
    this.mFx = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; float Y(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      void main(){ vec3 m=texture2D(t,vUv).rgb; float a=Y(texture2D(t,vUv+px*vec2(-.5,-.5)).rgb),b=Y(texture2D(t,vUv+px*vec2(.5,-.5)).rgb),c=Y(texture2D(t,vUv+px*vec2(-.5,.5)).rgb),d=Y(texture2D(t,vUv+px*vec2(.5,.5)).rgb),y=Y(m);
        float lo=min(y,min(min(a,b),min(c,d))),hi=max(y,max(max(a,b),max(c,d))); if(hi-lo<max(.03,hi*.07)){ gl_FragColor=vec4(m,1.); return; }
        vec2 g=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); float r=max((a+b+c+d)*.03125,.0078125),k=1./(min(abs(g.x),abs(g.y))+r); g=clamp(g*k,-6.,6.)*px;
        vec3 A=.5*(texture2D(t,vUv+g*(1./3.-.5)).rgb+texture2D(t,vUv+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,vUv-g*.5).rgb+texture2D(t,vUv+g*.5).rgb); float z=Y(B); gl_FragColor=vec4(z<lo||z>hi?A:B,1.); }`, { t: { value: this.rf.texture }, px: c.px });
    const ex = this.renderer.extensions; if (ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float')) this.acc = new THREE.WebGLRenderTarget(4, 4, { ...o, type: THREE.HalfFloatType });
    this.mAdd = mk('varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,k); }', { t: { value: this.rf.texture }, k: { value: 1 } }); this.mAdd.transparent = true;
    this.mShow = mk('varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.); }', { t: { value: this.acc?.texture } });
    this.fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.fsq.frustumCulled = false; this.fscene = new THREE.Scene().add(this.fsq); this.fcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  theme(dark) {
    const u = this.mOut.uniforms; this.dark = dark; u.ink.value.set(dark ? '#05080a' : '#141a1e'); this.dim(this.dusk);
    this.ground.material.opacity = dark ? 0.62 : 0.34; this.ground.material.userData.blob.value.z = dark ? 0.75 : 0.5; this.dirty = 3;
  }
  /** tắt bớt đèn phòng để nhìn rõ đèn xe: 0 sáng, 1 tối */
  dim(k) { const { bg0, bg1 } = this.mOut.uniforms, d = this.dark, c = new THREE.Color(); this.dusk = k; bg0.value.set(d ? '#2b3134' : '#f8f9f8').lerp(c.set(d ? '#1a2124' : '#2b3539'), k); bg1.value.set(d ? '#14181a' : '#e2e5e4').lerp(c.set(d ? '#0a0d0f' : '#11181b'), k); this.light(k); this.dirty = Math.max(this.dirty, 2); }
  light(k) { this.scene.environmentIntensity = 0.92 * (1 - 0.7 * k); this.key.intensity = 1.7 * (1 - 0.78 * k); this.fill.intensity = 0.55 * (1 - 0.5 * k); }
  /** res: hệ số nét, tự giảm khi máy yếu và đang chuyển động */
  size(w, h, dpr = this.dpr0, res = this.res) {
    this.w = w; this.h = h; this.dpr0 = dpr; this.res = res; const s = this.dpr = Math.min(dpr, 2) * res;
    this.renderer.setPixelRatio(s); this.renderer.setSize(w, h, false); const W = Math.max(2, Math.round(w * s)), H = Math.max(2, Math.round(h * s));
    this.rt.setSize(W, H); const k = dpr > 1.4 ? 0.5 : 0.6; this.ao1.setSize(Math.round(W * k), Math.round(H * k)); this.ao2.setSize(Math.round(W * k), Math.round(H * k));
    this.rf.setSize(W, H); this.acc?.setSize(W, H); this.com.px.value.set(1 / W, 1 / H); this.mOut.uniforms.dpr.value = Math.max(0.75, s); this.dirty = Math.max(this.dirty, 1);
  }
  /** đặt nơi camera cần tới; smooth = thời gian bay (giây) */
  fly({ t, yaw, pitch, dist }, smooth = 0.42) {
    if (t) this.to.t.copy(t); if (dist) this.to.dist = dist; if (pitch !== undefined) this.to.pitch = pitch;
    if (yaw !== undefined) { let d = (yaw - this.cam.yaw) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; this.to.yaw = this.cam.yaw + d; }
    this.smooth = smooth; this.dirty = 3;
  }
  jump() { this.cam.t.copy(this.to.t); this.cam.yaw = this.to.yaw; this.cam.pitch = this.to.pitch; this.cam.dist = this.to.dist; for (const k in this.vel) this.vel[k] = 0; }
  /** khoảng cách để quả cầu bán kính r vừa khung nhìn trống */
  fit(r) { const f = Math.tan(this.camera.fov * Math.PI / 360), fw = this.w - this.inset.l - this.inset.r, fh = this.h - this.inset.t - this.inset.b; return r / Math.sin(Math.atan(f * Math.min(fw / this.h, fh / this.h) * 0.98)); }
  update(dt) {
    const c = this.cam, g = this.to, v = this.vel, s = this.smooth; 
    const st = (o, k, vk, to, tt = s) => { const [a, b] = damp(o[k], v[vk], to, tt, dt); o[k] = a; v[vk] = b; };
    st(c.t, 'x', 'x', g.t.x); st(c.t, 'y', 'y', g.t.y); st(c.t, 'z', 'z', g.t.z); st(c, 'yaw', 'yaw', g.yaw); st(c, 'pitch', 'pitch', g.pitch);
    const o = { l: Math.log(c.dist) }; st(o, 'l', 'dist', Math.log(g.dist)); c.dist = Math.exp(o.l);
    const e = Math.max(c.t.distanceTo(g.t) / c.dist, Math.abs(c.yaw - g.yaw), Math.abs(c.pitch - g.pitch), Math.abs(Math.log(c.dist / g.dist))); if (e > 4e-4) this.dirty = Math.max(this.dirty, 2); else if (e > 1e-9) { this.jump(); this.dirty = Math.max(this.dirty, 1); } this.gap = e; // lệch dưới nửa điểm ảnh thì coi như đã tới
    this.pose(this.camera, c); const i = this.inset;
    this.mOut.uniforms.ctr.value.set(0.5 - (i.r - i.l) / 2 / this.w, 0.5 + (i.b - i.t) / 2 / this.h);
  }
  /** đặt một máy quay vào chỗ c = { t, yaw, pitch, dist } */
  pose(cam, c) {
    const cp = Math.cos(c.pitch); cam.position.set(c.t.x + c.dist * cp * Math.cos(c.yaw), c.t.y + c.dist * Math.sin(c.pitch), c.t.z + c.dist * cp * Math.sin(c.yaw)); cam.lookAt(c.t);
    cam.near = Math.max(0.0008, Math.min(c.dist * 0.2, Math.max(c.dist * 0.02, c.dist - this.radius * 1.6))); cam.far = c.dist + this.radius * 2.4 + 9 * Math.min(1, c.dist);
    cam.aspect = this.w / this.h; const i = this.inset; cam.setViewOffset(this.w, this.h, (i.r - i.l) / 2, (i.b - i.t) / 2, this.w, this.h); return cam;
  }
  /** máy quay ở đúng chỗ sắp bay tới: xếp trước tên gọi trong lúc còn đang bay */
  goal() { const c = this.pose(this.cam2 ??= new THREE.PerspectiveCamera(this.camera.fov), this.to); c.updateMatrixWorld(); return c; }
  /** đèn chính + bóng đổ bám theo vùng đang xem */
  shadow(center, r) {
    const k = this.key, s = k.shadow.camera; k.target.position.copy(center); k.position.copy(center).addScaledVector(this.keyDir, r * 3); k.target.updateMatrixWorld();
    s.left = s.bottom = -r * 1.08; s.right = s.top = r * 1.08; s.near = r * 0.5; s.far = r * 6; s.updateProjectionMatrix(); k.shadow.normalBias = r * 0.0035; k.shadow.bias = -0.0005; this.renderer.shadowMap.needsUpdate = true; this.dirty = Math.max(this.dirty, 1);
  }
  /** camera đứng yên: chồng dần các lần vẽ lệch nhau dưới một điểm ảnh, ống dây mảnh hiện liền nét và mép mịn hẳn; trả về true khi còn việc */
  refine() {
    if (!this.acc || this.n >= 16) return false; const i = this.n + 1, c = this.camera, v = { ...c.view }, h = (k, b) => { let f = 1, r = 0; while (k) { f /= b; r += f * (k % b); k = Math.floor(k / b); } return (r - 0.5) / this.dpr; };
    c.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX + h(i, 2), v.offsetY + h(i, 3), v.width, v.height); this.render(i); c.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); return true;
  }
  /** i = 0: vẽ thẳng ra màn hình; i > 0: lần chồng thứ i của refine() */
  render(i = 0) {
    this.n = i; this.mAO.uniforms.sd.value = (i * 0.618034) % 1;
    const r = this.renderer, c = this.camera; r.info.reset(); this.com.nf.value.set(c.near, c.far); this.com.iP.value.copy(c.projectionMatrixInverse);
    this.cap?.draw(); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c); if (this.cap) this.cap.quad.visible = false;
    const f = (m, t) => { this.fsq.material = m; r.setRenderTarget(t); r.render(this.fscene, this.fcam); };
    if (this.ao) {
      const a = this.mAO.uniforms, b = this.mBl.uniforms; a.R.value = Math.min(this.radius * 0.16, this.cam.dist * 0.05); a.K.value = 0.5 * c.projectionMatrix.elements[5];
      f(this.mAO, this.ao1); b.tO.value = this.ao1.texture; b.dir.value.set(1 / this.ao1.width, 0); f(this.mBl, this.ao2); b.tO.value = this.ao2.texture; b.dir.value.set(0, 1 / this.ao1.height); f(this.mBl, this.ao1); this.mOut.uniforms.aoK.value = 1;
    } else this.mOut.uniforms.aoK.value = 0;
    f(this.mOut, this.rf); if (!i) { f(this.mFx, null); return; }
    this.mAdd.uniforms.k.value = 1 / i; r.autoClear = false; f(this.mAdd, this.acc); r.autoClear = true; if (i > 3) f(this.mShow, null);
  }
}
