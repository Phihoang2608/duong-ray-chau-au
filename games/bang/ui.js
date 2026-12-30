/* ===================== BẮN! MIỀN VIỄN TÂY — GIAO DIỆN CHƠI ===================== */
const BGUI=(()=>{
  const A=BGART, K=id=>BG.kOf(id), TN=k=>BG.TYPE[k].name;
  let root=null, sel=null, mode=null, picks=[], tgtSeat=null, lastEv=null, kitPick=[], resKey='', resClosed='', menuOpen=false, shAnn=false;
  const E=s=>Table.API.esc(s);
  /* ---------- vẽ lại không nháy ---------- */
  /* core/bots.js tự chèn hình cung hoàng đạo (img.zin) trước tên máy: tên không đổi thì để yên hình đó, đừng gỡ ra rồi để nó chèn lại mỗi lần vẽ */
  const hinhMay=e=>!!e&&e.nodeName==='IMG'&&e.classList.contains('zin');
  function syncKids(a,b){ const A_=a.childNodes, B=b.childNodes; let i=0, du=0;
    for(;i<B.length;i++){ const n=B[i]; if(hinhMay(A_[i+du])&&!hinhMay(n)&&A_[i+du+1]&&A_[i+du+1].isEqualNode(n)) du++; const o=A_[i+du]; if(!o){ a.appendChild(n.cloneNode(true)); continue; } if(o.isEqualNode(n)) continue;
      if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName||o.nodeType!==1||o.namespaceURI!==n.namespaceURI||o.nodeName==='svg'){ a.replaceChild(n.cloneNode(true),o); continue; }
      const oa=o.attributes, na=n.attributes; for(let k=oa.length-1;k>=0;k--){ const at=oa[k]; if(!n.hasAttribute(at.name)) o.removeAttribute(at.name); }
      for(let k=0;k<na.length;k++){ const at=na[k]; if(o.getAttribute(at.name)!==at.value) o.setAttribute(at.name,at.value); }
      syncKids(o,n); }
    while(A_.length>B.length+du) a.removeChild(a.lastChild); }
  function morph(par,html){ const t=document.createElement('template'); t.innerHTML=html; syncKids(par,t.content); }
  /* ---------- âm thanh ---------- */
  const ok=()=>typeof SFX!=='undefined'&&SFX.ok&&SFX.ok();
  /* giọng thông báo riêng của Bang (assets/sfx/voice/bg-*.mp3): cảnh sát trưởng, lộ thổ phỉ/phản bội, bắn nhầm phó.
     Nạp dần, chưa tải xong thì bỏ qua (tiếng súng/chuông tổng hợp vẫn phát bình thường). */
  const BGVOICE=(()=>{ const buf={}, tried={}; let cur=null;
    const base=(function(){ var s=document.currentScript&&document.currentScript.src; return s?s.replace(/ui\.js.*$/,'../../assets/sfx/voice/'):'../../assets/sfx/voice/'; })();
    function load(n){ if(buf[n]||tried[n]||typeof SFX==='undefined'||!SFX.ctx) return; tried[n]=1;
      fetch(base+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
        .then(function(b){return new Promise(function(ok2,no){SFX.ctx.decodeAudioData(b,ok2,no);});})
        .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
    function loadAll(){ ['bg-sheriff','bg-outlaw','bg-renegade','bg-depmistake'].forEach(load); }
    document.addEventListener('pointerdown',function(){ if(SFX&&SFX.init)SFX.init(); setTimeout(loadAll,80); },{once:true});
    return function(n){ if(typeof SFX==='undefined'||!SFX.ok||!SFX.ok()) return; load(n); var d=buf[n]; if(!d) return;
      try{ if(cur)cur.stop(); }catch(_){}
      var c=SFX.ctx,s=c.createBufferSource(),g=c.createGain(); s.buffer=d; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); cur=s; }; })();
  const SND={ shot(){ if(!ok()) return; if(SFX.sig&&SFX.sig('gunshot',{vol:.85})) return; SFX.noise(.22,{vol:.55,freq:900,q:.6,type:'lowpass'}); SFX.noise(.08,{vol:.4,freq:3000,q:1}); SFX.tone(90,.25,{type:'sawtooth',vol:.12,slide:40}); },
    miss(){ if(!ok()) return; SFX.noise(.25,{vol:.18,freq:2400,q:3,sweep:600}); },
    hurt(){ if(!ok()) return; SFX.tone(220,.18,{type:'square',vol:.1,slide:110}); },
    heal(){ if(!ok()) return; SFX.tone(660,.12,{vol:.12}); SFX.tone(990,.18,{vol:.1,at:.1}); },
    boom(){ if(!ok()) return; SFX.noise(.9,{vol:.7,freq:300,q:.5,type:'lowpass'}); SFX.tone(60,.8,{type:'sawtooth',vol:.2,slide:30}); },
    card(){ if(!ok()) return; SFX.draw&&SFX.draw(); }, pop(){ ok()&&SFX.pop&&SFX.pop(); },
    turn(){ ok()&&SFX.turn&&SFX.turn(); }, die(){ if(!ok()) return; SFX.tone(392,.3,{type:'triangle',vol:.14}); SFX.tone(330,.3,{type:'triangle',vol:.14,at:.28}); SFX.tone(262,.6,{type:'triangle',vol:.14,at:.56}); } };
  /* ---------- hiệu ứng ---------- */
  const seatEl=i=>root&&(root.querySelector(`.seat[data-p="${i}"]`)||root.querySelector(`.bgme[data-p="${i}"]`));
  function rectOfSeat(i,ME){ const e=seatEl(i); return e?e.getBoundingClientRect():null; }
  /* viên đạn / mũi tên bay từ người bắn tới mục tiêu */
  const BULLET='<svg viewBox="0 0 60 16"><defs><linearGradient id="bgbl" x1="0" x2="1"><stop offset="0" stop-color="rgba(255,220,120,0)"/><stop offset="1" stop-color="rgba(255,200,80,.9)"/></linearGradient></defs><rect x="0" y="5" width="34" height="6" rx="3" fill="url(#bgbl)"/><path d="M32 3h14q10 0 13 5q-3 5-13 5H32z" fill="#e0a83a" stroke="#6a4310" stroke-width="1.5"/><rect x="30" y="3" width="6" height="10" rx="1.5" fill="#b07a20" stroke="#6a4310" stroke-width="1.2"/></svg>';
  const ARROW='<svg viewBox="0 0 60 16"><path d="M2 8h46" stroke="#7a4a22" stroke-width="3"/><path d="M60 8l-14-6v12z" fill="#8a929c" stroke="#3a3f45" stroke-width="1"/><path d="M2 8l-2-6h9l4 6-4 6H0z" fill="#c0261a"/></svg>';
  function floatAt(i,ME,txt,cls,dy){ const r=rectOfSeat(i,ME); if(!r) return; const b=document.createElement('div'); b.className='bgfx '+(cls||''); b.textContent=txt; document.body.appendChild(b);
    b.style.left=(r.left+r.width/2)+'px'; b.style.top=(r.top+r.height/2+(dy||0))+'px';
    b.animate([{opacity:0,transform:'translate(-50%,-40%)'},{opacity:1,transform:'translate(-50%,-50%)',offset:.15},{opacity:1,transform:'translate(-50%,-70%)',offset:.7},{opacity:0,transform:'translate(-50%,-95%)'}],{duration:1300,easing:'ease-out',fill:'both'}).onfinish=()=>b.remove(); }
  /* Bảng thông báo nằm gọn trong khoảng trống giữa bàn (chỗ chồng bài), không đè lên ô người chơi. Nhiều tin một lúc thì hiện lần lượt, không chồng lên nhau. */
  let banDang=null, banHang=[], banLuc=0;
  function banner(t,m,ms){ banHang.push([t,m,ms||1700]); if(banHang.length>3) banHang.shift(); banTiep(); }
  function banTiep(){ if(!banHang.length) return; const doi=banDang&&banDang.isConnected?1300-(Date.now()-banLuc):0; if(doi>0){ clearTimeout(banTiep.t); banTiep.t=setTimeout(banTiep,doi); return; }
    if(banDang) banDang.remove(); const [t,m,ms]=banHang.shift(), b=document.createElement('div'); b.className='bgban'; b.innerHTML=`<div class="t">${t}</div>${m?`<div class="m">${m}</div>`:''}`; document.body.appendChild(b); banDang=b; banLuc=Date.now(); datBan(b);
    setTimeout(()=>b.classList.add('out'),ms); setTimeout(()=>{ b.remove(); if(banDang===b) banDang=null; },ms+500); if(banHang.length) banTiep(); }
  function datBan(b){ const c=root&&root.querySelector('.bgctr'); if(!c) return; const r=c.getBoundingClientRect(); if(r.width<60||r.height<40) return;
    b.classList.add('giua'); b.style.left=(r.left+r.width/2)+'px'; b.style.top=(r.top+r.height/2)+'px'; b.style.maxWidth=Math.min(r.width-4,460)+'px';
    const T=b.querySelector('.t'), M=b.querySelector('.m'), qua=()=>b.offsetHeight>r.height-2||b.scrollWidth>b.clientWidth+1; let co=parseFloat(getComputedStyle(T).fontSize); if(r.width<200) b.style.padding='5px 6px';
    while(co>12&&qua()){ co--; T.style.fontSize=co+'px'; if(M) M.style.fontSize=Math.max(11,co*.72)+'px'; } if(M&&qua()) M.remove(); }
  /* ================= HIỆU ỨNG ================= */
  const LITE=(innerWidth<900||innerHeight<520||(navigator.hardwareConcurrency||8)<=4||matchMedia('(pointer:coarse)').matches);
  if(LITE) document.documentElement.classList.add('bglite');
  const LAYER=()=>{ let l=document.getElementById('bgfxl'); if(!l){ l=document.createElement('div'); l.id='bgfxl'; document.body.appendChild(l); } return l; };
  const mk=(cls,html,x,y)=>{ const e=document.createElement('div'); e.className=cls; if(html) e.innerHTML=html; if(x!=null){ e.style.left=x+'px'; e.style.top=y+'px'; } LAYER().appendChild(e); return e; };
  const ctr=r=>r?{x:r.left+r.width/2,y:r.top+r.height/2}:null;
  /* hẹn giờ có sổ: người chơi chạm để bỏ qua thì huỷ được hết */
  const HEN=new Set(), later=(ms,f)=>{ const t=setTimeout(()=>{ HEN.delete(t); f(); },ms||0); HEN.add(t); return t; };
  /* GIẢM HIỆU ỨNG (Phi yêu cầu 28/12/2026: chơi bị giật). Mỗi cảnh chỉ còn vài phần tử, chỉ chuyển động bằng transform và opacity.
     Đã bỏ: khói, tia lửa, rung bàn, chớp màn hình, vệt đạn, lỗ đạn, chữ BẮN!. */
  function fireball(p){ if(!p) return; const sw=mk('bgshock',null,p.x,p.y); sw.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(3)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>sw.remove();
    for(let k=0;k<2;k++){ const e=mk('bgfire',null,p.x+(k?22:-14),p.y+(k?-14:10)), s1=k?1.5:2.1; e.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(-50%,-50%) scale(${s1})`,opacity:.95,offset:.4},{transform:`translate(-50%,-65%) scale(${s1*1.15})`,opacity:0}],{duration:760,delay:k*70,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove(); } }
  function chuNo(p,txt){ if(!p) return; p={x:Math.max(80,Math.min(innerWidth-80,p.x)),y:Math.max(40,p.y-52)};
    const e=mk('bgbangt',txt,p.x,p.y); e.style.fontSize='56px';
    e.animate([{transform:'translate(-50%,-50%) rotate(-6deg)',opacity:0},{transform:'translate(-50%,-50%) rotate(-6deg)',opacity:1,offset:.08},{transform:'translate(-50%,-80%) rotate(-6deg)',opacity:1,offset:.75},{transform:'translate(-50%,-110%) rotate(-6deg)',opacity:0}],{duration:1300,easing:'ease-out'}).onfinish=()=>e.remove(); }
  /* khẩu súng hiện ở người bắn, nòng quay về phía mục tiêu, giật lùi rồi biến mất */
  function sung(a,ang,ms){ const trai=Math.abs(ang)>90, x=Math.cos(ang*Math.PI/180), y=Math.sin(ang*Math.PI/180), e=mk('bgsung',BGI.ic('gun'),a.x+x*14,a.y+y*14), q=trai?`rotate(${ang-180}deg)`:`rotate(${ang}deg) scaleX(-1)`, o=d=>`translate(calc(-50% + ${(-x*d).toFixed(1)}px),calc(-50% + ${(-y*d).toFixed(1)}px)) ${q}`;
    e.animate([{transform:o(0),opacity:0},{transform:o(0),opacity:1,offset:.1},{transform:o(10),opacity:1,offset:.2},{transform:o(0),opacity:1,offset:.45},{transform:o(0),opacity:1,offset:.8},{transform:o(0),opacity:0}],{duration:ms||760,easing:'ease-out'}).onfinish=()=>e.remove(); }
  function chamDich(b,small){ const t=mk('bgimpact',null,b.x,b.y), s1=small?.7:1; t.animate([{transform:`translate(-50%,-50%) scale(${.25*s1})`,opacity:1},{transform:`translate(-50%,-50%) scale(${s1})`,opacity:0}],{duration:280,easing:'ease-out'}).onfinish=()=>t.remove(); }
  /* bắn: súng giật, viên đạn bay tới mục tiêu, một chớp nhỏ chỗ trúng. Không có chữ */
  function shoot(from,to,{delay=0,small=false,kind='bullet',coSung=true,tieng=true}={}){ later(delay,()=>{ const a=ctr(rectOfSeat(from)), b=ctr(rectOfSeat(to)); if(!a||!b) return; const r=Math.atan2(b.y-a.y,b.x-a.x), ang=r*180/Math.PI;
      if(kind==='bullet'){ if(coSung) sung(a,ang); if(tieng) BGS.gun(0,small?.6:1); }
      const x0=a.x+Math.cos(r)*34, y0=a.y+Math.sin(r)*34, dx=b.x-x0, dy=b.y-y0, el=mk('bgshot2 '+(kind==='arrow'?'arw':''),kind==='arrow'?ARROW:BULLET,x0,y0);
      el.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg)`},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${ang}deg)`}],{duration:Math.max(260,Math.min(520,Math.hypot(dx,dy)*.9)),easing:'cubic-bezier(.35,.1,.7,1)',fill:'both'}).onfinish=()=>{ el.remove(); if(kind==='bullet') chamDich(b,small); }; }); }
  /* ném lá bài */
  const discEl=()=>root&&root.querySelector('.bgctr .pile.dis .bgc');
  const deckEl=()=>root&&root.querySelector('.bgctr .pile.dk .bgc');
  function srcRect(seat,ME,id,PREV){ if(seat===ME&&PREV&&PREV.hand[id]) return PREV.hand[id]; if(seat===ME){ const h=root.querySelector('.bghand'); return h?h.getBoundingClientRect():null; } return rectOfSeat(seat); }
  function throwCard(html,from,toEl,{delay=0,spin=0,scale=1,onLand,hideDest=true}={}){ const to=toEl&&toEl.getBoundingClientRect?toEl.getBoundingClientRect():toEl; if(!from||!to) return;
    if(hideDest&&toEl&&toEl.style) toEl.style.visibility='hidden';
    const w=Math.max(46,Math.min(110,to.width||70)), el=mk('bgthrow',html,null,null); el.style.setProperty('--cw',w+'px');
    const fx=from.left+from.width/2, fy=from.top+from.height/2, tx=to.left+to.width/2, ty=to.top+to.height/2; el.style.left=fx+'px'; el.style.top=fy+'px'; el.style.opacity='0'; /* đang chờ tới lượt bay thì chưa hiện, không nằm đè lên ô người chơi */
    const mx=(tx-fx)/2, my=(ty-fy)/2-Math.min(140,Math.abs(tx-fx)*.25+50), rot=spin||((Math.random()<.5?-1:1)*(200+Math.random()*160));
    /* lúc rời hoặc chạm một ô người chơi thì lá bài thu nhỏ, để vẫn đọc được tên, máu và nhãn trong ô */
    const oGhe=(x,y)=>[...root.querySelectorAll('.seat')].some(s=>{ const r=s.getBoundingClientRect(); return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom; }), co=(x,y)=>oGhe(x,y)?.4:1;
    const an=el.animate([{transform:`translate(-50%,-50%) rotate(0deg) scale(${co(fx,fy)})`,opacity:.3},{transform:`translate(calc(-50% + ${mx}px),calc(-50% + ${my}px)) rotate(${rot*.55}deg) scale(1)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${tx-fx}px),calc(-50% + ${ty-fy}px)) rotate(${rot}deg) scale(${co(tx,ty)})`,opacity:1}],{duration:560,delay,easing:'cubic-bezier(.3,.05,.4,1)',fill:'forwards'});
    later(delay,()=>BGS.swish());
    an.onfinish=()=>{ el.remove(); if(toEl&&toEl.style) toEl.style.visibility=''; BGS.slap(); onLand&&onLand(); }; }
  function dealTo(seat,ME,n,delay){ const d=deckEl(); if(!d) return; const r=d.getBoundingClientRect(); const to=seat===ME?(root.querySelector('.bghand')||null):seatEl(seat); if(!to) return; const tr=to.getBoundingClientRect();
    for(let k=0;k<Math.min(n,4);k++) throwCard(A.back(''),r,{left:tr.left+tr.width/2-30+k*14,top:tr.top+tr.height/2-40,width:60,height:85},{delay:(delay||0)+k*120,spin:(Math.random()-.5)*60,scale:.8,hideDest:false}); }
  function hearts(i,n){ const p=ctr(rectOfSeat(i)); if(!p) return; for(let k=0;k<(n||2);k++){ const e=mk('bgplus','+',p.x+(k?18:-14),p.y+20); e.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:'translate(-50%,-80%) scale(1.2)',opacity:1,offset:.25},{transform:'translate(-50%,-190%) scale(.9)',opacity:0}],{duration:1100,delay:k*120,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove(); } }
  /* ---------- THUỐC NỔ: rút thử → (chuyền sang người kế | nổ, mất 3 máu, lá bay vào chồng bỏ) ---------- */
  const DYN={xem:900, bay:560, no:700};
  /* lá thuốc nổ và lá vừa rút thử hiện cạnh nhau ở người đang giữ, kèm kết quả */
  function dynXem(i,id,fl,no){ const p=ctr(rectOfSeat(i)); if(!p) return; BGS.fuse(); anDyn(id); const c=mk('bgdynshow'+(no?' no':''),`<div class="hl">${A.card(id,'')}${fl?A.card(fl.pick,''):''}</div><b>${no?'Rút thử: NỔ!':'Rút thử: không nổ'}</b>`,Math.max(92,Math.min(innerWidth-92,p.x)),Math.max(90,Math.min(innerHeight-90,p.y)));
    c.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.18},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:DYN.xem,easing:'ease-out'}).onfinish=()=>c.remove(); }
  /* lá đang bay thì ô cũ không còn hiện lá đó nữa (lần vẽ sau tự hiện lại đúng chỗ) */
  function anDyn(id){ if(!root) return; root.querySelectorAll(`.seat [data-zc="${id}"],.slots [data-zc="${id}"]`).forEach(e=>{ e.style.visibility='hidden'; const g=e.closest('.seat'); if(g){ g.classList.remove('dynd'); const t=g.querySelector('.st.dy'); if(t) t.style.visibility='hidden'; } }); }
  function explode(i){ const p=ctr(rectOfSeat(i)); if(!p) return; fireball(p); chuNo(p,'BÙM!'); }
  function jailDrop(i){ BGS.clang(.1); }
  function dodge(i){ const el=seatEl(i); if(!el) return; const r=el.getBoundingClientRect(), p=ctr(r);
    const sh=mk('bgguard',null,p.x,p.y); sh.style.width=r.width+24+'px'; sh.style.height=r.height+24+'px';
    sh.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.6},{opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>sh.remove();
    const t=mk('bgdodget','NÉ!',p.x,r.bottom-24); t.animate([{opacity:0,transform:'translate(-50%,-50%)'},{opacity:1,offset:.15},{opacity:1,transform:'translate(-50%,-90%)',offset:.75},{opacity:0,transform:'translate(-50%,-120%)'}],{duration:1200,easing:'ease-out'}).onfinish=()=>t.remove(); }
  function killBanner(S,e,ME){ BGS.bell(); if(e.role==='out') BGS.outlaw(.6); else BGS.gun(.1,.7);
    /* lộ vai khi chết: tiếng báo thổ phỉ / phản bội; bắn nhầm phó (đồng đội) thì tiếng buồn hơn */
    try{ const kr=(e.src!=null&&e.src!==e.seat&&S.P[e.src])?S.P[e.src].role:null;
      if(e.role==='out') setTimeout(function(){BGVOICE('bg-outlaw');},560);
      else if(e.role==='ren') setTimeout(function(){BGVOICE('bg-renegade');},560);
      else if(e.role==='dep'&&(kr==='sher'||kr==='dep')) setTimeout(function(){BGVOICE('bg-depmistake');},560);
    }catch(_){}
    const el=seatEl(e.seat); if(el) el.animate([{transform:'rotate(0)'},{transform:'rotate(-6deg) translateY(6px)'},{transform:'rotate(-4deg) translateY(4px)'}],{duration:700,easing:'ease-out'});
    const v=S.P[e.seat], k=e.src!=null&&e.src!==e.seat?e.src:null, nm=i=>i===ME?'Bạn':E(S.seats[i].name);
    const how=k!=null?`<b>${nm(k)}</b> đã hạ gục <b>${nm(e.seat)}</b>!`:`<b>${nm(e.seat)}</b> đã gục ngã!`;
    const old=document.getElementById('bgkill'); if(old) old.remove();
    const b=document.createElement('div'); b.id='bgkill';
    b.innerHTML=`<div class="kb"><div class="kt">${BGI.ic('skull')} HẠ GỤC ${BGI.ic('skull')}</div>
      <div class="kp">${k!=null?`<div class="who">${A.portrait(S.P[k].ch)}<b>${nm(k)}</b><small>${BG.CH[S.P[k].ch].n}</small></div><div class="gun">${BGI.ic('gun')}</div>`:''}
      <div class="who dead">${A.portrait(v.ch)}<b>${nm(e.seat)}</b><small>${BG.CH[v.ch].n}</small></div></div>
      <div class="km">${how}</div><div class="kr">${A.role(e.role)}<span>Lộ vai: <b>${BG_ROLE[e.role].n}</b></span></div>
      ${e.role==='out'&&k!=null?`<div class="kx">${nm(k)} được thưởng 3 lá</div>`:''}${e.role==='dep'&&k!=null&&S.P[k].role==='sher'?'<div class="kx">Cảnh sát trưởng bắn nhầm Phó, bị phạt bỏ hết bài!</div>':''}</div>`;
    document.body.appendChild(b); b.addEventListener('click',()=>b.remove());
    /* An toàn: bảng này phủ kín màn hình nên phải chắc chắn nó biến mất.
       Chạm bất cứ đâu là tắt, và dù hẹn giờ có bị trình duyệt hoãn (tắt màn hình,
       chuyển app) thì vòng kiểm tra dưới cũng dọn nó đi. */
    const bye=()=>{ b.remove(); document.removeEventListener('pointerdown',bye,true); };
    setTimeout(()=>document.addEventListener('pointerdown',bye,true),250);
    b.__hetHan=Date.now()+(S.phase==='over'?6000:5000);
    setTimeout(()=>{ b.classList.add('out'); setTimeout(bye,500); },S.phase==='over'?4200:3600); }
  /* dọn các lớp phủ quá hạn, phòng khi hẹn giờ bị trình duyệt tạm dừng */
  setInterval(()=>{ const k=document.getElementById('bgkill');
    if(k&&k.__hetHan&&Date.now()>k.__hetHan) k.remove();
    const t=document.getElementById('bgtip');
    if(t&&t.__hetHan&&Date.now()>t.__hetHan) t.remove(); },1000);
  /* BUSY: hiệu ứng còn chạy tới lúc nào. Máy (bot) chờ hết hiệu ứng mới đi tiếp (index.html botBusy), nếu không các cảnh dồn lên nhau và chạy trễ dần so với bàn */
  let BUSY=0;
  const so=e=>e.q!=null?e.q:e.n, ban=()=>!!GIU||BUSY>Date.now();
  /* chạy hiệu ứng của các sự kiện mới, tới sự kiện số `den` (không đưa thì chạy hết). Trả về tổng thời gian (ms) */
  function playEvents(S,ME,PREV,den){ const evs=(S.evs||[]).filter(e=>so(e)>lastEv&&(den==null||so(e)<=den)); lastEv=den==null?S.evN||0:den; if(document.hidden){ BUSY=0; return 0; } const N=i=>E(S.seats[i].name); let d=Math.min(1200,Math.max(0,BUSY-Date.now())), fl=null;
    const isB=k=>!BG.TYPE[k].blue, toDisc=(seat,id)=>{ throwCard(A.card(id,''),srcRect(seat,ME,id,PREV),discEl(),{delay:d,hideDest:den==null}); d+=220; };
    evs.forEach(e=>{ const k=e.k;
      if(e.id!=null&&['bang','beer','stage','wells','saloon','gatling','indians','duel','store','panic','cat','rag','brawl'].includes(k)&&!(k==='beer'&&e.save)) toDisc(e.seat,e.id);
      if(k==='equip'||k==='jail'){ const tgt=k==='jail'?e.tg:e.seat; const dest=tgt===ME?root.querySelector(`.slots [data-cid="${e.id}"]`)||root.querySelector('.bgme'):(root.querySelector(`.seat[data-p="${tgt}"] [data-zc="${e.id}"] .ec`)||seatEl(tgt));
        throwCard(A.card(e.id,''),srcRect(e.seat,ME,e.id,PREV),dest,{delay:d,onLand:()=>{ const kk=K(e.id); if(kk==='mustang') BGS.horse(); else if(BG.TYPE[kk].gun) BGS.cock(); else if(kk==='barrel') BGS.clang(); else if(kk==='dyn') BGS.fuse(); else BGS.spurs(); if(k==='jail') jailDrop(e.tg); }}); d+=260; }
      if(k==='giveb'||k==='miss'){ (e.ids||[e.id]).forEach(id=>{ if(id!=null) toDisc(e.seat,id); }); }
      if(k==='discard'){ (e.ids||[]).forEach(id=>toDisc(e.seat,id)); }
      if(k==='bang'){ const dl=d+250; if(S.P[e.seat].role==='sher') later(d,()=>BGS.sheriff()); else if(S.P[e.tg].role==='sher') later(d,()=>BGS.yeehaw()); later(dl-120,()=>BGS.cock()); shoot(e.seat,e.tg,{delay:dl}); d=dl+500; }
      else if(k==='gatling'){ banner(BGI.ic('gun','bn')+' Súng máy!',N(e.seat)+' xả đạn vào tất cả'); later(d,()=>{ BGS.gatling(); const a=ctr(rectOfSeat(e.seat)), g=ctr(root.querySelector('.bgctr')&&root.querySelector('.bgctr').getBoundingClientRect()); if(a&&g) sung(a,Math.atan2(g.y-a.y,g.x-a.x)*180/Math.PI,1100); }); S.seats.forEach((_,j)=>{ if(j!==e.seat&&!S.P[j].dead) shoot(e.seat,j,{delay:d+200+j*90,small:true,coSung:false,tieng:false}); }); d+=900; }
      else if(k==='indians'){ banner('Bộ lạc tấn công!','Mỗi người bỏ 1 BẮN! hoặc mất 1 máu'); later(d,()=>BGS.arrows()); S.seats.forEach((_,j)=>{ if(j!==e.seat&&!S.P[j].dead) shoot(e.seat,j,{delay:d+150+j*100,kind:'arrow',small:true}); }); d+=800; }
      else if(k==='duel'){ banner(BGI.ic('gun','bn')+' Đấu súng!',N(e.seat)+' thách '+N(e.tg)); later(d,()=>{ BGS.spurs(); BGS.whistle&&BGS.whistle(); }); d+=600; }
      else if(k==='giveb'&&S.pend&&S.pend.k==='duel'){ shoot(e.seat,e.seat===S.pend.a?S.pend.b:S.pend.a,{delay:d+200,small:true}); d+=500; }
      else if(k==='giveb'&&S.pend&&S.pend.k==='ind'){ later(d,()=>BGS.gun(0,.5)); }
      else if(k==='miss'){ later(d,()=>{ BGS.whoosh(); BGS.ricochet(.15); dodge(e.seat); }); }
      else if(k==='barrel'){ later(d+300,()=>{ BGS.clang(); BGS.ricochet(.05); dodge(e.seat); }); }
      else if(k==='beer'||k==='sid'){ later(d+200,()=>{ BGS.gulp(); hearts(e.seat,2); }); }
      else if(k==='saloon'){ later(d+200,()=>{ BGS.piano(); S.seats.forEach((_,i)=>{ if(!S.P[i].dead){ hearts(i,1); } }); }); banner(BGI.ic('heal','bn')+' Quán rượu!','Mọi người hồi 1 máu',1500); }
      else if(k==='boom'){ const f=fl; fl=null; later(d,()=>dynXem(e.seat,e.id,f,true)); d+=DYN.xem;
        later(d,()=>{ BGS.boom(); explode(e.seat); banner(BGI.ic('dyn','bn')+' Thuốc nổ phát nổ!',N(e.seat)+' mất 3 máu, bỏ lá Thuốc nổ',1800); }); later(d+300,()=>floatAt(e.seat,ME,'−3 máu','hurt',14)); d+=DYN.no;
        later(d,()=>throwCard(A.card(e.id,''),rectOfSeat(e.seat),discEl(),{hideDest:den==null})); d+=DYN.bay+80; }
      else if(k==='dynpass'){ const f=fl; fl=null; later(d,()=>dynXem(e.from,e.id,f,false)); d+=DYN.xem;
        later(d,()=>throwCard(A.card(e.id,''),rectOfSeat(e.from),seatEl(e.to),{hideDest:false,spin:360})); d+=DYN.bay; later(d,()=>floatAt(e.to,ME,'Nhận Thuốc nổ','hurt',-10)); d+=140; }
      else if(k==='die'){ later(d+250,()=>killBanner(S,e,ME)); }
      else if(k==='die_old'){ later(d+300,()=>{ BGS.bell(); if(e.role==='out') BGS.outlaw(.6); const el=seatEl(e.seat); if(el) el.animate([{transform:'rotate(0)'},{transform:'rotate(-6deg) translateY(6px)'},{transform:'rotate(-4deg) translateY(4px)'}],{duration:700,easing:'ease-out'}); banner(BGI.ic('skull','bn')+' '+N(e.seat)+' gục ngã',(e.seat===ME?'Bạn':'Vai')+': '+BG_ROLE[e.role].n,2400); }); }
      else if(k==='jailed'){ later(d,()=>{ BGS.clang(); floatAt(e.seat,ME,'Mất lượt','hurt'); }); }
      else if(k==='vult'){ const from=rectOfSeat(e.from), to=e.seat===ME?root.querySelector('.bghand'):seatEl(e.seat); later(d+900,()=>{ for(let q=0;q<Math.min(e.n,2);q++) throwCard(A.back(''),from,to,{delay:q*110,hideDest:false,spin:120}); banner('Lão Kền Kền nhặt bài!',N(e.seat)+(e.n?' lấy hết '+e.n+' lá của '+N(e.from):': '+N(e.from)+' không còn lá nào'),2200); }); d+=1400; }
      else if(k==='flip'){ if(e.why==='Thuốc nổ') fl=e; later(d,()=>BGS.slap()); }
      else if(k==='turn'){ later(d,()=>BGS.spurs()); if(e.seat===ME&&S.phase==='play'){ later(d,()=>banner(BGI.ic('star','bn')+' Lượt của bạn!','',1100)); } const el=seatEl(e.seat); if(el&&e.seat!==ME) el.animate([{boxShadow:'0 0 0 0 rgba(255,215,90,.9)'},{boxShadow:'0 0 0 16px rgba(255,215,90,0)'}],{duration:900}); }
      else if(k==='pedro'||k==='jesse'){ dealTo(e.seat,ME,1,d); }
      else if(k==='event'){ const E0=(e.kind==='hn'?BG.EVH:BG.EVF)[e.key]; if(E0){ banner((e.kind==='hn'?'📜 ':'🎴 ')+E0.n,E0.d,3200); later(d,()=>BGS.whistle&&BGS.whistle()); d+=400; } }
      else if(k==='brawl'){ banner('🥊 Ẩu Đả!',N(e.seat)+' gây loạn — mọi người bỏ 1 lá'); later(d,()=>BGS.gun&&BGS.gun(0,.4)); d+=300; }
      else if(k==='panic'||k==='rag'){ const f=rectOfSeat(e.tg), to=e.seat===ME?root.querySelector('.bghand'):seatEl(e.seat); later(d+300,()=>throwCard(e.hand?A.back(''):A.card(e.got,''),f,to,{hideDest:false,spin:180})); later(d+250,()=>BGS.outlaw()); d+=500; }
      else if(k==='cat'){ later(d+300,()=>throwCard(e.hand?A.back(''):A.card(e.got,''),rectOfSeat(e.tg),discEl(),{hideDest:false})); d+=500; }
      else if(k==='pick'){ BGS.deal(0,1); }
      else if(k==='over'){ try{ if(BG.winners(S).includes(ME)){ later(d+400,()=>BGS.fanfare()); later(d,()=>FX.confetti(innerWidth/2,innerHeight*.4,60)); } else later(d+400,()=>BGS.lose()); }catch(_){} } });
    if(evs.length) BUSY=Date.now()+Math.min(d+150,9000); return evs.length?d:0; }
  /* GIỮ BÀN CŨ KHI THUỐC NỔ ĐANG DIỄN RA. Luật xử lý xong ngay trong một nước (rút thử, chuyền, nổ, trừ máu, bỏ lá), nên nếu vẽ bàn mới trước
     thì người chơi thấy máu đã trừ rồi lá mới bay tới, trông như nổ xong còn chuyền tiếp. Vì vậy: chiếu xong cảnh thuốc nổ trên bàn cũ, rồi mới vẽ bàn mới.
     Trong lúc giữ, mọi lần vẽ khác chỉ ghi lại trạng thái mới nhất. Chạm màn hình là bỏ qua cảnh. */
  let GIU=null;
  function giuDyn(S,ME,api,den){ const PREV={hand:{}}; root.querySelectorAll('.bghand [data-cid]').forEach(c=>{ PREV.hand[c.dataset.cid]=c.getBoundingClientRect(); });
    GIU={a:[S,ME,api],het:Date.now()+15000,t:0}; let ms=0; try{ ms=playEvents(S,ME,PREV,den); }catch(e){ console.error(e); } 
    /* máy chậm thì lá còn đang bay: chờ bay xong hẳn rồi mới vẽ bàn mới (chờ thêm tối đa 1,5 giây) */
    const cho=n=>{ if(!GIU) return; n&&LAYER().querySelector('.bgthrow,.bgdynshow')?GIU.t=setTimeout(cho,60,n-1):thaGiu(); }; if(GIU) GIU.t=setTimeout(cho,ms,25); }
  function thaGiu(boQua){ if(!GIU) return; const a=GIU.a; clearTimeout(GIU.t); GIU=null; if(boQua===true){ HEN.forEach(clearTimeout); HEN.clear(); LAYER().textContent=''; BUSY=0; } render(...a); }
  /* ---------- tiện ích luật cho giao diện ---------- */
  const TGT_K=['panic','cat','duel','jail','tequila','rag','punch','longshot'];
  function needsTarget(P,id){ const k=K(id); return k==='bang'||(P.ch==='cala'&&k==='missed')||TGT_K.includes(k); }
  function targetsFor(S,ME,id){ const P=S.P[ME]; return BG.others(S,ME).filter(j=>{ const T=S.P[j], k=K(id);
    if(k==='panic'||k==='cat'||k==='rag') return BG.canPlay(S,ME,id,j,'h')||T.eq.some(c=>BG.canPlay(S,ME,id,j,c));
    return BG.canPlay(S,ME,id,j,null); }); }
  function whyNot(S,ME,id){ const P=S.P[ME], k=K(id);
    if(k==='missed'&&P.ch!=='cala') return 'Trượt rồi! chỉ dùng khi bạn bị bắn.';
    if(S.evH==='sermon'||S.evF==='peace') if(BG.isShot(P,id)) return 'Sự kiện đang diễn ra: lượt này không ai được bắn BẮN!.';
    if(k==='punch') return P.bangs>=BG.bangCap(S,ME)?'Bạn đã bắn đủ số lần cho phép trong lượt này.':'Cú Đấm chỉ đánh được người ở khoảng cách 1.';
    if(k==='dodge') return 'Né Nhanh dùng khi bị bắn (như Trượt rồi!, rồi rút thêm 1 lá).';
    if(k==='tequila') return 'Chọn 1 người khác đang bị thương.';
    if(k==='whisky') return 'Máu bạn đang đầy.';
    if(k==='brawl') return 'Không ai khác còn bài trên tay.';
    if(k==='rag') return 'Không ai có bài để lấy.';
    if(BG.isShot(P,id)){ if(P.bangs>=BG.bangCap(S,ME)) return BG.bangCap(S,ME)>1?'Bạn đã bắn đủ '+BG.bangCap(S,ME)+' BẮN! trong lượt này.':'Mỗi lượt chỉ được bắn 1 BẮN! (trừ khi có Súng liên thanh).'; return 'Không có ai trong tầm súng ('+BG.range(S,ME)+'). Hãy trang bị súng tầm xa hơn.'; }
    if(k==='beer') return alive(S)<=2?'Khi chỉ còn 2 người, Bia không có tác dụng.':'Máu bạn đang đầy.';
    if(k==='panic') return 'Không ai ở khoảng cách 1 có bài để lấy (Đe dọa chỉ dùng ở khoảng cách 1).';
    if(k==='jail') return 'Không thể bỏ tù Cảnh sát trưởng hoặc người đã ở tù.';
    if(BG.TYPE[k].blue) return 'Bạn đã có lá '+TN(k)+' trước mặt.';
    return 'Không đánh được lá này lúc này.'; }
  const alive=S=>S.P.filter(p=>!p.dead).length;
  function playableIds(S,ME){ if(!(S.phase==='play'&&S.step==='play'&&S.turn===ME)) return []; const P=S.P[ME];
    return P.hand.filter(id=>needsTarget(P,id)?targetsFor(S,ME,id).length>0:BG.canPlay(S,ME,id,null,null)); }
  /* ---------- các khối giao diện ---------- */
  function eqChip(id,attr){ const k=K(id), bad=k==='jail'||k==='dyn', g=BG.TYPE[k].gun; return `<span class="eqc ${bad?'bad':''}" data-zc="${id}" ${attr||''} title="${TN(k)}: ${BG.TYPE[k].sh}">${A.icon(k,'')}${TN(k)}${g?' ('+g+')':''}</span>`; }
  function clock(S,api){ const left=Math.max(0,60-Math.floor((api.now()-S.turnAt)/1000)); return `<span class="tmr ${left<=10?'low':''}">${BGI.ic('clock')}<b class="tms">${left}</b><i>s</i></span>`; }
  const eqHas=(P,k)=>BG.eqK(P,k)!=null;
  function eqMini(id){ const k=K(id), bad=k==='jail'||k==='dyn', g=BG.TYPE[k].gun; return `<span class="eqm ${bad?'bad':''} ${BG.TYPE[k].blue?'':'br'}" data-zc="${id}" title="${TN(k)}: ${BG.TYPE[k].sh}"><span class="ec">${A.icon(k,'')}${g?`<b class="tamn">${g}</b>`:''}</span><i>${TN(k)}</i></span>`; }
  /* vị trí ghế quanh bàn */
  const WIDE=()=>innerWidth>=1100&&innerHeight>=600&&innerWidth/innerHeight>=1.45;
  /* ------- lưới ghế: không còn định vị tuyệt đối, mỗi ô một kích thước cố định ------- */
  const COLS={1:1,2:2,3:3,4:2,5:3,6:3,7:4,8:4,9:3,10:4,11:4};
  function statusChips(S,i){ const P=S.P[i], a=[];
    if(P.role==='sher') a.push('<em class="st sh" title="Cảnh sát trưởng"><b>★</b><span>CS trưởng</span></em>');
    if(eqHas(P,'jail')) a.push('<em class="st jl" title="Đang bị nhốt trong Nhà tù"><b>⛓</b><span>Bị nhốt</span></em>');
    if(eqHas(P,'dyn')) a.push('<em class="st dy" title="Đang giữ Thuốc nổ"><b>✸</b><span>Thuốc nổ</span></em>');
    if(P.dead) a.push('<em class="st dd" title="Đã gục ngã"><b>✝</b><span>Đã gục</span></em>');
    return a.length?`<div class="sst">${a.join('')}</div>`:''; }
  function seatHtml(S,i,ME,api,acts,tg){ const p=S.seats[i], P=S.P[i], C=BG.CH[P.ch];
    const live=ME>=0&&!S.P[ME].dead&&!P.dead, d=live?BG.dist(S,ME,i):null, r=ME>=0?BG.range(S,ME):1, inR=d!=null&&d<=r;
    const tgOn=tg&&tg.includes(i);
    const cls=['seat']; if(P.role==='sher') cls.push('sher'); if(eqHas(P,'jail')) cls.push('jailed'); if(eqHas(P,'dyn')) cls.push('dynd');
    if(S.turn===i&&S.phase==='play') cls.push('turn'); if(acts.includes(i)&&S.turn!==i) cls.push('act');
    if(P.dead) cls.push('dead'); if(tg) cls.push(tgOn?'tgt':'notgt');
    return `<div class="${cls.join(' ')}" data-p="${i}" data-seat="${i}" ${tgOn?`data-tg="${i}"`:''} title="Chạm để xem kỹ năng và trang bị">
      <div class="sx"><span class="pt" data-ch="${P.ch}">${A.portrait(P.ch)}</span>
        <div class="sn"><b>${Table.API.chip(i,'s')}${E(p.name)}</b>${tgOn?'<span class="aim">'+BGI.ic('tap')+' Chọn</span>':`<small>${C.n}</small>`}</div>
        ${P.shown?`<span class="rb" title="${BG_ROLE[P.role].n}">${A.role(P.role)}</span>`:''}</div>
      <div class="sm">${A.bullets(P.life,P.max)}
        <span class="ch hc" title="Số lá trên tay">${BGI.ic('hand')}${P.hand.length}</span>
        <span class="cr"><span class="ch rg" title="Tầm bắn của ${E(p.name)}">${BGI.ic('range')}${BG.range(S,i)}</span>
        ${d==null?'':`<span class="ch dc ${inR?'in':''}" title="${inR?'Trong tầm bắn của bạn':'Ngoài tầm bắn của bạn'}">${inR?BGI.ic('ok'):BGI.ic('no')}${d}</span>`}${statusChips(S,i)}</span></div>
      <div class="seq">${P.eq.map(eqMini).join('')}${P.eq.length>2?'<span class="eqmore" hidden></span>':''}</div></div>`; }
  /* Hiện nhiều lá trang bị nhất mà ô còn chỗ, phần còn lại ghi +N (chạm vào ô để xem hết). Đo một lượt rồi mới ghi. */
  function fitEq(G){ const L=G.map(g=>g.querySelector('.seq')).filter(q=>q&&q.querySelector('.eqmore')); L.forEach(q=>{ [...q.children].forEach(e=>{ e.hidden=false; }); });
    const M=L.map(q=>{ const c=q.querySelector('.eqm'), g=parseFloat(getComputedStyle(q).columnGap)||0; return {q,W:q.clientWidth,w:c.offsetWidth+g,g,m:q.querySelector('.eqmore').offsetWidth}; });
    M.forEach(({q,W,w,g,m})=>{ const C=[...q.querySelectorAll('.eqm')], more=q.querySelector('.eqmore'), n=C.length; const k=Math.floor((W+g)/w)>=n?n:Math.max(1,Math.floor((W-m)/w));
      C.forEach((e,i)=>{ e.hidden=i>=k; }); more.hidden=k>=n; more.textContent='+'+(n-k); more.title='Còn '+(n-k)+' lá trang bị nữa — chạm vào ô này để xem hết'; }); }
  /* Tên người chơi, tên nhân vật và dòng nhật ký phải đọc được trọn: chữ nhỏ lại một chút, rồi xuống hai dòng nếu ô còn chỗ. Chỉ khi thật sự hết chỗ mới để dấu … */
  /* scrollWidth bị làm tròn: chữ dư chưa tới 1px là trình duyệt đã đổi thành "…", nên đo thêm bề rộng thật của chữ */
  const cut=e=>{ if(e.scrollWidth>e.clientWidth||e.scrollHeight>e.clientHeight+2) return true; if(e.classList.contains('hai')) return false; const g=document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().width>e.getBoundingClientRect().width+.02; };
  function nhoChu(e,min){ let c=parseFloat(getComputedStyle(e).fontSize); while(cut(e)&&c>min){ c=Math.max(min,c-.5); e.style.fontSize=c+'px'; } return !cut(e); }
  /* Chỗ giữa bàn không đủ cho ba chồng bài và tên sự kiện: sự kiện thu thành ký hiệu nằm cạnh ô rút thử (chạm để đọc), không đẩy chồng bài chui xuống dưới ô người chơi */
  function fitGiua(){ const c=root&&root.querySelector('.bgctr'), p=c&&c.querySelector('.piles'), v=c&&c.querySelector('.evchips'); if(!v) return; c.classList.remove('chat'); if(v.parentNode!==c) c.appendChild(v);
    const o=c.getBoundingClientRect(), a=p.getBoundingClientRect(), b=v.getBoundingClientRect(); if(a.top<o.top-1||b.bottom>o.bottom+1||b.width>o.width+1){ c.classList.add('chat'); p.appendChild(v); } }
  const sachTen=g=>{ g.classList.remove('gon'); g.querySelectorAll('.sn b,.sn small,.mn b,.mn small,.tin').forEach(e=>{ e.classList.remove('hai'); e.style.fontSize=''; if(e.dataset.d){ e.textContent=e.dataset.d; delete e.dataset.d; } }); g.querySelectorAll('.sn .pcs,.mn .pcs,.mebadge').forEach(e=>{ e.style.display=''; }); };
  function fitGhe(s){ const b=s.querySelector('.sn b'), m=s.querySelector('.sn small'), q=s.querySelector('.seq'), day=()=>s.getBoundingClientRect().bottom-s.clientTop;
      const con=()=>[...s.children,...s.querySelectorAll('.cr')].filter(e=>e.offsetHeight).every(e=>e.getBoundingClientRect().bottom<=day()-1)&&(!q||q.scrollHeight<=q.clientHeight);
      /* xuống hai dòng; ô chật thì các hàng xích lại gần nhau, vẫn không đủ thì trả về như cũ */
      const hai=(e,c)=>{ const f=e.style.fontSize; e.classList.add('hai'); e.style.fontSize=c+'px'; if(con()&&!cut(e)) return; s.classList.add('gon'); if(con()&&!cut(e)) return; e.classList.remove('hai'); e.style.fontSize=f; if(!s.querySelector('.hai')) s.classList.remove('gon'); };
      if(b&&cut(b)&&!nhoChu(b,12)){ const z=b.querySelector('.pcs'); if(z){ z.style.display='none'; b.style.fontSize=''; } if(!nhoChu(b,11.5)) hai(b,11.5); }
      if(m&&cut(m)&&!nhoChu(m,10)){ hai(m,Math.min(10,parseFloat(getComputedStyle(m).fontSize))); if(cut(m)) hai(m,9); } if(m&&cut(m)) nhoChu(m,9); }
  function fitMe(me){ const b=me.querySelector('.mn b'), m=me.querySelector('.mn small'), t=me.querySelector('.tin'), h=me.querySelector('.mebadge');
      const vua=()=>{ if(b&&cut(b)) nhoChu(b,13); if(m&&cut(m)&&!nhoChu(m,10)){ m.classList.add('hai'); m.style.fontSize='9.5px'; } return !(b&&cut(b))&&!(m&&cut(m)); };
      if(!vua()){ const z=b&&b.querySelector('.pcs'); [z,h].some(x=>{ if(!x) return false; x.style.display='none'; [b,m].forEach(e=>{ if(e){ e.classList.remove('hai'); e.style.fontSize=''; } }); return vua(); }); }
      if(t&&t.offsetWidth&&cut(t)&&!nhoChu(t,11)&&t.dataset.n){ t.dataset.d=t.textContent; t.style.fontSize=''; t.textContent=t.dataset.n+' người'; nhoChu(t,10); } }
  /* NHỚ KẾT QUẢ ĐO. Đo chữ là việc nặng nhất của mỗi lần vẽ (đọc rồi ghi kích thước mấy chục lần). Ô nào nội dung và cỡ y như lần trước thì
     lấy lại đúng kết quả cũ ngay trong HTML, không phải đo và trình duyệt cũng không phải vẽ lại ô đó. VUA: nội dung chưa đo → {h: đã đo, w, c: cỡ ô}. */
  const VUA=new Map(); let vMan='';
  const vKhoa=sach=>vMan+'|'+sach, vLay=sach=>{ const v=VUA.get(vKhoa(sach)); return v?v.h:sach; };
  function fitVua(SACH,lai){ if(!root) return; const G=[...root.querySelectorAll('.seat,.bgme')], T=[];
    G.forEach(g=>{ const sach=SACH[g.dataset.p], v=lai||!sach?null:VUA.get(vKhoa(sach)); if(!v||v.w!==g.offsetWidth||v.c!==g.offsetHeight) T.push(g); });
    if(T.length){ T.forEach(sachTen); fitEq(T); T.forEach(g=>g.classList.contains('seat')?fitGhe(g):fitMe(g)); if(VUA.size>300) VUA.clear();
      T.forEach(g=>{ const sach=SACH[g.dataset.p]; if(sach&&g.outerHTML.indexOf('visibility')<0) VUA.set(vKhoa(sach),{h:g.outerHTML,w:g.offsetWidth,c:g.offsetHeight}); }); }
    const l=root.querySelector('.logl span'); if(l){ l.classList.remove('hai'); if(cut(l)) l.classList.add('hai'); } }
  let SACH={}, tTen=0;
  const doLai=()=>{ fitGiua(); fitVua(SACH,true); };
  /* ký hiệu cạnh tên tải xong muộn thì tên bị đẩy sang: đo lại */
  document.addEventListener('load',e=>{ const x=e.target; if(x&&x.closest&&x.closest('.seat .sn,.bgme .mn')){ clearTimeout(tTen); tTen=setTimeout(doLai,60); } },true);
  addEventListener('resize',()=>requestAnimationFrame(()=>{ if(root) doLai(); }));
  /* ------- bảng chi tiết khi chạm vào một tay súng ------- */
  function showSeat(S,i,ME){ hideTip(); const p=S.seats[i], P=S.P[i], C=BG.CH[P.ch], api=Table.API;
    const live=ME>=0&&!S.P[ME].dead&&!P.dead, d=live?BG.dist(S,ME,i):null, r=ME>=0?BG.range(S,ME):1;
    const eq=P.eq.length?P.eq.map(id=>`<li><b>${TN(K(id))}</b>: ${BG.TYPE[K(id)].sh}.</li>`).join(''):'<li>Chưa có lá trang bị nào.</li>';
    api.modal(E(p.name),`<div class="bgdet">
      <div class="dh">${A.portrait(P.ch)}<div><b>${C.n}</b><p>${C.ab}</p></div></div>
      <div class="dg"><span>Máu</span><i>${P.life}/${P.max}</i><span>Bài trên tay</span><i>${P.hand.length} lá</i>
        <span>Tầm bắn</span><i>${BG.range(S,i)}</i>${d==null?'':`<span>Cách bạn</span><i>${d} — ${d<=r?'trong tầm':'ngoài tầm'}</i>`}
        <span>Vai</span><i>${P.shown?BG_ROLE[P.role].n:(P.role==='sher'?'Cảnh sát trưởng':'Còn bí mật')}</i></div>
      <b class="dt">Lá trang bị trước mặt</b><ul class="dl">${eq}</ul></div>`,[{t:'Đóng',pri:1}]); }
  function slotsHtml(S,ME){ const P=S.P[ME], gun=BG.gunOf(P), q=k=>BG.eqK(P,k);
    const slot=(lbl,id,k,cls)=>id!=null?`<div class="slot full ${cls||''}" title="${lbl}" data-zc="${id}"><span class="si">${A.icon(K(id),'')}</span>${BG.TYPE[K(id)].gun?`<i class="sg">${BG.TYPE[K(id)].gun}</i>`:''}</div>`:`<div class="slot" title="${lbl}: còn trống"><span class="si ghost">${A.icon(k,'')}</span>${k==='scho'?'<i class="sg">1</i>':''}</div>`;
    let h=slot('Súng',gun,'scho')+slot('Thùng gỗ',q('barrel'),'barrel')+slot('Ngựa chiến',q('mustang'),'mustang')+slot('Ống ngắm',q('scope'),'scope');
    if(S.cfg&&S.cfg.dc) h+=slot('Giáp Sắt',q('plate'),'plate')+slot('Ống Điếu',q('calumet'),'calumet');
    if(q('jail')!=null) h+=slot('Đang bị nhốt',q('jail'),'jail','bad'); if(q('dyn')!=null) h+=slot('Thuốc nổ',q('dyn'),'dyn','bad');
    return `<div class="slots">${h}</div>`; }
  function mePanel(S,ME,api,acts){ const P=S.P[ME], C=BG.CH[P.ch], r=BG.range(S,ME);
    const inR=BG.others(S,ME).filter(j=>!S.P[j].dead&&BG.dist(S,ME,j)<=r).map(j=>E(S.seats[j].name));
    const cls=['bgme']; if(P.role==='sher') cls.push('sher'); if(S.turn===ME&&S.phase==='play') cls.push('turn'); if(acts.includes(ME)&&S.turn!==ME) cls.push('act');
    return `<div class="${cls.join(' ')}" data-p="${ME}">
      <div class="mrow"><span class="pt" data-ch="${P.ch}" title="Chạm để xem kỹ năng">${A.portrait(P.ch)}</span>
      <div class="mi"><div class="mn"><b>${Table.API.chip(ME,'s')}${E(S.seats[ME].name)}</b><span class="mebadge">BẠN</span><small>${C.n}</small></div>
        <div class="ml">${A.bullets(P.life,P.max)}<span class="mlt">${P.life}/${P.max}</span><span class="rng">${BGI.ic('range')}Tầm ${r}</span><span class="tin" data-n="${P.dead?'':inR.length||''}" title="Những người bạn bắn tới được">${P.dead?'—':inR.length?inR.join(', '):'chưa ai trong tầm'}</span></div></div>
      <div class="mr" data-role="1" title="Vai bí mật của bạn">${A.role(P.role)}<small>${BG_ROLE[P.role].n}</small></div></div>
      ${slotsHtml(S,ME)}</div>`; }
  function evChip(S){ const a=[]; if(S.evH&&BG.EVH[S.evH]) a.push(['📜',BG.EVH[S.evH]]); if(S.evF&&BG.EVF[S.evF]) a.push(['🎴',BG.EVF[S.evF]]); return a.length?`<div class="evchips">${a.map(([ic,e])=>`<div class="evchip" role="button" title="Chạm để đọc sự kiện"><b>${ic}<em> ${e.n}</em></b><span>${e.d}</span></div>`).join('')}</div>`:''; }
  function centerHtml(S,ME,api){ const top=S.disc.length?S.disc[S.disc.length-1]:null, f=S.flip;
    const ev=(S.evH?1:0)+(S.evF?1:0); return `<div class="bgctr ${ev?'ev ev'+ev:''}"><div class="piles">
      <div class="pile dk"><div class="ph"><div class="stk">${A.back('')}</div></div><small>Chồng rút <b>${S.deck.length}</b></small></div>
      <div class="pile dis ${S.step==='discard'&&S.turn===ME?'drop':''}"><div class="ph">${top!=null?A.card(top,'sm'):'<div class="bgc empty"></div>'}</div><small>Chồng bỏ <b>${S.disc.length}</b></small></div>
      <div class="pile chk ${f?'on':''}"><div class="ph">${f?(f.ids||[f.pick]).map(id=>A.card(id,'sm '+(id===f.pick&&(f.ids||[]).length>1?'pk':''))).join(''):'<div class="bgc empty"></div>'}</div><small>${f?`Rút thử <b class="${f.ok?'ok':'no'}">${f.ok?'ĐƯỢC':'TRƯỢT'}</b>`:'Ô rút thử'}</small></div>
      </div>${evChip(S)}</div>`; }
  const LOGIC={'⚔':'gun','🏹':'range','🧨':'deck','🛒':'bag','🔫':'gun','💊':'heal','🍺':'heal','🃏':'hand','⛓':'jail','🦅':'skull','🤠':'star','🤚':'hand','🛢':'dodge','😱':'skull','🔓':'jail','🔀':'deck','💰':'bag','💨':'dodge','💥':'gun','💢':'hand','💀':'skull','🏆':'star','🎴':'deck','🎒':'gun','🍻':'heal','🍸':'heal','❤':'heal','📦':'deck','🐎':'deck','🎲':'deck'};
  function logLine(t){ t=String(t||''); const m=t.match(/^(\p{Extended_Pictographic})\uFE0F?\s*/u); let ic='horn'; if(m){ ic=LOGIC[m[1]]||'horn'; t=t.slice(m[0].length); } t=t.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu,''); return {ic,t}; }
  function logBar(S){ const LG=S.log.filter(l=>!/^Bốc thăm thứ tự/.test(l)); const x=logLine(LG[0]); return `<div class="logl" data-a="hist" title="Bấm để xem toàn bộ nhật ký">${BGI.ic(x.ic)}<span>${E(x.t)}</span><i>Nhật ký</i></div>`; }
  function noteHtml(S){ const LG=S.log.filter(l=>!/^Bốc thăm thứ tự/.test(l)), L=LG.map(logLine).map(x=>x.t); return `<div class="bgnote" data-a="hist" title="Bấm để xem toàn bộ nhật ký"><span class="nl">${BGI.ic(logLine(LG[0]).ic)}</span><div class="nt"><b>${E(L[0]||'')}</b>${L[1]?`<span>${E(L[1])}</span>`:''}</div><span class="nb">Nhật ký</span></div>`; }
  function statusLine(S,ME){ const N=i=>'<b>'+E(S.seats[i].name)+'</b>';
    if(S.phase==='over') return 'Ván đấu đã kết thúc.';
    if(S.step==='resp'&&S.pend){ const p=S.pend; if(p.k==='shot') return (p.who===ME?'Bạn':N(p.who))+' đang bị '+N(p.from)+' bắn'+(p.kind==='gat'?' (Súng máy)':'')+'.'; if(p.k==='ind') return (p.who===ME?'Bạn':N(p.who))+' đang bị Bộ lạc tấn công.'; if(p.k==='duel') return 'Đấu súng: '+N(p.a)+' với '+N(p.b)+' — đến lượt '+(p.who===ME?'bạn':N(p.who))+' bắn.'; }
    if(S.step==='store'&&S.store) return 'Chợ phiên: '+(S.store.who===ME?'<b>bạn</b>':N(S.store.who))+' đang chọn.';
    return 'Lượt của '+(S.turn===ME?'<b>bạn</b>':N(S.turn))+' · vòng '+(S.round||1)+'.'; }
  const kitLimit=S=>Math.min(S.kitKeep||2,S.kit?.length||0);
  function barHtml(S,ME,api){ const P=ME>=0?S.P[ME]:null; const N=i=>'<b>'+E(S.seats[i].name)+'</b>';
    if(!P) return `<div class="msg">Bạn đang xem ván đấu.</div>`;
    if(S.phase==='over') return `<div class="msg">Ván đấu đã kết thúc.</div><button class="bgbtn pri" data-a="res">Xem kết quả</button>`;
    if(P.dead) return `<div class="msg">Bạn đã gục ngã. Hãy xem phe mình chiến đấu nhé!</div>`;
    const sid=P.ch==='sid'&&P.life<P.max&&P.hand.length>=2&&(S.turn===ME||(S.pend&&S.pend.who===ME))?`<button class="bgbtn" data-a="sid">${BGI.ic('heal')} Bỏ 2 lá hồi máu</button>`:'';
    if(mode==='sid') return `<div class="msg">Chọn <b>2 lá</b> để bỏ và hồi 1 máu (${picks.length}/2).</div><button class="bgbtn pri" data-a="sidok" ${picks.length===2?'':'disabled'}>Hồi máu</button><button class="bgbtn" data-a="cancel">Thôi</button>`;
    if(S.step==='resp'&&S.pend&&S.pend.who===ME){ const p=S.pend;
      if(p.k==='shot'){ const need=p.need-p.got, ms=P.hand.filter(id=>BG.isMiss(P,id)); return `<div class="msg">${BGI.ic('gun')} ${N(p.from)} ${p.kind==='gat'?'xả Súng máy':'bắn BẮN!'} vào bạn! Cần <b>${need} lá Trượt rồi!</b>${P.ch==='cala'?' (hoặc BẮN!)':''} để né.</div>
        <button class="bgbtn pri" data-a="miss" ${ms.length>=need?'':'disabled'}>${BGI.ic('dodge')} Né (${need} lá)</button><button class="bgbtn red" data-a="take">Chịu mất 1 máu</button>${sid}`; }
      if(p.k==='ind') return `<div class="msg">Bộ lạc tấn công! Bỏ 1 lá <b>BẮN!</b> hoặc mất 1 máu.</div><button class="bgbtn pri" data-a="giveb" ${P.hand.some(id=>BG.isBang(P,id))?'':'disabled'}>Bỏ 1 BẮN!</button><button class="bgbtn red" data-a="take">Mất 1 máu</button>${sid}`;
      if(p.k==='duel'){ const o=ME===p.a?p.b:p.a; return `<div class="msg">${BGI.ic('gun')} Đấu súng với ${N(o)}! Bỏ 1 lá <b>BẮN!</b> để bắn trả, hoặc chịu thua mất 1 máu.</div><button class="bgbtn pri" data-a="giveb" ${P.hand.some(id=>BG.isBang(P,id))?'':'disabled'}>Bắn trả BẮN!</button><button class="bgbtn red" data-a="take">Chịu thua</button>${sid}`; } }
    if(S.step==='store'&&S.store) return `<div class="msg">${BGI.ic('bag')} Chợ phiên: ${S.store.who===ME?'<b>chọn 1 lá</b> bạn muốn lấy.':N(S.store.who)+' đang chọn…'}</div>`;
    if(S.turn!==ME){ return ''; }
    if(S.step==='draw'){ let b=`<div class="msg">Chọn cách rút bài đầu lượt (${BG.CH[P.ch].n}):</div><button class="bgbtn pri" data-src="deck">Rút 2 lá chồng bài</button>`;
      if(P.ch==='pedro'&&S.disc.length) b+=`<button class="bgbtn" data-src="disc">Nhặt ${TN(K(S.disc[S.disc.length-1]))} ở chồng bỏ + 1 lá</button>`;
      if(P.ch==='jesse') BG.others(S,ME).filter(j=>S.P[j].hand.length).forEach(j=>{ b+=`<button class="bgbtn" data-src="${j}">Móc tay ${E(S.seats[j].name)}</button>`; });
      return b; }
    if(S.step==='kit') return `<div class="msg">Người Dò Đường: chọn ${kitLimit(S)} trong ${S.kit?S.kit.length:3} lá.</div>`;
    if(S.step==='discard'){ const n=P.hand.length-BG.limit(S,ME), k=picks.length; return `<div class="msg">${BGI.ic("hand")} BỎ BÀI CUỐI LƯỢT: bạn giữ tối đa <b>${BG.limit(S,ME)}</b> lá. Chạm chọn <b>${n} lá</b> để bỏ — đã chọn <b>${k}/${n}</b>.</div><button class="bgbtn pri" data-a="discok">${k===n?'Bỏ '+n+' lá đã chọn':k?'Bỏ '+k+' lá đã chọn + '+(n-k)+' lá tự chọn':'Tự bỏ '+n+' lá ít giá trị nhất'}</button>`; }
    if(S.step==='play'){
      if(sel!=null&&P.hand.includes(sel)){ const k=K(sel), t=BG.TYPE[k];
        if(mode==='tcard'&&tgtSeat!=null) return `<div class="msg">Chọn lá muốn ${(k==='panic'||k==='rag')?'lấy về':'bắt bỏ'} của ${N(tgtSeat)}.</div><button class="bgbtn" data-a="cancel">Thôi</button>`;
        if(needsTarget(P,sel)){ const isB=BG.isShot(P,sel)&&k!=='punch'&&k!=='longshot'; const extra=isB?` Tầm <b>${BG.range(S,ME)}</b>.`:k==='panic'?' Chỉ ở cách 1.':k==='jail'?' Không được nhốt Cảnh sát trưởng.':' Mọi khoảng cách.'; return `<div class="msg"><b>${TN(k)}</b>: ${t.sh}.${extra} Chạm người <b style="color:#9df07a">sáng xanh</b>.</div><button class="bgbtn" data-a="cancel">Bỏ chọn</button>`; }
        return `<div class="msg"><b>${TN(k)}</b>: ${t.sh}.</div><button class="bgbtn pri" data-a="playsel">Đánh lá này</button><button class="bgbtn" data-a="cancel">Bỏ chọn</button>`; }
      return `<button class="bgbtn pri" data-a="end">Kết thúc lượt</button>${sid}`; }
    return ''; }
  function handHtml(S,ME){ const P=S.P[ME]; if(!P.hand.length) return `<div class="bghand"><div class="hrow"><span class="empty">Trên tay không còn lá nào</span></div></div>`;
    const play=playableIds(S,ME), my=S.turn===ME&&S.step==='play'&&!mode;
    const resp=S.step==='resp'&&S.pend&&S.pend.who===ME;
    return `<div class="bghand"><div class="hrow">${P.hand.map(id=>{ let c='';
      if(mode==='discard'||mode==='sid') c=picks.includes(id)?'pk':'';
      else if(my) c=sel===id?'sel':(play.includes(id)?'ok':'dim');
      else if(resp){ const p=S.pend; const good=p.k==='shot'?BG.isMiss(P,id):BG.isBang(P,id); c=good?'ok':'dim'; }
      return A.card(id,c); }).join('')}</div></div>`; }
  function overlays(S,ME){ let h='';
    if(S.phase==='play'&&S.step==='kit'&&S.turn===ME&&S.kit){ h+=`<div class="bgov"><div class="box"><h3>Người Dò Đường</h3><p>Chọn ${kitLimit(S)} lá để giữ, lá còn lại trả về chồng bài.</p><div class="cards">${S.kit.map(id=>A.card(id,kitPick.includes(id)?'pk':'','data-kit="'+id+'"')).join('')}</div><button class="bgbtn pri" data-a="kitok" ${kitPick.length===kitLimit(S)?'':'disabled'}>Giữ ${kitPick.length}/${kitLimit(S)} lá</button></div></div>`; }
    if(S.phase==='play'&&S.step==='store'&&S.store){ const me=S.store.who===ME; const sk=S.evN+'|'+S.store.ids.length; if(me&&storeKey!==sk){ storeKey=sk; setTimeout(()=>{ BGS.bell&&BGS.bell(); BGS.spurs&&BGS.spurs(.25); try{ navigator.vibrate&&navigator.vibrate([120,80,120]); }catch(_){} },150); }
      h+=`<div class="bgov ${me?'mine':''}" style="${me?'':'background:rgba(10,5,2,.25);pointer-events:none'}"><div class="box" style="pointer-events:auto"><h3>${BGI.ic('bag')} Chợ phiên</h3><p>${me?'<b class="yt">ĐẾN LƯỢT BẠN CHỌN!</b> Chạm 1 lá để lấy.':'<b>'+E(S.seats[S.store.who].name)+'</b> đang chọn…'}</p><div class="cards">${S.store.ids.map(id=>A.card(id,me?'':'no',me?'data-pick="'+id+'"':'')).join('')}</div></div></div>`; }
    if(mode==='tcard'&&tgtSeat!=null&&sel!=null){ const T=S.P[tgtSeat], k=K(sel);
      h+=`<div class="bgov"><div class="box"><h3>${k==='panic'?'Đe dọa':k==='rag'?'Bàn Tay Nhanh':'Quậy phá'} — ${E(S.seats[tgtSeat].name)}</h3><p>Chọn 1 lá ${k==='panic'?'để lấy về tay':'để bắt bỏ'}:</p><div class="opt">
        ${T.hand.length&&BG.canPlay(S,ME,sel,tgtSeat,'h')?`<div class="hb" data-tc="h">${A.back('')}<b>1 lá trên tay (ngẫu nhiên)</b></div>`:''}
        ${T.eq.filter(c=>BG.canPlay(S,ME,sel,tgtSeat,c)).map(c=>`<div class="hb" data-tc="${c}">${A.card(c,'sm')}<b>${TN(K(c))}</b></div>`).join('')}</div><p><button class="bgbtn" data-a="cancel">Thôi</button></p></div></div>`; }
    return h; }
  /* ---------- chạm lá: hiện chức năng ---------- */
  function hideTip(){ const t=document.getElementById('bgtip'); if(t) t.remove(); }
  function cardTip(el,id,extra,ok){ hideTip(); const C=BG.CARDS[id], t=BG.TYPE[C.k]; const tip=document.createElement('div'); tip.id='bgtip';
    tip.innerHTML=`<b>${t.name}</b><p>${t.sh}.</p>${extra?`<p class="${ok?'ok':'no'}">${extra}</p>`:''}`;
    document.body.appendChild(tip); const r=el.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight;
    let x=r.left+r.width/2-w/2; x=Math.max(6,Math.min(innerWidth-w-6,x)); const bar=root&&root.querySelector('.bgbar'), me=root&&root.querySelector('.bgme'); let lim=r.top; if(bar&&el.closest('.bghand')) lim=Math.min(lim,(me||bar).getBoundingClientRect().top); let y=lim-h-8; if(y<50) y=50;
    let side=false; const pl=root&&root.querySelector('.bgctr .piles'); if(pl&&el.closest('.bghand,.slots')){ const q=pl.getBoundingClientRect(), av=innerWidth-q.right-10; if(av>=130){ tip.style.maxWidth=av+'px'; const h2=tip.offsetHeight, w2=tip.offsetWidth; x=q.right+6; y=Math.max(50,q.bottom-h2); side=true; } }
    tip.style.left=x+'px'; tip.style.top=y+'px'; const ax=Math.max(14,Math.min(w-14,r.left+r.width/2-x)); tip.style.setProperty('--ax',ax+'px'); tip.classList.toggle('dn',!side&&y+h<=r.top); tip.classList.toggle('side',side);
    tip.__hetHan=Date.now()+12000;
    const off=e=>{ if(tip.contains(e.target)) return; tip.remove(); document.removeEventListener('pointerdown',off,true); };
    setTimeout(()=>document.addEventListener('pointerdown',off,true),120); }
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest||(!e.target.closest('#bgtip')&&!e.target.closest('.bghand [data-cid]'))) hideTip(); },true);
  /* ---------- màn giới thiệu nhân vật đầu ván ---------- */
  let introKey='', introT0=0, storeKey='';
  function syncIntro(S,ME,api){ let ov=document.getElementById('bgintro'); const on=S.phase==='play'&&S.step==='pick';
    if(!on){ if(ov) ov.remove(); return; } const key=String(S.diceUntil); if(!ov||introKey!==key){ if(ov) ov.remove(); introKey=key; introT0=Date.now();
      ov=document.createElement('div'); ov.id='bgintro'; ov.innerHTML='<div class="ib"></div>'; document.body.appendChild(ov);
      ov.addEventListener('click',e=>{ const b=e.target.closest('[data-pickch]'); if(!b||b.disabled) return; e.stopPropagation(); BGS.spurs&&BGS.spurs(); api.act({t:'pick',ch:b.dataset.pickch}); });
      const tick=()=>{ if(!document.body.contains(ov)) return; const left=5-Math.floor((Date.now()-introT0)/1000);
        ov.querySelectorAll('[data-pickch]').forEach(b=>{ b.disabled=left>0; const c=b.querySelector('.cd'); if(c) c.textContent=left>0?('Đọc '+left+' giây…'):'Chọn nhân vật này'; });
        const tl=ov.querySelector('.tl'); if(tl&&S.diceUntil){ const r=Math.max(0,Math.ceil((window.__S.diceUntil-api.now())/1000)); tl.textContent='Tự chọn sau '+r+' giây'; }
        setTimeout(tick,300); }; setTimeout(tick,50); }
    const me=ME>=0?S.P[ME]:null, box=ov.querySelector('.ib');
    const opt=ch=>{ const C=BG.CH[ch], hp=C.hp+(me&&me.role==='sher'?1:0); return `<div class="opt"><span class="pt">${A.portrait(ch)}</span><b>${C.n}</b><small>${hp} máu${me&&me.role==='sher'?' (đã +1 Cảnh sát trưởng)':''}</small><p>${C.ab}</p><button class="bgbtn pri" data-pickch="${ch}" ${Date.now()-introT0<5000?'disabled':''}><span class="cd">Đọc 5 giây…</span></button></div>`; };
    const others=S.seats.map((_,i)=>i).filter(i=>i!==ME).map(i=>{ const P=S.P[i]; return `<div class="ic ${P.role==='sher'?'sher':''}">${P.picked?`<span class="pt">${A.portrait(P.ch)}</span>`:'<span class="pt wait">?</span>'}<div><b>${E(S.seats[i].name)}${P.role==='sher'?' <i class="sb">Cảnh sát trưởng</i>':''}</b>${P.picked?`<small>${BG.CH[P.ch].n} · ${BG.CH[P.ch].hp+(P.role==='sher'?1:0)} máu</small><p>${BG.CH[P.ch].ab}</p>`:'<small>Đang chọn nhân vật…</small>'}</div></div>`; }).join('');
    const h=`<h3>Chọn nhân vật của bạn</h3>
      ${me?`<div class="rl2">${A.role(me.role)}<span>Vai bí mật: <b>${BG_ROLE[me.role].n}</b> — ${BG_ROLE[me.role].goal}.</span></div>
      ${me.picked?`<div class="mine"><span class="pt">${A.portrait(me.ch)}</span><div><small>Bạn đã chọn</small><b>${BG.CH[me.ch].n}</b><p>${BG.CH[me.ch].ab}</p><p class="wt">Đang chờ người khác chọn…</p></div></div>`:`<div class="opts">${me.opts.map(opt).join('')}</div>`}`:''}
      <h4>Các tay súng khác</h4><div class="lst">${others}</div><div class="ft"><small class="tl"></small></div>`;
    if(box._h!==h){ box.innerHTML=h; box._h=h; } }
  /* ---------- kết quả ---------- */
  function syncResult(S,ME,api){ let ov=document.getElementById('bgres'); if(S.phase!=='over'){ if(ov) ov.remove(); resKey=''; clearTimeout(syncResult.t); return; }
    if(!ov&&(document.getElementById('bgkill')||Date.now()<BUSY+300)){ clearTimeout(syncResult.t); syncResult.t=setTimeout(()=>{ if(window.__S) syncResult(window.__S,ME,api); },500); return; }
    const key=String(S.evN); if(resClosed===key){ if(ov) ov.remove(); return; } if(resKey===key&&ov) return; resKey=key; if(ov) ov.remove();
    const W=BG.winners(S); const title={law:'Luật pháp chiến thắng!',out:'Thổ phỉ chiến thắng!',ren:'Kẻ phản bội chiến thắng!'}[S.winner]; const why={law:'Cảnh sát trưởng và các Phó đã dẹp sạch Thổ phỉ và Kẻ phản bội.',out:'Cảnh sát trưởng đã gục ngã dưới tay Thổ phỉ.',ren:'Kẻ phản bội là người cuối cùng còn đứng vững.'}[S.winner];
    const rows=S.seats.map((p,i)=>{ const P=S.P[i], st=S.stats[i]; return `<tr class="${W.includes(i)?'win':''}"><td><div class="who">${A.portrait(P.ch)}<div><b>${E(p.name)}${i===ME?' (bạn)':''}</b><small>${BG.CH[P.ch].n}</small></div></div></td>
      <td><div class="who"><span class="r">${A.role(P.role)}</span>${BG_ROLE[P.role].n}</div></td><td>${P.dead?BGI.ic('skull'):BGI.ic('bullet')+P.life}</td><td>${st.dmg}</td><td>${st.kills}</td><td>${W.includes(i)?'🏆':''}</td></tr>`; }).join('');
    ov=document.createElement('div'); ov.id='bgres';
    ov.innerHTML=`<div class="rp"><button class="x" data-a="resx" title="Đóng">✕</button><h3>${A.role(S.winner==="law"?"sher":S.winner,"tr")}${title}</h3><p class="why">${why}${W.includes(ME)?' <b>Bạn thắng!</b>':ME>=0?' Bạn thua ván này.':''}</p>
      <table><tr><th>Người chơi</th><th>Vai</th><th>Máu</th><th>Gây sát thương</th><th>Hạ gục</th><th></th></tr>${rows}</table>
      <div class="bt">${api.mode()!=='client'?'<button class="bgbtn pri" data-a="again">Chơi ván mới</button>':'<span>Chờ chủ phòng bắt đầu ván mới</span>'}<button class="bgbtn" data-a="hist">Nhật ký ván</button><button class="bgbtn" data-a="resx">Xem bàn</button></div></div>`;
    root.appendChild(ov); }
  /* ---------- phóng to ---------- */
  function zoomCard(id){ let ov=document.getElementById('bgzoom'); if(!ov){ ov=document.createElement('div'); ov.id='bgzoom'; document.body.appendChild(ov); ov.addEventListener('click',()=>ov.classList.remove('on')); }
    const C=BG.CARDS[id], t=BG.TYPE[C.k]; ov.innerHTML=`<div class="zc">${A.card(id,'')}</div><div class="zi"><h3>${t.name}</h3><p>${RULE[C.k]||t.sh}</p><p><i>${t.blue?'Lá xanh: đặt trước mặt, có tác dụng lâu dài.':'Lá nâu: dùng một lần rồi bỏ.'} Chất ${BG_SUIT[C.s]} ${BG_RANK(C.r)}.</i></p></div><small>Chạm để đóng</small>`; ov.classList.add('on'); }
  function zoomChar(k){ let ov=document.getElementById('bgzoom'); if(!ov){ ov=document.createElement('div'); ov.id='bgzoom'; document.body.appendChild(ov); ov.addEventListener('click',()=>ov.classList.remove('on')); }
    const C=BG.CH[k]; ov.innerHTML=`<div class="zp">${A.portrait(k)}</div><div class="zi"><h3>${C.n}</h3><p>${C.ab}</p><p><i>Máu gốc: ${C.hp} (Cảnh sát trưởng +1)</i></p></div><small>Chạm để đóng</small>`; ov.classList.add('on'); }
  const RULE={dodge:'Dùng như Trượt rồi! để né 1 phát bắn, rồi rút thêm 1 lá. (Dodge City)',punch:'Bắn BẮN! vào người ở khoảng cách 1 (không cần súng). Tính vào giới hạn BẮN! mỗi lượt.',longshot:'Bắn BẮN! vào bất kỳ ai, mọi khoảng cách. Tính vào giới hạn BẮN! mỗi lượt.',whisky:'Hồi 2 máu cho bản thân.',tequila:'Chọn 1 người khác: người đó hồi 1 máu.',brawl:'Mọi người khác phải bỏ 1 lá ngẫu nhiên trên tay.',rag:'Như Đe dọa nhưng ở mọi khoảng cách: lấy 1 lá trên tay (ngẫu nhiên) hoặc 1 lá trước mặt người đó.',pony:'Rút 3 lá.',plate:'Đặt trước mặt. Tự động chắn 1 phát BẮN!/Súng máy, sau đó vỡ và bị bỏ.',calumet:'Đặt trước mặt. Bạn miễn nhiễm với Bộ lạc tấn công và Súng máy.',bang:'Bắn 1 người trong tầm súng của bạn. Người đó phải đánh Trượt rồi! hoặc mất 1 máu. Mỗi lượt chỉ được bắn 1 lần (trừ Súng liên thanh).',missed:'Đánh ngay khi bị bắn để né 1 phát BẮN! (kể cả Súng máy).',beer:'Hồi 1 máu (không quá máu tối đa). Khi sắp chết có thể uống ngay để thoát chết. Còn 2 người thì Bia vô tác dụng.',
    panic:'Lấy 1 lá của người ở khoảng cách 1: lá ngẫu nhiên trên tay hoặc 1 lá trước mặt họ.',cat:'Bắt bất kỳ ai bỏ 1 lá: lá ngẫu nhiên trên tay hoặc 1 lá trước mặt (không kể khoảng cách).',stage:'Rút 2 lá.',wells:'Rút 3 lá.',gatling:'Bắn mọi người khác. Mỗi người phải đánh Trượt rồi! hoặc mất 1 máu.',
    indians:'Mỗi người khác phải bỏ 1 lá BẮN! hoặc mất 1 máu.',duel:'Thách 1 người bất kỳ. Người đó bỏ BẮN! trước, rồi tới bạn, thay phiên nhau. Ai không bỏ được thì mất 1 máu.',store:'Lật số lá bằng số người còn sống. Từ bạn, theo chiều kim đồng hồ, mỗi người chọn 1 lá.',saloon:'Mọi người còn sống hồi 1 máu.',
    barrel:'Khi bị bắn, rút thử: ra ♥ là né được như đánh Trượt rồi!.',scope:'Bạn nhìn mọi người khác gần hơn 1.',mustang:'Mọi người khác nhìn bạn xa hơn 1.',jail:'Đặt trước mặt 1 người (không phải Cảnh sát trưởng). Đầu lượt, người đó rút thử: ra ♥ thì thoát và chơi bình thường, không thì mất lượt.',
    dyn:'Đặt trước mặt bạn. Đầu lượt rút thử: ra ♠ từ 2 đến 9 thì nổ, mất 3 máu; không thì chuyền sang người bên trái.',volc:'Súng tầm 1, được bắn bao nhiêu BẮN! tùy thích mỗi lượt.',scho:'Súng tầm bắn 2.',remi:'Súng tầm bắn 3.',carb:'Súng tầm bắn 4.',winc:'Súng tầm bắn 5.'};
  function showHist(){ const api=Table.API, S=window.__S; if(!S) return; api.modal('📜 Nhật ký ván đấu',`<div class="bghist">${S.log.map((l,i)=>{ const x=logLine(l); return `<div><i>${S.log.length-i}</i>${BGI.ic(x.ic)} ${E(x.t)}</div>`; }).join('')}</div>`,[{t:'Đóng',pri:1}]); }
  function showRole(S,ME){ const P=S.P[ME], R=BG_ROLE[P.role]; Table.API.modal('Vai của bạn: '+R.n,`<div style="text-align:center">${A.role(P.role,'').replace('<img','<img style="width:110px;height:110px"')}</div><p><b>Mục tiêu:</b> ${R.goal}.</p><p>${P.role==='sher'?'Mọi người đều biết bạn là Cảnh sát trưởng. Bạn có thêm 1 máu.':'Vai của bạn được giữ bí mật cho tới khi bạn gục ngã.'}</p>`,[{t:'Đã hiểu',pri:1}]); }
  /* ---------- toàn màn hình ---------- */
  const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function toggleFS(){ const d=document.documentElement; if(isFS()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; } const rq=d.requestFullscreen||d.webkitRequestFullscreen; if(rq){ try{ const p=rq.call(d); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } }
  /* ---------- xoè bài trên tay ---------- */
  /* bài trên tay nằm một hàng cuộn ngang, không xoè chồng nhau nên không cần tính toán gì */
  function fan(){}
  addEventListener('resize',()=>{ clearTimeout(window.__bgrz); window.__bgrz=setTimeout(()=>{ if(window.__S&&root) render(window.__S,Table.API.me(),Table.API); },150); });
  /* ---------- thanh trên cùng: Trang chủ · tên game · ba chấm ---------- */
  function toolsHtml(S,ME,api){ const loc=api.mode()==='local';
    const it=(k,ic,t,ex)=>`<button data-tool="${k}" ${ex||''}>${BGI.ic(ic)}<span>${t}</span></button>`;
    return `<div class="bgtools${menuOpen?' open':''}">
      <button class="tbi" data-tool="home" title="Rời ván đấu" aria-label="Rời ván đấu">${BGI.ic('home')}</button>
      <b class="ttl">Miền Viễn Tây</b>
      <button class="tbi more" data-tool="more" title="Thêm chức năng" aria-label="Thêm chức năng">${BGI.ic('more')}<i class="cu"></i></button>
      <div class="bgmenu">
        ${loc?'':it('chat','chat','Trò chuyện trong phòng')}
        ${it('hist','log','Nhật ký ván đấu')}
        ${it('rules','rules','Luật chơi')}
        ${it('fs','fs','Toàn màn hình')}
        ${it('snd',SFX.on===false?'sndoff':'snd','Âm thanh')}
        ${it('mus','mus','Nhạc nền','class="'+(BGS.musicOn?'':'off')+'"')}
        ${it('acc','acc','Tài khoản · Bạn bè')}
        ${it('app','app','Tải app',' data-pbg-app')}
      </div></div>`; }
  /* ---------- thanh thứ tự lượt: ô cố định, cuộn ngang, đồng hồ có chỗ riêng ---------- */
  function ordHtml(S,ME,acts,api){ if(!S.seats||S.seats.length<2) return '';
    const chips=S.seats.map((p,i)=>{ const P=S.P[i], c=['o'];
      if(S.turn===i&&S.phase==='play') c.push('on'); else if(acts.includes(i)&&S.phase==='play') c.push('rsp');
      if(P&&P.dead) c.push('dead'); if(i===ME) c.push('me'); if(P&&P.role==='sher') c.push('sher');
      return `<span class="${c.join(' ')}" data-ords="${S.turn===i?1:0}"><b>${i+1}</b><i>${E(p.name)}</i></span>`; }).join('');
    return `<div class="bgord"><div class="ow">${chips}</div>${S.phase==='play'?`<span class="oc"><span class="rnd">Vòng ${S.round||1}</span>${clock(S,api)}</span>`:''}</div>`; }
  /* ---------- vẽ ---------- */
  function render(S,ME,api){
    if(GIU){ window.__S=S; GIU.a=[S,ME,api]; if(Date.now()<GIU.het) return; clearTimeout(GIU.t); GIU=null; }
    if(root&&lastEv!==null&&!document.hidden&&root.querySelector('.seat')){ const L=(S.evs||[]).filter(e=>so(e)>lastEv&&(e.k==='boom'||e.k==='dynpass')); if(L.length){ window.__S=S; giuDyn(S,ME,api,so(L[L.length-1])); return; } }
    ve(S,ME,api); }
  function ve(S,ME,api){ window.__S=S; document.documentElement.classList.add('bgingame');
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="bg"></div>'; root=document.getElementById('bg'); root.addEventListener('click',onClick);
      root.addEventListener('contextmenu',e=>{ const el=e.target.closest('[data-cid],[data-zc]'); if(el){ e.preventDefault(); zoomCard(+(el.dataset.cid||el.dataset.zc)); } });
      let lp=null;
      const resetHold=()=>{ if(lp!==null&&lp!=='done') clearTimeout(lp); lp=null; };
      document.addEventListener('touchcancel',resetHold,{passive:true});
      window.addEventListener('blur',resetHold);
      document.addEventListener('visibilitychange',()=>{ if(document.hidden) resetHold(); });
      document.addEventListener('touchstart',e=>{ resetHold(); if(e.touches.length!==1) return; const el=e.target.closest&&e.target.closest('#bg [data-cid]'); if(!el) return; const id=el.dataset.cid; lp=setTimeout(()=>{ if(!el.isConnected||el.dataset.cid!==id) return resetHold(); lp='done'; zoomCard(+id); },520); },{passive:true});
      const cancel=()=>{ if(lp&&lp!=='done') clearTimeout(lp); }; document.addEventListener('touchend',e=>{ if(lp==='done'){ e.preventDefault(); lp=null; return; } cancel(); lp=null; }); document.addEventListener('touchmove',cancel,{passive:true}); }
    if(lastEv===null) lastEv=S.evN||0;
    const P=ME>=0?S.P[ME]:null;
    /* giọng "Bạn là Cảnh sát trưởng" — CHỈ người chơi cảnh sát trưởng nghe, một lần mỗi ván (reset ở lúc chọn nhân vật) */
    if(S.step==='pick') shAnn=false;
    if(S.phase==='play'&&P&&P.role==='sher'&&!shAnn&&ok()){ shAnn=true; try{ setTimeout(function(){BGVOICE('bg-sheriff');},500); }catch(_){} }
    // dọn trạng thái chọn không còn hợp lệ
    if(!P||S.phase!=='play'){ sel=null; mode=null; picks=[]; }
    else { if(sel!=null&&(!P.hand.includes(sel)||S.step!=='play'||S.turn!==ME)){ sel=null; if(mode==='tcard') mode=null; }
      if(mode==='discard'&&!(S.step==='discard'&&S.turn===ME)) { mode=null; picks=[]; }
      if(S.step==='discard'&&S.turn===ME&&mode!=='discard'){ mode='discard'; picks=[]; }
      if(mode==='sid'&&!(P.ch==='sid'&&(S.turn===ME||(S.pend&&S.pend.who===ME)))) { mode=null; picks=[]; }
      picks=picks.filter(id=>P.hand.includes(id)); }
    kitPick=S.phase==='play'&&S.step==='kit'&&S.turn===ME&&S.kit ? kitPick.filter(id=>S.kit.includes(id)).slice(0,kitLimit(S)) : [];
    const acts=BG.whoActs(S);
    const tg=(P&&sel!=null&&mode==null&&S.step==='play'&&S.turn===ME&&needsTarget(P,sel))?targetsFor(S,ME,sel):null;
    const n=S.seats.length, order=[]; if(ME>=0){ for(let k=1;k<n;k++) order.push((ME+k)%n); } else for(let k=0;k<n;k++) order.push(k);
    { const m=innerWidth+'x'+innerHeight+'|'+n+'|'+(S.evH?1:0)+(S.evF?1:0)+(P?1:0); if(m!==vMan){ vMan=m; clearTimeout(tTen); tTen=setTimeout(doLai,400); } } SACH={};
    let h=toolsHtml(S,ME,api)+ordHtml(S,ME,acts,api)+`<div class="bgmain ${P?'play':'watch'}">`;
    /* Xếp chỗ như một bàn thật: mình ngồi dưới cùng, HAI NGƯỜI NGỒI CẠNH MÌNH
       (người đi ngay sau mình và người đi ngay trước mình — đều cách 1) nằm ở
       hàng dưới, hai bên chồng bài. Những người ở xa hơn ngồi hàng trên. */
    { const opp=order.filter(i=>i!==ME), m=opp.length;
      const near=m>=2?[opp[0],opp[m-1]]:[], far=m>=2?opp.slice(1,m-1):opp;
      const S_=i=>vLay(SACH[i]=seatHtml(S,i,ME,api,acts,tg));
      /* số cột = số người ngồi hàng trên (ít nhất 3) để hàng trên luôn gọn trong một hàng */
      h+=`<div class="bgtable" data-n="${m}" style="--sc:${Math.max(3,far.length)}">
        ${far.length?`<div class="bgseats far">${far.map(S_).join('')}</div>`:'<div class="bgseats far empty"></div>'}
        ${centerHtml(S,ME,api)}
        ${near.length?`<div class="bgseats near">${near.map(S_).join('')}</div>`:''}</div>`; }
    if(P){ const dsc=S.step==='discard'&&S.turn===ME&&S.phase==='play'; h+=`<div class="bgside">`+vLay(SACH[ME]=mePanel(S,ME,api,acts))+`<div class="bgbar ${dsc?'disc':''}">${logBar(S)}${barHtml(S,ME,api)}</div>`+handHtml(S,ME).replace('class="bghand"',`class="bghand ${dsc?'disc':''}"`)+`</div>`; } else h+=`<div class="bgside"><div class="bgbar">${logBar(S)}</div></div>`;
    h+=`</div>${overlays(S,ME)}`;
    const res=document.getElementById('bgres'); if(res) res.remove();
    const PREV={hand:{}}; root.querySelectorAll('.bghand [data-cid]').forEach(c=>{ PREV.hand[c.dataset.cid]=c.getBoundingClientRect(); });
    morph(root,h); if(res) root.appendChild(res);
    try{ const on=root.querySelector('.bgord .o.on'); if(on&&on.scrollIntoView) on.scrollIntoView({block:'nearest',inline:'start'}); }catch(e){}
    fitGiua(); fitVua(SACH);
    playEvents(S,ME,PREV); syncResult(S,ME,api); syncIntro(S,ME,api);
    const cu=root.querySelector('.bgtools .cu'), tu=document.getElementById('tb-unread'); if(cu&&tu) cu.style.display=tu.style.display==='none'?'none':'block'; }
  /* bố cục đã vừa màn hình bằng flex/grid nên không cần thu nhỏ bằng zoom nữa */
  function fitPhone(){}
  function tickView(S,ME,api){ if(!root||S.phase!=='play') return; const left=Math.max(0,60-Math.floor((api.now()-S.turnAt)/1000)); root.querySelectorAll('.tmr').forEach(t=>{ const b=t.querySelector('.tms'); if(b&&b.textContent!==String(left)) b.textContent=left; t.classList.toggle('low',left<=10); }); }
  /* ---------- bấm ---------- */
  function onClick(e){ if(GIU) thaGiu(true); if(!e.target.isConnected) return; const api=Table.API, S=window.__S, ME=api.me(); if(!S) return; const P=ME>=0?S.P[ME]:null; const rr=()=>render(S,ME,api);
    const tl=e.target.closest('[data-tool]'); if(tl){ const k=tl.dataset.tool;
      if(k==='more'){ menuOpen=!menuOpen; SND.pop(); rr(); return; }
      /* dùng chung hộp xác nhận "Bạn có muốn rời đi không?" của khung bàn chơi,
         để rời phòng gọn gàng (báo cho những người khác) rồi mới về trang chủ */
      if(k==='home'){ menuOpen=false; rr(); const hb=document.getElementById('tb-home');
        if(hb) hb.click(); else location.href='../../index.html'; return; }
      menuOpen=false;
      if(k==='chat'){ const cb=document.getElementById('tb-chatbtn'); cb&&cb.click(); } else if(k==='app'){ window.PBG&&PBG.install(); } else if(k==='acc'){ if(window.PBG) (PBG.user?PBG.open():PBG.login()); }
      else if(k==='hist'){ showHist(); }
      else if(k==='fs') toggleFS(); else if(k==='snd'){ const sb=document.getElementById('tb-sound'); sb&&sb.click(); } else if(k==='rules'){ const rb=document.getElementById('tb-rules'); rb&&rb.click(); } else if(k==='mus'){ const on=BGS.toggleMusic(); api.toast(on?'Đã bật nhạc nền':'Đã tắt nhạc nền'); }
      rr(); return; }
    if(menuOpen&&!e.target.closest('.bgmenu')){ menuOpen=false; rr(); }
    const b=e.target.closest('[data-a]'); if(b){ if(b.disabled) return; SND.pop(); const a=b.dataset.a;
      if(a==='hist'){ showHist(); return; } if(a==='res'){ resClosed=''; resKey=''; syncResult(S,ME,api); return; } if(a==='resx'){ resClosed=String(S.evN); const o=document.getElementById('bgres'); o&&o.remove(); return; }
      if(a==='again'){ api.rematch(); return; }
      if(!P) return;
      if(a==='cancel'){ sel=null; mode=mode==='discard'?'discard':null; tgtSeat=null; if(mode!=='discard') picks=[]; rr(); return; }
      if(a==='end'){ sel=null; api.act({t:'end'}); return; }
      if(a==='playsel'&&sel!=null){ const id=sel; sel=null; api.act({t:'play',id}); return; }
      if(a==='discok'){ const n=P.hand.length-BG.limit(S,ME); let ids=picks.filter(id=>P.hand.includes(id)).slice(0,n); if(ids.length<n){ const rest=P.hand.filter(id=>!ids.includes(id)).sort((x,y)=>(BG.VAL[K(x)]||5)-(BG.VAL[K(y)]||5)); ids=ids.concat(rest.slice(0,n-ids.length)); } picks=[]; mode=null; if(!api.act({t:'disc',ids})){ mode='discard'; api.toast('Chưa bỏ được bài, thử lại nhé'); } return; }
      if(a==='sid'){ mode='sid'; picks=[]; sel=null; rr(); return; }
      if(a==='sidok'){ const ids=picks.slice(); mode=null; picks=[]; api.act({t:'sid',ids}); return; }
      if(a==='kitok'){ if(S.step!=='kit'||S.turn!==ME||kitPick.length!==kitLimit(S)) return; const keep=kitPick.slice(); api.act({t:'kit',keep}); return; }
      if(a==='take'){ api.act({t:'take'}); return; }
      if(a==='miss'){ const p=S.pend, need=p.need-p.got; const ms=P.hand.filter(id=>BG.isMiss(P,id)); ms.sort((x,y)=>(K(x)==='missed'?0:1)-(K(y)==='missed'?0:1)); api.act({t:'miss',ids:ms.slice(0,need)}); return; }
      if(a==='giveb'){ const bs=P.hand.filter(id=>BG.isBang(P,id)); bs.sort((x,y)=>(K(x)==='bang'?0:1)-(K(y)==='bang'?0:1)); if(bs.length) api.act({t:'giveb',id:bs[0]}); else api.toast('Bạn không có lá BẮN! nào'); return; }
      return; }
    const src=e.target.closest('[data-src]'); if(src){ SND.pop(); const v=src.dataset.src; api.act({t:'src',src:v==='deck'||v==='disc'?v:+v}); return; }
    const kc=e.target.closest('[data-kit]'); if(kc){ const id=+kc.dataset.kit; if(kitPick.includes(id)) kitPick=kitPick.filter(x=>x!==id); else if(kitPick.length<kitLimit(S)) kitPick.push(id); SND.pop(); rr(); return; }
    const pk=e.target.closest('[data-pick]'); if(pk){ api.act({t:'pick',id:+pk.dataset.pick}); return; }
    const tc=e.target.closest('[data-tc]'); if(tc&&sel!=null&&tgtSeat!=null){ const v=tc.dataset.tc; const id=sel, tg=tgtSeat; sel=null; mode=null; tgtSeat=null; api.act({t:'play',id,tg,tc:v==='h'?'h':+v}); return; }
    const tgEl=e.target.closest('[data-tg]'); if(tgEl&&sel!=null&&P){ const j=+tgEl.dataset.tg, k=K(sel);
      if(k==='panic'||k==='cat'||k==='rag'){ const T=S.P[j], opts=[]; if(T.hand.length&&BG.canPlay(S,ME,sel,j,'h')) opts.push('h'); T.eq.forEach(c=>{ if(BG.canPlay(S,ME,sel,j,c)) opts.push(c); });
        if(opts.length===1){ const id=sel; sel=null; mode=null; api.act({t:'play',id,tg:j,tc:opts[0]}); return; }
        tgtSeat=j; mode='tcard'; SND.pop(); rr(); return; }
      const id=sel; sel=null; api.act({t:'play',id,tg:j}); return; }
    const zc=e.target.closest('[data-zc]'); if(zc){ cardTip(zc,+zc.dataset.zc,''); return; }
    const ec=e.target.closest('.evchip'); if(ec){ api.modal(ec.querySelector('b').textContent,'<p>'+E(ec.querySelector('span').textContent)+'</p>',[{t:'Đóng',pri:1}]); return; }
    const st=e.target.closest('[data-seat]'); if(st&&!e.target.closest('[data-ch],[data-zc]')){ showSeat(S,+st.dataset.seat,ME); return; }
    const ch=e.target.closest('[data-ch]'); if(ch){ zoomChar(ch.dataset.ch); return; }
    if(e.target.closest('[data-role]')&&P){ showRole(S,ME); return; }
    const cd=e.target.closest('.bghand [data-cid]'); if(cd&&P){ const id=+cd.dataset.cid;
      if(mode==='discard'||mode==='sid'){ const lim=mode==='sid'?2:P.hand.length-BG.limit(S,ME); if(picks.includes(id)) picks=picks.filter(x=>x!==id); else if(picks.length<lim) picks.push(id); SND.pop(); rr(); return; }
      if(S.step==='resp'&&S.pend&&S.pend.who===ME){ cardTip(cd,id,''); return; }
      if(S.phase==='play'&&S.step==='play'&&S.turn===ME){ if(sel===id){ sel=null; hideTip(); rr(); return; }
        const okIds=playableIds(S,ME); if(!okIds.includes(id)){ cardTip(cd,id,whyNot(S,ME,id)); return; }
        sel=id; mode=null; SND.pop(); rr(); const ne=root.querySelector(`.bghand [data-cid="${id}"]`);
        /* lá cần chọn người: câu giải thích đã nằm trên thanh nút, không bật thêm bảng nhỏ vì nó che mất ô người chơi cần bấm */
        if(needsTarget(P,id)) hideTip(); else cardTip(ne||cd,id,''); return; }
      cardTip(cd,id,''); return; }
    if(sel!=null&&!e.target.closest('.bghand,.bgbar,.op')){ sel=null; rr(); } }
  return {render,tickView,banner,ban};
})();
