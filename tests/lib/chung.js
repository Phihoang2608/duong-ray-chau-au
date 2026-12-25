/* Đồ dùng chung cho mọi bài thử. Chạm = chạm thật (touchscreen.tap) đúng tọa độ, sau khi kiểm bằng elementFromPoint; không gọi element.click(). */
const base = require('@playwright/test'), fs = require('fs'), path = require('path');
const AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080/v1/projects/demo-1van/databases/(default)/documents';
const CHU = { authorization: 'Bearer owner', 'content-type': 'application/json' };
const GOC = path.resolve(process.env.WEB === 'cu' && process.env.WEB_CU ? process.env.WEB_CU : path.join(__dirname, '..', '..'));
/* danh sách game đọc từ THƯ MỤC games/, thêm game mới là tự được thử */
const GAMES = fs.readdirSync(path.join(GOC, 'games')).filter(g => fs.existsSync(path.join(GOC, 'games', g, 'index.html'))).sort();
const ngu = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Firestore qua REST của emulator ---------- */
const ma = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === 'string' ? { stringValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(ma) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ma(x)])) } };
const giai = v => 'nullValue' in v ? null : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'stringValue' in v ? v.stringValue : 'timestampValue' in v ? { gio: v.timestampValue } : 'arrayValue' in v ? (v.arrayValue.values || []).map(giai) : 'mapValue' in v ? giaiDoc(v.mapValue) : null;
const giaiDoc = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, x]) => [k, giai(x)]));
async function ghi(duong, o) { const r = await fetch(`${FS}/${duong}`, { method: 'PATCH', headers: CHU, body: JSON.stringify({ fields: ma(o).mapValue.fields }) }); if (!r.ok) throw new Error('ghi ' + duong + ' ' + r.status + ' ' + await r.text()); }
async function doc(duong) { const r = await fetch(`${FS}/${duong}`, { headers: CHU }); if (r.status === 404) return null; if (!r.ok) throw new Error('doc ' + r.status); return giaiDoc(await r.json()); }
async function docBan(uid) { const r = await fetch(`${FS}/users/${uid}/friends`, { headers: CHU }); const j = await r.json(); return Object.fromEntries((j.documents || []).map(d => [d.name.split('/').pop(), giaiDoc(d)])); }

