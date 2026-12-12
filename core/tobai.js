/* GIAO DIỆN CHUNG CHO GAME TỐ (Liêng, Xì Tố) — core/tobai.js
   BetUI.make({theme, id, name, min, up(S,i,k,ME): lá thứ k của ghế i có ngửa không (khi chưa so bài), hl(S): tập lá nổi bật khi so bài, mid(S,api): dòng giữa bàn, peek(S,ME): nhãn bài của tôi}) */
const BetUI = (()=>{
  function make(o){
    let root=null, last='', raise=0, lastAct=0, dealt=-1, plen=[];
    const B=BV.Bet;
    function render(S,ME,api){
      BV.css(); Oval.use(o.theme);
      if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage bv tob" id="tob"></div>'; root=document.getElementById('tob'); root.addEventListener('click',onClick); root.addEventListener('input',onInput); }
      const n=S.seats.length, t=api.now(), me=Math.max(0,ME), res=S.result, pot=B.pot(S);
      const fresh=S.handNo!==dealt; if(fresh){ dealt=S.handNo; plen=[]; }
      const winners=res?res.won.map((w,i)=>w>0?i:-1).filter(i=>i>=0):[];
      const st=S.phase==='wait'?'Chờ người chơi mua thêm phỉnh để chia ván mới':res?(winners.map(w=>api.esc(S.seats[w].name)).join(', ')+' thắng'+(res.byFold?' (mọi người úp bài)':res.desc[winners[0]]?' · '+res.desc[winners[0]]:'')):(S.toAct===ME?'Đến lượt bạn':'Chờ '+api.esc(S.seats[S.toAct]?S.seats[S.toAct].name:'')+'…');
      let h=`<div class="ov-tbl"><div class="ov-mid"><div class="ov-pot">TỔNG CƯỢC <b>${pot}</b>${o.mid?'<span class="x"> · '+o.mid(S,api)+'</span>':''}</div><div class="ov-st">${st}</div></div>`;
      const total=S.hands.reduce((a,x)=>a+x.length,0);
      S.seats.forEach((p,i)=>{ const P=Oval.pos(n,(i-me+n)%n), mine=i===ME, fold=S.folded[i], top=P.y<50, showAll=res&&!res.byFold&&!fold;
        const leftS=S.toAct===i&&!res?Math.max(0,30-Math.floor((t-S.turnAt)/1000)):null;
        let tag=''; if(res&&res.won[i]) tag=`<div class="ov-tag win">+${res.won[i]}${res.desc[i]?' · '+res.desc[i]:''}</div>`; else if(res&&res.desc[i]&&!fold) tag=`<div class="ov-tag lose">${res.desc[i]}</div>`;
        else if(S.sit&&S.sit[i]) tag='<div class="ov-tag lose">Hết phỉnh</div>'; else if(fold) tag='<div class="ov-tag lose">Úp bài</div>'; else if(S.allin[i]) tag='<div class="ov-tag win">Tất tay</div>'; else if(S.lastAct&&S.lastAct.seat===i) tag=`<div class="ov-tag info">${S.lastAct.txt}</div>`; else if(mine&&o.peek&&S.hands[i].length) tag=`<div class="ov-tag info">${o.peek(S,i)}</div>`;
        const cards=`<div class="cards ${fold?'fd':''}">${S.hands[i].map((c,k)=>{ const up=showAll||o.up(S,i,k,ME); const cls=(k>=(plen[i]||0)?'deal ':'')+(mine&&!o.up(S,i,k,-1)&&!showAll?'mine-hid ':''); return up?Cards.face(c,cls+(res&&winners.includes(i)&&!res.byFold?'hl':''),k):Cards.back(cls,k); }).join('')}</div>`;
        const bet=S.bet[i]?`<div class="bv-betc">${Cards.chip(S.bet[i]>=500?500:S.bet[i]>=100?100:S.bet[i]>=50?50:10)}<span>${S.bet[i]}</span></div>`:'';
        const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:S.chips[i]+' phỉnh', l3:S.contrib[i]?'Đã góp '+S.contrib[i]:'', turn:S.toAct===i&&!res, tmr:leftS, dealer:i===S.btn, out:fold});
        h+=`<div class="ov-seat bv-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+tag+cards+bet:bet+cards+tag+pl}</div>`; });
      h+='</div>';
      if (ME>=0){ const my=S.phase==='hand'&&S.toAct===ME, need=Math.max(0,(S.cur||0)-S.bet[ME]), max=S.bet[ME]+S.chips[ME], min=Math.min(max,(S.cur||0)+(S.minRaise||o.min));
        if (!my) raise=0; if (raise<min||raise>max) raise=min;
        const pre=f=>Math.min(max,Math.max(min,(S.cur||0)+Math.floor((pot+need)*f/10)*10));
        h+=`<div class="bv-mine ov-ctrl ${my?'turn':''}"><div class="bv-acts"><span>Phỉnh: <b>${S.chips[ME]}</b>${need?` · cần theo <b>${Math.min(need,S.chips[ME])}</b>`:''}</span>
          <button class="tbtn" data-a="fold" ${my?'':'disabled'}>Úp bài</button>
          ${need?`<button class="tbtn pri" data-a="call" ${my?'':'disabled'}>Theo ${Math.min(need,S.chips[ME])}</button>`:`<button class="tbtn pri" data-a="check" ${my?'':'disabled'}>Xem</button>`}
          <button class="tbtn gold" data-a="raise" ${my&&max>S.cur?'':'disabled'}>${raise>=max?'Tất tay '+max:'Tố '+raise}</button></div>
          ${my&&max>S.cur?`<div class="bv-acts"><input type="range" min="${min}" max="${max}" step="10" value="${raise}" data-r><button class="tbtn sm" data-p="${pre(.5)}">½ hũ</button><button class="tbtn sm" data-p="${pre(1)}">1 hũ</button><button class="tbtn sm" data-p="${max}">Tất tay</button></div>`:''}</div>`; }
      h+=`<p class="ov-note">Phỉnh đổi từ xu trong ví: 1 xu = 100 phỉnh. Rời bàn, phỉnh còn lại được đổi ngược ra xu. Chơi để giải trí, không quy đổi thành tiền thật.</p>`;
      root.innerHTML=h+(window.PBGbet?PBGbet({game:o.id,name:o.name,S,ME,api,chips:S.chips,min:o.need||o.min}):''); plen=S.hands.map(x=>x.length);
      Oval.side(S,ME,api,{rowsTab:'Phỉnh', rowsTitle:'Ván '+(S.handNo||1), rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.chips[i], i===ME]).sort((x,y)=>y[1]-x[1]), log:S.log});
      const key=S.handNo+'|'+total+'|'+(S.lastAct?S.lastAct.n:0)+'|'+S.phase;
      if (key!==last){ last=key;
        if (S.lastAct && S.lastAct.n!==lastAct){ lastAct=S.lastAct.n; const k=S.lastAct.k; if(k==='fold') SFX.flip(); else if(k==='check') SFX.pop(); else SFX.clack(k==='raise'?3:2); } else SFX.flip();
        if (S.phase==='hand' && S.toAct===ME) SFX.turn();
        if (res && winners.includes(ME)){ SFX.reward(); api.toast('Bạn ăn '+res.won[ME]+' phỉnh!',true); FX.confetti(innerWidth/2, innerHeight*.5, 70); } }
    }
    function tickView(S,ME,api){ Oval.tick(Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
    function onInput(e){ if(e.target.dataset.r!=null){ raise=+e.target.value; const b=root.querySelector('[data-a="raise"]'), max=+e.target.max; if(b) b.textContent=raise>=max?'Tất tay '+max:'Tố '+raise; } }
    function onClick(e){ const api=Table.API; const b=e.target.closest('[data-a],[data-p]'); if(!b||b.disabled) return; SFX.pop();
      if (b.dataset.p){ raise=+b.dataset.p; const r=root.querySelector('[data-r]'); if(r){ r.value=raise; onInput({target:r}); } return; }
      const a=b.dataset.a; if(a==='raise') api.act({t:'raise',to:raise}); else api.act({t:a}); }
    return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
  }
  return { make };
})();
