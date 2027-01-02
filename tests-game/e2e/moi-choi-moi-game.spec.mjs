/* 02/01/2027, Phi: "bạn bè online nhìn thấy nhau trong tất cả game; người rảnh được mời, người đang chơi chỉ nhận lời hẹn; không nhảy nhầm phòng, nhầm game hay sang ván máy; bị văng thì về đúng ván".
   Đi hết một vòng đó ở TỪNG game chơi mạng, kể cả ba game không dùng core/table.js (hai Đường Ray, Rừng Tranh Bá). Ba người ở ba trình duyệt riêng, nối qua máy chủ tin nhắn giả. */
import { test as base, expect, gameIds, meta, prep, watch, dismiss, D3, Broker } from '../lib/fixtures.mjs';
const RAY = id => id.startsWith('duong-ray'), RTB = 'rung-tranh-ba', CODE = 'MOI7';
const test = base.extend({ ba: async ({ browser }, use, info) => { const broker = new Broker(), L = [];
  for (const [name, uid] of [['Phi', 'u_phi0001'], ['Lương', 'u_luong02'], ['Tùng', 'u_tung003']]) { const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await prep(ctx, { name, uid, broker, ls: { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_vag: '1' } }); const page = await ctx.newPage(), errors = watch(page); page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) broker.drop(page); }); L.push({ ctx, page, errors, ten: name, uid }); }
  await use(L); for (const x of L) await x.ctx.close(); } });
const nha = async x => { await x.page.goto('/'); await x.page.waitForFunction(() => window.PBG && PBG.user && PBG.hen && PBG.mq && PBG.mq.connected, null, { timeout: 25000 }); await dismiss(x.page); };
/* người kia trên danh sách online của mình */
const thay = (x, y) => x.page.evaluate(u => { const o = window.PBG && Object.values(PBG.online || {}).find(o => o.uid === u); return o ? { id: o.id, ban: !!PBG.dangChoi(o), code: o.code || '', gid: o.gid || '' } : null; }, y.uid).catch(() => null);
const o = async (x, id) => x.page.evaluate(([id, rtb]) => { if (!location.pathname.includes('/games/' + id + '/')) return { url: location.pathname };
  if (rtb) { const g = window.__game, N = g && g.NET; return N ? { code: N.code, mang: !!N.on, ghe: N.fac || null, choi: document.body.classList.contains('playing') && !!N.on && !!N.fac } : null; }
  if (id.startsWith('duong-ray')) return { code: NET.code, mang: NET.mode === 'host' || NET.mode === 'client', ghe: ME, choi: !!NET.inGame && ME >= 0 && !!G, nguoi: G ? G.players.filter(p => !p.isBot).length : 0 };
  const r = window.PBG && PBG.room, S = window.__v && __v.S; return { code: r && r.code, mang: Table.API.mode() === 'host' || Table.API.mode() === 'client', ghe: S ? __v.ME : null, choi: !!S && __v.ME >= 0, nguoi: S ? S.seats.filter(s => !s.bot).length : 0 }; }, [id, id === RTB]).catch(() => null);
/* nghe trạng thái ván của game dùng khung chung, không tự đánh hộ */
const nghe = x => x.ctx.addInitScript(() => { const h = setInterval(() => { const P = window.PBG; if (P && P.onState && !window.__v) { window.__v = {}; const f = P.onState; P.onState = s => { if (s && s.S) { __v.S = s.S; __v.ME = s.ME; } return f.call(P, s); }; clearInterval(h); } }, 5); });
/* bấm như người chơi cho tới khi ngồi trong phòng */
const vaoPhong = (x, id) => x.page.waitForFunction(rtb => { document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }); const hien = b => b && b.offsetWidth > 0 && !b.disabled;
  if (rtb) return !!(window.__game && __game.NET.room); const j = document.querySelector('#j-go'); if (hien(j)) { if (!window.__bj || Date.now() - __bj > 4000) { window.__bj = Date.now(); j.click(); } return false; }
  const d = [...document.querySelectorAll('#lobby .lbtns button')].find(b => b.textContent === 'Vào phòng'); if (hien(d)) { if (!window.__bj || Date.now() - __bj > 4000) { window.__bj = Date.now(); d.click(); } return false; }
  return typeof Table !== 'undefined' ? Table.API.mode() === 'client' : (0, eval)('NET.mode') === 'client'; }, id === RTB, { timeout: 60000, polling: 400 });

