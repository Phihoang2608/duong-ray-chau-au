/* RỪNG TRANH BÁ chơi mạng (chủ web báo 30/12/2026 12:46): người cầm Lãng khách thấy nút của phe khác.
   Rời phòng giữa ván rồi bấm "Tiếp tục ván" thì máy mất phòng, tưởng cả bốn phe do mình cầm nên bày nút của phe đang đi.
   Phải: vào lại đúng phòng, vẫn cầm Lãng khách, không có nút nào của Mèo; khung tình hình của Mèo không có viền xanh như nút. */
import { test, expect, prep, watch, Broker } from '../lib/fixtures.mjs';
test('rung-tranh-ba – rời phòng rồi Tiếp tục ván: về đúng chỗ cũ, không thấy nút của phe khác', async ({ browser }, info) => {
  test.setTimeout(420_000); const broker = new Broker(), ls = { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_vag: '1' };
  const mo = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { broker, name, uid, ls }); const page = await ctx.newPage(); return { ctx, page, loi: watch(page) }; };
  const dep = p => p.evaluate(() => document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }));
  const M = await mo('Lương', 'u_meo'), V = await mo('Phi', 'u_lang'), m = M.page, v = V.page;
  await m.goto('/games/rung-tranh-ba/#go-create'); await m.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); await dep(m); const ma = await m.evaluate(() => __game.NET.code);
  await v.goto('/games/rung-tranh-ba/#x'); await v.waitForSelector('#rcode', { timeout: 60000, state: 'attached' }); await dep(v); await v.waitForTimeout(1500); await v.evaluate(x => { document.querySelector('#rcode').value = x; document.querySelector('[data-m="n:jn"]').click(); }, ma); await v.waitForFunction(() => __game.NET.room, null, { timeout: 60000 });
  await m.evaluate(() => __game.NET.room.presence({ fac: 'cat', ft: Date.now() })); await v.evaluate(() => __game.NET.room.presence({ fac: 'vag', ft: Date.now() })); await m.waitForTimeout(2000);
  await m.waitForFunction(() => { const b = document.querySelector('#l-start, [data-m="n:start"]'); if (b && !b.disabled) { b.click(); return true; } return false; }, null, { timeout: 30000, polling: 300 });
  /* máy thử vẽ bằng phần mềm nên chậm: vẽ thưa đi cho ván chạy kịp giờ, không đụng tới luật hay nút */
  const thua = p => p.evaluate(() => { let n = 0; const g = __game.renderer, r = g.render.bind(g); g.render = (...a) => { if (n++ % 8 === 0) r(...a); }; });
  for (const p of [m, v]) { await p.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }); await thua(p); }
  const NHIN = () => { const S = __game.S; return { on: __game.NET.on, fac: __game.NET.fac, f: S.turn, ph: S.phase, yen: !!S.tung && !S.lock && !S.busy && !S.pend && !S.pick, vb: [...document.querySelectorAll('#dock .vb')].filter(b => b.offsetWidth).map(b => b.textContent.trim()), nx: (b => b ? { mo: b.offsetWidth > 0 && !b.disabled, chu: b.textContent.trim() } : { mo: false, chu: '' })(document.querySelector('#dock .nx')), vien: document.querySelectorAll('#lenh .gg.du').length }; };
  const BAM = () => { const h = b => b && b.offsetWidth > 0 && !b.disabled, A = [...document.querySelectorAll('#askBox.on:not(.an) [data-ask]')].filter(h), x = A.find(b => /Xong|Đặt giúp/.test(b.textContent)) || A[0], nx = document.querySelector('#dock .nx'); if (x) return x.click(); if (h(nx)) nx.click(); };
  /* đi tới ban ngày của Mèo, trên máy Mèo nút lớn đang sáng */
  let a = await m.evaluate(NHIN); for (const het = Date.now() + 180_000; Date.now() < het && !(a.yen && a.f === 'cat' && a.ph === 'day' && a.nx.mo);) { await m.evaluate(BAM); await v.evaluate(BAM); await m.waitForTimeout(400); a = await m.evaluate(NHIN); }
  expect([a.f, a.ph, a.nx.mo], 'máy Mèo phải đang có nút của Mèo').toEqual(['cat', 'day', true]);
  await v.waitForFunction(() => __game.S.turn === 'cat' && __game.S.phase === 'day', null, { timeout: 60000 }); const truoc = await v.evaluate(NHIN); expect(truoc.vb).toEqual([]); expect(truoc.nx).toEqual({ mo: false, chu: 'Chờ lượt' }); expect(truoc.vien, 'khung tình hình của Mèo trên máy Lãng khách không có viền xanh').toBe(0);
  await v.evaluate(() => document.getElementById('tMenu').click()); await v.evaluate(() => document.querySelector('#rtbRoi [data-r="1"]').click()); await v.waitForSelector('[data-m="resume"]', { timeout: 20000 });
  await v.evaluate(() => { window.__trangCu = 1; document.querySelector('[data-m="resume"]').click(); }); await v.waitForFunction(() => !window.__trangCu && window.__game && __game.NET.on && __game.NET.fac && document.body.classList.contains('playing') && !document.getElementById('loading'), null, { timeout: 90000 });
  await v.evaluate(() => __game.refresh()); await v.waitForTimeout(800); const sau = await v.evaluate(NHIN); expect([sau.on, sau.fac, sau.f], 'vào lại đúng phòng, đúng phe').toEqual([true, 'vag', 'cat']); expect(sau.vb, 'không có nút của Mèo').toEqual([]); expect(sau.nx, 'nút lớn khóa, ghi Chờ lượt').toEqual({ mo: false, chu: 'Chờ lượt' }); expect(sau.vien).toBe(0);
  expect(M.loi).toEqual([]); expect(V.loi).toEqual([]); await M.ctx.close(); await V.ctx.close();
});
