/* 30/12/2026 — Băng Cướp: chip và bài úp của ghế phía trên đè lên lá chung giữa bàn (Phi gửi ảnh, 4 người, cửa sổ máy tính). */
import { test, expect, prep, startGame, settle, Broker } from '../lib/fixtures.mjs';
const CO = [[1127, 640, false], [1280, 500, false], [1280, 560, false], [1366, 600, false], [1366, 650, false], [1366, 700, false], [1366, 768, false], [1536, 730, false], [1920, 1080, false], [390, 844, true], [360, 640, true], [844, 390, true], [667, 375, true]];
for (const [w, h, m] of CO) test(`the-gang: chip và bài của mọi ghế không đè lên lá chung (${w}x${h})`, async ({ browser }) => {
  test.setTimeout(180_000); const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + (process.env.PORT || 8791) });
  const loi = [];
  for (const may of [2, 3, 4, 5]) {
    const page = await ctx.newPage(); if (may === 2) await prep(ctx, { broker: new Broker(), seed: 7 }); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
    await startGame(page, 'the-gang', may, { freeze: true }); await settle(page, 0);
    for (const vong of [1, 3]) {
      /* dựng vòng đang chơi: mọi người đã có đủ chip của các vòng trước */
      await page.evaluate(r => { const S = window.__S, n = S.n; S.round = r; S.phase = 'play'; S.res = null; for (let q = 0; q <= r; q++) S.pick[q] = Array.from({ length: n }, (_, i) => (i + q) % n + 1); S.ready = S.ready.map((_, i) => i !== Table.API.me()); TGUI.render(S, Table.API.me(), Table.API); window.dispatchEvent(new Event('resize')); }, vong);
      await page.clock.runFor(1200); await page.waitForTimeout(120);
      if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/${w}x${h}-${may + 1}n-v${vong}.png` });
      loi.push(...await page.evaluate(ten => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComedStyle(e); }, getComedStyle = e => getComputedStyle(e).visibility !== 'hidden', out = [];
        const giua = [...document.querySelectorAll('.board>*')].filter(vis), nhan = [...document.querySelectorAll('.blab span')].filter(vis);
        const cua = s => [...s.querySelectorAll('.ov-plate,.tgcards>*,.hn,.hc')].filter(vis), ghe = [...document.querySelectorAll('.ov-seat')];
        const de = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.min(Math.min(p.right, q.right) - Math.max(p.left, q.left), Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)); };
        const nm = e => e.className.baseVal ?? e.className;
        ghe.forEach((s, i) => { for (const e of cua(s)) { for (const g of giua.concat(nhan)) if (de(e, g) > 1) out.push(`${ten}: ghế ${i} [${nm(e)}] đè [${nm(g) || g.textContent}] ${Math.round(de(e, g))}px`);
          ghe.forEach((t, j) => { if (j > i) for (const f of cua(t)) if (de(e, f) > 1) out.push(`${ten}: ghế ${i} [${nm(e)}] đè ghế ${j} [${nm(f)}] ${Math.round(de(e, f))}px`); }); } });
        return out; }, `${may + 1} người, vòng ${vong + 1}`));
    }
    await page.close();
  }
  await ctx.close(); expect([...new Set(loi)]).toEqual([]);
});
