/* Thông báo: tin về trò chơi trong chuông, công tắc riêng, lời mời bật, thông báo đẩy, và luật chống báo dồn của máy chủ thông báo. */
const fs = require('fs'), path = require('path');
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C; const G = path.join(__dirname, '..');
const TIN = [
  { id: 'a', at: new Date(Date.now() - 3600e3).toISOString(), k: 'moi', g: 'bon-mau', t: 'Bốn Màu', b: 'Tin thử một' },
  { id: 'b', at: new Date(Date.now() - 2 * 864e5).toISOString(), k: 'capnhat', g: '', t: 'Tin chung', b: 'Tin thử hai' },
  { id: 'mai', at: new Date(Date.now() + 864e5).toISOString(), k: 'moi', g: 'poker', t: 'Tin hẹn giờ', b: '' },
  { id: 'het', at: new Date(Date.now() - 864e5).toISOString(), end: new Date(Date.now() - 3600e3).toISOString(), k: 'sukien', g: 'poker', t: 'Tin hết hạn', b: '' }];
const giaTin = (ctx, tin = TIN) => ctx.route('**/tin-tuc.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ tin }) }));
const chuong = p => p.locator('#mbBell:visible,#topBellBtn:visible').first();
const soTin = p => expect.poll(() => p.evaluate(() => window.PBG && PBG.news ? PBG.news.unread() : -1).catch(() => -1), { timeout: 20000 });
/* tải lại trang rồi chờ file tin về và được đọc xong: kiểm "không có tin" trước lúc đó thì lúc nào cũng đúng */
const taiLaiCoTin = async p => { const v = p.waitForResponse(/\/tin-tuc\.json/); await p.reload(); await (await v).finished(); await ngu(500); };
/* máy chủ thông báo giả: chỉ trả khóa công khai */
const KHOA = 'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM';
const mayChuSong = ctx => ctx.route('https://1van-push.phialeister.workers.dev/**', r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ key: KHOA, ok: true }) }));
test.use({ serviceWorkers: 'block' });

test('chuông: khách chưa đăng nhập thấy tin về trò chơi, mở ra là hết số, không lẫn tin hẹn giờ và tin hết hạn', async ({ page, context }) => {
  await giaTin(context); await page.goto('/index.html'); await soTin(page).toBe(2); await cham(page, chuong(page)); const o = page.locator('#pbg-notes');
  await expect(o).toContainText('Bốn Màu'); await expect(o).toContainText('Tin chung'); await expect(o).not.toContainText('Tin hẹn giờ'); await expect(o).not.toContainText('Tin hết hạn'); await soTin(page).toBe(0);
  await expect(o.locator('.nf')).toHaveCount(0);   /* máy chủ thông báo chưa chạy: không mời bật */
  const k = await o.evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && e.scrollWidth <= e.clientWidth; }); expect(k, 'bảng nằm gọn trong màn hình').toBe(true);
  await taiLaiCoTin(page); await soTin(page).toBe(0); expect(page.loi).toEqual([]); });

