/* ===================== CỜ TƯỚNG — GIAO DIỆN, ÂM THANH ===================== */
const XQUI=(()=>{
  /* Bàn cờ vẽ bằng SVG 960 x 1050; giao điểm (hàng r, cột c) ở x=80+100c, y=70+100r */
  const VW=960, VH=1050, X0=80, Y0=70, ST=100;
  const HAN={r:['','帥','仕','相','傌','俥','炮','兵'], b:['','將','士','象','馬','車','砲','卒']};
  const VIET=['','Tướng','Sĩ','Tượng','Mã','Xe','Pháo','Tốt'];
  const VAL={7:1,2:2,3:2,4:4,6:4.5,5:9};
  const $=s=>document.querySelector(s);
  let A=null, root=null, sel=-1, targets=[], flipMan=null, hideOver=false, lastKey='', prevCount=null, animFor=-1, lastS=null, ro=null, prevB=null, lastDraw=-1;
  let han=true; try{ han=localStorage.getItem('xq-han')!=='0'; }catch(e){}
  const reduced=()=>{ try{ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };

  /* ---------------- âm thanh ---------------- */
  const SND={
    move(){ SFX.stone(0,.9); },
    cap(){ SFX.stone(0,1); SFX.stone(.06,.8); SFX.noise(.08,{vol:.18,freq:900,q:.8}); },
    check(){ SFX.tone(880,.12,{type:'triangle',vol:.14}); SFX.tone(1175,.2,{type:'triangle',vol:.12,at:.1}); },
    win(){ SFX.fanfare(); }, lose(){ [392,349,311].forEach((f,i)=>SFX.tone(f,.5,{type:'triangle',vol:.14,at:i*.22,slide:f*.9})); }, draw(){ SFX.chime(); }
  };
  const isRed=ch=>ch!=='.'&&ch===ch.toUpperCase();
  const KIND={K:1,A:2,B:3,N:4,R:5,C:6,P:7};
  const kindOf=ch=>KIND[ch.toUpperCase()];
  const glyph=ch=>{ const k=kindOf(ch); return han?HAN[isRed(ch)?'r':'b'][k]:VIET[k]; };

  /* ---------------- tọa độ ---------------- */
  const flipPos=(sq,flip)=>{ const r=(sq/9)|0, c=sq%9; return flip?{r:9-r,c:8-c}:{r,c}; };
  const px=(sq,flip)=>{ const q=flipPos(sq,flip); return {x:(X0+q.c*ST)/VW*100, y:(Y0+q.r*ST)/VH*100, r:q.r, c:q.c}; };
  function squareFromEvent(e,flip){
    const b=$('#chb'), rc=b.getBoundingClientRect(), fx=(e.clientX-rc.left)/rc.width*VW, fy=(e.clientY-rc.top)/rc.height*VH;
    const dc=Math.round((fx-X0)/ST), dr=Math.round((fy-Y0)/ST); if(dc<0||dc>8||dr<0||dr>9) return -1;
    if(Math.hypot(fx-(X0+dc*ST),fy-(Y0+dr*ST))>ST*.62) return -1;
    const c=flip?8-dc:dc, r=flip?9-dr:dr; return r*9+c; }

  /* ---------------- vẽ bàn cờ (SVG) ---------------- */
  function boardSVG(flip){
    const L=[], X=c=>X0+c*ST, Y=r=>Y0+r*ST, ln=(a,b,c2,d)=>`<path d="M${a} ${b}L${c2} ${d}"/>`;
    for(let r=0;r<10;r++) L.push(ln(X(0),Y(r),X(8),Y(r)));
    L.push(ln(X(0),Y(0),X(0),Y(9)), ln(X(8),Y(0),X(8),Y(9)));
    for(let c=1;c<8;c++){ L.push(ln(X(c),Y(0),X(c),Y(4)), ln(X(c),Y(5),X(c),Y(9))); }
    L.push(ln(X(3),Y(0),X(5),Y(2)), ln(X(5),Y(0),X(3),Y(2)), ln(X(3),Y(7),X(5),Y(9)), ln(X(5),Y(7),X(3),Y(9)));
    const mark=(r,c)=>{ const x=X(c), y=Y(r), g=9, l=22; let d='';
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{ if(c===0&&sx<0) return; if(c===8&&sx>0) return;
        d+=`M${x+sx*g} ${y+sy*(g+l)}L${x+sx*g} ${y+sy*g}L${x+sx*(g+l)} ${y+sy*g}`; }); return `<path d="${d}"/>`; };
    [[2,1],[2,7],[7,1],[7,7],[3,0],[3,2],[3,4],[3,6],[3,8],[6,0],[6,2],[6,4],[6,6],[6,8]].forEach(([r,c])=>L.push(mark(r,c)));
    const t1=han?'楚 河':'SỞ HÀ', t2=han?'漢 界':'HÁN GIỚI', fs=han?58:40;
    const rv=`<g class="rv" font-size="${fs}"><text x="${X(2)}" y="${Y(4.5)+fs*.34}" text-anchor="middle">${t1}</text><text x="${X(6)}" y="${Y(4.5)+fs*.34}" text-anchor="middle">${t2}</text></g>`;
    let lab=''; for(let i=0;i<9;i++){ const c=flip?8-i:i; lab+=`<text x="${X(i)}" y="${VH-20}" text-anchor="middle">${'abcdefghi'[c]}</text>`; }
    for(let i=0;i<10;i++){ const r=flip?i+1:10-i; lab+=`<text x="26" y="${Y(i)+9}" text-anchor="middle">${r}</text>`; }
    return `<defs><linearGradient id="xqw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9bf74"/><stop offset=".5" stop-color="#dcab5c"/><stop offset="1" stop-color="#c9953f"/></linearGradient>
      <pattern id="xqg" width="960" height="26" patternUnits="userSpaceOnUse"><path d="M0 6Q240 0 480 7T960 5M0 19Q270 26 540 18T960 20" stroke="rgba(120,70,15,.13)" stroke-width="2" fill="none"/></pattern></defs>
      <rect width="${VW}" height="${VH}" rx="30" fill="#5a3512"/><rect x="8" y="8" width="${VW-16}" height="${VH-16}" rx="24" fill="url(#xqw)"/><rect x="8" y="8" width="${VW-16}" height="${VH-16}" rx="24" fill="url(#xqg)"/>
      <rect x="${X(0)-18}" y="${Y(0)-18}" width="${8*ST+36}" height="${9*ST+36}" fill="none" stroke="#5a3512" stroke-width="5"/>
      <g fill="none" stroke="#5a3512" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${L.join('')}</g>${rv}
      <g class="lb" font-size="24" fill="#5a3512">${lab}</g>`; }

  /* ---------------- dựng khung 1 lần ---------------- */
  function ensure(){
    root=document.getElementById('tb-game'); if(!root||root.querySelector('.chv')) return;
    root.innerHTML=`<div class="chv"><div class="chleft">
      <div class="chcard" id="chtop"></div>
      <div class="chboardwrap"><div class="chboard" id="chb"><svg class="chbg" id="chsvg" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"></svg>
        <div class="chhl" id="chhl"></div><div class="chpcs" id="chpcs"></div><div class="chover" id="chover" hidden></div></div></div>
      <div class="chcard" id="chbot"></div></div>
      <div class="chright"><div class="chnote" id="chnote"><b>Thông báo</b><span>Nước đi của hai bên sẽ hiện ở đây.</span></div><div class="chstat" id="chstat"></div><div class="chmoves" id="chmoves"></div><div class="chbtns" id="chbtns"></div></div></div>`;
    $('#chb').addEventListener('click',onBoardClick);
    try{ ro=new ResizeObserver(()=>{ const b=$('#chb'); if(b) b.style.setProperty('--u',(b.clientWidth/100)+'px'); }); ro.observe($('#chb')); }catch(e){ $('#chb').style.setProperty('--u','4.5px'); }
    const ch=document.getElementById('tb-chat'); if(ch) root.querySelector('.chright').appendChild(ch);
  }

  /* ---------------- nhấn trên bàn cờ ---------------- */
  const flipNow=(S,ME)=>flipMan!==null?flipMan:ME===1;
  function onBoardClick(e){
    const S=lastS; if(!S||S.phase!=='play') return; const ME=A.me(); if(ME<0||S.turn!==ME) return;
    const sq=squareFromEvent(e,flipNow(S,ME)); if(sq<0){ clearSel(); return; }
    const t=targets.find(x=>x.to===sq);
    if(sel>=0&&t){ A.act({t:'move',f:sel,to:sq}); clearSel(); return; }
    const ch=S.b[sq]; const mine=ch!=='.'&&(ME===0?isRed(ch):!isRed(ch));
    if(mine&&sq!==sel){ sel=sq; targets=XQG.movesFrom(S,sq); SFX.init&&SFX.init(); } else clearSel();
    refresh(); }
  function clearSel(keep){ sel=-1; targets=[]; if(!keep) refresh(); }
  const refresh=()=>{ lastKey=''; if(lastS) render(lastS,A.me(),A); };

  /* ---------------- vẽ ---------------- */
  const capHTML=s=>[...s].sort((a,b)=>(VAL[kindOf(b)]||0)-(VAL[kindOf(a)]||0)).map(c=>`<span class="cci ${isRed(c)?'r':'b'}">${glyph(c)}</span>`).join('');
  function cardHTML(S,seat,A){
    const p=S.seats[seat]||{name:'?'}, run=S.phase==='play'&&S.turn===seat;
    const caps=seat===0?S.cr:S.cb, mine=seat===0?S.cr:S.cb, other=seat===0?S.cb:S.cr;
    const sum=s=>[...s].reduce((a,c)=>a+(VAL[kindOf(c)]||0),0), adv=Math.round(sum(mine)-sum(other));
    return `<span class="chav">${A.avatar(p.name,seat)}</span><div class="chnm"><b>${A.esc(p.name)}${p.bot?' (Máy)':''}</b><small>${seat===0?'Quân Đỏ':'Quân Đen'}${run?' · đến lượt':''}</small></div>
      <div class="chcap">${capHTML(caps)}${adv>0?`<span class="chadv">+${adv}</span>`:''}</div>${S.clk?`<div class="chclk${run?' run':''}" data-seat="${seat}">--:--</div>`:''}`; }
  const fmt=ms=>{ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function tickView(S,ME,api){ if(!S||!S.clk) return; document.querySelectorAll('.chclk').forEach(el=>{ const seat=+el.dataset.seat, run=S.phase==='play'&&S.turn===seat&&S.turnAt;
    const left=S.clk[seat]-(run?(api.now()-S.turnAt):0); el.textContent=fmt(left); el.classList.toggle('low',left<20000&&S.phase==='play'); }); }

  function drawPieces(S,flip){
    const L=[]; for(let sq=0;sq<90;sq++){ const ch=S.b[sq]; if(ch==='.') continue; const P=px(sq,flip);
      L.push(`<div class="xp ${isRed(ch)?'pr':'pb'}${han?'':' vi'}" data-sq="${sq}" style="left:${P.x.toFixed(3)}%;top:${P.y.toFixed(3)}%;z-index:${P.r+1}"><i>${glyph(ch)}</i></div>`); }
    $('#chpcs').innerHTML=L.join(''); }
  function drawHL(S,ME,flip){
    const box=(sq,cls)=>{ const P=px(sq,flip); return `<div class="hl ${cls}" style="left:${P.x.toFixed(3)}%;top:${P.y.toFixed(3)}%"></div>`; };
    let h=''; if(S.last){ h+=box(S.last.f,'lastf')+box(S.last.t,'last'); }
    if(S.chk){ const ki=S.b.indexOf(S.turn===0?'K':'k'); if(ki>=0) h+=box(ki,'chk'); }
    if(sel>=0) h+=box(sel,'sel'); targets.forEach(t=>{ h+=box(t.to,t.cap?'cap':'dot'); });
    $('#chhl').innerHTML=h; }
  function animateLast(S,flip){
    const before=prevB; prevB=S.b;
    if(!S.last||reduced()||animFor===S.san.length){ animFor=S.san.length; return; } animFor=S.san.length;
    const W=$('#chb').clientWidth, Hh=$('#chb').clientHeight; if(!W) return;
    const el=document.querySelector(`.xp[data-sq="${S.last.t}"]`);
    if(el&&el.animate){ const a=px(S.last.f,flip), b=px(S.last.t,flip), dx=(a.x-b.x)/100*W, dy=(a.y-b.y)/100*Hh, z=el.style.zIndex; el.style.zIndex=90;
      const an=el.animate([{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.12)`,offset:0},{transform:`translate(calc(-50% + ${dx*.35}px),calc(-50% + ${dy*.35-W*.02}px)) scale(1.1)`,offset:.55},{transform:'translate(-50%,-50%) scale(1)',offset:1}],{duration:300,easing:'cubic-bezier(.3,.7,.3,1)'});
      an.onfinish=an.oncancel=()=>{ el.style.zIndex=z; }; }
    if(before&&before[S.last.t]&&before[S.last.t]!=='.'){ const ch=before[S.last.t], P=px(S.last.t,flip);
      const g=document.createElement('div'); g.className='xp xghost '+(isRed(ch)?'pr':'pb')+(han?'':' vi'); g.innerHTML=`<i>${glyph(ch)}</i>`; g.style.cssText=`left:${P.x}%;top:${P.y}%;z-index:80`; $('#chpcs').appendChild(g);
      const an=g.animate([{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-62%) scale(.7)'}],{duration:380,delay:120,easing:'ease-in',fill:'both'}); an.onfinish=()=>g.remove(); } }

  function statusHTML(S,ME,A){
    const nm=i=>A.esc((S.seats[i]||{}).name||'?'), col=i=>i===0?'Đỏ':'Đen';
    if(S.phase==='over'){ const win=S.winner>=0; return `<div class="st over"><h3>${win?`${col(S.winner)} (${nm(S.winner)}) thắng`:'Hòa cờ'}</h3><p>Lý do: ${A.esc(S.reason||'')}.</p></div>`; }
    const mine=ME>=0&&S.turn===ME, thinking=S.seats[S.turn]&&S.seats[S.turn].bot;
    return `<div class="st"><h3>${mine?'Đến lượt bạn':`Đến lượt ${col(S.turn)} · ${nm(S.turn)}`}</h3><p>${S.chk?'<span class="chk">Chiếu tướng!</span> ':''}${mine?'Chạm vào quân của bạn để xem các nước đi.':thinking?'Máy đang suy nghĩ…':'Đang chờ đối thủ đi.'}</p></div>`; }
  function movesHTML(S){
    let h=''; for(let i=0;i<S.san.length;i+=2){ const last=S.san.length-1;
      h+=`<div class="mr"><span class="mn">${i/2+1}.</span><span class="mm${i===last?' cur':''}">${S.san[i]}</span><span class="mm${i+1===last?' cur':''}">${S.san[i+1]||''}</span></div>`; }
    return h||'<div class="mute">Chưa có nước đi nào. Quân Đỏ đi trước.</div>'; }
  function btnsHTML(S,ME,A){
    let h=''; const play=S.phase==='play', seated=ME>=0;
    if(play&&seated){
      if(S.drawOffer===1-ME) h+=`<div class="dr">Đối thủ xin hòa.<div><button class="chb pri" data-a="acc">Đồng ý hòa</button><button class="chb" data-a="dec">Từ chối</button></div></div>`;
      else if(S.drawOffer===ME) h+=`<div class="dr">Đã xin hòa, chờ đối thủ trả lời…</div>`;
      else h+=`<button class="chb" data-a="draw">Xin hòa</button>`;
      h+=`<button class="chb" data-a="res">Đầu hàng</button>`; }
    if(S.phase==='over') h+=`<button class="chb pri" data-a="again">Chơi lại (đổi bên)</button><button class="chb" data-a="menu">Về menu</button>`;
    h+=`<button class="chb" data-a="flip">Xoay bàn</button><button class="chb" data-a="han">${han?'Chữ Việt':'Chữ Hán'}</button>`;
    return h; }
  function overHTML(S,ME,A){
    const win=S.winner>=0, me=ME>=0&&S.winner===ME, col=i=>i===0?'Đỏ':'Đen';
    const t=!win?'Hòa cờ':ME<0?`${col(S.winner)} thắng`:me?'Bạn thắng!':'Bạn thua';
    return `<div class="ovp"><h2>${t}</h2><p>${win?`${col(S.winner)} · ${A.esc((S.seats[S.winner]||{}).name||'')} — `:''}${A.esc(S.reason||'')}</p><div><button class="chb pri" data-a="again">Chơi lại</button><button class="chb" data-a="hide">Xem bàn cờ</button></div></div>`; }

  /* ---------------- thông báo góc phải ---------------- */
  function toast(html,cls,ms){
    const slot=document.getElementById('chnote');
    if(slot&&window.matchMedia&&matchMedia('(min-width:861px)').matches){ slot.className='chnote '+(cls||''); slot.innerHTML=html; slot.style.animation='none'; void slot.offsetWidth; slot.style.animation=''; return; }
    let box=document.getElementById('chtoasts'); if(!box){ box=document.createElement('div'); box.id='chtoasts'; document.body.appendChild(box); }
    const d=document.createElement('div'); d.className='cht '+(cls||''); d.innerHTML=html; box.appendChild(d); while(box.children.length>3) box.firstChild.remove();
    setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),400); },ms||3000); }
  function notify(S,ME,s){ const m=(S.san.length-1)%2, nm=A.esc((S.seats[m]||{}).name||(m?'Đen':'Đỏ')), col=m?'Đen':'Đỏ';
    if(S.phase==='over') return;
    if(s.includes('+')){ toast(`<b>Chiếu tướng!</b><span>${nm} (${col}) đi <i>${A.esc(s)}</i> — Tướng ${m?'Đỏ':'Đen'} đang bị chiếu</span>`,'chk',4200); return; }
    toast(`<b>${nm}</b><span>${col} vừa đi <i>${A.esc(s)}</i></span>`,m?'b':'w',2600); }
  function notifyDraw(S){ if(S.drawOffer!==lastDraw){ lastDraw=S.drawOffer; if(S.drawOffer>=0&&S.phase==='play') toast(`<b>Đề nghị hòa</b><span>${A.esc((S.seats[S.drawOffer]||{}).name||'')} muốn hòa cờ</span>`,'dr',4000); } }

  function playSounds(S,ME){
    if(prevCount===null||S.san.length<prevCount){ prevCount=S.san.length; return; }
    if(S.san.length>prevCount){ const s=S.san[S.san.length-1]; prevCount=S.san.length; notify(S,ME,s);
      try{ if(S.phase==='over'){ if(S.winner<0) SND.draw(); else if(ME<0||S.winner===ME) SND.win(); else SND.lose(); }
        else if(s.includes('+')) SND.check(); else if(s.includes('x')) SND.cap(); else SND.move(); }catch(e){} } }

  let svgFlip=null, svgHan=null;
  function render(S,ME,api){
    A=api; lastS=S; ensure(); if(!root||!$('#chb')) return;
    { const ch=document.getElementById('tb-chat'); if(ch) ch.classList.toggle('show',api.mode()!=='local'); }
    if(S.phase==='play') hideOver=false;
    const flip=flipNow(S,ME), key=[S.v,ME,flip,sel,hideOver,han,S.drawOffer].join('|');
    if(key===lastKey){ tickView(S,ME,api); return; } lastKey=key;
    if(S.san.length===0&&prevCount!==0){ sel=-1; targets=[]; prevCount=0; animFor=0; }
    if(sel>=0&&(S.phase!=='play'||S.turn!==ME)){ sel=-1; targets=[]; }
    playSounds(S,ME); notifyDraw(S);
    if(svgFlip!==flip||svgHan!==han){ svgFlip=flip; svgHan=han; $('#chsvg').innerHTML=boardSVG(flip); }
    const bot=flip?1:0, top=1-bot;
    $('#chbot').innerHTML=cardHTML(S,bot,api); $('#chtop').innerHTML=cardHTML(S,top,api);
    $('#chbot').classList.toggle('on',S.phase==='play'&&S.turn===bot); $('#chtop').classList.toggle('on',S.phase==='play'&&S.turn===top);
    drawPieces(S,flip); drawHL(S,ME,flip); animateLast(S,flip);
    $('#chstat').innerHTML=statusHTML(S,ME,api); const mv=$('#chmoves'); mv.innerHTML=movesHTML(S); mv.scrollTop=mv.scrollHeight;
    $('#chbtns').innerHTML=btnsHTML(S,ME,api);
    const ov=$('#chover'); ov.hidden=!(S.phase==='over'&&!hideOver); if(!ov.hidden) ov.innerHTML=overHTML(S,ME,api);
    bind(S,ME,api); tickView(S,ME,api); }

  function bind(S,ME,api){
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a;
      if(a==='draw') api.act({t:'offerDraw'}); else if(a==='acc') api.act({t:'acceptDraw'}); else if(a==='dec') api.act({t:'declineDraw'});
      else if(a==='res') api.modal('Đầu hàng?','Bạn chắc chắn muốn đầu hàng ván này?',[{t:'Đầu hàng',pri:1,f:()=>api.act({t:'resign'})},{t:'Chơi tiếp'}]);
      else if(a==='flip'){ flipMan=!flipNow(S,ME); refresh(); }
      else if(a==='han'){ han=!han; try{ localStorage.setItem('xq-han',han?'1':'0'); }catch(e){} refresh(); }
      else if(a==='again') api.rematch(); else if(a==='menu') api.menu(); else if(a==='hide'){ hideOver=true; refresh(); } }); }

  return { render, tickView };
})();
