/* Cờ Tỷ Phú: tiền thuê nhà phải trừ người trả, cộng chủ đất, và phải THẤY ĐƯỢC trên thẻ sau khi quân tới nơi.
   Người chơi báo 25/12/2026: "thu tiền nhà mà không cộng trừ tiền". */
const C = require('./lib/chung'), fs = require('fs'), path = require('path'); const { test, expect, ngu } = C;
const GAME = path.join(C.GOC, 'games', 'co-ty-phu');

test('luật: chơi 60 ván toàn máy, mọi lần trả tiền thuê đều trừ và cộng đúng số tiền', async ({}, info) => {
  test.skip(info.project.name !== 'may-tinh', 'chỉ tính toán, không cần chạy trên nhiều trình duyệt');
  const m = { exports: {} }; new Function('module', 'exports', fs.readFileSync(path.join(GAME, 'game.js'), 'utf8'))(m, m.exports); const TP = m.exports; let soLan = 0; const sai = [];
  for (let g = 0; g < 60; g++) { const S = TP.newGame(Array.from({ length: 2 + g % 5 }, (_, i) => ({ name: 'P' + i, bot: true, lvl: ['easy', 'normal', 'hard'][(g + i) % 3] })), 1); let t = 1;
    for (let a = 0; a < 700 && S.phase === 'play'; a++) { const w = TP.whoActs(S)[0], b = S.cash.slice(), n0 = S.payN || 0, the = S.card && S.card.n, act = TP.botAction(S, w, t) || TP.timeoutAction(S, w, t); if (!TP.apply(S, w, act, t += 1000)) expect(TP.apply(S, w, TP.timeoutAction(S, w, t), t)).toBeTruthy();
      const ev = (S.pay || []).filter(e => e.n > n0); soLan += ev.filter(e => e.k === 'thue').length; S.cash.forEach(c => { if (c < 0 || !Number.isInteger(c)) sai.push(['âm hoặc lẻ', c]); });
      if (act.t !== 'roll' || !ev.length || (S.card && S.card.n) !== the || /phải nộp 50/.test(S.log.slice(0, 6).join())) continue; const d = S.seats.map(() => 0); ev.forEach(e => { if (e.f >= 0) d[e.f] -= e.a; if (e.t >= 0) d[e.t] += e.a; }); if (S.cash.some((c, i) => c - b[i] !== d[i])) sai.push([S.log[0], b, S.cash.slice(), d]); } }
  expect(soLan).toBeGreaterThan(500); expect(sai).toEqual([]); });

