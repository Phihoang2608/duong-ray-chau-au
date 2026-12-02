/* ĐƯỜNG MÒN BỐN MÙA — luật chơi (games/duong-mon/game.js)
   Lối chơi theo board game "Parks" bản 1: 4 mùa, đường mòn dài dần, mỗi người 2 người leo núi.
   Tên, vườn, thẻ Mùa / Đồ dùng / Bình nước / thẻ Năm là nội dung tự soạn (vườn quốc gia & danh thắng Việt Nam). */
const DM_TOK=['F','M','S','W','A'];                    // Rừng, Núi, Nắng, Nước, Hoang dã
const DM_TN={F:'Rừng',M:'Núi',S:'Nắng',W:'Nước',A:'Động vật'};
const DM_MAXTOK=12, DM_SEASONS=4;

/* ---------- 48 vườn: tên, chi phí, cảnh ---------- */
// chi phí viết tắt: F rừng, M núi, S nắng, W nước, A hoang dã.  Điểm = số token - 1 (+1 nếu cần Hoang dã)
const DM_PARKS=[
 ['Vịnh Hạ Long','WWWSA','sea'],['Phong Nha – Kẻ Bàng','MMWWF','cave'],['Hang Sơn Đoòng','MMMWA','cave'],['Đỉnh Fansipan','MMMFS','peak'],
 ['Cúc Phương','FFFA','forest'],['Ba Vì','FFMS','forest'],['Tam Đảo','MMFW','peak'],['Hoàng Liên','MMFF','peak'],
 ['Hồ Ba Bể','WWFM','lake'],['Bái Tử Long','WWWS','sea'],['Xuân Thủy','WWSA','wetland'],['Xuân Sơn','FFMW','forest'],
 ['Bến En','WWFF','lake'],['Pù Mát','FFFMA','forest'],['Vũ Quang','FFWA','forest'],['Bạch Mã','MMFWS','peak'],
 ['Núi Chúa','SSMF','dry'],['Phước Bình','FFMS','forest'],['Chư Yang Sin','MMMF','peak'],['Bidoup – Núi Bà','MMFFS','peak'],
 ['Yok Đôn','SSFA','dry'],['Chư Mom Ray','FFMA','forest'],['Kon Ka Kinh','FFFM','forest'],['Cát Tiên','FFWWA','forest'],
 ['Lò Gò – Xa Mát','SSFF','dry'],['Côn Đảo','WWSSA','sea'],['Phú Quốc','WWSS','sea'],['U Minh Thượng','WWFFS','wetland'],
 ['U Minh Hạ','WWF','wetland'],['Tràm Chim','WWSA','wetland'],['Mũi Cà Mau','WWS','wetland'],['Du Già','MMS','peak'],
 ['Phia Oắc – Phia Đén','MMFW','peak'],['Tà Đùng','WWMF','lake'],['Thác Bản Giốc','WWMS','falls'],['Mù Cang Chải','SSMW','terrace'],
 ['Tràng An','MMWW','cave'],['Cao nguyên đá Đồng Văn','MMMS','peak'],['Đèo Mã Pì Lèng','MMSS','peak'],['Núi Langbiang','MMFF','peak'],
 ['Đồi cát Mũi Né','SSS','dune'],['Đảo Lý Sơn','WSS','sea'],['Cù Lao Chàm','WWSF','sea'],['Đầm Vân Long','WWMA','wetland'],
 ['Rừng tràm Trà Sư','WWFA','wetland'],['Hồ Thác Bà','WWM','lake'],['Vịnh Nha Trang','WWSS','sea'],['Ruộng bậc thang Hoàng Su Phì','SSWM','terrace']
].map((x,id)=>{ const c={F:0,M:0,S:0,W:0,A:0}; [...x[1]].forEach(k=>c[k]++); const n=x[1].length; return {id,name:x[0],c,pts:Math.max(2,n-1+(c.A?1:0)),scene:x[2]}; });

/* ---------- thẻ Mùa: mẫu thời tiết + hiệu ứng ---------- */
const DM_SEAS=[
 {id:0,name:'Xuân mưa phùn',w:['W','S'],eff:'f2w',txt:'Mỗi lần nhận Rừng, nhận thêm 1 Nước.'},
 {id:1,name:'Hè nắng gắt',w:['S','S','W'],eff:'gear',txt:'Mua Đồ dùng rẻ thêm 1 Nắng.'},
 {id:2,name:'Thu lá vàng',w:['S','W'],eff:'photo',txt:'Mỗi lần chụp ảnh, nhận thêm 1 Nắng.'},
 {id:3,name:'Đông sương giá',w:['W','W','S'],eff:'m2s',txt:'Mỗi lần nhận Núi, nhận thêm 1 Nắng.'},
 {id:4,name:'Mùa chim di cư',w:['S','W'],eff:'wild',txt:'Điểm Động vật: nhận thêm 1 Động vật.'},
 {id:5,name:'Mùa mưa rừng',w:['W','S','W'],eff:'rain',txt:'Đầu mùa đặt 1 Nước lên mỗi Vườn đang lật. Ai giữ chỗ hoặc thăm Vườn đó được nhận Nước.'},
 {id:6,name:'Mùa hoa nở',w:['S','W'],eff:'can',txt:'Mỗi lần nhận Bình nước, nhận thêm 1 Nắng.'},
 {id:7,name:'Mùa trăng sáng',w:['S','S','W'],eff:'moon',txt:'Người đầu tiên tới Cuối đường được thêm 1 Ảnh.'},
 {id:8,name:'Mùa sương mù',w:['W','S','S'],eff:'mdisc',txt:'Mua thẻ phong cảnh: bớt 1 Núi trong chi phí.'},
 {id:9,name:'Mùa gió lào',w:['S','W'],eff:'lodge',txt:'Điểm Xúc xắc: tung 2 lần, nhận cả hai.'}];

