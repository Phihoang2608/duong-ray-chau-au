/* ===================== GÁNH XIẾC — luật và máy chơi ===================== */
const GX=(()=>{
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const val=c=>c.v[c.u];                      // số đang hiện của lá
  // ---- nhận dạng bộ ----
  function kind(ns){ const n=ns.length; if(!n) return null;
    if(ns.every(x=>x===ns[0])) return {len:n,type:1,val:ns[0]};          // đôi/ba… cùng số (hoặc 1 lá)
    if(n>=2){ let up=true,dn=true; for(let i=1;i<n;i++){ if(ns[i]!==ns[i-1]+1) up=false; if(ns[i]!==ns[i-1]-1) dn=false; }
      if(up||dn) return {len:n,type:0,val:Math.min(ns[0],ns[n-1])}; }       // sảnh liền kề
    return null; }
  const beats=(a,b)=>!b||(a.len>b.len)||(a.len===b.len&&(a.type>b.type||(a.type===b.type&&a.val>b.val)));
  const kindOf=cards=>kind(cards.map(val));
  function shows(hand,table){ const cur=table&&table.length?kindOf(table):null, out=[];
    for(let i=0;i<hand.length;i++) for(let j=i;j<hand.length;j++){ const k=kindOf(hand.slice(i,j+1)); if(k&&beats(k,cur)) out.push({from:i,to:j,k}); }
    return out; }
  // ---- ván mới ----
  function deckFor(n){ const d=[]; for(let a=1;a<=10;a++) for(let b=a+1;b<=10;b++) d.push([a,b]);
    let cs=d; if(n===3) cs=d.filter(c=>c[1]!==10); else if(n===4) cs=d.filter(c=>!(c[0]===9&&c[1]===10)); return cs; }
  function newGame(seats,t){ const N=seats.length;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,rounds:N,round:0,
      hands:[],table:{cards:[],owner:-1},pts:[],tok:[],sas:seats.map(()=>false),scores:seats.map(()=>0),rs:null,
      turn:0,first:0,step:'flip',flipDone:0,phase:'play',winner:-1,log:[],turnAt:t,turns:0,tvStamp:0};
    startRound(S,t); return S; }
  function startRound(S,t){ const N=S.N; S.round++; S.first=(S.round-1)%N; S.turn=S.first;
    const d=shuffle(deckFor(N).map(v=>({v,u:Math.random()<.5?0:1}))), per=Math.floor(d.length/N);
    S.hands=[]; for(let i=0;i<N;i++) S.hands.push(d.slice(i*per,(i+1)*per));
    S.table={cards:[],owner:-1}; S.pts=S.seats.map(()=>0); S.tok=S.seats.map(()=>0); S.sas=S.seats.map(()=>false); S.step='flip'; S.flipDone=0; S.turnAt=t;
    S.log.unshift('Vòng '+S.round+'/'+S.rounds+': mỗi người được lật cả tay bài hoặc giữ nguyên.'); }
  const nm=(S,i)=>S.seats[i].name;
  function nextTurn(S,t){ const nxt=(S.turn+1)%S.N; S.turnAt=t; S.turns++;
    if(S.table.owner===nxt){ endRound(S,t,'Cả bàn không ai hơn được '+nm(S,nxt)+'.',nxt); return; }
    S.turn=nxt; S.step='act'; }
  function endRound(S,t,why,zero){ const rs=S.seats.map((_,i)=>{ const hl=i===zero?0:S.hands[i].length; return {cap:S.pts[i],tok:S.tok[i],hand:hl,total:S.pts[i]+S.tok[i]-hl}; });
    rs.forEach((r,i)=>S.scores[i]+=r.total); S.rs={round:S.round,rows:rs,why}; S.log.unshift('Hết vòng '+S.round+'. '+why);
    if(S.round>=S.rounds){ S.phase='over'; let b=0; S.scores.forEach((s,i)=>{ if(s>S.scores[b]) b=i; }); S.winner=b; S.log.unshift(nm(S,b)+' thắng!'); S.turnAt=t; return; }
    startRound(S,t); }
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||seat!==S.turn) return false; const H=S.hands[seat], who=nm(S,seat);
    if(S.step==='flip'){ if(a.t!=='flip'&&a.t!=='keep') return false; if(a.t==='flip') H.forEach(c=>c.u=1-c.u);
      S.flipDone++; S.log.unshift(who+(a.t==='flip'?' lật cả tay bài.':' giữ nguyên tay bài.'));
      if(S.flipDone>=S.N){ S.turn=S.first; S.step='act'; S.log.unshift(nm(S,S.first)+' đi trước.'); } else S.turn=(S.turn+1)%S.N; S.turnAt=t; return true; }
    if(a.t==='show'){ const i=a.from,j=a.to; if(!(i>=0&&j>=i&&j<H.length)) return false; const sub=H.slice(i,j+1), k=kindOf(sub);
      const cur=S.table.cards.length?kindOf(S.table.cards):null; if(!k||!beats(k,cur)) return false;
      if(S.table.cards.length){ S.pts[seat]+=S.table.cards.length; }
      S.table={cards:sub.map(c=>({v:c.v,u:c.u})),owner:seat}; H.splice(i,j-i+1);
      S.log.unshift(who+' đánh '+sub.map(val).join(' ')+(k.len>1?(k.type?' (bộ)':' (sảnh)'):'')+'.');
      if(!H.length){ S.turnAt=t; endRound(S,t,who+' hết bài.'); return true; }
      nextTurn(S,t); return true; }
    if(a.t==='scout'){ if(S.step!=='act'||!S.table.cards.length||S.table.owner===seat) return false; const T=S.table.cards;
      if(!(a.end==='L'||a.end==='R')) return false; const pos=a.pos; if(!(pos>=0&&pos<=H.length)) return false;
      const c=a.end==='L'?T[0]:T[T.length-1]; const nc={v:c.v,u:a.flip?1-c.u:c.u};
      if(a.sas){ if(S.sas[seat]) return false; const H2=H.slice(); H2.splice(pos,0,nc); const rest=T.filter(x=>x!==c); if(!shows(H2,rest.length?rest:null).length) return false; }
      if(a.end==='L') T.shift(); else T.pop(); H.splice(pos,0,nc); S.tok[S.table.owner]++;
      S.log.unshift(who+' nhặt 1 lá của '+nm(S,S.table.owner)+'.');
      if(a.sas){ S.sas[seat]=true; S.step='sas'; S.turnAt=t; S.log.unshift(who+' nhặt rồi đánh tiếp.'); return true; }
      nextTurn(S,t); return true; }
    return false; }
  const whoActs=S=>S.phase==='play'?[S.turn]:[];
  const tick=()=>false;
  // ---- máy chơi ----
  function adj(h){ let s=0; for(let i=1;i<h.length;i++){ const d=Math.abs(val(h[i])-val(h[i-1])); if(d===0) s+=1.4; else if(d===1) s+=1.1; } return s; }
  function botAction(S,seat,t){ if(S.phase!=='play'||S.turn!==seat) return null; const H=S.hands[seat], lvl=S.seats[seat].lvl||'med', easy=lvl==='easy';
    if(S.step==='flip'){ const a=adj(H), b=adj(H.map(c=>({v:c.v,u:1-c.u}))); return {t:b>a+0.3&&!easy?'flip':(easy&&Math.random()<.5?'flip':'keep')}; }
    const T=S.table.cards, sh=shows(H,T.length?T:null);
    const canScout=T.length&&S.table.owner!==seat;
    const scoutPlan=()=>{ let best=null,bv=-1e9; ['L','R'].forEach(end=>{ if(T.length===1&&end==='R') return; const c=end==='L'?T[0]:T[T.length-1];
        [false,true].forEach(fl=>{ for(let p=0;p<=H.length;p++){ const nc={v:c.v,u:fl?1-c.u:c.u}, h2=H.slice(); h2.splice(p,0,nc); const v=adj(h2)+Math.random()*(easy?4:.3); if(v>bv){ bv=v; best={t:'scout',end,pos:p,flip:fl}; } } }); }); return best; };
    if(lvl==='hard'){ const a=nghi(S,seat,t,sh,canScout); if(a) return a; }
    if(!sh.length) return canScout?scoutPlan():null;
    if(easy&&canScout&&Math.random()<.35) return scoutPlan();
    let best=null,bv=-1e9; sh.forEach(o=>{ let v=o.k.len*2.6-o.k.val*0.35+(o.k.type?0.6:0)+Math.random()*(easy?3:0.4);
      if(H.length-o.k.len===0) v+=30; if(T.length) v+=T.length*1.2;
      // giữ các lá lẻ: tránh cắt giữa một sảnh dài
      const left=H.slice(0,o.from), right=H.slice(o.to+1); v+=adj(left)+adj(right)-adj(H)*.6;
      if(v>bv){ bv=v; best=o; } });
    // nếu đánh quá nặng mà nhặt được lá hợp thì nhặt
    if(canScout&&!easy&&T.length&&best.k.len===1&&best.k.val>=8&&H.length>6){ const sp=scoutPlan(); if(sp) return sp; }
    return {t:'show',from:best.from,to:best.to}; }
  /* Khó: thử cả nước đánh lẫn nước nhặt, chơi ngầm tới hết vòng, lấy chênh lệch điểm so với cả bàn */
  function nghi(S,seat,t,sh,canScout){ if(typeof Nghi==='undefined') return null; const H=S.hands[seat], T=S.table.cards, ad=h=>adj(h);
    const c1=sh.map(o=>{ const l=H.slice(0,o.from).concat(H.slice(o.to+1)); return {a:{t:'show',from:o.from,to:o.to},v:ad(l)+o.k.len*1.5}; }).sort((x,y)=>y.v-x.v).slice(0,8), c2=[];
    if(canScout) ['L','R'].forEach(end=>{ if(T.length===1&&end==='R') return; const c=end==='L'?T[0]:T[T.length-1]; [false,true].forEach(flip=>{ for(let pos=0;pos<=H.length;pos++){ const h2=H.slice(); h2.splice(pos,0,{v:c.v,u:flip?1-c.u:c.u}); c2.push({a:{t:'scout',end,pos,flip},v:ad(h2)}); } }); });
    c2.sort((x,y)=>y.v-x.v); const sas=S.step==='act'&&!S.sas[seat]?c2.slice(0,2).map(x=>({a:Object.assign({sas:true},x.a)})):[];
    const r0=S.round, sc0=S.scores.slice();
    return Nghi.chon({L:api,S,seat,t,cands:c1.concat(c2.slice(0,4),sas).map(x=>x.a),lan:50,ms:90,toiDa:90,
      giau:(C,s)=>{ Nghi.xaoTay(C.hands,s,[]); C.hands.forEach((h,i)=>{ if(i!==s) h.forEach(c=>{ c.u=Math.random()<.5?0:1; }); }); },
      xong:C=>C.phase==='over'||C.round!==r0,
      diem:C=>{ const d=C.scores.map((x,i)=>x-sc0[i]); return d[seat]-d.reduce((p,q)=>p+q,0)/C.N; }}); }
  function timeoutAction(S,seat,t){ const b=botAction(S,seat,t); if(b) return b; if(S.step==='flip') return {t:'keep'}; const sh=shows(S.hands[seat],S.table.cards.length?S.table.cards:null); return sh.length?{t:'show',from:sh[0].from,to:sh[0].to}:{t:'show',from:0,to:0}; }
  const api={val,kind,kindOf,beats,shows,newGame,apply,whoActs,tick,botAction,timeoutAction};
  return api;
})();
