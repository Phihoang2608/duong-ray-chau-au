/* ===================== SIDE EFFECTS — GIAO DIỆN, HIỆU ỨNG, ÂM THANH ===================== */
const SEUI=(()=>{
  const V={v:0,k:''}; let root=null, sel=-1, lastEv=-1, lastGid='', snap=null, fxTimer=null, lastPhase='', lastTurn=-1, lastCur=-1, lastLens=null;
  const $=s=>document.querySelector(s), R=(a,b)=>a+Math.random()*(b-a);
  /* CHẾ ĐỘ NHẸ cho máy yếu: tự nhận diện (ít nhân CPU, ít RAM, khung hình thấp) hoặc người chơi tự chọn */
  let fpsLow=false;
  try{ let n=0,t0=performance.now(); const f=t=>{ n++; if(t-t0<900) requestAnimationFrame(f); else fpsLow=(n/((t-t0)/1000))<40; }; requestAnimationFrame(f); }catch(e){}
  function fxMode(){ try{ return localStorage.getItem('se-fx')||'auto'; }catch(e){ return 'auto'; } }
  function lite(){ const m=fxMode(); if(m==='lite') return true; if(m==='full') return false;
    return (navigator.hardwareConcurrency||8)<=4 || (navigator.deviceMemory||8)<=2 || fpsLow || (window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }
  /* điện thoại dọc hoặc ngang: cùng điều kiện với khối điện thoại trong style.css */
  const DT=()=>!!window.matchMedia&&matchMedia('(max-width:640px) and (orientation:portrait),(max-height:520px) and (orientation:landscape)').matches;
  const Q=n=>lite()?Math.max(3,Math.round(n*.3)):n;

  /* ---------------- ÂM THANH ---------------- */
  const SND={
    give(d){ if(SFX.cue&&SFX.cue('bad'))return; const T=(f,du,o)=>SFX.tone(f,du,o), N=(du,o)=>SFX.noise(du,o);
      T(196,1.3,{type:'sawtooth',vol:.09,slide:98}); T(207.7,1.3,{type:'sawtooth',vol:.07,slide:104}); N(1.1,{vol:.22,freq:260,type:'lowpass',sweep:90});
      if(d==='madness') for(let i=0;i<10;i++) T(R(260,900),.12,{type:'square',vol:.05,at:i*.09});
      else if(d==='despair'){ N(1.6,{vol:.16,freq:5200,q:.4,type:'highpass'}); T(110,1.6,{vol:.2,slide:80}); }
      else if(d==='depression'){ T(82,2,{vol:.3,slide:52}); T(98,2,{vol:.18,slide:60}); }
      else if(d==='tremors') for(let i=0;i<16;i++) T(R(110,150),.05,{type:'square',vol:.09,at:i*.06});
      else if(d==='gambling'){ for(let i=0;i<7;i++) T(R(1700,2600),.12,{vol:.11,at:i*.08}); T(440,.7,{type:'sawtooth',vol:.1,slide:150,at:.6}); }
      else if(d==='anxiety'){ for(let i=0;i<4;i++){ T(60,.18,{vol:.5,at:i*.42}); T(54,.15,{vol:.4,at:i*.42+.17}); } T(4200,1.6,{vol:.025}); }
      else if(d==='impotence'){ [[311,0],[293,.4],[277,.8]].forEach(a=>T(a[0],.4,{type:'sawtooth',vol:.1,slide:a[0]-14,at:a[1]})); T(262,1,{type:'sawtooth',vol:.1,slide:180,at:1.2}); }
      else if(d==='anorexia'){ N(1.8,{vol:.22,freq:380,sweep:1600,q:3}); T(147,1.8,{vol:.1}); } },
    drug(){ if(SFX.cue&&SFX.cue('ding'))return; SFX.tone(500,.1,{slide:1000,vol:.2}); SFX.tone(1000,.08,{vol:.15,at:.1}); SFX.noise(.25,{vol:.15,freq:4000,at:.05}); setTimeout(()=>SFX.chimeSoft(),180); for(let i=0;i<5;i++) SFX.tone(R(2000,3200),.1,{vol:.06,at:.3+i*.08}); },
    ther(){ if(SFX.cue&&SFX.cue('magic'))return; [523.25,659.25,783.99,987.77].forEach((f,i)=>SFX.tone(f,2.2,{vol:.09,attack:.45,at:i*.05})); SFX.tone(2093,1.5,{vol:.04,at:.3}); for(let i=0;i<5;i++) SFX.tone(R(1600,3000),.4,{vol:.04,at:.4+i*.22}); SFX.noise(1.2,{vol:.05,freq:900,q:.5,sweep:2600}); },
    epi(d){ if(SFX.cue&&SFX.cue('boom'))return; SFX.noise(.12,{vol:.8,freq:6500,type:'highpass'}); SFX.noise(1.4,{vol:.7,freq:190,type:'lowpass',sweep:55}); SFX.tone(70,1,{type:'sawtooth',vol:.28,slide:30}); SFX.tone(880,.3,{type:'square',vol:.09,slide:200});
      setTimeout(()=>SND.give(d),380); },
    steal(){ if(SFX.cue&&SFX.cue('steal'))return; SFX.tone(700,.12,{slide:300,vol:.15}); SFX.noise(.1,{vol:.2,freq:2500}); },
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

  /* hiệu ứng đánh bài: lá bay từ người đánh -> giữa bàn (dừng lại cho mọi người thấy) -> tới mục tiêu */
  function rc(sel){ const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(); return r.width||r.height?r:null; }
  let selRc=null, selAt=0;
  function remSel(){ const e=document.querySelector('#se .hc2.sel'); if(e){ selRc=e.getBoundingClientRect(); selAt=performance.now(); } }
  function seatRc(i,ME){ return i===ME?((selRc&&performance.now()-selAt<2500)?selRc:(rc('#se .sehand')||rc('#se .seme'))):(rc(`#se .seat[data-give="${i}"]`)||rc('#se .tbl')); }
  function psyRc(i,ME,d){ const sel=i===ME?'#se .seme':`#se .seat[data-give="${i}"]`; return rc(`${sel} .pw[data-d="${d}"]`)||rc(`${sel} .psyrow`)||rc(sel); }
  function playFx(ev,S,ME){
    if(!ev||!ev.k) return;
    const D=SE.D[ev.d]||{}, c=D.c||'#e8c36a', nm=i=>Table.API.esc(S.seats[i].name), who=i=>i===ME?'Bạn':nm(i);
    const old=document.querySelectorAll('.flyc,.flyl,.flyg,.flyb,.flyf,.flyd'); old.forEach(x=>x.remove()); clearTimeout(fxTimer);
    let key=evCard(ev), from, to, label='', back=false, tgt=ev.to!=null?ev.to:ev.seat;
    if(ev.k==='steal'){ SND.steal(); back=true; from=seatRc(ev.to,ME); to=seatRc(ev.seat,ME); label=`${who(ev.seat)} lấy 1 lá của ${who(ev.to)}`; }
    else if(ev.k==='give'){ SND.give(ev.d); from=seatRc(ev.seat,ME); to=psyRc(ev.to,ME,ev.d); label=`${who(ev.seat)} gieo ${D.n} cho ${who(ev.to)}`; }
    else if(ev.k==='drug'){ SND.drug(); from=seatRc(ev.seat,ME); to=psyRc(ev.seat,ME,ev.d); label=`${who(ev.seat)} dùng thuốc ${D.drug}`; }
    else if(ev.k==='ther'){ SND.ther(); from=seatRc(ev.seat,ME); to=psyRc(ev.seat,ME,ev.d); label=`${who(ev.seat)} chữa khỏi ${D.n}`; }
    else if(ev.k==='epi'){ setTimeout(()=>SND.epi(ev.d),1050); from=seatRc(ev.seat,ME); to=psyRc(ev.to,ME,ev.d); label=`Cơn ${D.n}! ${who(ev.to)}: ${D.epS}`; }
    else return;
    const mid=rc('#se .tbl'); if(!from||!to||!mid) return;
    const W=innerWidth<640||DT()?58:84, cx=r=>r.left+r.width/2-W/2, cy=r=>r.top+r.height/2-W*.75;
    const el=document.createElement('div'); el.className='flyc'; el.style.cssText=`width:${W}px;--c:${c}`;
    el.innerHTML=back?SEArt.back():(key==='t'||key==='e'?SEArt.card(key):SEArt.card(key,{nobadge:0}));
    document.body.appendChild(el);
    const sc=1.35, T=1250, P=(r,s,o)=>`translate(${cx(r)}px,${cy(r)}px) scale(${s}) rotate(${o||0}deg)`;
    const mx=mid.left+mid.width*.5, my=mid.top+mid.height*.52, Pm=`translate(${mx-W/2}px,${my-W*.75}px) scale(${sc}) rotate(0deg)`;
    el.animate([{transform:P(from,.6,-8),opacity:.2,offset:0},{transform:Pm,opacity:1,offset:.3},{transform:Pm,opacity:1,offset:.62},{transform:P(to,.7,4),opacity:.95,offset:.93},{transform:P(to,.55,0),opacity:0,offset:1}],{duration:T,easing:'cubic-bezier(.3,.7,.3,1)',fill:'both'});
    const g=document.createElement('div'); g.className='flyg'; g.style.cssText=`left:${mx}px;top:${my}px;--c:${c}`; document.body.appendChild(g);
    const l=document.createElement('div'); l.className='flyl'; l.style.cssText=`left:${mx}px;top:${my+W*.75*sc+10}px;--c:${c}`; l.textContent=label; document.body.appendChild(l);
    if(DT()){ const h=l.offsetHeight, w=l.offsetWidth; l.style.top=Math.min(my+W*.75*sc+10,innerHeight-h-4)+'px'; l.style.left=Math.max(w/2+4,Math.min(innerWidth-w/2-4,mx))+'px'; }
    fxTimer=setTimeout(()=>{ el.remove(); g.remove(); l.remove(); },T+80);
    if(ev.k==='epi') setTimeout(()=>epiHit(ev,S,ME,D,c),Math.round(T*.86)); 
  }
  /* cơn kích phát: sét đánh vào lá bệnh, viền khung người bị theo màu bệnh, hiện mô tả */
  function epiHit(ev,S,ME,D,c){
    const slot=psyRc(ev.to,ME,ev.d), frame=ev.to===ME?rc('#se .seme'):rc(`#se .seat[data-give="${ev.to}"]`); if(!slot) return;
    const add=(cls,html,css,ms)=>{ const e=document.createElement('div'); e.className=cls; e.style.cssText=css; if(html) e.innerHTML=html; document.body.appendChild(e); setTimeout(()=>e.remove(),ms); return e; };
    const BW=90, bx=slot.left+slot.width/2-BW/2, by=Math.max(54,slot.top-150), H=slot.top+slot.height*.55-by, cxm=BW/2;
    const jag=(x0,y0,x1,y1,n,amp)=>{ let p=`M${x0.toFixed(1)} ${y0.toFixed(1)}`; for(let i=1;i<n;i++){ const t=i/n; p+=`L${(x0+(x1-x0)*t+R(-amp,amp)).toFixed(1)} ${(y0+(y1-y0)*t).toFixed(1)}`; } return p+`L${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    const main=jag(cxm+R(-14,14),0,cxm,H,8,12);
    const st=(w,col,o)=>`<path d="${main}" fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    add('flyb',`<svg viewBox="0 0 ${BW} ${H.toFixed(0)}" width="${BW}" height="${H.toFixed(0)}">${st(11,c,.25)}${st(6,c,.5)}${st(3,'#fff',.6)}${st(1.6,'#fff',1)}</svg>`,`left:${bx}px;top:${by}px;width:${BW}px;height:${H}px;--c:${c}`,950);
    add('flyb fl',``,`left:${slot.left-8}px;top:${slot.top-8}px;width:${slot.width+16}px;height:${slot.height+16}px;--c:${c}`,950);
    if(frame){ add('flyf',``,`left:${frame.left-3}px;top:${frame.top-3}px;width:${frame.width+6}px;height:${frame.height+6}px;--c:${c}`,3200);
      const w=Math.min(frame.width-12,320), sh=DT()?rc('#se .show'):null; /* điện thoại: đặt lên ô mô tả, không che lá bài nào */
      add('flyd',`<b>${ev.to===ME?'BẠN':Table.API.esc(S.seats[ev.to].name)} · ${D.n}</b><span>${D.epS}</span>`,sh?`left:${sh.left}px;top:${sh.top}px;width:${sh.width}px;--c:${c}`:`left:${frame.left+frame.width/2-w/2}px;top:${Math.max(60,Math.min(innerHeight-70,frame.bottom+8))}px;width:${w}px;--c:${c}`,3200); } }
  /* phóng to một lá bệnh để đọc (cả của đối thủ) */
  function zoomPsy(S,o,i){ const p=S.psy[o]&&S.psy[o][i]; if(!p) return; let z=document.getElementById('sezoom'); if(!z){ z=document.createElement('div'); z.id='sezoom'; z.addEventListener('click',()=>z.classList.remove('on')); document.body.appendChild(z); }
    const owner=Table.API.esc(S.seats[o].name), D=SE.D[p.d];
    z.innerHTML=`<div class="zbox"><div class="zc">${SEArt.psy(p.d,p.tr)}</div><div class="zt"><div class="zo">${owner} · ${p.tr?'đã điều trị':'đang mắc'}</div><div class="sht">${desc('d:'+p.d)}${p.tr&&D.drug?`<hr>${desc('r:'+p.d)}`:''}</div></div><small>Chạm để đóng</small></div>`; z.classList.add('on'); }

  /* ---------------- VẼ GIAO DIỆN ---------------- */
  /* xuất ra để kiểm thử tự động đọc được nội dung mô tả */
  function desc(c){ const k=c[0], key=c.slice(2), D=SE.D[key]; if(!D&&k!=='t'&&k!=='e') return '';
    const lg=(d,kind,t)=>`<div class="lg">${SEArt.em(d,kind)}<span>${t}</span></div>`;
    if(k==='d'){ const cul=SE.K.filter(y=>SE.D[y].cause.includes(key));
      /* Chứng run là bệnh DUY NHẤT lá Chữa lành không xoá được (xem luật 'therapy' trong game.js),
         nên phải ghi rõ ngay trong mô tả, nếu không người chơi đánh lá Chữa lành vào sẽ không hiểu vì sao hỏng. */
      const noTher = key==='tremors';
      return `<b>Bệnh · ${D.n}</b>`
        + `<div class="lg2"><i class="k">Cách chữa</i> ${D.drug?'<b>Thuốc '+D.drug+'</b>':'chỉ bằng lá <b>Chữa lành</b>'}</div>`
        + (noTher ? `<div class="lg2 bad">Lá <b>Chữa lành</b> KHÔNG chữa được bệnh này</div>`
                  : (D.drug ? `<div class="lg2">Hoặc dùng lá <b>Chữa lành</b></div>` : ''))
        + (cul.length ? `<div class="lg2"><i class="k">Gieo được cho ai</i> người đang dùng:</div>`+cul.map(y=>lg(y,'','Thuốc '+(SE.D[y].drug||SE.D[y].n))).join('') : `<div class="lg2"><i class="k">Gieo được cho ai</i> không gieo được cho ai</div>`)
        + `<div class="lg2"><i class="k">Khi lên cơn</i> ${D.epS}</div>`; }
    if(k==='r') return `<b>Thuốc ${D.drug}</b>`
        + `<div class="lg2"><i class="k">Dùng để chữa</i> bệnh <b>${D.n}</b></div>`
        + (D.cause.length ? `<div class="lg2 bad"><i class="k">Tác dụng phụ</i> đang dùng thuốc này thì người khác gieo được cho bạn:</div>`+D.cause.map(y=>lg(y,'',SE.D[y].n)).join('') : `<div class="lg2">Không có tác dụng phụ</div>`);
    if(k==='t') return `<b>Chữa lành</b>`
        + `<div class="lg2"><i class="k">Tác dụng</i> xoá hẳn 1 bệnh của bạn</div>`
        + `<div class="lg2 bad"><i class="k">Không dùng được</i> cho bệnh <b>Chứng run</b></div>`
        + `<div class="lg2">Bệnh <b>Chán ăn</b> chỉ chữa được bằng lá này</div>`;
    return `<b>Cơn kích phát</b>`
        + `<div class="lg2"><i class="k">Tác dụng</i> đánh lên 1 bệnh CHƯA chữa của đối thủ để bắt họ chịu phạt</div>`
        + `<div class="lg2">Phạt gì thì xem dòng “Khi lên cơn” của bệnh đó</div>`; }
  try{ window.__SEDESC=desc; }catch(e){}
  function targets(S,v,c){ /* trả về {mine:Set(slot), opp:Map(seat->Set(slot)|true)} */
    const T={mine:new Set(),give:new Set(),epi:new Map()}; if(!c) return T; const k=c[0], key=c.slice(2);
    if(k==='r') S.psy[v].forEach((p,i)=>{ if(!p.tr&&p.d===key) T.mine.add(i); });
    else if(k==='t') S.psy[v].forEach((p,i)=>{ if(!p.tr&&p.d!=='tremors') T.mine.add(i); });
    else if(k==='d') S.seats.forEach((_,o)=>{ if(SE.canGive(S,v,o,key)) T.give.add(o); });
    else if(k==='e') S.seats.forEach((_,o)=>{ if(o===v) return; const s=new Set(); S.psy[o].forEach((p,i)=>{ if(!p.tr) s.add(i); }); if(s.size) T.epi.set(o,s); });
    return T; }
  function okCard(S,v,c){ const T=targets(S,v,c); return T.mine.size>0||T.give.size>0||T.epi.size>0; }
  function psyHtml(S,o,cls,T,changes){ return S.psy[o].map((p,i)=>{ const ch=changes[o+':'+p.d]||''; let ok=''; if(o===V.v) ok=T.mine.has(i)?' tgt':''; else if(T.epi.has(o)&&T.epi.get(o).has(i)) ok=' tgt epi'; else if(T.give.has(o)&&S.psy[o].some(q=>q.tr&&SE.D[q.d].cause.includes(V.k)&&q===p)) ok=' tgt give';
      return `<div class="pw ${ok} ${ch}" data-o="${o}" data-s="${i}" data-d="${p.d}">${SEArt.psy(p.d,p.tr,cls)}</div>`; }).join(''); }

  function seatPos(i,n){ /* i: 0..n-1 đối thủ, xếp theo vòng cung trên bàn */
    if(innerWidth<640){ const per=n<=3?n:Math.ceil(n/2), row=Math.floor(i/per), k=i-row*per, cnt=row?n-per:per;
      return {x:(k+.5)*100/cnt, y:row?33:12}; }
    if(n===1) return {x:50,y:14};
    { const a0=n===2?0.78:0.9, a=Math.PI*(a0-(2*a0-1)*i/(n-1)); return {x:50+36*Math.cos(a), y:50-38*Math.sin(a)}; }
    const a0=Math.PI*(n>=4?0.98:0.86), a1=Math.PI*(n>=4?0.02:0.14), t=i/(n-1), a=a0+(a1-a0)*t;
    return {x:50+42*Math.cos(a), y:54-44*Math.sin(a)}; }
  function evCard(ev){ if(!ev||!ev.k) return null; if(ev.k==='give') return 'd:'+ev.d; if(ev.k==='drug') return 'r:'+ev.d; if(ev.k==='ther') return 't'; if(ev.k==='epi') return 'e'; return null; }
  /* chuyển lượt: khung thông báo + hiệu ứng rút bài */
  function turnFx(S,ME,prev,evDelay,drawn){
    const nm=i=>Table.API.esc(S.seats[i].name), mine=ME>=0&&S.cur===ME, cur=S.cur;
    setTimeout(()=>{
      document.querySelectorAll('.turnbn').forEach(x=>x.remove());
      const b=document.createElement('div'); b.className='turnbn'+(mine?' me':'');
      b.innerHTML=(prev>=0&&prev!==cur?`<small>${prev===ME?'Bạn':nm(prev)} đã kết thúc lượt</small>`:'')+`<b>${mine?'Đến lượt bạn!':'Lượt của '+nm(cur)}</b>`+(drawn>0?`<small>${mine?'Bạn':nm(cur)} rút ${drawn} lá bài</small>`:'');
      document.body.appendChild(b); setTimeout(()=>b.remove(),mine?1900:1500);
      if(DT()){ const m=rc('#se .tbl>.mid'); if(m){ b.style.left=(m.left+m.width/2)+'px'; b.style.top=(m.top+m.height/2)+'px'; } }
      if(drawn>0) setTimeout(()=>{
        const deck=rc('#se .piles .pc'), to=cur===ME?(rc('#se .sehand')||rc('#se .seme')):rc(`#se .seat[data-give="${cur}"]`); if(!deck||!to) return;
        const W=innerWidth<640?44:64, pos=r=>`translate(${r.left+r.width/2-W/2}px,${r.top+r.height/2-W*.75}px)`;
        for(let k=0;k<drawn;k++){ const el=document.createElement('div'); el.className='flyc drawc'; el.style.cssText=`width:${W}px`; el.innerHTML=SEArt.back(); document.body.appendChild(el);
          const dx=(k-(drawn-1)/2)*36;
          el.animate([{transform:pos(deck)+' scale(1)',opacity:1,offset:0},{transform:pos(to)+` translateX(${dx}px) scale(.9) rotate(${k?6:-6}deg)`,opacity:1,offset:.85},{transform:pos(to)+` translateX(${dx}px) scale(.7)`,opacity:0,offset:1}],{duration:650,delay:k*220,easing:'cubic-bezier(.3,.7,.3,1)',fill:'both'});
          setTimeout(()=>el.remove(),650+k*220+80); }
      },mine?650:350);
    },evDelay);
  }
  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="se"></div>'; root=$('#se'); root.addEventListener('click',onClick); }
    if(S.gid!==lastGid){ lastGid=S.gid; sel=-1; lastEv=S.ev.n; snap=null; lastCur=-1; lastLens=null; }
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
    Oval.use('side');
    let h=`<div class="sev ${S.phase==='over'?'over':''}"><div class="tbl o${S.n-1}${sel>=0&&hand[sel]?' chon':''}" style="--n:${S.n-1}"><div class="felt"></div>`;
    opps.forEach((o,i)=>{ const p=S.seats[o], pos=seatPos(i,opps.length), turn=S.cur===o&&S.phase!=='over', giveOk=T.give.has(o);
      h+=`<div class="seat ${turn?'turn':''} ${giveOk?'tgt give':''}" data-give="${o}" style="left:${pos.x}%;top:${pos.y}%;--sc:${p.color||'#888'}">
        <div class="sh">${api.avatar(p.name,o)}<b>${api.esc(p.name)}</b><span class="hc">${SEArt.back('tiny')}<em>${S.hand[o].length}</em></span></div>
        ${flag(o)}<div class="psyrow small">${psyHtml(S,o,'',T,ch)}</div>${turn?'<div class="turnmark">ĐANG ĐI</div>':''}${giveOk?'<div class="gv">Bấm để gieo bệnh</div>':''}</div>`; });
    /* giữa bàn */
    const showC=selC||(hand[sel]&&sel>=0?hand[sel]:null)||evCard(S.ev);
    const showTxt=selC||(sel>=0&&hand[sel])?desc(hand[sel]):(S.feed[0]?(S.feed[0].seat>=0?'<b>'+api.esc(S.seats[S.feed[0].seat].name)+'</b> ':'')+api.esc(S.feed[0].txt):'');
    let status='';
    if(S.phase==='over') status=`<div class="mid win">${api.esc(S.seats[S.winner].name)} đã chữa khỏi mọi bệnh!</div>`;
    else if(P&&P.type==='tremor') status=`<div class="mid alert">${P.seat===ME?'BẠN':api.esc(S.seats[P.seat].name)} lên cơn CHỨNG RUN, bỏ <b>${P.left}</b> lá<span class="dai"> trong 5 giây!</span> <span class="tm" id="setm">5</span><div class="bar"><i style="animation-duration:${SE_TREM_MS}ms" data-k="${P.until}"></i></div></div>`;
    else if(P&&P.type==='anx') status=`<div class="mid alert">${api.esc(S.seats[P.target].name)} lộ bài cho ${P.seat===ME?'BẠN':api.esc(S.seats[P.seat].name)}${P.seat===ME?', chọn 1 lá để lấy':''}</div>`;
    else { const cn=api.esc(S.seats[S.cur].name); status=`<div class="mid ${myTurn?'my':''}">${myTurn?'Lượt của BẠN':'Lượt của <b>'+cn+'</b>'} <span class="dd ${S.phase==='discard'||S.noPlayNow?'dai':''}">· đã đánh <b>${S.plays}/2</b></span>${S.phase==='discard'?' · <b class="warn">bỏ bớt còn 6 lá</b>':''}${S.noPlayNow?' · <b class="warn">không được đánh<span class="dai"> (Liệt dương)</span></b>':''}${S.noDrawNow?' · <b class="warn">không được rút<span class="dai"> (Chán ăn)</span></b>':''} <span class="tm" id="setm"></span></div>`; }
    h+=`<div class="center"><div class="piles"><div class="pl"><div class="pc">${SEArt.back()}<em>${S.deck.length}</em></div><small>Bài bốc</small></div><div class="pl"><div class="pc">${S.disc.length?SEArt.card(S.disc[S.disc.length-1]):'<div class="empty"></div>'}<em>${S.disc.length}</em></div><small>Bài đã đánh</small></div></div>
      <div class="show">${showC?`<div class="shc" data-k="${showC}">${SEArt.card(showC)}</div>`:''}<div class="sht">${showTxt}</div></div></div>${status}`;
    if(P&&P.type==='anx'&&P.seat===ME) h+=`<div class="anxrow">${S.hand[P.target].map((c,i)=>`<div class="ac" data-anx="${i}">${SEArt.card(c,{cls:'hand'})}</div>`).join('')}<button class="sbtn" data-a="anxSkip">Không lấy</button></div>`;
    h+='</div>';
    /* phần của mình */
    const trem=P&&P.type==='tremor'&&P.seat===ME, disc=myTurn&&S.phase==='discard';
    h+=`<div class="seme ${myTurn?'turn':''}"><div class="mn">${api.avatar(me.name,v)}<b>${api.esc(me.name)}</b>${ME>=0?'<em>bạn</em>':''}${flag(v)}<span class="hint">${selC?'Chọn mục tiêu đang phát sáng':(ME>=0?'Bệnh của bạn':'Các bệnh cần chữa')}</span></div><div class="psyrow big" style="--k:${S.psy[v].length}">${psyHtml(S,v,'',T,ch)}</div></div>`;
    h+=`<div class="sehand ${trem?'trem':''} ${disc?'disc':''}" style="--n:${hand.length}">${hand.map((c,i)=>`<div class="hc2 ${i===sel?'sel':''} ${canPlay&&okCard(S,v,c)?'ok':''}" data-h="${i}" style="--i:${i}">${ME<0&&S.phase!=='over'?SEArt.back('hand'):SEArt.card(c,{cls:'hand'})}</div>`).join('')||'<div class="mute">Tay bạn đang trống</div>'}</div>`;
    h+=`<div class="seact"><div class="inf">${disc?'Bạn có '+hand.length+' lá, bấm lá muốn bỏ để còn tối đa 6.':(myTurn&&!P?'Bấm 1 lá để xem công dụng và chọn mục tiêu.<span class="inf2"> Mỗi lượt đánh tối đa 2 lá.</span>':'Bấm vào lá bài để xem công dụng.')}</div><div class="btns">${myTurn&&S.phase==='turn'&&!P?`<button class="sbtn gold" data-a="end">${S.plays>=2||S.noPlayNow?'Kết thúc lượt':'Bỏ qua / kết thúc lượt'}</button>`:''}${S.phase==='over'?'<button class="sbtn gold" data-a="again">Chơi lại</button>':''}<button class="sbtn fxb" data-fx="1" type="button">Hiệu ứng: ${fxMode()==='auto'?'tự động':(fxMode()==='lite'?'nhẹ':'đầy đủ')}</button></div></div>
      <div class="sefeed">${S.feed.slice(0,5).map((f,k)=>`<div class="fi ${k===0?'new':''}">${f.seat>=0?`<b>${api.esc(S.seats[f.seat].name)}</b> `:''}${api.esc(f.txt)}</div>`).join('')}</div>
      <p class="senote">Trò chơi chỉ để giải trí. Các vấn đề tâm lý ngoài đời thật rất đáng được quan tâm; nếu bạn cần giúp đỡ, hãy nói chuyện với người thân hoặc chuyên gia.</p></div>`;
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Bệnh', rowsTitle:'Số bệnh đã chữa', rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.psy[i].filter(x=>x.tr).length+'/'+S.psy[i].length, i===ME]), log:S.feed.map(f=>(f.seat>=0&&S.seats[f.seat]?S.seats[f.seat].name+' ':'')+String(f.txt||'').replace(/<[^>]*>/g,''))});
    const evNew=S.ev.n!==lastEv;
    if(evNew){ const first=lastEv<0; lastEv=S.ev.n; if(!first) playFx(S.ev,S,ME); }
    if(S.phase!=='over'&&lastCur>=0&&S.cur!==lastCur&&lastLens){ turnFx(S,ME,lastCur,evNew?1500:150,S.hand[S.cur].length-lastLens[S.cur]); }
    if(S.phase!=='over'){ lastCur=S.cur; } lastLens=S.hand.map(h=>h.length);
    if(S.phase==='over'&&lastPhase!=='over'){ setTimeout(()=>{ SND.win(); FX.confetti(innerWidth/2,innerHeight*.35,110); },900); }
    if(myTurn&&lastTurn!==S.cur+':'+S.plays&&S.plays===0&&S.phase==='turn'){ SFX.turn&&SFX.turn(); }
    lastPhase=S.phase; lastTurn=S.cur+':'+S.plays;
  }
  function tickView(S,ME,api){ const el=$('#setm'); if(!el) return; const t=api.now();
    if(S.pending&&S.pending.type==='tremor') el.textContent=Math.max(0,Math.ceil((S.pending.until-t)/1000));
    else if(S.phase!=='over') el.textContent='⏱ '+Math.max(0,60-Math.floor((t-S.turnAt)/1000))+'s'; }
  /* khung thông tin khi rê chuột vào lá bài */
  let tip=null;
  function tipShow(el,html){ if(!tip){ tip=document.createElement('div'); tip.id='setip'; document.body.appendChild(tip); } tip.innerHTML=html; tip.classList.add('on');
    const r=el.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight; let x=r.left+r.width/2-w/2, y=r.top-h-10; if(y<56) y=r.bottom+10; x=Math.max(8,Math.min(innerWidth-w-8,x)); y=Math.max(56,Math.min(innerHeight-h-8,y)); tip.style.left=x+'px'; tip.style.top=y+'px'; }
  function tipHide(){ if(tip) tip.classList.remove('on'); }
  /* chạm tay cũng sinh ra 'mouseover' (nhất là khi nhấn giữ), khung chữ sẽ nằm lì trên bài: chỉ hiện với chuột thật */
  let tay=false; ['pointerdown','pointerover'].forEach(k=>document.addEventListener(k,e=>{ tay=!!e.pointerType&&e.pointerType!=='mouse'; if(tay) tipHide(); },true));
  document.addEventListener('mouseover',e=>{ const S=window.__S; if(tay||!S||!root||!e.target.closest) return; const h=e.target.closest('#se [data-h]'), p=e.target.closest('#se .pw');
    if(h){ const c=S.hand[Table.API.me()>=0?Table.API.me():0][+h.dataset.h]; if(c) tipShow(h,desc(c)); return; }
    if(p){ const pp=S.psy[+p.dataset.o]&&S.psy[+p.dataset.o][+p.dataset.s]; if(pp) tipShow(p,desc('d:'+pp.d)+(pp.tr?'<hr>Đã điều trị bằng <b>Thuốc '+SE.D[pp.d].drug+'</b>':'')); return; }
    tipHide(); });
  document.addEventListener('mouseleave',tipHide); document.addEventListener('click',()=>{ if(matchMedia('(hover:none)').matches) tipHide(); },true);
  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const fb=e.target.closest('[data-fx]'); if(fb){ const m=fxMode(); try{ localStorage.setItem('se-fx',m==='auto'?'lite':m==='lite'?'full':'auto'); }catch(x){} render(S,ME,api); return; }
    const b=e.target.closest('[data-a]'); if(b&&!b.disabled){ SFX.flip(); const a=b.dataset.a; if(a==='again'){ api.rematch(); return; } api.act({t:a}); sel=-1; return; }
    const an=e.target.closest('[data-anx]'); if(an){ api.act({t:'anxTake',i:+an.dataset.anx}); return; }
    const h=e.target.closest('[data-h]'); if(h){ const i=+h.dataset.h, P=S.pending;
      if(P&&P.type==='tremor'&&P.seat===ME){ api.act({t:'trem',i}); SFX.flip(); return; }
      if(ME>=0&&S.cur===ME&&S.phase==='discard'){ api.act({t:'discard',i}); SFX.flip(); return; }
      sel=sel===i?-1:i; SND.pick(); render(S,ME,api); return; }
    if(sel>=0) remSel();
    const zw=e.target.closest('.pw'); if(zw&&!zw.classList.contains('tgt')){ zoomPsy(S,+zw.dataset.o,+zw.dataset.s); return; }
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
