/* ===================== THUNG LŨNG HÒA SẮC: LUẬT CHƠI + MÁY (bản 4, luật riêng của 1 Ván Board Game) =====================
   Mỗi người dựng một thung lũng 24 ô. Ván dài đúng 12 lượt, chia 4 mùa. Mỗi lượt vớt 1 bè (3 mảnh đất) và đặt hết,
   được nhận 1 thẻ thú và mời thú về ở. Bè trôi cuối dòng gom giọt sương; sương dùng để đổi mảnh đất hoặc đổi hàng thẻ.
   Trạng thái S là JSON thuần. File này không đụng tới giao diện. */
const TL_COL=['b','g','n','v','y','r'];
const TL_CN={b:'Nước',g:'Đá',n:'Gỗ',v:'Lá',y:'Lúa',r:'Ngói'};
/* số mảnh trong túi: mỗi người + phần chung */
const TL_BAG={each:{b:8,g:7,n:7,v:6,y:6,r:3}, base:{b:3,g:3,n:3,v:2,y:2,r:2}};
/* mã cảnh: b nước · g1-3 núi · t1-3 cây · y1-3 ruộng · r nhà · n1-2 gỗ chưa có lá.  Số = độ cao ÍT NHẤT. */
const TL_KIND={b:'Nước',g:'Núi',t:'Cây',y:'Ruộng',r:'Nhà',n:'Gỗ'};
const TL_CODESTACK={b:['b'],g1:['g'],g2:['g','g'],g3:['g','g','g'],t1:['v'],t2:['n','v'],t3:['n','n','v'],y1:['y'],y2:['y','y'],y3:['y','y','y'],r:['n','r']};
const tlCodeName=c=>c==='a'?'ô có thú':c==='o'?'ô trống':TL_KIND[c[0]]+(c[1]&&c[1]!=='1'?' cao '+c[1]:'');
/* thẻ thú: on = đứng trên, near = các ô kề (mỗi yêu cầu một ô khác nhau; a = ô đang có thú, o = ô còn trống),
   xa = không được kề loại này, s = điểm khi có 1, 2, 3… con */
const TL_ANIMALS=[
 {k:'vit',name:'Vịt',on:'b',near:['b','b'],s:[3,6,10]},
 {k:'ech',name:'Ếch',on:'b',near:['t1','y1'],s:[3,7,12]},
 {k:'boica',name:'Bói cá',on:'b',near:['t2','t1'],s:[4,8,13]},
 {k:'raica',name:'Rái cá',on:'b',near:['b','g1'],s:[3,7,12]},
 {k:'rua',name:'Rùa',on:'b',near:['y1'],s:[2,4,7,11]},
 {k:'trau',name:'Trâu',on:'y2',near:['y1','b'],s:[5,12]},
 {k:'co',name:'Cò',on:'y1',near:['b','b'],s:[3,7,12]},
 {k:'ga',name:'Gà',on:'y1',near:['r'],s:[3,7,12]},
 {k:'chuot',name:'Chuột',on:'y1',near:['y1','y1'],s:[3,7,12]},
 {k:'ngua',name:'Ngựa',on:'y1',near:['y1','g1'],s:[3,7,12]},
 {k:'gau',name:'Gấu',on:'t3',near:['t1','g1'],s:[8,17]},
 {k:'soc',name:'Sóc',on:'t1',near:['t1','t1'],s:[3,7,12]},
 {k:'khi',name:'Khỉ',on:'t2',near:['t1','b'],s:[4,9,15]},
 {k:'cu',name:'Cú',on:'t3',near:['y1'],s:[7,15]},
 {k:'huou',name:'Hươu',on:'t1',near:['t1','y1'],s:[3,7,12]},
 {k:'voi',name:'Voi',on:'t2',near:['b','y1'],s:[4,10,17]},
 {k:'ho',name:'Hổ',on:'t3',near:['t1','b'],s:[8,17]},
 {k:'de',name:'Dê núi',on:'g2',near:['g1'],s:[4,8,13]},
 {k:'bang',name:'Đại bàng',on:'g3',near:['b'],s:[7,15]},
 {k:'saola',name:'Sao la',on:'g1',near:['t2','b'],s:[4,9,15]},
 {k:'doi',name:'Dơi',on:'g2',near:['t1'],s:[4,9,15]},
 {k:'meo',name:'Mèo',on:'r',near:['y1'],s:[3,7,12]},
 {k:'cho',name:'Chó',on:'r',near:['t1','g1'],s:[4,9,15]},
 {k:'cao',name:'Cáo',on:'r',near:['y1','t1'],s:[4,9,15]},
 {k:'vooc',name:'Voọc',on:'g2',near:['t1','t1'],s:[4,9,15]},
 {k:'tete',name:'Tê tê',on:'t1',near:['g1'],xa:'r',s:[3,7,12]},
 {k:'cong',name:'Công',on:'t2',near:['a'],s:[4,8,13]},
 {k:'vet',name:'Vẹt',on:'t2',near:['t1'],xa:'g',s:[4,9,15]},
 {k:'nhim',name:'Nhím',on:'g1',near:['y1','g1'],s:[4,8,13]},
 {k:'lonrung',name:'Lợn rừng',on:'t1',near:['y1','b'],s:[3,7,12]},
 {k:'ong',name:'Ong',on:'y1',near:['t1','t1'],s:[3,7,12]},
 {k:'buom',name:'Bướm',on:'y1',near:['o','o'],s:[2,5,9]},
 {k:'casau',name:'Cá sấu',on:'b',near:['b','b'],xa:'a',s:[4,10]},
 {k:'cua',name:'Cua đồng',on:'b',near:['y1','y1'],s:[4,8,13]},
 {k:'bo',name:'Bò',on:'y2',near:['r'],s:[5,12]},
 {k:'se',name:'Chim sẻ',on:'r',near:['r'],s:[4,10]}];
