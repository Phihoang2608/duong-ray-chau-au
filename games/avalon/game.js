/* ===================== HIỆP SĨ BÀN TRÒN (Avalon) — luật, quản trò tự động và máy chơi ===================== */
const AV=(()=>{
  const RN={merlin:'Merlin',percival:'Percival',servant:'Hiệp Sĩ Trung Thành',assassin:'Sát Thủ',morgana:'Morgana',mordred:'Mordred',oberon:'Oberon',minion:'Tay Sai Mordred'};
  const EVIL=['assassin','morgana','mordred','oberon','minion'];
  const isEvil=r=>EVIL.includes(r);
  const TEAM={5:[2,3,2,3,3],6:[2,3,4,3,4],7:[2,3,3,4,4],8:[3,4,4,5,5],9:[3,4,4,5,5],10:[3,4,4,5,5]};
  const EVILN={5:2,6:2,7:3,8:3,9:3,10:4};
  const TM={propose:90,vote:30,quest:30,assassin:120,show:6};
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const need=S=>TEAM[S.N][S.q];
  const failsNeeded=S=>(S.N>=7&&S.q===3)?2:1;
  function mix(n){
    const ev={5:['assassin','morgana'],6:['assassin','morgana'],7:['assassin','morgana','mordred'],8:['assassin','morgana','minion'],9:['assassin','morgana','mordred'],10:['assassin','morgana','mordred','oberon']}[n];
    const g=['merlin','percival']; while(g.length<n-ev.length) g.push('servant');
    return shuffle(g.concat(ev)); }
  function newGame(seats,t){ const N=seats.length;
    const S={gid:Math.random().toString(36).slice(2,8),seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      role:mix(N),leader:Math.floor(Math.random()*N),stage:'propose',q:0,res:[null,null,null,null,null],fl:[0,0,0,0,0],team:[],votes:{},rej:0,plays:{},vres:null,hist:[],
      deadline:0,turnAt:t,phase:'play',winner:-1,winners:[],winTeam:'',lg:[],killed:-1};
    S.deadline=t+TM.propose*1000; S.lg.unshift('Vòng nhiệm vụ 1. '+S.seats[S.leader].name+' là người dẫn đầu, hãy chọn '+need(S)+' người đi làm nhiệm vụ.'); return S; }
  const nm=(S,i)=>S.seats[i].name;
  function endGame(S,t,team){ S.phase='over'; S.stage='over'; S.winTeam=team; S.turnAt=t;
    S.winners=S.role.map((r,i)=>[r,i]).filter(([r])=>(isEvil(r))===(team==='evil')).map(x=>x[1]); S.winner=S.winners[0]; }
  function nextLeader(S){ S.leader=(S.leader+1)%S.N; }
  function startPropose(S,t){ S.stage='propose'; S.team=[]; S.votes={}; S.plays={}; S.turnAt=t; S.deadline=t+TM.propose*1000;
    S.lg.unshift('Vòng '+(S.q+1)+' · '+nm(S,S.leader)+' chọn '+need(S)+' người đi làm nhiệm vụ.'+(S.rej?' (Đã bị từ chối '+S.rej+'/5 lần)':'')); }
  function resolveVote(S,t){ const ap=[],rj=[]; for(let i=0;i<S.N;i++) (S.votes[i]?ap:rj).push(i);
    const ok=ap.length>rj.length; S.vres={ok,ap,rj,leader:S.leader,team:S.team.slice(),q:S.q};
    S.hist.push({q:S.q,leader:S.leader,team:S.team.slice(),ap,rj,ok});
    S.lg.unshift((ok?'Đội được thông qua ':'Đội bị từ chối ')+'('+ap.length+' đồng ý, '+rj.length+' từ chối).');
    S.stage='vres'; S.turnAt=t; S.deadline=t+TM.show*1000; }
  function afterVres(S,t){ if(S.vres.ok){ S.rej=0; S.stage='quest'; S.plays={}; S.turnAt=t; S.deadline=t+TM.quest*1000; S.lg.unshift('Đội lên đường làm nhiệm vụ…'); }
    else { S.rej++; if(S.rej>=5){ S.lg.unshift('Đội bị từ chối 5 lần liên tiếp! Phe Mordred thắng.'); endGame(S,t,'evil'); return; } nextLeader(S); startPropose(S,t); } }
  function resolveQuest(S,t){ const f=S.team.filter(i=>S.plays[i]===false).length, bad=f>=failsNeeded(S);
    S.res[S.q]=!bad; S.fl[S.q]=f; S.lg.unshift('Nhiệm vụ '+(S.q+1)+(bad?' THẤT BẠI':' THÀNH CÔNG')+' ('+f+' lá Thất bại).'); S.stage='qres'; S.turnAt=t; S.deadline=t+TM.show*1000; }
  function afterQres(S,t){ const ok=S.res.filter(x=>x===true).length, bad=S.res.filter(x=>x===false).length;
    if(bad>=3){ S.lg.unshift('3 nhiệm vụ thất bại. Phe Mordred thắng!'); endGame(S,t,'evil'); return; }
    if(ok>=3){ S.stage='assassin'; S.turnAt=t; S.deadline=t+TM.assassin*1000; S.lg.unshift('Phe Chính Nghĩa hoàn thành 3 nhiệm vụ! Nhưng Sát Thủ còn một cơ hội: đoán ra Merlin.'); return; }
    S.q++; nextLeader(S); startPropose(S,t); }
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||!(seat>=0&&seat<S.N)) return false;
    if(S.stage==='propose'){ if(seat!==S.leader||a.t!=='team'||!Array.isArray(a.team)) return false; const tm=[...new Set(a.team.map(Number))];
      if(tm.length!==need(S)||tm.some(i=>!Number.isInteger(i)||i<0||i>=S.N)) return false; S.team=tm.sort((x,y)=>x-y);
      S.lg.unshift(nm(S,seat)+' đề cử: '+S.team.map(i=>nm(S,i)).join(', ')+'. Cả bàn bỏ phiếu.'); S.stage='vote'; S.votes={}; S.turnAt=t; S.deadline=t+TM.vote*1000; return true; }
    if(S.stage==='vote'){ if(a.t!=='vote'||S.votes[seat]!=null||typeof a.ok!=='boolean') return false; S.votes[seat]=a.ok; if(Object.keys(S.votes).length>=S.N) resolveVote(S,t); return true; }
    if(S.stage==='quest'){ if(a.t!=='play'||!S.team.includes(seat)||S.plays[seat]!=null||typeof a.ok!=='boolean') return false;
      if(!a.ok&&!isEvil(S.role[seat])) return false; S.plays[seat]=a.ok; if(S.team.every(i=>S.plays[i]!=null)) resolveQuest(S,t); return true; }
    if(S.stage==='assassin'){ if(a.t!=='kill'||S.role[seat]!=='assassin'||!Number.isInteger(a.to)||a.to<0||a.to>=S.N||a.to===seat) return false;
      S.killed=a.to; const hit=S.role[a.to]==='merlin'; S.lg.unshift(nm(S,seat)+' chọn ám sát '+nm(S,a.to)+(hit?' — đó chính là Merlin! Phe Mordred thắng.':' — không phải Merlin. Phe Chính Nghĩa thắng!')); endGame(S,t,hit?'evil':'good'); return true; }
    return false; }
  function whoActs(S){ if(!S||S.phase!=='play') return [];
    if(S.stage==='propose') return [S.leader];
    if(S.stage==='vote') return S.seats.map((p,i)=>i).filter(i=>S.votes[i]==null);
    if(S.stage==='quest') return S.team.filter(i=>S.plays[i]==null);
    if(S.stage==='assassin') return [S.role.indexOf('assassin')];
    return []; }
  function tick(S,t){ if(!S||S.phase!=='play'||t<S.deadline) return false;
    if(S.stage==='vres'){ afterVres(S,t); return true; }
    if(S.stage==='qres'){ afterQres(S,t); return true; }
    if(S.stage==='propose'){ const a=autoTeam(S); return apply(S,S.leader,{t:'team',team:a},t); }
    if(S.stage==='vote'){ for(let i=0;i<S.N;i++) if(S.votes[i]==null) S.votes[i]=true; resolveVote(S,t); return true; }
    if(S.stage==='quest'){ S.team.forEach(i=>{ if(S.plays[i]==null) S.plays[i]=true; }); resolveQuest(S,t); return true; }
    if(S.stage==='assassin'){ const c=S.role.map((r,i)=>i).filter(i=>!isEvil(S.role[i])); return apply(S,S.role.indexOf('assassin'),{t:'kill',to:rnd(c)},t); }
    return false; }
  /* ---------- thông tin mỗi người biết ---------- */
  function know(S,me){ const r=S.role[me], k={}; // k[i] = nhãn
    S.role.forEach((x,i)=>{ if(i===me) return;
      if(r==='merlin'&&isEvil(x)&&x!=='mordred') k[i]='evil';
      if(r==='percival'&&(x==='merlin'||x==='morgana')) k[i]='mm';
      if(isEvil(r)&&r!=='oberon'&&isEvil(x)&&x!=='oberon') k[i]='evil'; });
    return k; }
  /* ---------- máy chơi ---------- */
  const lvlOf=(S,i)=>S.seats[i].lvl||'med';
  function autoTeam(S){ const n=need(S), all=S.seats.map((p,i)=>i), l=S.leader; const r=S.role[l], k=know(S,l);
    let pool=shuffle(all.slice()); let team=[];
    if(!isEvil(r)){ const bad=pool.filter(i=>k[i]==='evil'); pool=pool.filter(i=>!bad.includes(i)); const sc=suspicion(S,l); pool.sort((a,b)=>sc[a]-sc[b]+(Math.random()-.5)*.6); if(r==='percival') pool.sort((a,b)=>(k[a]==='mm'?1:0)-(k[b]==='mm'?1:0)); }
    team=[l].concat(pool.filter(i=>i!==l)); if(isEvil(r)&&r!=='oberon'){ const mates=all.filter(i=>i!==l&&k[i]==='evil'); if(mates.length&&Math.random()<.6){ team=[l,rnd(mates)].concat(pool.filter(i=>i!==l)); } }
    team=[...new Set(team)].slice(0,n); if(team.length<n) all.forEach(i=>{ if(team.length<n&&!team.includes(i)) team.push(i); }); return team; }
  function suspicion(S,me){ // điểm nghi ngờ mỗi người (cao = đáng ngờ), dựa vào các đội đã thất bại
    const sc=S.seats.map(()=>0);
    S.hist.forEach(h=>{ if(!h.ok) return; const q=S.res[h.q]; if(q===false){ const w=S.fl[h.q]/Math.max(1,h.team.length); h.team.forEach(i=>sc[i]+=w*3.2); } else if(q===true){ h.team.forEach(i=>sc[i]-=0.4); } });
    return sc; }
  function decide(S,seat,t,force){ if(!S||S.phase!=='play') return null; const lvl=lvlOf(S,seat), r=S.role[seat], ev=isEvil(r), k=know(S,seat);
    const wait=t<S.turnAt+1200+((seat*811)%2600);
    if(S.stage==='propose'&&seat===S.leader){ if(!force&&wait) return null; return {t:'team',team:autoTeam(S)}; }
    if(S.stage==='vote'&&S.votes[seat]==null){ if(!force&&wait) return null;
      const team=S.team, bad=team.filter(i=>k[i]==='evil'), inTeam=team.includes(seat), lead=S.leader===seat;
      if(S.rej>=4) return {t:'vote',ok:!ev?true:true};
      if(lvl==='easy') return {t:'vote',ok:Math.random()<.65};
      let ok;
      if(!ev){ const sc=suspicion(S,seat); const worst=Math.max(...team.filter(i=>i!==seat).map(i=>sc[i]),-9); ok=true;
        if(r==='merlin') ok=bad.length===0; else { if(inTeam) ok=worst<1.4||Math.random()<.6; else ok=worst<.7||Math.random()<.25; if(r==='percival'&&team.some(i=>k[i]==='mm')&&!inTeam) ok=Math.random()<.5; }
        if(S.q===0&&S.rej===0&&lvl!=='hard'&&Math.random()<.35) ok=true;
      } else { const mates=team.filter(i=>i!==seat&&(k[i]==='evil'||isEvil(S.role[i])&&false)).length; const evilIn=team.some(i=>isEvil(S.role[i])&&(i===seat||k[i]==='evil'));
        const wins=S.res.filter(x=>x===true).length, losses=S.res.filter(x=>x===false).length;
        ok=evilIn||lead; if(!evilIn&&wins>=2&&Math.random()<.2) ok=true; if(!evilIn&&Math.random()<.15) ok=true; if(evilIn&&Math.random()<.1&&lvl!=='hard') ok=false; }
      return {t:'vote',ok}; }
    if(S.stage==='quest'&&S.team.includes(seat)&&S.plays[seat]==null){ if(!force&&wait) return null; if(!ev) return {t:'play',ok:true};
      const wins=S.res.filter(x=>x===true).length, losses=S.res.filter(x=>x===false).length, nev=S.team.filter(i=>isEvil(S.role[i])).length;
      let p=.5; if(S.q===0) p=lvl==='hard'?.15:.3; if(wins>=2||losses>=2) p=1; if(failsNeeded(S)===2&&nev<2) p=.2; if(lvl==='easy') p=.5;
      return {t:'play',ok:!(Math.random()<p)}; }
    if(S.stage==='assassin'&&r==='assassin'){ if(!force&&wait) return null; const all=S.seats.map((p,i)=>i).filter(i=>!isEvil(S.role[i]));
      const sc=all.map(i=>{ let v=1; S.hist.forEach(h=>{ const bad=h.team.some(x=>isEvil(S.role[x])); const vote=h.ap.includes(i); if(bad&&!vote) v+=1.2; if(!bad&&vote) v+=.5; if(bad&&vote) v-=.8; }); if(k[i]==='mm'&&false) v+=0; return Math.max(.1,v); });
      let s=0; sc.forEach(x=>s+=x); let x=Math.random()*s; for(let j=0;j<all.length;j++){ x-=sc[j]; if(x<=0) return {t:'kill',to:all[j]}; } return {t:'kill',to:rnd(all)}; }
    return null; }
  const botAction=(S,seat,t)=>decide(S,seat,t,false);
  const timeoutAction=(S,seat,t)=>decide(S,seat,t,true);
  return {RN,EVIL,isEvil,TEAM,newGame,apply,whoActs,tick,botAction,timeoutAction,know,need,failsNeeded,TM};
})();
