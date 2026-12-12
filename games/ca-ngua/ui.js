/* ===================== GIAO DIỆN CỜ CÁ NGỰA ===================== */
const CNUI=(()=>{
  let root=null, main=null, dice=null, lastSeq=-1, lastOver=false, autoT=null, rollT=null, rollEnd=0, first=true;
  // 52 ô vòng ngoài trên lưới 15×15, bắt đầu từ ô xuất phát của góc dưới trái
  const PATH=(()=>{ const p=[]; const seg=(x0,y0,dx,dy,n)=>{ for(let k=0;k<n;k++) p.push([x0+dx*k,y0+dy*k]); };
    seg(6,13,0,-1,5); seg(5,8,-1,0,6); seg(0,7,0,0,1); seg(0,6,1,0,6); seg(6,5,0,-1,6); seg(7,0,0,0,1); seg(8,0,0,1,6); seg(9,6,1,0,6); seg(14,7,0,0,1); seg(14,8,-1,0,6); seg(8,9,0,1,6); seg(7,14,0,0,1); seg(6,14,0,0,1); return p; })();
  const HOME=[k=>[7,13-k],k=>[1+k,7],k=>[7,1+k],k=>[13-k,7]];
  const STC=[[3,12],[3,3],[12,3],[12,12]];                       // tâm chuồng (đơn vị ô)
  const SPOT=[[-1.25,-1.05],[1.25,-1.05],[-1.25,1.25],[1.25,1.25]];
  const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const die=(v,cls)=>`<div class="cn-d ${cls||''} v${v}">${[0,1,2,3,4,5,6,7,8].map(k=>`<i class="${v&&PIPS[v].includes(k)?'p':''}"></i>`).join('')}</div>`;
  const HORSE=(c,cls)=>`<svg class="${cls||''}" viewBox="0 0 40 54" aria-hidden="true"><ellipse cx="20" cy="49.5" rx="15" ry="4" fill="rgba(0,0,0,.28)"/>
    <path d="M7.5 47.5c0-3 2.6-4.6 4.6-7.2 2.3-3 2.6-6.6 1.9-10.3-2.6.9-5.4 3.2-8 2.2-2.3-.9-2.3-3.7-.6-5.7l7.3-8.6c-.2-3.6.8-7.2 3.3-9.8l2.5 4.300c8.2.3 14.2 6.8 14.2 16.2 0 7.2-3.3 10.8-3.3 14.3 0 2.3 3.2 2.7 3.2 4.600z" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M19.5 9.500c6.5 1 10.5 6.5 10.5 13.5 0 5-1.8 8.5-2.8 11.5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>
    <rect x="5" y="45.5" width="30" height="5.5" rx="2.7" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1.3"/>
    <circle cx="14.5" cy="19" r="1.5" fill="#fff"/><circle cx="14.3" cy="19.2" r=".700" fill="#111"/><path d="M6.5 28.500l2-1" stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linecap="round"/></svg>`;
  function xy(S,seat,h){ const q=S.quad[seat], p=S.horses[seat][h];
    if (p<0){ return [STC[q][0]+SPOT[h][0]-.5, STC[q][1]+SPOT[h][1]-.5]; }
    if (p<=50) return PATH[CN.abs(q,p)]; return HOME[q](p-51); }
  function rattle(ms){ try{ const hit=(v,f)=>{ if(SFX.noise) SFX.noise(.045,{vol:v,freq:f,sweep:-900,q:2.2}); else SFX.clack(2); }; let t=0, g=55;
      while(t<ms-260){ const tt=t; setTimeout(()=>hit(.22+Math.random()*.2,2200+Math.random()*2200),tt); t+=g+Math.random()*45; g*=1.07; }
      [0,110,190].forEach((d,k)=>setTimeout(()=>hit(.5-k*.14,1500-k*250),ms-240+d)); }catch(e){} }
  function startRoll(S,api){
    const remain=Math.max(350,Math.min(CN_ROLL_MS,S.rollUntil-api.now())); rollEnd=Date.now()+remain; clearInterval(rollT);
    const b=main.querySelector('.cn-board'), rb=b.getBoundingClientRect(), rr=root.getBoundingClientRect();
    dice.style.left=(rb.left-rr.left+rb.width/2)+'px'; dice.style.top=(rb.top-rr.top+rb.height/2)+'px'; dice.style.setProperty('--sz',Math.round(rb.width*.2)+'px');
    dice.className='cn-roll on spin'; dice.innerHTML=die(1+Math.floor(Math.random()*6)); rattle(remain);
    rollT=setInterval(()=>{ if(Date.now()>=rollEnd-180){ clearInterval(rollT); rollT=null; const T=window.__S; dice.innerHTML=die(T.die); dice.className='cn-roll on land'; SFX.pop();
        setTimeout(()=>{ rollEnd=0; dice.className='cn-roll'; const T2=window.__S; if(T2) render(T2,Table.API.me(),Table.API); },650); return; }
      dice.innerHTML=die(1+Math.floor(Math.random()*6)); },85);
  }
  function render(S,ME,api){
    BV.css(); Oval.use('ngua');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage cn" id="cn"><div id="cn-main"></div><div id="cn-dice" class="cn-roll"></div></div>'; root=document.getElementById('cn'); main=document.getElementById('cn-main'); dice=document.getElementById('cn-dice'); root.addEventListener('click',onClick); }
    const fresh=S.last&&S.last.seq!==lastSeq, newRoll=fresh&&S.last.k==='roll'&&!first&&api.now()<S.rollUntil;
    const rolling=newRoll||Date.now()<rollEnd;
    const t=api.now(), my=!S.over&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const roller=S.last&&S.last.k==='roll'?S.last.seat:S.turn;
    let cells='';
    PATH.forEach(([x,y],a)=>{ const st=a%13===0?Math.floor(a/13):-1, own=Math.floor(a/13), gate=a%13===11;
      cells+=`<div class="cn-c ${st>=0?'start':''} ${gate?'gate':''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;--c:${CN_COL[st>=0?st:gate?(own+1)%4:own]}">${st>=0?'★':''}</div>`; });
    for (let q=0;q<4;q++){ for (let k=0;k<6;k++){ const [x,y]=HOME[q](k); cells+=`<div class="cn-c home ${k>=2?'goal':''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;--c:${CN_COL[q]}">${k+1}</div>`; }
      const used=S.quad.indexOf(q); cells+=`<div class="cn-st ${used<0?'off':''}" style="left:${STC[q][0]/15*100}%;top:${STC[q][1]/15*100}%;--c:${CN_COL[q]}">${HORSE(CN_COL[q],'wm')}<span>${used>=0?api.esc(S.seats[used].name):''}</span></div>`; }
    let hs='';
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ const [x,y]=xy(S,s,h), can=!rolling&&my&&s===ME&&S.phase==='move'&&S.moves.includes(h), mv=fresh&&S.last.k==='move'&&S.last.seat===s&&S.last.h===h;
      hs+=`<div class="cn-h ${can?'can':''} ${mv?'mv':''} ${S.horses[s][h]>=53?'done':''}" data-h="${can?h:''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;z-index:${10+Math.round(y*2)}">${HORSE(CN_COL[S.quad[s]])}</div>`; } });
    const st=S.over?api.esc(S.note):rolling?api.esc(S.seats[roller].name)+' đang tung xúc xắc…':S.phase==='roll'?(my?'Lượt bạn — tung xúc xắc':'Chờ '+api.esc(S.seats[S.turn].name)+' tung xúc xắc…'):(my?'Bạn tung được '+S.die+' — chạm con ngựa đang sáng để đi':api.esc(S.seats[S.turn].name)+' tung được '+S.die);
    const canRoll=my&&S.phase==='roll'&&!rolling;
    main.innerHTML=`<div class="cn-pls">${S.seats.map((p,i)=>`<div class="cn-pl ${!S.over&&S.turn===i?'turn':''} ${i===ME?'me':''}" style="--c:${CN_COL[S.quad[i]]}"><i></i><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}<span>${S.horses[i].filter(x=>x>=53).length}/4 về đích${S.scores[i]?' · thắng '+S.scores[i]:''}</span>${!S.over&&S.turn===i?`<em class="tmr" data-ovtm>${left}</em>`:''}</div>`).join('')}</div>
      <div class="cn-wood"><div class="cn-board">${cells}<div class="cn-mid"></div>${hs}</div></div>
      <div class="ov-ctrl cn-ctl"><button class="cn-die ${canRoll?'can':''}" data-a="roll" ${canRoll?'':'disabled'}>${S.die&&!rolling?die(S.die):die(0,'q')}</button><div class="bv-hint">${st}</div>${canRoll?'<button class="tbtn pri" data-a="roll">Tung xúc xắc</button>':''}</div>`;
    Oval.side(S,ME,api,{rowsTab:'Về đích', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.horses[i].filter(x=>x>=53).length+'/4', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq;
      if (S.last.k==='roll'){ if(newRoll) startRoll(S,api); if(S.last.none&&S.last.seat===ME) setTimeout(()=>api.toast('Tung được '+S.last.d+' — không có nước đi'),CN_ROLL_MS); }
      else if(!first){ SFX.pop(); setTimeout(()=>SFX.pop(),90); if(S.last.kick){ SFX.rumble&&SFX.rumble(); api.toast(api.esc(S.seats[S.last.seat].name)+' đá ngựa của '+api.esc(S.seats[S.last.kick.s].name)+' về chuồng!',S.last.seat===ME); } if(S.last.to>=53) SFX.ding&&SFX.ding(); }
      if(!S.over&&S.turn===ME&&S.phase==='roll') setTimeout(()=>SFX.turn(),Math.max(0,S.rollUntil-api.now())); }
    first=false;
    clearTimeout(autoT); if (my&&S.phase==='move'&&S.moves.length===1) autoT=setTimeout(()=>{ const T=window.__S; if(T&&!T.over&&T.turn===ME&&T.phase==='move'&&T.seq===S.seq) api.act({t:'move',h:T.moves[0]}); },Math.max(900,S.rollUntil-api.now()+900));
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Ngựa về đích</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${S.horses[i].filter(x=>x>=53).length}/4</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),900); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-ovtm]'); if(e) e.textContent=Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME||Date.now()<rollEnd) return;
    const b=e.target.closest('[data-a="roll"]'); if(b&&!b.disabled){ api.act({t:'roll'}); return; }
    const hEl=e.target.closest('.cn-h.can'); if(hEl){ clearTimeout(autoT); api.act({t:'move',h:+hEl.dataset.h}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
