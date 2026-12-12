/* ===================== CỜ CÁ NGỰA ===================== */
/* Vòng ngoài 52 ô. Mỗi ghế có góc q (0 dưới, 1 trái, 2 trên, 3 phải), 4 ngựa.
   Vị trí ngựa p: -1 = trong chuồng, 0..50 = trên vòng (0 là ô xuất phát, 50 là ô cửa chuồng đích), 51..56 = 6 nấc đường về đích.
   Ô tuyệt đối trên vòng = (q*13 + p) % 52. Thắng khi 4 ngựa đứng ở 4 nấc cao nhất (53..56). */
const CN_ROLL_MS=1500;
const CN_COL=['#e5484d','#2f7de1','#f2b233','#2faa5f'], CN_NAME=['Đỏ','Xanh dương','Vàng','Xanh lá'];
const CN = {
  quads(n){ return n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3]; },
  abs(q,p){ return (q*13+p)%52; },
  newGame(seats,t,prev){
    const n=seats.length, first=prev&&prev.winner>=0&&prev.winner<n?prev.winner:Math.floor(Math.random()*n);
    return { seats:BV.seats(seats), quad:CN.quads(n), horses:seats.map(()=>[-1,-1,-1,-1]), turn:first, phase:'roll', die:0, moves:[], rolls:0, over:false, winner:null,
      scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, last:null, log:[`Ván ${prev?prev.round+1:1}: ${seats[first].name} đổ xúc xắc trước.`] };
  },
  /* ngựa nào (của ai) đang đứng ở ô tuyệt đối a */
  at(S,a){ for(let s=0;s<S.seats.length;s++) for(let h=0;h<4;h++){ const p=S.horses[s][h]; if(p>=0&&p<=50&&CN.abs(S.quad[s],p)===a) return {s,h}; } return null; },
  target(S,seat,h,d){
    const p=S.horses[seat][h], q=S.quad[seat], mine=S.horses[seat];
    if (p<0){ if(d!==6&&d!==1) return -2; return mine.includes(0)?-2:0; }
    const np=p+d; if (np>56) return -2;
    for (let x=p+1;x<=np;x++){
      if (x<=50){ const o=CN.at(S,CN.abs(q,x)); if (o && x===np && o.s===seat) return -2; }                    // không đáp lên ngựa nhà (được nhảy qua ngựa khác)
      else if (mine.includes(x)) return -2; }
    return np;
  },
  legal(S,seat,d){ const out=[]; for(let h=0;h<4;h++) if(CN.target(S,seat,h,d)>-2) out.push(h); return out; },
  pass(S,t){ const n=S.seats.length; if (S.die===6 && S.rolls<3){ S.phase='roll'; } else { S.turn=(S.turn+1)%n; S.rolls=0; S.phase='roll'; } S.turnAt=t; },
  apply(S,seat,a,t){
    if (S.over || seat!==S.turn) return false; const nm=S.seats[seat].name;
    if (a.t==='roll' && S.phase==='roll'){ if (t<(S.rollUntil||0)) return false; const d=1+Math.floor(Math.random()*6); S.die=d; S.rolls++; S.seq++; S.moves=CN.legal(S,seat,d); S.last={k:'roll',seat,d,seq:S.seq,none:!S.moves.length,at:t}; S.rollUntil=t+CN_ROLL_MS;
      if (!S.moves.length){ BV.log(S,`${nm} đổ ${d} — không đi được.`); S.rollUntil=t+CN_ROLL_MS+900; CN.pass(S,S.rollUntil); } else { S.phase='move'; S.turnAt=S.rollUntil; }
      return true; }
    if (a.t==='move' && S.phase==='move'){ if (t<(S.rollUntil||0)-150) return false; const h=+a.h; if(!S.moves.includes(h)) return false;
      const from=S.horses[seat][h], np=CN.target(S,seat,h,S.die); let kick=null;
      if (np<=50){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if (o && o.s!==seat){ S.horses[o.s][o.h]=-1; kick=o; } }
      S.horses[seat][h]=np; S.seq++; S.last={k:'move',seat,h,from,to:np,kick,seq:S.seq};
      BV.log(S,`${nm} đổ ${S.die}: ${from<0?'ra quân':np>50?'lên nấc '+(np-50):'đi '+S.die+' ô'}${kick?' và đá ngựa của '+S.seats[kick.s].name+' về chuồng':''}.`);
      if (S.horses[seat].every(p=>p>=53)){ S.over=true; S.winner=seat; S.scores[seat]++; S.note=`${nm} đưa cả 4 ngựa về đích — thắng!`; BV.log(S,S.note); return true; }
      CN.pass(S,t); return true; }
    return false;
  },
  whoActs(S){ return S.over?[]:[S.turn]; },
  botAction(S,seat,t){
    if (t<S.turnAt+500 || t<(S.rollUntil||0)+300) return null;
    if (S.phase==='roll') return {t:'roll'};
    const lv=S.seats[seat].lvl||'med', ms=S.moves; if (lv==='easy') return {t:'move',h:ms[Math.floor(Math.random()*ms.length)]};
    let best=ms[0], bv=-1e9; ms.forEach(h=>{ const p=S.horses[seat][h], np=CN.target(S,seat,h,S.die); let v=Math.random();
      if (np<=50){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if(o) v+=60+S.horses[o.s][o.h]; }
      if (p<0) v+=35; if (np>50&&p<=50) v+=45; if (np>=53&&p<53) v+=50; v+=np*0.4;
      if (lv==='hard' && p>=0 && p<=50){ // tránh đứng trước mũi ngựa địch
        let danger=0; const a=CN.abs(S.quad[seat],Math.min(np,50)); for(let k=1;k<=6;k++){ const o=CN.at(S,(a-k+52)%52); if(o&&o.s!==seat) danger++; } if(np<=50) v-=danger*6; }
      if (v>bv){ bv=v; best=h; } });
    return {t:'move',h:best};
  },
  timeoutAction(S,seat,t){ if (t<(S.rollUntil||0)) return null; return S.phase==='roll'?{t:'roll'}:{t:'move',h:S.moves[0]}; }
};
if (typeof module!=='undefined') module.exports=CN;
