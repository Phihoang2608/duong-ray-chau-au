/* 29/12/2026 — chủ web báo: phòng lúc hiện lúc không, "chủ phòng mất kết nối" hiện ra khi chẳng ai thoát. Mỗi bài dưới đây là một nguyên nhân đã tìm ra. */
import { test, expect, prep, watch, dismiss, Broker } from '../lib/fixtures.mjs';
const G = 'co-tuong';
async function nguoi(browser, info, broker, name, uid, lech = 0, nhieu = false) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 700 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { name, uid, broker });
  if (nhieu) await ctx.addInitScript(() => { window.__mqNhieu = 1; }); /* nối thật nhiều máy chủ trung gian cùng lúc như trên web */
  if (lech) await ctx.addInitScript(l => { const D = Date, g = D.now; D.now = () => g() + l; window.Date = new Proxy(D, { construct: (T, a) => a.length ? new T(...a) : new T(g() + l), apply: T => new T(g() + l).toString() }); }, lech);
  const page = await ctx.newPage(); return { ctx, page, loi: watch(page) };
}
async function vaoVan(A, B, id = G) {
  await A.page.goto(`/games/${id}/#mk-TEST`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page);
  await B.page.goto(`/games/${id}/#p-TEST`); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await B.page.click('#j-go');
  await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 }); await A.page.click('#l-start');
  for (const p of [A.page, B.page]) await expect(p.locator('body.ingame')).toHaveCount(1, { timeout: 20000 });
}
const vai = p => p.evaluate(() => { const d = __tbDiag(); return d.MODE; });
/* soi liên tục: thanh báo chỉ cần chớp một lần cũng bị bắt */
const soi = p => p.evaluate(() => { window.__thay = []; setInterval(() => { const b = document.querySelector('#tb-stall,#tb-rj'); if (b && !__thay.includes(b.textContent)) __thay.push(b.textContent); }, 100); });
const thay = p => p.evaluate(() => window.__thay);

for (const [ten, lech] of [['đồng hồ hai máy như nhau', 0], ['đồng hồ chủ phòng chậm 20 giây', -20000], ['đồng hồ chủ phòng chậm 2 phút', -120000], ['đồng hồ chủ phòng nhanh 2 phút', 120000]])
  test(`nghĩ lâu 32 giây, ${ten}: không báo mất kết nối, không đổi chủ phòng`, async ({ browser }, info) => {
    test.setTimeout(150_000); const k = new Broker(), A = await nguoi(browser, info, k, 'Phi', 'u_phi0001', lech), B = await nguoi(browser, info, k, 'Lương', 'u_luong02');
    await vaoVan(A, B); await soi(A.page); await soi(B.page); await B.page.waitForTimeout(32000);
    expect(await thay(B.page)).toEqual([]); expect(await thay(A.page)).toEqual([]); expect(await vai(A.page)).toBe('host'); expect(await vai(B.page)).toBe('client'); await A.ctx.close(); await B.ctx.close(); });

test('chủ phòng rớt MỘT trong các máy chủ trung gian: ván vẫn yên, không đổi chủ phòng', async ({ browser }, info) => {
  test.setTimeout(120_000); const k = new Broker(), A = await nguoi(browser, info, k, 'Phi', 'u_phi0001', 0, true), B = await nguoi(browser, info, k, 'Lương', 'u_luong02', 0, true); await vaoVan(A, B); await soi(B.page); await B.page.waitForTimeout(1500);
  const cuA = [...k.cl].filter(([, x]) => x.page === A.page && /\/p\//.test(x.will?.topic || '')), t = cuA[0][1].will.topic, cuB = [...k.cl].filter(([, x]) => x.page === B.page && x.subs.some(s => k.match(s, t)));
  expect(cuB.length, 'mỗi máy nối nhiều máy chủ trung gian').toBeGreaterThan(1); await k.send(cuB[0][0], t, '');
  for (let i = 0; i < 16; i++) { await B.page.waitForTimeout(500); expect(await B.page.evaluate(() => typeof __tbDiag().chuPhong)).toBe('object'); expect(await vai(B.page)).toBe('client'); } expect(await thay(B.page)).toEqual([]); await A.ctx.close(); await B.ctx.close(); });

test('chủ phòng mất hẳn: người còn lại nhận phòng, phòng vẫn hiện ở trang chủ, thanh báo tự ẩn', async ({ browser }, info) => {
  test.setTimeout(150_000); const k = new Broker(), A = await nguoi(browser, info, k, 'Phi', 'u_phi0001'), B = await nguoi(browser, info, k, 'Lương', 'u_luong02'); await vaoVan(A, B); await soi(B.page); await B.page.waitForTimeout(1500);
  k.cut.add(A.page); await expect.poll(() => vai(B.page), { timeout: 45000 }).toBe('host'); await expect(B.page.locator('#tb-stall')).toHaveCount(0, { timeout: 5000 }); expect(k.ret.has('duongraychauau/v3hub/rooms/' + [...k.ret.keys()].find(t => /rooms\//.test(t)).split('rooms/')[1])).toBe(true); await A.ctx.close(); await B.ctx.close(); });

for (const lech of [0, -120000]) test(`trang chủ: khách rời ra thì phòng vẫn hiện${lech ? ', đồng hồ chủ phòng chậm 2 phút' : ''}`, async ({ browser }, info) => {
  test.setTimeout(120_000); const k = new Broker(), A = await nguoi(browser, info, k, 'Phi', 'u_phi0001', lech), B = await nguoi(browser, info, k, 'Lương', 'u_luong02'), H = await nguoi(browser, info, k, 'Khách', 'u_khach03');
  await H.page.goto('/index.html'); await H.page.waitForFunction(() => window.PBG && PBG.user); await dismiss(H.page); await vaoVan(A, B);
  const co = () => H.page.evaluate(() => { renderRooms(); return /TEST/.test(document.querySelector('#roomList').textContent); }); await expect.poll(co, { timeout: 25000 }).toBe(true);
  await B.page.evaluate(() => { document.querySelector('#tb-menubtn').click(); }); await B.page.waitForTimeout(400); await B.page.evaluate(() => { const n = [...document.querySelectorAll('.tb-dd button,.tb-dd .tbtn')].find(b => /rời phòng|thoát/i.test(b.textContent)); n.click(); }); await B.page.waitForTimeout(400);
  await B.page.evaluate(() => [...document.querySelectorAll('#tb-mbox .tbtn')].find(b => /rời|thoát|đồng ý|về trang/i.test(b.textContent))?.click());
  for (let i = 0; i < 16; i++) { expect(await co(), 'giây thứ ' + i / 2).toBe(true); await H.page.waitForTimeout(500); } await A.ctx.close(); await B.ctx.close(); await H.ctx.close(); });
