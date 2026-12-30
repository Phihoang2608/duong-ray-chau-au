/* 30/12/2026 — Vịnh Gom Sò điện thoại dọc: hàng nút (Đôi Cua, Kết thúc lượt) đè lên ô tên ở đáy bàn tròn 5px. */
import { test, expect, prep, startGame, settle, watch, Broker } from '../lib/fixtures.mjs';
test('Vịnh Gom Sò điện thoại dọc: hàng nút không đè ô tên', async ({ browser }, info) => {
  test.slow(); const sai = [];
  for (const [w, h] of [[360, 640], [360, 723], [384, 853], [390, 844], [412, 839], [412, 915]]) { const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block', baseURL: info.project.use.baseURL }); await prep(ctx, { broker: new Broker(), seed: 5, name: 'Datey Babey Nguy' });
    const page = await ctx.newPage(), loi = watch(page); await startGame(page, 'bien-muoi', 1); await settle(page, 600);
    const r = await page.evaluate(() => { const S = JSON.parse(JSON.stringify(window.__S)), me = Table.API.me(); S.phase = 'play'; S.turn = me; S.step = 'play'; const el = BMUI.render(S, me, Table.API); return new Promise(ok => setTimeout(() => { const R = q => [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()).filter(r => r.width > 4), a = R('.bmacts .tbtn,.bmacts .bmstat'), b = R('.bm-oval .ov-plate'), o = []; if (!a.length) o.push('không thấy nút');
      a.forEach(x => b.forEach(y => { if (x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom - 2 && y.top < x.bottom - 2) o.push('đè ' + Math.round(y.bottom - x.top) + 'px'); })); a.forEach(x => { if (x.bottom > innerHeight) o.push('nút ngoài màn hình ' + Math.round(x.bottom - innerHeight)); }); ok(o); }, 500)); }); if (r.length) sai.push(`${w}×${h}: ${r.join(', ')}`); expect(loi).toEqual([]); await ctx.close(); }
  expect(sai).toEqual([]); });
