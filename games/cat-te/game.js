/* ===================== CÁT TÊ (CATTE / SẮC TÊ) ===================== */
/* Mã lá (core/cards.js): r=c>>2 (0='2' … 12='A'), s=c&3. Mỗi người 6 lá, 6 vòng. */
const CT = {
  newGame(seats,t,prev){
    const n=seats.length, d=Cards.deck(), hands=seats.map(()=>{ const h=[]; for(let k=0;k<6;k++) h.push(d.pop()); return h.sort((a,b)=>(a&3)-(b&3)||a-b); });
    const lead=prev&&prev.winner!=null&&prev.winner>=0&&prev.winner<n?prev.winner:Math.floor(Math.random()*n);
    const S={ seats:BV.seats(seats), hands, alive:Array(n).fill(true), won:Array(n).fill(0), round:1, lead, turn:lead, trick:[], best:null, lastTrick:null, final:null,
      over:false, winner:null, scores:prev?prev.scores.slice():Array(n).fill(0), gno:prev?prev.gno+1:1, turnAt:t, seq:0, log:[] };
    BV.Stake.init(S,prev,30); BV.log(S,`Ván ${S.gno}: ${S.seats[lead].name} đánh trước.`);
    for (let k=0;k<n;k++){ const i=(lead+k)%n, w=CT.white(hands[i]); if (w){ CT.finish(S,i,w); break; } }
    return S;
  },
  white(h){ const cnt={}; h.forEach(c=>cnt[c>>2]=(cnt[c>>2]||0)+1); if (Object.values(cnt).some(v=>v===4)) return 'Tứ quý'; if (h.every(c=>(c&3)===(h[0]&3))) return 'Đồng chất 6 lá'; return ''; },
  canBeat(S,c){ return S.best && (c&3)===(S.best.c&3) && (c>>2)>(S.best.c>>2); },
  nextAlive(S,i){ const n=S.seats.length; for(let k=1;k<=n;k++){ const j=(i+k)%n; if(S.alive[j]) return j; } return -1; },
  apply(S,seat,a,t){
    if (a.t==='rebuy') return BV.Stake.rebuy(S,seat);
    if (S.over || seat!==S.turn || a.t!=='play') return false;
    const c=+a.c, hand=S.hands[seat]; if(!hand.includes(c)) return false;
    let down=!!a.down;
    if (!S.trick.length) down=false; else if (!down && !CT.canBeat(S,c)) return false;
    hand.splice(hand.indexOf(c),1); S.trick.push({seat,c,down}); S.seq++;
    if (!down){ S.best={seat,c}; BV.log(S,`${S.seats[seat].name} ${S.trick.length===1?'đánh':'chặn bằng'} ${Cards.name(c)}.`); } else BV.log(S,`${S.seats[seat].name} úp 1 lá.`);
    const aliveN=S.alive.filter(Boolean).length;
    if (S.trick.length<aliveN){ S.turn=CT.nextAlive(S,seat); S.turnAt=t; return true; }
    CT.endTrick(S,t); return true;
  },
  endTrick(S,t){
    const w=S.best.seat; S.won[w]++; S.lastTrick={round:S.round,plays:S.trick,w,seq:S.seq}; BV.log(S,`Vòng ${S.round}: ${S.seats[w].name} thắng.`);
    S.trick=[]; S.best=null; S.round++; S.lead=w; S.turn=w; S.turnAt=t;
    if (S.round===5){ S.seats.forEach((_,i)=>{ if(S.alive[i]&&!S.won[i]){ S.alive[i]=false; BV.log(S,`${S.seats[i].name} không thắng vòng nào trong 4 vòng đầu — bị loại (tùng).`); } });
      if (S.alive.filter(Boolean).length===1){ CT.finish(S,w,'Chỉ còn một người sống sót'); return; } }
    if (S.round===6){ // vòng cuối: lật lá còn lại, tự so
      const plays=[]; let best=null, i=w; const m=S.alive.filter(Boolean).length;
      for (let k=0;k<m;k++){ const c=S.hands[i][0]; S.hands[i]=[]; const up=!best || ((c&3)===(best.c&3)&&(c>>2)>(best.c>>2)); plays.push({seat:i,c,down:false,lose:!up}); if(up) best={seat:i,c}; i=CT.nextAlive(S,i); }
      S.final={plays,w:best.seat}; S.won[best.seat]++; CT.finish(S,best.seat,'Thắng vòng 6'); }
  },
  finish(S,w,why){
    S.over=true; S.winner=w; const n=S.seats.length, white=why==='Tứ quý'||why==='Đồng chất 6 lá'; let gain=0;
    S.result=S.seats.map((_,i)=>{ if(i===w) return {i,pen:0}; const pen=white?3:S.alive[i]?1:2; gain+=pen; return {i,pen,dead:!S.alive[i]}; }); S.result[w].pen=-gain;
    S.result.forEach(r=>S.scores[r.i]-=r.pen); BV.Stake.settle(S,S.result.map(r=>-r.pen)); S.note=`${S.seats[w].name} thắng ván (${why})!`; BV.log(S,S.note);
  },
  whoActs(S){ return S.over?[]:[S.turn]; },
  botAction(S,seat){
    const lv=S.seats[seat].lvl||'med', hand=S.hands[seat].slice().sort((a,b)=>(a>>2)-(b>>2)), lo=hand[0], hi=hand[hand.length-1];
    if (!S.trick.length){ if (lv==='easy') return {t:'play',c:hand[Math.floor(Math.random()*hand.length)]};
      if (S.round<=4 && !S.won[seat]) return {t:'play',c:hi};            // cần thắng 1 vòng để sống
      if (S.round===5) return {t:'play',c:hi};
      return {t:'play',c:hand.length>2?hand[Math.floor((hand.length-1)/2)]:lo}; }
    const can=hand.filter(c=>CT.canBeat(S,c));
    if (lv==='easy'){ if(can.length&&Math.random()<.6) return {t:'play',c:can[0]}; return {t:'play',c:lo,down:true}; }
    if (can.length){
      if (S.round<=4 && !S.won[seat]) return {t:'play',c:can[0]};
      if (S.round===5) return {t:'play',c:can[0]};
      if ((can[0]>>2)<=7 && hand.length>2) return {t:'play',c:can[0]}; }
    // úp: bỏ lá nhỏ nhất, nhưng giữ lại lá lớn cho 2 vòng cuối
    return {t:'play',c:lo,down:true};
  },
  timeoutAction(S,seat){ const hand=S.hands[seat].slice().sort((a,b)=>(a>>2)-(b>>2)); return S.trick.length?{t:'play',c:hand[0],down:true}:{t:'play',c:hand[0]}; }
};
if (typeof module!=='undefined') module.exports=CT;
