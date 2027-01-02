/* NGƯỜI ĐANG CHƠI THÌ CHỈ HẸN, KHÔNG MỜI (core/account.js, core/hen.js).
   Phi mở phòng và mời; Lương đang chơi với Tùng. Ván của Lương và Tùng phải chạy tiếp, chơi xong Lương thấy lời hẹn.
   Ba người ở ba trình duyệt riêng cỡ điện thoại, nối qua máy chủ tin nhắn giả. */
import { test as base, expect, meta, prep, watch, settle, autopilot, dismiss, Broker } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ANH = fileURLToPath(new URL('../.out/visual/', import.meta.url)); fs.mkdirSync(ANH, { recursive: true });
const chup = async (p, ten) => { await p.waitForTimeout(500); /* chờ hiệu ứng hiện xong */ await p.screenshot({ path: ANH + 'hen-' + ten + '.png' }); };
/* thông báo phải nằm gọn: không tràn ngang, không cao quá, ảnh đại diện đúng cỡ */
const gon = async (p, t) => { const b = await t.boundingBox(), w = p.viewportSize().width; expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(w); expect(b.height, 'thông báo cao quá').toBeLessThan(130); const a = t.locator('.pbg-av'); if (await a.count()) expect((await a.first().boundingBox()).width, 'ảnh đại diện bị kéo giãn').toBeLessThan(50); };
const test = base.extend({
  ba: async ({ browser, broker }, use, info) => {
    const mk = async (name, uid) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
      await prep(ctx, { name, uid, broker });
      /* Firebase giả không có hồ sơ: đặt tên và ảnh đại diện như tài khoản thật */
      await ctx.addInitScript(({ name, av }) => { const h = setInterval(() => { const P = window.PBG; if (P && P.user) { if (!P.prof) P.prof = { name, avatar: av }; clearInterval(h); } }, 20); }, { name, av: { u_phi0001: 'a:gau', u_luong02: 'a:cao', u_tung003: 'a:ech' }[uid] });
      const page = await ctx.newPage(); const errors = watch(page);
      /* đổi trang là kết nối của trang cũ đứt, máy chủ phát "lời trăng trối" như ngoài đời */
      page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) broker.drop(page); });
      return { ctx, page, errors, uid, ten: name }; };
    const A = await mk('Phi', 'u_phi0001'), B = await mk('Lương', 'u_luong02'), C = await mk('Tùng', 'u_tung003');
    const them = []; await use({ A, B, C, may: async (n, u) => { const x = await mk(n, u); them.push(x); return x; } }); for (const x of [A, B, C, ...them]) await x.ctx.close(); }
});
const st = p => p.evaluate(() => window.__ap?.S ? { v: __ap.S.v, me: __ap.ME, n: __ap.S.seats.length, over: __ap.S.phase === 'over' || __ap.S.over === true } : null).catch(() => null);
/* X mở phòng game id, Y vào, bắt đầu ván */
async function vaoVan(X, Y, id, code = 'VAN2') {
  await X.page.goto(`/games/${id}/#mk-${code}`); await X.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(X.page); await autopilot(X.page, id);
  await Y.page.goto(`/games/${id}/#p-${code}`); await Y.page.waitForSelector('#j-go', { timeout: 20000 }); await Y.page.waitForTimeout(400); await dismiss(Y.page); await autopilot(Y.page, id); await Y.page.click('#j-go');
  await expect(X.page.locator('#tb-box [data-lp=room]')).toContainText(Y.ten, { timeout: 15000 });
  for (let i = 2; i < (meta(id).min || 2); i++) await X.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click());
  await X.page.evaluate(() => document.querySelector('#l-start').click());
  for (const p of [X.page, Y.page]) await p.waitForFunction(() => window.__ap && __ap.S && __ap.ME >= 0, null, { timeout: 20000 });
  for (const p of [X.page, Y.page]) await settle(p, 200);
}
async function moPhong(X, id = 'dao-khai-hoang', code = 'CATA') { await X.page.goto(`/games/${id}/#mk-${code}`); await X.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(X.page); await X.page.click('.wr-tabs [data-lt=invite]'); }
const nut = (A, B) => A.page.locator(`#l-inv [data-iv="${B.uid}"]`);
const chay = async (p, them = 1) => { const v = (await st(p)).v; await expect.poll(async () => { const s = await st(p); return s.over || s.v > v + them; /* ván ngắn có thể vừa đánh xong */ }, { timeout: 40000, message: 'ván phải chạy tiếp' }).toBe(true); };
const khongLoi = (...L) => expect([...new Set(L.flatMap(x => x.errors))]).toEqual([]);

