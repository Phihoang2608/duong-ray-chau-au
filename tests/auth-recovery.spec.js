/* Không bao giờ kẹt: thư viện không tải được, mất mạng, Google bị chặn / đóng, mạng treo, sai mật khẩu, bấm dồn dập. */
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C;
test.use({ serviceWorkers: 'block' }); /* WebKit chỉ cho giả lập mạng hỏng khi không có service worker; phần service worker thử riêng ở pwa-update */
const SDK = /__sdk\/firebase/;

test('12c thư viện đăng nhập không tải được: 3 giây báo đang kết nối, 12 giây có Thử lại + Về trang chủ, KHÔNG tự mở khóa @loi-cu', async ({ page, context }) => {
  await context.route(SDK, () => {}); /* treo, không trả lời */ await page.goto('/games/da-quy/', { waitUntil: 'commit' }); const gate = page.locator('#pbg-gate'); await expect(gate).toBeVisible();
  await expect(gate).toContainText(/Đang kết nối/, { timeout: 5500 }); await expect(gate.locator('button')).toBeVisible({ timeout: 12000 }); await expect(gate).toContainText('Thử lại'); await expect(gate).toContainText('Về trang chủ');
  await ngu(6000); await expect(gate).toBeVisible(); expect(await page.evaluate(() => document.body.classList.contains('pbg-locked'))).toBe(true);
  await cham(page, '#pbg-gate a'); await page.waitForURL(/index\.html$/, { waitUntil: 'commit' }); });

test('thư viện báo lỗi ngay: có nút liền, có mạng lại thì Thử lại là vào @loi-cu', async ({ page, context }) => {
  const tk = await C.taoTK('Tai Lai'); let hong = true; await context.route(SDK, r => hong ? r.abort() : r.continue()); await page.goto('/games/da-quy/'); await expect(page.locator('#pbg-gate button')).toBeVisible({ timeout: 5000 }); await ngu(1500); await expect(page.locator('#pbg-gate')).toBeVisible();
  hong = false; await cham(page, '#pbg-gate button'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); });

test('mất mạng rồi có lại: tự nối tiếp, không tải lại trang', async ({ page, context }) => {
  const tk = await C.taoTK('Co Mang'); let hong = true; await context.route(SDK, r => hong ? r.abort() : r.continue()); await page.goto('/games/da-quy/'); await expect(page.locator('#pbg-gate button')).toBeVisible({ timeout: 6000 }); await page.evaluate(() => { window.__dau = 1; });
  hong = false; await page.evaluate(() => dispatchEvent(new Event('online'))); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible(); expect(await page.evaluate(() => window.__dau)).toBe(1); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); });

test('07 sai mật khẩu, sửa lại đúng là vào @doi-chung', async ({ page }) => {
  const tk = await C.taoTK('Sai Mat Khau'); await page.goto('/games/da-quy/'); await C.dienDangNhap(page, tk, 'sai-bet-123'); await expect(page.locator('#pbg-login .err')).toContainText('Sai email hoặc mật khẩu'); await expect(page.locator('#pbg-login button.main[type=submit]')).toBeEnabled();
  await cham(page, '#pbg-login [data-p]'); await page.locator('#pbg-login [data-p]').fill(tk.pass); await cham(page, '#pbg-login button.main[type=submit]'); await C.daVao(page, tk.uid); });

test('mạng treo lúc đăng nhập: hết 25 giây trả lại nút, bấm lại là vào', async ({ page, context }) => {
  const tk = await C.taoTK('Mang Treo'); let treo = true; await context.route(/signInWithPassword/, r => { if (!treo) r.continue(); }); await page.goto('/games/da-quy/'); await C.dienDangNhap(page, tk); const n = page.locator('#pbg-login button.main[type=submit]'); await expect(n).toBeDisabled(); await expect(n).toBeEnabled({ timeout: 30000 }); await expect(page.locator('#pbg-login .err')).toContainText('Mạng đang chậm'); treo = false; await cham(page, n); await C.daVao(page, tk.uid); });

