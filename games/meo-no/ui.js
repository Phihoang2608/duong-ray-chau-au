/* ===================== BOM LÔNG XÙ — GIAO DIỆN, HIỆU ỨNG, ÂM THANH ===================== */
const MNUI=(()=>{
  let dragPlayed=0, lastBar='', drag=null, suppress=0, root=null, prevCnt=null, lastGid='', lastEv=-1, sel=[], tgt=-1, nameSel='defuse', handKey='', lastTurnKey='', fxq=[], fxBusy=false, scrollL=0, fpsLow=false;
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
    nope:'Hủy 1 lá vừa được đánh (không hủy được Bom Lông Xù, Gỡ Bom). Có thể bị Từ Chối lại.',
    defuse:'Cứu bạn khỏi Bom Lông Xù. Dùng tự động khi rút trúng, rồi bạn giấu Bom Lông Xù lại vào chồng rút.',
    cat:'Bài mèo: đánh 2 hoặc 3 lá giống nhau để lấy bài của người khác.'
  };

  /* ---------------- ÂM THANH ---------------- */
  /* tiếng thật (assets/sfx/meo-*.mp3). Trả về false khi chưa tải xong để dùng tiếng cũ; cùng một tiếng gọi hai lần sát nhau (lúc bấm và lúc máy chủ báo lại) chỉ kêu một lần */
  const keuAt={};
  function keu(n,vol){ const t=Date.now(); if(t-(keuAt[n]||0)<900) return true; if(SFX.sig&&SFX.sig(n,{vol})){ keuAt[n]=t; return true; } return false; }
  const SND={
    play(){ SFX.flip(); },
    draw(){ SFX.draw(); },
    /* tiếng mèo tự tổng hợp: khè, gào, cào, cắn */
    hiss(at,d){ at=at||0; d=d||.5; SFX.noise(d,{vol:.42,freq:5200,type:'highpass',at}); SFX.noise(d,{vol:.3,freq:2800,q:1.4,sweep:6200,at}); },
    yowl(at){ at=at||0; SFX.tone(480,.16,{type:'sawtooth',vol:.15,slide:1020,at}); SFX.tone(1020,.42,{type:'sawtooth',vol:.17,slide:390,at:at+.15}); SFX.tone(1530,.4,{type:'square',vol:.05,slide:600,at:at+.15}); SFX.noise(.5,{vol:.1,freq:2400,q:2,at}); },
    scratch(at){ at=at||0; for(let k=0;k<4;k++){ SFX.noise(.15,{vol:.6,freq:1700,sweep:7600,q:2.6,at:at+k*.1}); SFX.noise(.1,{vol:.28,freq:6200,type:'highpass',at:at+k*.1+.03}); } },
    bite(at){ at=at||0; [0,.14,.3].forEach((d,k)=>{ SFX.noise(.05,{vol:.85-k*.1,freq:950,type:'lowpass',at:at+d}); SFX.tone(190,.07,{type:'square',vol:.2,slide:85,at:at+d}); SFX.noise(.03,{vol:.4,freq:4200,type:'highpass',at:at+d+.02}); }); SFX.tone(98,.5,{type:'sawtooth',vol:.17,slide:72,at}); SFX.noise(.5,{vol:.12,freq:260,type:'lowpass',at}); },
    nope(){ if(SFX.sig&&SFX.sig('nope',{vol:.85})) return; SFX.noise(.07,{vol:.95,freq:1300,type:'lowpass'}); SFX.noise(.04,{vol:.5,freq:5000,type:'highpass'}); SFX.tone(340,.15,{type:'square',vol:.2,slide:300,at:.05}); SFX.tone(200,.36,{type:'sawtooth',vol:.25,slide:105,at:.21}); SFX.tone(100,.36,{type:'square',vol:.1,slide:52,at:.21}); SND.hiss(.12,.4); },
    cancel(){ if(SFX.cue&&SFX.cue('hide'))return; SFX.tone(300,.3,{type:'triangle',vol:.16,slide:120}); },
    bomb(){ if(SFX.cue&&SFX.cue('boom'))return; SFX.noise(.14,{vol:.9,freq:7000,type:'highpass'}); SFX.noise(1.6,{vol:.85,freq:230,type:'lowpass',sweep:46}); SFX.tone(72,1.3,{type:'sawtooth',vol:.3,slide:26}); [0,.2,.4].forEach(a=>SFX.tone(880,.12,{type:'square',vol:.07,at:a})); },
    defuse(){ if(SFX.cue&&SFX.cue('defuse'))return; SFX.noise(.05,{vol:.5,freq:5200,q:6}); SFX.tone(1900,.05,{type:'square',vol:.14,at:.42}); SFX.noise(.05,{vol:.6,freq:6500,type:'highpass',at:.42}); setTimeout(()=>SFX.chime(),620); for(let i=0;i<4;i++) SFX.tone(R(2000,3400),.15,{vol:.05,at:.7+i*.09}); },
    hide(){ if(SFX.cue&&SFX.cue('hide'))return; SFX.tone(300,.18,{type:'triangle',vol:.14,slide:160}); SFX.noise(.1,{vol:.15,freq:1200}); },
    attack(){ if(keu('meo-cao',.9)){ SND.scratch(.35); return; } if(SFX.sig&&SFX.sig('cat-meow',{vol:.85})) return; SND.yowl(0); SND.scratch(.3); SND.hiss(.55,.35); },
    future(){ if(keu('meo-cau',.75)) return; if(SFX.cue&&SFX.cue('magic'))return; [880,1175,1568,2093].forEach((f,i)=>SFX.tone(f,.7,{vol:.09,at:i*.11})); SFX.noise(.9,{vol:.05,freq:900,q:.5,sweep:3000}); },
    shuffle(){ if(SFX.cue&&SFX.cue('shuffle'))return; for(let i=0;i<7;i++) SFX.noise(.07,{vol:.22,freq:2600+i*220,q:1.5,at:i*.07}); },
    skip(){ if(keu('meo-chuon',.7)) return; if(SFX.cue&&SFX.cue('whoosh'))return; SFX.tone(420,.45,{type:'triangle',vol:.15,slide:200}); SFX.tone(630,.3,{type:'sine',vol:.08,at:.1,slide:300}); },
    steal(){ if(keu('meo-chom',.8)){ SND.bite(.5); return; } if(SFX.sig&&SFX.sig('cat-meow',{vol:.8})){ SND.bite(.18); return; } SND.bite(0); SND.hiss(.42,.3); },
    ask(){ if(keu('meo-xin',.75)) return; SFX.tone(620,.12,{type:'sawtooth',vol:.12,slide:900}); SFX.tone(900,.22,{type:'sawtooth',vol:.13,slide:520,at:.11}); },
    out(){ if(keu('meo-thua',.85)) return; if(SFX.cue&&SFX.cue('out'))return; [392,370,349,330].forEach((f,i)=>SFX.tone(f,.45,{type:'triangle',vol:.16,at:i*.22,slide:f*.88})); },
    win(){ if(keu('bai-thang',.85)) return; SFX.fanfare(); setTimeout(()=>SFX.chime(),900); },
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


  /* ---------------- BAY BÀI / XÁO BÀI / RÚT BÀI ---------------- */
  const rectOf=el=>el?el.getBoundingClientRect():null;
  const pileEl=()=>$('.drawp .stack'), discEl=()=>$('.discp .stack');
  const handEl=()=>$('.mnhand');
  function seatEl(i,ME){ return i===ME?handEl():document.querySelector('.seat[data-o="'+i+'"]'); }
  function pt(r){ return r?{x:r.left+r.width/2,y:r.top+r.height/2}:{x:innerWidth/2,y:innerHeight/2}; }
  /* một lá bài bay từ vị trí này sang vị trí kia */
  function fly(html,from,to,o){ o=o||{}; const w=o.w||Math.max(40,Math.min(from?from.width:60,110)); const a=pt(from), b=pt(to);
    const d=document.createElement('div'); d.className='flyc'; d.style.cssText=`--mcw:${w}px;left:${a.x-w/2}px;top:${a.y-w*.7}px`; d.innerHTML=html; document.body.appendChild(d);
    const dx=b.x-a.x, dy=b.y-a.y, s=o.s||1, dur=(o.dur||500)*(lite()?.7:1);
    const an=d.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-30}px) scale(${(1+s)/2+.1}) rotate(${(o.rot||0)/2}deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(${o.rot||0}deg)`,opacity:o.fade?0:1}],{duration:dur,delay:o.delay||0,easing:'cubic-bezier(.3,.7,.3,1)',fill:'both'});
    an.onfinish=()=>{ d.remove(); if(o.done) try{ o.done(); }catch(e){} }; return d; }
  /* hiệu ứng xáo bài: hai nửa chồng bài chen vào nhau */
  function shuffleFx(text,ms){ const cards=Array.from({length:lite()?6:10},(_,k)=>`<i class="${k%2?'r':'l'}" style="--i:${k}">${MNArt.back()}</i>`).join('');
    ov('shufl',`<div class="dimbg soft"></div><div class="rif">${cards}</div><div class="bigtxt sm">XÁO BÀI</div><div class="sub">${text}</div>`,ms); }
  /* hiệu ứng RÚT BÀI: lá bài lật lên giữa màn hình, báo to, rồi bay về tay */
  function drawFx(e,it){ const ME=it.ME, mine=e.seat===ME, api=Table.API, L=lite();
    const p=rectOf(pileEl()), target=mine?rectOf(document.querySelector('.hc.hold')||handEl()):rectOf(seatEl(e.seat,ME));
    if(!mine){ SFX.flip();
      fly(MNArt.back('fl'),p,target,{w:Math.min(64,p?p.width:64),s:.55,dur:650,fade:true});
      ov('mini draw2',`<div class="sub big">${api.esc(it.names[e.seat])} rút 1 lá bài</div>`,L?700:900); return 800; }
    SND.draw(); const dur=L?480:640, w=Math.min(96,Math.max(64,target?target.width:80));
    fly(MNArt.card(e.card),p,target,{w:w,s:1,dur:dur,rot:(Math.random()*10-5),done:holdOff});
    return dur+120; }
  /* lá bài đang bay về tay thì ẩn lá thật trong tay đến khi nó đáp xuống */
  let holdCard=null, holdT=0;
  function holdOff(){ holdCard=null; document.querySelectorAll('.hc.hold').forEach(el=>{ el.classList.remove('hold'); el.classList.add('newc'); }); }
  /* chia bài khi mở ván mới */
  function dealFx(S,ME){ const n=S.seats.length, v=ME>=0?ME:0, p=rectOf(pileEl()); if(!p) return; const rounds=lite()?2:4; let k=0;
    for(let r=0;r<rounds;r++) for(let j=0;j<n;j++){ const o=(v+j)%n; const to=rectOf(seatEl(o,ME>=0?ME:v))||rectOf(handEl());
      fly(MNArt.back('fl'),p,to,{w:Math.min(56,p.width),s:.5,dur:380,delay:k*(lite()?60:75),fade:true,done:null}); k++; }
    setTimeout(()=>SFX.flip(),0); }

  function playEv(it){
    const e=it.e, N=it.names, ME=it.ME, who=i=>i===ME?'Bạn':N[i], poss=i=>i===ME?'của bạn':'của '+N[i], L=lite(), api=Table.API;
    switch(e.k){
      case 'play':{ SND.play(); const from=rectOf(seatEl(e.seat,ME)), to=rectOf(discEl());
        if(from&&to&&e.card&&!(e.seat===ME&&Date.now()-dragPlayed<2500)) fly(MNArt.card(e.card),from,to,{w:Math.min(84,to.width*1.1),s:1,dur:420,rot:(Math.random()*16-8)}); return 420; }
      case 'start':{ SND.shuffle(); shuffleFx('Đang xáo và chia bài…',L?1500:2000); setTimeout(()=>{ try{ dealFx(window.__S,ME); }catch(x){} },L?1100:1500); return L?2300:3200; }
      case 'draw': return drawFx(e,it);
      case 'bomb':{ SND.bomb(); shake(); if(e.saved) setTimeout(()=>keu('meo-ngoi',.5),650);   /* còn Gỡ Bom: ngòi xì xì chờ cắt dây */
        const burst=`<svg class="boom" viewBox="-100 -100 200 200"><path d="${burstPts(12,100,58)}" fill="#ffb703" stroke="#2b1346" stroke-width="5"/><path d="${burstPts(10,78,44)}" fill="#fb8500" stroke="#2b1346" stroke-width="4"/><path d="${burstPts(9,54,32)}" fill="#e63946" stroke="#2b1346" stroke-width="4"/></svg>`;
        ov('bomb',`<div class="flashred"></div>${burst}<div class="bigtxt">BÙM!</div><div class="sub">${who(e.seat)} rút trúng Bom Lông Xù!${e.saved?' Nhưng còn Gỡ Bom...':''}</div>`,L?1500:2100);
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
      case 'shuffle': SND.shuffle(); shuffleFx(e.seat<0?'Chồng rút hết — xáo chồng bỏ làm chồng rút mới':api.esc(who(e.seat))+' xáo chồng rút',L?1500:1900); return L?1500:1900;
      case 'skip': SND.skip(); ov('mini',`<div class="shuf">😴</div><div class="sub">${api.esc(who(e.seat))} bỏ lượt</div>`,L?900:1200); return 700;
      case 'ask': SND.ask(); return 200;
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
    const small=['ask','hide'].includes(it.e.k); if(fxq.length>3&&!['bomb','out','win','defuse','start','draw'].includes(it.e.k)) ms=Math.min(ms,150);
    setTimeout(()=>{ fxBusy=false; if(it.e.k==='draw') holdOff(); runQ(); },small?Math.min(ms,120):ms); }
  function enqueue(S,ME){
    const N=S.seats.map(s=>s.name);
    S.evs.filter(e=>e.n>lastEv).forEach(e=>{ lastEv=Math.max(lastEv,e.n);
      const it={e,names:N,ME,card:e.card?MN.name(e.card):'',cname:e.card?MN.name(e.card):'',peek:null};
      if(e.k==='future'&&S.peek&&S.peek.seat===e.seat) it.peek=S.peek.cards.slice();
      if(e.k==='cancel') it.card=MN.name(e.card);
      if(e.k==='draw'&&e.seat===ME&&e.card){ holdCard=e.card; clearTimeout(holdT); holdT=setTimeout(holdOff,2600); }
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

  /* ---- MỘT MÀN HÌNH: đo phần màn hình còn lại, xếp chồng tay bài cho vừa bề ngang, co nhẹ nếu vẫn thiếu chỗ ---- */
  function fit(){ if(!root) return; const v=root.querySelector('.mnv'); if(!v) return;
    const vh=(window.visualViewport&&window.visualViewport.height)||window.innerHeight;
    const top=root.getBoundingClientRect().top+(window.scrollY||0);
    root.style.setProperty('--mnH',Math.max(260,Math.floor(vh-top))+'px');
    const h=root.querySelector('.mnhand');
    if(h){ const cs=h.querySelectorAll('.hc'), n=cs.length; h.style.removeProperty('--hov');
      if(n>1){ const cw=cs[0].offsetWidth, st=getComputedStyle(h), av=h.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)-2;
        const need=n*cw+(n-1)*7; if(need>av){ const step=Math.max(cw*.42,(av-cw)/(n-1)); h.style.setProperty('--hov',(step-cw).toFixed(1)+'px'); } } }
    v.style.transform=''; v.style.width=''; v.style.height='';
    const cst=getComputedStyle(root), avH=root.clientHeight-parseFloat(cst.paddingTop)-parseFloat(cst.paddingBottom);
    let need=0; const vt=v.getBoundingClientRect().top; [...v.children].forEach(k=>{ if(getComputedStyle(k).position!=='absolute'&&!k.classList.contains('mntable')) need=Math.max(need,k.getBoundingClientRect().bottom-vt); });
    if(need>avH+1&&avH>0){ const z=Math.max(.6,avH/need); v.style.transform='scale('+z.toFixed(4)+')'; v.style.width=(100/z)+'%'; v.style.height=(avH/z)+'px'; } }
  let fitT=0; const refit=()=>{ clearTimeout(fitT); fitT=setTimeout(fit,60); };
  window.addEventListener('resize',refit); window.addEventListener('orientationchange',refit);
  if(window.visualViewport) window.visualViewport.addEventListener('resize',refit);
  function render(S,ME,api){
    MNArt.defs();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="mn"></div>'; root=$('#mn'); root.addEventListener('click',onClick); root.addEventListener('pointerdown',onDown); root.addEventListener('dragstart',e=>e.preventDefault()); }
    let fresh=false; if(S.gid!==lastGid){ lastGid=S.gid; sel=[]; tgt=-1; lastEv=S.evn; fxq=[]; fxBusy=false; handKey=''; lastTurnKey=''; prevCnt=null; holdCard=null; lastBar=''; fresh=true; }
    const v=ME>=0?ME:0, me=S.seats[v], P=S.pending, hand=S.hand[v], iAlive=S.alive[v];
    const myTurn=ME>=0&&iAlive&&S.cur===ME&&S.phase==='play';
    const hk=hand.join(','); if(hk!==handKey){ handKey=hk; sel=[]; }
    sel=sel.filter(i=>i<hand.length);
    const cb=myTurn?combo(hand,sel):null;
    const victims=S.alive.map((a,i)=>a&&i!==v&&S.hand[i].length?i:-1).filter(i=>i>=0);
    if(!(cb&&cb.need&&victims.includes(tgt))) tgt=(cb&&cb.need&&victims.length===1)?victims[0]:(victims.includes(tgt)?tgt:-1);
    const canNope=ME>=0&&MN.canNope(S,ME), ownTop=S.phase==='window'&&ME>=0&&MN.topOwner(S)===ME;
    const giveMode=S.phase==='favor'&&P&&P.from===ME;
    const sc=root?root.querySelector('.mnhand'):null; if(sc) scrollL=sc.scrollLeft;

    const fline=f=>f.seat>=0?`<span class="fd" style="background:${S.seats[f.seat].color||'#888'}">${api.esc(S.seats[f.seat].name.charAt(0).toUpperCase())}</span><span class="ft"><b>${api.esc(S.seats[f.seat].name)}</b> ${api.esc(f.txt)}</span>`:`<span class="fd sys">★</span><span class="ft">${api.esc(f.txt)}</span>`;
    const f0=S.feed[0], bk=S.evn+':'+(f0?f0.txt:''), barNew=bk!==lastBar; lastBar=bk;
    const feed=`<div class="bl big ${barNew?'new':''}">${f0?fline(f0):'<span class="fd sys">★</span><span class="ft">Chào mừng đến bàn Bom Lông Xù!</span>'}</div>${S.feed.slice(1,3).map(f=>`<div class="bl old">${fline(f)}</div>`).join('')}`;
    const nP=S.seats.length, order=[]; for(let k=1;k<nP;k++) order.push((v+k)%nP);
    const tleft=Math.max(0,45-Math.floor((api.now()-S.turnAt)/1000));
    const opps=order.map((o,j)=>{ const p=S.seats[o], P=Oval.pos(nP,j+1), dead=!S.alive[o], turn=S.cur===o&&S.phase!=='over'&&!dead, tg=!!(cb&&cb.need&&victims.includes(o)), n=S.hand[o].length, top=P.y<50;
      const pl=Oval.plate({av:api.avatar(p.name,o)+(dead?'<i class="skull">💀</i>':''), name:p.name, bot:p.bot, l2:dead?'Đã bị loại':n+' lá trên tay', l3:turn?(S.turns>1?'Đang đi · còn '+S.turns+' lượt':'Đang đi'):(dead?'':'Chờ lượt'), turn, tmr:turn?tleft:null, out:dead});
      const extra=`<span class="fan">${dead?'':Array.from({length:Math.min(5,n)},(_,k)=>`<span class="mcb" style="--k:${k}"></span>`).join('')}</span>${tg?'<div class="gv">'+(tgt===o?'Đã chọn':'Chọn người này')+'</div>':''}`;
      return `<div class="seat mo ov-seat ${top?'top':'bot'} ${P.y>=45?'sd':''} ${turn?'turn':''} ${dead?'dead':''} ${tg?'tg':''} ${tgt===o&&tg?'picked':''}" data-o="${o}" style="left:${P.x}%;top:${P.y}%">${top?pl+extra:extra+pl}</div>`; }).join('')
      + (v>=0&&v<nP ? (()=>{ const P=Oval.pos(nP,0), turn=S.cur===v&&S.phase!=='over'&&S.alive[v];
          return `<div class="seat ov-seat bot memo" style="left:${P.x}%;top:${P.y}%">${Oval.plate({av:api.avatar(me.name,v), name:me.name, me:ME>=0, l2:hand.length+' lá trên tay', l3:turn?(S.turns>1?'Lượt của bạn · còn '+S.turns+' lượt':'Lượt của bạn'):(S.alive[v]?'Chờ lượt':'Đã bị loại'), turn, tmr:turn?tleft:null, out:!S.alive[v]})}</div>`; })() : '');

    /* ---- khung trạng thái giữa bàn ---- */
    let stat='';
    if(S.phase==='over'){ stat=`<div class="st win"><h2>🏆 ${api.esc(S.seats[S.winner].name)} sống sót!</h2><p>Người cuối cùng còn lại không bị Bom Lông Xù.</p><button class="mbtn gold" data-a="again">Chơi lại</button></div>`; }
    else if(S.phase==='window'){ const c=P.card, pl=P.count>1?`<div class="mc-x">×${P.count}</div>`:'';
      const eff=P.nopes%2===1?`<b class="bad">Đang bị HỦY</b>`:`<b class="good">Vẫn có hiệu lực</b>`;
      const lab=P.count===1?MN.name(c):(P.count===2?'đôi '+MN.name(c):'bộ ba '+MN.name(c));
      stat=`<div class="st win2"><div class="wc">${MNArt.card(c,{cls:'wcard'})}${pl}</div><div class="wt"><div class="wh">${api.esc(P.seat===ME?'Bạn':S.seats[P.seat].name)} đánh <b>${api.esc(lab)}</b>${P.to>=0?' lên '+api.esc(P.to===ME?'BẠN':S.seats[P.to].name):''}${P.name?' (gọi '+api.esc(MN.name(P.name))+')':''}</div>
        <div class="wn">${P.nopes?`Từ Chối ×${P.nopes} · `:''}${eff} · <span id="mncd">${(Math.min(P.until-P.born,Math.max(0,P.until-api.now()))/1000).toFixed(1)}</span>s</div><div class="bar"><i style="animation-duration:${Math.max(300,P.until-P.born)}ms;animation-delay:-${Math.min(Math.max(0,api.now()-P.born),Math.max(0,P.until-P.born-50))}ms"></i></div>
        ${canNope?`<button class="mbtn red big" data-a="nope">✋ TỪ CHỐI!</button>`:(ME>=0&&iAlive?`<div class="mute">${ownTop?'Không thể Từ Chối lá bạn vừa đánh ra.':'Bạn không có lá Từ Chối.'}</div>`:'')}</div></div>`; }
    else if(S.phase==='favor'){ stat=`<div class="st"><h3>Nhờ vả</h3><p>${P.from===ME?`<b>${api.esc(S.seats[P.to].name)}</b> nhờ bạn. Hãy chọn 1 lá trên tay để đưa.`:`${api.esc(S.seats[P.from].name)} đang chọn 1 lá để đưa cho ${api.esc(P.to===ME?'bạn':S.seats[P.to].name)}…`}</p></div>`; }
    else if(S.phase==='defuse'){ stat=P.seat===ME?`<div class="st alert"><h3>💣 Bom Lông Xù!</h3><p>Dùng Gỡ Bom để cắt dây cứu mạng!</p><div class="mdef">${MNArt.card('defuse',{cls:'wcard'})}</div><button class="mbtn green big" data-a="defuse">✂ Dùng Gỡ Bom</button></div>`:`<div class="st alert"><h3>💣 ${api.esc(S.seats[P.seat].name)} rút trúng Bom Lông Xù!</h3><p>Đang cắt dây…</p></div>`; }
    else if(S.phase==='insert'){ stat=P.seat===ME?`<div class="st"><h3>Giấu Bom Lông Xù lại vào chồng</h3><p>Chọn vị trí (chồng còn ${S.deck.length} lá). Không ai nhìn thấy bạn giấu ở đâu.</p><div class="chips">${chipsPos(S.deck.length).map(([p,t])=>`<button class="mbtn" data-pos="${p}">${t}</button>`).join('')}<button class="mbtn" data-pos="rnd">Ngẫu nhiên</button></div></div>`:`<div class="st"><h3>${api.esc(S.seats[P.seat].name)} đang giấu Bom Lông Xù…</h3></div>`; }
    else { const cn=api.esc(S.seats[S.cur].name);
      const peekBox=S.peek&&S.peek.seat===ME&&S.cur===ME?`<div class="peek"><span>3 lá trên cùng (1 = rút kế tiếp):</span><div class="pk">${S.peek.cards.map(c=>MNArt.card(c,{cls:'tiny'})).join('')}</div></div>`:'';
      stat=`<div class="st ${myTurn?'my':''}"><h3>${myTurn?'🌟 Lượt của BẠN':'Lượt của '+cn}</h3><p>${myTurn?`Đánh bài tuỳ ý rồi <b>rút 1 lá</b> để kết thúc lượt${S.turns>1?` (còn <b>${S.turns}</b> lượt rút)`:''}. <span class="tm" id="mncd"></span>`:`Đang chờ ${cn}… <span class="tm" id="mncd"></span>`}</p>${peekBox}</div>`; }

    /* ---- hành động của tôi ---- */
    let act='';
    if(myTurn){
      let info=cb?(cb.err?`<span class="warn">${api.esc(cb.err)}</span>`:api.esc(cb.txt)):'Chạm để chọn bài (2–3 lá mèo giống nhau để ghép) hoặc KÉO lá bài lên bàn để đánh. Chạm chồng bài để rút.';
      let tp=''; if(cb&&!cb.err&&cb.need) tp=`<div class="chips"><span class="lb">Chọn người:</span>${victims.length?victims.map(o=>`<button class="mbtn ${tgt===o?'pri':''}" data-t="${o}">${api.esc(S.seats[o].name)} (${S.hand[o].length})</button>`).join(''):'<span class="warn">Không ai còn bài để lấy</span>'}</div>`;
      if(cb&&cb.name) tp+=`<div class="chips"><span class="lb">Gọi tên:</span>${MN.NAMEABLE.map(n=>`<button class="mbtn sm ${nameSel===n?'pri':''}" data-n="${n}">${MN.name(n)}</button>`).join('')}</div>`;
      const can=cb&&!cb.err&&(!cb.need||victims.includes(tgt));
      act=`<div class="mnact"><div class="inf ${cb?'':'dflt'}">${info}</div>${tp}<div class="btns">${cb&&!cb.err?`<button class="mbtn pri" data-a="play" ${can?'':'disabled'}>Đánh ${cb.kind==='one'?MN.name(cb.id):(cb.kind==='cat2'?'đôi mèo':'bộ ba mèo')}</button>`:''}<button class="mbtn gold" data-a="draw">Rút bài & kết thúc lượt</button></div></div>`; }
    else if(giveMode) act=`<div class="mnact"><div class="inf">Chạm vào 1 lá trên tay để đưa cho ${api.esc(S.seats[P.to].name)}.</div></div>`;
    else if(!iAlive&&ME>=0) act=`<div class="mnact"><div class="inf">💀 Bạn đã bị loại. Cứ ở lại xem các bạn chơi nhé!</div></div>`;
    else act=`<div class="mnact"><div class="inf ${S.phase==='window'&&canNope?'':'dflt'}">${S.phase==='window'&&canNope?'Chạm lá Từ Chối trên tay hoặc nút đỏ để chặn!':'Chạm vào lá bài để xem công dụng.'}</div></div>`;

    const curCnt={}; const seenCnt={}; const handHtml=hand.map((c,i)=>{ seenCnt[c]=(seenCnt[c]||0)+1; const isNew=prevCnt===null||seenCnt[c]>(prevCnt[c]||0); const lastOf=(c===holdCard&&i===hand.lastIndexOf(c)); const isSel=sel.includes(i); const usable=giveMode||(myTurn&&!['defuse','nope'].includes(c))||(canNope&&c==='nope');
      return `<div class="hc ${lastOf?'hold':(isNew?'newc':'')} ${isSel?'sel':''} ${usable?'ok':'dim'} ${canNope&&c==='nope'?'nopeglow':''}" data-h="${i}" style="--i:${i}">${ME<0&&S.phase!=='over'?MNArt.back():MNArt.card(c)}</div>`; }).join('')||'<div class="mute">Tay bạn đang trống</div>';
    prevCnt=seenCnt;
    const prd=S.disc.length?S.disc[S.disc.length-1]:null;
    Oval.use('meo',{keepBg:true});
    root.innerHTML=`<div class="mnv ${S.phase==='over'?'over':''}">
      <div class="mnbar">${feed}</div>
      <div class="mntable ov-tbl ${myTurn?'myturn':''}">
        <div class="felt"><div class="dz">Thả bài lên bàn để đánh</div>
          <div class="piles">
            <div class="pile drawp ${myTurn?'can':''}" ${myTurn?'data-a="draw"':''}><div class="stack">${MNArt.back('pl')}${MNArt.back('pl p2')}${MNArt.back('pl p3')}</div><em>${S.deck.length}</em><small>Chồng rút</small></div>
            <div class="pile discp"><div class="stack">${prd?MNArt.card(prd,{cls:'pl tiny2'}):'<div class="empty"></div>'}</div><em>${S.disc.length}</em><small>Bỏ</small></div>
          </div></div>
        ${opps}
      </div>
      <div class="mnstat">${stat}</div>
      <div class="mnme ${myTurn?'turn':''} ${!iAlive&&ME>=0?'dead':''}"><div class="mn2">${api.avatar(me.name,v)}<span class="nm">${api.esc(me.name)}</span>${ME>=0?'<em>bạn</em>':''}<span class="hint">${hand.length} lá trên tay</span></div>
        <div class="mnhand ${giveMode?'give':''}">${handHtml}</div></div>
      ${act}
      <p class="senote"><button class="mbtn sm" data-fx="1" type="button">Hiệu ứng: ${fxMode()==='auto'?(lite()?'Tự động (nhẹ)':'Tự động (đầy đủ)'):(fxMode()==='lite'?'Nhẹ':'Đầy đủ')}</button></p></div>`;
    fit();
    const sc2=root.querySelector('.mnhand'); if(sc2) sc2.scrollLeft=scrollL;
    Oval.side(S,ME,api,{rowsTab:'Người chơi', rowsTitle:'Còn '+S.alive.filter(Boolean).length+' người', rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.alive[i]?S.hand[i].length+' lá':'💀', i===ME]), log:S.feed.map(f=>(f.seat>=0&&S.seats[f.seat]?S.seats[f.seat].name+' ':'')+String(f.txt||'').replace(/<[^>]*>/g,''))});
    document.body.classList.toggle('mn-lite',lite());
    if(fresh){ fxq.push({e:{k:'start'},names:S.seats.map(s=>s.name),ME,card:'',cname:'',peek:null}); runQ(); }
    enqueue(S,ME);
    const tk=S.cur+':'+S.turns+':'+S.phase+':'+S.plays;
    if(myTurn&&tk!==lastTurnKey&&S.plays===0&&S.phase==='play') SND.turn();
    lastTurnKey=tk;
  }
  function tickView(S,ME,api){ const el=$('#mncd'); if(!el) return; const t=api.now();
    if(S.phase==='window'&&S.pending) el.textContent=(Math.min(S.pending.until-S.pending.born,Math.max(0,S.pending.until-t))/1000).toFixed(1);
    else if(S.phase!=='over') el.textContent='⏱ '+Math.max(0,45-Math.floor((t-S.turnAt)/1000))+'s';
    if(S.phase!=='over') Oval.tick(Math.max(0,45-Math.floor((t-S.turnAt)/1000))); }

  function onClick(e){ if(Date.now()-suppress<350) return; const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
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
      if(S.phase==='window'&&hand[i]==='nope'&&ME>=0&&S.alive[ME]){ if(MN.canNope(S,ME)) api.act({t:'nope'}); else api.toast('Không thể Từ Chối lá bạn vừa đánh ra.'); return; }
      if(myTurn){ const k=sel.indexOf(i); if(k>=0) sel.splice(k,1); else { if(sel.length&&hand[sel[0]]!==hand[i]) sel=[i]; else if(sel.length<3) sel.push(i); else sel=[i]; } SND.pick(); render(S,ME,api); return; } }
    const o=e.target.closest('.seat[data-o]'); if(o&&myTurn){ const oi=+o.dataset.o, cb=combo(hand,sel); if(cb&&cb.need&&S.alive[oi]&&S.hand[oi].length){ tgt=oi; render(S,ME,api); } }
  }

  /* ---------------- KÉO BÀI LÊN BÀN ---------------- */
  function victimsOf(S,v){ return S.alive.map((a,i)=>a&&i!==v&&S.hand[i].length?i:-1).filter(i=>i>=0); }
  function doPlay(S,ME,api){ const hand=S.hand[ME], cb=combo(hand,sel); if(!cb||cb.err) return false;
    const m={t:'play',idx:sel.slice()}; if(cb.need){ if(tgt<0) return false; m.to=tgt; } if(cb.name) m.name=nameSel;
    if(api.act(m)){ sel=[]; SND.play(); return true; } return false; }
  function onDown(e){ const h=e.target.closest('.hc'); if(!h||(e.pointerType==='mouse'&&e.button>0)) return; const S=window.__S, api=Table.API; if(!S) return; const ME=api.me(); if(ME<0||!S.alive[ME]) return;
    const hand=S.hand[ME], i=+h.dataset.h, c=hand[i], P=S.pending;
    const myTurn=S.cur===ME&&S.phase==='play', give=S.phase==='favor'&&P&&P.from===ME, nope=c==='nope'&&MN.canNope(S,ME);
    if(!(give||nope||(myTurn&&!['defuse','nope'].includes(c)))) return;
    drag={i,c,sx:e.clientX,sy:e.clientY,id:e.pointerId,started:false,el:h,touch:e.pointerType!=='mouse',clone:null};
    window.addEventListener('pointermove',onMove); window.addEventListener('pointerup',onUp); window.addEventListener('pointercancel',onUp); }
  function onMove(e){ if(!drag||e.pointerId!==drag.id) return; const dx=e.clientX-drag.sx, dy=e.clientY-drag.sy;
    if(!drag.started){ const ok=drag.touch?(dy<-12&&Math.abs(dy)>Math.abs(dx)*.8):Math.hypot(dx,dy)>8; if(!ok) return; drag.started=true;
      const r=drag.el.getBoundingClientRect(), d=document.createElement('div'); d.className='dragc'; d.style.cssText=`--mcw:${r.width}px;left:${r.left}px;top:${r.top}px`; d.innerHTML=MNArt.card(drag.c); document.body.appendChild(d); drag.clone=d; drag.el.classList.add('lift');
      document.body.classList.add('mn-drag'); try{ SND.pick(); }catch(x){} }
    if(e.cancelable) e.preventDefault();
    drag.clone.style.transform=`translate(${dx}px,${dy}px) scale(1.15) rotate(${Math.max(-10,Math.min(10,dx*.05))}deg)`;
    const tb=$('.mntable'), r=tb?tb.getBoundingClientRect():null, inn=r&&e.clientX>r.left-10&&e.clientX<r.right+10&&e.clientY>r.top-10&&e.clientY<r.bottom+10;
    if(tb) tb.classList.toggle('hot',!!inn);
    document.querySelectorAll('.seat.over').forEach(x=>x.classList.remove('over')); const s=document.elementFromPoint(e.clientX,e.clientY), se=s&&s.closest&&s.closest('.seat.tg'); if(se) se.classList.add('over'); }
  function onUp(e){ if(!drag||(e.pointerId!==undefined&&e.pointerId!==drag.id)) return; window.removeEventListener('pointermove',onMove); window.removeEventListener('pointerup',onUp); window.removeEventListener('pointercancel',onUp);
    const d=drag; drag=null; document.body.classList.remove('mn-drag'); const tb=$('.mntable'); if(tb) tb.classList.remove('hot'); document.querySelectorAll('.seat.over').forEach(x=>x.classList.remove('over'));
    if(!d.started) return; suppress=Date.now(); d.el.classList.remove('lift');
    const S=window.__S, api=Table.API, ME=api.me(); const back=()=>{ if(d.clone){ d.clone.style.transition='transform .25s,opacity .25s'; d.clone.style.transform='translate(0,0) scale(1)'; d.clone.style.opacity='0'; setTimeout(()=>d.clone.remove(),260); } };
    const r=tb?tb.getBoundingClientRect():null, inn=e.type==='pointerup'&&r&&e.clientX>r.left-10&&e.clientX<r.right+10&&e.clientY>r.top-10&&e.clientY<r.bottom+10;
    if(!S||!inn){ back(); return; }
    const hand=S.hand[ME], P=S.pending, i=d.i, s=document.elementFromPoint(e.clientX,e.clientY), se=s&&s.closest&&s.closest('.seat.tg');
    let ok=false;
    if(S.phase==='favor'&&P&&P.from===ME){ ok=api.act({t:'give',i}); }
    else if(S.phase==='window'&&hand[i]==='nope'){ ok=MN.canNope(S,ME)&&api.act({t:'nope'}); }
    else if(S.phase==='play'&&S.cur===ME){
      if(!sel.includes(i)) sel=[i]; else if(sel.some(k=>hand[k]!==hand[i])) sel=[i];
      const cb=combo(hand,sel), vic=victimsOf(S,ME);
      if(!cb||cb.err){ api.toast(api.esc(cb?cb.err:'Không đánh được lá này.')); }
      else { if(cb.need){ if(se) tgt=+se.dataset.o; else if(vic.length===1) tgt=vic[0]; }
        if(cb.need&&!vic.includes(tgt)){ api.toast('Thả bài lên người bạn muốn chọn, hoặc bấm tên họ.'); }
        else ok=doPlay(S,ME,api); } }
    if(ok&&d.clone){ const cr=d.clone.getBoundingClientRect(), to=rectOf(discEl()); d.clone.remove(); dragPlayed=Date.now(); if(to) fly(MNArt.card(d.c),cr,to,{w:cr.width/1.15,s:.8,dur:320,fade:false}); }
    else back();
    render(S,ME,api); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView:(S,ME,api)=>{ window.__S=S; tickView(S,ME,api); } };
})();
/* toàn màn hình: tự bật khi chạm lần đầu + nút bật tắt trên thanh trên */
(function(){ const de=document.documentElement, can=de.requestFullscreen||de.webkitRequestFullscreen; if(!can) return;
  const fs1=e=>{ if(document.fullscreenElement){ document.removeEventListener('pointerdown',fs1,true); return; } document.removeEventListener('pointerdown',fs1,true); try{ Promise.resolve((de.requestFullscreen||de.webkitRequestFullscreen).call(de)).catch(()=>{}); }catch(err){} };
  document.addEventListener('pointerdown',fs1,true);
  const addBtn=()=>{ const tb=document.querySelector('.tb-top'); if(!tb||document.getElementById('mn-fsbtn')) return;
    const f=document.createElement('button'); f.className='tbtn'; f.id='mn-fsbtn'; f.title='Toàn màn hình';
    const upd=()=>{ f.textContent=document.fullscreenElement?'⤡':'⛶'; }; upd();
    document.addEventListener('fullscreenchange',upd);
    f.onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else (de.requestFullscreen?de.requestFullscreen():de.webkitRequestFullscreen()); };
    const snd=document.getElementById('tb-sound'); if(snd&&snd.parentNode) snd.parentNode.insertBefore(f,snd); else tb.appendChild(f); };
  if(document.readyState!=='loading') setTimeout(addBtn,400); else document.addEventListener('DOMContentLoaded',()=>setTimeout(addBtn,400));
})();
