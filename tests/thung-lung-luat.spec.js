/* Thung Lũng Hòa Sắc: luật và cách tính điểm. Chạy thẳng game.js, không cần trình duyệt. */
const { test, expect } = require('@playwright/test'); const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'games', 'thung-lung', 'game.js'), 'utf8');
function nap(mode) { const c = vm.createContext({ console, Table: { opt: () => mode || 'base' } }); vm.runInContext(src + ';this.X={TL,TL_LINH,TL_ANIMALS,TL_COL,TL_SEASONS}', c); return c.X; }
const { TL, TL_LINH, TL_ANIMALS, TL_COL } = nap();
const ban = o => { const b = {}; TL.KEYS.forEach(k => b[k] = { st: [], a: null }); for (const k in o || {}) b[k].st = o[k].split(''); return { board: b, hand: [], done: [], dew: 0, mua: [] }; };
const van = (n, mode, lvl) => { const X = nap(mode); return [X.TL, X.TL.newGame(Array.from({ length: n }, (_, i) => ({ name: 'M' + i, bot: true, lvl: lvl || 'med' })), 0)]; };
const id = k => TL_ANIMALS.find(a => a.k === k).id;

test('bàn 24 ô, ô kề đối xứng, giữa bàn có 6 ô kề', () => { expect(TL.KEYS.length).toBe(24); TL.KEYS.forEach(k => TL.NB[k].forEach(j => expect(TL.NB[j]).toContain(k))); expect(TL.NB['2,2'].length).toBe(6); expect(TL.NB['0,0'].length).toBeLessThan(6); });
test('xếp chồng đúng luật', () => {
  const ok = { '': 'bgnvy', b: '', g: 'gr', gg: 'g', ggg: '', n: 'nvr', nn: 'v', v: '', nv: '', nnv: '', y: 'y', yy: 'y', yyy: '', nr: '', gr: '' };
  for (const s in ok) TL_COL.forEach(t => expect(TL.stackOK(s.split(''), t), `"${s}" + ${t}`).toBe(ok[s].includes(t))); });
test('ô có thú không xây thêm', () => { const P = ban({ '2,2': 'g' }); P.board['2,2'].a = 0; expect(TL.canPlace(P, '2,2', 'g')).toBe(false); });
test('điểm suối: chỉ tính nước nối đầu nguồn, tới cửa sông thêm 5', () => {
  expect(TL.score(ban({ '2,2': 'b', '2,3': 'b' })).suoi).toBe(0); expect(TL.score(ban({ '0,0': 'b' })).suoi).toBe(2);
  const q = ['0,0'], seen = { '0,0': null }; while (q.length) { const x = q.shift(); if (x === TL.MOUTH) break; TL.NB[x].forEach(y => { if (!(y in seen)) { seen[y] = x; q.push(y); } }); }
  const o = {}; let n = 0; for (let k = TL.MOUTH; k; k = seen[k]) { o[k] = 'b'; n++; } expect(TL.score(ban(o)).suoi).toBe(2 * n + 5); });
test('điểm rừng, núi, ruộng, nhà', () => {
  expect(TL.score(ban({ '0,1': 'v', '2,0': 'nv', '4,2': 'nnv' })).rung).toBe(10); expect(TL.score(ban({ '2,2': 'nv', '2,3': 'b' })).rung).toBe(4);
  expect(TL.score(ban({ '2,2': 'ggg' })).nui).toBe(0); expect(TL.score(ban({ '2,1': 'g', '2,2': 'ggg', '2,3': 'gg', '0,3': 'gg' })).nui).toBe(9);
  expect(TL.score(ban({ '2,1': 'yy', '2,2': 'y', '2,3': 'yy' })).ruong).toBe(6); expect(TL.score(ban({ '2,1': 'yyy', '2,2': 'y' })).ruong).toBe(0); expect(TL.score(ban({ '2,1': 'y', '2,2': 'y' })).ruong).toBe(0);
  const nb = TL.NB['2,2'], lo = ['b', 'g', 'v', 'y'], diem = [0, 0, 2, 4, 7]; for (let i = 0; i <= 4; i++) { const o = { '2,2': 'nr' }; for (let j = 0; j < i; j++) o[nb[j]] = lo[j]; expect(TL.score(ban(o)).nha, i + ' loại').toBe(diem[i]); }
  expect(TL.score(ban({ '2,2': 'gr', [nb[0]]: 'n', [nb[1]]: 'nr' })).nha).toBe(0); });
test('mẫu thẻ thú: độ cao tối thiểu, mỗi yêu cầu một ô riêng', () => {
  const nb = TL.NB['2,2'], P = ban({ '2,2': 'b', [nb[0]]: 'nv' }), bc = TL_ANIMALS[id('boica')]; expect(TL.spotOK(P, '2,2', bc)).toBe(false);
  P.board[nb[1]].st = ['v']; expect(TL.spotOK(P, '2,2', bc)).toBe(true); P.board[nb[0]].st = ['v']; expect(TL.spotOK(P, '2,2', bc)).toBe(false); P.board[nb[0]].st = ['n', 'n', 'v']; expect(TL.spotOK(P, '2,2', bc)).toBe(true); });
