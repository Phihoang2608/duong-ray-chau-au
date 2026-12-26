/* 26/12/2026: Băng Cướp, lật bài xong phải cuộn xuống mới thấy nút "Phi vụ tiếp theo".
   Hết phi vụ (và hết ván), ở mọi cỡ màn hình, nút đi tiếp phải nằm trọn trong màn hình mà không cần cuộn, không đè và không bị che. */
import { test, expect, settle, scanStable, tick, prep, startGame, Broker, PC, LONG } from '../lib/fixtures.mjs';
const SHOT = process.env.SHOTS;
for (const [dev, sizes, opt] of [['may-tinh', PC, {}], ['dien-thoai', [[360, 640], [375, 553], [390, 664], [390, 844], [844, 390], [667, 375]], { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]])
  test(`${dev}: lật bài xong thấy ngay nút đi tiếp`, async ({ browser }, info) => {
    test.slow(); const found = {}; const ctx = await browser.newContext({ ...opt, viewport: { width: sizes[0][0], height: sizes[0][1] }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await prep(ctx, { name: LONG, broker: new Broker(), seed: 20261225 }); const page = await ctx.newPage(); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
    await startGame(page, 'the-gang', 'max', { freeze: true }); await settle(page, 300); for (let i = 0; i < 30; i++) await tick(page, 1000); /* máy chọn chip xong hết, ván thật không vẽ đè lên cảnh thử nữa */
    /* ván thật của game: chia bài, chốt chip đỏ đúng hoặc ngược thứ tự rồi gọi chính hàm lật bài của game */
    const ve = (het, sai) => page.evaluate(([het, sai]) => { const api = Table.API, n = 6, seats = [...Array(n).keys()].map(i => ({ name: i ? 'Người chơi tên dài ' + i : 'Nguyễn Hoàng Dương Phi', bot: i > 0, lvl: 1, color: '#2b8' }));
      let S, v; for (let k = 0; k < 200; k++) { S = TG.newGame(seats, Date.now()); v = S.hands.map(h => TG.val(h, S.board)); if (new Set(v).size === n) break; } /* sáu bài khác nhau hẳn để dựng được cả đúng lẫn sai */
      S.gid = 'thu' + Math.random(); S.round = 3; S.pre = null; const o = v.map((_, i) => i).sort((x, y) => v[x] - v[y]); if (sai) o.reverse(); const pk = []; o.forEach((i, k) => { pk[i] = k + 1; }); S.pick = S.pick.map(() => pk.slice());
      if (het) { if (sai) S.alarm = S.alarmMax - 1; else S.vault = TG.NEED - 1; } TG.resolve(S, Date.now()); if (S.phase !== (het ? 'over' : 'result') || S.res.pass === sai) throw Error('dựng ván sai: ' + S.phase + ' ' + S.res.pass); TGUI.render(S, 0, api); }, [het, sai]);
    for (const [w, h] of sizes) { await page.setViewportSize({ width: w, height: h }); await tick(page, 300);
      for (const [het, sai] of [[false, false], [false, true], [true, false], [true, true]]) { await ve(het, sai); await tick(page, 300); await page.waitForTimeout(250);
        const som = await page.evaluate(() => [...document.querySelectorAll('.ract')].filter(x => x.getClientRects().length && +getComputedStyle(x).opacity > .05).length); /* đang lật bài thì chưa hiện nút, kẻo lộ kết quả sớm */
        await page.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish(); }); scrollTo(0, 0); }); await tick(page, 300);
        const de = (await scanStable(page)).filter(x => /^de-bai/.test(x));
        const loi = await page.evaluate(() => { const bs = [...document.querySelectorAll('.ract button')].filter(x => x.getClientRects().length); if (bs.length !== 1) return ['có ' + bs.length + ' nút đi tiếp']; const b = bs[0]; if (+getComputedStyle(b.parentNode).opacity < .99) return ['nút chưa hiện']; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return [...(r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth ? [] : [`nút ở ${Math.round(r.top)}–${Math.round(r.bottom)}, màn hình cao ${innerHeight}`]), ...(e && b.contains(e) ? [] : ['nút bị che']), ...(innerWidth > innerHeight || r.height >= 32 ? [] : ['nút thấp ' + Math.round(r.height)])]; });
        if (w < h) loi.push(...de);
        if (som) loi.push('nút hiện trước khi lật bài xong');
        if (loi.length) found[`${w}x${h} ${het ? 'hết ván' : 'hết phi vụ'} ${sai ? 'báo động' : 'mở két'}`] = loi; if (SHOT) await page.screenshot({ path: `${SHOT}/bc-${w}x${h}-${+het}${+sai}.jpg`, type: 'jpeg', quality: 70, scale: 'css' }); } }
    await ctx.close(); expect(found).toEqual({});
  });
