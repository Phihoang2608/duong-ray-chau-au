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
    if(TURN_CFG.url){ try{ const c=new AbortController(); setTimeout(()=>c.abort(),5000); const r=await fetch(TURN_CFG.url,{signal:c.signal}); const j=await r.json(); if(Array.isArray(j)) extra=extra.concat(j); }catch(e){} }
    V.hasTurn=extra.length>0; ICE=STUN.concat(extra); }
  const V={ room:null, id:null, active:false, muted:false, stream:null, mq:null, peers:{}, ctx:null, an:null, speaking:false, err:'', open:false };
  const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const base=()=>'duongraychauau/v3voice/'+V.room.name+'/';
  function nameOf(id){ try{ const p=V.room.peers().find(x=>x.peer===id); return (p&&p.presence&&p.presence.name)||'Người chơi'; }catch(e){ return 'Người chơi'; } }

  /* ---------- giao diện ---------- */
  const css=document.createElement('style'); css.textContent=`
  #pbgv{position:fixed;left:12px;top:70vh;z-index:2147483000;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Times New Roman",Times,serif;display:none}
  #pbgv.show{display:block}
  #pbgv-btn{cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;width:42px;height:42px;border:2px solid #fff3;border-radius:50%;padding:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;font:bold 15px "Times New Roman",serif;color:#fff;background:linear-gradient(180deg,#4b5563,#1f2937);box-shadow:0 6px 18px rgba(0,0,0,.45)}
  #pbgv-btn svg{width:22px;height:22px;flex:none}
  #pbgv.on #pbgv-btn{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#bbf7d0}
  #pbgv.on.mute #pbgv-btn{background:linear-gradient(180deg,#ef4444,#991b1b);border-color:#fecaca}
  #pbgv.talk #pbgv-btn{box-shadow:0 0 0 4px rgba(74,222,128,.55),0 6px 18px rgba(0,0,0,.45)}
  #pbgv-btn span{display:none}
  #pbgv.drag #pbgv-btn{cursor:grabbing;transform:scale(1.08)}
  #pbgv.flipv #pbgv-p{bottom:auto;top:50px}#pbgv.fliph #pbgv-p{left:auto;right:0}
  #pbgv-p{position:absolute;left:0;bottom:50px;max-height:60vh;overflow:auto;width:min(290px,86vw);background:linear-gradient(180deg,#1f2937,#111827);color:#f3f4f6;border:1px solid #6b7280;border-radius:16px;padding:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);display:none}
  #pbgv.open #pbgv-p{display:block}
  #pbgv-p h4{margin:0 0 6px;font-size:17px;color:#fff}
  #pbgv-p p{margin:0 0 8px;font-size:14px;color:#cbd5e1;line-height:1.35}
  #pbgv-p .err{color:#fca5a5}
  #pbgv-p .row{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:10px;font-size:15px}
  #pbgv-p .dot{width:12px;height:12px;border-radius:50%;background:#6b7280;flex:none;transition:.12s}
  #pbgv-p .row.sp .dot{background:#4ade80;box-shadow:0 0 0 4px rgba(74,222,128,.4)}
  #pbgv-p .row small{margin-left:auto;color:#94a3b8}
  #pbgv-p .bt{display:flex;gap:8px;margin-top:8px}
  #pbgv-p button{flex:1;border:0;border-radius:12px;padding:9px 6px;cursor:pointer;font:bold 15px "Times New Roman",serif;color:#fff;background:#374151}
  #pbgv-p button.g{background:linear-gradient(180deg,#22c55e,#15803d)}#pbgv-p button.r{background:linear-gradient(180deg,#ef4444,#991b1b)}
  `; document.head.appendChild(css);
  const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg>';
  const MICX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8M3 3l18 18"/></svg>';
  const box=document.createElement('div'); box.id='pbgv'; box.innerHTML='<div id="pbgv-p"></div><button id="pbgv-btn" type="button"></button>';
  function mount(){ if(!document.body){ return document.addEventListener('DOMContentLoaded',mount); } document.body.appendChild(box);
    const btn=$('#pbgv-btn'); let st=null, moved=false;
    const place=(x,y)=>{ const W=innerWidth,H=innerHeight; x=Math.max(4,Math.min(W-46,x)); y=Math.max(4,Math.min(H-46,y)); box.style.left=x+'px'; box.style.top=y+'px'; box.style.bottom='auto'; box.classList.toggle('flipv',y<H/2); box.classList.toggle('fliph',x>W/2); return [x,y]; };
    try{ const sv=JSON.parse(localStorage.getItem('pbgv-pos')||'null'); if(sv) place(sv[0]*innerWidth,sv[1]*innerHeight); }catch(e){}
    addEventListener('resize',()=>{ if(box.style.top) { const r=box.getBoundingClientRect(); place(r.left,r.top); } });
    btn.addEventListener('pointerdown',e=>{ const r=box.getBoundingClientRect(); st={x:e.clientX,y:e.clientY,l:r.left,t:r.top}; moved=false; try{ btn.setPointerCapture(e.pointerId); }catch(_){} });
    btn.addEventListener('pointermove',e=>{ if(!st) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; if(!moved&&Math.hypot(dx,dy)<6) return; moved=true; box.classList.add('drag'); place(st.l+dx,st.t+dy); });
    const up=()=>{ if(!st) return; st=null; box.classList.remove('drag'); if(moved){ const r=box.getBoundingClientRect(); try{ localStorage.setItem('pbgv-pos',JSON.stringify([r.left/innerWidth,r.top/innerHeight])); }catch(_){} } };
    btn.addEventListener('pointerup',up); btn.addEventListener('pointercancel',up);
    btn.onclick=()=>{ if(moved){ moved=false; return; } V.open=!V.open; ui(); };
    $('#pbgv-p').onclick=e=>{ const a=e.target.closest('[data-a]'); if(!a) return; const k=a.dataset.a;
      if(k==='join') start(); else if(k==='mute') setMute(!V.muted); else if(k==='leave') stop(); else if(k==='close'){ V.open=false; ui(); } }; ui(); }
  function ui(){
    box.classList.toggle('show',!!V.room); box.classList.toggle('on',V.active); box.classList.toggle('mute',V.active&&V.muted); box.classList.toggle('open',V.open);
    { const b=$('#pbgv-btn'), t=V.active?(V.muted?'Đã tắt mic':'Đang thoại'):'Thoại (kéo để di chuyển)'; b.innerHTML=(V.active&&V.muted?MICX:MIC); b.title=t; b.setAttribute('aria-label',t); }
    const p=$('#pbgv-p'); if(!p) return; let h='';
    if(!V.active){
      h=`<h4>Nói chuyện trong phòng</h4><p>Bật mic để nói chuyện bằng giọng với mọi người đang ở trong phòng này. Nên dùng tai nghe để không bị vọng tiếng.</p>${V.err?`<p class="err">${esc(V.err)}</p>`:''}<div class="bt"><button class="g" data-a="join">Tham gia thoại</button><button data-a="close">Đóng</button></div>`;
    } else {
      const rows=[`<div class="row ${V.speaking&&!V.muted?'sp':''}" data-id="me"><i class="dot"></i><span>Bạn</span>${V.muted?'<small>tắt mic</small>':''}</div>`]
        .concat(Object.keys(V.peers).map(id=>{ const q=V.peers[id]; return `<div class="row ${q.speaking?'sp':''}" data-id="${id}"><i class="dot"></i><span>${esc(nameOf(id))}</span><small>${q.ok?'đã nối':(q.bad?'không nối được':'đang nối…')}</small></div>`; }));
      if(Object.keys(V.peers).some(i=>V.peers[i].bad)&&!V.hasTurn) rows.push('<p class="err" style="margin:6px 6px 0">Hai máy đang ở hai mạng khác nhau (4G / Wi-Fi) nên chưa nối được. Cần cấu hình máy chủ trung chuyển (TURN) cho web.</p>');
      if(!Object.keys(V.peers).length) rows.push('<p style="margin:6px 6px 0">Chưa có ai khác trong kênh thoại. Bảo bạn bè bấm "Thoại" nhé.</p>');
      h=`<h4>Đang thoại · ${1+Object.keys(V.peers).length} người</h4>${rows.join('')}<div class="bt"><button class="${V.muted?'g':'r'}" data-a="mute">${V.muted?'Bật mic':'Tắt mic'}</button><button data-a="leave">Rời thoại</button></div>`;
    }
    if(p._h!==h){ p.innerHTML=h; p._h=h; }
    if(V.open){ const pw=Math.min(290,innerWidth*.86), r=box.getBoundingClientRect(); p.style.position='fixed'; p.style.right='auto'; p.style.left=Math.max(6,Math.min(r.left,innerWidth-pw-6))+'px';
      if(r.top>innerHeight/2){ p.style.top='auto'; p.style.bottom=(innerHeight-r.top+8)+'px'; } else { p.style.bottom='auto'; p.style.top=(r.bottom+8)+'px'; } }
  }
  function paint(){ const p=$('#pbgv-p'); if(!p) return; box.classList.toggle('talk',V.active&&!V.muted&&V.speaking);
    p.querySelectorAll('.row[data-id]').forEach(r=>{ const id=r.dataset.id; r.classList.toggle('sp', id==='me'?(V.speaking&&!V.muted):!!(V.peers[id]&&V.peers[id].speaking)); }); }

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
  function onHi(id){ let q=V.peers[id]; if(q){ q.seen=Date.now(); return; } if(V.id<id){ q=mkPeer(id); offer(q); } }

  /* ---------- kết nối từng người ---------- */
  function mkPeer(id){
    const pc=new RTCPeerConnection({iceServers:ICE}); const q={id,pc,born:Date.now(),seen:Date.now(),queue:[],ok:false,bad:false,speaking:false,an:null,audio:null}; V.peers[id]=q;
    V.stream.getTracks().forEach(t=>pc.addTrack(t,V.stream));
    pc.onicecandidate=e=>{ if(e.candidate) send(id,{t:'ice',c:e.candidate}); };
    pc.ontrack=e=>{ const st=e.streams[0]||new MediaStream([e.track]); if(!q.audio){ q.audio=document.createElement('audio'); q.audio.autoplay=true; q.audio.playsInline=true; q.audio.style.display='none'; document.body.appendChild(q.audio); }
      q.audio.srcObject=st; q.audio.play().catch(()=>{}); if(!q.an) q.an=mkAn(st); };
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
      if(m.t==='offer'){ if(q){ q.pc.close(); drop(id,true); } q=mkPeer(id); await q.pc.setRemoteDescription(m.s); await flush(q); const a=await q.pc.createAnswer(); await q.pc.setLocalDescription(a); send(id,{t:'answer',s:q.pc.localDescription}); }
      else if(m.t==='answer'&&q){ await q.pc.setRemoteDescription(m.s); await flush(q); }
      else if(m.t==='ice'&&q){ if(q.pc.remoteDescription) await q.pc.addIceCandidate(m.c).catch(()=>{}); else q.queue.push(m.c); }
      else if(m.t==='bye'&&q) drop(id);
    }catch(e){ drop(id); }
  }
  async function flush(q){ const l=q.queue.splice(0); for(const c of l) await q.pc.addIceCandidate(c).catch(()=>{}); }
  function drop(id,quiet){ const q=V.peers[id]; if(!q) return; clearTimeout(q.dt); try{ q.pc.close(); }catch(e){} if(q.audio){ q.audio.srcObject=null; q.audio.remove(); } delete V.peers[id]; if(!quiet) ui(); }
  setInterval(()=>{ if(!V.active) return; hello(); const now=Date.now(); Object.keys(V.peers).forEach(id=>{ const q=V.peers[id]; if(now-q.seen>14000&&!q.ok) drop(id); else if(now-q.seen>30000) drop(id); else if(!q.ok&&!q.bad&&now-q.born>9000){ q.bad=true; ui(); } }); },3000);

  /* ---------- điều khiển ---------- */
  async function start(){
    V.err=''; if(!V.room) return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ V.err='Trình duyệt này không cho dùng mic (cần mở bằng https).'; return ui(); }
    try{ V.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}); }
    catch(e){ V.err=(e&&e.name==='NotAllowedError')?'Bạn chưa cho phép dùng mic. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ và cho phép micro.':'Không mở được mic. Kiểm tra lại thiết bị nhé.'; return ui(); }
    await loadIce(); V.active=true; V.muted=false; V.an=mkAn(V.stream); if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume();
    document.querySelectorAll('audio').forEach(a=>a.play&&a.play().catch(()=>{}));
    connectMq(0); ui();
  }
  function setMute(m){ V.muted=m; if(V.stream) V.stream.getAudioTracks().forEach(t=>t.enabled=!m); ui(); }
  function closeChannel(){ if(V.mq){ try{ Object.keys(V.peers).forEach(id=>send(id,{t:'bye'})); V.mq.end(true); }catch(e){} V.mq=null; } Object.keys(V.peers).forEach(id=>drop(id,true)); V.peers={}; }
  function stop(){ closeChannel(); if(V.stream){ V.stream.getTracks().forEach(t=>t.stop()); V.stream=null; } V.active=false; V.muted=false; V.speaking=false; V.an=null; V.open=false; ui(); }
  V.onRoom=function(r){
    if(!r){ clearTimeout(V.lt); V.lt=setTimeout(()=>{ stop(); V.room=null; V.id=null; ui(); },4000); return; }
    clearTimeout(V.lt);
    if(V.room&&V.room.name===r.name){ V.room=r; if(V.id!==r.id){ V.id=r.id; if(V.active){ closeChannel(); connectMq(0); } } ui(); return; }
    const was=V.active; closeChannel(); V.room=r; V.id=r.id;
    if(was&&V.stream){ connectMq(0); } else if(was){ V.active=false; }
    ui();
  };
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&V.active){ if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume().catch(()=>{}); Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; a&&a.play&&a.play().catch(()=>{}); }); hello(); } });
  document.addEventListener('click',()=>{ if(V.active){ if(V.ctx&&V.ctx.state==='suspended') V.ctx.resume().catch(()=>{}); Object.keys(V.peers).forEach(id=>{ const a=V.peers[id].audio; a&&a.paused&&a.play().catch(()=>{}); }); } },true);
  window.addEventListener('beforeunload',()=>{ try{ closeChannel(); }catch(e){} });
  window.Voice=V; mount();
})();
