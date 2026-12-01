/* ===================== CỜ VUA: luật + máy chơi =====================
   Bàn cờ: chuỗi 64 ký tự, ô i = hàng (i>>3) (0 = hàng 1) × cột (i&7) (0 = cột a).
   Quân trắng viết hoa PNBRQK, quân đen viết thường, '.' là ô trống.
   Ghế 0 cầm Trắng, ghế 1 cầm Đen. */
const CHESS = (()=>{
  const START='RNBQKBNRPPPPPPPP'+'.'.repeat(32)+'pppppppprnbqkbnr';
  const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  const KG=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const RD=[[1,0],[-1,0],[0,1],[0,-1]], BD=[[1,1],[1,-1],[-1,1],[-1,-1]];
  const isW=c=>c>='A'&&c<='Z', isB=c=>c>='a'&&c<='z';
  const own=(c,w)=>c!=='.'&&(w?isW(c):isB(c));
  const at=(f,r)=>(f<0||f>7||r<0||r>7)?-1:r*8+f;
  const NAME=['a','b','c','d','e','f','g','h'];
  const sqName=i=>NAME[i&7]+((i>>3)+1);

  function attacked(b,sq,byW){
    const f=sq&7,r=sq>>3;
    const pr=byW?r-1:r+1, P=byW?'P':'p';
    for(const df of [-1,1]){ const s=at(f+df,pr); if(s>=0&&b[s]===P) return true; }
    const N=byW?'N':'n'; for(const [a,c] of KN){ const s=at(f+a,r+c); if(s>=0&&b[s]===N) return true; }
    const K=byW?'K':'k'; for(const [a,c] of KG){ const s=at(f+a,r+c); if(s>=0&&b[s]===K) return true; }
    const R=byW?'R':'r',B=byW?'B':'b',Q=byW?'Q':'q';
    for(const [a,c] of RD){ let x=f+a,y=r+c; while(x>=0&&x<8&&y>=0&&y<8){ const p=b[y*8+x]; if(p!=='.'){ if(p===R||p===Q) return true; break; } x+=a;y+=c; } }
    for(const [a,c] of BD){ let x=f+a,y=r+c; while(x>=0&&x<8&&y>=0&&y<8){ const p=b[y*8+x]; if(p!=='.'){ if(p===B||p===Q) return true; break; } x+=a;y+=c; } }
    return false;
  }
  const kingSq=(b,w)=>b.indexOf(w?'K':'k');
  const inCheck=(pos,w)=>{ const k=kingSq(pos.b,w); return k>=0&&attacked(pos.b,k,!w); };

  function pseudo(pos){
    const b=pos.b,w=pos.w,M=[];
    for(let i=0;i<64;i++){ const p=b[i]; if(!own(p,w)) continue; const f=i&7,r=i>>3,u=p.toUpperCase();
      if(u==='P'){ const d=w?1:-1, last=w?7:0, s1=at(f,r+d);
        const push=(t,cap)=>{ if((t>>3)===last){ for(const q of 'QRBN') M.push({f:i,t,p:q,c:cap}); } else M.push({f:i,t,c:cap}); };
        if(s1>=0&&b[s1]==='.'){ push(s1,false); const s2=at(f,r+2*d); if(r===(w?1:6)&&b[s2]==='.') M.push({f:i,t:s2,dbl:1}); }
        for(const df of [-1,1]){ const s=at(f+df,r+d); if(s<0) continue; if(b[s]!=='.'&&!own(b[s],w)) push(s,true); else if(s===pos.ep) M.push({f:i,t:s,c:true,ep:1}); }
      } else if(u==='N'||u==='K'){ for(const [a,c] of (u==='N'?KN:KG)){ const s=at(f+a,r+c); if(s>=0&&!own(b[s],w)) M.push({f:i,t:s,c:b[s]!=='.'}); }
        if(u==='K'){ const home=w?4:60, cs=pos.cs;
          if(i===home&&!attacked(b,home,!w)){
            if(cs.includes(w?'K':'k')&&b[home+1]==='.'&&b[home+2]==='.'&&b[home+3]===(w?'R':'r')&&!attacked(b,home+1,!w)&&!attacked(b,home+2,!w)) M.push({f:i,t:home+2,cs:1});
            if(cs.includes(w?'Q':'q')&&b[home-1]==='.'&&b[home-2]==='.'&&b[home-3]==='.'&&b[home-4]===(w?'R':'r')&&!attacked(b,home-1,!w)&&!attacked(b,home-2,!w)) M.push({f:i,t:home-2,cs:1}); } }
      } else { const D=u==='R'?RD:u==='B'?BD:RD.concat(BD);
        for(const [a,c] of D){ let x=f+a,y=r+c; while(x>=0&&x<8&&y>=0&&y<8){ const s=y*8+x; if(b[s]==='.') M.push({f:i,t:s}); else { if(!own(b[s],w)) M.push({f:i,t:s,c:true}); break; } x+=a;y+=c; } } }
    }
    return M;
  }
  function make(pos,m){
    const b=pos.b.split(''), p=b[m.f], w=pos.w, u=p.toUpperCase(); let cap=b[m.t]!=='.';
    b[m.t]=m.p?(w?m.p:m.p.toLowerCase()):p; b[m.f]='.';
    if(m.ep){ b[m.t+(w?-8:8)]='.'; cap=true; }
    if(m.cs){ if(m.t>m.f){ b[m.t-1]=b[m.t+1]; b[m.t+1]='.'; } else { b[m.t+1]=b[m.t-2]; b[m.t-2]='.'; } }
    let cs=pos.cs;
    if(u==='K') cs=cs.replace(w?/[KQ]/g:/[kq]/g,'');
    const strip=s=>{ if(s===0) cs=cs.replace('Q',''); if(s===7) cs=cs.replace('K',''); if(s===56) cs=cs.replace('q',''); if(s===63) cs=cs.replace('k',''); };
    strip(m.f); strip(m.t);
    return { b:b.join(''), w:!w, cs, ep:m.dbl?(m.f+m.t)/2:-1, hm:(u==='P'||cap)?0:pos.hm+1, fm:pos.fm+(w?0:1) };
  }
  function legal(pos){ return pseudo(pos).filter(m=>{ const n=make(pos,m); return !inCheck(n,pos.w); }); }
  function key(pos){ const s=pos.b+(pos.w?'w':'b')+pos.cs+pos.ep; let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36); }
  function insufficient(b){ const p=b.replace(/[.kK]/g,''); if(!p) return true; if(p.length===1&&/[nNbB]/.test(p)) return true;
    if(/^[bB]+$/.test(p)){ const col=new Set(); for(let i=0;i<64;i++) if(/[bB]/.test(b[i])) col.add(((i>>3)+(i&7))&1); return col.size===1; } return false; }
  const hasMating=(b,w)=>{ const p=b.split('').filter(c=>own(c,w)&&c.toUpperCase()!=='K').join(''); return !(p===''||(p.length===1&&/[nNbB]/i.test(p))); };

  function san(pos,m,all){
    const p=pos.b[m.f].toUpperCase(); let s='';
    if(m.cs) s=m.t>m.f?'O-O':'O-O-O';
    else { if(p!=='P'){ s=p; const amb=all.filter(o=>o!==m&&o.t===m.t&&pos.b[o.f].toUpperCase()===p&&o.f!==m.f);
        if(amb.length){ const sf=amb.some(o=>(o.f&7)===(m.f&7)), sr=amb.some(o=>(o.f>>3)===(m.f>>3)); s+=!sf?NAME[m.f&7]:!sr?((m.f>>3)+1):sqName(m.f); } }
      if(m.c){ if(p==='P') s+=NAME[m.f&7]; s+='x'; }
      s+=sqName(m.t); if(m.p) s+='='+m.p; }
    const n=make(pos,m); if(inCheck(n,n.w)) s+=legal(n).length?'+':'#';
    return s;
  }

  /* ---------- đánh giá và tìm nước (máy) ---------- */
  const VAL={P:100,N:320,B:335,R:500,Q:910,K:0};
  const PST={ // nhìn từ phía Trắng, hàng 8 ở trên cùng
    P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,32,32,20,10,10,5,5,10,27,27,10,5,5,0,0,0,24,24,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-22,-22,10,10,5,0,0,0,0,0,0,0,0],
    N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
    E:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
  function evaluate(b){ // điểm theo phía Trắng
    let s=0, mat=0; for(let i=0;i<64;i++){ const c=b[i]; if(c==='.'||c==='k'||c==='K') continue; const u=c.toUpperCase(); if(u!=='P') mat+=VAL[u]; }
    const end=mat<=2600;
    for(let i=0;i<64;i++){ const c=b[i]; if(c==='.') continue; const u=c.toUpperCase(), wh=isW(c);
      const t=(u==='K'&&end)?PST.E:PST[u]; const idx=wh?(7-(i>>3))*8+(i&7):(i>>3)*8+(i&7);
      const v=VAL[u]+t[idx]; s+=wh?v:-v; }
    return s; }
  const score=(pos)=>pos.w?evaluate(pos.b):-evaluate(pos.b);
  function order(pos,M){ return M.map(m=>{ let o=0; if(m.c){ const v=pos.b[m.t]==='.'?100:VAL[pos.b[m.t].toUpperCase()]; o=10*v-VAL[pos.b[m.f].toUpperCase()]/10+1000; } if(m.p) o+=VAL[m.p]+800; return [o,m]; }).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); }
  let nodes=0, deadline=0;
  function quies(pos,a,bt,d){ nodes++; const sp=score(pos); if(sp>=bt) return bt; if(sp>a) a=sp; if(d<=0) return a;
    const M=order(pos,pseudo(pos).filter(m=>m.c||m.p));
    for(const m of M){ const n=make(pos,m); if(inCheck(n,pos.w)) continue; const v=-quies(n,-bt,-a,d-1); if(v>=bt) return bt; if(v>a) a=v; }
    return a; }
  function negamax(pos,d,a,bt,ply){
    nodes++; if(d<=0) return quies(pos,a,bt,4);
    if(pos.hm>=100) return 0;
    const M=order(pos,legal(pos)); if(!M.length) return inCheck(pos,pos.w)?-100000+ply:0;
    for(const m of M){ const v=-negamax(make(pos,m),d-1,-bt,-a,ply+1); if(v>=bt) return bt; if(v>a) a=v; if(Date.now()>deadline) break; }
    return a; }
  function best(pos,lvl,seen){
    const M=legal(pos); if(!M.length) return null; if(M.length===1) return M[0];
    const cfg={easy:{d:1,noise:90,rnd:.3},med:{d:2,noise:25,rnd:0},hard:{d:3,noise:6,rnd:0}}[lvl]||{d:2,noise:25,rnd:0};
    if(Math.random()<cfg.rnd){ const caps=M.filter(m=>m.c); return (caps.length&&Math.random()<.5?caps:M)[Math.floor(Math.random()*(caps.length&&Math.random()<.5?caps.length:M.length))]||M[0]; }
    deadline=Date.now()+(lvl==='hard'?900:500); let ordered=order(pos,M), bestM=ordered[0];
    for(let d=1; d<=cfg.d; d++){ let a=-1e9, cur=null; const sc=[];
      for(const m of ordered){ const n=make(pos,m); let v=-negamax(n,d-1,-1e9,1e9,1);
        if(seen&&seen[key(n)]) v-=(v>0?60:0); // tránh lặp nước khi đang hơn
        v+=(Math.random()*2-1)*cfg.noise; sc.push([v,m]); if(v>a){ a=v; cur=m; } if(Date.now()>deadline&&d>1) break; }
      if(cur) bestM=cur; ordered=sc.sort((x,y)=>y[0]-x[0]).map(x=>x[1]).concat(ordered.filter(m=>!sc.some(s=>s[1]===m)));
      if(Date.now()>deadline) break; }
    return bestM; }

  /* ---------- trạng thái ván ---------- */
  const posOf=S=>({b:S.b,w:S.turn===0,cs:S.cs,ep:S.ep,hm:S.hm,fm:S.fm});
  function timeCtl(){ let v=(typeof Table!=='undefined'&&Table.opt&&Table.opt('time'))||'10+0'; const m=/^(\d+)\+(\d+)$/.exec(v); return m?{base:+m[1]*60000,inc:+m[2]*1000}:{base:600000,inc:0}; }
  function newGame(seats,t,prev){
    let st=seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl,uid:s.uid,av:s.av}));
    if(prev&&st.length===2) st=[st[1],st[0]]; // ván mới: đổi màu quân
    const tc=timeCtl(), S={seats:st, b:START, turn:0, cs:'KQkq', ep:-1, hm:0, fm:1, moves:[], last:null, rep:{}, phase:'play', winner:-1, reason:'',
      base:tc.base, inc:tc.inc, clk:[tc.base,tc.base], turnAt:t, startAt:t, offer:-1, log:[st[0].name+' cầm quân Trắng, đi trước. '+st[1].name+' cầm quân Đen.'], round:prev?(prev.round||1)+1:1};
    S.rep[key(posOf(S))]=1; return S; }
  function finish(S,winner,reason){ S.phase='over'; S.winner=winner; S.reason=reason; S.offer=-1;
    S.log.unshift(winner<0?'Hòa: '+reason+'.':S.seats[winner].name+' thắng: '+reason+'.'); }
  function spend(S,t){ if(!S.base) return; const i=S.turn; S.clk[i]=Math.max(0,S.clk[i]-(t-S.turnAt)); }
  function apply(S,seat,a,t){
    if(!a) return false;
    if(a.t==='resign'&&S.phase==='play'&&(seat===0||seat===1)){ if(S.base) spend(S,t), S.turnAt=t; finish(S,1-seat,S.seats[seat].name+' xin thua'); return true; }
    if(a.t==='offer'&&S.phase==='play'&&S.offer<0&&(seat===0||seat===1)&&S.moves.length>=2){ S.offer=seat; S.offerAt=t; S.log.unshift(S.seats[seat].name+' đề nghị hòa.'); return true; }
    if(a.t==='accept'&&S.phase==='play'&&S.offer===1-seat){ if(S.base) spend(S,t), S.turnAt=t; finish(S,-1,'hai bên đồng ý hòa'); return true; }
    if(a.t==='decline'&&S.phase==='play'&&S.offer===1-seat){ S.offer=-1; S.log.unshift(S.seats[seat].name+' từ chối hòa.'); return true; }
    if(a.t!=='mv'||S.phase!=='play'||seat!==S.turn) return false;
    const pos=posOf(S), L=legal(pos), m=L.find(x=>x.f===a.f&&x.t===a.to&&((x.p||'')===(a.p||(x.p?'Q':''))));
    if(!m) return false;
    const s=san(pos,m,L), cap=pos.b[m.t]!=='.'||!!m.ep, n=make(pos,m);
    if(S.base){ spend(S,t); S.clk[seat]+=S.inc; }
    S.b=n.b; S.turn=n.w?0:1; S.cs=n.cs; S.ep=n.ep; S.hm=n.hm; S.fm=n.fm; S.turnAt=t;
    S.moves.push({f:m.f,t:m.t,s}); S.last={f:m.f,t:m.t,cap,ck:/[+#]$/.test(s)};
    if(S.offer===S.turn) S.offer=-1; // nước đi thay cho lời đáp = từ chối
    const k=key(n); S.rep[k]=(S.rep[k]||0)+1;
    const nl=legal(n).length;
    if(!nl){ if(inCheck(n,n.w)) finish(S,seat,'chiếu hết'); else finish(S,-1,'hết nước đi (pat)'); }
    else if(insufficient(n.b)) finish(S,-1,'không đủ quân để chiếu hết');
    else if(S.rep[k]>=3) finish(S,-1,'lặp lại thế cờ 3 lần');
    else if(n.hm>=100) finish(S,-1,'50 nước không ăn quân, không đi tốt');
    return true; }
  function tick(S,t){
    if(S.phase!=='play'||!S.base) return false;
    const i=S.turn; if(S.clk[i]-(t-S.turnAt)>0) return false;
    S.clk[i]=0; S.turnAt=t;
    if(!hasMating(S.b,i===1)) finish(S,-1,S.seats[i].name+' hết giờ nhưng đối thủ không đủ quân chiếu hết');
    else finish(S,1-i,S.seats[i].name+' hết giờ');
    return true; }
  function whoActs(S){ if(S.phase!=='play') return []; const w=[S.turn]; if(S.offer>=0&&!w.includes(1-S.offer)) w.push(1-S.offer); return w; }
  function botAction(S,seat,t){
    const p=S.seats[seat]; if(!p||!p.bot) return null;
    if(S.offer===1-seat){ const v=evaluate(S.b)*(seat===0?1:-1); return {t:v<-120?'accept':'decline'}; }
    if(seat!==S.turn) return null;
    const pos=posOf(S), m=best(pos,p.lvl||'med',S.rep); if(!m) return null;
    return {t:'mv',f:m.f,to:m.t,p:m.p}; }
  return { START, legal, make, san, inCheck, posOf, newGame, apply, tick, whoActs, botAction, sqName, evaluate, best,
    nodes:()=>nodes, key };
})();
if(typeof module!=='undefined') module.exports=CHESS;
