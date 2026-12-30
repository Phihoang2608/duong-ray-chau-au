/* TẠM (không gộp vào main): chụp màn người xem và menu ba chấm của từng game trên điện thoại dọc 360x740 */
const C = require('./lib/chung'), fs = require('fs'), path = require('path'); const { test, expect, cham, ngu, GAMES } = C;
const RA = process.env.RA || '/tmp/ra/anh'; fs.mkdirSync(RA, { recursive: true });
const CO = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
test.use(CO);
const anh = (p, ten) => p.screenshot({ type: 'jpeg', quality: 70, path: path.join(RA, ten + '.jpg') }).catch(() => {});
const batDau = async p => { const n = p.locator('#br-go,[data-go].tbtn.pri').first(); await n.waitFor({ timeout: 25_000 }); await cham(p, n); };
const maXem = p => expect.poll(() => p.evaluate(() => window.PBG && PBG.xemMa || ''), { timeout: 25_000 }).toMatch(/^[A-Z0-9]{4,6}$/).then(() => p.evaluate(() => PBG.xemMa));
const MENU = ['#dq-more', '#tb-more', '#tb-menubtn'];
async function moMenu(p) { for (const q of MENU) { const l = p.locator(q).first(); if (await l.count() && await l.isVisible().catch(() => false)) { await l.click({ timeout: 4000 }).catch(() => {}); await ngu(500); return q; } } return ''; }
async function dongMenu(p) { await p.keyboard.press('Escape').catch(() => {}); await p.mouse.click(5, 400).catch(() => {}); await ngu(300); }
async function menuChu(p) { return p.evaluate(() => { const v = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.display !== 'none' && s.visibility !== 'hidden'; };
  const box = [...document.querySelectorAll('#tb-dd.open,#dq-options:not([hidden]),#tb-menu:not([hidden]),#tb-dd')].find(v); if (!box) return [];
  return [...box.querySelectorAll('button,a,.dq-muc,[role=menuitem]')].filter(v).map(b => (b.innerText || b.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean); }); }
async function cat(p) { return p.evaluate(() => { const out = []; const root = document.getElementById('tb-game'); if (!root) return out;
  for (const el of root.querySelectorAll('*')) { const s = getComputedStyle(el); if (!/hidden|clip/.test(s.overflowY + s.overflow) || el.clientHeight < 20) continue; const r = el.getBoundingClientRect(); if (r.width < 30) continue;
    for (const c of el.querySelectorAll('.bmc,.card,img,canvas,[class*="card"],[class*="cd"],.pile,button')) { const q = c.getBoundingClientRect(); if (q.width < 20 || q.height < 20) continue; if (q.top < r.bottom - 4 && q.bottom > r.bottom + 6) { out.push((el.id ? '#' + el.id : '.' + String(el.className).trim().split(/\s+/).slice(0, 2).join('.')) + ' cắt ' + (c.className && String(c.className).slice(0, 30)) + ' ' + Math.round(q.bottom - r.bottom) + 'px'); break; } }
    if (out.length > 6) break; } return out; }); }
async function choiVai(p, g) { if (g !== 'bien-muoi') return; for (let i = 0; i < 16; i++) { await p.evaluate(() => { const S = window.__S, A = Table.API, me = A.me(); if (!S || S.phase !== 'play' || S.turn !== me) return; const st = S.step; if (st === 'draw') A.act({ t: 'deck' }); else if (st === 'keep') A.act({ t: 'keep', i: 0, pile: 0 }); else if (st === 'play') A.act({ t: 'end' }); else A.act({ t: 'skip' }); }).catch(() => {}); await ngu(1500); } }
async function caiDat(p, g, ten) { if (!['bien-muoi', 'tien-len'].includes(g)) return; await moMenu(p); const s = p.locator('#tb-sound'); if (await s.isVisible().catch(() => false)) { await s.click().catch(() => {}); await ngu(1200); await anh(p, g + '-' + ten); await p.locator('.cd-ov .cd-x').click({ timeout: 3000 }).catch(() => {}); await ngu(400); } else await dongMenu(p);
  await moMenu(p); const r = p.locator('#tb-rules'); if (await r.isVisible().catch(() => false)) { await r.click().catch(() => {}); await ngu(1500); await anh(p, g + '-' + ten + '-luat'); await p.locator('#tb-rpage .x').click({ timeout: 3000 }).catch(() => {}); await ngu(400); } else await dongMenu(p); }
const DS = (process.env.GAMES_THU ? process.env.GAMES_THU.split(',') : GAMES.filter(g => g !== 'rung-tranh-ba'));
const N = +(process.env.NHOM_SO || 1), K = +(process.env.NHOM || 0);
test('chụp xem + menu', async ({ page, browser }, info) => {
  test.setTimeout(900_000); const a = await C.taoTK('Datey Babey'), b = await C.taoTK('Khán Giả'), bao = []; await C.dangNhap(page, a, '/index.html');
  const ctx = await browser.newContext({ ...info.project.use, ...CO, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const k = C.nghe(await ctx.newPage()); await C.dangNhap(k, b, '/index.html');
  for (const g of DS.filter((_, i) => i % N === K)) { try { await page.goto(`/games/${g}/`); await batDau(page); const ma = await maXem(page);
      await k.goto(`/games/${g}/#s-${ma}`); await k.waitForFunction(() => document.body.classList.contains('xem') && (document.body.classList.contains('ingame') || (typeof NET !== 'undefined' && NET.inGame)), null, { timeout: 30_000 }); await choiVai(page, g); await ngu(6000); await C.donBang(k); await C.donBang(page);
      await anh(k, g + '-1-xem'); const cx = await cat(k); await anh(page, g + '-2-choi'); const cc = await cat(page);
      const q1 = await moMenu(k); await anh(k, g + '-3-menu-xem'); const m1 = await menuChu(k); await dongMenu(k);
      const q2 = await moMenu(page); await anh(page, g + '-4-menu-choi'); const m2 = await menuChu(page); await dongMenu(page); await caiDat(page, g, '5-caidat-choi');
      bao.push({ g, catXem: cx, catChoi: cc, menuXem: [q1, m1.length, m1.join(' | ')], menuChoi: [q2, m2.length, m2.join(' | ')], loi: k.loi.concat(page.loi).slice(0, 3) }); k.loi.length = 0; page.loi.length = 0;
    } catch (e) { await anh(k, g + '-hong-xem'); await anh(page, g + '-hong-choi'); bao.push({ g, hong: String(e.message || e).slice(0, 200) }); } }
  fs.writeFileSync(path.join(RA, 'bao-' + K + '.json'), JSON.stringify(bao, null, 1)); await ctx.close(); });
