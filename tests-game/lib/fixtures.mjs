/* Đồ dùng chung cho kiểm thử trình duyệt: chặn mạng ngoài, Firebase giả, MQTT giả, mở game, vào ván. */
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import { ROOT, gameIds, homeGames, meta, rng } from './games.mjs';
export { expect, gameIds, homeGames, meta };

const FB = fs.readFileSync(ROOT + '/tests-game/mocks/firebase.js', 'utf8'), MQ = fs.readFileSync(ROOT + '/tests-game/mocks/mqtt.js', 'utf8');
export const PC = [[1280, 500], [1366, 600], [1366, 650], [1366, 768], [1920, 1080]];
export const PHONE = [[360, 640], [390, 844], [844, 390]];
export const LONG = 'Nguyễn Hoàng Dươ'; // tên dài nhất ô nhập cho phép (16 ký tự)
/* Lỗi do môi trường thử (chặn mạng ngoài, máy không có loa/GPU), không phải lỗi web */
const NOISE = /ERR_FAILED|Failed to load resource|net::|AudioContext|play\(\)|NotAllowedError|NotSupportedError|WebGL|GPU stall|THREE\.WebGLRenderer|wss?:\/\//i;

export class Broker {
  constructor() { this.cl = new Map(); this.ret = new Map(); this.delay = 0; this.dup = false; this.cut = new Set(); this.log = []; }
  match(p, t) { const a = p.split('/'), b = t.split('/'); for (let i = 0; i < a.length; i++) { if (a[i] === '#') return true; if (a[i] !== '+' && a[i] !== b[i]) return false; } return a.length === b.length; }
  async send(c, t, m, r = false) { const x = this.cl.get(c); if (!x || this.cut.has(x.page)) return; const go = () => x.page.evaluate(([c, t, m, r]) => window.__mqRecv && window.__mqRecv(c, t, m, r), [c, t, m, r]).catch(() => { });
    if (this.delay) setTimeout(go, this.delay * (0.5 + Math.random())); else await go(); if (this.dup) setTimeout(go, this.delay + 120); }
  pub(from, t, m, r, b = this.cl.get(from)?.b || 'emqx') { const k = b + '|' + t; if (r) m ? this.ret.set(k, { b, t, m }) : this.ret.delete(k); for (const [c, x] of this.cl) if (x.b === b && x.subs.some(s => this.match(s, t))) this.send(c, t, m); }
  async on(page, o) {
    if (this.cut.has(page) && o.op !== 'connect') return;
    if (o.op === 'connect') { this.cl.set(o.c, { page, subs: [], will: o.will, b: o.b || 'emqx' }); }
    const x = this.cl.get(o.c); if (!x) return;
    if (o.op === 'sub') { x.subs.push(...o.s); for (const { b, t, m } of this.ret.values()) if (b === x.b && o.s.some(s => this.match(s, t))) this.send(o.c, t, m, true); }
    if (o.op === 'unsub') x.subs = x.subs.filter(s => !o.s.includes(s));
    if (o.op === 'pub') this.pub(o.c, o.t, o.m, o.r);
    if (o.op === 'end') this.cl.delete(o.c);
  }
  drop(page) { for (const [c, x] of [...this.cl]) if (x.page === page) { this.cl.delete(c); if (x.will?.topic) this.pub(c, x.will.topic, String(x.will.payload || ''), x.will.retain, x.b); } }
}
export async function prep(ctx, { name = 'Phi', uid = 'u_phi', broker, seed = 0, ls = {} } = {}) {
  await ctx.exposeBinding('__mq', ({ page }, o) => broker ? broker.on(page, o) : undefined);
  await ctx.route(u => u.hostname !== 'localhost', r => { const u = r.request().url();
    if (/firebasejs/.test(u)) return r.fulfill({ body: /app-compat/.test(u) ? FB : '', contentType: 'text/javascript' });
    if (/\/mqtt(@[^/]*)?\/dist\/mqtt\.min\.js/.test(u)) return r.fulfill({ body: MQ, contentType: 'text/javascript' });
    return r.abort(); });
  await ctx.addInitScript(({ name, uid, ls }) => { try { const S = localStorage, D = { __mu: JSON.stringify({ uid, email: uid + '@x.com', displayName: name }), 'bg-name': name, 'pbg-ib': String(Date.now()), 'pbg-beta': 'phi1van', 'pbg-srv-fail': String(Date.now()), ...ls };
    for (const k in D) if (S.getItem(k) === null) S.setItem(k, D[k]); } catch (e) { } }, { name, uid, ls });
  if (seed) await ctx.addInitScript(`(()=>{let a=${seed};window.__seed=n=>{a=n};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()`);
}
export function watch(page) { const e = []; page.on('pageerror', x => { const s = String(x.stack || x).split('\n').slice(0, 3).join(' | '); if (!NOISE.test(s)) e.push(s); });
  page.on('console', m => { if (m.type() === 'error' && !NOISE.test(m.text())) e.push('console: ' + m.text().slice(0, 300)); });
  page.on('response', r => { if (r.status() === 404 && r.url().includes('localhost')) e.push('404: ' + r.url().replace(/^.*?localhost:\d+/, '')); }); return e; }