for (const id of gameIds().filter(i => meta(i).table || RAY(i) || i === RTB)) test(`${id}: thấy nhau, mời, vào đúng phòng, đang chơi thì chỉ hẹn, tải lại về đúng ván`, async ({ ba }) => {
  test.setTimeout(D3.has(id) || RAY(id) ? 300000 : 180000); const [A, B, C] = ba; for (const x of ba) await nghe(x); await nha(B); await nha(C);
  let code = CODE; if (id === RTB) { await A.page.goto(`/games/${id}/#go-create`); await A.page.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); code = await A.page.evaluate(() => __game.NET.code); } else { await A.page.goto(`/games/${id}/#mk-${CODE}`); await A.page.waitForSelector('#l-start', { timeout: 40000 }); } await dismiss(A.page);
  for (const [x, y] of [[A, B], [B, A], [C, A], [A, C]]) await expect.poll(async () => { const r = await thay(x, y); return r && r.ban === false; }, { timeout: 20000, message: `${x.ten} phải thấy ${y.ten} online và đang rảnh` }).toBe(true);
  /* mời người rảnh: có nút Vào chơi, bấm là sang đúng game, đúng phòng */
  const bid = (await thay(A, B)).id; expect(await A.page.evaluate(i => PBG.invite(i), bid)).toBe('invite'); const moi = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }); await expect(moi).toContainText(code, { timeout: 15000 });
  await moi.locator('button', { hasText: 'Vào chơi' }).click(); await B.page.waitForURL(u => u.pathname.includes(`/games/${id}/`), { timeout: 20000 }); await vaoPhong(B, id); await expect.poll(async () => (await o(B, id))?.code, { timeout: 20000, message: 'đúng mã phòng' }).toBe(code);
  if (id === RTB) { await A.page.evaluate(() => __game.NET.room.presence({ fac: 'cat', ft: Date.now() })); await B.page.evaluate(() => __game.NET.room.presence({ fac: 'vag', ft: Date.now() })); await A.page.waitForTimeout(2000); }
  else { if (meta(id).table) await expect(A.page.locator('#tb-box [data-lp=room]')).toContainText('Lương', { timeout: 20000 }); else await expect(A.page.locator('body')).toContainText('Lương', { timeout: 20000 }); for (let i = 2; i < (meta(id).min || 2); i++) await A.page.evaluate(() => document.querySelector('#tb-box [data-wr=add]').click()); }
  await A.page.waitForFunction(() => { const b = document.querySelector('#l-start, [data-m="n:start"]'); if (b && !b.disabled) { b.click(); return true; } return false; }, null, { timeout: 30000, polling: 400 });
  for (const x of [A, B]) await expect.poll(async () => { const r = await o(x, id); return r && r.choi && r.code === code && (r.nguoi ?? 2) === 2; }, { timeout: 90000, message: x.ten + ' phải ở trong ván mạng có hai người' }).toBe(true); const ghe = (await o(B, id)).ghe, url = B.page.url();
  /* người thứ ba: thấy cả hai đang chơi, gửi lời mời chỉ thành lời hẹn, Lương không có nút rời ván */
  for (const y of [A, B]) await expect.poll(async () => (await thay(C, y))?.ban, { timeout: 25000, message: `Tùng phải thấy ${y.ten} đang chơi` }).toBe(true);
  expect(await C.page.evaluate(i => PBG.invite(i), (await thay(C, B)).id)).toBe('hen'); await expect(B.page.locator('#pbg-toasts .pbg-t', { hasText: 'hẹn bạn chơi' })).toBeVisible({ timeout: 15000 }); await expect(B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' })).toHaveCount(0); expect(B.page.url()).toBe(url);
  /* bị văng: tải lại trang là về đúng game, đúng phòng, đúng ghế, vẫn là ván mạng */
  await B.page.reload(); await B.page.waitForTimeout(1200); await B.page.waitForFunction(() => { document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }); const b = ['#j-go', '#m-resume', '#resumeBtn', '[data-m="resume-online"]'].map(s => document.querySelector(s)).find(b => b && b.offsetWidth && !b.disabled) ; if (b && (!window.__bj || Date.now() - __bj > 6000)) { window.__bj = Date.now(); b.click(); }
    if (window.__game) return !!(__game.NET.on && __game.NET.fac && document.body.classList.contains('playing')); if (typeof Table !== 'undefined') return !!(window.__v && __v.S && __v.ME >= 0); return (0, eval)('!!(NET.inGame && ME>=0)'); }, null, { timeout: 90000, polling: 500 });
  const sau = await o(B, id); expect([sau.code, sau.mang, sau.ghe]).toEqual([code, true, ghe]); if (sau.nguoi !== undefined) expect(sau.nguoi).toBe(2);
  expect([...new Set(ba.flatMap(x => x.errors))]).toEqual([]);
});

