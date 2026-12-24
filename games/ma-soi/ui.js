/* ===================== MA SÓI — GIAO DIỆN (bàn chơi kiểu Đêm Ninja, phong cách Trung Cổ) ===================== */
const WWUI=(()=>{
  const A=WWART;
  let curApi=null, sel=[], lastKey='', seenGid='', showRole=false, showCard='', showTeams=false, prevAl=null, lastDead=-1;
  const NAME=(S,i)=>S.seats[i].name;
  const tone=(f,d,o)=>{ try{ SFX.tone(f,d,o); }catch(e){} };
  const sfx={
    night(){ if(window.SFX&&SFX.cue&&SFX.cue('magic'))return; tone(240,1.5,{type:'sine',vol:.22,slide:420,attack:.25}); setTimeout(()=>tone(300,1.1,{type:'sine',vol:.16,slide:560,attack:.2}),900); },
    day(){ if(window.SFX&&SFX.cue&&SFX.cue('ding'))return; tone(880,.5,{type:'triangle',vol:.2}); setTimeout(()=>tone(1180,.7,{type:'triangle',vol:.16}),220); },
    die(){ if(window.SFX&&SFX.cue&&SFX.cue('boom'))return; tone(120,.7,{type:'sawtooth',vol:.18,slide:-40}); },
    pick(){ try{ SFX.pop(); }catch(e){} },
    win(){ try{ if(SFX.win&&SFX.ok&&SFX.ok()){ SFX.win(); return; } }catch(e){} [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.35,{type:'triangle',vol:.2}),i*160)); }
  };
  /* Tên bước đêm, hiện ở thanh tiêu đề và khung báo giữa bàn */
  const STEP={cupid:['Thần Tình Yêu thức dậy','Ghép đôi hai người'],wolf:['Bầy Sói thức dậy','Cả bầy chọn một người để cắn'],wolf2:['Bầy Sói nổi điên','Sói Con đã chết, bầy Sói cắn thêm một người'],
    wolfwitch:['Phù Thủy Sói thức dậy','Đi tìm Tiên Tri'],seer:['Tiên Tri thức dậy','Soi một người'],guard:['Bảo Vệ thức dậy','Che chắn một người'],
    witch:['Phù Thủy thức dậy','Bình cứu hay bình độc?'],priest:['Linh Mục thức dậy','Nước thánh trong tay'],oldwoman:['Bà Già thức dậy','Đuổi một người khỏi làng']};
  const HOW={wolf:'chết trong đêm',poison:'chết trong đêm',water:'bị nước thánh thiêu',vote:'bị treo cổ',hunter:'bị Thợ Săn bắn',love:'chết theo người yêu'};
  const FX={wolf:'night',poison:'night',water:'fire',vote:'rope',hunter:'shot',love:'heart'};

  /* hành động của mình ở bước hiện tại */
  const isGM=(S,ME)=>ME>=0&&S.gm>=0&&ME===S.gm;
  function act(S,ME){ if(ME<0||isGM(S,ME)||S.phase!=='play'||!WW.whoActs(S).includes(ME)) return null;
    const al=i=>S.alive[i], oth=i=>al(i)&&i!==ME, nb=i=>al(i)&&!WW.isBiter(S.role[i]), nt=S.nt, one=t=>s=>({t,to:s[0]});
    if(S.stage==='night') switch(S.step){
      case 'cupid': return {k:'cupid',m:2,pick:al,ttl:'Thần Tình Yêu',txt:'Chạm chọn hai người để ghép đôi (có thể gồm cả bạn).',go:'Ghép đôi',mk:s=>({t:'pair',a:s[0],b:s[1]})};
      case 'wolf': return {k:'wolf',m:1,pick:nb,ttl:'Bầy Sói',txt:'Chạm chọn người cả bầy sẽ cắn đêm nay.',go:'Cắn',mk:one('kill')};
      case 'wolf2': return {k:'wolf',m:1,pick:i=>nb(i)&&i!==nt.victim,ttl:'Bầy Sói nổi điên',txt:'Sói Con đã chết. Chọn thêm người thứ hai để cắn.',go:'Cắn',mk:one('kill')};
      case 'wolfwitch': return {k:'see',m:1,pick:oth,ttl:'Phù Thủy Sói',txt:'Chạm chọn một người để xem có phải Tiên Tri không.',go:'Soi',mk:one('see')};
      case 'seer': return {k:'see',m:1,pick:oth,ttl:S.role[ME]==='apprentice'?'Tiên Tri Tập Sự':'Tiên Tri',txt:'Chạm chọn một người để xem có phải Ma Sói không.',go:'Soi',mk:one('see')};
      case 'guard': return {k:'guard',m:1,pick:i=>al(i)&&i!==S.lastGuard,ttl:'Bảo Vệ',txt:'Chạm chọn người để bảo vệ đêm nay (có thể là bạn).'+(S.lastGuard>=0?' Không được chọn lại '+NAME(S,S.lastGuard)+'.':''),go:'Bảo vệ',skip:'Không bảo vệ ai',mk:one('guard')};
      case 'witch': return {k:'witch',m:1,pick:i=>oth(i)&&S.poi,ttl:'Phù Thủy',txt:'',go:'Đầu độc',skip:'Bỏ qua',mk:one('poison')};
      case 'priest': return {k:'priest',m:1,pick:oth,ttl:'Linh Mục',txt:'Chạm chọn người để tạt nước thánh. Nếu là Ma Sói, người đó chết. Cả ván chỉ dùng được một lần.',go:'Tạt nước thánh',skip:'Để dành',mk:one('water')};
      case 'oldwoman': return {k:'exile',m:1,pick:i=>oth(i)&&i!==S.lastExile,ttl:'Bà Già',txt:'Chạm chọn người phải rời làng: ngày mai họ không được nói và không được bỏ phiếu.',go:'Đuổi khỏi làng',skip:'Không đuổi ai',mk:one('exile')}; }
    if(S.stage==='talk') return {k:'talk'};
    if(S.stage==='vote'){ const r2=S.vround>1;
      return {k:'vote',m:1,pick:i=>oth(i)&&WW.votable(S,i),ttl:r2?'Bỏ phiếu lại':'Bỏ phiếu treo cổ',txt:(r2?'Hòa phiếu. Chỉ chọn một trong: '+S.cands.map(i=>NAME(S,i)).join(', ')+'.':'Chạm chọn người bạn nghi là Ma Sói.')+(S.role[ME]==='mayor'?' Phiếu của bạn tính là hai.':''),go:'Bỏ phiếu',skip:'Bỏ phiếu trắng',mk:one('vote')}; }
    if(S.stage==='hunter') return {k:'hunter',m:1,pick:al,ttl:'Thợ Săn',txt:'Bạn vừa gục xuống. Chọn một người để bắn!',go:'Bắn',mk:one('shoot')};
    return null; }

  /* ai được thấy vai của ai */
  function vis(S,ME,i){ if(S.phase==='over'||S.revealed[i]||isGM(S,ME)) return true; if(i===S.gm) return false; if(ME<0) return false; if(i===ME) return true;
    const me=S.role[ME], r=S.role[i];
    if((WW.isBiter(me)||me==='minion')&&WW.isBiter(r)) return true;
    if(me==='siblings'&&r==='siblings') return true; return false; }
  function mates(S,ME){ const me=S.role[ME]; return S.seats.map((p,i)=>i).filter(i=>i!==ME&&(
    ((WW.isBiter(me)||me==='minion')&&WW.isBiter(S.role[i]))||(me==='siblings'&&S.role[i]==='siblings'))); }

  function head(S,ME){ const n=S.night;
    if(S.phase==='over') return [S.winTeam==='wolf'?'Ma Sói thắng!':S.winTeam==='tanner'?'Kẻ Chán Đời thắng!':S.winTeam==='lovers'?'Cặp Đôi thắng!':'Dân làng thắng!','Ván đã kết thúc',false];
    if(S.stage==='night'){ const s=STEP[S.step]||['Màn đêm','']; return ['Đêm '+n+' · '+s[0],s[1],true]; }
    if(S.stage==='talk') return ['Ngày '+n+' · Thảo luận','Bàn bằng micro hoặc chat xem ai là Ma Sói',true];
    if(S.stage==='vote') return S.vround>1?['Ngày '+n+' · Bỏ phiếu lại','Chỉ chọn giữa những người hòa phiếu',true]:['Ngày '+n+' · Bỏ phiếu','Chọn người sẽ bị treo cổ',true];
    return ['Thợ Săn ra tay','Phát súng cuối cùng',true]; }

  function panel(S,ME,a,esc){
    if(S.phase==='over') return ''; if(isGM(S,ME)) return gmPanel(S,esc); if(ME<0) return DD.pn('Bạn đang xem ván này.','info');
    if(!S.alive[ME]&&!(a&&a.k==='hunter')) return DD.pn('Bạn đã chết. Hãy im lặng xem tiếp, không tiết lộ vai của ai nhé.','info');
    if(!a){
      if(S.stage==='night'){ const mine=WW.actors(S).includes(ME);
        if(mine&&!S.skip&&S.nt.done[ME]) return DD.pn('Bạn đã chọn xong. Chờ những người khác…','info');
        return DD.pn('<div class="ms-moon"></div>Hãy nhắm mắt và im lặng. Khi đến lượt vai của bạn, màn hình sẽ báo.','sleep'); }
      if(S.stage==='talk') return DD.pn(S.exiled===ME?'Bà Già đã đuổi bạn khỏi làng: hôm nay bạn không được nói và không được bỏ phiếu.':'Bạn đã sẵn sàng. Chờ mọi người ('+Object.keys(S.ready).length+'/'+WW.alives(S).filter(i=>WW.canSpeak(S,i)).length+')…','info');
      if(S.stage==='vote') return DD.pn(S.votes[ME]!=null?'Bạn đã bỏ phiếu. Chờ mọi người…':S.noVote[ME]?'Bạn không còn quyền bỏ phiếu.':'Hôm nay bạn không được bỏ phiếu.','info');
      if(S.stage==='hunter') return DD.pn('Thợ Săn đang chọn người để bắn…','sleep');
      return ''; }
    if(a.k==='talk'){ const n=Object.keys(S.ready).length, t=WW.alives(S).filter(i=>WW.canSpeak(S,i)).length;
      return DD.pn('<h4>Cả làng bàn luận</h4><p>Dùng <b>micro</b> hoặc <b>chat</b> để tìm ra Ma Sói. Khi ai cũng sẵn sàng, cả làng chuyển sang bỏ phiếu.</p><div class="dd-bt"><button class="dd-b pri" data-ready="1">Sẵn sàng bỏ phiếu ('+n+'/'+t+')</button></div>'); }
    const nm=sel.map(i=>esc(NAME(S,i))).join(', '), ok=sel.length===a.m;
    let h='<h4>'+esc(a.ttl)+'</h4>';
    if(a.k==='witch'){ const V=S.nt.victims.filter(v=>v>=0);
      h+='<p>'+(V.length?'Đêm nay <b>'+V.map(v=>esc(NAME(S,v))).join(' và ')+'</b> bị Ma Sói cắn.':'Đêm nay Ma Sói không cắn ai.')+' Mỗi đêm chỉ dùng được một bình.</p><div class="ms-pots"><span class="ms-pot h'+(S.heal?'':' off')+'"><i></i>Bình cứu<b>'+(S.heal?'còn':'đã dùng')+'</b></span><span class="ms-pot p'+(S.poi?'':' off')+'"><i></i>Bình độc<b>'+(S.poi?'còn':'đã dùng')+'</b></span></div>';
      if(S.poi) h+='<p>Muốn đầu độc ai thì chạm chọn người đó.'+(nm?' Đã chọn: <b>'+nm+'</b>':'')+'</p>';
      h+='<div class="dd-bt">'+(S.heal?V.map(v=>'<button class="dd-b grn" data-heal="'+v+'">Cứu '+esc(NAME(S,v))+'</button>').join(''):'')
        +(S.poi?'<button class="dd-b pri" data-go="1" '+(ok?'':'disabled')+'>Đầu độc</button>':'')+'<button class="dd-b" data-skip="1">Bỏ qua</button></div>';
      return DD.pn(h); }
    h+='<p>'+esc(a.txt)+(nm?' Đã chọn: <b>'+nm+'</b>':'')+'</p><div class="dd-bt"><button class="dd-b pri" data-go="1" '+(ok?'':'disabled')+'>'+esc(a.go)+'</button>'+(a.skip?'<button class="dd-b" data-skip="1">'+esc(a.skip)+'</button>':'')+'</div>';
    return DD.pn(h); }

  /* Bảng điều khiển của người làm quản trò: lời dẫn, ai đã chọn gì, nút Tiếp */
  function gmPanel(S,esc){ const nt=S.nt||{}, N=i=>'<b>'+esc(NAME(S,i))+'</b>', R=i=>esc(WW.RN[S.role[i]]||''), L=[]; let say='', go='Tiếp', warn='';
    if(S.stage==='night'){ const s=STEP[S.step]||['Màn đêm',''], ac=WW.actors(S), left=WW.whoActs0(S);
      say=left.length||S.skip&&!ac.length?s[0]+'. '+s[1]+(/[.?!]$/.test(s[1])?'':'.'):(SN[S.step]||'')+' đi ngủ.';
      if(!ac.length) L.push('Vai này không còn ai sống (hoặc không có trong ván). Vẫn đọc lời dẫn để không ai đoán được.');
      ac.forEach(i=>{ const d=S.step==='wolf'?nt.wv[i]!=null:S.step==='wolf2'?nt.wv2[i]!=null:!!nt.done[i];
        let what=''; if(S.step==='wolf'&&nt.wv[i]!=null) what=' cắn '+N(nt.wv[i]); if(S.step==='wolf2'&&nt.wv2[i]!=null) what=' cắn '+N(nt.wv2[i]);
        L.push(N(i)+' ('+R(i)+'): '+(d?'<span class="ok">đã chọn</span>'+what:'<span class="wt">đang chọn…</span>')); });
      const sl=S.seerLog.filter(x=>x.n===S.night), wl=S.wwLog.filter(x=>x.n===S.night);
      if(S.step==='seer') sl.forEach(x=>L.push('Tiên Tri soi '+N(x.to)+': '+(x.wolf?'<span class="wf">là Sói</span>':'không phải Sói')));
      if(S.step==='wolfwitch') wl.forEach(x=>L.push('Phù Thủy Sói soi '+N(x.to)+': '+(x.hit?'<span class="wf">là Tiên Tri</span>':'không phải Tiên Tri')));
      if(S.step==='cupid'&&S.lovers.length===2) L.push('Ghép đôi '+N(S.lovers[0])+' và '+N(S.lovers[1])+'.');
      if(S.step==='guard'&&ac.some(i=>nt.done[i])) L.push(nt.guard>=0?'Bảo vệ '+N(nt.guard)+'.':'Đêm nay Bảo Vệ không che ai.');
      if(S.step==='witch'){ L.push('Bị cắn: '+((nt.victims||[]).filter(v=>v>=0).map(N).join(', ')||'không ai')+'.'); if(nt.healed.length) L.push('Phù Thủy cứu '+nt.healed.map(N).join(', ')+'.'); if(nt.poison>=0) L.push('Phù Thủy đầu độc '+N(nt.poison)+'.'); }
      if(S.step==='priest'&&nt.water>=0) L.push('Tạt nước thánh vào '+N(nt.water)+'.');
      if(S.step==='oldwoman'&&nt.exile>=0) L.push('Đuổi '+N(nt.exile)+' khỏi làng.');
      if(left.length) warn='Còn người chưa chọn. Bấm Tiếp là bỏ qua lượt của họ'+(S.step==='wolf'||S.step==='wolf2'?' (Sói chưa chọn xong thì cắn ngẫu nhiên)':'')+'.';
      go='Tiếp: gọi bước sau'; }
    else if(S.stage==='talk'){ const sp=WW.alives(S).filter(i=>WW.canSpeak(S,i)), rd=sp.filter(i=>S.ready[i]).length;
      say='Trời sáng. '+(S.lg.find(x=>/^Trời sáng/.test(x))||'').replace(/^Trời sáng\.\s*/,'')+' Cả làng bàn luận xem ai là Ma Sói.';
      L.push('Đã sẵn sàng bỏ phiếu: '+rd+'/'+sp.length+' người.'); go='Bắt đầu bỏ phiếu'; }
    else if(S.stage==='vote'){ const vs=WW.alives(S).filter(i=>WW.canVote(S,i)), vd=vs.filter(i=>S.votes[i]!=null);
      say=S.vround>1?'Hòa phiếu. Cả làng bỏ phiếu lại giữa những người hòa.':'Đến giờ bỏ phiếu treo cổ.';
      L.push('Đã bỏ phiếu: '+vd.length+'/'+vs.length+' người.'); vd.forEach(i=>L.push(N(i)+' → '+(S.votes[i]>=0?N(S.votes[i]):'bỏ phiếu trắng')));
      if(vd.length<vs.length) warn='Ai chưa bỏ phiếu thì tính là bỏ phiếu trắng.'; go='Chốt phiếu'; }
    else if(S.stage==='hunter'){ say='Thợ Săn '+esc(NAME(S,S.hunt))+' giương súng lên…'; L.push('Chờ Thợ Săn chọn người để bắn.'); warn='Bấm Tiếp thì súng tự bắn một người ngẫu nhiên.'; go='Tiếp'; }
    return DD.pn('<h4>Bạn là quản trò</h4><p class="ms-gs">Đọc cho cả làng: <q>'+say+'</q></p>'+(L.length?'<div class="ms-gl">'+L.map(x=>'<p>'+x+'</p>').join('')+'</div>':'')+(warn?'<p class="ms-gw">'+warn+'</p>':'')+'<div class="dd-bt"><button class="dd-b pri" data-gm="1">'+esc(go)+'</button></div>','ms-gm'); }

  /* thứ tự các bước: đêm (theo vai có trong ván) và ngày */
  const SN={cupid:'Thần Tình Yêu',wolf:'Bầy Sói',wolf2:'Sói nổi điên',wolfwitch:'Phù Thủy Sói',seer:'Tiên Tri',guard:'Bảo Vệ',witch:'Phù Thủy',priest:'Linh Mục',oldwoman:'Bà Già'};
  const SI={cupid:'cupid',wolf:'wolf',wolf2:'wolfcub',wolfwitch:'wolfwitch',seer:'seer',guard:'guard',witch:'witch',priest:'priest',oldwoman:'oldwoman'};
  function track(S){ if(S.phase==='over') return ''; let L=[], cur=-1, ttl;
    if(S.stage==='night'){ ttl='Đêm '+S.night+' · thứ tự gọi';
      L=(S.steps||[]).filter(s=>!(s==='cupid'&&S.night>1)&&!(s==='wolf2'&&!(S.nt&&S.nt.rage))).map(s=>({k:s,n:SN[s],ic:SI[s]})); cur=L.findIndex(x=>x.k===S.step); }
    else { ttl='Ngày '+S.night; L=[{k:'talk',n:'Bàn luận',ic:''},{k:'vote',n:S.vround>1?'Bỏ phiếu lại':'Bỏ phiếu',ic:''}]; if(S.stage==='hunter') L.push({k:'hunter',n:'Thợ Săn bắn',ic:'hunter'}); cur=L.findIndex(x=>x.k===S.stage); }
    if(!L.length) return '';
    return '<div class="ms-trk"><small>'+ttl+'</small><ol>'+L.map((x,j)=>'<li class="'+(j<cur?'d':j===cur?'c':'')+'">'+(x.ic&&WW.RN[x.ic]?A.icon(x.ic):'<i class="'+x.k+'"></i>')+'<span>'+x.n+'</span></li>').join('')+'</ol></div>'; }

  /* điều mình biết riêng: kết quả soi, ghi chú của quản trò */
  function notes(S,ME,esc){ if(ME<0) return ''; const L=[];
    S.seerLog.filter(x=>x.by===ME).forEach(x=>L.push('Đêm '+x.n+': <b>'+esc(NAME(S,x.to))+'</b> '+(x.wolf?'<span class="ms-w">là Ma Sói</span>':'không phải Sói')+'.'));
    S.wwLog.filter(x=>x.by===ME).forEach(x=>L.push('Đêm '+x.n+': <b>'+esc(NAME(S,x.to))+'</b> '+(x.hit?'<span class="ms-w">là Tiên Tri</span>':'không phải Tiên Tri')+'.'));
    (S.notes[ME]||[]).slice().reverse().forEach(t=>L.push(esc(t)));
    if(!L.length) return '';
    return '<details class="dd-lg" open><summary>Điều bạn biết (riêng bạn)</summary>'+L.reverse().map(x=>'<p>'+x+'</p>').join('')+'</details>'; }

  /* ===== bàn chơi ===== */
  const dieT={}; let dieTm=null; const HIT=700, DIE=3200;
  function table(S,ME,esc,a){
    const N=S.seats.length, base=ME>=0?ME:0, now=Date.now(), night=S.stage==='night'&&S.phase==='play';
    const SC=isPort()?(N<=6?1.12:N<=9?1:.9):N<=5?1.2:N<=7?1.1:N<=9?1:N<=11?.92:.86;
    const LAYOUTS={5:{b:1,r:1,t:2,l:1},6:{b:2,r:1,t:2,l:1},7:{b:3,r:1,t:2,l:1},8:{b:2,r:2,t:2,l:2},9:{b:3,r:2,t:2,l:2},10:{b:3,r:2,t:3,l:2},11:{b:3,r:2,t:4,l:2},12:{b:3,r:2,t:5,l:2}};
    const PORT=isPort(), LP={5:{b:1,r:1,t:2,l:1},6:{b:2,r:1,t:2,l:1},7:{b:3,r:1,t:2,l:1},8:{b:2,r:2,t:2,l:2},9:{b:3,r:2,t:2,l:2},10:{b:3,r:2,t:3,l:2},11:{b:3,r:3,t:2,l:3},12:{b:3,r:3,t:3,l:3}};
    const LY=(PORT?LP:LAYOUTS)[N]||{b:1,r:1,t:Math.max(0,N-3),l:1};
    const xL=PORT?.04:.05, xR=PORT?.96:.95, yT=PORT?.18:.18, yB=PORT?.86:.74;
    const slots=[{x:.5,y:yB,e:'B'}];
    const tB=(i,c,lf)=>PORT&&c===1?(lf?.36:.68):(i+1)/(c+1);
    const bEx=LY.b-1, bL=Math.ceil(bEx/2), bR=bEx-bL;
    for(let i=0;i<bR;i++){ const t=tB(i,bR,0); slots.push({x:.5+t*(xR-.5),y:yB,e:'B'}); }
    const tS=(i,c)=>c===2?(PORT?[.18,.82]:[.16,.84])[i]:PORT&&c===3?[.3,.53,.76][i]:(i+1)/(c+1);
    for(let i=0;i<LY.r;i++){ const t=tS(i,LY.r); slots.push({x:xR,y:yB-t*(yB-yT),e:'R'}); }
    const tT=(i,c)=>PORT&&c>=3?(c===3?[.22,.5,.78]:[.12,.37,.63,.88,.5])[i]:(i+1)/(c+1);
    for(let i=0;i<LY.t;i++){ const t=tT(i,LY.t); slots.push({x:xR-t*(xR-xL),y:yT,e:'T'}); }
    for(let i=0;i<LY.l;i++){ const t=tS(i,LY.l); slots.push({x:xL,y:yT+t*(yB-yT),e:'L'}); }
    for(let i=0;i<bL;i++){ const t=tB(i,bL,1); slots.push({x:xL+t*(.5-xL),y:yB,e:'B'}); }
    while(slots.length<N){ const k=slots.length, g=k*2*Math.PI/N; slots.push({x:.5+.35*Math.cos(g),y:.5+.3*Math.sin(g),e:''}); }
    /* Bàn nhìn xa gần (như trò Ninja): mép trên (xa) hẹp lại, ghế ở xa nhỏ, ghế ở gần to */
    const WT=PORT?(N>=10?.82:N>=8?.66:.70):.82, SF=PORT?.72:.80, SN=PORT?.88:.96;
    slots.forEach(o=>{ const t=Math.max(0,Math.min(1,(o.y-yT)/((yB-yT)||1))); o.t=t;
      const wf=WT+(1-WT)*t; o.x=.5+(o.x-.5)*wf; o.ds=SF+(SN-SF)*t; });
    const pos=i=>slots[(i-base+N)%N]||slots[0];
    /* ai vừa chết: hiện hiệu ứng trên ghế người đó */
    const ak=S.gid, alv=S.alive.slice();
    if(prevAl&&prevAl.k===ak) alv.forEach((v,i)=>{ if(!v&&prevAl.a[i]&&dieT[ak+':'+i]==null){ dieT[ak+':'+i]=now; sfx.die(); } });
    prevAl={k:ak,a:alv};
    const pend=S.seats.map((p,i)=>{ const t0=dieT[ak+':'+i]; return t0!=null&&now-t0<DIE?DIE-(now-t0):1e9; }).reduce((m,v)=>Math.min(m,v),1e9);
    clearTimeout(dieTm); if(pend<1e9) dieTm=setTimeout(rerender,Math.min(pend,HIT)+40);
    /* phiếu Sói đêm nay (chỉ bầy Sói thấy) */
    const wv={}; if(ME>=0&&WW.isBiter(S.role[ME])&&night&&(S.step==='wolf'||S.step==='wolf2')) Object.values(S.step==='wolf'?S.nt.wv:S.nt.wv2).forEach(v=>wv[v]=(wv[v]||0)+1);
    const vc={}; if(S.stage==='vote'&&S.phase==='play') Object.keys(S.votes).forEach(f=>{ const v=S.votes[f]; if(v>=0) vc[v]=(vc[v]||0)+(S.role[f]==='mayor'?2:1); });
    const AX=abilityFx(S,ME,now);
    const seen={}; if(ME>=0){ S.seerLog.filter(x=>x.by===ME).forEach(x=>seen[x.to]=x.wolf?'w':'v'); S.wwLog.filter(x=>x.by===ME).forEach(x=>seen[x.to]=x.hit?'s':'n'); }
    const love=ME>=0&&(S.lovers.includes(ME)||S.role[ME]==='cupid')?S.lovers:[];
    const actNow=night?WW.actors(S).filter(i=>!S.nt.done[i]):[];
    const seats=S.seats.map((p,i)=>{ const pp=pos(i), cl=['e'+pp.e];
      const t0=dieT[ak+':'+i], el=t0==null?-1:now-t0, fresh=el>=0&&el<HIT, fx=el>=0&&el<DIE;
      const gmS=i===S.gm, dead=!S.alive[i]&&!fresh&&!gmS, v=vis(S,ME,i), r=S.role[i], can=!!(a&&a.pick&&a.pick(i));
      if(i===ME) cl.push('me'); if(gmS) cl.push('gm'); if(dead) cl.push('dead'); if(can) cl.push('can'); if(sel.includes(i)) cl.push('sel'); if(a&&a.k==='witch'&&S.nt.victims.includes(i)) cl.push('bit');
      if(fx) cl.push('hit'); if(S.stage==='hunter'&&S.hunt===i) cl.push('act'); if(v&&!can) cl.push('rv');
      const tm=v?WW.teamOf(r):'', col=v?A.TEAM[tm]:null;
      const img=v&&!gmS?'assets/roles/'+r+'.webp?v=5':A.UNK;
      const bd=[];
      if(wv[i]) bd.push('<em class="b wv" title="Số Sói chọn">'+wv[i]+'</em>');
      if(S.stage==='vote'&&S.alive[i]&&S.votes[i]!=null) bd.push('<s class="ok">✔</s>');
      if(S.stage==='talk'&&S.alive[i]&&S.ready[i]) bd.push('<s class="ok">✔</s>');
      if(love.includes(i)) bd.push('<s class="lv">❤</s>');
      if(dead) bd.push('<s class="dd">✝</s>');
      const tg=[];
      if(gmS) tg.push('<i class="gmt">Quản trò</i>');
      if(v&&i!==ME&&!gmS) tg.push('<i class="rl" data-rcard="'+r+'" style="--tc:'+col[0]+'">'+WW.RN[r]+'</i>');
      if(seen[i]) tg.push({w:'<i class="wf">Là Sói</i>',v:'<i class="ok">Không phải Sói</i>',s:'<i class="wf">Tiên Tri!</i>',n:'<i class="ok">Không phải Tiên Tri</i>'}[seen[i]]);
      if(vc[i]) tg.push('<i class="vt"><u>'+vc[i]+'</u> phiếu</i>');
      if(a&&a.k==='witch'&&S.nt.victims.includes(i)) tg.push('<i class="wf">Bị Sói cắn</i>');
      if(S.exiled===i&&S.alive[i]) tg.push('<i class="ex">Bị đuổi</i>');
      if(S.noVote[i]&&S.alive[i]) tg.push('<i class="ex">Mất phiếu</i>');
      const o=S.out[i], fk=fx&&o?(FX[o.how]||'night'):'';
      return '<div class="ms-st '+cl.join(' ')+'" data-seat="'+i+'" style="left:'+(pp.x*100).toFixed(1)+'%;top:'+(pp.y*100).toFixed(1)+'%;--sc:'+(SC*(pp.ds||1)).toFixed(3)+';z-index:'+(3+Math.round((pp.t||0)*14))+(col?';--t1:'+col[0]+';--t2:'+col[1]:'')+'" '+(can?'data-p="'+i+'"':v?'data-rcard="'+r+'"':'')+'>'
        +'<span class="ms-av'+(v?' kn':'')+'"><img src="'+img+'" alt="" draggable="false">'+(AX[i]?'<i class="ax '+AX[i].k+'" data-an="1" data-v="'+AX[i].id+'" data-k="ax" style="animation-delay:'+(AX[i].t-now)+'ms"><b></b></i>':'')+(fk?'<i class="fx '+fk+'" data-an="1" data-v="'+i+'" data-k="'+fk+'" style="animation-delay:'+(-el)+'ms"></i>':'')+'</span>'
        +bd.join('')
        +'<div class="lab"><b>'+Table.API.chip(i,'s')+'<span>'+esc(p.name)+'</span>'+(i===ME?'<span class="me"> (bạn)</span>':'')+'</b>'+(tg.length?'<div class="tg">'+tg.join('')+'</div>':'')+'</div></div>'; }).join('');
    /* giữa bàn: trăng hoặc mặt trời, số đêm/ngày */
    const vn=visNight, cen='<div class="ms-cen '+(vn?'n':'d')+'"><b>'+(S.phase==='over'?'Kết thúc':(vn?'Đêm ':'Ngày ')+(vn?S.night:S.vres&&vrOn(S)?S.vres.d:S.night))+'</b>'+(S.phase==='over'?'':'<small>Còn '+S.alive.filter(Boolean).length+'/'+(N-(S.gm>=0?1:0))+' người</small>')+'</div>';
    const fire='<div class="ms-fire"><i></i><i></i><i></i><b></b><b></b><b></b></div>';
    return '<div class="nj-tb ms-tb" data-fit="1" data-port="'+(PORT?1:0)+'"><div class="nj-ring ms-ring'+(vn?' night':'')+'" data-fit="1" data-port="'+(PORT?1:0)+'" data-n="'+N+'" style="--tw:'+((1-WT)/2*100).toFixed(1)+'%">'+(PORT?A.TBLP:A.TBL)+cen+fire+seats+'</div></div>'; }

  /* hiệu ứng năng lực: chỉ người được biết mới thấy */
  const axE=[]; let axP=null, axTm=null; const AXD=2800;
  function abilityFx(S,ME,now){ const r=ME>=0?S.role[ME]:'', nt=S.nt||{}, cur={g:S.gid,sl:S.seerLog.length,wl:S.wwLog.length,gd:nt.guard,hl:(nt.healed||[]).join(','),po:nt.poison,wa:nt.water,ex:nt.exile,lv:S.lovers.join(','),wv:ME>=0&&nt.wv?nt.wv[ME]:null,wv2:ME>=0&&nt.wv2?nt.wv2[ME]:null,rv:Object.keys(S.revealed).join(','),xl:S.exiled,rl:r,th:S.toughHit};
    const P=axP; axP=cur; const add=(i,k,t)=>{ if(i!=null&&i>=0) axE.push({i,k,t:t||now,id:k+i+':'+now}); };
    if(P&&P.g===S.gid){ const mine=ME>=0;
      if(mine&&S.seerLog.length>P.sl){ const e=S.seerLog[S.seerLog.length-1]; if(e.by===ME) add(e.to,'see'); }
      if(mine&&S.wwLog.length>P.wl){ const e=S.wwLog[S.wwLog.length-1]; if(e.by===ME) add(e.to,'see2'); }
      if(r==='guard'&&nt.guard!==P.gd&&nt.guard>=0) add(nt.guard,'shield');
      if(r==='witch'&&cur.hl!==P.hl&&nt.healed.length) add(nt.healed[nt.healed.length-1],'heal');
      if(r==='witch'&&nt.poison!==P.po&&nt.poison>=0) add(nt.poison,'poison');
      if(r==='priest'&&nt.water!==P.wa&&nt.water>=0) add(nt.water,'water');
      if(r==='oldwoman'&&nt.exile!==P.ex&&nt.exile>=0) add(nt.exile,'exile');
      if(cur.lv!==P.lv&&S.lovers.length===2&&(r==='cupid'||S.lovers.includes(ME))) S.lovers.forEach(i=>add(i,'love'));
      if(cur.wv!=null&&cur.wv!==P.wv) add(cur.wv,'claw'); if(cur.wv2!=null&&cur.wv2!==P.wv2) add(cur.wv2,'claw');
      if(cur.rv!==P.rv){ const t0=vrOn(S)?vrT[S.gid+':'+S.vres.d]+VRD:now; Object.keys(S.revealed).filter(x=>!P.rv.split(',').includes(x)).forEach(x=>add(+x,S.role[x]==='idiot'?'fool':'crown',t0)); }
      if(S.exiled!==P.xl&&S.exiled>=0&&S.stage!=='night') add(S.exiled,'exile');
      if(P.rl==='cursed'&&r==='wolf') add(ME,'wolfify');
      if(r==='tough'&&S.toughHit===ME&&P.th!==ME) add(ME,'claw'); }
    const out={}; let nx=1e9; for(let j=axE.length-1;j>=0;j--){ const e=axE[j], el=now-e.t; if(el>AXD){ axE.splice(j,1); continue; } if(el<0){ nx=Math.min(nx,-el); continue; } if(!out[e.i]) out[e.i]=e; nx=Math.min(nx,AXD-el); }
    clearTimeout(axTm); if(nx<1e9) axTm=setTimeout(rerender,nx+40); return out; }

  /* thanh thông báo: người chết (đỏ) · đến lượt bạn (giấy da) · tin mới (gỗ) */
  const bnT={}; let bnTm=null;
  function banner(S,ME,a,over,quiet){ const now=Date.now(), ak=S.gid; let kind='phase', ttl='', tx='', wait=0;
    const dead=S.seats.map((p,i)=>i).filter(i=>{ const t0=dieT[ak+':'+i]; return t0!=null&&now-t0>=HIT&&now-t0<DIE; });
    if(over){ ttl=S.lg[0]||''; }
    else if(dead.length){ kind='kill'; ttl=dead.map(i=>NAME(S,i)+(i===ME?' (bạn)':'')).join(', ')+' đã chết'; const o=S.out[dead[0]]; tx=o?HOW[o.how]||'':''; if(tx) tx=tx.charAt(0).toUpperCase()+tx.slice(1); wait=DIE-(now-Math.max(...dead.map(i=>dieT[ak+':'+i]))); }
    else if(a){ kind='turn'; ttl='Đến lượt bạn'; tx=a.k==='talk'?'Bàn luận rồi bấm Sẵn sàng':a.k==='witch'?'Dùng bình cứu, bình độc, hay bỏ qua':a.txt||''; }
    else { const nw=S.lg[0]||''; if(!nw||/buông xuống, cả làng đi ngủ/.test(nw)||nw==='Đến giờ bỏ phiếu treo cổ.') return ''; ttl=nw; }
    if(quiet&&kind!=='kill') return '';
    const bk=ak+':'+kind+':'+ttl; if(bnT[bk]==null) bnT[bk]=now;
    const life=kind==='turn'?3500:kind==='phase'&&!over?4500:0;
    if(life&&now-bnT[bk]>life) return '';
    if(life) wait=Math.max(wait,life-(now-bnT[bk])+100);
    clearTimeout(bnTm); if(wait>0) bnTm=setTimeout(rerender,wait+60);
    return '<div class="nj-bn ms-bn '+kind+'"><div><b>'+curApi.esc(ttl)+'</b>'+(tx?'<span>'+curApi.esc(tx)+'</span>':'')+'</div></div>'; }

  /* khung báo lớn giữa bàn mỗi khi sang bước mới */
  const pxT={}; let pxTm=null;
  function splash(S,esc){ if(S.phase==='over'||vrOn(S)) return ''; const now=Date.now(); let pk='', ttl='', sub='', c='#2a3a6a', ic='moon';
    if(S.stage==='night'){ const s=STEP[S.step]; if(!s) return ''; pk='n'+S.night+S.step; ttl=s[0]; sub='Đêm '+S.night+' · '+s[1]; c=S.step.startsWith('wolf')?'#7a1418':'#22305e'; ic=S.step.startsWith('wolf')?'wolf':'moon'; }
    else if(S.stage==='talk'){ pk='t'+S.night; ttl='Trời sáng · Ngày '+S.night; sub='Cả làng thức dậy bàn luận'; c='#8a5a14'; ic='sun'; }
    else if(S.stage==='vote'){ pk='v'+S.night+'r'+S.vround; ttl=S.vround>1?'Bỏ phiếu lại':'Bỏ phiếu treo cổ'; sub=S.vround>1?'Chỉ chọn giữa những người hòa phiếu':'Ai sẽ lên giá treo?'; c='#5a1a12'; ic='rope'; }
    else if(S.stage==='hunter'){ pk='h'+S.night+S.hunt; ttl='Thợ Săn giương súng'; sub='Một phát bắn cuối cùng'; c='#5a3a12'; ic='shot'; }
    if(!pk) return ''; const k=S.gid+':'+pk; if(pxT[k]==null) pxT[k]=now; const el=now-pxT[k], dur=2600; if(el>dur) return '';
    clearTimeout(pxTm); pxTm=setTimeout(rerender,dur-el+80);
    return '<div class="ms-px" data-an="1" data-v="'+esc(k)+'" data-k="px" style="--pc:'+c+';--pd:'+dur+'ms;animation-delay:'+(-el)+'ms"><i class="ic '+ic+'"></i><div><b>'+esc(ttl)+'</b><span>'+esc(sub)+'</span></div></div>'; }

  /* bảng kết quả bỏ phiếu: ai bỏ ai, ai bị treo cổ */
  const vrT={}, vrX={}; let vrTm=null; const VRD=7500;
  const vrK=S=>S.gid+':'+S.vres.d+':'+(S.vres.r||1);
  function vrOn(S){ if(!S||!S.vres) return false; const k=vrK(S), t=vrT[k]; return t!=null&&!vrX[k]&&Date.now()-t<VRD; }
  function voteBoard(S,ME,esc){ if(!vrOn(S)) return ''; const k=vrK(S), el=Date.now()-vrT[k];
    clearTimeout(vrTm); vrTm=setTimeout(rerender,VRD-el+60);
    const cnt={}, by={}, ab=[]; S.vres.rows.forEach(r=>{ if(r.to>=0){ cnt[r.to]=(cnt[r.to]||0)+(S.role[r.from]==='mayor'?2:1); (by[r.to]=by[r.to]||[]).push(r.from); } else ab.push(r.from); });
    const T=Object.keys(cnt).map(Number).sort((a,b)=>cnt[b]-cnt[a]), V=S.vres, out=V.out||'none', hx=V.x!=null?V.x:-1, top=out==='tie'&&T.length?T.filter(x=>cnt[x]===cnt[T[0]]):[];
    const hanged=out==='hang', res=V.msg||'';
    const pic=i=>'<img src="'+(vis(S,ME,i)?'assets/roles/'+S.role[i]+'.webp?v=5':A.UNK)+'" alt="">';
    const nm=i=>esc(NAME(S,i))+(i===ME?' (bạn)':'');
    const ttl=hanged?nm(hx)+' bị treo cổ':out==='spared'?nm(hx)+' được tha':out==='tie'?'Hòa phiếu · bỏ phiếu lại':V.r>1&&T.length?'Lại hòa phiếu':'Không ai bị treo cổ';
    return '<div class="ms-vr" data-an="1" data-v="'+esc(k)+'" data-k="vr" style="--vd:'+VRD+'ms;animation-delay:'+(-el)+'ms"><div class="ms-vp">'
      +'<div class="ms-vh"><i class="ic rope"></i><div><small>Kết quả bỏ phiếu'+(V.r>1?' vòng 2':'')+' · Ngày '+V.d+'</small><b>'+ttl+'</b></div></div>'
      +(res?'<p class="ms-vs">'+esc(res)+'</p>':'')
      +'<div class="ms-vl">'+T.map(x=>'<div class="ms-vw'+(x===hx?(hanged?' h':' t'):top.includes(x)?' t':'')+'">'+pic(x)+'<div><b>'+nm(x)+'</b><span>'+by[x].map(f=>nm(f)+(S.role[f]==='mayor'?' ×2':'')).join(', ')+'</span></div><em>'+cnt[x]+'<small>phiếu</small></em></div>').join('')
      +(ab.length?'<p class="ms-va">Không bỏ phiếu: '+ab.map(nm).join(', ')+'</p>':'')+(!T.length&&!ab.length?'<p class="ms-va">Không ai bỏ phiếu.</p>':'')+'</div>'
      +'<button class="ms-vc" data-vrx="'+esc(k)+'">Đóng</button></div></div>'; }
  /* chuyển cảnh ngày ↔ đêm */
  let visNight=false, prevVN=null; const TZD=3000;
  function transition(S,vn){ const now=Date.now();
    if(prevVN&&prevVN.g===S.gid&&prevVN.n!==vn){ const sky=document.getElementById('dd-sky'); if(sky){ sky.querySelectorAll('.ms-tz').forEach(e=>e.remove()); const el=document.createElement('div'); el.className='ms-tz '+(vn?'n':'d'); el.innerHTML='<i></i>'; sky.appendChild(el); setTimeout(()=>el.remove(),TZD+100); } }
    prevVN={g:S.gid,n:vn}; return ''; }

  /* phím Esc cũng tắt bảng kết quả bỏ phiếu */
  if(!window.msVrEsc){ window.msVrEsc=1; document.addEventListener('keydown', e=>{ if(e.key!=='Escape') return; const v=document.querySelector('.ms-vr'); if(!v) return; const k=v.getAttribute('data-v'); if(k){ vrX[k]=1; rerender(); } }); }
  function rerender(){ const S=window.__WS; if(S&&curApi) render(S,curApi.me(),curApi); }
  function render(S,ME,api){
    document.body.classList.toggle('dd-quiet',!!(S&&S.phase==='play'&&ME>=0&&S.alive[ME]&&S.stage==='night'));
    const root=DD.mount('dd-ms','ninja'); document.body.classList.add('ms-skin'); if(!root.dataset.b){ root.addEventListener('click',onClick); root.dataset.b='1'; }
    window.__WS=S; curApi=api; const esc=api.esc, over=S.phase==='over';
    const key=S.gid+':'+S.stage+':'+S.step+':'+S.night+':'+(S.vround||1); if(key!==lastKey){ const first=lastKey===''; const pst=lastKey.split(':')[1]; lastKey=key; sel=[];
      if(!first&&pst==='vote'&&S.vres&&S.vres.out&&vrT[vrK(S)]==null) vrT[vrK(S)]=Date.now();
      if(!first){ if(S.stage==='night'&&pst!=='night'){ muteAtNight(S,ME,api); } else if(S.stage==='talk'&&pst==='night'){ micAtDay(S,ME,api); } else if(S.stage==='over') sfx.win(); } }
    const night=S.stage==='night'&&!over&&!vrOn(S); visNight=night; const sk=night?A.SKY.night:A.SKY.day, se=document.getElementById('dd-sky'); if(se&&se.getAttribute('data-k')!==sk.k) se.querySelectorAll('img.njbg:not(.out)').forEach(e=>{ e.classList.add('out'); setTimeout(()=>e.remove(),2400); }); DD.sky(sk); document.body.setAttribute('data-ms',night?'night':'day');
    const a=act(S,ME), [ttl,sub,tmr]=head(S,ME), meRole=ME>=0?S.role[ME]:null;
    const tmOn=tmr&&(S.stage!=='night'||!!a);
    let h=DD.hd(esc,ttl,sub,tmOn,'');
    const spx=splash(S,esc);
    h+='<div class="nj-bns">'+banner(S,ME,a,over,!!spx||vrOn(S))+'</div>';
    h+='<div class="nj-lay"><div class="nj-l">'+table(S,ME,esc,a)+'</div><div class="nj-r">';
    h+=panel(S,ME,a,esc)+track(S);
    {   let rb='';
        if(meRole&&!over){ const tm=WW.seatTeam(S,ME), c=A.TEAM[tm];
          rb='<button class="ms-rc" data-role="1" style="--t1:'+c[0]+';--t2:'+c[1]+'">'+A.icon(meRole)+'<span><b>'+WW.RN[meRole]+'</b><small>'+A.TN[tm]+'</small></span></button>'; }
        h+='<div class="nj-hand ms-me'+(rb?'':' norole')+'"><b>Vai của bạn</b><div class="ms-mer">'+rb+'<button class="ms-tmb" data-teams="1"><i></i>Xem các phe</button></div></div>'; }
    h+='<div class="nj-lgs">'+notes(S,ME,esc)+'<details class="dd-lg" '+(over?'open':'')+'><summary>Nhật ký làng</summary>'+S.lg.slice(0,14).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details></div>';
    h+='</div></div>';
    h+='<div class="nj-pxs">'+(over?'':transition(S,night))+spx+voteBoard(S,ME,esc)+'</div>';
    h+=DD.dock();
    if(ME>=0&&seenGid!==S.gid&&!over){ showRole=true; seenGid=S.gid; }
    if(showRole&&meRole==='gm') h+=DD.modal('<h3>Bạn là quản trò</h3><p>'+esc(A.DESC.gm)+'</p><p>Trong ván này mọi bước đều chờ bạn bấm <b>Tiếp</b>. Bật mic để đọc lời dẫn cho cả làng nghe.</p><button class="dd-b pri" data-close="1">Đã hiểu</button>','ms-role');
    else if(showRole&&meRole){ const M=mates(S,ME).map(i=>esc(NAME(S,i)));
      const lv=S.lovers.includes(ME)?S.lovers.find(x=>x!==ME):-1;
      h+=DD.modal(A.card(meRole,'big')+(M.length?'<p class="ms-mt">'+(meRole==='siblings'?'Người anh em của bạn':meRole==='minion'?'Bầy Sói là':'Đồng bọn của bạn')+': <b>'+M.join(', ')+'</b></p>':'')+(lv>=0?'<p class="ms-mt">Người yêu của bạn: <b>'+esc(NAME(S,lv))+'</b></p>':'')+'<button class="dd-b pri" data-close="1">Đã hiểu</button>','ms-role'); }
    if(over){ const meW=ME>=0&&S.winners.includes(ME);
      h+=DD.modal('<h3>'+esc(ttl)+'</h3>'+(meW?'<p class="nj-cg">Chúc mừng! Phe của bạn thắng ván này</p>':'')+'<p>'+esc(S.lg[0]||'')+'</p><div class="dd-rows">'+S.seats.map((p,i)=>'<div class="dd-rr ms-rr '+(S.winners.includes(i)?'w':'')+'" data-rcard="'+S.role[i]+'" style="--t1:'+A.C[S.role[i]][0]+'">'+A.icon(S.role[i])+'<b>'+esc(p.name)+'</b><span>'+WW.RN[S.role[i]]+(S.alive[i]||i===S.gm?'':' · đã chết')+'</span></div>').join('')+'</div>'+(api.mode()!=='client'?'<button class="dd-b pri" data-again="1">Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới</p>'),'ms-over'); }
    if(showCard&&WW.RN[showCard]) h+=DD.modal(A.card(showCard,'big')+'<div class="ms-cb">'+(showTeams?'<button class="dd-b" data-teams="1">Các phe</button>':'')+'<button class="dd-b pri" data-close="1">Đóng</button></div>','ms-role');
    else if(showTeams) h+=DD.modal(teams(S),'ms-teams');
    patch(root,h); fitSeats(); placeSplash(); DD.setTimer(tmOn,S.deadline); tickView(S); }

  function patch(root,h){ const tp=document.createElement('template'); tp.innerHTML=h; if(!root.firstChild){ root.appendChild(tp.content); return; } morph(root,tp.content); }
  const key=n=>n.nodeType===1?(n.getAttribute('data-seat')||'')+'|'+(n.className&&n.className.baseVal==null?String(n.className).split(' ')[0]:''):'';
  function morph(a,b){ const B=[...b.childNodes]; const same=(x,y)=>x.nodeType===y.nodeType&&x.nodeName===y.nodeName&&key(x)===key(y);
    for(let i=0;i<B.length;i++){ const nb=B[i]; let na=a.childNodes[i];
      if(!na){ a.appendChild(nb.cloneNode(true)); continue; }
      if(!same(na,nb)){ if(na.nodeType===1&&!B.slice(i).some(x=>same(na,x))){ a.removeChild(na); i--; continue; }
        let f=null; for(let j=i+1;j<a.childNodes.length;j++){ if(same(a.childNodes[j],nb)){ f=a.childNodes[j]; break; } }
        if(f){ a.insertBefore(f,na); na=f; } else { a.insertBefore(nb.cloneNode(true),na); continue; } }
      if(na.nodeType!==1){ if(na.nodeValue!==nb.nodeValue) na.nodeValue=nb.nodeValue; continue; }
      if(na.hasAttribute('data-an')&&na.getAttribute('data-v')===nb.getAttribute('data-v')&&na.getAttribute('data-k')===nb.getAttribute('data-k')) continue;
      const det=na.nodeName==='DETAILS';
      for(const at of [...na.attributes]){ if(det&&at.name==='open') continue; if(!nb.hasAttribute(at.name)) na.removeAttribute(at.name); }
      for(const at of nb.attributes){ if(det&&at.name==='open') continue; if(na.getAttribute(at.name)!==at.value) na.setAttribute(at.name,at.value); }
      if(det){ const w=nb.hasAttribute('open'); if(na.__o!==w){ na.__o=w; na.open=w; } }
      morph(na,nb); }
    while(a.childNodes.length>B.length) a.removeChild(a.lastChild); }
  /* ghế co giãn theo bề rộng bàn */
  function fitSeats(){ const r=document.querySelector('#dd-ms .ms-ring'); if(!r) return; const hd=document.querySelector('#dd-ms .dd-hd'), nj=document.getElementById('dd-ms'); if(hd&&nj) nj.style.setProperty('--njrt',Math.round(hd.getBoundingClientRect().top-2)+'px');
    /* bảng thông báo nổi đặt DƯỚI thanh tiêu đề, không đè lên chữ */
    if(hd) try{ document.documentElement.style.setProperty('--mspx',Math.round(hd.getBoundingClientRect().bottom+8)+'px'); }catch(e){}
    const tb=r.parentNode, port=r.dataset.port==='1', W=Math.max(280,tb.clientWidth||1000);
    const top=tb.getBoundingClientRect().top+(window.scrollY||0);
    /* bảng dưới nằm cùng cột với bàn: chừa đủ chỗ cho nút bấm và cụm Chat/Mic/Loa, để không phải cuộn trang */
    const rr=document.querySelector('#dd-ms .nj-r');
    const stacked=!!rr&&getComputedStyle(rr).position==='static';
    const ns=(r.children&&r.children.length)||7;              /* bàn càng đông thì vòng càng cần cao */
    const fl=port?(ns>=10?1.18:ns>=8?1.02:.92):.26;
    let rsv=0;
    if(stacked&&rr){
      const dk=document.querySelector('.dd-dock'); const dkh=(dk&&getComputedStyle(dk).position==='fixed')?Math.round(dk.getBoundingClientRect().height)+12:0;
      if(port){ const cap=Math.max(150,innerHeight-top-14-Math.round(W*fl)-dkh-10);
        try{ document.documentElement.style.setProperty('--mspan',Math.min(cap,Math.round(innerHeight*0.40))+'px'); }catch(e){} }
      rsv=Math.round(rr.getBoundingClientRect().height)+10+dkh;
      rsv=Math.min(rsv,Math.round(innerHeight*0.66)); }
    const H=innerHeight-top-(port?14:10)-rsv;
    const w=W, h=Math.round(port?Math.max(W*fl,Math.min(H,W*1.62)):Math.max(W*.26,Math.min(H,W*.68)));
    if(r.style.width!==w+'px') r.style.width=w+'px'; if(r.style.height!==h+'px') r.style.height=h+'px';
    r.style.setProperty('--fb',Math.round(Math.min(w,h)*(port?.12:.13))+'px'); r.style.setProperty('--em',Math.round(Math.min(w,h)*.5)+'px');
    const k=port?Math.max(.62,Math.min(ns>=9?.72:.90,w/400,h/560)):Math.max(.62,Math.min(1.2,w/880,h/430));
    r.style.setProperty('--k',k.toFixed(3)); r.style.setProperty('--ik',(1/Math.max(k,.7)).toFixed(3)); }
  function placeSplash(){}
  const PQ=window.matchMedia?matchMedia('(max-width:700px) and (orientation:portrait)'):null;
  function isPort(){ return !!(PQ&&PQ.matches); }
  if(!window.__msFit){ window.__msFit=1; window.addEventListener('resize',()=>{ fitSeats(); placeSplash(); }); if(PQ&&PQ.addEventListener) PQ.addEventListener('change',rerender); }
  let nightMuted=false;
  function micAtDay(S,ME,api){ try{ const m=document.getElementById('pbgv-mic'); if(nightMuted&&ME>=0&&S.alive[ME]&&m&&m.classList.contains('mute')){ m.click(); api.toast('Trời sáng: mic đã bật lại, bạn nói được rồi'); } nightMuted=false; }catch(e){} }
  function muteAtNight(S,ME,api){ try{ const m=document.getElementById('pbgv-mic'); nightMuted=false; if(ME>=0&&S.alive[ME]&&m&&m.classList.contains('on')){ m.click(); nightMuted=true; api.toast('Đêm xuống: mic tạm tắt, sáng ra sẽ tự bật lại'); } const c=document.getElementById('tb-chat'); c&&c.classList.remove('show'); }catch(e){} }
  function tickView(S){ DD.tickView(curApi); }
  function teams(S){ const inG={}; (S.role||[]).forEach(r=>{ if(r) inG[r]=(inG[r]||0)+1; });
    const all=Object.keys(WW.RN), grp={village:[],wolf:[],tanner:[]}; all.forEach(r=>{ const t=WW.teamOf(r); (grp[t]||(grp[t]=[])).push(r); });
    const sub={village:'Thắng khi loại hết Ma Sói.',wolf:'Thắng khi số Sói bằng hoặc hơn số người còn lại.',tanner:'Đứng một mình. Thắng nếu bị cả làng treo cổ.'};
    const any=Object.keys(inG).length>0;
    const sec=t=>{ const L=grp[t].filter(r=>!any||inG[r]); if(!L.length) return ''; const c=A.TEAM[t];
      return '<section class="ms-tg" style="--t1:'+c[0]+';--t2:'+c[1]+'"><h4>'+A.TN[t]+'</h4><p>'+sub[t]+'</p><div class="ms-tl">'+L.map(r=>'<button class="ms-tr'+(inG[r]?' on':'')+'" data-rcard="'+r+'">'+A.icon(r)+'<b>'+WW.RN[r]+'</b>'+(inG[r]>1?'<small>×'+inG[r]+'</small>':'')+'</button>').join('')+'</div></section>'; };
    const ME=curApi?curApi.me():-1, lx=ME>=0&&WW.loveX(S)&&(S.lovers.includes(ME)||S.role[ME]==='cupid'), lc=A.TEAM.lovers;
    const lov=lx?'<section class="ms-tg" style="--t1:'+lc[0]+';--t2:'+lc[1]+'"><h4>'+A.TN.lovers+'</h4><p>Hai người yêu nhau ở hai phe khác nhau thành một phe riêng. Thắng khi trong làng chỉ còn hai người này sống sót.</p><div class="ms-tl">'+S.lovers.map(i=>'<span class="ms-tr on ms-lv"><i>❤</i><b>'+curApi.esc(NAME(S,i))+(i===ME?' (bạn)':'')+'</b></span>').join('')+'</div></section>':'';
    return '<h3>Các phe trong ván này</h3><p class="ms-th">Chạm vào một vai để xem thẻ và năng lực.</p>'+sec('village')+sec('wolf')+sec('tanner')+lov+'<button class="dd-b pri" data-close="1">Đóng</button>'; }
  function onClick(e){ const api=curApi, S=window.__WS; if(!S) return; const ME=api.me(), el=e.target.closest('[data-chat],[data-mic],[data-spk],[data-again],[data-close],[data-role],[data-teams],[data-vrx],[data-p],[data-rcard],[data-go],[data-skip],[data-heal],[data-ready],[data-gm],.ms-vr'); if(!el) return; const D=el.dataset;
    if('gm' in D){ if(isGM(S,ME)&&S.phase==='play') api.act({t:'next'}); return; }
    const live=S.phase==='play'&&ME>=0&&S.alive[ME];
    if(('chat' in D||'mic' in D)&&live&&S.exiled===ME&&S.stage!=='night'){ DD.hint('Bà Già đã đuổi bạn khỏi làng, hôm nay bạn phải im lặng'); return; }
    if(DD.dockClick(D,api,()=>live&&S.stage==='night')) return;
    if('again' in D){ api.rematch(); return; }
    if('close' in D){ if(e.target.closest('.in')&&!e.target.closest('button')) return; showRole=false; showCard=''; showTeams=false; render(S,ME,api); return; }
    if('role' in D){ showRole=true; render(S,ME,api); return; }
    if('vrx' in D){ vrX[D.vrx]=1; render(S,ME,api); return; }
    if(el.classList.contains('ms-vr')){ const v=el.getAttribute('data-v'); if(v){ vrX[v]=1; render(S,ME,api); } return; }
    if('teams' in D){ showCard=''; showTeams=true; showRole=false; render(S,ME,api); return; }
    if('rcard' in D&&!('p' in D)){ if(D.rcard==='gm') return; showCard=D.rcard; render(S,ME,api); return; }
    const a=act(S,ME);
    if('p' in D){ if(!a||!a.m) return; const i=+D.p, k=sel.indexOf(i); if(k>=0) sel.splice(k,1); else if(a.m===1) sel=[i]; else if(sel.length<a.m) sel.push(i); else sel=[sel[1],i]; sfx.pick(); render(S,ME,api); return; }
    if(!a) return;
    if('ready' in D){ api.act({t:'ready'}); return; }
    if('heal' in D){ api.act({t:'heal',to:+D.heal}); return; }
    if('skip' in D){ api.act(a.k==='vote'?{t:'vote',to:-1}:{t:'skip'}); sel=[]; return; }
    if('go' in D){ if(sel.length!==a.m){ api.toast(a.m===2?'Hãy chạm chọn hai người':'Hãy chạm chọn một người trước'); return; } api.act(a.mk(sel)); sel=[]; } }
  return {render,tickView};
})();

