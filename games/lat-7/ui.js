/* ===================== LẬT 7 — GIAO DIỆN ===================== */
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

  function cardsRow(S,i,nw,cw,aw){ const P=S.P[i]; let h='';
    P.nums.slice().sort((a,b)=>a.v-b.v).forEach(c=>{ h+=A.num(c,{cls:nw(c)}); });
    if(P.dup) h+=A.num(P.dup,{cls:'bx '+nw(P.dup)});
    const n=P.nums.length+(P.dup?1:0);
    return {h,n}; }
  function auxRow(S,i,nw){ const P=S.P[i]; let h='';
    P.mods.forEach(c=>h+=A.mod(c,{cls:nw(c)})); P.acts.forEach(c=>h+=A.act(c,{cls:nw(c)})); if(P.sc) h+=A.act(P.sc,{cls:nw(P.sc)}); return h; }
  function board(S,i,ME,api,nw,tg,cw,aw){ const P=S.P[i], p=S.seats[i], esc=api.esc, pts=G.score(P);
    const cls=['f7-b']; if(i===ME) cls.push('f7-me'); if(S.phase==='play'&&S.step==='turn'&&S.turn===i&&!S.pend) cls.push('turn'); if(P.st==='bust') cls.push('bust'); if(P.st==='stay') cls.push(P.fz?'fz':'stay'); if(tg) cls.push('tg');
    const stTxt=P.st==='stay'&&P.fz?'Đóng băng':ST[P.st], stCls=P.st==='stay'&&P.fz?'fz':P.st;
    let h=`<div class="${cls.join(' ')}" data-seat="${i}" style="--aw:${Math.round(aw)}px" ${tg?`data-tg="${i}"`:''}>`;
    h+=`<div class="bh">${api.avatar(p.name,i)}<b class="nm">${esc(p.name)}${i===ME?' (bạn)':''}</b>${S.dealer===i?'<span class="dl">chia</span>':''}<span class="tot">${S.tot[i]}</span></div>`;
    h+=`<div class="bs"><span class="st ${stCls}">${stTxt}</span><span class="pp"><i class="stt">${P.st==='bust'?'Bùng':P.st==='stay'?(P.fz?'Băng':'Dừng'):''} </i><em>${P.st==='bust'?0:pts}</em> điểm${P.nums.length>=7?' (+15)':''} · ${P.nums.length}/7 số</span></div>`;
    const cr=cardsRow(S,i,nw,cw,aw);
    h+=`<div class="row nums" style="--n:${cr.n}">${cr.h||'<span style="font-size:12px;opacity:.55;padding:6px 2px">chưa có lá nào</span>'}</div>`;
    const ax=auxRow(S,i,nw); if(ax) h+=`<div class="row aux">${ax}</div>`;
    if(P.st==='bust') h+='<div class="bm">BÙNG!</div>';
    return h+'</div>'; }

  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="f7" id="f7"></div>'; root=$('#f7'); root.addEventListener('click',onClick); }
    window.__GS=S; curApi=api; const esc=api.esc;
    if(S.round!==seenRound){ seen=new Set(); seenRound=S.round; }
    const wide=(root.clientWidth||innerWidth)>=900&&innerWidth<1180, W=Math.max(260,(root.clientWidth||innerWidth)-4-(wide?276:0)), others=S.seats.map((_,i)=>i).filter(i=>i!==ME), n=others.length;
    const cols=W>=720?Math.max(1,Math.min(n,3)):(n<=2?1:2);
    const bw=(W-20-(cols-1)*8)/cols-22, bcw=Math.round(Math.max(24,Math.min(W>=700?64:50,bw/(1+6*.74)))), mcw=Math.round(Math.max(36,Math.min(W>=700?92:66,(W-40)/(1+6*.74))));
    root.style.setProperty('--cols',cols); root.style.setProperty('--bcw',bcw+'px'); root.style.setProperty('--mcw',mcw+'px');
    const nw=c=>seen.has(c.id)?'':'nw'; const mark=[];
    const my=ME>=0&&S.phase==='play'&&S.step==='turn'&&S.turn===ME&&!S.pend&&S.P[ME].st==='act';
    const pend=S.pend, myPick=pend&&pend.ch===ME;
    let h=`<div class="f7-wrap"><div class="f7-main" id="f7m"><div class="f7-hd"><span>Ván <b>${S.round}</b></span><span>Đích <b>${G.TARGET}</b> điểm</span><span>Chia bài: <b>${esc(S.seats[S.dealer].name)}</b></span></div>`;
    h+=`<div class="f7-note">${esc(S.log[0]||'')}</div>`;
    { const nS=S.seats.length, me0=Math.max(0,ME);
      h+=`<div class="ov-tbl f7-oval">`+others.map(i=>{ const P=S.P[i], p=S.seats[i], rel=(i-me0+nS)%nS, Q=Oval.pos(nS,rel), turn=S.phase==='play'&&S.step==='turn'&&S.turn===i&&!S.pend, tg=!!(pend&&pend.ch===ME&&pend.elig.includes(i));
        const stTxt=P.st==='stay'&&P.fz?'Đóng băng':ST[P.st], pts=G.score(P), cr=cardsRow(S,i,nw,24,170);
        const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, bot:p.bot, l2:S.tot[i]+' điểm', l3:stTxt+' · '+(P.st==='bust'?0:pts)+'đ ván này', turn, dealer:S.dealer===i, out:P.st==='bust', cls:tg?'tg':''});
        const row=`<div class="f7-mini row nums" style="--n:${cr.n}">${cr.h||''}</div>`;
        return `<div class="ov-seat f7-seat ${Q.y<50?'top':'bot'} ${tg?'tg':''}" data-seat="${i}" ${tg?`data-tg="${i}"`:''} style="left:${Q.x}%;top:${Q.y}%">${Q.y<50?pl+row:row+pl}</div>`; }).join('');
      if(ME>=0){ const P=S.P[ME], Q=Oval.pos(nS,0), turn=S.phase==='play'&&S.step==='turn'&&S.turn===ME&&!S.pend; h+=`<div class="ov-seat f7-seat bot me" style="left:${Q.x}%;top:${Q.y}%">${Oval.plate({av:api.avatar(S.seats[ME].name,ME), name:S.seats[ME].name, me:true, l2:S.tot[ME]+' điểm', l3:(P.st==='stay'&&P.fz?'Đóng băng':ST[P.st])+' · '+(P.st==='bust'?0:G.score(P))+'đ ván này', turn, dealer:S.dealer===ME, out:P.st==='bust'})}</div>`; }
      h+=`<div class="ov-mid">`; }
    // giữa bàn
    const ld=S.lastDraw; let last='';
    if(ld&&S.step!=='roundend'){ const AN=G.AN; const how=ld.ctx==='deal'?'nhận khi chia':ld.ctx==='f3'?'lật (Lật Ba)':'rút'; last=`<div class="f7-last">${A.card(ld.card,{})}<div class="tx"><b>${esc(S.seats[ld.seat].name)}</b> ${how} ${ld.card.k==='n'?'số <b>'+ld.card.v+'</b>':ld.card.k==='m'?'lá thưởng <b>'+G.cname(ld.card)+'</b>':'<b>'+AN[ld.card.t]+'</b>'}</div></div>`; }
    h+=`<div class="f7-mid"><div class="f7-pile"><span class="stk">${A.back()}</span><span class="ct">Chồng rút ${S.deck.length}</span></div><div class="f7-pile"><span class="stk" style="opacity:.8">${S.disc.length?A.back():'<div class="f7c" style="border:2px dashed #ffffff55;border-radius:6px"></div>'}</span><span class="ct">Bỏ ${S.disc.length}</span></div>${last}${wide?'':'<button class="bxb" data-bx="1">BXH</button>'}</div>`;
    h+=`</div></div>`;
    const cnt=G.counts(S), mine=ME>=0?S.P[ME]:null;
    h+=`<div class="f7-cnt" title="Số lá còn trong chồng rút">`+cnt.map((c,v)=>`<i class="${mine&&mine.nums.some(x=>x.v===v)?'have':''} ${c?'':'zero'}" style="--c:${A.COL[v]}"><span>${v}</span><b>${c}</b></i>`).join('')+`</div>`;
    if(mine&&mine.st==='act'&&S.phase==='play'&&S.step!=='roundend'){ const b=G.bustInfo(S,ME), pc=Math.round(b.p*100), cl=pc<=15?'lo':pc<=33?'md':'hi';
      h+=`<div class="f7-risk">Rút thêm: nguy cơ bùng <b class="${cl}">${b.sc?'0% (có Cơ Hội Thứ Hai)':pc+'%'}</b>${b.sc?'':` <small>(${b.n}/${b.D} lá trùng)</small>`}</div>`; }
    if(ME>=0) h+=board(S,ME,ME,api,nw,!!(pend&&pend.ch===ME&&pend.elig.includes(ME)),mcw,W-52);
    // thanh nút
    h+='<div class="f7-dock">';
    if(myPick){ const c=pend.card; h+=`<div class="f7-pick"><h4><span class="ci">${A.card(c,{})}</span><span>Bạn rút <b>${G.AN[c.t]}</b><small>Chọn người nhận</small></span></h4><div class="opts">`
        +pend.elig.map(i=>`<button class="tb" data-tg="${i}">${esc(S.seats[i].name)}${i===ME?' (bạn)':''} · ${G.score(S.P[i])}đ</button>`).join('')+`</div><p style="margin:8px 0 0;font-size:14px">${NOTE[c.t]}</p></div>`; }
    else if(my){ const P=S.P[ME], sc=G.score(P);
      h+=`<div class="f7-ctl"><button class="tb hit" data-act="hit">Rút thêm</button><button class="tb stay" data-act="stay" ${G.front(P)<1?'disabled':''}>Dừng · giữ ${sc}đ</button></div>`; }
    let hint='';
    if(S.phase==='over') hint='';
    else if(S.step==='roundend') hint='';
    else if(pend&&!myPick) hint=`Chờ <b>${esc(S.seats[pend.ch].name)}</b> chọn người nhận ${G.AN[pend.card.t]}…`;
    else if(S.step==='turn'&&!my) hint=`Chờ <b>${esc(S.seats[S.turn].name)}</b> quyết định…`;
    else if(my) hint='Rút thêm hoặc dừng để giữ điểm. Trùng số là bùng!';
    h+=`<div class="f7-hint">${hint}</div></div>`;
    h+=`</div>${wide?`<aside class="f7-side">${bxh(S,ME,api)}</aside>`:''}</div>`;
    if(!wide&&showB) h+=`<div class="f7-ov" data-bx="1"><div class="rp"><div class="bxh">${bxh(S,ME,api)}</div><button class="tb" data-bx="1">Đóng</button></div></div>`;
    // bảng kết quả
    if(S.rs&&(S.step==='roundend'||S.phase==='over')) h+=resultHTML(S,ME,api);
    // ghi nhớ id đã hiển thị
    Oval.use('lat7');
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Xếp hạng', rowsTitle:'Đích '+G.TARGET+' điểm', rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.tot[i], i===ME]).sort((x,y)=>y[1]-x[1]), log:S.log});
    S.P.forEach(P=>{ P.nums.concat(P.mods,P.acts,P.sc?[P.sc]:[],P.dup?[P.dup]:[]).forEach(c=>seen.add(c.id)); });
    fit(bcw,mcw);
    effects(S,ME,api);
  }

  function bxh(S,ME,api){ const esc=api.esc, T=G.TARGET, hist=S.hist||[], order=S.seats.map((_,i)=>i).sort((a,b)=>S.tot[b]-S.tot[a]||a-b);
    let h=`<h4>Bảng xếp hạng</h4><div class="sub">Đích ${T} điểm · sau ${hist.length} ván</div><ol class="rk">`;
    let prev=-1,rank=0; order.forEach((i,k)=>{ if(S.tot[i]!==prev){ rank=k+1; prev=S.tot[i]; } const pct=Math.min(100,Math.round(S.tot[i]/T*100));
      h+=`<li class="${i===ME?'me':''}"><span class="no n${rank}">${rank}</span><div class="nb"><b>${esc(S.seats[i].name)}${i===ME?' (bạn)':''}</b><div class="bar"><i style="width:${pct}%"></i></div></div><span class="sc">${S.tot[i]}</span></li>`; });
    h+='</ol>';
    if(hist.length){ const from=Math.max(0,hist.length-6); h+=`<div class="sub" style="margin-top:8px">Điểm từng ván</div><table class="hs"><tr><th></th>${hist.slice(from).map((_,k)=>`<th>${from+k+1}</th>`).join('')}</tr>`
      +order.map(i=>`<tr class="${i===ME?'me':''}"><td>${esc(S.seats[i].name)}</td>${hist.slice(from).map(r=>`<td class="${r[i]===0?'z':''}">${r[i]}</td>`).join('')}</tr>`).join('')+'</table>'; }
    return h; }
  function fit(b,m){ const top=document.querySelector('.tb-top'), hh=top?Math.round(top.getBoundingClientRect().height):0, avail=(window.innerHeight||700)-hh;
    root.classList.remove('tight','tight2','tiny'); let k=0;
    const set=()=>{ root.style.setProperty('--bcw',b+'px'); root.style.setProperty('--mcw',m+'px'); };
    const mn=document.getElementById('f7m'), over=()=>(mn||root).offsetHeight+14>avail;
    while(over()&&k++<40&&(b>16||m>30)){ b=Math.max(16,b-3); m=Math.max(30,m-1); set(); }
    ['tight','tight2','tiny'].forEach(cl=>{ if(!over()) return; root.classList.add(cl); k=0; while(over()&&k++<20&&(b>16||m>30)){ b=Math.max(16,b-3); m=Math.max(30,m-1); set(); } }); }
  function resultHTML(S,ME,api){ const esc=api.esc, rs=S.rs, over=S.phase==='over', best=Math.max(...rs.rows.map(r=>r.pts));
    let h=`<div class="f7-ov"><div class="rp"><h3>${over?esc(S.seats[S.winner].name)+' thắng cuộc!':'Hết ván '+rs.round}</h3><div class="why">${esc(rs.why)}${over?' · Đạt '+S.tot[S.winner]+' điểm':''}</div>`;
    rs.rows.forEach((r,i)=>{ const cds=r.nums.map(v=>A.mini(v)).join('')+(r.dup!=null?A.mini(r.dup).replace('class="f7c n sm','class="f7c n sm bx'):'')+r.mods.map(t=>A.miniMod(t)).join('');
      const tags=(r.st==='bust'?'<span class="tagx">Bùng</span>':'')+(r.f7?'<span class="tagf">LẬT 7 +15</span>':'')+(r.fz?'<span class="tagx" style="background:#3b8fe8">Đóng băng</span>':'')+(r.sc?'<span class="tagx" style="background:#d62a4a">Giữ Cơ Hội</span>':'');
      h+=`<div class="rr ${(over&&i===S.winner)||(!over&&r.pts===best&&best>0)?'w':''}"><span class="nmr">${esc(S.seats[i].name)}${i===ME?' (bạn)':''}</span><span class="pt">+${r.pts} → <b>${r.tot}</b></span><div class="cds">${cds||'<small style="opacity:.6">không có lá nào</small>'} ${tags}</div></div>`; });
    if(over) h+=(api.mode()!=='client'&&ME>=0?'<button class="tb" data-again="1">Chơi ván mới</button>':'<div class="wait">Chờ chủ phòng bắt đầu ván mới</div>');
    else if(ME>=0&&!S.ready[ME]) h+='<button class="tb" data-next="1">Ván tiếp theo</button>';
    else { const w=S.seats.filter((p,i)=>!S.ready[i]).map(p=>esc(p.name)); h+=`<div class="wait">Chờ ${w.join(', ')||'mọi người'}…</div>`; }
    return h+'</div></div>'; }

  function banner(cls,big,sub){ document.querySelectorAll('.f7-bn').forEach(x=>x.remove()); const d=document.createElement('div'); d.className='f7-bn '+cls; d.innerHTML='<b>'+big+'</b><span>'+sub+'</span>'; document.body.appendChild(d); if(cls==='bust'){ const v=document.createElement('div'); v.className='f7-vg'; document.body.appendChild(v); setTimeout(()=>v.remove(),900); } setTimeout(()=>d.remove(),cls==='win'?3600:1900); }
  function effects(S,ME,api){
    const e=S.ev; if(!e) return; if(!primed){ primed=true; lastEv=e.n; return; } if(e.n===lastEv) return; lastEv=e.n;
    const flash=sel=>{ const el=root.querySelector(sel); if(el){ el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); } };
    if(e.t==='draw') sfx('draw');
    else if(e.t==='bust'){ sfx('error'); flash(`.f7-b[data-seat="${e.seat}"]`); api.toast('<b>'+api.esc(S.seats[e.seat].name)+'</b> bùng!'); banner('bust','BÙNG!',api.esc(S.seats[e.seat].name)+(e.seat===ME?' (bạn) mất hết điểm vòng này':' mất hết điểm vòng này')); }
    else if(e.t==='save'){ sfx('chime'); api.toast('<b>'+api.esc(S.seats[e.seat].name)+'</b> dùng Cơ Hội Thứ Hai!'); banner('save','CƠ HỘI THỨ HAI',api.esc(S.seats[e.seat].name)+' thoát bùng!'); }
    else if(e.t==='flip7'){ sfx('fanfare'); confetti(70); api.toast('<b>'+api.esc(S.seats[e.seat].name)+'</b> LẬT 7!'); banner('f7','LẬT 7!',api.esc(S.seats[e.seat].name)+' đủ 7 số, thưởng +15'); }
    else if(e.t==='give'||e.t==='stay') sfx('pop');
    else if(e.t==='win'){ sfx('fanfare'); confetti(120); banner('win','CHIẾN THẮNG!',api.esc(S.seats[S.winner>=0?S.winner:0].name)+(S.winner===ME?' (bạn)':'')+' thắng cuộc'); }
    else if(e.t==='round') sfx('flip'); }

  const TIP={back:['Mặt sau lá bài','Lá úp trong chồng rút. Bạn không biết trước sẽ rút trúng lá nào.'],
    mx:['Thưởng ×2','Nhân đôi tổng điểm các lá số của bạn trong ván này (chưa tính thưởng +). Mỗi người chỉ có tác dụng một lá ×2.'],
    afreeze:['Đóng băng','Chọn một người chơi (kể cả bạn): người đó giữ nguyên điểm đang có và bị loại khỏi vòng này, không rút thêm nữa.'],
    aflip3:['Lật ba','Chọn một người chơi (kể cả bạn): người đó phải lật liên tiếp 3 lá. Nếu trùng số thì bùng ngay.'],
    asecond:['Cơ hội thứ hai','Giữ lại bên mình. Khi rút phải số trùng, lá này tự hủy để cứu bạn khỏi bùng (cả lá trùng cũng bị bỏ).']};
  function tipOf(tp){ if(TIP[tp]) return TIP[tp]; if(tp[0]==='m') return ['Thưởng +'+tp.slice(1),'Cộng thêm '+tp.slice(1)+' điểm vào điểm vòng này nếu bạn dừng an toàn. Lá thưởng không bao giờ gây bùng.'];
    const v=+tp.slice(1); return ['Lá số '+v, v===0?'Lá 0 chỉ có 1 lá, không cho điểm nhưng vẫn tính là một số khác nhau để tiến tới Lật 7.':'Cho '+v+' điểm. Có '+(v||1)+' lá số '+v+' trong bộ bài. Rút trúng số đã có trên bàn là bùng, mất hết điểm vòng này. Đủ 7 số khác nhau được thưởng +15.']; }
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
