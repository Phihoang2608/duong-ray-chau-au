/* ===================== NHÀ ĐỘC TÀI — GIAO DIỆN ===================== */
const SHUI=(()=>{
  const A=SHART, $=s=>document.querySelector(s);
  const ESC=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let curApi=null, sel=-1, lastKey='', seenGid='', showRole=false;
  const NAME=(S,i)=>S.seats[i].name;
  function tracks(S){ const P=SH.POW[S.N], pl={inv:'Điều tra',spec:'Chọn TT',peek:'Xem 3 lá',exec:'Hành quyết'};
    const X0=207,W=931,LY=40,LH=328,FY=390,FH=326;
    const slot=(cx,hw,top,h,y0,H,inner,cls)=>'<div class="sh-sl '+(cls||'')+'" style="left:'+((cx-hw-X0)/W*100).toFixed(2)+'%;top:'+((top-y0)/H*100).toFixed(2)+'%;width:'+(hw*2/W*100).toFixed(2)+'%;height:'+(h/H*100).toFixed(2)+'%">'+inner+'</div>';
    let lb='',fb='';
    [372,522,671,820,968].forEach((cx,i)=>{ if(i<S.lib) lb+=slot(cx,59,135,167,LY,LH,A.img('cs-tudo'),'on'); });
    if(S.track>0&&S.track<4) lb+='<i class="sh-rg" style="left:'+(((649+(S.track-1)*56)-25-X0)/W*100).toFixed(2)+'%;top:'+((341-25-LY)/LH*100).toFixed(2)+'%;width:'+(50/W*100).toFixed(2)+'%;height:'+(50/LH*100).toFixed(2)+'%"></i>';
    [322,466,608,750,893].forEach((cx,i)=>{ fb+=slot(cx,63,497,173,FY,FH,i<S.fas?A.img('cs-doctai'):'<b>'+(P[i]?pl[P[i]]:(i+1))+(i===4?'<br>+ Veto':'')+'</b>',i<S.fas?'on':'cv'); });
    if(S.fas>=6) fb+=slot(1035,63,497,173,FY,FH,A.img('cs-doctai'),'on');
    return '<div class="sh-tk"><div class="sh-bd">'+A.img('bang-tudo')+lb+'</div><div class="sh-bd">'+A.img('bang-doctai')+fb+'</div></div>'+
      '<div class="sh-gv">'+(S.phase==='play'&&S.pres>=0?'<figure class="pr">'+A.img('tongthong')+'<figcaption>'+ESC(NAME(S,S.pres))+'</figcaption></figure>'+(S.chan>=0&&S.stage!=='nominate'?'<figure class="cn">'+A.img('thutuong')+'<figcaption>'+ESC(NAME(S,S.chan))+'</figcaption></figure>':''):'')+'</div>'+
      (S.fas>=3&&S.phase==='play'?'<div class="sh-warn"><b>Đã có '+S.fas+' Luật Độc Tài!</b> Nếu Nhà Độc Tài được bầu làm Thủ Tướng, Phe Độc Tài thắng ngay.</div>':'')+
      '<div class="sh-st"><div class="sh-el"><span>Bầu cử bị từ chối</span><div>'+[0,1,2].map(i=>'<i class="'+(i<S.track?'on':'')+'">'+(i+1)+'</i>').join('')+'</div><small>3 lần liên tiếp: lá luật trên cùng được ban hành</small></div><div class="sh-dkc">'+A.img('lung-cs')+'<b>'+S.deck.length+'</b><span>lá trong chồng</span></div></div>'; }
  function head(S){ if(S.phase==='over') return [S.winTeam==='lib'?'Phe Tự Do thắng!':'Phe Độc Tài thắng!',S.why,false];
    const st=S.stage; if(st==='nominate') return ['Đề cử Thủ Tướng',NAME(S,S.pres)+' là Tổng Thống',true];
    if(st==='vote') return ['Bỏ phiếu chính phủ','Tổng Thống '+NAME(S,S.pres)+' · Thủ Tướng '+NAME(S,S.chan),true];
    if(st==='vres') return ['Kết quả bầu',S.vres.ok?'Chính phủ được thông qua':'Chính phủ bị bác bỏ',false];
    if(st==='pdisc') return ['Tổng Thống chọn luật',NAME(S,S.pres)+' bỏ 1 trong 3 lá',true];
    if(st==='cdisc') return ['Thủ Tướng ban hành luật',NAME(S,S.chan)+' chọn 1 trong 2 lá',true];
    if(st==='veto') return ['Đề nghị Veto','Tổng Thống '+NAME(S,S.pres)+' quyết định',true];
    return ['Quyền lực Tổng Thống',NAME(S,S.pres)+' dùng quyền lực',true]; }
  function privNotes(S,ME,esc){ if(ME<0) return ''; const L=S.priv[ME]||[]; if(!L.length) return '';
    return '<details class="dd-lg" open><summary>Thông tin riêng của bạn</summary>'+L.slice().reverse().map(x=>x.k==='inv'?'<p class="sh-iv">'+A.img(x.party==='fas'?'dang-doctai':'dang-tudo')+'<span>Điều tra '+esc(NAME(S,x.to))+': thuộc <b>'+(x.party==='fas'?'Phe Độc Tài':'Phe Tự Do')+'</b></span></p>':'<p>3 lá trên cùng chồng bài: '+x.cards.map(c=>A.pol(c,1)).join(' ')+'</p>').join('')+'</details>'; }
  function polBtns(S,list,act){ return '<div class="sh-hand">'+list.map((c,i)=>'<button class="sh-card '+(c==='L'?'L':'F')+'" data-disc="'+i+'">'+A.pol(c)+'<small>'+act+'</small></button>').join('')+'</div>'; }
  function panel(S,ME,esc){
    if(S.phase==='over') return ''; if(ME<0) return DD.pn('Bạn đang xem ván này.','info');
    const st=S.stage, acts=SH.whoActs(S).includes(ME);
    if(st==='nominate'){ if(ME!==S.pres) return DD.pn(esc(NAME(S,S.pres))+' đang chọn Thủ Tướng. Hãy bàn bạc bằng chat hoặc micro.','info');
      return DD.pn('<h4>Bạn là Tổng Thống</h4><p>Chạm vào một người để đề cử làm Thủ Tướng'+(sel>=0?': <b>'+esc(NAME(S,sel))+'</b>':'')+'.</p><div class="dd-bt"><button class="dd-b pri" data-nom="1" '+(sel>=0?'':'disabled')+'>Đề cử</button></div>'); }
    if(st==='vote'){ if(!acts) return DD.pn('Bạn '+(S.alive[ME]?'đã bỏ phiếu':'đã bị hành quyết')+'. Chờ mọi người…','info');
      return DD.pn('<h4>Chính phủ đề xuất</h4><p>Tổng Thống <b>'+esc(NAME(S,S.pres))+'</b> · Thủ Tướng <b>'+esc(NAME(S,S.chan))+'</b></p><div class="dd-bt"><button class="sh-vb" data-vote="1">'+A.img('ja')+'<span>Ja! (Đồng ý)</span></button><button class="sh-vb" data-vote="0">'+A.img('nein')+'<span>Nein! (Từ chối)</span></button></div>'); }
    if(st==='vres') return DD.pn('<p>'+(S.vres.ok?'Chính phủ được thông qua.':'Chính phủ bị bác bỏ, thanh bầu cử tăng.')+' Phiếu của từng người hiện trên tên.</p>','');
    if(st==='pdisc'){ if(ME!==S.pres) return DD.pn('Tổng Thống đang xem 3 lá luật…','sleep'); return DD.pn('<h4>Bỏ 1 lá</h4><p>Chạm vào lá luật bạn muốn BỎ. 2 lá còn lại chuyển cho Thủ Tướng.</p>'+polBtns(S,S.hand,'Bỏ lá này')); }
    if(st==='cdisc'){ if(ME!==S.chan) return DD.pn('Thủ Tướng đang chọn luật…','sleep'); return DD.pn('<h4>Ban hành 1 lá</h4><p>Chạm vào lá luật bạn muốn BỎ. Lá còn lại sẽ được ban hành.</p>'+polBtns(S,S.hand,'Bỏ lá này')+(S.veto&&!S.vetoTried?'<div class="dd-bt"><button class="dd-b pri" data-veto="1">Đề nghị Veto</button></div>':'')); }
    if(st==='veto'){ if(ME!==S.pres) return DD.pn('Thủ Tướng xin Veto. Tổng Thống đang quyết định…','sleep'); return DD.pn('<h4>Thủ Tướng xin Veto</h4><p>Đồng ý thì cả 2 lá bị bỏ và thanh bầu cử tăng 1.</p><div class="dd-bt"><button class="dd-b grn" data-vk="1">Đồng ý Veto</button><button class="dd-b pri" data-vk="0">Từ chối</button></div>'); }
    if(st==='power'){ if(ME!==S.pres) return DD.pn('Tổng Thống đang dùng quyền lực…','sleep'); const p=S.power;
      if(p==='peek') return DD.pn('<h4>Xem 3 lá trên cùng</h4><p>'+S.peek.map(c=>A.pol(c)).join(' ')+'</p><div class="dd-bt"><button class="dd-b pri" data-ack="1">Đã xem</button></div>');
      const T={inv:['Điều tra phe phái','Điều tra'],spec:['Chỉ định Tổng Thống kế tiếp','Chỉ định'],exec:['Hành quyết','Hành quyết']}[p];
      return DD.pn('<h4>'+T[0]+'</h4><p>Chạm vào một người'+(sel>=0?': <b>'+esc(NAME(S,sel))+'</b>':'')+'.</p><div class="dd-bt"><button class="dd-b pri" data-pw="1" '+(sel>=0?'':'disabled')+'>'+T[1]+'</button></div>'); }
    return ''; }
  function render(S,ME,api){
    const root=DD.mount('dd-sh','hitler'); DD.sky(A.SKY); if(!root.dataset.b){ root.addEventListener('click',onClick); root.dataset.b='1'; }
    window.__AS=S; curApi=api; const esc=api.esc, over=S.phase==='over';
    const key=S.gid+':'+S.stage+':'+S.pol.length+':'+S.track+':'+S.lg.length; if(key!==lastKey){ if(lastKey!==''){ if(S.stage==='vres') DD.sfx.ding(); if(S.stage==='over') DD.sfx.win(); } lastKey=key; sel=-1; }
    const [ttl,sub,tmr]=head(S), meRole=ME>=0?S.role[ME]:null; const k=ME>=0?SH.know(S,ME):{};
    DD.setTimer(false,0);
    let h=DD.hd(esc,ttl,sub,tmr,meRole?'<button class="dd-chip" data-role="1" style="--c1:'+A.C[meRole][0]+';--c2:'+A.C[meRole][1]+'">'+'<img class="avi" src="'+A.portrait(meRole,ME)+'" alt="">'+'<span>'+SH.RN[meRole]+'</span></button>':'');
    h+=tracks(S); h+=DD.note(esc,S.lg[0]||'',S.lg[1]&&!over?S.lg[1]:''); h+=panel(S,ME,esc);
    if(ME>=0&&!over&&SH.isFas(meRole)&&Object.keys(k).length){ h+=DD.pn('Đồng bọn của bạn: <b>'+Object.keys(k).map(i=>esc(NAME(S,i))+' ('+(k[i]==='hit'?'Nhà Độc Tài':'Phe Độc Tài')+')').join(', ')+'</b>','info'); }
    else if(ME>=0&&!over&&meRole==='hit'&&S.N>6) h+=DD.pn('Bạn không biết đồng bọn là ai, nhưng họ biết bạn.','info');
    h+=privNotes(S,ME,esc);
    const el=(S.stage==='nominate'&&ME===S.pres)?SH.eligible(S):((S.stage==='power'&&ME===S.pres&&S.power&&S.power!=='peek')?SH.alives(S).filter(i=>i!==ME&&!(S.power==='inv'&&S.inv.includes(i))):[]);
    h+='<div class="dd-grid">'+S.seats.map((p,i)=>{ const tg=[]; const dead=!S.alive[i]; const can=el.includes(i);
      if(i===ME) tg.push('<i class="me">Bạn</i>'); if(dead) tg.push('<i class="bad">Đã bị hành quyết</i>');
      if(!over&&i!==ME&&k[i]) tg.push('<i class="bad">'+(k[i]==='hit'?'Nhà Độc Tài':'Phe Độc Tài')+'</i>');
      if(over) tg.push('<i class="'+(SH.isFas(S.role[i])?'bad':'blu')+'">'+SH.RN[S.role[i]]+'</i>');
      if(!over&&S.nh.includes(i)) tg.push('<i class="ok">Không phải Độc Tài</i>');
      if(i===S.pres&&S.phase==='play'&&!dead) tg.push('<i class="blu">Tổng Thống</i>'); if(S.chan===i&&S.stage!=='nominate'&&S.phase==='play') tg.push('<i class="ok">Thủ Tướng</i>');
      if(S.stage==='vote'&&S.alive[i]&&S.votes[i]!=null) tg.push('<i>Đã bỏ phiếu</i>');
      if(S.stage==='vres'&&S.alive[i]) tg.push(S.vres.ja.includes(i)?'<i class="ok">Ja</i>':'<i class="bad">Nein</i>');
      return '<div class="dd-p '+(can?'can':'')+(sel===i?' sel':'')+(i===ME?' me':'')+(dead?' dead':'')+(i===S.pres&&!dead&&S.phase==='play'?' lead':'')+'" '+(can?'data-p="'+i+'"':'')+'>'+DD.av(S,i,esc)+'<b>'+esc(p.name)+'</b><div class="tg">'+tg.join('')+'</div></div>'; }).join('')+'</div>';
    if(S.pol.length) h+='<div class="sh-his"><b>Luật đã ban hành:</b> '+S.pol.map(c=>A.pol(c,1)).join(' ')+'</div>';
    h+='<details class="dd-lg" '+(over?'open':'')+'><summary>Nhật ký ván</summary>'+S.lg.slice(0,14).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>'+DD.dock();
    if(ME>=0&&seenGid!==S.gid&&!over){ showRole=true; seenGid=S.gid; }
    if(showRole&&meRole){ const fk=Object.keys(k); h+=DD.modal(A.card(meRole,ME)+'<p>'+esc(A.DESC[meRole])+'</p>'+(SH.isFas(meRole)&&fk.length?'<p class="mt">Đồng bọn: <b>'+fk.map(i=>esc(NAME(S,i))+' ('+(k[i]==='hit'?'Nhà Độc Tài':'Phe Độc Tài')+')').join(', ')+'</b></p>':'')+'<button class="dd-b pri" data-close="1">Đã hiểu</button>'); }
    if(over) h+=DD.modal('<h3>'+esc(ttl)+'</h3><p>'+esc(S.why)+'</p><div class="dd-rows">'+S.seats.map((p,i)=>'<div class="dd-rr '+(S.winners.includes(i)?'w':'')+'"><span class="mini" style="background:'+DD.col(S,i)+'">'+esc(p.name.charAt(0).toUpperCase())+'</span><b>'+esc(p.name)+'</b><span>'+SH.RN[S.role[i]]+'</span></div>').join('')+'</div>'+(api.mode()!=='client'?'<button class="dd-b pri" data-again="1">Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới</p>'));
    root.innerHTML=h; DD.setTimer(tmr,S.deadline); tickView(S); }
  function tickView(S){ DD.tickView(curApi); }
  function onClick(e){ const api=curApi, S=window.__AS; if(!S) return; const ME=api.me(), el=e.target.closest('[data-chat],[data-mic],[data-spk],[data-again],[data-close],[data-role],[data-p],[data-nom],[data-vote],[data-disc],[data-veto],[data-vk],[data-ack],[data-pw]'); if(!el) return; const D=el.dataset;
    if(DD.dockClick(D,api,null)) return;
    if('again' in D){ api.rematch(); return; }
    if('close' in D){ if(e.target.closest('.in')&&!e.target.closest('button')) return; showRole=false; render(S,ME,api); return; }
    if('role' in D){ showRole=true; render(S,ME,api); return; }
    if('p' in D){ sel=sel===+D.p?-1:+D.p; DD.sfx.pick(); render(S,ME,api); return; }
    if('nom' in D){ if(sel<0) return; api.act({t:'nominate',to:sel}); sel=-1; return; }
    if('vote' in D){ api.act({t:'vote',ok:D.vote==='1'}); return; }
    if('disc' in D){ api.act({t:'disc',i:+D.disc}); return; }
    if('veto' in D){ api.act({t:'veto'}); return; }
    if('vk' in D){ api.act({t:'veto',ok:D.vk==='1'}); return; }
    if('ack' in D){ api.act({t:'ack'}); return; }
    if('pw' in D){ if(sel<0) return; api.act({t:S.power,to:sel}); sel=-1; } }
  return {render,tickView};
})();

