/* Cờ Cá Ngựa: luật Việt Nam (2 xúc xắc), bàn 56 ô + 24 nấc, hoạt ảnh, chơi với máy và chơi mạng.
   Phần LUẬT chạy thẳng game.js trong Node với xúc xắc đặt trước. Phần GIAO DIỆN đo tọa độ thật trên trình duyệt. */
const vm = require('vm'); const C = require('./lib/chung'), V = require('./lib/van-thu'); const { test, expect, ngu, cham } = C;
const TEN = ['Xanh dương', 'Vàng', 'Xanh lá', 'Đỏ'], CUA = 55;

/* ---------- LUẬT ---------- */
function ban(n = 4) { const { CFG, ctx, errs } = V.nap('ca-ngua'); expect(errs).toEqual([]); const CN = vm.runInContext('CN', ctx), B = vm.runInContext('CN_BOARD', ctx);
  let q = []; const M = {}; Object.getOwnPropertyNames(Math).forEach(k => M[k] = Math[k]); M.random = () => q.length ? (q.shift() - .5) / 6 : Math.random(); vm.runInContext('(function(m){Math=m})', ctx)(M);
  let t = 1766630000000; const S = CFG.newGame(Array.from({ length: n }, (_, i) => ({ name: TEN[i], bot: i > 0, lvl: 'med' })), t);
  const o = { S, CN, B, CFG, dat(s, a) { S.horses[s] = a.slice(); return o; }, luot(s) { S.turn = s; S.phase = 'roll'; S.dice = null; S.rolls = 0; return o; },
    tung(a, b) { t += 60000; q = [a, b]; expect(CFG.apply(S, S.turn, { t: 'roll' }, t)).toBe(true); return JSON.parse(JSON.stringify(S.moves)); },
    di(h, d) { t += 60000; return CFG.apply(S, S.turn, { t: 'move', h, d }, t); } }; return o; }
const RA = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [1, 6], [6, 1]];

test('bàn: đủ 56 ô không trùng không đứt, 24 nấc, xuất quân cách 14 bước, sát cửa chuồng, ngược chiều kim đồng hồ', () => {
  const { B, CN } = ban(), P = B.path; expect(P.length).toBe(56); const all = P.concat([0, 1, 2, 3].flatMap(q => [1, 2, 3, 4, 5, 6].map(k => B.home[q](k)))); expect(new Set(all.map(String)).size).toBe(80); expect(all.map(String)).not.toContain('7,7');
  P.forEach((a, i) => { const b = P[(i + 1) % 56]; expect(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), 'ô ' + i + ' liền ô kế').toBe(1); });
  let dt = 0; P.forEach((a, i) => { const b = P[(i + 1) % 56]; dt += a[0] * b[1] - b[0] * a[1]; }); expect(dt, 'trục dọc hướng xuống nên âm = ngược chiều kim đồng hồ').toBeLessThan(0);
  for (let q = 0; q < 4; q++) { expect(CN.abs(q, 0)).toBe(q * 14); expect((CN.abs(q, CUA) + 1) % 56).toBe(q * 14); const g = P[CN.abs(q, CUA)], n1 = B.home[q](1), n6 = B.home[q](6); expect(Math.abs(g[0] - n1[0]) + Math.abs(g[1] - n1[1])).toBe(1); expect(Math.abs(n6[0] - 7) + Math.abs(n6[1] - 7)).toBe(1);
    for (let k = 1; k < 6; k++) { const a = B.home[q](k), b = B.home[q](k + 1); expect(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])).toBe(1); } }
  /* đối xứng: quay bàn 90 độ thì đường chạy trùng lên chính nó, lệch 14 ô */
  P.forEach((a, i) => expect(P[(i + 14) % 56]).toEqual([a[1], 14 - a[0]])); });

