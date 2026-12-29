/* CẢNH HỖN LOẠN CỦA CHIM (hình của Phi, 28/12/2026): ngai nứt đôi, vương miện văng lên rồi rơi trúng mũ và nằm lại trong tổ, vua chim gào rồi rũ xuống.
   Mọi thứ là hàm của thời gian t (giây) nên xem ở khung nào cũng giống nhau. Tọa độ theo hình gốc 1254 x 1254. Mảnh cắt bằng tools/rung-tranh-ba/hon-loan */
export const DAI = 4.7, MIEN = [1.56, 2.3, 2.66], ANH = 'img/hon-loan-manh.webp?v=1', ANHVM = 'img/vuong-mien-chim.webp?v=1';
/* tên: [x, y, rộng, cao trong tấm ghép, x, y, rộng, cao trong hình gốc] */
export const M = {"bird":[0,0,552,585,225,300,766,813],"throneL":[554,0,220,546,293,34,305,759],"throneR":[776,0,210,546,671,34,292,759],"wingR":[0,587,278,298,773,349,386,414],"wingL":[280,587,276,297,94,350,384,413],"flagL":[558,587,238,271,22,153,330,376],"flagR":[798,587,235,271,907,151,326,377],"nestR":[0,887,338,207,604,850,470,288],"capeR":[340,887,329,206,775,688,457,286],"capeL":[671,887,326,203,32,688,453,282],"nestL":[0,1096,330,203,184,856,459,282],"crown":[332,1096,200,180,512,15,278,250],"scrollL":[988,0,179,156,138,778,249,216],"scrollR":[534,1096,185,156,848,783,257,216],"ribbon":[0,1301,667,141,161,1045,927,196],"long3":[1035,587,69,132,15,520,96,183],"long4":[1106,587,67,129,1145,524,93,179],"long2":[999,887,108,124,1026,88,150,172],"long5":[721,1096,91,124,35,1004,126,172],"long6":[814,1096,89,123,1092,1005,123,171],"long1":[905,1096,107,120,80,88,149,166],"gay1":[1109,887,47,60,105,938,65,83],"gay3":[1014,1096,64,54,1022,989,89,75],"gay2":[1080,1096,41,30,1103,942,57,42],"gay4":[1123,1096,40,17,169,1049,56,23]};
export const PI = Math.PI, kep = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, doan = (t, a, b) => kep((t - a) / (b - a)), em = k => k * k * (3 - 2 * k), ra = k => 1 - (1 - k) ** 3, vao = k => k * k,
  bat = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2, lo = (a, b, k) => a + (b - a) * k, NUT = .62;