test('hẹn đấu: không mời được người đang chơi, ván của họ chạy tiếp, chơi xong thấy lời hẹn và vào đúng phòng', async ({ ba }) => {
  test.setTimeout(240000); const { A, B, C } = ba; await vaoVan(B, C, 'tlmb');
  /* ván Tiến Lên hai người có khi vài giây là hết: cho Lương dừng tay tới khi hẹn xong */
  await B.page.evaluate(() => { window.__buoc = __apStep; window.__apStep = () => {}; }); await moPhong(A);
  await expect(nut(A, B)).toHaveText('Hẹn đấu', { timeout: 15000 }); await expect(nut(A, C)).toHaveText('Hẹn đấu'); await chup(A.page, '1-phi-moi-ban');
  const url = B.page.url(); await nut(A, B).click(); await expect(nut(A, B)).toHaveText('Đã hẹn'); await expect(nut(A, B)).toBeDisabled(); await expect(A.page.locator('#pbg-toasts')).toContainText('Đã hẹn Lương'); await chup(A.page, '2-phi-da-hen');
  const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'hẹn bạn chơi' }); await expect(t).toContainText('Đảo Khai Hoang'); await expect(t.locator('button')).toHaveText(['Đã rõ']); await gon(B.page, t); await chup(B.page, '3-luong-dang-choi'); expect((await st(B.page)).over).toBe(false); await B.page.evaluate(() => { window.__apStep = window.__buoc; });
  await expect(B.page.locator('#pbg-hen')).toHaveCount(0); expect(B.page.url()).toBe(url); await chay(B.page); await chay(C.page);
  /* máy bên kia xác nhận đã nhận lời hẹn */
  expect(await A.page.evaluate(() => JSON.parse(localStorage.getItem('pbg-hen-di:' + PBG.myId)).map(x => x.ok))).toEqual([1]);
  await expect.poll(async () => (await st(B.page)).over, { timeout: 150000, intervals: [500] }).toBe(true);
  const the = B.page.locator('#pbg-hen'); await expect(the).toContainText('Phi hẹn bạn chơi Đảo Khai Hoang', { timeout: 20000 }); await expect(the).toContainText('Phòng CATA đang mở'); await expect(t, 'câu nhắc cũ phải cất đi khi thẻ hẹn hiện').toHaveCount(0); await chup(B.page, '4-luong-choi-xong');
  /* cùng thẻ đó trên màn hình máy tính */
  const co = B.page.viewportSize(); await B.page.setViewportSize({ width: 1280, height: 800 }); await chup(B.page, '10-may-tinh'); await B.page.setViewportSize(co);
  const x = A.page.locator('#pbg-toasts .pbg-t', { hasText: 'chơi xong rồi' }); await expect(x).toBeVisible({ timeout: 15000 }); await gon(A.page, x); await expect(nut(A, B)).toHaveText('Mời chơi'); await chup(A.page, '5-phi-duoc-bao');
  await the.locator('button', { hasText: 'Vào phòng' }).click(); await B.page.waitForURL(/dao-khai-hoang\/index\.html#p-CATA/, { timeout: 15000 }); await B.page.waitForSelector('#j-go', { timeout: 20000 }); await dismiss(B.page); await B.page.click('#j-go');
  await A.page.click('.wr-tabs [data-lt=room]'); await expect(A.page.locator('#tb-box [data-lp=room]')).toContainText('Lương', { timeout: 20000 }); await expect(x, 'Lương vào rồi thì thôi nhắc mời').toHaveCount(0, { timeout: 15000 }); await chup(A.page, '6-phi-luong-chung-phong'); khongLoi(A, B, C);
});

test('lời mời lọt tới người đang chơi (tab cũ, tin online về trễ): tự thành lời hẹn, không có nút rời ván', async ({ ba }) => {
  test.slow(); const { A, B, C } = ba; await vaoVan(B, C, 'da-quy'); await moPhong(A); const url = B.page.url(); await expect(nut(A, B)).toHaveText('Hẹn đấu', { timeout: 15000 });
  await A.page.evaluate(u => PBG.send(u, { t: 'inv', title: PBG.room.title, link: PBG.room.link, code: PBG.room.code }), B.uid);
  const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'hẹn bạn chơi' }); await expect(t).toBeVisible(); await expect(B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' })).toHaveCount(0);
  await expect(A.page.locator('#pbg-toasts')).toContainText('đang chơi dở'); await expect(nut(A, B)).toHaveText('Đã hẹn'); expect(B.page.url()).toBe(url); await chay(B.page); await chay(C.page); khongLoi(A, B, C);
});

