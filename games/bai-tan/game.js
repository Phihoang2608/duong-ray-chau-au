/* ===================== BÀI TẤN ===================== */
/* Mã lá (core/cards.js): hạng r=c>>2 (0='2' … 12='A'), chất s=c&3 (♠ ♣ ♦ ♥) */
const TAN_HAND=8, TAN_MAX=6;
const TAN = {
  r:c=>c>>2, s:c=>c&3,
  isTrump(S,c){ return (c&3)===S.trump; },
  /* lá d có đỡ được lá a không */
  canBeat(S,d,a){ if ((d&3)===(a&3)) return (d>>2)>(a>>2); return TAN.isTrump(S,d) && !TAN.isTrump(S,a); },
  val(S,c){ return (c>>2)+(TAN.isTrump(S,c)?13:0); },
  newGame(seats,t,prev){
    const n=seats.length, deck=Cards.deck(), hands=seats.map(()=>[]);
    for (let k=0;k<TAN_HAND;k++) for (let i=0;i<n;i++) hands[i].push(deck.pop());
    const trumpCard=deck[0], trump=trumpCard&3;
    const S={ seats:BV.seats(seats), hands, deck, trumpCard, trump, table:[], att:0, def:1, thrower:0, passed:Array(n).fill(false), phase:'att', limit:TAN_MAX, order:[], loser:-1,
      over:false, winner:null, scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, last:null, log:[] };
    let best=-1, bv=99; hands.forEach((h,i)=>h.forEach(c=>{ if((c&3)===trump && (c>>2)<bv){ bv=c>>2; best=i; } }));
    const first = prev && prev.loser>=0 && prev.loser<n ? (prev.loser+n-1)%n : (best>=0?best:0);       // ván sau: người ngồi trước kẻ thua tấn trước (kẻ thua phải đỡ)
    BV.Stake.init(S,prev,20); TAN.sortAll(S); TAN.startBout(S,first,t);
    BV.log(S,`Ván ${S.round}: chất chủ là ${Cards.SU[trump]}. ${S.seats[S.att].name} tấn ${S.seats[S.def].name} trước.`);
    return S;
  },
  sortAll(S){ S.hands.forEach(h=>h.sort((a,b)=>TAN.val(S,a)-TAN.val(S,b)||a-b)); },
  nextWith(S,i){ const n=S.seats.length; for(let k=1;k<=n;k++){ const j=(i+k)%n; if(S.hands[j].length) return j; } return -1; },
  startBout(S,att,t){
    if (!S.hands[att].length) att=TAN.nextWith(S,att);
    S.att=att; S.def=TAN.nextWith(S,att); S.table=[]; S.passed=S.seats.map(()=>false); S.thrower=att; S.phase='att'; S.limit=Math.min(TAN_MAX,S.hands[S.def].length); S.turnAt=t;
  },
  throwers(S){ const n=S.seats.length, out=[S.att]; for(let k=1;k<n;k++){ const j=(S.def+k)%n; if(j!==S.att&&j!==S.def) out.push(j); } return out.filter(j=>S.hands[j].length&&!S.passed[j]); },
  ranksOn(S){ const rs=new Set(); S.table.forEach(p=>{ rs.add(p.a>>2); if(p.d!=null) rs.add(p.d>>2); }); return rs; },
  canThrow(S,seat){ if (S.table.length>=S.limit) return []; if (!S.table.length) return S.hands[seat].slice(); const rs=TAN.ranksOn(S); return S.hands[seat].filter(c=>rs.has(c>>2)); },
  open(S){ return S.table.find(p=>p.d==null); },
  apply(S,seat,a,t){
    if (a.t==='rebuy') return BV.Stake.rebuy(S,seat);
    if (S.over) return false; const hand=S.hands[seat], nm=S.seats[seat]&&S.seats[seat].name;
    if (S.phase==='att'){
      if (seat!==S.thrower) return false;
      if (a.t==='atk'){ const c=+a.c; if(!hand.includes(c) || !TAN.canThrow(S,seat).includes(c)) return false;
        hand.splice(hand.indexOf(c),1); S.table.push({a:c,d:null,by:seat}); S.passed=S.seats.map(()=>false); S.phase='def'; S.turnAt=t; S.seq++; S.last={k:'atk',seat,c,seq:S.seq};
        BV.log(S,`${nm} ${S.table.length===1?'tấn':'tấn thêm'} ${Cards.name(c)}.`); return true; }
      if (a.t==='done'){ if(!S.table.length) return false; S.passed[seat]=true; S.seq++; S.last={k:'done',seat,seq:S.seq};
        const th=TAN.throwers(S).filter(j=>TAN.canThrow(S,j).length); if (th.length){ S.thrower=th[0]; S.turnAt=t; } else TAN.endBout(S,true,t); return true; }
      return false;
    }
    if (S.phase==='def'){
      if (seat!==S.def) return false; const op=TAN.open(S); if(!op) return false;
      if (a.t==='beat'){ const c=+a.c; if(!hand.includes(c) || !TAN.canBeat(S,c,op.a)) return false;
        hand.splice(hand.indexOf(c),1); op.d=c; S.seq++; S.last={k:'beat',seat,c,seq:S.seq}; BV.log(S,`${nm} đỡ bằng ${Cards.name(c)}.`);
        S.passed=S.seats.map(()=>false);
        const th=TAN.throwers(S).filter(j=>TAN.canThrow(S,j).length);
        if (!hand.length || S.table.length>=S.limit || !th.length){ TAN.endBout(S,true,t); return true; }
        S.phase='att'; S.thrower=th[0]; S.turnAt=t; return true; }
      if (a.t==='take'){ S.table.forEach(p=>{ hand.push(p.a); if(p.d!=null) hand.push(p.d); }); S.seq++; S.last={k:'take',seat,n:S.table.length,seq:S.seq};
        BV.log(S,`${nm} không đỡ được — bốc hết bài trên bàn.`); TAN.endBout(S,false,t); return true; }
    }
    return false;
  },
  endBout(S,ok,t){
    const n=S.seats.length, att=S.att, def=S.def;
    if (ok && S.table.length) BV.log(S,`${S.seats[def].name} đỡ thành công. Bài trên bàn bị bỏ.`);
    S.table=[];
    const ord=[att]; for(let k=1;k<n;k++){ const j=(att+k)%n; if(j!==def) ord.push(j); } ord.push(def);
    ord.forEach(j=>{ while(S.hands[j].length<TAN_HAND && S.deck.length) S.hands[j].push(S.deck.pop()); });
    TAN.sortAll(S);
    S.seats.forEach((_,j)=>{ if(!S.hands[j].length && !S.order.includes(j)){ S.order.push(j); BV.log(S,`${S.seats[j].name} đã hết bài — thoát!`); } });
    const left=S.seats.map((_,j)=>j).filter(j=>S.hands[j].length);
    if (left.length<=1){ S.over=true; S.loser=left.length?left[0]:-1; if(left.length) S.order.push(left[0]); S.winner=S.order[0];
      const pts=S.seats.map(()=>0); if (S.loser>=0){ S.order.forEach((j,p)=>{ if(j!==S.loser) pts[j]=p===0?2:1; }); pts[S.loser]=-pts.reduce((x,y)=>x+y,0); }
      S.pts=pts; pts.forEach((v,j)=>S.scores[j]+=v); BV.Stake.settle(S,pts);
      S.note=S.loser>=0?`${S.seats[S.loser].name} còn bài cuối cùng — thua ván!`:'Hòa: mọi người cùng hết bài.'; BV.log(S,S.note); return; }
    TAN.startBout(S, ok?def:TAN.nextWith(S,def), t);
  },
  whoActs(S){ return S.over?[]:[S.phase==='att'?S.thrower:S.def]; },
  nghi(S,seat,t){ if(typeof Nghi==='undefined') return null; let cs;
    if (S.phase==='att'){ cs=TAN.canThrow(S,seat).map(c=>({t:'atk',c})); if (S.table.length) cs.push({t:'done'}); }
    else { const op=TAN.open(S); cs=S.hands[seat].filter(c=>TAN.canBeat(S,c,op.a)).map(c=>({t:'beat',c})); cs.push({t:'take'}); }
    if (cs.length<2) return null; const thua=1/S.seats.length;
    return Nghi.chon({L:TAN,S,seat,t,cands:cs,lan:50,ms:90,toiDa:260,xong:C=>C.over,
      giau:(C,s)=>{ const day=C.deck.length?C.deck.shift():null; Nghi.xaoTay(C.hands,s,C.deck); if(day!=null) C.deck.unshift(day); TAN.sortAll(C); },   // lá đáy (chủ) ai cũng thấy
      diem:C=>C.over?(C.winner===seat?1:0)-(C.loser===seat?.6:0):thua-C.hands[seat].length*.02}); },
  botAction(S,seat,t){
    const lv=S.seats[seat].lvl||'med', hand=S.hands[seat], late=S.deck.length===0;
    if (lv==='hard'){ const a=TAN.nghi(S,seat,t||0); if (a) return a; }
    if (S.phase==='att'){
      const can=TAN.canThrow(S,seat).sort((a,b)=>TAN.val(S,a)-TAN.val(S,b));
      if (!S.table.length) return {t:'atk',c: lv==='easy'?can[Math.floor(Math.random()*can.length)]:can[0]};
      if (!can.length) return {t:'done'};
      if (lv==='easy') return Math.random()<.5?{t:'atk',c:can[0]}:{t:'done'};
      const c=can[0]; if (!TAN.isTrump(S,c) && ((c>>2)<=8 || late)) return {t:'atk',c}; if (late && hand.length<=2) return {t:'atk',c}; return {t:'done'};
    }
    const op=TAN.open(S), can=hand.filter(c=>TAN.canBeat(S,c,op.a)).sort((a,b)=>TAN.val(S,a)-TAN.val(S,b));
    if (!can.length) return {t:'take'};
    if (lv==='easy' && Math.random()<.25) return {t:'take'};
    const c=can[0];
    if (lv!=='easy' && !late && TAN.isTrump(S,c) && !TAN.isTrump(S,op.a) && (c>>2)>=9 && S.table.length<=1 && Math.random()<.6) return {t:'take'};
    return {t:'beat',c};
  },
  timeoutAction(S,seat){ if (S.phase==='att'){ if(!S.table.length) return {t:'atk',c:S.hands[seat][0]}; return {t:'done'}; } return {t:'take'}; }
};
if (typeof module!=='undefined') module.exports=TAN;
