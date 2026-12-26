/* CHUYỂN ĐỘNG CỦA CON VẬT: mọi dáng tính bằng khớp xương, không dùng đoạn ghi sẵn trong mô hình.
   Trục của mô hình: X sang trái con vật, Y lên trời, Z ra trước mặt. Góc tính bằng radian so với dáng đứng gốc.
   Tay, chân buông xuống: xoay X âm là đưa ra trước, X dương là ra sau. Tay trái giang lên: Z dương; tay phải: Z âm. */
import * as THREE from 'three';
export const XUONG = ['hips', 'chest', 'neck', 'head', 'upperL', 'lowerL', 'upperR', 'lowerR', 'sword', 'shield', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'tail0', 'tail1', 'tail2', 'tail3'];
const VT = {}; XUONG.forEach((n, i) => { VT[n] = i * 3; });
const DAI = XUONG.length * 3 + 6;                                     // thêm: dời thân x y z, bẹp giãn, xoay cả người quanh Y, ngã
const OX = DAI - 6, OY = DAI - 5, OZ = DAI - 4, BEP = DAI - 3, QUAY = DAI - 2, NGA = DAI - 1;
const KEY = {ox: OX, oy: OY, oz: OZ, bep: BEP, quay: QUAY, nga: NGA};
const mang = () => new Float32Array(DAI);
/* dáng viết gọn: {chest: [x, y, z], oy: -.1, …} → mảng số */
function dang(o, goc){ const a = goc ? goc.slice() : mang(); for (const k in o){ if (KEY[k] !== undefined) a[KEY[k]] = o[k]; else { const i = VT[k], v = o[k]; a[i] = v[0]; a[i + 1] = v[1] || 0; a[i + 2] = v[2] || 0; } } return a; }
/* đoạn chuyển động: danh sách [thời điểm 0..1, dáng]; nối bằng đường cong mềm, tới đỉnh đòn thì gắt */
function doan(ks, goc){ const T = ks.map(k => k[0]), A = ks.map(k => dang(k[1], goc)); return {T, A, gat: ks.map(k => k[2] || 0)}; }
function lay(D, t, out){
  const {T, A, gat} = D, n = T.length; let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = Math.max(0, Math.min(1, (t - T[i]) / h));
  if (gat[i + 1]){ const e = gat[i + 1] > 0 ? Math.pow(u, gat[i + 1]) : 1 - Math.pow(1 - u, -gat[i + 1]); for (let k = 0; k < DAI; k++) out[k] = A[i][k] + (A[i + 1][k] - A[i][k]) * e; return out; }
  const u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
  const truoc = i > 0 && !gat[i] ? i - 1 : i, sau = i < n - 2 ? i + 2 : i + 1, m0 = h / (T[i + 1] - T[truoc] || 1), m1 = h / (T[sau] - T[i] || 1);
  for (let k = 0; k < DAI; k++){ const p0 = A[i][k], p1 = A[i + 1][k]; out[k] = a * p0 + b * (p1 - A[truoc][k]) * m0 + c * p1 + d * (A[sau][k] - p0) * m1; }
  return out;
}

