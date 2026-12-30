/* ===================== CỜ CÁ NGỰA ===================== */
/* LUẬT ĐANG DÙNG: Cờ Cá Ngựa Việt Nam, 2 xúc xắc (theo mô tả trên Wikipedia tiếng Việt). Người và máy dùng chung một bộ luật.
   Bàn: vòng ngoài 56 ô, 4 ô xuất quân cách nhau 14 bước, cửa chuồng nằm SÁT NGAY TRƯỚC ô xuất quân. Chạy ngược chiều kim đồng hồ.
   Mỗi ghế có góc q (0 xanh dương, 1 vàng, 2 xanh lá, 3 đỏ), 4 ngựa.
   Vị trí ngựa p: -1 = trong khu xuất phát, 0..55 = trên vòng (0 là ô xuất quân, 55 là cửa chuồng), 56..61 = nấc 1..6.
   Ô tuyệt đối trên vòng = (q*14 + p) % 56. Tọa độ vẽ nằm riêng ở board.js.
   - Đổ đôi hoặc 1–6: được ra quân và được tung tiếp, cho tới khi không còn ra đôi hoặc 1–6.
   - Trên vòng: đi đúng tổng hai viên, không được nhảy qua ngựa nào; dừng đúng ô có ngựa đối thủ thì đá.
   - Về chuồng: dừng đúng cửa bằng tổng hai viên; hoặc một viên vừa đủ tới cửa thì viên kia đưa thẳng lên nấc mang số đó.
   - Đứng ở cửa: ra n (một viên, hoặc tổng nếu không quá 6) thì vào nấc n. Trong chuồng: lên từng nấc, phải ra đúng số của nấc kế tiếp.
   - Thắng khi 4 ngựa đứng ở nấc 3, 4, 5, 6. */
