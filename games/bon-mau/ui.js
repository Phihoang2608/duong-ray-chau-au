/* ===================== UNO — GIAO DIỆN, HIỆU ỨNG, ÂM THANH ===================== */
const BMUI=(()=>{
  let multi=null, root=null, lastGid='', lastEv=-1, fxq=[], fxBusy=false, pick=-1, lastTurnKey='', lastBar='', fpsLow=false, scrollL=0, prevN=null;
  const $=s=>document.querySelector(s), R=(a,b)=>a+Math.random()*(b-a);
  try{ let n=0,t0=performance.now(); const f=t=>{ n++; if(t-t0<900) requestAnimationFrame(f); else fpsLow=(n/((t-t0)/1000))<40; }; requestAnimationFrame(f); }catch(e){}
  /* hiệu ứng: mặc định NHẸ cho máy yếu, ai máy khỏe thì tự bật Đầy đủ */
  function fxMode(){ try{ return localStorage.getItem('bm-fx')||'lite'; }catch(e){ return 'lite'; } }
  function lite(){ return fxMode()!=='full'||fpsLow; }
  const CN=BM.CN;

  /* ---------------- ÂM THANH ---------------- */
  /* tiếng thật (assets/sfx/bm-*.mp3). Trả về false khi chưa tải xong để dùng tiếng cũ; cùng một tiếng gọi hai lần sát nhau (lúc bấm và lúc máy chủ báo lại) chỉ kêu một lần */
  const keuAt={};
  function keu(n,vol){ const t=Date.now(); if(t-(keuAt[n]||0)<900) return true; if(SFX.sig&&SFX.sig(n,{vol})){ keuAt[n]=t; return true; } return false; }
  const SND={
    play(){ SFX.flip(); SFX.tone(520,.06,{type:'triangle',vol:.08,at:.02}); },
    draw(){ SFX.draw(); },
    skip(){ if(keu('bm-cam',.75)) return; SFX.tone(420,.4,{type:'triangle',vol:.16,slide:180}); SFX.tone(640,.25,{type:'sine',vol:.08,at:.08,slide:300}); },
    rev(){ if(keu('bm-dao',.7)) return; SFX.tone(500,.18,{type:'triangle',vol:.14,slide:900}); SFX.tone(900,.2,{type:'triangle',vol:.12,at:.16,slide:420}); },
    d2(){ if(keu('bm-cong2',.8)){ SFX.tone(260,.4,{type:'sawtooth',vol:.08,slide:110,at:.5}); return; } [0,.12].forEach(a=>SFX.noise(.16,{vol:.4,freq:2400,sweep:6800,q:1.2,at:a})); SFX.tone(260,.4,{type:'sawtooth',vol:.1,slide:110}); },
    f4(){ if(keu('bm-cong4',.85)){ SFX.tone(150,.7,{type:'sawtooth',vol:.16,slide:60,at:.7}); return; } [0,.1,.2,.3].forEach(a=>SFX.noise(.14,{vol:.45,freq:2000,sweep:7000,q:1.2,at:a})); SFX.tone(150,.7,{type:'sawtooth',vol:.18,slide:60}); },
    wild(){ if(keu('bm-mau',.65)) return; [523,659,784,1047].forEach((f,i)=>SFX.tone(f,.28,{vol:.12,at:i*.07})); },
    uno(){ if(keu('bm-uno',.95)) return; SFX.tone(880,.12,{type:'square',vol:.12}); SFX.tone(1320,.3,{type:'square',vol:.12,at:.1}); },
    catch(){ if(keu('bm-bat',.6)) return; SFX.tone(220,.3,{type:'sawtooth',vol:.18,slide:90}); SFX.noise(.2,{vol:.4,freq:700,type:'lowpass'}); },
    ch(){ if(keu('bm-thach',.7)) return; SFX.tone(330,.15,{type:'square',vol:.12}); SFX.tone(660,.3,{type:'square',vol:.12,at:.15}); },
    swap(){ SFX.noise(.5,{vol:.25,freq:1500,q:1,sweep:5000}); SFX.pop(); },
    win(){ if(keu('bai-thang',.85)) return; SFX.fanfare(); setTimeout(()=>SFX.chime(),900); },
    turn(){ SFX.turn(); },
    pick(){ SFX.flip(); }
  };

  /* ---------------- HIỆU ỨNG ---------------- */
  function ov(cls,inner,ms){ const d=document.createElement('div'); d.className='bmfx '+cls+(lite()?' lt':''); d.innerHTML=inner;
    /* chữ báo nằm gọn trong mặt bàn, không chạm thanh 'Tới bạn' và bài trên tay khi cửa sổ thấp */
    const kb=/^banner/.test(cls)&&rectOf($('.bmtable')); if(kb&&kb.height>60){ d.classList.add('kb'); d.style.top=kb.top+'px'; d.style.height=kb.height+'px'; d.style.setProperty('--kh',Math.round(kb.height)+'px'); }
    document.body.appendChild(d);
    setTimeout(()=>d.classList.add('out'),Math.max(250,ms-300)); setTimeout(()=>d.remove(),ms); return d; }
  const rectOf=el=>el?el.getBoundingClientRect():null;
  const pt=r=>r?{x:r.left+r.width/2,y:r.top+r.height/2}:{x:innerWidth/2,y:innerHeight/2};
  const seatEl=(i,ME)=>i===ME?$('.bmhand'):document.querySelector('.seat[data-o="'+i+'"]');
  function fly(html,from,to,o){ o=o||{}; const w=o.w||64, a=pt(from), b=pt(to), d=document.createElement('div'); d.className='flyc'; d.style.cssText=`--mcw:${w}px;left:${a.x-w/2}px;top:${a.y-w*.7}px`; d.innerHTML=html; document.body.appendChild(d);
    const dx=b.x-a.x, dy=b.y-a.y, dur=(o.dur||420)*(lite()?.75:1);
    const an=d.animate([{transform:'translate(0,0) scale(.9) rotate(0deg)'},{transform:`translate(${dx}px,${dy}px) scale(${o.s||1}) rotate(${o.rot||0}deg)`,opacity:o.fade?0:1}],{duration:dur,delay:o.delay||0,easing:'cubic-bezier(.3,.7,.3,1)',fill:'both'});
    an.onfinish=()=>d.remove(); return d; }
  const colorHex={r:'#dc4340',y:'#c98a00',g:'#229a61',b:'#2b75d6'};
  function playEv(it){
    const e=it.e, N=it.names, ME=it.ME, who=i=>i===ME?'Bạn':N[i], L=lite(), api=Table.API;
    switch(e.k){
      case 'play':{ SND.play(); const from=rectOf(seatEl(e.seat,ME)), to=rectOf($('.discp .stack'));
        if(from&&to&&e.seat!==ME) fly(BMArt.card(e.card),from,to,{w:Math.min(78,to.width),s:1,dur:380,rot:R(-10,10)});
        if(e.card[0]==='k'){ SND.wild(); ov('mini wildc',`<div class="chip big" style="background:${colorHex[e.color]}">${CN[e.color]}</div><div class="sub">${api.esc(who(e.seat))} chọn màu ${CN[e.color].toLowerCase()}</div>`,L?900:1200); return 600; }
        return 330; }
      case 'draw':{ SND.draw(); const p=rectOf($('.drawp .stack')), to=rectOf(seatEl(e.seat,ME)); const k=Math.min(e.cnt||1,4);
        for(let i=0;i<k;i++) if(p&&to) fly(BMArt.back('fl'),p,to,{w:Math.min(54,p.width),s:.7,dur:340,delay:i*90,fade:e.seat!==ME}); return 250+k*80; }
      case 'pen':{ SND.draw(); const p=rectOf($('.drawp .stack')), to=rectOf(seatEl(e.seat,ME)); const k=Math.min(e.cnt||1,6);
        for(let i=0;i<k;i++) if(p&&to) fly(BMArt.back('fl'),p,to,{w:Math.min(54,p.width),s:.7,dur:340,delay:i*80,fade:e.seat!==ME}); return 300+k*70; }
      case 'skip': SND.skip(); ov('banner skip',`<div class="bt">CẤM LƯỢT</div><div class="sub">${api.esc(who(e.to))} mất lượt!</div>`,L?1000:1400); return 700;
      case 'rev': SND.rev(); ov('banner rev',`<div class="bt">ĐẢO CHIỀU</div>`,L?900:1300); return 650;
      case 'd2': SND.d2(); ov('banner d2',`<div class="bt">+2</div><div class="sub">${api.esc(who(e.to))} ${e.pen>2?'đang bị cộng dồn '+e.pen:'rút 2 lá'}</div>`,L?1000:1400); return 700;
      case 'f4': SND.f4(); ov('banner f4',`<div class="bt">+4</div><div class="sub">${api.esc(who(e.seat))} → ${api.esc(who(e.to))}, màu mới: ${CN[e.color]}</div>`,L?1200:1600); return 800;
      case 'uno': SND.uno(); ov('banner uno',`<div class="bt">UNO!</div><div class="sub">${api.esc(who(e.seat))} ${e.cnt?'còn '+e.cnt+' lá':'sắp hết bài'}</div>`,L?800:1200); return 500;
      case 'forget': SND.catch(); ov('banner catch',`<div class="bt sm">QUÊN HÔ UNO!</div><div class="sub">${api.esc(who(e.seat))} phải rút đủ 7 lá</div>`,L?1300:1800); return 800;
      case 'catch': SND.catch(); ov('banner catch',`<div class="bt sm">BỊ BẮT!</div><div class="sub">${api.esc(who(e.to))} quên hô Uno — phạt rút 2 lá</div>`,L?1200:1600); return 700;
      case 'ch': SND.ch(); ov('banner ch',`<div class="bt sm">${e.ok?'THÁCH THỨC ĐÚNG!':'THÁCH THỨC SAI!'}</div><div class="sub">${e.ok?api.esc(who(e.to))+' đánh +4 sai luật, rút 4 lá':api.esc(who(e.seat))+' rút 6 lá'}</div>`,L?1400:1900); return 900;
      case 'swap': SND.swap(); ov('banner swap',`<div class="bt sm">ĐỔI BÀI</div><div class="sub">${api.esc(who(e.seat))} ⇄ ${api.esc(who(e.to))}</div>`,L?1100:1500); return 700;
      case 'zero': SND.swap(); ov('banner swap',`<div class="bt sm">CHUYỀN BÀI</div><div class="sub">Cả bàn chuyền bài theo chiều chơi</div>`,L?1100:1500); return 700;
      case 'jump': SND.rev(); api.toast(`<b>${api.esc(who(e.seat))}</b> đánh chen ngang!`); return 200;
      case 'win':{ SND.win(); ov('win',`<div class="dimbg"></div><div class="trophy">🏆</div><div class="bt sm">${api.esc(who(e.seat)).toUpperCase()} THẮNG!</div><div class="sub">+${e.pts} điểm${e.match?' — THẮNG CẢ TRẬN!':''}</div>`,L?2600:3600);
        setTimeout(()=>{ try{ FX.confetti(innerWidth/2,innerHeight*.35,L?60:130); if(!L) FX.rain(2.5); }catch(x){} },200); return 800; }
    }
    return 0; }
  function runQ(){ if(fxBusy) return; const it=fxq.shift(); if(!it) return; fxBusy=true; let ms=0; try{ ms=playEv(it)||0; }catch(e){ console.error(e); }
    if(fxq.length>3&&!['win','f4','ch'].includes(it.e.k)) ms=Math.min(ms,120);
    setTimeout(()=>{ fxBusy=false; runQ(); },ms); }
  function enqueue(S,ME){ const N=S.seats.map(s=>s.name);
    S.evs.filter(e=>e.n>lastEv).forEach(e=>{ lastEv=Math.max(lastEv,e.n); if(e.k==='draw'&&e.seat===ME&&false) return; fxq.push({e,names:N,ME}); });
    runQ(); }

  /* ---------------- VỪA MÀN HÌNH + BIỂU CẢM ---------------- */
  let emoOpen=false, seenEmo={};
  function fit(){ if(!root) return; document.body.classList.add('bm-fit');
    const tp=document.querySelector('.tb-top'), th=tp?tp.getBoundingClientRect().height:0;
    root.style.setProperty('--bmh',Math.max(300,Math.round(innerHeight-th))+'px');
    document.documentElement.style.setProperty('--bmh',Math.max(300,Math.round(innerHeight-th))+'px');
    const hd=root.querySelector('.bmhand'); if(!hd) return; const cs=hd.querySelectorAll('.hc'); if(cs.length<2){ hd.style.removeProperty('--ov'); return; }
    const st=getComputedStyle(hd), avail=hd.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight), w=cs[0].offsetWidth, n=cs.length;
    const ov=Math.min(6,(avail-w)/(n-1)-w); hd.style.setProperty('--ov',ov.toFixed(1)+'px'); }
  /* chỗ ngồi tính theo bề rộng lúc vẽ: xoay máy hay kéo cửa sổ qua mốc 640px thì xếp lại ngay, không đợi nước đi sau */
  let veCu=null, rongCu=null; const rong=()=>(root.clientWidth||innerWidth)>640;
  const xepLai=()=>{ if(root&&root.isConnected&&veCu&&document.body.classList.contains('ingame')&&rong()!==rongCu) render(...veCu); fit(); };
  addEventListener('resize',()=>requestAnimationFrame(xepLai)); addEventListener('orientationchange',()=>setTimeout(xepLai,250));

  /* ---------------- VẼ GIAO DIỆN ---------------- */
  function render(S,ME,api){
    BMArt.defs();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="bm"></div>'; root=$('#bm'); root.addEventListener('click',onClick); root.addEventListener('dragstart',e=>e.preventDefault()); }
    veCu=[S,ME,api]; rongCu=rong();
    let fresh=false; if(S.gid!==lastGid){ lastGid=S.gid; lastEv=S.evn; fxq=[]; fxBusy=false; pick=-1; multi=null; lastTurnKey=''; lastBar=''; prevN=null; fresh=true; emoOpen=false; seenEmo={}; }
    const v=ME>=0?ME:0, hand=S.hand[v], n=S.n, top=BM.top(S), P=S.pen;
    const myTurn=ME>=0&&S.phase==='play'&&S.cur===ME;
    const canJump=ME>=0&&S.opt.jump&&S.phase==='play'&&S.cur!==ME&&S.pen===0&&S.drew==null;
    const playable=new Set(myTurn?BM.playable(S,ME):(canJump?hand.map((c,i)=>(!BM.isWild(c)&&c===top)?i:-1).filter(i=>i>=0):[]));
    if(pick>=0&&(!myTurn||!hand[pick]||hand[pick][0]!=='k')) pick=-1;
    if(multi&&(!myTurn||!hand[multi.i]||multi.dup.some(j=>!hand[j]||hand[j][1]!==hand[multi.i][1]))) multi=null;
    const challengeMe=ME>=0&&S.phase==='challenge'&&S.ch.to===ME, swapMe=ME>=0&&S.phase==='swap'&&S.sw.by===ME;
    const catchOn=S.catch&&S.catch.seat!==ME&&ME>=0;

    const bub=o=>{ const em=S.emo&&S.emo[o]; if(!em||api.now()-em.at>3500) return ''; const x=BM.EMO[em.e]||''; return `<div class="ebub ${x.length>3?'tx':''}" data-at="${em.at}">${api.esc(x)}</div>`; };
    const fline=f=>f.seat>=0?`<span class="fd" style="background:${S.seats[f.seat].color||'#888'}">${api.esc(S.seats[f.seat].name.charAt(0).toUpperCase())}</span><span class="ft"><b>${api.esc(S.seats[f.seat].name)}</b>${/^\p{Lu}/u.test(f.txt)?':':''} ${api.esc(f.txt)}</span>`:`<span class="fd sys">★</span><span class="ft">${api.esc(f.txt)}</span>`;
    const f0=S.feed[0], bk=S.evn+':'+(f0?f0.txt:''), barNew=bk!==lastBar; lastBar=bk;
    const feed=`<div class="bl big ${barNew?'new':''}">${f0?fline(f0):'<span class="fd sys">★</span><span class="ft">Chào mừng đến bàn Uno!</span>'}</div>${S.feed.slice(1,3).map(f=>`<div class="bl old">${fline(f)}</div>`).join('')}`;

    /* ---- người chơi khác ---- */
    const opps=[]; for(let k=1;k<n;k++) opps.push((v+k)%n);
    const nOpp=opps.length, wideT=(root.clientWidth||innerWidth)>640;
    const oppHtml=opps.map((o,j)=>{ let px,py; if(wideT&&nOpp>=4){ const x=8+84*j/(nOpp-1), u=(x-50)/42; px=x.toFixed(1); py=(53-39*Math.sqrt(Math.max(0,1-u*u))).toFixed(1); }
        else { const ang=(nOpp===1?90:200-j*(220/(nOpp-1)))*Math.PI/180; px=(50+41*Math.cos(ang)).toFixed(1); py=(53-39*Math.sin(ang)).toFixed(1); } const p=S.seats[o], cnt=S.hand[o].length, turn=S.phase!=='over'&&((S.phase==='play'&&S.cur===o)||(S.phase==='challenge'&&S.ch.to===o)||(S.phase==='swap'&&S.sw.by===o));
      const swapT=swapMe, miss=S.catch&&S.catch.seat===o, one=cnt===1;
      return `<div class="seat mo ${py<40?'dn':''} ${turn?'turn':''} ${swapT?'tg':''} ${miss?'miss':''} ${S.winner===o?'won':''}" data-o="${o}" ${miss&&catchOn?'data-a="catch"':''} ${swapT?`data-s="${o}"`:''} style="--sc:${p.color||'#888'};left:${px}%;top:${py}%">
        <div class="avw">${api.avatar(p.name,o)}</div><div class="sn">${api.esc(p.name)}${p.bot?' <em>máy</em>':''}</div>
        <div class="sh"><span class="fan">${Array.from({length:Math.min(5,cnt)},(_,k)=>`<span class="mcb" style="--k:${k}"></span>`).join('')}</span><b class="cnt">${cnt}</b></div>
        ${one?`<div class="unob ${miss?'bad':''}">${miss?'CHƯA HÔ!':'UNO!'}</div>`:''}${S.total[o]?`<div class="pt">${S.total[o]} đ</div>`:''}
        ${turn?'<div class="turnmark">'+(S.phase==='play'&&S.drew!=null?'ĐANG CHỌN':'ĐANG ĐI')+'</div>':''}${miss&&catchOn?'<div class="gv red">BẮT!</div>':''}${bub(o)}</div>`; }).join('');

    /* ---- giữa bàn ---- */
    const dirTxt=S.dir===1?'↻ Chiều thuận':'↺ Chiều ngược';
    const table=`<div class="bmtable c-${S.color} ${myTurn?'myturn':''}"><div class="felt"></div>${oppHtml}
      <div class="tcen"><div class="piles">
        <div class="pile drawp ${myTurn&&S.drew==null?'can':''} ${myTurn&&S.drew==null&&(!playable.size||P>0)?'nen':''}" ${myTurn&&S.drew==null?'data-a="draw"':''}><div class="stack">${BMArt.back('pl')}${BMArt.back('pl p2')}${BMArt.back('pl p3')}</div><em>${S.deck.length}</em><small>${P>0&&myTurn?'Rút '+P+' lá':'Chồng rút'}</small></div>
        <div class="pile discp"><div class="ringc c-${S.color}"><div class="stack">${BMArt.card(top,{cls:'pl'})}</div></div>${P>0?`<span class="penb">+${P}</span>`:''}<small>${BMArt.dot(S.color)} ${CN[S.color]}</small></div>
      </div><div class="dirb">${dirTxt}</div></div></div>`;

    /* ---- trạng thái ---- */
    let stat='';
    if(S.phase==='over'){ const w=S.seats[S.winner];
      const rows=S.seats.map((s,i)=>({n:s.name,t:S.total[i]||0,c:s.color,i})).sort((a,b)=>b.t-a.t);
      stat=`<div class="st win"><h2>🏆 ${api.esc(w.name)} thắng ván!</h2><p>Nhận <b>${S.pts}</b> điểm từ bài còn lại trên tay các đối thủ.</p>${S.opt.target?`<div class="sc">${rows.map(r=>`<div class="scr"><span class="fd" style="background:${r.c||'#888'}">${api.esc(r.n.charAt(0).toUpperCase())}</span><span>${api.esc(r.n)}</span><b>${r.t}</b></div>`).join('')}</div><p>${S.matchOver?'Có người đạt '+S.opt.target+' điểm — kết thúc trận!':'Ai đạt '+S.opt.target+' điểm trước thì thắng cả trận.'}</p>`:''}<button class="mbtn gold" data-a="again">${S.matchOver?'Trận mới':'Ván tiếp theo'}</button></div>`; }
    else if(S.phase==='challenge'){ const C=S.ch, by=S.seats[C.by].name;
      stat=challengeMe?`<div class="st alert"><h3>${api.esc(by)} đánh +4, đổi sang màu ${CN[S.color].toLowerCase()}</h3><p>Nếu bạn nghi ${api.esc(by)} còn lá màu <b>${CN[C.color].toLowerCase()}</b> mà vẫn đánh +4 thì thách thức.<br>Đúng: họ rút 4 lá. Sai: bạn rút 6 lá và mất lượt.</p><div class="btns"><button class="mbtn red big" data-a="challenge">Thách thức!</button><button class="mbtn big" data-a="accept">Chấp nhận ${S.opt.stack?'':'(rút 4 lá)'}</button></div></div>`
        :`<div class="st alert"><h3>${api.esc(by)} đánh +4</h3><p>${api.esc(S.seats[C.to].name)} đang quyết định có thách thức không…</p></div>`; }
    else if(S.phase==='swap'){ stat=swapMe?`<div class="st my"><h3>Đánh 7: chạm người muốn đổi bài</h3><p></p></div>`:`<div class="st"><h3>${api.esc(S.seats[S.sw.by].name)} đang chọn người đổi bài…</h3></div>`; }
    else { const cn=api.esc(S.seats[S.cur].name);
      let body; if(myTurn){ if(P>0) body=`Bạn đang bị cộng dồn <b>+${P}</b>. Đánh ${S.penKind==='D'?'+2':'+4'} để chuyển tiếp, hoặc chạm chồng rút để rút ${P} lá.`;
        else if(S.drew!=null) body=``;
        else body=``; }
      else body='';
      stat=`<div class="st ${myTurn?'my':''} ${(myTurn&&P>0)?'keep':''}"><h3>${!myTurn?'Đợi '+cn+'…':pick>=0?'Chọn màu mới':multi?'Đánh 1 lá hay cả '+(1+multi.dup.length)+' lá số '+hand[multi.i][1]+'?':(hand.length<=2&&!S.said[ME]&&P===0&&playable.size)?'Bấm UNO! rồi mới đánh nhé':P>0?'Bạn đang bị +'+P:S.drew!=null?'Đánh lá vừa rút, hoặc bỏ lượt':playable.size?'Tới bạn: đánh '+CN[S.color].toLowerCase()+(BM.isNum(top)?' hoặc số '+top[1]:BM.isWild(top)?'':' hoặc lá cùng ký hiệu'):'Không có lá hợp, rút một lá nhé'} <span class="tm" id="bmcd"></span></h3><p>${body}</p></div>`; }

    /* ---- nút hành động ---- */
    let act='';
    const btns=[];
    if(ME>=0&&S.phase!=='over'&&hand.length<=2&&!S.said[ME]) btns.push(`<button class="mbtn uno ${S.catch&&S.catch.seat===ME?'urgent':''}" data-a="uno">UNO!</button>`);
    if(myTurn&&S.drew==null&&S.pen===0) btns.push(`<button class="mbtn gold" data-a="draw">Rút bài</button>`);
    if(myTurn&&S.drew!=null) btns.push(`<button class="mbtn" data-a="pass">Bỏ lượt</button>`);
    if(myTurn&&P>0) btns.push(`<button class="mbtn red" data-a="draw">Rút ${P} lá</button>`);
    if(catchOn) btns.push(`<button class="mbtn red urgent" data-a="catch">Bắt ${api.esc(S.seats[S.catch.seat].name)} quên hô UNO!</button>`);
    let info=''; if(pick>=0) info=`<div class="chips mau">${BM.COLORS.map(c=>`<button class="mbtn colb c-${c}" data-c="${c}">${CN[c]}</button>`).join('')}<button class="mbtn sm" data-c="x">Hủy</button></div>`;
    else if(multi){ const cs=[...new Set(multi.dup.map(j=>hand[j][0]))], n1=1+multi.dup.length;
      info=`<div class="chips mau ${cs.length>2?'nhieu':''}"><button class="mbtn gold" data-m="1" aria-label="Đánh 1 lá"><span class="ca">Đánh </span>1 lá</button>${cs.map(c=>`<button class="mbtn colb c-${c}" data-m="${c}" aria-label="Đánh cả ${n1} lá, màu trên cùng ${CN[c].toLowerCase()}"><span class="ca">Cả </span>${n1} ${BMArt.dot(c)}</button>`).join('')}<button class="mbtn sm" data-m="x">Hủy</button></div>`; }
        else if(canJump) info=`<div class="inf">Đang bật <b>đánh chen ngang</b>: có lá giống hệt lá trên bàn thì chạm để đánh ngay!</div>`;
    act=`<div class="bmact">${info}${pick>=0||multi?'':`<div class="btns">${btns.join('')}</div>`}</div>`;

    /* ---- bài trên tay ---- */
    const seen={}; const handHtml=hand.map((c,i)=>{ seen[c]=(seen[c]||0)+1; const isNew=prevN!==null&&seen[c]>(prevN[c]||0); const ok=playable.has(i);
      return `<div class="hc ${isNew?'newc':''} ${ok?'ok':(myTurn||canJump?'dim':'')} ${(pick===i||(multi&&multi.i===i))?'sel':''}" data-h="${i}" style="--i:${i}">${ME<0&&S.phase!=='over'?BMArt.back():BMArt.card(c)}</div>`; }).join('')||'<div class="mute">Tay bạn đang trống</div>';
    prevN=seen;
    const me=S.seats[v];
    root.innerHTML=`<div class="bmv ${S.phase==='over'?'over':''}">
      <div class="bmbar">${feed}</div>
      ${table}
      <div class="bmstat">${stat}</div>
      <div class="bmme ${myTurn?'turn':''}"><div class="bm2">${api.avatar(me.name,v)}<span class="nm">${api.esc(me.name)}</span>${ME>=0?'<em>bạn</em>':''}${S.total[v]?`<span class="pt me">${S.total[v]} đ</span>`:''}<span class="hint">${hand.length} lá</span><span class="sp"></span>${ME>=0?'<button class="emob" data-e="tog" type="button" title="Biểu cảm">😊</button>':''}<button class="emob" data-fx="1" type="button" title="Hiệu ứng: ${fxMode()==='full'?'đầy đủ':'nhẹ'}">${fxMode()==='full'?'✨':'🌙'}</button><span class="tc-o"></span></div>${bub(v)}${emoOpen&&ME>=0?`<div class="emop"><div class="eg">${BM.EMO.slice(0,10).map((x,k)=>`<button type="button" data-e="${k}">${x}</button>`).join('')}</div><div class="et">${BM.EMO.slice(10).map((x,k)=>`<button type="button" data-e="${k+10}">${api.esc(x)}</button>`).join('')}</div></div>`:''}
        <div class="bmhand ${hand.length>9?'tight':''}">${handHtml}</div></div>
      ${act}</div>`;
    const sc2=root.querySelector('.bmhand'); if(sc2) sc2.scrollLeft=scrollL;
    document.body.classList.toggle('bm-lite',lite());
    fit(); if(window.PBG&&PBG.pet) PBG.pet.dat();
    Object.keys(S.emo||{}).forEach(k=>{ const em=S.emo[k]; if((seenEmo[k]||0)<em.n){ seenEmo[k]=em.n; if(+k!==ME&&api.now()-em.at<3000){ try{ SFX.tone(660,.08,{type:'sine',vol:.09}); SFX.tone(880,.1,{type:'sine',vol:.08,at:.07}); }catch(x){} } } });
    if(fresh){ SFX.flip(); setTimeout(()=>SFX.draw(),180); }
    enqueue(S,ME);
    const tk=S.cur+':'+S.phase+':'+(S.drew!=null)+':'+S.evn;
    if(myTurn&&tk!==lastTurnKey&&S.drew==null) SND.turn();
    lastTurnKey=tk;
  }
  function tickView(S,ME,api){ document.querySelectorAll('.ebub').forEach(b=>{ if(api.now()-(+b.dataset.at)>3500) b.remove(); }); const el=$('#bmcd'); if(!el||S.phase==='over') return; el.textContent=' · '+Math.max(0,40-Math.floor((api.now()-S.turnAt)/1000))+'s'; }

  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const sc=root.querySelector('.bmhand'); if(sc) scrollL=sc.scrollLeft;
    const eb=e.target.closest('[data-e]');
    if(eb){ const v=eb.dataset.e; if(v==='tog'){ emoOpen=!emoOpen; render(S,ME,api); return; } emoOpen=false; if(ME>=0&&api.act({t:'emo',e:+v})){} else render(S,ME,api); return; }
    if(emoOpen){ emoOpen=false; const pp=root.querySelector('.emop'); if(pp) pp.remove(); }
    const fb=e.target.closest('[data-fx]'); if(fb){ try{ localStorage.setItem('bm-fx',fxMode()==='full'?'lite':'full'); }catch(x){} render(S,ME,api); return; }
    const hand=ME>=0?S.hand[ME]:[];
    const sw=e.target.closest('[data-s]'); if(sw&&S.phase==='swap'&&S.sw.by===ME){ api.act({t:'swap',to:+sw.dataset.s}); return; }
    const mb=e.target.closest('[data-m]'); if(mb&&multi){ const m=multi, v=mb.dataset.m; multi=null;
      if(v==='x'){ render(S,ME,api); return; }
      if(v==='1'){ if(api.act({t:'play',i:m.i})) SND.play(); return; }
      const dup=m.dup.slice().sort((x,y)=>(hand[x][0]===v?1:0)-(hand[y][0]===v?1:0));
      if(api.act({t:'play',i:m.i,more:dup})) SND.play(); return; }
    const cb=e.target.closest('[data-c]'); if(cb&&pick>=0){ if(cb.dataset.c==='x'){ pick=-1; render(S,ME,api); return; }
      const i=pick; pick=-1; if(api.act({t:'play',i,color:cb.dataset.c})) SND.play(); return; }
    const b=e.target.closest('[data-a]');
    if(b&&!b.disabled){ const a=b.dataset.a;
      if(a==='again'){ api.rematch(); return; }
      if(ME<0) return;
      if(a==='draw'){ pick=-1; if(api.act({t:'draw'})) SND.pick(); return; }
      if(a==='pass'){ api.act({t:'pass'}); return; }
      if(a==='uno'){ if(api.act({t:'uno'})) SND.uno(); return; }
      if(a==='catch'){ api.act({t:'catch'}); return; }
      if(a==='accept'){ api.act({t:'accept'}); return; }
      if(a==='challenge'){ api.act({t:'challenge'}); return; } }
    const h=e.target.closest('[data-h]');
    if(h&&ME>=0&&S.phase==='play'){ const i=+h.dataset.h, c=hand[i], myTurn=S.cur===ME;
      if(myTurn){
        if(!BM.playable(S,ME).includes(i)){ SFX.error(); api.toast(S.pen>0?`Đang bị cộng dồn: chỉ đánh được ${S.penKind==='D'?'+2':'+4'} hoặc rút ${S.pen} lá.`:S.drew!=null?'Chỉ đánh được lá vừa rút, hoặc bấm Bỏ lượt.':`Lá này chưa đánh được: cần màu ${CN[S.color].toLowerCase()} hoặc cùng số/ký hiệu.`); return; }
        if(c[0]==='k'){ pick=pick===i?-1:i; SND.pick(); render(S,ME,api); return; }
        if(S.opt.multi&&BM.isNum(c)&&!(S.opt.seven&&(c[1]==='7'||c[1]==='0'))&&S.pen===0&&S.drew==null){
          const dup=hand.map((x,j)=>j!==i&&x[1]===c[1]&&!BM.isWild(x)?j:-1).filter(j=>j>=0);
          if(dup.length){ multi={i,dup}; SND.pick(); render(S,ME,api); return; } }
        if(api.act({t:'play',i})) SND.play(); return; }
      if(S.opt.jump&&S.pen===0&&S.drew==null&&!BM.isWild(c)&&c===BM.top(S)){ if(api.act({t:'play',i})) SND.play(); return; }
      api.toast('Chưa đến lượt bạn.'); }
  }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView:(S,ME,api)=>{ window.__S=S; tickView(S,ME,api); } };
})();
