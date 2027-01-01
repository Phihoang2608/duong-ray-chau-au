/* Rừng Tranh Bá V 606 (chủ web báo 29/12/2026 19:37): Lãng khách máy đứng đơ; rải cảm thông không hiện lá bài; đầu ván chỉ xếp lại thứ tự */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const H = fs.readFileSync(new URL('../../games/rung-tranh-ba/index.html', import.meta.url), 'utf8'), doan = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i + a.length); assert.ok(i >= 0 && j > i, a); return H.slice(i, j); };
const may = khoaMs => { const S = { turn: 'vag', round: 1, phase: 'morning', over: false, lock: true, slip: 1, vag: { at: -1, stay: false }, ghi: [] }; setTimeout(() => { S.lock = false; }, khoaMs);
  const f = new Function('S', `const sleep = ms => new Promise(r => setTimeout(r, ms / 100)), aiWait = async () => { while (S.lock) await sleep(100); }, refresh = () => {}, log = () => {}, aiTabs = async () => {}, FAC = {}, forestSlip = () => { S.ghi.push(S.lock ? 'khóa' : 'ra rừng'); if (!S.lock) S.vag.at = 3; }, aiMorning = async () => { S.ghi.push('sáng ' + S.vag.at); if (S.loi) throw new Error('thử'); }, toDay = () => { S.phase = 'day'; }, aiDay = async () => { S.ghi.push('ngày'); }, toEvening = () => { S.phase = 'evening'; }, aiEvening = async () => {}, finishEvening = () => { S.ghi.push('hết lượt'); S.turn = 'cat'; };
    ${doan('async function runAI(){', '/* ---------- giao diện')}\nreturn runAI;`); return { S, runAI: f(S) }; };
test('Lãng khách máy: cảnh báo lượt còn đang diễn thì chờ xong mới trượt ra khỏi rừng', async () => { const v = may(40); await v.runAI(); assert.deepEqual(v.S.ghi, ['ra rừng', 'sáng 3', 'ngày', 'hết lượt']); });
test('máy gặp lỗi giữa lượt: lỗi vẫn báo ra, nhưng lượt vẫn hết để cả bàn chơi tiếp', async () => { const v = may(1); v.S.loi = true; const cu = process.listeners('uncaughtException'); process.removeAllListeners('uncaughtException'); const bat = []; process.on('uncaughtException', e => bat.push(e.message)); await v.runAI(); await new Promise(r => setTimeout(r, 20)); process.removeAllListeners('uncaughtException'); cu.forEach(l => process.on('uncaughtException', l)); assert.deepEqual(bat, ['thử']); assert.equal(v.S.ghi.at(-1), 'hết lượt'); });
test('còn trong rừng thì không tìm đường, không văng lỗi', () => assert.match(H, /function stepToward\(from, goalFn\)\{\s*if \(from < 0\) return null;/));
test('rải cảm thông: chỉ ký hiệu bay xuống, không có lá bài', () => { const k = doan('  mo(L, cid){', '  don(){'); assert.match(k, /sI\(csuit\(c\)\)/); assert.doesNotMatch(k, /laKH|LAB|'lb'/); });
test('đầu ván: các ô trượt về thứ tự đi, không mở bảng', () => { const k = doan('const TUNG = {', '\nconst '); assert.match(k, /chip_/); assert.doesNotMatch(k, /lopTren|Ai đi trước/); });
test('thẻ Liên minh mọc từ dưới đất lên, không bay từ ô người chơi ra (chủ web nhắc 20:01 ngày 29/12)', () => { assert.match(H, /function vSym\(cid\)\{[^\n]*moToken\(g\); \}/); assert.match(doan('function placeSym(cid){', '\n'), /vq\(\(\) => vSym\(cid\)/); assert.doesNotMatch(H, /UH\.token|token\(cid\)\{/); });

test('rải cảm thông: thông báo thiết quân luật giữ đúng số lá và ký hiệu', () => {
  const GIO={tua:false}, queue=[], calls=[], notes=[]; let over=false;
  const UH = { nhip:()=>({bay:1250,cach:520}), mo:(L,cid)=>calls.push([L,cid]) };
  UH.tra = new Function('GIO','REPLAY','NET','giamDong','UH','vq','hetVan','toast',
    'return ({'+doan('  tra(L, cid, note){','  mo(L, cid){')+'}).tra;'
  )(GIO,false,{on:false},false,UH,fn=>queue.push(fn),()=>over,note=>notes.push(note));
  const L=['rabbit','rabbit'];
  UH.tra(L,3,'Thiết quân luật: thêm 1 lá');assert.equal(queue.length,1);assert.deepEqual(notes,[]);queue.shift()();
  assert.deepEqual(calls,[[L,3]]);assert.deepEqual(notes,['Thiết quân luật: thêm 1 lá · Tổng 2 lá']);
  UH.tra(['fox'],4);queue.shift()();assert.equal(notes.length,1);assert.deepEqual(calls[1],[['fox'],4]);
  UH.tra(L,3,'Không hiện khi ván kết thúc');over=true;queue.shift()();assert.equal(notes.length,1);assert.equal(calls.length,2);
});
