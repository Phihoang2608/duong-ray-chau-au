/* MULTIPLAYER: hai người ở hai trình duyệt riêng (tài khoản, bộ nhớ riêng), nối qua máy chủ tin nhắn giả. */
import { test as base, expect, gameIds, meta, prep, watch, settle, autopilot, dismiss, D3, Broker } from '../lib/fixtures.mjs';

const test = base.extend({
  duo: async ({ browser, broker }, use, info) => {
    const mk = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 700 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
      await prep(ctx, { name, uid, broker }); const page = await ctx.newPage(); const errors = watch(page); return { ctx, page, errors, name }; };
    const A = await mk('Phi', 'u_phi0001'), B = await mk('Lương', 'u_luong02'); await use({ A, B, broker }); await A.ctx.close(); await B.ctx.close();
  }
});
const st = p => p.evaluate(() => window.__ap?.S ? { v: __ap.S.v, seats: __ap.S.seats.map(s => s.name), me: __ap.ME, n: __ap.n, S: JSON.stringify(__ap.S) } : null).catch(() => null);
async function open(duo, id, { auto = true } = {}) {
  const { A, B } = duo, m = meta(id), code = 'TEST';
  await A.page.goto(`/games/${id}/#mk-${code}`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page); await autopilot(A.page, id);
  await B.page.goto(`/games/${id}/#p-${code}`); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await autopilot(B.page, id); await B.page.click('#j-go');
  await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 }); await expect(B.page.locator('#tb-box')).toContainText('Phi', { timeout: 15000 });
  for (let i = 2; i < m.min; i++) await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click());
  await A.page.click('#l-start');
  for (const p of [A.page, B.page]) await p.waitForFunction(() => window.__ap && __ap.S && __ap.ME >= 0, null, { timeout: D3.has(id) ? 60000 : 20000 });
}
const converge = async ({ A, B }) => expect.poll(async () => { const a = await st(A.page), b = await st(B.page); return a && b && a.v === b.v && a.S === b.S; }, { timeout: 15000, intervals: [200], message: 'hai máy phải thấy CÙNG một ván' }).toBe(true);

for (const id of gameIds().filter(i => meta(i).table)) test(`${id}: tạo phòng, vào phòng, bắt đầu, hai máy đồng bộ`, async ({ duo }) => {
  if (D3.has(id)) test.slow(); await open(duo, id); const { A, B } = duo; for (const p of [A.page, B.page]) await settle(p, 300);
  const a = await st(A.page), b = await st(B.page); expect(a.seats).toEqual(b.seats); expect(a.me).not.toBe(b.me); expect(a.seats[a.me]).toBe('Phi'); expect(b.seats[b.me]).toBe('Lương');
  /* mọi game đều phải báo đúng là đang chơi với người thật: dựa vào đó để không ai bị mời rời ván (core/hen.js) */ for (const p of [A.page, B.page]) {
    /* ván ngắn (Cát Tê 2 người) có khi đã phân thắng bại trước lúc soi: hết ván thì đúng ra phải là 0, phần báo cho người khác vẫn giữ 2 (core/account.js). Đo 27/12: 3/8 lần chạy rơi vào lúc này, lần nào cũng có người thắng */
    const r = await p.evaluate(() => ({ het: __ap.S.phase === 'over' || typeof __ap.S.winner === 'number' && __ap.S.winner >= 0, van: [PBG.van, PBG.vanCong] })); if (r.het && r.van[0] === 0) expect(r.van).toEqual([0, 2]); else expect(r.van).toEqual([2, 2]); }
  await A.page.waitForTimeout(4000); await converge(duo);
  expect([...new Set([...A.errors, ...B.errors])]).toEqual([]);
});

