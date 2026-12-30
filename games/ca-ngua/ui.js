/* ===================== GIAO DIỆN CỜ CÁ NGỰA ===================== */
/* Bàn dựng một lần, ngựa là phần tử cố định và chỉ đổi vị trí bằng transform (mượt trên điện thoại).
   Xúc xắc tung là khối 3D xoay thật rồi dừng đúng mặt. */
const CNUI=(()=>{
  let root=null, main=null, board=null, cellsEl=null, hsEl=null, pvEl=null, plsEl=null, ctlEl=null, dice=null, fx=null;
  let kickHide=null, lastSeq=-1, lastOver=false, autoT=null, rollEnd=0, rollId=0, first=true, disp=null, walk=null, walkT=null;
  let cellKey='', hsKey='', plsHTML='', ctlHTML='', pvKey='', pickH=-1, hoverH=-1, warned=false;
  const PATH=CN_BOARD.path, HOME=CN_BOARD.home;                    // tọa độ ở board.js, luật ở game.js
  const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const die=(v,cls)=>`<div class="cn-d ${cls||''} v${v}">${[0,1,2,3,4,5,6,7,8].map(k=>`<i class="${v&&PIPS[v].includes(k)?'p':''}"></i>`).join('')}</div>`;
  const two=(a,b,cls)=>`<div class="cn-two">${die(a,cls)}${die(b,cls)}</div>`;
  /* ngựa: màu chuyển sắc dùng chung một lần cho mỗi màu (cnDefs), mọi con cùng một hình */
  const mix=(c,t,k)=>{ const n=parseInt(c.slice(1),16), m=t?255:0; return '#'+[16,8,0].map(b=>Math.round(((n>>b)&255)*(1-k)+m*k).toString(16).padStart(2,'0')).join(''); };
  const defs=()=>`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${CN_COL.map((c,i)=>`<linearGradient id="cnb${i}" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="${mix(c,1,.42)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,0,.38)}"/></linearGradient><linearGradient id="cnp${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(c,0,.12)}"/><stop offset=".3" stop-color="${mix(c,1,.45)}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,0,.5)}"/></linearGradient>`).join('')}</defs></svg>`;
  const HORSE=(q,cls)=>{ const c=CN_COL[q], d=mix(c,0,.62); return `<svg class="${cls||''}" viewBox="0 0 60 76" aria-hidden="true">
    <ellipse cx="31" cy="69" rx="25" ry="6" fill="rgba(40,22,6,.3)"/>
    <path d="M16 61c-1-9 9.500-13.500 10.500-23.500-4 1.200-6.500 4.800-10.500 6-4.600 1.400-8.800-1.400-9.600-5.300-.6-2.900 1.200-5 2.900-7.400L17.500 19c.2-4.800 2-8.800 5-11.700l.8-5.800 6.200 5.200C43 7.700 51 18 51 34.500 51 45 45.500 50.500 45.500 61M9 62v4c0 3.600 9.400 6 21 6s21-2.400 21-6v-4c-6-4-36-4-42 0z" fill="none" stroke="#fff" stroke-width="6.500" stroke-linejoin="round"/>
    <path d="M9 62v4c0 3.600 9.400 6 21 6s21-2.400 21-6v-4z" fill="url(#cnp${q})" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="30" cy="62" rx="21" ry="5.400" fill="${mix(c,1,.3)}" stroke="${d}" stroke-width="1.400"/>
    <path d="M16 61c-1-9 9.500-13.500 10.500-23.500-4 1.200-6.500 4.800-10.500 6-4.600 1.400-8.800-1.400-9.600-5.300-.6-2.900 1.200-5 2.900-7.400L17.500 19c.2-4.800 2-8.800 5-11.700l.8-5.800 6.200 5.200C43 7.700 51 18 51 34.500 51 45 45.500 50.500 45.500 61c-4 2.900-25.500 2.900-29.500 0z" fill="url(#cnb${q})" stroke="${d}" stroke-width="1.800" stroke-linejoin="round"/>
    <path d="M29.500 6.700C43 7.700 51 18 51 34.500 51 45 45.500 50.500 45.500 61c-1.700 1.200-5 1.900-8.500 2.200C37 52 43 46 42.300 34 41.700 22.500 36.500 13 29.500 6.700z" fill="${mix(c,0,.42)}"/>
    <path d="M37 14.500l6-1.500M40.700 22l6.800-1M42.300 30.500l7.800-.3M42 39.500l8.200 1.300M39.800 48l7.200 2.400" stroke="${mix(c,1,.35)}" stroke-width="1.300" stroke-linecap="round" fill="none" opacity=".8"/>
    <path d="M19.800 20.500c.4-3.600 1.700-6.800 3.900-9.300M11.500 31.500l6-8.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none" opacity=".62"/>
    <circle cx="23" cy="22.500" r="2.900" fill="#fff"/><circle cx="22.400" cy="22.800" r="1.700" fill="#1b130c"/>
    <path d="M10.400 36.700l1.800-1.300M12 41.800c2.300.2 4.200-.9 5.600-2.500" stroke="${d}" stroke-width="1.500" stroke-linecap="round" fill="none"/></svg>`; };
  /* ký hiệu riêng: ô xuất quân = móng ngựa trên nền màu; cửa chuồng = mái chuồng trên nền trắng */
  const IC_START='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500C4.600 6 3.800 8.900 3.800 12c0 4.900 3.400 8.700 8.200 8.700s8.200-3.800 8.200-8.700c0-3.100-.8-6-3.200-8.500l-3.200 1.700c1.700 1.900 2.500 4.200 2.500 6.800 0 2.900-1.700 5-4.300 5s-4.300-2.100-4.300-5c0-2.600.8-4.900 2.500-6.800z" fill="#fff"/></svg>';
  const IC_GATE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2.500 11h2.800v9.500h4.500V14h4.400v6.500h4.500V11h2.800z" fill="currentColor"/></svg>';
  const IC_ARROW=a=>`<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${a}deg)"><path d="M8 5l8 7-8 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const pct=v=>((v+.5)/15*100).toFixed(3)+'%';
  function xy(S,seat,h,pp){ const q=S.quad[seat], p=pp===undefined?S.horses[seat][h]:pp;
    if (p<0) return CN_BOARD.stable(q,h);
    if (p<=CN_GATE) return PATH[CN.abs(q,p)]; return HOME[q](CN.step(p)); }
  /* đặt ngựa bằng transform theo đơn vị ô (--u, tính bằng px) để trình duyệt chỉ vẽ lại, không phải dàn trang */
  function place(e,x,y){ e.style.transform=`translate(calc(var(--u) * ${(x+.5).toFixed(3)}),calc(var(--u) * ${(y+.5).toFixed(3)})) translate(-50%,-56%)`; e.style.zIndex=10+Math.round(y*2); }
  /* tiếng ngựa thật (assets/sfx/ngua-*.mp3), ai đi cũng nghe như nhau; file chưa tải xong thì dùng tiếng cũ */
  const keu=(n,vol,cu)=>{ try{ if(SFX.sig&&SFX.sig('ngua-'+n,{vol})) return true; }catch(_){} try{ cu&&cu(); }catch(_){} return false; };
  function rattle(ms){ try{ const sgd=SFX.sig&&SFX.sig('dice-cup',{vol:.7}); const hit=(v,f)=>{ if(sgd) return; if(SFX.noise) SFX.noise(.045,{vol:v,freq:f,sweep:Math.max(300,f-900),q:2.2}); else SFX.clack(2); }; let t=0, g=55;
      while(t<ms-260){ const tt=t; setTimeout(()=>hit(.22+Math.random()*.2,2200+Math.random()*2200),tt); t+=g+Math.random()*45; g*=1.07; }
      [0,110,190].forEach((d,k)=>setTimeout(()=>hit(.5-k*.14,1500-k*250),ms-240+d)); }catch(e){} }
  /* ---- xúc xắc 3D: 6 mặt, xoay nhiều vòng rồi dừng đúng mặt ---- */
  const FACE_ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
  const cube=k=>`<div class="cn-tw cn-tw${k}"><div class="cn-sh"></div><div class="cn-cb">${[1,2,3,4,5,6].map(v=>`<div class="cn-f f${v}">${die(v)}</div>`).join('')}</div></div>`;
  function startRoll(S,api){
    const id=++rollId, remain=Math.max(600,Math.min(CN_ROLL_MS,S.rollUntil-api.now())), fly=Math.max(450,remain-420); rollEnd=Date.now()+remain;
    const rb=board.getBoundingClientRect(), rr=root.getBoundingClientRect(), d=S.last.d, sz=Math.round(Math.max(38,Math.min(64,rb.width*.085)));
    dice.style.left=(rb.left-rr.left+rb.width/2)+'px'; dice.style.top=(rb.top-rr.top+rb.height/2)+'px'; dice.style.setProperty('--sz',sz+'px');
    dice.getAnimations&&dice.getAnimations({subtree:true}).forEach(a=>a.cancel());
    dice.className='cn-roll on'; dice.innerHTML='<div class="cn-two3">'+cube(0)+cube(1)+'</div>'; rattle(fly);
    [0,1].forEach(k=>{ const w=dice.querySelector('.cn-tw'+k), c=w.querySelector('.cn-cb'), sh=w.querySelector('.cn-sh'), [rx,ry]=FACE_ROT[d[k]], sgn=k?-1:1;
      const sx=rx+sgn*(720+Math.floor(Math.random()*2)*360), sy=ry-sgn*(1080+Math.floor(Math.random()*2)*360), tz=(k?-1:1)*(6+Math.random()*10);
      try{
        c.animate([{transform:`rotateX(${sx}deg) rotateY(${sy}deg)`},{transform:`rotateX(${rx}deg) rotateY(${ry}deg)`}],{duration:fly,easing:'cubic-bezier(.18,.72,.26,1)',fill:'forwards'});
        const ox=sgn*sz*2.6, oy=-sz*2.2;
        w.animate([{transform:`translate(${ox}px,${oy}px) rotate(${-sgn*40}deg)`,opacity:0},{opacity:1,offset:.1},
          {transform:`translate(${-sgn*sz*.18}px,${sz*.08}px) rotate(${tz*.6}deg)`,offset:.48,easing:'ease-out'},
          {transform:`translate(${sgn*sz*.08}px,${-sz*.28}px) rotate(${tz*.9}deg)`,offset:.66,easing:'ease-in'},
          {transform:`translate(0,0) rotate(${tz}deg)`,offset:.82,easing:'ease-out'},
          {transform:`translate(0,${-sz*.06}px) rotate(${tz}deg)`,offset:.9,easing:'ease-in'},
          {transform:`translate(0,0) rotate(${tz}deg)`,opacity:1}],{duration:fly,fill:'forwards'});
        sh.animate([{opacity:0,transform:'scale(.4)'},{opacity:.55,transform:'scale(1)',offset:.48},{opacity:.35,transform:'scale(.8)',offset:.66},{opacity:.55,transform:'scale(1)'}],{duration:fly,fill:'forwards'});
      }catch(e){ c.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`; } });
    setTimeout(()=>{ if(id!==rollId) return; dice.classList.add('land'); try{ SFX.pop(); }catch(e){} },fly);
    setTimeout(()=>{ if(id!==rollId) return; rollEnd=0; dice.classList.add('out'); const T=window.__S; if(T) render(T,Table.API.me(),Table.API); },remain);
    setTimeout(()=>{ if(id!==rollId) return; dice.className='cn-roll'; dice.innerHTML=''; },remain+360);
  }
  /* Ngựa đi từng bước: mỗi bước trượt sang ô kế tiếp và nảy nhẹ, có tiếng gõ; đi xong mới nổ hiệu ứng đá */
  function hEl(s,h){ return hsEl&&hsEl.querySelector('.cn-h[data-k="'+s+'-'+h+'"]'); }
  function hop(e){ const g=e.firstElementChild; if(!g) return; try{ g.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-38%) scale(1.12)',offset:.45,easing:'ease-in'},{transform:'translateY(0) scale(1,.94)',offset:.85},{transform:'translateY(0) scale(1)'}],{duration:CN_STEP_MS,easing:'ease-out'}); }catch(_){} }
  function startWalk(S){ const L=S.last, path=[]; if(L.from<0) path.push(L.to); else for(let p=L.from+1;p<=L.to;p++) path.push(p);
    clearInterval(walkT); walk={s:L.seat,h:L.h,kick:L.kick,seq:L.seq}; let i=0;
    const step=()=>{ const T=window.__S; if(!walk||!T||!T.last||T.last.seq!==walk.seq){ clearInterval(walkT); walk=null; return; }
      if(i>=path.length){ clearInterval(walkT); const w=walk; walk=null; if(w.kick){ disp[w.kick.s][w.kick.h]=-1; kickHide={s:w.kick.s,h:w.kick.h,until:Date.now()+CN_KICK_MS-130}; }
        render(T,Table.API.me(),Table.API); if(w.kick) kickFx(T,Table.API.me(),Table.API); if(CN.step(T.last.to)>0&&!T.over) keu('chuong',.7,()=>SFX.ding&&SFX.ding()); return; }
      const p=path[i++]; disp[walk.s][walk.h]=p; const e=hEl(walk.s,walk.h), c=xy(T,walk.s,walk.h,p);
      if(e){ e.classList.remove('yard'); place(e,c[0],c[1]); e.style.zIndex=90; e.classList.add('walk'); hop(e); }
      if(L.from<0) keu('hi',.6,()=>SFX.pop()); else keu('buoc',i%2?.5:.38,()=>SFX.tone?SFX.tone(520+((i*37)%120),.05,{type:'triangle',vol:.16}):SFX.pop()); };
    step(); walkT=setInterval(step,CN_STEP_MS); }
  function build(){
    document.getElementById('tb-game').innerHTML='<div class="ov-stage cn" id="cn">'+defs()+'<div id="cn-main"><div class="cn-pls"></div><div class="cn-wood"><div class="cn-board nt"><div class="cn-cells"></div><div class="cn-mid"></div><div class="cn-pvs"></div><div class="cn-hs"></div></div></div><div class="ov-ctrl cn-ctl"></div></div><div id="cn-dice" class="cn-roll"></div><div id="cn-fx"></div><div id="cn-hurt"></div></div>';
    root=document.getElementById('cn'); fx=document.getElementById('cn-fx'); main=document.getElementById('cn-main'); dice=document.getElementById('cn-dice');
    board=main.querySelector('.cn-board'); cellsEl=main.querySelector('.cn-cells'); hsEl=main.querySelector('.cn-hs'); plsEl=main.querySelector('.cn-pls'); ctlEl=main.querySelector('.cn-ctl');
    cellKey=hsKey=plsHTML=ctlHTML=pvKey=''; pvEl=main.querySelector('.cn-pvs'); root.addEventListener('click',onClick);
    /* chuột: rê vào ngựa là thấy trước đường đi */
    root.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const h=e.target.closest('.cn-h.can'), n=h?+h.dataset.h:-1; if(n>=0&&n!==hoverH){ hoverH=n; preview(window.__S,Table.API.me()); } });
    try{ new ResizeObserver(()=>unit()).observe(board); }catch(e){}
    /* thanh trên hoặc hàng người chơi đổi chiều cao (chữ vừa tải xong) thì tính lại ngay, không đợi tới lượt sau */
    try{ let hT=''; const ro=new ResizeObserver(()=>{ const h=[plsEl.offsetHeight,(document.querySelector('.tb-top')||{}).offsetHeight].join(); if(h!==hT){ hT=h; requestAnimationFrame(fit); } }); ro.observe(plsEl); const t=document.querySelector('.tb-top'); if(t) ro.observe(t); }catch(e){}
  }
  function unit(){ if(board&&board.clientWidth) board.style.setProperty('--u',(board.clientWidth/15).toFixed(3)+'px'); }
  /* avatar dùng chung: ảnh tài khoản (người) hoặc cung hoàng đạo (máy); không nạp được thì giữ chấm màu như cũ */
  const PCF=(p,col)=>{ try{ const P=window.PBG; if(P&&P.pc&&P.pc.face) return P.pc.face(p,{size:22,color:col}); }catch(e){} return '<i></i>'; };
  /* ---- xem trước: chấm trên từng ô sẽ đi qua, vòng sáng ở ô đích (đỏ nếu đá được ngựa) ---- */
  const pickNow=(S,ME)=>S&&!S.over&&S.turn===ME&&S.phase==='move'&&!walk&&Date.now()>=rollEnd?(S.moves.length===1?S.moves[0][0]:pickH>=0?pickH:hoverH):-1;
  function moveName(S,ME,m){ const p=S.horses[ME][m[0]], np=CN.target(S,ME,m[0],m[1],p<0,S.dice); return p<0?'Ra quân':np>CN_GATE?(p>CN_GATE?'Lên nấc ':'Vào nấc ')+CN.step(np):np===CN_GATE?'Tới cửa chuồng':'Đi '+m[1]+' ô'; }
  function preview(S,ME){ if(!pvEl) return; const h=pickNow(S,ME), ms=h>=0?S.moves.filter(m=>m[0]===h):[], key=ms.length?S.seq+'|'+ms.join(';'):''; if(key===pvKey) return; pvKey=key; let out='';
    if(ms.length){ const p=S.horses[ME][h], col=CN_COL[S.quad[ME]], ends={}, dots={}; ms.forEach(m=>{ const np=CN.target(S,ME,h,m[1],p<0,S.dice); ends[np]=m; if(p>=0) for(let k=p+1;k<np;k++) dots[k]=1; });
      Object.keys(dots).forEach(k=>{ if(ends[k]) return; const [x,y]=xy(S,ME,h,+k); out+=`<i style="left:${pct(x)};top:${pct(y)};--c:${col}"></i>`; });
      Object.keys(ends).forEach(k=>{ const np=+k, [x,y]=xy(S,ME,h,np), o=np<=CN_GATE?CN.at(S,CN.abs(S.quad[ME],np)):null; out+=`<b class="${o&&o.s!==ME?'kick':''}" data-d="${ends[k][1]}" data-h="${h}" style="left:${pct(x)};top:${pct(y)};--c:${col}"></b>`; }); }
    pvEl.innerHTML=out; }
  function render(S,ME,api){
    if(S.bd!==2&&!warned){ warned=true; api.toast('Bàn cờ vừa có bản mới. Chủ phòng tải lại trang để cả phòng dùng chung một bàn nhé.'); }
    BV.css(); Oval.use('ngua');
    if(!root||!document.body.contains(root)){ build(); first=true; }
    if(!disp||disp.length!==S.seats.length||first) disp=S.horses.map(a=>a.slice());
    const fresh=S.last&&S.last.seq!==lastSeq, newWalk=fresh&&S.last.k==='move'&&!first;
    if(walk&&(!S.last||S.last.seq!==walk.seq)){ clearInterval(walkT); walk=null; }
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ if(newWalk&&((S.last.seat===s&&S.last.h===h)||(S.last.kick&&S.last.kick.s===s&&S.last.kick.h===h))){ if(S.last.seat===s&&S.last.h===h) disp[s][h]=S.last.from; continue; }
      if(walk&&((walk.s===s&&walk.h===h)||(walk.kick&&walk.kick.s===s&&walk.kick.h===h))) continue; disp[s][h]=S.horses[s][h]; } });
    const moving=!!walk||newWalk, newRoll=fresh&&S.last.k==='roll'&&!first&&api.now()<S.rollUntil;
    const rolling=newRoll||Date.now()<rollEnd;
    const t=api.now(), my=!S.over&&S.turn===ME, left=Math.min(30,Math.max(0,30-Math.floor((t-S.turnAt)/1000)));
    const roller=S.last&&S.last.k==='roll'?S.last.seat:S.turn;
    /* ô bàn cờ: chỉ dựng lại khi đổi người chơi */
    const ck=S.quad.join(',')+'|'+S.seats.map(p=>p.name).join('|');
    if(ck!==cellKey){ cellKey=ck; let cells='';
      for (let q=0;q<4;q++){ const used=S.quad.indexOf(q), [ax,ay]=CN_BOARD.area[q], [mx,my]=CN_BOARD.mid[q];
        cells+=`<div class="cn-st ${q===0||q===3?'up':'dn'} ${used<0?'off':''}" data-q="${q}" style="left:${ax/15*100}%;top:${ay/15*100}%;--c:${CN_COL[q]}"><span>${used>=0?api.esc(S.seats[used].name):''}</span></div><div class="cn-yard ${used<0?'off':''}" style="left:${mx/15*100}%;top:${my/15*100}%;--c:${CN_COL[q]}"></div>`;
        for (let h=0;h<4;h++){ const [x,y]=CN_BOARD.stable(q,h); cells+=`<div class="cn-slot ${used<0?'off':''}" style="left:${pct(x)};top:${pct(y)};--c:${CN_COL[q]}"></div>`; } }
      PATH.forEach(([x,y],a)=>{ const own=Math.floor(a/14), k=a%14, start=k===0, gate=k===13, arrow=k===3||k===9;
        cells+=`<div class="cn-c ${start?'start':gate?'gate':''}" data-a="${a}" style="left:${pct(x)};top:${pct(y)};--c:${CN_COL[gate?(own+1)%4:own]}">${start?IC_START:gate?IC_GATE:arrow?IC_ARROW(CN_BOARD.dir(a)):''}</div>`; });
      for (let q=0;q<4;q++) for (let k=1;k<=6;k++){ const [x,y]=HOME[q](k); cells+=`<div class="cn-c home q${q} ${k>=3?'goal':''}" data-n="${q}-${k}" style="left:${pct(x)};top:${pct(y)};--c:${CN_COL[q]}">${k}</div>`; }
      cellsEl.innerHTML=cells; }
    /* ngựa: phần tử cố định, chỉ đổi vị trí và lớp */
    const hk=S.quad.join(',');
    if(hk!==hsKey){ hsKey=hk; let hs=''; S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++) hs+=`<div class="cn-h" data-k="${s}-${h}" data-h="" style="--c:${CN_COL[S.quad[s]]}">${HORSE(S.quad[s])}</div>`; }); hsEl.innerHTML=hs; board.classList.add('nt'); }
    S.seats.forEach((p,s)=>{ for(let h=0;h<4;h++){ const e=hEl(s,h); if(!e) continue;
      const can=!rolling&&!moving&&my&&s===ME&&S.phase==='move'&&S.moves.some(m=>m[0]===h);
      const hid=kickHide&&kickHide.s===s&&kickHide.h===h&&Date.now()<kickHide.until;
      const isWalk=walk&&walk.s===s&&walk.h===h;
      e.classList.toggle('hid',!!hid); e.classList.toggle('can',can); e.classList.toggle('pick',can&&pickH===h); e.classList.toggle('done',CN.step(disp[s][h])>=3); e.classList.toggle('yard',disp[s][h]<0);
      e.dataset.h=can?h:''; if(!isWalk){ e.classList.remove('walk'); const [x,y]=xy(S,s,h,disp[s][h]); place(e,x,y); if(can) e.style.zIndex=60; } } });
    if(board.classList.contains('nt')) requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.remove('nt')));
    if (!(my&&S.phase==='move')||rolling||moving) pickH=hoverH=-1;
    const st=S.over?api.esc(S.note):moving?api.esc(S.seats[S.last.seat].name)+' đang đi…':rolling?api.esc(S.seats[roller].name)+' đang tung xúc xắc…':S.phase==='roll'?(my?'Lượt bạn — tung xúc xắc':'Chờ '+api.esc(S.seats[S.turn].name)+' tung xúc xắc…'):(my?S.dice[0]+' và '+S.dice[1]+(CN.special(S.dice)?' (được tung tiếp)':'')+': '+(S.moves.length===1?'ngựa tự đi':pickH>=0?'chạm ô đích để đi':'chọn ngựa đang sáng'):api.esc(S.seats[S.turn].name)+' tung được '+S.dice[0]+' và '+S.dice[1]);
    const popts=pickH>=0&&S.moves.length>1?S.moves.filter(m=>m[0]===pickH):[];
    const canRoll=my&&S.phase==='roll'&&!rolling&&!moving;
    const pls=S.seats.map((p,i)=>`<div class="cn-pl ${!S.over&&S.turn===i?'turn':''} ${i===ME?'me':''}" style="--c:${CN_COL[S.quad[i]]}">${PCF(p,CN_COL[S.quad[i]])}<b>${api.esc(p.name)}</b><span>${S.horses[i].filter(x=>CN.step(x)>=3).length}/4<u> về đích</u>${S.scores[i]?`<u> · thắng ${S.scores[i]}</u>`:''}</span>${!S.over&&S.turn===i?`<em class="tmr" data-ovtm>${left}</em>`:'<em class="tmr no">30</em>'}</div>`).join('');
    if(pls!==plsHTML){ plsHTML=pls; plsEl.innerHTML=pls; }
    const ctl=`<button class="cn-die ${canRoll?'can':''}" data-a="roll" ${canRoll?'':'disabled'} aria-label="Tung xúc xắc">${S.dice&&!rolling?two(S.dice[0],S.dice[1]):two(0,0,'q')}</button><div class="bv-hint">${st}</div>${canRoll?'<button class="tbtn pri" data-a="roll">Tung xúc xắc</button>':''}${popts.map(m=>`<button class="tbtn pri" data-d="${m[1]}">${moveName(S,ME,m)}</button>`).join('')}`;
    if(ctl!==ctlHTML){ ctlHTML=ctl; ctlEl.innerHTML=ctl; }
    preview(S,ME); fit();
    Oval.side(S,ME,api,{rowsTab:'Về đích', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.horses[i].filter(x=>CN.step(x)>=3).length+'/4', i===ME]), log:S.log});
    if (fresh){ lastSeq=S.last.seq;
      if (S.last.k==='roll'){ if(newRoll) startRoll(S,api); if(S.last.none&&S.last.seat===ME) setTimeout(()=>api.toast('Tung được '+S.last.d[0]+' và '+S.last.d[1]+' — không có nước đi'),CN_ROLL_MS); }
      else if(!first) startWalk(S);
      if(!S.over&&S.turn===ME&&S.phase==='roll') setTimeout(()=>SFX.turn(),Math.max(0,S.rollUntil-api.now())); }
    first=false;
    clearTimeout(autoT); if (my&&S.phase==='move'&&S.moves.length===1) autoT=setTimeout(()=>{ const T=window.__S; if(T&&!T.over&&T.turn===ME&&T.phase==='move'&&T.seq===S.seq) api.act({t:'move',h:T.moves[0][0],d:T.moves[0][1]}); },Math.max(900,S.rollUntil-api.now()+900));
    if (S.over && !lastOver){ lastOver=true; const hien=f=>{ if(!window.__S||window.__S.seq!==S.seq) return; walk?setTimeout(()=>hien(f),150):f(); };   /* máy chậm: đợi ngựa bước xong mới hiện bảng thắng */
      setTimeout(()=>hien(()=>api.modal(S.winner===ME?'Bạn thắng!':api.esc(S.seats[S.winner].name)+' thắng!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Ngựa về đích</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${S.horses[i].filter(x=>CN.step(x)>=3).length}/4</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}])),900+(S.last&&S.last.k==='move'?(S.last.from<0?1:S.last.to-S.last.from)*CN_STEP_MS:0)); if(S.winner===ME){ keu('thang',.8,()=>SFX.fanfare()); FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  /* hiệu ứng đá ngựa: nổ tại ô, ngựa bị đá bay về chuồng, băng chữ; mình đá thì pháo giấy, mình bị đá thì chớp đỏ + rung */
  function kickFx(S,ME,api){
    const L=S.last, K=L.kick, b=board; if(!b) return; const rb=b.getBoundingClientRect(), rr=root.getBoundingClientRect();
    fx.style.cssText=`left:${rb.left-rr.left}px;top:${rb.top-rr.top}px;width:${rb.width}px;height:${rb.height}px`;
    const pc=([x,y])=>[(x+.5)/15*100,(y+.5)/15*100], A=pc(xy(S,L.seat,L.h)), B=pc(xy(S,K.s,K.h)), col=CN_COL[S.quad[K.s]];
    const mine=L.seat===ME, hurt=K.s===ME, me=mine?'good':hurt?'bad':'';
    const txt=mine?'Bạn đá ngựa của '+api.esc(S.seats[K.s].name)+' về chuồng!':hurt?api.esc(S.seats[L.seat].name)+' đá ngựa của bạn về chuồng!':api.esc(S.seats[L.seat].name)+' đá ngựa của '+api.esc(S.seats[K.s].name)+'!';
    let stars=''; for(let k=0;k<10;k++){ const a=k/10*6.283, d=9+Math.random()*7; stars+=`<i style="--dx:${Math.cos(a)*d}%;--dy:${Math.sin(a)*d}%;--c:${k%2?'#fde047':col}">★</i>`; }
    fx.innerHTML=`<div class="cn-boom" style="left:${A[0]}%;top:${A[1]}%">${stars}<b>ĐÁ!</b></div><div class="cn-fly" style="left:${A[0]}%;top:${A[1]}%">${HORSE(S.quad[K.s])}</div><div class="cn-ban ${me}">${txt}</div>`;
    const fly=fx.querySelector('.cn-fly'), mx=(A[0]+B[0])/2, my=Math.min(A[1],B[1])-22;
    try{ fly.animate([{left:A[0]+'%',top:A[1]+'%',transform:'translate(-50%,-56%) rotate(0) scale(1)'},{left:mx+'%',top:my+'%',transform:'translate(-50%,-56%) rotate(200deg) scale(1.5)',offset:.5},{left:B[0]+'%',top:B[1]+'%',transform:'translate(-50%,-56%) rotate(360deg) scale(1)'}],{duration:CN_KICK_MS-150,easing:'ease-in-out',fill:'forwards'}); }catch(e){}
    b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),500);
    keu('da',.85,()=>{ SFX.noise&&SFX.noise(.18,{vol:.55,freq:260,sweep:90,q:1}); SFX.rumble&&SFX.rumble(); });
    if (mine){ setTimeout(()=>{ try{ SFX.reward&&SFX.reward(); }catch(e){} },250); try{ FX.confetti(rb.left+rb.width*A[0]/100, rb.top+rb.height*A[1]/100, 90); }catch(e){} }
    else if (hurt){ const h=document.getElementById('cn-hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); try{ navigator.vibrate&&navigator.vibrate([90,50,140]); }catch(e){} setTimeout(()=>{ try{ (SFX.lose||SFX.error||SFX.chime)(); }catch(e){} },300); }
    clearTimeout(kickFx.t); kickFx.t=setTimeout(()=>{ fx.innerHTML=''; },1700);
    setTimeout(()=>{ const e=hsEl&&hsEl.querySelector('.cn-h.hid'); if(e) e.classList.remove('hid'); },CN_KICK_MS-120);
  }
  /* vị trí theo bố cục, không tính hiệu ứng trượt / phóng lúc màn hình mới hiện (đo giữa hiệu ứng làm bàn lệch vài px rồi tự nhảy lại ở lượt sau) */
  function topOf(e){ let y=0; for(;e;e=e.offsetParent) y+=e.offsetTop-(e===main?0:e.scrollTop||0)+(e===main?0:e.clientTop||0); return y; }
  /* Bàn to hết màn hình: màn ngang thì người chơi bên trái, nút bên phải; màn dọc thì xếp trên dưới */
  function fit(){ if(!root||!main) return; main.style.marginTop='';
    /* chừa chỗ cho thanh thứ tự lượt (nằm cố định trên cùng) để nó không che hàng ô đầu của bàn cờ */
    const W=main.clientWidth, top=topOf(main), H=Math.max(200,window.innerHeight-top-8), wide=W-H>=300||(W>H*1.25&&W-H>=210);
    root.classList.toggle('cn-wide',wide); let bs;
    if(wide){ const col=Math.max(105,Math.min(240,(W-H)/2)); root.style.setProperty('--col',Math.floor(col)+'px'); bs=Math.min(H,W-2*col-16); }
    else { bs=Math.min(W,H-(plsEl?plsEl.offsetHeight:40)-(ctlEl?ctlEl.offsetHeight:112)-16); }
    root.style.setProperty('--bs',Math.max(220,Math.floor(bs))+'px'); unit(); }
  window.addEventListener('resize',()=>{ fit(); setTimeout(fit,300); });
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-ovtm]'); if(e) e.textContent=Math.min(30,Math.max(0,30-Math.floor((api.now()-S.turnAt)/1000))); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(S.turn!==ME||Date.now()<rollEnd||walk) return;
    const b=e.target.closest('[data-a="roll"]'); if(b&&!b.disabled){ api.act({t:'roll'}); return; }
    const go=(h,d)=>{ clearTimeout(autoT); pickH=hoverH=-1; api.act({t:'move',h,d}); };
    const dB=e.target.closest('[data-d]'); if(dB&&S.phase==='move'){ const h=dB.dataset.h!=null?+dB.dataset.h:pickH; if(h>=0) go(h,+dB.dataset.d); return; }
    const hE=e.target.closest('.cn-h.can');
    if(hE){ const h=+hE.dataset.h, o=S.moves.filter(m=>m[0]===h), seen=pickH===h||(e.pointerType==='mouse'&&hoverH===h)||S.moves.length===1;   // chuột rê vào đã thấy đường đi thì bấm là đi luôn; màn cảm ứng chạm lần đầu để xem, lần hai để đi
      if(o.length===1&&seen){ go(h,o[0][1]); return; } pickH=h; SFX.pop(); render(S,ME,api); return; }
    if(pickH>=0&&!e.target.closest('.cn-ctl')){ pickH=-1; render(S,ME,api); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
