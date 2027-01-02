/* ===================== TIỆM VÁ CHĂN — luật và máy chơi =====================
   2 người, mỗi người một tấm chăn 9×9. Mua mảnh vải bằng cúc áo và thời gian, khâu cho kín chăn.
   Bộ 33 mảnh vải dưới đây do web tự thiết kế (hình, giá, thời gian). Trạng thái S là JSON thuần. */
const VC=(()=>{
  const N=9, END=53, LEATHER=33;
  const INCOME=[6,12,18,24,30,36,42,48,53], DA=[21,27,33,39,45];      /* mốc nhận cúc và mốc nhận mảnh da 1×1 */
  /* [hình, giá cúc, thời gian, số cúc trên vải] — mảnh số 0 (1×2) là mảnh nhỏ nhất, dùng để đặt ống chỉ lúc đầu */
  const RAW=[['##',2,1,0],['###',2,2,0],['##/#.',1,2,0],['####',3,3,1],['###/#..',4,2,1],['###/.#.',3,2,0],['##/##',6,4,2],['##./.##',3,3,1],
    ['###/##.',2,2,0],['#.#/###',1,2,0],['###/.#./.#.',5,4,2],['###/#../#..',4,3,1],['##./.##/..#',7,4,3],['.#./###/.#.',5,3,2],['####/#...',9,3,2],['####/.#..',3,4,1],['##../.###',2,3,1],['#####',7,1,1],['##./.#./.##',2,4,1],
    ['###/###',8,4,2],['####/#..#',1,5,1],['####/.##.',7,4,2],['.#../####/.#..',0,3,0],['#.../####/...#',1,4,0],['####/##..',10,4,3],['##../.##./..##',10,5,3],['..#/###/##.',3,6,2],['.##/##./.#.',4,2,0],
    ['###/.#./###',2,3,0],['####/###.',6,5,2],['.#./###/###',8,6,3],['.#./.#./###/#.#',3,5,1],['.##./####/.##.',5,3,1]];
  const P=RAW.map(([s,c,t,i],id)=>{ const cells=[]; s.split('/').forEach((r,y)=>[...r].forEach((ch,x)=>{ if(ch==='#') cells.push([x,y]); })); return {id,cells,n:cells.length,c,t,i}; });
  P.push({id:LEATHER,cells:[[0,0]],n:1,c:0,t:0,i:0});

  const norm=a=>{ const mx=Math.min(...a.map(p=>p[0])), my=Math.min(...a.map(p=>p[1])); return a.map(([x,y])=>[x-mx,y-my]).sort((p,q)=>p[1]-q[1]||p[0]-q[0]); };
  const memo={};
  /* hình của mảnh id sau khi lật f (0/1) rồi xoay r lần 90° theo chiều kim đồng hồ */
  function shape(id,r,f){ const k=id+','+r+','+f; if(memo[k]) return memo[k]; let a=P[id].cells.map(p=>p.slice()); if(f) a=a.map(([x,y])=>[-x,y]); for(let i=0;i<r;i++) a=a.map(([x,y])=>[-y,x]); return memo[k]=norm(a); }
  const orients=id=>{ const k='o'+id; if(memo[k]) return memo[k]; const seen={}, L=[]; for(let f=0;f<2;f++) for(let r=0;r<4;r++){ const s=JSON.stringify(shape(id,r,f)); if(!seen[s]){ seen[s]=1; L.push({r,f}); } } return memo[k]=L; };
  const fits=(g,id,r,f,x,y)=>shape(id,r,f).every(([a,b])=>{ const X=x+a,Y=y+b; return X>=0&&X<N&&Y>=0&&Y<N&&!g[Y*N+X]; });
  const canPlace=(g,id)=>orients(id).some(o=>{ for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(fits(g,id,o.r,o.f,x,y)) return true; return false; });
  function full7(g){ for(let y=0;y<3;y++) for(let x=0;x<3;x++){ let ok=true; for(let b=0;b<7&&ok;b++) for(let a=0;a<7;a++) if(!g[(y+b)*N+x+a]){ ok=false; break; } if(ok) return {x,y}; } return null; }
  const empty=p=>p.g.reduce((s,v)=>s+(v?0:1),0);
  const score=p=>p.b+(p.bonus?7:0)-2*empty(p);
  const nm=(S,i)=>S.seats[i].name;
  const log=(S,m)=>{ S.log.unshift(m); if(S.log.length>60) S.log.length=60; };
  const ev=(S,o)=>{ o.n=++S.seq; S.ev=o; };

  function newGame(seats,t){ const c=[]; for(let i=1;i<33;i++) c.push(i); for(let i=c.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [c[i],c[j]]=[c[j],c[i]]; } c.push(0);      /* ống chỉ đặt ngay sau mảnh 1×2 nên mảnh đó ở cuối vòng */
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      ring:c,da:DA.slice(),P:seats.map(()=>({b:5,pos:0,g:Array(81).fill(0),ps:[],inc:0,bonus:false,end:0})),
      turn:0,top:0,step:'pick',owe:0,ends:0,bonusBy:-1,res:null,seq:0,ev:null,phase:'play',winner:-1,winners:[],log:[],turnAt:t};
    log(S,nm(S,0)+' đi trước.'); ev(S,{t:'start'}); return S; }

  const steps=(S,s)=>Math.min(END,S.P[1-s].pos+1)-S.P[s].pos;      /* số bước khi chọn “Đi tiếp” */
  function why(S,s,k){ const id=S.ring[k], p=S.P[s]; if(id==null) return 'Hết vải'; if(P[id].c>p.b) return 'Thiếu '+(P[id].c-p.b)+' cúc'; if(!canPlace(p.g,id)) return 'Hết chỗ khâu'; return ''; }

  function put(S,s,id,r,f,x,y){ const p=S.P[s]; p.ps.push({id,r,f,x,y}); shape(id,r,f).forEach(([a,b])=>{ p.g[(y+b)*N+x+a]=p.ps.length; }); p.inc+=P[id].i;
    if(S.bonusBy<0&&full7(p.g)){ S.bonusBy=s; p.bonus=true; log(S,nm(S,s)+' khâu kín ô 7×7 đầu tiên: +7 điểm!'); return true; } return false; }

  /* đi trên thước dây: qua hoặc dừng ở mốc cúc thì nhận cúc, mốc da thì nhận mảnh da nếu chưa ai lấy */
  function walk(S,s,n){ const p=S.P[s], a=p.pos, b=Math.min(END,a+n); p.pos=b; const k=INCOME.filter(x=>x>a&&x<=b).length, got=k*p.inc; p.b+=got; const d=S.da.filter(x=>x>a&&x<=b); S.da=S.da.filter(x=>!d.includes(x)); S.owe=d.length; S.top=s; if(b===END&&!p.end) p.end=++S.ends; return {from:a,to:b,inc:got,marks:k,da:d.length}; }
  /* ai ở sau thì đi; cùng ô thì người tới sau (nằm trên) đi */
  function next(S,t){ S.turnAt=t;
    if(S.owe&&empty(S.P[S.top])){ S.step='da'; S.turn=S.top; return; } S.owe=0; S.step='pick';
    const [a,b]=S.P; if(a.pos===END&&b.pos===END) return finish(S,t); S.turn=a.pos===b.pos?S.top:a.pos<b.pos?0:1; }
  function finish(S,t){ S.res=S.P.map(p=>({b:p.b,bonus:p.bonus?7:0,hole:empty(p),pts:score(p),end:p.end})); const [x,y]=S.res; const w=x.pts===y.pts?(x.end<y.end?0:1):x.pts>y.pts?0:1;
    S.winners=[w]; S.winner=w; S.phase='over'; S.step='over'; S.turnAt=t; log(S,nm(S,w)+' thắng với '+S.res[w].pts+' điểm!'); ev(S,{t:'win',seat:w}); }

  /* nước đi: {t:'go'} đi tiếp · {t:'buy',k:0–2,r,f,x,y} mua và khâu · {t:'da',x,y} khâu mảnh da */
  function apply(S,s,a,t){ if(!S||S.phase!=='play'||s!==S.turn||!a) return false; const p=S.P[s], int=(...v)=>v.every(Number.isInteger);
    if(S.step==='da'){ if(a.t!=='da'||!int(a.x,a.y)||!fits(p.g,LEATHER,0,0,a.x,a.y)) return false; const q=put(S,s,LEATHER,0,0,a.x,a.y); S.owe--; log(S,nm(S,s)+' khâu một mảnh da.'); ev(S,{t:'da',seat:s,x:a.x,y:a.y,bonus:q}); next(S,t); return true; }
    if(S.step!=='pick') return false;
    if(a.t==='go'){ const n=steps(S,s); if(n<1) return false; p.b+=n; const w=walk(S,s,n); log(S,nm(S,s)+' đi '+n+' bước, nhận '+n+' cúc'+(w.inc?' và '+w.inc+' cúc từ chăn':'')+'.'); ev(S,Object.assign({t:'go',seat:s,k:n},w)); next(S,t); return true; }
    if(a.t!=='buy'||!int(a.k,a.r,a.f,a.x,a.y)||a.k<0||a.k>2||a.r<0||a.r>3||a.f<0||a.f>1) return false;
    const id=S.ring[a.k]; if(id==null||P[id].c>p.b||!fits(p.g,id,a.r,a.f,a.x,a.y)) return false;
    S.ring=S.ring.slice(a.k+1).concat(S.ring.slice(0,a.k)); p.b-=P[id].c; const q=put(S,s,id,a.r,a.f,a.x,a.y), w=walk(S,s,P[id].t);
    log(S,nm(S,s)+' mua mảnh '+P[id].n+' ô: '+P[id].c+' cúc, '+P[id].t+' bước'+(w.inc?', nhận '+w.inc+' cúc từ chăn':'')+'.'); ev(S,Object.assign({t:'buy',seat:s,id,k:a.k,bonus:q},w)); next(S,t); return true; }

  const whoActs=S=>!S||S.phase!=='play'?[]:[S.turn];

  /* ---------- máy chơi ---------- */
  /* chỗ khâu tốt: bám mép và vải cũ, không để lỗ nhỏ */
  function rough(g){ let v=0; for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(g[y*N+x]) continue; let w=0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+a,Y=y+b; if(X<0||Y<0||X>=N||Y>=N||g[Y*N+X]) w++; } v+=w+(w===3?2.5:w===4?7:0); } return v; }
  function best(g,id){ const base=rough(g); let B=null; for(const o of orients(id)) for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(fits(g,id,o.r,o.f,x,y)){ const h=g.slice(); shape(id,o.r,o.f).forEach(([a,b])=>{ h[(y+b)*N+x+a]=1; }); const v=base-rough(h)-.02*(x+y); if(!B||v>B.v) B={v,r:o.r,f:o.f,x,y,h}; } return B; }
  function botAction(S,s){ if(!S||S.phase!=='play'||S.turn!==s) return null; const p=S.P[s], lvl=S.seats[s].lvl||'med', rnd=(lvl==='hard'?.3:lvl==='easy'?13:2);
    if(S.step==='da'){ const b=best(p.g,LEATHER); return b?{t:'da',x:b.x,y:b.y}:null; }
    const left=pos=>INCOME.filter(x=>x>pos).length, n=steps(S,s), opp=S.P[1-s]; const tv=.55+.9*p.inc/6;      /* giá trị một bước thời gian */
    const hit=(a,b)=>S.da.filter(x=>x>a&&x<=b).length*2.5; let R=[{a:{t:'go'},v:n*(1-tv)+hit(p.pos,p.pos+n)+(p.b<3?2:0)+Math.random()*rnd}];
    for(let k=0;k<3;k++){ if(why(S,s,k)) continue; const q=P[S.ring[k]], b=best(p.g,q.id), to=Math.min(END,p.pos+q.t); let v=2*q.n+q.i*left(p.pos)-q.c*(p.pos<20?1.25:1)-(to-p.pos)*tv+hit(p.pos,to)+b.v*.42-2; if(S.bonusBy<0&&full7(b.h)) v+=7; if(to<opp.pos) v+=.8; R.push({a:{t:'buy',k,r:b.r,f:b.f,x:b.x,y:b.y},v:v+Math.random()*rnd}); }
    return R.sort((x,y)=>y.v-x.v)[0].a; }
  return {N,END,INCOME,DA,LEATHER,P,shape,orients,fits,canPlace,full7,empty,score,steps,why,newGame,apply,whoActs,tick:()=>false,botAction,timeoutAction:botAction,best};
})();
if(typeof module!=='undefined') module.exports=VC;
