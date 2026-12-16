/* ===================== CỜ GÁNH ===================== */
/* Bàn 5×5 giao điểm, ô i = r*5+c. g[i] = -1 trống, 0 quân ghế 0 (phía dưới), 1 quân ghế 1 (phía trên).
   Đường chéo chỉ có ở các điểm (r+c) chẵn. Gánh: đi vào giữa 2 quân địch. Chẹt: kẹp 1 quân địch giữa 2 quân mình. Quân bị bắt đổi màu. */
const CG_MAXMOVES=120;
const CG = {
  DIRS(i){ const r=Math.floor(i/5), c=i%5, d=[[0,1],[1,0],[0,-1],[-1,0]]; if((r+c)%2===0) d.push([1,1],[1,-1],[-1,1],[-1,-1]); return d; },
  at(g,r,c){ return r<0||r>4||c<0||c>4?-2:g[r*5+c]; },
  init(){ const g=Array(25).fill(-1); for(let c=0;c<5;c++){ g[c]=1; g[20+c]=0; } g[5]=1; g[9]=1; g[10]=1; g[14]=0; g[15]=0; g[19]=0; return g; },
  moves(g,s){ const out=[]; for(let i=0;i<25;i++){ if(g[i]!==s) continue; const r=Math.floor(i/5), c=i%5; CG.DIRS(i).forEach(([dr,dc])=>{ if(CG.at(g,r+dr,c+dc)===-1) out.push([i,(r+dr)*5+c+dc]); }); } return out; },
  /* thực hiện nước đi trên g (sửa trực tiếp) → danh sách ô bị lật */
  play(g,s,from,to){
    g[from]=-1; g[to]=s; const e=1-s, r=Math.floor(to/5), c=to%5, flip=new Set();
    CG.DIRS(to).forEach(([dr,dc])=>{
      if (CG.at(g,r+dr,c+dc)===e && CG.at(g,r-dr,c-dc)===e){ flip.add((r+dr)*5+c+dc); flip.add((r-dr)*5+c-dc); }      // gánh
      if (CG.at(g,r+dr,c+dc)===e && CG.at(g,r+2*dr,c+2*dc)===s) flip.add((r+dr)*5+c+dc);                                // chẹt
    });
    flip.forEach(i=>g[i]=s);
    // vây: quân địch nào hết đường đi sau khi bắt cũng bị lật (lặp tới khi ổn định)
    { let ch=true; while(ch){ ch=false; for(let i=0;i<25;i++){ if(g[i]!==e) continue; const rr=Math.floor(i/5), cc=i%5;
        // một nhóm quân bị vây khi không quân nào trong nhóm còn ô trống kề
        const seen=new Set([i]), st=[i]; let free=false; while(st.length){ const x=st.pop(), xr=Math.floor(x/5), xc=x%5; CG.DIRS(x).forEach(([dr,dc])=>{ const v=CG.at(g,xr+dr,xc+dc), j=(xr+dr)*5+xc+dc; if(v===-1) free=true; else if(v===e&&!seen.has(j)){ seen.add(j); st.push(j); } }); }
        if (!free){ seen.forEach(j=>{ g[j]=s; flip.add(j); }); ch=true; } } } }
    return [...flip];
  },
  count(g){ return [g.filter(x=>x===0).length, g.filter(x=>x===1).length]; },
  newGame(seats,t,prev){
    const first=prev?(prev.first+1)%2:Math.floor(Math.random()*2);
    return { seats:BV.seats(seats), g:CG.init(), turn:first, first, n:0, over:false, winner:null, scores:prev?prev.scores.slice():[0,0], round:prev?prev.round+1:1, turnAt:t, seq:0, last:null, log:[`Ván ${prev?prev.round+1:1}: ${seats[first].name} đi trước.`] };
  },
  apply(S,seat,a,t){
    if (S.over || seat!==S.turn || a.t!=='move') return false; const f=+a.f, to=+a.to;
    if (!CG.moves(S.g,seat).some(m=>m[0]===f&&m[1]===to)) return false;
    const fl=CG.play(S.g,seat,f,to); S.n++; S.seq++; S.last={seat,f,to,fl,seq:S.seq};
    if (fl.length) BV.log(S,`${S.seats[seat].name} bắt ${fl.length} quân!`);
    const cnt=CG.count(S.g), opp=1-seat;
    if (!cnt[opp] || !CG.moves(S.g,opp).length){ CG.end(S,seat,cnt[opp]?`${S.seats[opp].name} hết nước đi`:`${S.seats[opp].name} hết quân`); return true; }
    if (S.n>=CG_MAXMOVES){ CG.end(S,cnt[0]===cnt[1]?-1:(cnt[0]>cnt[1]?0:1),`Hết ${CG_MAXMOVES} nước — đếm quân ${cnt[0]} – ${cnt[1]}`); return true; }
    S.turn=opp; S.turnAt=t; return true;
  },
  end(S,w,why){ S.over=true; S.winner=w; S.reason=why; if(w>=0) S.scores[w]++; S.note=(w>=0?S.seats[w].name+' thắng':'Hòa')+' ('+why+').'; BV.log(S,S.note); },
  whoActs(S){ return S.over?[]:[S.turn]; },
  search(g,s,me,depth,alpha,beta){
    const cnt=CG.count(g); if (!cnt[1-me]) return 100+depth; if (!cnt[me]) return -100-depth;
    const ms=CG.moves(g,s); if (!ms.length) return s===me?-100-depth:100+depth;
    if (depth===0) return cnt[me]-cnt[1-me];
    if (s===me){ let v=-1e9; for(const m of ms){ const h=g.slice(); CG.play(h,s,m[0],m[1]); v=Math.max(v,CG.search(h,1-s,me,depth-1,alpha,beta)); alpha=Math.max(alpha,v); if(alpha>=beta) break; } return v; }
    let v=1e9; for(const m of ms){ const h=g.slice(); CG.play(h,s,m[0],m[1]); v=Math.min(v,CG.search(h,1-s,me,depth-1,alpha,beta)); beta=Math.min(beta,v); if(alpha>=beta) break; } return v;
  },
  botAction(S,seat,t){
    if (t<S.turnAt+700) return null; const ms=CG.moves(S.g,seat); if(!ms.length) return null; const lv=S.seats[seat].lvl||'med';
    if (lv==='easy' && Math.random()<.5){ const m=ms[Math.floor(Math.random()*ms.length)]; return {t:'move',f:m[0],to:m[1]}; }
    const depth=lv==='hard'?4:lv==='med'?2:1; let best=ms[0], bv=-1e9;
    ms.forEach(m=>{ const h=S.g.slice(); CG.play(h,seat,m[0],m[1]); const v=CG.search(h,1-seat,seat,depth-1,-1e9,1e9)+Math.random()*.4; if(v>bv){ bv=v; best=m; } });
    return {t:'move',f:best[0],to:best[1]};
  },
  timeoutAction(S,seat){ const m=CG.moves(S.g,seat)[0]; return m?{t:'move',f:m[0],to:m[1]}:null; }
};
if (typeof module!=='undefined') module.exports=CG;
