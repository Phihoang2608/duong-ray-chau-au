/* core/push.js — THÔNG BÁO ĐẨY cho người đã cài app (và trình duyệt có hỗ trợ).
   - Máy chủ: push-server/ (Cloudflare Worker 1van-push). Máy chủ chưa chạy thì file này tự im, không hiện gì.
   - PBG.push.open(): bảng bật/tắt từng loại.  PBG.push.send(uid|[uid], loại, dữ liệu): báo cho bạn bè.
   - Tự báo trạng thái (quà, chuỗi, nhiệm vụ, rương, phòng hẹn giờ) lên máy chủ để máy chủ nhắc đúng lúc. */
(function(){
  const P=window.PBG; if(!P||P.push) return;
  const HOST=window.PBG_PUSH||'https://1van-push.phialeister.workers.dev';
  const ls={ get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
  const KINDS=[
    ['Bạn bè',[['invite','Bạn bè rủ chơi'],['friend','Lời mời kết bạn'],['msg','Tin nhắn mới'],['turn','Đến lượt bạn'],['sched','Phòng hẹn giờ sắp mở']]],
    ['Hằng ngày',[['gift','Quà hằng ngày'],['chest','Rương tối đã mở'],['streak','Sắp mất chuỗi ngày chơi'],['quest','Nhiệm vụ còn dở']]],
    ['Trò chơi',[['news','Game mới và cập nhật']]],
    ['Khác',[['week','Kết quả giải tuần'],['fstreak','Chuỗi bạn bè sắp đứt'],['back','Rủ quay lại chơi']]]
  ];
  const sup='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
  const ios=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&'ontouchend' in document);
  const vnDay=ms=>new Date((ms||Date.now())+7*3600e3).toISOString().slice(0,10);
  const perm=()=>sup?Notification.permission:'denied';
  let KEY=null, keyP=null, lastSt='', lastAt=0;
  function prefs(){ try{ return JSON.parse(ls.get('pbg-push-prefs')||'{}')||{}; }catch(e){ return {}; } }
  const b64=s=>Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));

  /* máy chủ có chạy không? (hỏi khoá công khai, nhớ 1 ngày; hỏng thì 6 tiếng sau mới hỏi lại) */
  function key(){ if(KEY) return Promise.resolve(KEY); if(keyP) return keyP;
    let c=null; try{ c=JSON.parse(ls.get('pbg-push-key')||'null'); }catch(e){}
    if(c&&c.k&&Date.now()-c.t<864e5){ KEY=c.k; return Promise.resolve(KEY); }
    if(c&&c.f&&Date.now()-c.f<6*3600e3) return Promise.resolve(null);
    keyP=fetch(HOST+'/push/key',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ keyP=null; if(j&&j.key){ KEY=j.key; ls.set('pbg-push-key',JSON.stringify({k:KEY,t:Date.now()})); return KEY; } throw 0; })
      .catch(()=>{ keyP=null; ls.set('pbg-push-key',JSON.stringify({f:Date.now()})); return null; });
    return keyP; }
  async function call(path,body,keep){ if(!P.user) throw new Error('login'); const tok=await P.user.getIdToken();
    const r=await fetch(HOST+path,{method:'POST',keepalive:!!keep,headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify(body||{})}); if(!r.ok) throw new Error('push '+r.status); return r.json(); }
  const myName=()=>(P.prof&&P.prof.name)||'';

  /* ảnh chụp trạng thái để máy chủ biết nên nhắc gì */
  function snap(){ const pg=P.prog; if(!pg||!pg.G||!P.user) return null; let g, h; try{ g=pg.G(); h=pg.habit(); }catch(e){ return null; } if(!g||!h) return null;
    const t=vnDay(), y=vnDay(Date.now()-864e5), qs=h.qs||[]; let fs=[]; try{ fs=(pg.fsAll?pg.fsAll():[]).map(x=>x.done?t:x.risk?y:null).filter(Boolean).slice(0,20); }catch(e){}
    let sched=[]; try{ sched=(P.sched?P.sched.mine():[]).map(x=>({at:x.at,g:x.g,code:x.code,t:x.t})).slice(0,6); }catch(e){}
    return {gift:g.day||'',pd:g.pd||'',s:h.st||0,cd:g.cd||'',q:{day:t,n:qs.length,done:qs.filter(q=>q.ok).length},fs,wes:h.wes||0,sched}; }
  function report(force,keep){ if(!P.user||perm()!=='granted'||!KEY) return; const st=snap(); if(!st) return; const s=JSON.stringify(st);
    if(!force&&s===lastSt&&Date.now()-lastAt<10*60e3) return; lastSt=s; lastAt=Date.now();
    call('/push/state',{name:myName(),prefs:prefs(),st},keep).catch(()=>{}); }

  async function subscribe(hello){ const k=await key(); if(!k) throw new Error('Máy chủ thông báo chưa sẵn sàng');
    const reg=await navigator.serviceWorker.ready; let sub=await reg.pushManager.getSubscription();
    if(sub&&sub.options&&sub.options.applicationServerKey){ const cur=btoa(String.fromCharCode.apply(null,new Uint8Array(sub.options.applicationServerKey))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); if(cur!==k){ try{ await sub.unsubscribe(); }catch(e){} sub=null; } }
    if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(k)});
    const j=sub.toJSON(); await call('/push/sub',{sub:{endpoint:j.endpoint,keys:j.keys},name:myName(),prefs:prefs(),st:snap()||undefined,hello:hello?1:0});
    ls.set('pbg-push-sub',JSON.stringify({e:j.endpoint,u:P.user.uid,t:Date.now()})); ls.set('pbg-push-on','1'); return true; }
  async function enable(){ if(!sup) throw new Error('Máy này chưa hỗ trợ thông báo'); if(!P.user){ P.openLogin&&P.openLogin(); throw new Error('Đăng nhập trước đã'); }
    const st=await Notification.requestPermission(); if(st!=='granted') throw new Error(st==='denied'?'Bạn đã chặn thông báo':'Chưa cho phép'); return subscribe(true); }
  async function disable(){ ls.set('pbg-push-on','0'); try{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(sub){ const ep=sub.endpoint; await sub.unsubscribe(); await call('/push/unsub',{ep}); } }catch(e){} }
  const isOn=()=>perm()==='granted'&&ls.get('pbg-push-on')==='1';

  /* giữ đăng ký còn sống: mỗi ngày (hoặc khi đổi tài khoản) gửi lại 1 lần */
  function upkeep(){ if(!sup||!P.user||!isOn()) return; key().then(k=>{ if(!k) return; let c=null; try{ c=JSON.parse(ls.get('pbg-push-sub')||'null'); }catch(e){}
      if(!c||c.u!==P.user.uid||Date.now()-c.t>864e5) subscribe(false).catch(()=>{}); else setTimeout(()=>report(true),3000); }); }

  /* ---------- gửi cho bạn bè ---------- */
  function send(to,k,d){ if(!P.user||!to) return; key().then(ky=>{ if(!ky) return; call('/push/send',{to:[].concat(to),k,d:d||{},name:myName()}).catch(()=>{}); }); }
  /* tin riêng account.js gửi qua MQTT: mời chơi / kết bạn / đồng ý kết bạn */
  function relay(uid,msg){ if(!msg||!uid||String(uid).charAt(0)==='g'&&String(uid).length<12) return;
    if(msg.t==='inv') send(uid,'invite',{title:msg.title,link:msg.link,code:msg.code}); else if(msg.t==='freq') send(uid,'freq'); else if(msg.t==='facc') send(uid,'facc'); }
  /* tin nhắn mới trong Messenger (core/msgr.js) */
  function msg(c,m){ if(!c||!c.meta||!m||!P.user) return; const me=P.user.uid, to=(c.meta.members||[]).map(x=>x.uid).filter(u=>u&&u!==me).slice(0,10); if(!to.length) return;
    const x=m.k==='r'?'🎲 Mở phòng '+(m.title||''):m.k==='h'?'⚔️ Hẹn đấu '+(m.title||''):String(m.x||'');
    send(to,'msg',{cid:c.cid,x,gn:c.meta.type==='dm'?'':(c.meta.name||'Nhóm')}); }

  /* ---------- giao diện ---------- */
  function css(){ if(document.getElementById('pbg-push-css')) return; const st=document.createElement('style'); st.id='pbg-push-css'; st.textContent=`
    #pbg-push{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(20,28,48,.55);font:14.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#1D2A4A}
    #pbg-push .bx{width:100%;max-width:400px;max-height:calc(100dvh - 28px);overflow:auto;background:#fff;border-radius:22px;padding:20px 18px 16px;box-shadow:0 20px 50px rgba(20,28,48,.35);position:relative}
    #pbg-push h3{margin:0 0 4px;font:800 22px "Baloo 2",sans-serif;display:flex;align-items:center;gap:8px}
    #pbg-push .x{position:absolute;right:10px;top:8px;width:36px;height:36px;border:0;background:none;font-size:24px;color:#64728F;cursor:pointer}
    #pbg-push p{margin:6px 0 12px;color:#4E5A75}
    #pbg-push .go{appearance:none;border:0;width:100%;padding:13px;border-radius:999px;background:#FF8A1E;color:#fff;font:800 18px "Baloo 2",sans-serif;box-shadow:0 4px 0 #D96A00;cursor:pointer;transition:transform .08s,box-shadow .08s}
    #pbg-push .go:active{transform:translateY(3px);box-shadow:0 1px 0 #D96A00}
    #pbg-push .go[disabled]{opacity:.6}
    #pbg-push .alt{appearance:none;border:0;background:none;width:100%;padding:10px;margin-top:4px;color:#64728F;font:600 14px "Be Vietnam Pro",sans-serif;cursor:pointer}
    #pbg-push h4{margin:14px 0 2px;font:700 12.5px "Be Vietnam Pro",sans-serif;color:#64728F;text-transform:uppercase;letter-spacing:.04em}
    #pbg-push label{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #EEF2F8;cursor:pointer}
    #pbg-push label:last-child{border-bottom:0}
    #pbg-push input{appearance:none;-webkit-appearance:none;flex:none;width:44px;height:26px;border-radius:999px;background:#CBD5E4;position:relative;cursor:pointer;transition:background .15s;margin:0}
    #pbg-push input::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .15s}
    #pbg-push input:checked{background:#FF8A1E}#pbg-push input:checked::after{left:21px}
    #pbg-push .note{font-size:12.5px;color:#64728F;margin:10px 0 0}
    #pbg-pa{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483100;max-width:420px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:18px;background:#fff;border:1.5px solid #DFE6F1;box-shadow:0 10px 30px rgba(29,42,74,.22);font:14px/1.3 "Be Vietnam Pro",sans-serif;color:#1D2A4A;animation:pbgpa .25s ease-out}
    #pbg-pa .ic{flex:none;width:40px;height:40px;border-radius:50%;background:#FFF1E2;display:flex;align-items:center;justify-content:center}
    #pbg-pa div{flex:1;min-width:0}#pbg-pa b{display:block;font:800 16px "Baloo 2",sans-serif}
    #pbg-pa button{flex:none;border:0;border-radius:999px;padding:8px 14px;font:700 14px "Baloo 2",sans-serif;cursor:pointer}
    #pbg-pa .go{background:#FF8A1E;color:#fff;box-shadow:0 3px 0 #D96A00}#pbg-pa .no{background:none;color:#64728F;padding:8px 4px}
    @keyframes pbgpa{from{opacity:0;transform:translateY(8px)}}`; document.head.appendChild(st); }
  const BELL='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E87510" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  function close(){ const o=document.getElementById('pbg-push'); if(o) o.remove(); }
  function open(){ css(); close(); const o=document.createElement('div'); o.id='pbg-push'; o.innerHTML='<div class="bx"><button class="x" aria-label="Đóng">×</button><h3>'+BELL+'Thông báo</h3><div class="bd"><p>Đang kiểm tra…</p></div></div>';
    document.body.appendChild(o); o.onclick=e=>{ if(e.target===o) close(); }; o.querySelector('.x').onclick=close;
    key().then(k=>draw(o.querySelector('.bd'),k)); }
  function draw(bd,k){ if(!bd||!bd.isConnected) return; const toast=m=>P.toast&&P.toast(m);
    if(!sup){ bd.innerHTML='<p>'+(ios()&&!standalone()?'Trên iPhone, hãy <b>cài app ra màn hình chính</b> trước, rồi mở app để bật thông báo.':'Trình duyệt này chưa hỗ trợ thông báo. Hãy mở bằng Chrome hoặc cài app.')+'</p>'+(ios()&&!standalone()?'<button class="go" data-app>Cài app</button>':''); const a=bd.querySelector('[data-app]'); if(a) a.onclick=()=>{ close(); P.install&&P.install(); }; return; }
    if(!k){ bd.innerHTML='<p>Thông báo sắp có. Bạn quay lại sau nhé!</p>'; return; }
    if(!P.user){ bd.innerHTML='<p>Đăng nhập để nhận thông báo khi bạn bè rủ chơi.</p><button class="go" data-lg>Đăng nhập</button>'; bd.querySelector('[data-lg]').onclick=()=>{ close(); P.openLogin&&P.openLogin(); }; return; }
    if(perm()==='denied'){ bd.innerHTML='<p>Bạn đang <b>chặn</b> thông báo của 1 Ván. Vào <b>Cài đặt máy → Thông báo → 1 Ván</b> để mở lại.</p>'; return; }
    if(!isOn()){ bd.innerHTML='<p>Bạn bè rủ chơi, đến lượt, có game mới là máy báo ngay, kể cả khi đã đóng app.</p><button class="go" data-on>Bật thông báo</button><button class="alt" data-no>Để sau</button>';
      const b=bd.querySelector('[data-on]'); b.onclick=()=>{ b.disabled=true; b.textContent='Đang bật…'; enable().then(()=>{ toast('Đã bật thông báo'); draw(bd,k); }).catch(e=>{ toast(e.message||'Không bật được'); draw(bd,k); }); };
      bd.querySelector('[data-no]').onclick=close; return; }
    const pf=prefs();
    bd.innerHTML=KINDS.map(g=>'<h4>'+g[0]+'</h4>'+g[1].map(x=>'<label><span>'+x[1]+'</span><input type="checkbox" data-k="'+x[0]+'"'+(pf[x[0]]===0?'':' checked')+'></label>').join('')).join('')+'<p class="note">Lời nhắc và tin game tối đa 2 cái mỗi ngày, không gửi sau 22h.</p><button class="alt" data-off>Tắt hết thông báo trên máy này</button>';
    bd.querySelectorAll('input[data-k]').forEach(i=>i.onchange=()=>{ const p=prefs(); if(i.checked) delete p[i.dataset.k]; else p[i.dataset.k]=0; ls.set('pbg-push-prefs',JSON.stringify(p)); report(true); });
    bd.querySelector('[data-off]').onclick=()=>{ disable().then(()=>{ toast('Đã tắt thông báo'); draw(bd,k); }); }; }

  /* gợi ý bật thông báo: chỉ trong APP đã cài, đã đăng nhập, chưa hỏi lần nào trong 7 ngày, không hiện giữa ván */
  function ask(){ try{ if(!sup||!standalone()||!P.user||perm()!=='default'||/\/games\//.test(location.pathname)||document.getElementById('pbg-pa')||document.documentElement.classList.contains('bmingame')) return;
      if(Date.now()-(+ls.get('pbg-push-ask')||0)<7*864e5) return;
      if(document.querySelector('#pj-ov.open,#pbg-login.open,#pbg-dr.open,#pbg-notes.open,#pbg-push')){ setTimeout(ask,4000); return; }
      key().then(k=>{ if(!k||!P.user||perm()!=='default'||document.getElementById('pbg-pa')) return; css();
        const b=document.createElement('div'); b.id='pbg-pa'; b.innerHTML='<span class="ic">'+BELL+'</span><div><b>Bật thông báo</b>Bạn rủ chơi, đến lượt, game mới</div><button class="go">Bật</button><button class="no">Để sau</button>';
        const done=()=>{ ls.set('pbg-push-ask',String(Date.now())); b.remove(); };
        b.querySelector('.go').onclick=()=>{ done(); enable().then(()=>P.toast&&P.toast('Đã bật thông báo')).catch(e=>P.toast&&P.toast(e.message||'Không bật được')); };
        b.querySelector('.no').onclick=done; document.body.appendChild(b); }); }catch(e){} }

  /* dòng "Bật thông báo" cuối bảng chuông: chỉ hiện khi máy chủ đang chạy và máy này chưa bật */
  function hint(el,done){ if(isOn()||(sup?perm()==='denied':!(ios()&&!standalone()))) return;
    key().then(k=>{ if(!k||!el.classList.contains('open')||el.querySelector('.nf')) return; const f=document.createElement('div'); f.className='nf'; f.innerHTML='<button type="button">Bật thông báo trên máy này</button>'; f.firstChild.onclick=e=>{ e.stopPropagation(); done&&done(); open(); }; el.appendChild(f); }); }

  /* bấm vào thông báo: mở đúng chỗ */
  function po(k){ try{ if(k==='msg'&&P.openMsgr) P.openMsgr(); else if(k==='friend'&&P.open) P.open('fr'); }catch(e){} }
  try{ navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',ev=>{ const d=ev&&ev.data; if(d&&d.t==='po'){ if(d.u&&d.u.charAt(0)==='#') try{ location.hash=d.u; }catch(e){} po(d.k); } }); }catch(e){}
  try{ const m=location.search.match(/[?&]po=(\w+)/); if(m){ const k=m[1]; history.replaceState({},'',location.pathname+location.hash); addEventListener('pbg-auth',()=>setTimeout(()=>po(k),1500),{once:true}); } }catch(e){}

  P.push={ hint, open, enable, disable, send, relay, msg, report, isOn, supported:sup, _snap:snap };
  addEventListener('pbg-auth',()=>{ if(P.user){ setTimeout(upkeep,2500); setTimeout(ask,6000); } });
  if(P.user){ setTimeout(upkeep,2500); setTimeout(ask,6000); }
  setInterval(()=>{ if(document.visibilityState==='visible') report(false); },60e3);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') report(Date.now()-lastAt>120e3,true); });
})();
