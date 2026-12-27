/* ===================== NGHỆ NHÂN GẠCH BÔNG — luật và máy chơi =====================
   Game chọn gạch và lát nền, 2–4 người, 100 viên gạch: 5 loại × 20 viên.
   Loại gạch: 0 Sen · 1 Nắng · 2 Tre · 3 Sóng · 4 Sao. Số 5 là Ấn Thợ Cả (người đi đầu vòng sau).
   Trạng thái S là JSON thuần. Túi gạch chỉ lưu SỐ LƯỢNG từng loại nên không ai xem trước được viên sắp ra. */
const GB=(()=>{
  const C=[{n:'Sen'},{n:'Nắng'},{n:'Tre'},{n:'Sóng'},{n:'Sao'}];
  const FLOOR=[-1,-1,-2,-2,-2,-3,-3], SEAL=5, TRAYS=n=>({2:5,3:7,4:9})[n]||9;
  const B_ROW=2, B_COL=7, B_SET=10;
  /* ô của loại gạch c ở hàng r trên nền nhà; loại gạch in sẵn ở ô (r, cột k) */
  const colOf=(r,c)=>(c+r)%5, kindAt=(r,k)=>(k-r+5)%5;
  const nm=(S,i)=>S.seats[i].name;
  const log=(S,m)=>{ S.log.unshift(m); if(S.log.length>60) S.log.length=60; };
  const ev=(S,o)=>{ o.n=++S.seq; S.ev=o; };
  const sum=a=>a.reduce((x,y)=>x+y,0);

  function newGame(seats,t){ const N=seats.length;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      bag:[20,20,20,20,20],lid:[0,0,0,0,0],tray:[],mid:[0,0,0,0,0],seal:true,
      P:seats.map(()=>({pts:0,line:[0,1,2,3,4].map(()=>({c:-1,n:0})),wall:Array(25).fill(0),fl:[]})),
      turn:0,start:0,next:0,round:0,step:'pick',row:-1,at:0,res:null,seq:0,ev:null,phase:'play',winner:-1,winners:[],log:[],turnAt:t};
    startRound(S,t); return S; }

  function draw(S){ if(!sum(S.bag)){ if(!sum(S.lid)) return -1; S.bag=S.lid; S.lid=[0,0,0,0,0]; }
    let k=Math.floor(Math.random()*sum(S.bag)); for(let c=0;c<5;c++){ if(k<S.bag[c]){ S.bag[c]--; return c; } k-=S.bag[c]; } return -1; }
  function startRound(S,t){ S.round++; S.tray=[]; S.mid=[0,0,0,0,0]; S.seal=true;
    for(let i=0;i<TRAYS(S.N);i++){ const a=[]; for(let j=0;j<4;j++){ const c=draw(S); if(c>=0) a.push(c); } S.tray.push(a.sort()); }
    S.start=S.next; S.turn=S.start; S.step='pick'; S.row=-1; S.turnAt=t; S.P.forEach(p=>{ p.last=null; });
    /* cả 100 viên đều đang nằm trên các bàn thì không còn gì để chọn: tính điểm luôn, không để ván đứng */
    if(empty(S)) return finish(S,t);
    log(S,'Vòng '+S.round+': '+nm(S,S.start)+' đi trước.'); ev(S,{t:'round',seat:S.start}); }

  /* loại gạch c có đặt được vào hàng r của người chơi p không */
  const fits=(p,c,r)=>{ const l=p.line[r]; return l.n<r+1&&(l.n===0||l.c===c)&&!p.wall[r*5+colOf(r,c)]; };
  const count=(S,s,c)=>s===-1?S.mid[c]:(S.tray[s]||[]).filter(x=>x===c).length;
  const empty=S=>S.tray.every(a=>!a.length)&&!sum(S.mid);

  /* điểm của một viên vừa lát: đếm dải liền theo hàng ngang và theo cột dọc */
  function runs(wall,r,k){ const run=(dr,dk)=>{ let n=0; for(let a=r+dr,b=k+dk;a>=0&&a<5&&b>=0&&b<5&&wall[a*5+b];a+=dr,b+=dk) n++; return n; };
    const h=1+run(0,-1)+run(0,1), v=1+run(-1,0)+run(1,0); return {h,v}; }
  const gain=(wall,r,k)=>{ const {h,v}=runs(wall,r,k); return h>1&&v>1?h+v:Math.max(h,v); };
  const rowDone=(w,r)=>[0,1,2,3,4].every(k=>w[r*5+k]), colDone=(w,k)=>[0,1,2,3,4].every(r=>w[r*5+k]), setDone=(w,c)=>[0,1,2,3,4].every(r=>w[r*5+colOf(r,c)]);
  const tally=(w,f)=>[0,1,2,3,4].filter(i=>f(w,i)).length;
  const bonus=w=>({row:tally(w,rowDone),col:tally(w,colDone),set:tally(w,setDone)});
  const floorPts=p=>sum(FLOOR.slice(0,p.fl.length));

  const penOf=n=>sum(FLOOR.slice(0,n));
  /* xem trước một nước đi, CHỈ ĐỌC trạng thái: đặt được mấy, vỡ mấy, có nhận Ấn không, đang phạt / phạt thêm / tổng phạt dự kiến */
  function preview(S,seat,{s,c,r}){ const p=S.P[seat], n=count(S,s,c), f0=p.fl.length, l=r>=0?p.line[r]:null; let why='';
    if(l){ if(l.n===r+1) why='Đã đầy'; else if(l.n&&l.c!==c) why='Đang xếp '+C[l.c].n; else if(p.wall[r*5+colOf(r,c)]) why='Đã lát '+C[c].n; }
    const ok=n>0&&!why, seal=s===-1&&!!S.seal, put=ok&&l?Math.min(n,r+1-l.n):0, broken=n-put, f1=Math.min(7,f0+(seal?1:0)+broken), left=l?r+1-l.n-put:0;
    return {ok,why,n,put,broken,left,seal,pen0:penOf(f0),pen1:penOf(f1),add:penOf(f1)-penOf(f0),sealPen:seal&&f0<7?FLOOR[f0]:0,kind:!ok?'bad':broken||!l?'vo':left?'thieu':'du'}; }

  /* nước đi: {t:'take', s:khay 0.. hoặc -1 (giữa bàn), c:loại gạch, r:hàng 0–4 hoặc -1 (gạch vỡ)} */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||S.step!=='pick'||seat!==S.turn||!a||a.t!=='take') return false;
    const {s,c,r}=a; if(![s,c,r].every(Number.isInteger)||c<0||c>4||s<-1||s>=S.tray.length||r<-1||r>4) return false;
    const n=count(S,s,c), p=S.P[seat]; if(!n||(r>=0&&!fits(p,c,r))) return false;
    let seal=false;
    if(s===-1){ S.mid[c]=0; if(S.seal){ S.seal=false; seal=true; S.next=seat; if(p.fl.length<7) p.fl.push(SEAL); } }
    else { S.tray[s].forEach(x=>{ if(x!==c) S.mid[x]++; }); S.tray[s]=[]; }
    let put=0; if(r>=0){ const l=p.line[r]; put=Math.min(n,r+1-l.n); l.c=c; l.n+=put; }
    const broken=n-put; for(let i=0;i<broken;i++){ if(p.fl.length<7) p.fl.push(c); else S.lid[c]++; }
    p.last={c,k:n,r,b:broken};      /* nước vừa đi, để người khác nhìn thấy ngay trên bàn của người này */
    log(S,nm(S,seat)+' lấy '+n+' gạch '+C[c].n+(r>=0?' vào hàng '+(r+1):'')+(broken?', vỡ '+broken:'')+(seal?', nhận Ấn Thợ Cả':'')+'.');
    ev(S,{t:'take',seat,s,c,r,k:n,put,broken,seal});
    if(empty(S)){ S.step='tile'; S.row=-1; S.at=t+1300; } else S.turn=(S.turn+1)%S.N;
    S.turnAt=t; return true; }

  /* lát nền: mỗi nhịp một hàng, mọi người cùng lát, từ hàng trên xuống; xong thì trừ gạch vỡ */
  const rowReady=(S,r)=>S.P.some(p=>p.line[r].n===r+1);
  function tick(S,t){
    if(!S||S.phase!=='play'||S.step!=='tile'||t<S.at) return false;
    let r=S.row+1; while(r<5&&!rowReady(S,r)) r++;
    if(r<5){ const g=S.P.map(p=>{ const l=p.line[r]; if(l.n!==r+1) return null; const c=l.c, k=colOf(r,c); p.wall[r*5+k]=1; S.lid[c]+=r; p.line[r]={c:-1,n:0}; const v=gain(p.wall,r,k), q=runs(p.wall,r,k); p.pts+=v; return {c,k,v,h:q.h,d:q.v,fr:rowDone(p.wall,r),fc:colDone(p.wall,k),fs:setDone(p.wall,c)}; });
      S.row=r; S.at=t+(g.some(x=>x&&(x.fr||x.fc||x.fs))?2600:1600); ev(S,{t:'tile',r,g}); log(S,'Lát hàng '+(r+1)+': '+g.map((x,i)=>x?nm(S,i)+' +'+x.v:'').filter(Boolean).join(', ')+'.'); return true; }
    if(S.row<5){ const lost=S.P.map(p=>{ const b=p.pts; p.pts=Math.max(0,p.pts+floorPts(p)); p.fl.forEach(c=>{ if(c!==SEAL) S.lid[c]++; }); p.fl=[]; return b-p.pts; });
      S.row=5; S.at=t+(lost.some(Boolean)?1300:500); ev(S,{t:'floor',lost}); if(lost.some(Boolean)) log(S,'Gạch vỡ: '+lost.map((x,i)=>x?nm(S,i)+' −'+x:'').filter(Boolean).join(', ')+'.'); return true; }
    if(S.P.some(p=>tally(p.wall,rowDone))) finish(S,t); else startRound(S,t);
    return true; }

  function finish(S,t){ S.res=S.P.map(p=>{ const b=bonus(p.wall), base=p.pts; p.pts+=b.row*B_ROW+b.col*B_COL+b.set*B_SET; return Object.assign(b,{base,pts:p.pts}); });
    /* bằng điểm: ai xong nhiều hàng ngang hơn thắng, vẫn bằng thì cùng thắng */
    const key=x=>x.pts*10+x.row, mx=Math.max(...S.res.map(key)); S.winners=S.res.map((x,i)=>key(x)===mx?i:-1).filter(i=>i>=0); S.winner=S.winners[0];
    S.phase='over'; S.step='over'; S.turnAt=t; log(S,S.winners.map(i=>nm(S,i)).join(', ')+' thắng với '+S.res[S.winner].pts+' điểm!'); ev(S,{t:'win',seat:S.winner}); }

  const whoActs=S=>!S||S.phase!=='play'||S.step!=='pick'?[]:[S.turn];

  /* ---------- máy chơi ---------- */
  function moves(S,seat){ const p=S.P[seat], L=[]; for(let s=-1;s<S.tray.length;s++) for(let c=0;c<5;c++) if(count(S,s,c)) for(let r=-1;r<5;r++) if(r<0||fits(p,c,r)) L.push({t:'take',s,c,r}); return L; }
  const pen=(a,b)=>sum(FLOOR.slice(a,b));
  function worth(S,seat,a,lvl){ const p=S.P[seat], n=count(S,a.s,a.c), f0=p.fl.length, sl=a.s===-1&&S.seal?1:0;
    const l=a.r>=0?p.line[a.r]:null, room=l?a.r+1-l.n:0, put=Math.min(n,room), br=n-put; let v=pen(f0,f0+sl+br)+(sl?.9:0);
    if(a.r<0) return v-1.5; const k=colOf(a.r,a.c);
    /* giả sử các hàng phía trên đã đầy cũng được lát trước */
    const w=p.wall.slice(); for(let r=0;r<a.r;r++){ const q=p.line[r]; if(q.n===r+1) w[r*5+colOf(r,q.c)]=1; }
    w[a.r*5+k]=1; let g=gain(w,a.r,k);
    if(lvl!=='easy'){ let cn=0,sn=0,rn=0; for(let i=0;i<5;i++){ cn+=w[i*5+k]; sn+=w[i*5+colOf(i,a.c)]; rn+=w[a.r*5+i]; } g+=cn===5?B_COL:cn*cn*.16; g+=sn===5?B_SET:sn*sn*.2; g+=rn===5?B_ROW:rn*.12;
      if(rn===5&&lvl==='hard'){ const top=Math.max(...S.P.map((q,i)=>i===seat?-99:q.pts)); g+=p.pts+g>=top?3:-7; } }
    if(put===room) v+=g+(lvl==='hard'?.25*(a.r+1):.1*a.r);
    else { const need=room-put, left=S.tray.reduce((x,q)=>x+q.filter(y=>y===a.c).length,0)+S.mid[a.c]-n; const ch=Math.max(0,Math.min(1,(left-need*S.N*.45)/(need*2+1))); v+=g*(.18+.6*ch)*(put+(l.n||0))/(a.r+1)-(ch<.2?.8:.25)*(l.n?.4:1); }
    return v; }
  function after(S,seat,a){ const Q={N:S.N,seal:S.seal,mid:S.mid.slice(),tray:S.tray.map(x=>x.slice()),P:S.P};
    if(a.s===-1){ Q.mid[a.c]=0; Q.seal=false; } else { Q.tray[a.s].forEach(x=>{ if(x!==a.c) Q.mid[x]++; }); Q.tray[a.s]=[]; } return Q; }
  function botAction(S,seat){ if(!S||S.phase!=='play'||S.step!=='pick'||S.turn!==seat) return null;
    const lvl=S.seats[seat].lvl||'med', L=moves(S,seat); if(!L.length) return null;
    const noise=lvl==='hard'?.05:lvl==='easy'?3:.7; const R=L.map(a=>({a,v:worth(S,seat,a,lvl)+Math.random()*noise})).sort((x,y)=>y.v-x.v);
    /* mức khó: nhìn thêm một nước của người kế tiếp, tránh để lại nước quá ngon */
    if(lvl==='hard'){ const nx=(seat+1)%S.N; R.slice(0,10).forEach(x=>{ const Q=after(S,seat,x.a), M=moves(Q,nx); x.v-=M.length?.45*Math.max(...M.map(m=>worth(Q,nx,m,'med'))):0; }); return R.slice(0,10).sort((x,y)=>y.v-x.v)[0].a; }
    return R[0].a; }
  const timeoutAction=(S,seat)=>botAction(S,seat);
  return {C,FLOOR,SEAL,TRAYS,colOf,kindAt,newGame,apply,whoActs,tick,botAction,timeoutAction,fits,count,preview,gain,runs,bonus,floorPts,rowDone,colDone,setDone,finish};
})();
if(typeof module!=='undefined') module.exports=GB;