test('chuông: chạm vào tin là mở đúng game; Xóa hết thì tin không hiện lại', async ({ page, context }) => {
  await giaTin(context); await page.goto('/index.html'); await soTin(page).toBe(2); await cham(page, chuong(page)); await cham(page, '#pbg-notes [data-clr]'); await expect(page.locator('#pbg-notes .nw')).toHaveCount(0); await taiLaiCoTin(page); await cham(page, chuong(page)); await expect(page.locator('#pbg-notes')).toBeVisible(); await expect(page.locator('#pbg-notes .nw')).toHaveCount(0);
  await page.evaluate(() => { localStorage.removeItem('pbg-news-clr'); localStorage.removeItem('pbg-news-seen'); }); await page.reload(); await soTin(page).toBe(2); await cham(page, chuong(page)); await cham(page, page.locator('#pbg-notes a.nw').first()); await page.waitForURL(/\/games\/bon-mau\//); });

test('chuông: nhiều người vào web liên tục thì tin trò chơi vẫn đứng yên một chỗ, lời mời chơi vẫn ở trên cùng', async ({ page, context }) => {
  await giaTin(context); await page.goto('/index.html'); await soTin(page).toBe(2); await cham(page, chuong(page)); const tin = page.locator('#pbg-notes a.nw').first(); const y = async () => (await tin.boundingBox()).y; await ngu(600); /* bảng mở dần ra, chờ xong mới đo */ const truoc = await y(); await tin.evaluate(e => { e.dataset.dau = '1'; });
  await page.evaluate(() => { for (let i = 0; i < 8; i++) PBG.note({ av: '', html: '<b>Khach thu</b> vừa vào web', k: 'on' }); }); expect(Math.abs(await y() - truoc)).toBeLessThan(2); expect(await tin.getAttribute('data-dau'), 'bảng không bị vẽ lại lúc đang mở').toBe('1');
  await page.evaluate(() => PBG.note({ av: '', html: '<b>Ban thu</b> mời bạn chơi', k: 'inv', link: '#' })); await expect(page.locator('#pbg-notes')).toContainText('Vừa online'); expect(await y(), 'lời mời nằm trên tin trò chơi').toBeGreaterThan(truoc + 20); });

test('file tin hỏng hoặc mất mạng: chuông vẫn mở được', async ({ page, context }) => {
  /* chuông luôn có mục Mỗi giờ một trò (goi-y.spec.js thử riêng); ở đây coi như người chơi đã Xóa hết mục đó để vẫn kiểm được trạng thái trống */ await context.addInitScript(() => localStorage.setItem('pbg-gy-clr', '9e15'));
  await page.routeWebSocket(/\/mqtt/, () => {}); /* không ai online: các bài chạy song song dùng chung máy chủ phòng thử, khách của bài khác vào sẽ thành dòng "vừa vào web" */ await context.route('**/tin-tuc.json', r => r.fulfill({ contentType: 'application/json', body: '{"tin":[null,{"id":1},{"t":"x","at":"sai","id":"z"}' })); await page.goto('/index.html'); await soTin(page).toBe(0); await cham(page, chuong(page)); await expect(page.locator('#pbg-notes')).toContainText('Chưa có thông báo nào'); await cham(page, '#pbg-notes [data-x]'); await expect(page.locator('#pbg-notes')).toBeHidden(); expect(page.loi).toEqual([]); });

/* app đã cài, đã đăng nhập, chưa cho phép thông báo (Playwright không cài app thật được nên giả chế độ standalone và quyền) */
const APP = () => { const o = window.matchMedia; window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} } : o.call(window, q);
  window.__quyen = 'default'; const N = function () {}; Object.defineProperty(N, 'permission', { get: () => window.__quyen }); N.requestPermission = async () => (window.__quyen = 'granted'); Object.defineProperty(window, 'Notification', { configurable: true, value: N }); if (!('PushManager' in window)) window.PushManager = function () {}; };
test('máy chủ thông báo đang chạy: chuông có dòng Bật thông báo, bảng mở được và đóng được; đã chặn thì không mời', async ({ page, context }) => {
  await context.addInitScript(APP); await mayChuSong(context); await giaTin(context); await page.goto('/index.html'); await soTin(page).toBe(2); expect(await page.evaluate(() => PBG.push.supported)).toBe(true); await cham(page, chuong(page)); await cham(page, '#pbg-notes .nf button');
  await expect(page.locator('#pbg-push')).toContainText('Đăng nhập'); await expect(page.locator('#pbg-notes')).toBeHidden(); await cham(page, '#pbg-push .x'); await expect(page.locator('#pbg-push')).toHaveCount(0); await page.evaluate(() => { window.__quyen = 'denied'; }); await cham(page, chuong(page)); await ngu(800); await expect(page.locator('#pbg-notes .nf')).toHaveCount(0); expect(page.loi).toEqual([]); });

test('app vừa cài: lời mời bật hiện ở trang chủ sau khi đăng nhập, không che thanh dưới, Để sau thì thôi 7 ngày, không hiện trong game', async ({ page, context }, info) => {
  test.skip(!/android|iphone|may-tinh/.test(info.project.name)); await context.addInitScript(APP); await mayChuSong(context); await giaTin(context); const tk = await C.taoTK('App Moi'); await C.dangNhap(page, tk, '/index.html');
  const m = page.locator('#pbg-pa'); await expect(m).toBeVisible({ timeout: 25000 }); await C.donBang(page); expect((await C.trung(m.locator('.go'))).ok).toBe(true); const che = await page.evaluate(() => { const a = document.getElementById('pbg-pa').getBoundingClientRect(); return [...document.querySelectorAll('.mobile-dock button')].filter(b => b.offsetParent).some(b => { const r = b.getBoundingClientRect(); return r.top < a.bottom && r.bottom > a.top && r.left < a.right && r.right > a.left; }); }); expect(che, 'lời mời đè thanh dưới').toBe(false);
  await cham(page, m.locator('.no')); await expect(m).toHaveCount(0); await page.reload(); await C.daVao(page, tk.uid); await ngu(9000); await expect(m).toHaveCount(0);
  await page.evaluate(() => localStorage.removeItem('pbg-push-ask')); await page.goto('/games/da-quy/'); await C.daVao(page, tk.uid); await ngu(8000); await expect(m).toHaveCount(0); expect(page.loi).toEqual([]); });

test('bảng thông báo: tắt riêng tin trò chơi, các loại khác giữ nguyên, máy chủ nhận đúng', async ({ page, context }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name)); await context.addInitScript(APP); await context.addInitScript(() => { window.__quyen = 'granted'; localStorage.setItem('pbg-push-on', '1'); }); await mayChuSong(context); const gui = []; page.on('request', r => { if (r.method() === 'POST' && /\/push\/state/.test(r.url())) gui.push(JSON.parse(r.postData())); });
  const tk = await C.taoTK('Tat Tin'); await C.dangNhap(page, tk, '/index.html'); await C.donBang(page); await page.evaluate(() => PBG.push.open()); const n = page.locator('#pbg-push input[data-k="news"]'); await expect(n).toBeChecked(); await cham(page, n); await expect(n).not.toBeChecked(); await expect(page.locator('#pbg-push input[data-k="invite"]')).toBeChecked();
  await expect.poll(() => gui.some(g => g.prefs && g.prefs.news === 0 && g.prefs.invite === undefined)).toBe(true); });

