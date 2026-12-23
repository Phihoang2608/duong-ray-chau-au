/* ===================== LIỀU HAY DỪNG — GIAO DIỆN ===================== */
const L7UI=(()=>{
  const A=L7ART, G=L7, $=s=>document.querySelector(s);
  let showB=false, root=null, curApi=null, seen=new Set(), seenRound=0, lastEv=-1, primed=false;
  const sfx=n=>{ try{ if(SFX[n]) SFX[n](); }catch(e){} };
  const fxOff=()=>{ try{ return typeof FXMODE!=='undefined'&&FXMODE==='off'; }catch(e){ return false; } };
  const fxLite=()=>{ try{ return typeof FXMODE!=='undefined'&&FXMODE!=='full'; }catch(e){ return true; } };
  function confetti(n){ if(fxOff()) return; n=fxLite()?Math.ceil(n/2):n; const w=document.createElement('div'); w.className='f7-cf';
    const cols=['#ffd166','#e8504a','#3a8fe0','#5fbf4a','#c05bc2','#f28a30'];
    for(let i=0;i<n;i++){ const e=document.createElement('i'); e.style.left=Math.random()*100+'%'; e.style.background=cols[i%cols.length]; e.style.animationDuration=(1.6+Math.random()*1.6)+'s'; e.style.animationDelay=(Math.random()*.5)+'s'; w.appendChild(e); }
    document.body.appendChild(w); setTimeout(()=>w.remove(),3800); }
  const NOTE={freeze:'Người nhận buộc dừng ngay và giữ số điểm đang có.',flip3:'Người nhận phải lật liền 3 lá (bùng thì mất hết).',second:'Người nhận được cứu 1 lần khi rút trùng số.'};
  const ST={act:'Đang chơi',stay:'Đã dừng',bust:'Bùng!'};

  /* ====== BỐ CỤC MỚI (12/2026): không dùng bàn tròn. Mỗi người một ô riêng trong lưới, chồng bài ở giữa, ô của mình ở dưới,
     thông báo là một thanh nhỏ. Không có phần tử nào đặt bằng position tuyệt đối đè lên nhau. ====== */
  const IC={home:'',dots:'<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    rank:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>'};
  const stOf=P=>P.st==='bust'?['bust','Bùng','Bùng']:P.st==='stay'?(P.fz?['fz','Đóng băng','Băng']:['stay','Đã dừng','Dừng']):['act','Đang chơi',''];
  function numsHTML(P,nw){ let h=''; P.nums.slice().sort((a,b)=>a.v-b.v).forEach(c=>{ h+=A.num(c,{cls:nw(c)}); }); if(P.dup) h+=A.num(P.dup,{cls:'bx '+nw(P.dup)}); return h; }
  function auxHTML(P,nw){ let h=''; P.mods.forEach(c=>h+=A.mod(c,{cls:nw(c)})); P.acts.forEach(c=>h+=A.act(c,{cls:nw(c)})); if(P.sc) h+=A.act(P.sc,{cls:nw(P.sc)}); return h; }
  /* lá đặc biệt của người khác: huy hiệu chữ ở một dòng riêng (rõ hơn lá thu nhỏ), chạm vào để xem tác dụng */
  const AB={freeze:['Băng','afreeze'],flip3:['Lật 3','aflip3'],second:['Cứu','asecond']};
  function badges(P){ let h=''; P.mods.forEach(c=>{ h+=`<i class="bg m" data-tp="${c.t==='x'?'mx':'m'+c.v}">${c.t==='x'?'×2':'+'+c.v}</i>`; });
    P.acts.forEach(c=>{ const a=AB[c.t]; if(a) h+=`<i class="bg ${c.t}" data-tp="${a[1]}">${a[0]}</i>`; }); if(P.sc) h+=`<i class="bg second" data-tp="asecond" title="Cơ Hội Thứ Hai">Cứu</i>`; return h; }
  const cnt=P=>[P.nums.length+(P.dup?1:0), P.mods.length+P.acts.length+(P.sc?1:0)];
  const dots7=k=>'<span class="d7" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>'<i class="'+(i<k?'on':'')+'"></i>').join('')+'</span>';
  /* ô của một người chơi khác */
  function oppHTML(S,i,ME,api,nw,tg,span){ const P=S.P[i], p=S.seats[i], esc=api.esc, pts=P.st==='bust'?0:G.score(P), st=stOf(P), c=cnt(P);
    const turn=S.phase==='play'&&S.step==='turn'&&S.turn===i&&!S.pend;
    return `<div class="f7-p ${st[0]}${turn?' turn':''}${tg?' tg':''}${span?' span':''}" data-seat="${i}" ${tg?`data-tg="${i}"`:''}>`
      +`<div class="ph"><span class="no">${i+1}</span><b class="nm">${esc(p.name)}</b><span class="tt" title="Tổng điểm cả trận"><i>Tổng</i><b>${S.tot[i]}</b></span></div>`
      +`<div class="cards" style="--n:${Math.max(1,c[0])}">${c[0]?`<span class="z nums">${numsHTML(P,nw)}</span>`:'<span class="none">chưa có lá số</span>'}</div>`
      +`<div class="pf">${P.st==='act'?`<span class="rd" title="Điểm vòng này (nhận được nếu dừng)">Vòng <b>${pts}</b></span>`:`<span class="st ${st[0]}" title="${st[1]}: ${P.st==='bust'?'mất điểm vòng này':'giữ '+pts+' điểm vòng này'}">${st[2]} <b>${pts}</b></span>`}<span class="k7" title="Số lá số khác nhau (đủ 7 là Đủ Bảy)"><b>${P.nums.length}</b>/7</span>${S.dealer===i?'<span class="dl" title="Người chia bài ván này">chia</span>':''}<span class="ax" title="Lá đặc biệt">${badges(P)}</span></div></div>`; }
  /* ô của mình: chỉ MỘT nơi duy nhất có tên, điểm và bài của mình */
  function meHTML(S,ME,api,nw,tg){ const P=S.P[ME], p=S.seats[ME], esc=api.esc, pts=P.st==='bust'?0:G.score(P), st=stOf(P), c=cnt(P);
    const turn=S.phase==='play'&&S.step==='turn'&&S.turn===ME&&!S.pend;
    return `<div class="f7-p f7-me ${st[0]}${turn?' turn':''}${tg?' tg':''}" data-seat="${ME}" ${tg?`data-tg="${ME}"`:''}>`
      +`<div class="ph"><span class="no">${ME+1}</span>${api.avatar(p.name,ME)}<b class="nm">${esc(p.name)} (bạn)</b>${S.dealer===ME?'<span class="dl">chia</span>':''}<span class="st ${st[0]}">${st[1]}</span></div>`
      +`<div class="ms"><span class="m tot"><small><u>Tổng điểm</u><s>Tổng</s></small><b>${S.tot[ME]}</b></span><span class="m rd"><small><u>Điểm vòng này</u><s>Vòng này</s></small><b>${pts}</b></span><span class="m k7"><small><u>Số khác nhau</u><s>Số</s></small><b>${P.nums.length}<i>/7</i></b>${dots7(P.nums.length)}</span></div>`
      +`<div class="cards${c[1]?' has-aux':''}" style="--n:${Math.max(1,c[0])};--ac:${c[1]}"><span class="z nums">${c[0]?numsHTML(P,nw):'<span class="none">Bạn chưa có lá số nào</span>'}</span>${c[1]?`<span class="z aux"><em>Lá đặc biệt</em><span class="ag">${auxHTML(P,nw)}</span></span>`:''}</div></div>`; }
  /* thanh thứ tự lượt: số thứ tự cho mọi người, riêng người đang đi hiện đủ tên → không bao giờ cắt tên */
  function orderHTML(S,ME,api){ const esc=api.esc; let act=[]; try{ act=G.whoActs(S)||[]; }catch(e){}
    return '<div class="f7-ord" aria-label="Thứ tự lượt">'+S.seats.map((p,i)=>{ const P=S.P[i], on=S.phase==='play'&&act.includes(i);
      return `<span class="o ${stOf(P)[0]}${on?' on':''}${i===ME?' me':''}" title="${esc(p.name)}"><b>${i+1}</b>${on?`<em>${i===ME?'Bạn':esc(p.name)}</em>`:''}</span>`; }).join('')+'</div>'; }

  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="f7" id="f7"></div>'; root=$('#f7'); root.addEventListener('click',onClick);
      document.body.classList.add('f7g'); try{ const mb=document.getElementById('tb-menubtn'); if(mb&&!mb.dataset.f7){ mb.dataset.f7='1'; mb.innerHTML=IC.dots; mb.title='Thêm'; mb.setAttribute('aria-label','Thêm'); } }catch(e){} }
    window.__GS=S; curApi=api; const esc=api.esc;
    if(S.round!==seenRound){ seen=new Set(); seenRound=S.round; }
    const top=document.querySelector('.tb-top'), topB=top?Math.round(top.getBoundingClientRect().bottom):0, VW=document.documentElement.clientWidth||innerWidth, VH=window.innerHeight||700, avail=Math.max(260,VH-topB);
    const land=VH<=520&&VW>VH, wide=!land&&VW>=1100;
    const others=S.seats.map((_,i)=>i).filter(i=>i!==ME), n=others.length;
    /* số cột của lưới người chơi: thử 1–4 cột, chọn cách chia cho lá bài to nhất (xét cả chiều cao lẫn chiều rộng mỗi ô) — tự hợp với mọi số người và mọi cỡ màn hình */
    const lf=(n>=5?1.75:1.3), tw=land?(VW-24)*lf/(lf+1)-16:Math.min(wide?VW-320:VW,1060)-32, sm=avail<640, th=land?avail-62:avail-54-Math.max(112,Math.min(wide?250:190,avail*.25-10))-(sm?66:78)-30, ovh=sm?50:62;
    let cols=1, bs=-1e9; const scs=[]; for(let c=1;c<=4&&c<=Math.max(1,n);c++){ const rem=n%c, rows=Math.ceil(n/c), ph=(th-(rem?0:52)-(rows-1)*6)/rows, sc=Math.min(64,(ph-ovh)/1.4,((tw-(c-1)*6)/c-34)/7); scs[c]=sc; if(sc>bs) bs=sc; }
    for(let c=1;c<scs.length;c++) if(scs[c]>=bs-2) cols=c;   // gần bằng nhau thì lấy nhiều cột hơn cho bàn gọn
    const nw=c=>seen.has(c.id)?'':'nw';
    const my=ME>=0&&S.phase==='play'&&S.step==='turn'&&S.turn===ME&&!S.pend&&S.P[ME].st==='act';
    const pend=S.pend, myPick=pend&&pend.ch===ME;
    let hint='', hcls='';
    if(S.phase==='over'||S.step==='roundend') hint='';
    else if(myPick){ hint='Chọn người nhận lá <b>'+G.AN[pend.card.t]+'</b>'; hcls='go'; }
    else if(pend) hint=`Chờ <b>${esc(S.seats[pend.ch].name)}</b> chọn người nhận…`;
    else if(my){ hint='Lượt của bạn · trùng số là bùng!'; hcls='go'; }
    else if(S.step==='turn') hint=`Chờ <b>${esc(S.seats[S.turn].name)}</b>…`;
    let h=`<div class="f7-in${land?' land':''}${wide?' wide':''}" id="f7in" style="--cols:${cols};--lc:${n>=5?1.75:1.3}fr">`;
    h+=`<div class="f7-top"><span class="pill" title="Ván ${S.round}, ai đạt ${G.TARGET} điểm trước thì thắng">Ván <b>${S.round}</b> · đích <b>${G.TARGET}</b></span>${orderHTML(S,ME,api)}${wide?'':`<button class="bxb" data-bx="1" aria-label="Bảng xếp hạng">${IC.rank}<span>BXH</span></button>`}</div>`;
    h+=`<div class="f7-note" role="status" title="${esc(S.log[0]||'')}">${esc(S.log[0]||'')}</div>`;
    const rem=n%cols, rows0=Math.ceil(n/cols);
    h+=`<div class="f7-table"><div class="f7-opps${rem?' rem':''}" style="--cols:${cols};--rows:${rows0};--rem:${rem?cols-rem:cols}">`+others.map((i,k)=>oppHTML(S,i,ME,api,nw,!!(myPick&&pend.elig.includes(i)),cols===2&&rem===1&&k===n-1)).join('');
    h+=`<div class="f7-mid"><div class="f7-pile" id="f7deck" title="Chồng bài rút"><span class="stk">${A.back()}</span><span class="ct"><small>Chồng rút</small><b>${S.deck.length}</b></span></div>`
      +`<div class="f7-pile" title="Chồng bài bỏ"><span class="stk dc">${S.disc.length?A.back():'<div class="f7c empty"></div>'}</span><span class="ct"><small>Bài bỏ</small><b>${S.disc.length}</b></span></div></div></div></div>`;
    h+='<div class="f7-bot">';
    if(ME>=0) h+=meHTML(S,ME,api,nw,!!(myPick&&pend.elig.includes(ME)));
    h+='<div class="f7-dock">';
    h+=`<div class="f7-hint ${hcls}">${hint||'&nbsp;'}</div>`;
    if(myPick){ const c=pend.card; h+=`<div class="f7-pick"><span class="ci">${A.card(c,{})}</span><div class="opts">`
        +pend.elig.map(i=>`<button class="tb" data-tg="${i}">${i===ME?'Bạn':esc(S.seats[i].name)} · ${G.score(S.P[i])}đ</button>`).join('')+`</div></div>`; }
    else if(ME>=0){ const P=S.P[ME], sc=G.score(P), canStay=my&&G.front(P)>=1;
      h+=`<div class="f7-ctl"><button class="tb hit" data-act="hit" ${my?'':'disabled'}>Rút</button><button class="tb stay" data-act="stay" ${canStay?'':'disabled'}>Dừng<small>${P.st==='act'?'nhận '+sc+'đ':P.st==='bust'?'đã bùng':'đã giữ '+sc+'đ'}</small></button></div>`; }
    h+='</div></div>';
    if(wide) h+=`<aside class="f7-side bxh">${bxh(S,ME,api)}</aside>`;
    h+='</div>';
    if(!wide&&showB) h+=`<div class="f7-ov" data-bx="1"><div class="rp"><div class="bxh">${bxh(S,ME,api)}</div><button class="tb" data-bx="1">Đóng</button></div></div>`;
    if(S.rs&&(S.step==='roundend'||S.phase==='over')) h+=resultHTML(S,ME,api);
    const fresh=[]; S.P.forEach((P,i)=>{ P.nums.concat(P.mods,P.acts,P.sc?[P.sc]:[],P.dup?[P.dup]:[]).forEach(c=>{ if(!seen.has(c.id)) fresh.push(c.id); }); });
    root.innerHTML=h;
    S.P.forEach(P=>{ P.nums.concat(P.mods,P.acts,P.sc?[P.sc]:[],P.dup?[P.dup]:[]).forEach(c=>seen.add(c.id)); });
    fit(avail,land,wide,n,cols);
    fly(fresh);
    effects(S,ME,api);
  }
  /* Vừa khít màn hình, không cuộn: bắt đầu từ cỡ lá lớn nhất hợp với màn hình rồi giảm dần tới khi đủ chỗ.
     Chỉ đổi cỡ LÁ BÀI và khoảng đệm — chữ không bị thu nhỏ theo. */
  function fit(avail,land,wide,n,cols){ const inn=document.getElementById('f7in'); if(!inn) return; const rows=Math.ceil(n/cols);
    root.style.height=avail+'px'; root.classList.remove('c1','c2','c3','pk'); root.classList.add('ms'); const canPk=!!root.querySelector('.f7-opps.rem'); if(land&&canPk) root.classList.add('pk');
    let oh=wide?84:land?(rows>2?40:rows>1?56:70):(rows<=2?70:rows===3?58:50), mh=wide?132:land?84:112;
    const set=()=>{ root.style.setProperty('--oh',oh+'px'); root.style.setProperty('--mh',mh+'px');
      const op=root.querySelector(root.classList.contains('pk')?'.f7-p:not(.f7-me) .cards':'.f7-p:not(.f7-me):not(.span) .cards'), mp=root.querySelector('.f7-me .cards .z.nums'), ma=root.querySelector('.f7-me .cards');
      if(op){ root.style.setProperty('--ow',op.clientWidth+'px'); root.classList.toggle('nar',op.clientWidth<175); } const sp=root.querySelector('.f7-p.span .cards'); if(sp){ if(root.classList.contains('pk')) sp.style.removeProperty('--ow'); else sp.style.setProperty('--ow',sp.clientWidth+'px'); }
      if(ma) root.style.setProperty('--mw',ma.clientWidth+'px'); };
    set(); const over=()=>inn.offsetHeight>avail; let k=0;
    while(over()&&k++<60&&(oh>30||mh>56)){ if(oh>30) oh-=2; if(mh>56) mh-=3; set(); }
    /* vẫn thiếu chỗ: lần lượt (1) rút khoảng đệm, (2) đưa chồng bài vào ô trống cuối lưới, (3) gọn dòng chỉ số của mình — mỗi bước thử lại cỡ lá lớn nhất còn vừa */
    const lv=['c1'].concat(canPk&&!land?['pk']:[],['c2','c3']), oh0=oh, mh0=mh;
    for(const c of lv){ if(!over()) break; root.classList.add(c); oh=Math.max(oh,Math.min(oh0,44)); mh=Math.max(mh,Math.min(mh0,76)); set(); k=0;
      while(over()&&k++<40&&(oh>(c==='c3'?22:24)||mh>(c==='c3'?40:44))){ if(oh>22) oh-=2; if(mh>40) mh-=2; set(); } }
    root.classList.remove('ms'); set();
    const od=root.querySelector('.f7-ord'); if(od){ od.classList.remove('nn'); if(od.scrollWidth>od.clientWidth+1) od.classList.add('nn'); } }
  /* lá mới bay từ chồng bài rút tới đúng ô của người nhận */
  function fly(ids){ if(!ids.length||fxOff()) return; const dk=document.getElementById('f7deck'); if(!dk||!dk.animate) return; const d=dk.querySelector('.f7c').getBoundingClientRect(); if(!d.width) return;
    if(ids.length>6) return;   // vừa vào ván / vẽ lại toàn bộ: không cho cả loạt lá bay
    ids.forEach((id,k)=>{ const el=root.querySelector('.f7c[data-id="'+id+'"]'); if(!el) return; const r=el.getBoundingClientRect(); if(!r.width) return;
      const dx=d.left+d.width/2-(r.left+r.width/2), dy=d.top+d.height/2-(r.top+r.height/2), sc=Math.max(.5,Math.min(2,d.width/r.width));
      el.style.zIndex=5; const an=el.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotateY(90deg)`,opacity:.2},{transform:`translate(${dx*.45}px,${dy*.45}px) scale(${(sc+1)/2}) rotateY(0deg)`,opacity:1,offset:.55},{transform:'none',opacity:1}],{duration:fxLite()?360:480,delay:k*90,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});
      an.onfinish=()=>{ el.style.zIndex=''; }; }); }

  function bxh(S,ME,api){ const esc=api.esc, T=G.TARGET, hist=S.hist||[], order=S.seats.map((_,i)=>i).sort((a,b)=>S.tot[b]-S.tot[a]||a-b);
    let h=`<h4>Bảng xếp hạng</h4><div class="sub">Đích ${T} điểm · sau ${hist.length} ván</div><ol class="rk">`;
    let prev=-1,rank=0; order.forEach((i,k)=>{ if(S.tot[i]!==prev){ rank=k+1; prev=S.tot[i]; } const pct=Math.min(100,Math.round(S.tot[i]/T*100));
      h+=`<li class="${i===ME?'me':''}"><span class="no n${rank}">${rank}</span><div class="nb"><b>${esc(S.seats[i].name)}${i===ME?' (bạn)':''}</b><div class="bar"><i style="width:${pct}%"></i></div></div><span class="sc">${S.tot[i]}</span></li>`; });
    h+='</ol>';
    if(hist.length){ const from=Math.max(0,hist.length-6); h+=`<div class="sub" style="margin-top:8px">Điểm từng ván</div><table class="hs"><tr><th></th>${hist.slice(from).map((_,k)=>`<th>${from+k+1}</th>`).join('')}</tr>`
      +order.map(i=>`<tr class="${i===ME?'me':''}"><td>${esc(S.seats[i].name)}</td>${hist.slice(from).map(r=>`<td class="${r[i]===0?'z':''}">${r[i]}</td>`).join('')}</tr>`).join('')+'</table>'; }
    const lg=(S.log||[]).slice(0,6); if(lg.length) h+=`<div class="sub" style="margin-top:10px">Diễn biến gần đây</div><ul class="lg">`+lg.map(t=>`<li>${esc(t)}</li>`).join('')+'</ul>';
    return h; }
  function resultHTML(S,ME,api){ const esc=api.esc, rs=S.rs, over=S.phase==='over', best=Math.max(...rs.rows.map(r=>r.pts));
    let h=`<div class="f7-ov"><div class="rp"><h3>${over?esc(S.seats[S.winner].name)+' thắng cuộc!':'Hết ván '+rs.round}</h3><div class="why">${esc(rs.why)}${over?' · Đạt '+S.tot[S.winner]+' điểm':''}</div>`;
    rs.rows.forEach((r,i)=>{ const cds=r.nums.map(v=>A.mini(v)).join('')+(r.dup!=null?A.mini(r.dup).replace('class="f7c n sm','class="f7c n sm bx'):'')+r.mods.map(t=>A.miniMod(t)).join('');
      const tags=(r.st==='bust'?'<span class="tagx">Bùng</span>':'')+(r.f7?'<span class="tagf">ĐỦ BẢY +15</span>':'')+(r.fz?'<span class="tagx" style="background:#3b8fe8">Đóng băng</span>':'')+(r.sc?'<span class="tagx" style="background:#d62a4a">Giữ Cơ Hội</span>':'');
      h+=`<div class="rr ${(over&&i===S.winner)||(!over&&r.pts===best&&best>0)?'w':''}"><span class="nmr">${esc(S.seats[i].name)}${i===ME?' (bạn)':''}</span><span class="pt">+${r.pts} → <b>${r.tot}</b></span><div class="cds">${cds||'<small style="opacity:.6">không có lá nào</small>'} ${tags}</div></div>`; });
    if(over) h+=(api.mode()!=='client'&&ME>=0?'<button class="tb" data-again="1">Chơi ván mới</button>':'<div class="wait">Chờ chủ phòng bắt đầu ván mới</div>');
    else if(ME>=0&&!S.ready[ME]) h+='<button class="tb" data-next="1">Ván tiếp theo</button>';
    else { const w=S.seats.filter((p,i)=>!S.ready[i]).map(p=>esc(p.name)); h+=`<div class="wait">Chờ ${w.join(', ')||'mọi người'}…</div>`; }
    return h+'</div></div>'; }

  /* thông báo sự kiện (bùng, dừng, Đủ Bảy, lá đặc biệt): một thanh nhỏ ngay dưới thanh trên, không che bàn chơi */
  function banner(cls,big,sub){ document.querySelectorAll('.f7-bn').forEach(x=>x.remove()); const d=document.createElement('div'); d.className='f7-bn '+cls; d.setAttribute('role','status'); d.innerHTML='<b>'+big+'</b><span>'+sub+'</span>';
    const top=document.querySelector('.tb-top'); d.style.top=((top?top.getBoundingClientRect().top:0)+5)+'px';   /* nằm ngay trên thanh tên game, không che bàn */ document.body.appendChild(d); setTimeout(()=>d.remove(),cls==='win'?3600:2100); }
  function effects(S,ME,api){
    const e=S.ev; if(!e) return; if(!primed){ primed=true; lastEv=e.n; return; } if(e.n===lastEv) return; lastEv=e.n;
    const flash=sel=>{ const el=root.querySelector(sel); if(el){ el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); } };
    if(e.t==='draw') sfx('draw');
    else if(e.t==='bust'){ sfx('error'); flash(`.f7-p[data-seat="${e.seat}"]`); banner('bust','Bùng!',(e.seat===ME?'Bạn':api.esc(S.seats[e.seat].name))+' rút trùng số, mất điểm vòng này'); }
    else if(e.t==='save'){ sfx('chime'); banner('save','Cơ Hội Thứ Hai',(e.seat===ME?'Bạn':api.esc(S.seats[e.seat].name))+' thoát bùng!'); }
    else if(e.t==='flip7'){ sfx('fanfare'); confetti(70); banner('seven','Đủ Bảy!',(e.seat===ME?'Bạn':api.esc(S.seats[e.seat].name))+' đủ 7 số, thưởng +15'); }
    else if(e.t==='stay'){ sfx('pop'); const P=S.P[e.seat]; banner('stay','Dừng',(e.seat===ME?'Bạn':api.esc(S.seats[e.seat].name))+' giữ '+G.score(P)+' điểm'); }
    else if(e.t==='give'){ sfx('pop'); banner('give',G.AN[e.card]||'Lá đặc biệt',(e.from===ME?'Bạn':api.esc(S.seats[e.from].name))+(e.to===e.from?' tự dùng':' → '+(e.to===ME?'bạn':api.esc(S.seats[e.to].name)))); }
    else if(e.t==='win'){ sfx('fanfare'); confetti(120); banner('win','Chiến thắng!',api.esc(S.seats[S.winner>=0?S.winner:0].name)+(S.winner===ME?' (bạn)':'')+' thắng cuộc'); }
    else if(e.t==='round') sfx('flip'); }

  const TIP={back:['Mặt sau lá bài','Lá úp trong chồng rút. Bạn không biết trước sẽ rút trúng lá nào.'],
    mx:['Thưởng ×2','Nhân đôi tổng điểm các lá số của bạn trong ván này (chưa tính thưởng +). Mỗi người chỉ có tác dụng một lá ×2.'],
    afreeze:['Đóng băng','Chọn một người chơi (kể cả bạn): người đó giữ nguyên điểm đang có và bị loại khỏi vòng này, không rút thêm nữa.'],
    aflip3:['Lật ba','Chọn một người chơi (kể cả bạn): người đó phải lật liên tiếp 3 lá. Nếu trùng số thì bùng ngay.'],
    asecond:['Cơ hội thứ hai','Giữ lại bên mình. Khi rút phải số trùng, lá này tự hủy để cứu bạn khỏi bùng (cả lá trùng cũng bị bỏ).']};
  function tipOf(tp){ if(TIP[tp]) return TIP[tp]; if(tp[0]==='m') return ['Thưởng +'+tp.slice(1),'Cộng thêm '+tp.slice(1)+' điểm vào điểm vòng này nếu bạn dừng an toàn. Lá thưởng không bao giờ gây bùng.'];
    const v=+tp.slice(1); return ['Lá số '+v, v===0?'Lá 0 chỉ có 1 lá, không cho điểm nhưng vẫn tính là một số khác nhau để tiến tới Đủ Bảy.':'Cho '+v+' điểm. Có '+(v||1)+' lá số '+v+' trong bộ bài. Rút trúng số đã có trên bàn là bùng, mất hết điểm vòng này. Đủ 7 số khác nhau được thưởng +15.']; }
  function showTip(el,tp){ document.querySelectorAll('.f7-tip').forEach(x=>x.remove()); const t=tipOf(tp), d=document.createElement('div'); d.className='f7-tip'; d.innerHTML='<b>'+t[0]+'</b><span>'+t[1]+'</span>'; document.body.appendChild(d);
    const r=el.getBoundingClientRect(), w=d.offsetWidth, h=d.offsetHeight; let x=r.left+r.width/2-w/2; x=Math.max(8,Math.min(innerWidth-w-8,x)); let y=r.top-h-8; if(y<8) y=r.bottom+8; d.style.left=x+'px'; d.style.top=y+'px'; setTimeout(()=>d.remove(),4500); }
  document.addEventListener('click',e=>{ const c=e.target.closest('.f7c[data-tp]'); if(c&&!e.target.closest('[data-tg],[data-act],[data-bx]')&&document.getElementById('f7')&&document.getElementById('f7').contains(c)){ showTip(c,c.dataset.tp); } else if(!e.target.closest('.f7-tip')) document.querySelectorAll('.f7-tip').forEach(x=>x.remove()); });
  function onClick(e){ const api=curApi, S=window.__GS; if(!S||!api) return; const ME=api.me(); let el;
    try{ SFX.init(); }catch(x){}
    if(e.target.closest('[data-bx]')){ showB=!showB; render(S,ME,api); return; }
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-next]')){ if(ME>=0) api.act({t:'next'}); return; }
    if((el=e.target.closest('[data-tg]'))){ if(S.pend&&S.pend.ch===ME){ const to=+el.dataset.tg; if(S.pend.elig.includes(to)){ sfx('pop'); api.act({t:'target',to}); } } return; }
    if((el=e.target.closest('[data-act]'))){ if(S.step==='turn'&&S.turn===ME&&!S.pend){ sfx('pop'); api.act({t:el.dataset.act}); } return; } }
  let rt=0; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(()=>{ try{ if(window.__GS&&curApi&&root) render(window.__GS,curApi.me(),curApi); }catch(e){} },160); });
  return {render,tickView(){}};
})();
