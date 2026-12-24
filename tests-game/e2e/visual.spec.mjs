/* SO ẢNH TRƯỚC – SAU: chụp cùng một ván (cùng hạt ngẫu nhiên, cùng giờ) ở bản ĐANG CHẠY và bản SẮP LÊN, trên cùng một máy,
   nên không bị lệch do phông chữ hay trình duyệt. Khác quá mức cho phép mà không khai trong visual-ok.json là trượt.
   Bản đang chạy nằm ở tests-game/.out/live (tests-game/run.mjs tự lấy từ nhánh main). Ảnh ở tests-game/.out/visual. */
import fs from 'node:fs'; import { PNG } from 'pngjs'; import pixelmatch from 'pixelmatch';
import { test, expect, gameIds, prep, startGame, settle, dismiss, pass, REAL, D3, Broker } from '../lib/fixtures.mjs';
import { ROOT, read } from '../lib/games.mjs';
const OUT = ROOT + '/tests-game/.out/visual', LIVE = ROOT + '/tests-game/.out/live', LIM = 0.03;
const ok = JSON.parse(read('tests-game/visual-ok.json')), V = +read('sw.js').match(/const V = (\d+)/)[1], allowed = ok.V === V ? ok.man : {};
const only = process.env.GAMES ? process.env.GAMES.split(',') : gameIds();
test.skip(!fs.existsSync(LIVE + '/index.html'), 'chưa có bản đang chạy để so (chạy qua tests-game/run.mjs)');
for (const id of ['trang-chu', ...only.filter(i => !D3.has(i))]) test(`${id}: trước và sau`, async ({ browser }, info) => {
  test.slow(); fs.mkdirSync(OUT, { recursive: true }); const P = +(process.env.PORT || 8791), res = [];
  for (const [w, h, mob] of [[1366, 650, false], [390, 844, true]]) {
    const shot = async (port, tag) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + port, reducedMotion: 'reduce' });
      await prep(ctx, { broker: new Broker(), seed: 7 }); const page = await ctx.newPage(); if (!REAL.has(id)) await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
      if (id === 'trang-chu') { await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); } else { await startGame(page, id, 'max', { freeze: !REAL.has(id) }); await settle(page, 0); }
      await pass(page, id, 6000); await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}video{visibility:hidden!important}' }); await page.waitForTimeout(500);
      const b = await page.screenshot({ scale: 'css', animations: 'disabled' }); fs.writeFileSync(`${OUT}/${id}-${w}x${h}-${tag}.png`, b); await ctx.close(); return PNG.sync.read(b); };
    const a = await shot(P + 1, 'truoc'), b = await shot(P, 'sau'), d = new PNG({ width: a.width, height: a.height });
    const n = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.2 }) / (a.width * a.height); if (n > LIM) fs.writeFileSync(`${OUT}/${id}-${w}x${h}-khac.png`, PNG.sync.write(d)); res.push([`${w}x${h}`, +(n * 100).toFixed(2)]);
  }
  fs.writeFileSync(`${OUT}/${id}.json`, JSON.stringify(res)); const bad = res.filter(r => r[1] > LIM * 100);
  if (allowed[id]) { info.annotations.push({ type: 'đổi có chủ ý', description: allowed[id] }); return; }
  expect(bad, `giao diện khác bản đang chạy hơn ${LIM * 100}% (nếu đổi có chủ ý: khai vào tests-game/visual-ok.json)`).toEqual([]);
});
