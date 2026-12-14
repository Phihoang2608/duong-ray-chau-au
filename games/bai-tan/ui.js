/* ===================== GIAO DIỆN BÀI TẤN ===================== */
const TANUI=(()=>{
  let root=null, lastSeq=-1, lastKey='', lastOver=false;
  function render(S,ME,api){
    BV.css(); Oval.use('tan');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage bv tan" id="tan"></div>'; root=document.getElementById('tan'); root.addEventListener('click',onClick); }
    const n=S.seats.length, t=api.now(), me=Math.max(0,ME), act=S.over?-1:(S.phase==='att'?S.thrower:S.def), left=Math.max(0,30-Math.floor((t-S.turnAt)/1000));
    const fresh=S.last&&S.last.seq!==lastSeq;
    let h='<div class="ov-tbl">';
    S.seats.forEach((p,i)=>{ const P=Oval.pos(n,(i-me+n)%n), top=P.y<50, mine=i===ME, out=!S.hands[i].length&&(S.order.includes(i)||S.over);
      const role=S.over?'':(i===S.def?'<span class="ov-badge tan-d">Đỡ</span>':i===S.att?'<span class="ov-badge tan-a">Tấn</span>':'');
      const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:BV.Stake.l2(S,i), l3:out?'Đã thoát':S.hands[i].length+' lá', turn:act===i, tmr:act===i?left:null, out, badge:role});
      const fan=mine?'':(S.over&&S.hands[i].length?`<div class="cards">${S.hands[i].slice(0,10).map((c,k)=>Cards.face(c,'',k)).join('')}</div>`:`<div class="fan">${BV.backs(S.hands[i].length,10)}</div>`);
      const tag=S.over&&i===S.loser?'<div class="ov-tag lose">Thua</div>':out?`<div class="ov-tag win">Thoát thứ ${S.order.indexOf(i)+1}</div>`:'';
      h+=`<div class="ov-seat bv-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+tag+fan:fan+tag+pl}</div>`; });
    const st=S.over?api.esc(S.note):(S.phase==='att'?(S.thrower===ME?(S.table.length?'Bạn có thể tấn thêm lá cùng số, hoặc thôi':'Bạn tấn — chọn 1 lá để đánh'):api.esc(S.seats[S.thrower].name)+' đang tấn '+api.esc(S.seats[S.def].name)):(S.def===ME?'Bạn phải đỡ: lá cùng chất lớn hơn hoặc chất chủ':api.esc(S.seats[S.def].name)+' đang đỡ'));
    h+=`<div class="ov-mid"><div class="tan-row"><div class="tan-deck">${S.deck.length?Cards.face(S.trumpCard,'tr')+(S.deck.length>1?Cards.back('dk'):'')+`<span class="cnt">${S.deck.length}</span>`:`<div class="tan-su ${S.trump>=2?'red':''}">${Cards.SU[S.trump]}</div>`}<div class="lb">Chất chủ ${Cards.SU[S.trump]}</div></div>
      <div class="tan-tb">${S.table.map((p,k)=>`<div class="pair">${Cards.face(p.a,fresh&&S.last.k==='atk'&&k===S.table.length-1?'deal':'')}${p.d!=null?Cards.face(p.d,'df '+(fresh&&S.last.k==='beat'&&S.last.c===p.d?'deal':'')):''}</div>`).join('')||'<div class="ov-slot"></div>'}</div></div>
      <div class="ov-st">${st}</div></div></div>`;
    if (ME>=0){ const hand=S.hands[ME], my=act===ME; let ok=new Set();
      if (my) (S.phase==='att'?TAN.canThrow(S,ME):hand.filter(c=>TAN.canBeat(S,c,TAN.open(S).a))).forEach(c=>ok.add(c));
      h+=`<div class="bv-mine ov-ctrl ${my?'turn':''}"><div class="bv-hint">${S.over?'Ván đã xong':my?(S.phase==='att'?'Chạm vào lá sáng để tấn':(ok.size?'Chạm vào lá sáng để đỡ, hoặc bốc bài':'<span class="no">Không có lá nào đỡ được — phải bốc bài</span>')):(hand.length?'Chờ lượt…':'Bạn đã hết bài — thoát an toàn!')}</div>
        <div class="bv-hand" style="--n:${Math.max(2,hand.length)}">${hand.map((c,i)=>Cards.face(c,(my&&!ok.has(c)?'off ':'')+(TAN.isTrump(S,c)?'trp':''),i)).join('')}</div>
        <div class="bv-acts"><button class="tbtn" data-a="done" ${my&&S.phase==='att'&&S.table.length?'':'disabled'}>Thôi tấn</button><button class="tbtn pri" data-a="take" ${my&&S.phase==='def'?'':'disabled'}>Bốc bài</button></div></div>`;
    } else h+='<div class="bv-mine ov-ctrl"><div class="bv-hint">Bạn đang xem ván này.</div></div>';
    root.innerHTML=h+BV.Stake.NOTE+BV.Stake.bar(S,ME,api,'bai-tan','Bài Tấn');
    Oval.side(S,ME,api,{rowsTab:'Phỉnh', rowsTitle:'Ván '+S.round+' · 1 phần = '+S.stake+' phỉnh', rows:BV.Stake.rows(S,ME,api), log:S.log});
    if (fresh){ lastSeq=S.last.seq; const k=S.last.k; if(k==='atk'){ SFX.flip(); } else if(k==='beat'){ SFX.flip(); setTimeout(()=>SFX.pop(),80); } else if(k==='take'){ SFX.clack(3); api.toast(api.esc(S.seats[S.last.seat].name)+' bốc hết bài trên bàn'); } else SFX.pop(); }
    const key=act+':'+S.phase; if (key!==lastKey){ lastKey=key; if(act===ME) SFX.turn(); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>endModal(S,ME,api),900); if(S.loser!==ME&&ME>=0){ SFX.fanfare(); if(S.winner===ME) FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function endModal(S,ME,api){ if(!S.over) return;
    api.modal(S.loser===ME?'Bạn thua ván này':S.winner===ME?'Bạn thoát đầu tiên!':api.esc(S.note), `<table class="rt"><tr><th>Thứ tự</th><th>Người chơi</th><th>Phần</th><th>Phỉnh</th></tr>${S.order.map((j,p)=>`<tr class="${p===0?'w':''}"><td>${j===S.loser?'Thua':'Thoát thứ '+(p+1)}</td><td>${api.avatar(S.seats[j].name,j)} ${api.esc(S.seats[j].name)}</td><td>${BV.Stake.sgn(S.pts[j])}</td><td><b>${BV.Stake.sgn(S.pay[j])}</b> <small>(còn ${S.chips[j]})</small></td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">Người thua trả cho người thoát đầu tiên 2 phần, mỗi người thoát sau 1 phần. Mỗi phần = ${S.stake} phỉnh.</p>`,
      [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]); }
  function tickView(S,ME,api){ if(!root||S.over) return; Oval.tick(Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me();
    const b=e.target.closest('[data-a]'); if(b){ if(!b.disabled){ SFX.pop(); api.act({t:b.dataset.a}); } return; }
    const c=e.target.closest('.bv-hand .pc'); if(!c) return; if(c.classList.contains('off')){ api.toast(S.phase==='att'?'Chỉ được tấn thêm lá cùng số với bài trên bàn':'Lá này không đỡ được'); return; }
    const act=S.phase==='att'?S.thrower:S.def; if(act!==ME) return; api.act({t:S.phase==='att'?'atk':'beat', c:+c.dataset.c}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
