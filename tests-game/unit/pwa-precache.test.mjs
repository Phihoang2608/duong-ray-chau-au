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
