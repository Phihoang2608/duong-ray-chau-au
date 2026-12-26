/* ===================== ĐÊM HỘI ĐÈN LỒNG — luật và máy chơi =====================
   Game suy luận 21 lá, 2–6 người. Mỗi người giữ 1 lá kín; tới lượt rút 1, đánh 1 rồi làm theo lá vừa đánh.
   0 Đom Đóm ×2 · 1 Cú Mèo ×6 · 2 Mèo Mun ×2 · 3 Trâu Mộng ×2 · 4 Rùa Đá ×2 · 5 Khỉ Con ×2 · 6 Cáo Đỏ ×2 · 7 Cò Trắng ×1 · 8 Công Lam ×1 · 9 Thỏ Ngọc ×1
   Bản gốc 2012 (S.goc): 16 lá, 2–4 người, bỏ Đom Đóm và Cáo Đỏ, chỉ 5 Cú Mèo; Cò Trắng, Công Lam, Thỏ Ngọc mang số 6, 7, 8. Mã lá c trong máy vẫn là 7, 8, 9; số in trên lá lấy ở val(). Hòa thì so tổng số các lá đã ra.
   Trạng thái S là JSON thuần để gửi qua mạng. */
const DL=(()=>{
  const CNT=[2,6,2,2,2,2,2,1,1,1], CNTG=[0,5,2,2,2,2,0,1,1,1], cnt=S=>S&&S.goc?CNTG:CNT, val=(S,c)=>S&&S.goc&&c>6?c-1:c;
  const C=[
    {n:'Đom Đóm',a:'Để dành quà',d:'Không làm gì ngay. Hết vòng, nếu chỉ mình bạn trong số người còn đèn đã ra Đom Đóm thì được thêm 1 đèn thưởng.'},
    {n:'Cú Mèo',a:'Đoán lá',d:'Chọn một người và gọi tên một lá (trừ Cú Mèo). Đoán trúng lá họ đang cầm thì họ tắt đèn.'},
    {n:'Mèo Mun',a:'Xem trộm',d:'Chọn một người và xem kín lá họ đang cầm.'},
    {n:'Trâu Mộng',a:'So số',d:'Chọn một người, hai bên so kín lá trên tay. Ai nhỏ hơn thì tắt đèn. Bằng nhau thì không sao.'},
    {n:'Rùa Đá',a:'Che chắn',d:'Cho tới lượt sau của bạn, không ai chọn được bạn.'},
    {n:'Khỉ Con',a:'Bắt bỏ lá',d:'Chọn một người, kể cả bạn. Người đó bỏ lá trên tay (không dùng tác dụng) rồi rút lá mới.'},
    {n:'Cáo Đỏ',a:'Rút 2 chọn 1',d:'Rút thêm 2 lá, giữ lại 1, đặt các lá còn lại xuống đáy chồng theo thứ tự bạn muốn.'},
    {n:'Cò Trắng',a:'Đổi lá',d:'Chọn một người và đổi lá trên tay với họ.'},
    {n:'Công Lam',a:'Buộc phải ra',d:'Không có tác dụng. Nhưng nếu cầm chung với Khỉ Con hoặc Cò Trắng thì bắt buộc phải đánh Công Lam.'},
    {n:'Thỏ Ngọc',a:'Đừng để lộ',d:'Lá lớn nhất. Nếu bạn đánh hoặc phải bỏ lá này vì bất kỳ lý do gì, bạn tắt đèn ngay.'}];
  const GOAL=(n,goc)=>goc===true?({2:7,3:5,4:4})[n]:({2:6,3:5,4:4})[n]||3;
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const mkDeck=S=>{ const d=[]; cnt(S).forEach((k,v)=>{ for(let i=0;i<k;i++) d.push(v); }); return shuffle(d); };
  const nm=(S,i)=>S.seats[i].name;
  const log=(S,m)=>{ S.log.unshift(m); if(S.log.length>60) S.log.length=60; };
  const ev=(S,o)=>{ o.n=++S.seq; S.ev=o; };
  const alive=S=>S.out.map((o,i)=>o?-1:i).filter(i=>i>=0);

  function newGame(seats,t,ban){ const N=seats.length, goc=ban==='goc'&&N<=4;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,goc,goal:GOAL(N,goc),
      deck:[],aside:null,up:[],hand:[],pl:[],out:[],safe:[],tok:seats.map(()=>0),kn:[],priv:{},step:'play',turn:0,start:0,round:0,
      rs:null,ready:[],seq:0,ev:null,phase:'play',winner:-1,winners:[],log:[],turnAt:t};
    startRound(S,t); return S; }
  function startRound(S,t){ const N=S.N; S.round++; S.deck=mkDeck(S); S.aside=S.deck.pop(); S.up=N===2?[S.deck.pop(),S.deck.pop(),S.deck.pop()]:[];
    S.hand=S.seats.map(()=>[S.deck.pop()]); S.pl=S.seats.map(()=>[]); S.out=S.seats.map(()=>false); S.safe=S.seats.map(()=>false);
    S.kn=S.seats.map(()=>S.seats.map(()=>null)); S.priv={}; S.rs=null; S.ready=[]; S.step='play';
    log(S,'Vòng '+S.round+' bắt đầu, '+nm(S,S.start)+' đi trước.'); ev(S,{t:'round'}); beginTurn(S,S.start,t); }
  function beginTurn(S,i,t){ S.turn=i; S.safe[i]=false; S.hand[i].push(S.deck.pop()); S.step='play'; S.turnAt=t; }

  /* bài phải đánh Công Lam? */
  const mustEight=h=>h.includes(8)&&(h.includes(5)||h.includes(7));
  const canPlay=(S,seat,c)=>S.hand[seat].includes(c)&&(!mustEight(S.hand[seat])||c===8);
  /* những người có thể chọn khi đánh lá c (Khỉ Con được chọn chính mình) */
  function targets(S,seat,c){ const o=alive(S).filter(i=>i!==seat&&!S.safe[i]); return c===5?o.concat([seat]):[1,2,3,7].includes(c)?o:[]; }

  function drop(S,i,c,how){ S.pl[i].push({c,h:how}); S.kn.forEach(k=>{ if(k[i]===c) k[i]=null; }); }
  function knock(S,i){ if(S.out[i]) return; S.out[i]=true; S.hand[i].splice(0).forEach(c=>drop(S,i,c,'x')); S.kn.forEach(k=>{ k[i]=null; }); }
  const learn=(S,who,i,c)=>{ if(who!==i) S.kn[who][i]=c; };

  function endTurn(S,t){ const a=alive(S);
    if(a.length===1) return endRound(S,t,'last'); if(!S.deck.length) return endRound(S,t,'deck');
    let i=S.turn; do i=(i+1)%S.N; while(S.out[i]); beginTurn(S,i,t); }

  function endRound(S,t,why){ const a=alive(S), mx=Math.max(...a.map(i=>S.hand[i][0])), sum=S.pl.map(p=>p.reduce((s,x)=>s+val(S,x.c),0)); let win=why==='last'?a.slice():a.filter(i=>S.hand[i][0]===mx), tie=null;
    if(S.goc&&win.length>1){ tie=win; const m=Math.max(...win.map(i=>sum[i])); win=win.filter(i=>sum[i]===m); }
    const sp=a.filter(i=>S.pl[i].some(p=>p.c===0)), bonus=sp.length===1?sp[0]:-1;
    win.forEach(i=>S.tok[i]++); if(bonus>=0) S.tok[bonus]++;
    S.rs={why,win,bonus,hand:S.hand.map((h,i)=>S.out[i]?null:h[0]),aside:S.aside,round:S.round,tie,sum}; S.priv={}; S.safe=S.safe.map(()=>false);
    log(S,(why==='last'?'Chỉ còn '+nm(S,win[0])+' giữ được đèn':'Hết chồng rút, lá lớn nhất là '+C[mx].n+' ('+val(S,mx)+')'+(tie?', '+tie.length+' người cùng cầm nên so tổng lá đã ra':''))+': '+win.map(i=>nm(S,i)).join(', ')+' được 1 đèn.');
    if(bonus>=0) log(S,nm(S,bonus)+' được thêm 1 đèn thưởng của Đom Đóm.');
    S.start=rnd(win); S.turnAt=t;
    const top=Math.max(...S.tok);
    if(top>=S.goal){ S.winners=S.tok.map((v,i)=>v>=S.goal?i:-1).filter(i=>i>=0).sort((x,y)=>S.tok[y]-S.tok[x]); S.winner=S.winners[0]; S.phase='over'; S.step='over';
      log(S,S.winners.map(i=>nm(S,i)).join(', ')+' thắng cả trận!'); ev(S,{t:'win',seat:S.winner,win,bonus}); return; }
    S.step='roundend'; S.ready=S.seats.map(p=>!!p.bot); ev(S,{t:'end',win,bonus}); if(S.ready.every(Boolean)) startRound(S,t); }

  /* nước đi: {t:'play',c,to,g} · {t:'keep',c,b:[lá trên, lá dưới]} · {t:'next'} */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a) return false;
    if(S.step==='roundend'){ if(a.t!=='next'||S.ready[seat]!==false) return false; S.ready[seat]=true; if(S.ready.every(Boolean)) startRound(S,t); return true; }
    if(seat!==S.turn) return false;
    if(S.step==='keep'){ if(a.t!=='keep'||!Array.isArray(a.b)) return false;
      if([a.c].concat(a.b).slice().sort().join()!==S.hand[seat].slice().sort().join()) return false;
      S.hand[seat]=[a.c]; a.b.forEach(c=>S.deck.unshift(c));
      log(S,nm(S,seat)+' giữ 1 lá, đặt '+a.b.length+' lá xuống đáy chồng.'); ev(S,{t:'keep',seat,k:a.b.length}); endTurn(S,t); return true; }
    if(S.step!=='play'||a.t!=='play'||!canPlay(S,seat,a.c)) return false;
    const c=a.c, T=targets(S,seat,c), need=T.length>0, to=need?a.to:null;
    if(need&&!T.includes(to)) return false;
    if(c===1&&need&&!(Number.isInteger(a.g)&&cnt(S)[a.g]>0&&a.g!==1)) return false;
    S.hand[seat].splice(S.hand[seat].indexOf(c),1); drop(S,seat,c,'p'); delete S.priv[seat];
    const me=nm(S,seat), you=need?(to===seat?'chính mình':nm(S,to)):'', E={t:'play',seat,c,to:need?to:null}; let l=me+' đánh '+C[c].n;
    if([1,2,3,7].includes(c)&&!need){ l+=', nhưng không chọn được ai nên không có tác dụng.'; E.none=1; }
    else if(c===0) l+='.';
    else if(c===1){ E.g=a.g; const ok=S.hand[to][0]===a.g; E.ok=ok; l+=', đoán '+you+' cầm '+C[a.g].n+(ok?': trúng, '+you+' tắt đèn!':': trật.'); if(ok){ knock(S,to); E.ko=to; } }
    else if(c===2){ const v=S.hand[to][0]; learn(S,seat,to,v); S.priv[seat]={k:'see',to,c:v,n:S.seq+1}; l+=' xem trộm lá của '+you+'.'; }
    else if(c===3){ const x=S.hand[seat][0], y=S.hand[to][0]; const p={k:'duel',a:seat,b:to,x,y,n:S.seq+1}; S.priv[seat]=p; S.priv[to]=p;
      if(x===y){ learn(S,seat,to,y); learn(S,to,seat,x); l+=' so số với '+you+': bằng nhau, không ai tắt đèn.'; } else { const lo=x<y?seat:to; E.ko=lo; l+=' so số với '+you+': '+nm(S,lo)+' nhỏ hơn nên tắt đèn.'; knock(S,lo); learn(S,lo,lo===seat?to:seat,lo===seat?y:x); } }
    else if(c===4){ S.safe[seat]=true; l+=', không ai chọn được cho tới lượt sau.'; }
    else if(c===5){ const v=S.hand[to].pop(); drop(S,to,v,'d'); S.kn.forEach(k=>{ k[to]=null; }); E.v=v; l+=', bắt '+you+' bỏ '+C[v].n+(v===9?': tắt đèn!':' và rút lá mới.');
      if(v===9){ knock(S,to); E.ko=to; } else if(S.deck.length) S.hand[to].push(S.deck.pop()); else { S.hand[to].push(S.aside); S.aside=null; } }
    else if(c===6){ const k=Math.min(2,S.deck.length); for(let i=0;i<k;i++) S.hand[seat].push(S.deck.pop()); S.kn.forEach(q=>{ q[seat]=null; });
      if(k){ log(S,l+', rút thêm '+k+' lá.'); ev(S,E); S.step='keep'; S.turnAt=t; return true; } l+=', nhưng chồng rút đã hết.'; E.none=1; }
    else if(c===7){ const x=S.hand[seat][0], y=S.hand[to][0]; S.hand[seat]=[y]; S.hand[to]=[x]; S.kn.forEach((k,i)=>{ if(i!==seat&&i!==to){ const u=k[seat]; k[seat]=k[to]; k[to]=u; } }); learn(S,seat,to,x); learn(S,to,seat,y);
      S.priv[seat]={k:'swap',to,x,y,n:S.seq+1}; S.priv[to]={k:'swap',to:seat,x:y,y:x,n:S.seq+1}; l+=' đổi lá với '+you+'.'; }
    else if(c===8) l+='.';
    else if(c===9){ l+=': tắt đèn!'; E.ko=seat; knock(S,seat); }
    log(S,l); ev(S,E); endTurn(S,t); return true; }
  function whoActs(S){ if(!S||S.phase!=='play') return []; return S.step==='roundend'?S.ready.map((r,i)=>r?-1:i).filter(i=>i>=0):[S.turn]; }
  const tick=()=>false;

  /* ---------- số lá mỗi loại mà người ở ghế này chưa thấy ---------- */
  function unseen(S,seat){ const n=cnt(S).slice(); S.up.forEach(c=>n[c]--); S.pl.forEach(p=>p.forEach(x=>n[x.c]--)); if(seat>=0) S.hand[seat].forEach(c=>n[c]--); return n; }

  /* ---------- máy chơi: chỉ dùng điều người chơi ở ghế đó được biết ---------- */
  function belief(S,seat,i,hard){ const k=S.kn[seat][i]; if(k!=null) return CNT.map((_,c)=>c===k?1:0); const w=unseen(S,seat); S.kn[seat].forEach((q,j)=>{ if(q!=null&&j!==i&&!S.out[j]) w[q]=Math.max(0,w[q]-1); });
    if(hard){ const L=S.pl[i].filter(p=>p.h==='p'), z=L[L.length-1]; if(z){ if(z.c===8){ w[5]*=2; w[7]*=2; w[9]*=1.5; } else if(z.c>=3&&z.c!==9) for(let c=0;c<z.c;c++) w[c]*=.6; } }
    const s=w.reduce((a,b)=>a+b,0)||1; return w.map(x=>x/s); }
  function options(S,seat){ const h=S.hand[seat], L=[]; [...new Set(h)].filter(c=>canPlay(S,seat,c)).forEach(c=>{ const T=targets(S,seat,c); if(!T.length) L.push({t:'play',c}); else T.forEach(to=>{ if(c===1){ for(let g=0;g<=9;g++) if(g!==1&&cnt(S)[g]) L.push({t:'play',c,to,g}); } else L.push({t:'play',c,to}); }); }); return L; }
  function worth(S,seat,a,hard){ const h=S.hand[seat].slice(); h.splice(h.indexOf(a.c),1); const my=h[0], late=1-S.deck.length/16; let v=my*(.12+.55*late); if(my===9) v+=1-late;
    if(a.c===9) return -100; const none=a.to==null; const lead=!none&&a.to!==seat?S.tok[a.to]*.35:0;
    if(a.c===0) v+=S.pl.some((p,i)=>i!==seat&&!S.out[i]&&p.some(x=>x.c===0))?.6:2;
    else if(a.c===4) v+=2.6; else if(a.c===6) v+=2.4; else if(a.c===8) v+=.4;
    else if(none) v+=.2;
    else { const B=belief(S,seat,a.to,hard), E=B.reduce((s,p,c)=>s+p*c,0);
      if(a.c===1) v+=B[a.g]*(9+lead)+.3;
      else if(a.c===2) v+=S.kn[seat][a.to]!=null?.3:1.7+lead*.3;
      else if(a.c===3){ let w=0,l=0; B.forEach((p,c)=>{ if(c<my) w+=p; if(c>my) l+=p; }); v+=w*(9+lead)-l*11; }
      else if(a.c===5){ if(a.to===seat) v=my===9?-90:.6+(5-my)*(.2+.4*late); else v+=B[9]*(9+lead)+.8+(E-4)*.35*late; }
      else if(a.c===7) v+=(E-my)*(.15+.6*late)-.8; }
    return v; }
  function botAction(S,seat){ if(!S||S.phase!=='play') return null;
    if(S.step==='roundend') return S.ready[seat]===false?{t:'next'}:null; if(S.turn!==seat) return null;
    const lvl=S.seats[seat].lvl||'med';
    if(S.step==='keep'){ const h=S.hand[seat].slice(), late=S.deck.length<=S.N+1; const val=c=>late?c:({0:3,1:4,2:4.5,3:3.5,4:6,5:4,6:4,7:5.5,8:5,9:lvl==='hard'?5.8:7})[c]; h.sort((a,b)=>val(b)-val(a)); if(lvl==='easy') shuffle(h); return {t:'keep',c:h[0],b:h.slice(1).sort((a,b)=>b-a)}; }
    const L=options(S,seat); if(lvl==='easy'){ const ok=L.filter(a=>a.c!==9&&!(a.c===5&&a.to===seat&&S.hand[seat].includes(9))); if(Math.random()<.55) return rnd(ok.length?ok:L); }
    const noise=lvl==='hard'?.15:lvl==='easy'?2:.9; let best=L[0],bv=-1e9; L.forEach(a=>{ const v=worth(S,seat,a,lvl==='hard')+Math.random()*noise; if(v>bv){ bv=v; best=a; } }); return best; }
  const timeoutAction=(S,seat)=>botAction(S,seat);
  return {C,CNT,cnt,val,GOAL,newGame,apply,whoActs,tick,botAction,timeoutAction,targets,canPlay,mustEight,unseen,alive};
})();
if(typeof module!=='undefined') module.exports=DL;
