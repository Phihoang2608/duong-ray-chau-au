/* ===================== UNO — luật chơi thuần (không đụng giao diện) =====================
   Lá bài là chuỗi 2 ký tự: [màu][loại].
   Màu: r đỏ, y vàng, g xanh lá, b xanh dương, k bài đen (Wild).
   Loại: '0'..'9' số, S cấm lượt, R đảo chiều, D +2, W đổi màu (kW), F đổi màu + rút 4 (kF).
   Chồng rút: phần tử CUỐI mảng là lá trên cùng.
   Giai đoạn S.phase: play | challenge | swap | over */
const BM_COLORS=['r','y','g','b'];
const BM_CN={r:'Đỏ',y:'Vàng',g:'Xanh lá',b:'Xanh dương',k:'Đen'};
const BM_KN={S:'Cấm lượt',R:'Đảo chiều',D:'+2',W:'Đổi màu',F:'+4 Đổi màu'};
const BM_ORDER='rygbk', BM_KORDER='0123456789SRDWF';
const BM_CATCH=3500;

const BM={
  COLORS:BM_COLORS, CN:BM_CN, KN:BM_KN, CATCH:BM_CATCH,
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
  deck(){ const d=[]; BM_COLORS.forEach(c=>{ d.push(c+'0'); for(let n=1;n<=9;n++){ d.push(c+n,c+n); } ['S','R','D'].forEach(k=>d.push(c+k,c+k)); });
    for(let i=0;i<4;i++){ d.push('kW'); d.push('kF'); } return d; },
  col(c){ return c[0]; }, kind(c){ return c[1]; },
  isWild(c){ return c[0]==='k'; },
  isNum(c){ return c[1]>='0'&&c[1]<='9'; },
  name(c){ if(!c) return ''; if(c[0]==='k') return BM_KN[c[1]]; return (BM.isNum(c)?c[1]:BM_KN[c[1]])+' '+BM_CN[c[0]].toLowerCase(); },
  pts(c){ if(c[0]==='k') return 50; if(BM.isNum(c)) return +c[1]; return 20; },
  sortHand(h){ h.sort((a,b)=>BM_ORDER.indexOf(a[0])-BM_ORDER.indexOf(b[0])||BM_KORDER.indexOf(a[1])-BM_KORDER.indexOf(b[1])); },
  next(S,from,k){ k=k==null?1:k; const n=S.n; return (((from+S.dir*k)%n)+n)%n; },
  opt(id,def){ try{ if(typeof Table!=='undefined'&&Table.opt){ const v=Table.opt(id); if(v!=null) return v; } }catch(e){} return def; },

  newGame(seats,t,prev){
    const n=seats.length;
    const opt={ stack:BM.opt('stack','off')==='on', seven:BM.opt('seven','off')==='on', jump:BM.opt('jump','off')==='on', multi:BM.opt('multi','off')==='on',
      chal:BM.opt('chal','on')==='on', draw:BM.opt('draw','one'), target:+BM.opt('target','0')||0 };
    const deck=BM.shuffle(BM.deck()), hand=seats.map(()=>[]);
    for(let k=0;k<7;k++) for(let s=0;s<n;s++) hand[s].push(deck.pop());
    hand.forEach(BM.sortHand);
    /* lá đầu tiên: không được là bài đen */
    let first=deck.pop(); while(first[0]==='k'){ deck.unshift(first); first=deck.pop(); }
    const total=prev&&prev.total&&prev.total.length===n&&prev.opt&&prev.opt.target&&!prev.matchOver?prev.total.slice():seats.map(()=>0);
    const S={ gid:Math.random().toString(36).slice(2),
      seats:seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl})),
      n, deck, disc:[first], hand, dir:1, cur:0, color:first[0], pen:0, penKind:null, drew:null, said:seats.map(()=>false), catch:null,
      ch:null, sw:null, opt, phase:'play', winner:-1, pts:0, total, matchOver:false, evn:0, evs:[], feed:[], log:[], turnAt:t, emo:{} };
    BM.say(S,-1,'Lá đầu tiên: '+BM.name(first)+'.');
    /* lá đầu là bài hành động thì thực hiện luôn */
    const k=first[1];
    if(k==='S'){ BM.say(S,0,'bị cấm lượt ngay từ đầu.'); S.cur=BM.next(S,0); }
    else if(k==='R'){ S.dir=-1; if(n===2) S.cur=BM.next(S,0); else S.cur=BM.next(S,0); BM.say(S,-1,'Chiều chơi đảo ngược ngay từ đầu.'); }
    else if(k==='D'){ BM.draw(S,0,2); BM.say(S,0,'rút 2 lá và mất lượt.'); S.cur=BM.next(S,0); }
    S.turnAt=t; return S;
  },
  say(S,seat,txt){ S.feed.unshift({seat,txt,n:(S.feed.length?S.feed[0].n:0)+1}); if(S.feed.length>8) S.feed.length=8;
    S.log.unshift((seat>=0?S.seats[seat].name+' ':'')+txt); if(S.log.length>40) S.log.length=40; },
  ev(S,k,o){ S.evn++; S.evs.push(Object.assign({n:S.evn,k},o||{})); if(S.evs.length>10) S.evs.shift(); },
  top(S){ return S.disc[S.disc.length-1]; },
  /* rút k lá cho ghế seat (xáo lại chồng bỏ khi hết bài) */
  draw(S,seat,k){ const got=[]; for(let i=0;i<k;i++){
      if(!S.deck.length){ const top=S.disc.pop(); S.deck=BM.shuffle(S.disc.splice(0)); S.disc.push(top); }
      if(!S.deck.length) break; got.push(S.deck.pop()); }
    S.hand[seat].push(...got); BM.sortHand(S.hand[seat]); if(S.hand[seat].length>2) S.said[seat]=false; return got; },
  /* lá c có đánh được lên lá trên cùng không (chưa xét luật cộng dồn) */
  matches(S,c){ if(c[0]==='k') return true; const t=BM.top(S); return c[0]===S.color||c[1]===t[1]&&!BM.isWild(t); },
  /* kiểm tra lá c có đánh hợp lệ cho ghế seat không */
  legal(S,seat,c){
    if(S.pen>0){ return S.opt.stack&&c[1]===S.penKind; }
    if(c==='kF'){ return S.opt.chal||!S.hand[seat].some(x=>x[0]===S.color); }
    return BM.matches(S,c); },
  playable(S,seat){ const h=S.hand[seat]; if(S.drew!=null) return h.map((c,i)=>c===S.drew?i:-1).filter(i=>i>=0).slice(0,1);
    return h.map((c,i)=>BM.legal(S,seat,c)?i:-1).filter(i=>i>=0); },

  /* ---------- Thực hiện hành động ---------- */
  EMO:['😀','😂','😮','😢','😡','👍','👏','🎉','🤔','😎','Nhanh lên nào!','Hay lắm!','Chờ mình chút','Chơi đẹp đấy','Ối trời!','May quá nhỉ 😏'],
  apply(S,seat,a,t){
    if(a&&a.t==='emo'){ const k=+a.e; if(!(seat>=0&&seat<S.n)||!(k>=0&&k<BM.EMO.length)) return false;
      const E=S.emo||(S.emo={}); if(E[seat]&&t-E[seat].at<1200) return false;
      E[seat]={e:k,at:t,n:(E[seat]?E[seat].n:0)+1}; return true; }
    if(S.phase==='over'||!a||!(seat>=0&&seat<S.n)) return false;
    const h=S.hand[seat];
    if(a.t==='uno'){
      if(S.catch&&S.catch.seat===seat){ S.catch=null; BM.say(S,seat,'hô Uno kịp lúc!'); BM.ev(S,'uno',{seat,cnt:h.length}); return true; }
      if(h.length>=1&&h.length<=2&&!S.said[seat]){ S.said[seat]=true; BM.say(S,seat,'hô UNO!'); BM.ev(S,'uno',{seat,cnt:h.length}); return true; }
      return false; }
    if(a.t==='catch'){
      const C=S.catch; if(!C||C.seat===seat||t>C.until+300) return false;
      const v=C.seat; S.catch=null; BM.draw(S,v,2); BM.say(S,seat,'bắt '+S.seats[v].name+' quên hô Uno — phạt rút 2 lá!'); BM.ev(S,'catch',{seat,to:v}); return true; }
    if(S.phase==='challenge'){ const C=S.ch; if(!C||seat!==C.to) return false;
      if(a.t==='accept'){ BM.acceptF(S,t); return true; }
      if(a.t==='challenge'){ BM.doChallenge(S,t); return true; }
      return false; }
    if(S.phase==='swap'){ const W=S.sw; if(!W||seat!==W.by||a.t!=='swap') return false;
      const to=a.to|0; if(!(to>=0&&to<S.n)||to===seat) return false;
      const x=S.hand[seat]; S.hand[seat]=S.hand[to]; S.hand[to]=x; BM.sortHand(S.hand[seat]); BM.sortHand(S.hand[to]);
      S.said[seat]=S.said[to]=false; BM.say(S,seat,'đổi bài với '+S.seats[to].name+'!'); BM.ev(S,'swap',{seat,to});
      S.sw=null; S.phase='play'; BM.finishTurn(S,seat,t,1); return true; }
    if(S.phase!=='play') return false;
    if(a.t==='play') return BM.doPlay(S,seat,a,t);
    if(seat!==S.cur) return false;
    if(a.t==='draw') return BM.doDraw(S,seat,t);
    if(a.t==='pass'){ if(S.drew==null) return false; S.drew=null; BM.say(S,seat,'không đánh, nhường lượt.'); BM.advance(S,seat,1,t); return true; }
    return false;
  },
  /* chuyển lượt: từ ghế from đi k bước */
  advance(S,from,k,t){ S.cur=BM.next(S,from,k); S.drew=null; S.turnAt=t; },
  finishTurn(S,seat,t,k){ BM.advance(S,seat,k,t); },

  doDraw(S,seat,t){
    if(S.drew!=null) return false;
    if(S.pen>0){ const k=S.pen; BM.draw(S,seat,k); S.pen=0; S.penKind=null; BM.say(S,seat,'rút '+k+' lá phạt và mất lượt.'); BM.ev(S,'pen',{seat,cnt:k});
      BM.advance(S,seat,1,t); return true; }
    if(S.opt.draw==='until'){
      let got=null, guard=0; while(guard++<60){ const g=BM.draw(S,seat,1); if(!g.length) break; if(BM.legal(S,seat,g[0])){ got=g[0]; break; } }
      BM.ev(S,'draw',{seat,cnt:Math.min(guard,8)}); BM.say(S,seat,'rút bài đến khi có lá đánh được.');
      if(got){ S.drew=got; S.turnAt=t; } else BM.advance(S,seat,1,t); return true; }
    const g=BM.draw(S,seat,1); BM.ev(S,'draw',{seat,cnt:1}); BM.say(S,seat,'rút 1 lá.');
    if(g.length&&BM.legal(S,seat,g[0])){ S.drew=g[0]; S.turnAt=t; } else BM.advance(S,seat,1,t);
    return true;
  },
  doPlay(S,seat,a,t){
    const h=S.hand[seat], i=a.i|0; if(!(i>=0&&i<h.length)) return false; const c=h[i];
    if(seat!==S.cur){ /* đánh chen ngang */
      if(!S.opt.jump||S.pen>0||S.drew!=null||BM.isWild(c)||c!==BM.top(S)) return false;
      if(S.catch&&S.catch.seat===seat) return false;
      S.cur=seat; BM.say(S,seat,'đánh chen ngang!'); BM.ev(S,'jump',{seat}); }
    else { if(S.drew!=null&&c!==S.drew) return false; if(!BM.legal(S,seat,c)) return false; }
    let col=c[0]; if(c[0]==='k'){ col=a.color; if(!BM_COLORS.includes(col)) return false; }
    /* đánh nhiều lá cùng số (luật nhà): lá đầu phải hợp lệ, các lá sau cùng số, lá cuối quyết định màu */
    let more=[]; if(Array.isArray(a.more)&&a.more.length){
      if(!S.opt.multi||seat!==S.cur||!BM.isNum(c)||S.pen>0||S.drew!=null||(S.opt.seven&&(c[1]==='7'||c[1]==='0'))) return false;
      const seen=new Set([i]); for(const j0 of a.more){ const j=j0|0; if(!(j>=0&&j<h.length)||seen.has(j)||h[j][1]!==c[1]||BM.isWild(h[j])) return false; seen.add(j); more.push(j); }
      if(more.length>7) return false; col=h[more[more.length-1]][0]; }
    /* đánh lá cuối cùng mà chưa hô Uno: không được thắng, phải rút đủ 7 lá và mất lượt */
    if(h.length===1+more.length&&!S.said[seat]&&!a.uno){
      const k=Math.max(0,7-h.length); BM.draw(S,seat,k); S.said[seat]=false; S.catch=null;
      BM.ev(S,'forget',{seat,cnt:k}); BM.say(S,seat,'quên hô Uno trước khi đánh lá cuối — phải rút đủ '+h.length+' lá!');
      BM.advance(S,seat,1,t); return true; }
    const prevColor=S.color, first=S.pen===0;
    let played=[c];
    if(more.length){ played=[c].concat(more.map(j=>h[j])); [i].concat(more).sort((x,y)=>y-x).forEach(j=>h.splice(j,1)); }
    else h.splice(i,1);
    played.forEach(x=>S.disc.push(x)); S.color=col; S.drew=null; S.said[seat]=S.said[seat]&&h.length<=1;
    BM.ev(S,'play',{seat,card:played[played.length-1],color:col,multi:played.length});
    BM.say(S,seat,played.length>1?'đánh '+played.length+' lá '+c[1]+' cùng lúc → màu '+BM_CN[col].toLowerCase()+'.':'đánh '+BM.name(c)+(c[0]==='k'?' → '+BM_CN[col].toLowerCase():'')+'.');
    if(S.catch&&S.catch.seat!==seat) S.catch=null;
    /* hô Uno */
    if(h.length===1){ if(S.said[seat]||a.uno){ S.said[seat]=true; if(a.uno) BM.ev(S,'uno',{seat,cnt:h.length}); } }
    /* hết bài: thắng ván */
    if(h.length===0){ return BM.win(S,seat,c,t); }
    const k=c[1], n=S.n;
    if(k==='S'){ BM.ev(S,'skip',{seat,to:BM.next(S,seat)}); BM.say(S,seat,'cấm lượt '+S.seats[BM.next(S,seat)].name+'!'); BM.advance(S,seat,2,t); }
    else if(k==='R'){ S.dir=-S.dir; BM.ev(S,'rev',{seat}); BM.say(S,seat,'đảo chiều!'); if(n===2) BM.advance(S,seat,2,t); else BM.advance(S,seat,1,t); }
    else if(k==='D'){
      if(S.opt.stack){ S.pen+=2; S.penKind='D'; BM.ev(S,'d2',{seat,to:BM.next(S,seat),pen:S.pen}); BM.advance(S,seat,1,t); }
      else { const v=BM.next(S,seat); BM.draw(S,v,2); BM.ev(S,'d2',{seat,to:v,pen:2}); BM.say(S,seat,S.seats[v].name+' rút 2 lá và mất lượt.'); BM.advance(S,seat,2,t); } }
    else if(k==='W'){ BM.ev(S,'wild',{seat,color:col}); BM.advance(S,seat,1,t); }
    else if(k==='F'){ const v=BM.next(S,seat);
      S.ch={by:seat,to:v,illegal:h.some(x=>x[0]===prevColor),color:prevColor,first};
      BM.ev(S,'f4',{seat,to:v,color:col});
      if(S.opt.chal&&first){ S.phase='challenge'; S.turnAt=t; BM.say(S,seat,'đánh +4 — '+S.seats[v].name+' có thể thách thức.'); S.cur=v; }
      else BM.acceptF(S,t); }
    else { /* bài số */
      if(S.opt.seven&&k==='7'){ S.phase='swap'; S.sw={by:seat}; S.turnAt=t; BM.say(S,seat,'đánh 7 — chọn người để đổi bài.'); return true; }
      if(S.opt.seven&&k==='0'){ BM.rotate(S); BM.ev(S,'zero',{seat}); BM.say(S,seat,'đánh 0 — cả bàn chuyền bài theo chiều chơi!'); }
      BM.advance(S,seat,1,t); }
    return true;
  },
  rotate(S){ const n=S.n, old=S.hand.map(x=>x.slice()); for(let i=0;i<n;i++){ S.hand[BM.next(S,i)]=old[i]; } S.hand.forEach(BM.sortHand); S.said=S.said.map(()=>false); S.catch=null; },
  /* bên bị +4 chấp nhận */
  acceptF(S,t){ const C=S.ch, by=C.by, v=C.to; S.phase='play'; S.ch=null;
    if(S.opt.stack){ S.pen+=4; S.penKind='F'; BM.advance(S,by,1,t); BM.say(S,v,'phải rút '+S.pen+' lá hoặc cộng dồn +4.'); }
    else { BM.draw(S,v,4); BM.ev(S,'pen',{seat:v,cnt:4}); BM.say(S,v,'rút 4 lá và mất lượt.'); BM.advance(S,by,2,t); } },
  doChallenge(S,t){ const C=S.ch, by=C.by, v=C.to; S.phase='play'; S.ch=null;
    if(C.illegal){ BM.draw(S,by,4); BM.ev(S,'ch',{seat:v,to:by,ok:true}); BM.say(S,v,'thách thức THÀNH CÔNG — '+S.seats[by].name+' đánh sai luật và phải rút 4 lá!'); BM.advance(S,by,1,t); }
    else { BM.draw(S,v,6); BM.ev(S,'ch',{seat:v,to:by,ok:false}); BM.say(S,v,'thách thức THẤT BẠI — rút 6 lá và mất lượt.'); BM.advance(S,by,2,t); } },
  win(S,seat,c,t){
    /* lá cuối là +2 / +4 thì người kế vẫn phải rút trước khi tính điểm */
    if(c[1]==='D') BM.draw(S,BM.next(S,seat),2); else if(c[1]==='F') BM.draw(S,BM.next(S,seat),4);
    let p=0; S.hand.forEach((h,i)=>{ if(i!==seat) h.forEach(x=>{ p+=BM.pts(x); }); });
    S.pts=p; S.total[seat]=(S.total[seat]||0)+p; S.winner=seat; S.phase='over'; S.catch=null; S.pen=0; S.ch=null; S.sw=null;
    S.matchOver=!!(S.opt.target&&S.total[seat]>=S.opt.target);
    BM.say(S,seat,'hết bài — THẮNG ván và nhận '+p+' điểm!'); BM.ev(S,'win',{seat,pts:p,match:S.matchOver}); return true; },

  tick(S,t){ if(S.catch&&t>S.catch.until+300){ S.catch=null; return true; } return false; },
  whoActs(S){
    if(S.phase==='over') return [];
    let w;
    if(S.phase==='challenge') w=[S.ch.to]; else if(S.phase==='swap') w=[S.sw.by]; else w=[S.cur];
    if(S.catch) for(let i=0;i<S.n;i++) if(i!==S.catch.seat&&!w.includes(i)) w.push(i);
    return w; },

  /* ---------- Máy chơi ---------- */
  bestColor(S,seat){ const cnt={r:0,y:0,g:0,b:0}; S.hand[seat].forEach(c=>{ if(c[0]!=='k') cnt[c[0]]++; });
    const mx=Math.max(...BM_COLORS.map(c=>cnt[c])); const pool=BM_COLORS.filter(c=>cnt[c]===mx); return pool[Math.floor(Math.random()*pool.length)]; },
  botAction(S,seat,t){
    if(S.phase==='over') return null;
    const lvl=S.seats[seat].lvl||'med', rnd=Math.random, h=S.hand[seat];
    /* bắt người quên hô Uno */
    if(S.catch&&S.catch.seat!==seat){
      const C=S.catch; if(!C.dec[seat]&&t-C.born>800+rnd()*1200){ C.dec[seat]=1; const p=lvl==='hard'?.9:lvl==='med'?.55:.2; if(rnd()<p) return {t:'catch'}; } }
    const acting=S.phase==='challenge'?S.ch.to:S.phase==='swap'?S.sw.by:S.cur; if(acting!==seat) return null;
    if(S.phase==='challenge'){ const by=S.ch.by; const p=lvl==='hard'?(S.hand[by].length<=3?.5:.3):lvl==='med'?.2:.06; return rnd()<p?{t:'challenge'}:{t:'accept'}; }
    if(S.phase==='swap'){ let best=-1,bv=1e9,worst=-1,wv=-1; for(let i=0;i<S.n;i++){ if(i===seat) continue; const L=S.hand[i].length; if(L<bv){ bv=L; best=i; } if(L>wv){ wv=L; worst=i; } }
      if(lvl==='easy') return {t:'swap',to:(seat+1+Math.floor(rnd()*(S.n-1)))%S.n};
      return {t:'swap',to:h.length>bv?best:best}; }
    const pl=BM.playable(S,seat);
    const unoFlag=h.length===2?(lvl==='hard'?true:lvl==='med'?rnd()<.9:rnd()<.6):(h.length===1?(lvl==='hard'?true:lvl==='med'?rnd()<.95:rnd()<.75):false);
    const mk=i=>{ const c=h[i], a={t:'play',i}; if(c[0]==='k') a.color=BM.bestColor(S,seat)||BM_COLORS[Math.floor(rnd()*4)]; if(unoFlag) a.uno=true; return a; };
    if(!pl.length) return S.drew!=null?{t:'pass'}:{t:'draw'};
    if(S.pen>0){ return mk(pl[0]); }
    if(S.drew!=null) return mk(pl[0]);
    if(lvl==='easy') return mk(pl[Math.floor(rnd()*pl.length)]);
    /* điểm ưu tiên mỗi lá */
    const nx=S.hand[BM.next(S,seat)].length, cnt={r:0,y:0,g:0,b:0}; h.forEach(c=>{ if(c[0]!=='k') cnt[c[0]]++; });
    let bi=pl[0], bv=-1e9;
    pl.forEach(i=>{ const c=h[i]; let v=rnd()*3;
      if(c[0]==='k'){ v-=(h.length>3?30:5)+(c[1]==='F'?10:0); if(c[1]==='F'&&nx<=2) v+=45; }
      else { v+=cnt[c[0]]*1.5; if(BM.isNum(c)) v+=(+c[1])*.3; else v+=6;
        if((c[1]==='S'||c[1]==='D'||c[1]==='R')&&nx<=2) v+=25; }
      if(lvl==='med') v=v*.6+rnd()*8;
      if(v>bv){ bv=v; bi=i; } });
    const m=mk(bi); const cb=h[bi];
    if(S.opt.multi&&BM.isNum(cb)&&S.drew==null&&!(S.opt.seven&&(cb[1]==='7'||cb[1]==='0'))){
      const others=h.map((x,j)=>j!==bi&&x[1]===cb[1]&&!BM.isWild(x)?j:-1).filter(j=>j>=0);
      if(others.length&&rnd()<(lvl==='hard'?.8:.35)){ const cc={r:0,y:0,g:0,b:0}; h.forEach((x,j)=>{ if(x[0]!=='k'&&j!==bi&&!others.includes(j)) cc[x[0]]++; });
        others.sort((x,y)=>cc[h[x][0]]-cc[h[y][0]]); m.more=others; if(h.length-1-others.length===1&&!m.uno) m.uno=lvl!=='easy'; } }
    return m;
  },
  timeoutAction(S,seat,t){
    if(S.phase==='challenge') return seat===S.ch.to?{t:'accept'}:null;
    if(S.phase==='swap') return seat===S.sw.by?{t:'swap',to:(seat+1+Math.floor(Math.random()*(S.n-1)))%S.n}:null;
    if(S.phase==='play'&&seat===S.cur) return S.drew!=null?{t:'pass'}:{t:'draw'};
    return null; }
};
if (typeof module!=='undefined') module.exports=BM;
