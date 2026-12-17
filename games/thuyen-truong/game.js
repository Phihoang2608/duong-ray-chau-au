/* ===================== HẢI TẶC SĂN VÀNG — luật và máy chơi =====================
   72 thẻ hai mặt (9 nhân vật, mỗi nhân vật 16 mặt), 5 cột trên mỗi bảng phiêu lưu, hoàn thành 4 cột là kết thúc vòng.
   Trạng thái S là JSON thuần để gửi qua mạng. Tên nhân vật, hình và bảng đều là thiết kế riêng của 1 Ván Board Game. */
const TT=(()=>{
  const CH=['map','nav','cook','gun','mon','par','swab','carp','look'];
  const NAME={map:'Thợ Vẽ Bản Đồ',nav:'Hoa Tiêu',cook:'Đầu Bếp',gun:'Pháo Thủ',mon:'Khỉ Tinh Nghịch',par:'Vẹt Biển',swab:'Lính Lau Sàn',carp:'Thợ Mộc',look:'Lính Gác Cột Buồm'};
  const IMM={map:1,nav:1,cook:1,gun:1,mon:1,par:1};        // có hiệu ứng ngay khi đặt
  const END={gun:1,par:1,swab:1,carp:1,look:1};            // có hiệu ứng tính cuối ván
  const TXT={
    map:'Ngay khi đặt: lấy Bản Đồ Kho Báu về chỗ mình (nếu người khác đang giữ thì lấy của họ).',
    nav:'Ngay khi đặt: nhận 2 xu cho mỗi Thợ Vẽ Bản Đồ đang có trên bảng của bạn.',
    cook:'Ngay khi đặt: nhận 1 xu cho mỗi nhân vật nằm trên cùng hàng ngang với Đầu Bếp, tính cả Đầu Bếp.',
    gun:'Ngay khi đặt: nhận 5 xu. Cuối ván: nếu bảng của bạn có từ 3 Pháo Thủ trở lên, bạn thua cả ván.',
    mon:'Ngay khi đặt: nhận 1 xu, rồi lật 1 thẻ nằm kề bên (trên, dưới, trái hoặc phải) và dùng hiệu ứng ngay của nhân vật vừa lộ ra.',
    par:'Ngay khi đặt: rút và chơi thêm 1 thẻ mới. Cuối ván: mất 1 xu.',
    swab:'Cuối ván: đếm số cột có ít nhất 1 Lính Lau Sàn. 1 cột được 1 xu, 2 cột 4 xu, 3 cột 9 xu, 4 cột 16 xu, 5 cột 25 xu.',
    carp:'Cuối ván: nhận 3 xu nếu trên cùng hàng ngang và cùng cột với Thợ Mộc không có Pháo Thủ nào.',
    look:'Cuối ván: nhận 4 xu nếu phía trên Lính Gác trong cùng cột không còn thẻ nào.'
  };
  const SHORT={map:'Bản đồ',nav:'2 xu / Thợ vẽ',cook:'1 xu / hàng',gun:'+5 xu',mon:'+1 xu, lật kề',par:'Rút thẻ mới',swab:'Cột Lau Sàn',carp:'+3 nếu sạch',look:'+4 nếu cao nhất'};
  // ---- 5 bảng phiêu lưu: mỗi cột có hàng bắt đầu r (0 là hàng dưới cùng), số ô n và phần thưởng b ở ô trên cùng ----
  const BOARDS={
    A:{name:'Thuyền Hải Tặc',desc:'Bảng cơ bản: xu và Bản Đồ',cols:[{r:0,n:2},{r:0,n:3,b:{k:'map'}},{r:0,n:5,b:{k:'coin',n:5}},{r:2,n:2},{r:0,n:3,b:{k:'coin',n:3}}]},
    B:{name:'Hang Ổ Thủy Quái',desc:'Ai hoàn thành cột đầu tiên được nhiều xu hơn',cols:[{r:0,n:2,b:{k:'xy',x:1,y:0}},{r:0,n:3,b:{k:'xy',x:2,y:1}},{r:0,n:5,b:{k:'xy',x:6,y:3}},{r:0,n:1,b:{k:'xy',x:0,y:2}},{r:0,n:4,b:{k:'xy',x:4,y:2}}]},
    C:{name:'Chiếc Bè Đêm Sao',desc:'Thưởng cuối ván: cột giống hệt hoặc khác hết',cols:[{r:0,n:3,b:{k:'map'}},{r:0,n:3,b:{k:'endEq',n:6}},{r:0,n:2},{r:0,n:5,b:{k:'endNe',n:4}},{r:0,n:2}]},
    D:{name:'Đảo Hoang Hoàng Hôn',desc:'Thưởng theo số cột đã xong và số nhân vật khác nhau',cols:[{r:1,n:3,b:{k:'coin',n:3}},{r:0,n:4,b:{k:'perCol',n:2}},{r:0,n:5,b:{k:'perDiff',n:1}},{r:2,n:2},{r:2,n:1,b:{k:'pay',n:1}}]},
    E:{name:'Hàm Quái Vật Biển',desc:'Bảng thử thách: thưởng khi cột giống hệt hoặc khác hết',cols:[{r:0,n:4,b:{k:'coin',n:4}},{r:0,n:2,b:{k:'eqMap'}},{r:0,n:3,b:{k:'neFlip'}},{r:0,n:3,b:{k:'eqNew'}},{r:1,n:3,b:{k:'coin',n:3}}]}
  };
  const BTXT={
    coin:b=>'Hoàn thành cột: nhận '+b.n+' xu.',
    map:()=>'Hoàn thành cột: lấy Bản Đồ Kho Báu.',
    xy:b=>'Hoàn thành cột: người đầu tiên nhận '+b.x+' xu, những người sau nhận '+b.y+' xu.',
    perCol:b=>'Hoàn thành cột: nhận '+b.n+' xu cho mỗi cột đã hoàn thành trên bảng của bạn, tính cả cột này.',
    perDiff:b=>'Hoàn thành cột: nhận '+b.n+' xu cho mỗi nhân vật khác nhau trong cột này.',
    pay:b=>'Muốn đặt thẻ vào ô này phải trả '+b.n+' xu. Hết xu thì không đặt được.',
    eqMap:()=>'Hoàn thành cột: nếu các nhân vật trong cột GIỐNG HỆT nhau thì lấy Bản Đồ Kho Báu.',
    neFlip:()=>'Hoàn thành cột: nếu các nhân vật trong cột KHÁC HẾT nhau thì lật 1 thẻ bất kỳ trên bảng và dùng hiệu ứng ngay của nhân vật vừa lộ ra.',
    eqNew:()=>'Hoàn thành cột: nếu các nhân vật trong cột GIỐNG HỆT nhau thì rút và chơi thêm 1 thẻ.',
    endEq:b=>'Cuối ván: nhận '+b.n+' xu nếu cột đã xong và các nhân vật trong cột GIỐNG HỆT nhau.',
    endNe:b=>'Cuối ván: nhận '+b.n+' xu nếu cột đã xong và các nhân vật trong cột KHÁC HẾT nhau.'
  };
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const nm=(S,i)=>S.seats[i].name;
  const bdOf=S=>S.bd||BOARDS[S.board]||BOARDS.A;
  const spec=(S,c)=>bdOf(S).cols[c];
  const face=t=>t.f[t.u];
  const rowOf=(S,c,k)=>spec(S,c).r+k;
  const filled=(S,i,c)=>S.B[i][c].length;
  const bdTitle=S=>{ const b=bdOf(S); return b.rand?'Map ngẫu nhiên':'Bảng '+(b.key||S.board)+' – '+b.name+(b.mod?' (đã đổi chỗ cột)':''); };
  const isDone=(S,i,c)=>filled(S,i,c)>=spec(S,c).n;
  const doneCount=(S,i)=>{ let n=0; for(let c=0;c<5;c++) if(isDone(S,i,c)) n++; return n; };

  /* ---------- bộ thẻ ---------- */
  function makeBag(){ const bag=[]; for(let a=0;a<9;a++) for(let b=a+1;b<9;b++){ for(let r=0;r<2;r++) bag.push({f:Math.random()<.5?[CH[a],CH[b]]:[CH[b],CH[a]]}); } return shuffle(bag); }  // 36 cặp x 2 = 72 thẻ, mỗi nhân vật xuất hiện 16 lần
  function drawTile(S){ if(!S.bag.length) return null; const t=S.bag.pop(); return {f:t.f.slice(),u:Math.random()<.5?0:1}; }

  /* ---------- sự kiện cho giao diện ---------- */
  function ev(S,o){ S.evN=(S.evN||0)+1; o.i=S.evN; (S.ev=S.ev||[]).push(o); if(S.ev.length>24) S.ev.shift(); }
  function log(S,s){ S.log.unshift(s); if(S.log.length>60) S.log.length=60; }
  function gain(S,i,n,why){ if(!n) return; S.coins[i]+=n; ev(S,{t:'coin',s:i,n,why:why||''}); }

  /* ---------- ván mới ---------- */
  /* ---------- map ngẫu nhiên: 5 cột, tổng khoảng 15 ô như các bảng gốc, phần thưởng hợp với độ cao cột ---------- */
  const R=n=>Math.floor(Math.random()*n), pickR=a=>a[R(a.length)];
  function genBoard(){
    let ns; do{ ns=[0,0,0,0,0].map(()=>1+R(5)); }while(ns.reduce((a,b)=>a+b,0)<14||ns.reduce((a,b)=>a+b,0)>16||Math.max(...ns)<4||ns.filter(n=>n===1).length>1);
    let mapUsed=0, payUsed=0, endUsed=0, xyUsed=0;
    const cols=ns.map(n=>{ const r=Math.random()<.6?0:R(Math.min(2,5-n)+1);
      const pool={1:[{k:'pay',n:1},{k:'coin',n:1},null],
        2:[{k:'coin',n:2},{k:'map'},{k:'xy',x:1,y:0},{k:'eqNew'},{k:'eqMap'},null],
        3:[{k:'coin',n:3},{k:'map'},{k:'xy',x:2,y:1},{k:'endEq',n:6},{k:'eqMap'},{k:'neFlip'},{k:'perDiff',n:1},{k:'eqNew'}],
        4:[{k:'coin',n:4},{k:'xy',x:4,y:2},{k:'perCol',n:2},{k:'neFlip'},{k:'endNe',n:4},{k:'perDiff',n:1}],
        5:[{k:'coin',n:5},{k:'xy',x:6,y:3},{k:'perDiff',n:1},{k:'endNe',n:5},{k:'perCol',n:2}]}[n];
      let b=null; for(let g=0;g<20;g++){ b=pickR(pool); if(!b) break;
        const isMap=b.k==='map'||b.k==='eqMap', isEnd=b.k==='endEq'||b.k==='endNe';
        if(isMap&&mapUsed||b.k==='pay'&&payUsed||isEnd&&endUsed>=2||b.k==='xy'&&xyUsed>=3) continue; break; }
      if(b){ if(b.k==='map'||b.k==='eqMap') mapUsed++; if(b.k==='pay') payUsed++; if(b.k==='endEq'||b.k==='endNe') endUsed++; if(b.k==='xy') xyUsed++; }
      return b?{r,n,b:Object.assign({},b)}:{r,n}; });
    if(!mapUsed){ const i=cols.findIndex(c=>c.n>=2&&c.n<=3); if(i>=0) cols[i].b={k:'map'}; }   // luôn có ít nhất 1 cột lấy Bản Đồ
    return {name:'Map ngẫu nhiên',cols,bg:pickR(['A','B','C','D','E']),rand:1}; }
  const copyBd=bd=>JSON.parse(JSON.stringify(bd));
  function presetBd(k){ const b=copyBd(BOARDS[k]||BOARDS.A); b.bg=BOARDS[k]?k:'A'; b.key=b.bg; return b; }
  function okBd(bd){ return bd&&Array.isArray(bd.cols)&&bd.cols.length===5&&bd.cols.every(c=>c&&c.n>=1&&c.n<=5&&c.r>=0&&c.r+c.n<=5&&(!c.b||BTXT[c.b.k])); }

  /* ---------- ván mới ---------- */
  function newGame(seats,t){
    let cfg=null; try{ if(typeof TTSET!=='undefined') cfg=TTSET.get(); }catch(e){}
    let bdObj=cfg&&okBd(cfg.bd)?copyBd(cfg.bd):null;
    if(!bdObj){ let bd='A'; try{ if(typeof Table!=='undefined'&&Table.opt) bd=Table.opt('board')||'A'; }catch(e){}
      if(bd==='R') bd='ABCD'[Math.floor(Math.random()*4)]; bdObj=presetBd(bd); }
    const goal=cfg&&+cfg.goal>0?+cfg.goal:0;
    const bg=BOARDS[bdObj.bg]?bdObj.bg:'A';
    const N=seats.length;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,board:bg,bd:bdObj,goal,
      bag:makeBag(),B:seats.map(()=>[[],[],[],[],[]]),coins:seats.map(()=>0),map:-1,claim:{},
      turn:0,step:'run',cur:null,flipped:false,q:[],pick:null,endBy:-1,endWhy:'',phase:'play',winner:-1,winners:[],final:null,
      log:[],ev:[],evN:0,turnAt:t,turns:0,v:1};
    log(S,bdTitle(S)+'. '+(goal?'Ai có '+goal+' xu trước thì vào vòng cuối. ':'')+nm(S,0)+' cầm cờ hải tặc, đi đầu tiên.');
    startTurn(S,t); return S;
  }
  function startTurn(S,t){
    S.turnAt=t; S.flipped=false; S.q=[]; S.pick=null;
    const tile=drawTile(S);
    if(!tile){ log(S,'Hết thẻ trong túi vải, ván kết thúc.'); finish(S,t); return; }
    S.cur=tile; ev(S,{t:'draw',s:S.turn}); enterHand(S,t);
  }
  function legalCols(S,i){ const out=[]; for(let c=0;c<5;c++){ if(isDone(S,i,c)) continue; const b=spec(S,c).b; if(b&&b.k==='pay'&&S.coins[i]<b.n) continue; out.push(c); } return out; }
  function enterHand(S,t){
    if(!S.cur) { drain(S,t); return; }
    if(!legalCols(S,S.turn).length){ log(S,nm(S,S.turn)+' không còn chỗ đặt, bỏ thẻ này.'); S.cur=null; S.step='run'; drain(S,t); return; }
    S.step='hand'; S.flipped=false;
  }

  /* ---------- xử lý hiệu ứng theo hàng đợi ---------- */
  function neighbors(S,i,c,k){ const out=[], r=rowOf(S,c,k), B=S.B[i];
    if(k>0) out.push({c,k:k-1}); if(k+1<B[c].length) out.push({c,k:k+1});
    [c-1,c+1].forEach(cc=>{ if(cc<0||cc>4) return; const kk=r-spec(S,cc).r; if(kk>=0&&kk<B[cc].length) out.push({c:cc,k:kk}); });
    return out; }
  function allTiles(S,i){ const out=[]; S.B[i].forEach((col,c)=>col.forEach((t,k)=>out.push({c,k}))); return out; }
  function colFaces(S,i,c){ return S.B[i][c].map(face); }
  const allSame=a=>a.length>0&&a.every(x=>x===a[0]);
  const allDiff=a=>new Set(a).size===a.length;
  function drain(S,t){
    const sd=S.turn;
    while(S.q.length){ const e=S.q.shift(); if(runEff(S,sd,e,t)==='wait') return; }
    endTurn(S,t);
  }
  function newTileFor(S,sd,t,why){
    const tile=drawTile(S);
    if(!tile){ log(S,'Túi vải đã hết thẻ.'); return 'go'; }
    S.cur=tile; S.flipped=false; ev(S,{t:'draw',s:sd,again:1}); log(S,nm(S,sd)+' rút thêm 1 thẻ'+(why?' ('+why+')':'')+'.'); enterHand(S,t);
    return 'wait'; }  // luôn dừng: hoặc chờ người chơi đặt thẻ, hoặc enterHand đã tự xử lý xong lượt
  function runEff(S,sd,e,t){
    if(e.t==='eff'){ const {id,c,k}=e;
      if(id==='map'){ takeMap(S,sd); return 'go'; }
      if(id==='nav'){ const n=allTiles(S,sd).filter(p=>face(S.B[sd][p.c][p.k])==='map').length; if(n){ gain(S,sd,2*n,'nav'); log(S,nm(S,sd)+' nhận '+(2*n)+' xu từ Hoa Tiêu.'); } return 'go'; }
      if(id==='cook'){ const r=rowOf(S,c,k); let n=0; for(let cc=0;cc<5;cc++){ const kk=r-spec(S,cc).r; if(kk>=0&&kk<S.B[sd][cc].length) n++; } gain(S,sd,n,'cook'); log(S,nm(S,sd)+' nhận '+n+' xu từ Đầu Bếp.'); return 'go'; }
      if(id==='gun'){ gain(S,sd,5,'gun'); log(S,nm(S,sd)+' nhận 5 xu từ Pháo Thủ.'); return 'go'; }
      if(id==='mon'){ gain(S,sd,1,'mon'); const opts=neighbors(S,sd,c,k);
        if(!opts.length){ log(S,nm(S,sd)+' nhận 1 xu, Khỉ không có thẻ kề bên để lật.'); return 'go'; }
        log(S,nm(S,sd)+' nhận 1 xu và được lật 1 thẻ kề bên Khỉ.'); S.pick={kind:'mon',c,k,opts}; S.step='pick'; return 'wait'; }
      if(id==='par'){ return newTileFor(S,sd,t,'Vẹt Biển'); }
      return 'go'; }
    if(e.t==='bon'){ const c=e.c, b=spec(S,c).b, cf=colFaces(S,sd,c);
      if(!b) return 'go';
      if(b.k==='coin'){ gain(S,sd,b.n,'bon'); log(S,nm(S,sd)+' xong cột và nhận '+b.n+' xu.'); }
      else if(b.k==='map'){ takeMap(S,sd); }
      else if(b.k==='xy'){ const first=!S.claim[c]; S.claim[c]=1; const n=first?b.x:b.y; gain(S,sd,n,'bon'); log(S,nm(S,sd)+' xong cột'+(first?' đầu tiên':' sau')+' và nhận '+n+' xu.'); }
      else if(b.k==='perCol'){ const n=b.n*doneCount(S,sd); gain(S,sd,n,'bon'); log(S,nm(S,sd)+' nhận '+n+' xu theo số cột đã xong.'); }
      else if(b.k==='perDiff'){ const n=b.n*new Set(cf).size; gain(S,sd,n,'bon'); log(S,nm(S,sd)+' nhận '+n+' xu vì cột có '+new Set(cf).size+' nhân vật khác nhau.'); }
      else if(b.k==='eqMap'){ if(allSame(cf)){ log(S,'Cột giống hệt nhau!'); takeMap(S,sd); } }
      else if(b.k==='eqNew'){ if(allSame(cf)){ log(S,'Cột giống hệt nhau!'); return newTileFor(S,sd,t,'thưởng cột'); } }
      else if(b.k==='neFlip'){ if(allDiff(cf)){ const opts=allTiles(S,sd); log(S,nm(S,sd)+' xong cột khác hết nhau, được lật 1 thẻ tuỳ chọn.'); S.pick={kind:'flip',c:-1,k:-1,opts}; S.step='pick'; return 'wait'; } }
      return 'go'; }
    return 'go'; }
  function takeMap(S,sd){ if(S.map===sd) { log(S,nm(S,sd)+' đã giữ Bản Đồ Kho Báu rồi.'); return; } const from=S.map; S.map=sd; ev(S,{t:'map',s:sd,from}); log(S,nm(S,sd)+(from>=0?' lấy Bản Đồ Kho Báu từ '+nm(S,from)+'.':' lấy Bản Đồ Kho Báu.')); }

  function endTurn(S,t){
    const sd=S.turn; S.cur=null; S.pick=null; S.step='run';
    if(S.map===sd){ gain(S,sd,1,'map'); log(S,nm(S,sd)+' nhận 1 xu nhờ giữ Bản Đồ Kho Báu.'); }
    if(S.endBy<0 && doneCount(S,sd)>=4){ S.endBy=sd; S.endWhy='col'; log(S,nm(S,sd)+' đã xong 4 cột! Mọi người chơi nốt vòng này.'); ev(S,{t:'last',s:sd}); }
    if(S.endBy<0 && S.goal>0 && S.coins[sd]>=S.goal){ S.endBy=sd; S.endWhy='goal'; log(S,nm(S,sd)+' đã có '+S.coins[sd]+' xu, đạt mốc '+S.goal+' xu! Mọi người chơi nốt vòng này.'); ev(S,{t:'last',s:sd}); }
    if(S.endBy>=0 && sd===S.N-1){ finish(S,t); return; }
    S.turn=(sd+1)%S.N; S.turns++; startTurn(S,t);
  }

  /* ---------- tính điểm cuối ván ---------- */
  function scoreBoard(S,i){
    const B=S.B[i], rows=[]; let tot=0;
    const faceAt=(c,k)=>face(B[c][k]);
    let gun=0, par=0; const swabCols=new Set(); let carp=0,carpOK=0,look=0,lookOK=0;
    const gunPos=[]; B.forEach((col,c)=>col.forEach((t,k)=>{ const f=face(t); if(f==='gun'){ gun++; gunPos.push({c,r:rowOf(S,c,k)}); } if(f==='par') par++; if(f==='swab') swabCols.add(c); }));
    B.forEach((col,c)=>col.forEach((t,k)=>{ const f=face(t);
      if(f==='carp'){ carp++; const r=rowOf(S,c,k); if(!gunPos.some(g=>g.c===c||g.r===r)) carpOK++; }
      if(f==='look'){ look++; if(k===col.length-1) lookOK++; } }));
    if(swabCols.size){ const v=swabCols.size*swabCols.size; rows.push({id:'swab',txt:'Lính Lau Sàn ('+swabCols.size+' cột)',v}); tot+=v; }
    if(carp){ const v=3*carpOK; rows.push({id:'carp',txt:'Thợ Mộc ('+carpOK+'/'+carp+' đạt)',v}); tot+=v; }
    if(look){ const v=4*lookOK; rows.push({id:'look',txt:'Lính Gác ('+lookOK+'/'+look+' đạt)',v}); tot+=v; }
    if(par){ rows.push({id:'par',txt:'Vẹt Biển ('+par+')',v:-par}); tot-=par; }
    { bdOf(S).cols.forEach((cs,c)=>{ const b=cs.b; if(!b||!isDone(S,i,c)) return; const cf=colFaces(S,i,c);
      if(b.k==='endEq'&&allSame(cf)){ rows.push({id:'bonus',txt:'Cột '+(c+1)+' giống hệt nhau',v:b.n}); tot+=b.n; }
      if(b.k==='endNe'&&allDiff(cf)){ rows.push({id:'bonus',txt:'Cột '+(c+1)+' khác hết nhau',v:b.n}); tot+=b.n; } }); }
    const lose=gun>=3;
    return {base:S.coins[i],rows,end:tot,total:S.coins[i]+tot,gun,lose};
  }
  function finish(S,t){
    S.cur=null; S.pick=null; S.q=[]; S.phase='over'; S.step='over'; S.turnAt=t;
    S.final=S.seats.map((_,i)=>scoreBoard(S,i));
    let best=-1e9; S.final.forEach(f=>{ if(!f.lose&&f.total>best) best=f.total; });
    let ws=S.final.map((f,i)=>({f,i})).filter(o=>!o.f.lose&&o.f.total===best).map(o=>o.i);
    if(!ws.length){ best=Math.max(...S.final.map(f=>f.total)); ws=S.final.map((f,i)=>({f,i})).filter(o=>o.f.total===best).map(o=>o.i); }
    S.tieMap=false; if(ws.length>1&&ws.includes(S.map)){ ws=[S.map]; S.tieMap=true; }
    S.winners=ws; S.winner=ws[0];
    if(S.tieMap) log(S,'Bằng '+S.final[ws[0]].total+' xu, '+nm(S,ws[0])+' thắng vì đang giữ Bản Đồ Kho Báu.'); else log(S,ws.length>1?'Hoà! '+ws.map(i=>nm(S,i)).join(', ')+' cùng thắng.':nm(S,ws[0])+' thắng với '+S.final[ws[0]].total+' xu!');
    ev(S,{t:'over'});
  }

  /* ---------- áp dụng nước đi ---------- */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat!==S.turn) return false;
    if(a.t==='flip'){ if(S.step!=='hand'||S.flipped||!S.cur) return false; S.cur.u=1-S.cur.u; S.flipped=true; ev(S,{t:'flip',s:seat}); log(S,nm(S,seat)+' lật thẻ, buộc phải giữ mặt mới.'); return true; }
    if(a.t==='place'){ if(S.step!=='hand'||!S.cur) return false; const c=a.c; if(!(c>=0&&c<5)||!legalCols(S,seat).includes(c)) return false;
      const tile=S.cur, b=spec(S,c).b; if(b&&b.k==='pay'){ S.coins[seat]-=b.n; ev(S,{t:'coin',s:seat,n:-b.n,why:'pay'}); }
      S.B[seat][c].push(tile); const k=S.B[seat][c].length-1, f=face(tile); S.cur=null; S.flipped=false;
      ev(S,{t:'place',s:seat,c,k}); log(S,nm(S,seat)+' đặt '+NAME[f]+' vào cột '+(c+1)+'.');
      const add=[]; if(IMM[f]) add.push({t:'eff',id:f,c,k}); if(k===spec(S,c).n-1) add.push({t:'bon',c});
      S.q=add.concat(S.q); S.step='run'; drain(S,t); return true; }
    if(a.t==='pick'){ if(S.step!=='pick'||!S.pick) return false; const o=S.pick.opts.find(x=>x.c===a.c&&x.k===a.k); if(!o) return false;
      const tile=S.B[seat][o.c][o.k]; tile.u=1-tile.u; const f=face(tile); ev(S,{t:'reveal',s:seat,c:o.c,k:o.k}); log(S,nm(S,seat)+' lật thẻ thành '+NAME[f]+'.');
      S.pick=null; S.step='run'; if(IMM[f]) S.q.unshift({t:'eff',id:f,c:o.c,k:o.k}); drain(S,t); return true; }
    return false;
  }
  const whoActs=S=>S.phase==='play'?[S.turn]:[];
  const tick=()=>false;

  /* ---------- máy chơi ---------- */
  function potential(S,i){
    const B=S.B[i]; let v=0, gun=0, par=0; const swab=new Set(); const gunPos=[];
    B.forEach((col,c)=>col.forEach((t,k)=>{ const f=face(t); if(f==='gun'){ gun++; gunPos.push({c,r:rowOf(S,c,k)}); } if(f==='par') par++; if(f==='swab') swab.add(c); }));
    if(gun>=3) v-=70; else if(gun===2) v-=3.5;
    v-=par; v+=swab.size*swab.size*0.95+ (swab.size?0:0);
    B.forEach((col,c)=>col.forEach((t,k)=>{ const f=face(t);
      if(f==='carp'){ const r=rowOf(S,c,k); v+=gunPos.some(g=>g.c===c||g.r===r)?0:2.6; }
      if(f==='look'){ if(k===col.length-1) v+=isDone(S,i,c)?4:1.6; else v+=0.25; } }));
    { [0,1,2,3,4].forEach(c=>{ const b=spec(S,c).b, cf=colFaces(S,i,c); if(!b||(b.k!=='endEq'&&b.k!=='endNe')||!cf.length) return; const ok=b.k==='endEq'?allSame(cf):allDiff(cf);
        if(ok) v+=isDone(S,i,c)?b.n:b.n*(cf.length/spec(S,c).n)*.6; else if(isDone(S,i,c)) v+=0; else v-=0.6; }); }
    return v; }
  const clone=S=>JSON.parse(JSON.stringify(S));
  function valueDelta(C,S,seat){ return (C.coins[seat]-S.coins[seat])+0.9*(potential(C,seat)-potential(S,seat)); }
  function bestPick(C,seat,t){ let best=null,bv=-1e9; C.pick.opts.forEach(o=>{ const D=clone(C); if(!apply(D,seat,{t:'pick',c:o.c,k:o.k},t)) return; const v=valueDelta(D,C,seat)+Math.random()*.15; if(v>bv){ bv=v; best={t:'pick',c:o.c,k:o.k}; } }); return best||{t:'pick',c:C.pick.opts[0].c,k:C.pick.opts[0].k}; }
  function simPlace(S,seat,c,t){ const C=clone(S); if(!apply(C,seat,{t:'place',c},t)) return -1e9; let g=0;
    while(C.phase==='play'&&C.turn===seat&&C.step==='pick'&&g++<8){ const p=bestPick(C,seat,t); if(!p||!apply(C,seat,p,t)) break; }
    let extra=0; if(C.phase==='play'&&C.turn===seat&&C.step==='hand') extra=2.5;
    let v=valueDelta(C,S,seat)+extra;
    // thêm điểm khi tiến gần hoàn thành cột có thưởng, trừ khi kết thúc ván lúc đang thua
    if(C.endBy===seat&&S.endBy<0){ const sc=C.seats.map((_,i)=>C.coins[i]+potential(C,i)); const mine=sc[seat], oth=Math.max(...sc.filter((_,i)=>i!==seat)); v+= mine>oth+4?2:-3; }
    return v; }
  function bestPlace(S,seat,t,noise){ const cols=legalCols(S,seat); let best=cols[0],bv=-1e9; cols.forEach(c=>{ const v=simPlace(S,seat,c,t)+Math.random()*noise; if(v>bv){ bv=v; best=c; } }); return {c:best,v:bv}; }
  function botAction(S,seat,t){
    if(S.phase!=='play'||S.turn!==seat) return null; const lvl=S.seats[seat].lvl||'med';
    if(S.step==='pick') return lvl==='easy'&&Math.random()<.5?{t:'pick',c:S.pick.opts[0].c,k:S.pick.opts[0].k}:bestPick(S,seat,t);
    if(S.step!=='hand') return null;
    const cols=legalCols(S,seat); if(!cols.length) return null;
    if(lvl==='easy'){ if(!S.flipped&&Math.random()<.2) return {t:'flip'}; if(Math.random()<.5) return {t:'place',c:cols[Math.floor(Math.random()*cols.length)]}; return {t:'place',c:bestPlace(S,seat,t,3).c}; }
    const noise=lvl==='hard'?0.05:0.8, cur=bestPlace(S,seat,t,noise);
    if(!S.flipped){ // đoán giá trị trung bình của mặt chưa thấy, chỉ lật khi mặt hiện tại tệ hơn mức trung bình
      const here=face(S.cur); let tot=0,n=0; CH.forEach(ch=>{ if(ch===here) return; const C=clone(S); C.cur={f:[ch,here],u:0}; tot+=bestPlace(C,seat,t,0).v; n++; });
      const avg=tot/n; if(avg>cur.v+(lvl==='hard'?0.25:0.9)) return {t:'flip'}; }
    return {t:'place',c:cur.c}; }
  function timeoutAction(S,seat,t){ // hết giờ: không lật, đặt vào cột tốt nhất (hoặc chọn thẻ tốt nhất)
    try{ if(S.step==='pick'&&S.pick) return bestPick(S,seat,t); if(S.step==='hand'){ const cols=legalCols(S,seat); if(cols.length) return {t:'place',c:bestPlace(S,seat,t,.5).c}; } }catch(e){}
    if(S.step==='pick'&&S.pick) return {t:'pick',c:S.pick.opts[0].c,k:S.pick.opts[0].k};
    const cols=legalCols(S,seat); return cols.length?{t:'place',c:cols[0]}:null; }
  return {CH,NAME,TXT,SHORT,IMM,END,BOARDS,BTXT,bdOf,bdTitle,genBoard,presetBd,okBd,newGame,apply,whoActs,tick,botAction,timeoutAction,legalCols,scoreBoard,potential,neighbors,rowOf,face,doneCount,isDone,spec,allTiles,allSame,allDiff,colFaces};
})();
if(typeof module!=='undefined') module.exports=TT;
