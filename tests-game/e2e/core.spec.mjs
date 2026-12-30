/* E2E phần dùng chung: trang chủ, tài khoản, tìm game, trang Tôi, luật chơi, bảng nổi, bản đã lưu (service worker). */
import { test, expect, homeGames, prep, watch, dismiss, scanStable, startGame, settle, Broker, PC, PHONE } from '../lib/fixtures.mjs';
import { serve } from '../lib/server.mjs';
import { read } from '../lib/games.mjs';

test('trang chủ: không lỗi, đủ game, tìm kiếm chạy', async ({ game, page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); await page.waitForTimeout(1500);
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="games/"],[data-id],[data-g],[data-game]')].map(e => (e.getAttribute('href') || '').match(/games\/([\w-]+)/)?.[1] || e.dataset.id || e.dataset.game || e.dataset.g))]);
  expect(homeGames().map(g => g.id).filter(i => !ids.includes(i)), 'game bị mất khỏi trang chủ').toEqual([]);
  await page.locator('#gSearch').fill('ca ngua'); await expect(page.locator('body')).toContainText('Cờ Cá Ngựa'); expect(game.errors).toEqual([]);
});
for (const [w, h] of [...PC, ...PHONE]) test(`trang chủ ${w}×${h}: không tràn ngang`, async ({ game, page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); await page.waitForTimeout(1200);
  expect((await scanStable(page)).filter(x => /^(tran-ngang|hai-thanh)/.test(x))).toEqual([]); expect(game.errors).toEqual([]);
});
test('đăng nhập được giữ khi vào game rồi quay lại', async ({ game, page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await game.start('da-quy', 1); expect(await page.evaluate(() => PBG.user.uid)).toBe('u_phi');
  await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); expect(await page.evaluate(() => PBG.user.uid)).toBe('u_phi');
});
test('chưa đăng nhập: vẫn xem được trang chủ, không lỗi', async ({ context, page }) => {
  await prep(context, { broker: new Broker(), ls: { __mu: '' } }); const e = watch(page); await page.goto('/'); await page.waitForTimeout(3000);
  expect(await page.evaluate(() => !!(window.PBG && PBG.user))).toBe(false); await expect(page.locator('body')).toContainText('Thương Nhân Đá Quý'); expect(e).toEqual([]);
});
/* 26/12/2026: nhạc nền tải dần làm Firefox mở game sau quay mãi (bài 01 vào ra 30 lần trong tests/ hỏng từ V548) */
test('nhạc trang chủ: chạm mở game thì không tải nhạc; ở lại mới tải và phát; rời trang thì nhả; tắt thì im', async ({ game, page }) => {
  const tai = []; page.on('request', r => /music\/home-/.test(r.url()) && tai.push(r.resourceType())); await page.addInitScript(() => { const A = window.Audio; window.__nhac = []; window.Audio = function (...a) { const x = new A(...a); window.__nhac.push(x); return x; }; });
  const vao = async () => { await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); }, cham = () => page.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.__a = window.__nhac.find(x => (x.getAttribute('src') || '').startsWith('data:audio/wav')); }), src = () => page.evaluate(() => (window.__a && window.__a.getAttribute('src') || '').slice(0, 5));
  /* bấm mở game mà mạng chậm: trang chủ còn sống thêm vài giây, vẫn không được tải nhạc */ await vao(); await page.route('**/games/da-quy/', async r => { await new Promise(k => setTimeout(k, 3500)); await r.continue().catch(() => {}); }); await page.locator('.g-card[data-gid="da-quy"] .g-cover').first().click({ noWaitAfter: true }); await page.waitForTimeout(2600); expect(tai, 'đang mở game').toEqual([]); await page.waitForURL(/games\/da-quy/, { timeout: 15000 }); await page.unroute('**/games/da-quy/');
  await vao(); await cham(); await expect.poll(src, { timeout: 8000 }).toBe('blob:'); expect(tai, 'tải trọn file, không để thẻ audio tải dần').toEqual(['fetch']);
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))); expect(await src(), 'đã nhả nhạc').toBe('');
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))); await expect.poll(src, { timeout: 8000 }).toBe('blob:');
  await page.evaluate(() => { localStorage.setItem('pbg-home-bgm', '0'); dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await page.waitForTimeout(1800); expect(await src(), 'đã tắt thì không tự phát lại').toBe(''); expect(game.errors).toEqual([]);
});
test('trang Tôi mở ra và quay về trang chủ được', async ({ game, page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.user); await dismiss(page); await page.waitForTimeout(800);
  await page.evaluate(() => { location.hash = '#me'; }); await expect(page.locator('#mePage')).toBeVisible(); await page.goBack(); await expect(page.locator('#gSearch')).toBeVisible(); expect(game.errors).toEqual([]);
});
test('mọi trang luật chơi mở được, không thiếu ảnh', async ({ game, page }) => {
  test.slow(); for (const g of homeGames()) { const r = await page.goto(`/games/${g.id}/luat.html`, { waitUntil: 'load' }); expect(r.status(), g.id).toBe(200); expect((await page.locator('body').innerText()).length, g.id).toBeGreaterThan(300); }
  expect([...new Set(game.errors)]).toEqual([]);
});
for (const id of ['da-quy', 'poker', 'lat-7', 'bang']) test(`${id}: menu ba chấm mở và đóng được, nút Nhà hỏi lại trước khi thoát`, async ({ game, page }) => {
  page.setDefaultTimeout(10000); await page.setViewportSize({ width: 390, height: 844 }); await game.start(id, 'max'); await settle(page, 1500);
  const seen = l => l.filter({ visible: true }).first(), url = page.url(), snap = () => page.evaluate(() => [...document.querySelectorAll('button,[role=menuitem]')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(b).visibility !== 'hidden'; }).length);
  const n0 = await snap(); await seen(page.locator('#tb-menubtn,[aria-label="Tùy chọn"]')).click(); await page.waitForTimeout(400); const n1 = await snap(); expect(n1, 'menu phải hiện thêm nút').toBeGreaterThan(n0);
  await page.mouse.click(...(id === 'da-quy' ? [195, 745] : [190, 20])); await page.waitForTimeout(400); expect(await snap(), 'bấm ra ngoài phải đóng menu').toBeLessThan(n1);
  await seen(page.locator('#tb-home,[aria-label="Rời phòng"]')).click(); await page.waitForTimeout(600); expect(page.url(), 'chưa xác nhận thì không được rời ván').toBe(url); await expect(page.locator('body')).toContainText(/Ở lại|Chơi tiếp|Hủy|Huỷ|Không/);
});
/* Service worker: chạy THẬT, giả một lần đưa bản mới lên */
test.describe('bản mới', () => { test.describe.configure({ retries: 2 });
test('đưa bản mới lên: người chơi không bị lẫn file cũ với file mới, mất mạng vẫn mở được', async ({ playwright }, info) => {
  /* Không dùng bộ chặn mạng của Playwright ở đây: nó làm service worker kẹt giả. Chặn mạng ngoài bằng cờ của trình duyệt. */
  const V = +read('sw.js').match(/const V = (\d+)/)[1]; let ver = 0; const FILES = ['core/table.js', 'core/account.js', 'core/bots.js', 'games/da-quy/game.js', 'games/da-quy/ui.js'];
  const srv = await serve(0, { override: f => { f = f.replaceAll('\\', '/'); if (/\.mp4$/.test(f)) return 'x'; if (!ver) return null; if (f === 'sw.js') return read('sw.js').replace(`const V = ${V}`, `const V = ${V + 1}`); return FILES.includes(f) ? read(f) + `\n;(window.__new=window.__new||[]).push("${f}");` : null; } });
  const lo = info.project.use.launchOptions, browser = await playwright.chromium.launch({ ...lo, args: [...lo.args, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] });
  try {
    const U = `http://localhost:${srv.address().port}`, ctx = await browser.newContext({ serviceWorkers: 'allow' }); let page = await ctx.newPage(); const go = u => page.goto(U + u, { waitUntil: 'domcontentloaded' });
    const loadGame = async () => { await go('/games/da-quy/'); await page.waitForFunction(() => typeof DQUI !== 'undefined' && window.PBG); return page.evaluate(() => (window.__new || []).slice().sort()); };
    await go('/'); await page.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 20000 }); expect(await loadGame()).toEqual([]); await page.waitForTimeout(1500);
    ver = 1; await go('/'); await page.waitForTimeout(5000); await page.close(); page = await ctx.newPage(); await go('/'); /* người chơi đóng app rồi mở lại */ await expect.poll(() => page.evaluate(() => caches.keys().then(k => k.filter(x => /^pbg-v/.test(x)).sort())), { timeout: 30000, message: 'có kho bản mới, và chỉ giữ một kho bản trước làm dự phòng' }).toEqual(['pbg-v' + V, 'pbg-v' + (V + 1)]);
    expect(await loadGame(), 'phải nhận ĐỦ mọi file bản mới').toEqual([...FILES].sort()); await page.waitForTimeout(1500);
    await new Promise(r => { srv.closeAllConnections(); srv.close(r); }); expect(await loadGame(), 'mất mạng: vẫn mở được bằng bản đã lưu').toEqual([...FILES].sort());
  } finally { await browser.close(); srv.closeAllConnections?.(); srv.close(); }
});
});

