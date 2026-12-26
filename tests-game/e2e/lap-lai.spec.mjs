/* TẠM: dựng lại lỗi trên BẢN ĐANG CHẠY (cổng 8792), chỉ ghi lại chuyện gì xảy ra */
import { test as base, expect, prep, watch, settle, autopilot, dismiss, D3 } from '../lib/fixtures.mjs';
const L = 'http://localhost:8792';
const test = base.extend({ ba: async ({ browser, broker }, use) => { const mk = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: L }); await prep(ctx, { name, uid, broker }); const page = await ctx.newPage(); page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) broker.drop(page); }); return { ctx, page, uid }; };
  const A = await mk('Phi', 'u_phi0001'), B = await mk('Lương', 'u_luong02'), C = await mk('Tùng', 'u_tung003'); await use({ A, B, C, broker }); } });
const st = p => p.evaluate(() => window.__ap?.S ? { v: __ap.S.v, mode: Table.API.mode(), seats: __ap.S.seats.map(s => s.name + (s.bot ? ' (máy)' : '')) } : null).catch(() => null);
for (const [ten, chuLa, coKhach] of [['nguoi-bi-moi-la-chu-phong-co-ban', 'B', 1], ['nguoi-bi-moi-la-khach', 'C', 1], ['nguoi-bi-moi-choi-mot-minh-voi-may-trong-phong', 'B', 0]]) test(ten, async ({ ba }) => {
  test.setTimeout(300000); const { A, B, C, broker } = ba, id = 'co-ty-phu', X = chuLa === 'B' ? B : C, Y = chuLa === 'B' ? C : B;
  await X.page.goto(`${L}/games/${id}/#mk-VAN2`); await X.page.waitForSelector('#l-start', { timeout: 40000 }); await dismiss(X.page); await autopilot(X.page, id);
  if (coKhach) { await Y.page.goto(`${L}/games/${id}/#p-VAN2`); await Y.page.waitForSelector('#j-go', { timeout: 40000 }); await Y.page.waitForTimeout(400); await dismiss(Y.page); await autopilot(Y.page, id); await Y.page.click('#j-go'); await expect(X.page.locator('#tb-box [data-lp=room]')).toContainText(X === B ? 'Tùng' : 'Lương', { timeout: 20000 }); }
  await X.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click()); await X.page.waitForTimeout(500); await X.page.evaluate(() => document.querySelector('#l-start').click());
  for (const p of coKhach ? [X.page, Y.page] : [X.page]) await p.waitForFunction(() => window.__ap && __ap.S && __ap.ME >= 0, null, { timeout: 60000 }); await X.page.waitForTimeout(6000);
  await A.page.goto(`${L}/games/dao-khai-hoang/#mk-CATA`); await A.page.waitForSelector('#l-start', { timeout: 40000 }); await dismiss(A.page); await A.page.click('.wr-tabs [data-lt=invite]'); const n = A.page.locator(`#l-inv [data-iv="u_luong02"]`); await expect(n).toBeVisible({ timeout: 20000 });
  const truoc = { B: await st(B.page), C: await st(C.page) }; console.log(ten, 'nút trên máy Phi:', await n.textContent(), 'trước khi mời', JSON.stringify(truoc));
  await n.click(); await B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' }).click(); await B.page.waitForURL(/dao-khai-hoang/); console.log(ten, 'Lương chạm 1 lần, bị chuyển sang', B.page.url());
  if (coKhach) for (const s of [3, 7, 12, 25]) { await C.page.waitForTimeout(s * 1000 - (s > 3 ? [3, 7, 12][[7, 12, 25].indexOf(s)] * 1000 : 0)); console.log(ten, `sau ${s} giây, máy Tùng:`, JSON.stringify(await st(C.page)), 'thanh báo:', await C.page.evaluate(() => document.getElementById('tb-stall')?.textContent || '')); }
  console.log(ten, 'phòng còn trên máy chủ:', [...broker.ret.keys()].filter(k => /van2/i.test(k)).join(' | ') || 'KHÔNG CÒN');
  /* Lương quay lại phòng cũ */
  await B.page.goto(`${L}/games/${id}/#p-VAN2`); await B.page.waitForSelector('#j-go', { timeout: 40000 }); await dismiss(B.page); await autopilot(B.page, id); await B.page.click('#j-go'); await B.page.waitForTimeout(15000); console.log(ten, 'Lương quay lại:', JSON.stringify(await st(B.page)), (await B.page.evaluate(() => document.querySelector('#tb-box')?.innerText || '')).replace(/\s+/g, ' ').slice(0, 200));
});
