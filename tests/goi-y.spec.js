/* Mỗi giờ một trò (core/goi-y.js): thẻ ngoài trang chủ và mục trong chuông, tự đổi theo giờ, không xê dịch trang, chạm là vào đúng trò. */
const fs = require('fs'), path = require('path'); const C = require('./lib/chung'); const { test, expect, cham, ngu } = C; const G = path.join(__dirname, '..');
const chuong = p => p.locator('#mbBell:visible,#topBellBtn:visible').first(), the = p => p.locator('#gyCard');
test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ context, page }) => { await page.routeWebSocket(/\/mqtt/, () => {}); await context.route('**/tin-tuc.json', r => r.fulfill({ contentType: 'application/json', body: '{"tin":[]}' }));
  /* giờ giả: 27/12/2026 17:10 giờ Việt Nam, cộng thêm số giờ tùy bài */ await context.addInitScript(() => { const goc = Date.now.bind(Date), lech = Date.parse('2026-12-27T17:10:00+07:00') - goc(); window.__gio = 0; Date.now = () => goc() + lech + window.__gio * 36e5; }); });

test('thẻ trang chủ: hiện đủ tên, câu mời, ảnh; chạm là mở đúng trò', async ({ page }) => {
  await page.goto('/index.html'); await expect(the(page)).toContainText('Gợi ý lúc 17 giờ'); const x = await page.evaluate(() => { const l = PBG_GOIY.list()[0]; return { g: l.g, ten: PBG_GOIY.DS[l.g][0], cau: l.cau }; });
  await expect(the(page)).toContainText(x.ten); await expect(the(page)).toContainText(x.cau); await expect.poll(() => the(page).locator('img').evaluate(i => i.naturalWidth)).toBeGreaterThan(50);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(await the(page).evaluate(e => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('small,b,span,em,img')].filter(x => x.getClientRects().length).every(k => { const q = k.getBoundingClientRect(); return q.top >= r.top && q.bottom <= r.bottom && q.right <= r.right; }); }), 'chữ nằm gọn trong thẻ').toBe(true);
  await cham(page, the(page)); await page.waitForURL(new RegExp('/games/' + x.g + '/')); });

test('sang giờ mới: thẻ đổi trò, chuông có số, trang không xê dịch; đang cuộn xa thì báo một dòng, một lần', async ({ page }) => {
  await page.goto('/index.html'); await expect(the(page)).toContainText('17 giờ'); await expect.poll(() => page.evaluate(() => !!(window.PBG && PBG.toast && document.getElementById('pbg-toasts')))).toBe(true); await page.evaluate(() => PBG_GOIY.seen()); await ngu(1500);
  const vt = () => page.evaluate(() => { const y = s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY); return [y('#gyCard'), y('#games')].join(); }); const a = await vt(), g = await the(page).getAttribute('data-g'); expect(await page.evaluate(() => PBG_GOIY.unread())).toBe(0);
  await page.evaluate(() => { window.__gio = 1; PBG_GOIY._nhip(); PBG_GOIY._nhip(); }); await expect(the(page)).toContainText('18 giờ'); expect(await the(page).getAttribute('data-g')).not.toBe(g); expect(await vt()).toBe(a);
  expect(await page.evaluate(() => PBG_GOIY.unread())).toBe(1); const bao = page.locator('#pbg-toasts .pbg-t').filter({ hasText: 'Chơi' }); await expect(bao, 'thẻ đang thấy thì không báo chồng lên').toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 1500)); await expect.poll(() => the(page).evaluate(e => { const r = e.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; }), { message: 'đã cuộn qua thẻ' }).toBe(true); await page.evaluate(() => { window.__gio = 2; PBG_GOIY._nhip(); PBG_GOIY._nhip(); }); await expect(bao).toHaveCount(1); await expect(bao).toContainText('19 giờ'); expect(page.loi).toEqual([]); });

test('chuông: 3 trò gần nhất và Trò hôm nay, mở ra là hết số; Xóa hết thì mất, giờ sau lại có trò mới', async ({ page }) => {
  await page.goto('/index.html'); await cham(page, chuong(page)); const o = page.locator('#pbg-notes'), d = o.locator('a.gy'); await expect(d).toHaveCount(4); for (const t of ['Gợi ý lúc 17 giờ', 'Gợi ý lúc 16 giờ', 'Gợi ý lúc 15 giờ', 'Trò hôm nay']) await expect(o).toContainText(t);
  expect(new Set(await d.evaluateAll(l => l.map(a => a.getAttribute('href')))).size, 'bốn trò khác nhau').toBe(4); expect(await page.evaluate(() => PBG_GOIY.unread())).toBe(0);
  await cham(page, '#pbg-notes [data-clr]'); await expect(d).toHaveCount(0); await page.evaluate(() => { window.__gio = 1; PBG_GOIY._nhip(); }); await expect(d).toHaveCount(1); await expect(o).toContainText('Gợi ý lúc 18 giờ');
  const g = await d.first().getAttribute('href'); await cham(page, d.first()); await page.waitForURL(u => u.href.includes(g.replace(/^.*games/, 'games'))); });

test('danh sách: đủ mọi trò đang mở, đúng tên, không có trò thử nghiệm; 22 giờ không lặp', async ({ page }, info) => {
  test.skip(info.project.name !== 'may-tinh'); await page.goto('/index.html'); const r = await page.evaluate(() => { const D = PBG_GOIY.DS, B = PBG_BETA.games, mo = GAMES.filter(g => g.ready && !B.includes(g.id)); const cuoi = {}; let gan = 999; for (let H = PBG_GOIY._gio(), i = 0; i < 24 * 365; i++, H++) { const g = PBG_GOIY._luc(H).g; if (g in cuoi) gan = Math.min(gan, H - cuoi[g]); cuoi[g] = H; }
    return { thieu: mo.filter(g => !D[g.id]).map(g => g.id), thua: Object.keys(D).filter(k => !mo.some(g => g.id === k)), ten: mo.filter(g => D[g.id] && !g.title.startsWith(D[g.id][0])).map(g => g.id), dai: Object.values(D).flatMap(x => x.length === 4 ? x.slice(1).filter(c => c.length > 80) : ['thiếu câu ' + x[0]]), gan, het: Object.keys(cuoi).length, n: Object.keys(D).length }; });
  expect(r.thieu).toEqual([]); expect(r.thua).toEqual([]); expect(r.ten).toEqual([]); expect(r.dai).toEqual([]); expect(r.gan).toBeGreaterThanOrEqual(22); expect(r.het).toBe(r.n); for (const g of await page.evaluate(() => Object.keys(PBG_GOIY.DS))) expect(fs.existsSync(path.join(G, 'games', g, 'assets/thumb.jpg')), g).toBe(true); });
