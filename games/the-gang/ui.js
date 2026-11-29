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
      const v=S.pick[q][i]; const bad=res&&q===3&&res.bad.includes(i);
      if(q<=r && v) hist+=`<span class="hc ${q===r&&!res?'cur':''} ${res&&q===3?(bad?'bad':'ok'):''}">${TGArt.chip(q,v)}</span>`;
      else hist+=`<span class="hc empty ${q===r&&!res?'cur':''}" title="${STEP[q]}"><i style="--c:${TGArt.CH[q].b}"></i></span>`;
    }
    const st = res ? '' : (!held?'<span class="tgst wait">Chưa có chip</span>':rd?'<span class="tgst ok">✔ Đã chốt</span>':'<span class="tgst think">Đang cân nhắc…</span>');
    const nm = S.hands[i] && open && !res ? `<div class="hn">${TG.name(S.hands[i],TG.boardAt(S,r))}</div>` : '';
    return `<div class="tgseat ${mine?'me':''} ${rd&&!res?'rd':''}" style="--sc:${p.color||'#888'}">
      <div class="tgnm">${api.avatar(p.name,i)}<b>${api.esc(p.name)}</b>${mine?'<em>bạn</em>':''}${p.bot?'<em class="bot">máy</em>':''}</div>
      <div class="tgcards">${cards}</div>${nm}<div class="tghist">${hist}</div>${st}</div>`;
  }

  function resultHtml(S,ME,api){
    const R=S.res, over=S.phase==='over', win=S.vault>=TG.NEED, now=Date.now(); if(!resStart[S.gid]) resStart[S.gid]=now; const el=(now-resStart[S.gid])/1000;
    const dl=k=>`style="animation-delay:${(k*0.9-el).toFixed(2)}s"`;
    const strip=R.order.map((i,k)=>{ const prev=k?R.order[k-1]:-1, wrong=prev>=0&&R.vals[i]<R.vals[prev];
      return `<div class="rs ${R.bad.includes(i)?'bad':''} ${wrong?'wrong':''}" ${dl(k+1)}><div class="rc">${TGArt.chip(3,S.pick[3][i])}</div><b>${api.esc(S.seats[i].name)}</b><div class="rh">${TGArt.card(S.hands[i][0],'mini')}${TGArt.card(S.hands[i][1],'mini')}</div><small>${R.names[i]}</small></div>`; }).join('<span class="rarr">›</span>');
    const k=R.order.length+1;
    return `<div class="tgres ${R.pass?'win':'lose'}"><div class="rhd2">Lật bài từ chip <b>1</b> đến chip <b>${S.n}</b> — mỗi bài phải <b>mạnh hơn hoặc bằng</b> bài trước</div>
      <div class="rstrip">${strip}</div>
      <div class="rtitle" ${dl(k)}>${R.pass?TGArt.vaultDoor(64):TGArt.siren(64)}<div><h2>${R.pass?'MỞ ĐƯỢC KÉT!':'BÁO ĐỘNG!'}</h2>
        <p>${R.pass?'Cả băng xếp đúng thứ tự.':'Thứ tự đúng (yếu → mạnh): '+R.truth.map(i=>api.esc(S.seats[i].name)+' ('+R.names[i]+')').join(' › ')}</p></div></div>
      ${over?`<div class="rfin ${win?'win':'lose'}" ${dl(k+1)}>${win?TGArt.bag(70):TGArt.siren(70)}<h2>${win?'CẢ BĂNG THẮNG! Đã mở '+S.vault+' két':'CẢ BĂNG THUA! Báo động '+S.alarm+' lần'}</h2></div>`:''}
      <div class="ract" ${dl(k+1)}>${over?'<button class="tbtn gold" data-a="again">Chơi lại từ đầu</button>':'<button class="tbtn gold" data-a="next">Phi vụ tiếp theo ›</button>'}</div></div>`;
  }

  function render(S,ME,api){
    TGArt.defs();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="tg"></div>'; root=$('#tg'); root.addEventListener('click',onClick); }
    const n=S.n, r=S.round, res=S.res, me=ME;
    const myHeld = me>=0 ? S.pick[r][me] : 0;
    /* thanh các vòng */
    let steps=''; for(let q=0;q<4;q++){ steps+=`<div class="step ${q<r||res?'done':''} ${q===r&&!res?'now':''}"><div class="sc">${TGArt.chip(q,q+1,'sm')}</div><b>${STEP[q]}</b></div>`; if(q<3) steps+='<span class="sln"></span>'; }
    /* lá chung */
    const vis=res?5:TG.BN[r]; /* ván kết thúc: lật hết */ let bd='';
    for(let k=0;k<5;k++){ if(k<vis){ const fresh=k>=shownBoard && shownBoard>0 || (k>=shownBoard&&k<vis&&lastRound>=0&&S.round>lastRound); bd+=TGArt.card(S.board[k],fresh?'flip':'',`style="--i:${k}"`); } else bd+='<div class="slot"></div>'; }
    const lab=`<div class="blab"><span style="grid-column:1/4">FLOP</span><span>TURN</span><span>RIVER</span></div>`;
    /* giá chip */
    let rack=''; for(let c=1;c<=n;c++){ const o=S.pick[r].indexOf(c); const mineC=o===me&&o>=0;
      rack+=`<button class="rk ${o<0?'free':mineC?'mine':'taken'}" data-chip="${c}" ${me<0||res?'disabled':''} title="${o<0?'Lấy chip '+c:mineC?'Chip của bạn':'Giật chip của '+api.esc(S.seats[o].name)}">${TGArt.chip(r,c)}
        <span class="own">${o<0?(c===1?'yếu nhất':c===n?'mạnh nhất':'trống'):(mineC?'BẠN':api.esc(S.seats[o].name))}</span></button>`; }
    const rdy=S.ready.filter(Boolean).length, allPick=S.pick[r].every(x=>x>0);
    const myName = me>=0 ? TG.name(S.hands[me],TG.boardAt(S,r)) : '';
    let h=`<div class="tgroot ${res?'isres':''}">
      <div class="tghead"><div class="tglogo">${TGArt.mask(54)}<div><h1>BĂNG CƯỚP</h1><small>THE GANG · phi vụ hợp tác</small></div></div><div class="steps">${steps}</div><div class="trk" title="Mở 3 két để thắng, 3 lần báo động là thua"><div class="tv">${[0,1,2].map(q=>`<span class="${q<S.vault?'on':''}">${TGArt.vaultDoor(30)}</span>`).join('')}</div><div class="ta">${[0,1,2].map(q=>`<span class="${q<S.alarm?'on':''}">${TGArt.siren(26)}</span>`).join('')}</div></div></div>
      <div class="tgvl"><div class="vwall">${TGArt.vaultDoor(150)}</div><div class="board">${bd}</div>${lab}</div>`;
    h+=`<div class="tgfeed"><div class="fh">📣 Hoạt động của cả băng · phi vụ ${S.heist}</div>${S.feed.slice(0,5).map((f,k)=>`<div class="fi ${k===0?'new':''}">${f.seat>=0?`<span class="fd" style="background:${S.seats[f.seat].color||'#888'}">${api.esc(S.seats[f.seat].name.charAt(0).toUpperCase())}</span><b>${api.esc(S.seats[f.seat].name)}</b> ${api.esc(f.txt)}`:`<span class="fd sys">★</span>${api.esc(f.txt)}`}</div>`).join('')}</div>`;
    if(!res){
      h+=`<div class="tgrack"><div class="rkh"><span class="rdot" style="--c:${TGArt.CH[r].b}"></span>Chip <b>${TGArt.CH[r].n}</b> — vòng ${STEP[r]}: chip <b>1</b> = bài yếu nhất, chip <b>${n}</b> = bài mạnh nhất</div><div class="rks">${rack}</div></div>`;
    }
    h+=`<div class="tgseats">${S.seats.map((_,i)=>seatHtml(S,i,ME,api,!!res)).join('')}</div>`;
    if(!res){
      h+=`<div class="tgctl"><div class="ctxt">${me>=0?`Bài bạn lúc này: <b>${myName}</b>. `:''}${!allPick?'Mỗi người cần giữ <b>1 chip</b>. Bấm chip trống để lấy, bấm chip người khác để giật.':`Đã chốt <b>${rdy}/${n}</b>. Ai đổi chip thì cả băng phải chốt lại.`}</div>
        ${me>=0?`<div class="cbt"><button class="tbtn" data-a="drop" ${myHeld?'':'disabled'}>Trả chip</button>${S.ready[me]?'<button class="tbtn" data-a="unready">↩ Bỏ chốt</button>':`<button class="tbtn gold" data-a="ready" ${myHeld?'':'disabled'}>✔ Chốt vòng này</button>`}</div>`:'<div class="cbt"><i>Bạn đang xem</i></div>'}</div>`;
    } else h+=resultHtml(S,ME,api);
    h+=`<div class="tglog">${S.log.slice(0,4).map(l=>`<div>${api.esc(l)}</div>`).join('')}</div>
      <p class="tgnote">Mở ${TG.NEED} két trước khi báo động ${TG.NEED} lần là thắng. Không được nói trực tiếp bài của mình — chỉ trao đổi bằng chip!</p></div>`;
    root.innerHTML=h;
    const key=S.gid+'|'+S.round+'|'+S.phase+'|'+(S.lastAct?S.lastAct.n:0);
    if(key!==last){ const first=last===''; last=key;
      if(!first && S.lastAct){ const k=S.lastAct.k; if(k==='round') SFX.flip(); else if(k==='steal') SFX.clack(3); else if(k==='take') SFX.clack(1); else if(k==='ready') SFX.chime&&SFX.chime(); else SFX.pop(); }
      if((S.phase==='result'||S.phase==='over') && !resStart['p'+S.gid]){ resStart['p'+S.gid]=1; setTimeout(()=>{ if(S.res.pass){ SFX.reward(); if(S.phase==='over') FX.confetti(innerWidth/2,innerHeight*.35,90); } else SFX.error(); },4400); }
    }
    shownBoard=vis; lastRound=S.round;
  }
  function pop(c,S,from){
    if(!S) return; const n=S.n, r=S.round, old=document.querySelector('.tgpop'); if(old) old.remove();
    const mean=c===1?'Bài yếu nhất cả bàn':c===n?'Bài mạnh nhất cả bàn':'Mạnh hơn '+(c-1)+' người · yếu hơn '+(n-c)+' người';
    const d=document.createElement('div'); d.className='tgpop';
    let sp=''; for(let i=0;i<10;i++){ const a=i*36+Math.random()*20; sp+=`<i style="--a:${a}deg;--d:${110+Math.random()*60}px;--s:${.6+Math.random()*.7}">◆</i>`; }
    d.innerHTML=`<div class="pcard"><div class="rays"></div>${sp}<div class="pchip">${TGArt.chip(r,c)}</div>
      <div class="ptt">Chip ${TGArt.CH[r].n} · số ${c}/${n}</div><div class="psb">${mean}</div>${from>=0?`<div class="pst">Giật từ ${Table.API.esc(S.seats[from].name)}!</div>`:''}</div>`;
    document.body.appendChild(d); setTimeout(()=>d.classList.add('out'),1250); setTimeout(()=>d.remove(),1650);
  }
  function tickView(){}
  function onClick(e){ const api=Table.API;
    const c=e.target.closest('[data-chip]'); if(c&&!c.disabled){ const S=window.__S, n=+c.dataset.chip, from=S?S.pick[S.round].indexOf(n):-1; if(api.act({t:'take',c:n})) pop(n,S,from); return; }
    const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; SFX.pop(); const a=b.dataset.a;
    if(a==='again'){ api.rematch(); return; } api.act({t:a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
