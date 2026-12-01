/* ===================== CỜ VUA PHA LÊ — luật cờ thuần + máy đánh (không đụng giao diện) =====================
   Bàn cờ: 64 ô, ô 0 = a8 (góc trên trái, hạng 8), ô 63 = h1. Hàng 0 là hạng 8.
   Quân: số dương = Trắng, số âm = Đen. 1 Tốt, 2 Mã, 3 Tượng, 4 Xe, 5 Hậu, 6 Vua.
   Nước đi mã hóa thành 1 số: từ | đến<<6 | quân phong<<12 | cờ<<16  (cờ: 1 bắt tốt qua đường, 2 nhập thành, 4 tốt đi 2 ô)
   Trạng thái ván (S) chỉ gồm số, chuỗi và mảng nhỏ để gửi qua mạng nhẹ. */
const CH=(()=>{
  const PV=[0,100,320,330,500,900,0], LET='.PNBRQK', FILES='abcdefgh', MATE=30000;
  const T_KN=[],T_KG=[],RAY=[];
  const D8=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];           // 0..3 thẳng, 4..7 chéo
  for(let s=0;s<64;s++){ const r=s>>3,c=s&7; T_KN[s]=[];T_KG[s]=[];RAY[s]=[];
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr,dc])=>{ const rr=r+dr,cc=c+dc; if(rr>=0&&rr<8&&cc>=0&&cc<8) T_KN[s].push(rr*8+cc); });
    D8.forEach(([dr,dc],i)=>{ const ray=[]; let rr=r+dr,cc=c+dc; while(rr>=0&&rr<8&&cc>=0&&cc<8){ ray.push(rr*8+cc); rr+=dr; cc+=dc; } RAY[s][i]=ray; if(ray.length) T_KG[s].push(ray[0]); });
  }
  const CRM=new Int8Array(64).fill(15); CRM[60]=12; CRM[63]=14; CRM[56]=13; CRM[4]=3; CRM[7]=11; CRM[0]=7;   // bit: 1 Trắng gần, 2 Trắng xa, 4 Đen gần, 8 Đen xa
  const mv=(f,t,pr,fl)=>f|(t<<6)|(pr<<12)|(fl<<16);
  const sqName=s=>FILES[s&7]+(8-(s>>3));
  const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function emptyPos(){ return {b:new Int8Array(64),t:0,c:0,ep:-1,hm:0,fm:1,ks:[60,4]}; }
  function fromFEN(fen){
    const p=emptyPos(), f=fen.split(' '); let s=0;
    for(const ch of f[0]){ if(ch==='/') continue; if(ch>='1'&&ch<='8'){ s+=+ch; continue; }
      const lo=ch.toLowerCase(), k=LET.indexOf(lo.toUpperCase()); p.b[s]=ch===lo?-k:k; if(k===6) p.ks[ch===lo?1:0]=s; s++; }
    p.t=f[1]==='b'?1:0; const c=f[2]||'-'; p.c=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);
    p.ep=f[3]&&f[3]!=='-'?(8-+f[3][1])*8+(f[3].charCodeAt(0)-97):-1; p.hm=+f[4]||0; p.fm=+f[5]||1; return p; }
  function boardStr(p){ let s=''; for(let i=0;i<64;i++){ const v=p.b[i]; s+=v===0?'.':v>0?LET[v]:LET[-v].toLowerCase(); } return s; }
  function fromState(S){
    const p=emptyPos(); for(let i=0;i<64;i++){ const ch=S.b[i]; if(ch==='.') continue; const lo=ch.toLowerCase(), k=LET.indexOf(lo.toUpperCase()); p.b[i]=ch===lo?-k:k; if(k===6) p.ks[ch===lo?1:0]=i; }
    p.t=S.turn; p.c=S.c; p.ep=S.ep; p.hm=S.hm; p.fm=S.fm; return p; }

  /* ô s có bị bên by (0 Trắng, 1 Đen) tấn công không */
  function att(p,s,by){
    const b=p.b, sg=by===0?1:-1, r=s>>3, c=s&7;
    if(by===0){ if(r<7){ if(c>0&&b[s+7]===1) return true; if(c<7&&b[s+9]===1) return true; } }
    else { if(r>0){ if(c>0&&b[s-9]===-1) return true; if(c<7&&b[s-7]===-1) return true; } }
    const kn=T_KN[s]; for(let i=0;i<kn.length;i++) if(b[kn[i]]===2*sg) return true;
    const kg=T_KG[s]; for(let i=0;i<kg.length;i++) if(b[kg[i]]===6*sg) return true;
    for(let d=0;d<8;d++){ const ray=RAY[s][d]; for(let i=0;i<ray.length;i++){ const x=b[ray[i]]; if(x===0) continue; if(x*sg>0){ const k=x*sg; if(k===5||(d<4?k===4:k===3)) return true; } break; } }
    return false; }
  const inCheck=p=>att(p,p.ks[p.t],p.t^1);

  function gen(p,caps){
    const b=p.b, side=p.t, out=[], white=side===0;
    for(let s=0;s<64;s++){ const v=b[s]; if(v===0||(v>0)!==white) continue; const k=v>0?v:-v;
      if(k===1){
        const dir=white?-8:8, r=s>>3, c=s&7, start=white?6:1, last=white?0:7, t=s+dir;
        if(t>=0&&t<64&&b[t]===0){ if((t>>3)===last){ out.push(mv(s,t,5,0),mv(s,t,4,0),mv(s,t,3,0),mv(s,t,2,0)); } else if(!caps){ out.push(mv(s,t,0,0)); if(r===start&&b[t+dir]===0) out.push(mv(s,t+dir,0,4)); } }
        for(let dc=-1;dc<=1;dc+=2){ const cc=c+dc; if(cc<0||cc>7||t<0||t>63) continue; const u=t+dc, x=b[u];
          if(x!==0&&(x>0)!==white){ if((u>>3)===last) out.push(mv(s,u,5,0),mv(s,u,4,0),mv(s,u,3,0),mv(s,u,2,0)); else out.push(mv(s,u,0,0)); }
          else if(u===p.ep) out.push(mv(s,u,0,1)); }
      } else if(k===2||k===6){
        const L=k===2?T_KN[s]:T_KG[s]; for(let i=0;i<L.length;i++){ const t=L[i], x=b[t]; if(x===0){ if(!caps) out.push(mv(s,t,0,0)); } else if((x>0)!==white) out.push(mv(s,t,0,0)); }
        if(k===6&&!caps){
          if(white&&s===60){
            if((p.c&1)&&b[61]===0&&b[62]===0&&b[63]===4&&!att(p,60,1)&&!att(p,61,1)&&!att(p,62,1)) out.push(mv(60,62,0,2));
            if((p.c&2)&&b[59]===0&&b[58]===0&&b[57]===0&&b[56]===4&&!att(p,60,1)&&!att(p,59,1)&&!att(p,58,1)) out.push(mv(60,58,0,2));
          } else if(!white&&s===4){
            if((p.c&4)&&b[5]===0&&b[6]===0&&b[7]===-4&&!att(p,4,0)&&!att(p,5,0)&&!att(p,6,0)) out.push(mv(4,6,0,2));
            if((p.c&8)&&b[3]===0&&b[2]===0&&b[1]===0&&b[0]===-4&&!att(p,4,0)&&!att(p,3,0)&&!att(p,2,0)) out.push(mv(4,2,0,2));
          }
        }
      } else {
        const d0=k===3?4:0, d1=k===4?4:8;
        for(let d=d0;d<d1;d++){ const ray=RAY[s][d]; for(let i=0;i<ray.length;i++){ const t=ray[i], x=b[t]; if(x===0){ if(!caps) out.push(mv(s,t,0,0)); } else { if((x>0)!==white) out.push(mv(s,t,0,0)); break; } } }
      }
    }
    return out; }

  /* đi 1 nước (trả về số lưu để hoàn lại) */
  function make(p,m){
    const b=p.b,f=m&63,t=(m>>6)&63,pr=(m>>12)&15,fl=m>>16,side=p.t,pc=b[f];
    let cap=b[t];
    if(fl&1){ const cs=t+(side===0?8:-8); cap=b[cs]; b[cs]=0; }
    const u=(cap+8)|(p.c<<4)|((p.ep+1)<<8)|(p.hm<<15);
    b[t]=pr?(side===0?pr:-pr):pc; b[f]=0;
    const ak=pc>0?pc:-pc;
    if(ak===6){ p.ks[side]=t; if(fl&2){ if(t>f){ b[f+1]=b[f+3]; b[f+3]=0; } else { b[f-1]=b[f-4]; b[f-4]=0; } } }
    p.ep=(fl&4)?(f+t)>>1:-1;
    p.c&=CRM[f]&CRM[t];
    p.hm=(ak===1||cap!==0)?0:p.hm+1; if(side===1) p.fm++; p.t=side^1;
    return u; }
  function unmake(p,m,u){
    const b=p.b,f=m&63,t=(m>>6)&63,pr=(m>>12)&15,fl=m>>16; p.t^=1; const side=p.t;
    let pc=b[t]; if(pr) pc=side===0?1:-1;
    const cap=(u&15)-8; p.c=(u>>4)&15; p.ep=((u>>8)&127)-1; p.hm=u>>15; if(side===1) p.fm--;
    b[f]=pc; if(fl&1){ b[t]=0; b[t+(side===0?8:-8)]=cap; } else b[t]=cap;
    if((pc>0?pc:-pc)===6){ p.ks[side]=f; if(fl&2){ if(t>f){ b[f+3]=b[f+1]; b[f+1]=0; } else { b[f-4]=b[f-1]; b[f-1]=0; } } } }

  function legal(p){ const side=p.t, ms=gen(p,false), out=[]; for(let i=0;i<ms.length;i++){ const m=ms[i], u=make(p,m); if(!att(p,p.ks[side],side^1)) out.push(m); unmake(p,m,u); } return out; }
  function perft(p,d){ if(d===0) return 1; let n=0; for(const m of legal(p)){ const u=make(p,m); n+=d===1?1:perft(p,d-1); unmake(p,m,u); } return n; }

  /* hạt băm thế cờ để phát hiện lặp lại (chỉ tính ô bắt tốt qua đường khi thật sự bắt được) */
  function hash(p){
    let ep=-1; if(p.ep>=0){ const tg=p.t===0?p.ep+8:p.ep-8, own=p.t===0?1:-1, c=tg&7; if((c>0&&p.b[tg-1]===own)||(c<7&&p.b[tg+1]===own)) ep=p.ep; }
    const s=boardStr(p)+p.t+p.c+ep; let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  function insufficient(p){
    let minors=0, sq=null, same=true, allB=true;
    for(let i=0;i<64;i++){ const v=Math.abs(p.b[i]); if(!v||v===6) continue; if(v===1||v===4||v===5) return false; minors++; if(v===2) allB=false; else { const col=((i>>3)+(i&7))&1; if(sq===null) sq=col; else if(sq!==col) same=false; } }
    return minors<=1 || (allB&&same); }

  function san(p,m,list){
    const b=p.b,f=m&63,t=(m>>6)&63,pr=(m>>12)&15,fl=m>>16,pc=Math.abs(b[f]); let s;
    if(fl&2) s=t>f?'O-O':'O-O-O';
    else { const cap=b[t]!==0||(fl&1)!==0;
      if(pc===1) s=(cap?FILES[f&7]+'x':'')+sqName(t)+(pr?'='+LET[pr]:'');
      else { s=LET[pc]; let sf=false,sr=false,amb=false;
        for(const x of list){ if(x===m) continue; const xf=x&63; if(((x>>6)&63)===t&&Math.abs(b[xf])===pc){ amb=true; if((xf&7)===(f&7)) sf=true; if((xf>>3)===(f>>3)) sr=true; } }
        if(amb){ if(!sf) s+=FILES[f&7]; else if(!sr) s+=String(8-(f>>3)); else s+=FILES[f&7]+String(8-(f>>3)); }
        s+=(cap?'x':'')+sqName(t); } }
    const side=p.t, u=make(p,m); if(att(p,p.ks[side^1],side)) s+=legal(p).length?'+':'#'; unmake(p,m,u); return s; }

  /* ---------------- đánh giá thế cờ ---------------- */
  const PST=[null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]];
  function evalPos(p){      // điểm theo góc nhìn bên sắp đi
    const b=p.b; let sc=0, npm=0, bw=0, bb=0;
    for(let s=0;s<64;s++){ const v=b[s]; if(v===0) continue; const k=v>0?v:-v; if(k===6) continue;
      if(k>1) npm+=PV[k];
      if(v>0){ sc+=PV[k]+PST[k][s]; if(k===3) bw++; } else { sc-=PV[k]+PST[k][s^56]; if(k===3) bb++; } }
    if(bw>1) sc+=30; if(bb>1) sc-=30;
    const ki=npm<=2600?7:6; sc+=PST[ki][p.ks[0]]-PST[ki][p.ks[1]^56];
    return (p.t===0?sc:-sc)+8; }

  function order(p,ms){
    const b=p.b, sc=[]; for(let i=0;i<ms.length;i++){ const m=ms[i], f=m&63, t=(m>>6)&63, pr=(m>>12)&15; let v=0; const x=b[t];
      if(x!==0) v=10*PV[x>0?x:-x]-PV[Math.abs(b[f])]/10+1000; else if((m>>16)&1) v=1000; if(pr) v+=PV[pr]; sc.push(v); }
    const idx=ms.map((_,i)=>i).sort((a,c)=>sc[c]-sc[a]); return idx.map(i=>ms[i]); }

  const LEVELS={ easy:{d:2,ms:150,margin:140,qd:0}, med:{d:4,ms:380,margin:28,qd:4}, hard:{d:7,ms:850,margin:0,qd:6} };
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
      const side=p.t, chk=att(p,p.ks[side],side^1); if(chk&&ply<14) d++;
      if(d<=0) return qs(alpha,beta,cfg.qd); if(p.hm>=100) return 0;
      let any=false; const ms=order(p,gen(p,false));
      for(const m of ms){ const u=make(p,m); if(att(p,p.ks[side],side^1)){ unmake(p,m,u); continue; } any=true; const sc=-ab(d-1,-beta,-alpha,ply+1); unmake(p,m,u); if(stop) return 0; if(sc>=beta) return sc; if(sc>alpha) alpha=sc; }
      if(!any) return chk?-MATE+ply:0; return alpha; }
    let root=order(p,legal(p)); if(!root.length) return null; if(root.length===1) return root[0];
    let scored=root.map(m=>({m,sc:0})), bestSc=0;
    for(let d=1;d<=cfg.d;d++){
      canStop=d>1; let best=-1e9; const res=[];
      for(const m of root){ const u=make(p,m); const a=best>-1e8?best-cfg.margin-1:-1e9;   /* trừ thêm 1: nước kém hơn sẽ trả đúng cận a và bị loại */ const sc=-ab(d-1,-1e9,-a,1); unmake(p,m,u); if(stop) break; res.push({m,sc}); if(sc>best) best=sc; }
      if(stop) break;
      scored=res.slice(); bestSc=best; root=res.sort((a,b)=>b.sc-a.sc).map(x=>x.m);
      if(best>MATE-100||best<-MATE+100) break; }
    let cand=scored.filter(x=>x.sc>=bestSc-cfg.margin);
    if(hist&&hist.length&&cfg.margin<=60&&bestSc>40){   // đang hơn thì tránh lặp lại thế cờ cũ
      const nr=cand.filter(x=>{ const u=make(p,x.m); const h=hash(p); unmake(p,x.m,u); return !hist.includes(h); }); if(nr.length) cand=nr; }
    return cand[Math.floor(Math.random()*cand.length)].m; }

  return { START, LET, PV, fromFEN, fromState, boardStr, gen, legal, make, unmake, att, inCheck, perft, hash, insufficient, san, evalPos, think, sqName, LEVELS };
})();

