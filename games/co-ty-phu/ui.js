const __e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ===================== CỜ TỶ PHÚ — GIAO DIỆN KIỂU APP ===================== */
const TPUI=(()=>{
  const SQ=TP.SQ, COL=TP.COL, A=TPART, $=s=>document.querySelector(s);
  let cardAt=0, cardSeen=0, cardPauseN=0, holdUntil=0, bnrTm=0, rollAt=0, flt='all', lastKey2='', sheetAt=0, lastActAt=0, curGid=null, wideNow=false, sideSig='', root=null, curApi=null, curS=null, curME=-1, sel=-1, tr=null, bkAsk=false, um='', lastRn=-1, lastCard=0, lastLand='', cardTimer=0, disp=[], moving=[], prevCash=[], boardW=0;
  const snd=n=>{ try{ if(SFX.cue&&SFX.cue(n==='dice'?'shuffle':n==='cash'?'coin':n==='step'?'place':'hide')) return; if(n==='dice') SFX.noise(.3,{vol:.35,freq:1500,sweep:500,q:.8}); else if(n==='cash') SFX.tone(880,.09,{type:'triangle',vol:.22}); else if(n==='step') SFX.tone(520,.04,{type:'sine',vol:.1}); else SFX.pop(); }catch(e){} };
  const CW=[1,1,1,1,1,1,1,1,1,1,1], TOT=11, cst=c=>CW.slice(0,c-1).reduce((a,b)=>a+b,0);
  function pos(i){ if(i<=10) return [11,11-i]; if(i<=20) return [11-(i-10),1]; if(i<=30) return [1,1+(i-20)]; return [1+(i-30),11]; }
  const side=i=>i===0||i===10||i===20||i===30?'x':(i<10?'b':i<20?'l':i<30?'t':'r');
  const colOf=s=>s.g?COL[s.g]:(COL[s.k]||'#999');
  const dark=s=>s.g==='lblue'||s.g==='yellow'||s.k==='u';
  const GR=(S,p,g)=>SQ.every((q,k)=>q.g!==g||S.ow[k]===p);
  const MIXW=c=>{ const m=/^#([0-9a-f]{6})$/i.exec(c); if(!m) return c; return '#'+[0,2,4].map(k=>Math.round(parseInt(m[1].substr(k,2),16)*.78+255*.22).toString(16).padStart(2,'0')).join(''); };
  const dk=c=>'#'+[1,3,5].map(k=>Math.round(parseInt(c.substr(k,2),16)*.82).toString(16).padStart(2,'0')).join('');
  /* ---- phép chiếu bàn 3D nghiêng: khớp với ảnh nền assets/pho/ban.webp (2560x1600) ---- */
  const HC=['#e08a2e','#9a6130','#e8789c','#2f8a4c','#c0301f','#2fa9a0'];
  const K3=96, SE=Math.sin(Math.PI/5), CE=Math.cos(Math.PI/5), R2=Math.SQRT1_2, CX=1280, CY=830-K3*CE*.08;
  const PJ=(x,z,y)=>[CX+K3*(x-z)*R2, CY+K3*((x+z)*R2*SE-(y||0)*CE)];
  /* ô dài, góc to: slot theo cạnh (khớp scene.js) */
  const EU=1.0, DU=1.46, TU=2*DU+9*EU, PPU=100;
  const SWU=k=>(k===0||k===10)?DU:EU;
  const SSU=k=>{ let s=0; for(let j=0;j<k;j++) s+=SWU(j); return s; };
  const cellGeo=i=>{ const p=pos(i), ci=p[1]-1, ri=p[0]-1; return {x:SSU(ci)+SWU(ci)/2-TU/2, z:SSU(ri)+SWU(ri)/2-TU/2, w:SWU(ci), d:SWU(ri), px:SSU(ci)*PPU, py:SSU(ri)*PPU, pw:SWU(ci)*PPU, ph:SWU(ri)*PPU}; };
  const TC=i=>{ const g=cellGeo(i); return [g.x,g.z]; };
  const OUT=i=>i%10===0?[0,0]:(i<10?[0,1]:i<20?[-1,0]:i<30?[0,-1]:[1,0]);
  const tkOf=(S,o)=>S.tk?S.tk[o]:o%6;
  const homeImg=(tk,n)=>`assets/pho/h/c${tk}_l${n}.webp?v=7`;
  const tileImg=i=>`assets/tiles/${[5,15,25,35].includes(+i)?'station':i}.webp?v=16`;
  function rentNow(S,i){ const s=SQ[i], o=S.ow[i]; if(o<0) return ''; if(S.mg[i]) return 'T.C'; if(s.k==='p'){ const h=S.hs[i]||0; return h>0?s.rent[h]:(GR(S,o,s.g)?s.rent[0]*2:s.rent[0]); } if(s.k==='r'){ const n=[5,15,25,35].filter(k=>S.ow[k]===o).length; return 25*Math.pow(2,Math.max(0,n-1)); } return [12,28].filter(k=>S.ow[k]===o).length>1?'×10':'×4'; }
  const SYM={
    go:'<svg class="cxi" viewBox="0 0 100 100"><path d="M30 22 L30 78 L74 50 Z" fill="currentColor"/></svg>',
    park:'',
    jail:'<svg class="cxi" viewBox="0 0 100 100"><rect x="26" y="28" width="48" height="44" rx="6" fill="none" stroke="currentColor" stroke-width="8"/><path d="M42 30v40M58 30v40" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
    gojail:'<svg class="cxi" viewBox="0 0 100 100"><path d="M16 42h26V30l24 20-24 20V58H16z" fill="currentColor"/><path d="M82 28v44" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>',
    tax:'<svg class="cxi" viewBox="0 0 100 100"><circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="7"/><text x="50" y="67" font-size="42" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif">₫</text></svg>',
    chance:'<svg class="cxi pop" viewBox="0 0 100 100"><text x="50" y="80" font-size="96" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif">?</text></svg>',
    chest:'<svg class="cxi pop" viewBox="0 0 100 100"><path d="M50 5 L62 37 L96 38 L69 59 L79 93 L50 72 L21 93 L31 59 L4 38 L38 37 Z" fill="currentColor"/></svg>',
    power:'<svg class="cxi pop" viewBox="0 0 100 100"><path d="M60 5 L24 57 L47 57 L41 95 L78 40 L53 40 Z" fill="currentColor"/></svg>',
    water:'<svg class="cxi pop" viewBox="0 0 100 100"><path d="M50 7 C50 7 80 46 80 66 A30 30 0 0 1 20 66 C20 46 50 7 50 7 Z" fill="currentColor"/></svg>'};
    function cellsHTML(S){ let h=''; const CN={go:'START',jail:'NHÀ TÙ',park:'BÃI ĐỖ XE',gojail:'VÀO TÙ',tax:'THUẾ',chance:'CƠ HỘI',chest:'KHÍ VẬN'};
    for(let i=0;i<40;i++){ const o=S.ow[i], p=pos(i), sd=side(i), s=SQ[i]; let inn='';
      if(s.k==='p') inn=`<span class="cn${s.n.length>9?' lg':''}">${s.n}</span><b class="cp"><i>${s.pr}</i></b>`;
      else if(s.k==='r'||s.k==='u'){ const ui=s.k==='u'?(s.n.indexOf('Điện')>=0?SYM.power:SYM.water):''; inn=`${ui}<b class="cp tx"><i>${s.n}</i></b>`; }
      else { const lbl=(s.k==='chance'||s.k==='chest')?CN[s.k].split(' ').join('<br>'):CN[s.k]; inn=`<span class="cx sp">${SYM[s.k]||''}<b>${lbl}</b>${s.k==='tax'?`<u>-${s.amt}</u>`:''}</span>`; }
      const g=cellGeo(i), cc=i===0||i===10||i===20||i===30;
      h+=`<div class="c s-${sd} k-${s.k}${cc?' corner':''}${S.mg[i]?' mg':''}${S.phase==='play'&&S.pos[S.turn]===i?' now':''}${o>=0?' ownd':''}${sel===i?' sel':''}" data-a="sel" data-sq="${i}" style="left:${g.px}px;top:${g.py}px;width:${g.pw}px;height:${g.ph}px;${o>=0?`--oc:${HC[tkOf(S,o)]}`:''}"><div class="ci">${inn}</div>${S.mg[i]?'<em class="mgl">THẾ CHẤP</em>':''}</div>`; }
    return h; }
  /* nhà / đèn lồng chủ đất: ảnh 3D dựng sẵn, đặt đứng trên ô */
  function ownHTML(S){ let h=''; for(let i=0;i<40;i++){ const o=S.ow[i]; if(o<0||!SQ[i].pr) continue; const g=cellGeo(i), od=OUT(i), n=S.hs[i]||0, tk=tkOf(S,o), q=PJ(g.x+od[0]*(g.w*.26),g.z+od[1]*(g.d*.26)), bt=(window.__bfx||{})[i], el=bt?Date.now()-bt:9999, bf=el<1300, dl=bf?`animation-delay:-${el}ms;`:'';
      h+=`<div class="ho l${n}${S.mg[i]?' mg':''}${bf?' build':''}" data-i="${i}" style="left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px;z-index:${Math.round(q[1])};--oc:${HC[tk]}"><img class="hi" style="${dl}" src="${homeImg(tk,n)}" alt="" draggable="false">${bf?`<i class="dust" style="${dl}"></i>`:''}<b class="rt" style="${dl}">${rentNow(S,i)}</b></div>`; }
    return h; }
  /* ---- quân cờ ---- */
  let pulseT=-1, landT=-1, pulseTm=0, landTm=0;
  function markCells(){ const S=curS; if(!S) return; const occ=new Set(); S.seats.forEach((p,k)=>{ if(!S.bk[k]&&disp[k]!==undefined&&!moving[k]&&disp[k]===S.pos[k]) occ.add(disp[k]); });
    document.querySelectorAll('#cells .c').forEach(e=>{ const i=+e.dataset.sq; e.classList.toggle('occ',occ.has(i)); e.classList.toggle('pls',i===pulseT); e.classList.toggle('lnd',i===landT); }); }
  function pulseCell(i){ pulseT=i; clearTimeout(pulseTm); pulseTm=setTimeout(()=>{ pulseT=-1; markCells(); },330); markCells(); }
  function landCell(i){ landT=i; clearTimeout(landTm); landTm=setTimeout(()=>{ landT=-1; markCells(); },1800); markCells(); }
  function placeAll(){ const S=curS; if(!S) return; const by={}; S.seats.forEach((p,k)=>{ if(S.bk[k]) return; (by[disp[k]]=by[disp[k]]||[]).push(k); });
    S.seats.forEach((p,k)=>{ const el=document.getElementById('tk'+k); if(!el) return; if(S.bk[k]){ el.style.display='none'; return; } el.style.display='';
      const i=disp[k], t=TC(i), g=by[i], idx=g.indexOf(k), n=g.length, inJ=i===10&&S.jail[k]>=0&&!moving[k];
      const oIdx=g.indexOf(k), actIdx=g.findIndex(j=>S.turn===j), sortG=g.slice().sort((a,b)=>(a===S.turn?-1:b===S.turn?1:0));
      const sIdx=sortG.indexOf(k);
      const sp=n<=2?.32:n<=3?.24:n<=4?.2:.16;
      const off=(sIdx-(n-1)/2)*sp, dp=n>4?(sIdx%2?.08:-.04):0, base=inJ?-.12:.17;
      const q=PJ(t[0]+base+off*R2+dp,t[1]+base-off*R2+dp);
      el.style.left=q[0].toFixed(1)+'px'; el.style.top=q[1].toFixed(1)+'px'; el.style.zIndex=Math.round(q[1])+2; el.classList.toggle('jl',inJ); el.classList.toggle('act',S.phase==='play'&&S.turn===k); }); markCells(); }
  function walk(k){ if(moving[k]) return; moving[k]=true; { const cp=$('#cardp'); if(cp&&cp.querySelector('.dd')) cp.innerHTML=''; } const startD=disp[k]; const step=()=>{ const S=curS, t=S.pos[k], fwd=(t-disp[k]+40)%40; { const cp=S.card, q0=SQ[disp[k]]; if(cp&&cp.seat===k&&cp.n!==cardSeen&&fwd===0&&disp[k]!==startD&&q0&&(q0.k==='chance'||q0.k==='chest')&&Date.now()>=rollAt+500){ cardSeen=cp.n; cardPauseN=cp.n; cardAt=Date.now()+1350; holdUntil=Date.now()+1400+3200; showBanner(q0.k==='chance'?'Cơ Hội!':'Khí Vận!','purple',1300); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },1360); } if(q0&&q0.k==='gojail'&&fwd===0&&disp[k]!==startD&&window.__jk!==S.rn+':'+k){ window.__jk=S.rn+':'+k; holdUntil=Date.now()+1900; cardPauseN=-1; showBanner('Bị cảnh sát bắt!','red',1700); }
    if(cardPauseN&&Date.now()<holdUntil){ setTimeout(step,Math.max(120,holdUntil-Date.now())); return; } } { const w=rollAt+500-Date.now(); if(fwd>0&&w>0){ setTimeout(step,w); return; } } if(fwd===0){ moving[k]=false; placeAll(); landCell(disp[k]); arrive(k); tvFill(); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } if(!moving.some(Boolean)) setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },260); return; }
      if(fwd>14){ disp[k]=t; placeAll(); moving[k]=false; arrive(k); tvFill(); return; } disp[k]=(disp[k]+1)%40; placeAll(); snd('step'); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } { const dk=disp[k]; setTimeout(()=>pulseCell(dk),390); } if(disp[k]===0&&k===S.turn&&S.phase==='play') setTimeout(()=>goBonus(k),420); setTimeout(step,420); }; step(); }
  function pickUI(S,ME,api){ const NM=['Mèo','Chó','Thỏ','Rồng','Ô tô','Robot'], IM=['meo','cho','tho','rong','oto','robot']; let el=document.getElementById('pickov'); const open=S.phase==='play'&&S.tk&&S.pk&&ME>=0&&S.seats[ME]&&!S.seats[ME].bot&&!S.pk[ME]&&!S.turns&&!S.rolled&&Date.now()>=(S.diceUntil||0)&&Date.now()<(S.pkUntil||0); window.__pickOpen=!!open; if(!open){ if(el) el.remove(); return; } const sig=S.tk.join(','); if(el&&el.dataset.sig===sig) return; if(!el){ el=document.createElement('div'); el.id='pickov'; document.body.appendChild(el); } el.dataset.sig=sig; const who=c=>{ const j=S.tk.indexOf(c); return j>=0&&j!==ME?api.esc(S.seats[j].name):''; };
    el.innerHTML='<div class="pk-box"><h3>Chọn nhân vật của bạn</h3><div class="pk-g">'+[0,1,2,3,4,5].map(c=>'<button class="pk-c'+(S.tk[ME]===c?' me':'')+'" data-c="'+c+'"><img src="assets/tokens/'+IM[c]+'.webp?v=3" alt="" draggable="false"><b>'+NM[c]+'</b><small>'+(S.tk[ME]===c?'Đang chọn':who(c))+'</small></button>').join('')+'</div><button class="pk-ok">Chơi với '+NM[S.tk[ME]]+'</button></div>';
    el.querySelectorAll('.pk-c').forEach(b=>b.onclick=()=>{ api.act({t:'pick',c:+b.dataset.c}); });
    el.querySelector('.pk-ok').onclick=()=>{ api.act({t:'pick',c:S.tk[ME]}); }; }
  function syncTokens(S){ S.seats.forEach((p,k)=>{ { const tkv=S.tk?S.tk[k]:k; let d=document.getElementById('tk'+k); if(!d){ d=document.createElement('div'); d.id='tk'+k; d.className='tkn'; d.dataset.tk=tkv; d.style.setProperty('--dly',(-k*0.47).toFixed(2)+'s'); d.innerHTML=A.token(tkv,p.color); $('#tkl').appendChild(d); } else if(d.dataset.tk!=String(tkv)){ d.dataset.tk=tkv; d.innerHTML=A.token(tkv,p.color); } }
      if(disp[k]===undefined) disp[k]=S.pos[k]; });
    placeAll(); S.seats.forEach((p,k)=>{ if(!S.bk[k]&&disp[k]!==S.pos[k]) walk(k); }); }
  /* ---- thẻ đất ---- */
  function deed(S,i,esc,foot){ const s=SQ[i], o=S.ow[i], h0=S.hs[i]||0, CN='<img class="cn" src="assets/money/xu.svg" alt="" draggable="false">', oc=o>=0?tkOf(S,o):0;
    const row=(l,v,on)=>`<div class="dr${on?' on':''}"><span>${l}</span><b>${v}${typeof v==='number'?CN:''}</b></div>`;
    let h=`<div class="dd" style="--gc:${colOf(s)};--gt:${dark(s)?'#2a1a05':'#fff'}"><div class="ddh"><small>${s.k==='p'?'GIẤY CHỦ QUYỀN':s.k==='r'?'GA TÀU':s.k==='u'?'TIỆN ÍCH':'Ô ĐẶC BIỆT'}</small><b>${esc(s.n)}</b></div>`;
    if(s.pr) h+=`<div class="ddi"><img src="${tileImg(i)}" alt="" draggable="false">${o>=0?`<img class="ddh2" src="${homeImg(oc,h0)}" alt="" draggable="false">`:''}<b class="ddb">${s.pr}${CN}</b></div>`;
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g), cur=o>=0&&!S.mg[i]?(h0>0?h0+1:(full?1:0)):-1; h+=`<div class="drs">`+row('Tiền thuê',R[0],cur===0)+row('Đủ bộ màu',R[0]*2,cur===1&&h0===0)+[1,2,3,4].map(k=>row(k+' nhà',R[k],cur===k+1)).join('')+row('Khách sạn',R[5],cur===6)+`</div><div class="ddx"><span>Xây mỗi nhà</span><b>${s.hc}${CN}</b></div>`; }
    else if(s.k==='r'){ const n=o>=0&&!S.mg[i]?Math.max(1,[5,15,25,35].filter(k=>S.ow[k]===o).length):0; h+=`<div class="drs">`+[25,50,100,200].map((x,k)=>row('Có '+(k+1)+' ga',x,n===k+1)).join('')+`</div>`; }
    else if(s.k==='u') h+=`<div class="drs">${row('Có 1 công ty','4 × xúc xắc')}${row('Có cả 2 công ty','10 × xúc xắc')}</div>`;
    else h+=`<p class="ddt">${s.k==='tax'?'Nộp '+s.amt+'D cho ngân hàng.':s.k==='go'?'Mỗi lần đi qua nhận 200D.':s.k==='jail'?'Ghé thăm nhà tù. Ai bị bắt thì ở đây.':s.k==='gojail'?'Đi thẳng vào tù, không nhận 200D.':s.k==='park'?'Nghỉ ngơi, không có gì xảy ra.':'Rút một thẻ.'}</p>`;
    if(s.pr) h+=`<div class="ddx mg"><span>Thế chấp</span><b>${s.pr/2}${CN}</b></div><div class="ddo">${foot?foot:(o>=0?`<i style="background:${HC[oc]}"></i>Chủ: <b>${esc(S.seats[o].name)}</b>${S.mg[i]?' (đang thế chấp)':''}${h0?' · '+(h0===5?'khách sạn':h0+' nhà'):''}`:'<em>Chưa có chủ</em>')}</div>`;
    return h+'</div>'; }
  function landCard(S,i,esc){ const s=SQ[i], o=S.ow[i], gc=colOf(s), who=S.seats[S.turn], ik=[5,15,25,35].includes(+i)?'station':i; let rows=[], cur=-1, due='';
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g); rows=[['Tiền thuê',R[0]],['Đủ bộ màu',R[0]*2],...[1,2,3,4].map(k=>['Với '+k+' nhà',R[k]]),['Khách sạn',R[5]]]; if(o>=0&&!S.mg[i]) cur=S.hs[i]>0?S.hs[i]+1:(full?1:0); if(cur>=0) due=rows[cur][1]; }
    else if(s.k==='r'){ rows=[['Có 1 ga',25],['Có 2 ga',50],['Có 3 ga',100],['Có 4 ga',200]]; if(o>=0&&!S.mg[i]){ cur=Math.max(0,[5,15,25,35].filter(k=>S.ow[k]===o).length-1); due=rows[cur][1]; } }
    else { rows=[['Có 1 công ty','4 × xúc xắc'],['Có cả 2 công ty','10 × xúc xắc']]; if(o>=0&&!S.mg[i]) cur=[12,28].filter(k=>S.ow[k]===o).length>1?1:0; }
    const foot=o<0?'Chưa có chủ — có thể mua':(S.mg[i]?'Đang thế chấp, không thu thuê':(o===S.turn?'Đất của '+esc(who.name):'Chủ: <b style="color:'+S.seats[o].color+'">'+esc(S.seats[o].name)+'</b>'+(due!==''?' · phải trả <b class="due">'+due+'</b>':'')));
    return `<div class="cdbk" data-a="cardx">${deed(S,i,esc,foot).replace('class="dd"','class="dd pop"')}</div>`; }
  const mgmtOK=(S,ME)=>ME>=0&&S.turn===ME&&['roll','end','debt'].includes(S.step)&&!S.trade&&!S.auction&&S.phase==='play';
  function mbtns(S,ME,i){ if(!mgmtOK(S,ME)||S.ow[i]!==ME) return []; const s=SQ[i], b=[];
    if(TP.canBuild(S,ME,i)&&S.step!=='debt') b.push(`<button class="gb pri" data-a="build" data-sq="${i}">🏠 Xây ${S.hs[i]===4?'khách sạn':'nhà'} (${s.hc})</button>`);
    if(TP.canSell(S,ME,i)) b.push(`<button class="gb" data-a="sellb" data-sq="${i}">Bán ${S.hs[i]===5?'khách sạn':'nhà'} (+${s.hc/2})</button>`);
    if(TP.canMort(S,ME,i)) b.push(`<button class="gb" data-a="mort" data-sq="${i}">Thế chấp (+${TP.mgVal(i)})</button>`);
    if(S.mg[i]&&S.step!=='debt') b.push(`<button class="gb ${TP.canUnmort(S,ME,i)?'pri':''}" data-a="unmort" data-sq="${i}" ${TP.canUnmort(S,ME,i)?'':'disabled'}>Chuộc (${TP.umCost(i)})</button>`);
    return b; }
  function assets(S,ME,esc){ const mine=[...Array(40).keys()].filter(i=>S.ow[i]===ME); if(!mine.length) return '<p class="sm">Bạn chưa có đất nào.</p>';
    return `<div class="al">`+mine.map(i=>{ const s=SQ[i], b=mbtns(S,ME,i); return `<div class="ar"><div class="an" data-a="sel" data-sq="${i}"><i style="background:${colOf(s)}"></i><span>${esc(s.n)}</span><small>${S.mg[i]?'thế chấp':S.hs[i]?(S.hs[i]===5?'khách sạn':S.hs[i]+' nhà'):''}</small></div><div class="ab">${b.join('')}</div></div>`; }).join('')+'</div>'; }
  const tradeable=(S,p)=>[...Array(40).keys()].filter(i=>S.ow[i]===p&&SQ[i].pr&&!(SQ[i].g&&TP.GROUPS[SQ[i].g].some(j=>S.hs[j]>0)));
  const chip=(i,on,attr,S)=>`<button class="chip${on?' on':''}" ${attr} style="--g:${colOf(SQ[i])}"><i></i>${SQ[i].n}${S.mg[i]?' (TC)':''}</button>`;
  const offerText=(S,T,esc)=>{ const L=(arr,c)=>[...arr.map(i=>SQ[i].n),...(c?[c+'D']:[])].join(', ')||'không gì'; return `<b>${esc(S.seats[T.from].name)}</b> đưa: ${esc(L(T.gp,T.gc))}<br>và muốn nhận: ${esc(L(T.wp,T.wc))}`; };
  /* ---- cửa sổ nổi ---- */
  function sheet(S,ME,esc){ const my=S.phase==='play'&&ME>=0&&S.turn===ME; let t='',b='',cls='';
    if(S.phase==='over'){ return `<div class="sh win"><div class="crown">🏆</div><h3>${esc(S.seats[S.winner].name)} là tỷ phú!</h3><p class="sm">${S.seats.map((p,i)=>`${esc(p.name)}: ${S.bk[i]?'phá sản':'$'+TP.worth(S,i)}`).join(' · ')}</p><button class="gb pri big" data-a="rematch">Chơi lại</button></div>`; }
    if(S.trade){ const T=S.trade; return `<div class="sh"><h3>🤝 Đề nghị trao đổi</h3><p>${offerText(S,T,esc)}</p>`+(T.to===ME?`<div class="row"><button class="gb pri" data-a="accept">Đồng ý</button><button class="gb" data-a="reject">Từ chối</button></div>`:T.from===ME?`<div class="row"><button class="gb" data-a="cancel">Rút lại</button></div><p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`:`<p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`)+'</div>'; }
    if(S.auction){ return ''; }
    if(false&&S.auction){ const Z=S.auction, mine=Z.cur===ME; return `<div class="sh"><h3>🔨 Đấu giá</h3><p class="bidt">Giá hiện tại <b>${Z.bid}D</b>${Z.bidder>=0?' · '+esc(S.seats[Z.bidder].name):' · chưa ai trả'}</p>`+(mine?`<div class="row c shtop">${[1,10,50,100].map(x=>`<button class="gb ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')}<button class="gb" data-a="pass">Bỏ qua</button></div>`:`<p class="sm">Đến lượt ${esc(S.seats[Z.cur].name)} trả giá…</p>`)+deed(S,Z.sq,esc)+'</div>'; }
    if(S.step==='buy'&&my){ return ''; }
    if(false&&S.step==='buy'&&my){ const q=SQ[S.buy]; return `<div class="sh"><h3>Bạn đến ${esc(q.n)}</h3><div class="row c shtop"><button class="gb pri big" data-a="buy" ${S.cash[ME]>=q.pr?'':'disabled'}>Mua ${q.pr}D</button><button class="gb big" data-a="decline">Đấu giá</button></div>${deed(S,S.buy,esc)}</div>`; }
    if(S.step==='debt'&&my){ const d=S.debt; return `<div class="sh bad"><h3>⚠️ Bạn thiếu tiền</h3><p>Cần trả <b>${d.amt}D</b>${d.to>=0?' cho '+esc(S.seats[d.to].name):''}. Bạn có ${S.cash[ME]}D.</p><p class="sm">Thế chấp đất hoặc bán nhà để gom tiền.</p>${assets(S,ME,esc)}<div class="row c"><button class="gb pri" data-a="settle" ${S.cash[ME]>=d.amt?'':'disabled'}>Trả tiền</button>${bkAsk?'<button class="gb danger" data-a="bankrupt">Chắc chắn phá sản</button>':'<button class="gb" data-a="bkask">Phá sản</button>'}</div></div>`; }
    if(um==='trade'&&tr&&mgmtOK(S,ME)&&S.step!=='debt'){ const mine=tradeable(S,ME), their=tr.to>=0?tradeable(S,tr.to):[];
      let h=`<div class="sh"><button class="x" data-a="close">✕</button><h3>Trao đổi</h3><div class="lbl">Chọn người</div><div class="chips">${S.seats.map((p,i)=>i!==ME&&!S.bk[i]?`<button class="chip${tr.to===i?' on':''}" data-a="tto" data-to="${i}"><i style="--g:${p.color};background:${p.color}"></i>${esc(p.name)}</button>`:'').join('')}</div>`;
      if(tr.to>=0) h+=`<div class="lbl">Bạn đưa</div><div class="chips">${mine.map(i=>chip(i,tr.gp.includes(i),`data-a="trp" data-k="gp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền (D): <input type="number" min="0" max="${S.cash[ME]}" data-tr="gc" value="${tr.gc||''}" placeholder="0"></label><div class="lbl">Bạn nhận</div><div class="chips">${their.map(i=>chip(i,tr.wp.includes(i),`data-a="trp" data-k="wp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền (D): <input type="number" min="0" max="${S.cash[tr.to]}" data-tr="wc" value="${tr.wc||''}" placeholder="0"></label><div class="row c"><button class="gb pri" data-a="offer">Gửi đề nghị</button></div>`;
      return h+'</div>'; }
    if(um==='free'){ const all=LIST.filter(i=>SQ[i].pr), L=all.filter(i=>flt==='all'||(flt==='free'?S.ow[i]<0:(flt==='mine'?S.ow[i]===ME:S.ow[i]>=0)));
      const tab=(k,t,n)=>`<button class="ftab${flt===k?' on':''}" data-a="ffl" data-k="${k}">${t} <small>${n}</small></button>`;
      return `<div class="sh shl"><button class="x" data-a="close">✕</button><h3>Bảng đất đai</h3><div class="ftabs">${tab('all','Tất cả',all.length)}${ME>=0?tab('mine','Của bạn',all.filter(i=>S.ow[i]===ME).length):''}${tab('free','Chưa có chủ',all.filter(i=>S.ow[i]<0).length)}${tab('own','Đã có chủ',all.filter(i=>S.ow[i]>=0).length)}</div><div class="frg">${L.map(i=>landMini(S,i,esc)).join('')||'<p class="sm">Không có ô nào.</p>'}</div></div>`; }
    if(um==='log'){ return `<div class="sh"><button class="x" data-a="close">✕</button><h3>📜 Diễn biến</h3><div class="slog" style="color:#2b1a0c">${S.log.slice(0,60).map(x=>`<div class="${/mua |đấu giá|trúng/i.test(x)?'lb':/xây|khách sạn|bán nhà/i.test(x)?'lh':/trao đổi|đề nghị/i.test(x)?'lt':/thuê|trả|nộp|thuế|phá sản|thiếu/i.test(x)?'lr':/Cơ Hội|Khí Vận|XUẤT PHÁT|tù/i.test(x)?'lc':'ld'}">${esc(x)}</div>`).join('')}</div></div>`; }
    if(um==='assets'&&ME>=0){ return `<div class="sh"><button class="x" data-a="close">✕</button><h3>Tài sản của bạn</h3><p class="sm">Tiền mặt: <b>${S.cash[ME]}D</b></p>${assets(S,ME,esc)}</div>`; }
    if(sel>=0&&!wideNow){ const b=mbtns(S,ME,sel); return `<div class="sh"><button class="x" data-a="close">✕</button>${b.length?`<div class="row c shtop">${b.join('')}</div>`:''}${deed(S,sel,esc)}</div>`; }
    return ''; }
  const ORDER=['brown','lblue','pink','orange','red','yellow','green','dblue'], LIST=[...ORDER.flatMap(g=>TP.GROUPS[g]),5,15,25,35,12,28];
  const PP={1:[[50,50]],2:[[27,27],[73,73]],3:[[27,27],[50,50],[73,73]],4:[[27,27],[73,27],[27,73],[73,73]],5:[[27,27],[73,27],[50,50],[27,73],[73,73]],6:[[27,25],[73,25],[27,50],[73,50],[27,75],[73,75]]};
  const DR={1:[0,0],2:[90,0],3:[0,-90],4:[0,90],5:[-90,0],6:[180,0]};
  function topDie(v,i){ const d=DR[v]||[0,0]; return `<div class="td td${i}"><div class="tdi"><div class="tdc" style="--a:${d[0]}deg;--b:${d[1]}deg">${[1,2,3,4,5,6].map(f=>`<div class="tf f${f}">${PP[f].map(([x,y])=>`<i${f===1?' class="r"':''} style="left:${x}%;top:${y}%"></i>`).join('')}</div>`).join('')}</div></div><u class="tds"></u></div>`; }
  function landMini(S,i,esc){ const s=SQ[i], o=S.ow[i], h=S.hs[i]||0; return `<div class="mc${sel===i?' on':''}${S.mg[i]?' mg':''}${o>=0?' ow':''}" data-a="sel" data-sq="${i}" style="--g:${colOf(s)};--gt:${dark(s)?'#2a1a05':'#fff'}${o>=0?`;--o:${HC[tkOf(S,o)]}`:''}"><b class="mcn">${esc(s.n)}</b><span class="mci"><img src="${tileImg(i)}" alt="" draggable="false" loading="lazy">${o>=0?`<img class="mch" src="${homeImg(tkOf(S,o),h)}" alt="" draggable="false">`:''}</span><span class="mcf"><b>${s.pr}D</b>${o>=0?`<em>${esc(S.seats[o].name)}${S.mg[i]?' · T.C':''}</em>`:''}</span></div>`; }
  function miniCards(S,esc,ME){
    const card=i=>landMini(S,i,esc);
    const mine=LIST.filter(i=>ME>=0&&S.ow[i]===ME), other=LIST.filter(i=>S.ow[i]>=0&&S.ow[i]!==ME), free=LIST.filter(i=>S.ow[i]<0);
    const grp=(t,cls,arr,empty)=>`<div class="mgh ${cls}"><span>${t}</span><b>${arr.length}</b></div>`+(arr.length?arr.map(card).join(''):`<div class="mge">${empty}</div>`);
    return grp('Đất của bạn','g1',mine,'Bạn chưa có đất nào')+grp('Đất của người chơi khác','g2',other,'Chưa ai khác có đất')+grp('Chưa có chủ','g3',free,'Tất cả đất đã có chủ');
  }
  function featured(S,ME,esc){ const i=sel>=0?sel:S.pos[S.turn], b=mbtns(S,ME,i); return `<div class="fh">${sel>=0?'Thẻ đất đang xem':'Quân đang đứng ở'}</div>${deed(S,i,esc)}${b.length?`<div class="row c">${b.join('')}</div>`:''}`; }
  /* ---- vẽ ---- */
  function build(){ root.innerHTML=`<div class="stage" id="stage"><div class="bd" id="bd"><img class="bg" src="assets/pho/${(Math.max(screen.width,screen.height)*(devicePixelRatio||1)<1700)?'ban-m':'ban'}.webp?v=4" alt="" draggable="false"><div class="iso"><div id="cells"></div></div><div class="upl"><div id="own"></div><div id="tkl"></div><div class="dice" id="dice"></div></div></div><div class="mid" id="mid"><div class="tvact" id="tvact"></div><div id="cardp"></div></div><div class="hud" id="hud"></div><div class="dock" id="dock"><div class="tvc" id="tvc"></div><div class="bar" id="bar"></div></div></div><div class="ov" id="ov"></div>`; }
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
  let curS3=1, MODE='pc';
  function layout(){
    const top=document.querySelector('.tb-top'), topH=top?(getComputedStyle(top).position==='fixed'?0:top.offsetHeight):52, H=Math.max(240,innerHeight-topH), W=Math.max(300,root.clientWidth||innerWidth);
    msgBtn(); root.style.height=H+'px';
    MODE=H>W*1.1?'pt':(H<500?'ls':'pc'); root.dataset.m=MODE;
    const n=curS?curS.seats.length:2, st=$('#stage'), bd=$('#bd'), mid=$('#mid'); let s, cx=W/2, cy;
    /* khung bàn (tính từ phép chiếu): nửa rộng, nửa cao, chừa phía trên cho nhà cao */
    const halfW=K3*R2*TU, halfH=K3*R2*SE*TU, OVER=108, Wpx=2*halfW+10, Hpx=2*halfH+OVER+8, topOff=halfH+OVER;
    if(MODE==='pt'){ const hudH=Math.ceil(Math.max(1,n-1)/2)*54+44, availH=Math.max(200,H-hudH-134); s=Math.min(W/Wpx,availH/Hpx); cy=hudH+(availH-Hpx*s)/2+topOff*s+22; }
    else if(MODE==='ls'){ s=Math.min((W-210)/Wpx,(H-2)/Hpx); cy=(H-Hpx*s)/2+topOff*s+2; }
    else { const LC=248; s=Math.min((W-LC-16)/Wpx,(H-10)/Hpx); cx=LC+(W-LC)/2; cy=(H-Hpx*s)/2+topOff*s+4; }
    s=Math.max(.16,s); curS3=s; bd.style.transform=`translate(${(cx-1280*s).toFixed(1)}px,${(cy-830*s).toFixed(1)}px) scale(${s.toFixed(4)})`; bd.classList.toggle('tiny',s<.42);
    mid.style.left=cx+'px'; mid.style.top=cy+'px'; st.style.setProperty('--s',s.toFixed(4)); st.style.setProperty('--by',(cy+halfH*s).toFixed(0)+'px'); st.style.setProperty('--ty',(cy-halfH*s).toFixed(0)+'px'); wideNow=false;
  }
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
  window.__tpBusy=()=>{ const S=curS; if(!S||S.phase!=='play') return false; if(window.__pickOpen) return true; return moving.some(Boolean)||Date.now()<rollAt+500||Date.now()<holdUntil||S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]); };
  function whenArrived(k,fn,extra){ let n=0; const iv=setInterval(()=>{ const S=curS; if(!S||++n>120){ clearInterval(iv); return; } if(!moving[k]&&Date.now()>=rollAt+500&&disp[k]===S.pos[k]){ clearInterval(iv); setTimeout(fn,extra); } },150); }
  function showBanner(txt,cls,ms){ const mid=$('#mid'); if(!mid) return; { const cp=$('#cardp'); if(cp&&cp.querySelector('.dd')) cp.innerHTML=''; } let b=$('#bnr'); if(!b){ b=document.createElement('div'); b.id='bnr'; mid.appendChild(b); } b.className=''; void b.offsetWidth; b.className='on '+cls; b.textContent=txt; clearTimeout(bnrTm); bnrTm=setTimeout(()=>{ b.className=''; },ms); }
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
  window.__cardMoney=cardMoney; window.__landCard=landCard; window.__goBonus=goBonus; window.__jailFx=(k)=>jailFx(k);
  function jailFx(k){ const S=curS; if(!S) return; holdUntil=Math.max(holdUntil,Date.now()+3200); showBanner(S.seats[k].name+' vào tù!','red',2600); snd('pop'); const bd=$('#bd'); if(bd){ const sr=document.createElement('div'); sr.id='siren'; bd.appendChild(sr); setTimeout(()=>sr.remove(),2800); }
    const cell=document.querySelector('#cells .c[data-sq="10"]'); if(cell){ const r=cell.getBoundingClientRect(), cg=document.createElement('div'); cg.className='cage'; cg.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`; document.body.appendChild(cg); setTimeout(()=>{ cg.classList.add('out'); },2100); setTimeout(()=>cg.remove(),2700); }
    setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },3250); }
  function gjkHTML(S,i){ if(S.bk[i]||!S.gj[i].length||(window.__gjHide&&window.__gjHide.k===i&&Date.now()<window.__gjHide.until)) return ''; return '&nbsp;<span class="gjw"><svg class="gjk" viewBox="0 0 24 24" width="22" height="22" aria-label="Thẻ ra tù"><title>Thẻ ra tù miễn phí</title><circle cx="8" cy="8" r="5" fill="#f6c945" stroke="#7a4b00" stroke-width="1.5"/><circle cx="8" cy="8" r="1.8" fill="#7a4b00"/><path d="M11.5 11.5L21 21M17 17l2.5-2.5M14.5 14.5l2-2" stroke="#f6c945" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M11.5 11.5L21 21" stroke="#7a4b00" stroke-width="1" fill="none"/></svg>'+(S.gj[i].length>1?'<i class="gjn">×'+S.gj[i].length+'</i>':'')+'</span>'; }
  function flyKey(k){ const cb=document.querySelector('#cardp .cdimg')||document.querySelector('#cardp .cdbk'); const pb=document.querySelectorAll('#hud .pb')[k]; if(!cb||!pb){ window.__gjHide=null; if(document.getElementById('tp')) rr(); return; } const a=cb.getBoundingClientRect(), t=(pb.querySelector('.pbn small')||pb.querySelector('.pbn b')||pb).getBoundingClientRect(); const f=cb.cloneNode(true); f.style.cssText='position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;margin:0;z-index:99999;pointer-events:none'; document.body.appendChild(f); const dx=t.left+Math.min(t.width,80)-(a.left+a.width/2), dy=t.top+t.height/2-(a.top+a.height/2); const cp=$('#cardp'); if(cp) cp.innerHTML=''; f.animate([{transform:'none',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-40)+'px) scale(.4) rotate(-8deg)',opacity:1,offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale(.07)',opacity:.9}],{duration:1100,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{ f.remove(); window.__gjHide=null; if(document.getElementById('tp')) rr(); snd('cash'); };}
  function cfRelease(){ const S=curS; if(window.__cf&&S){ window.__cf.until=0; S.seats.forEach((x,i)=>{ prevCash[i]=S.cash[i]; }); if(document.getElementById('tp')) rr(); } }
  function cardMoney(k,diff){ let n=0; const iv=setInterval(()=>{ n++; const cb=document.querySelector('#cardp .cdbk'); if(!cb&&n<14) return; clearInterval(iv); setTimeout(()=>{ let pb=document.querySelectorAll('#hud .pb')[k]; if(!pb){ if(--window.__cfPend<=0) cfRelease(); return; } const cr=(document.querySelector('#cardp .cdbk')||$('#mid')||document.body).getBoundingClientRect(), pr=pb.getBoundingClientRect(); const amt=Math.abs(diff), cnt=Math.min(10,Math.max(4,Math.round(amt/30)));
      const pop=(r,txt,col)=>{ const f=document.createElement('div'); f.textContent=txt; f.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);font:bold 30px 'Times New Roman',serif;color:${col};text-shadow:0 0 8px #000,0 2px 0 #300;z-index:99999;pointer-events:none`; document.body.appendChild(f); f.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-80%) scale(1.25)',offset:.25},{opacity:0,transform:'translate(-50%,-200%) scale(1)'}],{duration:1600}).onfinish=()=>f.remove(); };
      if(diff>0){ coinBurst(cr,pr,cnt,()=>{ if(--window.__cfPend<=0) cfRelease(); pb=document.querySelectorAll('#hud .pb')[k]||pb; pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd('cash'); pop(pr,'+'+amt+'D','#6dff9a'); }); }
      else { pop(pr,'-'+amt+'D','#ff5555'); if(--window.__cfPend<=0) setTimeout(cfRelease,900); coinBurst(pr,cr,cnt,()=>{ snd('cash'); const cd=document.querySelector('#cardp .cdbk'); if(cd){ cd.classList.remove('hitc'); void cd.offsetWidth; cd.classList.add('hitc'); } }); } },700); },150); }
  function tvFill(){ const S=curS, ME=curME; if(!S||!curApi) return; const esc=curApi.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME; const held=Date.now()<holdUntil, rolling=Date.now()<rollAt+500; const arrived=!moving.some(Boolean)&&!S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]);
    { const tv=$('#tvc'); if(tv){ const sq=S.seats[S.turn]; let act=S.phase==='over'?'Ván đấu đã kết thúc':(S.log[0]||'Ván Cờ Tỷ Phú bắt đầu'); act=act.replace(/tung (\d+)\+(\d+)( đôi)?/,(m,a,b,d)=>'ra số '+(+a+ +b)+(d?' (đôi)':'')).replace(/\(đôi\)/,'(đôi)'); let btn='';
      if(S.auction){ const Z=S.auction, mineA=Z.cur===ME; act=`Đấu giá ${SQ[Z.sq].n} · giá hiện tại ${Z.bid}D${Z.bidder>=0?' · '+S.seats[Z.bidder].name:' · chưa ai trả'}`+(mineA?'':` · đến lượt ${S.seats[Z.cur].name}`);
        if(mineA) btn='<div class="tvb">'+[1,10,50,100].map(x=>`<button class="gb ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')+'<button class="gb" data-a="pass">Bỏ qua</button></div>'; }
      else if(S.step==='buy'&&play){ const q=SQ[S.buy]; if(!arrived||held||rolling){ act=`${S.seats[S.turn].name} đang di chuyển…`; } else { act=`${S.seats[S.turn].name} đến ${q.n} · giá ${q.pr}D`+(my?'':' · đang cân nhắc'); btn=`<div class="tvdeed">${landMini(S,S.buy,esc)}</div>`+(my?`<div class="tvb"><button class="gb pri big" data-a="buy" ${S.cash[ME]>=q.pr?'':'disabled'}>Mua ${q.pr}D</button><button class="gb big" data-a="decline">Đấu giá</button></div>`:''); } }
      if(play&&!S.auction&&(rolling||!arrived)){ act=sq.name+(rolling?' đang tung xúc xắc…':' đang di chuyển…'); btn=''; }
      const ta=$('#tvact'); if(ta&&ta.dataset.h!==btn){ ta.dataset.h=btn; ta.innerHTML=btn; } const clean=t=>String(t).replace(/[\u{1F000}-\u{1FFFF}\u2190-\u2BFF\uFE0F\u200D]/gu,'').replace(/\s{2,}/g,' ').trim(); tv.style.setProperty('--pc',play&&sq?HC[tkOf(S,S.turn)]:'#6b4a14'); tv.innerHTML=(play&&sq?`<span class="tvw">${esc(sq.name)}</span>`:'')+`<span class="tva">${esc(clean(act))}</span>`; } }
  }
  function render(S,ME,api){
    
    curApi=api; curS=S; curME=ME; window.__GS=S; window.__api=api; try{ pickUI(S,ME,api); }catch(e){}
    if(!root||!document.getElementById('tp')){ document.getElementById('tb-game').innerHTML='<div class="tp" id="tp"></div>'; root=$('#tp'); root.addEventListener('click',onClick); addEventListener('orientationchange',()=>setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },300)); root.addEventListener('input',onInput); build(); addEventListener('resize',()=>{ clearTimeout(window.__tpr); window.__tpr=setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },150); }); disp=[]; moving=[]; lastRn=-1; lastCard=0; lastLand=''; }
    if(S.gid!==curGid){ curGid=S.gid; lastRn=-1; lastCard=0; lastLand=''; disp=[]; moving=[]; prevCash=[]; sel=-1; tr=null; um=''; bkAsk=false; sideSig=''; clearTimeout(cardTimer); const cpe=$('#cardp'); if(cpe) cpe.innerHTML=''; document.querySelectorAll('.tkn').forEach(e=>e.remove()); }
    const esc=api.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME, W=Math.max(300,root.clientWidth||innerWidth);
    layout();
    $('#cells').innerHTML=cellsHTML(S); $('#own').innerHTML=ownHTML(S);
    // dice
    if(S.rn!==lastRn){ const d=S.dice; { const de=$('#dice'); de.classList.remove('still'); de.innerHTML=d[0]?topDie(d[0],0)+topDie(d[1],1):''; clearTimeout(window.__dst); window.__dst=setTimeout(()=>{ const e=$('#dice'); if(e) e.classList.add('still'); },30); } if(lastRn>=0&&d[0]){ snd('dice'); rollAt=Date.now(); window.__ra=rollAt; tvFill(); setTimeout(tvFill,520); } lastRn=S.rn; }
    
    
    { const po=window.__pOw; if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.ow[i]>=0&&po.ow[i]<0){ const seat=S.ow[i], dd=(po.cash[seat]||0)-S.cash[seat]; const de=document.querySelector('#tvact .tvdeed'); const tvr=(de||$('#tvc')||document.body).getBoundingClientRect(); const html=landMini(S,i,esc);
        setTimeout(()=>flyDeed(html,tvr,seat,dd),30); showBanner(S.seats[seat].name+' đã mua '+SQ[i].n,'gold',2200); holdUntil=Math.max(holdUntil,Date.now()+2500); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2550); } } if(po.turn!==S.turn||S.ow.some((o,i)=>o>=0&&po.ow[i]<0)){ const cp2=$('#cardp'); if(cp2) cp2.innerHTML=''; clearTimeout(cardTimer); } }
      if(po&&po.gid===S.gid&&!S.ow.some((o,i)=>o>=0&&po.ow[i]<0)&&!S.hs.some((h,i)=>h>(po.hs[i]||0))){ const cardEv=S.card&&S.card.n!==po.cardn; if(cardEv){ const dn=S.seats.filter((x,k)=>!S.bk[k]&&S.cash[k]-(po.cash[k]||0)!==0).length; window.__cfPend=dn; if(dn) window.__cf={gid:S.gid,c:S.seats.map((x,k)=>po.cash[k]!==undefined?po.cash[k]:S.cash[k]),until:Date.now()+9000,n:S.card.n}; { if(S.card.gj){ const nn2=S.card.n, sk=S.card.seat; window.__gjQ={n:nn2,k:sk}; window.__gjHide={k:sk,until:Date.now()+14000}; setTimeout(()=>{ if(window.__gjQ&&window.__gjQ.n===nn2){ window.__gjQ=null; window.__gjHide=null; if(document.getElementById('tp')) rr(); } },14000); } const L=[]; S.seats.forEach((pl,k)=>{ const df=S.cash[k]-(po.cash[k]||0); if(df&&!S.bk[k]) L.push([k,df]); }); if(L.length){ const nn=S.card.n; window.__cmQ={n:nn,l:L}; setTimeout(()=>{ if(window.__cmQ&&window.__cmQ.n===nn){ window.__cmQ=null; cfRelease(); } },14000); } } } S.seats.forEach((pl,k)=>{ const dd=(po.cash[k]||0)-S.cash[k]; if(cardEv||dd<=0||S.bk[k]) return; const t=S.pos[k], q=SQ[t]; if(!q) return; let owner=-1; if(q.k==='tax'){} else if((q.k==='p'||q.k==='r'||q.k==='u')&&S.ow[t]>=0&&S.ow[t]!==k) owner=S.ow[t]; else return; whenArrived(k,()=>flyMoney(k,t,owner,dd),700); }); }
      if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.hs[i]>(po.hs[i]||0)&&S.ow[i]>=0){ (window.__bfx=window.__bfx||{})[i]=Date.now(); snd('cash'); } } }
      if(po&&po.gid===S.gid&&S.auction&&!po.auc){ showBanner('Đấu giá '+SQ[S.auction.sq].n,'purple',2000); holdUntil=Math.max(holdUntil,Date.now()+2200); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2250); }
      if(po&&po.gid===S.gid&&S.jail){ S.seats.forEach((pl,k)=>{ if(S.jail[k]>=0&&po.jail&&po.jail[k]<0&&!S.bk[k]) whenArrived(k,()=>jailFx(k),250); }); }
      window.__pOw={cardn:S.card?S.card.n:0,jail:S.jail.slice(),auc:!!S.auction,gid:S.gid,ow:S.ow.slice(),cash:S.cash.slice(),turn:S.turn,hs:S.hs.slice()}; }
    curME=ME; tvFill();
    // thẻ rút được
    const cp=S.card; if(cp&&cp.n!==lastCard&&Date.now()>=cardAt&&Date.now()>=rollAt+500&&S.phase==='play'&&S.rolled!==undefined&&(cardPauseN===cp.n||!(S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k])))){ lastCard=cp.n; clearTimeout(cardTimer); const fr=cp.jail?'vaotu':cp.gj?'ratu':cp.deck==='chest'?'khivan':'coho';
      $('#cardp').innerHTML=`<div class="cdbk" data-a="cardx"><div class="cdimg"><div class="cdf"><div class="cdface front" style="background-image:url(assets/cards/${fr}2.webp?v=8)"><div class="cdt${cp.t.length>62?' long':''}"><b class="cdh" style="color:${cp.deck==='chest'?'#0f9c86':'#7a45d8'}">${cp.deck==='chest'?'KHÍ VẬN':'CƠ HỘI'}</b><span>${esc(cp.t)}</span><small>${esc(S.seats[cp.seat].name)}</small></div></div><div class="cdface back" style="background-image:url(assets/cards/back.webp?v=2)"></div></div></div></div>`; cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },8000); { const g=window.__gjQ; if(g&&g.n===cp.n){ window.__gjQ=null; setTimeout(()=>flyKey(g.k),2600); } } { const q=window.__cmQ; if(q&&q.n===cp.n){ window.__cmQ=null; setTimeout(()=>{ if(document.querySelector('#cardp .cdbk')) q.l.forEach(x=>cardMoney(x[0],x[1])); else cfRelease(); },2100); } } }
    const lk=S.rn+':'+S.pos[S.turn]; if(play&&S.rolled!==undefined&&Date.now()>=holdUntil&&lk!==lastLand&&!(S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]))){ lastLand=lk; const q=SQ[S.pos[S.turn]]; if(q&&(q.k==='p'||q.k==='r'||q.k==='u')&&S.ow[S.pos[S.turn]]>=0&&!(S.card&&S.card.n!==lastCard)){ clearTimeout(cardTimer); $('#cardp').innerHTML=landCard(S,S.pos[S.turn],esc); cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },7000); } }
    // hud
    const SLOT={pc:['l0','l1','l2','l3','l4','l5'],ls:['bl','tl','tr','tl2','tr2','bl2'],pt:['bl','t0','t1','t2','t3','t4']}[MODE], base=ME>=0?ME:0, ns=S.seats.length;
    const CASH=(window.__cf&&window.__cf.gid===S.gid&&Date.now()<window.__cf.until)?window.__cf.c:S.cash; $('#hud').innerHTML=S.seats.map((p,i)=>{ const d=prevCash[i]===undefined?0:CASH[i]-prevCash[i]; prevCash[i]=CASH[i]; let nh=0,nk=0,nl=0; for(let k=0;k<40;k++){ if(S.ow[k]!==i) continue; nl++; if(S.hs[k]===5) nk++; else nh+=S.hs[k]; } const tk=tkOf(S,i);
      return `<div class="pb sl-${SLOT[(i-base+ns)%ns]}${S.turn===i&&play?' turn':''}${S.bk[i]?' bk':''}${i===ME?' me':''}" style="--hc:${HC[tk]}"><span class="pbt">${A.tokenMini(tk)}</span><div class="pbn"><b>${esc(p.name)}</b><small>${S.bk[i]?'Phá sản':nl+' đất'+(nh?` · <img src="${homeImg(tk,1)}" alt="">${nh}`:'')+(nk?` · <img src="${homeImg(tk,5)}" alt="">${nk}`:'')+(S.jail[i]>=0?' · Tù':'')+gjkHTML(S,i)}</small></div><div class="pbm">${S.bk[i]?'<em>—</em>':'<img class="xu" src="assets/money/xu.svg?v=1" alt=""><u>'+CASH[i]+'</u>'}${d?`<span class="dl ${d>0?'up':'dn'}">${d>0?'+':''}${d}</span>`:''}</div>${S.turn===i&&play?'<i class="pbl">LƯỢT</i>':''}</div>`; }).join('');
    { const nt=document.getElementById('ntc'); if(nt) nt.innerHTML='<span>🔔</span><b>'+esc(S.log[0]||'Chào mừng đến Cờ Tỷ Phú')+'</b>'; }
    syncTokens(S);

    // thanh nút
    let bar='';
    if(play&&my&&!S.trade&&!S.auction&&S.step==='roll'){ const j=S.jail[ME]>=0; bar=`<div class="bm"><button class="gb pri big" data-a="roll"><i class="dic"></i>${j?'Tung thoát tù':S.rolled?'Tung tiếp':'Tung xúc xắc'}</button>${j?`<button class="gb" data-a="jailpay" ${S.cash[ME]>=50?'':'disabled'}>Nộp 50</button>${S.gj[ME].length?'<button class="gb" data-a="jailcard">Thẻ ra tù</button>':''}`:''}</div>`; }
    else if(play&&my&&!S.trade&&!S.auction&&S.step==='end') bar=`<div class="bm"><button class="gb pri big" data-a="end">Kết thúc lượt</button></div>`;
    else if(play&&!(my&&S.step==='buy'&&!S.auction&&!S.trade)) bar=`<div class="bm wait">Chờ <b>${esc(S.seats[S.trade?S.trade.to:S.auction?S.auction.cur:S.turn].name)}</b>…</div>`;
    if(play) bar+=`<div class="bs">${ME>=0&&!S.bk[ME]&&mgmtOK(S,ME)&&S.step!=='debt'?'<button class="gb sm" data-a="trade">Trao đổi</button>':''}${ME>=0&&!S.bk[ME]?'<button class="gb sm" data-a="assets">Tài sản</button>':''}<button class="gb sm" data-a="free">Đất đai</button><button class="gb sm" data-a="logb">Nhật ký</button></div>`;
    $('#bar').innerHTML=bar;
    const hold=um!=='free'&&play&&S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]);
    const sh=hold?'':sheet(S,ME,esc), ov=$('#ov');  const key=sh?sh.slice(0,60)+S.step+(S.auction?S.auction.bid:''):''; if(sh&&key!==lastKey2) sheetAt=Date.now(); lastKey2=key; ov.classList.toggle('on',!!sh);
    if(ov.dataset.k!==key||true){ const st=ov.firstElementChild?ov.firstElementChild.scrollTop:0; ov.innerHTML=sh; ov.dataset.k=key; if(ov.firstElementChild&&ov.dataset.same==='1') ov.firstElementChild.style.animation='none'; if(ov.firstElementChild) ov.firstElementChild.scrollTop=st; ov.dataset.same=sh?'1':'0'; } }
  function onInput(e){ const el=e.target.closest('[data-tr]'); if(el&&tr) tr[el.dataset.tr]=Math.max(0,Math.floor(+el.value||0)); }
  function rr(){ render(curS,curME,curApi); }
  function onClick(e){ const el=e.target.closest('[data-a]'); if(!el&&e.target.classList.contains('ov')){ sel=-1; um=''; tr=null; rr(); return; } if(!el||!curApi) return; const S=curS, a=el.dataset.a, api=curApi, sq=+el.dataset.sq, ME=curME;
    const DEC=['buy','decline','bid','pass','accept','reject','settle','bankrupt','offer','sellb','mort','unmort','build'];
    if(DEC.includes(a)&&Date.now()-sheetAt<900){ return; }
    if(['roll','end','jailpay','jailcard'].includes(a)){ if(Date.now()-lastActAt<900) return; lastActAt=Date.now(); }
    if(a==='sel'){ sel=sq; um=''; snd('pop'); rr(); return; }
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
