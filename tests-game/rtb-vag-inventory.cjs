// cd tests-game && node rtb-vag-inventory.cjs
// Test giao diện, 10 viewport; không kết nối dịch vụ thật.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({hasTouch:true,viewport:{width:1366,height:768}}); p.setDefaultTimeout(45000);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});
await p.route('**/*',async r=>{let u=new URL(r.request().url()),f=path.join(__dirname,'..',u.pathname);if(u.hostname!='localhost')return r.abort();if(u.pathname.endsWith('/')){let html=fs.readFileSync(path.join(f,'index.html'),'utf8').replace('window.__game = {','window.run=s=>eval(s); window.__game = {');return r.fulfill({body:html,contentType:'text/html'});}
if(f.endsWith('nen-7.webp'))f=f.replace('nen-7.', 'nen-7-nho.');
if(!fs.existsSync(f))return r.abort();return r.fulfill({path:f});});
await p.addInitScript(()=>{localStorage.rtb_lite2='1';localStorage['pbg-skip']='1'});
await p.goto('http://localhost:8090/games/rung-tranh-ba/?beta=phi1van',{waitUntil:'commit'});await p.waitForFunction(()=>window.run);
const run=s=>p.evaluate(s=>window.run(s),s);
await run("stopParade();gameStarted=true;document.body.classList.add('playing');hideMenu();document.querySelector('#loading')?.remove();vqReset();XEPF=null;S.busy=false;S.lock=false;S.pend=false;S.pick=null;S.tung=true;S.ai.cat=S.ai.bird=S.ai.wood=true;S.ai.vag=false;S.turn='vag';S.phase='day';S.vag.at=0;refresh();fitCam(true);void 0");
await p.waitForTimeout(400);
await run("S.vag.chosen=true;S.vag.ch=1;S.vag.items=[{k:'boots',st:'r'},{k:'boots',st:'x'},{k:'sword',st:'d'},{k:'hammer',st:'r'},{k:'torch',st:'r'}];S.vag.qf=[];S.vag.rel.cat=1;S.vag.aidN.cat=1;refresh();void 0");
await p.locator('#chip_vag button').click();
assert.equal(await p.locator('.vag-item').count(),8);
assert.equal(await p.locator('[data-gt="mon:boots"] strong').innerText(),'2');
assert.equal(await p.locator('[data-gt="mon:coin"] strong').innerText(),'0');
assert.equal(await p.locator('[data-gt="nvempty"]').count(),3);
assert.equal(await p.locator('.vag-rel').count(),3);
await p.locator('[data-gt="qh:cat"]').click();assert.match(await p.locator('#tinh .gn').innerText(),/Giúp thêm 1 lần/);await p.locator('#tinh .gx').click();
await p.locator('[data-gt="viec:repair"]').click();assert.match(await p.locator('#tinh .gn').innerText(),/Dùng 1 búa/);await p.locator('#tinh .gx').click();
await p.locator('[data-gt="nvempty"]').first().click();assert.match(await p.locator('#tinh .gn').innerText(),/Ô này|ô này/);await p.locator('#tinh .gx').click();
for(const [width,height] of [[1366,768],[1366,600],[1366,650],[1366,700],[1920,1080],[1280,500],[844,390],[640,360],[390,844],[360,640]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(200);
 const dims=await p.locator('#tinh .nd').evaluate(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight,doc:document.documentElement.scrollWidth,view:innerWidth}));
 assert.ok(dims.scrollWidth<=dims.width+2,JSON.stringify(dims));assert.ok(dims.doc<=width,JSON.stringify(dims));
 console.log('viewport',width,height,dims);
 if(width===1366&&height===768||width===844||width===640||width===360) await p.screenshot({path:'follow-detail-'+width+'.png'});
 const critical=await p.locator('#tinh .vag-sheet').evaluate(e=>{const r=e.getBoundingClientRect();const nd=e.closest('.nd').getBoundingClientRect();return {bottom:r.bottom,viewBottom:nd.bottom,top:r.top,sections:[...e.querySelectorAll('section')].map(s=>({name:s.querySelector('h5').textContent,bottom:s.getBoundingClientRect().bottom}))}});if(width>height&&width>=844)assert.ok(critical.bottom<=critical.viewBottom+4,JSON.stringify(critical));
}
await p.setViewportSize({width:1366,height:768});
await p.locator('#tinh .dong').click(); assert.equal(await p.locator('#ke .vag-ke [data-lkgear]').count(),8);assert.equal(await p.locator('#ke [data-lkgear=coin] b').innerText(),'0');await p.screenshot({path:'after-main.png'});
// actual ability effects, use bot branch to avoid human choice modal and assert state.
const results=await run("(()=>{S.ai.vag=true;S.turn='vag';S.phase='day';S.vag.at=0;S.pend=false;S.lock=false;S.busy=false;S.over=false; S.vag.chosen=true;S.vag.ch=0;S.vag.items=[{k:'torch',st:'r'}];const e=FOES('vag').find(x=>here(0,x));if(!e)throw Error('no foe');S.hand[e]=['rabbit'];S.hand.vag=[];const theft=useLK()&&S.hand.vag.length===1&&S.hand[e].length===0&&S.vag.items[0].st==='x';S.vag.chosen=true;S.vag.ch=1;S.vag.items=[{k:'torch',st:'r'}];S.disc=[CL[0].suit];const returnCard=useLK()&&S.disc.length===0&&S.hand.vag.length===2;S.vag.chosen=true;S.vag.ch=2;S.vag.items=[{k:'torch',st:'r'},{k:'sword',st:'d',pst:'r'},{k:'boots',st:'d',pst:'x'}];const repair=useLK()&&S.phase==='evening'&&vDamaged().length===0;S.ai.vag=false;refresh();return {theft,returnCard,repair};})()");
assert.deepEqual(results,{theft:true,returnCard:true,repair:true});console.log('ability effects',results);
await p.locator('#chip_vag button').click();
await p.locator('[data-gt="viec:craft"]').click();assert.match(await p.locator('#tinh .gn').innerText(),/Chỉ dùng vào Ban ngày/);await p.locator('#tinh .gx').click();await p.screenshot({path:'after-night.png'});

