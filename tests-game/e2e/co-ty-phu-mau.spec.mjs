/* Phi báo 28/12/2026: chồng thẻ Cơ hội giữa bàn màu cam trong khi ô Cơ hội màu tím, và bụi cây bên trái mọc lệch ra ngoài chậu (góc nhìn thẳng).
   Đo màu ngay trên 5 ảnh bàn, rồi chụp bàn thật ở mọi góc nhìn (bản đang chạy và bản sắp lên) vào .out/visual để so bằng mắt. */
import fs from 'node:fs';
import { test, expect, prep, startGame, watch, Broker } from '../lib/fixtures.mjs';
import { ROOT, read } from '../lib/games.mjs';
/* mỗi ảnh: điểm trên mặt thẻ Cơ hội, điểm trên ô Cơ hội (pixel trong ảnh) */
const DO = { ban: [[1731, 1043], [2090, 847]], 'ban-m': [[1082, 652], [1306, 529]], 'ban-p': [[668, 1324], [937, 1085]], 'ban-s': [[1020, 1494], [698, 1319]], 'ban-sw': [[1547, 768], [1260, 613]] };
/* điểm trên cỏ sát hai bên chậu trái: trước đây bụi cây đè lên đây */
const CO = { 'ban-s': [[623, 1785], [728, 1778]], 'ban-sw': [[1196, 1027], [1289, 1020]] };
test('cờ tỷ phú: chồng thẻ Cơ hội cùng màu với ô, cây nằm trong chậu', async ({ page }) => {
  await page.goto('/chinh-sach-rieng-tu.html');
  const v = read('games/co-ty-phu/ui.js').match(/webp\?v=(\d+)`?/)[1]; expect(+v).toBeGreaterThan(0);
  for (const [ten, [the, o]] of Object.entries(DO)) {
    const px = await page.evaluate(async ([ten, d]) => { const i = new Image(); i.src = `/games/co-ty-phu/assets/pho/${ten}.webp`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d'); q.drawImage(i, 0, 0);
      return d.map(([x, y]) => { const a = q.getImageData(x - 1, y - 1, 3, 3).data, r = [0, 0, 0]; for (let k = 0; k < a.length; k++) if (k % 4 < 3) r[k % 4] += a[k] / 9; return r.map(Math.round); }); }, [ten, [the, o, ...(CO[ten] || [])]]);
    const lech = Math.max(...px[0].map((a, k) => Math.abs(a - px[1][k]))); expect(lech, `${ten}: thẻ ${px[0]} khác ô ${px[1]}`).toBeLessThan(14);
    for (const c of px.slice(2)) expect(c[0], `${ten}: chỗ cỏ cạnh chậu trái đang là lá cây ${c}`).toBeGreaterThan(150);
  }
});
const LIVE = fs.existsSync(ROOT + '/tests-game/.out/live/index.html'), P = +(process.env.PORT || 8791), OUT = ROOT + '/tests-game/.out/visual';
for (const [ten, w, h, mob, dpr, xem] of [['doc-thang', 384, 780, true, 1.875, ''], ['doc-nghieng', 384, 780, true, 1.875, 'dia'], ['ngang', 853, 384, true, 1.875, ''], ['may-tinh', 1366, 650, false, 1.5, ''], ['may-tinh-thang', 1366, 650, false, 1.5, 'sq']])
  test(`cờ tỷ phú: chụp bàn ${ten}`, async ({ browser }) => {
    test.setTimeout(240_000); fs.mkdirSync(OUT, { recursive: true });
    for (const [cong, ban] of [...(LIVE ? [[P + 1, 'truoc']] : []), [P, 'sau']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: dpr, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + cong });
      await prep(ctx, { broker: new Broker(), seed: 7 }); await ctx.addInitScript(x => { try { x ? localStorage.setItem('tpview', x) : localStorage.removeItem('tpview'); } catch (e) { } }, xem);
      const page = await ctx.newPage(), loi = watch(page); await startGame(page, 'co-ty-phu', 'min', { freeze: false }); await page.waitForTimeout(6000);
      expect(await page.evaluate(() => { const i = document.querySelector('#bd img.bg'); return !!i && i.complete && i.naturalWidth > 0; }), 'ảnh bàn tải được').toBe(true);
      await page.screenshot({ path: `${OUT}/ctp-${ten}-${ban}.png` }); if (ban === 'sau') expect([...new Set(loi)]).toEqual([]); await ctx.close();
    }
  });