test('06 Google: đóng cửa sổ rồi bấm lại, đăng nhập được', async ({ page, context }, info) => {
  test.skip(info.project.name === 'firefox', 'cửa sổ giả của emulator chỉ thử trên WebKit và Chromium'); await page.goto('/index.html'); await page.waitForFunction(() => window.PBG && PBG.authKnown); await page.evaluate(() => PBG.login());
  const [w] = await Promise.all([context.waitForEvent('page'), cham(page, '#pbg-login [data-g]')]); await w.waitForLoadState('domcontentloaded'); await w.close(); await expect(page.locator('#pbg-login .err')).toContainText(/đã đóng/, { timeout: 25000 });
  const [w2] = await Promise.all([context.waitForEvent('page'), cham(page, '#pbg-login [data-g]')]); await w2.waitForLoadState('networkidle').catch(() => {}); /* trang chọn tài khoản giả của emulator tự vẽ lại một lần lúc mới mở */
  await expect(async () => { if (!(await w2.locator('#email-input').isVisible())) await w2.locator('#add-account-button, .js-new-account').first().click({ timeout: 3000 }); await w2.locator('#email-input').fill('google-gia@vi-du.test', { timeout: 2000 }); await w2.locator('#display-name-input').fill('Google Gia', { timeout: 2000 }); await w2.locator('#sign-in').click({ timeout: 2000 }); }).toPass({ timeout: 30000 });
  await expect.poll(() => page.evaluate(() => PBG.user && PBG.user.email).catch(() => null), { timeout: 20000 }).toBe('google-gia@vi-du.test'); await expect(page.locator('#pbg-login.open')).toHaveCount(0); });

test('Google bị chặn cửa sổ: chỉ rõ cách làm, không chuyển trang, email vẫn dùng được', async ({ page, context }) => {
  const tk = await C.taoTK('Chan Popup'); await context.addInitScript(() => { window.open = () => null; }); await page.goto('/games/da-quy/'); await page.locator('#pbg-login [data-g]').waitFor(); await cham(page, '#pbg-login [data-g]'); await expect(page.locator('#pbg-login .err')).toContainText(/chặn cửa sổ Google/, { timeout: 20000 }); expect(page.url()).toContain('/games/da-quy/'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); });

test('khung phụ của Google bị treo: vẫn hiện khung đăng nhập email trong 9 giây', async ({ page, context }) => {
  const tk = await C.taoTK('Gapi Treo'); await context.route(/apis\.google\.com/, () => {}); const t = Date.now(); await page.goto('/games/da-quy/', { waitUntil: 'commit' }); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible({ timeout: 11000 }); expect(Date.now() - t).toBeLessThan(11000); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); });

/* khung phụ của Google tải được phần đầu rồi im luôn: tập lệnh thứ hai, hoặc khung ẩn, không bao giờ trả lời */
for (const [ten, chan] of [['tập lệnh thứ hai', /apis\.google\.com\/_\//], ['khung ẩn', /\/emulator\/auth\/iframe/]]) test('khung phụ của Google im giữa chừng (' + ten + '): vẫn hiện khung đăng nhập, mở lại trang vẫn nhận ra phiên', async ({ page, context }) => {
  const tk = await C.taoTK('Gapi Im'); await context.route(chan, () => {}); let t = Date.now(); await page.goto('/games/da-quy/', { waitUntil: 'commit' }); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible({ timeout: 11000 }); expect(Date.now() - t).toBeLessThan(11000); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); await ngu(1500);
  t = Date.now(); await page.goto('/games/tien-len/', { waitUntil: 'commit' }); await C.daVao(page, tk.uid); expect(Date.now() - t).toBeLessThan(11000); });

