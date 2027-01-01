/* Rừng Tranh Bá (chủ web báo 29/12/2026 20:53 và 21:12): chơi mạng thấy nút của phe khác; Mèo đi không có tiếng; đánh xong chờ lâu mới hiện nút Xây */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const G = new URL('../../games/rung-tranh-ba/', import.meta.url), H = fs.readFileSync(new URL('index.html', G), 'utf8'), doan = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i + a.length); assert.ok(i >= 0 && j > i, a); return H.slice(i, j); };
const minhCam = (S, NET) => new Function('S', 'NET', doan('const minhCam = ', '\n') + '\nreturn minhCam;')(S, NET);
test('phe nào máy này được bấm: chơi mạng thì chỉ phe của mình, chơi một máy thì mọi phe do người cầm', () => {
  const ai = { cat: false, bird: false, wood: true, vag: true }; const mang = minhCam({ ai }, { on: true, fac: 'bird' }), nha = minhCam({ ai }, { on: false, fac: null }), xem = minhCam({ ai }, { on: true, fac: null });
  assert.deepEqual(['cat', 'bird', 'wood', 'vag'].map(mang), [false, true, false, false]); assert.deepEqual(['cat', 'bird', 'wood', 'vag'].map(nha), [true, true, false, false]); assert.ok(!['cat', 'bird', 'wood', 'vag'].some(xem)); });
test('hàng nút và bảng hành động chỉ bày cho phe của mình', () => {
  for (const [start, end] of [['function dockUpd(){', '\nconst DKS'], ['function renderPanel(){', "\n  if (f === 'cat')"]]) {
    const body = doan(start,end);
    assert.match(body, /human = duocBamLuot\(\)/, start);
  }
  assert.match(doan('function mvBarUpd(){', '\nfunction sideAct'), /minhCam\(f\) && !S\.busy/);
  const guard = doan('function duocBamLuot(){', '\n');
  const setup = doan('function dangBayQuan(){', '\n');
  const own = doan('const minhCam = ', '\n');
  const S = {turn:'bird',bay:4,tung:true,ai:{cat:false,bird:false,wood:true,vag:true}}, NET = {on:true,fac:'bird'};
  const run = new Function('S','NET', 'const luat10=()=>true;\n'+own+'\n'+setup+'\n'+guard+'\nreturn duocBamLuot;')(S,NET);
  assert.equal(run(),true);
  for (const k of ['busy','over','lock','pend','pick']) { S[k]=true; assert.equal(run(),false,k); S[k]=false; }
  S.bay=2;S.tung=false;assert.equal(run(),false,'bày quân');S.bay=4;S.tung=true;
  NET.fac='cat';assert.equal(run(),false,'phe khác');NET.fac=null;assert.equal(run(),false,'khán giả');
  NET.on=false;assert.equal(run(),true,'chơi tại máy');S.ai.bird=true;assert.equal(run(),false,'bot');
});
test('Mèo và Liên minh đi có tiếng bước chân, đúng lúc quân bắt đầu đi; đủ hai file tiếng', () => { assert.match(doan('function vMoveWarriors(', '\n}'), /vq\(\(\) => \{ if \(fac !== 'bird'\) sfxR\('linh_di'\)/); for (const i of [1, 2]) { assert.ok(H.includes(`linh_di${i}: 'linh-di-${i}'`)); assert.ok(fs.statSync(new URL(`am-thanh/linh-di-${i}.mp3`, G)).size > 5000); } });
test('Mèo hồi sinh: hỏi xong là đi tiếp, không khóa bàn thêm hai giây', () => { const k = doan('function hospital(', '\n}'), m = k.match(/\}, (\d+), 0\)\);/); assert.ok(m && +m[1] <= 200, m && m[1]); });
test('khung tình hình của phe đang đi: viền xanh "đủ để làm" chỉ hiện với chính chủ, người khác nhìn không tưởng là nút của mình', () => { const k = doan('const BANGNHO = {', '\n};'), v = k.match(/\$\{[^{}]*\? ' du' : ''\}/g) || []; assert.equal(v.length, 2); for (const [x, f] of [[v[0], 'cat'], [v[1], 'wood']]) assert.ok(x.startsWith(`\${laMinh('${f}') && `), x); });
test('rời phòng giữa ván: ván của phòng không mở tiếp một mình được, Tiếp tục ván là vào lại phòng; bị mời ra thì không có nút đó', () => {
  const vp = NET => new Function('NET', doan('const vanPhong = ', '\n') + '\nreturn vanPhong();')(NET); assert.equal(vp({ on: false, van: true }), true); assert.equal(vp({ on: true, van: true }), false); assert.equal(vp({ on: false, van: false }), false);
  assert.match(doan('function newGame(', '\n'), /NET\.van = false/); assert.match(H, /newGame\(KEEPC\[st\.seed % KEEPC\.length\]\);[^\n]*NET\.van = true; NET\.veLai = null;/); assert.match(H, /if \(m === 'resume'\)\{ if \(vanPhong\(\)\) veLai\(\); else hideMenu\(\); \}/); assert.match(H, /giuVe\(\); unbindNet\(\)/); const unbind = doan('function unbindNet(){', '\n}'); const net={room:{leave(){calls.push('leave')}}}, calls=[]; new Function('NET','netStatus','let netEpoch=0;'+unbind+'\n} unbindNet(); return netEpoch;')(net,()=>calls.push('status')); assert.deepEqual(calls,['status','leave']); assert.equal(net.room,null); assert.match(H, /const live = [^\n]*\(!vanPhong\(\) \|\| !!\(NET\.veLai && docVan\(NET\.veLai\)\)\)/); });
