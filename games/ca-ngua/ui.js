/* ===================== GIAO DIỆN CỜ CÁ NGỰA ===================== */
const CNUI=(()=>{
  let root=null, lastSeq=-1, lastOver=false, autoT=null, rolling=0;
  // 52 ô vòng ngoài trên lưới 15×15, bắt đầu từ ô xuất phát của góc dưới
  const PATH=(()=>{ const p=[]; const seg=(x0,y0,dx,dy,n)=>{ for(let k=0;k<n;k++) p.push([x0+dx*k,y0+dy*k]); };
    seg(6,13,0,-1,5); seg(5,8,-1,0,6); seg(0,7,0,0,1); seg(0,6,1,0,6); seg(6,5,0,-1,6); seg(7,0,0,0,1); seg(8,0,0,1,6); seg(9,6,1,0,6); seg(14,7,0,0,1); seg(14,8,-1,0,6); seg(8,9,0,1,6); seg(7,14,0,0,1); seg(6,14,0,0,1); return p; })();
  const HOME=[k=>[7,13-k],k=>[1+k,7],k=>[7,1+k],k=>[13-k,7]];
  const STABLE=[[1.6,10.6],[1.6,1.6],[10.6,1.6],[10.6,10.6]];
  const DIE=['','⚀','⚁','⚂','⚃','⚄','⚅'];
  function xy(S,seat,h){ const q=S.quad[seat], p=S.horses[seat][h];
    if (p<0){ const s=STABLE[q]; return [s[0]+(h%2)*1.9, s[1]+Math.floor(h/2)*1.9]; }
    if (p<=50) return PATH[CN.abs(q,p)]; return HOME[q](p-51); }
  function render(S,ME,api){
    BV.css(); Oval.use('ngua');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage cn" id="cn"></div>'; root=document.getElementById('cn'); root.addEventListener('click',onClick); }
    const n=S.seats.length, t=api.now(), my=!S.over&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const fresh=S.last&&S.last.seq!==lastSeq; if (fresh&&S.last.k==='roll') rolling=Date.now();
    let cells='';
    PATH.forEach(([x,y],a)=>{ const st=a%13===0?Math.floor(a/13):-1, gate=a%13===11?Math.floor((a+2)/13)%4:-1;
      cells+=`<div class="cn-c ${st>=0?'start':''}" style="left:${x/15*100}%;top:${y/15*100}%;${st>=0?'--c:'+CN_COL[st]:gate>=0?'--c:'+CN_COL[gate]+';box-shadow:inset 0 0 0 2px '+CN_COL[gate]:''}">${st>=0?'★':''}</div>`; });
    for (let q=0;q<4;q++){ for (let k=0;k<6;k++){ const [x,y]=HOME[q](k); cells+=`<div class="cn-c home ${k>=2?'goal':''}" style="left:${x/15*100}%;top:${y/15*100}%;--c:${CN_COL[q]}">${k+1}</div>`; }
      const s=STABLE[q], used=S.quad.indexOf(q); cells+=`<div class="cn-st ${used<0?'off':''}" style="left:${(s[0]-1.1)/15*100}%;top:${(s[1]-1.1)/15*100}%;--c:${CN_COL[q]}"><span>${used>=0?api.esc(S.seats[used].name):''}</span></div>`; }
    let hs='';
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ const [x,y]=xy(S,s,h), can=my&&s===ME&&S.phase==='move'&&S.moves.includes(h), mv=fresh&&S.last.k==='move'&&S.last.seat===s&&S.last.h===h;
      hs+=`<div class="cn-h ${can?'can':''} ${mv?'mv':''} ${S.horses[s][h]>=53?'done':''}" data-h="${can?h:''}" style="left:${(x+.5)/15*100}%;top:${(y+.5)/15*100}%;--c:${CN_COL[S.quad[s]]}">♞</div>`; } });
    const st=S.over?api.esc(S.note):S.phase==='roll'?(my?'Lượt bạn — đổ xúc xắc':'Chờ '+api.esc(S.seats[S.turn].name)+' đổ xúc xắc…'):(my?'Bạn đổ được '+S.die+' — chạm con ngựa đang sáng để đi':api.esc(S.seats[S.turn].name)+' đổ được '+S.die);
    let h=`<div class="cn-pls">${S.seats.map((p,i)=>`<div class="cn-pl ${!S.over&&S.turn===i?'turn':''} ${i===ME?'me':''}" style="--c:${CN_COL[S.quad[i]]}"><i></i><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}<span>${S.horses[i].filter(x=>x>=53).length}/4 về đích${S.scores[i]?' · thắng '+S.scores[i]:''}</span>${!S.over&&S.turn===i?`<em class="tmr" data-ovtm>${left}</em>`:''}</div>`).join('')}</div>
      <div class="cn-board">${cells}<div class="cn-mid">♞</div>${hs}</div>
      <div class="ov-ctrl cn-ctl"><button class="cn-die ${my&&S.phase==='roll'?'can':''} ${fresh&&S.last.k==='roll'?'roll':''}" data-a="roll" ${my&&S.phase==='roll'?'':'disabled'}>${S.die?DIE[S.die]:'?'}</button><div class="bv-hint">${st}</div>${my&&S.phase==='roll'?'<button class="tbtn pri" data-a="roll">Đổ xúc xắc</button>':''}</div>`;
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Về đích', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.horses[i].filter(x=>x>=53).length+'/4', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq; if(S.last.k==='roll'){ SFX.clack(4); if(S.last.none&&S.last.seat===ME) api.toast('Đổ '+S.last.d+' — không có nước đi'); } else { SFX.pop(); setTimeout(()=>SFX.pop(),90); if(S.last.kick){ SFX.rumble&&SFX.rumble(); api.toast(api.esc(S.seats[S.last.seat].name)+' đá ngựa của '+api.esc(S.seats[S.last.kick.s].name)+' về chuồng!',S.last.seat===ME); } if(S.last.to>=53) SFX.ding&&SFX.ding(); }
      if(!S.over&&S.turn===ME&&S.phase==='roll') SFX.turn(); }
    clearTimeout(autoT); if (my&&S.phase==='move'&&S.moves.length===1) autoT=setTimeout(()=>{ const T=window.__S; if(T&&!T.over&&T.turn===ME&&T.phase==='move'&&T.seq===S.seq) api.act({t:'move',h:T.moves[0]}); },900);
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Ngựa về đích</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${S.horses[i].filter(x=>x>=53).length}/4</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),900); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-ovtm]'); if(e) e.textContent=Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME) return;
    const b=e.target.closest('[data-a="roll"]'); if(b&&!b.disabled){ api.act({t:'roll'}); return; }
    const hEl=e.target.closest('.cn-h.can'); if(hEl){ clearTimeout(autoT); api.act({t:'move',h:+hEl.dataset.h}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
