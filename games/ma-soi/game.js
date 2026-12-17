/* ===================== MA SÓI — luật, quản trò tự động và máy chơi ===================== */
const WW=(()=>{
  const RN={wolf:'Ma Sói',seer:'Tiên Tri',guard:'Bảo Vệ',witch:'Phù Thủy',hunter:'Thợ Săn',vill:'Dân Làng',
    cupid:'Thần Tình Yêu',prince:'Hoàng Tử',idiot:'Thằng Ngốc',mayor:'Thị Trưởng',lycan:'Bán Sói',cursed:'Kẻ Bị Nguyền',
    apprentice:'Tiên Tri Tập Sự',priest:'Linh Mục',oldwoman:'Bà Già',siblings:'Hai Anh Em',tough:'Gã Cứng Đầu',
    wolfcub:'Sói Con',wolfwitch:'Phù Thủy Sói',minion:'Tay Sai',tanner:'Kẻ Chán Đời',gm:'Quản Trò'};
  const TM={cupid:25,wolf:30,wolf2:30,wolfwitch:20,seer:20,guard:20,witch:25,priest:20,oldwoman:20,hunter:25,vote:40};   // giây
  const STEPS=['cupid','wolf','wolf2','wolfwitch','seer','guard','witch','priest','oldwoman'];
  const BITE=['wolf','wolfcub'];                       // những vai đi cắn người
  const WTEAM=['wolf','wolfcub','wolfwitch','minion']; // phe Sói
  const isBiter=r=>BITE.includes(r);
  const teamOf=r=>WTEAM.includes(r)?'wolf':r==='tanner'?'tanner':r==='gm'?'gm':'village';
  const gmOn=S=>S.gm>=0;   // có người làm quản trò: mọi bước chờ quản trò bấm Tiếp
  const seenWolf=r=>isBiter(r)||r==='lycan';           // Tiên Tri soi thấy là Sói
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const nm=(S,i)=>S.seats[i].name;
  const alives=S=>S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0);
  const wolvesAlive=S=>alives(S).filter(i=>isBiter(S.role[i]));
  const holder=(S,role)=>S.role.findIndex((r,i)=>r===role&&S.alive[i]);
  const note=(S,i,txt)=>{ if(i<0) return; (S.notes[i]=S.notes[i]||[]).unshift(txt); };
  /* Cặp đôi khác phe (một bên phe Sói, một bên không) thành phe riêng: Cặp Đôi */
  const loveX=S=>S.lovers.length===2&&teamOf(S.role[S.lovers[0]])!==teamOf(S.role[S.lovers[1]]);
  const seatTeam=(S,i)=>loveX(S)&&S.lovers.includes(i)?'lovers':teamOf(S.role[i]);
  const packList=S=>S.role.map((x,j)=>isBiter(x)&&S.alive[j]?nm(S,j):null).filter(Boolean).join(', ');

  /* Chia vai: Sói theo số người, luôn có Tiên Tri và Bảo Vệ, phần còn lại bốc ngẫu nhiên từ các vai đặc biệt */
  function mix(n){ const W=Math.max(1,Math.floor(n/3)), r=[];
    for(let k=0;k<W;k++) r.push('wolf');
    if(W>=2&&Math.random()<.5) r[0]='wolfcub';
    r.push('seer','guard');
    if(n>=8&&Math.random()<.45) r.push(Math.random()<.5?'minion':'wolfwitch');
    let free=n-r.length, plain=Math.floor(free/3);
    const first=shuffle(n>=7?['witch','hunter']:['witch']);
    const rest=shuffle(['cupid','prince','idiot','mayor','lycan','cursed','apprentice','priest','oldwoman','tough','siblings','hunter','witch']);
    if(n>=7&&Math.random()<.35) rest.unshift('tanner');
    const pool=[]; [...first,...rest].forEach(x=>{ if(!pool.includes(x)) pool.push(x); });
    let want=free-plain;
    for(const x of pool){ if(want<=0) break; const sz=x==='siblings'?2:1; if(sz>want) continue;
      for(let k=0;k<sz;k++) r.push(x); want-=sz; }
    while(r.length<n) r.push('vill');
    return shuffle(r); }

  /* Bộ vai chủ phòng chọn: cắt cho vừa số người, thêm Dân Làng cho đủ, luôn có ít nhất 1 Sói đi cắn */
  function fromList(n,L){ let r=L.filter(x=>RN[x]&&x!=='vill');
    while(r.length>n){ let k=-1; for(let i=r.length-1;i>=0;i--){ if(!isBiter(r[i])){ k=i; break; } } r.splice(k>=0?k:r.length-1,1); }
    if(r.filter(x=>x==='siblings').length===1) r=r.filter(x=>x!=='siblings');
    if(!r.some(isBiter)){ if(r.length>=n){ const k=r.findIndex(x=>!WTEAM.includes(x)&&x!=='seer'); r.splice(k>=0?k:0,1); } r.unshift('wolf'); }
    while(r.length<n) r.push('vill');
    return shuffle(r); }
  function chosen(n){ try{ const L=typeof WWSET!=='undefined'&&WWSET.list(n); return Array.isArray(L)?fromList(n,L):null; }catch(e){ return null; } }
  function opts(){ try{ return typeof WWSET!=='undefined'&&WWSET.opts?WWSET.opts():{}; }catch(e){ return {}; } }
  function newGame(seats,t,prev,o){ const N=seats.length; o=o||opts();
    let gm=-1; if(o.gm&&N>=6){ gm=seats.findIndex(s=>s.host);            // chủ phòng làm quản trò, không nhận vai
      if(gm<0&&prev&&prev.gm>=0&&prev.gm<N) gm=prev.gm; if(gm<0) gm=seats.findIndex(s=>!s.bot); if(gm<0) gm=0; }
    const P=N-(gm>=0?1:0), pr=chosen(P)||mix(P), role=gm>=0?[...pr.slice(0,gm),'gm',...pr.slice(gm)]:pr;
    const S={gid:Math.random().toString(36).slice(2,8),seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color,host:!!s.host})),N,
      role,role0:role.slice(),alive:seats.map(()=>true),night:1,stage:'night',step:'wolf',skip:false,deadline:0,nt:null,lastGuard:-1,heal:true,poi:true,
      seerLog:[],wwLog:[],notes:{},lovers:[],water:true,lastExile:-1,exiled:-1,noVote:{},revealed:{},rage:false,toughHit:-1,
      ready:{},votes:{},vres:null,vround:1,cands:null,hunt:-1,after:'',hDone:false,out:{},phase:'play',winner:-1,winners:[],winTeam:'',lg:[],turnAt:t};
    S.gm=gm; S.talk=+o.talk||0; if(gm>=0){ S.alive[gm]=false; S.lg.push((S.seats[gm].name)+' làm quản trò ván này.'); }
    S.steps=STEPS.filter(s=>s==='wolf'||s==='wolf2'||role.includes(s)||(s==='seer'&&role.includes('apprentice')));
    S.role.forEach((r,i)=>{ if(r==='siblings'){ const o=S.role.findIndex((x,j)=>x==='siblings'&&j!==i); if(o>=0) note(S,i,'Người anh em của bạn là '+nm(S,o)+'.'); }
      if(r==='minion') note(S,i,'Bầy Sói là: '+S.role.map((x,j)=>isBiter(x)?nm(S,j):null).filter(Boolean).join(', ')+'.'); });
    startNight(S,t); return S; }

  /* ai được hành động ở bước đêm này */
  function seerSeat(S){ const s=holder(S,'seer'); if(s>=0) return s; if(S.role.includes('seer')) return holder(S,'apprentice'); return -1; }
  function actors(S,step){ step=step||S.step; const al=alives(S);
    if(step==='wolf'||step==='wolf2') return al.filter(i=>isBiter(S.role[i]));
    if(step==='seer'){ const s=seerSeat(S); return s>=0?[s]:[]; }
    if(step==='priest'){ const s=holder(S,'priest'); return s>=0&&S.water?[s]:[]; }
    const s=holder(S,step); return s>=0?[s]:[]; }
  function stepOn(S,step){ if(step==='cupid') return S.night===1&&S.steps.includes('cupid');      // Thần Tình Yêu chỉ gọi đêm đầu
    if(step==='wolf2') return !!S.nt.rage;                              // chỉ khi Sói Con vừa chết
    return S.steps.includes(step); }

  function startNight(S,t){ S.stage='night'; S.exiled=-1;
    S.nt={wv:{},wv2:{},done:{},victim:-1,victims:[],guard:-1,healed:[],poison:-1,water:-1,exile:-1,plan:-1,plan2:-1,rage:S.rage};
    S.rage=false; S.lg.unshift('Đêm '+S.night+' buông xuống, cả làng đi ngủ.'); setStep(S,firstStep(S,-1),t); }
  function firstStep(S,k){ for(let j=k+1;j<STEPS.length;j++) if(stepOn(S,STEPS[j])) return STEPS[j]; return null; }
  function setStep(S,step,t){ if(!step){ resolveNight(S,t); return; }
    S.step=step; S.turnAt=t; const has=actors(S,step).length>0; S.skip=!has;
    S.deadline=t+(has?TM[step]*1000:3000+Math.floor(Math.random()*3000)); }
  function nextStep(S,t){ setStep(S,firstStep(S,STEPS.indexOf(S.step)),t); }
  function tally(wv,pool){ const cnt={}; Object.values(wv).forEach(v=>cnt[v]=(cnt[v]||0)+1); let best=0; Object.values(cnt).forEach(c=>best=Math.max(best,c));
    const top=Object.keys(cnt).filter(k=>cnt[k]===best).map(Number); return top.length?rnd(top):(pool.length?rnd(pool):-1); }
  function endWolf(S,t){ const v=tally(S.nt.wv,alives(S).filter(i=>!isBiter(S.role[i]))); S.nt.victim=v; S.nt.victims=v>=0?[v]:[]; nextStep(S,t); }
  function endWolf2(S,t){ const pool=alives(S).filter(i=>!isBiter(S.role[i])&&i!==S.nt.victim); let v=tally(S.nt.wv2,pool);
    if(v===S.nt.victim) v=pool.length?rnd(pool):-1; if(v>=0) S.nt.victims.push(v); nextStep(S,t); }

  /* chết: kéo theo người yêu, Sói Con chết thì đêm sau bầy Sói cắn hai người */
  function kill(S,i,how){ if(!S.alive[i]) return; S.alive[i]=false; S.out[i]={n:S.night,how};
    if(S.role[i]==='wolfcub') S.rage=true;
    if(S.role[i]==='seer'&&holder(S,'seer')<0){ const ap=holder(S,'apprentice'); if(ap>=0) note(S,ap,'Tiên Tri đã chết. Từ đêm tới bạn lên thay làm Tiên Tri, mỗi đêm soi một người.'); }
    if(S.toughHit===i) S.toughHit=-1;
    if(S.lovers.includes(i)){ const o=S.lovers[0]===i?S.lovers[1]:S.lovers[0];
      if(o>=0&&S.alive[o]){ S.lg.unshift(nm(S,o)+' đau lòng chết theo người yêu '+nm(S,i)+'.'); kill(S,o,'love'); } } }
  function resolveNight(S,t){ const before=S.alive.slice(), nt=S.nt, saved=v=>nt.healed.includes(v)||nt.guard===v;
    nt.victims.forEach(v=>{ if(v<0||!S.alive[v]||saved(v)) return;
      if(S.role[v]==='cursed'){ const wx=loveX(S); S.role[v]='wolf';
        const pk=wolvesAlive(S).filter(w=>w!==v).map(w=>nm(S,w)).join(', ');
        note(S,v,'Đêm '+S.night+' bạn bị Sói cắn và đã hóa thành Ma Sói. Từ giờ bạn thuộc phe Sói'+(pk?'. Đồng bọn của bạn: '+pk:'')+'.');
        wolvesAlive(S).filter(w=>w!==v).forEach(w=>note(S,w,nm(S,v)+' bị cắn và đã hóa thành Ma Sói, giờ là đồng bọn của bạn.'));
        S.role.forEach((r,j)=>{ if(r==='minion'&&S.alive[j]) note(S,j,nm(S,v)+' đã hóa thành Ma Sói. Bầy Sói giờ là: '+packList(S)+'.'); });
        if(loveX(S)!==wx&&S.lovers.includes(v)) S.lovers.forEach(i=>note(S,i,loveX(S)?'Người yêu của bạn đã đổi phe. Giờ hai bạn thành phe Cặp Đôi: thắng khi trong làng chỉ còn hai bạn sống sót.':'Hai bạn giờ cùng phe Sói.'));
        return; }
      if(S.role[v]==='tough'&&S.toughHit<0){ S.toughHit=v; note(S,v,'Đêm '+S.night+' bạn bị Sói cắn. Bạn còn sống được hết ngày mai, rồi sẽ gục khi đêm xuống.'); return; }
      kill(S,v,'wolf'); });
    if(nt.poison>=0) kill(S,nt.poison,'poison');
    if(nt.water>=0){ const p=holder(S,'priest');
      if(isBiter(S.role[nt.water])){ S.lg.unshift('Nước thánh thiêu đốt '+nm(S,nt.water)+': đó là Ma Sói!'); kill(S,nt.water,'water'); }
      else note(S,p>=0?p:S.role.indexOf('priest'),'Nước thánh không làm gì '+nm(S,nt.water)+': người này không phải Ma Sói.'); }
    const dead=before.map((a,i)=>a&&!S.alive[i]?i:-1).filter(i=>i>=0);
    S.lg.unshift(dead.length?'Trời sáng. Đêm qua '+dead.map(d=>nm(S,d)).join(' và ')+' đã chết.':'Trời sáng. Đêm qua cả làng bình yên, không ai chết.');
    if(nt.exile>=0&&S.alive[nt.exile]){ S.exiled=nt.exile; S.lastExile=nt.exile; S.lg.unshift('Bà Già đã đuổi '+nm(S,nt.exile)+' ra khỏi làng: hôm nay người này không được nói và không được bỏ phiếu.'); }
    else S.lastExile=-1;
    afterDeaths(S,t,'talk'); }
  function afterDeaths(S,t,next){ const h=S.role.indexOf('hunter');
    if(h>=0&&!S.alive[h]&&!S.hDone&&alives(S).length){ S.hDone=true; S.stage='hunter'; S.hunt=h; S.after=next; S.step=''; S.turnAt=t; S.deadline=t+TM.hunter*1000;
      S.lg.unshift(nm(S,h)+' là Thợ Săn! Trước khi gục xuống, anh ta giương súng lên…'); return; }
    proceed(S,t,next); }
  function checkWin(S){ const al=alives(S), W=wolvesAlive(S), X=loveX(S)&&S.lovers.every(i=>S.alive[i]);
    if(X&&al.length===2) return 'lovers';                    // chỉ còn hai người yêu nhau khác phe
    if(!W.length) return 'village';
    const w=X?W.filter(i=>!S.lovers.includes(i)).length:W.length;  // Sói đang yêu không đứng về phía bầy
    if(w>0&&w>=al.length-w) return 'wolf'; return null; }
  function proceed(S,t,next){ const team=checkWin(S); if(team){ endGame(S,t,team); return; }
    if(next==='talk'){ startTalk(S,t); return; }
    if(S.toughHit>=0&&S.alive[S.toughHit]){ const x=S.toughHit; S.toughHit=-1; S.lg.unshift(nm(S,x)+' gục xuống vì vết Sói cắn từ đêm trước.'); kill(S,x,'wolf'); afterDeaths(S,t,'night'); return; }
    S.night++; startNight(S,t); }
  const canSpeak=(S,i)=>S.alive[i]&&S.exiled!==i;
  const canVote=(S,i)=>canSpeak(S,i)&&!S.noVote[i];
  const voters=S=>alives(S).filter(i=>canVote(S,i));
  function startTalk(S,t){ S.stage='talk'; S.step=''; S.ready={}; S.votes={}; S.turnAt=t; S.deadline=t+(S.talk>0?S.talk:Math.min(150,40+alives(S).length*12))*1000;
    if(!alives(S).some(i=>canSpeak(S,i))) startVote(S,t); }
  const votable=(S,i)=>S.alive[i]&&S.exiled!==i&&(!S.cands||S.cands.includes(i));
  function startVote(S,t){ S.stage='vote'; S.votes={}; S.vround=1; S.cands=null; S.turnAt=t; S.deadline=t+TM.vote*1000; S.lg.unshift('Đến giờ bỏ phiếu treo cổ.');
    if(!voters(S).length) resolveVote(S,t); }
  function resolveVote(S,t){ const cnt={}, rows=[]; voters(S).forEach(i=>{ const v=S.votes[i]; rows.push({from:i,to:v==null?-1:v});
      if(v>=0) cnt[v]=(cnt[v]||0)+(S.role[i]==='mayor'?2:1); });
    let best=0; Object.values(cnt).forEach(c=>best=Math.max(best,c)); const top=Object.keys(cnt).filter(k=>cnt[k]===best).map(Number);
    const V=S.vres={d:S.night,r:S.vround,rows,x:-1,out:'none',msg:''};
    const say=(m,o,x)=>{ V.msg=m; V.out=o; if(x!=null) V.x=x; S.lg.unshift(m); };
    const det=rows.filter(r=>r.to>=0).map(r=>nm(S,r.from)+'→'+nm(S,r.to)).join(', ');
    if(det) S.lg.unshift('Phiếu'+(S.vround>1?' vòng 2':'')+': '+det+'.');
    if(best>0&&top.length===1){ const x=top[0], r=S.role[x];
      if(r==='tanner'){ kill(S,x,'vote'); say(nm(S,x)+' bị treo cổ với '+best+' phiếu, và đó chính là điều hắn muốn.','hang',x); endGame(S,t,'tanner'); return; }
      if(r==='prince'&&!S.revealed[x]){ S.revealed[x]=1; say(nm(S,x)+' bị bỏ '+best+' phiếu nhưng lật bài: đó là Hoàng Tử! Hoàng Tử được tha, hôm nay không ai bị treo cổ.','spared',x); proceed(S,t,'night'); return; }
      if(r==='idiot'&&!S.revealed[x]){ S.revealed[x]=1; S.noVote[x]=1; say(nm(S,x)+' bị bỏ '+best+' phiếu nhưng đó là Thằng Ngốc! Dân làng tha mạng, nhưng từ nay Thằng Ngốc không được bỏ phiếu.','spared',x); proceed(S,t,'night'); return; }
      kill(S,x,'vote'); say(nm(S,x)+' bị dân làng treo cổ với '+best+' phiếu.','hang',x); afterDeaths(S,t,'night'); return; }
    if(best>0&&S.vround===1){ /* hòa phiếu: bỏ phiếu lại, chỉ chọn giữa những người hòa */
      say('Hòa phiếu giữa '+top.map(x=>nm(S,x)).join(', ')+'. Cả làng bỏ phiếu lại, chỉ được chọn một trong những người này.','tie');
      S.vround=2; S.cands=top; S.votes={}; S.turnAt=t; S.deadline=t+Math.round(TM.vote*.75)*1000; return; }
    say(best>0?'Lại hòa phiếu, hôm nay không ai bị treo cổ.':'Không ai bị treo cổ.','none'); proceed(S,t,'night'); }
  function endGame(S,t,team){ S.phase='over'; S.stage='over'; S.winTeam=team;
    S.winners=S.seats.map((p,i)=>i).filter(i=>seatTeam(S,i)===team); S.winner=S.winners.length?S.winners[0]:-1; S.turnAt=t;
    S.lg.unshift(team==='wolf'?'Ma Sói thắng! Cả làng đã bị bầy sói chiếm.':team==='tanner'?'Kẻ Chán Đời thắng! Hắn đã lừa được cả làng treo cổ mình.':team==='lovers'?'Cặp Đôi thắng! Hai người yêu nhau khác phe đã sống sót tới cuối cùng.':'Dân làng thắng! Bầy Ma Sói đã bị diệt.'); }

  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||!(seat>=0&&seat<S.N)) return false;
    if(gmOn(S)&&seat===S.gm){ if(a.t!=='next') return false; return advance(S,t); }
    if(!S.alive[seat]&&!(S.stage==='hunter'&&seat===S.hunt)) return false;
    const ok=i=>Number.isInteger(i)&&i>=0&&i<S.N&&S.alive[i], nt=S.nt;
    if(S.stage==='night'){ if(S.skip||nt.done[seat]||!actors(S).includes(seat)) return false;
      const done=()=>{ nt.done[seat]=1; if(!gmOn(S)) nextStep(S,t); return true; };
      switch(S.step){
        case 'wolf': if(a.t!=='kill'||!ok(a.to)||isBiter(S.role[a.to])) return false; nt.wv[seat]=a.to; nt.done[seat]=1;
          if(!gmOn(S)&&wolvesAlive(S).every(w=>nt.wv[w]!=null)) endWolf(S,t); return true;
        case 'wolf2': if(a.t!=='kill'||!ok(a.to)||isBiter(S.role[a.to])||a.to===nt.victim) return false; nt.wv2[seat]=a.to; nt.done[seat]=1;
          if(!gmOn(S)&&wolvesAlive(S).every(w=>nt.wv2[w]!=null)) endWolf2(S,t); return true;
        case 'cupid': if(a.t!=='pair'||!ok(a.a)||!ok(a.b)||a.a===a.b) return false; S.lovers=[a.a,a.b];
          note(S,a.a,'Thần Tình Yêu đã ghép bạn với '+nm(S,a.b)+'. Một người chết, người kia chết theo.');
          note(S,a.b,'Thần Tình Yêu đã ghép bạn với '+nm(S,a.a)+'. Một người chết, người kia chết theo.');
          if(seat!==a.a&&seat!==a.b) note(S,seat,'Bạn đã ghép đôi '+nm(S,a.a)+' và '+nm(S,a.b)+'.');
          if(loveX(S)) [a.a,a.b].forEach(i=>note(S,i,'Hai bạn ở hai phe khác nhau. Giờ hai bạn thành phe Cặp Đôi: thắng khi trong làng chỉ còn hai bạn sống sót.'));
          return done();
        case 'wolfwitch': if(a.t!=='see'||!ok(a.to)||a.to===seat) return false; { const hit=S.role[a.to]==='seer'||(S.role[a.to]==='apprentice'&&seerSeat(S)===a.to);
          S.wwLog.push({by:seat,n:S.night,to:a.to,hit}); } return done();
        case 'seer': if(a.t!=='see'||!ok(a.to)||a.to===seat) return false; S.seerLog.push({by:seat,n:S.night,to:a.to,wolf:seenWolf(S.role[a.to])}); return done();
        case 'guard': if(a.t==='skip'){ S.lastGuard=-1; return done(); }
          if(a.t!=='guard'||!ok(a.to)||a.to===S.lastGuard) return false; nt.guard=a.to; S.lastGuard=a.to; return done();
        case 'witch':
          if(a.t==='skip') return done();
          if(a.t==='heal'){ const to=a.to==null?nt.victims[0]:a.to; if(!S.heal||!nt.victims.includes(to)) return false; S.heal=false; nt.healed.push(to); return done(); }
          if(a.t==='poison'){ if(!S.poi||!ok(a.to)||a.to===seat) return false; S.poi=false; nt.poison=a.to; return done(); }
          return false;
        case 'priest': if(a.t==='skip') return done();
          if(a.t!=='water'||!ok(a.to)||a.to===seat) return false; S.water=false; nt.water=a.to; return done();
        case 'oldwoman': if(a.t==='skip') return done();
          if(a.t!=='exile'||!ok(a.to)||a.to===seat||a.to===S.lastExile) return false; nt.exile=a.to; return done();
      }
      return false; }
    if(S.stage==='talk'){ if(a.t!=='ready'||S.ready[seat]||!canSpeak(S,seat)) return false; S.ready[seat]=true;
      if(!gmOn(S)&&alives(S).filter(i=>canSpeak(S,i)).every(i=>S.ready[i])) startVote(S,t); return true; }
    if(S.stage==='vote'){ if(a.t!=='vote'||S.votes[seat]!=null||!canVote(S,seat)) return false; const to=a.to; if(to!==-1&&(!ok(to)||to===seat||!votable(S,to))) return false;
      S.votes[seat]=to; if(!gmOn(S)&&voters(S).every(i=>S.votes[i]!=null)) resolveVote(S,t); return true; }
    if(S.stage==='hunter'){ if(seat!==S.hunt||a.t!=='shoot'||!ok(a.to)) return false; shoot(S,t,a.to); return true; }
    return false; }
  function shoot(S,t,to){ S.lg.unshift(nm(S,S.hunt)+' bắn hạ '+nm(S,to)+'.'); kill(S,to,'hunter'); const nx=S.after; S.hunt=-1; afterDeaths(S,t,nx); }

  function whoActs(S){ const L=whoActs0(S); return gmOn(S)&&S.phase==='play'&&!L.length?[S.gm]:L; }
  function whoActs0(S){ if(!S||S.phase!=='play') return [];
    if(S.stage==='night'){ if(S.skip) return [];
      if(S.step==='wolf') return actors(S).filter(i=>S.nt.wv[i]==null);
      if(S.step==='wolf2') return actors(S).filter(i=>S.nt.wv2[i]==null);
      return actors(S).filter(i=>!S.nt.done[i]); }
    if(S.stage==='talk') return alives(S).filter(i=>canSpeak(S,i)&&!S.ready[i]);
    if(S.stage==='vote') return voters(S).filter(i=>S.votes[i]==null);
    if(S.stage==='hunter') return [S.hunt];
    return []; }

  function tick(S,t){ if(!S||S.phase!=='play'||gmOn(S)||t<S.deadline) return false; return advance(S,t); }
  function advance(S,t){ if(!S||S.phase!=='play') return false;
    if(S.stage==='night'){
      if(!S.skip&&S.step==='cupid'){ const c=actors(S)[0]; if(c>=0&&!S.nt.done[c]){ apply(S,c,decide(S,c,t,true)||{t:'pair',a:-1,b:-1},t); if(S.step==='cupid') nextStep(S,t); return true; } }
      if(!S.skip&&S.step==='wolf') endWolf(S,t);
      else if(!S.skip&&S.step==='wolf2') endWolf2(S,t);
      else { if(!S.skip&&S.step==='guard') S.lastGuard=-1; nextStep(S,t); } return true; }
    if(S.stage==='talk'){ startVote(S,t); return true; }
    if(S.stage==='vote'){ voters(S).forEach(i=>{ if(S.votes[i]==null) S.votes[i]=-1; }); resolveVote(S,t); return true; }
    if(S.stage==='hunter'){ const c=alives(S); if(c.length) shoot(S,t,rnd(c)); else { const nx=S.after; S.hunt=-1; proceed(S,t,nx); } return true; }
    return false; }

  /* ---------- máy chơi ---------- */
  function pickW(items,w){ let s=0; w.forEach(x=>s+=x); if(s<=0) return rnd(items); let r=Math.random()*s; for(let i=0;i<items.length;i++){ r-=w[i]; if(r<=0) return items[i]; } return items[items.length-1]; }
  const votedMe=(S,c,me)=>S.vres&&S.vres.rows.some(r=>r.from===c&&r.to===me);
  const hunch=lvl=>({easy:1.5,med:2.4,hard:3.6})[lvl]||2.4;   // linh cảm của dân làng máy
  function decide(S,seat,t,force){ if(!S||S.phase!=='play') return null; const lvl=S.seats[seat].lvl||'med', role=S.role[seat], al=alives(S), nt=S.nt;
    const wait=t<S.turnAt+1300+((seat*733)%3600), others=al.filter(i=>i!==seat);
    if(S.stage==='night'){ if(S.skip||nt.done[seat]||!actors(S).includes(seat)||(!force&&wait)) return null;
      switch(S.step){
        case 'wolf': { const myL=S.lovers.includes(seat)?S.lovers.find(x=>x!==seat):-1; let c=al.filter(i=>!isBiter(S.role[i])); if(c.length>1) c=c.filter(i=>i!==myL); if(!c.length) return null;
          let p=nt.plan; if(!(p>=0&&S.alive[p]&&c.includes(p))){ const ww=S.wwLog.filter(x=>x.hit).map(x=>x.to);
            p=pickW(c,c.map(x=>(ww.includes(x)?5:1)*(lvl!=='easy'&&votedMe(S,x,seat)?3:1))); nt.plan=p; } return {t:'kill',to:p}; }
        case 'wolf2': { const c=al.filter(i=>!isBiter(S.role[i])&&i!==nt.victim); if(!c.length) return null;
          let p=nt.plan2; if(!(p>=0&&S.alive[p]&&p!==nt.victim)){ p=rnd(c); nt.plan2=p; } return {t:'kill',to:p}; }
        case 'cupid': { if(al.length<2) return null; const a=Math.random()<.3?seat:rnd(others); const b=rnd(al.filter(i=>i!==a)); return {t:'pair',a,b}; }
        case 'wolfwitch': { const seen=S.wwLog.filter(x=>x.by===seat).map(x=>x.to), c=others.filter(i=>!seen.includes(i)); return {t:'see',to:rnd(c.length?c:others)}; }
        case 'seer': { const seen=S.seerLog.filter(x=>x.by===seat).map(x=>x.to), c=others.filter(i=>!seen.includes(i)); return {t:'see',to:rnd(c.length?c:others)}; }
        case 'guard': { const c=al.filter(i=>i!==S.lastGuard); return c.length&&Math.random()<.9?{t:'guard',to:rnd(c)}:{t:'skip'}; }
        case 'witch': { const v=nt.victims.filter(x=>x>=0&&S.alive[x]);
          if(S.heal&&v.length&&Math.random()<(lvl==='easy'?.5:.85)) return {t:'heal',to:rnd(v)};
          if(S.poi&&S.night>=2&&Math.random()<.12&&others.length) return {t:'poison',to:rnd(others)};
          return {t:'skip'}; }
        case 'priest': { if(S.night<2||Math.random()>.35||!others.length) return {t:'skip'};
          return {t:'water',to:pickW(others,others.map(x=>isBiter(S.role[x])?hunch(lvl):1))}; }
        case 'oldwoman': { const c=others.filter(i=>i!==S.lastExile); return c.length&&Math.random()<.75?{t:'exile',to:rnd(c)}:{t:'skip'}; }
      }
      return null; }
    if(S.stage==='talk'){ if(S.ready[seat]||!canSpeak(S,seat)) return null; const hu=al.filter(i=>!S.seats[i].bot&&canSpeak(S,i)); if(force||!hu.length||hu.every(i=>S.ready[i])) return {t:'ready'}; return null; }
    if(S.stage==='vote'){ if(S.votes[seat]!=null||!canVote(S,seat)||(!force&&wait)) return null; const c=others.filter(i=>votable(S,i)); if(!c.length) return {t:'vote',to:-1};
      const my=S.seerLog.filter(x=>x.by===seat);
      const k=my.find(x=>x.wolf&&c.includes(x.to)); if(k) return {t:'vote',to:k.to};
      const clear=my.filter(x=>!x.wolf).map(x=>x.to), team=teamOf(role), knowsW=isBiter(role)||role==='minion';
      const w=c.map(x=>{ let v=1; if(knowsW&&isBiter(S.role[x])) return 0; if(clear.includes(x)) v*=.1;
        if(S.lovers.includes(seat)&&S.lovers.includes(x)) return 0;
        if(team==='village'&&isBiter(S.role[x])) v*=hunch(lvl);
        if(S.revealed[x]) v*=.2;
        if(lvl!=='easy'){ if(votedMe(S,x,seat)) v+=2; if(knowsW&&S.vres&&S.vres.rows.some(r=>r.from===x&&isBiter(S.role[r.to]))) v+=2.5; } return v; });
      if(!S.cands&&Math.random()<(lvl==='easy'?.12:.04)) return {t:'vote',to:-1};
      return {t:'vote',to:pickW(c,w)}; }
    if(S.stage==='hunter'&&seat===S.hunt){ if(!force&&wait) return null; const c=others; if(!c.length) return null;
      const w=c.map(x=>lvl!=='easy'&&votedMe(S,x,seat)?4:1); return {t:'shoot',to:pickW(c,w)}; }
    return null; }
  const botAction=(S,seat,t)=>decide(S,seat,t,false);
  const timeoutAction=(S,seat,t)=>gmOn(S)&&seat===S.gm?(t>=S.deadline?{t:'next'}:null):decide(S,seat,t,true);
  return {RN,STEPS,newGame,apply,whoActs,tick,botAction,timeoutAction,alives,wolvesAlive,TM,actors,teamOf,isBiter,canSpeak,canVote,mix,loveX,seatTeam,votable,checkWin,fromList,whoActs0,gmOn};
})();
