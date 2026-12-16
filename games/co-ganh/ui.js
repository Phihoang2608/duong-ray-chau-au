/* ===================== GIAO DIỆN CỜ GÁNH ===================== */
const CGUI=(()=>{
  let root=null, sel=-1, lastSeq=-1, lastOver=false;
  const COL=['#3b82f6','#ef4444'], NAME=['Xanh','Đỏ'];
  function render(S,ME,api){
    BV.css(); Oval.use('ganh');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage cg" id="cg"></div>'; root=document.getElementById('cg'); root.addEventListener('click',onClick); }
    const me=ME===1?1:0, flip=me===1, t=api.now(), my=!S.over&&S.turn===ME, cnt=CG.count(S.g), left=Math.max(0,30-Math.floor((t-S.turnAt)/1000));
    const P=i=>{ const j=flip?24-i:i; return [10+(j%5)*20, 10+Math.floor(j/5)*20]; };
    if (!my || S.g[sel]!==ME) sel=-1;
    const tg=sel>=0?CG.moves(S.g,ME).filter(m=>m[0]===sel).map(m=>m[1]):[];
    let ln=''; for(let k=0;k<5;k++){ ln+=`<line x1="10" y1="${10+k*20}" x2="90" y2="${10+k*20}"/><line x1="${10+k*20}" y1="10" x2="${10+k*20}" y2="90"/>`; }
    ln+='<line x1="10" y1="10" x2="90" y2="90"/><line x1="90" y1="10" x2="10" y2="90"/><line x1="50" y1="10" x2="90" y2="50"/><line x1="90" y1="50" x2="50" y2="90"/><line x1="50" y1="90" x2="10" y2="50"/><line x1="10" y1="50" x2="50" y2="10"/>';
    let pcs=''; const fresh=S.last&&S.last.seq!==lastSeq;
    for(let i=0;i<25;i++){ const [x,y]=P(i), v=S.g[i];
      if (tg.includes(i)) pcs+=`<div class="cg-t" data-to="${i}" style="left:${x}%;top:${y}%"></div>`;
      if (v<0) continue; const can=my&&v===ME&&CG.moves(S.g,ME).some(m=>m[0]===i);
      pcs+=`<div class="cg-p ${can?'can':''} ${sel===i?'sel':''} ${S.last&&S.last.to===i?'last':''} ${fresh&&S.last.fl.includes(i)?'flip':''} ${fresh&&S.last.to===i?'mv':''}" data-i="${i}" style="left:${x}%;top:${y}%;--c:${COL[v]}"></div>`; }
    if (S.last){ const [x,y]=P(S.last.f); pcs+=`<div class="cg-from" style="left:${x}%;top:${y}%"></div>`; }
    const plate=i=>Oval.plate({av:api.avatar(S.seats[i].name,i), name:S.seats[i].name, me:i===ME, bot:S.seats[i].bot, l2:'Quân '+NAME[i]+': '+cnt[i], l3:'Thắng '+S.scores[i]+' ván', turn:!S.over&&S.turn===i, tmr:!S.over&&S.turn===i?left:null});
    root.innerHTML=`<div class="cg-wrap"><div class="cg-pl">${plate(1-me)}</div>
      <div class="cg-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${ln}</svg>${pcs}</div>
      <div class="cg-pl">${plate(me)}</div>
      <div class="ov-ctrl cg-st">${S.over?api.esc(S.note):my?(sel>=0?'Chạm điểm sáng để đi tới':'Lượt bạn — chạm một quân '+NAME[ME]+' để chọn'):'Chờ '+api.esc(S.seats[S.turn].name)+' đi…'} <small>· nước ${S.n}/${CG_MAXMOVES}</small></div></div>`;
    Oval.side(S,ME,api,{rowsTab:'Quân', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), cnt[i]+' quân', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq; SFX.clack(2); if(S.last.fl.length){ setTimeout(()=>SFX.ding&&SFX.ding(),150); api.toast(api.esc(S.seats[S.last.seat].name)+' bắt '+S.last.fl.length+' quân!',S.last.seat===ME); } if(!S.over&&S.turn===ME) SFX.turn(); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner<0?'Ván hòa!':S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Quân còn lại</th><th>Số ván thắng</th></tr>${[0,1].map(i=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(S.seats[i].name,i)} ${api.esc(S.seats[i].name)}</td><td>${cnt[i]}</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),900); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function tickView(S,ME,api){ if(!root||S.over) return; Oval.tick(Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME) return;
    const to=e.target.closest('[data-to]'); if(to&&sel>=0){ const f=sel; sel=-1; api.act({t:'move',f,to:+to.dataset.to}); return; }
    const p=e.target.closest('.cg-p'); if(p){ const i=+p.dataset.i; if(S.g[i]!==ME) return; sel=sel===i?-1:i; SFX.pop(); render(S,ME,api); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