for (let q = 0; q < 4; q++) test('luật cho màu ' + TEN[q], () => {
  /* xuất quân */
  for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { const x = ban().luot(q), m = x.tung(a, b), ra = RA.some(r => r[0] === a && r[1] === b); expect(m.length, `tung ${a}-${b}`).toBe(ra ? 4 : 0); }
  let x = ban().luot(q); x.tung(6, 6); expect(x.di(2, 0)).toBe(true); expect(x.S.horses[q]).toEqual([-1, -1, 0, -1]); expect(x.S.turn).toBe(q); expect(x.S.phase).toBe('roll'); expect(x.tung(5, 5).every(m => m[0] === 2), 'ô xuất quân có ngựa nhà thì không ra thêm').toBe(true);
  /* đi hết vòng: từ mỗi ô, mọi tổng 2..12 đều tới đúng ô hoặc bị cấm vì quá cửa */
  for (let p = 0; p < CUA; p++) for (const [a, b] of [[1, 1], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [6, 6]]) { x = ban().dat(q, [p, -1, -1, -1]).luot(q); const d = a + b, m = x.tung(a, b).filter(k => k[0] === 0), r = CUA - p; const thang = r === a || r === b;
    if (p + d <= CUA) { expect(m).toEqual([[0, d]]); x.di(0, d); expect(x.S.horses[q][0]).toBe(p + d); } else if (thang) { expect(m).toEqual([[0, d]]); x.di(0, d); expect(x.CN.step(x.S.horses[q][0])).toBe(d - r); } else expect(m).toEqual([]); }
  /* cửa chuồng: vào nấc theo một viên hoặc tổng không quá 6 */
  x = ban().dat(q, [CUA, -1, -1, -1]).luot(q); expect(x.tung(2, 3).map(m => m[1]).sort()).toEqual([2, 3, 5]); x.di(0, 5); expect(x.CN.step(x.S.horses[q][0])).toBe(5);
  x = ban().dat(q, [CUA, -1, -1, -1]).luot(q); expect(x.tung(4, 5).map(m => m[1]).sort()).toEqual([4, 5]);
  /* leo từng nấc 1 → 6, chỉ khi ra đúng số kế tiếp */
  for (let k = 1; k < 6; k++) for (let a = 1; a < 7; a++) for (let b = a + 1; b < 7; b++) { if (a === 1 && b === 6) continue; x = ban().dat(q, [CUA + k, -1, -1, -1]).luot(q); const duoc = [a, b, a + b].includes(k + 1); expect(x.tung(a, b), `nấc ${k} tung ${a}-${b}`).toEqual(duoc ? [[0, 1]] : []); }
  x = ban().dat(q, [CUA + 6, -1, -1, -1]).luot(q); expect(x.tung(5, 6)).toEqual([]);
  /* không nhảy qua ngựa nhà trong chuồng */
  x = ban().dat(q, [CUA, CUA + 3, -1, -1]).luot(q); expect(x.tung(2, 4).filter(m => m[0] === 0)).toEqual([[0, 2]]);
  x = ban().dat(q, [CUA - 1, CUA + 3, -1, -1]).luot(q); expect(x.tung(1, 5).filter(m => m[0] === 0), 'vào thẳng cũng không được nhảy qua').toEqual([]);
  /* đá, cản; o là đối thủ kế tiếp */
  const o = (q + 1) % 4, tuong = a => ((a - o * 14) % 56 + 56) % 56, vt = p => tuong(q * 14 + p);
  x = ban().dat(q, [10, -1, -1, -1]).dat(o, [vt(17), -1, -1, -1]).luot(q); x.tung(3, 4); x.di(0, 7); expect(x.S.horses[o][0]).toBe(-1); expect(x.S.last.kick).toEqual({ s: o, h: 0 }); expect(x.S.turn).toBe(o);
  x = ban().dat(q, [10, -1, -1, -1]).dat(o, [vt(16), -1, -1, -1]).luot(q); expect(x.tung(3, 4), 'đối thủ cản').toEqual([]); expect(x.S.turn, 'mất lượt').toBe(o);
  x = ban().dat(q, [10, 16, -1, -1]).luot(q); expect(x.tung(3, 4).map(m => m[0]), 'ngựa nhà cản').toEqual([1]); x = ban().dat(q, [10, 17, -1, -1]).luot(q); expect(x.tung(3, 4).map(m => m[0]), 'không đứng chung ô với ngựa nhà').toEqual([1]);
  x = ban().dat(o, [vt(0), -1, -1, -1]).luot(q); x.tung(4, 4); x.di(0, 0); expect(x.S.horses[o][0], 'ra quân đá ngựa đứng ở ô xuất quân').toBe(-1);
  x = ban().dat(q, [CUA, -1, -1, -1]); const pd = tuong(q * 14 + CUA); x.dat(o, [pd - 5, -1, -1, -1]).luot(o); x.tung(2, 3); x.di(0, 5); expect(x.S.horses[q][0], 'đứng ở cửa chuồng vẫn bị đá').toBe(-1);
  x = ban().dat(q, [CUA - 2, -1, -1, -1]).dat(o, [vt(CUA), -1, -1, -1]).luot(q); expect(x.tung(2, 5), 'cửa có ngựa khác thì không vào thẳng được').toEqual([]);
  /* thắng ở 3-4-5-6, thiếu một nấc thì chưa */
  x = ban().dat(q, [CUA + 6, CUA + 5, CUA + 4, CUA + 2]).luot(q); x.tung(3, 5); expect(x.S.over).toBe(false); x.di(3, 1); expect([x.S.over, x.S.winner]).toEqual([true, q]); expect(x.S.note).toContain(TEN[q]);
  expect(x.CFG.whoActs(x.S)).toEqual([]);
  const S2 = x.CFG.newGame(x.S.seats, 1, x.S); expect([S2.round, S2.over, S2.scores[q], S2.turn]).toEqual([2, false, 1, q]); expect(S2.horses.flat().every(p => p === -1)).toBe(true); });

