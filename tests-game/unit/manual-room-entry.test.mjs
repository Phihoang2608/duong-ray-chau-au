import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../core/table.js',import.meta.url),'utf8');
const block=(start,end)=>{const i=src.indexOf(start),j=src.indexOf(end,i+start.length);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const check=new Function('isOver',block('  function loiVaoVan(', '\n  async function joinRoom')+'\nreturn loiVaoVan;')(s=>s.over===true);
const st={seats:[{pid:'host',bot:false},{pid:'guest',bot:false},{pid:'bot',bot:true}]};
test('Mã phòng nhập chủ động cho phép khách vào giữa ván nhưng lời mời/vào lại chỉ nhận đúng ghế',()=>{
  assert.equal(check(st,'new',false,null,true),'');
  assert.match(check(st,'new',false,null,false),/chưa hỗ trợ/);
  assert.match(check({},'new',false,null,true),/ghế hợp lệ/);
  assert.equal(check(st,'guest',true,null),'');
  assert.equal(check(st,'guest',false,{rid:'session'}),'');
  assert.match(check(st,'new',true,null),/không có chỗ/);
  assert.match(check(st,'new',false,{rid:'session'}),/không có chỗ/);
  assert.match(check(st,'bot',true,null),/không có chỗ/);
  for(const inv of [false,true])assert.match(check({...st,over:true},'guest',inv,null),/kết thúc/);
});
test('Điều kiện mã phòng không bỏ qua phiên, tài khoản, hạn lời mời hay danh sách bị mời ra',()=>{
  const body=block('  async function joinRoom(', '\n  function leaveQuiet');
  assert.match(body,/r\.waitHost\(p=>p\.role==='host'&&\(!expected\|\|p\._room===expected\)\)/);
  assert.match(body,/q\.get\('to'\)!==window\.PBG\?\.myId/);
  assert.match(body,/Date\.now\(\)<\+q\.get\('exp'\)/);
  assert.match(body,/p\.kick\?\.includes\(PID\)/);
  assert.match(body,/loiVaoVan\(p\.st,PID,inv,resume,!!XEM\(\)\?\.coThe\(CFG\.id\)\)/);
  const sit=block('  function canSit(){','\n  function sitOff');
  assert.match(sit,/!rieng\(\)/);
});