/* Đèn Lồng: chỗ chọn bản luật nằm trên cùng phòng chờ; bản gốc 16 lá tự bớt còn 3 máy; điện thoại ngang chữ ở chân phòng không đè nhau */
for (const [w, h] of [[390, 844], [844, 390], [1366, 650]]) test(`den-long ${w}×${h}: chọn Bản gốc 16 lá`, async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', locale: 'vi-VN' }); await prep(ctx, { broker: new Broker(), seed: 5 }); const page = await ctx.newPage();
  await page.goto('/games/den-long/#local'); await page.waitForSelector('#br-go', { timeout: 20000 }); await page.waitForTimeout(400);
  await page.locator('[data-bn="5"]').click(); const goc = page.locator('[data-ban="goc"]'), moi = page.locator('[data-ban="moi"]'); await expect(moi).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => { const a = document.querySelector('.dl-ban').getBoundingClientRect(), b = document.querySelector('.lb-body').getBoundingClientRect(); return a.top - b.top; }), 'nằm trên cùng').toBeLessThan(40);
  await goc.click(); await expect(goc).toHaveAttribute('aria-checked', 'true'); await expect(page.locator('[data-bn].on')).toHaveText('3'); await expect(page.locator('[data-bn="4"]')).toBeHidden();
  const de = await page.evaluate(() => { const r = [...document.querySelectorAll('.lb-foot>*')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height); let n = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left) > 2 && Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top) > 2) n++; const o = document.querySelector('.lb-foot .xem-ph'); return [n, o ? Math.max(0, o.scrollHeight - o.clientHeight) > 2 : false]; }); expect(de, 'chân phòng không đè nhau').toEqual([0, false]);
  await page.locator('#br-go').click(); await page.waitForFunction(() => window.__GS && window.__GS.seats); expect(await page.evaluate(() => [__GS.goc, __GS.N, __GS.goal])).toEqual([true, 4, 4]); await ctx.close(); });
