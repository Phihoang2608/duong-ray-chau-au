/* ===================== CỜ VÂY — luật (tính điểm theo diện tích kiểu Trung Quốc) + máy đánh =====================
   Bàn N x N (9, 13 hoặc 19). Điểm i = r*N + c, r=0 là hàng trên cùng. Quân: 'B' Đen, 'W' Trắng, '.' trống.
   Đen đi trước. Cấm tự sát, cấm lặp lại thế cờ cũ (superko). Hai lượt "bỏ lượt" liên tiếp thì sang bước đếm:
   hai bên đánh dấu quân chết rồi cùng đồng ý, hoặc chơi tiếp. Điểm = số quân + số điểm vây, Trắng được thêm komi. */
const GO=(()=>{
  const COL='ABCDEFGHJKLMNOPQRST';           // không có chữ I như bàn cờ vây chuẩn
  const nbrs={};
  function NB(N){ if(nbrs[N]) return nbrs[N]; const L=[]; for(let i=0;i<N*N;i++){ const r=(i/N)|0,c=i%N,a=[]; if(r>0)a.push(i-N); if(c>0)a.push(i-1); if(c<N-1)a.push(i+1); if(r<N-1)a.push(i+N); L.push(a); } return nbrs[N]=L; }
  const name=(N,i)=>COL[i%N]+(N-((i/N)|0));
  const hashStr=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };

  /* nhóm quân + hơi (dùng mảng Uint8Array: 0 trống, 1 đen, 2 trắng) */
  function group(b,N,p){ const col=b[p],nb=NB(N),g=[p],seen=new Set([p]),libs=new Set(); for(let k=0;k<g.length;k++){ for(const q of nb[g[k]]){ if(b[q]===0) libs.add(q); else if(b[q]===col&&!seen.has(q)){ seen.add(q); g.push(q); } } } return {g,libs}; }
  /* đi thử: trả về {caps:[...]} hoặc null nếu không hợp lệ (có quân, tự sát). Không kiểm tra ko. Sửa trực tiếp b khi ok. */
  function play(b,N,p,col){
    if(b[p]!==0) return null; const nb=NB(N), opp=3-col; b[p]=col; let caps=[];
    for(const q of nb[p]){ if(b[q]===opp){ const gr=group(b,N,q); if(gr.libs.size===0){ for(const x of gr.g){ b[x]=0; caps.push(x); } } } }
    if(!caps.length){ const gr=group(b,N,p); if(gr.libs.size===0){ b[p]=0; return null; } }
    return caps; }
  const toArr=(s)=>{ const a=new Uint8Array(s.length); for(let i=0;i<s.length;i++) a[i]=s[i]==='B'?1:s[i]==='W'?2:0; return a; };
  const toStr=(a)=>{ let s=''; for(let i=0;i<a.length;i++) s+=a[i]===1?'B':a[i]===2?'W':'.'; return s; };

  /* tính điểm diện tích: quân + vùng trống chỉ giáp một màu. dead = mảng điểm quân chết (bị nhấc khỏi bàn). */
  function score(bs,N,dead,komi){
    const b=toArr(bs); (dead||[]).forEach(p=>{ b[p]=0; }); const nb=NB(N); let sb=0,sw=0; const owner=new Int8Array(N*N), seen=new Uint8Array(N*N);
    for(let i=0;i<N*N;i++){ if(b[i]===1){ sb++; owner[i]=1; } else if(b[i]===2){ sw++; owner[i]=2; } }
    for(let i=0;i<N*N;i++){ if(b[i]!==0||seen[i]) continue; const reg=[i]; seen[i]=1; let tb=false,tw=false;
      for(let k=0;k<reg.length;k++){ for(const q of nb[reg[k]]){ if(b[q]===1) tb=true; else if(b[q]===2) tw=true; else if(!seen[q]){ seen[q]=1; reg.push(q); } } }
      const o=tb&&!tw?1:tw&&!tb?2:0; reg.forEach(x=>{ owner[x]=o; }); if(o===1) sb+=reg.length; else if(o===2) sw+=reg.length; }
    return {b:sb,w:sw+komi,raw:[sb,sw],komi,owner:Array.from(owner)}; }

  /* ---------------- máy đánh: Monte Carlo (UCT) với playout có ưu tiên bắt quân / chạy khỏi atari ---------------- */
  const LEVELS={ 9:{easy:{ms:120,pl:0},med:{ms:600,pl:1},hard:{ms:1800,pl:1}}, 13:{easy:{ms:120,pl:0},med:{ms:700,pl:1},hard:{ms:2000,pl:1}}, 19:{easy:{ms:120,pl:0},med:{ms:800,pl:1},hard:{ms:2200,pl:1}} };
  const now=()=>(typeof performance!=='undefined'?performance.now():Date.now());
  function isEye(b,N,p,col){ const nb=NB(N); for(const q of nb[p]) if(b[q]!==col) return false;
    const r=(p/N)|0,c=p%N; let bad=0,tot=0; for(const dr of [-1,1]) for(const dc of [-1,1]){ const rr=r+dr,cc=c+dc; if(rr<0||rr>=N||cc<0||cc>=N){ continue; } tot++; if(b[rr*N+cc]===3-col) bad++; }
    const edge=(r===0||r===N-1||c===0||c===N-1); return edge?bad===0:bad<=1; }
  function libCount(b,N,p){ return group(b,N,p).libs.size; }
  /* ---- bản nhanh dùng bộ nhớ đệm, chỉ cho playout ---- */
  let ST=new Int32Array(512), LM=new Int32Array(512), stamp=0, gn=0;
  /* flood nhóm quân tại p: ST[0..gn) là các quân, trả về số hơi (đếm từng hơi một lần) */
  function flood(b,nb,p,cap){
    const c=b[p]; stamp++; let libs=0; gn=0; ST[gn++]=p; LM[p]=stamp;
    for(let k=0;k<gn;k++){ const a=nb[ST[k]]; for(let j=0;j<a.length;j++){ const q=a[j]; if(LM[q]===stamp) continue; const v=b[q];
        if(v===0){ LM[q]=stamp; libs++; if(cap&&libs>=cap&&false) return libs; } else if(v===c){ LM[q]=stamp; ST[gn++]=q; } } }
    return libs; }
  function fastPlay(b,nb,p,col,caps){   /* trả số quân ăn được (>=0) hoặc -1 nếu tự sát. caps: mảng ghi điểm bị ăn */
    b[p]=col; const opp=3-col; let nc=0; const a=nb[p];
    for(let j=0;j<a.length;j++){ const q=a[j]; if(b[q]===opp){ if(flood(b,nb,q)===0){ for(let k=0;k<gn;k++){ b[ST[k]]=0; caps[nc++]=ST[k]; } } } }
    if(nc===0){ if(flood(b,nb,p)===0){ b[p]=0; return -1; } }
    return nc; }
  const CAPS=new Int32Array(512), FIRST=new Uint8Array(512);
  /* 1 ván chơi thử đến hết, trả về (Đen điểm - Trắng điểm) với komi */
  function playout(b0,N,col,ko0,komi,pol){
    const b=Uint8Array.from(b0), nb=NB(N), area=N*N; let ko=ko0, passes=0, last=-1, steps=0; const cap=area*2; FIRST.fill(0,0,area);
    const emp=new Int32Array(area), pos=new Int32Array(area).fill(-1); let ne=0;
    for(let i=0;i<area;i++) if(b[i]===0){ pos[i]=ne; emp[ne++]=i; }
    const rm=p=>{ const i=pos[p]; if(i<0) return; const l=emp[--ne]; emp[i]=l; pos[l]=i; pos[p]=-1; };
    const add=p=>{ pos[p]=ne; emp[ne++]=p; };
    while(passes<2&&steps++<cap){
      let mv=-1, nc=-1;
      if(pol&&last>=0&&Math.random()<.85){
        const a=nb[last]; const cand=[];
        for(let j=0;j<a.length;j++){ const q=a[j]; if(b[q]===0) continue; if(flood(b,nb,q)===1){ for(let k=0;k<gn;k++){ const x=ST[k]; for(const y of nb[x]) if(b[y]===0){ cand.push(y); break; } if(cand.length>3) break; } } }
        if(cand.length){ const lp=cand[(Math.random()*cand.length)|0]; if(lp!==ko&&b[lp]===0&&!isEye(b,N,lp,col)){ nc=fastPlay(b,nb,lp,col,CAPS); if(nc>=0) mv=lp; } } }
      if(mv<0){ let tries=0; while(tries++<40&&ne>0){ const p=emp[(Math.random()*ne)|0]; if(p===ko||isEye(b,N,p,col)) continue; nc=fastPlay(b,nb,p,col,CAPS); if(nc>=0){ mv=p; break; } } }
      if(mv<0){ passes++; last=-1; ko=-1; col=3-col; continue; }
      passes=0; if(FIRST[mv]===0) FIRST[mv]=col; rm(mv); const ncs=nc; let kk=-1;
      if(ncs===1){ kk=CAPS[0]; }
      for(let i=0;i<ncs;i++) add(CAPS[i]);
      if(kk>=0){ if(flood(b,nb,mv)===1&&gn===1) ko=kk; else ko=-1; } else ko=-1;
      last=mv; col=3-col; }
    let sb=0,sw=0; stamp++;
    for(let i=0;i<area;i++){ if(b[i]===1) sb++; else if(b[i]===2) sw++; }
    for(let i=0;i<area;i++){ if(b[i]!==0||LM[i]===stamp) continue; gn=0; ST[gn++]=i; LM[i]=stamp; let tb=false,tw=false;
      for(let k=0;k<gn;k++){ const a=nb[ST[k]]; for(let j=0;j<a.length;j++){ const q=a[j]; const v=b[q]; if(v===1) tb=true; else if(v===2) tw=true; else if(LM[q]!==stamp){ LM[q]=stamp; ST[gn++]=q; } } }
      if(tb&&!tw) sb+=gn; else if(tw&&!tb) sw+=gn; }
    return sb-(sw+komi); }

  /* nước đi hợp lệ cho người chơi col (bỏ qua ô mắt của mình) */
  function legalMoves(b,N,col,ko,histSet,forBot){
    const out=[]; for(let p=0;p<N*N;p++){ if(b[p]!==0||p===ko) continue; if(forBot&&isEye(b,N,p,col)) continue;
      const t=Uint8Array.from(b); const r=play(t,N,p,col); if(r===null) continue; if(histSet&&histSet.has(hashStr(toStr(t)+(3-col)))) continue; out.push(p); }
    return out; }

  function think(S,col,lvl){
    const N=S.n, b=toArr(S.b), cfg=(LEVELS[N]||LEVELS[9])[lvl]||LEVELS[9].med, t0=now(), komi=S.komi, histSet=new Set(S.hist);
    const moves=legalMoves(b,N,col,S.ko,histSet,true); if(!moves.length) return -1;
    // đã bắt đầu muộn và không còn nước có ích: bỏ lượt nếu đối thủ vừa bỏ lượt và mình đang hơn
    const sc0=score(S.b,N,[],komi), meWin=col===1?sc0.b>sc0.w:sc0.w>sc0.b;
    if(S.passes>=1&&meWin) return -1;
    // thu hẹp nước ứng viên: bỏ hàng biên và hàng 2 khi chưa có quân gần; bàn lớn chỉ xét quanh quân đã có
    { const near=(p,d)=>{ const r=(p/N)|0,c=p%N; for(let dr=-d;dr<=d;dr++) for(let dc=-d;dc<=d;dc++){ const rr=r+dr,cc=c+dc; if(rr<0||rr>=N||cc<0||cc>=N) continue; if(b[rr*N+cc]!==0) return true; } return false; };
      let stones=0; for(let i=0;i<N*N;i++) if(b[i]!==0) stones++;
      const line=p=>Math.min((p/N)|0,p%N,N-1-((p/N)|0),N-1-(p%N));
      let f=moves.filter(p=>{ const l=line(p); if(l===0) return near(p,1); if(l===1&&N>=13) return near(p,2); return true; });
      if(N>=13&&stones<6){ const g=f.filter(p=>{ const l=line(p); return l===2||l===3||l===((N-1)>>1)||false; }); if(g.length) f=g; }
      else if(N>=13){ const g=f.filter(p=>near(p,3)); if(g.length>=3) f=g; }
      if(f.length) moves.length=0, f.forEach(p=>moves.push(p)); }
    // thêm thưởng nhỏ cho nước gần quân/giữa bàn khi chưa có nhiều quân
    const bonus=p=>{ const r=(p/N)|0,c=p%N,e=Math.min(r,c,N-1-r,N-1-c); return e===0?-.25:e===1?-.05:e===2?.05:.02; };
    if(cfg.ms<=150){   // mức dễ: ưu tiên bắt quân, cứu quân, còn lại đánh gần quân đã có
      let best=null,bs=-1e9; for(const p of moves){ const t=Uint8Array.from(b); const cp=play(t,N,p,col); let s=Math.random()*2+bonus(p)*4+(cp?cp.length*6:0);
        for(const q of NB(N)[p]){ if(b[q]===3-col&&libCount(b,N,q)===2) s+=1.5; if(b[q]===col&&libCount(b,N,q)===1) s+=3; if(b[q]!==0) s+=.8; }
        if(s>bs){ bs=s; best=p; } } return best; }
    // Monte Carlo phẳng + AMAF (mọi nước đi trong ván thử đều được ghi điểm), đủ mạnh khi chỉ có vài nghìn ván thử
    const n=moves.length, W=new Float64Array(n), V=new Float64Array(n), AW=new Float64Array(n), AV=new Float64Array(n); let total=0;
    const sign=col===1?1:-1, KRAVE=250;
    while(now()-t0<cfg.ms||total<n*2){
      let bi=0,bv=-1e9;
      for(let k=0;k<n;k++){ let v;
        if(V[k]===0) v=1e6+Math.random();
        else { const dv=W[k]/V[k], av=AV[k]?AW[k]/AV[k]:dv, be=Math.sqrt(KRAVE/(3*V[k]+KRAVE)); v=(1-be)*dv+be*av+.25*Math.sqrt(Math.log(total+1)/V[k])+bonus(moves[k])*.15; }
        if(v>bv){ bv=v; bi=k; } }
      const t=Uint8Array.from(b), res=play(t,N,moves[bi],col); const ko=(res&&res.length===1&&libCount(t,N,moves[bi])===1&&group(t,N,moves[bi]).g.length===1)?res[0]:-1;
      const d=playout(t,N,3-col,ko,komi,cfg.pl)*sign, win=d>0?1:0; W[bi]+=win; V[bi]++; total++;
      for(let k=0;k<n;k++){ if(k===bi||FIRST[moves[k]]===col){ AW[k]+=win; AV[k]++; } }
      if(total>400000) break; }
    let best=0,bv=-1; for(let k=0;k<n;k++){ if(V[k]>bv){ bv=V[k]; best=k; } }
    // nếu thắng suất rất thấp và đối thủ đã bỏ lượt, cứ chơi tiếp (tránh bỏ lượt khi đang thua)
    return moves[best]; }

  return { COL, NB, name, hashStr, group, play, toArr, toStr, score, think, legalMoves, isEye, playout };
})();