/* ========== GIỌNG QUẢN TRÒ NHÀ ĐỘC TÀI (file người thật ở assets/sfx/voice/) ========== */
(function(){
  if(typeof SHUI==='undefined'||!SHUI.render) return;
  var vbase='../../assets/sfx/voice/';
  var MAP={nominate:'nd-nominate',vote:'nd-vote',pdisc:'nd-pdisc',cdisc:'nd-cdisc',power:'nd-power',veto:'nd-power'};
  var ALL=['nd-nominate','nd-vote','nd-pdisc','nd-cdisc','nd-power','nd-win-lib','nd-win-fas'];
  var buf={},tried={},cur=null,loaded=false;
  function load(n){ if(buf[n]||tried[n]||typeof SFX==='undefined'||!SFX.ctx) return; tried[n]=1;
    fetch(vbase+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
  function loadAll(){ if(loaded||typeof SFX==='undefined'||!SFX.ctx) return; loaded=true; ALL.forEach(load); }
  function speak(n){ if(typeof SFX==='undefined'||!SFX.ok||!SFX.ok()) return; load(n); var d=buf[n]; if(!d) return;
    if(cur){ try{cur.stop();}catch(e){} cur=null; }
    var c=SFX.ctx,s=c.createBufferSource(),g=c.createGain(); s.buffer=d; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); cur=s; }
  document.addEventListener('pointerdown',function(){ if(SFX&&SFX.init)SFX.init(); setTimeout(loadAll,80); },{once:true});
  var started=false,lastStage='',overDone=false;
  function watch(S){ if(!S) return; loadAll();
    var ready=(typeof SFX!=='undefined'&&SFX.ok&&SFX.ok());
    if(S.phase==='over'){ if(ready&&!overDone){ overDone=true; speak(S.winTeam==='lib'?'nd-win-lib':'nd-win-fas'); } lastStage=S.stage; return; }
    overDone=false;
    if(!started){ started=true; lastStage=S.stage; return; }
    if(S.stage!==lastStage){ if(ready&&MAP[S.stage]) speak(MAP[S.stage]); lastStage=S.stage; } }
  var r=SHUI.render; SHUI.render=function(S,ME,api){ try{watch(S);}catch(e){} return r.apply(this,arguments); };
})();
