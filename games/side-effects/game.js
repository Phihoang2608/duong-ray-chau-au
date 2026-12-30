/* ===================== SIDE EFFECTS — PHÒNG KHÁM TÂM TRÍ (luật chơi) ===================== */
/* Mỗi người có một "Tâm trí" (psyche) gồm các rối loạn. Ai điều trị hết rối loạn của mình trước thì thắng.
   Lá bài: 'd:x' rối loạn, 'r:x' thuốc của rối loạn x, 't' chữa lành, 'e' cơn kích phát. */
const SE_DIS={
  madness:   {n:'Điên loạn',          drug:'trị điên loạn',   cause:['tremors'],                          ep:['Người bị nhắm phải','bỏ hết thuốc đang dùng'],  epS:'Bỏ hết thuốc đang dùng',          icon:'🌀', c:'#d4504a'},
  despair:   {n:'Suy nghĩ tự tử',     drug:'trị suy nghĩ tự tử',   cause:['madness'],                          ep:['Người bị nhắm phải','bỏ cả bài trên tay'],       epS:'Bỏ cả bài trên tay',               icon:'🌧️', c:'#a8a8a8'},
  depression:{n:'Trầm cảm',           drug:'trị trầm cảm', cause:['despair','impotence','anorexia'],   ep:['Người bị nhắm','nghỉ 1 lượt'],                   epS:'Nghỉ 1 lượt',                       icon:'🌑', c:'#5b86c9'},
  tremors:   {n:'Chứng run',          drug:'trị chứng run',  cause:['gambling','depression','madness'],  ep:['Bỏ 3 lá trong 5 giây,','không kịp thì bỏ hết'],  epS:'Bỏ 3 lá trong 5 giây, không kịp thì bỏ hết', icon:'✋', c:'#6fb2c4'},
  gambling:  {n:'Nghiện cờ bạc',      drug:'trị nghiện cờ bạc',  cause:['impotence'],                        ep:['Người đánh rút ngẫu','nhiên 3 lá trên tay bạn'], epS:'Kẻ tấn công rút ngẫu nhiên 3 lá của bạn', icon:'🎲', c:'#5fbf6a'},
  anxiety:   {n:'Rối loạn lo âu',     drug:'trị rối loạn lo âu',   cause:['despair','depression','madness'],  ep:['Lộ bài cho người đánh,','họ lấy đi 1 lá'],       epS:'Lộ bài, kẻ tấn công lấy 1 lá',    icon:'👁️', c:'#e0b030'},
  impotence: {n:'Liệt dương',         drug:'trị liệt dương',   cause:['anxiety'],                          ep:['Không được đánh bài','trong 1 lượt'],            epS:'Không được đánh bài 1 lượt',        icon:'🥀', c:'#f08a3a'},
  anorexia:  {n:'Chán ăn',            drug:null,       cause:[],                                   ep:['Không được rút bài','trong 1 lượt'],             epS:'Không được rút bài 1 lượt',         icon:'🍽️', c:'#a274c8'}
};
const SE_KEYS=Object.keys(SE_DIS);
const SE_TREM_MS=5000;
const SE={
  D:SE_DIS, K:SE_KEYS,
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
  mkDeck(){ const d=[];
    SE_KEYS.forEach(k=>{ for(let i=0;i<5;i++) d.push('d:'+k); if(SE_DIS[k].drug) for(let i=0;i<3;i++) d.push('r:'+k); });
    for(let i=0;i<12;i++) d.push('t'); for(let i=0;i<16;i++) d.push('e'); return SE.shuffle(d); },
  kind(c){ return c[0]; }, key(c){ return c.slice(2); },
  newGame(seats,t){
    const n=seats.length, deck=SE.mkDeck(), per=n>=6?3:4;
    const S={ gid:Math.random().toString(36).slice(2), seats:seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl})),
      n, deck, disc:[], hand:seats.map(()=>[]), psy:seats.map(()=>[]), cur:0, plays:0, phase:'turn', winner:-1, pending:null,
      skip:seats.map(()=>({sit:false,noPlay:false,noDraw:false})), noPlayNow:false, noDrawNow:false, ev:{n:0}, feed:[], log:[], turnAt:t };
    for(let s=0;s<n;s++){ while(S.psy[s].length<per){ const i=S.deck.findIndex(c=>c[0]==='d'&&!S.psy[s].some(p=>p.d===SE.key(c))); if(i<0) break; const c=S.deck.splice(i,1)[0]; S.psy[s].push({d:SE.key(c),tr:false}); } }
    for(let s=0;s<n;s++) for(let k=0;k<4;k++) S.hand[s].push(S.deck.pop());
    SE.say(S,-1,'Mỗi người bắt đầu với '+per+' rối loạn. Ai điều trị hết trước sẽ thắng!');
    SE.startTurn(S,t,true); return S;
  },
  say(S,seat,txt){ S.feed.unshift({seat,txt,n:(S.feed.length?S.feed[0].n:0)+1}); if(S.feed.length>8) S.feed.length=8; S.log.unshift((seat>=0?S.seats[seat].name+' ':'')+txt); if(S.log.length>30) S.log.length=30; },
  event(S,k,o){ S.ev=Object.assign({n:(S.ev.n||0)+1,k},o); },
  draw(S,seat,cnt){ let got=0; for(let i=0;i<cnt;i++){ if(!S.deck.length){ if(!S.disc.length) break; S.deck=SE.shuffle(S.disc); S.disc=[]; } S.hand[seat].push(S.deck.pop()); got++; } return got; },
  startTurn(S,t,first){
    let guard=0;
    while(guard++<S.n+1){
      const p=S.skip[S.cur];
      if(p.sit){ p.sit=false; SE.say(S,S.cur,'phải nghỉ lượt này (Trầm cảm).'); S.cur=(S.cur+1)%S.n; continue; }
      break;
    }
    const p=S.skip[S.cur]; S.plays=0; S.phase='turn'; S.turnAt=t; S.noPlayNow=false; S.noDrawNow=false;
    if(p.noDraw){ p.noDraw=false; S.noDrawNow=true; SE.say(S,S.cur,'không được rút bài lượt này (Chán ăn).'); } else SE.draw(S,S.cur,2);
    if(p.noPlay){ p.noPlay=false; S.noPlayNow=true; SE.say(S,S.cur,'không được đánh bài lượt này (Liệt dương).'); }
  },
  untreated(S,s){ return S.psy[s].filter(p=>!p.tr).length; },
  checkWin(S){ for(let s=0;s<S.n;s++) if(S.psy[s].every(p=>p.tr)){ S.winner=s; S.phase='over'; S.pending=null; SE.say(S,s,'đã điều trị hết mọi rối loạn — CHIẾN THẮNG!'); return true; } return false; },
  discard(S,c){ S.disc.push(c); },
  canGive(S,from,to,dk){ if(to===from||to<0||to>=S.n) return false; if(S.psy[to].some(p=>p.d===dk)) return false; return S.psy[to].some(p=>p.tr && SE_DIS[p.d].cause.includes(dk)); },
  endTurn(S,t){
    if(S.hand[S.cur].length>6){ S.phase='discard'; S.turnAt=t; return; }
    S.cur=(S.cur+1)%S.n; SE.startTurn(S,t);
  },
  afterPlay(S,t){ S.plays++; if(SE.checkWin(S)) return; if(!S.pending && S.plays>=2) SE.endTurn(S,t); },
  apply(S,seat,a,t){
    if(S.phase==='over') return false;
    const P=S.pending;
    if(P){
      if(P.seat!==seat) return false;
      if(P.type==='tremor'){ if(a.t!=='trem') return false; const i=a.i|0; if(!(i>=0&&i<S.hand[seat].length)) return false;
        SE.discard(S,S.hand[seat].splice(i,1)[0]); P.left--; if(P.left<=0||!S.hand[seat].length){ S.pending=null; SE.say(S,seat,'đã bỏ đủ bài.'); if(S.plays>=2) SE.endTurn(S,t); } return true; }
      if(P.type==='anx'){ const tg=P.target;
        if(a.t==='anxSkip'){ S.pending=null; SE.say(S,seat,'không lấy lá nào.'); if(S.plays>=2) SE.endTurn(S,t); return true; }
        if(a.t!=='anxTake') return false; const i=a.i|0; if(!(i>=0&&i<S.hand[tg].length)) return false;
        S.hand[seat].push(S.hand[tg].splice(i,1)[0]); S.pending=null; SE.say(S,seat,'lấy 1 lá bài của '+S.seats[tg].name+'.'); SE.event(S,'steal',{seat,to:tg});
        if(S.plays>=2) SE.endTurn(S,t); return true; }
      return false;
    }
    if(seat!==S.cur) return false;
    const hand=S.hand[seat];
    if(S.phase==='discard'){ if(a.t!=='discard') return false; const i=a.i|0; if(!(i>=0&&i<hand.length)) return false; SE.discard(S,hand.splice(i,1)[0]);
      if(hand.length<=6){ S.cur=(S.cur+1)%S.n; SE.startTurn(S,t); } return true; }
    if(a.t==='end'){ SE.say(S,seat,'kết thúc lượt.'); SE.endTurn(S,t); return true; }
    if(S.noPlayNow || S.plays>=2) return false;
    const i=a.i|0; if(!(i>=0&&i<hand.length)) return false; const c=hand[i], kd=SE.kind(c), key=SE.key(c);
    if(a.t==='drug'){ if(kd!=='r') return false; const pi=S.psy[seat].findIndex(p=>p.d===key&&!p.tr); if(pi<0) return false;
      hand.splice(i,1); SE.discard(S,c); S.psy[seat][pi].tr=true; SE.say(S,seat,'uống thuốc '+SE_DIS[key].drug+' để điều trị '+SE_DIS[key].n+'.'); SE.event(S,'drug',{seat,d:key}); SE.afterPlay(S,t); return true; }
    if(a.t==='therapy'){ if(kd!=='t') return false; const pi=a.slot|0, e=S.psy[seat][pi]; if(!e||e.tr||e.d==='tremors') return false;
      hand.splice(i,1); SE.discard(S,c); S.psy[seat].splice(pi,1); SE.say(S,seat,'đi trị liệu và chữa khỏi '+SE_DIS[e.d].n+'.'); SE.event(S,'ther',{seat,d:e.d}); SE.afterPlay(S,t); return true; }
    if(a.t==='give'){ if(kd!=='d') return false; const to=a.to|0; if(!SE.canGive(S,seat,to,key)) return false;
      hand.splice(i,1); S.psy[to].push({d:key,tr:false}); SE.say(S,seat,'gieo '+SE_DIS[key].n+' cho '+S.seats[to].name+'!'); SE.event(S,'give',{seat,to,d:key}); SE.afterPlay(S,t); return true; }
    if(a.t==='epi'){ if(kd!=='e') return false; const to=a.to|0, pi=a.slot|0; if(to===seat||to<0||to>=S.n) return false; const e=S.psy[to][pi]; if(!e||e.tr) return false;
      hand.splice(i,1); SE.discard(S,c); const dk=e.d; SE.say(S,seat,'kích hoạt cơn '+SE_DIS[dk].n+' của '+S.seats[to].name+'!');
      SE.event(S,'epi',{seat,to,d:dk,slot:pi}); SE.punish(S,seat,to,dk,t); SE.afterPlay(S,t); return true; }
    return false;
  },
  punish(S,seat,to,dk,t){
    const th=S.hand[to];
    if(dk==='madness'){ let n=0; S.psy[to].forEach(p=>{ if(p.tr){ p.tr=false; SE.discard(S,'r:'+p.d); n++; } }); SE.say(S,to,n?'mất hết '+n+' loại thuốc đang dùng!':'không có thuốc nào để mất.'); }
    else if(dk==='despair'){ const n=th.length; th.splice(0).forEach(c=>SE.discard(S,c)); SE.say(S,to,n?'phải bỏ cả '+n+' lá bài trên tay!':'bị Suy nghĩ tự tử nhưng tay đã trống'); }
    else if(dk==='depression'){ S.skip[to].sit=true; SE.say(S,to,'sẽ phải nghỉ 1 lượt.'); }
    else if(dk==='tremors'){ if(th.length>0){ S.pending={type:'tremor',seat:to,left:Math.min(3,th.length),until:t+SE_TREM_MS}; S.turnAt=t; SE.say(S,to,'run lên! Phải bỏ 3 lá trong 5 giây!'); } }
    else if(dk==='gambling'){ let n=0; for(let i=0;i<3&&th.length;i++){ const j=Math.floor(Math.random()*th.length); S.hand[seat].push(th.splice(j,1)[0]); n++; } SE.say(S,seat,'rút '+n+' lá ngẫu nhiên từ tay '+S.seats[to].name+'.'); }
    else if(dk==='anxiety'){ if(th.length>0){ S.pending={type:'anx',seat,target:to}; S.turnAt=t; SE.say(S,to,'hoảng loạn lật hết bài cho '+S.seats[seat].name+' xem!'); } }
    else if(dk==='impotence'){ S.skip[to].noPlay=true; SE.say(S,to,'sẽ không được đánh bài lượt tới.'); }
    else if(dk==='anorexia'){ S.skip[to].noDraw=true; SE.say(S,to,'sẽ không được rút bài lượt tới.'); }
  },
  tick(S,t){
    const P=S.pending; if(P&&P.type==='tremor'&&t>P.until){ const h=S.hand[P.seat]; const n=h.length; h.splice(0).forEach(c=>SE.discard(S,c)); S.pending=null; SE.say(S,P.seat,'không kịp bỏ 3 lá — mất hết '+n+' lá bài!'); if(S.plays>=2) SE.endTurn(S,t); return true; }
    return false; },
  whoActs(S){ if(S.phase==='over') return []; if(S.pending) return [S.pending.seat]; return [S.cur]; },

  /* ---------- Máy ---------- */
  cardValue(S,seat,c){ const k=SE.kind(c), key=SE.key(c); const my=S.psy[seat];
    if(k==='r') return my.some(p=>p.d===key&&!p.tr)?100:20;
    if(k==='t') return 70; if(k==='e') return 60;
    if(k==='d'){ const ok=S.psy.some((_,o)=>o!==seat&&SE.canGive(S,seat,o,key)); return ok?55:(my.some(p=>p.d===key)?1:5); }
    return 0; },
  botAction(S,seat,t){
    const P=S.pending, h=S.hand[seat], lvl=S.seats[seat].lvl||'med', noise=lvl==='easy'?60:lvl==='hard'?0:15;
    if(P){ if(P.seat!==seat) return null;
      if(P.type==='tremor'){ const idx=h.map((c,i)=>[SE.cardValue(S,seat,c),i]).sort((a,b)=>a[0]-b[0])[0][1]; return {t:'trem',i:idx}; }
      if(P.type==='anx'){ const th=S.hand[P.target]; if(!th.length) return {t:'anxSkip'}; const idx=th.map((c,i)=>[SE.cardValue(S.psy?S:S,P.target,c)+Math.random()*10,i]).sort((a,b)=>b[0]-a[0])[0][1]; return {t:'anxTake',i:idx}; } }
    if(seat!==S.cur) return null;
    if(S.phase==='discard'){ const idx=h.map((c,i)=>[SE.cardValue(S,seat,c),i]).sort((a,b)=>a[0]-b[0])[0][1]; return {t:'discard',i:idx}; }
    if(S.noPlayNow||S.plays>=2) return {t:'end'};
    const my=S.psy[seat], cands=[];
    /* nhắm người sắp thắng nhất; bằng nhau thì chọn ngẫu nhiên, không dồn vào người ngồi ghế đầu */
    const leaders=SE.shuffle(S.seats.map((_,o)=>o).filter(o=>o!==seat)).sort((a,b)=>SE.untreated(S,a)-SE.untreated(S,b));
    h.forEach((c,i)=>{ const k=SE.kind(c), key=SE.key(c);
      if(k==='r'){ const pi=my.findIndex(p=>p.d===key&&!p.tr); if(pi>=0) cands.push({s:100,a:{t:'drug',i}}); }
      else if(k==='t'){ let best=-1,bs=0; my.forEach((p,pi)=>{ if(p.tr||p.d==='tremors') return; const hasDrug=h.some(x=>x==='r:'+p.d); const sc=p.d==='anorexia'?96:hasDrug?40:82; if(sc>bs){ bs=sc; best=pi; } }); if(best>=0) cands.push({s:bs,a:{t:'therapy',i,slot:best}}); }
      else if(k==='d'){ for(const o of leaders){ if(SE.canGive(S,seat,o,key)){ cands.push({s:62+(6-SE.untreated(S,o))*3,a:{t:'give',i,to:o}}); break; } } }
      else if(k==='e'){ for(const o of leaders){ const pr=['tremors','despair','madness','gambling','depression','anxiety','impotence','anorexia']; let best=-1,bs=-1; S.psy[o].forEach((p,pi)=>{ if(p.tr) return; const sc=pr.length-pr.indexOf(p.d); if(sc>bs){ bs=sc; best=pi; } });
        if(best>=0){ cands.push({s:58+bs+(6-SE.untreated(S,o))*2,a:{t:'epi',i,to:o,slot:best}}); break; } } }
    });
    if(!cands.length) return {t:'end'};
    if(lvl==='easy'){ /* Dễ: hay bỏ phí lượt, đánh theo cảm hứng */ if(Math.random()<.3) return {t:'end'}; return cands[Math.floor(Math.random()*cands.length)].a; }
    if(lvl==='hard'){ const a=SE.nghi(S,seat,t); if(a) return a; }
    cands.forEach(c=>c.s+=Math.random()*noise); cands.sort((a,b)=>b.s-a.s); return cands[0].a;
  },
  /* mọi nước hợp lệ trong lượt chính (kể cả dừng sớm để giữ bài) */
  moves(S,seat){ const out=[{t:'end'}], seen=new Set(); S.hand[seat].forEach((c,i)=>{ if(seen.has(c)) return; seen.add(c); const k=SE.kind(c), key=SE.key(c);
      if(k==='r'){ if(S.psy[seat].some(p=>p.d===key&&!p.tr)) out.push({t:'drug',i}); }
      else if(k==='t') S.psy[seat].forEach((p,slot)=>{ if(!p.tr&&p.d!=='tremors') out.push({t:'therapy',i,slot}); });
      else if(k==='d') S.seats.forEach((_,to)=>{ if(SE.canGive(S,seat,to,key)) out.push({t:'give',i,to}); });
      else if(k==='e') S.psy.forEach((ps,to)=>{ if(to!==seat) ps.forEach((p,slot)=>{ if(!p.tr) out.push({t:'epi',i,to,slot}); }); }); });
    return out; },
  nghi(S,seat,t){ if(typeof Nghi==='undefined') return null; const n=S.n;
    return Nghi.chon({L:SE,S,seat,t,cands:SE.moves(S,seat),lan:60,ms:80,toiDa:90,giau:(C,s)=>Nghi.xaoTay(C.hand,s,C.deck),xong:C=>C.phase==='over',
      diem:C=>{ if(C.phase==='over') return C.winner===seat?1:0; const u=C.seats.map((_,i)=>1/(1+SE.untreated(C,i))); return u[seat]/u.reduce((a,b)=>a+b,0); }}); },
  timeoutAction(S,seat,t){ return SE.botAction(S,seat,t); }
};
if (typeof module!=='undefined') module.exports=SE;