/* ---------- Đồ dùng (giá bằng Nắng) ---------- */
// k: disc (bớt 1 token loại x khi thăm vườn), sub (trả y thay cho x), site (đến điểm s nhận thêm x), photo, end (tới cuối đường nhận x), inst (nhận ngay), resv (vườn đã giữ chỗ bớt 1 token bất kỳ), fill (đến điểm s: đổ đầy 1 bình miễn phí)
const DM_GEAR=[
 {name:'Bản đồ rừng',cost:2,k:'disc',x:'F'},{name:'Bản đồ núi',cost:2,k:'disc',x:'M'},{name:'La bàn',cost:3,k:'disc',x:'W'},{name:'Kính râm',cost:3,k:'disc',x:'S'},
 {name:'Sổ tay thiên nhiên',cost:3,k:'disc',x:'A'},{name:'Nhật ký hành trình',cost:3,k:'resv'},
 {name:'Kem chống nắng',cost:1,k:'sub',x:'W',y:'S'},{name:'Áo mưa',cost:1,k:'sub',x:'S',y:'W'},{name:'Gậy leo núi',cost:2,k:'sub',x:'M',y:'F'},{name:'Rìu nhỏ',cost:2,k:'sub',x:'F',y:'M'},
 {name:'Giày leo núi',cost:1,k:'site',s:'nui',x:'S'},{name:'Võng',cost:1,k:'site',s:'rung',x:'S'},{name:'Kính bơi',cost:1,k:'site',s:'bien',x:'S'},{name:'Mũ rộng vành',cost:1,k:'site',s:'thunglung',x:'W'},
 {name:'Ống nhòm',cost:2,k:'site',s:'ngam',x:'A'},{name:'Bếp dã chiến',cost:2,k:'site',s:'dongvat',x:'S'},
 {name:'Chân máy ảnh',cost:2,k:'photo'},{name:'Đèn pin',cost:2,k:'end',x:'S'},{name:'Bình giữ nhiệt',cost:2,k:'fill',s:'rung'},{name:'Chai nước lớn',cost:2,k:'fill',s:'nui'},
 {name:'Túi ngủ',cost:1,k:'inst',g:{W:1,S:1}},{name:'Thức ăn khô',cost:2,k:'inst',g:{A:1}},{name:'Bộ sơ cứu',cost:1,k:'inst',g:{F:1,W:1}},{name:'Lều cắm trại',cost:3,k:'inst',g:{A:1,F:1}}
].map((g,id)=>Object.assign(g,{id}));
const DM_SITE_N={rung:'Rừng',nui:'Núi',thunglung:'Thung lũng',bien:'Biển',ngam:'Điểm ngắm cảnh',dongvat:'Động vật',xucxac:'Xúc xắc',cho:'Chợ đồ dùng',tram:'Trạm phong cảnh',thac:'Thác nước',hoangda:'Bãi thú hoang',nhanghi:'Nhà nghỉ',quansat:'Đài quan sát',song:'Bến sông'};
const DM_GEAR_TXT=g=>({disc:`Mua thẻ phong cảnh: bớt 1 ${DM_TN[g.x]}.`,sub:`Mua thẻ phong cảnh: được trả ${DM_TN[g.y]} thay cho ${DM_TN[g.x]}.`,site:`Mỗi lần dừng ở ${DM_SITE_N[g.s]}: nhận thêm 1 ${DM_TN[g.x]}.`,photo:'Mỗi lần chụp ảnh: nhận thêm 1 Nắng.',
  end:`Mỗi lần tới Cuối đường: nhận 1 ${DM_TN[g.x]}.`,inst:'Mua xong nhận ngay: '+Object.entries(g.g||{}).map(([k,v])=>v+' '+DM_TN[k]).join(', ')+'.',resv:'Mua thẻ đã dự trữ: bớt 1 token bất kỳ.',fill:`Mỗi lần dừng ở ${DM_SITE_N[g.s]}: đổ đầy 1 bình miễn phí.`})[g.k];

/* ---------- Bình nước (đổ Nước nhận trong lượt để nhận thưởng) ---------- */
const DM_CANS=[{g:{F:1}},{g:{F:1}},{g:{M:1}},{g:{M:1}},{g:{S:2}},{g:{S:2}},{g:{F:1,S:1}},{g:{M:1,S:1}},{g:{ph:1}},{g:{ph:1}},{g:{A:1}},{x:'wild'},{x:'wild'},{g:{S:1,ph:1}},{g:{M:1,F:1}}].map((c,id)=>Object.assign(c,{id}));
const DM_CAN_TXT=c=>c.x==='wild'?'Đổi 1 token bất kỳ lấy 1 Động vật.':'Nhận '+Object.entries(c.g).map(([k,v])=>v+' '+(k==='ph'?'Ảnh':DM_TN[k])).join(' + ')+'.';

/* ---------- thẻ Năm (mục tiêu bí mật) ---------- */
const DM_YEARS=[
 {name:'Năm của rừng xanh',k:'sym',x:'F',n:7,p:2},{name:'Năm của núi cao',k:'sym',x:'M',n:7,p:2},{name:'Năm nắng vàng',k:'sym',x:'S',n:7,p:2},{name:'Năm mưa thuận',k:'sym',x:'W',n:7,p:2},
 {name:'Năm muông thú',k:'sym',x:'A',n:3,p:3},{name:'Năm nhiếp ảnh',k:'ph',n:6,p:2},{name:'Năm khám phá',k:'parks',n:6,p:3},{name:'Năm trang bị',k:'gear',n:4,p:2},
 {name:'Năm sung túc',k:'any',n:12,p:3},{name:'Năm đầu đàn',k:'ph',n:9,p:3},{name:'Năm phượt thủ',k:'parks',n:8,p:3},{name:'Năm đủ đầy',k:'all',n:2,p:2}
].map((y,id)=>Object.assign(y,{id}));
const DM_YEAR_TXT=y=>({sym:`Có từ ${y.n} biểu tượng ${DM_TN[y.x]} trở lên trên các Vườn đã thăm`,ph:`Có từ ${y.n} Ảnh trở lên`,parks:`Thăm từ ${y.n} Vườn trở lên`,gear:`Có từ ${y.n} Đồ dùng trở lên`,any:`Có từ ${y.n} biểu tượng cùng một loại trên các Vườn đã thăm`,all:`Mỗi loại Rừng, Núi, Nắng, Nước có từ ${y.n} biểu tượng trở lên trên các Vườn đã thăm`})[y.k]+`: +${y.p} điểm.`;

