/* ===================== GIAO DIỆN CÁT TÊ ===================== */
const CTUI=(()=>{
  let root=null, sel=-1, lastSeq=-1, lastOver=false, lastTurn='';
  function playsHTML(S,api,plays,w){ return `<div class="ct-trick">${plays.map((p,k)=>`<div class="ct-p ${p.seat===w?'w':''}">${p.down?Cards.back('deal',0):Cards.face(p.c,(p.lose?'dim ':'')+'deal',0)}<span>${api.esc(S.seats[p.seat].name)}</span></div>`).join('')}</div>`; }
  function render(S,ME,api){
    BV.css(); Oval.use('catte');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage bv ct" id="ct"></div>'; root=document.getElementById('ct'); root.addEventListener('click',onClick); }
    const n=S.seats.length, t=api.now(), me=Math.max(0,ME), left=Math.max(0,30-Math.floor((t-S.turnAt)/1000));
    if (ME<0 || !S.hands[ME].includes(sel)) sel=-1;
    let h='<div class="ov-tbl">';
    S.seats.forEach((p,i)=>{ const P=Oval.pos(n,(i-me+n)%n), top=P.y<50, mine=i===ME, turn=!S.over&&S.turn===i;
      const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:(S.scores[i]>=0?'+':'')+S.scores[i]+' điểm', l3:S.alive[i]?'Thắng '+S.won[i]+' vòng':'Bị loại', turn, tmr:turn?left:null, out:!S.alive[i]});
      const fan=mine?'':(S.over&&S.hands[i].length?`<div class="cards">${S.hands[i].map((c,k)=>Cards.face(c,'',k)).join('')}</div>`:`<div class="fan">${BV.backs(S.hands[i].length,6)}</div>`);
      const tag=S.over&&i===S.winner?'<div class="ov-tag win">Thắng ván</div>':!S.alive[i]?'<div class="ov-tag lose">Tùng</div>':S.won[i]?`<div class="ov-tag info">${'★'.repeat(S.won[i])}</div>`:'';
      h+=`<div class="ov-seat bv-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+tag+fan:fan+tag+pl}</div>`; });
    let mid='';
    if (S.over) mid=(S.final?playsHTML(S,api,S.final.plays,S.final.w):'')+`<div class="ov-st">${api.esc(S.note)}</div>`;
    else if (S.trick.length) mid=playsHTML(S,api,S.trick,S.best&&S.best.seat)+`<div class="ov-st">${S.turn===ME?'Lượt bạn: chặn bằng lá cùng chất lớn hơn, hoặc úp 1 lá':'Chờ '+api.esc(S.seats[S.turn].name)+'…'}</div>`;
    else mid=(S.lastTrick?`<div class="ct-last">Vòng ${S.lastTrick.round}: ${api.esc(S.seats[S.lastTrick.w].name)} thắng</div>`:'')+`<div class="ov-st">${S.turn===ME?'Bạn đánh trước — chọn 1 lá':api.esc(S.seats[S.turn].name)+' đang ra bài'}</div>`;
    h+=`<div class="ov-mid">${mid}<div class="ov-pot">VÒNG <b>${Math.min(6,S.round)}</b>/6${S.round<=4?' · 4 vòng đầu phải thắng ít nhất 1 vòng':S.round===5?' · vòng áp chót':''}</div></div></div>`;
    if (ME>=0){ const hand=S.hands[ME], my=!S.over&&S.turn===ME, lead=!S.trick.length, canUp=my&&sel>=0&&(lead||CT.canBeat(S,sel));
      h+=`<div class="bv-mine ov-ctrl ${my?'turn':''}"><div class="bv-hint">${S.over?'Ván đã xong':!S.alive[ME]?'<span class="no">Bạn đã bị loại (không thắng vòng nào trong 4 vòng đầu)</span>':my?(sel<0?'Chọn 1 lá':(lead?'<span class="ok">Đánh '+Cards.name(sel)+'</span>':(canUp?'<span class="ok">'+Cards.name(sel)+' chặn được</span>':'<span class="no">'+Cards.name(sel)+' không chặn được — chỉ có thể úp</span>'))):'Chờ lượt…'}</div>
        <div class="bv-hand" style="--n:${Math.max(2,hand.length)}">${hand.map((c,i)=>Cards.face(c,(c===sel?'sel ':'')+(my&&!lead&&!CT.canBeat(S,c)?'off':''),i)).join('')}</div>
        <div class="bv-acts"><button class="tbtn" data-a="down" ${my&&!lead&&sel>=0?'':'disabled'}>Úp lá này</button><button class="tbtn pri" data-a="up" ${canUp?'':'disabled'}>${lead?'Đánh':'Chặn'}</button></div></div>`;
    } else h+='<div class="bv-mine ov-ctrl"><div class="bv-hint">Bạn đang xem ván này.</div></div>';
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Điểm', rowsTitle:'Ván '+S.gno, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), (S.scores[i]>=0?'+':'')+S.scores[i], i===ME]).sort((x,y)=>parseInt(y[1])-parseInt(x[1])), log:S.log});
    if (S.seq!==lastSeq){ lastSeq=S.seq; SFX.flip(); if(!S.trick.length&&S.lastTrick&&!S.over) setTimeout(()=>SFX.ding&&SFX.ding(),150); }
    const tk=S.turn+':'+S.seq; if(tk!==lastTurn){ lastTurn=tk; if(!S.over&&S.turn===ME) SFX.turn(); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>endModal(S,ME,api),1500); if(S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function endModal(S,ME,api){ if(!S.over) return; const res=S.result.slice().sort((a,b)=>a.pen-b.pen);
    api.modal(S.winner===ME?'Bạn thắng ván này!':api.esc(S.seats[S.winner].name)+' thắng ván!', `<p><b>${api.esc(S.note)}</b></p><table class="rt"><tr><th>Người chơi</th><th>Kết quả</th><th>Ván này</th><th>Tổng</th></tr>${res.map(r=>`<tr class="${r.i===S.winner?'w':''}"><td>${api.avatar(S.seats[r.i].name,r.i)} ${api.esc(S.seats[r.i].name)}</td><td>${r.i===S.winner?'Thắng':r.dead?'Bị loại (tùng)':'Thua vòng cuối'}</td><td><b>${r.pen<=0?'+':'−'}${Math.abs(r.pen)}</b></td><td>${S.scores[r.i]}</td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">Người thắng nhận điểm của cả bàn. Thua ở vòng cuối −1, bị loại sau 4 vòng −2, bị thắng trắng −3.</p>`,
      [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]); }
  function tickView(S,ME,api){ if(!root||S.over) return; Oval.tick(Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me();
    const c=e.target.closest('.bv-hand .pc'); if(c){ const v=+c.dataset.c; sel=sel===v?-1:v; SFX.pop(); render(S,ME,api); return; }
    const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; const x=sel; sel=-1; api.act({t:'play',c:x,down:b.dataset.a==='down'}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
