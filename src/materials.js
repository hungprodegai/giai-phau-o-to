// VẬT LIỆU: kim loại, sơn, cao su, nhựa… và các "biến thể" khi rê chuột, mờ dần, nhìn xuyên, cắt đôi
import * as THREE from 'three';

const M = (color, metalness, roughness, o = {}) => ({ color, metalness, roughness, ...o });
/** màu chỉnh được trong giao diện */
export const LIB = {
  paint: M('#1c6b66', 0.1, 0.42, { clearcoat: 1, clearcoatRoughness: 0.04, env: 1.0 }),
  paintRoof: M('#efe9da', 0, 0.4, { clearcoat: 1, clearcoatRoughness: 0.05 }),
  paintWheel: M('#ece5d3', 0, 0.42, { clearcoat: 0.8, clearcoatRoughness: 0.1 }),
  paintFrame: M('#2a2d30', 0.25, 0.46, { grain: [0.35, 0.05] }),
  paintFilter: M('#e8711c', 0.1, 0.38),
  paintCover: M('#a8281d', 0.15, 0.5, { grain: [0.9, 0.35], clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  castIron: M('#6d7276', 0.62, 0.6, { grain: [0.55, 0.42] }),
  steelForged: M('#7d8184', 0.85, 0.46, { grain: [0.4, 0.2] }),
  steelMach: M('#b9bdc1', 1, 0.27),
  steel: M('#a3a8ad', 1, 0.36),
  steelBright: M('#ced2d6', 1, 0.22),
  steelDark: M('#4b4f54', 0.9, 0.4),
  spring: M('#7f868c', 1, 0.3),
  chrome: M('#e8eaec', 1, 0.09),
  bearing: M('#c7ccd1', 1, 0.17),
  bearingShell: M('#b7a98f', 1, 0.3),
  aluCast: M('#bfc3c6', 0.8, 0.52, { grain: [0.7, 0.32] }),
  aluMach: M('#d6d9dc', 1, 0.3),
  brass: M('#cfa552', 1, 0.28),
  bronze: M('#b0793f', 1, 0.33),
  copper: M('#c8693a', 1, 0.26),
  copperRed: M('#a63a20', 0.75, 0.32),
  heatInk: M('#8e3d26', 0, 0.6, { opacity: 0.85 }),
  gold: M('#e3b75a', 1, 0.2),
  exhaust: M('#8a7f74', 0.85, 0.5, { grain: [0.4, 0.3] }),
  exhaustHot: M('#836a5b', 0.75, 0.5, { grain: [0.4, 0.3] }),
  rubber: M('#26282a', 0, 0.82, { grain: [1.1, 0.16] }),
  tire: M('#222426', 0, 0.88, { grain: [0.6, 0.2] }),
  rubberGrey: M('#55595c', 0, 0.8),
  silicone: M('#c9553a', 0, 0.55),
  hoseBlue: M('#27588f', 0, 0.5),
  plastic: M('#303437', 0, 0.55, { grain: [1.5, 0.14] }),
  plasticGrey: M('#8a9095', 0, 0.55, { grain: [1.5, 0.1] }),
  plasticLight: M('#d9d9d4', 0, 0.5),
  plasticYellow: M('#f2b41b', 0, 0.42),
  plasticRed: M('#cf2f22', 0, 0.4),
  plasticBlue: M('#2b69ad', 0, 0.42),
  plasticGreen: M('#2f8a55', 0, 0.45),
  plasticWhite: M('#eeeeea', 0, 0.42),
  nylon: M('#e6dcc2', 0, 0.5),
  gasket: M('#5d6f7d', 0.25, 0.6),
  gasketRed: M('#a8432f', 0, 0.62),
  paper: M('#dcb872', 0, 0.85, { grain: [1, 0.2] }),
  foam: M('#d9c48f', 0, 0.95, { grain: [0.5, 0.5] }),
  felt: M('#6f7072', 0, 1, { grain: [0.8, 0.5] }),
  carpet: M('#3b3d40', 0, 1, { grain: [0.4, 0.55] }),
  leather: M('#8a4b2c', 0, 0.6, { grain: [0.42, 0.26], sheen: 0.3 }),
  leatherDark: M('#2f2e2f', 0, 0.62, { grain: [0.42, 0.26] }),
  fabric: M('#c9c0ae', 0, 0.95, { grain: [0.8, 0.4] }),
  ceramic: M('#f3f1ea', 0, 0.22, { clearcoat: 0.6 }),
  catalyst: M('#c8b99b', 0, 0.85),
  friction: M('#4d4640', 0.15, 0.85, { grain: [0.9, 0.55] }),
  brakeDisc: M('#a9aeb2', 0.95, 0.34),
  magnet: M('#565a5f', 0.6, 0.45),
  pcb: M('#1f6b45', 0.1, 0.4),
  chip: M('#1d1f21', 0.1, 0.4),
  lead: M('#80858c', 0.7, 0.55),
  oil: M('#c17d12', 0, 0.06, { opacity: 0.62 }),
  coolant: M('#1fa870', 0, 0.05, { opacity: 0.55 }),
  fluid: M('#e2c25b', 0, 0.05, { opacity: 0.55 }),
  tankClear: M('#eceae0', 0, 0.3, { opacity: 0.5 }),
  glass: M('#54706c', 0, 0.02, { opacity: 0.2, env: 0.75 }),
  glassIn: M('#54706c', 0, 0.02, { opacity: 0.09, env: 0.35 }),
  glassOut: M('#54706c', 0, 0.02, { opacity: 0.2, env: 0.75 }),
  glassFilm: M('#8fb0a4', 0, 0.1, { opacity: 0.07, env: 0.2 }),
  glassInner: M('#54706c', 0, 0.02, { opacity: 0.09, env: 0.35 }),
  glassDark: M('#1d2627', 0, 0.03, { opacity: 0.62, env: 0.9 }),
  lens: M('#9fb2b6', 0, 0.03, { opacity: 0.13, env: 1.3 }),
  lensRed: M('#c3151b', 0, 0.12, { opacity: 0.86, clearcoat: 1 }),
  lensAmber: M('#ff8a14', 0, 0.12, { opacity: 0.86, clearcoat: 1 }),
  bulb: M('#fff3cf', 0, 0.2, { emissive: '#ffdf9a', ei: 0.25 }),
  led: M('#ffffff', 0, 0.2, { emissive: '#ffffff', ei: 0.35 }),
  reflector: M('#f3f5f6', 1, 0.07),
  screen: M('#0c1013', 0, 0.12, { clearcoat: 1 }),
  dial: M('#101315', 0, 0.35),
  needle: M('#ff5a1f', 0, 0.4, { emissive: '#ff4a10', ei: 0.4 }),
  rotorPaint: M('#8d1f1a', 0.1, 0.4),
  accent: M('#ff5a1f', 0, 0.45),
  gas0: M('#3f9bea', 0, 0.9, { opacity: 0.4, env: 0.2, emissive: '#3f9bea' }), gas1: M('#3f9bea', 0, 0.9, { opacity: 0.4, env: 0.2, emissive: '#3f9bea' }), gas2: M('#3f9bea', 0, 0.9, { opacity: 0.4, env: 0.2, emissive: '#3f9bea' }), gas3: M('#3f9bea', 0, 0.9, { opacity: 0.4, env: 0.2, emissive: '#3f9bea' }),
};
/** màu mặt cắt: sơn theo nhóm vật liệu như mô hình bổ đôi trong trường dạy nghề. [tên khớp, màu, hướng gạch] */
const CUT = [[/castIron|brakeDisc/, '#d43c28', 1], [/alu/, '#f07f5c', -1], [/Forged|gear|bearing$/i, '#94263a', 1], [/brass|bronze|copper|gold|bearingShell/, '#efa336', -1], [/rubber|tire|plastic|silicone|nylon|dial|screen|hose/, '#46545c', 1], [/gasket|paper|foam|felt|carpet|leather|fabric|friction|catalyst|ceramic/, '#d8bd8f', -1], [/paint(?!Frame)/, '#d43c28', -1], [/paintFrame/, '#7c2f2a', 1]];
/** nhóm màu mặt cắt: [màu, hướng gạch]; nhóm cuối dành cho thép thường */
export const CUTS = [...CUT.map((c) => [c[1], c[2]]), ['#b9402f', -1]];
const nhom = new Map();
/** vật liệu này thuộc nhóm màu nào */
export const cutClass = (k) => { let i = nhom.get(k); if (i === undefined) { i = CUT.findIndex((c) => c[0].test(k)); nhom.set(k, i = i < 0 ? CUT.length : i); } return i; };
/** tên chất liệu bằng tiếng Việt */
export const STUFF = { paint: 'Thép dập, sơn màu xe', paintRoof: 'Thép dập, sơn kem', paintWheel: 'Thép dập, sơn kem', paintFrame: 'Thép sơn đen', paintFilter: 'Thép mỏng sơn cam', paintCover: 'Nhôm đúc sơn đỏ', castIron: 'Gang đúc', steelForged: 'Thép rèn', steelMach: 'Thép gia công', steel: 'Thép', steelBright: 'Thép mạ kẽm', steelDark: 'Thép nhuộm đen', spring: 'Thép lò xo', chrome: 'Thép mạ crôm', bearing: 'Thép ổ bi', bearingShell: 'Hợp kim đồng – chì', aluCast: 'Nhôm đúc', aluMach: 'Nhôm gia công', brass: 'Đồng thau', bronze: 'Đồng thiếc', copper: 'Đồng', copperRed: 'Dây đồng tráng men', heatInk: 'Mực in dẫn điện chứa bạc', gold: 'Mạ vàng', exhaust: 'Thép không gỉ', exhaustHot: 'Gang chịu nhiệt', rubber: 'Cao su', tire: 'Cao su và bố thép', rubberGrey: 'Cao su', silicone: 'Cao su silicon', hoseBlue: 'Cao su silicon', plastic: 'Nhựa', plasticGrey: 'Nhựa', plasticLight: 'Nhựa', plasticYellow: 'Nhựa', plasticRed: 'Nhựa', plasticBlue: 'Nhựa', plasticGreen: 'Nhựa', plasticWhite: 'Nhựa', nylon: 'Nhựa ni-lông', gasket: 'Thép lá phủ cao su', gasketRed: 'Vật liệu gioăng', paper: 'Giấy lọc', foam: 'Mút xốp', felt: 'Nỉ', carpet: 'Thảm nỉ', leather: 'Da', leatherDark: 'Giả da', fabric: 'Vải', ceramic: 'Gốm sứ', catalyst: 'Gốm tổ ong phủ bạch kim', friction: 'Vật liệu ma sát', brakeDisc: 'Gang', magnet: 'Nam châm', pcb: 'Mạch in', chip: 'Linh kiện bán dẫn', lead: 'Chì', oil: 'Dầu', coolant: 'Nước làm mát', fluid: 'Chất lỏng', tankClear: 'Nhựa trong mờ', glass: 'Kính', glassIn: 'Kính', glassOut: 'Kính', glassInner: 'Kính', glassFilm: 'Màng nhựa PVB', glassDark: 'Kính sẫm', lens: 'Kính trong', lensRed: 'Nhựa trong màu đỏ', lensAmber: 'Nhựa trong màu cam', bulb: 'Thuỷ tinh', led: 'Đi-ốt phát sáng', reflector: 'Nhựa tráng bạc', screen: 'Màn hình', needle: 'Nhựa', rotorPaint: 'Thép sơn', accent: 'Nhựa' };

export const U = {
  uSec: { value: new THREE.Vector4(1, 0, 0, 0) }, uSecOn: { value: 0 },
  uDome: { value: new THREE.Vector4(0.042, 1.7, 0, 0) }, uMarkCol: { value: new THREE.Color('#ff5a1f') }, uGhostCol: { value: new THREE.Color('#5f7480') }, uScale: { value: 1 },
};
export const FADE = { in: { value: 1 }, out: { value: 1 } };
const ONE = { value: 1 }, ZERO = { value: 0 };

function patch(mat, def, v, name) {
  const ct = CUTS[cutClass(name)], u = { ...U, uCut: { value: new THREE.Color(ct[0]) }, uHat: { value: ct[1] }, uFade: v === 'in' ? FADE.in : v === 'out' ? FADE.out : ONE, uMark: v === 'hover' ? ONE : ZERO };
  const ghost = v === 'ghost', solid = !mat.transparent;
  mat.defines = { ...mat.defines, ...(def.grain && !ghost ? { GRAIN: '' } : {}), ...(ghost ? { GHOST: '' } : {}), ...(solid ? { SOLID: '' } : {}) };
  if (def.grain) u.uGrain = { value: new THREE.Vector2(...def.grain) };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    // centroid: ở mép nghiêng, vị trí tính ra luôn nằm trong tam giác, nên không điểm nào của nửa đã cắt lọt lại
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\ncentroid varying vec3 vWP;\nvarying vec3 vOP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz; vOP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      layout(location=1) out highp vec4 gAux;
      centroid varying vec3 vWP; varying vec3 vOP;
      vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<.76)return c; float d=1.-.76,n=1.-d*d/(p+d-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
      uniform vec4 uSec,uDome; uniform float uSecOn,uFade,uMark,uHat; uniform vec3 uCut,uMarkCol,uGhostCol;
      #ifdef GRAIN
      uniform vec2 uGrain;
      float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
      #endif`)
      .replace('#include <clipping_planes_fragment>', `
      if(uSecOn>.5 && dot(vWP,uSec.xyz)>uSec.w) discard;
      if(uFade<.999){ float ig=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(ig>=uFade) discard; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 vv=normalize(vViewPosition); float nv=dot(normal,vv); if(!gl_FrontFacing && nv<.35){ normal=-normal; nv=-nv; } if(nv<.04) normal=normalize(normal+vv*(.04-nv));
      #ifdef GRAIN
      { vec3 gp=vOP*uGrain.x*2.; float fp=length(fwidth(gp)); float gk=uGrain.y*(1.-smoothstep(.16,.42,fp))*mix(.3,1.,smoothstep(.03,.14,fp)),g2=.5*(1.-smoothstep(.07,.19,fp));
        if(gk>.004){ float hh=(vn(gp)+g2*vn(gp*2.3+7.))*gk/uGrain.x*.5; vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.001; normal=normalize(abs(dt)*normal-gd); } }
      #endif`)
      .replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
      #ifdef USE_CLEARCOAT
      { float nc=dot(clearcoatNormal,vv); if(!gl_FrontFacing && nc<.35){ clearcoatNormal=-clearcoatNormal; nc=-nc; } if(nc<.16) clearcoatNormal=normalize(clearcoatNormal+vv*(.16-nc)); }
      #endif`)
      .replace('#include <opaque_fragment>', `
      #ifdef GHOST
        float fr=1.-abs(dot(normal,normalize(vViewPosition))); diffuseColor.a=mix(.035,.42,pow(fr,2.6)); outgoingLight=uGhostCol*(.75+.5*fr);
      #endif
      #ifndef GHOST
        if(uDome.w>.001){ vec3 dl=uDome.xyz-vWP; if(dl.y>-.02){ float d2=dot(dl,dl); outgoingLight+=diffuseColor.rgb*vec3(1.,.8,.55)*uDome.w*1.7*smoothstep(.45,.6,vWP.y)*max(0.,dot(normal,normalize((viewMatrix*vec4(dl,0.)).xyz)))/(.3+d2); } }
      #endif
      outgoingLight=neutral(min(outgoingLight,vec3(6.))*1.02);
      #include <opaque_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,uMarkCol*1.05,uMark*.42*(1.-.35*max(0.,dot(normal,vec3(0.,0.,1.)))));
      gAux=vec4(normal.xy*.5+.5,uMark,1.);
      #ifndef SOLID
        gl_FragColor.a=max(gl_FragColor.a,uMark*.5)*uFade; gAux.a=uMark;
      #endif
      #if defined(SOLID)
      if(uSecOn>.5 && !gl_FrontFacing){ float hs=smoothstep(.62,.72,abs(fract((gl_FragCoord.x*uHat+gl_FragCoord.y)/10.)*2.-1.)); gl_FragColor=vec4(mix(uCut,uCut*.66,hs),1.); gl_FragColor.rgb=mix(gl_FragColor.rgb,uMarkCol,uMark*.5); gAux=vec4(.5,.5,uMark,1.); }
      #endif`);
  };
  mat.customProgramCacheKey = () => 'xe';
  return mat;
}
const cache = new Map(), PANE = ['glassOut', 'glassFilm', 'glassInner']; let paneK = 0.42;
export function material(name, variant = 'base') {
  const key = name + ':' + variant; if (cache.has(key)) return cache.get(key);
  const base = name.split('@')[0], d = LIB[base] ?? (console.warn('thiếu vật liệu', name), LIB.steel), ghost = variant === 'ghost', tr = d.opacity !== undefined;
  const m = new THREE.MeshPhysicalMaterial({
    color: d.color, metalness: d.metalness, roughness: d.roughness, clearcoat: ghost ? 0 : d.clearcoat ?? 0, clearcoatRoughness: d.clearcoatRoughness ?? 0,
    emissive: d.emissive ?? '#000', emissiveIntensity: d.ei ?? 1, envMapIntensity: d.env ?? 1, side: THREE.DoubleSide,
    transparent: ghost || tr, opacity: tr ? d.opacity * (PANE.includes(base) ? paneK : 1) : 1, depthWrite: !(ghost || tr),
  });
  if (d.sheen && !ghost) { m.sheen = d.sheen; m.sheenRoughness = 0.6; m.sheenColor.set(d.color); }
  patch(m, d, variant, base); m.name = name; cache.set(key, m); const g = name.split('@')[1]; if (g && lamps[g] && !ghost) setLamp(m, base, lamps[g]); return m;
}
/** kính lái ba lớp chồng nhau: nhìn cả xe thì để trong hơn, xem riêng từng lớp thì để rõ hơn */
export function pane(k, far) { const q = far ? 1 : 0.4; if (q !== lensK) { lensK = q; for (const [key, m] of cache) if (key.startsWith('lens@') && !key.endsWith(':ghost')) setLamp(m, 'lens', lamps[key.slice(5).split(':')[0]] ?? 0); } if (k === paneK) return; paneK = k; for (const [key, m] of cache) { const b = key.split(':')[0]; if (PANE.includes(b) && !key.endsWith(':ghost')) m.opacity = LIB[b].opacity * k; } }
export function tint(name, color) { LIB[name].color = color; for (const [k, m] of cache) if (k.startsWith(name + ':')) m.color.set(color); }
const LIT = { lensRed: ['#ff1f0c', 1.3], lensAmber: ['#ffa31a', 1.25], lens: ['#fff0cc', 2.6, 0.85], bulb: ['#ffdf9a', 5], led: ['#ffffff', 3.4] };
const lamps = {}; let lensK = 1;
/** độ sáng hiện tại của một nhóm đèn, 0 đến 1 */
export const level = (group) => lamps[group] ?? 0;
/** bật đèn của một nhóm: k = 0 tắt, 1 sáng hết cỡ */
export function lampOn(group, k) {
  if (lamps[group] === k) return false; lamps[group] = k; for (const [key, m] of cache) if (key.includes('@' + group + ':')) setLamp(m, key.split('@')[0], k); return true;
}
function setLamp(m, base, k) { const l = LIT[base], d = LIB[base]; if (!l) return; if (k > 0) { m.emissive.set(l[0]); m.emissiveIntensity = l[1] * k; if (l[2]) m.opacity = d.opacity + (l[2] * lensK - d.opacity) * k; } else { m.emissive.set(d.emissive ?? '#000'); m.emissiveIntensity = d.ei ?? 1; if (d.opacity !== undefined) m.opacity = d.opacity; } }
/** vật liệu ghi bóng đổ, dùng chung cho mọi chi tiết: nửa xe đã cắt đi thì không đổ bóng nữa */
export const caster = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
caster.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, { uSec: U.uSec, uSecOn: U.uSecOn });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec4 uSec; uniform float uSecOn;').replace('#include <clipping_planes_fragment>', 'if(uSecOn>.5 && dot(vWP,uSec.xyz)>uSec.w) discard;');
};
/** vật liệu mặt đất: chỉ hiện bóng đổ, tan dần ra xa */
export function groundMaterial(S) {
  const m = new THREE.ShadowMaterial({ color: '#0b1216', opacity: 0.34, transparent: true, depthWrite: false });
  m.userData.blob = { value: new THREE.Vector4(S / 2.02, S / 0.96, 0.5, 1) };
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvG;').replace('#include <project_vertex>', '#include <project_vertex>\nvUvG=position.xz;');
    s.uniforms.uBlob = m.userData.blob;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nlayout(location=1) out highp vec4 gAux;\nvarying vec2 vUvG; uniform vec4 uBlob;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `float rr=length(vUvG); float sh=opacity*(1.-getShadowMask())*smoothstep(1.,.5,rr);
        vec2 q=vUvG*uBlob.xy; q*=q; float d=pow(q.x*q.x+q.y*q.y,.25); float bl=uBlob.z*(1.-smoothstep(.62,1.5,d)); gl_FragColor=vec4(color,(1.-(1.-sh)*(1.-bl))*uBlob.w); gAux=vec4(0.);`);
  };
  return m;
}