/* ---------- điểm dừng ---------- */
const DM_BASIC=['rung','nui','thunglung','bien','ngam','dongvat','xucxac','cho','tram'], DM_ADV=[];
/* 6 mặt xúc xắc: 2 Nắng, 2 Nước, tích trữ Bình nước, 1 Động vật, 1 Núi, 1 Rừng */
const DM_DICE=[{g:{S:2},t:'2 Nắng'},{g:{W:2},t:'2 Nước'},{can:1,t:'Tích trữ 1 Bình nước'},{g:{A:1},t:'1 Động vật'},{g:{M:1},t:'1 Núi'},{g:{F:1},t:'1 Rừng'}];
const DM_SITE_TXT={rung:'Nhận 1 Rừng',nui:'Nhận 1 Núi',thunglung:'Nhận 2 Nắng',bien:'Nhận 2 Nước',ngam:'Rút 1 Bình nước, hoặc đổi 1 tài nguyên lấy 1 Ảnh và lấy Máy ảnh',dongvat:'Nhận 1 Động vật',xucxac:'Tung xúc xắc: 2 Nắng / 2 Nước / tích trữ Bình nước / 1 Động vật / 1 Núi / 1 Rừng',cho:'Mua 1 thẻ chức năng (Đồ dùng) bằng Nắng',tram:'Thăm (mua) 1 thẻ phong cảnh, hoặc dự trữ 1 thẻ; thẻ đã dự trữ mua bao nhiêu cũng được',thac:'Nhận 1 Nắng + 1 Nước',
  hoangda:'Đổi 1 token lấy 1 Hoang dã',nhanghi:'Đổi 2 token lấy 2 token khác loại (không lấy Hoang dã)',quansat:'Giữ chỗ hoặc thăm 1 Vườn, hoặc mua 1 Đồ dùng',song:'Trả 1 Nước để làm lại hành động của 1 điểm đang có người'};

