/* ===================== CỜ VÂY — GIAO DIỆN (SVG), ÂM THANH ===================== */
const GOUI=(()=>{
  const $=s=>document.querySelector(s);
  const M=70, CELL=100, R=45;                 // lề, cạnh 1 ô, bán kính quân (đơn vị viewBox)
  let animKey='', hintP=-2, hintC=false, A=null, root=null, lastS=null, pend=-1, hideOver=false, lastKey='', prevCount=null, curN=0, shownCap=-1;
  const lite=()=>{ try{ return (navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2; }catch(e){ return false; } };
  const reduced=()=>{ try{ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
  const SND={
    put(){ SFX.stone(0,1); }, cap(n){ SFX.stone(0,1); for(let i=0;i<Math.min(n,4);i++) SFX.stone(.07+i*.05,.7); },
    pass(){ SFX.flip(); }, win(){ SFX.fanfare(); }, lose(){ SFX.lose(); }, draw(){ SFX.chime(); } };
  const xy=(N,p)=>({x:M+(p%N)*CELL, y:M+((p/N)|0)*CELL});
  const hoshi=N=>{ const a=N===9?[2,4,6]:N===13?[3,6,9]:[3,9,15]; const o=[]; if(N===9){ [[2,2],[6,2],[2,6],[6,6],[4,4]].forEach(q=>o.push(q)); } else a.forEach(r=>a.forEach(c=>o.push([c,r]))); return o; };
  const side=N=>M*2+(N-1)*CELL;

  /* ---------------- khung + bàn ---------------- */
  function ensure(S){
    root=document.getElementById('tb-game'); if(!root) return;
    if(!root.querySelector('.gv')){
      root.innerHTML=`<div class="gv"><div class="gleft">
        <div class="gcard" id="gtop"></div>
        <div class="gboardwrap"><div class="gboard" id="gb"></div><div class="gover" id="gover" hidden></div></div>
        <div class="gcard" id="gbot"></div></div>
        <div class="gright"><div class="gstat" id="gstat"></div><div class="gscore" id="gscore"></div><div class="gmoves" id="gmoves"></div><div class="gbtns" id="gbtns"></div></div></div>`;
      const ch=document.getElementById('tb-chat'); if(ch) root.querySelector('.gright').appendChild(ch);
      curN=0; }
    if(curN!==S.n){ curN=S.n; buildBoard(S.n); } }
  function buildBoard(N){
    const W=side(N); let g='';
    g+=`<defs>
      <linearGradient id="gwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2b46a"/><stop offset=".5" stop-color="#d4a054"/><stop offset="1" stop-color="#c58d42"/></linearGradient>
      <pattern id="ggrain" width="260" height="34" patternUnits="userSpaceOnUse"><path d="M0 8c60-6 120 6 260-2M0 22c80 6 150-6 260 2" stroke="#a8742a" stroke-opacity=".22" fill="none" stroke-width="2"/></pattern>
      <radialGradient id="gblk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7a7a82"/><stop offset=".35" stop-color="#2a2a2f"/><stop offset="1" stop-color="#050506"/></radialGradient>
      <radialGradient id="gwht" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ececE4"/><stop offset="1" stop-color="#b9b8ae"/></radialGradient></defs>
      <rect x="6" y="6" width="${W-12}" height="${W-12}" rx="30" fill="url(#gwood)" stroke="#7a4f14" stroke-width="10"/>
      <rect x="6" y="6" width="${W-12}" height="${W-12}" rx="30" fill="url(#ggrain)"/>
      <rect x="6" y="6" width="${W-12}" height="${W-12}" rx="30" fill="none" stroke="#f3d38a" stroke-opacity=".55" stroke-width="3"/>`;
    for(let i=0;i<N;i++){ const o=M+i*CELL; g+=`<path d="M${M} ${o}H${M+(N-1)*CELL}M${o} ${M}V${M+(N-1)*CELL}" stroke="#3b2208" stroke-width="${i===0||i===N-1?4:2.6}" fill="none" stroke-linecap="square"/>`; }
    hoshi(N).forEach(([c,r])=>{ g+=`<circle cx="${M+c*CELL}" cy="${M+r*CELL}" r="9" fill="#3b2208"/>`; });
    let lab=''; for(let i=0;i<N;i++){ const o=M+i*CELL; lab+=`<text x="${o}" y="${M-34}">${GO.COL[i]}</text><text x="${o}" y="${W-M+54}">${GO.COL[i]}</text><text x="${M-38}" y="${o+8}">${N-i}</text><text x="${W-M+38}" y="${o+8}">${N-i}</text>`; }
    g+=`<g class="glab" font-size="26" fill="#5a3a10" text-anchor="middle" font-family="Times New Roman,serif">${lab}</g>`;
    g+=`<g id="gmarks"></g><g id="gstones"></g><g id="gfx"></g><g id="ghint"></g><rect id="ghit" x="0" y="0" width="${W}" height="${W}" fill="transparent"/>`;
    const el=$('#gb'); el.innerHTML=`<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bàn cờ vây ${N}x${N}">${g}</svg>`;
    hintP=-2; const hit=$('#ghit'); hit.addEventListener('pointerdown',onDown); hit.addEventListener('pointermove',onMove); hit.addEventListener('pointerleave',()=>{ if(!pendTouch) setHint(-1); }); }
  let pendTouch=false;
  const pointFromEvent=e=>{ const svg=$('#gb svg'), rc=svg.getBoundingClientRect(), N=lastS.n, W=side(N);
    const x=(e.clientX-rc.left)/rc.width*W, y=(e.clientY-rc.top)/rc.height*W; const c=Math.round((x-M)/CELL), r=Math.round((y-M)/CELL);
    if(c<0||c>=N||r<0||r>=N) return -1; return r*N+c; };
  const myTurn=S=>{ const ME=A.me(); return ME>=0&&S.phase==='play'&&S.turn===ME; };
  function setHint(p,confirm){
    const S=lastS, h=$('#ghint'); if(!h) return; if(p===hintP&&!!confirm===hintC) return; hintP=p; hintC=!!confirm; if(p<0||!S){ h.innerHTML=''; return; }
    const {x,y}=xy(S.n,p), me=A.me(); const fill=me===0?'url(#gblk)':'url(#gwht)';
    h.innerHTML=confirm?`<circle cx="${x}" cy="${y}" r="${R+3}" fill="none" stroke="#38d27a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="7" fill="#38d27a"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="#f3d38a" opacity=".85"/>`; }
  function legalHere(S,p){ const b=GO.toArr(S.b); if(b[p]!==0||p===S.ko) return false; const me=A.me(), c=me===0?1:2, r=GO.play(b,S.n,p,c); if(r===null) return false; return !S.hist.includes(GO.hashStr(GO.toStr(b)+(2-me))); }
  function onMove(e){ const S=lastS; if(!S||e.pointerType==='touch'||!myTurn(S)||pendTouch) return; const p=pointFromEvent(e); if(p>=0&&S.b[p]==='.'&&legalHere(S,p)) setHint(p); else setHint(-1); }
  function onDown(e){
    const S=lastS; if(!S) return; e.preventDefault(); try{ SFX.init&&SFX.init(); }catch(_){}
    const p=pointFromEvent(e); if(p<0) return;
    if(S.phase==='count'){ if(A.me()>=0&&S.b[p]!=='.') A.act({t:'mark',p}); return; }
    if(!myTurn(S)) return;
    if(S.b[p]!=='.'){ pend=-1; pendTouch=false; setHint(-1); refreshBtns(); return; }
    if(!legalHere(S,p)){ A.toast(p===S.ko?'Nước này bị cấm vì lặp lại thế cờ (ko).':'Nước này không hợp lệ (tự sát hoặc lặp thế cờ).'); return; }
    if(e.pointerType==='touch'||e.pointerType==='pen'){   // điện thoại: chạm 1 lần để chọn, chạm lại hoặc bấm "Đặt quân" để xác nhận
      if(pend===p){ pend=-1; pendTouch=false; setHint(-1); A.act({t:'play',p}); return; }
      pend=p; pendTouch=true; setHint(p,true); refreshBtns(); return; }
    pend=-1; setHint(-1); A.act({t:'play',p}); }
  const refreshBtns=()=>{ if(lastS&&$('#gbtns')){ $('#gbtns').innerHTML=btnsHTML(lastS,A.me(),A); bind(lastS,A.me(),A); } };

  /* ---------------- vẽ quân, dấu ---------------- */
  function drawStones(S){
    const N=S.n, dead=new Set(S.dead), lite_=lite(); let h='', m='';
    const mk=S.moves.length+'|'+(S.last?S.last.p:-1), newP=(mk!==animKey&&S.last&&S.last.p>=0&&S.phase!=='count')?S.last.p:-1; animKey=mk;
    for(let p=0;p<N*N;p++){ const ch=S.b[p]; if(ch==='.') continue; const {x,y}=xy(N,p), isDead=dead.has(p);
      h+=`<g class="st${isDead?' dead':''}${(p===newP)?' nw':''}" data-p="${p}"><circle cx="${x+4}" cy="${y+6}" r="${R}" fill="#000" opacity=".28"/><circle cx="${x}" cy="${y}" r="${R}" fill="url(#${ch==='B'?'gblk':'gwht'})"${ch==='W'?' stroke="#8f8e84" stroke-width="1.5"':''}/>${isDead?`<path d="M${x-18} ${y-18}L${x+18} ${y+18}M${x+18} ${y-18}L${x-18} ${y+18}" stroke="#e23b3b" stroke-width="7" stroke-linecap="round"/>`:''}</g>`; }
    if(S.last&&S.last.p>=0&&S.phase!=='count'){ const {x,y}=xy(N,S.last.p), ch=S.b[S.last.p]; h+=`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${ch==='B'?'#f4d27a':'#c0392b'}" stroke-width="6"/>`; }
    if(S.ko>=0&&S.phase==='play'){ const {x,y}=xy(N,S.ko); h+=`<rect x="${x-14}" y="${y-14}" width="28" height="28" fill="none" stroke="#e23b3b" stroke-width="5"/>`; }
    $('#gstones').innerHTML=h;
    if(S.phase==='count'||S.phase==='over'){ const sc=S.sc||GOG.liveScore(S); const b=GO.toArr(S.b); (S.dead||[]).forEach(p=>{ b[p]=0; });
      for(let p=0;p<N*N;p++){ const o=sc.owner[p]; const isStone=S.b[p]!=='.'&&!dead.has(p); if(isStone) continue; if(o===1||o===2){ const {x,y}=xy(N,p); m+=`<rect x="${x-17}" y="${y-17}" width="34" height="34" rx="6" fill="${o===1?'#111':'#fff'}" stroke="${o===1?'#f4d27a':'#3b2208'}" stroke-width="3" opacity=".92"/>`; } } }
    $('#gmarks').innerHTML=m;
    // hiệu ứng quân bị ăn
    const fx=$('#gfx'); fx.innerHTML=''; const cnt=S.moves.length;
    if(S.lastCap&&S.lastCap.length&&shownCap!==cnt&&!reduced()&&S.phase!=='count'){ const was=S.turn===0?'W':'B'; // quân bị ăn là của người vừa đi đối diện
      fx.innerHTML=S.lastCap.map(p=>{ const {x,y}=xy(N,p); return `<circle class="gcapfx" cx="${x}" cy="${y}" r="${R}" fill="${S.turn===0?'#f2f2ea':'#1a1a1d'}"/>`; }).join(''); }
    shownCap=cnt; }

  /* ---------------- thẻ người chơi, đồng hồ ---------------- */
  const stoneIcon=c=>`<svg class="gico" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="url(#${c===0?'gblk':'gwht'})" stroke="${c===0?'#000':'#8f8e84'}"/></svg>`;
  function cardHTML(S,seat,api){
    const p=S.seats[seat]||{name:'?'}, run=S.phase==='play'&&S.turn===seat;
    return `<span class="gav">${api.avatar(p.name,seat)}</span><div class="gnm"><b>${api.esc(p.name)}${p.bot?' (Máy)':''}</b><small>${seat===0?'Quân Đen':'Quân Trắng'}${seat===1?` · komi +${S.komi}`:''}${run?' · đến lượt':''}</small></div>
      <div class="gcap" title="Số quân đã ăn">${stoneIcon(1-seat)}<b>${S.caps[seat]}</b></div>${S.clk?`<div class="gclk${run?' run':''}" data-seat="${seat}">--:--</div>`:''}`; }
  const fmt=ms=>{ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function tickView(S,ME,api){ if(!S||!S.clk) return; document.querySelectorAll('.gclk').forEach(el=>{ const seat=+el.dataset.seat, run=S.phase==='play'&&S.turn===seat&&S.turnAt;
    const left=S.clk[seat]-(run?(api.now()-S.turnAt):0); el.textContent=fmt(left); el.classList.toggle('low',left<20000&&S.phase==='play'); }); }

  /* ---------------- bảng bên phải ---------------- */
  const colName=i=>i===0?'Đen':'Trắng';
  function statusHTML(S,ME,api){
    const nm=i=>api.esc((S.seats[i]||{}).name||'?');
    if(S.phase==='over'){ const win=S.winner>=0, sc=S.sc; return `<div class="st over"><h3>${colName(S.winner)} (${nm(S.winner)}) thắng</h3><p>${S.reason==='đếm điểm'&&sc?`Đen ${sc.b} điểm · Trắng ${sc.w} điểm (đã gồm komi ${S.komi}).`:`Lý do: ${api.esc(S.reason||'')}.`}</p></div>`; }
    if(S.phase==='count'){ const lo=S.agree.map((a,i)=>a?`${nm(i)} đã đồng ý`:null).filter(Boolean).join(' · ');
      return `<div class="st"><h3>Đếm điểm</h3><p>Hai bên đã bỏ lượt. Chạm vào cụm quân đã chết (quân không sống được) để đánh dấu nó, rồi bấm Đồng ý. Nếu chưa xong thì bấm Chơi tiếp.${lo?`<br><i>${lo}</i>`:''}</p></div>`; }
    const mine=ME>=0&&S.turn===ME, thinking=S.seats[S.turn]&&S.seats[S.turn].bot;
    return `<div class="st"><h3>${mine?'Đến lượt bạn':`Đến lượt ${colName(S.turn)} · ${nm(S.turn)}`}</h3><p>${S.passes===1?'<span class="chk">Đối thủ vừa bỏ lượt.</span> ':''}${mine?(pendTouch&&pend>=0?'Chạm lại cùng vị trí hoặc bấm Đặt quân để xác nhận.':'Chạm vào giao điểm để đặt quân.'):thinking?'Máy đang suy nghĩ…':'Đang chờ đối thủ đi.'}</p></div>`; }
  function scoreHTML(S){
    const sc=S.sc||GOG.liveScore(S); const show=S.phase==='count'||S.phase==='over';
    return `<div class="sc"><div class="scr"><span class="sb">${stoneIcon(0)} Đen</span><b>${show?sc.raw[0]:'—'}</b></div><div class="scr"><span class="sw">${stoneIcon(1)} Trắng</span><b>${show?sc.raw[1]+' + '+S.komi:'—'}</b></div>
      <small>${show?'Điểm = số quân trên bàn + số giao điểm vây được. Trắng được cộng komi.':'Luật tính điểm theo diện tích. Điểm hiện khi hai bên bỏ lượt.'}</small></div>`; }
  function movesHTML(S){
    let h=''; for(let i=0;i<S.moves.length;i+=2){ const last=S.moves.length-1;
      h+=`<div class="mr"><span class="mn">${i/2+1}.</span><span class="mm${i===last?' cur':''}">${S.moves[i]}</span><span class="mm${i+1===last?' cur':''}">${S.moves[i+1]||''}</span></div>`; }
    return h||'<div class="mute">Chưa có nước đi nào. Đen đi trước.</div>'; }
  function btnsHTML(S,ME){
    let h=''; const seated=ME>=0;
    if(S.phase==='play'&&seated){
      if(ME===S.turn&&pendTouch&&pend>=0) h+=`<button class="gb pri" data-a="put">Đặt quân</button>`;
      h+=`<button class="gb" data-a="pass"${ME!==S.turn?' disabled':''}>Bỏ lượt</button><button class="gb" data-a="res">Đầu hàng</button>`; }
    if(S.phase==='count'&&seated){ h+=`<button class="gb pri" data-a="agree"${S.agree[ME]?' disabled':''}>${S.agree[ME]?'Đã đồng ý':'Đồng ý kết quả'}</button><button class="gb" data-a="resume">Chơi tiếp</button><button class="gb" data-a="res">Đầu hàng</button>`; }
    if(S.phase==='over') h+=`<button class="gb pri" data-a="again">Chơi lại (đổi bên)</button><button class="gb" data-a="menu">Về menu</button>`;
    return h; }
  function overHTML(S,ME,api){
    const win=S.winner>=0, me=ME>=0&&S.winner===ME;
    const t=ME<0?`${colName(S.winner)} thắng`:me?'Bạn thắng!':'Bạn thua';
    const sc=S.sc; const det=S.reason==='đếm điểm'&&sc?`Đen ${sc.raw[0]} · Trắng ${sc.raw[1]} + komi ${S.komi} = ${sc.w}`:api.esc(S.reason||'');
    return `<div class="ovp"><h2>${t}</h2><p>${win?`${colName(S.winner)} · ${api.esc((S.seats[S.winner]||{}).name||'')} — `:''}${det}</p><div><button class="gb pri" data-a="again">Chơi lại</button><button class="gb" data-a="hide">Xem bàn cờ</button></div></div>`; }

  function playSounds(S,ME){
    const n=S.moves.length; if(prevCount===null||n<prevCount){ prevCount=n; return; }
    if(n>prevCount){ const last=S.moves[n-1]; prevCount=n;
      try{ if(S.phase==='over'){ if(S.winner<0) SND.draw(); else if(ME<0||S.winner===ME) SND.win(); else SND.lose(); }
        else if(last==='Bỏ lượt') SND.pass(); else if(S.lastCap&&S.lastCap.length) SND.cap(S.lastCap.length); else SND.put(); }catch(e){} }
    else if(S.phase==='over'&&!playSounds.done){ playSounds.done=1; } }

  function render(S,ME,api){
    A=api; lastS=S; ensure(S); if(!root||!$('#gb')) return;
    { const ch=document.getElementById('tb-chat'); if(ch) ch.classList.toggle('show',api.mode()!=='local'); }
    if(S.phase==='play'||S.phase==='count') hideOver=false;
    if(S.phase!=='play'||S.turn!==ME||S.moves.length===0&&pend>=0&&false){ if(!(S.phase==='play'&&S.turn===ME)){ pend=-1; pendTouch=false; } }
    const key=[S.v,ME,hideOver,pend].join('|'); if(key===lastKey){ tickView(S,ME,api); return; } lastKey=key;
    if(S.moves.length===0&&prevCount!==0){ prevCount=0; shownCap=-1; pend=-1; pendTouch=false; playSounds.done=0; }
    playSounds(S,ME);
    const bot=ME===1?1:0, top=1-bot;
    $('#gbot').innerHTML=cardHTML(S,bot,api); $('#gtop').innerHTML=cardHTML(S,top,api);
    $('#gbot').classList.toggle('on',S.phase==='play'&&S.turn===bot); $('#gtop').classList.toggle('on',S.phase==='play'&&S.turn===top);
    drawStones(S); setHint(pend>=0&&pendTouch&&S.phase==='play'&&S.turn===ME?pend:-1,true);
    $('#gstat').innerHTML=statusHTML(S,ME,api); $('#gscore').innerHTML=scoreHTML(S); const mv=$('#gmoves'); mv.innerHTML=movesHTML(S); mv.scrollTop=mv.scrollHeight;
    $('#gbtns').innerHTML=btnsHTML(S,ME,api);
    const ov=$('#gover'); ov.hidden=!(S.phase==='over'&&!hideOver); if(!ov.hidden) ov.innerHTML=overHTML(S,ME,api);
    bind(S,ME,api); tickView(S,ME,api); }

  function bind(S,ME,api){
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a;
      if(a==='put'){ if(pend>=0){ const p=pend; pend=-1; pendTouch=false; setHint(-1); api.act({t:'play',p}); } }
      else if(a==='pass') api.modal('Bỏ lượt?','Bạn muốn bỏ lượt này? Nếu cả hai bên cùng bỏ lượt, ván cờ chuyển sang bước đếm điểm.',[{t:'Bỏ lượt',pri:1,f:()=>{ pend=-1; pendTouch=false; api.act({t:'pass'}); }},{t:'Chơi tiếp'}]);
      else if(a==='res') api.modal('Đầu hàng?','Bạn chắc chắn muốn đầu hàng ván này?',[{t:'Đầu hàng',pri:1,f:()=>api.act({t:'resign'})},{t:'Chơi tiếp'}]);
      else if(a==='agree') api.act({t:'agree'}); else if(a==='resume') api.act({t:'resume'});
      else if(a==='again') api.rematch(); else if(a==='menu') api.menu(); else if(a==='hide'){ hideOver=true; lastKey=''; render(S,ME,api); } }); }

  return { render, tickView };
})();
