/* ===================== GIAO DIỆN POKER ===================== */
const PKUI=(()=>{
  let root=null, last='', shown=0, dealt=-1, raise=0, lastAct=0, lastStreet=-1;
  const $=s=>document.querySelector(s);
  const STREET=['Trước Flop','Flop','Turn','River'];
  function render(S,ME,api){
    Cards.css(); Oval.use('poker');
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="pk" class="ov-stage"></div>'; root=$('#pk'); root.addEventListener('click',onClick); root.addEventListener('input',onInput); }
    const n=S.seats.length, t=api.now(), me=Math.max(0,ME), res=S.result, pot=PK.pot(S);
    const fresh = S.handNo!==dealt; dealt=S.handNo; const dc=fresh?'deal':'';
    const best = res&&res.bestCards ? res.bestCards : {};
    const winners = res ? res.won.map((w,i)=>w>0?i:-1).filter(i=>i>=0) : [];
    const hl = new Set(); winners.forEach(w=>(best[w]||[]).forEach(c=>hl.add(c)));
    const st=S.phase==='wait'?'Chờ người chơi mua thêm phỉnh để chia ván mới':res?(winners.map(w=>api.esc(S.seats[w].name)).join(', ')+' thắng'+(res.byFold?'':' · '+res.desc[winners[0]])):(S.toAct===ME?'Đến lượt bạn · '+STREET[S.street]:STREET[S.street]+' · chờ '+api.esc(S.seats[S.toAct]?S.seats[S.toAct].name:''));
    let h=`<div class="ov-tbl pk"><div class="ov-mid"><div class="ov-pot">TỔNG CƯỢC <b>${pot}</b> · mù ${PK_SB}/${PK_BB}</div>
      <div class="board">${[0,1,2,3,4].map(k=>S.board[k]!=null?Cards.face(S.board[k],(k>=shown?'flip ':'')+(hl.has(S.board[k])?'hl':''),k):'<div class="ov-slot"></div>').join('')}</div>
      <div class="ov-st">${st}</div></div>`;
    S.seats.forEach((p,i)=>{ const rel=(i-me+n)%n, P=Oval.pos(n,rel), mine=i===ME, fold=S.folded[i], top=P.y<50;
      const open = mine || (res && !res.byFold && !fold);
      const left = S.toAct===i && !res ? Math.max(0,30-Math.floor((t-S.turnAt)/1000)) : null;
      const badge = i===S.sbSeat?'<span class="ov-badge">SB</span>':i===S.bbSeat?'<span class="ov-badge">BB</span>':'';
      let tag=''; if(res&&res.won[i]) tag=`<div class="ov-tag win">+${res.won[i]}${res.desc[i]?' · '+res.desc[i]:''}</div>`; else if(res&&res.desc[i]) tag=`<div class="ov-tag lose">${res.desc[i]}</div>`;
      else if(fold) tag='<div class="ov-tag lose">Bỏ bài</div>'; else if(S.allin[i]) tag='<div class="ov-tag win">Tất tay</div>'; else if(S.lastAct&&S.lastAct.seat===i) tag=`<div class="ov-tag info">${S.lastAct.txt}</div>`;
      const cards=`<div class="cards ${mine?'mine':''}">${S.hands[i].map((c,k)=>open?Cards.face(c,(hl.has(c)?'hl ':'')+dc,k):Cards.back(dc,k)).join('')}</div>`;
      const bet=S.bet[i]?`<div class="betc">${Cards.chip(S.bet[i]>=500?500:S.bet[i]>=100?100:S.bet[i]>=50?50:10)}<span>${S.bet[i]}</span></div>`:'';
      const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:S.chips[i]+' phỉnh', l3:S.bet[i]?'Đang cược '+S.bet[i]:(fold?(S.chips[i]<=0&&!S.contrib[i]?'Hết phỉnh':'Đã bỏ bài'):'Chưa cược'), turn:S.toAct===i&&!res, tmr:left, dealer:i===S.btn, out:fold, badge});
      h+=`<div class="ov-seat pk-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+tag+cards+bet:bet+cards+tag+pl}</div>`; });
    h+=`</div>`;
    if (ME>=0){ const my=S.phase==='hand'&&S.toAct===ME, need=Math.max(0,S.cur-S.bet[ME]), max=S.bet[ME]+S.chips[ME], min=Math.min(max,S.cur+S.minRaise);
      if (!my) raise=0; if (raise<min||raise>max) raise=min;
      const pre=f=>Math.min(max,Math.max(min,S.cur+Math.floor((pot+need)*f)));
      h+=`<div class="ctrl ov-ctrl"><div class="btns"><span>Phỉnh: <b>${S.chips[ME]}</b>${need?` · cần theo <b>${Math.min(need,S.chips[ME])}</b>`:''}</span>
        <button class="tbtn" data-a="fold" ${my?'':'disabled'}>Bỏ bài</button>
        ${need?`<button class="tbtn pri" data-a="call" ${my?'':'disabled'}>Theo ${Math.min(need,S.chips[ME])}</button>`:`<button class="tbtn pri" data-a="check" ${my?'':'disabled'}>Xem (check)</button>`}
        <button class="tbtn gold" data-a="raise" ${my&&max>S.cur?'':'disabled'}>${raise>=max?'Tất tay '+max:(S.cur?'Tố lên ':'Cược ')+raise}</button></div>
        ${my&&max>S.cur?`<div class="btns rz"><input type="range" min="${min}" max="${max}" step="10" value="${raise}" data-r>
          <button class="tbtn sm" data-p="${pre(.5)}">½ hũ</button><button class="tbtn sm" data-p="${pre(1)}">1 hũ</button><button class="tbtn sm" data-p="${max}">Tất tay</button></div>`:''}</div>`; }
    h+=`<p class="note ov-note">Phỉnh đổi từ xu trong ví: 1 xu = 100 phỉnh. Rời bàn, phỉnh còn lại được đổi ngược ra xu. Chơi để giải trí, không quy đổi thành tiền thật.</p>`;
    root.innerHTML=h+(window.PBGbet?PBGbet({game:'poker',name:'Poker',S,ME,api,chips:S.chips,min:PK_BB}):''); shown=S.board.length;
    Oval.side(S,ME,api,{rowsTab:'Phỉnh', rowsTitle:'Ván '+(S.handNo||1), rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.chips[i], i===ME]).sort((x,y)=>y[1]-x[1]), log:S.log});
    const key=S.handNo+'|'+S.street+'|'+(S.lastAct?S.lastAct.n:0)+'|'+S.phase;
    if (key!==last){ last=key;
      if (S.lastAct && S.lastAct.n!==lastAct){ lastAct=S.lastAct.n; const k=S.lastAct.k; if(k==='fold') SFX.flip(); else if(k==='check') SFX.pop(); else SFX.clack(k==='raise'?3:2); }
      if (S.street!==lastStreet){ if(S.street>0) SFX.flip(); lastStreet=S.street; }
      if (S.phase==='hand' && S.toAct===ME) SFX.hiss&&SFX.hiss();
      if (res && winners.includes(ME)){ SFX.reward(); api.toast('Bạn ăn '+res.won[ME]+' phỉnh!',true); FX.confetti(innerWidth/2, innerHeight*.5, 70); } }
  }
  function tickView(S,ME,api){ Oval.tick(Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onInput(e){ if(e.target.dataset.r!=null){ raise=+e.target.value; const b=root.querySelector('[data-a="raise"]'); const max=+e.target.max; if(b) b.textContent=raise>=max?'Tất tay '+max:'Tố lên '+raise; } }
  function onClick(e){ const api=Table.API; const b=e.target.closest('[data-a],[data-p]'); if(!b||b.disabled) return; SFX.pop();
    if (b.dataset.p){ raise=+b.dataset.p; const r=root.querySelector('[data-r]'); if(r){ r.value=raise; onInput({target:r}); } return; }
    const a=b.dataset.a; if(a==='raise') api.act({t:'raise',to:raise}); else api.act({t:a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
