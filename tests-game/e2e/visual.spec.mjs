/* SO ẢNH TRƯỚC – SAU: chụp cùng một ván (cùng hạt ngẫu nhiên, cùng giờ) ở bản ĐANG CHẠY và bản SẮP LÊN, trên cùng một máy,
   nên không bị lệch do phông chữ hay trình duyệt. Khác quá mức cho phép mà không khai trong visual-ok.json là trượt.
   Bản đang chạy nằm ở tests-game/.out/live (tests-game/run.mjs tự lấy từ nhánh main). Ảnh ở tests-game/.out/visual. */
import fs from 'node:fs'; import { PNG } from 'pngjs'; import pixelmatch from 'pixelmatch';
import { test, expect, gameIds, prep, startGame, settle, dismiss, pass, tick, REAL, D3, Broker } from '../lib/fixtures.mjs';
import { ROOT, read } from '../lib/games.mjs';
const OUT = ROOT + '/tests-game/.out/visual', LIVE = ROOT + '/tests-game/.out/live', LIM = 0.03;
const ok = JSON.parse(read('tests-game/visual-ok.json')), V = +read('sw.js').match(/const V = (\d+)/)[1], allowed = ok.V === V ? ok.man : {};
const only = process.env.GAMES ? process.env.GAMES.split(',') : gameIds();
test.skip(!fs.existsSync(LIVE + '/index.html'), 'chưa có bản đang chạy để so (chạy qua tests-game/run.mjs)');
for (const id of ['trang-chu', ...only.filter(i => !D3.has(i))]) test(`${id}: trước và sau`, async ({ browser }, info) => {
  test.setTimeout(300_000); fs.mkdirSync(OUT, { recursive: true }); const P = +(process.env.PORT || 8791), res = []; const moi = id !== 'trang-chu' && !fs.existsSync(`${LIVE}/games/${id}`);
  for (const [w, h, mob] of [[1366, 650, false], [390, 844, true]]) {
    const shot = async (port, tag) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + port, reducedMotion: 'reduce' });
      await prep(ctx, { broker: new Broker(), seed: 7 }); const page = await ctx.newPage(); if (!REAL.has(id)) await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
      if (id === 'trang-chu') { await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); } else { await startGame(page, id, 'max', { freeze: !REAL.has(id) }); await settle(page, 0); await page.evaluate(() => { const o = window.PBG && PBG.onState; if (o) PBG.onState = x => { if (x && x.S) window.__van = x.S; return o.call(PBG, x); }; }); }
      await pass(page, id, 6000); await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}video{visibility:hidden!important}' }); await page.waitForTimeout(500);
      /* Đường Ray canh giữa lại bản đồ 80ms sau khi khung đổi cao. Đồng hồ của bài thử đang đứng nên việc đó lúc kịp lúc không: đo 27/12 cùng một bản có lúc cuộn 33, có lúc 75 (lệch 42px).
         Người chơi thật thì luôn chạy xong. Báo đổi cỡ rồi cho đồng hồ chạy nốt ở CẢ HAI bản để cùng tới chỗ đứng yên rồi mới chụp */
      if (id.startsWith('duong-ray')) for (let i = 0; i < 2; i++) { await page.evaluate(() => { dispatchEvent(new Event('resize')); }); await tick(page, 150); }
      const b = await page.screenshot({ scale: 'css', animations: 'disabled' }); fs.writeFileSync(`${OUT}/${id}-${w}x${h}-${tag}.png`, b); const van = await page.evaluate(() => { const S = window.__van; /* cả bài trên tay cũng phải giống; bỏ mốc giờ và mã ngẫu nhiên */ return S && S.seats ? JSON.stringify(S, (k, v) => /^(gid|id|pid|peer|uid)$/.test(k) || typeof v === 'number' && v > 1e12 ? undefined : v) : ''; }); await ctx.close(); return { png: PNG.sync.read(b), van }; };
    /* hiệu ứng bài bay cũng dùng số ngẫu nhiên, nên máy lúc nhanh lúc chậm là hai bên rẽ sang hai ván khác nhau (đo 25/12: Mèo Nổ, bản đang chạy so với CHÍNH NÓ cũng khác 18%).
       Khi đó chụp lại tới lúc hai bên cùng một thế ván rồi mới so. 7 lượt vẫn không trùng thì so cặp cuối như cũ: giao diện hay luật đổi thật vẫn bị bắt. */
    /* game CHƯA TỪNG CÓ ở bản đang chạy thì không có ảnh cũ để so (Phi đồng ý 26/12/2026). Vẫn mở và chơi thử ở bản mới: hỏng là trượt. Game đã có trên web luôn phải so. */
    if (moi) { await shot(P, 'sau'); info.annotations.push({ type: 'game mới, chưa có ảnh cũ để so', description: `${w}x${h}` }); continue; }
    const T = [], N = []; let a, b; for (let k = 0; k < 7; k++) { T.push(await shot(P + 1, 'truoc')); N.push(await shot(P, 'sau')); const n = N.find(n => T.some(t => t.van === n.van)); b = (n || N.at(-1)).png; a = (n ? T.find(t => t.van === n.van) : T.at(-1)).png; if (n) { if (k) info.annotations.push({ type: 'chụp lại', description: `${w}x${h}: ${k} lần` }); break; } if (k === 6) info.annotations.push({ type: 'không trùng thế ván', description: `${w}x${h}` }); }
    fs.writeFileSync(`${OUT}/${id}-${w}x${h}-truoc.png`, PNG.sync.write(a)); fs.writeFileSync(`${OUT}/${id}-${w}x${h}-sau.png`, PNG.sync.write(b)); const d = new PNG({ width: a.width, height: a.height });
    const n = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.2 }) / (a.width * a.height); if (n > LIM) fs.writeFileSync(`${OUT}/${id}-${w}x${h}-khac.png`, PNG.sync.write(d)); res.push([`${w}x${h}`, +(n * 100).toFixed(2)]);
  }
  fs.writeFileSync(`${OUT}/${id}.json`, JSON.stringify(res)); const bad = res.filter(r => r[1] > LIM * 100);
  if (allowed[id]) { info.annotations.push({ type: 'đổi có chủ ý', description: allowed[id] }); return; }
  expect(bad, `giao diện khác bản đang chạy hơn ${LIM * 100}% (nếu đổi có chủ ý: khai vào tests-game/visual-ok.json)`).toEqual([]);
});
