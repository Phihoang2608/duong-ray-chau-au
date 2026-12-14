/* ===================== TIẾN LÊN MIỀN BẮC ===================== */
/* Mã lá: hạng r=c>>2 (0='3' … 11='A', 12='2'), chất s=c&3 (♠ ♣ ♦ ♥). Đen: ♠♣, đỏ: ♦♥ */
const MB_R=['3','4','5','6','7','8','9','10','J','Q','K','A','2'], MB_S=['♠','♣','♦','♥'];
const MB = {
  rk:c=>c>>2, su:c=>c&3, col:c=>(c&3)>>1, name:c=>MB_R[c>>2]+MB_S[c&3],
  classify(cards){
    const c=cards.slice().sort((a,b)=>a-b), n=c.length; if(!n) return null;
    const rs=c.map(MB.rk), top=c[n-1];
    if (n===1) return {type:'single',n,top};
    if (rs.every(r=>r===rs[0])){
      if (n===2) return MB.col(c[0])===MB.col(c[1]) ? {type:'pair',n,top} : null;      // đôi phải cùng màu
      return {type:['','','','triple','quad'][n],n,top}; }
    if (n>=3 && rs[n-1]<12 && c.every(x=>MB.su(x)===MB.su(c[0])) && rs.every((r,i)=>i===0||r===rs[i-1]+1)) return {type:'straight',n,top};   // sảnh đồng chất
    if (n>=6 && n%2===0 && rs[n-1]<12){ let ok=true; for(let i=0;i<n;i+=2){ if(rs[i]!==rs[i+1] || (i>0 && rs[i]!==rs[i-2]+1)) ok=false; } if(ok) return {type:'dseq',n,top}; }
    return null;
  },
  beats(a,b){
    if (!b) return true; if (!a) return false;
    const two=MB.rk(b.top)===12;
    if (a.type===b.type && a.n===b.n){
      if (a.type==='single'){ if (MB.rk(a.top)===12) return a.top>b.top; return MB.su(a.top)===MB.su(b.top) && a.top>b.top; }   // lá lẻ: cùng chất; quân 2 chặn mọi lá
      if (a.type==='pair'){ if (MB.rk(a.top)===12) return a.top>b.top; return MB.col(a.top)===MB.col(b.top) && MB.rk(a.top)>MB.rk(b.top); }   // đôi: cùng màu
      if (a.type==='straight') return MB.su(a.top)===MB.su(b.top) && a.top>b.top;
      return MB.rk(a.top)>MB.rk(b.top);
    }
    if (b.type==='single' && two) return a.type==='quad' || (a.type==='dseq' && a.n>=6);
    if (b.type==='pair' && two) return a.type==='dseq' && a.n>=8;
    if (b.type==='dseq' && b.n===6) return a.type==='quad' || (a.type==='dseq' && a.n>=8);
    if (b.type==='quad') return a.type==='dseq' && a.n>=8;
    return false;
  },
  label(cb){ const r=MB_R[MB.rk(cb.top)];
    return {single:'Lá '+MB.name(cb.top), pair:'Đôi '+r, triple:'Ba '+r, quad:'Tứ quý '+r, straight:'Sảnh '+cb.n+' lá '+MB_S[MB.su(cb.top)]+' đến '+r, dseq:(cb.n/2)+' đôi thông'}[cb.type]; },
  combos(hand){
    const h=hand.slice().sort((a,b)=>a-b), by={}; h.forEach(c=>(by[MB.rk(c)]=by[MB.rk(c)]||[]).push(c));
    const out=[]; h.forEach(c=>out.push([c]));
    Object.values(by).forEach(g=>{ for(let i=0;i<g.length;i++) for(let j=i+1;j<g.length;j++) out.push([g[i],g[j]]); if(g.length>=3) out.push(g.slice(-3)); if(g.length===4){ out.push(g.slice()); out.push(g.slice(0,3)); } });
    for (let s=0;s<4;s++){ const cs=h.filter(c=>MB.su(c)===s && MB.rk(c)<12);
      for (let i=0;i<cs.length;i++){ let j=i; while(j+1<cs.length && MB.rk(cs[j+1])===MB.rk(cs[j])+1) j++; for(let a=i;a<=j;a++) for(let e=a+2;e<=j;e++) out.push(cs.slice(a,e+1)); i=j; } }
    const ranks=Object.keys(by).map(Number).filter(r=>r<12&&by[r].length>=2).sort((a,b)=>a-b);
    for (let i=0;i<ranks.length;i++) for (let e=i+2;e<ranks.length && ranks[e]===ranks[i]+(e-i);e++) out.push([].concat(...ranks.slice(i,e+1).map(r=>by[r].slice(0,2))));
    return out.map(cs=>({cards:cs, cb:MB.classify(cs)})).filter(x=>x.cb);
  },
  /* nước đi có hợp lệ không (kể cả luật về bằng 2 và lá mở đầu) → '' nếu được, ngược lại là lý do */
  why(S,seat,cs){
    const hand=S.hands[seat], cb=MB.classify(cs); if(!cb) return 'Bộ bài không hợp lệ';
    if (!MB.beats(cb,S.pile)) return MB.label(cb)+' — không chặn được';
    if (S.must!=null && !cs.includes(S.must)) return 'Ván đầu phải đánh bộ có lá '+MB.name(S.must);
    if (cs.length===hand.length && cs.some(c=>MB.rk(c)===12) && !hand.every(c=>MB.rk(c)===12)) return 'Không được về bằng quân 2';
    return '';
  },
  newGame(seats, t, prev){
    const n=seats.length, deck=BV.shuffle(Array.from({length:52},(_,i)=>i)), hands=seats.map((_,i)=>deck.slice(i*13,i*13+13).sort((a,b)=>a-b));
    const low=Math.min(...[].concat(...hands)); const first=!(prev && prev.winner!=null && prev.winner>=0);
    const lead = first ? hands.findIndex(h=>h.includes(low)) : prev.winner;
    const S={ seats:BV.seats(seats), hands, turn:lead, pile:null, passed:Array(n).fill(false), must:first?low:null, played:Array(n).fill(0),
      last:null, over:false, winner:null, result:null, scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0,
      log:[`Ván ${prev?prev.round+1:1} bắt đầu. ${seats[lead].name} đánh trước${first?' (có lá '+MB.name(low)+')':''}.`] };
    BV.Stake.init(S,prev,10); return S;
  },
  nextTurn(S,t){
    const n=S.seats.length;
    for (let k=1;k<=n;k++){ const j=(S.turn+k)%n;
      if (S.pile && j===S.pile.by){ S.pile=null; S.passed=Array(n).fill(false); S.turn=j; BV.log(S,`${S.seats[j].name} được đánh vòng mới.`); break; }
      if (!S.passed[j]){ S.turn=j; break; } }
    S.turnAt=t;
  },
  apply(S, seat, a, t){
    if (a.t==='rebuy') return BV.Stake.rebuy(S,seat);
    if (S.over || seat!==S.turn) return false;
    if (a.t==='pass'){ if(!S.pile) return false; S.passed[seat]=true; S.seq++; S.last={seat,pass:true,seq:S.seq}; BV.log(S,`${S.seats[seat].name} bỏ lượt.`); MB.nextTurn(S,t); return true; }
    if (a.t==='play'){
      const cs=(a.c||[]).map(Number), hand=S.hands[seat];
      if (!cs.length || new Set(cs).size!==cs.length || !cs.every(c=>hand.includes(c))) return false;
      if (MB.why(S,seat,cs)) return false;
      const cb=MB.classify(cs), chop = S.pile && cb.type!==S.pile.type;
      S.hands[seat]=hand.filter(c=>!cs.includes(c)); S.must=null; S.played[seat]++;
      S.pile=Object.assign({cards:cs.slice().sort((x,y)=>x-y), by:seat}, cb); S.seq++;
      S.last={seat, cards:S.pile.cards, label:MB.label(cb), chop, seq:S.seq};
      BV.log(S,`${S.seats[seat].name}: ${MB.label(cb)}${chop?' — CHẶT!':''}`);
      if (!S.hands[seat].length){ MB.finish(S, seat); return true; }
      MB.nextTurn(S,t); return true;
    }
    return false;
  },
  finish(S, w){
    S.over=true; S.winner=w; let gain=0;
    const res=S.seats.map((p,i)=>{ if(i===w) return {i,left:0,pen:0}; const h=S.hands[i]; const twos=h.filter(c=>MB.rk(c)===12).length;
      let pen=h.length + twos*5; const cong=S.played[i]===0; if (cong) pen*=2; gain+=pen; return {i,left:h.length,twos,pen,cong}; });
    res[w].pen=-gain; res.forEach(r=>S.scores[r.i]-=r.pen); BV.Stake.settle(S,res.map(r=>-r.pen));
    S.result=res; BV.log(S,`${S.seats[w].name} hết bài — thắng ván!`);
  },
  whoActs(S){ return S.over ? [] : [S.turn]; },
  legal(S,seat){ return MB.combos(S.hands[seat]).filter(x=>!MB.why(S,seat,x.cards)); },
  botAction(S, seat){
    const hand=S.hands[seat], ok=MB.legal(S,seat), lv=S.seats[seat].lvl||'med', R=Math.random();
    const danger = S.seats.some((_,i)=>i!==seat && S.hands[i].length<=2);
    if (!ok.length) return S.pile ? {t:'pass'} : null;
    const fin=ok.find(x=>x.cards.length===hand.length); if (fin) return {t:'play',c:fin.cards};
    if (lv==='easy' || (lv==='med' && R<0.2)){ if (S.pile && R<0.3) return {t:'pass'}; return {t:'play',c:ok[Math.floor(Math.random()*ok.length)].cards}; }
    const isBomb=x=>x.cb.type==='quad'||x.cb.type==='dseq', has2=x=>x.cards.some(c=>MB.rk(c)===12);
    if (!S.pile){
      let c=ok.filter(x=>!has2(x)&&!isBomb(x)); if(!c.length) c=ok;
      if (danger){ const multi=c.filter(x=>x.cards.length>1).sort((a,b)=>b.cards.length-a.cards.length)[0]; if(multi) return {t:'play',c:multi.cards}; const hi=c.sort((a,b)=>b.cb.top-a.cb.top)[0]; return {t:'play',c:hi.cards}; }
      c.sort((a,b)=>MB.rk(a.cards[0])-MB.rk(b.cards[0]) || b.cards.length-a.cards.length); return {t:'play',c:c[0].cards};
    }
    let c=ok;
    if (!(MB.rk(S.pile.top)===12 || danger)) c=c.filter(x=>!isBomb(x) || x.cb.type===S.pile.type);
    if (!danger && hand.length>4) c=c.filter(x=>!has2(x) || Math.random()<.25);
    if (!c.length) return {t:'pass'};
    c.sort((a,b)=>a.cb.top-b.cb.top); return {t:'play',c:c[0].cards};
  },
  timeoutAction(S, seat){ if (S.pile) return {t:'pass'}; const ok=MB.legal(S,seat).sort((a,b)=>a.cards.length-b.cards.length||a.cb.top-b.cb.top); return ok.length?{t:'play',c:ok[0].cards}:null; }
};
if (typeof module!=='undefined') module.exports=MB;
