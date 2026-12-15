/* ===================== CỜ CÁ NGỰA ===================== */
/* Vòng ngoài 52 ô. Mỗi ghế có góc q (0 dưới, 1 trái, 2 trên, 3 phải), 4 ngựa.
   Vị trí ngựa p: -1 = trong chuồng, 0..50 = trên vòng (0 là ô xuất phát, 50 là ô cửa chuồng đích), 51..56 = 6 nấc đường về đích.
   Tung 2 xúc xắc: đi bằng tổng; đổ đôi hoặc 1–6 thì được ra quân và tung thêm.
   Ô tuyệt đối trên vòng = (q*13 + p) % 52. Thắng khi 4 ngựa đứng ở 4 nấc cao nhất (53..56). */
const CN_ROLL_MS=1700, CN_STEP_MS=210;
const CN_COL=['#e5484d','#2f7de1','#f2b233','#2faa5f'], CN_NAME=['Đỏ','Xanh dương','Vàng','Xanh lá'];
const CN = {
  quads(n){ return n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3]; },
  abs(q,p){ return (q*13+p)%52; },
  newGame(seats,t,prev){
    const n=seats.length, first=prev&&prev.winner>=0&&prev.winner<n?prev.winner:Math.floor(Math.random()*n);
    return { seats:BV.seats(seats), quad:CN.quads(n), horses:seats.map(()=>[-1,-1,-1,-1]), turn:first, phase:'roll', die:0, dice:null, moves:[], rolls:0, over:false, winner:null,
      scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, last:null, log:[`Ván ${prev?prev.round+1:1}: ${seats[first].name} đổ xúc xắc trước.`] };
  },
  /* ngựa nào (của ai) đang đứng ở ô tuyệt đối a */
  at(S,a){ for(let s=0;s<S.seats.length;s++) for(let h=0;h<4;h++){ const p=S.horses[s][h]; if(p>=0&&p<=50&&CN.abs(S.quad[s],p)===a) return {s,h}; } return null; },
  /* ô đích khi ngựa h đi d ô; -2 = không đi được. out=true: nước ra quân */
  target(S,seat,h,d,out){
    const p=S.horses[seat][h], q=S.quad[seat], mine=S.horses[seat];
    if (p<0){ if(!out) return -2; return mine.includes(0)?-2:0; }
    if (out) return -2;
    const np=p+d; if (np>56) return -2;
    if (np<=50){ const o=CN.at(S,CN.abs(q,np)); if (o && o.s===seat) return -2; }                 // không đáp lên ngựa nhà (được nhảy qua ngựa khác)
    else if (mine.includes(np)) return -2;
    return np;
  },
  special(dc){ return dc[0]===dc[1] || (dc[0]+dc[1]===7 && (dc[0]===1||dc[0]===6)); },          // đổ đôi hoặc 1–6
  /* các nước đi hợp lệ: [ngựa, số ô] (số ô = 0 là ra quân). Trên vòng ngoài đi bằng tổng 2 xúc xắc; đã vào đường về đích thì được dùng tổng hoặc từng viên */
  legal(S,seat,dc){
    const out=[], sum=dc[0]+dc[1], sp=CN.special(dc);
    for (let h=0;h<4;h++){ const p=S.horses[seat][h];
      if (p<0){ if (sp && CN.target(S,seat,h,0,true)>-2) out.push([h,0]); continue; }
      const ds=p>=51?[...new Set([sum,dc[0],dc[1]])]:[sum];
      ds.forEach(d=>{ if (CN.target(S,seat,h,d)>-2) out.push([h,d]); }); }
    return out;
  },
  pass(S,t){ const n=S.seats.length; if (S.dice && CN.special(S.dice) && S.rolls<3){ S.phase='roll'; } else { S.turn=(S.turn+1)%n; S.rolls=0; S.phase='roll'; } S.turnAt=t; },
  apply(S,seat,a,t){
    if (S.over || seat!==S.turn) return false; const nm=S.seats[seat].name;
    if (a.t==='roll' && S.phase==='roll'){ if (t<(S.rollUntil||0)) return false; const dc=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]; S.dice=dc; S.die=dc[0]+dc[1]; S.rolls++; S.seq++; S.moves=CN.legal(S,seat,dc);
      S.last={k:'roll',seat,d:dc,seq:S.seq,none:!S.moves.length,at:t}; S.rollUntil=t+CN_ROLL_MS;
      if (!S.moves.length){ BV.log(S,`${nm} tung ${dc[0]} và ${dc[1]} — không đi được.`); S.rollUntil=t+CN_ROLL_MS+900; CN.pass(S,S.rollUntil); } else { S.phase='move'; S.turnAt=S.rollUntil; }
      return true; }
    if (a.t==='move' && S.phase==='move'){ if (t<(S.rollUntil||0)-150) return false; const h=+a.h; let d=a.d==null?null:+a.d;
      const opts=S.moves.filter(m=>m[0]===h); if(!opts.length) return false; if (d==null) d=Math.max(...opts.map(m=>m[1])); if(!opts.some(m=>m[1]===d)) return false;
      const from=S.horses[seat][h], np=CN.target(S,seat,h,d,from<0); if (np<0) return false; let kick=null;
      if (np<=50){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if (o && o.s!==seat){ S.horses[o.s][o.h]=-1; kick=o; } }
      S.horses[seat][h]=np; S.seq++; S.last={k:'move',seat,h,from,to:np,kick,seq:S.seq};
      BV.log(S,`${nm} tung ${S.dice[0]} và ${S.dice[1]}: ${from<0?'ra quân':np>50?'lên nấc '+(np-50):'đi '+d+' ô'}${kick?' và đá ngựa của '+S.seats[kick.s].name+' về chuồng':''}.`);
      if (S.horses[seat].every(p=>p>=53)){ S.over=true; S.winner=seat; S.scores[seat]++; S.note=`${nm} đưa cả 4 ngựa về đích — thắng!`; BV.log(S,S.note); return true; }
      /* chờ ngựa đi từng bước xong (và hiệu ứng đá) rồi mới tới lượt tung tiếp */
      const until=t+(from<0?1:np-from)*CN_STEP_MS+350+(kick?1100:0); S.rollUntil=until; CN.pass(S,until); return true; }
    return false;
  },
  whoActs(S){ return S.over?[]:[S.turn]; },
  botAction(S,seat,t){
    if (t<S.turnAt+500 || t<(S.rollUntil||0)+300) return null;
    if (S.phase==='roll') return {t:'roll'};
    const lv=S.seats[seat].lvl||'med', ms=S.moves; if (lv==='easy'){ const m=ms[Math.floor(Math.random()*ms.length)]; return {t:'move',h:m[0],d:m[1]}; }
    let best=ms[0], bv=-1e9; ms.forEach(m=>{ const h=m[0], p=S.horses[seat][h], np=CN.target(S,seat,h,m[1],p<0); let v=Math.random();
      if (np<=50){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if(o) v+=60+S.horses[o.s][o.h]; }
      if (p<0) v+=35; if (np>50&&p<=50) v+=45; if (np>=53&&p<53) v+=50; if (p>=53) v-=20; v+=np*0.4;
      if (lv==='hard' && np<=50){ let danger=0; const a=CN.abs(S.quad[seat],np); for(let k=2;k<=12;k++){ const o=CN.at(S,(a-k+52)%52); if(o&&o.s!==seat) danger+=(6-Math.abs(7-k))/6; } v-=danger*7; }
      if (v>bv){ bv=v; best=m; } });
    return {t:'move',h:best[0],d:best[1]};
  },
  timeoutAction(S,seat,t){ if (t<(S.rollUntil||0)) return null; return S.phase==='roll'?{t:'roll'}:{t:'move',h:S.moves[0][0],d:S.moves[0][1]}; }
};
if (typeof module!=='undefined') module.exports=CN;
