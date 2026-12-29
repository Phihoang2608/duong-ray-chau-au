/* BÀN CHƠI KIỂU THẾ GIỚI ĐỒ CHƠI
   Cả bàn (rừng, sông, đường, cầu, cờ loài) và từng công trình đã dựng sẵn bằng Blender (tools/rung-tranh-ba/do-choi),
   máy người chơi chỉ đặt ảnh lên đúng chỗ nên nhẹ, còn nhân vật vẫn là mô hình 3D cử động thật. */
import * as THREE from 'three';

const HERE = new URL('./', import.meta.url).href;
export const M = 1.2, GOC = 48 * Math.PI / 180, SE = Math.sin(GOC), CE = Math.cos(GOC);
export const doi = (u, v) => [(u - 50) * M, (v - 28) / SE * M];                       // ô bản vẽ (100 x 56) -> toạ độ bàn
export const VUNG = {x: 50, y: 28, w: 152, h: 94};                                    // phần bản vẽ có trong ảnh nền
export const KHU = [[15.5,12.5],[52.5,9.8],[83.5,12.5],[33.5,20.8],[10.5,28.5],[30.5,35.5],[65,28],[90.5,29.5],[57,46.3],[82.5,49],[36.2,50.2],[13.5,48.3]];
export const LAU = {0: [6.2,10.5], 2: [92.8,10.5], 11: [4.2,46.3], 9: [91.8,47]};     // bốn chỗ đặt lâu đài: sát mép ô đất, cổng quay vào ô
export const RUNG = [[30.4,13.2],[21.5,24.6],[76,20.8],[19.2,36.2],[64.5,41],[25.2,46.6],[80,35.6]];   // bảy bãi trống trong rừng
const CONG = {'0_1': 2.6, '1_2': 1.6, '0_3': -1.3, '2_3': -1.6, '6_9': 1, '7_9': -1.6, '4_11': -.8, '0_4': -.8, '2_7': 1.2, '8_9': .9, '5_8': 1, '10_11': -1, '5_11': 1.2, '4_5': .8, '3_5': .7, '5_6': -1.3, '6_7': 1, '8_10': -.8};
/* đường mòn, uốn đúng như trong ảnh nền */
export function duong(a, b){
  const g = i => [KHU[i][0] - 50, (28 - KHU[i][1]) / SE], A = g(a), B = g(b), d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L], s = CONG[a + '_' + b] || 0;
  const q = (t, k) => [A[0] + d[0] * t + n[0] * s * k, A[1] + d[1] * t + n[1] * s * k], P = [A, q(.3, .84), q(.5, 1), q(.7, .84), B], o = [];
  for (let i = 0; i < 4; i++){ const [p, a1, b1, c] = [P[Math.max(i - 1, 0)], P[i], P[i + 1], P[Math.min(i + 2, 4)]];
    for (let k = 0; k < 24; k++){ const t = k / 24; o.push([0, 1].map(j => .5 * (2 * a1[j] + (b1[j] - p[j]) * t + (2 * p[j] - 5 * a1[j] + 4 * b1[j] - c[j]) * t * t + (3 * a1[j] - p[j] - 3 * b1[j] + c[j]) * t * t * t))); } }
  o.push(B); const W = o.map(p => [p[0] * M, -p[1] * M]), R = [W[0]]; let du = 0;      // chia lại cho đều bước chân
  for (let i = 1; i < W.length; i++){ let x = W[i - 1]; const y = W[i]; let l = Math.hypot(y[0] - x[0], y[1] - x[1]); while (du + l >= .55){ const f = (.55 - du) / l; x = [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f]; R.push(x); l = Math.hypot(y[0] - x[0], y[1] - x[1]); du = 0; } du += l; }
  R.push(W[W.length - 1]); return R;
}

