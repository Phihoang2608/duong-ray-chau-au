/* ===================== THUNG LŨNG HÒA SẮC — LUẬT CHƠI + MÁY (bản 2: đầy đủ + mở rộng Crescendo) =====================
   Mỗi người có một bảng thung lũng lục giác. Mỗi lượt lấy 3 mảnh đất ở bàn giữa và đặt hết vào bảng,
   xếp chồng theo luật để tạo cây, núi, nhà; nhận thẻ con vật và thả con vật vào đúng mẫu địa hình.
   Mở rộng: Đền thánh (chồng đất đặc biệt chứa nhiều con vật), Thì thầm (sinh vật nhỏ), bảng mặt C / D. */
// Màu mảnh đất: b nước, g đá (núi), n thân cây, v tán lá, y đồng lúa, r mái nhà
const TL_COL=['b','g','n','v','y','r'];
const TL_CN={b:'Nước',g:'Đá',n:'Thân cây',v:'Tán lá',y:'Đồng lúa',r:'Mái nhà'};
const TL_BAG={b:23,g:23,n:21,v:19,y:19,r:15};
// mã địa hình dùng trong mẫu thẻ: b nước · y đồng · g1/g2/g3 núi cao 1–3 · t1/t2/t3 cây cao 1–3 · r nhà (cao 2, mái đỏ)
const TL_CODE={b:'Nước',y:'Đồng',g1:'Núi 1',g2:'Núi 2',g3:'Núi 3',t1:'Cây 1',t2:'Cây 2',t3:'Cây 3',r:'Nhà'};
const TL_CODESTACK={b:['b'],y:['y'],g1:['g'],g2:['g','g'],g3:['g','g','g'],t1:['v'],t2:['n','v'],t3:['n','n','v'],r:['g','r']};
// hướng (trục) cho lục giác đầu bằng: 0 phải-dưới? — dùng toạ độ trục q,r
const TL_DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const D_=(i)=>TL_DIRS[i];
// ---- thẻ con vật: ô 0 là nơi đặt khối con vật ----
const TL_ANIMALS=[
 {k:'ech',name:'Ếch',cells:[['b'],[0,'t1']],s:[2,5,8,12]},
 {k:'vit',name:'Vịt',cells:[['b'],[0,'b'],[1,'b']],s:[4,9,14]},
 {k:'rua',name:'Rùa',cells:[['b'],[0,'y']],s:[2,5,9,13]},
 {k:'co',name:'Cò',cells:[['y'],[3,'b'],[0,'b']],s:[5,10,16]},
 {k:'tho',name:'Thỏ',cells:[['y'],[0,'t2']],s:[3,6,10,14]},
 {k:'cuu',name:'Cừu',cells:[['y'],[0,'y'],[2,'g1']],s:[4,9,15]},
 {k:'nai',name:'Nai',cells:[['t2'],[0,'t2']],s:[3,7,11,16]},
 {k:'cu',name:'Cú',cells:[['t3'],[5,'r']],s:[6,13]},
 {k:'soc',name:'Sóc',cells:[['t1'],[0,'t2'],[3,'t2']],s:[4,9,15]},
 {k:'gau',name:'Gấu',cells:[['t3'],[0,'g2']],s:[5,11,18]},
 {k:'de',name:'Dê núi',cells:[['g2'],[0,'g1']],s:[3,7,12,17]},
 {k:'bang',name:'Đại bàng',cells:[['g3'],[0,'b']],s:[6,14]},
 {k:'cao',name:'Cáo',cells:[['t1'],[0,'r'],[3,'y']],s:[4,10,16]},
 {k:'meo',name:'Mèo',cells:[['r'],[0,'y']],s:[3,6,10,14]},
 {k:'raica',name:'Rái cá',cells:[['b'],[0,'b'],[3,'t1']],s:[4,9,15]},
 {k:'boica',name:'Bói cá',cells:[['b'],[2,'t3']],s:[5,11,17]},
 {k:'haily',name:'Hải ly',cells:[['b'],[0,'t2'],[3,'t2']],s:[6,13,20]},
 {k:'ong',name:'Ong',cells:[['y'],[0,'y'],[3,'y']],s:[3,8,14]},
 {k:'nhim',name:'Nhím',cells:[['t2'],[5,'y']],s:[3,7,11,16]},
 {k:'lon',name:'Lợn rừng',cells:[['t1'],[0,'t1'],[1,'t1']],s:[4,9,14]},
 {k:'goken',name:'Gõ kiến',cells:[['t3'],[0,'t1']],s:[5,11,18]},
 {k:'soi',name:'Sói',cells:[['g3'],[5,'t2']],s:[6,13]},
 {k:'ngua',name:'Ngựa',cells:[['y'],[0,'r']],s:[3,7,12,17]},
 {k:'chuot',name:'Chuột',cells:[['r'],[3,'r']],s:[4,9,15]},
 {k:'doi',name:'Dơi',cells:[['g2'],[2,'g2'],[5,'b']],s:[5,11,17]},
 {k:'bo',name:'Bò',cells:[['y'],[2,'y'],[0,'g1']],s:[4,9,14]}];