test('tung tiếp tới khi hết ra đôi hoặc 1–6, không giới hạn 3 lần', () => { const x = ban().luot(1); for (let i = 0; i < 6; i++) { const m = x.tung(2, 2); if (m.length) x.di(m[0][0], m[0][1]); expect(x.S.turn, 'lần ' + (i + 1)).toBe(1); } const m = x.tung(1, 2); if (m.length) x.di(m[0][0], m[0][1]); expect(x.S.turn).toBe(2); });
test('nước đi sai bị từ chối: sai lượt, sai ngựa, sai số ô, tung hai lần', () => { const x = ban().dat(0, [5, -1, -1, -1]).luot(0); x.tung(1, 2); expect(x.di(1, 0)).toBe(false); expect(x.di(0, 4)).toBe(false); expect(x.CFG.apply(x.S, 2, { t: 'move', h: 0, d: 3 }, 9e12)).toBe(false); expect(x.CFG.apply(x.S, 0, { t: 'roll' }, 9e12)).toBe(false); expect(x.di(0, 3)).toBe(true); });

/* máy tự chơi: mỗi nước đi được soát lại bằng một bộ luật viết riêng, không dùng CN.legal */
test('60 ván máy tự chơi (2, 3, 4 người; dễ, vừa, khó): đúng luật từng nước, không kẹt', () => {
  const ok = (c, m) => { if (!c) throw new Error(m); }; let nuoc = 0, da = 0, thang = 0, dai = 0;
  for (let v = 0; v < 60; v++) { const n = 2 + v % 3, x = ban(n), { S, CFG } = x; S.seats.forEach((s, i) => { s.bot = true; s.lvl = ['easy', 'med', 'hard'][(v + i) % 3]; }); let t = 1766630000000, b = 0;
    const o = (s, p) => (S.quad[s] * 14 + p) % 56, tren = (h, a) => { const r = []; h.forEach((L, s) => L.forEach((p, k) => { if (p >= 0 && p <= CUA && o(s, p) === a) r.push(s); })); return r; };
    for (; b < 20000 && !S.over; b++) { t += 9000; const s = CFG.whoActs(S)[0], h0 = JSON.parse(JSON.stringify(S.horses)), ph = S.phase, a = CFG.botAction(S, s, t); ok(a && CFG.apply(S, s, a, t), 'máy đi nước không hợp lệ');
      if (ph === 'move') { nuoc++; const L = S.last, [d1, d2] = S.dice, tong = d1 + d2, db = d1 === d2 || (tong === 7 && Math.min(d1, d2) === 1), f = L.from, g = L.to; ok(h0[s][L.h] === f, 'sai chỗ bắt đầu');
        if (f < 0) ok(db && g === 0, 'ra quân sai'); else if (f <= CUA && g <= CUA) ok(g - f === tong, 'không đúng tổng hai viên'); else if (f < CUA) ok([d1, d2].sort().join() === [CUA - f, g - CUA].sort().join(), 'vào thẳng chuồng sai'); else if (f === CUA) ok([d1, d2, tong].includes(g - CUA), 'vào nấc sai'); else ok(g === f + 1 && [d1, d2, tong].includes(g - CUA), 'leo nấc sai');
        for (let p = f + 1; f >= 0 && p < g; p++) if (p <= CUA) ok(!tren(h0, o(s, p)).length, 'nhảy qua ngựa'); for (let p = Math.max(f, CUA) + 1; p <= g; p++) ok(!h0[s].includes(p), 'nhảy qua ngựa nhà trong chuồng');
        if (g <= CUA) { const c = tren(h0, o(s, g)); ok(!c.includes(s) && !!L.kick === c.length > 0, 'đá sai'); if (L.kick) { da++; ok(S.horses[L.kick.s][L.kick.h] === -1, 'ngựa bị đá chưa về'); } }
        ok(S.turn === (S.over || db ? s : (s + 1) % n), 'chuyển lượt sai'); }
      const dung = []; S.horses.forEach((L, k) => L.forEach(p => { ok(p >= -1 && p <= CUA + 6, 'ra ngoài bàn'); if (p >= 0) dung.push(p <= CUA ? 'o' + o(k, p) : k + 'n' + p); })); ok(new Set(dung).size === dung.length, 'hai ngựa chung một ô'); }
    expect(S.over, `ván ${v} kết thúc sau ${b} bước`).toBe(true); expect([...S.horses[S.winner]].sort()).toEqual([CUA + 3, CUA + 4, CUA + 5, CUA + 6]); thang++; dai = Math.max(dai, b); }
  console.log(`cá ngựa: ${thang} ván xong, ${nuoc} nước đi đúng luật, ${da} lần đá, ván dài nhất ${dai} bước`); });

