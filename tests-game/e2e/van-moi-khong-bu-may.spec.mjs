/* 29/12: người chơi báo Nghệ Nhân Gạch Bông có 2 người mà bắt đầu lại tự thêm 1 máy.
   Gốc lỗi: bấm "Ván mới" xong, lúc bắt đầu khung bàn chơi tự bù máy cho đủ số ghế ván trước, kể cả khi chủ phòng đã bớt máy.
   Thêm máy hay không phải do chủ phòng chọn, ở mọi game dùng core/table.js. */
import { test as base, expect, prep, watch, dismiss, autopilot } from '../lib/fixtures.mjs';
const test = base.extend({
  duo: async ({ browser, broker }, use, info) => {
    const mk = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 700 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
      await prep(ctx, { name, uid, broker }); const page = await ctx.newPage(); const errors = watch(page); return { ctx, page, errors }; };
    const A = await mk('Phi', 'u_phi0001'), B = await mk('Lương', 'u_luong02'); await use({ A, B }); await A.ctx.close(); await B.ctx.close(); } });
const ID = 'gach-bong';
const ghe = p => p.evaluate(() => __ap.S.seats.map(s => ({ ten: s.name, may: !!s.bot })));
async function moPhong({ A, B }, code, may) {
  await A.page.goto(`/games/${ID}/#mk-${code}`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page); await autopilot(A.page, ID);
  await B.page.goto(`/games/${ID}/#p-${code}`); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await autopilot(B.page, ID); await B.page.click('#j-go');
  await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 });
  for (let i = 0; i < may; i++) { await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click()); await A.page.waitForTimeout(300); }
  await A.page.click('#l-start'); await A.page.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 20000 });
}
async function vanMoi({ A, B }) {
  await A.page.evaluate(() => { Table.API.rematch(); window.__ap.S = null; }); await A.page.waitForSelector('#l-start', { timeout: 10000 });
  await B.page.waitForSelector('#l-ready', { timeout: 10000 }); await B.page.click('#l-ready'); await expect(A.page.locator('#l-note')).toContainText('1/1', { timeout: 10000 });
}
test('hai người tạo phòng: bắt đầu đúng 2 ghế, không có máy', async ({ duo }) => {
  await moPhong(duo, 'HAI2', 0); expect(await ghe(duo.A.page)).toHaveLength(2); expect((await ghe(duo.A.page)).some(x => x.may)).toBe(false);
  expect([...duo.A.errors, ...duo.B.errors]).toEqual([]);
});
test('ván mới: chủ phòng bớt máy thì ván sau chỉ còn 2 người, không bị bù máy @loi-cu', async ({ duo }) => {
  await moPhong(duo, 'HAI3', 1); expect(await ghe(duo.A.page)).toHaveLength(3);
  await vanMoi(duo);
  await expect(duo.A.page.locator('#tb-box [data-wr=del]')).toHaveCount(1); await duo.A.page.evaluate(() => document.querySelector('#tb-box [data-wr=del]').click());
  await expect(duo.A.page.locator('#tb-box [data-wr=del]')).toHaveCount(0);
  await duo.A.page.click('#l-start'); await duo.A.page.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 20000 });
  const g = await ghe(duo.A.page); expect(g).toHaveLength(2); expect(g.some(x => x.may)).toBe(false);
  expect([...duo.A.errors, ...duo.B.errors]).toEqual([]);
});
test('ván mới: máy chủ phòng đã thêm thì vẫn giữ (chủ phòng không bớt)', async ({ duo }) => {
  await moPhong(duo, 'HAI4', 1); await vanMoi(duo);
  await duo.A.page.click('#l-start'); await duo.A.page.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 20000 });
  const g = await ghe(duo.A.page); expect(g).toHaveLength(3); expect(g.filter(x => x.may)).toHaveLength(1);
});
