/* 02/01/2027 — Phi: đang chơi Catan trong phòng, bấm Back ra trang chủ thì không vào lại được, máy chơi thay luôn. */
import { test as base, expect, prep, watch, settle, dismiss, Broker } from '../lib/fixtures.mjs';
const ID = 'dao-khai-hoang', CODE = 'LAIX';
const test = base.extend({ duo: async ({ browser, broker }, use, info) => {
  const mk = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 700 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { name, uid, broker }); const page = await ctx.newPage(); return { ctx, page, errors: watch(page) }; };
  const A = await mk('Phi', 'u_phi0001'), B = await mk('Lương', 'u_luong02'); await use({ A, B, broker }); await A.ctx.close(); await B.ctx.close(); } });
const the = p => p.evaluate(() => { const d = window.__tbDiag && __tbDiag(); return d ? { mode: d.MODE, me: d.ME, v: d.v, co: d.co_S, lobby: d.LOBBY, chu: d.chuPhong, box: (document.getElementById('tb-box')?.innerText || '').slice(0, 160) } : null; }).catch(() => null);
async function mo({ A, B }, id = ID) {
  await A.page.goto('/'); await A.page.waitForTimeout(600); await dismiss(A.page); await B.page.goto('/'); await B.page.waitForTimeout(600);
  await A.page.goto(`/games/${id}/#mk-${CODE}`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page);
  await B.page.goto(`/games/${id}/#p-${CODE}`); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await B.page.click('#j-go');
  await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 }); await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click()); await A.page.click('#l-start');
  for (const p of [A.page, B.page]) await expect.poll(async () => (await the(p))?.me ?? -1, { timeout: 25000 }).toBeGreaterThanOrEqual(0); for (const p of [A.page, B.page]) await settle(p, 300);
}
const roi = async (X, broker) => { await X.page.goto('/'); /* V 635: back thì có bảng hỏi (back-hoi-thoat.spec.mjs); đây là lúc đã ra hẳn: back hai lần liền, đóng tab, máy tắt trang */ await X.page.waitForTimeout(500); broker.drop(X.page); await dismiss(X.page); };
const veGhe = async (X, ghe, mode) => { await expect.poll(async () => (await the(X.page))?.me ?? -1, { timeout: 40000, message: 'phải tự về đúng ghế cũ' }).toBe(ghe); if (mode) expect((await the(X.page)).mode).toBe(mode); };
const cung = ({ A, B }) => expect.poll(async () => { const a = await the(A.page), b = await the(B.page); return !!a && !!b && a.v === b.v && a.v > 0; }, { timeout: 25000, message: 'hai máy cùng một ván' }).toBe(true);
for (const ai of ['khach', 'chu']) {
  test(`${ai === 'chu' ? 'chủ phòng' : 'khách'} bấm back rồi mở lại game: tự vào đúng ghế, không phải bấm gì`, async ({ duo }) => { test.setTimeout(150000);
    await mo(duo); const X = ai === 'chu' ? duo.A : duo.B, Y = ai === 'chu' ? duo.B : duo.A, ghe = (await the(X.page)).me;
    await roi(X, duo.broker); await X.page.waitForTimeout(6000); await X.page.goto(`/games/${ID}/`); await veGhe(X, ghe); await cung(duo);
    expect([(await the(X.page)).mode, (await the(Y.page)).mode].sort()).toEqual(['client', 'host']); expect([...X.errors, ...Y.errors]).toEqual([]); });
  test(`${ai === 'chu' ? 'chủ phòng' : 'khách'} bấm back: trang chủ nhắc ván đang chờ, một chạm là về ghế`, async ({ duo }) => { test.setTimeout(150000);
    await mo(duo); const X = ai === 'chu' ? duo.A : duo.B, ghe = (await the(X.page)).me; await roi(X, duo.broker);
    await expect(X.page.locator('#vanCho')).toBeVisible(); await expect(X.page.locator('#vanCho')).toContainText('Đảo Khai Hoang');
    if (process.env.ANH) for (const [w, h] of [[1280, 700], [390, 844], [844, 390]]) { await X.page.setViewportSize({ width: w, height: h }); await X.page.waitForTimeout(500); await X.page.screenshot({ path: `${process.env.ANH}/nha-${w}.png` }); }
    await X.page.waitForTimeout(4000); await X.page.click('#vanCho .vc-go'); await veGhe(X, ghe); await cung(duo); });
}
test('mình đang có ghế mà bấm vào xem phòng đó: về ghế chơi tiếp, không thành người xem', async ({ duo }) => { test.setTimeout(150000);
  await mo(duo); const { B, broker } = duo, ghe = (await the(B.page)).me; await roi(B, broker); await B.page.goto(`/games/${ID}/#s-${CODE}`); await veGhe(B, ghe, 'client'); });