/* ---------- GIAO DIỆN ---------- */
async function vaoVan(page, may) { const tk = await C.taoTK('Ngua Thu'); await C.dangNhap(page, tk, '/games/ca-ngua/'); await cham(page, page.locator('[data-bn]', { hasText: String(may) }).first()); await cham(page, '#br-go'); await expect(page.locator('.cn-h')).toHaveCount(4 * (may + 1), { timeout: 15000 }); await ngu(800); }
/* đặt thế cờ ở lượt của mình: S trên máy chủ phòng và S đang vẽ là cùng một đối tượng */
const theCo = (page, ngua, xuc) => page.evaluate(({ ngua, xuc }) => { const S = window.__S, me = Table.API.me(); S.horses = S.horses.map(() => [-1, -1, -1, -1]); Object.keys(ngua).forEach(k => { S.horses[(me + +k) % S.seats.length] = ngua[k].slice(); }); S.turn = me; S.dice = xuc; S.moves = CN.legal(S, me, xuc); S.phase = 'move'; S.rollUntil = 0; S.turnAt = Date.now(); S.last = null; S.seq += 10; CNUI.render(S, me, Table.API); return S.moves; }, { ngua, xuc });
const tam = (page, sel) => page.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; });

test('giao diện: đo tọa độ thật 56 ô và 24 nấc, đều nhau, đối xứng, ngựa đứng giữa ô, tên không che ngựa', async ({ page }) => {
  await vaoVan(page, 3); await page.evaluate(() => { window.__S.turn = Table.API.me(); window.__S.phase = 'roll'; window.__S.rollUntil = 0; window.__S.turnAt = Date.now(); });
  const d = await page.evaluate(() => { const g = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { k: e.dataset.a || e.dataset.n || e.dataset.q, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }); const b = document.querySelector('.cn-board').getBoundingClientRect(); return { vong: g('.cn-c[data-a]'), nac: g('.cn-c[data-n]'), khu: g('.cn-st'), ban: { x: b.left, y: b.top, w: b.width, h: b.height } }; });
  expect(d.vong.length).toBe(56); expect(d.nac.length).toBe(24); expect(d.khu.length).toBe(4); const u = d.ban.w / 15, gan = (a, b) => expect(Math.abs(a - b), `${a} ~ ${b}`).toBeLessThan(.8); gan(d.ban.w, d.ban.h);
  d.vong.forEach((o, i) => { gan(o.w, d.vong[0].w); gan(o.h, o.w); const n = d.vong[(i + 1) % 56]; gan(Math.hypot(o.x - n.x, o.y - n.y), u); /* quay 90 độ */ const r = d.vong[(i + 14) % 56], cx = d.ban.x + d.ban.w / 2, cy = d.ban.y + d.ban.h / 2; gan(r.x - cx, o.y - cy); gan(r.y - cy, -(o.x - cx)); });
  d.khu.forEach(k => { gan(k.w, d.khu[0].w); gan(k.h, d.khu[0].w); });
  /* đặt một ngựa lần lượt lên 56 ô và 6 nấc của cả bốn màu: phải trùng tâm ô */
  const lech = await page.evaluate(() => { const S = window.__S, me = Table.API.me(), ra = []; const b = document.querySelector('.cn-board'); b.classList.add('nt'); const T = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .5, r.height]; };
    for (let s = 0; s < 4; s++) { const q = S.quad[s]; for (let p = 0; p <= 61; p++) { S.horses = S.horses.map(() => [-1, -1, -1, -1]); S.horses[s][0] = p; S.last = null; CNUI.render(S, me, Table.API); b.classList.add('nt'); const o = document.querySelector(p <= 55 ? `.cn-c[data-a="${(q * 14 + p) % 56}"]` : `.cn-c[data-n="${q}-${p - 55}"]`), h = T(document.querySelector(`.cn-h[data-k="${s}-0"]`)), c = T(o); ra.push([Math.abs(h[0] - c[0]), Math.abs(h[1] + h[2] * .06 - c[1])]); } } return { n: ra.length, x: Math.max(...ra.map(a => a[0])), y: Math.max(...ra.map(a => a[1])) }; });
  expect(lech.n).toBe(248); expect(lech.x).toBeLessThan(1); expect(lech.y).toBeLessThan(1.5);
  await page.evaluate(() => { const S = window.__S; S.horses = S.horses.map(() => [-1, -1, -1, -1]); CNUI.render(S, Table.API.me(), Table.API); }); await ngu(500);
  const de = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), ra = []; document.querySelectorAll('.cn-st span').forEach(t => { const a = R(t); document.querySelectorAll('.cn-h svg').forEach(h => { const b = R(h); if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0) ra.push(t.textContent); }); }); return ra; }); expect(de, 'tên đè ngựa').toEqual([]); expect(page.loi).toEqual([]); });

