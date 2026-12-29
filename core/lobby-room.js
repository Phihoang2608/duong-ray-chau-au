/* core/lobby-room.js — PHÒNG CHỜ NHIỀU NGƯỜI DÙNG CHUNG cho mọi game (window.PBGroom).
   Một chỗ duy nhất vẽ phòng chờ: khung mã phòng · 3 tab (Phòng chơi / Mời bạn / Trò chuyện) · danh sách người + máy · nút Bắt đầu ván.
   core/table.js gọi cho các game dùng khung chung; Đường Ray Châu Âu, Đường Ray Bắc Mỹ và Rừng Tranh Bá gọi trực tiếp.
   - Chỉ lo GIAO DIỆN: không biết gì về MQTT, luật chơi hay trạng thái ván. Dữ liệu vào bằng o, thao tác ra bằng o.on.
   - Mỗi lần vẽ lại chỉ sửa đúng phần tử thay đổi (morph), không dựng lại cả khung nên không nháy ảnh, không mất chỗ cuộn, không mất chữ đang gõ.
   - Ghế trống luôn được vẽ đủ tới giới hạn phòng nên thêm / bớt người không làm bố cục dịch chuyển.
   - Nền kem, chữ nâu đậm, vàng kim nhẹ; màu chính --wr-pri lấy theo bảng màu riêng của từng game (core/themes.js).
   Trong CSS bên dưới: § = tiền tố đủ mạnh để thắng CSS cũ của từng game, và mọi khai báo được tự thêm !important. */
