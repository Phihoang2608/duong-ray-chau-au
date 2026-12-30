/* ===================== BÍ MẬT CỦA NHÀ ĐỘC TÀI (Secret Hitler) — luật, quản trò tự động và máy chơi ===================== */
const SH=(()=>{
  const RN={lib:'Phe Tự Do',fas:'Phe Độc Tài',hit:'Nhà Độc Tài'};
  const isFas=r=>r==='fas'||r==='hit';
  const TM={nominate:90,vote:30,pdisc:75,cdisc:75,veto:30,power:75,show:6};
  const POW={5:[null,null,'peek','exec','exec'],6:[null,null,'peek','exec','exec'],7:[null,'inv','spec','exec','exec'],8:[null,'inv','spec','exec','exec'],9:['inv','inv','spec','exec','exec'],10:['inv','inv','spec','exec','exec']};
  const FASN={5:1,6:1,7:2,8:2,9:3,10:3};
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const nm=(S,i)=>S.seats[i].name;
  const alives=S=>S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0);
  function mix(n){ const r=['hit']; for(let i=0;i<FASN[n];i++) r.push('fas'); while(r.length<n) r.push('lib'); return shuffle(r); }
  function newDeck(){ return shuffle(Array(6).fill('L').concat(Array(11).fill('F'))); }
  function newGame(seats,t){ const N=seats.length;
    const S={gid:Math.random().toString(36).slice(2,8),seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      role:mix(N),alive:seats.map(()=>true),pres:Math.floor(Math.random()*N),base:0,chan:-1,stage:'nominate',deck:newDeck(),disc:[],hand:[],lib:0,fas:0,track:0,lastP:-1,lastC:-1,
      votes:{},vres:null,power:null,inv:[],priv:{},peek:[],nh:[],veto:false,vetoTried:false,hist:[],deadline:0,turnAt:t,phase:'play',winner:-1,winners:[],winTeam:'',why:'',lg:[],pol:[]};
    S.base=S.pres; startNominate(S,t,true); return S; }
  function ensureDeck(S){ if(S.deck.length<3){ S.deck=shuffle(S.deck.concat(S.disc)); S.disc=[]; } }
  function eligible(S){ return alives(S).filter(i=>i!==S.pres&&i!==S.lastC&&!(S.lastP===i&&alives(S).length>5)); }
  function startNominate(S,t,first){ S.stage='nominate'; S.chan=-1; S.votes={}; S.vres=null; S.hand=[]; S.veto=S.fas>=5; S.vetoTried=false; S.power=null; S.turnAt=t; S.deadline=t+TM.nominate*1000;
    S.lg.unshift((first?'Ván bắt đầu. ':'')+nm(S,S.pres)+' là Tổng Thống. Hãy đề cử một Thủ Tướng.'); }
  function nextPres(S,t){ // luân phiên thường: người sống kế tiếp sau "base"
    let i=S.base; for(let k=0;k<S.N;k++){ i=(i+1)%S.N; if(S.alive[i]) break; } S.base=i; S.pres=i; startNominate(S,t); }
  function endGame(S,t,team,why){ S.phase='over'; S.stage='over'; S.winTeam=team; S.why=why; S.turnAt=t;
    S.winners=S.role.map((r,i)=>[r,i]).filter(([r])=>(isFas(r))===(team==='fas')).map(x=>x[1]); S.winner=S.winners[0]; S.lg.unshift(why); }
  function resolveVote(S,t){ const ja=[],nein=[]; alives(S).forEach(i=>(S.votes[i]?ja:nein).push(i)); const ok=ja.length>nein.length;
    S.vres={ok,ja,nein,p:S.pres,c:S.chan}; S.lg.unshift('Kết quả bầu: '+ja.length+' Ja, '+nein.length+' Nein. '+(ok?nm(S,S.chan)+' làm Thủ Tướng.':'Chính phủ bị bác bỏ.'));
    S.stage='vres'; S.turnAt=t; S.deadline=t+TM.show*1000; }
  function afterVres(S,t){ const v=S.vres;
    if(!v.ok){ S.track++; S.lg.unshift('Thanh đếm bầu cử: '+S.track+'/3.'); if(S.track>=3){ chaos(S,t); return; } nextPres(S,t); return; }
    S.lastP=S.pres; S.lastC=S.chan;
    if(S.fas>=3){ if(S.role[S.chan]==='hit'){ endGame(S,t,'fas',nm(S,S.chan)+' là Nhà Độc Tài và vừa được bầu làm Thủ Tướng! Phe Độc Tài thắng.'); return; } if(!S.nh.includes(S.chan)) S.nh.push(S.chan); S.lg.unshift(nm(S,S.chan)+' không phải Nhà Độc Tài.'); }
    ensureDeck(S); S.hand=S.deck.splice(0,3); S.stage='pdisc'; S.turnAt=t; S.deadline=t+TM.pdisc*1000; S.lg.unshift(nm(S,S.pres)+' rút 3 lá luật và bỏ 1 lá.'); }
  function chaos(S,t){ ensureDeck(S); const c=S.deck.shift(); S.track=0; S.lastP=-1; S.lastC=-1; S.lg.unshift('Hỗn loạn! Lá luật trên cùng được ban hành ngay: '+(c==='L'?'Luật Tự Do':'Luật Độc Tài')+'.');
    enact(S,t,c,false); }
  function enact(S,t,c,legal){ S.pol.push(c); if(c==='L') S.lib++; else S.fas++; ensureDeck(S);
    if(S.lib>=5){ endGame(S,t,'lib','Phe Tự Do ban hành đủ 5 Luật Tự Do. Phe Tự Do thắng!'); return; }
    if(S.fas>=6){ endGame(S,t,'fas','Phe Độc Tài ban hành đủ 6 Luật Độc Tài. Phe Độc Tài thắng!'); return; }
    if(c==='F'&&legal){ const p=POW[S.N][S.fas-1]; if(S.fas>=5){ S.veto=true; }
      if(p){ S.power=p; S.stage='power'; S.turnAt=t; S.deadline=t+TM.power*1000; if(p==='peek'){ ensureDeck(S); S.peek=S.deck.slice(0,3); S.priv[S.pres]=(S.priv[S.pres]||[]).concat([{k:'peek',cards:S.peek.slice()}]); S.lg.unshift(nm(S,S.pres)+' được xem lén 3 lá luật trên cùng.'); }
        else S.lg.unshift(nm(S,S.pres)+' nhận quyền lực: '+({inv:'Điều tra phe phái',spec:'Chỉ định Tổng Thống kế tiếp',exec:'Hành quyết một người'})[p]+'.'); return; } }
    nextPres(S,t); }
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||!(seat>=0&&seat<S.N)||!S.alive[seat]) return false;
    if(S.stage==='nominate'){ if(seat!==S.pres||a.t!=='nominate'||!eligible(S).includes(a.to)) return false; S.chan=a.to; S.stage='vote'; S.votes={}; S.turnAt=t; S.deadline=t+TM.vote*1000;
      S.lg.unshift(nm(S,seat)+' đề cử '+nm(S,a.to)+' làm Thủ Tướng. Cả bàn bỏ phiếu Ja hoặc Nein.'); return true; }
    if(S.stage==='vote'){ if(a.t!=='vote'||S.votes[seat]!=null||typeof a.ok!=='boolean') return false; S.votes[seat]=a.ok; if(alives(S).every(i=>S.votes[i]!=null)) resolveVote(S,t); return true; }
    if(S.stage==='pdisc'){ if(seat!==S.pres||a.t!=='disc'||!(a.i>=0&&a.i<3)) return false; const d=S.hand.splice(a.i,1)[0]; S.disc.push(d); S.stage='cdisc'; S.turnAt=t; S.deadline=t+TM.cdisc*1000; S.lg.unshift(nm(S,seat)+' chuyển 2 lá luật cho '+nm(S,S.chan)+'.'); return true; }
    if(S.stage==='cdisc'){ if(seat!==S.chan) return false;
      if(a.t==='veto'){ if(!S.veto||S.vetoTried) return false; S.stage='veto'; S.turnAt=t; S.deadline=t+TM.veto*1000; S.lg.unshift(nm(S,seat)+' đề nghị VETO (phủ quyết) cả 2 lá luật.'); return true; }
      if(a.t!=='disc'||!(a.i>=0&&a.i<2)) return false; const d=S.hand.splice(a.i,1)[0]; S.disc.push(d); const c=S.hand[0]; S.hand=[]; S.hist.push({p:S.pres,c:S.chan,pol:c});
      S.lg.unshift(nm(S,seat)+' ban hành '+(c==='L'?'Luật Tự Do.':'Luật Độc Tài.')); enact(S,t,c,true); return true; }
    if(S.stage==='veto'){ if(seat!==S.pres||a.t!=='veto') return false;
      if(a.ok){ S.disc=S.disc.concat(S.hand); S.hand=[]; S.lg.unshift(nm(S,seat)+' đồng ý Veto. Hai lá luật bị bỏ.'); S.track++; S.lg.unshift('Thanh đếm bầu cử: '+S.track+'/3.'); if(S.track>=3){ chaos(S,t); return true; } nextPres(S,t); return true; }
      S.vetoTried=true; S.stage='cdisc'; S.turnAt=t; S.deadline=t+TM.cdisc*1000; S.lg.unshift(nm(S,seat)+' từ chối Veto. '+nm(S,S.chan)+' bắt buộc ban hành 1 lá.'); return true; }
    if(S.stage==='power'){ if(seat!==S.pres) return false; const p=S.power; const ok=i=>Number.isInteger(i)&&i>=0&&i<S.N&&S.alive[i]&&i!==seat;
      if(p==='peek'){ if(a.t!=='ack') return false; S.peek=[]; nextPres(S,t); return true; }
      if(p==='inv'){ if(a.t!=='inv'||!ok(a.to)||S.inv.includes(a.to)) return false; S.inv.push(a.to); const party=isFas(S.role[a.to])?'fas':'lib'; S.priv[seat]=(S.priv[seat]||[]).concat([{k:'inv',to:a.to,party}]);
        S.lg.unshift(nm(S,seat)+' điều tra '+nm(S,a.to)+' và xem lá phe phái của người đó.'); nextPres(S,t); return true; }
      if(p==='spec'){ if(a.t!=='spec'||!ok(a.to)) return false; S.lg.unshift(nm(S,seat)+' chỉ định '+nm(S,a.to)+' làm Tổng Thống kế tiếp.'); S.pres=a.to; startNominate(S,t); return true; }
      if(p==='exec'){ if(a.t!=='exec'||!ok(a.to)) return false; S.alive[a.to]=false; S.lg.unshift(nm(S,seat)+' hành quyết '+nm(S,a.to)+'.');
        if(S.role[a.to]==='hit'){ endGame(S,t,'lib',nm(S,a.to)+' chính là Nhà Độc Tài và đã bị hành quyết! Phe Tự Do thắng.'); return true; } nextPres(S,t); return true; } }
    return false; }
  function whoActs(S){ if(!S||S.phase!=='play') return [];
    if(S.stage==='nominate'||S.stage==='pdisc'||S.stage==='veto'||S.stage==='power') return [S.pres];
    if(S.stage==='vote') return alives(S).filter(i=>S.votes[i]==null);
    if(S.stage==='cdisc') return [S.chan];
    return []; }
  function tick(S,t){ if(!S||S.phase!=='play'||t<S.deadline) return false;
    if(S.stage==='vres'){ afterVres(S,t); return true; }
    const seats=whoActs(S); let did=false;
    for(const s of seats){ const a=decide(S,s,t,true); if(a&&apply(S,s,a,t)) did=true; if(S.phase!=='play') break; }
    return did; }
  /* ---------- hiểu biết riêng của từng người ---------- */
  function know(S,me){ const r=S.role[me], k={}; // k[i]='fas'|'hit'
    S.role.forEach((x,i)=>{ if(i===me) return;
      if(r==='fas'&&isFas(x)) k[i]=x;
      if(r==='hit'&&S.N<=6&&isFas(x)) k[i]=x; });
    return k; }
  /* ---------- máy chơi ---------- */
  function suspicion(S){ const sc=S.seats.map(()=>0); S.hist.forEach(h=>{ const d=h.pol==='F'?1:-0.7; sc[h.p]+=d*0.6; sc[h.c]+=d; }); S.nh.forEach(i=>sc[i]-=1.5); return sc; }
  function pickLow(S,pool,sc,noise){ return pool.slice().sort((a,b)=>sc[a]-sc[b]+(Math.random()-.5)*noise)[0]; }
  function decide(S,seat,t,force){ if(!S||S.phase!=='play') return null; const lvl=S.seats[seat].lvl||'med', r=S.role[seat], k=know(S,seat), sc=suspicion(S), mine=isFas(r);
    const wait=t<S.turnAt+1300+((seat*733)%2800);
    if(S.stage==='nominate'&&seat===S.pres){ if(!force&&wait) return null; const el=eligible(S); if(!el.length) return null; let to;
      if(mine){ const mates=el.filter(i=>k[i]); const mate=el.filter(i=>k[i]==='fas'); to=(S.fas>=3&&r==='fas'&&el.some(i=>k[i]==='hit')&&Math.random()<.9)?el.find(i=>k[i]==='hit'):(r==='hit'?pickLow(S,el,sc,1.5):(mate.length&&Math.random()<.45?rnd(mate):pickLow(S,el,sc,2))); }
      else to=pickLow(S,el,sc,lvl==='easy'?6:1.2);
      return {t:'nominate',to}; }
    if(S.stage==='vote'&&S.votes[seat]==null){ if(!force&&wait) return null; const P=S.pres,C=S.chan; let ok;
      if(S.track>=2) return {t:'vote',ok:true};
      if(!mine){ ok=(sc[P]+sc[C])<1.9; if(lvl==='easy') ok=Math.random()<.6; if(S.fas>=3&&S.nh.indexOf(C)<0&&sc[C]>0) ok=false; if(seat===P||seat===C) ok=true; if(S.nh.includes(C)) ok=true; if(S.hist.length===0&&Math.random()<.7) ok=true; }
      else { const hitC=S.role[C]==='hit'; if(S.fas>=3&&hitC) ok=true; else if(S.fas>=3&&!hitC&&r!=='hit') ok=k[C]==='fas'&&k[P]==='fas'||Math.random()<.35; else { ok=Math.random()<.65||k[P]||k[C]||seat===P||seat===C; } }
      return {t:'vote',ok:!!ok}; }
    if(S.stage==='pdisc'&&seat===S.pres){ if(!force&&wait) return null; const h=S.hand; let i;
      if(!mine){ i=h.indexOf('F'); if(i<0) i=0; }
      else { const wantF=!(r==='hit'&&S.fas<2&&Math.random()<.6)&&!(S.fas<1&&r==='fas'&&Math.random()<.4);
        if(wantF){ i=h.indexOf('L'); if(i<0) i=0; } else { i=h.indexOf('F'); if(i<0) i=0; } }
      return {t:'disc',i}; }
    if(S.stage==='cdisc'&&seat===S.chan){ if(!force&&wait) return null; const h=S.hand;
      if(S.veto&&!S.vetoTried&&!mine&&h[0]==='F'&&h[1]==='F'&&Math.random()<.8) return {t:'veto'};
      if(S.veto&&!S.vetoTried&&mine&&h[0]==='L'&&h[1]==='L'&&Math.random()<.7) return {t:'veto'};
      let i; if(!mine){ i=h.indexOf('F'); if(i<0) i=0; } else { const wantF=!(r==='hit'&&S.fas<2&&Math.random()<.5); i=h.indexOf(wantF?'L':'F'); if(i<0) i=0; }
      return {t:'disc',i}; }
    if(S.stage==='veto'&&seat===S.pres){ if(!force&&wait) return null; const h=S.hand; const bad=!mine?(h[0]==='F'&&h[1]==='F'):(h.includes('L')&&!h.includes('F')); return {t:'veto',ok:S.track<2&&bad}; }
    if(S.stage==='power'&&seat===S.pres){ if(!force&&wait) return null; const p=S.power; const c=alives(S).filter(i=>i!==seat);
      if(p==='peek') return {t:'ack'};
      if(p==='inv'){ const cc=c.filter(i=>!S.inv.includes(i)); if(!cc.length) return null; return {t:'inv',to:mine?rnd(cc.filter(i=>!k[i])||cc)||rnd(cc):pickMax(cc,sc)}; }
      if(p==='spec'){ const cc=c; return {t:'spec',to:mine?(cc.filter(i=>k[i]==='fas')[0]!==undefined&&Math.random()<.5?cc.filter(i=>k[i]==='fas')[0]:rnd(cc)):pickLow(S,cc,sc,.8)}; }
      if(p==='exec'){ let to; if(!mine){ to=pickMax(c,sc); if(S.fas>=4&&lvl==='hard') to=pickMax(c,sc); } else { const nonmates=c.filter(i=>!k[i]); to=r==='hit'?pickLow(S,nonmates.length?nonmates:c,sc,0):(nonmates.length?pickLow(S,nonmates,sc,1):rnd(c)); if(r==='fas'&&nonmates.length) to=rnd(nonmates); }
        return {t:'exec',to}; } }
    return null; }
  function pickMax(pool,sc){ return pool.slice().sort((a,b)=>sc[b]-sc[a]+(Math.random()-.5)*.8)[0]; }
  const botAction=(S,seat,t)=>decide(S,seat,t,false);
  const timeoutAction=(S,seat,t)=>decide(S,seat,t,true);
  return {RN,isFas,POW,newGame,apply,whoActs,tick,botAction,timeoutAction,know,eligible,alives,TM};
})();