/* Đóng các bảng chào hỏi (đăng nhập, quà ngày…) như người chơi bấm tắt */
export async function dismiss(page) { await page.evaluate(() => { const b = document.querySelector('#pbg-login.open [data-g]'); if (b) b.click(); document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }); }); }
/* Mở game và vào ván với số máy cho trước ('max' = đông nhất) */
/* chờ: đồng hồ đang dừng thì cho trôi đúng ms, không thì chờ thật */
export const tick = async (page, ms) => { if (page.__frozen) await page.clock.runFor(ms); await page.waitForTimeout(page.__frozen ? 60 : ms); };
export async function startGame(page, id, bots = 'max', { freeze = false } = {}) {
  await page.goto(`/games/${id}/`, { waitUntil: 'domcontentloaded' });
  if (id.startsWith('duong-ray')) {
    /* máy chậm: chờ tới khi phòng chơi với máy mở, hoặc nút bắt đầu hiện ra thì bấm */
    await page.waitForFunction(() => { if (!window.PBG) return false; document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e => { e.classList.remove('open'); e.style.display = 'none'; }); if (document.querySelector('#brr-ov.open [data-go]')) return true; const b = document.getElementById('startBtn'); if (b && b.offsetParent) b.click(); return false; }, null, { timeout: 40000, polling: 700 }); await page.waitForTimeout(500); await dismiss(page);
    if (bots === 'max') await page.evaluate(() => { const b = [...document.querySelectorAll('#brr-ov [data-bn],#brr-ov [data-n]')].at(-1); b && b.click(); });
    if (freeze) { await page.evaluate(() => window.__seed && __seed(20261225)); await page.clock.pauseAt(new Date('2026-12-25T10:05:00+07:00')); page.__frozen = true; }
    await page.evaluate(() => document.querySelector('#brr-ov [data-go]').click()); await tick(page, 300); await page.waitForFunction(() => typeof G !== 'undefined' && G && G.players, null, { timeout: 15000, polling: 100 });
    await page.evaluate(() => document.getElementById('rotateOk')?.click()); await tick(page, 700); return;
  }
  if (id === 'rung-tranh-ba') {
    await page.waitForFunction(() => document.querySelector('[data-m=bot],[data-m=botgo]') /* game tự sang màn Chơi với máy sau 0,7 giây: máy chậm thì nút đầu đã qua mất */, null, { timeout: 60000 }); await dismiss(page);
    for (let i = 0; i < 20 && !await page.locator('[data-m=botgo]').count(); i++) { await page.evaluate(() => document.querySelector('[data-m=bot]')?.click()); await page.waitForTimeout(500); } await page.evaluate(() => document.querySelector('[data-m=botgo]').click());
    await page.waitForSelector('#askBox [data-c]', { timeout: 20000 }); await page.waitForTimeout(500); await page.evaluate(() => document.querySelector('#askBox [data-c]').click());
    await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 30000 }); await page.waitForTimeout(800); return;
  }
  await page.waitForSelector('#br-go', { timeout: 20000 }); await page.waitForTimeout(300); await dismiss(page);
  if (bots === 'max') await page.evaluate(() => { const b = [...document.querySelectorAll('#tb-box [data-bn]')].at(-1); b && b.click(); });
  else if (bots != null) await page.evaluate(n => document.querySelector(`#tb-box [data-bn="${n}"]`)?.click(), bots);
  if (freeze) { /* đặt lại hạt ngẫu nhiên và DỪNG đồng hồ ngay trước khi chia bài: từ đây thời gian chỉ trôi khi bài thử cho trôi, nên lần nào cũng ra đúng một ván */
    await page.evaluate(() => window.__seed && __seed(20261225)); await page.clock.pauseAt(new Date('2026-12-25T10:05:00+07:00')); page.__frozen = true; }
  await page.evaluate(() => document.querySelector('#br-go').click()); await page.waitForFunction(() => document.body.classList.contains('ingame'), null, { timeout: 10000, polling: 100 }); await tick(page, 500);
}
/* Bấm qua các bảng mở màn (đổi phỉnh, xúc xắc chọn lượt, xem vai, chọn nhân vật) như người chơi thật */
export async function settle(page, ms = 500) {
  await dismiss(page);
  for (let i = 0; i < 14; i++) {
    const hit = await page.evaluate(() => { const vis = b => { const r = b.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !b.disabled && getComputedStyle(b).visibility !== 'hidden'; };
      const p = document.querySelector('[data-pickch]'); if (p) { if (!p.disabled) p.click(); return 1; }
      const b = [...document.querySelectorAll('button,[role=button]')].find(b => vis(b) && b.id !== 'br-go' && /^(bắt đầu chơi|bắt đầu|đã hiểu|tiếp tục|bỏ qua\b.*|10 xu.*)$/i.test(b.textContent.replace(/\s+/g, ' ').trim())); if (b) { b.click(); return 1; }
      const nx = [...document.querySelectorAll('.pbg-toast,#pbg-toast')].some(vis); return nx ? 2 : 0; });
    if (!hit) { if (i > 1) break; } await tick(page, hit === 1 ? 500 : 350);
  }
  await tick(page, ms);
}
/* SOI BỐ CỤC bằng kích thước thật (getBoundingClientRect) và điểm bấm thật (elementFromPoint).
   Trả về danh sách lỗi đã bỏ phần ngẫu nhiên (tên máy, số) để so được với lần trước. */
