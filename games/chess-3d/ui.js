/* ===================== CỜ VUA 3D — giao diện điện ảnh (Three.js), luật dùng chung với games/chess ===================== */
const C3UI=(()=>{
  const $=s=>document.querySelector(s);
  const VAL={p:1,n:3,b:3,r:5,q:9};
  const GL={w:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'}};
  const isW=ch=>ch!=='.'&&ch===ch.toUpperCase();
  let lite=true; try{ const lv=localStorage.getItem('c3-lite'); if(lv!==null) lite=lv==='1'; }catch(e){}
    let A=null, root=null, lastS=null, lastKey='', sel=-1, targets=[], flipMan=null, hideOver=false, promo=null, prevCount=null, lastDraw=-1;

  /* ---------------- âm thanh ---------------- */
  const SND={
    move(){ SFX.stone(0,.9); },
    cap(){ SFX.stone(0,1); SFX.stone(.06,.8); SFX.noise(.08,{vol:.18,freq:900,q:.8}); },
    check(){ SFX.tone(880,.12,{type:'triangle',vol:.14}); SFX.tone(1175,.2,{type:'triangle',vol:.12,at:.1}); },
    castle(){ SFX.stone(0,.9); SFX.stone(.12,.8); },
    win(){ SFX.fanfare(); }, lose(){ [392,349,311].forEach((f,i)=>SFX.tone(f,.5,{type:'triangle',vol:.14,at:i*.22,slide:f*.9})); }, draw(){ SFX.chime(); }
  };

  /* ================= SÂN KHẤU 3D ================= */
  let T=null, R=null, scene=null, cam=null, canvas=null, ok=false, raf=0;
  let HL=null, piecesG=null, hlG=null, sqMeshes=[], cur=new Array(64).fill(null), tweens=[], mats=null, geos={}, keyL=null, fillL=null;
  let kingDown=false, az=0, el=.93, dist=1, tAz=0, uAz=0, uEl=0, uDist=1, drag=null, prevN=-1, vw=0, vh=0, ro=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const sx=sq=>(sq&7)-3.5, sz=sq=>(sq>>3)-3.5, TOP=.1;

  function lathe(pts){ return new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),40); }
  const PROFILE={
    p:[[0,0],[.34,0],[.35,.04],[.32,.09],[.22,.16],[.15,.3],[.13,.42],[.2,.47],[.2,.52],[.13,.56],[0,.56]],
    r:[[0,0],[.37,0],[.38,.05],[.34,.1],[.26,.18],[.22,.3],[.21,.62],[.31,.7],[.31,.84],[.23,.84],[.23,.78],[0,.78]],
    b:[[0,0],[.34,0],[.35,.04],[.32,.1],[.22,.17],[.15,.34],[.13,.58],[.23,.64],[.23,.69],[.14,.73],[0,.73]],
    q:[[0,0],[.37,0],[.38,.05],[.34,.11],[.24,.19],[.16,.4],[.14,.72],[.25,.8],[.25,.86],[.15,.92],[.2,1.04],[.29,1.2],[.0,1.22]],
    k:[[0,0],[.38,0],[.39,.05],[.35,.11],[.25,.2],[.17,.42],[.15,.8],[.26,.88],[.26,.94],[.16,1.0],[.24,1.18],[.26,1.3],[0,1.3]],
    n:[[0,0],[.36,0],[.37,.04],[.33,.1],[.28,.16],[0,.16]]
  };
  function knightHead(){
    const P=[[-.22,.12],[-.26,.4],[-.22,.72],[-.12,.95],[-.03,1.08],[.04,1.0],[.1,1.02],[.22,.88],[.36,.64],[.38,.53],[.31,.47],[.2,.52],[.1,.46],[.17,.3],[.22,.12]];
    const sh=new T.Shape(); sh.moveTo(P[0][0],P[0][1]+.1); for(let i=1;i<P.length;i++) sh.lineTo(P[i][0],P[i][1]+.1);
    const g=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:6}); g.translate(0,0,-.1); g.computeVertexNormals(); return g; }
  function parts(k){
    if(geos[k]) return geos[k];
    const L=[]; const add=(g,x,y,z,sc,rot)=>L.push({g,x:x||0,y:y||0,z:z||0,sc:sc,rot:rot});
    if(k==='p'){ add(lathe(PROFILE.p)); add(new T.SphereGeometry(.19,28,20),0,.72,0); }
    else if(k==='r'){ add(lathe(PROFILE.r)); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; add(new T.BoxGeometry(.13,.14,.12),Math.cos(a)*.26,.9,Math.sin(a)*.26,null,-a); } }
    else if(k==='b'){ add(lathe(PROFILE.b)); add(new T.SphereGeometry(.2,28,20),0,.93,0,[1,1.55,1]); add(new T.SphereGeometry(.06,16,12),0,1.3,0); add(new T.TorusGeometry(.17,.035,10,28),0,.71,0,null,'x'); }
    else if(k==='q'){ add(lathe(PROFILE.q)); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; add(new T.SphereGeometry(.06,12,10),Math.cos(a)*.27,1.25,Math.sin(a)*.27); } add(new T.SphereGeometry(.095,18,14),0,1.32,0); }
    else if(k==='k'){ add(lathe(PROFILE.k)); add(new T.BoxGeometry(.11,.36,.11),0,1.5,0); add(new T.BoxGeometry(.3,.1,.11),0,1.53,0); }
    else if(k==='n'){ add(lathe(PROFILE.n)); add(knightHead(),0,0,0); }
    geos[k]=L; return L; }
  function makePiece(ch){
    const w=isW(ch), k=ch.toLowerCase(), g=new T.Group();
    for(const p of parts(k)){ const m=new T.Mesh(p.g,w?mats.w:mats.b); m.position.set(p.x,p.y,p.z); if(p.sc) m.scale.set(p.sc[0],p.sc[1],p.sc[2]); if(typeof p.rot==='number') m.rotation.y=p.rot; else if(p.rot==='x') m.rotation.x=Math.PI/2;
      m.castShadow=!lite; m.userData.g=g; g.add(m); }
    if(k==='n') g.rotation.y=w?Math.PI/4:-3*Math.PI/4;
    const holder=new T.Group(); holder.add(g); holder.userData.ch=ch; holder.userData.inner=g; g.children.forEach(m=>m.userData.g=holder);
    return holder; }
  const place=(m,sq)=>{ m.position.set(sx(sq),TOP,sz(sq)); m.userData.sq=sq; };

  function labelsTexture(){
    const c=document.createElement('canvas'); c.width=c.height=1024; const x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,1024,1024); g.addColorStop(0,'#141a2b'); g.addColorStop(1,'#080b13'); x.fillStyle=g; x.fillRect(0,0,1024,1024);
    x.strokeStyle='rgba(150,165,210,.35)'; x.lineWidth=3; x.strokeRect(46,46,932,932);
    x.fillStyle='#8f9ac0'; x.font='34px "Times New Roman",serif'; x.textAlign='center'; x.textBaseline='middle';
    const step=1024/9.4; for(let i=0;i<8;i++){ const p=(i+.5+.7)*step; x.fillText('abcdefgh'[i],p,1024-30); x.fillText(String(8-i),30,p); x.save(); x.translate(p,28); x.rotate(Math.PI); x.fillText('abcdefgh'[i],0,0); x.restore(); x.save(); x.translate(1024-30,p); x.rotate(Math.PI); x.fillText(String(8-i),0,0); x.restore(); }
    const t=new T.CanvasTexture(c); t.anisotropy=4; return t; }

  function initScene(){
    T=window.THREE; canvas=$('#c3cv'); if(!T||!canvas) return false;
    try{ R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'}); }catch(e){ return false; }
    R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=.82; R.setClearColor(0x000000,0);
    R.shadowMap.enabled=!lite; R.shadowMap.type=T.PCFSoftShadowMap;
    scene=new T.Scene(); cam=new T.PerspectiveCamera(32,1,.1,80);
    mats={ w:new T.MeshStandardMaterial({color:0xe8e0cf,roughness:.36,metalness:.04,emissive:0x100e0a}),
           b:new T.MeshStandardMaterial({color:0x0a0c12,roughness:.3,metalness:.45,emissive:0x000000}) };
    scene.add(new T.HemisphereLight(0x7f95ff,0x0a0c14,.32));
    keyL=new T.DirectionalLight(0xfff1dd,.95); keyL.position.set(-4,9,6); keyL.castShadow=!lite; keyL.shadow.mapSize.set(1024,1024);
    const sc=keyL.shadow.camera; sc.left=-7; sc.right=7; sc.top=7; sc.bottom=-7; sc.near=1; sc.far=24; keyL.shadow.bias=-.0004; scene.add(keyL);
    const rim1=new T.PointLight(0xff7a2a,.9,26); rim1.position.set(7,4,-7); scene.add(rim1);
    const rim2=new T.PointLight(0x4d7bff,1.0,26); rim2.position.set(-8,4,-5); scene.add(rim2);
    fillL=new T.PointLight(0xbfd0ff,.18,30); fillL.position.set(0,6,9); scene.add(fillL);
    // bàn cờ
    const base=new T.Mesh(new T.BoxGeometry(9.4,.4,9.4),new T.MeshStandardMaterial({color:0x0a0d15,roughness:.5,metalness:.4})); base.position.y=-.2; base.receiveShadow=true; scene.add(base);
    const lab=new T.Mesh(new T.PlaneGeometry(9.4,9.4),new T.MeshBasicMaterial({map:labelsTexture()})); lab.rotation.x=-Math.PI/2; lab.position.y=.004; scene.add(lab);
    const mL=new T.MeshStandardMaterial({color:0x232a40,roughness:.34,metalness:.3}), mD=new T.MeshStandardMaterial({color:0x080b14,roughness:.3,metalness:.35});
    for(let sq=0;sq<64;sq++){ const r=sq>>3,c=sq&7, m=new T.Mesh(new T.BoxGeometry(1,.1,1),((r+c)&1)?mD:mL); m.position.set(sx(sq),.05,sz(sq)); m.receiveShadow=true; m.userData.sq=sq; scene.add(m); sqMeshes.push(m); }
    HL={ tile:new T.PlaneGeometry(1,1), ring:new T.RingGeometry(.36,.47,40), dot:new T.CircleGeometry(.15,28), mm:null };
    const hm=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}); HL.mm={last0:hm(0xf0c85a,.22),last1:hm(0xf0c85a,.34),chk:hm(0xff2a2a,.55),sel:hm(0xffe08a,.55),ring:hm(0xff4d4d,.95),dot:hm(0x35e0a1,.95)};
    piecesG=new T.Group(); scene.add(piecesG); hlG=new T.Group(); scene.add(hlG);
    // điều khiển camera
    canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); });
    canvas.addEventListener('webglcontextrestored',()=>{ resize(); kick(); });
    canvas.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,az:uAz,el:uEl,moved:false}; try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
    canvas.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(!drag.moved&&Math.hypot(dx,dy)>7) drag.moved=true;
      if(drag.moved){ uAz=clamp(drag.az-dx*.006,-1.25,1.25); if(e.pointerType==='mouse') uEl=clamp(drag.el+dy*.004,-.35,.4); kick(); } });
    canvas.addEventListener('pointerup',e=>{ const d=drag; drag=null; if(d&&!d.moved) onTap(e); });
    canvas.addEventListener('pointercancel',()=>{ drag=null; });
    canvas.addEventListener('wheel',e=>{ e.preventDefault(); uDist=clamp(uDist*(e.deltaY>0?1.06:.94),.7,1.3); kick(); },{passive:false});
    canvas.addEventListener('dblclick',()=>{ uAz=0; uEl=0; uDist=1; kick(); });
    ro=new ResizeObserver(resize); ro.observe($('#chb')); resize();
    return true; }

  function resize(){
    if(!R) return; const b=$('#chb'); if(!b) return; const w=b.clientWidth, h=b.clientHeight; if(!w||!h) return; vw=w; vh=h;
    R.setPixelRatio(Math.min(window.devicePixelRatio||1,lite?1.25:1.75)); R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); kick(); }
  function camTarget(){
    const asp=vw/Math.max(1,vh), vf=cam.fov*Math.PI/180, hf=2*Math.atan(Math.tan(vf/2)*asp);
    const e0=.93+uEl; const base=Math.max(5.9/Math.tan(hf/2),5.2/Math.tan(vf/2))*(1+(.93-e0)*.18);
    return {e:e0,d:base*uDist}; }
  function frame(t){
    raf=0; let busy=false;
    for(let i=tweens.length-1;i>=0;i--){ const w=tweens[i]; const k=clamp((t-w.t0)/w.dur,0,1); if(k>=0){ w.fn(k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,k); } if(k>=1){ tweens.splice(i,1); w.done&&w.done(); } else busy=true; }
    const ta=tAz+uAz; if(Math.abs(ta-az)>.0008){ az+=(ta-az)*.14; busy=true; } else az=ta;
    const ct=camTarget(); dist=ct.d; const e=ct.e;
    cam.position.set(dist*Math.cos(e)*Math.sin(az),dist*Math.sin(e),dist*Math.cos(e)*Math.cos(az)); cam.lookAt(0,.25,.15*Math.cos(az)); keyL&&(keyL.position.set(-4*Math.cos(az)+6*Math.sin(az),9,6*Math.cos(az)+4*Math.sin(az)));
    R.render(scene,cam); if(busy) kick(); }
  function kick(){ if(!raf&&R) raf=requestAnimationFrame(frame); }
  const tween=(dur,fn,done)=>{ tweens.push({t0:performance.now(),dur:dur,fn:fn,done:done}); kick(); };

  /* ---------------- quân cờ trên bàn ---------------- */
  function clearPieces(){ while(piecesG.children.length) piecesG.remove(piecesG.children[0]); cur=new Array(64).fill(null); }
  function rebuild(S){
    (window.__c3stat||{}).rebuilds++; clearPieces();
    for(let sq=0;sq<64;sq++){ const ch=S.b[sq]; if(ch==='.') continue; const m=makePiece(ch); place(m,sq); piecesG.add(m); cur[sq]=m; }
    kingDown=false;
    if(S.phase==='over'&&S.winner>=0){ const loser=S.winner===0?'k':'K', ks=S.b.indexOf(loser); if(ks>=0&&cur[ks]){ cur[ks].userData.inner.rotation.z=(ks&7)>3?-1.4:1.4; cur[ks].position.y=TOP+.02; kingDown=true; } }
    kick(); }
  function slide(m,to,arc,dur,done){
    const x0=m.position.x,z0=m.position.z,x1=sx(to),z1=sz(to); m.userData.sq=to;
    tween(dur,(e)=>{ m.position.x=x0+(x1-x0)*e; m.position.z=z0+(z1-z0)*e; m.position.y=TOP+Math.sin(e*Math.PI)*arc; },()=>{ m.position.set(x1,TOP,z1); done&&done(); }); }
  function remove(m){ tween(320,(e)=>{ const s=1-e; m.scale.set(s,s,s); m.position.y=TOP+e*.5; m.rotation.y+=.05; },()=>{ piecesG.remove(m); }); }
  function syncPieces(S){
    const n=S.san.length;
    if(prevN>=0&&n===prevN+1&&S.last&&cur[S.last.f]){
      const f=S.last.f,t=S.last.t,m=cur[f], ch=m.userData.ch, k=ch.toLowerCase();
      const capd=cur[t]; if(capd){ remove(capd); cur[t]=null; }
      if(k==='p'&&(f&7)!==(t&7)&&!capd){ const cs=(f>>3)*8+(t&7); if(cur[cs]){ remove(cur[cs]); cur[cs]=null; } }
      cur[f]=null; cur[t]=m;
      if(k==='k'&&Math.abs((t&7)-(f&7))===2){ const row=f>>3, rf=row*8+(t>f?7:0), rt=row*8+(t>f?(t&7)-1:(t&7)+1), rk=cur[rf]; if(rk){ cur[rf]=null; cur[rt]=rk; slide(rk,rt,.15,420); } }
      const nw=S.b[t]; if(nw!==ch){ m.userData.ch=nw; }
      slide(m,t,k==='n'?.85:.35,430,()=>{ if(m.userData.ch!==ch&&cur[t]===m){ const np=makePiece(nw); place(np,t); piecesG.remove(m); piecesG.add(np); cur[t]=np; kick(); } });
    } else if(prevN!==n||cur.every(x=>!x)||!consistent(S)){ rebuild(S); }
    prevN=n;
    if(!consistent(S)) rebuild(S);
    if(S.phase!=='over'||S.winner<0) kingDown=false;
    else if(!kingDown){ const loser=S.winner===0?'k':'K', ks=S.b.indexOf(loser); if(ks>=0&&cur[ks]){ kingDown=true; const kk=cur[ks], to=(ks&7)>3?-1.4:1.4; setTimeout(()=>{ tween(700,(e)=>{ kk.userData.inner.rotation.z=to*e; }); },S.reason==='chiếu hết'?520:150); } } }
  window.__c3stat={rebuilds:0};
  function consistent(S){ for(let i=0;i<64;i++){ const c=S.b[i], m=cur[i]; if(c==='.'){ if(m) return false; } else if(!m||m.userData.ch!==c) return false; } return true; }

  /* ---------------- vùng sáng: nước đi, chọn quân ---------------- */
  function drawHL(S,ME){
    if(!hlG) return; while(hlG.children.length) hlG.remove(hlG.children[0]);
    const tile=(sq,mat,y)=>{ const m=new T.Mesh(HL.tile,mat); m.rotation.x=-Math.PI/2; m.position.set(sx(sq),y||TOP+.004,sz(sq)); hlG.add(m); };
    if(S.last){ tile(S.last.f,HL.mm.last0); tile(S.last.t,HL.mm.last1); }
    if(S.chk){ const ki=S.b.indexOf(S.turn===0?'K':'k'); if(ki>=0) tile(ki,HL.mm.chk,TOP+.006); }
    if(sel>=0) tile(sel,HL.mm.sel,TOP+.008);
    targets.forEach(t=>{ const g=t.cap?HL.ring:HL.dot, m=new T.Mesh(g,t.cap?HL.mm.ring:HL.mm.dot); m.rotation.x=-Math.PI/2; m.position.set(sx(t.to),TOP+.012,sz(t.to)); hlG.add(m); });
    kick(); }

  /* ---------------- nhấn vào bàn ---------------- */
  function pickSq(e){
    const rc=canvas.getBoundingClientRect(), v=new T.Vector2(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1), rcst=new T.Raycaster(); rcst.setFromCamera(v,cam);
    const objs=[]; piecesG.traverse(o=>{ if(o.isMesh) objs.push(o); }); objs.push(...sqMeshes);
    const hit=rcst.intersectObjects(objs,false)[0]; if(!hit) return -1; const o=hit.object; return o.userData.g?o.userData.g.userData.sq:o.userData.sq; }
  const flipNow=(S,ME)=>flipMan!==null?flipMan:ME===1;
  function onTap(e){
    const S=lastS; if(!S||S.phase!=='play'||promo) return; const ME=A.me(); if(ME<0||S.turn!==ME) return;
    const sq=pickSq(e); if(sq<0||sq==null){ clearSel(); return; }
    const t=targets.find(x=>x.to===sq);
    if(sel>=0&&t){ if(t.promo){ promo={f:sel,to:sq}; clearSel(true); refresh(); return; } A.act({t:'move',f:sel,to:sq}); clearSel(); return; }
    const ch=S.b[sq]; const mine=ch!=='.'&&(ME===0?isW(ch):!isW(ch));
    if(mine&&sq!==sel){ sel=sq; targets=CHG.movesFrom(S,sq); SFX.init&&SFX.init(); } else clearSel();
    refresh(); }
  function clearSel(keep){ sel=-1; targets=[]; if(!keep) refresh(); }
  function onPromoClick(e){
    const b=e.target.closest('[data-p]'); if(!b){ promo=null; refresh(); return; }
    const m=promo; promo=null; refresh(); if(m) A.act({t:'move',f:m.f,to:m.to,p:b.dataset.p}); }
  const refresh=()=>{ lastKey=''; if(lastS) render(lastS,A.me(),A); };

  /* ================= GIAO DIỆN HTML ================= */
  function ensure(){
    root=document.getElementById('tb-game'); if(!root||root.querySelector('.chv')) return;
    root.innerHTML=`<div class="chv"><div class="chleft">
      <div class="chcard" id="chtop"></div>
      <div class="chboardwrap"><div class="chboard" id="chb"><canvas id="c3cv" aria-label="Bàn cờ vua 3D"></canvas><div class="c3hint">Kéo để xoay · cuộn để phóng to · nhấp đúp để đặt lại</div>
        <div class="chpromo" id="chpromo" hidden></div><div class="chover" id="chover" hidden></div><div class="c3err" id="c3err" hidden></div></div></div>
      <div class="chcard" id="chbot"></div></div>
      <div class="chright"><div class="chnote" id="chnote"><b>Thông báo</b><span>Nước đi của hai bên sẽ hiện ở đây.</span></div><div class="chstat" id="chstat"></div><div class="chmoves" id="chmoves"></div><div class="chbtns" id="chbtns"></div></div></div>`;
    $('#chpromo').addEventListener('click',onPromoClick);
    ok=initScene();
    if(!ok){ const er=$('#c3err'); er.hidden=false; er.innerHTML='<div class="ovp"><h2>Thiết bị chưa hỗ trợ 3D</h2><p>Hãy thử trình duyệt khác, hoặc chơi bản Cờ Vua Pha Lê.</p><a class="chb pri" href="../chess/index.html">Mở Cờ Vua Pha Lê</a></div>'; }
    const ch=document.getElementById('tb-chat'); if(ch) root.querySelector('.chright').appendChild(ch); }

  const capHTML=(s,white)=>[...s].sort((a,b)=>(VAL[b.toLowerCase()]||0)-(VAL[a.toLowerCase()]||0)).map(c=>`<span class="cci ${white?'w':'b'}">${GL.w[c.toLowerCase()]||''}</span>`).join('');
  function cardHTML(S,seat,A){
    const p=S.seats[seat]||{name:'?'}, run=S.phase==='play'&&S.turn===seat;
    const mine=seat===0?S.cw:S.cb, other=seat===0?S.cb:S.cw;
    const sum=s=>[...s].reduce((a,c)=>a+(VAL[c.toLowerCase()]||0),0), adv=sum(mine)-sum(other);
    return `<span class="chav">${A.avatar(p.name,seat)}</span><div class="chnm"><b>${A.esc(p.name)}${p.bot?' (Máy)':''}</b><small>${seat===0?'Quân Trắng':'Quân Đen'}${run?' · đến lượt':''}</small></div>
      <div class="chcap">${capHTML(mine,seat===1)}${adv>0?`<span class="chadv">+${adv}</span>`:''}</div>${S.clk?`<div class="chclk${run?' run':''}" data-seat="${seat}">--:--</div>`:''}`; }
  const fmt=ms=>{ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function tickView(S,ME,api){ if(!S||!S.clk) return; document.querySelectorAll('.chclk').forEach(el=>{ const seat=+el.dataset.seat, run=S.phase==='play'&&S.turn===seat&&S.turnAt;
    const left=S.clk[seat]-(run?(api.now()-S.turnAt):0); el.textContent=fmt(left); el.classList.toggle('low',left<20000&&S.phase==='play'); }); }
  function statusHTML(S,ME,A){
    const nm=i=>A.esc((S.seats[i]||{}).name||'?'), col=i=>i===0?'Trắng':'Đen';
    if(S.phase==='over'){ const win=S.winner>=0; return `<div class="st over"><h3>${win?`${col(S.winner)} (${nm(S.winner)}) thắng`:'Hòa cờ'}</h3><p>Lý do: ${A.esc(S.reason||'')}.</p></div>`; }
    const mine=ME>=0&&S.turn===ME, thinking=S.seats[S.turn]&&S.seats[S.turn].bot;
    return `<div class="st"><h3>${mine?'Đến lượt bạn':`Đến lượt ${col(S.turn)} · ${nm(S.turn)}`}</h3><p>${S.chk?'<span class="chk">Chiếu!</span> ':''}${mine?'Chạm vào quân của bạn để xem các nước đi.':thinking?'Máy đang suy nghĩ…':'Đang chờ đối thủ đi.'}</p></div>`; }
  function movesHTML(S){
    let h=''; for(let i=0;i<S.san.length;i+=2){ const last=S.san.length-1;
      h+=`<div class="mr"><span class="mn">${i/2+1}.</span><span class="mm${i===last?' cur':''}">${S.san[i]}</span><span class="mm${i+1===last?' cur':''}">${S.san[i+1]||''}</span></div>`; }
    return h||'<div class="mute">Chưa có nước đi nào. Trắng đi trước.</div>'; }
  function btnsHTML(S,ME,A){
    let h=''; const play=S.phase==='play', seated=ME>=0;
    if(play&&seated){
      if(S.drawOffer===1-ME) h+=`<div class="dr">Đối thủ xin hòa.<div><button class="chb pri" data-a="acc">Đồng ý hòa</button><button class="chb" data-a="dec">Từ chối</button></div></div>`;
      else if(S.drawOffer===ME) h+=`<div class="dr">Đã xin hòa, chờ đối thủ trả lời…</div>`;
      else h+=`<button class="chb" data-a="draw">Xin hòa</button>`;
      h+=`<button class="chb" data-a="res">Đầu hàng</button>`; }
    if(S.phase==='over') h+=`<button class="chb pri" data-a="again">Chơi lại (đổi bên)</button><button class="chb" data-a="menu">Về menu</button>`;
    h+=`<button class="chb" data-a="flip">Xoay bàn</button><button class="chb" data-a="lite">Đồ họa: ${lite?'Nhẹ':'Đẹp'}</button>`;
    return h; }
  function overHTML(S,ME,A){
    const win=S.winner>=0, me=ME>=0&&S.winner===ME, col=i=>i===0?'Trắng':'Đen';
    const t=!win?'Hòa cờ':ME<0?`${col(S.winner)} thắng`:me?'Bạn thắng!':'Bạn thua';
    return `<div class="ovp"><h2>${t}</h2><p>${win?`${col(S.winner)} · ${A.esc((S.seats[S.winner]||{}).name||'')} — `:''}${A.esc(S.reason||'')}</p><div><button class="chb pri" data-a="again">Chơi lại</button><button class="chb" data-a="hide">Xem bàn cờ</button></div></div>`; }
  function promoHTML(S,ME){ const w=ME===0; return `<div class="pp"><b>Phong cấp thành:</b><div>${[['Q','♛'],['R','♜'],['B','♝'],['N','♞']].map(([k,g])=>`<button data-p="${k}" class="${w?'w':'b'}">${g}</button>`).join('')}</div></div>`; }

  function toast(html,cls,ms){
    const slot=document.getElementById('chnote');
    if(slot&&window.matchMedia&&matchMedia('(min-width:861px)').matches){ slot.className='chnote '+(cls||''); slot.innerHTML=html; slot.style.animation='none'; void slot.offsetWidth; slot.style.animation=''; return; }
    let box=document.getElementById('chtoasts'); if(!box){ box=document.createElement('div'); box.id='chtoasts'; document.body.appendChild(box); }
    const d=document.createElement('div'); d.className='cht '+(cls||''); d.innerHTML=html; box.appendChild(d); while(box.children.length>3) box.firstChild.remove();
    setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),400); },ms||3000); }
  function notify(S,ME,s){ const m=(S.san.length-1)%2, nm=A.esc((S.seats[m]||{}).name||(m?'Đen':'Trắng')), col=m?'Đen':'Trắng';
    if(S.phase==='over') return;
    if(s.includes('+')){ toast(`<b>Chiếu tướng!</b><span>${nm} (${col}) đi <i>${A.esc(s)}</i> — Vua ${m?'Trắng':'Đen'} đang bị chiếu</span>`,'chk',4200); return; }
    toast(`<b>${nm}</b><span>${col} vừa đi <i>${A.esc(s)}</i></span>`,m?'b':'w',2600); }
  function notifyDraw(S){ if(S.drawOffer!==lastDraw){ lastDraw=S.drawOffer; if(S.drawOffer>=0&&S.phase==='play') toast(`<b>Đề nghị hòa</b><span>${A.esc((S.seats[S.drawOffer]||{}).name||'')} muốn hòa cờ</span>`,'dr',4000); } }
  function playSounds(S,ME){
    if(prevCount===null||S.san.length<prevCount){ prevCount=S.san.length; return; }
    if(S.san.length>prevCount){ const s=S.san[S.san.length-1]; prevCount=S.san.length; notify(S,ME,s);
      try{ if(S.phase==='over'){ if(S.winner<0) SND.draw(); else if(ME<0||S.winner===ME) SND.win(); else SND.lose(); }
        else if(s.includes('+')) SND.check(); else if(s.startsWith('O-O')) SND.castle(); else if(s.includes('x')) SND.cap(); else SND.move(); }catch(e){} } }

  function render(S,ME,api){
    A=api; lastS=S; ensure(); if(!root||!$('#chb')) return;
    { const ch=document.getElementById('tb-chat'); if(ch) ch.classList.toggle('show',api.mode()!=='local'); }
    if(S.phase==='play') hideOver=false;
    const flip=flipNow(S,ME), key=[S.v,ME,flip,sel,hideOver,promo?1:0,S.drawOffer,lite?1:0].join('|');
    if(key===lastKey){ tickView(S,ME,api); return; } lastKey=key;
    if(S.san.length===0&&prevCount!==0){ sel=-1; targets=[]; promo=null; prevCount=0; }
    if(sel>=0&&(S.phase!=='play'||S.turn!==ME)){ sel=-1; targets=[]; }
    playSounds(S,ME); notifyDraw(S);
    const bot=flip?1:0, top=1-bot;
    $('#chbot').innerHTML=cardHTML(S,bot,api); $('#chtop').innerHTML=cardHTML(S,top,api);
    $('#chbot').classList.toggle('on',S.phase==='play'&&S.turn===bot); $('#chtop').classList.toggle('on',S.phase==='play'&&S.turn===top);
    if(ok){ tAz=flip?Math.PI:0; syncPieces(S); drawHL(S,ME); kick(); }
    $('#chstat').innerHTML=statusHTML(S,ME,api); const mv=$('#chmoves'); mv.innerHTML=movesHTML(S); mv.scrollTop=mv.scrollHeight;
    $('#chbtns').innerHTML=btnsHTML(S,ME,api);
    const pr=$('#chpromo'); pr.hidden=!promo; if(promo) pr.innerHTML=promoHTML(S,ME);
    const ov=$('#chover'); ov.hidden=!(S.phase==='over'&&!hideOver); if(!ov.hidden) ov.innerHTML=overHTML(S,ME,api);
    bind(S,ME,api); tickView(S,ME,api); }

  function setLite(v){
    lite=v; try{ localStorage.setItem('c3-lite',v?'1':'0'); }catch(e){}
    if(!ok) return; R.shadowMap.enabled=!lite; keyL.castShadow=!lite;
    scene.traverse(o=>{ if(o.isMesh){ o.castShadow=!lite&&!sqMeshes.includes(o); if(o.material) o.material.needsUpdate=true; } });
    resize(); }
  function bind(S,ME,api){
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a;
      if(a==='draw') api.act({t:'offerDraw'}); else if(a==='acc') api.act({t:'acceptDraw'}); else if(a==='dec') api.act({t:'declineDraw'});
      else if(a==='res') api.modal('Đầu hàng?','Bạn chắc chắn muốn đầu hàng ván này?',[{t:'Đầu hàng',pri:1,f:()=>api.act({t:'resign'})},{t:'Chơi tiếp'}]);
      else if(a==='flip'){ flipMan=!flipNow(S,ME); refresh(); }
      else if(a==='lite'){ setLite(!lite); refresh(); }
      else if(a==='again') api.rematch(); else if(a==='menu') api.menu(); else if(a==='hide'){ hideOver=true; refresh(); } }); }

  /* chỉ dùng khi thử nghiệm: toạ độ màn hình của một ô */
  function proj(sq){ const v=new T.Vector3(sx(sq),.3,sz(sq)).project(cam), rc=canvas.getBoundingClientRect(); return [rc.left+(v.x+1)/2*rc.width, rc.top+(1-v.y)/2*rc.height]; }
  return { render, tickView, proj };
})();
