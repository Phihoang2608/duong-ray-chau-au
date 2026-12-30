/* E2E mọi game: mở thật, vào ván đông nhất, chơi tới giữa ván (đồng hồ tua nhanh), đổi qua mọi cỡ màn hình, bật tắt toàn màn hình.
   Bố cục so với layout-baseline.json: lỗi MỚI là trượt. Lỗi cũ nằm trong baseline chỉ được bớt đi, không được thêm. */
import fs from 'node:fs';
import { test, expect, gameIds, meta, settle, scanStable, autopilot, over, pass, tick, REAL, prep, watch, startGame, Broker, PC, PHONE, LONG } from '../lib/fixtures.mjs';
import { ROOT } from '../lib/games.mjs';
const F = ROOT + '/tests-game/e2e/layout-baseline.json', BASE = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, UPDATE = !!process.env.UPDATE_LAYOUT;
const only = process.env.GAMES ? process.env.GAMES.split(',') : gameIds();
const SHOT = process.env.SHOTS;

for (const id of only) for (const [dev, sizes, opt] of [['may-tinh', PC, {}], ['dien-thoai', PHONE, { isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' }]])
  test(`${id} – ${dev}`, async ({ browser }, info) => {
    test.slow();
    const ctx = await browser.newContext({ ...opt, viewport: { width: sizes[0][0], height: sizes[0][1] }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await prep(ctx, { name: LONG, broker: new Broker(), seed: 20261225 });
    const page = await ctx.newPage(), errors = watch(page), found = {};
    if (!REAL.has(id)) await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
    await startGame(page, id, 'max', { freeze: !REAL.has(id) }); if (meta(id).table) await autopilot(page, id); await settle(page, 200);
    /* chơi khoảng 1 phút trong ván (tua nhanh) để bàn có nhiều bài, tài nguyên */
    if (id !== 'rung-tranh-ba') for (let i = 0; i < 12; i++) { await pass(page, id, id.startsWith('ch') || id === 'co-vay' || id === 'co-tuong' ? 2000 : 5000); if (i % 3 === 2) await settle(page, 0);
      /* ván ngắn đã xong: mở ván mới để soi bàn đang chơi, không phải bảng kết quả */
      if (await over(page)) { await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /^(chơi ván tiếp|chơi tiếp|ván mới|ván tiếp|chơi lại|chơi ván mới)/i.test(b.textContent.trim())); if (b) b.click(); else window.Table && Table.API.rematch(); document.querySelector('#tb-modal')?.classList.remove('show'); }).catch(() => { }); await pass(page, id, 9000); await settle(page, 0); break; } }
    await settle(page, 300);
    for (const [w, h] of sizes) {
      /* đợi trang THẬT SỰ nhận sự kiện đổi cỡ rồi mới tua đồng hồ, nếu không lần xếp lại (Lật 7 hẹn 160ms) chưa kịp chạy đã bị soi */
      await page.evaluate(() => { window.__doiCo = 0; addEventListener('resize', () => { window.__doiCo = 1; }, { once: true }); }); const truoc = page.viewportSize();
      await page.setViewportSize({ width: w, height: h }); if (truoc.width !== w || truoc.height !== h) await page.waitForFunction(() => window.__doiCo === 1, null, { polling: 50, timeout: 40000 }); /* máy thử không có card đồ họa: bàn Đường Ray vẽ bằng CPU nên sự kiện tới trễ 3 tới 11 giây (đo 27/12: trang chỉ bận 0,1 tới 0,6 giây, phần còn lại là tiến trình vẽ). Chỉ là chờ lâu hơn, bố cục vẫn soi như cũ */
      await tick(page, 650);
      const r = await scanStable(page); if (r.length) found[`${w}x${h}`] = r;
      if (SHOT) await page.screenshot({ path: `${SHOT}/${id}-${w}x${h}.jpg`, type: 'jpeg', quality: 70, scale: 'css' });
    }
    await ctx.close();
    expect([...new Set(errors)], 'lỗi JavaScript hoặc file thiếu').toEqual([]);
    const key = `${id}|${dev}`;
    if (UPDATE) { fs.mkdirSync(ROOT + '/tests-game/.out/layout', { recursive: true }); fs.writeFileSync(`${ROOT}/tests-game/.out/layout/${key.replace('|', '@')}.json`, JSON.stringify(found)); return; }
    /* so theo CHỖ bị lỗi (bỏ ví dụ trong ngoặc, chữ trên nút), vì mỗi lần chơi tên và số khác nhau */
    /* .in-top, .in-left… chỉ là hướng lá bài bay vào, không phải chỗ khác */ const sig = s => s.replace(/ \(vd .*$/, '').replace(/\.in-(top|bottom|left|right)\b/g, '').replace(/ “[^”]*”/g, '').replace(/ bị .* che$/, ' bị che'), cu = new Set(Object.values(BASE[key] || {}).flat().map(sig));
    /* ba game 3D chạy theo thời gian thật nên không dừng đúng một khoảnh khắc được: lá bài đang bay ngang chữ không tính; nút bị che, cuộn, tràn vẫn tính */
    const neu = {}; for (const v in found) { const x = found[v].filter(s => !cu.has(sig(s)) && !(REAL.has(id) && /^(chu-bi-che|de-bai)/.test(s))); if (x.length) neu[v] = x; }
    expect(neu, 'lỗi bố cục MỚI so với bản trước').toEqual({});
  });
