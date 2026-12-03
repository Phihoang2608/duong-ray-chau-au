/* ===================== BĂNG CƯỚP (THE GANG) — LUẬT CHƠI HỢP TÁC ===================== */
/* Mỗi người có 2 lá tẩy (chỉ mình mình thấy). 4 vòng: Trước Flop, Flop, Turn, River.
   Mỗi vòng có N chip (1…N) cùng màu. Mỗi người giữ đúng 1 chip: chip càng cao = bạn nghĩ bài mình càng mạnh.
   Cả băng thống nhất xong thì bấm "Chốt". Hết River: lật bài, vòng nào xếp đúng thứ tự thì mở được két.
   Chế độ: Cơ bản, Nâng cao (thắng → thêm lá Thử thách, thua → thêm lá Chuyên gia), Chuyên nghiệp, Siêu trộm. */
const TG = {
  NAMES:['Trước Flop','Flop','Turn','River'], BN:[0,3,4,5], NEED:3, JACK:52,
  CAT:['Mậu thầu','Một đôi','Thú (hai đôi)','Sám cô','Sảnh','Thùng','Cù lũ','Tứ quý','Thùng phá sảnh','Thùng phá sảnh lớn'],
  RL:['2','3','4','5','6','7','8','9','10','J','Q','K','A'],
  MODES:{ basic:'Cơ bản', adv:'Nâng cao', pro:'Chuyên nghiệp', master:'Siêu trộm' },
  /* 10 lá Thử thách */
  CH:{
    1:{n:'Đột nhập nhanh', d:'Bỏ chip trắng của phi vụ này. Chia lá tẩy xong đi thẳng vào vòng Flop.'},
    2:{n:'Cảm biến tiếng ồn', d:'Chip 1 sao của vòng Trước Flop, Flop và Turn bị lật mặt tối: ai đã lấy từ giữa bàn thì giữ luôn, không ai giật được, không trả lại được.'},
    3:{n:'Cảm biến chuyển động', d:'Lật Flop xong, nếu có ít nhất 1 lá J, Q hoặc K: người cầm chip trắng 1 sao bỏ lá tẩy và rút lá tẩy mới.'},
    4:{n:'Quét võng mạc', d:'Trước khi người cầm chip đỏ cao nhất lật bài, những người còn lại cùng đoán 1 hạng lá (2 đến A) mà người đó có trong lá tẩy. Đoán sai là phi vụ thất bại.'},
    5:{n:'Tháo chạy vội', d:'Không có chip cam ở vòng Turn. Xong vòng Flop thì lật lá Turn rồi đi thẳng vào vòng River.'},
    6:{n:'Ống thông gió', d:'Chip cao nhất của vòng Trước Flop, Flop và Turn bị lật mặt tối: ai đã lấy từ giữa bàn thì giữ luôn, không ai giật được, không trả lại được.'},
    7:{n:'Tia laser', d:'Lật Flop xong, nếu không có lá J, Q hay K nào: người cầm chip trắng cao nhất bỏ lá tẩy và rút lá tẩy mới.'},
    8:{n:'Mất điện', d:'Đầu mỗi vòng, cả băng bỏ chip của vòng trước. Phải tự nhớ ai đã cầm chip nào.'},
    9:{n:'Quét vân tay', d:'Trước khi người cầm chip đỏ cao nhất lật bài, những người còn lại cùng đoán bộ bài của người đó (từ Mậu thầu đến Thùng phá sảnh lớn). Đoán sai là phi vụ thất bại.'},
    10:{n:'Camera an ninh', d:'Mỗi người có 3 lá tẩy thay vì 2. Khi lật bài, chọn 5 lá tốt nhất trong 3 lá tẩy và 5 lá chung.'} },
  /* 10 lá Chuyên gia */
  SP:{
    1:{n:'Chỉ điểm', d:'Cả băng chọn 1 người bí mật cho đúng 1 người khác xem 1 lá tẩy của mình. Người xem không được nói đã thấy lá gì.', g:1},
    2:{n:'Tài xế tẩu thoát', d:'Cả băng chọn 1 người nói cho cả băng biết bài hiện tại của mình thuộc bộ gì (ví dụ "Một đôi"), không nói thêm chi tiết.', g:1},
    3:{n:'Nhà đầu tư', d:'Chia lá tẩy xong, mỗi người cho biết mình có bao nhiêu lá hình (J, Q, K).'},
    4:{n:'Kẻ chủ mưu', d:'Cả băng chọn 1 người và 1 hạng lá. Người đó cho biết mình có bao nhiêu lá hạng ấy trong lá tẩy.', g:1},
    5:{n:'Hacker', d:'Cả băng chọn 1 người rút thêm 1 lá từ chồng bài, rồi người đó úp bỏ 1 lá tẩy (có thể bỏ chính lá vừa rút).', g:1},
    6:{n:'Điều phối viên', d:'Chia lá tẩy xong, mỗi người chọn 1 lá tẩy rồi cả băng cùng lúc chuyển lá đó cho người bên trái.'},
    7:{n:'Lá Jack', d:'Cả băng chọn 1 người lấy lá Jack đặc biệt vào lá tẩy rồi úp bỏ 1 lá tẩy. Lá Jack tính là J nhưng không có chất, không dùng để làm Thùng.', g:1},
    8:{n:'Thần đồng toán', d:'Chia lá tẩy xong, mỗi người cho biết tổng điểm lá tẩy: 2 đến 10 tính đúng số, J Q K tính 10, A tính 11.'},
    9:{n:'Kẻ lừa đảo', d:'Chia lá tẩy xong và mọi người đã xem bài, gom hết lá tẩy lại, xáo rồi chia lại.'},
    10:{n:'Cơ bắp', d:'Cả băng chọn 1 người giữ lá Cơ bắp. Khi lật bài, người này thắng mọi người khác có cùng bộ bài.', g:1} },

  rk(c){ return c===52?9:c>>2; },
  su(c){ return c===52?4:c&3; },
  eval5(cs){
    const rs=cs.map(TG.rk).sort((a,b)=>b-a), ss=cs.map(TG.su);
    const flush=ss[0]<4&&ss.every(s=>s===ss[0]); const uniq=[...new Set(rs)];
    let straight=-1; if(uniq.length===5){ if(uniq[0]-uniq[4]===4) straight=uniq[0]; else if(uniq.join()==='12,3,2,1,0') straight=3; }
    const cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    const groups=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    let cat, tb;
    if (straight>=0 && flush){ cat=8; tb=[straight]; }
    else if (groups[0][0]>=4){ cat=7; tb=[groups[0][1], groups[0][0]===5?groups[0][1]:groups[1][1]]; }   /* 5 lá J (có lá Jack): tứ quý J, kicker J */
    else if (groups[0][0]===3 && groups[1][0]===2){ cat=6; tb=[groups[0][1],groups[1][1]]; }
    else if (flush){ cat=5; tb=rs; }
    else if (straight>=0){ cat=4; tb=[straight]; }
    else if (groups[0][0]===3){ cat=3; tb=groups.map(g=>g[1]); }
    else if (groups[0][0]===2 && groups[1][0]===2){ cat=2; tb=groups.map(g=>g[1]); }
    else if (groups[0][0]===2){ cat=1; tb=groups.map(g=>g[1]); }
    else { cat=0; tb=rs; }
    let v=cat; for(let i=0;i<5;i++) v=v*13+(tb[i]||0); return v;
  },
  best(cards){ let best=-1, bc=null; const n=cards.length;
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++)for(let e=d+1;e<n;e++){ const h=[cards[a],cards[b],cards[c],cards[d],cards[e]]; const v=TG.eval5(h); if(v>best){ best=v; bc=h; } }
    return {v:best, cards:bc, cat:Math.floor(best/Math.pow(13,5))}; },
  /* bộ bài 10 loại (tách Thùng phá sảnh lớn) */
  cat10(v){ const c=Math.floor(v/Math.pow(13,5)); return c===8&&Math.floor(v/Math.pow(13,4))%13===12?9:c; },
  catOf(S,i){ return TG.cat10(TG.best(S.hands[i].concat(S.board)).v); },
  /* giá trị khi chưa có lá chung: sám > đôi > lá cao */
  pre(hand){ const rs=hand.map(TG.rk).sort((a,b)=>b-a), cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    const g=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    let v=0; g.forEach(x=>{ for(let k=0;k<x[0];k++) v=v*13+x[1]; }); for(let k=rs.length;k<4;k++) v=v*13;
    return g[0][0]*1e6+v; },
  val(hand,board){ return board.length ? TG.best(hand.concat(board)).v : TG.pre(hand); },
  catName(hand,board){
    if(!board.length){ const m=Math.max(...Object.values(hand.map(TG.rk).reduce((o,r)=>(o[r]=(o[r]||0)+1,o),{}))); return m>=3?'Sám cô':m===2?'Một đôi':'Mậu thầu'; }
    return TG.CAT[TG.cat10(TG.best(hand.concat(board)).v)]; },
  name(hand,board){
    if(!board.length){ const rs=hand.map(TG.rk).sort((a,b)=>b-a), cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
      const g=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
      return g[0][0]>=3?'Sám cô '+TG.RL[g[0][1]]:g[0][0]===2?'Đôi '+TG.RL[g[0][1]]:'Cao '+rs.slice(0,2).map(r=>TG.RL[r]).join('-'); }
    return TG.catName(hand,board); },
  boardAt(S,r){ return S.board.slice(0,TG.BN[r]); },
  has(S,k,id){ return k==='ch' ? S.act.ch.includes(id) : S.act.sp===id; },
  cardTxt(c){ return c===52?'Jack đặc biệt':TG.RL[c>>2]+['♠','♣','♦','♥'][c&3]; },

  /* ---------- chồng lá Thử thách / Chuyên gia ---------- */
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
  loadStk(){ try{ const o=JSON.parse(localStorage.getItem('tg-stk')||'null'); if(o&&Array.isArray(o.ch)&&Array.isArray(o.sp)){ /* lá đang dùng dở thì đưa xuống đáy */
      ['ch','sp'].forEach(k=>{ o[k]=o[k].filter((x,i,a)=>x>=1&&x<=10&&a.indexOf(x)===i); for(let x=1;x<=10;x++) if(!o[k].includes(x)) o[k].push(x); o['n'+k]=+o['n'+k]||0; o['m'+k]=!!o['m'+k]; }); return o; } }catch(e){}
    return {ch:[1,2,3,4,5,6,7,8,9,10], sp:[1,2,3,4,5,6,7,8,9,10], nch:0, nsp:0, mch:false, msp:false}; },
  saveStk(S){ if(S.mode!=='adv') return; try{ localStorage.setItem('tg-stk',JSON.stringify(S.stk)); }catch(e){} },
  /* rút lá trên cùng; lần đầu theo thứ tự 1→10, hết một vòng thì xáo */
  draw(S,k){ const st=S.stk; const a=st[k]; const id=a.shift(); if(S.mode==='adv'){ const nk='n'+k, mk='m'+k; st[nk]++; if(st[nk]>=10&&!st[mk]){ st[mk]=true; TG.shuffle(a); a.unshift(id); return TG.draw(S,k); } } return id; },
  back(S,k,id){ if(id) S.stk[k].push(id); },

  newGame(seats,t){
    let mode=(typeof Table!=='undefined'&&Table.opt&&Table.opt('mode'))||'basic'; if(!TG.MODES[mode]) mode='basic';
    const S={ gid:'', seats:seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl})),
      n:seats.length, mode, vault:0, alarm:0, alarmMax:mode==='master'?2:3, heist:0, hist:[], feed:[], log:[], act:{ch:[],sp:null}, perm:null };
    if(mode==='adv') S.stk=TG.loadStk();
    else { S.stk={ch:TG.shuffle([2,3,4,5,6,7,8,9,10]), sp:TG.shuffle([1,2,3,4,5,6,7,8,9,10])}; }
    if(mode==='pro'){ S.perm=S.stk.ch.shift(); }
    TG.deal(S,t,null); return S;
  },
  /* chọn lá hiệu lực cho phi vụ mới theo chế độ */
  setup(S,prevPass){
    const A=S.act, m=S.mode;
    if(m==='basic') return;
    if(m==='master'){
      if(S.heist===1){ A.ch=[TG.draw(S,'ch'),TG.draw(S,'ch')]; }
      else { const lo=Math.min(...A.ch); A.ch=A.ch.filter(x=>x!==lo); TG.back(S,'ch',lo); A.ch.push(TG.draw(S,'ch')); }
      A.ch.sort((a,b)=>a-b); return;
    }
    /* Nâng cao / Chuyên nghiệp: trả lá phi vụ trước xuống đáy chồng */
    A.ch.filter(x=>x!==S.perm).forEach(x=>TG.back(S,'ch',x)); TG.back(S,'sp',A.sp);
    A.ch=S.perm?[S.perm]:[]; A.sp=null;
    if(S.heist>1 && prevPass!=null){ if(prevPass) A.ch.push(TG.draw(S,'ch')); else A.sp=TG.draw(S,'sp'); }
    A.ch.sort((a,b)=>a-b); TG.saveStk(S);
  },
  /* chia bài cho một phi vụ mới (giữ nguyên tỉ số két/báo động) */
  deal(S,t,prevPass){
    const n=S.n; S.heist++; TG.setup(S,prevPass);
    const deck=Cards.deck(), hs=TG.has(S,'ch',10)?3:2;
    S.gid=Math.random().toString(36).slice(2); S.hands=S.seats.map(()=>deck.splice(-hs));
    S.board=deck.splice(-5); S.deck=deck;
    S.seq=[0,1,2,3].filter(r=>!(r===0&&TG.has(S,'ch',1))&&!(r===2&&TG.has(S,'ch',5))); S.si=0; S.round=S.seq[0];
    S.phase='play'; S.res=null; S.pick=[0,1,2,3].map(()=>S.seats.map(()=>0)); S.ready=S.seats.map(()=>false); S.bm=S.seats.map(()=>0);
    S.dark=[0,1,2,3].map(r=>{ const d=[]; if(r<3){ if(TG.has(S,'ch',2)) d.push(1); if(TG.has(S,'ch',6)&&!d.includes(n)) d.push(n); } return d; });
    S.prop=null; S.pend=null; S.peek=null; S.muscle=-1; S.spUsed=false; S.ann=[]; S.pre=null; S.prevHands=null; S.gq=null;
    S.chipAt=t; S.lastAct=null; S.feed=[];
    TG.say(S,-1,'Phi vụ số '+S.heist+' bắt đầu — mỗi người nhận '+hs+' lá tẩy.');
    S.act.ch.forEach(id=>TG.say(S,-1,'Thử thách: '+TG.CH[id].n));
    if(S.act.sp) TG.say(S,-1,'Chuyên gia hỗ trợ: '+TG.SP[S.act.sp].n);
    const sp=S.act.sp;
    if(sp===3) S.seats.forEach((p,i)=>{ const k=S.hands[i].filter(c=>{const r=TG.rk(c); return r>=9&&r<=11;}).length; TG.ann(S,p.name+' có '+k+' lá hình'); });
    if(sp===8) S.seats.forEach((p,i)=>{ const s=S.hands[i].reduce((a,c)=>{ const r=TG.rk(c); return a+(r===12?11:r>=8?10:r+2); },0); TG.ann(S,p.name+' có tổng '+s+' điểm'); });
    if(sp===9) S.pre={k:'con', done:S.seats.map(()=>false)};
    if(sp===6) S.pre={k:'coord', sel:S.seats.map(()=>-1)};
    S.log.unshift('Phi vụ số '+S.heist+' bắt đầu! Xếp chip 1…'+n+' theo sức mạnh bài.');
  },
  say(S,seat,txt){ S.feed.unshift({seat,txt,n:(S.feed.length?S.feed[0].n:0)+1}); if(S.feed.length>8) S.feed.length=8; },
  ann(S,txt){ S.ann.push(txt); TG.say(S,-1,txt); },
  owner(S,r,c){ return S.pick[r].indexOf(c); },
  isDark(S,r,c){ return S.dark[r].includes(c); },
  resetReady(S){ S.ready=S.ready.map(()=>false); },
  redraw(S,i){ const k=S.hands[i].length; S.hands[i]=S.deck.splice(-k); },

  apply(S,seat,a,t){
    if (a.t==='next'){ if(S.phase!=='result') return false; TG.deal(S,t,S.res.pass); return true; }
    if (seat<0 || seat>=S.n) return false;
    if (S.phase==='guess') return TG.applyGuess(S,seat,a,t);
    if (S.phase!=='play') return false;
    const r=S.round, name=S.seats[seat].name, cur=S.pick[r][seat];
    const say=(k,extra)=>{ S.lastAct=Object.assign({seat,k,n:(S.lastAct?S.lastAct.n:0)+1},extra||{}); };
    if (a.t==='look'){ /* Kẻ lừa đảo: đã nhớ bài */
      if(!S.pre||S.pre.k!=='con'||S.pre.done[seat]) return false; S.pre.done[seat]=true; TG.say(S,seat,'đã nhớ bài');
      if(S.pre.done.every(Boolean)){ const all=TG.shuffle(S.hands.flat()); S.prevHands=S.hands.map(h=>h.slice()); S.hands=S.hands.map(h=>all.splice(0,h.length)); S.pre=null; TG.say(S,-1,'Kẻ lừa đảo: đã gom, xáo và chia lại lá tẩy!'); say('round'); }
    }
    else if (a.t==='pass'){ /* Điều phối viên: chọn lá chuyển sang trái */
      if(!S.pre||S.pre.k!=='coord'||S.pre.sel[seat]>=0) return false; const i=Math.floor(+a.i); if(!(i>=0&&i<S.hands[seat].length)) return false;
      S.pre.sel[seat]=i; TG.say(S,seat,'đã chọn lá để chuyển');
      if(S.pre.sel.every(x=>x>=0)){ const out=S.pre.sel.map((k,p)=>S.hands[p][k]); S.hands=S.hands.map((h,p)=>h.filter((_,k)=>k!==S.pre.sel[p])); out.forEach((c,p)=>S.hands[(p+1)%S.n].push(c)); S.pre=null; TG.say(S,-1,'Điều phối viên: cả băng đã chuyển 1 lá tẩy cho người bên trái.'); say('round'); }
    }
    else if (a.t==='prop'){ /* đề xuất dùng lá Chuyên gia */
      const id=S.act.sp; if(!id||!TG.SP[id].g||S.spUsed||S.prop||S.pend||S.pre) return false;
      const p=Math.floor(+a.seat); if(!(p>=0&&p<S.n)) return false;
      const pr={by:seat,seat:p,ok:S.seats.map((_,i)=>i===seat)};
      if(id===1){ const g=Math.floor(+a.tgt); if(!(g>=0&&g<S.n)||g===p) return false; pr.tgt=g; }
      if(id===4){ const k=Math.floor(+a.rank); if(!(k>=0&&k<=12)) return false; pr.rank=k; }
      S.prop=pr; TG.say(S,seat,'đề xuất '+TG.propTxt(S,pr)); say('prop'); TG.tryProp(S,t);
    }
    else if (a.t==='agree'){ if(!S.prop||S.prop.ok[seat]) return false; S.prop.ok[seat]=true; TG.say(S,seat,'đồng ý'); say('ready'); TG.tryProp(S,t); }
    else if (a.t==='veto'){ if(!S.prop) return false; S.prop=null; TG.say(S,seat,'không đồng ý, bỏ đề xuất'); say('drop'); }
    else if (a.t==='show'){ /* Chỉ điểm: chọn lá cho xem */
      if(!S.pend||S.pend.k!=='inf'||S.pend.seat!==seat) return false; const i=Math.floor(+a.i); if(!(i>=0&&i<S.hands[seat].length)) return false;
      S.peek={from:seat,to:S.pend.tgt,card:S.hands[seat][i]}; S.pend=null; TG.say(S,seat,'đã bí mật cho '+S.seats[S.peek.to].name+' xem 1 lá tẩy'); say('ready');
    }
    else if (a.t==='discard'){ /* Hacker / Jack: úp bỏ 1 lá */
      if(!S.pend||S.pend.k!=='drop'||S.pend.seat!==seat) return false; const i=Math.floor(+a.i); if(!(i>=0&&i<S.hands[seat].length)) return false;
      S.hands[seat].splice(i,1); S.pend=null; TG.say(S,seat,'đã úp bỏ 1 lá tẩy'); say('drop');
    }
    else if (S.pre) return false;
    else if (a.t==='take'){
      const c=Math.floor(+a.c); if(!(c>=1&&c<=S.n) || c===cur) return false;
      if(cur && TG.isDark(S,r,cur)) return false;
      const o=TG.owner(S,r,c); if(o>=0 && TG.isDark(S,r,c)) return false;
      if (o>=0){ S.pick[r][o]=0; S.log.unshift(name+' giật chip '+c+' của '+S.seats[o].name+'.'); TG.say(S,seat,'giật chip '+c+' của '+S.seats[o].name); say('steal',{c,from:o}); }
      else { S.log.unshift(name+' lấy chip '+c+'.'); TG.say(S,seat,'lấy chip '+c+(TG.isDark(S,r,c)?' (mặt tối, giữ luôn)':'')); say('take',{c}); }
      S.pick[r][seat]=c; TG.resetReady(S); S.chipAt=t;
    }
    else if (a.t==='drop'){ if(!cur||TG.isDark(S,r,cur)) return false; S.pick[r][seat]=0; TG.resetReady(S); S.chipAt=t; S.log.unshift(name+' trả chip '+cur+'.'); TG.say(S,seat,'trả chip '+cur); say('drop',{c:cur}); }
    else if (a.t==='ready'){ if(!cur || S.ready[seat]) return false; S.ready[seat]=true; S.log.unshift(name+' đã chốt.'); TG.say(S,seat,'đã chốt ✔'); say('ready'); }
    else if (a.t==='unready'){ if(!S.ready[seat]) return false; S.ready[seat]=false; TG.say(S,seat,'bỏ chốt'); say('unready'); }
    else return false;
    if (S.log.length>30) S.log.length=30;
    if (S.phase==='play' && !S.pre && !S.prop && !S.pend && S.pick[S.round].every(x=>x>0) && S.ready.every(Boolean)) TG.advance(S,t);
    return true;
  },
  propTxt(S,p){ const id=S.act.sp, nm=i=>S.seats[i].name;
    return id===1?nm(p.seat)+' cho '+nm(p.tgt)+' xem 1 lá tẩy':id===2?nm(p.seat)+' nói bộ bài hiện tại':id===4?nm(p.seat)+' cho biết có mấy lá '+TG.RL[p.rank]
      :id===5?nm(p.seat)+' làm Hacker':id===7?nm(p.seat)+' lấy lá Jack':nm(p.seat)+' giữ lá Cơ bắp'; },
  /* cả băng đồng ý thì thực hiện lá Chuyên gia */
  tryProp(S,t){ const p=S.prop; if(!p||!p.ok.every(Boolean)) return; S.prop=null; S.spUsed=true;
    const id=S.act.sp, i=p.seat, nm=S.seats[i].name, h=S.hands[i];
    if(id===1){ S.pend={k:'inf',seat:i,tgt:p.tgt}; TG.say(S,-1,'Cả băng đồng ý: '+nm+' chọn 1 lá cho '+S.seats[p.tgt].name+' xem.'); }
    else if(id===2) TG.ann(S,'Tài xế tẩu thoát: bài hiện tại của '+nm+' là '+TG.catName(h,TG.boardAt(S,S.round)));
    else if(id===4){ const k=h.filter(c=>TG.rk(c)===p.rank).length; TG.ann(S,'Kẻ chủ mưu: '+nm+' có '+k+' lá '+TG.RL[p.rank]+' trong lá tẩy'); }
    else if(id===5){ h.push(S.deck.pop()); S.pend={k:'drop',seat:i}; TG.say(S,-1,'Hacker: '+nm+' rút thêm 1 lá, giờ phải úp bỏ 1 lá tẩy.'); }
    else if(id===7){ h.push(TG.JACK); S.pend={k:'drop',seat:i}; TG.say(S,-1,'Lá Jack: '+nm+' lấy lá Jack, giờ phải úp bỏ 1 lá tẩy.'); }
    else if(id===10){ S.muscle=i; TG.ann(S,'Cơ bắp: '+nm+' giữ lá Cơ bắp, thắng mọi người có cùng bộ bài.'); }
  },
  advance(S,t){
    if (S.si<S.seq.length-1){ S.si++; const nr=S.seq[S.si]; S.round=nr; S.ready=S.ready.map(()=>false); S.bm=S.bm.map(()=>0); S.chipAt=t;
      const m=nr===1?'Lật 3 lá FLOP — xếp chip vàng!':nr===2?'Lật lá TURN — xếp chip cam!':(TG.has(S,'ch',5)?'Tháo chạy vội: lật luôn TURN và RIVER — xếp chip đỏ!':'Lật lá RIVER — xếp chip đỏ cuối cùng!');
      S.log.unshift(m); TG.say(S,-1,m);
      if(nr===1 && S.seq[0]===0){ const jqk=S.board.slice(0,3).some(c=>{const r=TG.rk(c); return r>=9&&r<=11;});
        if(TG.has(S,'ch',3)&&jqk){ const i=TG.owner(S,0,1); if(i>=0){ TG.redraw(S,i); TG.say(S,-1,'Cảm biến chuyển động: Flop có J/Q/K, '+S.seats[i].name+' (chip trắng 1) đổi lá tẩy mới!'); } }
        if(TG.has(S,'ch',3)&&!jqk) TG.say(S,-1,'Cảm biến chuyển động: Flop không có J/Q/K, không ai phải đổi bài.');
        if(TG.has(S,'ch',7)&&!jqk){ const i=TG.owner(S,0,S.n); if(i>=0){ TG.redraw(S,i); TG.say(S,-1,'Tia laser: Flop không có J/Q/K, '+S.seats[i].name+' (chip trắng '+S.n+') đổi lá tẩy mới!'); } }
        if(TG.has(S,'ch',7)&&jqk) TG.say(S,-1,'Tia laser: Flop có J/Q/K, không ai phải đổi bài.'); }
      if(TG.has(S,'ch',8)) TG.say(S,-1,'Mất điện: cả băng bỏ chip của vòng trước.');
      S.lastAct={seat:-1,k:'round',n:(S.lastAct?S.lastAct.n:0)+1}; return; }
    if (TG.has(S,'ch',4)||TG.has(S,'ch',9)){
      const top=TG.owner(S,3,S.n); S.gq={top,r:TG.has(S,'ch',4),f:TG.has(S,'ch',9)}; S.phase='guess'; S.phaseAt=t;
      TG.say(S,-1,'Trước khi lật bài: cả băng (trừ '+S.seats[top].name+') phải đoán bài của '+S.seats[top].name+'!'); S.lastAct={seat:-1,k:'round',n:(S.lastAct?S.lastAct.n:0)+1}; return; }
    TG.resolve(S,t);
  },
  applyGuess(S,seat,a,t){ const g=S.gq; if(a.t!=='guess'||!g||seat===g.top) return false;
    const ans={by:seat}; if(g.r){ const k=Math.floor(+a.rank); if(!(k>=0&&k<=12)) return false; ans.rank=k; } if(g.f){ const k=Math.floor(+a.cat); if(!(k>=0&&k<=9)) return false; ans.cat=k; }
    g.ans=ans; TG.say(S,seat,'nộp câu trả lời của cả băng'); TG.resolve(S,t); return true; },
  /* so 2 người: dương nếu i mạnh hơn j (có tính lá Cơ bắp) */
  cmp(S,vals,i,j){ const ci=Math.floor(vals[i]/Math.pow(13,5)), cj=Math.floor(vals[j]/Math.pow(13,5));
    if(S.muscle>=0&&ci===cj&&i!==j){ if(i===S.muscle) return 1; if(j===S.muscle) return -1; } return vals[i]-vals[j]; },
  /* Cuối phi vụ: chỉ xét chip ĐỎ so với bài thật: lật từ chip nhỏ đến lớn, mỗi bài phải mạnh hơn hoặc bằng bài trước */
  resolve(S,t){
    const r=3, b=S.board, vals=S.hands.map(h=>TG.val(h,b)), names=S.hands.map(h=>TG.catName(h,b));
    if(S.muscle>=0) names[S.muscle]+=' + Cơ bắp';
    const order=S.seats.map((_,i)=>i).sort((x,y)=>S.pick[r][x]-S.pick[r][y]);
    const truth=S.seats.map((_,i)=>i).sort((x,y)=>TG.cmp(S,vals,x,y)||S.pick[r][x]-S.pick[r][y]);
    const bad=new Set(); for(let i=0;i<S.n;i++) for(let j=0;j<S.n;j++) if(S.pick[r][i]>S.pick[r][j] && TG.cmp(S,vals,i,j)<0){ bad.add(i); bad.add(j); }
    let gres=null;
    if(S.gq){ const g=S.gq, a=g.ans||{}, H=S.hands[g.top]; gres={top:g.top,by:a.by,ok:true};
      if(g.r){ gres.rank=a.rank; gres.rok=H.some(c=>TG.rk(c)===a.rank); gres.ok=gres.ok&&gres.rok; }
      if(g.f){ gres.cat=a.cat; gres.real=TG.cat10(vals[g.top]); gres.fok=gres.real===a.cat; gres.ok=gres.ok&&gres.fok; } }
    const pass=bad.size===0&&(!gres||gres.ok); if(pass) S.vault++; else S.alarm++;
    S.res={pass,orderOk:bad.size===0,guess:gres,vals,names,order,truth,bad:[...bad],heist:S.heist}; S.hist.push(pass);
    S.phase=(S.vault>=TG.NEED||S.alarm>=S.alarmMax)?'over':'result'; S.phaseAt=t;
    const m=pass?'MỞ ĐƯỢC KÉT! Thứ tự chip đúng hoàn toàn.':bad.size?'BÁO ĐỘNG! Có bài xếp sai thứ tự.':'BÁO ĐỘNG! Cả băng đoán sai bài.'; S.log.unshift(m); TG.say(S,-1,m);
  },
  tick(){ return false },
  whoActs(S){ return S.phase==='play'||S.phase==='guess' ? S.seats.map((_,i)=>i) : []; },

  /* ---------- Máy ---------- */
  _cache:{},
  strength(S,seat){   /* xác suất bài mình hơn một người ngẫu nhiên ở vòng hiện tại */
    const mine=S.hands[seat], key=S.gid+'|'+S.round+'|'+seat+'|'+mine.join(); if(TG._cache[key]!=null) return TG._cache[key];
    const b=TG.boardAt(S,S.round), known=new Set(mine.concat(b)); if(S.peek&&S.peek.to===seat) known.add(S.peek.card);
    const rest=[]; for(let c=0;c<52;c++) if(!known.has(c)) rest.push(c);
    const me=TG.val(mine,b), k=S.hands[(seat+1)%S.n].length; let w=0, tot=0;
    if(k===2&&!b.length){ for(let i=0;i<rest.length;i++) for(let j=i+1;j<rest.length;j++){ const o=TG.val([rest[i],rest[j]],b); w+= me>o?1:me===o?0.5:0; tot++; } }
    else for(let s=0;s<350;s++){ const h=[]; while(h.length<k){ const c=rest[Math.floor(Math.random()*rest.length)]; if(!h.includes(c)) h.push(c); } const o=TG.val(h,b); w+= me>o?1:me===o?0.5:0; tot++; }
    return TG._cache[key]=w/tot; },
  botGuess(S,seat){ const g=S.gq, top=g.top, b=S.board, own=S.hands[seat], known=new Set(own.concat(b)); if(S.peek&&S.peek.to===seat) known.add(S.peek.card);
    const rest=[]; for(let c=0;c<52;c++) if(!known.has(c)) rest.push(c);
    const k=S.hands[top].length, me=TG.val(own,b), rc={}, cc={}; let kept=0;
    for(let s=0;s<600;s++){ const h=[]; while(h.length<k){ const c=rest[Math.floor(Math.random()*rest.length)]; if(!h.includes(c)) h.push(c); }
      const v=TG.val(h,b); if(v<me&&s<500) continue; kept++; new Set(h.map(TG.rk)).forEach(r=>rc[r]=(rc[r]||0)+1); const ct=TG.cat10(v); cc[ct]=(cc[ct]||0)+1; }
    const pick=o=>+Object.entries(o).sort((x,y)=>y[1]-x[1])[0][0];
    const a={t:'guess'}; if(g.r) a.rank=kept?pick(rc):12; if(g.f) a.cat=kept?pick(cc):1; return a; },
  /* việc phụ (lá Chuyên gia, xác nhận) — máy và người vắng mặt đều tự làm */
  chores(S,seat){
    if (S.pre){ if(S.pre.k==='con'&&!S.pre.done[seat]) return {t:'look'};
      if(S.pre.k==='coord'&&S.pre.sel[seat]<0){ const h=S.hands[seat]; let bi=0; h.forEach((c,i)=>{ if(TG.rk(c)<TG.rk(h[bi])) bi=i; }); return {t:'pass',i:bi}; } return null; }
    if (S.pend&&S.pend.seat===seat){ const h=S.hands[seat];
      if(S.pend.k==='inf') return {t:'show',i:Math.floor(Math.random()*h.length)};
      let bi=0,bv=-1; const b=TG.boardAt(S,S.round); h.forEach((_,i)=>{ const v=TG.val(h.filter((x,j)=>j!==i),b); if(v>bv){ bv=v; bi=i; } }); return {t:'discard',i:bi}; }
    if (S.prop&&!S.prop.ok[seat]) return {t:'agree'};
    return null; },
  botAction(S,seat,t){
    if (S.phase==='guess'){ const g=S.gq; if(seat===g.top) return null;
      const humans=S.seats.some((p,i)=>i!==g.top&&!p.bot); if(humans&&S.seats[seat].bot) return null;
      const first=S.seats.findIndex((p,i)=>i!==g.top&&(humans?!p.bot:true)); if(first!==seat&&S.seats[seat].bot) return null;
      return TG.botGuess(S,seat); }
    if (S.phase!=='play') return null;
    const ch=TG.chores(S,seat); if(ch) return ch; if(S.pre||S.pend&&S.pend.seat===seat) return null;
    const r=S.round, n=S.n, mine=S.pick[r][seat];
    if (mine && TG.isDark(S,r,mine)){ if(!S.ready[seat] && S.pick[r].every(x=>x>0) && t-S.chipAt>2300+seat*450) return {t:'ready'}; return null; }
    const e=TG.strength(S,seat), lvl=S.seats[seat].lvl||'med';
    const noise = lvl==='easy'?0.25 : lvl==='hard'?0.0 : 0.08;
    const target=Math.min(n,Math.max(1,1+(e+(((seat*37+r*11)%7)/7-0.5)*noise)*(n-1)));
    const free=[]; for(let c=1;c<=n;c++) if(TG.owner(S,r,c)<0) free.push(c);
    const nearest=()=>free.slice().sort((x,y)=>Math.abs(x-target)-Math.abs(y-target))[0];
    if (!mine){ if(!free.length) return null; return {t:'take',c:nearest()}; }
    if (Math.abs(mine-target)>1.0 && S.bm[seat]<2 && free.length){ const c=nearest(); if(Math.abs(c-target)+0.8<Math.abs(mine-target)){ S.bm[seat]++; return {t:'take',c}; } }
    if (!S.ready[seat] && S.pick[r].every(x=>x>0) && t-S.chipAt>2300+seat*450) return {t:'ready'};
    return null;
  },
  timeoutAction(S,seat){ return S.phase==='play'?TG.chores(S,seat):null; }
};
if (typeof module!=='undefined') module.exports=TG;