test('điều kiện đặc biệt: kề ô có thú, kề ô trống, không được kề', () => { const nb = TL.NB['2,2'], A = k => TL_ANIMALS[id(k)]; const CU = TL_ANIMALS.filter(a => !a.gon); expect(CU.length).toBe(36); expect(new Set(CU.map(a => a.k)).size).toBe(36);
  const P = ban({ '2,2': 'nv', [nb[0]]: 'b' }); expect(TL.spotOK(P, '2,2', A('cong'))).toBe(false); P.board[nb[0]].a = 0; expect(TL.spotOK(P, '2,2', A('cong'))).toBe(true);
  const Q = ban({ '2,2': 'y' }); expect(TL.spotOK(Q, '2,2', A('buom'))).toBe(true); nb.slice(1).forEach(k => Q.board[k].st = ['g']); expect(TL.spotOK(Q, '2,2', A('buom'))).toBe(false);
  const R = ban({ '2,2': 'v', [nb[0]]: 'g' }); expect(TL.spotOK(R, '2,2', A('tete'))).toBe(true); R.board[nb[1]].st = ['n', 'r']; expect(TL.spotOK(R, '2,2', A('tete'))).toBe(false); R.hand = [{ id: id('tete'), n: 0 }]; expect(TL.why(R, 0)).toBe('xa');
  const V = ban({ '2,2': 'nnv', [nb[0]]: 'v' }); expect(TL.spotOK(V, '2,2', A('vet'))).toBe(true); V.board[nb[1]].st = ['g']; expect(TL.spotOK(V, '2,2', A('vet'))).toBe(false); });
test('điểm thẻ thú không cộng dồn, sương còn dư mỗi giọt 1 điểm', () => { const P = ban(), a = TL_ANIMALS[id('ech')]; P.hand = [{ id: a.id, n: 2 }]; P.dew = 3; const s = TL.score(P); expect(s.vat).toBe(a.s[1]); expect(s.total).toBe(a.s[1] + 3); });
test('hoàn tác trả lại đúng trạng thái, nhận thẻ rồi thì không hoàn tác', () => { const [T, S] = van(2); const chup = () => JSON.stringify([S.P, S.tray, S.took, S.rafts, S.linh]), d = chup(), s = S.turn;
  expect(T.apply(S, s, { t: 'take', slot: 4 }, 0)).toBe(true); const i = S.tray.findIndex(c => c !== 'r'); expect(T.apply(S, s, { t: 'place', i, hex: '2,2' }, 0)).toBe(true); T.apply(S, s, { t: 'undo' }, 0); T.apply(S, s, { t: 'undo' }, 0); expect(chup()).toBe(d);
  T.apply(S, s, { t: 'take', slot: 0 }, 0); T.apply(S, s, { t: 'card', i: 0 }, 0); expect(T.apply(S, s, { t: 'undo' }, 0)).toBe(false); });
test('bè trôi và sương: bè cuối sông không ai vớt thì thêm 1 giọt, vớt bè được sương', () => { const [T, S] = van(1); const cuoi = S.rafts[4].p.join(); T.apply(S, 0, { t: 'take', slot: 0 }, 0); S.tray = []; T.apply(S, 0, { t: 'end' }, 0); expect(S.rafts[4].p.join()).toBe(cuoi); expect(S.rafts[4].d).toBe(1); expect(S.rafts.length).toBe(5);
  T.apply(S, 0, { t: 'take', slot: 4 }, 0); expect(S.P[0].dew).toBe(1); const c = S.tray[0] === 'b' ? 'y' : 'b'; expect(T.apply(S, 0, { t: 'dew', i: 0, c }, 0)).toBe(true); expect(S.tray[0]).toBe(c); expect(S.P[0].dew).toBe(0); });
test('linh thú: đủ 1 đàn mới mời được, mỗi người 1 con, hoàn tác được', () => { const [T, S] = van(2), s = S.turn; expect(S.linh.length).toBe(4); const lid = S.linh[0], on = TL_LINH[lid].on, st = { b: 'b', g1: 'g', g2: 'gg', t1: 'v', t2: 'nv', y1: 'y', r: 'nr' }[on];
  S.P[s].board['2,2'].st = st.split(''); S.took = true; S.tray = []; const a = { t: 'linh', id: lid, hex: '2,2' }; expect(T.apply(S, s, a, 0)).toBe(false); S.P[s].done.push({ id: 0, n: 3 }); expect(T.apply(S, s, { ...a, hex: '1,1' }, 0)).toBe(false); expect(T.apply(S, s, a, 0)).toBe(true); expect(S.linh).not.toContain(lid); expect(S.P[s].board['2,2'].a).toBe(100 + lid);
  expect(T.apply(S, s, { ...a, id: S.linh[0] }, 0)).toBe(false); expect(T.canPlace(S.P[s], '2,2', 'g')).toBe(false); T.apply(S, s, { t: 'undo' }, 0); expect(S.linh).toContain(lid); expect(S.P[s].linh).toBe(null); });