const G = 'da-quy';
test('mạng chậm và tin gửi trùng: ván vẫn đúng, không đi hai lần', async ({ duo }) => {
  test.slow(); await open(duo, G); const { A, B, broker } = duo; for (const p of [A.page, B.page]) await settle(p, 100); broker.delay = 500; broker.dup = true;
  await expect.poll(async () => (await st(B.page)).n, { timeout: 45000 }).toBeGreaterThanOrEqual(4); broker.delay = 0; broker.dup = false;
  await converge(duo); expect([...A.errors, ...B.errors]).toEqual([]);
});
test('bấm nút 10 lần liên tiếp: chỉ tính một nước', async ({ duo }) => {
  await open(duo, G); const { A, B } = duo; for (const p of [A.page, B.page]) await settle(p, 100);
  const r = await B.page.evaluate(async () => { const A = window.__ap; window.__apStep = () => { }; const wait = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 200 && (A.S.turn !== A.ME || (A.S.diceUntil && Date.now() < A.S.diceUntil)); i++) await wait(100); await wait(900); /* nước trước đã được chủ phòng xác nhận */
    const me = A.ME, sum = () => A.S.P ? JSON.stringify(A.S.P[me]) : JSON.stringify(A.S.seats[me]); const bank0 = A.S.bank.slice(), a = { t: 'take', c: [0, 1, 2] }; const act = DQ.botAction(Object.assign({}, A.S, { seats: A.S.seats.map(s => ({ ...s, bot: true })) }), me, Date.now()) || a;
    let ok = 0; for (let i = 0; i < 10; i++) if (Table.API.act(act)) ok++; await wait(1500); return { ok, moved: JSON.stringify(bank0) !== JSON.stringify(A.S.bank) || sum() !== null }; });
  expect(r.ok).toBe(1); await converge(duo);
});
test('khách tải lại trang giữa ván: về đúng ghế, không mất bài', async ({ duo }) => {
  test.slow(); await open(duo, G); const { A, B } = duo; for (const p of [A.page, B.page]) await settle(p, 100); const seat = (await st(B.page)).me;
  await B.page.reload(); await B.page.waitForTimeout(800); await dismiss(B.page); await autopilot(B.page, G);
  if (await B.page.locator('#j-go').count()) await B.page.click('#j-go'); else await B.page.locator('#m-resume').click();
  await B.page.waitForFunction(() => window.__ap?.S && __ap.ME >= 0, null, { timeout: 30000 }); expect((await st(B.page)).me).toBe(seat); expect((await st(B.page)).seats.length).toBe(2);
  await converge(duo); expect((await st(A.page)).seats).toEqual((await st(B.page)).seats);
});
test('chủ phòng mất mạng hẳn: khách tự nhận quyền và ván chạy tiếp', async ({ duo }) => {
  test.slow(); await open(duo, G); const { A, B, broker } = duo; for (const p of [A.page, B.page]) await settle(p, 100); await converge(duo);
  broker.cut.add(A.page); broker.drop(A.page); await A.page.close(); const v = (await st(B.page)).v;
  await expect.poll(() => B.page.evaluate(() => Table.API.mode()), { timeout: 45000 }).toBe('host');
  await expect.poll(async () => (await st(B.page)).v, { timeout: 40000 }).toBeGreaterThan(v + 1); expect((await st(B.page)).seats.length).toBe(2); expect(B.errors).toEqual([]);
});
test('khách rớt mạng rồi có lại: tự nối, thấy đúng ván', async ({ duo }) => {
  test.slow(); await open(duo, G); const { A, B, broker } = duo; for (const p of [A.page, B.page]) await settle(p, 100);
  broker.cut.add(B.page); await A.page.waitForTimeout(6000); broker.cut.delete(B.page); await converge(duo); expect((await st(B.page)).seats.length).toBe(2);
});
test('chủ phòng rời phòng chờ rồi về trang chủ: nút bấm vẫn hoạt động, vẫn đăng nhập', async ({ duo }) => {
  const { A } = duo; await A.page.goto(`/games/${G}/#mk-ROIP`); await A.page.waitForSelector('#l-start'); await dismiss(A.page); await A.page.goto('/'); await A.page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 15000 });
  expect(await A.page.evaluate(() => PBG.user.uid)).toBe('u_phi0001'); await dismiss(A.page); await A.page.locator('#gSearch').fill('cờ'); await expect(A.page.locator('#gSearch')).toHaveValue('cờ'); expect(A.errors).toEqual([]);
});

/* Người thứ ba vào GIỮA ván: có nút "Vào chơi" nằm gọn trong thanh đầu trang, ngồi được vào ghế máy, ba máy thấy cùng một ván.
   Bàn có phỉnh thì phải chờ hết ván mới được vào ghế. */