/* ===================== LUẬT VÁN CỜ DÙNG CHUNG VỚI KHUNG PHÒNG ===================== */
const CHG=(()=>{
  const PROMO={Q:5,R:4,B:3,N:2}, PL='_PNBRQK';
  function newGame(seats,t,prev){
    const ss=(prev?[seats[1],seats[0]]:seats).map(s=>Object.assign({},s));
    let min=0; try{ min=+(Table.opt('clock')||0); }catch(e){}
    const p=CH.fromFEN(CH.START);
    return { v:0, seats:ss, turn:0, b:CH.boardStr(p), c:p.c, ep:-1, hm:0, fm:1, hist:[CH.hash(p)], san:[], last:null,
      cw:'', cb:'', chk:false, phase:'play', winner:-1, reason:'', drawOffer:-1, mins:min, clk:min?[min*60000,min*60000]:null, turnAt:t }; }
  function finish(S,winner,reason){ S.phase='over'; S.winner=winner; S.reason=reason; S.drawOffer=-1; S.clk&&(S.turnAt=0); return true; }
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat<0||seat>1) return false;
    if(a.t==='move'){
      if(seat!==S.turn) return false;
      const p=CH.fromState(S), list=CH.legal(p), f=+a.f, to=+a.to;
      const hit=list.filter(x=>(x&63)===f&&((x>>6)&63)===to); if(!hit.length) return false;
      const want=PROMO[a.p]||5; let m=hit.length===1?hit[0]:hit.find(x=>((x>>12)&15)===want); if(m==null) return false;
      if(S.clk){ S.clk[seat]-=t-S.turnAt; if(S.clk[seat]<=0){ S.clk[seat]=0; return finish(S,1-seat,'hết giờ'); } }
      const s=CH.san(p,m,list), mf=m&63, mt=(m>>6)&63, fl=m>>16;
      const capv=fl&1?p.b[mt+(seat===0?8:-8)]:p.b[mt];
      if(capv){ const ch=CH.LET[Math.abs(capv)]; if(seat===0) S.cw+=ch.toLowerCase(); else S.cb+=ch; }
      CH.make(p,m);
      S.b=CH.boardStr(p); S.c=p.c; S.ep=p.ep; S.hm=p.hm; S.fm=p.fm; S.turn=p.t; S.last={f:mf,t:mt};
      S.san.push(s); const h=CH.hash(p); S.hist.push(h); S.drawOffer=-1; S.turnAt=t; S.chk=CH.inCheck(p);
      if(!CH.legal(p).length) return S.chk?finish(S,seat,'chiếu hết'):finish(S,-1,'hết nước đi (hòa)');
      if(CH.insufficient(p)) return finish(S,-1,'không đủ quân để chiếu hết');
      if(p.hm>=100) return finish(S,-1,'luật 50 nước');
      if(S.hist.filter(x=>x===h).length>=3) return finish(S,-1,'lặp lại thế cờ 3 lần');
      return true; }
    if(a.t==='resign') return finish(S,1-seat,'đầu hàng');
    if(a.t==='offerDraw'){ if(S.drawOffer!==-1) return false; S.drawOffer=seat; return true; }
    if(a.t==='acceptDraw'){ if(S.drawOffer!==1-seat) return false; return finish(S,-1,'hai bên đồng ý hòa'); }
    if(a.t==='declineDraw'){ if(S.drawOffer!==1-seat) return false; S.drawOffer=-1; return true; }
    return false; }
  function whoActs(S){ if(S.phase!=='play') return []; const r=[S.turn]; if(S.drawOffer>=0&&1-S.drawOffer!==S.turn) r.push(1-S.drawOffer); return r; }
  function botAction(S,seat,t){
    if(S.phase!=='play') return null;
    if(S.drawOffer>=0&&S.drawOffer!==seat){ const p=CH.fromState(S), ev=CH.evalPos(p), sc=p.t===seat?ev:-ev; return {t:(sc<-220||(S.fm>70&&sc<40))?'acceptDraw':'declineDraw'}; }
    if(seat!==S.turn) return null;
    const p=CH.fromState(S), m=CH.think(p,(S.seats[seat]&&S.seats[seat].lvl)||'med',S.hist); if(m==null) return null;
    const pr=(m>>12)&15; return {t:'move',f:m&63,to:(m>>6)&63,p:pr?PL[pr]:undefined}; }
  function tick(S,t){
    if(S.phase!=='play'||!S.clk||!S.turnAt) return false;
    if(S.clk[S.turn]-(t-S.turnAt)<=0){ S.clk[S.turn]=0; return finish(S,1-S.turn,'hết giờ'); } return false; }
  /* các nước hợp lệ từ 1 ô (cho giao diện) */
  function movesFrom(S,sq){ const p=CH.fromState(S); return CH.legal(p).filter(m=>(m&63)===sq).map(m=>({to:(m>>6)&63,promo:((m>>12)&15)>0,cap:p.b[(m>>6)&63]!==0||((m>>16)&1)===1})); }
  return { newGame, apply, whoActs, botAction, tick, movesFrom, PL };
})();
