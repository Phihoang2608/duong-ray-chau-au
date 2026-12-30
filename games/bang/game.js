/* ===================== BẮN! MIỀN VIỄN TÂY — LUẬT CHƠI + MÁY ===================== */
// Bộ 80 lá: 63 lá nâu (dùng ngay) + 17 lá xanh (đặt trước mặt).
const BG_TYPES=[
  {k:'bang',n:25,blue:0,name:'BẮN!',sh:'Bắn 1 người trong tầm súng'},
  {k:'missed',n:12,blue:0,name:'Trượt rồi!',sh:'Né 1 phát BẮN!'},
  {k:'beer',n:6,blue:0,name:'Bia',sh:'Hồi 1 máu'},
  {k:'panic',n:4,blue:0,name:'Đe dọa',sh:'Lấy 1 lá của người ở khoảng cách 1'},
  {k:'cat',n:4,blue:0,name:'Quậy phá',sh:'Bắt 1 người bỏ 1 lá'},
  {k:'stage',n:2,blue:0,name:'Xe ngựa',sh:'Rút 2 lá'},
  {k:'wells',n:1,blue:0,name:'Chuyến hàng lớn',sh:'Rút 3 lá'},
  {k:'gatling',n:1,blue:0,name:'Súng máy',sh:'BẮN! tất cả người khác'},
  {k:'indians',n:2,blue:0,name:'Bộ lạc tấn công',sh:'Mỗi người bỏ 1 BẮN! hoặc mất 1 máu'},
  {k:'duel',n:3,blue:0,name:'Đấu súng',sh:'Thay nhau bỏ BẮN!, ai hết trước mất 1 máu'},
  {k:'store',n:2,blue:0,name:'Chợ phiên',sh:'Lật bài, mỗi người chọn 1 lá'},
  {k:'saloon',n:1,blue:0,name:'Quán rượu',sh:'Mọi người hồi 1 máu'},
  {k:'barrel',n:2,blue:1,name:'Thùng gỗ',sh:'Bị bắn: rút thử, ra ♥ là né'},
  {k:'scope',n:1,blue:1,name:'Ống ngắm',sh:'Bạn nhìn người khác gần hơn 1'},
  {k:'mustang',n:2,blue:1,name:'Ngựa chiến',sh:'Người khác nhìn bạn xa hơn 1'},
  {k:'jail',n:3,blue:1,name:'Nhà tù',sh:'Nhốt 1 người: rút thử ♥ mới thoát'},
  {k:'dyn',n:1,blue:1,name:'Thuốc nổ',sh:'Rút thử ♠2–9 là nổ, mất 3 máu'},
  {k:'volc',n:2,blue:1,name:'Súng liên thanh',sh:'Tầm 1, bắn BẮN! không giới hạn',gun:1},
  {k:'scho',n:3,blue:1,name:'Súng lục',sh:'Tầm bắn 2',gun:2},
  {k:'remi',n:1,blue:1,name:'Súng trường',sh:'Tầm bắn 3',gun:3},
  {k:'carb',n:1,blue:1,name:'Súng các-bin',sh:'Tầm bắn 4',gun:4},
  {k:'winc',n:1,blue:1,name:'Súng bắn tỉa',sh:'Tầm bắn 5',gun:5},
  // ===== Bản mở rộng "Dodge City" (thiết kế riêng) =====
  {k:'dodge',n:3,blue:0,x:1,name:'Né Nhanh',sh:'Như Trượt rồi!, rút thêm 1 lá'},
  {k:'punch',n:3,blue:0,x:1,name:'Cú Đấm',sh:'BẮN! người ở khoảng cách 1'},
  {k:'longshot',n:2,blue:0,x:1,name:'Phát Bắn Tầm Xa',sh:'BẮN! bất kỳ ai, mọi khoảng cách'},
  {k:'whisky',n:2,blue:0,x:1,name:'Rượu Mạnh',sh:'Hồi 2 máu'},
  {k:'tequila',n:2,blue:0,x:1,name:'Rượu Tequila',sh:'Cho 1 người khác hồi 1 máu'},
  {k:'brawl',n:2,blue:0,x:1,name:'Ẩu Đả',sh:'Mọi người khác bỏ 1 lá trên tay'},
  {k:'rag',n:2,blue:0,x:1,name:'Bàn Tay Nhanh',sh:'Lấy 1 lá của ai cũng được, không kể khoảng cách'},
  {k:'pony',n:2,blue:0,x:1,name:'Ngựa Trạm',sh:'Rút 3 lá'},
  {k:'plate',n:3,blue:1,x:1,name:'Giáp Sắt',sh:'Tự chắn 1 phát BẮN!, rồi bị bỏ'},
  {k:'calumet',n:1,blue:1,x:1,name:'Ống Điếu Hòa Bình',sh:'Miễn nhiễm Bộ lạc tấn công và Súng máy'}];
// Sự kiện: High Noon (đổi mỗi vòng, áp dụng cho cả bàn) và A Fistful of Cards (đổi mỗi lượt, áp dụng cho người đang đi)
const BG_HN=[
  {k:'noon',n:'Chính Ngọ',d:'Đầu lượt của mỗi người, người đó mất 1 máu.'},
  {k:'thirst',n:'Cơn Khát',d:'Rút bài đầu lượt chỉ được 1 lá.'},
  {k:'train',n:'Tàu Đến Ga',d:'Rút bài đầu lượt được 3 lá.'},
  {k:'shootout',n:'Cuộc Đấu Súng',d:'Mỗi lượt được bắn tối đa 2 BẮN!.'},
  {k:'sermon',n:'Buổi Giảng Đạo',d:'Không ai được đánh BẮN! trong lượt của mình.'},
  {k:'bless',n:'Phước Lành',d:'Mọi lá "rút thử" đều tính là ♥.'},
  {k:'curse',n:'Lời Nguyền',d:'Mọi lá "rút thử" đều tính là ♠.'},
  {k:'feast',n:'Ngày Hội Bia',d:'Bia hồi thêm 1 máu.'},
  {k:'ambush',n:'Mai Phục',d:'Khoảng cách giữa mọi người đều là 1.'},
  {k:'doctor',n:'Bác Sĩ Về Làng',d:'Khi lật bài: người ít máu nhất bàn hồi 1 máu.'}];
const BG_FC=[
  {k:'lucky',n:'Ngày May Mắn',d:'Lượt này rút bài đầu lượt được 3 lá.'},
  {k:'hard',n:'Ngày Khó Khăn',d:'Lượt này rút bài đầu lượt chỉ được 1 lá.'},
  {k:'trigger',n:'Ngón Tay Nhanh',d:'Lượt này được bắn tối đa 2 BẮN!.'},
  {k:'peace',n:'Ngày Hòa Bình',d:'Lượt này không được đánh BẮN!.'},
  {k:'feast',n:'Tiệc Mừng',d:'Lượt này Bia hồi thêm 1 máu.'},
  {k:'tax',n:'Thu Thuế',d:'Đầu lượt phải bỏ 1 lá trên tay (nếu có).'},
  {k:'medic',n:'Thầy Thuốc Ghé Qua',d:'Đầu lượt hồi 1 máu.'},
  {k:'sight',n:'Gió Thuận',d:'Lượt này tầm bắn của bạn +1.'},
  {k:'ghost',n:'Sương Mù',d:'Lượt này khoảng cách từ bạn tới mọi người đều là 1.'},
  {k:'bless',n:'Ngôi Sao May Mắn',d:'Lượt này mọi lá "rút thử" đều tính là ♥.'}];
const BG_ROLE={sher:{n:'Cảnh sát trưởng',c:'#e0a62c',goal:'Tiêu diệt hết Thổ phỉ và Kẻ phản bội'},dep:{n:'Phó cảnh sát',c:'#3b82f6',goal:'Bảo vệ Cảnh sát trưởng, diệt Thổ phỉ và Kẻ phản bội'},
  out:{n:'Thổ phỉ',c:'#b91c1c',goal:'Hạ gục Cảnh sát trưởng'},ren:{n:'Kẻ phản bội',c:'#7c3aed',goal:'Là người cuối cùng còn sống (hạ Cảnh sát trưởng sau cùng)'}};
