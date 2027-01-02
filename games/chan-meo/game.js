/* ===================== CHĂN ẤM MÈO NGOAN — luật và máy chơi =====================
   2–4 người. Chăn lục giác 7×7: viền may sẵn 24 mảnh, bên trong 25 ô gồm 3 ô mục tiêu và 22 ô để khâu.
   108 mảnh vải: 6 màu × 6 hoa văn × 3. Mã mảnh k = màu*6 + hoa văn. Trạng thái S là JSON thuần.
   Túi vải chỉ lưu SỐ LƯỢNG từng loại nên không ai xem trước được mảnh sắp ra. */
const CM=(()=>{
  const W=7, MAU=['Ngọc','Hồng','Vàng','Lá','Tím','Chàm'], VAN=['Chấm bi','Kẻ sọc','Hoa cúc','Ca rô','Lá cây','Sóng'];
  const GOAL=[16,25,31];                                  /* ba ô mục tiêu: (2,2) (3,4) (4,3) */
  const col=k=>Math.floor(k/6), pat=k=>k%6;
  const xy=i=>[i%W,Math.floor(i/W)], rim=i=>{ const [x,y]=xy(i); return !x||!y||x===W-1||y===W-1; };
  /* hàng lẻ lệch sang phải nửa ô */
  const DIR=[[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]]];
  const go=(i,d)=>{ const [x,y]=xy(i), [a,b]=DIR[y&1][d], X=x+a, Y=y+b; return X<0||Y<0||X>=W||Y>=W?-1:Y*W+X; };
  const NB=Array.from({length:49},(_,i)=>[0,1,2,3,4,5].map(d=>go(i,d)).filter(j=>j>=0));
  const SEW=Array.from({length:49},(_,i)=>i).filter(i=>!rim(i)&&!GOAL.includes(i));
  /* mục tiêu: nhóm của 6 mảnh xung quanh; a = đạt bằng màu HOẶC hoa văn, b = đạt cả hai */
  const MT=[{n:'Sáu mảnh khác nhau',s:'1-1-1-1-1-1',q:[1,1,1,1,1,1],a:10,b:15},{n:'Bốn giống, hai giống',s:'4-2',q:[4,2],a:8,b:14},{n:'Hai bộ ba',s:'3-3',q:[3,3],a:8,b:13},
    {n:'Ba, hai, một',s:'3-2-1',q:[3,2,1],a:7,b:11},{n:'Ba đôi',s:'2-2-2',q:[2,2,2],a:7,b:11},{n:'Hai đôi, hai lẻ',s:'2-2-1-1',q:[2,2,1,1],a:5,b:8}];
  /* mèo: z = cụm ít nhất z mảnh; h = cụm phải chứa đúng hình này (xoay được). Mỗi ván bốc một con ở mỗi bậc */
  const MEO=[{n:'Mướp',d:0,z:3,p:3,t:'Cụm từ 3 mảnh'},{n:'Cam',d:0,h:'tam',k:3,p:3,t:'Hình tam giác 3 mảnh'},{n:'Xám',d:0,z:4,p:5,t:'Cụm từ 4 mảnh'},{n:'Đốm',d:0,h:'hang',k:3,p:5,t:'3 mảnh thẳng hàng'},
    {n:'Mun',d:1,z:5,p:7,t:'Cụm từ 5 mảnh'},{n:'Tam Thể',d:1,h:'thoi',k:4,p:7,t:'Hình thoi 4 mảnh'},
    {n:'Bông',d:2,z:6,p:9,t:'Cụm từ 6 mảnh'},{n:'Nhung',d:2,h:'hang',k:4,p:9,t:'4 mảnh thẳng hàng'},{n:'Xù',d:2,z:7,p:11,t:'Cụm từ 7 mảnh'},{n:'Xiêm',d:2,h:'nha',k:6,p:11,t:'Tam giác lớn 6 mảnh'}];
  /* viền may sẵn của 4 tấm chăn: web tự xếp, mỗi màu và mỗi hoa văn đúng 4 mảnh, không hai mảnh kề nhau giống màu hay hoa văn */
  const VIEN=/*VIEN*/[[25,14,18,15,8,13,27,30,34,2,0,31,22,21,26,17,19,28,6,5,10,35,3,11],[11,14,35,15,8,3,20,31,0,10,16,18,5,32,19,12,4,27,34,25,21,24,7,29],[18,7,26,22,3,28,30,2,23,15,13,25,21,32,12,17,11,10,33,8,24,4,35,1],[28,20,27,14,0,10,2,13,15,3,7,25,5,11,21,12,32,29,34,23,30,22,31,6]]/*END*/;
  const RIM=Array.from({length:49},(_,i)=>i).filter(rim);

  const nm=(S,i)=>S.seats[i].name;
  const log=(S,m)=>{ S.log.unshift(m); if(S.log.length>60) S.log.length=60; };
  const ev=(S,o)=>{ o.n=++S.seq; S.ev=o; };
  const mix=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  function draw(S){ const T=S.bag.reduce((a,b)=>a+b,0); if(!T) return -1; let k=Math.floor(Math.random()*T); for(let i=0;i<36;i++){ if(k<S.bag[i]){ S.bag[i]--; return i; } k-=S.bag[i]; } return -1; }

  function newGame(seats,t){ const v=mix([0,1,2,3,4,5]);
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      cats:[0,1,2].map(d=>{ const L=MEO.map((m,i)=>i).filter(i=>MEO[i].d===d); return {m:L[Math.floor(Math.random()*L.length)],v:[v[d*2],v[d*2+1]].sort()}; }),
      bag:Array(36).fill(3),mk:[],P:[],turn:0,step:'goal',seq:0,ev:null,res:null,phase:'play',winner:-1,winners:[],log:[],turnAt:t};
    const bo=mix([0,1,2,3]); S.P=seats.map((_,i)=>{ const q=Array(49).fill(-1); RIM.forEach((c,j)=>{ q[c]=VIEN[bo[i]][j]; }); return {q,hand:[draw(S),draw(S)],deal:mix([0,1,2,3,4,5]).slice(0,4).sort(),goal:null,cats:[],btn:[],rb:-1,left:22}; });
    for(let i=0;i<3;i++) S.mk.push(draw(S)); log(S,'Mỗi người chọn 3 mục tiêu.'); ev(S,{t:'start'}); return S; }

  /* vùng liền nhau cùng màu (f=col) hoặc cùng hoa văn (f=pat) chứa ô i */
  function area(q,i,f){ const k=f(q[i]), seen={[i]:1}, L=[i]; for(let n=0;n<L.length;n++) for(const j of NB[L[n]]) if(!seen[j]&&q[j]>=0&&f(q[j])===k){ seen[j]=1; L.push(j); } return L; }
  function line(A,k){ const s=new Set(A); for(const i of A) for(let d=0;d<3;d++){ const L=[i]; let j=i; while(L.length<k&&(j=go(j,d))>=0&&s.has(j)) L.push(j); if(L.length===k) return L; } return null; }
  /* vùng A có gọi được mèo m không; trả về các ô tạo hình */
  function calls(m,A){ if(m.z) return A.length>=m.z?A:null; if(m.h==='hang') return line(A,m.k); const s=new Set(A), g=(i,d)=>{ const j=go(i,d); return j>=0&&s.has(j)?j:-1; };
    for(const i of A) for(let d=0;d<6;d++){ const a=g(i,d), b=g(i,(d+1)%6); if(a<0||b<0) continue; if(m.h==='tam') return [i,a,b]; const c=g(a,(d+1)%6); if(c<0) continue; if(m.h==='thoi') return [i,a,b,c]; const e=g(a,d), h=g(b,(d+1)%6); if(e>=0&&h>=0) return [i,a,b,c,e,h]; } return null; }
  const catOf=(S,v)=>S.cats.findIndex(c=>c.v.includes(v));
  /* những gì nhận được khi đặt mảnh k vào ô i (chỉ đọc). Mỗi vùng chỉ được một mèo, một cúc */
  function gain(S,p,i,k){ const q=p.q.slice(); q[i]=k; const o={cat:-1,btn:false,rb:false,pts:0}; const A=area(q,i,pat), c=catOf(S,pat(k));
    if(c>=0&&!p.cats.some(x=>A.includes(x.at))){ const L=calls(MEO[S.cats[c].m],A); if(L){ o.cat=c; o.cells=L; o.pts+=MEO[S.cats[c].m].p; } }
    const B=area(q,i,col); if(B.length>=3&&!p.btn.some(x=>x.c===col(k)&&B.includes(x.at))){ o.btn=true; o.bcells=B; o.pts+=3; const own=new Set(p.btn.map(x=>x.c)); own.add(col(k)); if(own.size===6&&p.rb<0){ o.rb=true; o.pts+=3; } } return o; }
  const group=(q,g,f)=>{ const c={}; NB[g].forEach(j=>{ if(q[j]>=0) c[f(q[j])]=(c[f(q[j])]||0)+1; }); return Object.values(c).sort((a,b)=>b-a); };
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  function goalPts(p,s){ if(!p.goal) return {c:false,v:false,pts:0}; const m=MT[p.goal[s]], c=same(group(p.q,GOAL[s],col),m.q), v=same(group(p.q,GOAL[s],pat),m.q); return {c,v,pts:c&&v?m.b:c||v?m.a:0}; }
  const catPts=(S,p)=>p.cats.reduce((a,x)=>a+MEO[S.cats[x.c].m].p,0), btnPts=p=>p.btn.length*3+(p.rb>=0?3:0), goals=p=>[0,1,2].reduce((a,s)=>a+goalPts(p,s).pts,0);
  const total=(S,p)=>catPts(S,p)+btnPts(p)+goals(p);

  /* nước đi: {t:'goal',g:[3 mục tiêu theo thứ tự ô]} · {t:'put',h:0/1,i:ô} · {t:'take',m:0–2} */
  function apply(S,s,a,t){ if(!S||S.phase!=='play'||!a||!S.P[s]) return false; const p=S.P[s];
    if(S.step==='goal'){ if(a.t!=='goal'||p.goal||!Array.isArray(a.g)||a.g.length!==3||new Set(a.g).size!==3||!a.g.every(x=>p.deal.includes(x))) return false; p.goal=a.g.slice(); ev(S,{t:'goal',seat:s});
      if(S.P.every(x=>x.goal)){ S.step='put'; S.turnAt=t; log(S,nm(S,S.turn)+' đi trước.'); } return true; }
    if(s!==S.turn) return false;
    if(S.step==='put'){ if(a.t!=='put'||!(a.h===0||a.h===1)||!SEW.includes(a.i)||p.q[a.i]>=0||p.hand[a.h]==null) return false; const k=p.hand[a.h], g=gain(S,p,a.i,k); p.q[a.i]=k; p.hand.splice(a.h,1); p.left--;
      if(g.cat>=0) p.cats.push({c:g.cat,at:a.i}); if(g.btn) p.btn.push({c:col(k),at:a.i}); if(g.rb) p.rb=a.i;
      log(S,nm(S,s)+' khâu mảnh '+MAU[col(k)]+' '+VAN[pat(k)].toLowerCase()+(g.cat>=0?', gọi được mèo '+MEO[S.cats[g.cat].m].n:'')+(g.btn?', được cúc '+MAU[col(k)]:'')+(g.rb?', được cúc cầu vồng':'')+'.');
      ev(S,{t:'put',seat:s,i:a.i,k,cat:g.cat,btn:g.btn,rb:g.rb,pts:g.pts}); S.turnAt=t; if(S.P.every(x=>!x.left)) finish(S,t); else S.step='take'; return true; }
    if(a.t!=='take'||!(a.m>=0&&a.m<3&&Number.isInteger(a.m))||S.mk[a.m]==null||S.mk[a.m]<0) return false;
    const k=S.mk[a.m]; p.hand.push(k); S.mk[a.m]=draw(S); log(S,nm(S,s)+' lấy mảnh '+MAU[col(k)]+' '+VAN[pat(k)].toLowerCase()+'.'); ev(S,{t:'take',seat:s,m:a.m,k}); S.turn=(s+1)%S.P.length; S.step='put'; S.turnAt=t; return true; }

  function finish(S,t){ S.res=S.P.map(p=>({goal:goals(p),cat:catPts(S,p),btn:btnPts(p),pts:total(S,p),nc:p.cats.length,nb:p.btn.length+(p.rb>=0?1:0)}));
    /* bằng điểm: nhiều mèo hơn, rồi nhiều cúc hơn; vẫn bằng thì cùng thắng */
    const key=r=>r.pts*1e4+r.nc*100+r.nb, mx=Math.max(...S.res.map(key)); S.winners=S.res.map((r,i)=>key(r)===mx?i:-1).filter(i=>i>=0); S.winner=S.winners[0]; S.phase='over'; S.step='over'; S.turnAt=t;
    log(S,S.winners.map(i=>nm(S,i)).join(', ')+' thắng với '+S.res[S.winner].pts+' điểm!'); ev(S,{t:'win',seat:S.winner}); }
  const whoActs=S=>!S||S.phase!=='play'?[]:S.step==='goal'?S.P.map((p,i)=>p.goal?-1:i).filter(i=>i>=0):[S.turn];

  /* ---------- máy chơi ---------- */
  /* nhóm đang có còn ghép thành nhóm đích q được không */
  function hope(have,q){ const r=q.slice(); for(const x of have){ const j=r.reduce((b,v,i)=>v>=x&&(b<0||v<r[b])?i:b,-1); if(j<0) return false; r.splice(j,1); } return true; }
  function worth(S,p,i,k,lvl){ const g=gain(S,p,i,k); let v=g.pts*1.5; const q=p.q.slice(); q[i]=k;
    if(lvl!=='easy') for(let s=0;s<3;s++) if(NB[GOAL[s]].includes(i)){ const m=MT[p.goal[s]], n=NB[GOAL[s]].filter(j=>q[j]>=0).length, one=f=>{ const a=hope(group(p.q,GOAL[s],f),m.q), b=hope(group(q,GOAL[s],f),m.q); return !a?0:b?(n===6?m.a*1.2:1+n*.45):-(2+n*.9); }, c=one(col), w=one(pat); v+=Math.max(c,w)+.35*Math.min(c,w); }
    const A=area(q,i,pat), c=catOf(S,pat(k)); if(g.cat<0&&!p.cats.some(x=>A.includes(x.at))&&A.length>1){ const m=MEO[S.cats[c].m], open=A.some(a=>NB[a].some(j=>q[j]<0&&!GOAL.includes(j))); if(open) v+=m.p*.5*Math.min(1,A.length/(m.z||m.k))*(m.h==='hang'&&!line(A,Math.min(A.length,m.k))?.3:1); }
    const B=area(q,i,col); if(!g.btn&&B.length===2&&!p.btn.some(x=>B.includes(x.at))) v+=1.1;
    return v; }
  const spots=p=>SEW.filter(i=>p.q[i]<0);
  const top=(S,p,k,lvl)=>Math.max(0,...spots(p).map(i=>worth(S,p,i,k,lvl)));
  function botAction(S,s){ if(!S||S.phase!=='play'||!whoActs(S).includes(s)) return null; const p=S.P[s], lvl=S.seats[s].lvl||'med', rnd=()=>Math.random()*(lvl==='hard'?.1:lvl==='easy'?3:.9);
    if(S.step==='goal'){ const pr=[2,1,1.5,3,2.5,3]; return {t:'goal',g:mix(p.deal.slice()).sort((a,b)=>lvl==='easy'?0:pr[b]-pr[a]).slice(0,3)}; }
    if(S.step==='put'){ let B=null; p.hand.forEach((k,h)=>spots(p).forEach(i=>{ const v=worth(S,p,i,k,lvl)+rnd()-(lvl==='hard'&&p.hand.length>1?.25*top(S,p,k,lvl):0); if(!B||v>B.v) B={v,a:{t:'put',h,i}}; })); return B&&B.a; }
    let B=null; S.mk.forEach((k,m)=>{ if(k<0) return; const v=(p.left?top(S,p,k,lvl):0)+rnd(); if(!B||v>B.v) B={v,a:{t:'take',m}}; }); return B&&B.a; }
  return {W,MAU,VAN,GOAL,MT,MEO,SEW,RIM,NB,VIEN,col,pat,rim,xy,go,area,calls,line,catOf,gain,goalPts,group,catPts,btnPts,goals,total,newGame,apply,whoActs,tick:()=>false,botAction,timeoutAction:botAction};
})();
if(typeof module!=='undefined') module.exports=CM;
