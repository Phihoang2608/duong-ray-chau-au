/* ===================== VẬN ĐỘNG VIÊN PHÉP THUẬT — luật và máy chơi =====================
   36 vận động viên, mỗi người một năng lực. Chọn đội rồi đua 4 chặng: Êm, Quái, Êm, Quái. 2–6 người.
   Cách chạy: một lượt (hoặc phần trước chặng) được chạy lại từ đầu lượt (S.base) với cuộn băng S.tape gồm xúc xắc đã ra
   và các lựa chọn đã bấm. Gặp chỗ cần người chọn mà băng chưa có thì dừng, đặt câu hỏi vào S.pend. Nhờ vậy năng lực nào cũng hỏi được
   đúng lúc, kể cả giữa một chuỗi dây chuyền, và S luôn là JSON thuần.
   Cách hiểu luật đối chiếu với sách luật (bản in 8/2026) và bộ mô phỏng github.com/visnup/magical-athlete, xem NGUON.md. */
const VDV=(()=>{
  const LEN=30, CORNER2=15, BRONZE=43, GOLD=[3,4,4,5], SILVER=[1,2,2,3];
  const WILD={1:{star:1},5:{rock:1},7:{arrow:3},11:{arrow:1},13:{star:1},16:{arrow:-4},17:{rock:1},23:{arrow:2},24:{arrow:-2},26:{rock:1}};
  const TRACK=['Đường Êm','Đường Quái'];
  /* n tên · a tên năng lực · s một dòng ngắn · d đầy đủ · g ghi chú luật */
  const C={
    alc:{n:'Nhà Giả Kim',a:'Biến ít thành nhiều',s:'Ra 1 hoặc 2 thì được đi 4',d:'Khi đổ ra 1 hoặc 2 cho nước đi chính, tôi có thể đi 4 ô thay vào đó.'},
    bab:{n:'Bà Phù Thủy',a:'Đừng đụng vào',s:'Chung ô với tôi là vấp',d:'Ai dừng ở ô của tôi thì vấp. Tôi dừng ở ô của ai thì người đó cũng vấp.',g:'Nhà Thôi Miên kéo tôi về ô của họ thì chính họ vấp.'},
    ban:{n:'Quả Chuối',a:'Trượt vỏ chuối',s:'Ai vượt qua tôi thì vấp',d:'Vận động viên nào vượt qua tôi thì vấp.',g:'Vượt là bắt đầu nước đi ở sau tôi và kết thúc ở trước tôi. Dịch chuyển không tính là vượt.'},
    bli:{n:'Khinh Khí Cầu',a:'Bay lên rồi xì hơi',s:'+3 trước góc cua thứ hai, sau đó −1',d:'Bắt đầu lượt trước góc cua thứ hai (ô 15) thì nước đi chính của tôi được +3. Từ góc cua đó trở đi thì −1.'},
    cen:{n:'Nhân Mã Đá Hậu',a:'Đá hậu',s:'Vượt ai thì đá họ lùi 2 ô',d:'Khi tôi vượt qua ai, người đó lùi 2 ô.',g:'Không ai lùi quá ô Xuất Phát.'},
    che:{n:'Cổ Động Viên',a:'Cố lên nào',s:'Cho người cuối đi 2, tôi đi 1',d:'Đầu lượt, tôi có thể cho tất cả vận động viên đang ở cuối đi 2 ô. Nếu làm vậy, tôi đi 1 ô.',g:'Tôi cũng ở cuối thì tôi đi 2 rồi đi 1, là hai nước riêng. Bao nhiêu người ở cuối thì tôi vẫn chỉ đi 1.'},
    coa:{n:'Huấn Luyện Viên',a:'Cả đội cố lên',s:'Ai chung ô với tôi được +1',d:'Mọi vận động viên ở ô của tôi, kể cả tôi, được +1 vào nước đi chính.'},
    cop:{n:'Mèo Bắt Chước',a:'Chép y chang',s:'Có năng lực của người dẫn đầu',d:'Tôi luôn có năng lực của người đang dẫn đầu, không chỉ trong lượt của tôi. Có nhiều người cùng dẫn đầu thì tôi chọn.',g:'Không chép được năng lực dùng trước chặng.'},
    dic:{n:'Lái Buôn Xúc Xắc',a:'Đổ lại không anh',s:'Ai cũng được đổ lại 1 lần, tôi đi 1',d:'Ai cũng có thể đổ lại nước đi chính một lần mỗi lượt. Người khác làm vậy thì tôi đi 1 ô.',g:'Tôi đi trước rồi họ mới đi.'},
    due:{n:'Kiếm Sĩ',a:'Đấu kiếm',s:'Chung ô thì đấu, ai cao hơn đi 2',d:'Khi có người chung ô với tôi, tôi có thể thách đấu. Hai bên đổ xúc xắc, ai cao hơn đi 2 ô. Bằng nhau thì tôi thắng.',g:'Đấu được nhiều lần trong một lượt, cả khi không phải lượt của tôi, và ngay ở ô Xuất Phát.'},
    egg:{n:'Quả Trứng',a:'Nở ra gì đây',s:'Trước chặng rút 3, chọn 1 năng lực',d:'Trước chặng, tôi rút 3 vận động viên mới từ chồng bài và chọn 1. Tôi có năng lực của người đó.'},
    fli:{n:'Dép Tông',a:'Đổi bên',s:'Không đổ, đổi chỗ với người khác',d:'Tôi có thể bỏ đổ xúc xắc để đổi chỗ với một vận động viên khác.',g:'Đổi chỗ là dịch chuyển, không phải đi, nên không tính là vượt ai.'},
    gen:{n:'Thiên Tài',a:'Tính cả rồi',s:'Đoán đúng số đổ thì thêm một lượt',d:'Tôi có thể đoán số sẽ đổ ra cho nước đi chính. Đoán đúng thì được thêm một lượt.',g:'Đoán 1 mà có Thuyền Trưởng thì Thuyền Trưởng cướp lượt đó.'},
    gun:{n:'Quái Nhớt',a:'Dính chân',s:'Người khác bị −1 nước đi chính',d:'Mọi vận động viên khác bị −1 vào nước đi chính.',g:'Chỉ trừ số ô đi, không đổi số trên xúc xắc.'},
    har:{n:'Thỏ Kiêu',a:'Tự mãn',s:'+2, nhưng dẫn đầu một mình thì nghỉ',d:'Nước đi chính của tôi được +2. Bắt đầu lượt mà đang dẫn đầu một mình thì tôi bỏ nước đi chính.'},
    hec:{n:'Vẹt Chọc Quê',a:'Ha ha, đứng im',s:'Ai hết lượt gần như đứng yên, tôi đi 2',d:'Khi một vận động viên kết thúc lượt cách chỗ bắt đầu lượt không quá 1 ô, tôi đi 2 ô.',g:'Tính cả người đứng dậy sau khi vấp và chính tôi.'},
    big:{n:'Em Bé Khổng Lồ',a:'To quá chỗ',s:'Không ai đứng được chung ô với tôi',d:'Không ai được ở chung ô với tôi, trừ ô Xuất Phát. Ai sắp vào ô của tôi thì bị đặt ở ô ngay sau tôi.',g:'Tôi dừng ở ô có người thì họ bị đẩy lùi 1 ô, và tính là tôi đã vượt họ.'},
    hyp:{n:'Rắn Thôi Miên',a:'Lại đây nào',s:'Đầu lượt kéo một người về ô của tôi',d:'Đầu lượt, tôi có thể dịch chuyển một vận động viên tới ô của tôi.'},
    inc:{n:'Sâu Đo',a:'Nhích từng tí',s:'Người khác ra 1: họ nghỉ, tôi đi 1',d:'Khi người khác đổ ra 1 cho nước đi chính, họ bỏ nước đi đó và tôi đi 1 ô.'},
    lac:{n:'Quản Gia',a:'Dạ có ngay',s:'Người khác ra 6, tôi đi 2',d:'Khi người khác đổ ra 6 cho nước đi chính, tôi đi 2 ô.',g:'Tôi đi trước rồi họ mới đi.'},
    lea:{n:'Cóc Lò Xo',a:'Nhảy cóc',s:'Bỏ qua ô có người khi đếm bước',d:'Khi đi, tôi nhảy qua, không đếm những ô có người khác đứng.',g:'Đi lùi cũng vậy.'},
    leg:{n:'Cẳng Dài',a:'Chạy bộ',s:'Không đổ, đi luôn 5 ô',d:'Tôi có thể bỏ đổ xúc xắc cho nước đi chính và đi 5 ô.',g:'Vẫn là nước đi chính nên vẫn được cộng, bị trừ bởi năng lực người khác.'},
    los:{n:'Cún Về Bét',a:'Thương quá',s:'Đầu lượt đứng bét một mình: +1 điểm',d:'Đầu lượt, nếu tôi đang một mình ở vị trí cuối thì tôi được 1 điểm đồng.'},
    mag:{n:'Ảo Thuật Gia',a:'Úm ba la',s:'Được đổ lại tới 2 lần',d:'Tôi có thể đổ lại nước đi chính tối đa hai lần.',g:'Phải dùng số đổ sau cùng.'},
    mas:{n:'Trùm Mưu Mẹo',a:'Ta biết hết',s:'Đoán trúng người về nhất thì tôi về nhì',d:'Đầu lượt đầu tiên, tôi đoán vận động viên nào sẽ về nhất. Đoán đúng thì chặng kết thúc ngay và tôi về nhì.',g:'Đoán chính mình mà đúng thì tôi vừa nhất vừa nhì.'},
    mou:{n:'Cái Miệng',a:'Ngoạm',s:'Dừng ở ô có đúng 1 người: loại họ',d:'Khi tôi dừng ở ô có đúng một vận động viên khác, người đó bị loại khỏi chặng.'},
    par:{n:'Gấu Mèo Tiệc Tùng',a:'Vui lên nào',s:'Mọi người lại gần tôi 1 ô',d:'Đầu lượt, mọi vận động viên đi 1 ô về phía tôi. Mỗi người khác ở ô của tôi cho tôi +1 vào nước đi chính.'},
    roc:{n:'Bác Học Tên Lửa',a:'Bùm',s:'Nhân đôi số đổ rồi vấp',d:'Đổ xong, tôi có thể nhân đôi số ô của nước đi chính. Làm vậy thì đi xong tôi vấp.'},
    rom:{n:'Hồng Hạc Si Tình',a:'Ôi tình yêu',s:'Có hai người chung ô, tôi đi 2',d:'Khi bất kỳ ai dừng ở ô có đúng một vận động viên khác, tôi đi 2 ô.',g:'Hai người đi cùng lúc tới một ô thì không tính.'},
    sco:{n:'Cua Trượt Ván',a:'Cho qua tí',s:'Năng lực người khác xảy ra, tôi đi 1',d:'Mỗi khi năng lực của vận động viên khác xảy ra, tôi đi 1 ô.',g:'Tính từng lần: mỗi −1 của Quái Nhớt, mỗi lần đổ lại, mỗi ô Cóc Lò Xo nhảy qua.'},
    sis:{n:'Người Đẩy Đá',a:'Lăn hoài',s:'Có sẵn 4 điểm, ra 6 thì về Xuất Phát',d:'Trước chặng, tôi lấy 4 điểm đồng. Đổ ra 6 cho nước đi chính thì thay vì đi, tôi về ô Xuất Phát và mất 1 điểm.'},
    ski:{n:'Thuyền Trưởng',a:'Tới phiên ta',s:'Ai đổ ra 1 thì tôi đi lượt kế',d:'Khi bất kỳ ai đổ ra 1 cho nước đi chính, tôi đi lượt tiếp theo.',g:'Sau lượt của tôi, thứ tự đi tiếp từ người ngồi kế tôi.'},
    sti:{n:'Cú Nguyên Tắc',a:'Phải đúng số',s:'Người khác phải về đích đúng số ô',d:'Vận động viên khác chỉ qua vạch đích khi đi đúng số ô cần. Đi dư thì họ đứng yên.',g:'Áp dụng cho mọi kiểu đi, kể cả đi nhờ năng lực.'},
    suc:{n:'Cá Ép',a:'Cho đi ké',s:'Ai rời ô của tôi, tôi đi theo được',d:'Khi một vận động viên bắt đầu đi từ ô của tôi, tôi có thể đi theo tới ô họ dừng.',g:'Đi theo được cả qua vạch đích.'},
    thi:{n:'Bánh Xe Thứ Ba',a:'Chen giữa hai người',s:'Đầu lượt nhảy tới ô có đúng 2 người',d:'Đầu lượt, tôi có thể dịch chuyển tới một ô có đúng 2 vận động viên. Sau đó vẫn được đi nước đi chính.'},
    twi:{n:'Song Sinh',a:'Giống y hệt',s:'Dùng năng lực người từng thắng chặng',d:'Trước chặng, tôi có thể chọn một vận động viên đã về nhất ở chặng trước và dùng năng lực của người đó.',g:'Chặng 1 chưa có ai thắng nên chưa dùng được.'}
  };
  const KEYS=Object.keys(C), BEFORE={egg:1,twi:1,sis:1};
  /* điểm trung bình mỗi chặng và giá trị khi chọn đội, để máy tính */
  const PT={alc:[.61,1.41,.87,1.65],bab:[.79,1.79,1.11,2.12],ban:[.66,1.45,.94,1.69],bli:[.51,1.11,.72,1.35],cen:[.48,1.32,.68,1.52],che:[1.06,2.41,1.49,2.84],coa:[.72,1.28,1.01,1.55],cop:[1.35,3.38,1.88,3.9],dic:[1.46,4.02,2.03,4.51],due:[.92,1.72,1.29,2.07],egg:[1.65,3.31,2.11,3.75],fli:[1.41,3.75,1.96,4.34],gen:[.8,1.68,1.12,1.97],gun:[.9,1.95,1.27,2.32],har:[1.08,1.6,1.5,1.96],hec:[1.4,2.89,1.94,3.54],big:[.45,1.56,.64,1.8],hyp:[.94,2.39,1.32,2.84],inc:[.71,2.23,1,2.5],lac:[1.14,1.81,1.59,2.17],lea:[1,1.94,1.4,2.27],leg:[1.41,2.52,1.97,3.06],los:[3.03,3.72,3.15,3.86],mag:[.96,2.14,1.35,2.49],mas:[1.03,2.13,1.52,2.63],mou:[.88,2.01,1.25,2.43],par:[.98,2.33,1.36,2.87],roc:[.98,2.29,1.37,2.77],rom:[2.03,2.92,2.78,3.57],sco:[2.37,7.65,3.23,8.35],sis:[2.92,3.73,2.94,3.75],ski:[1.23,2.2,1.71,2.64],sti:[1.02,2.06,1.45,2.48],suc:[1.6,3.95,2.25,4.59],thi:[.74,1.71,1.04,2.03],twi:[.28,2.97,2.1,4.84]};
  const DV={alc:-.94,bab:-.69,ban:-.89,bli:-1.05,cen:-1.07,che:-.24,coa:-.83,cop:.66,dic:1.23,due:-.66,egg:.56,fli:1.01,gen:-.75,gun:-.56,har:-.45,hec:.3,big:-.98,hyp:-.26,inc:-.45,lac:-.38,lea:-.52,leg:.02,los:1.25,mag:-.48,mas:-.39,mou:-.55,par:-.27,roc:-.32,rom:.72,sco:4.67,sis:1.14,ski:-.25,sti:-.46,suc:1.23,thi:-.79,twi:1.45};
  const FIRST={alc:.09,bab:.16,ban:.1,bli:.1,cen:.08,che:.21,coa:.11,cop:.26,dic:.3,due:.17,egg:.25,fli:.33,gen:.16,gun:.17,har:.2,hec:.37,big:.08,hyp:.2,inc:.12,lac:.2,lea:.18,leg:.3,los:.04,mag:.17,mas:.04,mou:.14,par:.25,roc:.24,rom:.49,sco:.57,sis:0,ski:.25,sti:.16,suc:.3,thi:.14,twi:.2};
  const clone=x=>JSON.parse(JSON.stringify(x)), rnd=n=>Math.floor(Math.random()*n), die=()=>1+rnd(6);
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const nm=(S,i)=>S.seats[i].name, log=(S,m)=>{ S.log.unshift(m); if(S.log.length>40) S.log.length=40; };

  /* ---------- chuẩn bị ---------- */
  function rollOff(S,who){ let L=who.slice(), last={}; for(let k=0;k<20&&L.length>1;k++){ const v=L.map(die), m=Math.max(...v); L.forEach((p,i)=>{ last[p]=v[i]; }); L=L.filter((p,i)=>v[i]===m); } return {p:L[0],v:last}; }
  function newGame(seats,t,kieu){ const N=seats.length, dbl=N===2||(N===3&&kieu==='doi');
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,dbl,each:dbl?2:1,
      deck:shuffle(KEYS.slice()),row:[],round:0,rounds:!dbl?2:N===2?2:4,rowN:!dbl?2*N:N===2?8:6,ord:[],oi:0,d0:0,teams:seats.map(()=>[]),hands:seats.map(()=>[]),
      race:-1,picks:[],ready:[],score:seats.map(()=>0),champs:[],hist:[],supply:BRONZE,first:0,
      base:null,R:null,ev0:0,shown:0,tape:{d:[],c:[]},pend:null,qn:0,ev:[],evN:0,logB:[],res:null,
      phase:'play',step:'draft',winner:-1,winners:[],log:[],turnAt:t};
    const r=rollOff(S,S.seats.map((_,i)=>i)); S.d0=r.p; log(S,'Đổ xúc xắc: '+nm(S,r.p)+' cao nhất nên chọn trước.'); dealRow(S,t); return S; }
  function dealRow(S,t){ S.row=S.deck.splice(0,S.rowN).map(c=>({c,p:-1})); const f=(S.d0+S.round)%S.N, o=S.seats.map((_,i)=>(f+i)%S.N), z=o.concat(o.slice().reverse()); S.ord=S.row.map((_,i)=>z[i%z.length]); S.oi=0; S.round++; S.turnAt=t; }
  function draft(S,seat,c,t){ const x=S.row.find(r=>r.c===c&&r.p<0); if(!x||S.ord[S.oi]!==seat) return false; x.p=seat; S.teams[seat].push(c); S.hands[seat].push(c); log(S,nm(S,seat)+' chọn '+C[c].n+'.'); S.oi++; S.turnAt=t;
    if(S.oi>=S.ord.length){ if(S.round<S.rounds) dealRow(S,t); else { S.row=[]; const r=rollOff(S,S.seats.map((_,i)=>i)); S.first=r.p; log(S,'Đổ xúc xắc: '+nm(S,r.p)+' đi trước ở chặng 1.'); toPick(S,t); } } return true; }
  function toPick(S,t){ S.race++; S.step='pick'; S.picks=S.seats.map(()=>null); S.res=null; S.turnAt=t; if(S.hands[0].length<=S.each){ S.picks=S.hands.map(h=>h.slice()); startRace(S,t); } }
  function startRace(S,t){ const rs=[]; S.picks.forEach((p,i)=>p.forEach(c=>{ S.hands[i].splice(S.hands[i].indexOf(c),1); rs.push({c,p:i,pos:0,trip:0,place:0,out:0,br:0,cp:[],turns:0,pred:-1,guess:0,pick:-1,auto:0}); }));
    S.base={st:'pre',wild:S.race%2,no:S.race,rs,cur:rs.findIndex(r=>r.p===S.first),tp:S.first,left:[],q:[],fin:[],outs:0,turns:0,rolls:0,seen:[],sr:-1,supply:S.supply,deck:S.deck.slice()};
    S.step='race'; S.tape={d:[],c:[]}; S.picks=[]; log(S,'Chặng '+(S.race+1)+' ('+TRACK[S.race%2]+'): '+rs.map(r=>C[r.c].n).join(', ')+'.'); S.logB=S.log.slice(); S.ev0=S.evN; S.shown=S.evN; exec(S,t); }

  /* ---------- động cơ chặng đua ---------- */
  const NEED={need:1}, OVER={over:1};
  function mk(S,R,tape){
    let di=0, ci=0, idn=S.evN, depth=0; const X={R,ev:[],lines:[],pend:null}, seen=new Set(); let afterMain=[];
    const rs=R.rs, n=rs.length, spaces=R.wild?WILD:{};
    const ev=o=>{ o.i=++idn; X.ev.push(o); }, say=m=>X.lines.push(m), N=r=>C[r.c].n, id=r=>rs.indexOf(r);
    const rand=k=>{ if(di>=tape.d.length) tape.d.push(rnd(k)); return tape.d[di++]; };
    const roll=(r,w)=>{ const v=1+rand(6); R.rolls++; ev({k:'roll',s:id(r),v,w:w||0}); return v; };
    const ask=(r,k,o,x)=>{ if(ci<tape.c.length) return tape.c[ci++]; X.pend={s:id(r),p:r.p,k,o,x:x||null}; throw NEED; };
    const on=r=>!r.place&&!r.out, track=()=>rs.filter(on), at=p=>track().filter(r=>r.pos===p), others=(me,p)=>at(p===undefined?me.pos:p).filter(q=>q!==me), stays=(r,p)=>on(r)&&r.pos===p;
    const lead=()=>{ const o=track(), m=Math.max(...o.map(r=>r.pos)); return o.filter(r=>r.pos===m); }, last=()=>{ const o=track(), m=Math.min(...o.map(r=>r.pos)); return o.filter(r=>r.pos===m); };
    const prio=()=>{ const L=[]; for(let i=0;i<n;i++){ const r=rs[(R.cur+i)%n]; if(on(r)) L.push(r); } return L; };

    /* năng lực đang có, kể cả của Mèo Bắt Chước */
    function target(me){ const L=lead().filter(q=>q!==me); if(!L.length) return null; if(L.length===1) return L[0]; const k=L.filter((q,i)=>L.findIndex(z=>z.c===q.c)===i); if(k.length===1) return k[0];
      const p=rs[me.pick]; if(p&&L.includes(p)) return p; const v=ask(me,'copy',L.map(id)); me.pick=v; say(N(me)+' chép năng lực của '+N(rs[v])+'.'); ev({k:'copy',s:id(me),t:v}); return rs[v]; }
    function powers(r,d){ if(!on(r)) return []; const ps=[r.c].concat(r.cp); if((d||0)<2) for(const p of ps.slice()) if(p==='cop'){ const q=target(r); if(q) for(const z of powers(q,(d||0)+1)) if(z!=='cop'&&!BEFORE[z]) ps.push(z); } return ps; }
    /* danh sách năng lực chỉ đổi khi đổi lượt, có người rời đường đua hoặc đổi người dẫn đầu nên nhớ lại cho nhanh */
    const nho=new Map(), all=()=>{ let m=-1, k=R.cur; for(const r of rs) if(on(r)&&r.pos>m) m=r.pos; for(const r of rs) k=k*3+(on(r)?r.pos===m?2:1:0); k+=':'+rs.map(r=>r.pick+'.'+r.cp.length).join(); let L=nho.get(k); if(!L){ L=prio().flatMap(o=>powers(o).map(p=>[o,p])); nho.set(k,L); } return L; };
    const has=(r,p)=>powers(r).includes(p);

    /* vòng lặp vô tận: cùng một năng lực xảy ra trên một bàn y hệt trong cùng một chuỗi dây chuyền thì là vòng lặp, chỉ chạy hết một vòng rồi dừng.
       Cua Trượt Ván và Cá Ép kéo nhau đi mãi về phía trước thì bàn luôn khác nên không bị tính là vòng lặp. */
    function once(key,f){ key+=':'+rs.map(r=>r.pos+(r.trip?'t':'')+(on(r)?'':'x')).join(); if(seen.has(key)||depth>200) return; seen.add(key); depth++; try{ f(); } finally { if(!--depth) seen.clear(); } }
    function use(o,p,f){ once(id(o)+p,()=>{ ev({k:'pw',s:id(o),c:p}); if(f) f(); for(const [z,q] of all()) if(q==='sco'&&on(z)&&z!==o) use(z,'sco',()=>move(z,1)); }); }
    function bronze(r,k){ k=Math.min(k,R.supply); if(!k) return; r.br+=k; R.supply-=k; ev({k:'br',s:id(r),v:k}); say(N(r)+(k>0?' được '+k+' điểm đồng.':' mất '+(-k)+' điểm.')); }
    function trip(r){ if(!on(r)) return; if(!r.trip) say(N(r)+' vấp ngã.'); r.trip=1; ev({k:'trip',s:id(r)}); }
    function eliminate(r){ r.out=++R.outs; ev({k:'out',s:id(r)}); say(N(r)+' bị loại khỏi chặng.'); lastOne(); }
    function lastOne(){ const o=track(); if(o.length===1&&R.fin.length<2) finish(o[0]); }
    function finish(r){ r.pos=LEN; r.place=R.fin.length+1; R.fin.push(id(r)); ev({k:'fin',s:id(r),v:r.place}); say(N(r)+(r.place===1?' về nhất!':' về nhì!'));
      if(r.place===1){ const w=id(r), m=(r.c==='mas'||r.cp.includes('mas'))&&r.pred===w?r:prio().find(q=>q.pred===w&&has(q,'mas'));
        if(m){ ev({k:'pw',s:id(m),c:'mas'}); if(m!==r) m.place=2; R.fin.push(id(m)); ev({k:'fin',s:id(m),v:2}); say(N(m)+' đoán trúng nên về nhì!'); } }
      if(R.fin.length>=2||!track().length) throw OVER; lastOne(); }
    const blocker=(r,p)=>p>0&&p<LEN?prio().find(o=>o!==r&&o.pos===p&&has(o,'big')):null;
    function warp(r,p){ const b=blocker(r,p); if(b){ p--; use(b,'big'); } if(p===r.pos) return; ev({k:'wp',s:id(r),f:r.pos,t:p}); r.pos=p; arrive(r); }
    const move=(r,d,main)=>moveAll([[r,d]],main);
    function frog(me,from,dist){ const st=Math.sign(dist); let left=Math.abs(dist), to=from, sk=0; while(left>0){ to+=st; if(to<=0) return {to:0,sk}; if(to>=LEN) return {to:to+(left-1)*st,sk}; if(others(me,to).length) sk++; else left--; } return {to,sk}; }
    function moveAll(L,main){ const land=[]; let par=0;
      for(const [r,dist] of L){ if(!on(r)||!dist) continue; const from=r.pos, toad=has(r,'lea'); let {to,sk}=toad?frog(r,from,dist):{to:Math.max(0,from+dist),sk:0};
        if(to>LEN){ const s=all().find(([o,p])=>p==='sti'&&o!==r); if(s){ ev({k:'miss',s:id(r)}); say(N(r)+' đi dư nên đứng yên vì Cú Nguyên Tắc.'); use(s[0],'sti'); continue; } }
        const b=to<LEN?blocker(r,to):null; if(b) to--; const end=Math.min(to,LEN);
        const passed=track().filter(o=>o!==r&&(to>from?o.pos>from&&(to>=LEN||o.pos<to):o.pos<from&&o.pos>to));
        const riders=all().filter(([o,p])=>p==='suc'&&o!==r&&o.pos===from&&end!==from).map(([o])=>o).filter((o,i,a)=>a.indexOf(o)===i).filter(o=>{ if(o.auto) return true; const v=ask(o,'suc',[1,0,2],{m:id(r),to:end}); if(v===2) o.auto=1; return !!v; });
        if(end!==from) ev({k:'mv',s:id(r),f:from,t:end,rd:riders.map(id),g:par}); par=L.length>1?1:0;
        if(to>=LEN) finish(r); else [r].concat(riders).forEach(q=>{ q.pos=to; }); land.push({r,passed,riders,b,toad,sk}); }
      const tog=land.flatMap(x=>[x.r].concat(x.riders));
      for(const {r,passed,riders,b,toad,sk} of land){ const p=r.pos; if(r.place) riders.forEach(s=>use(s,'suc',()=>finish(s))); else if(r.pos===p){ arrive(r,passed,tog); riders.forEach(s=>use(s,'suc',()=>arrive(s,passed,tog))); }
        if(b) use(b,'big'); if(toad) for(let i=0;i<sk;i++) use(r,'lea'); } }
    const pair=(m,p,tog)=>{ if(!stays(m,p)) return null; const q=others(m,p); return q.length===1&&!(tog.includes(m)&&tog.includes(q[0]))?q[0]:null; };
    function duel(me,q){ if(me.pos!==q.pos||!on(me)||!on(q)||!ask(me,'due',[1,0],{w:id(q)})) return; use(me,'due',()=>{ const a=roll(me,1), b=roll(q,1), w=a>=b?me:q; say(N(me)+' đấu kiếm với '+N(q)+': '+a+' – '+b+', '+N(w)+' thắng.'); move(w,2); }); }
    /* dừng ở một ô: ô đường đua trước, rồi năng lực theo thứ tự từ người đang đi, vòng theo chiều kim đồng hồ */
    function arrive(r,passed,tog){ passed=passed||[]; tog=tog||[]; if(!on(r)) return; const p=r.pos, sp=spaces[p]||{};
      if(sp.star){ bronze(r,1); } if(sp.rock) trip(r); if(sp.arrow) once(id(r)+'arrow',()=>{ say(N(r)+' gặp mũi tên '+(sp.arrow>0?'tới ':'lùi ')+Math.abs(sp.arrow)+' ô.'); move(r,sp.arrow); });
      for(const [o,w] of all()){ if(!on(o)) continue;
        if(w==='bab'&&stays(r,p)){ if(r===o){ const q=others(o); if(q.length) use(o,'bab',()=>q.forEach(trip)); } else if(o.pos===p) use(o,'bab',()=>trip(r)); }
        else if(w==='due'&&stays(r,p)) (r===o?others(o):o.pos===p?[r]:[]).forEach(q=>duel(o,q));
        else if(w==='big'&&r===o&&stays(o,p)&&p){ const q=others(o); if(q.length) use(o,'big',()=>{ q.forEach(z=>{ ev({k:'wp',s:id(z),f:z.pos,t:p-1}); z.pos=p-1; }); q.forEach(z=>arrive(z,[],q)); passing(o,q); }); }
        else if(w==='mou'&&r===o){ const q=pair(o,p,tog); if(q) use(o,'mou',()=>eliminate(q)); }
        else if(w==='rom'){ if(pair(r,p,tog)) use(o,'rom',()=>move(o,2)); }
        else onPass(o,w,r,passed); } }
    function onPass(o,w,r,passed){ if(w==='ban'&&passed.includes(o)) use(o,'ban',()=>trip(r)); else if(w==='cen'&&r===o) passed.forEach(q=>{ if(on(q)) use(o,'cen',()=>move(q,-2)); }); }
    function passing(r,passed){ for(const [o,w] of all()) if(on(o)) onPass(o,w,r,passed); }

    /* ---------- trước chặng ---------- */
    function gain(r,k){ if(r.cp.length>=2) return; r.cp.push(k); ev({k:'gain',s:id(r),c:k}); say(N(r)+' có năng lực của '+C[k].n+'.'); before(r,k); }
    function before(r,k){ if(k==='sis') { ev({k:'pw',s:id(r),c:'sis'}); bronze(r,4); }
      if(k==='egg'){ const o=[]; for(let i=0;i<3&&R.deck.length;i++) o.push(R.deck.splice(rand(R.deck.length),1)[0]); if(o.length){ const v=ask(r,'egg',o); R.deck.push(...o.filter(c=>c!==v)); gain(r,v); } }
      if(k==='twi'){ const o=S.champs.filter((c,i,a)=>c!=='twi'&&a.indexOf(c)===i); if(o.length){ const v=ask(r,'twi',o.concat('')); if(v) gain(r,v); } } }
    X.pre=()=>{ rs.forEach(r=>before(r,r.c)); for(const [o,p] of all()) if(p==='due') others(o).forEach(q=>duel(o,q)); };

    /* ---------- một lượt ---------- */
    const alive=p=>rs.some(r=>r.p===p&&on(r));
    X.next=()=>{ let r=null; while(R.q.length&&!r){ const q=rs[R.q.shift()]; if(on(q)) r=q; }
      if(r){ if(r.p!==R.tp){ R.tp=r.p; R.left=[]; } }
      else { R.left=R.left.filter(i=>on(rs[i])); if(!R.left.length){ if(R.turns){ let k=0; do R.tp=(R.tp+1)%S.N; while(!alive(R.tp)&&++k<S.N); } else { let k=0; while(!alive(R.tp)&&k++<S.N) R.tp=(R.tp+1)%S.N; } R.left=rs.map((_,i)=>i).filter(i=>rs[i].p===R.tp&&on(rs[i])); }
        const i=R.left.length>1?ask(rs[R.left[0]],'which',R.left.slice()):R.left[0]; R.left=R.left.filter(x=>x!==i); r=rs[i]; }
      /* cả bàn y nguyên mà không ai đổ xúc xắc: vòng lặp không ai về đích được, chặng dừng */
      const b=id(r)+'|'+rs.map(x=>[x.pos,x.trip,x.place,x.out].join('.')).join(); if(R.sr!==R.rolls){ R.sr=R.rolls; R.seen=[]; } if(R.seen.includes(b)||R.turns>400){ say('Không ai về đích được nữa, chặng dừng tại đây.'); throw OVER; } R.seen.push(b); return r; };
    X.turn=r=>{ R.cur=id(r); R.turns++; r.turns++; r.pick=-1; rs.forEach(q=>{ q.auto=0; }); const start=r.pos; ev({k:'turn',s:id(r)});
      const L0=lead(), skip=has(r,'har')&&L0.length===1&&L0[0]===r;
      for(const p of powers(r)){ if(!on(r)) break;
        if(p==='che'){ const L=last(); if(ask(r,'che',[1,0],{l:L.map(id)})) use(r,'che',()=>{ L.forEach(q=>move(q,2)); move(r,1); }); }
        else if(p==='hyp'){ const o=track().filter(q=>q!==r&&q.pos!==r.pos).map(id); if(o.length){ const v=ask(r,'hyp',o.concat(-1)); if(v>=0) use(r,'hyp',()=>warp(rs[v],r.pos)); } }
        else if(p==='los'){ const L=last(); if(L.length===1&&L[0]===r) use(r,'los',()=>bronze(r,1)); }
        else if(p==='mas'){ if(r.turns===1&&r.pred<0){ const v=ask(r,'mas',track().map(id)); use(r,'mas',()=>{ r.pred=v; say(N(r)+' đoán '+N(rs[v])+' sẽ về nhất.'); ev({k:'pred',s:id(r),t:v}); }); } }
        else if(p==='par') use(r,'par',()=>moveAll(prio().filter(q=>q!==r).map(q=>[q,Math.sign(r.pos-q.pos)])));
        else if(p==='thi'){ const c={}; track().forEach(q=>{ c[q.pos]=(c[q.pos]||0)+1; }); const o=Object.keys(c).map(Number).filter(k=>c[k]===2&&k!==r.pos); if(o.length){ const v=ask(r,'thi',o.concat(-1)); if(v>=0) use(r,'thi',()=>warp(r,v)); } } }
      if(!on(r)) return;
      if(r.trip){ r.trip=0; ev({k:'up',s:id(r)}); say(N(r)+' đứng dậy, mất nước đi chính.'); }
      else if(skip){ say(N(r)+' đang dẫn đầu một mình nên bỏ nước đi chính.'); use(r,'har'); }
      else { afterMain=[]; main(r,start); afterMain.forEach(f=>f()); }
      if(!on(r)) return; const moved=Math.abs(r.pos-start); for(const [o,p] of all()) if(p==='hec'&&on(o)&&moved<=1) use(o,'hec',()=>move(o,2)); };
    function main(r,start){ const mine=powers(r), used=[]; let base=null; const o=['roll']; if(mine.includes('leg')) o.push('leg'); if(mine.includes('fli')) track().forEach(q=>{ if(q!==r) o.push('f'+id(q)); });
      const v=ask(r,'go',o);
      if(v[0]==='f'){ const q=rs[+v.slice(1)]; say(N(r)+' đổi chỗ với '+N(q)+'.'); use(r,'fli',()=>{ if(r.pos===q.pos) return; const a=r.pos, b=q.pos; ev({k:'wp',s:id(r),f:a,t:b}); ev({k:'wp',s:id(q),f:b,t:a,g:1}); r.pos=b; q.pos=a; arrive(r); arrive(q); }); return; }
      if(v==='leg'){ base=5; used.push([r,'leg']); say(N(r)+' không đổ xúc xắc, chạy luôn 5 ô.'); }
      else { for(const p of mine) if(p==='gen'){ const g=ask(r,'gen',[1,2,3,4,5,6,0]); r.guess=g; if(g) use(r,'gen',()=>{ say(N(r)+' đoán sẽ ra '+g+'.'); }); }
        let x=roll(r), self=2*mine.filter(p=>p==='mag').length, dice=1;
        for(;;){ const G=dice?all().filter(([,p])=>p==='dic'):[], op=['keep']; if(self) op.push('self'); if(G.length) op.push('dice'); if(op.length===1) break; const c=ask(r,'rr',op,{v:x,l:self}); if(c==='keep') break;
          if(c==='self'){ self--; x=roll(r); use(r,'mag'); } else { dice=0; x=roll(r); use(G[0][0],'dic',()=>G.forEach(([g])=>{ if(g!==r) move(g,1); })); } if(!on(r)) return; }
        say(N(r)+' đổ ra '+x+'.'); let skipped=false;
        for(const [z,p] of all()){ if(!on(z)) continue;
          if(p==='gen'&&z===r&&x===r.guess){ R.q.unshift(id(r)); say(N(r)+' đoán đúng, được thêm một lượt!'); }
          else if(p==='inc'&&x===1&&z!==r&&!skipped){ use(z,'inc',()=>move(z,1)); skipped=true; say(N(r)+' mất nước đi vì Sâu Đo.'); }
          else if(p==='lac'&&x===6&&z!==r&&!skipped) use(z,'lac',()=>move(z,2));
          else if(p==='sis'&&z===r&&x===6){ use(r,'sis',()=>{ if(S.score[r.p]+rs.reduce((s,q)=>s+(q.p===r.p?q.br:0),0)>0) bronze(r,-1); warp(r,0); }); skipped=true; }
          else if(p==='ski'&&x===1) use(z,'ski',()=>{ R.q=[id(z)]; }); }
        if(skipped||!on(r)) return; base=x;
        for(const p of mine){ if(p==='alc'&&x<=2){ if(ask(r,'alc',[1,0],{v:x})){ base=4; used.push([r,'alc']); } } else if(p==='roc'){ if(ask(r,'roc',[1,0],{v:base})){ base*=2; used.push([r,'roc']); afterMain.push(()=>trip(r)); } } } }
      let dist=base; for(const [z,p] of all()){ if(!on(z)) continue; const d=p==='bli'&&z===r?(start<CORNER2?3:-1):p==='coa'&&z.pos===r.pos?1:p==='gun'&&z!==r?-1:p==='har'&&z===r?2:p==='par'&&z===r?others(r).length:0; if(d){ dist+=d; used.push([z,p]); } }
      if(dist!==base) ev({k:'sum',s:id(r),a:base,b:Math.max(0,dist)}); for(const [z,p] of used) use(z,p); if(!on(r)) return; move(r,Math.max(0,dist),true); }
    return X; }

  /* chạy tiếp ván tới câu hỏi kế tiếp hoặc hết chặng */
  function exec(S,t){ const e0=S.evN;
    for(let k=0;k<80;k++){ const R=clone(S.base), X=mk(S,R,S.tape); let need=false, over=false;
      try{ if(R.st==='pre'){ X.pre(); R.st='turn'; } else X.turn(X.next()); } catch(e){ if(e===NEED) need=true; else if(e===OVER) over=true; else throw e; }
      S.ev=S.ev.filter(z=>z.i<=S.evN).concat(X.ev).slice(-140); S.log=X.lines.slice().reverse().concat(S.logB).slice(0,40); S.R=R;
      if(need){ S.pend=Object.assign({q:++S.qn},X.pend); S.turnAt=t+Math.min(20000,(X.ev.length+S.evN-Math.max(e0,S.shown||0))*420); S.shown=S.evN+X.ev.length; return; }
      S.base=R; S.tape={d:[],c:[]}; S.evN+=X.ev.length; S.logB=S.log.slice(); S.pend=null; if(over) return endRace(S,t); }
    throw new Error('vdv: chạy quá dài'); }
  function endRace(S,t){ const R=S.R, no=S.race, gain=S.seats.map(()=>0), md=S.seats.map(()=>0), br=S.seats.map(()=>0);
    R.fin.forEach((i,k)=>{ md[R.rs[i].p]+=(k?SILVER:GOLD)[no]; }); R.rs.forEach(r=>{ br[r.p]+=r.br; }); gain.forEach((_,p)=>{ gain[p]=md[p]+br[p]; S.score[p]+=gain[p]; });
    S.supply=R.supply; S.deck=R.deck.slice(); const w=R.rs.find(r=>r.place===1); if(w) S.champs.push(w.c);
    S.res={no,gain,md,br,fin:R.fin.slice(),rs:R.rs.map(r=>({c:r.c,p:r.p,pos:r.pos,place:r.place,out:r.out,br:r.br}))}; S.hist.push({gain:gain.slice(),w:R.fin.map(i=>[R.rs[i].c,R.rs[i].p])});
    /* ai đi trước chặng sau */
    if(S.dbl){ const m=Math.min(...gain); S.first=rollOff(S,gain.map((g,p)=>g===m?p:-1).filter(p=>p>=0)).p; }
    else { const o=R.rs.filter(r=>r.out).sort((a,b)=>a.out-b.out)[0], L=R.rs.filter(r=>!r.place&&!r.out), m=Math.min(...L.map(r=>r.pos)), T=L.filter(r=>r.pos===m).map(r=>r.p); S.first=o?o.p:T.length?rollOff(S,T).p:R.rs[R.fin[R.fin.length-1]].p; }
    S.turnAt=t+Math.min(15000,(S.evN-(S.shown||0))*420); S.shown=S.evN;
    if(no>=3){ const top=Math.max(...S.score); S.winners=S.score.map((v,i)=>v===top?i:-1).filter(i=>i>=0); S.winner=S.winners[0]; S.phase='over'; S.step='over'; log(S,S.winners.map(i=>nm(S,i)).join(', ')+' thắng với '+top+' điểm!'); S.base=null; return; }
    S.step='raceend'; S.ready=S.seats.map(p=>!!p.bot); if(S.ready.every(Boolean)) toPick(S,t); }

  /* nước đi: {t:'draft',c} · {t:'pick',c:[..]} · {t:'ans',q,v} · {t:'next'} */
  function apply(S,seat,a,t){ if(!S||S.phase!=='play'||!a||!S.seats[seat]) return false;
    if(S.step==='draft') return a.t==='draft'&&typeof a.c==='string'?draft(S,seat,a.c,t):false;
    if(S.step==='pick'){ if(a.t!=='pick'||S.picks[seat]||!Array.isArray(a.c)||a.c.length!==S.each||new Set(a.c).size!==S.each||!a.c.every(c=>S.hands[seat].includes(c))) return false; S.picks[seat]=a.c.slice(); if(S.picks.every(Boolean)) startRace(S,t); return true; }
    if(S.step==='raceend'){ if(a.t!=='next'||S.ready[seat]!==false) return false; S.ready[seat]=true; if(S.ready.every(Boolean)) toPick(S,t); return true; }
    if(S.step==='race'){ const P=S.pend; if(a.t!=='ans'||!P||P.p!==seat||a.q!==P.q||!P.o.includes(a.v)) return false; S.tape.c.push(a.v); S.pend=null; exec(S,t); return true; }
    return false; }
  function whoActs(S){ if(!S||S.phase!=='play') return []; if(S.step==='draft') return [S.ord[S.oi]]; if(S.step==='pick') return S.picks.map((p,i)=>p?-1:i).filter(i=>i>=0); if(S.step==='raceend') return S.ready.map((r,i)=>r?-1:i).filter(i=>i>=0); return S.pend?[S.pend.p]:[]; }

  /* ---------- máy chơi ---------- */
  const land=(R,to,star)=>{ const sp=R.wild?WILD:{}; let p=Math.max(0,to), b=0; for(let i=0;i<3&&p<LEN;i++){ const s=sp[p]||{}; if(s.star) b+=star; if(s.rock) b-=3.5; if(!s.arrow) break; p=Math.max(0,p+s.arrow); } return p>=LEN?LEN+10:p+b; };
  const avg=(R,f,star)=>[1,2,3,4,5,6].reduce((s,d)=>s+land(R,f+d,star),0)/6, pow=r=>[r.c].concat(r.cp);
  function think(S,P){ const R=S.R, r=R.rs[P.s], x=P.x||{}, on=q=>!q.place&&!q.out, o=P.o, ahead=q=>q.pos>r.pos, no=R.no, rate=c=>PT[c][no];
    const mx=(L,f)=>L.reduce((a,b)=>f(b)>f(a)?b:a);
    switch(P.k){
      case 'which': return mx(o,i=>R.rs[i].trip?-5:R.rs[i].pos/10);
      case 'copy': return mx(o,i=>rate(R.rs[i].c));
      case 'egg': return mx(o,rate); case 'twi': return mx(o.filter(Boolean),rate);
      case 'mas': return mx(o,i=>FIRST[R.rs[i].c]+(R.rs[i].cp[0]?FIRST[R.rs[i].cp[0]]*.8:0)+(R.rs[i].p===P.p?.03:0)+R.rs[i].pos*.02);
      case 'che': { const L=x.l.map(i=>R.rs[i]); if(L.some(q=>q.p!==P.p&&pow(q).includes('mou'))) return 0; if(L.includes(r)) return 1; return land(R,r.pos+1,3)>=r.pos&&!L.some(q=>q.pos+2>=LEN)?1:0; }
      case 'hyp': { const L=o.filter(i=>i>=0&&R.rs[i].p!==P.p&&ahead(R.rs[i])&&!pow(R.rs[i]).some(c=>c==='cop'||c==='bab')); return L.length?mx(L,i=>R.rs[i].pos):-1; }
      case 'thi': { const L=o.filter(p=>p>r.pos); return L.length?Math.max(...L):-1; }
      case 'go': { const ro=avg(R,r.pos,15); let v='roll', b=ro; if(o.includes('leg')&&land(R,r.pos+5,3)>=avg(R,r.pos,3)){ v='leg'; b=land(R,r.pos+5,15); } o.filter(z=>z[0]==='f').forEach(z=>{ const q=R.rs[+z.slice(1)], k=q.pos===r.pos?-99:land(R,q.pos,15); if(k>b){ b=k; v=z; } }); return v; }
      case 'gen': { const L=R.rs.filter(on), m=Math.max(...L.map(q=>q.pos)); return r.pos===m&&r.pos>0?1:6; }
      case 'rr': { const v=x.v; if(pow(r).includes('alc')&&v<=2) return 'keep'; const bad=pow(r).includes('sis')&&v===6||land(R,r.pos+v,15)<avg(R,r.pos,15); return !bad?'keep':o.includes('self')?'self':'dice'; }
      case 'alc': return land(R,r.pos+4,15)>=land(R,r.pos+x.v,15)?1:0;
      case 'roc': { const e=r.pos+2*x.v, l=LEN-e; return !(l>0&&l<=6)&&land(R,e,3)-3.5>=land(R,r.pos+x.v,3)?1:0; }
      case 'due': return 1;
      case 'suc': return x.to>r.pos&&!(LEN-r.pos<=6&&x.to<LEN&&R.rs[x.m].c==='sco'&&R.rs[x.m].p!==P.p)?1:0; }
    return o[0]; }
  function lineup(S,seat,k){ const h=S.hands[seat], e=S.each, left=[]; for(let r=S.race;r<4;r++) for(let j=0;j<e;j++) left.push(r); let bv=-1e9, bo=null;
    const go=(i,l,v,o)=>{ if(i===h.length){ if(v>bv){ bv=v; bo=o; } return; } const done={}; l.forEach((r,j)=>{ if(done[r]) return; done[r]=1; go(i+1,l.slice(0,j).concat(l.slice(j+1)),v+PT[h[i]][r]+(k?Math.random()*k:0),o.concat(r)); }); };
    go(0,left,0,[]); return h.filter((_,i)=>bo[i]===S.race); }
  function botAction(S,seat){ if(!S||S.phase!=='play'||!whoActs(S).includes(seat)) return null; const lvl=S.seats[seat].lvl||'med', noise=lvl==='hard'?.15:lvl==='easy'?3:.8;
    if(S.step==='draft'){ const L=S.row.filter(x=>x.p<0); let b=L[0], v=-1e9; L.forEach(x=>{ const k=DV[x.c]+Math.random()*noise; if(k>v){ v=k; b=x; } }); return {t:'draft',c:b.c}; }
    if(S.step==='pick') return {t:'pick',c:lvl==='easy'?shuffle(S.hands[seat].slice()).slice(0,S.each):lineup(S,seat,lvl==='hard'?0:.6)};
    if(S.step==='raceend') return {t:'next'}; const P=S.pend; let v=think(S,P);
    if(lvl==='easy'&&Math.random()<.3){ const L=P.o.filter(z=>!(P.k==='go'&&z[0]==='f')); v=L[rnd(L.length)]; }
    return {t:'ans',q:P.q,v}; }
  /* hết giờ: đi hộ bước an toàn; chọn đội thì chọn như máy */
  const timeoutAction=(S,seat)=>botAction(S,seat);
  return {C,KEYS,WILD,LEN,CORNER2,GOLD,SILVER,BRONZE,TRACK,newGame,apply,whoActs,tick:()=>false,botAction,timeoutAction,think,_mk:mk,_exec:exec,_start:startRace};
})();
if(typeof module!=='undefined') module.exports=VDV;
