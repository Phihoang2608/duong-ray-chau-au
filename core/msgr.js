/* ================= 1 VÁN – TIN NHẮN KIỂU MESSENGER =================
   Bong bóng tròn nổi ở mọi màn hình (kéo đi được, tự dính mép), nhắn riêng,
   nhóm chat, mở phòng chơi ngay trong nhóm.
   Kênh MQTT (tiền tố PBG.TP):
     cv/<cid>        bản giữ lại: {meta:{type,name,members,owner,v}, msgs:[…60 tin gần nhất]}
     ibx/<uid>/<cid> bản giữ lại: con trỏ để người nhận biết có cuộc trò chuyện mới */
(function(){
  const P=window.PBG; if(!P||P._msgr) return; P._msgr=1;
  const $=s=>document.querySelector(s), esc=s=>P.esc(s), av=(a,c)=>P.avHTML(a,c);
  const ls={get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }};
  const ROOT=P.ROOT||'./';
  const GAMES=[['co-tuong','Cờ Tướng'],['co-vay','Cờ Vây'],['chess','Cờ Vua Pha Lê'],['chess-3d','Cờ Vua 3D'],['da-quy','Thương Nhân Đá Quý'],['duong-ray-chau-au','Đường Ray Châu Âu'],['duong-ray-bac-my','Đường Ray Bắc Mỹ'],['dao-khai-hoang','Đảo Khai Hoang'],['thung-lung','Thung Lũng Hòa Sắc'],['rung-tranh-ba','Rừng Tranh Bá'],['tiec-sushi','Tiệc Sushi Chuyền Tay'],['duong-mon','Thiên Nhiên Gọi Mời'],
    ['tien-len','Tú Lơ Khơ'],['phom','Phỏm'],['poker',"Poker Texas Hold'em"],['xi-dach','Xì Dách'],['ba-cay','Ba Cây'],['tlmb','Tiến Lên Miền Bắc'],['sam-loc','Sâm Lốc'],['bai-tan','Bài Tấn'],['mau-binh','Mậu Binh'],['lieng','Liêng'],['xi-to','Xì Tố'],['cat-te','Cát Tê'],['o-an-quan','Ô Ăn Quan'],['ca-ngua','Cờ Cá Ngựa'],['co-ganh','Cờ Gánh'],['lo-to','Lô Tô'],['xoc-dia','Xóc Đĩa'],['the-gang','Băng Cướp'],
    ['bang','Miền Viễn Tây (Bang!)'],['bon-mau','Uno'],['meo-no','Mèo Nổ'],['side-effects','Phòng Khám Tâm Trí'],['ganh-xiec','Gánh Xiếc'],['lat-7','Liều Hay Dừng'],['den-long','Đêm Hội Đèn Lồng'],['gach-bong','Nghệ Nhân Gạch Bông'],['va-chan','Tiệm Vá Chăn'],['chan-meo','Chăn Ấm Mèo Ngoan'],['van-dong-vien','Vận Động Viên Phép Thuật'],['bien-muoi','Vịnh Gom Sò'],['ma-soi','Ma Sói'],['avalon','Hiệp Sĩ Bàn Tròn'],['nha-doc-tai','Bí Mật Của Nhà Độc Tài'],['dem-ninja','Trăng Máu'],['bau-cua','Bầu Cua Tôm Cá'],['co-ty-phu','Cờ Tỷ Phú'],['thuyen-truong','Hải Tặc Săn Vàng']];
  const IC={
    chat:'<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2.5 6.9 2.5 11.6c0 2.6 1.2 4.9 3.2 6.5V21l3-1.6c1 .3 2.1.4 3.3.4 5.5 0 9.5-3.9 9.5-8.6S17.5 3 12 3z" fill="currentColor"/><path d="M6.8 13.8l3.3-3.5 2.2 2.2 3.9-2.2-3.4 3.6-2.2-2.2z" fill="#fff"/></svg>',
    back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    grp:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.8 19c.6-3.3 3.1-5 6.2-5s5.6 1.7 6.2 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 8v6M15 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    send:'<svg viewBox="0 0 24 24"><path d="M3.4 20.4l17.4-8.4L3.4 3.6l2.2 7.2L14 12l-8.4 1.2z" fill="currentColor"/></svg>',
    dice:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    add:'<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 20c.6-3.4 3.4-5.2 7-5.2 1.3 0 2.5.2 3.5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 13v7M14.5 16.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
    fr:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.8 19c.6-3.3 3.1-5 6.2-5s5.6 1.7 6.2 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="9" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 14.2c2.6.2 4.3 1.8 4.7 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};
  const M={convs:{}, view:{k:'list'}, open:false, q:'', pick:new Set(), ready:false, shownAt:Date.now()};
  P.msgr=M;
  const me=()=>P.user&&P.user.uid;
  const card=()=>{ const c=P.myCard(); return {uid:me(),name:c.name,av:c.av}; };
  const T=()=>P.TP;
  const isOn=uid=>P.isOn&&P.isOn(uid);
  const readKey=()=>'msr-read:'+me(), cidKey=()=>'msr-cids:'+me();
  let READ={};
  const loadRead=()=>{ try{ READ=JSON.parse(ls.get(readKey())||'{}'); }catch(e){ READ={}; } };
  const saveRead=()=>ls.set(readKey(),JSON.stringify(READ));
  const saveCids=()=>ls.set(cidKey(),JSON.stringify(Object.keys(M.convs)));
  const dmId=(a,b)=>'d-'+[a,b].sort().join('-');
  const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const tm=t=>{ const d=new Date(t), n=new Date(); const hm=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'); if(d.toDateString()===n.toDateString()) return hm; const y=new Date(n-864e5); if(d.toDateString()===y.toDateString()) return 'Hôm qua'; return d.getDate()+'/'+(d.getMonth()+1); };
  const unread=c=>c.msgs.filter(m=>m.u!==me()&&m.t>(READ[c.cid]||0)).length;
  const totalUnread=()=>Object.values(M.convs).reduce((a,c)=>a+unread(c),0);
  const other=c=>c.meta.type==='dm'?(c.meta.members.find(x=>x.uid!==me())||c.meta.members[0]||{}):null;
  const cname=c=>c.meta.type==='dm'?(other(c).name||'Người chơi'):(c.meta.name||c.meta.members.filter(x=>x.uid!==me()).map(x=>x.name).slice(0,3).join(', ')||'Nhóm');
  const cav=(c,cls)=>{ if(c.meta.type==='dm') return av(other(c).av,cls); const m=c.meta.members.filter(x=>x.uid!==me()).slice(0,2);
    return `<span class="msr-gav ${cls||''}">${m.map(x=>av(x.av,'xs')).join('')||av('👥',cls)}</span>`; };
  const lastMsg=c=>c.msgs[c.msgs.length-1];
  const preview=m=>!m?'':(m.u===me()?'Bạn: ':'')+(m.k==='r'?'🎲 Mở phòng '+(m.title||''):m.k==='h'?'⚔️ Hẹn đấu '+(m.title||''):m.k==='h2'?'⚔️ '+({ok:'Đã nhận lời hẹn đấu',no:'Đã từ chối hẹn đấu',huy:'Đã huỷ hẹn đấu'}[m.x]||''):m.k==='s'?m.x:m.x);

  /* ---------- kết nối: tin nhắn lưu trên Firebase, có khóa — chỉ thành viên cuộc trò chuyện mới đọc/gửi được ----------
     convs/{cid}: {type,name,owner,members:[{uid,name,av}],mids:[uid],v,at,last}   convs/{cid}/msgs/{id}: {id,u,n,a,t,k,x,g,title,code} */
  const db=()=>P.db;
  const cref=cid=>db().collection('convs').doc(cid);
  let unConvs=null; const unMsgs={};
  function stopAll(){ try{ unConvs&&unConvs(); }catch(e){} unConvs=null; Object.keys(unMsgs).forEach(k=>{ try{ unMsgs[k](); }catch(e){} delete unMsgs[k]; }); }
  function stopConv(cid){ if(unMsgs[cid]){ try{ unMsgs[cid](); }catch(e){} delete unMsgs[cid]; } }
  function listenMsgs(cid){ if(unMsgs[cid]||!db()) return;
    unMsgs[cid]=cref(cid).collection('msgs').orderBy('t','desc').limit(60).onSnapshot(s=>{ const c=M.convs[cid]; if(!c) return;
      merge(cid,{meta:c.meta,msgs:s.docs.map(d=>d.data())},true); },()=>stopConv(cid)); }
  function dropConv(cid){ stopConv(cid); delete M.convs[cid]; try{ localStorage.removeItem('msr-c:'+cid); }catch(e){} saveCids(); if(M.view.cid===cid) M.view={k:'list'}; }
  function listenConvs(){ if(!db()||!me()||unConvs) return;
    unConvs=db().collection('convs').where('mids','array-contains',me()).onSnapshot(s=>{ const seen=new Set();
      s.docs.forEach(d=>{ const x=d.data(), cid=d.id; seen.add(cid);
        const meta={type:x.type,name:x.name||'',owner:x.owner||'',members:x.members||[],v:x.v||1};
        let c=M.convs[cid]; if(!c){ c=M.convs[cid]={cid,meta,msgs:[]}; saveCids(); } else if((meta.v||0)>=(c.meta.v||0)) c.meta=meta;
        c.remote=true; c.fresh=false; cache(c); listenMsgs(cid); });
      Object.keys(M.convs).forEach(cid=>{ const c=M.convs[cid]; if(c.remote&&!seen.has(cid)) dropConv(cid); });   /* đã rời / bị mời ra */
      M.ready=true; draw(); bubble(); },e=>{ try{ console.warn('msgr',e&&e.code); }catch(x){} }); }
  /* dọn tin nhắn cũ còn lưu trên máy chủ MQTT công cộng (cách lưu cũ, ai cũng đọc được) */
  function wipeOld(c){ if(!c||!me()) return; let done={}; try{ done=JSON.parse(ls.get('msr-wiped')||'{}'); }catch(e){}
    let n=0; Object.keys(M.convs).concat(Object.keys(done.pending||{})).forEach(cid=>{ if(done[cid]) return; try{ c.publish(T()+'cv/'+cid,'',{retain:true,qos:1}); c.publish(T()+'ibx/'+me()+'/'+cid,'',{retain:true,qos:1}); done[cid]=1; n++; }catch(e){} });
    if(n) ls.set('msr-wiped',JSON.stringify(done)); }
  P.onMq=c=>{ try{ wipeOld(c); }catch(e){} };
  P.onAuth=u=>{ stopAll(); M.convs={}; M.view={k:'list'}; M.ready=false; if(u){ loadRead(); let L=[]; try{ L=JSON.parse(ls.get(cidKey())||'[]'); }catch(e){}
      L.forEach(cid=>{ let c=null; try{ c=JSON.parse(ls.get('msr-c:'+cid)||'null'); }catch(e){} if(c&&c.meta) M.convs[cid]={cid,meta:c.meta,msgs:c.msgs||[]}; });
      listenConvs(); const q=P.mq&&P.mq.connected?P.mq:null; if(q) wipeOld(q); } draw(); bubble(); };
  function cache(c){ ls.set('msr-c:'+c.cid,JSON.stringify({meta:c.meta,msgs:c.msgs.slice(-40)})); }
  /* chủ đề tin nhắn cũ trên MQTT: bỏ qua, không đọc nữa */
  P.msgrMsg=(t)=>{ const tp=T(); return t.startsWith(tp+'cv/')||t.startsWith(tp+'ibx/'); };
  function merge(cid,d,remote){
    let c=M.convs[cid]; if(!c) return;
    if((d.meta.v||0)>=(c.meta.v||0)) c.meta=d.meta;
    const ids=new Set(c.msgs.map(x=>x.id)); const fresh=(d.msgs||[]).filter(x=>x&&x.id&&!ids.has(x.id));
    if(fresh.length){ c.msgs=c.msgs.concat(fresh).sort((a,b)=>a.t-b.t).slice(-80); }
    cache(c);
    if(remote){ const viewing=M.open&&M.view.k==='th'&&M.view.cid===cid&&!document.hidden;
      const newOthers=fresh.filter(x=>x.u!==me()&&x.t>M.shownAt-5000&&x.t>(READ[cid]||0));
      if(viewing&&fresh.length){ READ[cid]=Date.now(); saveRead(); }
      else if(newOthers.length){ const x=newOthers[newOthers.length-1]; peek(c,x); try{ SFX&&SFX.tone?SFX.tone(880,.08,{vol:.07}):0; setTimeout(()=>{ try{ SFX.tone(1320,.1,{vol:.06}); }catch(e){} },90); }catch(e){} } }
    draw(); bubble(); }
  const clip=(v,n)=>String(v==null?'':v).slice(0,n);
  function docOf(c){ const members=c.meta.members.map(x=>({uid:x.uid,name:clip(x.name||'Người chơi',40),av:clip(x.av||'👤',300)}));
    let mids=members.map(x=>x.uid); if(c.meta.type==='dm') mids=mids.slice().sort();
    if(c.meta.type==='dm'){ const by={}; members.forEach(x=>by[x.uid]=x); members.length=0; mids.forEach(u=>members.push(by[u])); }
    return {type:c.meta.type,name:clip(c.meta.name||'',40),owner:c.meta.owner||'',members,mids,v:c.meta.v||1}; }
  /* bảo đảm cuộc trò chuyện đã có trên máy chủ (tin nhắn riêng mới, hoặc cuộc cũ từ thời lưu trên MQTT) */
  function ensure(c){ if(c.remote) return Promise.resolve(); if(!db()) return Promise.reject(new Error('nodb'));
    return cref(c.cid).set(Object.assign(docOf(c),{at:Date.now()}),{merge:true}).then(()=>{ c.remote=true; c.fresh=false; listenMsgs(c.cid); }); }
  function fail(e){ try{ console.warn('msgr',e); }catch(x){} P.toast('Chưa gửi được tin nhắn. Kiểm tra mạng rồi thử lại nhé.'); }
  function post(cid,msg){ const c=M.convs[cid]; if(!c) return; const mc=card(); const m=Object.assign({id:rid(),u:mc.uid,n:clip(mc.name,40),a:clip(mc.av,300),t:Date.now()},msg);
    Object.keys(m).forEach(k=>{ if(m[k]===undefined) delete m[k]; }); if(m.x!=null) m.x=clip(m.x,1000);
    c.msgs.push(m); c.msgs=c.msgs.slice(-80); READ[cid]=Date.now(); saveRead(); cache(c); draw(); bubble(); try{ P.push&&P.push.msg(c,m); }catch(e){}
    return ensure(c).then(()=>{ const b=db().batch(); b.set(cref(cid).collection('msgs').doc(m.id),m);
      b.set(cref(cid),{at:m.t,last:{u:m.u,t:m.t,x:clip(preview(m),80)}},{merge:true}); return b.commit(); }).catch(fail); }
  /* sửa thông tin cuộc trò chuyện (thêm người, đổi tên, rời nhóm) */
  function saveMeta(c){ return ensure(c).then(()=>cref(c.cid).set(docOf(c),{merge:true})); }

  /* ---------- hành động ---------- */
  function need(f){ if(!me()){ P.openLogin('Đăng nhập để nhắn tin với mọi người.'); return; } f(); }
  function openDM(u){ need(()=>{ if(!u||!u.uid||u.uid===me()) return; const cid=dmId(me(),u.uid);
    if(!M.convs[cid]){ M.convs[cid]={cid,meta:{type:'dm',members:[card(),{uid:u.uid,name:u.name||'Người chơi',av:u.av||'👤'}],v:1},msgs:[],fresh:true}; saveCids(); }
    M.view={k:'th',cid}; openPanel(); }); }
  P.openDM=openDM;
  P._msgrT={createGroup:(n,m)=>createGroup(n,m),addMembers:(c,m)=>addMembers(c,m),leave:c=>leave(c),rename:(c,n)=>rename(c,n),post:(c,m)=>post(c,m)};
  function createGroup(name,members){ const cid='g-'+rid()+rid().slice(0,3);
    const c=M.convs[cid]={cid,meta:{type:'g',name:name||'',members:[card()].concat(members).slice(0,50),owner:me(),v:1},msgs:[]}; saveCids();
    post(cid,{k:'s',x:card().name+' đã tạo nhóm'+(name?' "'+name+'"':'')}); M.view={k:'th',cid}; draw(); }
  function addMembers(cid,members){ const c=M.convs[cid]; if(!c) return; const have=new Set(c.meta.members.map(x=>x.uid)); const add=members.filter(x=>!have.has(x.uid)); if(!add.length) return;
    c.meta=Object.assign({},c.meta,{members:c.meta.members.concat(add).slice(0,50),v:(c.meta.v||1)+1});
    saveMeta(c).then(()=>post(cid,{k:'s',x:card().name+' đã thêm '+add.map(x=>x.name).join(', ')+' vào nhóm'})).catch(fail); }
  function leave(cid){ const c=M.convs[cid]; if(!c) return; const mine=me();
    const done=()=>{ dropConv(cid); M.view={k:'list'}; draw(); bubble(); };
    Promise.resolve(post(cid,{k:'s',x:card().name+' đã rời nhóm'})).then(()=>{ c.meta=Object.assign({},c.meta,{members:c.meta.members.filter(x=>x.uid!==mine),v:(c.meta.v||1)+1});
      return c.meta.members.length?saveMeta(c):null; }).then(done,e=>{ fail(e); done(); }); }
  function rename(cid,name){ const c=M.convs[cid]; if(!c) return; c.meta=Object.assign({},c.meta,{name:name.slice(0,40),v:(c.meta.v||1)+1});
    saveMeta(c).then(()=>post(cid,{k:'s',x:card().name+' đã đổi tên nhóm thành "'+name.slice(0,40)+'"'})).catch(fail); }
  const busyPeer=c=>{ const u=c&&other(c), o=u&&Object.values(P.online||{}).find(x=>x.uid===u.uid); return o&&P.dangChoi&&P.dangChoi(o)?o:null; };
  function busyHen(cid,o){ P.toast('<b>'+esc(o.name)+'</b> đang chơi dở với người khác, bạn hẹn giờ đấu nhé.',5000); HF={g:HF.g||'',t:HF.t||'30',d:0,hm:HF.hm||'',note:''}; M.view={k:'hen',cid}; draw(); }
  function openRoom(cid,g){ const busy=busyPeer(M.convs[cid]); if(busy){ busyHen(cid,busy); return false; } const title=(GAMES.find(x=>x[0]===g)||[g,g])[1]; const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code=''; for(let i=0;i<4;i++) code+=A[Math.floor(Math.random()*A.length)];
    post(cid,{k:'r',g,title,code}); setTimeout(()=>{ P.go?P.go(ROOT+'games/'+g+'/index.html#mk-'+code):location.href=ROOT+'games/'+g+'/index.html#mk-'+code; },350); return true; }
  function roomLink(m){ return ROOT+'games/'+m.g+'/index.html#p-'+m.code; }

  /* ---------- người để chọn ---------- */
  function people(){ const S={}; const add=(uid,name,a,src)=>{ if(!uid||uid===me()) return; if(!S[uid]) S[uid]={uid,name:name||'Người chơi',av:a||'👤',src}; };
    Object.values(P.online||{}).forEach(o=>add(o.uid,o.name,o.av,'on'));
    Object.entries(P.friends||{}).forEach(([u,f])=>{ if(f.status==='friend') add(u,f.name,f.av||f.avatar,'fr'); });
    Object.values(M.convs).forEach(c=>c.meta.members.forEach(x=>add(x.uid,x.name,x.av,'cv')));
    (P.recent||[]).forEach(r=>add(r.uid,r.name,r.av,'re'));
    return Object.values(S).sort((a,b)=>(isOn(b.uid)-isOn(a.uid))||((b.src==='fr')-(a.src==='fr'))||a.name.localeCompare(b.name,'vi')); }
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
  let remote=[], remoteQ='', remT=0;
  function searchRemote(q){ if(q.length<2||!P.findUsers){ remote=[]; return; } if(q===remoteQ) return; remoteQ=q; clearTimeout(remT);
    remT=setTimeout(()=>{ P.findUsers(q).then(L=>{ if(remoteQ!==q) return; remote=L; draw(true); }).catch(()=>{}); },350); }

  /* ---------- giao diện ---------- */
  function ui(){ if($('#msr-bub')) return;
    const st=document.createElement('style'); st.id='msr-css'; st.textContent=CSS; document.head.appendChild(st);
    const b=document.createElement('div'); b.id='msr-bub'; b.setAttribute('role','button'); b.setAttribute('aria-label','Tin nhắn'); b.tabIndex=0;
    b.innerHTML=`<span class="core">${IC.chat}</span><span class="bd"></span>`; document.body.appendChild(b);
    const pk=document.createElement('div'); pk.id='msr-peek'; document.body.appendChild(pk);
    const p=document.createElement('div'); p.id='msr'; p.innerHTML='<div class="msr-in"></div>'; document.body.appendChild(p);
    place(); drag(b); b.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
    p.addEventListener('click',onClick); p.addEventListener('input',onInput); p.addEventListener('submit',onSubmit); p.addEventListener('keydown',e=>{ if(e.key==='Escape') closePanel(); });
    pk.addEventListener('click',()=>{ const cid=pk.dataset.cid; pk.classList.remove('on'); if(cid){ M.view={k:'th',cid}; openPanel(); } });
    addEventListener('resize',()=>place()); }
  function pos(){ let p=null; try{ p=JSON.parse(ls.get('msr-pos')||'null'); }catch(e){} return p||{side:'r',y:.62}; }
  function place(p){ const b=$('#msr-bub'); if(!b) return; p=p||pos(); const s=b.offsetWidth||56, H=innerHeight;
    const y=Math.max((document.body.classList.contains('ingame')&&innerWidth<640)?80:64,Math.min(H-s-14,p.y*H)); b.style.top=y+'px'; b.style.left=p.side==='l'?'8px':(innerWidth-s-8)+'px'; b.classList.toggle('lft',p.side==='l'); }
  function drag(b){ let sx,sy,ox,oy,moved=false,id=null;
    b.addEventListener('pointerdown',e=>{ if(e.button>0) return; id=e.pointerId; sx=e.clientX; sy=e.clientY; const r=b.getBoundingClientRect(); ox=r.left; oy=r.top; moved=false; b.setPointerCapture(id); b.classList.add('hold'); });
    b.addEventListener('pointermove',e=>{ if(e.pointerId!==id) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(!moved&&Math.hypot(dx,dy)<7) return; moved=true; b.classList.add('drag');
      b.style.left=Math.max(0,Math.min(innerWidth-b.offsetWidth,ox+dx))+'px'; b.style.top=Math.max(0,Math.min(innerHeight-b.offsetHeight,oy+dy))+'px'; $('#msr-peek').classList.remove('on'); });
    const end=e=>{ if(e.pointerId!==id) return; id=null; b.classList.remove('hold','drag');
      if(moved){ const r=b.getBoundingClientRect(); const p={side:(r.left+r.width/2)<innerWidth/2?'l':'r',y:r.top/innerHeight}; ls.set('msr-pos',JSON.stringify(p)); b.classList.add('snap'); place(p); setTimeout(()=>b.classList.remove('snap'),320); if(M.open) placePanel(); }
      else toggle(); };
    b.addEventListener('pointerup',end); b.addEventListener('pointercancel',end); }
  function bubble(){ const b=$('#msr-bub'); if(!b) return; const n=me()?totalUnread():0; const bd=b.querySelector('.bd'); bd.textContent=n>99?'99+':n; bd.style.display=n?'flex':'none';
    const L=Object.values(M.convs).filter(c=>unread(c)).sort((a,b)=>(lastMsg(b)||{t:0}).t-(lastMsg(a)||{t:0}).t)[0];
    const core=b.querySelector('.core'); const want=L?'u:'+L.cid:'i'; if(core.dataset.k!==want){ core.dataset.k=want; core.innerHTML=L?cav(L,'bb'):IC.chat; b.classList.toggle('has',!!L); }
    try{ const t=document.getElementById('pbg-topmsg'); if(t){ const bb=t.querySelector('.nb'); if(bb){ bb.textContent=n; bb.style.display=n?'flex':'none'; } } }catch(e){} }
  function peek(c,m){ if(M.open&&M.view.k==='th'&&M.view.cid===c.cid) return; const pk=$('#msr-peek'), b=$('#msr-bub'); if(!pk||!b) return;
    const r=b.getBoundingClientRect(), left=r.left<innerWidth/2; pk.dataset.cid=c.cid;
    pk.innerHTML=`${av(m.a,'xs')}<div><b>${esc(c.meta.type==='g'?cname(c)+' · '+m.n:m.n)}</b><span>${esc(preview(Object.assign({},m,{u:'x'})).slice(0,80))}</span></div>`;
    pk.style.top=Math.max(8,r.top+4)+'px'; pk.style.left=left?(r.right+8)+'px':''; pk.style.right=left?'':(innerWidth-r.left+8)+'px'; pk.classList.toggle('lft',left);
    pk.classList.add('on'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); clearTimeout(pk._t); pk._t=setTimeout(()=>pk.classList.remove('on'),4500); }
  function toggle(){ M.open?closePanel():openPanel(); }
  function openPanel(){ M.open=true; $('#msr').classList.add('open'); $('#msr-peek').classList.remove('on'); placePanel(); draw(); setTimeout(()=>{ const i=$('#msr .msr-txt')||$('#msr .msr-q'); if(i&&innerWidth>700) i.focus(); },80); }
  function closePanel(){ M.open=false; $('#msr').classList.remove('open'); }
  function placePanel(){ const p=$('#msr'), b=$('#msr-bub'); if(!p||!b||innerWidth<640){ if(p){ p.style.left=''; p.style.right=''; p.style.top=''; p.style.bottom=''; } return; }
    const r=b.getBoundingClientRect(), W=380, H=Math.min(620,innerHeight-24); const left=r.left<innerWidth/2;
    p.style.left=left?Math.min(innerWidth-W-12,r.right+10)+'px':''; p.style.right=left?'':Math.min(innerWidth-W-12,innerWidth-r.left+10)+'px';
    p.style.top=Math.max(12,Math.min(innerHeight-H-12,r.top-H/2+30))+'px'; p.style.height=H+'px'; }
  P.openMsgr=()=>need(()=>{ M.view={k:'list'}; openPanel(); });

  function draw(keepInput){ const box=$('#msr .msr-in'); if(!box||!M.open) return;
    const v=M.view; const prevQ=$('#msr .msr-q'), foc=document.activeElement, focCls=foc&&foc.closest&&foc.closest('#msr')?foc.className:'', selS=foc&&foc.selectionStart;
    const txt=$('#msr .msr-txt'); const draft=txt?txt.value:'';
    if(!me()) box.innerHTML=head('Tin nhắn')+`<div class="msr-empty">${IC.chat}<p>Đăng nhập để nhắn tin riêng, lập nhóm và rủ bạn bè vào phòng chơi.</p><button class="msr-btn pri" data-a="login">Đăng nhập</button></div>`;
    else if(v.k==='th'&&M.convs[v.cid]) box.innerHTML=thread(M.convs[v.cid]);
    else if(v.k==='new'||v.k==='add') box.innerHTML=picker(v);
    else if(v.k==='room'&&M.convs[v.cid]) box.innerHTML=roomPick(M.convs[v.cid]);
    else if(v.k==='hen'&&M.convs[v.cid]) box.innerHTML=henForm(M.convs[v.cid]);
    else if(v.k==='cal') box.innerHTML=henCal();
    else { M.view={k:'list'}; box.innerHTML=list(); }
    const t2=$('#msr .msr-txt'); if(t2&&draft) t2.value=draft;
    if(focCls){ const el=box.querySelector('.'+focCls.trim().split(/\s+/)[0]); if(el){ el.focus(); try{ if(selS!=null) el.setSelectionRange(selS,selS); }catch(e){} } }
    const ms=box.querySelector('.msr-msgs'); if(ms) ms.scrollTop=ms.scrollHeight;
    if(v.k==='th'&&M.convs[v.cid]&&!document.hidden){ const c=M.convs[v.cid]; const lm=lastMsg(c); if(lm&&lm.t>(READ[c.cid]||0)){ READ[c.cid]=Date.now(); saveRead(); bubble(); } } }
  const head=(title,left,right)=>`<div class="msr-h">${left||''}<b>${title}</b><span class="sp"></span>${right||''}<button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>`;
  function list(){
    const q=norm(M.q); const C=Object.values(M.convs).filter(c=>c.msgs.length||c.meta.type==='g').sort((a,b)=>((lastMsg(b)||{t:0}).t-(lastMsg(a)||{t:0}).t));
    const Cf=q?C.filter(c=>norm(cname(c)).includes(q)):C;
    const ppl=people(); const on=ppl.filter(x=>isOn(x.uid)).slice(0,14);
    const pf=q?ppl.filter(x=>norm(x.name).includes(q)).slice(0,8):[]; const rf=q?remote.filter(r=>!pf.some(x=>x.uid===r.uid)).slice(0,6):[];
    searchRemote(q);
    return head('Tin nhắn','',`<button class="msr-ic" data-a="new" title="Tạo nhóm chat" aria-label="Tạo nhóm chat">${IC.grp}</button><button class="msr-ic" data-a="friends" title="Bạn bè và người online" aria-label="Bạn bè">${IC.fr}</button>`)+
    `<div class="msr-body"><label class="msr-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input class="msr-q" placeholder="Tìm người chơi, nhóm…" value="${esc(M.q)}" autocomplete="off"></label>
      ${!q&&on.length?`<div class="msr-on">${on.map(x=>`<button data-dm="${esc(x.uid)}" data-n="${esc(x.name)}" data-av="${esc(x.av)}">${av(x.av,'md')}<i class="dot"></i><span>${esc(x.name.split(' ').slice(-1)[0])}</span></button>`).join('')}</div>`:''}
      ${q&&(pf.length||rf.length)?`<div class="msr-sec">Người chơi</div>${pf.concat(rf).map(x=>`<button class="msr-row" data-dm="${esc(x.uid)}" data-n="${esc(x.name)}" data-av="${esc(x.av)}">${av(x.av,'md')}${isOn(x.uid)?'<i class="dot"></i>':''}<div class="tx"><b>${esc(x.name)}</b><span>${isOn(x.uid)?'Đang online':'Nhắn tin'}</span></div></button>`).join('')}`:''}
      ${!q?henPin():''}${!q?`<button class="msr-row pin" data-a="global"><span class="pbg-av md msr-glob">🌏</span><div class="tx"><b>Chat chung</b><span>Trò chuyện với mọi người trên 1 Ván</span></div></button>`:''}
      ${Cf.length?(q?'<div class="msr-sec">Cuộc trò chuyện</div>':'')+Cf.map(c=>{ const lm=lastMsg(c), n=unread(c), o=other(c);
        return `<button class="msr-row ${n?'un':''}" data-open="${esc(c.cid)}">${cav(c,'md')}${o&&isOn(o.uid)?'<i class="dot"></i>':''}<div class="tx"><b>${esc(cname(c))}</b><span>${esc(preview(lm)||'Chưa có tin nhắn')}</span></div><div class="mt"><small>${lm?tm(lm.t):''}</small>${n?`<em>${n>9?'9+':n}</em>`:''}</div></button>`; }).join('')
      :(!q?`<div class="msr-empty sm"><p>Chưa có tin nhắn nào. Chạm vào một người đang online ở trên để nhắn, hoặc tạo nhóm để rủ cả hội vào phòng chơi.</p><button class="msr-btn pri" data-a="new">${IC.grp} Tạo nhóm chat</button></div>`:(pf.length||rf.length?'':'<div class="msr-empty sm"><p>Không tìm thấy.</p></div>'))}
    </div>`; }
  function thread(c){ const g=c.meta.type==='g', o=other(c), mine=me();
    const busy=busyPeer(c);
    const sub=g?`${c.meta.members.length} thành viên`:(isOn(o.uid)?'<i class="dot in"></i> '+(busy?'Đang chơi':'Đang online'):'Không online');
    const right=g?`<button class="msr-ic" data-a="room" title="Mở phòng chơi cho nhóm" aria-label="Mở phòng">${IC.dice}</button><button class="msr-ic" data-a="add" title="Thêm người vào nhóm" aria-label="Thêm người">${IC.add}</button><button class="msr-ic" data-a="more" aria-label="Tùy chọn nhóm">${IC.more}</button>`
      :`<button class="msr-ic hen" data-a="hen" title="Hẹn đấu" aria-label="Hẹn đấu">⚔️</button><button class="msr-ic" data-a="room" title="Mời chơi 1 ván" aria-label="Mời chơi"${busy?' style="display:none"':''}>${IC.dice}</button>`;
    let prev=null; const rows=c.msgs.map(m=>{ if(m.k==='s') { prev=null; return `<div class="msr-sys">${esc(m.x)}</div>`; }
      const me1=m.u===mine, cont=prev&&prev.u===m.u&&m.t-prev.t<120000; const gap=!prev||m.t-prev.t>15*60000; prev=m;
      if(m.k==='h2'){ prev=null; return `<div class="msr-sys hen2 ${m.x}">⚔️ ${esc(me1?'Bạn':m.n)} ${({ok:'đã nhận lời hẹn đấu',no:'đã từ chối hẹn đấu',huy:'đã huỷ hẹn đấu'}[m.x]||'')} <button data-hen="${esc(c.cid)}|${esc(m.code||'')}">Xem lịch</button></div>`; }
      const body=m.k==='h'?henCard(c,m,me1):m.k==='r'?`<div class="msr-card"><div class="ttl">${IC.dice}<b>${esc(m.title||'')}</b></div><div class="cd">Phòng <b>${esc(m.code)}</b></div>${me1?'<small>Bạn đã mở phòng này</small>':''}<a class="msr-btn pri" href="${esc(roomLink(m))}" data-go="1">${me1?'Vào lại phòng':'Vào phòng chơi'}</a></div>`
        :`<div class="bb">${esc(m.x)}</div>`;
      return `${gap?`<div class="msr-time">${tm(m.t)}</div>`:''}<div class="msr-m ${me1?'me':''} ${cont&&!gap?'cont':''}">${me1?'':(cont&&!gap?'<span class="avs"></span>':`<span class="avs" data-prof="${esc(m.u)}">${av(m.a,'xs')}</span>`)}<div class="col">${g&&!me1&&!(cont&&!gap)?`<i class="nm">${esc(m.n)}</i>`:''}${body}</div></div>`; }).join('');
    const menu=M.more?`<div class="msr-menu"><button data-a="rename">Đổi tên nhóm</button><div class="mem">${c.meta.members.map(x=>`<span>${av(x.av,'xs')}${esc(x.name)}${x.uid===mine?' (bạn)':''}</span>`).join('')}</div><button class="red" data-a="leave">Rời nhóm</button></div>`:'';
    return `<div class="msr-h th"><button class="msr-ic" data-a="back" aria-label="Quay lại">${IC.back}</button><span class="who" ${g?'':`data-prof="${esc(o.uid)}"`}>${cav(c,'md')}<span><b>${esc(cname(c))}</b><small>${sub}</small></span></span><span class="sp"></span>${right}<button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>${menu}
      <div class="msr-msgs">${rows||`<div class="msr-empty sm">${cav(c,'lg')}<p><b>${esc(cname(c))}</b><br>${g?'Nhóm vừa được tạo. Bấm 🎲 để mở phòng chơi cho cả nhóm.':'Gửi lời chào hoặc bấm 🎲 để rủ chơi 1 ván.'}</p></div>`}</div>
      <form class="msr-f"><input class="msr-txt" maxlength="500" placeholder="Nhắn tin…" autocomplete="off" enterkeyhint="send"><button class="msr-send" aria-label="Gửi">${IC.send}</button></form>`; }
  function picker(v){ const add=v.k==='add', c=add?M.convs[v.cid]:null; const have=new Set(c?c.meta.members.map(x=>x.uid):[]);
    const q=norm(M.q2||''); let L=people().filter(x=>!have.has(x.uid)); if(q) L=L.filter(x=>norm(x.name).includes(q)); const R=q?remote.filter(r=>!have.has(r.uid)&&!L.some(x=>x.uid===r.uid)):[]; searchRemote(q);
    const sel=[...M.pick.values()];
    return `<div class="msr-h th"><button class="msr-ic" data-a="${add?'tothread':'back'}" aria-label="Quay lại">${IC.back}</button><b>${add?'Thêm người vào nhóm':'Tạo nhóm chat'}</b><span class="sp"></span><button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>
      <div class="msr-body">${add?'':`<input class="msr-gname" maxlength="40" placeholder="Tên nhóm (không bắt buộc)" value="${esc(M.gname||'')}">`}
      <label class="msr-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input class="msr-q2" placeholder="Tìm người chơi theo tên…" value="${esc(M.q2||'')}" autocomplete="off"></label>
      ${sel.length?`<div class="msr-chips">${sel.map(x=>`<button data-unpick="${esc(x.uid)}">${av(x.av,'xs')}${esc(x.name)} ✕</button>`).join('')}</div>`:''}
      ${L.concat(R).map(x=>`<button class="msr-row pick ${M.pick.has(x.uid)?'on':''}" data-pick="${esc(x.uid)}" data-n="${esc(x.name)}" data-av="${esc(x.av)}">${av(x.av,'md')}${isOn(x.uid)?'<i class="dot"></i>':''}<div class="tx"><b>${esc(x.name)}</b><span>${isOn(x.uid)?'Đang online':x.src==='fr'?'Bạn bè':'Người chơi'}</span></div><span class="ck"></span></button>`).join('')||'<div class="msr-empty sm"><p>Gõ tên để tìm người chơi.</p></div>'}
      </div><div class="msr-foot"><button class="msr-btn pri" data-a="${add?'doadd':'docreate'}" ${M.pick.size?'':'disabled'}>${add?'Thêm vào nhóm':'Tạo nhóm'}${M.pick.size?' ('+M.pick.size+')':''}</button></div>`; }
  function roomPick(c){ return `<div class="msr-h th"><button class="msr-ic" data-a="tothread" aria-label="Quay lại">${IC.back}</button><b>Mở phòng chơi</b><span class="sp"></span><button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>
      <div class="msr-body"><p class="msr-note">Chọn game. Phòng mới được mở và thẻ mời gửi vào ${c.meta.type==='g'?'nhóm':'cuộc trò chuyện'} <b>${esc(cname(c))}</b>, ai bấm là vào cùng bàn.</p>
      <div class="msr-games">${GAMES.map(([id,t])=>`<button data-game="${id}"><img src="${ROOT}games/${id}/assets/art.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(t)}</span></button>`).join('')}</div></div>`; }

  function onInput(e){ const t=e.target; if(t.classList.contains('hen-hm')){ HF.hm=t.value; HF.t='c'; const w=$('#msr .hen-when'); if(w) w.innerHTML=henWhenTxt(); const sb=$('#msr [data-a="hensend"]'); if(sb) sb.disabled=!henOk(); return; } if(t.classList.contains('hen-note')){ HF.note=t.value; return; } if(t.classList.contains('msr-q')){ M.q=t.value; draw(); } else if(t.classList.contains('msr-q2')){ M.q2=t.value; draw(); } else if(t.classList.contains('msr-gname')) M.gname=t.value; }
  function onSubmit(e){ e.preventDefault(); const i=$('#msr .msr-txt'); if(!i) return; const x=i.value.trim(); if(!x) return; i.value=''; post(M.view.cid,{k:'t',x:x.slice(0,500)}); setTimeout(()=>{ const j=$('#msr .msr-txt'); j&&j.focus(); },20); }
  function onClick(e){ const hz=e.target.closest('[data-hen]'); if(hz){ const [cid,code]=hz.dataset.hen.split('|'); henOpen(cid,code); return; }
    const hg=e.target.closest('[data-hg],[data-ht],[data-hd]'); if(hg&&M.view.k==='hen'){ if(hg.dataset.hg) HF.g=hg.dataset.hg; if(hg.dataset.ht) HF.t=hg.dataset.ht; if(hg.dataset.hd!=null&&hg.dataset.hd!=='') { HF.d=+hg.dataset.hd; HF.t='c'; } draw(); return; }
    const el=e.target.closest('[data-a],[data-dm],[data-open],[data-pick],[data-unpick],[data-game],[data-prof],a[data-go]'); if(!el) { if(M.more&&!e.target.closest('.msr-menu')){ M.more=false; draw(); } return; }
    if(el.matches('a[data-go]')){ if(P.inGL&&P.inGL()){ e.preventDefault(); window.open(el.href,'_blank'); } closePanel(); return; }
    if(el.dataset.dm){ openDM({uid:el.dataset.dm,name:el.dataset.n,av:el.dataset.av}); return; }
    if(el.dataset.open){ M.view={k:'th',cid:el.dataset.open}; M.more=false; draw(); return; }
    if(el.dataset.pick){ const u=el.dataset.pick; M.pick.has(u)?M.pick.delete(u):M.pick.set(u,{uid:u,name:el.dataset.n,av:el.dataset.av}); draw(); return; }
    if(el.dataset.unpick){ M.pick.delete(el.dataset.unpick); draw(); return; }
    if(el.dataset.game){ if(openRoom(M.view.cid,el.dataset.game)) closePanel(); return; }
    if(el.dataset.prof&&!el.dataset.a){ if(el.dataset.prof!==me()&&P.profile){ P.profile(el.dataset.prof); } return; }
    const a=el.dataset.a, cid=M.view.cid;
    if(a==='close') closePanel();
    else if(a==='login') P.openLogin('Đăng nhập để nhắn tin với mọi người.');
    else if(a==='back'){ M.view={k:'list'}; M.more=false; M.pick=new Map(); draw(); }
    else if(a==='tothread'){ M.view={k:'th',cid}; M.pick=new Map(); draw(); }
    else if(a==='new'){ M.pick=new Map(); M.q2=''; M.gname=''; M.view={k:'new'}; draw(); }
    else if(a==='add'){ M.pick=new Map(); M.q2=''; M.view={k:'add',cid}; draw(); }
    else if(a==='room'){ const busy=busyPeer(M.convs[cid]); if(busy) busyHen(cid,busy); else { M.view={k:'room',cid}; draw(); } }
    else if(a==='hen'){ HF={g:HF.g||'',t:HF.t||'30',d:0,hm:HF.hm||'',note:''}; M.view={k:'hen',cid}; draw(); }
    else if(a==='hensend'){ henSend(cid); }
    else if(a==='cal'){ M.view={k:'cal'}; draw(); }
    else if(a==='more'){ M.more=!M.more; draw(); }
    else if(a==='friends'){ closePanel(); P.open&&P.open('fr'); }
    else if(a==='global'){ closePanel(); P.open&&P.open('chat'); }
    else if(a==='docreate'){ const L=[...M.pick.values()]; if(!L.length) return; createGroup((M.gname||'').trim(),L); M.pick=new Map(); }
    else if(a==='doadd'){ const L=[...M.pick.values()]; addMembers(cid,L); M.pick=new Map(); M.view={k:'th',cid}; draw(); }
    else if(a==='leave'){ M.more=false; if(confirm('Rời nhóm này? Bạn sẽ không nhận tin nhắn của nhóm nữa.')) leave(cid); else draw(); }
    else if(a==='rename'){ M.more=false; const c=M.convs[cid]; const n=prompt('Tên nhóm mới',c&&c.meta.name||''); if(n&&n.trim()) rename(cid,n.trim()); else draw(); }
  }
  M.pick=new Map();


  /* ================= HẸN ĐẤU =================
     k:'h'  lời hẹn  {g,title,code,x:JSON{at,note,host}}   (người gửi = người đề xuất; đổi giờ = gửi lời hẹn mới cùng code)
     k:'h2' trả lời  {code,x:'ok'|'no'|'huy'} */
  let HF={g:'',t:'30',d:0,hm:'',note:''};
  const GT=g=>(GAMES.find(x=>x[0]===g)||[g,g])[1];
  const gimg=g=>`${ROOT}games/${g}/assets/art.jpg`;
  const hhmm=t=>{ const d=new Date(t); return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'); };
  const dayTxt=t=>{ const a=new Date(t).setHours(0,0,0,0), b=new Date().setHours(0,0,0,0), k=Math.round((a-b)/864e5); return k===0?'Hôm nay':k===1?'Ngày mai':k===2?'Ngày kia':k===-1?'Hôm qua':new Date(t).getDate()+'/'+(new Date(t).getMonth()+1); };
  const left=ms=>{ ms=Math.max(0,ms); const h=Math.floor(ms/36e5), m=Math.floor(ms%36e5/6e4), s=Math.floor(ms%6e4/1e3); return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; };
  function hx(m){ try{ const o=JSON.parse(m.x||'{}'); return {at:+o.at||m.t, note:String(o.note||'').slice(0,120), host:o.host||m.u}; }catch(e){ return {at:m.t,note:'',host:m.u}; } }
  function henState(c,code){ const L=c.msgs.filter(m=>m.code===code&&(m.k==='h'||m.k==='h2')); let h=null, i0=-1;
    L.forEach((m,i)=>{ if(m.k==='h'){ h=m; i0=i; } }); if(!h) return null; const o=hx(h); let st='wait', by=null;
    L.slice(i0+1).forEach(m=>{ if(m.k==='h2'){ st=m.x; by=m; } });
    if(st==='wait'&&o.at<Date.now()-15*6e4) st='late'; if(st==='ok'&&o.at<Date.now()-3*36e5) st='done';
    return {c,code,h,g:h.g,title:h.title||GT(h.g),at:o.at,note:o.note,host:o.host,from:h.u,fromN:h.n,fromA:h.a,st,by}; }
  function henAll(){ const R=[]; Object.values(M.convs).forEach(c=>{ const seen=new Set(); c.msgs.forEach(m=>{ if(m.k==='h'&&m.code&&!seen.has(m.code)){ seen.add(m.code); const s=henState(c,m.code); if(s) R.push(s); } }); });
    return R.sort((a,b)=>a.at-b.at); }
  const henLive=()=>henAll().filter(s=>(s.st==='ok'||s.st==='wait')&&s.at>Date.now()-3*36e5);
  const ST={wait:['Chờ trả lời','w'],ok:['Đã nhận lời','ok'],no:['Đã từ chối','no'],huy:['Đã huỷ','no'],late:['Đã quá giờ','no'],done:['Đã qua','no']};
  function henCard(c,m,me1){ const s=henState(c,m.code), latest=s&&s.h.id===m.id, o=hx(m);
    const stt=latest?ST[s.st]:['Đã đổi giờ','no'];
    return `<div class="msr-card hen ${latest?'':'old'}"><button class="hen-tt" data-hen="${esc(c.cid)}|${esc(m.code)}">⚔️ HẸN ĐẤU</button>
      <div class="hen-gm"><img src="${gimg(m.g)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span><b>${esc(m.title||GT(m.g))}</b><small>${dayTxt(o.at)} · ${hhmm(o.at)}</small></span></div>
      ${o.note?`<div class="hen-nt">“${esc(o.note)}”</div>`:''}<div class="hen-row"><em class="hen-st ${stt[1]}">${stt[0]}</em><button class="msr-btn pri sm" data-hen="${esc(c.cid)}|${esc(m.code)}">${latest&&s.st==='wait'&&!me1?'Trả lời':'Xem lịch hẹn'}</button></div></div>`; }
  function henPin(){ const L=henLive(); if(!L.length) return ''; const n=L.filter(s=>s.st==='wait'&&s.from!==me()).length;
    return `<button class="msr-row pin hen" data-a="cal"><span class="pbg-av md msr-glob hen">⚔️</span><div class="tx"><b>Lịch hẹn đấu</b><span>${L.length} trận sắp tới${n?' · '+n+' lời hẹn chờ bạn trả lời':''}</span></div>${n?`<div class="mt"><em>${n}</em></div>`:''}</button>`; }
  function henCal(){ const L=henAll().filter(s=>s.at>Date.now()-3*36e5||s.st==='wait').slice(-30);
    return `<div class="msr-h th"><button class="msr-ic" data-a="back" aria-label="Quay lại">${IC.back}</button><b>⚔️ Lịch hẹn đấu</b><span class="sp"></span><button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>
      <div class="msr-body">${L.length?L.map(s=>{ const o=other(s.c)||{name:cname(s.c),av:'👥'}; const t=ST[s.st]; return `<button class="msr-row hen-it" data-hen="${esc(s.c.cid)}|${esc(s.code)}"><span class="hen-tm"><b>${hhmm(s.at)}</b><small>${dayTxt(s.at)}</small></span><div class="tx"><b>${esc(s.title)}</b><span>với ${esc(o.name)}</span></div><em class="hen-st ${t[1]}">${t[0]}</em></button>`; }).join('')
      :`<div class="msr-empty sm"><p>Chưa có trận hẹn nào. Mở cuộc trò chuyện với một người rồi bấm ⚔️ để hẹn đấu.</p></div>`}</div>`; }
  function henAt(){ const now=Date.now(); if(HF.t==='0') return now; if(HF.t==='30') return now+30*6e4; if(HF.t==='60') return now+60*6e4;
    if(HF.t==='20h'){ const d=new Date(); d.setHours(20,0,0,0); if(d<=now+5*6e4) d.setDate(d.getDate()+1); return d.getTime(); }
    const [h,m]=(HF.hm||'20:00').split(':').map(Number); const d=new Date(); d.setDate(d.getDate()+(HF.d||0)); d.setHours(h||0,m||0,0,0); return d.getTime(); }
  const henOk=()=>{ const a=henAt(), n=Date.now(); return !!HF.g&&a>=n-6e4&&a<=n+48*36e5+6e4&&(HF.t!=='c'||a>n+2*6e4); };
  function henWhenTxt(){ const a=henAt(), n=Date.now(); if(HF.t==='c'&&a<=n+2*6e4) return '<span class="bad">Giờ hẹn phải sau bây giờ.</span>'; if(a>n+48*36e5+6e4) return '<span class="bad">Chỉ hẹn được trong vòng 2 ngày.</span>';
    return HF.t==='0'?'Vào chơi ngay khi bạn ấy nhận lời.':`Hẹn lúc <b>${hhmm(a)} ${dayTxt(a).toLowerCase()}</b>`; }
  function henForm(c){ const o=other(c)||{name:cname(c)}; if(!HF.hm){ const d=new Date(Date.now()+90*6e4); d.setMinutes(d.getMinutes()<30?30:0,0,0); if(d.getMinutes()===0) d.setHours(d.getHours()+1); HF.hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
    return `<div class="msr-h th"><button class="msr-ic" data-a="tothread" aria-label="Quay lại">${IC.back}</button><b>⚔️ Hẹn đấu với ${esc(o.name)}</b><span class="sp"></span><button class="msr-ic" data-a="close" aria-label="Đóng">${IC.x}</button></div>
      <div class="msr-body hen-f"><div class="msr-sec">Chọn game</div><div class="hen-gs">${GAMES.map(([id,t])=>`<button data-hg="${id}" class="${HF.g===id?'on':''}"><img src="${gimg(id)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(t)}</span></button>`).join('')}</div>
      <div class="msr-sec">Khi nào</div><div class="hen-seg">${[['0','Ngay bây giờ'],['30','30 phút nữa'],['60','1 tiếng nữa'],['20h','8 giờ tối']].map(([v,t])=>`<button data-ht="${v}" class="${HF.t===v?'on':''}">${t}</button>`).join('')}</div>
      <div class="hen-seg sm">${['Hôm nay','Ngày mai','Ngày kia'].map((t,i)=>`<button data-hd="${i}" class="${HF.t==='c'&&HF.d===i?'on':''}">${t}</button>`).join('')}<input type="time" class="hen-hm ${HF.t==='c'?'on':''}" value="${esc(HF.hm)}" step="300" aria-label="Giờ hẹn"></div>
      <div class="hen-when">${henWhenTxt()}</div>
      <input class="msr-gname hen-note" maxlength="120" placeholder="Lời nhắn (không bắt buộc), vd: Chấp 1 xe nhé!" value="${esc(HF.note||'')}">
      </div><div class="msr-foot"><button class="msr-btn pri" data-a="hensend" ${henOk()?'':'disabled'}>⚔️ Gửi lời hẹn đấu${HF.g?' · '+esc(GT(HF.g)):''}</button></div>`; }
  function newCode(){ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=A[Math.floor(Math.random()*A.length)]; return s; }
  function henSend(cid){ if(!henOk()) return; const at=HF.t==='0'?Date.now():henAt(); const code=newCode();
    post(cid,{k:'h',g:HF.g,title:GT(HF.g),code,x:JSON.stringify({at,note:(HF.note||'').trim().slice(0,120),host:me()})});
    HF.note=''; M.view={k:'th',cid}; draw(); P.toast('Đã gửi lời hẹn đấu ⚔️'); }
  function henReply(cid,code,x){ post(cid,{k:'h2',code,x}); }
  function henLink(s){ return ROOT+'games/'+s.g+'/index.html#'+(s.host===me()?'mk-':'p-')+s.code; }
  /* thẻ hẹn đấu kiểu Liên Quân */
  let HO=null, hoT=null;
  function henOpen(cid,code){ HO={cid,code,re:false}; henDraw(); clearInterval(hoT); hoT=setInterval(()=>{ if(!document.getElementById('hen-ov')||!document.getElementById('hen-ov').classList.contains('on')){ clearInterval(hoT); return; } henTick(); },1000); }
  function henClose(){ const o=document.getElementById('hen-ov'); if(o) o.classList.remove('on'); clearInterval(hoT); HO=null; }
  function henTick(){ const s=HO&&M.convs[HO.cid]&&henState(M.convs[HO.cid],HO.code); const el=document.querySelector('#hen-ov .cdn'); if(!s||!el) return; const d=s.at-Date.now();
    el.innerHTML=s.st==='ok'||s.st==='wait'?(d>0?`<small>Bắt đầu sau</small>${left(d)}`:`<small>Đã đến giờ</small>VÀO TRẬN!`):'';
    const go=document.querySelector('#hen-ov [data-ho="go"]'); if(go) go.disabled=!(s.st==='ok'&&d<15*6e4); }
  function henDraw(){ let ov=document.getElementById('hen-ov'); if(!ov){ ov=document.createElement('div'); ov.id='hen-ov'; document.body.appendChild(ov);
      ov.addEventListener('click',e=>{ if(e.target===ov) return henClose(); const b=e.target.closest('[data-ho]'); if(!b) return; henAct(b.dataset.ho); });
      ov.addEventListener('input',e=>{ if(e.target.classList.contains('re-hm')&&HO){ HO.hm=e.target.value; } }); }
    const c=HO&&M.convs[HO.cid], s=c&&henState(c,HO.code); if(!s){ henClose(); return; }
    const o=other(c)||{name:cname(c),av:'👥'}, mine=me(), meC=card();
    const L={uid:s.from,name:s.from===mine?meC.name:s.fromN,av:s.from===mine?meC.av:s.fromA}, R=s.from===mine?o:{uid:mine,name:meC.name,av:meC.av};
    const t=ST[s.st], fromMe=s.from===mine;
    let btns='';
    if(HO.re){ const d=new Date(s.at>Date.now()?s.at:Date.now()+36e5); const v=HO.hm||String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); HO.hm=v; HO.rd=HO.rd==null?Math.max(0,Math.round((new Date(d).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5)):HO.rd;
      btns=`<div class="re"><div class="seg">${['Hôm nay','Ngày mai','Ngày kia'].map((x,i)=>`<button data-ho="rd${i}" class="${HO.rd===i?'on':''}">${x}</button>`).join('')}</div><input type="time" class="re-hm" value="${v}" step="300" aria-label="Giờ mới"><div class="bt"><button class="hb gold" data-ho="resend">Gửi giờ mới</button><button class="hb" data-ho="recancel">Thôi</button></div></div>`; }
    else if(s.st==='wait'&&!fromMe) btns=`<div class="bt"><button class="hb gold" data-ho="ok">✔ Chấp nhận</button><button class="hb" data-ho="re">🕑 Đổi giờ</button><button class="hb red" data-ho="no">✖ Từ chối</button></div>`;
    else if(s.st==='wait') btns=`<div class="bt"><button class="hb" data-ho="re">🕑 Đổi giờ</button><button class="hb red" data-ho="huy">Huỷ lời hẹn</button></div>`;
    else if(s.st==='ok') btns=`<div class="bt"><button class="hb gold big" data-ho="go">⚔️ Vào phòng ${esc(s.code)}</button><button class="hb" data-ho="re">🕑 Đổi giờ</button><button class="hb red" data-ho="huy">Huỷ hẹn</button></div><p class="tip">${s.host===mine?'Bạn là chủ phòng. Nút Vào phòng sáng lên trước giờ hẹn 15 phút.':'Đối thủ là chủ phòng. Nút Vào phòng sáng lên trước giờ hẹn 15 phút.'}</p>`;
    else btns=`<div class="bt"><button class="hb gold" data-ho="again">⚔️ Hẹn trận khác</button></div>`;
    ov.innerHTML=`<div class="hen-c ${t[1]}"><button class="x" data-ho="close" aria-label="Đóng">✕</button>
      <div class="hd"><span>HẸN ĐẤU</span><em class="pill ${t[1]}">${t[0]}</em></div>
      <div class="gm" style="background-image:url('${gimg(s.g)}')"><b>${esc(s.title)}</b></div>
      <div class="vs"><div class="sd l">${av(L.av,'lg')}<b>${esc(L.name||'')}</b><small>Người hẹn</small></div><div class="mid"><i>VS</i></div><div class="sd r">${av(R.av,'lg')}<b>${esc(R.name||'')}</b><small>Được hẹn</small></div></div>
      <div class="tm"><div><small>${dayTxt(s.at)}</small><b>${hhmm(s.at)}</b></div><div class="cdn"></div></div>
      ${s.note?`<div class="nt">“${esc(s.note)}”</div>`:''}${btns}</div>`;
    ov.classList.add('on'); henTick(); }
  function henAct(a){ const c=HO&&M.convs[HO.cid], s=c&&henState(c,HO.code); if(a==='close') return henClose(); if(!s) return;
    if(a==='ok'||a==='no'||a==='huy'){ if(a!=='ok'&&!confirm(a==='no'?'Từ chối lời hẹn đấu này?':'Huỷ trận hẹn này?')) return; henReply(HO.cid,s.code,a); P.toast(a==='ok'?'Đã nhận lời hẹn đấu! Đến giờ nhớ vào nhé ⚔️':a==='no'?'Đã từ chối lời hẹn':'Đã huỷ trận hẹn'); setTimeout(henDraw,50); }
    else if(a==='re'){ HO.re=true; HO.hm=''; HO.rd=null; henDraw(); }
    else if(a==='recancel'){ HO.re=false; henDraw(); }
    else if(/^rd\d$/.test(a)){ HO.rd=+a.slice(2); henDraw(); }
    else if(a==='resend'){ const [h,m]=(HO.hm||'20:00').split(':').map(Number); const d=new Date(); d.setDate(d.getDate()+(HO.rd||0)); d.setHours(h||0,m||0,0,0); const at=d.getTime();
      if(at<Date.now()+2*6e4){ P.toast('Giờ mới phải sau bây giờ'); return; } if(at>Date.now()+48*36e5+6e4){ P.toast('Chỉ hẹn được trong vòng 2 ngày'); return; }
      post(HO.cid,{k:'h',g:s.g,title:s.title,code:s.code,x:JSON.stringify({at,note:'Đổi giờ hẹn',host:s.host})}); HO.re=false; P.toast('Đã gửi giờ mới'); setTimeout(henDraw,50); }
    else if(a==='go'){ henClose(); closePanel(); P.go?P.go(henLink(s)):location.href=henLink(s); }
    else if(a==='again'){ henClose(); HF={g:s.g,t:'30',d:0,hm:'',note:''}; M.view={k:'hen',cid:HO?HO.cid:c.cid}; M.view.cid=c.cid; openPanel(); } }
  /* nhắc trận hẹn sắp đến giờ */
  setInterval(()=>{ if(!me()) return; henLive().forEach(s=>{ if(s.st!=='ok') return; const d=s.at-Date.now(); const k='hen-rm:'+s.code+':'+s.at;
      if(d<=10*6e4&&d>-30*6e4&&!ls.get(k)){ ls.set(k,'1'); const o=other(s.c)||{name:cname(s.c)};
        try{ P.note&&P.note({av:o.av,html:`⚔️ Trận hẹn <b>${esc(s.title)}</b> với <b>${esc(o.name)}</b> ${d>0?'bắt đầu lúc '+hhmm(s.at):'đã đến giờ'}`,btn:{a:'link',t:'Vào phòng'},link:henLink(s)}); }catch(e){}
        P.toast(`⚔️ Trận hẹn ${esc(s.title)} với ${esc(o.name)} ${d>0?'sắp bắt đầu':'đã đến giờ'}!`); } }); },20000);
  P.challenge=u=>need(()=>{ if(!u||!u.uid||u.uid===me()) return; openDM(u); HF={g:((location.pathname.match(/games\/([a-z0-9-]+)\//)||[])[1]||''),t:'30',d:0,hm:'',note:''}; M.view={k:'hen',cid:dmId(me(),u.uid)}; draw(); });
  P.henList=()=>henLive();

  const CSS=`
#msr-bub{position:fixed;z-index:2147482500;width:56px;height:56px;border-radius:50%;background:linear-gradient(145deg,#FF9F3D,#FF7A00);color:#fff;box-shadow:0 8px 22px rgba(255,122,0,.42),0 2px 6px rgba(29,42,74,.25);display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .18s}
@media (max-height:520px) and (orientation:landscape){body.ingame #msr-bub{top:3px!important;left:calc(50% - 17px)!important;right:auto!important;bottom:auto!important;width:34px!important;height:34px!important;box-shadow:0 3px 10px rgba(255,122,0,.4)!important}body.ingame #msr-bub .core svg{width:19px;height:19px}body.ingame #msr-bub .bd{transform:scale(.8);top:-6px;right:-6px}}
#msr-bub .core{width:100%;height:100%;display:flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden}
#msr-bub .core svg{width:30px;height:30px}
#msr-bub.has{background:#fff;padding:3px}#msr-bub.has .core .pbg-av{width:100%;height:100%;border:0;box-shadow:none;font-size:26px}
#msr-bub .core .msr-gav{width:100%;height:100%}
#msr-bub .bd{position:absolute;top:-3px;right:-3px;min-width:21px;height:21px;padding:0 5px;border-radius:11px;background:#EF4444;color:#fff;font:700 12px/21px "Be Vietnam Pro",sans-serif;border:2px solid #fff;display:none;align-items:center;justify-content:center;box-sizing:content-box}
#msr-bub.lft .bd{right:auto;left:-3px}
#msr-bub.hold{transform:scale(.94)}#msr-bub.drag{transform:scale(1.06);opacity:.92;transition:none}
#msr-bub.snap{transition:left .28s cubic-bezier(.2,.9,.3,1.2),top .28s cubic-bezier(.2,.9,.3,1.2)}
#msr-bub.pulse{animation:msrPulse .7s ease}
@keyframes msrPulse{0%{transform:scale(1)}30%{transform:scale(1.16)}60%{transform:scale(.96)}100%{transform:scale(1)}}
#msr-peek{position:fixed;z-index:2147482400;max-width:min(270px,calc(100vw - 90px));display:flex;gap:8px;align-items:center;background:#fff;color:#1D2A4A;border-radius:16px 16px 16px 4px;padding:8px 12px 8px 8px;box-shadow:0 10px 28px rgba(29,42,74,.22);font:13px/1.3 "Be Vietnam Pro",sans-serif;opacity:0;transform:translateY(6px) scale(.96);pointer-events:none;transition:.22s;cursor:pointer}
#msr-peek:not(.lft){border-radius:16px 16px 4px 16px}
#msr-peek.on{opacity:1;transform:none;pointer-events:auto}#msr-peek b{display:block;font-size:13px}#msr-peek span{color:#4A5876;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#msr{position:fixed;z-index:2147482600;width:380px;max-width:calc(100vw - 16px);background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(29,42,74,.3);display:none;flex-direction:column;overflow:hidden;font:14px/1.4 "Be Vietnam Pro",sans-serif;color:#1D2A4A;right:12px;bottom:12px;height:min(620px,calc(100vh - 24px))}
#msr.open{display:flex;animation:msrIn .2s ease}
@keyframes msrIn{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:none}}
@media(max-width:639px){#msr{left:0!important;right:0!important;top:0!important;bottom:0!important;width:100%;max-width:none;height:100%!important;border-radius:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)} #msr.open~#msr-bub,body:has(#msr.open) #msr-bub{display:none}}
#msr .msr-in{display:flex;flex-direction:column;height:100%;min-height:0}
.msr-h{display:flex;align-items:center;gap:6px;padding:12px 10px 10px 16px;border-bottom:1px solid #EEF2F8;flex:none}
.msr-h>b{font:800 22px "Baloo 2",sans-serif}.msr-h.th{padding-left:6px}.msr-h.th>b{font-size:18px}
.msr-h .sp{flex:1}
.msr-h .who{display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer}.msr-h .who b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}.msr-h .who small{display:flex;align-items:center;gap:5px;color:#64728F;font-size:12px}
.msr-ic{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:#F2F6FC;color:#FF7A00;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.msr-ic svg{width:21px;height:21px}.msr-ic:hover{background:#FFEFD9}
.msr-body{flex:1;overflow:auto;padding:8px 10px 12px;min-height:0}
.msr-search{display:flex;align-items:center;gap:8px;background:#F2F6FC;border-radius:999px;padding:0 14px;height:40px;margin:2px 2px 10px}
.msr-search svg{width:18px;height:18px;color:#64728F;flex:none}.msr-search input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:15px;color:#1D2A4A}
.msr-on{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none}.msr-on::-webkit-scrollbar{display:none}
.msr-on button{flex:none;width:64px;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:4px;position:relative;cursor:pointer;font:12px "Be Vietnam Pro",sans-serif;color:#1D2A4A;padding:0}
.msr-on span{max-width:62px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dot{position:absolute;width:13px;height:13px;border-radius:50%;background:#31C46C;border:2.5px solid #fff}
.msr-on .dot{top:36px;left:42px}.dot.in{position:static;width:8px;height:8px;border-width:0}
.pbg-av.md{width:50px;height:50px;font-size:26px}.pbg-av.lg{width:74px;height:74px;font-size:40px}.pbg-av.xs{width:28px;height:28px;font-size:15px;border-width:1.5px}
.msr-gav{position:relative;display:inline-block;width:50px;height:50px;flex:none}.msr-gav .pbg-av{position:absolute;width:34px;height:34px;font-size:18px}
.msr-gav .pbg-av:first-child{left:0;bottom:0;z-index:2}.msr-gav .pbg-av:nth-child(2){right:0;top:0}.msr-gav.lg{width:74px;height:74px}.msr-gav.lg .pbg-av{width:50px;height:50px}
.msr-row{position:relative;display:flex;align-items:center;gap:11px;width:100%;border:0;background:none;padding:8px;border-radius:14px;text-align:left;cursor:pointer;font:inherit;color:inherit}
.msr-row:hover{background:#F4F7FC}.msr-row .dot{left:44px;top:44px}
.msr-row .tx{flex:1;min-width:0}.msr-row .tx b{display:block;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msr-row .tx span{display:block;color:#64728F;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msr-row.un .tx b,.msr-row.un .tx span{font-weight:700;color:#1D2A4A}
.msr-row .mt{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px}.msr-row .mt small{color:#64728F;font-size:11.5px}
.msr-row .mt em{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:#FF7A00;color:#fff;font-size:11.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px}
.msr-row.pin{background:#FFF7EE}.msr-glob{background:#FFE7CC!important}
.msr-row.pick .ck{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid #C9D4E5}.msr-row.pick.on .ck{background:#FF7A00 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/16px no-repeat;border-color:#FF7A00}
.msr-sec{font-size:12px;font-weight:700;color:#64728F;padding:8px 8px 2px}
.msr-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:30px 20px;color:#64728F}
.msr-empty>svg{width:64px;height:64px;color:#FF9F3D}.msr-empty p{margin:0;max-width:280px}.msr-empty.sm{padding:18px 12px}.msr-empty.sm b{color:#1D2A4A}
.msr-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:14px;padding:10px 16px;font:700 14px "Be Vietnam Pro",sans-serif;cursor:pointer;text-decoration:none;background:#F2F6FC;color:#1D2A4A}
.msr-btn svg{width:18px;height:18px}.msr-btn.pri{background:#FF8A1E;color:#fff;box-shadow:0 3px 0 #D96A00}.msr-btn:disabled{opacity:.45;cursor:default;box-shadow:none}
.msr-msgs{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-height:0;background:#FBFCFE}
.msr-time{text-align:center;font-size:11.5px;color:#8A96AE;margin:10px 0 4px}
.msr-sys{text-align:center;font-size:12px;color:#8A96AE;margin:6px 0}
.msr-m{display:flex;align-items:flex-end;gap:7px;margin-top:6px;max-width:100%}.msr-m.cont{margin-top:2px}
.msr-m .avs{width:28px;flex:none;cursor:pointer}
.msr-m .col{display:flex;flex-direction:column;align-items:flex-start;max-width:78%;min-width:0}
.msr-m .nm{font-style:normal;font-size:11.5px;color:#64728F;margin:0 0 2px 10px}
.msr-m .bb{background:#EEF2F8;border-radius:18px;padding:8px 13px;font-size:15px;line-height:1.35;white-space:pre-wrap;word-break:break-word}
.msr-m.me{justify-content:flex-end}.msr-m.me .col{align-items:flex-end}.msr-m.me .bb{background:linear-gradient(135deg,#FF9F3D,#FF7A00);color:#fff}
.msr-m.cont:not(.me) .bb{border-top-left-radius:6px}.msr-m.me.cont .bb{border-top-right-radius:6px}
.msr-card{background:#fff;border:1.5px solid #FFD3A6;border-radius:18px;padding:11px 12px;display:flex;flex-direction:column;gap:6px;min-width:200px;box-shadow:0 4px 12px rgba(255,122,0,.12)}
.msr-card .ttl{display:flex;align-items:center;gap:6px;color:#C25A00}.msr-card .ttl svg{width:20px;height:20px}.msr-card .ttl b{color:#1D2A4A;font-size:15px}
.msr-card .cd{font-size:13px;color:#64728F}.msr-card .cd b{letter-spacing:.12em;color:#1D2A4A}.msr-card small{color:#64728F}
.msr-f{flex:none;display:flex;gap:8px;align-items:center;padding:10px 10px 12px;border-top:1px solid #EEF2F8;background:#fff}
.msr-f input{flex:1;min-width:0;height:42px;border:0;border-radius:21px;background:#F2F6FC;padding:0 16px;font:inherit;font-size:15px;color:#1D2A4A;outline:0}
.msr-f input:focus{box-shadow:0 0 0 2px #FFB46B inset}
.msr-send{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#FF7A00;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}.msr-send svg{width:20px;height:20px}
.msr-menu{flex:none;margin:0 10px 6px;background:#fff;border:1.5px solid #EEF2F8;border-radius:14px;padding:6px;box-shadow:0 8px 20px rgba(29,42,74,.1)}
.msr-menu>button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 10px;border-radius:10px;font:600 14px "Be Vietnam Pro",sans-serif;color:#1D2A4A;cursor:pointer}.msr-menu>button:hover{background:#F4F7FC}.msr-menu .red{color:#D92D20}
.msr-menu .mem{display:flex;flex-wrap:wrap;gap:6px;padding:4px 8px 6px}.msr-menu .mem span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;background:#F2F6FC;border-radius:999px;padding:2px 9px 2px 2px}
.msr-gname{width:100%;box-sizing:border-box;height:44px;border:1.5px solid #DFE6F1;border-radius:14px;padding:0 14px;font:inherit;font-size:15px;margin:2px 0 10px;outline:0}.msr-gname:focus{border-color:#FF8A1E}
.msr-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 2px 8px}.msr-chips button{display:inline-flex;align-items:center;gap:5px;border:0;background:#FFEFD9;color:#C25A00;border-radius:999px;padding:3px 10px 3px 3px;font:600 12.5px "Be Vietnam Pro",sans-serif;cursor:pointer}
.msr-foot{flex:none;padding:10px;border-top:1px solid #EEF2F8}.msr-foot .msr-btn{width:100%}
.msr-note{margin:2px 4px 12px;color:#64728F;font-size:13.5px}
.msr-games{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.msr-games button{border:1.5px solid #DFE6F1;background:#fff;border-radius:14px;padding:0;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;text-align:left;font:600 13px "Be Vietnam Pro",sans-serif;color:#1D2A4A}
.msr-games button:hover{border-color:#FF8A1E}.msr-games img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#F2F6FC;display:block}.msr-games span{padding:6px 9px 8px}
@media(max-width:639px){ .msr-h .who b{max-width:120px} }

.msr-ic.hen{font-size:19px;background:#FFF1E0}
.msr-btn.sm{padding:6px 11px;font-size:12.5px;border-radius:11px}
.msr-card.hen{border-color:#E8C46A;background:linear-gradient(160deg,#fffaf0,#fff);min-width:220px;max-width:260px}.msr-card.hen.old{opacity:.6}
.hen-tt{border:0;background:linear-gradient(90deg,#1b2a52,#3a2a6b);color:#ffd77a;font:800 13px/1 "Baloo 2",sans-serif;letter-spacing:.12em;padding:6px 10px;border-radius:9px;cursor:pointer;align-self:flex-start;text-decoration:underline dotted rgba(255,215,122,.6);text-underline-offset:3px}
.hen-gm{display:flex;gap:9px;align-items:center}.hen-gm img{width:64px;height:40px;object-fit:cover;border-radius:8px;background:#F2F6FC;flex:none}.hen-gm b{display:block;font-size:14.5px}.hen-gm small{color:#C25A00;font-weight:700;font-size:13px}
.hen-nt{font-size:13px;color:#4A5876;font-style:italic}
.hen-row{display:flex;align-items:center;gap:6px;justify-content:space-between}
.hen-st{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:#FFF1D6;color:#A15C00;white-space:nowrap}.hen-st.ok{background:#E3F7E9;color:#17803D}.hen-st.no{background:#F1F3F7;color:#7A859C}
.msr-sys.hen2{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}.msr-sys.hen2.ok{color:#17803D;font-weight:600}.msr-sys.hen2 button{border:0;background:#F2F6FC;border-radius:999px;font:600 11.5px "Be Vietnam Pro",sans-serif;padding:2px 9px;cursor:pointer;color:#C25A00}
.msr-row.pin.hen{background:linear-gradient(90deg,#1b2a52,#34306a);color:#fff}.msr-row.pin.hen .tx span{color:#ffe2a8}.msr-row.pin.hen:hover{filter:brightness(1.08)}.msr-glob.hen{background:#ffd77a!important}
.hen-it .hen-tm{flex:none;width:54px;text-align:center;background:#FFF4E2;border-radius:12px;padding:5px 0}.hen-it .hen-tm b{display:block;font-size:16px;color:#C25A00}.hen-it .hen-tm small{font-size:11px;color:#64728F}
.hen-gs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:228px;overflow:auto;padding:2px}
.hen-gs button{border:1.5px solid #DFE6F1;background:#fff;border-radius:11px;padding:0;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;font:600 11.5px/1.2 "Be Vietnam Pro",sans-serif;color:#1D2A4A;text-align:left}
.hen-gs button.on{border-color:#FF7A00;box-shadow:0 0 0 2px #FFB46B}.hen-gs img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#F2F6FC}.hen-gs span{padding:4px 6px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hen-seg{display:flex;flex-wrap:wrap;gap:5px;margin:2px 2px 6px}.hen-seg button{flex:1 1 auto;border:1.5px solid #DFE6F1;background:#fff;border-radius:11px;padding:8px 8px;font:600 13px "Be Vietnam Pro",sans-serif;color:#1D2A4A;cursor:pointer}
.hen-seg button.on{background:#FF8A1E;border-color:#FF8A1E;color:#fff}.hen-seg.sm button{padding:6px 6px;font-size:12.5px}
.hen-seg input{flex:1 1 90px;border:1.5px solid #DFE6F1;border-radius:11px;padding:5px 8px;font:600 15px "Be Vietnam Pro",sans-serif;min-width:90px}.hen-seg input.on{border-color:#FF8A1E}
.hen-when{margin:2px 4px 8px;font-size:13.5px;color:#4A5876}.hen-when b{color:#C25A00}.hen-when .bad{color:#D92D20}
#hen-ov{position:fixed;inset:0;z-index:2147482700;background:rgba(6,10,28,.72);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;padding:12px;font-family:"Be Vietnam Pro",sans-serif}
#hen-ov.on{display:flex;animation:msrIn .22s ease}
.hen-c{position:relative;width:min(420px,100%);max-height:calc(100vh - 24px);overflow:auto;border-radius:22px;color:#fff;background:radial-gradient(120% 70% at 50% 0%,#33408a 0%,#161d45 55%,#0c1030 100%);border:2px solid #c9a24a;box-shadow:0 0 0 4px rgba(201,162,74,.22),0 30px 70px rgba(0,0,0,.55);padding:14px 16px 16px}
.hen-c .x{position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,215,122,.4);background:rgba(255,255,255,.08);color:#ffd77a;cursor:pointer;font-size:15px}
.hen-c .hd{display:flex;align-items:center;gap:10px;justify-content:center;margin:2px 0 10px}.hen-c .hd span{font:900 24px/1 "Baloo 2",sans-serif;letter-spacing:.18em;background:linear-gradient(180deg,#fff3c4,#e6b544 60%,#a8741c);-webkit-background-clip:text;background-clip:text;color:transparent;padding-top:4px}
.hen-c .pill{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;background:#ffd77a;color:#3a2600}.hen-c .pill.ok{background:#3ddc84;color:#053d1d}.hen-c .pill.no{background:#5b6386;color:#e7e9f3}
.hen-c .gm{height:74px;border-radius:14px;background:#222 center/cover;position:relative;overflow:hidden;display:flex;align-items:flex-end;border:1px solid rgba(255,215,122,.35)}
.hen-c .gm::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 20%,rgba(8,10,30,.85))}.hen-c .gm b{position:relative;z-index:1;padding:8px 12px;font:800 18px "Baloo 2",sans-serif;text-shadow:0 2px 6px #000}
.hen-c .vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;margin:14px 0 10px}
.hen-c .sd{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;text-align:center}.hen-c .sd .pbg-av{width:76px!important;height:76px!important;font-size:40px;border:3px solid #e6b544!important;box-shadow:0 0 18px rgba(230,181,68,.55)}
.hen-c .sd.r .pbg-av{border-color:#6fa8ff!important;box-shadow:0 0 18px rgba(111,168,255,.55)}
.hen-c .sd b{font-size:14.5px;max-width:140px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hen-c .sd small{font-size:11px;color:#aeb6dc}
.hen-c .mid i{font:900 italic 40px/1 "Baloo 2",sans-serif;background:linear-gradient(180deg,#fff,#ffd77a 45%,#e2572b);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(255,140,60,.6));padding:4px 4px 0}
.hen-c .tm{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,215,122,.25);border-radius:14px;padding:9px 14px}
.hen-c .tm small{display:block;font-size:11.5px;color:#aeb6dc}.hen-c .tm b{font:800 28px/1 "Baloo 2",sans-serif;color:#ffd77a}
.hen-c .cdn{text-align:right;font:800 22px/1.05 "Baloo 2",sans-serif;font-variant-numeric:tabular-nums;color:#fff}
.hen-c .nt{margin:10px 2px 0;font-style:italic;color:#d9def5;font-size:13.5px;text-align:center}
.hen-c .bt{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.hen-c .hb{flex:1 1 30%;border:1px solid rgba(255,215,122,.45);background:rgba(255,255,255,.08);color:#fff;border-radius:12px;padding:10px 8px;font:700 13.5px "Be Vietnam Pro",sans-serif;cursor:pointer}
.hen-c .hb.gold{background:linear-gradient(180deg,#ffe08a,#e2a93b);color:#3a2300;border-color:#ffe9a8;box-shadow:0 3px 0 #9c6a14}.hen-c .hb.big{flex:1 1 100%;font-size:16px;padding:12px}
.hen-c .hb.red{border-color:rgba(255,120,110,.55);color:#ffb3ab}.hen-c .hb:disabled{opacity:.45;cursor:default;box-shadow:none}
.hen-c .tip{margin:8px 2px 0;font-size:12px;color:#aeb6dc;text-align:center}
.hen-c .re{margin-top:12px}.hen-c .re .seg{display:flex;gap:5px}.hen-c .re .seg button{flex:1;border:1px solid rgba(255,215,122,.4);background:rgba(255,255,255,.06);color:#fff;border-radius:10px;padding:7px 4px;font:600 12.5px "Be Vietnam Pro",sans-serif;cursor:pointer}.hen-c .re .seg button.on{background:#ffd77a;color:#3a2300}
.hen-c .re input{width:100%;box-sizing:border-box;margin-top:7px;border-radius:10px;border:1px solid rgba(255,215,122,.4);background:rgba(255,255,255,.95);padding:7px 10px;font:700 18px "Be Vietnam Pro",sans-serif}
@media print{#msr-bub,#msr,#msr-peek,#hen-ov{display:none!important}}
`;
  function start(){ ui(); bubble(); addEventListener('pbg-online',()=>{ const c=M.open&&M.view.k==='th'&&M.convs[M.view.cid]; if(!c||c.meta.type!=='dm') return; const b=$('#msr [data-a="room"]'), busy=busyPeer(c); if(b){ const v=busy?'none':''; if(b.style.display!==v)b.style.display=v; } const sub=$('#msr .who small'), o=other(c); if(sub){ const h=isOn(o.uid)?'<i class="dot in"></i> '+(busy?'Đang chơi':'Đang online'):'Không online'; if(sub.innerHTML!==h)sub.innerHTML=h; } }); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&M.open) draw(); }); setInterval(()=>{ if(M.open&&M.view.k==='list') draw(); },30000); if(P.user) P.onAuth(P.user); }
  P.msgrStart=()=>{ if(document.body) start(); else document.addEventListener('DOMContentLoaded',start); };
})();