const TL = new THREE.TextureLoader();
const anh = (f, mau = true) => new Promise(ok => { const t = TL.load(HERE + f, () => ok(t), undefined, () => ok(null)); if (mau) t.colorSpace = THREE.SRGBColorSpace; });
/* từng món: [bề rộng, cao phía trên, cao phía dưới, lệch ngang] tính theo ô bản vẽ, khớp với khung lúc dựng */
const KHUNG = {'keep-t': [14, 10.5, 4.5, .9], 'keep-p': [14, 10.5, 4.5, .9], sym: [4, 2, 2, 0], go: [4, 2, 2, 0]}, KM = [9, 6.6, 2.6, 1.3];
/* chỗ lá cờ trên từng nhà [x cán, x đuôi, y, đỉnh, đáy], cùng đơn vị với khung */
const co = (x0, x1, y, z1, z0, k) => [x0 * k, x1 * k, y * k, z1 * k, z0 * k], CO = {recruiter: co(-.05, 1.70, .35, 5.23, 4.1, .984), roost: co(1.77, 3.52, 1.0, 6.83, 5.55, .984), 'keep-t': co(-.36, 1.36, .37, 7.28, 5.95, .86), 'keep-p': co(.45, 2.17, .37, 7.28, 5.95, .86)};
CO.base_fox = CO.base_rabbit = CO.base_mouse = co(1.0, 2.5, 1.0, 4.28, 3.15, .984);
const TEN = ['sawmill', 'workshop', 'recruiter', 'roost', 'base_fox', 'base_rabbit', 'base_mouse', 'ruin', 'keep-t', 'keep-p', 'sym', 'o', 'go'], BANSO = {sym: 6, sawmill: 6, workshop: 7, roost: 8, go: 1};

/* HAI MÙA CỦA CÙNG MỘT BÀN: khu, đường, cầu, ô xây nằm y một chỗ, chỉ khác ảnh nền. ria: màu rừng mờ ngoài rìa; bang: 1 = sông đóng băng, không chảy */
const MUA = {thuong: {nen: 'nen-7', ria: [.17, .29, .16], dam: .34, bang: 0, bong: 0x24340f, dam2: .42}, dong: {nen: 'nen-dong-1', ria: [.22, .33, .42], dam: .30, bang: 1, bong: 0x24344f, dam2: .36}};