const DM=(()=>{
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const nm=(S,i)=>S.seats[i].name;
  const tokN=P=>DM_TOK.reduce((s,k)=>s+P.t[k],0);
  const season=S=>DM_SEAS[S.season];
  const gearOf=P=>P.gear.map(i=>DM_GEAR[i]);
  const fx=(S,o)=>{ S.seq=(S.seq||0)+1; S.fx=Object.assign({n:S.seq,seat:S.turn},o); };

  /* ----- tạo ván ----- */
  function newGame(seats,t){ const n=seats.length;
    const yd=shuffle(DM_YEARS.map(y=>y.id)), cd=shuffle(DM_CANS.map(c=>c.id));
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map(()=>({t:{F:0,M:0,S:0,W:0,A:0},ph:0,parks:[],res:[],gear:[],cans:[],fill:[],fire:true,year:null,yopts:[yd.pop(),yd.pop()],h:[0,0],gw:0})),
      pdeck:shuffle(DM_PARKS.map(p=>p.id)), pvis:[], prain:{}, gdeck:shuffle(DM_GEAR.map(g=>g.id)), gvis:[], cdeck:cd, sdeck:shuffle(DM_SEAS.map(s=>s.id)),
      advLeft:shuffle(DM_ADV.slice()), adv:[], trail:[], wx:{}, endq:[], season:0, sIdx:0, first:0, cam:0, fhTaken:false, gearDisc:0,
      phase:'year', turn:0, pend:null, log:[], turnAt:t, turns:0, winner:-1, fx:null, seq:0, n};
    S.P.forEach(P=>{ P.cans.push(S.cdeck.pop()); P.fill.push(false); });
    for(let i=0;i<3;i++){ S.pvis.push(S.pdeck.pop()); S.gvis.push(S.gdeck.pop()); }
    S.first=Math.floor(Math.random()*n); S.cam=(S.first-1+n)%n; S.turn=S.first;
    S.season=S.sdeck[0]; buildTrail(S); startSeason(S);
    S.log.unshift('Mỗi người chọn 1 trong 2 thẻ Năm (mục tiêu bí mật).');
    // bot chọn thẻ Năm ngay
    S.seats.forEach((s,i)=>{ if(s.bot) S.P[i].year=S.P[i].yopts[0]; });
    checkYearDone(S,t); return S; }
  const DM_STOPS=9; /* 9 điểm dừng cố định giữa Đầu đường và Cuối đường, mỗi mùa xếp lại thứ tự */
  function buildTrail(S){ const all=shuffle(DM_BASIC.filter(k=>k!=='tram')); all.splice(4,0,'tram'); /* Trạm phong cảnh luôn ở ô thứ 5 */ S.trail=['dau'].concat(all,['cuoi']); S.endq=[]; }
  function startSeason(S){ const se=season(S); S.wx={}; let k=0; for(let i=2;i<S.trail.length-1;i++){ S.wx[i]=se.w[k%se.w.length]; k++; }
    S.P.forEach(P=>{ P.h=[0,0]; }); S.fhTaken=false; S.gearN=0; S.prain={}; S.moonDone=false;
    if(se.eff==='rain') S.pvis.forEach(id=>{ S.prain[id]=1; });
    S.log.unshift('Mùa '+(S.sIdx+1)+': '+se.name+'. '+se.txt); }
  function checkYearDone(S,t){ if(S.phase==='year'&&S.P.every(P=>P.year!=null)){ S.phase='play'; S.turn=S.first; S.turnAt=t; S.log.unshift(nm(S,S.turn)+' đi trước.'); } }

  /* ----- nhận token (hiệu ứng mùa + đồ dùng) ----- */
  function gain(S,seat,k,n,src){ const P=S.P[seat]; if(!n) return; P.t[k]+=n; if(k==='W') P.gw+=n;
    const e=season(S).eff; if(src!=='bonus'){ if(e==='f2w'&&k==='F'){ P.t.W+=n; P.gw+=n; } if(e==='m2s'&&k==='M') P.t.S+=n; } }
  function gainG(S,seat,g,src){ Object.entries(g||{}).forEach(([k,v])=>{ if(k==='ph') S.P[seat].ph+=v; else gain(S,seat,k,v,src); }); }

  /* ----- chi phí vườn ----- */
  function parkCost(S,P,pid,reserved){ const c=Object.assign({},DM_PARKS[pid].c); const e=season(S).eff;
    gearOf(P).forEach(g=>{ if(g.k==='disc'&&c[g.x]>0) c[g.x]--; }); if(e==='mdisc'&&c.M>0) c.M--;
    let any=reserved&&gearOf(P).some(g=>g.k==='resv')?1:0; return {c,any}; }
  // tìm cách trả: dùng đúng loại, đồ dùng đổi loại, rồi Hoang dã thay thế. Trả về bảng token cần trả hoặc null
  function payPlan(S,P,pid,reserved){ const {c,any}=parkCost(S,P,pid,reserved); const have=Object.assign({},P.t), pay={F:0,M:0,S:0,W:0,A:0};
    const subs=gearOf(P).filter(g=>g.k==='sub');
    let need={F:c.F,M:c.M,S:c.S,W:c.W}, needA=c.A;
    // Hoang dã bắt buộc trong chi phí phải trả bằng Hoang dã
    if(have.A<needA) return null; have.A-=needA; pay.A+=needA;
    ['F','M','S','W'].forEach(k=>{ const u=Math.min(have[k],need[k]); have[k]-=u; pay[k]+=u; need[k]-=u; });
    subs.forEach(g=>{ const u=Math.min(have[g.y],need[g.x]); have[g.y]-=u; pay[g.y]+=u; need[g.x]-=u; });
    let rest=need.F+need.M+need.S+need.W; rest=Math.max(0,rest-any); if(have.A<rest) return null; have.A-=rest; pay.A+=rest;
    // "bớt 1 token bất kỳ" chưa dùng thì hoàn lại 1 token đã trả (ưu tiên Hoang dã)
    if(any&&(need.F+need.M+need.S+need.W)===0){ for(const k of ['A','S','W','F','M']) if(pay[k]>0&&!(k==='A'&&pay.A<=c.A)){ pay[k]--; break; } }
    return pay; }
  const canVisit=(S,P,pid,res)=>!!payPlan(S,P,pid,res);
  function gearCost(S,seat,gid,atEnd){ let c=DM_GEAR[gid].cost; if(atEnd&&S.gearN<(S.n>=4?2:1)) c--; if(season(S).eff==='gear') c--; return Math.max(0,c); }
  const photoCost=(S,P,seat)=>1; /* chụp ảnh: đổi 1 tài nguyên lấy 1 ảnh */
  function photoBonus(S,seat){ const P=S.P[seat]; if(season(S).eff==='photo') gain(S,seat,'S',1,'bonus'); if(gearOf(P).some(g=>g.k==='photo')) gain(S,seat,'S',1,'bonus'); }

  /* ----- di chuyển ----- */
  const occupied=(S,pos)=>S.P.some(P=>P.h.includes(pos));
  function onTrail(S){ let n=0; S.P.forEach(P=>P.h.forEach(x=>{ if(x<S.trail.length-1) n++; })); return n; }
  function siteDoable(S,seat,pos,from){ const P=S.P[seat], s=S.trail[pos], tn=tokN(P)+(S.wx[pos]?1:0);
    if(s==='hoangda') return season(S).eff==='wild'||tn>=1;
    if(s==='nhanghi') return tn>=(season(S).eff==='lodge'?1:2);
    if(s==='quansat'||s==='cho'||s==='tram'||s==='xucxac'||s==='dongvat') return true;
    if(s==='ngam') return S.cdeck.length>0||tn>=photoCost(S,P,seat);
    if(s==='song'){ const w=P.t.W+(S.wx[pos]==='W'?1:0); if(w<1) return false; const rest=tn-1; return copyTargets(S,seat,pos,from).some(i=>copyOk(S,seat,i,rest)); }
    return true; }
  function copyTargets(S,seat,pos,from){ const out=[]; for(let i=1;i<S.trail.length-1;i++){ if(i===pos||i===from) continue; const s=S.trail[i]; if(s==='song') continue; if(occupied(S,i)) out.push(i); } return out; }
  function copyOk(S,seat,i,toks){ const s=S.trail[i]; if(s==='hoangda') return season(S).eff==='wild'||toks>=1; if(s==='nhanghi') return toks>=(season(S).eff==='lodge'?1:2); if(s==='ngam') return S.cdeck.length>0||toks>=photoCost(S,S.P[seat],seat); return true; }
  function legalMoves(S,seat){ const P=S.P[seat], E=S.trail.length-1, out=[]; if(onTrail(S)===1){ P.h.forEach((x,h)=>{ if(x<E) out.push({h,to:E,fire:false}); }); return out; }
    P.h.forEach((x,h)=>{ if(x>=E) return; if(h===1&&P.h[0]===P.h[1]) return;
      for(let to=x+1;to<=E;to++){ if(to===E){ out.push({h,to,fire:false}); continue; } const occ=occupied(S,to); if(occ&&!P.fire) continue; if(!siteDoable(S,seat,to,x)) continue; out.push({h,to,fire:occ}); } });
    return out; }

  /* ----- hành động tại điểm dừng ----- */
  function doSite(S,seat,pos,copy){ const P=S.P[seat], s=S.trail[pos], who=nm(S,seat);
    const siteGear=()=>{ if(copy) return; gearOf(P).forEach(g=>{ if(g.k==='site'&&g.s===s) gain(S,seat,g.x,1,'gear'); if(g.k==='fill'&&g.s===s){ const i=P.fill.indexOf(false); if(i>=0){ P.fill[i]=true; canReward(S,seat,P.cans[i]); S.log.unshift(who+' đổ đầy bình nhờ '+g.name+'.'); } } }); };
    switch(s){
      case 'rung': gain(S,seat,'F',1); siteGear(); return null;
      case 'nui': gain(S,seat,'M',1); siteGear(); return null;
      case 'thunglung': gain(S,seat,'S',2); siteGear(); return null;
      case 'bien': gain(S,seat,'W',2); siteGear(); return null;
      case 'thac': gain(S,seat,'S',1); gain(S,seat,'W',1); siteGear(); return null;
      case 'ngam': siteGear(); return {k:'vista'};
      case 'hoangda': siteGear(); if(season(S).eff==='wild'){ gain(S,seat,'A',1); return null; } return {k:'pay',n:1,why:'wild'};
      case 'nhanghi': siteGear(); return {k:'lodge',n:season(S).eff==='lodge'?1:2};
      case 'quansat': return {k:'act',where:'look'};
      case 'dongvat': gain(S,seat,'A',season(S).eff==='wild'?2:1); siteGear(); return null;
      case 'xucxac': { siteGear(); const n=season(S).eff==='lodge'?2:1; const fs=[]; for(let r=0;r<n;r++){ const f=Math.floor(Math.random()*6); fs.push(f); const d=DM_DICE[f];
          if(d.can){ if(!drawCan(S,seat)) gain(S,seat,'W',1); } else gainG(S,seat,d.g); S.log.unshift(who+' tung xúc xắc: '+d.t+'.'); }
        fx(S,{t:'dice',f:fs}); return null; }
      case 'cho': siteGear(); return {k:'act',where:'shop'};
      case 'tram': siteGear(); return {k:'act',where:'park'};
      case 'song': P.t.W--; return {k:'river',pos}; }
    return null; }
  function canReward(S,seat,cid){ const c=DM_CANS[cid], P=S.P[seat];
    if(c.x==='wild'){ const k=['S','W','F','M'].sort((a,b)=>P.t[b]-P.t[a])[0]; if(P.t[k]>0){ P.t[k]--; P.t.A++; } return; }
    gainG(S,seat,c.g,'bonus'); }
  function drawCan(S,seat){ const P=S.P[seat]; if(!S.cdeck.length) return false; P.cans.push(S.cdeck.pop()); P.fill.push(false); if(season(S).eff==='can') gain(S,seat,'S',1,'bonus'); return true; }

  /* ----- vườn, đồ dùng, ảnh ----- */
  function takeRain(S,seat,pid){ if(S.prain[pid]){ delete S.prain[pid]; gain(S,seat,'W',1,'bonus'); } }
  function reservePark(S,seat,src,i){ const P=S.P[seat]; let pid;
    if(src==='deck'){ if(!S.pdeck.length) return false; pid=S.pdeck.pop(); } else { pid=S.pvis[i]; if(pid==null) return false; S.pvis.splice(i,1); takeRain(S,seat,pid); if(S.pdeck.length) S.pvis.push(S.pdeck.pop()); }
    P.res.push(pid); S.log.unshift(nm(S,seat)+' giữ chỗ '+DM_PARKS[pid].name+'.'); return true; }
  function visitPark(S,seat,src,i){ const P=S.P[seat]; const pid=src==='res'?P.res[i]:S.pvis[i]; if(pid==null) return false;
    if(src!=='res') takeRain(S,seat,pid);
    const pay=payPlan(S,P,pid,src==='res'); if(!pay) return false; DM_TOK.forEach(k=>P.t[k]-=pay[k]);
    if(src==='res') P.res.splice(i,1); else { S.pvis.splice(i,1); if(S.pdeck.length) S.pvis.push(S.pdeck.pop()); }
    P.parks.push(pid); S.log.unshift(nm(S,seat)+' thăm '+DM_PARKS[pid].name+' (+'+DM_PARKS[pid].pts+' điểm)!'); fx(S,{t:'park',pid}); return true; }
  function buyGear(S,seat,i,atEnd){ const P=S.P[seat], gid=S.gvis[i]; if(gid==null) return false; const c=gearCost(S,seat,gid,atEnd); if(P.t.S<c) return false;
    P.t.S-=c; S.gvis.splice(i,1); if(S.gdeck.length) S.gvis.push(S.gdeck.pop()); P.gear.push(gid); if(atEnd) S.gearN++;
    const g=DM_GEAR[gid]; if(g.k==='inst') gainG(S,seat,g.g,'bonus'); S.log.unshift(nm(S,seat)+' mua '+g.name+'.'); fx(S,{t:'gear'}); return true; }
  // trả token theo lựa chọn người chơi
  function payToks(P,toks,n,noA){ let s=0; for(const k of DM_TOK){ const v=+(toks&&toks[k])||0; if(v<0||v>P.t[k]) return false; if(noA&&k==='A'&&v) return false; s+=v; } if(s!==n) return false; DM_TOK.forEach(k=>P.t[k]-=(+(toks[k])||0)); return true; }

  /* ----- vòng lượt ----- */
  function afterAction(S,seat,t){ const P=S.P[seat];
    if(P.gw>0&&P.fill.includes(false)&&P.t.W>0){ S.pend={k:'can'}; return; }
    finishTurn(S,seat,t); }
  function finishTurn(S,seat,t){ const P=S.P[seat]; S.pend=null; P.gw=0;
    let over=tokN(P)-DM_MAXTOK; if(over>0){ const order=['S','W','F','M','A']; while(over>0){ const k=order.slice().sort((a,b)=>P.t[b]-P.t[a])[0]; P.t[k]--; over--; } S.log.unshift(nm(S,seat)+' bỏ bớt token về 12.'); }
    nextTurn(S,t); }
  function nextTurn(S,t){ const E=S.trail.length-1; const n=S.n;
    if(S.P.every(P=>P.h[0]>=E&&P.h[1]>=E)){ endSeason(S,t); return; }
    let nx=S.turn; for(let k=0;k<n;k++){ nx=(nx+1)%n; const P=S.P[nx]; if(P.h[0]<E||P.h[1]<E) break; }
    S.turn=nx; S.turnAt=t; S.turns++; }
  function endSeason(S,t){ S.phase='camphoto'; S.pend={k:'camphoto'}; S.turnAt=t;
    const P=S.P[S.cam]; if(tokN(P)<1){ upkeep(S,t); return; }
    if(S.seats[S.cam].bot){ const k=['S','W','F','M','A'].sort((a,b)=>P.t[b]-P.t[a])[0]; if(P.t[k]>0&&wantPhoto(S,S.cam,k)){ P.t[k]--; P.ph++; S.log.unshift(nm(S,S.cam)+' chụp ảnh cuối mùa bằng Máy ảnh.'); } upkeep(S,t); } }
  function wantPhoto(S,seat,k){ return k==='S'||k==='W'||tokN(S.P[seat])>8; }
  function upkeep(S,t){ S.pend=null; S.P.forEach(P=>{ P.fill=P.fill.map(()=>false); });
    if(S.sIdx>=DM_SEASONS-1){ finish(S); return; }
    S.sIdx++; S.season=S.sdeck[S.sIdx]; buildTrail(S); startSeason(S);
    S.phase='play'; S.turn=S.first; S.turnAt=t; S.turns++; S.log.unshift(nm(S,S.first)+' (Người đi đầu) đi trước mùa mới.'); fx(S,{t:'season'}); }

  /* ----- điểm ----- */
  function syms(P){ const c={F:0,M:0,S:0,W:0,A:0}; P.parks.forEach(id=>DM_TOK.forEach(k=>c[k]+=DM_PARKS[id].c[k])); return c; }
  function yearPts(P){ if(P.year==null) return 0; const y=DM_YEARS[P.year], c=syms(P);
    const ok={sym:()=>c[y.x]>=y.n,ph:()=>P.ph>=y.n,parks:()=>P.parks.length>=y.n,gear:()=>P.gear.length>=y.n,any:()=>Math.max(c.F,c.M,c.S,c.W)>=y.n,all:()=>['F','M','S','W'].every(k=>c[k]>=y.n)}[y.k]();
    return ok?y.p:0; }
  function score(S,i,reveal){ const P=S.P[i]; const pk=P.parks.reduce((s,id)=>s+DM_PARKS[id].pts,0); const yr=reveal?yearPts(P):0; const fh=S.first===i?1:0;
    return {parks:pk,photos:P.ph,year:yr,first:fh,total:pk+P.ph+yr+fh}; }
  function finish(S){ S.phase='over'; S.pend=null; let w=0,b=-1,bp=-1; S.P.forEach((P,i)=>{ const s=score(S,i,true).total; if(s>b||(s===b&&P.parks.length>bp)){ b=s; w=i; bp=P.parks.length; } });
    S.winner=w; S.log.unshift(nm(S,w)+' thắng với '+b+' điểm!'); fx(S,{t:'over'}); }

  /* ----- áp dụng hành động ----- */
  function apply(S,seat,a,t){ if(!S||!a) return false; const P=S.P[seat]; if(!P) return false; const who=nm(S,seat);
    if(S.phase==='year'){ if(a.t!=='year'||P.year!=null||P.yopts.indexOf(a.y)<0) return false; P.year=a.y; checkYearDone(S,t); return true; }
    if(S.phase==='camphoto'){ if(seat!==S.cam) return false;
      if(a.t==='skip'){ upkeep(S,t); return true; }
      if(a.t==='pay'&&payToks(P,a.toks,1)){ P.ph++; S.log.unshift(who+' chụp ảnh cuối mùa bằng Máy ảnh.'); fx(S,{t:'photo'}); upkeep(S,t); return true; } return false; }
    if(S.phase!=='play'||seat!==S.turn) return false;
    const E=S.trail.length-1, pd=S.pend;
    if(!pd){ if(a.t!=='move') return false; const mv=legalMoves(S,seat).find(m=>m.h===a.h&&m.to===a.to); if(!mv) return false;
      const from=P.h[a.h]; P.h[a.h]=a.to; P.gw=0; if(mv.fire){ P.fire=false; }
      if(S.wx[a.to]){ gain(S,seat,S.wx[a.to],1,'bonus'); delete S.wx[a.to]; }
      fx(S,{t:'move',h:a.h,from,to:a.to});
      if(a.to===E){ P.fire=true; S.endq.push(seat); gearOf(P).forEach(g=>{ if(g.k==='end') gain(S,seat,g.x,1,'gear'); });
        if(season(S).eff==='moon'&&!S.moonDone){ S.moonDone=true; P.ph++; S.log.unshift(who+' tới Cuối đường đầu tiên: +1 Ảnh (Mùa trăng sáng).'); }
        S.log.unshift(who+' tới Cuối đường.'); S.pend={k:'act',where:'end'}; return true; }
      S.log.unshift(who+' dừng ở '+DM_SITE_N[S.trail[a.to]]+(mv.fire?' (dùng lửa trại)':'')+'.');
      const p=doSite(S,seat,a.to); if(p){ S.pend=p; return true; } afterAction(S,seat,t); return true; }
    // ----- đang chờ lựa chọn -----
    switch(pd.k){
      case 'vista': if(a.t==='can'){ if(!drawCan(S,seat)) return false; S.log.unshift(who+' rút 1 Bình nước.'); afterAction(S,seat,t); return true; }
        if(a.t==='photo'){ const n=photoCost(S,P,seat); if(!payToks(P,a.toks,n)) return false; P.ph++; S.cam=seat; photoBonus(S,seat); S.log.unshift(who+' chụp ảnh và lấy Máy ảnh.'); fx(S,{t:'photo'}); afterAction(S,seat,t); return true; }
        return false;
      case 'pay': if(a.t!=='pay'||!payToks(P,a.toks,1)) return false; gain(S,seat,'A',1,'bonus'); S.log.unshift(who+' đổi lấy 1 Hoang dã.'); afterAction(S,seat,t); return true;
      case 'lodge': { if(a.t!=='lodge') return false; const give=a.toks||{}, get=a.get||{}; const gk=Object.keys(get).filter(k=>get[k]>0);
        if(gk.some(k=>k==='A'||!DM_TOK.includes(k))) return false; if(gk.reduce((s,k)=>s+get[k],0)!==2) return false; if(gk.some(k=>(+give[k]||0)>0)) return false;
        if(!payToks(P,give,pd.n)) return false; gk.forEach(k=>gain(S,seat,k,get[k])); S.log.unshift(who+' đổi token ở Nhà nghỉ.'); afterAction(S,seat,t); return true; }
      case 'river': { if(a.t==='skip'){ P.t.W++; S.log.unshift(who+' không làm lại hành động nào.'); afterAction(S,seat,t); return true; }
        if(a.t!=='copy') return false; if(copyTargets(S,seat,pd.pos).indexOf(a.pos)<0||!copyOk(S,seat,a.pos,tokN(P))) return false; S.log.unshift(who+' làm lại hành động '+DM_SITE_N[S.trail[a.pos]]+'.');
        const s=S.trail[a.pos]; if(s==='quansat'){ S.pend={k:'act',where:'look'}; return true; }
        if(s==='hoangda'&&tokN(P)<1&&season(S).eff!=='wild') return false; if(s==='nhanghi'&&tokN(P)<(season(S).eff==='lodge'?1:2)) return false;
        const p=doSite(S,seat,a.pos,true); if(p){ S.pend=p; return true; } afterAction(S,seat,t); return true; }
      case 'act': { const end=pd.where==='end', w=pd.where;
        if(a.t==='pass'){ afterAction(S,seat,t); return true; }
        if(pd.chain&&!(a.t==='visit'&&a.src==='res')) return false;
        if(w==='shop'&&a.t!=='gear') return false;
        if(w==='park'&&!(a.t==='visit'||a.t==='reserve')) return false;
        if(a.t==='reserve'){ if(!reservePark(S,seat,a.src,a.i)) return false; if(end&&!S.fhTaken){ S.fhTaken=true; S.first=seat; S.log.unshift(who+' nhận thẻ Người đi đầu.'); } afterAction(S,seat,t); return true; }
        if(a.t==='visit'){ if(!visitPark(S,seat,a.src,a.i)) return false;
          /* thẻ đã dự trữ: mua liền nhiều thẻ một lúc nếu đủ tài nguyên */
          if(a.src==='res'&&P.res.some(id=>canVisit(S,P,id,true))){ S.pend={k:'act',where:w,chain:true}; return true; }
          afterAction(S,seat,t); return true; }
        if(a.t==='gear'){ if(!buyGear(S,seat,a.i,end)) return false; afterAction(S,seat,t); return true; }
        if(a.t==='photo'&&end&&!pd.chain){ const n=photoCost(S,P,seat); if(!payToks(P,a.toks,n)) return false; P.ph++; photoBonus(S,seat); S.log.unshift(who+' chụp 1 Ảnh.'); fx(S,{t:'photo'}); afterAction(S,seat,t); return true; }
        return false; }
      case 'can': { if(a.t==='done'){ finishTurn(S,seat,t); return true; }
        if(a.t!=='fill') return false; const i=a.i; if(P.fill[i]!==false||P.t.W<1||P.gw<1) return false; P.t.W--; P.gw--; P.fill[i]=true; canReward(S,seat,P.cans[i]);
        S.log.unshift(who+' đổ đầy bình: '+DM_CAN_TXT(DM_CANS[P.cans[i]])); fx(S,{t:'can'});
        if(!(P.gw>0&&P.fill.includes(false)&&P.t.W>0)) finishTurn(S,seat,t); return true; } }
    return false; }

  const whoActs=S=>S.phase==='year'?S.P.map((P,i)=>P.year==null?i:-1).filter(i=>i>=0):S.phase==='camphoto'?[S.cam]:S.phase==='play'?[S.turn]:[];

  /* ----- máy chơi ----- */
  function targetNeed(S,seat){ const P=S.P[seat]; const cands=P.res.map(id=>({id,res:true})).concat(S.pvis.map(id=>({id,res:false})));
    let best=null; cands.forEach(c=>{ const {c:cost}=parkCost(S,P,c.id,c.res); let miss=0; DM_TOK.forEach(k=>miss+=Math.max(0,cost[k]-P.t[k])); const v=DM_PARKS[c.id].pts*2-miss*1.6+(c.res?1:0); if(!best||v>best.v) best={v,c,cost,miss}; });
    return best; }
  function tokValue(S,seat,k,n,tg){ const P=S.P[seat]; let v=0; for(let i=0;i<n;i++){ const need=tg?Math.max(0,tg.cost[k]-P.t[k]-i):0; v+=need>0?2.2:(k==='A'?1.6:k==='S'?0.9:0.6); } return v; }
  function moveValue(S,seat,m,tg,lvl){ const P=S.P[seat], E=S.trail.length-1, s=S.trail[m.to], dist=m.to-P.h[m.h];
    let v=0; const w=S.wx[m.to]; if(w) v+=tokValue(S,seat,w,1,tg);
    if(m.to===E){ const can=P.res.concat(S.pvis).some((id,j)=>canVisit(S,P,id,j<P.res.length)); v+=can?6:(P.t.S>=2?2.2:1.2); v-=dist*(lvl==='hard'?0.55:0.4); const ahead=S.trail.length-1-P.h[1-m.h]; if(P.h[1-m.h]>=E) v+=1; return v; }
    v+=({rung:tokValue(S,seat,'F',1,tg),nui:tokValue(S,seat,'M',1,tg),thunglung:tokValue(S,seat,'S',2,tg),bien:tokValue(S,seat,'W',2,tg)+(P.fill.includes(false)?1.2:0),thac:tokValue(S,seat,'S',1,tg)+tokValue(S,seat,'W',1,tg),
      ngam:(P.cans.length<3&&S.cdeck.length?1.8:1.2),dongvat:tokValue(S,seat,'A',1,tg)+0.4,xucxac:1.7,cho:S.gvis.some(g=>P.t.S>=gearCost(S,seat,g,false))&&P.gear.length<5?2.6:0.2,tram:P.res.concat(S.pvis).some((id,j)=>canVisit(S,P,id,j<P.res.length))?6.5:(P.res.length<2?1.6:0.3),hoangda:2.0,nhanghi:1.6,quansat:P.res.concat(S.pvis).some((id,j)=>canVisit(S,P,id,j<P.res.length))?6:1.5,song:1.2})[s]||0;
    if(m.fire) v-=1.2; v-=Math.max(0,dist-1)*(lvl==='hard'?0.5:0.35); return v; }
  function bestAct(S,seat,end,w,chain){ const P=S.P[seat]; const opts=[];
    if(w!=='shop') P.res.forEach((id,i)=>{ if(canVisit(S,P,id,true)) opts.push({v:10+DM_PARKS[id].pts,a:{t:'visit',src:'res',i}}); });
    if(!chain&&w!=='shop') S.pvis.forEach((id,i)=>{ if(canVisit(S,P,id,false)) opts.push({v:10+DM_PARKS[id].pts,a:{t:'visit',src:'board',i}}); });
    if(!chain&&w!=='park') S.gvis.forEach((gid,i)=>{ const c=gearCost(S,seat,gid,end); if(P.t.S>=c&&P.gear.length<5) opts.push({v:3.5-c*0.4+(S.sIdx<2?1:0),a:{t:'gear',i}}); });
    if(end&&!chain){ const n=photoCost(S,P,seat); if(tokN(P)>=n) opts.push({v:tokN(P)>6?3.6:2.0,a:{t:'photo',toks:cheapToks(P,n)}}); }
    const tg=targetNeed(S,seat); if(!chain&&w!=='shop'&&P.res.length<2&&S.pvis.length) opts.push({v:(end&&!S.fhTaken?3.2:2.2)+(tg&&tg.miss<=3?0.5:0),a:{t:'reserve',src:'board',i:S.pvis.indexOf(bestBoardPark(S,P))}});
    opts.push({v:0.1,a:{t:'pass'}}); opts.sort((a,b)=>b.v-a.v); return opts[0].a; }
  function bestBoardPark(S,P){ return S.pvis.slice().sort((a,b)=>DM_PARKS[b].pts-DM_PARKS[a].pts)[0]; }
  function cheapToks(P,n){ const toks={}; const order=['S','W','F','M'].sort((a,b)=>P.t[b]-P.t[a]).concat(['A']); let left=n; for(const k of order){ const u=Math.min(P.t[k],left); if(u){ toks[k]=u; left-=u; } if(!left) break; } return toks; }
  function botAction(S,seat,t){ const P=S.P[seat], lvl=S.seats[seat].lvl||'med';
    if(S.phase==='year'){ return P.year==null?{t:'year',y:P.yopts[0]}:null; }
    if(S.phase==='camphoto'){ if(seat!==S.cam) return null; const k=['S','W','F','M','A'].sort((a,b)=>P.t[b]-P.t[a])[0]; return P.t[k]>0&&wantPhoto(S,seat,k)?{t:'pay',toks:{[k]:1}}:{t:'skip'}; }
    if(S.phase!=='play'||S.turn!==seat) return null; const pd=S.pend;
    if(!pd){ const ms=legalMoves(S,seat); if(!ms.length) return null; const tg=targetNeed(S,seat); const rnd=lvl==='easy'?1.6:lvl==='hard'?0:0.5;
      let best=null; ms.forEach(m=>{ const v=moveValue(S,seat,m,tg,lvl)+Math.random()*rnd; if(!best||v>best.v) best={v,m}; }); return {t:'move',h:best.m.h,to:best.m.to}; }
    switch(pd.k){
      case 'vista': { const n=photoCost(S,P,seat); return (tokN(P)>=n&&(P.cans.length>=3||!S.cdeck.length||tokN(P)>7))?{t:'photo',toks:cheapToks(P,n)}:(S.cdeck.length?{t:'can'}:{t:'photo',toks:cheapToks(P,n)}); }
      case 'pay': return {t:'pay',toks:cheapToks(P,1)};
      case 'lodge': { const tg=targetNeed(S,seat); const give=cheapToks(P,pd.n); const want=['F','M','S','W'].filter(k=>!give[k]).sort((a,b)=>((tg?tg.cost[b]-P.t[b]:0)-(tg?tg.cost[a]-P.t[a]:0)));
        const get={}; get[want[0]]=(get[want[0]]||0)+1; get[want[1]||want[0]]=(get[want[1]||want[0]]||0)+1; return {t:'lodge',toks:give,get}; }
      case 'river': { const tg=copyTargets(S,seat,pd.pos).filter(i=>copyOk(S,seat,i,tokN(P))); if(!tg.length) return {t:'skip'}; const pref=['quansat','bien','thunglung','thac','nui','rung','hoangda','ngam','nhanghi']; tg.sort((a,b)=>pref.indexOf(S.trail[a])-pref.indexOf(S.trail[b])); return {t:'copy',pos:tg[0]}; }
      case 'act': return bestAct(S,seat,pd.where==='end',pd.where,pd.chain);
      case 'can': { const i=P.fill.indexOf(false); return i>=0?{t:'fill',i}:{t:'done'}; } }
    return null; }
  function timeoutAction(S,seat,t){ return botAction(S,seat,t); }
  return {DICE:DM_DICE,newGame,apply,whoActs,botAction,timeoutAction,legalMoves,score,syms,yearPts,payPlan,canVisit,parkCost,gearCost,photoCost,copyTargets,copyOk,tokN,season,gearOf,tick:()=>false};
})();
if(typeof module!=='undefined') module.exports={DM,DM_PARKS,DM_GEAR,DM_CANS,DM_YEARS,DM_SEAS};
