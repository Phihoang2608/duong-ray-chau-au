/* 26/12/2026: web vừa lên bản mới, điện thoại tải trượt core/xephang.css, trang Rank hiện trơ khung. Service worker chạy THẬT. */
import { test, expect } from '../lib/fixtures.mjs'; import { serve } from '../lib/server.mjs'; import { read } from '../lib/games.mjs';
const CSS = 'core/xephang.css', du = page => page.evaluate(() => [...document.styleSheets].some(s => { try { return /xephang\.css/.test(s.href) && s.cssRules.length > 50; } catch (e) { return false; } }));
async function dung(playwright, info, o) { const srv = await serve(0, o), lo = info.project.use.launchOptions, b = await playwright.chromium.launch({ ...lo, args: [...lo.args, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] }); return { srv, b, U: `http://localhost:${srv.address().port}`, tat: async () => { await b.close(); srv.closeAllConnections?.(); srv.close(); } }; }
test('lên bản mới mà file định dạng tải trượt: dùng tạm bản trước, trang Rank không trơ khung', async ({ playwright }, info) => {
  test.setTimeout(120000); const V = +read('sw.js').match(/const V = (\d+)/)[1]; let ver = 0, hong = false;
  const { b, U, tat } = await dung(playwright, info, { hong: f => hong && f === CSS, override: f => ver && f === 'sw.js' ? read('sw.js').replace(`const V = ${V}`, `const V = ${V + 1}`) : null });
  try { const ctx = await b.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 780 } }); let page = await ctx.newPage(); await page.goto(U + '/'); await page.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 20000 });
    await page.reload(); await expect.poll(() => du(page)).toBe(true); await page.waitForTimeout(1500);
    ver = 1; await page.goto(U + '/'); await expect.poll(() => page.evaluate(() => caches.keys()), { timeout: 30000 }).toContain('pbg-v' + (V + 1)); await page.waitForTimeout(2500); hong = true;
    /* kho bản mới chưa có file này, đúng lúc đó máy chủ hoặc mạng trục trặc */ await page.evaluate(v => caches.open('pbg-v' + v).then(async c => { for (const k of await c.keys()) if (/xephang\.css/.test(k.url)) await c.delete(k); }), V + 1);
    await page.close(); page = await ctx.newPage(); await page.goto(U + '/#rank'); await expect.poll(() => du(page), { timeout: 12000, message: 'trang Rank có định dạng' }).toBe(true);
  } finally { await tat(); } });
test('lần đầu vào web, file định dạng trượt hai lần: tự tải lại, không cần người chơi làm gì', async ({ playwright }, info) => {
  let n = 0; const { b, U, tat } = await dung(playwright, info, { hong: f => f === CSS && ++n <= 2 });
  try { const page = await (await b.newContext({ serviceWorkers: 'block' })).newPage(); await page.goto(U + '/#rank'); await expect.poll(() => du(page), { timeout: 12000 }).toBe(true); expect(n).toBeGreaterThan(2); } finally { await tat(); } });
