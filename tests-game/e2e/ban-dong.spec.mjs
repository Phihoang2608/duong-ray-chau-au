/* 26/12/2026: bàn đông người ở sáu game bài, lá bài và nhãn điểm của người này đè lên người kia.
   Dựng TÌNH HUỐNG CHẬT NHẤT (đủ người, đủ lá, ai cũng có nhãn và phỉnh cược) rồi soi ở mọi cỡ màn hình: không chữ nào bị che, không bài nào đè bài người khác. */
import { test, expect, settle, scanStable, tick, prep, startGame, Broker, PC, PHONE, LONG, autopilot, dungYen } from '../lib/fixtures.mjs';
const SHOT = process.env.SHOTS;
/* mỗi tình huống: sửa bản sao của ván đang chạy rồi vẽ lại bằng đúng hàm vẽ của game */
const CASES = {
  lieng: { ui: 'UI', st: {
    'đang tố': `S.phase='hand';S.result=null;S.toAct=2;S.folded=S.folded.map((_,i)=>i===3);S.allin=S.allin.map((_,i)=>i===4);S.hands=S.seats.map((_,i)=>[i*3,i*3+1,i*3+2]);S.bet=S.seats.map((_,i)=>i===3?0:140);S.contrib=S.seats.map(()=>160);S.lastAct={seat:1,txt:'tố lên 140',k:'raise',n:9};`,
    'so bài': `S.phase='result';S.toAct=-1;S.folded=S.folded.map(()=>false);S.sit=null;S.hands=S.seats.map((_,i)=>[i*3,i*3+1,i*3+2]);S.bet=S.seats.map(()=>0);S.result={won:S.seats.map((_,i)=>i===1?1200:0),byFold:false,desc:Object.fromEntries(S.seats.map((_,i)=>[i,i===1?'Liêng':'9 điểm']))};` } },
  'xi-to': { ui: 'UI', st: {
    'đang tố': `S.phase='hand';S.result=null;S.toAct=2;S.folded=S.folded.map((_,i)=>i===3);S.hands=S.seats.map((_,i)=>[0,1,2,3,4].map(k=>16+(i*5+k)%32));S.bet=S.seats.map((_,i)=>i===3?0:140);S.contrib=S.seats.map(()=>160);S.lastAct={seat:1,txt:'tố lên 140',k:'raise',n:9};`,
    'so bài': `S.phase='result';S.toAct=-1;S.folded=S.folded.map(()=>false);S.sit=null;S.hands=S.seats.map((_,i)=>[0,1,2,3,4].map(k=>16+(i*5+k)%32));S.bet=S.seats.map(()=>0);S.result={won:S.seats.map((_,i)=>i===1?1200:0),byFold:false,desc:Object.fromEntries(S.seats.map((_,i)=>[i,i===1?'Cù lũ':'Mậu thầu']))};` } },
  'xi-dach': { ui: 'XDUI', st: {
    'đặt cược': `S.phase='bet';S.turn=-1;S.res=null;S.dealer=[];S.reveal=false;S.hands=S.seats.map(()=>[]);S.bet=S.seats.map(()=>100);S.ready=S.seats.map((_,i)=>i!==ME);`,
    'đang rút': `S.phase='play';S.turn=ME;S.turnAt=api.now();S.res=null;S.reveal=false;S.dealer=[4,9];S.bet=S.seats.map(()=>100);S.hands=S.seats.map((_,i)=>i===ME?[0,5,6,10]:[i,i+8,i+17,i+26]);`,
    'kết quả': `S.phase='result';S.turn=-1;S.reveal=true;S.dealer=[0,5,6,9,14];S.bet=S.seats.map(()=>100);S.hands=S.seats.map((_,i)=>[i,i+7,i+14,i+21,i+28]);S.res=S.seats.map((_,i)=>({d:i%2?200:-100}));` } },
  'tien-len': { ui: 'TLUI', st: {
    'có bài giữa bàn': `S.over=false;S.turn=1;S.passed=S.passed.map((_,i)=>i>1);S.hands=S.seats.map((_,i)=>[...Array(13).keys()].map(k=>i*13+k));S.pile={by:2,cards:[0,4,8,12,16,20],...(TL.classify([0,4,8,12,16,20])||{})};` } },
  tlmb: { ui: 'UI', st: {
    'có bài giữa bàn': `S.over=false;S.turn=1;S.passed=S.passed.map((_,i)=>i>1);S.hands=S.seats.map((_,i)=>[...Array(13).keys()].map(k=>i*13+k));S.pile={by:2,cards:[0,4,8,12,16,20],...(MB.classify([0,4,8,12,16,20])||{})};` } },
  'cat-te': { ui: 'CTUI', st: {
    'giữa vòng': `S.over=false;S.final=null;S.turn=ME;S.round=4;S.alive=S.alive.map((_,i)=>i!==4);S.won=S.won.map((_,i)=>i%3);S.hands=S.seats.map((_,i)=>[0,1,2,3,4,5].map(k=>i*6+k));S.trick=S.seats.map((_,i)=>({seat:i,c:40+i,down:i===3})).slice(0,5);S.best={seat:1,c:41};` } },
};
const CHAM = () => { const T = document.querySelector('.ov-tbl'), nhom = [...T.querySelectorAll(':scope > .ov-seat, :scope > .seatbox, :scope > .dealer')].map((e, i) => ['ghế ' + i, [...e.children]]); nhom.push(['giữa bàn', [...T.querySelectorAll(':scope > .ov-mid > *, :scope > .center > *')]]);
          const o = []; const R = e => e.getBoundingClientRect(); const tren = document.querySelector('.tb-top').getBoundingClientRect().bottom; for (const [ten, ds] of nhom) for (const e of ds) if (e.offsetWidth && R(e).top < tren - 3) o.push(`${ten} .${e.className.split(' ')[0]} chui dưới thanh trên (${Math.round(tren - R(e).top)}px)`); for (let i = 0; i < nhom.length; i++) for (let j = i + 1; j < nhom.length; j++) for (const a of nhom[i][1]) for (const b of nhom[j][1]) { if (!a.offsetWidth || !b.offsetWidth) continue; const p = R(a), q = R(b); const ix = Math.min(p.right, q.right) - Math.max(p.left, q.left), iy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (ix > 4 && iy > 4) o.push(`${nhom[i][0]} .${a.className.split(' ')[0]} chạm ${nhom[j][0]} .${b.className.split(' ')[0]} (${Math.round(ix)}×${Math.round(iy)})`); } return o; };