/* ---------- dáng gốc của từng phe: tay cầm gì, đứng thế nào ---------- */
const DUNG = {
  cat:  dang({upperL: [-.18, 0, -.30], lowerL: [-.42, .25, 0], upperR: [-.10, 0, .30], lowerR: [-.30, -.1, 0], sword: [.05, 0, 0], thighL: [0, .08, -.06], thighR: [0, -.08, .06], chest: [.03, 0, 0]}),
  bird: dang({upperL: [.05, 0, -.38], lowerL: [-.22, 0, .1], upperR: [-.12, 0, .16], lowerR: [-.10, 0, 0], thighL: [0, .1, -.02], thighR: [0, -.1, .02], chest: [-.02, 0, 0]}),
  wood: dang({upperL: [.12, 0, -.42], lowerL: [-.35, 0, .15], upperR: [.05, 0, .28], lowerR: [-.10, 0, 0], thighL: [-.04, .1, .03], thighR: [.05, -.12, -.03], chest: [0, .06, 0]}),
  vag:  dang({upperL: [.02, 0, -.40], lowerL: [-.40, 0, .1], upperR: [0, 0, .30], lowerR: [-.12, 0, 0], thighL: [0, .12, .03], thighR: [0, -.12, -.03], chest: [.05, 0, 0]}),
};
/* thế thủ: chùng gối, xoay vai, vũ khí đưa lên trước */
const THU = {
  cat:  dang({hips: [.10, -.30, 0], chest: [.16, -.12, 0], head: [-.16, .38, 0], upperL: [-1.05, .15, -.05], lowerL: [-.75, .55, 0], upperR: [.25, 0, -.35], lowerR: [-1.25, 0, 0], sword: [-.35, 0, 0], thighL: [-.42, .1, -.02], shinL: [.55, 0, 0], footL: [-.15, 0, 0], thighR: [.28, -.2, .04], shinR: [.35, 0, 0], footR: [-.45, 0, 0], tail0: [0, .2, 0], oy: -.085}),
  bird: dang({hips: [.08, -.45, 0], chest: [.10, -.2, 0], head: [-.12, .6, 0], upperL: [-.85, .3, -.30], lowerL: [-.7, .2, 0], upperR: [-.15, -.2, -.15], lowerR: [-.75, 0, 0], sword: [1.75, 0, 0], thighL: [-.40, .1, 0], shinL: [.50, 0, 0], footL: [-.10, 0, 0], thighR: [.30, -.2, 0], shinR: [.32, 0, 0], footR: [-.42, 0, 0], oy: -.075}),
  wood: dang({hips: [.10, .35, 0], chest: [.10, .15, 0], head: [-.10, -.45, 0], upperL: [.45, 0, -.10], lowerL: [-.55, 0, 0], upperR: [-.85, 0, -.10], lowerR: [-.55, 0, 0], sword: [.25, 0, 0], thighR: [-.45, -.1, 0], shinR: [.55, 0, 0], footR: [-.12, 0, 0], thighL: [.32, .2, 0], shinL: [.32, 0, 0], footL: [-.45, 0, 0], tail0: [-.25, 0, 0], oy: -.085}),
  vag:  dang({hips: [.18, .22, 0], chest: [.20, .10, 0], head: [-.30, -.28, 0], upperL: [-.65, 0, -.20], lowerL: [-.95, 0, 0], upperR: [-.60, 0, -.05], lowerR: [-.80, 0, 0], sword: [.35, 0, 0], thighR: [-.48, -.1, 0], shinR: [.70, 0, 0], footR: [-.22, 0, 0], thighL: [.22, .2, 0], shinL: [.50, 0, 0], footL: [-.55, 0, 0], tail0: [-.3, 0, 0], oy: -.11}),
};
/* ĐÒN ĐÁNH: lấy đà chậm, ra đòn thật nhanh, đà thừa kéo người theo rồi mới về thế thủ. Chạm đòn đúng ở t = .42 */
const DON = {
  cat: [doan([[0, {}], [.26, {hips: [-.08, -.55, 0], chest: [-.22, -.45, 0], head: [.05, .75, 0], upperR: [.55, 0, -2.05], lowerR: [-1.35, 0, 0], sword: [-.55, 0, 0], upperL: [-1.2, .2, .1], thighL: [-.75, .1, 0], shinL: [.95, 0, 0], oz: -.12, oy: -.02, bep: .05}], [.42, {hips: [.22, .45, 0], chest: [.48, .45, 0], head: [-.35, -.65, 0], upperR: [-1.55, 0, -.55], lowerR: [-.15, 0, 0], sword: [.75, 0, 0], upperL: [.25, 0, -.1], lowerL: [-.6, 0, 0], thighL: [-.70, .1, 0], shinL: [.60, 0, 0], footL: [.05, 0, 0], thighR: [.65, -.2, 0], shinR: [.25, 0, 0], oz: .42, oy: -.13, bep: -.05}, 2.4], [.56, {hips: [.26, .62, 0], chest: [.62, .60, 0], head: [-.42, -.85, 0], upperR: [-.75, 0, .15], lowerR: [-.10, 0, 0], sword: [1.05, 0, 0], upperL: [.4, 0, -.1], thighL: [-.75, .1, 0], shinL: [.70, 0, 0], thighR: [.70, -.2, 0], shinR: [.30, 0, 0], oz: .46, oy: -.15}, -2], [1, {}]], THU.cat),
        doan([[0, {}], [.22, {hips: [.05, .35, 0], chest: [.05, .35, 0], upperL: [-.55, .8, .1], lowerL: [-1.3, .5, 0], oz: -.10, oy: -.10}], [.42, {hips: [.15, -.55, 0], chest: [.30, -.55, 0], head: [-.2, .8, 0], upperL: [-1.55, -.35, .15], lowerL: [-.15, 0, 0], upperR: [.75, 0, -.8], lowerR: [-1.2, 0, 0], thighL: [-.75, .1, 0], shinL: [.65, 0, 0], thighR: [.60, -.2, 0], oz: .40, oy: -.10}, 2.2], [.58, {hips: [.15, .25, 0], chest: [.35, .25, 0], upperL: [-1.1, .2, 0], upperR: [-1.35, 0, -.2], lowerR: [-.35, 0, 0], sword: [.55, 0, 0], thighL: [-.70, .1, 0], shinL: [.60, 0, 0], thighR: [.60, -.2, 0], oz: .42, oy: -.12}, 1.6], [1, {}]], THU.cat)],
  bird: [doan([[0, {}], [.27, {hips: [-.05, -.75, 0], chest: [-.12, -.45, 0], head: [.05, 1.0, 0], upperL: [-1.15, .5, -.2], lowerL: [-.35, 0, 0], upperR: [.75, -.2, -.25], lowerR: [-1.15, 0, 0], sword: [2.05, 0, 0], thighL: [-.55, .1, 0], shinL: [.75, 0, 0], oz: -.18, oy: -.09}], [.42, {hips: [.25, .10, 0], chest: [.38, .35, 0], head: [-.35, -.25, 0], upperL: [.35, 0, -.6], lowerL: [-.5, 0, 0], upperR: [-1.35, .1, -.12], lowerR: [-.12, 0, 0], sword: [2.38, 0, 0], thighL: [-.80, .1, 0], shinL: [.62, 0, 0], footL: [.1, 0, 0], thighR: [.70, -.2, 0], shinR: [.18, 0, 0], oz: .52, oy: -.12}, 2.6], [.55, {hips: [.25, .12, 0], chest: [.40, .38, 0], head: [-.35, -.25, 0], upperL: [.45, 0, -.7], lowerL: [-.5, 0, 0], upperR: [-1.42, .1, -.12], lowerR: [-.08, 0, 0], sword: [2.38, 0, 0], thighL: [-.82, .1, 0], shinL: [.65, 0, 0], thighR: [.72, -.2, 0], shinR: [.2, 0, 0], oz: .56, oy: -.13}, -2], [1, {}]], THU.bird),
         doan([[0, {}], [.28, {hips: [0, -.95, 0], chest: [-.05, -.65, 0], head: [0, 1.2, 0], upperL: [-.6, .6, .3], upperR: [.35, 0, -1.15], lowerR: [-.7, 0, 0], sword: [1.7, 0, 0], oz: -.10, oy: -.02, bep: .04}], [.42, {hips: [.12, .75, 0], chest: [.22, .65, 0], head: [-.15, -1.0, 0], upperL: [.3, 0, -.9], upperR: [-1.25, 0, -.55], lowerR: [-.1, 0, 0], sword: [2.4, 0, .3], thighL: [-.55, .1, 0], shinL: [.5, 0, 0], thighR: [.5, -.2, 0], oz: .30, oy: -.12}, 2.2], [.58, {hips: [.10, 1.05, 0], chest: [.22, .85, 0], head: [-.15, -1.2, 0], upperL: [.35, 0, -.9], upperR: [-1.05, 0, .1], lowerR: [-.2, 0, 0], sword: [2.3, 0, .2], thighL: [-.5, .1, 0], shinL: [.5, 0, 0], oz: .30, oy: -.12}, -2], [1, {}]], THU.bird)],
  wood: [doan([[0, {}], [.24, {hips: [.05, -.45, 0], chest: [-.08, -.55, 0], head: [.05, .75, 0], upperR: [.45, 0, -1.75], lowerR: [-1.0, 0, 0], sword: [-.35, 0, 0], upperL: [-.7, 0, -.3], thighR: [-.30, -.1, 0], shinR: [.65, 0, 0], oz: -.16, oy: -.13, bep: -.04}], [.42, {hips: [.28, .75, 0], chest: [.42, .60, 0], head: [-.35, -1.0, 0], upperR: [-1.45, 0, .10], lowerR: [-.10, 0, 0], sword: [.65, 0, 0], upperL: [.95, 0, -.5], thighR: [-.95, -.1, 0], shinR: [.70, 0, 0], footR: [.15, 0, 0], thighL: [.80, .2, 0], shinL: [.20, 0, 0], oz: .58, oy: -.15, bep: .04}, 2.4], [.55, {hips: [.30, .95, 0], chest: [.48, .75, 0], head: [-.35, -1.2, 0], upperR: [-.95, 0, .55], lowerR: [-.10, 0, 0], sword: [.95, 0, 0], upperL: [1.0, 0, -.5], thighR: [-.95, -.1, 0], shinR: [.78, 0, 0], thighL: [.82, .2, 0], oz: .62, oy: -.17}, -2], [1, {}]], THU.wood),
         doan([[0, {}], [.20, {hips: [.25, .2, 0], chest: [.25, 0, 0], thighR: [-.8, -.1, 0], shinR: [1.2, 0, 0], thighL: [-.35, .2, 0], shinL: [1.05, 0, 0], upperR: [.3, 0, -.6], lowerR: [-1.4, 0, 0], oy: -.24, bep: -.10}], [.36, {hips: [.05, .5, 0], chest: [-.05, .3, 0], upperR: [-.4, 0, -2.2], lowerR: [-.8, 0, 0], sword: [-.2, 0, 0], upperL: [.6, 0, -.6], thighR: [-.75, 0, 0], shinR: [1.2, 0, 0], thighL: [.35, 0, 0], shinL: [.9, 0, 0], oy: .30, oz: .20, bep: .10}], [.46, {hips: [.30, .6, 0], chest: [.55, .4, 0], head: [-.4, -.7, 0], upperR: [-1.35, 0, -.1], lowerR: [-.05, 0, 0], sword: [.8, 0, 0], upperL: [.9, 0, -.6], thighR: [-.85, 0, 0], shinR: [.7, 0, 0], thighL: [.7, 0, 0], shinL: [.3, 0, 0], oy: -.12, oz: .50, bep: -.08}, 2], [.60, {hips: [.30, .7, 0], chest: [.60, .5, 0], head: [-.4, -.8, 0], upperR: [-.9, 0, .2], sword: [1, 0, 0], thighR: [-.9, 0, 0], shinR: [.8, 0, 0], thighL: [.7, 0, 0], oy: -.16, oz: .50}], [1, {}]], THU.wood)],
  vag: [doan([[0, {}], [.16, {upperR: [.35, 0, -.1], lowerR: [-1.45, 0, 0], chest: [.12, -.25, 0], oz: -.08}], [.28, {hips: [.2, .4, 0], chest: [.34, .45, 0], head: [-.4, -.6, 0], upperR: [-1.45, 0, .05], lowerR: [-.08, 0, 0], sword: [.95, 0, 0], thighR: [-.8, -.1, 0], shinR: [.7, 0, 0], thighL: [.55, .2, 0], oz: .30, oy: -.14}, 2.2], [.36, {upperR: [.1, 0, -.1], lowerR: [-1.35, 0, 0], chest: [.2, -.1, 0], upperL: [-1.2, 0, 0], thighR: [-.75, -.1, 0], shinR: [.75, 0, 0], thighL: [.5, .2, 0], oz: .28, oy: -.14}], [.46, {hips: [.24, .5, 0], chest: [.42, .55, 0], head: [-.45, -.75, 0], upperR: [-1.55, 0, 0], lowerR: [-.05, 0, 0], sword: [1.05, 0, 0], upperL: [.5, 0, -.4], thighR: [-.95, -.1, 0], shinR: [.75, 0, 0], thighL: [.75, .2, 0], shinL: [.25, 0, 0], oz: .55, oy: -.16}, 2.2], [.60, {hips: [.24, .5, 0], chest: [.44, .55, 0], head: [-.45, -.75, 0], upperR: [-1.5, 0, 0], sword: [1.05, 0, 0], upperL: [.5, 0, -.4], thighR: [-.95, -.1, 0], shinR: [.8, 0, 0], thighL: [.75, .2, 0], oz: .55, oy: -.17}, -2], [1, {}]], THU.vag)],
};
/* Lãng khách: bổ kiếm từ trên xuống, rồi vung một vòng ngang người */
DON.vag.push(
  doan([[0, {}], [.26, {hips: [-.06, -.35, 0], chest: [-.24, -.35, 0], head: [.05, .5, 0], upperR: [-.2, 0, -2.5], lowerR: [-1.0, 0, 0], sword: [-.5, 0, 0], upperL: [-1.0, .2, -.1], thighL: [-.6, .1, 0], shinL: [.95, 0, 0], oz: -.14, oy: -.01, bep: .06}], [.42, {hips: [.26, .3, 0], chest: [.52, .3, 0], head: [-.45, -.4, 0], upperR: [-1.35, 0, -.1], lowerR: [-.1, 0, 0], sword: [.95, 0, 0], upperL: [.5, 0, -.4], thighL: [-.85, .1, 0], shinL: [.7, 0, 0], thighR: [.65, -.2, 0], shinR: [.25, 0, 0], oz: .5, oy: -.16, bep: -.06}, 2.6], [.58, {hips: [.3, .35, 0], chest: [.62, .35, 0], head: [-.5, -.4, 0], upperR: [-.7, 0, 0], sword: [1.15, 0, 0], upperL: [.55, 0, -.4], thighL: [-.9, .1, 0], shinL: [.75, 0, 0], thighR: [.7, -.2, 0], oz: .52, oy: -.18}, -2], [1, {}]], THU.vag),
  doan([[0, {}], [.24, {hips: [.05, -.8, 0], chest: [.05, -.6, 0], head: [0, 1.0, 0], upperR: [.2, 0, -1.2], lowerR: [-.8, 0, 0], sword: [.3, 0, 0], upperL: [-.6, .3, 0], oz: -.08, oy: -.12}], [.42, {hips: [.15, .8, 0], chest: [.25, .7, 0], head: [-.2, -1.0, 0], upperR: [-1.3, 0, -.9], lowerR: [-.05, 0, 0], sword: [1.2, 0, .3], upperL: [.6, 0, -.5], thighR: [-.7, -.1, 0], shinR: [.6, 0, 0], thighL: [.55, .2, 0], oz: .42, oy: -.14}, 2.4], [.60, {hips: [.15, 1.15, 0], chest: [.25, .95, 0], head: [-.2, -1.3, 0], upperR: [-1.1, 0, .2], lowerR: [-.15, 0, 0], sword: [1.1, 0, .2], upperL: [.6, 0, -.5], thighR: [-.65, -.1, 0], shinR: [.6, 0, 0], oz: .42, oy: -.14}, -2], [1, {}]], THU.vag));
