/* ===================== GIAO DIỆN CỜ VUA ===================== */
const CHUI=(()=>{
  let root=null, sel=-1, lastKey='', flip=null, promo=null, S0=null, ME0=-1, overShown='', dragging=null;
  const NAMEP={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'};
  const VN={K:'Vua',Q:'Hậu',R:'Xe',B:'Tượng',N:'Mã',P:'Tốt'};
  const HGT={K:1.6,Q:1.48,B:1.38,N:1.2,R:1.1,P:.95};
  const img=c=>`assets/${c===c.toUpperCase()?'light':'dark'}-${NAMEP[c.toUpperCase()]}.webp`;
  const FIG={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘'};
  const fmt=ms=>{ if(ms==null) return '∞'; const s=Math.ceil(ms/1000); const m=Math.floor(s/60); return m+':'+String(s%60).padStart(2,'0'); };
  const isFlipped=ME=>flip!=null?flip:ME===1;
  // ô hiển thị (hàng/cột trên màn hình) -> chỉ số ô cờ
  const vToSq=(vr,vc,fl)=>fl?vr*8+(7-vc):(7-vr)*8+vc;
  const sqToV=(sq,fl)=>fl?{r:sq>>3,c:7-(sq&7)}:{r:7-(sq>>3),c:sq&7};
  function clockOf(S,i,t){ if(!S.base) return null; return S.phase==='play'&&S.turn===i?Math.max(0,S.clk[i]-(t-S.turnAt)):S.clk[i]; }
  function captured(b){ const start={P:8,N:2,B:2,R:2,Q:1}, out={w:[],b:[]}; // quân đã bị ăn
    for(const k in start){ const nw=b.split(k).length-1, nb=b.split(k.toLowerCase()).length-1; for(let i=nw;i<start[k];i++) out.w.push(k); for(let i=nb;i<start[k];i++) out.b.push(k.toLowerCase()); }
    const v={P:1,N:3,B:3,R:5,Q:9}; const mw=out.b.reduce((a,c)=>a+v[c.toUpperCase()],0), mb=out.w.reduce((a,c)=>a+v[c],0);
    return {...out, diff:mw-mb}; }
  let topSeat=1;
  function pcard(S,i,ME,api,t,cap){
    const p=S.seats[i], white=i===0, c=clockOf(S,i,t), act=S.phase==='play'&&S.turn===i, low=c!=null&&c<20000;
    const lost=white?cap.w:cap.b, gain=white?cap.b:cap.w, d=white?cap.diff:-cap.diff;
    return `<div class="pc-card ${i===topSeat?'ptop':'pbot'} ${act?'act':''} ${S.phase==='over'&&S.winner===i?'won':''}">
      <div class="who">${api.avatar(p.name,i)}<div class="nm"><b>${api.esc(p.name)}</b>${i===ME?' <small>(bạn)</small>':''}${p.bot?' <small>· máy '+({easy:'dễ',med:'vừa',hard:'khó'}[p.lvl]||'')+'</small>':''}
        <div class="cap">${gain.sort((a,b)=>'pnbrq'.indexOf(a.toLowerCase())-'pnbrq'.indexOf(b.toLowerCase())).map(x=>`<img src="${img(x)}" alt="${VN[x.toUpperCase()]}">`).join('')}${d>0?`<span>+${d}</span>`:''}</div></div>
        <span class="side ${white?'w':'b'}">${white?'Trắng':'Đen'}</span></div>
      <div class="clk ${act?'run':''} ${low?'low':''}" data-clk="${i}">${fmt(c)}</div></div>`; }
  function render(S,ME,api){
    S0=S; ME0=ME; const t=api.now();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="cv"></div>'; root=document.getElementById('cv');
      root.addEventListener('click',onClick); root.addEventListener('pointerdown',onDown); }
    const fl=isFlipped(ME), pos=CHESS.posOf(S), myTurn=S.phase==='play'&&ME===S.turn&&api.mode()!=='watcher';
    const L=myTurn?CHESS.legal(pos):[]; if(!myTurn) sel=-1;
    const targets=sel>=0?L.filter(m=>m.f===sel):[];
    const ckSq=CHESS.inCheck(pos,pos.w)?S.b.indexOf(pos.w?'K':'k'):-1;
    const cap=captured(S.b);
    const top=fl?0:1, bot=1-top; topSeat=top;
    const mvKey=S.round+':'+S.moves.length;
    const anim=mvKey!==lastKey&&S.last?S.last:null;
    let cells='';
    for(let vr=0;vr<8;vr++) for(let vc=0;vc<8;vc++){ const sq=vToSq(vr,vc,fl), pc=S.b[sq];
      const tg=targets.find(m=>m.t===sq), cls=['sq'];
      if(S.last&&(S.last.f===sq||S.last.t===sq)) cls.push('last');
      if(sq===sel) cls.push('sel'); if(sq===ckSq) cls.push('ck'); if(tg) cls.push(tg.c?'tgc':'tg');
      if(pc!=='.'&&myTurn&&((pos.w&&pc===pc.toUpperCase())||(!pos.w&&pc===pc.toLowerCase()))) cls.push('mine');
      let inner='';
      if(pc!=='.'){ let st=`--h:${HGT[pc.toUpperCase()]}`;
        if(anim&&anim.t===sq){ const a=sqToV(anim.f,fl), b=sqToV(anim.t,fl); st+=`;--dx:${(a.c-b.c)*100}%;--dy:${(a.r-b.r)*100}%`; }
        inner=`<span class="pz ${anim&&anim.t===sq?'mv':''}" style="${st}"><img src="${img(pc)}" alt="${VN[pc.toUpperCase()]} ${pc===pc.toUpperCase()?'trắng':'đen'}" draggable="false"></span>`; }
      const coord=(vc===0?`<i class="rk">${(sq>>3)+1}</i>`:'')+(vr===7?`<i class="fl">${'abcdefgh'[sq&7]}</i>`:'');
      cells+=`<button class="${cls.join(' ')}" data-sq="${sq}" aria-label="${CHESS.sqName(sq)}">${coord}${inner}</button>`; }
    let status='';
    if(S.phase==='over') status=S.winner<0?`Hòa: ${S.reason}`:`${api.esc(S.seats[S.winner].name)} thắng (${S.reason})`;
    else if(myTurn) status=ckSq>=0?'Bạn đang bị chiếu! Hãy gỡ chiếu':'Đến lượt bạn';
    else status=`Đến lượt ${api.esc(S.seats[S.turn].name)}${ckSq>=0?' (đang bị chiếu)':''}`;
    const offerToMe=S.phase==='play'&&S.offer>=0&&S.offer===1-ME&&ME>=0;
    const pairs=[]; for(let i=0;i<S.moves.length;i+=2) pairs.push([S.moves[i],S.moves[i+1]]);
    const sanF=s=>s?s.s.replace(/^([KQRBN])/,(m,p)=>FIG[p]):'';
    root.innerHTML=`<div class="cv-wrap">
      <div class="cv-main">
        ${pcard(S,top,ME,api,t,cap)}
        <div class="board ${fl?'fl':''}"><div class="grid">${cells}</div>${promo?promoHTML(S):''}</div>
        ${pcard(S,bot,ME,api,t,cap)}
      </div>
      <div class="cv-side">
        <div class="stat ${S.phase==='over'?'over':myTurn?'me':''}">${status}</div>
        ${offerToMe?`<div class="offer">${api.esc(S.seats[S.offer].name)} đề nghị hòa.<div><button class="tbtn pri" data-a="accept">Đồng ý hòa</button><button class="tbtn" data-a="decline">Đánh tiếp</button></div></div>`:''}
        <div class="mlist">${pairs.length?pairs.map((p,i)=>`<div><span>${i+1}.</span><b>${sanF(p[0])}</b><b>${sanF(p[1])}</b></div>`).join(''):'<p>Chưa có nước đi nào. Trắng đi trước.</p>'}</div>
        <div class="acts">
          ${S.phase==='play'&&ME>=0&&api.mode()!=='watcher'?`<button class="tbtn" data-a="offer" ${S.offer>=0||S.moves.length<2?'disabled':''}>${S.offer===ME?'Đã đề nghị hòa':'Đề nghị hòa'}</button><button class="tbtn" data-a="resign">Xin thua</button>`:''}
          ${S.phase==='over'&&ME>=0?`<button class="tbtn pri" data-a="again">Ván mới (đổi màu)</button>`:''}
          <button class="tbtn" data-a="flip">Xoay bàn cờ</button>
        </div>
        <div class="tc">${S.base?`Thời gian: ${S.base/60000} phút${S.inc?' + '+S.inc/1000+' giây mỗi nước':''}`:'Không giới hạn thời gian'}</div>
      </div></div>`;
    if(anim){ requestAnimationFrame(()=>{ const el=root.querySelector('.pz.mv'); if(el){ el.getBoundingClientRect(); el.classList.add('go'); } }); }
    if(mvKey!==lastKey){ const first=lastKey===''; lastKey=mvKey; sel=-1;
      if(!first&&S.last){ if(S.last.ck) SFX.chime&&SFX.chime(); else if(S.last.cap) SFX.clack&&SFX.clack(2); else SFX.stone?SFX.stone():SFX.pop(); }
      if(S.phase==='over'&&overShown!==mvKey+S.reason){ overShown=mvKey+S.reason; setTimeout(()=>endView(S,ME,api),700); } }
    else if(S.phase==='over'&&overShown!==mvKey+S.reason){ overShown=mvKey+S.reason; setTimeout(()=>endView(S,ME,api),400); }
  }
  function promoHTML(S){ const w=S.turn===0; return `<div class="promo"><div class="pbox"><b>Phong cấp tốt thành</b><div>${'QRBN'.split('').map(q=>`<button data-pr="${q}"><img src="${img(w?q:q.toLowerCase())}" alt="${VN[q]}"><span>${VN[q]}</span></button>`).join('')}</div><button class="tbtn" data-pr="x">Hủy</button></div></div>`; }
  function endView(S,ME,api){
    if(S.phase!=='over') return; const win=S.winner===ME, draw=S.winner<0;
    const title=draw?'Ván cờ hòa':ME<0?`${api.esc(S.seats[S.winner].name)} thắng!`:win?'Bạn thắng!':'Bạn thua';
    if(win){ SFX.reward&&SFX.reward(); FX&&FX.confetti&&FX.confetti(innerWidth/2,innerHeight*.45,120); } else if(!draw) SFX.error&&SFX.error();
    const old=document.getElementById('cv-end'); if(old) old.remove();
    const v=document.createElement('div'); v.id='cv-end';
    v.innerHTML=`<div class="eb"><div class="em">${draw?'🤝':win?'🏆':'♟️'}</div><h3>${title}</h3><p>${api.esc(draw?S.reason:S.reason)} · ${Math.ceil(S.moves.length/2)} nước</p>
      <div class="eb-b">${ME>=0?'<button class="tbtn pri" data-v="again">Chơi ván mới</button>':''}<button class="tbtn" data-v="see">Xem lại bàn cờ</button><button class="tbtn" data-v="menu">Về menu</button></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click',e=>{ const b=e.target.closest('[data-v]'); if(!b){ if(e.target===v) v.remove(); return; } v.remove(); const k=b.dataset.v; if(k==='again') api.rematch(); else if(k==='menu') api.menu(); });
  }
  function tryMove(f,to){ const api=Table.API, S=S0; const pos=CHESS.posOf(S); const L=CHESS.legal(pos).filter(m=>m.f===f&&m.t===to);
    if(!L.length) return false;
    if(L[0].p){ promo={f,to}; render(S,ME0,api); return true; }
    api.act({t:'mv',f,to}); sel=-1; return true; }
  function onClick(e){
    const api=Table.API, S=S0; if(!S) return;
    const pr=e.target.closest('[data-pr]'); if(pr){ const q=pr.dataset.pr, p=promo; promo=null; if(q!=='x'&&p) api.act({t:'mv',f:p.f,to:p.to,p:q}); sel=-1; render(S,ME0,api); return; }
    const a=e.target.closest('[data-a]'); if(a&&!a.disabled){ const k=a.dataset.a; SFX.pop&&SFX.pop();
      if(k==='flip'){ flip=!isFlipped(ME0); render(S,ME0,api); return; }
      if(k==='again'){ api.rematch(); return; }
      if(k==='resign'){ api.modal('Xin thua?','<p>Bạn chắc chắn muốn chịu thua ván này?</p>',[{t:'Xin thua',cls:'pri',f:()=>api.act({t:'resign'})},{t:'Đánh tiếp'}]); return; }
      api.act({t:k}); return; }
    if(dragging&&dragging.moved) return;
    const c=e.target.closest('[data-sq]'); if(!c) return; const sq=+c.dataset.sq;
    if(S.phase!=='play'||ME0!==S.turn||api.mode()==='watcher'){ if(S.phase==='play'&&ME0>=0&&api.mode()!=='watcher') api.toast('Chưa đến lượt bạn'); return; }
    const pc=S.b[sq], mine=pc!=='.'&&((S.turn===0)===(pc===pc.toUpperCase()));
    if(sel>=0&&sel!==sq&&tryMove(sel,sq)) return;
    if(mine){ sel=sel===sq?-1:sq; SFX.tick&&SFX.tick(); }
    else if(sel>=0){ sel=-1; SFX.error&&SFX.error(); }
    render(S,ME0,api); }
  /* kéo thả quân */
  function onDown(e){
    const S=S0, api=Table.API; if(!S||e.button>0) return; const c=e.target.closest('[data-sq]'); if(!c) return; const sq=+c.dataset.sq, pc=S.b[sq];
    if(S.phase!=='play'||ME0!==S.turn||api.mode()==='watcher'||pc==='.'||((S.turn===0)!==(pc===pc.toUpperCase()))) return;
    const im=c.querySelector('.pz'); if(!im) return;
    if(sel!==sq){ sel=sq; render(S,ME0,api); }
    const cell=root.querySelector(`[data-sq="${sq}"]`), pz=cell&&cell.querySelector('.pz'); if(!pz) return;
    dragging={sq,x:e.clientX,y:e.clientY,el:pz,moved:false};
    const mv=ev=>{ const d=dragging; if(!d) return; const dx=ev.clientX-d.x, dy=ev.clientY-d.y; if(!d.moved&&Math.hypot(dx,dy)<6) return; d.moved=true;
      d.el.classList.add('drag'); d.el.style.translate=`${dx}px ${dy}px`; ev.preventDefault(); };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); const d=dragging; if(!d) return;
      if(d.moved){ d.el.style.visibility='hidden'; const tgt=document.elementFromPoint(ev.clientX,ev.clientY); d.el.style.visibility=''; d.el.classList.remove('drag'); d.el.style.translate='';
        const c2=tgt&&tgt.closest&&tgt.closest('[data-sq]'); const to=c2?+c2.dataset.sq:-1;
        if(to>=0&&to!==d.sq&&tryMove(d.sq,to)){} else render(S0,ME0,Table.API);
        setTimeout(()=>{ dragging=null; },0); } else dragging=null; };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); addEventListener('pointercancel',up); }
  function tickView(S,ME,api){ if(!root) return; const t=api.now(); root.querySelectorAll('[data-clk]').forEach(el=>{ const i=+el.dataset.clk, c=clockOf(S,i,t); el.textContent=fmt(c); el.classList.toggle('low',c!=null&&c<20000); }); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
