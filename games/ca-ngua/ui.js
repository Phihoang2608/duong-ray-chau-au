/* ===================== GIAO DIỆN CỜ CÁ NGỰA ===================== */
/* Bàn dựng một lần, ngựa là phần tử cố định và chỉ đổi vị trí bằng transform (mượt trên điện thoại).
   Xúc xắc tung là khối 3D xoay thật rồi dừng đúng mặt. */
const CNUI=(()=>{
  let root=null, main=null, board=null, cellsEl=null, hsEl=null, plsEl=null, ctlEl=null, dice=null, fx=null;
  let kickHide=null, lastSeq=-1, lastOver=false, autoT=null, rollEnd=0, rollId=0, first=true, disp=null, walk=null, walkT=null;
  let cellKey='', hsKey='', plsHTML='', ctlHTML='', pickH=-1;
  // 56 ô vòng ngoài trên lưới 15×15, đường liền (có 4 ô góc sát giữa bàn), bắt đầu từ ô xuất phát của góc dưới
  const PATH=(()=>{ const p=[]; const seg=(x0,y0,dx,dy,n)=>{ for(let k=0;k<n;k++) p.push([x0+dx*k,y0+dy*k]); };
    seg(6,13,0,-1,5); seg(6,8,0,0,1); seg(5,8,-1,0,6); seg(0,7,0,0,1); seg(0,6,1,0,6); seg(6,6,0,0,1);
    seg(6,5,0,-1,6); seg(7,0,0,0,1); seg(8,0,0,1,6); seg(8,6,0,0,1); seg(9,6,1,0,6); seg(14,7,0,0,1);
    seg(14,8,-1,0,6); seg(8,8,0,0,1); seg(8,9,0,1,6); seg(7,14,0,0,1); seg(6,14,0,0,1); return p; })();
  const HOME=[k=>[7,13-k],k=>[1+k,7],k=>[7,1+k],k=>[13-k,7]];
  const STC=[[3,12],[3,3],[12,3],[12,12]];                       // tâm chuồng (đơn vị ô)
  const SPOT=[[-1.25,-1.05],[1.25,-1.05],[-1.25,1.25],[1.25,1.25]];
  const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const die=(v,cls)=>`<div class="cn-d ${cls||''} v${v}">${[0,1,2,3,4,5,6,7,8].map(k=>`<i class="${v&&PIPS[v].includes(k)?'p':''}"></i>`).join('')}</div>`;
  const two=(a,b,cls)=>`<div class="cn-two">${die(a,cls)}${die(b,cls)}</div>`;
  const HORSE=(c,cls)=>`<svg class="${cls||''}" viewBox="0 0 40 54" aria-hidden="true"><ellipse cx="20" cy="49.5" rx="15" ry="4" fill="rgba(0,0,0,.28)"/>
    <path d="M7.5 47.5c0-3 2.6-4.6 4.6-7.2 2.3-3 2.6-6.6 1.9-10.3-2.6.9-5.4 3.2-8 2.2-2.3-.9-2.3-3.7-.6-5.7l7.3-8.6c-.2-3.6.8-7.2 3.3-9.8l2.5 4.300c8.2.3 14.2 6.8 14.2 16.2 0 7.2-3.3 10.8-3.3 14.3 0 2.3 3.2 2.7 3.2 4.600z" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M19.5 9.500c6.5 1 10.5 6.5 10.5 13.5 0 5-1.8 8.5-2.8 11.5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>
    <rect x="5" y="45.5" width="30" height="5.5" rx="2.7" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3"/>
    <circle cx="14.5" cy="19" r="1.5" fill="#fff"/><circle cx="14.3" cy="19.2" r=".700" fill="#111"/><path d="M6.5 28.500l2-1" stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linecap="round"/></svg>`;
  const pct=v=>((v+.5)/15*100).toFixed(3)+'%';
  function xy(S,seat,h,pp){ const q=S.quad[seat], p=pp===undefined?S.horses[seat][h]:pp;
    if (p<0){ return [STC[q][0]+SPOT[h][0]-.5, STC[q][1]+SPOT[h][1]-.5]; }
    if (p<=CN_GATE) return PATH[CN.abs(q,p)]; return HOME[q](p-CN_GATE-1); }
  /* đặt ngựa bằng transform theo đơn vị ô (--u, tính bằng px) để trình duyệt chỉ vẽ lại, không phải dàn trang */
  function place(e,x,y){ e.style.transform=`translate(calc(var(--u) * ${(x+.5).toFixed(3)}),calc(var(--u) * ${(y+.5).toFixed(3)})) translate(-50%,-74%)`; e.style.zIndex=10+Math.round(y*2); }
  function rattle(ms){ try{ const sgd=SFX.sig&&SFX.sig('dice-cup',{vol:.7}); const hit=(v,f)=>{ if(sgd) return; if(SFX.noise) SFX.noise(.045,{vol:v,freq:f,sweep:Math.max(300,f-900),q:2.2}); else SFX.clack(2); }; let t=0, g=55;
      while(t<ms-260){ const tt=t; setTimeout(()=>hit(.22+Math.random()*.2,2200+Math.random()*2200),tt); t+=g+Math.random()*45; g*=1.07; }
      [0,110,190].forEach((d,k)=>setTimeout(()=>hit(.5-k*.14,1500-k*250),ms-240+d)); }catch(e){} }
  /* ---- xúc xắc 3D: 6 mặt, xoay nhiều vòng rồi dừng đúng mặt ---- */
  const FACE_ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
  const cube=k=>`<div class="cn-tw cn-tw${k}"><div class="cn-sh"></div><div class="cn-cb">${[1,2,3,4,5,6].map(v=>`<div class="cn-f f${v}">${die(v)}</div>`).join('')}</div></div>`;
  function startRoll(S,api){
    const id=++rollId, remain=Math.max(600,Math.min(CN_ROLL_MS,S.rollUntil-api.now())), fly=Math.max(450,remain-420); rollEnd=Date.now()+remain;
    const rb=board.getBoundingClientRect(), rr=root.getBoundingClientRect(), d=S.last.d, sz=Math.round(Math.max(38,Math.min(64,rb.width*.085)));
    dice.style.left=(rb.left-rr.left+rb.width/2)+'px'; dice.style.top=(rb.top-rr.top+rb.height/2)+'px'; dice.style.setProperty('--sz',sz+'px');
    dice.getAnimations&&dice.getAnimations({subtree:true}).forEach(a=>a.cancel());
    dice.className='cn-roll on'; dice.innerHTML='<div class="cn-two3">'+cube(0)+cube(1)+'</div>'; rattle(fly);
    [0,1].forEach(k=>{ const w=dice.querySelector('.cn-tw'+k), c=w.querySelector('.cn-cb'), sh=w.querySelector('.cn-sh'), [rx,ry]=FACE_ROT[d[k]], sgn=k?-1:1;
      const sx=rx+sgn*(720+Math.floor(Math.random()*2)*360), sy=ry-sgn*(1080+Math.floor(Math.random()*2)*360), tz=(k?-1:1)*(6+Math.random()*10);
      try{
        c.animate([{transform:`rotateX(${sx}deg) rotateY(${sy}deg)`},{transform:`rotateX(${rx}deg) rotateY(${ry}deg)`}],{duration:fly,easing:'cubic-bezier(.18,.72,.26,1)',fill:'forwards'});
        const ox=sgn*sz*2.6, oy=-sz*2.2;
        w.animate([{transform:`translate(${ox}px,${oy}px) rotate(${-sgn*40}deg)`,opacity:0},{opacity:1,offset:.1},
          {transform:`translate(${-sgn*sz*.18}px,${sz*.08}px) rotate(${tz*.6}deg)`,offset:.48,easing:'ease-out'},
          {transform:`translate(${sgn*sz*.08}px,${-sz*.28}px) rotate(${tz*.9}deg)`,offset:.66,easing:'ease-in'},
          {transform:`translate(0,0) rotate(${tz}deg)`,offset:.82,easing:'ease-out'},
          {transform:`translate(0,${-sz*.06}px) rotate(${tz}deg)`,offset:.9,easing:'ease-in'},
          {transform:`translate(0,0) rotate(${tz}deg)`,opacity:1}],{duration:fly,fill:'forwards'});
        sh.animate([{opacity:0,transform:'scale(.4)'},{opacity:.55,transform:'scale(1)',offset:.48},{opacity:.35,transform:'scale(.8)',offset:.66},{opacity:.55,transform:'scale(1)'}],{duration:fly,fill:'forwards'});
      }catch(e){ c.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`; } });
    setTimeout(()=>{ if(id!==rollId) return; dice.classList.add('land'); try{ SFX.pop(); }catch(e){} },fly);
    setTimeout(()=>{ if(id!==rollId) return; rollEnd=0; dice.classList.add('out'); const T=window.__S; if(T) render(T,Table.API.me(),Table.API); },remain);
    setTimeout(()=>{ if(id!==rollId) return; dice.className='cn-roll'; dice.innerHTML=''; },remain+360);
  }
  /* Ngựa đi từng bước: mỗi bước trượt sang ô kế tiếp và nảy nhẹ, có tiếng gõ; đi xong mới nổ hiệu ứng đá */
  function hEl(s,h){ return hsEl&&hsEl.querySelector('.cn-h[data-k="'+s+'-'+h+'"]'); }
  function hop(e){ const g=e.firstElementChild; if(!g) return; try{ g.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-38%) scale(1.12)',offset:.45,easing:'ease-in'},{transform:'translateY(0) scale(1,.94)',offset:.85},{transform:'translateY(0) scale(1)'}],{duration:CN_STEP_MS,easing:'ease-out'}); }catch(_){} }
  function startWalk(S){ const L=S.last, path=[]; if(L.from<0) path.push(L.to); else for(let p=L.from+1;p<=L.to;p++) path.push(p);
    clearInterval(walkT); walk={s:L.seat,h:L.h,kick:L.kick,seq:L.seq}; let i=0;
    const step=()=>{ const T=window.__S; if(!walk||!T||!T.last||T.last.seq!==walk.seq){ clearInterval(walkT); walk=null; return; }
      if(i>=path.length){ clearInterval(walkT); const w=walk; walk=null; if(w.kick){ disp[w.kick.s][w.kick.h]=-1; kickHide={s:w.kick.s,h:w.kick.h,until:Date.now()+1050}; }
        render(T,Table.API.me(),Table.API); if(w.kick) kickFx(T,Table.API.me(),Table.API); if(CN.step(T.last.to)>=3&&CN.step(T.last.from)<3) SFX.ding&&SFX.ding(); return; }
      const p=path[i++]; disp[walk.s][walk.h]=p; const e=hEl(walk.s,walk.h), c=xy(T,walk.s,walk.h,p);
      if(e){ place(e,c[0],c[1]); e.style.zIndex=90; e.classList.add('walk'); hop(e); }
      try{ SFX.tone?SFX.tone(520+((i*37)%120),.05,{type:'triangle',vol:.16}):SFX.pop(); }catch(_){} };
    step(); walkT=setInterval(step,CN_STEP_MS); }
  function build(){
    document.getElementById('tb-game').innerHTML='<div class="ov-stage cn" id="cn"><div id="cn-main"><div class="cn-pls"></div><div class="cn-wood"><div class="cn-board nt"><div class="cn-cells"></div><div class="cn-mid"></div><div class="cn-hs"></div></div></div><div class="ov-ctrl cn-ctl"></div></div><div id="cn-dice" class="cn-roll"></div><div id="cn-fx"></div><div id="cn-hurt"></div></div>';
    root=document.getElementById('cn'); fx=document.getElementById('cn-fx'); main=document.getElementById('cn-main'); dice=document.getElementById('cn-dice');
    board=main.querySelector('.cn-board'); cellsEl=main.querySelector('.cn-cells'); hsEl=main.querySelector('.cn-hs'); plsEl=main.querySelector('.cn-pls'); ctlEl=main.querySelector('.cn-ctl');
    cellKey=hsKey=plsHTML=ctlHTML=''; root.addEventListener('click',onClick);
    try{ new ResizeObserver(()=>unit()).observe(board); }catch(e){}
  }
  function unit(){ if(board&&board.clientWidth) board.style.setProperty('--u',(board.clientWidth/15).toFixed(3)+'px'); }
  /* avatar dùng chung: ảnh tài khoản (người) hoặc cung hoàng đạo (máy); không nạp được thì giữ chấm màu như cũ */
  const PCF=(p,col)=>{ try{ const P=window.PBG; if(P&&P.pc&&P.pc.face) return P.pc.face(p,{size:22,color:col}); }catch(e){} return '<i></i>'; };
  function render(S,ME,api){
    BV.css(); Oval.use('ngua');
    if(!root||!document.body.contains(root)){ build(); first=true; }
    if(!disp||disp.length!==S.seats.length||first) disp=S.horses.map(a=>a.slice());
    const fresh=S.last&&S.last.seq!==lastSeq, newWalk=fresh&&S.last.k==='move'&&!first;
    if(walk&&(!S.last||S.last.seq!==walk.seq)){ clearInterval(walkT); walk=null; }
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ if(newWalk&&((S.last.seat===s&&S.last.h===h)||(S.last.kick&&S.last.kick.s===s&&S.last.kick.h===h))){ if(S.last.seat===s&&S.last.h===h) disp[s][h]=S.last.from; continue; }
      if(walk&&((walk.s===s&&walk.h===h)||(walk.kick&&walk.kick.s===s&&walk.kick.h===h))) continue; disp[s][h]=S.horses[s][h]; } });
    const moving=!!walk||newWalk, newRoll=fresh&&S.last.k==='roll'&&!first&&api.now()<S.rollUntil;
    const rolling=newRoll||Date.now()<rollEnd;
    const t=api.now(), my=!S.over&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const roller=S.last&&S.last.k==='roll'?S.last.seat:S.turn;
    /* ô bàn cờ: chỉ dựng lại khi đổi người chơi */
    const ck=S.quad.join(',')+'|'+S.seats.map(p=>p.name).join('|');
    if(ck!==cellKey){ cellKey=ck; let cells='';
      PATH.forEach(([x,y],a)=>{ const st=a%14===0?Math.floor(a/14):-1, own=Math.floor(a/14), gate=a%14===12;
        cells+=`<div class="cn-c ${st>=0?'start':''} ${gate?'gate':''}" style="left:${pct(x)};top:${pct(y)};--c:${CN_COL[st>=0?st:gate?(own+1)%4:own]}">${st>=0?'★':''}</div>`; });
      for (let q=0;q<4;q++){ for (let k=0;k<6;k++){ const [x,y]=HOME[q](k); cells+=`<div class="cn-c home ${k>=2?'goal':''}" style="left:${pct(x)};top:${pct(y)};--c:${CN_COL[q]}">${k+1}</div>`; }
        const used=S.quad.indexOf(q); cells+=`<div class="cn-st ${used<0?'off':''}" style="left:${STC[q][0]/15*100}%;top:${STC[q][1]/15*100}%;--c:${CN_COL[q]}">${HORSE(CN_COL[q],'wm')}<span>${used>=0?api.esc(S.seats[used].name):''}</span></div>`; }
      cellsEl.innerHTML=cells; }
    /* ngựa: phần tử cố định, chỉ đổi vị trí và lớp */
    const hk=S.quad.join(',');
    if(hk!==hsKey){ hsKey=hk; let hs=''; S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++) hs+=`<div class="cn-h" data-k="${s}-${h}" data-h="">${HORSE(CN_COL[S.quad[s]])}</div>`; }); hsEl.innerHTML=hs; board.classList.add('nt'); }
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ const e=hEl(s,h); if(!e) continue;
      const can=!rolling&&!moving&&my&&s===ME&&S.phase==='move'&&S.moves.some(m=>m[0]===h);
      const hid=kickHide&&kickHide.s===s&&kickHide.h===h&&Date.now()<kickHide.until;
      const isWalk=walk&&walk.s===s&&walk.h===h;
      e.classList.toggle('hid',!!hid); e.classList.toggle('can',can); e.classList.toggle('pick',can&&pickH===h); e.classList.toggle('done',CN.step(disp[s][h])>=3);
      e.dataset.h=can?h:''; if(!isWalk){ e.classList.remove('walk'); const [x,y]=xy(S,s,h,disp[s][h]); place(e,x,y); if(can) e.style.zIndex=60; } } });
    if(board.classList.contains('nt')) requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.remove('nt')));
    const st=S.over?api.esc(S.note):moving?api.esc(S.seats[S.last.seat].name)+' đang đi…':rolling?api.esc(S.seats[roller].name)+' đang tung xúc xắc…':S.phase==='roll'?(my?'Lượt bạn — tung xúc xắc':'Chờ '+api.esc(S.seats[S.turn].name)+' tung xúc xắc…'):(my?'Bạn tung được '+S.dice[0]+' và '+S.dice[1]+(CN.special(S.dice)?' (được ra quân, tung thêm)':'')+' — chạm con ngựa đang sáng':api.esc(S.seats[S.turn].name)+' tung được '+S.dice[0]+' và '+S.dice[1]);
    if (!(my&&S.phase==='move')||rolling) pickH=-1; const popts=pickH>=0?S.moves.filter(m=>m[0]===pickH):[];
    const atGate=pickH>=0&&S.horses[ME]&&S.horses[ME][pickH]===CN_GATE;
    const canRoll=my&&S.phase==='roll'&&!rolling&&!moving;
    const pls=S.seats.map((p,i)=>`<div class="cn-pl ${!S.over&&S.turn===i?'turn':''} ${i===ME?'me':''}" style="--c:${CN_COL[S.quad[i]]}">${PCF(p,CN_COL[S.quad[i]])}<b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}<span>${S.horses[i].filter(x=>CN.step(x)>=3).length}/4 về đích${S.scores[i]?' · thắng '+S.scores[i]:''}</span>${!S.over&&S.turn===i?`<em class="tmr" data-ovtm>${left}</em>`:''}</div>`).join('');
    if(pls!==plsHTML){ plsHTML=pls; plsEl.innerHTML=pls; }
    const ctl=`<button class="cn-die ${canRoll?'can':''}" data-a="roll" ${canRoll?'':'disabled'} aria-label="Tung xúc xắc">${S.dice&&!rolling?two(S.dice[0],S.dice[1]):two(0,0,'q')}</button><div class="bv-hint">${st}</div>${canRoll?'<button class="tbtn pri" data-a="roll">Tung xúc xắc</button>':''}${popts.length>1?popts.map(m=>`<button class="tbtn pri" data-d="${m[1]}">${atGate?'Vào nấc '+m[1]:'Đi '+m[1]+' ô'}</button>`).join(''):''}`;
    if(ctl!==ctlHTML){ ctlHTML=ctl; ctlEl.innerHTML=ctl; }
    fit();
    Oval.side(S,ME,api,{rowsTab:'Về đích', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.horses[i].filter(x=>CN.step(x)>=3).length+'/4', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq;
      if (S.last.k==='roll'){ if(newRoll) startRoll(S,api); if(S.last.none&&S.last.seat===ME) setTimeout(()=>api.toast('Tung được '+S.last.d[0]+' và '+S.last.d[1]+' — không có nước đi'),CN_ROLL_MS); }
      else if(!first) startWalk(S);
      if(!S.over&&S.turn===ME&&S.phase==='roll') setTimeout(()=>SFX.turn(),Math.max(0,S.rollUntil-api.now())); }
    first=false;
    clearTimeout(autoT); if (my&&S.phase==='move'&&S.moves.length===1) autoT=setTimeout(()=>{ const T=window.__S; if(T&&!T.over&&T.turn===ME&&T.phase==='move'&&T.seq===S.seq) api.act({t:'move',h:T.moves[0][0],d:T.moves[0][1]}); },Math.max(900,S.rollUntil-api.now()+900));
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Ngựa về đích</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${S.horses[i].filter(x=>CN.step(x)>=3).length}/4</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),900+(S.last&&S.last.k==='move'?(S.last.from<0?1:S.last.to-S.last.from)*CN_STEP_MS:0)); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  /* hiệu ứng đá ngựa: nổ tại ô, ngựa bị đá bay về chuồng, băng chữ; mình đá thì pháo giấy, mình bị đá thì chớp đỏ + rung */
  function kickFx(S,ME,api){
    const L=S.last, K=L.kick, b=board; if(!b) return; const rb=b.getBoundingClientRect(), rr=root.getBoundingClientRect();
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
    setTimeout(()=>{ const e=hsEl&&hsEl.querySelector('.cn-h.hid'); if(e) e.classList.remove('hid'); },1060);
  }
  /* Bàn to hết màn hình: màn ngang thì người chơi bên trái, nút bên phải; màn dọc thì xếp trên dưới */
  function fit(){ if(!root||!main) return; main.style.marginTop='';
    /* chừa chỗ cho thanh thứ tự lượt (nằm cố định trên cùng) để nó không che hàng ô đầu của bàn cờ */
    const W=main.clientWidth, top=main.getBoundingClientRect().top, H=Math.max(200,window.innerHeight-top-8), wide=W-H>=300||(W>H*1.25&&W-H>=210);
    root.classList.toggle('cn-wide',wide); let bs;
    if(wide){ const col=Math.max(105,Math.min(240,(W-H)/2)); root.style.setProperty('--col',Math.floor(col)+'px'); bs=Math.min(H,W-2*col-16); }
    else { bs=Math.min(W,H-(plsEl?plsEl.offsetHeight:40)-(ctlEl?ctlEl.offsetHeight:70)-22); }
    root.style.setProperty('--bs',Math.max(220,Math.floor(bs))+'px'); unit(); }
  window.addEventListener('resize',()=>{ fit(); setTimeout(fit,300); });
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-ovtm]'); if(e) e.textContent=Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME||Date.now()<rollEnd||walk) return;
    const b=e.target.closest('[data-a="roll"]'); if(b&&!b.disabled){ api.act({t:'roll'}); return; }
    const dB=e.target.closest('[data-d]'); if(dB&&pickH>=0){ const h=pickH; pickH=-1; api.act({t:'move',h,d:+dB.dataset.d}); return; }
    const hE=e.target.closest('.cn-h.can'); if(hE){ clearTimeout(autoT); const h=+hE.dataset.h, o=S.moves.filter(m=>m[0]===h); if(o.length>1){ pickH=h; SFX.pop(); render(S,ME,api); return; } api.act({t:'move',h,d:o[0][1]}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
