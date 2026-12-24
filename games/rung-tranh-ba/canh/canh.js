/* CẢNH RỪNG TRANH BÁ: đất, sông, rừng, ánh sáng.
   Mọi thứ nặng (độ cao đất, vị trí cây, đường mòn, bóng cây) đã nướng sẵn vào canh.bin + dat-mask.webp
   bằng tools/rtb-nuong-canh.mjs, máy người chơi chỉ việc vẽ nên mở nhanh và nhẹ. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const HERE = new URL('./', import.meta.url).href;
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const f3 = h => 'vec3(' + lin(h).map(v => v.toFixed(4)).join(',') + ')';
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function tex(url, srgb, aniso = 4){
  const t = new THREE.TextureLoader().load(HERE + url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* đọc bản nướng */
async function loadBin(){
  const buf = await (await fetch(HERE + 'canh.bin')).arrayBuffer(), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let o = 4 + n; const take = (T, len) => { const a = new T(buf, o, len); o += a.byteLength; return a; };
  h.X = take(Float32Array, h.nx); h.Z = take(Float32Array, h.nz); h.T = take(Int16Array, h.nt * 4); h.Y = take(Int16Array, h.nx * h.nz); h.RV = take(Uint8Array, h.nx * h.nz); return h;
}

/* ---- cây: lõi tán mềm + chùm lá; phần xa vẫn chỉ vài chục mặt mỗi cây ---- */
function put(P, pos, nor, uv, col, ao){ P.p.push(...pos); P.n.push(...nor); P.u.push(...uv); P.c.push(...col); P.a.push(ao); }
function treeGeo(kind, seed, cards){
  const R = rng(seed), P = {p: [], n: [], u: [], c: [], a: []};
  const bark = lin(kind ? 0x6b4a34 : 0x7a5a40), dk = lin(kind ? 0x1f5038 : 0x2a5a2e), md = lin(kind ? 0x3f8052 : 0x4f8a3a), lt = lin(kind ? 0x86b968 : 0x9cc25a);
  const ramp = k => { k = Math.max(0, Math.min(1, k)); const a = k < .5 ? dk : md, b = k < .5 ? md : lt, t = k < .5 ? k * 2 : k * 2 - 1; return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t); };
  const H = kind ? 3.7 : 2.75, cy = kind ? 1.75 : 1.72;
  const canN = (x, y, z) => { const ny = (y - cy + .35) / (kind ? 1.9 : 1.05), l = Math.hypot(x, ny, z) || 1; return [x / l, ny / l, z / l]; };
  const shade = (x, y, z) => { const r = Math.hypot(x, z), k = (y - .5) / (H - .5); return k * .85 + r * .12; };
  // thân
  for (let i = 0; i < 5; i++){ const a = i / 5 * 6.283, b = (i + 1) / 5 * 6.283, q = [[a, 0, .17], [b, 0, .17], [b, 1.2, .11], [a, 0, .17], [b, 1.2, .11], [a, 1.2, .11]]; q.forEach(([t, y, r]) => put(P, [Math.cos(t) * r, y, Math.sin(t) * r], [Math.cos(t), .1, Math.sin(t)], [.5, .5], bark.map(v => v * (.55 + y * .3)), 0)); }
  /* chiếu ảnh tán lá lên từng mặt (uv > 2 = dùng ảnh tán lá) */
  const mat = v => { const [A, B, C] = v, e = B.map((q, i) => q - A[i]), f = C.map((q, i) => q - A[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]].map(Math.abs), ax = n[0] > n[1] && n[0] > n[2] ? [2, 1] : n[1] > n[2] ? [0, 2] : [0, 1]; return v.map(w => [8 + w[ax[0]] * .75, 8 + w[ax[1]] * .75]); };
  const blob = (g, cx, cyy, cz, sx, sy, sz) => {
    const q = g.toNonIndexed().attributes.position;
    for (let i = 0; i < q.count; i += 3){ const v = [0, 1, 2].map(k => [cx + q.getX(i + k) * sx, cyy + q.getY(i + k) * sy, cz + q.getZ(i + k) * sz]); if (v.every(w => w[1] < cyy - sy * .62)) continue;
      const uv = mat(v); v.forEach((w, k) => put(P, w, canN(...w), uv[k], ramp(shade(...w) + .05), 1)); }
  };
  if (kind){ // thông: các tầng nón mềm
    [[.98, 1.25, .95], [.8, 1.15, 1.6], [.56, 1.05, 2.25], [.32, .9, 2.85]].forEach(([r, h, y], i) => { const n = 8, off = i * .4; for (let k = 0; k < n; k++){ const a = off + k / n * 6.283, b = off + (k + 1) / n * 6.283, m = (a + b) / 2, r2 = r * (k % 2 ? .86 : 1.04), r3 = r * (k % 2 ? 1.04 : .86);
      const A = [Math.cos(a) * r2, y - .12, Math.sin(a) * r2], B = [Math.cos(b) * r3, y - .12, Math.sin(b) * r3], T = [0, y + h * .8, 0], uv = mat([B, A, T]); [B, A, T].forEach((w, j) => { const nx = Math.cos(j === 0 ? b : j === 1 ? a : m), nz = Math.sin(j === 0 ? b : j === 1 ? a : m); put(P, w, [nx * .72, .69, nz * .72], uv[j], ramp((w[1] / H) * .5 + (j === 2 ? .1 : .4)), 1); }); } });
  } else {
    const g = new THREE.IcosahedronGeometry(1, 1);
    blob(g, 0, 1.62, 0, .86, .78, .86); blob(new THREE.IcosahedronGeometry(1, 0), .42, 1.98, .22, .52, .5, .52); blob(new THREE.IcosahedronGeometry(1, 0), -.38, 2.05, -.2, .5, .48, .5);
  }
  // chùm lá quanh tán
  for (let i = 0; i < cards; i++){
    const u = (i + .5) / cards, y0 = kind ? .1 + u * .9 : 1 - u * 1.42, a = i * 2.39996 + R() * .5, rr = Math.sqrt(Math.max(0, 1 - y0 * y0));
    const c = kind ? [Math.cos(a) * (1 - u) * .80, .95 + u * 2.4, Math.sin(a) * (1 - u) * .80] : [Math.cos(a) * rr * .8, 1.72 + y0 * .72, Math.sin(a) * rr * .8];
    const N = new THREE.Vector3(...canN(...c)), up = new THREE.Vector3(R() - .5, R() * .6 + .2, R() - .5).normalize(), tx = new THREE.Vector3().crossVectors(up, N).normalize(), ty = new THREE.Vector3().crossVectors(N, tx);
    N.lerp(new THREE.Vector3(R() - .5, R() * .5, R() - .5), .35).normalize(); tx.crossVectors(ty, N).normalize(); ty.crossVectors(N, tx);
    const s = (kind ? .40 - u * .16 : .50) * (.85 + R() * .35), br = .86 + R() * .3;
    const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => [c[0] + (tx.x * m + ty.x * n) * s, c[1] + (tx.y * m + ty.y * n) * s, c[2] + (tx.z * m + ty.z * n) * s]), UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
    [0, 1, 2, 0, 2, 3].forEach(k => put(P, V[k], canN(...V[k]), UV[k], ramp(shade(...V[k]) + .06).map(v => v * br * 1.12), 1));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(P.c, 3)); g.setAttribute('lf', new THREE.Float32BufferAttribute(P.a, 1)); return g;
}

