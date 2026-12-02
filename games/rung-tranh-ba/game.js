/* ===================== RỪNG TRANH BÁ — LUẬT CHƠI + MÁY (game chiến tranh bất đối xứng, 4 phe) =====================
   Bản đồ 12 khoảng trống nối bằng đường mòn. Mỗi phe một cách chơi riêng, thắng khi đạt 30 điểm
   (hoặc hoàn thành lá Thống trị). Phần luật theo sách luật gốc của bản Việt hoá. */
const RT=(()=>{
const FNAME=['Đế Chế Mèo','Triều Đại Chim','Liên Minh Rừng','Kẻ Lang Thang'];
const FSHORT=['Mèo','Chim','Liên Minh','Lang Thang'];
const FCOL=['#d9822b','#3a77c4','#4f9a45','#8d8d94'];
const SUITN={f:'Cáo',r:'Thỏ',m:'Chuột',b:'Chim'};
// khoảng trống (id 1..12 = chỉ số 0..11)
const CL=[
 {s:'f',sl:1,ru:0,adj:[1,3,4],x:57,y:49},   {s:'r',sl:2,ru:0,adj:[0,2],x:313,y:40},
 {s:'m',sl:2,ru:0,adj:[1,3,7],x:501,y:95},  {s:'r',sl:2,ru:1,adj:[0,2,5],x:234,y:128},
 {s:'m',sl:2,ru:0,adj:[0,5,8],x:63,y:175},  {s:'f',sl:2,ru:1,adj:[3,4,6,8,10],x:186,y:248},
 {s:'m',sl:3,ru:1,adj:[5,7,11],x:367,y:212},{s:'f',sl:2,ru:1,adj:[2,6,11],x:518,y:225},
 {s:'r',sl:1,ru:0,adj:[4,5,9],x:64,y:365},  {s:'f',sl:2,ru:0,adj:[8,10],x:210,y:392},
 {s:'m',sl:2,ru:0,adj:[5,9,11],x:330,y:345},{s:'r',sl:1,ru:0,adj:[6,7,10],x:478,y:388}];
const CORN=[0,2,8,11], OPP={0:11,11:0,2:8,8:2};
// 7 khu rừng: vòng các khoảng trống bao quanh
const FOR=[[0,1,2,3],[0,3,5,4],[2,7,6,5,3],[4,5,8],[6,11,10,5],[6,7,11],[8,5,10,9]];
const FPOS=[[185,82],[130,150],[385,150],[135,262],[322,288],[460,300],[270,330]];
const IVP={boot:1,bag:1,crossbow:1,hammer:2,sword:2,tea:2,coins:3};
const ITN={boot:'Giày',bag:'Túi',crossbow:'Nỏ',hammer:'Búa',sword:'Kiếm',tea:'Trà',coins:'Xu',torch:'Đuốc'};
// ---- 54 lá bài ----
function mkDeck(){ const D=[]; let id=0;
  const add=(s,nm,cost,k,o)=>D.push(Object.assign({id:id++,s,nm,cost:cost||[],k},o||{}));
  const it=(s,nm,cost,item)=>add(s,nm,cost,'item',{item,vp:IVP[item]});
  const ef=(s,nm,cost,e)=>add(s,nm,cost,'eff',{e});
  const fav=(s,nm)=>add(s,nm,[s,s,s],'fav');
  for(let i=0;i<2;i++) add('b','Phục kích',[],'amb');
  add('b','Thống trị',[],'dom');
  it('b','Biệt đội chạy',['r'],'boot'); it('b','Nỏ gỗ',['f'],'crossbow'); it('b','Túi lang thang',['m'],'bag'); it('b','Lái buôn vũ khí',['f','f'],'sword');
  for(let i=0;i<2;i++){ ef('b','Giáp sắt',['f'],'armor'); ef('b','Chiến thuật tàn bạo',['f','f'],'brutal'); ef('b','Đặc công',['m'],'sapper'); }
  ef('b','Sắc phong hoàng gia',['a','a','a','a'],'royal');
  add('f','Phục kích',[],'amb'); add('f','Thống trị',[],'dom'); fav('f','Ân huệ loài Cáo');
  it('f','Đồ du lịch',['r'],'boot'); it('f','Tống tiền bảo kê',['r','r'],'coins'); it('f','Cái đe',['f'],'hammer'); it('f','Ba lô cũ',['m'],'bag');
  it('f','Thép loài Cáo',['f','f'],'sword'); it('f','Trà rễ cây',['m'],'tea');
  for(let i=0;i<2;i++) ef('f','Chặn đường',['m','m','m'],'stand');
  for(let i=0;i<3;i++) ef('f','Thu thuế',['r','f','m'],'tax');
  add('m','Phục kích',[],'amb'); add('m','Thống trị',[],'dom'); fav('m','Ân huệ loài Chuột');
  it('m','Đồ du lịch',['r'],'boot'); it('m','Đầu tư',['r','r'],'coins'); it('m','Nỏ',['f'],'crossbow'); it('m','Chuột trong bao',['m'],'bag');
  it('m','Thanh kiếm',['f','f'],'sword'); it('m','Trà rễ cây',['m'],'tea');
  for(let i=0;i<2;i++){ ef('m','Giải mã',['m'],'code'); ef('m','Đội do thám',['m','m'],'scout'); }
  add('r','Phục kích',[],'amb'); add('r','Thống trị',[],'dom'); fav('r','Ân huệ loài Thỏ');
  it('r','Thăm bạn bè',['r'],'boot'); it('r','Bán bánh',['r','r'],'coins'); it('r','Đường buôn lậu',['m'],'bag'); it('r','Trà rễ cây',['m'],'tea');
  for(let i=0;i<2;i++){ ef('r','Hang chỉ huy',['r','r'],'warren'); ef('r','Thợ giày',['r','r'],'cobbler'); ef('r','Ngân hàng hang',['r','r'],'bank'); }
  return D; }
const EFN={armor:'Giáp sắt: khi đánh nhau, bỏ lá này để bỏ qua mọi sát thương xúc xắc.',brutal:'Tàn bạo: khi tấn công, thêm 1 sát thương; đối thủ được 1 điểm.',sapper:'Đặc công: khi phòng thủ, bỏ lá này để gây thêm 1 sát thương.',royal:'Sắc phong: đầu lượt, bỏ lá này để được 1 điểm mỗi khoảng trống bạn cai trị.',stand:'Chặn đường: đầu lượt, lấy ngẫu nhiên 1 lá của người khác; họ được 1 điểm.',tax:'Thu thuế: 1 lần/lượt ban ngày, bỏ 1 lính của bạn để rút 1 lá.',code:'Giải mã: 1 lần/lượt ban ngày, xem bài trên tay một người.',scout:'Do thám: khi tấn công, không ai chơi Phục kích với bạn.',warren:'Hang chỉ huy: đầu ban ngày được mở 1 trận chiến.',cobbler:'Thợ giày: đầu buổi tối được đi 1 lần.',bank:'Ngân hàng hang: đầu lượt, bạn và 1 người khác rút 1 lá.'};
// ---- trợ giúp chung ----
const R=n=>Math.floor(Math.random()*n);
function shuf(a){ for(let i=a.length-1;i>0;i--){ const j=R(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function mkC(){ return {w:[0,0,0],b:[],wd:0,k:0,sy:0}; }
const sumA=a=>a.reduce((x,y)=>x+y,0);
function log(S,m){ S.log.unshift(m); if(S.log.length>40) S.log.length=40; }
function cnt(c,code){ return c.b.filter(x=>x===code).length; }
const BLD=['M:S','M:W','M:R','E:r','A:f','A:r','A:m'];
const bOf=(c,f)=>c.b.filter(x=>x[0]==='MEA'[f]&&x[1]===':').length;
function onMap(S,f,what){ let n=0; S.C.forEach(c=>{ if(what==='w') n+=c.w[f]; else if(what==='b') n+=bOf(c,f); else if(what==='wd') n+=c.wd; else if(what==='sy') n+=c.sy; else n+=cnt(c,what); }); return n; }
function str(S,i,f){ if(f>2) return 0; const c=S.C[i]; return c.w[f]+bOf(c,f); }
function ruler(S,i){ let best=0,who=-1,tie=false; const a=[0,1,2].map(f=>str(S,i,f)); const m=Math.max(...a); if(m<=0) return -1;
  const top=[0,1,2].filter(f=>a[f]===m); if(top.length===1) return top[0]; if(top.indexOf(1)>=0 && S.seatOf[1]>=0) return 1; return -1; }
function has(S,i,f){ const c=S.C[i]; if(f===3) return S.F[3].loc===i; return c.w[f]>0||bOf(c,f)>0||(f===0&&(c.wd>0||S.keep===i))||(f===2&&c.sy>0); }
function open(S,i){ return CL[i].sl-S.C[i].b.length; }
function canPlace(S,i,f){ return f===0||S.keep!==i; }
function enemyFacs(S,i,f){ return [0,1,2,3].filter(x=>x!==f&&S.seatOf[x]>=0&&has(S,i,x)); }
function seatF(S,f){ return S.seatOf[f]; }
function dsc(S,card){ if(card.k==='dom') S.doms.push(card); else S.disc.push(card); }
function draw(S,seat,n){ const P=S.P[seat]; for(let k=0;k<n;k++){ if(!S.deck.length){ if(!S.disc.length) return; S.deck=shuf(S.disc.splice(0)); } P.hand.push(S.deck.pop()); } }
function score(S,seat,n,why){ if(seat<0||S.phase==='over') return; const P=S.P[seat]; if(P.domOn&&n>0) return; P.vp=Math.max(0,P.vp+n); if(RT.trace){ const m=(new Error().stack.split('\n')[2]||'').trim().split(' ')[1]; const k=S.seats[seat].fac+':'+m; RT.trace[k]=(RT.trace[k]||0)+n; } if(n&&why) S.fx={n:(S.fx.n||0)+1,t:'vp',seat,v:n}; if(P.vp>=30){ S.phase='over'; S.winner=seat; log(S,'🏆 '+S.seats[seat].name+' đạt 30 điểm và thắng!'); } }
function useCard(S,seat,idx){ const c=S.P[seat].hand.splice(idx,1)[0]; dsc(S,c); return c; }
function fits(card,s){ return card.s===s||card.s==='b'; }
function handHas(S,seat,s){ return S.P[seat].hand.some(c=>fits(c,s)); }
function pickCardIdx(S,seat,s){ // lá khớp rẻ nhất (ưu tiên đúng chất, tránh Phục kích/Thống trị)
  const H=S.P[seat].hand; let b=-1,bs=99; H.forEach((c,i)=>{ if(!fits(c,s)) return; const v=(c.s===s?0:5)+(c.k==='amb'?3:0)+(c.k==='dom'?4:0)+(c.k==='item'?c.vp:0)+(c.k==='eff'?2:0); if(v<bs){ bs=v; b=i; } }); return b; }
function nPieces(S,f){ return onMap(S,f,'w')+onMap(S,f,'b'); }
// ---- cung cấp ----
const SUP={w:[25,20,10],b:[6,7,3],wd:8,sy:10};
const supW=(S,f)=>SUP.w[f]-onMap(S,f,'w');
// ---- khởi tạo ----
function newGame(seats,t){
  const n=seats.length, facs=shuf([0,1,2,3]).slice(0,n);
  const S={v:0,phase:'play',winner:-1,log:[],turnAt:t,turns:1,N:n,fx:{n:0},
    seats:seats.map((s,i)=>Object.assign({},s,{fac:facs[i]})),fac:facs,seatOf:[-1,-1,-1,-1],P:[],C:[],deck:shuf(mkDeck()),disc:[],doms:[],
    sup:{boot:2,bag:2,crossbow:1,hammer:1,sword:2,tea:2,coins:2},keep:-1,turn:0,st:'setup',pend:null,
    F:[{},{},{},{}]};
  facs.forEach((f,i)=>S.seatOf[f]=i);
  for(let i=0;i<12;i++){ const c=mkC(); if(CL[i].ru) c.b.push('X'); S.C.push(c); }
  const ri=shuf(['boot','bag','hammer','sword']); S.ruinItem={}; [3,5,6,7].forEach((c,k)=>S.ruinItem[c]=ri[k]);
  for(let i=0;i<n;i++) S.P.push({vp:0,hand:[],eff:[],effc:[],items:{},domOn:null,cu:[],used:{}});
  facs.forEach((f,i)=>{ draw(S,i,3); });
  // thứ tự cài đặt: Mèo, Chim, Liên Minh, Lang Thang
  const corner=CORN[R(4)], f0=S.seatOf[0], f1=S.seatOf[1];
  if(f0>=0){ S.keep=corner; S.F[0]={acts:0,mv:0,rec:0,todo:['S','W','R'],hos:0}; }
  if(f1>=0){ const oc=f0>=0?OPP[corner]:CORN[R(4)]; S.F[1]={dec:[[],[],[],[]],leader:'',used:[],qi:0,q:[],turmoil:0,oc,added:0};
    S.C[oc].b.push('E:r'); S.C[oc].w[1]+=6; }
  if(f0>=0){ for(let i=0;i<12;i++) if(i!==OPP[corner]) S.C[i].w[0]+=1; }
  if(S.seatOf[2]>=0){ S.F[2]={sup:[],off:0,ops:0,sy:0}; for(let k=0;k<3;k++){ if(!S.deck.length) break; S.F[2].sup.push(S.deck.pop()); } }
  if(S.seatOf[3]>=0){ S.F[3]={char:'',loc:-1,it:[],rel:[0,0,0],aid:[0,0,0],done:{f:0,r:0,m:0},qdeck:[],qv:[],iid:0,steal:0,labor:0,slipped:0}; setupQuests(S); }
  S.setupQ=[0,1,2,3].filter(f=>S.seatOf[f]>=0).filter(f=>f!==2);
  log(S,'Ván mới: '+S.seats.map((p,i)=>p.name+' = '+FNAME[p.fac]).join(', ')+'. Mọi người chọn vị trí xuất phát.');
  nextSetup(S); return S; }
const QUESTS=[['f','Gây quỹ','tea','coins'],['f','Việc vặt','tea','boot'],['f','Giúp vận chuyển','boot','bag'],['f','Sửa nhà kho','torch','hammer'],['f','Diễn thuyết','torch','tea'],
 ['r','Canh gác','torch','sword'],['r','Việc vặt','tea','boot'],['r','Diễn thuyết','torch','tea'],['r','Đuổi gấu','torch','crossbow'],['r','Đuổi cướp','sword','sword'],
 ['m','Đuổi cướp','sword','sword'],['m','Canh gác','torch','sword'],['m','Đuổi gấu','torch','crossbow'],['m','Hộ tống','boot','boot'],['m','Giúp vận chuyển','boot','bag']];
function setupQuests(S){ const F=S.F[3]; F.qdeck=shuf(QUESTS.map((q,i)=>({id:i,s:q[0],nm:q[1],a:q[2],b:q[3]}))); F.qv=[F.qdeck.pop(),F.qdeck.pop(),F.qdeck.pop()]; }
function nextSetup(S){ // chọn phe tiếp theo cần cài đặt
  while(S.setupQ.length){ const f=S.setupQ[0], seat=S.seatOf[f];
    if(f===0){ if(S.F[0].todo.length){ S.st='setupM'; S.ss=seat; S.pend=null; return; } }
    else if(f===1){ if(!S.F[1].leader){ S.st='setupE'; S.ss=seat; return; } }
    else if(f===3){ const F=S.F[3]; if(!F.char){ S.st='setupV'; S.ss=seat; return; } if(F.loc<0){ S.st='setupV2'; S.ss=seat; return; } }
    S.setupQ.shift(); }
  startGame(S); }
function startGame(S){ S.st='start'; S.turn=0; S.turns=1; beginTurn(S); }
// ---- kết nối đường đi ----
function adjC(a,b){ return CL[a].adj.indexOf(b)>=0; }
function fAdj(f,c){ return FOR[f-12].indexOf(c)>=0; }
function ffAdj(a,b){ const A=FOR[a-12],B=FOR[b-12]; for(let i=0;i<A.length;i++){ const x=A[i],y=A[(i+1)%A.length]; for(let j=0;j<B.length;j++) if(B[j]===y&&B[(j+1)%B.length]===x) return true; } return false; }
function vAdj(a,b){ if(a===b||a<0||b<0) return false; if(a<12&&b<12) return adjC(a,b); if(a<12) return fAdj(b,a); if(b<12) return fAdj(a,b); return ffAdj(a,b); }
function vNear(a){ const o=[]; for(let i=0;i<19;i++) if(vAdj(a,i)) o.push(i); return o; }
function canMove(S,f,a,b){ return a!==b&&adjC(a,b)&&S.C[a].w[f]>0&&(ruler(S,a)===f||ruler(S,b)===f); }
// ===================== LOẠI QUÂN, TRẬN CHIẾN =====================
const LOSSORD={0:['wd','M:S','M:R','M:W','k'],1:['E:r'],2:['sy','A:f','A:r','A:m']};
function lossList(S,c,f){ const C=S.C[c], o=[]; (LOSSORD[f]||[]).forEach(k=>{ if(k==='wd'){ if(C.wd>0) o.push('wd'); } else if(k==='k'){ if(S.keep===c) o.push('k'); } else if(k==='sy'){ if(C.sy>0) o.push('sy'); } else if(C.b.indexOf(k)>=0&&o.indexOf(k)<0) o.push(k); }); return o; }
function dmgItems(S,n){ const F=S.F[3]; const pr=['bag','coins','tea','hammer','crossbow','boot','torch','sword']; let k=0;
  for(;k<n;k++){ const it=F.it.filter(x=>x.st!=='d').sort((a,b)=>(a.st==='x'?0:1)-(b.st==='x'?0:1)||pr.indexOf(a.n)-pr.indexOf(b.n))[0]; if(!it) break; it.st='d'; } return k; }
function outrage(S,c,offSeat){ const as=S.seatOf[2]; if(as<0||offSeat===as||offSeat<0) return; const s=CL[c].s, H=S.P[offSeat].hand;
  let i=H.findIndex(x=>x.s===s); if(i<0) i=H.findIndex(x=>x.s==='b');
  if(i>=0){ const cd=H.splice(i,1)[0]; S.F[2].sup.push(cd); log(S,'😠 Phẫn nộ: '+S.seats[offSeat].name+' phải đưa 1 lá cho '+S.seats[as].name+' (làm người ủng hộ).'); }
  else { log(S,'😠 Phẫn nộ: '+S.seats[offSeat].name+' không có lá hợp, mở bài: '+(H.map(x=>x.nm+'('+SUITN[x.s]+')').join(', ')||'trống')); if(S.deck.length||S.disc.length){ if(!S.deck.length) S.deck=shuf(S.disc.splice(0)); S.F[2].sup.push(S.deck.pop()); } } }
function baseGone(S,suit){ const F=S.F[2], as=S.seatOf[2]; const keep=[]; F.sup.forEach(x=>{ if(x.s===suit) dsc(S,x); else keep.push(x); }); F.sup=keep; F.off-=Math.ceil(F.off/2); }
function takeOne(S,c,f,code,scSeat){ const C=S.C[c]; // lấy đi 1 vật (không phải lính); trả true nếu có điểm
  if(code==='wd') C.wd--; else if(code==='k') S.keep=-1; else if(code==='sy'){ C.sy--; outrage(S,c,scSeat); }
  else { const i=C.b.indexOf(code); C.b.splice(i,1); if(code[0]==='A') baseGone(S,code[2]); }
}
function hurt(S,c,f,n,scSeat){ // f chịu n sát thương ở khoảng trống c; scSeat là người ghi điểm (hoặc -1)
  if(n<=0) return {w:0,o:0};
  if(f===3){ const k=dmgItems(S,n); return {w:0,o:k,v:true}; }
  const C=S.C[c]; let wl=0, ol=0; const take=Math.min(C.w[f],n); C.w[f]-=take; wl=take; n-=take;
  const V=S.F[3], vs=S.seatOf[3];
  if(scSeat>=0&&S.seats[scSeat].fac===3&&wl>0&&V.rel[f]===-1) score(S,scSeat,wl);
  if(scSeat>=0&&S.seats[scSeat].fac===3&&wl>0&&V.rel[f]>=0) V.rel[f]=-1;
  while(n>0){ const L=lossList(S,c,f); if(!L.length) break; const code=L[0]; takeOne(S,c,f,code,scSeat); n--; ol++;
    if(scSeat>=0){ const sf=S.seats[scSeat].fac; let v=1; if(sf===1&&S.F[1].leader==='Despot') v++; if(sf===3){ if(V.rel[f]===-1) score(S,scSeat,1); else V.rel[f]=-1; } else score(S,scSeat,v); } }
  if(f===0&&wl>0&&!S.F[0].hos) S.F[0].hos=wl; else if(f===0&&wl>0) S.F[0].hos+=wl;
  return {w:wl,o:ol}; }
function hospital(S,c){ const F=S.F[0]; if(!F||!F.hos) return; const n=F.hos; F.hos=0; const ms=S.seatOf[0]; if(ms<0||S.keep<0||S.phase==='over') return;
  const k=pickCardIdx(S,ms,CL[c].s); if(k<0) return; const cd=useCard(S,ms,k); const add=Math.min(n,supW(S,0)); S.C[S.keep].w[0]+=add; log(S,'🏥 '+S.seats[ms].name+' bỏ 1 lá '+SUITN[CL[c].s]+', đưa '+add+' lính về Pháo đài.'); }
function swordsOf(S){ return S.F[3].it.filter(x=>x.n==='sword'&&x.st!=='d').length; }
function warriorsFor(S,c,f){ return f===3?swordsOf(S):S.C[c].w[f]; }
function hasEff(S,seat,e){ return seat>=0&&S.P[seat].eff.indexOf(e)>=0; }
function useEff(S,seat,e){ const P=S.P[seat], i=P.eff.indexOf(e); if(i<0) return; P.eff.splice(i,1); const j=P.effc.findIndex(x=>x.e===e); if(j>=0){ dsc(S,P.effc[j]); P.effc.splice(j,1); } }
// --- khởi động trận ---
function battleTargets(S,c,af){ return enemyFacs(S,c,af).filter(x=>x!==af); }
function canBattle(S,seat,c){ const af=S.seats[seat].fac; if(af===3) return swordsReady(S)>0&&S.F[3].loc===c&&battleTargets(S,c,3).length>0; return S.C[c].w[af]>0&&battleTargets(S,c,af).length>0; }
function swordsReady(S){ return S.F[3].it.filter(x=>x.n==='sword'&&x.st==='r').length; }
function startBattle(S,aseat,c,df,o){ o=o||{}; const af=S.seats[aseat].fac, ds=S.seatOf[df];
  if(af===3){ const sw=S.F[3].it.find(x=>x.n==='sword'&&x.st==='r'); sw.st='x'; }
  const bt={a:aseat,af,c,df,ds,brutal:!!o.brutal,amb:false,arm:0,sap:0,cnt:false,cmd:o.cmd?1:0};
  log(S,'⚔️ '+S.seats[aseat].name+' ('+FSHORT[af]+') tấn công '+S.seats[ds].name+' ('+FSHORT[df]+') ở khoảng '+(c+1)+'.');
  const D=S.P[ds], cs=CL[c].s;
  const canAmb=D.hand.some(x=>x.k==='amb'&&fits(x,cs))&&!hasEff(S,aseat,'scout');
  if(canAmb||hasEff(S,ds,'armor')||hasEff(S,ds,'sapper')) S.pend={k:'amb',who:ds,bt}; else resolveBattle(S,bt); }
function afterAmb(S,bt){ const A=S.P[bt.a], cs=CL[bt.c].s;
  const canCnt=bt.amb&&A.hand.some(x=>x.k==='amb'&&fits(x,cs));
  if(canCnt||hasEff(S,bt.a,'armor')) S.pend={k:'cnt',who:bt.a,bt}; else resolveBattle(S,bt); }
function resolveBattle(S,bt){ S.pend=null; const c=bt.c, af=bt.af, df=bt.df, as=bt.a, ds=bt.ds;
  let aw=warriorsFor(S,c,af), dw=warriorsFor(S,c,df); let msg='';
  if(bt.amb&&!bt.cnt){ const h=Math.min(2,aw); hurt(S,c,af,h,ds); aw=warriorsFor(S,c,af); msg+='Phục kích gây '+h+' sát thương. '; }
  if(!(bt.amb&&!bt.cnt&&aw<=0)){ const d1=R(4), d2=R(4), hi=Math.max(d1,d2), lo=Math.min(d1,d2);
    let ah=df===2?lo:hi, dh=df===2?hi:lo; ah=Math.min(ah,dw); dh=Math.min(dh,aw);
    let ax=0, dx=0;
    if(dw<=0) ax++;
    if(af===1&&S.F[1].leader==='Commander') ax++;
    if(bt.brutal){ ax++; score(S,ds,1); }
    if(bt.sap){ dx++; }
    if(df===3&&S.F[3].char==='Ranger'&&dw>0) ax=Math.max(0,ax-1);
    if(bt.arm&1) ah=0; if(bt.arm&2) dh=0; // chú ý: arm bit1 = bên thủ, bit2 = bên công
    msg+='Xúc xắc '+d1+' & '+d2+' → bên công '+(ah+ax)+' sát thương, bên thủ '+(dh+dx)+'.';
    // cả hai cùng nhận
    const ahTot=ah+ax, dhTot=dh+dx;
    hurt(S,c,df,ahTot,as); if(S.phase!=='over') hurt(S,c,af,dhTot,ds); }
  log(S,msg); S.fx={n:(S.fx.n||0)+1,t:'battle',c};
  hospital(S,c); if(S.F[0]&&S.F[0].hos) S.F[0].hos=0;
  S.lastBattle=null; }
// ===================== CHẾ TẠO BÀI =====================
function pieces(S,seat){ const f=S.seats[seat].fac, P=S.P[seat], out=[];
  if(f===0) S.C.forEach((c,i)=>{ for(let n=0;n<cnt(c,'M:W');n++) out.push({k:'W'+i+'_'+n,s:CL[i].s}); });
  else if(f===1) S.C.forEach((c,i)=>{ if(c.b.indexOf('E:r')>=0) out.push({k:'R'+i,s:CL[i].s}); });
  else if(f===2) S.C.forEach((c,i)=>{ if(c.sy) out.push({k:'Y'+i,s:CL[i].s}); });
  else { const F=S.F[3]; if(F.loc>=0&&F.loc<12) F.it.forEach(it=>{ if(it.n==='torch'&&it.st==='r') out.push({k:'T'+it.id,s:CL[F.loc].s,it}); }); }
  return out.filter(p=>P.cu.indexOf(p.k)<0); }
function payPlan(S,seat,card){ const av=pieces(S,seat), use=[]; const cost=card.cost.slice().sort((a,b)=>(a==='a')-(b==='a'));
  for(const s of cost){ const j=av.findIndex(p=>(s==='a'||p.s===s)&&use.indexOf(p)<0); if(j<0) return null; use.push(av[j]); } return use; }
function canCraft(S,seat,i){ const card=S.P[seat].hand[i]; if(!card||['item','eff','fav'].indexOf(card.k)<0) return false;
  if(card.k==='item'&&!(S.sup[card.item]>0)) return false; if(card.k==='eff'&&S.P[seat].eff.indexOf(card.e)>=0) return false; return !!payPlan(S,seat,card); }
function craft(S,seat,i){ const P=S.P[seat], f=S.seats[seat].fac, card=P.hand[i], use=payPlan(S,seat,card);
  use.forEach(p=>{ P.cu.push(p.k); if(p.it) p.it.st='x'; }); P.hand.splice(i,1);
  if(card.k==='item'){ S.sup[card.item]--; P.items[card.item]=(P.items[card.item]||0)+1; dsc(S,card);
    score(S,seat,f===1&&S.F[1].leader!=='Builder'?1:card.vp); log(S,'🔨 '+S.seats[seat].name+' chế tạo '+card.nm+'.');
    if(f===3) S.F[3].it.push({id:S.F[3].iid++,n:card.item,st:'r'}); }
  else if(card.k==='eff'){ P.eff.push(card.e); P.effc.push(card); log(S,'🔨 '+S.seats[seat].name+' chế tạo '+card.nm+' (hiệu ứng kéo dài).'); }
  else { dsc(S,card); const s=card.s; log(S,'🔨 '+S.seats[seat].name+' dùng '+card.nm+': đuổi mọi quân địch ở các khoảng '+SUITN[s]+'.');
    for(let c=0;c<12;c++){ if(CL[c].s!==s) continue; [0,1,2].forEach(g=>{ if(g===f) return;
      const C=S.C[c]; let k=C.w[g]; C.w[g]=0; if(g===0&&k) S.F[0].hos=0;
      LOSSORD[g].forEach(code=>{ if(code==='wd'){ k=C.wd; C.wd=0; } else if(code==='k'){ if(S.keep===c){ S.keep=-1; score(S,seat,1); } } else if(code==='sy'){ const n=C.sy; if(n){ C.sy=0; score(S,seat,n); outrage(S,c,seat); } } else { while(C.b.indexOf(code)>=0){ takeOne(S,c,g,code,seat); score(S,seat,1); } } }); });
      if(S.F[3]&&S.F[3].loc===c&&f!==3){ dmgItems(S,3); } } } }
// ===================== VÒNG CHƠI =====================
function domWin(S,seat){ const d=S.P[seat].domOn; if(!d) return false; const f=S.seats[seat].fac;
  if(d.s==='b') return [[0,11],[2,8]].some(p=>ruler(S,p[0])===f&&ruler(S,p[1])===f);
  return CL.filter((c,i)=>c.s===d.s&&ruler(S,i)===f).length>=3; }
function beginTurn(S){ const seat=S.turn, f=S.seats[seat].fac, P=S.P[seat]; P.cu=[]; P.used={}; S.pend=null; S.turnAt=S.now||S.turnAt; S.fx={n:(S.fx.n||0)+1,t:'turn',seat};
  log(S,'—— Lượt '+S.turns+': '+S.seats[seat].name+' ('+FNAME[f]+') ——');
  if(P.domOn&&domWin(S,seat)){ S.phase='over'; S.winner=seat; log(S,'🏆 '+S.seats[seat].name+' hoàn thành lá Thống trị và thắng!'); return; }
  S.st='bfx'; if(!['royal','stand','bank'].some(e=>hasEff(S,seat,e))) birdsong(S); }
function birdsong(S){ const seat=S.turn, f=S.seats[seat].fac, F=S.F[f];
  if(f===0){ S.C.forEach((c,i)=>{ const n=cnt(c,'M:S'); for(let k=0;k<n;k++) if(onMap(S,0,'wd')<SUP.wd) c.wd++; }); log(S,'🪵 Xưởng cưa sinh gỗ.'); F.acts=3; F.mv=0; F.rec=0; F.began=0; S.st='mD'; }
  else if(f===1){ if(!S.P[seat].hand.length) draw(S,seat,1);
    if(!S.C.some(c=>c.b.indexOf('E:r')>=0)){ let best=-1,bv=99; S.C.forEach((c,i)=>{ if(open(S,i)>0&&canPlace(S,i,1)){ const v=c.w[0]+c.w[1]+c.w[2]; if(v<bv){ bv=v; best=i; } } });
      if(best>=0){ S.C[best].b.push('E:r'); S.C[best].w[1]+=Math.min(3,supW(S,1)); log(S,'🏠 Chim dựng tổ khẩn cấp ở khoảng '+(best+1)+'.'); } }
    F.added=0; F.bird=0; S.st='eB'; }
  else if(f===2){ S.st='aB'; F.sp=0; }
  else { const pr=['boot','sword','torch','crossbow','hammer','tea','coins','bag']; let k=3+2*F.it.filter(x=>x.n==='tea'&&x.st!=='d').length;
    F.it.filter(x=>x.st==='x').sort((a,b)=>pr.indexOf(a.n)-pr.indexOf(b.n)).forEach(x=>{ if(k>0){ x.st='r'; k--; } }); F.slipped=0; F.steal=0; F.labor=0; F.q=0; S.st='vB'; } }
function eveningDraw(S,seat,n){ draw(S,seat,n); }
function endTurn(S){ const seat=S.turn; const P=S.P[seat]; S.pend=null;
  if(S.seats[seat].fac===2){ const F=S.F[2]; if(!onMap(S,2,'b')&&F.sup.length>5){ F.sup.splice(5).forEach(x=>dsc(S,x)); } }
  if(P.hand.length>5){ S.st='disc'; S.pend={k:'disc',who:seat}; return; }
  nextTurn(S); }
function nextTurn(S){ if(S.phase==='over') return; S.pend=null; S.turn=(S.turn+1)%S.N; if(S.turn===0) S.turns++; beginTurn(S); }
function evening(S){ const seat=S.turn, f=S.seats[seat].fac, F=S.F[f];
  if(f===0){ const r=onMap(S,0,'M:R'); eveningDraw(S,seat,1+(r>=3?1:0)+(r>=5?1:0)); endTurn(S); }
  else if(f===1){ const n=onMap(S,1,'b'); score(S,seat,[0,0,1,2,3,4,4,5][Math.min(7,n)]); if(S.phase==='over') return; eveningDraw(S,seat,1+(n>=3?1:0)+(n>=6?1:0)); endTurn(S); }
  else if(f===2){ F.ops=F.off; S.st='aE'; }
  else { if(F.loc>=12){ F.it.forEach(x=>{ if(x.st==='d') x.st='x'; }); log(S,'⛺ Nghỉ trong rừng: sửa hết đồ hỏng.'); }
    eveningDraw(S,seat,1+Math.min(3,F.it.filter(x=>x.n==='coins'&&x.st==='r').length)); endTurn(S); } }
function allyEnd(S){ const seat=S.turn, F=S.F[2]; eveningDraw(S,seat,1+onMap(S,2,'b')); endTurn(S); }
// ---- di chuyển / dựng ----
function moveW(S,seat,a,b,n){ const f=S.seats[seat].fac; if(!canMove(S,f,a,b)) return false; n=Math.min(n,S.C[a].w[f]); if(n<1) return false;
  S.C[a].w[f]-=n; S.C[b].w[f]+=n; if(S.C[b].sy&&f!==2) outrage(S,b,seat); return true; }
function woodNet(S,tc){ const seen={},q=[tc]; seen[tc]=1; const out=[]; while(q.length){ const x=q.shift(); out.push(x); CL[x].adj.forEach(y=>{ if(!seen[y]&&ruler(S,y)===0){ seen[y]=1; q.push(y); } }); } return out; }
function payWood(S,tc,n){ const net=woodNet(S,tc); if(sumA(net.map(i=>S.C[i].wd))<n) return false; let k=n; net.forEach(i=>{ const t=Math.min(k,S.C[i].wd); S.C[i].wd-=t; k-=t; }); return true; }
const MCOST=[0,1,2,3,3,4], MVP={S:[0,1,2,3,4,5],W:[0,2,2,3,4,5],R:[0,1,2,3,3,4]};
function canBuildM(S,c,t){ const f0=S.F[0]; const code='M:'+t, n=onMap(S,0,code); if(n>=6||ruler(S,c)!==0||open(S,c)<1) return false;
  const net=woodNet(S,c); return sumA(net.map(i=>S.C[i].wd))>=MCOST[n]; }
function buildM(S,seat,c,t){ const code='M:'+t, n=onMap(S,0,code); payWood(S,c,MCOST[n]); S.C[c].b.push(code); score(S,seat,MVP[t][n]); log(S,'🏗️ Xây '+({S:'xưởng cưa',W:'xưởng thợ',R:'trại lính'})[t]+' ở khoảng '+(c+1)+'.'); }
const SYMC=[1,1,1,2,2,2,3,3,3,3], SYMV=[0,1,1,1,2,2,3,4,4,4];
function wipe(S,c,keepF,scSeat){ [0,1,2].forEach(g=>{ if(g===keepF||!has(S,c,g)) return; const C=S.C[c]; const w=C.w[g]; C.w[g]=0; if(g===0&&w&&S.F[0]) S.F[0].hos=0;
  let L=lossList(S,c,g); while(L.length){ takeOne(S,c,g,L[0],scSeat); score(S,scSeat,1); L=lossList(S,c,g); } }); }
function supCost(S,c){ const n=onMap(S,2,'sy'); let k=SYMC[n]; if(S.C[c].w[0]>=3||S.C[c].w[1]>=3) k++; return k; }
function supSpend(S,c,k){ const F=S.F[2], s=CL[c].s; const idx=[]; F.sup.forEach((x,i)=>{ if(x.s===s) idx.push(i); }); F.sup.forEach((x,i)=>{ if(x.s==='b') idx.push(i); });
  if(idx.length<k) return false; idx.slice(0,k).sort((a,b)=>b-a).forEach(i=>dsc(S,F.sup.splice(i,1)[0])); return true; }
function supCnt(S,s){ const F=S.F[2]; return F.sup.filter(x=>x.s===s||x.s==='b').length; }
function canSpread(S,c){ const n=onMap(S,2,'sy'); if(n>=10||S.C[c].sy>0) return false; if(supCnt(S,CL[c].s)<supCost(S,c)) return false;
  return n===0||CL[c].adj.some(a=>S.C[a].sy>0); }
function canRevolt(S,c){ const s=CL[c].s; if(S.C[c].sy<1||supCnt(S,s)<2||onMap(S,2,'A:'+s)>0) return false; const C=S.C[c];
  let free=open(S,c); [0,1].forEach(g=>{ free+=bOf(C,g); }); return free>0; }
function nextLeader(S,l){ const F=S.F[1]; F.leader=l; F.dec.forEach(col=>{ for(let i=col.length-1;i>=0;i--) if(col[i].vz) col.splice(i,1); });
  const V={Builder:[0,1],Charismatic:[0,2],Commander:[1,2],Despot:[1,3]}[l]; V.forEach(k=>F.dec[k].push({vz:1,s:'b',nm:'Cố vấn',k:'vz'})); }
function decQ(S){ const F=S.F[1], q=[]; F.dec.forEach((col,ci)=>col.forEach(cd=>q.push({col:ci,card:cd}))); return q; }
function decMatch(cd,c){ return cd.s==='b'||cd.s===CL[c].s; }
function decOptions(S,col,cd){ const o=[]; for(let c=0;c<12;c++){ if(!decMatch(cd,c)) continue;
  if(col===0){ if(S.C[c].b.indexOf('E:r')>=0&&supW(S,1)>0) o.push({c}); }
  else if(col===1){ if(S.C[c].w[1]>0) CL[c].adj.forEach(b=>{ if(canMove(S,1,c,b)) o.push({a:c,b}); }); }
  else if(col===2){ if(S.C[c].w[1]>0) battleTargets(S,c,1).forEach(df=>o.push({c,df})); }
  else { if(ruler(S,c)===1&&S.C[c].b.indexOf('E:r')<0&&open(S,c)>0&&onMap(S,1,'b')<7) o.push({c}); } } return o; }
function startDecree(S){ const F=S.F[1]; F.q=decQ(S); F.qi=0; S.st='eR'; chkDecree(S); }
function chkDecree(S){ const F=S.F[1]; if(F.qi>=F.q.length){ evening(S); return; } const e=F.q[F.qi]; if(!decOptions(S,e.col,e.card).length) turmoil(S); }
function turmoil(S){ const seat=S.turn, F=S.F[1]; if(RT.onTurmoil) RT.onTurmoil(S,F.q[F.qi]); const birds=F.dec.reduce((n,col)=>n+col.filter(x=>x.s==='b').length,0);
  score(S,seat,-birds); log(S,'💥 Hỗn loạn! Chim mất '+birds+' điểm, bỏ lệnh, phải đổi thủ lĩnh.');
  F.dec.forEach((col,i)=>{ for(let k=col.length-1;k>=0;k--) if(!col[k].vz){ dsc(S,col[k]); col.splice(k,1); } });
  if(F.leader) F.used.push(F.leader); if(F.used.length>=4) F.used=[F.leader]; F.leaderOld=F.leader; S.st='eL'; }
function bestL(S){ const F=S.F[1]; return ['Builder','Charismatic','Commander','Despot'].filter(l=>F.used.indexOf(l)<0); }
// ===================== NHẬN LỆNH =====================
function actor(S){ return S.st.indexOf('setup')===0?S.ss:S.turn; }
function whoActs(S){ if(S.phase!=='play') return []; return S.pend?[S.pend.who]:[actor(S)]; }
function apply(S,seat,a,t){ if(S.phase!=='play'||!a) return false; S.now=t; let ok=false; try{ ok=doApply(S,seat,a); }catch(e){ if(RT.debug) throw e; console.error(e); ok=false; } return ok; }
function doApply(S,seat,a){
  const P=S.P[seat];
  if(S.pend){ const p=S.pend; if(seat!==p.who) return false; const bt=p.bt;
    if(p.k==='amb'){ if(a.t!=='amb') return false;
      if(a.i>=0){ const cd=P.hand[a.i]; if(!cd||cd.k!=='amb'||!fits(cd,CL[bt.c].s)) return false; useCard(S,seat,a.i); bt.amb=true; log(S,'💥 '+S.seats[seat].name+' phục kích!'); }
      if(a.arm&&hasEff(S,seat,'armor')){ useEff(S,seat,'armor'); bt.arm|=1; }
      if(a.sap&&hasEff(S,seat,'sapper')){ useEff(S,seat,'sapper'); bt.sap=1; }
      S.pend=null; afterAmb(S,bt); resume(S); return true; }
    if(p.k==='cnt'){ if(a.t!=='cnt') return false;
      if(a.i>=0){ const cd=P.hand[a.i]; if(!bt.amb||!cd||cd.k!=='amb'||!fits(cd,CL[bt.c].s)) return false; useCard(S,seat,a.i); bt.cnt=true; log(S,'🛡️ '+S.seats[seat].name+' phản phục kích!'); }
      if(a.arm&&hasEff(S,seat,'armor')){ useEff(S,seat,'armor'); bt.arm|=2; }
      S.pend=null; resolveBattle(S,bt); resume(S); return true; }
    if(p.k==='disc'){ if(a.t!=='disc'||!P.hand[a.i]) return false; useCard(S,seat,a.i); if(P.hand.length<=5){ S.pend=null; nextTurn(S); } return true; }
    return false; }
  const f=S.seats[seat].fac, F=S.F[f], st=S.st;
  // ----- cài đặt -----
  if(st==='setupM'){ if(seat!==S.seatOf[0]||a.t!=='setup') return false; const c=a.c, b=a.b; if(F.todo.indexOf(b)<0) return false;
    if(c!==S.keep&&!adjC(c,S.keep)) return false; if(open(S,c)<1) return false; S.C[c].b.push('M:'+b); F.todo.splice(F.todo.indexOf(b),1); if(!F.todo.length) S.C[S.keep].k=1; if(!F.todo.length) nextSetup(S); return true; }
  if(st==='setupE'){ if(seat!==S.seatOf[1]||a.t!=='lead'||['Builder','Charismatic','Commander','Despot'].indexOf(a.l)<0) return false; nextLeader(S,a.l); nextSetup(S); return true; }
  if(st==='setupV'){ if(seat!==S.seatOf[3]||a.t!=='char') return false; const ch=a.ch; const IT={Thief:['boot','torch','tea','sword'],Tinker:['boot','torch','bag','hammer'],Ranger:['boot','torch','crossbow','sword']}[ch]; if(!IT) return false;
    F.char=ch; F.it=IT.map(n=>({id:F.iid++,n,st:'r'})); nextSetup(S); return true; }
  if(st==='setupV2'){ if(seat!==S.seatOf[3]||a.t!=='pawn'||!(a.f>=12&&a.f<19)) return false; F.loc=a.f; nextSetup(S); return true; }
  if(seat!==S.turn) return false;
  // ----- hành động chung -----
  if(a.t==='dom'){ const cd=P.hand[a.i]; if(!cd||cd.k!=='dom'||P.vp<10||P.domOn) return false; P.hand.splice(a.i,1); P.domOn=cd; log(S,'👑 '+S.seats[seat].name+' kích hoạt lá Thống trị ('+SUITN[cd.s]+').'); return true; }
  if(a.t==='takedom'){ const cd=P.hand[a.i], d=S.doms[a.d]; if(!cd||!d||!fits(cd,d.s)||cd.k==='dom') return false; useCard(S,seat,a.i); P.hand.push(S.doms.splice(a.d,1)[0]); return true; }
  if(a.t==='craft'){ if(['mD','eD','aD','vD'].indexOf(st)<0||!canCraft(S,seat,a.i)) return false; craft(S,seat,a.i); if(f===0) F.began=1; return true; }
  if(st==='bfx'){ if(a.t==='ok'){ birdsong(S); return true; }
    if(a.t!=='fx'||P.used[a.e]||!hasEff(S,seat,a.e)) return false;
    if(a.e==='royal'){ useEff(S,seat,'royal'); const n=CL.filter((c,i)=>ruler(S,i)===f).length; score(S,seat,n); log(S,'👑 Sắc phong: +'+n+' điểm.'); }
    else if(a.e==='stand'){ const tg=a.tg; if(tg===seat||!S.P[tg]||!S.P[tg].hand.length) return false; P.used.stand=1; const h=S.P[tg].hand; P.hand.push(h.splice(R(h.length),1)[0]); score(S,tg,1); log(S,'🗡️ '+S.seats[seat].name+' chặn đường, lấy 1 lá của '+S.seats[tg].name+'.'); }
    else if(a.e==='bank'){ const tg=a.tg; if(tg===seat||!S.P[tg]) return false; P.used.bank=1; draw(S,seat,1); draw(S,tg,1); log(S,'🏦 '+S.seats[seat].name+' và '+S.seats[tg].name+' mỗi người rút 1 lá.'); }
    else return false;
    if(!['royal','stand','bank'].some(e=>hasEff(S,seat,e)&&!P.used[e])) birdsong(S); return true; }
  // ----- MÈO -----
  if(st==='mD'){ const cm=()=>{ if(F.acts<1) return false; F.acts--; F.mv=0; F.began=1; return true; };
    if(a.t==='end'){ evening(S); return true; }
    if(a.t==='move'){ if(!canMove(S,0,a.a,a.b)) return false; if(F.mv>0){ F.mv--; } else { if(F.acts<1) return false; F.acts--; F.mv=1; } F.began=1; return moveW(S,seat,a.a,a.b,a.n||99); }
    if(a.t==='recruit'){ if(F.acts<1||F.rec||!onMap(S,0,'M:R')||supW(S,0)<1) return false; cm(); F.rec=1; S.C.forEach(c=>{ const n=cnt(c,'M:R'); for(let k=0;k<n;k++) if(supW(S,0)>0) c.w[0]++; }); log(S,'👥 Tuyển quân.'); return true; }
    if(a.t==='battle'){ if(F.acts<1||!canBattle(S,seat,a.c)||battleTargets(S,a.c,0).indexOf(a.df)<0) return false; cm(); startBattle(S,seat,a.c,a.df,{brutal:a.br&&hasEff(S,seat,'brutal')}); return true; }
    if(a.t==='build'){ if(F.acts<1||['S','W','R'].indexOf(a.b)<0||!canBuildM(S,a.c,a.b)) return false; cm(); buildM(S,seat,a.c,a.b); return true; }
    if(a.t==='wood'){ const cd=P.hand[a.i]; if(F.acts<1||!cd||!fits(cd,CL[a.c].s)||!cnt(S.C[a.c],'M:S')||onMap(S,0,'wd')>=SUP.wd) return false; cm(); useCard(S,seat,a.i); S.C[a.c].wd++; return true; }
    if(a.t==='bird'){ const cd=P.hand[a.i]; if(!cd||cd.s!=='b'||cd.k==='dom') return false; useCard(S,seat,a.i); F.acts++; return true; }
    if(a.t==='warren'){ if(!hasEff(S,seat,'warren')||P.used.warren||F.began||!canBattle(S,seat,a.c)||battleTargets(S,a.c,0).indexOf(a.df)<0) return false; P.used.warren=1; startBattle(S,seat,a.c,a.df,{brutal:a.br&&hasEff(S,seat,'brutal')}); return true; }
    if(a.t==='tax'){ if(!hasEff(S,seat,'tax')||P.used.tax||S.C[a.c].w[0]<1) return false; P.used.tax=1; S.C[a.c].w[0]--; draw(S,seat,1); return true; }
    if(a.t==='code'){ if(!hasEff(S,seat,'code')||P.used.code||!S.P[a.tg]||a.tg===seat) return false; P.used.code=1; S.peek={seat,tg:a.tg,h:S.P[a.tg].hand.map(x=>x.nm+' ('+SUITN[x.s]+')')}; return true; }
    return false; }
  // ----- CHIM -----
  if(st==='eB'){ if(a.t==='add'){ const cd=P.hand[a.i]; if(!cd||F.added>=2||(cd.s==='b'&&F.bird>=1)||!(a.col>=0&&a.col<4)) return false; P.hand.splice(a.i,1); F.dec[a.col].push(cd); F.added++; if(cd.s==='b') F.bird++; return true; }
    if(a.t==='end'){ if(F.added<1&&P.hand.length) return false; S.st='eD'; return true; } return false; }
  if(st==='eD'){ if(a.t==='end'){ startDecree(S); return true; } return false; }
  if(st==='eR'){ const e=F.q[F.qi]; if(!e) return false; const col=e.col, opts=decOptions(S,col,e.card); let ok=false;
    if(col===0&&a.t==='rec'){ if(opts.some(o=>o.c===a.c)){ const n=Math.min(F.leader==='Charismatic'?2:1,supW(S,1)); S.C[a.c].w[1]+=n; ok=true; } }
    else if(col===1&&a.t==='move'){ if(opts.some(o=>o.a===a.a&&o.b===a.b)){ ok=moveW(S,seat,a.a,a.b,a.n||99); } }
    else if(col===2&&a.t==='bat'){ if(opts.some(o=>o.c===a.c&&o.df===a.df)){ F.qi++; startBattle(S,seat,a.c,a.df,{}); resume(S); return true; } }
    else if(col===3&&a.t==='bld'){ if(opts.some(o=>o.c===a.c)){ S.C[a.c].b.push('E:r'); ok=true; } }
    if(!ok) return false; F.qi++; chkDecree(S); return true; }
  if(st==='eL'){ if(a.t!=='lead'||bestL(S).indexOf(a.l)<0) return false; nextLeader(S,a.l); log(S,'👑 Thủ lĩnh mới: '+a.l+'.'); evening(S); return true; }
  // ----- LIÊN MINH -----
  if(st==='aB'){ if(a.t==='end'){ S.st='aD'; return true; }
    if(a.t==='revolt'){ if(!canRevolt(S,a.c)) return false; const c=a.c, s=CL[c].s; supSpend(S,c,2); wipe(S,c,2,seat); S.C[c].b.push('A:'+s);
      let n=0; S.C.forEach((x,i)=>{ if(x.sy&&CL[i].s===s) n++; }); const put=Math.min(n,10-onMap(S,2,'w')-F.off); S.C[c].w[2]+=Math.max(0,put); if(10-onMap(S,2,'w')-F.off>0) F.off++; log(S,'✊ Nổi dậy ở khoảng '+(c+1)+'!'); return true; }
    if(a.t==='spread'){ if(!canSpread(S,a.c)) return false; const n=onMap(S,2,'sy'); supSpend(S,a.c,supCost(S,a.c)); S.C[a.c].sy=1; score(S,seat,SYMV[n]); return true; }
    return false; }
  if(st==='aD'){ if(a.t==='end'){ evening(S); return true; }
    if(a.t==='mob'){ const cd=P.hand[a.i]; if(!cd||(!onMap(S,2,'b')&&F.sup.length>=5)) return false; P.hand.splice(a.i,1); F.sup.push(cd); return true; }
    if(a.t==='train'){ const cd=P.hand[a.i]; if(!cd||cd.k==='dom'&&false) return false; const ok=S.C.some((c,i)=>c.b.some(x=>x[0]==='A'&&fits(cd,x[2]))); if(!ok||10-onMap(S,2,'w')-F.off<1) return false; useCard(S,seat,a.i); F.off++; return true; }
    return false; }
  if(st==='aE'){ if(a.t==='end'){ allyEnd(S); return true; } if(F.ops<1) return false;
    if(a.t==='move'){ if(!canMove(S,2,a.a,a.b)) return false; F.ops--; return moveW(S,seat,a.a,a.b,a.n||99); }
    if(a.t==='bat'){ if(!canBattle(S,seat,a.c)||battleTargets(S,a.c,2).indexOf(a.df)<0) return false; F.ops--; startBattle(S,seat,a.c,a.df,{}); return true; }
    if(a.t==='rec'){ if(!S.C[a.c].b.some(x=>x[0]==='A')||10-onMap(S,2,'w')-F.off<1) return false; F.ops--; S.C[a.c].w[2]++; return true; }
    if(a.t==='org'){ const C=S.C[a.c]; if(C.w[2]<1||C.sy||onMap(S,2,'sy')>=10) return false; F.ops--; const n=onMap(S,2,'sy'); C.w[2]--; C.sy=1; score(S,seat,SYMV[n]); return true; }
    return false; }
  // ----- LANG THANG -----
  if(st==='vB'){ if(a.t==='ok'||a.t==='end'){ S.st='vD'; return true; }
    if(a.t==='slip'){ if(F.slipped||!vAdj(F.loc,a.to)) return false; F.slipped=1; F.loc=a.to; return true; } return false; }
  if(st==='vD'){ return vagAct(S,seat,a); }
  return false; }
function resume(S){ if(S.phase==='over'||S.pend) return; if(S.st==='eR') chkDecree(S); }
function ready(F,n){ return F.it.filter(x=>x.n===n&&x.st==='r'); }
function vagAct(S,seat,a){ const F=S.F[3], P=S.P[seat], loc=F.loc; const cl=loc<12;
  if(a.t==='end'){ evening(S); return true; }
  if(a.t==='mv'){ if(!vAdj(loc,a.to)) return false; let k=1; if(a.to<12&&[0,1,2].some(g=>F.rel[g]===-1&&has(S,a.to,g))) k=2; const b=ready(F,'boot'); if(b.length<k) return false; for(let i=0;i<k;i++) b[i].st='x'; F.loc=a.to; return true; }
  if(a.t==='bat'){ if(!cl||!canBattle(S,seat,loc)||battleTargets(S,loc,3).indexOf(a.df)<0) return false; startBattle(S,seat,loc,a.df,{}); return true; }
  if(a.t==='exp'){ if(!cl||S.C[loc].b.indexOf('X')<0) return false; const t=ready(F,'torch')[0]; if(!t) return false; t.st='x'; S.C[loc].b.splice(S.C[loc].b.indexOf('X'),1); const n=S.ruinItem[loc]; delete S.ruinItem[loc]; F.it.push({id:F.iid++,n,st:'r'}); score(S,seat,1); log(S,'🏚️ Khám phá phế tích, nhận '+ITN[n]+'.'); return true; }
  if(a.t==='aid'){ if(!cl) return false; const df=a.df; if(df===3||!has(S,loc,df)||S.seatOf[df]<0) return false; const cd=P.hand[a.i]; if(!cd||!fits(cd,CL[loc].s)) return false;
    const it=F.it.find(x=>x.id===a.it&&x.st==='r'); if(!it) return false; if(F.rel[df]<0) return false; const dseat=S.seatOf[df], D=S.P[dseat];
    it.st='x'; P.hand.splice(a.i,1); D.hand.push(cd);
    if(a.take&&D.items[a.take]>0){ D.items[a.take]--; F.it.push({id:F.iid++,n:a.take,st:'r'}); S.sup[a.take]=S.sup[a.take]; }
    if(F.rel[df]===3) score(S,seat,2); else { F.aid[df]++; if(F.aid[df]>=F.rel[df]+1){ F.aid[df]=0; F.rel[df]++; score(S,seat,F.rel[df]===1?1:2); } }
    log(S,'🤝 '+S.seats[seat].name+' giúp '+FSHORT[df]+'.'); return true; }
  if(a.t==='quest'){ if(!cl) return false; const q=F.qv[a.q]; if(!q||CL[loc].s!==q.s) return false; const x=F.it.find(y=>y.id===a.a&&y.st==='r'&&y.n===q.a), y=F.it.find(z=>z.id===a.b&&z.st==='r'&&z.n===q.b&&z.id!==a.a); if(!x||!y) return false;
    x.st='x'; y.st='x'; if(a.draw){ draw(S,seat,2); } else score(S,seat,F.done[q.s]+1); F.done[q.s]++; F.qv[a.q]=F.qdeck.length?F.qdeck.pop():null; if(!F.qv[a.q]) F.qv.splice(a.q,1); log(S,'📜 Hoàn thành nhiệm vụ '+q.nm+'.'); return true; }
  if(a.t==='str'){ if(!cl) return false; const t=ready(F,'crossbow')[0]; if(!t||a.df===3||!has(S,loc,a.df)||S.seatOf[a.df]<0||(!S.C[loc].w[a.df]&&!lossList(S,loc,a.df).length)) return false; t.st='x'; hurt(S,loc,a.df,1,seat); hospital(S,loc); return true; }
  if(a.t==='rep'){ const h=ready(F,'hammer')[0], d=F.it.find(x=>x.id===a.it&&x.st==='d'); if(!h||!d) return false; h.st='x'; d.st='x'; return true; }
  if(a.t==='steal'){ if(F.char!=='Thief'||F.steal||!cl||a.tg===seat||!S.P[a.tg]||!S.P[a.tg].hand.length||!has(S,loc,S.seats[a.tg].fac)) return false; F.steal=1; const h=S.P[a.tg].hand; P.hand.push(h.splice(R(h.length),1)[0]); return true; }
  if(a.t==='labor'){ if(F.char!=='Tinker'||F.labor||!cl) return false; const i=S.disc.findIndex(x=>fits(x,CL[loc].s)); if(i<0) return false; F.labor=1; P.hand.push(S.disc.splice(i,1)[0]); return true; }
  return false; }
// ===================== MÁY CHƠI =====================
function valCard(c){ return c.k==='dom'?1:c.k==='amb'?4:c.k==='eff'?5:c.k==='item'?3+c.vp:c.k==='fav'?5:2; }
function moveOpts(S,f,minLeave){ const o=[]; for(let a=0;a<12;a++){ const w=S.C[a].w[f]; if(w<1) continue; CL[a].adj.forEach(b=>{ if(canMove(S,f,a,b)) o.push({a,b,w}); }); } return o; }
function foeOf(S,f,c){ return battleTargets(S,c,f).filter(x=>S.seatOf[x]>=0); }
function battleCands(S,seat,f,mk,base){ const o=[]; for(let c=0;c<12;c++){ if(!canBattle(S,seat,c)) continue; foeOf(S,f,c).forEach(df=>{ const aw=warriorsFor(S,c,f), dw=warriorsFor(S,c,df); let w=aw>dw?base+Math.min(3,aw-dw):(aw===dw?base-3:base-6); const bl=S.C[c].b.filter(x=>x!=='X').length+(S.keep===c?1:0)+S.C[c].wd*0.5+S.C[c].sy*1.5; w+=bl*1.2; const ds=S.seatOf[df]; if(ds>=0&&S.P[ds].vp>=Math.max(...S.P.map(p=>p.vp))-2&&S.P[ds].vp>8) w+=2.5; if(w>0) o.push({a:mk(c,df),w}); }); } return o; }
function cands(S,seat){ const f=S.seats[seat].fac, F=S.F[f], P=S.P[seat], L=[], st=S.st, me=n=>n; const hand=P.hand;
  const craftC=()=>{ hand.forEach((cd,i)=>{ if(canCraft(S,seat,i)) L.push({a:{t:'craft',i},w:9+(cd.vp||0)+(cd.k==='eff'?3:0)}); }); };
  if(S.pend){ const p=S.pend, bt=p.bt;
    if(p.k==='amb'){ const ai=hand.findIndex(x=>x.k==='amb'&&fits(x,CL[bt.c].s)&&!hasEff(S,bt.a,'scout')); const mine=warriorsFor(S,bt.c,f);
      const o={t:'amb',i:ai>=0?ai:-1,arm:hasEff(S,seat,'armor')&&mine>=1&&warriorsFor(S,bt.c,bt.af)>=2?1:0,sap:hasEff(S,seat,'sapper')&&mine>=1?1:0}; L.push({a:o,w:1}); }
    else if(p.k==='cnt'){ const ai=hand.findIndex(x=>x.k==='amb'&&fits(x,CL[bt.c].s)); L.push({a:{t:'cnt',i:bt.amb?ai:-1,arm:hasEff(S,seat,'armor')&&warriorsFor(S,bt.c,bt.af)>=1?1:0},w:1}); }
    else { let b=0,bv=99; hand.forEach((c,i)=>{ const v=valCard(c)+R(2)*0.5; if(v<bv){ bv=v; b=i; } }); L.push({a:{t:'disc',i:b},w:1}); }
    return L; }
  if(st==='bfx'){ if(hasEff(S,seat,'royal')&&!P.used.royal&&CL.filter((c,i)=>ruler(S,i)===f).length>=3) L.push({a:{t:'fx',e:'royal'},w:5});
    if(hasEff(S,seat,'stand')&&!P.used.stand){ const tg=S.P.map((x,i)=>i).filter(i=>i!==seat&&S.P[i].hand.length).sort((a,b)=>S.P[b].hand.length-S.P[a].hand.length)[0]; if(tg!=null) L.push({a:{t:'fx',e:'stand',tg},w:4}); }
    if(hasEff(S,seat,'bank')&&!P.used.bank){ const tg=S.P.map((x,i)=>i).filter(i=>i!==seat)[0]; if(tg!=null) L.push({a:{t:'fx',e:'bank',tg},w:3}); }
    L.push({a:{t:'ok'},w:0.1}); return L; }
  if(st==='setupM'){ const opts=[]; [S.keep].concat(CL[S.keep].adj).forEach(c=>{ if(open(S,c)>0) opts.push(c); }); const c=opts.sort((a,b)=>open(S,b)-open(S,a))[R(Math.min(2,opts.length))];
    S.F[0].todo.forEach(b=>L.push({a:{t:'setup',c,b},w:1})); return L; }
  if(st==='setupE'){ ['Builder','Charismatic','Commander','Despot'].forEach(l=>L.push({a:{t:'lead',l},w:1})); return L; }
  if(st==='setupV'){ ['Thief','Tinker','Ranger'].forEach(ch=>L.push({a:{t:'char',ch},w:1})); return L; }
  if(st==='setupV2'){ for(let i=12;i<19;i++) L.push({a:{t:'pawn',f:i},w:1}); return L; }
  if(f===0&&st==='mD'){ craftC(); const n=F.acts, mvOk=F.acts>0||F.mv>0;
    if(F.acts>0){ ['S','W','R'].forEach(t=>{ for(let c=0;c<12;c++) if(canBuildM(S,c,t)){ const k=onMap(S,0,'M:'+t); L.push({a:{t:'build',c,b:t},w:8+MVP[t][k]+(t==='R'&&k<2?3:0)+(t==='S'&&k<1?3:0)+(t==='W'&&k<1?1:0)}); } });
      if(!F.rec&&onMap(S,0,'M:R')&&supW(S,0)>0) L.push({a:{t:'recruit'},w:6+Math.min(3,onMap(S,0,'M:R'))});
      battleCands(S,seat,0,(c,df)=>({t:'battle',c,df,br:1}),5).forEach(x=>L.push(x));
      for(let c=0;c<12;c++){ const i=pickCardIdx(S,seat,CL[c].s); if(i>=0&&cnt(S.C[c],'M:S')&&onMap(S,0,'wd')<SUP.wd&&hand[i].k!=='item') L.push({a:{t:'wood',c,i},w:2}); }
      hand.forEach((cd,i)=>{ if(cd.s==='b'&&cd.k!=='dom'&&cd.k!=='eff'&&cd.k!=='item'&&!canCraft(S,seat,i)) L.push({a:{t:'bird',i},w:1.5}); }); }
    if(mvOk) moveOpts(S,0).forEach(m=>{ const rb=ruler(S,m.b); let w=2+(m.w>=3?1:0)+(rb!==0?1.5:0)+(foeOf(S,0,m.b).length?1.5:0)+(S.C[m.b].w[0]===0?1.5:0); if(F.mv>0) w+=1; L.push({a:{t:'move',a:m.a,b:m.b,n:Math.max(1,m.w-(m.w>2?1:0))},w}); });
    if(hasEff(S,seat,'tax')&&!P.used.tax){ const c=S.C.findIndex(x=>x.w[0]>2); if(c>=0) L.push({a:{t:'tax',c},w:2}); }
    L.push({a:{t:'end'},w:(F.acts===0&&F.mv===0)?3:0.3}); return L; }
  if(f===1&&st==='eB'){ hand.forEach((cd,i)=>{ if(cd.s==='b'&&F.bird>=1||F.added>=2) return; for(let col=0;col<4;col++){ const ok=cd.s==='b'?[1,1,0,0][col]*8:decOptions(S,col,cd).length; if(ok>0) L.push({a:{t:'add',i,col},w:2+Math.min(ok,4)*0.6+(col===1?1:0)+(col===0?0.5:0)-(cd.s==='b'?1.5:0)+(F.dec[col].length*-0.4)}); else L.push({a:{t:'add',i,col},w:0.02}); } });
    if(F.added>=1||!hand.length) L.push({a:{t:'end'},w:F.added>=2?50:0.4}); return L; }
  if(f===1&&st==='eD'){ craftC(); L.push({a:{t:'end'},w:1}); return L; }
  if(f===1&&st==='eR'){ const e=F.q[F.qi]; if(!e) return L; decOptions(S,e.col,e.card).forEach(o=>{ let w=1;
      if(e.col===0) L.push({a:{t:'rec',c:o.c},w:1+(S.C[o.c].w[1]<3?1:0)});
      else if(e.col===1){ const c=S.C[o.a]; w=1+(foeOf(S,1,o.b).length?2:0)+(ruler(S,o.b)!==1?1:0)+(c.b.indexOf('E:r')>=0&&c.w[1]<3?-1:0); L.push({a:{t:'move',a:o.a,b:o.b,n:Math.max(1,c.w[1]-(c.b.indexOf('E:r')>=0?1:0))},w:Math.max(0.2,w)}); }
      else if(e.col===2){ const aw=S.C[o.c].w[1], dw=warriorsFor(S,o.c,o.df); L.push({a:{t:'bat',c:o.c,df:o.df},w:Math.max(0.2,1+(aw-dw)+S.C[o.c].b.length)}); }
      else L.push({a:{t:'bld',c:o.c},w:2+CL[o.c].sl}); }); return L; }
  if(f===1&&st==='eL'){ bestL(S).forEach(l=>L.push({a:{t:'lead',l},w:1+R(3)})); return L; }
  if(f===2&&st==='aB'){ for(let c=0;c<12;c++){ if(canRevolt(S,c)) L.push({a:{t:'revolt',c},w:10}); if(canSpread(S,c)) L.push({a:{t:'spread',c},w:5+SYMV[onMap(S,2,'sy')]+(S.C[c].b.length?1:0)}); } L.push({a:{t:'end'},w:0.5}); return L; }
  if(f===2&&st==='aD'){ craftC(); hand.forEach((cd,i)=>{ if(onMap(S,2,'b')||F.sup.length<5) L.push({a:{t:'mob',i},w:(cd.k==='dom'?1:3)+(F.sup.length<3?2:0)}); if(S.C.some(c=>c.b.some(x=>x[0]==='A'&&fits(cd,x[2])))&&10-onMap(S,2,'w')-F.off>0&&F.off<4) L.push({a:{t:'train',i},w:4}); }); L.push({a:{t:'end'},w:1}); return L; }
  if(f===2&&st==='aE'){ if(F.ops>0){ for(let c=0;c<12;c++){ if(S.C[c].w[2]>0&&!S.C[c].sy&&onMap(S,2,'sy')<10) L.push({a:{t:'org',c},w:5+SYMV[onMap(S,2,'sy')]}); if(S.C[c].b.some(x=>x[0]==='A')&&10-onMap(S,2,'w')-F.off>0) L.push({a:{t:'rec',c},w:4}); }
      battleCands(S,seat,2,(c,df)=>({t:'bat',c,df}),4).forEach(x=>L.push(x)); moveOpts(S,2).forEach(m=>L.push({a:{t:'move',a:m.a,b:m.b,n:Math.max(1,m.w-1)},w:1.5})); }
    L.push({a:{t:'end'},w:F.ops<1?3:0.4}); return L; }
  if(f===3&&st==='vB'){ if(!F.slipped&&F.loc>=12) vNear(F.loc).forEach(to=>{ if(to<12) L.push({a:{t:'slip',to},w:0.7}); }); L.push({a:{t:'ok'},w:1}); return L; }
  if(f===3&&st==='vD'){ craftC(); const loc=F.loc, cl=loc<12;
    if(cl){ F.qv.forEach((q,qi)=>{ if(!q||CL[loc].s!==q.s) return; const x=ready(F,q.a)[0]; let y=F.it.filter(z=>z.st==='r'&&z.n===q.b&&(!x||z.id!==x.id))[0]; if(x&&y) L.push({a:{t:'quest',q:qi,a:x.id,b:y.id},w:9}); });
      if(S.C[loc].b.indexOf('X')>=0&&ready(F,'torch').length) L.push({a:{t:'exp'},w:8});
      [0,1,2].forEach(df=>{ if(S.seatOf[df]<0||!has(S,loc,df)||F.rel[df]<0) return; const ci=pickCardIdx(S,seat,CL[loc].s), it=F.it.find(z=>z.st==='r'&&(z.n!=='torch'||ready(F,'torch').length>1)); if(ci<0||!it||hand[ci].k==='item'&&false) return; const D=S.P[S.seatOf[df]]; const take=Object.keys(D.items).find(k=>D.items[k]>0); L.push({a:{t:'aid',df,i:ci,it:it.id,take:take||null},w:5+(take?3:0)+(F.rel[df]<3?1:2)}); });
      battleCands(S,seat,3,(c,df)=>({t:'bat',df}),3).forEach(x=>L.push(x));
      if(ready(F,'crossbow').length) [0,1,2].forEach(df=>{ if(S.seatOf[df]>=0&&has(S,loc,df)&&S.C[loc].w[df]>0) L.push({a:{t:'str',df},w:4}); });
      if(F.char==='Thief'&&!F.steal) [0,1,2].forEach(df=>{ const tg=S.seatOf[df]; if(tg>=0&&has(S,loc,df)&&S.P[tg].hand.length) L.push({a:{t:'steal',tg},w:4}); });
      if(F.char==='Tinker'&&!F.labor&&S.disc.some(x=>fits(x,CL[loc].s))) L.push({a:{t:'labor'},w:4}); }
    if(ready(F,'hammer').length){ const d=F.it.find(z=>z.st==='d'); if(d) L.push({a:{t:'rep',it:d.id},w:3}); }
    if(ready(F,'boot').length){ vNear(loc).forEach(to=>{ const need=(to<12&&[0,1,2].some(g=>S.seatOf[g]>=0&&F.rel[g]===-1&&has(S,to,g)))?2:1; if(ready(F,'boot').length<need) return; let w=1.5; if(to<12){ F.qv.forEach(q=>{ if(q&&q.s===CL[to].s) w+=1.5; }); if(S.C[to].b.indexOf('X')>=0) w+=2; [0,1,2].forEach(g=>{ if(S.seatOf[g]>=0&&has(S,to,g)&&F.rel[g]>=0) w+=1; }); } else if(F.it.some(z=>z.st==='d')) w+=1.5; if(to<12&&[0,1,2].some(g=>S.seatOf[g]>=0&&F.rel[g]===-1&&has(S,to,g))) w-=1; L.push({a:{t:'mv',to},w:Math.max(0.2,w)}); }); }
    L.push({a:{t:'end'},w:0.5}); return L; }
  return L; }
function botAction(S,seat,t){ const lvl=S.seats[seat].lvl||'med'; const L=cands(S,seat); if(!L.length) return null; let pick;
  if(lvl==='easy'){ const P=L.filter(x=>x.w>0.4); const A=P.length?P:L; pick=A[R(A.length)]; }
  else if(lvl==='hard'){ L.forEach(x=>x.s2=x.w*(0.85+Math.random()*0.3)); pick=L.sort((a,b)=>b.s2-a.s2)[0]; }
  else { const tot=sumA(L.map(x=>x.w)); let r=Math.random()*tot; pick=L[0]; for(const x of L){ r-=x.w; if(r<=0){ pick=x; break; } } }
  return pick.a; }
function timeoutAction(S,seat,t){ const L=cands(S,seat); if(!L.length) return null; const e=L.find(x=>x.a.t==='end'||x.a.t==='ok'||x.a.t==='amb'||x.a.t==='cnt'); if(e&&(S.st!=='eB'&&S.st!=='eR')) return e.a; const b=L.sort((a,b)=>b.w-a.w)[0]; return b.a; }
function tick(S,t){ return false; }
return {actor,newGame,apply,whoActs,botAction,timeoutAction,tick,CL,FOR,FPOS,FNAME,FSHORT,FCOL,SUITN,ITN,EFN,SUP,MVP,MCOST,SYMC,SYMV,ruler,has,open,str,onMap,supW,cands,canCraft,payPlan,canBuildM,canSpread,canRevolt,canMove,canBattle,battleTargets,foeOf,decOptions,bestL,vNear,vAdj,swordsReady,ready,lossList,cnt,bOf,fits,warriorsFor,decMatch,domWin,adjC,debug:false,QUESTS};
})();
if(typeof module!=='undefined') module.exports=RT;
