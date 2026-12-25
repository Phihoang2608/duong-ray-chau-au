/* ĐO (nhánh tạm): tab 2 thắng một ván, bao lâu thì rank tới máy chủ, và có bao giờ không tới không */
const fs = require('fs'); const C = require('./lib/chung'); const { test, expect, ngu } = C;
test('đo rank tới máy chủ', async ({ page, context }, info) => { test.setTimeout(170000);
  const tk = await C.taoTK('Hai Tab'); await C.dangNhap(page, tk, '/index.html'); await C.mocDuLieu(page, tk.uid); const t2 = C.nghe(await context.newPage()); await t2.goto('/index.html'); await C.daVao(t2, tk.uid); await C.coHoSo(t2, tk.ten);
  await t2.evaluate(() => { const D = firebase.firestore.DocumentReference.prototype, S = D.set, G = D.get; window.__n = []; const g = (k, f) => function (...x) { const e = { k, t: Date.now() }; if (k === 'ghi') { if (!x[0] || !x[0].prog) e.k = 'ghi-khac'; else e.m = Object.keys(x[0].prog).join(','); } window.__n.push(e); const r = f.apply(this, x); r.then(() => { e.x = Date.now(); }, z => { e.x = Date.now(); e.loi = String(z && z.code || z); }); return r; }; D.set = g('ghi', S); D.get = g('doc', G); });
  await ngu(3500); const a = await C.chup(tk.uid);
  const t0 = await t2.evaluate(() => { const t = Date.now(); PBG.prog.onGame({ win: true, online: true, n: 4, mins: 12, game: 'tien-len', title: 'Tiến Lên' }); return t; });
  let b, rank = null, exp = null; while (Date.now() - t0 < 45000) { b = await C.chup(tk.uid); const d = Date.now() - t0; if (rank === null && b.rank > a.rank) rank = d; if (exp === null && b.xp > a.xp) exp = d; if (rank !== null && exp !== null) break; await ngu(200); }
  const s = await t2.evaluate(t => ({ n: window.__n.map(e => [e.k, e.t - t, e.x ? e.x - t : 'treo', e.loi || '', /(^|,)rp(,|$)/.test(e.m || '') ? 'RP' : '']), rp: PBG.prog.G().rp }), t0);
  let sau = ''; if (rank !== null && exp !== null) { await ngu(3000); b = await C.chup(tk.uid); await page.bringToFront(); await page.evaluate(() => PBG.prog.onRound({ win: false, online: false, title: 'thử', game: 'poker' })); await ngu(16000); const c = await C.chup(tk.uid); sau = c.rank >= b.rank && c.xp >= b.xp && c.xu >= b.xu ? 'giu' : 'MAT'; }
  const ghi = s.n.filter(e => e[0] === 'ghi' && e[4]); fs.appendFileSync('ket-do.txt', `rank ${rank} exp ${exp} goi ${ghi[0] ? ghi[0][1] : '-'} xong ${ghi[0] ? ghi[0][2] : '-'} may ${s.rp} ${sau}` + (rank === null || rank > 4000 || sau === 'MAT' ? ' CT ' + JSON.stringify(s.n) : '') + '\n');
});
