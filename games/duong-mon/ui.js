/* THIÊN NHIÊN GỌI MỜI — giao diện */
const DMUI=(()=>{
  const A=DMART, DM_SEASON_N=['Mùa xuân','Mùa hạ','Mùa thu']; let root=null, api=null, S0=null, ME0=-1;
  let autoQ=null, fireAsk=null, lastGx=null, lastDfx=null, preEnd=null, gpick={}, p2={}, fireMem={}, resView=null, bigSeat=null, diceShown=0, diceT=0, endMode=null, selH=null, pick={}, lastKey='', lastFx=0, showLog=false, viewP=null;
  const $=s=>document.querySelector(s);
  const K=['F','M','S','W','A'];
  const sum=o=>K.reduce((s,k)=>s+(+o[k]||0),0);
  const nmOf=(S,i,ME)=>i===ME?'Bạn':S.seats[i].name;
  let cdAt=null, cdT0=0; const cdown=pd=>{ if(cdAt!==pd.at){ cdAt=pd.at; cdT0=Date.now(); } return `<span class="dm-cd" data-t0="${cdT0}">${Math.max(0,30-Math.floor((Date.now()-cdT0)/1000))}s</span>`; }; setInterval(()=>{ document.querySelectorAll('.dm-cd').forEach(el=>{ const s=Math.max(0,30-Math.floor((Date.now()-(+el.dataset.t0))/1000)); el.textContent=s+'s'; el.classList.toggle('low',s<=10); }); },500);
  let PC=null, mTab='map', wasMy=false, lastLay=null; const isPhone=()=>!!window.DM_PHONE0||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=600);
  /* điện thoại: bắt buộc xoay ngang; khi ngang thì hiển thị y hệt bản máy tính (viewport 1366px), trượt lên xuống như đọc báo */
  /* điện thoại xoay ngang: dựng bàn chơi rộng 1366px như máy tính rồi thu theo màn hình bằng CSS zoom (không phụ thuộc meta viewport, trình duyệt nào cũng chạy) */
  const DW=1366; let ZM=false; const uzGet=()=>Math.max(.6,Math.min(2.5,+(localStorage.getItem('dm-uz')||1)||1));
  addEventListener('orientationchange',()=>setTimeout(()=>{ if(S0&&api) render(S0,ME0,api); },300));
  const fitW=()=>document.documentElement.clientWidth||innerWidth;
  const applyZ=()=>{ if(!root) return; if(!ZM){ root.classList.remove('dm-zm'); root.style.zoom=''; const t0=document.querySelector('.tb-top'); if(t0) t0.style.zoom=''; root.style.width=''; window.DM_Z=1; return; }
    const z=fitW()/DW*uzGet(); window.DM_Z=z; root.classList.add('dm-zm'); root.style.width=DW+'px'; root.style.zoom=z; root.style.setProperty('--dmz',z); const tt=document.querySelector('.tb-top'); if(tt) tt.style.zoom=''; if(root.querySelector('.dm-table.side')) try{ fitPage(); }catch(e){} };
  const VW=()=>ZM?DW:innerWidth;
  const layOf=()=>{ if(isPhone()){ const land=matchMedia('(orientation: landscape)').matches; document.body.classList.toggle('dm-phone',true); window.DM_PHONE=true; ZM=land; if(!land) return 'rotate'; return 'wide'; } ZM=false; return innerWidth>=1100?'wide':innerWidth<620?'phone':'mid'; }; addEventListener('resize',()=>{ if(S0&&api&&layOf()!==lastLay) render(S0,ME0,api); else applyZ(); }); const pcol=i=>{ const P=PC&&PC.P[i]; return P&&P.col!=null?A.PCOL[P.col]:((PC&&PC.seats[i]&&PC.seats[i].color)||'#888'); };
  function render(S,ME,API){ PC=S; api=API; S0=S; ME0=ME;
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="dm" id="dm"></div>'; root=$('#dm'); root.addEventListener('click',onClick); }
    const esc=API.esc, P=ME>=0?S.P[ME]:null, myTurn=S.phase==='play'&&S.turn===ME, E=S.trail.length-1;
    const key=S.phase+':'+S.turns+':'+S.turn+':'+(S.pend?S.pend.k+(S.pend.chain?'c':'')+(S.pend.at||'')+(S.pend.st?S.pend.st.t:''):''); if(key!==lastKey){ lastKey=key; pick={}; gpick={}; p2={}; selH=null; endMode=null; }
    if(autoQ&&myTurn&&S.pend&&S.pend.k==='campq'&&S.pend.pos===autoQ.to){ const q=autoQ; autoQ=null; if(q.m==='camp'||S.pend.nok){ setTimeout(()=>api.act({t:q.m==='camp'?'camp':'normal'}),0); } }
    else if(autoQ&&(!myTurn||(S.pend&&S.pend.k!=='campq'))) autoQ=null;
    if(S.pend&&S.pend.k==='act'&&S.pend.where==='end'&&preEnd){ endMode=preEnd; preEnd=null; }
    sound(S,ME);
    const moves=myTurn&&!S.pend?DM.legalMoves(S,ME):[];
    if(myTurn&&!S.pend){ if(selH==null||!moves.some(m=>m.h===selH)){ const hs=[...new Set(moves.map(m=>m.h))].sort((a,b)=>P.h[a]-P.h[b]); selH=hs.length?hs[0]:null; } }
    const dest=moves.filter(m=>m.h===selH);
    const sc=S.P.map((p,i)=>DM.score(S,i,S.phase==='over'));
    let h='';
    /* ---- người chơi + 3 thẻ mùa ---- */
    const hTop=`<div class="dm-top"><div class="pls">${S.seats.map((s,i)=>{ const q=S.P[i]; const done=q.h[0]>=E&&q.h[1]>=E; return `<button class="pl ${S.turn===i&&S.phase==='play'?'turn':''} ${i===ME?'me':''} ${done&&S.phase==='play'?'done':''}" data-view="${i}">
      <span class="dot" style="background:${pcol(i)}"></span><b>${Table.API.chip(i,'s')}${esc(nmOf(S,i,ME))}</b><span class="sc">${sc[i].total}<small>đ</small></span>
      <span class="mini">${A.tok('P',14)}${q.ph} · ${A.parkIcon(12)}${q.parks.length} · ${DM.tokN(q)}/12</span>${S.first===i?`<i class="fm" title="Người đi đầu">${A.firstMark(16)}</i>`:''}${S.bug===i?`<i class="cm" title="Huy hiệu Bọ rùa">${A.bug(16)}</i>`:''}</button>`; }).join('')}</div>
</div>`;
    const hSeas=`<section class="pn seas"><div class="dm-seas">${S.stiles.map((sid,i)=>A.seasonTile(sid,{cls:i===S.sIdx?'now':i<S.sIdx?'past':''})).join('')}</div></section>`;
    const campPick=myTurn&&S.pend&&S.pend.k==='camp'?[0,1,2,3].filter(i=>DM.cellOk(S,ME,i)):[];
    const hCamp=`<section class="pn camp" title="Khu cắm trại · ${DM_SEASON_N[S.sIdx]} · điểm cắm trại ở ô 5, 7, 9 · mỗi ô 1 người"><h4>${A.tent(20,'#e07a2a')} Khu cắm trại <small>${DM_SEASON_N[S.sIdx]} · điểm cắm trại ở ô 5, 7, 9 · mỗi ô 1 người</small></h4>${campBarHS(S,{pick:campPick,ok:ME>=0?[0,1,2,3].map(i=>DM.cellOk(S,ME,i)):null})}</section>`;
    /* ---- lời nhắc ---- */
    const canUndo=myTurn&&S.undo&&S.undo.seat===ME;
    const hHint=`<div class="dm-hint ${myTurn||(S.phase==='passion'&&P&&P.pas==null)?'mine':''}">${hint(S,ME,P,moves)}${canUndo?`<button type="button" class="b undo" data-undo title="Đi lại nước vừa rồi"><svg width="16" height="16" viewBox="0 0 24 24"><path d="M9 5 L3 11 L9 17 M3 11 H15 a6 6 0 0 1 0 12 H11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Hoàn tác</button>`:''}</div>`;
    /* ---- bàn chung ---- */
    const apd=myTurn&&S.pend&&S.pend.k==='act'?S.pend:null, aMode=apd?(apd.where==='park'||apd.chain?'park':apd.where==='shop'?'gear':endMode):null, pkM=aMode==='park', gM=aMode==='gear';
    const offP=pkM?'':'Chỉ Mua / Dự trữ thẻ phong cảnh được khi bạn dừng ở Trạm ngắm cảnh hoặc Cuối đường.', offG=gM?'':'Chỉ Mua đồ dùng được khi bạn dừng ở Chợ đồ dùng hoặc Cuối đường.';
    const bt=(lbl,on,attr,why,cls)=>on?`<button type="button" class="b ${cls||'go'}" ${attr}>${lbl}</button>`:`<button type="button" class="b off ${cls||''}" data-why="${why}">${lbl}</button>`;
    const pkBtns=(pid,i)=>{ const can=pkM&&DM.canVisit(S,P,pid,false); return `<div class="cbt">${bt('Mua',can,`data-visit="board:${i}"`,offP||'Chưa đủ tài nguyên trong ba lô để mua thẻ này (xem ký hiệu ở chân thẻ).')}${bt('Dự trữ',pkM&&!apd.chain,`data-reserve="board:${i}"`,offP||'Lúc này chỉ được mua, không được dự trữ thêm.','rs')}</div>`; };
    const hParks=`<section class="pn parks ${pkM?'actm':''}"><h4>${A.parkIcon(18)} Thẻ phong cảnh</h4><div class="row">${S.pvis.map((pid,i)=>`<div class="cw">${A.parkCard(pid,pkM?{cls:DM.canVisit(S,P,pid,false)?'can':(apd.chain?'dim':'')}:{})}${pkBtns(pid,i)}</div>`).join('')}<div class="cw dw-act">${A.cardBack('',S.pdeck.length)}<div class="cbt">${bt('Dự trữ',pkM&&!apd.chain&&S.pdeck.length,'data-reserve="deck:0"',offP||'Lúc này không dự trữ được.','rs')}</div></div></div></section>`;
    const gsun=P?P.t.S+P.t.A:0;
    const hGears=`<section class="pn gears ${gM?'actm':''}"><h4>${A.bootIcon(20)} Đồ dùng</h4><div class="row">${gearSlots(S,ME,gM,gsun,bt,offG)}</div></section>`;
    const hCans=`<section class="pn cans"><h4>Quầy bình nước <small>còn ${S.cstack.length} token úp</small></h4><div class="cvis">${S.cvis.map(c=>A.canTok(c)).join('')}</div>
        <div class="chips"><span>${A.bug(20)} Bọ rùa: <b>${S.bug>=0?esc(nmOf(S,S.bug,ME)):'chưa ai'}</b></span><span>${A.firstMark(20)} Người đi đầu: <b>${esc(nmOf(S,S.first,ME))}</b></span></div></section>`;
    const boardH=`<div class="dm-board">${hParks}${hGears}${hCans}</div>`;
    /* ---- bản đồ đường mòn ---- */
    const avail=(ZM?DW:((root&&root.clientWidth)||innerWidth))-(layOf()==='wide'?((document.querySelector('.dm-table.side .dm-seats')||{}).offsetWidth||330)+60:(VW()>820?336:28)), W=VW()<620?104:Math.max(86,Math.min(layOf()==='wide'?210:128,Math.floor(avail/E))), H=VW()<620?250:300, ys=S.trail.map((k,i)=>Math.round(H*(i%2?.6:.74)));
    const hkAt=(i,es)=>{ const hk=[]; S.P.forEach((q,pi)=>q.h.forEach((x,hi)=>{ const se=i===E?((q.es&&q.es[hi])||(pi===S.turn&&S.pend&&S.pend.k==='act'&&S.pend.where==='end'&&S.pend.h===hi&&pi===ME?endMode:null)):null; if(x===i&&(i!==E||(es||null)===(se||null))) hk.push(`<span class="hkw ${pi===ME&&myTurn&&!S.pend&&moves.some(m=>m.h===hi)?'pickable':''} ${pi===ME&&hi===selH&&myTurn&&!S.pend?'sel':''}" ${pi===ME&&myTurn&&!S.pend?`data-hiker="${hi}"`:''}>${A.hiker(pcol(pi),i===0||i===E?22:26)}</span>`); })); return hk.join(''); };
    const stops=S.trail.slice(0,E).map((k,i)=>{ const d=dest.find(m=>m.to===i); const cls=(d?'go':'')+(d&&d.fire?' fire':'')+(i===0?' head':'');
      if(i===0) return `<div class="ms ${cls}" style="left:0;width:${W}px"><div class="ms-head"><b>Đầu đường</b><small>${DM.season(S).name}</small></div><div class="ms-z" style="top:${ys[0]-34}px">${hkAt(0)}</div></div>`;
      return `<div class="ms ${cls}" ${d?`data-to="${i}"`:''} style="left:${i*W}px;width:${W}px"><div class="ms-b">${A.stopBadge(k)}</div><div class="ms-nm">${DM_SITE_N[k]}${k==='tram'?' <em>cố định</em>':''}</div>${S.wx[i]?`<div class="ms-wx" style="top:${ys[i]+26}px">${A.tok(S.wx[i],24)}</div>`:''}${S.bugPos===i?`<div class="ms-bug" style="top:${ys[i]+28}px" title="Ai dừng ở đây lấy huy hiệu Bọ rùa">${A.bug(26)}</div>`:''}<div class="ms-z" style="top:${ys[i]-34}px">${hkAt(i)}</div></div>`; }).join('');
    const dE=dest.find(m=>m.to===E), endAct=myTurn&&S.pend&&S.pend.k==='act'&&S.pend.where==='end'&&!S.pend.chain;
    const fb={park:`${A.firstMark(22)}`,photo:`${A.tok('A',22)}`,gear:`${A.tok('S',22)}`};
    const slot=(m,ic,t,sub)=>`<${endAct?`button type="button" data-endmode="${m}"`:dE?`button type="button" data-to="${E}" data-pre="${m}"`:'div'} title="${t}: ${sub}" class="es es-${m} ${endAct?'on':''} ${endAct&&endMode===m?'sel':''}">${S.endFirst[m]?'':`<span class="es-fb" title="Người đầu tiên vào ô này mùa này được thưởng">${fb[m]}</span>`}<span class="es-ic">${ic}</span><span class="es-hk">${hkAt(E,m)}</span></${endAct||dE?'button':'div'}>`;
    const endP=`<div class="mp-end ${dE?'go':''}" ${dE?`data-to="${E}"`:''}><div class="me-hd"><span class="me-hk">${hkAt(E)}</span></div>
      ${slot('park',`${A.parkIcon(20)}<i class="es-or">/</i>${A.resIcon(22)}`,'Đổi thẻ phong cảnh','Mua hoặc dự trữ thẻ phong cảnh. Người đầu tiên mùa này lấy thẻ Người đi đầu.')}
      ${slot('photo',`${A.pent(1,17)}<i>›</i>${A.tok('P',22)}`,'Chụp ảnh','Đổi 1 tài nguyên lấy 1 ảnh. Người đầu tiên mùa này nhận thêm 1 Động vật.')}
      ${slot('gear',`${A.tok('S',16)}<i>›</i>${A.bootIcon(22)}`,'Thẻ chức năng','Mua Đồ dùng bằng Nắng. Người đầu tiên mùa này nhận thêm 1 Nắng.')}</div>`;
    const use3d=window.DM3D&&!window.DM3D.fail;
    let hMap='', hSel=''; if(use3d) hMap=`<div class="dm-map-wrap"><div class="dm-3d" id="dm3dSlot"></div>${endP}</div>`;
    else hMap=`<div class="dm-map-wrap"><div class="dm-map" id="dmTrail"><div class="mp-in" style="width:${E*W}px;height:${H}px">${A.mapBg(S.trail.slice(0,E),W,H,ys)}${stops}</div></div>${endP}</div>`;
    { let act=myTurn&&!S.pend; let hs=act?[...new Set(moves.map(m=>m.h))]:[]; if(hs.length<2&&P&&P.h&&P.h.length>1){ hs=P.h.map((_,i)=>i); } if(hs.length>1) hSel=`<div class="dm-hsel${act?'':' idle'}">Chọn người leo núi: ${hs.map(x=>`<button class="hb ${x===selH?'on':''}" data-hiker="${x}">${A.hiker(pcol(ME),18)} Người ${x+1} <small>(ở ${S.trail[P.h[x]]==='dau'?'Đầu đường':DM_SITE_N[S.trail[P.h[x]]]})</small></button>`).join('')}<span class="fire-st">${A.fire(P.fire,20)} Lửa trại ${P.fire?'còn cháy':'đã tắt'}</span></div>`; }
    /* ---- bảng hành động ---- */
    const hSheet=sheet(S,ME,P,myTurn);
    /* ---- hành trang ---- */
    const vi=viewP!=null&&viewP!==ME?viewP:ME; let hInv=''; if(vi>=0) hInv=area(S,vi,ME);
    if(bigSeat!=null&&S.P[bigSeat]) h+=`<div class="dm-ov dm-bigov" data-bigclose>${seat(S,bigSeat,ME,sc[bigSeat].total,true)}</div>`;
    if(resView!=null&&S.P[resView]){ const R=S.P[resView].res; h+=`<div class="dm-ov" data-resclose><div class="bx resbx"><h3>Thẻ dự trữ (${R.length})</h3><div class="row sm">${R.map(pid=>A.parkCard(pid,{small:true,cls:'sm'})).join('')||'<p>Không còn thẻ dự trữ.</p>'}</div><button class="b" data-resclose>Đóng</button></div></div>`; }
    /* ---- nhật ký ---- */
    const hLog=`<div class="dm-log"><button class="b sm" data-log>${showLog?'Ẩn':'Xem'} nhật ký</button>${(showLog?S.log.slice(0,30):S.log.slice(0,3)).map(l=>`<p>${esc(l)}</p>`).join('')}</div>`;
    /* ---- bố cục: máy tính 2 cột (hành trang bên phải), điện thoại chia tab ---- */
    const lay=layOf(); lastLay=lay;
    if(myTurn&&!wasMy) mTab='map'; wasMy=myTurn;
    const hUp=`<div class="dm-up"><div class="dm-left">${hCans}${hSeas}</div>${hParks}${hGears}${hCamp}</div>`;
    if(lay==='wide'){ /* bàn chơi: khu chung ở giữa, bảng cá nhân của mọi người xếp đều bên dưới, tự đổi theo 2–5 người */
      const N=S.P.length, ord=[...Array(N).keys()].map(k=>ME>=0?(ME+k)%N:k);
      const phR=S.n<=3?[3]:[4,2];
      const hPhoto=`<div class="ph-maj" title="Cuối ván: ai nhiều Ảnh nhất ${S.n<=3?'được 3 điểm':'được 4 điểm, nhiều thứ nhì được 2 điểm'}">${phR.map((v,i)=>`<div class="pm-r"><span class="pm-rk">${i+1}</span>${A.tok('P',26)}<span class="pm-max">most</span><i>›</i><span class="pm-pt">+${v}</span></div>`).join('')}</div>`;
      const hSCol=`<div class="dm-scol">${hSeas}${hPhoto}</div>`;
      const cvk=myTurn&&S.pend?(S.pend.k==='vista'?'cvis':S.pend.k==='pickcan'?'pkcan':''):'';
      const hCansV=`<section class="pn cansv ${cvk?'tap':''}" title="Căng tin"><b class="cv-t">${A.canSmall(20)}<span>Căng tin</span></b><div class="cvis">${S.cvis.map((c,i)=>A.canTok(c,cvk?{cls:'pickc',attr:`data-${cvk}="${i}"`}:{})).join('')}${cvk&&S.cstack.length?`<button class="ct back pickc" data-${cvk}="-1" title="Rút ngẫu nhiên">?</button>`:''}</div></section>`;
      const hUp2=`<div class="dm-up t3">${hSCol}${hParks}${hGears}${hCamp}${hCansV}</div>`;
      const hMine=P?`<div class="dm-mine" style="--pc:${pcol(ME)}"><div class="mi-pas" title="Thẻ Đam mê của bạn">${P.pas!=null?A.pasCard(P.pas,{flip:P.pflip,cls:'sm'}):''}</div><div class="mi-fire ${P.fire?'lit':'out'}" title="${P.fire?'Lửa trại còn cháy: được vào điểm đã có người (dập lửa)':'Lửa trại đã tắt'}"><span class="fsw ${fireFrom(ME,P.fire)}" data-fto="${P.fire?'lit':'out'}">${A.fireSign()}</span></div>${hHint}</div>`:hHint;
      if(showLog) h+=`<div class="dm-logpop" data-logclose><div class="lp-box"><div class="lp-h"><b>Nhật ký</b><button class="b sm" data-log>×</button></div>${S.log.slice(0,40).map(l=>`<p>${esc(l)}</p>`).join('')}</div></div>`;
      h+=`<div class="dm-table side n${N}"><div class="dm-tmain"><div class="dm-center">${hUp2}${hMap}${hSel}</div>${hSheet}${hMine}</div><aside class="dm-seats n${N}">${ord.map(i=>seat(S,i,ME,sc[i].total)).join('')}</aside></div>`; }
    if(false){ const tb=(k,ic,t)=>`<button type="button" class="${mTab===k?'on':''}" data-mtab="${k}">${ic}<span>${t}</span></button>`;
      h+=`<div class="dm-lrow">${hTop}${hHint}</div>${hSheet}<div class="dm-tabc">${mTab==='map'?hMap+hSel+`<div class="dm-lcs">${hCamp}${hSeas}</div>`:mTab==='board'?boardH:hInv+hLog}</div><nav class="dm-tabs side">${tb('map',A.hiker(pcol(ME),22),'Đường mòn')}${tb('board',A.parkIcon(20),'Thẻ')}${tb('inv',A.backpack(pcol(ME),22),'Hành trang')}<span class="scr"><button type="button" data-scr="-1" title="Trượt lên"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" data-scr="1" title="Trượt xuống"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span></nav>`; }
    else if(lay==='phone'||lay==='rotate'){ const tb=(k,ic,t)=>`<button type="button" class="${mTab===k?'on':''}" data-mtab="${k}">${ic}<span>${t}</span></button>`;
      h+=`${hTop}${hHint}${hSheet}<div class="dm-tabc">${mTab==='map'?hMap+hSel+hCamp+hSeas:mTab==='board'?boardH:hInv+hLog}</div><nav class="dm-tabs">${tb('map',A.hiker(pcol(ME),22),'Đường mòn')}${tb('board',A.parkIcon(20),'Thẻ & đồ dùng')}${tb('inv',A.backpack(pcol(ME),22),'Hành trang')}</nav>`; }
    if(lay==='mid') h+=`<div class="dm-mid">${hTop}${hHint}${hUp}${hMap}${hSel}${hSheet}${hInv}${hLog}</div>`;
    /* ---- chọn Đam mê ---- */
    if(S.phase==='color'){ const ct=DM.colTurn(S), mineC=ct===ME, who=esc(nmOf(S,ct,ME)), left=Math.max(0,120-Math.floor((api.now()-S.turnAt)/1000));
      const done=S.P.map((q,i)=>q.col!=null?`<span class="cc-d">${A.hiker(pcol(i),18)}${esc(nmOf(S,i,ME))}</span>`:'').join('');
      h+=`<div class="dm-ov"><div class="bx cc"><h3>${mineC?'Chọn màu nhân vật của bạn':'Đang chọn màu nhân vật'}</h3><p class="cc-s">${mineC?'Bạn được chọn 1 trong 2 màu dưới đây.':who+' đang chọn 1 trong 2 màu…'}</p>
        <div class="cc-row">${S.copts.map(c=>`<button type="button" class="cc-opt" ${mineC?`data-col="${c}"`:'disabled'} style="--pc:${A.PCOL[c]}"><span class="cc-h">${A.hiker(A.PCOL[c],64)}${A.hiker(A.PCOL[c],64)}</span><b>${DM_PCOLS[c].n}</b>${mineC?'<i>Chọn</i>':''}</button>`).join('')}</div>
        <p class="cc-n">Còn ${S.cpool.length} màu chưa ai chọn${done?' · Đã chọn: ':''}${done}</p></div></div>`; }
    if(S.phase==='passion'&&P&&P.pas==null) h+=`<div class="dm-ov"><div class="bx"><h3>Chọn thẻ Đam mê</h3><p class="pc-mycol">${A.hiker(pcol(ME),22)}${A.hiker(pcol(ME),22)} Màu bạn đã chọn: <b style="color:${pcol(ME)}">${DM_PCOLS[P.col].n}</b></p><div class="yrs">${P.popts.map(p=>`<div class="pc-pick">${A.pasCard(p,{cls:'pick'})}<div class="pc-desc"><b>${DM_PAS[p].name}</b><span>${DM_PAS_REQ(DM_PAS[p])}</span></div><button class="b go" data-pas="${p}">Chọn</button></div>`).join('')}</div></div></div>`;
    /* ---- kết quả ---- */
    if(S.phase==='over'){ const rows=S.seats.map((s,i)=>({s,i,c:DM.score(S,i,true)})).sort((a,b)=>b.c.total-a.c.total);
      h+=`<div class="dm-ov"><div class="bx res"><h3>${esc(S.seats[S.winner].name)} thắng!</h3><table><tr><th></th><th>Phong cảnh</th><th>Ảnh</th><th>Thưởng ảnh</th><th>Đam mê</th><th>Mùa thu</th><th>Đi đầu</th><th>Tổng</th></tr>${rows.map(r=>`<tr class="${r.i===ME?'me':''}"><td><span class="rdot" style="background:${pcol(r.i)}"></span>${esc(nmOf(S,r.i,ME))}<small>${S.P[r.i].pas!=null?DM_PAS[S.P[r.i].pas].name+(S.P[r.i].pflip?'':' (chưa xong)'):''}</small></td><td>${r.c.parks}</td><td>${r.c.photos}</td><td>${r.c.pbonus}</td><td>${r.c.pas}</td><td>${r.c.fall}</td><td>${r.c.first}</td><td><b>${r.c.total}</b></td></tr>`).join('')}</table>
        ${API.mode()!=='client'?'<button class="b big go" data-again>Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới…</p>'}</div></div>`; }
    let dice3d=null;
    if(fireAsk){ const k=S.trail[fireAsk.to]; h+=`<div class="dm-ov"><div class="bx fask"><h3>${A.fireSign()} Ô này đã có người</h3><p>Muốn vào <b>${DM_SITE_N[k]||'ô này'}</b> bạn phải <b>dập lửa trại</b>. Lửa sẽ tắt cho tới khi bạn tới Cuối đường hoặc sang mùa mới.</p><p>Bạn có chắc chắn muốn vào ô này không?</p><div class="btns"><button class="b go" data-fireok>Dập lửa và vào</button><button class="b" data-firecancel>Không, chọn ô khác</button></div></div></div>`; }

    if(apd&&saidAt.k!==(apd.at+':'+aMode)){ saidAt.k=apd.at+':'+aMode; if(gM){ const any=S.gvis.some(g=>gsun>=DM.gearCost(S,ME,g))||(S.gdeck.length&&gsun>=DM.gearCost(S,ME,'deck')); if(!any) setTimeout(()=>say(`Bạn không đủ Nắng để mua Đồ dùng nào (đang có ${gsun}). Bấm <b>Bỏ qua</b> để tiếp tục.`),300); } else if(pkM){ const any=S.pvis.some(pid=>DM.canVisit(S,P,pid,false))||P.res.some(pid=>DM.canVisit(S,P,pid,true)); if(!any) setTimeout(()=>say(apd.chain?'Không còn thẻ nào đủ tài nguyên để mua. Bấm <b>Xong</b>.':'Chưa đủ tài nguyên mua thẻ nào. Bạn có thể <b>Dự trữ</b> 1 thẻ hoặc <b>Bỏ qua</b>.'),300); } }
    const keepSc=[...root.querySelectorAll('.dm-seats,.dm-tabc')].map(e=>[e.className.split(' ')[0],e.scrollTop,e.scrollLeft]);
    const pk0=snapParks();
    morphRoot(h,lay,S.P.length); keepSc.forEach(([c,t,l])=>{ const e=root.querySelector('.'+c); if(e){ e.scrollTop=t; e.scrollLeft=l; } }); applyZ(); dmMenuX(); { const cq=canqH(S,ME,canUndo); let cb=document.getElementById('dmCanq'); if(cq){ if(!cb){ cb=document.createElement('div'); cb.id='dmCanq'; document.body.appendChild(cb); cb.addEventListener('click',onClick); } if(cb._h!==cq){ cb._h=cq; cb.innerHTML=cq; } } else if(cb) cb.remove(); } { let ro=document.getElementById('dmRot'); if(lay==='rotate'){ if(!ro){ ro=document.createElement('div'); ro.id='dmRot'; document.body.appendChild(ro); ro.addEventListener('click',onClick); } ro.innerHTML=`<div class="dm-rot"><div class="rot-in"><div class="rot-ph"><i></i></div><h3>Xoay ngang điện thoại để chơi</h3><p>Thiên Nhiên Gọi Mời cần màn hình nằm ngang để thấy trọn bản đồ và các thẻ.</p><button class="b go" data-rotfs>Toàn màn hình và xoay ngang</button><p style="margin-top:14px"><a href="../../index.html" style="color:#fff">Về Menu trò chơi</a></p></div></div>`; } else if(ro) ro.remove(); }
    fitRows(); keepSc.forEach(([c,t,l])=>{ const e=root.querySelector('.'+c); if(e&&Math.abs(e.scrollTop-t)>1){ e.scrollTop=t; } }); clearTimeout(window.__dmFR); window.__dmFR=setTimeout(fitRows,350); dragify(); try{ parkFx(S,ME,pk0); }catch(e){} fxAnim(S,ME); celebrate(S,ME); pasToast(S,ME); { const tb=root.querySelector('.dm-seat.me .sb-res,.dm-seat.me .sb-tap,.dm-seat.me .pickr'); if(tb&&tb.dataset.sv!=='1'){ const sb=root.querySelector('.dm-seat.me .st-board'); const col=root.querySelector('.dm-table.side .dm-seats'); if(sb&&col){ const r=sb.getBoundingClientRect(), c=col.getBoundingClientRect(); if(r.top<c.top||r.bottom>c.bottom) col.scrollTo({top:col.scrollTop+r.top-c.top-8,behavior:'smooth'}); } } } requestAnimationFrame(()=>requestAnimationFrame(()=>root.querySelectorAll('[data-fto]').forEach(el=>{ el.classList.remove('lit','out'); el.classList.add(el.dataset.fto); }))); clearTimeout(diceT); if(root.querySelector('.dm-dice')) diceT=setTimeout(()=>{ const d=root.querySelector('.dm-dice'); if(d) d.remove(); },2600);
    if(use3d){ const slot=$('#dm3dSlot'); if(slot&&DM3D.mount(slot)){ const pickH=myTurn&&!S.pend?[...new Set(moves.map(m=>m.h))]:[];
      const badges=S.trail.map((k,i)=>{ if(i===0) return null; const d=dest.find(m=>m.to===i);
        if(i===E) return null;
        const cq=myTurn&&S.pend&&S.pend.k==='campq'&&S.pend.pos===i;
        if(cq) return {html:`<span class="d3-bd ${S.pend.nok?'cq-pick':'cq-no'}" ${S.pend.nok?'data-campq="normal"':''} title="Làm như bình thường">${A.stopBadge(k)}</span><span class="d3-camp cq-pick" data-campq="camp" title="Cắm trại">${A.tent(15,'#e07a2a')}</span>`,cls:'cq'};
        return {html:`<span class="d3-bd" title="${DM_SITE_N[k]}" ${d&&S.campTok&&S.campTok[i]?`data-aq="normal" data-to="${i}"`:''}>${A.stopBadge(k)}</span>${S.campTok&&S.campTok[i]?`<span class="d3-camp ${d?'cq-pick':''}" title="Điểm cắm trại" ${d?`data-aq="camp" data-to="${i}"`:''}>${A.tent(15,'#e07a2a')}</span>`:''}`,cls:(d?'go':'')+(d&&d.fire?' fire':'')+(k==='tram'?' tram':''),to:d?i:null}; });
      DM3D.update(S,{me:ME,dest:dest.map(m=>m.to),selH,pickH,colors:S.seats.map((s,i)=>pcol(i)),season:S.sIdx,badges,
        onPick:i=>{ if(dest.some(m=>m.to===i)) clickTo(i); else if(myTurn&&!S.pend&&dest.length) say('Không đi tới ô này được: chỉ đi tới các ô đang sáng (không đi lùi, ô có người phải dập lửa trại).'); },onHiker:h=>{ selH=h; render(S0,ME0,api); }}); if(dice3d) DM3D.dice(dice3d[0],dice3d[1]); } }
    const tr=$('#dmTrail'); if(tr){ const t=tr.querySelector('.ms.go')||tr.querySelector('.hkw.sel'); if(t&&tr.scrollWidth>tr.clientWidth){ const el=t.closest('.ms')||t; const x=el.offsetLeft-tr.clientWidth/3; if(Math.abs(tr.scrollLeft-x)>40) tr.scrollLeft=x; } }
    syncTopBar(S,ME,sc);
  }
  /* ===== Thanh lượt chơi tích hợp vào tb-top ===== */
  /* nút phụ (nhật ký, phóng to/thu nhỏ) nằm trong menu ba chấm, không chiếm chỗ trên thanh */
  function dmMenuX(){ const dd=document.getElementById('tb-dd'); if(!dd||dd.dataset.dmx) return; dd.dataset.dmx='1';
    const ref=document.getElementById('tb-rules');
    const add=(id,html,fn)=>{ const b=document.createElement('button'); b.type='button'; b.className='tbtn'; b.id=id; b.innerHTML=html; b.onclick=e=>{ e.stopPropagation(); dd.classList.remove('open'); fn(); }; if(ref&&ref.parentNode) ref.parentNode.insertBefore(b,ref); else dd.appendChild(b); };
    add('dm-logbtn','Nhật ký ván',()=>{ showLog=!showLog; render(S0,ME0,api); });
    if(isPhone()){ const z=d=>()=>{ const u=d===0?1:Math.max(.6,Math.min(2.5,uzGet()*(d>0?1.2:1/1.2))); localStorage.setItem('dm-uz',u.toFixed(3)); applyZ(); };
      const r=document.createElement('div'); r.className='nv-co'; r.innerHTML='<span>Cỡ bàn</span><button type="button" id="dm-zout" aria-label="Thu nhỏ bàn chơi">−</button><button type="button" id="dm-zin" aria-label="Phóng to bàn chơi">+</button><button type="button" id="dm-zfit" aria-label="Vừa màn hình">⤢</button>'; [['zout',-1],['zin',1],['zfit',0]].forEach(([k,d])=>{ r.querySelector('#dm-'+k).onclick=e=>{ e.stopPropagation(); z(d)(); }; }); if(ref&&ref.parentNode) ref.parentNode.insertBefore(r,ref); else dd.appendChild(r); } }
  function syncTopBar(S,ME,sc){
    const tb=document.querySelector('.tb-top'); if(!tb) return;
    document.body.classList.add('dm-game');
    let bar=document.getElementById('dm-plbar');
    if(!bar){ bar=document.createElement('div'); bar.id='dm-plbar'; bar.className='dm-plbar';
      const h1=tb.querySelector('h1'), ref=h1?h1.nextSibling:tb.querySelector('#tb-menubtn');
      tb.insertBefore(bar,ref);
      bar.addEventListener('click',e=>{ const el=e.target.closest('[data-view]'); if(el&&onClick) onClick(e); });
    }
    const E=S.trail.length-1, N=S.seats.length;
    /* dựng 1 lần; sau đó chỉ đổi chữ/lớp khi dữ liệu thật sự đổi (không tạo lại ảnh đại diện, không đổi kích thước ô) */
    if(bar.children.length!==N||bar._n!==N){ bar._n=N; bar.innerHTML=S.seats.map((s,i)=>`<button type="button" class="dmp" data-view="${i}"><span class="dmp-ord">${i+1}</span><span class="dmp-av"></span><span class="dmp-nm"></span><span class="dmp-sc"></span></button>`).join(''); }
    S.seats.forEach((s,i)=>{ const el=bar.children[i]; if(!el) return; const q=S.P[i], turn=S.turn===i&&S.phase==='play', me=i===ME, done=q.h[0]>=E&&q.h[1]>=E;
      el.style.setProperty('--pc',pcol(i));
      const cls='dmp'+(turn?' on':'')+(me?' me':'')+(done&&S.phase==='play'?' dn':''); if(el.className!==cls) el.className=cls;
      const nm=nmOf(S,i,ME), key=nm+'|'+(s.uid||'')+'|'+(s.bot?1:0)+'|'+(s.av||'');
      if(el._k!==key){ el._k=key; el.querySelector('.dmp-av').innerHTML=Table.API.chip(i,'s'); el.querySelector('.dmp-nm').textContent=nm; el.title=nm; }
      const t=String(sc[i].total), se=el.querySelector('.dmp-sc'); if(se.textContent!==t) se.textContent=t; });
  }
  function hint(S,ME,P,moves){ const E=S.trail.length-1;
    if(S.phase==='over') return 'Ván đã kết thúc.';
    if(S.phase==='color') return DM.colTurn(S)===ME?'Chọn 1 trong 2 màu nhân vật.':'Chờ '+api.esc(nmOf(S,DM.colTurn(S),ME))+' chọn màu nhân vật…';
    if(S.phase==='passion') return P&&P.pas==null?'Chọn 1 thẻ Đam mê.':'Chờ mọi người chọn thẻ Đam mê…';
    if(S.turn!==ME) return 'Lượt của <b>'+api.esc(S.seats[S.turn].name)+'</b>.';
    const pd=S.pend; if(!pd){ if(!moves.length) return 'Không còn nước đi.'; return DM.lastOnTrail(S,ME)?'Chỉ còn bạn trên đường: đi thẳng tới Cuối đường, mỗi người leo núi làm 1 hành động ở đó.':'Lượt của bạn: chạm một <b>điểm sáng</b> để đi tới (không đi lùi). Điểm đã có người chỉ vào được khi dập lửa trại.'; }
    return {pickcan:'Xúc xắc ra Bình nước: chọn 1 bình nước trên bàn (30 giây).',discard:'Ba lô quá 12: chọn tài nguyên để bỏ (30 giây).',campq:'Điểm cắm trại: làm như bình thường hoặc cắm trại (30 giây).',camp:'Chọn 1 ô ở khu cắm trại (30 giây).',cstep:'Cắm trại: hoàn tất phần thưởng (30 giây).',vista:'Điểm ngắm cảnh: chụp ảnh hoặc nhận 1 Bình nước (30 giây).',place:'Chọn ô đặt Bình nước vừa nhận (30 giây).',pay:'Chọn 1 tài nguyên để đổi lấy 1 Động vật (30 giây).',passion:'Bạn đã hoàn thành Đam mê! Chọn 1 phần thưởng.',
      act:pd.chain?'Bạn có thể mua tiếp thẻ phong cảnh nếu đủ tài nguyên, hoặc bấm Xong.':pd.where==='end'?'Cuối đường: chọn 1 trong 3 ô.':pd.where==='shop'?'Chợ đồ dùng: mua 1 Đồ dùng.':'Trạm phong cảnh: dự trữ 1 thẻ, hoặc mua 1 hay nhiều thẻ.',
      can:'Bạn vừa nhận Nước: đổ vào 1 hàng bình để nhận thưởng của cả hàng (mỗi hàng 1 lần/mùa).'}[pd.k]||''; }
  function picker(P,max,opts){ opts=opts||{}; const left=max-sum(pick);
    return `<div class="pick"><div class="have">${K.filter(k=>!(opts.noA&&k==='A')).map(k=>{ const av=P.t[k]-(pick[k]||0); return `<button class="tkb" data-pk="${k}" ${av>0&&left>0?'':'disabled'}>${A.tok(k,26)}<small>${av}</small></button>`; }).join('')}</div>
      <div class="chosen">Đã chọn ${sum(pick)}${max>1?'/'+max:''}: ${K.map(k=>Array.from({length:pick[k]||0},()=>`<button class="tkc" data-unpk="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div></div>`; }
  function photoBox(S,ME,P,btn){ const max=S.bug===ME&&!P.bugUsed?2:1; if(DM.tokN(P)<1) return '<p>Bạn chưa có tài nguyên để chụp ảnh.</p>';
    return `<p>Đổi 1 tài nguyên lấy 1 Ảnh (1 điểm).${max>1?` Bạn có ${A.bug(16)} Bọ rùa: được đổi thêm 1 tài nguyên để chụp ảnh thứ 2.`:''}${DM_PAS[P.pas]&&P.pflip==='gear'&&DM_PAS[P.pas].gk==='wph2'?' Trả bằng Động vật được 2 Ảnh.':''}</p>${picker(P,max)}<div class="btns"><button class="b go" ${btn} ${sum(pick)>=1?'':'disabled'}>Chụp ảnh</button></div>`; }
  function parkBox(S,ME,P,pd){ const chain=pd.chain;
    const bv=S.pvis.map((pid,i)=>{ const can=DM.canVisit(S,P,pid,false); if(chain&&!can) return A.parkCard(pid,{cls:'sm dim',small:true}); return A.parkCard(pid,{cls:'sm'+(can?' can':''),small:true,foot:`<div class="pk-act">${can?`<button class="b go sm" data-visit="board:${i}" title="Mua">${A.parkIcon(14)}</button>`:''}${chain?'':`<button class="b sm" data-reserve="board:${i}" title="Dự trữ">${A.resIcon(16)}</button>`}</div>`}); }).join('');
    const rv=P.res.map((pid,i)=>{ const can=DM.canVisit(S,P,pid,true); return A.parkCard(pid,{cls:'sm'+(can?' can':''),small:true,foot:can?`<div class="pk-act"><button class="b go sm" data-visit="res:${i}" title="Mua">${A.parkIcon(14)}</button></div>`:''}); }).join('');
    return `<p class="sm">${A.parkIcon(16)} mua · ${A.resIcon(16)} dự trữ</p>
      <div class="row sm">${bv}${S.pdeck.length&&!chain?`<div class="deckwrap">${A.cardBack('Lá úp',S.pdeck.length)}<button class="b sm" data-reserve="deck:0" title="Dự trữ lá úp">${A.resIcon(16)}</button></div>`:''}</div>${rv?`<h5>${A.resIcon(14)}</h5><div class="row sm">${rv}</div>`:''}`; }
  /* Đồ dùng: LUÔN 4 ô cố định (lá úp + 3 thẻ). Thẻ bị mua thì ô đó để trống đúng chỗ, không làm các ô khác to ra hay co lại. */
  function gearSlots(S,ME,gM,gsun,bt,offG){
    const dk=S.gdeck.length, cd=DM.gearCost(S,ME,'deck'), canD=gM&&gsun>=cd;
    let h=dk?`<div class="cw gdeck">${A.gearBack(dk)}<div class="cbt">${bt('Mua úp',canD,'data-gear="deck"',offG||`Không đủ Nắng: lá úp cần ${cd} Nắng, bạn có ${gsun}.`)}</div></div>`:'<div class="cw gslot" aria-hidden="true"></div>';
    for(let i=0;i<3;i++){
      const gid=S.gvis[i];
      if(gid==null){ h+='<div class="cw gslot" aria-hidden="true"></div>'; continue; }
      const c=DM.gearCost(S,ME,gid), can=gM&&gsun>=c;
      h+=`<div class="cw">${A.gear(gid,Object.assign(gM?{cls:can?'can':'',cost:c}:{},{noname:true}))}<div class="cbt">${bt('Mua',can,`data-gear="${i}"`,offG||`Không đủ Nắng: thẻ này cần ${c} Nắng, bạn có ${gsun}.`)}</div></div>`;
    }
    return h;
  }
  function gearBox(S,ME,P){ const sun=P.t.S+P.t.A;
    return `<div class="row sm">${S.gvis.map((gid,i)=>{ const c=DM.gearCost(S,ME,gid); const can=sun>=c; return A.gear(gid,{cls:can?'can':'',cost:c,foot:`<button class="b ${can?'go':''}" data-gear="${i}" ${can?'':'disabled'}>${A.bootIcon(14)}</button>`}); }).join('')}
      ${S.gdeck.length?`<div class="deckwrap">${A.gearBack(S.gdeck.length)}<button class="b ${sun>=DM.gearCost(S,ME,'deck')?'go':''}" data-gear="deck" ${sun>=DM.gearCost(S,ME,'deck')?'':'disabled'}>${A.tok('S',14)}${A.tok('S',14)}</button></div>`:''}</div>`; }
  function campqH(S,ME){ const pd=S.pend; if(ME<0||!pd||pd.k!=='campq'||S.turn!==ME) return ''; const k=S.trail[pd.pos];
    return `<div class="dm-canq dm-campq"><h4>${A.tent(26,'#e07a2a')} Ô này có điểm cắm trại</h4><p>Bạn muốn làm gì? ${cdown(pd)}</p><div class="cpq-ops"><button type="button" class="cpq-o camp" data-campq="camp">${A.tent(44,'#e07a2a')}<b>Cắm trại</b><small>Bỏ hành động ô này, chọn 1 ô ở khu cắm trại</small></button><button type="button" class="cpq-o norm ${pd.nok?'':'off'}" ${pd.nok?'data-campq="normal"':'data-why="Không làm được hành động của ô này lúc này."'}><span class="cpq-bd">${A.stopBadge(k)}</span><b>Ô thường</b><small>${DM_SITE_TXT[k]||DM_SITE_N[k]||''}</small></button></div></div>`; }
  function canqH(S,ME,cu){ const P=ME>=0&&S.P[ME]; if(!P||!S.pend||S.pend.k!=='can'||S.turn!==ME) return campqH(S,ME); const rs=P.cans.map((row,r)=>!P.rowUsed[r]&&(row[0]!=null||row[1]!=null)?r:-1).filter(r=>r>=0);
    return `<div class="dm-canq"><h4>${A.tok('W',26)} Đổ Nước vào bình?</h4><p>Bạn vừa nhận Nước (đang có <b>${P.t.W||0}</b>). Chạm 1 hàng để đổ 1 Nước vào bình và nhận thưởng của hàng, hoặc giữ Nước làm tài nguyên trong ba lô.</p><div class="cq-rows">${rs.map(r=>`<button type="button" class="cq-r" data-row="${r}"><span class="cq-n">Hàng ${r+1}</span>${A.canRow(P.cans[r],false)}</button>`).join('')}</div><div class="cq-bt">${cu?`<button type="button" class="b cq-ud" data-undo>↶ Hoàn tác</button>`:''}<button type="button" class="b cq-no" data-done>Giữ làm tài nguyên · không đổ</button></div></div>`; }
  function sheet(S,ME,P,myTurn){
    if(!myTurn||!S.pend) return ''; const pd=S.pend;
    if(pd.k==='vista') return `<div class="dm-sheet mini">${A.tok('P',20)} Chạm 1 tài nguyên trong ba lô để chụp ảnh · hoặc chạm 1 ${A.canSmall(18)} ở Căng tin ${cdown(pd)}</div>`;
    if(pd.k==='campq') return '';
    if(pd.k==='camp') return `<div class="dm-sheet mini">${A.tent(20,'#e07a2a')} Chạm 1 ô sáng ở khu cắm trại ${cdown(pd)}</div>`;
    if(pd.k==='cstep'){ const st=pd.st, hd=`<h4>${A.tent(22,'#e07a2a')} Cắm trại ${cdown(pd)}</h4>`;
      if(st.t==='payAny') return `<div class="dm-sheet">${hd}<p>Trả ${st.n} tài nguyên bất kỳ.</p>${picker(P,st.n)}<div class="btns"><button class="b go" data-cact="pay" ${sum(pick)===st.n?'':'disabled'}>Trả</button></div></div>`;
      if(st.t==='any'){ const n=sum(gpick); return `<div class="dm-sheet">${hd}<p>Chọn ${st.n} tài nguyên muốn nhận.</p><div class="pick"><div class="have">${K.map(k=>`<button class="tkb" data-gk="${k}" ${n<st.n?'':'disabled'}>${A.tok(k,26)}<small>+</small></button>`).join('')}</div><div class="chosen">Đã chọn ${n}/${st.n}: ${K.map(k=>Array.from({length:gpick[k]||0},()=>`<button class="tkc" data-ungk="${k}">${A.tok(k,22)}</button>`).join('')).join('')||'<i>chưa chọn</i>'}</div></div><div class="btns"><button class="b go" data-cact="gain" ${n===st.n?'':'disabled'}>Nhận</button></div></div>`; }
      if(st.t==='pick2') return `<div class="dm-sheet">${hd}<p>Nhận 1 Núi hoặc 1 Rừng, cộng 1 Nắng hoặc 1 Nước.</p><div class="p2"><div>${['M','F'].map(k=>`<button class="tkb ${p2.a===k?'on':''}" data-p2a="${k}">${A.tok(k,30)}</button>`).join('<b>/</b>')}</div><i>+</i><div>${['S','W'].map(k=>`<button class="tkb ${p2.b===k?'on':''}" data-p2b="${k}">${A.tok(k,30)}</button>`).join('<b>/</b>')}</div></div><div class="btns"><button class="b go" data-cact="pick2" ${p2.a&&p2.b?'':'disabled'}>Nhận</button></div></div>`;
      if(st.t==='can') return `<div class="dm-sheet">${hd}<p>Chọn 1 Bình nước, sau đó chọn ô đặt.</p><div class="cvis">${S.cvis.map((c,i)=>A.canTok(c,{cls:'pickc',attr:`data-ccan="${i}"`})).join('')}${S.cstack.length?`<button class="ct back pickc" data-ccan="-1" title="Rút ngẫu nhiên">?</button>`:''}</div></div>`;
      if(st.t==='ph1') return `<div class="dm-sheet">${hd}<p>Được đổi 1 tài nguyên bất kỳ lấy 1 Ảnh (không bắt buộc).</p>${picker(P,1)}<div class="btns"><button class="b go" data-cact="photo" ${sum(pick)===1?'':'disabled'}>Chụp ảnh</button><button class="b" data-cact="skip">Bỏ qua</button></div></div>`;
      return ''; }
    if(pd.k==='pickcan') return `<div class="dm-sheet mini">${A.canSmall(18)} Chạm 1 Bình nước ở Căng tin ${cdown(pd)}</div>`;
    if(pd.k==='discard') return `<div class="dm-sheet mini">Ba lô quá 12: chạm ${pd.n} tài nguyên muốn bỏ (${sum(pick)}/${pd.n}) ${cdown(pd)}</div>`;
    if(pd.k==='place') return `<div class="dm-sheet mini">${A.canTok(pd.cid)} Chạm 1 ô trống sáng trên bình nước ${cdown(pd)}</div>`;
    if(pd.k==='pay') return `<div class="dm-sheet mini">Chạm 1 tài nguyên trong ba lô để đổi lấy ${A.tok('A',20)} ${cdown(pd)}</div>`;
    if(pd.k==='freeg') return `<div class="dm-sheet"><h4>${A.bootIcon(22)} = 0 ${cdown(pd)}</h4>${gearBox(S,ME,P)}</div>`;
    if(pd.k==='passion'){ const p=DM_PAS[P.pas], bg=['#ffd974','#5bd0e6','#87be75','#ec8b60','#9b82d3'][p.col], pc=pcol(ME);
      return `<div class="dm-ov pfov"><div class="ce-card pfc" style="--pc:${pc}"><div class="ce-t">★ Hoàn thành Đam mê! ★</div><div class="ce-n">${api.esc(p.name)} · chọn 1</div>
        <div class="pf-two" style="--pbg:${bg}">
          <button type="button" class="pf-o" data-pflip="gear"><span class="pf-box">${A.pasGearIc(P.pas,34)}</span><span class="pf-d">${api.esc(DM_PAS_GEAR(p))}</span></button>
          <button type="button" class="pf-o" data-pflip="end"><span class="pf-box">${A.pasEndIc(P.pas,34)}</span><span class="pf-d">${api.esc(DM_PAS_END(p))}</span></button>
        </div></div></div>`; }
    if(pd.k==='act'){ const w=pd.where, end=w==='end';
      if(w==='park') endMode='park'; else if(w==='shop') endMode='gear'; else if(pd.chain) endMode='park';
      const lbl={park:'Thẻ phong cảnh',photo:'Chụp ảnh',gear:'Đồ dùng'};
      const tabs=end&&!pd.chain?`<div class="em-tabs">${['park','photo','gear'].map(m=>`<button type="button" class="b ${endMode===m?'go':''}" data-endmode="${m}">${lbl[m]}</button>`).join('')}</div>`:'';
      let body='';
      if(endMode==='park'){ const rv=P.res.map((pid,i)=>DM.canVisit(S,P,pid,true)?A.parkCard(pid,{cls:'sm can',small:true,foot:`<div class="pk-act act2"><button type="button" class="b go" data-visit="res:${i}">Mua</button></div>`}):'').join(''); body=`<span class="am-t">Chạm <b>Mua</b> hoặc <b>Dự trữ</b> ngay trên thẻ phong cảnh.</span>${rv?`<div class="am-res"><small>${A.resIcon(14)} Thẻ dự trữ:</small>${rv}</div>`:''}`; }
      else if(endMode==='photo') body=`<span class="am-t">${A.tok('P',18)} Chạm 1 tài nguyên trong ba lô để chụp ảnh.</span>`;
      else if(endMode==='gear') body=`<span class="am-t">Chạm <b>Mua</b> ngay trên thẻ đồ dùng (trả bằng ${A.tok('S',14)}).</span>`;
      else body='<span class="am-t">Chọn 1 trong 3 ô ở Cuối đường.</span>';
      const ttl=end?A.tent(20)+' Cuối đường':w==='shop'?A.bootIcon(18)+' Chợ đồ dùng':A.parkIcon(18)+' Ngắm cảnh';
      return `<div class="dm-sheet actmini"><b class="am-h">${ttl}</b>${tabs}${body}<button type="button" class="b am-x" data-pass>${pd.chain?'Xong':'Bỏ qua'}</button></div>`; }
    if(pd.k==='can') return '';
    return ''; }
  const campBarHS=(S,o)=>A.campBar(S.campBars[S.sIdx],Object.assign({used:S.campUsed,colors:S.seats.map((s,i)=>pcol(i)),ok:ME0>=0?[0,1,2,3].map(i=>DM.cellOk(S,ME0,i)):null},o||{}));
  /* ---------- hoạt ảnh xúc xắc và nhận tài nguyên (công khai cho mọi người) ---------- */
  const DIE_ROT=['rotateX(0deg) rotateY(0deg)','rotateY(-180deg)','rotateY(-90deg)','rotateY(90deg)','rotateX(-90deg)','rotateX(90deg)'];
  const DIE_FACE=['rotateY(0deg)','rotateY(180deg)','rotateY(90deg)','rotateY(-90deg)','rotateX(90deg)','rotateX(-90deg)'];
  function cube(f){ return `<div class="dcube"><div class="dc-in" data-f="${f}">${DM.DICE.map((d,i)=>`<div class="dc-f" style="transform:${DIE_FACE[i]} translateZ(34px)">${A.diceFace(i,i===2?24:26)}</div>`).join('')}</div></div>`; }
  const rc=sel=>{ const e=document.querySelector(sel); return e?e.getBoundingClientRect():null; };
  /* mua thẻ phong cảnh: thẻ bay về người mua + nhãn "ai lấy", thẻ mới được bốc ra lật vào chỗ trống */
  let lastParkFx=null; window.__dmT=()=>({S0,ME0,parkFx,snapParks,render,api});
  function snapParks(){ try{ const els=[...(root?root.querySelectorAll('.pn.parks .row .cw'):[])]; return {pv:(window.__dmPv||[]).slice(),it:els.map(e=>({html:e.innerHTML,r:e.getBoundingClientRect()}))}; }catch(e){ return {pv:[],it:[]}; } }
  function parkFx(S,ME,pk0){ const pv=S.pvis.slice(); window.__dmPv=pv;
    if(lastParkFx===null){ lastParkFx=S.fx?S.fx.n:0; return; }
    if(!S.fx||S.fx.n===lastParkFx) return; lastParkFx=S.fx.n; if(S.fx.t!=='park') return;
    const pid=S.fx.pid, seat=S.fx.seat, idx=pk0.pv.indexOf(pid); const it=idx>=0?pk0.it[idx]:null;
    const to=rc(`.dm-table .dm-seat[data-seat="${seat}"]`)||rc(`.dm-seat[data-seat="${seat}"]`)||rc(`.pl[data-view="${seat}"]`);
    const who=seat===ME?'Bạn':api.esc(S.seats[seat].name);
    if(it&&it.r.width&&to){ const el=document.createElement('div'); el.className='dmtake'; el.innerHTML=it.html; Object.assign(el.style,{left:it.r.left+'px',top:it.r.top+'px',width:it.r.width+'px',height:it.r.height+'px','--pc':pcol(seat)});
      const lb=document.createElement('div'); lb.className='dmtake-l'; lb.innerHTML='<b>'+who+'</b> lấy thẻ'; el.appendChild(lb); document.body.appendChild(el);
      const dx=to.left+to.width/2-(it.r.left+it.r.width/2), dy=to.top+to.height/2-(it.r.top+it.r.height/2);
      const an=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate(0,-14px) scale(1.12)',opacity:1,offset:.28},{transform:`translate(${dx}px,${dy}px) scale(.35)`,opacity:.2}],{duration:1100,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
      an.onfinish=()=>el.remove(); setTimeout(()=>el.remove(),1500); }
    const newIdx=[]; pv.forEach((p,i)=>{ if(pk0.pv.indexOf(p)<0) newIdx.push(i); });
    const cws=root?root.querySelectorAll('.pn.parks .row .cw'):[]; newIdx.forEach((i,j)=>{ const c=cws[i]; if(!c) return;
      c.animate([{transform:'perspective(600px) rotateY(90deg) scale(.7)',opacity:0},{transform:'perspective(600px) rotateY(0) scale(1.06)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:650,delay:700+j*150,easing:'ease-out',fill:'backwards'}); }); }
  function flyTok(from,to,k,delay){ return; if(!from||!to) return; const el=document.createElement('div'); el.className='dmfly'; const zz=Math.max(.55,Math.min(1,window.DM_Z||1)); const sz=Math.round(26*zz); el.style.width=el.style.height=sz+'px'; el.innerHTML=A.tok(k,sz);
    const x0=from.left+from.width/2-sz/2, y0=from.top+from.height/2-sz/2, x1=to.left+to.width/2-sz/2, y1=to.top+to.height/2-sz/2; Object.assign(el.style,{left:x0+'px',top:y0+'px'}); document.body.appendChild(el);
    el.animate([{transform:'translate(0,0) scale(.8)',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1,offset:.12},{transform:`translate(${(x1-x0)*.5}px,${(y1-y0)*.5-18}px) scale(1)`,opacity:1,offset:.55},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(.85)`,opacity:1,offset:.92},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(.7)`,opacity:0}],{duration:950,delay,easing:'ease-in-out',fill:'both'}).onfinish=()=>el.remove(); }
  function popBadge(to,k,n,delay){ if(!to) return; const b=document.createElement('div'); b.className='dmbadge'; b.innerHTML=A.tok(k,18)+'<b>+'+n+'</b>'; Object.assign(b.style,{left:(to.left+to.width*.55)+'px',top:(to.top+to.height*.2)+'px',animationDelay:delay+'ms'}); document.body.appendChild(b); setTimeout(()=>b.remove(),2300+delay); }

  /* lật thẻ Đam mê: chúc mừng hiện trên cả bàn chơi cho mọi người */
  const flipMem={};
  const pasMem={};
  function pasToast(S,ME){ S.P.forEach((P,i)=>{ const was=pasMem[i]; pasMem[i]=P.pas; if(was===undefined||was!=null||P.pas==null||i===ME) return;
      const t=document.createElement('div'); t.className='dm-ptoast'; t.style.setProperty('--pc',pcol(i));
      t.innerHTML=`<div class="pt-h">${A.hiker(pcol(i),20)} <b>${api.esc(nmOf(S,i,ME))}</b> chọn Đam mê</div>${A.pasCard(P.pas,{cls:'sm'})}<div class="pt-n">${api.esc(DM_PAS[P.pas].name)}</div>`;
      let box=document.querySelector('.dm-ptoasts'); if(!box){ box=document.createElement('div'); box.className='dm-ptoasts'; document.body.appendChild(box); }
      box.appendChild(t); setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),500); },4000); }); }
  function celebrate(S,ME){ S.P.forEach((P,i)=>{ const was=flipMem[i]; flipMem[i]=P.pflip||null; if(was===undefined||!P.pflip||was) return;
      const who=i===ME?'Bạn':api.esc(nmOf(S,i,ME)), col=pcol(i), p=DM_PAS[P.pas];
      const o=document.createElement('div'); o.className='dm-cele'; o.style.setProperty('--pc',col);
      const conf=Array.from({length:60},(_,k)=>`<i style="left:${Math.random()*100}%;background:${['#f7b52a','#1fb3d1','#5a9e3f','#e0612c','#7a5ac0','#fff'][k%6]};animation-delay:${(Math.random()*0.6).toFixed(2)}s;animation-duration:${(2+Math.random()*1.6).toFixed(2)}s;transform:rotate(${Math.random()*360|0}deg)"></i>`).join('');
      const bg=['#ffd974','#5bd0e6','#87be75','#ec8b60','#9b82d3'][p?p.col:0];
      o.innerHTML=`<div class="rays"></div><div class="cf">${conf}</div><div class="ce-card big"><div class="ce-t">🎉 Chúc mừng <b>${who}</b>!</div><div class="ce-sub">đã hoàn thành Đam mê</div>
        <div class="ce-flip" style="--pbg:${bg}"><div class="ce-fi"><div class="ce-face fr">${A.pasCard(P.pas)}</div><div class="ce-face bk"><div class="ce-c" style="--pbg:${bg}"><div class="ce-in">${P.pflip==='gear'?A.pasGearIc(P.pas,40):A.pasEndIc(P.pas,40)}</div></div></div></div></div>
        <div class="ce-n">${p?api.esc(p.name):''}</div>${p?`<div class="ce-d">${api.esc(P.pflip==='gear'?DM_PAS_GEAR(p):DM_PAS_END(p))}</div>`:''}</div>`;
      document.body.appendChild(o); o.addEventListener('click',()=>o.remove());
      try{ SFX.fanfare&&SFX.fanfare(); }catch(e){} setTimeout(()=>{ try{ SFX.flip&&SFX.flip(); }catch(e){} },1100); setTimeout(()=>{ try{ (SFX.win||SFX.chime)&&(SFX.win||SFX.chime)(); }catch(e){} },1700);
      setTimeout(()=>{ o.classList.add('out'); setTimeout(()=>o.remove(),600); },7000); }); }
  function fxAnim(S,ME){ const esc=api.esc; let diceDelay=0, dieRect=null;
    if(lastDfx===null){ lastDfx=S.dfx?S.dfx.n:0; lastGx=S.gx?S.gx.n:0; return; }
    if(S.dfx&&S.dfx.n!==lastDfx){ lastDfx=S.dfx.n; { const D=S.dfx;
      document.querySelectorAll('.dmdice').forEach(x=>x.remove()); const o=document.createElement('div'); o.className='dmdice';
      const who=D.seat===ME?'Bạn':esc(S.seats[D.seat].name);
      const res=D.r.map(r=>{ const d=DM.DICE[r.f]; return `<div class="dd-line">${A.diceFace(r.f,22)}<span>Ra mặt <b>${d.t}</b> → ${d.can?(r.alt?'bình nước đã đầy nên nhận 1 Nước thay thế':'nhận 1 Bình nước (tự chọn ô đặt vào hàng bình nước)'):'nhận '+d.t+' vào ba lô'}.</span></div>`; }).join('');
      o.innerHTML=`<div class="dd-board" style="--pc:${pcol(D.seat)}"><div class="dd-cubes">${D.r.map(r=>cube(r.f)).join('')}</div><div class="dd-who">${who}</div></div>`;
      document.body.appendChild(o); { const mr=rc('#dm3dSlot')||rc('.dm-map-wrap'); if(mr){ o.classList.add('onboard'); Object.assign(o.style,{left:mr.left+'px',top:mr.top+'px',width:mr.width+'px',height:mr.height+'px'}); } } o.addEventListener('click',()=>o.remove());
      o.querySelectorAll('.dc-in').forEach((c,i)=>{ const f=+c.dataset.f; c.animate([{transform:`rotateX(${720+Math.random()*360}deg) rotateY(${540+Math.random()*360}deg) translateY(-120px)`},{transform:`rotateX(${Math.random()*40}deg) rotateY(${Math.random()*40}deg) translateY(10px)`,offset:.8},{transform:DIE_ROT[f]}],{duration:1300,delay:i*150,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'}); });
      try{ SFX.clack&&SFX.clack(2); }catch(e){}
      setTimeout(()=>o.classList.add('done'),1400); setTimeout(()=>{ o.classList.add('out'); setTimeout(()=>o.remove(),500); },window.DM_PHONE?6500:5200);
      diceDelay=1500; dieRect=o.querySelector('.dd-cubes').getBoundingClientRect(); } }
    if(S.gx&&S.gx.n!==lastGx){ lastGx=S.gx.n; {
      const src=dieRect&&diceDelay?dieRect:(S.fx&&S.fx.t==='move'?rc(`.d3-b[data-i="${S.fx.to}"]`)||rc('#dm3dSlot'):rc('#dm3dSlot')||rc('.dm-hint'));
      const by={}; S.gx.list.forEach(x=>{ const key=x.seat+':'+x.k; by[key]=(by[key]||0)+x.n; });
      let j=0; Object.entries(by).forEach(([key,n])=>{ const [seat,k]=key.split(':'); const to=rc(`.dm-table .dm-seat[data-seat="${seat}"] .sb-bp`)||rc(`.dm-seat[data-seat="${seat}"]`)||rc(`.pl[data-view="${seat}"]`);
        for(let c=0;c<Math.min(n,5);c++) flyTok(src,to,k,diceDelay+(j++)*140); popBadge(to,k,n,diceDelay+j*140+900); }); } } }
  /* máy tính: rê chuột vào thẻ/ô là hiện giải thích ngay, không cần bấm */
  (function(){ if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const tip=document.createElement('div'); tip.className='dm-htip'; document.body.appendChild(tip); let cur=null;
    const place=e=>{ const r=tip.getBoundingClientRect(); let x=e.clientX+16, y=e.clientY+18; if(x+r.width>innerWidth-8) x=e.clientX-r.width-12; if(y+r.height>innerHeight-8) y=e.clientY-r.height-12; tip.style.left=Math.max(6,x)+'px'; tip.style.top=Math.max(6,y)+'px'; };
    addEventListener('mouseover',e=>{ if(e.target.closest('.pc,.stile.st2')){ tip.classList.remove('on'); return; } const el=e.target.closest('#dm [title],.dm-ov [title],.d3-b[title],.d3-bd[title]'); if(!el){ tip.classList.remove('on'); cur=null; return; }
      if(el!==cur){ cur=el; if(!el.dataset.tip){ el.dataset.tip=el.getAttribute('title'); } el.removeAttribute('title'); const t=el.dataset.tip; if(!t){ tip.classList.remove('on'); return; } const i=t.indexOf(': '); tip.innerHTML=i>0&&i<40?`<b>${t.slice(0,i)}</b>${t.slice(i+2)}`:t; tip.classList.add('on'); } place(e); });
    addEventListener('mousemove',e=>{ if(tip.classList.contains('on')) place(e); });
    addEventListener('mouseout',e=>{ if(cur&&!cur.contains(e.relatedTarget)){ tip.classList.remove('on'); cur=null; } });
  })();
  /* ===== bảng & chú thích kéo thả được, khóa cuộn game phía sau ===== */
  const ovPos={};
  /* chụm 2 ngón để phóng to / thu nhỏ cả bàn chơi trên điện thoại */
  (function(){ let p0=null; const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    addEventListener('touchstart',e=>{ if(ZM&&e.touches.length===2&&!document.documentElement.classList.contains('dm-lock')){ p0={d:dist(e.touches),u:uzGet(),y:scrollY,cy:(e.touches[0].clientY+e.touches[1].clientY)/2}; } },{passive:true});
    addEventListener('touchmove',e=>{ if(!p0||e.touches.length!==2) return; e.preventDefault(); const u=Math.max(.6,Math.min(2.5,p0.u*dist(e.touches)/p0.d)); localStorage.setItem('dm-uz',u.toFixed(3)); applyZ(); const k=u/p0.u; scrollTo(scrollX,(p0.y+p0.cy)*k-p0.cy); },{passive:false});
    const end=e=>{ if(p0&&e.touches.length<2) p0=null; }; addEventListener('touchend',end); addEventListener('touchcancel',end); })();
  function dragEl(box,key,store){ if(box._drag) return; box._drag=1;
    const bar=document.createElement('div'); bar.className='dm-grip'; bar.innerHTML='<i></i><span>Chạm giữ và kéo để di chuyển</span>'; box.insertBefore(bar,box.firstChild);
    const p=store[key]||{x:0,y:0}; box.style.transform=`translate(${p.x}px,${p.y}px)`;
    let sx,sy,ox,oy,id=null,moved=false;
    box.addEventListener('pointerdown',e=>{ if(e.button>0) return; id=e.pointerId; sx=e.clientX; sy=e.clientY; const q=store[key]||{x:0,y:0}; ox=q.x; oy=q.y; moved=false; });
    box.addEventListener('pointermove',e=>{ if(id!==e.pointerId) return; const dx=e.clientX-sx, dy=e.clientY-sy;
      if(!moved){ if(Math.hypot(dx,dy)<8) return; moved=true; try{ box.setPointerCapture(id); }catch(_){} box.classList.add('dragging'); }
      e.preventDefault(); const q=store[key]||{x:0,y:0}; const r=box.getBoundingClientRect(); const bx=r.left-q.x, by=r.top-q.y;
      let x=ox+dx, y=oy+dy; x=Math.max(-bx-r.width+90,Math.min(innerWidth-bx-90,x)); y=Math.max(-by-r.height+80,Math.min(innerHeight-by-50,y));
      store[key]={x,y}; box.style.transform=`translate(${x}px,${y}px)`; });
    const up=e=>{ if(id!==e.pointerId) return; id=null; box.classList.remove('dragging'); if(moved){ box._justDragged=Date.now(); } };
    box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
    box.addEventListener('click',e=>{ if(box._justDragged&&Date.now()-box._justDragged<350){ e.stopPropagation(); e.preventDefault(); } },true); }
  function dragify(){ document.querySelectorAll('.dm-ov .bx').forEach(b=>{ const h=b.querySelector('h3'); dragEl(b,'ov:'+(h?h.textContent:'x'),ovPos); });
    document.documentElement.classList.toggle('dm-lock',!!document.querySelector('.dm-ov,.dm-ftip')); }
  const tipPos={};
  function openTip(card){ const src=card.querySelector('.pc-tip,.st-tip'); closeTip(); if(!src) return;
    const cs=getComputedStyle(card); const f=document.createElement('div'); f.className='dm-ftip'; f.style.setProperty('--tc',(cs.getPropertyValue('--pcc')||cs.getPropertyValue('--tc')||'#3f9a45').trim()||'#3f9a45');
    f.innerHTML=`<button type="button" class="ft-x" aria-label="Đóng">×</button><div class="ft-in">${src.innerHTML}</div>`; document.body.appendChild(f);
    const r=card.getBoundingClientRect(), w=f.offsetWidth, hh=f.offsetHeight; let x=r.right+10, y=r.top;
    if(x+w>innerWidth-8){ x=r.left-w-10; if(x<8){ x=Math.max(8,Math.min(innerWidth-w-8,r.left)); y=r.bottom+8; } }
    if(y+hh>innerHeight-8) y=Math.max(8,innerHeight-hh-8); if(y<8) y=8;
    f.style.left=x+'px'; f.style.top=y+'px'; delete tipPos.t; dragEl(f,'t',tipPos);
    f.querySelector('.ft-x').addEventListener('click',closeTip); document.documentElement.classList.add('dm-lock'); }
  function closeTip(){ document.querySelectorAll('.dm-ftip').forEach(x=>x.remove()); document.documentElement.classList.toggle('dm-lock',!!document.querySelector('.dm-ov')); }
  addEventListener('pointerdown',e=>{ if(document.querySelector('.dm-ftip')&&!e.target.closest('.dm-ftip,[data-pasinfo],[data-seainfo]')) closeTip(); },true);
  function fitTip(card){ const t=card&&card.querySelector('.pc-tip,.st-tip'); if(!t) return; t.classList.remove('flipL','flipB'); const r=t.getBoundingClientRect(); if(r.right>innerWidth-6) t.classList.add('flipL'); const r2=t.getBoundingClientRect(); if(r2.left<6){ t.classList.remove('flipL'); t.classList.add('flipB'); } }
  addEventListener('mouseover',e=>{ const c=e.target.closest('.pc,.stile.st2'); if(c) fitTip(c); });
  /* bảng Cuối đường co theo chiều cao dải đường mòn, không để thừa khoảng trắng */
  const fitEnd=()=>{ if(!root) return; const sl=root.querySelector('.dm-table #dm3dSlot'), en=root.querySelector('.dm-table .mp-end'); if(!sl||!en) return; en.style.zoom=1; en.style.height=''; const H=sl.offsetHeight; if(H>40){ en.style.height=H+'px'; const h=en.scrollHeight; if(h>H+2) en.style.zoom=(H/h).toFixed(3); } };
  let endRO=null;
  function fitVis(){ document.querySelectorAll('.gc-vis').forEach(v=>{ if(!v.firstElementChild||!v.firstElementChild.classList.contains('gv-in')){ const w=document.createElement('span'); w.className='gv-in'; while(v.firstChild) w.appendChild(v.firstChild); v.appendChild(w); } const w=v.firstElementChild; w.style.zoom=1; const k=(v.clientWidth-6)/w.scrollWidth; w.style.zoom=k<1?k.toFixed(3):1; }); }
  const ZC={};
  addEventListener('scroll',e=>{ const de=document.documentElement; if(!de.classList.contains('dm-fit')) return; if(scrollY||scrollX) scrollTo(0,0); if(de.scrollTop) de.scrollTop=0; if(document.body.scrollTop) document.body.scrollTop=0; },{passive:true,capture:true});
  // Đồ dùng: cỡ thẻ chỉ phụ thuộc bề rộng khung (1 ô lá úp 92 + 3 ô thẻ 132 + 3 khe 6px), không phụ thuộc số thẻ còn lại
  function fitGears(){ root.querySelectorAll('.pn.gears').forEach(p=>{ const row=p.querySelector('.row'); if(!row) return; const cs=getComputedStyle(p), w=p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight); if(!(w>0)) return; const v=Math.max(.4,Math.min(1,(w-20)/(92+3*132))).toFixed(3); if(row.style.getPropertyValue('--gz')!==v) row.style.setProperty('--gz',v); }); }
  function fitRows(){ if(!root) return; fitGears(); fitPage(); fitGears(); fitVis(); fitEnd(); root.querySelectorAll('.dm-up.t3 .pn.cansv .cvis').forEach(cv=>{ const n=cv.children.length; cv.style.setProperty('zoom',n<=3?'.6':'.5','important'); cv.style.setProperty('gap',n<=3?'6px':'3px','important'); }); if(!endRO&&window.ResizeObserver){ endRO=new ResizeObserver(()=>fitEnd()); } const sl0=root.querySelector('#dm3dSlot'); if(endRO&&sl0&&!sl0._ro){ sl0._ro=1; endRO.observe(sl0); } root.querySelectorAll('.dm-seat.big [data-fan]').forEach(f=>{ const k=[...f.children].filter(c=>!c.classList.contains('iv-empty')); if(k.length<2) return; k.forEach(c=>c.style.marginLeft=''); const w=k[0].offsetWidth, W=f.clientWidth-4, gap=6; let m=gap; if(k.length*w+(k.length-1)*gap>W) m=(W-k.length*w)/(k.length-1); k.slice(1).forEach(c=>c.style.marginLeft=Math.round(m)+'px'); }); root.querySelectorAll('[data-bfit]').forEach(b=>{ const x=b.querySelector('.sbx'); if(x) x.style.zoom=Math.min(1.2,(b.clientWidth-4)/640).toFixed(3); }); root.querySelectorAll('.dm-up .parks .row,.dm-tabc .parks .row').forEach(r=>{ const sec=r.parentElement, avail=sec.clientWidth-30, hh0=(sec.querySelector('h4')||{offsetHeight:0}).offsetHeight, ah=sec.clientHeight-hh0-22, need=r.scrollWidth; if(need>0){ let z=Math.min(r.closest('.dm-table')?1.6:.72,avail/need); if(r.closest('.dm-up.t3')&&sec.classList.contains('parks')){ const nh=r.scrollHeight; if(nh>0) z=Math.min(1.6,avail/need,Math.max(z,ah/nh)); } const cur=parseFloat(r.style.zoom)||1; if(z<cur-0.005||z>cur+0.05) r.style.zoom=z.toFixed(3); else r.style.zoom=cur; } }); }
  let _fpT=0,_fpSig=''; function fitPage(){ const n=performance.now(); if(n-_fpT<40) return; _fpT=n; try{ const t=root&&root.querySelector('.dm-table.side'), m=t&&t.querySelector('.dm-tmain'); if(t&&m){ const sig=innerWidth+'x'+innerHeight+'|'+Math.round(t.getBoundingClientRect().top)+'|'+m.innerHTML.length+'|'+(window.DM_Z||1)+'|'+m.style.zoom+'|'+t.style.height; if(sig===_fpSig&&m.style.zoom) return; fitPage0(); _fpSig=innerWidth+'x'+innerHeight+'|'+Math.round(t.getBoundingClientRect().top)+'|'+m.innerHTML.length+'|'+(window.DM_Z||1)+'|'+m.style.zoom+'|'+t.style.height; return; } }catch(e){} fitPage0(); }
  function fitPage0(){ const de=document.documentElement, t=root&&root.querySelector('.dm-table.side'), m=t&&t.querySelector('.dm-tmain'); const ok=t&&m&&(!ZM||Math.abs(uzGet()-1)<.01)&&!(window.DM_PHONE&&!ZM); if(!ok){ de.classList.remove('dm-fit'); if(t){ t.style.height=''; } if(m){ m.style.zoom=''; } return; } de.classList.add('dm-fit'); if(scrollY) scrollTo(0,0); if(de.scrollTop) de.scrollTop=0; if(document.body.scrollTop) document.body.scrollTop=0; { const mi=m.querySelector('.dm-mine'); if(mi) m.style.setProperty('--mineH',mi.offsetHeight+'px'); } const z=ZM?(window.DM_Z||1):1; const top=t.getBoundingClientRect().top; const Hs=Math.max(200,innerHeight-top-6); t.style.height=(Hs/z).toFixed(1)+'px'; const H=t.clientHeight; const prevZ=parseFloat(m.style.zoom)||0; m.style.zoom=''; let nh=m.scrollHeight; if(nh>H+1){ let k=H/nh; for(let q=0;q<2;q++){ m.style.zoom=k.toFixed(4); nh=m.scrollHeight*k; if(nh>H+1) k=k*H/nh; else break; } if(prevZ&&Math.abs(k-prevZ)<0.012&&m.scrollHeight*prevZ<=H+6) k=prevZ; m.style.zoom=k.toFixed(4); } }
  addEventListener('resize',()=>fitRows());
  function fireFrom(i,lit){ const p=fireMem[i]; fireMem[i]=lit; return (p===undefined?lit:p)?'lit':'out'; }
  function area(S,i,ME){ const P=S.P[i], esc=api.esc, mine=i===ME, sy=DM.syms(P), col=pcol(i);
    const pasShow=P.pas!=null;
    return `<div class="dm-inv ${mine?'':'other'}" style="--pc:${col}"><div class="iv-hd"><h4>${mine?'Hành trang của bạn':'Hành trang của '+esc(S.seats[i].name)}</h4>${!mine?'<button class="b sm" data-view="'+ME+'">Về hành trang của bạn</button>':''}
        <span class="hkst">${P.h.map(x=>`<span>${A.hiker(col,16)} ${x===0?'Đầu đường':x>=S.trail.length-1?'Cuối đường':DM_SITE_N[S.trail[x]]}</span>`).join('')}<span>${A.fire(P.fire,18)} ${P.fire?'Lửa còn cháy':'Lửa đã tắt'}</span>${S.bug===i?`<span>${A.bug(18)} Bọ rùa</span>`:''}</span></div>
      <div class="iv-main v2">
        <div class="iv-sec iv-pack"><div class="iv-lb">${A.backpack(col,16)} Ba lô <small class="${DM.tokN(P)>12?'over':''}">${DM.tokN(P)}/12</small><span class="bp-bar ${DM.tokN(P)>12?'over':''}"><i style="width:${Math.min(100,DM.tokN(P)/12*100)}%"></i></span></div><div class="tk-row">${K.map(k=>`<span class="tkc2 ${P.t[k]?'':'z'}">${A.tok(k,40)}<b>${P.t[k]}</b></span>`).join('')}<span class="tkc2 ph ${P.ph?'':'z'}">${A.tok('P',40)}<b>${P.ph}</b></span></div></div>
        <div class="iv-sec iv-bottle"><div class="iv-lb">Bình nước</div><div class="crows">${P.cans.map((row,r)=>A.canRow(row,P.rowUsed[r])).join('')}</div></div>
        <div class="iv-sec iv-pas"><div class="iv-lb">Đam mê</div>${pasShow?A.pasCard(P.pas,{flip:P.pflip,cls:'sm'}):`<div class="iv-empty">Chưa chọn</div>`}</div>
        <div class="iv-sec iv-fire ${P.fire?'lit':'out'}"><div class="iv-lb">Lửa trại</div><div class="fsw ${fireFrom(i,P.fire)}" data-fto="${P.fire?'lit':'out'}">${A.fireSign()}</div><small>${P.fire?'Còn cháy: được vào điểm đã có người (dập lửa)':'Đã tắt: tới Cuối đường hoặc sang mùa mới để nhóm lại'}</small></div>
        <div class="iv-sec iv-gl"><div class="iv-lb">Đồ dùng (${P.gear.length})</div><div class="gl">${P.gear.map(g=>A.gear(g,{nocost:true,cls:'sm'})).join('')||'<div class="iv-empty">Mua ở Chợ đồ dùng hoặc Cuối đường</div>'}</div></div>
      </div>
      <div class="iv-parks"><div><div class="iv-lb">Thẻ đã dự trữ (${P.res.length})</div>${P.res.length?`<button type="button" class="res-stack" data-resview="${i}" title="Bấm để xem tất cả thẻ dự trữ">${P.res.slice(-3,-1).map((_,k)=>`<span class="rs-ghost" style="--k:${k+1}"></span>`).join('')}${A.parkCard(P.res[P.res.length-1],{small:true,cls:'sm'})}${P.res.length>1?`<span class="rs-n">${P.res.length}</span>`:''}</button>`:'<div class="iv-empty">Chưa dự trữ</div>'}</div>
        <div><div class="iv-lb">Thẻ phong cảnh đã mua (${P.parks.length}) <small>${['F','M','S','W','A'].map(k=>A.tok(k,14)+sy[k]).join(' ')}</small></div><div class="fan" data-fan>${P.parks.map(pid=>A.parkCard(pid,{small:true,cls:'sm done'})).join('')||'<div class="iv-empty">Chưa mua thẻ nào</div>'}</div></div></div></div>`; }
  /* bảng cá nhân kiểu Parks: bình nước + ba lô, đam mê, lửa trại, đồ dùng, thẻ — cùng cỡ cho mọi người */
  function seat(S,i,ME,sc,big){ const P=S.P[i], esc=api.esc, mine=i===ME, sy=DM.syms(P), col=pcol(i), E=S.trail.length-1, n=DM.tokN(P);
    const turn=S.turn===i&&S.phase==='play', done=P.h[0]>=E&&P.h[1]>=E;
    const where=x=>x===0?'Đầu đường':x>=E?'Cuối đường':DM_SITE_N[S.trail[x]];
    return `<section data-seat="${i}" class="dm-seat ${big?'big':''} ${mine?'me':''} ${turn?'turn':''} ${done&&S.phase==='play'?'done':''}" style="--pc:${col}">
      <header class="st-hd"><span class="st-av">${A.hiker(col,26)}</span><span class="st-nm"><b>${esc(nmOf(S,i,ME))}</b><small>${P.h.map(where).join(' · ')}</small></span>
        ${mine?'':`<span class="st-hpas" title="Đam mê — bấm để xem">${P.pas!=null?A.pasCard(P.pas,{flip:P.pflip,cls:'sm'}):''}</span>
        <span class="st-hfire" title="${P.fire?'Lửa trại còn cháy: được vào điểm đã có người (dập lửa)':'Lửa trại đã tắt: tới Cuối đường hoặc sang mùa mới để nhóm lại'}"><span class="fsw ${fireFrom(i,P.fire)}" data-fto="${P.fire?'lit':'out'}">${A.fireSign()}</span></span>`}
        <span class="st-badges">${S.first===i?`<i title="Người đi đầu">${A.firstMark(20)}</i>`:''}${S.bug===i?`<i title="Huy hiệu Bọ rùa">${A.bug(20)}</i>`:''}</span>
        ${turn?'<span class="st-turn">Đang đi</span>':done&&S.phase==='play'?'<span class="st-turn off">Xong mùa</span>':''}<span class="st-sc">${sc}<small>đ</small></span><button type="button" class="st-big" data-bigseat="${i}" title="${big?'Thu nhỏ':'Phóng to bảng này'}">${big?'×':'⤢'}</button></header>
      <div class="st-body">
        ${seatBoard(S,i,P,ME)}
        <div class="st-gear"><div class="st-lb">${A.bootIcon(18)} Đồ dùng (${P.gear.length})</div><div class="fan" data-fan>${P.gear.map(g=>A.gear(g,{nocost:true,cls:'sm'})).join('')||'<div class="iv-empty">Chưa có</div>'}</div></div>
        <div class="st-res"><div class="st-lb">${A.resIcon(16)} Dự trữ (${P.res.length})</div>${P.res.length?`<button type="button" class="fan res-fan" data-fan data-resview="${i}" title="Bấm để xem tất cả thẻ dự trữ">${P.res.map(pid=>A.parkCard(pid,{small:true,cls:'sm'})).join('')}</button>`:'<div class="iv-empty">Trống</div>'}</div>
        <div class="st-parks"><div class="st-lb">Phong cảnh đã mua (${P.parks.length})</div><div class="fan" data-fan>${P.parks.map(pid=>A.parkCard(pid,{small:true,cls:'sm done'})).join('')||'<div class="iv-empty">Chưa mua thẻ nào</div>'}</div></div>
      </div></section>`; }

  /* bảng chai nước + ba lô (ảnh vẽ sẵn 5 màu), token bình nước trắng, nước chảy vào rãnh, 12 ô tài nguyên */
  const BFILE=['vang','xanhduong','xanhla','do','tim'], BRING={vang:'#ffca4d',xanhduong:'#39bfda',xanhla:'#6faa57',do:'#e16f40',tim:'#8266c0'}, wetMem={};
  const BROW=[229.5,392,557], BL=77.5, BR=252.5, GX=[121.3,197.8,274.2], GY=[189.9,263.9,337.7,411.4];
  function seatBoard(S,i,P,ME){ const ci=P.col!=null?P.col:i%5, f=BFILE[ci]||'xanhla', rc=BRING[f];
    const pd=i===ME&&S.phase==='play'&&S.turn===ME?S.pend:null, pk=pd?pd.k:'';
    const tapRes=pk==='vista'||pk==='pay'||pk==='discard'||(pk==='act'&&pd.where==='end'&&endMode==='photo');
    const tapPlace=pk==='place', tapRow=pk==='can';
    const mem=wetMem[i]||(wetMem[i]={}); let wat='', toks='';
    const ctok=(x,y,cid,wet,anim)=>`<div class="sbc ${wet?'wet':''} ${anim?'anim':''}" style="left:${x}px;top:${y}px"><svg viewBox="-50 -50 100 100"><circle r="44" fill="none" stroke="${rc}" stroke-width="9"/><circle r="44" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="9"/>${wet?`<g><circle class="wa" r="44" fill="none" stroke="#2fb0dc" stroke-width="9" pathLength="100"/><circle class="wa" r="44" fill="none" stroke="#2fb0dc" stroke-width="9" pathLength="100" transform="scale(1,-1)"/></g>`:''}<circle r="39.5" fill="#fff"/></svg><div class="ic">${A.canTok(cid).replace(/^<div class="ct[^>]*>/,'').replace(/<\/div>$/,'')}</div></div>`;
    P.cans.slice(0,3).forEach((row,r)=>{ const wet=!!P.rowUsed[r], anim=wet&&mem[r]===false; mem[r]=wet;
      if(wet) wat+=`<rect class="${anim?'anim':''}" x="${BL+40}" y="${BROW[r]-50}" width="${BR-BL-80}" height="100" fill="#2fb0dc"/>`;
      if(tapRow&&!wet&&(row[0]!=null||row[1]!=null)) toks+=`<div class="sb-tap row" data-row="${r}" style="top:${BROW[r]}px"></div>`;
      if(tapPlace){ if(row[0]==null) toks+=`<div class="sb-tap slot" data-place="${r}_0" style="left:${BL}px;top:${BROW[r]}px"></div>`; if(row[1]==null) toks+=`<div class="sb-tap slot" data-place="${r}_1" style="left:${BR}px;top:${BROW[r]}px"></div>`; }
      if(row[0]!=null) toks+=ctok(BL,BROW[r],row[0],wet,anim).replace('class="sbc','class="sbc l');
      if(row[1]!=null) toks+=ctok(BR,BROW[r],row[1],wet,anim); });
    const extra=P.cans.length>3?`<div class="sb-more">${P.cans.slice(3).map((row,r)=>A.canRow(row,P.rowUsed[r+3],tapPlace?{pick:r+3}:tapRow&&!P.rowUsed[r+3]&&(row[0]!=null||row[1]!=null)?{cls:'pickr',attr:`data-row="${r+3}"`}:{})).join('')}</div>`:'';
    const list=[]; K.forEach(k=>{ for(let n=0;n<P.t[k];n++) list.push(k); }); const over=list.length>12;
    const used={}; const grid=list.slice(0,12).map((k,n)=>{ let st=''; if(tapRes){ const ok=!(pk==='pay'&&k==='A'); used[k]=(used[k]||0)+1; const chosen=pk==='discard'&&used[k]<=(pick[k]||0); st=ok?` sb-res ${chosen?'chosen':''}" data-rk="${k}`:' no'; } return `<div class="sbr${st}" style="left:${GX[n%3]}px;top:${GY[(n/3)|0]}px">${A.tok(k,56)}</div>`; }).join('');
    return `<div class="st-board" data-bfit><div class="sbx">
      <div class="sb-bt"><img src="assets/board/bottle-${f}.webp?v=1" alt=""><svg class="sb-w" viewBox="0 0 330 675"><defs><mask id="wm${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="330" height="675"><image href="assets/board/wmask.png" width="330" height="675"/></mask></defs><g mask="url(#wm${i})">${wat}</g></svg>${toks}</div>
      <div class="sb-bp"><img src="assets/board/pack-${f}.webp?v=1" alt="">${grid}<div class="sb-ph" title="Ảnh: ${P.ph}">${A.tok('P',54)}<span>${P.ph}</span></div><div class="sb-cnt ${over?'over':''}">${list.length}/12</div></div>
    </div>${extra}</div>`; }
  function sound(S,ME){ if(!S.fx||S.fx.n===lastFx) return; const first=lastFx===0; lastFx=S.fx.n; if(first) return; try{ if(typeof SFX==='undefined') return; const t=S.fx.t;
    if(t==='move') SFX.stone(); else if(t==='park') SFX.chime(); else if(t==='photo') SFX.flip(); else if(t==='gear') SFX.draw(); else if(t==='can') SFX.pop(); else if(t==='season') SFX.horn(); else if(t==='over') SFX.fanfare&&SFX.fanfare(); }catch(e){} }
  function clickTo(to,ok){ const S=S0, ME=ME0; const m=DM.legalMoves(S,ME).find(x=>x.h===selH&&x.to===to); if(!m) return; if(m.fire&&!ok){ fireAsk={h:selH,to}; render(S0,ME0,api); return; } fireAsk=null; api.act({t:'move',h:selH,to}); }
  window.addEventListener('dm3d-ready',()=>{ if(S0&&api) render(S0,ME0,api); });
  let sayT=0, saidAt={};
  function say(msg,warn=true){ let t=document.getElementById('dmSay'); if(!t){ t=document.createElement('div'); t.id='dmSay'; document.body.appendChild(t); t.addEventListener('click',()=>t.classList.remove('on')); } t.className=warn?'warn':''; t.innerHTML=msg; void t.offsetWidth; t.classList.add('on'); try{ SFX.err?SFX.err():SFX.click&&SFX.click(); }catch(e){} clearTimeout(sayT); sayT=setTimeout(()=>t.classList.remove('on'),3200); }
  window.DM_SAY=say;
  { const fs1=e=>{ if(e.target.closest('#dm-fsbtn')||document.fullscreenElement) { document.removeEventListener('pointerdown',fs1,true); return; } document.removeEventListener('pointerdown',fs1,true); const d=document.documentElement; try{ Promise.resolve((d.requestFullscreen||d.webkitRequestFullscreen).call(d)).catch(()=>{}); }catch(err){} }; if(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen) document.addEventListener('pointerdown',fs1,true); }
  function cpAttrs(x,y){ for(const a of [...x.attributes]){ if(a.name!=='style'&&!y.hasAttribute(a.name)) x.removeAttribute(a.name); } for(const a of [...y.attributes]){ if(x.getAttribute(a.name)!==a.value) x.setAttribute(a.name,a.value); } }
  function morphEl(x,y){ if(x.tagName!==y.tagName){ x.replaceWith(y); return; } if(x.id==='dm3dSlot'){ cpAttrs(x,y); return; } if(x.outerHTML===y.outerHTML) return; cpAttrs(x,y);
    if(x.children.length!==y.children.length||x.children.length===0){ if(x.innerHTML!==y.innerHTML) x.innerHTML=y.innerHTML; return; }
    const tx=n=>[...n.childNodes].filter(k=>k.nodeType===3).map(k=>k.textContent).join('§');
    if(tx(x)!==tx(y)){ x.innerHTML=y.innerHTML; return; }
    const ys=[...y.children]; [...x.children].forEach((c,i)=>morphEl(c,ys[i])); }
  function morphRoot(h,lay,N){ const key=lay+':'+N+':'+(ME0>=0?ME0:'x'); if(root._lay!==key){ root._lay=key; root.innerHTML=h; return; }
    const tmp=document.createElement('div'); tmp.innerHTML=h;
    if(tmp.children.length!==root.children.length){ root.innerHTML=h; return; }
    const ys=[...tmp.children]; [...root.children].forEach((c,i)=>morphEl(c,ys[i])); }
  function onClick(e){ const S=S0, ME=ME0; { const tp=document.getElementById('dmTapTip'); if(tp) tp.classList.remove('on'); } if(!S) return; const P=ME>=0?S.P[ME]:null; let el;
    if((el=e.target.closest('.off[data-why]'))){ say(el.dataset.why); return; }
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if((el=e.target.closest('[data-bigseat]'))){ const v=+el.dataset.bigseat; bigSeat=bigSeat===v?null:v; render(S,ME,api); return; }
    if(e.target.classList&&e.target.classList.contains('dm-bigov')){ bigSeat=null; render(S,ME,api); return; }
    if((el=e.target.closest('[data-resview]'))){ resView=+el.dataset.resview; render(S,ME,api); return; }
    if(e.target.closest('[data-resclose]')&&!e.target.closest('.resbx .row')){ resView=null; render(S,ME,api); return; }
    if(e.target.closest('[data-log]')){ showLog=!showLog; render(S,ME,api); return; }
    if(e.target.classList&&e.target.classList.contains('dm-logpop')){ showLog=false; render(S,ME,api); return; }
    if((el=e.target.closest('[data-view]'))){ const v=+el.dataset.view; viewP=v===ME?null:v; render(S,ME,api); return; }

    if((el=e.target.closest('[data-seainfo]'))){ openTip(el); return; }
    if(!e.target.closest('[data-pas]')&&(el=e.target.closest('[data-pasinfo]'))){ openTip(el); return; }
    if((el=e.target.closest('[data-col]'))){ api.act({t:'color',c:+el.dataset.col}); return; }
    if((el=e.target.closest('[data-pas]'))){ api.act({t:'pas',p:+el.dataset.pas}); return; }
    if(!P) return;
    if((el=e.target.closest('[data-hiker]'))){ selH=+el.dataset.hiker; render(S,ME,api); return; }
    if((el=e.target.closest('[data-endmode]'))){ endMode=el.dataset.endmode; pick={}; render(S,ME,api); return; }
    if((el=e.target.closest('[data-aq]'))){ autoQ=null; clickTo(+el.dataset.to); return; }
    if((el=e.target.closest('[data-to]'))){ if(el.dataset.pre) preEnd=el.dataset.pre; clickTo(+el.dataset.to); return; }
    if((el=e.target.closest('[data-rk]'))){ const k=el.dataset.rk, pd=S.pend; if(!pd) return;
      if(pd.k==='discard'){ if(el.classList.contains('chosen')){ pick[k]--; if(!pick[k]) delete pick[k]; render(S,ME,api); return; } pick[k]=(pick[k]||0)+1; if(sum(pick)>=pd.n){ api.act({t:'discard',toks:Object.assign({},pick)}); } else render(S,ME,api); return; }
      if(pd.k==='pay'){ api.act({t:'pay',toks:{[k]:1}}); return; }
      api.act({t:'photo',toks:{[k]:1}}); return; }
    if((el=e.target.closest('[data-pk]'))){ const k=el.dataset.pk; pick[k]=(pick[k]||0)+1; render(S,ME,api); return; }
    if((el=e.target.closest('[data-unpk]'))){ const k=el.dataset.unpk; pick[k]--; if(!pick[k]) delete pick[k]; render(S,ME,api); return; }
    if(e.target.closest('[data-pay]')){ api.act({t:'pay',toks:Object.assign({},pick)}); return; }
    if((el=e.target.closest('[data-cvis]'))){ api.act({t:'can',i:+el.dataset.cvis}); return; }
    if(e.target.closest('[data-vphoto]')||e.target.closest('[data-ephoto]')){ api.act({t:'photo',toks:Object.assign({},pick)}); return; }
    if(e.target.closest('[data-fireok]')){ const fa=fireAsk; fireAsk=null; if(fa){ selH=fa.h; clickTo(fa.to,true); } return; }
    if(e.target.closest('[data-firecancel]')){ fireAsk=null; render(S0,ME0,api); return; }
    if((el=e.target.closest('[data-zoom]'))){ const d=+el.dataset.zoom; const u=d===0?1:Math.max(.6,Math.min(2.5,uzGet()*(d>0?1.2:1/1.2))); localStorage.setItem('dm-uz',u.toFixed(3)); applyZ(); return; }
    if(e.target.closest('[data-undo]')){ api.act({t:'undo'}); return; }
    if((el=e.target.closest('[data-pkcan]'))){ api.act({t:'pickcan',i:+el.dataset.pkcan}); return; }
    if(e.target.closest('[data-dsc]')){ api.act({t:'discard',toks:Object.assign({},pick)}); return; }
    if((el=e.target.closest('[data-campq]'))){ api.act({t:el.dataset.campq}); return; }
    if((el=e.target.closest('[data-cell]'))){ api.act({t:'cell',i:+el.dataset.cell}); return; }
    if((el=e.target.closest('[data-ccan]'))){ api.act({t:'ccan',i:+el.dataset.ccan}); return; }
    if((el=e.target.closest('[data-gk]'))){ const k=el.dataset.gk; gpick[k]=(gpick[k]||0)+1; render(S0,ME0,api); return; }
    if((el=e.target.closest('[data-ungk]'))){ const k=el.dataset.ungk; if(gpick[k]) gpick[k]--; render(S0,ME0,api); return; }
    if((el=e.target.closest('[data-p2a]'))){ p2.a=el.dataset.p2a; render(S0,ME0,api); return; }
    if((el=e.target.closest('[data-p2b]'))){ p2.b=el.dataset.p2b; render(S0,ME0,api); return; }
    if((el=e.target.closest('[data-cact]'))){ const c=el.dataset.cact;
      api.act(c==='pay'?{t:'cpay',toks:Object.assign({},pick)}:c==='gain'?{t:'cgain',g:Object.assign({},gpick)}:c==='pick2'?{t:'cpick2',a:p2.a,b:p2.b}:c==='photo'?{t:'cphoto',toks:Object.assign({},pick)}:{t:'skip'}); return; }
    if((el=e.target.closest('[data-place]'))){ const [r,s]=el.dataset.place.split('_'); api.act({t:'place',r:+r,s:+s}); return; }
    if(e.target.closest('[data-rotfs]')){ const d=document.documentElement; Promise.resolve(d.requestFullscreen?d.requestFullscreen():d.webkitRequestFullscreen&&d.webkitRequestFullscreen()).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}); return; }
    if((el=e.target.closest('[data-scr]'))){ window.scrollBy({top:(+el.dataset.scr)*Math.round(innerHeight*.6),behavior:'smooth'}); return; }
    if((el=e.target.closest('[data-mtab]'))){ mTab=el.dataset.mtab; render(S0,ME0,api); scrollTo(0,0); return; }
    if((el=e.target.closest('[data-pflip]'))){ api.act({t:'pflip',c:el.dataset.pflip}); return; }
    if(e.target.closest('[data-pass]')){ api.act({t:'pass'}); return; }
    if(e.target.closest('[data-done]')){ api.act({t:'done'}); return; }
    if((el=e.target.closest('[data-row]'))){ api.act({t:'fill',r:+el.dataset.row}); return; }
    if((el=e.target.closest('[data-visit]'))){ const [src,i]=el.dataset.visit.split(':'); api.act({t:'visit',src,i:+i}); return; }
    if((el=e.target.closest('[data-reserve]'))){ const [src,i]=el.dataset.reserve.split(':'); api.act({t:'reserve',src,i:+i}); return; }
    if((el=e.target.closest('[data-gear]'))){ const g=el.dataset.gear; api.act({t:'gear',i:g==='deck'?'deck':+g}); return; }
    tapTip(e); }
  function tapTip(e){ if(matchMedia('(hover:hover) and (pointer:fine)').matches) return; if(e.target.closest('button,a,input,select')) return; const el=e.target.closest('[title],[data-tip]'); if(!el||!document.body.contains(el)) return; let t=el.getAttribute('title')||el.dataset.tip||''; if(!t) return; if(!el.dataset.tip){ el.dataset.tip=t; el.removeAttribute('title'); }
    let tp=document.getElementById('dmTapTip'); if(!tp){ tp=document.createElement('div'); tp.id='dmTapTip'; tp.className='dm-htip'; document.body.appendChild(tp); tp.addEventListener('click',()=>tp.classList.remove('on')); }
    const i=t.indexOf(': '); tp.innerHTML=i>0&&i<40?`<b>${t.slice(0,i)}</b> ${t.slice(i+2)}`:t; tp.classList.add('on'); const r=el.getBoundingClientRect(), w=tp.offsetWidth, h=tp.offsetHeight; let x=r.left+r.width/2-w/2, y=r.top-h-8; if(y<6) y=r.bottom+8; x=Math.max(6,Math.min(innerWidth-w-6,x)); tp.style.left=x+'px'; tp.style.top=Math.min(innerHeight-h-6,y)+'px'; clearTimeout(tp._t); tp._t=setTimeout(()=>tp.classList.remove('on'),3500); }
  return {render,tickView(){}};
})();

/* ========== TIẾNG +ĐIỂM KHI LÊN ĐIỂM (score-up dùng chung) ========== */
(function(){
  if(typeof DMUI==='undefined'||!DMUI.render) return;
  var last=null;
  function getScore(S,ME){ if(ME==null||ME<0||!S||!S.P||!S.P[ME]) return null; try{ var v=DM.score(S,ME,true); return (typeof v==='number'&&isFinite(v))?v:null; }catch(e){ return null; } }
  function watch(S,ME){ var v=getScore(S,ME); if(v==null) return;
    if(last==null){ last=v; return; }
    if(v>last){ try{ if(typeof SFX!=='undefined'&&SFX.score&&SFX.ok&&SFX.ok()) SFX.score({vol:.8}); }catch(e){} }
    last=v; }
  var r=DMUI.render; DMUI.render=function(S,ME,api){ try{watch(S,ME);}catch(e){} return r.apply(this,arguments); };
})();
