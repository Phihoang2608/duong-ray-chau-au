/* TẠM: quay từng khung hình (thời gian giả lập đều 40 ms một khung) bản cũ và bản mới */
import { test, prep, Broker, startGame } from '../lib/fixtures.mjs';
import { ROOT } from '../lib/games.mjs';
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const RA = process.env.RA || '/tmp/ra', B = 40; fs.mkdirSync(RA, { recursive: true });
const CO = (process.env.CO || '384x853').split('x').map(Number);
for (const v of ['truoc', 'sau']) for (const [ma, ten, ms] of [['ban', 'bắn 1 phát', 3600], ['sung-may', 'súng máy', 3000], ['thuoc-no', 'thuốc nổ: chuyền rồi nổ', 7600]]) test(`quay ${v} ${ma}`, async ({ browser }) => { test.setTimeout(600000);
  const ctx = await browser.newContext({ viewport: { width: CO[0], height: CO[1] }, deviceScaleFactor: 1.875, hasTouch: true, isMobile: true, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + (v === 'truoc' ? 8792 : 8791) }); await prep(ctx, { name: 'Minh', broker: new Broker(), seed: 7 }); const p = await ctx.newPage(); const loi = []; p.on('pageerror', e => loi.push(e.message));
  await p.route(/\/games\/bang\/(index\.html)?(\?.*)?$/, async r => { const q = await r.fetch(), t = await q.text(); await r.fulfill({ body: t.replace('render:BGUI.render,', 'render:(...a)=>window.__khoa||BGUI.render(...a),').replace('tickView:BGUI.tickView,', 'tickView:()=>{},'), contentType: 'text/html; charset=utf-8' }); });
  await p.clock.install({ time: new Date('2026-12-28T10:00:00+07:00') }); await startGame(p, 'bang', 'max'); await p.evaluate(() => { window.__khoa = 1; }); for (const f of ['ghe-bang', 'canh-bang']) await p.addScriptTag({ path: `${ROOT}/tests-game/lib/${f}.js` });
  await p.addStyleTag({ content: '#msr-bub,.pbg-toast,#pbg-toast,#tb-toast,#pbg-gate,#pbg-login,#pj-ov{display:none!important}' });
  await p.clock.pauseAt(new Date('2026-12-28T10:05:00+07:00')); await p.evaluate(t => { __bangCanhDong(t); }, ten); await p.clock.runFor(1200); await p.waitForTimeout(800);
  await p.evaluate(() => { document.getAnimations().forEach(a => { try { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); } catch (e) { } }); window.__buoc = b => { document.getAnimations().forEach(a => { try { if (a.__c == null) { a.__c = 0; a.pause(); } const T = a.effect.getComputedTiming(); a.__c += b; if (T.endTime !== Infinity && a.__c >= T.endTime) a.finish(); else a.currentTime = a.__c; } catch (e) { } }); }; });
  const D = `/tmp/khung-${v}-${ma}`; fs.mkdirSync(D, { recursive: true }); let n = 0; const chup = () => p.screenshot({ path: `${D}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
  for (let i = 0; i < 8; i++) await chup(); await p.evaluate(() => { __bangChay(); }); for (let t = 0; t < ms; t += B) { await p.clock.runFor(B); await p.evaluate(b => __buoc(b), B); await chup(); }
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(1000 / B), '-i', `${D}/%04d.jpg`, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${RA}/${v}-${ma}.mp4`]); console.log('LOI', v, ma, loi); await ctx.close(); });
