/* TẠM: chụp cùng các màn Trao đổi của một bản Cờ Tỷ Phú (để so hai bản). Không đưa vào main. */
const C = require('./lib/chung'), fs = require('fs'), path = require('path'); const { test, expect, ngu, cham } = C;
const GAME = path.join(C.GOC, 'games', 'co-ty-phu'), ANH = path.join(__dirname, 'bao-cao', 'so-sanh');
const anh = async (p, info, ten) => { fs.mkdirSync(ANH, { recursive: true }); await p.screenshot({ type: 'jpeg', quality: 82, path: path.join(ANH, info.project.name + '-' + ten + '.jpg') }).catch(() => {}); };
test.use({ serviceWorkers: 'block' });
test('so sánh màn Trao đổi', async ({ page }, info) => {
  test.setTimeout(120_000); await page.addInitScript(() => { window.__no3d = 1; try { localStorage.setItem('pbg-skip', '1'); } catch (e) {} });
  await page.route('**/co-ty-phu/ui.js*', r => { const s = fs.readFileSync(path.join(GAME, 'ui.js'), 'utf8'), k = 'return {render,tickView(){}};'; r.fulfill({ contentType: 'application/javascript', body: s.replace(k, 'window.__tp={get S(){return curS},get ME(){return curME},get disp(){return disp},rr,place(){placeAll();}}; ' + k) }); });
  await page.goto('/games/co-ty-phu/'); await page.waitForFunction(() => typeof TP !== 'undefined' && document.querySelector('#br-go,#tp'), null, { timeout: 30000 }); await page.evaluate(() => { ['pbg-gate', 'pbg-login'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); document.body.classList.remove('pbg-locked'); });
  if (await page.locator('#br-go').count()) await page.locator('#br-go').click(); await page.waitForFunction(() => window.__tp && __tp.S && __tp.S.phase === 'play' && !document.getElementById('dice-ov'), null, { timeout: 30000 });
  const ME = await page.evaluate(() => __tp.ME), B = await page.evaluate(ai => { const S = __tp.S, n = S.seats.length, B = (ai + 1) % n; window.__tpBusy = () => true; Object.assign(S, { pk: S.pk.map(() => 1), pkUntil: 0, diceUntil: 0, card: null, auction: null, trade: null, debt: null, turn: ai, step: 'end', rolled: 1, dbl: false, doubles: 0, turnAt: Date.now() + 9e5 }); S.jail = S.jail.map(() => -1); for (let i = 0; i < 40; i++) S.ow[i] = -1, S.hs[i] = 0, S.mg[i] = 0;
    [6, 11, 24, 26, 35, 39].forEach(i => S.ow[i] = ai); [8, 15, 18, 25].forEach(i => S.ow[i] = B); S.cash = S.cash.map(() => 1000); S.pos = S.pos.map(() => 20); S.pos.forEach((x, k) => { __tp.disp[k] = x; }); __tp.rr(); __tp.place(); return B; }, ME);
  await ngu(2500); await anh(page, info, '1-nut-trao-doi');
  const ch = async q => { try { await cham(page, q, { cho: false }); } catch (e) {} await ngu(250); };
  await ch('#bar [data-a="trade"]'); await ngu(400); await anh(page, info, '2-mo-bang');
  if (await page.locator(`#ov [data-a="tto"][data-to="${B}"]`).count()) await ch(`#ov [data-a="tto"][data-to="${B}"]`);
  await ch('#ov [data-k="gp"][data-sq="6"]'); await page.evaluate(() => { const e = document.querySelector('#ov [data-k="wp"][data-sq="18"]'); if (e) e.scrollIntoView({ block: 'center' }); }); await ch('#ov [data-k="wp"][data-sq="18"]');
  await page.locator('#ov [data-tr="gc"]').fill('400').catch(() => {}); await page.locator('#ov [data-tr="gc"]').dispatchEvent('input').catch(() => {}); await page.evaluate(() => document.activeElement && document.activeElement.blur()); await ngu(400);
  await page.evaluate(() => { const s = document.querySelector('#ov .sh'); if (s) s.scrollTop = 0; }); await ngu(300); await anh(page, info, '3-bang-soan-tren');
  await page.evaluate(() => { const s = document.querySelector('#ov .sh'); if (s) s.scrollTop = 99999; }); await ngu(300); await anh(page, info, '4-bang-soan-duoi');
  await ch('#ov [data-a="close"]'); await page.evaluate(([ME, B]) => { const S = __tp.S; S.trade = { from: B, to: ME, gp: [18], wp: [6], gc: 100, wc: 0, gj: 0, wj: 0 }; S.turn = B; __tp.rr(); }, [ME, B]); await ngu(1200); await anh(page, info, '5-nguoi-nhan-de-nghi');
  await ch('#ov [data-a="accept"]'); await ngu(700); await anh(page, info, '6-sau-khi-dong-y');
  expect(await page.evaluate(ME => __tp.S.ow[18] === ME, ME)).toBe(true);
});
