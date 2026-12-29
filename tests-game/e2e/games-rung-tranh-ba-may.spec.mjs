/* RỪNG TRANH BÁ, máy tự chơi (chủ web báo 29/12/2026 19:37): Lãng khách máy đứng đơ ngay lượt đầu rồi cả ván đứng theo, vì lúc nó trượt ra khỏi rừng thì cảnh báo lượt còn đang diễn.
   Cho máy cầm đủ bốn phe chơi 5 vòng với giờ giả: không lỗi, phe nào cũng có lượt ở mọi vòng, Lãng khách ra khỏi rừng và có đi lại. */
import { test, expect, prep, watch, startGame, Broker } from '../lib/fixtures.mjs';
const VONG = +process.env.VONG || 5, HAT = (process.env.HAT || '3,8').split(',').map(Number);
for (const hat of HAT) for (const dau of ['vag', 'cat'])
  test(`rung-tranh-ba – bốn máy chơi ${VONG} vòng, ${dau === 'vag' ? 'Lãng khách' : 'Mèo'} đi trước, hạt ${hat}: không ai đứng đơ`, async ({ browser }, info) => {
    test.setTimeout(VONG > 10 ? 2400_000 : 900_000); const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await ctx.addInitScript(h => { window.__seed = h; }, hat * 7919); /* hạt của ván: xáo bài, xúc xắc, máy chọn */ await prep(ctx, { broker: new Broker(), ls: { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_bird: '1', rtb_tip_wood: '1', rtb_tip_vag: '1' } }); const p = await ctx.newPage(), loi = watch(p); await p.clock.install();
    await startGame(p, 'rung-tranh-ba', 'max'); await p.waitForFunction(() => document.querySelector('#askBox.on [data-ask]'), null, { timeout: 60000, polling: 100 });
    await p.evaluate(() => { __game.renderer.render = () => {}; }); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 500));
    /* Mèo là người: đặt nhà xong thì giao nốt cho máy, giữ nguyên phần bày quân thật; rồi xếp phe cần thử đi đầu */
    for (let i = 0; i < 60 && !await p.evaluate(() => !!__game.S.tung); i++) { await p.evaluate(() => { const L = [...document.querySelectorAll('#askBox.on [data-ask]')], x = L.find(b => /Xong|Đặt giúp/.test(b.textContent)); if (L.length) (x || L[0]).click(); }); await p.clock.runFor(500); }
    await p.evaluate(f => { const S = __game.S; S.ai.cat = true; S.order = [f, ...S.order.filter(x => x !== f)]; S.turn = f; }, dau);
    const luot = {}, cho = []; let im = 0, cu = ''; for (let i = 0; i < 2600; i++) { await p.clock.runFor(1000); const t = await p.evaluate(() => { const S = __game.S; return { r: S.round, f: S.turn, ph: S.phase, at: S.vag.at, fo: S.vag.fo, stay: S.vag.stay, over: S.over, vp: S.vp, k: [S.turn, S.phase, S.round, S.lui, S.logs && S.logs.length, JSON.stringify(S.vp), JSON.stringify(S.cl.map(c => [c.w, c.sym])), S.vag.at, S.vag.items.map(i => i.st).join('')].join() }; });
      (luot[t.r] ||= new Set()).add(t.f); if (cho.at(-1) !== t.at) cho.push(t.at); im = t.k === cu ? im + 1 : 0; cu = t.k; if (t.over || t.r > VONG || im > 60) { console.log('KQ may', hat, dau, 'vong', t.r, 'im', im, 'cho', cho.join(' '), JSON.stringify(t.vp), 'LOI', JSON.stringify(loi)); break; } }
    expect(loi).toEqual([]); expect(im, 'cả ván đứng yên quá 60 giây').toBeLessThan(60); for (const r in luot) if (+r <= VONG && luot[+r + 1]) expect([...luot[r]].sort(), 'vòng ' + r).toEqual(['bird', 'cat', 'vag', 'wood']); expect(cho.filter(x => x >= 0).length, 'Lãng khách phải đi lại').toBeGreaterThan(2); await ctx.close();
  });
