const __e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ===================== CỜ TỶ PHÚ — GIAO DIỆN KIỂU APP ===================== */
const TPUI=(()=>{
  const SQ=TP.SQ, COL=TP.COL, A=TPART, $=s=>document.querySelector(s);
  let cardAt=0, cardSeen=0, cardPauseN=0, holdUntil=0, bnrTm=0, rollAt=0, flt='all', lastKey2='', sheetAt=0, lastActAt=0, curGid=null, wideNow=false, sideSig='', root=null, curApi=null, curS=null, curME=-1, sel=-1, tr=null, bkAsk=false, um='', lastRn=-1, lastCard=0, lastLand='', cardTimer=0, disp=[], moving=[], prevCash=[], boardW=0;
  const snd=n=>{ try{ if(n==='dice') SFX.noise(.3,{vol:.35,freq:1500,sweep:500,q:.8}); else if(n==='cash') SFX.tone(880,.09,{type:'triangle',vol:.22}); else if(n==='step') SFX.tone(520,.04,{type:'sine',vol:.1}); else SFX.pop(); }catch(e){} };
  const CW=[1,1,1,1,1,1,1,1,1,1,1], TOT=11, cst=c=>CW.slice(0,c-1).reduce((a,b)=>a+b,0);
  function pos(i){ if(i<=10) return [11,11-i]; if(i<=20) return [11-(i-10),1]; if(i<=30) return [1,1+(i-20)]; return [1+(i-30),11]; }
  const side=i=>i===0||i===10||i===20||i===30?'x':(i<10?'b':i<20?'l':i<30?'t':'r');
  const colOf=s=>s.g?COL[s.g]:(COL[s.k]||'#999');
  const dark=s=>s.g==='lblue'||s.g==='yellow'||s.k==='u';
  const GR=(S,p,g)=>SQ.every((q,k)=>q.g!==g||S.ow[k]===p);
  const MIXW=c=>{ const m=/^#([0-9a-f]{6})$/i.exec(c); if(!m) return c; return '#'+[0,2,4].map(k=>Math.round(parseInt(m[1].substr(k,2),16)*.78+255*.22).toString(16).padStart(2,'0')).join(''); };
  const dk=c=>'#'+[1,3,5].map(k=>Math.round(parseInt(c.substr(k,2),16)*.82).toString(16).padStart(2,'0')).join('');
  const TILES={1:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#69493c',t:'#fff7dc'},3:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#6b4a3f',t:'#fff7dc'},6:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#47bbf1',t:'#2a1a10'},8:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#3cb8f1',t:'#2a1a10'},9:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#37b6f0',t:'#2a1a10'},11:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#ea2b66',t:'#2a1a10'},13:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#e92b66',t:'#2a1a10'},14:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#e62f68',t:'#2a1a10'},16:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#fb7805',t:'#2a1a10'},18:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#f97b03',t:'#2a1a10'},19:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#fa7203',t:'#2a1a10'},21:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#cf312e',t:'#fff7dc'},23:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#cc352e',t:'#fff7dc'},24:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#cc332e',t:'#fff7dc'},26:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#f9c708',t:'#2a1a10'},27:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#fac009',t:'#2a1a10'},29:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#fac307',t:'#2a1a10'},31:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#258527',t:'#fff7dc'},32:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#207c3b',t:'#fff7dc'},34:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#1e7e40',t:'#fff7dc'},37:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#1d3365',t:'#fff7dc'},39:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#192e5f',t:'#fff7dc'},5:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#5a6b75',t:'#fff7dc'},15:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#5a6b75',t:'#fff7dc'},25:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#5a6b75',t:'#fff7dc'},35:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#5a6b75',t:'#fff7dc'},12:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#576b79',t:'#fff7dc'},28:{b:[3.9,25.6],l:[75.4,96.6],x:[9,91],c:'#556b76',t:'#fff7dc'}};
  const SPEC={chest:Object.assign({k:'chest'},{b:[3.9,28.9],l:[74.0,96.6],x:[9,91],c:'#03b19a',t:'#fff7dc'}),chance:Object.assign({k:'chance'},{b:[3.8,26.1],l:[77.0,96.6],x:[9,91],c:'#fd7600',t:'#2a1a10'}),tax1:Object.assign({k:'tax1'},{b:[3.9,30.4],l:[74.0,96.7],x:[9,91],c:'#b11d1d',t:'#fff7dc'}),tax2:Object.assign({k:'tax2'},{b:[3.8,25.1],l:[75.2,96.7],x:[9,91],c:'#162752',t:'#fff7dc'})};
  function cellInner(S,i){ const s=SQ[i];
    if(s.k==='tax') return `<div class="spsolid tax${s.amt>=200?1:2}"><div class="txb"><small>THUẾ</small><b>-${s.amt}</b><em>${s.n.replace(/^Thuế /,'')}</em></div></div>`;
    if(s.k==='chance'||s.k==='chest') return `<div class="spsolid ${s.k}"><b>${s.k==='chest'?'KHÍ VẬN':'CƠ HỘI'}</b></div>`;
    const SP=(s.k==='chance'||s.k==='chest'||s.k==='tax')?SPEC[s.k==='tax'?(s.amt>=200?'tax1':'tax2'):s.k]:null; if(TILES[i]||SP){ const T=SP||TILES[i], pr0=SP?(s.k==='tax'?'THUẾ':(s.k==='chance'?'CƠ HỘI':'KHÍ VẬN')):s.pr, nm0=SP?(s.k==='tax'?s.n.replace(/^Thuế /,'').replace(/^./,c=>c.toUpperCase())+' '+s.amt:'Rút thẻ'):s.n, imgk=SP?SP.k:([5,15,25,35].includes(+i)?'station':i), h=S.hs[i], hs=h===5?`<span class="hs">${A.hotel()}</span>`:(h?`<span class="hs">${A.house().repeat(h)}</span>`:'');
      const bh=T.b[1]-T.b[0], lh=T.l[1]-T.l[0], nl=Math.max(6,String(nm0).length), pl=Math.max(5,String(pr0).length), pw=((T.x[1]-T.x[0])/100*.0833/(pl*.52)).toFixed(5), pf=(Math.min(bh,21)*.00079).toFixed(5), nfh=(Math.min(lh,18)*.00079).toFixed(5), nfw=((T.x[1]-T.x[0])/100*.0833/(nl*.5)).toFixed(5);
      return `<img class="tileimg" src="assets/tiles/${imgk}.webp?v=16" alt="" draggable="false"><b class="tpr" style="top:${T.b[0]}%!important;height:${bh}%!important;font-size:min(calc(var(--bhh)*${pf}),calc(var(--bw)*${pw}))!important;white-space:nowrap;--pt:${T.t}">${pr0}</b><span class="tnm" style="top:${T.l[0]}%!important;height:${lh}%!important;left:${T.x[0]}%!important;right:${100-T.x[1]}%!important;font-size:min(calc(var(--bhh)*${nfh}),calc(var(--bw)*${nfw}))!important;${SP?'':`color:${T.t}!important`}">${nm0}</span>`; }
    if(s.k==='chance'||s.k==='chest'||s.k==='tax'){ const key=s.k==='tax'?(s.amt>=200?'tax1':'tax2'):s.k, ttl=s.k==='chance'?'CƠ HỘI':s.k==='chest'?'KHÍ VẬN':s.n.toUpperCase();
      return `<div class="spc"><b class="spt">${ttl}</b><img class="spm" src="assets/cells/${key}_m.webp?v=1" alt="" draggable="false">${s.k==='tax'?`<b class="taxp">${s.amt}</b>`:''}</div>`; }
    if(s.k==='go'||s.k==='jail'||s.k==='park'||s.k==='gojail') return `<img class="cornimg" src="assets/corners/${s.k}.webp?v=2" alt="${s.n}" draggable="false">`;
    const h=S.hs[i], hs=h===5?`<span class="hs">${A.hotel()}</span>`:(h?`<span class="hs">${A.house().repeat(h)}</span>`:'');
    const IK={go:'go',jail:'jail',park:'park',gojail:'gojail',chance:'chance',chest:'chest',tax:'tax',r:'r',u:s.n==='Điện lực'?'ue':'uw'};
    const ic=(s.k==='p'||s.k==='r'||s.k==='u')?`<span class="cimg">${A.scene(i)}</span>`:`<span class="ico2">${A.icon(IK[s.k])}</span>`+(s.k==='go'?'<b class="goT">XUẤT PHÁT</b>':s.k==='jail'?'<b class="cT">NHÀ TÙ</b>':s.k==='park'?'<b class="cT">BÃI ĐỖ XE</b>':s.k==='gojail'?'<b class="cT">VÀO TÙ</b>':'');
    const nm=(s.k==='go'||s.k==='jail'||s.k==='park'||s.k==='gojail')?'':`<span class="nm">${s.n}</span>`;
    const pr=s.k==='tax'?`<span class="pr">${s.amt}</span>`:'';
    const bandBg=s.k==='p'?COL[s.g]:(s.k==='r'?COL.r:(s.k==='u'?COL.u:''));
    const band=bandBg?`<i class="bd" style="background:${bandBg}"><b class="bp">${s.pr}</b></i>`:'';
    return `${band}<div class="in">${hs}${ic}${nm}${pr}</div>`; }
  function cellsHTML(S){ let h=''; for(let i=0;i<40;i++){ const o=S.ow[i], [r,c]=pos(i), sd=side(i), s=SQ[i];
      h+=`<div class="c s-${sd} k-${s.k}${s.k==='tax'?' t'+s.amt:''}${s.g==='lblue'||s.g==='yellow'?' dkc':''}${S.mg[i]?' mg':''}${S.phase==='play'&&S.pos[S.turn]===i?' now':''}" data-a="sel" data-sq="${i}" style="grid-row:${r};grid-column:${c};">${cellInner(S,i)}${S.mg[i]?'<em class="mgl">T.CHẤP</em>':''}</div>`; }
    return h; }
  function ownHTML(S){ let h=''; for(let i=0;i<40;i++){ const o=S.ow[i]; if(o<0||!SQ[i].pr) continue; const [r,c]=pos(i), cx=(cst(c)+CW[c-1]/2)/TOT*100, cy=(cst(r)+CW[r-1]/2)/TOT*100, n=S.hs[i], bt=(window.__bfx||{})[i], el=bt?Date.now()-bt:9999, bf=el<1300, dl=bf?`animation-delay:-${el}ms;`:'';
      h+=`<div class="ho${S.mg[i]?' mg':''}${bf?' build':''}" data-i="${i}" style="left:${cx}%;top:${cy}%;--oc:${['#e08a2e','#9a6130','#e8789c','#c0301f','#2f6fd6','#2f8a4c'][o%6]}"><img class="hi${n===5?' kh':''}" style="${dl}" src="assets/homes/${n===5?'t':'h'}${o%6}.webp?v=1" alt="" draggable="false">${n===5?'':(n>0?`<b style="${dl}">${n}</b>`:'')}${bf?`<i class="dust" style="${dl}"></i>`:''}</div>`; }
    return h; }
  /* ---- quân cờ ---- */
  let pulseT=-1, landT=-1, pulseTm=0, landTm=0;
  function markCells(){ const S=curS; if(!S) return; const occ=new Set(); S.seats.forEach((p,k)=>{ if(!S.bk[k]&&disp[k]!==undefined&&!moving[k]&&disp[k]===S.pos[k]) occ.add(disp[k]); });
    document.querySelectorAll('#cells .c').forEach(e=>{ const i=+e.dataset.sq; e.classList.toggle('occ',occ.has(i)); e.classList.toggle('pls',i===pulseT); e.classList.toggle('lnd',i===landT); }); }
  function pulseCell(i){ pulseT=i; clearTimeout(pulseTm); pulseTm=setTimeout(()=>{ pulseT=-1; markCells(); },330); markCells(); }
  function landCell(i){ landT=i; clearTimeout(landTm); landTm=setTimeout(()=>{ landT=-1; markCells(); },1800); markCells(); }
  function placeAll(){ const S=curS; if(!S) return; const by={}; S.seats.forEach((p,k)=>{ if(S.bk[k]) return; (by[disp[k]]=by[disp[k]]||[]).push(k); });
    S.seats.forEach((p,k)=>{ const el=document.getElementById('tk'+k); if(!el) return; if(S.bk[k]){ el.style.display='none'; return; } el.style.display='';
      const i=disp[k], r=pos(i)[0], c=pos(i)[1], g=by[i], idx=g.indexOf(k), n=g.length, cw=CW[c-1], rh=CW[r-1];
      const cell=100/TOT, ox=n>1?((idx%3)-(Math.min(n,3)-1)/2)*cell*.36:0, oy=n>3?(idx>=3?cell*.12:-cell*.1):0;
      el.style.left=((cst(c)+cw/2)/TOT*100+ox)+'%'; el.style.top=((cst(r)+rh*.76)/TOT*100+oy)+'%'; el.classList.toggle('act',S.phase==='play'&&S.turn===k); }); markCells(); }
  function walk(k){ if(moving[k]) return; moving[k]=true; const startD=disp[k]; const step=()=>{ const S=curS, t=S.pos[k], fwd=(t-disp[k]+40)%40; { const cp=S.card, q0=SQ[disp[k]]; if(cp&&cp.seat===k&&cp.n!==cardSeen&&fwd>0&&disp[k]!==startD&&q0&&(q0.k==='chance'||q0.k==='chest')&&Date.now()>=rollAt+2300){ cardSeen=cp.n; cardPauseN=cp.n; cardAt=Date.now()+1350; holdUntil=Date.now()+1400+3200; showBanner(q0.k==='chance'?'Cơ Hội!':'Khí Vận!','purple',1300); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },1360); } if(q0&&q0.k==='gojail'&&fwd>0&&disp[k]!==startD&&window.__jk!==S.rn+':'+k){ window.__jk=S.rn+':'+k; holdUntil=Date.now()+1900; cardPauseN=-1; showBanner('Bị cảnh sát bắt!','red',1700); }
    if(cardPauseN&&Date.now()<holdUntil){ setTimeout(step,Math.max(120,holdUntil-Date.now())); return; } } { const w=rollAt+2300-Date.now(); if(fwd>0&&w>0){ setTimeout(step,w); return; } } if(fwd===0){ moving[k]=false; placeAll(); landCell(disp[k]); arrive(k); tvFill(); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } if(!moving.some(Boolean)) setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },260); return; }
      if(fwd>14){ disp[k]=t; placeAll(); moving[k]=false; arrive(k); tvFill(); return; } disp[k]=(disp[k]+1)%40; placeAll(); snd('step'); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } { const dk=disp[k]; setTimeout(()=>pulseCell(dk),390); } if(disp[k]===0&&k===S.turn&&S.phase==='play') setTimeout(()=>goBonus(k),420); setTimeout(step,420); }; step(); }
  function syncTokens(S){ S.seats.forEach((p,k)=>{ if(!document.getElementById('tk'+k)){ const d=document.createElement('div'); d.id='tk'+k; d.className='tkn'; d.innerHTML=A.token(k,p.color); $('#tkl').appendChild(d); }
      if(disp[k]===undefined) disp[k]=S.pos[k]; });
    placeAll(); S.seats.forEach((p,k)=>{ if(!S.bk[k]&&disp[k]!==S.pos[k]) walk(k); }); }
  /* ---- thẻ đất ---- */
  function deed(S,i,esc,foot){ const s=SQ[i], o=S.ow[i], h0=S.hs[i]||0, CN='<img class="cn" src="assets/money/xu.svg" alt="" draggable="false">', ik=[5,15,25,35].includes(+i)?'station':i, oc=o>=0?o%6:0;
    const hi=(t,n)=>t==='t'?`<img class="dhi kh" src="assets/homes/t${oc}.webp?v=1" alt="" draggable="false">`:`<img class="dhi" src="assets/homes/h${oc}.webp?v=1" alt="" draggable="false">`.repeat(n);
    const row=(l,v,on,ic)=>`<div class="dr${on?' on':''}"><span>${l}${ic||''}</span><b>${v}${typeof v==='number'?CN:''}</b></div>`;
    let h=`<div class="dd" style="--gc:${colOf(s)};--gt:${dark(s)?'#2a1a05':'#fff'}"><div class="ddh"><small>${s.k==='p'?'GIẤY CHỦ QUYỀN':s.k==='r'?'GA TÀU':s.k==='u'?'TIỆN ÍCH':''}</small><b>${esc(s.n)}</b></div>`;
    const img=(TILES[i]||s.pr)?`<div class="ddi"><img src="assets/tiles/${ik}.webp?v=16" alt="" draggable="false">${h0?`<span class="ddh2"><img src="assets/homes/${h0===5?'t':'h'}${oc}.webp?v=1" alt="" draggable="false">${h0===5?'':'<b>'+h0+'</b>'}</span>`:''}</div>`:''; h+=img+(s.pr?`<div class="ddb"><span>Giá mua</span><b>${s.pr}${CN}</b></div>`:'');
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g), cur=o>=0&&!S.mg[i]?(h0>0?h0+1:(full?1:0)):-1; h+=`<div class="drs">`+row('Tiền thuê',R[0],cur===0)+row('Đủ bộ màu',R[0]*2,cur===1&&h0===0)+[1,2,3,4].map(k=>row('Với '+k+' nhà',R[k],cur===k+1,hi('h',k))).join('')+row('Khách sạn',R[5],cur===6,hi('t',0))+`</div><div class="ddx"><span>Xây mỗi nhà</span><b>${s.hc}${CN}</b></div>`; }
    else if(s.k==='r'){ const n=o>=0&&!S.mg[i]?Math.max(1,[5,15,25,35].filter(k=>S.ow[k]===o).length):0; h+=`<div class="drs">`+[25,50,100,200].map((x,k)=>row('Có '+(k+1)+' ga',x,n===k+1)).join('')+`</div>`; }
    else if(s.k==='u') h+=`<div class="drs">${row('Có 1 công ty','4 × xúc xắc')}${row('Có cả 2 công ty','10 × xúc xắc')}</div>`;
    else h+=`<p class="ddt">${s.k==='tax'?'Nộp '+s.amt+'D cho ngân hàng.':s.k==='go'?'Mỗi lần đi qua nhận 200D.':s.k==='jail'?'Ghé thăm nhà tù. Ai bị bắt thì ở đây.':s.k==='gojail'?'Đi thẳng vào tù, không nhận 200D.':s.k==='park'?'Nghỉ ngơi, không có gì xảy ra.':'Rút một thẻ.'}</p>`;
    if(s.pr) h+=`<div class="ddm mg"><span>Thế chấp <b>${s.pr/2}${CN}</b></span></div><div class="ddo">${foot?foot:(o>=0?`<i style="background:${S.seats[o].color}"></i>Chủ: <b>${esc(S.seats[o].name)}</b>${S.mg[i]?' (đang thế chấp)':''}${h0?' · '+(h0===5?'khách sạn':h0+' nhà'):''}`:'<em>Chưa có chủ</em>')}</div>`;
    return h+'</div>'; }
  function landCard(S,i,esc){ const s=SQ[i], o=S.ow[i], gc=colOf(s), who=S.seats[S.turn], ik=[5,15,25,35].includes(+i)?'station':i; let rows=[], cur=-1, due='';
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g); rows=[['Tiền thuê',R[0]],['Đủ bộ màu',R[0]*2],...[1,2,3,4].map(k=>['Với '+k+' nhà',R[k]]),['Khách sạn',R[5]]]; if(o>=0&&!S.mg[i]) cur=S.hs[i]>0?S.hs[i]+1:(full?1:0); if(cur>=0) due=rows[cur][1]; }
    else if(s.k==='r'){ rows=[['Có 1 ga',25],['Có 2 ga',50],['Có 3 ga',100],['Có 4 ga',200]]; if(o>=0&&!S.mg[i]){ cur=Math.max(0,[5,15,25,35].filter(k=>S.ow[k]===o).length-1); due=rows[cur][1]; } }
    else { rows=[['Có 1 công ty','4 × xúc xắc'],['Có cả 2 công ty','10 × xúc xắc']]; if(o>=0&&!S.mg[i]) cur=[12,28].filter(k=>S.ow[k]===o).length>1?1:0; }
    const foot=o<0?'Chưa có chủ — có thể mua':(S.mg[i]?'Đang thế chấp, không thu thuê':(o===S.turn?'Đất của '+esc(who.name):'Chủ: <b style="color:'+S.seats[o].color+'">'+esc(S.seats[o].name)+'</b>'+(due!==''?' · phải trả <b class="due">'+due+'</b>':'')));
    return `<div class="cdbk" data-a="cardx">${deed(S,i,esc,foot).replace('class="dd"','class="dd pop"')}</div>`; }
  const mgmtOK=(S,ME)=>ME>=0&&S.turn===ME&&['roll','end','debt'].includes(S.step)&&!S.trade&&!S.auction&&S.phase==='play';
  function mbtns(S,ME,i){ if(!mgmtOK(S,ME)||S.ow[i]!==ME) return []; const s=SQ[i], b=[];
    if(TP.canBuild(S,ME,i)&&S.step!=='debt') b.push(`<button class="tbtn pri" data-a="build" data-sq="${i}">🏠 Xây ${S.hs[i]===4?'khách sạn':'nhà'} (${s.hc})</button>`);
    if(TP.canSell(S,ME,i)) b.push(`<button class="tbtn" data-a="sellb" data-sq="${i}">Bán ${S.hs[i]===5?'khách sạn':'nhà'} (+${s.hc/2})</button>`);
    if(TP.canMort(S,ME,i)) b.push(`<button class="tbtn" data-a="mort" data-sq="${i}">Thế chấp (+${TP.mgVal(i)})</button>`);
    if(S.mg[i]&&S.step!=='debt') b.push(`<button class="tbtn ${TP.canUnmort(S,ME,i)?'pri':''}" data-a="unmort" data-sq="${i}" ${TP.canUnmort(S,ME,i)?'':'disabled'}>Chuộc (${TP.umCost(i)})</button>`);
    return b; }
  function assets(S,ME,esc){ const mine=[...Array(40).keys()].filter(i=>S.ow[i]===ME); if(!mine.length) return '<p class="sm">Bạn chưa có đất nào.</p>';
    return `<div class="al">`+mine.map(i=>{ const s=SQ[i], b=mbtns(S,ME,i); return `<div class="ar"><div class="an" data-a="sel" data-sq="${i}"><i style="background:${colOf(s)}"></i><span>${esc(s.n)}</span><small>${S.mg[i]?'thế chấp':S.hs[i]?(S.hs[i]===5?'khách sạn':S.hs[i]+' nhà'):''}</small></div><div class="ab">${b.join('')}</div></div>`; }).join('')+'</div>'; }
  const tradeable=(S,p)=>[...Array(40).keys()].filter(i=>S.ow[i]===p&&SQ[i].pr&&!(SQ[i].g&&TP.GROUPS[SQ[i].g].some(j=>S.hs[j]>0)));
  const chip=(i,on,attr,S)=>`<button class="chip${on?' on':''}" ${attr} style="--g:${colOf(SQ[i])}"><i></i>${SQ[i].n}${S.mg[i]?' (TC)':''}</button>`;
  const offerText=(S,T,esc)=>{ const L=(arr,c)=>[...arr.map(i=>SQ[i].n),...(c?[c+'D']:[])].join(', ')||'không gì'; return `<b>${esc(S.seats[T.from].name)}</b> đưa: ${esc(L(T.gp,T.gc))}<br>và muốn nhận: ${esc(L(T.wp,T.wc))}`; };
  /* ---- cửa sổ nổi ---- */
  function sheet(S,ME,esc){ const my=S.phase==='play'&&ME>=0&&S.turn===ME; let t='',b='',cls='';
    if(S.phase==='over'){ return `<div class="sh win"><div class="crown">🏆</div><h3>${esc(S.seats[S.winner].name)} là tỷ phú!</h3><p class="sm">${S.seats.map((p,i)=>`${esc(p.name)}: ${S.bk[i]?'phá sản':'$'+TP.worth(S,i)}`).join(' · ')}</p><button class="tbtn pri big" data-a="rematch">Chơi lại</button></div>`; }
    if(S.trade){ const T=S.trade; return `<div class="sh"><h3>🤝 Đề nghị trao đổi</h3><p>${offerText(S,T,esc)}</p>`+(T.to===ME?`<div class="row"><button class="tbtn pri" data-a="accept">Đồng ý</button><button class="tbtn" data-a="reject">Từ chối</button></div>`:T.from===ME?`<div class="row"><button class="tbtn" data-a="cancel">Rút lại</button></div><p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`:`<p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`)+'</div>'; }
    if(S.auction){ return ''; }
    if(false&&S.auction){ const Z=S.auction, mine=Z.cur===ME; return `<div class="sh"><h3>🔨 Đấu giá</h3><p class="bidt">Giá hiện tại <b>${Z.bid}D</b>${Z.bidder>=0?' · '+esc(S.seats[Z.bidder].name):' · chưa ai trả'}</p>`+(mine?`<div class="row c shtop">${[1,10,50,100].map(x=>`<button class="tbtn ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')}<button class="tbtn" data-a="pass">Bỏ qua</button></div>`:`<p class="sm">Đến lượt ${esc(S.seats[Z.cur].name)} trả giá…</p>`)+deed(S,Z.sq,esc)+'</div>'; }
    if(S.step==='buy'&&my){ return ''; }
    if(false&&S.step==='buy'&&my){ const q=SQ[S.buy]; return `<div class="sh"><h3>Bạn đến ${esc(q.n)}</h3><div class="row c shtop"><button class="tbtn pri big" data-a="buy" ${S.cash[ME]>=q.pr?'':'disabled'}>Mua ${q.pr}D</button><button class="tbtn big" data-a="decline">Đấu giá</button></div>${deed(S,S.buy,esc)}</div>`; }
    if(S.step==='debt'&&my){ const d=S.debt; return `<div class="sh bad"><h3>⚠️ Bạn thiếu tiền</h3><p>Cần trả <b>${d.amt}D</b>${d.to>=0?' cho '+esc(S.seats[d.to].name):''}. Bạn có ${S.cash[ME]}D.</p><p class="sm">Thế chấp đất hoặc bán nhà để gom tiền.</p>${assets(S,ME,esc)}<div class="row c"><button class="tbtn pri" data-a="settle" ${S.cash[ME]>=d.amt?'':'disabled'}>Trả tiền</button>${bkAsk?'<button class="tbtn danger" data-a="bankrupt">Chắc chắn phá sản</button>':'<button class="tbtn" data-a="bkask">Phá sản</button>'}</div></div>`; }
    if(um==='trade'&&tr&&mgmtOK(S,ME)&&S.step!=='debt'){ const mine=tradeable(S,ME), their=tr.to>=0?tradeable(S,tr.to):[];
      let h=`<div class="sh"><button class="x" data-a="close">✕</button><h3>Trao đổi</h3><div class="lbl">Chọn người</div><div class="chips">${S.seats.map((p,i)=>i!==ME&&!S.bk[i]?`<button class="chip${tr.to===i?' on':''}" data-a="tto" data-to="${i}"><i style="--g:${p.color};background:${p.color}"></i>${esc(p.name)}</button>`:'').join('')}</div>`;
      if(tr.to>=0) h+=`<div class="lbl">Bạn đưa</div><div class="chips">${mine.map(i=>chip(i,tr.gp.includes(i),`data-a="trp" data-k="gp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền (D): <input type="number" min="0" max="${S.cash[ME]}" data-tr="gc" value="${tr.gc||''}" placeholder="0"></label><div class="lbl">Bạn nhận</div><div class="chips">${their.map(i=>chip(i,tr.wp.includes(i),`data-a="trp" data-k="wp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền (D): <input type="number" min="0" max="${S.cash[tr.to]}" data-tr="wc" value="${tr.wc||''}" placeholder="0"></label><div class="row c"><button class="tbtn pri" data-a="offer">Gửi đề nghị</button></div>`;
      return h+'</div>'; }
    if(um==='free'){ const all=LIST.filter(i=>SQ[i].pr), L=all.filter(i=>flt==='all'||(flt==='free'?S.ow[i]<0:S.ow[i]>=0)); const HCs=['#e08a2e','#9a6130','#e8789c','#c0301f','#2f6fd6','#2f8a4c'];
      const tab=(k,t,n)=>`<button class="ftab${flt===k?' on':''}" data-a="ffl" data-k="${k}">${t} <small>${n}</small></button>`;
      return `<div class="sh shl"><button class="x" data-a="close">✕</button><h3>Bảng Đất Đai</h3><div class="ftabs">${tab('all','Tất cả',all.length)}${tab('free','Chưa có chủ',all.filter(i=>S.ow[i]<0).length)}${tab('own','Đã có chủ',all.filter(i=>S.ow[i]>=0).length)}</div><div class="frg">${L.map(i=>{ const q=SQ[i], o=S.ow[i], h=S.hs[i]||0, ik=[5,15,25,35].includes(+i)?'station':i, oc=o>=0?HCs[o%6]:'';
        let rt=''; if(q.k==='p'&&q.rent){ const nm=['Đất','1 nhà','2 nhà','3 nhà','4 nhà','K.sạn']; rt=q.rent.map((x,k)=>`<span class="${o>=0&&k===h?'cur':''}"><small>${nm[k]}</small>${x}</span>`).join(''); } else if(q.k==='r'){ rt=[25,50,100,200].map((x,k)=>`<span><small>${k+1} ga</small>${x}</span>`).join(''); } else rt='<span><small>1 công ty</small>4×</span><span><small>2 công ty</small>10×</span>';
        return `<div class="fc${o>=0?' ow':''}${S.mg[i]?' mg':''}" data-a="sel" data-sq="${i}" style="--g:${colOf(q)};--oc:${oc||'#888'}"><div class="fci"><img src="assets/tiles/${ik}.webp?v=16" alt="" draggable="false"><b class="fcp">${q.pr}D</b>${h?`<span class="fch"><img src="assets/homes/${h===5?'t':'h'}${o>=0?o%6:0}.webp?v=1" alt="" draggable="false">${h===5?'':`<b>${h}</b>`}</span>`:''}</div><div class="fcn">${esc(q.n)}</div><div class="fco">${o>=0?`<i></i>${esc(S.seats[o].name)}${S.mg[i]?' · thế chấp':''}${h?(h===5?' · Khách sạn':' · '+h+' nhà'):''}`:'<em>Chưa có chủ</em>'}</div><div class="fcr">${rt}</div></div>`; }).join('')}</div></div>`; }
    if(um==='log'){ return `<div class="sh"><button class="x" data-a="close">✕</button><h3>📜 Diễn biến</h3><div class="slog" style="color:#2b1a0c">${S.log.slice(0,14).map(x=>`<div>${esc(x)}</div>`).join('')}</div></div>`; }
    if(um==='assets'&&ME>=0){ return `<div class="sh"><button class="x" data-a="close">✕</button><h3>Tài sản của bạn</h3><p class="sm">Tiền mặt: <b>${S.cash[ME]}D</b></p>${assets(S,ME,esc)}</div>`; }
    if(sel>=0&&!wideNow){ const b=mbtns(S,ME,sel); return `<div class="sh"><button class="x" data-a="close">✕</button>${b.length?`<div class="row c shtop">${b.join('')}</div>`:''}${deed(S,sel,esc)}</div>`; }
    return ''; }
  const ORDER=['brown','lblue','pink','orange','red','yellow','green','dblue'], LIST=[...ORDER.flatMap(g=>TP.GROUPS[g]),5,15,25,35,12,28];
  const PP={1:[[50,50]],2:[[27,27],[73,73]],3:[[27,27],[50,50],[73,73]],4:[[27,27],[73,27],[27,73],[73,73]],5:[[27,27],[73,27],[50,50],[27,73],[73,73]],6:[[27,25],[73,25],[27,50],[73,50],[27,75],[73,75]]};
  function topDie(v,i){ return `<div class="td td${i}" style="--r:${i?-14:11}deg"><div class="tdf">${(PP[v]||[]).map(([x,y])=>`<i${v===1?' class="r"':''} style="left:${x}%;top:${y}%"></i>`).join('')}</div></div>`; }
  function landMini(S,i,esc){ const s=SQ[i],o=S.ow[i],h=S.hs[i]; const T=TILES[i], ik=[5,15,25,35].includes(+i)?'station':i; return `<div class="mc mt${sel===i?' on':''}${S.mg[i]?' mg':''}${o>=0?' ow':''}" data-a="sel" data-sq="${i}" style="--g:${colOf(s)}${o>=0?`;--o:${S.seats[o].color}`:''}"><img class="mtile" src="assets/tiles/${ik}.webp?v=16" alt="" draggable="false"><b class="mtp" style="color:${T?T.t:'#fff'}">${s.pr}D</b><b class="mtn" style="color:${T?T.t:'#fff'}">${s.n}</b>${o>=0?`<span class="mhs"><img src="assets/homes/${h===5?'t':'h'}${o%6}.webp?v=1" alt="" draggable="false">${h>0&&h<5?`<b>${h}</b>`:''}</span>`:''}${o>=0?`<span class="mo">${esc(S.seats[o].name)}</span>`:''}</div>`; }
  function miniCards(S,esc,ME){
    const card=i=>landMini(S,i,esc);
    const mine=LIST.filter(i=>ME>=0&&S.ow[i]===ME), other=LIST.filter(i=>S.ow[i]>=0&&S.ow[i]!==ME), free=LIST.filter(i=>S.ow[i]<0);
    const grp=(t,cls,arr,empty)=>`<div class="mgh ${cls}"><span>${t}</span><b>${arr.length}</b></div>`+(arr.length?arr.map(card).join(''):`<div class="mge">${empty}</div>`);
    return grp('Đất của bạn','g1',mine,'Bạn chưa có đất nào')+grp('Đất của người chơi khác','g2',other,'Chưa ai khác có đất')+grp('Chưa có chủ','g3',free,'Tất cả đất đã có chủ');
  }
  function featured(S,ME,esc){ const i=sel>=0?sel:S.pos[S.turn], b=mbtns(S,ME,i); return `<div class="fh">${sel>=0?'Thẻ đất đang xem':'Quân đang đứng ở'}</div>${deed(S,i,esc)}${b.length?`<div class="row c">${b.join('')}</div>`:''}`; }
  /* ---- vẽ ---- */
  function ledHTML(){ const H=24, V=19, t=[]; let n=0; const b=(st)=>`<i style="${st};--i:${n++}"></i>`;
    for(let k=0;k<H;k++) t.push(b(`left:${(k+.5)/H*100}%;top:calc(var(--bw)*.0048)`));
    for(let k=0;k<V;k++) t.push(b(`left:calc(100% - var(--bw)*.0048);top:${(k+.5)/V*100}%`));
    for(let k=H-1;k>=0;k--) t.push(b(`left:${(k+.5)/H*100}%;top:calc(100% - var(--bw)*.0048)`));
    for(let k=V-1;k>=0;k--) t.push(b(`left:calc(var(--bw)*.0048);top:${(k+.5)/V*100}%`));
    return t.join(''); }
  function build(){ root.innerHTML=`<div class="stage" id="stage"><div class="left"><div class="hud" id="hud"></div><div class="tp-board" id="bd"><div class="bi"><div class="grid" id="cells"></div><div class="mid" id="mid"><div class="logo"><small>★ ★ ★</small>CỜ TỶ PHÚ</div><div class="decks"><div class="dkc dkch"><img src="assets/tiles/chance.webp?v=16" alt="" draggable="false"><b>CƠ HỘI</b></div><div class="dkc dkct"><img src="assets/tiles/chest.webp?v=16" alt="" draggable="false"><b>KHÍ VẬN</b></div></div><div class="dice" id="dice"></div><div class="who" id="who"></div><div class="lg" id="lg"></div><div class="tvact" id="tvact"></div><div class="tvc" id="tvc"></div></div><div class="led" aria-hidden="true">${ledHTML()}</div><div id="own"></div><div id="tkl"></div><div id="cardp"></div></div></div></div><aside class="side" id="side"><div id="ntc"></div><div class="sfeat" id="sfeat"></div><h4 class="sh4" id="h4lands">Các ô đất</h4><div class="mcg" id="mcg"></div><h4 class="sh4">Diễn biến</h4><div class="slog" id="slog"></div></aside></div><div class="bar" id="bar"></div><div class="ov" id="ov"></div>`; }
  let curBw=600, ASP=1.2;
  function msgBtn(){ const top=document.querySelector('.tb-top'); if(!top) return; let b=document.getElementById('tp-msg');
    if(!b){ b=document.createElement('button'); b.className='tbtn'; b.id='tp-msg'; b.title='Tin nhắn'; b.setAttribute('aria-label','Tin nhắn');
      b.innerHTML='<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.7 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg><span class="bd" style="display:none"></span>';
      b.onclick=()=>{ try{ window.PBG&&PBG.openMsgr&&PBG.openMsgr(); }catch(_){} };
      if(!window.__tpMsgPoll) window.__tpMsgPoll=setInterval(()=>{ const m=document.getElementById('tp-msg'), src=document.querySelector('#msr-bub .bd'); if(!m) return; const bd=m.querySelector('.bd'), t=src?(src.textContent||'').trim():''; const on=!!t&&getComputedStyle(src).display!=='none'&&src.offsetWidth!==undefined&&(src.classList.contains('on')||t!==''); bd.textContent=t; bd.style.display=on&&t?'':'none'; },1500); }
    if(b.parentNode!==top) top.appendChild(b); }
  function fsBtn(){ const top=document.querySelector('.tb-top'); if(!top||document.getElementById('tp-fs')||!document.fullscreenEnabled) return; const b=document.createElement('button'); b.className='tbtn'; b.id='tp-fs'; b.title='Toàn màn hình'; b.setAttribute('aria-label','Toàn màn hình');
    b.innerHTML='<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    b.onclick=()=>{ try{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }catch(_){} };
    const h=top.querySelector('.home'); top.insertBefore(b,h?h.nextSibling:top.firstChild); }
  function layout(wideSide,W){
    const top=document.querySelector('.tb-top'), topH=top?(getComputedStyle(top).position==='fixed'?0:top.offsetHeight):52, H=Math.max(280,innerHeight-topH-2);
    const stage=$('#stage'), side=$('#side'), hd=$('#hud'), br=$('#bar'), lf=$('.left',root), bd=$('#bd');
    msgBtn(); root.style.height=H+'px'; root.style.overflowX='hidden'; root.style.overflowY=wideSide?'hidden':'auto'; fsBtn(); stage.classList.toggle('ws',wideSide);
    let bw;
    if(wideSide){
      ASP=1.2; bw=Math.floor(Math.max(200,Math.min((W-300-12)/1.03,(H-6)/.86,2600))); const sw=Math.max(300,W-Math.round(bw*1.03)-12);
      if(hd.parentNode!==side) side.prepend(hd); if(br.parentNode!==side) side.prepend(br);
      side.style.display=''; side.style.width=sw+'px'; side.style.height=(H-8)+'px'; side.style.maxHeight=''; side.style.position='relative'; side.style.top='';
      side.classList.remove('two'); lf.style.width=Math.round(bw*1.03)+'px';
      const od=document.getElementById('tb-ord'); if(od&&(od.parentNode!==side||od.nextSibling!==br)) side.insertBefore(od,br);
    } else {
      side.style.display='none'; side.classList.remove('two');
      { const od=document.getElementById('tb-ord'), tp=document.querySelector('.tb-top'); if(od&&tp){ if(od.parentNode!==tp){ const h1=tp.querySelector('h1'); tp.insertBefore(od,h1||tp.firstChild); } } else if(od&&od.parentNode!==document.body) document.body.appendChild(od); }
      if(hd.parentNode!==lf) lf.prepend(hd); if(br.parentNode!==lf) lf.appendChild(br);
      ASP=1; bw=Math.floor(Math.max(150,Math.min(W-6,760,H-br.offsetHeight-14))); lf.style.width=Math.min(W-2,Math.max(bw,300))+'px';
    }
    curBw=bw; const inner=bw-4; bd.style.setProperty('--bhh',Math.round(bw/ASP)+'px'); bd.style.setProperty('--bw',inner+'px'); bd.style.setProperty('--bww',bw+'px'); bd.classList.toggle('big',inner/12>=44); bd.classList.remove('tilt'); wideNow=wideSide;
  }
  function fixOd(){ const od=document.getElementById('tb-ord'); if(!od) return; const side=$('#side'), br=$('#bar'), tp=document.querySelector('.tb-top');
    if(wideNow){ if(side&&br&&br.parentNode===side&&(od.parentNode!==side||od.nextSibling!==br)) side.insertBefore(od,br); }
    else if(tp&&od.parentNode!==tp){ const h1=tp.querySelector('h1'); tp.insertBefore(od,h1||tp.firstChild); } }
  function flyDeed(html,r,seat,dd){ const pb=document.querySelectorAll('#hud .pb')[seat]; if(!pb) return; const t=pb.getBoundingClientRect(); const el=document.createElement('div'); el.className='flydeed'; el.innerHTML=html; el.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${Math.max(r.width,70)}px;z-index:99999;pointer-events:none;transform-origin:0 0`; document.body.appendChild(el);
    const sc=Math.max(.25,Math.min(.4,t.height/Math.max(r.height,80)));
    const an=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${(t.left+t.width*.3-r.left)*.5}px,${(t.top-r.top)*.5-40}px) scale(.8) rotate(-6deg)`,opacity:1,offset:.5},{transform:`translate(${t.left+t.width*.25-r.left}px,${t.top+t.height*.2-r.top}px) scale(${sc}) rotate(0)`,opacity:.9}],{duration:900,easing:'cubic-bezier(.5,0,.3,1)'});
    an.onfinish=()=>{ el.remove(); pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd&&snd('cash'); if(dd>0){ const f=document.createElement('div'); f.className='cashfly'; f.textContent='-'+dd+'D'; pb.appendChild(f); setTimeout(()=>f.remove(),1500); } }; }
  function flyMoney(seat,sqi,owner,amt){ const pb=document.querySelectorAll('#hud .pb')[seat], cell=document.querySelector('#cells .c[data-sq="'+sqi+'"]'); if(!pb||!cell) return; const a=pb.getBoundingClientRect(), c=cell.getBoundingClientRect();
    const coins=(from,to,n,done)=>{ let left=n; for(let j=0;j<n;j++){ const el=document.createElement('img'); el.src='assets/money/xu.svg'; el.style.cssText=`position:fixed;left:${from.left+from.width*.3}px;top:${from.top+from.height*.3}px;width:26px;height:26px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 3px #000a)`; document.body.appendChild(el);
        const dx=to.left+to.width/2-(from.left+from.width*.3)-13+(Math.random()*20-10), dy=to.top+to.height/2-(from.top+from.height*.3)-13+(Math.random()*20-10);
        const an=el.animate([{transform:'translate(0,0) scale(.6)',opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx*.5}px,${dy*.5-50}px) scale(1.1) rotate(180deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.8) rotate(360deg)`,opacity:.9}],{duration:750,delay:j*90,easing:'ease-in-out',fill:'backwards'}); an.onfinish=()=>{ el.remove(); if(--left===0&&done) done(); }; } };
    const pop=(r,txt,col)=>{ const f=document.createElement('div'); f.textContent=txt; f.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);font:bold 24px 'Times New Roman',serif;color:${col};text-shadow:0 0 6px #000,0 2px 0 #300;z-index:99999;pointer-events:none`; document.body.appendChild(f); f.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-70%) scale(1.2)',offset:.25},{opacity:0,transform:'translate(-50%,-190%) scale(1)'}],{duration:1400}).onfinish=()=>f.remove(); };
    const n=Math.min(8,Math.max(3,Math.round(amt/40)));
    coins(a,c,n,()=>{ cell.classList.remove('paidc'); void cell.offsetWidth; cell.classList.add('paidc'); setTimeout(()=>cell.classList.remove('paidc'),900); snd('cash'); pop(c,'-'+amt+'D','#ff5555');
      if(owner>=0){ const pb2=document.querySelectorAll('#hud .pb')[owner]; if(pb2){ const b=pb2.getBoundingClientRect(); coins(c,b,n,()=>{ pb2.classList.remove('paid'); void pb2.offsetWidth; pb2.classList.add('paid'); snd('cash'); pop(b,'+'+amt+'D','#6dff9a'); }); } } }); }
  window.__tpBusy=()=>{ const S=curS; if(!S||S.phase!=='play') return false; return moving.some(Boolean)||Date.now()<rollAt+2300||Date.now()<holdUntil||S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]); };
  function whenArrived(k,fn,extra){ let n=0; const iv=setInterval(()=>{ const S=curS; if(!S||++n>120){ clearInterval(iv); return; } if(!moving[k]&&Date.now()>=rollAt+2300&&disp[k]===S.pos[k]){ clearInterval(iv); setTimeout(fn,extra); } },150); }
  function showBanner(txt,cls,ms){ const mid=$('#mid'); if(!mid) return; let b=$('#bnr'); if(!b){ b=document.createElement('div'); b.id='bnr'; mid.appendChild(b); } b.className=''; void b.offsetWidth; b.className='on '+cls; b.textContent=txt; clearTimeout(bnrTm); bnrTm=setTimeout(()=>{ b.className=''; },ms); }
  function arrive(k){ const S=curS; if(!S||S.phase!=='play'||k!==S.turn) return; const t=S.pos[k], q=SQ[t]; if(!q) return; const nm=S.seats[k].name, o=S.ow[t]; let txt='',cls='gold',ms=0,hold=0;
    if(q.k==='tax'){ txt='Nộp thuế '+q.amt+'D'; cls='red'; ms=2200; hold=2400; }
    else if(q.k==='p'||q.k==='r'||q.k==='u'){ if(o<0){ txt=nm+' đến '+q.n; ms=1800; hold=1800; } else if(o===k){ txt='Về đất nhà mình · '+q.n; ms=1500; hold=1600; } else { txt='Trả tiền thuê cho '+S.seats[o].name; cls='red'; ms=2200; hold=2500; } }
    else if(q.k==='chance'||q.k==='chest'){ txt=q.k==='chance'?'Cơ Hội!':'Khí Vận!'; cls='purple'; ms=1300; hold=1300+3300; cardAt=Date.now()+1350; }
    else if(q.k==='jail'||q.k==='go'||q.k==='gojail'){ return; }
    if(!ms) return; holdUntil=Date.now()+hold; showBanner(txt,cls,ms); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },ms+60); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },Math.min(hold,ms+400)+80); }
  function coinBurst(from,to,n,done){ let left=n; for(let j=0;j<n;j++){ const el=document.createElement('img'); el.src='assets/money/xu.svg'; const sx=from.left+from.width/2-16, sy=from.top+from.height/2-16; el.style.cssText=`position:fixed;left:${sx}px;top:${sy}px;width:32px;height:32px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 4px #000a)`; document.body.appendChild(el);
      const dx=to.left+to.width*.25-sx+(Math.random()*30-15), dy=to.top+to.height/2-sy+(Math.random()*20-10), ux=(Math.random()*160-80), uy=-90-Math.random()*90;
      const an=el.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${ux}px,${uy}px) scale(1.3) rotate(200deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.7) rotate(540deg)`,opacity:.95}],{duration:1100,delay:j*110,easing:'ease-in-out',fill:'backwards'}); an.onfinish=()=>{ el.remove(); if(--left===0&&done) done(); }; } }
  function fireworks(ms){ const bd=$('#bd'); if(!bd) return; const old=document.getElementById('fwc'); if(old) old.remove(); const cv=document.createElement('canvas'); cv.id='fwc'; const r=bd.getBoundingClientRect(); cv.width=r.width; cv.height=r.height; cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:30'; bd.appendChild(cv); const g=cv.getContext('2d'); const P=[]; const cols=['#ff4d6d','#ffd23f','#3ddc97','#4cc9f0','#c77dff','#fff'];
    const burst=()=>{ const x=cv.width*(.15+Math.random()*.7), y=cv.height*(.12+Math.random()*.4), c=cols[(Math.random()*cols.length)|0]; for(let i=0;i<120;i++){ const a=Math.random()*6.283, v=3+Math.random()*8; P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c,s:3.5+Math.random()*3.5}); } };
    const t0=performance.now(); let nb=0; (function loop(t){ const e=t-t0; if(e>ms&&!P.length){ cv.remove(); return; } if(e<ms-600&&e>nb*380){ burst(); nb++; } g.clearRect(0,0,cv.width,cv.height); g.globalCompositeOperation='lighter'; for(let i=P.length-1;i>=0;i--){ const q=P[i]; q.x+=q.vx; q.y+=q.vy; q.vy+=.09; q.vx*=.985; q.l-=.011; if(q.l<=0){ P.splice(i,1); continue; } g.globalAlpha=q.l; g.fillStyle=q.c; g.beginPath(); g.arc(q.x,q.y,q.s*q.l+.6,0,6.283); g.fill(); } requestAnimationFrame(loop); })(t0); }
  function goBonus(k){ const S=curS; if(!S||S.bk[k]) return; const cell=document.querySelector('#cells .c[data-sq="0"]'), pb=document.querySelectorAll('#hud .pb')[k]; holdUntil=Math.max(holdUntil,Date.now()+3600); showBanner('Chúc mừng! Nhận 200D','gold',3000); fireworks(3200); snd('cash');
    if(cell&&pb){ setTimeout(()=>{ coinBurst(cell.getBoundingClientRect(),pb.getBoundingClientRect(),9,()=>{ pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd('cash'); const f=document.createElement('div'); f.className='cashfly up'; f.textContent='+200D'; pb.appendChild(f); setTimeout(()=>f.remove(),1600); }); },800); }
    setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },3700); }
  window.__cardMoney=cardMoney; window.__goBonus=goBonus; window.__jailFx=(k)=>jailFx(k);
  function jailFx(k){ const S=curS; if(!S) return; holdUntil=Math.max(holdUntil,Date.now()+3200); showBanner(S.seats[k].name+' vào tù!','red',2600); snd('pop'); const bd=$('#bd'); if(bd){ const sr=document.createElement('div'); sr.id='siren'; bd.appendChild(sr); setTimeout(()=>sr.remove(),2800); }
    const cell=document.querySelector('#cells .c[data-sq="10"]'); if(cell){ const r=cell.getBoundingClientRect(), cg=document.createElement('div'); cg.className='cage'; cg.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`; document.body.appendChild(cg); setTimeout(()=>{ cg.classList.add('out'); },2100); setTimeout(()=>cg.remove(),2700); }
    setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },3250); }
  function cardMoney(k,diff){ let n=0; const iv=setInterval(()=>{ n++; const cb=document.querySelector('#cardp .cdbk'); if(!cb&&n<14) return; clearInterval(iv); setTimeout(()=>{ const pb=document.querySelectorAll('#hud .pb')[k]; if(!pb) return; const cr=(document.querySelector('#cardp .cdbk')||$('#mid')||document.body).getBoundingClientRect(), pr=pb.getBoundingClientRect(); const amt=Math.abs(diff), cnt=Math.min(10,Math.max(4,Math.round(amt/30)));
      const pop=(r,txt,col)=>{ const f=document.createElement('div'); f.textContent=txt; f.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);font:bold 30px 'Times New Roman',serif;color:${col};text-shadow:0 0 8px #000,0 2px 0 #300;z-index:99999;pointer-events:none`; document.body.appendChild(f); f.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-80%) scale(1.25)',offset:.25},{opacity:0,transform:'translate(-50%,-200%) scale(1)'}],{duration:1600}).onfinish=()=>f.remove(); };
      if(diff>0){ coinBurst(cr,pr,cnt,()=>{ pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd('cash'); pop(pr,'+'+amt+'D','#6dff9a'); }); }
      else { pop(pr,'-'+amt+'D','#ff5555'); coinBurst(pr,cr,cnt,()=>{ snd('cash'); const cd=document.querySelector('#cardp .cdbk'); if(cd){ cd.classList.remove('hitc'); void cd.offsetWidth; cd.classList.add('hitc'); } }); } },700); },150); }
  function tvFill(){ const S=curS, ME=curME; if(!S||!curApi) return; const esc=curApi.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME; const held=Date.now()<holdUntil, rolling=Date.now()<rollAt+2300; const arrived=!moving.some(Boolean)&&!S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]);
    { const tv=$('#tvc'); if(tv){ const sq=S.seats[S.turn]; let act=S.phase==='over'?'Ván đấu đã kết thúc':(S.log[0]||'Ván Cờ Tỷ Phú bắt đầu'); act=act.replace(/tung (\d+)\+(\d+)( đôi)?/,(m,a,b,d)=>'ra số '+(+a+ +b)+(d?' (đôi)':'')).replace(/\(đôi\)/,'(đôi)'); let btn='';
      if(S.auction){ const Z=S.auction, mineA=Z.cur===ME; act=`Đấu giá ${SQ[Z.sq].n} · giá hiện tại ${Z.bid}D${Z.bidder>=0?' · '+S.seats[Z.bidder].name:' · chưa ai trả'}`+(mineA?'':` · đến lượt ${S.seats[Z.cur].name}`);
        if(mineA) btn='<div class="tvb">'+[1,10,50,100].map(x=>`<button class="tbtn ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')+'<button class="tbtn" data-a="pass">Bỏ qua</button></div>'; }
      else if(S.step==='buy'&&play){ const q=SQ[S.buy]; if(!arrived||held||rolling){ act=`${S.seats[S.turn].name} đang di chuyển…`; } else { act=`${S.seats[S.turn].name} đến ${q.n} · giá ${q.pr}D`+(my?'':' · đang cân nhắc'); btn=`<div class="tvdeed">${landMini(S,S.buy,esc)}</div>`+(my?`<div class="tvb"><button class="tbtn pri big" data-a="buy" ${S.cash[ME]>=q.pr?'':'disabled'}>Mua ${q.pr}D</button><button class="tbtn big" data-a="decline">Đấu giá</button></div>`:''); } }
      if(play&&!S.auction&&(rolling||!arrived)){ act=sq.name+(rolling?' đang tung xúc xắc…':' đang di chuyển…'); btn=''; }
      const ta=$('#tvact'); if(ta&&ta.dataset.h!==btn){ ta.dataset.h=btn; ta.innerHTML=btn; } const clean=t=>String(t).replace(/[\u{1F000}-\u{1FFFF}\u2190-\u2BFF\uFE0F\u200D]/gu,'').replace(/\s{2,}/g,' ').trim(); tv.style.setProperty('--pc',play&&sq?['#e08a2e','#9a6130','#e8789c','#c0301f','#2f6fd6','#2f8a4c'][S.turn%6]:'#6b4a14'); tv.innerHTML=(play&&sq?`<span class="tvw">${esc(sq.name)}</span>`:'')+`<span class="tva">${esc(clean(act))}</span>`; } }
  }
  function render(S,ME,api){
    setTimeout(fixOd,0); setTimeout(fixOd,350);
    curApi=api; curS=S; curME=ME; window.__GS=S;
    if(!root||!document.getElementById('tp')){ document.getElementById('tb-game').innerHTML='<div class="tp" id="tp"></div>'; root=$('#tp'); root.addEventListener('click',onClick); root.addEventListener('input',onInput); build(); addEventListener('resize',()=>{ clearTimeout(window.__tpr); window.__tpr=setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },150); }); disp=[]; moving=[]; lastRn=-1; lastCard=0; lastLand=''; }
    if(S.gid!==curGid){ curGid=S.gid; lastRn=-1; lastCard=0; lastLand=''; disp=[]; moving=[]; prevCash=[]; sel=-1; tr=null; um=''; bkAsk=false; sideSig=''; clearTimeout(cardTimer); const cpe=$('#cardp'); if(cpe) cpe.innerHTML=''; document.querySelectorAll('.tkn').forEach(e=>e.remove()); }
    const esc=api.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME, W=Math.max(300,root.clientWidth||innerWidth);
    const wideSide=(W>=900)||(W>=640&&W/innerHeight>1.4); layout(wideSide,W); const bw=curBw;
    $('#cells').innerHTML=cellsHTML(S); $('#own').innerHTML=ownHTML(S);
    // dice
    if(S.rn!==lastRn){ const d=S.dice; { const de=$('#dice'); de.classList.remove('still'); de.innerHTML=d[0]?topDie(d[0],0)+topDie(d[1],1):''; clearTimeout(window.__dst); window.__dst=setTimeout(()=>{ const e=$('#dice'); if(e) e.classList.add('still'); },(lastRn>=0&&d[0])?2300:50); } if(lastRn>=0&&d[0]){ snd('dice'); rollAt=Date.now(); window.__ra=rollAt; tvFill(); setTimeout(tvFill,2350); } lastRn=S.rn; }
    $('#who').innerHTML=play?`Lượt của <b style="color:${S.seats[S.turn].color}">${esc(S.seats[S.turn].name)}</b>`:'';
    $('#lg').innerHTML=S.log.slice(0,3).map(x=>`<div>${esc(x)}</div>`).join('');
    { const po=window.__pOw; if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.ow[i]>=0&&po.ow[i]<0){ const seat=S.ow[i], dd=(po.cash[seat]||0)-S.cash[seat]; const de=document.querySelector('#tvact .tvdeed'); const tvr=(de||$('#tvc')||document.body).getBoundingClientRect(); const html=landMini(S,i,esc);
        setTimeout(()=>flyDeed(html,tvr,seat,dd),30); showBanner(S.seats[seat].name+' đã mua '+SQ[i].n,'gold',2200); holdUntil=Math.max(holdUntil,Date.now()+2500); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2550); } } if(po.turn!==S.turn||S.ow.some((o,i)=>o>=0&&po.ow[i]<0)){ const cp2=$('#cardp'); if(cp2) cp2.innerHTML=''; clearTimeout(cardTimer); } }
      if(po&&po.gid===S.gid&&!S.ow.some((o,i)=>o>=0&&po.ow[i]<0)&&!S.hs.some((h,i)=>h>(po.hs[i]||0))){ const cardEv=S.card&&S.card.n!==po.cardn; if(cardEv){ S.seats.forEach((pl,k)=>{ const df=S.cash[k]-(po.cash[k]||0); if(df&&!S.bk[k]) cardMoney(k,df); }); } S.seats.forEach((pl,k)=>{ const dd=(po.cash[k]||0)-S.cash[k]; if(cardEv||dd<=0||S.bk[k]) return; const t=S.pos[k], q=SQ[t]; if(!q) return; let owner=-1; if(q.k==='tax'){} else if((q.k==='p'||q.k==='r'||q.k==='u')&&S.ow[t]>=0&&S.ow[t]!==k) owner=S.ow[t]; else return; whenArrived(k,()=>flyMoney(k,t,owner,dd),700); }); }
      if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.hs[i]>(po.hs[i]||0)&&S.ow[i]>=0){ (window.__bfx=window.__bfx||{})[i]=Date.now(); snd('cash'); } } }
      if(po&&po.gid===S.gid&&S.auction&&!po.auc){ showBanner('Đấu giá '+SQ[S.auction.sq].n,'purple',2000); holdUntil=Math.max(holdUntil,Date.now()+2200); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2250); }
      if(po&&po.gid===S.gid&&S.jail){ S.seats.forEach((pl,k)=>{ if(S.jail[k]>=0&&po.jail&&po.jail[k]<0&&!S.bk[k]) whenArrived(k,()=>jailFx(k),250); }); }
      window.__pOw={cardn:S.card?S.card.n:0,jail:S.jail.slice(),auc:!!S.auction,gid:S.gid,ow:S.ow.slice(),cash:S.cash.slice(),turn:S.turn,hs:S.hs.slice()}; }
    curME=ME; tvFill();
    // thẻ rút được
    const cp=S.card; if(cp&&cp.n!==lastCard&&Date.now()>=cardAt&&Date.now()>=rollAt+2300&&S.phase==='play'&&S.rolled!==undefined&&(cardPauseN===cp.n||!(S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k])))){ lastCard=cp.n; clearTimeout(cardTimer); const fr=cp.jail?'vaotu':cp.gj?'ratu':cp.deck==='chest'?'khivan':'coho';
      $('#cardp').innerHTML=`<div class="cdbk" data-a="cardx"><div class="cdimg"><div class="cdf"><div class="cdface front" style="background-image:url(assets/cards/${fr}2.webp?v=8)"><div class="cdt${cp.t.length>62?' long':''}"><b class="cdh" style="color:${cp.deck==='chest'?'#0f9c86':'#7a45d8'}">${cp.deck==='chest'?'KHÍ VẬN':'CƠ HỘI'}</b><span>${esc(cp.t)}</span><small>${esc(S.seats[cp.seat].name)}</small></div></div><div class="cdface back" style="background-image:url(assets/cards/back.webp?v=2)"></div></div></div></div>`; cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },8000); }
    const lk=S.rn+':'+S.pos[S.turn]; if(play&&S.rolled!==undefined&&Date.now()>=holdUntil&&lk!==lastLand&&!(S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]))){ lastLand=lk; const q=SQ[S.pos[S.turn]]; if(q&&(q.k==='p'||q.k==='r'||q.k==='u')&&S.ow[S.pos[S.turn]]>=0&&!(S.card&&S.card.n!==lastCard)){ clearTimeout(cardTimer); $('#cardp').innerHTML=landCard(S,S.pos[S.turn],esc); cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },7000); } }
    // hud
    const HC=['#e08a2e','#9a6130','#e8789c','#c0301f','#2f6fd6','#2f8a4c'];
    const avOf=(p,k)=>{ const a=p&&p.av; if(a&&/^https?:/.test(a)) return `<span class="pbav"><img src="${esc(a)}" alt=""></span>`; if(a&&!/^https?:/.test(a)&&a.length<=4) return `<span class="pbav em">${esc(a)}</span>`; return `<span class="pbav" style="background:${HC[k%6]}">${esc((p.name||'?').charAt(0).toUpperCase())}</span>`; };
    $('#hud').innerHTML=S.seats.map((p,i)=>{ const d=prevCash[i]===undefined?0:S.cash[i]-prevCash[i]; prevCash[i]=S.cash[i]; let nh=0,nk=0,nl=0; for(let k=0;k<40;k++){ if(S.ow[k]!==i) continue; nl++; if(S.hs[k]===5) nk++; else nh+=S.hs[k]; }
      const own=[]; for(let k=0;k<40;k++){ if(S.ow[k]===i) own.push(k); }
      const chips=own.map(k=>landMini(S,k,esc)).join('');
      return `<div class="pb${S.turn===i&&play?' turn':''}${S.bk[i]?' bk':''}${i===ME?' me':''}" style="--hc:${HC[i%6]}"><div class="pbr">${avOf(p,i)}<span class="pbch">${A.tokenMini(i)}</span><div class="pbn"><b>${esc(p.name)}</b><small>${S.bk[i]?'Phá sản':nl+' đất'+(S.jail[i]>=0?' · Tù':'')+(S.gj[i].length?' · Thẻ':'')}</small></div><div class="pbm">${S.bk[i]?'<em>Phá sản</em>':'<u>'+S.cash[i]+'</u><img class="xu" src="assets/money/xu.svg?v=1" alt="">'}${d?`<span class="dl ${d>0?'up':'dn'}">${d>0?'+':''}${d}</span>`:''}</div><div class="pbh"><span><img src="assets/homes/h${i%6}.webp?v=1" alt="">${nh}</span><span><img src="assets/homes/t${i%6}.webp?v=1" alt="">${nk}</span></div></div>${chips?`<div class="pbl">${chips}</div>`:''}</div>`; }).join('');
    { const hd=$('#hud'); if(hd&&!hd.querySelector('.fbtn')){ const b=document.createElement('button'); b.className='fbtn'; b.dataset.a='free'; b.title='Bảng đất đai'; b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 11l9-7 9 7v9H3z" fill="#4a2a06"/><rect x="10" y="13" width="4" height="7" fill="#ffe9a0"/></svg>'; hd.appendChild(b); } }
    { const nt=document.getElementById('ntc'); if(nt) nt.innerHTML='<span>🔔</span><b>'+esc(S.log[0]||'Chào mừng đến Cờ Tỷ Phú')+'</b>'; }
    syncTokens(S);
    $('#sfeat').innerHTML=sel>=0?featured(S,ME,esc):'';
    const sg=S.ow.join()+S.hs.join()+S.mg.join()+'|'+sel+'|'+ME+'|'+S.seats.map(p=>p.name).join(); if(sg!==sideSig){ sideSig=sg; $('#mcg').innerHTML=miniCards(S,esc,ME); }
    $('#slog').innerHTML=S.log.slice(0,10).map(x=>`<div>${esc(x)}</div>`).join('');
    // thanh nút
    let bar='';
    if(play&&my&&!S.trade&&!S.auction&&S.step==='roll'){ const j=S.jail[ME]>=0; bar=`<div class="bm"><button class="tbtn pri big" data-a="roll">${j?'Tung thoát tù':S.rolled?'Tung tiếp':'Tung xúc xắc'}</button>${j?`<button class="tbtn" data-a="jailpay" ${S.cash[ME]>=50?'':'disabled'}>Nộp 50</button>${S.gj[ME].length?'<button class="tbtn" data-a="jailcard">Thẻ ra tù</button>':''}`:''}</div>`; }
    else if(play&&my&&!S.trade&&!S.auction&&S.step==='end') bar=`<div class="bm"><button class="tbtn pri big" data-a="end">Kết thúc lượt</button></div>`;
    else if(play) bar=`<div class="bm wait">Chờ <b>${esc(S.seats[S.trade?S.trade.to:S.auction?S.auction.cur:S.turn].name)}</b>…</div>`;
    if(ME>=0&&!S.bk[ME]&&play) bar+=`<div class="bs">${mgmtOK(S,ME)&&S.step!=='debt'?'<button class="tbtn" data-a="trade">Trao đổi</button>':''}</div>`;
    $('#bar').innerHTML=bar; layout(wideNow,W);
    const hold=um!=='free'&&play&&S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]);
    const sh=hold?'':sheet(S,ME,esc), ov=$('#ov');  const key=sh?sh.slice(0,60)+S.step+(S.auction?S.auction.bid:''):''; if(sh&&key!==lastKey2) sheetAt=Date.now(); lastKey2=key; ov.classList.toggle('on',!!sh);
    if(ov.dataset.k!==key||true){ const st=ov.firstElementChild?ov.firstElementChild.scrollTop:0; ov.innerHTML=sh; ov.dataset.k=key; if(ov.firstElementChild&&ov.dataset.same==='1') ov.firstElementChild.style.animation='none'; if(ov.firstElementChild) ov.firstElementChild.scrollTop=st; ov.dataset.same=sh?'1':'0'; } }
  function onInput(e){ const el=e.target.closest('[data-tr]'); if(el&&tr) tr[el.dataset.tr]=Math.max(0,Math.floor(+el.value||0)); }
  function rr(){ render(curS,curME,curApi); }
  function onClick(e){ const el=e.target.closest('[data-a]'); if(!el&&e.target.classList.contains('ov')){ sel=-1; um=''; tr=null; rr(); return; } if(!el||!curApi) return; const S=curS, a=el.dataset.a, api=curApi, sq=+el.dataset.sq, ME=curME;
    const DEC=['buy','decline','bid','pass','accept','reject','settle','bankrupt','offer','sellb','mort','unmort','build'];
    if(DEC.includes(a)&&Date.now()-sheetAt<900){ return; }
    if(['roll','end','jailpay','jailcard'].includes(a)){ if(Date.now()-lastActAt<900) return; lastActAt=Date.now(); }
    if(a==='sel'){ sel=sq; snd('pop'); rr(); return; }
    if(a==='cardx'){ $('#cardp').innerHTML=''; return; }
    if(a==='close'){ sel=-1; um=''; tr=null; rr(); return; }
    if(a==='assets'){ um='assets'; sel=-1; rr(); return; }
    if(a==='ffl'){ flt=el.dataset.k; snd('pop'); rr(); return; }
    if(a==='free'){ um='free'; sel=-1; snd('pop'); rr(); return; }
    if(a==='logb'){ um='log'; sel=-1; rr(); return; }
    if(a==='trade'){ um='trade'; tr={to:-1,gp:[],wp:[],gc:0,wc:0}; sel=-1; rr(); return; }
    if(a==='bkask'){ bkAsk=true; rr(); return; }
    if(a==='tto'){ tr={to:+el.dataset.to,gp:[],wp:[],gc:0,wc:0}; rr(); return; }
    if(a==='trp'){ const k=el.dataset.k, ix=tr[k].indexOf(sq); if(ix>=0) tr[k].splice(ix,1); else tr[k].push(sq); rr(); return; }
    if(a==='offer'){ if(!tr||tr.to<0) return; const T={t:'offer',to:tr.to,gp:tr.gp,wp:tr.wp,gc:tr.gc||0,wc:tr.wc||0}; if(!TP.tradeOk(S,{from:ME,to:T.to,gc:T.gc,wc:T.wc,gp:T.gp,wp:T.wp,gj:0,wj:0})){ api.toast('Đề nghị chưa hợp lệ (kiểm tra tiền và đất)'); return; } tr=null; um=''; api.act(T); return; }
    if(a==='rematch'){ api.rematch(); return; }
    if(a==='bid'){ api.act({t:'bid',amt:S.auction.bid+(+el.dataset.inc)}); snd('cash'); return; }
    if(['roll','jailpay','jailcard','buy','decline','end','settle','pass','accept','reject','cancel','bankrupt'].includes(a)){ if(a==='buy'||a==='settle') snd('cash'); sel=-1; api.act({t:a}); return; }
    if(['build','sellb','mort','unmort'].includes(a)){ snd('cash'); api.act({t:a,sq}); return; } }
  return {render,tickView(){}};
})();
