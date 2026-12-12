/* GIAO DIỆN CHUNG CHO GAME "ĐÁNH CHẶN" (Tiến Lên Miền Bắc, Sâm Lốc) — core/leobai.js
   Climb.ui(G, o): G là luật (classify, why, label, legal), o = {theme, title, ctrl(S,ME,api) (tuỳ chọn: khung riêng thay cho tay bài), foot, onAct} */
const Climb = (()=>{
  function ui(G, o){
    let sel=new Set(), lastSeq=-1, lastTurnKey='', lastOver=false, root=null, hintI=0, hintK='';
    const $=s=>root.querySelector(s);
    function render(S, ME, api){
      BV.css(); Oval.use(o.theme);
      if (!root){ document.getElementById('tb-game').innerHTML=`<div class="ov-stage bv" id="bv"></div>`; root=document.getElementById('bv'); root.addEventListener('click', e=>onClick(e)); }
      const n=S.seats.length, t=api.now(), me=Math.max(0,ME), playing=!S.over && (!S.phase || S.phase==='play');
      if (S.over) sel.clear();
      if (ME>=0) [...sel].forEach(c=>{ if(!S.hands[ME].includes(c)) sel.delete(c); });
      const left=Math.max(0, 30-Math.floor((t-S.turnAt)/1000));
      let html=`<div class="ov-tbl">`;
      S.seats.forEach((p,i)=>{ const rel=(i-me+n)%n, P=Oval.pos(n,rel), top=P.y<50, mine=i===ME, turn=playing&&S.turn===i;
        const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:(S.scores[i]>=0?'+':'')+S.scores[i]+' điểm', l3:S.hands[i].length+' lá trên tay', turn, tmr:turn?left:null, out:S.passed[i]&&playing, badge:o.badge?o.badge(S,i):''});
        const fan=mine?'':(S.over&&S.hands[i].length?`<div class="cards">${S.hands[i].map((c,k)=>BV.f3(c,'',k)).join('')}</div>`:`<div class="fan">${BV.backs(S.hands[i].length)}</div>`);
        const tg=o.tag?o.tag(S,i):''; const bub=tg||(S.passed[i]&&playing?'<div class="ov-tag lose">Bỏ lượt</div>':(S.hands[i].length===1&&playing?'<div class="ov-tag win">Còn 1 lá</div>':''));
        html+=`<div class="ov-seat bv-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+bub+fan:fan+bub+pl}</div>`; });
      const L=S.last, fresh=L && L.seq!==lastSeq;
      html+=`<div class="ov-mid">`;
      if (S.pile) html+=`<div class="bv-pile ${fresh&&L.cards?'in':''}">${S.pile.cards.map((c,i)=>BV.f3(c,'',i)).join('')}</div><div class="ov-st">${api.esc(S.seats[S.pile.by].name)} · ${G.label(S.pile)}</div>`;
      else if (S.over) html+=`<div class="ov-st">${api.esc(S.note||S.seats[S.winner].name+' thắng ván!')}</div>`;
      else if (o.mid && o.mid(S,ME,api)) html+=o.mid(S,ME,api);
      else html+=`<div class="ov-st">${S.turn===ME?'Bạn được đánh tự do':api.esc(S.seats[S.turn].name)+' đang ra bài'}</div>`;
      html+=`<div class="ov-pot">VÁN ${S.round}</div></div></div>`;
      const special=o.ctrl && o.ctrl(S,ME,api);
      if (special) html+=special;
      else if (ME>=0){ const hand=S.hands[ME], my=playing && S.turn===ME; const cs=[...sel];
        const why=cs.length?G.why(S,ME,cs):'', cb=cs.length?G.classify(cs):null, can=my&&cs.length&&!why;
        html+=`<div class="bv-mine ov-ctrl ${my?'turn':''}">
          <div class="bv-hint">${my?(cs.length?(why?'<span class="no">'+why+'</span>':'<span class="ok">'+G.label(cb)+'</span>'):(S.pile?'Chọn bài lớn hơn để chặn, hoặc bỏ lượt':'Lượt của bạn — chọn bài để đánh')):(S.over?'Ván đã xong':'Chờ '+api.esc(S.seats[S.turn].name)+' đánh…')}</div>
          <div class="bv-hand" style="--n:${Math.max(2,hand.length)}">${hand.map((c,i)=>BV.f3(c, sel.has(c)?'sel':'', i)).join('')}</div>
          <div class="bv-acts"><button class="tbtn hb" data-a="hintS" ${my?'':'disabled'}>Gợi ý dây</button><button class="tbtn hb" data-a="hintG" ${my?'':'disabled'}>Gợi ý đôi, bộ</button><button class="tbtn" data-a="clear" ${sel.size?'':'disabled'}>Bỏ chọn</button>
            <button class="tbtn" data-a="pass" ${my&&S.pile?'':'disabled'}>Bỏ lượt</button><button class="tbtn pri" data-a="play" ${can?'':'disabled'}>Đánh bài</button></div></div>`;
      } else html+=`<div class="bv-mine ov-ctrl"><div class="bv-hint">Bạn đang xem ván này.</div></div>`;
      root.innerHTML=html;
      Oval.side(S,ME,api,{rowsTab:'Điểm', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), (S.scores[i]>=0?'+':'')+S.scores[i], i===ME]).sort((x,y)=>parseInt(y[1])-parseInt(x[1])), log:S.log});
      if (fresh){ lastSeq=L.seq;
        if (L.pass) SFX.pop(); else { SFX.flip(); setTimeout(()=>SFX.flip(),70); if (L.cards.length>=3) setTimeout(()=>SFX.clack(2),120); }
        if (L.chop){ SFX.rumble&&SFX.rumble(); api.toast('CHẶT! '+api.esc(S.seats[L.seat].name)+' — '+L.label, true); const fl=$('.ov-tbl'); if(fl) fl.classList.add('shake'); const pe=$('.bv-pile'); if(pe){ const r=pe.getBoundingClientRect(); FX.confetti(r.left+r.width/2, r.top+r.height/2, 60); } } }
      const tk=S.turn+':'+S.seq+':'+(S.phase||''); if (tk!==lastTurnKey){ lastTurnKey=tk; if (playing && S.turn===ME) SFX.turn(); }
      if (S.over && !lastOver){ lastOver=true; setTimeout(()=>endModal(S,ME,api), 900); if (S.winner===ME){ SFX.fanfare(); FX.rain(4); } else SFX.chime(); }
      if (!S.over) lastOver=false;
    }
    function tickView(S, ME, api){ if (!root || S.over) return; const left=Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000)); Oval.tick(left);
      const cd=root.querySelector('[data-cd]'); if (cd) cd.textContent=Math.max(0,Math.ceil((+cd.dataset.cd-(api.now()-S.phaseAt))/1000));
      if (S.turn===ME && left<=10 && left>0 && left!==tickView.l){ tickView.l=left; SFX.tick(left%2, true); } }
    function endModal(S, ME, api){
      if (!S.over || !S.result) return; const res=S.result.slice().sort((a,b)=>a.pen-b.pen);
      api.modal(S.winner===ME?'Bạn thắng ván này!':api.esc(S.seats[S.winner].name)+' thắng ván!', `${S.note?`<p><b>${api.esc(S.note)}</b></p>`:''}<table class="rt"><tr><th>Người chơi</th><th>Còn lại</th><th>Ván này</th><th>Tổng</th></tr>${res.map(r=>`<tr class="${r.i===S.winner?'w':''}"><td>${api.avatar(S.seats[r.i].name,r.i)} ${api.esc(S.seats[r.i].name)}</td><td>${r.left?r.left+' lá'+(r.twos?` (${r.twos} quân 2)`:'')+(r.cong?' — cóng':''):'Hết bài'}</td><td><b>${r.pen<=0?'+':'−'}${Math.abs(r.pen)}</b></td><td>${S.scores[r.i]}</td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">${o.foot||''}</p>`,
        [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]);
    }
    function onClick(e){
      const api=Table.API, S=window.__S; if (!S) return; const ME=api.me();
      const b=e.target.closest('[data-a]'); const c=e.target.closest('.bv-hand .pc');
      if (c){ const v=+c.dataset.c; sel.has(v)?sel.delete(v):sel.add(v); SFX.pop(); render(S,ME,api); return; }
      if (!b || b.disabled) return; const a=b.dataset.a;
      if (a==='clear'){ sel.clear(); render(S,ME,api); }
      else if (a==='pass'){ sel.clear(); api.act({t:'pass'}); }
      else if (a==='play'){ const cs=[...sel]; sel.clear(); api.act({t:'play', c:cs}); }
      else if (a==='hintS'||a==='hintG'){ const seq=a==='hintS', isSeq=x=>x.cb.type==='straight'||x.cb.type==='dseq', isGrp=x=>x.cb.type==='pair'||x.cb.type==='triple'||x.cb.type==='quad';
        const legal=G.legal(S,ME); if (!legal.length){ api.toast(S.pile?'Không có bài nào chặn được — hãy bỏ lượt':'Không có nước đi hợp lệ'); return; }
        let all=legal.filter(seq?isSeq:isGrp);
        if (seq) all.sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top); else all.sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top);
        if (!all.length){ api.toast(seq?'Không có dây (sảnh) nào đánh được lúc này':'Không có đôi, ba hay tứ quý nào đánh được lúc này'); all=legal.slice().sort((x,y)=>y.cards.length-x.cards.length||x.cb.top-y.cb.top); }
        if (hintK!==a){ hintK=a; hintI=0; } sel=new Set(all[(hintI++)%all.length].cards); SFX.pop(); render(S,ME,api); }
      else { SFX.pop(); api.act({t:a}); }
    }
    return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
  }
  return { ui };
})();
