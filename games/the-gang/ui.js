/* ===================== BĂNG CƯỚP — GIAO DIỆN ===================== */
const TGUI=(()=>{
  let root=null, last='', shownBoard=0, resStart={}, lastRound=-1, lastN=0;
  const $=s=>document.querySelector(s);
  const STEP=['Trước Flop','Flop','Turn','River'];
  const ICON=['♠','♣','♦','♥'];

  function seatHtml(S,i,ME,api,reveal){
    const p=S.seats[i], mine=i===ME, open=mine||reveal, r=S.round, res=S.res;
    const held=S.pick[r][i], rd=S.ready[i];
    const cards=S.hands[i].map((c,k)=>open?TGArt.card(c,'',`style="--i:${k}"`):TGArt.back('')).join('');
    let hist='';
    for(let q=0;q<4;q++){
      const v=S.pick[q][i]; const bad=res&&res.rounds[q].bad.includes(i);
      if(q<=r && v) hist+=`<span class="hc ${q===r&&!res?'cur':''} ${res?(bad?'bad':'ok'):''}">${TGArt.chip(q,v)}</span>`;
      else hist+=`<span class="hc empty ${q===r&&!res?'cur':''}" title="${STEP[q]}"><i style="--c:${TGArt.CH[q].b}"></i></span>`;
    }
    const st = res ? '' : (!held?'<span class="tgst wait">Chưa có chip</span>':rd?'<span class="tgst ok">✔ Đã chốt</span>':'<span class="tgst think">Đang cân nhắc…</span>');
    const nm = S.hands[i] && open && !res ? `<div class="hn">${TG.name(S.hands[i],TG.boardAt(S,r))}</div>` : '';
    return `<div class="tgseat ${mine?'me':''} ${rd&&!res?'rd':''}" style="--sc:${p.color||'#888'}">
      <div class="tgnm">${api.avatar(p.name,i)}<b>${api.esc(p.name)}</b>${mine?'<em>bạn</em>':''}${p.bot?'<em class="bot">máy</em>':''}</div>
      <div class="tgcards">${cards}</div>${nm}<div class="tghist">${hist}</div>${st}</div>`;
  }

  function resultHtml(S,ME,api){
    const R=S.res, now=Date.now(); if(!resStart[S.gid]) resStart[S.gid]=now; const el=(now-resStart[S.gid])/1000;
    const dl=k=>`style="animation-delay:${(k*1.25-el).toFixed(2)}s"`;
    let toks='', rows='';
    R.rounds.forEach((q,r)=>{
      const b=TG.boardAt(S,r);
      toks+=`<div class="tok ${q.pass?'ok':'bad'}" ${dl(r+.8)}><div class="ti">${q.pass?TGArt.vaultDoor(54):TGArt.siren(50)}</div><small>${STEP[r]}</small></div>`;
      const strip=q.order.map(i=>`<div class="rs ${q.bad.includes(i)?'bad':''}"><div class="rc">${TGArt.chip(r,S.pick[r][i])}</div><b>${api.esc(S.seats[i].name)}</b><small>${q.names[i]}</small></div>`).join('<span class="rarr">›</span>');
      rows+=`<div class="rrow ${q.pass?'ok':'bad'}" ${dl(r)}><div class="rhd"><span class="rdot" style="--c:${TGArt.CH[r].b}"></span><b>${STEP[r]}</b> · chip ${TGArt.CH[r].n}
        <span class="rbd">${b.length?b.map(c=>TGArt.card(c,'mini')).join(''):'<i>chưa có lá chung</i>'}</span>
        <span class="rv">${q.pass?'Mở được két!':'Báo động!'}</span></div><div class="rstrip">${strip}</div>
        ${q.pass?'':`<div class="rnote">Thứ tự đúng (yếu → mạnh): ${q.truth.map(i=>api.esc(S.seats[i].name)+' ('+q.names[i]+')').join(' › ')}</div>`}</div>`;
    });
    return `<div class="tgres ${R.win?'win':'lose'}"><div class="rtitle" ${dl(4.2)}>${R.win?TGArt.bag(64):TGArt.siren(64)}<div><h2>${R.win?'PHI VỤ THÀNH CÔNG!':'PHI VỤ THẤT BẠI!'}</h2>
      <p>Mở được <b>${R.ok}/4</b> két (cần ${TG.NEED}). ${R.win?'Cả băng ôm tiền chạy thoát!':'Cảnh sát bao vây rồi, lần sau nhé!'}</p></div></div>
      <div class="toks">${toks}</div>${rows}
      <div class="ract" ${dl(4.2)}><button class="tbtn gold" data-a="again">Phi vụ mới</button></div></div>`;
  }

  function render(S,ME,api){
    TGArt.defs();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="tg"></div>'; root=$('#tg'); root.addEventListener('click',onClick); }
    const n=S.n, r=S.round, res=S.res, me=ME;
    const myHeld = me>=0 ? S.pick[r][me] : 0;
    /* thanh các vòng */
    let steps=''; for(let q=0;q<4;q++){ steps+=`<div class="step ${q<r||res?'done':''} ${q===r&&!res?'now':''}"><div class="sc">${TGArt.chip(q,q+1,'sm')}</div><b>${STEP[q]}</b></div>`; if(q<3) steps+='<span class="sln"></span>'; }
    /* lá chung */
    const vis=res?5:TG.BN[r]; let bd='';
    for(let k=0;k<5;k++){ if(k<vis){ const fresh=k>=shownBoard && shownBoard>0 || (k>=shownBoard&&k<vis&&lastRound>=0&&S.round>lastRound); bd+=TGArt.card(S.board[k],fresh?'flip':'',`style="--i:${k}"`); } else bd+='<div class="slot"></div>'; }
    const lab=`<div class="blab"><span style="grid-column:1/4">FLOP</span><span>TURN</span><span>RIVER</span></div>`;
    /* giá chip */
    let rack=''; for(let c=1;c<=n;c++){ const o=S.pick[r].indexOf(c); const mineC=o===me&&o>=0;
      rack+=`<button class="rk ${o<0?'free':mineC?'mine':'taken'}" data-chip="${c}" ${me<0||res?'disabled':''} title="${o<0?'Lấy chip '+c:mineC?'Chip của bạn':'Giật chip của '+api.esc(S.seats[o].name)}">${TGArt.chip(r,c)}
        <span class="own">${o<0?(c===1?'yếu nhất':c===n?'mạnh nhất':'trống'):(mineC?'BẠN':api.esc(S.seats[o].name))}</span></button>`; }
    const rdy=S.ready.filter(Boolean).length, allPick=S.pick[r].every(x=>x>0);
    const myName = me>=0 ? TG.name(S.hands[me],TG.boardAt(S,r)) : '';
    let h=`<div class="tgroot ${res?'isres':''}">
      <div class="tghead"><div class="tglogo">${TGArt.mask(54)}<div><h1>BĂNG CƯỚP</h1><small>THE GANG · phi vụ hợp tác</small></div></div><div class="steps">${steps}</div></div>
      <div class="tgvl"><div class="vwall">${TGArt.vaultDoor(150)}</div><div class="board">${bd}</div>${lab}</div>`;
    if(!res){
      h+=`<div class="tgrack"><div class="rkh"><span class="rdot" style="--c:${TGArt.CH[r].b}"></span>Chip <b>${TGArt.CH[r].n}</b> — vòng ${STEP[r]}: chip <b>1</b> = bài yếu nhất, chip <b>${n}</b> = bài mạnh nhất</div><div class="rks">${rack}</div></div>`;
    }
    h+=`<div class="tgseats">${S.seats.map((_,i)=>seatHtml(S,i,ME,api,!!res)).join('')}</div>`;
    if(!res){
      h+=`<div class="tgctl"><div class="ctxt">${me>=0?`Bài bạn lúc này: <b>${myName}</b>. `:''}${!allPick?'Mỗi người cần giữ <b>1 chip</b>. Bấm chip trống để lấy, bấm chip người khác để giật.':`Đã chốt <b>${rdy}/${n}</b>. Ai đổi chip thì cả băng phải chốt lại.`}</div>
        ${me>=0?`<div class="cbt"><button class="tbtn" data-a="drop" ${myHeld?'':'disabled'}>Trả chip</button>${S.ready[me]?'<button class="tbtn" data-a="unready">↩ Bỏ chốt</button>':`<button class="tbtn gold" data-a="ready" ${myHeld?'':'disabled'}>✔ Chốt vòng này</button>`}</div>`:'<div class="cbt"><i>Bạn đang xem</i></div>'}</div>`;
    } else h+=resultHtml(S,ME,api);
    h+=`<div class="tglog">${S.log.slice(0,4).map(l=>`<div>${api.esc(l)}</div>`).join('')}</div>
      <p class="tgnote">Xếp đúng thứ tự sức mạnh bài của cả băng ở ít nhất ${TG.NEED}/4 vòng là thắng. Không được nói trực tiếp bài của mình — chỉ trao đổi bằng chip!</p></div>`;
    root.innerHTML=h;
    const key=S.gid+'|'+S.round+'|'+S.phase+'|'+(S.lastAct?S.lastAct.n:0);
    if(key!==last){ const first=last===''; last=key;
      if(!first && S.lastAct){ const k=S.lastAct.k; if(k==='round') SFX.flip(); else if(k==='steal') SFX.clack(3); else if(k==='take') SFX.clack(1); else if(k==='ready') SFX.chime&&SFX.chime(); else SFX.pop(); }
      if(S.phase==='result' && !resStart['p'+S.gid]){ resStart['p'+S.gid]=1; setTimeout(()=>{ if(S.res.win){ SFX.reward(); FX.confetti(innerWidth/2,innerHeight*.35,90); } else SFX.error(); },4400); }
    }
    shownBoard=vis; lastRound=S.round;
  }
  function tickView(){}
  function onClick(e){ const api=Table.API;
    const c=e.target.closest('[data-chip]'); if(c&&!c.disabled){ api.act({t:'take',c:+c.dataset.chip}); return; }
    const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; SFX.pop(); const a=b.dataset.a;
    if(a==='again'){ api.rematch(); return; } api.act({t:a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
