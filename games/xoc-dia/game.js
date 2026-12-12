/* ===================== XÓC ĐĨA ===================== */
/* 4 đồng xu hai mặt (đỏ / trắng) úp trong bát. Cửa cược: 0 Chẵn, 1 Lẻ, 2 Bốn đỏ, 3 Bốn trắng, 4 Ba đỏ một trắng, 5 Ba trắng một đỏ */
const XD_DOORS=[{id:'chan',name:'Chẵn',pay:1,sub:'0, 2 hoặc 4 đỏ'},{id:'le',name:'Lẻ',pay:1,sub:'1 hoặc 3 đỏ'},{id:'d4',name:'Bốn đỏ',pay:12,sub:'ăn 1 đền 12'},{id:'t4',name:'Bốn trắng',pay:12,sub:'ăn 1 đền 12'},{id:'d3',name:'Ba đỏ, một trắng',pay:3,sub:'ăn 1 đền 3'},{id:'t3',name:'Ba trắng, một đỏ',pay:3,sub:'ăn 1 đền 3'}];
const XD_CHIPS=[10,50,100,500], XD_BET_MS=20000, XD_ROLL_MS=2600, XD_SHOW_MS=5500, XD_START=1000;
const XD = {
  wins(reds){ return [reds%2===0, reds%2===1, reds===4, reds===0, reds===3, reds===1]; },
  newGame(seats,t,prev){
    const S={ tid:(prev&&prev.tid)||Math.random().toString(36).slice(2,10), seats:BV.seats(seats), coins:prev?prev.coins.slice():seats.map(()=>XD_START), round:0, history:prev?prev.history.slice(0,24):[], log:[] };
    XD.newRound(S,t); return S;
  },
  newRound(S,t){ S.round++; S.phase='bet'; S.phaseAt=t; S.bets=S.seats.map(()=>[0,0,0,0,0,0]); S.ready=S.seats.map(()=>false); S.dice=null; S.delta=null;
    S.seats.forEach((p,i)=>{ if (p.bot&&S.coins[i]<10){ S.coins[i]+=500; BV.log(S,`${p.name} được tiếp tế 500 phỉnh.`,20); } }); },
  apply(S,seat,a,t){
    if (a.t==='rebuy'){ if(seat<0||S.seats[seat].bot||S.coins[seat]>=10) return false; S.coins[seat]+=1000; BV.log(S,S.seats[seat].name+' mua thêm 1000 phỉnh.',20); return true; }
    if (S.phase!=='bet' || seat<0 || S.ready[seat]) return false;
    if (a.t==='bet'){ const s=+a.s, v=+a.v; if(!(s>=0&&s<6) || !XD_CHIPS.includes(v) || S.coins[seat]<v) return false;
      if ((s===0&&S.bets[seat][1]) || (s===1&&S.bets[seat][0])) return false;                 // không đặt cả Chẵn lẫn Lẻ
      S.coins[seat]-=v; S.bets[seat][s]+=v; return true; }
    if (a.t==='undo'){ const sum=S.bets[seat].reduce((x,y)=>x+y,0); if(!sum) return false; S.coins[seat]+=sum; S.bets[seat]=[0,0,0,0,0,0]; return true; }
    if (a.t==='ready'){ S.ready[seat]=true; return true; }
    return false;
  },
  tick(S,t){
    if (S.phase==='bet'){ if ((S.ready.every(Boolean) && t-S.phaseAt>1500) || t-S.phaseAt>XD_BET_MS){ S.phase='roll'; S.phaseAt=t; S.dice=[0,0,0,0].map(()=>Math.random()<.5?1:0); S.ready=S.ready.map(()=>true); return true; } }
    else if (S.phase==='roll' && t-S.phaseAt>XD_ROLL_MS){
      S.phase='show'; S.phaseAt=t; const reds=S.dice.reduce((a,b)=>a+b,0), w=XD.wins(reds);
      S.delta=S.seats.map((_,i)=>{ let d=0; S.bets[i].forEach((b,s)=>{ if(!b) return; if(w[s]){ S.coins[i]+=b+b*XD_DOORS[s].pay; d+=b*XD_DOORS[s].pay; } else d-=b; }); return d; });
      S.history.unshift(reds); if (S.history.length>24) S.history.length=24;
      const best=S.delta.reduce((m,d,i)=>d>S.delta[m]?i:m,0);
      BV.log(S,`Ván ${S.round}: ${reds} đỏ ${4-reds} trắng — ${reds%2?'LẺ':'CHẴN'}${S.delta[best]>0?` · ${S.seats[best].name} thắng ${S.delta[best]} phỉnh`:''}`,20); return true; }
    else if (S.phase==='show' && t-S.phaseAt>XD_SHOW_MS){ XD.newRound(S,t); return true; }
    return false;
  },
  whoActs(S){ return S.phase==='bet' ? S.seats.map((_,i)=>i).filter(i=>!S.ready[i]) : []; },
  botAction(S,seat,t){
    if (!S.seats[seat].bot) return {t:'ready'};
    if (t-S.phaseAt<1500+seat*500) return null;
    const lv=S.seats[seat].lvl||'med', placed=S.bets[seat].reduce((x,y)=>x+y,0), budget=Math.max(10,Math.floor(S.coins[seat]*(lv==='easy'?.18:lv==='hard'?.04:.07)));
    if (placed>=budget || S.coins[seat]<10 || (placed>0&&Math.random()<.35)) return {t:'ready'};
    const chips=XD_CHIPS.filter(c=>c<=S.coins[seat] && c<=Math.max(10,budget-placed)); if(!chips.length) return {t:'ready'};
    let s=Math.random()<.7?(S.bets[seat][1]?1:S.bets[seat][0]?0:Math.floor(Math.random()*2)):2+Math.floor(Math.random()*4);
    return {t:'bet', s, v:chips[Math.floor(Math.random()*chips.length)]};
  }
};
if (typeof module!=='undefined') module.exports=XD;
