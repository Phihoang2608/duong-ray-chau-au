// cd tests-game && node rtb-vag-online.cjs
// RTB_OLD_HTML=/path/to/old-v619.html để thử cùng trình duyệt dùng bản trước. Hai phiên độc lập, MQTT giả lập.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const HOST='http://localhost:8090/games/rung-tranh-ba/?beta=phi1van';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,n='wait',ms=45000){const start=Date.now();while(Date.now()-start<ms){try{const v=await fn();if(v)return v;}catch(e){if(e.message.includes('Target page'))throw e;}await sleep(200)}throw Error('timeout: '+n)}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const clients=new Map(), retained=new Map(), errors=[], deliveries=[];
 const match=(pat,t)=>pat.split('/').length===t.split('/').length&&pat.split('/').every((x,i)=>x==='+'||x===t.split('/')[i]);
 const send=(to,t,m)=>{if(to.page.isClosed())return;const task=new Promise(resolve=>setTimeout(()=>to.page.evaluate(([id,t,m])=>window.__deliver(id,t,m),[to.id,t,m]).catch(e=>{if(!to.page.isClosed())console.error('delivery',e.message)}).finally(resolve),15+Math.random()*35));deliveries.push(task)};
 async function broker({page},q){
   const key=q.id;let c=clients.get(key);
   if(q.op==='connect'){clients.set(key,{id:key,page,subs:new Set()});return}
   if(!c)return;
   if(q.op==='subscribe'){c.subs.add(q.t);for(const [t,m] of retained)if(match(q.t,t))send(c,t,m)}
   if(q.op==='publish'){if(q.retain){if(q.m)retained.set(q.t,q.m);else retained.delete(q.t)}for(const to of clients.values())if([...to.subs].some(p=>match(p,q.t))){send(to,q.t,q.m);if(q.m&&q.m.includes('"acts"'))send(to,q.t,q.m)}}
   if(q.op==='end')clients.delete(key)
 }
 async function newPage(n,rv=11){
   const c=await b.newContext({viewport:{width:1280,height:650},reducedMotion:'reduce',serviceWorkers:'block',hasTouch:true});
   await c.exposeBinding('__broker',broker);
   await c.addInitScript(({n})=>{
      localStorage.rtb_lite2='1'; localStorage['pbg-skip']='1';localStorage['bg-name']=n;for(const f of ['cat','bird','wood','vag'])localStorage['rtb_tip_'+f]='1';
      const clients={}; window.__deliver=(id,t,m)=>{const c=clients[id];if(c)c.emit('message',t,{length:m.length,toString:()=>m})};
      window.PBG_WS='test';window.pbgBrokers=()=>['mock'];
      window.pbgConnect=(url,o)=>{const id=o.clientId,H={};const c={id,connected:true,on(k,f){(H[k]||=[]).push(f);return c;},emit(k,...v){(H[k]||[]).forEach(f=>f(...v))},subscribe(t,o,cb){window.__broker({op:'subscribe',id,t}).then(()=>cb(null,[]));return c;},publish(t,m,o){window.__broker({op:'publish',id,t,m:String(m||''),retain:o?.retain});return c;},end(){c.connected=false;delete clients[id];window.__broker({op:'end',id})},reconnect(){c.connected=true;c.emit('connect')}};
      clients[id]=c;window.__broker({op:'connect',id}).then(()=>setTimeout(()=>c.emit('connect'),0));return c;};
   },{n});
   const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>{console.log(n,'pageerror',e.message);errors.push(n+':'+e.message)});
   p.on('console',m=>{if(m.type()==='warning'&&/vq|tua|TypeError|ReferenceError/.test(m.text()))console.log(n,'warn',m.text().slice(0,500))});
   await p.route('**/*',async r=>{
      const u=new URL(r.request().url());let f=path.join(__dirname,'..',u.pathname);if(u.hostname!=='localhost')return r.abort();
      if(u.pathname.endsWith('/')){let html=fs.readFileSync(rv===619&&process.env.RTB_OLD_HTML?process.env.RTB_OLD_HTML:path.join(f,'index.html'),'utf8').replace('window.__game = {','window.run=s=>eval(s); window.__game = {').replace('renderer.render(scene, camera);','camera.updateMatrixWorld();');return r.fulfill({body:html,contentType:'text/html'})}
      if(u.pathname.endsWith('/core/wsmqtt.js'))return r.fulfill({body:'/* broker supplied by test */',contentType:'application/javascript'});
      if(f.endsWith('nen-7.webp'))f=f.replace('nen-7.','nen-7-nho.');
      if(!fs.existsSync(f))return r.abort();return r.fulfill({path:f})
   });
   await p.goto(HOST,{waitUntil:'commit'});await p.waitForFunction(()=>window.run,{});return p;
 }
 const run=(p,s)=>p.evaluate(s=>window.run(s),s);
 const state=p=>run(p,'({fac:NET.fac,ap:NET.applied,rv:S.rv,round:S.round,turn:S.turn,phase:S.phase,ask:S.askF,pend:S.pend,lock:S.lock,busy:S.busy,bay:S.bay,tung:S.tung,ch:S.vag.ch,chosen:S.vag.chosen,items:S.vag.items,at:S.vag.at,fo:S.vag.fo,hand:S.hand,disc:S.disc,cl:S.cl,rs:RS,log:NET.log})');
 const comparable=({fac,ap,ask,pend,lock,busy,...rest})=>rest;
 const same=async(a,v,label)=>{const x=await state(a),y=await state(v);assert.deepEqual(comparable(x),comparable(y),label);console.log(label,'ap',x.ap,'turn',x.turn,x.phase,'ch',x.ch,'items',x.items.map(z=>z.k+z.st).join(','));};
 async function choose(p,sel,label){const el=p.locator(sel).first();await el.waitFor({state:'visible'});await el.click();console.log('clicked',label)}
 const waitState=(p,s,n,ms=45000)=>until(()=>run(p,s),n,ms);
 async function chooseMap(p,kind,label){const all=await run(p,`HOI.opts.map((o,i)=>{const m=o[2]||{},q=m.${kind};if(q===undefined)return null;const v=${kind==='rung'?'forestPos(q)':'new THREE.Vector3(CL[q].x,GY,CL[q].z)'};v.project(camera);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;return {i,q,x,y,hit:document.elementFromPoint(x,y)?.tagName,cat:${kind==='khu'?'S.cl[q].w.cat':'true'}}}).filter(Boolean)`);const pt=all.find(x=>x.hit==='CANVAS'&&x.cat)||all.find(x=>x.hit==='CANVAS');assert.ok(pt,JSON.stringify(all));await p.touchscreen.tap(pt.x,pt.y);console.log('tapped map',label,pt.q);}
 
 try{
  const [a,v]=await Promise.all([newPage('Phi-Test-Mèo',619),newPage('Phi-Test-Lãng')]);console.log('loaded two pages');
  await run(a,"netJoin('7832',true)");await run(v,"netJoin('7832',false)");
  await Promise.all([waitState(a,'netPeers().length===2','a peers'),waitState(v,'netPeers().length===2','v peers')]);console.log('joined');
  await Promise.all([run(a,"netClick('f:cat')"),run(v,"netClick('f:vag')")]);
  await waitState(a,"Object.keys(netOwners()).length===2",'chosen factions');await run(a,'netHostStart()');
  await Promise.all([waitState(a,'NET.on && NET.fac==="cat"','a started'),waitState(v,'NET.on && NET.fac==="vag"','v started')]);console.log('started');
  await choose(a,'#askBox.on:not(.an) button[data-ask]:has-text("Đặt giúp")','auto buildings (human choice)');
  await choose(a,'#askBox.on:not(.an) button[data-ask]:has-text("Xong")','confirm buildings');
  await choose(v,'#askBox.on:not(.an) .lkPick:has-text("Đạo chích")','character');
  await waitState(a,'S.vag.chosen && S.vag.ch===0','remote choice');
  await waitState(v,'S.chonRung && S.pend && document.querySelector("#askBox .abm")?.textContent.includes("Bắt đầu")','choose forest');
  await chooseMap(v,'rung','forest');
  await choose(v,'#askBox.on:not(.an) button[data-ask]:has-text("Xong")','confirm forest');
  await Promise.all([waitState(a,'S.tung && !S.busy && !S.lock','setup complete a'),waitState(v,'S.tung && !S.busy && !S.lock','setup complete v')]);await same(a,v,'setup synchronized');
  // Complete human Cat phases if it starts. Both sessions use the real turn protocol.
  for(let n=0;n<8;n++){
    let s=await state(a);if(s.turn==='vag')break;
    if(s.pend){console.log('cat pending',await a.locator('#askBox .abm').textContent());throw Error('unexpected cat pending');}
    await waitState(a,'!S.busy && !S.lock && !S.pend','cat ready');
    await choose(a,'#dock button.nx:not([disabled])','cat next');await sleep(1800);
  }
  await waitState(v,'S.turn==="vag" && S.phase==="morning" && S.askF==="vag" && S.pend','slip');
  await chooseMap(v,'khu','slip to clearing');
  await Promise.all([waitState(a,'S.turn==="vag" && S.vag.at>=0 && !S.lock && !S.pend','a slipped'),waitState(v,'S.turn==="vag" && S.vag.at>=0 && !S.lock && !S.pend','v slipped')]);
  await choose(v,'#dock button.nx:not([disabled])','next to daylight');
  await Promise.all([waitState(a,'S.phase==="day" && !S.lock && !S.pend','a day'),waitState(v,'S.phase==="day" && !S.lock && !S.pend','v day')]);await same(a,v,'day synchronized');
  assert.equal(await run(v,'lkWhy()'),'');
  const t0=await state(v);
  await choose(v,'#chip_vag button','open board');await choose(v,'.vag-character','ability detail');await choose(v,'#tinh [data-lkdo="lkPower"]','steal button');
  await choose(v,'#askBox.on:not(.an) button[data-ask][title*="Mèo"]','choose target');
  await Promise.all([waitState(a,'S.vag.items.some(i=>i.k==="torch"&&i.st==="x") && !S.pend','a stole'),waitState(v,'S.vag.items.some(i=>i.k==="torch"&&i.st==="x") && !S.pend','v stole')]);await same(a,v,'steal synchronized');
  const t1=await state(v);assert.equal(t1.hand.vag.length,t0.hand.vag.length+1);assert.equal(t1.hand.cat.length,t0.hand.cat.length-1);
  // The same action delivered more than once must not take another card.
  await sleep(2000);let t2=await state(v);assert.deepEqual(t1.hand,t2.hand);await same(a,v,'duplicate messages idempotent');
  await choose(v,'#chip_vag button','open board again');await choose(v,'.vag-character','unavailable ability explanation');
  assert.match(await v.locator('#tinh .gn').innerText(),/Cần 1 Đuốc/);await choose(v,'#tinh .gx','close explanation');await choose(v,'#tinh .dong','close board');

  // Simulate closing the old MQTT connection, keeping the tab's persisted seat/session intact.
  for(const [key,c] of clients){if(c.page===v){clients.delete(key);for(const [topic] of retained)if(topic.endsWith('/'+key.split('_')[0]))retained.delete(topic);}}
  await v.reload({waitUntil:'commit'});await v.waitForFunction(()=>window.run,{});
  await waitState(v,'NET.on && !NET.vao && !GIO.tua && NET.fac==="vag" && NET.applied>=9 && !S.lock && !S.pend','reloaded',90000);
  await same(a,v,'reload synchronized');
  const re=await state(v);assert.equal(re.hand.vag.length,t1.hand.vag.length);assert.equal(re.items.find(i=>i.k==='torch').st,'x');
  console.log('PASS online mocked two isolated contexts, no page errors',errors);assert.equal(errors.length,0);
 }catch(e){console.error(e);process.exitCode=1;for(const p of b.contexts().flatMap(c=>c.pages())){try{console.log('state',await state(p));}catch(e){}}}
 finally{await b.close()}
})();
