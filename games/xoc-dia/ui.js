/* ===================== GIAO DIỆN XÓC ĐĨA ===================== */
const XDUI=(()=>{
  let chip=10, root=null, lastPhase='';
  const coin=v=>`<i class="xd-coin ${v?'red':'white'}"></i>`;
  const icon=s=>({0:coin(1)+coin(1),1:coin(1)+coin(0),2:coin(1)+coin(1)+coin(1)+coin(1),3:coin(0)+coin(0)+coin(0)+coin(0),4:coin(1)+coin(1)+coin(1)+coin(0),5:coin(0)+coin(0)+coin(0)+coin(1)}[s]);
  function render(S,ME,api){
    BV.css(); Oval.use('xocdia');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage xd" id="xd"></div>'; root=document.getElementById('xd'); root.addEventListener('click',onClick); }
    const t=api.now(), me=ME>=0, show=S.phase==='show', reds=show?S.dice.reduce((a,b)=>a+b,0):-1, w=show?XD.wins(reds):[];
    const tot=[0,1,2,3,4,5].map(s=>S.bets.reduce((a,b)=>a+b[s],0));
    const left=S.phase==='bet'?Math.max(0,Math.ceil((XD_BET_MS-(t-S.phaseAt))/1000)):0;
    const status=S.phase==='bet'?(me&&S.ready[ME]?'Đã chốt cược — chờ mọi người':'Mời đặt cược!'):S.phase==='roll'?'Đang xóc…':`Mở bát: ${reds} đỏ ${4-reds} trắng — <b>${reds%2?'LẺ':'CHẴN'}</b>`;
    let h=`<div class="xd-top"><div class="xd-dish ${S.phase}"><div class="plate"><div class="coins">${show?S.dice.map(coin).join(''):''}</div></div><div class="bowl"></div></div>
      <div class="xd-info"><div class="rnd">Ván ${S.round}</div><div class="st">${status}</div>${S.phase==='bet'?`<div class="cd ${left<=5?'hot':''}"><b>${left}</b> giây</div>`:''}
      <div class="hist" title="Kết quả các ván trước">${S.history.slice(0,16).map(r=>`<span class="${r%2?'le':'chan'}">${r%2?'L':'C'}</span>`).join('')}</div></div></div>
      <div class="xd-board">${XD_DOORS.map((d,i)=>{ const mine=me?S.bets[ME][i]:0, who=S.seats.map((p,j)=>S.bets[j][i]?api.avatar(p.name,j):'').join('');
        return `<button class="xd-door d${i} ${show&&w[i]?'win':''} ${show&&!w[i]?'lose':''}" data-s="${i}" ${S.phase!=='bet'||!me||S.ready[ME]?'disabled':''}><div class="ic">${icon(i)}</div><div class="nm">${d.name}</div><div class="sub">${i<2?'ăn 1 đền 1 · '+d.sub:d.sub}</div><div class="tot">${tot[i]?tot[i]+' phỉnh':''}</div>${mine?`<div class="mychip">${mine}</div>`:''}<div class="avs">${who}</div></button>`; }).join('')}</div>`;
    if (me){ const placed=S.bets[ME].reduce((a,b)=>a+b,0), dis=S.phase!=='bet'||S.ready[ME];
      h+=`<div class="ov-ctrl xd-ctrl"><div class="chips">${XD_CHIPS.map(c=>`<button class="xd-chip ${c===chip?'on':''}" data-chip="${c}" ${S.coins[ME]<c?'disabled':''}>${Cards.chip(c)}</button>`).join('')}</div>
        <div class="bv-acts"><span>Phỉnh của bạn: <b>${S.coins[ME]}</b>${placed?` · đang cược ${placed}`:''}</span><button class="tbtn" data-a="undo" ${dis||!placed?'disabled':''}>Huỷ cược</button><button class="tbtn pri" data-a="ready" ${dis?'disabled':''}>Chốt cược</button></div></div>`; }
    h+=`<div class="xd-pls">${S.seats.map((p,i)=>{ const d=S.delta&&show?S.delta[i]:null, b=S.bets[i].reduce((a,c)=>a+c,0);
      return `<div class="xd-pl ${i===ME?'me':''}">${api.avatar(p.name,i)}<div><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}<div class="c2">${S.coins[i]} phỉnh${b&&!show?' · cược '+b:''}</div></div>${d!=null&&d!==0?`<span class="dl ${d>0?'up':'down'}">${d>0?'+':''}${d}</span>`:(S.phase==='bet'?`<span class="rd ${S.ready[i]?'y':''}">${S.ready[i]?'Đã chốt':'Đang cược'}</span>`:'')}</div>`; }).join('')}</div>
      <p class="ov-note">Phỉnh đổi từ xu trong ví: 1 xu = 100 phỉnh. Rời bàn, phỉnh còn lại đổi ngược ra xu. Chỉ để giải trí, không quy đổi thành tiền thật.</p>`;
    root.innerHTML=h+(window.PBGbet?PBGbet({game:'xoc-dia',name:'Xóc Đĩa',S,ME,api,chips:S.coins,min:10}):'');
    Oval.side(S,ME,api,{rowsTab:'Phỉnh', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.coins[i], i===ME]).sort((x,y)=>y[1]-x[1]), log:S.log});
    const key=S.round+':'+S.phase;
    if (key!==lastPhase){ lastPhase=key;
      if (S.phase==='roll'){ SFX.clack(6); setTimeout(()=>SFX.clack(5),600); setTimeout(()=>SFX.clack(4),1300); }
      if (show){ SFX.paper&&SFX.paper(); setTimeout(()=>SFX.ding&&SFX.ding(),250);
        if (me&&S.delta){ const d=S.delta[ME]; if(d>0){ setTimeout(()=>SFX.reward(),500); api.toast(`Bạn thắng <b>+${d}</b> phỉnh!`,true); FX.confetti(innerWidth/2,innerHeight*.5,d>=200?110:50); } else if(d<0){ api.toast(`Bạn thua ${-d} phỉnh`); SFX.error&&SFX.error(); } } }
      if (S.phase==='bet'&&S.round>1) SFX.turn(); }
  }
  function tickView(S,ME,api){ if(!root||S.phase!=='bet') return; const left=Math.max(0,Math.ceil((XD_BET_MS-(api.now()-S.phaseAt))/1000)); const e=root.querySelector('.cd'); if(e){ e.querySelector('b').textContent=left; e.classList.toggle('hot',left<=5); } if(left<=5&&left>0&&left!==tickView.l&&ME>=0&&!S.ready[ME]){ tickView.l=left; SFX.tick(left%2,true); } }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const c=e.target.closest('[data-chip]'); if(c&&!c.disabled){ chip=+c.dataset.chip; SFX.pop(); render(S,ME,api); return; }
    const d=e.target.closest('.xd-door'); if(d&&!d.disabled){ const s=+d.dataset.s; if(S.coins[ME]<chip){ api.toast('Không đủ phỉnh'); return; } if((s===0&&S.bets[ME][1])||(s===1&&S.bets[ME][0])){ api.toast('Không đặt cả Chẵn lẫn Lẻ trong một ván'); return; } SFX.flip(); api.act({t:'bet',s,v:chip}); return; }
    const b=e.target.closest('[data-a]'); if(b&&!b.disabled) api.act({t:b.dataset.a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