/* CẦM ĐỒ LÀM VIỆC: đồ nằm trong tay phải. Ban: giơ nỏ ngắm rồi bắn (tên bay ở t = .46). Dot: khom người dí đuốc. Bua: gõ búa ba nhát. Dua: chìa tay đưa. Nghi: ngồi nghỉ */
const VIEC = {}, TAN = {thighR: [-.42, -.1, 0], shinR: [.55, 0, 0], footR: [-.12, 0, 0], thighL: [.34, .2, 0], shinL: [.28, 0, 0], footL: [-.42, 0, 0]};
{ const ngam = Object.assign({hips: [.02, .18, 0], chest: [.06, .1, 0], head: [-.05, -.22, 0], upperR: [-1.42, .12, .16], lowerR: [-.10, 0, 0], upperL: [-1.15, .75, -.1], lowerL: [-.55, .3, 0], oy: -.09}, TAN), giat = Object.assign({}, ngam, {chest: [-.16, .02, 0], head: [.04, -.2, 0], upperR: [-1.78, .12, .16], oz: -.16, oy: -.05});
  const di = Object.assign({hips: [.18, .15, 0], chest: [.42, .1, 0], head: [-.42, -.2, 0], upperR: [-1.0, 0, .12], lowerR: [-.55, 0, 0], upperL: [.35, 0, -.55], lowerL: [-.6, 0, 0], oz: .22, oy: -.14}, TAN), di2 = Object.assign({}, di, {upperR: [-1.12, 0, .02], lowerR: [-.4, 0, 0], chest: [.48, .14, 0]});
  const len = Object.assign({chest: [-.14, -.15, 0], head: [.0, .1, 0], upperR: [-.35, 0, -1.9], lowerR: [-1.1, 0, 0], upperL: [-.7, .3, -.1], lowerL: [-.8, 0, 0], oy: -.03}, TAN), go = Object.assign({hips: [.15, 0, 0], chest: [.40, .15, 0], head: [-.25, -.1, 0], upperR: [-1.05, 0, -.05], lowerR: [-.35, 0, 0], upperL: [-.7, .3, -.1], lowerL: [-.8, 0, 0], oy: -.13}, TAN);
  const ngoi = {hips: [-.05, 0, 0], chest: [.12, 0, 0], head: [.22, .1, 0], thighL: [-1.45, .25, .1], shinL: [.35, 0, 0], footL: [-.2, 0, 0], thighR: [-1.45, -.25, -.1], shinR: [.5, 0, 0], footR: [-.3, 0, 0], upperL: [-.5, 0, -.2], lowerL: [-.5, 0, 0], upperR: [-.55, 0, .2], lowerR: [-.5, 0, 0], oy: -.19}, ngoi2 = Object.assign({}, ngoi, {chest: [.2, 0, 0], head: [.42, .1, .05], oy: -.205});
  for (const f in DUNG){ VIEC[f] = {
    Ban: doan([[0, {}], [.20, ngam], [.44, Object.assign({}, ngam, {chest: [.08, .12, 0]})], [.49, giat, -2.5], [.64, ngam], [.82, ngam], [1, {}]], DUNG[f]),
    Dot: doan([[0, {}], [.16, di], [.32, di2], [.48, di], [.64, di2], [.84, di], [1, {}]], DUNG[f]),
    Bua: doan([[0, {}], [.14, len], [.24, go, 2.4], [.42, len], [.52, go, 2.4], [.70, len], [.80, go, 2.4], [1, {}]], DUNG[f]),
    Dua: doan([[0, {}], [.26, {chest: [-.05, -.2, 0], upperR: [.1, 0, .1], lowerR: [-1.2, 0, 0], oy: -.03}], [.48, {hips: [.1, .2, 0], chest: [.24, .15, 0], head: [-.22, -.15, 0], upperR: [-1.45, 0, .05], lowerR: [-.12, 0, 0], upperL: [.2, 0, -.4], thighR: [-.4, -.1, 0], shinR: [.4, 0, 0], thighL: [.25, .1, 0], oz: .2, oy: -.05}, -2], [.74, {hips: [.1, .2, 0], chest: [.2, .15, 0], head: [-.2, -.15, 0], upperR: [-1.35, 0, .05], lowerR: [-.2, 0, 0], thighR: [-.4, -.1, 0], shinR: [.4, 0, 0], thighL: [.25, .1, 0], oz: .2, oy: -.05}], [1, {}]], DUNG[f]),
    Nghi: doan([[0, {}], [.18, ngoi], [.38, ngoi2], [.58, ngoi], [.80, ngoi2], [1, {}]], DUNG[f])}; } }
