# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: games-rung-tranh-ba-chon-phe.spec.mjs >> rung-tranh-ba – Chim đánh khu có hai phe, chọn Liên minh rồi nộp lá: hộp tắt hẳn, bấm tiếp được
- Location: e2e/games-rung-tranh-ba-chon-phe.spec.mjs:5:3

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  locator('#chooseBox')
Expected: hidden
Received: visible
Timeout:  3000ms

Call log:
  - Expect "toBeHidden" locator('#chooseBox') with timeout 3000ms
  - waiting for locator('#chooseBox')
    10 × locator resolved to <div class="gan" id="chooseBox">…</div>
       - unexpected value "visible"

```

```yaml
- text: Đánh phe nào?
- button "Liên minh"
- button "Mèo"
- button "Hủy"
```

# Test source

```ts
  1  | /* RỪNG TRANH BÁ (chủ web báo 29/12/2026 14:49): lượt Chim đánh vào khu có hai phe, chọn phe xong mà hộp "Đánh phe nào?" không tắt, nằm che cả màn hình nên không bấm được gì nữa.
  2  |    Dựng đúng tình huống: đánh trúng ký hiệu cảm thông, game hỏi nộp 1 lá cho Liên minh. Bấm bằng chuột thật để lớp nào che thì bài này đỏ. */
  3  | import { test, expect, prep, watch, startGame, Broker } from '../lib/fixtures.mjs';
  4  | for (const [ten, bam] of [['chọn Liên minh rồi nộp lá', 'wood'], ['chọn Mèo', 'cat'], ['Hủy', 'huy']])
  5  |   test(`rung-tranh-ba – Chim đánh khu có hai phe, ${ten}: hộp tắt hẳn, bấm tiếp được`, async ({ browser }, info) => {
  6  |     test.slow(); const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  7  |     await prep(ctx, { broker: new Broker(), seed: 7, ls: { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_bird: '1', rtb_tip_wood: '1', rtb_tip_vag: '1' } }); const p = await ctx.newPage(), loi = watch(p);
  8  |     await startGame(p, 'rung-tranh-ba', 'max'); await p.waitForFunction(() => document.querySelector('#askBox.on [data-ask]'), null, { timeout: 60000, polling: 100 }); await p.evaluate(() => { const { S } = __game; for (const f in S.ai) S.ai[f] = false; });
  9  |     /* đi hết phần bày quân: có Xong thì bấm Xong, không thì chọn ô đầu */
  10 |     await expect.poll(() => p.evaluate(() => { const S = __game.S, L = [...document.querySelectorAll('#askBox.on [data-ask]')], x = L.find(b => /Xong|Đặt giúp/.test(b.textContent)); if (!S.tung && L.length) (x || L[0]).click(); return !!S.tung && !S.busy && !S.lock; }), { timeout: 90000, intervals: [700] }).toBe(true); await p.evaluate(() => __game.vqIdle());
  11 |     /* phe đi đầu có thể đang được hỏi (Lãng khách: trượt đi đâu): trả lời ô cuối, tới khi bàn yên */
  12 |     await expect.poll(() => p.evaluate(async () => { const S = __game.S, L = [...document.querySelectorAll('#askBox.on [data-ask]')]; if (L.length) { L.at(-1).click(); return false; } await __game.vqIdle(); return !S.pend && !S.busy && !S.lock; }), { timeout: 60000, intervals: [800] }).toBe(true);
  13 |     const khu = await p.evaluate(() => { const g = __game, S = g.S, i = g.CL.findIndex((c, i) => !S.cl[i].keep && !S.cl[i].w.bird && !S.cl[i].slots.some(Boolean)), k = S.cl[i]; for (const f of ['cat', 'wood', 'vag']) { S.ai[f] = true; S.hand[f] = []; } S.ai.bird = false;
  14 |       Object.assign(k.w, { bird: 3, cat: 1, wood: 0 }); k.sym = true; S.sup.wood.sym--; const l = S.deck.findIndex(c => c.split('|')[1] === g.CL[i].suit); S.hand.bird = S.deck.splice(l, 1);
  15 |       Object.assign(S, { turn: 'bird', phase: 'day', cstep: false, cur: null, pick: null, armed: null, sel: null, mode: null }); for (const c in S.decree) S.decree[c] = c === 'attack' ? [{ suit: 'bird', viz: true, done: false }, { suit: 'bird', viz: false, done: false }] : []; g.setPhase('noon', 'bird', false); g.refresh(); g.decreeAdvance(); return i; });
  16 |     await expect.poll(() => p.evaluate(() => __game.S.armed)).toBe('attack'); await p.evaluate(i => __game.tapClearing(i), khu); const hop = p.locator('#chooseBox'); await expect(hop).toBeVisible();
  17 |     const dau = await p.evaluate(() => __game.S.cl.reduce((a, c) => a + (c.sym ? 1 : 0), 0)); const n = bam === 'huy' ? hop.locator('.huy') : hop.locator(`.luoi button[title="${bam === 'cat' ? 'Mèo' : 'Liên minh'}"]`); const r = await n.boundingBox(); const ch = async k => { await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/ra/${bam}-${k}.png` }); }; await ch("truoc"); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(bam === "wood" ? 14000 : 1500); await ch("sau");
> 18 |     await expect(hop).toBeHidden({ timeout: 3000 }); expect(await p.evaluate(() => { const L = []; for (let x = .1; x < 1; x += .2) for (let y = .1; y < 1; y += .2) { const e = document.elementFromPoint(innerWidth * x, innerHeight * y); if (e && e.closest('#chooseBox')) L.push([x, y]); } return L; }), 'không còn gì che màn hình').toEqual([]);
     |                       ^ Error: expect(locator).toBeHidden() failed
  19 |     if (bam === 'wood') { const la = p.locator('#askBox.on [data-ask]'); await expect(la).toHaveCount(1, { timeout: 40000 }); await expect(hop).toBeHidden(); const q = await la.boundingBox(); await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await expect(p.locator('#askBox')).toBeHidden(); expect(await p.evaluate(() => __game.S.hand.bird.length)).toBe(0); expect(await p.evaluate(() => __game.S.cl.reduce((a, c) => a + (c.sym ? 1 : 0), 0))).toBe(dau - 1); }
  20 |     /* lệnh Đánh thứ hai tới lượt (Hủy thì vẫn là lệnh đầu): chọn khu mở được hộp mới */
  21 |     if (bam !== 'huy') await expect.poll(() => p.evaluate(() => __game.S.decree.attack[0].done), { timeout: 40000 }).toBe(true);
  22 |     await expect.poll(() => p.evaluate(() => !__game.S.pend && !__game.S.lock && !__game.S.busy), { timeout: 40000 }).toBe(true); if (bam === 'huy') { await p.evaluate(i => { const S = __game.S; S.sel = null; S.armed = 'attack'; S.armedAt = S.turn + S.phase; __game.tapClearing(i); }, khu); await expect(hop).toBeVisible(); }
  23 |     expect(loi).toEqual([]); await ctx.close();
  24 |   });
  25 | 
```