const BG_ROLES={4:['sher','ren','out','out'],5:['sher','ren','out','out','dep'],6:['sher','ren','out','out','out','dep'],7:['sher','ren','out','out','out','dep','dep']};
// 16 nhân vật (tên và hình là thiết kế riêng)
const BG_CHARS=[
  {k:'bart',n:'Gã Lì Đòn',hp:4,ab:'Mỗi lần mất 1 máu, rút 1 lá từ chồng bài.'},
  {k:'black',n:'Kẻ Đỏ Bài',hp:4,ab:'Khi rút bài đầu lượt, lật lá thứ hai cho mọi người xem: nếu là ♥ hoặc ♦ thì rút thêm 1 lá.'},
  {k:'cala',n:'Cô Nàng Hai Súng',hp:4,ab:'Dùng BẮN! như Trượt rồi! và Trượt rồi! như BẮN!.'},
  {k:'gringo',n:'Gã Báo Thù',hp:3,ab:'Mỗi lần mất 1 máu vì người khác, rút ngẫu nhiên 1 lá trên tay người đó.'},
  {k:'jesse',n:'Kẻ Móc Túi',hp:4,ab:'Lá đầu tiên khi rút bài có thể lấy ngẫu nhiên từ tay một người chơi.'},
  {k:'jour',n:'Lão Né Đạn',hp:4,ab:'Luôn như có sẵn một Thùng gỗ: bị bắn thì rút thử, ra ♥ là né.'},
  {k:'kit',n:'Người Dò Đường',hp:4,ab:'Khi rút bài, xem 3 lá trên cùng, giữ 2 lá, trả lá còn lại.'},
  {k:'lucky',n:'Chàng May Mắn',hp:4,ab:'Mỗi lần phải "rút thử", lật 2 lá và chọn lá có lợi.'},
  {k:'paul',n:'Kẻ Lẩn Khuất',hp:3,ab:'Luôn như có sẵn một Ngựa chiến: người khác nhìn bạn xa hơn 1.'},
  {k:'pedro',n:'Gã Nhặt Bài',hp:4,ab:'Lá đầu tiên khi rút bài có thể lấy lá trên cùng của chồng bỏ.'},
  {k:'rose',n:'Nữ Xạ Thủ',hp:4,ab:'Luôn như có sẵn một Ống ngắm: bạn nhìn người khác gần hơn 1.'},
  {k:'sid',n:'Thầy Thuốc Rong',hp:4,ab:'Bỏ 2 lá bất kỳ để hồi 1 máu, lúc nào cũng được.'},
  {k:'slab',n:'Sát Thủ Lạnh Lùng',hp:4,ab:'Người bị bạn bắn BẮN! phải dùng 2 lá Trượt rồi! mới né được.'},
  {k:'suzy',n:'Cô Chủ Quán',hp:4,ab:'Hễ trên tay hết bài là rút ngay 1 lá.'},
  {k:'vult',n:'Lão Kền Kền',hp:4,ab:'Khi có người chết, lấy hết bài trên tay và trước mặt người đó.'},
  {k:'willy',n:'Cậu Bé Súng Nhanh',hp:4,ab:'Được bắn bao nhiêu BẮN! tùy thích trong lượt của mình.'},
  // 12 nhân vật của bản mở rộng Dodge City
  {k:'miner',n:'Thợ Mỏ Vàng',hp:4,x:1,ab:'Khi rút bài đầu lượt mà trên tay còn ≤ 1 lá, rút thêm 1 lá.'},
  {k:'cardsharp',n:'Tay Bài Lão Luyện',hp:4,x:1,ab:'Cuối lượt được giữ thêm 1 lá (tối đa số máu + 1).'},
  {k:'sniper',n:'Xạ Thủ Đồi Cao',hp:4,x:1,ab:'Tầm bắn của bạn luôn được +1.'},
  {k:'priest',n:'Cha Xứ Lang Thang',hp:4,x:1,ab:'Khi bạn uống Bia, hồi thêm 1 máu.'},
  {k:'bandit',n:'Tên Cướp Đường',hp:4,x:1,ab:'Mỗi lần bạn hạ gục ai, rút thêm 1 lá.'},
  {k:'drover',n:'Người Chăn Bò',hp:4,x:1,ab:'Mỗi lần bạn dùng Trượt rồi!, rút 1 lá.'},
  {k:'gambler',n:'Con Bạc Liều',hp:4,x:1,ab:'Mỗi lần "rút thử" thất bại, rút 1 lá.'},
  {k:'vet',n:'Cựu Binh Nội Chiến',hp:5,x:1,ab:'Không thể bị tống vào Nhà tù.'},
  {k:'barkeep',n:'Bà Chủ Quán Bar',hp:4,x:1,ab:'Khi bạn mở Quán rượu, bạn hồi thêm 1 máu.'},
  {k:'lefty',n:'Tay Súng Thuận Trái',hp:4,x:1,ab:'Được bắn tối đa 2 BẮN! mỗi lượt.'},
  {k:'underdog',n:'Kẻ Yếu Thế',hp:4,x:1,ab:'Đầu lượt, nếu bạn ít máu nhất bàn (không hòa), hồi 1 máu.'},
  {k:'tinker',n:'Thợ Sửa Súng',hp:4,x:1,ab:'Khi rút bài đầu lượt, nếu chưa có súng thì rút thêm 1 lá.'}];
const BG_SUIT={h:'♥',d:'♦',c:'♣',s:'♠'};
const BG_RANK=r=>({11:'J',12:'Q',13:'K',14:'A'}[r]||String(r));