for (const id in CASES) for (const [dev, sizes, opt] of [['may-tinh', PC, {}], ['dien-thoai', PHONE, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]])
  test(`${id} – ${dev}: bàn đông không đè nhau`, async ({ browser }, info) => {
    test.slow(); const { ui, st } = CASES[id], found = {};
    const ctx = await browser.newContext({ ...opt, viewport: { width: sizes[0][0], height: sizes[0][1] }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await prep(ctx, { name: LONG, broker: new Broker(), seed: 20261225 }); const page = await ctx.newPage();
    await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') }); await startGame(page, id, 'max', { freeze: true }); await settle(page, 300);
    for (const [w, h] of sizes) { await page.setViewportSize({ width: w, height: h }); await tick(page, 400);
      for (const ten in st) {
        /* vẽ tình huống rồi cho đồng hồ nhích đúng một khung hình để bàn tự xếp; ván thật có vẽ đè thì dựng lại */
        for (let lan = 0; lan < 8; lan++) {
          const loi = await page.evaluate(([ui, ma]) => { const R = (0, eval)(ui), api = Table.API, ME = api.me(), S = JSON.parse(JSON.stringify(window.__S)); try { new Function('S', 'ME', 'api', 'TL', 'MB', ma)(S, ME, api, typeof TL === 'undefined' ? null : TL, typeof MB === 'undefined' ? null : MB); const goc = window.__S; R.render(S, ME, api); window.__S = goc; document.querySelector('.ov-tbl').dataset.thu = 1; return ''; } catch (e) { return String(e.stack).slice(0, 300); } }, [ui, st[ten]]);
          expect(loi, `${id} vẽ được tình huống “${ten}”`).toBe(''); 
          /* đồng hồ đang dừng, chưa có khung hình nào trôi qua: bàn vừa vẽ xong đã phải gọn ngay, không được đè rồi mới giãn ra (chớp) */
          if (!lan) { const chop = await page.evaluate(CHAM); if (chop.length) found[`${w}x${h} ${ten} – ngay khi vừa vẽ`] = chop; }
          await page.waitForTimeout(30); await page.clock.runFor(40);
          if (await page.locator('.ov-tbl[data-thu]').count()) break; expect(lan, 'dựng được tình huống').toBeLessThan(7);
        }
        await page.waitForTimeout(500); await dungYen(page); /* chờ lá bài bay vào xong */
        const x = (await scanStable(page)).filter(s => !/^cuon-/.test(s)); /* đo khung thật: thẻ tên, bài, nhãn, phỉnh của mỗi ghế không được chạm ghế khác hay dòng chữ giữa bàn */
        x.push(...await page.evaluate(CHAM));
        if (x.length) found[`${w}x${h} ${ten}`] = x;
        if (SHOT) await page.screenshot({ path: `${SHOT}/${id}-${w}x${h}-${ten.replace(/ /g, '_')}.jpg`, type: 'jpeg', quality: 70, scale: 'css' });
      } }
    await ctx.close(); expect(found, 'chữ bị che hoặc bài đè nhau').toEqual({});
  });

/* xoay điện thoại giữa ván thật (không vẽ lại tình huống): ghế phải tự xếp lại theo cỡ mới */
for (const id in CASES) test(`${id} – xoay máy giữa ván không đè nhau`, async ({ browser }, info) => {
  test.slow(); const found = {}; const ctx = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 2, viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  await prep(ctx, { name: LONG, broker: new Broker(), seed: 20261225 }); const page = await ctx.newPage(); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
  await startGame(page, id, 'max', { freeze: true }); await autopilot(page, id); await settle(page, 200);
  for (let i = 0; i < 6; i++) { await page.clock.runFor(4000); const dung = i % 2; await page.setViewportSize(dung ? { width: 390, height: 844 } : { width: 844, height: 390 }); await page.waitForTimeout(200); await page.clock.runFor(400); await page.waitForTimeout(500); await dungYen(page);
    const x = await page.evaluate(CHAM); if (x.length) found[`lần ${i + 1} ${dung ? 'dọc' : 'ngang'}`] = x; }
  await ctx.close(); expect(found).toEqual({});
});