const GOG=(()=>{
  function newGame(seats,t,prev){
    const ss=(prev?[seats[1],seats[0]]:seats).map(s=>Object.assign({},s));
    let n=9,min=0,komi=7.5; try{ n=+(Table.opt('size')||9); min=+(Table.opt('clock')||0); komi=+(Table.opt('komi')||7.5); }catch(e){}
    const b='.'.repeat(n*n);
    return { v:0, seats:ss, n, komi, b, turn:0, ko:-1, caps:[0,0], passes:0, last:null, hist:[GO.hashStr(b+'1')], moves:[], phase:'play',
      dead:[], agree:[false,false], winner:-1, reason:'', sc:null, mins:min, clk:min?[min*60000,min*60000]:null, turnAt:t, lastCap:[] }; }
  const col=seat=>seat===0?1:2;
  function finish(S,winner,reason,sc){ S.phase='over'; S.winner=winner; S.reason=reason; S.sc=sc||null; S.turnAt=0; return true; }
  function apply(S,seat,a,t){
    if(!S||!a||seat<0||seat>1) return false;
    if(S.phase==='over') return false;
    if(a.t==='resign') return finish(S,1-seat,'đầu hàng');
    if(S.phase==='count'){
      if(a.t==='mark'){ const p=+a.p, N=S.n; if(!(p>=0&&p<N*N)) return false; const b=GO.toArr(S.b); if(b[p]===0) return false;
        const g=GO.group(b,N,p).g, dead=new Set(S.dead), isDead=dead.has(p); g.forEach(x=>isDead?dead.delete(x):dead.add(x)); S.dead=[...dead]; S.agree=[false,false]; return true; }
      if(a.t==='agree'){ S.agree[seat]=true; if(S.agree[0]&&S.agree[1]){ const sc=GO.score(S.b,S.n,S.dead,S.komi); return finish(S,sc.b>sc.w?0:1,'đếm điểm',sc); } return true; }
      if(a.t==='resume'){ S.phase='play'; S.passes=0; S.dead=[]; S.agree=[false,false]; S.turn=seat; S.turnAt=t; S.moves.push('Chơi tiếp'); return true; }
      return false; }
    if(S.phase!=='play'||seat!==S.turn) return false;
    if(S.clk){ S.clk[seat]-=t-S.turnAt; if(S.clk[seat]<=0){ S.clk[seat]=0; return finish(S,1-seat,'hết giờ'); } }
    const N=S.n;
    if(a.t==='pass'){ S.passes++; S.moves.push('Bỏ lượt'); S.last={p:-1}; S.ko=-1; S.lastCap=[]; S.turn=1-seat; S.turnAt=t;
      S.hist.push(GO.hashStr(S.b+(2-seat)));
      if(S.passes>=2){ S.phase='count'; S.dead=[]; S.agree=[false,false]; S.turnAt=0; } return true; }
    if(a.t==='play'){
      const p=+a.p; if(!(p>=0&&p<N*N)) return false; const b=GO.toArr(S.b); if(b[p]!==0||p===S.ko) return false;
      const c=col(seat), caps=GO.play(b,N,p,c); if(caps===null) return false;
      const nb=GO.toStr(b), h=GO.hashStr(nb+(2-seat)); if(S.hist.includes(h)) return false;   // superko
      S.caps[seat]+=caps.length; S.b=nb; S.hist.push(h); S.passes=0; S.last={p}; S.lastCap=caps;
      S.ko=(caps.length===1&&GO.group(b,N,p).g.length===1&&GO.group(b,N,p).libs.size===1)?caps[0]:-1;
      S.moves.push(GO.name(N,p)+(caps.length?' (ăn '+caps.length+')':'')); S.turn=1-seat; S.turnAt=t; return true; }
    return false; }
  function whoActs(S){ if(S.phase==='play') return [S.turn]; if(S.phase==='count') return [0,1].filter(i=>!S.agree[i]); return []; }
  function botAction(S,seat,t){
    if(S.phase==='count'){ if(S.agree[seat]) return null; const other=S.seats[1-seat]; return other&&!other.bot&&!S.agree[1-seat]?null:{t:'agree'}; }
    if(S.phase!=='play'||seat!==S.turn) return null;
    const p=GO.think(S,col(seat),(S.seats[seat]&&S.seats[seat].lvl)||'med');
    return p<0?{t:'pass'}:{t:'play',p}; }
  function timeoutAction(S,seat,t){ return S.phase==='play'&&seat===S.turn?{t:'pass'}:null; }
  function tick(S,t){ if(S.phase!=='play'||!S.clk||!S.turnAt) return false; if(S.clk[S.turn]-(t-S.turnAt)<=0){ S.clk[S.turn]=0; return finish(S,1-S.turn,'hết giờ'); } return false; }
  /* điểm tạm tính cho giao diện */
  function liveScore(S){ return GO.score(S.b,S.n,S.dead,S.komi); }
  return { newGame, apply, whoActs, botAction, timeoutAction, tick, liveScore };
})();