test.describe('không cần trình duyệt', () => { test.beforeEach(({}, info) => { test.skip(info.project.name !== 'may-tinh'); });
  test('tin-tuc.json: đúng mẫu, không trùng mã, game có thật, không đẩy tin game đang khóa thử nghiệm', () => {
    const j = JSON.parse(fs.readFileSync(path.join(G, 'tin-tuc.json'), 'utf8')), beta = /games:\[([^\]]*)\]/.exec(fs.readFileSync(path.join(G, 'core/beta.js'), 'utf8'))[1]; const ids = j.tin.map(x => x.id); expect(new Set(ids).size).toBe(ids.length);
    for (const x of j.tin) { expect(x.id, 'mã').toMatch(/^[\w-]{1,40}$/); expect(x.at, x.id).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+07:00$/); expect(['moi', 'capnhat', 'sukien']).toContain(x.k); expect(x.t.length).toBeGreaterThan(0); expect(x.t.length).toBeLessThanOrEqual(60); expect((x.b || '').length).toBeLessThanOrEqual(100); expect(JSON.stringify(x)).not.toMatch(/https?:/); if (x.g) { expect(fs.existsSync(path.join(G, 'games', x.g, 'assets/thumb.jpg')), x.g).toBe(true); expect(beta.includes("'" + x.g + "'") && !!x.push, x.g + ' đang khóa thử nghiệm').toBe(false); } } });

  test('máy chủ: chỉ đẩy tin được phép, tối đa 1 tin/ngày và 3 tin/tuần, không gửi ban đêm, tôn trọng công tắc', async () => {
    const { cleanNews, pickNews, remind } = await import(path.join(G, 'push-server/src/index.js')); const T = Date.parse('2026-12-28T12:00:00+07:00'), H = 3600e3, D = 864e5; const tin = (id, gio, them) => Object.assign({ id, at: new Date(T - gio * H).toISOString(), k: 'moi', g: 'bon-mau', t: 'Game ' + id, b: 'x', push: 1 }, them);
    const l = cleanNews({ tin: [tin('cu', 50), tin('khongday', 1, { push: 0 }), tin('mai', -5), tin('het', 2, { end: new Date(T - H).toISOString() }), tin('b', 5), tin('a', 1), tin('xau', 1, { id: '../x' }), null] }, T); expect(l.map(x => x.id)).toEqual(['a', 'b']);
    const u = o => Object.assign({ seen: T - 5 * H, prefs: {}, sent: {}, news: [] }, o); const m = pickNews(u(), l, T); expect(m).toMatchObject({ k: 'news', id: 'a', u: 'games/bon-mau/', im: 'bon-mau' });
    expect(pickNews(u({ prefs: { news: 0 } }), l, T)).toBe(null); expect(pickNews(u({ prefs: { gift: 0 } }), l, T)).not.toBe(null); expect(pickNews(u({ seen: T - 60e3 }), l, T), 'đang mở app').toBe(null);
    expect(pickNews(u({ sent: { gift: 1, streak: 1 } }), l, T), 'đủ 2 lời nhắc').toBe(null); expect(pickNews(u({ sent: { gift: 1, 'sched:AB': 1 } }), l, T)).not.toBe(null); expect(pickNews(u({ news: [{ id: 'z', t: T - 2 * H }] }), l, T), 'hôm nay đã có tin').toBe(null);
    expect(pickNews(u({ news: [{ id: 'a', t: T - D }] }), l, T).id).toBe('b'); expect(pickNews(u({ news: [1, 2, 3].map(i => ({ id: 'n' + i, t: T - i * D })) }), l, T), 'đủ 3 tin trong tuần').toBe(null);
    for (const [gio, co] of [['08:59', 0], ['09:00', 1], ['20:59', 1], ['21:00', 0], ['23:30', 0]]) { const t = Date.parse('2026-12-28T' + gio + ':00+07:00'); expect(!!pickNews(u({ seen: t - 5 * H }), l, t), gio).toBe(!!co); }
    const q = { uid: 'x', seen: T - 5 * H, st: { gift: '2026-12-27', s: 0 }, st_t: T, prefs: {} }; expect(remind(Object.assign({ sent: { news: 1 } }, q), T).length, 'có tin rồi vẫn còn 1 lời nhắc').toBe(1); expect(remind(Object.assign({ sent: { news: 1, chest: 1 } }, q), T).length).toBe(0); });

  test('máy chủ chạy trọn một lượt: tin tới đúng máy đã bật, giải mã được, không gửi lại, người tắt thì không nhận', async () => {
    const { taoMayChu } = require('./lib/may-chu-day'); const goc = Date.now, D = 864e5; let t = Date.parse('2026-12-28T10:00:00+07:00'); Date.now = () => t; try {
      const tin = { v: { tin: [{ id: 't1', at: '2026-12-28T09:30:00+07:00', k: 'moi', g: 'bon-mau', t: 'Game mới: Bốn Màu', b: 'Vào thử 1 ván', push: 1 }, { id: 't0', at: '2026-12-28T09:00:00+07:00', k: 'capnhat', g: '', t: 'Chỉ nằm trong chuông', b: '' }] } }; const m = await taoMayChu(tin);
      const st = { gift: '2026-12-28', cd: '2026-12-28' }; for (const [u, pf] of [['bat', {}], ['tat', { news: 0 }]]) { const x = await m.themMay('https://day.test/' + u + '-0123456789'); expect((await m.goi('/push/sub', u, { sub: x.sub, name: u, prefs: pf, st })).ok).toBe(true); }
      expect(await m.luot(), 'vừa mở app: chưa báo').toBe(0); t += 45 * 60e3; expect(await m.luot()).toBe(1); expect(m.hopThu.length).toBe(1); expect(m.hopThu[0].ep).toContain('/bat-'); expect(m.hopThu[0].tin).toEqual({ t: 'Game mới: Bốn Màu', b: 'Vào thử 1 ván', u: 'games/bon-mau/', k: 'news', g: 'news-t1', im: 'bon-mau' });
      for (let i = 0; i < 8; i++) { t += 15 * 60e3; await m.luot(); } expect(m.hopThu.length, 'không gửi lại').toBe(1);
      tin.v.tin.unshift({ id: 't2', at: '2026-12-28T12:00:00+07:00', k: 'moi', g: 'poker', t: 'Tin thứ hai', b: '', push: 1 }); await m.luot(); expect(m.hopThu.length, 'mỗi ngày 1 tin').toBe(1); t = Date.parse('2026-12-29T08:45:00+07:00'); await m.goi('/push/state', 'bat', { st: { gift: '2026-12-29', cd: '2026-12-29' } }); t += 30 * 60e3; await m.luot(); expect(m.hopThu.map(x => x.tin.g)).toEqual(['news-t1', 'news-t2']);
      tin.v = 'hỏng'; t += D; await m.luot();   /* web hỏng: không vỡ lượt nhắc */ expect(m.hopThu.filter(x => x.tin.k === 'news').length).toBe(2);
      const n0 = m.hopThu.length; await m.goi('/push/send', 'tat', { to: ['bat'], k: 'invite', d: { title: 'Cờ Tỷ Phú', link: 'https://1vanbgvn.com/games/co-ty-phu/#p-AB12', code: 'AB12' } }); await m.chayHang(); expect(m.hopThu.length).toBe(n0 + 1); expect(m.hopThu[n0].tin).toMatchObject({ k: 'invite', t: 'tat rủ bạn chơi Cờ Tỷ Phú', u: 'games/co-ty-phu/#p-AB12' });
      m.dat(410); await m.goi('/push/send', 'tat', { to: ['bat'], k: 'turn', d: { title: 'Cờ Tỷ Phú', code: 'AB12' } }); await m.chayHang(); expect(m.db.prepare("SELECT count(*) n FROM subs WHERE uid='bat'").get().n, 'máy đã gỡ app thì bỏ đăng ký').toBe(0);
    } finally { Date.now = goc; } });
});