test('chọn ngựa: thấy trước đường đi và ô đích, rồi đi lần lượt từng ô, đá ngựa về khu xuất phát', async ({ page }) => {
  await vaoVan(page, 1); /* đối thủ ở góc đối diện: ô của mình p = ô của đối thủ p-28 */
  const m = await theCo(page, { 0: [30, 2, -1, -1], 1: [9, -1, -1, -1] }, [3, 4]); expect(m).toEqual([[0, 7], [1, 7]]); await ngu(600); /* đợi ngựa trượt tới chỗ vừa đặt */ await expect(page.locator('.cn-h.can')).toHaveCount(2); await expect(page.locator('.cn-pvs b')).toHaveCount(0);
  const me = await page.evaluate(() => Table.API.me()), ngua = `.cn-h[data-k="${me}-0"]`; const cam = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (cam) await cham(page, ngua, { cho: false }); else { const t = await tam(page, ngua); await page.mouse.move(t[0], t[1]); }
  await expect(page.locator('.cn-pvs i')).toHaveCount(6); await expect(page.locator('.cn-pvs b.kick')).toHaveCount(1); expect(await page.evaluate(() => window.__S.phase)).toBe('move');
  await page.evaluate(k => { const S = window.__S, q = S.quad[Table.API.me()]; window.__vet = []; const e = document.querySelector(k); new MutationObserver(() => { const t = /\* ([\d.]+)\), ?calc\(var\(--u\) \* ([\d.]+)/.exec(e.style.transform); if (t) { const i = CN_BOARD.path.findIndex(p => p[0] + .5 === +t[1] && p[1] + .5 === +t[2]); const p = (i - q * 14 + 56) % 56; if (window.__vet.at(-1) !== p) window.__vet.push(p); } }).observe(e, { attributes: true, attributeFilter: ['style'] }); }, ngua);
  await cham(page, '.cn-pvs b', { cho: false }); await expect.poll(() => page.evaluate(() => window.__vet.at(-1)), { timeout: 8000 }).toBe(37); expect((await page.evaluate(() => window.__vet)).filter(p => p !== 30)).toEqual([31, 32, 33, 34, 35, 36, 37]);
  const kq = await page.evaluate(() => { const me = Table.API.me(); return [window.__S.horses[me][0], window.__S.horses[1 - me][0], window.__S.last.kick && window.__S.last.kick.h]; }); expect(kq).toEqual([37, -1, 0]); await expect(page.locator('.cn-pvs b')).toHaveCount(0); expect(page.loi).toEqual([]); });