export async function dungBan({scene, renderer, mobile, GY}){
  const U = {t: {value: 0}, sac: {value: new THREE.Color(1, 1, 1)}, may: {value: .10}, a: {value: 1}}, G = new THREE.Group(); G.name = 'ban'; scene.add(G);
  const lon = !mobile && renderer.capabilities.maxTextureSize >= 4096;
  const [nen, nuoc, nhieu, ...mon] = await Promise.all([anh(lon ? 'nen-7.webp' : 'nen-7-nho.webp'), anh('nuoc-5.png', false), anh('nhieu-1.webp', false), ...TEN.map(t => anh('nha-' + t + '-' + (BANSO[t] || 5) + '.webp'))]);
  if (!nen) throw new Error('khong tai duoc ban do');
  const an = Math.min(4, renderer.capabilities.getMaxAnisotropy()); nen.anisotropy = an; [nen, nuoc].forEach(t => { if (t) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; }); if (nhieu) nhieu.wrapS = nhieu.wrapT = THREE.RepeatWrapping;

  /* mặt bàn: ngoài rìa ảnh thì soi gương tiếp nên không bao giờ lộ mép */
  const w = VUNG.w * M, h = VUNG.h / SE * M, g = new THREE.PlaneGeometry(w * 5, h * 5); g.rotateX(-Math.PI / 2); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5 - 2, uv.getY(i) * 5 - 2); }
  const m = new THREE.ShaderMaterial({depthWrite: false, depthTest: false, toneMapped: false, uniforms: {map: {value: nen}, uW: {value: nuoc}, uN: {value: nhieu}, uT: U.t, uS: U.sac, uM: U.may, uA: U.a, uR: {value: new THREE.Vector4(...MUA.thuong.ria, MUA.thuong.dam)}, uB: {value: 0}, uL: {value: new THREE.Vector4(.12, .16, .19, .22)}},
    vertexShader: 'varying vec2 vUv; varying vec2 vP; void main(){ vUv = uv; vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map, uW, uN; uniform float uT, uM, uA, uB; uniform vec3 uS; uniform vec4 uL, uR; varying vec2 vUv, vP;
float gap(float t, float lo, float hi){ if (t < 0.) return lo * (1. - abs(1. - mod(-t / lo, 2.))); if (t > 1.) return 1. - hi * (1. - abs(1. - mod((t - 1.) / hi, 2.))); return t; }      // ngoài mép ảnh: chỉ lặp lại dải rừng, không lặp khu đất
void main(){ vec2 u = vec2(gap(vUv.x, uL.x, uL.y), gap(vUv.y, uL.z, uL.w));
  vec2 b0 = vec2(vUv.x * 152. - 26., (1. - vUv.y) * 94. - 19.), d0 = max(max(-b0, b0 - vec2(100., 56.)), 0.) / vec2(22., 18.); float xa = clamp(max(d0.x, d0.y), 0., 1.);
  float gio = texture2D(uN, vP * .012).r; vec2 lay = vec2(sin(uT * 1.15 + gio * 14.), .35 * sin(uT * .9 + gio * 9.)) * .00042 * uA * smoothstep(.10, .45, xa) * smoothstep(.50, .62, gio);      // vài khoảnh cây ngoài rìa lay rất nhẹ
  vec3 c = texture2D(map, u + lay).rgb; vec4 w = texture2D(uW, u);
  if (w.r > .02 && uB < .5){ vec2 f = (w.gb / max(w.r, .001) * 2. - 1.); f.y = -f.y; float a = fract(uT * .16), b = fract(uT * .16 + .5), k = abs(a - .5) * 2.;                       // nước trôi theo dòng
    vec2 q = vP * .085; float n = mix(texture2D(uN, q - f * a * .5).g, texture2D(uN, q + .37 - f * b * .5).g, k), n2 = texture2D(uN, vP * .19 + vec2(uT * .02, -uT * .015)).b;
    c += w.r * (smoothstep(.60, .78, n) * vec3(.05, .09, .08) + smoothstep(.70, .80, n2 * .6 + n * .4) * vec3(.16)); c -= w.r * smoothstep(.42, .26, n) * vec3(.03, .04, .02); }
  c *= 1. - uM * smoothstep(.50, .70, texture2D(uN, vP * .0034 + uT * vec2(.0024, .0013)).r);                                                                          // bóng mây trôi rất nhẹ
  c = mix(c, uR.rgb, uR.a * xa);
  gl_FragColor = vec4(c * uS, 1.);
  #include <colorspace_fragment>
}`});
  const mat = new THREE.Mesh(g, m); mat.position.set((VUNG.x - 50) * M, GY, (VUNG.y - 28) / SE * M); mat.renderOrder = -20; mat.frustumCulled = false; G.add(mat);
  /* tấm hứng bóng của nhân vật */
  const bg = new THREE.PlaneGeometry(260, 220); bg.rotateX(-Math.PI / 2); const bong = new THREE.Mesh(bg, new THREE.ShadowMaterial({color: 0x24340f, opacity: .42, depthWrite: false})); bong.position.y = GY + .03; bong.receiveShadow = true; bong.renderOrder = -10; bong.name = 'bong'; G.add(bong);

  const TM = {}, GM = {}; TEN.forEach((t, i) => { if (mon[i]){ mon[i].anisotropy = an; TM[t] = new THREE.MeshBasicMaterial({map: mon[i], transparent: true, depthWrite: false, toneMapped: false, color: U.sac.value}); TM[t].color = U.sac.value; if (CO[t]) coBay(TM[t], t); } });
  /* cờ trên nhà bay chậm: chỉ uốn phần ảnh có lá cờ, càng xa cán càng uốn nhiều */
  function coBay(m, t){
    const [kw, up, dn, ox] = KHUNG[t] || KM, [x0, x1, y, z1, z0] = CO[t], L = kw / 2 - ox, H = up + dn, v = z => (y * SE + z * CE + dn) / H, o = new THREE.Vector4((x0 + L) / kw, (x1 + L) / kw, v(z0), v(z1));
    m.customProgramCacheKey = () => t === 'roost' ? 'co-net' : 'co'; m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.uniforms.uA = U.a; s.uniforms.uCo = {value: o}; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT, uA; uniform vec4 uCo;')
      .replace('#include <map_fragment>', 'vec2 qu = vMapUv; { float p = (qu.x - uCo.x) / (uCo.y - uCo.x), k = smoothstep(.04, .7, p) * step(p, 1.12) * smoothstep(uCo.z - .035, uCo.z, qu.y) * smoothstep(uCo.w + .035, uCo.w, qu.y); qu.y += uA * k * sin(p * 5.2 - uT * 2.1) * .0085; } diffuseColor *= texture2D(map, qu' + (t === 'roost' ? ', -.7' : '') + ');'); };
  }
  /* một công trình: tấm ảnh dựng đứng quay về người xem, quân đi phía sau bị che, phía trước thì không */
  function mieng(t){
    const [kw, up, dn, ox] = KHUNG[t] || KM, k = kw + '_' + up; if (!GM[k]){ const q = new THREE.PlaneGeometry(kw * M, (up + dn) / CE * M); q.translate(ox * M, (up - dn) / 2 / CE * M, 0); GM[k] = q; }
    const o = new THREE.Group(), s = new THREE.Mesh(GM[k], TM[t] || new THREE.MeshBasicMaterial({color: 0xb98a4a})); s.renderOrder = 4; o.add(s); o.userData = {root: o, mieng: t}; return o;
  }
  /* đổi mùa: ảnh nền mùa đông chỉ tải khi có người chọn. Ảnh chưa về thì bàn vẫn là nền cũ, về tới nơi thì thay ngay, không dừng ván */
  const kho = {thuong: Promise.resolve(nen)}; let dang = 'thuong', muon = 'thuong', tuyet = null, nhe = false;
  const taiMua = k => kho[k] || (kho[k] = anh(MUA[k].nen + (lon ? '.webp' : '-nho.webp')).then(t => { if (!t){ delete kho[k]; return null; } t.anisotropy = an; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; }));
  async function mua(k){ muon = k; if (k === dang) return true; const t = await taiMua(k); if (!t || muon !== k || dang === k) return dang === k; const cu = m.uniforms.map.value, q = MUA[k];
    m.uniforms.map.value = t; m.uniforms.uR.value.set(...q.ria, q.dam); m.uniforms.uB.value = q.bang; bong.material.color.set(q.bong); bong.material.opacity = q.dam2; dang = k; cu.dispose(); if (k === 'dong' && !tuyet) tuyet = tuyetRoi(); return true; }      // dispose: trả lại bộ nhớ đồ họa của nền cũ, ảnh gốc còn đó nên đổi lại không phải tải
  /* tuyết rơi thưa và nhỏ, chỉ có ở bản đồ mùa đông; máy yếu hoặc tắt chuyển động nền thì không có */
  function tuyetRoi(){
    const n = mobile ? 70 : 110, P = new Float32Array(n * 3), B = new Float32Array(n * 2), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++){ P.set([(Math.random() - .5) * 150, Math.random() * 60, (Math.random() - .5) * 110], i * 3); B.set([.7 + Math.random() * .8, Math.random() * 6.28], i * 2); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('bay', new THREE.BufferAttribute(B, 2));
    const o = new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: {uT: U.t, uP: {value: 1}},
      vertexShader: 'attribute vec2 bay; uniform float uT, uP; varying float vA; void main(){ vec3 p = position; p.y = mod(p.y - uT * 3.2 * bay.x, 60.); p.x += sin(uT * .5 * bay.x + bay.y) * 2.2; vA = smoothstep(0., 8., p.y) * smoothstep(60., 50., p.y); gl_PointSize = 4.6 * bay.x * uP; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., 1., 1., smoothstep(1., .25, d) * .85 * vA); }'}));
    o.frustumCulled = false; o.renderOrder = 24; o.name = 'tuyet'; G.add(o); return o;
  }
  let tn = 0, tc = 0; return {group: G, U, bong, mieng, mua, taiMua, get dang(){ return dang; }, get muon(){ return muon; }, set nhe(v){ nhe = v; }, step(t){ if (U.a.value > 0) tn += Math.min(.1, Math.max(0, t - tc)); tc = t; U.t.value = tn % 3600; if (tuyet){ tuyet.visible = dang === 'dong' && U.a.value > 0 && !nhe; tuyet.material.uniforms.uP.value = renderer.getPixelRatio(); } }};      // tắt chuyển động thì nước và cờ đứng yên
}
