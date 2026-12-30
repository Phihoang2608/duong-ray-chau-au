/* DỮ LIỆU NGƯỜI CHƠI: máy chủ giả có nhớ, gộp giống Firestore set(merge).
   25/12/2026 (GitHub, máy tính, bài "rời máy 6 tiếng"): vật phẩm trên máy chủ thành rỗng, xu và rank còn. Dấu vết đó chỉ có khi web đồng bộ lại mà nhận về hồ sơ THIẾU MỤC:
   web tự điền mặc định (vật phẩm rỗng, EXP 0) rồi ghi ngược lên. Bài này dựng đúng tình huống ấy. */
import { test, expect, dismiss } from '../lib/fixtures.mjs';
const HO = { name: 'Phi', nameLower: 'phi', avatar: 'a:gau', createdAt: 1, stats: { games: 57, wins: 21, minutes: 930 },
  prog: { s0: 1, xp: 5200, xu: 1479, rp: 312, wes: 40, own: ['fr:lua', 'skin:go'], ach: { p1: 1, w10: 1 }, onw: 9, frz: 2, bst: 11, pst: 6, rkb: 0 } };
const kho = ho => { const D = window.__kho = { u: ho, thieu: 0, ghi: [] }, cl = o => JSON.parse(JSON.stringify(o)), isO = x => x && typeof x === 'object' && !Array.isArray(x);
  /* giống Firestore: bản đồ rỗng {} trong set(merge) là xóa sạch ô đó; phép cộng thì cộng */
  const gop = (a, b) => { for (const k in b) { const v = b[k]; if (v === undefined) continue; if (isO(v) && '__i' in v) a[k] = (a[k] || 0) + v.__i; else if (isO(v) && Object.keys(v).length) { if (!isO(a[k])) a[k] = {}; gop(a[k], v); } else a[k] = v; } return a; };
  const chup = o => ({ exists: !!o, data: () => o && cl(o) }), col = n => ({ doc: id => doc(n, id), orderBy: () => col(n), limit: () => col(n), where: () => col(n), get: async () => ({ docs: [], forEach() { }, size: 0 }), onSnapshot: () => () => { } });
  const doc = (n, id) => { const toi = n === 'users' && id === 'u_phi', d = { id, parent: null, collection: () => col('x'), onSnapshot: () => () => { },
    get: async () => { if (!toi) return chup(null); const o = cl(D.u); if (D.thieu > 0) { D.thieu--; o.prog = { tt: 1 }; } return chup(o); },
    set: async o => { if (!toi) return; /* luật thật trên máy chủ: hai lần cộng xu phải cách nhau 10 giây, không thì từ chối CẢ GÓI */
      const v = o.prog && o.prog.xu, tang = isO(v) ? v.__i > 0 : typeof v === 'number' && v > (D.u.prog.xu || 0); if (tang && D.luat) { if (Date.now() - (D.xt || 0) < 10000) { D.tuChoi = (D.tuChoi || 0) + 1; throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }); } D.xt = Date.now(); }
      D.ghi.push(cl(o)); gop(D.u, o); } }; d.parent = col(n); return d; };
  const db = { collection: col, doc: () => doc('x', 'y'), runTransaction: async f => f({ get: r => r.get(), set: (r, o) => { r.set(o); } }) }, fs = () => db;
  Object.defineProperty(fs, 'FieldValue', { get: () => ({ serverTimestamp: () => 0, increment: n => ({ __i: n }), arrayUnion: () => 0 }), set() { } });
  let that; Object.defineProperty(window, 'firebase', { configurable: true, get: () => that, set(v) { v.firestore = fs; that = v; } }); };
async function vao(page) { await page.addInitScript(kho, HO); await page.goto('/'); await page.waitForFunction(() => window.PBG && PBG.own && PBG.own() && PBG.prog && PBG.prog.G().xp >= 5200); await dismiss(page); await page.waitForTimeout(1500); }
const con = page => page.evaluate(() => { const p = window.__kho.u.prog; return { own: ['fr:lua', 'skin:go'].every(k => p.own.includes(k)), ach: ['p1', 'w10'].every(k => p.ach && p.ach[k]), xp: p.xp >= 5200, xu: p.xu >= 1479, rp: p.rp }; });
const DU = { own: true, ach: true, xp: true, xu: true, rp: 312 };

