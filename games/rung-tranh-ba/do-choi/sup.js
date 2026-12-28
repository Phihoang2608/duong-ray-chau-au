/* CÔNG TRÌNH SỤP ĐỔ, LỬA, KHÓI, BỤI
   Mỗi công trình đã được cắt sẵn thành mảnh theo đúng nét vẽ của nó (manh.json, tools/rung-tranh-ba/do-choi/manh.py).
   Lúc bị phá: rung lên, nứt ra, chân nhà bung trước, phần trên rơi theo, mảnh nảy rồi nằm bẹp xuống, cháy một lúc rồi chìm xuống đất.
   Chỉ là hình ảnh: không đọc, không đổi gì trong ván, không dùng số ngẫu nhiên của ván. */
import * as THREE from 'three';
const HERE = new URL('./', import.meta.url).href, R = Math.random, min1 = x => x < 0 ? 0 : x > 1 ? 1 : x, em = x => x * x * (3 - 2 * x);
let MANH = null; fetch(HERE + 'manh.json?v=1').then(r => r.ok ? r.json() : null).then(j => { MANH = j; }).catch(() => {});
const TEN = t => /^base_/.test(t) ? 'base_fox' : t;                    // ba căn cứ cùng một hình, chỉ khác màu dấu loài

export function taoSup({scene, camera, GY, khoiTex, lite, giam}){
  const nha = [], lua = [], may = [], tan = [];
  const cv = (n, ve) => { const c = document.createElement('canvas'); c.width = c.height = n; ve(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const NH = new THREE.TextureLoader().load(HERE + 'nhieu-1.webp'); NH.wrapS = NH.wrapT = THREE.RepeatWrapping;
  let quang = null, bong = null; const tron = (a, b) => cv(128, (g, S) => { const q = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); q.addColorStop(0, a); q.addColorStop(.45, b); q.addColorStop(1, b.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(0, 0, S, S); });

  /* ---------- LỬA: mỗi ngọn là một tấm nhỏ, hình lửa tính bằng nhiễu trôi lên nên lưỡi lửa tách, liếm và tắt như thật ---------- */
  const GL = new THREE.PlaneGeometry(1, 1); GL.translate(0, .42, 0);
  const ML = new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {uN: {value: NH}, t: {value: 0}, k: {value: 1}, s: {value: 0}},
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uN; uniform float t, k, s; varying vec2 v;
void main(){ float y = v.y, x = (v.x - .5) * 2.;
  float a = texture2D(uN, vec2(v.x * .34 + s, y * .26 - t * .46)).g - .5, b = texture2D(uN, vec2(v.x * .80 - s * 1.7, y * .52 - t * .92)).r - .5, c = texture2D(uN, vec2(v.x * 1.7 + s * 2.3, y * 1.1 - t * 1.5)).g - .5;
  x += (a * 1.7 + sin(t * 4.3 + s * 40. + y * 3.) * .10) * y;                                         // thân lửa uốn, càng cao càng uốn nhiều
  float w = .80 * pow(1. - y, .72) * smoothstep(-.10, .22, y) + .03, than = 1. - abs(x) / w;
  float f = than * 1.05 + (b * 1.9 + c * .9) * (.30 + y * 1.25) - y * .34 - (1. - k) * 1.5;           // lưỡi lửa rách ra ở ngọn
  float h = smoothstep(.02, 1.25, f), al = smoothstep(.0, .22, f) * smoothstep(0., .10, y) * smoothstep(1., .82, y);
  vec3 m = mix(vec3(.62, .07, .01), vec3(.98, .33, .03), smoothstep(.04, .34, h)); m = mix(m, vec3(1., .69, .13), smoothstep(.30, .62, h)); m = mix(m, vec3(1., .95, .70), smoothstep(.70, 1.05, h));
  gl_FragColor = vec4(m * al, al * mix(.62, .95, h)); }`});
  function ngonLua(x, y, z, co, doi, tre = 0, theo = null){
    const m = new THREE.Mesh(GL, ML.clone()); m.material.uniforms.uN.value = NH; m.material.uniforms.s.value = R(); m.renderOrder = 7; m.position.set(x, y, z); m.visible = false; m.frustumCulled = false;
    m.userData = {t: -tre, co, doi, theo, rong: .74 + R() * .2, lat: R() < .5 ? -1 : 1, nh: .85 + R() * .4}; scene.add(m); lua.push(m); return m;
  }
  function luaBuoc(dt){ for (let i = lua.length - 1; i >= 0; i--){ const m = lua[i], u = m.userData; u.t += dt; if (u.t < 0) continue; const k = u.t / u.doi; if (k >= 1){ scene.remove(m); m.material.dispose(); lua.splice(i, 1); continue; }
    const h = em(min1(u.t / .28)) * em(min1((1 - k) / .38)); if (u.theo && u.theo.parent) u.theo.getWorldPosition(m.position); m.visible = true; m.quaternion.copy(camera.quaternion);
    const to = u.co * (.35 + .65 * h); m.scale.set(to * u.rong * u.lat, to * (.7 + .3 * h) * 1.5, 1); m.material.uniforms.t.value = giam ? u.t * .25 : u.t * u.nh; m.material.uniforms.k.value = h; } }

  /* ---------- KHÓI VÀ BỤI ---------- */
  function cuon(o){ const m = new THREE.Sprite(new THREE.SpriteMaterial({map: khoiTex(), color: o.mau, transparent: true, opacity: 0, depthWrite: false, depthTest: !o.phu, toneMapped: false, rotation: R() * 6.28})); m.renderOrder = o.ro || 6; m.position.set(o.x, o.y, o.z); m.userData = Object.assign({t: -(o.tre || 0), w: (R() - .5) * .9}, o); scene.add(m); may.push(m); }
  function mayBuoc(dt){ for (let i = may.length - 1; i >= 0; i--){ const m = may[i], u = m.userData; u.t += dt; if (u.t < 0) continue; const k = u.t / u.doi; if (k >= 1){ scene.remove(m); m.material.dispose(); may.splice(i, 1); continue; }
    const c = Math.exp(-u.can * dt); u.vx *= c; u.vz *= c; if (u.bui) u.vy *= c; m.position.x += (u.vx + (u.gio || 0)) * dt; m.position.y += u.vy * dt; m.position.z += u.vz * dt; m.material.rotation += u.w * dt; const e = 1 - (1 - k) * (1 - k); m.scale.setScalar(u.c0 + (u.c1 - u.c0) * e); m.material.opacity = u.dam * em(min1(k / (u.nhanh ? .07 : .16))) * em(min1((1 - k) / .7)); } }
  function buiToa(x, z, n, manh, tre = 0){ for (let i = 0; i < n; i++){ const a = (i + R()) / n * 6.283, v = (2.6 + R() * 2.6) * manh; cuon({x: x + Math.cos(a) * 1.1, y: GY + .45 + R() * .5, z: z + Math.sin(a) * .8, vx: Math.cos(a) * v, vz: Math.sin(a) * v * .7, vy: .7 + R() * .9, can: 2.2, bui: 1, c0: 1.2, c1: (3.1 + R() * 1.6) * Math.sqrt(manh), doi: .9 + R() * .55, dam: .62, mau: [0xe0cba4, 0xcdb48a, 0xb9a27c][i % 3], tre: tre + R() * .08}); } }
  function khoiLen(x, z, n, to, tu, den){ for (let i = 0; i < n; i++){ const k = i / Math.max(1, n - 1); cuon({x: x + (R() - .5) * 2 * to, y: GY + 1.4 * to + R() * .6, z: z + (R() - .5) * .8, vx: (R() - .5) * .6, vz: 0, vy: 2.5 + R() * .9, can: .5, gio: .55, c0: 1.1 * to, c1: (3.9 + R() * 1.4) * to, doi: 1.7 + R() * .6, dam: .42, mau: [0x5b534c, 0x736a62, 0x8a8178][i % 3], tre: tu + (den - tu) * k, ro: 6.6}); } }
  /* tàn lửa bay lên, lượn theo gió rồi tắt */
  function tanBay(x, z, n, to, tre){ const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); quang || (quang = tron('rgba(255,236,190,1)', 'rgba(255,150,50,.45)'));
    const m = new THREE.Points(g, new THREE.PointsMaterial({size: .42, map: quang, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending})); m.frustumCulled = false; m.renderOrder = 8; P.fill(-999); scene.add(m);
    tan.push({m, P, C, t: -tre, h: Array.from({length: n}, () => ({x: x + (R() - .5) * 3 * to, z: z + (R() - .5) * 1.6, v: 2.6 + R() * 3, a: R() * 6.3, tre: R() * 1.1, doi: .7 + R() * .9}))}); }
  function tanBuoc(dt){ for (let i = tan.length - 1; i >= 0; i--){ const o = tan[i]; o.t += dt; if (o.t < 0) continue; let con = 0; o.h.forEach((h, j) => { const t = o.t - h.tre, k = t / h.doi; if (k < 1) con = 1; if (k < 0 || k >= 1){ o.P[j * 3 + 1] = -999; return; } o.P[j * 3] = h.x + Math.sin(t * 5 + h.a) * .35 + t * .6; o.P[j * 3 + 1] = GY + .8 + h.v * t; o.P[j * 3 + 2] = h.z; const s = (1 - k) * (.7 + .3 * Math.sin(t * 40 + h.a)); o.C[j * 3] = s; o.C[j * 3 + 1] = s * (.75 - .4 * k); o.C[j * 3 + 2] = s * .25; });
    o.m.geometry.attributes.position.needsUpdate = o.m.geometry.attributes.color.needsUpdate = true; if (!con){ scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); tan.splice(i, 1); } } }

  /* NỔ LỚN lúc quét sạch một khu: chớp sáng, lửa phụt ra bốn phía, bụi dày che kín giữa khu rồi cuộn lên và tan. r: bán kính khu */
  function no(x, z, r){
    const l = lite(), P = (a, d, y, o) => cuon(Object.assign({x: x + Math.cos(a) * d, y: GY + y, z: z + Math.sin(a) * d * .72, vz: 0, vx: 0, vy: 0, can: 2.6, phu: 1}, o)), n1 = l ? 7 : 12, n2 = l ? 8 : 16, n3 = l ? 5 : 10;
    quangLua(x, z, r * 3.2, .5); quangLua(x, z, r * 2.1, 1.5, .1);
    for (let i = 0; i < n1; i++){ const a = i * 2.4, d = r * .55 * Math.sqrt((i + .4) / n1); P(a, d * .4, 1.2 + R(), {vx: Math.cos(a) * d * 1.7, vz: Math.sin(a) * d * 1.2, vy: 1.6 + R() * 1.6, c0: 3.2, c1: 8 + R() * 1.6, doi: 1.25 + R() * .35, dam: .96, mau: [0xc9a67c, 0xb08e68, 0x96785a][i % 3], tre: i * .006, ro: 7.2, nhanh: 1}); }
    for (let i = 0; i < n2; i++){ const a = (i + R() * .6) / n2 * 6.283; P(a, r * .25, .6, {vx: Math.cos(a) * r * 2.2, vz: Math.sin(a) * r * 1.6, vy: .8 + R() * .8, c0: 2, c1: 5 + R() * 1.8, doi: 1.05 + R() * .5, dam: .8, mau: [0xe6d2ac, 0xd3bb90, 0xc0a57a][i % 3], tre: .03, ro: 7.1, nhanh: 1}); }
    for (let i = 0; i < n3; i++) P(R() * 6.283, r * .3, 2.6, {vx: (R() - .5) * 2, vy: 4.2 + R() * 2.4, can: 1, gio: .5, c0: 2, c1: 6.4 + R() * 2, doi: 1.4 + R() * .6, dam: .55, mau: [0x5b534c, 0x736a62][i % 2], tre: .2 + i * .06, ro: 7.3});
    if (!giam) for (let i = 0, n = l ? 6 : 12; i < n; i++){ const a = i / n * 6.283 + R() * .3, d = r * (i % 2 ? .52 : .26); const m = ngonLua(x + Math.cos(a) * d, GY + .1, z + Math.sin(a) * d * .7 + .3, 4.2 + R() * 1.6, .95 + R() * .45, .02 + R() * .08); m.renderOrder = 7.5; m.material.depthTest = false; }
    tanBay(x, z, l ? 14 : 40, r * .42, .05);
  }

  /* ---------- MẢNH VỠ ---------- */
  const DAY = .30, XA = Math.cos(.8378) / Math.sin(.8378), SANG = new THREE.Vector3(-.35, .80, .48).normalize(), v = new THREE.Vector3(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), n0 = new THREE.Vector3();
  function dungManh(s, L, nhe, dep){                                    // s: tấm ảnh của công trình; dep: món dẹt nằm trên đất (token)
    const p = s.geometry.attributes.position, x0 = p.getX(0), y1 = p.getY(0), W = p.getX(1) - x0, H = y1 - p.getY(2), P = [], U = [], C = [], I = [], M = [], day = dep ? .16 : DAY;
    for (const l of L){ const n = (l.length - 1) / 2, D = []; let cx = 0, cy = 0; for (let i = 0; i < n; i++){ const u = l[1 + i * 2] / 1000, w = l[2 + i * 2] / 1000; D.push([x0 + u * W, y1 - w * H, u, 1 - w]); cx += D[i][0] / n; cy += D[i][1] / n; }
      { let S = 0; for (let i = 0; i < n; i++){ const a = D[i], b = D[(i + 1) % n]; S += a[0] * b[1] - b[0] * a[1]; } if (S < 0) D.reverse(); }
      let r = 0; D.forEach(d => { r = Math.max(r, Math.hypot(d[0] - cx, d[1] - cy)); }); const v0 = P.length / 3, dz = day * (.6 + Math.min(1, r) * .6) / 2;
      const them = (d, z, c) => { P.push(d[0] - cx, d[1] - cy, z); U.push(d[2], d[3]); C.push(c, c, c); };
      D.forEach(d => them(d, dz, 1)); for (let i = 2; i < n; i++) I.push(v0, v0 + i - 1, v0 + i);
      D.forEach(d => them(d, -dz, .8)); for (let i = 2; i < n; i++) I.push(v0 + n, v0 + n + i, v0 + n + i - 1);
      if (!nhe) for (let i = 0; i < n; i++){ const a = D[i], b = D[(i + 1) % n], k = P.length / 3, c = .46 + .16 * ((b[0] - a[0]) < 0 ? 1 : 0); them(a, dz, c); them(b, dz, c); them(b, -dz, c * .8); them(a, -dz, c * .8); I.push(k, k + 2, k + 1, k, k + 3, k + 2); }
      M.push({v0, v1: P.length / 3, n, cx, cy, r, dz}); }
    const g = new THREE.BufferGeometry(), goc = new Float32Array(P); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    return {g, goc, M, W, H, x0, y1};
  }
  /* g: công trình trên bàn. o: {to, tre, dep, chay, xong, nay: hàm gọi lúc mảnh chạm đất} */
  function sup(g, o = {}){
    const s = g && g.children[0], L = MANH && g && MANH[TEN(g.userData.mieng)]; if (!L || !s || !s.material.map) return false;
    if (giam){ const m = s.material.clone(); s.material = m; nha.push({g, giam: 1, m, t: -(o.tre || 0), o}); return true; }                   // bớt chuyển động: chỉ mờ dần rồi mất
    const B = dungManh(s, L, lite(), o.dep), mat = new THREE.MeshBasicMaterial({map: s.material.map, vertexColors: true, transparent: true, toneMapped: false}); mat.color = s.material.color;
    const m = new THREE.Mesh(B.g, mat); m.frustumCulled = false; m.renderOrder = o.dep ? 4.1 : 4.3; m.position.copy(g.position); m.scale.copy(g.scale); m.visible = false; scene.add(m);
    let tam = 0, cao = 0, day = 1e9; B.M.forEach(k => { tam += k.cx / B.M.length; cao = Math.max(cao, k.cy); day = Math.min(day, k.cy); });
    B.M.forEach((k, j) => { const h = (k.cy - day) / Math.max(.1, cao - day), d = k.cx - tam; if (o.dep || k.cy < .3){ k.z0 = (.3 - k.cy) * XA; k.y0 = .3; } else { k.z0 = 0; k.y0 = k.cy; }      // phần vẽ thấp hơn chân nhà thật ra nằm trên đất, phía trước
      Object.assign(k, {x: k.cx, y: k.y0, z: k.z0 += (j % 7) * .012, q: new THREE.Quaternion(), roi: o.dep ? .10 + R() * .06 : .20 + h * .22 + R() * .10, cham: 0,
      vx: d * (o.dep ? 1.7 : .85 - h * .3) + (R() - .5) * 2.1, vy: o.dep ? 3.6 + R() * 3.4 : h < .4 ? 1.5 + R() * 4.2 : (R() - .35) * 2, vz: o.dep ? (R() - .5) * 2.4 : -2.4 + R() * 4.6,
      wx: (R() - .5) * 11, wy: (R() - .5) * 7, wz: (R() - .5) * 7 - d * .6, up: R() < .30 ? 1 : -1, yaw: R() * 6.283, nx: (R() - .5) * .34, nz: (R() - .5) * .34, chong: R(), het: R() * .55}); });
    bong || (bong = tron('rgba(30,18,8,.62)', 'rgba(30,18,8,.40)')); const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: bong, transparent: true, depthWrite: false, toneMapped: false, opacity: 0})); b.rotation.x = -Math.PI / 2; b.position.set(g.position.x + tam, GY + .04, g.position.z + .3); b.renderOrder = 2.8; scene.add(b);
    nha.push({g, m, b, B, t: -(o.tre || 0), o, tam, to: o.to || 1, cao, day}); return true;
  }
  function nhaBuoc(dt){ for (let i = nha.length - 1; i >= 0; i--){ const A = nha[i], o = A.o; A.t += dt; const t = A.t, HET = o.het || 2.55; if (t < 0) continue;
    if (A.giam){ A.m.opacity = 1 - min1(t / .6); if (t >= .6){ scene.remove(A.g); A.m.dispose(); nha.splice(i, 1); if (o.xong) o.xong(); } continue; }
    if (!A.mo){ A.mo = 1; A.m.visible = true; scene.remove(A.g); const x = A.b.position.x, z = A.g.position.z, l = lite(); if (o.dep) buiToa(x, z + .3, l ? 3 : 6, .55, .06); else { buiToa(x, z + .4, l ? 4 : 7, .6, .10); buiToa(x, z + .5, l ? 6 : 12, 1.05 * A.to, .62); }
      if (o.chay){ const n = l ? 3 : 6, k = A.to; for (let j = 0; j < n; j++) ngonLua(x + ((j * 5 % n) / (n - 1) - .5) * 3.9 * k, GY + .02, z + .25 + (j % 3) * .42, (2.1 + (j * 2 % 3) * .55 + R() * .4) * k, HET - .1 - (j % 3) * .28, .16 + j * .07); khoiLen(x, z, l ? 5 : 12, k, .35, HET - .5); tanBay(x, z + .4, l ? 8 : 20, k, .3); quangLua(x, z + .5, 9 * k, HET + .1, .18); } }
    if (!A.dat && t > .62){ A.dat = 1; if (o.nay) o.nay(); }
    const P = A.m.geometry.attributes.position, C = A.m.geometry.attributes.color, a = P.array, c = C.array, G = A.B.goc, rung = o.dep ? 0 : min1(t / .06) * (1 - min1((t - .18) / .12)), rx = Math.sin(t * 74) * .10 * rung, nut = min1(t / .2) * .05; let con = 0;
    for (const k of A.B.M){ let to = 1;
      if (t < k.roi){ v.set(k.cx + rx + (k.cx - A.tam) * nut, k.y0 + (k.cy - A.day) * nut * .25, k.z0); k.x = v.x; k.y = v.y; }
      else { const san = k.dz + .05 + (o.dep ? 0 : k.chong * .55 * min1(1 - Math.hypot(k.x - A.tam, k.z - .6) / 2.6)) + (k.cham ? 0 : k.r * .32);
        k.vy -= 27 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt;
        if (k.y <= san){ k.y = san; if (k.vy < 0){ k.cham++; k.vy = k.cham > 2 || k.vy > -3 ? 0 : -k.vy * (.20 + k.chong * .14); k.vx *= .52; k.vz *= .52; k.wx *= .4; k.wy *= .4; k.wz *= .4; } }
        if (!k.cham){ e0.set(k.wx * dt, k.wy * dt, k.wz * dt); k.q.premultiply(q0.setFromEuler(e0)); }
        else { e0.set(k.up * Math.PI / 2 + k.nx, k.yaw, k.nz); k.q.slerp(q0.setFromEuler(e0), 1 - Math.exp(-15 * dt)); const f = Math.exp(-5 * dt); k.vx *= f; k.vz *= f; }
        const f = min1((t - HET - k.het) / .5); if (f < 1) con = 1; to = 1 - f * f; v.set(k.x, k.y - f * .5, k.z); }
      if (t < HET) con = 1; n0.set(0, 0, 1).applyQuaternion(k.q); const nghi = t < k.roi, sg = nghi ? 1 : .70 + .40 * Math.max(0, n0.dot(SANG)), sg2 = .70 + .40 * Math.max(0, -n0.dot(SANG)), qq = k.q, x = qq.x, y = qq.y, z = qq.z, w = qq.w;
      for (let j = k.v0; j < k.v1; j++){ const J = j * 3, X = G[J] * to, Y = G[J + 1] * to, Z = G[J + 2] * to, ix = w * X + y * Z - z * Y, iy = w * Y + z * X - x * Z, iz = w * Z + x * Y - y * X, iw = -x * X - y * Y - z * Z;
        a[J] = v.x + ix * w + iw * -x + iy * -z - iz * -y; a[J + 1] = v.y + iy * w + iw * -y + iz * -x - ix * -z; a[J + 2] = v.z + iz * w + iw * -z + ix * -y - iy * -x; const e = j - k.v0; if (e < k.n * 2){ const l = e < k.n ? sg : sg2; c[J] = c[J + 1] = c[J + 2] = l; } } }
    P.needsUpdate = C.needsUpdate = true; { const k = em(min1((t - .3) / .5)) * (1 - em(min1((t - HET) / .8))), r = (o.dep ? 4 : 8.2) * A.to; A.b.scale.set(r, r * .62, 1); A.b.material.opacity = k * .75; }
    if (!con){ scene.remove(A.m); scene.remove(A.b); A.m.geometry.dispose(); A.m.material.dispose(); A.b.geometry.dispose(); A.b.material.dispose(); nha.splice(i, 1); if (o.xong) o.xong(); } } }
  /* ánh lửa hắt xuống đất, chập chờn nhẹ */
  const HAT = []; function quangLua(x, z, r, doi, tre = 0){ quang || (quang = tron('rgba(255,236,190,1)', 'rgba(255,150,50,.45)')); const m = new THREE.Mesh(GQ, new THREE.MeshBasicMaterial({map: quang, color: 0xff7a22, transparent: true, depthWrite: false, toneMapped: false, opacity: 0, blending: THREE.AdditiveBlending})); m.rotation.x = -Math.PI / 2; m.position.set(x, GY + .05, z); m.scale.set(r, r * .8, 1); m.renderOrder = 2.9; m.userData = {t: -tre, doi}; scene.add(m); HAT.push(m); }
  const GQ = new THREE.PlaneGeometry(1, 1);
  function hatBuoc(dt){ for (let i = HAT.length - 1; i >= 0; i--){ const m = HAT[i], u = m.userData; u.t += dt; const k = u.t / u.doi; if (k >= 1){ scene.remove(m); m.material.dispose(); HAT.splice(i, 1); continue; } m.material.opacity = k < 0 ? 0 : .55 * em(min1(u.t / .3)) * em(min1((1 - k) / .5)) * (giam ? 1 : .86 + .14 * Math.sin(u.t * 17) * Math.sin(u.t * 7.3)); } }

  return {sup, no, ngonLua, quangLua, buiToa, khoiLen, tanBay,
    buoc(dt){ if (nha.length) nhaBuoc(dt); if (lua.length) luaBuoc(dt); if (may.length) mayBuoc(dt); if (tan.length) tanBuoc(dt); if (HAT.length) hatBuoc(dt); },
    dem: () => nha.length + lua.length + may.length + tan.length + HAT.length,
    don(){ nha.forEach(A => { scene.remove(A.g); if (A.m && A.m.isObject3D){ scene.remove(A.m); scene.remove(A.b); A.m.geometry.dispose(); } }); [...lua, ...may, ...HAT, ...tan.map(o => o.m)].forEach(m => { scene.remove(m); m.material.dispose(); }); nha.length = lua.length = may.length = tan.length = HAT.length = 0; }};
}