test('xúc xắc hiện đúng kết quả thật, về chuồng đúng nấc, thắng rồi chơi ván tiếp', async ({ page }) => {
  await vaoVan(page, 1); await page.evaluate(() => { const S = window.__S, me = Table.API.me(); S.horses = S.horses.map(() => [-1, -1, -1, -1]); S.horses[me] = [61, 60, 59, 53]; S.turn = me; S.phase = 'roll'; S.rollUntil = 0; S.last = null; S.turnAt = Date.now(); const r = Math.random, q = [2, 3]; Math.random = () => q.length && /game\.js/.test(new Error().stack.split('\n').slice(0, 4).join()) ? (q.shift() - .5) / 6 : r(); /* chỉ đặt sẵn cho lúc tung xúc xắc, không đụng âm thanh hay hiệu ứng */ CNUI.render(S, me, Table.API); });
  await cham(page, '.cn-ctl .tbtn[data-a=roll]'); await expect.poll(() => page.locator('.cn-die .cn-d').evaluateAll(a => a.map(e => e.querySelectorAll('.p').length)), { timeout: 8000 }).toEqual([2, 3]); expect(await page.evaluate(() => window.__S.dice)).toEqual([2, 3]);
  /* chỉ có một nước (2 tới cửa, 3 vào thẳng nấc 3): game tự đi và thắng */
  await expect(page.locator('#tb-modal')).toContainText('Bạn thắng', { timeout: 15000 }); const v = await page.evaluate(() => { const S = window.__S; return [S.winner === Table.API.me(), S.round, S.horses[S.winner].slice()]; }); expect(v).toEqual([true, 1, [61, 60, 59, 58]]);
  const me = await page.evaluate(() => Table.API.me()), q = await page.evaluate(() => window.__S.quad[Table.API.me()]); await expect.poll(async () => { const a = await tam(page, `.cn-h[data-k="${me}-3"]`), b = await tam(page, `.cn-c[data-n="${q}-3"]`); return Math.abs(a[0] - b[0]) < 1.5; }, { timeout: 2500, message: 'bảng thắng hiện thì ngựa đã đứng ở nấc 3' }).toBe(true);
  await C.donBang(page); await cham(page, page.locator('#tb-modal button', { hasText: 'Chơi ván tiếp' })); await expect.poll(() => page.evaluate(() => [window.__S.round, window.__S.over, window.__S.horses.flat().every(p => p === -1 || p >= 0)])).toEqual([2, false, true]); expect(page.loi).toEqual([]); });