/* ---------- tài khoản giả ---------- */
let dem = 0; const ngay = (l = 0) => new Date(Date.now() + 7 * 3600e3 - l * 864e5).toISOString().slice(0, 10);
const tuan = () => { const d = new Date(Date.now() + 7 * 3600e3); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
function hoSoMau(ten, x = 0) { return { name: ten, nameLower: ten.toLowerCase(), avatar: 'a:gau', createdAt: 1760000000000, lastSeen: 1, stats: { games: 57 + x, wins: 21, minutes: 930 }, byGame: { 'da-quy': { title: 'Thương Nhân Đá Quý', games: 30, wins: 12 } },
  history: [{ t: 1765000000000, game: 'da-quy', title: 'Thương Nhân Đá Quý', mode: 'online', win: true, rank: 1, n: 3, mins: 22, pts: 16, opp: [] }],
  prog: { s0: 1, day: ngay(0), didx: 2, wk: tuan(), pwC: 1, rkb: 0, xp: 5200 + x, xu: 1479 + x, rp: 312 + x, wes: 40, wxp: 120, own: ['fr:lua', 'skin:go'], ach: Object.fromEntries('p1 w1 p10 w10 s3 g5 on1 d7 ps7 p50 w50 f5'.split(' ').map(k => [k, 1760000000000])), ws: 2, onw: 9, streak: 3, pst: 6, bst: 11, pd: ngay(0), days: [ngay(2), ngay(1), ngay(0)], pdays: [ngay(1), ngay(0)], smk: 0, frz: 2, rk: { w: 21, l: 36, pl: 0, sh: 0, ws: 2, t: Date.now(), es: 30 } } }; }
async function taoTK(ten = 'Phi Thu', { hoSo = true, x = 0 } = {}) {
  const email = `thu${Date.now().toString(36)}${process.pid}${++dem}@vi-du.test`, pass = 'mat-khau-gia-1';
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=khoa-gia`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pass, returnSecureToken: true }) });
  const j = await r.json(); if (!j.localId) throw new Error('tao tai khoan gia: ' + JSON.stringify(j)); const uid = j.localId;
  if (hoSo) { await ghi('users/' + uid, hoSoMau(ten, x)); await ghi(`users/${uid}/friends/ban-cua-${uid}`, { status: 'friend', name: 'Bạn Thân', av: 'a:cao', at: 1 }); }
  return { uid, email, pass, ten };
}
/* những thứ KHÔNG được đổi ngoài thao tác hợp lệ */
async function chup(uid) { const d = await doc('users/' + uid) || {}, p = d.prog || {}; return { uid, ten: d.name, avatar: d.avatar, taoLuc: d.createdAt, van: d.stats, theoGame: d.byGame, lichSu: d.history, rank: p.rp, xp: p.xp, xu: p.xu, vatPham: p.own, thanhTich: Object.keys(p.ach || {}).sort(), chuoiNgay: p.pst, chuoiDai: p.bst, diemDanh: p.days, bang: p.frz, nhiemVu: [p.qd, p.q1, p.q2, p.q3, (p.mq || {}).c, (p.mw || {}).c], ban: await docBan(uid) }; }

/* ---------- trình duyệt ---------- */
const CDN = /^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com|apis\.google\.com)\//;
async function chanNgoai(ctx) {   /* chỉ cho đi: máy thử, emulator, kho thư viện công khai. Mọi địa chỉ khác (Firebase thật, MQTT thật, máy chủ thật) đều bị chặn */
  await ctx.route(u => !/^(http|ws)s?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u.href) && !CDN.test(u.href) && /^http/.test(u.href), r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('pbg-beta', 'phi1van'); localStorage.setItem('pbg-ib', String(Date.now())); } catch (e) {} });
}
const LOI_BO_QUA = /ResizeObserver|play\(\)|NotAllowedError|AbortError|The operation is not supported|WebGL|AudioContext|Failed to load because no supported source|The request is not allowed|user gesture|media resource|Fullscreen|Autoplay/i;
function nghe(page) { page.on('console', x => { if (/DO-THIEU/.test(x.text())) console.log(x.text().slice(0, 1200)); }); page.loi = []; page.on('pageerror', e => { const m = String(e && e.message || e); if (!LOI_BO_QUA.test(m)) page.loi.push(m.slice(0, 300)); }); return page; }
const test = base.test.extend({
  context: async ({ context }, use) => { await chanNgoai(context); await use(context); },
  page: async ({ page }, use) => { nghe(page); await use(page); },
});

/* phần tử nằm trên cùng tại đúng giữa nút có phải là nút đó không */
const trung = loc => loc.evaluate(el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); const ten = e => !e ? '(ngoài màn hình)' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''); return { ok: !!t && (t === el || el.contains(t) || t.contains(el) && t.closest('button,a,[role=button]') === el), che: ten(t), x, y }; });
/* bảng quà / thành tích của web (#pj-ov) hiện lên thì đóng bằng nút của nó, như người chơi làm */
async function donBang(page) { for (let i = 0; i < 6; i++) { const n = page.locator('#pj-ov.open').locator('.x,[data-ok],.pj-ok,button').first(); if (!(await n.count()) || !(await n.isVisible().catch(() => false))) return; const b = await n.boundingBox().catch(() => null); if (b) { if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } await ngu(350); } }
/* đưa nút ra giữa màn hình như người dùng tự cuộn; danh sách có thể vừa vẽ lại nên thử lại vài lần */
async function cuon(loc) { for (let i = 0; ; i++) try { await loc.waitFor({ state: 'visible' }); await loc.evaluate(e => { const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) e.scrollIntoView({ block: 'center', behavior: 'instant' }); }); return; } catch (e) { if (i > 4) throw e; await ngu(200); } }
async function cham(page, loc, { lan = 1, cho = true } = {}) {
  if (typeof loc === 'string') loc = page.locator(loc).first();
  await donBang(page); await cuon(loc); let k, truoc = null;
  for (let i = 0; i < 25; i++) { k = await trung(loc); if (k.ok && truoc && Math.abs(truoc.x - k.x) < 1 && Math.abs(truoc.y - k.y) < 1) break; if (/ngoài màn hình/.test(k.che)) await cuon(loc); /* trang vừa tự trả lại vị trí cuộn cũ */ truoc = k; await ngu(120); }
  if (!k.ok && /pj-ov|pj-/.test(k.che)) { await donBang(page); await cuon(loc); await ngu(200); k = await trung(loc); }
  if (cho) base.expect(k.ok, 'có lớp che nút, trên cùng là: ' + k.che).toBe(true);
  const tay = await page.evaluate(() => navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  for (let i = 0; i < lan; i++) { if (tay) await page.touchscreen.tap(k.x, k.y); else await page.mouse.click(k.x, k.y); }
  return k;
}
async function dienDangNhap(page, tk, pass) {
  const f = page.locator('#pbg-login [data-f]'); await f.waitFor({ state: 'visible', timeout: 25_000 });
  await cham(page, '#pbg-login [data-e]'); await page.locator('#pbg-login [data-e]').fill(tk.email); await cham(page, '#pbg-login [data-p]'); await page.locator('#pbg-login [data-p]').fill(pass || tk.pass);
  await cham(page, '#pbg-login button.main[type=submit]');
}
const daVao = (page, uid) => base.expect.poll(() => page.evaluate(() => { const P = window.PBG; return P && P.user && !document.getElementById('pbg-gate') && !(document.querySelector('#pbg-login.open')) ? P.user.uid : null; }).catch(() => null), { timeout: 25_000, message: 'đã vào, không còn màn chờ' }).toBe(uid);
const coHoSo = (page, ten) => base.expect.poll(() => page.evaluate(() => { const P = window.PBG; return P && P.prof && P.prog ? P.prof.name : null; }).catch(() => null), { timeout: 25_000, message: 'hồ sơ đã tải' }).toBe(ten);
async function dangNhap(page, tk, url = '/games/da-quy/') { await page.goto(url); if (!/\/games\//.test(url)) await page.evaluate(() => PBG.login()); await dienDangNhap(page, tk); await daVao(page, tk.uid); await ngu(900); await daVao(page, tk.uid); await coHoSo(page, tk.ten); }
/* đăng xuất chủ động: máy tính có nút trong thanh bên phải (chạm thật); điện thoại hiện KHÔNG có nút này nên gọi đúng hàm mà nút gọi */
async function dangXuat(page) { const n = page.locator('#pbg-dr [data-out]:visible').first(); if (await n.count()) await cham(page, n); else await page.evaluate(() => PBG.logout ? PBG.logout() : PBG.auth.signOut()); await ngu(2500);
  await base.expect.poll(() => page.evaluate(() => !!(window.PBG && PBG.authKnown && !PBG.user)).catch(() => false), { timeout: 15_000, message: 'đã đăng xuất' }).toBe(true); }
/* đợi hồ sơ trên máy chủ đứng yên (web tự ghi điểm danh, giờ online… lúc mới vào) rồi chụp làm mốc */
async function mocDuLieu(page, uid) { let a = await chup(uid); for (let i = 0; i < 12; i++) { await ngu(1500); const b = await chup(uid); if (JSON.stringify(a) === JSON.stringify(b) && i > 1) return b; a = b; } return a; }

/* giả lập khóa màn hình / chuyển app (Playwright không tắt được màn hình thật): đổi trạng thái ẩn hiện và bắn đúng các sự kiện trình duyệt bắn */
async function anTrang(page) { await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }); }
async function hienTrang(page) { await page.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); }); }

/* kho IndexedDB của Firebase bị treo: gọi mở mà không bao giờ trả lời (đúng kiểu lỗi trên iPhone) */
const KHO_TREO = () => { const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n) { if (/^(firebase|validate-browser)/.test(String(n))) return new EventTarget(); return o.apply(this, arguments); }; };

/* lớp vô hình phủ màn hình: chạm vào là không trúng gì cả */
const lopVoHinh = page => page.evaluate(() => { const W = innerWidth, H = innerHeight, ra = new Map(); const mo = e => { let o = 1; for (; e && e !== document.documentElement; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  for (let i = 1; i < 6; i++) for (let j = 1; j < 9; j++) { let e = document.elementFromPoint(W * i / 6, H * j / 9);
    for (; e && e !== document.body && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!/fixed|absolute/.test(s.position) || r.width * r.height < W * H * .5) continue; if (mo(e) < .05) ra.set((e.id ? '#' + e.id : '') + '.' + e.className, 1); } }
  return [...ra.keys()]; });
/* mọi nút đang thấy trên màn hình mà chạm vào giữa lại trúng thứ khác */
const nutBiChe = page => page.evaluate(() => { const ten = e => !e ? '-' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''); const ra = []; let n = 0; window.__che = [];
  const thay = e => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .1 || x === e && s.pointerEvents === 'none') return false; } return true; };
  const cat = (e, x, y) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) { const r = p.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return true; } } return false; };
  document.querySelectorAll('button:not([disabled]),a[href],[role=button],input:not([type=hidden]),select,summary').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight || !thay(e) || cat(e, x, y)) return; n++;
    const t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t) || t.closest('button,a,label,[role=button]') === e || (t.tagName === 'LABEL' && t.contains(e)))) return; window.__che.push(e); ra.push({ nut: ten(e), chu: (e.textContent || e.title || '').trim().slice(0, 24), che: ten(t) }); });
  return { tong: n, che: ra }; });
/* nút nằm dưới thanh cố định: người dùng cuộn lên là bấm được. Cuộn tới từng nút, vẫn bị che mới là lỗi */
const cheSauCuon = async page => { await nutBiChe(page); return page.evaluate(() => (window.__che || []).filter(e => { if (!e.isConnected) return false; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(t && (t === e || e.contains(t) || t.closest('button,a,label,[role=button]') === e)); }).map(e => e.className + ' ' + (e.textContent || '').trim().slice(0, 24))); };
module.exports = { cheSauCuon, test, expect: base.expect, webkit: base.webkit, chromium: base.chromium, firefox: base.firefox, GAMES, GOC, ngu, ghi, doc, docBan, taoTK, hoSoMau, chup, mocDuLieu, chanNgoai, nghe, trung, cham, dienDangNhap, daVao, coHoSo, dangNhap, dangXuat, anTrang, hienTrang, KHO_TREO, lopVoHinh, nutBiChe, donBang, cuon, AUTH };
