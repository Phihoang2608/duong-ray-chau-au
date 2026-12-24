/* ===================== GÁNH XIẾC — GIAO DIỆN ===================== */
const GXUI=(()=>{
  const A=GXART, $=s=>document.querySelector(s);
  const snd=n=>{ try{ if(n==='pop') SFX.pop(); }catch(e){} };
  const swoosh=()=>{ try{ if(SFX.cue&&SFX.cue('whoosh')) return; SFX.noise(.26,{vol:.32,freq:900,sweep:5200,q:.7}); }catch(e){} };
  const slap=(v=1)=>{ try{ if(SFX.cue&&SFX.cue('slap',{vol:.9*v})) return; SFX.noise(.07,{vol:.5*v,freq:2000,q:1.1}); SFX.tone(170,.11,{type:'sine',vol:.32*v,slide:80,attack:.002}); SFX.tone(1100,.04,{type:'triangle',vol:.1*v,attack:.001}); }catch(e){} };
  let prevTbl=null;
  const cid=c=>Math.min(c.v[0],c.v[1])+'-'+Math.max(c.v[0],c.v[1]);
  function flyIn(owner,ME){ const cards=[...root.querySelectorAll('.gx-arena .row .gxc')], arena=root.querySelector('#gxarena'); if(!cards.length) return;
    const src=owner===ME?root.querySelector('#gxhand'):root.querySelector('.gx-op[data-seat="'+owner+'"]'); if(!src) return;
    const sr=src.getBoundingClientRect(), sx=sr.left+sr.width/2, sy=owner===ME?sr.top+sr.height*.35:sr.top+sr.height*.5, n=cards.length, D=700, mine=owner===ME;
    swoosh();
    cards.forEach((el,i)=>{ const r=el.getBoundingClientRect(), dx=sx-(r.left+r.width/2)+(i-(n-1)/2)*14, dy=sy-(r.top+r.height/2), rot=(mine?-1:1)*(16+i*5), delay=i*80;
      el.style.zIndex=20+i;
      el.animate([
        {transform:`translate(${dx}px,${dy}px) scale(.2) rotate(${rot}deg)`,opacity:.2,offset:0,easing:'cubic-bezier(.25,.6,.45,1)'},
        {opacity:1,offset:.2},
        {transform:'translate(0,0) scale(1.28) rotate(-4deg)',offset:.74,easing:'ease-out'},
        {transform:'translate(0,0) scale(.96) rotate(1deg)',offset:.88},
        {transform:'translate(0,0) scale(1) rotate(0deg)',offset:1}],{duration:D,delay,easing:'linear',fill:'backwards'});
      setTimeout(()=>slap(i===n-1?1:.7),delay+D*.74); });
    if(arena) arena.animate([{transform:'scale(1)'},{transform:'scale(1.012)'},{transform:'scale(1)'}],{duration:200,delay:D*.74+(n-1)*80}); }
  let root=null, curApi=null, lastKey='', lastStamp='', selA=-1, selB=-1, anchor=-1, endSel='', flipSel=false, sasOn=false, pre=false, seenRound=0, dragT=0;
  const KN=k=>!k?'':(k.len===1?'1 lá':(k.type?'Bộ '+k.len:'Sảnh '+k.len));
  const range=()=>selA<0?null:[Math.min(selA,selB),Math.max(selA,selB)];
  function reset(){ anchor=-1; selA=selB=-1; endSel=''; flipSel=false; sasOn=false; pre=false; }
  function why(sub,cur){ const k=GX.kindOf(sub); if(!k) return 'Chỉ đánh được các lá liền nhau: bộ cùng số hoặc sảnh số liền nhau';
    if(!cur||GX.beats(k,cur)) return ''; if(k.len<cur.len) return 'Cần nhiều hơn '+(cur.len-1)+' lá để hơn bộ trên bàn';
    if(k.len===cur.len&&k.type<cur.type) return 'Sảnh không hơn được bộ cùng số lá'; return 'Cần số lớn hơn bộ trên bàn'; }
  const availH=()=>{ const tb=document.querySelector('.tb-top'); const hh=tb?Math.round(tb.getBoundingClientRect().height):50; if(root) root.parentNode&&document.documentElement.style.setProperty('--hh',hh+'px'); return Math.max(380,(window.innerHeight||700)-hh); };
  function geo(n){ const W=Math.max(240,(root?root.clientWidth:innerWidth)-28), cw=Math.round(Math.max(52,Math.min(W>=860?112:(W>=480?100:84),W/(1+Math.max(0,n-1)*.42),(.24*availH()-28)/1.4))); const step=n>1?Math.min(cw*.82,(W-cw)/(n-1)):0, tot=cw+Math.max(0,n-1)*step, l0=(W-tot)/2;
    return {W,cw,step,l0,left:i=>l0+i*step,bx:p=>p>=n?l0+(n-1)*step+cw:l0+p*step}; }
  function nearestGap(n,x){ const g=geo(n); let b=0,bd=1e9; for(let p=0;p<=n;p++){ const d=Math.abs(g.bx(p)-x); if(d<bd){ bd=d; b=p; } } return b; }

  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="gx" id="gx"></div>'; root=$('#gx'); root.addEventListener('click',onClick); }
    window.__GS=S; curApi=api; const esc=api.esc, my=S.phase==='play'&&S.turn===ME, H=ME>=0?S.hands[ME]:null, T=S.table.cards;
    const key=S.turns+':'+S.step+':'+S.turn+':'+S.round; if(key!==lastKey){ lastKey=key; reset(); }
    const curK=T.length?GX.kindOf(T):null, canScout=my&&S.step==='act'&&T.length&&S.table.owner!==ME;
    const stamp=S.round+':'+S.turns+':'+S.table.owner+':'+T.length, anim=stamp!==lastStamp; lastStamp=stamp;
    const tNow=new Set(T.map(cid)), isPlay=prevTbl!==null&&T.length>0&&T.some(c=>!prevTbl.has(cid(c))), playOwner=S.table.owner; prevTbl=tNow;
    let hint='';
    if(S.phase==='over') hint='';
    else if(!my) hint='Chờ <b>'+esc(S.seats[S.turn].name)+'</b>…';
    else if(S.step==='flip') hint=pre?'Đã lật cả tay. Bấm Xong để chốt':'Xem tay bài. Muốn đổi đầu số thì bấm Lật thử';
    else if(S.step==='sas') hint='Giờ đánh 1 bộ để kết thúc lượt';
    else if(endSel) hint='Chạm dấu + trong tay để thêm lá (có thể lật số)';
    else if(canScout) hint='Chọn lá để <b>đánh</b>, hoặc kéo lá ở đầu bộ trên bàn vào tay để <b>nhặt</b>';
    else hint='Chạm lá (chạm tiếp lá khác để chọn cả dãy), rồi bấm Đánh';
    const note=`<div class="gx-note">${esc(S.log[0]||'')}</div>`; let h='';
    // đối thủ
    const nS=S.seats.length, me0=Math.max(0,ME);
    let ops=S.seats.map((p,i)=>{ if(i===ME) return ''; const P=Oval.pos(nS,(i-me0+nS)%nS), turn=S.turn===i&&S.phase==='play';
      return `<div data-seat="${i}" class="gx-op ov-seat ${P.y<50?'top':'bot'} ${P.y>=45?'sd':''} ${turn?'turn':''}" style="left:${P.x}%;top:${P.y}%">${Oval.plate({av:api.avatar(p.name,i), name:p.name, bot:p.bot, l2:S.scores[i]+' điểm', l3:'vé '+S.tok[i]+' · ăn '+S.pts[i], turn})}<div class="fan">${[...Array(Math.min(S.hands[i].length,12))].map((_,k)=>A.back('',`left:${k*9}px`)).join('')}<i>${S.hands[i].length}</i></div></div>`; }).join('');
    if(ME>=0){ const P=Oval.pos(nS,0), turn=S.turn===ME&&S.phase==='play'; ops+=`<div class="gx-op ov-seat bot me" style="left:${P.x}%;top:${P.y}%">${Oval.plate({av:api.avatar(S.seats[ME].name,ME), name:S.seats[ME].name, me:true, l2:S.scores[ME]+' điểm', l3:'vé '+S.tok[ME]+' · ăn '+S.pts[ME], turn})}</div>`; }
    h+='<div class="ov-tbl gx-ov">'+ops+'<div class="ov-mid gx-mid">';
    // sàn diễn
    const W=Math.max(220,((root.clientWidth||innerWidth)-28)*(innerWidth>760?.56:.84)), tw=Math.min(W>=700?118:80,Math.max(46,Math.floor((.7*availH()-250-100)/1.4)),Math.floor((W-24)/(Math.max(T.length,3)*.8+.2)));
    h+=`<div class="gx-arena" id="gxarena"><div class="hd"><span>Vòng ${Math.min(S.round,S.rounds)}/${S.rounds}</span>${T.length?`<span class="tag">${KN(curK)}</span>`:''}</div>`;
    h+=note;
    if(T.length){ h+=`<div class="row" style="--tw:${tw}px">`+T.map((c,i)=>{ const isEnd=canScout&&(i===0||i===T.length-1), side=T.length===1?'L':(i===0?'L':'R'), on=endSel&&((endSel==='L'&&i===0)||(endSel==='R'&&i===T.length-1));
        return A.card(c,{u:on&&flipSel?1-c.u:c.u,cls:(isEnd?'end ':'')+(on?'on':''),attr:isEnd?`data-end="${side}"`:''}); }).join('')+`</div><div class="own">của <b>${esc(S.seats[S.table.owner].name)}</b></div>`; }
    else h+='<div class="empty">Chưa có bộ nào trên bàn<br><small>Bạn đánh bộ nào cũng được</small></div>';
    h+='</div></div></div>';
    // điều khiển
    if(my&&S.phase==='play'){ h+='<div class="gx-ctl">';
      if(S.step==='flip') h+=`<button class="tb" data-pre="1">${pre?'Lật lại':'Lật thử'}</button><button class="tb pri" data-done="1">Xong</button>`;
      else { if(endSel) h+=`<button class="tb" data-cancel="1">Thôi</button><button class="tb gold" data-fl="1">Lật lá này</button>`;
        else h+=`<button class="tb pri" data-show="1">Đánh</button>`;
        if(canScout&&!S.sas[ME]) h+=`<button class="tb ${sasOn?'on':''}" data-sas="1">${sasOn?'Nhặt &amp; Đánh: BẬT':'Nhặt &amp; Đánh'}</button>`; }
      h+='</div>'; }
    h+=`<div class="gx-hint">${hint}</div>`;
    // tay bài
    if(H){ const g=geo(H.length), rg=range(), ins=my&&endSel, ch=Math.round(g.cw*1.4);
      h+=`<div class="gx-hand ${ins?'ins':''}" id="gxhand" style="width:${g.W}px;height:${ch+30}px">`;
      if(ins) for(let p=0;p<=H.length;p++) h+=`<div class="plus" data-gap="${p}" style="left:${Math.max(0,Math.min(g.W-28,g.bx(p)-14))}px"><i>+</i></div>`;
      H.forEach((c,i)=>{ const u=S.step==='flip'&&pre?1-c.u:c.u;
        h+=A.card(c,{u,cls:(rg&&i>=rg[0]&&i<=rg[1]?'sel':''),attr:`data-h="${i}"`,style:`left:${g.left(i)}px;width:${g.cw}px;z-index:${i+1}`}); });
      h+='</div>'; }
    // kết quả
    if(S.rs&&S.rs.round>seenRound&&(S.phase==='over'||S.round>S.rs.round)){
      const rows=S.seats.map((p,i)=>({p,i,r:S.rs.rows[i]})), over=S.phase==='over';
      h+=`<div class="gx-res"><div class="rp"><h3>${over?esc(S.seats[S.winner].name)+' thắng!':'Hết vòng '+S.rs.round}</h3><div style="font-size:13px;color:#7a5a2a">${esc(S.rs.why)}</div>`
        +rows.map(x=>`<div class="rr ${over&&x.i===S.winner?'w':''}"><b>${esc(x.p.name)}</b><span>${S.scores[x.i]}</span><small>Vòng này ${x.r.total>=0?'+':''}${x.r.total} (ăn ${x.r.cap} · vé ${x.r.tok} · còn ${x.r.hand} lá)</small></div>`).join('')
        +(over?(api.mode()!=='client'?'<button class="tb pri" data-again="1">Chơi ván mới</button>':'<p style="color:#7a5a2a">Chờ chủ phòng bắt đầu ván mới</p>'):'<button class="tb pri" data-ok="1">Tiếp tục</button>')+'</div></div>'; }
    Oval.use('xiec',{keepBg:true});
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Điểm', rowsTitle:'Vòng '+Math.min(S.round,S.rounds)+'/'+S.rounds, rows:S.seats.map((p,i)=>[esc(p.name)+(i===ME?' (bạn)':''), S.scores[i], i===ME]).sort((x,y)=>y[1]-x[1]), log:S.log});
    fitArena();
    if(isPlay) flyIn(playOwner,ME);
  }
  function fitArena(){ const a=root&&root.querySelector('#gxarena'), row=a&&a.querySelector('.row'); if(!a||!row) return; let tw=parseFloat(row.style.getPropertyValue('--tw'))||64, k=0;
    const over=()=>{ const own=a.querySelector('.own'), ab=a.getBoundingClientRect().bottom-8, bot=(own||row).getBoundingClientRect().bottom; return bot>ab; };
    while(over()&&tw>40&&k++<20){ tw-=4; row.style.setProperty('--tw',tw+'px'); } }
  function tryShow(S,ME,api,r){ if(!r) { api.toast('Chạm chọn lá muốn đánh trước'); return; } const sub=S.hands[ME].slice(r[0],r[1]+1), m=why(sub,S.table.cards.length?GX.kindOf(S.table.cards):null);
    if(m){ api.toast(m); return; } snd('pop'); api.act({t:'show',from:r[0],to:r[1]}); }
  function onClick(e){ const api=curApi, S=window.__GS; if(!S) return; const ME=api.me(), my=S.phase==='play'&&S.turn===ME;
    if(Date.now()-dragT<350) return;
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-ok]')){ seenRound=S.rs.round; render(S,ME,api); return; }
    if(!my) return; let el;
    if(e.target.closest('[data-pre]')){ pre=!pre; root.querySelectorAll('.gx-hand .gxc').forEach(c=>c.classList.toggle('fl')); e.target.closest('[data-pre]').textContent=pre?'Lật lại':'Lật thử'; const hi=root.querySelector('.gx-hint'); if(hi) hi.textContent=pre?'Đã lật cả tay. Bấm Xong để chốt':'Xem tay bài. Muốn đổi đầu số thì bấm Lật thử'; snd('pop'); return; }
    if(e.target.closest('[data-done]')){ api.act({t:pre?'flip':'keep'}); return; }
    if(e.target.closest('[data-cancel]')){ endSel=''; flipSel=false; render(S,ME,api); return; }
    if(e.target.closest('[data-fl]')){ flipSel=!flipSel; const c=root.querySelector('.gx-arena .gxc.on'); if(c) c.classList.toggle('fl'); snd('pop'); return; }
    if(e.target.closest('[data-sas]')){ sasOn=!sasOn; render(S,ME,api); return; }
    if(e.target.closest('[data-show]')){ tryShow(S,ME,api,range()); return; }
    if((el=e.target.closest('[data-end]'))&&S.step==='act'){ endSel=el.dataset.end; flipSel=false; snd('pop'); render(S,ME,api); return; }
    if((el=e.target.closest('[data-gap]'))&&endSel){ snd('pop'); api.act({t:'scout',end:endSel,pos:+el.dataset.gap,flip:flipSel,sas:sasOn}); return; }
    if((el=e.target.closest('[data-h]'))&&S.step!=='flip'&&!endSel){ const i=+el.dataset.h;
      if(selA<0){ selA=selB=i; anchor=i; } else if(anchor>=0&&selA===selB&&i!==anchor){ selA=Math.min(anchor,i); selB=Math.max(anchor,i); anchor=-1; }
      else if(selA===i&&selB===i){ selA=selB=-1; anchor=-1; }
      else if(i===Math.min(selA,selB)-1){ selA=i; selB=Math.max(selA,selB); anchor=-1; }            // nối dài sang trái
      else if(i===Math.max(selA,selB)+1){ selB=i; selA=Math.min(selA,selB); anchor=-1; }            // nối dài sang phải
      else if(Math.min(selA,selB)!==Math.max(selA,selB)&&i===Math.min(selA,selB)){ selA=Math.min(selA,selB)+1; selB=Math.max(selA,selB); anchor=-1; } // bớt đầu trái
      else if(Math.min(selA,selB)!==Math.max(selA,selB)&&i===Math.max(selA,selB)){ selB=Math.max(selA,selB)-1; selA=Math.min(selA,selB); anchor=-1; } // bớt đầu phải
      else { selA=selB=i; anchor=i; }
      snd('pop'); render(S,ME,api); } }

  /* ---------- kéo thả: kéo bộ bài lên sàn để đánh; kéo lá đầu bộ vào tay để nhặt ---------- */
  (function drag(){ let st=null, ghost=null, line=null;
    const cleanup=()=>{ if(ghost) ghost.remove(); if(line) line.remove(); ghost=line=null; const a=document.getElementById('gxarena'); a&&a.classList.remove('hot'); const h=document.getElementById('gxhand'); h&&h.classList.remove('hot'); };
    document.addEventListener('pointerdown',e=>{ const S=window.__GS, api=curApi; if(!S||!api||S.phase!=='play'||S.turn!==api.me()||S.step==='flip'||!root||!root.contains(e.target)) return;
      const h=e.target.closest('[data-h]'), en=e.target.closest('[data-end]');
      if(h&&!endSel) st={k:'show',i:+h.dataset.h,x:e.clientX,y:e.clientY,on:false}; else if(en&&S.step==='act') st={k:'scout',side:en.dataset.end,el:en,x:e.clientX,y:e.clientY,on:false}; });
    document.addEventListener('pointermove',e=>{ if(!st) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; const S=window.__GS, api=curApi;
      if(!st.on){ const ok=st.k==='show'?(dy<-18&&Math.abs(dy)>Math.abs(dx)*1.1):Math.hypot(dx,dy)>12; if(!ok) return; st.on=true;
        if(st.k==='show'){ let r=range(); if(!(r&&st.i>=r[0]&&st.i<=r[1])){ selA=selB=st.i; anchor=st.i; r=[st.i,st.i]; render(S,api.me(),api); }
          st.r=r; const cs=[...root.querySelectorAll('.gx-hand [data-h]')].filter(c=>+c.dataset.h>=r[0]&&+c.dataset.h<=r[1]); ghost=document.createElement('div'); ghost.className='gx-ghost'; const w=cs[0].getBoundingClientRect().width; ghost.style.setProperty('--gw',w+'px');
          ghost.innerHTML=cs.map((c,k)=>`<div class="gxc ${c.classList.contains('fl')?'fl':''}" style="left:${k*w*.55}px;width:${w}px">${c.innerHTML}</div>`).join(''); ghost.style.width=(w+(cs.length-1)*w*.55)+'px'; ghost.style.height=(w*1.4)+'px'; }
        else { const r0=st.el.getBoundingClientRect(); ghost=document.createElement('div'); ghost.className='gx-ghost'; ghost.style.width=r0.width+'px'; ghost.style.height=r0.height+'px'; ghost.innerHTML=`<div class="gxc ${st.el.classList.contains('fl')?'fl':''}" style="left:0;width:${r0.width}px">${st.el.innerHTML}</div>`;
          const hd=document.getElementById('gxhand'); if(hd){ line=document.createElement('div'); line.className='gx-line'; hd.appendChild(line); } }
        document.body.appendChild(ghost); }
      e.preventDefault&&e.cancelable&&e.preventDefault(); const gw=ghost.offsetWidth, gh=ghost.offsetHeight; ghost.style.left=(e.clientX-gw/2)+'px'; ghost.style.top=(e.clientY-gh/2)+'px';
      if(st.k==='show'){ const a=document.getElementById('gxarena'), rc=a&&a.getBoundingClientRect(); a&&a.classList.toggle('hot',!!rc&&e.clientY<rc.bottom+10&&e.clientY>rc.top-10); }
      else { const hd=document.getElementById('gxhand'); if(hd&&line){ const rc=hd.getBoundingClientRect(), inn=e.clientY>rc.top-50; hd.classList.toggle('hot',inn); line.style.display=inn?'block':'none'; if(inn){ const p=nearestGap(S.hands[api.me()].length,e.clientX-rc.left); st.p=p; line.style.left=(geo(S.hands[api.me()].length).bx(p)-2)+'px'; } } } },{passive:false});
    const end=e=>{ if(!st) return; const s=st; st=null; if(!s.on) return; dragT=Date.now(); const S=window.__GS, api=curApi, ME=api.me();
      if(s.k==='show'){ const a=document.getElementById('gxarena'), rc=a&&a.getBoundingClientRect(), over=!!rc&&e.clientY<rc.bottom+10&&e.clientY>rc.top-10; cleanup(); if(over) tryShow(S,ME,api,s.r); else api.toast('Kéo bộ bài lên sàn diễn để đánh'); }
      else { const hd=document.getElementById('gxhand'), rc=hd&&hd.getBoundingClientRect(), over=!!rc&&e.clientY>rc.top-50; const p=s.p; cleanup();
        if(over&&p!=null){ snd('pop'); api.act({t:'scout',end:s.side,pos:p,flip:false,sas:sasOn}); } else api.toast('Kéo lá vào tay bài của bạn để nhặt'); } };
    document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end); })();
  return {render,tickView(){}};
})();

/* ========== TIẾNG +ĐIỂM KHI LÊN ĐIỂM (score-up dùng chung) ========== */
(function(){
  if(typeof GXUI==='undefined'||!GXUI.render) return;
  var last=null;
  function getScore(S,ME){ if(ME==null||ME<0||!S||!S.P||!S.P[ME]) return null; try{ var v=S.P[ME].pts; return (typeof v==='number'&&isFinite(v))?v:null; }catch(e){ return null; } }
  function watch(S,ME){ var v=getScore(S,ME); if(v==null) return;
    if(last==null){ last=v; return; }
    if(v>last){ try{ if(typeof SFX!=='undefined'&&SFX.score&&SFX.ok&&SFX.ok()) SFX.score({vol:.8}); }catch(e){} }
    last=v; }
  var r=GXUI.render; GXUI.render=function(S,ME,api){ try{watch(S,ME);}catch(e){} return r.apply(this,arguments); };
})();
