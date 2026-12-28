import fs from 'node:fs';
import { test, settle } from '../lib/fixtures.mjs';
import { mo, dat, soi, DOC, NGANG } from '../lib/phong-kham.mjs';
const RA = process.env.RA; fs.mkdirSync(RA, { recursive: true });
const chup = (p, n) => p.screenshot({ path: `${RA}/${n}.jpg`, type: 'jpeg', quality: 72, animations: 'allow' });
for (const may of [1, 2, 3, 4, 5]) test(`chup ${may}`, async ({ browser }, info) => { test.setTimeout(400000);
  const { ctx, page } = await mo(browser, info, may, DOC[0], ''); const log = {};
  for (let i = 0; i < 60; i++) { await page.clock.runFor(1000); if (i > 5 && await page.evaluate(() => window.__S.cur === Table.API.me() && !window.__S.pending && window.__S.phase === 'turn')) break; } await page.waitForTimeout(800);
  log.font = await page.evaluate(() => { const c = document.createElement('span'); c.style.cssText = 'font:20px "Times New Roman",Times,serif;position:absolute;white-space:nowrap'; c.textContent = 'Bấm 1 lá để xem công dụng và chọn mục tiêu'; document.body.append(c); const r = c.getBoundingClientRect(); c.remove(); return [r.width, r.height]; });
  for (const [w, h] of may === 2 ? [...DOC, ...NGANG] : [[384, 853], [360, 640], [853, 384]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); await page.clock.runFor(300);
    const m = `${may}-${w}x${h}`;
    await dat(page, {}); await page.evaluate(() => SEUI.tickView(window.__S, Table.API.me(), Table.API)); log[m] = await soi(page); await chup(page, m + '-chon');
    log[m + ' do'] = await page.evaluate(() => Object.fromEntries(['.tb-top', '.sev', '.tbl', '.seat', '.center', '.piles', '.show', '.mid', '.seme', '.sehand', '.seact'].map(s => { const e = document.querySelector((s === '.tb-top' ? '' : '#se ') + s); if (!e) return [s, null]; const r = e.getBoundingClientRect(); return [s, [r.left, r.top, r.width, r.height].map(Math.round).join(' ')]; })));
    if (may !== 2 && w !== 384) continue;
    await dat(page, { chon: 'd:tremors', tay: 8, benh: 6, benhDich: 5 }); await chup(page, m + '-benh8');
    if (may === 2 && [384, 360, 853].includes(w)) { await dat(page, { them: 'lo' }); await chup(page, m + '-lo'); await dat(page, { them: 'bo', tay: 8 }); await chup(page, m + '-bo');
      await dat(page, { chon: null, cur: false }); await chup(page, m + '-nghi');
      await dat(page, { benh: 7, chua: 7, chon: null, cur: false }); await page.evaluate(() => document.querySelectorAll('#se .psyrow.big .pw')[1].click()); await page.waitForTimeout(100); await chup(page, m + '-xemto');
      await page.evaluate(() => document.getElementById('sezoom').click());
      await dat(page, { chon: null, cur: false, co: false }); await page.evaluate(() => { const S = window.__S; S.cur = Table.API.me(); S.plays = 0; S.hand[S.cur].push('t', 'e'); SEUI.render(S, S.cur, Table.API); }); await page.clock.runFor(160); await page.waitForTimeout(500); await chup(page, m + '-bang'); } }
  fs.writeFileSync(`${RA}/log-${may}.json`, JSON.stringify(log, null, 1)); await ctx.close(); });
