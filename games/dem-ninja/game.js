/* ===================== ĐÊM CỦA NHỮNG NINJA (Night of the Ninja) — luật, quản trò tự động và máy chơi ===================== */
const NJ=(()=>{
  const PH=['spy','mys','trk','bas','shi'];
  const PN={spy:'Điệp Viên',mys:'Pháp Sư',trk:'Kẻ Lừa Lọc',bas:'Sát Thủ Mù',shi:'Shinobi'};
  const TRK={1:'Kẻ Đổi Dạng',2:'Kẻ Đào Mộ',3:'Kẻ Gây Rối',4:'Thương Nhân Linh Hồn',5:'Kẻ Trộm',6:'Thẩm Phán'};
  const TM={draft:45,choose:30,act:45,react:20,mind:20,reveal:12,round:10,peek:8};
  const WIN=10;
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const kind=c=>c.replace(/\d$/,''), num=c=>/\d$/.test(c)?+c.slice(-1):0;
  const side=h=>h[0], rankOf=h=>h==='R'?99:+h.slice(1);
  function cardName(c){ const k=kind(c); if(k==='trk') return TRK[num(c)]+' ('+num(c)+')'; if(k==='monk') return 'Tăng Gương (Mirror Monk)'; if(k==='mart') return 'Người Tử Vì Đạo (Martyr)'; if(k==='mind') return 'Chủ Mưu (Mastermind)'; return PN[k]+' ('+num(c)+')'; }
  function houseName(h){ return h==='R'?'Lãng Khách (Ronin)':(h[0]==='C'?'Hạc ':'Sen ')+h.slice(1); }
  function fullDeck(){ const d=[]; PH.forEach(k=>{ for(let i=1;i<=6;i++) d.push(k+i); }); d.push('monk','mart','mind'); return d; }
  function bagNew(){ const b=[]; for(let i=0;i<15;i++) b.push(2); for(let i=0;i<12;i++) b.push(3); for(let i=0;i<8;i++) b.push(4); return shuffle(b); }
  function houses(n){ const k=Math.floor(n/2), h=[]; for(let i=1;i<=k;i++) h.push('C'+i,'L'+i); if(n%2) h.push('R'); return shuffle(h); }
  const nm=(S,i)=>S.seats[i].name;
  const tot=(S,i)=>S.tok[i].reduce((a,b)=>a+b,0);
  function newGame(seats,t){ const N=seats.length;
    const S={gid:Math.random().toString(36).slice(2,8),seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),N,
      round:0,house:[],kn:[],alive:[],hand:[],d1:[],d2:[],keep:[],pk:{},disc:[],tok:seats.map(()=>[]),bag:bagNew(),rev:{},priv:{},pub:[],
      stage:'draft1',ph:0,sub:'',dec:{},queue:[],qi:0,cur:null,react:null,skip:false,deadline:0,turnAt:t,res:null,
      phase:'play',winner:-1,winners:[],winTeam:'',lg:[]};
    newRound(S,t); return S; }
  function newRound(S,t){ const N=S.N; S.round++; S.house=houses(N); S.kn=S.house.slice(); S.alive=S.seats.map(()=>true); S.rev={}; S.priv={}; S.pub=[]; S.disc=[]; S.res=null;
    const deck=shuffle(fullDeck()); S.d1=S.seats.map(()=>deck.splice(0,3)); S.d2=S.seats.map(()=>[]); S.keep=S.seats.map(()=>null); S.pk={}; S.hand=S.seats.map(()=>[]);
    S.stage='draft1'; S.sub=''; S.turnAt=t; S.deadline=t+TM.draft*1000; S.cur=null; S.react=null; S.queue=[]; S.qi=0;
    S.lg.unshift('Vòng '+S.round+' bắt đầu. Mỗi người nhận 1 lá Nhà úp và 3 lá Ninja. Hãy chọn 1 lá giữ lại, 2 lá còn lại chuyền sang trái.'); }
  const note=(S,seat,n)=>{ (S.priv[seat]=S.priv[seat]||[]).push(n); };
  function die(S,i,why,killer,by){ S.alive[i]=false; if(!S.killMeta) S.killMeta={}; if(killer!=null) S.killMeta[i]={by:killer,card:by||'bas',at:Date.now()}; S.pub.unshift(nm(S,i)+' đã chết'+(why?' ('+why+')':'')+'.'); }
  /* ---------- pha Đêm ---------- */
  function elig(S){ const k=PH[S.ph]; return S.alive.map((a,i)=>a&&S.hand[i].some(c=>kind(c)===k)?i:-1).filter(i=>i>=0); }
  function startNight(S,t){ S.stage='night'; S.ph=0; S.pub.unshift('Màn đêm buông xuống…'); startPhase(S,t); }
  function startPhase(S,t){ S.sub='choose'; S.dec={}; S.queue=[]; S.qi=0; S.cur=null; S.turnAt=t; const e=elig(S); S.skip=e.length===0;
    S.deadline=t+(S.skip?2500+Math.floor(Math.random()*2200):TM.choose*1000); S.pub.unshift('Pha '+(S.ph+1)+': '+PN[PH[S.ph]]+'.'); }
  function nextPhase(S,t){ S.ph++; if(S.ph>=5) startMind(S,t); else startPhase(S,t); }
  function mindHolders(S){ return S.alive.map((a,i)=>a&&S.hand[i].includes('mind')?i:-1).filter(i=>i>=0); }
  function startMind(S,t){ S.sub='mind'; S.dec={}; S.cur=null; S.turnAt=t; S.skip=mindHolders(S).length===0; S.deadline=t+(S.skip?2500+Math.floor(Math.random()*2200):TM.mind*1000); S.pub.unshift('Sắp sáng. Ai giữ lá Chủ Mưu hãy quyết định.'); }
  function resolveChoose(S,t){ const q=[]; Object.keys(S.dec).forEach(s=>{ S.dec[s].forEach(c=>q.push({seat:+s,card:c})); });
    q.sort((a,b)=>num(a.card)-num(b.card)||a.seat-b.seat);
    q.forEach(e=>{ const h=S.hand[e.seat]; const i=h.indexOf(e.card); if(i>=0) h.splice(i,1); S.pub.unshift(nm(S,e.seat)+' đánh '+cardName(e.card)+'.'); });
    S.queue=q; S.qi=0; if(!q.length){ nextPhase(S,t); return; } S.sub='resolve'; beginEntry(S,t); }
  function beginEntry(S,t){ const e=S.queue[S.qi]; if(!e){ nextPhase(S,t); return; }
    if(!S.alive[e.seat]){ S.pub.unshift(cardName(e.card)+' của '+nm(S,e.seat)+' không có tác dụng vì người đó đã chết.'); S.qi++; beginEntry(S,t); return; }
    startCur(S,e.seat,e.card,t); }
  function finishCur(S,t){ S.cur=null; S.react=null; S.sub='resolve'; S.qi++; if(S.qi>=S.queue.length) nextPhase(S,t); else beginEntry(S,t); }
  function others(S,seat,aliveOnly){ return S.seats.map((p,i)=>i).filter(i=>i!==seat&&(!aliveOnly||S.alive[i])); }
  function startCur(S,seat,card,t){ const k=kind(card); S.cur={seat,card,step:0,d:{}}; S.turnAt=t; S.deadline=t+TM.act*1000; S.sub='resolve';
    if(k==='trk'&&(num(card)===5||num(card)===6)){ S.rev[seat]=S.house[seat]; S.pub.unshift(nm(S,seat)+' lật lá Nhà: '+houseName(S.house[seat])+'.'); }
    if(k==='trk'&&num(card)===2){ const pool=shuffle(S.disc.slice()).slice(0,2); if(!pool.length){ S.pub.unshift('Chồng bài bỏ trống, Kẻ Đào Mộ không lấy được gì.'); finishCur(S,t); return; } S.cur.d.opts=pool; note(S,seat,{k:'gd',cards:pool.slice()}); }
    if(k==='trk'&&num(card)===5&&!others(S,seat,true).some(i=>S.tok[i].length>S.tok[seat].length)){ S.pub.unshift(nm(S,seat)+' không thể lấy token của ai.'); finishCur(S,t); return; }
    if(others(S,seat,k==='bas'||k==='shi'||(k==='trk'&&num(card)===6)).length===0){ finishCur(S,t); return; } }
  function attempt(S,killer,tg,by,t){ const h=S.hand[tg]; const opts=['monk','mart'].filter(c=>h.includes(c));
    if(!opts.length){ die(S,tg,'bị '+nm(S,killer)+' hạ',killer,by); return false; }
    S.react={tg,killer,by,opts}; S.sub='react'; S.turnAt=t; S.deadline=t+TM.react*1000; S.pub.unshift(nm(S,killer)+' nhắm vào '+nm(S,tg)+'…'); return true; }
  function drawTok(S,i){ if(!S.bag.length) return 0; const v=S.bag.pop(); S.tok[i].push(v); return v; }
  function act(S,seat,a,t){ const c=S.cur; if(!c||c.seat!==seat) return false; const k=kind(c.card), n=num(c.card), ok=(i,al)=>Number.isInteger(i)&&i>=0&&i<S.N&&i!==seat&&(!al||S.alive[i]);
    /* Điệp Viên / Pháp Sư: chọn người xong là thấy ngay (Pháp Sư thêm 1 lá Ninja ngẫu nhiên), có PEEK giây đếm ngược để xem */
    if((k==='spy'||k==='mys')&&c.step===9){ if(a.t!=='ok') return false; finishCur(S,t); return true; }
    if(k==='spy'){ if(a.t!=='tgt'||!ok(a.to)) return false; note(S,seat,{k:'house',to:a.to,h:S.house[a.to]}); c.step=9; c.d={to:a.to,h:S.house[a.to]}; S.turnAt=t; S.deadline=t+TM.peek*1000; return true; }
    if(k==='mys'){ if(a.t!=='tgt'||!ok(a.to)) return false; const to=a.to; note(S,seat,{k:'house',to,h:S.house[to]}); c.d={to,h:S.house[to]};
      const H=S.hand[to]; if(H.length){ const cd=H[Math.floor(Math.random()*H.length)]; c.d.card=cd; note(S,seat,{k:'card',to,card:cd}); }
      c.step=9; S.turnAt=t; S.deadline=t+TM.peek*1000; return true; }
    if(k==='shi'){ if(c.step===0){ if(a.t!=='tgt'||!ok(a.to,true)) return false; note(S,seat,{k:'house',to:a.to,h:S.house[a.to]}); c.step=1; c.d.to=a.to; return true; }
      if(a.t!=='kill') return false; if(a.ok){ if(attempt(S,seat,c.d.to,'shi',t)) return true; } finishCur(S,t); return true; }
    if(k==='bas'){ if(a.t!=='tgt'||!ok(a.to,true)) return false; if(attempt(S,seat,a.to,'bas',t)) return true; finishCur(S,t); return true; }
    if(k==='trk'){
      if(n===1){ if(c.step===0){ if(a.t!=='tgt2'||a.a===a.b||![a.a,a.b].every(i=>Number.isInteger(i)&&i>=0&&i<S.N)) return false; note(S,seat,{k:'house',to:a.a,h:S.house[a.a]}); note(S,seat,{k:'house',to:a.b,h:S.house[a.b]}); c.d.a=a.a; c.d.b=a.b; c.step=1; return true; }
        if(a.t!=='swap') return false; if(a.ok){ const x=c.d.a,y=c.d.b; const tmp=S.house[x]; S.house[x]=S.house[y]; S.house[y]=tmp; note(S,seat,{k:'house',to:x,h:S.house[x]}); note(S,seat,{k:'house',to:y,h:S.house[y]}); S.pub.unshift(nm(S,seat)+' đã lén đổi lá Nhà của hai người.'); } else S.pub.unshift(nm(S,seat)+' xem Nhà của hai người nhưng không đổi.'); finishCur(S,t); return true; }
      if(n===2){ if(c.step===0){ if(a.t!=='take'||!(a.i>=0&&a.i<c.d.opts.length)) return false; const card=c.d.opts[a.i]; const di=S.disc.indexOf(card); if(di>=0) S.disc.splice(di,1); c.d.card=card;
          if(['monk','mart','mind'].includes(card)){ S.hand[seat].push(card); S.pub.unshift(nm(S,seat)+' lấy 1 lá từ chồng bài bỏ.'); finishCur(S,t); return true; } c.step=1; return true; }
        if(a.t!=='use') return false; const card=c.d.card; if(a.ok){ S.pub.unshift(nm(S,seat)+' lấy 1 lá từ chồng bài bỏ và dùng ngay: '+cardName(card)+'.'); startCur(S,seat,card,t); return true; } S.hand[seat].push(card); S.pub.unshift(nm(S,seat)+' lấy 1 lá từ chồng bài bỏ.'); finishCur(S,t); return true; }
      if(n===3){ if(c.step===0){ if(a.t!=='tgt'||!ok(a.to)) return false; note(S,seat,{k:'house',to:a.to,h:S.house[a.to]}); c.d.to=a.to; c.step=1; return true; }
        if(a.t!=='rev') return false; if(a.ok){ S.rev[c.d.to]=S.house[c.d.to]; S.pub.unshift(nm(S,seat)+' lật lá Nhà của '+nm(S,c.d.to)+': '+houseName(S.house[c.d.to])+'.'); } finishCur(S,t); return true; }
      if(n===4){ if(c.step===0){ if(a.t!=='tgt'||!ok(a.to)) return false; c.d.to=a.to; c.step=1; return true; }
        if(c.step===1){ if(a.t!=='look') return false; const to=c.d.to; if(a.what==='house'){ note(S,seat,{k:'house',to,h:S.house[to]}); c.d.viewed=-1; }
          else if(a.what==='token'){ if(!(a.i>=0&&a.i<S.tok[to].length)) return false; note(S,seat,{k:'token',to,v:S.tok[to][a.i]}); c.d.viewed=a.i; } else return false;
          if(S.tok[seat].length&&S.tok[to].length){ c.step=2; return true; } finishCur(S,t); return true; }
        if(a.t!=='swap') return false; if(a.mine>=0&&a.mine<S.tok[seat].length){ const to=c.d.to; const ti=c.d.viewed>=0?c.d.viewed:Math.floor(Math.random()*S.tok[to].length);
          const mine=S.tok[seat][a.mine], theirs=S.tok[to][ti]; S.tok[seat][a.mine]=theirs; S.tok[to][ti]=mine; note(S,seat,{k:'got',v:theirs}); S.pub.unshift(nm(S,seat)+' đổi 1 token Honor với '+nm(S,to)+'.'); } finishCur(S,t); return true; }
      if(n===5){ if(a.t==='skip'){ finishCur(S,t); return true; } if(a.t!=='tgt'||!ok(a.to,true)||S.tok[a.to].length<=S.tok[seat].length) return false; const i=Math.floor(Math.random()*S.tok[a.to].length); const v=S.tok[a.to].splice(i,1)[0]; S.tok[seat].push(v); note(S,seat,{k:'got',v}); S.pub.unshift(nm(S,seat)+' lấy 1 token Honor của '+nm(S,a.to)+'.'); finishCur(S,t); return true; }
      if(n===6){ if(a.t!=='tgt'||!ok(a.to,true)) return false; die(S,a.to,'bị Thẩm Phán '+nm(S,seat)+' kết án'); finishCur(S,t); return true; } }
    return false; }
  /* ---------- lật Nhà, chấm điểm ---------- */
  function startReveal(S,t){ S.stage='reveal'; S.sub=''; S.cur=null; S.turnAt=t; S.deadline=t+TM.reveal*1000;
    const live=S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0); live.forEach(i=>{ S.rev[i]=S.house[i]; });
    const ranks=sd=>live.filter(i=>side(S.house[i])===sd).map(i=>rankOf(S.house[i])).sort((a,b)=>a-b);
    let win=null, why='';
    const mm=S.mindBy; if(mm!=null&&S.alive[mm]){ const h=S.house[mm]; if(h==='R'){ win=null; why='Ronin giữ Chủ Mưu còn sống: không Nhà nào thắng vòng này.'; } else { win=side(h); why=nm(S,mm)+' lật Chủ Mưu: Nhà '+(win==='C'?'Hạc':'Sen')+' thắng vòng.'; } }
    else { const a=ranks('C'), b=ranks('L'); let r=0; for(let i=0;i<Math.max(a.length,b.length);i++){ if(a[i]===undefined&&b[i]===undefined) break; if(a[i]===undefined){ r=-1; break; } if(b[i]===undefined){ r=1; break; } if(a[i]!==b[i]){ r=a[i]<b[i]?1:-1; break; } }
      if(r>0){ win='C'; why='Nhà Hạc có người sống sót hạng cao nhất. Nhà Hạc thắng vòng.'; } else if(r<0){ win='L'; why='Nhà Sen có người sống sót hạng cao nhất. Nhà Sen thắng vòng.'; } else why='Hòa hoàn toàn, không Nhà nào thắng vòng này.'; }
    const gain={}; if(win){ S.house.forEach((h,i)=>{ if(side(h)===win){ const v=drawTok(S,i); if(v) gain[i]=1; } }); }
    S.house.forEach((h,i)=>{ if(h==='R'&&S.alive[i]){ const v=drawTok(S,i); if(v) gain[i]=1; } });
    S.res={win,why,gain,mind:S.mindBy==null?-1:S.mindBy}; S.lg.unshift(why); S.pub.unshift(why); }
  function afterReveal(S,t){ const totals=S.seats.map((p,i)=>tot(S,i)), mx=Math.max(...totals);
    if(mx>=WIN||!S.bag.length){ S.phase='over'; S.stage='over'; S.winners=totals.map((v,i)=>v===mx?i:-1).filter(i=>i>=0); S.winner=S.winners[0]; S.winTeam=mx>=WIN?'honor':'bag'; S.turnAt=t;
      S.lg.unshift(S.winners.map(i=>nm(S,i)).join(', ')+' thắng với '+mx+' điểm Honor!'); return; }
    S.stage='between'; S.turnAt=t; S.deadline=t+TM.round*1000; }
  /* ---------- áp dụng hành động ---------- */
  function apply(S,seat,a,t){
    if(!S||S.phase!=='play'||!a||!(seat>=0&&seat<S.N)) return false;
    if(S.stage==='draft1'){ if(a.t!=='pick'||S.keep[seat]!=null||!(a.i>=0&&a.i<3)) return false; S.keep[seat]=S.d1[seat].splice(a.i,1)[0];
      if(S.keep.every(x=>x!=null)){ for(let s=0;s<S.N;s++) S.d2[(s+1)%S.N]=S.d1[s]; S.d1=S.d1.map(()=>[]); S.stage='draft2'; S.pk={}; S.turnAt=t; S.deadline=t+TM.draft*1000; S.lg.unshift('Mỗi người nhận 2 lá từ người bên phải. Giữ 1 lá, bỏ lá còn lại vào giữa bàn.'); } return true; }
    if(S.stage==='draft2'){ if(a.t!=='pick'||S.pk[seat]||!(a.i>=0&&a.i<S.d2[seat].length)) return false; const d=S.d2[seat]; const c=d.splice(a.i,1)[0]; S.disc.push(d[0]); S.d2[seat]=[]; S.hand[seat]=[S.keep[seat],c]; S.pk[seat]=1;
      if(Object.keys(S.pk).length>=S.N){ S.keep=S.keep.map(()=>null); startNight(S,t); } return true; }
    if(S.stage==='night'){
      if(S.sub==='choose'){ if(S.skip||a.t!=='plays'||S.dec[seat]||!Array.isArray(a.cs)) return false; if(!elig(S).includes(seat)) return false; const k=PH[S.ph]; const cs=[]; const pool=S.hand[seat].slice();
        for(const c of a.cs){ const i=pool.indexOf(c); if(i<0||kind(c)!==k) return false; pool.splice(i,1); cs.push(c); } S.dec[seat]=cs; if(elig(S).every(s=>S.dec[s])) resolveChoose(S,t); return true; }
      if(S.sub==='resolve') return act(S,seat,a,t);
      if(S.sub==='react'){ const r=S.react; if(!r||seat!==r.tg||a.t!=='react') return false; const c=a.c; if(c!==null&&!r.opts.includes(c)) return false;
        if(c==='monk'){ S.hand[seat].splice(S.hand[seat].indexOf('monk'),1); S.pub.unshift(nm(S,seat)+' lật Tăng Gương! '+nm(S,r.killer)+' chết thay.'); if(!S.killMeta) S.killMeta={}; S.killMeta[r.killer]={by:seat,card:'monk',at:Date.now()}; S.alive[r.killer]=false; }
        else if(c==='mart'){ S.hand[seat].splice(S.hand[seat].indexOf('mart'),1); S.alive[seat]=false; const v=drawTok(S,seat); S.pub.unshift(nm(S,seat)+' lật Người Tử Vì Đạo, ngã xuống và nhận 1 token Honor.'); if(v) note(S,seat,{k:'got',v}); }
        else die(S,seat,'bị '+nm(S,r.killer)+' hạ',r.killer,r.by);
        finishCur(S,t); return true; }
      if(S.sub==='mind'){ if(S.skip||a.t!=='mind'||S.dec[seat]!=null||!mindHolders(S).includes(seat)) return false; S.dec[seat]=a.ok?1:0;
        if(a.ok){ S.hand[seat].splice(S.hand[seat].indexOf('mind'),1); S.mindBy=seat; S.pub.unshift(nm(S,seat)+' lật Chủ Mưu!'); }
        if(mindHolders(S).every(s=>S.dec[s]!=null)) startReveal(S,t); return true; } }
    return false; }
  function whoActs(S){ if(!S||S.phase!=='play') return [];
    if(S.stage==='draft1') return S.seats.map((p,i)=>i).filter(i=>S.keep[i]==null);
    if(S.stage==='draft2') return S.seats.map((p,i)=>i).filter(i=>!S.pk[i]);
    if(S.stage==='night'){ if(S.skip) return []; if(S.sub==='choose') return elig(S).filter(i=>!S.dec[i]); if(S.sub==='resolve') return S.cur?[S.cur.seat]:[]; if(S.sub==='react') return S.react?[S.react.tg]:[]; if(S.sub==='mind') return mindHolders(S).filter(i=>S.dec[i]==null); }
    return []; }
  function tick(S,t){ if(!S||S.phase!=='play'||t<S.deadline) return false;
    if(S.stage==='reveal'){ afterReveal(S,t); return true; }
    if(S.stage==='between'){ S.mindBy=null; newRound(S,t); return true; }
    if(S.stage==='night'&&S.skip){ if(S.sub==='mind') startReveal(S,t); else nextPhase(S,t); return true; }
    let did=false; const who=whoActs(S);
    for(const s of who){ const a=decide(S,s,t,true); if(a&&apply(S,s,a,t)) did=true; else if(S.stage==='night'&&S.sub==='resolve'&&S.cur&&S.cur.seat===s){ finishCur(S,t); did=true; } if(S.phase!=='play') break; }
    if(!did&&S.stage==='night'&&S.sub==='resolve'&&S.cur&&t>=S.deadline){ finishCur(S,t); did=true; }
    return did; }
  /* ---------- thông tin mỗi người biết ---------- */
  function known(S,me){ const m={}; m[me]=S.kn[me]; Object.keys(S.rev).forEach(i=>{ m[i]=S.rev[i]; }); (S.priv[me]||[]).forEach(n=>{ if(n.k==='house') m[n.to]=n.h; }); return m; }
  /* ---------- máy chơi ---------- */
  const SC={bas:5,shi:6,monk:4.2,mart:3,mind:4,spy:3,mys:3.6,trk1:3,trk2:2,trk3:2.6,trk4:2.4,trk5:2.4,trk6:4.6};
  const score=c=>{ const k=kind(c); return k==='trk'?(SC['trk'+num(c)]):(SC[k]||2); };
  function enemies(S,me,km){ const my=side(S.kn[me]); if(my==='R') return []; return S.seats.map((p,i)=>i).filter(i=>i!==me&&S.alive[i]&&km[i]&&side(km[i])!==my&&side(km[i])!=='R'); }
  function friends(S,me,km){ const my=side(S.kn[me]); return S.seats.map((p,i)=>i).filter(i=>i!==me&&km[i]&&(side(km[i])===my||side(km[i])==='R')); }
  function pickTarget(S,me,alive,km,lvl){ const my=side(S.kn[me]); let en=enemies(S,me,km); if(en.length&&lvl!=='easy'){ en.sort((a,b)=>rankOf(km[a])-rankOf(km[b])); return en[0]; }
    const fr=friends(S,me,km); let pool=S.seats.map((p,i)=>i).filter(i=>i!==me&&(!alive||S.alive[i])&&(lvl==='easy'||!fr.includes(i)||my==='R')); if(!pool.length) pool=S.seats.map((p,i)=>i).filter(i=>i!==me&&(!alive||S.alive[i])); return pool.length?rnd(pool):null; }
  function pickUnknown(S,me,km,alive){ const pool=S.seats.map((p,i)=>i).filter(i=>i!==me&&!km[i]&&(!alive||S.alive[i])); return pool.length?rnd(pool):pickTarget(S,me,alive,km,'easy'); }
  function decide(S,seat,t,force){ if(!S||S.phase!=='play') return null; const lvl=S.seats[seat].lvl||'med'; const wait=t<S.turnAt+1300+((seat*733)%3200);
    if(S.stage==='draft1'&&S.keep[seat]==null){ if(!force&&wait) return null; const d=S.d1[seat]; const sc=d.map(c=>score(c)+(Math.random()-.5)*(lvl==='easy'?6:lvl==='med'?2.4:1)); return {t:'pick',i:sc.indexOf(Math.max(...sc))}; }
    if(S.stage==='draft2'&&!S.pk[seat]){ if(!force&&wait) return null; const d=S.d2[seat]; const sc=d.map(c=>score(c)+(Math.random()-.5)*(lvl==='easy'?6:lvl==='med'?2.4:1)); return {t:'pick',i:sc.indexOf(Math.max(...sc))}; }
    if(S.stage!=='night') return null; const km=known(S,seat);
    if(S.sub==='choose'&&!S.skip&&!S.dec[seat]){ if(!force&&wait) return null; const k=PH[S.ph]; const cs=[]; const hand=S.hand[seat].filter(c=>kind(c)===k); const en=enemies(S,seat,km);
      hand.forEach(c=>{ const n=num(c); let p=.6;
        if(k==='spy'||k==='mys') p=.95; else if(k==='bas') p=lvl==='easy'?.5:(en.length?.95:.3); else if(k==='shi') p=lvl==='easy'?.5:.85;
        else if(n===6) p=en.length?.8:.2; else if(n===2) p=S.disc.length?.7:0; else if(n===5) p=S.seats.some((q,i)=>i!==seat&&S.alive[i]&&S.tok[i].length>S.tok[seat].length)?.6:0; else if(n===4) p=.45; else p=.6;
        if(force||Math.random()<p) cs.push(c); });
      return {t:'plays',cs}; }
    if(S.sub==='react'&&S.react&&S.react.tg===seat){ const o=S.react.opts; return {t:'react',c:o.includes('monk')?'monk':'mart'}; }
    if(S.sub==='mind'&&!S.skip&&S.dec[seat]==null&&mindHolders(S).includes(seat)){ if(!force&&wait) return null; return {t:'mind',ok:true}; }
    if(S.sub==='resolve'&&S.cur&&S.cur.seat===seat){ if(!force&&wait) return null; const c=S.cur, k=kind(c.card), n=num(c.card);
      if((k==='spy'||k==='mys')&&c.step===9) return {t:'ok'};
      if(k==='spy'||k==='mys') return {t:'tgt',to:pickUnknown(S,seat,km,false)};
      if(k==='bas'){ const to=pickTarget(S,seat,true,km,lvl); return to==null?null:{t:'tgt',to}; }
      if(k==='shi'){ if(c.step===0){ const to=pickTarget(S,seat,true,km,lvl); return to==null?null:{t:'tgt',to}; } const h=km[c.d.to]||S.house[c.d.to]; const my=side(S.kn[seat]); const bad=my!=='R'&&side(h)!==my&&side(h)!=='R'; return {t:'kill',ok:my==='R'?Math.random()<.5:bad}; }
      if(k==='trk'){
        if(n===1){ if(c.step===0){ const o=S.seats.map((p,i)=>i).filter(i=>i!==seat); const a=rnd(o); const b=rnd(o.filter(i=>i!==a)); if(b==null) return null; return {t:'tgt2',a,b}; }
          const my=side(S.kn[seat]); const ha=S.house[c.d.a], hb=S.house[c.d.b]; const bestOf=my==='R'?null:(side(ha)===my?c.d.a:(side(hb)===my?c.d.b:null)); const wk=h=>rankOf(h);
          // đổi nếu một người là bạn hạng cao, người kia là kẻ địch hạng thấp (tức chuyển hạng tốt sang phe địch là xấu) — chỉ đổi khi giúp phe mình
          let ok=false; if(my!=='R'){ const sa=side(ha),sb=side(hb); if(sa!==sb&&sa!=='R'&&sb!=='R'){ const mineIdx=sa===my?c.d.a:c.d.b, enIdx=sa===my?c.d.b:c.d.a; ok=wk(S.house[enIdx])<wk(S.house[mineIdx]); } } return {t:'swap',ok}; }
        if(n===2){ if(c.step===0){ const sc=c.d.opts.map(x=>score(x)+Math.random()); return {t:'take',i:sc.indexOf(Math.max(...sc))}; } return {t:'use',ok:['spy','mys'].includes(kind(c.d.card))||(kind(c.d.card)==='bas'||kind(c.d.card)==='shi'?true:false)}; }
        if(n===3){ if(c.step===0) return {t:'tgt',to:pickUnknown(S,seat,km,false)}; const h=S.house[c.d.to]; const my=side(S.kn[seat]); return {t:'rev',ok:my!=='R'&&side(h)!==my&&Math.random()<.5}; }
        if(n===4){ if(c.step===0) return {t:'tgt',to:pickUnknown(S,seat,km,false)}; if(c.step===1){ if(S.tok[c.d.to].length&&Math.random()<.6) return {t:'look',what:'token',i:Math.floor(Math.random()*S.tok[c.d.to].length)}; return {t:'look',what:'house'}; }
          let mine=-1,mv=99; S.tok[seat].forEach((v,i)=>{ if(v<mv){ mv=v; mine=i; } }); const seenV=(S.priv[seat]||[]).filter(x=>x.k==='token'&&x.to===c.d.to).pop(); return {t:'swap',mine:(seenV&&seenV.v>mv)?mine:-1}; }
        if(n===5){ const pool=S.seats.map((p,i)=>i).filter(i=>i!==seat&&S.alive[i]&&S.tok[i].length>S.tok[seat].length); return pool.length?{t:'tgt',to:rnd(pool)}:{t:'skip'}; }
        if(n===6){ const to=pickTarget(S,seat,true,km,lvl); return to==null?null:{t:'tgt',to}; } } }
    return null; }
  const botAction=(S,seat,t)=>decide(S,seat,t,false);
  const timeoutAction=(S,seat,t)=>decide(S,seat,t,true);
  return {PH,PN,TRK,kind,num,side,rankOf,cardName,houseName,newGame,apply,whoActs,tick,botAction,timeoutAction,known,tot,WIN,TM,mindHolders,elig,others};
})();