(function(){
  'use strict';
  const BASE=(()=>{ const c=document.currentScript; return c&&c.src?c.src.replace(/core\/lobby-room\.js.*$/,''):'../../'; })();
  if(window.PBGroom) return;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const S=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||18}" height="${w||18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I={
    copy:S('<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15h-.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>'),
    ok:S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    share:S('<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.3M8.3 13.3l7.4 4.3"/>'),
    inv:S('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M19 8v6M16 11h6"/>',16),
    bot:S('<rect x="4.5" y="8.5" width="15" height="11" rx="3"/><path d="M12 8.5V5M9 13.5v1M15 13.5v1"/><circle cx="12" cy="3.8" r="1"/>',16),
    crown:S('<path d="M4 18h16M4.5 15.5L3.5 7l5 3.5L12 5l3.5 5.5 5-3.5-1 8.5z"/>',16),
    x:S('<path d="M6 6l12 12M18 6L6 18"/>',15),
    add:S('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M19 8v6M16 11h6"/>',16),
    acc:S('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5 1.5 0 2.8.4 3.9 1.1"/><path d="M15.5 18.5l2.2 2.2 4-4.4"/>',16),
    set:S('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',16),
    lock:S('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',15),
    back:S('<path d="M15 18l-6-6 6-6"/>',16), next:S('<path d="M9 18l6-6-6-6"/>',14),
    home:S('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>',20),
    dots:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>' };
  const LV=[['easy','Dễ'],['med','Trung bình'],['hard','Khó']], LVT=v=>(LV.find(x=>x[0]===v)||LV[1])[1];

  /* ---------- màu theo game: giữ sắc riêng (hue) của game, ép đủ đậm để chữ trắng luôn đọc rõ ---------- */
  function hsl(hex){ const [r,g,b]=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255), M=Math.max(r,g,b), m=Math.min(r,g,b), l=(M+m)/2, d=M-m; let h=0, s=0;
    if(d){ s=d/(1-Math.abs(2*l-1)); h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360; } return [h,s,l]; }
  function theme(id,t0){ const t=t0||(window.TB_THEMES||{})[id], st=document.documentElement.style; if(!t) return;
    const [h,s0]=hsl(t.bg2||t.bg), red=h>=338||h<=8, s=red?.62:Math.max(.24,Math.min(.55,s0*1.15)), H=red?350:Math.round(h), P=x=>Math.round(x*100)+'%';
    st.setProperty('--wr-pri',`hsl(${H} ${P(s)} 29%)`); st.setProperty('--wr-pri2',`hsl(${H} ${P(s)} 23%)`); st.setProperty('--wr-tint',`hsl(${H} ${P(Math.min(.5,s))} 95%)`); }

  /* ---------- trạng thái xem (không gửi đi đâu): tab đang mở, đang mở phần tuỳ chỉnh hay không ---------- */
  const V={code:null,tab:'room',own:false};

  const ib=(k,ic,t,cls,data)=>`<button type="button" class="wr-ib ${cls||''}" data-wr="${k}" title="${E(t)}" aria-label="${E(t)}"${data||''}>${ic}</button>`;
  /* p: {k,av,name,me,host,uid,guest,rank:{badge,full},fr:'friend|incoming|outgoing|none|login|',extra,pid,manage} */
  function person(p){ const d=` data-uid="${E(p.uid||'')}" data-pid="${E(p.pid||'')}" data-n="${E(p.name)}" data-a="${E(p.avv||'')}"`;
    const st=p.stat?E(p.stat):(p.host?'Chủ phòng':p.over?'Phòng đủ, vào xem':p.fr==='friend'?'Bạn bè':p.fr==='outgoing'?'Đã mời kết bạn':'Đã vào');
    const rk=p.sub?E(p.sub):p.rank?`<img src="${E(p.rank.badge)}" alt="">${E(p.rank.full)}`:(p.uid?'':'Khách');
    const ac=(p.fr==='incoming'?ib('acc',I.acc,'Đồng ý kết bạn với '+p.name,'w-pri',d):p.fr==='none'?ib('add-fr',I.add,'Kết bạn với '+p.name,'',d):p.fr==='login'?ib('login',I.add,'Đăng nhập để kết bạn','',d):'')
      +(p.manage?ib('xfer',I.crown,'Trao quyền chủ phòng cho '+p.name,'w-gold',d)+ib('kick',I.x,'Mời '+p.name+' ra khỏi phòng','w-red',d):'');
    const open=p.uid&&!p.noProf;
    return `<div class="wr-row${p.me?' w-me':''}${open?' w-tap':''}" data-k="${E(p.k)}"${open?` data-wr="prof" role="button" tabindex="0" title="Xem hồ sơ ${E(p.name)}"${d}`:''}><span class="wr-av">${p.av}</span>`
      +`<span class="wr-nm"><b><i>${E(p.name)}</i>${p.me?'<small>(bạn)</small>':''}</b><span class="wr-ln">${rk?rk+'<u>·</u>':''}${st}${p.fr==='friend'&&!p.host?(p.extra||''):''}</span></span>${ac?`<span class="wr-ac">${ac}</span>`:''}</div>`; }
  /* b: {k,av,name,tag,lvl,i,ro,sub} */
  function bot(b){ return `<div class="wr-row w-bot" data-k="${E(b.k)}"><span class="wr-av">${b.av}</span><span class="wr-nm"><b><i>${E(b.name)}</i>${b.tag||''}</b><span class="wr-ln">${b.sub?E(b.sub)+'<u>·</u>':''}Sẵn sàng</span></span>`
      +`<span class="wr-ac">${b.ro?`<em class="wr-lv">${LVT(b.lvl)}</em>`:`<select class="wr-sel" data-wrl="${b.i}" aria-label="Độ khó của ${E(b.name)}">${LV.map(([v,t])=>`<option value="${v}"${v===b.lvl?' selected':''}>${t}</option>`).join('')}</select>${ib('del',I.x,'Bớt '+b.name,'',` data-i="${b.i}"`)}`}</span></div>`; }

  /* khung trò chuyện mặc định (table.js): giữ các id cũ l-chatls, l-chatf */
  function chat(o){ return `<div class="tb-lchat"><div class="ls" id="l-chatls"></div><div class="qk">${o.quick.map(q=>`<button type="button" data-q="${E(q)}">${E(q)}</button>`).join('')}</div>${o.stk?`<div class="stkr">${o.stk}</div>`:''}<form id="l-chatf" autocomplete="off"><input maxlength="80" enterkeyhint="send" placeholder="Nhắn cho cả phòng…" aria-label="Nhắn cho cả phòng"><button class="wr-send" type="submit">Gửi</button></form></div>`; }

  /* o: {id,title,code,host,people[],bots[],max,min,sched,own,ownTitle,named:{on}|null,note,auto,early,canStart,chat,cover,bar} */
  function html(o){ if(V.code!==o.code){ V.code=o.code; V.tab='room'; V.own=false; }
    const n=Math.min(o.max,o.people.length+o.bots.length), empty=Math.max(0,o.max-n), full=n>=o.max, own=!!o.own; if(!own) V.own=false;
    const tab=(k,t)=>`<button type="button" role="tab" data-lt="${k}" aria-selected="${V.tab===k}" class="${V.tab===k?'w-on':''}">${t}</button>`;
    const pane=(k,h,x)=>`<section class="wr-pane ${V.tab===k?'w-on':''}" role="tabpanel" data-lp="${k}"${x||''}>${h}</section>`;
    const bar=o.bar?`<div class="wr-bar" role="banner"><button type="button" class="wr-hb" data-wr="home" title="Về trang chủ" aria-label="Về trang chủ">${I.home}</button><h1>${E(o.title)}</h1><button type="button" class="wr-hb" data-wr="menu" title="Thêm" aria-label="Thêm" aria-expanded="false">${I.dots}</button><div class="wr-dd">${o.bar.map(([k,t])=>`<button type="button" data-wr="m:${E(k)}">${E(t)}</button>`).join('')}</div></div>`:'';
    return `<div class="tb-lobby wr tab-${V.tab}${V.own?' ownon':''}${own?' hasown':''}${o.bar?' hasbar':''}${o.max>6?' many':''}" data-max="${o.max}">${bar}
      <div class="wr-side" aria-hidden="true"><img src="${E(o.cover||'')}" alt="" decoding="async" onerror="this.style.visibility='hidden'"></div>
      <div class="wr-code"><span class="wr-lb">Mã phòng</span><b class="wr-cd" aria-label="Mã phòng ${E(o.code)}">${E(o.code)}</b>${ib('copy',I.copy+'<span class="wr-okk">'+I.ok+'</span>','Sao chép mã phòng')}${ib('share',I.share+'<span class="wr-okk">'+I.ok+'</span>','Chia sẻ link mời')}</div>
      <div class="wr-sch">${o.sched||''}</div>
      <div class="wr-tabs" role="tablist">${tab('room','Phòng chơi')}${tab('invite','Mời bạn')}${tab('chat','Trò chuyện')}</div>
      ${pane('room',`<div class="wr-head"><b>Người chơi</b><span class="wr-cnt" aria-label="${n} trên ${o.max} người">${n}/${o.max}</span><span class="wr-gap"></span><button type="button" class="wr-sm" data-wr="invite">${I.inv}Mời bạn</button>${o.host?`<button type="button" class="wr-sm" data-wr="add"${full?' disabled':''}>${I.bot}Thêm máy</button>`:''}</div>
        ${o.top?`<div class="wr-top" data-raw="t">${o.top}</div>`:''}
        <div class="wr-list">${o.people.map((p,i)=>person(o.host&&i>=o.max?Object.assign({},p,{over:1}):p)).join('')}${o.bots.map(bot).join('')}${Array.from({length:empty},(_,i)=>`<div class="wr-row w-empty" data-k="e${n+i}"><span class="wr-av"></span><span class="wr-nm">Ghế trống</span></div>`).join('')}</div>
        ${own||o.named||o.rieng?`<div class="wr-xt">${own?`<button type="button" class="wr-sm wr-own-b" data-wr="own">${I.set}${E(o.ownTitle||'Tuỳ chỉnh ván')}${I.next}</button>`:''}${o.named?`<button type="button" class="wr-sm wr-nmd${o.named.on?' w-on':''}" data-wr="named" id="l-aitog" aria-pressed="${!!o.named.on}">Máy có tên: ${o.named.on?'Bật':'Tắt'}</button>`:''}${o.rieng?`<button type="button" class="wr-sm wr-nmd wr-rt${o.rieng.on?' w-on':''}" data-wr="rieng" id="l-rieng" aria-pressed="${!!o.rieng.on}" title="Bật: không ai xem được, không ai thế chỗ được, phòng vẫn hiện nhưng phải có mã mới vào được">${I.lock||''}Phòng riêng tư: ${o.rieng.on?'Bật':'Tắt'}</button>`:''}</div>`:''}`)}
      <section class="wr-own" aria-label="${E(o.ownTitle||'Tuỳ chỉnh ván')}"><div class="wr-ownh"><button type="button" class="wr-sm" data-wr="ownx">${I.back}Người chơi</button><b>${E(o.ownTitle||'Tuỳ chỉnh ván')}</b></div><div class="wr-ownb" data-raw="${n}">${o.own||''}</div></section>
      ${pane('invite','<div class="tb-inv" id="l-inv" data-keep></div>')}
      ${pane('chat',o.chat||'',' data-keep')}
      <div class="wr-foot${o.host?'':' ro'}">${window.PBG_SAO?PBG_SAO.vanHTML(o.id,!!(o.bots&&(o.bots.length||+o.bots))&&(o.people||[]).filter(p=>!p.bot).length<2):''}<p class="wr-note" role="status"><span id="l-note">${E(o.note||'')}</span><span class="ai-cd" id="l-aicd"${o.auto?' data-keep':''}></span></p>${o.host?`<button type="button" class="wr-go" id="l-start"${o.early?' disabled':''}>Bắt đầu ván</button>`:(o.ready?`<button type="button" class="wr-go" id="l-ready" data-wr="ready"${o.ready.on?' disabled':''}>${o.ready.on?'Đã sẵn sàng ✓':'Sẵn sàng vào ván mới'}</button>`:'')}</div>
    </div>`; }

  /* ---------- chỉ sửa phần khác nhau ---------- */
  function attrs(a,b){ const kp=['w-open','vc','w-ok'].filter(c=>a.classList.contains(c)); kp.forEach(c=>b.classList.add(c)); for(const x of [...a.attributes]) if(!b.hasAttribute(x.name)) a.removeAttribute(x.name); for(const x of b.attributes) if(a.getAttribute(x.name)!==x.value) a.setAttribute(x.name,x.value); }
  function morph(a,b){
    if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){ a.replaceWith(b); return; }
    if(a.nodeType!==1){ if(a.nodeValue!==b.nodeValue) a.nodeValue=b.nodeValue; return; }
    const keep=a.hasAttribute('data-keep')&&b.hasAttribute('data-keep'); if(keep&&a.id==='l-aicd') return;
    if(a.hasAttribute('data-raw')){ const k=b.getAttribute('data-raw')+'|'+b.innerHTML; if(a._raw!==k){ const t=a.scrollTop; a.innerHTML=b.innerHTML; a._raw=k; a._new=1; a.scrollTop=t; } attrs(a,b); return; }
    attrs(a,b); if(keep) return;
    if(b.querySelector&&b.querySelector(':scope>[data-k]')){ const old={}; [...a.children].forEach(c=>{ old[c.dataset.k]=c; }); let at=a.firstElementChild;
      [...b.children].forEach(nb=>{ const o=old[nb.dataset.k]; delete old[nb.dataset.k]; if(o){ if(o!==at) a.insertBefore(o,at); else at=at.nextElementSibling; morph(o,nb); } else a.insertBefore(nb,at); }); Object.values(old).forEach(c=>c.remove()); return; }
    const A=[...a.childNodes], B=[...b.childNodes]; B.forEach((n,i)=>{ if(A[i]) morph(A[i],n); else a.appendChild(n); }); A.slice(B.length).forEach(n=>n.remove());
    if(a.nodeName==='SELECT'&&a.value!==b.value) a.value=b.value; }

  function flag(b){ b.classList.add('w-ok'); clearTimeout(b._t); b._t=setTimeout(()=>b.classList.remove('w-ok'),1500); }
  function setTab(root,k){ V.tab=k; root.classList.remove('tab-room','tab-invite','tab-chat'); root.classList.add('tab-'+k);
    root.querySelectorAll('.wr-tabs [data-lt]').forEach(x=>{ const on=x.dataset.lt===k; x.classList.toggle('w-on',on); x.setAttribute('aria-selected',on); });
    root.querySelectorAll('.wr-pane').forEach(x=>x.classList.toggle('w-on',x.dataset.lp===k));
    if(k==='chat'){ const l=root.querySelector('.ls,.chatList'); if(l) l.scrollTop=l.scrollHeight; } }
  function setOwn(root,on){ V.own=on; root.classList.toggle('ownon',on); }

  /* gắn vào khung cha. on: {copy,share,start,add,del(i),lvl(i,v),named,prof(d),add-fr(d),acc(d),login,xfer(d),kick(d),home,'m:…'}.
     Trả về {root, ownNew}: ownNew = phần tuỳ chỉnh vừa được dựng lại, game cần gắn lại sự kiện. */
  function mount(box,h,on){ css(); document.body.classList.add('wroom');
    let root=box.querySelector(':scope>.wr'); const tmp=document.createElement('div'); tmp.innerHTML=h; const nw=tmp.firstElementChild;
    if(!root){ nw.querySelectorAll('[data-raw]').forEach(o=>{ o._raw=o.getAttribute('data-raw')+'|'+o.innerHTML; o._new=1; }); box.textContent=''; box.appendChild(nw); root=nw; }
    else if(root._h!==h) morph(root,nw);
    root._h=h; const ow=root.querySelector('.wr-ownb'), ownNew=!!(ow&&ow._new); if(ow) ow._new=0;
    const run=(k,...a)=>{ if(on[k]) on[k](...a); };
    root.onclick=e=>{ const dd=root.querySelector('.wr-dd'), t=e.target.closest('[data-lt]'); if(t&&root.contains(t)){ setTab(root,t.dataset.lt); return; }
      const b=e.target.closest('[data-wr]'); const k=b&&root.contains(b)&&!b.disabled?b.dataset.wr:null;
      if(dd&&k!=='menu'){ dd.classList.remove('w-open'); document.body.classList.remove('wr-menu'); } if(!k) return;
      if(k==='menu'){ document.body.classList.toggle('wr-menu',dd.classList.toggle('w-open')); dd.classList.toggle('vc',!!document.querySelector('#pbgv.show:not(.dock)')); b.setAttribute('aria-expanded',dd.classList.contains('w-open')); return; }
      if(k==='pick') return run('pick',b.dataset.v); if(k==='invite') return setTab(root,'invite'); if(k==='own') return setOwn(root,true); if(k==='ownx') return setOwn(root,false);
      if(k==='copy'||k==='share') flag(b);
      if(k==='prof'){ if(e.target.closest('.pcw[data-u]:not([data-u=""])')) return; run('prof',b.dataset); return; } /* chạm đúng avatar: core/prog.js đã tự mở hồ sơ */
      if(k==='del') return run('del',+b.dataset.i); run(k,b.dataset); };
    root.onkeydown=e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches('.wr-row.w-tap')){ e.preventDefault(); run('prof',e.target.dataset); } };
    root.onchange=e=>{ const s=e.target.closest('[data-wrl]'); if(s) run('lvl',+s.dataset.wrl,s.value); };
    const go=root.querySelector('.wr-go:not([data-wr])'); if(go) go.onclick=()=>run('start');
    fit(); return {root,ownNew}; }
  function off(){ if(document.body) document.body.classList.remove('wroom','wr-low','wr-min','wr-menu'); const s=document.documentElement.style; s.removeProperty('--wr-h'); s.removeProperty('--wr-t'); V.code=null; }

  /* ---------- bàn phím ảo: khung co đúng vùng còn nhìn thấy, ô nhập và nút luôn ở trên bàn phím ---------- */
  let raf=0; function fit(){ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; const b=document.body; if(!b||!b.classList.contains('wroom')||b.classList.contains('ingame')) return;
    const v=window.visualViewport, st=document.documentElement.style, cover=v&&v.scale<1.05&&innerHeight-v.height>90, H=cover?v.height:innerHeight;
    const set=(k,x)=>{ if(st.getPropertyValue(k)!==x){ if(x) st.setProperty(k,x); else st.removeProperty(k); } };
    set('--wr-h',cover?Math.round(v.height)+'px':''); set('--wr-t',cover?Math.round(v.offsetTop)+'px':'');
    const typing=/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).nodeName||'');
    b.classList.toggle('wr-low',H<470&&innerWidth<560); b.classList.toggle('wr-min',H<300&&innerWidth>=560&&typing);
    if(typing){ const l=b.querySelector('.wr .ls,.wr .chatList'); if(l) l.scrollTop=l.scrollHeight; } }); }
  addEventListener('resize',fit); if(window.visualViewport){ visualViewport.addEventListener('resize',fit); visualViewport.addEventListener('scroll',fit); }
  document.addEventListener('focusin',fit); document.addEventListener('focusout',()=>setTimeout(fit,60));

  /* chia sẻ: điện thoại mở bảng chia sẻ của máy, còn lại thì sao chép lời mời */
  function share(d,copy){ if(navigator.share&&matchMedia('(pointer:coarse)').matches){ navigator.share({title:d.title,text:d.text,url:d.url}).catch(e=>{ if(!e||e.name!=='AbortError') copy(); }); } else copy(); }

  /* game có phòng chờ riêng (không dùng core/table.js): dựng 1 hàng người chơi từ hồ sơ tài khoản. x: {name,me,host,uid,pid,av} */
  function row(x,i,manage){ const P=window.PBG, tr=u=>{ try{ const t=u&&P&&P.pc&&P.pc.rank?P.pc.rank(u):null; return t?{badge:t.badge,full:t.full}:null; }catch(e){ return null; } }, r=x.uid&&!x.me&&P&&P.user?P.rel(x.uid):null;
    const lt=`<span class="av" style="background:${['#C9962C','#3C7A5E','#2F6FA8','#9C4A3C','#6B4B9A'][i%5]};color:#fff">${E(String(x.name||'?').trim().charAt(0).toUpperCase())}</span>`;
    return {k:'p'+(x.uid||x.pid||(x.me?'me':x.name+i)),name:x.name,me:x.me,host:x.host,uid:x.uid,pid:x.pid,avv:x.av||'',rank:tr(x.uid),
      av:(x.uid&&P&&P.pc)?P.pc.chip({name:x.name,uid:x.uid,av:x.av},{letter:lt}):lt, fr:(x.me||!x.uid)?'':(!P||!P.user)?'login':(r==='friend'||r==='incoming'||r==='outgoing')?r:'none',
      extra:(r==='friend'&&P.prog&&P.prog.fsBadge)?P.prog.fsBadge(x.uid):'',manage:manage&&!x.me&&!!x.pid}; }
  /* các nút dùng chung: hồ sơ, kết bạn, đăng nhập */
  const social=toast=>({prof:d=>window.PBG&&PBG.profile&&PBG.profile(d.uid,{name:d.n,av:d.a}),'add-fr':d=>{ window.PBG&&PBG.addFriend(d.uid,{name:d.n,av:d.a}); toast('Đã gửi lời mời kết bạn tới '+E(d.n)); },acc:d=>window.PBG&&PBG.acceptFriend(d.uid),login:()=>window.PBG&&PBG.login()});
  /* khung riêng phủ kín màn cho game không có #tb-box */
  function room(on){ let x=document.getElementById('lroom'); if(on){ if(!x){ x=document.createElement('div'); x.id='lroom'; document.body.appendChild(x); } } else { if(x) x.remove(); off(); } return x; }
  /* hộp hỏi nhỏ cho game chưa có hộp thoại riêng */
  function ask(t,yes,cb){ const x=document.createElement('div'); x.id='wr-ask'; x.innerHTML=`<div role="alertdialog" aria-modal="true" aria-label="${E(t)}"><p>${E(t)}</p><span><button type="button" data-n>Ở lại</button><button type="button" data-y>${E(yes)}</button></span></div>`;
    const off=()=>{ x.remove(); removeEventListener('keydown',esc,true); }, esc=e=>{ if(e.key==='Escape') off(); }; x.onclick=e=>{ if(e.target.closest('[data-y]')){ off(); cb(); } else if(e.target===x||e.target.closest('[data-n]')) off(); };
    addEventListener('keydown',esc,true); document.body.appendChild(x); x.querySelector('[data-n]').focus({preventScroll:true}); }
  function invite(){ const i=document.getElementById('l-inv'); if(!i) return; if(window.PBG&&PBG.renderInvite) PBG.renderInvite(i); else i.innerHTML='<div class="mute">Đang tải…</div>'; }

  const CSS=`
§{--gp:10px;--fs:14px;--rh:50px;--wr-bg:#FBF7EF;--wr-card:#FFFFFF;--wr-ink:#2F211B;--wr-mut:#6B5C52;--wr-line:#E8DDCB;--wr-gold:#B4862F;--wr-gsf:#F8EDD3;
 height:100%;width:100%;max-width:640px;min-height:0;margin:0 auto;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));box-sizing:border-box;position:relative;
 display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto minmax(0,1fr) auto;grid-template-areas:"side" "code" "sch" "tabs" "main" "foot";row-gap:var(--gp);
 font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:var(--fs);line-height:1.3;color:var(--wr-ink);text-align:left;background:none;border:0;overflow:visible}
§ :not(svg,svg *){font-family:inherit}
§,§ *{-webkit-text-fill-color:currentcolor}
§ :is(input,textarea)::placeholder{color:#8A7B6F;-webkit-text-fill-color:#8A7B6F;opacity:1}
§ :is(button,input,select,b,i,small,span,p,h1,em){font-family:inherit;letter-spacing:0;text-transform:none;text-shadow:none}
§ button{-webkit-appearance:none;appearance:none;margin:0;cursor:pointer;touch-action:manipulation;transition:background-color .12s,border-color .12s,color .12s}
§ button:focus-visible,§ .wr-row:focus-visible,§ select:focus-visible{outline:2px solid var(--wr-gold);outline-offset:1px}
§ svg{display:block;flex:none}
§ .wr-side{grid-area:side;display:none;min-width:0;min-height:0;overflow:hidden;border-radius:14px;background:var(--wr-pri)}
§ .wr-side img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 42%}

§ .wr-code{grid-area:code;display:flex;align-items:center;gap:8px;height:52px;padding:0 8px 0 14px;box-sizing:border-box;background:var(--wr-card);border:1px solid var(--wr-line);border-radius:14px;box-shadow:none}
§ .wr-lb{flex:none;font-size:12.5px;font-weight:600;line-height:1.15;white-space:nowrap;color:var(--wr-mut)}
§ .wr-cd{flex:1;min-width:0;font-size:28px;font-weight:700;line-height:1;letter-spacing:.16em;text-indent:.16em;text-align:center;white-space:nowrap;color:var(--wr-pri);-webkit-user-select:all;user-select:all}
§ .wr-ib{position:relative;flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;min-width:0;min-height:0;padding:0;border:1px solid var(--wr-line);border-radius:10px;background:var(--wr-card);color:var(--wr-mut);box-shadow:none}
§ .wr-code .wr-ib{width:36px;height:36px;color:var(--wr-pri)}
§ .wr-ib:hover{background:var(--wr-tint);color:var(--wr-pri);border-color:var(--wr-pri)}
§ .wr-ib.w-pri{background:var(--wr-pri);border-color:var(--wr-pri);color:#fff}
§ .wr-ib.w-gold{color:var(--wr-gold)}§ .wr-ib.w-red{color:#A8322B}
§ .wr-okk{position:absolute;inset:0;display:none;align-items:center;justify-content:center;border-radius:9px;background:#1F7A4D;color:#fff}
§ .wr-ib.w-ok .wr-okk{display:flex}
§ .wr-sch{grid-area:sch;min-width:0}§ .wr-sch:empty{display:none}§ .wr-sch:empty+.wr-tabs{margin-top:calc(-1*var(--gp))}
§ .tb-sch{display:flex;align-items:center;gap:10px;margin:0;padding:6px 12px;border-radius:14px;background:var(--wr-gsf);border:1px solid #E5CF9C;color:var(--wr-ink);box-shadow:none}
§ .tb-sch .ic img{width:28px;height:28px}§ .tb-sch b{font-size:13.5px;color:var(--wr-ink)}§ .tb-sch small{font-size:12px;color:var(--wr-mut);opacity:1}
§ .tb-sch .cd{margin-left:auto;min-width:74px;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--wr-pri);text-align:right}§ .tb-sch .cd span{font-size:11px;font-weight:500;color:var(--wr-mut)}

§ .wr-tabs{grid-area:tabs;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
§ .wr-tabs button{height:38px;min-width:0;padding:0 4px;border:1px solid var(--wr-line);border-radius:12px;background:var(--wr-card);color:var(--wr-ink);font-size:14px;font-weight:600;line-height:1;white-space:nowrap;box-shadow:none}
§ .wr-tabs button:hover{border-color:var(--wr-pri)}
§ .wr-tabs button.w-on{background:var(--wr-pri);border-color:var(--wr-pri);color:#fff}

§ .wr-pane,§ .wr-own{grid-area:main;display:none;flex-direction:column;min-width:0;min-height:0;margin:0;padding:0;background:none;border:0}
§ .wr-pane.w-on{display:flex}
§.ownon.tab-room>.wr-own{display:flex}§.ownon>.wr-pane[data-lp=room]{display:none}
§ .wr-head{flex:none;display:flex;align-items:center;gap:8px;min-height:32px;margin:0 0 8px;white-space:nowrap}
§ .wr-head>b{font-size:15px;font-weight:700;color:var(--wr-ink)}
§ .wr-cnt{min-width:34px;padding:3px 7px;border-radius:999px;background:var(--wr-gsf);color:#6B4A0E;font-size:13px;font-weight:700;line-height:1.2;text-align:center;font-variant-numeric:tabular-nums}
§ .wr-gap{flex:1}
§ .wr-sm{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:32px;min-height:0;width:auto;padding:0 10px;border:1px solid var(--wr-line);border-radius:10px;background:var(--wr-card);color:var(--wr-pri);font-size:13px;font-weight:600;line-height:1;white-space:nowrap;box-shadow:none}
§ .wr-sm:hover{background:var(--wr-tint);border-color:var(--wr-pri)}
§ button:disabled{opacity:.45;cursor:not-allowed}

§ .wr-top{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 8px}
§ .wr-top button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;height:78px;min-width:0;padding:4px 2px 5px;border:1px solid var(--wr-line);border-radius:12px;background:var(--wr-card);color:var(--wr-ink);font-size:12.5px;font-weight:600;line-height:1.2;box-shadow:none;overflow:hidden}
§ .wr-top button img{flex:1 1 0;min-height:0;max-width:100%;object-fit:contain}
§ .wr-top button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
§ .wr-top button.w-on{border-color:var(--wr-pri);background:var(--wr-tint);color:var(--wr-pri);box-shadow:inset 0 0 0 1px var(--wr-pri)}
§ .wr-top button.w-busy{opacity:.45}
§ .wr-list{flex:0 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#D8C8AE transparent;display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:var(--rh);background:var(--wr-card);border:1px solid var(--wr-line);border-radius:14px}
§ .wr-row{display:flex;align-items:center;gap:10px;min-width:0;height:var(--rh);padding:0 8px 0 10px;box-sizing:border-box;border:0;border-radius:0;border-bottom:1px solid #F1E9DB;background:none;color:var(--wr-ink);animation:none}
§ .wr-row:last-child{border-bottom-color:transparent}
§ .wr-row.w-me{background:var(--wr-tint)}
§ .wr-row.w-tap{cursor:pointer}§ .wr-row.w-tap:hover{background:var(--wr-gsf)}
§ .wr-av{flex:none;position:relative;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center}
§ .wr-av .pcw{display:inline-flex}§ .wr-av .pcb{display:none}
§ .wr-av :is(.av,.zav,.wr-pic){width:34px;height:34px;min-width:34px;margin:0;border:0;border-radius:50%;box-shadow:0 0 0 1px var(--wr-line);font-size:15px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}
§ .wr-av :is(.av,.zav) img,§ .wr-av img{width:34px;height:34px;margin:0;object-fit:cover;border-radius:50%;filter:none;display:block}
§ .wr-av svg{max-width:34px;max-height:34px}
§ .wr-nm{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
§ .wr-nm>b{display:flex;align-items:baseline;gap:4px;min-width:0;font-size:14px;font-weight:600;line-height:1.25;color:var(--wr-ink)}
§ .wr-nm>b>i{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:normal;font-size:14px;color:var(--wr-ink)}
§ .wr-nm small,§ .wr-nm .zbot{flex:none;margin:0;font-size:12px;font-weight:400;color:var(--wr-mut);opacity:1}
§ .wr-ln{display:flex;align-items:center;gap:4px;min-width:0;font-size:12px;font-weight:400;line-height:1.25;color:var(--wr-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
§ .wr-ln img{flex:none;width:15px;height:15px;object-fit:contain;margin:0}§ .wr-ln u{text-decoration:none;color:#BBA98F}
§ .wr-ac{flex:none;display:flex;align-items:center;gap:6px}
§ .wr-row .wr-ib{width:30px;height:30px}
§ .wr-sel{-webkit-appearance:none;appearance:none;flex:none;width:114px;height:30px;min-height:0;margin:0;padding:0 20px 0 10px;border:1px solid var(--wr-line);border-radius:10px;color:var(--wr-ink);font-size:13px;font-weight:600;line-height:1;text-align:left;cursor:pointer;box-shadow:none;background:var(--wr-bg) linear-gradient(45deg,transparent 50%,var(--wr-pri) 50%) no-repeat right 14px center/5px 5px;background-image:linear-gradient(45deg,transparent 50%,var(--wr-pri) 50%),linear-gradient(135deg,var(--wr-pri) 50%,transparent 50%);background-position:right 14px center,right 9px center;background-size:5px 5px,5px 5px;background-repeat:no-repeat,no-repeat}
§ .wr-sel option{color:#222;background:#fff}
§ .wr-lv{flex:none;padding:0 6px 0 0;font-style:normal;font-size:13px;font-weight:600;color:var(--wr-mut);background:none;border:0}
§ .wr-row.w-empty .wr-av{box-sizing:border-box;border:1.5px dashed #D9CAB0;border-radius:50%}
§ .wr-row.w-empty .wr-nm{font-size:13px;color:#7B6C60}
§ .wr-xt{flex:none;display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
§ .wr-own-b{flex:1 1 auto;justify-content:flex-start}§ .wr-own-b svg:last-child{margin-left:auto}
§ .wr-nmd{color:var(--wr-mut);font-weight:500}§ .wr-nmd.w-on{color:var(--wr-pri);border-color:var(--wr-pri);background:var(--wr-tint)}

§ .wr-ownh{flex:none;display:flex;align-items:center;gap:10px;min-height:32px;margin:0 0 8px}§ .wr-ownh>b{font-size:15px;font-weight:700;color:var(--wr-ink)}
§ .wr-ownb{flex:0 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#D8C8AE transparent;--ba:var(--th-acc,#ffd77a)}
§ .wr-ownb .br-sec{background:linear-gradient(rgba(0,0,0,.22),rgba(0,0,0,.22)) var(--th-bg2,#3a1219);border-color:transparent}
§ .wr-ownb>label{display:block;margin:0 0 5px;font-size:13px;font-weight:600;color:var(--wr-mut)}
§ .wr-ownb>select{display:block;width:100%;height:42px;margin:0 0 12px;padding:0 12px;border:1px solid var(--wr-line);border-radius:12px;background:var(--wr-card);color:var(--wr-ink);font-size:14px;font-weight:500;box-shadow:none}

§ .wr-invx{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;font-size:14px}
§ .tb-inv{flex:0 1 auto;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:4px 12px;border:1px solid var(--wr-line);border-radius:14px;background:var(--wr-card);color:var(--wr-ink)}
§ .tb-inv .mute{padding:12px 0;font-size:14px;color:var(--wr-mut)}
§ .tb-inv .pbg-h2{margin:8px 0 2px;padding:0;font-size:12.5px;font-weight:600;color:var(--wr-mut);background:none;border:0}
§ .tb-inv .hrow{display:flex;align-items:center;flex-wrap:nowrap;gap:8px;min-height:46px;margin:0;padding:0;border:0;border-bottom:1px solid #F1E9DB;background:none;color:var(--wr-ink)}§ .tb-inv .hrow:last-child{border-bottom:0}
§ .tb-inv .hrow .pbg-av{flex:none;width:32px;height:32px}
§ .tb-inv .hrow b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600;color:var(--wr-ink)}
§ .tb-inv .hrow>small{flex:0 1 auto;min-width:0;max-width:30%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--wr-mut)}
§ .tb-inv button{flex:none;width:auto;height:32px;min-height:0;margin:0;padding:0 11px;border:1px solid var(--wr-line);border-radius:10px;background:var(--wr-card);color:var(--wr-pri);font-size:13px;font-weight:600;line-height:1;white-space:nowrap;box-shadow:none}
§ .tb-inv button.pri{background:var(--wr-pri);border-color:var(--wr-pri);color:#fff}

§ .wr-pane[data-lp=chat]>*{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;margin:0;padding:0;border:1px solid var(--wr-line);border-radius:14px;background:var(--wr-card);overflow:hidden;box-shadow:none}
§ :is(.ls,.chatList){flex:1 1 0;height:auto;min-height:0;max-height:none;margin:0;padding:10px;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;gap:6px;background:none;border:0;border-radius:0;color:var(--wr-ink)}
§ .cm{align-self:flex-start;max-width:84%;margin:0;padding:6px 11px;border:0;border-radius:12px;background:#F5EEE1;color:var(--wr-ink);font-size:14px;line-height:1.35;overflow-wrap:anywhere;animation:none;box-shadow:none}
§ .cm :is(b,.cmn){margin:0 6px 0 0;font-size:12.5px;font-weight:700;color:var(--wr-pri)}§ .cm .cmx{color:inherit}§ .cm time{margin-left:6px;font-size:11px;color:var(--wr-mut)}
§ .cm.me{align-self:flex-end;background:var(--wr-pri);color:#fff}§ .cm.me :is(b,.cmn,.cmx,time){color:#fff}
§ :is(.ls,.chatList)>:is(.mute,.cmempty){margin:auto;padding:0;font-size:14px;text-align:center;color:var(--wr-mut)}
§ :is(.qk,.quick){flex:none;display:flex;flex-wrap:nowrap;gap:6px;margin:0;padding:0 10px 8px;overflow-x:auto;scrollbar-width:none}
§ :is(.qk,.quick) button{flex:none;width:auto;height:30px;min-height:0;margin:0;padding:0 11px;border:1px solid var(--wr-line);border-radius:999px;background:var(--wr-bg);color:var(--wr-ink);font-size:13px;font-weight:500;line-height:1;white-space:nowrap;box-shadow:none}
§ .stkr{flex:none;display:flex;gap:4px;margin:0;padding:0 10px 8px;overflow-x:auto;scrollbar-width:none}
§ :is(.qk,.quick,.stkr)::-webkit-scrollbar{display:none}
§ .stkr button{flex:none;width:42px;height:42px;min-height:0;padding:3px;border:0;border-radius:10px;background:var(--wr-bg);box-shadow:none}§ .stkr img{width:100%;height:100%;object-fit:contain}
§ :is(#l-chatf,.chatForm){flex:none;order:9;display:flex;gap:8px;margin:0;padding:8px 10px;border:0;border-top:1px solid var(--wr-line);background:none}
§ :is(#l-chatf,.chatForm) input{flex:1 1 auto;width:auto;min-width:0;height:40px;margin:0;padding:0 14px;box-sizing:border-box;border:1px solid var(--wr-line);border-radius:12px;background:var(--wr-bg);color:var(--wr-ink);font-size:16px;font-weight:400;outline:none;box-shadow:none}
§ :is(#l-chatf,.chatForm) input:focus{border-color:var(--wr-pri)}
§ :is(#l-chatf,.chatForm) button{flex:none;width:auto;height:40px;min-height:0;margin:0;padding:0 16px;border:0;border-radius:12px;background:var(--wr-pri);color:#fff;font-size:14px;font-weight:600;line-height:1;box-shadow:none}

§ .wr-foot{grid-area:foot;position:static;display:flex;flex-direction:column;gap:6px;margin:0;padding:0;background:none;border:0}
§ .wr-note{height:18px;margin:0;font-size:13px;font-weight:500;line-height:18px;text-align:center;color:var(--wr-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
§ .wr-foot.ro .wr-note{height:44px;line-height:44px;border-radius:12px;background:var(--wr-gsf);color:#5C400D;font-size:14px;padding:0 12px}
§ .ai-cd{font-weight:600;color:var(--wr-pri);opacity:1}
§ .wr-go{display:flex;align-items:center;justify-content:center;width:100%;height:46px;min-height:0;margin:0;padding:0 16px;border:0;border-radius:12px;background:#E2B75C;color:#3A150B;font-size:16px;font-weight:700;line-height:1;box-shadow:none}
§ .wr-go:hover{background:#D9AA47}

§ .wr-bar{position:relative;z-index:5;display:grid;grid-template-columns:40px minmax(0,1fr) 40px;align-items:center;height:46px;margin:0;padding:0 6px;box-sizing:border-box;background:var(--wr-pri);color:#FFF4DC;border:0;box-shadow:none}
§ .wr-bar h1{margin:0;padding:0 6px;font-size:16px;font-weight:700;line-height:1.2;text-align:center;color:#FFF4DC;background:none;-webkit-text-fill-color:currentColor;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
§ .wr-hb{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:50%;background:none;color:#FFF4DC;box-shadow:none}§ .wr-hb:hover{background:rgba(255,255,255,.12)}
§ .wr-dd{position:absolute;right:6px;top:100%;display:none;flex-direction:column;min-width:190px;padding:6px 0;border:1px solid var(--wr-line);border-radius:12px;background:#fff;box-shadow:0 8px 24px rgba(47,33,27,.18)}§ .wr-dd.w-open{display:flex}
§ .wr-dd.vc{padding-top:56px}
§ .wr-dd button{height:42px;width:100%;min-height:0;padding:0 16px;border:0;border-radius:0;background:none;color:var(--wr-ink);font-size:14px;font-weight:500;text-align:left;box-shadow:none}§ .wr-dd button:hover{background:var(--wr-tint)}
§.hasbar{padding-top:0;grid-template-rows:auto auto auto auto auto minmax(0,1fr) auto;grid-template-areas:"bar" "side" "code" "sch" "tabs" "main" "foot"}
§.hasbar>.wr-bar{grid-area:bar;margin:0 -12px}

/* điện thoại dọc đủ cao: dải ảnh bìa nhỏ ở trên cùng thay cho khoảng trống */
@media (min-height:760px) and (max-width:899px){§ .wr-side{display:block;height:clamp(84px,calc(100dvh - 712px),190px)}}
@media (max-height:759px) and (max-width:559px),(min-width:560px) and (max-width:899px) and (min-height:600px) and (max-height:759px){§ .wr-code{margin-top:calc(-1*var(--gp))}}
@media (min-width:480px) and (max-width:899px) and (min-height:600px){§{--rh:54px}}
/* thấp: hàng gọn hơn để đủ 6 người không phải cuộn */
@media (max-height:700px){§{--rh:43px;--gp:8px}§ .wr-code{height:46px}§ .wr-tabs button{height:36px}§ .wr-head{margin-bottom:6px}§ .wr-xt{margin-top:6px}}
@media (max-width:559px){§ .tb-inv .hrow{display:grid;grid-template-columns:32px minmax(0,1fr) auto auto;grid-template-rows:auto auto;align-content:center;column-gap:7px;row-gap:1px;min-height:50px}
 § .tb-inv .hrow .pbg-av{grid-area:1/1/3/2}§ .tb-inv .hrow>b{grid-area:1/2/2/3;line-height:1.25}§ .tb-inv .hrow>small{grid-area:2/2/3/3;max-width:none;line-height:1.25}§ .tb-inv .hrow .pbg-dot{display:none}
 § .tb-inv .hrow>button{grid-row:1/3;grid-column:3;padding:0 9px}§ .tb-inv .hrow>button~button{grid-column:4}§ .tb-inv .hrow>button:only-of-type{grid-column:4}}
@media (max-width:379px){§{padding-left:8px;padding-right:8px}§.hasbar>.wr-bar{margin:0 -8px}§ .wr-sm{padding:0 8px;font-size:12.5px}§ .wr-sel{width:98px;padding-left:8px;font-size:12.5px}§ .wr-row{gap:8px;padding:0 6px 0 8px}}

/* máy tính: cột trái là phòng chờ, bên phải là ảnh bìa game (hoặc phần tuỳ chỉnh ván), chiếm trọn chiều cao */
@media (min-width:900px) and (min-height:600px){
 §{max-width:none;padding:0;--gp:12px;grid-template-columns:clamp(440px,38vw,580px) minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr) auto;grid-template-areas:"code side" "sch side" "tabs side" "main side" "foot side"}
 §.hasbar{grid-template-rows:auto auto auto auto minmax(0,1fr) auto;grid-template-areas:"bar bar" "code side" "sch side" "tabs side" "main side" "foot side"}§.hasbar>.wr-bar{margin:0}
 § :is(.wr-code,.wr-tabs,.wr-pane,.wr-foot){margin-left:24px;margin-right:24px}§ .tb-sch{margin:0 24px}
 § .wr-code{margin-top:18px}§.hasbar .wr-code{margin-top:6px}§ .wr-foot{margin-bottom:18px}
 § .wr-side{display:block;border-radius:0}
 §.hasown>.wr-own{grid-area:side;z-index:2;display:none;align-self:stretch;justify-self:center;width:min(600px,calc(100% - 48px));margin:18px 0;padding:14px 16px;box-sizing:border-box;border-radius:16px;background:var(--wr-bg);border:1px solid var(--wr-line);align-self:start;max-height:calc(100% - 36px)}
 §.hasown.tab-room>.wr-own{display:flex}§.ownon>.wr-pane[data-lp=room].w-on{display:flex}
 § .wr-own-b,§ .wr-ownh button{display:none}
}
@media (min-width:900px) and (min-height:600px) and (max-height:700px){§{--gp:8px}§ .wr-code{margin-top:10px}§ .wr-foot{margin-bottom:10px;gap:4px}}
@media (min-width:900px) and (min-height:860px){§{--rh:58px}}

@media (min-width:900px) and (min-height:600px){§:not(.many){--rh:clamp(43px,calc((100dvh - 330px)/6),58px)}}
@media (min-width:900px) and (min-height:701px){§:not(.many){--rh:clamp(43px,calc((100dvh - 362px)/6),58px)}}

/* điện thoại ngang và cửa sổ thấp: cột trái mã phòng + tab + nút Bắt đầu, cột phải là nội dung tab */
@media (min-width:560px) and (max-height:599px){
 §{--rh:44px;max-width:none;column-gap:14px;--gp:8px;padding:8px max(12px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));grid-template-columns:clamp(236px,32vw,340px) minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr) auto;grid-template-areas:"code main" "sch main" "tabs main" "side main" "foot main"}
 §.hasbar{padding-top:0;grid-template-rows:auto auto auto auto minmax(0,1fr) auto;grid-template-areas:"bar bar" "code main" "sch main" "tabs main" "side main" "foot main"}
 § .wr-code{height:46px}§ .wr-cd{font-size:24px}§ .wr-tabs{gap:5px}§ .wr-tabs button{height:36px;font-size:13px}
 § .wr-side{display:block;height:auto}
}
@media (min-width:1000px) and (max-height:599px){§.many .wr-list{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:start}§.many .wr-row:nth-child(odd){border-right:1px solid #F1E9DB}}
@media (min-width:560px) and (max-height:599px){§{--rh:clamp(37px,calc((100dvh - 142px)/6),44px)}§ .wr-xt{margin-top:6px}§ .wr-head{margin-bottom:6px}}
@media (min-width:780px) and (max-height:599px){§{--rh:clamp(37px,calc((100dvh - 104px)/6),56px)}
 § .wr-pane[data-lp=room].w-on{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto minmax(0,1fr);column-gap:8px;align-items:start}§ .wr-pane[data-lp=room]>.wr-top{grid-area:2/1/3/3}§ .wr-pane[data-lp=room]>.wr-list{grid-area:3/1/4/3;max-height:100%}
 § .wr-pane[data-lp=room]>.wr-xt{grid-area:1/2;margin:0;flex-wrap:nowrap}§.ownon>.wr-pane[data-lp=room].w-on{display:none}}
@media (min-width:560px) and (max-width:759px) and (max-height:599px){§ .wr-lb{width:34px;font-size:11px;white-space:normal}§ .wr-code{gap:6px;padding-left:10px}§ .wr-cd{font-size:22px;letter-spacing:.1em;text-indent:.1em}§ .wr-code .wr-ib{width:34px;height:34px}§ .wr-tabs button{font-size:12.5px;padding:0}}
@media (min-width:560px) and (max-height:599px){§ .wr-top{margin-bottom:6px}§ .wr-top button{height:clamp(46px,16dvh,78px)}}
@media (max-width:559px) and (max-height:700px){§ .wr-top button{height:62px}}
@media (min-width:560px) and (max-height:319px){§ .wr-side{visibility:hidden}}
`;
  /* phần ngoài khung .wr: thanh trên cùng, nền trang, thông báo */
  const OUT=`
¤{position:fixed;left:0;right:0;top:var(--wr-t,0px);width:100%;height:var(--wr-h,100dvh);min-height:0;margin:0;padding:0;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;background:#FBF7EF}
¤ #lroom{position:fixed;left:0;right:0;top:var(--wr-t,0px);bottom:auto;z-index:102;width:100%;height:var(--wr-h,100dvh);margin:0;padding:0;box-sizing:border-box;display:block;overflow:hidden;background:#FBF7EF;pointer-events:auto}
¤ .tb-bg,¤ #tb-screen::before,¤ #tb-screen::after{display:none}
¤ .tb-wrap{flex:1 1 0;min-height:0;width:100%;margin:0;padding:0;display:flex;flex-direction:column;background:none}
¤ .tb-wrap #tb-screen#tb-screen{flex:1 1 0;min-height:0;height:auto;max-height:none;width:100%;margin:0;padding:0;display:block;background:#FBF7EF;overflow:hidden}
¤ #tb-screen #tb-box#tb-box{display:block;width:100%;max-width:none;height:100%;max-height:none;min-height:0;margin:0;padding:0;box-sizing:border-box;border:0;border-radius:0;background:none;box-shadow:none;overflow:hidden;animation:none}
¤ #tb-screen #tb-box#tb-box::before,¤ #tb-screen #tb-box#tb-box::after{display:none}
¤ .tb-top{position:relative;flex:none;display:grid;grid-template-columns:40px minmax(0,1fr) 40px;align-items:center;gap:0;height:46px;min-height:46px;max-height:46px;width:100%;margin:0;padding:0 6px;box-sizing:border-box;background:var(--wr-pri);border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
¤ .tb-top>#nv-ord#nv-ord,¤ .tb-top>#tb-code#tb-code{display:none}
¤ .tb-top>h1{grid-area:1/2;display:block;max-width:none;width:100%;margin:0;padding:0 6px;box-sizing:border-box;font-family:"Be Vietnam Pro",system-ui,sans-serif;font-size:16px;font-weight:700;line-height:1.25;letter-spacing:0;text-transform:none;text-align:center;color:#FFF4DC;-webkit-text-fill-color:#FFF4DC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
¤ .tb-top>#tb-home#tb-home{grid-area:1/1}¤ .tb-top>:is(#tb-menubtn#tb-menubtn,#tb-more#tb-more){grid-area:1/3}
¤ .tb-top>:is(#tb-home#tb-home,#tb-menubtn#tb-menubtn,#tb-more#tb-more){width:40px;height:40px;min-width:40px;margin:0;border:0;background:none;color:#FFF4DC;box-shadow:none}
¤ .tb-top>:is(#tb-home#tb-home,#tb-menubtn#tb-menubtn):hover{background:rgba(255,255,255,.12)}
¤ .tb-top>:not(#tb-home):not(h1):not(#tb-menubtn):not(#tb-more):not(.tb-dd):not(#tb-dd){display:none}
¤ .tb-top>#tb-menubtn#tb-menubtn::before{content:none}¤ .tb-top>#tb-menubtn#tb-menubtn svg{display:block}
¤.wr-min .tb-top{display:none}
¤ :is(#tb-toast,#pbg-toasts,#toast){z-index:100000;top:auto;bottom:calc(92px + env(safe-area-inset-bottom,0px));left:50%;right:auto;transform:translateX(-50%);align-items:center;width:max-content;max-width:min(420px,88vw)}
¤ :is(#msr-bub,#msr-peek){display:none}
¤ #pbgv:not(.dock){display:none}
¤.wr-menu #pbgv.show:not(.dock){display:flex;flex-direction:row;left:auto;bottom:auto;right:18px;top:56px;z-index:110}
¤ #pbg-dr:not(.open){box-shadow:none}
`;
  const ASK=`
:root{--wr-pri:hsl(350 62% 29%);--wr-pri2:hsl(350 62% 23%);--wr-tint:hsl(350 50% 95%)}
#wr-ask{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(47,33,27,.45);font-family:"Be Vietnam Pro",system-ui,sans-serif}
#wr-ask>div{width:min(340px,100%);box-sizing:border-box;padding:20px;border-radius:16px;background:#fff;color:#2F211B;box-shadow:0 10px 30px rgba(47,33,27,.22)}
#wr-ask p{margin:0 0 16px;font-size:16px;font-weight:600;line-height:1.4;text-align:center}
#wr-ask span{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#wr-ask button{height:42px;margin:0;border:1px solid #E8DDCB;border-radius:12px;background:#fff;color:#2F211B;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}
#wr-ask [data-y]{border-color:var(--wr-pri);background:var(--wr-pri);color:#fff}
`;
  const KB=`
¤.wr-low .wr-side,¤.wr-low .wr-code,¤.wr-low .wr-sch,¤.wr-low .stkr,¤.wr-low :is(.qk,.quick){display:none}
¤.wr-min .wr-bar,¤.wr-min .wr-side,¤.wr-min .wr-code,¤.wr-min .wr-sch,¤.wr-min .stkr,¤.wr-min :is(.qk,.quick){display:none}
`;
  function css(){ if(document.getElementById('wr-css')) return;
    if(!document.getElementById('v1-fonts')&&!document.querySelector('link[href*="fonts/fonts.css"]')){ const l=document.createElement('link'); l.id='v1-fonts'; l.rel='stylesheet'; l.href=BASE+'fonts/fonts.css'; document.head.appendChild(l); }
    const ID=':is(#tb-box,#lroom)', P=':root body.wroom:not(.ingame) '+ID+ID+ID+' .wr.wr', B=':root:root:root:root:root:root:root body.wroom:not(.ingame)';
    const imp=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/((?:--)?[a-zA-Z-]+:[^;{}]+)(?=[;}])/g,'$1!important');
    const st=document.createElement('style'); st.id='wr-css'; st.textContent=imp(CSS).replace(/§/g,P)+imp(OUT).replace(/¤/g,B)+ASK+imp(KB.replace(/(¤\.wr-\w+) /g,'$1 '+ID+ID+ID+ID+' .wr.wr ')).replace(/¤/g,B); document.head.appendChild(st); }
  css();

  window.PBGroom={html,mount,off,theme,chat,share,row,social,invite,room,ask,setTab:k=>{ const r=document.querySelector('.wr'); if(r) setTab(r,k); },view:V,LV,LVT};

  /* Pet đồng hành ở sảnh chờ: nạp một lần, không chặn phòng chờ, lỗi thì bỏ qua. */
  (function(){ if(window.PETDATA||window.__petLoading) return; window.__petLoading=1;
    const add=(f,cb)=>{ const e=document.createElement('script'); e.src=BASE+'core/'+f+'?v=1'; e.async=true; e.onload=cb||null; e.onerror=()=>{}; document.head.appendChild(e); };
    setTimeout(()=>add('petdata.js',()=>add('pet.js')),300); })();
})();
