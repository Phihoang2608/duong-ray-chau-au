/* ===================== MÈO NỔ — GIAO DIỆN, HIỆU ỨNG, ÂM THANH ===================== */
const MNUI=(()=>{
  let root=null, prevCnt=null, lastGid='', lastEv=-1, sel=[], tgt=-1, nameSel='defuse', handKey='', lastTurnKey='', fxq=[], fxBusy=false, scrollL=0, fpsLow=false;
  const $=s=>document.querySelector(s), R=(a,b)=>a+Math.random()*(b-a);
  try{ let n=0,t0=performance.now(); const f=t=>{ n++; if(t-t0<900) requestAnimationFrame(f); else fpsLow=(n/((t-t0)/1000))<40; }; requestAnimationFrame(f); }catch(e){}
  /* chế độ hiệu ứng Nhẹ cho máy yếu: tự nhận diện hoặc người chơi tự chọn */
  function fxMode(){ try{ return localStorage.getItem('mn-fx')||'auto'; }catch(e){ return 'auto'; } }
  function lite(){ const m=fxMode(); if(m==='lite') return true; if(m==='full') return false;
    return (navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2||fpsLow||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }
  const Q=n=>lite()?Math.max(3,Math.round(n*.3)):n;
  const TXT={
    attack:'Kết thúc lượt mà không rút bài. Người kế tiếp phải chơi 2 lượt liên tiếp.',
    skip:'Kết thúc 1 lượt mà không cần rút bài.',
    favor:'Chọn 1 người: họ tự chọn 1 lá trên tay để đưa cho bạn.',
    shuffle:'Xáo trộn chồng rút.',
    future:'Xem lén 3 lá trên cùng của chồng rút.',
    cat2:'Đôi mèo giống nhau: lấy NGẪU NHIÊN 1 lá từ tay người bạn chọn.',
    cat3:'Bộ ba mèo giống nhau: chọn người và GỌI TÊN 1 loại bài, nếu họ có thì phải đưa bạn.',
    nope:'Hủy 1 lá vừa được đánh (không hủy được Mèo Nổ, Gỡ Bom). Có thể bị Từ Chối lại.',
    defuse:'Cứu bạn khỏi Mèo Nổ. Dùng tự động khi rút trúng, rồi bạn giấu Mèo Nổ lại vào chồng rút.',
    cat:'Bài mèo: đánh 2 hoặc 3 lá giống nhau để lấy bài của người khác.'
  };

  /* ---------------- ÂM THANH ---------------- */
  const SND={
    play(){ SFX.flip(); },
    draw(){ SFX.draw(); },
    nope(){ SFX.tone(150,.4,{type:'sawtooth',vol:.22,slide:62}); SFX.noise(.14,{vol:.55,freq:320,type:'lowpass'}); SFX.tone(540,.08,{type:'square',vol:.12,at:.03}); SFX.tone(330,.25,{type:'square',vol:.08,at:.12,slide:160}); },
    cancel(){ SFX.tone(300,.3,{type:'triangle',vol:.16,slide:120}); },
    bomb(){ SFX.noise(.14,{vol:.9,freq:7000,type:'highpass'}); SFX.noise(1.6,{vol:.85,freq:230,type:'lowpass',sweep:46}); SFX.tone(72,1.3,{type:'sawtooth',vol:.3,slide:26}); [0,.2,.4].forEach(a=>SFX.tone(880,.12,{type:'square',vol:.07,at:a})); },
    defuse(){ SFX.noise(.05,{vol:.5,freq:5200,q:6}); SFX.tone(1900,.05,{type:'square',vol:.14,at:.42}); SFX.noise(.05,{vol:.6,freq:6500,type:'highpass',at:.42}); setTimeout(()=>SFX.chime(),620); for(let i=0;i<4;i++) SFX.tone(R(2000,3400),.15,{vol:.05,at:.7+i*.09}); },
    hide(){ SFX.tone(300,.18,{type:'triangle',vol:.14,slide:160}); SFX.noise(.1,{vol:.15,freq:1200}); },
    attack(){ [0,.14,.28].forEach(a=>SFX.noise(.18,{vol:.5,freq:2400,sweep:7200,q:1.2,at:a})); SFX.tone(230,.5,{type:'sawtooth',vol:.12,slide:90}); },
    future(){ [880,1175,1568,2093].forEach((f,i)=>SFX.tone(f,.7,{vol:.09,at:i*.11})); SFX.noise(.9,{vol:.05,freq:900,q:.5,sweep:3000}); },
    shuffle(){ for(let i=0;i<7;i++) SFX.noise(.07,{vol:.22,freq:2600+i*220,q:1.5,at:i*.07}); },
    skip(){ SFX.tone(420,.45,{type:'triangle',vol:.15,slide:200}); SFX.tone(630,.3,{type:'sine',vol:.08,at:.1,slide:300}); },
    steal(){ SFX.pop(); SFX.tone(700,.1,{slide:300,vol:.1,at:.05}); },
    out(){ [392,370,349,330].forEach((f,i)=>SFX.tone(f,.45,{type:'triangle',vol:.16,at:i*.22,slide:f*.88})); },
    win(){ SFX.fanfare(); setTimeout(()=>SFX.chime(),900); },
    turn(){ SFX.turn(); },
    pick(){ SFX.flip(); }
  };

  /* ---------------- HIỆU ỨNG ---------------- */
  function ov(cls,inner,ms){ const d=document.createElement('div'); d.className='mnfx '+cls+(lite()?' lt':''); d.innerHTML=inner; document.body.appendChild(d);
    setTimeout(()=>d.classList.add('out'),Math.max(250,ms-350)); setTimeout(()=>d.remove(),ms); return d; }
  function shake(){ if(lite()||!root) return; root.classList.remove('mnshake'); void root.offsetWidth; root.classList.add('mnshake'); setTimeout(()=>root&&root.classList.remove('mnshake'),800); }
  function burstPts(n,R1,R2){ let p=''; for(let i=0;i<n*2;i++){ const a=i*Math.PI/n, r=i%2?R2:R1; p+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1); } return p+'Z'; }
  const palm=(c)=>`<ellipse cx="0" cy="22" rx="46" ry="42" fill="${c}" stroke="#2b1346" stroke-width="7"/><ellipse cx="-38" cy="-12" rx="13" ry="22" transform="rotate(-18 -38 -12)" fill="${c}" stroke="#2b1346" stroke-width="7"/><ellipse cx="-13" cy="-30" rx="13" ry="25" fill="${c}" stroke="#2b1346" stroke-width="7"/><ellipse cx="14" cy="-30" rx="13" ry="25" fill="${c}" stroke="#2b1346" stroke-width="7"/><ellipse cx="39" cy="-12" rx="13" ry="22" transform="rotate(18 39 -12)" fill="${c}" stroke="#2b1346" stroke-width="7"/><ellipse cx="0" cy="30" rx="23" ry="18" fill="#ff8fa3" stroke="#2b1346" stroke-width="5"/><circle cx="-13" cy="-28" r="7" fill="#ff8fa3"/><circle cx="14" cy="-28" r="7" fill="#ff8fa3"/><circle cx="-37" cy="-10" r="6" fill="#ff8fa3"/><circle cx="39" cy="-10" r="6" fill="#ff8fa3"/>`;
  const ghost=`<svg viewBox="-60 -60 120 120" class="ghost"><circle r="48" fill="#cfd3dc" stroke="#2b1346" stroke-width="6"/><path d="M-40 -30 L-36 -62 L-14 -44Z M40 -30 L36 -62 L14 -44Z" fill="#cfd3dc" stroke="#2b1346" stroke-width="6" stroke-linejoin="round"/><path d="M-26 -16 L-10 0M-10 -16 L-26 0M10 -16 L26 0M26 -16 L10 0" stroke="#2b1346" stroke-width="6" stroke-linecap="round"/><path d="M-16 22 Q0 14 16 22" fill="none" stroke="#2b1346" stroke-width="6" stroke-linecap="round"/></svg>`;

  function playEv(it){
    const e=it.e, N=it.names, ME=it.ME, who=i=>i===ME?'Bạn':N[i], poss=i=>i===ME?'của bạn':'của '+N[i], L=lite(), api=Table.API;
    switch(e.k){
      case 'play': SND.play(); return 120;
      case 'draw': e.seat===ME?SND.draw():SFX.flip(); return 100;
      case 'bomb':{ SND.bomb(); shake();
        const burst=`<svg class="boom" viewBox="-100 -100 200 200"><path d="${burstPts(12,100,58)}" fill="#ffb703" stroke="#2b1346" stroke-width="5"/><path d="${burstPts(10,78,44)}" fill="#fb8500" stroke="#2b1346" stroke-width="4"/><path d="${burstPts(9,54,32)}" fill="#e63946" stroke="#2b1346" stroke-width="4"/></svg>`;
        ov('bomb',`<div class="flashred"></div>${burst}<div class="bigtxt">BÙM!</div><div class="sub">${who(e.seat)} rút trúng Mèo Nổ!${e.saved?' Nhưng còn Gỡ Bom...':''}</div>`,L?1500:2100);
        if(!L){ try{ FX.confetti(innerWidth/2,innerHeight/2,50,['#ffb703','#fb8500','#e63946','#ffe66d','#fff']); }catch(x){} }
        return e.saved?1700:1500; }
      case 'defuse':{ SND.defuse();
        const wires=`<svg class="wires" viewBox="0 0 300 160"><path d="M10 40 H290" stroke="#2b1346" stroke-width="16" stroke-linecap="round"/><path d="M10 40 H290" stroke="#e63946" stroke-width="9" stroke-linecap="round"/><path d="M10 120 H290" stroke="#2b1346" stroke-width="16" stroke-linecap="round"/><path d="M10 120 H290" stroke="#ffd60a" stroke-width="9" stroke-linecap="round"/><g class="wl"><path d="M10 80 H146" stroke="#2b1346" stroke-width="16" stroke-linecap="round"/><path d="M10 80 H146" stroke="#2ec4b6" stroke-width="9" stroke-linecap="round"/></g><g class="wr"><path d="M154 80 H290" stroke="#2b1346" stroke-width="16" stroke-linecap="round"/><path d="M154 80 H290" stroke="#2ec4b6" stroke-width="9" stroke-linecap="round"/></g><g class="bl bl1"><path d="M0 0 L66 -10 L66 10Z" fill="#dee2e6" stroke="#2b1346" stroke-width="5" stroke-linejoin="round"/></g><g class="bl bl2"><path d="M0 0 L66 -10 L66 10Z" fill="#ced4da" stroke="#2b1346" stroke-width="5" stroke-linejoin="round"/></g></svg>`;
        ov('defuse',`<div class="glowg"></div>${wires}<div class="bigtxt ok">GỠ BOM!</div><div class="sub">${who(e.seat)} cắt đúng dây — an toàn!</div>`,L?1500:2000);
        if(!L){ try{ FX.confetti(innerWidth/2,innerHeight*.45,40,['#2ec4b6','#7dffd0','#fff','#ffe66d']); }catch(x){} }
        return 1500; }
      case 'hide': SND.hide(); return 250;
      case 'nope':{ SND.nope(); shake();
        ov('nope',`<div class="flashred"></div><svg class="hand" viewBox="-70 -75 140 150"><g>${palm('#b8c0d0')}</g></svg><div class="bigtxt tilt">NOPE!</div><div class="sub">${who(e.seat)} Từ Chối!${e.depth>1?' (lần '+e.depth+')':''}</div>`,L?1100:1400); return 900; }
      case 'cancel': SND.cancel(); api.toast(`<b>${api.esc(it.card)}</b> của ${api.esc(who(e.seat))} đã bị hủy`); return 300;
      case 'attack':{ SND.attack(); shake();
        ov('attack',`<div class="flashred lite"></div><svg class="slash" viewBox="0 0 300 200"><path d="M20 20 L280 150" /><path d="M10 80 L240 190" /><path d="M60 0 L290 100" /></svg><div class="bigtxt">TẤN CÔNG!</div><div class="sub">${who(e.seat)} → ${who(e.to)} phải chơi 2 lượt!</div>`,L?1300:1700);
        if(!L){ try{ FX.confetti(innerWidth/2,innerHeight/2,25,['#ff7a1a','#e63946','#fff']); }catch(x){} } return 1300; }
      case 'future':{ SND.future(); const mine=e.seat===ME&&it.peek;
        const cards=mine?it.peek.map((c,i)=>`<div class="fc" style="--i:${i}">${MNArt.card(c,{cls:'fl'})}</div>`).join(''):[0,1,2].map(i=>`<div class="fc" style="--i:${i}">${MNArt.back('fl')}</div>`).join('');
        ov('future',`<div class="dimbg"></div><div class="fcards">${cards}</div><div class="bigtxt sm">XEM TƯƠNG LAI</div><div class="sub">${mine?'Lá 1 là lá sẽ được rút kế tiếp':api.esc(who(e.seat))+' đang xem lén 3 lá trên cùng'}</div>`,mine?(L?2300:2900):1300); return mine?1800:900; }
      case 'shuffle': SND.shuffle(); ov('mini',`<div class="shuf">🔀</div><div class="sub">${api.esc(who(e.seat))} xáo chồng rút</div>`,L?900:1200); return 700;
      case 'skip': SND.skip(); ov('mini',`<div class="shuf">😴</div><div class="sub">${api.esc(who(e.seat))} bỏ lượt</div>`,L?900:1200); return 700;
      case 'ask': SND.steal(); return 200;
      case 'steal':{ SND.steal(); const me=e.seat===ME, vic=e.from===ME;
        let t; if(e.kind==='favor') t=me?`<b>${api.esc(N[e.from])}</b> đưa bạn <b>${api.esc(it.cname)}</b>`:vic?`Bạn đã đưa <b>${api.esc(it.cname)}</b> cho ${api.esc(N[e.seat])}`:`${api.esc(N[e.from])} đưa 1 lá cho ${api.esc(N[e.seat])}`;
        else if(e.kind==='cat3'&&!e.hit) t=me?'Hụt rồi — họ không có lá đó':`${api.esc(who(e.seat))} gọi tên nhưng ${api.esc(who(e.from))} không có`;
        else t=me?`Bạn lấy được <b>${api.esc(it.cname)}</b> từ ${api.esc(N[e.from])}`:vic?`${api.esc(N[e.seat])} lấy <b>${api.esc(it.cname)}</b> của bạn!`:`${api.esc(N[e.seat])} lấy 1 lá từ ${api.esc(N[e.from])}`;
        api.toast(t); return 300; }
      case 'out':{ SND.out(); ov('out',`<div class="dimbg gray"></div>${ghost}<div class="bigtxt sm">${api.esc(who(e.seat)).toUpperCase()} BỊ LOẠI</div><div class="sub">Không còn Gỡ Bom để cứu</div>`,L?1500:2000); return 1500; }
      case 'win':{ SND.win();
        ov('win',`<div class="dimbg"></div><div class="trophy">🏆</div><div class="bigtxt sm">${api.esc(who(e.seat)).toUpperCase()} SỐNG SÓT!</div><div class="sub">${e.seat===ME?'Bạn là chú mèo may mắn nhất!':'Chúc mừng người chiến thắng'}</div>`,L?2600:3600);
        setTimeout(()=>{ try{ FX.confetti(innerWidth/2,innerHeight*.35,L?60:130); if(!L) FX.rain(2.5); }catch(x){} },200); return 800; }
    }
    return 0;
  }
  function runQ(){ if(fxBusy) return; const it=fxq.shift(); if(!it) return; fxBusy=true; let ms=0; try{ ms=playEv(it)||0; }catch(e){ console.error(e); }
    const small=['draw','play','ask','hide'].includes(it.e.k); if(fxq.length>3&&!['bomb','out','win','defuse'].includes(it.e.k)) ms=Math.min(ms,150);
    setTimeout(()=>{ fxBusy=false; runQ(); },small?Math.min(ms,120):ms); }
  function enqueue(S,ME){
    const N=S.seats.map(s=>s.name);
    S.evs.filter(e=>e.n>lastEv).forEach(e=>{ lastEv=Math.max(lastEv,e.n);
      const it={e,names:N,ME,card:e.card?MN.name(e.card):'',cname:e.card?MN.name(e.card):'',peek:null};
      if(e.k==='future'&&S.peek&&S.peek.seat===e.seat) it.peek=S.peek.cards.slice();
      if(e.k==='cancel') it.card=MN.name(e.card);
      fxq.push(it); });
    runQ(); }

  /* ---------------- VẼ GIAO DIỆN ---------------- */
  function combo(hand,idx){
    if(!idx.length) return null; const id=hand[idx[0]];
    if(idx.some(i=>hand[i]!==id)) return {err:'Chỉ ghép được các lá giống hệt nhau.'};
    if(idx.length===1){
      if(['attack','skip','shuffle','future'].includes(id)) return {id,kind:'one',need:false,txt:TXT[id]};
      if(id==='favor') return {id,kind:'one',need:true,txt:TXT.favor};
      if(id==='defuse') return {err:TXT.defuse}; if(id==='nope') return {err:TXT.nope};
      return {err:TXT.cat}; }
    if(MN.CATS.includes(id)&&idx.length===2) return {id,kind:'cat2',need:true,txt:TXT.cat2};
    if(MN.CATS.includes(id)&&idx.length===3) return {id,kind:'cat3',need:true,name:true,txt:TXT.cat3};
    return {err:'Không ghép được các lá này.'}; }
  const chipsPos=L=>{ const o=[[0,'Trên cùng (người kế rút ngay!)'],[1,'Lá thứ 2'],[2,'Lá thứ 3']]; if(L>6) o.push([Math.floor(L/2),'Giữa chồng']); o.push([L,'Dưới cùng']); return o; };

  function render(S,ME,api){
    MNArt.defs();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="mn"></div>'; root=$('#mn'); root.addEventListener('click',onClick); }
    if(S.gid!==lastGid){ lastGid=S.gid; sel=[]; tgt=-1; lastEv=S.evn; fxq=[]; handKey=''; lastTurnKey=''; prevCnt=null; }
    const v=ME>=0?ME:0, me=S.seats[v], P=S.pending, hand=S.hand[v], iAlive=S.alive[v];
    const myTurn=ME>=0&&iAlive&&S.cur===ME&&S.phase==='play';
    const hk=hand.join(','); if(hk!==handKey){ handKey=hk; sel=[]; }
    sel=sel.filter(i=>i<hand.length);
    const cb=myTurn?combo(hand,sel):null;
    const victims=S.alive.map((a,i)=>a&&i!==v&&S.hand[i].length?i:-1).filter(i=>i>=0);
    if(!(cb&&cb.need&&victims.includes(tgt))) tgt=(cb&&cb.need&&victims.length===1)?victims[0]:(victims.includes(tgt)?tgt:-1);
    const canNope=ME>=0&&iAlive&&S.phase==='window'&&hand.includes('nope');
    const giveMode=S.phase==='favor'&&P&&P.from===ME;
    const sc=root?root.querySelector('.mnhand'):null; if(sc) scrollL=sc.scrollLeft;

    const feed=S.feed.slice(0,3).map((f,k)=>`<div class="fi ${k===0?'new':''}">${f.seat>=0?`<span class="fd" style="background:${S.seats[f.seat].color||'#888'}">${api.esc(S.seats[f.seat].name.charAt(0).toUpperCase())}</span>${api.esc(S.seats[f.seat].name)} ${api.esc(f.txt)}`:`<span class="fd sys">★</span>${api.esc(f.txt)}`}</div>`).join('');
    const opps=S.seats.map((p,o)=>{ if(o===v) return ''; const dead=!S.alive[o], turn=S.cur===o&&S.phase!=='over'&&!dead, tg=!!(cb&&cb.need&&victims.includes(o));
      return `<div class="mo ${turn?'turn':''} ${dead?'dead':''} ${tg?'tg':''} ${tgt===o&&tg?'picked':''}" data-o="${o}" style="--sc:${p.color||'#888'}"><div class="mt">${api.avatar(p.name,o)}<span class="nm">${api.esc(p.name)}</span>${p.bot?'<em>máy</em>':''}</div>
        <div class="mh">${dead?'<span class="rip">💀 bị loại</span>':`<span class="mini"></span><span class="mini m2"></span><b class="cnt">${S.hand[o].length}</b> lá`}</div>${turn&&S.turns>1?`<div class="turns">còn ${S.turns} lượt</div>`:''}${turn?'<div class="turnmark">ĐANG ĐI</div>':''}${tg?'<div class="gv">'+(tgt===o?'Đã chọn':'Bấm để chọn')+'</div>':''}</div>`; }).join('');

    /* ---- khung trạng thái giữa bàn ---- */
    let stat='';
    if(S.phase==='over'){ stat=`<div class="st win"><h2>🏆 ${api.esc(S.seats[S.winner].name)} sống sót!</h2><p>Người cuối cùng còn lại không bị Mèo Nổ.</p><button class="mbtn gold" data-a="again">Chơi lại</button></div>`; }
    else if(S.phase==='window'){ const c=P.card, pl=P.count>1?`<div class="mc-x">×${P.count}</div>`:'';
      const eff=P.nopes%2===1?`<b class="bad">Đang bị HỦY</b>`:`<b class="good">Vẫn có hiệu lực</b>`;
      const lab=P.count===1?MN.name(c):(P.count===2?'đôi '+MN.name(c):'bộ ba '+MN.name(c));
      stat=`<div class="st win2"><div class="wc">${MNArt.card(c,{cls:'wcard'})}${pl}</div><div class="wt"><div class="wh">${api.esc(P.seat===ME?'Bạn':S.seats[P.seat].name)} đánh <b>${api.esc(lab)}</b>${P.to>=0?' lên '+api.esc(P.to===ME?'BẠN':S.seats[P.to].name):''}${P.name?' (gọi '+api.esc(MN.name(P.name))+')':''}</div>
        <div class="wn">${P.nopes?`Từ Chối ×${P.nopes} · `:''}${eff} · <span id="mncd">${(Math.min(P.until-P.born,Math.max(0,P.until-api.now()))/1000).toFixed(1)}</span>s</div><div class="bar"><i style="animation-duration:${Math.max(300,P.until-P.born)}ms;animation-delay:-${Math.min(Math.max(0,api.now()-P.born),Math.max(0,P.until-P.born-50))}ms"></i></div>
        ${canNope?`<button class="mbtn red big" data-a="nope">✋ TỪ CHỐI!</button>`:(ME>=0&&iAlive?'<div class="mute">Bạn không có lá Từ Chối.</div>':'')}</div></div>`; }
    else if(S.phase==='favor'){ stat=`<div class="st"><h3>Nhờ vả</h3><p>${P.from===ME?`<b>${api.esc(S.seats[P.to].name)}</b> nhờ bạn. Hãy chọn 1 lá trên tay để đưa.`:`${api.esc(S.seats[P.from].name)} đang chọn 1 lá để đưa cho ${api.esc(P.to===ME?'bạn':S.seats[P.to].name)}…`}</p></div>`; }
    else if(S.phase==='defuse'){ stat=P.seat===ME?`<div class="st alert"><h3>💣 Mèo Nổ!</h3><p>Dùng Gỡ Bom để cắt dây cứu mạng!</p><div class="mdef">${MNArt.card('defuse',{cls:'wcard'})}</div><button class="mbtn green big" data-a="defuse">✂ Dùng Gỡ Bom</button></div>`:`<div class="st alert"><h3>💣 ${api.esc(S.seats[P.seat].name)} rút trúng Mèo Nổ!</h3><p>Đang cắt dây…</p></div>`; }
    else if(S.phase==='insert'){ stat=P.seat===ME?`<div class="st"><h3>Giấu Mèo Nổ lại vào chồng</h3><p>Chọn vị trí (chồng còn ${S.deck.length} lá). Không ai nhìn thấy bạn giấu ở đâu.</p><div class="chips">${chipsPos(S.deck.length).map(([p,t])=>`<button class="mbtn" data-pos="${p}">${t}</button>`).join('')}<button class="mbtn" data-pos="rnd">Ngẫu nhiên</button></div></div>`:`<div class="st"><h3>${api.esc(S.seats[P.seat].name)} đang giấu Mèo Nổ…</h3></div>`; }
    else { const cn=api.esc(S.seats[S.cur].name);
      const peekBox=S.peek&&S.peek.seat===ME&&S.cur===ME?`<div class="peek"><span>3 lá trên cùng (1 = rút kế tiếp):</span><div class="pk">${S.peek.cards.map(c=>MNArt.card(c,{cls:'tiny'})).join('')}</div></div>`:'';
      stat=`<div class="st ${myTurn?'my':''}"><h3>${myTurn?'🌟 Lượt của BẠN':'Lượt của '+cn}</h3><p>${myTurn?`Đánh bài tuỳ ý rồi <b>rút 1 lá</b> để kết thúc lượt${S.turns>1?` (còn <b>${S.turns}</b> lượt rút)`:''}. <span class="tm" id="mncd"></span>`:`Đang chờ ${cn}… <span class="tm" id="mncd"></span>`}</p>${peekBox}</div>`; }

    /* ---- hành động của tôi ---- */
    let act='';
    if(myTurn){
      let info=cb?(cb.err?`<span class="warn">${api.esc(cb.err)}</span>`:api.esc(cb.txt)):'Chạm vào lá bài để chọn (chọn 2–3 lá mèo giống nhau để ghép). Chạm chồng bài để rút.';
      let tp=''; if(cb&&!cb.err&&cb.need) tp=`<div class="chips"><span class="lb">Chọn người:</span>${victims.length?victims.map(o=>`<button class="mbtn ${tgt===o?'pri':''}" data-t="${o}">${api.esc(S.seats[o].name)} (${S.hand[o].length})</button>`).join(''):'<span class="warn">Không ai còn bài để lấy</span>'}</div>`;
      if(cb&&cb.name) tp+=`<div class="chips"><span class="lb">Gọi tên:</span>${MN.NAMEABLE.map(n=>`<button class="mbtn sm ${nameSel===n?'pri':''}" data-n="${n}">${MN.name(n)}</button>`).join('')}</div>`;
      const can=cb&&!cb.err&&(!cb.need||victims.includes(tgt));
      act=`<div class="mnact"><div class="inf">${info}</div>${tp}<div class="btns">${cb&&!cb.err?`<button class="mbtn pri" data-a="play" ${can?'':'disabled'}>Đánh ${cb.kind==='one'?MN.name(cb.id):(cb.kind==='cat2'?'đôi mèo':'bộ ba mèo')}</button>`:''}<button class="mbtn gold" data-a="draw">Rút bài & kết thúc lượt</button></div></div>`; }
    else if(giveMode) act=`<div class="mnact"><div class="inf">Chạm vào 1 lá trên tay để đưa cho ${api.esc(S.seats[P.to].name)}.</div></div>`;
    else if(!iAlive&&ME>=0) act=`<div class="mnact"><div class="inf">💀 Bạn đã bị loại. Cứ ở lại xem các bạn chơi nhé!</div></div>`;
    else act=`<div class="mnact"><div class="inf">${S.phase==='window'&&canNope?'Chạm lá Từ Chối trên tay hoặc nút đỏ để chặn!':'Chạm vào lá bài để xem công dụng.'}</div></div>`;

    const curCnt={}; const seenCnt={}; const handHtml=hand.map((c,i)=>{ seenCnt[c]=(seenCnt[c]||0)+1; const isNew=prevCnt===null||seenCnt[c]>(prevCnt[c]||0); const isSel=sel.includes(i); const usable=giveMode||(myTurn&&!['defuse','nope'].includes(c))||(canNope&&c==='nope');
      return `<div class="hc ${isNew?'newc':''} ${isSel?'sel':''} ${usable?'ok':'dim'} ${canNope&&c==='nope'?'nopeglow':''}" data-h="${i}" style="--i:${i}">${MNArt.card(c)}</div>`; }).join('')||'<div class="mute">Tay bạn đang trống</div>';
    prevCnt=seenCnt;
    const prd=S.disc.length?S.disc[S.disc.length-1]:null;
    root.innerHTML=`<div class="mnv ${S.phase==='over'?'over':''}">
      <div class="mntop"><div class="mnlogo"><svg viewBox="0 0 200 280" width="40" height="56"><use href="#mnc-back"/></svg><div><h1>MÈO NỔ</h1><small>Đừng để rút trúng Mèo Nổ!</small></div></div></div>
      <div class="mnfeed">${feed}</div>
      <div class="mnopps">${opps}</div>
      <div class="mncenter">
        <div class="pile drawp ${myTurn?'can':''}" ${myTurn?'data-a="draw"':''}><div class="stack">${MNArt.back('pl')}${MNArt.back('pl p2')}${MNArt.back('pl p3')}</div><em>${S.deck.length}</em><small>Chồng rút</small></div>
        <div class="pile"><div class="stack">${prd?MNArt.card(prd,{cls:'pl tiny2'}):'<div class="empty"></div>'}</div><em>${S.disc.length}</em><small>Bỏ</small></div>
        ${stat}
      </div>
      <div class="mnme ${myTurn?'turn':''} ${!iAlive&&ME>=0?'dead':''}"><div class="mn2">${api.avatar(me.name,v)}<span class="nm">${api.esc(me.name)}</span>${ME>=0?'<em>bạn</em>':'<em>đang xem</em>'}<span class="hint">${hand.length} lá trên tay</span></div>
        <div class="mnhand ${giveMode?'give':''}">${handHtml}</div></div>
      ${act}
      <p class="senote"><button class="mbtn sm" data-fx="1" type="button">Hiệu ứng: ${fxMode()==='auto'?(lite()?'Tự động (nhẹ)':'Tự động (đầy đủ)'):(fxMode()==='lite'?'Nhẹ':'Đầy đủ')}</button></p></div>`;
    const sc2=root.querySelector('.mnhand'); if(sc2) sc2.scrollLeft=scrollL;
    document.body.classList.toggle('mn-lite',lite());
    enqueue(S,ME);
    const tk=S.cur+':'+S.turns+':'+S.phase+':'+S.plays;
    if(myTurn&&tk!==lastTurnKey&&S.plays===0&&S.phase==='play') SND.turn();
    lastTurnKey=tk;
  }
  function tickView(S,ME,api){ const el=$('#mncd'); if(!el) return; const t=api.now();
    if(S.phase==='window'&&S.pending) el.textContent=(Math.min(S.pending.until-S.pending.born,Math.max(0,S.pending.until-t))/1000).toFixed(1);
    else if(S.phase!=='over') el.textContent='⏱ '+Math.max(0,45-Math.floor((t-S.turnAt)/1000))+'s'; }

  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const fb=e.target.closest('[data-fx]'); if(fb){ const m=fxMode(); try{ localStorage.setItem('mn-fx',m==='auto'?'lite':m==='lite'?'full':'auto'); }catch(x){} render(S,ME,api); return; }
    const hand=ME>=0?S.hand[ME]:[], P=S.pending, myTurn=ME>=0&&S.alive[ME]&&S.cur===ME&&S.phase==='play';
    const b=e.target.closest('[data-a]');
    if(b&&!b.disabled){ const a=b.dataset.a;
      if(a==='again'){ api.rematch(); return; }
      if(a==='nope'){ api.act({t:'nope'}); return; }
      if(a==='defuse'){ api.act({t:'defuse'}); return; }
      if(a==='draw'){ if(!myTurn) return; sel=[]; if(api.act({t:'draw'})) SND.pick(); return; }
      if(a==='play'){ if(!myTurn) return; const cb=combo(hand,sel); if(!cb||cb.err) return;
        const m={t:'play',idx:sel.slice()}; if(cb.need){ if(tgt<0) return; m.to=tgt; } if(cb.name) m.name=nameSel;
        if(api.act(m)){ sel=[]; SND.play(); } return; } }
    const ps=e.target.closest('[data-pos]'); if(ps&&S.phase==='insert'&&P&&P.seat===ME){ const L=S.deck.length; const pos=ps.dataset.pos==='rnd'?Math.floor(Math.random()*(L+1)):+ps.dataset.pos; api.act({t:'insert',pos}); return; }
    const t=e.target.closest('[data-t]'); if(t){ tgt=+t.dataset.t; render(S,ME,api); return; }
    const nn=e.target.closest('[data-n]'); if(nn){ nameSel=nn.dataset.n; render(S,ME,api); return; }
    const h=e.target.closest('[data-h]');
    if(h){ const i=+h.dataset.h;
      if(S.phase==='favor'&&P&&P.from===ME){ api.act({t:'give',i}); SND.pick(); return; }
      if(S.phase==='window'&&hand[i]==='nope'&&ME>=0&&S.alive[ME]){ api.act({t:'nope'}); return; }
      if(myTurn){ const k=sel.indexOf(i); if(k>=0) sel.splice(k,1); else { if(sel.length&&hand[sel[0]]!==hand[i]) sel=[i]; else if(sel.length<3) sel.push(i); else sel=[i]; } SND.pick(); render(S,ME,api); return; } }
    const o=e.target.closest('.mo[data-o]'); if(o&&myTurn){ const oi=+o.dataset.o, cb=combo(hand,sel); if(cb&&cb.need&&S.alive[oi]&&S.hand[oi].length){ tgt=oi; render(S,ME,api); } }
  }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView:(S,ME,api)=>{ window.__S=S; tickView(S,ME,api); } };
})();