const SOI = [[360, 740], [390, 844], [844, 390], [1280, 560], [1366, 700]];
const soiNut = () => { const R = e => e.getBoundingClientRect(), s = document.querySelector('#tb-sit'), top = document.querySelector('.tb-top'); if (!s) return 'mất nút'; const b = R(s), t = R(top), out = []; if (getComputedStyle(s.firstChild).backgroundColor !== 'rgb(247, 183, 51)') out.push('nút bị đổi màu');
  if (b.width < 40 || b.height < 24) out.push('nút bị giấu ' + (() => { for (let e = s; e; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return e.tagName + '#' + e.id + ' '; } return ''; })() + Math.round(b.width) + 'x' + Math.round(b.height)); if (b.left < 0 || b.right > innerWidth + 1) out.push('tràn ngang'); if (b.top < t.top - 1 || b.bottom > t.bottom + 1) out.push('ra ngoài thanh đầu trang');
  for (const e of document.querySelectorAll('.tb-top>*:not(#tb-sit):not(#dq-nav), .tb-top .nv-o, #dq-nav>*:not(#tb-sit)')) { const c = getComputedStyle(e), r = R(e); if (!r.width || c.visibility === 'hidden' || c.pointerEvents === 'none' && e.id === 'nv-ord' || e.classList.contains('sp') || e.id === 'tb-dd') continue; const w = Math.min(r.right, b.right) - Math.max(r.left, b.left), h = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top); if (w > 1 && h > 1) out.push('đè ' + (e.id || e.className || e.tagName)); }
  /* nút không được rơi xuống hàng riêng làm bàn chơi tụt xuống: thanh cao bằng lúc không có nút */
  s.style.setProperty('display', 'none', 'important'); const h0 = R(top).height; s.style.removeProperty('display'); if (t.height > h0 + 1) out.push('làm thanh cao thêm ' + Math.round(t.height - h0) + 'px');
  const g = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); if (!g || !s.contains(g)) out.push('bị ' + (g ? g.id || g.className || g.tagName : 'gì đó') + ' che');
  return out.join('; '); };
for (const id of gameIds().filter(i => meta(i).table && meta(i).max >= 3)) test(`${id}: người thứ ba vào giữa ván, ngồi thế chỗ máy`, async ({ duo, browser }, info) => {
  test.slow(); const { A, B, broker } = duo, m = meta(id), code = 'TEST';
  await A.page.goto(`/games/${id}/#mk-${code}`); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page);
  await B.page.goto(`/games/${id}/#p-${code}`); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await B.page.click('#j-go');
  await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 });
  for (let i = 2; i < Math.max(3, m.min); i++) await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click());
  await A.page.click('#l-start'); await A.page.waitForFunction(() => window.__tbDiag && __tbDiag().ME >= 0 && document.body.classList.contains('ingame'), null, { timeout: 60000 }); await settle(A.page, 100); await settle(B.page, 100);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 700 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { name: 'Vân', uid: 'u_van00003', broker }); const c = await ctx.newPage(), loi = watch(c);
  await c.goto(`/games/${id}/#p-${code}`); await c.waitForSelector('#j-go', { timeout: 20000 }); await c.waitForTimeout(400); await dismiss(c); await c.click('#j-go');
  /* game vẽ nặng (Thiên Nhiên Gọi Mời) mở 3 trình duyệt trên máy không có card đồ hoạ mất hơn 1 phút: chờ lâu hơn, điều kiện kiểm tra giữ nguyên */ await c.waitForSelector('#tb-sit', { timeout: 100000, state: 'attached' }); await settle(c, 300); expect(await c.evaluate(() => __tbDiag().ME)).toBe(-1);
  /* Mèo Nổ, Thiên Nhiên Gọi Mời tự mở toàn màn hình khi bấm vào chơi; có bản Chromium không cho đổi cỡ cửa sổ lúc đó: thoát toàn màn hình rồi mới soi từng cỡ */
  await c.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await c.waitForFunction(() => !document.fullscreenElement);
  const xau = {}; for (const [w, h] of SOI) { await c.setViewportSize({ width: w, height: h }); await c.waitForTimeout(350); const r = await c.evaluate(soiNut); if (r) xau[w + 'x' + h] = r; if (process.env.SHOTS) await c.screenshot({ path: `${process.env.SHOTS}/${id}-${w}x${h}.jpg`, type: 'jpeg', quality: 70 }); }
  await c.setViewportSize({ width: 1280, height: 700 }); expect(xau).toEqual({});
  await c.click('#tb-sit button'); const cho = await c.locator('#tb-mbox', { hasText: 'Hết ván này' }).count(); await c.click('#tb-mbox [data-sit]'); const ghe = () => c.evaluate(() => __tbDiag().ME);
  if (cho) { await expect(c.locator('#tb-sit')).toContainText('Đang chờ ghế'); }
  else { await expect.poll(ghe, { timeout: 45000 }).toBeGreaterThanOrEqual(0); await expect(c.locator('#tb-sit')).toHaveCount(0);
    await expect.poll(() => A.page.evaluate(() => Table.API._seats().some(x => x[0] === 'Vân' && !x[1])), { timeout: 15000 }).toBe(true); }
  await c.waitForTimeout(1500); await ctx.close(); expect([...new Set([...A.errors, ...B.errors, ...loi])]).toEqual([]);
});

