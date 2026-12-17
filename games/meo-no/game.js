/* ===================== BOM LÔNG XÙ — luật chơi thuần (không đụng giao diện) =====================
   Lá bài là chuỗi: 'bomb' Bom Lông Xù, 'defuse' Gỡ Bom, 'nope' Từ Chối, 'attack' Tấn Công, 'skip' Bỏ Lượt,
   'favor' Nhờ Vả, 'shuffle' Xáo Bài, 'future' Xem Tương Lai, 'cat1'..'cat5' bài mèo.
   Chồng rút: phần tử CUỐI mảng là lá trên cùng.
   Giai đoạn (S.phase): play | window (cửa sổ Từ Chối) | favor | defuse | insert | over */
const MN_WIN=3750;      /* cửa sổ chờ Từ Chối (ms) — tăng 25% so với 3000 (12/12) */
const MN_WIN_FAST=900;  /* khi không ai còn Từ Chối trên tay */
const MN_CATS=['cat1','cat2','cat3','cat4','cat5'];
const MN_INFO={
  bomb:{n:'Bom Lông Xù'}, defuse:{n:'Gỡ Bom'}, nope:{n:'Từ Chối'}, attack:{n:'Tấn Công'}, skip:{n:'Bỏ Lượt'},
  favor:{n:'Nhờ Vả'}, shuffle:{n:'Xáo Bài'}, future:{n:'Xem Tương Lai'},
  cat1:{n:'Mèo Phi Hành Gia',cat:1}, cat2:{n:'Mèo Đầu Bếp',cat:1}, cat3:{n:'Mèo Cướp Biển',cat:1}, cat4:{n:'Mèo Pháp Sư',cat:1}, cat5:{n:'Mèo Ninja',cat:1}
};
const MN_ORDER=['defuse','nope','attack','skip','favor','shuffle','future','cat1','cat2','cat3','cat4','cat5','bomb'];
const MN_ACTIONS=['attack','skip','favor','shuffle','future'];
const MN_NAMEABLE=['defuse','nope','attack','skip','favor','shuffle','future'].concat(MN_CATS);