/* bộ thẻ riêng của Bản Gọn (g = độ khó 1 dễ, 2 vừa, 3 khó). Thêm vào cuối để số của thẻ cũ không đổi, ván đang chơi dở vẫn đúng. */
const TL_GON=[
 {k:'rua',name:'Rùa',on:'b',near:['y1'],g:1},
 {k:'vit',name:'Vịt',on:'b',near:['b'],g:1,s:[2,4,7]},
 {k:'caro',name:'Cá rô',on:'b',near:['b','t1'],g:2,s:[3,6,10]},
 {k:'ech',name:'Ếch',on:'b',near:['t1','y1'],g:2,s:[3,6,11]},
 {k:'boica',name:'Bói cá',on:'b',near:['t2','b'],g:2,s:[3,7,11]},
 {k:'seu',name:'Sếu đầu đỏ',on:'b',near:['y1','y1'],g:2},
 {k:'raica',name:'Rái cá',on:'b',near:['g1','g1'],g:2},
 {k:'casau',name:'Cá sấu',on:'b',near:['b','b'],xa:'r',g:2,s:[3,6,11]},
 {k:'cua',name:'Cua đồng',on:'b',near:['y2','g1'],g:2,s:[3,7,12]},
 {k:'catre',name:'Cá trê',on:'b',near:['b','b','g1'],g:3,s:[5,11]},
 {k:'ga',name:'Gà',on:'y1',near:['r'],g:1},
 {k:'tho',name:'Thỏ',on:'y1',near:['t1'],g:1},
 {k:'chuonchuon',name:'Chuồn chuồn',on:'y1',near:['b'],g:1},
 {k:'buom',name:'Bướm',on:'y1',near:['o','t1'],g:1},
 {k:'chuot',name:'Chuột',on:'y1',near:['y1','r'],g:2},
 {k:'co',name:'Cò',on:'y1',near:['b','b'],g:2},
 {k:'ngua',name:'Ngựa',on:'y2',near:['y1'],g:2,s:[4,9,15]},
 {k:'ong',name:'Ong',on:'y1',near:['t1','t1','t1'],g:3},
 {k:'soc',name:'Sóc',on:'t1',near:['t1'],g:1},
 {k:'lonrung',name:'Lợn rừng',on:'t1',near:['y1'],g:1},
 {k:'huou',name:'Hươu',on:'t1',near:['t1','y1'],g:2,s:[3,6,11]},
 {k:'tete',name:'Tê tê',on:'t1',near:['g1','g1'],g:2},
 {k:'khi',name:'Khỉ',on:'t2',near:['t1'],g:2,s:[4,8,13]},
 {k:'vet',name:'Vẹt',on:'t2',near:['b'],g:2,s:[4,8,13]},
 {k:'gokien',name:'Gõ kiến',on:'t2',near:['r'],g:2,s:[4,9,15]},
 {k:'cong',name:'Công',on:'t2',near:['a'],g:2,s:[4,8,14]},
 {k:'voi',name:'Voi',on:'t2',near:['b','y1','t1'],g:3},
 {k:'honghoang',name:'Hồng hoàng',on:'t3',near:['t2'],g:3,s:[7,15]},
 {k:'cu',name:'Cú',on:'t3',near:['y1'],g:3,s:[7,15]},
 {k:'gau',name:'Gấu',on:'t3',near:['g1'],g:3,s:[7,15]},
 {k:'ho',name:'Hổ',on:'t3',near:['b'],g:3,s:[8,16]},
 {k:'ocsen',name:'Ốc sên',on:'g1',near:['t1'],g:1},
 {k:'nhim',name:'Nhím',on:'g1',near:['y1','t1'],g:2},
 {k:'saola',name:'Sao la',on:'g1',near:['t2','b'],g:2},
 {k:'de',name:'Dê núi',on:'g2',near:['g1'],g:2,s:[4,8,13]},
 {k:'doi',name:'Dơi',on:'g2',near:['t1'],g:2,s:[4,9,15]},
 {k:'vooc',name:'Voọc',on:'g2',near:['g1','t1'],g:3,s:[5,11]},
 {k:'bang',name:'Đại bàng',on:'g3',near:['b'],g:3,s:[9,18]},
 {k:'meo',name:'Mèo',on:'r',near:['y1'],g:1},
 {k:'se',name:'Chim sẻ',on:'r',near:['t1'],g:1},
 {k:'cho',name:'Chó',on:'r',near:['g1','t1'],g:2},
 {k:'cao',name:'Cáo',on:'r',near:['y1','t1','b'],g:3,s:[5,11]}];
