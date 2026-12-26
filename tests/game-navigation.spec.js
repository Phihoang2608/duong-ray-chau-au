/* Vào ra game liên tục, nút Quay lại của Safari, link mời phòng. */
const C = require('./lib/chung'); const { test, expect, cham, ngu, GAMES } = C;
const BO = ['duong-ray-chau-au', 'duong-ray-bac-my', 'rung-tranh-ba'];

test('01 vào game, thoát ra, vào game khác 30 lần: không mất phiên, chạm được, dữ liệu nguyên', async ({ page }) => {
  test.setTimeout(420_000); const tk = await C.taoTK('Ba Muoi Lan'); await C.dangNhap(page, tk, '/index.html'); const truoc = await C.mocDuLieu(page, tk.uid); const ds = GAMES.filter(g => !BO.includes(g));
  for (let i = 0; i < 30; i++) { const g = ds[i % ds.length]; const o = page.locator(`.g-card[data-gid="${g}"]`).first(); await o.waitFor(); await cham(page, o.locator('.g-cover')); await page.waitForURL(new RegExp('games/' + g + '/')); await C.daVao(page, tk.uid); expect(await page.locator('#pbg-login.open').count()).toBe(0);
    await page.locator('#tb-home').waitFor(); await cham(page, '#tb-home'); await cham(page, page.locator('#tb-modal.show button', { hasText: 'Có, rời đi' })); await page.waitForURL(/index\.html/); await page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); expect(await page.evaluate(() => PBG.user.uid)).toBe(tk.uid); }
  expect(await C.mocDuLieu(page, tk.uid)).toEqual(truoc); expect(page.loi).toEqual([]); });

