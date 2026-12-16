/* ===================== GIAO DIỆN CỜ CÁ NGỰA ===================== */
const CNUI=(()=>{
  let root=null, main=null, dice=null, fx=null, kickHide=null, lastSeq=-1, lastOver=false, autoT=null, rollT=null, rollEnd=0, rollId=0, first=true, disp=null, walk=null, walkT=null;
  // 52 ô vòng ngoài trên lưới 15×15, bắt đầu từ ô xuất phát của góc dưới trái
  const PATH=(()=>{ const p=[]; const seg=(x0,y0,dx,dy,n)=>{ for(let k=0;k<n;k++) p.push([x0+dx*k,y0+dy*k]); };
    seg(6,13,0,-1,5); seg(5,8,-1,0,6); seg(0,7,0,0,1); seg(0,6,1,0,6); seg(6,5,0,-1,6); seg(7,0,0,0,1); seg(8,0,0,1,6); seg(9,6,1,0,6); seg(14,7,0,0,1); seg(14,8,-1,0,6); seg(8,9,0,1,6); seg(7,14,0,0,1); seg(6,14,0,0,1); return p; })();
  const HOME=[k=>[7,13-k],k=>[1+k,7],k=>[7,1+k],k=>[13-k,7]];
  const STC=[[3,12],[3,3],[12,3],[12,12]];                       // tâm chuồng (đơn vị ô)
  const SPOT=[[-1.25,-1.05],[1.25,-1.05],[-1.25,1.25],[1.25,1.25]];
  const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const die=(v,cls)=>`<div class="cn-d ${cls||''} v${v}">${[0,1,2,3,4,5,6,7,8].map(k=>`<i class="${v&&PIPS[v].includes(k)?'p':''}"></i>`).join('')}</div>`;
  const two=(a,b,cls)=>`<div class="cn-two">${die(a,cls)}${die(b,cls)}</div>`, rnd=()=>1+Math.floor(Math.random()*6);
  let pickH=-1;
  const HORSE=(c,cls)=>`<svg class="${cls||''}" viewBox="0 0 40 54" aria-hidden="true"><ellipse cx="20" cy="49.5" rx="15" ry="4" fill="rgba(0,0,0,.28)"/>
    <path d="M7.5 47.5c0-3 2.6-4.6 4.6-7.2 2.3-3 2.6-6.6 1.9-10.3-2.6.9-5.4 3.2-8 2.2-2.3-.9-2.3-3.7-.6-5.7l7.3-8.6c-.2-3.6.8-7.2 3.3-9.8l2.5 4.300c8.2.3 14.2 6.8 14.2 16.2 0 7.2-3.3 10.8-3.3 14.3 0 2.3 3.2 2.7 3.2 4.600z" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M19.5 9.500c6.5 1 10.5 6.5 10.5 13.5 0 5-1.8 8.5-2.8 11.5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>
    <rect x="5" y="45.5" width="30" height="5.5" rx="2.7" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3"/>
    <circle cx="14.5" cy="19" r="1.5" fill="#fff"/><circle cx="14.3" cy="19.2" r=".700" fill="#111"/><path d="M6.5 28.500l2-1" stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linecap="round"/></svg>`;
  function xy(S,seat,h,pp){ const q=S.quad[seat], p=pp===undefined?S.horses[seat][h]:pp;
    if (p<0){ return [STC[q][0]+SPOT[h][0]-.5, STC[q][1]+SPOT[h][1]-.5]; }
    if (p<=50) return PATH[CN.abs(q,p)]; return HOME[q](p-51); }
  function rattle(ms){ try{ const hit=(v,f)=>{ if(SFX.noise) SFX.noise(.045,{vol:v,freq:f,sweep:Math.max(300,f-900),q:2.2}); else SFX.clack(2); }; let t=0, g=55;
      while(t<ms-260){ const tt=t; setTimeout(()=>hit(.22+Math.random()*.2,2200+Math.random()*2200),tt); t+=g+Math.random()*45; g*=1.07; }
      [0,110,190].forEach((d,k)=>setTimeout(()=>hit(.5-k*.14,1500-k*250),ms-240+d)); }catch(e){} }
  const tdie=(v,k)=>`<div class="cn-td cn-td${k}">${die(v)}</div>`;
  /* Tung xúc xắc kiểu Cờ Tỷ Phú: hai viên bay vào, nảy rồi dừng ở mặt thật. Mỗi lần tung có mã riêng để hẹn giờ của lần trước không phá lần sau. */
  function startRoll(S,api){
    const id=++rollId, remain=Math.max(500,Math.min(CN_ROLL_MS,S.rollUntil-api.now())), fly=Math.max(350,remain-350); rollEnd=Date.now()+remain; clearInterval(rollT);
    const b=main.querySelector('.cn-board'), rb=b.getBoundingClientRect(), rr=root.getBoundingClientRect(), d=S.last.d;
    dice.style.left=(rb.left-rr.left+rb.width/2)+'px'; dice.style.top=(rb.top-rr.top+rb.height/2)+'px'; dice.style.setProperty('--sz',Math.round(rb.width*.15)+'px'); dice.style.setProperty('--dur',fly+'ms');
    dice.className='cn-roll'; void dice.offsetWidth; dice.innerHTML='<div class="cn-two">'+tdie(rnd(),0)+tdie(rnd(),1)+'</div>'; dice.className='cn-roll on'; rattle(fly);
    const face=(k,v)=>{ const e=dice.querySelector('.cn-td'+k); if(e) e.innerHTML=die(v); }, t0=Date.now();
    rollT=setInterval(()=>{ if(id!==rollId){ return; } if(Date.now()-t0>=fly*.72){ clearInterval(rollT); rollT=null; face(0,d[0]); face(1,d[1]); return; } face(0,rnd()); face(1,rnd()); },90);
    setTimeout(()=>{ if(id!==rollId) return; face(0,d[0]); face(1,d[1]); dice.classList.add('land'); SFX.pop(); },fly);
    setTimeout(()=>{ if(id!==rollId) return; rollEnd=0; dice.classList.add('out'); const T=window.__S; if(T) render(T,Table.API.me(),Table.API); },remain);
    setTimeout(()=>{ if(id!==rollId) return; dice.className='cn-roll'; dice.innerHTML=''; },remain+380);
  }
  /* Ngựa đi từng bước một: mỗi bước nhảy sang ô kế tiếp, có tiếng gõ; đi xong mới nổ hiệu ứng đá */
  function hEl(s,h){ return main&&main.querySelector('.cn-h[data-k="'+s+'-'+h+'"]'); }
  function startWalk(S,ME,api){ const L=S.last, path=[]; if(L.from<0) path.push(L.to); else for(let p=L.from+1;p<=L.to;p++) path.push(p);
    clearInterval(walkT); walk={s:L.seat,h:L.h,kick:L.kick,seq:L.seq}; let i=0;
    const step=()=>{ const T=window.__S; if(!walk||!T||!T.last||T.last.seq!==walk.seq){ clearInterval(walkT); walk=null; return; }
      if(i>=path.length){ clearInterval(walkT); const w=walk; walk=null; if(w.kick){ disp[w.kick.s][w.kick.h]=-1; kickHide={s:w.kick.s,h:w.kick.h,until:Date.now()+1050}; }
        render(T,Table.API.me(),Table.API); if(w.kick) kickFx(T,Table.API.me(),Table.API); if(T.last.to>=53) SFX.ding&&SFX.ding(); return; }
      const p=path[i++]; disp[walk.s][walk.h]=p; const e=hEl(walk.s,walk.h), c=xy(T,walk.s,walk.h,p);
      if(e){ e.style.left=(c[0]+.5)/15*100+'%'; e.style.top=(c[1]+.5)/15*100+'%'; e.style.zIndex=90; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); }
      try{ SFX.tone?SFX.tone(520+((i*37)%120),.05,{type:'triangle',vol:.16}):SFX.pop(); }catch(_){} };
    step(); walkT=setInterval(step,CN_STEP_MS); }
  function render(S,ME,api){
    BV.css(); Oval.use('ngua');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage cn" id="cn"><div id="cn-main"></div><div id="cn-dice" class="cn-roll"></div><div id="cn-fx"></div><div id="cn-hurt"></div></div>'; root=document.getElementById('cn'); fx=document.getElementById('cn-fx'); main=document.getElementById('cn-main'); dice=document.getElementById('cn-dice'); root.addEventListener('click',onClick); }
    if(!disp||disp.length!==S.seats.length||first) disp=S.horses.map(a=>a.slice());
    const fresh=S.last&&S.last.seq!==lastSeq, newWalk=fresh&&S.last.k==='move'&&!first;
    if(walk&&(!S.last||S.last.seq!==walk.seq)){ clearInterval(walkT); walk=null; }
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ if(newWalk&&((S.last.seat===s&&S.last.h===h)||(S.last.kick&&S.last.kick.s===s&&S.last.kick.h===h))){ if(S.last.seat===s&&S.last.h===h) disp[s][h]=S.last.from; continue; }
      if(walk&&((walk.s===s&&walk.h===h)||(walk.kick&&walk.kick.s===s&&walk.kick.h===h))) continue; disp[s][h]=S.horses[s][h]; } });
    const moving=!!walk||newWalk, newRoll=fresh&&S.last.k==='roll'&&!first&&api.now()<S.rollUntil;
    const rolling=newRoll||Date.now()<rollEnd;
    const t=api.now(), my=!S.over&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const roller=S.last&&S.last.k==='roll'?S.last.seat:S.turn;
    let cells='';
    PATH.forEach(([x,y],a)=>{ const st=a%13===0?Math.floor(a/13):-1, own=Math.floor(a/13), gate=a%13===11;
      cells+=`<div class="cn-c ${st>=0?'start':''} ${gate?'gate':''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;--c:${CN_COL[st>=0?st:gate?(own+1)%4:own]}">${st>=0?'★':''}</div>`; });
    for (let q=0;q<4;q++){ for (let k=0;k<6;k++){ const [x,y]=HOME[q](k); cells+=`<div class="cn-c home ${k>=2?'goal':''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;--c:${CN_COL[q]}">${k+1}</div>`; }
      const used=S.quad.indexOf(q); cells+=`<div class="cn-st ${used<0?'off':''}" style="left:${STC[q][0]/15*100}%;top:${STC[q][1]/15*100}%;--c:${CN_COL[q]}">${HORSE(CN_COL[q],'wm')}<span>${used>=0?api.esc(S.seats[used].name):''}</span></div>`; }
    let hs='';
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ const [x,y]=xy(S,s,h,disp[s][h]), can=!rolling&&!moving&&my&&s===ME&&S.phase==='move'&&S.moves.some(m=>m[0]===h), mv=false;
      const hid=kickHide&&kickHide.s===s&&kickHide.h===h&&Date.now()<kickHide.until;
      hs+=`<div class="cn-h ${hid?'hid':''} ${can?'can':''} ${can&&pickH===h?'pick':''} ${mv?'mv':''} ${disp[s][h]>=53?'done':''}" data-k="${s}-${h}" data-h="${can?h:''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;z-index:${10+Math.round(y*2)}">${HORSE(CN_COL[S.quad[s]])}</div>`; } });
    const st=S.over?api.esc(S.note):moving?api.esc(S.seats[S.last.seat].name)+' đang đi…':rolling?api.esc(S.seats[roller].name)+' đang tung xúc xắc…':S.phase==='roll'?(my?'Lượt bạn — tung xúc xắc':'Chờ '+api.esc(S.seats[S.turn].name)+' tung xúc xắc…'):(my?'Bạn tung được '+S.dice[0]+' và '+S.dice[1]+(CN.special(S.dice)?' (được ra quân, tung thêm)':'')+' — chạm con ngựa đang sáng':api.esc(S.seats[S.turn].name)+' tung được '+S.dice[0]+' và '+S.dice[1]);
    if (!(my&&S.phase==='move')||rolling) pickH=-1; const popts=pickH>=0?S.moves.filter(m=>m[0]===pickH):[];
    const canRoll=my&&S.phase==='roll'&&!rolling&&!moving;
    main.innerHTML=`<div class="cn-pls">${S.seats.map((p,i)=>`<div class="cn-pl ${!S.over&&S.turn===i?'turn':''} ${i===ME?'me':''}" style="--c:${CN_COL[S.quad[i]]}"><i></i><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}<span>${S.horses[i].filter(x=>x>=53).length}/4 về đích${S.scores[i]?' · thắng '+S.scores[i]:''}</span>${!S.over&&S.turn===i?`<em class="tmr" data-ovtm>${left}</em>`:''}</div>`).join('')}</div>
      <div class="cn-wood"><div class="cn-board">${cells}<div class="cn-mid"></div>${hs}</div></div>
      <div class="ov-ctrl cn-ctl"><button class="cn-die ${canRoll?'can':''}" data-a="roll" ${canRoll?'':'disabled'}>${S.dice&&!rolling?two(S.dice[0],S.dice[1]):two(0,0,'q')}</button><div class="bv-hint">${st}</div>${canRoll?'<button class="tbtn pri" data-a="roll">Tung xúc xắc</button>':''}${popts.length>1?popts.map(m=>`<button class="tbtn pri" data-d="${m[1]}">Đi ${m[1]} ô</button>`).join(''):''}</div>`;
    fit();
    Oval.side(S,ME,api,{rowsTab:'Về đích', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.horses[i].filter(x=>x>=53).length+'/4', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq;
      if (S.last.k==='roll'){ if(newRoll) startRoll(S,api); if(S.last.none&&S.last.seat===ME) setTimeout(()=>api.toast('Tung được '+S.last.d[0]+' và '+S.last.d[1]+' — không có nước đi'),CN_ROLL_MS); }
      else if(!first) startWalk(S,ME,api);
      if(!S.over&&S.turn===ME&&S.phase==='roll') setTimeout(()=>SFX.turn(),Math.max(0,S.rollUntil-api.now())); }
    first=false;
    clearTimeout(autoT); if (my&&S.phase==='move'&&S.moves.length===1) autoT=setTimeout(()=>{ const T=window.__S; if(T&&!T.over&&T.turn===ME&&T.phase==='move'&&T.seq===S.seq) api.act({t:'move',h:T.moves[0][0],d:T.moves[0][1]}); },Math.max(900,S.rollUntil-api.now()+900));
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Ngựa về đích</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${S.horses[i].filter(x=>x>=53).length}/4</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),900+(S.last&&S.last.k==='move'?(S.last.from<0?1:S.last.to-S.last.from)*CN_STEP_MS:0)); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  /* hiệu ứng đá ngựa: nổ tại ô, ngựa bị đá bay về chuồng, băng chữ; mình đá thì pháo giấy, mình bị đá thì chớp đỏ + rung */
  function kickFx(S,ME,api){
    const L=S.last, K=L.kick, b=main.querySelector('.cn-board'); if(!b) return; const rb=b.getBoundingClientRect(), rr=root.getBoundingClientRect();
    fx.style.cssText=`left:${rb.left-rr.left}px;top:${rb.top-rr.top}px;width:${rb.width}px;height:${rb.height}px`;
    const pc=([x,y])=>[(x+.5)/15*100,(y+.5)/15*100], A=pc(xy(S,L.seat,L.h)), B=pc(xy(S,K.s,K.h)), col=CN_COL[S.quad[K.s]];
    const mine=L.seat===ME, hurt=K.s===ME, me=mine?'good':hurt?'bad':'';
    const txt=mine?'Bạn đá ngựa của '+api.esc(S.seats[K.s].name)+' về chuồng!':hurt?api.esc(S.seats[L.seat].name)+' đá ngựa của bạn về chuồng!':api.esc(S.seats[L.seat].name)+' đá ngựa của '+api.esc(S.seats[K.s].name)+'!';
    let stars=''; for(let k=0;k<10;k++){ const a=k/10*6.283, d=9+Math.random()*7; stars+=`<i style="--dx:${Math.cos(a)*d}%;--dy:${Math.sin(a)*d}%;--c:${k%2?'#fde047':col}">★</i>`; }
    fx.innerHTML=`<div class="cn-boom" style="left:${A[0]}%;top:${A[1]}%">${stars}<b>ĐÁ!</b></div><div class="cn-fly" style="left:${A[0]}%;top:${A[1]}%">${HORSE(col)}</div><div class="cn-ban ${me}">${txt}</div>`;
    const fly=fx.querySelector('.cn-fly'), mx=(A[0]+B[0])/2, my=Math.min(A[1],B[1])-22;
    try{ fly.animate([{left:A[0]+'%',top:A[1]+'%',transform:'translate(-50%,-74%) rotate(0) scale(1)'},{left:mx+'%',top:my+'%',transform:'translate(-50%,-74%) rotate(420deg) scale(1.9)',offset:.5},{left:B[0]+'%',top:B[1]+'%',transform:'translate(-50%,-74%) rotate(720deg) scale(1)'}],{duration:1000,easing:'ease-in-out',fill:'forwards'}); }catch(e){}
    b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),500);
    try{ SFX.noise&&SFX.noise(.18,{vol:.55,freq:260,sweep:90,q:1}); SFX.rumble&&SFX.rumble(); }catch(e){}
    if (mine){ setTimeout(()=>{ try{ SFX.reward&&SFX.reward(); }catch(e){} },250); try{ FX.confetti(rb.left+rb.width*A[0]/100, rb.top+rb.height*A[1]/100, 90); }catch(e){} }
    else if (hurt){ const h=document.getElementById('cn-hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); try{ navigator.vibrate&&navigator.vibrate([90,50,140]); }catch(e){} setTimeout(()=>{ try{ (SFX.lose||SFX.error||SFX.chime)(); }catch(e){} },300); }
    clearTimeout(kickFx.t); kickFx.t=setTimeout(()=>{ fx.innerHTML=''; },2300);
    setTimeout(()=>{ const T=window.__S; if(T&&Date.now()>=rollEnd) { const e=main.querySelector('.cn-h.hid'); if(e) e.classList.remove('hid'); } },1060);
  }
  /* Bàn to hết màn hình: màn ngang thì người chơi bên trái, nút bên phải; màn dọc thì xếp trên dưới */
  function fit(){ if(!root||!main) return; const W=main.clientWidth, top=main.getBoundingClientRect().top, H=Math.max(200,window.innerHeight-top-8), wide=W-H>=300||(W>H*1.25&&W-H>=210);
    root.classList.toggle('cn-wide',wide); let bs;
    if(wide){ const col=Math.max(105,Math.min(240,(W-H)/2)); root.style.setProperty('--col',Math.floor(col)+'px'); bs=Math.min(H,W-2*col-16); }
    else { const a=main.querySelector('.cn-pls'), c=main.querySelector('.cn-ctl'); bs=Math.min(W,H-(a?a.offsetHeight:40)-(c?c.offsetHeight:70)-22); }
    root.style.setProperty('--bs',Math.max(220,Math.floor(bs))+'px'); }
  window.addEventListener('resize',()=>{ fit(); setTimeout(fit,300); });
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-ovtm]'); if(e) e.textContent=Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME||Date.now()<rollEnd||walk) return;
    const b=e.target.closest('[data-a="roll"]'); if(b&&!b.disabled){ api.act({t:'roll'}); return; }
    const dB=e.target.closest('[data-d]'); if(dB&&pickH>=0){ const h=pickH; pickH=-1; api.act({t:'move',h,d:+dB.dataset.d}); return; }
    const hEl=e.target.closest('.cn-h.can'); if(hEl){ clearTimeout(autoT); const h=+hEl.dataset.h, o=S.moves.filter(m=>m[0]===h); if(o.length>1){ pickH=h; SFX.pop(); render(S,ME,api); return; } api.act({t:'move',h,d:o[0][1]}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