test('tiếng ngựa: ra quân, từng bước, đá, vào chuồng, thắng đều gọi đúng file thật, file nào cũng mở được', async ({ page }) => {
  await vaoVan(page, 1); await page.evaluate(() => { window.__am = []; const o = SFX.sig; SFX.sig = (n, x) => { const r = o(n, x); window.__am.push([n, r]); return r; }; }); await page.mouse.click(3, 300).catch(() => {});
  /* mọi file tải và giải mã được trên trình duyệt này */
  const dai = await page.evaluate(async () => { SFX.init(); const ra = {}; for (const n of ['dice-cup', 'ngua-buoc', 'ngua-hi', 'ngua-da', 'ngua-chuong', 'ngua-thang']) { const b = await (await fetch('../../assets/sfx/' + n + '.mp3')).arrayBuffer(); ra[n] = await new Promise((ok, no) => SFX.ctx.decodeAudioData(b, d => ok(+d.duration.toFixed(2)), no)); } return ra; }); expect(Object.values(dai).every(x => x > .1), JSON.stringify(dai)).toBe(true); expect(dai['ngua-buoc']).toBeLessThan(.3);
  await ngu(1200); const di = async (ngua, xuc, h, d) => { await page.evaluate(() => { window.__am = []; /* máy đối thủ tung ngay sau đó: cố định ra 2 và 4, không cho ra đôi (ra đôi là máy ra quân, kêu thêm tiếng ngựa, bài đỏ oan) */ let i = 0; Math.random = () => i++ % 2 ? .55 : .2; }); await theCo(page, ngua, xuc); await page.evaluate(([h, d]) => Table.API.act({ t: 'move', h, d }), [h, d]); await ngu(3200); return page.evaluate(() => window.__am.filter(a => /^ngua/.test(a[0])).map(a => a[0].slice(5))); };
  expect(await di({ 0: [-1, -1, -1, -1] }, [6, 6], 0, 0)).toEqual(['hi']); expect(await di({ 0: [30, 2, -1, -1], 1: [6, -1, -1, -1] }, [1, 3], 0, 4)).toEqual(['buoc', 'buoc', 'buoc', 'buoc', 'da']); expect(await di({ 0: [55, 2, -1, -1] }, [2, 4], 0, 2)).toEqual(['buoc', 'buoc', 'chuong']); expect(await di({ 0: [61, 60, 59, 57] }, [3, 5], 3, 1)).toEqual(expect.arrayContaining(['buoc', 'thang'])); expect(page.loi).toEqual([]); });

test('bàn không đổi cỡ, không cuộn trang khi chuyển lượt', async ({ page }) => { await vaoVan(page, 3);
  /* đợi hiệu ứng phóng nhẹ lúc mới vào ván (99,5% lên 100%) chạy xong rồi mới bắt đầu đo */
  await page.waitForFunction(() => { for (let e = document.querySelector('.cn-board'); e; e = e.parentElement) if (e.getAnimations().some(a => a.playState === 'running')) return false; const b = document.querySelector('.cn-wood'); return Math.abs(b.getBoundingClientRect().width - b.offsetWidth) < .6; });
  /* chi: số đo từng phần, chỉ để đọc khi hỏng */
  const do_ = () => page.evaluate(() => { const b = document.querySelector('.cn-board'); if (b.classList.contains('shake')) return null; const r = b.getBoundingClientRect(), d = document.documentElement, H = s => { const e = document.querySelector(s); return e ? +e.getBoundingClientRect().height.toFixed(2) : 0; }; return { k: [r.left, r.top, r.width].map(x => Math.round(x)).join() + '|' + (d.scrollHeight - d.clientHeight > 2 || d.scrollWidth - d.clientWidth > 2), chi: [innerHeight, H('.tb-top'), document.querySelector('#cn-main').getBoundingClientRect().top, H('.cn-pls'), H('.cn-ctl'), document.querySelector('#cn').style.getPropertyValue('--bs')].join('/') }; });
  const s = new Map(); for (let i = 0; i < 60; i++) { const m = await do_(); if (m && !s.has(m.k)) s.set(m.k, i + ': ' + m.chi); if (i % 6 === 0) { const n = page.locator('.cn-ctl .tbtn[data-a=roll]'); if (await n.count()) await n.click({ timeout: 1500 }).catch(() => {}); } await ngu(250); }
  expect(s.size, JSON.stringify([...s])).toBe(1); expect([...s.keys()][0]).toContain('false'); });