// ---- thẻ Thì thầm (mở rộng): 2 khối mỗi thẻ ----
const TL_WHISPERS=[
 {k:'domdom',name:'Đom đóm',cells:[['t1'],[0,'b']]},
 {k:'buom',name:'Bướm',cells:[['y'],[0,'r']]},
 {k:'ocsen',name:'Ốc sên',cells:[['b'],[3,'g1']]},
 {k:'chuonchuon',name:'Chuồn chuồn',cells:[['b'],[0,'y']]},
 {k:'borua',name:'Bọ rùa',cells:[['t2'],[3,'y']]},
 {k:'demen',name:'Dế mèn',cells:[['y'],[5,'g1']]},
 {k:'sau',name:'Sâu xanh',cells:[['t1'],[0,'t1']]},
 {k:'nhen',name:'Nhện',cells:[['r'],[2,'t1']]},
 {k:'cua',name:'Cua',cells:[['b'],[0,'g2']]},
 {k:'chimse',name:'Chim sẻ',cells:[['r'],[5,'t2']]}];
// ---- Đền thánh (mở rộng): chồng đất đặc biệt, 2 màu ----
const TL_SANCTS=[
 {name:'Thác Núi',rec:['g','b','b']}, {name:'Đầm Rừng',rec:['n','b','b']}, {name:'Vườn Trên Mây',rec:['g','g','y']},
 {name:'Đảo Cây',rec:['b','b','v']}, {name:'Ruộng Bậc Thang',rec:['g','y','y']}, {name:'Nhà Sàn',rec:['b','r','r']},
 {name:'Kho Thóc',rec:['y','r','r']}, {name:'Rừng Đá',rec:['g','v','v']}, {name:'Vườn Quả',rec:['y','v','v']}, {name:'Đá Đảo',rec:['b','g','g']}];
TL_SANCTS.forEach((t,i)=>{ t.id=i; t.cols=[...new Set(t.rec)]; });
TL_ANIMALS.forEach((a,i)=>{ a.id=i; a.oc=TL_CODESTACK[a.cells[0][0]].slice(-1)[0]; });
TL_WHISPERS.forEach((a,i)=>{ a.id=i; a.s=[0,0]; });
const TL_MODES={base:{s:false,w:false,side:'A',name:'Phần 1 · Cơ bản'},sanc:{s:true,w:false,side:'A',name:'Đền thánh'},whis:{s:false,w:true,side:'D',name:'Thì thầm'},full:{s:true,w:true,side:'C',name:'Phần 2 · Crescendo'}};