/* ĐỠ ĐÒN, TRÚNG ĐÒN, MỪNG, BUỒN, GỌI QUÂN */
const DO = {}, TRUNG = {}, MUNG = {}, BUON = {}, NGHICH = {}, CHUI = {};
for (const f in DUNG){
  DO[f] = doan([[0, {}], [.30, {hips: [-.12, 0, 0], chest: [-.12, .2, 0], head: [.25, 0, 0], upperL: [-1.65, .1, .1], lowerL: [-1.15, .4, 0], upperR: [-1.05, 0, -.45], lowerR: [-1.35, 0, 0], sword: [-.5, 0, .5], oz: -.16, oy: -.12}, -2], [.55, {hips: [-.10, 0, 0], chest: [-.05, .15, 0], head: [.18, 0, 0], upperL: [-1.5, .1, .1], lowerL: [-1.1, .4, 0], upperR: [-.95, 0, -.45], lowerR: [-1.3, 0, 0], sword: [-.5, 0, .5], oz: -.22, oy: -.14}], [1, {}]], THU[f]);
  TRUNG[f] = doan([[0, {}], [.14, {hips: [-.24, .22, .08], chest: [-.34, .32, .10], head: [-.22, -.2, .15], upperL: [.35, 0, .85], lowerL: [-.5, 0, 0], upperR: [.40, 0, -.85], lowerR: [-.5, 0, 0], thighL: [-.55, 0, 0], shinL: [.35, 0, 0], thighR: [.05, 0, 0], shinR: [.45, 0, 0], oz: -.28, oy: .04, bep: .05}, -2.5], [.38, {hips: [.15, .15, -.05], chest: [.35, .15, -.05], head: [.35, 0, -.1], upperL: [-.35, 0, .1], lowerL: [-.7, 0, 0], upperR: [-.30, 0, -.1], lowerR: [-.7, 0, 0], thighL: [-.35, 0, 0], shinL: [.85, 0, 0], thighR: [.25, 0, 0], shinR: [.70, 0, 0], oz: -.42, oy: -.16, bep: -.05}], [.68, {hips: [.08, .05, 0], chest: [.22, 0, 0], head: [.12, .25, 0], thighL: [-.2, 0, 0], shinL: [.5, 0, 0], thighR: [.2, 0, 0], shinR: [.5, 0, 0], oz: -.22, oy: -.09}], [1, {}]], DUNG[f]);
  const giuong = f === 'bird' ? {upperR: [-.45, 0, -1.75], lowerR: [-.35, 0, 0], sword: [.75, 0, 1.65]} : {upperR: [-.25, 0, -2.35], lowerR: [-.25, 0, 0], sword: [-1.35, 0, 0]};
  const vung = f === 'bird' ? {upperR: [-.55, 0, -1.35], lowerR: [-.7, 0, 0], sword: [1.15, 0, 1.25]} : {upperR: [-.45, 0, -2.0], lowerR: [-.75, 0, 0], sword: [-1.1, 0, .25]};
  const nhun = {hips: [.18, 0, 0], chest: [.12, 0, 0], head: [-.12, 0, 0], thighL: [-.55, .1, 0], shinL: [1.05, 0, 0], footL: [-.5, 0, 0], thighR: [-.55, -.1, 0], shinR: [1.05, 0, 0], footR: [-.5, 0, 0], upperL: [.45, 0, 0], lowerL: [-1.1, 0, 0], upperR: [.35, 0, -.2], lowerR: [-1.1, 0, 0], oy: -.17, bep: -.09};
  const bay = Object.assign({hips: [-.10, 0, 0], chest: [-.16, 0, 0], head: [-.28, 0, 0], thighL: [.12, 0, .16], shinL: [.75, 0, 0], thighR: [-.25, 0, -.12], shinR: [.55, 0, 0], footL: [.4, 0, 0], footR: [.4, 0, 0], upperL: [-.35, 0, 1.75], lowerL: [-.45, 0, 0], oy: .30, bep: .08}, giuong);
  const dap = Object.assign({hips: [.12, 0, 0], chest: [.10, 0, 0], head: [-.2, 0, 0], thighL: [-.45, .1, .05], shinL: [.85, 0, 0], footL: [-.4, 0, 0], thighR: [-.45, -.1, -.05], shinR: [.85, 0, 0], footR: [-.4, 0, 0], upperL: [-.3, 0, 1.2], lowerL: [-1.0, 0, 0], oy: -.13, bep: -.08}, vung);
  MUNG[f] = doan([[0, {}], [.12, nhun], [.27, bay, -2], [.40, dap, 2], [.55, bay, -2], [.69, dap, 2], [.82, Object.assign({chest: [-.1, 0, 0], head: [-.2, 0, 0], upperL: [-.3, 0, .9], lowerL: [-1.1, 0, 0]}, vung)], [1, {}]], DUNG[f]);
  BUON[f] = dang({hips: [.10, 0, 0], chest: [.34, 0, 0], neck: [.18, 0, 0], head: [.42, 0, 0], upperL: [-.12, 0, -.42], lowerL: [-.12, 0, 0], upperR: [-.10, 0, .40], lowerR: [-.10, 0, 0], thighL: [-.12, .05, 0], shinL: [.22, 0, 0], thighR: [-.10, -.05, 0], shinR: [.20, 0, 0], tail0: [-.35, 0, 0], oy: -.03}, DUNG[f]);
  /* lúc rảnh, thỉnh thoảng một con làm một việc nhỏ: ngó nghiêng, vươn vai, múa vũ khí */
  NGHICH[f] = [
    doan([[0, {}], [.2, {chest: [.02, .35, 0], head: [0, .65, .05], hips: [0, .12, 0]}], [.45, {chest: [.02, .35, 0], head: [-.12, .75, -.05], hips: [0, .12, 0]}], [.65, {chest: [.02, -.35, 0], head: [0, -.65, -.05], hips: [0, -.12, 0]}], [.85, {chest: [.02, -.30, 0], head: [-.08, -.6, .05], hips: [0, -.12, 0]}], [1, {}]], DUNG[f]),
    doan([[0, {}], [.35, Object.assign({chest: [-.22, 0, 0], head: [-.30, 0, 0], upperL: [-.3, 0, 1.9], lowerL: [-.5, 0, 0], oy: .015, bep: .04}, giuong)], [.55, Object.assign({chest: [-.26, .08, 0], head: [-.34, .1, 0], upperL: [-.3, 0, 2.0], lowerL: [-.35, 0, 0], oy: .02, bep: .05}, giuong)], [.78, {chest: [.12, 0, 0], head: [.1, 0, 0], oy: -.04, bep: -.03}], [1, {}]], DUNG[f]),
    doan([[0, {}], [.25, Object.assign({chest: [0, -.25, 0], head: [0, .3, 0]}, vung)], [.45, Object.assign({chest: [.05, .25, 0], head: [0, -.2, 0]}, vung, {sword: f === 'bird' ? [1.9, 0, .4] : [.4, 0, 0], upperR: [-1.2, 0, -.5]})], [.65, Object.assign({chest: [0, -.1, 0]}, vung, {upperR: [-.9, 0, -.8]})], [1, {}]], DUNG[f])];
  CHUI[f] = doan([[0, dang ? {hips: [.3, 0, 0], chest: [.4, 0, 0], head: [.4, 0, 0], thighL: [-.9, 0, 0], shinL: [1.7, 0, 0], thighR: [-.9, 0, 0], shinR: [1.7, 0, 0], oy: -.32, bep: -.14} : {}], [.38, bay, -2], [.60, dap, 2], [.78, {oy: .02, bep: .02}], [1, {}]], DUNG[f]);
}