test('10 nút Quay lại / Tiến của trình duyệt: vẫn đăng nhập và chạm được @doi-chung', async ({ page }) => {
  const tk = await C.taoTK('Quay Lai'); await C.dangNhap(page, tk, '/index.html'); for (let i = 0; i < 4; i++) { await cham(page, page.locator('.g-card[data-gid="da-quy"] .g-more').first()); await cham(page, '#gMenu [data-do=local]'); await page.waitForURL(/games\/da-quy\//); await C.daVao(page, tk.uid); await ngu(800); await page.goBack(); await page.waitForURL(/index\.html/); await page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); await ngu(500); expect(await C.lopVoHinh(page)).toEqual([]); }
  await page.goForward(); await page.waitForURL(/games\/da-quy\//); await C.daVao(page, tk.uid); await expect(page.locator('#br-go,#m-local').first()).toBeVisible(); });

test('10b trang được trình duyệt giữ sẵn trong bộ nhớ (BFCache): quay lại là tự kiểm tra và bấm được', async ({ page }) => {
  const tk = await C.taoTK('Giu San'); await C.dangNhap(page, tk, '/index.html'); await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); }); await ngu(400); await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await ngu(1500); expect(await page.evaluate(() => PBG.user.uid)).toBe(tk.uid); await cham(page, page.locator('.g-card[data-gid="da-quy"] .g-cover').first()); await page.waitForURL(/games\/da-quy\//); });

test('11 mở link mời khi chưa đăng nhập: đăng nhập xong vào đúng phòng, chủ phòng thấy', async ({ page, browser }, info) => {
  const { defaultBrowserType, ...u } = info.project.use; const chu = await C.taoTK('Chu Phong'), khach = await C.taoTK('Khach Moi'); await C.dangNhap(page, chu, '/games/tien-len/'); const nut = page.locator('#br-back'); if (await nut.count()) await cham(page, nut); await cham(page, '#m-create'); await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 25000 }); const ma = await page.evaluate(() => { const m = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /-last$/.test(k) && /"role":"host"/.test(localStorage.getItem(k))))); return m.code; }); expect(ma).toMatch(/^[A-Z0-9]{4}$/);
  const ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const k = C.nghe(await ctx.newPage()); await k.goto('/v/#tien-len-' + ma); await k.waitForURL(/games\/tien-len\/.*#p-/i); await C.dienDangNhap(k, khach); await C.daVao(k, khach.uid); await ngu(1200); await C.daVao(k, khach.uid); expect(k.url().toUpperCase()).toContain('#P-' + ma); await expect(k.locator('#j-code')).toHaveValue(new RegExp(ma, 'i')); await cham(k, '#j-go');
  await expect(k.locator('.tb-lobby')).toBeVisible({ timeout: 25000 }); await expect(page.locator('.tb-lobby')).toContainText('Khach Moi', { timeout: 25000 }); await expect(k.locator('.tb-lobby')).toContainText('Chu Phong'); await ctx.close(); });

/* Đăng nhập xong web tự tải lại một lần. Mạng chậm thì trang cũ còn nằm đó vài giây: chạm vào nó là mất cú chạm */
const theoCham = async (page, treo) => { let lan = 0; await page.route(/\/games\/tien-len\/(#.*)?$/, async r => { if (r.request().resourceType() === 'document' && ++lan === 2) await ngu(treo); await r.continue().catch(() => {}); }); };
test.describe(() => { test.use({ serviceWorkers: 'block' });
test('11b mạng chậm, chạm "Vào phòng" ngay khi vừa đăng nhập xong: cú chạm không bị mất', async ({ page }) => {
  const tk = await C.taoTK('Cham Som'); await theoCham(page, 4000); await page.goto('/games/tien-len/#p-ZZ9Q'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); await cham(page, '#j-go'); await ngu(6000);
  await expect(page.locator('#j-go')).toHaveCount(0); expect(await page.evaluate(() => PBG.user.uid)).toBe(tk.uid); await expect(page.locator('body')).toContainText('ZZ9Q'); });
test('11d từ lúc đăng nhập xong tới lúc trang tải lại: màn chờ che kín, không hở ra trang sắp bị thay @loi-cu', async ({ page }) => {
  const tk = await C.taoTK('Khong Ho'); await page.addInitScript(() => { const L = []; const do1 = () => { const P = window.PBG; if (P && P.user) L.push(!!document.getElementById('pbg-gate')); }; setInterval(do1, 40); addEventListener('pagehide', () => { do1(); if (!sessionStorage.getItem('do-man')) sessionStorage.setItem('do-man', JSON.stringify(L)); }); });
  await page.goto('/games/tien-len/#p-ZZ9Q'); await C.dienDangNhap(page, tk); await expect.poll(() => page.evaluate(() => sessionStorage.getItem('do-man')).catch(() => null), { timeout: 20_000 }).toBeTruthy(); const L = JSON.parse(await page.evaluate(() => sessionStorage.getItem('do-man')));
  expect(L.length).toBeGreaterThan(0); expect(L.filter(x => !x).length, 'số lần trang sắp bị thay lộ ra cho chạm').toBe(0); await C.daVao(page, tk.uid); });
test('11c đăng nhập xong mà trang tải lại bị treo: quá 12 giây vẫn vào được game, không kẹt ở màn chờ', async ({ page }) => {
  const tk = await C.taoTK('Tai Lai Treo'); await theoCham(page, 60_000); await page.goto('/games/tien-len/#p-ZZ9Q'); await C.dienDangNhap(page, tk); await expect(page.locator('#pbg-gate')).toBeVisible(); await C.daVao(page, tk.uid); await cham(page, '#j-go'); /* web chờ tên trong hồ sơ tối đa 15 giây rồi tự vào */ await expect(page.locator('#j-go')).toHaveCount(0, { timeout: 20_000 }); });
});

test('link tạo phòng (#mk-) khi chưa đăng nhập: đăng nhập xong vẫn tạo đúng mã phòng @loi-cu', async ({ page }) => { const tk = await C.taoTK('Tao Phong'); await page.goto('/games/tien-len/#mk-AB2C'); await ngu(1500); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); await ngu(5000); /* trang tự tải lại một lần sau khi đăng nhập */ await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 15000 }); await expect(page.locator('.tb-lobby')).toContainText('AB2C'); const d = await page.evaluate(() => __tbDiag()); expect(d.MODE).toBe('host'); expect(d.PID).toMatch(/^a/); });

/* 26/12: từ khi có nhạc nền trang chủ, bài 01 trên Firefox hỏng: file nhạc tải dở giữ đường truyền, trang game không tải xong */
test('nhạc nền trang chủ: vẫn phát khi ở lại, chạm thẳng vào game thì không tải, rời trang thì ngắt hẳn', async ({ page }) => {
  await page.addInitScript(() => { window.__am = []; const A = window.Audio; window.Audio = function (...x) { const a = new A(...x); window.__am.push(a); return a; }; }); const nhac = []; page.on('request', r => { if (/assets\/music\/home-/.test(r.url())) nhac.push(r.url()); });
  const tk = await C.taoTK('Nghe Nhac'); await C.dangNhap(page, tk, '/index.html'); await page.goto('/index.html?x=1'); await page.waitForSelector('.g-card'); const co = () => page.evaluate(() => window.__am.some(a => /^blob:/.test(a.getAttribute('src') || '')));
  await page.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await expect.poll(co, { timeout: 12000 }).toBe(true); expect(nhac.length).toBeGreaterThan(0);
  await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); }); expect(await co(), 'rời trang phải nhả nhạc').toBe(false);
  await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await expect.poll(co, { timeout: 12000, message: 'quay lại thì nhạc phát tiếp' }).toBe(true);
  await page.goto('/index.html?x=2'); await page.waitForSelector('.g-card'); await page.waitForFunction(() => window.PBG && PBG.user); nhac.length = 0; await cham(page, page.locator('.g-card[data-gid="poker"] .g-cover').first()); await page.waitForURL(/games\/poker/); expect(nhac).toEqual([]); });