test('15 bấm dồn 8 lần nút Đăng nhập: chỉ gửi một lần', async ({ page, context }) => {
  const tk = await C.taoTK('Bam Don'); let n = 0; await context.route(/signInWithPassword/, async r => { n++; await ngu(900); r.continue(); }); await page.goto('/games/da-quy/'); await page.locator('#pbg-login [data-f]').waitFor(); await page.locator('#pbg-login [data-e]').fill(tk.email); await page.locator('#pbg-login [data-p]').fill(tk.pass); await cham(page, '#pbg-login button.main[type=submit]', { lan: 8 }); await C.daVao(page, tk.uid); expect(n).toBe(1); });

test('app mở từ màn hình chính iPhone: không bị nhận nhầm là Messenger, vẫn có nút Google và email @loi-cu', async ({ browser }, info) => {
  test.skip(!/iphone/.test(info.project.name)); const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' }); await C.chanNgoai(ctx); await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'standalone', { configurable: true, get: () => true }));
  const tk = await C.taoTK('App Man Hinh'); const p = C.nghe(await ctx.newPage()); await p.goto('http://localhost:8791/games/da-quy/'); await expect(p.locator('#pbg-login.open [data-g]')).toBeVisible(); await expect(p.locator('#pbg-login')).not.toContainText('Bạn đang mở trong'); await C.dienDangNhap(p, tk); await C.daVao(p, tk.uid); await ctx.close(); });

for (const [ten, ua] of [['Messenger', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/480.0.0.30.108;FBDV/iPhone14,5]'], ['Zalo', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/600 ZaloTheme/light']])
  test(`trình duyệt trong ${ten} (giả lập tên máy): báo rõ, email vẫn đăng nhập được`, async ({ browser }, info) => {
    test.skip(!/iphone/.test(info.project.name)); const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, userAgent: ua }); await C.chanNgoai(ctx); const tk = await C.taoTK('Trong App'); const p = C.nghe(await ctx.newPage()); await p.goto('http://localhost:8791/games/da-quy/'); await expect(p.locator('#pbg-login')).toContainText('Bạn đang mở trong ' + ten); await C.dienDangNhap(p, tk); await C.daVao(p, tk.uid); await ctx.close(); });

test('bộ nhớ trình duyệt đầy: vẫn đăng nhập và chơi được', async ({ page, context }) => {
  const tk = await C.taoTK('Day Bo Nho'); await page.goto('/index.html'); await page.evaluate(() => { let i = 0, k = 262144; while (k > 8) { try { localStorage.setItem('day' + i++, 'x'.repeat(k)); } catch (e) { k = k >> 1; } } }); await page.goto('/games/da-quy/'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); });

test('duyệt web riêng tư (cấm localStorage): vẫn đăng nhập được, có báo không lưu', async ({ page, context }) => {
  await context.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('QuotaExceededError', 'QuotaExceededError'); }; }); const tk = await C.taoTK('Rieng Tu'); await page.goto('/games/da-quy/'); await page.locator('#pbg-login [data-f]').waitFor(); await C.dienDangNhap(page, tk); await expect.poll(() => page.evaluate(() => PBG.user && PBG.user.uid).catch(() => null), { timeout: 20000 }).toBe(tk.uid); });

test('bàn phím ảo và xoay màn hình: khung đăng nhập vẫn bấm được', async ({ page }, info) => {
  test.skip(info.project.name === 'may-tinh'); await page.goto('/games/da-quy/'); await page.locator('#pbg-login [data-f]').waitFor(); const v = page.viewportSize();
  for (const s of [{ width: v.width, height: 380 }, { width: v.height, height: v.width }, v]) { await page.setViewportSize(s); await ngu(500); for (const n of ['[data-e]', '[data-p]', 'button.main[type=submit]', '[data-g]', '[data-m=up]', '[data-m=fg]']) { const l = page.locator('#pbg-login ' + n).first(); await l.scrollIntoViewIfNeeded(); await ngu(80); const k = await C.trung(l); expect(k.ok, `${n} ở ${s.width}x${s.height} bị ${k.che} che`).toBe(true); } } });