const TL_GDIEM={1:[2,5,8],2:[3,7,12],3:[6,13]};
TL_GON.forEach(a=>{ a.s=a.s||TL_GDIEM[a.g]; a.gon=true; TL_ANIMALS.push(a); });
TL_ANIMALS.forEach((a,i)=>{ a.id=i; });
const tlXa=c=>c==='a'?'ô có thú':TL_KIND[c];
/* linh thú (theo truyện dân gian Việt Nam): đủ 1 đàn thì mời được 1 con, mỗi người 1 con, đứng trên ô đúng loại cảnh.
   Mỗi con tính điểm một kiểu, chấm khi hết ván. Trên bàn, linh thú số i được ghi là 100+i. */
const TL_LINH=[
 {k:'rong',name:'Rồng Mưa',on:'b',d:'2 điểm cho mỗi ô Nước kề Ruộng'},
 {k:'nghe',name:'Nghê Đá',on:'r',d:'3 điểm cho mỗi Nhà, kể cả nhà Nghê đứng'},
 {k:'ruavang',name:'Rùa Vàng',on:'b',d:'3 điểm cho mỗi loại cảnh khác nhau kề Rùa Vàng'},
 {k:'lac',name:'Chim Lạc',on:'g2',d:'5 điểm cho mỗi Núi, Cây hoặc Ruộng cao 3'},
 {k:'phuong',name:'Phượng Hoàng',on:'t2',d:'2 điểm cho mỗi loài thú khác nhau đã về ở'},
 {k:'chep',name:'Cá Chép',on:'b',d:'3 điểm cho mỗi ô Nước Cá Chép bơi được tính từ đầu nguồn'},
 {k:'coc',name:'Cóc Tía',on:'y1',d:'3 điểm cho mỗi giọt sương bạn còn giữ'},
 {k:'thongoc',name:'Thỏ Ngọc',on:'t1',d:'3 điểm cho mỗi ô kề có thú ở'},
 {k:'lan',name:'Kỳ Lân',on:'g1',d:'4 điểm cho mỗi thẻ thú đã đủ đàn'},
 {k:'trauvang',name:'Trâu Vàng',on:'y1',d:'2 điểm cho mỗi Ruộng'}];
TL_LINH.forEach((a,i)=>{ a.id=i; });
const tlCon=a=>a>=100?TL_LINH[a-100]:TL_ANIMALS[a];
const TL_MUA=['Xuân','Hạ','Thu','Đông'];
/* thẻ mùa (Phần 2): mỗi mùa lật sẵn 1 trong 3 thẻ, chấm điểm khi hết mùa đó */
const TL_SEASONS=[
 {m:0,name:'Hội làng',d:'2 điểm cho mỗi Nhà'},
 {m:0,name:'Chồi non',d:'2 điểm cho mỗi Cây cao 1'},
 {m:0,name:'Mưa bụi',d:'1 điểm cho mỗi ô Nước'},
 {m:1,name:'Bóng mát',d:'2 điểm cho mỗi Cây cao từ 2'},
 {m:1,name:'Nước về đồng',d:'2 điểm cho mỗi Ruộng kề Nước'},
 {m:1,name:'Tắm suối',d:'2 điểm cho mỗi thú đứng trên Nước hoặc kề Nước'},
 {m:2,name:'Mùa vàng',d:'2 điểm cho mỗi Ruộng cao từ 2'},
 {m:2,name:'Rừng thay lá',d:'2 điểm cho mỗi Cây kề Núi'},
 {m:2,name:'Trăng rằm',d:'2 điểm cho mỗi thú đã về ở'},
 {m:3,name:'Tuyết đỉnh núi',d:'4 điểm cho mỗi Núi cao 3'},
 {m:3,name:'Quây quần',d:'3 điểm cho mỗi thú đứng trên Nhà hoặc kề Nhà'},
 {m:3,name:'Đủ sắc',d:'2 điểm cho mỗi ô có ít nhất 4 loại cảnh khác nhau ở quanh'}];
TL_SEASONS.forEach((s,i)=>{ s.id=i; });
/* gon: Bản Gọn, không có giọt sương, linh thú, thẻ mùa */
const TL_MODES={gon:{mode:'gon',mua:false,gon:true,name:'Bản Gọn'},base:{mode:'base',mua:false,name:'Phần 1 · Cơ bản'},full:{mode:'full',mua:true,name:'Phần 2 · Bốn Mùa'}};

