/* ===================== LIỀU HAY DỪNG — luật và máy chơi (kiểu Flip 7) =====================
   Bộ bài 94 lá: 79 lá số (0 ×1, 1 ×1, 2 ×2 … 12 ×12), 6 lá điểm thưởng (+2 +4 +6 +8 +10 ×2),
   9 lá hành động (3 Đóng Băng, 3 Lật Ba, 3 Cơ Hội Thứ Hai).
   Trạng thái S là JSON thuần để gửi qua mạng. */
const L7=(()=>{
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rid=()=>Math.random().toString(36).slice(2,8);
  const TARGET=200;
  function mkDeck(){ const d=[];
    for(let v=0;v<=12;v++) for(let k=0;k<(v===0?1:v);k++) d.push({id:rid(),k:'n',v});
    [2,4,6,8,10].forEach(v=>d.push({id:rid(),k:'m',t:'+',v})); d.push({id:rid(),k:'m',t:'x',v:2});
    ['freeze','flip3','second'].forEach(t=>{ for(let k=0;k<3;k++) d.push({id:rid(),k:'a',t}); });
    return shuffle(d); }
  const AN={freeze:'Đóng Băng',flip3:'Lật Ba',second:'Cơ Hội Thứ Hai'};
  const nm=(S,i)=>S.seats[i].name;
  const log=(S,m)=>{ S.log.unshift(m); if(S.log.length>40) S.log.length=40; };
  const cname=c=>c.k==='n'?String(c.v):(c.k==='m'?(c.t==='x'?'×2':'+'+c.v):AN[c.t]);
  const blank=()=>({nums:[],mods:[],sc:null,acts:[],dup:null,st:'act',fz:false});
  const active=S=>S.P.map((p,i)=>p.st==='act'?i:-1).filter(i=>i>=0);
  const front=P=>P.nums.length+P.mods.length+(P.sc?1:0)+P.acts.length;
  /* điểm của một tay (nums = mảng lá số, mods = mảng lá thưởng) */
  function scoreOf(nums,mods,bust){ if(bust) return 0; let s=0; nums.forEach(c=>s+=c.v); if(mods.some(m=>m.t==='x')) s*=2; mods.forEach(m=>{ if(m.t==='+') s+=m.v; }); if(nums.length>=7) s+=15; return s; }
  const score=P=>scoreOf(P.nums,P.mods,P.st==='bust');
  function nextActive(S,from){ for(let k=1;k<=S.N;k++){ const i=(from+k)%S.N; if(S.P[i].st==='act') return i; } return -1; }
  function draw(S){ if(!S.deck.length&&S.disc.length){ S.deck=shuffle(S.disc); S.disc=[]; S.reshuf=(S.reshuf||0)+1; log(S,'Hết chồng rút — xáo chồng bỏ thành chồng rút mới.'); }
    return S.deck.pop()||null; }
  const ev=(S,o)=>{ o.n=++S.seq; S.ev=o; };

  /* ---------- ván mới ---------- */
  function newGame(seats,t){ const N=seats.length;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      deck:[],disc:[],P:[],tot:seats.map(()=>0),dealer:Math.floor(Math.random()*N),round:0,turn:0,turnDone:false,step:'deal',
      pend:null,f3:null,pq:[],lastDraw:null,order:[],dealPos:0,flip7:-1,ready:[],rs:null,hist:[],seq:0,ev:null,reshuf:0,
      phase:'play',winner:-1,log:[],turnAt:t,turns:0};
    S.deck=mkDeck(); startRound(S,t,true); return S; }
  function startRound(S,t,first){ if(!first) S.dealer=(S.dealer+1)%S.N; S.round++;
    S.P=S.seats.map(()=>blank()); S.flip7=-1; S.pend=null; S.f3=null; S.pq=[]; S.turnDone=false; S.ready=[]; S.step='deal'; S.turnAt=t; S.nodeck=false;
    S.order=[]; for(let k=1;k<=S.N;k++) S.order.push((S.dealer+k)%S.N); S.dealPos=0;
    log(S,'Ván '+S.round+': '+nm(S,S.dealer)+' chia bài, mỗi người nhận 1 lá ngửa.'); ev(S,{t:'round'}); run(S,t); }

  /* ---------- nhận một lá bài ---------- */
  function receive(S,seat,c,ctx,t){ const P=S.P[seat], who=nm(S,seat);
    ev(S,{t:'draw',seat,card:c,ctx}); S.lastDraw={seat,card:c,ctx,n:S.seq};
    if(c.k==='n'){
      if(P.nums.some(x=>x.v===c.v)){
        if(P.sc){ S.disc.push(P.sc,c); P.sc=null; log(S,who+' rút trùng số '+c.v+' nhưng có Cơ Hội Thứ Hai — thoát nạn!'); S.ev={n:++S.seq,t:'save',seat,card:c}; }
        else { P.st='bust'; P.dup=c; log(S,who+' rút trùng số '+c.v+' — BÙNG! Mất hết điểm ván này.'); S.ev={n:++S.seq,t:'bust',seat,card:c};
          if(S.f3&&S.f3.seat===seat){ S.f3.q.forEach(x=>S.disc.push(x)); S.f3=null; }
          S.pq=S.pq.filter(q=>{ if(q.ch===seat){ S.disc.push(q.card); return false; } return true; }); }
      } else { P.nums.push(c); log(S,who+' lật số '+c.v+'.');
        if(P.nums.length>=7){ S.flip7=seat; log(S,who+' có đủ 7 số khác nhau — ĐỦ BẢY! +15 điểm, ván kết thúc.'); S.ev={n:++S.seq,t:'flip7',seat}; } }
    } else if(c.k==='m'){ P.mods.push(c); log(S,who+' nhận lá thưởng '+cname(c)+'.');
    } else if(c.t==='second'){
      if(!P.sc){ P.sc=c; log(S,who+' nhận Cơ Hội Thứ Hai.'); } else { log(S,who+' rút thêm Cơ Hội Thứ Hai nhưng đã có một lá.'); openPend(S,seat,c,t); }
    } else if(ctx==='f3'){ S.f3.q.push(c); log(S,who+' rút '+AN[c.t]+' — để dành, dùng sau khi lật đủ 3 lá.');
    } else openPend(S,seat,c,t); }

  /* ---------- lá hành động: chọn người nhận ---------- */
  function openPend(S,ch,card,t){
    const el=card.t==='second'?active(S).filter(i=>i!==ch&&!S.P[i].sc):active(S);
    if(!el.length){ S.disc.push(card); log(S,AN[card.t]+' không có ai nhận được — bỏ đi.'); return; }
    if(el.length===1){ resolveAction(S,ch,card,el[0],t); return; }
    S.pend={ch,card,elig:el}; S.turnAt=t; log(S,nm(S,ch)+' rút '+AN[card.t]+' — chọn người nhận.'); }
  function resolveAction(S,ch,card,to,t){ const T=S.P[to];
    S.ev={n:++S.seq,t:'give',card:card.t,from:ch,to};
    const who=nm(S,ch), tgt=nm(S,to), self=ch===to;
    if(card.t==='freeze'){ T.st='stay'; T.fz=true; T.acts.push(card); log(S,who+' dùng Đóng Băng '+(self?'lên chính mình':'lên '+tgt)+' — '+tgt+' buộc dừng và giữ '+score(T)+' điểm.'); }
    else if(card.t==='flip3'){ S.disc.push(card); S.f3={seat:to,left:3,q:[],by:ch}; log(S,who+' dùng Lật Ba '+(self?'lên chính mình':'lên '+tgt)+' — '+tgt+' phải lật 3 lá.'); }
    else { T.sc=card; log(S,who+' đưa Cơ Hội Thứ Hai cho '+tgt+'.'); } }

  /* ---------- bộ chạy tự động tới khi cần người chơi quyết định ---------- */
  function stepF3(S,t){ const f=S.f3, P=S.P[f.seat];
    if(f.left<=0||P.st!=='act'){ S.f3=null; if(P.st==='act') f.q.forEach(c=>S.pq.push({ch:f.seat,card:c})); else f.q.forEach(c=>S.disc.push(c)); return; }
    const c=draw(S); if(!c){ S.f3=null; f.q.forEach(x=>S.disc.push(x)); S.nodeck=true; return; }
    f.left--; receive(S,f.seat,c,'f3',t);
    if(S.f3&&S.flip7>=0){ S.f3.q.forEach(x=>S.disc.push(x)); S.f3=null; } }
  function run(S,t){ let guard=0;
    while(guard++<600){
      if(S.phase!=='play') return;
      if(S.flip7>=0){ S.pend=null; endRound(S,t,'Có người Đủ Bảy!'); return; }
      if(S.nodeck){ endRound(S,t,'Hết bài trong chồng rút.'); return; }
      if(S.pend) return;
      if(S.f3){ stepF3(S,t); continue; }
      if(S.pq.length){ const q=S.pq.shift(); if(S.P[q.ch].st==='act') openPend(S,q.ch,q.card,t); else S.disc.push(q.card); continue; }
      if(S.step==='deal'){
        if(S.dealPos>=S.order.length){ S.step='turn'; S.turn=S.order[0]; S.turnDone=false; S.turnAt=t; continue; }
        const seat=S.order[S.dealPos++]; if(S.P[seat].st!=='act') continue;
        const c=draw(S); if(!c){ S.nodeck=true; continue; } receive(S,seat,c,'deal',t); continue; }
      if(S.step==='turn'){
        if(!active(S).length){ endRound(S,t,'Mọi người đã dừng hoặc bùng.'); return; }
        if(S.turnDone){ S.turnDone=false; S.turn=nextActive(S,S.turn); S.turnAt=t; S.turns++; continue; }
        if(S.P[S.turn].st!=='act'){ S.turn=nextActive(S,S.turn); continue; }
        return; }
      return; } }

  /* ---------- kết thúc ván ---------- */
  function endRound(S,t,why){
    const rows=S.P.map((P,i)=>{ const pts=score(P); S.tot[i]+=pts;
      return {nums:P.nums.map(c=>c.v),mods:P.mods.map(cname),sc:!!P.sc,dup:P.dup?P.dup.v:null,st:P.st,fz:P.fz,f7:i===S.flip7,pts,tot:S.tot[i]}; });
    S.P.forEach(P=>{ P.nums.forEach(c=>S.disc.push(c)); P.mods.forEach(c=>S.disc.push(c)); P.acts.forEach(c=>S.disc.push(c)); if(P.sc) S.disc.push(P.sc); if(P.dup) S.disc.push(P.dup); });
    if(S.f3){ S.f3.q.forEach(c=>S.disc.push(c)); S.f3=null; } S.pq.forEach(q=>S.disc.push(q.card)); S.pq=[]; if(S.pend){ S.disc.push(S.pend.card); S.pend=null; }
    S.P=S.seats.map(()=>blank());
    (S.hist=S.hist||[]).push(rows.map(r=>r.pts));
    S.rs={round:S.round,rows,why,f7:S.flip7}; S.nodeck=false; S.turnAt=t;
    log(S,'Hết ván '+S.round+'. '+why+' '+rows.map((r,i)=>nm(S,i)+' +'+r.pts).join(', ')+'.');
    const mx=Math.max(...S.tot);
    if(mx>=TARGET){ const top=S.tot.map((v,i)=>v===mx?i:-1).filter(i=>i>=0);
      if(top.length===1){ S.phase='over'; S.winner=top[0]; S.step='over'; log(S,nm(S,S.winner)+' thắng với '+mx+' điểm!'); ev(S,{t:'win',seat:S.winner}); return; }
      log(S,'Nhiều người đồng điểm cao nhất ('+mx+') — chơi thêm ván để phân thắng bại.'); }
    S.step='roundend'; S.ready=S.seats.map(p=>!!p.bot); if(S.ready.every(Boolean)) startRound(S,t); }

  /* ---------- nước đi ---------- */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a) return false;
    if(S.step==='roundend'){ if(a.t!=='next'||S.ready[seat]) return false; S.ready[seat]=true;
      if(S.ready.every(Boolean)) startRound(S,t); else S.turnAt=S.turnAt; return true; }
    if(S.pend){ if(a.t!=='target'||seat!==S.pend.ch||!S.pend.elig.includes(a.to)) return false; const p=S.pend; S.pend=null; S.turnAt=t; resolveAction(S,p.ch,p.card,a.to,t); run(S,t); return true; }
    if(S.step!=='turn'||seat!==S.turn) return false; const P=S.P[seat]; if(P.st!=='act') return false;
    if(a.t==='hit'){ const c=draw(S); S.turnAt=t; if(!c){ S.nodeck=true; run(S,t); return true; } S.turnDone=true; receive(S,seat,c,'hit',t); run(S,t); return true; }
    if(a.t==='stay'){ if(front(P)<1) return false; P.st='stay'; log(S,nm(S,seat)+' dừng và giữ '+score(P)+' điểm.'); S.ev={n:++S.seq,t:'stay',seat}; S.turnDone=true; S.turnAt=t; run(S,t); return true; }
    return false; }
  function whoActs(S){ if(!S||S.phase!=='play') return []; if(S.step==='roundend') return S.seats.map((_,i)=>i).filter(i=>!S.ready[i]); if(S.pend) return [S.pend.ch]; if(S.step==='turn') return [S.turn]; return []; }
  const tick=()=>false;

  /* ---------- thống kê chồng rút (ai cũng thấy được: bài đã ra nằm trên bàn hoặc chồng bỏ) ---------- */
  function bustInfo(S,seat){ const P=S.P[seat], D=S.deck.length; if(!D) return {p:0,n:0,D:0};
    const n=S.deck.filter(c=>c.k==='n'&&P.nums.some(x=>x.v===c.v)).length; return {p:P.sc?0:n/D,n,D,sc:!!P.sc}; }
  function counts(S){ const r=Array(13).fill(0); S.deck.forEach(c=>{ if(c.k==='n') r[c.v]++; }); return r; }

  /* ---------- máy chơi ---------- */
  function hitEV(S,seat){ const P=S.P[seat], pool=S.deck.length?S.deck:S.disc, D=pool.length; if(!D) return 0; const cur=score(P); let sum=0;
    pool.forEach(c=>{ let v=0;
      if(c.k==='n'){ if(P.nums.some(x=>x.v===c.v)) v=P.sc?-3:-cur; else v=scoreOf(P.nums.concat([c]),P.mods,false)-cur; }
      else if(c.k==='m') v=scoreOf(P.nums,P.mods.concat([c]),false)-cur;
      else if(c.t==='second') v=P.sc?1:4; else if(c.t==='freeze') v=1; else v=2;
      sum+=v; });
    return sum/D; }
  function bustRisk3(S,i){ const b=bustInfo(S,i); const r=1-Math.pow(1-b.p,3); return S.P[i].sc?r*.25:r; }
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  function botTarget(S,seat){ const p=S.pend, el=p.elig, easy=(S.seats[seat].lvl||'med')==='easy', opp=el.filter(i=>i!==seat), card=p.card;
    if(easy&&Math.random()<.6) return rnd(opp.length&&card.t!=='flip3'?opp:el);
    const cur=i=>score(S.P[i]);
    if(card.t==='second') return el.slice().sort((a,b)=>S.tot[a]-S.tot[b]||cur(a)-cur(b))[0];
    if(card.t==='freeze'){ if(!opp.length) return seat; return opp.slice().sort((a,b)=>(S.tot[b]*.12+ (S.P[b].nums.length*2) - cur(b)*.5)-(S.tot[a]*.12+(S.P[a].nums.length*2)-cur(a)*.5))[0]; }
    // Lật Ba: chọn người dễ bùng nhất và đang giữ nhiều điểm; tự lật khi mình an toàn
    let best=el[0],bv=-1e9; el.forEach(i=>{ const r=bustRisk3(S,i), c=cur(i); let v;
      if(i===seat) v=(1-r)*(8+3*(7-S.P[i].nums.length)) - r*c*1.2 + (S.P[i].sc?4:0) - 6;
      else v=r*c*1.1 + r*5 - (1-r)*(4+S.P[i].nums.length) + S.tot[i]*.03;
      v+=Math.random()*.5; if(v>bv){ bv=v; best=i; } });
    return best; }
  function botHit(S,seat){ const P=S.P[seat]; if(front(P)<1) return true; const lvl=S.seats[seat].lvl||'med', cur=score(P);
    if(lvl==='easy') return cur<(14+Math.floor(Math.random()*12));
    const ev=hitEV(S,seat); const mx=Math.max(...S.tot.map((v,i)=>i===seat?-1:v));
    if(lvl==='hard'){ if(S.tot[seat]+cur>=TARGET&&S.tot[seat]+cur>mx) return false; let bonus=P.nums.length>=6?2:0; if(mx>=150&&S.tot[seat]<mx-30) bonus+=4; return ev+bonus>0; }
    return ev>0; }
  function botAction(S,seat,t){ if(!S||S.phase!=='play') return null;
    if(S.step==='roundend') return S.ready[seat]?null:{t:'next'};
    if(S.pend) return S.pend.ch===seat?{t:'target',to:botTarget(S,seat)}:null;
    if(S.step!=='turn'||S.turn!==seat) return null;
    return {t:botHit(S,seat)?'hit':'stay'}; }
  function timeoutAction(S,seat,t){ const b=botAction(S,seat,t); if(b) return b; return null; }
  return {TARGET,AN,cname,scoreOf,score,front,active,newGame,apply,whoActs,tick,botAction,timeoutAction,bustInfo,counts,hitEV,mkDeck};
})();
if(typeof module!=='undefined') module.exports=L7;
