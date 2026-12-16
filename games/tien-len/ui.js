/* ===================== GIAO DIỆN TIẾN LÊN ===================== */
const TLUI = (()=>{
  let sel=new Set(), lastSeq=-1, lastTurnKey='', lastOver=false, root=null;
  const $=s=>document.querySelector(s);
  function cardHTML(c, cls, i){ const red=isRed(c);
    return `<div class="pc ${red?'red':''} ${cls||''}" data-c="${c}" style="${i!=null?`--i:${i}`:''}"><span class="tl">${RANKS[rk(c)]}<br>${SUITS[su(c)]}</span><span class="mid">${SUITS[su(c)]}</span><span class="br">${RANKS[rk(c)]}<br>${SUITS[su(c)]}</span></div>`; }
  function backs(n){ let s=''; for(let i=0;i<Math.min(n,13);i++) s+=`<div class="pc back" style="--i:${i}"></div>`; return s; }
  function posOf(S, seat, me){ const n=S.seats.length, rel=(seat-Math.max(0,me)+n)%n;
    const map={2:['bottom','top'],3:['bottom','right','left'],4:['bottom','right','top','left']}[n]; return map[rel]; }
  function render(S, ME, api){
    Oval.use('tienlen');
    if (!root){ document.getElementById('tb-game').innerHTML=`<div class="ov-stage tl-ov" id="tl"></div>`; root=$('#tl'); root.addEventListener('click', onClick); }
    const n=S.seats.length, t=api.now(), me=Math.max(0,ME);
    if (S.over) sel.clear();
    if (ME>=0) [...sel].forEach(c=>{ if(!S.hands[ME].includes(c)) sel.delete(c); });
    const left=Math.max(0, 30-Math.floor((t-S.turnAt)/1000));
    let html=`<div class="ov-tbl felt tl">`;
    S.seats.forEach((p,i)=>{ const rel=(i-me+n)%n, P=Oval.pos(n,rel), top=P.y<50, mine=i===ME, turn=S.turn===i&&!S.over;
      const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:BV.Stake.l2(S,i), l3:S.hands[i].length+' lá trên tay', turn, tmr:turn?left:null, out:S.passed[i]&&!S.over});
      const fan=mine?'':`<div class="fan">${backs(S.hands[i].length)}</div>`;
      const bub=S.passed[i]&&!S.over?'<div class="ov-tag lose">Bỏ lượt</div>':'';
      html+=`<div class="ov-seat tl-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+bub+fan:fan+bub+pl}</div>`; });
    const L=S.last, fresh=L && L.seq!==lastSeq;
    html+=`<div class="ov-mid center">`;
    if (S.pile){ const from=posOf(S,S.pile.by,ME);
      html+=`<div class="pile ${fresh&&L.cards?'in-'+from:''}">${S.pile.cards.map((c,i)=>cardHTML(c,'',i)).join('')}</div><div class="ov-st">${api.esc(S.seats[S.pile.by].name)} · ${TL.label(S.pile)}</div>`; }
    else if (!S.over) html+=`<div class="ov-st big">${S.turn===ME?'Bạn được đánh tự do':api.esc(S.seats[S.turn].name)+' đang ra bài'}</div>`;
    html+=`<div class="ov-pot">VÁN ${S.round}</div></div></div>`;
    if (ME>=0){ const hand=S.hands[ME], my=S.turn===ME && !S.over;
      const cb=TL.classify([...sel]), can = my && sel.size && cb && TL.beats(cb,S.pile);
      html+=`<div class="mine ov-ctrl ${my?'turn':''}">
        <div class="hint">${my?(sel.size?(cb?(TL.beats(cb,S.pile)?'<span class="ok">'+TL.label(cb)+'</span>':'<span class="no">'+TL.label(cb)+' — chưa đủ lớn</span>'):'<span class="no">Bộ bài không hợp lệ</span>'):(S.pile?'Chọn bài lớn hơn để chặn, hoặc bỏ lượt':'Lượt của bạn — chọn bài để đánh')):(S.over?'Ván đã xong':'Chờ '+api.esc(S.seats[S.turn].name)+' đánh…')}</div>
        <div class="hand" style="--n:${hand.length}">${hand.map((c,i)=>cardHTML(c, sel.has(c)?'sel':'', i)).join('')}</div>
        <div class="acts"><button class="tbtn hb" data-a="hintS" ${my?'':'disabled'}>Gợi ý dây</button><button class="tbtn hb" data-a="hintG" ${my?'':'disabled'}>Gợi ý đôi, bộ</button><button class="tbtn" data-a="clear" ${sel.size?'':'disabled'}>Bỏ chọn</button>
          <button class="tbtn" data-a="pass" ${my&&S.pile?'':'disabled'}>Bỏ lượt</button><button class="tbtn pri" data-a="play" ${can?'':'disabled'}>Đánh bài</button></div></div>`;
    } else html+=`<div class="mine ov-ctrl"><div class="hint">Bạn đang xem ván này.</div></div>`;
    root.innerHTML=html+BV.Stake.NOTE+BV.Stake.bar(S,ME,api,'tien-len','Tiến Lên');
    Oval.side(S,ME,api,{rowsTab:'Phỉnh', rowsTitle:'Ván '+S.round+' · 1 điểm = '+S.stake+' phỉnh', rows:BV.Stake.rows(S,ME,api), log:S.log});
    // hiệu ứng & âm thanh
    if (fresh){ lastSeq=L.seq;
      if (L.pass) SFX.pop(); else { SFX.flip(); setTimeout(()=>SFX.flip(),70); if (L.cards.length>=3) setTimeout(()=>SFX.clack(2),120); }
      if (L.chop){ SFX.rumble(); api.toast('CHẶT! '+api.esc(S.seats[L.seat].name)+' — '+TL.label(S.pile), true); const fl=$('.ov-tbl'); if(fl){ fl.classList.remove('shake'); void fl.offsetWidth; fl.classList.add('shake'); } const r=$('.pile').getBoundingClientRect(); FX.confetti(r.left+r.width/2, r.top+r.height/2, 60); }
    }
    const tk=S.turn+':'+S.seq; if (tk!==lastTurnKey){ lastTurnKey=tk; if (S.turn===ME && !S.over) SFX.turn(); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>endModal(S,ME,api), 700); if (S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function tickView(S, ME, api){ if (!root || S.over) return; const t=api.now(); const left=Math.max(0,30-Math.floor((t-S.turnAt)/1000));
    Oval.tick(left);
    if (S.turn===ME && left<=10 && left>0 && left!==tickView.l){ tickView.l=left; SFX.tick(left%2, true); } }
  function endModal(S, ME, api){
    const res=S.result.slice().sort((a,b)=>a.pen-b.pen);
    api.modal(S.winner===ME?'Bạn thắng ván này!':api.esc(S.seats[S.winner].name)+' thắng ván!', `<table class="rt"><tr><th>Người chơi</th><th>Còn lại</th><th>Điểm</th><th>Phỉnh</th></tr>${res.map(r=>`<tr class="${r.i===S.winner?'w':''}"><td>${api.avatar(S.seats[r.i].name,r.i)} ${api.esc(S.seats[r.i].name)}</td><td>${r.i===S.winner?'Hết bài':r.left+' lá'+(r.twos?` (${r.twos} heo)`:'')+(r.cong?' — cóng':'')}</td><td>${r.pen<=0?'+':'−'}${Math.abs(r.pen)}</td><td><b>${BV.Stake.sgn(S.pay[r.i])}</b> <small>(còn ${S.chips[r.i]})</small></td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">Mỗi lá còn lại trừ 1 điểm, mỗi heo (lá 2) còn lại trừ thêm 4, bị cóng (chưa đánh lá nào) trừ gấp đôi. Mỗi điểm = ${S.stake} phỉnh.</p>`,
      [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]);
  }
  function onClick(e){
    const api=Table.API; const c=e.target.closest('.mine .pc'); const b=e.target.closest('[data-a]');
    const S=window.__S; if (!S) return; const ME=api.me();
    if (c){ const v=+c.dataset.c; sel.has(v)?sel.delete(v):sel.add(v); SFX.pop(); render(S,ME,api); return; }
    if (!b || b.disabled) return;
    const a=b.dataset.a;
    if (a==='clear'){ sel.clear(); render(S,ME,api); }
    if (a==='pass'){ sel.clear(); api.act({t:'pass'}); }
    if (a==='play'){ const cs=[...sel]; sel.clear(); api.act({t:'play', c:cs}); }
    if (a==='hintS'||a==='hintG'){ const seq=a==='hintS', isSeq=x=>x.cb.type==='straight'||x.cb.type==='dseq', isGrp=x=>x.cb.type==='pair'||x.cb.type==='triple'||x.cb.type==='quad';
      const legal=TL.combos(S.hands[ME]).filter(x=>TL.beats(x.cb,S.pile)); if (!legal.length){ api.toast('Không có bài nào chặn được — hãy bỏ lượt'); return; }
      let all=legal.filter(seq?isSeq:isGrp);
      if (seq) all.sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top); else all.sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top);
      if (!all.length){ api.toast(seq?'Không có dây (sảnh) nào đánh được lúc này':'Không có đôi, ba hay tứ quý nào đánh được lúc này'); all=legal.slice().sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top); }
      if (onClick.k!==a){ onClick.k=a; onClick.h=0; } sel=new Set(all[(onClick.h++)%all.length].cards); SFX.pop(); render(S,ME,api); }
  }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
