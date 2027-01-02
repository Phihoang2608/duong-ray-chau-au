/* 30/12: hai game Đường Ray có Thế chỗ máy và nút Sẵn sàng như các game khác (hai game này không dùng core/table.js).
   Mỗi người một trình duyệt riêng cỡ điện thoại, nối qua máy chủ tin nhắn giả. */
import { test as base, expect, prep, watch, dismiss, scanStable } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const ANH = fileURLToPath(new URL('../.out/visual/', import.meta.url)); fs.mkdirSync(ANH, { recursive: true });
const test = base.extend({
  mo: async ({ browser, broker }, use, info) => { const L = [];
    await use(async (name, uid, size = [390, 844]) => { const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 1000, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
      await prep(ctx, { name, uid, broker }); const page = await ctx.newPage(), errors = watch(page); page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) broker.drop(page); });
      const x = { ctx, page, errors, ten: name, uid }; L.push(x); return x; });
    for (const x of L) await x.ctx.close(); }
});
const chup = async (x, ten) => { await x.page.waitForTimeout(600); await x.page.screenshot({ path: ANH + 'ray-' + ten + '.png' }); };
const van = x => x.page.evaluate(() => ({ mode: NET.mode, me: ME, ph: G && G.phase, inGame: NET.inGame, ghe: G ? G.players.map(p => ({ ten: p.name, may: !!p.isBot, diem: p.score, toa: p.trains, ve: p.tickets.length, bai: Object.values(p.hand).reduce((a, b) => a + b, 0) })) : [] }));
const bam = (x, sel) => x.page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error('không thấy ' + s); b.click(); }, sel);
/* bàn chơi phải lộ ra: không bị phòng chờ che */
const thayBan = async x => { await expect(x.page.locator('#lroom')).toHaveCount(0, { timeout: 15000 }); await expect(x.page.locator('#lobby')).toBeHidden(); await expect.poll(() => x.page.evaluate(() => { const r = document.getElementById('mapWrap').getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * .4); return !t ? 'trống' : t.closest('#mapWrap,#modal,#tkPick') ? 'bàn' : (t.id || t.className || t.tagName) + ''; }), { timeout: 15000, message: 'màn xúc xắc đầu ván tự tắt sau vài giây, sau đó phải thấy bàn' }).toBe('bàn'); };
const khongLoi = (...L) => expect([...new Set(L.flatMap(x => x.errors))]).toEqual([]);
async function phong(A, id, code, may) { await A.page.goto(`/games/${id}/#mk-${code}`); await A.page.waitForSelector('#l-start', { timeout: 30000 }); await dismiss(A.page); for (let i = 0; i < may; i++) { await bam(A, '[data-wr=add]'); await A.page.waitForTimeout(250); } }
async function vao(B, id, code) { await B.page.goto(`/games/${id}/#p-${code}`); await B.page.waitForSelector('#joinName', { timeout: 30000 }); await dismiss(B.page); await B.page.fill('#joinName', B.ten); await B.page.evaluate(() => [...document.querySelectorAll('#lobby .lbtns button')].find(b => b.textContent === 'Vào phòng').click()); }
/* chọn vé đầu ván cho ghế của mình như người chơi bấm */
const chonVe = x => x.page.evaluate(() => { if (G && ME >= 0 && G.phase === 'pick' && G.initial[ME]) doAction({ t: 'init', idx: [0, 1] }); });
const batDau = async A => { await bam(A, '#l-start'); await A.page.waitForFunction(() => NET.inGame && G && G.players.length > 1, null, { timeout: 20000 }); };

