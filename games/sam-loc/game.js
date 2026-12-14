/* ===================== SÂM LỐC ===================== */
/* Mã lá: hạng r=c>>2 (0='3' … 11='A', 12='2'), chất s=c&3. Sâm không so chất. */
const SM_R=['3','4','5','6','7','8','9','10','J','Q','K','A','2'], SM_S=['♠','♣','♦','♥'];
const SM_BID_MS=12000, SM_BIG=20;
const SM = {
  rk:c=>c>>2, name:c=>SM_R[c>>2]+SM_S[c&3],
  /* giá trị tự nhiên trong sảnh: 3..K = 3..13, A = 14 hoặc 1, 2 = 2 */
  straightTop(rs){
    const n=rs.length; if (n<3 || new Set(rs).size!==n) return 0;
    const tryV=vs=>{ vs.sort((a,b)=>a-b); for(let i=1;i<n;i++) if(vs[i]!==vs[i-1]+1) return 0; return vs[n-1]; };
    if (!rs.includes(12)){ const hi=tryV(rs.map(r=>r+3)); if(hi) return hi; }           // A cao, không có 2
    return tryV(rs.map(r=>r===11?1:r===12?2:r+3));                                        // A thấp, 2 là 2
  },
  classify(cards){
    const c=cards.slice().sort((a,b)=>a-b), n=c.length; if(!n) return null;
    const rs=c.map(SM.rk);
    if (n===1) return {type:'single',n,top:rs[0]};
    if (rs.every(r=>r===rs[0])) return n<=4 ? {type:['','','pair','triple','quad'][n],n,top:rs[0]} : null;
    const st=SM.straightTop(rs); if (st) return {type:'straight',n,top:st};
    return null;
  },
  beats(a,b){
    if (!b) return true; if (!a) return false;
    if (a.type===b.type && a.n===b.n) return a.top>b.top;
    if (b.type==='single' && b.top===12) return a.type==='quad';                           // tứ quý chặt 2
    return false;
  },
  label(cb){ const r=SM_R[cb.top]; const sv=v=>v===14||v===1?'A':v===11?'J':v===12?'Q':v===13?'K':String(v);
    return {single:'Lá '+r, pair:'Đôi '+r, triple:'Sám '+r, quad:'Tứ quý '+r, straight:'Sảnh '+cb.n+' lá đến '+sv(cb.top)}[cb.type]; },
  combos(hand){
    const h=hand.slice().sort((a,b)=>a-b), by={}; h.forEach(c=>(by[SM.rk(c)]=by[SM.rk(c)]||[]).push(c));
    const out=[]; const seen=new Set();
    Object.values(by).forEach(g=>{ for(let k=1;k<=g.length;k++) out.push(g.slice(0,k)); });
    // sảnh: theo giá trị tự nhiên 1(A)..14(A)
    const at=v=>{ const r=v===1||v===14?11:v===2?12:v-3; return by[r]?by[r][0]:null; };
    for (let lo=1;lo<=12;lo++) for (let hi=lo+2;hi<=14;hi++){ if (lo<3 && hi===14) continue;
      const cs=[]; for(let v=lo;v<=hi;v++){ const c=at(v); if(c==null) break; cs.push(c); }
      if (cs.length!==hi-lo+1) continue; const k=cs.slice().sort((x,y)=>x-y).join(); if(seen.has(k)) continue; seen.add(k); out.push(cs); }
    return out.map(cs=>({cards:cs, cb:SM.classify(cs)})).filter(x=>x.cb);
  },
  nextSeat(S,seat){ return (seat+1)%S.seats.length; },
  why(S,seat,cs){
    const hand=S.hands[seat], cb=SM.classify(cs); if(!cb) return 'Bộ bài không hợp lệ';
    if (!SM.beats(cb,S.pile)) return SM.label(cb)+' — không chặn được';
    if (cs.length===hand.length && cs.some(c=>SM.rk(c)===12) && !hand.every(c=>SM.rk(c)===12)) return 'Không được về bằng quân 2 (thối 2)';
    if (cb.type==='single' && S.hands[SM.nextSeat(S,seat)].length===1 && hand.length>1){ const mx=Math.max(...hand.map(SM.rk)); if (cb.top<mx) return 'Nhà sau đã báo 1: lá lẻ phải là lá lớn nhất'; }
    return '';
  },
  white(h){ // ăn trắng
    const rs=h.map(SM.rk), cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
    if (cnt[12]===4) return 'Tứ quý 2';
    if (SM.straightTop(rs) && h.length===10) return 'Sảnh rồng';
    if (h.every(c=>(c&3)>>1===(h[0]&3)>>1)) return 'Đồng màu';
    if (Object.values(cnt).reduce((s,v)=>s+Math.floor(v/2),0)>=5) return 'Năm đôi';
    return '';
  },
  newGame(seats, t, prev){
    const n=seats.length, deck=BV.shuffle(Array.from({length:52},(_,i)=>i)), hands=seats.map((_,i)=>deck.slice(i*10,i*10+10).sort((a,b)=>a-b));
    const lead = prev && prev.winner!=null && prev.winner>=0 && prev.winner<n ? prev.winner : Math.floor(Math.random()*n);
    const S={ seats:BV.seats(seats), hands, turn:lead, start:lead, pile:null, passed:Array(n).fill(false), played:Array(n).fill(0), phase:'bid', phaseAt:t, bid:Array(n).fill(null), sam:-1,
      last:null, over:false, winner:null, result:null, scores:prev?prev.scores.slice():Array(n).fill(0), round:prev?prev.round+1:1, turnAt:t, seq:0, log:[`Ván ${prev?prev.round+1:1} bắt đầu. Ai muốn báo Sâm?`] };
    BV.Stake.init(S,prev,5);
    for (let k=0;k<n;k++){ const i=(lead+k)%n, w=SM.white(hands[i]); if (w){ S.phase='play'; SM.settle(S,i,{white:w}); break; } }
    return S;
  },
  startPlay(S,t){
    const n=S.seats.length; S.phase='play'; S.turnAt=t;
    for (let k=0;k<n;k++){ const i=(S.start+k)%n; if (S.bid[i]){ S.sam=i; break; } }
    if (S.sam>=0){ S.turn=S.sam; BV.log(S,`${S.seats[S.sam].name} BÁO SÂM và được đánh trước!`); } else { S.turn=S.start; BV.log(S,`Không ai báo Sâm. ${S.seats[S.start].name} đánh trước.`); }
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
    if (S.over) return false;
    if (S.phase==='bid'){ if (seat<0 || S.bid[seat]!=null || (a.t!=='sam'&&a.t!=='nosam')) return false; S.bid[seat]=a.t==='sam'; if (S.bid.every(b=>b!=null)) SM.startPlay(S,t); return true; }
    if (seat!==S.turn) return false;
    if (a.t==='pass'){ if(!S.pile) return false; S.passed[seat]=true; S.seq++; S.last={seat,pass:true,seq:S.seq}; BV.log(S,`${S.seats[seat].name} bỏ lượt.`); SM.nextTurn(S,t); return true; }
    if (a.t==='play'){
      const cs=(a.c||[]).map(Number), hand=S.hands[seat];
      if (!cs.length || new Set(cs).size!==cs.length || !cs.every(c=>hand.includes(c))) return false;
      if (SM.why(S,seat,cs)) return false;
      const cb=SM.classify(cs), chop = S.pile && cb.type!==S.pile.type;
      S.hands[seat]=hand.filter(c=>!cs.includes(c)); S.played[seat]++;
      S.pile=Object.assign({cards:cs.slice().sort((x,y)=>x-y), by:seat}, cb); S.seq++;
      S.last={seat, cards:S.pile.cards, label:SM.label(cb), chop, seq:S.seq};
      BV.log(S,`${S.seats[seat].name}: ${SM.label(cb)}${chop?' — CHẶT 2!':''}`);
      if (S.sam>=0 && seat!==S.sam){ SM.settle(S,seat,{block:true}); return true; }          // chặn được người báo Sâm
      if (!S.hands[seat].length){ SM.settle(S,seat,{}); return true; }
      if (S.hands[seat].length===1) BV.log(S,`${S.seats[seat].name} BÁO 1 — chỉ còn 1 lá!`);
      SM.nextTurn(S,t); return true;
    }
    return false;
  },
  settle(S, w, o){
    S.over=true; S.winner=w; const n=S.seats.length; let res;
    if (o.white){ res=S.seats.map((_,i)=>({i,left:S.hands[i].length,pen:i===w?-SM_BIG*(n-1):SM_BIG})); S.note=`${S.seats[w].name} ăn trắng: ${o.white}!`; }
    else if (o.block){ res=S.seats.map((_,i)=>({i,left:S.hands[i].length,pen:i===S.sam?SM_BIG*(n-1):i===w?-SM_BIG*(n-1):0})); S.note=`${S.seats[w].name} chặn được Sâm! ${S.seats[S.sam].name} phải đền cả làng.`; }
    else if (S.sam===w){ res=S.seats.map((_,i)=>({i,left:S.hands[i].length,pen:i===w?-SM_BIG*(n-1):SM_BIG})); S.note=`${S.seats[w].name} báo Sâm thành công!`; }
    else { let gain=0; res=S.seats.map((_,i)=>{ if(i===w) return {i,left:0,pen:0}; const h=S.hands[i], twos=h.filter(c=>SM.rk(c)===12).length, cong=S.played[i]===0;
        const pen=cong?SM_BIG:h.length+twos*5; gain+=pen; return {i,left:h.length,twos,pen,cong}; }); res[w].pen=-gain; S.note=`${S.seats[w].name} hết bài — thắng ván!`; }
    res.forEach(r=>S.scores[r.i]-=r.pen); BV.Stake.settle(S,res.map(r=>-r.pen)); S.result=res; BV.log(S,S.note);
  },
  tick(S,t){ if (!S.over && S.phase==='bid' && t-S.phaseAt>SM_BID_MS){ S.bid=S.bid.map(b=>b==null?false:b); SM.startPlay(S,t); return true; } return false; },
  whoActs(S){ if (S.over) return []; if (S.phase==='bid') return S.seats.map((_,i)=>i).filter(i=>S.bid[i]==null); return [S.turn]; },
  legal(S,seat){ return SM.combos(S.hands[seat]).filter(x=>!SM.why(S,seat,x.cards)); },
  /* ước lượng số lượt cần để hết bài (càng nhỏ càng mạnh) */
  strong(h){ const rs=h.map(SM.rk); const hi=rs.filter(r=>r>=11).length, cnt={}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1); const quads=Object.values(cnt).filter(v=>v===4).length; return hi*1.2+quads*3+(cnt[12]||0); },
  botAction(S, seat, t){
    const lv=S.seats[seat].lvl||'med', R=Math.random();
    if (S.phase==='bid'){ if (t-S.phaseAt<1200+seat*400) return null; return {t: lv!=='easy' && SM.strong(S.hands[seat])>=(lv==='hard'?8.5:9.5) ? 'sam' : 'nosam'}; }
    const hand=S.hands[seat], ok=SM.legal(S,seat);
    if (!ok.length) return S.pile ? {t:'pass'} : null;
    const fin=ok.find(x=>x.cards.length===hand.length); if (fin) return {t:'play',c:fin.cards};
    if (S.sam>=0 && seat!==S.sam){ ok.sort((a,b)=>a.cb.top-b.cb.top); return {t:'play',c:ok[0].cards}; }                 // có cơ hội chặn Sâm là chặn ngay
    if (lv==='easy' || (lv==='med' && R<0.2)){ if (S.pile && R<0.3) return {t:'pass'}; return {t:'play',c:ok[Math.floor(Math.random()*ok.length)].cards}; }
    const danger = S.seats.some((_,i)=>i!==seat && S.hands[i].length<=2), has2=x=>x.cards.some(c=>SM.rk(c)===12);
    if (!S.pile){
      let c=ok.filter(x=>!has2(x)&&x.cb.type!=='quad'); if(!c.length) c=ok;
      if (S.sam===seat){ c.sort((a,b)=>b.cards.length-a.cards.length||b.cb.top-a.cb.top); return {t:'play',c:c[0].cards}; }
      if (danger){ const multi=c.filter(x=>x.cards.length>1).sort((a,b)=>b.cards.length-a.cards.length)[0]; if(multi) return {t:'play',c:multi.cards}; c.sort((a,b)=>b.cb.top-a.cb.top); return {t:'play',c:c[0].cards}; }
      c.sort((a,b)=>b.cards.length-a.cards.length || a.cb.top-b.cb.top); const longest=c[0]; const lowS=c.filter(x=>x.cards.length===1).sort((a,b)=>a.cb.top-b.cb.top)[0];
      return {t:'play',c:(longest.cards.length>=3||!lowS?longest:(R<0.5?longest:lowS)).cards};
    }
    let c=ok; if (!danger && S.pile.top!==12) c=c.filter(x=>x.cb.type!=='quad' || x.cb.type===S.pile.type);
    if (!danger && hand.length>4) c=c.filter(x=>!has2(x) || Math.random()<.3);
    if (!c.length) return {t:'pass'};
    c.sort((a,b)=>a.cb.top-b.cb.top); return {t:'play',c:c[0].cards};
  },
  timeoutAction(S, seat){ if (S.phase==='bid') return {t:'nosam'}; if (S.pile) return {t:'pass'}; const ok=SM.legal(S,seat).sort((a,b)=>a.cards.length-b.cards.length||a.cb.top-b.cb.top); return ok.length?{t:'play',c:ok[0].cards}:null; }
};
if (typeof module!=='undefined') module.exports=SM;
