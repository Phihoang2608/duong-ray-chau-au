/* ===================== BĂNG CƯỚP (THE GANG) — LUẬT CHƠI HỢP TÁC ===================== */
/* Mỗi người có 2 lá tẩy (chỉ mình mình thấy). 4 vòng: Trước Flop, Flop, Turn, River.
   Mỗi vòng có N chip (1…N) cùng màu. Mỗi người giữ đúng 1 chip: chip càng cao = bạn nghĩ bài mình càng mạnh.
   Cả băng thống nhất xong thì bấm "Chốt". Hết River: lật bài, vòng nào xếp đúng thứ tự thì mở được két. */
const TG = {
  NAMES:['Trước Flop','Flop','Turn','River'], BN:[0,3,4,5], NEED:3,
  CAT:['Mậu thầu','Một đôi','Thú (hai đôi)','Sám cô','Sảnh','Thùng','Cù lũ','Tứ quý','Thùng phá sảnh'],
  RL:['2','3','4','5','6','7','8','9','10','J','Q','K','A'],
  eval5(cs){
    const rs=cs.map(c=>c>>2).sort((a,b)=>b-a), ss=cs.map(c=>c&3);
    const flush=ss.every(s=>s===ss[0]); const uniq=[...new Set(rs)];
    let straight=-1; if(uniq.length===5){ if(uniq[0]-uniq[4]===4) straight=uniq[0]; else if(uniq.join()==='12,3,2,1,0') straight=3; }
    const cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    const groups=Object.entries(cnt).map(([r,c])=>[c,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    let cat, tb;
    if (straight>=0 && flush){ cat=8; tb=[straight]; }
    else if (groups[0][0]===4){ cat=7; tb=[groups[0][1],groups[1][1]]; }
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
  /* giá trị bài ở một vòng (board = các lá chung đã lật) */
  val(hand,board){
    if(!board.length){ const a=hand[0]>>2, b=hand[1]>>2; return a===b ? 1000+a : Math.max(a,b)*13+Math.min(a,b); }
    return TG.best(hand.concat(board)).v; },
  name(hand,board){
    if(!board.length){ const a=hand[0]>>2, b=hand[1]>>2; return a===b ? 'Đôi '+TG.RL[a] : 'Cao '+TG.RL[Math.max(a,b)]+'-'+TG.RL[Math.min(a,b)]; }
    return TG.CAT[TG.best(hand.concat(board)).cat]; },
  boardAt(S,r){ return S.board.slice(0,TG.BN[r]); },

  newGame(seats,t){
    const S={ gid:'', seats:seats.map(s=>({name:s.name,bot:!!s.bot,peer:s.peer||null,pid:s.pid||null,color:s.color,lvl:s.lvl})),
      n:seats.length, vault:0, alarm:0, heist:0, hist:[], feed:[], log:[] };
    TG.deal(S,t); return S;
  },
  /* chia bài cho một phi vụ mới (giữ nguyên tỉ số két/báo động) */
  deal(S,t){
    const n=S.n, deck=Cards.deck();
    S.heist++; S.gid=Math.random().toString(36).slice(2); S.hands=S.seats.map(()=>[deck.pop(),deck.pop()]); S.board=[];
    for(let i=0;i<5;i++) S.board.push(deck.pop());
    S.round=0; S.phase='play'; S.res=null; S.pick=[0,1,2,3].map(()=>S.seats.map(()=>0)); S.ready=S.seats.map(()=>false); S.bm=S.seats.map(()=>0);
    S.chipAt=t; S.lastAct=null; S.feed=[]; TG.say(S,-1,'Phi vụ số '+S.heist+' bắt đầu — mỗi người nhận 2 lá tẩy.');
    S.log.unshift('Phi vụ số '+S.heist+' bắt đầu! Xếp chip 1…'+n+' theo sức mạnh bài.');
  },
  say(S,seat,txt){ S.feed.unshift({seat,txt,n:(S.feed.length?S.feed[0].n:0)+1}); if(S.feed.length>8) S.feed.length=8; },
  owner(S,r,c){ return S.pick[r].indexOf(c); },
  resetReady(S){ S.ready=S.ready.map(()=>false); },
  apply(S,seat,a,t){
    if (a.t==='next'){ if(S.phase!=='result') return false; TG.deal(S,t); return true; }
    if (S.phase!=='play' || seat<0 || seat>=S.n) return false;
    const r=S.round, name=S.seats[seat].name, cur=S.pick[r][seat];
    const say=(k,extra)=>{ S.lastAct=Object.assign({seat,k,n:(S.lastAct?S.lastAct.n:0)+1},extra||{}); };
    if (a.t==='take'){
      const c=Math.floor(+a.c); if(!(c>=1&&c<=S.n) || c===cur) return false;
      const o=TG.owner(S,r,c);
      if (o>=0){ S.pick[r][o]=0; S.log.unshift(name+' giật chip '+c+' của '+S.seats[o].name+'.'); TG.say(S,seat,'giật chip '+c+' của '+S.seats[o].name); say('steal',{c,from:o}); }
      else { S.log.unshift(name+' lấy chip '+c+'.'); TG.say(S,seat,'lấy chip '+c); say('take',{c}); }
      S.pick[r][seat]=c; TG.resetReady(S); S.chipAt=t;
    }
    else if (a.t==='drop'){ if(!cur) return false; S.pick[r][seat]=0; TG.resetReady(S); S.chipAt=t; S.log.unshift(name+' trả chip '+cur+'.'); TG.say(S,seat,'trả chip '+cur); say('drop',{c:cur}); }
    else if (a.t==='ready'){ if(!cur || S.ready[seat]) return false; S.ready[seat]=true; S.log.unshift(name+' đã chốt.'); TG.say(S,seat,'đã chốt ✔'); say('ready'); }
    else if (a.t==='unready'){ if(!S.ready[seat]) return false; S.ready[seat]=false; TG.say(S,seat,'bỏ chốt'); say('unready'); }
    else return false;
    if (S.log.length>30) S.log.length=30;
    if (S.pick[r].every(x=>x>0) && S.ready.every(Boolean)) TG.advance(S,t);
    return true;
  },
  advance(S,t){
    if (S.round<3){ S.round++; S.ready=S.ready.map(()=>false); S.bm=S.bm.map(()=>0); S.chipAt=t;
      const m=S.round===1?'Lật 3 lá FLOP — xếp lại chip vàng!':S.round===2?'Lật lá TURN — xếp lại chip cam!':'Lật lá RIVER — xếp chip đỏ cuối cùng!';
      S.log.unshift(m); TG.say(S,-1,m); S.lastAct={seat:-1,k:'round',n:(S.lastAct?S.lastAct.n:0)+1}; return; }
    TG.resolve(S,t);
  },
  /* Cuối phi vụ: chỉ xét chip ĐỎ (vòng River) so với 7 lá thật: lật từ chip nhỏ đến lớn, mỗi bài phải mạnh hơn hoặc bằng bài trước */
  resolve(S,t){
    const r=3, b=S.board, vals=S.hands.map(h=>TG.val(h,b)), names=S.hands.map(h=>TG.name(h,b));
    const order=S.seats.map((_,i)=>i).sort((x,y)=>S.pick[r][x]-S.pick[r][y]);
    const truth=S.seats.map((_,i)=>i).sort((x,y)=>vals[x]-vals[y]||S.pick[r][x]-S.pick[r][y]);
    const bad=new Set(); for(let i=0;i<S.n;i++) for(let j=0;j<S.n;j++) if(S.pick[r][i]>S.pick[r][j] && vals[i]<vals[j]){ bad.add(i); bad.add(j); }
    const pass=bad.size===0; if(pass) S.vault++; else S.alarm++;
    S.res={pass,vals,names,order,truth,bad:[...bad],heist:S.heist}; S.hist.push(pass);
    S.phase=(S.vault>=TG.NEED||S.alarm>=TG.NEED)?'over':'result'; S.phaseAt=t;
    const m=pass?'MỞ ĐƯỢC KÉT! Thứ tự chip đúng hoàn toàn.':'BÁO ĐỘNG! Có bài xếp sai thứ tự.'; S.log.unshift(m); TG.say(S,-1,m);
  },
  tick(){ return false },
  whoActs(S){ return S.phase==='play' ? S.seats.map((_,i)=>i) : []; },

  /* ---------- Máy ---------- */
  _cache:{},
  strength(S,seat){   /* xác suất (chính xác) bài mình hơn một người ngẫu nhiên ở vòng hiện tại */
    const key=S.gid+'|'+S.round+'|'+seat; if(TG._cache[key]!=null) return TG._cache[key];
    const b=TG.boardAt(S,S.round), mine=S.hands[seat], known=new Set(mine.concat(b));
    const rest=[]; for(let c=0;c<52;c++) if(!known.has(c)) rest.push(c);
    const me=TG.val(mine,b); let w=0, tot=0;
    for(let i=0;i<rest.length;i++) for(let j=i+1;j<rest.length;j++){ const o=TG.val([rest[i],rest[j]],b); w+= me>o?1:me===o?0.5:0; tot++; }
    return TG._cache[key]=w/tot; },
  botAction(S,seat,t){
    if (S.phase!=='play') return null;
    const r=S.round, n=S.n, mine=S.pick[r][seat];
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
  timeoutAction(){ return null; }
};
if (typeof module!=='undefined') module.exports=TG;
