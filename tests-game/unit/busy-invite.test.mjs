// 01/01/2027 — v624: đang có phòng thì gửi lời mời thẳng cho người đang đấu.
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i);return s.slice(i,j)};
const src=read('core/account.js');
function context(room){
 const sent=[],hen=[],note=[],P={myId:'a',user:{uid:'a'},room,online:{},mq:{connected:true},hen:{gui:o=>hen.push(o.id),da:()=>false,onMsg:m=>hen.push(m.t)},dangVan:()=>2};
 const c=vm.createContext({P,esc:String,send:(id,m)=>sent.push([id,m]),toast(){},note:m=>note.push(m),VTAB:'tab',inviteURL:()=>'/invite',Date,TTL:95000,sessions:new Map()});
 const code=between(src,'  const daHen=','\n  function logout')+between(src,'  P.dangChoi=','\n  setInterval')+between(src,'  function henDau(','\n  function mqttStart')+between(src,'  function selectLive(','\n  function reconcile');
 vm.runInContext(code+';globalThis.api={invite,inviteBtn,selectLive}',c);
 return {P,sent,hen,note,c,api:c.api};
}
const room={id:'rung-tranh-ba',code:'1234',rid:'a',title:'Rừng Tranh Bá'};
test('Người đang đấu: chỉ hẹn, kể cả người gửi đang trong phòng; người rảnh vẫn được mời',()=>{
 for(const r of [null,room]){
  const {P,sent,hen,api}=context(r);
  P.online.b={id:'b',uid:'b',name:'Bạn',pl:2,gid:'van-dong-vien',code:'ABCD'};
  assert.match(api.inviteBtn(P.online.b),/Hẹn đấu/);
  assert.doesNotMatch(api.inviteBtn(P.online.b),/Mời chơi/);
  assert.equal(api.invite('b'),'hen'); assert.deepEqual(hen,['b']);assert.equal(sent.length,0);
  P.online.b.pl=0;
  if(r){assert.match(api.inviteBtn(P.online.b),/Mời chơi/);assert.equal(api.invite('b'),'invite');assert.equal(sent[0][1].gid,room.id);}
  else assert.equal(api.invite('b'),false);
  P.online.b={id:'b',pl:2,gid:room.id,code:room.code,rid:room.rid};
  if(r){assert.equal(api.inviteBtn(P.online.b),'');assert.equal(api.invite('b'),false);}
 }
});
test('Nhiều broker/tab: trạng thái mới nhất mỗi tab; ván online ưu tiên ván máy',()=>{
 const {api,c}=context(room);const t=Date.now();
 c.sessions.set('1',{id:'b',tb:'same',pl:2,ts:t-1000});
 c.sessions.set('2',{id:'b',tb:'same',pl:0,ts:t});
 assert.equal(api.selectLive('b').pl,0);
 c.sessions.set('3',{id:'b',tb:'other',pl:2,ts:t-500});
 c.sessions.set('4',{id:'b',tb:'third',pl:1,ts:t});
 assert.equal(api.selectLive('b').pl,2);
});
test('Lời mời trực tiếp từ máy cũ/về trễ khi đang chơi đi vào hàng chờ hẹn, không toast Vào chơi',()=>{
 const b=between(src,'    if(/^hen/.test(msg.t)','\n    else if(msg.t===\'freq\')');
 const {P,c,hen,note}=context(room);c.msg={t:'inv',name:'X',code:'ABCD',link:'/invite'};
 vm.runInContext(b,c);assert.deepEqual(hen,['inv']);assert.equal(note.length,0);
 P.dangVan=()=>0;vm.runInContext(b.replace('note({','note({'),Object.assign(c,{avHTML:()=>'',msg:c.msg}));assert.equal(note.length,1);
});
test('Rừng Tranh Bá: kết thúc ván không còn báo đang chơi; khách xem không bị chặn',()=>{
 const s=read('games/rung-tranh-ba/index.html');const n=between(s,'function netStatus(){','\nfunction unbindNet');
 const seen=[],NET={on:true,fac:'cat',code:'1234',room:{session:'s'},host:false};
 const c=vm.createContext({NET,S:{over:false},window:{PBG:{syncRoom:(r,t,p)=>seen.push(p)}},location:{origin:'https://example.test',pathname:'/games/rung-tranh-ba/'}});
 vm.runInContext(n+';netStatus()',c);assert.equal(seen.at(-1),2);
 c.S.over=true;vm.runInContext('netStatus()',c);assert.equal(seen.at(-1),0);
 c.S.over=false;NET.fac=null;vm.runInContext('netStatus()',c);assert.equal(seen.at(-1),0);
});
test('Messenger: người bận không thể mở phòng từ màn chọn game cũ',()=>{
 const s=read('core/msgr.js'),part=between(s,'  const busyPeer=','\n  function roomLink');
 const P={online:{b:{uid:'b',name:'Bạn',pl:2}},dangChoi:o=>o.pl===2,toast(){}};
 const M={convs:{c:{meta:{type:'dm'}}}};let posted=0;
 const c=vm.createContext({P,M,other:()=>({uid:'b'}),HF:{},esc:String,draw(){},post(){posted++},GAMES:[],setTimeout(){},ROOT:'/'});
 vm.runInContext(part+';globalThis.openRoom=openRoom;',c);
 assert.equal(c.openRoom('c','rung-tranh-ba'),false);assert.equal(posted,0);assert.equal(M.view.k,'hen');
 P.online.b.pl=0;assert.equal(c.openRoom('c','rung-tranh-ba'),true);assert.equal(posted,1);
});
