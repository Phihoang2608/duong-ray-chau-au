// Chạy đúng hàng đợi bày quân trong index.html, không cần tải cảnh 3D.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../../games/rung-tranh-ba/index.html',import.meta.url),'utf8');
const block=(a,b)=>{
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0 && j>i,a);
  return html.slice(i,j);
};
test('Rừng Tranh Bá: hiệu ứng bày quân đến muộn không đổi phe đang đi',()=>{
  const jobs=[];
  const S={order:['cat','vag'],ai:{cat:false,vag:true},bay:2,datNha:true,turn:'cat'};
  const c=vm.createContext({S,vis:{},LUI:{},luat10:()=>true,minhCam:()=>true,
    TUNG:{bao(){}},vq:fn=>jobs.push(fn),vqIdle:()=>({then(){}}),setPhase(){},
    shuffleArr:x=>x,log(){},refresh(){},FAC:{cat:{name:'Mèo'},vag:{name:'Lãng khách'}}});
  vm.runInContext(block('let XEPF = null','const TUNG =')+block('function xepQuan(){','function startTurn(first)'),c);
  const run=code=>vm.runInContext(code,c);
  assert.equal(run('duocBamLuot()'),false);
  run('xepQuan()');
  assert.equal(jobs.length,1);
  jobs.shift()();
  assert.equal(run('XEPF'),null);
  S.busy=false;
  for(const f of ['cat','bird','wood','vag']){
    S.turn=f;
    assert.equal(run('LUOTAI()'),f);
    assert.equal(run('duocBamLuot()'),true);
    S.pend=true;
    assert.equal(run('duocBamLuot()'),false);
    S.pend=false;
  }
});