await p.locator('#tinh .dong').click();
// User chooses three of four broken items; Torch is spent, remaining item stays broken, forest is legal.
await run("(()=>{S.ai.vag=false;S.turn='vag';S.phase='day';S.vag.at=-1;S.pend=false;S.lock=false;S.busy=false;S.vag.chosen=true;S.vag.ch=2;S.vag.items=[{k:'torch',st:'r'},{k:'sword',st:'d',pst:'r'},{k:'boots',st:'d',pst:'x'},{k:'hammer',st:'d',pst:'r'},{k:'coin',st:'d',pst:'r'}];refresh();})()");
await p.locator('#chip_vag button').tap();await p.locator('.vag-character').tap();
await p.locator('#tinh [data-lkdo="lkPower"]').tap();
await p.locator('#askBox.on .abm').waitFor({state:'visible'});
assert.match(await p.locator('#askBox .abm').innerText(),/Chọn món thứ 1/);
for(const k of ['Kiếm','Giày','Xu']){const btn=p.locator('#askBox.on button[data-ask][title*="'+k+'"]').first();await btn.waitFor({state:'visible'});await btn.tap();}
assert.deepEqual(await run("({phase:S.phase,items:S.vag.items.map(i=>i.k+':'+i.st)})"),{phase:'evening',items:['torch:x','sword:r','boots:x','hammer:d','coin:r']});
console.log('manual repair in forest passed');
await p.locator('#chip_vag button').tap();
await p.locator('[data-gt="viec:repair"]').tap();assert.match(await p.locator('#tinh .gn').innerText(),/Chỉ dùng vào Ban ngày/);
await p.locator('#tinh .gx').tap();await p.locator('#tinh .dong').tap();
await run("S.vag.qf=[];refresh();void 0");
await p.locator('#ke .nvn').tap();await p.locator('#bangNV .vag-empty-quest').first().waitFor({state:'visible'});assert.equal(await p.locator('#bangNV .vag-empty-quest').count(),3);assert.equal(await p.locator('#bangNV .dq span').count(),3);
await p.locator('#bangNV [data-lkempty]').first().tap();assert.match(await p.locator('#tinh .gn').innerText(),/Hiện không có lá/);await p.locator('#tinh .gx').tap();await p.locator('#tinh .dong').tap();
console.log('empty quest shortcut passed');
console.log('page errors',errors);assert.equal(errors.length,0);


}catch(e){ console.error(e);process.exitCode=1;}finally{await b.close()}})();
