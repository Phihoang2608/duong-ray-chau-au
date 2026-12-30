/* 29/12 (chủ web nhắn 20:43): phòng chờ chỉ có một nút thêm máy là "Thêm máy", không còn nút hay chữ "Máy có tên". */
import fs from 'node:fs';
import { test, expect, prep, watch, dismiss, Broker } from '../lib/fixtures.mjs';
const G = new URL('../../games/', import.meta.url);
const ID = fs.readdirSync(G).filter(d => { try { return /core\/table\.js/.test(fs.readFileSync(new URL(d + '/index.html', G), 'utf8')); } catch (e) { return false; } });
const NHOM = 4;
for (let n = 0; n < NHOM; n++) test(`phòng chờ mọi game chỉ có nút Thêm máy, nhóm ${n + 1}`, async ({ browser }, info) => {
  test.setTimeout(240_000); expect(ID.length).toBeGreaterThan(20);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  await prep(ctx, { broker: new Broker(), name: 'Phi', uid: 'u_phi0001' });
  for (const id of ID.filter((_, i) => i % NHOM === n)) { const p = await ctx.newPage(), loi = watch(p);
    await p.goto(`/games/${id}/#mk-NUT${n}`); await p.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(p); await p.waitForTimeout(500);
    /* Đường Ray (từ V 614 nạp core/table.js để thế chỗ máy) vẫn dùng phòng chờ riêng #lroom của core/lobby-room.js: soát đúng chỗ đó */
    const B = await p.locator('#lroom').count() ? '#lroom' : '#tb-box';
    await expect(p.locator(B + ' [data-wr=add]'), id).toHaveCount(1); await expect(p.locator(B), id).toContainText('Thêm máy');
    await expect(p.locator(B), id).not.toContainText(/máy có tên/i); await expect(p.locator('#l-aitog, [data-wr=named]'), id).toHaveCount(0);
    await p.evaluate(B => document.querySelector(B + ' [data-wr=add]').click(), B);
    if (B === '#tb-box') await expect(p.locator('#tb-box [data-wr=del]'), id).toHaveCount(1); else await expect(p.locator('#lroom .wr-cnt'), id).toHaveText(/^2\//);
    expect(loi, id).toEqual([]); await p.close(); }
  await ctx.close(); });
