/* ===================== MA SÓI — luật, quản trò tự động và máy chơi ===================== */
const WW=(()=>{
  const RN={wolf:'Ma Sói',seer:'Tiên Tri',guard:'Bảo Vệ',witch:'Phù Thủy',hunter:'Thợ Săn',vill:'Dân Làng'};
  const TM={wolf:30,seer:20,guard:20,witch:25,hunter:25,vote:40};   // giây
  const STEPS=['wolf','seer','guard','witch'];
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const nm=(S,i)=>S.seats[i].name;
  const alives=S=>S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0);
  const wolvesAlive=S=>alives(S).filter(i=>S.role[i]==='wolf');
  function mix(n){ const r=Array(Math.max(1,Math.floor(n/3))).fill('wolf'); r.push('seer','guard'); if(n>=7) r.push('witch'); if(n>=8) r.push('hunter'); while(r.length<n) r.push('vill'); return shuffle(r); }
  const holder=(S,role)=>S.role.findIndex((r,i)=>r===role&&S.alive[i]);

  function newGame(seats,t){ const N=seats.length;
    const S={gid:Math.random().toString(36).slice(2,8),seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      role:mix(N),alive:seats.map(()=>true),night:1,stage:'night',step:'wolf',skip:false,deadline:0,nt:null,lastGuard:-1,heal:true,poi:true,
      seerLog:[],ready:{},votes:{},vres:null,hunt:-1,after:'',hDone:false,out:{},phase:'play',winner:-1,winners:[],winTeam:'',lg:[],turnAt:t};
    startNight(S,t); return S; }
  function startNight(S,t){ S.stage='night'; S.nt={wv:{},done:{},victim:-1,guard:-1,healed:false,poison:-1,plan:-1}; S.lg.unshift('Đêm '+S.night+' buông xuống, cả làng đi ngủ.'); setStep(S,'wolf',t); }
  function setStep(S,step,t){ S.step=step; S.turnAt=t; const has=step==='wolf'?wolvesAlive(S).length>0:holder(S,step)>=0; S.skip=!has;
    S.deadline=t+(has?TM[step]*1000:3000+Math.floor(Math.random()*3000)); }
  function nextStep(S,t){ const k=STEPS.indexOf(S.step); if(k<STEPS.length-1) setStep(S,STEPS[k+1],t); else resolveNight(S,t); }
  function endWolf(S,t){ const cnt={}; Object.values(S.nt.wv).forEach(v=>cnt[v]=(cnt[v]||0)+1); let best=0; Object.values(cnt).forEach(c=>best=Math.max(best,c));
    let pool=Object.keys(cnt).filter(k=>cnt[k]===best).map(Number);
    if(!pool.length) pool=alives(S).filter(i=>S.role[i]!=='wolf');
    S.nt.victim=pool.length?rnd(pool):-1; nextStep(S,t); }
  function kill(S,i,how){ S.alive[i]=false; S.out[i]={n:S.night,how}; }
  function resolveNight(S,t){ const dead=[], v=S.nt.victim;
    if(v>=0&&!S.nt.healed&&S.nt.guard!==v) dead.push([v,'wolf']);
    if(S.nt.poison>=0&&!dead.some(d=>d[0]===S.nt.poison)) dead.push([S.nt.poison,'poison']);
    dead.forEach(([s,h])=>kill(S,s,h));
    S.lg.unshift(dead.length?'Trời sáng. Đêm qua '+dead.map(d=>nm(S,d[0])).join(' và ')+' đã chết.':'Trời sáng. Đêm qua cả làng bình yên, không ai chết.');
    afterDeaths(S,t,'talk'); }
  function afterDeaths(S,t,next){ const h=S.role.indexOf('hunter');
    if(h>=0&&!S.alive[h]&&!S.hDone&&alives(S).length){ S.hDone=true; S.stage='hunter'; S.hunt=h; S.after=next; S.step=''; S.turnAt=t; S.deadline=t+TM.hunter*1000;
      S.lg.unshift(nm(S,h)+' là Thợ Săn! Trước khi gục xuống, anh ta giương súng lên…'); return; }
    proceed(S,t,next); }
  function checkWin(S){ const w=wolvesAlive(S).length, o=alives(S).length-w; if(w===0) return 'village'; if(w>=o) return 'wolf'; return null; }
  function proceed(S,t,next){ const team=checkWin(S); if(team){ endGame(S,t,team); return; }
    if(next==='talk') startTalk(S,t); else { S.night++; startNight(S,t); } }
  function startTalk(S,t){ S.stage='talk'; S.step=''; S.ready={}; S.votes={}; S.turnAt=t; S.deadline=t+Math.min(150,40+alives(S).length*12)*1000; }
  function startVote(S,t){ S.stage='vote'; S.votes={}; S.turnAt=t; S.deadline=t+TM.vote*1000; S.lg.unshift('Đến giờ bỏ phiếu treo cổ.'); }
  function resolveVote(S,t){ const cnt={}, rows=[]; alives(S).forEach(i=>{ const v=S.votes[i]; rows.push({from:i,to:v==null?-1:v}); if(v>=0) cnt[v]=(cnt[v]||0)+1; });
    let best=0; Object.values(cnt).forEach(c=>best=Math.max(best,c)); const top=Object.keys(cnt).filter(k=>cnt[k]===best).map(Number);
    S.vres={d:S.night,rows};
    const det=rows.filter(r=>r.to>=0).map(r=>nm(S,r.from)+'→'+nm(S,r.to)).join(', ');
    if(det) S.lg.unshift('Phiếu: '+det+'.');
    if(best>0&&top.length===1){ const x=top[0]; kill(S,x,'vote'); S.lg.unshift(nm(S,x)+' bị dân làng treo cổ với '+best+' phiếu.'); afterDeaths(S,t,'night'); }
    else { S.lg.unshift(best>0?'Hòa phiếu, không ai bị treo cổ.':'Không ai bị treo cổ.'); proceed(S,t,'night'); } }
  function endGame(S,t,team){ S.phase='over'; S.stage='over'; S.winTeam=team;
    S.winners=S.role.map((r,i)=>[r,i]).filter(([r])=>(r==='wolf')===(team==='wolf')).map(x=>x[1]); S.winner=S.winners[0]; S.turnAt=t;
    S.lg.unshift(team==='wolf'?'Ma Sói thắng! Cả làng đã bị bầy sói chiếm.':'Dân làng thắng! Bầy Ma Sói đã bị diệt.'); }

  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||!(seat>=0&&seat<S.N)) return false;
    if(!S.alive[seat]&&!(S.stage==='hunter'&&seat===S.hunt)) return false;
    const role=S.role[seat], ok=i=>Number.isInteger(i)&&i>=0&&i<S.N&&S.alive[i];
    if(S.stage==='night'){ if(S.skip||S.nt.done[seat]) return false;
      if(S.step==='wolf'&&role==='wolf'&&a.t==='kill'){ if(!ok(a.to)||S.role[a.to]==='wolf') return false; S.nt.wv[seat]=a.to; S.nt.done[seat]=1;
        if(wolvesAlive(S).every(w=>S.nt.wv[w]!=null)) endWolf(S,t); return true; }
      if(S.step==='seer'&&role==='seer'&&a.t==='see'){ if(!ok(a.to)||a.to===seat) return false; S.seerLog.push({n:S.night,to:a.to,wolf:S.role[a.to]==='wolf'}); S.nt.done[seat]=1; nextStep(S,t); return true; }
      if(S.step==='guard'&&role==='guard'){ if(a.t==='skip'){ S.lastGuard=-1; S.nt.done[seat]=1; nextStep(S,t); return true; }
        if(a.t!=='guard'||!ok(a.to)||a.to===S.lastGuard) return false; S.nt.guard=a.to; S.lastGuard=a.to; S.nt.done[seat]=1; nextStep(S,t); return true; }
      if(S.step==='witch'&&role==='witch'){
        if(a.t==='skip'){ S.nt.done[seat]=1; nextStep(S,t); return true; }
        if(a.t==='heal'){ if(!S.heal||S.nt.victim<0) return false; S.heal=false; S.nt.healed=true; S.nt.done[seat]=1; nextStep(S,t); return true; }
        if(a.t==='poison'){ if(!S.poi||!ok(a.to)||a.to===seat) return false; S.poi=false; S.nt.poison=a.to; S.nt.done[seat]=1; nextStep(S,t); return true; } }
      return false; }
    if(S.stage==='talk'){ if(a.t!=='ready'||S.ready[seat]) return false; S.ready[seat]=true; if(alives(S).every(i=>S.ready[i])) startVote(S,t); return true; }
    if(S.stage==='vote'){ if(a.t!=='vote'||S.votes[seat]!=null) return false; const to=a.to; if(to!==-1&&(!ok(to)||to===seat)) return false;
      S.votes[seat]=to; if(alives(S).every(i=>S.votes[i]!=null)) resolveVote(S,t); return true; }
    if(S.stage==='hunter'){ if(seat!==S.hunt||a.t!=='shoot'||!ok(a.to)) return false; shoot(S,t,a.to); return true; }
    return false; }
  function shoot(S,t,to){ kill(S,to,'hunter'); S.lg.unshift(nm(S,S.hunt)+' bắn hạ '+nm(S,to)+'.'); const nx=S.after; S.hunt=-1; proceed(S,t,nx); }

  function whoActs(S){ if(!S||S.phase!=='play') return [];
    if(S.stage==='night'){ if(S.skip) return []; const al=alives(S);
      if(S.step==='wolf') return al.filter(i=>S.role[i]==='wolf'&&S.nt.wv[i]==null);
      const r=al.filter(i=>S.role[i]===S.step&&!S.nt.done[i]); return r; }
    if(S.stage==='talk') return alives(S).filter(i=>!S.ready[i]);
    if(S.stage==='vote') return alives(S).filter(i=>S.votes[i]==null);
    if(S.stage==='hunter') return [S.hunt];
    return []; }

  function tick(S,t){ if(!S||S.phase!=='play'||t<S.deadline) return false;
    if(S.stage==='night'){ if(!S.skip&&S.step==='wolf') endWolf(S,t); else { if(!S.skip&&S.step==='guard') S.lastGuard=-1; nextStep(S,t); } return true; }
    if(S.stage==='talk'){ startVote(S,t); return true; }
    if(S.stage==='vote'){ alives(S).forEach(i=>{ if(S.votes[i]==null) S.votes[i]=-1; }); resolveVote(S,t); return true; }
    if(S.stage==='hunter'){ const c=alives(S); if(c.length) shoot(S,t,rnd(c)); else { const nx=S.after; S.hunt=-1; proceed(S,t,nx); } return true; }
    return false; }

  /* ---------- máy chơi ---------- */
  function pickW(items,w){ let s=0; w.forEach(x=>s+=x); if(s<=0) return rnd(items); let r=Math.random()*s; for(let i=0;i<items.length;i++){ r-=w[i]; if(r<=0) return items[i]; } return items[items.length-1]; }
  const votedMe=(S,c,me)=>S.vres&&S.vres.rows.some(r=>r.from===c&&r.to===me);
  function decide(S,seat,t,force){ if(!S||S.phase!=='play') return null; const lvl=S.seats[seat].lvl||'med', role=S.role[seat], al=alives(S);
    const wait=t<S.turnAt+1300+((seat*733)%3600);
    if(S.stage==='night'){ if(S.skip||S.nt.done[seat]||(!force&&wait)) return null;
      if(S.step==='wolf'&&role==='wolf'){ const c=al.filter(i=>S.role[i]!=='wolf'); if(!c.length) return null;
        let p=S.nt.plan; if(!(p>=0&&S.alive[p])){ p=pickW(c,c.map(x=>lvl!=='easy'&&votedMe(S,x,seat)?3:1)); S.nt.plan=p; } return {t:'kill',to:p}; }
      if(S.step==='seer'&&role==='seer'){ const seen=S.seerLog.map(x=>x.to), c=al.filter(i=>i!==seat&&!seen.includes(i)); return c.length?{t:'see',to:rnd(c)}:{t:'see',to:rnd(al.filter(i=>i!==seat))}; }
      if(S.step==='guard'&&role==='guard'){ const c=al.filter(i=>i!==S.lastGuard); return c.length&&Math.random()<.9?{t:'guard',to:rnd(c)}:{t:'skip'}; }
      if(S.step==='witch'&&role==='witch'){ const v=S.nt.victim;
        if(S.heal&&v>=0&&Math.random()<(lvl==='easy'?.5:.85)) return {t:'heal'};
        if(S.poi&&S.night>=2&&Math.random()<.12){ const c=al.filter(i=>i!==seat); if(c.length) return {t:'poison',to:rnd(c)}; }
        return {t:'skip'}; }
      return null; }
    if(S.stage==='talk'){ if(S.ready[seat]) return null; const hu=al.filter(i=>!S.seats[i].bot); if(force||!hu.length||hu.every(i=>S.ready[i])) return {t:'ready'}; return null; }
    if(S.stage==='vote'){ if(S.votes[seat]!=null||(!force&&wait)) return null; const c=al.filter(i=>i!==seat); if(!c.length) return {t:'vote',to:-1};
      if(role==='seer'){ const k=S.seerLog.find(x=>x.wolf&&S.alive[x.to]); if(k) return {t:'vote',to:k.to}; }
      const clear=role==='seer'?S.seerLog.filter(x=>!x.wolf).map(x=>x.to):[];
      const w=c.map(x=>{ let v=1; if(role==='wolf'&&S.role[x]==='wolf') return 0; if(clear.includes(x)) v*=.1;
        if(role!=='wolf'&&S.role[x]==='wolf') v*=({easy:1.5,med:2.4,hard:3.6})[lvl]||2.4;   // linh cảm của dân làng máy
        if(lvl!=='easy'){ if(votedMe(S,x,seat)) v+=2; if(role==='wolf'&&S.vres&&S.vres.rows.some(r=>r.from===x&&S.role[r.to]==='wolf')) v+=2.5; } return v; });
      if(Math.random()<(lvl==='easy'?.12:.04)) return {t:'vote',to:-1};
      return {t:'vote',to:pickW(c,w)}; }
    if(S.stage==='hunter'&&seat===S.hunt){ if(!force&&wait) return null; const c=al.filter(i=>i!==seat); if(!c.length) return null;
      const w=c.map(x=>lvl!=='easy'&&votedMe(S,x,seat)?4:1); return {t:'shoot',to:pickW(c,w)}; }
    return null; }
  const botAction=(S,seat,t)=>decide(S,seat,t,false);
  const timeoutAction=(S,seat,t)=>decide(S,seat,t,true);
  return {RN,STEPS,newGame,apply,whoActs,tick,botAction,timeoutAction,alives,wolvesAlive,TM};
})();
