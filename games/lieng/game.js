/* ===================== LIÊNG ===================== */
/* Mã lá (core/cards.js): r=c>>2 (0='2' … 12='A'), s=c&3 (♠ ♣ ♦ ♥). Mỗi người 3 lá. Sáp > Liêng > Ảnh > Điểm */
const LG_ANTE=20, LG_MIN=20, LG_RES_MS=6500;
const LG = {
  pts(c){ const r=c>>2; return r===12?1:r>=8?0:r+2; },                                 // A=1, 2..9, 10/J/Q/K = 0 (10 điểm)
  hi(h){ return Math.max(...h.map(c=>(c>>2)*4+(c&3))); },
  val(h){
    const rs=h.map(c=>c>>2).sort((a,b)=>a-b);
    if (rs[0]===rs[2]) return 4e6+rs[0]*100;                                            // sáp
    let top=-1; if (rs[1]===rs[0]+1&&rs[2]===rs[1]+1) top=rs[2]; else if (rs.join()==='0,1,12') top=1;     // A-2-3 là liêng nhỏ nhất
    if (top>=0) return 3e6+top*100+(Math.max(...h.filter(c=>(c>>2)===top).map(c=>c&3)));
    if (rs.every(r=>r>=9&&r<=11)) return 2e6+LG.hi(h);                                   // ảnh: 3 lá J Q K
    return 1e6+(h.reduce((s,c)=>s+LG.pts(c),0)%10)*1000+LG.hi(h);
  },
  label(h){ const v=LG.val(h); if(v>=4e6) return 'Sáp '+Cards.RL[h[0]>>2]; if(v>=3e6) return 'Liêng'; if(v>=2e6) return 'Ảnh'; return (Math.floor((v-1e6)/1000))+' điểm'; },
  newGame(seats,t,prev){ const S=BV.Bet.init(seats,prev); LG.newHand(S,t); return S; },
  newHand(S,t){
    if (!BV.Bet.startHand(S,t,{ante:LG_ANTE,min:LG_MIN,need:LG_ANTE+LG_MIN})) return;
    const d=Cards.deck(); S.hands=S.seats.map((_,i)=>S.sit[i]?[]:[d.pop(),d.pop(),d.pop()]);
    S.toAct=BV.Bet.nextFrom(S,S.btn,j=>BV.Bet.canAct(S,j)); if (S.toAct<0) LG.show(S,t);
  },
  show(S,t){ const vals={}, desc={}; BV.Bet.live(S).forEach(i=>{ vals[i]=LG.val(S.hands[i]); desc[i]=LG.label(S.hands[i]); }); BV.Bet.award(S,t,vals,desc); },
  apply(S,seat,a,t){
    if (a.t==='rebuy') return BV.Bet.rebuy(S,seat,LG_ANTE+LG_MIN);
    const r=BV.Bet.act(S,seat,a,t); if(!r) return false;
    if (r==='one') BV.Bet.award(S,t,null); else if (r==='end') LG.show(S,t);
    return true;
  },
  tick(S,t){ if (S.phase==='result' && t-S.phaseAt>LG_RES_MS){ LG.newHand(S,t); return true; } if (S.phase==='wait' && t-S.phaseAt>1500 && S.chips.filter(c=>c>=LG_ANTE+LG_MIN).length>=2){ LG.newHand(S,t); return true; } return false; },
  whoActs(S){ return S.phase==='hand'&&S.toAct>=0 ? [S.toAct] : []; },
  /* sức mạnh bài 0..1: tỉ lệ thắng 1 tay ngẫu nhiên (ước lượng theo bậc) */
  power(h){ const v=LG.val(h); if(v>=4e6) return .99; if(v>=3e6) return .95; if(v>=2e6) return .9; const p=Math.floor((v-1e6)/1000); return [.05,.12,.2,.28,.37,.46,.56,.66,.76,.86][p]; },
  botAction(S,seat,t){
    if (t-S.turnAt<900) return null;
    const lv=S.seats[seat].lvl||'med', need=S.cur-S.bet[seat], pot=BV.Bet.pot(S), R=Math.random(), opp=BV.Bet.live(S).length-1;
    let e=Math.pow(LG.power(S.hands[seat]),Math.max(1,opp)); if (lv==='easy') e=.5;
    const raiseTo=f=>({t:'raise', to:Math.max(S.cur+S.minRaise, S.cur+Math.floor(pot*f/10)*10)});
    if (need<=0){ if (e>.55 && R<.7) return raiseTo(.5+R*.5); if (R<(lv==='hard'?.1:.05)) return raiseTo(.5); return {t:'check'}; }
    const odds=need/(pot+need);
    if (e>.7 && R<.45 && S.chips[seat]>need) return raiseTo(.6+R*.6);
    if (e>odds+.05 || need<=LG_MIN && e>.2) return {t:'call'};
    if (lv==='easy' && R<.5) return {t:'call'};
    return {t:'fold'};
  },
  timeoutAction(S,seat){ return S.cur-S.bet[seat]>0 ? {t:'fold'} : {t:'check'}; }
};
if (typeof module!=='undefined') module.exports=LG;