test('chơi mạng: hai máy thấy cùng một ván, khách mất mạng rồi vào lại vẫn khớp', async ({ page, browser }, info) => {
  test.setTimeout(150_000); const { defaultBrowserType, ...u } = info.project.use, chu = await C.taoTK('Chu Ngua'), khach = await C.taoTK('Khach Ngua'); await C.dangNhap(page, chu, '/games/ca-ngua/');
  const ma = 'N' + Math.random().toString(36).slice(2, 7).toUpperCase().padEnd(5, '7'); await page.goto('/games/ca-ngua/#mk-' + ma); await page.reload(); await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 25000 });
  const ctx = await browser.newContext({ ...u }); await C.chanNgoai(ctx); const p2 = C.nghe(await ctx.newPage()); await C.dangNhap(p2, khach, '/games/ca-ngua/'); await p2.goto('/games/ca-ngua/#p-' + ma); await p2.reload(); await C.daVao(p2, khach.uid); await cham(p2, '#j-go'); await expect(page.locator('.tb-lobby')).toContainText('Khach Ngua', { timeout: 25000 }); /* tên có thể đã hiện ở danh sách mời bạn trước khi khách vào phòng thật: chờ chủ phòng đếm được khách */ await expect.poll(() => page.evaluate(() => __tbDiag().soKhach), { timeout: 25000 }).toBeGreaterThan(0); await C.donBang(page);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.tb-lobby button')].find(x => /Bắt đầu/.test(x.textContent)); b.click(); }); await expect(p2.locator('.cn-h').first()).toBeAttached({ timeout: 20000 });
  const anh = p => p.evaluate(() => { const S = window.__S; return JSON.stringify([S.seq, S.horses, S.turn, S.phase, S.dice, S.quad]); });
  const choi = async n => { for (let i = 0; i < n; i++) { for (const p of [page, p2]) await p.evaluate(() => { const S = window.__S, me = Table.API.me(); if (!S || S.over || S.turn !== me || Date.now() < (S.rollUntil || 0) + 100) return; if (S.phase === 'roll') Table.API.act({ t: 'roll' }); else Table.API.act({ t: 'move', h: S.moves[0][0], d: S.moves[0][1] }); }).catch(() => {}); await ngu(450); } };
  const khop = async () => { await expect.poll(async () => { const a = await anh(page), b = await anh(p2); return a === b ? 'khớp' : a + ' ≠ ' + b; }, { timeout: 30000 }).toBe('khớp'); };
  await choi(30); await khop(); const s1 = await page.evaluate(() => window.__S.seq); expect(s1).toBeGreaterThan(4);
  await p2.reload(); await C.daVao(p2, khach.uid); /* từ V 623 tải lại trang thì menu hiện nút Vào lại phòng (hoặc ô vào phòng bằng mã): bấm nút đó để vào lại */ await expect.poll(async () => await p2.locator('#m-resume').isVisible() || await p2.locator('#j-go').isVisible() || await p2.locator('.cn-h').count() > 0, { timeout: 40000 }).toBe(true); if (await p2.locator('#m-resume').isVisible()) await cham(p2, '#m-resume'); else if (await p2.locator('#j-go').isVisible()) await cham(p2, '#j-go'); await expect(p2.locator('.cn-h').first()).toBeAttached({ timeout: 40000 }); await khop();   /* khách tắt mở lại trang */
  await ctx.setOffline(true); await ngu(4000); await ctx.setOffline(false); await choi(24); await khop(); expect(await page.evaluate(() => window.__S.seq)).toBeGreaterThan(s1);
  expect(page.loi).toEqual([]); expect(p2.loi).toEqual([]); await ctx.close(); });