/* thông báo thật do service worker hiện ra (chỉ Chromium cho phép bắn thử gói đẩy) */
test.describe('service worker', () => { test.use({ serviceWorkers: 'allow', permissions: ['notifications'] });
  test('gói đẩy tới service worker: hiện đúng chữ, có ảnh game; đăng tin mới không làm hiện "Đã có bản mới"', async ({ page, context }, info) => {
    test.skip(!/android|may-tinh/.test(info.project.name)); const W = 'http://localhost:8791'; const cdp = await context.newCDPSession(page); let dk = null; cdp.on('ServiceWorker.workerRegistrationUpdated', e => e.registrations.forEach(r => { if (!r.isDeleted) dk = r.registrationId; })); await cdp.send('ServiceWorker.enable');
    await page.goto(W + '/index.html'); await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await expect.poll(() => dk, { timeout: 15000 }).not.toBe(null);
    /* Chromium không màn hình không có khay thông báo: ghi lại đúng lời gọi showNotification của sw.js */ const sw = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker'); await sw.evaluate(() => { self.__tb = []; self.registration.showNotification = async (t, o) => { self.__tb.push({ t, b: o.body, tag: o.tag, u: o.data.u, im: o.image || '', ic: o.icon }); }; }); const thay = () => sw.evaluate(() => self.__tb);
    const ban = d => cdp.send('ServiceWorker.deliverPushMessage', { origin: W, registrationId: dk, data: JSON.stringify(d) });
    await ban({ t: 'Game mới: Bốn Màu', b: 'Vào thử 1 ván', u: 'games/bon-mau/', k: 'news', g: 'news-t1', im: 'bon-mau' }); await expect.poll(async () => (await thay()).length, { timeout: 10000 }).toBe(1); expect((await thay())[0]).toEqual({ t: 'Game mới: Bốn Màu', b: 'Vào thử 1 ván', tag: 'news-t1', u: 'games/bon-mau/', im: W + '/games/bon-mau/assets/thumb.jpg', ic: W + '/pwa/icon-192.png' });
    await ban({ t: 'x', b: '', k: 'news', g: 'news-t2', im: '../../a' }); await expect.poll(async () => (await thay()).length).toBe(2); expect((await thay())[1].im).toBe('');
    /* tin-tuc.json đổi nội dung: lấy bản mới ngay, không báo cập nhật web */ await page.reload(); await page.evaluate(() => { window.__nv = 0; navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.t === 'nv') window.__nv++; }); }); const c = await page.evaluate(async () => { const k = (await caches.keys()).find(x => /^pbg-v/.test(x)); await (await caches.open(k)).put(new URL('/tin-tuc.json', location.href).href, new Response('{"tin":[]}', { headers: { 'content-type': 'application/json' } })); const j = await (await fetch('/tin-tuc.json')).json(); await new Promise(r => setTimeout(r, 1200)); return { n: j.tin.length, nv: window.__nv }; }); expect(c.n).toBeGreaterThan(0); expect(c.nv).toBe(0); });
});
