// 01/01/2027 — v624: precache path with ?v=5 was treated as a missing file;
// the homepage's exact versioned land.js must be cached before activation.
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const sw=fs.readFileSync(new URL('../../sw.js',import.meta.url),'utf8');
test('PRECACHE uses the real land.js filesystem path',()=>{
 const list=sw.match(/PRECACHE = \[([\s\S]*?)\]/)[1];
 assert.match(list,/'\.\/core\/land\.js'/);
 assert.doesNotMatch(list,/'\.\/core\/land\.js\?/);
});
test('PWA install waits for the actual homepage land.js request, including query',async()=>{
 const part=sw.slice(sw.indexOf('function trangChu('),sw.indexOf("self.addEventListener('install'"));
 let release,done=false,called=[];
 const page='<link rel="stylesheet" href="style.css"><script src="core/land.js?v=5"></script><script src="core/account.js"></script>';
 const c={match:async()=>({text:async()=>page})};
 const box=vm.createContext({lay:(_,url)=>{called.push(url);return url==='core/land.js?v=5'?new Promise(r=>release=r):Promise.resolve();}});
 vm.runInContext(part+';globalThis.run=trangChu',box);
 const run=box.run(c).then(()=>done=true);
 await new Promise(r=>setImmediate(r));
 assert.ok(called.includes('core/land.js?v=5'));
 assert.equal(done,false,'must not activate before land.js is cached');
 release();await run;assert.equal(done,true);
});
// 02/01/2027 — V630: mạng ì, vào game phải mở bản đã lưu trong khoảng 2,2 giây. Trước đó chờ hỏi bản mới 1,2 giây rồi chờ trang thêm 2,2 giây nữa (Firefox đo được 3,5 giây).
test('mạng ì: tổng thời gian chờ trước khi mở trang game đã lưu không cộng dồn hai lần chờ',async()=>{
 const gio=[]; let t=1e6; const cached={headers:{get:()=>'a'},clone(){return this},text:async()=>''};
 const hen=(f,ms,...a)=>{gio.push({at:t+ms,f:()=>f(...a)});return gio.length};
 const box=vm.createContext({URL,Promise,Date:{now:()=>t},setTimeout:hen,Request:function(u){this.url=u},Response:{redirect(){}},caches:{open:async()=>({match:async q=>q==='./__cu'?undefined:cached,put:async()=>{},delete:async()=>{}})},fetch:()=>new Promise(()=>{}),self:{navigator:{onLine:true},registration:{scope:'https://x.test/'}},notifyClients(){},offline(){},banCu:async()=>null,C:'c',V:1,HOI_MS:+sw.match(/const HOI_MS = (\d+)/)[1],SLOW_MS:6000});
 vm.runInContext(sw.slice(sw.indexOf('let CU = null;'),sw.indexOf('\n}\n',sw.indexOf('function codeFirst('))+3)+';globalThis.mo=codeFirst',box);
 let xong=null; box.mo({waitUntil(){}},{mode:'navigate',url:'https://x.test/games/da-quy/'}).then(r=>{xong={r,ms:t-1e6}});
 for(let i=0;i<50&&!xong;i++){ for(let k=0;k<40;k++)await null; await new Promise(r=>setImmediate(r)); if(xong)break; gio.sort((a,b)=>a.at-b.at); const g=gio.shift(); if(!g)break; t=Math.max(t,g.at); g.f(); }
 assert.equal(xong?.r,cached); assert.ok(xong.ms<=2300,'chờ '+xong.ms+' ms');
});