const BG=(()=>{
  const TYPE={}; BG_TYPES.forEach(T=>TYPE[T.k]=T);
  const EVH={}; BG_HN.forEach(e=>EVH[e.k]=e); const EVF={}; BG_FC.forEach(e=>EVF[e.k]=e);
  const CH={}; BG_CHARS.forEach(c=>CH[c.k]=c);
  // ---- Bộ bài cố định ----
  const CARDS=[];
  (function(){ let seed=20261129; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
    const pool=[]; for(let d=0;d<2;d++) for(const s of 'hdcs') for(let r=2;r<=14;r++) pool.push({s,r});
    for(let i=pool.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
    let k=0; BG_TYPES.forEach(T=>{ for(let i=0;i<T.n;i++){ const p=pool[k++]; CARDS.push({id:CARDS.length,k:T.k,s:p.s,r:p.r}); } });
    // Thuốc nổ không tự nổ ở lá của nó: cho chất ♥ cho đẹp; Bia luôn ♥ như bản gốc
    CARDS.forEach(c=>{ if(c.k==='beer'||c.k==='dyn') c.s='h'; }); })();
  const isX=id=>!!TYPE[CARDS[id].k].x;
  const kOf=id=>CARDS[id].k;
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const nm=(S,i)=>S.seats[i].name;
  const cn=id=>TYPE[kOf(id)].name;
  /* q = số thứ tự sự kiện. n cũng là số thứ tự, trừ sự kiện có số lượng riêng (mất máu, rút bài): n của nó là số lượng, nên giao diện phải theo q */
  const ev=(S,o)=>{ S.evN=(S.evN||0)+1; S.ev=Object.assign({n:S.evN},o,{q:S.evN}); (S.evs=S.evs||[]).push(S.ev); if(S.evs.length>12) S.evs.shift(); };
  const log=(S,s)=>{ S.log.unshift(s); if(S.log.length>160) S.log.length=160; };

  // ---- Khởi tạo ----
  function readCfg(){ try{ if(typeof Table!=='undefined'&&Table.opt) return {dc:Table.opt('dc')==='on',hn:Table.opt('hn')==='on',fc:Table.opt('fc')==='on'}; }catch(e){} return {dc:false,hn:false,fc:false}; }
  function newGame(seats,t,prev,cfgIn){
    const cfg=cfgIn||readCfg();
    const n=seats.length, roles=shuffle((BG_ROLES[n]||BG_ROLES[4]).slice(0,n));
    // Cảnh sát trưởng ngồi đầu, người khác giữ thứ tự (đi theo chiều kim đồng hồ từ cảnh sát)
    const chars=shuffle(BG_CHARS.filter(c=>cfg.dc||!c.x).map(c=>c.k));
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map((_,i)=>{ const ch=chars[2*i], role=roles[i], hp=CH[ch].hp+(role==='sher'?1:0); return {ch,opts:[chars[2*i],chars[2*i+1]],picked:!!seats[i].bot,role,life:hp,max:hp,hand:[],eq:[],dead:false,bangs:0,shown:role==='sher'}; }),
      cfg:{dc:!!cfg.dc,hn:!!cfg.hn,fc:!!cfg.fc}, evH:null, evF:null, evHDeck:cfg.hn?shuffle(BG_HN.map(e=>e.k)):[], evFDeck:cfg.fc?shuffle(BG_FC.map(e=>e.k)):[],
      deck:shuffle(CARDS.filter(c=>cfg.dc||!isX(c.id)).map(c=>c.id)), disc:[], turn:0, step:'play', pend:null, store:null, kit:null, phase:'play', winner:null, log:[], evN:0, ev:null, evs:[], turnAt:t,
      lean:seats.map(()=>0), round:1, flip:null, stats:seats.map(()=>({dmg:0,kills:0,bang:0,miss:0,beer:0})) };
    // máy chọn nhân vật ngay (ưu tiên nhân vật nhiều máu hơn, bằng thì ngẫu nhiên)
    S.P.forEach((p,i)=>{ if(S.seats[i].bot){ const [a,b]=p.opts; p.ch=CH[b].hp>CH[a].hp?b:(CH[a].hp>CH[b].hp?a:(Math.random()<.5?a:b)); } });
    const sh=S.P.findIndex(p=>p.role==='sher'); S.first=sh; S.step='pick'; S.turn=sh;
    if(S.P.every(p=>p.picked)){ beginPlay(S,t); return S; }
    S.intro=1; S.diceUntil=t+60000; S.turnAt=S.diceUntil; return S; }
  function beginPlay(S,t){ S.P.forEach((p,i)=>{ if(!p.picked){ p.ch=p.opts[0]; p.picked=true; } const hp=CH[p.ch].hp+(p.role==='sher'?1:0); p.life=p.max=hp; });
    S.P.forEach((p,i)=>draw(S,i,p.life)); const sh=S.first; S.intro=0;
    log(S,'🤠 Ván đấu bắt đầu! '+nm(S,sh)+' là Cảnh sát trưởng và đi trước.'); ev(S,{k:'start'});
    startTurn(S,sh,t); if(S.diceUntil) { S.diceUntil=t; S.turnAt=t; } }

  // ---- Tiện ích ----
  const alive=S=>S.P.map((p,i)=>i).filter(i=>!S.P[i].dead);
  const nextAlive=(S,i)=>{ const n=S.P.length; for(let k=1;k<=n;k++){ const j=(i+k)%n; if(!S.P[j].dead) return j; } return i; };
  const eqK=(P,k)=>P.eq.find(id=>kOf(id)===k);
  const gunOf=P=>P.eq.find(id=>TYPE[kOf(id)].gun);
  const range=(S,i)=>{ const g=gunOf(S.P[i]); return (g?TYPE[kOf(g)].gun:1)+(S.P[i].ch==='sniper'?1:0)+(S.evF==='sight'&&S.turn===i?1:0); };
  function dist(S,a,b){ if(a===b) return 0; const al=alive(S), ia=al.indexOf(a), ib=al.indexOf(b); if(ia<0||ib<0) return 99;
    const d=Math.abs(ia-ib), base=Math.min(d,al.length-d);
    if(S.evH==='ambush'||(S.evF==='ghost'&&a===S.turn)) return 1;
    let v=base+(eqK(S.P[b],'mustang')!=null?1:0)+(S.P[b].ch==='paul'?1:0)-(eqK(S.P[a],'scope')!=null?1:0)-(S.P[a].ch==='rose'?1:0);
    return Math.max(1,v); }
  function refill(S){ if(S.deck.length) return; if(!S.disc.length) return; const top=S.disc.pop(); S.deck=shuffle(S.disc); S.disc=[top]; log(S,'🔀 Chồng bài hết, xáo lại chồng bỏ.'); }
  function pop1(S){ refill(S); return S.deck.length?S.deck.pop():null; }
  function draw(S,i,n){ const got=[]; for(let k=0;k<n;k++){ const c=pop1(S); if(c==null) break; S.P[i].hand.push(c); got.push(c); } return got; }
  const disc=(S,id)=>{ if(id!=null) S.disc.push(id); };
  const rmHand=(P,id)=>{ const k=P.hand.indexOf(id); if(k<0) return false; P.hand.splice(k,1); return true; };
  const rmEq=(P,id)=>{ const k=P.eq.indexOf(id); if(k<0) return false; P.eq.splice(k,1); return true; };
  const isBang=(P,id)=>kOf(id)==='bang'||(P.ch==='cala'&&kOf(id)==='missed');
  const isMiss=(P,id)=>kOf(id)==='missed'||kOf(id)==='dodge'||(P.ch==='cala'&&kOf(id)==='bang');
  // số BẮN! tối đa mỗi lượt (Infinity = không giới hạn; 0 = bị cấm)
  const bangCap=(S,i)=>{ if(S.evH==='sermon'||(S.evF==='peace'&&S.turn===i)) return 0; if(S.P[i].ch==='willy'||eqK(S.P[i],'volc')!=null) return Infinity; return (S.P[i].ch==='lefty'||S.evH==='shootout'||(S.evF==='trigger'&&S.turn===i))?2:1; };
  const unlimited=(S,i)=>bangCap(S,i)===Infinity;
  const limit=(S,i)=>S.P[i].life+(S.P[i].ch==='cardsharp'?1:0);
  const isShot=(P,id)=>{ const k=kOf(id); return k==='bang'||k==='punch'||k==='longshot'||(P.ch==='cala'&&k==='missed'); };
  const roleN=r=>BG_ROLE[r].n;
  // "Rút thử": lật lá trên cùng (Chàng May Mắn lật 2 chọn 1)
  function flip(S,i,test,why){ const n=S.P[i].ch==='lucky'?2:1, ids=[]; for(let k=0;k<n;k++){ const c=pop1(S); if(c!=null) ids.push(c); }
    if(!ids.length) return false; const fs=S.evH==='bless'||S.evF==='bless'?'h':(S.evH==='curse'?'s':null), cv=c=>fs?{s:fs,r:c.r}:c;
    let pick=ids.find(id=>test(cv(CARDS[id]))); if(pick==null) pick=ids[0]; const ok=test(cv(CARDS[pick]));
    ids.forEach(id=>disc(S,id)); S.flip={seat:i,ids,pick,ok,why,n:(S.flip?S.flip.n:0)+1};
    log(S,'🎴 '+nm(S,i)+' rút thử ('+why+'): '+ids.map(id=>BG_SUIT[CARDS[id].s]+BG_RANK(CARDS[id].r)).join(', ')+' → '+(ok?'thành công':'thất bại')+'.');
    ev(S,{k:'flip',seat:i,ids,pick,ok,why});
    if(!ok&&S.P[i].ch==='gambler'){ draw(S,i,1); log(S,'🎲 '+nm(S,i)+' (Con Bạc Liều) rút 1 lá vì rút thử thất bại.'); }
    return ok; }

  // ---- Mất máu, chết, thắng thua ----
  function hurt(S,i,n,src,t){ const P=S.P[i]; if(P.dead) return;
    for(let k=0;k<n;k++){ if(P.dead) break; P.life--; if(src!=null&&src!==i) S.stats[src].dmg++;
      if(P.ch==='bart') draw(S,i,1);
      if(P.ch==='gringo'&&src!=null&&src!==i&&!S.P[src].dead&&S.P[src].hand.length){ const h=S.P[src].hand, id=h.splice(Math.floor(Math.random()*h.length),1)[0]; P.hand.push(id); log(S,'🃏 '+nm(S,i)+' rút 1 lá của '+nm(S,src)+' (Gã Báo Thù).'); }
      if(P.life<=0) saveOrDie(S,i,src,t); }
    ev(S,{k:'hurt',seat:i,n,src}); }
  function saveOrDie(S,i,src,t){ const P=S.P[i];
    while(P.life<=0){ const b=P.hand.find(id=>kOf(id)==='beer');
      if(b!=null&&alive(S).length>2){ rmHand(P,b); disc(S,b); P.life++; S.stats[i].beer++; log(S,'🍺 '+nm(S,i)+' uống Bia, thoát chết!'); ev(S,{k:'beer',seat:i,save:1}); continue; }
      if(P.ch==='sid'&&P.hand.length>=2){ const two=cheapest(P.hand,2); two.forEach(id=>{ rmHand(P,id); disc(S,id); }); P.life++; log(S,'💊 '+nm(S,i)+' bỏ 2 lá để hồi 1 máu.'); continue; }
      break; }
    if(P.life<=0) die(S,i,src,t); }
  function die(S,i,src,t){ const P=S.P[i]; P.dead=true; P.life=0; P.shown=true;
    log(S,'💀 '+nm(S,i)+' đã gục ngã — vai: '+roleN(P.role)+'.'); ev(S,{k:'die',seat:i,src,role:P.role});
    const cards=P.hand.concat(P.eq); P.hand=[]; P.eq=[];
    const vul=alive(S).find(j=>S.P[j].ch==='vult');
    if(vul!=null){ if(cards.length){ S.P[vul].hand.push(...cards); log(S,'🦅 '+nm(S,vul)+' (Lão Kền Kền) nhặt hết '+cards.length+' lá của '+nm(S,i)+' (trên tay và trước mặt).'); } else log(S,'🦅 '+nm(S,vul)+' (Lão Kền Kền) đến nhặt bài nhưng '+nm(S,i)+' không còn lá nào.'); ev(S,{k:'vult',seat:vul,from:i,n:cards.length}); } else cards.forEach(id=>disc(S,id));
    if(src!=null&&src!==i&&!S.P[src].dead){ S.stats[src].kills++;
      if(S.P[src].ch==='bandit'){ draw(S,src,1); log(S,'🗡️ '+nm(S,src)+' (Tên Cướp Đường) rút thêm 1 lá vì hạ gục '+nm(S,i)+'.'); }
      if(P.role==='out'){ draw(S,src,3); log(S,'💰 '+nm(S,src)+' hạ Thổ phỉ, được thưởng 3 lá.'); }
      if(P.role==='dep'&&S.P[src].role==='sher'){ const Q=S.P[src]; Q.hand.concat(Q.eq).forEach(id=>disc(S,id)); Q.hand=[]; Q.eq=[]; log(S,'😱 Cảnh sát trưởng bắn nhầm Phó, bị phạt bỏ hết bài!'); } }
    checkWin(S); }
  function checkWin(S){ if(S.phase!=='play') return true; const al=alive(S), sh=S.P.findIndex(p=>p.role==='sher');
    let w=null; if(S.P[sh].dead) w=(al.length===1&&S.P[al[0]].role==='ren')?'ren':'out';
    else if(!al.some(i=>S.P[i].role==='out'||S.P[i].role==='ren')) w='law';
    if(w){ S.phase='over'; S.step='over'; S.winner=w; S.P.forEach(p=>p.shown=true); S.pend=null; S.store=null;
      log(S,'🏆 '+({law:'Phe Luật pháp (Cảnh sát trưởng và Phó) chiến thắng!',out:'Thổ phỉ chiến thắng!',ren:'Kẻ phản bội chiến thắng một mình!'}[w])); ev(S,{k:'over',w}); return true; }
    return false; }
  const winners=S=>S.P.map((p,i)=>i).filter(i=>{ const r=S.P[i].role; return S.winner==='law'?(r==='sher'||r==='dep'):S.winner==='out'?r==='out':S.winner==='ren'?(r==='ren'&&!S.P[i].dead):false; });

  // ---- Lượt chơi ----
  // sự kiện của bản mở rộng High Noon (mỗi vòng) và A Fistful of Cards (mỗi lượt)
  function popEv(S,key,all){ let d=S[key]; if(!d.length) d=S[key]=shuffle(all.map(e=>e.k)); return d.pop(); }
  function newEvents(S,i,t){ const P=S.P[i]; S.evF=null;
    if(S.cfg&&S.cfg.hn&&i===S.first){ S.evH=popEv(S,'evHDeck',BG_HN); const e=EVH[S.evH]; log(S,'📜 Sự kiện vòng '+(S.round||1)+': '+e.n+' — '+e.d); ev(S,{k:'event',kind:'hn',key:S.evH});
      if(S.evH==='doctor'){ const al=alive(S), mn=Math.min(...al.map(j=>S.P[j].life)); al.filter(j=>S.P[j].life===mn&&S.P[j].life<S.P[j].max).forEach(j=>{ S.P[j].life++; log(S,'🩺 '+nm(S,j)+' được bác sĩ chữa, hồi 1 máu.'); }); } }
    if(S.cfg&&S.cfg.fc){ S.evF=popEv(S,'evFDeck',BG_FC); const e=EVF[S.evF]; log(S,'🎴 Sự kiện lượt của '+nm(S,i)+': '+e.n+' — '+e.d); ev(S,{k:'event',kind:'fc',key:S.evF,seat:i});
      if(S.evF==='tax'&&P.hand.length){ const c=cheapest(P.hand,1)[0]; rmHand(P,c); disc(S,c); log(S,'💸 '+nm(S,i)+' nộp thuế: bỏ 1 lá '+cn(c)+'.'); }
      if(S.evF==='medic'&&P.life<P.max){ P.life++; log(S,'🩺 '+nm(S,i)+' được chữa, hồi 1 máu.'); } }
    if(S.evH==='noon'){ log(S,'☀️ Chính Ngọ: '+nm(S,i)+' mất 1 máu.'); hurt(S,i,1,null,t); if(S.phase!=='play'||P.dead) return; }
    if(P.ch==='underdog'&&alive(S).length>1&&alive(S).every(j=>j===i||S.P[j].life>P.life)&&P.life<P.max){ P.life++; log(S,'🐕 '+nm(S,i)+' (Kẻ Yếu Thế) ít máu nhất bàn, hồi 1 máu.'); } }
  function startTurn(S,i,t){ for(let guard=0;guard<20&&S.phase==='play';guard++){
      S.turn=i; S.turnAt=t; S.pend=null; S.store=null; S.kit=null; const P=S.P[i]; P.bangs=0; S.flip=null;
      if(i===S.first) S.round=(S.round||0)+(S.started?1:0); S.started=1;
      ev(S,{k:'turn',seat:i});
      newEvents(S,i,t); if(S.phase!=='play') return; if(P.dead){ i=nextAlive(S,i); continue; }
      const dy=eqK(P,'dyn');
      if(dy!=null){ const boom=flip(S,i,c=>!(c.s==='s'&&c.r>=2&&c.r<=9),'Thuốc nổ')===false;
        if(boom){ rmEq(P,dy); disc(S,dy); log(S,'💥 Thuốc nổ phát nổ trước mặt '+nm(S,i)+'! Mất 3 máu.'); ev(S,{k:'boom',seat:i,id:dy}); hurt(S,i,3,null,t); if(S.phase!=='play') return; if(P.dead){ i=nextAlive(S,i); continue; } }
        else { rmEq(P,dy); const j=nextAlive(S,i); S.P[j].eq.push(dy); log(S,'🧨 Thuốc nổ chuyền sang '+nm(S,j)+'.'); ev(S,{k:'dynpass',from:i,to:j,id:dy}); } }
      const jl=eqK(P,'jail');
      if(jl!=null){ const ok=flip(S,i,c=>c.s==='h','Nhà tù'); rmEq(P,jl); disc(S,jl);
        if(!ok){ log(S,'⛓️ '+nm(S,i)+' vẫn ngồi tù, mất lượt.'); ev(S,{k:'jailed',seat:i}); i=nextAlive(S,i); continue; }
        log(S,'🔓 '+nm(S,i)+' thoát khỏi nhà tù!'); }
      // Rút bài
      if(P.ch==='kit'){ const ids=[], dn=drawN(S,i); for(let k=0;k<dn+1;k++){ const c=pop1(S); if(c!=null) ids.push(c); } S.kit=ids; S.kitKeep=dn; S.step='kit'; return; }
      if((P.ch==='jesse'&&alive(S).some(j=>j!==i&&S.P[j].hand.length))||(P.ch==='pedro'&&S.disc.length)){ S.step='draw'; return; }
      normalDraw(S,i); S.step='play'; suzy(S); return; } }
  function drawN(S,i){ const P=S.P[i]; let n=2+(S.evH==='train'?1:0)+(S.evF==='lucky'?1:0)-(S.evH==='thirst'?1:0)-(S.evF==='hard'?1:0);
    if(P.ch==='miner'&&P.hand.length<=1) n++; if(P.ch==='tinker'&&gunOf(P)==null) n++; return Math.max(1,n); }
  function normalDraw(S,i){ const g=draw(S,i,drawN(S,i));
    if(S.P[i].ch==='black'&&g[1]!=null){ const c=CARDS[g[1]]; log(S,'🃏 '+nm(S,i)+' lật lá thứ hai: '+BG_SUIT[c.s]+BG_RANK(c.r)+'.'); if(c.s==='h'||c.s==='d'){ draw(S,i,1); log(S,'❤️ Lá đỏ — '+nm(S,i)+' rút thêm 1 lá.'); } ev(S,{k:'show',seat:i,id:g[1]}); }
    log(S,nm(S,i)+' rút '+(g.length)+' lá.'); ev(S,{k:'draw',seat:i,n:g.length}); }
  function endTurn(S,t){ const i=S.turn, P=S.P[i];
    if(!P.dead&&P.hand.length>limit(S,i)){ S.step='discard'; S.turnAt=t; return; }
    nextTurn(S,t); }
  function nextTurn(S,t){ if(S.phase!=='play') return; startTurn(S,nextAlive(S,S.turn),t); }
  function suzy(S){ S.P.forEach((p,i)=>{ if(!p.dead&&p.ch==='suzy'&&!p.hand.length&&S.phase==='play'){ draw(S,i,1); log(S,'🍸 '+nm(S,i)+' hết bài, rút 1 lá (Cô Chủ Quán).'); } }); }
  // giá trị lá (máy dùng để chọn lá bỏ)
  const VAL={dodge:9,punch:6.5,longshot:6,whisky:8,tequila:3,brawl:4,rag:6,pony:6.5,plate:7,calumet:3,missed:9,beer:8.5,bang:7,panic:7,cat:6,stage:6,wells:8,gatling:7.5,indians:6.5,duel:5,store:4,saloon:5,barrel:8,scope:5,mustang:7,jail:5,dyn:2,volc:5,scho:3,remi:4,carb:4.5,winc:5};
  function cheapest(ids,n){ return ids.slice().sort((a,b)=>VAL[kOf(a)]-VAL[kOf(b)]).slice(0,n); }

  // ---- Thù địch (để máy đoán phe) ----
  function hostile(S,a,b){ if(a===b) return; const rb=S.P[b];
    if(rb.role==='sher') S.lean[a]+=2; else if(S.lean[b]>=1) S.lean[a]-=1; else if(S.lean[b]<=-1) S.lean[a]+=1; }

  // ---- Phản ứng (bị bắn, súng máy, bộ lạc, đấu súng) ----
  function needMiss(S){ const p=S.pend; return p.need-p.got; }
  function beginShot(S,from,to,kind,t){ // kind: 'bang' | 'gat'
    const need=kind==='bang'&&S.P[from].ch==='slab'?2:1; S.pend={k:'shot',kind,from,who:to,need,got:0,q:[]}; S.turnAt=t;
    autoBarrel(S); }
  function autoBarrel(S){ const p=S.pend, T=S.P[p.who]; let tries=(eqK(T,'barrel')!=null?1:0)+(T.ch==='jour'?1:0);
    while(tries-->0&&p.got<p.need){ if(flip(S,p.who,c=>c.s==='h','Thùng gỗ')){ p.got++; log(S,'🛢️ '+nm(S,p.who)+' núp sau thùng gỗ, né được!'); ev(S,{k:'barrel',seat:p.who}); } }
    const pl=eqK(T,'plate'); if(pl!=null&&p.got<p.need){ rmEq(T,pl); disc(S,pl); p.got++; log(S,'🛡️ Giáp Sắt của '+nm(S,p.who)+' chắn được phát đạn, rồi vỡ!'); ev(S,{k:'barrel',seat:p.who}); } }
  // xử lý tự động khi không còn lựa chọn; trả về true nếu cần chờ người chơi
  function settle(S,t){ for(let guard=0;guard<40;guard++){ const p=S.pend; if(!p||S.phase!=='play') { if(S.phase==='play'){ if(S.step==='resp'){ S.step='play'; S.turnAt=t; } afterAct(S,t); } return; }
      const W=S.P[p.who];
      if(W.dead){ nextQ(S,t); continue; }
      if(p.k==='shot'){ if(p.got>=p.need){ ev(S,{k:'dodge',seat:p.who}); nextQ(S,t); continue; }
        const have=W.hand.filter(id=>isMiss(W,id)).length; if(have<needMiss(S)){ hitShot(S,t); continue; }
        S.step='resp'; return; }
      if(p.k==='ind'){ if(!W.hand.some(id=>isBang(W,id))){ log(S,'🏹 '+nm(S,p.who)+' không có BẮN!, mất 1 máu.'); hurt(S,p.who,1,p.from,t); nextQ(S,t); continue; } S.step='resp'; return; }
      if(p.k==='duel'){ if(!W.hand.some(id=>isBang(W,id))){ const o=p.who===p.a?p.b:p.a; log(S,'⚔️ '+nm(S,p.who)+' hết BẮN!, thua đấu súng và mất 1 máu.'); hurt(S,p.who,1,o,t); S.pend=null; continue; } S.step='resp'; return; }
      S.pend=null; } }
  function hitShot(S,t){ const p=S.pend; log(S,'🔫 '+nm(S,p.who)+' trúng đạn, mất 1 máu.'); hurt(S,p.who,1,p.from,t); nextQ(S,t); }
  function nextQ(S,t){ const p=S.pend; if(!p) return; if(p.q&&p.q.length){ const nx=p.q.shift(); if(p.k==='shot'){ p.who=nx; p.got=0; p.need=1; S.turnAt=t; autoBarrel(S); } else { p.who=nx; S.turnAt=t; } return; } S.pend=null; }
  function afterAct(S,t){ suzy(S); if(S.phase!=='play') return; if(S.P[S.turn].dead){ S.pend=null; nextTurn(S,t); return; } }

  // ---- Đánh bài ----
  const others=(S,i)=>alive(S).filter(j=>j!==i);
  function canPlay(S,i,id,tg,tc){ const P=S.P[i], k=kOf(id); if(!P.hand.includes(id)) return false;
    const T=tg!=null?S.P[tg]:null, okT=T&&!T.dead&&tg!==i;
    if(tg!=null&&isShot(P,id)){ if(!okT||P.bangs>=bangCap(S,i)) return false; if(k==='punch') return dist(S,i,tg)<=1; if(k==='longshot') return true; return dist(S,i,tg)<=range(S,i); }
    switch(k){
      case 'missed': return false;
      case 'beer': return P.life<P.max&&alive(S).length>2;
      case 'panic': return okT&&dist(S,i,tg)<=1&&(tc==='h'?T.hand.length>0:T.eq.includes(tc));
      case 'cat': return okT&&(tc==='h'?T.hand.length>0:T.eq.includes(tc));
      case 'stage': case 'wells': case 'gatling': case 'indians': case 'store': return true;
      case 'saloon': return true;
      case 'duel': return okT;
      case 'jail': return okT&&T.role!=='sher'&&T.ch!=='vet'&&eqK(T,'jail')==null;
      case 'dyn': return eqK(P,'dyn')==null;
      case 'barrel': case 'scope': case 'mustang': case 'plate': case 'calumet': return eqK(P,k)==null;
      case 'whisky': return P.life<P.max;
      case 'tequila': return okT&&T.life<T.max;
      case 'brawl': return others(S,i).some(j=>S.P[j].hand.length>0);
      case 'rag': return okT&&(tc==='h'?T.hand.length>0:T.eq.includes(tc));
      case 'pony': return true;
      default: if(TYPE[k].gun) return true; return false; } }
  function play(S,i,id,tg,tc,t){ const P=S.P[i], k=kOf(id), who=nm(S,i);
    rmHand(P,id); S.flip=null;
    const T=tg!=null?S.P[tg]:null;
    if(tg!=null&&isShot(P,id)){ P.bangs++; S.stats[i].bang++; hostile(S,i,tg); disc(S,id); log(S,'🔫 '+who+' bắn BẮN! vào '+nm(S,tg)+'.'); ev(S,{k:'bang',seat:i,tg,id}); beginShot(S,i,tg,'bang',t); settle(S,t); return; }
    switch(k){
      case 'beer': disc(S,id); P.life=Math.min(P.max,P.life+1+(P.ch==='priest'?1:0)+(S.evH==='feast'||S.evF==='feast'?1:0)); S.stats[i].beer++; log(S,'🍺 '+who+' uống Bia, hồi 1 máu.'); ev(S,{k:'beer',seat:i,id}); break;
      case 'panic': case 'cat': case 'rag': { disc(S,id); hostile(S,i,tg); let got;
        if(tc==='h'){ got=T.hand.splice(Math.floor(Math.random()*T.hand.length),1)[0]; } else { got=tc; rmEq(T,tc); }
        if(k==='panic'||k==='rag'){ P.hand.push(got); log(S,'🤚 '+who+(k==='rag'?' ra tay nhanh với ':' đe dọa ')+nm(S,tg)+', lấy 1 lá '+(tc==='h'?'trên tay':cn(got))+'.'); }
        else { disc(S,got); log(S,'💢 '+who+' quậy phá, bắt '+nm(S,tg)+' bỏ '+cn(got)+'.'); }
        ev(S,{k,seat:i,tg,id,got,hand:tc==='h'}); break; }
      case 'stage': case 'wells': case 'pony': { disc(S,id); const n=k==='stage'?2:3; draw(S,i,n); log(S,(k==='stage'?'🐎 ':'📦 ')+who+' rút '+n+' lá.'); ev(S,{k:'drawc',seat:i,id,n}); break; }
      case 'whisky': disc(S,id); P.life=Math.min(P.max,P.life+2); log(S,'🥃 '+who+' uống Rượu Mạnh, hồi 2 máu.'); ev(S,{k:'beer',seat:i,id}); break;
      case 'tequila': disc(S,id); T.life=Math.min(T.max,T.life+1); S.lean[i]-=0; log(S,'🍹 '+who+' rót Tequila cho '+nm(S,tg)+', người đó hồi 1 máu.'); ev(S,{k:'beer',seat:tg,id}); if(T.role==='sher') S.lean[i]-=1; break;
      case 'brawl': { disc(S,id); const vic=others(S,i).filter(j=>S.P[j].hand.length); vic.forEach(j=>{ const h=S.P[j].hand, c=h.splice(Math.floor(Math.random()*h.length),1)[0]; disc(S,c); }); log(S,'🥊 '+who+' gây Ẩu Đả: '+vic.length+' người bỏ 1 lá trên tay.'); ev(S,{k:'brawl',seat:i,id}); break; }
      case 'saloon': disc(S,id); alive(S).forEach(j=>{ S.P[j].life=Math.min(S.P[j].max,S.P[j].life+1+(j===i&&P.ch==='barkeep'?1:0)); }); log(S,'🍻 '+who+' mở Quán rượu: mọi người hồi 1 máu.'); ev(S,{k:'saloon',seat:i,id}); break;
      case 'gatling': case 'indians': { disc(S,id); const q=[]; let j=nextAlive(S,i); while(j!==i){ if(eqK(S.P[j],'calumet')==null) q.push(j); j=nextAlive(S,j); }
        q.forEach(j=>{ if(S.P[j].role==='sher') S.lean[i]+=1; });
        log(S,k==='gatling'?'🔥 '+who+' xả Súng máy vào tất cả!':'🏹 '+who+' gọi Bộ lạc tấn công!'); ev(S,{k,seat:i,id});
        if(!q.length) break; const first=q.shift();
        if(k==='gatling'){ S.pend={k:'shot',kind:'gat',from:i,who:first,need:1,got:0,q}; autoBarrel(S); } else S.pend={k:'ind',from:i,who:first,q};
        S.turnAt=t; settle(S,t); return; }
      case 'duel': disc(S,id); hostile(S,i,tg); log(S,'⚔️ '+who+' thách '+nm(S,tg)+' đấu súng!'); ev(S,{k:'duel',seat:i,tg,id}); S.pend={k:'duel',a:i,b:tg,who:tg,from:i,q:[]}; S.turnAt=t; settle(S,t); return;
      case 'store': { disc(S,id); const al=alive(S), ids=[]; for(let n=0;n<al.length;n++){ const c=pop1(S); if(c!=null) ids.push(c); }
        const order=[]; let j=i; do{ order.push(j); j=nextAlive(S,j); }while(j!==i);
        S.store={ids,order,who:order[0]}; S.step='store'; S.turnAt=t; log(S,'🛒 '+who+' mở Chợ phiên: '+ids.length+' lá, mỗi người chọn 1.'); ev(S,{k:'store',seat:i,id}); return; }
      case 'jail': hostile(S,i,tg); T.eq.push(id); log(S,'⛓️ '+who+' tống '+nm(S,tg)+' vào Nhà tù.'); ev(S,{k:'jail',seat:i,tg,id}); break;
      case 'dyn': P.eq.push(id); log(S,'🧨 '+who+' đặt Thuốc nổ.'); ev(S,{k:'equip',seat:i,id}); break;
      default: { if(TYPE[k].gun){ const old=gunOf(P); if(old!=null){ rmEq(P,old); disc(S,old); } }
        P.eq.push(id); log(S,'🎒 '+who+' trang bị '+cn(id)+'.'); ev(S,{k:'equip',seat:i,id}); } }
    afterAct(S,t); }

  // ---- Áp dụng hành động ----
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a) return false;
    if(S.step==='pick'){ if(a.t!=='pick') return false; const P=S.P[seat]; if(!P||P.picked||!P.opts.includes(a.ch)) return false; P.ch=a.ch; P.picked=true; log(S,nm(S,seat)+' chọn nhân vật '+CH[a.ch].n+'.'); ev(S,{k:'picked',seat});
      if(S.P.every(p=>p.picked)) beginPlay(S,t); return true; }
    const P=S.P[seat]; if(!P||P.dead) return false;
    // Thầy Thuốc Rong: bỏ 2 lá hồi 1 máu (lượt của mình hoặc khi đang phải phản ứng)
    if(a.t==='sid'){ if(P.ch!=='sid'||P.life>=P.max||!Array.isArray(a.ids)||a.ids.length!==2||a.ids[0]===a.ids[1]||!a.ids.every(id=>P.hand.includes(id))) return false;
      if(!(S.turn===seat||(S.pend&&S.pend.who===seat))) return false;
      a.ids.forEach(id=>{ rmHand(P,id); disc(S,id); }); P.life++; log(S,'💊 '+nm(S,seat)+' bỏ 2 lá, hồi 1 máu.'); ev(S,{k:'sid',seat}); suzy(S); return true; }
    switch(S.step){
      case 'draw': if(seat!==S.turn) return false;
        if(a.t!=='src') return false;
        if(a.src==='deck'){ normalDraw(S,seat); }
        else if(a.src==='disc'&&P.ch==='pedro'&&S.disc.length){ const c=S.disc.pop(); P.hand.push(c); draw(S,seat,Math.max(0,drawN(S,seat)-1)); log(S,nm(S,seat)+' nhặt '+cn(c)+' từ chồng bỏ và rút 1 lá.'); ev(S,{k:'pedro',seat,id:c}); }
        else if(typeof a.src==='number'&&P.ch==='jesse'){ const T=S.P[a.src]; if(!T||T.dead||a.src===seat||!T.hand.length) return false; const c=T.hand.splice(Math.floor(Math.random()*T.hand.length),1)[0]; P.hand.push(c); draw(S,seat,Math.max(0,drawN(S,seat)-1)); log(S,nm(S,seat)+' móc 1 lá từ tay '+nm(S,a.src)+' và rút 1 lá.'); ev(S,{k:'jesse',seat,from:a.src}); suzy(S); }
        else return false;
        S.step='play'; S.turnAt=t; suzy(S); return true;
      case 'kit': if(seat!==S.turn||a.t!=='kit'||!Array.isArray(a.keep)||a.keep.length!==Math.min(S.kitKeep||2,S.kit.length)) return false;
        if(!a.keep.every(id=>S.kit.includes(id))||new Set(a.keep).size!==a.keep.length) return false;
        P.hand.push(...a.keep); const back=S.kit.filter(id=>!a.keep.includes(id)); const kn=S.kit.length; back.forEach(id=>S.deck.push(id)); S.kit=null; S.step='play'; S.turnAt=t;
        log(S,nm(S,seat)+' xem '+kn+' lá, giữ '+a.keep.length+' lá.'); ev(S,{k:'draw',seat,n:a.keep.length}); return true;
      case 'play': if(seat!==S.turn) return false;
        if(a.t==='end'){ endTurn(S,t); return true; }
        if(a.t==='play'){ if(!CARDS[a.id]||!canPlay(S,seat,a.id,a.tg,a.tc)) return false; play(S,seat,a.id,a.tg,a.tc,t); S.turnAt=t; return true; }
        return false;
      case 'discard': if(seat!==S.turn||a.t!=='disc'||!Array.isArray(a.ids)) return false;
        { const need=P.hand.length-limit(S,seat); if(a.ids.length!==need||new Set(a.ids).size!==need||!a.ids.every(id=>P.hand.includes(id))) return false;
          a.ids.forEach(id=>{ rmHand(P,id); disc(S,id); }); log(S,nm(S,seat)+' bỏ '+need+' lá cuối lượt.'); ev(S,{k:'discard',seat,ids:a.ids}); nextTurn(S,t); return true; }
      case 'resp': { const p=S.pend; if(!p||p.who!==seat) return false;
        if(p.k==='shot'){
          if(a.t==='take'){ hitShot(S,t); settle(S,t); return true; }
          if(a.t==='miss'){ const ids=a.ids||[]; const n=needMiss(S); if(ids.length!==n||new Set(ids).size!==n||!ids.every(id=>P.hand.includes(id)&&isMiss(P,id))) return false;
            ids.forEach(id=>{ rmHand(P,id); disc(S,id); }); ids.forEach(id=>{ if(kOf(id)==='dodge') draw(S,seat,1); }); if(P.ch==='drover') draw(S,seat,ids.length); S.stats[seat].miss+=ids.length; p.got+=ids.length; log(S,'💨 '+nm(S,seat)+' né được: Trượt rồi!'); ev(S,{k:'miss',seat,ids}); settle(S,t); return true; }
          return false; }
        if(p.k==='ind'){ if(a.t==='take'){ log(S,'🏹 '+nm(S,seat)+' chịu mất 1 máu.'); hurt(S,seat,1,p.from,t); nextQ(S,t); settle(S,t); return true; }
          if(a.t==='giveb'){ if(!P.hand.includes(a.id)||!isBang(P,a.id)) return false; rmHand(P,a.id); disc(S,a.id); log(S,'🏹 '+nm(S,seat)+' bỏ 1 BẮN! đuổi Bộ lạc.'); ev(S,{k:'giveb',seat,id:a.id}); nextQ(S,t); settle(S,t); return true; }
          return false; }
        if(p.k==='duel'){ const o=seat===p.a?p.b:p.a;
          if(a.t==='take'){ log(S,'⚔️ '+nm(S,seat)+' chịu thua đấu súng, mất 1 máu.'); hurt(S,seat,1,o,t); S.pend=null; settle(S,t); return true; }
          if(a.t==='giveb'){ if(!P.hand.includes(a.id)||!isBang(P,a.id)) return false; rmHand(P,a.id); disc(S,a.id); log(S,'⚔️ '+nm(S,seat)+' bắn trả BẮN!'); ev(S,{k:'giveb',seat,id:a.id}); p.who=o; S.turnAt=t; settle(S,t); return true; }
          return false; }
        return false; }
      case 'store': { const st=S.store; if(!st||st.who!==seat||a.t!=='pick'||!st.ids.includes(a.id)) return false;
        st.ids.splice(st.ids.indexOf(a.id),1); P.hand.push(a.id); log(S,'🛒 '+nm(S,seat)+' chọn '+cn(a.id)+'.'); ev(S,{k:'pick',seat,id:a.id});
        st.order.shift(); while(st.order.length&&S.P[st.order[0]].dead) st.order.shift();
        if(!st.order.length||!st.ids.length){ st.ids.forEach(id=>disc(S,id)); S.store=null; S.step='play'; S.turnAt=t; afterAct(S,t); } else { st.who=st.order[0]; S.turnAt=t; }
        return true; }
    }
    return false; }

  function tick(S,t){ if(S.phase!=='play') return false;
    if(S.step==='pick'){ if(!S.diceUntil||t>=S.diceUntil){ beginPlay(S,t); return true; } return false; }
    // chốt an toàn: quá 62 giây mà người đang phải đi chưa đi thì tự đi thay, không bao giờ kẹt lượt
    if(S.turnAt&&t-S.turnAt>62000){ const w=whoActs(S); for(const seat of w){ if(forceAct(S,seat,t)) return true; } S.turnAt=t; }
    return false; }
  function forceAct(S,seat,t){ const P=S.P[seat]; const tries=[timeoutAction(S,seat,t),botAction(S,seat,t),{t:'end'},{t:'take'},{t:'src',src:'deck'}];
    if(S.step==='store'&&S.store) tries.push({t:'pick',id:S.store.ids[0]}); if(S.step==='kit'&&S.kit) tries.push({t:'kit',keep:S.kit.slice(0,Math.min(S.kitKeep||2,S.kit.length))});
    if(S.step==='discard') tries.push({t:'disc',ids:P.hand.slice(0,P.hand.length-limit(S,seat))});
    for(const a of tries){ if(a&&apply(S,seat,a,t)){ log(S,'⏱ '+nm(S,seat)+' hết giờ — tự động đi thay.'); return true; } } return false; }
  function whoActs(S){ if(S.phase!=='play'||S.step==='pick') return []; if(S.step==='resp'&&S.pend) return [S.pend.who]; if(S.step==='store'&&S.store) return [S.store.who]; return [S.turn]; }

  // ================= MÁY CHƠI =================
  // điểm "địch" của j trong mắt i: >0 là nên tấn công
  function enemyScore(S,i,j,L){ const me=S.P[i].role, T=S.P[j]; if(T.dead||i===j) return -99;
    const lean=S.lean[j], shJ=T.role==='sher';
    const al=alive(S), outsLeft=al.filter(x=>S.P[x].role==='out').length, deadOuts=S.P.filter(p=>p.dead&&p.role==='out').length;
    if(L==='easy') return shJ&&me==='out'?2:Math.random()*2-0.6;
    if(me==='out'){ if(shJ) return 3; if(T.shown&&T.role==='dep') return 2; return -lean*0.8-0.3; }
    if(me==='sher'||me==='dep'){ if(shJ) return -99; if(T.shown) return T.role==='dep'?-99:2.5; return lean*1-0.4+(S.round>3&&lean>=0?0.25:0); }
    if(me==='ren'){ // giúp cảnh sát đến khi chỉ còn cảnh sát
      if(shJ) return al.length<=2?3:-2; if(T.shown&&T.role==='dep') return outsLeft?0.2:2; return outsLeft?lean*1-0.2:1.5; }
    return 0; }
  function bestTarget(S,i,cand,L){ let b=null,bv=0.35; cand.forEach(j=>{ let v=enemyScore(S,i,j,L); v+= (S.P[j].life<=1?0.6:0)-(S.P[j].life*0.05); if(v>bv){ bv=v; b=j; } }); return b; }
  function friendsFoes(S,i,L){ const os=others(S,i); let f=0,e=0; os.forEach(j=>{ const v=enemyScore(S,i,j,L); if(v>0.3) e++; else if(v<-0.3) f++; }); return {f,e}; }
  function botAction(S,seat,t){ if(S.phase!=='play') return null; const lvl=S.seats[seat].lvl||'med', L=lvl==='hard'?'hard':(lvl==='easy'?'easy':'med'); const P=S.P[seat];
    switch(S.step){
      case 'draw': if(P.ch==='pedro'){ const top=S.disc[S.disc.length-1]; return {t:'src',src:top!=null&&VAL[kOf(top)]>=7?'disc':'deck'}; }
        if(P.ch==='jesse'){ const c=others(S,seat).filter(j=>S.P[j].hand.length); const e=bestTarget(S,seat,c,L); return {t:'src',src:e!=null?e:(c.length&&L!=='easy'?c[0]:'deck')}; }
        return {t:'src',src:'deck'};
      case 'kit': return {t:'kit',keep:S.kit.slice().sort((a,b)=>VAL[kOf(b)]-VAL[kOf(a)]).slice(0,Math.min(S.kitKeep||2,S.kit.length))};
      case 'resp': { const p=S.pend; if(!p||p.who!==seat) return null;
        if(p.k==='shot'){ const ms=P.hand.filter(id=>isMiss(P,id)); const n=p.need-p.got; if(ms.length>=n) return {t:'miss',ids:ms.slice(0,n)}; return {t:'take'}; }
        const bs=P.hand.filter(id=>isBang(P,id)); if(bs.length){ // Cô Nàng ưu tiên bỏ BẮN! giữ Trượt
          const pick=bs.find(id=>kOf(id)==='bang')||bs[0]; if(L==='easy'&&Math.random()<.2&&P.life>2) return {t:'take'}; return {t:'giveb',id:pick}; }
        return {t:'take'}; }
      case 'store': { const st=S.store; if(!st||st.who!==seat) return null; const pick=st.ids.slice().sort((a,b)=>VAL[kOf(b)]-VAL[kOf(a)])[L==='easy'?Math.floor(Math.random()*st.ids.length):0]; return {t:'pick',id:pick}; }
      case 'discard': { const n=P.hand.length-limit(S,seat); return {t:'disc',ids:L==='easy'?shuffle(P.hand.slice()).slice(0,n):cheapest(P.hand,n)}; }
      case 'play': if(seat!==S.turn) return null; return botPlay(S,seat,L); }
    return null; }
  function botPlay(S,i,L){ const P=S.P[i], H=P.hand, has=k=>H.find(id=>kOf(id)===k), al=alive(S);
    const tryP=(id,tg,tc)=>id!=null&&canPlay(S,i,id,tg,tc)?{t:'play',id,tg,tc}:null;
    let a;
    // Thầy thuốc: hồi máu khi bài nhiều
    if(P.ch==='sid'&&P.life<P.max&&H.length>=P.life+2&&L!=='easy') return {t:'sid',ids:cheapest(H,2)};
    // rút bài
    if((a=tryP(has('wells')))||(a=tryP(has('stage')))) return a;
    // hồi máu
    if(has('beer')&&P.life<P.max&&(P.life<=2||H.length>P.life||L==='easy')&&(a=tryP(has('beer')))) return a;
    if(has('saloon')&&P.life<P.max){ const {f,e}=friendsFoes(S,i,L); if(L==='easy'||f>=e||P.life<=1) if(a=tryP(has('saloon'))) return a; }
    // trang bị
    for(const k of ['barrel','plate','mustang','scope','calumet']) if((a=tryP(has(k)))) return a;
    if(has('whisky')&&P.life<=P.max-2&&(a=tryP(has('whisky')))) return a;
    if(has('pony')&&(a=tryP(has('pony')))) return a;
    const curR=range(S,i); const guns=H.filter(id=>TYPE[kOf(id)].gun);
    if(guns.length){ const want=(i===S.turn)&&L!=='easy'; const best=guns.sort((x,y)=>TYPE[kOf(y)].gun-TYPE[kOf(x)].gun)[0];
      const bangs=H.filter(id=>isBang(P,id)).length; const volc=guns.find(id=>kOf(id)==='volc');
      if(volc!=null&&bangs>=3&&P.ch!=='willy'&&!eqK(P,'volc')) return tryP(volc);
      if(TYPE[kOf(best)].gun>curR&&(kOf(best)!=='volc')) return tryP(best);
      if(!gunOf(P)&&!want) return tryP(best); }
    // thuốc nổ: thổ phỉ / phản bội đặt khi máu nhiều
    if(has('dyn')&&(L==='easy'||(P.life>=3&&P.role!=='sher'))&&(a=tryP(has('dyn')))) return a;
    const os=others(S,i);
    // nhà tù
    if(has('jail')){ const e=bestTarget(S,i,os.filter(j=>S.P[j].role!=='sher'&&!eqK(S.P[j],'jail')),L); if(e!=null&&(a=tryP(has('jail'),e))) return a; }
    // cướp / quậy phá
    for(const k of ['panic','rag','cat']){ const id=has(k); if(id==null) continue;
      const cand=os.filter(j=>(k==='cat'||k==='rag'||dist(S,i,j)<=1)&&(S.P[j].hand.length||S.P[j].eq.length)); const e=bestTarget(S,i,cand,L);
      if(e!=null){ const T=S.P[e]; const goodEq=T.eq.filter(x=>['barrel','mustang','scope','volc','winc','carb','remi','scho'].includes(kOf(x)));
        let tc=goodEq.length&&L!=='easy'?goodEq.sort((x,y)=>VAL[kOf(y)]-VAL[kOf(x)])[0]:(T.hand.length?'h':T.eq[0]);
        if(k==='cat'&&eqK(T,'jail')!=null&&tc===eqK(T,'jail')) tc=T.hand.length?'h':tc;
        if((a=tryP(id,e,tc))) return a; }
      // gỡ nhà tù / thuốc nổ của đồng đội? (bỏ qua cho gọn)
    }
    // Tequila cho đồng đội, Ẩu Đả
    if(has('tequila')){ const fr=os.filter(j=>S.P[j].life<S.P[j].max&&enemyScore(S,i,j,L)<-0.3); if(fr.length&&(a=tryP(has('tequila'),fr[0]))) return a; }
    if(has('brawl')){ const {f,e}=friendsFoes(S,i,L); if((e>f||L==='easy')&&(a=tryP(has('brawl')))) return a; }
    // tấn công diện rộng
    for(const k of ['gatling','indians']){ const id=has(k); if(id==null) continue; const {f,e}=friendsFoes(S,i,L);
      if(L==='easy'||e>f||(P.role==='out')||(e>=1&&f===0)) if((a=tryP(id))) return a; }
    // đấu súng
    if(has('duel')){ const bangs=H.filter(id=>isBang(P,id)).length; const e=bestTarget(S,i,os,L); if(e!=null&&(bangs>=2||L==='easy'||S.P[e].hand.length<=1)) if((a=tryP(has('duel'),e))) return a; }
    // BẮN!
    const bangIds=H.filter(id=>isShot(P,id));
    if(bangIds.length&&P.bangs<bangCap(S,i)){ for(const id of bangIds.slice().sort((x,y)=>(kOf(x)==='bang'?0:1)-(kOf(y)==='bang'?0:1))){
        const inR=os.filter(j=>canPlay(S,i,id,j)); const e=bestTarget(S,i,inR,L); if(e!=null&&(a=tryP(id,e))) return a; } }
    if(has('store')&&(a=tryP(has('store')))) return a;
    // súng còn lại (đổi súng tầm xa hơn khi chưa ai trong tầm)
    if(guns.length&&!gunOf(P)){ if((a=tryP(guns[0]))) return a; }
    return {t:'end'}; }
  function timeoutAction(S,seat,t){ const b=botAction(S,seat,t); if(S.step==='play') return {t:'end'}; return b; }

  return {BG_HN,BG_FC,EVH,EVF,limit,bangCap,isShot,CARDS,TYPE,CH,newGame,apply,tick,whoActs,botAction,timeoutAction,canPlay,dist,range,alive,others,isBang,isMiss,unlimited,kOf,cn,winners,nextAlive,gunOf,eqK,VAL};
})();
if(typeof module!=='undefined') module.exports={BG_HN,BG_FC,BG,BG_TYPES,BG_CHARS,BG_ROLE,BG_ROLES,BG_SUIT,BG_RANK};