test('đang chơi với người: một chạm vào link phòng khác không rời ván; rời thật thì người còn lại vẫn chơi tiếp', async ({ ba }) => {
  test.setTimeout(200000); const { A, B, C } = ba; await vaoVan(B, C, 'da-quy'); await moPhong(A); await expect(nut(A, B)).toHaveText('Hẹn đấu', { timeout: 15000 }); await nut(A, B).click(); await expect(nut(A, B)).toHaveText('Đã hẹn');
  const url = B.page.url(), di = () => B.page.evaluate(() => PBG.go('/games/dao-khai-hoang/index.html#p-CATA')); await di();
  const h = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'Bạn đang chơi dở' }); await expect(h).toBeVisible(); await gon(B.page, h); const r = B.page.locator('#pbg-toasts button', { hasText: 'Đã rõ' }); if (await r.count()) await r.first().click(); await chup(B.page, '7-hoi-truoc-khi-roi'); await h.locator('button', { hasText: 'Chơi tiếp' }).click(); await expect(h).toHaveCount(0); expect(B.page.url()).toBe(url); await chay(B.page);
  /* thẻ "Vào phòng chơi" trong tin nhắn cũng vậy */
  await B.page.evaluate(() => { const a = document.createElement('a'); a.href = '/games/dao-khai-hoang/index.html#p-CATA'; a.dataset.go = '1'; document.body.appendChild(a); a.click(); a.remove(); }); await expect(h).toBeVisible(); expect(B.page.url()).toBe(url);
  /* Lương là chủ phòng, rời hẳn về trang chủ: Tùng nhận quyền, ván chạy tiếp, và lời hẹn hiện ở trang chủ + chuông */
  await B.page.goto('/'); await expect.poll(() => C.page.evaluate(() => Table.API.mode()), { timeout: 45000 }).toBe('host'); await chay(C.page);
  await dismiss(B.page); const the = B.page.locator('#pbg-hen'); await expect(the).toContainText('Phi hẹn bạn chơi', { timeout: 20000 }); await chup(B.page, '8-trang-chu'); await the.locator('[data-dong]').click(); await expect(the).toHaveCount(0); await B.page.waitForTimeout(4000); await expect(the).toHaveCount(0);
  await expect(B.page.locator('#mbBellDot')).toBeVisible(); await B.page.locator('#topBellBtn:visible,#mbBell:visible').first().click(); await expect(B.page.locator('#pbg-notes .ni.hen')).toBeVisible(); await expect(B.page.locator('#pbg-notes .ni.hen')).toContainText('Phi hẹn bạn chơi'); await chup(B.page, '9-chuong');
  /* người hẹn đóng phòng: thẻ báo đúng, không đưa vào phòng đã mất */
  await A.page.goto('/'); await expect.poll(() => B.page.evaluate(() => PBG.hen.html()), { timeout: 15000 }).toContain('chưa mở phòng'); expect(await B.page.evaluate(() => PBG.hen.html())).toContain('Nhắn tin'); khongLoi(A, B, C);
});

test('chỉ chơi với máy, đang ở phòng chờ hoặc đang xem: vẫn mời được như trước', async ({ ba }) => {
  test.slow(); const { A, B, C } = ba; await moPhong(A);
  await B.page.goto('/games/da-quy/'); await B.page.waitForSelector('#br-go', { timeout: 20000 }); await dismiss(B.page); await B.page.evaluate(() => document.querySelector('#br-go').click()); await B.page.waitForFunction(() => document.body.classList.contains('ingame'));
  await expect.poll(() => B.page.evaluate(() => PBG.van)).toBe(1); await expect(nut(A, B)).toHaveText('Mời chơi', { timeout: 15000 });
  await C.page.goto('/games/da-quy/#mk-CHO2'); await C.page.waitForSelector('#l-start', { timeout: 25000 }); await expect(nut(A, C)).toHaveText('Mời chơi', { timeout: 15000 }); await nut(A, B).click();
  const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }); await t.locator('button', { hasText: 'Vào chơi' }).click(); /* từ bản 624: đang dở ván (kể cả với máy) thì hỏi lại một câu trước khi sang phòng kia */ await B.page.locator('#pbg-toasts button', { hasText: 'Rời ván' }).click(); await B.page.waitForURL(/dao-khai-hoang/, { timeout: 15000 }); khongLoi(A, B, C);
});

