/* ===================== MA SÓI — GIAO DIỆN ===================== */
const WWUI=(()=>{
  const A=WWART, $=s=>document.querySelector(s);
  let root=null, curApi=null, sel=-1, lastKey='', seenGid='', showRole=false, lastDead=-1, tmEl=null, tmDl=0, tmOn=false;
  const tone=(f,d,o)=>{ try{ SFX.tone(f,d,o); }catch(e){} };
  const sfx={
    night(){ if(SFX.cue&&SFX.cue('magic'))return; tone(240,1.5,{type:'sine',vol:.22,slide:420,attack:.25}); setTimeout(()=>tone(300,1.1,{type:'sine',vol:.16,slide:560,attack:.2}),900); },
    day(){ if(SFX.cue&&SFX.cue('ding'))return; tone(880,.5,{type:'triangle',vol:.2}); setTimeout(()=>tone(1180,.7,{type:'triangle',vol:.16}),220); },
    die(){ if(SFX.cue&&SFX.cue('boom'))return; tone(120,.7,{type:'sawtooth',vol:.18,slide:-40}); },
    pick(){ try{ SFX.pop(); }catch(e){} },
    win(){ try{ if(SFX.win&&SFX.ok&&SFX.ok()){ SFX.win(); return; } }catch(e){} [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.35,{type:'triangle',vol:.2}),i*160)); }
  };
  function act(S,ME){ if(ME<0||S.phase!=='play'||!WW.whoActs(S).includes(ME)) return null;
    if(S.stage==='night'){
      if(S.step==='wolf') return {k:'wolf',pick:i=>S.alive[i]&&S.role[i]!=='wolf',txt:'Chọn người cả bầy sẽ cắn đêm nay, rồi bấm Cắn.',go:'Cắn'};
      if(S.step==='seer') return {k:'seer',pick:i=>S.alive[i]&&i!==ME,txt:'Chọn người bạn muốn soi, rồi bấm Soi.',go:'Soi'};
      if(S.step==='guard') return {k:'guard',pick:i=>S.alive[i]&&i!==S.lastGuard,txt:'Chọn người để bảo vệ đêm nay (có thể là chính bạn).'+(S.lastGuard>=0?' Không được chọn lại '+S.seats[S.lastGuard].name+'.':''),go:'Bảo vệ',skip:'Không bảo vệ ai'};
      if(S.step==='witch') return {k:'witch',pick:i=>S.alive[i]&&i!==ME&&S.poi,txt:'',go:'Đầu độc'}; }
    if(S.stage==='talk') return {k:'talk'};
    if(S.stage==='vote') return {k:'vote',pick:i=>S.alive[i]&&i!==ME,txt:'Chọn người bạn nghi là Ma Sói, rồi bấm Bỏ phiếu.',go:'Bỏ phiếu',skip:'Bỏ phiếu trắng'};
    if(S.stage==='hunter') return {k:'hunter',pick:i=>S.alive[i],txt:'Bạn là Thợ Săn và vừa gục xuống. Chọn một người để bắn!',go:'Bắn'};
    return null; }
  const SV=(p,f)=>'<svg viewBox="0 0 24 24" fill="'+(f||'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
  const IC={chat:SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),mic:SV('<rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>'),spk:SV('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>')};
  const visRole=(S,ME,i)=>S.phase==='over'||(ME>=0&&(i===ME||(S.role[ME]==='wolf'&&S.role[i]==='wolf')));
  function head(S,ME,esc){ const n=S.night;
    if(S.phase==='over') return [S.winTeam==='wolf'?'Ma Sói thắng!':'Dân làng thắng!','Ván đã kết thúc',false];
    if(S.stage==='night') return ['Đêm '+n,'Trời tối, cả làng nhắm mắt…',true];
    if(S.stage==='talk') return ['Ngày '+n+' · Thảo luận','Dùng micro hoặc chat để bàn xem ai là Ma Sói',true];
    if(S.stage==='vote') return ['Ngày '+n+' · Bỏ phiếu','Chọn người sẽ bị treo cổ',true];
    return ['Thợ Săn ra tay','Phát súng cuối cùng',true]; }
  function panel(S,ME,a,esc){
    if(S.phase==='over') return '';
    if(ME<0) return '<div class="ww-pn info">Bạn đang xem ván này.</div>';
    if(!S.alive[ME]&&!(a&&a.k==='hunter')) return '<div class="ww-pn info">Bạn đã chết. Hãy im lặng xem tiếp, không được tiết lộ vai của ai nhé.</div>';
    const r=S.role[ME];
    if(!a){
      if(S.stage==='night'){ const mine=(S.step==='wolf'&&r==='wolf')||S.step===r;
        if(mine&&!S.skip&&S.nt.done[ME]) return '<div class="ww-pn info">Bạn đã chọn xong. Chờ cả làng…</div>';
        return '<div class="ww-pn sleep"><div class="moon"></div><p>Hãy nhắm mắt và im lặng.<br><small>Khi đến lượt vai của bạn, màn hình sẽ báo.</small></p></div>'; }
      if(S.stage==='talk') return '<div class="ww-pn info">Bạn đã sẵn sàng. Chờ mọi người ('+Object.keys(S.ready).length+'/'+WW.alives(S).length+')…</div>';
      if(S.stage==='vote') return '<div class="ww-pn info">Bạn đã bỏ phiếu. Chờ mọi người…</div>';
      if(S.stage==='hunter') return '<div class="ww-pn info">Thợ Săn đang chọn người để bắn…</div>';
      return ''; }
    if(a.k==='talk') return '<div class="ww-pn"><p>Cả làng bàn luận bằng <b>micro</b> hoặc <b>chat</b>. Khi ai cũng sẵn sàng, ván sẽ chuyển sang bỏ phiếu.</p><button class="ww-b pri" data-ready="1">Sẵn sàng bỏ phiếu ('+Object.keys(S.ready).length+'/'+WW.alives(S).length+')</button></div>';
    if(a.k==='witch'){ const v=S.nt.victim, vn=v>=0?esc(S.seats[v].name):'';
      return '<div class="ww-pn"><p>'+(v>=0?'Đêm nay <b>'+vn+'</b> bị Ma Sói cắn.':'Đêm nay Ma Sói không cắn ai.')+' Mỗi đêm chỉ dùng được một bình.</p><p class="pt">Bình cứu: <b>'+(S.heal?'còn':'hết')+'</b> · Bình độc: <b>'+(S.poi?'còn':'hết')+'</b></p><div class="bt">'
        +(S.heal&&v>=0?'<button class="ww-b grn" data-heal="1">Cứu '+vn+'</button>':'')
        +(S.poi?'<button class="ww-b pri" data-go="1" '+(sel<0?'disabled':'')+'>Đầu độc người chọn</button>':'')
        +'<button class="ww-b" data-skip="1">Bỏ qua</button></div></div>'; }
    return '<div class="ww-pn"><p>'+esc(a.txt)+'</p><div class="bt"><button class="ww-b pri" data-go="1" '+(sel<0?'disabled':'')+'>'+a.go+'</button>'+(a.skip?'<button class="ww-b" data-skip="1">'+a.skip+'</button>':'')+'</div></div>'; }

  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ww" id="ww"></div>'; root=$('#ww'); root.addEventListener('click',onClick); }
    window.__WS=S; curApi=api; const esc=api.esc, over=S.phase==='over';
    const key=S.gid+':'+S.stage+':'+S.step+':'+S.night; if(key!==lastKey){ const first=lastKey===''; const prevStage=lastKey.split(':')[1]; lastKey=key; sel=-1;
      if(!first){ if(S.stage==='night'&&prevStage!=='night'){ sfx.night(); muteAtNight(S,ME,api); } else if(S.stage==='talk') sfx.day(); else if(S.stage==='over') sfx.win(); } }
    const dead=S.alive.filter(a=>!a).length; if(lastDead>=0&&dead>lastDead) sfx.die(); lastDead=dead;
    setSky(over||S.stage!=='night'?'day':'night');
    const a=act(S,ME), [ttl,sub,tmr]=head(S,ME,esc), meRole=ME>=0?S.role[ME]:null;
    tmOn=tmr&&(S.stage!=='night'||!!a); tmDl=S.deadline;
    let h=`<div class="ww-hd"><div><h2>${esc(ttl)}</h2><p>${esc(sub)}</p></div>${tmOn?'<span class="ww-tm" id="wwtm"></span>':''}${meRole?`<button class="ww-chip" data-role="1" style="--c1:${A.C[meRole][0]};--c2:${A.C[meRole][1]}">${A.icon(meRole)}<span>${WW.RN[meRole]}</span></button>`:''}</div>`;
    h+=`<div class="ww-note">${esc(S.lg[0]||'')}${S.lg[1]&&!over?`<small>${esc(S.lg[1])}</small>`:''}</div>`;
    h+=panel(S,ME,a,esc);
    // danh sách người chơi
    const wv={}; if(ME>=0&&S.role[ME]==='wolf'&&S.stage==='night'&&S.step==='wolf') Object.values(S.nt.wv).forEach(v=>wv[v]=(wv[v]||0)+1);
    const seen={}; if(meRole==='seer') S.seerLog.forEach(x=>seen[x.to]=x.wolf);
    h+='<div class="ww-grid">'+S.seats.map((p,i)=>{ const al=S.alive[i], can=a&&a.pick&&a.pick(i), vr=visRole(S,ME,i); const tg=[];
      if(i===ME) tg.push('<i class="me">Bạn</i>');
      if(vr&&(over||i!==ME)) tg.push(`<i class="rl" style="background:${A.C[S.role[i]][0]}">${WW.RN[S.role[i]]}</i>`);
      if(seen[i]!=null) tg.push(seen[i]?'<i class="wf">Là Sói!</i>':'<i class="ok">Không phải Sói</i>');
      if(wv[i]) tg.push('<i class="wf">Sói chọn ×'+wv[i]+'</i>');
      if(S.stage==='vote'&&al&&S.votes[i]!=null) tg.push('<i class="ok">Đã bỏ phiếu</i>');
      if(S.stage==='talk'&&al&&S.ready[i]) tg.push('<i class="ok">Sẵn sàng</i>');
      if(!al&&!over) tg.push('<i class="dd">Đã chết</i>');
      return `<div class="ww-p ${al?'':'dead'} ${sel===i?'sel':''} ${can?'can':''} ${i===ME?'me':''}" ${can?`data-p="${i}"`:''}><div class="avw"><img src="assets/roles/${vr?S.role[i]:'unk'}.webp?v=4" alt="" draggable="false">${al?'':'<u>✝</u>'}</div><b>${esc(p.name)}</b><div class="tg">${tg.join('')}</div></div>`; }).join('')+'</div>';
    // nhật ký
    h+='<details class="ww-lg" '+(over?'open':'')+'><summary>Nhật ký làng</summary>'+S.lg.slice(0,12).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>';
    if(meRole==='seer'&&S.seerLog.length) h+='<div class="ww-pn info" style="margin-top:8px"><b>Kết quả soi:</b> '+S.seerLog.map(x=>esc(S.seats[x.to].name)+(x.wolf?' là Ma Sói':' không phải Sói')+' (đêm '+x.n+')').join(' · ')+'</div>';
    h+=`<div class="ww-dock"><button class="ww-dk" data-chat="1" title="Chat chữ">${IC.chat}<span>Chat</span></button><button class="ww-dk" id="wwmic" data-mic="1" title="Nói bằng micro">${IC.mic}<span>Mic</span></button><button class="ww-dk" id="wwspk" data-spk="1" title="Nghe mọi người">${IC.spk}<span>Loa</span></button></div>`;
    if(ME>=0&&seenGid!==S.gid&&!over){ showRole=true; seenGid=S.gid; }
    if(showRole&&meRole){ const mates=meRole==='wolf'?S.seats.filter((p,i)=>S.role[i]==='wolf'&&i!==ME).map(p=>esc(p.name)):[];
      h+=`<div class="ww-md" data-close="1"><div class="in">${A.card(meRole,'big')}<p>${esc(A.DESC[meRole])}</p>${mates.length?'<p class="mt">Đồng bọn của bạn: <b>'+mates.join(', ')+'</b></p>':''}<button class="ww-b pri" data-close="1">Đã hiểu</button></div></div>`; }
    if(over){ h+=`<div class="ww-md"><div class="in res"><h3>${esc(ttl)}</h3><div class="rows">${S.seats.map((p,i)=>`<div class="rr ${S.winners.includes(i)?'w':''}">${A.icon(S.role[i])}<b>${esc(p.name)}</b><span>${WW.RN[S.role[i]]}${S.alive[i]?'':' · đã chết'}</span></div>`).join('')}</div>${api.mode()!=='client'?'<button class="ww-b pri" data-again="1">Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới</p>'}</div></div>`; }
    root.innerHTML=h; tmEl=$('#wwtm'); tickView(S);
  }
  function setSky(m){ const b=document.body; let sk=document.getElementById('ww-sky');
    if(!sk){ sk=document.createElement('div'); sk.id='ww-sky'; sk.innerHTML='<div class="l ln"></div><div class="l ld"></div><div class="orb sun"></div><div class="orb moon"></div><div class="fog"></div><div class="fog b"></div><div class="bat"></div><div class="bat b2"></div><div class="bat b3"></div>'+[[18,62],[32,70],[55,66],[72,74],[85,60],[44,80]].map((p,i)=>`<i class="fly" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${-i*1.3}s"></i>`).join('')+'<div class="dusk"></div><div class="vg"></div>'; b.insertBefore(sk,b.firstChild); }
    const prev=b.getAttribute('data-ww'); if(prev===m) return; b.setAttribute('data-ww',m);
    if(prev){ sk.classList.remove('go'); void sk.offsetWidth; sk.classList.add('go'); } }
  function muteAtNight(S,ME,api){ try{ const m=document.getElementById('pbgv-mic'); if(ME>=0&&S.alive[ME]&&m&&m.classList.contains('on')){ m.click(); api.toast('Đêm xuống: mic đã tắt để giữ im lặng'); } const c=document.getElementById('tb-chat'); c&&c.classList.remove('show'); }catch(e){} }
  function syncDock(){ ['mic','spk'].forEach(k=>{ const s=document.getElementById('pbgv-'+k), d=document.getElementById('ww'+k); if(s&&d) d.className='ww-dk '+s.className.replace(/\bshow\b/,''); }); }
  function tickView(S){ syncDock(); if(!tmEl||!tmOn||!curApi) return; const s=Math.max(0,Math.ceil((tmDl-curApi.now())/1000)); tmEl.textContent=s+'s'; tmEl.classList.toggle('low',s<=8); }
  function onClick(e){ const api=curApi, S=window.__WS; if(!S) return; const ME=api.me(), el=e.target.closest('[data-chat],[data-mic],[data-spk],[data-again],[data-close],[data-role],[data-p],[data-go],[data-skip],[data-heal],[data-ready]'); if(!el) return;
    const D=el.dataset;
    if('chat' in D){ if(S.stage==='night'&&ME>=0&&S.alive[ME]&&S.phase==='play'){ api.toast('Ban đêm cả làng im lặng, chưa được chat'); return; } const c=document.getElementById('tb-chat'); if(c) c.classList.toggle('show'); return; }
    if('mic' in D||'spk' in D){ const id='pbgv-'+('mic' in D?'mic':'spk'), b=document.getElementById(id), box=document.getElementById('pbgv'); if(!b||!box||!box.classList.contains('show')){ api.toast('Hãy tạo phòng và mời bạn bè vào để nói chuyện bằng giọng'); return; } if('mic' in D&&S.stage==='night'&&ME>=0&&S.alive[ME]&&S.phase==='play'){ api.toast('Ban đêm cả làng im lặng, chưa được bật mic'); return; } b.click(); setTimeout(syncDock,200); return; }
    if('again' in D){ api.rematch(); return; }
    if('close' in D){ if(e.target.closest('.in')&&!e.target.closest('button')) return; showRole=false; render(S,ME,api); return; }
    if('role' in D){ showRole=true; render(S,ME,api); return; }
    if('p' in D){ sel=sel===+D.p?-1:+D.p; sfx.pick(); render(S,ME,api); return; }
    const a=act(S,ME); if(!a) return;
    if('ready' in D){ api.act({t:'ready'}); return; }
    if('heal' in D){ api.act({t:'heal'}); return; }
    if('skip' in D){ api.act(a.k==='vote'?{t:'vote',to:-1}:{t:'skip'}); return; }
    if('go' in D){ if(sel<0){ api.toast('Hãy chạm chọn một người trước'); return; } const to=sel, m={wolf:'kill',seer:'see',guard:'guard',witch:'poison',vote:'vote',hunter:'shoot'}[a.k]; api.act({t:m,to}); sel=-1; } }
  return {render,tickView};
})();
