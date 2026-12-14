/* ===================== MẬU BINH (XẬP XÁM) ===================== */
/* Mã lá (core/cards.js): r=c>>2 (0='2' … 12='A'), s=c&3. arr[i] = 13 lá: 0-4 chi đầu (mạnh nhất), 5-9 chi giữa, 10-12 chi cuối (3 lá) */
const MBH_MS=90000;
const MBH = {
  CAT:['Mậu thầu','Đôi','Thú','Sám cô','Sảnh','Thùng','Cù lũ','Tứ quý','Thùng phá sảnh'],
  eval5(cs){
    const rs=cs.map(c=>c>>2).sort((a,b)=>b-a), ss=cs.map(c=>c&3);
    const flush=ss.every(s=>s===ss[0]); const uniq=[...new Set(rs)];
    let straight=-1; if(uniq.length===5){ if(uniq[0]-uniq[4]===4) straight=uniq[0]; else if(uniq.join()==='12,3,2,1,0') straight=3; }
    const cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    const g=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    let cat, tb;
    if (straight>=0 && flush){ cat=8; tb=[straight]; }
    else if (g[0][0]===4){ cat=7; tb=[g[0][1],g[1][1]]; }
    else if (g[0][0]===3 && g[1][0]===2){ cat=6; tb=[g[0][1],g[1][1]]; }
    else if (flush){ cat=5; tb=rs; }
    else if (straight>=0){ cat=4; tb=[straight]; }
    else if (g[0][0]===3){ cat=3; tb=g.map(x=>x[1]); }
    else if (g[0][0]===2 && g[1][0]===2){ cat=2; tb=g.map(x=>x[1]); }
    else if (g[0][0]===2){ cat=1; tb=g.map(x=>x[1]); }
    else { cat=0; tb=rs; }
    let v=cat; for(let i=0;i<5;i++) v=v*13+(tb[i]||0); return v;
  },
  eval3(cs){
    const rs=cs.map(c=>c>>2).sort((a,b)=>b-a); let cat, tb;
    if (rs[0]===rs[2]){ cat=3; tb=[rs[0]]; }
    else if (rs[0]===rs[1]){ cat=1; tb=[rs[0],rs[2]]; }
    else if (rs[1]===rs[2]){ cat=1; tb=[rs[1],rs[0]]; }
    else { cat=0; tb=rs; }
    let v=cat; for(let i=0;i<5;i++) v=v*13+(tb[i]||0); return v;
  },
  cat:v=>Math.floor(v/371293),
  vals(a){ return [MBH.eval5(a.slice(0,5)), MBH.eval5(a.slice(5,10)), MBH.eval3(a.slice(10,13))]; },
  valid(a){ const v=MBH.vals(a); return v[0]>=v[1] && v[1]>=v[2]; },
  /* hệ số thưởng của chi thắng */
  bonus(k,v){ const c=MBH.cat(v); if(k===0) return c===8?5:c===7?4:1; if(k===1) return c===8?10:c===7?8:c===6?2:1; return c===3?3:1; },
  /* tìm cách xếp tốt cho 13 lá */
  arrange(hand, rough){
    const H=hand.slice(), N=13; let best=null, bs=-1;
    const tops=[]; for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)for(let c=b+1;c<N;c++)for(let d=c+1;d<N;d++)for(let e=d+1;e<N;e++){ const cs=[H[a],H[b],H[c],H[d],H[e]]; tops.push([MBH.eval5(cs),[a,b,c,d,e]]); }
    tops.sort((x,y)=>y[0]-x[0]); const cand=[], per={};
    for (const tp of tops){ const c=MBH.cat(tp[0]); per[c]=(per[c]||0)+1; if (cand.length<(rough?5:20) || per[c]<=(rough?2:8)) cand.push(tp); }
    const norm=v=>MBH.cat(v)+(v%371293)/371293;
    for (const [v1,ix] of cand){ const rest=H.filter((_,i)=>!ix.includes(i));
      for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++)for(let d=c+1;d<8;d++)for(let e=d+1;e<8;e++){ const m=[rest[a],rest[b],rest[c],rest[d],rest[e]], v2=MBH.eval5(m); if(v2>v1) continue;
        const l=rest.filter((_,i)=>![a,b,c,d,e].includes(i)), v3=MBH.eval3(l); if(v3>v2) continue;
        const sc=norm(v1)+norm(v2)*1.15+norm(v3)*1.6*8/3; if(sc>bs){ bs=sc; best=ix.map(i=>H[i]).concat(m,l); } } }
    if (!best){ const s=H.slice().sort((a,b)=>(b>>2)-(a>>2)); best=s; }
    return MBH.tidy(best);
  },
  tidy(a){ const srt=cs=>{ const cnt={}; cs.forEach(c=>cnt[c>>2]=(cnt[c>>2]||0)+1); return cs.slice().sort((x,y)=>cnt[y>>2]-cnt[x>>2]||(y>>2)-(x>>2)||y-x); }; return srt(a.slice(0,5)).concat(srt(a.slice(5,10)),srt(a.slice(10,13))); },
  newGame(seats,t,prev){
    const n=seats.length, deck=Cards.deck(), hands=seats.map((_,i)=>deck.slice(i*13,i*13+13).sort((a,b)=>(b>>2)-(a>>2)||b-a));
    const S={ seats:BV.seats(seats), hands, arr:seats.map(()=>null), done:Array(n).fill(false), phase:'arrange', phaseAt:t, turnAt:t, over:false, winner:null, res:null,
      scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, log:[`Ván ${prev?prev.round+1:1}: mỗi người xếp 13 lá thành 3 chi.`] };
    BV.Stake.init(S,prev,20); return S;
  },
  apply(S,seat,a,t){
    if (a.t==='rebuy') return BV.Stake.rebuy(S,seat);
    if (S.over || S.phase!=='arrange' || seat<0 || S.done[seat]) return false;
    if (a.t==='set'){ const x=(a.a||[]).map(Number); if (x.length!==13 || x.slice().sort((p,q)=>p-q).join()!==S.hands[seat].slice().sort((p,q)=>p-q).join()) return false;
      S.arr[seat]=x; S.done[seat]=true; BV.log(S,S.seats[seat].name+' đã xếp xong.'); if (S.done.every(Boolean)) MBH.score(S,t); return true; }
    return false;
  },
  score(S,t){
    const n=S.seats.length, V=S.arr.map(MBH.vals), bad=S.arr.map(a=>!MBH.valid(a)), pts=Array(n).fill(0), chi=S.seats.map(()=>[0,0,0]), sap=S.seats.map(()=>[]);
    for (let i=0;i<n;i++) for (let j=i+1;j<n;j++){
      let d=[0,0,0];
      if (bad[i]&&bad[j]) d=[0,0,0];
      else if (bad[i]) d=[-1,-1,-1].map((x,k)=>-MBH.bonus(k,V[j][k]));
      else if (bad[j]) d=[0,1,2].map(k=>MBH.bonus(k,V[i][k]));
      else d=[0,1,2].map(k=>V[i][k]>V[j][k]?MBH.bonus(k,V[i][k]):V[i][k]<V[j][k]?-MBH.bonus(k,V[j][k]):0);
      let sum=d[0]+d[1]+d[2]; const all=d.every(x=>x>0)?1:d.every(x=>x<0)?-1:0;
      if (all){ sum*=2; sap[all>0?i:j].push(all>0?j:i); }
      pts[i]+=sum; pts[j]-=sum; d.forEach((x,k)=>{ chi[i][k]+=x; chi[j][k]-=x; });
    }
    pts.forEach((p,i)=>S.scores[i]+=p); BV.Stake.settle(S,pts);
    const w=pts.indexOf(Math.max(...pts));
    S.res={pts, chi, bad, sap, names:V.map(v=>v.map(x=>MBH.CAT[MBH.cat(x)]))}; S.phase='show'; S.phaseAt=t; S.over=true; S.winner=pts[w]>0?w:-1;
    S.note=S.winner>=0?`${S.seats[w].name} thắng nhiều chi nhất: +${pts[w]}`:'Ván hòa'; BV.log(S,S.note);
    bad.forEach((b,i)=>{ if(b) BV.log(S,S.seats[i].name+' BINH LỦNG — thua cả 3 chi!'); });
  },
  tick(S,t){ if (!S.over && S.phase==='arrange' && t-S.phaseAt>MBH_MS){ S.seats.forEach((_,i)=>{ if(!S.done[i]){ S.arr[i]=MBH.arrange(S.hands[i],true); S.done[i]=true; } }); MBH.score(S,t); return true; } return false; },
  whoActs(S){ return S.over||S.phase!=='arrange' ? [] : S.seats.map((_,i)=>i).filter(i=>!S.done[i]); },
  botAction(S,seat,t){ if (!S.seats[seat].bot) return null; if (t-S.phaseAt<2500+seat*900) return null; const lv=S.seats[seat].lvl||'med';
    let a=MBH.arrange(S.hands[seat], lv!=='hard'); if (lv==='easy' && Math.random()<.5){ const s=S.hands[seat].slice().sort((x,y)=>(y>>2)-(x>>2)); if (MBH.valid(s)) a=s; } return {t:'set',a}; }
};
if (typeof module!=='undefined') module.exports=MBH;
