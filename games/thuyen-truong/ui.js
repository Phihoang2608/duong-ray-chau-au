/* ===================== HẢI TẶC SĂN VÀNG — GIAO DIỆN ===================== */
const TTUI=(()=>{
  const G=TT, $=s=>document.querySelector(s), AS='assets/';
  const FC={map:['#e8a33d','●'],nav:['#2f7fd1','▲'],cook:['#e2574c','■'],gun:['#5b6475','★'],mon:['#8e5bd0','◆'],par:['#2fa66a','✚'],swab:['#2bb5b0','♥'],carp:['#a8693a','⬢'],look:['#e5679d','☾']};
  const CO=`<img class="ci" src="${AS}coin.svg" alt="xu">`, TR=`<img class="ci tr" src="${AS}treasure.png?v=7" alt="bản đồ">`;
  // ===== Ký hiệu kiểu bản gốc: ô VÀNG = hiệu ứng ngay, ô XANH XÁM = hiệu ứng cuối ván =====
  const sv=(w,b)=>`<svg class="pi" viewBox="0 0 ${w} 20" style="width:${w/20}em" aria-hidden="true">${b}</svg>`;
  const coinS=(n,x=10)=>`<circle cx="${x}" cy="10" r="9" fill="#f7c531" stroke="#b8860b" stroke-width="1.6"/><text x="${x}" y="${String(n).length>1?14:14.6}" text-anchor="middle" font-size="${String(n).length>1?9.5:12.5}" font-weight="800" font-family="Arial" fill="#6b4300">${n}</text>`;
  const bombS=(x=0,sc=1,y=0)=>`<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="9" cy="12" r="7" fill="#2b2b33"/><path d="M12 6 q3-4 6-2" stroke="#8a6a3a" stroke-width="1.6" fill="none"/><circle cx="18" cy="4" r="1.8" fill="#ff8a1f"/><circle cx="6.5" cy="9.5" r="1.6" fill="#fff" opacity=".5"/></g>`;
  const skullS=(x=0)=>`<g transform="translate(${x} 0)"><circle cx="10" cy="9" r="7.5" fill="#f1f1f1" stroke="#444" stroke-width="1"/><rect x="6" y="14" width="8" height="5" rx="1.2" fill="#f1f1f1" stroke="#444" stroke-width="1"/><circle cx="7.4" cy="9" r="2.2" fill="#222"/><circle cx="12.6" cy="9" r="2.2" fill="#222"/></g>`;
  const arrS=(cx,c)=>`<g fill="${c}"><path d="M${cx} .5L${cx-2.6} 4h5.2z"/><path d="M${cx} 19.5L${cx-2.6} 16h5.2z"/><path d="M${cx-11.5} 10l3.5-2.6v5.2z"/><path d="M${cx+11.5} 10l-3.5-2.6v5.2z"/></g>`;
  const IM={ // ô vàng
    map:`${TR}`,
    nav:sv(32,coinS(2)+`<path d="M22 6l7 8M29 6l-7 8" stroke="#6b4300" stroke-width="2.2" stroke-linecap="round"/>`)+TR,
    cook:sv(46,`<path d="M1 10l7-6v12z" fill="#7a5a1a"/>${coinS(1,23)}<path d="M45 10l-7-6v12z" fill="#7a5a1a"/>`),
    gun:sv(20,coinS(5)),
    mon:sv(46.5,coinS(1)+arrS(35,'#6b4300')+`<rect x="29.5" y="4.5" width="11" height="11" rx="2.5" fill="#fff" stroke="#6b4300" stroke-width="1.4"/><circle cx="35" cy="10" r="3" fill="none" stroke="#6b4300" stroke-width="1.3" stroke-dasharray="14.5 4.3" transform="rotate(-50 35 10)"/><path d="M35.2 5.8l2.7 1.3-2.3 2z" fill="#6b4300"/>`),
    par:sv(20,`<rect x="4" y="2" width="12" height="16" rx="2.5" fill="#fff" stroke="#6b4300" stroke-width="1.6"/><path d="M10 6.5v7M6.5 10h7" stroke="#2fa66a" stroke-width="2.4" stroke-linecap="round"/>`)};
  const EN={ // ô xanh xám (cuối ván)
    gun:sv(54,bombS(0,.7,1.9)+bombS(9,.7,1.9)+bombS(18,.7,1.9)+`<g transform="translate(32 0)">${skullS(0)}</g>`),
    par:sv(20,coinS('−1')),
    carp:sv(24,arrS(12,'#3b4a63')+bombS(5.5,.72,1.4)+`<path d="M7.4 5.2l9.2 9.6" stroke="#e03131" stroke-width="2" stroke-linecap="round"/>`)+sv(20,coinS(3)),
    look:sv(20,`<path d="M4 1.5l8 7M12 1.5l-8 7" stroke="#e03131" stroke-width="2.4" stroke-linecap="round"/><path d="M8 19V10M3.5 13.5L8 9l4.5 4.5" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)+sv(20,coinS(4)),
    swab:`<span class="sg"><u>▲</u><u>1</u><u>2</u><u>3</u><u>4</u><u>5</u>${CO}<b>1</b><b>4</b><b>9</b><b>16</b><b>25</b></span>`};
  const AB=Object.fromEntries(Object.keys(FC).map(k=>[k,[IM[k]||'',EN[k]||'']]));
  const tg=(k,h)=>h?`<span class="tg ${k}">${h}</span>`:'';
  const img=(id,cls)=>{ const f=FC[id]||['#888','']; const a=AB[id]; return `<span class="fc ${cls||''}" style="--bg:${f[0]}"><img src="${AS}c_${id}.webp?v=6" alt="${G.NAME[id]}" draggable="false">${cls==='g'||!a?'':`<span class="ab">${tg('im',a[0])}${tg('en',a[1])}</span>`}</span>`; };
  let root=null, api=null, S0=null;
  let lastEv=-1, userView=-1, viewKey='', selCol=-1, infoSel=null, lastKey='', fxQ=[];
  const sfx={ coin(){ if(SFX.cue&&SFX.cue('coin'))return; try{ SFX.tone(1320,.09,{type:'triangle',vol:.2}); SFX.tone(1760,.12,{type:'triangle',vol:.18,at:.07}); }catch(e){} },
    place(){ if(SFX.cue&&SFX.cue('place'))return; try{ SFX.noise(.07,{vol:.4,freq:1800,q:1}); SFX.tone(190,.1,{type:'sine',vol:.3,slide:90}); }catch(e){} },
    flip(){ try{ SFX.flip(); }catch(e){} }, draw(){ try{ SFX.draw(); }catch(e){} },
    map(){ if(SFX.cue&&SFX.cue('ding'))return; try{ SFX.tone(520,.12,{type:'sine',vol:.25}); SFX.tone(780,.2,{type:'sine',vol:.25,at:.1}); }catch(e){} },
    win(){ if(SFX.win&&SFX.ok&&SFX.ok()){ SFX.win(); return; } try{ [523,659,784,1046].forEach((f,i)=>SFX.tone(f,.28,{type:'triangle',vol:.22,at:i*.12})); }catch(e){} } };

  const bonusChip=(b,compact)=>{ if(!b) return '<span class="bn none">—</span>';
    const C=`<img src="${AS}coin.svg" alt="">`;
    const m={coin:`<span class="bn">${C}<b>${b.n}</b></span>`,
      map:`<span class="bn"><img src="${AS}treasure.png?v=7" alt=""></span>`,
      xy:`<span class="bn xy"><b>${b.x}</b><i>›</i><b>${b.y}</b>${C}</span>`,
      perCol:`<span class="bn lg">${C}<b>${b.n}/cột</b></span>`,
      perDiff:`<span class="bn lg">${C}<b>${b.n}/khác</b></span>`,
      pay:`<span class="bn pay">${C}<b>−${b.n}</b></span>`,
      eqMap:`<span class="bn"><b>=</b><img src="${AS}treasure.png?v=7" alt=""></span>`,
      neFlip:`<span class="bn"><b>≠</b><u>lật</u></span>`,
      eqNew:`<span class="bn"><b>=</b><u>+thẻ</u></span>`,
      endEq:`<span class="bn end"><b>=</b>${C}<b>${b.n}</b></span>`,
      endNe:`<span class="bn end"><b>≠</b>${C}<b>${b.n}</b></span>`};
    return m[b.k]||''; };

  function chips(S,ME,view){
    const N=S.seats.length, st=ME>=0&&ME<N?ME:0, ord=S.seats.map((_,k)=>(st+k)%N);   // người đang xem đứng đầu, giữ thứ tự lượt phía sau
    return `<div class="tt-chips" style="--n:${S.N}">`+ord.map(i=>{ const p=S.seats[i];
      const act=S.phase==='play'&&S.turn===i, dn=G.doneCount(S,i), pk=S.endBy===i;
      return `<button class="chip${act?' act':''}${i===view?' view':''}${i===ME?' me':''}" data-v="${i}" data-seat="${i}">
        <span class="cav">${api.avatar(p.name,i)}</span>
        <span class="cn">${api.esc(p.name)}${p.bot?' 🤖':''}</span>
        <span class="cs"><img src="${AS}coin.svg" alt=""><b>${S.coins[i]}</b></span>
        <span class="cd" title="Cột đã xong">${'●'.repeat(dn)}${'○'.repeat(Math.max(0,4-dn))}</span>
        ${S.map===i?`<img class="cm" src="${AS}treasure.png?v=7" alt="Bản đồ">`:''}${pk?'<em class="lastb">Cuối</em>':''}
      </button>`; }).join('')+'</div>'; }

  function board(S,ME,view,canPlace,pickSet,newPlaced){
    const B=G.bdOf(S), rows=5; let h=`<div class="tt-field"><div class="tt-grid">`;
    // ô thưởng nằm ngay trên đỉnh mỗi cột; cột không có thưởng thì không có ô
    const chip=(cs,c)=>{ const done=G.isDone(S,view,c), legal=canPlace&&G.legalCols(S,view).includes(c);
      return `<button class="bh${done?' done':''}${legal?' legal':''}${selCol===c?' sel':''}" data-col="${c}" title="${cs.b?G.BTXT[cs.b.k](cs.b):'Cột này không có phần thưởng.'}"><span class="no">${c+1}</span>${bonusChip(cs.b)}${done?'<span class="ok">✓</span>':''}</button>`; };
    const extra=B.cols.some(cs=>cs.b&&cs.r+cs.n>=rows);
    if(extra) B.cols.forEach((cs,c)=>{ h+=(cs.b&&cs.r+cs.n>=rows)?`<div class="cell bhc top">${chip(cs,c)}</div>`:'<div class="cell void bhc top"></div>'; });
    for(let dr=0;dr<rows;dr++){ const r=rows-1-dr;
      B.cols.forEach((cs,c)=>{ const k=r-cs.r;
        if(cs.b&&r===cs.r+cs.n){ h+=`<div class="cell bhc">${chip(cs,c)}</div>`; return; }
        if(k<0||k>=cs.n){ h+='<div class="cell void"></div>'; return; }
        const col=S.B[view][c], t=col[k];
        if(t){ const f=G.face(t), pk=pickSet&&pickSet.has(c+'_'+k), np=newPlaced&&newPlaced.c===c&&newPlaced.k===k;
          h+=`<div class="cell tile${pk?' pickable':''}${np?' newp':''}${infoSel&&infoSel.c===c&&infoSel.k===k?' infoed':''}" data-c="${c}" data-k="${k}" data-f="${f}">${img(f)}</div>`; }
        else{ const next=k===col.length, gh=next&&selCol===c&&canPlace&&S.cur;
          h+=`<div class="cell slot${next?' next':''}${gh?' ghost':''}" data-slot="${c}">${gh?img(G.face(S.cur),'g'):''}</div>`; } }); }
    return h+'</div></div>'; }

  function curCard(S,ME,flipAnim){
    if(!S.cur) return `<div class="tt-cur empty"><div class="pile"><img src="${AS}bag.svg" alt=""><span>Còn <b>${S.bag.length}</b> thẻ trong túi</span></div></div>`;
    const f=G.face(S.cur);
    return `<div class="tt-cur"><div class="card3d${flipAnim?' flipin':''}">${img(f)}</div>
      <div class="cinfo"><h3>${G.NAME[f]}</h3><p>${G.TXT[f]}</p><span class="bag"><img src="${AS}bag.svg" alt="">Còn ${S.bag.length} thẻ trong túi</span></div></div>`; }

  function finalPanel(S,ME){
    const ws=S.winners||[], rows=S.seats.map((p,i)=>({p,i,f:S.final[i]})).sort((a,b)=>(a.f.lose-b.f.lose)||(b.f.total-a.f.total)||(ws.includes(b.i)-ws.includes(a.i)));
    return `<div class="tt-end"><h2>${ws.length>1?'Hoà! Cùng thắng':'Thuyền trưởng chiến thắng'}</h2>
      <p class="champ">${ws.map(i=>api.esc(S.seats[i].name)).join(' và ')} ${ws.includes(ME)?'— là bạn!':''}</p>${S.tieMap?`<p class="tie">Bằng điểm: người giữ Bản Đồ Kho Báu thắng.</p>`:''}
      <div class="rank">`+rows.map(o=>`<div class="rk${ws.includes(o.i)?' w':''}${o.i===ME?' me':''}">
        <div class="rh"><b class="tot">${o.f.total}</b><span>${ws.includes(o.i)?'👑 ':''}${api.esc(o.p.name)}${o.p.bot?' 🤖':''}</span></div>
        <ul><li><span>Xu đang có</span><i>${o.f.base}</i></li>`+o.f.rows.map(r=>`<li><span>${r.txt}</span><i class="${r.v<0?'neg':''}">${r.v>0?'+':''}${r.v}</i></li>`).join('')+
        (o.f.lose?`<li class="lose"><span>Có ${o.f.gun} Pháo Thủ: thua cả ván</span><i>✗</i></li>`:'')+`</ul></div>`).join('')+`</div>
      <button class="tt-btn pri" data-a="again">Chơi lại</button></div>`; }

  function guide(){ return `<div class="tt-guide"><p class="leg">Nhãn tối: dùng ngay khi đặt. Nhãn viền vàng: tính cuối ván. 3☠: có 3 Pháo Thủ là thua.</p>`+G.CH.map(id=>`<div class="gi">${img(id)}<div><h4>${G.NAME[id]}</h4><p>${G.TXT[id]}</p></div></div>`).join('')+`</div>`; }

  function floatTxt(el,txt,cls){ if(!el) return; const d=document.createElement('span'); d.className='flt '+(cls||''); d.textContent=txt; el.appendChild(d); setTimeout(()=>d.remove(),1400); }

  /* VỪA MÀN HÌNH: ô thẻ co theo chiều cao còn trống để bảng, thẻ đang cầm và hai nút Lật thẻ, Đặt thẻ luôn nằm trong màn hình, không phải cuộn.
     Điện thoại dọc: khung thẻ chừa sẵn chỗ cho lời nhắc và hai nút, nên tới lượt mình bảng không nhảy cỡ. */
  const gon=()=>innerWidth<=760||innerHeight<=520;
  function vua(){
    if(!root||!root.isConnected) return; const g=root.querySelector('.tt-grid'), bw=root.querySelector('.tt-bwrap'), sd=root.querySelector('.tt-side'); if(!g||!root.clientWidth) return;
    document.body.classList.toggle('tt-gon',gon()); document.body.classList.toggle('tt-ngang',gon()&&innerWidth>innerHeight); document.body.classList.toggle('tt-nho',innerWidth<=760&&innerHeight<720); document.body.classList.toggle('tt-xong',!!S0&&S0.phase==='over');
    const H=(window.visualViewport&&visualViewport.height)||innerHeight, hang=Math.round(g.children.length/5), khe=parseFloat(getComputedStyle(g).columnGap)||5;
    root.style.setProperty('--o','20px'); root.style.setProperty('--r','20px');
    const doc=gon()&&innerWidth<=innerHeight, day=(doc?sd:bw).getBoundingClientRect().bottom+scrollY+(doc?6:8);
    const caoToi=20+(H-day)/hang, trong=g.parentNode.clientWidth-parseFloat(getComputedStyle(g.parentNode).paddingLeft)*2;
    const rongToi=((gon()&&!doc?Math.min(innerWidth*.5,460):trong)-khe*4)/5, o=Math.floor(Math.max(26,Math.min(caoToi,rongToi)));
    root.style.setProperty('--o',o+'px'); root.style.setProperty('--r',Math.floor(doc?Math.min(rongToi,o*1.45):o)+'px');   // máy thấp: ô rộng hơn cao cho dễ chạm
    if(!doc){ const t=sd.getBoundingClientRect().top+scrollY; sd.style.maxHeight=Math.max(180,Math.floor(H-t-8))+'px'; } else sd.style.maxHeight='';
  }
  if(typeof addEventListener!=='undefined'){ const lai=()=>{ if(S0&&api&&root) render(S0,api.me(),api); }; addEventListener('resize',lai); if(window.visualViewport) visualViewport.addEventListener('resize',vua);
    /* thanh trên đổi chiều cao hoặc phông chữ tải xong muộn: chỗ trống đổi theo, đo lại */
    if(document.fonts&&document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',vua);
    if(typeof ResizeObserver!=='undefined'){ let c=''; const ro=new ResizeObserver(()=>{ const t=document.querySelector('.tb-top'), k=t?t.offsetHeight+'':''; if(k!==c){ c=k; const m=new MessageChannel(); m.port1.onmessage=vua; m.port2.postMessage(0); } }); const xem=()=>{ const t=document.querySelector('.tb-top'); if(t) ro.observe(t); else setTimeout(xem,400); }; if(document.body) xem(); else addEventListener('DOMContentLoaded',xem); } }
  function render(S,ME,a){
    api=a; S0=S; window.__TS=S;
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="tt" id="tt"></div>'; root=$('#tt'); root.addEventListener('click',onClick); lastEv=S.evN||0; }
    if((S.evN||0)<lastEv) lastEv=0;   // ván mới (chơi lại): đặt lại mốc sự kiện
    const my=S.phase==='play'&&ME>=0&&S.turn===ME;
    if(my&&S.step==='pick'&&userView>=0&&userView!==ME) userView=-1;   // đang chọn thẻ để lật: quay về bảng của mình
    const tk=S.turns+':'+S.turn+':'+S.phase; if(tk!==viewKey){ viewKey=tk; userView=-1; selCol=-1; infoSel=null; }
    const view=userView>=0?userView:(S.phase==='play'?S.turn:(ME>=0?ME:S.winner));
    // sự kiện mới
    const evs=(S.ev||[]).filter(e=>e.i>lastEv); if(evs.length) lastEv=S.ev[S.ev.length-1].i;
    let newPlaced=null, flipAnim=false, autoView=-1; evs.forEach(e=>{
      if(e.t==='place'){ newPlaced={c:e.c,k:e.k,s:e.s}; autoView=e.s; sfx.place(); }
      else if(e.t==='flip'){ flipAnim=true; sfx.flip(); } else if(e.t==='draw'){ sfx.draw(); }
      else if(e.t==='reveal'){ newPlaced={c:e.c,k:e.k,s:e.s}; sfx.flip(); } else if(e.t==='map'){ sfx.map(); }
      else if(e.t==='coin'){ if(e.n>0) sfx.coin(); } else if(e.t==='over'){ sfx.win(); } });
    const bv=(userView<0&&autoView>=0&&S.phase==='play'&&!my?autoView:view);
    const stillNew=newPlaced&&newPlaced.s===bv?newPlaced:null;
    const pickSet=new Set(); const pk=S.step==='pick'&&S.pick;
    if(pk&&my&&bv===ME) S.pick.opts.forEach(o=>pickSet.add(o.c+'_'+o.k));
    const canPlace=my&&S.step==='hand'&&S.cur&&bv===ME;
    const B=G.bdOf(S);
    let msg='';
    if(S.phase==='over') msg='Ván đã kết thúc.';
    else if(S.step==='pick'&&pk){ msg=my?(pk.kind==='mon'?'Khỉ: chạm vào 1 thẻ sáng kề bên Khỉ để lật.':'Cột khác hết nhau: chạm vào 1 thẻ bất kỳ trên bảng để lật.'):api.esc(S.seats[S.turn].name)+' đang chọn thẻ để lật…'; }
    else if(my&&S.step==='hand') msg=selCol>=0?'Cột '+(selCol+1)+' đã chọn. Bấm “Đặt thẻ” để xác nhận.':'Chạm vào tiêu đề 1 cột sáng để chọn chỗ đặt thẻ. Có thể lật thẻ 1 lần trước khi đặt.';
    else if(S.phase==='play') msg='Lượt của '+api.esc(S.seats[S.turn].name)+'…';
    let actHtml='';
    if(S.phase==='over') actHtml=finalPanel(S,ME);
    else{
      actHtml=curCard(S,ME,flipAnim&&S.turn!==undefined)+`<p class="tt-msg${my?' my':''}">${msg}</p>`;
      if(canPlace){ actHtml+=`<div class="tt-btns"><button class="tt-btn" data-a="flip" ${S.flipped?'disabled':''}>${S.flipped?'Đã lật':'Lật thẻ'}</button><button class="tt-btn pri" data-a="place" ${selCol<0?'disabled':''}>Đặt thẻ${selCol>=0?' vào cột '+(selCol+1):''}</button></div>`; }
    }
    const info=infoSel?(()=>{ const t=S.B[view][infoSel.c]&&S.B[view][infoSel.c][infoSel.k]; if(!t) return ''; const f=G.face(t); return `<div class="tt-tip"><b>${G.NAME[f]}.</b> ${G.TXT[f]}</div>`; })():'';
    const bonusTip=infoSel&&infoSel.bonus!=null?`<div class="tt-tip"><b>Cột ${infoSel.bonus+1}.</b> ${(B.cols[infoSel.bonus].b?G.BTXT[B.cols[infoSel.bonus].b.k](B.cols[infoSel.bonus].b):'Cột này không có phần thưởng.')}</div>`:'';
    const logs=S.log.slice(0,3).map(x=>`<li>${api.esc(x)}</li>`).join('');
    root.className='tt b-'+S.board;
    root.innerHTML=`<div class="tt-top"><div class="tt-bn">${B.rand?'<b>Map ngẫu nhiên</b>':`<b>Bảng ${B.key||S.board}</b> ${B.name}${B.mod?" (đã đổi)":""}`}</div><button class="tt-btn sm" data-a="guide">Nhân vật</button></div>
      ${chips(S,ME,bv)}
      <div class="tt-main"><div class="tt-bwrap">
        <div class="tt-btitle">Bảng của <b>${api.esc(S.seats[bv].name)}</b>${S.endBy>=0&&S.phase==='play'?' · <em>Vòng cuối!</em>':''}</div>
        ${board(S,ME,bv,canPlace,pickSet,stillNew)}</div>
        <div class="tt-side"><div class="tt-act">${S.phase!=='over'&&(info||bonusTip)?actHtml.replace(/<p class="tt-msg[^"]*">[\s\S]*?<\/p>/,`<p class="tt-msg tipm">${(info||bonusTip).replace(/<\/?div[^>]*>/g,'')}</p>`):actHtml}</div><ul class="tt-log">${logs}</ul></div></div>`;
    vua();
    // hiệu ứng xu bay
    evs.forEach(e=>{ if(e.t==='coin'&&e.n){ const el=root.querySelector('.chip[data-seat="'+e.s+'"] .cs'); floatTxt(el,(e.n>0?'+':'')+e.n,e.n>0?'up':'dn'); } });
    if(S.phase==='over'&&evs.some(e=>e.t==='over')&&typeof FX!=='undefined'){ try{ FX.confetti(innerWidth/2,innerHeight*.35,40,['#ffc93c','#ff8a1e','#2e8bda','#fff']); }catch(e){} }
  }

  function onClick(e){
    const S=S0; if(!S||!api) return; const ME=api.me(), my=S.phase==='play'&&ME>=0&&S.turn===ME;
    const a=e.target.closest('[data-a]'); if(a){ const v=a.dataset.a;
      if(v==='again'){ api.rematch(); return; }
      if(v==='guide'){ api.modal('Chín nhân vật',guide(),[{t:'Đóng',pri:1}]); return; }
      if(v==='flip'&&my&&S.step==='hand'&&!S.flipped){ api.act({t:'flip'}); return; }
      if(v==='place'&&my&&S.step==='hand'&&selCol>=0){ const c=selCol; selCol=-1; api.act({t:'place',c}); return; } return; }
    const ch=e.target.closest('.chip'); if(ch){ userView=+ch.dataset.v; selCol=-1; render(S,ME,api); return; }
    const bh=e.target.closest('.bh'); if(bh){ const c=+bh.dataset.col;
      if(my&&S.step==='hand'&&S.cur&&G.legalCols(S,ME).includes(c)&&(userView<0||userView===ME)){ selCol=selCol===c?-1:c; infoSel={bonus:c}; render(S,ME,api); return; }
      infoSel={bonus:c}; render(S,ME,api); return; }
    const sl=e.target.closest('.cell.slot'); if(sl&&my&&S.step==='hand'&&S.cur){ const c=+sl.dataset.slot; if(G.legalCols(S,ME).includes(c)){ selCol=selCol===c?-1:c; render(S,ME,api); } return; }
    const t=e.target.closest('.cell.tile'); if(t){ const c=+t.dataset.c, k=+t.dataset.k;
      if(my&&S.step==='pick'&&S.pick&&S.pick.opts.some(o=>o.c===c&&o.k===k)&&(userView<0||userView===ME)){ api.act({t:'pick',c,k}); return; }
      infoSel={c,k}; render(S,ME,api); } }

  function tickView(){}
  return {render,tickView};
})();