/* ---------- đi và chạy: tính theo quãng đường thật nên chân không trượt trên đất ---------- */
function buoc(f, ph, chay, out){                                      // ph: 0..1 một vòng hai bước; chay: 0 đi, 1 chạy
  out.set(DUNG[f]); const w = ph * Math.PI * 2, s = Math.sin(w), c = Math.cos(w), A = .50 + .32 * chay;
  const chan = (q, hong, goi, co, sg) => { const sq = Math.sin(q), cq = Math.cos(q), nang = Math.max(0, cq); out[VT[hong]] = -A * sq - .10 - .22 * chay * nang; out[VT[hong] + 2] *= .6; out[VT[goi]] = .14 + (.80 + .65 * chay) * Math.pow(nang, 1.4) + .10 * Math.max(0, -cq); out[VT[co]] = -.10 + .42 * Math.max(0, -sq) * (1 - nang) - .25 * Math.max(0, sq); };
  chan(w, 'thighL', 'shinL', 'footL'); chan(w + Math.PI, 'thighR', 'shinR', 'footR');
  out[VT.hips] = .06 + .12 * chay; out[VT.hips + 1] = -.16 * s; out[VT.hips + 2] = .055 * c; out[VT.chest] = .06 + .16 * chay; out[VT.chest + 1] = .30 * s; out[VT.chest + 2] = -.045 * c; out[VT.head] = -.08 - .20 * chay; out[VT.head + 1] = -.13 * s;
  const tay = .45 + .40 * chay; out[VT.upperL] += tay * s; out[VT.lowerL] -= .25 + .55 * chay + .20 * -s; 
  if (f === 'bird'){ out[VT.upperR] += .16 * -s; out[VT.sword] = .20 + .55 * chay + .05 * c; out[VT.lowerR] -= .2 * chay; } else { out[VT.upperR] += tay * .75 * -s; out[VT.lowerR] -= .20 + .45 * chay + .15 * s; out[VT.sword] = -.25 * chay; }
  const nh = Math.cos(2 * w + .5); out[OY] = -.035 + (.030 + .045 * chay) * nh + .03 * chay; out[BEP] = .018 * nh * (1 + chay);
  return out;
}