test.describe(() => { test.use({ serviceWorkers: 'block' });
async function vaoVan(page) {
  await page.addInitScript(() => { try { localStorage.setItem('pbg-skip', '1'); } catch (e) {} window.__no3d = 1; });
  await page.route('**/co-ty-phu/ui.js*', r => { const s = fs.readFileSync(path.join(GAME, 'ui.js'), 'utf8'), k = 'return {render,tickView(){}};'; expect(s).toContain(k); r.fulfill({ contentType: 'application/javascript', body: s.replace(k, 'window.__tp={get S(){return curS},get ME(){return curME},get disp(){return disp},get moving(){return moving},rr,place(){placeAll();}}; ' + k) }); });
  await page.goto('/games/co-ty-phu/'); await page.waitForFunction(() => typeof TP !== 'undefined' && document.querySelector('#br-go,#tp'), null, { timeout: 30000 }); await page.evaluate(() => { ['pbg-gate', 'pbg-login'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); document.body.classList.remove('pbg-locked'); });
  if (await page.locator('#br-go').count()) await page.locator('#br-go').click(); await page.waitForFunction(() => window.__tp && __tp.S && __tp.S.phase === 'play', null, { timeout: 30000 }); await page.evaluate(() => { window.__tpBusy = () => true; }); /* máy chơi đứng yên, bài thử tự điều khiển nước đi */
  await page.locator('.pk-ok').click({ timeout: 8000 }).catch(() => {}); await page.waitForFunction(() => __tp.S.seats.every((x, k) => !__tp.moving[k] && (__tp.disp[k] === undefined || __tp.disp[k] === __tp.S.pos[k])), null, { timeout: 30000 }); }
/* máy từ ô `tu` đi 7 bước tới `toi`, đất của người chơi; ghi lại con số trên thẻ từng lúc */
async function di(page, tu, toi, { mg = 0, nha = 0, chu = true, la = null, cuoi = toi } = {}) {
  await page.evaluate(([tu, toi, mg, nha, chu, la]) => { const T = __tp, S = T.S, ME = T.ME, B = (ME + 1) % S.seats.length; window.__tpBusy = () => true; Object.assign(S, { pk: null, pkUntil: 0, diceUntil: 0, card: null, auction: null, trade: null, debt: null, turn: B, step: 'roll', rolled: false, dbl: false, doubles: 0, turnAt: Date.now() + 9e5 }); S.jail = S.jail.map(() => -1); for (let i = 0; i < 40; i++) S.ow[i] = -1, S.hs[i] = 0, S.mg[i] = 0; S.cash = S.cash.map(() => 1000); S.pos = S.pos.map(() => 20); S.pos[B] = tu; if (chu) { S.ow[toi] = ME; S.hs[toi] = nha; S.mg[toi] = mg; } S.pos.forEach((x, k) => { T.disp[k] = x; }); if (la) S.dk[la[0]] = [la[1], ...S.dk[la[0]].filter(x => x !== la[1])]; T.rr(); T.place(); }, [tu, cuoi, mg, nha, chu, la]); await ngu(3200);
  await page.evaluate(() => { const T = __tp, S = T.S, ME = T.ME, B = (ME + 1) % S.seats.length; S.tx = Array(7).fill(30); /* túi chỉ còn cách ra 6 và 1: đi đúng 7 bước */ const ra = window.__ghi = { B, ME, buoc: [], cau: [], xu: [] }; let cu = ''; const doc = () => { const u = [...document.querySelectorAll('#hud .pb .pbm u')].map(e => +e.textContent), v = { tra: u[B], chu: u[ME], o: T.disp[B], toi: !T.moving[B] && T.disp[B] === S.pos[B] }, s = JSON.stringify(v); if (s !== cu) { cu = s; ra.buoc.push(v); } const c = [document.querySelector('#bnr.on'), document.querySelector('#tvc'), document.querySelector('#cardp .cdt span')].map(e => e ? e.textContent.trim() : ''); c.forEach(x => { if (x && !ra.cau.includes(x)) ra.cau.push(x); }); document.querySelectorAll('body>img[src*="xu.svg"]').forEach(e => { if (!e.__d) { e.__d = 1; ra.xu.push([parseFloat(e.style.left), parseFloat(e.style.top)]); } }); }; doc();
    window.__iv = setInterval(doc, 30); TP.apply(S, B, { t: 'roll' }, Date.now()); S.turnAt = Date.now() + 9e5; T.rr(); });
  expect(await page.evaluate(() => __tp.S.pos[__ghi.B])).toBe(cuoi); await page.waitForFunction(() => { const u = [...document.querySelectorAll('#hud .pb .pbm u')].map(e => +e.textContent); return !__tp.moving[__ghi.B] && __tp.disp[__ghi.B] === __tp.S.pos[__ghi.B] && __ghi.cau.some(x => /cho |thế chấp|thuế|Tiến t|Ngân hàng|tù/i.test(x)) && u.join() === __tp.S.cash.join(); }, null, { timeout: 25000 }); await ngu(600);
  return page.evaluate(() => { clearInterval(__iv); return { ...__ghi, that: [__tp.S.cash[__ghi.B], __tp.S.cash[__ghi.ME]] }; }); }

test('trả tiền thuê: số trên thẻ chỉ đổi khi quân đã tới nơi, trừ người trả và cộng chủ đất', async ({ page }) => {
  await vaoVan(page); const g = await di(page, 14, 21, { nha: 1 }); expect(g.that).toEqual([910, 1090]);
  expect(g.buoc.filter(x => !x.toi).every(x => x.tra === 1000 && x.chu === 1000), 'tiền đổi trước khi quân tới nơi: ' + JSON.stringify(g.buoc)).toBe(true); expect(g.buoc.some(x => x.toi && x.tra === 910)).toBe(true); expect(g.buoc.at(-1)).toMatchObject({ tra: 910, chu: 1090, toi: true }); expect(g.cau.join('|')).toMatch(/90Đ cho/i); expect(page.loi).toEqual([]); });

test('vừa qua Xuất Phát vừa trả tiền thuê: thấy riêng khoản +200 và khoản trả, xu không bay từ góc màn hình', async ({ page }) => {
  await vaoVan(page); const g = await di(page, 36, 3); expect(g.that).toEqual([1196, 1004]); const d = g.buoc.slice(1).map((x, i) => x.tra - g.buoc[i].tra).filter(Boolean).sort((a, b) => a - b); expect(d, 'các lần đổi số của người trả').toEqual([-4, 200]);
  expect(g.xu.length).toBeGreaterThan(0); expect(g.xu.filter(([x, y]) => x < 5 && y < 5), 'xu bay ra từ góc trên bên trái').toEqual([]); expect(page.loi).toEqual([]); });

test('vào đất đang thế chấp: không báo trả tiền, nói rõ là không mất tiền', async ({ page }) => {
  await vaoVan(page); const g = await di(page, 14, 21, { mg: 1 }); expect(g.that).toEqual([1000, 1000]); expect(g.cau.join('|')).toMatch(/thế chấp, không mất tiền/i); expect(g.cau.join('|')).not.toMatch(/trả tiền thuê/i); expect(g.buoc.every(x => x.tra === 1000 && x.chu === 1000)).toBe(true); expect(page.loi).toEqual([]); });

test('lá Cơ Hội "Tiến thẳng tới…": quân dừng ở ô Cơ Hội lật lá bài trước, rồi mới đi tiếp và trả tiền thuê', async ({ page }) => {
  await vaoVan(page); const g = await di(page, 15, 22, { la: ['chance', 0], cuoi: 39 }); expect(g.that).toEqual([950, 1050]); expect(g.buoc.map(x => x.o)).toContain(22); expect(g.cau.join('|')).toContain('Tiến thẳng tới Phố Cổ Hà Nội.');
  expect(g.buoc.filter(x => x.o !== 39).every(x => x.tra === 1000 && x.chu === 1000)).toBe(true); expect(g.buoc.at(-1)).toMatchObject({ tra: 950, chu: 1050 }); expect(page.loi).toEqual([]); });

test('ô Vào tù: quân tới ô Vào tù rồi mới bị đưa vào nhà tù', async ({ page }) => {
  await vaoVan(page); const g = await di(page, 23, 30, { chu: false, cuoi: 10 }); expect(g.buoc.map(x => x.o)).toContain(30); expect(g.buoc.at(-1).o).toBe(10); expect(g.that).toEqual([1000, 1000]); expect(page.loi).toEqual([]); });
test('xúc xắc: mặt ngửa của hai viên và số tổng vẽ trên bàn đúng bằng số ván dùng để đi', async ({ page }) => {
  await vaoVan(page); const xem = [];
  for (const [a, b] of [[1, 4], [2, 5], [3, 6], [4, 1], [5, 2], [6, 3]]) {
    await page.evaluate(([a, b]) => { const T = __tp, S = T.S, B = (T.ME + 1) % S.seats.length; Object.assign(S, { pk: null, pkUntil: 0, diceUntil: 0, card: null, auction: null, trade: null, debt: null, buy: -1, turn: B, step: 'roll', rolled: false, dbl: false, doubles: 0, turnAt: Date.now() + 9e5 }); S.jail = S.jail.map(() => -1); S.ow = S.ow.map(() => -1); S.pos = S.pos.map(() => 20); S.pos.forEach((x, k) => { T.disp[k] = x; }); S.tx = Array(7).fill((a - 1) * 6 + b - 1); TP.apply(S, B, { t: 'roll' }, Date.now()); T.rr(); }, [a, b]); await ngu(1700);
    xem.push(await page.evaluate(() => { const S = __tp.S, B = (__tp.ME + 1) % S.seats.length, mat = [0, 1].map(k => { const c = document.querySelector('#dice .td' + k + ' .tdc'), M = new DOMMatrix(getComputedStyle(c).transform); /* mặt ngửa: mặt có hướng chỉ lên trên nhiều nhất */
      return [...c.querySelectorAll('.tf')].map(f => { const m = M.multiply(new DOMMatrix(getComputedStyle(f).transform)); return [m.m32, f.querySelectorAll('i').length]; }).sort((x, y) => x[0] - y[0])[0][1]; }); return [...mat, +document.querySelector('#dice .dtot b').textContent, ...S.dice, S.pos[B] - 20]; }));
  }
  expect(xem).toEqual([[1, 4], [2, 5], [3, 6], [4, 1], [5, 2], [6, 3]].map(([a, b]) => [a, b, a + b, a, b, a + b])); expect(page.loi).toEqual([]); });
test('ô tô chạy trên đường: có xe, đang di chuyển, không chặn chạm, không làm trang cuộn', async ({ page }) => {
  await vaoVan(page); const vt = () => page.evaluate(() => [...document.querySelectorAll('.xel i')].map(e => getComputedStyle(e).transform)); const a = await vt(); expect(a.length).toBeGreaterThan(3); await ngu(1500); const b = await vt(); expect(b.length).toBe(a.length); expect(b).not.toEqual(a);
  const r = await page.evaluate(() => ({ cham: getComputedStyle(document.querySelector('.xel')).pointerEvents, ngang: document.documentElement.scrollWidth > innerWidth + 1, doc: document.documentElement.scrollHeight > innerHeight + 1 })); expect(r).toEqual({ cham: 'none', ngang: false, doc: false }); expect(page.loi).toEqual([]); });
});

test('ô Khí Vận trên bàn dùng hình rương giống lá bài, hình tải được', async ({ page }) => {
  test.setTimeout(90_000); await page.addInitScript(() => { try { localStorage.setItem('pbg-skip', '1'); } catch (e) {} window.__no3d = 1; }); const r = await page.request.get('/games/co-ty-phu/assets/ic/ruong.webp'); expect(r.ok()).toBe(true);
  const ui = fs.readFileSync(path.join(GAME, 'ui.js'), 'utf8'); expect(ui).toMatch(/chest:'<img class="cxi pop" src="assets\/ic\/ruong\.webp/); });