const TL=(()=>{
  // ---- bảng: 5 cột lục giác đầu bằng, 5-4-5-4-5 ô (cột lẻ lệch xuống nửa ô) ----
  const ALLK=[]; for(let c=0;c<5;c++) for(let r=0;r<(c%2?4:5);r++) ALLK.push(c+','+r);
  const ax=k=>{ const [c,r]=k.split(',').map(Number); return [c, r-(c-(c&1))/2]; };
  const fromAx=(q,r)=>{ const c=q, row=r+(q-(q&1))/2; return c+','+row; };
  const SIDES={A:{keys:ALLK.slice(),dry:[]}, C:{keys:ALLK.filter(k=>k!=='2,2'),dry:[]}, D:{keys:ALLK.slice(),dry:['0,0','0,4','4,0','4,4','2,0','2,4','1,3','3,0']}};
  const NBC={}; function nbOf(keys){ const id=keys.join('|'); if(NBC[id]) return NBC[id]; const set=new Set(keys), o={};
    keys.forEach(k=>{ const [q,r]=ax(k); o[k]=TL_DIRS.map(d=>fromAx(q+d[0],r+d[1])).filter(x=>set.has(x)); }); return NBC[id]=o; }
  const rot=(d,n)=>{ let [q,r]=d; for(let i=0;i<n;i++){ const x=q,z=r,y=-x-z; q=-z; r=-x; } return [q,r]; };
  const A=TL_ANIMALS, W=TL_WHISPERS, ST=TL_SANCTS;
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const top=c=>c&&c.st.length?c.st[c.st.length-1]:null;
  // mã địa hình của 1 ô
  function code(c){ if(!c||!c.st.length) return null; if(c.sanct!=null) return 's'; if(c.sp!=null) return 'x'; const s=c.st, t=s[s.length-1], L=s.length;
    if(t==='b') return 'b'; if(t==='y') return 'y';
    if(s.every(x=>x==='g')) return 'g'+L;
    if(t==='v') return 't'+L;
    if(t==='r') return L===2?'r':'r'+L;
    if(t==='n') return 'n'+L; return 'x'; }
  // luật xếp chồng thường
  function normalOK(st,t){ const L=st.length; if(!L) return true; const tp=st[L-1];
    if(t==='b'||t==='y') return false;
    if(t==='g') return L<3&&st.every(x=>x==='g');
    if(t==='n') return L===1&&tp==='n';
    if(t==='v') return L<=2&&st.every(x=>x==='n');
    if(t==='r') return L===1&&(tp==='g'||tp==='n'||tp==='r');
    return false; }
  // ---- đặt mảnh đất (có tính Đền thánh đang xây) ----
  function placeRule(S,P,k,t){ const c=P.board[k]; if(!c) return null; if(c.a!=null||c.w!=null||c.sanct!=null) return null;
    const ns=c.st.concat([t]);
    if(c.sp!=null){ const H=P.hand.find(h=>h.kind==='s'&&h.id===c.sp); if(!H) return null; const rec=ST[H.id].rec; return isPrefix(ns,rec)?{s:H.id}:null; }
    if(normalOK(c.st,t)) return {n:1};
    if(S&&S.opt&&S.opt.s){ for(const H of P.hand){ if(H.kind!=='s'||H.at!=null) continue; if(isPrefix(ns,ST[H.id].rec)) return {s:H.id,first:1}; } }
    return null; }
  const isPrefix=(a,b)=>a.length<=b.length&&a.every((x,i)=>x===b[i]);
  const legal=(S,P,t)=>Object.keys(P.board).filter(k=>placeRule(S,P,k,t));
  const emptyCount=P=>Object.values(P.board).filter(c=>!c.st.length).length;
  // ---- khớp mẫu thẻ ----
  function matchAt(P,k,cells){ const B=P.board, NB=P.nb; const [q,r]=ax(k); const out=[];
    for(let o=0;o<6;o++){ let ok=true; for(let i=1;i<cells.length;i++){ const [dir,cd]=cells[i]; const d=rot(TL_DIRS[dir],o); const kk=fromAx(q+d[0],r+d[1]); if(!(kk in B)||code(B[kk])!==cd){ ok=false; break; } } if(ok) return true; } return false; }
  function animalSpots(P,card){ const out=[]; for(const k in P.board){ const c=P.board[k]; if(c.a!=null||c.sanct!=null) continue; if(code(c)!==card.cells[0][0]) continue; if(matchAt(P,k,card.cells)) out.push(k); } return out; }
  function whisperSpots(P,card){ const out=[]; for(const k in P.board){ const c=P.board[k]; if(c.w!=null||c.sanct!=null) continue; if(code(c)!==card.cells[0][0]) continue; if(matchAt(P,k,card.cells)) out.push(k); } return out; }
  const cardOf=h=>h.kind==='a'?A[h.id]:h.kind==='w'?W[h.id]:ST[h.id];
  const need=h=>h.kind==='a'?A[h.id].s.length:h.kind==='w'?2:0;
  function spotsFor(P,hi){ const h=P.hand[hi]; if(!h) return []; if(h.kind==='a') return h.n<need(h)?animalSpots(P,A[h.id]):[]; if(h.kind==='w') return h.n<2?whisperSpots(P,W[h.id]):[]; return []; }
  // Đền thánh nhận khối cuối của thẻ con vật
  function sanctFor(P,hi){ const h=P.hand[hi]; if(!h||h.kind!=='a'||h.n!==need(h)-1) return []; const oc=A[h.id].oc;
    return Object.keys(P.board).filter(k=>{ const c=P.board[k]; return c.sanct!=null&&ST[c.sanct].cols.indexOf(oc)>=0; }); }
  const handCount=P=>P.hand.length;
  // ---- tính điểm ----
  const TREE_A=[0,1,3,7], TREE_D=[0,2,4,9], RIVER=[0,0,2,5,8,11,15];
  function isDry(P,k){ if(P.dry.indexOf(k)<0) return false; return !P.nb[k].some(x=>top(P.board[x])==='b'); }
  function score(P,opt){ const B=P.board, NB=P.nb, side=P.side, o={cay:0,nui:0,dong:0,nha:0,nuoc:0,vat:0,thi:0,den:0};
    for(const k in B){ const c=B[k], cd=code(c); if(!cd) continue;
      if(cd[0]==='t'){ const h=+cd[1]; if(side==='D') o.cay+=isDry(P,k)?0:TREE_D[h]; else o.cay+=TREE_A[h]; }
      else if(cd[0]==='g'){ if(NB[k].some(x=>{ const z=code(B[x]); return z&&z[0]==='g'; })) o.nui+=TREE_A[+cd[1]]; }
      else if(cd==='r'){ const s=new Set(); NB[k].forEach(x=>{ const t=top(B[x]); if(t) s.add(t); }); if(side==='C'){ if(s.size>=4) o.nha+=8; } else if(s.size>=3) o.nha+=5; }
      if(c.sanct!=null){ const cols=ST[c.sanct].cols; NB[k].forEach(x=>{ const t=top(B[x]); if(t&&cols.indexOf(t)>=0) o.den+=3; }); }
      if(c.w!=null) o.thi+=(c.a!=null)?5:2; }
    // đồng & sông: duyệt vùng liền
    const seen={}; let best=0;
    for(const k in B){ const cd=code(B[k]); if(seen[k]||(cd!=='y'&&cd!=='b')) continue; const st=[k], grp=[]; seen[k]=1;
      while(st.length){ const x=st.pop(); grp.push(x); NB[x].forEach(y=>{ if(!seen[y]&&code(B[y])===cd){ seen[y]=1; st.push(y); } }); }
      if(cd==='y'&&grp.length>=2){ if(side==='D'){ if(grp.some(x=>!isDry(P,x))) o.dong+=6; } else o.dong+=5; }
      if(cd==='b') best=Math.max(best,riverLen(P,grp)); }
    o.nuoc=best<=6?RIVER[best]:15+(best-6)*4;
    P.hand.concat(P.done).forEach(h=>{ if(h.kind==='a'&&h.n>0) o.vat+=A[h.id].s[h.n-1]; });
    o.total=o.cay+o.nui+o.dong+o.nha+o.nuoc+o.vat+o.thi+o.den; return o; }
  // dòng sông dài nhất (đường đi đơn giản dài nhất trong vùng nước)
  function riverLen(P,grp){ if(grp.length<=2) return grp.length; const set=new Set(grp), NB=P.nb; let best=1;
    if(grp.length>12){ return grp.length; }
    const dfs=(x,vis,len)=>{ if(len>best) best=len; if(best===grp.length) return; NB[x].forEach(y=>{ if(set.has(y)&&!vis.has(y)){ vis.add(y); dfs(y,vis,len+1); vis.delete(y); } }); };
    grp.forEach(s=>{ if(best<grp.length) dfs(s,new Set([s]),1); }); return best; }
  // ---- khởi tạo ----
  function newGame(seats,t){
    let mode=(typeof Table!=='undefined'&&Table.opt&&Table.opt('mode'))||'base'; if(mode!=='base'&&mode!=='full') mode='base';
    const opt=Object.assign({mode},TL_MODES[mode]); const side=SIDES[opt.side];
    const bag=[]; TL_COL.forEach(x=>{ for(let i=0;i<TL_BAG[x];i++) bag.push(x); }); shuffle(bag);
    const deck=shuffle(A.map(a=>({kind:'a',id:a.id})).concat(opt.w?W.map(w=>({kind:'w',id:w.id})):[]));
    const mkP=()=>{ const b={}; side.keys.forEach(k=>b[k]={st:[],a:null,w:null,sanct:null,sp:null,sc:[]}); return {board:b,hand:[],done:[],side:opt.side,dry:side.dry.slice(),nb:nbOf(side.keys)}; };
    const S={opt, seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map(mkP), bag, slots:[[],[],[],[],[]], river:[], deck, spile:opt.s?shuffle(ST.map(x=>x.id)):[], svis:[],
      turn:0, first:0, took:false, tray:[], tookCard:false, tookTile:false, phase:'play', winner:-1, last:false, round:1, log:[], turnAt:t, turns:0, fx:null, seq:0};
    S.first=S.turn=Math.floor(Math.random()*seats.length);
    for(let i=0;i<5;i++) refill(S,i); while(S.river.length<5&&S.deck.length) S.river.push(S.deck.pop());
    if(opt.s) while(S.svis.length<3&&S.spile.length) S.svis.push(S.spile.pop());
    S.log.unshift('Bắt đầu ('+opt.name+')! '+S.seats[S.turn].name+' đi trước.'); return S; }
  function refill(S,i){ if(S.slots[i].length) return; if(S.bag.length<3){ return; } for(let j=0;j<3;j++) S.slots[i].push(S.bag.pop()); }
  const nm=(S,i)=>S.seats[i].name;
  const canCard=(S,P)=>!S.tookCard&&handCount(P)<4&&S.river.length>0;
  const canTile=(S,P)=>S.opt.s&&!S.tookTile&&handCount(P)<4&&S.svis.length>0;
  function finishCard(P,hi){ const h=P.hand[hi]; if(h.kind!=='s'&&h.n>=need(h)){ P.hand.splice(hi,1); P.done.push(h); return true; } return false; }
  function endTurn(S,t){ const P=S.P[S.turn];
    for(let i=0;i<5;i++) refill(S,i);
    if(!S.last){ const empty=S.slots.some(s=>!s.length); if(emptyCount(P)<=2||empty){ S.last=true; S.log.unshift((emptyCount(P)<=2?'Bảng của '+nm(S,S.turn)+' sắp kín':'Hết đất trong túi')+' — đây là vòng cuối!'); } }
    const n=S.seats.length, nxt=(S.turn+1)%n;
    if(S.last&&nxt===S.first){ finish(S); return; }
    S.turn=nxt; S.took=false; S.tray=[]; S.tookCard=false; S.tookTile=false; S.turnAt=t; S.turns++; if(nxt===S.first) S.round++; }
  function finish(S){ let w=0,b=-1; S.P.forEach((P,i)=>{ const s=score(P,S.opt).total; if(s>b){ b=s; w=i; } });
    S.phase='over'; S.winner=w; S.log.unshift(nm(S,w)+' thắng với '+b+' điểm!'); }
  const fx=(S,o)=>{ S.seq=(S.seq||0)+1; S.fx=Object.assign({n:S.seq,seat:S.turn},o); };
  // ---- hành động ----
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat!==S.turn) return false; const P=S.P[seat], who=nm(S,seat);
    switch(a.t){
      case 'take': { if(S.took) return false; const i=a.slot; if(!(i>=0&&i<5)||!S.slots[i].length) return false;
        S.tray=S.slots[i].slice(); S.slots[i]=[]; S.took=true; fx(S,{t:'take',slot:i}); S.log.unshift(who+' lấy 3 mảnh đất.'); dropUnplaceable(S,P); return true; }
      case 'place': { if(!S.took) return false; const i=a.i, k=a.hex; if(!(i>=0&&i<S.tray.length)||!(k in P.board)) return false; const ty=S.tray[i]; const rule=placeRule(S,P,k,ty); if(!rule) return false;
        const c=P.board[k]; c.st.push(ty); S.tray.splice(i,1);
        if(rule.s!=null){ const H=P.hand.find(h=>h.kind==='s'&&h.id===rule.s); if(H.at==null){ H.at=k; c.sp=H.id; }
          if(c.st.length===ST[H.id].rec.length){ c.sanct=H.id; c.sp=null; P.hand.splice(P.hand.indexOf(H),1); P.done.push(H); S.log.unshift(who+' hoàn thành Đền thánh '+ST[H.id].name+'!'); } }
        fx(S,{t:'place',hex:k,c:ty}); dropUnplaceable(S,P); return true; }
      case 'card': { if(!canCard(S,P)) return false; const j=a.i; if(!(j>=0&&j<S.river.length)) return false; const cd=S.river.splice(j,1)[0];
        P.hand.push({kind:cd.kind,id:cd.id,n:0}); S.tookCard=true; if(S.deck.length) S.river.push(S.deck.pop());
        S.log.unshift(who+' nhận thẻ '+(cd.kind==='a'?A[cd.id]:W[cd.id]).name+'.'); fx(S,{t:'card'}); return true; }
      case 'tile': { if(!canTile(S,P)) return false; const j=a.i; if(!(j>=0&&j<S.svis.length)) return false; const id=S.svis.splice(j,1)[0];
        P.hand.push({kind:'s',id,n:0,at:null}); S.tookTile=true; if(S.spile.length) S.svis.push(S.spile.pop());
        S.log.unshift(who+' nhận Đền thánh '+ST[id].name+'.'); fx(S,{t:'tile'}); return true; }
      case 'cube': { const hi=a.h, h=P.hand[hi]; if(!h||h.kind==='s') return false; if(spotsFor(P,hi).indexOf(a.hex)<0) return false;
        const c=P.board[a.hex]; if(h.kind==='a') c.a=h.id; else c.w=h.id; h.n++;
        const card=cardOf(h); S.log.unshift(who+' thả '+card.name+(h.kind==='a'?' (+'+card.s[h.n-1]+')':'')+'.');
        fx(S,{t:'cube',hex:a.hex,kind:h.kind}); finishCard(P,hi); return true; }
      case 'scube': { const hi=a.h, h=P.hand[hi]; if(sanctFor(P,hi).indexOf(a.hex)<0) return false;
        P.board[a.hex].sc.push(h.id); h.n++; S.log.unshift(who+' đưa '+A[h.id].name+' về Đền thánh (+'+A[h.id].s[h.n-1]+').'); fx(S,{t:'cube',hex:a.hex,kind:'a'}); finishCard(P,hi); return true; }
      case 'end': { if(!S.took||S.tray.length) return false; endTurn(S,t); return true; } }
    return false; }
  // mảnh không đặt được ở đâu thì bỏ (rất hiếm)
  function dropUnplaceable(S,P){ if(!S.tray.length) return; const ok=S.tray.filter(x=>legal(S,P,x).length); if(ok.length===S.tray.length) return;
    if(!ok.length){ S.log.unshift('Không còn chỗ đặt — bỏ '+S.tray.length+' mảnh.'); S.tray=[]; } }
  const whoActs=S=>S.phase==='play'?[S.turn]:[];
  const tick=()=>false;
  // ---- máy chơi ----
  function partial(P,card){ let best=0; for(const k in P.board){ const c=P.board[k]; if(c.a!=null||c.sanct!=null) continue; const [q,r]=ax(k);
      const c0=code(c)===card.cells[0][0]?1:(!c.st.length||canGrow(c.st,card.cells[0][0])?0.4:0);
      if(!c0) continue; for(let o=0;o<6;o++){ let m=c0; for(let i=1;i<card.cells.length;i++){ const [dir,cd]=card.cells[i]; const d=rot(TL_DIRS[dir],o); const kk=fromAx(q+d[0],r+d[1]); if(!(kk in P.board)){ m=-9; break; } const z=P.board[kk]; m+=code(z)===cd?1:(!z.st.length||canGrow(z.st,cd))?0.4:0; } best=Math.max(best,m/card.cells.length); } }
    return best; }
  function canGrow(st,cd){ const tg=TL_CODESTACK[cd]; return st.length<tg.length&&isPrefix(st,tg); }
  function evalP(S,P){ const sc=score(P,S.opt); let pot=0; P.hand.forEach(h=>{ if(h.kind==='s'){ if(h.at!=null) pot+=4; return; } const cd=cardOf(h); const left=need(h)-h.n; if(left<=0) return;
      const nxt=h.kind==='a'?cd.s[h.n]-(h.n?cd.s[h.n-1]:0):3; const ready=(h.kind==='a'?animalSpots(P,cd):whisperSpots(P,cd)).length;
      pot+=ready?nxt*Math.min(ready,left)*0.9:partial(P,cd)*nxt*0.8; });
    return sc.total+pot; }
  function clone(P){ return {board:JSON.parse(JSON.stringify(P.board)),hand:JSON.parse(JSON.stringify(P.hand)),done:P.done,side:P.side,dry:P.dry,nb:P.nb}; }
  function placeBest(S,P,tray,rnd){ let best=null,bv=-1e9;
    tray.forEach((ty,i)=>{ legal(S,P,ty).forEach(k=>{ let v; if(Math.random()<rnd) v=Math.random()*5; else { const c=P.board[k]; c.st.push(ty); v=evalP(S,P)+(c.st.length>1?0.15:0); c.st.pop(); }
      if(v>bv){ bv=v; best={i,hex:k}; } }); }); return best; }
  function botAction(S,seat,t){ if(S.phase!=='play'||S.turn!==seat) return null; const P=S.P[seat], lvl=S.seats[seat].lvl||'med', rnd=lvl==='easy'?0.4:lvl==='hard'?0:0.1;
    // 1) thả con vật / thì thầm nếu được
    for(let hi=0;hi<P.hand.length;hi++){ const sp=spotsFor(P,hi); if(sp.length){ const h=P.hand[hi]; let pick=sp[0];
        if(h.kind==='a'){ const w=sp.find(k=>P.board[k].w!=null); if(w) pick=w; } else { const w=sp.find(k=>P.board[k].a!=null); if(w) pick=w; }
        return {t:'cube',h:hi,hex:pick}; }
      const ss=sanctFor(P,hi); if(ss.length) return {t:'scube',h:hi,hex:ss[0]}; }
    if(!S.took){ let bs=0,bv=-1e9; for(let i=0;i<5;i++){ if(!S.slots[i].length) continue; const sim=clone(P); let tray=S.slots[i].slice();
        while(tray.length){ const b=placeBest(S,sim,tray,0); if(!b) break; sim.board[b.hex].st.push(tray[b.i]); tray.splice(b.i,1); }
        const v=evalP(S,sim)+Math.random()*(lvl==='easy'?8:0.6); if(v>bv){ bv=v; bs=i; } } return {t:'take',slot:bs}; }
    if(S.tray.length){ const b=placeBest(S,P,S.tray,rnd); return b?{t:'place',i:b.i,hex:b.hex}:null; }
    if(canTile(S,P)&&P.hand.filter(h=>h.kind==='s').length===0&&Math.random()<(lvl==='easy'?0.15:0.35)){ return {t:'tile',i:Math.floor(Math.random()*S.svis.length)}; }
    if(canCard(S,P)){ let bi=0,bv=-1; S.river.forEach((cd,i)=>{ const card=cd.kind==='a'?A[cd.id]:W[cd.id]; const v=partial(P,card)*(cd.kind==='a'?card.s[card.s.length-1]/card.s.length:3)+Math.random()*(lvl==='easy'?3:0.3); if(v>bv){ bv=v; bi=i; } }); return {t:'card',i:bi}; }
    return {t:'end'}; }
  function timeoutAction(S,seat,t){ const a=botAction(S,seat,t); return a||{t:'end'}; }
  return {ALLK,SIDES,ax,fromAx,rot,code,normalOK,placeRule,legal,spotsFor,sanctFor,score,newGame,apply,whoActs,tick,botAction,timeoutAction,canCard,canTile,emptyCount,isDry,cardOf,need,top,handCount};
})();
