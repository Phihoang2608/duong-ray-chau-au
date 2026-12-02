/* ĐƯỜNG MÒN BỐN MÙA — giao diện */
const DMUI=(()=>{
  const A=DMART; let root=null, api=null, S0=null, ME0=-1;
  let _pf=[], selH=null, pick={}, get={}, lastKey='', lastFx=0, showLog=false, viewP=null;
  const $=s=>document.querySelector(s);
  const K=['F','M','S','W','A'];
  const sum=o=>K.reduce((s,k)=>s+(+o[k]||0),0);
  function render(S,ME,API){ api=API; S0=S; ME0=ME;
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="dm" id="dm"></div>'; root=$('#dm'); root.addEventListener('click',onClick); }
    const esc=API.esc, P=ME>=0?S.P[ME]:null, myTurn=S.phase==='play'&&S.turn===ME, E=S.trail.length-1;
    const key=S.phase+':'+S.turns+':'+S.turn+':'+(S.pend?S.pend.k:''); if(key!==lastKey){ lastKey=key; pick={}; get={}; selH=null; }
    sound(S,ME);
    const moves=myTurn&&!S.pend?DM.legalMoves(S,ME):[];
    if(myTurn&&!S.pend){ if(selH==null||!moves.some(m=>m.h===selH)){ const hs=[...new Set(moves.map(m=>m.h))].sort((a,b)=>P.h[a]-P.h[b]); selH=hs.length?hs[0]:null; } }
    const dest=moves.filter(m=>m.h===selH);
    const riverT=myTurn&&S.pend&&S.pend.k==='river'?DM.copyTargets(S,ME,S.pend.pos).filter(i=>DM.copyOk(S,ME,i,DM.tokN(P))):[];
    const sc=S.P.map((p,i)=>DM.score(S,i,S.phase==='over'));
    let h='';
    /* ---- người chơi ---- */
    h+=`<div class="dm-top"><div class="pls">${S.seats.map((s,i)=>{ const q=S.P[i]; const done=q.h[0]>=E&&q.h[1]>=E; return `<button class="pl ${S.turn===i&&S.phase==='play'?'turn':''} ${i===ME?'me':''} ${done&&S.phase==='play'?'done':''}" data-view="${i}">
      <span class="dot" style="background:${s.color||'#888'}"></span><b>${esc(i===ME?'Bạn':s.name)}</b><span class="sc">${sc[i].total}<small>đ</small></span>
      <span class="mini">${A.tok('P',14)}${q.ph} · <svg width="14" height="14" viewBox="0 0 16 16"><path d="M1 14 L6 5 L9 10 L11 7 L15 14 Z" fill="#2f5d3a"/></svg>${q.parks.length} · ${DM.tokN(q)}/12</span>${S.first===i?`<i class="fm" title="Người đi đầu">${A.firstMark(16)}</i>`:''}${S.cam===i?`<i class="cm" title="Giữ máy ảnh">${A.camera(16)}</i>`:''}</button>`; }).join('')}</div>
      <div class="dm-season"><span class="sn">Mùa ${S.sIdx+1}/4</span>${A.seasonCard(S.season)}</div></div>`;
    /* ---- lời nhắc ---- */
    h+=`<div class="dm-hint ${myTurn||(S.phase==='year'&&P&&P.year==null)||(S.phase==='camphoto'&&S.cam===ME)?'mine':''}">${hint(S,ME,P,moves)}</div>`;
    /* ---- đường mòn ---- */
    h+=`<div class="dm-trail-wrap"><div class="dm-trail" id="dmTrail">${S.trail.map((k,i)=>{
      const hk=[]; S.P.forEach((q,pi)=>q.h.forEach((x,hi)=>{ if(x===i) hk.push(`<span class="hkw ${pi===ME&&myTurn&&!S.pend&&moves.some(m=>m.h===hi)?'pickable':''} ${pi===ME&&hi===selH&&myTurn&&!S.pend?'sel':''}" ${pi===ME&&myTurn&&!S.pend?`data-hiker="${hi}"`:''}>${A.hiker(S.seats[pi].color||'#888',i===0||i===E?20:24)}</span>`); }));
      const d=dest.find(m=>m.to===i); const cls=(d?'go':'')+(d&&d.fire?' fire':'')+(riverT.includes(i)?' go copy':'')+(myTurn&&S.pend&&S.pend.k==='river'&&S.pend.pos===i?' here':'');
      return A.site(k,{cls,attr:d?`data-to="${i}"`:riverT.includes(i)?`data-copy="${i}"`:'',wx:S.wx[i],hk:hk.join(''),adv:DM_ADV.includes(k)}); }).join('')}</div></div>`;
    if(myTurn&&!S.pend){ const hs=[...new Set(moves.map(m=>m.h))]; if(hs.length>1) h+=`<div class="dm-hsel">Chọn người leo núi: ${hs.map(x=>`<button class="hb ${x===selH?'on':''}" data-hiker="${x}">${A.hiker(S.seats[ME].color,18)} Người ${x+1} <small>(ở ${S.trail[P.h[x]]==='dau'?'Đầu đường':DM_SITE_N[S.trail[P.h[x]]]})</small></button>`).join('')}<span class="fire-st">${A.fire(P.fire,20)} Lửa trại ${P.fire?'còn cháy':'đã tắt'}</span></div>`; }
    /* ---- bảng hành động ---- */
    h+=sheet(S,ME,P,myTurn);
    /* ---- bàn chung ---- */
    const act=myTurn&&S.pend&&S.pend.k==='act';
    h+=`<div class="dm-board"><section class="pn parks"><h4>Vườn quốc gia <small>${S.pdeck.length} lá úp</small></h4><div class="row">${S.pvis.map((pid,i)=>{
        const can=act&&P&&DM.canVisit(S,P,pid,false); const foot=act?`<div class="pk-act">${can?`<button class="b go" data-visit="board:${i}">Thăm</button>`:''}<button class="b" data-reserve="board:${i}">Giữ chỗ</button></div>`:'';
        return A.parkCard(pid,{cls:(can?'can':'')+(act?' actv':''),foot,rain:S.prain[pid]}); }).join('')}${act&&S.pdeck.length?`<div class="deckwrap">${A.cardBack('Lá úp',S.pdeck.length)}<button class="b" data-reserve="deck:0">Giữ chỗ lá úp</button></div>`:A.cardBack('Chồng vườn',S.pdeck.length)}</div></section>
      <section class="pn gears"><h4>Đồ dùng <small>trả bằng ${A.tok('S',14)}</small></h4><div class="row">${S.gvis.map((gid,i)=>{ const c=DM.gearCost(S,ME,gid,act&&S.pend.where==='end'); const can=act&&P&&P.t.S>=c;
        return A.gear(gid,{cls:can?'can':'',cost:act?c:null,foot:act?`<button class="b ${can?'go':''}" data-gear="${i}" ${can?'':'disabled'}>Mua (${c} Nắng)</button>`:''}); }).join('')}</div>
        <div class="chips"><span>${A.camera(22)} Máy ảnh: <b>${esc(S.cam===ME?'Bạn':S.seats[S.cam].name)}</b></span><span>${A.firstMark(22)} Người đi đầu: <b>${esc(S.first===ME?'Bạn':S.seats[S.first].name)}</b></span><span>Bình nước còn <b>${S.cdeck.length}</b></span></div></section></div>`;
    /* ---- khu của tôi / người đang xem ---- */
    const vi=viewP!=null&&viewP!==ME?viewP:ME; if(vi>=0) h+=area(S,vi,ME,myTurn);
    /* ---- nhật ký ---- */
    h+=`<div class="dm-log"><button class="b sm" data-log>${showLog?'Ẩn':'Xem'} nhật ký</button>${(showLog?S.log.slice(0,30):S.log.slice(0,3)).map(l=>`<p>${esc(l)}</p>`).join('')}</div>`;
    /* ---- chọn thẻ Năm ---- */
    if(S.phase==='year'&&P&&P.year==null) h+=`<div class="dm-ov"><div class="bx"><h3>Chọn mục tiêu của năm</h3><p>Giữ bí mật đến cuối game. Đạt mục tiêu sẽ được cộng điểm.</p><div class="yrs">${P.yopts.map(y=>A.yearCard(y,{cls:'pick',attr:`data-year="${y}"`})).join('')}</div></div></div>`;
    /* ---- kết quả ---- */
    if(S.phase==='over'){ const rows=S.seats.map((s,i)=>({s,i,c:DM.score(S,i,true)})).sort((a,b)=>b.c.total-a.c.total);
      h+=`<div class="dm-ov"><div class="bx res"><h3>${esc(S.seats[S.winner].name)} thắng!</h3><table><tr><th></th><th>Vườn</th><th>Ảnh</th><th>Thẻ Năm</th><th>Đi đầu</th><th>Tổng</th></tr>${rows.map(r=>`<tr class="${r.i===ME?'me':''}"><td><span class="rdot" style="background:${r.s.color}"></span>${esc(r.i===ME?'Bạn':r.s.name)}<small>${S.P[r.i].year!=null?DM_YEARS[S.P[r.i].year].name:''}</small></td><td>${r.c.parks}</td><td>${r.c.photos}</td><td>${r.c.year}</td><td>${r.c.first}</td><td><b>${r.c.total}</b></td></tr>`).join('')}</table>
        ${API.mode()!=='client'?'<button class="b big go" data-again>Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới…</p>'}</div></div>`; }
    root.innerHTML=h; _pf=(S.P[ME]&&S.P[ME].fill||[]).slice();
    // cuộn đường mòn tới chỗ người leo núi
    const tr=$('#dmTrail'); if(tr){ const t=tr.querySelector('.st.go')||tr.querySelector('.hkw.sel'); if(t&&tr.scrollWidth>tr.clientWidth){ const el=t.closest('.st')||t; const x=el.offsetLeft-tr.clientWidth/3; if(Math.abs(tr.scrollLeft-x)>40) tr.scrollLeft=x; } }
  }
  function hint(S,ME,P,moves){ const E=S.trail.length-1;
    if(S.phase==='over') return 'Ván đã kết thúc.';
    if(S.phase==='year') return P&&P.year==null?'Chọn 1 thẻ Năm làm mục tiêu bí mật.':'Chờ mọi người chọn thẻ Năm…';
    if(S.phase==='camphoto') return S.cam===ME?'Hết mùa! Bạn giữ Máy ảnh: được chụp thêm 1 ảnh với giá 1 token.':'Hết mùa — chờ người giữ Máy ảnh chụp ảnh…';
    if(S.turn!==ME) return 'Lượt của <b>'+api.esc(S.seats[S.turn].name)+'</b>.';
    const pd=S.pend; if(!pd){ if(!moves.length) return 'Không còn nước đi.'; const forced=moves.every(m=>m.to===E); return forced?'Bạn là người cuối cùng trên đường: đi thẳng tới Cuối đường.':'Lượt của bạn: chạm một <b>điểm sáng</b> trên đường mòn để đi tới. Không được đi lùi. Điểm đã có người chỉ vào được khi dùng lửa trại.'; }
    return {vista:'Điểm ngắm cảnh: rút Bình nước hoặc chụp ảnh.',pay:'Chọn 1 token để đổi lấy Hoang dã.',lodge:'Nhà nghỉ: chọn token đưa ra và 2 token muốn nhận.',river:'Bến sông: chạm 1 điểm đang có người để làm lại hành động của điểm đó.',act:pd.where==='end'?'Cuối đường: chọn 1 hành động.':'Đài quan sát: giữ chỗ / thăm 1 Vườn, hoặc mua 1 Đồ dùng.',can:'Bạn vừa nhận Nước: có thể đổ vào bình để nhận thưởng.'}[pd.k]||''; }
  function picker(P,n,opts){ opts=opts||{}; const left=n-sum(pick);
    return `<div class="pick"><div class="have">${K.filter(k=>!(opts.noA&&k==='A')).map(k=>{ const av=P.t[k]-(pick[k]||0); return `<button class="tkb" data-pk="${k}" ${av>0&&left>0?'':'disabled'}>${A.tok(k,26)}<small>${av}</small></button>`; }).join('')}</div>
      <div class="chosen">Đã chọn ${sum(pick)}/${n}: ${K.map(k=>Array.from({length:pick[k]||0},()=>`<button class="tkc" data-unpk="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div></div>`; }
  function sheet(S,ME,P,myTurn){
    if(S.phase==='camphoto'&&S.cam===ME){ return `<div class="dm-sheet"><h4>${A.camera(24)} Ảnh cuối mùa</h4>${DM.tokN(P)?picker(P,1)+`<div class="btns"><button class="b go" data-pay="1" ${sum(pick)===1?'':'disabled'}>Chụp 1 ảnh</button><button class="b" data-skip>Bỏ qua</button></div>`:'<div class="btns"><button class="b" data-skip>Bỏ qua (không có token)</button></div>'}</div>`; }
    if(!myTurn||!S.pend) return ''; const pd=S.pend;
    if(pd.k==='vista'){ const n=DM.photoCost(S,P,ME); const canP=DM.tokN(P)>=n;
      return `<div class="dm-sheet"><h4>Điểm ngắm cảnh</h4><div class="btns"><button class="b go" data-can ${S.cdeck.length?'':'disabled'}>Rút 1 Bình nước</button></div>${canP?`<p>Hoặc trả ${n} token để chụp 1 ảnh và lấy Máy ảnh:</p>`+picker(P,n)+`<div class="btns"><button class="b go" data-vphoto="${n}" ${sum(pick)===n?'':'disabled'}>Chụp ảnh</button></div>`:''}</div>`; }
    if(pd.k==='pay') return `<div class="dm-sheet"><h4>Bãi thú hoang</h4><p>Đưa 1 token để nhận ${A.tok('A',20)}</p>${picker(P,1)}<div class="btns"><button class="b go" data-pay="1" ${sum(pick)===1?'':'disabled'}>Đổi</button></div></div>`;
    if(pd.k==='lodge'){ const gs=K.filter(k=>k!=='A'&&!(pick[k]>0)); const gl=sum(get);
      return `<div class="dm-sheet"><h4>Nhà nghỉ</h4><p>1. Chọn ${pd.n} token đưa ra:</p>${picker(P,pd.n)}<p>2. Chọn 2 token muốn nhận (khác loại đã đưa, không lấy Hoang dã):</p>
        <div class="have">${gs.map(k=>`<button class="tkb" data-get="${k}" ${gl<2?'':'disabled'}>${A.tok(k,26)}</button>`).join('')}</div><div class="chosen">Nhận: ${K.map(k=>Array.from({length:get[k]||0},()=>`<button class="tkc" data-unget="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div>
        <div class="btns"><button class="b go" data-lodge ${sum(pick)===pd.n&&gl===2?'':'disabled'}>Đổi</button></div></div>`; }
    if(pd.k==='river') return `<div class="dm-sheet"><h4>Bến sông</h4><p>Đã trả 1 Nước. Chạm vào 1 điểm đang có người (viền sáng) trên đường mòn để làm lại hành động của điểm đó.</p><div class="btns"><button class="b" data-rskip>Bỏ qua (lấy lại Nước)</button></div></div>`;
    if(pd.k==='act'){ const end=pd.where==='end'; const n=DM.photoCost(S,P,ME);
      const resv=P.res.map((pid,i)=>DM.canVisit(S,P,pid,true)?`<button class="b go" data-visit="res:${i}">Thăm ${DM_PARKS[pid].name}</button>`:'').join('');
      return `<div class="dm-sheet"><h4>${end?'Cuối đường':'Đài quan sát'}</h4><p>Chạm nút <b>Thăm</b> / <b>Giữ chỗ</b> dưới thẻ Vườn, hoặc <b>Mua</b> dưới Đồ dùng.${end&&!S.fhTaken?' Người đầu tiên giữ chỗ ở Cuối đường mùa này được thẻ <b>Người đi đầu</b> (+1 điểm, đi trước mùa sau).':''}</p>${resv?`<div class="btns">${resv}</div>`:''}
        ${end&&DM.tokN(P)>=n?`<details ${sum(pick)?'open':''}><summary>Chụp 1 ảnh (trả ${n} token)</summary>${picker(P,n)}<div class="btns"><button class="b go" data-ephoto="${n}" ${sum(pick)===n?'':'disabled'}>Chụp ảnh</button></div></details>`:''}
        <div class="btns"><button class="b" data-pass>Bỏ qua</button></div></div>`; }
    if(pd.k==='can') return `<div class="dm-sheet"><h4>Đổ nước vào bình</h4><div class="cans">${P.cans.map((c,i)=>P.fill[i]?'':A.canteen(c,false,{cls:'can',attr:`data-fill="${i}"`})).join('')}</div><div class="btns"><button class="b" data-done>Không đổ, xong lượt</button></div></div>`;
    return ''; }
  function area(S,i,ME,myTurn){ const P=S.P[i], esc=api.esc, mine=i===ME, sy=DM.syms(P);
    return `<div class="dm-me ${mine?'':'other'}"><h4>${mine?'Khu của bạn':'Khu của '+esc(S.seats[i].name)} ${!mine?'<button class="b sm" data-view="'+ME+'">Về khu của bạn</button>':''}</h4>
      <div class="me-row"><div class="toks">${K.map(k=>`<span class="tkn">${A.tok(k,30)}<b>${P.t[k]}</b></span>`).join('')}<span class="tkn">${A.tok('P',30)}<b>${P.ph}</b></span><span class="lim ${DM.tokN(P)>12?'over':''}">${DM.tokN(P)}/12 token</span></div>
      <div class="hkst">${P.h.map((x,hi)=>`<span>${A.hiker(S.seats[i].color,16)} ${x===0?'Đầu đường':x>=S.trail.length-1?'Cuối đường':DM_SITE_N[S.trail[x]]}</span>`).join('')}<span>${A.fire(P.fire,18)} ${P.fire?'Lửa còn cháy':'Lửa đã tắt'}</span></div></div>
      <div class="me-cols"><div><h5>Bình nước</h5><div class="cans">${P.cans.map((c,j)=>A.canteen(c,P.fill[j],{cls:(P.fill[j]&&!(_pf[j]))?'just':''})).join('')}</div></div>
      <div><h5>Đồ dùng (${P.gear.length})</h5><div class="gl">${P.gear.map(g=>A.gear(g,{nocost:true,cls:'sm'})).join('')||'<i>chưa có</i>'}</div></div>
      ${mine&&P.year!=null?`<div><h5>Thẻ Năm (bí mật)</h5>${A.yearCard(P.year)}</div>`:''}</div>
      ${P.res.length?`<h5>Vườn đã giữ chỗ</h5><div class="row sm">${P.res.map(pid=>A.parkCard(pid,{small:true,cls:'sm'})).join('')}</div>`:''}
      <h5>Vườn đã thăm (${P.parks.length}) <small>biểu tượng: ${['F','M','S','W','A'].map(k=>A.tok(k,14)+sy[k]).join(' ')}</small></h5><div class="row sm">${P.parks.map(pid=>A.parkCard(pid,{small:true,cls:'sm done'})).join('')||'<i>chưa thăm vườn nào</i>'}</div></div>`; }
  function sound(S,ME){ if(!S.fx||S.fx.n===lastFx) return; const first=lastFx===0; lastFx=S.fx.n; if(first) return; try{ if(typeof SFX==='undefined') return; const t=S.fx.t;
    if(t==='move') SFX.stone(); else if(t==='park') SFX.chime(); else if(t==='photo') SFX.flip(); else if(t==='gear') SFX.draw(); else if(t==='can') SFX.pop(); else if(t==='season') SFX.horn(); else if(t==='over') SFX.fanfare&&SFX.fanfare(); }catch(e){} }
  function onClick(e){ const S=S0, ME=ME0; if(!S) return; const P=ME>=0?S.P[ME]:null; let el;
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-log]')){ showLog=!showLog; render(S,ME,api); return; }
    if((el=e.target.closest('[data-view]'))){ const v=+el.dataset.view; viewP=v===ME?null:v; render(S,ME,api); return; }
    if((el=e.target.closest('[data-year]'))){ api.act({t:'year',y:+el.dataset.year}); return; }
    if(!P) return;
    if((el=e.target.closest('[data-hiker]'))){ selH=+el.dataset.hiker; render(S,ME,api); return; }
    if((el=e.target.closest('[data-to]'))){ const to=+el.dataset.to; const m=DM.legalMoves(S,ME).find(x=>x.h===selH&&x.to===to); if(m&&m.fire) api.toast('Dùng lửa trại để vào điểm đã có người'); api.act({t:'move',h:selH,to}); return; }
    if((el=e.target.closest('[data-copy]'))){ api.act({t:'copy',pos:+el.dataset.copy}); return; }
    if((el=e.target.closest('[data-pk]'))){ const k=el.dataset.pk; pick[k]=(pick[k]||0)+1; delete get[k]; render(S,ME,api); return; }
    if((el=e.target.closest('[data-unpk]'))){ const k=el.dataset.unpk; pick[k]--; if(!pick[k]) delete pick[k]; render(S,ME,api); return; }
    if((el=e.target.closest('[data-get]'))){ const k=el.dataset.get; get[k]=(get[k]||0)+1; render(S,ME,api); return; }
    if((el=e.target.closest('[data-unget]'))){ const k=el.dataset.unget; get[k]--; if(!get[k]) delete get[k]; render(S,ME,api); return; }
    if(e.target.closest('[data-pay]')){ api.act({t:'pay',toks:Object.assign({},pick)}); return; }
    if(e.target.closest('[data-skip]')){ api.act({t:'skip'}); return; }
    if(e.target.closest('[data-can]')){ api.act({t:'can'}); return; }
    if(e.target.closest('[data-vphoto]')||e.target.closest('[data-ephoto]')){ api.act({t:'photo',toks:Object.assign({},pick)}); return; }
    if(e.target.closest('[data-lodge]')){ api.act({t:'lodge',toks:Object.assign({},pick),get:Object.assign({},get)}); return; }
    if(e.target.closest('[data-rskip]')){ api.act({t:'skip'}); return; }
    if(e.target.closest('[data-pass]')){ api.act({t:'pass'}); return; }
    if(e.target.closest('[data-done]')){ api.act({t:'done'}); return; }
    if((el=e.target.closest('[data-fill]'))){ api.act({t:'fill',i:+el.dataset.fill}); return; }
    if((el=e.target.closest('[data-visit]'))){ const [src,i]=el.dataset.visit.split(':'); api.act({t:'visit',src,i:+i}); return; }
    if((el=e.target.closest('[data-reserve]'))){ const [src,i]=el.dataset.reserve.split(':'); api.act({t:'reserve',src,i:+i}); return; }
    if((el=e.target.closest('[data-gear]'))){ api.act({t:'gear',i:+el.dataset.gear}); return; } }
  return {render,tickView(){}};
})();