test('thanh báo ván đứng nằm dưới thanh đầu, không che nút nào', async ({ duo }) => { test.slow(); const { A, B, broker } = duo;
  await A.page.goto('/games/tien-len/#mk-STAL'); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page); await B.page.goto('/games/tien-len/#p-STAL'); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await B.page.waitForTimeout(400); await dismiss(B.page); await B.page.click('#j-go'); await expect(A.page.locator('#tb-box')).toContainText('Lương', { timeout: 15000 }); await A.page.click('#l-start'); await B.page.waitForFunction(() => document.body.classList.contains('ingame'), null, { timeout: 60000 });
  broker.cut.add(A.page); await B.page.waitForSelector('#tb-stall', { timeout: 30000 }); const r = await B.page.evaluate(() => [document.querySelector('.tb-top').getBoundingClientRect().bottom, document.querySelector('#tb-stall').getBoundingClientRect().top]); expect(r[1]).toBeGreaterThanOrEqual(r[0]);
  /* mở menu thì thanh báo nhường chỗ, không đè lên mục nào */ const che = await B.page.evaluate(async () => { document.querySelector('#tb-menubtn').click(); await new Promise(r => setTimeout(r, 300)); return [...document.querySelectorAll('#tb-dd button,#tb-dd a')].filter(e => e.getBoundingClientRect().height > 4).filter(e => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !t || !e.contains(t); }).map(e => e.id || e.textContent); }); await B.page.evaluate(() => { document.querySelector('#tb-sound').click(); }); await B.page.waitForSelector('.cd-ov.show', { timeout: 10000 }); await expect(B.page.locator('#tb-stall')).toBeHidden(); await B.page.evaluate(() => PBGcd.close()); await expect(B.page.locator('#tb-stall')).toBeVisible(); broker.cut.delete(A.page); expect(che).toEqual([]); });

