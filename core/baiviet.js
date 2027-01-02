/* BỘ KHUNG DÙNG CHUNG CHO CÁC GAME BÀI VIỆT — core/baiviet.js
   Dùng cho: Tiến Lên Miền Bắc, Sâm Lốc, Bài Tấn, Mậu Binh, Liêng, Xì Tố, Cát Tê.
   - BV.seats(seats): chuẩn hoá ghế
   - BV.f3(c,cls,i): vẽ lá bài kiểu Tiến Lên (hạng 0='3' … 12='2')
   - BV.Bet: máy cược một vòng (bỏ / xem / theo / tố) dùng cho Liêng và Xì Tố
   - BV.css(): CSS chung (tay bài, bài đã đánh, bảng kết quả) */
const BV = (()=>{
  const R3=['3','4','5','6','7','8','9','10','J','Q','K','A','2'], SU=['♠','♣','♦','♥'];
  const seats=ss=>ss.map(s=>({name:s.name,bot:!!s.bot,lvl:s.bot?(s.lvl||'med'):null,peer:s.peer||null,pid:s.pid||null,color:s.color}));
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function f3(c, cls, i){ const L=R3[c>>2], S=SU[c&3], court=(c>>2)>=8&&(c>>2)<=10;
    return `<div class="pc ${(c&3)>=2?'red':''} ${court?'court':''} ${cls||''}" data-c="${c}" ${i!=null?`style="--i:${i}"`:''}><span class="tl">${L}<br>${S}</span><span class="mid">${court?`<b>${L}</b>`:''}${S}</span><span class="br">${L}<br>${S}</span></div>`; }
  const backs=(n,max)=>{ let s=''; for(let i=0;i<Math.min(n,max||13);i++) s+=`<div class="pc back" style="--i:${i}"></div>`; return s; };
  const log=(S,m,max)=>{ S.log.unshift(m); if(S.log.length>(max||30)) S.log.length=max||30; };

  /* ---------- máy cược ---------- */
  const Bet={
    START:1000,
    init(seats,prev){ return { tid:(prev&&prev.tid)||Math.random().toString(36).slice(2,10), seats:BV.seats(seats), chips:prev?prev.chips.slice():seats.map(()=>Bet.START), btn:prev?prev.btn:-1, handNo:prev?prev.handNo:0, log:[] }; },
    nextFrom(S,i,pred){ const n=S.seats.length; for(let k=1;k<=n;k++){ const j=(i+k)%n; if(pred(j)) return j; } return -1; },
    put(S,i,amt){ const a=Math.max(0,Math.min(amt,S.chips[i])); S.chips[i]-=a; S.bet[i]+=a; S.contrib[i]+=a; if(S.chips[i]===0) S.allin[i]=true; return a; },
    canAct(S,j){ return !S.folded[j] && !S.allin[j]; },
    live(S){ return S.seats.map((_,i)=>i).filter(i=>!S.folded[i]); },
    pot(S){ return S.contrib.reduce((a,b)=>a+b,0); },
    /* bắt đầu ván: thu tiền tẩy (ante). Trả false nếu chưa đủ 2 người có phỉnh */
    startHand(S,t,o){
      S.handNo++;
      S.seats.forEach((p,i)=>{ if(p.bot&&S.chips[i]<(o.need||o.min)){ S.chips[i]=Bet.START; log(S,p.name+' mua thêm '+Bet.START+' phỉnh.'); } });
      const has=i=>S.chips[i]>=(o.need||o.min);
      S.result=null; S.lastAct=null; S.bet=S.seats.map(()=>0); S.contrib=S.seats.map(()=>0); S.allin=S.seats.map(()=>false); S.acted=S.seats.map(()=>false);
      S.folded=S.seats.map((_,i)=>!has(i)); S.sit=S.folded.slice();
      if (S.seats.filter((_,i)=>has(i)).length<2){ S.phase='wait'; S.phaseAt=t; S.toAct=-1; S.hands=S.seats.map(()=>[]); S.handNo--; return false; }
      S.btn=Bet.nextFrom(S,S.btn,has); S.phase='hand'; S.phaseAt=t; S.turnAt=t;
      S.seats.forEach((_,i)=>{ if(has(i)) Bet.put(S,i,o.ante); });
      S.bet=S.seats.map(()=>0); S.cur=0; S.minRaise=o.min; return true;
    },
    newStreet(S,o){ S.bet=S.seats.map(()=>0); S.cur=0; S.minRaise=o.min; S.acted=S.seats.map(()=>false); },
    rebuy(S,seat,min){ if(seat<0||S.seats[seat].bot||S.chips[seat]>=min||(S.phase==='hand'&&!S.folded[seat])) return false; S.chips[seat]+=Bet.START; log(S,S.seats[seat].name+' mua thêm '+Bet.START+' phỉnh.'); return true; },
    /* một nước cược. Trả: false (không hợp lệ) | 'one' (chỉ còn 1 người) | 'end' (hết vòng cược) | 'next' */
    act(S,seat,a,t){
      if (S.phase!=='hand' || seat!==S.toAct) return false;
      const need=S.cur-S.bet[seat], name=S.seats[seat].name; let txt;
      if (a.t==='fold'){ S.folded[seat]=true; txt='úp bài'; }
      else if (a.t==='check'){ if(need>0) return false; txt='xem'; }
      else if (a.t==='call'){ if(need<=0) return false; const p=Bet.put(S,seat,need); txt='theo '+p+(S.allin[seat]?' (tất tay)':''); }
      else if (a.t==='raise'){ let to=Math.floor(+a.to); const max=S.bet[seat]+S.chips[seat]; if(!(to>S.cur)) return false; if(to>max) to=max;
        if (to<S.cur+S.minRaise && to<max) return false;
        const inc=to-S.cur; if(inc>=S.minRaise){ S.minRaise=inc; S.acted=S.acted.map(()=>false); }
        S.cur=Math.max(S.cur,to); Bet.put(S,seat,to-S.bet[seat]); txt=(S.allin[seat]?'tất tay ':'tố lên ')+to; }
      else return false;
      S.acted[seat]=true; S.lastAct={seat,txt,k:a.t,n:(S.lastAct?S.lastAct.n:0)+1}; log(S,name+' '+txt+'.',25);
      if (Bet.live(S).length===1) return 'one';
      const nx=Bet.nextFrom(S,seat,j=>Bet.canAct(S,j) && (!S.acted[j] || S.bet[j]<S.cur));
      if (nx<0) return 'end'; S.toAct=nx; S.turnAt=t; return 'next';
    },
    /* chia tiền. vals: {ghế: giá trị bài} (so bài) hoặc null (mọi người úp, live còn 1) */
    award(S,t,vals,desc){
      const won=S.seats.map(()=>0);
      if (!vals){ const w=Bet.live(S)[0]; won[w]=Bet.pot(S); S.chips[w]+=won[w]; S.result={won, byFold:true, desc:{}}; log(S,S.seats[w].name+' ăn '+won[w]+' (mọi người úp bài).'); }
      else {
        const levels=[...new Set(S.contrib.filter(c=>c>0))].sort((a,b)=>a-b); let prev=0;
        levels.forEach(L=>{ const part=S.contrib.reduce((s,c)=>s+Math.max(0,Math.min(c,L)-prev),0); const elig=S.seats.map((_,i)=>i).filter(i=>!S.folded[i]&&S.contrib[i]>=L);
          if (elig.length){ const best=Math.max(...elig.map(i=>vals[i])); const ws=elig.filter(i=>vals[i]===best); const sh=Math.floor(part/ws.length); ws.forEach((w,k)=>{ won[w]+=sh+(k===0?part-sh*ws.length:0); }); }
          else { const back=S.seats.map((_,i)=>i).filter(i=>S.contrib[i]>=L); back.forEach(i=>won[i]+=Math.floor(part/back.length)); }
          prev=L; });
        won.forEach((w,i)=>S.chips[i]+=w);
        S.result={won, byFold:false, desc:desc||{}};
        log(S,S.seats.map((p,i)=>won[i]?p.name+' ăn '+won[i]+(desc&&desc[i]?' ('+desc[i]+')':''):null).filter(Boolean).join(', ')+'.');
      }
      S.phase='result'; S.phaseAt=t; S.toAct=-1;
    }
  };

  /* ---------- phỉnh cho game tính điểm: mỗi điểm = S.stake phỉnh ---------- */
  const Stake={
    START:1000,
    init(S,prev,stake){ const n=S.seats.length; S.tid=(prev&&prev.tid)||Math.random().toString(36).slice(2,10); S.stake=stake; S.pay=null;
      S.chips=prev&&prev.chips&&prev.chips.length===n?prev.chips.slice():S.seats.map(()=>Stake.START);
      S.seats.forEach((p,i)=>{ if(p.bot&&S.chips[i]<stake*10){ S.chips[i]+=Stake.START; if(S.log) S.log.unshift(p.name+' mua thêm '+Stake.START+' phỉnh.'); } }); },
    /* pts: điểm ván này của từng ghế (tổng bằng 0). Người thua trả tối đa số phỉnh đang có, người thắng chia theo tỉ lệ điểm */
    settle(S,pts){ const owe=pts.map((p,i)=>p<0?Math.min(Math.max(0,S.chips[i]),Math.round(-p*S.stake)):0), pool=owe.reduce((a,b)=>a+b,0), gain=pts.reduce((a,p)=>a+(p>0?p:0),0);
      const pay=pts.map((p,i)=>p<0?-owe[i]:(gain&&p>0?Math.floor(pool*p/gain):0)); let rest=pool-pay.reduce((a,p)=>a+(p>0?p:0),0);
      if (rest>0){ const w=pts.indexOf(Math.max(...pts)); if(pts[w]>0) pay[w]+=rest; else { const l=owe.indexOf(Math.max(...owe)); pay[l]+=rest; } }
      pay.forEach((p,i)=>S.chips[i]+=p); S.pay=pay; return pay; },
    rebuy(S,seat){ if(seat<0||!S.seats[seat]||S.seats[seat].bot||S.chips[seat]>=S.stake*5) return false; S.chips[seat]+=Stake.START; if(S.log) S.log.unshift(S.seats[seat].name+' mua thêm '+Stake.START+' phỉnh.'); return true; },
    l2(S,i){ return S.chips[i]+' phỉnh'; },
    sgn(x){ return (x>0?'+':x<0?'−':'')+Math.abs(x); },
    rows(S,ME,api){ return S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.chips[i], i===ME]).sort((x,y)=>y[1]-x[1]); },
    bar(S,ME,api,game,name){ return (typeof window!=='undefined'&&window.PBGbet)?PBGbet({game,name,S,ME,api,chips:S.chips,min:S.stake*5}):''; },
    NOTE:'<p class="ov-note">Phỉnh đổi từ xu trong ví: 1 xu = 100 phỉnh. Rời bàn, phỉnh còn lại được đổi ngược ra xu. Chơi để giải trí, không quy đổi thành tiền thật.</p>'
  };

  const CSS=`
  .bv-seat .fan{display:flex;--cw:28px}.bv-seat .fan .pc{--cw:28px;margin-left:-19px;transform:rotate(calc((var(--i) - 5) * 3deg))}.bv-seat .fan .pc:first-child{margin-left:0}
  .bv-seat .cards{display:flex;gap:3px;justify-content:center}.bv-seat .cards .pc{--cw:clamp(28px,3vw,42px)}
  .bv-seat.me .cards .pc{--cw:clamp(44px,4.6vw,66px)}
  .bv-seat:not(.me) .cards .pc .br,.mb-rows.sm .pc .br{display:none}
  .bv-seat:not(.me) .cards .pc .tl,.mb-rows.sm .pc .tl{font-size:calc(var(--cw)*.4);left:2px;top:2px;line-height:.95}
  .bv-seat:not(.me) .cards .pc .mid,.mb-rows.sm .pc .mid{display:none}
  .bv-seat:not(.me) .cards .pc,.mb-rows.sm .pc{border-radius:5px}
  @media (max-height:780px){ .ov-tbl:has(:is(.bv-seat,.tl-seat).me .ov-tag) .ov-pot{visibility:hidden} } /* cửa sổ thấp: nhãn Bỏ lượt, Còn 1 lá của mình nằm đúng chỗ dòng VÁN; số ván vẫn có ở bảng bên phải */
  .bv-pile{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}.bv-pile .pc{--cw:clamp(40px,4.6vw,64px)}
  .bv-pile.in .pc{animation:bvin .4s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(var(--i)*40ms)}
  @keyframes bvin{from{transform:translateY(60px) rotate(18deg) scale(.7);opacity:.2}}
  .bv-mine{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:1100px!important}
  .bv-mine.turn{border-color:var(--ov-hi)!important;box-shadow:0 0 0 1px var(--ov-hi),0 0 24px color-mix(in srgb,var(--ov-hi) 35%,transparent)}
  .bv-hint{background:rgba(0,0,0,.25);padding:5px 14px;border-radius:14px;font-size:15px;color:#e8ecf3;text-align:center}.bv-hint .ok{color:#bbf7d0;font-weight:bold}.bv-hint .no{color:#fecaca}
  .bv-hand{display:flex;justify-content:center;max-width:100%;padding-top:14px}
  .bv-hand .pc{--cw:clamp(46px,5.6vw,76px);margin-left:min(calc(var(--cw)*-.38),calc((min(100vw,1060px) - 60px - var(--cw)) / (var(--n) - 1) - var(--cw)));cursor:pointer}.bv-hand .pc:first-child{margin-left:0}
  .bv-hand .pc.sel{transform:translateY(-16px);box-shadow:0 0 0 3px #ffd36b,0 10px 18px rgba(0,0,0,.35)}
  .bv-hand .pc.off{filter:brightness(.62)}
  .bv-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}.bv-acts .tbtn{min-width:92px}
  .bv-acts span{color:#c9d1de}.bv-acts span b{color:var(--ov-acc)}
  .bv-acts input[type=range]{width:min(320px,56vw)}
  .tbtn.sm{padding:4px 10px;font-size:13px;min-width:0!important}
  .bv-betc{display:flex;align-items:center;gap:4px;font-size:13px;font-weight:bold;color:#fde047}.bv-betc .chip{width:24px;height:24px;min-width:24px;font-size:8.5px;border-width:2px}
  .ov-tbl.shake{animation:bvsh .6s}@keyframes bvsh{20%,60%{transform:translate(-8px,3px)}40%,80%{transform:translate(8px,-3px)}}
  .rt{width:100%;border-collapse:collapse}.rt td,.rt th{padding:6px;border-bottom:1px solid #eee;text-align:left}.rt tr.w td{background:#fff6d6}
  .rt .pc{--cw:30px;display:inline-block;vertical-align:middle;margin-right:2px}
  @media (min-width:761px) and (min-height:521px){ .ov-stage.bv .ov-tbl{max-height:calc(100vh - 392px);min-height:240px} .ov-stage.bv.tob .ov-tbl{max-height:calc(100vh - 270px)} .ov-stage.bv.mbh .ov-tbl{max-height:calc(100vh - 470px);min-height:200px} }
  .ov-stage.oq,.ov-stage.cn,.ov-stage.cg,.ov-stage.lt,.ov-stage.xd{padding-top:40px}
  @media (max-height:520px) and (orientation:landscape){ .ov-stage.oq,.ov-stage.cn,.ov-stage.cg,.ov-stage.lt,.ov-stage.xd{padding-top:4px} }
  @media (max-width:760px) and (orientation:portrait){
    .ov-stage.bv .ov-tbl{aspect-ratio:.95/1;margin-top:42px} .ov-stage.bv .ov-mid{top:35%}
    .ov-stage.mbh .ov-tbl{aspect-ratio:1.35/1} .ov-stage.mbh .ov-mid{top:50%}
    .ov-stage.tob .ov-mid{top:41%;width:34%;gap:4px} .ov-stage.tob .ov-pot{font-size:12px} .ov-stage.tob .ov-pot .x{display:none} .ov-stage.tob .ov-st{font-size:12px;padding:3px 8px;border-radius:10px}
  }
  @media (min-height:521px) and (max-height:700px) and (min-width:761px){ .bv-seat:not(.me) .cards .pc{--cw:32px} :is(.bv-seat,.tl-seat) .fan .pc{--cw:24px;margin-left:-17px} }
  @media (max-width:760px){ .bv-seat .fan{display:none} .bv-pile .pc{--cw:36px} .bv-hand .pc{--cw:46px} .bv-seat .cards .pc{--cw:25px} .bv-seat.me .cards .pc{--cw:42px} .bv-acts .tbtn{min-width:0;padding-left:9px;padding-right:9px;font-size:13.5px} .bv-acts{gap:5px} }
  @media (max-height:520px){ .bv-seat .fan{display:none} .bv-pile .pc{--cw:34px} .bv-hand .pc{--cw:42px} .bv-hand{padding-top:10px} .bv-mine{gap:4px!important;padding:6px 10px!important} .ov-pot{display:none} .bv-seat .cards .pc{--cw:23px} .bv-seat.me .cards .pc{--cw:36px} }
  `;
  let injected=false; function css(){ if(injected||typeof document==='undefined') return; injected=true; if(typeof Cards!=='undefined') Cards.css(); const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st); }
  return { R3, SU, seats, shuffle, f3, backs, log, Bet, Stake, css };
})();
if (typeof module!=='undefined') module.exports=BV;