test('đồng bộ lại nhận về hồ sơ thiếu mục: không ghi đè vật phẩm, EXP, thành tích bằng số 0', async ({ game, page }) => {
  await vao(page); expect(await con(page)).toEqual(DU);
  await page.evaluate(() => { window.__kho.thieu = 1; PBG.prog.wake(6 * 3600e3); }); await page.waitForTimeout(600);
  await page.evaluate(() => { PBG.prog.G().fr = 'lua'; PBG.prog.save(); }); await page.waitForTimeout(1200);
  expect(await con(page), 'trên máy chủ').toEqual(DU);
  expect(await page.evaluate(() => { const g = PBG.prog.G(); return [['fr:lua', 'skin:go'].every(k => g.own.includes(k)), g.xp >= 5200, g.xu >= 1479, g.rp]; }), 'đang hiện trên máy').toEqual([true, true, true, 312]);
  await expect.poll(() => page.evaluate(() => window.__kho.u.prog.fr), { timeout: 9000, message: 'thay đổi của người chơi vẫn được lưu' }).toBe('lua');
});
test('đồng bộ bình thường: vẫn nhận phần máy khác vừa có và vẫn lưu phần của máy này', async ({ game, page }) => {
  await vao(page); await page.evaluate(() => { const p = window.__kho.u.prog; p.own.push('cb:moi'); p.xp += 100; PBG.prog.wake(6 * 3600e3); }); await page.waitForTimeout(800);
  expect(await page.evaluate(() => PBG.prog.G().own)).toContain('cb:moi'); const x = await page.evaluate(() => window.__kho.u.prog.xp);
  await page.evaluate(() => { const g = PBG.prog.G(); g.own.push('tb:xanh'); g.xp += 7; PBG.prog.save(); }); await page.waitForTimeout(800);
  const [own, xp] = await page.evaluate(() => [window.__kho.u.prog.own, window.__kho.u.prog.xp]); expect(own).toEqual(expect.arrayContaining(['fr:lua', 'skin:go', 'cb:moi', 'tb:xanh'])); expect(new Set(own).size, 'không trùng').toBe(own.length); expect(xp).toBe(x + 7);
});
/* 26/12/2026 (GitHub, Firefox và iPhone, bài 13 hai tab): rank đã lưu mà EXP chưa. Mạng chậm nên giờ máy chủ nhận xu trễ hơn giờ máy này ghi; lần cộng xu kế tiếp bị từ chối và EXP đi chung gói bị giữ hơn 12 giây. */
test('máy chủ từ chối cộng xu vì quá sát lần trước: EXP vẫn lưu ngay, xu lưu sau, không cộng hai lần', async ({ game, page }) => {
  await vao(page); await page.evaluate(() => { const D = window.__kho; D.luat = true; D.xt = Date.now(); localStorage.setItem('pbg-xt:u_phi', String(Date.now() - 13000)); });
  const t = await page.evaluate(() => { const g = PBG.prog.G(), r = [g.xp + 60, g.xu + 20]; g.xp += 60; g.xu += 20; PBG.prog.save(); return r; });
  await expect.poll(() => page.evaluate(() => window.__kho.u.prog.xp), { timeout: 3000, message: 'EXP lên máy chủ ngay' }).toBe(t[0]); expect(await page.evaluate(() => window.__kho.tuChoi), 'đúng tình huống bị từ chối').toBe(1);
  await expect.poll(() => page.evaluate(() => window.__kho.u.prog.xu), { timeout: 30000, message: 'xu lên sau' }).toBe(t[1]); await page.waitForTimeout(1500); expect(await page.evaluate(() => [window.__kho.u.prog.xp, window.__kho.u.prog.xu])).toEqual(t);
});