/* ========== GIỌNG QUẢN TRÒ (file người thật ở assets/sfx/voice/) ==========
   Nghe S.stage/S.step đổi mà đọc: vào đêm → "Trời tối…", gọi từng vai dậy, sang ngày → "Trời sáng…", bỏ phiếu → "Đến giờ bỏ phiếu…". */
(function(){
  if(typeof WWUI==='undefined'||!WWUI.render) return;
  var vbase='../../assets/sfx/voice/';
  var NIGHT={cupid:'ms-cupid',wolf:'ms-wolf',wolf2:'ms-wolf2',wolfwitch:'ms-wolfwitch',seer:'ms-seer',guard:'ms-guard',witch:'ms-witch',priest:'ms-priest',oldwoman:'ms-oldwoman'};
  var ALL=['ms-night','ms-day','ms-vote','ms-talk','ms-hunter','ms-win-wolf','ms-win-village','ms-win-tanner','ms-win-lovers'].concat(Object.keys(NIGHT).map(function(k){return NIGHT[k];}));
  var buf={}, tried={}, cur=null, loaded=false;
  function load(n){ if(buf[n]||tried[n]||typeof SFX==='undefined'||!SFX.ctx) return; tried[n]=1;
    fetch(vbase+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
  function loadAll(){ if(loaded||typeof SFX==='undefined'||!SFX.ctx) return; loaded=true; ALL.forEach(load); }
  function speak(n){ if(typeof SFX==='undefined'||!SFX.ok||!SFX.ok()) return; load(n); var d=buf[n]; if(!d) return;
    if(cur){ try{cur.stop();}catch(e){} cur=null; }
    var c=SFX.ctx, s=c.createBufferSource(), g=c.createGain(); s.buffer=d; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); cur=s; }
  document.addEventListener('pointerdown',function(){ if(SFX&&SFX.init)SFX.init(); setTimeout(loadAll,80); },{once:true});
  var lastStage='', lastStep='', overDone=false;
  function watch(S){
    if(!S) return; loadAll();
    if(typeof SFX==='undefined' || !SFX.ok || !SFX.ok()){ lastStage=S.stage; lastStep=S.step; return; }
    if(S.phase==='over'){
      if(!overDone){ overDone=true;
        var w=S.winTeam==='wolf'?'ms-win-wolf':S.winTeam==='tanner'?'ms-win-tanner':S.winTeam==='lovers'?'ms-win-lovers':'ms-win-village';
        speak(w); }
      lastStage=S.stage; lastStep=S.step; return;
    }
    overDone=false;
    var stage=S.stage, step=S.step;
    if(stage===lastStage && step===lastStep) return;
    var first=(lastStage==='' && lastStep==='');
    var safe = (typeof curApi!=='undefined' && curApi && (curApi.mode()==='local' || (typeof isGM==='function' && window.__WS && isGM(window.__WS, curApi.me()))));
    if(stage==='night'){
      if(lastStage!=='night'){ if(!first && safe) speak('ms-night'); var v=NIGHT[step]; if(v && safe) setTimeout(function(){ speak(v); }, first?0:2600); }
      else if(step!==lastStep && NIGHT[step] && safe){ speak(NIGHT[step]); }
    } else if(stage==='vote'){ if(lastStage!=='vote' && !first) speak('ms-vote'); }
    else if(stage==='talk'||stage==='day'){ if(lastStage!=='talk' && lastStage!=='day' && !first) speak('ms-day'); }
    else if(stage==='hunter'){ if(lastStage!=='hunter' && !first) speak('ms-hunter'); }
    lastStage=stage; lastStep=step;
  }
  var r=WWUI.render;
  WWUI.render=function(S,ME,api){ try{ watch(S); }catch(e){} return r.apply(this,arguments); };
})();