/* ---- vật nhỏ: cỏ, hoa, đá, lau ---- */
function soup(tris){ const g = new THREE.BufferGeometry(), p = [], n = [], c = []; tris.forEach(([a, b, d, ca, cb, cd, nn]) => { p.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) n.push(...(nn || [0, 1, 0])); c.push(...ca, ...cb, ...cd); }); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }
function tuft(seed, n, h, lo, hi, spread = .34, w = .07){ const R = rng(seed), A = lin(lo), B = lin(hi), T = []; for (let i = 0; i < n; i++){ const a = i / n * 6.283 + R(), r = R() * .16, x = Math.cos(a) * r, z = Math.sin(a) * r, l = h * (.65 + R() * .5), dx = Math.cos(a) * spread * l * (.5 + R()), dz = Math.sin(a) * spread * l * (.5 + R()), px = -Math.sin(a) * w, pz = Math.cos(a) * w; T.push([[x - px, 0, z - pz], [x + px, 0, z + pz], [x + dx, l, z + dz], A, A, B]); } return soup(T); }
function flower(hex){ const s = tuft(5, 4, .42, 0x3f6f2c, 0x6f9c40, .3), T = [], c = lin(hex), y = lin(0xe8c04a); [[0, .5, 0], [.2, .42, .12], [-.16, .46, .1]].forEach(([x, h, z]) => { for (let i = 0; i < 5; i++){ const a = i * 1.257, b = a + .8; T.push([[x, h, z], [x + Math.cos(b) * .12, h + .03, z + Math.sin(b) * .12], [x + Math.cos(a) * .12, h + .03, z + Math.sin(a) * .12], y, c, c]); } }); return mergeGeometries([s, soup(T)]); }
function rock(seed){ const R = rng(seed), g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), p = g.attributes.position, key = new Map(), n = p.count, col = new Float32Array(n * 3), a = lin(0x5d625f), b = lin(0xa9aca2), m = lin(0x6f8f48); g.deleteAttribute('uv');
  for (let i = 0; i < n; i++){ const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!key.has(k)) key.set(k, .78 + R() * .38); const s = key.get(k); p.setXYZ(i, p.getX(i) * s * 1.15, p.getY(i) * s * .68 + .12, p.getZ(i) * s); }
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < n; i++){ const t = Math.max(0, Math.min(1, p.getY(i) * .7 + .4)), ms = nn.getY(i) > .72 && seed % 2 ? .45 : 0; for (let c = 0; c < 3; c++) col[i * 3 + c] = (a[c] + (b[c] - a[c]) * t) * (1 - ms) + m[c] * ms; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
function tint(g, hex, top){ g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const p = g.attributes.position, A = lin(hex), B = lin(top || hex), c = new Float32Array(p.count * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; for (let i = 0; i < p.count; i++){ const t = (p.getY(i) - y0) / Math.max(.01, y1 - y0); for (let k = 0; k < 3; k++) c[i * 3 + k] = A[k] + (B[k] - A[k]) * t; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
const CY = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s);
function logG(){ return mergeGeometries([tint(CY(.3, .34, 2.6, 8).rotateZ(Math.PI / 2).translate(0, .3, 0), 0x4a3524, 0x8a6a48), tint(CY(.24, .24, 2.64, 8).rotateZ(Math.PI / 2).translate(0, .3, 0), 0xc9a26a), tint(new THREE.IcosahedronGeometry(.3, 0).scale(1.6, .3, .8).translate(.3, .58, 0), 0x5f8a3c)]); }
function stumpG(){ return mergeGeometries([tint(CY(.42, .62, .6, 9).translate(0, .3, 0), 0x4a3524, 0x86664a), tint(CY(.36, .36, .04, 9).translate(0, .61, 0), 0xcfa86e)]); }
function mushG(){ return mergeGeometries([tint(CY(.07, .1, .36, 6).translate(0, .18, 0), 0xe8dcc2), tint(new THREE.SphereGeometry(.26, 8, 4, 0, 6.2832, 0, 1.57).scale(1, .75, 1).translate(0, .33, 0), 0x9a2a1e, 0xd04a34), tint(CY(.05, .07, .22, 5).translate(.26, .11, .1), 0xe8dcc2), tint(new THREE.SphereGeometry(.15, 7, 3, 0, 6.2832, 0, 1.57).translate(.26, .2, .1), 0x9a2a1e, 0xd04a34)]); }

export async function dungCanh({scene, renderer, RIV, EXT, GY, LS, mobile, clearings = [], roads = [], keeps = []}){
  const B = await loadBin(), U = {t: {value: 0}, cloud: {value: .22}, sunC: {value: new THREE.Color(1, 1, 1)}}, G = new THREE.Group(); G.name = 'canh3d'; scene.add(G);
  const an = mobile ? 2 : 8, tN = tex('nhieu.webp', false, 1), tG = tex('co.webp', true, an), tD = tex('dat.webp', true, an), tS = tex('song.webp', false, an), tL = tex('la.webp', true, 2), tT = tex('tan.webp', true, an), tM = new THREE.TextureLoader().load(HERE + 'dat-mask.webp');
  tM.flipY = false; tM.anisotropy = an; [tN, tG, tD, tS].forEach(t => { t.flipY = false; });
  const D = B.D, dom = `vec4(${D.map(v => v.toFixed(1)).join(',')})`;
  const cloudGLSL = 'float mayBong(vec2 w){ return smoothstep(.50, .68, texture2D(uN, w * .0042 + uT * vec2(.0030, .0016)).r); }';

  /* ---- mặt đất ---- */
  {
    const {nx, nz, X, Z, Y, RV} = B, pos = new Float32Array(nx * nz * 3), rv = new Float32Array(nx * nz), I = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
    for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++){ const k = i * nx + j; pos[k * 3] = X[j]; pos[k * 3 + 1] = Y[k] / 200; pos[k * 3 + 2] = Z[i]; rv[k] = RV[k] / 16 - 4; if (i < nz - 1 && j < nx - 1){ const a = k, b = k + 1, c = k + nx, d = c + 1; I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('rv', new THREE.BufferAttribute(rv, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({color: 0xffffff});
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, {uN: {value: tN}, uG: {value: tG}, uD: {value: tD}, uM: {value: tM}, uT: U.t, uCl: U.cloud});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float rv; varying float vRv; varying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRv = rv; vW = position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uN, uG, uD, uM; uniform float uT, uCl; varying float vRv; varying vec2 vW; ${cloudGLSL}`).replace('#include <color_fragment>', `#include <color_fragment>
{ vec4 dm = ${dom}; vec2 w = vW; vec3 n1 = texture2D(uN, w * .0105).rgb, n2 = texture2D(uN, w * .067 + .3).rgb;
  vec2 mu = vec2((w.x - dm.x) / (dm.y - dm.x), (w.y - dm.z) / (dm.w - dm.z)); vec2 em = min(mu, 1. - mu); float ins = smoothstep(0., .02, min(em.x, em.y));
  vec3 mk = mix(vec3(0., 1., 0.), texture2D(uM, clamp(mu, 0., 1.)).rgb, ins);
  vec3 g = mix(texture2D(uG, w * .082).rgb, texture2D(uG, w * .029 + .37).rgb, .42);
  g *= mix(vec3(.92, .98, .92), vec3(1.30, 1.18, .90), smoothstep(.2, .8, n1.r)); g *= .92 + n2.g * .2;
  float e = smoothstep(.462, .505, mk.r + (n2.b - .5) * .05);
  vec3 d = mix(texture2D(uD, w * .105).rgb, texture2D(uD, w * .041 + .21).rgb, .38); d *= mix(vec3(.93, .90, .86), vec3(1.08, 1.05, 1.), n1.g);
  float rim = smoothstep(.49, .62, mk.r); d *= mix(.74, 1.06, rim); d = mix(d, d * vec3(.90, .87, .82), mk.b * .55 * e);
  vec3 c = mix(g * mix(.86, 1., smoothstep(.44, .30, mk.r)), d, e);
  float r = vRv + (n2.g - .5) * 1.1; vec3 sand = texture2D(uD, w * .13 + .5).rgb * vec3(1.02, 1.03, 1.02);
  c = mix(c, sand, smoothstep(1.35, .75, r) * (1. - e * .6)); c = mix(c, sand * vec3(.56, .55, .52), smoothstep(.55, .05, r)); c = mix(c, ${f3(0x3f7f78)}, smoothstep(-.2, -1.5, vRv));
  c *= mix(vec3(.55, .62, .64), vec3(1.), mk.g);
  c *= 1. - mayBong(w) * uCl;
  diffuseColor.rgb = c; }`);
    };
    const t = new THREE.Mesh(g, m); t.receiveShadow = true; t.frustumCulled = false; t.name = 'dat'; G.add(t);
  }

  /* ---- sông: nước trong ở mép, sâu dần ra giữa, bọt trắng chạy dọc bờ ---- */
  {
    const P = [], E = [], W = [], S = [], I = []; const strip = (pts, step) => { let s = 0; const L = pts.filter((_, i) => i % step === 0 || i === pts.length - 1); L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; if (i) s += Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]); const hw = q[2] + .55, k0 = P.length / 3; [-1, -.45, 0, .45, 1].forEach(k => { P.push(q[0] - tz * hw * k, GY - .2, q[1] + tx * hw * k); E.push(hw - Math.abs(k) * hw); W.push(hw); S.push(s); }); if (i) for (let k = 0; k < 4; k++){ const u = k0 - 5 + k, v = k0 + k; I.push(u, u + 1, v, v, u + 1, v + 1); } }); };
    strip(RIV, 3); EXT.forEach(a => strip(a, 1));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(E, 1)); g.setAttribute('s', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
      uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), {uN: {value: tN}, uS: {value: tS}, uT: U.t, uCl: U.cloud, uSun: {value: new THREE.Vector3(-.43, .69, .57).normalize()}, uSunC: U.sunC}),
      vertexShader: 'attribute float e, s; varying float vE, vS; varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){ vE = e; vS = s; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `uniform sampler2D uN, uS; uniform float uT, uCl; uniform vec3 uSun, uSunC; varying float vE, vS; varying vec3 vP;
#include <common>
#include <fog_pars_fragment>
${cloudGLSL}
void main(){
  vec2 w = vP.xz; vec3 n = texture2D(uN, w * .09 + vec2(0., uT * .01)).rgb; float e = vE + (n.g - .5) * .75 + sin(uT * 1.1 + vS * .35) * .06; if (e < .12) discard;
  vec2 fl = vec2(vE * .16, vS * .11 - uT * .12); vec3 a = texture2D(uS, w * .13 + vec2(uT * .013, uT * .021)).rgb, b = texture2D(uS, w * .071 - vec2(uT * .011, -uT * .008)).rgb, c2 = texture2D(uS, fl).rgb;
  vec2 nr = (a.xy + b.xy + c2.xy * .8 - 1.4) * .85; vec3 N = normalize(vec3(nr.x, 1., nr.y)), V = normalize(cameraPosition - vP);
  float dp = smoothstep(.1, 2.4, e); vec3 col = mix(${f3(0x7fd0c0)}, ${f3(0x2f93a8)}, smoothstep(0., .5, dp)); col = mix(col, ${f3(0x1b5f86)}, smoothstep(.45, 1., dp));
  float ca = texture2D(uS, w * .10 + nr * .12 + vec2(uT * .01, 0.)).b * texture2D(uS, w * .083 + .4 - vec2(0., uT * .012)).b; col += vec3(.55, .75, .65) * ca * (1. - dp) * .55;
  float fr = pow(1. - max(dot(N, V), 0.), 4.); col = mix(col, ${f3(0xbfe2f2)}, .10 + fr * .55);
  vec3 Hh = normalize(uSun + V); float sp = pow(max(dot(N, Hh), 0.), 140.); col += uSunC * sp * 1.5;
  float w1 = smoothstep(.34, .20, e + (n.b - .5) * .22), w2 = smoothstep(.09, .0, abs(e - .62 - sin(uT * .8 + vS * .5) * .12)) * smoothstep(.45, .7, n.r); 
  float st = smoothstep(.62, .92, c2.b) * dp * .32; float fo = clamp(w1 * .9 + w2 * .55 + st, 0., 1.); col = mix(col, vec3(.93, .97, .96), fo);
  col *= mix(vec3(1.), uSunC, .55); col *= 1. - mayBong(w) * uCl * .8;
  gl_FragColor = vec4(col, mix(.62, .96, dp) + fo * .3);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`});
    const w = new THREE.Mesh(g, m); w.renderOrder = 1; w.frustumCulled = false; w.name = 'nuoc'; G.add(w); U.water = m.uniforms;
  }

  /* ---- rừng và vật nhỏ ---- */
  const wind = (m, amt, leaf) => { m.onBeforeCompile = s => {
      Object.assign(s.uniforms, {uT: U.t, uN: {value: tN}, uTan: {value: tT}, uCl: U.cloud});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec2 vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
vec2 iw = instanceMatrix[3].xz; vW = iw; { float ph = iw.x * .21 + iw.y * .17, k = max(0., position.y - .3) * ${amt.toFixed(3)}; transformed.x += (sin(uT * 1.15 + ph) + sin(uT * 2.6 + ph * 2.3 + position.y) * .35) * k; transformed.z += cos(uT * .95 + ph * 1.3) * k * .7; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uN, uTan; uniform float uT, uCl; varying vec2 vW; ${cloudGLSL}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1. - mayBong(vW) * uCl;');
      if (leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 lfc = texture2D(map, vMapUv), tnc = texture2D(uTan, vMapUv); if (vMapUv.x > 2.) lfc = vec4(tnc.rgb * 1.18, 1.); diffuseColor.rgb *= lfc.rgb * 1.12; diffuseColor.a *= lfc.a * 1.35;\n#endif');
    }; return m; };
  const leafM = wind(new THREE.MeshLambertMaterial({vertexColors: true, map: tL, alphaTest: .48, side: THREE.DoubleSide}), .022, true);
  const propM = wind(new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide}), .05, false), solidM = new THREE.MeshLambertMaterial({vertexColors: true});
  const Rr = rng(99), m4 = new THREE.Matrix4(), qn = new THREE.Quaternion(), eu = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), cl = new THREE.Color();
  const hy = (x, z) => { const f = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1){ const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return a; }; const j = f(B.X, x), i = f(B.Z, z), u = (x - B.X[j]) / (B.X[j + 1] - B.X[j]), v = (z - B.Z[i]) / (B.Z[i + 1] - B.Z[i]), y = (a, b) => B.Y[a * B.nx + b] / 200; return (y(i, j) * (1 - u) + y(i, j + 1) * u) * (1 - v) + (y(i + 1, j) * (1 - u) + y(i + 1, j + 1) * u) * v; };
  const by = {}; for (let i = 0; i < B.nt; i++){ const k = B.T[i * 4 + 3]; (by[k] = by[k] || []).push({x: B.T[i * 4] / 80, z: B.T[i * 4 + 1] / 80, r: B.T[i * 4 + 2] / 4000}); }
  const inst = (geo, mat, L, o = {}) => { if (!L || !L.length) return null; L = L.slice().sort((a, b) => b.z - a.z); const im = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach((t, i) => { eu.set((Rr() - .5) * (o.tilt || 0), Rr() * 6.283, (Rr() - .5) * (o.tilt || 0)); qn.setFromEuler(eu); const s = t.r * (o.s || 1), sy = s * (.88 + Rr() * .26); vs.set(s, o.flat ? s : sy, s); vp.set(t.x, hy(t.x, t.z) + (o.dy || 0) * s, t.z); im.setMatrixAt(i, m4.compose(vp, qn, vs)); if (o.col) im.setColorAt(i, o.col(t, cl)); });
    im.frustumCulled = false; im.castShadow = !!o.cast; im.receiveShadow = false; G.add(im); return im; };
  const n2 = (x, z) => .5 + .5 * Math.sin(x * .083 + Math.sin(z * .061) * 1.7) * Math.cos(z * .071 + 1.3);
  const treeCol = (t, c) => { const k = n2(t.x, t.z), v = .84 + Rr() * .26; if (Rr() < .035) return c.setRGB(1.75 * v, 1.12 * v, .55 * v); return c.setRGB((.80 + k * .42) * v, (.92 + k * .12) * v, (.98 - k * .22) * v); };
  const oak = [treeGeo(0, 3, mobile ? 11 : 22), treeGeo(0, 3, 0)], pine = [treeGeo(1, 8, mobile ? 9 : 16), treeGeo(1, 8, 0)];
  /* RỪNG THƯA kiểu sa bàn: giữ rừng dày ở rìa, giữa bản đồ chỉ còn những cụm cây tự nhiên.
     Lọc một lần theo toạ độ (không đổi luật, không đổi vùng bấm). Cây nằm phía trước (phía camera, +z)
     của khu đất / đường đi bị lọc rộng hơn vì tán cây chiếu lên trên màn hình. */
  const TS = {oak: .78, pine: .74};                                   // cây thấp và tán nhỏ hơn ~30%
  const segD = (x, z, u, v) => { const dx = v.x - u.x, dz = v.z - u.z, f = Math.max(0, Math.min(1, ((x - u.x) * dx + (z - u.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - u.x - f * dx, z - u.z - f * dz); };
  const playX = 64, playZ = 52, inPlay = t => Math.abs(t.x) < playX && Math.abs(t.z) < playZ;
  const featD = (x, z) => { let d = 1e9; for (const c of clearings) d = Math.min(d, Math.hypot(x - c.x, z - c.z) - c.R); for (const k of keeps) d = Math.min(d, Math.hypot(x - k.x, z - k.z) - 8); for (const [a, b] of roads) d = Math.min(d, segD(x, z, clearings[a], clearings[b]) - 1.6); return d; };
  // trường cụm: nhiễu mượt -> cây mọc thành từng đám, không rải lấm tấm
  const clump = (x, z) => .5 + .25 * Math.sin(x * .19 + Math.sin(z * .13) * 2.1) * Math.cos(z * .17 - Math.sin(x * .11) * 1.7) + .25 * Math.sin((x + z) * .071 + 1.3) * Math.cos((x - z) * .09);
  const fr = (x, z) => { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); };
  function keepTree(t, s){
    const h = 2.9 * t.r * s, crown = .95 * t.r * s;
    if (featD(t.x, t.z) < 1.1 + crown) return false;                               // không đứng trên đường, khu đất, pháo đài
    if (featD(t.x, t.z - h * .62) < crown * .7) return false;                      // ngọn cây chiếu lên màn không che khu đất / đường
    if (!inPlay(t)) return clump(t.x, t.z) > .25;
    return clump(t.x, t.z) > .42 && fr(t.x, t.z) < .85;                              // giữa bản đồ chỉ còn ~40% cây, gom thành cụm
  }
  const grove = (list = [], s = 1) => list.filter(t => keepTree(t, s));
  /* rừng rìa: thêm những đám rừng dày ở quanh mép sa bàn (tránh sông, đường, khu đất) để bản đồ có khung xanh, giữa thì thoáng */
  const rvAt = (x, z) => { const f = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1){ const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return a; }; return B.RV[f(B.Z, z) * B.nx + f(B.X, x)] / 16 - 4; };
  const rim = [[], []]; { const R = rng(7), G = 3.7;
    for (let x = -96; x < 96; x += G) for (let z = -80; z < 80; z += G){
      const jx = x + (R() - .5) * G * .9, jz = z + (R() - .5) * G * .9, r = 1.05 + R() * .9, rr = R(), kind = R() < .42 ? 1 : 0, s = kind ? TS.pine : TS.oak, h = 2.9 * r * s, cr = .95 * r * s;
      const edge = Math.max(Math.abs(jx) / playX, Math.abs(jz) / playZ);
      if (edge < .78 || featD(jx, jz) < 6 + cr || featD(jx, jz - h * .62) < 3 || rvAt(jx, jz) < 2.2) continue;
      const e = Math.min(1, (edge - .78) * 1.4); if (clump(jx, jz) < .5 - e * .3 || rr > .5 + Math.min(.45, (edge - .78) * 1.2)) continue;
      rim[kind].push({x: jx, z: jz, r});
    } }
  const trees = [inst(oak[0], leafM, grove(by[0], TS.oak).concat(rim[0]), {col: treeCol, tilt: .1, s: TS.oak, dy: -.05}), inst(pine[0], leafM, grove(by[1], TS.pine).concat(rim[1]), {col: (t, c) => { const v = .82 + Rr() * .3; return c.setRGB(v, v, v); }, tilt: .06, s: TS.pine, dy: -.05})];
  if (typeof window !== 'undefined') window.__treeN = [by[0].length + by[1].length, (trees[0] ? trees[0].count : 0) + (trees[1] ? trees[1].count : 0)];
  const green = (t, c) => { const v = .8 + Rr() * .4; return c.setRGB(v * (.85 + n2(t.x, t.z) * .4), v, v * .9); };
  const small = [
    inst(tuft(1, 7, .85, 0x3b6a2c, 0x8fb552), propM, by[10], {col: green}), inst(flower(0xf4efe0), propM, by[11]), inst(flower(0xd98ab0), propM, by[12]),
    inst(tuft(3, 6, 1.7, 0x4a6f35, 0xa9b86a, .16, .06), propM, by[14], {col: green}), inst(tuft(4, 9, .75, 0x2f5f2c, 0x6f9f48, .85, .13), propM, by[19], {col: green})];
  const bush = inst(treeGeo(0, 12, mobile ? 6 : 10).translate(0, -1.05, 0), leafM, (by[15] || []).filter(t => featD(t.x, t.z) > .6), {col: treeCol, s: .7});
  inst(rock(3), solidM, (by[13] || []).filter((_, i) => i % 2), {dy: -.08, tilt: .3}); inst(rock(8), solidM, (by[13] || []).filter((_, i) => !(i % 2)), {dy: -.08, tilt: .3});
  inst(logG(), solidM, by[16], {flat: 1}); inst(stumpG(), solidM, by[17], {flat: 1}); inst(mushG(), solidM, by[18], {flat: 1});

  /* mức nhẹ dần cho máy yếu: 0 đủ, 1 bỏ chùm lá, 2 bớt cỏ hoa và cây xa */
  const setTier = k => { if(trees[0]) trees[0].geometry = oak[k >= 1 ? 1 : 0]; if(trees[1]) trees[1].geometry = pine[k >= 1 ? 1 : 0]; small.concat(bush).forEach(s => { if (s) s.visible = k < 2; }); };
  return {group: G, U, hy, setTier, step(t){ U.t.value = t % 3600; }};
}

/* vòm trời nhỏ để ánh phản chiếu và ánh sáng nền có màu trời / màu đất */
export function anhSangNen(renderer){
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), p = g.attributes.position, c = new Float32Array(p.count * 3), sky = lin(0x9cc4e8), hor = lin(0xf2ead2), gr = lin(0x5c5a38);
  for (let i = 0; i < p.count; i++){ const y = p.getY(i) / 10, a = y > 0 ? hor : gr, b = y > 0 ? sky : hor, t = y > 0 ? Math.pow(y, .6) : Math.pow(1 + y, 5); for (let k = 0; k < 3; k++) c[i * 3 + k] = a[k] + (b[k] - a[k]) * t; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  const l = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(9, 8, 6.4)})); l.position.set(-4, 6.2, 5); s.add(l);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .04); pm.dispose(); g.dispose(); return rt.texture;
}
