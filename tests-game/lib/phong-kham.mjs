/* Dựng thế bài khó của Phòng Khám Tâm Trí trên điện thoại rồi đo từng khu: dùng ở e2e/side-effects-dien-thoai.spec.mjs */
import { prep, watch, startGame, settle, Broker } from './fixtures.mjs';
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
/* Noto Serif: chữ rộng hơn Times khoảng 16%, dòng cao 1,36 lần cỡ chữ */
const PHONG = [['normal', 'Regular', ''], ['bold', 'Bold', ' Bold']].map(([w, a, b]) => `@font-face{font-family:"Times New Roman";font-weight:${w};src:local("Liberation Serif${b}"),local("LiberationSerif${a === 'Regular' ? '' : '-' + a}"),local("Tinos${b}"),local("Times New Roman${b}");size-adjust:116%;ascent-override:92%;descent-override:25%;line-gap-override:0%}`).join('');
/* máy của Phi, điện thoại phổ biến, điện thoại nhỏ, trình duyệt còn thanh địa chỉ, và máy đặt cỡ hiển thị/cỡ chữ to (màn CSS hẹp lại) */
export const DOC = [[384, 853], [384, 725], [412, 915], [390, 760], [360, 740], [360, 640], [320, 711], [320, 640]], NGANG = [[853, 384], [844, 390], [780, 340], [740, 360], [667, 375], [800, 310]];

