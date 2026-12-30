/* RỪNG TRANH BÁ chơi mạng (chủ web báo 29/12/2026 20:53): cầm Chim mà tới lượt Mèo lại thấy cả hàng nút của Mèo, bấm được.
   Hai người thật, một Mèo một Chim: đang lượt người này thì máy người kia không có nút nào, nút lớn khóa và ghi "Chờ lượt". */
import { test, expect, prep, watch, Broker } from '../lib/fixtures.mjs';
test('rung-tranh-ba – lượt của người khác thì không thấy, không bấm được nút của họ', async ({ browser }, info) => {
  test.setTimeout(400_000); const broker = new Broker(), ls = { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_bird: '1', rtb_tip_wood: '1', rtb_tip_vag: '1' };
  const mo = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { broker, name, uid, ls }); const page = await ctx.newPage(); return { ctx, page, loi: watch(page) }; };
  const dep = p => p.evaluate(() => document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }));
  const M = await mo('Lương', 'u_meo'), C = await mo('Phi', 'u_chim'), m = M.page, c = C.page;
  await m.goto('/games/rung-tranh-ba/#go-create'); await m.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); await dep(m); const ma = await m.evaluate(() => __game.NET.code);
  await c.goto('/games/rung-tranh-ba/#x'); await c.waitForSelector('#rcode', { timeout: 60000, state: 'attached' }); await dep(c); await c.waitForTimeout(1500); await c.evaluate(x => { document.querySelector('#rcode').value = x; document.querySelector('[data-m="n:jn"]').click(); }, ma); await c.waitForFunction(() => __game.NET.room, null, { timeout: 60000 });
  await m.evaluate(() => __game.NET.room.presence({ fac: 'cat', ft: Date.now() })); await c.evaluate(() => __game.NET.room.presence({ fac: 'bird', ft: Date.now() })); await m.waitForTimeout(2000);
  await m.waitForFunction(() => { const b = document.querySelector('#l-start, [data-m="n:start"]'); if (b && !b.disabled) { b.click(); return true; } return false; }, null, { timeout: 30000, polling: 300 });
  for (const p of [m, c]) { await p.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }); await p.evaluate(() => { let n = 0; const g = __game.renderer, r = g.render.bind(g); g.render = (...a) => { if (n++ % 8 === 0) r(...a); }; }); }
  /* bày quân xong thì ai đi trước cũng được: soi máy của người kia trong lượt đó */
  const NHIN = () => { const S = __game.S; return { f: S.turn, ph: S.phase, che: !!S.cstep, yen: !!S.tung && !S.lock && !S.busy && !S.pend && !S.pick, vb: [...document.querySelectorAll('#dock .vb')].filter(b => b.offsetWidth).map(b => b.textContent.trim()), nx: (b => b ? { khoa: b.disabled, chu: b.textContent.trim() } : null)(document.querySelector('#dock .nx')) }; };
  const BAM = () => { const h = b => b && b.offsetWidth > 0 && !b.disabled, A = [...document.querySelectorAll('#askBox.on:not(.an) [data-ask]')].filter(h), x = A.find(b => /Xong|Đặt giúp/.test(b.textContent)) || A[0], nx = document.querySelector('#dock .nx'); if (x) return x.click(); if (h(nx)) nx.click(); };
  let a, b, dem = 0, thay = ''; for (const het = Date.now() + 300_000; Date.now() < het;) { [a, b] = [await m.evaluate(NHIN), await c.evaluate(NHIN)];
    if (a.yen && b.yen && a.f === b.f && a.ph === b.ph) { await m.waitForTimeout(400); const k = await (a.f === 'cat' ? c : m).evaluate(NHIN);
      if (k.f === a.f) { dem++; expect(k.vb, `lượt ${a.f}: máy kia không được có nút`).toEqual([]); if (k.nx) { expect(k.nx.khoa, `lượt ${a.f}: nút lớn máy kia phải khóa`).toBe(true); expect(k.nx.chu).toContain('Chờ lượt'); } if (a.f === 'cat' ? a.ph === 'day' && !a.che && a.vb.length > 1 : dem > 1) { thay = a.f; break; } } }
    await m.evaluate(BAM); await c.evaluate(BAM); await m.waitForTimeout(500); }
  console.log('KQ luot khac', thay, dem); expect(thay, 'phải soi được một lượt của người khác').not.toBe('');
  expect(M.loi).toEqual([]); expect(C.loi).toEqual([]); await M.ctx.close(); await C.ctx.close();
});
