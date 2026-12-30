/* ===================== HIỆP SĨ BÀN TRÒN — GIAO DIỆN ===================== */
const AVUI=(()=>{
  const A=AVART, $=s=>document.querySelector(s);
  let root=null, curApi=null, sel=[], lastKey='', seenGid='', showRole=false, lastLen=0;
  const NAME=(S,i)=>S.seats[i].name;
  function track(S){ let h='<div class="av-tr">'; for(let q=0;q<5;q++){ const r=S.res[q], cur=q===S.q&&S.phase==='play'&&r==null; const need=AV.TEAM[S.N][q], two=S.N>=7&&q===3;
      h+='<div class="q '+(r===true?'ok':r===false?'bad':'')+(cur?' cur':'')+'"><span>'+(r===true?'✓':r===false?'✗':need)+'</span><small>NV '+(q+1)+(two&&r==null?' · cần 2 lá Thất bại':'')+(r!=null&&S.fl[q]?' · '+S.fl[q]+' Thất bại':'')+'</small></div>'; }
    h+='</div><div class="av-rj"><span>Đội bị từ chối liên tiếp</span>'+[0,1,2,3,4].map(i=>'<i class="'+(i<S.rej?'on':'')+(i===4?' last':'')+'"></i>').join('')+'</div>'; return h; }
  function head(S,ME){ const q=S.q+1;
    if(S.phase==='over') return [S.winTeam==='good'?'Phe Chính Nghĩa thắng!':'Phe Mordred thắng!','Ván đã kết thúc',false];
    if(S.stage==='propose') return ['Nhiệm vụ '+q+' · Đề cử đội',NAME(S,S.leader)+' chọn '+AV.need(S)+' người',true];
    if(S.stage==='vote') return ['Bỏ phiếu cho đội','Đồng ý hay từ chối đội này?',true];
    if(S.stage==='vres') return ['Kết quả bỏ phiếu',S.vres.ok?'Đội được thông qua':'Đội bị từ chối',false];
    if(S.stage==='quest') return ['Nhiệm vụ '+q+' đang diễn ra','Đội đã lên đường',true];
    if(S.stage==='qres') return ['Kết quả nhiệm vụ '+q,S.res[S.q]?'Thành công':'Thất bại',false];
    return ['Sát Thủ ra tay','Đoán xem ai là Merlin',true]; }
  function knowTxt(S,ME,esc){ if(ME<0) return ''; const r=S.role[ME], k=AV.know(S,ME), g={};
    Object.keys(k).forEach(i=>{ (g[k[i]]=g[k[i]]||[]).push(esc(NAME(S,i))); });
    if(r==='merlin'&&g.evil) return 'Bạn nhìn thấy phe Mordred: <b>'+g.evil.join(', ')+'</b>. (Mordred, nếu có, không hiện ra với bạn.)';
    if(r==='merlin') return '';
    if(r==='percival'&&g.mm) return 'Merlin hoặc Morgana là: <b>'+g.mm.join(', ')+'</b>. Bạn không biết ai là ai.';
    if(AV.isEvil(r)&&r!=='oberon') return g.evil?'Đồng bọn của bạn: <b>'+g.evil.join(', ')+'</b>. (Oberon, nếu có, không hiện ra.)':'Bạn là phe Mordred duy nhất mà bạn nhìn thấy.';
    if(r==='oberon') return 'Bạn không biết đồng bọn là ai, họ cũng không biết bạn.';
    return ''; }
  function panel(S,ME,esc){
    if(S.phase==='over') return '';
    if(ME<0) return DD.pn('Bạn đang xem ván này.','info');
    const me=S.role[ME], ev=AV.isEvil(me), acts=AV.whoActs(S).includes(ME);
    if(S.stage==='propose'){ if(ME!==S.leader) return DD.pn(esc(NAME(S,S.leader))+' đang chọn '+AV.need(S)+' người. Hãy bàn bạc bằng chat hoặc micro.','info');
      const n=AV.need(S); return DD.pn('<h4>Bạn là người dẫn đầu</h4><p>Chạm chọn đúng <b>'+n+'</b> người đi làm nhiệm vụ (có thể chọn cả bạn). Đã chọn '+sel.length+'/'+n+'.</p><div class="dd-bt"><button class="dd-b pri" data-prop="1" '+(sel.length===n?'':'disabled')+'>Đề cử đội</button></div>'); }
    if(S.stage==='vote'){ const team=S.team.map(i=>esc(NAME(S,i))).join(', ');
      if(!acts) return DD.pn('Bạn đã bỏ phiếu. Chờ mọi người ('+Object.keys(S.votes).length+'/'+S.N+')…','info');
      return DD.pn('<h4>Đội do '+esc(NAME(S,S.leader))+' đề cử</h4><p><b>'+team+'</b></p><div class="dd-bt"><button class="av-vb" data-vote="1"><img src="assets/vote-ja.webp?v=2" alt=""><span>Đồng ý</span></button><button class="av-vb" data-vote="0"><img src="assets/vote-nein.webp?v=2" alt=""><span>Từ chối</span></button></div>'); }
    if(S.stage==='vres') return DD.pn('<p>'+(S.vres.ok?'Đội được thông qua và lên đường làm nhiệm vụ.':'Đội bị từ chối. Quyền dẫn đầu chuyển sang người kế tiếp.')+'</p><p class="pt">Phiếu của từng người hiện trên tên.</p>','');
    if(S.stage==='quest'){ if(!S.team.includes(ME)) return DD.pn('Đội đang làm nhiệm vụ. Mỗi thành viên bí mật chọn Thành công hoặc Thất bại…','sleep');
      if(!acts) return DD.pn('Bạn đã nộp lá. Chờ cả đội ('+Object.keys(S.plays).length+'/'+S.team.length+')…','info');
      return DD.pn('<h4>Bạn đang làm nhiệm vụ</h4><p>'+(ev?'Bạn thuộc phe Mordred, bạn được quyền làm nhiệm vụ thất bại.':'Phe Chính Nghĩa chỉ được chọn Thành công.')+'</p><div class="dd-bt"><button class="av-vb q" data-play="1"><img src="assets/q-ok.webp?v=2" alt=""><span>Thành công</span></button>'+(ev?'<button class="av-vb q" data-play="0"><img src="assets/q-fail.webp?v=2" alt=""><span>Thất bại</span></button>':'')+'</div>'); }
    if(S.stage==='qres') return DD.pn('<p>Nhiệm vụ '+(S.q+1)+(S.res[S.q]?' thành công':' thất bại')+(S.fl[S.q]?' vì có '+S.fl[S.q]+' lá Thất bại':'')+'.</p>','');
    if(S.stage==='assassin'){ if(me!=='assassin') return DD.pn('Phe Chính Nghĩa đã hoàn thành 3 nhiệm vụ. Sát Thủ đang đoán xem ai là Merlin…','info');
      return DD.pn('<h4>Bạn là Sát Thủ</h4><p>Chạm chọn người bạn nghĩ là <b>Merlin</b>, rồi bấm Ám sát. Đoán đúng thì phe Mordred thắng!</p><div class="dd-bt"><button class="dd-b pri" data-kill="1" '+(sel.length?'':'disabled')+'>Ám sát</button></div>'); }
    return ''; }
  function render(S,ME,api){
    root=DD.mount('dd-av','avalon'); DD.sky(A.SKY); if(!root.dataset.b){ root.addEventListener('click',onClick); root.dataset.b='1'; }
    window.__AS=S; curApi=api; const esc=api.esc, over=S.phase==='over';
    const key=S.gid+':'+S.stage+':'+S.q+':'+S.rej+':'+S.hist.length; if(key!==lastKey){ if(lastKey!==''){ if(S.stage==='vres') DD.sfx.ding(); if(S.stage==='qres') DD.sfx[S.res[S.q]?'ding':'low'](); if(S.stage==='over') DD.sfx.win(); } lastKey=key; sel=[]; }
    const [ttl,sub,tmr]=head(S,ME), meRole=ME>=0?S.role[ME]:null; const k=ME>=0?AV.know(S,ME):{};
    const acts=ME>=0?AV.whoActs(S):[]; DD.setTimer(false,0);
    let h='<div class="av-sc">'+DD.hd(esc,ttl,sub,tmr,meRole?'<button class="dd-chip" data-role="1" style="--c1:'+A.C[meRole][0]+';--c2:'+A.C[meRole][1]+'">'+A.img(A.file(meRole,ME),'avi')+'<span>'+AV.RN[meRole]+'</span></button>':'');
    h+=track(S); h+=DD.note(esc,S.lg[0]||'',S.lg[1]&&!over?S.lg[1]:'');
    h+=panel(S,ME,esc);
    const kt=knowTxt(S,ME,esc); if(kt&&!over) h+=DD.pn(kt,'info');
    const qi=S.q, qst=S.res[qi]!=null?S.res[qi]:null;
    h+='<div class="av-mp"><div class="av-mt"><span>Màn '+(qi+1)+'</span><b>'+A.MAPN[qi]+'</b><em>'+AV.TEAM[S.N][qi]+' người đi</em></div>'+A.mapSvg(qi,qst)+'</div>';
    const N=S.seats.length, base=ME>=0?ME:0;
    h+='<div class="av-tb"><div class="av-ring">'+A.disc(S)+''+S.seats.map((p,i)=>{ const tg=[], cl=[]; let can=false;
      const ang=Math.PI/2+((i-base+N)%N)/N*Math.PI*2, x=50+43*Math.cos(ang), y=50+43*Math.sin(ang);
      let bd='';
      if(i===ME) cl.push('me');
      if(!over&&i!==ME&&k[i]==='evil'){ cl.push('evl'); tg.push('Phe Mordred'); } if(!over&&i!==ME&&k[i]==='mm'){ cl.push('mm'); tg.push('Merlin/Morgana'); }
      if(over) tg.push(AV.RN[S.role[i]]);
      if(over) cl.push(AV.isEvil(S.role[i])?'evl':'gd');
      if(['propose','vote','vres','quest'].includes(S.stage)&&S.team.includes(i)){ cl.push('tm'); bd='⚔'; }
      if(S.stage==='vote'&&S.votes[i]!=null) bd='✉';
      if(S.stage==='vres') bd=S.vres.ap.includes(i)?'👍':'👎';
      if(S.stage==='quest'&&S.team.includes(i)&&S.plays[i]!=null) bd='✔';
      if(S.stage==='assassin'&&S.killed===i){ bd='☠'; cl.push('dead'); }
      if(S.stage==='propose'&&ME===S.leader) can=true; if(S.stage==='assassin'&&me_is(S,ME,'assassin')&&i!==ME) can=true;
      return '<div class="av-st '+cl.join(' ')+(can?' can':'')+(sel.includes(i)?' sel':'')+(i===S.leader&&S.phase==='play'?' lead':'')+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%" '+(can?'data-p="'+i+'"':'')+'><div class="av-ch"></div>'+DD.av(S,i,esc)+(bd?'<s>'+bd+'</s>':'')+'<b>'+esc(p.name)+(i===ME?' (bạn)':'')+'</b>'+(tg.length?'<i>'+tg.join(' · ')+'</i>':'')+'</div>'; }).join('')+'</div></div>';
    if(S.hist.length){ h+='<details class="dd-lg"><summary>Lịch sử các đội đã đề cử ('+S.hist.length+')</summary>'+S.hist.slice().reverse().slice(0,14).map(x=>'<p><b>NV '+(x.q+1)+'</b> · '+esc(NAME(S,x.leader))+' đề cử '+x.team.map(i=>esc(NAME(S,i))).join(', ')+' → '+(x.ok?'<b>thông qua</b>':'<b>bị từ chối</b>')+'<br><small>Đồng ý: '+(x.ap.map(i=>esc(NAME(S,i))).join(', ')||'không ai')+' · Từ chối: '+(x.rj.map(i=>esc(NAME(S,i))).join(', ')||'không ai')+'</small></p>').join('')+'</details>'; }
    h+='<details class="dd-lg" '+(over?'open':'')+'><summary>Nhật ký ván</summary>'+S.lg.slice(0,12).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>';
    h+='</div>'+DD.dock();
    if(ME>=0&&seenGid!==S.gid&&!over){ showRole=true; seenGid=S.gid; }
    if(showRole&&meRole){ const kt2=knowTxt(S,ME,esc); h+=DD.modal(A.card(meRole,'big',ME)+'<p>'+esc(A.DESC[meRole])+'</p>'+(kt2?'<p class="mt">'+kt2+'</p>':'')+'<button class="dd-b pri" data-close="1">Đã hiểu</button>'); }
    if(over){ h+=DD.modal('<img class="av-bn" src="assets/banner-'+(S.winTeam==='good'?'good':'evil')+'.webp?v=2" alt=""><h3>'+esc(ttl)+'</h3><p>'+esc(S.lg[0]||'')+'</p><div class="dd-rows">'+S.seats.map((p,i)=>'<div class="dd-rr '+(S.winners.includes(i)?'w':'')+'"><span class="mini" style="background:'+DD.col(S,i)+'">'+esc(p.name.charAt(0).toUpperCase())+'</span><b>'+esc(p.name)+'</b><span>'+AV.RN[S.role[i]]+'</span></div>').join('')+'</div>'+(api.mode()!=='client'?'<button class="dd-b pri" data-again="1">Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới</p>')); }
    const sc0=root.querySelector('.av-sc'), st0=sc0?sc0.scrollTop:0; root.innerHTML=h; if(st0){ const sc1=root.querySelector('.av-sc'); if(sc1) sc1.scrollTop=st0; } DD.setTimer(tmr,S.deadline); tickView(S);
  }
  const me_is=(S,ME,r)=>ME>=0&&S.role[ME]===r;
  function tickView(S){ DD.tickView(curApi); }
  function onClick(e){ const api=curApi, S=window.__AS; if(!S) return; const ME=api.me(), el=e.target.closest('[data-chat],[data-mic],[data-spk],[data-again],[data-close],[data-role],[data-p],[data-prop],[data-vote],[data-play],[data-kill]'); if(!el) return; const D=el.dataset;
    if(DD.dockClick(D,api,null)) return;
    if('again' in D){ api.rematch(); return; }
    if('close' in D){ if(e.target.closest('.in')&&!e.target.closest('button')) return; showRole=false; render(S,ME,api); return; }
    if('role' in D){ showRole=true; render(S,ME,api); return; }
    if('p' in D){ const i=+D.p; if(S.stage==='assassin'){ sel=sel[0]===i?[]:[i]; } else { const k=sel.indexOf(i); if(k>=0) sel.splice(k,1); else if(sel.length<AV.need(S)) sel.push(i); else { api.toast('Đã đủ '+AV.need(S)+' người. Bấm bỏ chọn một người để đổi.'); return; } } DD.sfx.pick(); render(S,ME,api); return; }
    if('prop' in D){ if(sel.length!==AV.need(S)){ api.toast('Cần chọn đúng '+AV.need(S)+' người'); return; } api.act({t:'team',team:sel.slice()}); sel=[]; return; }
    if('vote' in D){ api.act({t:'vote',ok:D.vote==='1'}); return; }
    if('play' in D){ api.act({t:'play',ok:D.play==='1'}); return; }
    if('kill' in D){ if(!sel.length){ api.toast('Hãy chạm chọn một người trước'); return; } api.act({t:'kill',to:sel[0]}); sel=[]; } }
  return {render,tickView};
})();

/* ========== GIỌNG QUẢN TRÒ HIỆP SĨ / AVALON (file người thật ở assets/sfx/voice/) ========== */
(function(){
  if(typeof AVUI==='undefined'||!AVUI.render) return;
  var vbase='../../assets/sfx/voice/';
  var MAP={propose:'av-propose',vote:'av-vote',quest:'av-quest',assassin:'av-assassin'};
  var ALL=['av-propose','av-vote','av-quest','av-assassin','av-win-good','av-win-evil'];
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
    if(S.phase==='over'){ if(ready&&!overDone){ overDone=true; speak(S.winTeam==='good'?'av-win-good':'av-win-evil'); } lastStage=S.stage; return; }
    overDone=false;
    if(!started){ started=true; lastStage=S.stage; return; }
    if(S.stage!==lastStage){ if(ready&&MAP[S.stage]) speak(MAP[S.stage]); lastStage=S.stage; } }
  var r=AVUI.render; AVUI.render=function(S,ME,api){ try{watch(S);}catch(e){} return r.apply(this,arguments); };
})();
