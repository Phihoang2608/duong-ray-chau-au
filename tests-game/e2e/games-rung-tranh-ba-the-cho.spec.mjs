/* RỪNG TRANH BÁ (chủ web hỏi 27/12/2026 11:29): "Có chức năng thế chỗ cho máy chưa?"
   Một người chơi với ba máy. Hai người khác vào bằng mã phòng lúc ván đang chơi: được xem, rồi chạm một phe của máy để ngồi vào.
   Hai người cùng xin một ghế thì chỉ một người được; mọi máy trong phòng vẫn khớp nhau; tải lại trang vẫn về đúng ghế vừa ngồi. */
import { test, expect, prep, watch, Broker } from '../lib/fixtures.mjs';
import fs from 'node:fs';
test('rung-tranh-ba – vào xem ván đang chơi rồi thế chỗ máy, cả phòng vẫn khớp', async ({ browser }, info) => {
  test.setTimeout(900_000); const broker = new Broker(), ls = { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_bird: '1', rtb_tip_wood: '1', rtb_tip_vag: '1' };
  fs.mkdirSync('.out/visual', { recursive: true });
  const mo = async (name, uid, viewport) => { const ctx = await browser.newContext({ viewport, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { broker, name, uid, ls }); const page = await ctx.newPage(); return { ctx, page, loi: watch(page) }; };
  const dep = p => p.evaluate(() => document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }));
  const thua = p => p.evaluate(() => { let n = 0; const g = __game.renderer, r = g.render.bind(g); g.render = (...a) => { if (n++ % 8 === 0) r(...a); }; });
  const DT = { width: 844, height: 390 }, PC = { width: 1280, height: 720 };
  const M = await mo('Lương', 'u_chu', DT), V = await mo('Phi', 'u_phi', DT), K = await mo('Tuấn', 'u_tuan', PC), m = M.page, v = V.page, k = K.page;
  /* chủ phòng: một người, ba máy do chủ phòng tự thêm */
  await m.goto('/games/rung-tranh-ba/#go-create'); await m.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); await dep(m); const ma = await m.evaluate(() => __game.NET.code);
  await m.evaluate(() => document.querySelector('#lroom [data-wr="pick"][data-v="cat"]').click()); for (let i = 0; i < 3; i++) { await m.waitForTimeout(400); await m.evaluate(() => document.querySelector('#lroom [data-wr="add"]').click()); }
  await m.waitForFunction(() => { const b = document.querySelector('#l-start'); if (b && !b.disabled) { b.click(); return true; } return false; }, null, { timeout: 30000, polling: 300 });
  await m.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }); await thua(m);
  const NHIN = () => { const S = __game.S, N = __game.NET; return { fac: N.fac, f: S.turn, ph: S.phase, r: S.round, het: !!S.over, yen: !!S.tung && !S.lock && !S.busy && !S.pend && !S.pick, ai: ['cat', 'bird', 'wood', 'vag'].filter(f => S.ai[f]).join(), ap: N.applied, vb: [...document.querySelectorAll('#dock .vb')].filter(b => b.offsetWidth).length, nx: (b => !!b && b.offsetWidth > 0 && !b.disabled)(document.querySelector('#dock .nx')), ghe: [...document.querySelectorAll('#theCho button')].map(b => b.dataset.ghe || 'thoi'), tay: [...document.querySelectorAll('#hand .cd')].filter(c => c.offsetWidth).length }; };
  /* toàn bộ thế cờ, để so các máy với nhau */
  const THE = () => { const S = __game.S, o = { t: S.turn, p: S.phase, r: S.round, n: __game.NET.applied, vp: S.vp, hand: S.hand, deck: S.deck, disc: S.disc, cl: S.cl.map(c => [c.w, c.slots, c.sym]), wd: S.wd, dec: S.decree, sup: S.supp, vag: [S.vag.at, S.vag.fo, S.vag.items], ai: S.ai }; return JSON.stringify(o); };
  const BAM = () => { const h = b => b && b.offsetWidth > 0 && !b.disabled, A = [...document.querySelectorAll('#askBox.on:not(.an) [data-ask]')].filter(h), x = A.find(b => /Xong|Đặt giúp|Làm mới \d/.test(b.textContent)) || A[0], nx = document.querySelector('#dock .nx'), bd = document.querySelector('#askBox.on.bd:not(.an) [data-ask]'); if (x) return x.click(); if (bd) return bd.click(); /* cuối lượt quá 5 lá thì chọn lá để bỏ */ const la = [...document.querySelectorAll('#hand.pk .cd.on')].find(h); if (la) return la.click(); if (h(nx)) nx.click(); };
  const toi = async (P, dk, ms, ten) => { let a; for (const het = Date.now() + ms; Date.now() < het;) { a = []; for (const p of P) a.push(await p.evaluate(NHIN)); if (dk(...a)) return a; for (const p of P) await p.evaluate(BAM); await m.waitForTimeout(450); } throw Error('quá giờ: ' + ten + ' ' + JSON.stringify(a)); };
  const khop = async (P, ten) => { let L; for (let i = 0; i < 80; i++) { L = []; for (const p of P) L.push(await p.evaluate(THE)); if (L.every(x => x === L[0])) return; await m.waitForTimeout(300); } for (const x of L) expect(JSON.parse(x), ten).toEqual(JSON.parse(L[0])); };
  const anh = (p, n) => p.screenshot({ path: `.out/visual/rtb-the-cho-${n}.png` });
  /* tới ban ngày của chủ phòng, ván đứng yên chờ người */
  await toi([m], a => a.yen && a.f === 'cat' && a.ph === 'day' && a.nx, 240_000, 'ban ngày của Mèo');
  const rao = () => JSON.parse([...broker.ret.values()].find(x => x.t.includes('v3hub/rooms/rtb3d-' + ma))?.m || '{}'); expect([rao().open, rao().w, rao().n], 'sảnh chính hiện nút Xem cho phòng này').toEqual([false, 1, 1]);
  /* hai người vào lúc ván đang chơi: một bằng mã phòng, một bằng nút Xem ở sảnh */
  await v.goto('/games/rung-tranh-ba/#x'); await v.waitForSelector('#rcode', { timeout: 60000, state: 'attached' }); await dep(v); await v.waitForTimeout(1500); await v.evaluate(x => { document.querySelector('#rcode').value = x; document.querySelector('[data-m="n:jn"]').click(); }, ma);
  await k.goto('/games/rung-tranh-ba/#s-' + ma);
  for (const p of [v, k]) { await p.waitForFunction(() => window.__game && __game.NET.on && !__game.NET.vao && document.body.classList.contains('playing') && !document.getElementById('loading'), null, { timeout: 120000 }); await dep(p); await thua(p); }
  for (const p of [v, k]) { const a = await p.evaluate(NHIN); expect([a.fac, a.vb, a.nx, a.tay], 'người xem không có phe, không có nút của ai, không thấy bài của ai').toEqual([null, 0, false, 0]); expect(a.ghe.slice().sort(), 'thanh Thế chỗ có đủ ba phe của máy').toEqual(['bird', 'vag', 'wood']); }
  await khop([m, v, k], 'người mới vào dựng đúng ván'); await anh(v, 'xem-dien-thoai'); await anh(k, 'xem-may-tinh');
  /* thanh Thế chỗ không đè lên nút nào khác */
  for (const p of [v, k]) expect(await p.evaluate(() => { const r = e => e.getBoundingClientRect(), a = r(document.getElementById('theCho')); return [...document.querySelectorAll('#dock button,#top button,#thanh button,#lenh,#stock,#hint')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').filter(e => { const b = r(e); return b.width && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top; }).map(e => e.id || e.className); }), 'không đè').toEqual([]);
  /* cùng xin ghế Lãng khách: chỉ một người được, người kia còn hai phe để chọn */
  await Promise.all([v.click('#theCho [data-ghe="vag"]'), k.click('#theCho [data-ghe="vag"]')]);
  await expect.poll(async () => [(await v.evaluate(NHIN)).fac, (await k.evaluate(NHIN)).fac].filter(Boolean), { timeout: 40000 }).toEqual(['vag']); await khop([m, v, k], 'sau khi một người ngồi vào');
  const phiDuoc = (await v.evaluate(NHIN)).fac === 'vag', A = phiDuoc ? v : k, B = phiDuoc ? k : v;
  await expect.poll(async () => (await B.evaluate(NHIN)).ghe.slice().sort(), { timeout: 20000 }).toEqual(['bird', 'wood']); expect((await A.evaluate(NHIN)).ghe, 'ngồi vào rồi thì hết thanh Thế chỗ').toEqual([]);
  await B.click('#theCho [data-ghe="wood"]'); await expect.poll(async () => (await B.evaluate(NHIN)).fac, { timeout: 40000 }).toBe('wood'); await khop([m, v, k], 'sau khi hai người ngồi vào');
  for (const p of [m, v, k]) expect((await p.evaluate(NHIN)).ai, 'chỉ còn Chim là máy').toBe('bird'); expect([rao().n, rao().w]).toEqual([3, 1]);
  for (const p of [v, k]) await expect.poll(async () => (await p.evaluate(NHIN)).tay, { timeout: 15000, message: 'ngồi vào thì thấy bài của phe mình' }).toBeGreaterThan(0);
  await B.waitForTimeout(1500); await anh(v, 'da-ngoi-dien-thoai'); await anh(k, 'da-ngoi-may-tinh');
  /* chủ phòng đi tiếp: tới lượt phe nào thì đúng người cầm phe đó có nút, người khác không */
  const da = new Set();
  await toi([m, v, k], (a, b, c) => { const L = [a, b, c]; if (L.every(x => x.yen && x.f === a.f && x.ph === 'day') && a.f !== 'cat' && a.f !== 'bird') { const t = L.find(x => x.fac === a.f); if (t.vb > 0 || t.nx) { expect(L.filter(x => x.fac !== a.f).map(x => [x.vb, x.nx]), 'lượt ' + a.f + ': người khác không có nút').toEqual([[0, false], [0, false]]); da.add(a.f); } } return da.size === 2 && a.yen; }, 420_000, 'cả hai người mới đều có lượt của mình');
  expect([...da].sort()).toEqual(['vag', 'wood']);
  /* tải lại trang: người mới ngồi và cả chủ phòng đều về đúng ghế, ván vẫn khớp */
  await toi([m, v, k], (a, b, c) => [a, b, c].every(x => x.yen && x.f === a.f && x.ph === 'day' && x.ap === a.ap) && a.f !== 'bird', 240_000, 'lúc yên để tải lại');
  for (const [p, f] of [[A, 'vag'], [m, 'cat']]) { /* trang đóng thì máy chủ báo người đó đã rời, như mạng thật */ broker.drop(p); await p.reload(); await p.waitForFunction(() => window.__game && __game.NET.on && !__game.NET.vao && !document.getElementById('loading'), null, { timeout: 150000 }); await dep(p); await thua(p); const a = await p.evaluate(NHIN); expect([a.fac, a.ai], 'về đúng ghế ' + f).toEqual([f, 'bird']); await khop([m, v, k], 'sau khi ' + f + ' tải lại trang'); }
  /* chơi tiếp thêm một vòng, vẫn khớp */
  const r0 = (await m.evaluate(NHIN)).r; await toi([m, v, k], (a, b, c) => [a, b, c].every(x => x.yen && x.f === a.f && x.ph === a.ph && x.ap === a.ap && (x.r > r0 || x.het)), 420_000, 'thêm một vòng'); await khop([m, v, k], 'sau thêm một vòng');
  expect(M.loi).toEqual([]); expect(V.loi).toEqual([]); expect(K.loi).toEqual([]); for (const x of [M, V, K]) await x.ctx.close();
});
