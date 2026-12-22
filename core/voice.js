/* THOẠI TRONG PHÒNG — core/voice.js
   Nói chuyện bằng giọng với mọi người trong cùng phòng chơi (WebRTC, nối trực tiếp máy với máy).
   Tín hiệu kết nối đi qua MQTT công cộng, tự gắn vào mọi game nhờ core/room.js (Voice.onRoom). */
(function(){
  if (window.Voice) return;
  if (!window.RTCPeerConnection||!navigator.mediaDevices) return; // trình duyệt quá cũ: không hiện nút thoại, game vẫn chạy bình thường
  const BR=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  /* MÁY CHỦ TRUNG CHUYỂN (TURN): cần khi 2 người khác mạng (4G / Wi-Fi nhà khác nhau). Đăng ký miễn phí ở metered.ca rồi dán vào đây:
       url: 'https://TÊN-APP.metered.live/api/v1/turn/credentials?apiKey=KHÓA-API'   (hoặc servers: [ {urls:'turn:...',username:'...',credential:'...'} ]) */
  const TURN_CFG=window.PBG_TURN||{url:'',servers:[]};
  const STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
  let ICE=STUN;
  async function loadIce(){ let extra=[]; if(Array.isArray(TURN_CFG.servers)) extra=TURN_CFG.servers.slice();
    if(TURN_CFG.get){ try{ const g=await Promise.race([TURN_CFG.get(),new Promise(r=>setTimeout(()=>r([]),6000))]); if(Array.isArray(g)&&g.length) extra=g.concat(extra); }catch(e){} }
  if(TURN_CFG.url){ try{ const c=new AbortController(); setTimeout(()=>c.abort(),5000); const r=await fetch(TURN_CFG.url,{signal:c.signal}); const j=await r.json(); if(Array.isArray(j)) extra=extra.concat(j); }catch(e){} }
    V.hasTurn=extra.length>0; ICE=STUN.concat(extra.length?extra:[{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]); }
  const V={ room:null, id:null, active:false, listen:(function(){ try{ return localStorage.getItem('pbgv-listen')!=='0'; }catch(e){ return true; } })(), muted:false, stream:null, mq:null, peers:{}, ctx:null, an:null, speaking:false, err:'', open:false };
  const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const base=()=>'duongraychauau/v3voice/'+V.room.name+'/';
  function nameOf(id){ try{ const p=V.room.peers().find(x=>x.peer===id); return (p&&p.presence&&p.presence.name)||'Người chơi'; }catch(e){ return 'Người chơi'; } }

  /* ---------- giao diện ---------- */
  const css=document.createElement('style'); css.textContent=`
  #pbgv{position:fixed;right:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Times New Roman",Times,serif;display:none;flex-direction:row;gap:8px;align-items:center}
  body:not(.ingame) #pbgv.show~*{} body:not(.ingame):has(#pbgv.show) .tb-screen{padding-bottom:84px!important}
  body:not(.ingame) #pbgv button{width:38px;height:38px;opacity:.92}
  #pbgv.show{display:flex}
  #pbgv button{position:relative;cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;width:42px;height:42px;border:2px solid #fff3;border-radius:50%;padding:0;user-select:none;-webkit-user-select:none;color:#fff;background:linear-gradient(180deg,#4b5563,#1f2937);box-shadow:0 6px 18px rgba(0,0,0,.45);transition:box-shadow .12s}
  #pbgv button svg{width:22px;height:22px;flex:none}
  #pbgv.drag button{cursor:grabbing}
  #pbgv-mic.on{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#bbf7d0}
  #pbgv-mic.mute{background:linear-gradient(180deg,#ef4444,#991b1b);border-color:#fecaca}
  #pbgv-mic.talk{box-shadow:0 0 0 4px rgba(74,222,128,.6),0 6px 18px rgba(0,0,0,.45)}
  #pbgv-spk.on{background:linear-gradient(180deg,#3b82f6,#1d4ed8);border-color:#bfdbfe}
  #pbgv-spk.off{background:linear-gradient(180deg,#ef4444,#991b1b);border-color:#fecaca}
  #pbgv-spk.hear{box-shadow:0 0 0 4px rgba(96,165,250,.65),0 6px 18px rgba(0,0,0,.45)}
  #pbgv-spk i{position:absolute;right:-5px;top:-5px;min-width:18px;height:18px;border-radius:9px;background:#fff;color:#111827;font:bold 11px/18px "Times New Roman",serif;font-style:normal;text-align:center;display:none}
  #pbgv-spk.n i{display:block}
  #pbgv-t{position:absolute;left:50px;top:0;width:max-content;max-width:min(240px,60vw);background:#1f2937;color:#fecaca;border:1px solid #6b7280;border-radius:10px;padding:6px 10px;font-size:14px;line-height:1.3;display:none}
  #pbgv-t.show{display:block}
  #pbgv.dock{position:relative!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;flex-direction:row!important;gap:8px;z-index:auto}
  body #pbgv.dock button{width:40px;height:40px;opacity:1;cursor:pointer;box-shadow:none;border:1.5px solid rgba(255,220,160,.35)}
  #pbgv.dock{padding:3px;border-radius:999px;background:rgba(255,215,122,.12);border:1.5px solid rgba(255,215,122,.45)}
  body #pbgv.dock button{border-color:transparent!important}
  #pbgv.dock button svg{width:20px;height:20px}
  #pbgv.dock #pbgv-t{left:auto!important;right:0!important;top:46px;z-index:50}
  #pbgv.dock #pbgv-spk i{right:-4px;top:-4px;min-width:16px;height:16px;font-size:10px;line-height:16px}
  :root:root:root:root body .tb-top #pbgv-mic.on{background:#16a34a!important;border-color:#bbf7d0!important;color:#fff!important}
  :root:root:root:root body .tb-top #pbgv-mic.mute,:root:root:root:root body .tb-top #pbgv-spk.off{background:#b91c1c!important;border-color:#fecaca!important;color:#fff!important}
  :root:root:root:root body .tb-top #pbgv-spk.on{background:#2563eb!important;border-color:#bfdbfe!important;color:#fff!important}
  :root:root:root:root body .tb-top #pbgv-mic.talk{box-shadow:0 0 0 3px rgba(74,222,128,.6)!important}
  :root:root:root:root body .tb-top #pbgv-spk.hear{box-shadow:0 0 0 3px rgba(96,165,250,.65)!important}
  body:has(#pbgv.dock) .tb-screen{padding-bottom:0!important}
  `; document.head.appendChild(css);
  const IC=(p,f)=>'<svg viewBox="0 0 24 24" fill="'+(f||'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
  const MIC=IC('<rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>');
  const MICX=IC('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8M3 3l18 18"/>');
  const SPK=IC('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8" fill="currentColor"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8" fill="currentColor"/>');
  const SPKX=IC('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8"/><path d="M3 3l18 18"/>');
  const box=document.createElement('div'); box.id='pbgv'; box.innerHTML='<div id="pbgv-t"></div><button id="pbgv-mic" type="button"></button><button id="pbgv-spk" type="button"></button>';
  let tt; function toast(m){ const t=$('#pbgv-t'); if(!t) return; t.textContent=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),5000); }
  function mount(){ if(!document.body){ return document.addEventListener('DOMContentLoaded',mount); } document.body.appendChild(box);
    let st=null, moved=false;
    const place=(x,y)=>{ const W=innerWidth,H=innerHeight; x=Math.max(4,Math.min(W-46,x)); y=Math.max(4,Math.min(H-98,y)); box.style.left=x+'px'; box.style.top=y+'px'; box.style.right='auto'; box.style.bottom='auto'; box.style.flexDirection='column'; $('#pbgv-t').style.left=(x>W/2?'auto':'50px'); $('#pbgv-t').style.right=(x>W/2?'50px':'auto'); };
    try{ const sv=JSON.parse(localStorage.getItem('pbgv-pos')||'null'); if(sv) place(sv[0]*innerWidth,sv[1]*innerHeight); }catch(e){}
    addEventListener('resize',()=>{ if(box.style.top){ const r=box.getBoundingClientRect(); place(r.left,r.top); } });
    const wire=(btn,tap)=>{
      btn.addEventListener('pointerdown',e=>{ if(box.classList.contains('dock')) return; const r=box.getBoundingClientRect(); st={x:e.clientX,y:e.clientY,l:r.left,t:r.top}; moved=false; try{ btn.setPointerCapture(e.pointerId); }catch(_){} });
      btn.addEventListener('pointermove',e=>{ if(!st) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; if(!moved&&Math.hypot(dx,dy)<6) return; moved=true; box.classList.add('drag'); place(st.l+dx,st.t+dy); });
      const up=()=>{ if(!st) return; st=null; box.classList.remove('drag'); if(moved){ const r=box.getBoundingClientRect(); try{ localStorage.setItem('pbgv-pos',JSON.stringify([r.left/innerWidth,r.top/innerHeight])); }catch(_){} } };
      btn.addEventListener('pointerup',up); btn.addEventListener('pointercancel',up);
      btn.onclick=()=>{ if(moved){ moved=false; return; } tap(); }; };
    wire($('#pbgv-mic'),micToggle); wire($('#pbgv-spk'),listenToggle); ui(); }
  function dock(){ const dd=document.getElementById('tb-dd'), tb=document.querySelector('.tb-top'); const target=dd||tb; if(!target) return; if(box.parentNode!==target){ target.insertBefore(box,target.firstChild); box.classList.add('dock'); box.style.cssText=''; } }
  function ui(){
    dock();
    box.classList.toggle('show',!!V.room);
    if(V.err&&V.err!==V._e){ V._e=V.err; toast(V.err); }
    const m=$('#pbgv-mic'), s=$('#pbgv-spk'); if(!m||!s) return;
    const mt=!V.stream?'Nói chuyện (bật mic)':(V.muted?'Mic đang tắt (bấm để nói)':'Đang nói (bấm để tắt mic)');
    m.className=V.stream?(V.muted?'mute':'on'):''; m.innerHTML=(V.stream&&V.muted)?MICX:MIC; m.title=mt; m.setAttribute('aria-label',mt);
    const n=Object.keys(V.peers).filter(i=>V.peers[i].ok).length, st=V.listen?('Đang nghe bạn bè'+(n?' ('+n+' người)':'')+' · bấm để tắt loa'):'Tai nghe: nghe bạn bè nói (đang tắt)';
    s.className=(V.listen?'on':'off')+(V.listen&&n?' n':''); s.innerHTML=(V.listen?SPK:SPKX)+'<i>'+n+'</i>'; s.title=st; s.setAttribute('aria-label',st);
  }
  function paint(){ const m=$('#pbgv-mic'), s=$('#pbgv-spk'); if(!m||!s) return; m.classList.toggle('talk',!!(V.stream&&!V.muted&&V.speaking));
    s.classList.toggle('hear',!!(V.listen&&Object.keys(V.peers).some(i=>V.peers[i].speaking))); }

  /* ---------- đo tiếng nói ---------- */
  function level(an){ const d=new Uint8Array(an.fftSize); an.getByteTimeDomainData(d); let s=0; for(let i=0;i<d.length;i++){ const v=(d[i]-128)/128; s+=v*v; } return Math.sqrt(s/d.length); }
  function mkAn(stream){ try{ V.ctx=V.ctx||new (window.AudioContext||window.webkitAudioContext)(); const a=V.ctx.createAnalyser(); a.fftSize=512; V.ctx.createMediaStreamSource(stream).connect(a); return a; }catch(e){ return null; } }
  setInterval(()=>{ if(!V.active||document.hidden) return; let ch=false;
    if(V.an){ const s=level(V.an)>0.03; if(s!==V.speaking){ V.speaking=s; ch=true; } }
    Object.keys(V.peers).forEach(id=>{ const q=V.peers[id]; if(q.an){ const s=level(q.an)>0.025; if(s!==q.speaking){ q.speaking=s; ch=true; } } });
    if(ch) paint(); },160);

  /* ---------- tín hiệu ---------- */
  function send(to,obj){ if(V.mq&&V.mq.connected) V.mq.publish(base()+'to/'+to, JSON.stringify(Object.assign({from:V.id},obj)), {qos:0}); }
  function hello(){ if(V.mq&&V.mq.connected) V.mq.publish(base()+'all', JSON.stringify({id:V.id,t:'hi'}), {qos:0}); }
  function connectMq(i){
    if(!V.active||i>=BR.length){ if(V.active&&!(V.mq&&V.mq.connected)){ V.err='Không kết nối được máy chủ thoại, thử lại sau.'; ui(); } return; }
    if(typeof mqtt==='undefined'){ V.err='Chưa tải được thư viện kết nối.'; ui(); return; }
    const room=V.room; let c; let moved=false; const next=()=>{ if(moved) return; moved=true; try{ c.end(true); }catch(e){} if(V.mq===c) V.mq=null; connectMq(i+1); };
    try{ c=mqtt.connect(BR[i],{clientId:'v'+V.id+'_'+i,clean:true,keepalive:30,reconnectPeriod:3000,connectTimeout:6000}); }catch(e){ return connectMq(i+1); }
    V.mq=c; const timer=setTimeout(()=>{ if(!c.connected) next(); },7000);
    c.on('connect',()=>{ clearTimeout(timer); const b=base(); c.subscribe([b+'all',b+'to/'+V.id],{qos:0},()=>{ hello(); }); });
    c.on('error',()=>{ if(!c.connected) next(); });
    c.on('message',(topic,buf)=>{ if(!V.active||V.room!==room) return; let m; try{ m=JSON.parse(buf.toString()); }catch(e){ return; }
      if(topic.endsWith('/all')){ if(!m||m.id===V.id) return; onHi(m.id); }
      else if(m&&m.from) onSig(m); });
  }
  function onHi(id){ let q=V.peers[id]; if(q){ q.seen=Date.now(); return; } if(V.id<id){ q=mkPeer(id,true); offer(q); } }

  /* ---------- kết nối từng người ---------- */
  function micTrack(){ return V.stream&&V.stream.getAudioTracks()[0]||null; }
  function mkPeer(id,offerer){
    const pc=new RTCPeerConnection({iceServers:ICE}); const q={id,pc,born:Date.now(),seen:Date.now(),queue:[],ok:false,bad:false,speaking:false,an:null,audio:null}; V.peers[id]=q;
    if(offerer){ const tr=pc.addTransceiver('audio',{direction:'sendrecv'}); q.sender=tr.sender; const mt=micTrack(); if(mt) tr.sender.replaceTrack(mt).catch(()=>{}); }
    pc.onicecandidate=e=>{ if(e.candidate) send(id,{t:'ice',c:e.candidate}); };
    pc.ontrack=e=>{ const st=e.streams[0]||new MediaStream([e.track]); if(!q.audio){ q.audio=document.createElement('audio'); q.audio.autoplay=true; q.audio.playsInline=true; q.audio.style.display='none'; document.body.appendChild(q.audio); }
      q.audio.muted=!V.listen; q.audio.srcObject=st; q.audio.play().catch(()=>{}); if(!q.an) q.an=mkAn(st); };
    pc.onconnectionstatechange=()=>{ const s=pc.connectionState; q.ok=(s==='connected'); if(q.ok) q.bad=false; clearTimeout(q.dt); ui();
      if(s==='connected'){ try{ pc.getSenders().forEach(se=>{ if(se.track&&se.track.kind==='audio'){ const p=se.getParameters(); if(!p.encodings||!p.encodings.length) p.encodings=[{}]; p.encodings[0].maxBitrate=28000; se.setParameters(p).catch(()=>{}); } }); }catch(e){} }
      if(s==='failed'||s==='closed') drop(id);
      else if(s==='disconnected') q.dt=setTimeout(()=>{ if(V.peers[id]===q&&q.pc.connectionState!=='connected') drop(id); },6000); };
    ui(); return q;
  }
  async function offer(q){ try{ const o=await q.pc.createOffer(); await q.pc.setLocalDescription(o); send(q.id,{t:'offer',s:q.pc.localDescription}); }catch(e){ drop(q.id); } }
  async function onSig(m){
    const id=m.from; let q=V.peers[id];
    try{
      if(m.t==='offer'){ if(q){ q.pc.close(); drop(id,true); } q=mkPeer(id,false); await q.pc.setRemoteDescription(m.s); { const tr=q.pc.getTransceivers().find(t=>t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio'); if(tr){ tr.direction='sendrecv'; q.sender=tr.sender; const mt=micTrack(); if(mt) tr.sender.replaceTrack(mt).catch(()=>{}); } } await flush(q); const a=await q.pc.createAnswer(); await q.pc.setLocalDescription(a); send(id,{t:'answer',s:q.pc.localDescription}); }
      else if(m.t==='answer'&&q){ await q.pc.setRemoteDescription(m.s); await flush(q); }
      else if(m.t==='ice'&&q){ if(q.pc.remoteDescription) await q.pc.addIceCandidate(m.c).catch(()=>{}); else q.queue.push(m.c); }
      else if(m.t==='bye'&&q) drop(id);
    }catch(e){ drop(id); }
  }
  async function flush(q){ const l=q.queue.splice(0); for(const c of l) await q.pc.addIceCandidate(c).catch(()=>{}); }
  function drop(id,quiet){ const q=V.peers[id]; if(!q) return; clearTimeout(q.dt); try{ q.pc.close(); }catch(e){} if(q.audio){ q.audio.srcObject=null; q.audio.remove(); } delete V.peers[id]; if(!quiet) ui(); }
  setInterval(()=>{ if(!V.active) return; hello(); const now=Date.now(); Object.keys(V.peers).forEach(id=>{ const q=V.peers[id]; if(now-q.seen>14000&&!q.ok) drop(id); else if(now-q.seen>30000) drop(id); else if(!q.ok&&!q.bad&&now-q.born>9000){ q.bad=true; ui(); } }); },3000);

  /* ---------- điều khiển ---------- */
  async function join(){
    if(V.active||!V.room) return; await loadIce(); if(V.active||!V.room) return;
    V.err=''; V.active=true; connectMq(0); ui();
  }
  function wake(){ if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume().catch(()=>{}); Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; a&&a.paused&&a.play().catch(()=>{}); }); }
  async function micToggle(){
    wake(); if(!V.room) return;
    if(V.stream){ return setMute(!V.muted); }
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ toast('Trình duyệt này không cho dùng mic (cần mở bằng https).'); return; }
    try{ V.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}); }
    catch(e){ V.stream=null; toast((e&&e.name==='NotAllowedError')?'Bạn chưa cho phép dùng mic. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ và cho phép micro.':'Không mở được mic. Kiểm tra lại thiết bị nhé.'); return ui(); }
    V.muted=false; V.an=mkAn(V.stream); const mt=micTrack();
    Object.keys(V.peers).forEach(id=>{ const q=V.peers[id]; if(q.sender&&mt) q.sender.replaceTrack(mt).catch(()=>{}); });
    if(!V.active) join(); ui();
  }
  function listenToggle(){ V.listen=!V.listen; try{ localStorage.setItem('pbgv-listen',V.listen?'1':'0'); }catch(e){}
    Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; if(a){ a.muted=!V.listen; } }); wake(); ui(); }
  function setMute(m){ V.muted=m; if(V.stream) V.stream.getAudioTracks().forEach(t=>t.enabled=!m); ui(); }
  function closeChannel(){ if(V.mq){ try{ Object.keys(V.peers).forEach(id=>send(id,{t:'bye'})); V.mq.end(true); }catch(e){} V.mq=null; } Object.keys(V.peers).forEach(id=>drop(id,true)); V.peers={}; }
  function stop(){ closeChannel(); if(V.stream){ V.stream.getTracks().forEach(t=>t.stop()); V.stream=null; } V.active=false; V.muted=false; V.speaking=false; V.an=null; ui(); }
  V.onRoom=function(r){
    if(!r){ clearTimeout(V.lt); V.lt=setTimeout(()=>{ stop(); V.room=null; V.id=null; ui(); },4000); return; }
    clearTimeout(V.lt);
    if(V.room&&V.room.name===r.name){ V.room=r; if(V.id!==r.id){ V.id=r.id; if(V.active){ closeChannel(); connectMq(0); } } ui(); if(!V.active) join(); return; }
    closeChannel(); V.active=false; V.room=r; V.id=r.id; if(!V.listen){ V.listen=true; try{ localStorage.setItem('pbgv-listen','1'); }catch(e){} } ui(); join();
  };
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&V.active){ if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume().catch(()=>{}); Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; a&&a.play&&a.play().catch(()=>{}); }); hello(); } });
  ['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(V.active) wake(); },true));
  document.addEventListener('click',()=>{ if(V.active){ if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume().catch(()=>{}); Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; a&&a.paused&&a.play().catch(()=>{}); }); } },true);
  window.addEventListener('beforeunload',()=>{ try{ closeChannel(); }catch(e){} });
  window.Voice=V; mount();
})();