/* lò xo tắt dần sau một cú va lúc t0 */
export const rung = (t, t0, tan, tat) => t < t0 ? 0 : Math.exp(-(t - t0) * tat) * Math.sin((t - t0) * tan);
export function manh(c, im, n){ const m = M[n]; c.drawImage(im, m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7]); }
/* vải và cánh: cắt thành nhiều dải dọc, mỗi dải xiên theo dải kế bên nên uốn lượn liền mạch */
export function dai(c, im, n, so, f){
  const m = M[n], b = Math.ceil(m[2] / so), tx = m[6] / m[2]; let q = f(0);
  for (let x = 0; x < m[2]; x += b){ const w = Math.min(b, m[2] - x), r = f((x + w) / m[2]), W = w * tx, them = x + w < m[2] ? 1 : 0; c.save(); c.transform((W + r[0] - q[0]) / W, (r[1] - q[1]) / W, 0, (q[2] + r[2]) / 2, m[4] + x * tx + q[0], m[5] + q[1]); c.drawImage(im, m[0] + x, m[1], w + them, m[3], 0, 0, (w + them) * tx, m[7]); c.restore(); q = r; }
}
export function xoay(c, px, py, g, dx = 0, dy = 0, sx = 1, sy = 1){ c.translate(px + dx, py + dy); c.rotate(g); c.scale(sx, sy); c.translate(-px, -py); }
export const boc = (c, h) => { c.save(); h(); c.restore(); };
/* vương miện dựng 3D: 12 góc quay quanh trục đứng, mũ đối xứng 90 độ nên lặp lại liền mạch. (x, y) là điểm cao hơn mép dưới `tru` điểm ảnh: 34 là giữa đai mũ, 128 là giữa cả chiếc; rong là bề ngang của đai, quay tính bằng vòng */
export const VM = {w: 300, h: 310, dai: 285, rong: 254};
export function vuongMien(c, vm, x, y, rong, g = 0, quay = 0, sx = 1, sy = 1, tru = 34){
  if (!vm || !(vm.naturalWidth || vm.width)) return; const z = rong / VM.rong, v = ((quay * 4) % 1 + 1) % 1 * 12, i = Math.floor(v) % 12, d = v - Math.floor(v);
  boc(c, () => { c.translate(x, y); c.rotate(g); c.scale(z * sx, z * sy); const o = j => c.drawImage(vm, j % 4 * (VM.w + 3), Math.floor(j / 4) * (VM.h + 3), VM.w, VM.h, -VM.w / 2, -VM.dai + tru, VM.w, VM.h); o(i); if (d > .5) { c.globalAlpha *= (d - .5) * 2; o((i + 1) % 12); } });
}
/* mí mắt: phủ lông xanh lên nửa trên của mắt */
const MAT = [[[521, 592], [530, 566], [549, 546], [572, 539], [602, 550], [619, 574], [613, 592], [590, 607], [551, 618], [527, 616]], [[673, 581], [696, 565], [720, 558], [745, 577], [757, 606], [758, 635], [738, 634], [699, 615], [680, 602]]];
function miMat(c, k){
  if (k <= .01) return;
  MAT.forEach((P, i) => boc(c, () => {
    c.beginPath(); P.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
    const Y0 = i ? 560 : 538, Y1 = i ? 634 : 620, y = lo(Y0 - 6, Y1, k), a = i ? 672 : 516, b = i ? 758 : 622, ng = i ? 20 : -12, g = c.createLinearGradient(0, Y0, 0, y + 10);
    g.addColorStop(0, '#0c348f'); g.addColorStop(.75, '#1f5edc'); g.addColorStop(1, '#1a4fc6'); c.beginPath(); c.moveTo(a, Y0 - 40); c.lineTo(b, Y0 - 40); c.lineTo(b, y + ng); c.quadraticCurveTo((a + b) / 2, y + 13, a, y - ng); c.closePath(); c.fillStyle = g; c.fill();
    c.beginPath(); c.moveTo(a, y - ng); c.quadraticCurveTo((a + b) / 2, y + 13, b, y + ng); c.lineWidth = 5; c.strokeStyle = '#0d2566'; c.stroke();
  }));
}
function giotLe(c, x, y, s, a){ if (a <= 0) return; boc(c, () => { c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); const g = c.createLinearGradient(-8, -18, 8, 14); g.addColorStop(0, '#f2fdff'); g.addColorStop(.55, '#9fe0ff'); g.addColorStop(1, '#4fa9f2');
  c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(4, -9, 12, -2, 12, 6); c.arc(0, 6, 12, 0, PI); c.bezierCurveTo(-12, -2, -4, -9, 0, -22); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(20,80,170,.55)'; c.stroke(); c.beginPath(); c.ellipse(-4, 5, 2.6, 5, .3, 0, 7); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); }); }
/* vương miện: đứng trên đỉnh ngai, văng lên, rơi trúng mũ, nảy ra, nằm lại trong tổ */
function mien(t){
  const X = 651, Y = 140, [a, b, d] = MIEN; let x = X, y = Y, g = 0;
  if (t < NUT){ const r = doan(t, .34, NUT); x += Math.sin(t * 70) * 3 * r; g = Math.sin(t * 58) * .03 * r; }
  else if (t < a){ const k = (t - NUT) / (a - NUT); y = lo(Y, 322, k) - 4 * 150 * k * (1 - k); x = lo(X, 640, k); g = -2 * PI * em(k); }
  else if (t < b){ const k = (t - a) / (b - a); y = lo(322, 902, vao(k)) - 4 * 66 * k * (1 - k); x = lo(640, 634, k) + 74 * Math.sin(k * PI); g = lo(0, .5, k) + .3 * Math.sin(k * PI); }
  else if (t < d){ const k = (t - b) / (d - b); y = 902 - 4 * 46 * k * (1 - k); x = lo(634, 626, k); g = lo(.5, .2, k); }
  else { x = 626; y = 902; g = .2 + rung(t, d, 15, 5) * .09; }
  return [x, y, g];
}
/* bề ngang vương miện, và vòng tự quay: đang văng thì quay nhanh, nằm trong tổ thì đứng lại */
export const RONG_MIEN = 262, QUAY_NAM = 1.3126; const quayMien = t => t < NUT ? 0 : t < MIEN[1] ? QUAY_NAM * ra((t - NUT) / (MIEN[1] - NUT)) : QUAY_NAM;
/* mảnh vỡ vàng bắn ra từ vết nứt, mảnh gỗ văng khỏi tổ */
const VO = Array.from({length: 16}, (_, i) => { const r = n => { const s = Math.sin(i * 91.7 + n * 47.3) * 9301; return s - Math.floor(s); }; return {x: 560 + r(1) * 170, y: 220 + r(2) * 190, vx: (r(3) - .5) * 1500, vy: -300 - r(4) * 620, q: (r(5) - .5) * 22, s: 9 + r(6) * 15, m: ['#ffd24a', '#f5a80f', '#ffefac'][i % 3], g: r(7) * 6}; });
const GAY = [['gay1', -330, -260, -5], ['gay4', -300, -120, 6], ['gay3', 330, -280, 5], ['gay2', 380, -200, -6]];
const LONG = [['long1', -60, 0], ['long2', 62, .9], ['long3', -34, 1.8], ['long4', 36, 2.6], ['long5', -40, .5], ['long6', 38, 1.4]];
const CHU = [...'HỖN LOẠN'];
export function ve(c, im, t, o = {}){
  const nhe = !!o.nhe, so = nhe ? 7 : 14, gao = doan(t, .5, .7) * (1 - doan(t, 2.0, 2.5)), ru = em(doan(t, 2.42, 3.15)), noDt = t - NUT, no = noDt < 0 ? 0 : Math.exp(-noDt * 2.4), vaoCanh = lo(.55, 1, bat(doan(t, 0, .36), 2.1)),
    va = rung(t, MIEN[0], 24, 7), nac = t > 3.0 ? Math.max(0, Math.sin((t - 3.0) * 6.4)) ** 3 * (1 - doan(t, 4.2, 4.6)) : 0;
  c.save(); xoay(c, 627, 1180, 0, noDt > 0 ? Math.sin(t * 92) * 9 * no : 0, noDt > 0 ? Math.cos(t * 81) * 6 * no : 0, vaoCanh, vaoCanh);
  const gio = 1 + 1.6 * no - .45 * ru;
  /* ánh sáng tỏa ra từ vết nứt sau lưng vua */
  const sang = t < NUT ? .5 * doan(t, .3, NUT) : (.45 + .55 * no + .08 * Math.sin(t * 17)) * (1 - doan(t, 2.4, 3.2));
  if (sang > 0) boc(c, () => { const R = lo(330, 620, t < NUT ? 0 : ra(kep(noDt / .5))), g = c.createRadialGradient(640, 330, 10, 640, 330, R); g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(.25, 'rgba(255,196,60,.8)'); g.addColorStop(.6, 'rgba(255,140,20,.28)'); g.addColorStop(1, 'rgba(255,120,0,0)'); c.globalAlpha *= kep(sang); c.fillStyle = g; c.fillRect(640 - R, 330 - R, 2 * R, 2 * R);
    if (!nhe && noDt > 0){ c.translate(640, 330); c.globalAlpha *= .55; for (let i = 0; i < 9; i++){ c.save(); c.rotate(i * .698 + t * .16); const L = c.createLinearGradient(0, 0, 0, -R * .95); L.addColorStop(0, 'rgba(255,230,140,.75)'); L.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = L; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-46, -R); c.lineTo(46, -R); c.lineTo(9, 0); c.fill(); c.restore(); } } });
  /* lông vũ rơi phía sau */
  const longVu = (tu, den) => { for (let i = tu; i < den; i++){ const [n, d, p] = LONG[i], m = M[n], cx = m[4] + m[6] / 2, cy = m[5] + m[7] / 2, k = ra(doan(t, NUT, NUT + .55)); if (!k) continue; const r = Math.max(0, t - NUT - .4), l = Math.sin(r * 2.5 + p), x = lo(640, cx, k) + d * r * .5 + l * 46 * Math.min(1, r), y = lo(620, cy, k) + r * (118 + i * 9) - Math.abs(l) * 20 * Math.min(1, r);
    boc(c, () => { c.globalAlpha *= Math.min(1, k * 1.6) * (1 - doan(y, 1130, 1290)); c.translate(x, y); c.rotate((1 - k) * 5 * Math.sign(d) + Math.cos(r * 2.5 + p) * .42 * Math.min(1, r)); c.scale(lo(.4, 1, k) * (1 - .22 * Math.abs(Math.sin(r * 2.5 + p + .8)) * Math.min(1, r)), lo(.4, 1, k)); c.translate(-cx, -cy); manh(c, im, n); }); } };
  /* cờ: phần vải lượn, càng xa cán càng mạnh; cuối cảnh cán ngả ra */
  const co = (n, s) => boc(c, () => { xoay(c, s < 0 ? 312 : 940, 440, s * (.05 * ra(kep(noDt / .5)) + .085 * ru + rung(t, NUT, 19, 4) * .05)); dai(c, im, n, so, u => { const e = s < 0 ? kep((.68 - u) / .68) : kep((u - .32) / .68), w = Math.sin(t * 7.2 * (1 - .3 * ru) - e * 4.6); return [-s * e * e * 10 * ru, (w * 17 * gio + 34 * ru * e) * e, 1 + .05 * Math.cos(t * 7.2 - e * 4.6) * e]; }); });
  co('flagL', -1); co('flagR', 1); longVu(2, 4);
  /* ngai: khép lại, run lên, rồi nứt đôi */
  const tach = noDt < 0 ? 0 : bat(kep(noDt / .42), 2.6), run = noDt < 0 ? Math.sin(t * 77) * 4 * doan(t, .36, NUT) : 0;
  [['throneL', -1, 430], ['throneR', 1, 830]].forEach(([n, s, px]) => boc(c, () => { xoay(c, px, 760, s * (.052 * (tach - 1) + .036 * ru + rung(t, MIEN[0], 20, 6) * .008), s * (lo(-44, 0, tach) + 10 * ru) + run, 14 * ru); manh(c, im, n); }));
  /* áo choàng */
  const ao = (n, s) => boc(c, () => { xoay(c, s < 0 ? 440 : 815, 745, s * .05 * ru); dai(c, im, n, so, u => { const e = s < 0 ? kep((.8 - u) / .8) : kep((u - .2) / .8), w = Math.sin(t * 6 - e * 4 + (s > 0 ? .6 : 0)); return [0, (w * 14 * gio + 26 * ru) * e * e, 1 + .045 * Math.cos(t * 6 - e * 4) * e]; }); });
  ao('capeL', -1); ao('capeR', 1);
  /* cánh: đập loạn khi gào, rồi rũ xuống */
  const dap = Math.sin((t - .5) * 17) * .15 * gao + .1 * no, canh = (n, s) => boc(c, () => { xoay(c, s < 0 ? 418 : 838, 690, -s * dap + s * (.3 * ru - .02 * nac)); dai(c, im, n, so, u => { const e = s < 0 ? kep((.78 - u) / .78) : kep((u - .22) / .78); return [0, e * e * (Math.sin((t - .5) * 17 - 1.1) * 30 * gao + 46 * ru + Math.sin(t * 3) * 4), 1]; }); });
  canh('wingL', -1); canh('wingR', 1);
  /* vua chim */
  boc(c, () => { xoay(c, 632, 985, Math.sin(t * 31) * .022 * gao - .055 * ru + va * .03, Math.sin(t * 43) * 5 * gao, 34 * ru + Math.abs(va) * 14 - nac * 9, 1 + .012 * Math.sin(t * 38) * gao + Math.abs(va) * .02, 1 + .02 * Math.sin(t * 38 + 1.4) * gao - Math.abs(va) * .05 - .018 * ru + nac * .012); manh(c, im, 'bird');
    const nhay = Math.max(1 - Math.abs(t - (MIEN[0] + .07)) / .11, 0); miMat(c, Math.max(nhay, .56 * em(doan(t, 2.4, 2.95)) + .22 * nac));
    [[545, 622, 3.0], [724, 634, 3.32], [562, 620, 3.72]].forEach(([x, y, t0]) => { const k = doan(t, t0, t0 + .85); if (k > 0 && k < 1) giotLe(c, x + (x < 640 ? -16 : 18) * k, y + 14 + 210 * k * k, 1.35, Math.min(1, k * 8) * (1 - doan(k, .85, 1))); }); });
  /* tổ gãy làm hai */
  const to = noDt < 0 ? -1 : bat(kep(noDt / .34), 3) - 1, xoc = Math.abs(rung(t, MIEN[1], 22, 8)) * 9;
  [['nestL', -1, 'scrollL', 300, 960], ['nestR', 1, 'scrollR', 950, 960]].forEach(([n, s, sc, sx, sy]) => { boc(c, () => { xoay(c, s < 0 ? 330 : 920, 1060, s * .03 * to, s * 15 * to, xoc); manh(c, im, n); }); boc(c, () => { xoay(c, sx, sy, s * (.02 * Math.sin(t * 5 + s) * gio + .06 * no * Math.sin(t * 30)), s * 15 * to, xoc); manh(c, im, sc); }); });
  if (noDt > 0){
    GAY.forEach(([n, vx, vy, q]) => { const m = M[n], cx = m[4] + m[6] / 2, cy = m[5] + m[7] / 2, x = lo(cx < 627 ? 330 : 920, cx, ra(kep(noDt / .22))) + vx * noDt * .55, y = cy - 40 + vy * noDt + 780 * noDt * noDt, a = 1 - doan(y, 1180, 1320); if (a > 0) boc(c, () => { c.globalAlpha *= a; c.translate(x, y); c.rotate(q * noDt); c.scale(1.15, 1.15); c.translate(-cx, -cy); manh(c, im, n); }); });
    for (let i = 0; i < (nhe ? 7 : VO.length); i++){ const v = VO[i], y = v.y + v.vy * noDt + 1150 * noDt * noDt, a = 1 - doan(noDt, .85, 1.35); if (a > 0) boc(c, () => { c.globalAlpha *= a; c.translate(v.x + v.vx * noDt * .62, y); c.rotate(v.g + v.q * noDt); c.beginPath(); c.moveTo(-v.s, v.s * .5); c.lineTo(v.s * .2, -v.s); c.lineTo(v.s, v.s * .6); c.closePath(); c.fillStyle = v.m; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#8a4a05'; c.stroke(); }); }
  }
  /* trời sầm lại: phủ xanh đêm lên hình, không phủ dải tên */
  if (ru > 0) boc(c, () => { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, `rgba(10,18,58,${.46 * ru})`); g.addColorStop(.6, `rgba(10,18,58,${.2 * ru})`); g.addColorStop(1, 'rgba(10,18,58,0)'); c.fillStyle = g; c.fillRect(-300, -300, 1854, 1450); });
  /* vương miện */
  { const [x, y, g] = mien(t), dat = doan(t, MIEN[1] - .3, MIEN[1]); if (dat > 0) boc(c, () => { c.globalAlpha *= .4 * dat; c.fillStyle = '#1a0c02'; c.beginPath(); c.ellipse(626, 1012, 124, 24, 0, 0, 7); c.fill(); }); const ep = Math.abs(rung(t, MIEN[1], 26, 9)) * .1;
    vuongMien(c, o.vm, x, y, RONG_MIEN, g, quayMien(t), 1 + ep, 1 - ep, 128);
    [MIEN[0], MIEN[1]].forEach((q, i) => { const k = (t - q) / .3; if (k > 0 && k < 1) boc(c, () => { c.translate(i ? 630 : 640, i ? 1000 : 412); c.strokeStyle = i ? '#ffdf7a' : '#fff'; c.lineWidth = 9 * (1 - k); c.lineCap = 'round'; for (let j = 0; j < 9; j++){ const a = PI + j * PI / 8, r = 120 + 80 * ra(k); c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r * .6); c.lineTo(Math.cos(a) * (r + 44 * (1 - k)), Math.sin(a) * (r + 44 * (1 - k)) * .6); c.stroke(); } }); }); }
  /* dải tên */
  boc(c, () => { xoay(c, 626, 1150, Math.sin(t * 2.2) * .006 + rung(t, 1.5, 22, 7) * .012, 0, rung(t, NUT, 26, 6) * 8); manh(c, im, 'ribbon');
    c.font = '800 106px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const R = CHU.map(h => h === ' ' ? 32 : c.measureText(h).width + 5), W = R.reduce((a, b) => a + b, 0); let x = 626 - W / 2;
    CHU.forEach((h, i) => { const k = doan(t, 1.0 + i * .062, 1.24 + i * .062), cx = x + R[i] / 2; x += R[i]; if (h === ' ' || k <= 0) return; const u = (cx - 626) / 240; boc(c, () => { c.globalAlpha *= Math.min(1, k * 3); c.translate(cx, 1182 - 46 * u * u); c.rotate(-u * .36); const s = lo(2.1, 1, bat(k, 1.9)); c.scale(s, s); c.lineWidth = 15; c.strokeStyle = '#0b1f63'; c.strokeText(h, 0, 0); const g = c.createLinearGradient(0, -88, 0, 14); g.addColorStop(0, '#fffbe2'); g.addColorStop(.55, '#ffe48a'); g.addColorStop(1, '#f7b52c'); c.fillStyle = g; c.fillText(h, 0, 0); }); }); });
  longVu(0, 2); longVu(4, 6);
  c.restore();
}
/* chạy cảnh trên một tấm canvas. Vùng vẽ rộng hơn hình để lông và mảnh vỡ bay ra ngoài khung */
export const VUNG = {x: -190, y: -110, w: 1634, h: 1420};
/* dùng chung cho cảnh đổi thủ lĩnh (len-ngoi.js): h là hàm vẽ, dai là số giây, dung là khung đứng yên khi máy bật bớt chuyển động */
export function chay(cv, im, o = {}, h = ve, giay = DAI, dung = 3.5, du = () => true){
  const c = cv.getContext('2d'), rong = cv.clientWidth || 400, dp = Math.min(o.nhe ? 1.25 : 2, window.devicePixelRatio || 1), W = cv.width = Math.round(rong * dp), H = cv.height = Math.round(W * VUNG.h / VUNG.w), k = W / VUNG.w, t0 = performance.now(); let id = 0, cuoi = -1, xong = false;
  const khung = () => { if (xong) return; const t = o.tinh ? dung : (performance.now() - t0) / 1000; if (!o.nhe || o.tinh || t - cuoi > .03){ cuoi = t; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); const co = im.complete && im.naturalWidth && du(); if (co){ c.setTransform(k, 0, 0, k, -VUNG.x * k, -VUNG.y * k); h(c, im, t, o); } if (o.tinh && co) return; } if ((performance.now() - t0) / 1000 < giay + .4) id = requestAnimationFrame(khung); };
  khung(); return () => { xong = true; cancelAnimationFrame(id); };
}
