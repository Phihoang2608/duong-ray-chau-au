/* ===================== GIAO DIỆN BẦU CUA ===================== */
const BCUI=(()=>{
  let chip=10, root=null, lastPhase='', lastRound=-1;
  const $=s=>document.querySelector(s);
  const art=(i)=>`<img src="assets/${BC_SYM[i].id}.webp" alt="${BC_SYM[i].name}" draggable="false">`;
  function die(i){ return `<div class="die" style="--c:${BC_SYM[i].col}">${art(i)}</div>`; }
  function render(S, ME, api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="bc" id="bc"></div>'; root=$('#bc'); root.addEventListener('click',onClick); }
    const t=api.now(), me=ME>=0;
    const cnt=[0,0,0,0,0,0]; if(S.phase==='show') S.dice.forEach(d=>cnt[d]++);
    const tot=[0,1,2,3,4,5].map(s=>S.bets.reduce((a,b)=>a+b[s],0));
    const left=S.phase==='bet'?Math.max(0,Math.ceil((20000-(t-S.phaseAt))/1000)):0;
    const status = S.phase==='bet' ? (me&&S.ready[ME]?'Đã chốt cược — chờ mọi người':'Đặt cược đi nào!') : S.phase==='roll' ? 'Đang lắc bát…' : 'Mở bát!';
    let h=`<div class="bc-main"><div class="bc-top"><div class="mam"><div class="bowlwrap ${S.phase}"><img class="plate" src="assets/dia.webp" alt="" draggable="false"><div class="dice">${S.dice&&S.phase==='show'?S.dice.map(die).join(''):'<div class="die q"></div><div class="die q"></div><div class="die q"></div>'}</div><img class="bowl" src="assets/bat.webp" alt="Bát" draggable="false"></div></div>
      <div class="bc-info"><div class="rnd">Ván ${S.round}</div><div class="st">${status}</div>${S.phase==='bet'?`<div class="cd ${left<=5?'hot':''}"><b>${left}</b> giây</div>`:''}
      <div class="hist">${S.history.slice(0,8).map(r=>`<span>${r.map(d=>`<i>${art(d)}</i>`).join('')}</span>`).join('')}</div></div></div>
      <div class="board">${BC_SYM.map((s,i)=>{ const mine=me?S.bets[ME][i]:0; const who=S.seats.map((p,j)=>S.bets[j][i]?api.avatar(p.name,j):'').join('');
        return `<button class="tile ${cnt[i]?'win w'+cnt[i]:''} ${S.phase==='show'&&!cnt[i]?'lose':''}" data-s="${i}" style="--c:${s.col}" ${S.phase!=='bet'||!me||S.ready[ME]?'disabled':''}>
          <div class="art">${art(i)}</div><div class="nm"><span>${s.name}</span></div>${cnt[i]?`<div class="mul">×${cnt[i]}</div>`:''}
          <div class="tot">${tot[i]?tot[i]+' phỉnh':''}</div>${mine?`<div class="mychip">${mine}</div>`:''}<div class="avs">${who}</div></button>`; }).join('')}</div>`;
    if (me){ const placed=S.bets[ME].reduce((a,b)=>a+b,0), dis=S.phase!=='bet'||S.ready[ME];
      h+=`<div class="ctrl"><div class="chips">${BC_CHIPS.map(c=>`<button class="chip ${c===chip?'on':''} c${c}" data-chip="${c}" ${S.coins[ME]<c?'disabled':''}><span>${c}</span></button>`).join('')}</div>
        <div class="cbtn"><span class="mc">Phỉnh của bạn: <b>${S.coins[ME]}</b>${placed?` · đang cược ${placed}`:''}</span><button class="tbtn" data-a="undo" ${dis||!placed?'disabled':''}>Huỷ cược</button><button class="tbtn pri" data-a="ready" ${dis?'disabled':''}>Chốt cược</button></div></div>`; }
    h+=`<p class="note">Phỉnh đổi từ xu trong ví: 1 xu = 100 phỉnh. Rời bàn, phỉnh còn lại đổi ngược ra xu. Chỉ để giải trí, không quy đổi thành tiền thật.</p></div>`;
    h+=`<aside class="bc-side"><h3>Người chơi</h3>${S.seats.map((p,i)=>{ const d=S.delta&&S.phase==='show'?S.delta[i]:null; const b=S.bets[i].reduce((a,c)=>a+c,0);
        return `<div class="pl ${i===ME?'me':''}">${api.avatar(p.name,i)}<div class="pi"><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}${p.bot&&!/^máy\s/i.test(p.name||'')?' <small>máy</small>':''}<div class="pc2">${S.coins[i]} phỉnh${b&&S.phase!=='show'?` · cược ${b}`:''}</div></div>
          ${d!=null&&d!==0?`<span class="dl ${d>0?'up':'down'}">${d>0?'+':''}${d}</span>`:(S.phase==='bet'?`<span class="rd ${S.ready[i]?'y':''}">${S.ready[i]?'Đã chốt':'Đang cược'}</span>`:'')}</div>`; }).join('')}
      <h3>Diễn biến</h3><div class="lg">${S.log.slice(0,8).map(l=>`<div>${api.esc(l)}</div>`).join('')||'<div>Ván đầu tiên — đặt cược nào!</div>'}</div></aside>`;
    root.innerHTML=h+(window.PBGbet?PBGbet({game:'bau-cua',name:'Bầu Cua',S,ME,api,chips:S.coins,min:10}):'');
    // âm thanh / hiệu ứng theo giai đoạn
    const key=S.round+':'+S.phase;
    if (key!==lastPhase){ lastPhase=key;
      if (S.phase==='roll'){ SFX.clack(6); setTimeout(()=>SFX.clack(5),700); setTimeout(()=>SFX.clack(4),1400); }
      if (S.phase==='show'){ SFX.paper(); setTimeout(()=>SFX.ding(),250);
        if (me && S.delta){ const d=S.delta[ME]; if (d>0){ setTimeout(()=>SFX.reward(),500); api.toast(`Bạn thắng <b>+${d}</b> phỉnh!`, true); const r=$('.board').getBoundingClientRect(); FX.confetti(r.left+r.width/2, r.top+r.height/2, d>=200?110:50); }
          else if (d<0){ api.toast(`Bạn thua ${-d} phỉnh`); SFX.error(); } } }
      if (S.phase==='bet' && S.round>1) SFX.turn();
    }
  }
  function tickView(S,ME,api){ if(!root||S.phase!=='bet') return; const left=Math.max(0,Math.ceil((20000-(api.now()-S.phaseAt))/1000)); const e=root.querySelector('.cd'); if(e){ e.querySelector('b').textContent=left; e.classList.toggle('hot',left<=5); } if(left<=5&&left>0&&left!==tickView.l&&ME>=0&&!S.ready[ME]){ tickView.l=left; SFX.tick(left%2,true); } }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return;
    const c=e.target.closest('[data-chip]'); if(c){ chip=+c.dataset.chip; SFX.pop(); render(S,api.me(),api); return; }
    const tl=e.target.closest('.tile'); if(tl && !tl.disabled){ if(S.coins[api.me()]<chip){ api.toast('Không đủ phỉnh'); return; } SFX.flip(); api.act({t:'bet', s:+tl.dataset.s, v:chip}); return; }
    const b=e.target.closest('[data-a]'); if(b && !b.disabled) api.act({t:b.dataset.a});
  }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
