/* ===================== THUNG LŨNG HÒA SẮC: GIAO DIỆN (bản 4) =====================
   Khung dựng một lần. Mỗi vùng chỉ vẽ lại khi nội dung vùng đó đổi, nên màn hình đứng yên khi không ai làm gì. */
const TLUI=(()=>{
  const A=TLART, VEC=A.icon('a');
  let api=null, root=null, Z={}, bd=null, cache={}, sel=0, pet=null, lin=null, dewPick=false, tab='cho', key='', khay='', lastFx=-1, pop=null, popHTML='', hidRes=false;
  const PARTS=[['suoi','Suối'],['rung','Rừng'],['nui','Dãy núi'],['ruong','Ruộng bậc thang'],['nha','Nhà'],['vat','Thú'],['linh','Linh thú'],['mua','Thẻ mùa'],['suong','Giọt sương']];
  const parts=S=>PARTS.filter(([k])=>S.opt.gon?!/^(linh|mua|suong)$/.test(k):k!=='mua'||S.opt.mua);
  const put=(k,h)=>{ if(cache[k]!==h){ cache[k]=h; Z[k].innerHTML=h; } };
  function build(){ const g=document.getElementById('tb-game'); g.innerHTML=`<div class="thl" id="thl"><div class="z-bar"></div><div class="z-raft"></div><div class="z-bd"><div class="bd"></div><div class="fl" aria-hidden="true"></div></div><div class="z-act"></div><div class="z-cards"><div class="z-tabs"></div><div class="z-mk"></div><div class="z-hd"></div></div></div><div class="tl-pop" id="tl-pop" hidden></div>`;
    root=g.querySelector('#thl'); ['bar','raft','bd','act','cards','tabs','mk','hd'].forEach(k=>{ Z[k]=root.querySelector('.z-'+k); }); Z.pop=g.querySelector('#tl-pop'); cache={}; popHTML=''; bd=A.board(root.querySelector('.bd'));
    root.addEventListener('click',onClick); Z.pop.addEventListener('click',onClick); }
  const nameOf=(S,i,ME)=>i===ME?'Bạn':api.esc(S.seats[i].name);
  function hint(S,ME,my,P){
    if(S.phase==='over') return 'Ván đã xong';
    if(!my) return `${api.esc(S.log[0]||'')}`;
    if(!S.took) return 'Lượt của bạn: chạm một bè để vớt 3 mảnh đất';
    if(dewPick) return 'Chọn loại đất muốn đổi thành';
    if(S.tray.length){ if(!S.tray.some(x=>TL.legal(P,x).length)) return P.dew>0?'Không còn chỗ đặt: đổi mảnh bằng sương hoặc bỏ':'Không còn chỗ đặt, đành bỏ các mảnh này'; return TL.legal(P,S.tray[sel]).length?`Chạm ô sáng để đặt ${TL_CN[S.tray[sel]]}`:`Chưa có chỗ cho ${TL_CN[S.tray[sel]]}, chọn mảnh khác`; }
    if(lin!=null) return `Chạm ô sáng để mời ${TL_LINH[lin].name}`;
    if(pet!=null&&P.hand[pet]) return `Chạm ô sáng để mời ${TL_ANIMALS[P.hand[pet].id].name} về ở`;
    if(P.hand.some((_,i)=>TL.spotsFor(P,i).length)) return 'Có thú muốn về ở: chạm ô sáng';
    if(!TL.linhWhy(S,P)&&S.linh.some(i=>TL.linhSpots(P,i).length)) return 'Bạn mời được linh thú: bấm Linh thú';
    return TL.canCard(S,P)?'Có thể nhận 1 thẻ thú, rồi kết thúc lượt':'Xong rồi thì kết thúc lượt'; }
  function hlFor(S,P,my){ const h={}; if(!my||!S.took||dewPick) return h;
    if(S.tray.length&&pet==null){ TL.legal(P,S.tray[sel]).forEach(k=>h[k]=1); return h; }
    if(lin!=null){ TL.linhSpots(P,lin).forEach(k=>h[k]=1); return h; }
    (pet!=null?[pet]:P.hand.map((_,i)=>i)).forEach(i=>TL.spotsFor(P,i).forEach(k=>h[k]=1)); return h; }
  function render(S,ME,API){
    api=API; if(!root||!root.isConnected) build(); window.__TS=S;
    const V=ME>=0&&S.P[ME]?ME:S.turn, my=S.phase==='play'&&S.turn===ME, P=S.P[V], sc=S.P.map(p=>TL.score(p));
    const nk=S.turns+':'+S.turn+':'+S.phase; if(nk!==key){ key=nk; sel=0; pet=null; lin=null; dewPick=false; if(S.phase==='play') hidRes=false; }
    if(sel>=S.tray.length) sel=Math.max(0,S.tray.length-1);
    /* khay vừa đổi mà mảnh đang chọn chưa có chỗ (như Ngói ở lượt đầu): tự chuyển sang mảnh đặt được để có ô sáng */
    const nkh=S.turns+':'+S.tray.join(''); if(nkh!==khay){ khay=nkh; if(my&&S.tray.length&&!TL.legal(P,S.tray[sel]).length){ const j=S.tray.findIndex(x=>TL.legal(P,x).length); if(j>=0) sel=j; } }
    if(pet!=null&&(!P.hand[pet]||!TL.spotsFor(P,pet).length)) pet=null; if(!S.tray.length||!P.dew) dewPick=false;
    if(lin!=null&&(!my||S.tray.length||TL.linhWhy(S,P)||S.linh.indexOf(lin)<0||!TL.linhSpots(P,lin).length)) lin=null;
    let fresh=null; if(S.fx&&S.fx.n!==lastFx){ const first=lastFx<0; lastFx=S.fx.n; if(!first){ if((S.fx.t==='place'||S.fx.t==='pet')&&S.fx.seat===V) fresh=S.fx.hex; sound(S.fx); } }
    root.classList.toggle('my',my); const gon=!!S.opt.gon; root.classList.toggle('gon',gon); root.dataset.tab=tab;
    // thanh trên: mùa, lượt, điểm từng người
    const m=TL.season(S.round), goal=S.opt.mua?TL_SEASONS[S.mua[m]]:null;
    put('bar',`${gon?`<button type="button" class="ss lg" data-diem="1" aria-label="Cách tính điểm"><b>${S.phase==='over'?'Hết ván':'Lượt '+S.round+'/'+TL.ROUNDS}</b><span class="hoi">?</span></button>`:`<button type="button" class="ss m${m}" data-season="1"><b>Mùa ${TL_MUA[m]}</b><span>${S.phase==='over'?'hết ván':'lượt '+S.round+'/'+TL.ROUNDS}</span>${goal?`<em>${goal.name}</em>`:''}</button>`}<div class="pls p${S.seats.length}">${S.seats.map((p,i)=>`<button type="button" class="pl ${S.turn===i&&S.phase==='play'?'turn':''}" data-view="${i}" title="Xem thung lũng"><i style="background:${p.color||'#888'}">${api.esc((i===ME?'B':String(p.name||'?').trim()[0]||'?').toUpperCase())}</i><span class="nm">${nameOf(S,i,ME)}</span><b>${sc[i].total}</b></button>`).join('')}</div>`);
    // bè trên sông
    put('raft',`<h4>Bè<span> trên sông</span></h4><div class="rs">${S.rafts.map((r,i)=>r?`<button type="button" class="rw ${my&&!S.took?'go':''}" data-slot="${i}" ${my&&!S.took?'':'disabled'} aria-label="Bè ${i+1}: ${r.p.map(x=>TL_CN[x]).join(', ')}${r.d?', '+r.d+' giọt sương':''}">${A.raft(r)}${r.d?`<span class="dw">${A.drop}${r.d}</span>`:''}</button>`:'<div class="rw em"></div>').join('')}</div>`);
    // bàn chơi
    const hl=hlFor(S,P,my); bd.sync(P,hl,fresh);
    if(fresh&&S.fx.t==='pet') floatUp(fresh,'+'+S.fx.g);
    // hàng thao tác: lời nhắc + mảnh đang cầm + nút
    const slots=[0,1,2].map(i=>my&&S.tray[i]?`<button type="button" class="tr ${i===sel&&pet==null?'on':''}" data-tray="${i}" aria-label="${TL_CN[S.tray[i]]}">${A.tok(S.tray[i])}</button>`:'<span class="tr no"></span>').join('');
    const stuck=my&&S.tray.length&&!S.tray.some(x=>TL.legal(P,x).length);
    const tray=dewPick?TL_COL.map(c=>`<button type="button" class="tr" data-to="${c}" ${c===S.tray[sel]?'disabled':''} aria-label="Đổi thành ${TL_CN[c]}">${A.tok(c)}</button>`).join(''):slots;
    put('act',`<div class="hint" role="status">${hint(S,ME,my,P)}</div><div class="row"><div class="tray ${dewPick?'dk':''}">${tray}</div><div class="bts">
      <button type="button" class="tb ic2" data-undo="1" ${my&&S.hist.length?'':'disabled'} aria-label="Hoàn tác" title="Hoàn tác"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 4 11l5 5"/><path d="M4 11h10a6 6 0 0 1 0 12h-2" transform="translate(0 -2)"/></svg></button>
      ${gon?'':`<button type="button" class="tb dewb ${dewPick?'on':''}" data-dew="1" ${my&&TL.canDew(S,P)?'':'disabled'} title="Dùng 1 giọt sương đổi mảnh đang chọn">${A.drop}<span>${P.dew}</span></button>`}
      ${stuck?'<button type="button" class="tb pri" data-drop="1">Bỏ mảnh</button>':`<button type="button" class="tb pri" data-end="1" ${my&&S.took&&!S.tray.length?'':'disabled'}>Kết thúc lượt</button>`}</div></div>`);
    // thẻ thú
    const moi=my&&!TL.linhWhy(S,P)&&S.linh.some(i=>TL.linhSpots(P,i).length), LB=gon?'':`<button type="button" class="lb ${moi?'go':''}" data-linh="1">Linh thú</button>`;
    put('tabs',`<button type="button" class="tab" data-tab="cho">Thú tìm chỗ ở</button><button type="button" class="tab" data-tab="toi">Của bạn ${P.hand.length}/${TL.HAND}</button>${LB}`);
    const can=my&&TL.canCard(S,P);
    put('mk',`<div class="hh"><h4>Thú tìm chỗ ở <small>còn ${S.deck.length} thẻ</small></h4>${LB}</div><div class="cs">${S.river.map((c,i)=>A.card(c,{attr:`data-card="${i}"`,cls:can?'can':''})).join('')}</div>`);
    put('hd',`<h4>${ME>=0?'Thẻ của bạn':'Thẻ của '+api.esc(S.seats[V].name)} <small>${P.hand.length}/${TL.HAND}${P.done.length?' · đủ đàn '+P.done.length:''}</small></h4><div class="cs">${[0,1,2].map(i=>P.hand[i]?A.card(P.hand[i],{attr:`data-hand="${i}"`,cls:(my&&S.took&&TL.spotsFor(P,i).length?'can ':'')+(pet===i?'sel':'')}):'<div class="hc no"><span>Chỗ trống</span></div>').join('')}</div>`);
    if(S.phase==='over'&&!hidRes&&!pop) pop={t:'res'}; if(S.phase!=='over'&&pop&&pop.t==='res') pop=null;
    drawPop(S,ME,my,P,sc); }
  /* ---- bảng nổi: luôn có nút đóng ---- */
  function drawPop(S,ME,my,P,sc){ let h=''; const X='<button type="button" class="tb" data-close="1">Đóng</button>', T=(q)=>`<div class="pp ${q||''}">`;
    if(pop){ if(pop.t==='card'||pop.t==='hand'){ const cd=pop.t==='card'?S.river[pop.i]:P.hand[pop.i]; if(!cd||cd.id!==pop.id) pop=null; else { const a=TL_ANIMALS[cd.id], ok=pop.t==='card'&&my&&TL.canCard(S,P), no=pop.t==='card'&&my&&!ok?(S.tookCard?'Lượt này bạn đã nhận 1 thẻ.':'Bạn đang giữ đủ 3 thẻ.'):'';
          h=T('pc')+A.card(cd,{cls:'big'})+`<div class="tx"><h3>${a.name}</h3><p>Đứng trên ${tlCodeName(a.on)}${/[123]/.test(a.on)&&a.on[1]!=='1'&&a.on[1]!=='3'?' trở lên':''}.</p><p>Kề bên có ${[...new Set(a.near)].map(c=>a.near.filter(x=>x===c).length+' '+tlCodeName(c)+(c[1]==='2'?' trở lên':'')).join(' và ')}${a.near.length>1?', mỗi thứ ở một ô riêng':''}.</p>${a.xa?`<p>Không được kề ${tlXa(a.xa)}.</p>`:''}<p>${a.s.map((v,i)=>`${i+1} con được ${v} điểm`).join(', ')}.</p>${pop.t==='hand'?`<p class="nt">${TL.spotsFor(P,pop.i).length?'Đã có chỗ ở, chạm ô sáng trên bàn.':TL.why(P,pop.i)==='on'?'Chưa có ô '+tlCodeName(a.on)+' nào trống thú.':TL.why(P,pop.i)==='xa'?'Có ô đủ cảnh nhưng lại kề '+tlXa(a.xa)+'.':'Có ô đứng được nhưng xung quanh còn thiếu.'}</p>`:no?`<p class="nt">${no}</p>`:''}<div class="bt">${ok?`<button type="button" class="tb pri" data-get="${pop.i}">Nhận thẻ này</button>`:''}${pop.t==='card'&&my&&TL.canSwap(S,P)?`<button type="button" class="tb" data-swap="1">${A.drop} Đổi cả hàng thẻ</button>`:''}${X}</div></div></div>`; } }
      else if(pop.t==='view'&&S.P[pop.i]){ const q=S.P[pop.i], s=sc[pop.i]; h=T('pv')+`<h3>Thung lũng của ${nameOf(S,pop.i,ME)}: ${s.total} điểm</h3><div class="vw"><div class="bd sm"></div><div class="vr"><table>${parts(S).map(([k,n])=>`<tr><td>${n}</td><td>${s[k]}</td></tr>`).join('')}</table><div class="cs">${q.hand.map(c=>A.card(c)).join('')}</div></div></div><div class="bt">${X}</div></div>`; }
      else if(pop.t==='linh'){ const w=TL.linhWhy(S,P), msg=my?({co:'Mỗi người chỉ mời 1 linh thú.',dan:'Cho 1 thẻ thú đủ đàn trước, rồi bạn mời được 1 linh thú.',het:'Đã hết linh thú.',be:'Bạn mời được 1 linh thú, vớt bè và đặt đất xong thì mời.'}[w]||(S.tray.length?'Bạn mời được 1 linh thú, đặt hết đất đã nhé.':'Bạn mời được 1 linh thú, chọn một con bên dưới.')):'Đủ 1 đàn thú thì mời được 1 linh thú, mỗi người 1 con.';
        h=T('pl2')+`<h3>Linh thú</h3><p class="nt">${msg}</p><ul class="ll">${S.linh.map(id=>[id,my&&!w&&!S.tray.length?TL.linhSpots(P,id).length:-1]).sort((x,y)=>(y[1]>0)-(x[1]>0)).map(([id,n])=>{ return A.linh(id,n>0?`<button type="button" class="tb pri" data-moi="${id}">Mời</button>`:n===0?'<em>Chưa có ô</em>':''); }).join('')}${S.P.map((q,i)=>q.linh?A.linh(q.linh.id,`<b>${nameOf(S,i,ME)}</b><em>${sc[i].linh} điểm</em>`,'own'):'').join('')}</ul><div class="bt">${X}</div></div>`; }
      else if(pop.t==='diem'){ const s=sc[ME>=0?ME:S.turn], r=(c,n,d,v)=>`<li>${c}<span><b>${n}</b>${d}</span><em>${v}</em></li>`;
        h=T('pd')+`<h3>Cách tính điểm</h3><ul class="dl">${r(A.icon('t3'),'Cây','Cao 1, 2, 3: được 1, 3, 6',s.rung)}${r(A.icon('y3'),'Ruộng','Cao 1, 2, 3: được 1, 3, 5',s.ruong)}${r(A.icon('g3'),'Núi','Dãy từ 2 ô: số ô x đỉnh cao nhất',s.nui)}${r(A.icon('b'),'Suối','Ô nối đầu nguồn: 2. Tới cửa sông: thêm 5',s.suoi)}${r(A.icon('r'),'Nhà','Quanh nhà 2, 3, 4 loại cảnh: 2, 4, 7',s.nha)}${r(VEC,'Thú','Số cuối cùng đã tô trên mỗi lá',s.vat)}</ul><p class="tg2">Bạn đang có <b>${s.total}</b> điểm</p><div class="bt">${X}</div></div>`; }
      else if(pop.t==='season'){ const cur=TL.season(S.round); h=T()+`<h3>Bốn mùa trong ván</h3><p>Ván dài 12 lượt, mỗi mùa 3 lượt.</p><ul class="sl">${TL_MUA.map((n,i)=>`<li class="${i===cur&&S.phase==='play'?'on':''}"><b>${n}</b><span>${S.opt.mua?TL_SEASONS[S.mua[i]].name+': '+TL_SEASONS[S.mua[i]].d+'.':'Lượt '+(i*3+1)+' đến '+(i*3+3)}</span>${S.opt.mua&&ME>=0?`<em>${S.P[ME].mua[i]!=null?'+'+S.P[ME].mua[i]:'đang có '+TL.seasonScore(S.P[ME],S.mua[i])}</em>`:''}</li>`).join('')}</ul><div class="bt">${X}</div></div>`; }
      else if(pop.t==='res'&&S.phase==='over'){ const R=S.seats.map((p,i)=>({p,i,s:sc[i]})).sort((a,b)=>S.winners.includes(b.i)-S.winners.includes(a.i)||b.s.total-a.s.total);
        h=T('pr')+`<h3>${S.winners.length>1?S.winners.map(i=>nameOf(S,i,ME)).join(' và ')+' hòa nhau!':nameOf(S,S.winner,ME)+' thắng!'}</h3><div class="ov"><table><tr><th></th>${R.map(r=>`<th>${nameOf(S,r.i,ME)}</th>`).join('')}</tr>${parts(S).map(([k,n])=>`<tr><td>${n}</td>${R.map(r=>`<td>${r.s[k]}</td>`).join('')}</tr>`).join('')}<tr class="tt"><td>Tổng</td>${R.map(r=>`<td>${r.s.total}</td>`).join('')}</tr></table></div><div class="bt">${api.mode()!=='client'?'<button type="button" class="tb pri" data-again="1">Chơi ván mới</button>':'<span class="nt">Chờ chủ phòng mở ván mới</span>'}<button type="button" class="tb" data-close="1">Xem bàn chơi</button></div></div>`; }
      else pop=null; }
    if(h!==popHTML){ popHTML=h; Z.pop.innerHTML=h; Z.pop.hidden=!h; }
    if(pop&&pop.t==='view'){ const el=Z.pop.querySelector('.bd'); if(el){ if(!el._b) el._b=A.board(el,1); el._b.sync(S.P[pop.i]); } } }
  function floatUp(k,t){ const c=bd.cell(k), f=root.querySelector('.fl'); if(!c) return; const e=document.createElement('b'), r=c.getBoundingClientRect(), q=f.getBoundingClientRect(); e.textContent=t; e.style.left=(r.left+r.width/2-q.left)+'px'; e.style.top=(r.top+r.height*.3-q.top)+'px'; f.appendChild(e); setTimeout(()=>e.remove(),1100); }
  function sound(f){ try{ if(typeof SFX==='undefined') return; const t=f.t; if(t==='take') SFX.clack(2); else if(t==='place') SFX.stone(); else if(t==='pet'){ SFX.tone(660,.12,{type:'triangle',vol:.18}); SFX.tone(990,.18,{type:'triangle',vol:.14,at:.09}); } else if(t==='card'||t==='swap') SFX.draw(); }catch(e){} }
  function onClick(e){ const S=window.__TS; if(!S||!api) return; const ME=api.me(), my=S.phase==='play'&&S.turn===ME, P=S.P[ME]; const b=e.target.closest('button'), re=()=>render(S,ME,api);
    if(!b){ if(e.target===Z.pop){ if(pop&&pop.t==='res') hidRes=true; pop=null; re(); } return; } if(b.disabled) return; const d=b.dataset;
    if('close' in d){ if(pop&&pop.t==='res') hidRes=true; pop=null; re(); return; }
    if('again' in d){ pop=null; hidRes=false; api.rematch(); return; }
    if('tab' in d){ tab=d.tab; re(); return; }
    if('diem' in d){ pop={t:'diem'}; re(); return; }
    if('season' in d){ pop={t:'season'}; re(); return; }
    if('linh' in d){ pop={t:'linh'}; re(); return; }
    if('view' in d){ if(S.phase==='over'){ hidRes=true; } pop={t:'view',i:+d.view}; re(); return; }
    if('card' in d){ const i=+d.card; pop={t:'card',i,id:S.river[i].id}; re(); return; }
    if('hand' in d){ const i=+d.hand, V=ME>=0?ME:S.turn, h=S.P[V].hand[i]; if(!h) return; if(my&&S.took&&TL.spotsFor(P,i).length){ pet=pet===i?null:i; lin=null; dewPick=false; re(); } else { pop={t:'hand',i,id:h.id}; re(); } return; }
    if(!my) return;
    if('moi' in d){ lin=+d.moi; pet=null; dewPick=false; pop=null; re(); return; }
    if('slot' in d){ api.act({t:'take',slot:+d.slot}); return; }
    if('get' in d){ const i=+d.get; pop=null; tab='toi'; api.act({t:'card',i}); return; }
    if('swap' in d){ pop=null; api.act({t:'swap'}); return; }
    if('tray' in d){ sel=+d.tray; pet=null; re(); return; }
    if('dew' in d){ dewPick=!dewPick; pet=null; re(); return; }
    if('to' in d){ dewPick=false; api.act({t:'dew',i:sel,c:d.to}); return; }
    if('undo' in d){ if(lin!=null){ lin=null; re(); return; } pet=null; api.act({t:'undo'}); return; }
    if('drop' in d){ api.act({t:'drop',force:1}); return; }
    if('end' in d){ api.act({t:'end'}); return; }
    if('hex' in d) hexTap(S,P,d.hex); }
  function hexTap(S,P,k){
    if(!S.took){ api.toast('Vớt một bè trước đã'); return; }
    if(lin!=null){ const id=lin; if(TL.linhSpots(P,id).includes(k)){ lin=null; api.act({t:'linh',id,hex:k}); } else api.toast(TL_LINH[id].name+' cần đứng trên '+tlCodeName(TL_LINH[id].on)+' chưa có thú'); return; }
    if(S.tray.length&&pet==null&&!dewPick){ if(TL.canPlace(P,k,S.tray[sel])) api.act({t:'place',i:sel,hex:k}); else api.toast(P.board[k].a!=null?'Ô này đã có thú ở, không xây thêm được':'Không đặt '+TL_CN[S.tray[sel]]+' vào ô này được'); return; }
    const L=(pet!=null?[pet]:P.hand.map((_,i)=>i)).filter(i=>TL.spotsFor(P,i).includes(k));
    if(L.length===1){ pet=null; api.act({t:'pet',h:L[0],hex:k}); } else if(L.length>1){ tab='toi'; render(S,api.me(),api); api.toast('Ô này hợp với nhiều thú, chạm thẻ muốn mời trước'); } }
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&pop&&api){ if(pop.t==='res') hidRes=true; pop=null; render(window.__TS,api.me(),api); } });
  return {render,tickView(){}};
})();

/* ========== TIẾNG +ĐIỂM KHI LÊN ĐIỂM (score-up dùng chung) ========== */
(function(){
  let last=null; const r=TLUI.render;
  TLUI.render=function(S,ME,api){ try{ const v=ME>=0&&S.P[ME]?TL.score(S.P[ME]).total:null; if(v!=null){ if(last!=null&&v>last&&typeof SFX!=='undefined'&&SFX.score&&SFX.ok&&SFX.ok()) SFX.score({vol:.8}); last=v; } }catch(e){} return r.apply(this,arguments); };
})();