export async function scan(page) {
  return page.evaluate(() => {
    const out = new Set(), W = innerWidth, H = innerHeight, de = document.documentElement;
    const norm = t => String(t || '').replace(/\s+/g, ' ').trim().replace(/\d[\d.,:]*/g, '#').slice(0, 26);
    const nm = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).filter(c => !/\d|^(on|off|my|me|turn|active|sel|now|cur)$/.test(c)).slice(0, 2).join('.') : '');
    const shown = e => { for (let p = e; p && p !== document; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return false; } const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3; };
    const scroller = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll)/.test(c.overflowY + c.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
    const canScroll = !/hidden|clip/.test(getComputedStyle(de).overflowY) && !/hidden|clip/.test(getComputedStyle(document.body).overflowY);
    if (canScroll && de.scrollHeight - de.clientHeight > 4) out.add('cuon-doc: cả trang phải cuộn dọc');
    { const G = document.getElementById('tb-game'); let low = 0; if (!canScroll && G && !G.querySelector('canvas')) for (const e of G.children) if (shown(e) && !/absolute|fixed/.test(getComputedStyle(e).position)) low = Math.max(low, e.getBoundingClientRect().bottom); if (low > H + 12 && getComputedStyle(G).overflowY !== 'auto' && getComputedStyle(G).overflowY !== 'scroll') out.add('cat-day: phần dưới bàn chơi bị cắt, không cuộn tới được'); }
    if (de.scrollWidth - de.clientWidth > 4) out.add('tran-ngang: cả trang tràn ngang');
    /* thanh điều hướng: đúng một thanh, hai nút chính bấm được */
    const tops = [...document.querySelectorAll('.tb-top')].filter(shown); if (tops.length > 1) out.add('hai-thanh: có ' + tops.length + ' thanh điều hướng');
    const bars = [...document.querySelectorAll('#nv-ord,.turnbar,.ordbar')].filter(shown); if (bars.length > 1) out.add('hai-thanh: có ' + bars.length + ' thanh thứ tự');
/* bảng nổi đang mở (kết quả ván, chọn màu, thông báo lớn...): lớp phủ rộng nằm trên cùng. Khi đó chỉ soi nút TRONG bảng */
    let modal = [...document.querySelectorAll('#tb-modal.show,.modal.show,.bgov')].find(shown) || null;
    if (!modal) for (const [fx, fy] of [[.5, .5], [.3, .5], [.7, .5], [.5, .3], [.5, .75]]) { for (let p = document.elementFromPoint(W * fx, H * fy); p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p), r = p.getBoundingClientRect();
      if (/fixed|absolute/.test(c.position) && c.zIndex !== 'auto' && +c.zIndex > 0 && !p.querySelector('.tb-top,.ov-stage') && p.id !== 'tb-game' && ((r.width * r.height > W * H * .4 && c.position === 'fixed') || r.width * r.height > W * H * .1 && [...p.querySelectorAll('button')].some(b => /đóng|tiếp|đã hiểu|ván|chọn|huỷ|hủy|để sau|xong|xem|mua/i.test(b.textContent)) && !p.querySelector('#tb-game') && !/seat|plate|hand|panel|side|dock|board/i.test(p.className + ' ' + p.id))) modal = p; } if (modal) break; }
    const btns = [...document.querySelectorAll('button,[role=button],.tbtn,a.btn')].filter(b => shown(b) && getComputedStyle(b).pointerEvents !== 'none' && !b.closest('#pbg-dr,#msr-bub,#tb-dd'));
    /* màn che phủ gần kín trang mà không có gì để bấm: người chơi bị kẹt */
    if (modal) { const r = modal.getBoundingClientRect(); if (r.width * r.height > W * H * .8 && !modal.querySelector('button,[role=button],a[href],input') && !modal.onclick && getComputedStyle(modal).pointerEvents !== 'none') out.add('man-che: ' + nm(modal) + ' phủ kín trang mà không có nút nào'); }
    for (const b of btns) {
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, sc = scroller(b);
      if ((x < 0 || y < 0 || x > W || y > H) && !sc) { out.add('ngoai-man-hinh: ' + nm(b) + ' “' + norm(b.textContent) + '”'); continue; }
      if (sc) { const s = sc.getBoundingClientRect(); if (x < s.left || x > s.right || y < s.top || y > s.bottom || y > H) { if ((y < s.top || y > s.bottom || y > H) && s.width * s.height > W * H * .35 && !b.closest('[class*=log],[class*=chat]')) out.add('cuon-trong: phải cuộn trong bàn mới thấy nút ' + nm(b) + ' “' + norm(b.textContent) + '”'); continue; } }
      if (modal && !modal.contains(b)) continue;
      if (b.disabled) continue; const t = document.elementFromPoint(x, y); if (!t || t === b || b.contains(t)) continue;
      if (t.contains(b)) { /* chạm trúng khung cha: chỉ là lỗi khi một lớp ::before/::after nổi của khung đó phủ lên nút */
        if (['::before', '::after'].some(k => { const c = getComputedStyle(t, k); return c.content !== 'none' && c.display !== 'none' && c.pointerEvents !== 'none' && /absolute|fixed/.test(c.position) && c.zIndex !== 'auto' && +c.zIndex > 0; })) out.add('bi-che: ' + nm(b) + ' “' + norm(b.textContent) + '” bị lớp nổi của ' + nm(t) + ' che');
        continue; }
      const ow = t.closest('button,[role=button]'); if (/toast/i.test(nm(t) + nm(t.parentElement || t))) continue;
      out.add('bi-che: ' + nm(b) + ' “' + norm(b.textContent) + '” bị ' + nm(ow || t) + ' che');
    }
    /* tên người chơi không đè lên nhau */
    const names = new Set([...document.querySelectorAll('#nv-ord .nv-o,.pcs+b')].map(e => e.textContent.trim()).filter(Boolean)); ['Ma Kết', 'Bảo Bình', 'Song Ngư', 'Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã'].forEach(n => names.add(n)); try { names.add(localStorage.getItem('bg-name')); } catch (e) { }
    const L = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, s = n.nodeValue.trim(); if (!names.has(s) || !shown(n.parentElement)) continue; const g = document.createRange(); g.selectNodeContents(n); let r = g.getBoundingClientRect(); let b = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflow)) { const c = p.getBoundingClientRect(); b = { l: Math.max(b.l, c.left), t: Math.max(b.t, c.top), r: Math.min(b.r, c.right), b: Math.min(b.b, c.bottom) }; } if (b.r - b.l > 3 && b.b - b.t > 3) { const q = document.elementFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2); L.push({ e: n.parentElement, b, top: q && (n.parentElement.contains(q) || q.contains(n.parentElement)) }); } }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].b, b = L[j].b; if (L[i].top && L[j].top && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 4) out.add('de-ten: tên ' + nm(L[i].e) + ' đè tên ' + nm(L[j].e)); }
    /* chữ bị phần tử khác che, và lá bài đè lá bài của khu khác (bài cùng một tay xếp quạt thì hợp lệ) */
    if (!modal) {
      const w2 = document.createTreeWalker(document.querySelector('#tb-game') || document.body, NodeFilter.SHOW_TEXT);
      while (w2.nextNode()) { const n = w2.currentNode, e = n.parentElement; if (n.nodeValue.trim().length < 3 || !shown(e) || e.closest('svg,script,style,#log,[class*=toast]') || getComputedStyle(e).pointerEvents === 'none') continue;
        const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue; const x = r.left + Math.min(r.width / 2, 30), y = r.top + r.height / 2; if (x < 0 || y < 0 || x > W || y > H) continue;
        let clip = false; for (let p = e; p && p !== document.body; p = p.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflow)) { const c = p.getBoundingClientRect(); if (x < c.left || x > c.right || y < c.top || y > c.bottom) { clip = true; break; } } if (clip) continue;
        const t = document.elementFromPoint(x, y); if (!t || e.contains(t) || t.contains(e) || /toast/i.test(nm(t) + nm(t.parentElement || t)) || t.closest('#tb-toast,#msr-bub,#pbg-dr')) continue;
        /* chung một ô nhỏ (nút, thẻ) thì là thiết kế */ let a = e; while (a && !a.contains(t)) a = a.parentElement; const ar = a && a.getBoundingClientRect(); if (ar && ar.width * ar.height < W * H * .06) continue;
        out.add('chu-bi-che: ' + nm(e.closest('[class]') || e) + ' trong ' + nm(e.parentElement?.closest('[class],[id]') || document.body) + ' bị che (vd “' + norm(n.nodeValue) + '” bởi ' + nm(t) + ')'); }
      const C = [...document.querySelectorAll('.pc,.pcard,.pc-card,.crd,.kard,.ovc,[class~=card],[class~=pk],[class~=cd]')].filter(e => shown(e) && !e.closest('button')).map(e => ({ e, r: e.getBoundingClientRect() })).filter(o => o.r.width > 16 && o.r.height > 22 && o.r.width < W * .25);
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (a.e.parentElement === b.e.parentElement || a.e.parentElement?.parentElement === b.e.parentElement?.parentElement || a.e.contains(b.e) || b.e.contains(a.e)) continue;
        const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (ix > 6 && iy > 6) out.add('de-bai: bài ở ' + nm(a.e.parentElement) + ' đè bài ở ' + nm(b.e.parentElement)); }
    }
    return [...out].map(s => { names.forEach(n => { if (n) s = s.split(n).join('TÊN'); }); return s; }).sort();
  });
}
/* Lỗi phải còn đó ở hai lần soi cách nhau: loại các lớp phủ thoáng qua */
export async function scanStable(page) { const a = await scan(page); if (!a.length) return a; await page.waitForTimeout(700); /* đồng hồ dừng nhưng hoạt ảnh CSS vẫn chạy: chờ cho đứng yên */
  /* máy thử nghẽn thì 0,7 giây chưa đủ cho hoạt ảnh 0,45 giây chạy hết (03/01/2027: lá Tiến Lên còn đang bay từ tay vào giữa bàn bị tính là "bài đè bài"). Chờ hoạt ảnh có hồi kết chạy xong, tối đa 8 giây; bố cục sau khi đứng yên vẫn soi y như cũ */
  await Promise.race([page.evaluate(() => Promise.all(document.getAnimations().filter(x => x.playState !== 'paused' && Number.isFinite(x.effect?.getComputedTiming().endTime)).map(x => x.finished.catch(() => { }))).then(() => 1)).catch(() => { }), page.waitForTimeout(8000)]);
  const b = new Set(await scan(page)); return a.filter(x => b.has(x)); }
