/* ===================== GÁNH XIẾC — GIAO DIỆN ===================== */
const GXUI=(()=>{
  const A=GXART, $=s=>document.querySelector(s);
  let root=null, curApi=null, lastKey='', anchor=-1, selA=-1, selB=-1, mode='', endSel='', flipSel=false, sasOn=false, seenRound=0;
  const KN=k=>!k?'':(k.len===1?'1 lá':(k.type?'Bộ '+k.len:'Sảnh '+k.len));
  function range(){ return selA<0?null:[Math.min(selA,selB),Math.max(selA,selB)]; }
  function reset(){ anchor=-1; selA=selB=-1; mode=''; endSel=''; flipSel=false; sasOn=false; }
  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="gx" id="gx"></div>'; root=$('#gx'); root.addEventListener('click',onClick); }
    window.__GS=S; curApi=api; const esc=api.esc, my=S.phase==='play'&&S.turn===ME, H=ME>=0?S.hands[ME]:null;
    const key=S.turns+':'+S.step+':'+S.turn+':'+S.round; if(key!==lastKey){ lastKey=key; reset(); }
    const T=S.table.cards, curK=T.length?GX.kindOf(T):null;
    let hint='';
    if(S.phase==='over') hint='Hết trò';
    else if(!my) hint='Chờ <b>'+esc(S.seats[S.turn].name)+'</b>…';
    else if(S.step==='flip') hint='Giữ hay lật cả tay bài?';
    else if(mode==='scout') hint=endSel?'Chạm vào chỗ sáng trong tay để thêm lá':'Chạm 1 lá ở đầu bộ trên bàn';
    else if(S.step==='sas') hint='Giờ đánh 1 bộ để kết thúc';
    else hint=T.length?'Chọn bộ bài để đánh, hoặc nhặt 1 lá':'Bàn trống: chọn bộ bài để đánh';
    let h=`<div class="gx-note">${esc(S.log[0]||'')}</div>`;
    // đối thủ
    h+='<section class="gx-ops">'+S.seats.map((p,i)=>i===ME?'':`<div class="gx-op ${S.turn===i&&S.phase==='play'?'turn':''}"><b>${esc(p.name)}</b><span class="sc">${S.scores[i]}</span><small>${S.hands[i].length} lá · vé ${S.tok[i]} · ăn ${S.pts[i]}</small></div>`).join('')+'</section>';
    // bàn
    h+=`<section class="gx-tb"><div class="who">Vòng ${Math.min(S.round,S.rounds)}/${S.rounds}${T.length?' · của <b>'+esc(S.seats[S.table.owner].name)+'</b> · '+KN(curK):''}</div>`;
    if(T.length){ const tw=Math.max(34,Math.min(66,Math.floor((Math.min(innerWidth,520)-40)/Math.max(T.length,4)*1.15)));
      h+=`<div class="row" style="--tw:${tw}px">`+T.map((c,i)=>{ const isEnd=mode==='scout'&&(i===0||i===T.length-1), side=i===0?'L':'R', on=endSel&&((endSel==='L'&&i===0)||(endSel==='R'&&i===T.length-1))&&!(T.length===1&&false);
        const cc=on&&flipSel?{v:c.v,u:1-c.u}:c; return A.card(cc,{cls:(isEnd?'end ':'')+(on?'on':''),attr:isEnd?`data-end="${T.length===1?'L':side}"`:''}); }).join('')+'</div>';
    } else h+='<div class="empty">Bàn trống</div>';
    h+='</section>';
    // điều khiển
    if(my&&S.phase==='play'){
      h+='<div class="gx-ctl">';
      if(S.step==='flip') h+=`<button class="tb" data-keep="1">Giữ</button><button class="tb pri" data-flip="1">Lật cả tay</button>`;
      else if(mode==='scout'){ h+=`<button class="tb" data-cancel="1">Thôi</button>`;
        if(endSel) h+=`<button class="tb gold" data-fl="1">Lật lá này</button>`;
        if(!S.sas[ME]) h+=`<button class="tb ${sasOn?'on':''}" data-sas="1">Nhặt &amp; Đánh</button>`; }
      else { const r=range(); let ok=false; if(r){ const sub=H.slice(r[0],r[1]+1), k=GX.kindOf(sub); ok=!!k&&GX.beats(k,curK); }
        h+=`<button class="tb pri" data-show="1" ${ok?'':'disabled'}>Đánh</button>`;
        if(S.step==='act'&&T.length&&S.table.owner!==ME) h+=`<button class="tb gold" data-scout="1">Nhặt lá</button>`; }
      h+='</div>'; }
    h+=`<div class="gx-hint">${hint}</div>`;
    // tay bài
    if(H){ const ins=my&&mode==='scout'&&endSel, rg=range(); let hh='';
      if(ins) hh+=`<div class="gap" data-gap="0"></div>`;
      H.forEach((c,i)=>{ hh+=A.card(c,{cls:(rg&&i>=rg[0]&&i<=rg[1]&&mode!=='scout'?'sel':''),attr:`data-h="${i}"`}); if(ins) hh+=`<div class="gap" data-gap="${i+1}"></div>`; });
      h+=`<section><div class="gx-hand ${ins?'ins':''}">${hh||'<span style="color:#9a7a3a">Hết bài</span>'}</div></section>`; }
    // kết quả
    if(S.rs&&S.rs.round>seenRound&&(S.phase==='over'||S.round>S.rs.round)){
      const rows=S.seats.map((p,i)=>({p,i,r:S.rs.rows[i]})), over=S.phase==='over';
      h+=`<div class="gx-res"><div class="rp"><h3>${over?esc(S.seats[S.winner].name)+' thắng!':'Hết vòng '+S.rs.round}</h3><div style="font-size:13px;color:#7a5a2a">${esc(S.rs.why)}</div>`
        +rows.map(x=>`<div class="rr ${over&&x.i===S.winner?'w':''}"><b>${esc(x.p.name)}</b><span>${S.scores[x.i]}</span><small>Vòng này ${x.r.total>=0?'+':''}${x.r.total} (ăn ${x.r.cap} · vé ${x.r.tok} · còn ${x.r.hand} lá)</small></div>`).join('')
        +(over?(api.mode()!=='client'?'<button class="tb pri" data-again="1">Chơi ván mới</button>':'<p style="color:#7a5a2a">Chờ chủ phòng bắt đầu ván mới</p>'):'<button class="tb pri" data-ok="1">Tiếp tục</button>')+'</div></div>'; }
    root.innerHTML=h;
    const hd=root.querySelector('.gx-hand'); if(hd&&mode!=='scout'&&window.__gxScroll!=null) hd.scrollLeft=window.__gxScroll;
  }
  function onClick(e){ const api=curApi, S=window.__GS; if(!S) return; const ME=api.me(), my=S.phase==='play'&&S.turn===ME;
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-ok]')){ seenRound=S.rs.round; render(S,ME,api); return; }
    const hd=root.querySelector('.gx-hand'); if(hd) window.__gxScroll=hd.scrollLeft;
    if(!my) return; const H=S.hands[ME]; let el;
    if(e.target.closest('[data-keep]')){ api.act({t:'keep'}); return; }
    if(e.target.closest('[data-flip]')){ api.act({t:'flip'}); return; }
    if(e.target.closest('[data-scout]')){ mode='scout'; selA=selB=-1; endSel=''; render(S,ME,api); return; }
    if(e.target.closest('[data-cancel]')){ reset(); render(S,ME,api); return; }
    if(e.target.closest('[data-fl]')){ flipSel=!flipSel; render(S,ME,api); return; }
    if(e.target.closest('[data-sas]')){ sasOn=!sasOn; render(S,ME,api); return; }
    if(e.target.closest('[data-show]')){ const r=range(); if(r) api.act({t:'show',from:r[0],to:r[1]}); return; }
    if((el=e.target.closest('[data-end]'))&&mode==='scout'){ endSel=el.dataset.end; flipSel=false; render(S,ME,api); return; }
    if((el=e.target.closest('[data-gap]'))&&mode==='scout'&&endSel){ api.act({t:'scout',end:endSel,pos:+el.dataset.gap,flip:flipSel,sas:sasOn}); if(sasOn) api.toast('Nhặt xong, giờ đánh 1 bộ'); return; }
    if((el=e.target.closest('[data-h]'))&&mode!=='scout'&&S.step!=='flip'){ const i=+el.dataset.h;
      if(selA<0||(selA===selB&&anchor<0)){ selA=selB=i; anchor=i; }
      else if(anchor>=0&&selA===selB&&i!==anchor){ selA=Math.min(anchor,i); selB=Math.max(anchor,i); anchor=-1; }
      else if(selA===i&&selB===i){ selA=selB=-1; anchor=-1; }
      else { selA=selB=i; anchor=i; }
      render(S,ME,api); return; } }
  return {render,tickView(){}};
})();
