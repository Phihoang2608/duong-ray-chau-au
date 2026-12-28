/* CHIM ĐỔI THỦ LĨNH, cảnh nối tiếp cảnh Hỗn loạn (hon-loan.js) và dùng chung ngai, tổ, cờ, áo choàng, vương miện của nó:
   thủ lĩnh cũ sầm lại rồi chìm xuống, hai nửa ngai ghép lại lóe vàng, thủ lĩnh mới đứng lên, chiếc vương miện nằm trong tổ bay lên rồi hạ xuống đội vừa đầu.
   Mọi thứ là hàm của thời gian t (giây), tọa độ như hon-loan.js */
import {M, PI, kep, doan, em, ra, vao, bat, lo, rung, manh, dai, xoay, boc} from './hon-loan.js?v=2';
export const DAI = 4.5, KHEP = 1.26, DOI = 2.34, DUNG = 3.7;
/* mỗi thủ lĩnh: chỗ đặt hình (giữa, đáy, rộng) và chỗ đội vương miện: x, y tính theo hình 460 x 330, cỡ, độ nghiêng */
const TL = [{x: 668, w: 880, m: [132, 54, .95, -.24]}, {x: 640, w: 880, m: [196, 30, .92, .06]}, {x: 624, w: 800, m: [234, 74, .92, 0]}, {x: 596, w: 880, m: [236, 28, .82, .08]}], DAY = 985, NGHIENG = -.63;
/* phần lòng vương miện và vành sau: bị đầu che khi đã đội (tọa độ trong mảnh 200 x 180) */
const LONG = [[-2, 101], [9, 99], [15, 93], [27, 90], [43, 92], [67, 102], [90, 119], [110, 142], [119, 160], [120, 169], [114, 182], [-2, 182]];
const VANG = Array.from({length: 34}, (_, i) => { const r = n => { const s = Math.sin(i * 73.1 + n * 31.7) * 9173; return s - Math.floor(s); }; return {a: r(1) * 2 * PI, v: .5 + r(2) * .9, s: 6 + r(3) * 11, q: (r(4) - .5) * 12, m: ['#fff3b8', '#ffd24a', '#f7a91c', '#6fb4ff'][i % 4], n: i % 3}; });
const sao = (c, r) => { c.beginPath(); for (let i = 0; i < 8; i++){ const a = i * PI / 4, R = i % 2 ? r * .28 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fill(); };
/* vương miện: nằm trong tổ (đúng chỗ cảnh Hỗn loạn để lại), bay lên xoay tròn, dừng trên đầu, hạ xuống. Trả về x, y, góc, cỡ */
function mien(t, p){
  const [dx, dy, dc, dg] = p, a = .86, b = 1.72, cao = dy - 250;
  if (t < a){ const k = doan(t, .5, a); return [626, 902 - Math.abs(Math.sin(k * PI * 2)) * 14, .2 + Math.sin(t * 52) * .05 * k, 1]; }
  if (t < b){ const k = (t - a) / (b - a), e = em(k); return [lo(626, dx, e) + 150 * Math.sin(k * PI), lo(902, cao, ra(k)), lo(.2, 2 * PI + NGHIENG + dg, e), lo(1, dc, e) + .22 * Math.sin(k * PI)]; }
  if (t < DOI){ const k = doan(t, b + .22, DOI); return [dx, lo(cao, dy, vao(k)) - 12 * Math.sin(doan(t, b, b + .22) * PI), NGHIENG + dg + Math.sin((t - b) * 9) * .04 * (1 - k), dc]; }
  return [dx, dy, NGHIENG + dg + rung(t, DOI, 20, 7) * .05, dc];
}
export function ve(c, im, t, o){
  const nhe = !!o.nhe, so = nhe ? 7 : 14, {cu, moi, toi, viec = [], ten = '', k: K} = o, L = TL[K] || TL[1], sauK = t - KHEP, sauD = t - DOI, no = sauK < 0 ? 0 : Math.exp(-sauK * 3), nD = sauD < 0 ? 0 : Math.exp(-sauD * 3.2), ru = 1 - em(doan(t, .6, KHEP)), vaoCanh = lo(.7, 1, bat(doan(t, 0, .3), 1.8));
  c.save(); xoay(c, 627, 1180, 0, sauK > 0 ? Math.sin(t * 90) * 7 * no : 0, sauK > 0 ? Math.cos(t * 78) * 5 * no : 0, vaoCanh, vaoCanh);
  /* hào quang và tia sáng xoay sau ngai */
  const sang = .25 * doan(t, .7, KHEP) + (sauK > 0 ? .5 + .35 * no : 0) + .35 * nD;
  if (sang > 0) boc(c, () => { const R = lo(300, 760, sauK < 0 ? 0 : ra(kep(sauK / .6))), g = c.createRadialGradient(627, 420, 10, 627, 420, R); g.addColorStop(0, 'rgba(255,248,205,1)'); g.addColorStop(.3, 'rgba(255,206,84,.75)'); g.addColorStop(.65, 'rgba(255,160,40,.25)'); g.addColorStop(1, 'rgba(255,140,20,0)'); c.globalAlpha *= kep(sang); c.fillStyle = g; c.fillRect(627 - R, 420 - R, 2 * R, 2 * R);
    if (sauK > 0){ c.translate(627, 420); c.globalAlpha *= .8 * kep(sauK / .4); const n = nhe ? 8 : 14, l = c.createRadialGradient(0, 0, 60, 0, 0, R); l.addColorStop(0, 'rgba(255,240,170,.85)'); l.addColorStop(1, 'rgba(255,205,90,0)'); c.fillStyle = l; for (let i = 0; i < n; i++){ const a = i * 2 * PI / n + t * .22, w = i % 2 ? .07 : .12; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); c.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); c.fill(); } } });
  /* cờ dựng lại */
  const co = (n, s) => boc(c, () => { xoay(c, s < 0 ? 312 : 940, 440, s * (.135 * ru - rung(t, KHEP, 17, 4) * .05)); dai(c, im, n, so, u => { const e = s < 0 ? kep((.68 - u) / .68) : kep((u - .32) / .68), w = Math.sin(t * 7.2 - e * 4.6); return [-s * e * e * 10 * ru, (w * (17 + 16 * no + 10 * nD) + 34 * ru * e) * e, 1 + .05 * Math.cos(t * 7.2 - e * 4.6) * e]; }); });
  co('flagL', -1); co('flagR', 1);
  /* lưng ghế liền sau khi khép, và đệm ngồi dưới hai nửa ngai */
  if (t > KHEP - .04) boc(c, () => { const g = c.createLinearGradient(0, 170, 0, 960); g.addColorStop(0, '#2458dc'); g.addColorStop(.5, '#1637a8'); g.addColorStop(1, '#0a1a5c'); c.fillStyle = g; c.beginPath(); c.moveTo(455, 960); c.lineTo(455, 250); c.quadraticCurveTo(640, 110, 815, 250); c.lineTo(815, 960); c.fill(); });
  /* ngai ghép lại */
  const mo = t < .72 ? 1 : 1 - vao(doan(t, .72, KHEP)), run = Math.sin(t * 74) * 4 * doan(t, .55, .8) * (t < KHEP ? 1 : 0);
  [['throneL', -1, 430], ['throneR', 1, 830]].forEach(([n, s, px]) => boc(c, () => { xoay(c, px, 760, s * (.052 * (mo - 1) + .036 * mo + rung(t, KHEP, 24, 9) * .012), s * lo(-44, 10, mo) + run, 14 * mo); c.fillStyle = '#0a1850'; c.fillRect(s < 0 ? 372 : 640, 700, s < 0 ? 262 : 250, 262); manh(c, im, n); }));
  /* vòm vàng gắn đá xanh nối liền hai trụ ngai */
  if (sauK > 0) boc(c, () => { const k = bat(kep(sauK / .42), 2.4); xoay(c, 640, 190, 0, 0, 0, k, k); const vong = () => { c.beginPath(); c.moveTo(424, 196); c.quadraticCurveTo(640, 10, 846, 196); }; c.lineCap = 'round'; [['#6d3703', 54], ['#d98a10', 44], ['#ffd45a', 30], ['#fff2b0', 9]].forEach(([m, w], i) => { c.strokeStyle = m; c.lineWidth = w; if (i === 3) c.translate(0, -8); vong(); c.stroke(); }); c.translate(0, 8);
    const da = (x, y, r) => { c.save(); c.translate(x, y); [['#6d3703', 1.42], ['#ffcf4a', 1.28]].forEach(([m, z]) => { c.fillStyle = m; c.beginPath(); c.moveTo(0, -r * z); c.lineTo(r * z * .84, 0); c.lineTo(0, r * z); c.lineTo(-r * z * .84, 0); c.fill(); }); [[['#8dbcff', [0, -1], [.84, 0]]], [['#1f5ff0', [.84, 0], [0, 1]]], [['#123fb8', [0, 1], [-.84, 0]]], [['#3f82ff', [-.84, 0], [0, -1]]]].forEach(([[m, a, b]]) => { c.fillStyle = m; c.beginPath(); c.moveTo(0, 0); c.lineTo(a[0] * r, a[1] * r); c.lineTo(b[0] * r, b[1] * r); c.fill(); }); c.restore(); }; da(508, 128, 22); da(768, 128, 22); da(638, 98, 52); });
  if (t > .9) boc(c, () => { const a = t < KHEP ? doan(t, .9, KHEP) : 1 - doan(sauK, .1, .9); if (a <= 0) return; c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; const w = 34 + 90 * no, g = c.createLinearGradient(640 - w, 0, 640 + w, 0); g.addColorStop(0, 'rgba(255,190,60,0)'); g.addColorStop(.5, 'rgba(255,244,190,.95)'); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.fillRect(640 - w, 150, 2 * w, 640); });
  /* áo choàng xòe ra sau vai */
  const ao = (n, s) => boc(c, () => { const b = bat(kep((t - KHEP) / .5), 2); xoay(c, s < 0 ? 440 : 815, 745, s * (.05 * ru - .05 * (t < KHEP ? 0 : b)), 0, 0, 1 + .06 * b * (t > KHEP), 1); dai(c, im, n, so, u => { const e = s < 0 ? kep((.8 - u) / .8) : kep((u - .2) / .8), w = Math.sin(t * 6 - e * 4 + (s > 0 ? .6 : 0)); return [0, (w * (13 + 14 * no) + 26 * ru) * e * e + 150 * e ** 1.35, 1 + .045 * Math.cos(t * 6 - e * 4) * e]; });
    /* viền vàng chạy theo mép vai */
    const m = M[n]; c.beginPath(); for (let i = 0; i <= 14; i++){ const u = lo(s < 0 ? .075 : 0, s < 0 ? 1 : .925, i / 14), e = s < 0 ? kep((.8 - u) / .8) : kep((u - .2) / .8), w = Math.sin(t * 6 - e * 4 + (s > 0 ? .6 : 0)); c[i ? 'lineTo' : 'moveTo'](m[4] + 6 + u * (m[6] - 12), m[5] + 5 + (w * (13 + 14 * no) + 26 * ru) * e * e + 150 * e ** 1.35); } c.lineCap = c.lineJoin = 'round'; c.lineWidth = 19; c.strokeStyle = '#7a4206'; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#f2ae22'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ffeb9c'; c.stroke(); });
  ao('capeL', -1); ao('capeR', 1);
  /* trời sầm lúc đầu, sáng dần khi ngai liền lại */
  if (ru > 0) boc(c, () => { c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, `rgba(10,18,58,${.46 * ru})`); g.addColorStop(1, `rgba(10,18,58,${.12 * ru})`); c.fillStyle = g; c.fillRect(-300, -300, 1854, 1450); });
  /* thủ lĩnh cũ chìm xuống, thủ lĩnh mới đứng lên; phần dưới khuất sau tổ */
  const P = i => { const q = TL[i], w = q.w; return [q.x - w / 2, DAY - w * 330 / 460, w, w * 330 / 460]; }, trong = h => boc(c, () => { c.beginPath(); c.rect(-300, -400, 1854, DAY - 10 + 400); c.clip(); h(); }), dd = DOI, nen = t < dd ? 0 : Math.abs(rung(t, dd, 18, 8)), tho = Math.sin(t * 3.2) * .006;
  const [hx, hy, hw, hh] = P(K), kM = doan(t, KHEP + .06, KHEP + .62), len = 640 * (1 - bat(kM, 1.5)) + nen * 26, dau = [hx + L.m[0] / 460 * hw, hy + L.m[1] / 330 * hh, L.m[2], L.m[3]], [mx, my, mg, mc] = mien(t, dau);
  const vm = (kieu) => boc(c, () => { const m = M.crown; c.translate(mx, my + (t >= dd ? nen * 26 : 0)); c.rotate(mg); c.scale(mc * (1 + nen * .05), mc * (1 - nen * .07)); if (kieu){ /* chỉ phần trước: gạt bỏ lòng mũ để đầu nằm vừa bên trong */ c.beginPath(); c.rect(-400, -400, 800, 800); const kx = m[6] / m[2], ky = m[7] / m[3]; LONG.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * kx - m[6] / 2, y * ky - m[7] / 2)); c.closePath(); c.clip('evenodd'); } c.translate(-m[4] - m[6] / 2, -m[5] - m[7] / 2); manh(c, im, 'crown'); });
  if (cu && t < 1.0) trong(() => { const [x, y, w, h] = P(o.kc), k = doan(t, .28, .98), d = 34 + 640 * vao(k); xoay(c, 627, DAY, -.05 - .05 * k, 0, d); c.drawImage(cu, x, y, w, h); if (toi){ c.globalAlpha *= .25 + .75 * doan(t, .1, .6); c.drawImage(toi, x, y, w, h); } });
  if (t > .5) vm(0);
  if (moi && t > KHEP) trong(() => { xoay(c, 627, DAY, -.03 * (1 - kM), 0, len, 1 + tho + nen * .025, 1 - tho - nen * .035); c.drawImage(moi, hx, hy, hw, hh); });
  /* tổ khép lại */
  const to = t < .72 ? 1 : 1 - vao(doan(t, .72, KHEP)), xoc = Math.abs(rung(t, KHEP, 22, 8)) * 10;
  [['nestL', -1, 330], ['nestR', 1, 920]].forEach(([n, s, x]) => boc(c, () => { xoay(c, x, 1060, s * (.03 * to - .03), s * (15 * to - 26), xoc); manh(c, im, n); }));
  /* vương miện: lúc chưa đội thì vẽ cả chiếc ở trước, lúc hạ xuống thì đầu chui vào lòng mũ */
  if (t < 1.72) vm(0); else vm(1);
  if (t > .86 && sauD < .7) boc(c, () => { const q = c.createRadialGradient(mx, my, 10, mx, my, 210); q.addColorStop(0, 'rgba(255,240,170,.75)'); q.addColorStop(1, 'rgba(255,200,80,0)'); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= .6 * doan(t, .86, 1.2) * (1 - doan(sauD, .1, .7)); c.fillStyle = q; c.fillRect(mx - 210, my - 210, 420, 420); });
  /* bụi vàng: một đợt khi ngai khép, một đợt khi đội vương miện */
  [[sauK, 640, 430, 900], [sauD, dau[0], dau[1], 760]].forEach(([s, x, y, v], j) => { if (s <= 0 || s > 1.5) return; const n = nhe ? 12 : VANG.length; for (let i = 0; i < n; i++){ const p = VANG[(i + j * 7) % VANG.length], r = v * p.v * (1 - Math.exp(-s * 2.6)) * .62, a = 1 - doan(s, .7, 1.4); if (a <= 0) continue; boc(c, () => { c.globalAlpha *= a; c.translate(x + Math.cos(p.a) * r, y + Math.sin(p.a) * r * .8 + 210 * s * s); c.rotate(p.q * s); c.fillStyle = p.m; if (p.n) sao(c, p.s * 1.5); else { c.scale(1, Math.cos(s * 9 + i)); c.fillRect(-p.s * .7, -p.s * .45, p.s * 1.4, p.s * .9); } }); } });
  if (sauD > 0 && sauD < .5) boc(c, () => { const k = sauD / .5; c.globalAlpha *= 1 - k; c.strokeStyle = '#fff3c0'; c.lineWidth = 26 * (1 - k); c.beginPath(); c.arc(dau[0], dau[1], 120 + 420 * ra(k), 0, 2 * PI); c.stroke(); });
  /* dải tên */
  boc(c, () => { const r = M.ribbon, S = 1.3, tx = 627, ty = 1138; xoay(c, tx, ty, rung(t, DOI + .1, 20, 6) * .014, 0, rung(t, KHEP, 24, 6) * 8); c.save(); c.translate(tx, ty); c.scale(S, S); c.translate(-r[4] - r[6] / 2, -r[5] - r[7] / 2); manh(c, im, 'ribbon'); c.restore();
    let co = 112; const H = [...ten.toUpperCase()], kho = h => h === ' ' ? co * .3 : c.measureText(h).width + 3, dat = () => { c.font = `800 ${co}px "Baloo 2", sans-serif`; return H.map(kho); }; let R = dat(), W = R.reduce((a, b) => a + b, 0); if (W > 790){ co *= 790 / W; R = dat(); W = R.reduce((a, b) => a + b, 0); }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let x = tx - W / 2;
    H.forEach((h, i) => { const k = doan(t, DOI + .08 + i * .034, DOI + .3 + i * .034), cx = x + R[i] / 2; x += R[i]; if (h === ' ' || k <= 0) return; const u = (cx - tx) / 312; boc(c, () => { c.globalAlpha *= Math.min(1, k * 3); c.translate(cx, ty + 36 - (112 - co) * .3 - 44 * u * u); c.rotate(-u * .26); const s = lo(2, 1, bat(k, 1.9)); c.scale(s, s); c.lineWidth = co * .14; c.strokeStyle = '#0b1f63'; c.strokeText(h, 0, 0); const g = c.createLinearGradient(0, -co * .82, 0, co * .13); g.addColorStop(0, '#fffbe2'); g.addColorStop(.55, '#ffe48a'); g.addColorStop(1, '#f7b52c'); c.fillStyle = g; c.fillText(h, 0, 0); }); }); });
  /* hai việc của Tể tướng */
  viec.forEach((a, i) => { const k = doan(t, DOI + .62 + i * .16, DOI + .96 + i * .16); if (k <= 0) return; boc(c, () => { const s = bat(k, 2.2) * (1 + .03 * Math.sin(t * 5 + i * 2)); c.translate(i ? 1150 : 104, 905); c.scale(s, s); const v = c.createLinearGradient(0, -104, 0, 104); v.addColorStop(0, '#fff0a8'); v.addColorStop(.5, '#f5b324'); v.addColorStop(1, '#b86a08'); c.fillStyle = '#7a3f04'; c.beginPath(); c.arc(0, 0, 109, 0, 2 * PI); c.fill(); c.fillStyle = v; c.beginPath(); c.arc(0, 0, 103, 0, 2 * PI); c.fill(); const g = c.createRadialGradient(-20, -34, 10, 0, 0, 86); g.addColorStop(0, '#4b8cff'); g.addColorStop(1, '#1341b0'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 86, 0, 2 * PI); c.fill(); const w = a.naturalWidth || a.width, h = a.naturalHeight || a.height, z = 136 / Math.max(w, h); if (w) c.drawImage(a, -w * z / 2, -h * z / 2, w * z, h * z); }); });
  c.restore();
}