test('bấm lại link mời cũ của ván đang chơi: về ghế, không hỏi lại tên và mã', async ({ duo }) => { test.setTimeout(150000);
  await mo(duo); const { B, broker } = duo, ghe = (await the(B.page)).me; await roi(B, broker); await B.page.goto(`/games/${ID}/?iv=cu&exp=1&to=x&rid=x#p-${CODE}`); await veGhe(B, ghe, 'client'); });
test('chủ phòng chơi cùng toàn máy, bấm back: mở lại đúng ván đang dở, không mất ván', async ({ duo }) => { test.setTimeout(150000); const { A, broker } = duo;
  await A.page.goto('/'); await A.page.waitForTimeout(500); await A.page.goto(`/games/${ID}/#mk-${CODE}`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page);
  await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click()); await A.page.click('#l-start'); await expect.poll(async () => (await the(A.page))?.me ?? -1, { timeout: 25000 }).toBeGreaterThanOrEqual(0); await settle(A.page, 300);
  const t = await the(A.page), ban = () => A.page.evaluate(() => JSON.stringify(Table.API._seats())), cu = await ban(); await roi(A, broker); await A.page.goto(`/games/${ID}/`); await veGhe(A, t.me, 'host'); expect(await ban()).toBe(cu); expect((await the(A.page)).v).toBeGreaterThan(t.v); expect(A.errors).toEqual([]); });
test('tự bấm Trang chủ rồi đồng ý rời: mở lại game không bị kéo vào, nhưng vẫn có nút vào lại; bấm ✕ là thôi nhắc', async ({ duo }) => { test.setTimeout(150000); await mo(duo); const { B } = duo;
  await B.page.evaluate(() => document.getElementById('tb-home').click()); await B.page.locator('#tb-mbox button', { hasText: 'Có, rời đi' }).click(); await B.page.waitForURL(u => !u.pathname.includes('/games/')); await dismiss(B.page); await expect(B.page.locator('#vanCho')).toBeVisible();
  await B.page.goto(`/games/${ID}/`); await expect(B.page.locator('#m-resume')).toBeVisible({ timeout: 10000 }); await B.page.waitForTimeout(1500); expect((await the(B.page)).mode).toBe('local');
  await B.page.goto('/'); await dismiss(B.page); await B.page.click('#vanCho .vc-x'); await expect(B.page.locator('#vanCho')).toBeHidden(); });
test('phòng đã đóng hẳn: báo rõ, có lối về menu, lần sau không tự vào nữa', async ({ duo }) => { test.setTimeout(150000); await mo(duo); const { A, B, broker } = duo;
  await roi(B, broker); await A.page.close(); broker.drop(A.page); await B.page.goto(`/games/${ID}/`); await expect(B.page.locator('#tb-box')).toContainText('Chưa kết nối được', { timeout: 40000 }); await B.page.click('#f-b'); await expect(B.page.locator('#m-create')).toBeVisible();
  await B.page.goto('/'); await dismiss(B.page); await expect(B.page.locator('#vanCho')).toBeHidden(); });