const phu = p => p.evaluate(() => { const W = innerWidth, H = innerHeight, ra = []; for (const s of ['.turnbn', '.flyl', '.flyd', '#setip.on', '#tb-toast>div', '#sezoom.on .zbox']) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(), k = Math.round(r.width * r.height / W / H * 100); if (s !== '#sezoom.on .zbox' && k > 10) ra.push(`${s} phủ ${k}% màn`); if (r.left < -2 || r.right > W + 2 || r.bottom > H + 2 || r.top < -2) ra.push(`${s} ra ngoài màn`); } return ra; });
/* chạm thật vào giữa phần tử; trả về false nếu chỗ đó bị thứ khác che */
async function cham(p, sel) { const o = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (e === t || e.contains(t) || t.contains(e)), boi: t && (t.className || t.tagName) + '' }; }, sel); if (!o) return 'không có ' + sel; await p.touchscreen.tap(o.x, o.y); await p.waitForTimeout(40); return o.ok ? '' : `${sel} bị ${o.boi} che`; }
const D = [[384, 853], [384, 725]], N = [[853, 384], [800, 310]], B = [[360, 640], [320, 640]];
for (const [ten, CO] of [['doc', D], ['nho', B], ['ngang', N]]) for (const may of [1, 2, 3, 5]) test(`van ${ten} ${may}`, async ({ browser }, info) => { test.setTimeout(420000);
  const { ctx, page, loi } = await mo(browser, info, may, CO[0], ''), L = {}, T0 = Date.now(); let soiLan = 0, nuoc = 0, chamLan = 0, van = 0, luot = 0, anh = 0;
  const ghi = async (nhan, r) => { for (const x of r) { const k = x.replace(/[\d,→×]+/g, '#'); if (!L[k]) { L[k] = { lan: 0, vd: nhan + ': ' + x }; if (anh++ < 6) await page.screenshot({ path: `${RA}/van-${ten}-${may}-${anh}.jpg`, type: 'jpeg', quality: 70 }); } L[k].lan++; } };
  const nhin = async nhan => { soiLan++; let r = [...await soi(page), ...await phu(page)]; if (r.length) { await page.waitForTimeout(450); const s = new Set([...await soi(page), ...await phu(page)].map(x => x.replace(/[\d,→×]+/g, '#'))); r = r.filter(x => s.has(x.replace(/[\d,→×]+/g, '#'))); } await ghi(nhan, r); };
  await page.evaluate(n => { window.__seed && __seed(n); }, 77 + may);
  while (Date.now() - T0 < 100000 && van < 6) {
    const s = await page.evaluate(() => { const S = window.__S, me = Table.API.me(); return { over: S.phase === 'over', toi: SE.whoActs(S).includes(me), pt: S.pending && S.pending.type, ph: S.phase, tay: S.hand[me].length, me }; });
    if (s.over) { van++; await nhin('hết ván'); await page.clock.runFor(2500); await nhin('hết ván'); await page.evaluate(() => Table.API.rematch()); await page.clock.runFor(1500); await settle(page, 100); continue; }
    if (!s.toi) { await page.clock.runFor(450); await page.waitForTimeout(25); await nhin('lượt máy'); continue; }
    if (s.pt === 'anx') { await nhin('chọn lá để lấy'); const k = await cham(page, '#se [data-anx="0"]'); chamLan++; if (k) await ghi('lấy lá', [k]); await page.clock.runFor(300); continue; }
    if (s.pt === 'tremor' || s.ph === 'discard') { await nhin(s.pt || 'bỏ bớt'); const k = await cham(page, `#se [data-h="${s.tay - 1}"]`); chamLan++; if (k) await ghi('bỏ lá', [k]); await page.clock.runFor(200); continue; }
    /* lượt mình: chờ băng báo lượt, xoay cỡ màn, chạm xem từng lá rồi đánh bằng cách chạm đúng mục tiêu */
    const [w, h] = CO[luot++ % 2]; for (let q = 0; q < 14 && await page.evaluate(() => document.querySelector('.turnbn,.flyl,.flyd')); q++) { await page.clock.runFor(300); await nhin('đang báo'); } await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60); await page.clock.runFor(200); await nhin('băng lượt'); let danh = false;
    for (let i = 0; i < s.tay; i++) { const k = await cham(page, `#se [data-h="${i}"]`); chamLan++; if (k) await ghi('chọn lá', [k]); await nhin('chọn ' + await page.evaluate(() => { const S = window.__S, e = document.querySelector('#se .hc2.sel'); return e ? S.hand[Table.API.me()][+e.dataset.h] : '?'; }));
      const mt = await page.evaluate(() => { const e = document.querySelector('#se .pw.tgt') || document.querySelector('#se .seat.tgt.give'); if (!e) return null; return e.classList.contains('pw') ? `#se .pw[data-o="${e.dataset.o}"][data-s="${e.dataset.s}"]` : `#se .seat[data-give="${e.dataset.give}"]`; });
      if (mt) { const v0 = await page.evaluate(() => window.__S.ev.n), k = await cham(page, mt); chamLan++; if (k) await ghi('chạm mục tiêu', [k]); const v1 = await page.evaluate(() => window.__S.ev.n); if (v1 === v0) await ghi('chạm mục tiêu', ['chạm mục tiêu mà không đánh được ' + mt.replace(/\d/g, '')]); nuoc++; danh = true; for (let q = 0; q < 5; q++) { await page.clock.runFor(320); await page.waitForTimeout(20); await nhin('đang bay bài'); } break; }
      await cham(page, `#se [data-h="${i}"]`); }
    if (!danh) { const b = await page.evaluate(() => !!document.querySelector('#se [data-a="end"]')); if (b) { const k = await cham(page, '#se [data-a="end"]'); chamLan++; if (k) await ghi('nút kết thúc', [k]); } await page.clock.runFor(300); }
    /* thỉnh thoảng bấm xem to một lá bệnh của đối thủ */
    if (luot % 3 === 0 && await page.evaluate(() => { const e = document.querySelector('#se .seat .pw:not(.tgt)'); if (!e) return false; e.click(); return !!document.querySelector('#sezoom.on'); })) { await page.waitForTimeout(60); const r = await phu(page); await ghi('xem to', r); await cham(page, '#sezoom'); }
  }
  fs.writeFileSync(`${RA}/van-${ten}-${may}.json`, JSON.stringify({ van, luot, nuoc, chamLan, soiLan, loiJS: [...new Set(loi)], L }, null, 1)); await ctx.close(); });
