# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: games-rung-tranh-ba-may.spec.mjs >> rung-tranh-ba – bốn máy chơi 5 vòng, Mèo đi trước, hạt 3: không ai đứng đơ
- Location: e2e/games-rung-tranh-ba-may.spec.mjs:6:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "TypeError: Cannot read properties of undefined (reading 'forEach') |     at bfsDist (http://localhost:8791/games/rung-tranh-ba/:2915:49) |     at stepToward (http://localhost:8791/games/rung-tranh-ba/:2928:13)",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic:
    - 'button "Đội Mèo, Bảo Bình: 1 điểm, 2 lá bài. Chạm để xem tình hình" [ref=e3] [cursor=pointer]':
      - generic [ref=e4]: "1"
      - generic [ref=e6]: "2"
      - generic [ref=e7]: Bảo Bình
      - generic "Còn 14 quân trong kho, có 2 gỗ" [ref=e8]:
        - generic [ref=e9]:
          - img "Quân còn" [ref=e10]
          - text: "14"
        - generic [ref=e11]:
          - img "Gỗ" [ref=e12]
          - text: "2"
    - 'button "Đội Chim, Thiên Bình: 0 điểm, 3 lá bài. Chạm để xem tình hình" [ref=e14] [cursor=pointer]':
      - generic [ref=e15]: "0"
      - generic [ref=e17]: "3"
      - generic [ref=e18]: Thiên Bình
      - generic "Còn 14 quân trong kho" [ref=e19]:
        - generic [ref=e20]:
          - img "Quân còn" [ref=e21]
          - text: "14"
    - 'button "Liên minh Rừng, Xử Nữ: 0 điểm, 3 lá bài. Chạm để xem tình hình" [ref=e23] [cursor=pointer]':
      - generic [ref=e24]: "0"
      - generic [ref=e26]: "3"
      - generic [ref=e27]: Xử Nữ
      - generic "Còn 10 quân trong kho, có 3 lá ủng hộ" [ref=e28]:
        - generic [ref=e29]:
          - img "Quân còn" [ref=e30]
          - text: "10"
        - generic [ref=e31]:
          - img "Lá ủng hộ" [ref=e32]
          - text: "3"
    - 'button "Lãng khách, Song Ngư: 0 điểm, 3 lá bài. Chạm để xem tình hình" [ref=e34] [cursor=pointer]':
      - generic [ref=e35]: "0"
      - generic [ref=e37]: "3"
      - generic [ref=e38]: Song Ngư
    - generic [ref=e39]:
      - generic [ref=e40]: Vòng 1
      - generic "Chồng bài rút" [ref=e41]: "38"
    - button "Tình hình của Lãng khách" [ref=e45] [cursor=pointer]:
      - generic [ref=e46]: Lãng khách
      - generic "5 món sẵn sàng trên 5 món đồ" [ref=e47]
      - generic "Quan hệ với các phe" [ref=e60]:
        - generic [ref=e61]:
          - 'generic "Đội Mèo: Trung lập" [ref=e62]': "0"
          - 'generic "Đội Chim: Trung lập" [ref=e64]': "0"
          - 'generic "Liên minh Rừng: Trung lập" [ref=e66]': "0"
      - generic "Nhiệm vụ đã xong" [ref=e68]:
        - generic [ref=e69]:
          - generic [ref=e70]: "0"
          - generic [ref=e73]: "0"
          - generic [ref=e76]: "0"
    - generic "Sáng sớm"
  - generic:
    - generic [ref=e79]:
      - button "Thêm" [ref=e80] [cursor=pointer]
      - text: "Mic: tắt Nghe bạn: bật"
    - generic:
      - generic: Lãng khách
      - generic: đang đi
  - generic:
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic:
      - generic: "1"
      - generic "Gỗ": "2"
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic: "1"
    - generic: "6"
  - generic: "1"
  - button "Sang Ban ngày ▸" [disabled] [ref=e85]:
    - generic [ref=e89]: Chờ lượt