/* 03/01/2027: máy tắt ngang thì máy chủ trò chuyện còn giữ tin cũ "tôi là chủ phòng" chừng nửa phút. Vào lại đúng lúc đó, web từng tưởng tin cũ ấy là chủ phòng thật đã mất rồi dựng ván cũ lên: hai chủ phòng, hai ván khác nhau. */
test('chủ phòng bị tắt ngang, khách đã nhận quyền, chủ phòng vào lại khi tin cũ còn đó: chỉ một chủ phòng, một ván', async ({ duo }) => { test.setTimeout(180000); await mo(duo); const { A, B } = duo, ghe = (await the(A.page)).me;
  await A.page.goto('about:blank');   /* không gọi broker.drop: tin cũ vẫn nằm lại */
  await expect.poll(async () => (await the(B.page)).mode, { timeout: 40000, message: 'khách nhận quyền chủ phòng' }).toBe('host'); await B.page.waitForTimeout(700);
  const t = Date.now(); await A.page.goto(`/games/${ID}/#p-${CODE}`); await veGhe(A, ghe); expect(Date.now() - t, 'không kẹt ở màn Đang vào lại phòng').toBeLessThan(8000);
  for (let i = 0; i < 24; i++) { expect([(await the(A.page)).mode, (await the(B.page)).mode], 'giây ' + i / 2).toEqual(['client', 'host']); await A.page.waitForTimeout(500); } await cung(duo); expect([...A.errors, ...B.errors]).toEqual([]); });
/* Khách vừa nối lại (mã kết nối mới) mà chủ phòng mất luôn trước khi kịp xếp ghế: từng không ai đủ điều kiện nhận quyền, bàn đứng hình mãi. */
test('khách vừa vào lại thì chủ phòng mất kết nối: khách nhận quyền, ván chạy tiếp, máy không chơi thay', async ({ duo }) => { test.setTimeout(180000); await mo(duo); const { A, B, broker } = duo, ghe = (await the(B.page)).me;
  broker.cut.add(A.page); await B.page.goto('/'); await B.page.goto(`/games/${ID}/`); await expect.poll(async () => (await the(B.page))?.mode, { timeout: 20000 }).toBe('client');
  await expect.poll(async () => (await the(B.page)).mode, { timeout: 60000, message: 'phải có người nhận quyền chủ phòng' }).toBe('host'); const v = (await the(B.page)).v; expect((await the(B.page)).me).toBe(ghe);
  expect(await B.page.evaluate(g => { return Table.API._seats()[g][1]; }, ghe), 'ghế vẫn là người thật').toBe(false); await B.page.waitForTimeout(2500); expect(await the(B.page), 'vẫn làm chủ và giữ ghế').toMatchObject({ mode: 'host', me: ghe }); expect(v).toBeGreaterThan(0); expect(B.errors).toEqual([]); });
/* Chủ phòng treo máy nửa phút rồi tỉnh lại: lúc đó có hai chủ phòng, số nước đi hai bên nhảy liên tục. Người nhận quyền sau (nhiệm kỳ mới) giữ ván, không được cùng nhường rồi không còn ai làm chủ. */
test('chủ phòng treo máy 30 giây rồi tỉnh: khách đã nhận quyền giữ ván, luôn còn đúng một chủ phòng', async ({ duo }) => { test.setTimeout(200000); await mo(duo); const { A, B } = duo, ghe = (await the(A.page)).me;
  const treo = A.page.evaluate(() => new Promise(r => setTimeout(() => { const t = Date.now() + 30000; while (Date.now() < t); r(); }, 50)));
  await expect.poll(async () => (await the(B.page)).mode, { timeout: 29000, message: 'khách nhận quyền' }).toBe('host'); await treo;
  await expect.poll(async () => { const a = await the(A.page), b = await the(B.page); return a && b && a.mode + a.me + '/' + b.mode; }, { timeout: 25000 }).toBe('client' + ghe + '/host');
  for (let i = 0; i < 20; i++) { expect([(await the(A.page)).mode, (await the(B.page)).mode], 'lần ' + i).toEqual(['client', 'host']); await A.page.waitForTimeout(500); } await cung(duo); expect([...A.errors, ...B.errors]).toEqual([]); });
/* Bản ván cất trên máy chủ phòng phải có đủ người đang ngồi ngay cả khi máy tắt không kịp báo */
test('bản ván chủ phòng cất luôn có đủ người đang ngồi, không đợi lúc thoát', async ({ duo }) => { test.setTimeout(150000); await mo(duo); const n = await duo.A.page.evaluate(() => { const x = JSON.parse(localStorage.getItem('bg-van-chu') || 'null'); return x && x.st.seats.filter(p => !p.bot).length; }); expect(n).toBe(2); });