const CN_ROLL_MS=1500, CN_STEP_MS=230, CN_LEN=56, CN_GATE=55, CN_TOP=61, CN_KICK_MS=850;
const CN_COL=['#2f7de1','#f2b233','#2faa5f','#e5484d'], CN_NAME=['Xanh dương','Vàng','Xanh lá','Đỏ'];
const CN = {
  quads(n){ return n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3]; },
  abs(q,p){ return (q*14+p)%CN_LEN; },
  step(p){ return p>CN_GATE?p-CN_GATE:0; },                                             // nấc 1..6 (0 = chưa vào chuồng)
  newGame(seats,t,prev){
    const n=seats.length, first=prev&&prev.winner>=0&&prev.winner<n?prev.winner:Math.floor(Math.random()*n);
    return { bd:2, seats:BV.seats(seats), quad:CN.quads(n), horses:seats.map(()=>[-1,-1,-1,-1]), turn:first, phase:'roll', die:0, dice:null, moves:[], rolls:0, over:false, winner:null,
      scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, last:null, log:[`Ván ${prev?prev.round+1:1}: ${seats[first].name} đổ xúc xắc trước.`] };
  },
  /* ngựa nào (của ai) đang đứng ở ô tuyệt đối a */
  at(S,a){ for(let s=0;s<S.seats.length;s++) for(let h=0;h<4;h++){ const p=S.horses[s][h]; if(p>=0&&p<=CN_GATE&&CN.abs(S.quad[s],p)===a) return {s,h}; } return null; },
  /* ô đích khi ngựa h đi d ô; -2 = không đi được. out=true: nước ra quân. dc: hai viên vừa tung (cần cho nước vào thẳng chuồng) */
  target(S,seat,h,d,out,dc){
    const p=S.horses[seat][h], q=S.quad[seat], mine=S.horses[seat];
    if (p<0){ if(!out) return -2; const o=CN.at(S,CN.abs(q,0)); return o&&o.s===seat?-2:0; }
    if (out||d<1) return -2;
    const np=p+d;
    if (p<CN_GATE){                                                                            // trên vòng ngoài
      if (np>CN_GATE){                                                                         // vào thẳng chuồng: một viên tới đúng cửa, viên kia là số nấc
        const r=CN_GATE-p, n=np-CN_GATE; if (!dc || !((dc[0]===r&&dc[1]===n)||(dc[1]===r&&dc[0]===n))) return -2;
        for (let k=p+1;k<=CN_GATE;k++) if (CN.at(S,CN.abs(q,k))) return -2;
        for (let k=CN_GATE+1;k<=np;k++) if (mine.includes(k)) return -2;
        return np; }
      for (let k=p+1;k<np;k++) if (CN.at(S,CN.abs(q,k))) return -2;                            // có ngựa chắn đường: không được nhảy qua
      const o=CN.at(S,CN.abs(q,np)); if (o && o.s===seat) return -2; return np; }
    if (np>CN_TOP) return -2;                                                                  // vào chuồng / lên nấc: không nhảy qua ngựa nhà
    for (let k=p+1;k<=np;k++) if (mine.includes(k)) return -2;
    return np;
  },
  special(dc){ return dc[0]===dc[1] || (dc[0]+dc[1]===7 && (dc[0]===1||dc[0]===6)); },          // đổ đôi hoặc 1–6
  /* các nước đi hợp lệ: [ngựa, số ô] (số ô = 0 là ra quân).
     Vòng ngoài: luôn đi bằng tổng hai viên (kể cả nước vào thẳng chuồng).
     Ở cửa chuồng: một viên (hoặc tổng nếu ≤ 6) ra n thì vào nấc n. Trong chuồng: có đúng số nấc kế tiếp thì lên 1 nấc. */
  legal(S,seat,dc){
    const out=[], sum=dc[0]+dc[1], sp=CN.special(dc), vals=[...new Set([dc[0],dc[1],sum])];
    for (let h=0;h<4;h++){ const p=S.horses[seat][h];
      if (p<0){ if (sp && CN.target(S,seat,h,0,true)>-2) out.push([h,0]); continue; }
      let ds;
      if (p<CN_GATE) ds=[sum];
      else if (p===CN_GATE) ds=vals.filter(v=>v<=6);
      else ds=vals.includes(CN.step(p)+1)?[1]:[];
      ds.forEach(d=>{ if (CN.target(S,seat,h,d,false,dc)>-2) out.push([h,d]); }); }
    return out;
  },
  pass(S,t){ const n=S.seats.length; if (S.dice && CN.special(S.dice)){ S.phase='roll'; } else { S.turn=(S.turn+1)%n; S.rolls=0; S.phase='roll'; } S.turnAt=t; },
  apply(S,seat,a,t){
    if (S.over || seat!==S.turn) return false; const nm=S.seats[seat].name;
    if (a.t==='roll' && S.phase==='roll'){ if (t<(S.rollUntil||0)) return false; const dc=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]; S.dice=dc; S.die=dc[0]+dc[1]; S.rolls++; S.seq++; S.moves=CN.legal(S,seat,dc);
      S.last={k:'roll',seat,d:dc,seq:S.seq,none:!S.moves.length,at:t}; S.rollUntil=t+CN_ROLL_MS;
      if (!S.moves.length){ BV.log(S,`${nm} tung ${dc[0]} và ${dc[1]} — không đi được.`); S.rollUntil=t+CN_ROLL_MS+900; CN.pass(S,S.rollUntil); } else { S.phase='move'; S.turnAt=S.rollUntil; }
      return true; }
    if (a.t==='move' && S.phase==='move'){ if (t<(S.rollUntil||0)-150) return false; const h=+a.h; let d=a.d==null?null:+a.d;
      const opts=S.moves.filter(m=>m[0]===h); if(!opts.length) return false; if (d==null) d=Math.max(...opts.map(m=>m[1])); if(!opts.some(m=>m[1]===d)) return false;
      const from=S.horses[seat][h], np=CN.target(S,seat,h,d,from<0,S.dice); if (np<0) return false; let kick=null;
      if (np<=CN_GATE){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if (o && o.s!==seat){ S.horses[o.s][o.h]=-1; kick=o; } }
      S.horses[seat][h]=np; S.seq++; S.last={k:'move',seat,h,from,to:np,kick,seq:S.seq};
      BV.log(S,`${nm} tung ${S.dice[0]} và ${S.dice[1]}: ${from<0?'ra quân':np>CN_GATE?(from<CN_GATE?'vào thẳng nấc ':from===CN_GATE?'vào nấc ':'lên nấc ')+CN.step(np):np===CN_GATE?'đi '+d+' ô vào cửa chuồng':'đi '+d+' ô'}${kick?' và đá ngựa của '+S.seats[kick.s].name+' về chuồng':''}.`);
      if (S.horses[seat].every(p=>CN.step(p)>=3)){ S.over=true; S.winner=seat; S.scores[seat]++; S.note=`${nm} đưa cả 4 ngựa về đích — thắng!`; BV.log(S,S.note); return true; }
      /* chờ ngựa đi từng bước xong (và hiệu ứng đá) rồi mới tới lượt tung tiếp */
      const until=t+(from<0?1:np-from)*CN_STEP_MS+350+(kick?CN_KICK_MS:0); S.rollUntil=until; CN.pass(S,until); return true; }
    return false;
  },
  whoActs(S){ return S.over?[]:[S.turn]; },
  botAction(S,seat,t){
    if (t<S.turnAt+500 || t<(S.rollUntil||0)+300) return null;
    if (S.phase==='roll') return {t:'roll'};
    const lv=S.seats[seat].lvl||'med', ms=S.moves; if (lv==='easy' || lv==='med' && Math.random()<.45){ /* Vừa: gần nửa số lượt đi tuỳ hứng, để khác hẳn mức Khó (đo 30/12: trước đó Vừa mạnh ngang Khó) */ const m=ms[Math.floor(Math.random()*ms.length)]; return {t:'move',h:m[0],d:m[1]}; }
    let best=ms[0], bv=-1e9; ms.forEach(m=>{ const h=m[0], p=S.horses[seat][h], np=CN.target(S,seat,h,m[1],p<0,S.dice); let v=Math.random();
      if (np<=CN_GATE){ const o=CN.at(S,CN.abs(S.quad[seat],np)); if(o) v+=60+S.horses[o.s][o.h]; }
      if (p<0) v+=35; if (np===CN_GATE) v+=40; if (np>CN_GATE&&p<=CN_GATE) v+=30+np; if (p>CN_GATE) v+=25; v+=np*0.4;
      if (lv==='hard' && np<CN_GATE){ let danger=0; const a=CN.abs(S.quad[seat],np); for(let k=2;k<=12;k++){ const o=CN.at(S,(a-k+CN_LEN)%CN_LEN); if(o&&o.s!==seat&&S.horses[o.s][o.h]+k<=CN_GATE) danger+=(6-Math.abs(7-k))/6; } v-=danger*7; }
      if (v>bv){ bv=v; best=m; } });
    return {t:'move',h:best[0],d:best[1]};
  },
  timeoutAction(S,seat,t){ if (t<(S.rollUntil||0)) return null; return S.phase==='roll'?{t:'roll'}:{t:'move',h:S.moves[0][0],d:S.moves[0][1]}; }
};
if (typeof module!=='undefined') module.exports=CN;