const TL=(()=>{
  /* bảng: 5 cột 4-5-6-5-4 ô. Ô viết "cột,hàng" */
  const NN=[4,5,6,5,4], OFF=[1,.5,0,.5,1], KEYS=[];
  NN.forEach((n,c)=>{ for(let r=0;r<n;r++) KEYS.push(c+','+r); });
  const SRC='0,0', MOUTH='4,3';           // đầu nguồn, cửa sông
  const xy=k=>{ const [c,r]=k.split(',').map(Number); return [c, r+OFF[c]]; };   // hàng tính theo nửa ô
  const NB={}; KEYS.forEach(k=>{ const [c,y]=xy(k); NB[k]=KEYS.filter(j=>{ const [d,z]=xy(j), dc=Math.abs(c-d), dy=Math.abs(y-z); return (dc===0&&dy===1)||(dc===1&&dy===.5); }); });
  const ROUNDS=12, PER=3, HAND=3, RAFTS=5, MARKET=4, DEWMAX=5;
  const A=TL_ANIMALS;
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  /* mã cảnh của 1 chồng */
  function codeOf(s){ const L=s.length; if(!L) return null; const t=s[L-1]; return t==='b'?'b':t==='r'?'r':t==='v'?'t'+L:t+L; }
  const code=c=>c?codeOf(c.st):null;
  function stackOK(s,t){ const L=s.length; if(!L) return t!=='r'; const p=s[L-1];
    if(t==='g'||t==='y') return p===t&&L<3;
    if(t==='n') return p==='n'&&L<2;
    if(t==='v') return p==='n';
    if(t==='r') return L===1&&(p==='n'||p==='g');
    return false; }
  const canPlace=(P,k,t)=>{ const c=P.board[k]; return !!c&&c.a==null&&stackOK(c.st,t); };
  const legal=(P,t)=>KEYS.filter(k=>canPlace(P,k,t));
  const fits=(cd,need)=>!!cd&&cd[0]===need[0]&&(+(cd[1]||1))>=(+(need[1]||1));
  /* ô c có đúng yêu cầu q không: cảnh, hoặc a = đang có thú, o = còn trống */
  const hop=(c,q)=>q==='a'?c.a!=null:q==='o'?!c.st.length:fits(code(c),q.length>1||q==='b'||q==='r'?q:q+'1');
  /* các ô kề có đủ yêu cầu không, mỗi yêu cầu dùng một ô riêng */
  function nearOK(cs,need,i,used){ if(i>=need.length) return true; for(let j=0;j<cs.length;j++) if(!(used>>j&1)&&hop(cs[j],need[i])&&nearOK(cs,need,i+1,used|1<<j)) return true; return false; }
  const spotOK=(P,k,a)=>{ const c=P.board[k]; return c.a==null&&fits(code(c),a.on)&&nearOK(NB[k].map(x=>P.board[x]),a.near,0,0)&&!(a.xa&&NB[k].some(x=>hop(P.board[x],a.xa))); };
  function spotsFor(P,hi){ const h=P.hand[hi]; if(!h||h.n>=A[h.id].s.length) return []; return KEYS.filter(k=>spotOK(P,k,A[h.id])); }
  /* vì sao thẻ này chưa có chỗ: đếm ô đứng được nhưng thiếu ô kề */
  function why(P,hi){ const a=A[P.hand[hi].id]; const st=KEYS.filter(k=>P.board[k].a==null&&fits(code(P.board[k]),a.on)); return !st.length?'on':a.xa&&st.some(k=>nearOK(NB[k].map(x=>P.board[x]),a.near,0,0))?'xa':'near'; }
  function groups(P,ch){ const seen={}, out=[]; KEYS.forEach(k=>{ const c=code(P.board[k]); if(seen[k]||!c||c[0]!==ch) return; const g=[], q=[k]; seen[k]=1; while(q.length){ const x=q.pop(); g.push(x); NB[x].forEach(y=>{ const d=code(P.board[y]); if(!seen[y]&&d&&d[0]===ch){ seen[y]=1; q.push(y); } }); } out.push(g); }); return out; }
  const kindsAround=(P,k)=>{ const s=new Set(); NB[k].forEach(x=>{ const c=code(P.board[x]); if(c&&c[0]!=='n') s.add(c[0]); }); return s; };
  /* ---- tính điểm. cells: điểm từng ô để giao diện chỉ rõ điểm từ đâu ---- */
  const TREE=[0,1,3,6], HOUSE=[0,0,2,4,7], FIELD=[0,1,3,5];   // FIELD: Bản Gọn, điểm theo độ cao ruộng
  function score(P){ const o={suoi:0,rung:0,nui:0,ruong:0,nha:0,vat:0,linh:0,mua:0,suong:0}, B=P.board;
    KEYS.forEach(k=>{ const cd=code(B[k]); if(!cd) return;
      if(cd[0]==='t') o.rung+=TREE[+cd[1]]+(!P.gon&&NB[k].some(x=>code(B[x])==='b')?1:0);
      else if(cd==='r'){ const s=kindsAround(P,k); s.delete('r'); o.nha+=HOUSE[s.size]; }
      else if(cd[0]==='y'&&P.gon) o.ruong+=FIELD[+cd[1]];
      else if(cd[0]==='y') NB[k].forEach(x=>{ const d=code(B[x]); if(x>k&&d&&d[0]==='y'&&Math.abs(+d[1]-+cd[1])===1) o.ruong+=3; }); });
    groups(P,'g').forEach(g=>{ if(g.length>=2) o.nui+=g.length*Math.max(...g.map(k=>+code(B[k])[1])); });
    groups(P,'b').forEach(g=>{ if(g.includes(SRC)){ o.suoi+=2*g.length; if(g.includes(MOUTH)) o.suoi+=5; } });
    P.hand.concat(P.done).forEach(h=>{ if(h.n>0) o.vat+=A[h.id].s[h.n-1]; });
    o.linh=linhScore(P,P.linh);
    o.mua=(P.mua||[]).reduce((a,b)=>a+(b||0),0); o.suong=P.dew||0;
    o.total=o.suoi+o.rung+o.nui+o.ruong+o.nha+o.vat+o.linh+o.mua+o.suong; return o; }
  /* điểm riêng của từng linh thú, w = {id,hex} */
  function linhScore(P,w){ if(!w) return 0; const B=P.board, C=k=>code(B[k])||'', n=f=>KEYS.filter(f).length, near=(k,ch)=>NB[k].some(x=>C(x)[0]===ch);
    switch(TL_LINH[w.id].k){
      case 'rong': return 2*n(k=>C(k)==='b'&&near(k,'y'));
      case 'nghe': return 3*n(k=>C(k)==='r');
      case 'ruavang': return 3*kindsAround(P,w.hex).size;
      case 'lac': return 5*n(k=>C(k)[1]==='3');
      case 'phuong': return 2*new Set(KEYS.map(k=>B[k].a).filter(a=>a!=null&&a<100)).size;
      case 'chep': return 3*boi(P,w.hex);
      case 'coc': return 3*(P.dew||0);
      case 'thongoc': return 3*NB[w.hex].filter(x=>B[x].a!=null).length;
      case 'lan': return 4*P.done.length;
      case 'trauvang': return 2*n(k=>C(k)[0]==='y'); }
    return 0; }
  /* số ô nước phải bơi qua (đường ngắn nhất) từ đầu nguồn tới ô k, không nối thì 0 */
  function boi(P,k){ if(code(P.board[SRC])!=='b') return 0; const D={[SRC]:0}, q=[SRC]; while(q.length){ const x=q.shift(); if(x===k) return D[x]; NB[x].forEach(y=>{ if(!(y in D)&&code(P.board[y])==='b'){ D[y]=D[x]+1; q.push(y); } }); } return 0; }
  const linhSpots=(P,id)=>KEYS.filter(k=>P.board[k].a==null&&fits(code(P.board[k]),TL_LINH[id].on));
  /* vì sao chưa mời được: '' = được */
  const linhWhy=(S,P)=>P.linh?'co':!P.done.length?'dan':!S.linh.length?'het':S.took?'':'be';
  function seasonScore(P,id){ const B=P.board, C=k=>code(B[k])||'', n=f=>KEYS.filter(f).length, near=(k,ch)=>NB[k].some(x=>C(x)[0]===ch);
    switch(id){
      case 0: return 2*n(k=>C(k)==='r');
      case 1: return 2*n(k=>C(k)==='t1');
      case 2: return n(k=>C(k)==='b');
      case 3: return 2*n(k=>C(k)[0]==='t'&&+C(k)[1]>=2);
      case 4: return 2*n(k=>C(k)[0]==='y'&&near(k,'b'));
      case 5: return 2*n(k=>B[k].a!=null&&(C(k)==='b'||near(k,'b')));
      case 6: return 2*n(k=>C(k)[0]==='y'&&+C(k)[1]>=2);
      case 7: return 2*n(k=>C(k)[0]==='t'&&near(k,'g'));
      case 8: return 2*n(k=>B[k].a!=null);
      case 9: return 4*n(k=>C(k)==='g3');
      case 10: return 3*n(k=>B[k].a!=null&&(C(k)==='r'||near(k,'r')));
      case 11: return 2*n(k=>kindsAround(P,k).size>=4); }
    return 0; }
  const pets=P=>KEYS.filter(k=>P.board[k].a!=null).length;
  const season=r=>Math.min(3,Math.floor((r-1)/PER));
  /* ---- khởi tạo ---- */
  function newGame(seats,t){
    let mode=(typeof Table!=='undefined'&&Table.opt&&Table.opt('mode'))||'base'; if(!TL_MODES[mode]) mode='base';
    const N=seats.length, bag=[]; TL_COL.forEach(x=>{ for(let i=0;i<TL_BAG.each[x]*N+TL_BAG.base[x];i++) bag.push(x); }); shuffle(bag);
    const ids=A.filter(a=>!!a.gon===!!TL_MODES[mode].gon).map(a=>a.id), deck=shuffle(N>2?ids.concat(shuffle(ids.slice()).slice(0,16)):ids).map(id=>({id}));
    const mkP=()=>{ const b={}; KEYS.forEach(k=>{ b[k]={st:[],a:null}; }); return Object.assign({board:b,hand:[],done:[],dew:0,mua:[],linh:null},TL_MODES[mode].gon?{gon:true}:{}); };
    const S={v:4, opt:Object.assign({},TL_MODES[mode]), seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map(mkP), bag, rafts:[], river:[], deck, linh:TL_MODES[mode].gon?[]:shuffle(TL_LINH.map(a=>a.id)).slice(0,N+2).sort((a,b)=>a-b), mua:[], turn:0, first:0, took:false, tray:[], tookCard:false, hist:[], phase:'play', winner:-1, winners:[], round:1, log:[], turnAt:t, turns:0, fx:null, seq:0};
    if(S.opt.mua) for(let m=0;m<4;m++) S.mua.push(shuffle(TL_SEASONS.filter(s=>s.m===m).map(s=>s.id))[0]);
    S.first=S.turn=Math.floor(Math.random()*N);
    while(S.rafts.length<RAFTS) S.rafts.push({p:drawN(S,3),d:0}); while(S.river.length<MARKET&&S.deck.length) S.river.push(S.deck.pop());
    S.log.unshift('Bắt đầu, '+nm(S,S.turn)+' đi trước.'); return S; }
  function drawN(S,n){ const o=[]; while(o.length<n&&S.bag.length) o.push(S.bag.pop()); return o; }
  const nm=(S,i)=>S.seats[i].name;
  const canCard=(S,P)=>!S.tookCard&&P.hand.length<HAND&&S.river.length>0;
  const canSwap=(S,P)=>!S.tookCard&&P.dew>0&&S.river.length>0&&S.deck.length>0;
  const canDew=(S,P)=>S.took&&S.tray.length>0&&P.dew>0;
  const fx=(S,o)=>{ S.seq++; S.fx=Object.assign({n:S.seq,seat:S.turn},o); };
  const log=(S,x)=>{ S.log.unshift(x); if(S.log.length>40) S.log.length=40; };
  /* lưu để hoàn tác trong lượt (chỉ các bước không lật thông tin mới) */
  function keep(S,P){ S.hist.push(JSON.stringify([P,S.tray,S.took,S.rafts,S.linh])); }
  function endTurn(S,t){
    const i=S.rafts.findIndex(r=>!r); if(i>=0){ S.rafts.splice(i,1); S.rafts.unshift({p:drawN(S,3),d:0}); }
    if(!S.opt.gon&&i!==RAFTS-1){ const l=S.rafts[RAFTS-1]; l.d=Math.min(3,l.d+1); }          // bè cuối dòng nằm lại: thêm 1 giọt sương
    const n=S.seats.length, nxt=(S.turn+1)%n, was=S.round;
    S.took=false; S.tray=[]; S.tookCard=false; S.hist=[]; S.turnAt=t; S.turns++;
    if(nxt===S.first){
      if(was%PER===0){ const m=season(was); if(S.opt.mua){ S.P.forEach(P=>P.mua.push(seasonScore(P,S.mua[m]))); log(S,'Hết mùa '+TL_MUA[m]+', chấm thẻ "'+TL_SEASONS[S.mua[m]].name+'".'); } else if(m<3&&!S.opt.gon) log(S,'Sang mùa '+TL_MUA[m+1]+'.'); }
      if(was>=ROUNDS){ finish(S); return; }
      S.round++; }
    S.turn=nxt; }
  function finish(S){ const R=S.P.map((P,i)=>({i,s:score(P).total,p:pets(P)})).sort((a,b)=>b.s-a.s||b.p-a.p);
    S.winners=R.filter(r=>r.s===R[0].s&&r.p===R[0].p).map(r=>r.i); S.phase='over'; S.winner=S.winners[0];
    log(S,S.winners.length>1?S.winners.map(i=>nm(S,i)).join(' và ')+' hòa nhau với '+R[0].s+' điểm!':nm(S,S.winner)+' thắng với '+R[0].s+' điểm!'); }
  /* ---- hành động ---- */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat!==S.turn) return false; const P=S.P[seat], who=nm(S,seat);
    switch(a.t){
      case 'take': { const i=a.slot; if(S.took||!Number.isInteger(i)||!S.rafts[i]) return false; keep(S,P);
        const r=S.rafts[i]; S.tray=r.p.slice(); P.dew=Math.min(DEWMAX,P.dew+r.d); S.rafts[i]=null; S.took=true; fx(S,{t:'take',slot:i,d:r.d});
        log(S,who+' vớt một bè'+(r.d?' và '+r.d+' giọt sương':'')+'.'); return true; }
      case 'place': { const i=a.i,k=a.hex; if(!S.took||!Number.isInteger(i)||!S.tray[i]||!P.board[k]||!canPlace(P,k,S.tray[i])) return false; keep(S,P);
        const c=S.tray.splice(i,1)[0]; P.board[k].st.push(c); fx(S,{t:'place',hex:k,c}); return true; }
      case 'dew': { const i=a.i; if(!canDew(S,P)||!Number.isInteger(i)||!S.tray[i]||TL_COL.indexOf(a.c)<0||a.c===S.tray[i]) return false; keep(S,P);
        P.dew--; S.tray[i]=a.c; fx(S,{t:'dew',i,c:a.c}); log(S,who+' dùng sương đổi một mảnh thành '+TL_CN[a.c]+'.'); return true; }
      case 'drop': { if(!S.took||!S.tray.length||S.tray.some(x=>legal(P,x).length)) return false; if(P.dew>0&&!a.force&&TL_COL.some(c=>legal(P,c).length)) return false;
        keep(S,P); log(S,who+' hết chỗ đặt, bỏ '+S.tray.length+' mảnh.'); S.tray=[]; fx(S,{t:'drop'}); return true; }
      case 'card': { const j=a.i; if(!canCard(S,P)||!Number.isInteger(j)||!S.river[j]) return false; const cd=S.river[j];
        P.hand.push({id:cd.id,n:0}); if(S.deck.length) S.river[j]=S.deck.pop(); else S.river.splice(j,1); S.tookCard=true; S.hist=[]; fx(S,{t:'card',id:cd.id,i:j}); log(S,who+' nhận thẻ '+A[cd.id].name+'.'); return true; }
      case 'swap': { if(!canSwap(S,P)) return false; P.dew--; const old=S.river; S.river=[]; while(S.river.length<MARKET&&S.deck.length) S.river.push(S.deck.pop());
        S.deck=shuffle(old).concat(S.deck); while(S.river.length<MARKET&&S.deck.length) S.river.push(S.deck.pop()); S.hist=[]; fx(S,{t:'swap'}); log(S,who+' dùng sương đổi hàng thẻ thú.'); return true; }
      case 'pet': { const h=P.hand[a.h]; if(!S.took||!h||spotsFor(P,a.h).indexOf(a.hex)<0) return false; keep(S,P); const c=A[h.id];
        P.board[a.hex].a=h.id; h.n++; const g=c.s[h.n-1]-(h.n>1?c.s[h.n-2]:0); fx(S,{t:'pet',hex:a.hex,id:h.id,g}); log(S,who+' mời '+c.name+' về ở (+'+g+').');
        if(h.n>=c.s.length){ P.hand.splice(a.h,1); P.done.push(h); } return true; }
      case 'linh': { const j=S.linh.indexOf(a.id); if(linhWhy(S,P)||j<0||linhSpots(P,a.id).indexOf(a.hex)<0) return false; keep(S,P); S.linh.splice(j,1);
        P.linh={id:a.id,hex:a.hex}; P.board[a.hex].a=100+a.id; const g=linhScore(P,P.linh); fx(S,{t:'pet',hex:a.hex,id:100+a.id,g}); log(S,who+' mời được linh thú '+TL_LINH[a.id].name+'!'); return true; }
      case 'undo': { if(!S.hist.length) return false; const [p,tr,tk,rf,ln]=JSON.parse(S.hist.pop()); S.linh=ln; S.P[seat]=p; S.tray=tr; S.took=tk; S.rafts=rf; fx(S,{t:'undo'}); return true; }
      case 'end': if(!S.took||S.tray.length) return false; endTurn(S,t); return true; }
    return false; }
  const whoActs=S=>S.phase==='play'?[S.turn]:[];
  const tick=()=>false;
  /* ---- máy chơi: thử đặt rồi chấm điểm bảng + tiềm năng của thẻ đang giữ ---- */
  const grow=(st,cd)=>{ const g=TL_CODESTACK[cd]; if(fits(codeOf(st),cd)) return 1; if(cd==='r'&&st.length===1&&(st[0]==='n'||st[0]==='g')) return .55; if(st.length>g.length) return 0; for(let i=0;i<st.length;i++) if(st[i]!==g[i]) return 0; if(st.length===g.length) return 0; return [.62,.4,.22][g.length-st.length-1]||.15; };
  function cardPot(P,a,left){ const v=[]; KEYS.forEach(k=>{ const c=P.board[k]; if(c.a!=null) return; let m=grow(c.st,a.on); if(!m) return; const ns=NB[k].map(x=>P.board[x]), used=[]; if(a.xa){ if(ns.some(n=>hop(n,a.xa))) return; m*=.85; } 
      for(const q of a.near){ let b=0,bi=-1; ns.forEach((n,i)=>{ if(used[i]) return; const g=q==='a'?(n.a!=null?1:.35):q==='o'?(n.st.length?0:.7):n.a!=null?(hop(n,q)?1:0):grow(n.st,q); if(g>b){ b=g; bi=i; } }); if(bi<0){ m=0; break; } used[bi]=1; m*=b; } if(m) v.push(m); });
    v.sort((x,y)=>y-x); return v.slice(0,left); }
  function evalP(S,P,w){ let v=score(P).total-(P.dew||0)+(P.dew||0)*1.6; const left=(ROUNDS-S.round)/ROUNDS;
    P.hand.forEach(h=>{ const a=A[h.id], pot=cardPot(P,a,a.s.length-h.n); pot.forEach((p,i)=>{ const g=a.s[h.n+i]-(h.n+i?a.s[h.n+i-1]:0); v+=g*(p===1?.95:p*(.35+.6*left))*w; }); });
    KEYS.forEach(k=>{ const s=P.board[k].st, c=codeOf(s); if(!s.length) v+=.7*left; else if(c[0]==='n') v+=1.6*s.length*left; else if(c==='g1') v+=.8*left; });
    if(S.opt.mua) for(let m=season(S.round);m<4;m++) v+=seasonScore(P,S.mua[m])*(m===season(S.round)?.8:.5);
    return v; }
  const cp=P=>({board:Object.fromEntries(KEYS.map(k=>[k,{st:P.board[k].st.slice(),a:P.board[k].a}])),hand:P.hand.map(h=>({id:h.id,n:h.n})),done:P.done,dew:P.dew,mua:P.mua,linh:P.linh,gon:P.gon});
  function bestPlace(S,P,tray,w,rnd){ let b=null,bv=-1e9; const seen={}; tray.forEach((c,i)=>{ if(seen[c]) return; seen[c]=1; legal(P,c).forEach(k=>{ const st=P.board[k].st; st.push(c); const v=evalP(S,P,w)+Math.random()*rnd; st.pop(); if(v>bv){ bv=v; b={i,hex:k,v}; } }); }); return b; }
  function botAction(S,seat,t){ if(S.phase!=='play'||S.turn!==seat) return null; const P=S.P[seat], lvl=S.seats[seat].lvl||'med', w=lvl==='easy'?.3:lvl==='hard'?1:.8, rnd=lvl==='easy'?6:lvl==='hard'?.05:2;
    if(!S.took){ let bi=-1,bv=-1e9; S.rafts.forEach((r,i)=>{ if(!r) return; const Q=cp(P), tr=r.p.slice(); let v=evalP(S,Q,w); while(tr.length){ const b=bestPlace(S,Q,tr,w,0); if(!b) break; Q.board[b.hex].st.push(tr[b.i]); tr.splice(b.i,1); v=b.v; } v+=r.d*1.5+Math.random()*rnd; if(v>bv){ bv=v; bi=i; } }); return bi<0?null:{t:'take',slot:bi}; }
    if(S.tray.length){ const b=bestPlace(S,P,S.tray,w,rnd); if(b) return {t:'place',i:b.i,hex:b.hex};
      if(P.dew>0){ for(const c of ['v','b','g','y','n','r']) if(c!==S.tray[0]&&legal(P,c).length) return {t:'dew',i:0,c}; } return {t:'drop',force:1}; }
    /* thả thú: chọn ô ít làm mất tiềm năng nhất */
    { let ba=null,bv=-1e9; const last=S.round>=ROUNDS; P.hand.forEach((h,hi)=>spotsFor(P,hi).forEach(k=>{ const Q=cp(P); Q.board[k].a=h.id; Q.hand[hi].n++; const v=evalP(S,Q,w)+(lvl==='easy'?Math.random()*3:0); if(v>bv){ bv=v; ba={t:'pet',h:hi,hex:k}; } })); if(ba&&(last||bv>evalP(S,P,w)-1.2||lvl==='easy')) return ba; }
    if(!linhWhy(S,P)){ let ba=null,bv=lvl==='easy'?1:S.round>=ROUNDS?.5:9-6*S.round/ROUNDS; const v0=evalP(S,P,w); S.linh.forEach(id=>linhSpots(P,id).forEach(k=>{ const Q=cp(P); Q.board[k].a=100+id; Q.linh={id,hex:k}; const v=evalP(S,Q,w)-v0+Math.random()*(lvl==='easy'?6:.2); if(v>bv){ bv=v; ba={t:'linh',id,hex:k}; } })); if(ba) return ba; }
    if(canCard(S,P)&&S.round<ROUNDS){ let bi=-1,bv=0; S.river.forEach((cd,i)=>{ if(P.hand.some(h=>h.id===cd.id)) return; const Q=cp(P); Q.hand.push({id:cd.id,n:0}); const v=evalP(S,Q,1)-evalP(S,P,1)+Math.random()*(lvl==='easy'?4:.3); if(v>bv){ bv=v; bi=i; } }); const thr=S.round>9&&lvl!=='easy'?2.5:.4; if(bi>=0&&bv>thr) return {t:'card',i:bi}; }
    return {t:'end'}; }
  function timeoutAction(S,seat,t){ return botAction(S,seat,t)||{t:'end'}; }
  return {KEYS,NB,NN,OFF,SRC,MOUTH,ROUNDS,PER,HAND,MARKET,DEWMAX,code,codeOf,stackOK,canPlace,legal,fits,spotOK,spotsFor,why,score,linhScore,linhSpots,linhWhy,boi,seasonScore,groups,kindsAround,season,pets,hop,newGame,apply,whoActs,tick,botAction,timeoutAction,canCard,canSwap,canDew};
})();