/* Game vẽ 3D nặng: máy thử không có card đồ hoạ nên không tua đồng hồ được, chơi theo thời gian thật */
export const REAL = new Set(['co-ty-phu', 'rung-tranh-ba', 'duong-mon']);
/* Mọi game vẽ 3D: khởi động chậm trên máy thử, và hình vẽ không giống hệt nhau giữa hai lần nên không so từng điểm ảnh */
export const D3 = new Set(['co-ty-phu', 'rung-tranh-ba', 'duong-mon', 'chess-3d', 'thung-lung']);
export const pass = (page, id, ms) => REAL.has(id) ? page.waitForTimeout(ms / 5) : page.clock.runFor(ms);
/* Lái tự động: lấy ván đang chạy qua PBG.onState rồi cho "máy" đánh thay ghế của mình bằng đúng đường bấm của người (Table.API.act).
   Trả về số nước đã đi và ván đã hết chưa. Dùng cùng page.clock để tua nhanh. */
export async function autopilot(page, id) { await page.waitForFunction(() => window.PBG && PBG.onState, null, { polling: 100 }); await page.evaluate(ns => { if (window.__ap) return; window.__ap = { n: 0, bad: 0 }; const o = PBG.onState; PBG.onState = x => { if (x && x.S) { window.__ap.S = x.S; window.__ap.ME = x.ME; } return o.call(PBG, x); };
  window.__apStep = () => { const A = window.__ap, S = A.S, me = A.ME; if (!S || me < 0) return; const L = (0, eval)(ns), t = Date.now(); if (S.diceUntil && t < S.diceUntil) return; if (!(L.whoActs(S) || []).includes(me)) return;
    const was = S.seats[me].bot; S.seats[me].bot = true; let a = null; try { a = L.botAction(S, me, t); } finally { S.seats[me].bot = was; } if (a) Table.API.act(a) ? A.n++ : A.bad++; };
  setInterval(() => window.__apStep(), 500); }, meta(id).ns); }
export const over = page => page.evaluate(() => { const S = window.__ap && window.__ap.S; return !!S && (S.phase === 'over' || S.step === 'over' || S.over === true); });
export const test = base.extend({
  broker: async ({ }, use) => use(new Broker()),
  game: async ({ context, page, broker }, use) => { await prep(context, { broker }); const errors = watch(page); await use({ page, errors, start: (id, b) => startGame(page, id, b) }); }
});
