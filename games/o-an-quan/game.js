/* ===================== Ô ĂN QUAN ===================== */
/* Bàn 12 ô xếp vòng: 0 = quan trái, 1..5 = ô dân của ghế 0 (hàng dưới, trái → phải), 6 = quan phải, 7..11 = ô dân của ghế 1 (hàng trên, phải → trái).
   b[i] = số dân trong ô, q[i] = 1 nếu ô quan còn viên quan. Quan = 10 điểm, dân = 1 điểm. */
const OAQ_STEP=230, OAQ_MAX=100;
const OAQ = {
  own(seat){ return seat===0?[1,2,3,4,5]:[7,8,9,10,11]; },
  newGame(seats,t,prev){
    const b=Array(12).fill(5); b[0]=0; b[6]=0; const q=Array(12).fill(0); q[0]=1; q[6]=1;
    const first=prev?(prev.first+1)%2:Math.floor(Math.random()*2);
    return { seats:BV.seats(seats), b, q, cap:[0,0], turn:first, first, over:false, winner:null, scores:prev?prev.scores.slice():[0,0], round:prev?prev.round+1:1,
      turnAt:t, busyUntil:0, mv:null, seq:0, log:[`Ván ${prev?prev.round+1:1}: ${seats[first].name} đi trước.`] };
  },
  empty(S,i){ return S.b[i]===0 && !S.q[i]; },
  /* chạy 1 nước trên bản sao (b,q) → {steps, gain}. steps: [k,i] k = 'pick'|'sow'|'eat'|'skip' */
  sim(b,q,i,dir){
    b=b.slice(); q=q.slice(); const steps=[]; let gain=0, hand=b[i], pos=i; b[i]=0; steps.push(['pick',i]);
    const nx=p=>(p+dir+12)%12, isQ=p=>p===0||p===6, emp=p=>b[p]===0&&!q[p]; let guard=0;
    while (guard++<400){
      while (hand>0){ pos=nx(pos); b[pos]++; hand--; steps.push(['sow',pos]); }
      const n1=nx(pos);
      if (!emp(n1)){ if (isQ(n1)) break; hand=b[n1]; b[n1]=0; pos=n1; steps.push(['pick',n1]); continue; }      // ô kế có dân: bốc rải tiếp; gặp ô quan thì dừng
      // ô kế trống: ăn ô sau nó (ăn liên tiếp nếu cách 1 ô trống)
      let p=n1, ate=false;
      while (emp(p) && !emp(nx(p))){ const e=nx(p); if (q[e] && b[e]<5){ steps.push(['skip',e]); break; }      // quan non (dưới 5 dân): chưa được ăn
        gain+=b[e]+10*q[e]; steps.push(['eat',e,b[e]+10*q[e]]); b[e]=0; q[e]=0; p=nx(e); ate=true; if(guard++>400) break; }
      break;
    }
    return {b,q,steps,gain};
  },
  moves(S,seat){ const out=[]; OAQ.own(seat).forEach(i=>{ if(S.b[i]>0){ out.push([i,1]); out.push([i,-1]); } }); return out; },
  apply(S,seat,a,t){
    if (S.over || seat!==S.turn || a.t!=='move' || t<S.busyUntil-600) return false;
    const i=+a.i, dir=+a.dir>0?1:-1; if (!OAQ.own(seat).includes(i) || S.b[i]<=0) return false;
    const pre={b:S.b.slice(),q:S.q.slice(),cap:S.cap.slice()}, r=OAQ.sim(S.b,S.q,i,dir);
    S.b=r.b; S.q=r.q; S.cap[seat]+=r.gain; S.seq++;
    S.mv={seat,i,dir,steps:r.steps,pre,gain:r.gain,seq:S.seq,at:t}; S.busyUntil=t+r.steps.length*OAQ_STEP+500;
    BV.log(S,`${S.seats[seat].name} rải ô ${OAQ.own(seat).indexOf(i)+1} sang ${dir>0?'phải':'trái'}${r.gain?' — ăn '+r.gain+' điểm':''}.`);
    if (!S.q[0] && !S.q[6]){ S.cap[seat]+=S.b[0]+S.b[6]; S.b[0]=0; S.b[6]=0; OAQ.finish(S); return true; }      // hết quan: tàn dân, thu quân
    S.nmv=(S.nmv||0)+1; if (S.nmv>=OAQ_MAX){ S.capped=true; OAQ.finish(S); return true; }                          // quá 100 nước: thu quân, đếm điểm
    S.turn=1-seat; S.turnAt=S.busyUntil;
    // người sắp đi hết dân trên 5 ô nhà mình: rải lại mỗi ô 1 dân (lấy từ điểm đã ăn, thiếu thì vay)
    const o=OAQ.own(S.turn); if (o.every(j=>S.b[j]===0)){ o.forEach(j=>S.b[j]=1); S.cap[S.turn]-=5; S.refill=S.seq; BV.log(S,`${S.seats[S.turn].name} hết dân — rải lại 5 dân vào ô nhà mình${S.cap[S.turn]<0?' (vay)':''}.`); }
    return true;
  },
  finish(S){
    [0,1].forEach(s=>OAQ.own(s).forEach(j=>{ S.cap[s]+=S.b[j]; S.b[j]=0; }));
    S.over=true; S.winner=S.cap[0]===S.cap[1]?-1:(S.cap[0]>S.cap[1]?0:1); S.reason='hetquan';
    if (S.winner>=0){ S.scores[S.winner]++; S.note=`${S.capped?'Hết '+OAQ_MAX+' nước, thu quân đếm điểm!':'Hết quan, toàn dân kéo về!'} ${S.seats[S.winner].name} thắng ${S.cap[S.winner]} – ${S.cap[1-S.winner]}.`; } else S.note=`${S.capped?'Hết '+OAQ_MAX+' nước.':'Hết quan, toàn dân kéo về!'} Hòa ${S.cap[0]} – ${S.cap[1]}.`;
    BV.log(S,S.note);
  },
  whoActs(S){ return S.over?[]:[S.turn]; },
  evalMove(S,seat,m,depth){ const r=OAQ.sim(S.b,S.q,m[0],m[1]); let v=r.gain; if (depth>0){ const T={b:r.b,q:r.q}; const opp=1-seat; let o=OAQ.own(opp); if(o.every(j=>T.b[j]===0)){ T.b=T.b.slice(); o.forEach(j=>T.b[j]=1); v+=5; }
      let best=0; OAQ.moves(T,opp).forEach(mm=>{ best=Math.max(best,OAQ.evalMove(T,opp,mm,depth-1)); }); v-=best; } return v; },
  /* Khó: tính trước nhiều nước (cắt tỉa alpha-beta), tính cả dân còn lại ở nhà và lúc hết quan. han: số lần thử tối đa để máy yếu không khựng */
  tim(b,q,seat,depth,al,be,cnt){
    if (!q[0]&&!q[6]){ let v=b[0]+b[6]; v=-v; OAQ.own(seat).forEach(j=>v+=b[j]); OAQ.own(1-seat).forEach(j=>v-=b[j]); return v; }   // quân lẻ ở ô quan thuộc người vừa đi
    let phat=0; const o=OAQ.own(seat); if (o.every(j=>b[j]===0)){ b=b.slice(); o.forEach(j=>b[j]=1); phat=-5; }
    if (depth<=0||cnt.n>cnt.han){ let v=0; o.forEach(j=>v+=b[j]); OAQ.own(1-seat).forEach(j=>v-=b[j]); return v*.35+phat; }
    const ms=[]; o.forEach(i=>{ if(b[i]>0) [1,-1].forEach(d=>{ cnt.n++; ms.push(OAQ.sim(b,q,i,d)); }); }); ms.sort((x,y)=>y.gain-x.gain);
    let best=-1e9; for (const r of ms){ const v=r.gain-OAQ.tim(r.b,r.q,1-seat,depth-1,-(be-phat-r.gain),-(al-phat-r.gain),cnt); if (v>best) best=v; if (best+phat>al) al=best+phat; if (al>=be) break; }
    return best+phat;
  },
  kho(S,seat,ms){ let best=null; const cnt={n:0,han:6000}; let th=ms.map(m=>({m,r:OAQ.sim(S.b,S.q,m[0],m[1]),v:0}));
    for (let d=2;d<=7&&cnt.n<cnt.han;d++){ th.forEach(x=>{ x.w=x.r.gain-OAQ.tim(x.r.b,x.r.q,1-seat,d-1,-1e9,1e9,cnt); }); if (cnt.n>cnt.han&&best) break; th.forEach(x=>x.v=x.w); th.sort((x,y)=>y.v-x.v); best=th[0].m; }
    return best; },
  botAction(S,seat,t){
    if (t<S.busyUntil+500) return null; const ms=OAQ.moves(S,seat); if(!ms.length) return null; const lv=S.seats[seat].lvl||'med';
    if (lv==='easy' && Math.random()<.6){ const m=ms[Math.floor(Math.random()*ms.length)]; return {t:'move',i:m[0],dir:m[1]}; }
    if (lv==='hard'){ const m=OAQ.kho(S,seat,ms); if (m) return {t:'move',i:m[0],dir:m[1]}; }
    let best=null, bv=-1e9; ms.forEach(m=>{ const v=OAQ.evalMove(S,seat,m,lv==='hard'?2:lv==='med'?1:0)+Math.random()*.5; if(v>bv){ bv=v; best=m; } });
    return {t:'move',i:best[0],dir:best[1]};
  },
  timeoutAction(S,seat,t){ if (t<S.busyUntil) return null; const ms=OAQ.moves(S,seat); if(!ms.length) return null; const m=ms[0]; return {t:'move',i:m[0],dir:m[1]}; }
};
if (typeof module!=='undefined') module.exports=OAQ;