test('tải lại trang giữa ván không bị coi là đã chơi xong', async ({ ba }) => {
  test.slow(); const { A, B, C } = ba; await vaoVan(C, B, 'da-quy'); await moPhong(A); await expect(nut(A, B)).toHaveText('Hẹn đấu', { timeout: 15000 }); await nut(A, B).click();
  await B.page.reload(); await B.page.waitForSelector('#j-go,#m-resume', { timeout: 20000 }); await dismiss(B.page); await A.page.waitForTimeout(4000); await expect(nut(A, B)).toHaveText('Đã hẹn'); await expect(B.page.locator('#pbg-hen')).toHaveCount(0);
  if (await B.page.locator('#j-go').count()) await B.page.click('#j-go'); else await B.page.locator('#m-resume').click(); await expect.poll(() => B.page.evaluate(() => PBG.van), { timeout: 30000 }).toBe(2);
  await A.page.waitForTimeout(3000); await expect(A.page.locator('#pbg-toasts', { hasText: 'chơi xong rồi' })).toHaveCount(0); khongLoi(A, B, C);
});

test('bản cũ và tab khác: chưa có cờ đang chơi thì chỉ hẹn; tab thứ hai vẫn báo đang chơi', async ({ ba }) => {
  test.slow(); const { A, B, C } = ba; await A.page.goto('/'); await A.page.waitForFunction(() => window.PBG && PBG.user && PBG.hen, null, { timeout: 20000 });
  expect(await A.page.evaluate(() => [{ game: 'Cờ Tỷ Phú · phòng AB12' }, { game: 'Cờ Tỷ Phú · đang xem', wt: 1 }, { game: 'Cờ Tỷ Phú' }, { game: 'Cờ Tỷ Phú · phòng AB12', pl: 0 }, { game: 'Cờ Tỷ Phú · phòng AB12', pl: 1 }, { game: 'Cờ Tỷ Phú · phòng AB12', pl: 2 }].map(o => PBG.dangChoi(o)))).toEqual([true, false, false, false, false, true]);
  await vaoVan(B, C, 'da-quy'); const hai = await B.ctx.newPage(); await hai.goto('/'); await hai.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); expect(await hai.evaluate(() => PBG.dangVan())).toBe(2);
  await expect.poll(() => A.page.evaluate(u => { const o = Object.values(PBG.online).find(x => x.uid === u); return o && o.pl; }, B.uid), { timeout: 15000 }).toBe(2);
  /* cùng tài khoản mở thêm web ở MÁY khác (không chung bộ nhớ): dòng online vẫn phải là "đang chơi" */
  const may2 = await ba.may('Lương', B.uid); await may2.page.goto('/'); await expect.poll(() => may2.page.evaluate(() => window.PBG && PBG.user && PBG.dangVan()).catch(() => 0), { timeout: 20000 }).toBe(2); await may2.page.evaluate(() => PBG.setGame('Sảnh')); await A.page.waitForTimeout(1500);
  expect(await A.page.evaluate(u => PBG.dangChoi(Object.values(PBG.online).find(x => x.uid === u)), B.uid)).toBe(true); khongLoi(A, B, C, may2);
});

for (const id of ['duong-ray-chau-au', 'duong-ray-bac-my']) test(`${id}: báo đúng đang chơi với người, với máy, hết ván`, async ({ ba }) => {
  test.slow(); const { A } = ba, p = A.page; await p.goto(`/games/${id}/`);
  await p.waitForFunction(() => { if (!window.PBG) return false; document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }); if (document.querySelector('#brr-ov.open [data-go]')) return true; const b = document.getElementById('startBtn'); if (b && b.offsetParent) b.click(); return false; }, null, { timeout: 40000, polling: 700 });
  await p.evaluate(() => document.querySelector('#brr-ov [data-go]').click()); await expect.poll(() => p.evaluate(() => PBG.van), { timeout: 20000 }).toBe(1);
  expect(await p.evaluate(() => { const m = NET.mode, g = NET.inGame, b = G.players[1].isBot, r = []; NET.mode = 'client'; NET.inGame = true; G.players[1].isBot = false; baoVan(); r.push(PBG.van); const ph = G.phase; G.phase = 'end'; baoVan(); r.push(PBG.van); G.phase = ph; NET.mode = m; NET.inGame = g; G.players[1].isBot = b; baoVan(); r.push(PBG.van); return r; })).toEqual([2, 0, 1]);
});