/* Mạng chậm: web mất 9 giây mới nhận ra tài khoản. Lời mời đúng người không được báo "sai tài khoản". */
for (const id of ['da-quy', 'van-dong-vien', 'duong-ray-chau-au', 'duong-ray-bac-my', RTB]) test(`${id}: bấm Vào chơi lúc web nhận tài khoản chậm vẫn vào đúng phòng`, async ({ ba }) => {
  test.setTimeout(180000); const [A, B] = ba; await nha(B); let code = CODE; if (id === RTB) { await A.page.goto(`/games/${id}/#go-create`); await A.page.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); code = await A.page.evaluate(() => __game.NET.code); } else { await A.page.goto(`/games/${id}/#mk-${CODE}`); await A.page.waitForSelector('#l-start', { timeout: 40000 }); }
  await expect.poll(async () => !!(await thay(A, B)), { timeout: 20000 }).toBe(true); await A.page.evaluate(i => PBG.invite(i), (await thay(A, B)).id); const nut = B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' }); await nut.waitFor({ timeout: 15000 });
  await B.page.evaluate(() => localStorage.setItem('__mucham', '9000')); await nut.click(); await B.page.waitForURL(u => u.pathname.includes(`/games/${id}/`), { timeout: 20000 }); await vaoPhong(B, id); expect((await o(B, id)).code).toBe(code); await expect(B.page.locator('body')).not.toContainText('sai tài khoản'); expect([...A.errors, ...B.errors]).toEqual([]);
});

/* Đồng hồ máy Lương lệch giờ máy Phi (chỉnh tay, điện thoại cũ). Từ bản 624 lệch quá 30 giây là không thấy nhau, không thấy phòng, không nhận được lời mời. */
for (const lech of [-150, 150]) for (const id of ['da-quy', 'duong-ray-bac-my', RTB]) test(`${id}: đồng hồ lệch ${lech} giây vẫn thấy nhau, mời được, vào đúng phòng, không rớt`, async ({ ba }) => {
  test.setTimeout(200000); const [A, B] = ba; await nghe(A); await nghe(B); await B.ctx.addInitScript(d => { const N = Date.now.bind(Date), G = Date; window.Date = class extends G { constructor(...a) { a.length ? super(...a) : super(N() + d); } static now() { return N() + d; } }; }, lech * 1000);
  await nha(B); let code = CODE; if (id === RTB) { await A.page.goto(`/games/${id}/#go-create`); await A.page.waitForFunction(() => window.__game && __game.NET.room && __game.NET.code, null, { timeout: 60000 }); code = await A.page.evaluate(() => __game.NET.code); } else { await A.page.goto(`/games/${id}/#mk-${CODE}`); await A.page.waitForSelector('#l-start', { timeout: 40000 }); }
  for (const [x, y] of [[A, B], [B, A]]) await expect.poll(async () => !!(await thay(x, y)), { timeout: 40000, message: `${x.ten} phải thấy ${y.ten}` }).toBe(true);
  if (id !== RTB) await expect.poll(() => B.page.evaluate(c => Object.values(ROOMS).some(r => r.code === c), code), { timeout: 25000, message: 'danh sách phòng ở trang chủ phải có phòng này' }).toBe(true);
  expect(await A.page.evaluate(i => PBG.invite(i), (await thay(A, B)).id)).toBe('invite'); await B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' }).click({ timeout: 15000 }); await B.page.waitForURL(u => u.pathname.includes(`/games/${id}/`), { timeout: 20000 }); await vaoPhong(B, id); expect((await o(B, id)).code).toBe(code);
  /* qua vài nhịp báo có mặt: hai bên vẫn còn thấy nhau */ await A.page.waitForTimeout(28000); for (const [x, y] of [[A, B], [B, A]]) expect(await thay(x, y), `${x.ten} vẫn phải thấy ${y.ten}`).not.toBe(null);
  if (meta(id).table) await expect(A.page.locator('#tb-box [data-lp=room]')).toContainText('Lương'); else await expect(A.page.locator('body')).toContainText('Lương'); expect([...A.errors, ...B.errors]).toEqual([]);
});
