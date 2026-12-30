const __e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ===================== CỜ TỶ PHÚ — GIAO DIỆN KIỂU APP ===================== */
const TPUI=(()=>{
  const SQ=TP.SQ, COL=TP.COL, A=TPART, $=s=>document.querySelector(s);
  const ROLLW=2400; let cardSeen=0, holdUntil=0, bnrTm=0, rollAt=0, flt='all', lastKey2='', sheetAt=0, lastActAt=0, curGid=null, wideNow=false, sideSig='', root=null, curApi=null, curS=null, curME=-1, sel=-1, tr=null, bkAsk=false, um='', lastRn=-1, lastCard=0, lastLand='', cardTimer=0, disp=[], moving=[], prevCash=[], boardW=0;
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
  const TC8=window.TPCHAR||[], HC=TC8.length?TC8.map(x=>x.c):['#EF8A32','#3478D4','#ED74AC','#32965D','#DA4545','#23AF9B','#EDB829','#8054CC'];
  const K3=108, R2=Math.SQRT1_2, CX=1280;
  /* hai cấu hình camera: PC/ngang 36°, điện thoại dọc 60° (ảnh nền, nhà, nhân vật dựng riêng cho từng góc) */
  const TOP=.08, PROJ={pc:{el:36,H:1600,cy:823.8,bg:'ban',hd:'h',bgBox:[-640,-400,3840,2400]},pt:{el:60,H:1900,cy:956,bg:'ban-p',hd:'h60',bgBox:[200,-1040,2160,4000]},sq:{el:70,H:2600,cy:1300,bg:'ban-s',hd:'h',bgBox:[180,-700,2200,4000],sq:1},sw:{el:70,H:2600,cy:1300,bg:'ban-sw',hd:'h',bgBox:[-620,0,3800,2600],sq:1}};
  let YW=false, VIEW=(()=>{ try{ return localStorage.getItem('tpview')||''; }catch(e){ return ''; } })();
  const wantSq=md=>VIEW==='sq'||(VIEW===''&&md==='pt');
  let PM='pc', SE=Math.sin(Math.PI/5), CE=Math.cos(Math.PI/5), CY=823.8;
  const PJ=(x,z)=>YW?[CX+K3*x, CY+K3*(z*SE-TOP*CE)]:[CX+K3*(x-z)*R2, CY+K3*((x+z)*R2*SE-TOP*CE)];
  /* ô dài, góc to: slot theo cạnh (khớp scene.js) */
  const EU=1.0, DU=1.46, TU=2*DU+9*EU, PPU=100;
  const SWU=k=>(k===0||k===10)?DU:EU;
  const SSU=k=>{ let s=0; for(let j=0;j<k;j++) s+=SWU(j); return s; };
  const cellGeo=i=>{ const p=pos(i), ci=p[1]-1, ri=p[0]-1; return {x:SSU(ci)+SWU(ci)/2-TU/2, z:SSU(ri)+SWU(ri)/2-TU/2, w:SWU(ci), d:SWU(ri), px:SSU(ci)*PPU, py:SSU(ri)*PPU, pw:SWU(ci)*PPU, ph:SWU(ri)*PPU}; };
  const TC=i=>{ const g=cellGeo(i); return [g.x,g.z]; };
  const OUT=i=>i%10===0?[0,0]:(i<10?[0,1]:i<20?[-1,0]:i<30?[0,-1]:[1,0]);
  const tkOf=(S,o)=>S.tk?S.tk[o]:o%8;
  const homeImg=(tk,n)=>`assets/pho/${PROJ[PM].hd}/c${tk}_l${n}.webp?v=13`;
  const FID=['meo','cho','tho','gau','cao','gautruc','hamster','canhcut'];
  const faceImg=tk=>`assets/faces/${FID[tk%8]}.webp?v=1`, icImg=(tk,l)=>`assets/ic/c${tk%8}_${l}.webp?v=1`;
  /* đất · nhà · khách sạn: ảnh dựng từ chính mô hình trên bàn, đúng màu người chơi */
  const cnt3=(tk,a,b,c)=>`<i class="st" title="Đất"><img src="${icImg(tk,'t')}" alt="Đất"><u>${a}</u></i><i class="st" title="Nhà"><img src="${icImg(tk,1)}" alt="Nhà"><u>${b}</u></i><i class="st" title="Khách sạn"><img src="${icImg(tk,5)}" alt="Khách sạn"><u>${c}</u></i>`;
  const RKN=['Đồng','Bạc','Vàng','Bạch Kim','Ngọc Trai','Lam Ngọc','Lục Bảo','Hắc Ngọc','Hồng Ngọc','Kim Cương','Tinh Anh','Thánh Đế'];
  const seatInfo=i=>{ try{ return curApi&&curApi.seatInfo?curApi.seatInfo(i):null; }catch(e){ return null; } }, rankOf=i=>{ const q=seatInfo(i); return q&&q.rk||0; };
  const rkImg=k=>`<img class="rk" src="../../brand/rank/m${k}.webp?v=1" alt="Rank ${RKN[k-1]}" title="Rank ${RKN[k-1]}">`;
  const tileImg=i=>`assets/tiles/${[5,15,25,35].includes(+i)?'station':i}.webp?v=16`;
  function rentNow(S,i){ const s=SQ[i], o=S.ow[i]; if(o<0) return ''; if(S.mg[i]) return 'T.C'; if(s.k==='p'){ const h=S.hs[i]||0; return h>0?s.rent[h]:(GR(S,o,s.g)?s.rent[0]*2:s.rent[0]); } if(s.k==='r'){ const n=[5,15,25,35].filter(k=>S.ow[k]===o).length; return 25*Math.pow(2,Math.max(0,n-1)); } return [12,28].filter(k=>S.ow[k]===o).length>1?'×10':'×4'; }
  const SYM={
    go:'<svg class="cxi" viewBox="0 0 100 100"><path d="M12 38h44V20l32 30-32 30V62H12z" fill="currentColor"/></svg>',
    park:'<svg class="cxi" viewBox="0 0 100 100"><rect x="16" y="14" width="68" height="72" rx="14" fill="none" stroke="currentColor" stroke-width="8"/><path d="M38 74V28h16a14 14 0 0 1 0 28H38" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    jail:'<svg class="cxi" viewBox="0 0 100 100"><rect x="20" y="22" width="60" height="56" rx="7" fill="none" stroke="currentColor" stroke-width="8"/><path d="M35 24v52M50 24v52M65 24v52" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>',
    gojail:'<svg class="cxi" viewBox="0 0 100 100"><circle cx="30" cy="62" r="17" fill="none" stroke="currentColor" stroke-width="9"/><circle cx="70" cy="62" r="17" fill="none" stroke="currentColor" stroke-width="9"/><path d="M30 45V30q0-10 10-10h20q10 0 10 10v15" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>',
    tax:'<svg class="cxi" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="8"/><circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="4" opacity=".7"/><text x="50" y="64" font-size="38" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif">D</text></svg>',
    chance:'<svg class="cxi pop" viewBox="0 0 100 100"><text x="50" y="80" font-size="96" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif">?</text></svg>',
    chest:'<img class="cxi pop" src="assets/ic/ruong.webp?v=1" alt="" draggable="false">',
    power:'<svg class="cxi pop" viewBox="0 0 100 100"><path d="M60 5 L24 57 L47 57 L41 95 L78 40 L53 40 Z" fill="currentColor"/></svg>',
    water:'<svg class="cxi pop" viewBox="0 0 100 100"><path d="M50 7 C50 7 80 46 80 66 A30 30 0 0 1 20 66 C20 46 50 7 50 7 Z" fill="currentColor"/></svg>'};
    function cellsHTML(S){ let h=''; const CN={go:'XUẤT PHÁT',jail:'NHÀ TÙ',park:'BÃI ĐỖ XE',gojail:'VÀO TÙ',tax:'THUẾ',chance:'CƠ HỘI',chest:'KHÍ VẬN'};
    for(let i=0;i<40;i++){ const o=S.ow[i], p=pos(i), sd=side(i), s=SQ[i]; let inn='';
      if(s.k==='p') inn=`<span class="cn"><i>${s.n}</i></span><b class="cp"><i>${s.pr}</i></b>`;
      else if(s.k==='r'||s.k==='u'){ const ui=s.k==='u'?(s.n.indexOf('Điện')>=0?SYM.power:SYM.water):''; inn=`${ui}<b class="cp tx"><i>${s.n.replace(/^Ga /,'')}${o>=0?`<u class="rr">${o===curME?'★ ':''}${rentNow(S,i)}</u>`:''}</i></b>`; }
      else { const lbl=(s.k==='chance'||s.k==='chest')?CN[s.k].split(' ').join('<br>'):CN[s.k]; inn=`<span class="cx sp">${SYM[s.k]||''}<b>${lbl}</b>${s.k==='tax'?`<u>-${s.amt}</u>`:''}</span>`; }
      const g=cellGeo(i), cc=i===0||i===10||i===20||i===30;
      if(i===30){ /* mũi tên chỉ thẳng sang ô NHÀ TÙ (ô 10) */ const j=cellGeo(10); const dx=(j.px-g.px), dy=(j.py-g.py), L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, ang=Math.atan2(dy,dx)*180/Math.PI; inn+=`<svg class="ja" viewBox="0 0 100 100" style="left:calc(50% + ${(ux*44).toFixed(1)}px);top:calc(50% + ${(uy*44).toFixed(1)}px);transform:translate(-50%,-50%) rotate(${ang.toFixed(1)}deg)"><path d="M6 36h46V14l42 36-42 36V64H6z" fill="currentColor"/></svg>`; inn=inn.replace('class="cx sp"',`class="cx sp" style="transform:translate(${(-ux*16).toFixed(1)}px,${(-uy*16).toFixed(1)}px)${YW?'':' rotate(-90deg)'}"`); }
      h+=`<div class="c s-${sd} k-${s.k}${cc?' corner':''}${S.mg[i]?' mg':''}${S.phase==='play'&&dungO(S)===i?' now':''}${o>=0?' ownd':''}${sel===i?' sel':''}${S.step==='buy'&&S.buy===i&&S.phase==='play'&&!dangDi(S)?' buyq':''}${o>=0&&o===curME?' mine':''}" data-a="sel" data-sq="${i}" style="left:${g.px}px;top:${g.py}px;width:${g.pw}px;height:${g.ph}px;${o>=0?`--oc:${HC[tkOf(S,o)]}`:''}"><div class="ci">${inn}</div>${S.mg[i]?'<em class="mgl">THẾ CHẤP</em>':''}${o>=0&&s.pr&&!cc&&s.k==='p'?`<b class="rp"><i>${rentNow(S,i)}</i></b>`:''}</div>`; }
    return h; }
  /* nhà / đèn lồng chủ đất: ảnh 3D dựng sẵn, đặt đứng trên ô */
  function ownHTML(S){ let h=''; for(let i=0;i<40;i++){ const o=S.ow[i]; if(o<0||!SQ[i].pr||SQ[i].k!=='p') continue; const g=cellGeo(i), od=OUT(i), n=S.hs[i]||0, tk=tkOf(S,o), kk=YW?(od[1]===1?.44:od[1]===-1?.27:.36):(od[0]===1||od[1]===1?(n>2?.47:.42):.345), q=PJ(g.x+od[0]*(g.w*kk),g.z+od[1]*(g.d*kk)), bt=(window.__bfx||{})[i], el=bt?Date.now()-bt:9999, bf=el<1300, dl=bf?`animation-delay:-${el}ms;`:'';
      h+=`<div class="ho l${n}${od[0]===1||od[1]===1?" nr":""}${S.mg[i]?' mg':''}${bf?' build':''}" data-i="${i}" style="left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px;z-index:${Math.round(q[1])};--oc:${HC[tk]}"><img class="hi" style="${dl}" src="${homeImg(tk,n)}" alt="" draggable="false">${bf?`<i class="dust" style="${dl}"></i>`:''}<b class="rt" style="${dl}">${rentNow(S,i)}</b></div>`; }
    return h; }
  /* ---- quân cờ ---- */
  let pulseT=-1, landT=-1, pulseTm=0, landTm=0;
  const use3d=()=>!!(window.CHARS&&window.CHARS.ready&&!window.__no3d);
  function ensure3d(){ if(window.__no3d||!window.CHARS||window.CHARS.ready) return; try{ window.CHARS.init($('#bd')); $('#bd').classList.add('c3d'); const P0=PROJ[PM]; if(CHARS.setProj) CHARS.setProj({el:P0.el,H:P0.H,cy:CY,yaw:YW?0:45}); }catch(e){ window.__no3d=1; } }
  /* vị trí đứng (toạ độ thế giới) của quân k tại ô i, có tính số quân cùng ô */
  function slotPos(S,k,i,by){ const t=TC(i), g0=by[i]||[k], n=g0.length, inJ=i===10&&tuV(S,k)>=0&&!moving[k];
      /* đội hình theo số quân: 1 giữa, 2 cạnh nhau, 3 tam giác, 4 ô 2x2, nhiều hơn xếp hàng 3; người đến lượt đứng trước */
      const F={1:[[0,0]],2:[[-.3,0],[.3,0]],3:[[-.38,-.14],[.38,-.14],[0,.16]],4:[[-.32,-.17],[.32,-.17],[-.32,.17],[.32,.17]]};
      let f=F[n]; if(!f){ f=[]; const rows=Math.ceil(n/3); for(let r=0;r<rows;r++){ const c=Math.min(3,n-r*3); for(let q=0;q<c;q++) f.push([(q-(c-1)/2)*.3,(r-(rows-1)/2)*.26]); } }
      const g=g0.slice().sort((p,q)=>(q===S.turn)-(p===S.turn)); const order=f.map((v,j)=>j).sort((p,q)=>f[q][1]-f[p][1]); /* slot trước nhất cho người đầu danh sách */
      const idx=Math.max(0,g.indexOf(k)), sl=f[order[idx]]||[0,0];
      const od=OUT(i), cc=i%10===0&&!inJ; const up=(od[0]===1||od[1]===-1), ko=YW?-.70:(up?.40:-.42);
      let bx=inJ?-.12:(cc?-Math.sign(t[0])*.22:od[0]*ko), bz=inJ?-.12:(cc?-Math.sign(t[1])*.22:od[1]*ko);
      if(YW&&(cc||inJ)){ bx=0; bz=.02; } /* nhìn thẳng: đứng ở nửa trên ô góc, chừa chữ bên dưới */
      const fx=use3d()?1:.75; const u=sl[0]*fx, v=sl[1]*fx;
      return {x:t[0]+bx+(YW?u:u*R2+v*R2),z:t[1]+bz+(YW?v:-u*R2+v*R2),n,inJ,sc:n>=4?.74:n===3?.84:n===2?.92:1}; }
  function markCells(){ const S=curS; if(!S) return; const occ=new Set(); S.seats.forEach((p,k)=>{ if(!S.bk[k]&&disp[k]!==undefined&&!moving[k]&&disp[k]===S.pos[k]) occ.add(disp[k]); });
    document.querySelectorAll('#cells .c').forEach(e=>{ const i=+e.dataset.sq; e.classList.toggle('now',S.phase==='play'&&i===dungO(S)); e.classList.toggle('occ',occ.has(i)); e.classList.toggle('pls',i===pulseT); e.classList.toggle('lnd',i===landT); }); }
  function pulseCell(i){ pulseT=i; clearTimeout(pulseTm); pulseTm=setTimeout(()=>{ pulseT=-1; markCells(); },330); markCells(); }
  function landCell(i){ landT=i; clearTimeout(landTm); landTm=setTimeout(()=>{ landT=-1; markCells(); },1800); markCells(); }
  function placeAll(){ const S=curS; if(!S) return; const by={}; S.seats.forEach((p,k)=>{ if(S.bk[k]||moving[k]) return; (by[disp[k]]=by[disp[k]]||[]).push(k); });
    ensure3d(); const d3=use3d();
    S.seats.forEach((p,k)=>{ const el=document.getElementById('tk'+k); if(!el) return; if(S.bk[k]){ el.style.display='none'; if(d3&&!window.__bk3d?.[k]){ (window.__bk3d=window.__bk3d||{})[k]=1; CHARS.bankrupt(k); } return; } el.style.display='';
      const i=disp[k], sp=slotPos(S,k,i,by), q=PJ(sp.x,sp.z);
      el.style.left=q[0].toFixed(1)+'px'; el.style.top=q[1].toFixed(1)+'px'; el.style.zIndex=Math.round(q[1])+2; el.classList.toggle('jl',sp.inJ); el.classList.toggle('act',S.phase==='play'&&S.turn===k); el.style.setProperty('--tsc',String(sp.sc));
      if(d3){ const tkv=S.tk?S.tk[k]:k; if(!moving[k]) CHARS.set(k,tkv,sp.x,sp.z).then(()=>{ CHARS.scale(k,sp.sc*(YW&&MODE==='pt'?1.22:1)); CHARS.label(k,(p.name||'').slice(0,14),HC[tkv%8],TC8[tkv%8]?TC8[tkv%8].text:'#fff'); CHARS.jail(k,sp.inJ); if(S.phase==='play') CHARS.turn(S.turn); }); } });
    if(d3&&S.phase==='over'&&S.winner>=0&&window.__win3d!==S.gid){ window.__win3d=S.gid; CHARS.play(S.winner,'cheer'); }
    markCells(); }
  /* ---- ĐI QUÂN THEO ĐÚNG THỨ TỰ ----
     Luật xử lý xong cả lượt ngay khi tung, nên S đã là kết quả CUỐI trong lúc xúc xắc còn lăn. Giao diện diễn lại từng chặng của S.way:
     xúc xắc dừng → quân tới ô → lật thẻ → đi tiếp, lùi hoặc vào tù → hiệu ứng ô cuối. Thứ gì lộ kết quả (khung vàng của ô, nhãn Tù, ô chờ mua, nút lượt,
     bảng thiếu tiền, nhật ký) phải hỏi dangDi/tuV/dungO/nhatKy, KHÔNG đọc thẳng S.pos, S.jail, S.step. */
  let wayN=0, wid=0, tuCu=[], lgCu=0, boThe=false;
  const lan=()=>Date.now()<rollAt+ROLLW;
  const coChang=(S,k)=>!!(S.way&&S.way.k===k&&S.way.n!==wayN&&S.way.st.length);
  const chuaToi=(S,k)=>!S.bk[k]&&(!!moving[k]||coChang(S,k)||disp[k]!==undefined&&disp[k]!==S.pos[k]);
  const dangDi=S=>S.phase==='play'&&(lan()||chuaToi(S,S.turn));
  const dungO=S=>disp[S.turn]===undefined?S.pos[S.turn]:disp[S.turn];
  const tuV=(S,k)=>tuCu[k]!==undefined&&(chuaToi(S,k)||S.turn===k&&S.phase==='play'&&lan())?tuCu[k]:(tuCu[k]=S.jail[k]);
  function nhatKy(S){ if(S.lgn===undefined||!dangDi(S)){ lgCu=S.lgn||0; return S.log; } return S.log.slice(Math.max(0,S.lgn-lgCu)); }
  /* các chặng còn phải đi của quân k; chủ phòng dùng bản cũ (chưa gửi S.way) thì tự suy từ lá bài và ô Vào tù */
  function chang(k){ const S=curS, w=S.way, c=S.card, v=S.via, L=[], tu=S.jail[k]>=0&&S.pos[k]===10; let cuoi='di';
    if(coChang(S,k)){ wayN=w.n; L.push(...w.st); }
    else if(!w){ if(c&&c.seat===k&&c.sq!==undefined&&c.rn===S.rn&&c.n!==cardSeen){ L.push({q:c.sq,h:'di',c}); if((c.sq-S.pos[k]+40)%40===3) cuoi='lui'; } if(v&&v.seat===k&&v.rn===S.rn&&tu&&window.__jk!==S.rn+':'+k) L.push({q:v.sq,h:'di'}); }
    if((L.length?L[L.length-1].q:disp[k])!==S.pos[k]) L.push({q:S.pos[k],h:tu?'tu':cuoi});
    return L; }
  function walk(k){ if(moving[k]) return; const id=++wid; moving[k]=id; { const cp=$('#cardp'); if(cp&&cp.querySelector('.dd')) cp.innerHTML=''; }
    const L=chang(k), n=wayN; let i=0;
    const con=()=>moving[k]===id&&!!curS&&!!document.getElementById('tp');
    /* còn đáng diễn chậm không: người khác đã tung tiếp, hoặc trang đang bị ẩn, thì đi nhanh cho kịp ván */
    const dien=()=>{ const S=curS; return S.turn===k&&S.phase==='play'&&!document.hidden&&(!S.way||S.way.k!==k||S.way.n===n); };
    const sau=(f,ms)=>setTimeout(()=>{ if(con()) f(); },ms);
    const cho=(den,f)=>{ const w=den-Date.now(); if(w<=0||!dien()) f(); else sau(()=>cho(den,f),Math.min(150,w)); };
    /* phòng xa: quá 30 giây mà chưa xong (máy treo, trang ngủ) thì đặt thẳng quân vào ô cuối, ván không bao giờ đứng */
    sau(()=>{ disp[k]=curS.pos[k]; het(); },30000);
    const tiep=()=>{ if(i>=L.length){ het(); return; } const p=L[i++]; di(p,()=>toi(p)); };
    const di=(p,xong)=>{ { const cb=$('#cardp'); if(cb&&cb.querySelector('.cdbk')&&disp[k]!==p.q){ clearTimeout(cardTimer); cb.innerHTML=''; } }
      if(p.h!=='tu') tuCu[k]=-1; const tien=(p.q-disp[k]+40)%40, lui=(40-tien)%40;
      if(!tien){ xong(); return; }
      if(p.h==='lui'&&lui<=6&&!document.hidden) buoc(-1,lui,xong); else if(p.h==='di'&&tien<=14&&!document.hidden) buoc(1,tien,xong);
      else { disp[k]=p.q; placeAll(); sau(xong,document.hidden?0:300); } };
    /* 3D: một quỹ đạo liền từ ô đang đứng tới ô đích, ~220ms/ô, qua góc bo nhẹ. Không có 3D: nhảy từng ô */
    const buoc=(dir,m,xong)=>{ const S=curS, o=[]; for(let j=1;j<=m;j++) o.push((disp[k]+dir*j+40)%40); const t=o[m-1];
      const qua=c=>{ disp[k]=c; snd('step'); if(c===0&&dir>0&&k===curS.turn&&curS.phase==='play') setTimeout(()=>goBonus(k),use3d()?200:420); };
      if(!use3d()){ let j=0; const nhay=()=>{ if(j>=m){ xong(); return; } if(document.hidden){ disp[k]=t; placeAll(); xong(); return; } const c=o[j++]; qua(c); placeAll(); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } setTimeout(()=>pulseCell(c),390); sau(nhay,420); }; nhay(); return; }
      const by={}; S.seats.forEach((p,j)=>{ if(S.bk[j]||j===k) return; (by[disp[j]]=by[disp[j]]||[]).push(j); }); (by[t]=by[t]||[]).push(k);
      const s0=slotPos(S,k,disp[k],{}), sl=slotPos(S,k,t,by), pts=[[s0.x,s0.z]].concat(o.slice(0,-1).map(c=>TC(c))).concat([[sl.x,sl.z]]); let ok=false;
      const den=()=>{ if(ok||!con()){ if(curS&&document.getElementById('tp')) placeAll(); return; } ok=true; disp[k]=t; xong(); };
      CHARS.walk(k,pts,220,{cell:j=>{ const c=o[j-1]; if(ok||c===undefined||!con()) return; qua(c); pulseCell(c); },done:den}); setTimeout(placeAll,60); /* các quân còn lại ở ô cũ dồn lại mượt */
      sau(()=>{ if(!ok) den(); },m*220+2500); /* trang ẩn hay máy đứng hình thì 3D không báo xong: tự báo */ };
    const toi=p=>{ const them=i<L.length, ghi=()=>{ if(them&&p.l!==undefined) lgCu=p.l; };
      if(p.c&&p.c.n!==cardSeen&&dien()){ cardSeen=p.c.n; boThe=false; const den=Date.now()+1400+3200; holdUntil=den; showBanner(p.c.deck==='chance'?'Cơ Hội!':'Khí Vận!','purple sm',1200); sau(()=>{ if(dien()){ ghi(); lapThe(p.c); } },1350);
        const xem=()=>{ if(boThe) holdUntil=Date.now(); if(boThe||Date.now()>=den||!dien()){ ghi(); tiep(); } else sau(xem,120); }; xem(); return; } /* chạm vào lá bài để đóng thì đi tiếp luôn */
      ghi();
      if(them&&SQ[p.q].k==='gojail'&&dien()){ window.__jk=curS.rn+':'+k; holdUntil=Date.now()+1900; showBanner('Bị cảnh sát bắt!','red big',1700); cho(holdUntil,tiep); return; }
      tiep(); };
    const het=()=>{ moving[k]=false; const S=curS, c=S.card; if(c&&c.seat===k&&c.n!==lastCard){ /* lá bài không kịp lật: trả ngay tiền và thẻ đang chờ */ lastCard=cardSeen=c.n; window.__cmQ=window.__gjQ=window.__gjHide=null; cfRelease(); }
      placeAll(); if(S.bk[k]) return; if(disp[k]!==S.pos[k]||coChang(S,k)){ walk(k); return; }
      landCell(disp[k]); arrive(k); tvFill(); { const e=document.getElementById('tk'+k); if(e){ e.classList.remove('hp'); void e.offsetWidth; e.classList.add('hp'); } } if(!moving.some(Boolean)) setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },260); };
    /* quân chỉ nhấc lên khi hai viên xúc xắc đã dừng */
    cho(L.length&&k===curS.turn?rollAt+ROLLW:0,tiep); }
  function pickUI(S,ME,api){ const NM=['Mèo','Chó','Thỏ','Gấu','Cáo','Gấu trúc','Hamster','Cánh cụt'], IM=['meo','cho','tho','gau','cao','gautruc','hamster','canhcut']; let el=document.getElementById('pickov'); const open=S.phase==='play'&&S.tk&&S.pk&&ME>=0&&S.seats[ME]&&!S.seats[ME].bot&&!S.pk[ME]&&!S.turns&&!S.rolled&&Date.now()>=(S.diceUntil||0)&&Date.now()<(S.pkUntil||0); window.__pickOpen=!!open; if(!open){ if(el) el.remove(); return; } const sig=S.tk.join(','); if(el&&el.dataset.sig===sig) return; if(!el){ el=document.createElement('div'); el.id='pickov'; document.body.appendChild(el); } el.dataset.sig=sig; const who=c=>{ const j=S.tk.indexOf(c); return j>=0&&j!==ME?api.esc(S.seats[j].name):''; };
    el.innerHTML='<div class="pk-box"><h3>Chọn nhân vật của bạn</h3><div class="pk-g">'+[0,1,2,3,4,5,6,7].map(c=>'<button class="pk-c'+(S.tk[ME]===c?' me':'')+'" data-c="'+c+'"><img src="assets/tokens/'+IM[c]+'.webp?v=12" alt="" draggable="false"><b>'+NM[c]+'</b><small>'+(S.tk[ME]===c?'Đang chọn':who(c))+'</small></button>').join('')+'</div><button class="pk-ok">Chơi với '+NM[S.tk[ME]]+'</button></div>';
    el.querySelectorAll('.pk-c').forEach(b=>b.onclick=()=>{ api.act({t:'pick',c:+b.dataset.c}); });
    el.querySelector('.pk-ok').onclick=()=>{ api.act({t:'pick',c:S.tk[ME]}); }; }
  function syncTokens(S){ S.seats.forEach((p,k)=>{ { const tkv=S.tk?S.tk[k]:k; let d=document.getElementById('tk'+k); if(!d){ d=document.createElement('div'); d.id='tk'+k; d.className='tkn'; d.dataset.tk=tkv; d.style.setProperty('--dly',(-k*0.47).toFixed(2)+'s'); d.innerHTML=A.token(tkv,p.color); $('#tkl').appendChild(d); } else if(d.dataset.tk!=String(tkv)){ d.dataset.tk=tkv; d.innerHTML=A.token(tkv,p.color); } }
      if(disp[k]===undefined) disp[k]=S.pos[k]; });
    placeAll(); S.seats.forEach((p,k)=>{ if(chuaToi(S,k)) walk(k); }); }
  /* ---- thẻ đất ---- */
  function deed(S,i,esc,foot){ const s=SQ[i], o=S.ow[i], h0=S.hs[i]||0, CN='<img class="cn" src="assets/money/xu.svg" alt="" draggable="false">', oc=o>=0?tkOf(S,o):0;
    const row=(l,v,on)=>`<div class="dr${on?' on':''}"><span>${l}</span><b>${v}${typeof v==='number'?CN:''}</b></div>`;
    let h=`<div class="dd" style="--gc:${colOf(s)};--gt:${dark(s)?'#2a1a05':'#fff'}"><div class="ddh"><small>${s.k==='p'?'GIẤY CHỦ QUYỀN':s.k==='r'?'GA TÀU':s.k==='u'?'TIỆN ÍCH':'Ô ĐẶC BIỆT'}</small><b>${esc(s.n)}</b></div>`;
    if(s.pr) h+=`<div class="ddi"><img src="${tileImg(i)}" alt="" draggable="false">${o>=0?`<img class="ddh2" src="${icImg(oc,h0)}" alt="" draggable="false">`:''}<b class="ddb">${s.pr}${CN}</b></div>`;
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g), cur=o>=0&&!S.mg[i]?(h0>0?h0+1:(full?1:0)):-1; h+=`<div class="drs">`+row('Tiền thuê',R[0],cur===0)+row('Đủ bộ màu',R[0]*2,cur===1&&h0===0)+[1,2,3,4].map(k=>row(k+' nhà',R[k],cur===k+1)).join('')+row('Khách sạn',R[5],cur===6)+`</div><div class="ddx"><span>Xây mỗi nhà</span><b>${s.hc}${CN}</b></div>`; }
    else if(s.k==='r'){ const n=o>=0&&!S.mg[i]?Math.max(1,[5,15,25,35].filter(k=>S.ow[k]===o).length):0; h+=`<div class="drs">`+[25,50,100,200].map((x,k)=>row('Có '+(k+1)+' ga',x,n===k+1)).join('')+`</div>`; }
    else if(s.k==='u') h+=`<div class="drs">${row('Có 1 công ty','4 × xúc xắc')}${row('Có cả 2 công ty','10 × xúc xắc')}</div>`;
    else h+=`<p class="ddt">${s.k==='tax'?'Nộp '+s.amt+'Đ cho ngân hàng.':s.k==='go'?'Mỗi lần đi qua nhận 200Đ.':s.k==='jail'?'Ghé thăm nhà tù. Ai bị bắt thì ở đây.':s.k==='gojail'?'Đi thẳng vào tù, không nhận 200Đ.':s.k==='park'?'Nghỉ ngơi, không có gì xảy ra.':'Rút một thẻ.'}</p>`;
    if(s.pr) h+=`<div class="ddx mg"><span>Thế chấp</span><b>${s.pr/2}${CN}</b></div><div class="ddo">${foot?foot:(o>=0?`<i style="background:${HC[oc]}"></i>Chủ: <b>${esc(S.seats[o].name)}</b>${S.mg[i]?' (đang thế chấp)':''}${h0?' · '+(h0===5?'khách sạn':h0+' nhà'):''}`:'<em>Chưa có chủ</em>')}</div>`;
    return h+'</div>'; }
  /* bảng nhỏ giữa bàn dùng chung: mua đất, đấu giá, trả tiền thuê */
  const D=x=>x+'Đ', fixD=t=>String(t).replace(/(\d)D(?![\wÀ-ỹ])/g,'$1Đ');
  function mini(i,l1,l2,cls){ return `<div class="bp ${cls||''}" style="--g:${colOf(SQ[i])}"><img src="${tileImg(i)}" alt="" draggable="false"><div><b>${SQ[i].n}</b><span>${l1}</span>${l2?`<small>${l2}</small>`:''}</div></div>`; }
  const baseRent=s=>s.k==='p'?'Tiền thuê '+D(s.rent[0]):s.k==='r'?'Tiền thuê từ 25Đ':'Thuê 4 × xúc xắc';
  function landCard(S,i,esc){ const s=SQ[i], o=S.ow[i], gc=colOf(s), who=S.seats[S.turn], ik=[5,15,25,35].includes(+i)?'station':i; let rows=[], cur=-1, due='';
    if(s.k==='p'){ const R=s.rent, full=o>=0&&GR(S,o,s.g); rows=[['Tiền thuê',R[0]],['Đủ bộ màu',R[0]*2],...[1,2,3,4].map(k=>['Với '+k+' nhà',R[k]]),['Khách sạn',R[5]]]; if(o>=0&&!S.mg[i]) cur=S.hs[i]>0?S.hs[i]+1:(full?1:0); if(cur>=0) due=rows[cur][1]; }
    else if(s.k==='r'){ rows=[['Có 1 ga',25],['Có 2 ga',50],['Có 3 ga',100],['Có 4 ga',200]]; if(o>=0&&!S.mg[i]){ cur=Math.max(0,[5,15,25,35].filter(k=>S.ow[k]===o).length-1); due=rows[cur][1]; } }
    else { rows=[['Có 1 công ty','4 × xúc xắc'],['Có cả 2 công ty','10 × xúc xắc']]; if(o>=0&&!S.mg[i]) cur=[12,28].filter(k=>S.ow[k]===o).length>1?1:0; }
    const foot=o<0?'Chưa có chủ — có thể mua':(S.mg[i]?'Đang thế chấp, không thu thuê':(o===S.turn?'Đất của '+esc(who.name):'Chủ: <b style="color:'+S.seats[o].color+'">'+esc(S.seats[o].name)+'</b>'+(due!==''?' · phải trả <b class="due">'+due+'</b>':'')));
    const l1=S.mg[i]?'Đang thế chấp, không thu thuê':o<0?'Chưa có chủ':o===S.turn?'Đất của '+esc(who.name):'Trả '+(typeof due==='number'?D(due):due||'tiền thuê'), l2=o>=0&&o!==S.turn?'Chủ: '+esc(S.seats[o].name):(o===S.turn&&typeof due==='number'?'Đang thu '+D(due):'');
    return `<div class="cdbk" data-a="cardx"><div class="tvact inl">${mini(i,l1,l2,o>=0&&o!==S.turn&&!S.mg[i]?'pay':'')}</div></div>`; }
  const mgmtOK=(S,ME)=>ME>=0&&S.turn===ME&&['roll','end','debt'].includes(S.step)&&!S.trade&&!S.auction&&S.phase==='play';
  function mbtns(S,ME,i){ if(!mgmtOK(S,ME)||S.ow[i]!==ME) return []; const s=SQ[i], b=[];
    if(TP.canBuild(S,ME,i)&&S.step!=='debt') b.push(`<button class="gb pri" data-a="build" data-sq="${i}">Xây ${S.hs[i]===4?'khách sạn':'nhà'} (−${s.hc}Đ)</button>`);
    if(TP.canSell(S,ME,i)) b.push(`<button class="gb" data-a="sellb" data-sq="${i}">Bán ${S.hs[i]===5?'khách sạn':'nhà'} (+${s.hc/2}Đ)</button>`);
    if(TP.canMort(S,ME,i)) b.push(`<button class="gb" data-a="mort" data-sq="${i}">Thế chấp (+${TP.mgVal(i)}Đ)</button>`);
    if(S.mg[i]&&S.step!=='debt') b.push(`<button class="gb ${TP.canUnmort(S,ME,i)?'pri':''}" data-a="unmort" data-sq="${i}" ${TP.canUnmort(S,ME,i)?'':'disabled'}>Chuộc (−${TP.umCost(i)}Đ)</button>`);
    return b; }
  function assets(S,ME,esc){ const mine=[...Array(40).keys()].filter(i=>S.ow[i]===ME); if(!mine.length) return '<p class="sm">Bạn chưa có đất nào.</p>';
    return `<div class="al">`+mine.map(i=>{ const s=SQ[i], b=mbtns(S,ME,i); return `<div class="ar"><div class="an" data-a="sel" data-sq="${i}"><i style="background:${colOf(s)}"></i><span>${esc(s.n)}</span><small>${S.mg[i]?'thế chấp':S.hs[i]?(S.hs[i]===5?'khách sạn':S.hs[i]+' nhà'):''}</small></div><div class="ab">${b.join('')}</div></div>`; }).join('')+'</div>'; }
  const tradeable=(S,p)=>[...Array(40).keys()].filter(i=>S.ow[i]===p&&SQ[i].pr&&!(SQ[i].g&&TP.GROUPS[SQ[i].g].some(j=>S.hs[j]>0)));
  const chip=(i,on,attr,S)=>`<button class="chip${on?' on':''}" ${attr} style="--g:${colOf(SQ[i])}"><i></i>${SQ[i].n}${S.mg[i]?' (TC)':''}</button>`;
  const offerText=(S,T,esc)=>{ const L=(arr,c)=>[...arr.map(i=>SQ[i].n),...(c?[c+'Đ']:[])].join(', ')||'không gì'; return `<b>${esc(S.seats[T.from].name)}</b> đưa: ${esc(L(T.gp,T.gc))}<br>và muốn nhận: ${esc(L(T.wp,T.wc))}`; };
  /* ---- Trao đổi: bảng soạn và bảng đề nghị ---- */
  const trFace=(S,i,esc,cls)=>`<span class="trav${cls?' '+cls:''}" style="--hc:${HC[tkOf(S,i)]};--bg:${TC8[tkOf(S,i)]?TC8[tkOf(S,i)].bg:'#fff'}"><img src="${faceImg(tkOf(S,i))}" alt="" draggable="false"></span>`;
  /* một gói hàng trong đề nghị: các ô đất (màu nhóm) và số tiền */
  const trGoi=(S,arr,c,esc)=>{ const it=arr.map(i=>`<span class="trit" style="--g:${colOf(SQ[i])}"><i></i>${esc(SQ[i].n)}${S.mg[i]?' <small>(thế chấp)</small>':''}</span>`); if(c) it.push(`<span class="trit tien"><i></i>${D(c)}</span>`); return it.length?it.join(''):'<span class="trit rong">Không có gì</span>'; };
  const trTom=(S,ME,esc)=>{ if(!tr||tr.to<0) return ''; return `<div class="trsum"><span class="trs1"><b>Bạn đưa</b>${trGoi(S,tr.gp,tr.gc||0,esc)}</span><span class="trx" aria-hidden="true">⇄</span><span class="trs2"><b>Bạn nhận</b>${trGoi(S,tr.wp,tr.wc||0,esc)}</span></div>`; };
  const trChip=(S,i,on,k,esc)=>`<button class="chip trl${on?' on':''}" data-a="trp" data-k="${k}" data-sq="${i}" style="--g:${colOf(SQ[i])}" aria-pressed="${on?'true':'false'}"><i></i><span>${esc(SQ[i].n)}${S.mg[i]?' (TC)':''}</span><small>${D(SQ[i].pr)}</small></button>`;
  /* vì sao lúc này chưa bấm được Trao đổi (để báo khi người chơi chạm vào nút mờ) */
  function trVi(S,ME,cho){ if(ME<0) return 'Bạn đang xem ván này'; if(S.bk[ME]) return 'Bạn đã phá sản'; if(S.trade) return 'Đang có một đề nghị trao đổi chờ trả lời'; if(S.auction) return 'Đang đấu giá, xong mới trao đổi được';
    if(S.turn!==ME) return 'Đến lượt bạn mới trao đổi được'; if(cho) return 'Đợi quân đi xong rồi trao đổi nhé'; if(S.step==='buy') return 'Chọn mua hoặc đấu giá ô đất trước đã'; if(S.step==='debt') return 'Trả xong khoản nợ rồi mới trao đổi được'; return ''; }
  let soanAt=0, kqSeen=null;
  /* đang soạn đề nghị: xin đặt lại đồng hồ lượt để không bị hết giờ giữa chừng (luật cho tối đa 3 lần mỗi lượt) */
  function giuGio(S,ME,api,force){ if(!S||S.turn!==ME||!S.turnAt||!api) return; const t=Date.now(); if(t-soanAt<15000) return; if(!force&&t-S.turnAt<30000) return; if(S.soanK===S.turns&&S.soanC>=3) return; soanAt=t; api.act({t:'soan'}); }
  /* ---- cửa sổ nổi ---- */
  /* số tiền đang hiện (chờ hiệu ứng tiền bay xong mới đổi): thẻ và bảng tài sản luôn giống nhau */
  /* tiền đang "trên đường": đã tính trong ván nhưng chờ quân tới nơi / xu bay xong mới cộng trừ trên thẻ. Mỗi khoản có hạn, quá hạn tự hiện đúng số thật */
  let pend=[], dlt=[], say=null;
  const shownCash=S=>{ const c=S.cash.slice(), t=Date.now(); pend.forEach(x=>{ if(!x.off&&x.gid===S.gid&&t<x.end&&!S.bk[x.k]) c[x.k]-=x.d; }); return c; };
  function hold1(S,k,d,ms){ const x={gid:S.gid,k,d,end:Date.now()+(ms||36000)}; pend=pend.filter(y=>!y.off&&Date.now()<y.end); pend.push(x); setTimeout(()=>{ if(!x.off) drop1(x); },(ms||36000)+30); return x; }
  function drop1(x){ if(!x||x.off) return; x.off=1; const S=curS; if(!S||S.gid!==x.gid||!document.getElementById('tp')) return; paintCash(); }
  /* chỉ vá con số trên thẻ, không vẽ lại cả bàn */
  function paintCash(){ const S=curS, c=shownCash(S); document.querySelectorAll('#hud .pb').forEach((pb,i)=>{ if(S.bk[i]) return; const u=pb.querySelector('.pbm u'); if(u&&u.textContent!==String(c[i])) u.textContent=c[i]; prevCash[i]=c[i]; }); const e=document.querySelector('.ov.on .plh .pm b'); if(e&&um==='pl'&&plK>=0&&!S.bk[plK]) e.textContent=D(c[plK]); }
  const DLMS=1600;
  let plK=0, plSel=-1;
  const GN={brown:'Nâu',lblue:'Xanh nhạt',pink:'Hồng',orange:'Cam',red:'Đỏ',yellow:'Vàng',green:'Xanh lá',dblue:'Xanh dương'};
  function rentTxt(S,i){ if(S.mg[i]) return 'Không thu thuê'; const v=rentNow(S,i); return 'Thuê '+(typeof v==='number'?D(v):String(v).replace('×','')+' × xúc xắc'); }
  function plSheet(S,ME,esc){ const k=plK, own=k===ME, tk=tkOf(S,k), all=[...Array(40).keys()].filter(i=>S.ow[i]===k), q=seatInfo(k), rk=rankOf(k); let nh=0,nk=0; all.forEach(i=>{ if(S.hs[i]===5) nk++; else nh+=S.hs[i]||0; });
    const av=q&&q.av?(window.PBGav&&PBGav(q.av)?`<span class="ac" title="Ảnh tài khoản"><img src="${esc(PBGav(q.av))}" alt="Ảnh tài khoản"></span>`:''):'';
    const head=`<button class="x" data-a="close" aria-label="Đóng">✕</button><div class="plh" style="--hc:${HC[tk]};--bg:${TC8[tk]?TC8[tk].bg:'#fff'}"><span class="pbt"><img src="${faceImg(tk)}" alt=""></span><div class="pn"><b>${esc(S.seats[k].name)}</b><span>${rk?rkImg(rk)+'Rank '+RKN[rk-1]:S.seats[k].bot?'Máy chơi':'Chưa có Rank'}${av}</span></div><div class="pm"><b>${S.bk[k]?'Phá sản':D(shownCash(S)[k])}</b><span>Tổng ${D(S.bk[k]?0:TP.worth(S,k)-S.cash[k]+shownCash(S)[k])}</span></div></div><div class="plc"><span class="pst">${cnt3(tk,all.length,nh,nk)}</span></div>`;
    if(plSel>=0){ if(S.ow[plSel]!==k) plSel=-1; else { const b=own?mbtns(S,ME,plSel):[]; return `<div class="sh pls">${head}<div class="pll"><button class="bk" data-a="plb">‹ Danh sách tài sản</button>${b.length?`<div class="row c">${b.join('')}</div>`:''}${deed(S,plSel,esc)}</div></div>`; } }
    const row=i=>{ const s=SQ[i], h=S.hs[i]||0, b=own?mbtns(S,ME,i):[]; return `<div class="pr${S.mg[i]?' mg':''}"><div class="pt" data-a="pld" data-sq="${i}"><span class="pi" style="--g:${colOf(s)}"><img src="${tileImg(i)}" alt="" draggable="false"></span><span class="pd"><b>${esc(s.n)}</b><small>Giá ${D(s.pr)} · ${rentTxt(S,i)}</small></span>${S.mg[i]?'<em>Thế chấp</em>':h?`<span class="ph"><img src="${icImg(tk,h)}" alt=""><u>${h===5?'Khách sạn':h+' nhà'}</u></span>`:''}<i class="go">›</i></div>${b.length?`<div class="ab">${b.join('')}</div>`:''}</div>`; };
    const sec=(t,c,L,tot)=>{ const M=L.filter(i=>S.ow[i]===k); if(!M.length) return ''; const full=M.length===tot; return `<div class="pg${full?' full':''}" style="--g:${c}"><div class="pgh"><i></i><b>${t}</b><small>${M.length}/${tot}</small>${full?'<em>★ Đủ bộ</em>':''}</div>${M.map(row).join('')}</div>`; };
    const body=ORDER.map(g=>sec(GN[g]||g,colOf(SQ[TP.GROUPS[g][0]]),TP.GROUPS[g],TP.GROUPS[g].length)).join('')+sec('Nhà ga',colOf(SQ[5]),[5,15,25,35],4)+sec('Công ty tiện ích',colOf(SQ[12]),[12,28],2);
    return `<div class="sh pls">${head}<div class="pll">${body||'<p class="sm">Chưa có tài sản nào.</p>'}</div></div>`; }
  function sheet(S,ME,esc){ const my=S.phase==='play'&&ME>=0&&S.turn===ME; let t='',b='',cls='';
    if(S.phase==='over'){ return `<div class="sh win"><div class="crown">🏆</div><h3>${esc(S.seats[S.winner].name)} là tỷ phú!</h3><p class="sm">${S.seats.map((p,i)=>`${esc(p.name)}: ${S.bk[i]?'phá sản':TP.worth(S,i)+'Đ'}`).join(' · ')}</p><button class="gb pri big" data-a="rematch">Chơi lại</button></div>`; }
    if(S.trade){ const T=S.trade, A=S.seats[T.from], B=S.seats[T.to], toi=T.to===ME;
      const ben=(k,arr,c,ch)=>`<div class="trb${k===ME?' me':''}">${trFace(S,k,esc)}<b class="trn">${k===ME?'Bạn':esc(S.seats[k].name)}</b><span class="trv">${ch}</span><div class="trg">${trGoi(S,arr,c,esc)}</div></div>`;
      return `<div class="sh tro${toi?' toi':''}"><h3>🤝 Đề nghị trao đổi</h3><p class="trsub">${toi?`<b>${esc(A.name)}</b> muốn trao đổi với bạn`:T.from===ME?`Đã gửi cho <b>${esc(B.name)}</b>`:`<b>${esc(A.name)}</b> đề nghị với <b>${esc(B.name)}</b>`}</p><div class="trw">${ben(T.from,T.gp,T.gc,'đưa')}<span class="trx" aria-hidden="true">⇄</span>${ben(T.to,T.wp,T.wc,'đưa lại')}</div>`
        +(toi?`<div class="row c"><button class="gb pri big" data-a="accept">Đồng ý</button><button class="gb big" data-a="reject">Từ chối</button></div>`:T.from===ME?`<p class="sm trcho">Chờ ${esc(B.name)} trả lời…</p><div class="row c"><button class="gb" data-a="cancel">Rút lại</button></div>`:`<p class="sm trcho">Chờ ${esc(B.name)} trả lời…</p>`)+'</div>'; }
    if(S.auction){ return ''; }
    if(false&&S.auction){ const Z=S.auction, mine=Z.cur===ME; return `<div class="sh"><h3>🔨 Đấu giá</h3><p class="bidt">Giá hiện tại <b>${Z.bid}Đ</b>${Z.bidder>=0?' · '+esc(S.seats[Z.bidder].name):' · chưa ai trả'}</p>`+(mine?`<div class="row c shtop">${[1,10,50,100].map(x=>`<button class="gb ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')}<button class="gb" data-a="pass">Bỏ qua</button></div>`:`<p class="sm">Đến lượt ${esc(S.seats[Z.cur].name)} trả giá…</p>`)+deed(S,Z.sq,esc)+'</div>'; }
    if(S.step==='buy'&&my){ return ''; }
    if(false&&S.step==='buy'&&my){ const q=SQ[S.buy]; return `<div class="sh"><h3>Bạn đến ${esc(q.n)}</h3><div class="row c shtop"><button class="gb pri big" data-a="buy" ${S.cash[ME]>=q.pr?'':'disabled'}>Mua ${q.pr}Đ</button><button class="gb big" data-a="decline">Đấu giá</button></div>${deed(S,S.buy,esc)}</div>`; }
    if(S.step==='debt'&&my){ const d=S.debt; return `<div class="sh bad"><h3>⚠️ Bạn thiếu tiền</h3><p>Cần trả <b>${d.amt}Đ</b>${d.to>=0?' cho '+esc(S.seats[d.to].name):''}. Bạn có ${S.cash[ME]}Đ.</p><p class="sm">Thế chấp đất hoặc bán nhà để gom tiền.</p>${assets(S,ME,esc)}<div class="row c"><button class="gb pri" data-a="settle" ${S.cash[ME]>=d.amt?'':'disabled'}>Trả tiền</button>${bkAsk?'<button class="gb danger" data-a="bankrupt">Chắc chắn phá sản</button>':'<button class="gb" data-a="bkask">Phá sản</button>'}</div></div>`; }
    if(um==='trade'&&tr&&mgmtOK(S,ME)&&S.step!=='debt'){ const mine=tradeable(S,ME), their=tr.to>=0?tradeable(S,tr.to):[], cash=shownCash(S);
      let h=`<div class="sh trs"><button class="x" data-a="close" aria-label="Đóng">✕</button><h3 class="trh">🤝 Trao đổi</h3><div class="lbl trl0">${tr.to<0?'Chọn người bạn muốn trao đổi':'Trao đổi với'}</div><div class="chips trp">${S.seats.map((p,i)=>i!==ME&&!S.bk[i]?`<button class="chip trpc${tr.to===i?' on':''}" data-a="tto" data-to="${i}" style="--hc:${HC[tkOf(S,i)]}">${trFace(S,i,esc)}<span><b>${esc(p.name)}</b><small>${D(cash[i])} · ${tradeable(S,i).length} đất</small></span></button>`:'').join('')}</div>`;
      if(tr.to>=0) h+=`<div class="lbl trl1"><span class="trtag">Bạn đưa</span><small>Bạn có ${D(S.cash[ME])}</small></div><div class="chips trc1">${mine.map(i=>trChip(S,i,tr.gp.includes(i),'gp',esc)).join('')||'<small class="trno">Bạn không có đất trao đổi được</small>'}</div><label class="trm1"><span>Tiền</span><input type="number" min="0" max="${S.cash[ME]}" data-tr="gc" inputmode="numeric" enterkeyhint="done" value="${tr.gc||''}" placeholder="0"><b>Đ</b></label><div class="lbl trl2"><span class="trtag">Bạn nhận</span><small>${esc(S.seats[tr.to].name)} có ${D(S.cash[tr.to])}</small></div><div class="chips trc2">${their.map(i=>trChip(S,i,tr.wp.includes(i),'wp',esc)).join('')||'<small class="trno">Người này không có đất trao đổi được</small>'}</div><label class="trm2"><span>Tiền</span><input type="number" min="0" max="${S.cash[tr.to]}" data-tr="wc" inputmode="numeric" enterkeyhint="done" value="${tr.wc||''}" placeholder="0"><b>Đ</b></label>${trTom(S,ME,esc)}<div class="row c"><button class="gb pri big" data-a="offer">Gửi đề nghị</button></div>`;
      return h+'</div>'; }
    if(um==='free'){ const all=LIST.filter(i=>SQ[i].pr), L=all.filter(i=>flt==='all'||(flt==='free'?S.ow[i]<0:(flt==='mine'?S.ow[i]===ME:S.ow[i]>=0)));
      const tab=(k,t,n)=>`<button class="ftab${flt===k?' on':''}" data-a="ffl" data-k="${k}">${t} <small>${n}</small></button>`;
      return `<div class="sh shl"><button class="x" data-a="close">✕</button><h3>Bảng đất đai</h3><div class="ftabs">${tab('all','Tất cả',all.length)}${ME>=0?tab('mine','Của bạn',all.filter(i=>S.ow[i]===ME).length):''}${tab('free','Chưa có chủ',all.filter(i=>S.ow[i]<0).length)}${tab('own','Đã có chủ',all.filter(i=>S.ow[i]>=0).length)}</div><div class="frg">${L.map(i=>landMini(S,i,esc)).join('')||'<p class="sm">Không có ô nào.</p>'}</div></div>`; }
    if(um==='log'){ return `<div class="sh"><button class="x" data-a="close">✕</button><h3>📜 Diễn biến</h3><div class="slog" style="color:#2b1a0c">${nhatKy(S).slice(0,60).map(x=>`<div class="${/mua |đấu giá|trúng/i.test(x)?'lb':/xây|khách sạn|bán nhà/i.test(x)?'lh':/trao đổi|đề nghị/i.test(x)?'lt':/thuê|trả|nộp|thuế|phá sản|thiếu/i.test(x)?'lr':/Cơ Hội|Khí Vận|XUẤT PHÁT|tù/i.test(x)?'lc':'ld'}">${esc(fixD(x))}</div>`).join('')}</div></div>`; }
    if(um==='pl'&&S.seats[plK]) return plSheet(S,ME,esc);
    if(sel>=0&&!wideNow){ const b=mbtns(S,ME,sel); return `<div class="sh"><button class="x" data-a="close">✕</button>${b.length?`<div class="row c shtop">${b.join('')}</div>`:''}${deed(S,sel,esc)}</div>`; }
    return ''; }
  const ORDER=['brown','lblue','pink','orange','red','yellow','green','dblue'], LIST=[...ORDER.flatMap(g=>TP.GROUPS[g]),5,15,25,35,12,28];
  const PP={1:[[50,50]],2:[[27,27],[73,73]],3:[[27,27],[50,50],[73,73]],4:[[27,27],[73,27],[27,73],[73,73]],5:[[27,27],[73,27],[50,50],[27,73],[73,73]],6:[[27,25],[73,25],[27,50],[73,50],[27,75],[73,75]]};
  const DR={1:[0,0],2:[90,0],3:[0,-90],4:[0,90],5:[-90,0],6:[180,0]};
  function topDie(v,i){ const d=DR[v]||[0,0]; return `<div class="td td${i}"><div class="tdi"><div class="tdc" style="--a:${d[0]}deg;--b:${d[1]}deg">${[1,2,3,4,5,6].map(f=>`<div class="tf f${f}">${PP[f].map(([x,y])=>`<i${f===1?' class="r"':''} style="left:${x}%;top:${y}%"></i>`).join('')}</div>`).join('')}</div></div><u class="tds"></u></div>`; }
  function landMini(S,i,esc){ const s=SQ[i], o=S.ow[i], h=S.hs[i]||0; return `<div class="mc${sel===i?' on':''}${S.mg[i]?' mg':''}${o>=0?' ow':''}" data-a="sel" data-sq="${i}" style="--g:${colOf(s)};--gt:${dark(s)?'#2a1a05':'#fff'}${o>=0?`;--o:${HC[tkOf(S,o)]}`:''}"><b class="mcn">${esc(s.n)}</b><span class="mci"><img src="${tileImg(i)}" alt="" draggable="false" loading="lazy">${o>=0?`<img class="mch" src="${icImg(tkOf(S,o),h)}" alt="" draggable="false">`:''}</span><span class="mcf"><b>${s.pr}Đ</b>${o>=0?`<em>${esc(S.seats[o].name)}${S.mg[i]?' · T.C':''}</em>`:''}</span></div>`; }
  function miniCards(S,esc,ME){
    const card=i=>landMini(S,i,esc);
    const mine=LIST.filter(i=>ME>=0&&S.ow[i]===ME), other=LIST.filter(i=>S.ow[i]>=0&&S.ow[i]!==ME), free=LIST.filter(i=>S.ow[i]<0);
    const grp=(t,cls,arr,empty)=>`<div class="mgh ${cls}"><span>${t}</span><b>${arr.length}</b></div>`+(arr.length?arr.map(card).join(''):`<div class="mge">${empty}</div>`);
    return grp('Đất của bạn','g1',mine,'Bạn chưa có đất nào')+grp('Đất của người chơi khác','g2',other,'Chưa ai khác có đất')+grp('Chưa có chủ','g3',free,'Tất cả đất đã có chủ');
  }
  function featured(S,ME,esc){ const i=sel>=0?sel:S.pos[S.turn], b=mbtns(S,ME,i); return `<div class="fh">${sel>=0?'Thẻ đất đang xem':'Quân đang đứng ở'}</div>${deed(S,i,esc)}${b.length?`<div class="row c">${b.join('')}</div>`:''}`; }
  /* ---- vẽ ---- */
  function build(){ root.innerHTML=`<div class="stage" id="stage"><div class="bd" id="bd"><img class="bg" src="assets/pho/${(Math.max(screen.width,screen.height)*(devicePixelRatio||1)<1700)?'ban-m':'ban'}.webp?v=23" alt="" draggable="false"><div class="iso"><div id="cells"></div></div><div class="upl"><div id="own"></div><div id="tkl"></div><div class="dice" id="dice"></div></div></div><div class="mid" id="mid"><div class="tvact" id="tvact"></div><div id="cardp"></div></div><div class="hud" id="hud"></div><div class="dock" id="dock"><div class="tvc" id="tvc"></div><div class="bar" id="bar"></div></div></div><div class="ov" id="ov"></div>`; }
  let curBw=600, ASP=1.2;
  function msgBtn(){ const top=document.querySelector('.tb-top'); if(!top) return; let b=document.getElementById('tp-msg');
    if(!b){ b=document.createElement('button'); b.className='tbtn'; b.id='tp-msg'; b.title='Tin nhắn'; b.setAttribute('aria-label','Tin nhắn');
      b.innerHTML='<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.7 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg><span class="bd" style="display:none"></span>';
      b.onclick=()=>{ try{ window.PBG&&PBG.openMsgr&&PBG.openMsgr(); }catch(_){} };
      if(!window.__tpMsgPoll) window.__tpMsgPoll=setInterval(()=>{ const m=document.getElementById('tp-msg'), src=document.querySelector('#msr-bub .bd'); if(!m) return; const bd=m.querySelector('.bd'), t=src?(src.textContent||'').trim():''; const on=!!t&&getComputedStyle(src).display!=='none'&&src.offsetWidth!==undefined&&(src.classList.contains('on')||t!==''); bd.textContent=t; bd.style.display=on&&t?'':'none'; },1500); }
    if(!b.parentNode) top.appendChild(b); }
  function fsBtn(){ const top=document.querySelector('.tb-top'); if(!top||document.getElementById('tp-fs')||!document.fullscreenEnabled) return; const b=document.createElement('button'); b.className='tbtn'; b.id='tp-fs'; b.title='Toàn màn hình'; b.setAttribute('aria-label','Toàn màn hình');
    b.innerHTML='<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    b.onclick=()=>{ try{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }catch(_){} };
    const h=top.querySelector('.home'); top.insertBefore(b,h?h.nextSibling:top.firstChild); }
  let curS3=1, MODE='pc';
  function applyProj(m){ if(m===PM&&document.getElementById('bd').dataset.p===m) return false; PM=m; const P=PROJ[m], el=P.el*Math.PI/180; SE=Math.sin(el); CE=Math.cos(el); CY=P.cy; YW=!!P.sq; const cyT=CY-K3*CE*TOP;
    const bd=$('#bd'), a=K3*R2/100, halfH=K3*R2*SE*TU; bd.dataset.p=m; bd.style.height=P.H+'px';
    { const g=cellGeo(0), ix=g.x-g.w/2, iz=g.z-g.d/2; window.__lawn=YW?[...PJ(-ix,-iz),...PJ(ix,iz)]:null; }
    const iso=bd.querySelector('.iso'); if(YW){ const a0=K3/100; iso.style.transform=`matrix(${a0},0,0,${(a0*SE).toFixed(6)},${(1280-K3*TU/2).toFixed(1)},${(cyT-K3*SE*TU/2).toFixed(1)})`; } else iso.style.transform=`matrix(${a.toFixed(6)},${(a*SE).toFixed(6)},${(-a).toFixed(6)},${(a*SE).toFixed(6)},1280,${(cyT-halfH).toFixed(1)})`;
    const g=bd.querySelector('img.bg'), bb=P.bgBox; g.style.cssText=`inset:auto;left:${bb[0]}px;top:${bb[1]}px;width:${bb[2]}px;height:${bb[3]}px`;
    g.src='assets/pho/'+((m==='pc')?((Math.max(screen.width,screen.height)*(devicePixelRatio||1)<1700)?'ban-m':'ban'):P.bg)+'.webp?v=23'; if(window.TPXE) try{ TPXE.dat(bd,P); }catch(e){ console.warn('xe',e); }
    const k=1.125, ia=1/(2*a), ic=1/(2*a*SE); $('#dice').style.top=cyT+'px'; if(YW) $('#cells').style.setProperty('--cm',`matrix(${k},0,0,${(k/SE).toFixed(4)},0,0)`); else $('#cells').style.setProperty('--cm',`matrix(${(k*ia).toFixed(4)},${(-k*ia).toFixed(4)},${(k*ic).toFixed(4)},${(k*ic).toFixed(4)},0,0)`);
    try{ if(window.CHARS&&CHARS.setProj) CHARS.setProj({el:P.el,H:P.H,cy:P.cy,yaw:YW?0:45}); }catch(e){}
    return true; }
  /* ---- bàn phím điện thoại trong bảng Trao đổi ----
     Bàn phím bật lên làm cửa sổ (Android) hoặc phần nhìn thấy (iPhone, Chrome mới) thấp đi. Lúc đó KHÔNG xếp lại bàn cờ,
     chỉ đưa bảng lên nằm trọn trên bàn phím và cuộn tới ô đang gõ. */
  let kbBase=null, kbHold=0, kbWas=false, kbKey='';
  const kbEl=()=>{ const a=document.activeElement; return a&&a.dataset&&a.dataset.tr&&root&&root.contains(a)?a:null; };
  function kbOpen(){ if(!kbBase||innerWidth!==kbBase.w||!(navigator.maxTouchPoints>0||'ontouchstart' in window)||!(kbEl()||Date.now()<kbHold)) return false;
    const v=window.visualViewport; return innerHeight<kbBase.h-4||!!(v&&v.scale<1.05&&innerHeight-v.height>90); }
  function kbFit(){ const ov=document.getElementById('ov'); if(!ov||!root) return false;
    if(!kbOpen()){ if(kbWas){ kbWas=false; kbKey=''; ov.classList.remove('kb','kbs'); ov.style.top=ov.style.bottom=''; } return false; }
    const top=document.querySelector('.tb-top'), topH=top?(getComputedStyle(top).position==='fixed'?0:top.offsetHeight):52, v=window.visualViewport, v0=v?v.offsetTop:0, v1=v?v0+v.height:innerHeight;
    kbWas=true; root.style.height=Math.max(120,innerHeight-topH)+'px'; const r=root.getBoundingClientRect(), T=Math.max(0,Math.round(v0-r.top)), B=Math.max(0,Math.round(r.bottom-v1)), h=Math.round(r.height-T-B), el=kbEl(), k=[T,B,h,el?el.dataset.tr:''].join();
    if(k===kbKey) return true; kbKey=k; ov.style.top=T+'px'; ov.style.bottom=B+'px'; ov.classList.add('kb'); ov.classList.toggle('kbs',h<230);
    const sh=el&&el.closest('.sh'); if(sh){ const row=h<230?null:sh.querySelector('.row.c:last-child'), a=sh.getBoundingClientRect(), e=el.getBoundingClientRect(), lo=a.top+8, hi=a.bottom-(row?row.offsetHeight:0)-8; if(e.top<lo||e.bottom>hi) sh.scrollTop+=(e.top+e.bottom)/2-(lo+hi)/2; }
    return true; }
  /* vẽ lại bảng Trao đổi mà giữ nguyên ô tiền đang gõ: chỉ thay những phần thật sự đổi */
  const trBare=h=>h.replace(/ value="\d*"/g,''), trKids=e=>[...e.children].map(x=>trBare(x.outerHTML));
  function trPatch(ov,sh){ const a=ov.firstElementChild, t=document.createElement('template'); t.innerHTML=sh; const b=t.content.firstElementChild, old=ov._tc; if(!a||!b||!old||old.length!==b.children.length||a.children.length!==old.length) return false; const now=trKids(b);
    if(now.some((h,i)=>h!==old[i]&&a.children[i].tagName!==b.children[i].tagName)) return false;
    [...b.children].forEach((y,i)=>{ if(now[i]===old[i]) return; const x=a.children[i], n=y.querySelector('[data-tr]'); if(n) x.querySelector('[data-tr]').max=n.max; else x.replaceWith(y); }); ov._tc=now; return true; }
  function layout(){ if(kbFit()) return; kbBase={w:innerWidth,h:innerHeight};
    const top=document.querySelector('.tb-top'), topH=top?(getComputedStyle(top).position==='fixed'?0:top.offsetHeight):52, H=Math.max(240,innerHeight-topH), W=Math.max(300,root.clientWidth||innerWidth);
    msgBtn(); root.style.height=H+'px';
    MODE=H>W*1.1?'pt':(H<500?'ls':'pc'); root.dataset.m=MODE; document.body.dataset.tpm=MODE; applyProj(wantSq(MODE)?(MODE==='pt'?'sq':'sw'):(MODE==='pt'?'pt':'pc')); document.body.dataset.tpv=YW?'sq':'dia'; viewSync();
    const n=curS?curS.seats.length:2, st=$('#stage'), bd=$('#bd'), mid=$('#mid'); let s, cx=W/2, cy;
    /* khung bàn (tính từ phép chiếu): nửa rộng, nửa cao, chừa phía trên cho nhà cao */
    const halfW=YW?K3*TU/2:K3*R2*TU, halfH=YW?K3*SE*TU/2:K3*R2*SE*TU, OVER=YW?96:108, Wpx=2*halfW+10, Hpx=2*halfH+OVER+34, topOff=halfH+OVER;
    if(MODE==='pt'){ const nC=n===2||n===4?2:3, rows=Math.ceil(n/nC), hudH=rows*(nC===2?46:54)+(rows-1)*5, nav=52+(parseFloat(getComputedStyle(root).paddingBottom)||0), PILL=46, BOT=104;
      s=Math.min(W/(YW?K3*(TU+.16):Wpx),(H-nav-hudH-PILL-BOT-20)/(2*halfH)); const used=hudH+PILL+2*halfH*s+BOT, t0=Math.max(8,(H-nav-used)*.42), yb=t0+hudH+PILL; cy=yb+halfH*s; const y2=cy+halfH*s;
      const V={hudt:t0,pillt:t0+hudH+5,stt:y2+(YW?14:4),act:y2+(YW?46:36)}; for(const k in V) st.style.setProperty('--'+k,V[k].toFixed(0)+'px'); st.style.setProperty('--nc',nC); root.dataset.nc=nC; document.body.style.setProperty('--pillt',((top?top.getBoundingClientRect().bottom:0)+V.pillt).toFixed(0)+'px'); }
    else if(YW){ const side=MODE==='ls'?186:214; s=Math.min((W-2*side)/(K3*(TU+.3)),(H-(MODE==='ls'?6:96))/(2*halfH+(MODE==='ls'?26:40))); cx=W/2; cy=MODE==='ls'?H/2+4*s:52+(H-52)/2; }
    else if(MODE==='ls'){ s=Math.min((W-200)/Wpx,(H-2)/Hpx); cx=W/2-28; cy=(H-Hpx*s)/2+topOff*s+2;
      /* bảng điều khiển góc dưới phải không được chạm bàn: điểm góc trên-trái của bảng phải nằm ngoài hình thoi */
      const DW=182, DH=128, BW=212, BH=62; for(let it=0;it<14&&!YW;it++){ const d1=Math.abs((W-6-DW)-cx)/(halfW*s)+Math.abs((H-6-DH)-cy)/(halfH*s), d2=Math.abs((6+BW)-cx)/(halfW*s)+Math.abs((H-6-BH)-cy)/(halfH*s); if(d1>=1.06&&d2>=1.04) break; s*=.975; cy=(H-Hpx*s)/2+topOff*s+2; } }
    else { const LC=248; s=Math.min((W-LC-16)/Wpx,(H-10)/Hpx); cx=LC+(W-LC)/2; cy=(H-Hpx*s)/2+topOff*s+4; }
    s=Math.max(.16,s); curS3=s; bd.style.transform=`translate(${(cx-1280*s).toFixed(1)}px,${(cy-(PROJ[PM].cy-K3*CE*TOP)*s).toFixed(1)}px) scale(${s.toFixed(4)})`; bd.style.setProperty('--is',(1/s).toFixed(3));
    mid.style.left=cx+'px'; mid.style.top=cy+'px'; st.style.setProperty('--s',s.toFixed(4)); st.style.setProperty('--cy',cy.toFixed(0)+'px'); st.style.setProperty('--by',(cy+halfH*s).toFixed(0)+'px'); st.style.setProperty('--ty',(cy-halfH*s).toFixed(0)+'px'); wideNow=false; { const m=bd.getBoundingClientRect(); window.__bdVis=[(0-cx)/s+1280,(W-cx)/s+1280]; }
  }
  function flyDeed(html,r,seat,dd){ const pb=document.querySelectorAll('#hud .pb')[seat]; if(!pb) return; const t=pb.getBoundingClientRect(); const el=document.createElement('div'); el.className='flydeed'; el.innerHTML=html; el.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${Math.max(r.width,70)}px;z-index:99999;pointer-events:none;transform-origin:0 0`; document.body.appendChild(el);
    const sc=Math.max(.25,Math.min(.4,t.height/Math.max(r.height,80)));
    const an=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${(t.left+t.width*.3-r.left)*.5}px,${(t.top-r.top)*.5-40}px) scale(.8) rotate(-6deg)`,opacity:1,offset:.5},{transform:`translate(${t.left+t.width*.25-r.left}px,${t.top+t.height*.2-r.top}px) scale(${sc}) rotate(0)`,opacity:.9}],{duration:900,easing:'cubic-bezier(.5,0,.3,1)'});
    an.onfinish=()=>{ el.remove(); pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd&&snd('cash'); if(dd>0){ const f=document.createElement('div'); f.className='cashfly'; f.textContent='-'+dd+'Đ'; pb.appendChild(f); setTimeout(()=>f.remove(),1500); } }; }
  function flyMoney(seat,sqi,owner,amt,h1,h2){ const pb=document.querySelectorAll('#hud .pb')[seat], cell=document.querySelector('#cells .c[data-sq="'+sqi+'"]'); if(!pb||!cell){ drop1(h1); drop1(h2); return; } drop1(h1); snd('cash'); setTimeout(()=>drop1(h2),4500); const a=pb.getBoundingClientRect(), c=cell.getBoundingClientRect();
    const coins=(from,to,n,done)=>{ let left=n; for(let j=0;j<n;j++){ const el=document.createElement('img'); el.src='assets/money/xu.svg'; el.style.cssText=`position:fixed;left:${from.left+from.width*.3}px;top:${from.top+from.height*.3}px;width:26px;height:26px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 3px #000a)`; document.body.appendChild(el);
        const dx=to.left+to.width/2-(from.left+from.width*.3)-13+(Math.random()*20-10), dy=to.top+to.height/2-(from.top+from.height*.3)-13+(Math.random()*20-10);
        const an=el.animate([{transform:'translate(0,0) scale(.6)',opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx*.5}px,${dy*.5-50}px) scale(1.1) rotate(180deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.8) rotate(360deg)`,opacity:.9}],{duration:750,delay:j*60,easing:'ease-in-out',fill:'backwards'}); an.onfinish=()=>{ el.remove(); if(--left===0&&done) done(); }; } };
    const pop=(r,txt,col)=>{ const f=document.createElement('div'); f.textContent=txt; f.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);font:bold 24px 'Times New Roman',serif;color:${col};text-shadow:0 0 6px #000,0 2px 0 #300;z-index:99999;pointer-events:none`; document.body.appendChild(f); f.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-70%) scale(1.2)',offset:.25},{opacity:0,transform:'translate(-50%,-190%) scale(1)'}],{duration:1400}).onfinish=()=>f.remove(); };
    const n=Math.min(8,Math.max(3,Math.round(amt/40)));
    pop(a,'-'+amt+'Đ','#ff5555'); coins(a,c,n,()=>{ cell.classList.remove('paidc'); void cell.offsetWidth; cell.classList.add('paidc'); setTimeout(()=>cell.classList.remove('paidc'),900); 
      if(owner>=0){ const pb2=document.querySelectorAll('#hud .pb')[owner]; if(pb2){ const b=pb2.getBoundingClientRect(); coins(c,b,n,()=>{ drop1(h2); const p2=document.querySelectorAll('#hud .pb')[owner]||pb2; p2.classList.remove('paid'); void p2.offsetWidth; p2.classList.add('paid'); snd('cash'); pop(b,'+'+amt+'Đ','#6dff9a'); }); } } }); }
  window.__tpBusy=()=>{ const S=curS; if(!S||S.phase!=='play') return false; if(window.__pickOpen) return true; return moving.some(Boolean)||Date.now()<rollAt+ROLLW||Date.now()<holdUntil||S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]); };
  function whenArrived(k,fn,extra){ let n=0; const iv=setInterval(()=>{ const S=curS; if(!S||++n>220){ clearInterval(iv); return; } if(!moving[k]&&Date.now()>=rollAt+ROLLW&&disp[k]===S.pos[k]){ clearInterval(iv); setTimeout(fn,extra); } },150); }
  function showBanner(txt,cls,ms){ const mid=$('#mid'); if(!mid) return; { const cp=$('#cardp'); if(cp&&cp.querySelector('.dd')) cp.innerHTML=''; } let b=$('#bnr'); if(!b){ b=document.createElement('div'); b.id='bnr'; mid.appendChild(b); } b.className=''; void b.offsetWidth; b.className='on '+cls; b.textContent=txt; clearTimeout(bnrTm); bnrTm=setTimeout(()=>{ b.className=''; },ms); }
  function arrive(k){ const S=curS; if(!S||S.phase!=='play'||k!==S.turn) return; const t=S.pos[k], q=SQ[t]; if(!q) return; const nm=S.seats[k].name, o=S.ow[t]; let txt='',cls='gold',ms=0,hold=0;
    if(q.k==='tax'){ txt='Nộp thuế '+q.amt+'Đ'; cls='red'; ms=2200; hold=2400; }
    else if(q.k==='p'||q.k==='r'||q.k==='u'){ if(o<0){ txt=nm+' đến '+q.n; ms=1800; hold=1800; } else if(o===k){ txt='Về đất nhà mình · '+q.n; ms=1500; hold=1600; } else if(S.mg[t]){ txt='Đất đang thế chấp, không mất tiền'; ms=1800; hold=1900; } else { const e=(S.pay||[]).filter(x=>x.k==='thue'&&x.f===k&&x.q===t).pop(), a=S.step==='debt'&&S.debt?S.debt.amt:e?e.a:0; txt=(S.step==='debt'?'Thiếu tiền trả ':'Trả ')+(a?a+'Đ cho ':'tiền thuê cho ')+S.seats[o].name; cls='red'; ms=2400; hold=S.step==='debt'?2500:3400; } }
    else if((q.k==='chance'||q.k==='chest')&&S.card&&S.card.n===cardSeen){ holdUntil=Math.max(holdUntil,Date.now()+2300); return; }
    else if(q.k==='jail'||q.k==='go'||q.k==='gojail'){ return; }
    if(!ms) return; const pays=q.k==='tax'||(q.k==='p'||q.k==='r'||q.k==='u')&&o>=0&&o!==k; if(pays){ const now=Date.now(); say={t:nm+' '+(S.mg[t]&&q.k!=='tax'?'vào đất đang thế chấp, không mất tiền':txt.charAt(0).toLowerCase()+txt.slice(1)),until:now+ms,lk:S.rn+':'+t}; setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },40); }
    holdUntil=Date.now()+hold; showBanner(txt,cls,ms); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },ms+60); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },Math.min(hold,ms+400)+80); }
  function coinBurst(from,to,n,done){ let left=n; for(let j=0;j<n;j++){ const el=document.createElement('img'); el.src='assets/money/xu.svg'; const sx=from.left+from.width/2-16, sy=from.top+from.height/2-16; el.style.cssText=`position:fixed;left:${sx}px;top:${sy}px;width:32px;height:32px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 4px #000a)`; document.body.appendChild(el);
      const dx=to.left+to.width*.25-sx+(Math.random()*30-15), dy=to.top+to.height/2-sy+(Math.random()*20-10), ux=(Math.random()*160-80), uy=-90-Math.random()*90;
      const an=el.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${ux}px,${uy}px) scale(1.3) rotate(200deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.7) rotate(540deg)`,opacity:.95}],{duration:1100,delay:j*110,easing:'ease-in-out',fill:'backwards'}); an.onfinish=()=>{ el.remove(); if(--left===0&&done) done(); }; } }
  function fireworks(ms){ const bd=$('#bd'); if(!bd) return; const old=document.getElementById('fwc'); if(old) old.remove(); const cv=document.createElement('canvas'); cv.id='fwc'; const r=bd.getBoundingClientRect(); cv.width=r.width; cv.height=r.height; cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:30'; bd.appendChild(cv); const g=cv.getContext('2d'); const P=[]; const cols=['#ff4d6d','#ffd23f','#3ddc97','#4cc9f0','#c77dff','#fff'];
    const burst=()=>{ const x=cv.width*(.15+Math.random()*.7), y=cv.height*(.12+Math.random()*.4), c=cols[(Math.random()*cols.length)|0]; for(let i=0;i<120;i++){ const a=Math.random()*6.283, v=3+Math.random()*8; P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c,s:3.5+Math.random()*3.5}); } };
    const t0=performance.now(); let nb=0; (function loop(t){ const e=t-t0; if(e>ms&&!P.length){ cv.remove(); return; } if(e<ms-600&&e>nb*380){ burst(); nb++; } g.clearRect(0,0,cv.width,cv.height); g.globalCompositeOperation='lighter'; for(let i=P.length-1;i>=0;i--){ const q=P[i]; q.x+=q.vx; q.y+=q.vy; q.vy+=.09; q.vx*=.985; q.l-=.011; if(q.l<=0){ P.splice(i,1); continue; } g.globalAlpha=q.l; g.fillStyle=q.c; g.beginPath(); g.arc(q.x,q.y,q.s*q.l+.6,0,6.283); g.fill(); } requestAnimationFrame(loop); })(t0); }
  function goBonus(k){ const S=curS; if(!S||S.bk[k]) return; const hg=pend.find(x=>!x.off&&x.go&&x.k===k); if(hg) hg.go=0; const rel=()=>drop1(hg); setTimeout(rel,3400); if(use3d()) CHARS.play(k,'pickup'); const cell=document.querySelector('#cells .c[data-sq="0"]'); let pb=document.querySelectorAll('#hud .pb')[k]; holdUntil=Math.max(holdUntil,Date.now()+3600); showBanner('Nhận 200Đ','gold sm',1300); fireworks(3200); snd('cash');
    if(cell&&pb){ setTimeout(()=>{ const cell=document.querySelector('#cells .c[data-sq="0"]'); pb=document.querySelectorAll('#hud .pb')[k]; if(!cell||!pb){ rel(); return; } coinBurst(cell.getBoundingClientRect(),pb.getBoundingClientRect(),9,()=>{ rel(); pb=document.querySelectorAll('#hud .pb')[k]||pb; pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd('cash'); const f=document.createElement('div'); f.className='cashfly up'; f.textContent='+200Đ'; pb.appendChild(f); setTimeout(()=>f.remove(),1600); }); },800); }
    setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },3700); }
  window.__cardMoney=cardMoney; window.__landCard=landCard; window.__goBonus=goBonus; window.__jailFx=(k)=>jailFx(k);
  function jailFx(k){ const S=curS; if(!S) return; holdUntil=Math.max(holdUntil,Date.now()+3200); showBanner(S.seats[k].name+' vào tù!','red big',2400); snd('pop'); const bd=$('#bd'); if(bd){ const sr=document.createElement('div'); sr.id='siren'; bd.appendChild(sr); setTimeout(()=>sr.remove(),2800); }
    const cell=document.querySelector('#cells .c[data-sq="10"]'); if(cell){ const r=cell.getBoundingClientRect(), cg=document.createElement('div'); cg.className='cage'; cg.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`; document.body.appendChild(cg); setTimeout(()=>{ cg.classList.add('out'); },2100); setTimeout(()=>cg.remove(),2700); }
    setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },3250); }
  function gjkHTML(S,i){ if(S.bk[i]||!S.gj[i].length||(window.__gjHide&&window.__gjHide.k===i&&Date.now()<window.__gjHide.until)) return ''; return '<span class="gjw"><svg class="gjk" viewBox="0 0 24 24" width="22" height="22" aria-label="Thẻ ra tù"><title>Thẻ ra tù miễn phí</title><circle cx="8" cy="8" r="5" fill="#f6c945" stroke="#7a4b00" stroke-width="1.5"/><circle cx="8" cy="8" r="1.8" fill="#7a4b00"/><path d="M11.5 11.5L21 21M17 17l2.5-2.5M14.5 14.5l2-2" stroke="#f6c945" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M11.5 11.5L21 21" stroke="#7a4b00" stroke-width="1" fill="none"/></svg>'+(S.gj[i].length>1?'<i class="gjn">×'+S.gj[i].length+'</i>':'')+'</span>'; }
  function flyKey(k){ const cb=document.querySelector('#cardp .cdimg')||document.querySelector('#cardp .cdbk'); const pb=document.querySelectorAll('#hud .pb')[k]; if(!cb||!pb){ window.__gjHide=null; if(document.getElementById('tp')) rr(); return; } const a=cb.getBoundingClientRect(), t=(pb.querySelector('.pst')||pb).getBoundingClientRect(); const f=cb.cloneNode(true); f.style.cssText='position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;margin:0;z-index:99999;pointer-events:none'; document.body.appendChild(f); const dx=t.left+Math.min(t.width,80)-(a.left+a.width/2), dy=t.top+t.height/2-(a.top+a.height/2); const cp=$('#cardp'); if(cp) cp.innerHTML=''; f.animate([{transform:'none',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-40)+'px) scale(.4) rotate(-8deg)',opacity:1,offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale(.07)',opacity:.9}],{duration:1100,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{ f.remove(); window.__gjHide=null; if(document.getElementById('tp')) rr(); snd('cash'); };}
  function lapThe(cp){ const S=curS, esc=curApi.esc; lastCard=cp.n; clearTimeout(cardTimer); const fr=cp.jail?'vaotu':cp.gj?'ratu':cp.deck==='chest'?'khivan':'coho';
        $('#cardp').innerHTML=`<div class="cdbk" data-a="cardx"><div class="cdimg"><div class="cdf"><div class="cdface front" style="background-image:url(assets/cards/${fr}2.webp?v=8)"><div class="cdt${cp.t.length>62?' long':''}"><b class="cdh" style="color:${cp.deck==='chest'?'#0f9c86':'#7a45d8'}">${cp.deck==='chest'?'KHÍ VẬN':'CƠ HỘI'}</b><span>${esc(fixD(cp.t))}</span><small>${esc(S.seats[cp.seat].name)}</small></div></div><div class="cdface back" style="background-image:url(assets/cards/back.webp?v=2)"></div></div></div></div>`; cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },8000); { const g=window.__gjQ; if(g&&g.n===cp.n){ window.__gjQ=null; setTimeout(()=>flyKey(g.k),2600); } } { const q=window.__cmQ; if(q&&q.n===cp.n){ window.__cmQ=null; setTimeout(()=>{ if(document.querySelector('#cardp .cdbk')) q.l.forEach(x=>cardMoney(x[0],x[1],q.n)); else cfRelease(undefined,q.n); },1500); } } }
  function cfRelease(k,n){ pend.filter(x=>!x.off&&x.card&&(k===undefined||x.k===k)&&(n===undefined||x.card<=n)).forEach(drop1); } /* n: chỉ trả tiền của lá bài đó trở về trước; xu bay muộn của lá trước không được mở tiền của lá sau */
  function cardMoney(k,diff,cn){ let n=0; const iv=setInterval(()=>{ n++; const cb=document.querySelector('#cardp .cdbk'); if(!cb&&n<14) return; clearInterval(iv); setTimeout(()=>{ let pb=document.querySelectorAll('#hud .pb')[k]; if(!pb){ cfRelease(k,cn); return; } const cr=(document.querySelector('#cardp .cdbk')||$('#mid')||document.body).getBoundingClientRect(), pr=pb.getBoundingClientRect(); const amt=Math.abs(diff), cnt=Math.min(10,Math.max(4,Math.round(amt/30)));
      const pop=(r,txt,col)=>{ const f=document.createElement('div'); f.textContent=txt; f.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);font:bold 30px 'Times New Roman',serif;color:${col};text-shadow:0 0 8px #000,0 2px 0 #300;z-index:99999;pointer-events:none`; document.body.appendChild(f); f.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-80%) scale(1.25)',offset:.25},{opacity:0,transform:'translate(-50%,-200%) scale(1)'}],{duration:1600}).onfinish=()=>f.remove(); };
      if(use3d()) CHARS.play(k,diff>0?'cheer':'hit'); if(diff>0){ coinBurst(cr,pr,cnt,()=>{ cfRelease(k,cn); pb=document.querySelectorAll('#hud .pb')[k]||pb; pb.classList.remove('paid'); void pb.offsetWidth; pb.classList.add('paid'); snd('cash'); pop(pr,'+'+amt+'Đ','#6dff9a'); }); }
      else { pop(pr,'-'+amt+'Đ','#ff5555'); cfRelease(k,cn); coinBurst(pr,cr,cnt,()=>{ snd('cash'); const cd=document.querySelector('#cardp .cdbk'); if(cd){ cd.classList.remove('hitc'); void cd.offsetWidth; cd.classList.add('hitc'); } }); } },700); },150); }
  function tvFill(){ const S=curS, ME=curME; if(!S||!curApi) return; const esc=curApi.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME; const held=Date.now()<holdUntil, rolling=Date.now()<rollAt+ROLLW; const arrived=!moving.some(Boolean)&&!S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k]);
    { const tv=$('#tvc'); if(tv){ const sq=S.seats[S.turn]; let gen=true; let act=S.phase==='over'?'Ván đấu đã kết thúc':(!play||!sq?'Ván Cờ Tỷ Phú bắt đầu':(my?(S.jail[ME]>=0?'Bạn đang ở tù':(S.rolled&&S.step!=='buy'?'Lượt của bạn · kết thúc khi xong':'Đến lượt bạn')):'Chờ '+sq.name)); act=act.replace(/tung (\d+)\+(\d+)( đôi)?/,(m,a,b,d)=>'ra số '+(+a+ +b)+(d?' (đôi)':'')).replace(/\(đôi\)/,'(đôi)'); let btn='';
      if(S.auction){ gen=false; const Z=S.auction, mineA=Z.cur===ME; act=mineA?`Đấu giá · Đến lượt bạn trả giá`:`Đấu giá · Chờ ${S.seats[Z.cur].name}`; btn=`<div class="tvdeed">${mini(Z.sq,'Giá cao nhất '+D(Z.bid),Z.bidder>=0?esc(S.seats[Z.bidder].name):'Chưa ai trả giá')}</div>`;
        if(mineA) btn+='<div class="tvb bid">'+[1,10,50,100].map(x=>`<button class="gb ${Z.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${Z.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')+'<button class="gb" data-a="pass">Bỏ qua</button></div>'; }
      else if(S.step==='buy'&&play){ gen=false; const q=SQ[S.buy]; if(!arrived||held||rolling){ act=`${S.seats[S.turn].name} đang di chuyển…`; } else { act=`${S.seats[S.turn].name} đến ${q.n} · Giá ${D(q.pr)}`; const ok=S.cash[S.turn]>=q.pr; btn=`<div class="tvdeed">${mini(S.buy,'Giá '+D(q.pr),my?baseRent(q):'Đang cân nhắc…')}</div>`+(my?(ok?'':`<p class="no">Không đủ tiền, còn thiếu ${D(q.pr-S.cash[ME])}</p>`)+`<div class="tvb"><button class="gb pri" data-a="buy" ${ok?'':'disabled'}>Mua ${D(q.pr)}</button><button class="gb" data-a="decline">Đấu giá</button></div>`:''); } }
      if(play&&!S.auction&&(rolling||!arrived)){ gen=false; act=sq.name+(rolling?' đang tung xúc xắc…':' đang di chuyển…'); btn=''; }
      if(play&&say&&Date.now()<say.until&&MODE==='pt'&&say.lk===S.rn+':'+S.pos[S.turn]&&!S.auction){ gen=false; act=say.t; } $('#bd').classList.toggle('pnl',!!btn); const ta=$('#tvact'); if(ta&&ta.dataset.h!==btn){ ta.dataset.h=btn; ta.innerHTML=btn; } const clean=t=>String(t).replace(/[\u{1F000}-\u{1FFFF}\u2190-\u2BFF\uFE0F\u200D]/gu,'').replace(/\s{2,}/g,' ').trim(); tv.style.setProperty('--pc',play&&sq?HC[tkOf(S,S.turn)]:'#6b4a14'); let actS=clean(act); if(play&&sq&&actS.startsWith(sq.name)) actS=actS.slice(sq.name.length).trim(); tv.innerHTML=gen?`<span class="tva st">${esc(act)}</span>`:(play&&sq?`<span class="tvw">${esc(sq.name)}</span>`:'')+`<span class="tva">${esc(actS)}</span>`; } }
  }
  /* thanh trên gọn: giữ Trang chủ, tên game, mã phòng, Chat, Rời phòng; gom phần còn lại vào menu ☰ */
  window.__tpToggleView=()=>setView(YW?'dia':'sq');
  function setView(v){ if((v==='sq')===YW&&VIEW) return; VIEW=v; try{ localStorage.setItem('tpview',VIEW); }catch(e){} snd('pop'); if(curApi&&curS) render(curS,curME,curApi); else layout(); }
  const VI_DIA='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 5l10 7-10 7L2 12z"/></svg>', VI_SQ='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="1.5"/></svg>';
  function viewSync(){ const b=document.querySelector('#tpview button'); if(!b) return; b.innerHTML=YW?VI_DIA:VI_SQ; const t=YW?'Chuyển sang nhìn nghiêng 3D':'Chuyển sang nhìn thẳng'; b.title=t; b.setAttribute('aria-label',t); }
  function viewBtn(){ if(document.getElementById('tpview')) return; const b=document.createElement('div'); b.id='tpview'; b.innerHTML='<button type="button"></button>';
    b.addEventListener('click',e=>{ if(e.target.closest('button')) setView(YW?'dia':'sq'); }); document.body.appendChild(b); viewSync(); }
  /* thanh trên: Trang chủ | Cờ Tỷ Phú | ⋮ ; mọi chức năng phụ nằm trong menu ⋮ */
  function compactHeader(){ viewBtn(); const hd=document.querySelector('.tb-top'); if(!hd||hd.querySelector('#tb-more')) return; document.body.classList.add('tp-hd');
    const more=document.createElement('button'); more.className='tbtn'; more.id='tb-more'; more.title='Thêm'; more.setAttribute('aria-label','Thêm'); more.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg><i class="mdot"></i>';
    const menu=document.createElement('div'); menu.id='tb-menu'; menu.hidden=true;
    /* menu gọn như Đá Quý (Phi 30/12): Mời bạn bè, Bạn bè, Hỏi đáp bỏ khỏi menu; Cho người khác xem, Tin cổ vũ nằm trong Cài đặt (core/table.js); Hỏi đáp ở cuối trang Luật chơi */
    const IT=[['tb-code','Mã phòng'],['tp-msg','Tin nhắn'],['tb-chatbtn','Trò chuyện trong phòng'],['pbgv','Micro'],['tb-manage','Quản lý phòng'],['tb-sound','Cài đặt'],['tb-fs','Toàn màn hình'],['tb-rules','Luật chơi'],['tb-leave','Rời phòng']];
    const fsOk=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled), xem=()=>document.body.classList.contains('xem');
    /* Hiệu ứng 3 mức như Đá Quý */
    const hu=document.createElement('div'); hu.className='nv-hu'; hu.style.order=6; hu.innerHTML='<p>Hiệu ứng</p><div role="group" aria-label="Hiệu ứng"><button type="button" data-hu="full">Đầy đủ</button><button type="button" data-hu="lite">Nhẹ</button><button type="button" data-hu="off">Tắt</button></div>';
    const huVe=()=>hu.querySelectorAll('[data-hu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hu===Table.API.fx.get())); hu.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('[data-hu]'); if(b){ Table.API.fx.set(b.dataset.hu); huVe(); } }); menu.appendChild(hu);
    const fill=()=>{ huVe(); IT.forEach(([id,t],ix)=>{ const b=document.getElementById(id); if(!b||b.closest('#tb-menu')) return; const row=document.createElement('div'); row.className='mrow'; row.dataset.for=id; row.style.order=ix; const lb=document.createElement('span'); lb.className='mlb'; lb.textContent=t; row.appendChild(b); row.appendChild(lb); menu.appendChild(row); });
      menu.querySelectorAll('.mrow').forEach(r=>{ const b=r.firstElementChild; r.style.display=!b||b.style.display==='none'||(r.dataset.for==='pbgv'&&!b.classList.contains('show'))||(r.dataset.for==='tb-code'&&!b.textContent.trim())||(r.dataset.for==='tb-fs'&&!fsOk())||(r.dataset.for==='tb-leave'&&xem())?'none':''; const l=r.querySelector('.mlb'); if(r.dataset.for==='tb-fs') l.textContent=(document.fullscreenElement||document.webkitFullscreenElement)?'Thu nhỏ màn hình':'Toàn màn hình';  });
      const q=id=>{ const e=document.querySelector(id); return e&&e.textContent.trim()&&e.style.display!=='none'; }; more.classList.toggle('has',!!(q('#tp-msg .bd')||q('#tb-unread'))); };
    menu.addEventListener('click',e=>{ const r=e.target.closest('.mrow'); if(!r) return; if(!e.target.closest('button')){ const b=r.querySelector('button'); if(b) b.click(); } setTimeout(()=>{ menu.hidden=true; },50); /* Cài đặt mở bảng riêng: đóng menu để menu không đè lên bảng */ });
    more.addEventListener('click',e=>{ e.stopPropagation(); fill(); menu.hidden=!menu.hidden; });
    document.addEventListener('click',e=>{ if(!menu.hidden&&!e.target.closest('#tb-menu')) menu.hidden=true; });
    hd.appendChild(more); document.body.appendChild(menu); fill(); setTimeout(fill,1500); setInterval(fill,4000); }
  /* co chữ tên đất cho vừa ô: đo phần chữ (thẻ i) so với hộp .cn trừ padding */
  function fitTx(){ document.querySelectorAll('#cells .c .cp.tx').forEach(cp=>{ const t=cp.querySelector('i'); if(!t) return; const side=cp.closest('.c').classList.contains('s-l')||cp.closest('.c').classList.contains('s-r'); const aw=(side?cp.clientHeight:cp.clientWidth)-10; t.style.fontSize=''; let fs=parseFloat(getComputedStyle(t).fontSize); for(let k=0;k<12;k++){ if(t.scrollWidth<=aw) break; fs-=1; if(fs<11) break; t.style.fontSize=fs+'px'; } }); }
  function fitNames(){ fitTx(); document.querySelectorAll('#cells .c .cn').forEach(cn=>{ const t=cn.querySelector('i'); if(!t) return; const cs=getComputedStyle(cn); const aw=cn.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), ah=cn.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
      let fs=parseFloat(cs.fontSize); t.style.fontSize=''; for(let k=0;k<16;k++){ if(t.scrollWidth<=aw+.5&&t.offsetHeight<=ah+.5) break; fs-=1; if(fs<17) break; t.style.fontSize=fs+'px'; } }); }
  /* Quân cờ (nhân vật trong game) vẫn ở ô .pbt; avatar TÀI KHOẢN là huy hiệu nhỏ riêng ở góc để phân biệt rõ hai thứ.
     Máy chơi hiện avatar cung hoàng đạo, không có huy hiệu Rank. */
  const ACF=seat=>{ try{ const P=window.PBG; if(P&&P.pc&&P.pc.face) return '<span class="pbav">'+P.pc.face(seat,{size:16,rank:false})+'</span>'; }catch(e){} return ''; };
  function render(S,ME,api){
    
    curApi=api; curS=S; curME=ME; window.__GS=S; window.__api=api; try{ pickUI(S,ME,api); }catch(e){}
    if(!root||!document.getElementById('tp')){ document.getElementById('tb-game').innerHTML='<div class="tp" id="tp"></div>'; root=$('#tp'); try{ compactHeader(); }catch(e){} root.addEventListener('click',onClick); addEventListener('orientationchange',()=>setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },300)); root.addEventListener('input',onInput); root.addEventListener('focusin',e=>{ if(e.target.dataset&&e.target.dataset.tr) [0,120,400].forEach(ms=>setTimeout(kbFit,ms)); }); root.addEventListener('focusout',e=>{ if(e.target.dataset&&e.target.dataset.tr){ kbHold=Date.now()+600; setTimeout(()=>{ if(!kbEl()&&curS&&document.getElementById('tp')) rr(); },650); } }); root.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.tr) e.target.blur(); }); if(window.visualViewport) ['resize','scroll'].forEach(t=>visualViewport.addEventListener(t,()=>kbFit())); build(); addEventListener('resize',()=>{ kbFit(); clearTimeout(window.__tpr); window.__tpr=setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },150); }); disp=[]; moving=[]; lastRn=-1; lastCard=0; lastLand=''; }
    if(S.gid!==curGid){ curGid=S.gid; lastRn=-1; lastCard=cardSeen=S.card?S.card.n:0; wayN=S.way?S.way.n:0; tuCu=[]; lgCu=S.lgn||0; if(S.via) window.__jk=S.via.rn+':'+S.via.seat; lastLand=''; disp=[]; moving=[]; prevCash=[]; pend=[]; dlt=[]; say=null; sel=-1; tr=null; um=''; bkAsk=false; sideSig=''; clearTimeout(cardTimer); const cpe=$('#cardp'); if(cpe) cpe.innerHTML=''; document.querySelectorAll('.tkn').forEach(e=>e.remove()); }
    const esc=api.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME, W=Math.max(300,root.clientWidth||innerWidth);
    if((S.rn||0)!==lastRn&&lastRn>=0&&S.dice[0]) rollAt=Date.now(); /* vừa tung: từ đây tới lúc quân tới nơi, mọi thứ bên dưới vẽ theo chỗ quân đang đứng */
    nhatKy(S); layout();
    /* bán nhà / mất đất: giữ lại bóng ma công trình cũ để thu nhỏ rồi biến mất */
    const ghosts=[]; { const po=window.__pOw; if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if((S.hs[i]||0)<(po.hs[i]||0)||(S.ow[i]<0&&po.ow[i]>=0)){ const old=$('#own').querySelector(`.ho[data-i="${i}"]`); if(old){ const g=old.cloneNode(true); g.classList.remove('build'); g.classList.add('sell'); g.removeAttribute('data-i'); ghosts.push(g); } } } } }
    $('#cells').innerHTML=cellsHTML(S); $('#own').innerHTML=ownHTML(S);
    ghosts.forEach(g=>{ $('#own').appendChild(g); setTimeout(()=>g.remove(),700); });
    fitNames();
    // dice
    if((S.rn||0)!==lastRn){ pend.forEach(x=>{ x.off=1; }); pend=[]; /* có người tung tiếp khi quân trước chưa tới nơi: chốt ngay số tiền của lượt trước */ const d=S.dice; { const lc=document.querySelector('#cardp .inl'); if(lc){ clearTimeout(cardTimer); $('#cardp').innerHTML=''; } } { const de=$('#dice'); const fresh=lastRn>=0&&d[0]; de.classList.toggle('still',!fresh); const tot=d[0]?d[0]+d[1]:0; de.innerHTML=d[0]?topDie(d[0],0)+topDie(d[1],1)+`<div class="dtot${d[0]===d[1]?' dbl':''}"><b>${tot}</b>${d[0]===d[1]?'<small>Đôi</small>':''}</div>`:''; if(fresh){ void de.offsetWidth; [560,900,1120].forEach(ms=>setTimeout(()=>snd('step'),ms)); } } if(lastRn>=0&&d[0]){ snd('dice'); window.__ra=rollAt; tvFill(); setTimeout(()=>{ if(!curS||!document.getElementById('tp')) return; if(moving.some(Boolean)) tvFill(); else rr(); },ROLLW+30); } lastRn=S.rn||0; /* ván mới chưa có S.rn: để undefined thì lần tung đầu ván không có xúc xắc lăn */ }
    
    
    { const po=window.__pOw; if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.ow[i]>=0&&po.ow[i]<0){ const seat=S.ow[i], dd=(po.cash[seat]||0)-S.cash[seat]; const de=document.querySelector('#tvact .tvdeed'); const tvr=(de||$('#tvc')||document.body).getBoundingClientRect(); const html=landMini(S,i,esc);
        setTimeout(()=>flyDeed(html,tvr,seat,dd),30); if(use3d()) CHARS.play(seat,'cheer'); showBanner(S.seats[seat].name+' đã mua '+SQ[i].n,'gold sm',1300); holdUntil=Math.max(holdUntil,Date.now()+2500); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2550); } } if(po.turn!==S.turn||S.ow.some((o,i)=>o>=0&&po.ow[i]<0)){ const cp2=$('#cardp'); if(cp2) cp2.innerHTML=''; clearTimeout(cardTimer); } }
      if(po&&po.gid===S.gid){ const cardEv=S.card&&S.card.n!==po.cardn, ev=(S.pay||[]).filter(e=>e.n>po.payn), df=S.seats.map((x,k)=>S.bk[k]?0:S.cash[k]-(po.cash[k]||0)), jump=S.seats.map((x,k)=>S.bk[k]||disp[k]===undefined?0:1);
        ev.forEach(e=>{ if(e.f>=0) df[e.f]+=e.a; if(e.t>=0) df[e.t]-=e.a; const w=e.k==='xp'?e.t:e.f; if(!jump[w]||S.bk[w]||S.phase!=='play') return;
          if(e.k==='xp'){ const h=hold1(S,w,e.a); h.go=1; whenArrived(w,()=>{ if(h.go){ h.go=0; drop1(h); } },900); return; }
          const h1=hold1(S,e.f,-e.a), h2=e.t>=0&&!S.bk[e.t]?hold1(S,e.t,e.a):null; whenArrived(e.f,()=>{ if(h1.off) return; flyMoney(e.f,e.q,e.t,e.a,h1,h2); if(use3d()){ CHARS.play(e.f,'hit'); if(e.t>=0) setTimeout(()=>CHARS.play(e.t,'jump'),900); } },350); });
        if(cardEv){ if(S.card.gj){ const nn2=S.card.n, sk=S.card.seat; window.__gjQ={n:nn2,k:sk}; window.__gjHide={k:sk,until:Date.now()+28000}; setTimeout(()=>{ if(window.__gjQ&&window.__gjQ.n===nn2){ window.__gjQ=null; window.__gjHide=null; if(document.getElementById('tp')) rr(); } },28000); }
          const L=[]; df.forEach((d,k)=>{ if(d&&!S.bk[k]){ L.push([k,d]); hold1(S,k,d,30000).card=S.card.n; } }); if(L.length){ const nn=S.card.n; window.__cmQ={n:nn,l:L}; setTimeout(()=>{ if(window.__cmQ&&window.__cmQ.n===nn){ window.__cmQ=null; cfRelease(undefined,nn); } },28000); } } }
      if(po&&po.gid===S.gid){ for(let i=0;i<40;i++){ if(S.hs[i]>(po.hs[i]||0)&&S.ow[i]>=0){ (window.__bfx=window.__bfx||{})[i]=Date.now(); snd('cash'); if(use3d()) CHARS.play(S.ow[i],'cheer'); } } }
      if(po&&po.gid===S.gid&&S.auction&&!po.auc){ showBanner('Đấu giá '+SQ[S.auction.sq].n,'purple sm',1300); holdUntil=Math.max(holdUntil,Date.now()+2200); setTimeout(()=>{ if(curS&&document.getElementById('tp')) rr(); },2250); }
      if(po&&po.gid===S.gid&&S.jail){ S.seats.forEach((pl,k)=>{ if(S.jail[k]>=0&&po.jail&&po.jail[k]<0&&!S.bk[k]) whenArrived(k,()=>jailFx(k),250); }); }
      window.__pOw={payn:S.payN||0,cardn:S.card?S.card.n:0,jail:S.jail.slice(),auc:!!S.auction,gid:S.gid,ow:S.ow.slice(),cash:S.cash.slice(),turn:S.turn,hs:S.hs.slice()}; }
    curME=ME; tvFill();
    /* trao đổi: báo to kết quả cho mọi người, có tiếng khi có đề nghị gửi tới mình */
    { const K=S.trKq; if(kqSeen!==null&&K&&K.n!==kqSeen&&S.seats[K.from]&&S.seats[K.to]){ const e=api.esc, a=S.seats[K.from].name, b=S.seats[K.to].name, minh=ME===K.from||ME===K.to;
        /* người trong cuộc: thông báo to trên đầu màn hình (điện thoại dọc không có dải chữ giữa bàn); người ngoài: dải chữ giữa bàn */
        const bao=(txt,cls,ms)=>{ if(minh) api.toast(txt,true); else showBanner(txt.replace(/<[^>]*>/g,''),cls,ms); };
        if(K.kq==='ok'){ bao('🤝 Trao đổi xong! <b>'+e(b)+'</b> đồng ý với <b>'+e(a)+'</b>','gold sm',2200); snd('cash'); if(use3d()){ try{ CHARS.play(K.from,'cheer'); CHARS.play(K.to,'cheer'); }catch(x){} } }
        else if(K.kq==='no') bao(K.from===ME?'<b>'+e(b)+'</b>'+(S.seats[K.to].bot?' chưa đồng ý. Thử đưa thêm tiền hoặc đổi đất khác nhé.':' chưa đồng ý đề nghị của bạn.'):'<b>'+e(b)+'</b> từ chối trao đổi','red sm',2000);
        else if(K.kq==='huy') bao('<b>'+e(a)+'</b> rút lại đề nghị trao đổi','purple sm',1600);
        else bao('Giao dịch không còn hợp lệ (đất hoặc tiền đã đổi)','red sm',1800); }
      kqSeen=K?K.n:0; const tk=S.trade?JSON.stringify(S.trade):''; if(tk&&S.trade.to===ME&&tk!==window.__trSeen) snd('pop'); window.__trSeen=tk; }
    const lk=S.rn+':'+S.pos[S.turn]; if(play&&S.rolled!==undefined&&(Date.now()>=holdUntil||(say&&say.lk===lk&&Date.now()<say.until))&&lk!==lastLand&&!dangDi(S)){ lastLand=lk; const q=SQ[S.pos[S.turn]]; if(q&&(q.k==='p'||q.k==='r'||q.k==='u')&&S.ow[S.pos[S.turn]]>=0&&!(S.card&&S.card.n!==lastCard)){ clearTimeout(cardTimer); $('#cardp').innerHTML=landCard(S,S.pos[S.turn],esc); cardTimer=setTimeout(()=>{ const e=$('#cardp'); if(e) e.innerHTML=''; },7000); } }
    // hud
    const SLOT={pc:['l0','l1','l2','l3','l4','l5'],ls:['bl','tl','tr','tl2','tr2','bl2'],pt:['bl','t0','t1','t2','t3','t4']}[MODE], base=ME>=0?ME:0, ns=S.seats.length;
    const CASH=shownCash(S); $('#hud').innerHTML=S.seats.map((p,i)=>{ const d=prevCash[i]===undefined?0:CASH[i]-prevCash[i]; prevCash[i]=CASH[i]; if(d) dlt[i]={d,at:Date.now()}; const dl=dlt[i]&&Date.now()-dlt[i].at<DLMS?dlt[i]:null; let nh=0,nk=0,nl=0; for(let k=0;k<40;k++){ if(S.ow[k]!==i) continue; nl++; if(S.hs[k]===5) nk++; else nh+=S.hs[k]; } const tk=tkOf(S,i);
      const rk=rankOf(i);
      return `<div data-a="pl" data-k="${i}" role="button" aria-label="Xem tài sản của ${esc(p.name)}" class="pb sl-${SLOT[(i-base+ns)%ns]}${S.turn===i&&play?' turn':''}${S.bk[i]?' bk':''}${i===ME?' me':''}" style="order:${(i-base+ns)%ns};--hc:${HC[tk]};--bg:${TC8[tk]?TC8[tk].bg:'#fff'};--hb1:${TC8[tk]?TC8[tk].bg1:'#4a1620'};--hb2:${TC8[tk]?TC8[tk].bg2:'#2e0d14'}"><span class="pbt"><img src="${faceImg(tk)}" alt="" draggable="false"></span>${ACF(S.seats[i])}${tuV(S,i)>=0&&!S.bk[i]?'<i class="tu">Tù</i>':''}${gjkHTML(S,i)}<span class="pbh"><b class="nm" title="${esc(p.name)}">${esc(p.name)}</b>${rk?rkImg(rk):''}</span><span class="pbm">${S.bk[i]?'<em>—</em>':'<u>'+CASH[i]+'</u>'}${dl?`<span class="dl ${dl.d>0?'up':'dn'}" style="animation-delay:-${Date.now()-dl.at}ms">${dl.d>0?'+':''}${dl.d}</span>`:''}</span><span class="pst${String(nl).length+String(nh).length+String(nk).length>4?' w':''}">${S.bk[i]?'<i class="st">Phá sản</i>':cnt3(tk,nl,nh,nk)}</span></div>`; }).join('');
    { const nt=document.getElementById('ntc'); if(nt) nt.innerHTML='<span>🔔</span><b>'+esc(nhatKy(S)[0]||'Chào mừng đến Cờ Tỷ Phú')+'</b>'; }
    syncTokens(S);

    // thanh nút
    let bar='';
    const cho=dangDi(S); /* đang tung, đang đi: nút chưa được cho biết lượt này kết thúc thế nào */
    if(play&&my&&cho) bar='<div class="bm"><button class="gb pri big" data-a="roll" disabled><i class="dic"></i>Tung xúc xắc</button></div>';
    else if(play&&my&&!S.trade&&!S.auction&&S.step==='roll'){ const j=S.jail[ME]>=0; bar=`<div class="bm"><button class="gb pri big" data-a="roll"><i class="dic"></i>${j?'Tung thoát tù':S.rolled?'Tung tiếp':'Tung xúc xắc'}</button>${j?`<button class="gb" data-a="jailpay" ${S.cash[ME]>=50?'':'disabled'}>Nộp 50</button>${S.gj[ME].length?'<button class="gb" data-a="jailcard">Thẻ ra tù</button>':''}`:''}</div>`; }
    else if(play&&my&&!S.trade&&!S.auction&&S.step==='end') bar=`<div class="bm"><button class="gb pri big" data-a="end">Kết thúc lượt</button></div>`;
    else if(play&&!(my&&S.step==='buy'&&!S.auction&&!S.trade)) bar=`<div class="bm wait"><span>Đang chờ</span> <b>${esc(S.seats[S.trade?S.trade.to:S.auction?S.auction.cur:S.turn].name)}</b></div>`;
    if(play){ const alive=ME>=0&&!S.bk[ME], IC={trade:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',assets:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2"/>',free:'<path d="M3 11l9-7 9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6"/>',logb:'<path d="M7 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 13h6"/>'};
      const nb=(a,t,ok)=>`<button class="gb sm${um&&(um===a||(a==='logb'&&um==='log')||(a==='assets'&&um==='pl'&&plK===ME))?' on':''}" data-a="${a}" ${ok?'':'disabled'}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[a]}</svg><span>${t}</span></button>`;
      /* nút Trao đổi: to, nổi, nhấp nháy khi dùng được. Lúc chưa dùng được vẫn chạm được để báo lý do */
      const trOk=alive&&!cho&&mgmtOK(S,ME)&&S.step!=='debt', trBtn=`<button class="gb sm trbtn${trOk?' hot':' off'}${um==='trade'?' on':''}" data-a="trade" aria-disabled="${trOk?'false':'true'}" title="${trOk?'Trao đổi đất và tiền với người chơi khác':esc(trVi(S,ME,cho))}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${IC.trade}</svg><span>Trao đổi</span></button>`;
      bar+='<div class="bs">'+nb('assets','Tài sản',alive)+nb('free','Đất đai',true)+trBtn+nb('logb','Nhật ký',true)+'</div>'; }
    $('#bar').innerHTML=bar;
    if(um==='trade'&&(!play||S.turn!==ME)){ um=''; tr=null; } /* hết lượt khi đang soạn: đóng hẳn, không tự bật lại ở lượt sau */
    const hold=!['free','pl','log'].includes(um)&&!(um==='trade'&&tr&&mgmtOK(S,ME)&&S.step!=='debt')&&play&&(S.seats.some((p,k)=>!S.bk[k]&&disp[k]!==undefined&&disp[k]!==S.pos[k])||cho&&S.step==='debt'&&my);
    const sh=hold?'':sheet(S,ME,esc), ov=$('#ov');  const key=sh?sh.slice(0,60)+S.step+(S.auction?S.auction.bid:''):''; if(sh&&key!==lastKey2) sheetAt=Date.now(); lastKey2=key; ov.classList.toggle('on',!!sh); ov.classList.toggle('side',sh.indexOf('class="sh pls"')>=0);
    const trOn=sh.indexOf('data-tr=')>=0, hk=trOn?trBare(sh):sh;
    if((ov._h!==hk||trOn&&ov._tr!==tr)&&!(trOn&&ov._tr===tr&&trPatch(ov,sh))){ const st=ov.firstElementChild?ov.firstElementChild.scrollTop:0, pl0=ov.querySelector('.pll'), sl=pl0&&!!pl0.querySelector('.bk')===(plSel>=0)?pl0.scrollTop:0; ov.innerHTML=sh; { const q=ov.querySelector('.pll'); if(q) q.scrollTop=sl; } ov.dataset.k=key; if(ov.firstElementChild&&ov.dataset.same==='1') ov.firstElementChild.style.animation='none'; if(ov.firstElementChild) ov.firstElementChild.scrollTop=st; ov.dataset.same=sh?'1':'0'; ov._tc=trOn?trKids(ov.firstElementChild):null; }
    ov._h=hk; ov._tr=trOn?tr:null; if(trOn) ov.querySelectorAll('[data-tr]').forEach(e=>{ const v=tr[e.dataset.tr]||0; if(e!==document.activeElement&&(+e.value||0)!==v) e.value=v||''; }); }
  function onInput(e){ const el=e.target.closest('[data-tr]'); if(el&&tr){ tr[el.dataset.tr]=Math.max(0,Math.floor(+el.value||0)); const o=document.querySelector('#ov .trsum'); if(o&&curS){ const t=document.createElement('template'); t.innerHTML=trTom(curS,curME,curApi?curApi.esc:(x=>x)); const n=t.content.firstElementChild; if(n) o.innerHTML=n.innerHTML; } } }
  function rr(){ render(curS,curME,curApi); }
  let lastAct2=0;
  function onClick(e){ const el=e.target.closest('[data-a]'); if(!el&&e.target.classList.contains('ov')){ sel=-1; um=''; tr=null; rr(); return; } if(!el||!curApi) return; const S=curS, a=el.dataset.a, api=curApi, sq=+el.dataset.sq, ME=curME;
    const DEC=['buy','decline','bid','pass','accept','reject','settle','bankrupt','offer','sellb','mort','unmort','build'];
    if(DEC.includes(a)&&Date.now()-sheetAt<900){ return; }
    if(['roll','end','jailpay','jailcard'].includes(a)){ if(Date.now()-lastActAt<900) return; lastActAt=Date.now(); }
    if(['buy','decline','settle','pass','accept','reject','cancel','bankrupt','offer','bid','build','sellb','mort','unmort'].includes(a)){ if(Date.now()-lastAct2<450) return; lastAct2=Date.now(); }
    if(a==='sel'){ sel=sq; um=''; snd('pop'); rr(); return; }
    if(a==='cardx'){ $('#cardp').innerHTML=''; boThe=true; return; }
    if(a==='close'){ sel=-1; um=''; tr=null; rr(); return; }
    if(a==='assets'){ um='pl'; plK=ME; plSel=-1; sel=-1; rr(); return; }
    if(a==='pld'){ plSel=sq; snd('pop'); rr(); return; }
    if(a==='plb'){ plSel=-1; snd('pop'); rr(); return; }
    if(a==='pl'){ plK=+el.dataset.k; um='pl'; plSel=-1; sel=-1; tr=null; snd('pop'); rr(); return; }
    if(a==='ffl'){ flt=el.dataset.k; snd('pop'); rr(); return; }
    if(a==='free'){ um='free'; sel=-1; snd('pop'); rr(); return; }
    if(a==='logb'){ um='log'; sel=-1; rr(); return; }
    if(a==='trade'){ if(el.classList.contains('off')){ const v=trVi(S,ME,dangDi(S)); if(v) api.toast(v); return; } um='trade'; tr={to:-1,gp:[],wp:[],gc:0,wc:0}; sel=-1; snd('pop'); giuGio(S,ME,api,true); rr(); return; }
    if(a==='bkask'){ bkAsk=true; rr(); return; }
    if(a==='tto'){ tr={to:+el.dataset.to,gp:[],wp:[],gc:0,wc:0}; snd('pop'); giuGio(S,ME,api); rr(); return; }
    if(a==='trp'){ const k=el.dataset.k, ix=tr[k].indexOf(sq); if(ix>=0) tr[k].splice(ix,1); else tr[k].push(sq); snd('pop'); rr(); return; }
    if(a==='offer'){ if(!tr||tr.to<0) return; const T={t:'offer',to:tr.to,gp:tr.gp,wp:tr.wp,gc:tr.gc||0,wc:tr.wc||0}; if(!TP.tradeOk(S,{from:ME,to:T.to,gc:T.gc,wc:T.wc,gp:T.gp,wp:T.wp,gj:0,wj:0})){ api.toast('Đề nghị chưa hợp lệ (kiểm tra tiền và đất)'); return; } tr=null; um=''; api.act(T); return; }
    if(a==='rematch'){ api.rematch(); return; }
    if(a==='bid'){ api.act({t:'bid',amt:S.auction.bid+(+el.dataset.inc)}); snd('cash'); return; }
    if(['roll','jailpay','jailcard','buy','decline','end','settle','pass','accept','reject','cancel','bankrupt'].includes(a)){ if(a==='buy'||a==='settle') snd('cash'); sel=-1; api.act({t:a}); return; }
    if(['build','sellb','mort','unmort'].includes(a)){ snd('cash'); api.act({t:a,sq}); return; } }
  return {render,tickView(){}};
})();