const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _tam = mang(), _tam2 = mang();
/* thông tin xương dùng chung cho cả phe: góc gốc của từng khớp và của khớp cha */
function khung(m, SK){
  if (SK.khung) return SK.khung; m.updateMatrixWorld(true);
  const goc = new THREE.Quaternion(); m.getWorldQuaternion(goc).invert(); const R = {};
  XUONG.forEach(n => { const b = m.getObjectByName(n); if (!b) return; const cha = new THREE.Quaternion(); b.parent.getWorldQuaternion(cha).premultiply(goc); R[n] = {q0: b.quaternion.clone(), p0: b.position.clone(), cha, chaN: cha.clone().invert()}; });
  return SK.khung = R;
}
/* mô hình gốc bị dính ở chỗ tay chạm người, đuôi chạm chân: cắt các mảnh dính để khi vung tay không bị kéo dài như dải vải */
const TAYX = new Set(['lowerL', 'lowerR', 'shield', 'sword']), THAN = new Set(['hips', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'tail0', 'tail1', 'tail2', 'tail3']), CHAN = new Set(['thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR']);
const dinh = (a, b) => (TAYX.has(a) && THAN.has(b)) || (/^tail[123]/.test(a) && CHAN.has(b)) || (/^upper/.test(a) && CHAN.has(b)) || (a === 'sword' && (b === 'chest' || b === 'head'));
export function tachDinh(geo, ten){
  if (geo.userData.tach || !geo.index) return; geo.userData.tach = 1; const I = geo.attributes.skinIndex, W = geo.attributes.skinWeight, ix = geo.index, ra = [];
  const chu = i => { let b = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, b)) b = k; return ten[I.getComponent(i, b)]; };
  for (let t = 0; t < ix.count; t += 3){ const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2), A = chu(a), B = chu(b), C = chu(c); if (dinh(A, B) || dinh(B, A) || dinh(B, C) || dinh(C, B) || dinh(A, C) || dinh(C, A)) continue; ra.push(a, b, c); }
  if (ra.length < ix.count) geo.setIndex(ra);
}
/* giáo của Chim xoay quanh chỗ tay cầm, không xoay quanh chuôi */
function choCam(sm){
  const N = sm.skeleton.bones.map(b => b.name), g = sm.geometry, I = g.attributes.skinIndex, W = g.attributes.skinWeight, P = g.attributes.position, ix = g.index, v = new THREE.Vector3(), t = new THREE.Vector3(); let n = 0;
  const chu = i => { let b = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, b)) b = k; return N[I.getComponent(i, b)]; };
  for (let k = 0; k < ix.count; k += 3) for (let q = 0; q < 3; q++){ const a = ix.getX(k + q), b = ix.getX(k + (q + 1) % 3), A = chu(a), B = chu(b); if ((A === 'lowerR' && B === 'sword') || (A === 'sword' && B === 'lowerR')){ t.add(v.fromBufferAttribute(P, a)); t.add(v.fromBufferAttribute(P, b)); n += 2; } }
  if (!n) return null; t.divideScalar(n); return t.applyMatrix4(sm.bindMatrix).applyMatrix4(sm.skeleton.boneInverses[N.indexOf('lowerR')]);
}
export function gan(m, SK, fac){                                      // gắn bộ chuyển động cho một con
  const R = khung(m, SK), B = []; XUONG.forEach((n, i) => { const b = m.getObjectByName(n); if (b && R[n]) B.push({b, r: R[n], i: i * 3, n}); }); B.forEach(x => { x.b.quaternion.copy(x.r.q0); });
  if (SK.cam === undefined){ let sm = null; m.traverse(o => { if (o.isSkinnedMesh && !sm) sm = o; }); SK.cam = fac === 'bird' ? choCam(sm) : null; }
  return {B, cam: SK.cam, fac, st: 'Idle', t: Math.random() * 9, tu: mang(), nay: DUNG[fac].slice(), k: 1, dx: .16, ph: Math.random(), chay: 0, ngh: -1, nghT: 5 + Math.random() * 14, kieu: 0, tho: .85 + Math.random() * .3, hipsY: B.find(x => x.n === 'hips')};
}
const TD = {Idle: 0, Walk: 0, Guard: 0, Sad: 0, Attack: .95, Block: .62, Hit: .85, Cheer: 1.75, Rise: 1.05, Dead: 0, Ban: 1.7, Dot: 2.6, Bua: 1.5, Dua: 1.3, Nghi: 2.8};
export const lau = st => TD[st] || 0;
/* một bước: st là việc đang làm, k01 là tiến độ 0..1 của việc có đầu có cuối, di là quãng đường vừa đi, v là vận tốc */
export function buocDi(D, st, k01, dt, di, v, yen){
  if (st !== D.st){ D.tu.set(D.nay); D.k = 0; D.dx = st === 'Hit' ? .05 : st === 'Attack' || st === 'Block' ? .10 : st === 'Walk' ? .14 : D.st === 'Walk' ? .20 : .22; D.st = st; D.ngh = -1; if (st === 'Attack') D.kieu = Math.floor(Math.random() * DON[D.fac].length); }
  D.t += dt; const f = D.fac, o = _tam;
  if (st === 'Walk'){ D.chay += (Math.max(0, Math.min(1, (v - 4.2) / 5)) - D.chay) * Math.min(1, dt * 6); D.ph = (D.ph + di / (2.5 + 2.3 * D.chay)) % 1; buoc(f, D.ph, D.chay, o); }
  else if (st === 'Attack') lay(DON[f][D.kieu], k01, o); else if (st === 'Block') lay(DO[f], k01, o); else if (st === 'Hit') lay(TRUNG[f], k01, o); else if (st === 'Cheer') lay(MUNG[f], k01, o); else if (st === 'Rise') lay(CHUI[f], k01, o); else if (VIEC[f][st]) lay(VIEC[f][st], k01, o);
  else if (st === 'Dead'){ const e = Math.min(1, k01 / .55), r = Math.min(1, k01 / .30); o.set(DUNG[f]); o[VT.chest] = -.20 * r + .1 * e; o[VT.head] = -.45 * r + .25 * e; o[VT.upperL + 2] += 1.15 * e; o[VT.upperR + 2] -= 1.15 * e; o[VT.upperL] -= .5 * r; o[VT.upperR] -= .5 * r; o[VT.lowerL] = -.55 * (1 - e * .6); o[VT.lowerR] = -.55 * (1 - e * .6); o[VT.thighL] = -.75 * r * (1 - .45 * e); o[VT.shinL] = 1.0 * r * (1 - .4 * e); o[VT.thighR] = -.35 * r; o[VT.shinR] = .8 * r * (1 - .5 * e); o[VT.thighL + 2] = .18 * e; o[VT.thighR + 2] = -.18 * e; }
  else if (st === 'Guard'){ o.set(THU[f]); const s = Math.sin(D.t * 5.2), c = Math.cos(D.t * 5.2); o[OY] += .014 * s; o[VT.chest] += .02 * s; o[VT.upperL] += .05 * c; o[VT.upperR] += .06 * s; o[VT.shinL] -= .03 * s; o[VT.shinR] -= .03 * s; }
  else { const sad = st === 'Sad'; o.set(sad ? BUON[f] : DUNG[f]);
    if (!sad && D.ngh >= 0){ D.nghK += dt / 2.6; if (D.nghK >= 1){ D.ngh = -1; } else lay(NGHICH[f][D.ngh], D.nghK, o); }
    else if (!yen){ D.nghT -= dt; if (D.nghT <= 0){ D.nghT = 11 + Math.random() * 22; D.ngh = Math.floor(Math.random() * 3); D.nghK = 0; } }
    const s = Math.sin(D.t * 1.7 * D.tho), g = yen ? 0 : Math.sin(D.t * .55 * D.tho); o[VT.chest] += .022 * s; o[OY] += .005 * s; o[VT.upperL + 2] += .025 * s; o[VT.upperR + 2] -= .025 * s; o[VT.hips + 2] += .030 * g; o[VT.chest + 2] -= .035 * g; o[VT.thighL + 2] -= .03 * g; o[VT.thighR + 2] -= .03 * g; o[OX] += .018 * g; o[VT.head + 2] += .02 * g; }
  if (f === 'vag'){ const i = VT.upperL + 2; if (o[i] > .45) o[i] = .45; }      // túi của Lãng khách dính tay trái: không giơ quá cao
  if (D.k < 1){ D.k = Math.min(1, D.k + dt / D.dx); const e = D.k * D.k * (3 - 2 * D.k); for (let i = 0; i < DAI; i++) D.nay[i] = D.tu[i] + (o[i] - D.tu[i]) * e; } else D.nay.set(o);
  const a = D.nay;
  for (const x of D.B){ const i = x.i; _e.set(a[i], a[i + 1], a[i + 2]); _q.setFromEuler(_e); _p.copy(x.r.chaN).multiply(_q).multiply(x.r.cha); x.b.quaternion.copy(_p).multiply(x.r.q0); if (D.cam && x.n === 'sword') x.b.position.copy(x.r.p0).sub(D.cam).applyQuaternion(_p).add(D.cam); }
  return a;
}
/* chỗ đặt đồ trong tay phải: xương cẳng tay, vị trí bàn tay và góc để trục của đồ trùng trục mô hình lúc tay buông (đầu tay là -Y, phía trước là +Z) */
export function tay(D){ const a = D.B.find(x => x.n === 'lowerR'), k = D.B.find(x => x.n === 'sword'); return a && k ? {xuong: a.b, kiem: k.b, p: k.r.p0, q: a.r.cha.clone().multiply(a.r.q0).invert()} : null; }
export const O = {OX, OY, OZ, BEP, QUAY, NGA};