/* Nhắn tin trong ván (Phi báo 28/12: một số game không thấy chỗ nhắn). Mỗi game đại diện một kiểu đặt khung: bàn oval, khung nằm cạnh bàn cờ, cột bên, dock riêng, thanh riêng */
for (const id of ['tien-len', 'chess', 'co-vay', 'dao-khai-hoang', 'avalon', 'da-quy']) test(`${id}: nút nhắn tin trên thanh đầu, hai người nhắn qua lại, khung không tràn màn hình`, async ({ duo }) => { if (D3.has(id)) test.slow(); await open(duo, id, {}); const { A, B } = duo, nut = id === 'da-quy' ? '#dq-nhan' : '#tb-nhan';
  const mo = async p => { await expect(p.locator(nut)).toBeVisible(); await p.evaluate(n => document.querySelector(n).click(), nut); await p.waitForTimeout(150); }, gui = async (p, x) => { await p.locator('#tb-chatf input').fill(x); await p.locator('#tb-chatf input').press('Enter'); };
  await A.page.setViewportSize({ width: 390, height: 780 }); await B.page.setViewportSize({ width: 1280, height: 500 }); await settle(A.page, 300); await settle(B.page, 300); await mo(A.page); await gui(A.page, 'chao ban nhe');
  await expect(B.page.locator('#tb-chatls')).toContainText('chao ban nhe', { timeout: 8000 }); if (!await B.page.evaluate(() => { const r = document.querySelector('#tb-chat').getBoundingClientRect(); return r.height > 110 && r.bottom <= innerHeight + 1; })) { await expect(B.page.locator(nut + ' i')).toHaveText('1'); await mo(B.page); await expect(B.page.locator(nut + ' i')).toBeHidden(); }
  await gui(B.page, 'minh nghe day'); await expect(A.page.locator('#tb-chatls')).toContainText('minh nghe day', { timeout: 8000 });
  for (const p of [A.page, B.page]) { const r = await p.evaluate(() => { const r = document.querySelector('#tb-chat').getBoundingClientRect(), t = document.querySelector('.tb-top').getBoundingClientRect(), i = document.querySelector('#tb-chatf input').getBoundingClientRect(); return { l: r.left, r: r.right - innerWidth, t: r.top - t.bottom, b: r.bottom - innerHeight, i: i.bottom - innerHeight }; }); expect(r.l).toBeGreaterThanOrEqual(0); expect(r.r).toBeLessThanOrEqual(1); expect(r.t).toBeGreaterThanOrEqual(-1); expect(r.b).toBeLessThanOrEqual(1); expect(r.i).toBeLessThanOrEqual(0); }
  await A.page.evaluate(() => document.querySelector('#tb-chatx').click()); await expect(A.page.locator('#tb-chat.noi')).toHaveCount(0); expect([...A.errors, ...B.errors]).toEqual([]); });

test('rung-tranh-ba: đang chơi online nhắn tin được, tin mới có số đỏ', async ({ duo }) => { test.slow(); test.setTimeout(240000); const { A, B } = duo;
  let ma = ''; const vao = async p => { await p.goto('/games/rung-tranh-ba/#go-create'); await p.waitForSelector('#lroom [data-wr=pick]', { timeout: 90000 }); await dismiss(p); };
  await vao(A.page); ma = (await A.page.locator('#lroom .wr-cd').textContent()).trim(); expect(ma).toMatch(/^\d{4}$/);
  await B.page.goto('/games/rung-tranh-ba/#vao'); await B.page.waitForSelector('#rcode', { state: 'attached', timeout: 90000 }); await dismiss(B.page); await B.page.evaluate(m => { document.querySelector('#rcode').value = m; document.querySelector('[data-m="n:jn"]').click(); }, ma); await B.page.waitForSelector('#lroom [data-wr=pick]', { timeout: 60000 });
  await A.page.evaluate(() => document.querySelector('#lroom [data-wr=pick][data-v=cat]').click()); await A.page.waitForTimeout(1200); await B.page.evaluate(() => document.querySelector('#lroom [data-wr=pick][data-v=bird]').click());
  await expect(A.page.locator('#lroom')).not.toContainText('Chờ mọi người chọn phe', { timeout: 20000 }); await A.page.waitForTimeout(800); await A.page.evaluate(() => document.querySelector('#lroom #l-start, #lroom [data-wr=start]').click()); for (const p of [A.page, B.page]) await expect(p.locator('#tNhan')).toBeVisible({ timeout: 90000 });
  const gui = async (p, x) => { await p.locator('#nhanK input').fill(x); await p.locator('#nhanK input').press('Enter'); }; await A.page.evaluate(() => document.getElementById('tNhan').click()); await gui(A.page, 'chao rung xanh'); await expect(B.page.locator('#tNhan b')).toHaveText('1', { timeout: 15000 });
  await B.page.evaluate(() => document.getElementById('tNhan').click()); await expect(B.page.locator('#nhanK .chatList')).toContainText('chao rung xanh'); await expect(B.page.locator('#tNhan b')).toBeHidden(); await gui(B.page, 'nghe ro'); await expect(A.page.locator('#nhanK .chatList')).toContainText('nghe ro', { timeout: 15000 });
  if (process.env.ANH) await A.page.screenshot({ path: process.env.ANH }); expect([...A.errors, ...B.errors]).toEqual([]); });
