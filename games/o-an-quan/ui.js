/* ===================== GIAO DIỆN Ô ĂN QUAN ===================== */
const OAQUI=(()=>{
  let root=null, sel=-1, anim=null, animSeq=0, timer=null, lastOver=false, lastTurn=-1, first=true;
  const stones=(n,q)=>{ let s=q?'<i class="quan"></i>':''; const m=Math.min(n,14); for(let k=0;k<m;k++){ const a=k*2.4, r=14+((k*37)%24); s+=`<i class="dan" style="left:${50+Math.cos(a)*r*(q?1.1:.9)}%;top:${50+Math.sin(a)*r*(q?1.25:.9)}%"></i>`; } return s; };
  function cell(i,D,cls,extra){ const n=D.b[i], q=D.q[i]; return `<div class="oq-c ${cls} ${D.hl===i?'hl':''} ${D.eat===i?'eat':''} ${sel===i?'sel':''}" data-i="${i}"><div class="st">${stones(n,q)}</div><b class="num">${n+(q?10:0)||''}</b>${extra||''}</div>`; }
  function draw(S,ME,api){
    const me=ME===1?1:0, D=anim||S, mine=OAQ.own(me), opp=OAQ.own(1-me).slice().reverse(), qL=me===0?0:6, qR=me===0?6:0, t=api.now();
    const my=!S.over&&!anim&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const plate=i=>Oval.plate({av:api.avatar(S.seats[i].name,i), name:S.seats[i].name, me:i===ME, bot:S.seats[i].bot, l2:'Đã ăn: '+(D.cap?D.cap[i]:S.cap[i])+' điểm', l3:'Thắng '+S.scores[i]+' ván', turn:!S.over&&S.turn===i, tmr:!S.over&&S.turn===i?left:null});
    let h=`<div class="oq-wrap"><div class="oq-pl top">${plate(1-me)}</div>
      <div class="oq-board"><div class="oq-q l">${cell(qL,D,'q')}</div>
        <div class="oq-rows"><div class="oq-row">${opp.map(i=>cell(i,D,'d opp')).join('')}</div><div class="oq-row">${mine.map(i=>cell(i,D,'d mine'+(my&&S.b[i]>0?' can':''), sel===i&&my?`<span class="ar l" data-dir="-1">◀</span><span class="ar r" data-dir="1">▶</span>`:'')).join('')}</div></div>
        <div class="oq-q r">${cell(qR,D,'q')}</div>${anim&&anim.hand?`<div class="oq-hand">Đang cầm <b>${anim.hand}</b> dân</div>`:''}</div>
      <div class="oq-pl bot">${plate(me)}</div>
      <div class="ov-ctrl oq-st">${S.over?api.esc(S.note):anim?api.esc(S.seats[S.mv.seat].name)+' đang rải quân…':S.turn===ME?(sel>=0?'Chọn hướng rải: ◀ trái hoặc ▶ phải':'Lượt bạn — chạm một ô dân của mình (hàng dưới)'):'Chờ '+api.esc(S.seats[S.turn].name)+' đi…'}</div></div>`;
    root.innerHTML=h;
  }
  function step(S,ME,api){
    const st=S.mv.steps[anim.k++]; if(!st){ clearInterval(timer); timer=null; anim=null; draw(S,ME,api); if(S.mv.gain){ SFX.reward&&SFX.reward(); api.toast(api.esc(S.seats[S.mv.seat].name)+' ăn '+S.mv.gain+' điểm!',S.mv.seat===ME); } return; }
    anim.eat=-1; anim.hl=st[1];
    if(st[0]==='pick'){ anim.hand=anim.b[st[1]]; anim.b[st[1]]=0; SFX.clack&&SFX.clack(2); }
    else if(st[0]==='sow'){ anim.b[st[1]]++; anim.hand--; SFX.pop(); }
    else if(st[0]==='eat'){ anim.b[st[1]]=0; anim.q[st[1]]=0; anim.eat=st[1]; anim.cap[S.mv.seat]+=st[2]; SFX.ding&&SFX.ding(); }
    draw(S,ME,api);
  }
  function render(S,ME,api){
    BV.css(); Oval.use('quan');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage oq" id="oq"></div>'; root=document.getElementById('oq'); root.addEventListener('click',onClick); }
    if (S.mv && S.mv.seq!==animSeq){ animSeq=S.mv.seq; sel=-1; if(timer) clearInterval(timer); timer=null; anim=null;
      if (!first && api.now()-S.mv.at<S.mv.steps.length*OAQ_STEP+2000){ anim={b:S.mv.pre.b.slice(),q:S.mv.pre.q.slice(),cap:S.mv.pre.cap.slice(),k:0,hand:0,hl:-1,eat:-1}; timer=setInterval(()=>step(window.__S,Table.API.me(),Table.API),OAQ_STEP); } }
    if (!S.mv) { animSeq=0; if(timer){ clearInterval(timer); timer=null; } anim=null; }
    first=false; if (S.turn!==ME) sel=-1;
    draw(S,ME,api);
    Oval.side(S,ME,api,{rowsTab:'Điểm', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.cap[i]+' điểm', i===ME]), log:S.log});
    if (S.turn!==lastTurn){ lastTurn=S.turn; if(!S.over&&S.turn===ME) setTimeout(()=>SFX.turn(),Math.max(0,S.busyUntil-api.now())); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>{ endModal(window.__S,ME,api); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); },Math.max(900,S.busyUntil-api.now()+600)); }
    if (!S.over) lastOver=false;
  }
  function endModal(S,ME,api){ if(!S.over) return;
    api.modal(S.winner<0?'Ván hòa!':S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!', `<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Điểm ván này</th><th>Số ván thắng</th></tr>${[0,1].map(i=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(S.seats[i].name,i)} ${api.esc(S.seats[i].name)}</td><td><b>${S.cap[i]}</b></td><td>${S.scores[i]}</td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">Quan tính 10 điểm, mỗi dân 1 điểm. Dân còn trên bàn bên nào thuộc về bên đó.</p>`,
      [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]); }
  function tickView(S,ME,api){ if(!root||S.over) return; Oval.tick(Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000)))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over||anim) return; const ME=api.me(); if(S.turn!==ME) return;
    const ar=e.target.closest('[data-dir]'); if(ar&&sel>=0){ const i=sel; sel=-1; api.act({t:'move',i,dir:+ar.dataset.dir}); return; }
    const c=e.target.closest('.oq-c.mine'); if(!c) return; const i=+c.dataset.i; if(S.b[i]<=0){ api.toast('Ô này không có dân'); return; } sel=sel===i?-1:i; SFX.pop(); draw(S,ME,api); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