for (const id of ['duong-ray-chau-au', 'duong-ray-bac-my']) {
  test(`${id}: người vào sau thế chỗ máy, nhận đúng bài vé điểm, chủ phòng không bị văng, ván chạy tiếp`, async ({ mo }) => {
    test.slow(); const A = await mo('Phi', 'u_phi0001'), B = await mo('Lương', 'u_luong02'); await phong(A, id, 'RAY2', 2); await batDau(A); await chonVe(A);
    await vao(B, id, 'RAY2'); await expect(B.page.locator('#dr-sit')).toHaveText('Thế chỗ', { timeout: 20000 }); await thayBan(B);
    await expect(B.page.locator('#modal')).not.toContainText('Bạn là người chơi nào?'); if (id.endsWith('au')) await chup(B, '1-dang-xem-co-nut-the-cho');
    expect((await scanStable(B.page)).filter(s => /dr-sit|nvHome|mnBtn|chatBtn/.test(s))).toEqual([]);
    await B.page.click('#dr-sit'); await expect(B.page.locator('#modal')).toContainText('Ngồi thế chỗ máy'); await expect(B.page.locator('#modal [data-sit]')).toHaveCount(2); if (id.endsWith('au')) await chup(B, '2-chon-ghe');
    const truoc = await A.page.evaluate(() => { const p = G.players[1]; return { ten: p.name, ve: p.tickets.slice(), pid: p.pid }; });
    await B.page.click('#modal [data-sit="1"]'); await expect.poll(async () => (await van(B)).me, { timeout: 15000 }).toBe(1);
    const a = await van(A), b = await van(B); expect(a.mode).toBe('host'); expect(a.me).toBe(0); expect(a.inGame).toBe(true); expect(a.ghe[1]).toMatchObject({ ten: 'Lương', may: false }); expect(a.ghe[2].may).toBe(true); expect(b.ghe[1]).toEqual(a.ghe[1]);
    expect(await B.page.evaluate(() => G.players[1].tickets)).toEqual(truoc.ve); await expect(B.page.locator('#dr-sit')).toHaveCount(0); await expect(B.page.locator('#hand')).toBeVisible(); await thayBan(B); if (id.endsWith('au')) await chup(B, '3-da-ngoi');
    /* người mới ngồi đi được, và ván đi hết một vòng */
    await expect.poll(async () => { for (const x of [A, B]) await x.page.evaluate(() => { if (G.phase === 'play' && G.cur === ME && !G.pending && !G.tunnel && !UIS.waiting) doAction({ t: 'deck' }); }); return A.page.evaluate(() => G.log.filter(l => /Lương/.test(l.msg) && !/thế chỗ/.test(l.msg)).length); }, { timeout: 60000, intervals: [500] }).toBeGreaterThan(0);
    /* tải lại trang: về đúng ghế */
    await B.page.goto('about:blank'); await B.page.waitForTimeout(500); await vao(B, id, 'RAY2'); await expect.poll(async () => (await van(B)).me, { timeout: 40000 }).toBe(1); await thayBan(B); khongLoi(A, B);
  });

  test(`${id}: hết ván không ai bị kéo vào ván mới, chỉ người bấm Sẵn sàng mới vào`, async ({ mo }) => {
    test.slow(); const A = await mo('Phi', 'u_phi0001'), B = await mo('Lương', 'u_luong02'), C = await mo('Tùng', 'u_tung003', [1366, 768]);
    await phong(A, id, 'RAY3', 1); await vao(B, id, 'RAY3'); await vao(C, id, 'RAY3'); await expect(A.page.locator('#lroom')).toContainText('Tùng', { timeout: 20000 }); await expect(A.page.locator('#lroom')).toContainText('Lương');
    /* ván đầu tiên của phòng: không cần Sẵn sàng */
    await expect(B.page.locator('#l-ready')).toHaveCount(0); await batDau(A); for (const x of [B, C]) await expect.poll(async () => (await van(x)).me, { timeout: 15000 }).toBeGreaterThan(0);
    await A.page.evaluate(() => { G.initial = {}; endGame(); afterChange(); }); for (const x of [B, C]) await expect.poll(async () => (await van(x)).ph, { timeout: 15000 }).toBe('end');
    await A.page.evaluate(() => { hideModal(); hostBackToLobby(); });
    for (const x of [B, C]) { await expect(x.page.locator('#l-ready')).toHaveText('Sẵn sàng vào ván mới', { timeout: 15000 }); expect((await van(x)).inGame).toBe(false); }
    if (id.endsWith('au')) await chup(B, '4-san-sang-khach'); await bam(B, '#l-ready'); await expect(B.page.locator('#l-ready')).toHaveText('Đã sẵn sàng ✓');
    await expect(A.page.locator('#l-note')).toContainText('1/2 người đã bấm Sẵn sàng', { timeout: 10000 }); await expect(A.page.locator('#lroom')).toContainText('Chưa sẵn sàng'); if (id.endsWith('au')) await chup(A, '5-san-sang-chu-phong');
    /* bấm lần một: nhắc còn người chưa sẵn sàng, chưa bắt đầu */
    await bam(A, '#l-start'); await A.page.waitForTimeout(700); expect((await van(A)).inGame).toBe(false); await bam(A, '#l-start'); await A.page.waitForFunction(() => NET.inGame, null, { timeout: 10000 });
    await expect.poll(async () => (await van(B)).me, { timeout: 15000 }).toBe(1); await expect.poll(async () => (await van(C)).inGame, { timeout: 15000 }).toBe(true);
    const g = await van(A); expect(g.ghe.map(p => p.may)).toEqual([false, false, true]); expect((await van(C)).me).toBe(-1); /* Tùng chỉ xem, và có thể thế chỗ máy bất cứ lúc nào */
    await expect(C.page.locator('#dr-sit')).toHaveText('Thế chỗ'); for (const x of [A, B, C]) await thayBan(x); expect(await C.page.locator('#dr-sit').evaluate(b => getComputedStyle(b).backgroundColor)).toBe('rgb(247, 183, 51)'); await expect(C.page.locator('#modal')).not.toContainText('Bạn là người chơi nào?'); if (id.endsWith('au')) await chup(C, '6-may-tinh-dang-xem');
    await bam(C, '#dr-sit'); await bam(C, '#modal [data-sit]'); await expect.poll(async () => (await van(C)).me, { timeout: 15000 }).toBe(2); expect((await van(A)).ghe.some(p => p.may)).toBe(false); khongLoi(A, B, C);
  });
}
test('Đường Ray: đang xem ở trang chủ thì Thế chỗ ngay trong ván; ván chơi với máy và ván của chính mình thì không có nút', async ({ mo }) => {
  test.slow(); const id = 'duong-ray-chau-au', A = await mo('Phi', 'u_phi0001'), B = await mo('Lương', 'u_luong02'), D = await mo('Phi', 'u_phi0001', [844, 390]); await phong(A, id, 'RAY4', 3); await batDau(A); await chonVe(A);
  await D.page.goto(`/games/${id}/#s-RAY4`); await D.page.waitForFunction(() => XR.v && NET.inGame, null, { timeout: 30000 }); await D.page.waitForTimeout(1500); await expect(D.page.locator('#dr-sit')).toHaveCount(0);
  await B.page.goto(`/games/${id}/#s-RAY4`); await B.page.waitForFunction(() => XR.v && NET.inGame, null, { timeout: 30000 }); await dismiss(B.page); await expect(B.page.locator('#dr-sit')).toHaveText('Thế chỗ', { timeout: 10000 }); await chup(B, '7-xem-tu-trang-chu');
  await bam(B, '#dr-sit'); await expect(B.page.locator('#modal')).toContainText('Ngồi thế chỗ máy', { timeout: 30000 }); await bam(B, '#modal [data-sit]'); await expect.poll(async () => (await van(B)).me, { timeout: 15000 }).toBeGreaterThan(0); await thayBan(B); await chup(B, '8-da-ngoi-tu-trang-chu');
  const a = await van(A); expect(a).toMatchObject({ mode: 'host', me: 0, inGame: true }); expect(await B.page.evaluate(() => document.body.classList.contains('xem'))).toBe(false);
  /* bấm Đi lại sau khi có người thế chỗ: ghế vẫn là của người thật */
  expect(await A.page.evaluate(() => { const i = G.players.findIndex((p, k) => k && !p.isBot); return (G.hist || []).every(h => !JSON.parse(h.st).players[i].isBot); })).toBe(true); khongLoi(A, B, D);
});
test('Đường Ray: hai người giành một ghế máy thì chỉ một người được, người kia vẫn xem', async ({ mo }) => {
  test.slow(); const id = 'duong-ray-bac-my', A = await mo('Phi', 'u_phi0001'), B = await mo('Lương', 'u_luong02'), C = await mo('Tùng', 'u_tung003', [360, 640]); await phong(A, id, 'RAY5', 1); await batDau(A); await chonVe(A);
  for (const x of [B, C]) { await vao(x, id, 'RAY5'); await expect(x.page.locator('#dr-sit')).toBeVisible({ timeout: 20000 }); await bam(x, '#dr-sit'); }
  await Promise.all([B, C].map(x => bam(x, '#modal [data-sit]'))); await A.page.waitForTimeout(4000);
  const L = [(await van(B)).me, (await van(C)).me].sort(); expect(L).toEqual([-1, 1]); expect((await van(A)).ghe).toHaveLength(2); for (const x of [B, C]) await expect(x.page.locator('#dr-sit')).toHaveCount(0); khongLoi(A, B, C);
});

/* 02/01/2027: nút vẽ trước khi đăng nhập xong thì không được soát lại (bản 634: 2/10 lần). Dựng lại đúng thứ tự đó trong trang để lần nào cũng gặp. */
test('Đường Ray: xem ván của chính mình mà đăng nhập xong muộn: nút Thế chỗ phải tự mất', async ({ mo }) => {
  test.slow(); const id = 'duong-ray-chau-au', A = await mo('Phi', 'u_phi0001'), D = await mo('Phi', 'u_phi0001', [844, 390]); await phong(A, id, 'RAY6', 2); await batDau(A); await chonVe(A);
  await D.page.goto(`/games/${id}/#s-RAY6`); await D.page.waitForFunction(() => XR.v && NET.inGame && PBG.user, null, { timeout: 30000 });
  await D.page.evaluate(() => { window.__u = PBG.user; PBG.user = null; sitBar(); }); await expect(D.page.locator('#dr-sit')).toHaveCount(1);
  await D.page.evaluate(() => { PBG.user = window.__u; window.dispatchEvent(new Event('pbg-auth')); }); await expect(D.page.locator('#dr-sit')).toHaveCount(0); khongLoi(A, D);
});
