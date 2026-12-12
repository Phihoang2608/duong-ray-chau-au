/* ===================== XÌ TỐ (5 lá, bộ bài 7 → A) ===================== */
/* Mã lá (core/cards.js): r=c>>2 (0='2' … 12='A'), s=c&3. Mỗi người 5 lá: lá đầu úp (tẩy), 4 lá sau ngửa. */
const XT_ANTE=10, XT_MIN=20, XT_RES_MS=7000;
const XT = {
  CAT:['Mậu thầu','Một đôi','Thú (hai đôi)','Sám cô','Sảnh','Thùng','Cù lũ','Tứ quý','Thùng phá sảnh'],
  /* chấm điểm 1–5 lá (chưa đủ 5 lá thì chỉ tính đôi / sám / tứ và lá cao) */
  ev(cs){
    const rs=cs.map(c=>c>>2).sort((a,b)=>b-a), n=cs.length;
    const cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    const g=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    const flush=n===5&&cs.every(c=>(c&3)===(cs[0]&3)); let straight=-1;
    if (n===5&&g.length===5){ if(rs[0]-rs[4]===4) straight=rs[0]; else if(rs.join()==='12,8,7,6,5') straight=8; }       // A-7-8-9-10 là sảnh nhỏ nhất
    let cat, tb;
    if (straight>=0&&flush){ cat=8; tb=[straight]; }
    else if (g[0][0]===4){ cat=7; tb=g.map(x=>x[1]); }
    else if (g[0][0]===3&&g[1]&&g[1][0]===2){ cat=6; tb=g.map(x=>x[1]); }
    else if (flush){ cat=5; tb=rs; }
    else if (straight>=0){ cat=4; tb=[straight]; }
    else if (g[0][0]===3){ cat=3; tb=g.map(x=>x[1]); }
    else if (g[0][0]===2&&g[1]&&g[1][0]===2){ cat=2; tb=g.map(x=>x[1]); }
    else if (g[0][0]===2){ cat=1; tb=g.map(x=>x[1]); }
    else { cat=0; tb=rs; }
    let v=cat; for(let i=0;i<5;i++) v=v*13+(tb[i]||0); return v;
  },
  cat:v=>Math.floor(v/371293),
  newGame(seats,t,prev){ const S=BV.Bet.init(seats,prev); XT.newHand(S,t); return S; },
  newHand(S,t){
    if (!BV.Bet.startHand(S,t,{ante:XT_ANTE,min:XT_MIN,need:XT_ANTE+XT_MIN})) return;
    S.deck=Cards.shuffle(Array.from({length:52},(_,i)=>i).filter(c=>(c>>2)>=5)); S.street=0;
    S.hands=S.seats.map((_,i)=>S.sit[i]?[]:[S.deck.pop(),S.deck.pop()]);
    XT.openBet(S,t);
  },
  /* người có bài ngửa cao nhất được nói trước */
  firstSeat(S){ let b=-1, bv=-1; S.seats.forEach((_,i)=>{ if(!BV.Bet.canAct(S,i)) return; const up=S.hands[i].slice(1), v=XT.ev(up)*4+Math.max(...up.map(c=>c&3)); if(v>bv){ bv=v; b=i; } }); return b; },
  openBet(S,t){
    const can=S.seats.map((_,i)=>i).filter(i=>BV.Bet.canAct(S,i));
    if (can.length<=1){ XT.advance(S,t); return; }
    S.toAct=XT.firstSeat(S); S.turnAt=t;
  },
  advance(S,t){
    if (S.street>=3){ XT.show(S,t); return; }
    S.street++; BV.Bet.newStreet(S,{min:XT_MIN}); S.seats.forEach((_,i)=>{ if(!S.folded[i]) S.hands[i].push(S.deck.pop()); });
    XT.openBet(S,t);
  },
  show(S,t){ const vals={}, desc={}; BV.Bet.live(S).forEach(i=>{ vals[i]=XT.ev(S.hands[i]); desc[i]=XT.CAT[XT.cat(vals[i])]; }); BV.Bet.award(S,t,vals,desc); },
  apply(S,seat,a,t){
    if (a.t==='rebuy') return BV.Bet.rebuy(S,seat,XT_ANTE+XT_MIN);
    const r=BV.Bet.act(S,seat,a,t); if(!r) return false;
    if (r==='one') BV.Bet.award(S,t,null); else if (r==='end') XT.advance(S,t);
    return true;
  },
  tick(S,t){ if (S.phase==='result' && t-S.phaseAt>XT_RES_MS){ XT.newHand(S,t); return true; } if (S.phase==='wait' && t-S.phaseAt>1500 && S.chips.filter(c=>c>=XT_ANTE+XT_MIN).length>=2){ XT.newHand(S,t); return true; } return false; },
  whoActs(S){ return S.phase==='hand'&&S.toAct>=0 ? [S.toAct] : []; },
  equity(S,seat,sims){
    const live=BV.Bet.live(S).filter(i=>i!==seat); if(!live.length) return 1;
    const seen=new Set(S.hands[seat]); S.hands.forEach((h,i)=>{ if(i!==seat) h.slice(1).forEach(c=>seen.add(c)); });
    const rest=Array.from({length:52},(_,i)=>i).filter(c=>(c>>2)>=5&&!seen.has(c)); let win=0;
    for (let k=0;k<sims;k++){ const d=rest.slice(); for(let i=d.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [d[i],d[j]]=[d[j],d[i]]; }
      let p=0; const mine=S.hands[seat].slice(); while(mine.length<5) mine.push(d[p++]); const mv=XT.ev(mine); let ok=1;
      for (const o of live){ const h=[d[p++]].concat(S.hands[o].slice(1)); while(h.length<5) h.push(d[p++]); if (XT.ev(h)>mv){ ok=0; break; } }
      win+=ok; }
    return win/sims;
  },
  botAction(S,seat,t){
    if (t-S.turnAt<900) return null;
    const lv=S.seats[seat].lvl||'med', need=S.cur-S.bet[seat], pot=BV.Bet.pot(S), R=Math.random();
    if (lv==='easy'){ if(need<=0) return R<.12?{t:'raise',to:S.cur+S.minRaise}:{t:'check'}; return R<.25?{t:'fold'}:{t:'call'}; }
    const e=XT.equity(S,seat,lv==='hard'?120:50), odds=need/(pot+need||1);
    const raiseTo=f=>({t:'raise', to:Math.max(S.cur+S.minRaise, S.cur+Math.floor(pot*f/10)*10)});
    const strong=e>(BV.Bet.live(S).length>2?.5:.62);
    if (need<=0){ if (strong && R<.75) return raiseTo(.4+R*.5); if (R<.07) return raiseTo(.4); return {t:'check'}; }
    if (strong && R<.4 && S.chips[seat]>need) return raiseTo(.5+R*.6);
    if (e>odds+.04 || (need<=XT_MIN && e>.18)) return {t:'call'};
    return {t:'fold'};
  },
  timeoutAction(S,seat){ return S.cur-S.bet[seat]>0 ? {t:'fold'} : {t:'check'}; }
};
if (typeof module!=='undefined') module.exports=XT;
