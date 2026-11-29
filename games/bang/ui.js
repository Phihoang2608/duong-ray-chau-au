/* ===================== BANG! MIỀN VIỄN TÂY — GIAO DIỆN CHƠI ===================== */
const BGUI=(()=>{
  const A=BGART, K=id=>BG.kOf(id), TN=k=>BG.TYPE[k].name;
  let root=null, sel=null, mode=null, picks=[], tgtSeat=null, lastEv=null, kitPick=[], resKey='', resClosed='';
  const E=s=>Table.API.esc(s);
  /* ---------- vẽ lại không nháy ---------- */
  function syncKids(a,b){ const A_=a.childNodes, B=b.childNodes; let i=0;
    for(;i<B.length;i++){ const o=A_[i], n=B[i]; if(!o){ a.appendChild(n.cloneNode(true)); continue; } if(o.isEqualNode(n)) continue;
      if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName||o.nodeType!==1||o.namespaceURI!==n.namespaceURI||o.nodeName==='svg'){ a.replaceChild(n.cloneNode(true),o); continue; }
      const oa=o.attributes, na=n.attributes; for(let k=oa.length-1;k>=0;k--){ const at=oa[k]; if(!n.hasAttribute(at.name)) o.removeAttribute(at.name); }
      for(let k=0;k<na.length;k++){ const at=na[k]; if(o.getAttribute(at.name)!==at.value) o.setAttribute(at.name,at.value); }
      syncKids(o,n); }
    while(A_.length>B.length) a.removeChild(a.lastChild); }
  function morph(par,html){ const t=document.createElement('template'); t.innerHTML=html; syncKids(par,t.content); }
  /* ---------- âm thanh ---------- */
  const ok=()=>window.SFX&&SFX.ok&&SFX.ok();
  const SND={ shot(){ if(!ok()) return; SFX.noise(.22,{vol:.55,freq:900,q:.6,type:'lowpass'}); SFX.noise(.08,{vol:.4,freq:3000,q:1}); SFX.tone(90,.25,{type:'sawtooth',vol:.12,slide:40}); },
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
  function fly(from,to,kind,delay){ const a=rectOfSeat(from), b=rectOfSeat(to); if(!a||!b) return; const el=document.createElement('div'); el.className='bgshot'; el.innerHTML=kind==='arrow'?ARROW:BULLET; document.body.appendChild(el);
    const x0=a.left+a.width/2, y0=a.top+a.height/2, x1=b.left+b.width/2, y1=b.top+b.height/2, ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
    el.style.left=x0+'px'; el.style.top=y0+'px';
    const an=el.animate([{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(.6)`,opacity:0},{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(1.2)`,opacity:1,offset:.12},{transform:`translate(calc(-50% + ${x1-x0}px),calc(-50% + ${y1-y0}px)) rotate(${ang}deg) scale(1.2)`,opacity:1}],{duration:520,delay:delay||0,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'});
    an.onfinish=()=>{ el.remove(); const t=document.createElement('div'); t.className='bgimpact'; t.style.left=x1+'px'; t.style.top=y1+'px'; document.body.appendChild(t); t.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>t.remove(); }; }
  function floatAt(i,ME,txt,cls,dy){ const r=rectOfSeat(i,ME); if(!r) return; const b=document.createElement('div'); b.className='bgfx '+(cls||''); b.textContent=txt; document.body.appendChild(b);
    b.style.left=(r.left+r.width/2)+'px'; b.style.top=(r.top+r.height/2+(dy||0))+'px';
    b.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.1)',offset:.2},{opacity:1,transform:'translate(-50%,-60%) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-90%) scale(.95)'}],{duration:1300,easing:'ease-out',fill:'both'}).onfinish=()=>b.remove(); }
  function shake(i,ME){ const e=seatEl(i); if(!e) return; e.classList.remove('shake','hit'); void e.offsetWidth; e.classList.add('shake','hit'); setTimeout(()=>e.classList.remove('shake','hit'),700); }
  function banner(t,m,ms){ const b=document.createElement('div'); b.className='bgban'; b.innerHTML=`<div class="t">${t}</div>${m?`<div class="m">${m}</div>`:''}`; document.body.appendChild(b); setTimeout(()=>b.classList.add('out'),ms||1700); setTimeout(()=>b.remove(),(ms||1700)+500); }
  function playEvents(S,ME){ const evs=(S.evs||[]).filter(e=>e.n>lastEv); lastEv=S.evN||0; const N=i=>E(S.seats[i].name);
    evs.forEach(e=>{ const k=e.k;
      if(k==='bang'){ SND.shot(); fly(e.seat,e.tg,'bullet'); setTimeout(()=>floatAt(e.tg,ME,'BANG!','bang'),480); }
      else if(k==='gatling'){ SND.shot(); setTimeout(SND.shot,120); setTimeout(SND.shot,240); S.seats.forEach((_,j)=>{ if(j!==e.seat&&!S.P[j].dead) fly(e.seat,j,'bullet',j*70); }); banner('🔥 Súng máy!',N(e.seat)+' xả đạn vào tất cả'); }
      else if(k==='indians'){ S.seats.forEach((_,j)=>{ if(j!==e.seat&&!S.P[j].dead) fly(e.seat,j,'arrow',j*90); }); banner('🏹 Bộ lạc tấn công!','Mỗi người bỏ 1 BANG! hoặc mất 1 máu'); }
      else if(k==='duel'){ SND.shot(); fly(e.seat,e.tg,'bullet'); banner('⚔️ Đấu súng!',N(e.seat)+' thách '+N(e.tg)); }
      else if(k==='giveb'&&S.pend&&S.pend.k==='duel'){ SND.shot(); fly(e.seat,e.seat===S.pend.a?S.pend.b:S.pend.a,'bullet'); }
      else if(k==='hurt'){ SND.hurt(); shake(e.seat,ME); floatAt(e.seat,ME,'−'+e.n+' máu','hurt',-10); }
      else if(k==='miss'||k==='dodge'||k==='barrel'){ if(k!=='dodge'){ SND.miss(); floatAt(e.seat,ME,k==='barrel'?'Thùng gỗ!':'Trượt rồi!','miss'); } }
      else if(k==='beer'||k==='sid'){ SND.heal(); floatAt(e.seat,ME,'+1 máu','heal'); }
      else if(k==='saloon'){ SND.heal(); S.seats.forEach((_,i)=>{ if(!S.P[i].dead) floatAt(i,ME,'+1','heal'); }); }
      else if(k==='boom'){ SND.boom(); floatAt(e.seat,ME,'BÙM!','boom'); }
      else if(k==='die'){ SND.die(); banner('💀 '+N(e.seat)+' gục ngã',(e.seat===ME?'Bạn':'Vai')+': '+BG_ROLE[e.role].n,2400); }
      else if(k==='jail'){ floatAt(e.tg,ME,'Vào tù!','miss'); }
      else if(k==='jailed'){ floatAt(e.seat,ME,'Mất lượt','hurt'); }
      else if(k==='turn'&&e.seat===ME&&S.phase==='play'){ SND.turn(); banner('🤠 Lượt của bạn!','',1100); }
      else if(k==='panic'||k==='cat'||k==='pick'||k==='draw'||k==='drawc'){ SND.card(); }
      else if(k==='over'){ try{ if(BG.winners(S).includes(ME)){ SFX.reward&&SFX.reward(); FX.confetti(innerWidth/2,innerHeight*.4,140); } else SFX.ding&&SFX.ding(); }catch(_){} } }); }
  /* ---------- tiện ích luật cho giao diện ---------- */
  const TGT_K=['panic','cat','duel','jail'];
  function needsTarget(P,id){ const k=K(id); return k==='bang'||(P.ch==='cala'&&k==='missed')||TGT_K.includes(k); }
  function targetsFor(S,ME,id){ const P=S.P[ME]; return BG.others(S,ME).filter(j=>{ const T=S.P[j], k=K(id);
    if(k==='panic'||k==='cat') return BG.canPlay(S,ME,id,j,'h')||T.eq.some(c=>BG.canPlay(S,ME,id,j,c));
    return BG.canPlay(S,ME,id,j,null); }); }
  function whyNot(S,ME,id){ const P=S.P[ME], k=K(id);
    if(k==='missed'&&P.ch!=='cala') return 'Trượt rồi! chỉ dùng khi bạn bị bắn.';
    if(BG.isBang(P,id)&&(k==='bang'||P.ch==='cala')){ if(P.bangs>=1&&!BG.unlimited(S,ME)) return 'Mỗi lượt chỉ được bắn 1 BANG! (trừ khi có Súng liên thanh).'; return 'Không có ai trong tầm súng ('+BG.range(S,ME)+'). Hãy trang bị súng tầm xa hơn.'; }
    if(k==='beer') return alive(S)<=2?'Khi chỉ còn 2 người, Bia không có tác dụng.':'Máu bạn đang đầy.';
    if(k==='panic') return 'Không ai ở khoảng cách 1 có bài để cướp.';
    if(k==='jail') return 'Không thể bỏ tù Cảnh sát trưởng hoặc người đã ở tù.';
    if(BG.TYPE[k].blue) return 'Bạn đã có lá '+TN(k)+' trước mặt.';
    return 'Không đánh được lá này lúc này.'; }
  const alive=S=>S.P.filter(p=>!p.dead).length;
  function playableIds(S,ME){ if(!(S.phase==='play'&&S.step==='play'&&S.turn===ME)) return []; const P=S.P[ME];
    return P.hand.filter(id=>needsTarget(P,id)?targetsFor(S,ME,id).length>0:BG.canPlay(S,ME,id,null,null)); }
  /* ---------- các khối giao diện ---------- */
  function eqChip(id,attr){ const k=K(id), bad=k==='jail'||k==='dyn', g=BG.TYPE[k].gun; return `<span class="eqc ${bad?'bad':''}" data-zc="${id}" ${attr||''} title="${TN(k)}: ${BG.TYPE[k].sh}">${A.icon(k,'')}${TN(k)}${g?' ('+g+')':''}</span>`; }
  function clock(S,api){ const left=Math.max(0,60-Math.floor((api.now()-S.turnAt)/1000)); return `<span class="tmr ${left<=10?'low':''}">⏱ <b class="tms">${left}</b></span>`; }
  function eqMini(id){ const k=K(id), bad=k==='jail'||k==='dyn', g=BG.TYPE[k].gun; return `<span class="eqm ${bad?'bad':''} ${BG.TYPE[k].blue?'':'br'}" data-zc="${id}" title="${TN(k)}: ${BG.TYPE[k].sh}"><span class="ec">${A.icon(k,'')}</span><i>${TN(k)}${g?'<br>tầm '+g:''}</i></span>`; }
  /* vị trí ghế quanh bàn */
  function geo(n){ const W=Math.min(innerWidth,1300)-12, ph=W<700;
    const sw=ph?(W<370?94:Math.min(118,Math.floor(W*.29))):(W<1000?150:168), sh=ph?184:214, g=ph?6:12;
    let Lc,Tc,Rc; if(ph){ [Lc,Tc,Rc]={1:[0,1,0],2:[1,0,1],3:[1,1,1],4:[1,2,1],5:[2,1,2],6:[2,2,2]}[n]||[1,1,1]; } else { Lc=n>=2?1:0; Rc=n>=2?1:0; Tc=n-Lc-Rc; }
    const sideN=Math.max(Lc,Rc), topH=Tc?sh+g:0, H=topH+Math.max(1,sideN)*(sh+g)+(ph?0:20);
    const pos=[]; const sideY=j=>topH+j*(sh+g);
    for(let j=Lc-1;j>=0;j--) pos.push({x:0,y:sideY(j)});
    for(let j=0;j<Tc;j++){ const cx=W*(j+1)/(Tc+1); pos.push({x:Math.max(0,Math.min(W-sw,cx-sw/2)),y:0}); }
    for(let j=0;j<Rc;j++) pos.push({x:W-sw,y:sideY(j)});
    return {W,H,sw,sh,ph,pos,cx0:(Lc?sw+g:0),cx1:(Rc?sw+g:0),cy0:topH}; }
  function seatHtml(S,i,ME,api,acts,tg,p0,G){ const p=S.seats[i], P=S.P[i], C=BG.CH[P.ch];
    const live=ME>=0&&!S.P[ME].dead&&!P.dead, d=live?BG.dist(S,ME,i):null, r=ME>=0?BG.range(S,ME):1, inR=d!=null&&d<=r;
    const tgOn=tg&&tg.includes(i);
    return `<div class="seat ${S.turn===i&&S.phase==='play'?'turn':''} ${acts.includes(i)&&S.turn!==i?'act':''} ${P.dead?'dead':''} ${tg?(tgOn?'tgt':'notgt'):''}" data-p="${i}" ${tgOn?`data-tg="${i}"`:''} style="left:${p0.x}px;top:${p0.y}px;width:${G.sw}px;height:${G.sh}px">
      ${S.turn===i&&S.phase==='play'?`<span class="trn">${acts.includes(i)?'ĐANG ĐI':'LƯỢT'} ${clock(S,api)}</span>`:acts.includes(i)&&S.phase==='play'?`<span class="trn or">ĐANG ĐỠ ${clock(S,api)}</span>`:''}
      ${tgOn?'<span class="aim">👉 Chạm để chọn</span>':''}
      <div class="sn"><b>${E(p.name)}</b><small>${C.n}</small></div>${P.shown?`<span class="rb" title="${BG_ROLE[P.role].n}">${A.role(P.role)}</span>`:''}
      <div class="sr"><span class="pt" data-ch="${P.ch}">${A.portrait(P.ch)}</span><div class="sc">${A.bullets(P.life,P.max)}<span class="hc" title="Số lá trên tay">🂠 ${P.hand.length} lá</span></div></div>
      ${d==null?'':`<span class="dc ${inR?'in':''}" title="Khoảng cách từ bạn tới người này">Cách bạn ${d}<br>${inR?'✓ Trong tầm':'✗ Ngoài tầm'}</span>`}
      <div class="seq">${P.eq.length?P.eq.map(eqMini).join(''):'<span class="none">Chưa có lá trang bị</span>'}</div></div>`; }
  function slotsHtml(S,ME){ const P=S.P[ME], gun=BG.gunOf(P), q=k=>BG.eqK(P,k);
    const slot=(lbl,id,empty,cls)=>id!=null?`<div class="slot full ${cls||''}"><small>${lbl}</small>${A.card(id,'sm')}</div>`:`<div class="slot"><small>${lbl}</small><div class="emp">${empty}</div></div>`;
    let h=slot('Súng',gun,'Tay không<br>tầm 1')+slot('Thùng gỗ',q('barrel'),'Trống')+slot('Ngựa chiến',q('mustang'),'Trống')+slot('Ống ngắm',q('scope'),'Trống');
    if(q('jail')!=null) h+=slot('Đang bị nhốt',q('jail'),'','bad'); if(q('dyn')!=null) h+=slot('Thuốc nổ',q('dyn'),'','bad');
    return `<div class="slots">${h}</div>`; }
  function mePanel(S,ME,api,acts){ const P=S.P[ME], C=BG.CH[P.ch], r=BG.range(S,ME), gun=BG.gunOf(P);
    const inR=BG.others(S,ME).filter(j=>BG.dist(S,ME,j)<=r).map(j=>E(S.seats[j].name));
    return `<div class="bgme ${S.turn===ME&&S.phase==='play'?'turn':''} ${acts.includes(ME)&&S.turn!==ME?'act':''}" data-p="${ME}">
      <div class="mrow"><span class="pt" data-ch="${P.ch}">${A.portrait(P.ch)}</span>
      <div class="mi"><div class="mn"><b>${E(S.seats[ME].name)}</b><span class="mebadge">BẠN</span> · ${C.n}${acts.includes(ME)&&S.phase==='play'?' '+clock(S,api):''}</div><div class="mab">${C.ab}</div>
        <div class="ml">${A.bullets(P.life,P.max)}<span class="mlt">Máu ${P.life}/${P.max}</span></div></div>
      <div class="mr" data-role="1" title="Vai bí mật của bạn">${A.role(P.role)}<small>${BG_ROLE[P.role].n}</small></div></div>
      <div class="rng">🎯 <b>Tầm bắn của bạn: ${r}</b> ${gun!=null?'('+TN(K(gun))+')':'(chưa có súng)'} — bắn BANG! được người cách bạn <b>${r===1?'1 ghế (ngồi sát bên)':'từ 1 đến '+r+' ghế'}</b>. ${P.dead?'':inR.length?'Đang trong tầm: '+inR.join(', ')+'.':'Hiện chưa ai trong tầm.'}</div>
      ${slotsHtml(S,ME)}</div>`; }
  function centerHtml(S,ME,api,G){ const top=S.disc.length?S.disc[S.disc.length-1]:null, f=S.flip;
    return `<div class="ctr" style="left:${G.cx0}px;right:${G.cx1}px;top:${G.cy0}px;bottom:0"><div class="piles"><div class="pile">${A.back('')}<small>Chồng bài ${S.deck.length}</small></div>
      <div class="pile">${top!=null?A.card(top,'sm'):'<div class="bgc empty"></div>'}<small>Chồng bỏ</small></div>
      ${f?`<div class="flip"><div class="row">${f.ids.map(id=>A.card(id,'sm')).join('')}</div><small>Rút thử: ${f.why} <b class="${f.ok?'ok':'no'}">${f.ok?'✓ thoát':'✗ trượt'}</b></small></div>`:''}</div>
      <div class="ctt">${statusLine(S,ME)}</div></div>`; }
  function noteHtml(S){ const L=S.log; return `<div class="bgnote" data-a="hist" title="Bấm để xem toàn bộ nhật ký"><span class="nl">📢</span><div class="nt"><b>${E(L[0]||'')}</b>${L[1]?`<span>${E(L[1])}</span>`:''}</div><span class="nb">Nhật ký</span></div>`; }
  function statusLine(S,ME){ const N=i=>'<b>'+E(S.seats[i].name)+'</b>';
    if(S.phase==='over') return '🏆 Ván đấu đã kết thúc.';
    if(S.step==='resp'&&S.pend){ const p=S.pend; if(p.k==='shot') return (p.who===ME?'Bạn':N(p.who))+' đang bị '+N(p.from)+' bắn'+(p.kind==='gat'?' (Súng máy)':'')+'.'; if(p.k==='ind') return (p.who===ME?'Bạn':N(p.who))+' đang bị Bộ lạc tấn công.'; if(p.k==='duel') return 'Đấu súng: '+N(p.a)+' với '+N(p.b)+' — đến lượt '+(p.who===ME?'bạn':N(p.who))+' bắn.'; }
    if(S.step==='store'&&S.store) return 'Chợ phiên: '+(S.store.who===ME?'<b>bạn</b>':N(S.store.who))+' đang chọn.';
    return 'Lượt của '+(S.turn===ME?'<b>bạn</b>':N(S.turn))+' · vòng '+(S.round||1)+'.'; }
  function barHtml(S,ME,api){ const P=ME>=0?S.P[ME]:null; const N=i=>'<b>'+E(S.seats[i].name)+'</b>';
    if(!P) return `<div class="msg">Bạn đang xem ván đấu.</div>`;
    if(S.phase==='over') return `<div class="msg">Ván đấu đã kết thúc.</div><button class="bgbtn pri" data-a="res">Xem kết quả</button>`;
    if(P.dead) return `<div class="msg">Bạn đã gục ngã. Hãy xem phe mình chiến đấu nhé!</div>`;
    const sid=P.ch==='sid'&&P.life<P.max&&P.hand.length>=2&&(S.turn===ME||(S.pend&&S.pend.who===ME))?`<button class="bgbtn" data-a="sid">💊 Bỏ 2 lá hồi máu</button>`:'';
    if(mode==='sid') return `<div class="msg">Chọn <b>2 lá</b> để bỏ và hồi 1 máu (${picks.length}/2).</div><button class="bgbtn pri" data-a="sidok" ${picks.length===2?'':'disabled'}>Hồi máu</button><button class="bgbtn" data-a="cancel">Thôi</button>`;
    if(S.step==='resp'&&S.pend&&S.pend.who===ME){ const p=S.pend;
      if(p.k==='shot'){ const need=p.need-p.got, ms=P.hand.filter(id=>BG.isMiss(P,id)); return `<div class="msg">🔫 ${N(p.from)} ${p.kind==='gat'?'xả Súng máy':'bắn BANG!'} vào bạn! Cần <b>${need} lá Trượt rồi!</b>${P.ch==='cala'?' (hoặc BANG!)':''} để né.</div>
        <button class="bgbtn pri" data-a="miss" ${ms.length>=need?'':'disabled'}>💨 Né (${need} lá)</button><button class="bgbtn red" data-a="take">Chịu mất 1 máu</button>${sid}`; }
      if(p.k==='ind') return `<div class="msg">🏹 Bộ lạc tấn công! Bỏ 1 lá <b>BANG!</b> hoặc mất 1 máu.</div><button class="bgbtn pri" data-a="giveb">Bỏ 1 BANG!</button><button class="bgbtn red" data-a="take">Mất 1 máu</button>${sid}`;
      if(p.k==='duel'){ const o=ME===p.a?p.b:p.a; return `<div class="msg">⚔️ Đấu súng với ${N(o)}! Bỏ 1 lá <b>BANG!</b> để bắn trả, hoặc chịu thua mất 1 máu.</div><button class="bgbtn pri" data-a="giveb">Bắn trả BANG!</button><button class="bgbtn red" data-a="take">Chịu thua</button>${sid}`; } }
    if(S.step==='store'&&S.store) return `<div class="msg">🛒 Chợ phiên: ${S.store.who===ME?'<b>chọn 1 lá</b> bạn muốn lấy.':N(S.store.who)+' đang chọn…'}</div>`;
    if(S.turn!==ME){ const w=BG.whoActs(S)[0]; return `<div class="msg">Đang chờ ${w!=null?N(w):''}…</div>`; }
    if(S.step==='draw'){ let b=`<div class="msg">Chọn cách rút bài đầu lượt (${BG.CH[P.ch].n}):</div><button class="bgbtn pri" data-src="deck">Rút 2 lá chồng bài</button>`;
      if(P.ch==='pedro'&&S.disc.length) b+=`<button class="bgbtn" data-src="disc">Nhặt ${TN(K(S.disc[S.disc.length-1]))} ở chồng bỏ + 1 lá</button>`;
      if(P.ch==='jesse') BG.others(S,ME).filter(j=>S.P[j].hand.length).forEach(j=>{ b+=`<button class="bgbtn" data-src="${j}">Móc tay ${E(S.seats[j].name)}</button>`; });
      return b; }
    if(S.step==='kit') return `<div class="msg">Người Dò Đường: chọn 2 trong 3 lá.</div>`;
    if(S.step==='discard'){ const n=P.hand.length-P.life; return `<div class="msg">Cuối lượt: bài trên tay nhiều hơn máu. Chọn <b>${n} lá</b> để bỏ (${picks.length}/${n}).</div><button class="bgbtn pri" data-a="discok" ${picks.length===n?'':'disabled'}>Bỏ bài</button>`; }
    if(S.step==='play'){
      if(sel!=null&&P.hand.includes(sel)){ const k=K(sel), t=BG.TYPE[k];
        if(mode==='tcard'&&tgtSeat!=null) return `<div class="msg">Chọn lá muốn ${k==='panic'?'cướp':'bắt bỏ'} của ${N(tgtSeat)}.</div><button class="bgbtn" data-a="cancel">Thôi</button>`;
        if(needsTarget(P,sel)){ const isB=BG.isBang(P,sel)&&(k==='bang'||P.ch==='cala'); const extra=isB?` Tầm bắn của bạn là <b>${BG.range(S,ME)}</b>, chỉ bắn được người <b>cách bạn ≤ ${BG.range(S,ME)}</b>.`:k==='panic'?' Chỉ cướp được người <b>cách bạn 1</b>.':k==='jail'?' Không được nhốt Cảnh sát trưởng.':' Chọn ai cũng được, không tính khoảng cách.'; return `<div class="msg"><b>${TN(k)}</b>: ${t.sh}.${extra} 👉 Chạm vào người <b style="color:#9df07a">sáng xanh</b> trên bàn.</div><button class="bgbtn" data-a="cancel">Bỏ chọn</button>`; }
        return `<div class="msg"><b>${TN(k)}</b>: ${t.sh}.</div><button class="bgbtn pri" data-a="playsel">Đánh lá này</button><button class="bgbtn" data-a="cancel">Bỏ chọn</button>`; }
      return `<div class="msg">Chạm 1 lá sáng xanh để đánh. Bắn BANG! tối đa ${BG.unlimited(S,ME)?'<b>không giới hạn</b>':'<b>1 lần</b>'} mỗi lượt.</div><button class="bgbtn pri" data-a="end">Kết thúc lượt</button>${sid}`; }
    return ''; }
  function handHtml(S,ME){ const P=S.P[ME]; if(!P.hand.length) return `<div class="bghand"><span class="empty">Trên tay không còn lá nào</span></div>`;
    const play=playableIds(S,ME), my=S.turn===ME&&S.step==='play'&&!mode;
    const resp=S.step==='resp'&&S.pend&&S.pend.who===ME;
    return `<div class="bghand">${P.hand.map(id=>{ let c='';
      if(mode==='discard'||mode==='sid') c=picks.includes(id)?'pk':'';
      else if(my) c=sel===id?'sel':(play.includes(id)?'ok':'dim');
      else if(resp){ const p=S.pend; const good=p.k==='shot'?BG.isMiss(P,id):BG.isBang(P,id); c=good?'ok':'dim'; }
      return A.card(id,c); }).join('')}</div>`; }
  function overlays(S,ME){ let h='';
    if(S.phase==='play'&&S.step==='kit'&&S.turn===ME&&S.kit){ h+=`<div class="bgov"><div class="box"><h3>🧭 Người Dò Đường</h3><p>Chọn 2 lá để giữ, lá còn lại trả về chồng bài.</p><div class="cards">${S.kit.map(id=>A.card(id,kitPick.includes(id)?'pk':'','data-kit="'+id+'"')).join('')}</div><button class="bgbtn pri" data-a="kitok" ${kitPick.length===Math.min(2,S.kit.length)?'':'disabled'}>Giữ ${kitPick.length}/2 lá</button></div></div>`; }
    if(S.phase==='play'&&S.step==='store'&&S.store){ const me=S.store.who===ME; h+=`<div class="bgov" style="${me?'':'background:rgba(10,5,2,.25);pointer-events:none'}"><div class="box" style="pointer-events:auto"><h3>🛒 Chợ phiên</h3><p>${me?'Chạm 1 lá để lấy.':'<b>'+E(S.seats[S.store.who].name)+'</b> đang chọn…'}</p><div class="cards">${S.store.ids.map(id=>A.card(id,me?'':'no',me?'data-pick="'+id+'"':'')).join('')}</div></div></div>`; }
    if(mode==='tcard'&&tgtSeat!=null&&sel!=null){ const T=S.P[tgtSeat], k=K(sel);
      h+=`<div class="bgov"><div class="box"><h3>${k==='panic'?'🤚 Cướp!':'💢 Quậy phá'} — ${E(S.seats[tgtSeat].name)}</h3><p>Chọn 1 lá ${k==='panic'?'để lấy về tay':'để bắt bỏ'}:</p><div class="opt">
        ${T.hand.length&&BG.canPlay(S,ME,sel,tgtSeat,'h')?`<div class="hb" data-tc="h">${A.back('')}<b>1 lá trên tay (ngẫu nhiên)</b></div>`:''}
        ${T.eq.filter(c=>BG.canPlay(S,ME,sel,tgtSeat,c)).map(c=>`<div class="hb" data-tc="${c}">${A.card(c,'sm')}<b>${TN(K(c))}</b></div>`).join('')}</div><p><button class="bgbtn" data-a="cancel">Thôi</button></p></div></div>`; }
    return h; }
  /* ---------- kết quả ---------- */
  function syncResult(S,ME,api){ let ov=document.getElementById('bgres'); if(S.phase!=='over'){ if(ov) ov.remove(); resKey=''; return; }
    const key=String(S.evN); if(resClosed===key){ if(ov) ov.remove(); return; } if(resKey===key&&ov) return; resKey=key; if(ov) ov.remove();
    const W=BG.winners(S); const title={law:'⭐ Luật pháp chiến thắng!',out:'🔥 Thổ phỉ chiến thắng!',ren:'🐍 Kẻ phản bội chiến thắng!'}[S.winner]; const why={law:'Cảnh sát trưởng và các Phó đã dẹp sạch Thổ phỉ và Kẻ phản bội.',out:'Cảnh sát trưởng đã gục ngã dưới tay Thổ phỉ.',ren:'Kẻ phản bội là người cuối cùng còn đứng vững.'}[S.winner];
    const rows=S.seats.map((p,i)=>{ const P=S.P[i], st=S.stats[i]; return `<tr class="${W.includes(i)?'win':''}"><td><div class="who">${A.portrait(P.ch)}<div><b>${E(p.name)}${i===ME?' (bạn)':''}</b><small>${BG.CH[P.ch].n}</small></div></div></td>
      <td><div class="who"><span class="r">${A.role(P.role)}</span>${BG_ROLE[P.role].n}</div></td><td>${P.dead?'💀':'❤️ '+P.life}</td><td>${st.dmg}</td><td>${st.kills}</td><td>${W.includes(i)?'🏆':''}</td></tr>`; }).join('');
    ov=document.createElement('div'); ov.id='bgres';
    ov.innerHTML=`<div class="rp"><button class="x" data-a="resx" title="Đóng">✕</button><h3>${title}</h3><p class="why">${why}${W.includes(ME)?' <b>Bạn thắng!</b>':ME>=0?' Bạn thua ván này.':''}</p>
      <table><tr><th>Người chơi</th><th>Vai</th><th>Máu</th><th>Gây sát thương</th><th>Hạ gục</th><th></th></tr>${rows}</table>
      <div class="bt">${api.mode()!=='client'?'<button class="bgbtn pri" data-a="again">Chơi ván mới</button>':'<span>Chờ chủ phòng bắt đầu ván mới</span>'}<button class="bgbtn" data-a="hist">Nhật ký ván</button><button class="bgbtn" data-a="resx">Xem bàn</button></div></div>`;
    root.appendChild(ov); }
  /* ---------- phóng to ---------- */
  function zoomCard(id){ let ov=document.getElementById('bgzoom'); if(!ov){ ov=document.createElement('div'); ov.id='bgzoom'; document.body.appendChild(ov); ov.addEventListener('click',()=>ov.classList.remove('on')); }
    const C=BG.CARDS[id], t=BG.TYPE[C.k]; ov.innerHTML=`<div class="zc">${A.card(id,'')}</div><div class="zi"><h3>${t.name}</h3><p>${RULE[C.k]||t.sh}</p><p><i>${t.blue?'Lá xanh: đặt trước mặt, có tác dụng lâu dài.':'Lá nâu: dùng một lần rồi bỏ.'} Chất ${BG_SUIT[C.s]} ${BG_RANK(C.r)}.</i></p></div><small>Chạm để đóng</small>`; ov.classList.add('on'); }
  function zoomChar(k){ let ov=document.getElementById('bgzoom'); if(!ov){ ov=document.createElement('div'); ov.id='bgzoom'; document.body.appendChild(ov); ov.addEventListener('click',()=>ov.classList.remove('on')); }
    const C=BG.CH[k]; ov.innerHTML=`<div class="zp">${A.portrait(k)}</div><div class="zi"><h3>${C.n}</h3><p>${C.ab}</p><p><i>Máu gốc: ${C.hp} (Cảnh sát trưởng +1)</i></p></div><small>Chạm để đóng</small>`; ov.classList.add('on'); }
  const RULE={bang:'Bắn 1 người trong tầm súng của bạn. Người đó phải đánh Trượt rồi! hoặc mất 1 máu. Mỗi lượt chỉ được bắn 1 lần (trừ Súng liên thanh).',missed:'Đánh ngay khi bị bắn để né 1 phát BANG! (kể cả Súng máy).',beer:'Hồi 1 máu (không quá máu tối đa). Khi sắp chết có thể uống ngay để thoát chết. Còn 2 người thì Bia vô tác dụng.',
    panic:'Lấy 1 lá của người ở khoảng cách 1: lá ngẫu nhiên trên tay hoặc 1 lá trước mặt họ.',cat:'Bắt bất kỳ ai bỏ 1 lá: lá ngẫu nhiên trên tay hoặc 1 lá trước mặt (không kể khoảng cách).',stage:'Rút 2 lá.',wells:'Rút 3 lá.',gatling:'Bắn mọi người khác. Mỗi người phải đánh Trượt rồi! hoặc mất 1 máu.',
    indians:'Mỗi người khác phải bỏ 1 lá BANG! hoặc mất 1 máu.',duel:'Thách 1 người bất kỳ. Người đó bỏ BANG! trước, rồi tới bạn, thay phiên nhau. Ai không bỏ được thì mất 1 máu.',store:'Lật số lá bằng số người còn sống. Từ bạn, theo chiều kim đồng hồ, mỗi người chọn 1 lá.',saloon:'Mọi người còn sống hồi 1 máu.',
    barrel:'Khi bị bắn, rút thử: ra ♥ là né được như đánh Trượt rồi!.',scope:'Bạn nhìn mọi người khác gần hơn 1.',mustang:'Mọi người khác nhìn bạn xa hơn 1.',jail:'Đặt trước mặt 1 người (không phải Cảnh sát trưởng). Đầu lượt, người đó rút thử: ra ♥ thì thoát và chơi bình thường, không thì mất lượt.',
    dyn:'Đặt trước mặt bạn. Đầu lượt rút thử: ra ♠ từ 2 đến 9 thì nổ, mất 3 máu; không thì chuyền sang người bên trái.',volc:'Súng tầm 1, được bắn bao nhiêu BANG! tùy thích mỗi lượt.',scho:'Súng tầm bắn 2.',remi:'Súng tầm bắn 3.',carb:'Súng tầm bắn 4.',winc:'Súng tầm bắn 5.'};
  function showHist(){ const api=Table.API, S=window.__S; if(!S) return; api.modal('📜 Nhật ký ván đấu',`<div class="bghist">${S.log.map((l,i)=>`<div><i>${S.log.length-i}</i>${E(l)}</div>`).join('')}</div>`,[{t:'Đóng',pri:1}]); }
  function showRole(S,ME){ const P=S.P[ME], R=BG_ROLE[P.role]; Table.API.modal('Vai của bạn: '+R.n,`<div style="text-align:center">${A.role(P.role,'').replace('<img','<img style="width:110px;height:110px"')}</div><p><b>Mục tiêu:</b> ${R.goal}.</p><p>${P.role==='sher'?'Mọi người đều biết bạn là Cảnh sát trưởng. Bạn có thêm 1 máu.':'Vai của bạn được giữ bí mật cho tới khi bạn gục ngã.'}</p>`,[{t:'Đã hiểu',pri:1}]); }
  /* ---------- toàn màn hình ---------- */
  const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function toggleFS(){ const d=document.documentElement; if(isFS()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; } const rq=d.requestFullscreen||d.webkitRequestFullscreen; if(rq){ try{ const p=rq.call(d); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } }
  /* ---------- xoè bài trên tay ---------- */
  function fan(){ const h=root&&root.querySelector('.bghand'); if(!h) return; const cs=h.querySelectorAll('.bgc'); const n=cs.length; if(n<2){ h.style.setProperty('--ov','0px'); return; }
    const cw=cs[0].getBoundingClientRect().width, W=h.clientWidth-8, need=n*cw+(n-1)*4; h.style.setProperty('--ov',need>W?((need-W)/(n-1)+4).toFixed(1)+'px':'-4px'); }
  addEventListener('resize',()=>{ clearTimeout(window.__bgrz); window.__bgrz=setTimeout(()=>{ if(window.__S&&root) render(window.__S,Table.API.me(),Table.API); },150); });
  /* ---------- vẽ ---------- */
  function render(S,ME,api){ window.__S=S; document.documentElement.classList.add('bgingame');
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="bg"></div>'; root=document.getElementById('bg'); root.addEventListener('click',onClick);
      root.addEventListener('contextmenu',e=>{ const el=e.target.closest('[data-cid],[data-zc]'); if(el){ e.preventDefault(); zoomCard(+(el.dataset.cid||el.dataset.zc)); } });
      let lp=null; document.addEventListener('touchstart',e=>{ const el=e.target.closest&&e.target.closest('#bg [data-cid]'); if(!el) return; lp=setTimeout(()=>{ lp='done'; zoomCard(+el.dataset.cid); },520); },{passive:true});
      const cancel=()=>{ if(lp&&lp!=='done') clearTimeout(lp); }; document.addEventListener('touchend',e=>{ if(lp==='done'){ e.preventDefault(); lp=null; return; } cancel(); lp=null; }); document.addEventListener('touchmove',cancel,{passive:true}); }
    if(lastEv===null) lastEv=S.evN||0;
    const P=ME>=0?S.P[ME]:null;
    // dọn trạng thái chọn không còn hợp lệ
    if(!P||S.phase!=='play'){ sel=null; mode=null; picks=[]; }
    else { if(sel!=null&&(!P.hand.includes(sel)||S.step!=='play'||S.turn!==ME)){ sel=null; if(mode==='tcard') mode=null; }
      if(mode==='discard'&&!(S.step==='discard'&&S.turn===ME)) { mode=null; picks=[]; }
      if(S.step==='discard'&&S.turn===ME&&mode!=='discard'){ mode='discard'; picks=[]; }
      if(mode==='sid'&&!(P.ch==='sid'&&(S.turn===ME||(S.pend&&S.pend.who===ME)))) { mode=null; picks=[]; }
      picks=picks.filter(id=>P.hand.includes(id)); if(S.step!=='kit') kitPick=[]; }
    const acts=BG.whoActs(S);
    const tg=(P&&sel!=null&&mode==null&&S.step==='play'&&S.turn===ME&&needsTarget(P,sel))?targetsFor(S,ME,sel):null;
    const n=S.seats.length, order=[]; if(ME>=0){ for(let k=1;k<n;k++) order.push((ME+k)%n); } else for(let k=0;k<n;k++) order.push(k);
    let h=`<div class="bgtools"><b class="ttl"><span class="tf">Bang! Miền Viễn Tây</span><span class="ts">Bang!</span></b><a href="../../index.html" title="Menu trò chơi">🏠</a><button data-tool="chat" style="${api.mode()==='local'?'display:none':''}" title="Trò chuyện trong phòng">💬<i class="cu"></i></button>
      <button data-tool="app" data-pbg-app title="Tải app">📲</button><button data-tool="acc" title="Tài khoản · Bạn bè · Online">👤</button><button data-tool="fs" title="Toàn màn hình">⛶</button><button data-a="hist" title="Nhật ký ván">📜</button><button data-tool="snd" title="Âm thanh">${SFX.on===false?'🔇':'🔊'}</button><button data-tool="rules" title="Luật chơi">📖</button></div>
      <div class="bgmain">${noteHtml(S)}`;
    { const opp=order.filter(i=>i!==ME), G=geo(opp.length); h+=`<div class="bgtable" style="height:${G.H}px;width:${G.W}px"><div class="felt" style="left:${G.sw*.42}px;right:${G.sw*.42}px;top:${G.sh*.4}px;bottom:-30px"></div>${opp.map((i,k)=>seatHtml(S,i,ME,api,acts,tg,G.pos[k],G)).join('')}${centerHtml(S,ME,api,G)}</div>`; }
    if(P){ h+=mePanel(S,ME,api,acts)+`<div class="bgbar">${barHtml(S,ME,api)}</div>`+handHtml(S,ME); }
    h+=`</div>${overlays(S,ME)}`;
    const res=document.getElementById('bgres'); if(res) res.remove();
    morph(root,h); if(res) root.appendChild(res);
    playEvents(S,ME); syncResult(S,ME,api);
    const cu=root.querySelector('.bgtools .cu'), tu=document.getElementById('tb-unread'); if(cu&&tu) cu.style.display=tu.style.display==='none'?'none':'block'; }
  function tickView(S,ME,api){ if(!root||S.phase!=='play') return; const left=Math.max(0,60-Math.floor((api.now()-S.turnAt)/1000)); root.querySelectorAll('.tmr').forEach(t=>{ const b=t.querySelector('.tms'); if(b&&b.textContent!==String(left)) b.textContent=left; t.classList.toggle('low',left<=10); }); }
  /* ---------- bấm ---------- */
  function onClick(e){ const api=Table.API, S=window.__S, ME=api.me(); if(!S) return; const P=ME>=0?S.P[ME]:null; const rr=()=>render(S,ME,api);
    const tl=e.target.closest('[data-tool]'); if(tl){ const k=tl.dataset.tool;
      if(k==='chat'){ const cb=document.getElementById('tb-chatbtn'); cb&&cb.click(); } else if(k==='app'){ window.PBG&&PBG.install(); } else if(k==='acc'){ if(window.PBG) (PBG.user?PBG.open():PBG.login()); }
      else if(k==='fs') toggleFS(); else if(k==='snd'){ const sb=document.getElementById('tb-sound'); sb&&sb.click(); tl.textContent=SFX.on===false?'🔇':'🔊'; } else if(k==='rules'){ const rb=document.getElementById('tb-rules'); rb&&rb.click(); } return; }
    const b=e.target.closest('[data-a]'); if(b){ if(b.disabled) return; SND.pop(); const a=b.dataset.a;
      if(a==='hist'){ showHist(); return; } if(a==='res'){ resClosed=''; resKey=''; syncResult(S,ME,api); return; } if(a==='resx'){ resClosed=String(S.evN); const o=document.getElementById('bgres'); o&&o.remove(); return; }
      if(a==='again'){ api.rematch(); return; }
      if(!P) return;
      if(a==='cancel'){ sel=null; mode=mode==='discard'?'discard':null; tgtSeat=null; if(mode!=='discard') picks=[]; rr(); return; }
      if(a==='end'){ sel=null; api.act({t:'end'}); return; }
      if(a==='playsel'&&sel!=null){ const id=sel; sel=null; api.act({t:'play',id}); return; }
      if(a==='discok'){ const ids=picks.slice(); picks=[]; api.act({t:'disc',ids}); return; }
      if(a==='sid'){ mode='sid'; picks=[]; sel=null; rr(); return; }
      if(a==='sidok'){ const ids=picks.slice(); mode=null; picks=[]; api.act({t:'sid',ids}); return; }
      if(a==='kitok'){ const keep=kitPick.slice(); kitPick=[]; api.act({t:'kit',keep}); return; }
      if(a==='take'){ api.act({t:'take'}); return; }
      if(a==='miss'){ const p=S.pend, need=p.need-p.got; const ms=P.hand.filter(id=>BG.isMiss(P,id)); ms.sort((x,y)=>(K(x)==='missed'?0:1)-(K(y)==='missed'?0:1)); api.act({t:'miss',ids:ms.slice(0,need)}); return; }
      if(a==='giveb'){ const bs=P.hand.filter(id=>BG.isBang(P,id)); bs.sort((x,y)=>(K(x)==='bang'?0:1)-(K(y)==='bang'?0:1)); if(bs.length) api.act({t:'giveb',id:bs[0]}); else api.toast('Bạn không có lá BANG! nào'); return; }
      return; }
    const src=e.target.closest('[data-src]'); if(src){ SND.pop(); const v=src.dataset.src; api.act({t:'src',src:v==='deck'||v==='disc'?v:+v}); return; }
    const kc=e.target.closest('[data-kit]'); if(kc){ const id=+kc.dataset.kit; if(kitPick.includes(id)) kitPick=kitPick.filter(x=>x!==id); else if(kitPick.length<2) kitPick.push(id); SND.pop(); rr(); return; }
    const pk=e.target.closest('[data-pick]'); if(pk){ api.act({t:'pick',id:+pk.dataset.pick}); return; }
    const tc=e.target.closest('[data-tc]'); if(tc&&sel!=null&&tgtSeat!=null){ const v=tc.dataset.tc; const id=sel, tg=tgtSeat; sel=null; mode=null; tgtSeat=null; api.act({t:'play',id,tg,tc:v==='h'?'h':+v}); return; }
    const tgEl=e.target.closest('[data-tg]'); if(tgEl&&sel!=null&&P){ const j=+tgEl.dataset.tg, k=K(sel);
      if(k==='panic'||k==='cat'){ tgtSeat=j; mode='tcard'; SND.pop(); rr(); return; }
      const id=sel; sel=null; api.act({t:'play',id,tg:j}); return; }
    const zc=e.target.closest('[data-zc]'); if(zc){ zoomCard(+zc.dataset.zc); return; }
    const ch=e.target.closest('[data-ch]'); if(ch){ zoomChar(ch.dataset.ch); return; }
    if(e.target.closest('[data-role]')&&P){ showRole(S,ME); return; }
    const cd=e.target.closest('.bghand [data-cid]'); if(cd&&P){ const id=+cd.dataset.cid;
      if(mode==='discard'||mode==='sid'){ const lim=mode==='sid'?2:P.hand.length-P.life; if(picks.includes(id)) picks=picks.filter(x=>x!==id); else if(picks.length<lim) picks.push(id); SND.pop(); rr(); return; }
      if(S.step==='resp'&&S.pend&&S.pend.who===ME){ zoomCard(id); return; }
      if(S.phase==='play'&&S.step==='play'&&S.turn===ME){ if(sel===id){ sel=null; rr(); return; }
        const okIds=playableIds(S,ME); if(!okIds.includes(id)){ api.toast(whyNot(S,ME,id)); return; }
        sel=id; mode=null; SND.pop(); rr(); return; }
      zoomCard(id); return; }
    if(sel!=null&&!e.target.closest('.bghand,.bgbar,.op')){ sel=null; rr(); } }
  return {render,tickView};
})();
