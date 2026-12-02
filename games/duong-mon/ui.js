/* THIÊN NHIÊN GỌI MỜI — giao diện */
const DMUI=(()=>{
  const A=DMART; let root=null, api=null, S0=null, ME0=-1;
  let _pf=[], diceShown=0, diceT=0, endMode=null, selH=null, pick={}, get={}, lastKey='', lastFx=0, showLog=false, viewP=null;
  const $=s=>document.querySelector(s);
  const K=['F','M','S','W','A'];
  const sum=o=>K.reduce((s,k)=>s+(+o[k]||0),0);
  function render(S,ME,API){ api=API; S0=S; ME0=ME;
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="dm" id="dm"></div>'; root=$('#dm'); root.addEventListener('click',onClick); }
    const esc=API.esc, P=ME>=0?S.P[ME]:null, myTurn=S.phase==='play'&&S.turn===ME, E=S.trail.length-1;
    const key=S.phase+':'+S.turns+':'+S.turn+':'+(S.pend?S.pend.k:''); if(key!==lastKey){ lastKey=key; pick={}; get={}; selH=null; endMode=null; }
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
      <div class="dm-season"><span class="sn">Mùa ${S.sIdx+1}/3</span>${A.seasonCard(S.season)}</div></div>`;
    /* ---- lời nhắc ---- */
    h+=`<div class="dm-hint ${myTurn||(S.phase==='year'&&P&&P.year==null)||(S.phase==='camphoto'&&S.cam===ME)?'mine':''}">${hint(S,ME,P,moves)}</div>`;
    /* ---- bản đồ đường mòn ---- */
    const avail=((root&&root.clientWidth)||innerWidth)-(innerWidth>820?336:28), W=innerWidth<620?104:Math.max(86,Math.min(128,Math.floor(avail/E))), H=innerWidth<620?250:300, ys=S.trail.map((k,i)=>Math.round(H*(i%2?.6:.74)));
    const hkAt=i=>{ const hk=[]; S.P.forEach((q,pi)=>q.h.forEach((x,hi)=>{ if(x===i) hk.push(`<span class="hkw ${pi===ME&&myTurn&&!S.pend&&moves.some(m=>m.h===hi)?'pickable':''} ${pi===ME&&hi===selH&&myTurn&&!S.pend?'sel':''}" ${pi===ME&&myTurn&&!S.pend?`data-hiker="${hi}"`:''}>${A.hiker(S.seats[pi].color||'#888',i===0||i===E?22:26)}</span>`); })); return hk.join(''); };
    const stops=S.trail.slice(0,E).map((k,i)=>{ const d=dest.find(m=>m.to===i); const cls=(d?'go':'')+(d&&d.fire?' fire':'')+(riverT.includes(i)?' go copy':'')+(myTurn&&S.pend&&S.pend.k==='river'&&S.pend.pos===i?' here':'')+(i===0?' head':'');
      const attr=d?`data-to="${i}"`:riverT.includes(i)?`data-copy="${i}"`:'';
      if(i===0) return `<div class="ms ${cls}" style="left:0;width:${W}px"><div class="ms-head"><b>Đầu đường</b><small>${DM.season(S).name}</small></div><div class="ms-z" style="top:${ys[0]-34}px">${hkAt(0)}</div></div>`;
      return `<div class="ms ${cls}" ${attr} style="left:${i*W}px;width:${W}px"><div class="ms-b">${A.stopBadge(k)}</div><div class="ms-nm">${DM_SITE_N[k]}${DM_ADV.includes(k)?' <em>nâng cao</em>':''}</div>${S.wx[i]?`<div class="ms-wx" style="top:${ys[i]+26}px">${A.tok(S.wx[i],24)}</div>`:''}<div class="ms-z" style="top:${ys[i]-34}px">${hkAt(i)}</div></div>`; }).join('');
    const dE=dest.find(m=>m.to===E), endAct=myTurn&&S.pend&&S.pend.k==='act'&&S.pend.where==='end';
    const slot=(m,ic,t,sub)=>`<${endAct?`button type="button" data-endmode="${m}"`:'div'} class="es ${endAct?'on':''} ${endAct&&endMode===m?'sel':''}"><span class="es-ic">${ic}</span><span class="es-t"><b>${t}</b><small>${sub}</small></span></${endAct?'button':'div'}>`;
    const endP=`<div class="mp-end ${dE?'go':''}" ${dE?`data-to="${E}"`:''}><div class="me-hd">${A.tent(30)}<b>Cuối đường</b><span class="me-hk">${hkAt(E)}</span></div>
      ${slot('visit',`${A.tok('F',16)}${A.tok('M',16)}<i>›</i>${A.parkIcon(22)}`,'Đổi tài nguyên lấy thẻ','Mua thẻ phong cảnh, hoặc dự trữ')}
      ${slot('photo',`${A.tok('S',16)}${A.tok('W',16)}<i>›</i>${A.tok('P',24)}`,'Chụp ảnh','Đổi 1 tài nguyên lấy 1 ảnh')}
      ${slot('gear',`${A.tok('S',18)}<i>›</i>${A.bootIcon(24)}`,'Mua thẻ chức năng','Đồ dùng, trả bằng Nắng')}
      <div class="me-ft">${S.fhTaken?`${A.firstMark(18)} Người đi đầu: <b>${esc(S.first===ME?'Bạn':S.seats[S.first].name)}</b>`:`${A.firstMark(18)} Ai dự trữ ở đây đầu tiên sẽ đi đầu mùa sau`}</div></div>`;
    h+=`<div class="dm-map-wrap"><div class="dm-map" id="dmTrail"><div class="mp-in" style="width:${E*W}px;height:${H}px">${A.mapBg(S.trail.slice(0,E),W,H,ys)}${stops}</div></div>${endP}</div>`;
    if(myTurn&&!S.pend){ const hs=[...new Set(moves.map(m=>m.h))]; if(hs.length>1) h+=`<div class="dm-hsel">Chọn người leo núi: ${hs.map(x=>`<button class="hb ${x===selH?'on':''}" data-hiker="${x}">${A.hiker(S.seats[ME].color,18)} Người ${x+1} <small>(ở ${S.trail[P.h[x]]==='dau'?'Đầu đường':DM_SITE_N[S.trail[P.h[x]]]})</small></button>`).join('')}<span class="fire-st">${A.fire(P.fire,20)} Lửa trại ${P.fire?'còn cháy':'đã tắt'}</span></div>`; }
    /* ---- bảng hành động ---- */
    h+=sheet(S,ME,P,myTurn);
    /* ---- bàn chung ---- */
    const act=myTurn&&S.pend&&S.pend.k==='act';
    h+=`<div class="dm-board"><section class="pn parks"><h4>Thẻ phong cảnh <small>${S.pdeck.length} lá úp</small></h4><div class="row">${S.pvis.map((pid,i)=>{
        const can=act&&P&&DM.canVisit(S,P,pid,false); const foot=act?`<div class="pk-act">${can?`<button class="b go" data-visit="board:${i}">Thăm</button>`:''}<button class="b" data-reserve="board:${i}">Dự trữ</button></div>`:'';
        return A.parkCard(pid,{cls:(can?'can':'')+(act?' actv':''),foot,rain:S.prain[pid]}); }).join('')}${act&&S.pdeck.length?`<div class="deckwrap">${A.cardBack('Lá úp',S.pdeck.length)}<button class="b" data-reserve="deck:0">Dự trữ lá úp</button></div>`:A.cardBack('Chồng phong cảnh',S.pdeck.length)}</div></section>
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
      h+=`<div class="dm-ov"><div class="bx res"><h3>${esc(S.seats[S.winner].name)} thắng!</h3><table><tr><th></th><th>Phong cảnh</th><th>Ảnh</th><th>Thẻ Năm</th><th>Đi đầu</th><th>Tổng</th></tr>${rows.map(r=>`<tr class="${r.i===ME?'me':''}"><td><span class="rdot" style="background:${r.s.color}"></span>${esc(r.i===ME?'Bạn':r.s.name)}<small>${S.P[r.i].year!=null?DM_YEARS[S.P[r.i].year].name:''}</small></td><td>${r.c.parks}</td><td>${r.c.photos}</td><td>${r.c.year}</td><td>${r.c.first}</td><td><b>${r.c.total}</b></td></tr>`).join('')}</table>
        ${API.mode()!=='client'?'<button class="b big go" data-again>Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới…</p>'}</div></div>`; }
    if(S.fx&&S.fx.t==='dice'&&S.fx.n!==diceShown){ diceShown=S.fx.n; h+=`<div class="dm-dice"><div class="dd-box"><div class="dd-roll">${A.die(64,1+Math.floor(Math.random()*6))}</div><div class="dd-res">${S.fx.f.map(f=>`<span>${A.die(34,f+1)}<i>›</i>${A.diceFace(f,30)}<b>${DM.DICE[f].t}</b></span>`).join('')}</div><small>${api.esc(S.seats[S.fx.seat].name)} tung xúc xắc</small></div></div>`; }
    root.innerHTML=h; clearTimeout(diceT); if(root.querySelector('.dm-dice')) diceT=setTimeout(()=>{ const d=root.querySelector('.dm-dice'); if(d) d.remove(); },2600); _pf=(S.P[ME]&&S.P[ME].fill||[]).slice();
    // cuộn đường mòn tới chỗ người leo núi
    const tr=$('#dmTrail'); if(tr){ const t=tr.querySelector('.ms.go')||tr.querySelector('.hkw.sel'); if(t&&tr.scrollWidth>tr.clientWidth){ const el=t.closest('.ms')||t; const x=el.offsetLeft-tr.clientWidth/3; if(Math.abs(tr.scrollLeft-x)>40) tr.scrollLeft=x; } }
  }
  function hint(S,ME,P,moves){ const E=S.trail.length-1;
    if(S.phase==='over') return 'Ván đã kết thúc.';
    if(S.phase==='year') return P&&P.year==null?'Chọn 1 thẻ Năm làm mục tiêu bí mật.':'Chờ mọi người chọn thẻ Năm…';
    if(S.phase==='camphoto') return S.cam===ME?'Hết mùa! Bạn giữ Máy ảnh: được chụp thêm 1 ảnh với giá 1 token.':'Hết mùa — chờ người giữ Máy ảnh chụp ảnh…';
    if(S.turn!==ME) return 'Lượt của <b>'+api.esc(S.seats[S.turn].name)+'</b>.';
    const pd=S.pend; if(!pd){ if(!moves.length) return 'Không còn nước đi.'; const forced=moves.every(m=>m.to===E); return forced?'Bạn là người cuối cùng trên đường: đi thẳng tới Cuối đường.':'Lượt của bạn: chạm một <b>điểm sáng</b> trên đường mòn để đi tới. Không được đi lùi. Điểm đã có người chỉ vào được khi dùng lửa trại.'; }
    return {vista:'Điểm ngắm cảnh: rút Bình nước hoặc chụp ảnh.',pay:'Chọn 1 token để đổi lấy Động vật.',lodge:'Nhà nghỉ: chọn token đưa ra và 2 token muốn nhận.',river:'Bến sông: chạm 1 điểm đang có người để làm lại hành động của điểm đó.',act:pd.chain?'Bạn có thể mua tiếp các thẻ phong cảnh đã dự trữ, hoặc bấm Xong.':pd.where==='end'?'Cuối đường: chọn 1 trong 3 ô.':pd.where==='shop'?'Chợ đồ dùng: mua 1 thẻ chức năng bằng Nắng.':pd.where==='park'?'Trạm phong cảnh: mua 1 thẻ phong cảnh hoặc dự trữ 1 thẻ. Thẻ đã dự trữ mua bao nhiêu cũng được.':'Chọn hành động.',can:'Bạn vừa nhận Nước: có thể đổ vào bình để nhận thưởng.'}[pd.k]||''; }
  function picker(P,n,opts){ opts=opts||{}; const left=n-sum(pick);
    return `<div class="pick"><div class="have">${K.filter(k=>!(opts.noA&&k==='A')).map(k=>{ const av=P.t[k]-(pick[k]||0); return `<button class="tkb" data-pk="${k}" ${av>0&&left>0?'':'disabled'}>${A.tok(k,26)}<small>${av}</small></button>`; }).join('')}</div>
      <div class="chosen">Đã chọn ${sum(pick)}/${n}: ${K.map(k=>Array.from({length:pick[k]||0},()=>`<button class="tkc" data-unpk="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div></div>`; }
  function sheet(S,ME,P,myTurn){
    if(S.phase==='camphoto'&&S.cam===ME){ return `<div class="dm-sheet"><h4>${A.camera(24)} Ảnh cuối mùa</h4>${DM.tokN(P)?picker(P,1)+`<div class="btns"><button class="b go" data-pay="1" ${sum(pick)===1?'':'disabled'}>Chụp 1 ảnh</button><button class="b" data-skip>Bỏ qua</button></div>`:'<div class="btns"><button class="b" data-skip>Bỏ qua (không có token)</button></div>'}</div>`; }
    if(!myTurn||!S.pend) return ''; const pd=S.pend;
    if(pd.k==='vista'){ const n=DM.photoCost(S,P,ME); const canP=DM.tokN(P)>=n;
      return `<div class="dm-sheet"><h4>Điểm ngắm cảnh</h4><div class="btns"><button class="b go" data-can ${S.cdeck.length?'':'disabled'}>Rút 1 Bình nước</button></div>${canP?`<p>Hoặc đổi ${n} tài nguyên lấy 1 ảnh và lấy Máy ảnh:</p>`+picker(P,n)+`<div class="btns"><button class="b go" data-vphoto="${n}" ${sum(pick)===n?'':'disabled'}>Chụp ảnh</button></div>`:''}</div>`; }
    if(pd.k==='pay') return `<div class="dm-sheet"><h4>Bãi thú hoang</h4><p>Đưa 1 token để nhận ${A.tok('A',20)}</p>${picker(P,1)}<div class="btns"><button class="b go" data-pay="1" ${sum(pick)===1?'':'disabled'}>Đổi</button></div></div>`;
    if(pd.k==='lodge'){ const gs=K.filter(k=>k!=='A'&&!(pick[k]>0)); const gl=sum(get);
      return `<div class="dm-sheet"><h4>Nhà nghỉ</h4><p>1. Chọn ${pd.n} token đưa ra:</p>${picker(P,pd.n)}<p>2. Chọn 2 token muốn nhận (khác loại đã đưa, không lấy Hoang dã):</p>
        <div class="have">${gs.map(k=>`<button class="tkb" data-get="${k}" ${gl<2?'':'disabled'}>${A.tok(k,26)}</button>`).join('')}</div><div class="chosen">Nhận: ${K.map(k=>Array.from({length:get[k]||0},()=>`<button class="tkc" data-unget="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div>
        <div class="btns"><button class="b go" data-lodge ${sum(pick)===pd.n&&gl===2?'':'disabled'}>Đổi</button></div></div>`; }
    if(pd.k==='river') return `<div class="dm-sheet"><h4>Bến sông</h4><p>Đã trả 1 Nước. Chạm vào 1 điểm đang có người (viền sáng) trên đường mòn để làm lại hành động của điểm đó.</p><div class="btns"><button class="b" data-rskip>Bỏ qua (lấy lại Nước)</button></div></div>`;
    if(pd.k==='act'){ const end=pd.where==='end'; const n=DM.photoCost(S,P,ME);
      const modes=pd.chain?['visit']:end?['visit','photo','gear']:pd.where==='shop'?['gear']:pd.where==='park'?['visit']:['visit','gear']; if(modes.length===1) endMode=modes[0]; const lbl={visit:'Đổi tài nguyên lấy thẻ phong cảnh',photo:'Chụp ảnh',gear:'Mua thẻ chức năng'};
      const tabs=modes.length<2?'':`<div class="em-tabs">${modes.map(m=>`<button type="button" class="b ${endMode===m?'go':''}" data-endmode="${m}">${lbl[m]}</button>`).join('')}</div>`;
      let body='';
      if(endMode==='visit'){ const bv=pd.chain?'':S.pvis.map((pid,i)=>{ const can=DM.canVisit(S,P,pid,false); return A.parkCard(pid,{cls:'sm'+(can?' can':''),small:true,rain:S.prain[pid],foot:`<div class="pk-act">${can?`<button class="b go" data-visit="board:${i}">Thăm</button>`:''}<button class="b" data-reserve="board:${i}">Dự trữ</button></div>`}); }).join('');
        const rv=P.res.map((pid,i)=>{ const can=DM.canVisit(S,P,pid,true); return A.parkCard(pid,{cls:'sm'+(can?' can':''),small:true,foot:can?`<div class="pk-act"><button class="b go" data-visit="res:${i}">Thăm</button></div>`:'<div class="pk-act"><small>chưa đủ token</small></div>'}); }).join('');
        body=`<p>${pd.chain?'Bạn vừa mua 1 thẻ đã dự trữ. Còn đủ tài nguyên thì mua tiếp thẻ dự trữ khác, hoặc bấm Xong.':'Đổi tài nguyên in trên thẻ để mua thẻ phong cảnh (ra điểm). Thẻ trên bàn chỉ mua 1 thẻ mỗi lần; thẻ đã dự trữ mua bao nhiêu cũng được nếu đủ tài nguyên. Hoặc dự trữ 1 thẻ để mua sau.'}${end&&!S.fhTaken&&!pd.chain?' Người đầu tiên dự trữ ở Cuối đường mùa này được thẻ <b>Người đi đầu</b>.':''}</p><div class="row sm">${bv}${S.pdeck.length&&!pd.chain?`<div class="deckwrap">${A.cardBack('Lá úp',S.pdeck.length)}<button class="b" data-reserve="deck:0">Dự trữ lá úp</button></div>`:''}</div>${rv?`<h5>Thẻ bạn đã dự trữ</h5><div class="row sm">${rv}</div>`:''}`; }
      else if(endMode==='photo'){ body=DM.tokN(P)>=n?`<p>Đổi ${n} tài nguyên bất kỳ lấy 1 ảnh (mỗi ảnh 1 điểm).</p>${picker(P,n)}<div class="btns"><button class="b go" data-ephoto="${n}" ${sum(pick)===n?'':'disabled'}>Chụp ảnh</button></div>`:`<p>Bạn cần ít nhất ${n} token để chụp ảnh.</p>`; }
      else if(endMode==='gear'){ body=`<div class="row sm">${S.gvis.map((gid,i)=>{ const c=DM.gearCost(S,ME,gid,end); const can=P.t.S>=c; return A.gear(gid,{cls:can?'can':'',cost:c,foot:`<button class="b ${can?'go':''}" data-gear="${i}" ${can?'':'disabled'}>Mua (${c} Nắng)</button>`}); }).join('')}</div>`; }
      else body=`<p>${end?'Chọn 1 trong 3 ô ở Cuối đường (hoặc nút bên dưới).':'Đài quan sát: chọn mua/dự trữ 1 thẻ phong cảnh hoặc mua 1 Đồ dùng.'}</p>`;
      const ttl=end?A.tent(24)+' Cuối đường':pd.where==='shop'?'Chợ đồ dùng':pd.where==='park'?'Trạm phong cảnh':'Đài quan sát';
      return `<div class="dm-sheet"><h4>${ttl}</h4>${tabs}${body}<div class="btns"><button class="b" data-pass>${pd.chain?'Xong':'Bỏ qua'}</button></div></div>`; }
    if(pd.k==='can') return `<div class="dm-sheet"><h4>Đổ nước vào bình</h4><div class="cans">${P.cans.map((c,i)=>P.fill[i]?'':A.canteen(c,false,{cls:'can',attr:`data-fill="${i}"`})).join('')}</div><div class="btns"><button class="b" data-done>Không đổ, xong lượt</button></div></div>`;
    return ''; }
  function area(S,i,ME,myTurn){ const P=S.P[i], esc=api.esc, mine=i===ME, sy=DM.syms(P), col=S.seats[i].color||'#4a8a5a';
    return `<div class="dm-inv ${mine?'':'other'}" style="--pc:${col}"><div class="iv-hd"><h4>${mine?'Hành trang của bạn':'Hành trang của '+esc(S.seats[i].name)}</h4>${!mine?'<button class="b sm" data-view="'+ME+'">Về hành trang của bạn</button>':''}
        <span class="hkst">${P.h.map(x=>`<span>${A.hiker(col,16)} ${x===0?'Đầu đường':x>=S.trail.length-1?'Cuối đường':DM_SITE_N[S.trail[x]]}</span>`).join('')}<span>${A.fire(P.fire,18)} ${P.fire?'Lửa còn cháy':'Lửa đã tắt'}</span></span></div>
      <div class="iv-main">
        <div class="iv-sec iv-bottle"><div class="iv-lb">Bình nước</div><div class="iv-btl">${A.bottle(col,74)}</div><div class="cans">${P.cans.map((c,j)=>A.canteen(c,P.fill[j],{cls:(P.fill[j]&&!(_pf[j]))?'just':''})).join('')||'<i>chưa có bình</i>'}</div></div>
        <div class="iv-sec iv-pack"><div class="iv-lb">Ba lô <small class="${DM.tokN(P)>12?'over':''}">${DM.tokN(P)}/12 token</small></div><div class="iv-bp">${A.backpack(col,150)}<div class="iv-tk">${K.map(k=>`<span class="tkn">${A.tok(k,30)}<b>${P.t[k]}</b></span>`).join('')}<span class="tkn">${A.tok('P',30)}<b>${P.ph}</b></span></div></div></div>
        <div class="iv-sec iv-gear"><div class="iv-lb">Thẻ chức năng (${P.gear.length})</div><div class="gl">${P.gear.map(g=>A.gear(g,{nocost:true,cls:'sm'})).join('')||'<div class="iv-empty">Mua ở Cuối đường bằng Nắng</div>'}</div>
          ${mine&&P.year!=null?`<div class="iv-lb">Thẻ Năm (bí mật)</div>${A.yearCard(P.year)}`:''}</div>
      </div>
      <div class="iv-parks"><div><div class="iv-lb">Thẻ đã dự trữ (${P.res.length})</div><div class="row sm">${P.res.map(pid=>A.parkCard(pid,{small:true,cls:'sm'})).join('')||'<div class="iv-empty">Chưa dự trữ</div>'}</div></div>
        <div><div class="iv-lb">Thẻ phong cảnh đã mua (${P.parks.length}) <small>${['F','M','S','W','A'].map(k=>A.tok(k,14)+sy[k]).join(' ')}</small></div><div class="row sm">${P.parks.map(pid=>A.parkCard(pid,{small:true,cls:'sm done'})).join('')||'<div class="iv-empty">Chưa mua thẻ nào</div>'}</div></div></div></div>`; }
  function sound(S,ME){ if(!S.fx||S.fx.n===lastFx) return; const first=lastFx===0; lastFx=S.fx.n; if(first) return; try{ if(typeof SFX==='undefined') return; const t=S.fx.t;
    if(t==='move') SFX.stone(); else if(t==='park') SFX.chime(); else if(t==='photo') SFX.flip(); else if(t==='gear') SFX.draw(); else if(t==='can') SFX.pop(); else if(t==='season') SFX.horn(); else if(t==='over') SFX.fanfare&&SFX.fanfare(); }catch(e){} }
  function onClick(e){ const S=S0, ME=ME0; if(!S) return; const P=ME>=0?S.P[ME]:null; let el;
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-log]')){ showLog=!showLog; render(S,ME,api); return; }
    if((el=e.target.closest('[data-view]'))){ const v=+el.dataset.view; viewP=v===ME?null:v; render(S,ME,api); return; }
    if((el=e.target.closest('[data-year]'))){ api.act({t:'year',y:+el.dataset.year}); return; }
    if(!P) return;
    if((el=e.target.closest('[data-hiker]'))){ selH=+el.dataset.hiker; render(S,ME,api); return; }
    if((el=e.target.closest('[data-endmode]'))){ endMode=el.dataset.endmode; pick={}; render(S,ME,api); const sh=document.querySelector('.dm-sheet'); if(sh) sh.scrollIntoView({behavior:'smooth',block:'nearest'}); return; }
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