test('điểm riêng của 10 linh thú', () => { const L = k => TL_LINH.findIndex(a => a.k === k), d = (o, k, hex, f) => { const P = ban(o); f && f(P); P.linh = { id: L(k), hex }; P.board[hex].a = 100 + L(k); const s = TL.score(P); expect(s.linh).toBe(TL.linhScore(P, P.linh)); return s.linh; }, nb = TL.NB['2,2'];
  expect(TL_LINH.length).toBe(10); expect(d({ '2,2': 'b', [nb[0]]: 'y', '0,3': 'b' }, 'rong', '2,2')).toBe(2); expect(d({ '2,2': 'nr', '0,0': 'gr' }, 'nghe', '2,2')).toBe(6); expect(d({ '2,2': 'b', [nb[0]]: 'b', [nb[1]]: 'g', [nb[2]]: 'nr', [nb[3]]: 'n' }, 'ruavang', '2,2')).toBe(9);
  expect(d({ '2,2': 'gg', '0,0': 'ggg', '0,1': 'nnv', '0,2': 'yyy', '0,3': 'yy' }, 'lac', '2,2')).toBe(15); expect(d({ '2,2': 'nv', '0,0': 'b', '0,1': 'b', '0,2': 'y' }, 'phuong', '2,2', P => { P.board['0,0'].a = 0; P.board['0,1'].a = 0; P.board['0,2'].a = 7; })).toBe(4);
  expect(d({ '0,0': 'b', '0,1': 'b', '0,2': 'b' }, 'chep', '0,2')).toBe(6); expect(d({ '0,1': 'b', '0,2': 'b' }, 'chep', '0,2')).toBe(0); expect(d({ '2,2': 'y' }, 'coc', '2,2', P => { P.dew = 4; })).toBe(12);
  expect(d({ '2,2': 'v', [nb[0]]: 'b', [nb[1]]: 'g' }, 'thongoc', '2,2', P => { P.board[nb[0]].a = 1; P.board[nb[1]].a = 19; })).toBe(6); expect(d({ '2,2': 'g' }, 'lan', '2,2', P => { P.done = [{ id: 0, n: 3 }, { id: 1, n: 3 }]; })).toBe(8); expect(d({ '2,2': 'y', '0,0': 'yy' }, 'trauvang', '2,2')).toBe(4); });
test('nước đi sai bị từ chối', () => { const [T, S] = van(2), s = S.turn, sai = [{ t: 'end' }, { t: 'place', i: 0, hex: '2,2' }, { t: 'take', slot: 9 }, { t: 'take', slot: '0' }, { t: 'card', i: -1 }, { t: 'pet', h: 0, hex: '2,2' }, { t: 'dew', i: 0, c: 'b' }, { t: 'drop', force: 1 }, { t: 'x' }, { t: 'linh', id: 0, hex: '2,2' }, null]; const d = JSON.stringify(S);
  sai.forEach(a => expect(T.apply(S, s, a, 0), JSON.stringify(a)).toBe(false)); expect(T.apply(S, 1 - s, { t: 'take', slot: 0 }, 0)).toBe(false); expect(JSON.stringify(S)).toBe(d); });
for (const mode of ['gon', 'base', 'full']) test('máy tự chơi trọn ván, phần ' + mode, () => { for (let g = 0; g < 8; g++) { const n = 1 + g % 4, [T, S] = van(n, mode, ['easy', 'med', 'hard'][g % 3]); let b = 0;
    while (S.phase === 'play' && b++ < 3000) { const a = T.botAction(S, S.turn, 0); expect(T.apply(S, S.turn, a, 0), JSON.stringify(a)).toBe(true); const P = S.P[S.turn]; expect(P.hand.length).toBeLessThanOrEqual(3); expect(P.dew).toBeLessThanOrEqual(5); }
    expect(S.phase).toBe('over'); expect(S.turns).toBe(12 * n); expect(S.rafts.every(r => r.p.length === 3)).toBe(true); const d = S.P.map(P => T.score(P).total); expect(d[S.winner]).toBe(Math.max(...d)); if (mode === 'full') S.P.forEach(P => expect(P.mua.length).toBe(4)); } });
test('bằng điểm bằng thú thì hòa, không thiên vị ghế đầu', () => { const [T, S] = van(2); S.round = 12; S.turn = 1 - S.first; S.took = true; S.tray = []; T.apply(S, S.turn, { t: 'end' }, 0); expect(S.phase).toBe('over'); expect(S.winners.length).toBe(2); });
test('trợ lý luật chơi dùng đúng luật hiện tại, đủ mọi thú', () => { const H = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'core', 'help.json'), 'utf8')).filter(x => x.g === 'thung-lung'), t = H.map(x => x.h + '\n' + x.x).join('\n');
  TL_ANIMALS.filter(a => !a.gon).forEach(a => expect(t).toContain('Thú: ' + a.name + ';')); TL_LINH.forEach(a => expect(t).toContain('Linh thú: ' + a.name + ';')); expect(t).not.toMatch(/crescendo|đền thánh/i); });