const MN={
  I:MN_INFO, ORDER:MN_ORDER, CATS:MN_CATS, NAMEABLE:MN_NAMEABLE, WIN:MN_WIN,
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
  sortHand(h){ h.sort((a,b)=>MN_ORDER.indexOf(a)-MN_ORDER.indexOf(b)); },
  rep(id,k){ return Array(k).fill(id); },
  name(id){ return MN_INFO[id]?MN_INFO[id].n:id; },
  aliveCount(S){ return S.alive.filter(Boolean).length; },
  nextAlive(S,from){ for(let k=1;k<=S.n;k++){ const i=(from+k)%S.n; if(S.alive[i]) return i; } return from; },

  newGame(seats,t){
    const n=seats.length;
    const base=[].concat(MN.rep('nope',5),MN.rep('attack',4),MN.rep('skip',4),MN.rep('favor',4),MN.rep('shuffle',4),MN.rep('future',5));
    MN_CATS.forEach(c=>base.push(...MN.rep(c,4)));
    MN.shuffle(base);
    const hand=seats.map(()=>[]);
    for(let k=0;k<7;k++) for(let s=0;s<n;s++) hand[s].push(base.pop());
    for(let s=0;s<n;s++){ hand[s].push('defuse'); MN.sortHand(hand[s]); }
    const deck=base.concat(MN.rep('bomb',n-1),MN.rep('defuse',Math.max(0,6-n)));
    MN.shuffle(deck);
    const S={ gid:Math.random().toString(36).slice(2),
      seats:seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl})),
      n, deck, disc:[], hand, alive:seats.map(()=>true), cur:0, turns:1, plays:0, phase:'play', pending:null, peek:null,
      winner:-1, evn:0, evs:[], feed:[], log:[], turnAt:t };
    MN.say(S,-1,'Có '+(n-1)+' Bom Lông Xù trong chồng rút. Ai sống sót đến cuối là người thắng!');
    return S;
  },
  say(S,seat,txt){ S.feed.unshift({seat,txt,n:(S.feed.length?S.feed[0].n:0)+1}); if(S.feed.length>8) S.feed.length=8;
    S.log.unshift((seat>=0?S.seats[seat].name+' ':'')+txt); if(S.log.length>40) S.log.length=40; },
  ev(S,k,o){ S.evn++; S.evs.push(Object.assign({n:S.evn,k},o||{})); if(S.evs.length>8) S.evs.shift(); },

  passTurn(S,to,turns,t){ S.cur=to; S.turns=turns; S.phase='play'; S.pending=null; S.plays=0; S.turnAt=t; S.peek=null;
    if(turns>1) MN.say(S,to,'phải chơi '+turns+' lượt liên tiếp!'); },
  afterDraw(S,t){ S.turns--; S.plays=0; S.turnAt=t; S.peek=null;
    if(S.turns>0){ MN.say(S,S.cur,'còn '+S.turns+' lượt nữa.'); S.phase='play'; S.pending=null; }
    else MN.passTurn(S,MN.nextAlive(S,S.cur),1,t); },
  checkWin(S){ if(MN.aliveCount(S)===1){ S.winner=S.alive.indexOf(true); S.phase='over'; S.pending=null; MN.say(S,S.winner,'là người sống sót cuối cùng — CHIẾN THẮNG!'); MN.ev(S,'win',{seat:S.winner}); return true; } return false; },
  /* chủ của lá đang nằm trên cùng: người đánh lá gốc, hoặc người vừa tung Từ Chối gần nhất */
  topOwner(S){ const P=S.pending; if(!P) return -1; return P.chain&&P.chain.length?P.chain[P.chain.length-1]:P.seat; },
  /* không ai được Từ Chối chính lá mình vừa đánh ra (kể cả lá Từ Chối của mình) */
  canNope(S,seat){ return S.phase==='window'&&!!S.pending&&seat>=0&&!!S.alive[seat]&&S.hand[seat].includes('nope')&&MN.topOwner(S)!==seat; },
  winMs(S){ const o=MN.topOwner(S); return S.alive.some((a,i)=>a&&i!==o&&S.hand[i].includes('nope'))?MN_WIN:MN_WIN_FAST; },

  /* ---------- Thực hiện hành động ---------- */
  apply(S,seat,a,t){
    if(S.phase==='over'||!a) return false;
    const P=S.pending, h=S.hand[seat];
    if(!h||!S.alive[seat]) return false;
    if(S.phase==='window'){
      if(a.t!=='nope'||!MN.canNope(S,seat)) return false; const i=h.indexOf('nope'); if(i<0) return false;
      h.splice(i,1); S.disc.push('nope'); P.nopes++; P.chain.push(seat); P.dec={}; P.born=t; P.until=t+MN.winMs(S);
      MN.say(S,seat,'tung TỪ CHỐI!'); MN.ev(S,'nope',{seat,depth:P.nopes}); return true; }
    if(S.phase==='favor'){
      if(a.t!=='give'||seat!==P.from) return false; const i=a.i|0; if(!(i>=0&&i<h.length)) return false;
      const c=h.splice(i,1)[0]; S.hand[P.to].push(c); MN.sortHand(S.hand[P.to]);
      MN.say(S,seat,'đưa 1 lá cho '+S.seats[P.to].name+'.'); MN.ev(S,'steal',{seat:P.to,from:seat,kind:'favor',card:c});
      S.pending=null; S.phase='play'; S.turnAt=t; return true; }
    if(S.phase==='defuse'){
      if(a.t!=='defuse'||seat!==P.seat) return false; const i=h.indexOf('defuse'); if(i<0) return false;
      h.splice(i,1); S.disc.push('defuse'); S.pending={type:'insert',seat}; S.phase='insert'; S.turnAt=t;
      MN.say(S,seat,'cắt dây — GỠ BOM thành công!'); MN.ev(S,'defuse',{seat}); return true; }
    if(S.phase==='insert'){
      if(a.t!=='insert'||seat!==P.seat) return false; const pos=Math.max(0,Math.min(S.deck.length,a.pos|0));
      S.deck.splice(S.deck.length-pos,0,'bomb'); MN.say(S,seat,'giấu Bom Lông Xù trở lại chồng rút.'); MN.ev(S,'hide',{seat});
      S.pending=null; MN.afterDraw(S,t); return true; }
    if(S.phase==='play'){
      if(seat!==S.cur) return false;
      if(a.t==='draw') return MN.doDraw(S,seat,t);
      if(a.t==='play') return MN.doPlay(S,seat,a,t);
    }
    return false;
  },
  /* An toàn: chồng rút lúc nào cũng phải còn (số người sống − 1) Bom Lông Xù. Nếu chồng rút cạn hoặc thiếu Bom Lông Xù
     thì xáo chồng bỏ thành chồng rút mới và bù đủ Bom Lông Xù, để ván luôn chơi tiếp được tới khi còn 1 người. */
  refill(S){ const need=Math.max(0,MN.aliveCount(S)-1), have=S.deck.filter(c=>c==='bomb').length;
    if(S.deck.length>0&&have>=need) return false;
    if(S.deck.length===0){ const back=S.disc.filter(c=>c!=='bomb'); S.disc=S.disc.filter(c=>c==='bomb').slice(-1); S.deck=back; }
    for(let k=have;k<need;k++) S.deck.push('bomb');
    MN.shuffle(S.deck); MN.say(S,-1,'Chồng rút đã hết — xáo chồng bỏ thành chồng rút mới.'); MN.ev(S,'shuffle',{seat:-1}); return true; },
  doDraw(S,seat,t){
    S.peek=null; MN.refill(S); const c=S.deck.pop(); if(!c){ MN.afterDraw(S,t); return true; }
    if(c==='bomb'){
      MN.say(S,seat,'rút trúng BOM LÔNG XÙ!');
      if(S.hand[seat].includes('defuse')){ S.phase='defuse'; S.pending={type:'defuse',seat}; S.turnAt=t; MN.ev(S,'bomb',{seat,saved:true}); return true; }
      MN.ev(S,'bomb',{seat,saved:false});
      S.hand[seat].splice(0).forEach(x=>S.disc.push(x)); S.disc.push('bomb'); S.alive[seat]=false;
      MN.say(S,seat,'không có Gỡ Bom — BỊ LOẠI!'); MN.ev(S,'out',{seat});
      if(!MN.checkWin(S)) MN.passTurn(S,MN.nextAlive(S,seat),1,t);
      return true; }
    S.hand[seat].push(c); MN.sortHand(S.hand[seat]); MN.ev(S,'draw',{seat,card:c}); MN.say(S,seat,'rút 1 lá bài.');
    MN.afterDraw(S,t); return true;
  },
  doPlay(S,seat,a,t){
    const h=S.hand[seat]; if(!Array.isArray(a.idx)) return false;
    const idx=[...new Set(a.idx.map(x=>x|0))]; if(idx.length<1||idx.length>3||idx.length!==a.idx.length) return false;
    if(idx.some(i=>!(i>=0&&i<h.length))) return false;
    const cards=idx.map(i=>h[i]), id=cards[0]; if(cards.some(c=>c!==id)) return false;
    const to=a.to==null?-1:a.to|0; let name=null; const need=()=>to>=0&&to<S.n&&to!==seat&&S.alive[to]&&S.hand[to].length>0;
    if(idx.length===1){ if(!MN_ACTIONS.includes(id)) return false; if(id==='favor'&&!need()) return false; }
    else if(idx.length===2){ if(!MN_CATS.includes(id)||!need()) return false; }
    else { if(!MN_CATS.includes(id)||!need()) return false; name=a.name; if(!MN_NAMEABLE.includes(name)) return false; }
    idx.sort((x,y)=>y-x).forEach(i=>S.disc.push(h.splice(i,1)[0]));
    S.plays++; S.peek=null;
    S.pending={type:'window',card:id,count:idx.length,seat,to:(idx.length>1||id==='favor')?to:-1,name,nopes:0,chain:[],dec:{},born:t,until:t};
    S.pending.until=t+MN.winMs(S); S.phase='window'; S.turnAt=t;
    const lab=idx.length===1?MN.name(id):(idx.length===2?'đôi '+MN.name(id):'bộ ba '+MN.name(id));
    MN.say(S,seat,'đánh '+lab+(S.pending.to>=0?' lên '+S.seats[to].name:'')+(name?' (gọi '+MN.name(name)+')':'')+'.');
    MN.ev(S,'play',{seat,card:id,count:idx.length,to:S.pending.to,name});
    return true;
  },

  /* ---------- Nhịp game: hết cửa sổ thì thực thi ---------- */
  tick(S,t){
    if(S.phase!=='window'||!S.pending||t<S.pending.until) return false;
    MN.resolve(S,t); return true; },
  resolve(S,t){
    const P=S.pending, seat=P.seat, to=P.to, lab=P.count===1?MN.name(P.card):'bộ bài mèo';
    S.pending=null; S.phase='play'; S.turnAt=t;
    if(P.nopes%2===1){ MN.say(S,seat,'— '+lab+' đã bị TỪ CHỐI!'); MN.ev(S,'cancel',{seat,card:P.card}); return; }
    if(P.count===1){
      if(P.card==='attack'){ const nx=MN.nextAlive(S,seat); MN.ev(S,'attack',{seat,to:nx}); MN.say(S,seat,'tấn công '+S.seats[nx].name+' — họ phải chơi 2 lượt!'); MN.passTurn(S,nx,2,t); }
      else if(P.card==='skip'){ MN.ev(S,'skip',{seat}); MN.say(S,seat,'bỏ lượt, không cần rút bài.'); S.turns--; S.plays=0; S.peek=null;
        if(S.turns>0) MN.say(S,seat,'còn '+S.turns+' lượt nữa.'); else MN.passTurn(S,MN.nextAlive(S,seat),1,t); }
      else if(P.card==='shuffle'){ MN.shuffle(S.deck); MN.ev(S,'shuffle',{seat}); MN.say(S,seat,'xáo chồng rút.'); }
      else if(P.card==='future'){ S.peek={seat,cards:S.deck.slice(-3).reverse(),n:S.evn+1}; MN.ev(S,'future',{seat}); MN.say(S,seat,'xem lén 3 lá trên cùng.'); }
      else if(P.card==='favor'){
        if(S.alive[to]&&S.hand[to].length){ S.pending={type:'favor',from:to,to:seat}; S.phase='favor'; MN.ev(S,'ask',{seat,to}); MN.say(S,seat,'nhờ '+S.seats[to].name+' đưa 1 lá.'); }
        else MN.say(S,seat,'nhờ vả không được vì '+S.seats[to].name+' hết bài.'); }
      return; }
    /* bài mèo */
    const th=S.hand[to]; if(!S.alive[to]||!th.length){ MN.say(S,seat,'không lấy được gì từ '+S.seats[to].name+'.'); return; }
    if(P.count===2){ const j=Math.floor(Math.random()*th.length), c=th.splice(j,1)[0]; S.hand[seat].push(c); MN.sortHand(S.hand[seat]);
      MN.ev(S,'steal',{seat,from:to,kind:'cat2',card:c}); MN.say(S,seat,'lấy ngẫu nhiên 1 lá từ '+S.seats[to].name+'.'); }
    else { const j=th.indexOf(P.name);
      if(j>=0){ const c=th.splice(j,1)[0]; S.hand[seat].push(c); MN.sortHand(S.hand[seat]); MN.ev(S,'steal',{seat,from:to,kind:'cat3',card:c,hit:true}); MN.say(S,seat,'gọi '+MN.name(P.name)+' và lấy được từ '+S.seats[to].name+'!'); }
      else { MN.ev(S,'steal',{seat,from:to,kind:'cat3',card:null,hit:false}); MN.say(S,seat,'gọi '+MN.name(P.name)+' nhưng '+S.seats[to].name+' không có.'); } }
  },
  whoActs(S){
    if(S.phase==='over') return [];
    const P=S.pending;
    if(S.phase==='window') return S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0);
    if(S.phase==='favor') return [P.from];
    if(S.phase==='defuse'||S.phase==='insert') return [P.seat];
    return [S.cur];
  },

  /* ---------- Máy chơi ---------- */
  cardValue(S,seat,c){
    if(c==='defuse') return 100; if(c==='nope') return 80; if(c==='attack'||c==='skip') return 60;
    if(c==='future'||c==='shuffle'||c==='favor') return 40;
    const n=S.hand[seat].filter(x=>x===c).length; return n>=2?35:15; },
  botAction(S,seat,t){
    if(!S.alive[seat]||S.phase==='over') return null;
    const lvl=S.seats[seat].lvl||'med', P=S.pending, h=S.hand[seat], rnd=Math.random;
    if(S.phase==='window'){
      if(!MN.canNope(S,seat)||P.dec[seat]) return null;
      if(t-P.born<900+rnd()*700) return null;
      P.dec[seat]=1;
      const mine=P.seat===seat, tgt=P.to===seat, nextVictim=P.card==='attack'&&MN.nextAlive(S,P.seat)===seat;
      const last=P.chain.length?P.chain[P.chain.length-1]:-1, cancelled=P.nopes%2===1; let p=0;
      if(last===seat) p=0;
      else if(P.nopes===0){ p=mine?0:(tgt?.85:nextVictim?.8:(P.card==='future'?.04:.06)); }
      else if(cancelled){ p=mine?.85:.04; }
      else { p=mine?0:((tgt||nextVictim)?.85:.06); }
      if(lvl==='easy') p*=.4; else if(lvl==='hard') p=Math.min(.95,p*1.1+(p>.5?.05:0));
      return rnd()<p?{t:'nope'}:null; }
    if(S.phase==='favor'){ if(P.from!==seat) return null;
      let bi=0,bv=1e9; h.forEach((c,i)=>{ const v=MN.cardValue(S,seat,c)+rnd()*10; if(v<bv){ bv=v; bi=i; } }); return {t:'give',i:bi}; }
    if(S.phase==='defuse'){ return P.seat===seat?{t:'defuse'}:null; }
    if(S.phase==='insert'){ if(P.seat!==seat) return null; const L=S.deck.length;
      let pos; if(lvl==='easy') pos=Math.floor(rnd()*(L+1)); else if(rnd()<(lvl==='hard'?.65:.4)) pos=0; else pos=[1,2,Math.floor(L/2),L][Math.floor(rnd()*4)];
      return {t:'insert',pos}; }
    if(S.phase!=='play'||S.cur!==seat) return null;
    const bombsIn=S.deck.filter(c=>c==='bomb').length, p=bombsIn/Math.max(1,S.deck.length), hasDef=h.includes('defuse');
    const known=S.peek&&S.peek.seat===seat?S.peek.cards:null, topBomb=!!known&&known[0]==='bomb', topSafe=!!known&&known[0]!=='bomb';
    const one=id=>h.indexOf(id)>=0?{t:'play',idx:[h.indexOf(id)]}:null;
    const victims=S.alive.map((a,i)=>a&&i!==seat&&S.hand[i].length?i:-1).filter(i=>i>=0).sort((a,b)=>S.hand[b].length-S.hand[a].length);
    const plays=S.plays||0;
    if(lvl==='easy'){
      if(plays<2&&rnd()<.35){ const opts=['attack','skip','shuffle','future'].filter(x=>h.includes(x)); if(victims.length&&h.includes('favor')) opts.push('favor');
        if(opts.length){ const id=opts[Math.floor(rnd()*opts.length)]; const a=one(id); if(id==='favor') a.to=victims[0]; return a; } }
      return {t:'draw'}; }
    if(topBomb){ const a=one('skip')||one('attack')||one('shuffle'); if(a) return a; return {t:'draw'}; }
    if(plays<3){
      if(victims.length&&h.includes('favor')&&rnd()<.5){ const a=one('favor'); a.to=victims[0]; return a; }
      for(const c of MN_CATS){ const idxs=h.map((x,i)=>x===c?i:-1).filter(i=>i>=0);
        if(idxs.length>=3&&victims.length&&rnd()<.7) return {t:'play',idx:idxs.slice(0,3),to:victims[0],name:'defuse'};
        if(idxs.length>=2&&victims.length&&rnd()<.55) return {t:'play',idx:idxs.slice(0,2),to:victims[0]}; }
      if(!known&&p>.12&&h.includes('future')&&rnd()<.85) return one('future');
      if(!topSafe&&!hasDef&&p>(lvl==='hard'?.16:.25)){ const a=one('skip')||one('attack'); if(a) return a; if(lvl==='hard'&&p>.3){ const s=one('shuffle'); if(s&&rnd()<.5) return s; } }
      if(!topSafe&&hasDef===false&&p>.2&&lvl==='hard'&&h.includes('attack')&&rnd()<.5) return one('attack');
    }
    return {t:'draw'};
  },
  timeoutAction(S,seat,t){
    if(S.phase==='window') return null;
    if(S.phase==='play') return {t:'draw'};
    return MN.botAction(S,seat,t);
  }
};
if (typeof module!=='undefined') module.exports=MN;
