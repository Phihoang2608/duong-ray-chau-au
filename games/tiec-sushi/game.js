/* ===================== TIỆC SUSHI CHUYỀN TAY — LUẬT CHƠI & MÁY ===================== */
const TS_KINDS={
  ne:{n:'Nigiri Trứng',g:'nig',v:1},ns:{n:'Nigiri Cá Hồi',g:'nig',v:2},nm:{n:'Nigiri Mực',g:'nig',v:3},wa:{n:'Mù Tạt',g:'wa'},
  mk1:{n:'Cuốn Rong Biển 1',g:'mk',v:1},mk2:{n:'Cuốn Rong Biển 2',g:'mk',v:2},mk3:{n:'Cuốn Rong Biển 3',g:'mk',v:3},
  tp:{n:'Tempura',g:'tp'},ss:{n:'Sashimi',g:'ss'},gy:{n:'Há Cảo',g:'gy'},ms:{n:'Súp Miso',g:'ms'},tf:{n:'Đậu Hũ',g:'tf'},
  ch:{n:'Đôi Đũa',g:'ch'},pd:{n:'Bánh Flan',g:'pd'}};
const TS_GROUP_NAME={nig:'Nigiri',wa:'Mù Tạt',mk:'Cuốn Rong Biển',tp:'Tempura',ss:'Sashimi',gy:'Há Cảo',ms:'Súp Miso',tf:'Đậu Hũ',ch:'Đôi Đũa',pd:'Bánh Flan'};
const TS_OPT=['mk','tp','ss','gy','ms','tf'];            // 6 món tuỳ chọn, mỗi ván chọn 4
const TS_SHARE={ne:5,ns:10,nm:5,wa:6,ch:4,mk1:6,mk2:12,mk3:8,tp:14,ss:14,gy:14,ms:10,tf:10};
const TS_HAND={2:10,3:9,4:8,5:7};
const TS_ORDER=['ne','ns','nm','wa','mk1','mk2','mk3','tp','ss','gy','ms','tf','ch','pd'];
const TS=(()=>{
  const K=TS_KINDS, rnd=n=>Math.floor(Math.random()*n);
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const grp=k=>K[k].g;
  const nm=(S,i)=>S.seats[i].name;
  const ev=(S,o)=>{ S.evN=(S.evN||0)+1; S.ev=Object.assign({n:S.evN},o); };

  /* ---- bộ bài mỗi vòng: đúng số lá cần phát ---- */
  function menuKinds(menu){ const out=['ne','ns','nm','wa','ch']; menu.forEach(g=>{ if(g==='mk') out.push('mk1','mk2','mk3'); else out.push(g); }); return out; }
  function buildDeck(S){ const n=S.seats.length, need=n*TS_HAND[n], pc=n<=3?2:3, pool=[];
    menuKinds(S.menu).forEach(k=>{ for(let i=0;i<TS_SHARE[k];i++) pool.push(k); });
    shuffle(pool); const d=pool.slice(0,need-pc); for(let i=0;i<pc;i++) d.push('pd'); return shuffle(d); }

  /* ---- tính điểm một vòng cho tất cả người chơi ---- */
  function scoreOne(table){ // không gồm cuốn rong biển (so sánh giữa người chơi)
    const b={nig:0,tp:0,ss:0,gy:0,ms:0,tf:0}; let wa=0, tpN=0, ssN=0, gyN=0, tfN=0, msN=0;
    table.forEach(k=>{ const g=grp(k);
      if(g==='wa') wa++;
      else if(g==='nig'){ b.nig+=K[k].v*(wa>0?3:1); if(wa>0) wa--; }
      else if(g==='tp') tpN++; else if(g==='ss') ssN++; else if(g==='gy') gyN++; else if(g==='tf') tfN++; else if(g==='ms') msN++; });
    b.tp=Math.floor(tpN/2)*5; b.ss=Math.floor(ssN/3)*10; b.gy=[0,1,3,6,10,15][Math.min(5,gyN)]; b.ms=msN*3; b.tf=tfN===0?0:tfN===1?2:tfN===2?6:0;
    return b; }
  function makiIcons(table){ return table.reduce((a,k)=>a+(grp(k)==='mk'?K[k].v:0),0); }
  function scoreRound(S){ const n=S.seats.length, rows=S.P.map((p,i)=>({seat:i,b:scoreOne(p.table),icons:makiIcons(p.table),table:p.table.slice()}));
    const ic=rows.map(r=>r.icons), mx=Math.max(...ic); rows.forEach(r=>r.b.mk=0);
    if(mx>0){ const top=rows.filter(r=>r.icons===mx); top.forEach(r=>r.b.mk=Math.floor(6/top.length));
      if(top.length===1){ const rest=rows.filter(r=>r.icons<mx), m2=Math.max(0,...rest.map(r=>r.icons)); if(m2>0){ const sec=rest.filter(r=>r.icons===m2); sec.forEach(r=>r.b.mk=Math.floor(3/sec.length)); } } }
    rows.forEach(r=>{ r.gain=r.b.nig+r.b.mk+r.b.tp+r.b.ss+r.b.gy+r.b.ms+r.b.tf; }); return rows; }
  function scoreNow(table){ const b=scoreOne(table); return b.nig+b.tp+b.ss+b.gy+b.ms+b.tf; }   // điểm chưa gồm cuốn rong biển

  /* ---- vòng / ván ---- */
  function startRound(S,t){ const n=S.seats.length; S.round++; const deck=buildDeck(S), hs=TS_HAND[n];
    S.P.forEach((p,i)=>{ p.hand=deck.slice(i*hs,(i+1)*hs); p.table=[]; p.pick=null; });
    S.step='pick'; S.rres=null; S.turnAt=t; S.tn=1; S.log.unshift('🍣 Vòng '+S.round+' bắt đầu — mỗi người '+hs+' lá.'); ev(S,{k:'newround'}); }
  function newGame(seats,t,prev){ const n=seats.length;
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map(()=>({hand:[],table:[],pts:0,pud:0,rd:[],pick:null})), menu:shuffle(TS_OPT.slice()).slice(0,4), round:0, phase:'play', step:'pick', winner:-1,
      rres:null, log:[], evN:0, ev:null, turnAt:t, tn:1, hist:[]};
    S.menu.sort((a,b)=>TS_OPT.indexOf(a)-TS_OPT.indexOf(b));
    S.log.unshift('Thực đơn hôm nay: Nigiri, Mù Tạt, Đôi Đũa, Bánh Flan + '+S.menu.map(g=>TS_GROUP_NAME[g]).join(', ')+'.');
    startRound(S,t); return S; }

  function allPicked(S){ return S.P.every(p=>p.pick!==null); }
  function reveal(S,t){ const n=S.seats.length, played=[]; let miso=0;
    S.P.forEach((p,i)=>{ const idx=p.pick.slice().sort((a,b)=>b-a), cards=p.pick.map(j=>p.hand[j]); idx.forEach(j=>p.hand.splice(j,1));
      if(cards.length===2){ const c=p.table.indexOf('ch'); if(c>=0){ p.table.splice(c,1); p.hand.push('ch'); } }
      played.push(cards); miso+=cards.filter(k=>k==='ms').length; });
    const cancel=miso>1;
    S.P.forEach((p,i)=>{ played[i].forEach(k=>{ if(k==='ms'&&cancel) return; p.table.push(k); }); p.pick=null; });
    S.log.unshift('Lật bài: '+S.seats.map((s,i)=>s.name+' → '+played[i].map(k=>K[k].n).join(' + ')).join(' · ')+(cancel?' (Súp Miso trùng lượt nên bị bỏ)':''));
    ev(S,{k:'reveal',played,cancel,tn:S.tn});
    if(S.P.every(p=>p.hand.length===0)){ endRound(S,t); return; }
    const hs=S.P.map(p=>p.hand); S.P.forEach((p,i)=>{ p.hand=hs[(i-1+n)%n]; }); S.tn++; S.turnAt=t; }
  function endRound(S,t){ const rows=scoreRound(S), n=S.seats.length;
    rows.forEach(r=>{ const p=S.P[r.seat]; p.pts+=r.gain; p.rd.push(r.gain); const pd=p.table.filter(k=>k==='pd').length; p.pud+=pd; r.pd=pd; });
    S.rres={round:S.round,rows,final:S.round>=3,pud:null}; S.step='roundover'; S.turnAt=t;
    S.log.unshift('Hết vòng '+S.round+': '+rows.map(r=>S.seats[r.seat].name+' +'+r.gain).join(' · '));
    ev(S,{k:'round',round:S.round,gains:rows.map(r=>r.gain)});
    if(S.round>=3) finishGame(S,t); }
  function finishGame(S,t){ const n=S.seats.length, pd=S.P.map(p=>p.pud), mx=Math.max(...pd), mn=Math.min(...pd), pudGain=pd.map(()=>0);
    if(mx>mn||false){ const top=pd.map((v,i)=>v===mx?i:-1).filter(i=>i>=0); top.forEach(i=>pudGain[i]+=Math.floor(6/top.length));
      if(n>2){ const low=pd.map((v,i)=>v===mn?i:-1).filter(i=>i>=0); low.forEach(i=>pudGain[i]-=Math.floor(6/low.length)); } }
    S.P.forEach((p,i)=>{ p.pts+=pudGain[i]; }); S.rres.pud={counts:pd,gain:pudGain};
    let best=-1e9,w=0; S.P.forEach((p,i)=>{ const key=p.pts*100+p.pud; if(key>best){ best=key; w=i; } });
    S.winner=w; S.phase='over'; S.log.unshift('🏆 '+nm(S,w)+' thắng với '+S.P[w].pts+' điểm!'); ev(S,{k:'over',seat:w}); }

  function apply(S,seat,a,t){ if(!S||!a) return false;
    if(a.t==='next'){ if(S.phase!=='play'||S.step!=='roundover') return false; S.rres=null; startRound(S,t); return true; }
    if(a.t==='pick'){ if(S.phase!=='play'||S.step!=='pick') return false; const p=S.P[seat]; if(!p||p.pick!==null) return false;
      const i=+a.i; if(!(i>=0&&i<p.hand.length)) return false; let pick=[i];
      if(a.j!=null){ const j=+a.j; if(!(j>=0&&j<p.hand.length&&j!==i)||p.table.indexOf('ch')<0) return false; pick=[i,j]; }
      p.pick=pick; ev(S,{k:'pick',seat}); if(allPicked(S)) reveal(S,t); return true; }
    return false; }
  function tick(S,t){ if(S.phase==='play'&&S.step==='roundover'&&t-S.turnAt>30000){ S.rres=null; startRound(S,t); return true; } return false; }
  function whoActs(S){ if(S.phase!=='play'||S.step!=='pick') return []; return S.P.map((p,i)=>p.pick===null?i:-1).filter(i=>i>=0); }

  /* ---- máy ---- */
  // giá trị của lá k khi bàn đang có `table` (cộng thêm kỳ vọng nếu chưa đủ bộ)
  function cardVal(S,seat,k,table,hand,lvl){ const g=grp(k), cnt=g2=>table.filter(x=>grp(x)===g2).length;
    const base=scoreNow(table), after=scoreNow(table.concat([k])); let v=after-base;
    if(lvl==='med') return v+(g==='mk'?K[k].v*1.4:g==='wa'?1.5:0)+Math.random()*1.2;
    const left=hand.length-1;                                   // số lượt còn lại sau lá này
    const nigLeft=hand.filter(x=>grp(x)==='nig').length;
    if(g==='mk'){ const mine=makiIcons(table), best=Math.max(0,...S.P.map((p,i)=>i===seat?0:makiIcons(p.table))); v+=K[k].v*(mine+K[k].v>=best?2.1:1.1); }
    else if(g==='wa'){ const open=table.filter(x=>grp(x)==='wa').length-table.filter(x=>grp(x)==='nig').length; v+=open>=1?0.5:(nigLeft>0&&left>0?3.2:0.6); }
    else if(g==='tp'){ if(cnt('tp')%2===0) v+=left>0?2.4:0; }
    else if(g==='ss'){ const c=cnt('ss')%3; v+=c===0?(left>=2?1.9:0):c===1?(left>=1?4.3:0):0; }
    else if(g==='gy'){ v+=0.4; }
    else if(g==='tf'){ const c=cnt('tf'); if(c===0) v+=0.4; if(c>=2) v-=2; }
    else if(g==='ms'){ v+=0.2; }
    else if(g==='ch'){ v+=left>=3?2.6:0.3; }
    else if(g==='pd'){ const mine=S.P[seat].pud, best=Math.max(...S.P.map(p=>p.pud)); v+=mine>=best?2.4:1.6; }
    else if(g==='nig'){ const open=table.filter(x=>grp(x)==='wa').length-table.filter(x=>grp(x)==='nig').length; if(open>0) v+=0; else v+=K[k].v>=3?0.3:0; }
    return v; }
  function botAction(S,seat,t){ if(S.phase!=='play'||S.step!=='pick'||S.P[seat].pick!==null) return null; const p=S.P[seat], lvl=S.seats[seat].lvl||'med';
    if(lvl==='easy') return {t:'pick',i:rnd(p.hand.length)};
    const vals=p.hand.map((k,i)=>({i,v:cardVal(S,seat,k,p.table,p.hand,lvl)})).sort((a,b)=>b.v-a.v);
    if(lvl==='hard'&&p.table.indexOf('ch')>=0&&p.hand.length>=3&&vals[1]&&vals[0].v>=2&&vals[1].v>=2.2){
      // dùng đôi đũa khi cả hai lá đều đáng lấy (lá thứ hai tính lại sau lá đầu)
      const t2=p.table.concat([p.hand[vals[0].i]]); const rest=p.hand.filter((_,i)=>i!==vals[0].i);
      const v2=rest.map((k,i)=>({k,v:cardVal(S,seat,k,t2,rest,lvl)})).sort((a,b)=>b.v-a.v)[0];
      if(v2&&v2.v>=2.2){ const j=p.hand.findIndex((k,i)=>i!==vals[0].i&&k===v2.k); if(j>=0) return {t:'pick',i:vals[0].i,j}; } }
    return {t:'pick',i:vals[0].i}; }
  function timeoutAction(S,seat,t){ const p=S.P[seat]; if(!p||p.pick!==null) return null; return botAction({...S,seats:S.seats.map((s,i)=>i===seat?{...s,lvl:'med'}:s)},seat,t)||{t:'pick',i:0}; }
  return {K,newGame,apply,tick,whoActs,botAction,timeoutAction,scoreRound,scoreNow,scoreOne,makiIcons,grp,startRound};
})();
if(typeof module!=='undefined') module.exports={TS,TS_KINDS,TS_HAND};
