/* ===================== Bộ dựng giao diện chung cho game suy luận ===================== */
const DD=(()=>{
  const SV=(p,f)=>'<svg viewBox="0 0 24 24" fill="'+(f||'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
  const IC={chat:SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),mic:SV('<rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>'),spk:SV('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),fs:SV('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),fsx:SV('<path d="M9 4v5H4M15 9V4h5M15 20v-5h5M4 15h5v5"/>')};
  const COL=['#c0392b','#2f6fd0','#1f9b5a','#b7791f','#8e44ad','#16a085','#d35400','#c2185b','#546e7a','#6d4c41','#0097a7','#7b8d1a'];
  const tone=(f,d,o)=>{ try{ SFX.tone(f,d,o); }catch(e){} };
  const sfx={ pick(){ try{ SFX.pop(); }catch(e){} }, ding(){ tone(880,.4,{type:'triangle',vol:.2}); setTimeout(()=>tone(1180,.5,{type:'triangle',vol:.16}),180); }, low(){ tone(150,.6,{type:'sawtooth',vol:.18,slide:-40}); },
    win(){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.35,{type:'triangle',vol:.2}),i*160)); }, hit(){ tone(300,.25,{type:'square',vol:.15,slide:-200}); } };
  function mount(id,theme){ const g=document.getElementById('tb-game'); let r=document.getElementById(id);
    if(!r||!g.contains(r)){ g.innerHTML='<div class="dd" id="'+id+'"></div>'; r=document.getElementById(id); }
    document.body.setAttribute('data-th',theme);
    document.body.classList.add('dd-slim');
    if(!document.getElementById('dd-sky')){ const s=document.createElement('div'); s.id='dd-sky'; s.innerHTML='<div class="vg"></div>'; document.body.insertBefore(s,document.body.firstChild); }
    queueMicrotask(buildSlim);
    return r; }
  /* ===== Slim layout cho các game Deduce (Ninja, Nhà Độc Tài, Avalon) ===== */
  function buildSlim(){
    const top=document.querySelector('.tb-top'); if(!top||top.dataset.slim) return; top.dataset.slim='1';
    const h1=top.querySelector('h1'); if(h1) h1.style.display='none';
    /* Tạo menu ☰ gom các nút */
    if(!document.getElementById('tb-menu')){
      const btn=document.createElement('button'); btn.id='tb-menu'; btn.className='tbtn'; btn.title='Menu'; btn.setAttribute('aria-label','Menu'); btn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      top.appendChild(btn);
      const pop=document.createElement('div'); pop.id='tb-menu-pop'; document.body.appendChild(pop);
      const ITEMS=[['tb-invite','Mời bạn bè'],['tb-manage','Quản lý phòng'],['tb-chatbtn','Trò chuyện'],['tb-sound','Nhạc & SFX'],['tb-fs','Toàn màn hình'],['tb-rules','Luật chơi'],['tb-ask','Hỏi đáp luật'],['tb-leave','Rời phòng']];
      btn.onclick=e=>{ e.stopPropagation(); pop.innerHTML=ITEMS.map(([id,nm])=>{ const b=document.getElementById(id); if(!b||b.style.display==='none') return ''; return '<button class="tb-mi" data-tg="'+id+'">'+b.innerHTML+'<span>'+nm+'</span></button>'; }).join(''); pop.classList.toggle('open'); };
      pop.onclick=e=>{ const it=e.target.closest('[data-tg]'); if(!it) return; const tg=document.getElementById(it.dataset.tg); if(tg) tg.click(); pop.classList.remove('open'); };
      document.addEventListener('click',e=>{ if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)) pop.classList.remove('open'); });
    }
    /* Thu Chat/Mic/Loa thành 1 nút ở góc dưới phải — xử lý khi dock() được render */
    if(!document.__ddDockObs){ document.__ddDockObs=1;
      const obs=new MutationObserver(()=>wrapDock());
      obs.observe(document.body,{childList:true,subtree:true}); wrapDock();
    }
  }
  /* Một nút Chat & Thoại duy nhất cho cả ván: mỗi lần vẽ lại, ô Chat/Mic/Loa có thể được dựng mới, nhưng nút tròn thì dùng lại (trước đây mỗi lần vẽ lại thêm một nút chồng lên nhau, ô chat tự đóng, chấm đỏ báo tin mới không hiện). Ô đang mở thì vẽ lại vẫn giữ mở. */
  function wrapDock(){ const dk=document.querySelector('.dd-dock'); if(!dk||dk.dataset.wrap) return; dk.dataset.wrap='1';
    if(document.__ddOpen) dk.classList.add('open');
    let fab=document.getElementById('dd-fab');
    if(!fab){ fab=document.createElement('button'); fab.id='dd-fab'; fab.className='dd-fab'; fab.setAttribute('aria-label','Chat & Thoại'); fab.title='Chat & Thoại';
      fab.innerHTML=IC.chat+'<span class="dot" id="dd-fab-dot" style="display:none"></span>';
      document.body.appendChild(fab);
      fab.onclick=e=>{ e.stopPropagation(); const d=document.querySelector('.dd-dock'); if(!d) return; document.__ddOpen=d.classList.toggle('open'); };
      document.addEventListener('click',e=>{ const d=document.querySelector('.dd-dock'), f=document.getElementById('dd-fab'); if(d&&!d.contains(e.target)&&!(f&&f.contains(e.target))){ d.classList.remove('open'); document.__ddOpen=false; } });
    }
  }
  function sky(svg){ const s=document.getElementById('dd-sky'); if(s&&s.getAttribute('data-k')!==svg.k){ s.setAttribute('data-k',svg.k); const old=s.querySelector('svg'); if(old) old.remove(); s.insertAdjacentHTML('afterbegin',svg.h); } }
  const hd=(esc,ttl,sub,tmr,chip)=>'<div class="dd-hd"><div><h2>'+esc(ttl)+'</h2><p>'+esc(sub||'')+'</p></div>'+(tmr?'<span class="dd-tm" id="ddtm"></span>':'')+(chip||'')+'</div>';
  const note=(esc,a,b)=>'<div class="dd-note">'+esc(a||'')+(b?'<small>'+esc(b)+'</small>':'')+'</div>';
  const pn=(html,cls)=>'<div class="dd-pn '+(cls||'')+'">'+html+'</div>';
  const dock=()=>'<div class="dd-dock"><button class="dd-dk" data-chat="1" title="Chat chữ">'+IC.chat+'<span>Chat</span></button><button class="dd-dk" id="ddmic" data-mic="1" title="Nói bằng micro">'+IC.mic+'<span>Mic</span></button><button class="dd-dk" id="ddspk" data-spk="1" title="Nghe mọi người">'+IC.spk+'<span>Loa</span></button></div>';
  const col=(S,i)=>COL[i%COL.length];
  const av=(S,i,esc,over)=>{ const p=S.seats[i]; let txt=esc((p.name||'?').charAt(0).toUpperCase()), bg=col(S,i), emoji=false;
    try{
      if(p.av){ txt=p.av; emoji=true; }
      else if(!p.bot&&window.PBG&&PBG.prof&&PBG.prof.avatar&&(p.me||(PBG.prof.pid&&p.pid===PBG.prof.pid)||(!p.pid))){ txt=PBG.prof.avatar; emoji=true; }
    }catch(e){}
    return '<span class="av'+(emoji?' em':'')+'" style="background:'+(emoji?'linear-gradient(145deg,#fff6d8,#e8c45a)':bg)+'">'+txt+(over||'')+'</span>'; };
  function syncDock(){ ['mic','spk'].forEach(k=>{ const s=document.getElementById('pbgv-'+k), d=document.getElementById('dd'+k); if(s&&d) d.className='dd-dk '+s.className.replace(/\bshow\b/,''); }); }
  let tmEl=null, tmDl=0, tmOn=false;
  function setTimer(on,dl){ tmEl=document.getElementById('ddtm'); tmOn=on&&!!tmEl; tmDl=dl; }
  function tickView(api){ syncDock(); syncFs(); if(!tmEl||!tmOn||!api) return; const s=Math.max(0,Math.ceil((tmDl-api.now())/1000)); tmEl.textContent=s+'s'; tmEl.classList.toggle('low',s<=8); }
  function toggleFs(){ try{ if(document.fullscreenElement||document.webkitFullscreenElement){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); } else { const el=document.documentElement; (el.requestFullscreen||el.webkitRequestFullscreen).call(el); } }catch(e){} }
  function syncFs(){ const b=document.getElementById('ddfs'); if(!b) return; const on=!!(document.fullscreenElement||document.webkitFullscreenElement); b.classList.toggle('on',on); b.title=on?'Thoát toàn màn hình (Esc)':'Toàn màn hình (F11)'; const sp=b.querySelector('span:last-child'); if(sp) sp.textContent=on?'Thu':'Phóng'; }
  if(!document.__ddfsBind){ document.__ddfsBind=1; ['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,syncFs)); }
  function dockClick(D,api,quiet){ if('chat' in D){ if(quiet&&quiet()){ api.toast('Đang trong đêm, chưa được chat'); return true; } const c=document.getElementById('tb-chat'); if(c) c.classList.toggle('show'); return true; }
    if('fs' in D){ toggleFs(); setTimeout(syncFs,250); return true; }
    if('mic' in D||'spk' in D){ const id='pbgv-'+('mic' in D?'mic':'spk'), b=document.getElementById(id), box=document.getElementById('pbgv'); if(!b||!box||!box.classList.contains('show')){ api.toast('Hãy tạo phòng và mời bạn bè vào để nói chuyện bằng giọng'); return true; } if('mic' in D&&quiet&&quiet()){ api.toast('Đang trong đêm, chưa được bật mic'); return true; } b.click(); setTimeout(syncDock,200); return true; } return false; }
  const modal=(html,cls)=>'<div class="dd-md" data-close="1"><div class="in '+(cls||'')+'">'+html+'</div></div>';
  return {IC,COL,sfx,tone,mount,sky,hd,note,pn,dock,av,col,syncDock,setTimer,tickView,dockClick,modal,SV};
})();
