/* ===================== CỜ TƯỚNG — luật cờ + máy đánh (không đụng giao diện) =====================
   Bàn cờ: 10 hàng x 9 cột, ô = hàng*9 + cột. Hàng 0 là phía Đen (trên), hàng 9 là phía Đỏ (dưới).
   Quân: số dương = Đỏ, số âm = Đen. 1 Tướng, 2 Sĩ, 3 Tượng, 4 Mã, 5 Xe, 6 Pháo, 7 Tốt.
   Nước đi mã hóa thành 1 số: từ + đến*128. Đỏ đi trước.
   Trạng thái ván (S) chỉ gồm số, chuỗi và mảng nhỏ để gửi qua mạng nhẹ. */
const XQ=(()=>{
  const LET='.KABNRCP', MATE=30000;
  const PV=[0,0,200,200,420,900,450,100];
  const START='rnbakabnr/........./.c.....c./p.p.p.p.p/........./........./P.P.P.P.P/.C.....C./........./RNBAKABNR';
  const NAMES=['','Tướng','Sĩ','Tượng','Mã','Xe','Pháo','Tốt'];
  const RAY=[],HATT=[];
  const D4=[[-1,0],[1,0],[0,-1],[0,1]];
  for(let s=0;s<90;s++){ const r=(s/9)|0,c=s%9; RAY[s]=[];
    D4.forEach(([dr,dc],i)=>{ const ray=[]; let rr=r+dr,cc=c+dc; while(rr>=0&&rr<10&&cc>=0&&cc<9){ ray.push(rr*9+cc); rr+=dr; cc+=dc; } RAY[s][i]=ray; });
    HATT[s]=[];
    [[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[-1,2],[1,-2],[1,2]].forEach(([dr,dc])=>{ const hr=r+dr,hc=c+dc; if(hr<0||hr>9||hc<0||hc>8) return;
      const lr=Math.abs(dr)===2?hr-dr/2:hr, lc=Math.abs(dr)===2?hc:hc-dc/2; HATT[s].push([hr*9+hc,lr*9+lc]); });
  }
  const inPal=(r,c,red)=>c>=3&&c<=5&&(red?r>=7&&r<=9:r>=0&&r<=2);
  const mv=(f,t)=>f+t*128;
  const sqName=s=>'abcdefghi'[s%9]+(10-((s/9)|0));

  function fromStr(str,turn){
    const b=new Int8Array(90), ks=[-1,-1]; let s=0;
    for(const ch of str){ if(ch==='/') continue; if(ch!=='.'){ const lo=ch.toLowerCase(), k=LET.indexOf(lo.toUpperCase()); b[s]=ch===lo?-k:k; if(k===1) ks[ch===lo?1:0]=s; } s++; }
    return {b,t:turn|0,ks,hm:0}; }
  function boardStr(p){ let s=''; for(let i=0;i<90;i++){ const v=p.b[i]; s+=v===0?'.':v>0?LET[v]:LET[-v].toLowerCase(); } return s; }
  function fromState(S){ const p=fromStr(S.b,S.turn); p.hm=S.hm||0; return p; }

  /* ô s có bị bên by (0 Đỏ, 1 Đen) tấn công không — dùng cho ô của Tướng (kể cả Tướng đối mặt) */
  function att(p,s,by){
    const b=p.b, sg=by===0?1:-1, r=(s/9)|0, c=s%9;
    for(let d=0;d<4;d++){ const ray=RAY[s][d]; let screen=false;
      for(let i=0;i<ray.length;i++){ const x=b[ray[i]]; if(x===0) continue; const k=x*sg;
        if(!screen){ if(k===5) return true; if(k===1&&(d<2||i===0)) return true; screen=true; }
        else { if(k===6) return true; break; } } }
    const ha=HATT[s]; for(let i=0;i<ha.length;i++){ if(b[ha[i][0]]===4*sg&&b[ha[i][1]]===0) return true; }
    if(by===0){ if(r<9&&b[s+9]===7) return true; if(r<=4){ if(c>0&&b[s-1]===7) return true; if(c<8&&b[s+1]===7) return true; } }
    else { if(r>0&&b[s-9]===-7) return true; if(r>=5){ if(c>0&&b[s-1]===-7) return true; if(c<8&&b[s+1]===-7) return true; } }
    return false; }
  const inCheck=p=>att(p,p.ks[p.t],p.t^1);

  function gen(p,caps){
    const b=p.b, red=p.t===0, out=[];
    for(let s=0;s<90;s++){ const v=b[s]; if(v===0||(v>0)!==red) continue; const k=v>0?v:-v, r=(s/9)|0, c=s%9;
      const add=t=>{ const x=b[t]; if(x===0){ if(!caps) out.push(mv(s,t)); } else if((x>0)!==red) out.push(mv(s,t)); };
      if(k===1){ for(const [dr,dc] of D4){ const rr=r+dr,cc=c+dc; if(inPal(rr,cc,red)) add(rr*9+cc); } }
      else if(k===2){ for(const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]){ const rr=r+dr,cc=c+dc; if(inPal(rr,cc,red)) add(rr*9+cc); } }
      else if(k===3){ for(const [dr,dc] of [[-2,-2],[-2,2],[2,-2],[2,2]]){ const rr=r+dr,cc=c+dc; if(rr<0||rr>9||cc<0||cc>8) continue; if(red?rr<5:rr>4) continue; if(b[(r+dr/2)*9+c+dc/2]!==0) continue; add(rr*9+cc); } }
      else if(k===4){ for(const [dr,dc] of [[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[-1,2],[1,-2],[1,2]]){ const rr=r+dr,cc=c+dc; if(rr<0||rr>9||cc<0||cc>8) continue;
          const lg=Math.abs(dr)===2?(r+dr/2)*9+c:r*9+c+dc/2; if(b[lg]!==0) continue; add(rr*9+cc); } }
      else if(k===5){ for(let d=0;d<4;d++){ const ray=RAY[s][d]; for(let i=0;i<ray.length;i++){ const t=ray[i], x=b[t]; if(x===0){ if(!caps) out.push(mv(s,t)); } else { if((x>0)!==red) out.push(mv(s,t)); break; } } } }
      else if(k===6){ for(let d=0;d<4;d++){ const ray=RAY[s][d]; let i=0; for(;i<ray.length;i++){ const t=ray[i]; if(b[t]===0){ if(!caps) out.push(mv(s,t)); } else break; }
          for(i++;i<ray.length;i++){ const t=ray[i], x=b[t]; if(x!==0){ if((x>0)!==red) out.push(mv(s,t)); break; } } } }
      else { const fr=red?r-1:r+1; if(fr>=0&&fr<=9) add(fr*9+c);
        if(red?r<=4:r>=5){ if(c>0) add(r*9+c-1); if(c<8) add(r*9+c+1); } }
    }
    return out; }

  function make(p,m){ const f=m&127,t=m>>7, cap=p.b[t], pc=p.b[f]; p.b[t]=pc; p.b[f]=0; if(pc===1||pc===-1) p.ks[pc>0?0:1]=t; const u=(cap+8)|(p.hm<<5); p.hm=cap!==0?0:p.hm+1; p.t^=1; return u; }
  function unmake(p,m,u){ const f=m&127,t=m>>7; p.t^=1; const pc=p.b[t]; p.b[f]=pc; p.b[t]=(u&31)-8; p.hm=u>>5; if(pc===1||pc===-1) p.ks[pc>0?0:1]=f; }
  function legal(p){ const side=p.t, ms=gen(p,false), out=[]; for(let i=0;i<ms.length;i++){ const m=ms[i], u=make(p,m); if(!att(p,p.ks[side],side^1)) out.push(m); unmake(p,m,u); } return out; }
  function hash(p){ const s=boardStr(p)+p.t; let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  function noAttackers(p){ for(let i=0;i<90;i++){ const v=Math.abs(p.b[i]); if(v>=4) return false; } return true; }
  function san(p,m,chk){ const f=m&127,t=m>>7, v=p.b[f], k=Math.abs(v); return NAMES[k]+' '+sqName(f)+(p.b[t]!==0?'x':'-')+sqName(t)+(chk?'+':''); }

  /* ---------------- đánh giá thế cờ ---------------- */
  function pst(k,r,c,red){ const rr=red?r:9-r, dc=Math.abs(c-4);
    if(k===7){ if(rr>=5) return 0; return 100+(4-rr)*12+(4-dc)*6; }
    if(k===4) return Math.round(34-7*dc-4*Math.abs(rr-4.5)-(rr===9?18:0));
    if(k===5) return (4-dc)*3+(rr<=4?20:0)+(rr===1?16:0);
    if(k===6) return (4-dc)*5+(rr===9?-8:0);
    if(k===2) return (c===4&&(rr===8))?8:0;
    return 0; }
  function evalPos(p){      // điểm theo góc nhìn bên sắp đi
    const b=p.b; let sc=0;
    for(let s=0;s<90;s++){ const v=b[s]; if(v===0) continue; const k=v>0?v:-v; if(k===1) continue; const r=(s/9)|0,c=s%9;
      if(v>0) sc+=PV[k]+pst(k,r,c,true); else sc-=PV[k]+pst(k,r,c,false); }
    return (p.t===0?sc:-sc)+6; }
  function order(p,ms){
    const b=p.b, sc=[]; for(let i=0;i<ms.length;i++){ const m=ms[i], f=m&127, t=m>>7, x=b[t]; let v=0;
      if(x!==0) v=10*PV[x>0?x:-x]-PV[Math.abs(b[f])]/10+1000; sc.push(v); }
    const idx=ms.map((_,i)=>i).sort((a,c)=>sc[c]-sc[a]); return idx.map(i=>ms[i]); }

  const LEVELS={ easy:{d:2,ms:150,margin:150,qd:0}, med:{d:4,ms:420,margin:30,qd:3}, hard:{d:8,ms:1100,margin:0,qd:5} };
  const now=()=>(typeof performance!=='undefined'?performance.now():Date.now());
  /* máy chọn nước: tìm sâu dần trong giới hạn thời gian; mức dễ/vừa chọn ngẫu nhiên trong nhóm nước gần ngang nhau */
  function think(p,lvl,hist){
    const cfg=LEVELS[lvl]||LEVELS.med, t0=now(); let nodes=0, stop=false, canStop=false;
    const tick=()=>{ if(canStop&&(++nodes&255)===0&&now()-t0>cfg.ms) stop=true; };
    function qs(alpha,beta,qd){ tick(); if(stop) return 0; const st=evalPos(p); if(qd<=0||st>=beta) return st; if(st>alpha) alpha=st;
      const side=p.t, ms=order(p,gen(p,true));
      for(const m of ms){ const u=make(p,m); if(att(p,p.ks[side],side^1)){ unmake(p,m,u); continue; } const sc=-qs(-beta,-alpha,qd-1); unmake(p,m,u); if(stop) return 0; if(sc>=beta) return sc; if(sc>alpha) alpha=sc; }
      return alpha; }
    function ab(d,alpha,beta,ply){ tick(); if(stop) return 0;
      const side=p.t, chk=att(p,p.ks[side],side^1); if(chk&&ply<12) d++;
      if(d<=0) return qs(alpha,beta,cfg.qd); if(p.hm>=120) return 0;
      let any=false; const ms=order(p,gen(p,false));
      for(const m of ms){ const u=make(p,m); if(att(p,p.ks[side],side^1)){ unmake(p,m,u); continue; } any=true; const sc=-ab(d-1,-beta,-alpha,ply+1); unmake(p,m,u); if(stop) return 0; if(sc>=beta) return sc; if(sc>alpha) alpha=sc; }
      if(!any) return -MATE+ply; return alpha; }
    let root=order(p,legal(p)); if(!root.length) return null; if(root.length===1) return root[0];
    let scored=root.map(m=>({m,sc:0})), bestSc=0;
    for(let d=1;d<=cfg.d;d++){
      canStop=d>1; let best=-1e9; const res=[];
      for(const m of root){ const u=make(p,m); const a=best>-1e8?best-cfg.margin-1:-1e9; const sc=-ab(d-1,-1e9,-a,1); unmake(p,m,u); if(stop) break; res.push({m,sc}); if(sc>best) best=sc; }
      if(stop) break;
      scored=res.slice(); bestSc=best; root=res.sort((a,b)=>b.sc-a.sc).map(x=>x.m);
      if(best>MATE-100||best<-MATE+100) break; }
    let cand=scored.filter(x=>x.sc>=bestSc-cfg.margin);
    if(hist&&hist.length&&bestSc>40){   // đang hơn thì tránh lặp lại thế cờ cũ
      const nr=cand.filter(x=>{ const u=make(p,x.m); const h=hash(p); unmake(p,x.m,u); return !hist.includes(h); }); if(nr.length) cand=nr; }
    return cand[Math.floor(Math.random()*cand.length)].m; }

  return { START, LET, PV, NAMES, fromStr, fromState, boardStr, gen, legal, make, unmake, att, inCheck, hash, noAttackers, san, evalPos, think, sqName };
})();

/* ===================== LUẬT VÁN CỜ DÙNG CHUNG VỚI KHUNG PHÒNG ===================== */
const XQG=(()=>{
  function newGame(seats,t,prev){
    const ss=(prev?[seats[1],seats[0]]:seats).map(s=>Object.assign({},s));
    let min=0; try{ min=+(Table.opt('clock')||0); }catch(e){}
    const p=XQ.fromStr(XQ.START,0);
    return { v:0, seats:ss, turn:0, b:XQ.boardStr(p), hm:0, hist:[XQ.hash(p)], cks:[], san:[], last:null,
      cr:'', cb:'', chk:false, phase:'play', winner:-1, reason:'', drawOffer:-1, mins:min, clk:min?[min*60000,min*60000]:null, turnAt:t }; }
  function finish(S,winner,reason){ S.phase='over'; S.winner=winner; S.reason=reason; S.drawOffer=-1; S.clk&&(S.turnAt=0); return true; }
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat<0||seat>1) return false;
    if(a.t==='move'){
      if(seat!==S.turn) return false;
      const p=XQ.fromState(S), list=XQ.legal(p), f=+a.f, to=+a.to, m=f+to*128;
      if(!list.includes(m)) return false;
      if(S.clk){ S.clk[seat]-=t-S.turnAt; if(S.clk[seat]<=0){ S.clk[seat]=0; return finish(S,1-seat,'hết giờ'); } }
      const capv=p.b[to];
      if(capv){ const ch=XQ.LET[Math.abs(capv)]; if(seat===0) S.cr+=ch.toLowerCase(); else S.cb+=ch; }
      const pre=XQ.fromState(S);
      XQ.make(p,m);
      S.b=XQ.boardStr(p); S.turn=p.t; S.hm=capv?0:(S.hm||0)+1; S.last={f:f,t:to};
      S.chk=XQ.inCheck(p); S.san.push(XQ.san(pre,m,S.chk)); S.cks.push(S.chk?1:0);
      const h=XQ.hash(p); S.hist.push(h); S.drawOffer=-1; S.turnAt=t;
      if(!XQ.legal(p).length) return S.chk?finish(S,seat,'chiếu bí'):finish(S,seat,'đối thủ hết nước đi (bị bí)');
      if(XQ.noAttackers(p)) return finish(S,-1,'hai bên không còn quân tấn công');
      if(S.hm>=120) return finish(S,-1,'60 nước không ăn quân');
      const occ=[]; S.hist.forEach((x,i)=>{ if(x===h) occ.push(i); });
      if(occ.length>=3){ const a0=occ[occ.length-3], n=S.hist.length-1; const all=[true,true], cnt=[0,0];
        for(let k=a0+1;k<=n;k++){ const who=(k-1)%2; cnt[who]++; if(!S.cks[k-1]) all[who]=false; }
        const cy=[all[0]&&cnt[0]>0, all[1]&&cnt[1]>0];
        if(cy[0]&&!cy[1]) return finish(S,1,'Đỏ chiếu dai (lặp chiếu liên tục) nên bị xử thua');
        if(cy[1]&&!cy[0]) return finish(S,0,'Đen chiếu dai (lặp chiếu liên tục) nên bị xử thua');
        return finish(S,-1,'lặp lại thế cờ 3 lần'); }
      return true; }
    if(a.t==='resign') return finish(S,1-seat,'đầu hàng');
    if(a.t==='offerDraw'){ if(S.drawOffer!==-1) return false; S.drawOffer=seat; return true; }
    if(a.t==='acceptDraw'){ if(S.drawOffer!==1-seat) return false; return finish(S,-1,'hai bên đồng ý hòa'); }
    if(a.t==='declineDraw'){ if(S.drawOffer!==1-seat) return false; S.drawOffer=-1; return true; }
    return false; }
  function whoActs(S){ if(S.phase!=='play') return []; const r=[S.turn]; if(S.drawOffer>=0&&1-S.drawOffer!==S.turn) r.push(1-S.drawOffer); return r; }
  function botAction(S,seat,t){
    if(S.phase!=='play') return null;
    if(S.drawOffer>=0&&S.drawOffer!==seat){ const p=XQ.fromState(S), ev=XQ.evalPos(p), sc=p.t===seat?ev:-ev; return {t:(sc<-250||(S.san.length>90&&sc<60))?'acceptDraw':'declineDraw'}; }
    if(seat!==S.turn) return null;
    const p=XQ.fromState(S), m=XQ.think(p,(S.seats[seat]&&S.seats[seat].lvl)||'med',S.hist); if(m==null) return null;
    return {t:'move',f:m&127,to:m>>7}; }
  function tick(S,t){
    if(S.phase!=='play'||!S.clk||!S.turnAt) return false;
    if(S.clk[S.turn]-(t-S.turnAt)<=0){ S.clk[S.turn]=0; return finish(S,1-S.turn,'hết giờ'); } return false; }
  function movesFrom(S,sq){ const p=XQ.fromState(S); return XQ.legal(p).filter(m=>(m&127)===sq).map(m=>({to:m>>7,cap:p.b[m>>7]!==0})); }
  return { newGame, apply, whoActs, botAction, tick, movesFrom };
})();
if(typeof module!=='undefined') module.exports={XQ,XQG};