export async function mo(browser, info, may, co, phong = PHONG) {
  const ctx = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 1.875, userAgent: UA, viewport: { width: co[0], height: co[1] }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  await prep(ctx, { name: 'Phi', broker: new Broker(), seed: 20261228 }); const page = await ctx.newPage(), loi = watch(page);
  await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') }); await startGame(page, 'side-effects', may, { freeze: true }); await settle(page, 200);
  if (phong) await page.addStyleTag({ content: phong }); await page.waitForFunction(() => window.__S && document.querySelector('#se .sehand')); return { ctx, page, loi };
}
/* Đặt thế bài: chon = lá đang chọn, benh/benhDich = số bệnh, tay = số lá trên tay, co = nhãn phạt của đối thủ cuối */
export async function dat(page, { chon = 'r:depression', tay = 5, benh = 4, benhDich = 3, co = true, chua = 0, them = null, cur = true, ten = '' } = {}) {
  await page.evaluate(o => {
    document.querySelectorAll('.flyc,.flyl,.flyg,.flyd,.flyf,.turnbn,#setip').forEach(e => e.remove()); document.getElementById('sezoom')?.classList.remove('on');
    const S = window.__S, A = Table.API, me = A.me(), K = SE.K, xoay = (n, k) => Array.from({ length: n }, (_, i) => K[(i + k) % K.length]);
    S.cur = o.cur ? me : (me + 1) % S.n; S.phase = 'turn'; S.pending = null; S.plays = 1; S.winner = -1; S.noPlayNow = S.noDrawNow = false; S.turnAt = A.now() - 13000;
    S.psy = S.seats.map((_, s) => xoay(s === me ? o.benh : o.benhDich, s * 3 + 1).map((d, i) => ({ d, tr: i < (s === me ? o.chua : 0) && d !== 'anorexia' })));
    if (o.benh === 4 && !o.chua) S.psy[me] = ['impotence', 'despair', 'gambling', 'tremors'].map(d => ({ d, tr: false }));
    if (o.benh === 4 && o.chon === 'r:depression' && !o.chua) S.psy[me][3].d = 'depression';
    const kho = ['d:despair', 'r:anxiety', 'd:anorexia', 'r:despair', 't', 'e', 'd:gambling', 'r:madness', 'd:tremors', 'r:impotence', 'd:anxiety'];
    S.hand = S.seats.map((_, s) => s === me ? [o.chon || 'r:depression', ...kho].slice(0, o.tay) : kho.slice(0, 4));
    S.skip = S.seats.map(() => ({ sit: false, noPlay: false, noDraw: false })); if (o.co) S.skip[(me + S.n - 1) % S.n].noPlay = true;
    S.disc = ['d:despair', 'e']; if (o.them === 'bo') { S.phase = 'discard'; } if (o.them === 'run') S.pending = { type: 'tremor', seat: me, left: 3, until: A.now() + 5000 };
    if (o.them === 'lo') { S.pending = { type: 'anx', seat: me, target: (me + 1) % S.n }; S.hand[(me + 1) % S.n] = kho.slice(0, 8); }
    if (o.them === 'phat') S.noPlayNow = true; if (o.them === 'rut') S.noDrawNow = true;
    if (o.ten) { S.seats.forEach((p, i) => { if (i !== me) p.name = o.ten; }); S.feed.unshift({ seat: S.cur, txt: 'kích hoạt cơn Suy nghĩ tự tử của ' + o.ten + '!', n: 99 }); }
    S.gid = 'thu-' + Math.random(); SEUI.render(S, me, A); SEUI.tickView(S, me, A);
  }, { chon, tay, benh, benhDich, co, chua, them, cur, ten });
  if (chon && (!them || them === 'phat' || them === 'rut') && cur) await page.evaluate(() => document.querySelector('#se [data-h="0"]').click());
  await page.waitForTimeout(350);
}
export const soi = page => page.evaluate(() => {
  const ra = [], W = innerWidth, H = innerHeight, $ = s => [...document.querySelectorAll('#se ' + s)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; });
  const de = (ten, A, B, cho = 2) => { for (const a of A) for (const b of B) { if (a === b || a.contains(b) || b.contains(a)) continue; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > cho && y > cho) { ra.push(`${ten} (${Math.round(x)}×${Math.round(y)})`); return; } } };
  const pop = $('.anxrow').length; /* đang chọn lá để lấy: bảng nổi có chủ ý */
  de('ghế đối thủ đè ghế khác', $('.seat'), $('.seat')); de('ghế đối thủ đè chồng bài', $('.seat'), $('.piles .pc')); de('ghế đối thủ đè chữ Bài bốc / Bài đã đánh', $('.seat'), $('.pl small')); de('ghế đối thủ đè ô mô tả', $('.seat'), $('.show')); de('ghế đối thủ đè thanh lượt', $('.seat'), $('.mid'));
  de('chồng bài đè ô mô tả', $('.pl'), $('.show')); de('chồng bài đè thanh lượt', $('.pl'), $('.mid')); de('ô mô tả đè thanh lượt', $('.show'), $('.mid')); de('bàn đè khung của mình', $('.seat,.center,.mid'), $('.seme'));
  de('lá trên tay đè hàng bệnh của mình', $('.hc2'), $('.psyrow.big .pw')); de('lá trên tay đè khung của mình', $('.hc2'), $('.seme')); de('lá trên tay đè khung nút', $('.hc2'), $('.seact')); if (pop) { de('lá lộ ra đè nhau', $('.anxrow .ac'), $('.anxrow .ac')); de('bảng chọn lá đè thanh lượt', $('.anxrow'), $('.mid')); }
  for (const s of ['.show', '.sht', '.mid', '.seat', '.seact', '.inf', '.mn', '.anxrow']) for (const e of $(s)) { const c = getComputedStyle(e); if (c.textOverflow === 'ellipsis') continue; if (e.scrollHeight > e.clientHeight + 3 && c.display !== 'inline' && e.clientHeight) ra.push(`${s} bị cắt đáy ${e.scrollHeight - e.clientHeight}px`); }
  for (const s of ['.seat', '.pc', '.show', '.mid', '.pw', '.hc2', '.sbtn', '.inf', '.anxrow .ac']) for (const e of $(s)) { const r = e.getBoundingClientRect(); if (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2) { ra.push(`${s} ra ngoài màn hình (${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)} / ${W}×${H})`); break; } }
  /* .sev cắt phần thừa: thứ nằm dưới đáy của nó là không thấy */
  { const v = $('.sev')[0].getBoundingClientRect(); for (const e of $('.sbtn,.hc2,.pw')) if (e.getBoundingClientRect().bottom > v.bottom + 2) { ra.push('phần dưới bị khung ván cắt mất'); break; } }
  if (!pop) for (const e of $('.hc2')) { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.bottom - r.height * .1); if (!t || !e.contains(t)) { ra.push('tên lá trên tay bị lá bên cạnh che'); break; } }
  for (const e of $('.sht')) if (parseFloat(getComputedStyle(e).fontSize) < 11.5) ra.push('chữ mô tả nhỏ dưới 11,5px');
  if (document.documentElement.scrollHeight > H + 4) ra.push(`phải cuộn trang ${document.documentElement.scrollHeight - H}px`); if (document.documentElement.scrollWidth > W + 4) ra.push('tràn ngang');
  return ra; });
