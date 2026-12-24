/* HIỆU NĂNG: chơi vài phút (tua nhanh) rồi đo — không được sinh thêm timer, listener, phần tử DOM vô hạn;
   khi không ai làm gì thì màn hình phải đứng yên (không nhảy bố cục, không vẽ lại DOM liên tục). */
import fs from 'node:fs';
import { test, expect, gameIds, meta, settle, autopilot, over, pass, REAL } from '../lib/fixtures.mjs';
import { ROOT } from '../lib/games.mjs';
const only = process.env.GAMES ? process.env.GAMES.split(',') : gameIds();
const KN = JSON.parse(fs.readFileSync(ROOT + '/tests-game/known-issues.json', 'utf8'));
for (const id of only.filter(i => meta(i).table)) test(`${id}: chơi lâu không phình, đứng yên khi chờ`, async ({ game, page, context }) => {
  test.slow(); await page.setViewportSize({ width: 1366, height: 650 });
  if (!REAL.has(id)) await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') }); /* cài đồng hồ TRƯỚC rồi mới gắn bộ đếm timer */
  await page.addInitScript(() => { const T = window.__T = new Set(), si = setInterval, ci = clearInterval; window.setInterval = (...a) => { const i = si(...a); T.add(i); return i; }; window.clearInterval = i => { T.delete(i); ci(i); };
    window.__L = 0; for (const o of [window, document]) { const a = o.addEventListener, r = o.removeEventListener; o.addEventListener = function (...x) { window.__L++; return a.apply(this, x); }; o.removeEventListener = function (...x) { window.__L--; return r.apply(this, x); }; } });
  await game.start(id); await autopilot(page, id); await settle(page, 100);
  const think = /^(chess|chess-3d|co-tuong|co-vay)$/.test(id), M = () => page.evaluate(() => ({ dom: document.getElementsByTagName('*').length, timer: __T.size, listener: __L }));
  const run = async s => { for (let i = 0; i < s; i += 5) { await pass(page, id, 5000); if (i % 15 === 0) await settle(page, 0); if (await over(page)) await page.evaluate(() => { document.querySelector('#tb-modal')?.classList.remove('show'); Table.API.rematch(); }); } };
  await run(think ? 5 : 30); const a = await M(); const t0 = Date.now(); await run(think ? 15 : 90); const ms = Date.now() - t0; let b = await M();
  if (b.dom > a.dom * 1.6 + 400) { const c = b; await run(60); b = await M(); if (b.dom <= c.dom * 1.1) b.dom = Math.min(b.dom, a.dom); } /* nhiều bài hơn đầu ván thì hợp lệ; chỉ tính là phình khi CÒN tăng tiếp */
  /* đứng yên: ghi mọi thay đổi vị trí của khung và mọi lần thay cả mảng DOM trong 4 giây không ai đi */
  await page.evaluate(() => { clearInterval; window.__apStep = () => { }; }); await settle(page, 1200);
  const idle = await page.evaluate(async () => { const rect = () => [...document.querySelectorAll('.tb-top,.tb-top button,#nv-ord,#nv-ord>*,#tb-game,#tb-game>*,#tb-game button')].map(e => { const r = e.getBoundingClientRect(); return (e.id ? '#' + e.id : e.tagName + '.' + e.className) + ' “' + e.textContent.trim().slice(0, 12).replace(/\d+/g, '#') + '” ' + [r.left, r.top, r.width, r.height].map(Math.round).join(); });
    let big = 0; const G = document.getElementById('tb-game'), mo = new MutationObserver(l => l.forEach(m => { if (m.type === 'childList' && m.target === G) big++; })); mo.observe(G, { childList: true, subtree: true });
    const S = window.__ap.S, v = S && S.v, r0 = rect(); await new Promise(r => { let n = 0; const f = () => ++n > 180 ? r() : requestAnimationFrame(f); f(); }); mo.disconnect(); const r1 = rect(); return { moved: r1.filter((x, i) => { const n = t => (t || '').match(/(-?\d+),(-?\d+),(-?\d+),(-?\d+)$/)?.slice(1).map(Number) || [0, 0, 0, 0], A = n(x), B = n(r0[i]); return A.some((v, k) => Math.abs(v - B[k]) > 4); /* nhịp sáng nhẹ tới 4px không tính là nhảy */ }).slice(0, 6).map((x) => x + ' ← ' + r0[r1.indexOf(x)]), big, played: (window.__ap.S || {}).v !== v }; });
  fs.mkdirSync(ROOT + '/tests-game/.out/perf', { recursive: true }); fs.writeFileSync(`${ROOT}/tests-game/.out/perf/${id}.json`, JSON.stringify({ a, b, ms, idle }));
  expect(b.timer - a.timer, `timer tăng ${a.timer} → ${b.timer}`).toBeLessThanOrEqual(3);
  expect(b.listener - a.listener, `listener tăng ${a.listener} → ${b.listener}`).toBeLessThanOrEqual(6);
  expect(b.dom, `DOM tăng ${a.dom} → ${b.dom}`).toBeLessThanOrEqual(a.dom * 1.6 + 400);
  if (!idle.played && !KN[id + ':idle']) { expect(idle.moved, 'bố cục nhảy khi không ai đi').toEqual([]); expect(idle.big, 'vẽ lại cả bàn khi không ai đi').toBeLessThanOrEqual(2); }
  expect([...new Set(game.errors)]).toEqual([]);
});
