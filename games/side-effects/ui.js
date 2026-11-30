/* ===================== SIDE EFFECTS — GIAO DIỆN, HIỆU ỨNG, ÂM THANH ===================== */
const SEUI=(()=>{
  const V={v:0,k:''}; let root=null, sel=-1, lastEv=-1, lastGid='', snap=null, fxTimer=null, lastPhase='', lastTurn=-1;
  const $=s=>document.querySelector(s), R=(a,b)=>a+Math.random()*(b-a);
  /* CHẾ ĐỘ NHẸ cho máy yếu: tự nhận diện (ít nhân CPU, ít RAM, khung hình thấp) hoặc người chơi tự chọn */
  let fpsLow=false;
  try{ let n=0,t0=performance.now(); const f=t=>{ n++; if(t-t0<900) requestAnimationFrame(f); else fpsLow=(n/((t-t0)/1000))<40; }; requestAnimationFrame(f); }catch(e){}
  function fxMode(){ try{ return localStorage.getItem('se-fx')||'auto'; }catch(e){ return 'auto'; } }
  function lite(){ const m=fxMode(); if(m==='lite') return true; if(m==='full') return false;
    return (navigator.hardwareConcurrency||8)<=4 || (navigator.deviceMemory||8)<=2 || fpsLow || (window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }
  const Q=n=>lite()?Math.max(3,Math.round(n*.3)):n;

  /* ---------------- ÂM THANH ---------------- */
  const SND={
    give(d){ const T=(f,du,o)=>SFX.tone(f,du,o), N=(du,o)=>SFX.noise(du,o);
      T(196,1.3,{type:'sawtooth',vol:.09,slide:98}); T(207.7,1.3,{type:'sawtooth',vol:.07,slide:104}); N(1.1,{vol:.22,freq:260,type:'lowpass',sweep:90});
      if(d==='madness') for(let i=0;i<10;i++) T(R(260,900),.12,{type:'square',vol:.05,at:i*.09});
      else if(d==='despair'){ N(1.6,{vol:.16,freq:5200,q:.4,type:'highpass'}); T(110,1.6,{vol:.2,slide:80}); }
      else if(d==='depression'){ T(82,2,{vol:.3,slide:52}); T(98,2,{vol:.18,slide:60}); }
      else if(d==='tremors') for(let i=0;i<16;i++) T(R(110,150),.05,{type:'square',vol:.09,at:i*.06});
      else if(d==='gambling'){ for(let i=0;i<7;i++) T(R(1700,2600),.12,{vol:.11,at:i*.08}); T(440,.7,{type:'sawtooth',vol:.1,slide:150,at:.6}); }
      else if(d==='anxiety'){ for(let i=0;i<4;i++){ T(60,.18,{vol:.5,at:i*.42}); T(54,.15,{vol:.4,at:i*.42+.17}); } T(4200,1.6,{vol:.025}); }
      else if(d==='impotence'){ [[311,0],[293,.4],[277,.8]].forEach(a=>T(a[0],.4,{type:'sawtooth',vol:.1,slide:a[0]-14,at:a[1]})); T(262,1,{type:'sawtooth',vol:.1,slide:180,at:1.2}); }
      else if(d==='anorexia'){ N(1.8,{vol:.22,freq:380,sweep:1600,q:3}); T(147,1.8,{vol:.1}); } },
    drug(){ SFX.tone(500,.1,{slide:1000,vol:.2}); SFX.tone(1000,.08,{vol:.15,at:.1}); SFX.noise(.25,{vol:.15,freq:4000,at:.05}); setTimeout(()=>SFX.chimeSoft(),180); for(let i=0;i<5;i++) SFX.tone(R(2000,3200),.1,{vol:.06,at:.3+i*.08}); },
    ther(){ [523.25,659.25,783.99,987.77].forEach((f,i)=>SFX.tone(f,2.2,{vol:.09,attack:.45,at:i*.05})); SFX.tone(2093,1.5,{vol:.04,at:.3}); for(let i=0;i<5;i++) SFX.tone(R(1600,3000),.4,{vol:.04,at:.4+i*.22}); SFX.noise(1.2,{vol:.05,freq:900,q:.5,sweep:2600}); },
    epi(d){ SFX.noise(.12,{vol:.8,freq:6500,type:'highpass'}); SFX.noise(1.4,{vol:.7,freq:190,type:'lowpass',sweep:55}); SFX.tone(70,1,{type:'sawtooth',vol:.28,slide:30}); SFX.tone(880,.3,{type:'square',vol:.09,slide:200});
      setTimeout(()=>SND.give(d),380); },
    steal(){ SFX.tone(700,.12,{slide:300,vol:.15}); SFX.noise(.1,{vol:.2,freq:2500}); },
    win(){ SFX.fanfare(); setTimeout(()=>SFX.chime(),900); },
    pick(){ SFX.flip(); }
  };

  /* ---------------- HIỆU ỨNG ĐIỆN ẢNH ---------------- */
  function amb(d,kind){
    const D=SE.D[d], c=D?D.c:'#fff'; let h='';
    const coin=`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#ffd84a" stroke="#b8860b" stroke-width="2"/><text x="16" y="22" text-anchor="middle" font-size="16" font-weight="bold" font-family="serif" fill="#8a6a10">$</text></svg>`;
    const eye=`<svg viewBox="0 0 40 24"><ellipse cx="20" cy="12" rx="18" ry="10" fill="#fff"/><circle cx="20" cy="12" r="6" fill="#d11"/><circle cx="20" cy="12" r="2.500" fill="#000"/></svg>`;
    const petal=`<svg viewBox="0 0 20 28"><ellipse cx="10" cy="14" rx="8" ry="12" fill="#e75a9a"/></svg>`;
    const caps=`<svg viewBox="0 0 60 26"><rect x="1" y="1" width="30" height="24" rx="12" fill="#ff4f7a"/><rect x="29" y="1" width="30" height="24" rx="12" fill="#fff"/></svg>`;
    const spr=(n,svg,css)=>{ for(let i=0;i<n;i++) h+=`<i class="p" style="left:${R(0,100)}%;--d:${R(0,1.2)}s;--t:${R(1.4,2.4)}s;--s:${R(.6,1.4)};--r:${R(-200,200)}deg;--x:${R(-60,60)}px;top:${css==='up'?'100':R(-10,100)}%">${svg}</i>`; };
    if(kind==='drug'){ spr(Q(26),caps,'fall'); h+='<div class="glow" style="--c:#a8c9a0"></div>'; }
    else if(kind==='ther'){ for(let i=0;i<Q(22);i++) h+=`<i class="orb" style="left:${R(0,100)}%;--d:${R(0,1.4)}s;--t:${R(1.8,3)}s;--s:${R(.6,1.6)}"></i>`; h+='<div class="glow" style="--c:#9fd4ff"></div><div class="wave"></div>'; }
    else if(d==='madness'){ h+=`<svg class="spin" viewBox="-100 -100 200 200"><path d="${spiralPath()}" fill="none" stroke="#b58ad6" stroke-width="3"/></svg><svg class="spin r" viewBox="-100 -100 200 200"><path d="${spiralPath()}" fill="none" stroke="#a8c9a0" stroke-width="2"/></svg><div class="glow flick" style="--c:#b58ad6"></div>`; }
    else if(d==='despair'||d==='depression'){ for(let i=0;i<Q(46);i++) h+=`<i class="rain" style="left:${R(0,100)}%;--d:${R(0,1)}s;--t:${R(.5,.9)}s"></i>`; h+='<div class="dark"></div>'; }
    else if(d==='tremors'){ h+='<div class="glow" style="--c:#ffb24a"></div>'; for(let i=0;i<Q(10);i++) h+=`<b class="zig" style="top:${R(5,95)}%;left:${R(0,90)}%;--d:${R(0,.8)}s"></b>`; }
    else if(d==='gambling'){ spr(Q(24),coin,'fall'); }
    else if(d==='anxiety'){ for(let i=0;i<Q(16);i++) h+=`<i class="eye" style="left:${R(2,92)}%;top:${R(4,88)}%;--d:${R(0,1.5)}s;--s:${R(.6,1.6)}">${eye}</i>`; h+='<div class="dark"></div>'; }
    else if(d==='impotence'){ spr(Q(26),petal,'fall'); }
    else if(d==='anorexia'){ h+='<div class="tunnel"></div>'; }
    return h; }
  function spiralPath(){ let p=''; for(let t=0;t<Math.PI*2*5;t+=.2){ const r=2+t*2.7; p+=(p?'L':'M')+(r*Math.cos(t)).toFixed(1)+' '+(r*Math.sin(t)).toFixed(1); } return p; }

  function playFx(ev,S,ME){
    if(!ev||!ev.k||ev.k==='steal'){ if(ev&&ev.k==='steal') SND.steal(); return; }
    const old=document.querySelector('.sefx'); if(old) old.remove(); clearTimeout(fxTimer);
    const D=SE.D[ev.d]||{}, c=D.c||'#fff', nm=i=>Table.API.esc(S.seats[i].name), who=i=>i===ME?'Bạn':nm(i);
    let title='', sub='', cardHtml='', cls='k-'+ev.k+' d-'+ev.d;
    if(ev.k==='give'){ title='BỊ NHIỄM '+D.n.toUpperCase(); sub=`${who(ev.seat)} gieo bệnh cho ${ev.to===ME?'BẠN':nm(ev.to)}`; cardHtml=SEArt.card('d:'+ev.d); SND.give(ev.d); }
    else if(ev.k==='drug'){ title='ĐÃ ĐIỀU TRỊ'; sub=`${who(ev.seat)} dùng ${D.drug} chữa ${D.n}`; cardHtml=SEArt.psy(ev.d,true); SND.drug(); }
    else if(ev.k==='ther'){ title='CHỮA LÀNH'; sub=`${who(ev.seat)} chữa khỏi ${D.n}`; cardHtml=SEArt.card('d:'+ev.d); SND.ther(); }
    else if(ev.k==='epi'){ title='CƠN '+D.n.toUpperCase()+'!'; sub=`${ev.to===ME?'BẠN':nm(ev.to)}: ${D.epS}`; cardHtml=SEArt.card('d:'+ev.d); SND.epi(ev.d); }
    const bolt=ev.k==='epi'?`<svg class="bolt" viewBox="0 0 100 200"><path d="M60 0 18 108h30L30 200l58-100H56z" fill="#fff6a8" stroke="#fff" stroke-width="3"/></svg><div class="flash"></div>`:'';
    const d=document.createElement('div'); d.className='sefx '+cls+(ev.to===ME&&ev.k!=='drug'?' mine':''); d.style.setProperty('--c',c);
    d.innerHTML=`<div class="fxbg"></div><div class="fxamb">${amb(ev.d,ev.k)}</div>${bolt}<div class="fxcard">${cardHtml}</div><div class="fxtxt"><h2>${title}</h2><p>${sub}</p></div>`;
    document.body.appendChild(d);
    if(!lite()&&(ev.k==='epi'||ev.d==='tremors'&&ev.k==='give')){ root.classList.remove('seshake'); void root.offsetWidth; root.classList.add('seshake'); setTimeout(()=>root&&root.classList.remove('seshake'),900); }
    fxTimer=setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),500); },lite()?1700:(ev.k==='ther'?2500:2200));
  }

  /* ---------------- VẼ GIAO DIỆN ---------------- */
  function desc(c){ const k=c[0], key=c.slice(2), D=SE.D[key]; if(!D&&k!=='t'&&k!=='e') return '';
    if(k==='d') return `<b>Bệnh lý · ${D.n}</b><br>Gieo cho đối thủ đang dùng thuốc có tác dụng phụ này.<br><i>Khi lên cơn: ${D.epS}.</i>`;
    if(k==='r') return `<b>Thuốc ${D.drug}</b><br>Điều trị <b>${D.n}</b> của bạn.<br><i>Tác dụng phụ: ${D.cause.map(x=>SE.D[x].n).join(', ')||'không có'}</i>`;
    if(k==='t') return `<b>Đặc biệt · Chữa lành</b><br>Xóa 1 bệnh chưa chữa của bạn (trừ Chứng run). Chán ăn chỉ chữa được bằng lá này.`;
    return `<b>Đặc biệt · Cơn kích phát</b><br>Đánh lên 1 bệnh chưa chữa của đối thủ để kích hoạt hình phạt của nó.`; }
  function targets(S,v,c){ /* trả về {mine:Set(slot), opp:Map(seat->Set(slot)|true)} */
    const T={mine:new Set(),give:new Set(),epi:new Map()}; if(!c) return T; const k=c[0], key=c.slice(2);
    if(k==='r') S.psy[v].forEach((p,i)=>{ if(!p.tr&&p.d===key) T.mine.add(i); });
    else if(k==='t') S.psy[v].forEach((p,i)=>{ if(!p.tr&&p.d!=='tremors') T.mine.add(i); });
    else if(k==='d') S.seats.forEach((_,o)=>{ if(SE.canGive(S,v,o,key)) T.give.add(o); });
    else if(k==='e') S.seats.forEach((_,o)=>{ if(o===v) return; const s=new Set(); S.psy[o].forEach((p,i)=>{ if(!p.tr) s.add(i); }); if(s.size) T.epi.set(o,s); });
    return T; }
  function psyHtml(S,o,cls,T,changes){ return S.psy[o].map((p,i)=>{ const ch=changes[o+':'+p.d]||''; let ok=''; if(o===V.v) ok=T.mine.has(i)?' tgt':''; else if(T.epi.has(o)&&T.epi.get(o).has(i)) ok=' tgt epi'; else if(T.give.has(o)&&S.psy[o].some(q=>q.tr&&SE.D[q.d].cause.includes(V.k)&&q===p)) ok=' tgt give';
      return `<div class="pw ${ok} ${ch}" data-o="${o}" data-s="${i}">${SEArt.psy(p.d,p.tr,cls)}</div>`; }).join(''); }

  function seatPos(i,n){ /* i: 0..n-1 đối thủ, xếp theo vòng cung trên bàn */
    if(innerWidth<640){ const per=n<=3?n:Math.ceil(n/2), row=Math.floor(i/per), k=i-row*per, cnt=row?n-per:per;
      return {x:(k+.5)*100/cnt, y:row?33:12}; }
    if(n===1) return {x:50,y:14};
    const a0=Math.PI*(n>=4?0.98:0.86), a1=Math.PI*(n>=4?0.02:0.14), t=i/(n-1), a=a0+(a1-a0)*t;
    return {x:50+42*Math.cos(a), y:54-44*Math.sin(a)}; }
  function evCard(ev){ if(!ev||!ev.k) return null; if(ev.k==='give') return 'd:'+ev.d; if(ev.k==='drug') return 'r:'+ev.d; if(ev.k==='ther') return 't'; if(ev.k==='epi') return 'e'; return null; }
  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="se"></div>'; root=$('#se'); root.addEventListener('click',onClick); }
    if(S.gid!==lastGid){ lastGid=S.gid; sel=-1; lastEv=S.ev.n; snap=null; }
    const v=ME>=0?ME:0, me=S.seats[v], myTurn=ME>=0&&S.cur===ME&&S.phase!=='over', P=S.pending;
    V.v=v; document.body.classList.toggle('se-lite',lite());
    const hand=S.hand[v]; if(sel>=hand.length) sel=-1;
    const canPlay=myTurn&&S.phase==='turn'&&!P&&!S.noPlayNow&&S.plays<2;
    const selC=canPlay&&sel>=0?hand[sel]:null; V.k=selC?selC.slice(2):'';
    const T=targets(S,v,selC);
    const ch={}; const now=S.psy.map(a=>a.map(p=>p.d+(p.tr?'1':'0')));
    if(snap) S.psy.forEach((a,o)=>a.forEach(p=>{ const was=snap[o]||[]; const h0=was.includes(p.d+'0'), h1=was.includes(p.d+'1'); if(!h0&&!h1) ch[o+':'+p.d]='land'; else if(p.tr&&h0&&!h1) ch[o+':'+p.d]='heal'; else if(!p.tr&&h1&&!h0) ch[o+':'+p.d]='broke'; }));
    snap=now;
    const flag=i=>{ const s=S.skip[i]; let f=''; if(s.sit) f+='<span class="flag">nghỉ lượt</span>'; if(s.noPlay) f+='<span class="flag">không đánh</span>'; if(s.noDraw) f+='<span class="flag">không rút</span>'; return f; };
    const opps=S.seats.map((_,o)=>o).filter(o=>o!==v).sort((a,b)=>((a-v+S.n)%S.n)-((b-v+S.n)%S.n));
    let h=`<div class="sev ${S.phase==='over'?'over':''}"><div class="tbl"><div class="felt"></div>`;
    opps.forEach((o,i)=>{ const p=S.seats[o], pos=seatPos(i,opps.length), turn=S.cur===o&&S.phase!=='over', giveOk=T.give.has(o);
      h+=`<div class="seat ${turn?'turn':''} ${giveOk?'tgt give':''}" data-give="${o}" style="left:${pos.x}%;top:${pos.y}%;--sc:${p.color||'#888'}">
        <div class="sh">${api.avatar(p.name,o)}<b>${api.esc(p.name)}</b><span class="hc">${SEArt.back('tiny')}<em>${S.hand[o].length}</em></span></div>
        ${flag(o)}<div class="psyrow small">${psyHtml(S,o,'',T,ch)}</div>${turn?'<div class="turnmark">ĐANG ĐI</div>':''}${giveOk?'<div class="gv">Bấm để gieo bệnh</div>':''}</div>`; });
    /* giữa bàn */
    const showC=selC||(hand[sel]&&sel>=0?hand[sel]:null)||evCard(S.ev);
    const showTxt=selC||(sel>=0&&hand[sel])?desc(hand[sel]):(S.feed[0]?(S.feed[0].seat>=0?'<b>'+api.esc(S.seats[S.feed[0].seat].name)+'</b> ':'')+api.esc(S.feed[0].txt):'');
    let status='';
    if(S.phase==='over') status=`<div class="mid win">${api.esc(S.seats[S.winner].name)} đã chữa khỏi mọi bệnh!</div>`;
    else if(P&&P.type==='tremor') status=`<div class="mid alert">${P.seat===ME?'BẠN':api.esc(S.seats[P.seat].name)} lên cơn CHỨNG RUN, bỏ <b>${P.left}</b> lá trong 5 giây! <span class="tm" id="setm">5</span><div class="bar"><i style="animation-duration:${SE_TREM_MS}ms" data-k="${P.until}"></i></div></div>`;
    else if(P&&P.type==='anx') status=`<div class="mid alert">${api.esc(S.seats[P.target].name)} lộ bài cho ${P.seat===ME?'BẠN':api.esc(S.seats[P.seat].name)}${P.seat===ME?', chọn 1 lá để lấy':''}</div>`;
    else { const cn=api.esc(S.seats[S.cur].name); status=`<div class="mid ${myTurn?'my':''}">${myTurn?'Lượt của BẠN':'Lượt của <b>'+cn+'</b>'} · đã đánh <b>${S.plays}/2</b>${S.phase==='discard'?' · <b class="warn">bỏ bớt còn 6 lá</b>':''}${S.noPlayNow?' · <b class="warn">không được đánh (Liệt dương)</b>':''}${S.noDrawNow?' · <b class="warn">không được rút (Chán ăn)</b>':''} <span class="tm" id="setm"></span></div>`; }
    h+=`<div class="center"><div class="piles"><div class="pl"><div class="pc">${SEArt.back()}<em>${S.deck.length}</em></div><small>Bài bốc</small></div><div class="pl"><div class="pc">${S.disc.length?SEArt.card(S.disc[S.disc.length-1]):'<div class="empty"></div>'}<em>${S.disc.length}</em></div><small>Bài đã đánh</small></div></div>
      <div class="show">${showC?`<div class="shc" data-k="${showC}">${SEArt.card(showC)}</div>`:''}<div class="sht">${showTxt}</div></div></div>${status}`;
    if(P&&P.type==='anx'&&P.seat===ME) h+=`<div class="anxrow">${S.hand[P.target].map((c,i)=>`<div class="ac" data-anx="${i}">${SEArt.card(c,{cls:'hand'})}</div>`).join('')}<button class="sbtn" data-a="anxSkip">Không lấy</button></div>`;
    h+='</div>';
    /* phần của mình */
    const trem=P&&P.type==='tremor'&&P.seat===ME, disc=myTurn&&S.phase==='discard';
    h+=`<div class="seme ${myTurn?'turn':''}"><div class="mn">${api.avatar(me.name,v)}<b>${api.esc(me.name)}</b>${ME>=0?'<em>bạn</em>':'<em>đang xem</em>'}${flag(v)}<span class="hint">${selC?'Chọn mục tiêu đang phát sáng':'Bệnh của bạn'}</span></div><div class="psyrow big">${psyHtml(S,v,'',T,ch)}</div></div>`;
    h+=`<div class="sehand ${trem?'trem':''} ${disc?'disc':''}" style="--n:${hand.length}">${hand.map((c,i)=>`<div class="hc2 ${i===sel?'sel':''}" data-h="${i}" style="--i:${i}">${SEArt.card(c,{cls:'hand'})}</div>`).join('')||'<div class="mute">Tay bạn đang trống</div>'}</div>`;
    h+=`<div class="seact"><div class="inf">${disc?'Bạn có '+hand.length+' lá, bấm lá muốn bỏ để còn tối đa 6.':(myTurn&&!P?'Bấm 1 lá để xem công dụng và chọn mục tiêu. Mỗi lượt đánh tối đa 2 lá.':'Bấm vào lá bài để xem công dụng.')}</div><div class="btns">${myTurn&&S.phase==='turn'&&!P?`<button class="sbtn gold" data-a="end">${S.plays>=2||S.noPlayNow?'Kết thúc lượt':'Bỏ qua / kết thúc lượt'}</button>`:''}${S.phase==='over'?'<button class="sbtn gold" data-a="again">Chơi lại</button>':''}<button class="sbtn fxb" data-fx="1" type="button">Hiệu ứng: ${fxMode()==='auto'?'tự động':(fxMode()==='lite'?'nhẹ':'đầy đủ')}</button></div></div>
      <div class="sefeed">${S.feed.slice(0,5).map((f,k)=>`<div class="fi ${k===0?'new':''}">${f.seat>=0?`<b>${api.esc(S.seats[f.seat].name)}</b> `:''}${api.esc(f.txt)}</div>`).join('')}</div>
      <p class="senote">Trò chơi chỉ để giải trí. Các vấn đề tâm lý ngoài đời thật rất đáng được quan tâm; nếu bạn cần giúp đỡ, hãy nói chuyện với người thân hoặc chuyên gia.</p></div>`;
    root.innerHTML=h;
    if(S.ev.n!==lastEv){ const first=lastEv<0; lastEv=S.ev.n; if(!first) playFx(S.ev,S,ME); }
    if(S.phase==='over'&&lastPhase!=='over'){ setTimeout(()=>{ SND.win(); FX.confetti(innerWidth/2,innerHeight*.35,110); },900); }
    if(myTurn&&lastTurn!==S.cur+':'+S.plays&&S.plays===0&&S.phase==='turn'){ SFX.turn&&SFX.turn(); }
    lastPhase=S.phase; lastTurn=S.cur+':'+S.plays;
  }
  function tickView(S,ME,api){ const el=$('#setm'); if(!el) return; const t=api.now();
    if(S.pending&&S.pending.type==='tremor') el.textContent=Math.max(0,Math.ceil((S.pending.until-t)/1000));
    else if(S.phase!=='over') el.textContent='⏱ '+Math.max(0,60-Math.floor((t-S.turnAt)/1000))+'s'; }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const fb=e.target.closest('[data-fx]'); if(fb){ const m=fxMode(); try{ localStorage.setItem('se-fx',m==='auto'?'lite':m==='lite'?'full':'auto'); }catch(x){} render(S,ME,api); return; }
    const b=e.target.closest('[data-a]'); if(b&&!b.disabled){ SFX.flip(); const a=b.dataset.a; if(a==='again'){ api.rematch(); return; } api.act({t:a}); sel=-1; return; }
    const an=e.target.closest('[data-anx]'); if(an){ api.act({t:'anxTake',i:+an.dataset.anx}); return; }
    const h=e.target.closest('[data-h]'); if(h){ const i=+h.dataset.h, P=S.pending;
      if(P&&P.type==='tremor'&&P.seat===ME){ api.act({t:'trem',i}); SFX.flip(); return; }
      if(ME>=0&&S.cur===ME&&S.phase==='discard'){ api.act({t:'discard',i}); SFX.flip(); return; }
      sel=sel===i?-1:i; SND.pick(); render(S,ME,api); return; }
    if(ME<0||S.cur!==ME||S.phase!=='turn'||S.pending||sel<0) return; const c=S.hand[ME][sel]; if(!c) return; const k=c[0];
    const p=e.target.closest('[data-s]'), g=e.target.closest('[data-give]');
    if(p){ const o=+p.dataset.o, s=+p.dataset.s;
      if(o===ME&&k==='r'){ if(api.act({t:'drug',i:sel})) sel=-1; }
      else if(o===ME&&k==='t'){ if(api.act({t:'therapy',i:sel,slot:s})) sel=-1; }
      else if(o!==ME&&k==='e'){ if(api.act({t:'epi',i:sel,to:o,slot:s})) sel=-1; }
      else if(o!==ME&&k==='d'){ if(api.act({t:'give',i:sel,to:o})) sel=-1; } return; }
    if(g&&k==='d'){ if(api.act({t:'give',i:sel,to:+g.dataset.give})) sel=-1; } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView:(S,ME,api)=>{ window.__S=S; tickView(S,ME,api); } };
})();
