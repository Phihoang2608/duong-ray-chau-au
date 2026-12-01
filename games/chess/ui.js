/* ===================== CỜ VUA PHA LÊ — GIAO DIỆN, ÂM THANH ===================== */
const CHUI=(()=>{
  /* Vị trí lưới 8x8 trong ảnh bàn cờ (assets/board.webp, 612 x 596), tính theo tỉ lệ */
  const G={x:50/612, w:501.5/612, y:42.5/596, h:511/596};
  const NAME={K:'king',Q:'queen',B:'bishop',N:'knight',R:'rook',P:'pawn'};
  const DIM={ light:{K:[111,270],Q:[107,246],B:[111,234],N:[117,209],R:[109,187],P:[94,154]},
              dark:{K:[111,273],Q:[109,246],B:[101,234],N:[117,208],R:[109,188],P:[91,155]} };
  const SCALE=.355, FOOT=.92;          /* tỉ lệ quân so với bàn; chân quân nằm ở 93% chiều cao ô */
  const VAL={P:1,N:3,B:3,R:5,Q:9};
  const $=s=>document.querySelector(s);
  let A=null, root=null, sel=-1, targets=[], flipMan=null, hideOver=false, promo=null, lastKey='', prevCount=null, animFor=-1, lastS=null, ro=null;
  const reduced=()=>{ try{ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
  const lite=()=>{ try{ return (navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };

  /* ---------------- âm thanh ---------------- */
  const SND={
    move(){ SFX.stone(0,.9); },
    cap(){ SFX.stone(0,1); SFX.stone(.06,.8); SFX.noise(.08,{vol:.18,freq:900,q:.8}); },
    check(){ SFX.tone(880,.12,{type:'triangle',vol:.14}); SFX.tone(1175,.2,{type:'triangle',vol:.12,at:.1}); },
    castle(){ SFX.stone(0,.9); SFX.stone(.12,.8); },
    win(){ SFX.fanfare(); }, lose(){ [392,349,311].forEach((f,i)=>SFX.tone(f,.5,{type:'triangle',vol:.14,at:i*.22,slide:f*.9})); }, draw(){ SFX.chime(); }
  };
  const pieceAt=(S,i)=>S.b[i];
  const isWhite=ch=>ch!=='.'&&ch===ch.toUpperCase();
  const src=ch=>'assets/'+(isWhite(ch)?'light':'dark')+'-'+NAME[ch.toUpperCase()]+'.webp';
  function preload(){ if(preload.done) return; preload.done=1; ['board',...['light','dark'].flatMap(c=>Object.values(NAME).map(n=>c+'-'+n))].forEach(n=>{ const i=new Image(); i.src='assets/'+n+'.webp'; }); }

  /* ---------------- tọa độ ---------------- */
  function pos(sq,flip){ const r=sq>>3, c=sq&7, dc=flip?7-c:c, dr=flip?7-r:r; return {dc,dr,cx:G.x+(dc+.5)*G.w/8, top:G.y+dr*G.h/8, left:G.x+dc*G.w/8}; }
  const pct=v=>(v*100).toFixed(3)+'%';
  function squareFromEvent(e,flip){
    const b=$('#chb'), rc=b.getBoundingClientRect(), fx=(e.clientX-rc.left)/rc.width, fy=(e.clientY-rc.top)/rc.height;
    const dc=Math.floor((fx-G.x)/G.w*8), dr=Math.floor((fy-G.y)/G.h*8); if(dc<0||dc>7||dr<0||dr>7) return -1;
    const c=flip?7-dc:dc, r=flip?7-dr:dr; return r*8+c; }

  /* ---------------- dựng khung 1 lần ---------------- */
  function ensure(){
    root=document.getElementById('tb-game'); if(!root||root.querySelector('.chv')) return;
    root.innerHTML=`<div class="chv"><div class="chleft">
      <div class="chcard" id="chtop"></div>
      <div class="chboardwrap"><div class="chboard" id="chb"><img class="chbg" src="assets/board.webp" alt="" draggable="false">
        <div class="chlabels" id="chlb"></div><div class="chhl" id="chhl"></div><div class="chpcs" id="chpcs"></div>
        <div class="chpromo" id="chpromo" hidden></div><div class="chover" id="chover" hidden></div></div></div>
      <div class="chcard" id="chbot"></div></div>
      <div class="chright"><div class="chnote" id="chnote"><b>Thông báo</b><span>Nước đi của hai bên sẽ hiện ở đây.</span></div><div class="chstat" id="chstat"></div><div class="chmoves" id="chmoves"></div><div class="chbtns" id="chbtns"></div></div></div>`;
    $('#chb').addEventListener('click',onBoardClick);
    $('#chpromo').addEventListener('click',onPromoClick);
    try{ ro=new ResizeObserver(()=>{ const b=$('#chb'); if(b) b.style.setProperty('--u',(b.clientWidth/100)+'px'); }); ro.observe($('#chb')); }catch(e){ $('#chb').style.setProperty('--u','5px'); }
    preload();
    const ch=document.getElementById('tb-chat'); if(ch) root.querySelector('.chright').appendChild(ch);
  }

  /* ---------------- nhấn trên bàn cờ ---------------- */
  function flipNow(S,ME){ return flipMan!==null?flipMan:ME===1; }
  function onBoardClick(e){
    const S=lastS; if(!S||S.phase!=='play'||promo) return; const ME=A.me(); if(ME<0||S.turn!==ME) return;
    const sq=squareFromEvent(e,flipNow(S,ME)); if(sq<0){ clearSel(); return; }
    const t=targets.find(x=>x.to===sq);
    if(sel>=0&&t){ if(t.promo){ promo={f:sel,to:sq}; clearSel(true); refresh(); return; } A.act({t:'move',f:sel,to:sq}); clearSel(); return; }
    const ch=S.b[sq]; const mine=ch!=='.'&&(ME===0?isWhite(ch):!isWhite(ch));
    if(mine&&sq!==sel){ sel=sq; targets=CHG.movesFrom(S,sq); SFX.init&&SFX.init(); } else clearSel();
    refresh(); }
  function clearSel(keep){ sel=-1; targets=[]; if(!keep) refresh(); }
  function onPromoClick(e){
    const b=e.target.closest('[data-p]'); if(!b){ promo=null; refresh(); return; }
    const m=promo; promo=null; refresh(); if(m) A.act({t:'move',f:m.f,to:m.to,p:b.dataset.p}); }
  const refresh=()=>{ lastKey=''; if(lastS) render(lastS,A.me(),A); };

  /* ---------------- vẽ ---------------- */
  function cardHTML(S,seat,A){
    const p=S.seats[seat]||{name:'?'}, run=S.phase==='play'&&S.turn===seat;
    const caps=seat===0?S.cw:S.cb, mine=seat===0?S.cw:S.cb, other=seat===0?S.cb:S.cw;
    const sum=s=>[...s].reduce((a,c)=>a+(VAL[c.toUpperCase()]||0),0), adv=sum(mine)-sum(other);
    const icons=[...caps].sort((a,b)=>(VAL[b.toUpperCase()]||0)-(VAL[a.toUpperCase()]||0)).map(c=>`<img class="cci" src="${src(c)}" alt="">`).join('');
    return `<span class="chav">${A.avatar(p.name,seat)}</span><div class="chnm"><b>${A.esc(p.name)}${p.bot?' (Máy)':''}</b><small>${seat===0?'Quân Trắng (pha lê)':'Quân Đen (thạch anh tím)'}${run?' · đến lượt':''}</small></div>
      <div class="chcap">${icons}${adv>0?`<span class="chadv">+${adv}</span>`:''}</div>${S.clk?`<div class="chclk${run?' run':''}" data-seat="${seat}">--:--</div>`:''}`; }
  const fmt=ms=>{ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function tickView(S,ME,api){ if(!S||!S.clk) return; document.querySelectorAll('.chclk').forEach(el=>{ const seat=+el.dataset.seat, run=S.phase==='play'&&S.turn===seat&&S.turnAt;
    const left=S.clk[seat]-(run?(api.now()-S.turnAt):0); el.textContent=fmt(left); el.classList.toggle('low',left<20000&&S.phase==='play'); }); }

  function drawLabels(flip){
    let h=''; for(let i=0;i<8;i++){ const c=flip?7-i:i, r=flip?i+1:8-i;
      h+=`<i class="lf" style="left:${pct(G.x+(i+.5)*G.w/8)}">${'abcdefgh'[c]}</i><i class="lr" style="top:${pct(G.y+(i+.5)*G.h/8)}">${r}</i>`; }
    $('#chlb').innerHTML=h; }
  function drawPieces(S,flip){
    const L=[]; for(let sq=0;sq<64;sq++){ const ch=S.b[sq]; if(ch==='.') continue; const k=ch.toUpperCase(), d=DIM[isWhite(ch)?'light':'dark'][k], P=pos(sq,flip);
      const w=d[0]*SCALE/612, hgt=d[1]*SCALE/596, bottom=1-(P.top+FOOT*G.h/8);
      L.push(`<img class="chp ${isWhite(ch)?'pw':'pb'}" data-sq="${sq}" src="${src(ch)}" alt="" draggable="false" style="left:${pct(P.cx)};bottom:${pct(bottom)};width:${pct(w)};margin-left:${pct(-w/2)};z-index:${P.dr+1}">`); }
    $('#chpcs').innerHTML=L.join(''); }
  function drawHL(S,ME,flip){
    const box=(sq,cls)=>{ const P=pos(sq,flip); return `<div class="hl ${cls}" style="left:${pct(P.left)};top:${pct(P.top)};width:${pct(G.w/8)};height:${pct(G.h/8)}"></div>`; };
    let h=''; if(S.last){ h+=box(S.last.f,'last')+box(S.last.t,'last'); }
    if(S.chk){ const ki=S.b.indexOf(S.turn===0?'K':'k'); if(ki>=0) h+=box(ki,'chk'); }
    if(sel>=0) h+=box(sel,'sel'); targets.forEach(t=>{ h+=box(t.to,t.cap?'cap':'dot'); });
    $('#chhl').innerHTML=h; }
  let prevB=null;
  function animateLast(S,flip){
    const before=prevB; prevB=S.b;
    if(!S.last||reduced()||animFor===S.san.length){ animFor=S.san.length; return; } animFor=S.san.length;
    const W=$('#chb').clientWidth, Hh=$('#chb').clientHeight, L=$('#chpcs'); if(!W||!L) return;
    const slide=(f,t,dur)=>{ const el=document.querySelector(`.chp[data-sq="${t}"]`); if(!el||!el.animate) return;
      const a=pos(f,flip), b=pos(t,flip), dx=(a.cx-b.cx)*W, dy=(a.top-b.top)*Hh, z=el.style.zIndex; el.style.zIndex=90;
      const an=el.animate([{transform:`translate(${dx}px,${dy}px) scale(1.12)`,offset:0},{transform:`translate(${dx*.35}px,${dy*.35-W*.02}px) scale(1.1)`,offset:.55},{transform:'translate(0,0) scale(1)',offset:1}],{duration:dur,easing:'cubic-bezier(.3,.7,.3,1)'});
      an.onfinish=an.oncancel=()=>{ el.style.zIndex=z; }; };
    slide(S.last.f,S.last.t,300);
    const mv=S.san[S.san.length-1]||'';
    if(mv.startsWith('O-O')){ const r=S.last.t>>3, long=mv.startsWith('O-O-O'); slide(r*8+(long?0:7),r*8+(long?3:5),300); }
    if(before&&before[S.last.t]&&before[S.last.t]!=='.'){ const ch=before[S.last.t], P=pos(S.last.t,flip), w=DIM[isWhite(ch)?'light':'dark'][ch.toUpperCase()];
      const g=document.createElement('img'); g.className='chp chghost '+(isWhite(ch)?'pw':'pb'); g.src=src(ch); g.alt=''; const ww=w[0]*SCALE/612, bottom=1-(P.top+FOOT*G.h/8);
      g.style.cssText=`left:${pct(P.cx)};bottom:${pct(bottom)};width:${pct(ww)};margin-left:${pct(-ww/2)};z-index:80`; L.appendChild(g);
      const an=g.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.7) translateY(-8px)'}],{duration:380,delay:120,easing:'ease-in',fill:'both'}); an.onfinish=()=>g.remove(); } }

  function statusHTML(S,ME,A){
    const nm=i=>A.esc((S.seats[i]||{}).name||'?'), col=i=>i===0?'Trắng':'Đen';
    if(S.phase==='over'){ const win=S.winner>=0; return `<div class="st over"><h3>${win?`${col(S.winner)} (${nm(S.winner)}) thắng`:'Hòa cờ'}</h3><p>Lý do: ${A.esc(S.reason||'')}.</p></div>`; }
    const mine=ME>=0&&S.turn===ME, thinking=S.seats[S.turn]&&S.seats[S.turn].bot;
    return `<div class="st"><h3>${mine?'Đến lượt bạn':`Đến lượt ${col(S.turn)} · ${nm(S.turn)}`}</h3><p>${S.chk?'<span class="chk">Chiếu!</span> ':''}${mine?'Chạm vào quân của bạn để xem các nước đi.':thinking?'Máy đang suy nghĩ…':'Đang chờ đối thủ đi.'}</p></div>`; }
  function movesHTML(S){
    let h=''; for(let i=0;i<S.san.length;i+=2){ const last=S.san.length-1;
      h+=`<div class="mr"><span class="mn">${i/2+1}.</span><span class="mm${i===last?' cur':''}">${S.san[i]}</span><span class="mm${i+1===last?' cur':''}">${S.san[i+1]||''}</span></div>`; }
    return h||'<div class="mute">Chưa có nước đi nào. Trắng đi trước.</div>'; }
  function btnsHTML(S,ME,A){
    let h=''; const play=S.phase==='play', seated=ME>=0;
    if(play&&seated){
      if(S.drawOffer===1-ME) h+=`<div class="dr">Đối thủ xin hòa.<div><button class="chb pri" data-a="acc">Đồng ý hòa</button><button class="chb" data-a="dec">Từ chối</button></div></div>`;
      else if(S.drawOffer===ME) h+=`<div class="dr">Đã xin hòa, chờ đối thủ trả lời…</div>`;
      else h+=`<button class="chb" data-a="draw">Xin hòa</button>`;
      h+=`<button class="chb" data-a="res">Đầu hàng</button>`; }
    if(S.phase==='over') h+=`<button class="chb pri" data-a="again">Chơi lại (đổi bên)</button><button class="chb" data-a="menu">Về menu</button>`;
    h+=`<button class="chb" data-a="flip">Xoay bàn</button>`;
    return h; }
  function overHTML(S,ME,A){
    const win=S.winner>=0, me=ME>=0&&S.winner===ME, col=i=>i===0?'Trắng':'Đen';
    const t=!win?'Hòa cờ':ME<0?`${col(S.winner)} thắng`:me?'Bạn thắng!':'Bạn thua';
    return `<div class="ovp"><h2>${t}</h2><p>${win?`${col(S.winner)} · ${A.esc((S.seats[S.winner]||{}).name||'')} — `:''}${A.esc(S.reason||'')}</p><div><button class="chb pri" data-a="again">Chơi lại</button><button class="chb" data-a="hide">Xem bàn cờ</button></div></div>`; }
  function promoHTML(S,ME){ const w=ME===0; return `<div class="pp"><b>Phong cấp thành:</b><div>${['Q','R','B','N'].map(k=>`<button data-p="${k}"><img src="assets/${w?'light':'dark'}-${NAME[k]}.webp" alt=""></button>`).join('')}</div></div>`; }

  /* ---------------- thông báo góc phải ---------------- */
  function toast(html,cls,ms){
    const slot=document.getElementById('chnote');
    if(slot&&window.matchMedia&&matchMedia('(min-width:861px)').matches){ slot.className='chnote '+(cls||''); slot.innerHTML=html; slot.style.animation='none'; void slot.offsetWidth; slot.style.animation=''; return; }
    let box=document.getElementById('chtoasts'); if(!box){ box=document.createElement('div'); box.id='chtoasts'; document.body.appendChild(box); }
    const d=document.createElement('div'); d.className='cht '+(cls||''); d.innerHTML=html; box.appendChild(d); while(box.children.length>3) box.firstChild.remove();
    setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),400); },ms||3000); }
  function notify(S,ME,s){ const m=(S.san.length-1)%2, nm=A.esc((S.seats[m]||{}).name||(m?'Đen':'Trắng')), col=m?'Đen':'Trắng';
    if(S.phase==='over'){ return; }
    if(s.includes('+')){ toast(`<b>Chiếu tướng!</b><span>${nm} (${col}) đi <i>${A.esc(s)}</i> — vua ${m?'Trắng':'Đen'} đang bị chiếu</span>`,'chk',4200); return; }
    toast(`<b>${nm}</b><span>${col} vừa đi <i>${A.esc(s)}</i></span>`,m?'b':'w',2600); }
  let lastDraw=-1;
  function notifyDraw(S){ if(S.drawOffer!==lastDraw){ lastDraw=S.drawOffer; if(S.drawOffer>=0&&S.phase==='play') toast(`<b>Đề nghị hòa</b><span>${A.esc((S.seats[S.drawOffer]||{}).name||'')} muốn hòa cờ</span>`,'dr',4000); } }

  function playSounds(S,ME){
    if(prevCount===null||S.san.length<prevCount){ prevCount=S.san.length; return; }
    if(S.san.length>prevCount){ const s=S.san[S.san.length-1]; prevCount=S.san.length; notify(S,ME,s);
      try{ if(S.phase==='over'){ if(S.winner<0) SND.draw(); else if(ME<0||S.winner===ME) SND.win(); else SND.lose(); }
        else if(s.includes('+')) SND.check(); else if(s.startsWith('O-O')) SND.castle(); else if(s.includes('x')) SND.cap(); else SND.move(); }catch(e){} } }

  function render(S,ME,api){
    A=api; lastS=S; ensure(); if(!root||!$('#chb')) return;
    { const ch=document.getElementById('tb-chat'); if(ch) ch.classList.toggle('show',api.mode()!=='local'); }
    if(S.phase==='play') hideOver=false;
    const flip=flipNow(S,ME), key=[S.v,ME,flip,sel,hideOver,promo?1:0,S.drawOffer].join('|');
    if(key===lastKey){ tickView(S,ME,api); return; } lastKey=key;
    if(S.san.length===0&&prevCount!==0){ sel=-1; targets=[]; promo=null; prevCount=0; animFor=0; }
    if(sel>=0&&(S.phase!=='play'||S.turn!==ME)){ sel=-1; targets=[]; }
    playSounds(S,ME); notifyDraw(S);
    const bot=flip?1:0, top=1-bot;
    $('#chbot').innerHTML=cardHTML(S,bot,api); $('#chtop').innerHTML=cardHTML(S,top,api);
    $('#chbot').classList.toggle('on',S.phase==='play'&&S.turn===bot); $('#chtop').classList.toggle('on',S.phase==='play'&&S.turn===top);
    drawLabels(flip); drawPieces(S,flip); drawHL(S,ME,flip); animateLast(S,flip);
    $('#chstat').innerHTML=statusHTML(S,ME,api); const mv=$('#chmoves'); mv.innerHTML=movesHTML(S); mv.scrollTop=mv.scrollHeight;
    $('#chbtns').innerHTML=btnsHTML(S,ME,api);
    const pr=$('#chpromo'); pr.hidden=!promo; if(promo) pr.innerHTML=promoHTML(S,ME);
    const ov=$('#chover'); ov.hidden=!(S.phase==='over'&&!hideOver); if(!ov.hidden) ov.innerHTML=overHTML(S,ME,api);
    bind(S,ME,api); tickView(S,ME,api); }

  function bind(S,ME,api){
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a;
      if(a==='draw') api.act({t:'offerDraw'}); else if(a==='acc') api.act({t:'acceptDraw'}); else if(a==='dec') api.act({t:'declineDraw'});
      else if(a==='res') api.modal('Đầu hàng?','Bạn chắc chắn muốn đầu hàng ván này?',[{t:'Đầu hàng',pri:1,f:()=>api.act({t:'resign'})},{t:'Chơi tiếp'}]);
      else if(a==='flip'){ flipMan=!flipNow(S,ME); refresh(); }
      else if(a==='again') api.rematch(); else if(a==='menu') api.menu(); else if(a==='hide'){ hideOver=true; refresh(); } }); }

  return { render, tickView };
})();
