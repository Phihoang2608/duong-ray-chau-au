/* 02/01/2027 — lá bài nhỏ ở ghế người khác bị méo: góc bo cố định 8px làm lá 22px thành viên thuốc, số và chất đè lên nhau, tay 4-5 lá tràn ra ngoài bàn (Phi gửi ảnh Xì Dách, điện thoại dọc). */
import { test, expect, prep, startGame, settle, Broker } from '../lib/fixtures.mjs';
const CO = [[387, 777, true], [360, 640, true], [390, 844, true], [844, 390, true], [1280, 560, false], [1366, 768, false]];
for (const [w, h, m] of CO) test(`xi-dach: lá bài nhỏ không méo, không tràn bàn (${w}x${h})`, async ({ browser }) => {
  test.setTimeout(120_000); const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + (process.env.PORT || 8791) });
  await prep(ctx, { broker: new Broker(), seed: 7 }); const loi = [];
  for (const may of [3, 5]) {
    const page = await ctx.newPage(); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
    await startGame(page, 'xi-dach', may, { freeze: true }); await settle(page, 0);
    await page.evaluate(() => { const S = window.__S, n = S.seats.length, c = (r, s) => r * 4 + s, H = [[c(5, 2), c(12, 0)], [c(3, 0), c(2, 3), c(4, 3), c(11, 0)], [c(10, 3), c(4, 0)], [c(0, 1), c(1, 2), c(0, 3), c(8, 2), c(1, 0)], [c(8, 3), c(9, 1), c(6, 0)], [c(12, 2), c(7, 1)]];
      S.hands = S.seats.map((_, i) => H[i]); S.bet = S.seats.map((_, i) => i % 2 ? 2000 : 10); S.dealer = [c(12, 3), c(3, 1), c(0, 1)]; S.reveal = true; S.phase = 'result'; S.turn = -1; S.res = S.seats.map((_, i) => ({ d: i % 2 ? -2000 : 10, m: 1 }));
      XDUI.render(S, Table.API.me(), Table.API); window.dispatchEvent(new Event('resize')); });
    await page.clock.runFor(1500); await page.waitForTimeout(900);
    if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/${w}x${h}-${may + 1}n.png` });
    loi.push(...await page.evaluate(ten => { const out = [], W = innerWidth, ban = document.querySelector('.ov-tbl').getBoundingClientRect();
      const chu = e => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; }, hien = e => getComputedStyle(e).display !== 'none';
      document.querySelectorAll('.seatbox .pc').forEach(p => { const r = p.getBoundingClientRect(), t = p.querySelector('.tl'), b = p.querySelector('.br'), m = p.querySelector('.mid'), so = p.dataset.c;
        if (parseFloat(getComputedStyle(p).borderTopLeftRadius) / p.offsetWidth > .2) out.push(ten + ': lá ' + so + ' bo góc quá tròn');
        if (r.height / r.width < 1.35 || r.height / r.width > 1.5) out.push(ten + ': lá ' + so + ' sai tỉ lệ');
        if (r.left < Math.max(0, ban.left) - 1 || r.right > Math.min(W, ban.right) + 1) out.push(ten + ': lá ' + so + ' tràn ngoài bàn');
        for (const q of chu(t)) if (q.left < r.left - 1 || q.right > r.right + 1 || q.bottom > r.bottom + 1) out.push(ten + ': chữ lòi khỏi lá ' + so);
        if (hien(m) && hien(b)) { const x = t.getBoundingClientRect(), y = b.getBoundingClientRect(); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 0 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 0) out.push(ten + ': hai góc lá ' + so + ' đè nhau'); }
        if (r.width < 28 && hien(m)) out.push(ten + ': lá nhỏ ' + so + ' còn hình giữa đè lên số'); });
      return out; }, `${may + 1} người`)); await page.close();
  }
  await ctx.close(); expect([...new Set(loi)]).toEqual([]);
});