```

# Test source

```ts
  1  | /* RỪNG TRANH BÁ, máy tự chơi (chủ web báo 29/12/2026 19:37): Lãng khách máy đứng đơ ngay lượt đầu rồi cả ván đứng theo, vì lúc nó trượt ra khỏi rừng thì cảnh báo lượt còn đang diễn.
  2  |    Cho máy cầm đủ bốn phe chơi 5 vòng với giờ giả: không lỗi, phe nào cũng có lượt ở mọi vòng, Lãng khách ra khỏi rừng và có đi lại. */
  3  | import { test, expect, prep, watch, startGame, Broker } from '../lib/fixtures.mjs';
  4  | const VONG = +process.env.VONG || 5, HAT = (process.env.HAT || '3,8').split(',').map(Number);
  5  | for (const hat of HAT) for (const dau of ['vag', 'cat'])
  6  |   test(`rung-tranh-ba – bốn máy chơi ${VONG} vòng, ${dau === 'vag' ? 'Lãng khách' : 'Mèo'} đi trước, hạt ${hat}: không ai đứng đơ`, async ({ browser }, info) => {
  7  |     test.setTimeout(900_000); const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  8  |     await prep(ctx, { broker: new Broker(), seed: hat, ls: { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_bird: '1', rtb_tip_wood: '1', rtb_tip_vag: '1' } }); const p = await ctx.newPage(), loi = watch(p); await p.clock.install();
  9  |     await startGame(p, 'rung-tranh-ba', 'max'); await p.waitForFunction(() => document.querySelector('#askBox.on [data-ask]'), null, { timeout: 60000, polling: 100 });
  10 |     await p.evaluate(() => { __game.renderer.render = () => {}; }); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 500));
  11 |     /* Mèo là người: đặt nhà xong thì giao nốt cho máy, giữ nguyên phần bày quân thật; rồi xếp phe cần thử đi đầu */
  12 |     for (let i = 0; i < 60 && !await p.evaluate(() => !!__game.S.tung); i++) { await p.evaluate(() => { const L = [...document.querySelectorAll('#askBox.on [data-ask]')], x = L.find(b => /Xong|Đặt giúp/.test(b.textContent)); if (L.length) (x || L[0]).click(); }); await p.clock.runFor(500); }
  13 |     await p.evaluate(f => { const S = __game.S; S.ai.cat = true; S.order = [f, ...S.order.filter(x => x !== f)]; S.turn = f; }, dau);
  14 |     const luot = {}, cho = []; let im = 0, cu = ''; for (let i = 0; i < 2600; i++) { await p.clock.runFor(1000); const t = await p.evaluate(() => { const S = __game.S; return { r: S.round, f: S.turn, ph: S.phase, at: S.vag.at, fo: S.vag.fo, stay: S.vag.stay, over: S.over, vp: S.vp, k: [S.turn, S.phase, S.round, S.lui, S.logs && S.logs.length, JSON.stringify(S.vp), JSON.stringify(S.cl.map(c => [c.w, c.sym])), S.vag.at, S.vag.items.map(i => i.st).join('')].join() }; });
  15 |       (luot[t.r] ||= new Set()).add(t.f); if (cho.at(-1) !== t.at) cho.push(t.at); im = t.k === cu ? im + 1 : 0; cu = t.k; if (t.over || t.r > VONG || im > 60) { console.log('KQ may', hat, dau, 'vong', t.r, 'im', im, 'cho', cho.join(' '), JSON.stringify(t.vp), 'LOI', JSON.stringify(loi)); break; } }
> 16 |     expect(loi).toEqual([]); expect(im, 'cả ván đứng yên quá 60 giây').toBeLessThan(60); for (const r in luot) if (+r <= VONG && luot[+r + 1]) expect([...luot[r]].sort(), 'vòng ' + r).toEqual(['bird', 'cat', 'vag', 'wood']); expect(cho.filter(x => x >= 0).length, 'Lãng khách phải đi lại').toBeGreaterThan(2); await ctx.close();
     |                 ^ Error: expect(received).toEqual(expected) // deep equality
  17 |   });
  18 | 
```