/* ===================== LÔ TÔ ===================== */
/* 90 số (1..90). Mỗi người 1 tờ vé 3 hàng × 9 cột, mỗi hàng 5 số. Ai dò đủ 5 số trên một hàng và hô "KINH" trước thì thắng. */
const LT_GAP=4500, LT_FIRST=3500;
const LT = {
  ticket(){
    for(;;){ const rows=[0,1,2].map(()=>BV.shuffle([0,1,2,3,4,5,6,7,8]).slice(0,5)); const cols=[0,1,2,3,4,5,6,7,8].map(c=>rows.filter(r=>r.includes(c)).length); if (cols.some(x=>x===0)) continue;
      const T=[0,1,2].map(()=>Array(9).fill(0));
      cols.forEach((k,c)=>{ const lo=c===0?1:c*10, hi=c===8?90:c*10+9, pool=[]; for(let v=lo;v<=hi;v++) pool.push(v); const pick=BV.shuffle(pool).slice(0,k).sort((a,b)=>a-b); let p=0; rows.forEach((r,ri)=>{ if(r.includes(c)) T[ri][c]=pick[p++]; }); });
      return T; }
  },
  newGame(seats,t,prev){
    const n=seats.length, bag=BV.shuffle(Array.from({length:90},(_,i)=>i+1));
    return { seats:BV.seats(seats), tickets:seats.map(()=>LT.ticket()), marks:seats.map(()=>[]), bag, drawn:[], drawAt:t-LT_GAP+LT_FIRST, miss:Array(n).fill(0), over:false, winner:null, winRow:-1,
      scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, log:[`Ván ${prev?prev.round+1:1}: chuẩn bị dò số!`] };
  },
  has(S,i,v){ return S.tickets[i].some(r=>r.includes(v)); },
  pending(S,i){ return S.drawn.filter(v=>LT.has(S,i,v)&&!S.marks[i].includes(v)); },
  fullRow(S,i){ return S.tickets[i].findIndex(r=>r.filter(Boolean).every(v=>S.marks[i].includes(v))); },
  /* số còn thiếu ít nhất trên một hàng (để báo "chờ") */
  need(S,i){ return Math.min(...S.tickets[i].map(r=>r.filter(v=>v&&!S.marks[i].includes(v)).length)); },
  apply(S,seat,a,t){
    if (S.over || seat<0) return false;
    if (a.t==='mark'){ const v=+a.n; if(!S.drawn.includes(v)||!LT.has(S,seat,v)||S.marks[seat].includes(v)) return false; S.marks[seat].push(v); S.seq++;
      if (LT.need(S,seat)===1 && !S['w'+seat]){ S['w'+seat]=1; BV.log(S,`${S.seats[seat].name} đang CHỜ — còn 1 số nữa là kinh!`); } return true; }
    if (a.t==='kinh'){ const r=LT.fullRow(S,seat);
      if (r<0){ S.miss[seat]++; S.seq++; S.last={k:'miss',seat,seq:S.seq}; BV.log(S,`${S.seats[seat].name} hô kinh hụt!`); return true; }
      S.over=true; S.winner=seat; S.winRow=r; S.scores[seat]++; S.note=`${S.seats[seat].name} KINH! Đủ hàng ${r+1} sau ${S.drawn.length} số.`; BV.log(S,S.note); return true; }
    return false;
  },
  tick(S,t){
    if (S.over) return false;
    if (S.bag.length && t-S.drawAt>=LT_GAP){ const v=S.bag.pop(); S.drawn.push(v); S.drawAt=t; S.seq++; S.last={k:'draw',v,seq:S.seq}; return true; }
    if (!S.bag.length && t-S.drawAt>12000){ S.over=true; S.winner=-1; S.note='Đã gọi hết 90 số mà không ai kinh — hòa.'; BV.log(S,S.note); return true; }
    return false;
  },
  whoActs(S){ if (S.over) return []; return S.seats.map((_,i)=>i).filter(i=>S.seats[i].bot && (LT.pending(S,i).length || LT.fullRow(S,i)>=0)); },
  botAction(S,seat,t){
    if (!S.seats[seat].bot) return null; const lv=S.seats[seat].lvl||'med', d={easy:3400,med:2300,hard:1300}[lv]+seat*130;
    if (t-S.drawAt<d) return null;
    const p=LT.pending(S,seat); if (p.length) return {t:'mark',n:p[0]};
    if (LT.fullRow(S,seat)>=0 && t-S.drawAt>d+700) return {t:'kinh'};
    return null;
  }
};
if (typeof module!=='undefined') module.exports=LT;
