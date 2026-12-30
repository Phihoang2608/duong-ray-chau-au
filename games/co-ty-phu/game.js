/* ===================== CỜ TỶ PHÚ — luật và máy chơi (luật Monopoly chuẩn) ===================== */
const TP=(()=>{
  const P=(n,g,pr,rent,hc)=>({k:'p',n,g,pr,rent,hc}), R=n=>({k:'r',n,pr:200}), U=n=>({k:'u',n,pr:150});
  const same=(a)=>a;
  const SQ=[
    {k:'go',n:'XUẤT PHÁT'},
    P('Cao Bằng','brown',60,[2,10,30,90,160,250],50), {k:'chest',n:'Khí Vận'}, P('Lạng Sơn','brown',60,[4,20,60,180,320,450],50),
    {k:'tax',n:'Thuế thu nhập',amt:200}, R('Ga Hà Nội'),
    P('Sa Pa','lblue',100,[6,30,90,270,400,550],50), {k:'chance',n:'Cơ Hội'}, P('Mộc Châu','lblue',100,[6,30,90,270,400,550],50), P('Hà Giang','lblue',120,[8,40,100,300,450,600],50),
    {k:'jail',n:'Nhà tù'},
    P('Hải Phòng','pink',140,[10,50,150,450,625,750],100), U('Điện lực'), P('Hạ Long','pink',140,[10,50,150,450,625,750],100), P('Ninh Bình','pink',160,[12,60,180,500,700,900],100),
    R('Ga Vinh'),
    P('Huế','orange',180,[14,70,200,550,750,950],100), {k:'chest',n:'Khí Vận'}, P('Hội An','orange',180,[14,70,200,550,750,950],100), P('Đà Nẵng','orange',200,[16,80,220,600,800,1000],100),
    {k:'park',n:'Bãi đỗ xe'},
    P('Quy Nhơn','red',220,[18,90,250,700,875,1050],150), {k:'chance',n:'Cơ Hội'}, P('Nha Trang','red',220,[18,90,250,700,875,1050],150), P('Đà Lạt','red',240,[20,100,300,750,925,1100],150),
    R('Ga Đà Nẵng'),
    P('Phan Thiết','yellow',260,[22,110,330,800,975,1150],150), P('Vũng Tàu','yellow',260,[22,110,330,800,975,1150],150), U('Nước sạch'), P('Buôn Ma Thuột','yellow',280,[24,120,360,850,1025,1200],150),
    {k:'gojail',n:'Vào tù'},
    P('Cần Thơ','green',300,[26,130,390,900,1100,1275],200), P('Phú Quốc','green',300,[26,130,390,900,1100,1275],200), {k:'chest',n:'Khí Vận'}, P('Côn Đảo','green',320,[28,150,450,1000,1200,1400],200),
    R('Ga Sài Gòn'), {k:'chance',n:'Cơ Hội'}, P('Sài Gòn','dblue',350,[35,175,500,1100,1300,1500],200), {k:'tax',n:'Thuế xa xỉ',amt:100}, P('Phố Cổ Hà Nội','dblue',400,[50,200,600,1400,1700,2000],200)];
  const COL={brown:'#8a5a3b',lblue:'#8fd3f4',pink:'#e0489f',orange:'#f2892a',red:'#d6322f',yellow:'#f4d51a',green:'#1f9d57',dblue:'#2a59c9',r:'#3b3b46',u:'#8a8f9c'};
  const GROUPS={}; SQ.forEach((s,i)=>{ if(s.g){ (GROUPS[s.g]=GROUPS[s.g]||[]).push(i); } });
  const RR=[5,15,25,35], UT=[12,28], JAIL=10;
  SQ.forEach((s,i)=>{ s.i=i; });
  const CHANCE=[
    {t:'Tiến thẳng tới Phố Cổ Hà Nội.',mv:39},
    {t:'Tiến tới ô XUẤT PHÁT, nhận 200D.',mv:0},
    {t:'Tiến tới Đà Lạt. Nếu đi qua XUẤT PHÁT, nhận 200D.',mv:24},
    {t:'Tiến tới Hải Phòng. Nếu đi qua XUẤT PHÁT, nhận 200D.',mv:11},
    {t:'Tiến tới công ty điện nước gần nhất. Chưa có chủ thì được mua. Có chủ thì tung xúc xắc và trả chủ 10 lần số xúc xắc.',nu:1},
    {t:'Tiến tới ga gần nhất. Chưa có chủ thì được mua. Có chủ thì trả chủ gấp đôi tiền thuê.',nr:1},
    {t:'Tiến tới ga gần nhất. Chưa có chủ thì được mua. Có chủ thì trả chủ gấp đôi tiền thuê.',nr:1},
    {t:'Đổ tiền! Ngân hàng tung tiền lên trời, mỗi người chộp được ngẫu nhiên từ 0 đến 100D.',grab:1},
    {t:'Thẻ ra tù miễn phí. Giữ đến khi cần, hoặc đổi, hoặc bán.',gj:1},
    {t:'Lùi lại 3 ô.',back:3},
    {t:'Vào tù. Đi thẳng vào tù, không qua XUẤT PHÁT, không nhận 200D.',jail:1},
    {t:'Sửa chữa nhà đất: mỗi nhà trả 25D, mỗi khách sạn trả 100D.',rep:[25,100]},
    {t:'Phạt chạy quá tốc độ: nộp 15D.',pay:15},
    {t:'Đi chuyến tàu tới Ga Hà Nội. Nếu đi qua XUẤT PHÁT, nhận 200D.',mv:5},
    {t:'Bạn được bầu làm chủ tịch: trả mỗi người chơi 50D.',each:-50},
    {t:'Khoản vay xây dựng đáo hạn: nhận 150D.',gain:150}];
  const CHEST=[
    {t:'Tiến tới ô XUẤT PHÁT, nhận 200D.',mv:0},
    {t:'Ngân hàng tính nhầm có lợi cho bạn: nhận 200D.',gain:200},
    {t:'Trả phí bác sĩ 50D.',pay:50},
    {t:'Bán cổ phiếu, nhận 50D.',gain:50},
    {t:'Thẻ ra tù miễn phí. Giữ đến khi cần, hoặc đổi, hoặc bán.',gj:1},
    {t:'Vào tù. Đi thẳng vào tù, không qua XUẤT PHÁT, không nhận 200D.',jail:1},
    {t:'Quỹ nghỉ lễ đáo hạn: nhận 100D.',gain:100},
    {t:'Được hoàn thuế thu nhập: nhận 20D.',gain:20},
    {t:'Sinh nhật bạn! Mỗi người chơi tặng bạn 10D.',each:10},
    {t:'Bảo hiểm nhân thọ đáo hạn: nhận 100D.',gain:100},
    {t:'Trả viện phí 100D.',pay:100},
    {t:'Trả học phí 50D.',pay:50},
    {t:'Nhận 25D tiền phí tư vấn.',gain:25},
    {t:'Phí sửa đường: mỗi nhà trả 40D, mỗi khách sạn trả 115D.',rep:[40,115]},
    {t:'Bạn đạt giải nhì cuộc thi sắc đẹp: nhận 10D.',gain:10},
    {t:'Bạn được thừa kế 100D.',gain:100}];
  const DECKS={chance:CHANCE,chest:CHEST};
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  /* Túi xúc xắc (S.tx, cả bàn rút chung): đủ 36 cách ra của hai viên, mỗi lần tung rút ngẫu nhiên một cách và không bỏ lại, còn dưới 7 cách thì đầy lại túi, như Đảo Khai Hoang.
     Túi không xếp sẵn thứ tự nên ai đọc trạng thái phòng cũng không biết số sắp ra. Ván cũ chưa có túi thì tự tạo ở lần tung kế tiếp. */
  const tung=S=>{ if(!Array.isArray(S.tx)||S.tx.length<7) S.tx=[...Array(36).keys()]; const x=S.tx.splice(Math.floor(Math.random()*S.tx.length),1)[0]; return [1+Math.floor(x/6),1+x%6]; };

  function newGame(seats,t){
    const n=seats.length, S={gid:Math.random().toString(36).slice(2,9),seats:seats.map(s=>Object.assign({},s)),phase:'play',winner:-1,log:['Ván Cờ Tỷ Phú bắt đầu. Mỗi người có 1500.'],turnAt:t,turn:0,step:'roll',
      pos:Array(n).fill(0),cash:Array(n).fill(1500),jail:Array(n).fill(-1),ow:Array(40).fill(-1),hs:Array(40).fill(0),mg:Array(40).fill(0),
      gj:[...Array(n)].map(()=>[]),dk:{chance:shuffle([...Array(16).keys()]),chest:shuffle([...Array(16).keys()])},
      tk:seats.map((_,i)=>i%8),pk:seats.map(x=>x&&x.bot?1:0),pkUntil:t+40000,doubles:0,dbl:false,dice:[0,0],bk:Array(n).fill(0),hl:32,tl:12,auction:null,trade:null,debt:null,buy:-1,card:null,turns:0,rolled:0};
    return S; }

  const alive=S=>S.seats.map((_,i)=>i).filter(i=>!S.bk[i]);
  const log=(S,m)=>{ S.lgn=(S.lgn||0)+1; S.log.unshift(m); if(S.log.length>60) S.log.length=60; };
  const nm=(S,i)=>S.seats[i].name;
  const fmt=n=>n+'D';
  const grp=(S,p,g)=>GROUPS[g].every(i=>S.ow[i]===p);
  const count=(S,p,arr)=>arr.filter(i=>S.ow[i]===p).length;
  function rentOf(S,sq,dsum,mult){
    const s=SQ[sq], o=S.ow[sq]; if(o<0||S.mg[sq]) return 0;
    if(s.k==='r'){ const c=count(S,o,RR); return 25*Math.pow(2,c-1)*(mult||1); }
    if(s.k==='u'){ const c=count(S,o,UT); return (c>=2?10:4)*dsum; }
    const h=S.hs[sq]; if(h>0) return s.rent[h];
    return grp(S,o,s.g)?s.rent[0]*2:s.rent[0]; }
  const nextTurn=S=>{ const a=alive(S); if(a.length<=1) return; let k=S.turn; do{ k=(k+1)%S.seats.length; }while(S.bk[k]);
    S.turn=k; S.doubles=0; S.dbl=false; S.step='roll'; S.rolled=0; S.turns++; };
  function checkEnd(S){ const a=alive(S); if(a.length===1&&S.phase==='play'){ S.phase='over'; S.winner=a[0]; S.step='over'; S.auction=null; S.trade=null; S.debt=null; log(S,'🏆 '+nm(S,a[0])+' là tỷ phú duy nhất còn lại và thắng ván!'); return true; } return S.phase==='over'; }

  /* ---- tiền ---- */
  /* sổ ghi các khoản vừa trả để giao diện chiếu đúng lúc (không ảnh hưởng luật): f trả, t nhận (-1 ngân hàng), a số tiền, q ô, k loại */
  const rec=(S,k,f,t,a,q)=>{ S.payN=(S.payN||0)+1; S.pay=(S.pay||[]).slice(-7).concat({n:S.payN,k,f,t,a,q}); };
  const due=(S,p,to,amt,k)=>{ const q=S.pos[p]; if(owe(S,p,to,amt)){ if(amt>0) rec(S,k,p,to,amt,q); } else { S.debt.k=k; S.debt.q=q; } };
  function owe(S,from,to,amt,each){
    if(amt<=0) return true;
    if(S.cash[from]>=amt){ S.cash[from]-=amt; if(to>=0) S.cash[to]+=amt; return true; }
    S.debt={from,to,amt,each:each||0}; S.step='debt'; log(S,nm(S,from)+' thiếu tiền để trả '+fmt(amt)+'. Cần thế chấp hoặc bán nhà, nếu không đủ sẽ phá sản.'); return false; }
  function payEach(S,p,amt){ const o=alive(S).filter(i=>i!==p), tot=amt*o.length;
    if(S.cash[p]>=tot){ S.cash[p]-=tot; o.forEach(i=>S.cash[i]+=amt); return true; }
    S.debt={from:p,to:-1,amt:tot,each:amt}; S.step='debt'; log(S,nm(S,p)+' thiếu tiền để trả mỗi người '+fmt(amt)+'.'); return false; }
  function worth(S,p){ let w=S.cash[p]; for(let i=0;i<40;i++) if(S.ow[i]===p){ const s=SQ[i]; w+=S.mg[i]?0:s.pr/2; if(s.hc) w+=S.hs[i]*s.hc/2; } return w; }

  /* ---- di chuyển ---- */
  /* S.way: từng chặng quân phải đi trong lượt này, để giao diện diễn lại đúng thứ tự (không ảnh hưởng luật). n số thứ tự, k ghế,
     st các chặng: q ô dừng, h 'di' tiến / 'lui' lùi / 'tu' bị đưa vào tù, c lá bài rút ở ô đó, l số dòng nhật ký đã có khi rời ô đó */
  const way=(S,p)=>{ S.way={n:(S.way?S.way.n:0)+1,k:p,rn:S.rn||0,st:[]}; };
  const stop=(S,p,h)=>{ const w=S.way; if(!w||w.k!==p) return; if(w.st.length) w.st[w.st.length-1].l=S.lgn||0; w.st.push({q:S.pos[p],h}); };
  function moveTo(S,p,t,collect){ const old=S.pos[p]; S.pos[p]=t; stop(S,p,'di'); if(collect&&t<old&&t!==old){ S.cash[p]+=200; rec(S,'xp',-1,p,200,0); log(S,nm(S,p)+' đi qua XUẤT PHÁT, nhận 200D.'); } else if(collect&&t===0&&old!==0){ /* đến thẳng */ } }
  function goJail(S,p){ S.pos[p]=JAIL; stop(S,p,'tu'); S.jail[p]=0; S.dbl=false; S.doubles=0; log(S,'🚔 '+nm(S,p)+' vào tù.'); S.forceEnd=1; }
  function draw(S,p,deck){
    const dk=S.dk[deck], idx=dk.shift(), c=DECKS[deck][idx]; S.card={deck,t:c.t,jail:c.jail,gj:c.gj,seat:p,n:(S.card?S.card.n:0)+1,sq:S.pos[p],rn:S.rn||0}; /* sq, rn: ô rút bài và lượt tung, để giao diện cho quân dừng lại lật bài rồi mới đi tiếp */
    if(S.way&&S.way.k===p&&S.way.st.length) S.way.st[S.way.st.length-1].c=S.card;
    log(S,(deck==='chance'?'🎴 Cơ Hội: ':'📦 Khí Vận: ')+c.t);
    if(c.gj){ S.gj[p].push(deck); return; }
    dk.push(idx);
    if(c.gain){ S.cash[p]+=c.gain; return; }
    if(c.pay){ owe(S,p,-1,c.pay); return; }
    if(c.mv!==undefined){ moveTo(S,p,c.mv,true); land(S,p,{}); return; }
    if(c.back){ S.pos[p]=(S.pos[p]+40-c.back)%40; stop(S,p,'lui'); land(S,p,{}); return; }
    if(c.jail){ goJail(S,p); return; }
    if(c.rep){ let h=0,H=0; for(let i=0;i<40;i++) if(S.ow[i]===p){ if(S.hs[i]===5) H++; else h+=S.hs[i]; } owe(S,p,-1,h*c.rep[0]+H*c.rep[1]); return; }
    if(c.each){ if(c.each>0){ alive(S).filter(i=>i!==p).forEach(i=>{ const x=Math.min(c.each,S.cash[i]); S.cash[i]-=x; S.cash[p]+=x; }); } else payEach(S,p,-c.each); return; }
    if(c.grab){ alive(S).forEach(i=>{ const g=Math.floor(Math.random()*6)*20; S.cash[i]+=g; }); log(S,'💸 Mọi người chộp được tiền từ ngân hàng.'); return; }
    if(c.nr||c.nu){ const arr=c.nr?RR:UT; let t=arr.find(x=>x>S.pos[p]); if(t===undefined) t=arr[0]; moveTo(S,p,t,true); land(S,p,{mult:c.nr?2:1,util10:!!c.nu}); } }
  function land(S,p,o){
    o=o||{}; const sq=S.pos[p], s=SQ[sq];
    if(s.k==='p'||s.k==='r'||s.k==='u'){
      if(S.ow[sq]<0){ S.step='buy'; S.buy=sq; return; }
      if(S.ow[sq]!==p&&!S.mg[sq]){ let d=S.dice[0]+S.dice[1];
        if(s.k==='u'&&o.util10){ const [a,b]=tung(S); d=a+b; log(S,nm(S,p)+' tung '+a+'+'+b+' để tính tiền điện nước.'); const amt=10*d; log(S,nm(S,p)+' trả '+nm(S,S.ow[sq])+' '+fmt(amt)+' ('+s.n+').'); due(S,p,S.ow[sq],amt,'thue'); return; }
        const amt=rentOf(S,sq,d,o.mult); log(S,nm(S,p)+' trả '+nm(S,S.ow[sq])+' tiền thuê '+fmt(amt)+' ('+s.n+').'); due(S,p,S.ow[sq],amt,'thue'); }
      return; }
    if(s.k==='chance'||s.k==='chest'){ draw(S,p,s.k); return; }
    if(s.k==='tax'){ log(S,nm(S,p)+' nộp '+s.n.toLowerCase()+' '+fmt(s.amt)+'.'); due(S,p,-1,s.amt,'nop'); return; }
    if(s.k==='gojail'){ S.via={seat:p,sq,rn:S.rn||0}; goJail(S,p); return; } }
  function finishAct(S){ // sau khi xử lý ô đang đứng
    if(S.phase==='over') return;
    if(S.step==='buy'||S.step==='auction'||S.step==='debt') return;
    if(S.forceEnd){ S.forceEnd=0; S.step='end'; S.dbl=false; return; }
    S.step=(S.dbl&&S.jail[S.turn]<0&&S.doubles<3)?'roll':'end'; if(S.step==='roll') S.rolled=1; }

  /* ---- đấu giá ---- */
  function startAuction(S,sq){ const out=S.seats.map((_,i)=>S.bk[i]?1:0); const a=alive(S); let c=S.turn; do{ c=(c+1)%S.seats.length; }while(out[c]);
    S.auction={sq,bid:0,bidder:-1,out,cur:c}; S.step='auction'; S.buy=-1; log(S,'🔨 Đấu giá '+SQ[sq].n+'. Giá khởi điểm 1.'); auctionSettle(S); }
  function auctionSettle(S){ const A=S.auction, n=S.seats.length;
    alive(S).forEach(i=>{ if(i!==A.bidder&&S.cash[i]<=A.bid) A.out[i]=1; });
    const rem=alive(S).filter(i=>!A.out[i]&&i!==A.bidder); // những người còn có thể trả giá cao hơn
    if(!rem.length){
      if(A.bidder>=0){ const w=A.bidder; S.cash[w]-=A.bid; S.ow[A.sq]=w; log(S,'🔨 '+nm(S,w)+' thắng đấu giá '+SQ[A.sq].n+' với giá '+fmt(A.bid)+'.'); }
      else log(S,'Không ai mua '+SQ[A.sq].n+'.');
      S.auction=null; S.step='roll'; finishAct(S); return; }
    if(!rem.includes(A.cur)){ let c=A.cur, k=0; do{ c=(c+1)%n; k++; }while(!rem.includes(c)&&k<=n); A.cur=c; } }

  /* ---- xây dựng, thế chấp ---- */
  const grpMin=(S,g)=>Math.min(...GROUPS[g].map(i=>S.hs[i])), grpMax=(S,g)=>Math.max(...GROUPS[g].map(i=>S.hs[i]));
  function canBuild(S,p,sq){ const s=SQ[sq]; if(!s||s.k!=='p'||S.ow[sq]!==p||!grp(S,p,s.g)) return false; if(GROUPS[s.g].some(i=>S.mg[i])) return false;
    if(S.hs[sq]>=5||S.hs[sq]>grpMin(S,s.g)||S.cash[p]<s.hc) return false; return S.hs[sq]<4?S.hl>0:S.tl>0; }
  function canSell(S,p,sq){ const s=SQ[sq]; if(!s||s.k!=='p'||S.ow[sq]!==p||S.hs[sq]<=0) return false; if(S.hs[sq]<grpMax(S,s.g)) return false; return S.hs[sq]<5||S.hl>=4; }
  const mgVal=sq=>SQ[sq].pr/2, umCost=sq=>Math.ceil(SQ[sq].pr*.55);
  function canMort(S,p,sq){ const s=SQ[sq]; if(!s||!s.pr||S.ow[sq]!==p||S.mg[sq]) return false; return !(s.g&&GROUPS[s.g].some(i=>S.hs[i]>0)); }
  function canUnmort(S,p,sq){ const s=SQ[sq]; return !!(s&&s.pr&&S.ow[sq]===p&&S.mg[sq]&&S.cash[p]>=umCost(sq)); }
  function bankrupt(S,p){ const d=S.debt, cr=d&&d.to>=0?d.to:-1;
    for(let i=0;i<40;i++) if(S.ow[i]===p&&S.hs[i]>0){ const s=SQ[i]; if(S.hs[i]===5){ S.tl++; } else S.hl+=S.hs[i]; S.cash[p]+=s.hc*S.hs[i]/2; S.hs[i]=0; }
    if(cr>=0){ S.cash[cr]+=S.cash[p]; for(let i=0;i<40;i++) if(S.ow[i]===p){ S.ow[i]=cr; if(S.mg[i]){ const f=Math.ceil(mgVal(i)*.1); S.cash[cr]-=Math.min(f,S.cash[cr]); } } S.gj[cr]=S.gj[cr].concat(S.gj[p]); }
    else { for(let i=0;i<40;i++) if(S.ow[i]===p){ S.ow[i]=-1; S.mg[i]=0; } S.gj[p].forEach(dk=>{ const idx=DECKS[dk].findIndex(c=>c.gj); S.dk[dk].push(idx); }); }
    S.gj[p]=[]; S.cash[p]=0; S.bk[p]=1; S.debt=null; S.afterDebt=''; S.forceEnd=0; log(S,'💥 '+nm(S,p)+' phá sản'+(cr>=0?', toàn bộ tài sản chuyển cho '+nm(S,cr):', tài sản trả về ngân hàng')+'.');
    if(checkEnd(S)) return; if(S.turn===p){ S.auction=null; nextTurn(S); } else { S.step='end'; } }

  /* ---- trao đổi ---- */
  function tradeOk(S,T){ const {from,to}=T; const n=S.seats.length, I=x=>Number.isInteger(x);
    if(!I(from)||!I(to)||from<0||to<0||from>=n||to>=n||S.bk[from]||S.bk[to]||from===to) return false;
    if(![T.gc,T.wc,T.gj,T.wj].every(I)||!Array.isArray(T.gp)||!Array.isArray(T.wp)) return false;
    if(!T.gp.concat(T.wp).every(i=>I(i)&&i>=0&&i<40)||new Set(T.gp.concat(T.wp)).size!==T.gp.length+T.wp.length) return false;
    if(T.gc<0||T.wc<0||S.cash[from]<T.gc||S.cash[to]<T.wc) return false;
    const chk=(arr,o)=>arr.every(i=>SQ[i]&&SQ[i].pr&&S.ow[i]===o&&!(SQ[i].g&&GROUPS[SQ[i].g].some(j=>S.hs[j]>0)));
    if(!chk(T.gp,from)||!chk(T.wp,to)) return false; if(T.gj>S.gj[from].length||T.wj>S.gj[to].length) return false;
    return T.gp.length+T.wp.length+T.gc+T.wc+T.gj+T.wj>0; }
  function tradeDo(S,T){ const {from,to}=T; let fee=0; const fr=[],tf=[];
    const give=(arr,a,b,cnt)=>{ arr.forEach(i=>{ S.ow[i]=b; if(S.mg[i]) fee+=0; }); };
    // lãi 10% khi nhận đất đang thế chấp
    const feeTo=T.gp.filter(i=>S.mg[i]).reduce((s,i)=>s+Math.ceil(mgVal(i)*.1),0), feeFrom=T.wp.filter(i=>S.mg[i]).reduce((s,i)=>s+Math.ceil(mgVal(i)*.1),0);
    if(S.cash[to]-T.wc+T.gc<feeTo||S.cash[from]-T.gc+T.wc<feeFrom) return false;
    T.gp.forEach(i=>S.ow[i]=to); T.wp.forEach(i=>S.ow[i]=from);
    S.cash[from]+=T.wc-T.gc-feeFrom; S.cash[to]+=T.gc-T.wc-feeTo;
    for(let k=0;k<T.gj;k++) S.gj[to].push(S.gj[from].pop()); for(let k=0;k<T.wj;k++) S.gj[from].push(S.gj[to].pop()); return true; }

  /* ---- hành động ---- */
  const MAN=['roll','end','debt'];
  function apply(S,seat,a,t){
    if(S.phase!=='play'||!a) return false;
    if(a.t==='pick'){ const c=+a.c; if(!(c>=0&&c<8)||!S.tk||S.turns>0||S.rolled||!S.seats[seat]) return false; const cur=S.tk[seat], j=S.tk.findIndex((v,i)=>i!==seat&&v===c); if(j>=0) S.tk[j]=cur; S.tk[seat]=c; S.pk[seat]=1; log(S,nm(S,seat)+' chọn nhân vật.'); return true; }
    if(S.pk&&S.pkUntil&&t<S.pkUntil&&S.turns===0&&S.seats.some((q,i)=>!q.bot&&!S.pk[i])) return false;
    const ok=(()=>{
    const p=S.turn;
    if(S.trade){ const T=S.trade;
      /* kết quả lần trao đổi gần nhất: giao diện của người gửi và người nhận báo to cho cả hai cùng biết */
      const kq=k=>{ S.trKq={n:((S.trKq&&S.trKq.n)||0)+1,from:T.from,to:T.to,kq:k}; };
      if(a.t==='accept'&&seat===T.to){ if(!tradeOk(S,T)||!tradeDo(S,T)){ S.trade=null; kq('loi'); log(S,'Giao dịch không còn hợp lệ.'); return true; } log(S,'🤝 '+nm(S,T.to)+' đồng ý trao đổi với '+nm(S,T.from)+'.'); S.trade=null; kq('ok'); return true; }
      if((a.t==='reject'&&seat===T.to)||(a.t==='cancel'&&seat===T.from)){ log(S,a.t==='reject'?nm(S,T.to)+' từ chối trao đổi.':nm(S,T.from)+' rút lại đề nghị.'); kq(a.t==='reject'?'no':'huy'); S.trade=null; return true; }
      return false; }
    if(S.auction){ const A=S.auction; if(seat!==A.cur) return false;
      if(a.t==='bid'){ const amt=Math.floor(+a.amt); if(!(amt>A.bid)||amt>S.cash[seat]) return false; A.bid=amt; A.bidder=seat; log(S,nm(S,seat)+' trả '+fmt(amt)+'.'); auctionSettle(S); return true; }
      if(a.t==='pass'){ A.out[seat]=1; auctionSettle(S); return true; }
      return false; }
    if(seat!==p||S.bk[seat]) return false;
    const mt=a.t;
    if(MAN.includes(S.step)||S.step==='buy'&&false){
      if(mt==='build'&&S.step!=='debt'&&canBuild(S,p,a.sq)){ const s=SQ[a.sq]; S.cash[p]-=s.hc; if(S.hs[a.sq]===4){ S.tl--; S.hl+=4; } else S.hl--; S.hs[a.sq]++; log(S,nm(S,p)+' xây '+(S.hs[a.sq]===5?'khách sạn':'nhà thứ '+S.hs[a.sq])+' ở '+s.n+'.'); return true; }
      if(mt==='sellb'&&canSell(S,p,a.sq)){ const s=SQ[a.sq]; S.cash[p]+=s.hc/2; if(S.hs[a.sq]===5){ S.tl++; S.hl-=4; } else S.hl++; S.hs[a.sq]--; log(S,nm(S,p)+' bán '+(S.hs[a.sq]===4?'khách sạn':'một nhà')+' ở '+s.n+', nhận '+fmt(s.hc/2)+'.'); return true; }
      if(mt==='mort'&&canMort(S,p,a.sq)){ S.mg[a.sq]=1; S.cash[p]+=mgVal(a.sq); log(S,nm(S,p)+' thế chấp '+SQ[a.sq].n+', nhận '+fmt(mgVal(a.sq))+'.'); return true; }
      if(mt==='unmort'&&S.step!=='debt'&&canUnmort(S,p,a.sq)){ S.mg[a.sq]=0; S.cash[p]-=umCost(a.sq); log(S,nm(S,p)+' chuộc '+SQ[a.sq].n+' với '+fmt(umCost(a.sq))+'.'); return true; }
      /* đang soạn đề nghị trao đổi: đặt lại đồng hồ lượt (tối đa 3 lần mỗi lượt) để không bị hết giờ, tự kết thúc lượt giữa chừng */
      if(mt==='soan'&&S.step!=='debt'){ if(S.soanK!==S.turns){ S.soanK=S.turns; S.soanC=0; } if(S.soanC>=3) return false; S.soanC++; return true; }
      if(mt==='offer'&&S.step!=='debt'){ const T={from:p,to:Number(a.to),gc:Math.max(0,Math.floor(+a.gc||0)),wc:Math.max(0,Math.floor(+a.wc||0)),gp:Array.isArray(a.gp)?a.gp.map(Number):null,wp:Array.isArray(a.wp)?a.wp.map(Number):null,gj:Math.floor(+a.gj)||0,wj:Math.floor(+a.wj)||0};
        if(!tradeOk(S,T)) return false; S.trade=T; log(S,'🤝 '+nm(S,p)+' đề nghị trao đổi với '+nm(S,T.to)+'.'); return true; } }
    if(S.step==='roll'){
      if(S.jail[p]>=0){
        if(mt==='jailpay'){ if(S.cash[p]<50) return false; S.cash[p]-=50; S.jail[p]=-1; log(S,nm(S,p)+' nộp 50 để ra tù.'); return true; }
        if(mt==='jailcard'){ if(!S.gj[p].length) return false; const dk=S.gj[p].pop(); S.dk[dk].push(DECKS[dk].findIndex(c=>c.gj)); S.jail[p]=-1; log(S,nm(S,p)+' dùng thẻ ra tù.'); return true; } }
      if(mt==='roll'){ S.rn=(S.rn||0)+1; way(S,p); const [a1,b1]=tung(S); S.dice=[a1,b1]; const dbl=a1===b1; S.rolled=1;
        if(S.jail[p]>=0){ if(dbl){ S.jail[p]=-1; S.dbl=false; log(S,'🎲 '+nm(S,p)+' tung '+a1+'+'+b1+' đôi, ra tù!'); S.pos[p]=(S.pos[p]+a1+b1)%40; moveTo(S,p,S.pos[p],false); land(S,p,{}); finishAct(S); return true; }
          S.jail[p]++; if(S.jail[p]>=3){ log(S,'🎲 '+nm(S,p)+' tung '+a1+'+'+b1+', lần thứ 3 không ra đôi, phải nộp 50 ra tù.'); S.jail[p]=-1; S.dbl=false; if(!owe(S,p,-1,50)){ S.afterDebt='mv'; return true; } S.pos[p]=(S.pos[p]+a1+b1)%40; stop(S,p,'di'); land(S,p,{}); finishAct(S); return true; }
          log(S,'🎲 '+nm(S,p)+' tung '+a1+'+'+b1+', vẫn ở trong tù.'); S.step='end'; S.dbl=false; return true; }
        S.dbl=dbl; if(dbl) S.doubles++; else S.doubles=0;
        if(S.doubles>=3){ log(S,'🎲 '+nm(S,p)+' tung '+a1+'+'+b1+' đôi lần thứ ba, vào tù!'); goJail(S,p); finishAct(S); return true; }
        const old=S.pos[p]; S.pos[p]=(old+a1+b1)%40; stop(S,p,'di'); if(S.pos[p]<old){ S.cash[p]+=200; rec(S,'xp',-1,p,200,0); log(S,nm(S,p)+' đi qua XUẤT PHÁT, nhận 200D.'); }
        log(S,'🎲 '+nm(S,p)+' tung '+a1+'+'+b1+(dbl?' (đôi)':'')+', đến '+SQ[S.pos[p]].n+'.'); land(S,p,{}); finishAct(S); return true; }
      if(mt==='end'&&S.rolled&&false) return false;
      return false; }
    if(S.step==='buy'){ const sq=S.buy;
      if(mt==='buy'){ if(S.cash[p]<SQ[sq].pr) return false; S.cash[p]-=SQ[sq].pr; S.ow[sq]=p; S.buy=-1; log(S,nm(S,p)+' mua '+SQ[sq].n+' với '+fmt(SQ[sq].pr)+'.'); S.step='roll'; finishAct(S); return true; }
      if(mt==='decline'){ startAuction(S,sq); return true; }
      return false; }
    if(S.step==='debt'){ const d=S.debt;
      if(mt==='settle'){ if(S.cash[p]<d.amt) return false; S.cash[p]-=d.amt; if(d.each){ alive(S).filter(i=>i!==p).forEach(i=>S.cash[i]+=d.each); } else if(d.to>=0) S.cash[d.to]+=d.amt; S.debt=null; if(d.k) rec(S,d.k,p,d.to,d.amt,d.q); log(S,nm(S,p)+' đã trả '+fmt(d.amt)+'.');
        if(S.afterDebt==='mv'){ S.afterDebt=''; way(S,p); S.pos[p]=(S.pos[p]+S.dice[0]+S.dice[1])%40; stop(S,p,'di'); S.step='roll'; land(S,p,{}); } else S.step='roll'; finishAct(S); return true; }
      if(mt==='bankrupt'){ bankrupt(S,p); return true; }
      return false; }
    if(S.step==='end'){ if(mt==='end'){ nextTurn(S); log(S,'Đến lượt '+nm(S,S.turn)+'.'); return true; } return false; }
    return false; })();
    if(ok) S.turnAt=t; return ok; }

  const whoActs=S=>S.phase!=='play'?[]:S.trade?[S.trade.to]:S.auction?[S.auction.cur]:[S.turn];
  const tick=()=>false;

  /* ---- máy chơi ---- */
  const LV=l=>l==='easy'?0:(l==='hard'?2:1);
  function setGain(S,p,sq){ const g=SQ[sq].g; if(!g) return 0; const have=GROUPS[g].filter(i=>S.ow[i]===p).length; return have===GROUPS[g].length-1?1:0; }
  function manage(S,p,lv){ const reserve=[300,220,120][lv]; // trả về hành động quản lý
    if(S.mg.some((m,i)=>m&&S.ow[i]===p)){ const c=[...Array(40).keys()].filter(i=>S.ow[i]===p&&S.mg[i]&&S.cash[p]-umCost(i)>=reserve).sort((a,b)=>SQ[b].pr-SQ[a].pr)[0]; if(c!==undefined&&(lv>0||Math.random()<.4)) return {t:'unmort',sq:c}; }
    if(lv>=1||Math.random()<.35){ const c=[...Array(40).keys()].filter(i=>canBuild(S,p,i)&&S.cash[p]-SQ[i].hc>=reserve).sort((a,b)=>SQ[b].rent[S.hs[b]+1]-SQ[a].rent[S.hs[a]+1])[0]; if(c!==undefined) return {t:'build',sq:c}; }
    return null; }
  function raise(S,p){ // gom tiền: bán nhà trước, rồi thế chấp
    const sb=[...Array(40).keys()].filter(i=>canSell(S,p,i)).sort((a,b)=>SQ[a].hc-SQ[b].hc)[0]; if(sb!==undefined) return {t:'sellb',sq:sb};
    const mm=[...Array(40).keys()].filter(i=>canMort(S,p,i)).sort((a,b)=>SQ[a].pr-SQ[b].pr)[0]; if(mm!==undefined) return {t:'mort',sq:mm}; return null; }
  function tradeValue(S,p,give,get,gc,wc){ // giá trị ròng cho p khi nhận 'get' và đưa 'give'
    const v=(arr,o,rcv)=>arr.reduce((s,i)=>{ let x=SQ[i].pr*(S.mg[i]?.6:1); const g=SQ[i].g; if(g){ const have=GROUPS[g].filter(j=>S.ow[j]===o).length+(rcv?arr.filter(j=>SQ[j].g===g).length:0); if(rcv&&have===GROUPS[g].length) x+=250; } return s+x; },0);
    return v(get,p,true)+wc-v(give,p,false)-gc; }
  function botAction(S,seat,t){
    if(S.phase!=='play') return null; const lv=LV(S.seats[seat].lvl);
    if(S.trade&&S.trade.to===seat){ const T=S.trade; const net=tradeValue(S,seat,T.wp,T.gp,T.wc,T.gc);
      const giveSet=T.wp.some(i=>SQ[i].g&&GROUPS[SQ[i].g].every(j=>S.ow[j]===seat||T.gp.includes(j)));
      const need=lv===0?1:(lv===1?40:80); return {t:(net>=need&&!giveSet||net>=[600,300,350][lv])?'accept':'reject'}; }
    if(S.auction){ const A=S.auction; if(A.cur!==seat) return null; const sq=A.sq, pr=SQ[sq].pr; let max=pr*[.75,.95,1.1][lv]; if(setGain(S,seat,sq)) max=pr*[1,1.5,2][lv];
      max=Math.min(max,S.cash[seat]-[100,60,20][lv]); const nb=A.bid+(lv===2?20:10); return nb<=max?{t:'bid',amt:nb}:{t:'pass'}; }
    if(S.turn!==seat) return null;
    if(S.step==='buy'){ const sq=S.buy, pr=SQ[sq].pr, c=S.cash[seat]; const keep=[220,110,40][lv]; const want=c-pr>=keep||setGain(S,seat,sq)&&c>=pr; return {t:want&&c>=pr?'buy':'decline'}; }
    if(S.step==='debt'){ const d=S.debt; if(S.cash[seat]>=d.amt) return {t:'settle'}; return raise(S,seat)||{t:'bankrupt'}; }
    if(S.step==='roll'){ if(S.jail[seat]>=0){ if(S.gj[seat].length) return {t:'jailcard'}; if(S.cash[seat]>[500,300,200][lv]&&Math.random()<[.3,.6,.85][lv]) return {t:'jailpay'}; }
      const m=manage(S,seat,lv); if(m&&S.rolled) return m; return {t:'roll'}; }
    if(S.step==='end'){ const m=manage(S,seat,lv); if(m) return m; const o=lv>=1||Math.random()<.2?offerPlan(S,seat,lv):null; if(o) return o; return {t:'end'}; }
    return null; }
  function offerPlan(S,p,lv){ if(S.lastOff===S.turns) return null; S.lastOff=S.turns; let best=null;
    Object.keys(GROUPS).forEach(g=>{ const a=GROUPS[g]; if(a.some(i=>S.hs[i]>0)||a.every(i=>S.ow[i]===p)) return; const mine=a.filter(i=>S.ow[i]===p).length, miss=a.filter(i=>S.ow[i]!==p);
      if(!mine||miss.some(i=>S.ow[i]<0)) return; const q=S.ow[miss[0]]; if(q===p||miss.some(i=>S.ow[i]!==q)||S.bk[q]) return;
      const pr=miss.reduce((s,i)=>s+SQ[i].pr,0), cash=Math.min(S.cash[p]-120,Math.max(pr*2,450)); if(cash<pr*1.1) return; if(!best||cash>best.gc) best={t:'offer',to:q,gc:cash,wc:0,gp:[],wp:miss,gj:0,wj:0}; });
    return best; }
  function timeoutAction(S,seat,t){ const w=whoActs(S); if(!w.includes(seat)) return null;
    if(S.trade) return {t:'reject'}; if(S.auction) return {t:'pass'}; if(S.step==='buy') return {t:'decline'};
    if(S.step==='debt'){ const d=S.debt; if(S.cash[seat]>=d.amt) return {t:'settle'}; return raise(S,seat)||{t:'bankrupt'}; }
    if(S.step==='end') return {t:'end'};
    if(S.step==='roll') return {t:'roll'}; return null; }
  return {SQ,COL,GROUPS,RR,UT,JAIL,newGame,apply,whoActs,tick,botAction,timeoutAction,rentOf,canBuild,canSell,canMort,canUnmort,mgVal,umCost,worth,alive,tradeOk,fmt};
})();
if(typeof module!=='undefined') module.exports=TP;
