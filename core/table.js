/* BỘ KHUNG DÙNG CHUNG — core/table.js
   Khung "bàn chơi online" cho các game bài / xúc xắc: menu, chơi với máy, tạo phòng, mời bằng link,
   vào lại phòng, trò chuyện, máy đánh thay người vắng, đồng hồ lượt, đồng bộ trạng thái.
   Game chỉ cần khai báo: newGame, apply, whoActs, botAction, render (và tuỳ chọn tick, timeoutAction).
   Cần nạp trước: mqtt, core/room.js, core/audio.js, core/effects.js, core/lobby-room.js (phòng chờ) */
/* ví xu cho game cược (Poker, Xì Dách, Ba Cây, Bầu Cua): uỷ quyền cho PBG.prog.bet; chưa đăng nhập thì chỉ nhắc đăng nhập */
window.PBGbet=function(o){ try{ if(window.PBG&&PBG.prog&&PBG.prog.bet) return PBG.prog.bet(o); }catch(e){ console.warn(e); }
  if(o.ME>=0&&o.chips&&o.chips[o.ME]<o.min) return '<div style="position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;background:rgba(14,18,28,.94);color:#fff;border-radius:999px;padding:10px 18px;font:15px Times New Roman,serif">Bạn đã hết phỉnh. Đăng nhập để mua phỉnh bằng xu.</div>';
  return ''; };
window.PBG_STKP=window.PBG_STKP||[
  {k:'meo',n:'Mèo Lầy',e:['😸','😹','😻','🙀','😿','😼','😽','😾']},
  {k:'an',n:'Ăn Uống',e:['🍜','🧋','🍕','🍗','🍉','🍦','🥟','🍻']},
  {k:'vui',n:'Ăn Mừng',e:['🎉','🥳','🏆','💪','🔥','👑','💯','🚀']},
  {k:'cay',n:'Cay Cú',e:['😤','🤬','😭','🥲','🤡','💀','🙈','🫠']}];
const Table = (()=>{
  let CFG=null, S=null, ME=-1, MODE='local', ROOM=null, CODE=null, PEERS=[], MYPEER=null, LOBBY=false, OFFSET=0;
  /* NGƯỜI CHƠI AI (core/ai.js): AIR[i] = mã AI ngồi ghế máy thứ i trong phòng; AIROOM = phòng AI (tự bắt đầu, AI nhường ghế) */
  let AIR=[], AIROOM=null, AIPEND=null, AIAT=0, AIRND=0;
  (function(){ try{ if(!window.PBG_AI&&!document.getElementById('pbg-ai-js')){ const cs=document.currentScript; const a=document.createElement('script'); a.id='pbg-ai-js'; a.src=(cs&&cs.src?cs.src.replace(/table\.js(\?.*)?$/,''):'../../core/')+'ai.js?v=1'; document.head.appendChild(a); }
    /* CHO XEM VÁN ĐANG CHƠI (core/xem.js) */
    if(!window.PBG_SAO&&!document.getElementById('pbg-sao-js')){ const cs=document.currentScript, a=document.createElement('script'); a.id='pbg-sao-js'; a.src=(cs&&cs.src?cs.src.replace(/table\.js(\?.*)?$/,''):'../../core/')+'sao.js?v=1'; document.head.appendChild(a); }
    if(!window.PBGxem&&!document.getElementById('pbg-xem-js')){ const cs=document.currentScript, a=document.createElement('script'); a.id='pbg-xem-js'; a.src=(cs&&cs.src?cs.src.replace(/table\.js(\?.*)?$/,''):'../../core/')+'xem.js?v=1'; document.head.appendChild(a); } }catch(e){} })();
  const AIX=()=>window.PBG_AI||null, XEM=()=>window.PBGxem||null;
  /* gắn mã + avatar AI vào ghế máy theo tên (newGame của từng game chỉ giữ name/bot/lvl) */
  function aiTag(st){ const X=AIX(); if(!X||!st||!Array.isArray(st.seats)) return; st.seats.forEach(p=>{ if(p&&p.bot&&!p.ai){ const a=X.byName(p.name); if(a){ p.ai=a.id; p.av=a.av; } } }); }
  let lastAct={}, seq=0, waiting=false, waitT=null, lastBot=0, savedS=null, annKey='', first={}, chatMine=[], chatSeen=new Set(), chatList=[], chatPrimed=false, unread=0;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clean=s=>String(s||'').replace(/[<>"'`&\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g,'').trim().slice(0,16);
  const ls={ get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
  const ROOTP=(()=>{ try{ const s=document.currentScript&&document.currentScript.src; if(s) return s.replace(/core\/table\.js.*$/,''); }catch(e){} return '../../'; })();
  function stkRow(){ let own=[]; try{ own=(window.PBG&&PBG.prog&&PBG.prog.stkOwned)?PBG.prog.stkOwned():[]; }catch(e){}
    return STKS.map(k=>`<button type="button" data-stk="${k}"><img src="${ROOTP}brand/stk/${k}.webp" alt="" loading="lazy"></button>`).join('')+own.map(p=>p.e.map((e,i)=>`<button type="button" class="ce" data-stk="e-${p.k}-${i}">${e}</button>`).join('')).join(''); }
  const STKS=['s-haha','s-love','s-khoc','s-gian','s-wow','s-like','s-gg','s-thua','s-nghi','s-ngu','s-chao','s-xucxac','s-tien','s-sohai','s-camon','s-tiec'];
  /* Danh tính người chơi. Đã đăng nhập: lấy theo TÀI KHOẢN, nên cùng một tài khoản mở ở tab/máy nào cũng chỉ là MỘT người trong phòng.
     Chưa đăng nhập: lấy theo trình duyệt như cũ. */
  const PID0=(()=>{ let v=ls.get('bg-pid'); if(!v){ v='p'+Math.random().toString(36).slice(2,12); ls.set('bg-pid',v); } return v; })();
  const uidPid=u=>'a'+String(u).replace(/[^A-Za-z0-9]/g,'').slice(0,19);
  let PID=(()=>{ const u=ls.get('pbg-uid'); return u?uidPid(u):PID0; })();
  function syncPid(){ const P=window.PBG; if(!P||!P.authKnown) return; PID=P.user?uidPid(P.user.uid):PID0; }
  /* chờ biết chắc đã đăng nhập hay chưa (tối đa 4 giây) rồi mới vào phòng, để danh tính luôn đúng tài khoản */
  function idReady(ms=4000){ return new Promise(res=>{ const t0=Date.now(); (function w(){ const P=window.PBG; if(!P||P.authKnown||P.fbFail||Date.now()-t0>ms){ syncPid(); res(); } else setTimeout(w,120); })(); }); }
  const now=()=>Date.now()+OFFSET;
  const COLORS=['#ff5f8f','#8a5cf6','#22b38a','#ff9f43','#3fa9f5','#e84393'];

  /* ---------- Giao diện khung ---------- */
  const CSS=`
  :root{--ink:#1d1b2e;--ink2:#555268;--mute:#8b889c;--line:rgba(120,110,170,.18);--card:#fff;--grad:linear-gradient(90deg,#ff5f8f,#8a5cf6)}
  *{box-sizing:border-box} body{margin:0;font-family:"Times New Roman",Times,serif;font-size:15px;color:var(--ink);background:#fbfaff;min-height:100vh;overflow-x:hidden}
  button,input,select{font-family:inherit;font-size:15px}
  .tb-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
  .tb-bg i{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;animation:tbf 24s ease-in-out infinite alternate}
  .tb-bg i:nth-child(1){width:480px;height:480px;left:-120px;top:-140px;background:#ffb5d0}.tb-bg i:nth-child(2){width:460px;height:460px;right:-100px;top:-80px;background:#b9c8ff}
  .tb-bg i:nth-child(3){width:420px;height:420px;left:35%;top:40%;background:#c9f2e1}.tb-bg i:nth-child(4){width:400px;height:400px;right:5%;bottom:-160px;background:#ffe2b3}
  @keyframes tbf{to{transform:translate(50px,40px) scale(1.1)}}
  .tb-top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:8px;padding:5px 10px;background:var(--th-topbg,rgba(255,255,255,.92));backdrop-filter:blur(10px);border-bottom:1px solid var(--th-line,#e0d8c8);min-height:40px;color:var(--th-ink,#2b2a22)}
  .tb-dd{display:none;position:absolute;right:8px;top:100%;min-width:200px;max-width:240px;background:#fffdf8;border:1px solid #e0d8c8;border-radius:12px;box-shadow:0 6px 24px rgba(60,40,10,.18);padding:4px 0;z-index:40;flex-direction:column;animation:tbddIn .18s ease-out}
  .tb-dd.open{display:flex}
  .tb-dd .tbtn{display:flex;align-items:center;gap:8px;width:100%;padding:8px 14px!important;border:0!important;border-radius:0!important;background:none!important;color:#2b2a22!important;font-size:13.5px;text-align:left;white-space:nowrap;height:auto!important;width:auto!important;justify-content:flex-start}
  .tb-dd .nv-an,.tb-dd .nv-zm[hidden]{display:none!important}
  .tb-dd .nv-zm{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:6px 14px;color:var(--th-ddt,#2b2a22);font-size:13.5px;font-family:"Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap}
  .tb-dd .nv-zm .nv-lb{flex:1}
  .tb-dd .nv-zm button{flex:none;width:32px;height:28px;border-radius:9px;border:1px solid currentColor;background:none;color:inherit;font:600 17px/1 system-ui;cursor:pointer;opacity:.9;padding:0}
  .tb-dd .nv-zm button:active{opacity:.6}
  .tb-dd .nv-hu[hidden],.tb-dd #nv-tin[hidden]{display:none!important}
  body.ingame :is(.kfx,.chb[data-a="lite"],#tb-game button[data-fx]){display:none!important}
  body.fx-off #tb-game *,body.fx-off #tb-game *::before,body.fx-off #tb-game *::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important}
  .tb-dd .tbtn[style*="display:none"]{display:none!important}.tb-dd .tbtn[style*="display: none"]{display:none!important}
  .tb-dd .tbtn:hover{background:rgba(0,0,0,.05)!important}
  .tb-dd .tbtn .ti,.tb-dd .tbtn svg{width:18px;height:18px;flex:none;color:#7a705a}
  .tb-dd .tbtn .bd{position:static;margin-left:4px}
  @keyframes tbddIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
  .tb-top h1{font-size:17px;margin:0;white-space:nowrap;color:inherit!important;background:none!important;-webkit-background-clip:unset!important;background-clip:unset!important;-webkit-text-fill-color:unset!important}
  .tb-top .sp{flex:1}
  .tb-top .tb-menu-btn{margin-left:auto}
  .tb-top>.tbtn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0!important;border-radius:50%!important;position:relative;color:inherit;border:1.5px solid #e0d8c8!important;background:rgba(255,255,255,.65)!important}
  .tb-top .tbtn .ti{display:block}
  .tb-top .tbtn .bd{position:absolute;top:-4px;right:-4px;margin:0;line-height:16px;min-width:16px;text-align:center;font-size:10px}
  .tb-top .code{font-size:14px;color:var(--ink2);white-space:nowrap}.tb-top .code b{letter-spacing:.2em;color:var(--ink)}
  .tbtn{border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:10px;padding:7px 12px;cursor:pointer;white-space:nowrap;transition:transform .12s,box-shadow .2s}
  .tbtn:hover{box-shadow:0 4px 12px rgba(80,60,140,.14)} .tbtn:active{transform:translateY(1px)}
  .tbtn.pri{border:none;color:#fff;background:var(--grad);box-shadow:0 6px 16px rgba(138,92,246,.3)}
  .tbtn:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
  .tbtn .bd{display:inline-block;min-width:18px;background:#e11d48;color:#fff;border-radius:9px;font-size:11px;padding:0 4px;margin-left:4px}
  html,body{overflow-x:clip}
  /* Khung chia sẻ phòng: mã + link + lời mời gom 1 khung ở trên cùng, nút là ký hiệu sao chép */
  html body #tb-screen #tb-box .tb-share{border:2px solid #FF8A1E;border-radius:16px;padding:10px 12px;margin:0 0 12px;background:rgba(255,138,30,.09);box-shadow:0 3px 0 rgba(255,138,30,.25)}
  html body #tb-screen #tb-box .tb-share .rsh-top{display:flex;align-items:center;gap:10px}
  html body #tb-screen #tb-box .tb-share .rsh-lb{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.75;line-height:1.1;flex:none;max-width:46px}
  html body #tb-screen #tb-box .tb-share .tb-code{flex:1;min-width:0;margin:0!important;font-size:34px!important;line-height:1;letter-spacing:.18em;text-align:center;font-weight:800;white-space:nowrap}
  html body #tb-screen #tb-box .tb-share .rsh-ic{flex:none;width:46px;height:46px;border-radius:13px;border:0;background:#FF8A1E;color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 #D96C0B;padding:0}
  html body #tb-screen #tb-box .tb-share .rsh-ic:active,html body #tb-screen #tb-box .tb-share .rsh-chip:active{transform:translateY(2px);box-shadow:none}
  html body #tb-screen #tb-box .tb-share .rsh-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}
  html body #tb-screen #tb-box .tb-share .rsh-row.one{grid-template-columns:1fr}
  html body #tb-screen #tb-box .tb-share .rsh-chip{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:42px;padding:6px 10px 6px 12px;border-radius:12px;border:1.5px solid rgba(255,138,30,.55);background:rgba(255,255,255,.92);color:#1D2A4A;font:700 14.5px inherit;font-family:inherit;cursor:pointer;min-width:0;box-shadow:0 2px 0 rgba(255,138,30,.3)}
  html body #tb-screen #tb-box .tb-share .rsh-chip .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  html body #tb-screen #tb-box .tb-share .rsh-chip svg{flex:none;color:#E87510}
  html body #tb-screen #tb-box .tb-share .cpk{display:none}
  html body #tb-screen #tb-box .tb-share .ok .cpi{display:none}html body #tb-screen #tb-box .tb-share .ok .cpk{display:block}
  html body #tb-screen #tb-box .tb-share .rsh-ic.ok{background:#1FAE6A;box-shadow:0 3px 0 #15824e}
  html body #tb-screen #tb-box .tb-share .rsh-chip.ok{border-color:#1FAE6A;color:#15824e}html body #tb-screen #tb-box .tb-share .rsh-chip.ok svg{color:#1FAE6A}
  html body #tb-screen #tb-box.hero .tb-share{background:rgba(255,138,30,.13)}
  html body #tb-screen #tb-box .tb-go{margin-top:10px;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}
  html body #tb-screen #tb-box.hero .tb-go #l-start{grid-column:auto!important;position:static!important;box-shadow:none}
  .tb-codebox{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:4px 0}
  .tb-codebox .tb-code{margin:0}
  .tb-linkrow{display:flex;gap:8px;align-items:stretch}.tb-linkrow .tb-link{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tb-cpy{white-space:nowrap;flex:none}
  .tb-cpmini{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin-left:4px;vertical-align:middle;border-radius:8px;border:1.5px solid #DFE6F1;background:#fff;color:#D96A00;cursor:pointer;padding:0}
  .tb-cpmini:hover{border-color:#FF8A1E}
  .tb-wrap{position:relative;z-index:1}
  .tb-screen{display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 56px);padding:20px}
  .tb-panel{background:rgba(255,255,255,.88);backdrop-filter:blur(14px);border:1px solid var(--line);border-radius:22px;box-shadow:0 14px 40px rgba(80,60,140,.14);padding:24px 26px;width:100%;max-width:460px;position:relative}
  .tb-panel::before{content:"";position:absolute;inset:-2px;border-radius:24px;padding:2px;background:linear-gradient(90deg,#ff5f8f,#ffb547,#3fd1a0,#3fa9f5,#8a5cf6,#ff5f8f);background-size:300% 100%;animation:tbrb 8s linear infinite;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
  @keyframes tbrb{to{background-position:300% 0}}
  .tb-panel h2{margin:0 0 4px;font-size:28px;text-align:center}
  .tb-panel .sub{text-align:center;color:var(--ink2);margin:0 0 16px}
  .tb-panel label{display:block;font-size:13.5px;color:var(--ink2);margin:10px 0 4px}
  .tb-panel input,.tb-panel select{width:100%;border:1px solid #e6e1f5;background:#faf9ff;border-radius:12px;padding:10px 12px;outline:none}
  .tb-panel input:focus{border-color:#8a5cf6;box-shadow:0 0 0 3px rgba(138,92,246,.15)}
  /* màn vào game kiểu 2 cột (máy tính) */
  .hr-art{display:none}
  #tb-box.hero .tb-pc{animation:none!important}
  html body .tb-top #dm-fsbtn,html body .tb-top #dm-logbtn{font-size:0!important;overflow:hidden}html body .tb-top #dm-fsbtn::before{content:'⛶';font-size:17px}html body .tb-top #dm-logbtn::before{content:'📜';font-size:16px}html body .tb-top .dm-zbtns{display:inline-flex;gap:4px}
  html,body,*{-webkit-tap-highlight-color:transparent}
  html body #tb-screen #tb-box.hero .tb-grid #l-bot{grid-column:1/-1}
  @media(max-width:600px) and (orientation:portrait){html body #tb-screen #tb-box .hr-go .tbtn,html body #tb-screen #tb-box .hr-go .tbtn.ghost{display:block;width:100%!important;box-sizing:border-box;text-align:center}}
  @media (min-width:900px),(max-height:480px) and (min-width:560px){
    html body #tb-screen #tb-box.hero{display:grid!important;grid-template-columns:minmax(400px,450px) 1fr;max-width:1040px!important;width:min(1040px,94vw)!important;min-height:0;padding:0!important;overflow:hidden!important;border-radius:28px!important;background:var(--th-bg,#2a0f14)!important;border:0!important;color:#fff!important}
    #tb-box.hero .hr-main{scrollbar-width:none;padding:22px 30px;background:linear-gradient(160deg,var(--th-bg2,#4a1820),var(--th-bg,#2a0f14));overflow:auto;max-height:calc(100vh - 80px)}
    html body #tb-screen #tb-box.hero h2,:root:root body #tb-screen #tb-box.hero h2{color:var(--th-acc,#ffd77a)!important;-webkit-text-fill-color:var(--th-acc,#ffd77a)!important;font-size:30px;margin:0 0 2px;text-align:left}
    html body #tb-screen #tb-box.hero .sub{color:#e8c9bd!important;text-align:left;margin:0 0 6px}
    html body #tb-screen #tb-box.hero label{color:#ffd9a0!important}
    html body #tb-screen #tb-box.hero input,html body #tb-screen #tb-box.hero select{background:rgba(255,255,255,.1)!important;border:1.5px solid rgba(255,220,160,.3)!important;color:#fff!important}
    html body #tb-screen #tb-box.hero select option{color:#222}
    html body #tb-screen #tb-box.hero .tb-grid .tbtn:not(.pri),html body #tb-screen #tb-box.hero .tbtn:not(.pri){background:rgba(255,255,255,.1)!important;color:#fff!important;border:1.5px solid rgba(255,220,160,.35)!important;box-shadow:none!important}
    html body #tb-screen #tb-box.hero .tbtn.pri{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important;border:0!important;box-shadow:0 4px 0 var(--th-acc3,#b9741d)!important}
    @media(min-width:900px),(max-height:480px) and (min-width:560px){
    @media(max-height:480px){
      html body #tb-screen #tb-box.hero{grid-template-columns:minmax(300px,380px) 1fr!important;border-radius:16px!important;max-height:calc(100dvh - 56px)}
      #tb-box.hero .hr-main{padding:12px 18px!important;max-height:calc(100dvh - 56px)!important}
      html body #tb-screen #tb-box.hero h2{font-size:20px!important;margin:0!important}
      html body #tb-screen #tb-box.hero .hr-sub,#tb-box.hero .hr-vid,#tb-box.hero .hr-main>p:not(.mute){display:none!important}
      html body #tb-screen #tb-box.hero .hr-go .tbtn{padding:8px 12px!important;margin-top:7px!important;font-size:14px!important}
      html body #tb-screen #tb-box.hero .tb-chatw{width:min(300px,calc(100% - 420px))!important;top:10px!important;bottom:10px!important;right:10px!important;padding:8px!important}
      html body .tb-top{min-height:0!important;padding:4px 10px!important}
      html body .tb-top .tbtn,body .tb-top #pbgv button{width:34px!important;height:34px!important}
      #tb-box.hero .tb-lobby p{display:none!important}
      #tb-box.hero .tb-lobby h2{font-size:20px!important}
      #tb-box.hero .tb-lobby .code,#tb-box.hero .tb-lobby #l-code{font-size:26px!important}
      html body #tb-screen #tb-box.hero .tb-grid #l-start{position:sticky;bottom:0;z-index:3;box-shadow:0 -10px 14px var(--th-bg,#2a0f14)}
      #tb-box.hero .tb-lobby .tb-linkrow{margin:6px 0!important}
      html body .tb-top h1{font-size:15px!important}
    }
    html body #tb-screen #tb-box.hero{position:relative}
    html body #tb-screen #tb-box.hero .tb-chatw{position:absolute;right:20px;bottom:20px;top:20px;width:min(380px,calc(100% - 490px));display:flex;flex-direction:column;padding:14px;border-radius:20px;background:rgba(28,10,14,.78);border:1px solid rgba(255,220,160,.25);backdrop-filter:blur(8px);z-index:2}
    html body #tb-screen #tb-box.hero .tb-chatw>label{margin:0 0 8px!important}
    html body #tb-screen #tb-box.hero .tb-chatw .tb-lchat{flex:1;display:flex;flex-direction:column;min-height:0;background:transparent!important;border:0!important}
    html body #tb-screen #tb-box.hero .tb-chatw .tb-lchat .ls{flex:1;height:auto!important;min-height:0}
    }
    html body #tb-screen #tb-box.hero .tb-chatw .stkr{scrollbar-width:thin;scrollbar-color:#6a3340 transparent}
        html body #tb-screen #tb-box.hero .tb-grid #l-start{grid-column:1/-1}
    html body #tb-screen #tb-box.hero .hr-go .tbtn{margin-top:10px;display:block;width:100%;box-sizing:border-box;padding:13px 14px}
    html body #tb-screen #tb-box.hero .hr-go .tbtn.ghost{background:transparent!important;border-style:dashed!important}
    html body #tb-screen #tb-box.hero .hr-more{margin-top:14px;color:#e8c9bd}
    html body #tb-screen #tb-box.hero .hr-more summary{cursor:pointer;font-size:13px;color:#d9bfa6}
    #tb-box.hero .hr-main::-webkit-scrollbar{display:none}
    #tb-box.hero .tb-pc{animation:none!important}
    #tb-box.hero .hr-sec{margin-top:12px;padding:12px 16px;min-height:166px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(255,220,160,.18)}
    #tb-box.hero .hr-h{display:flex;align-items:center;gap:8px;color:var(--th-acc,#ffd77a);font-size:16px}
    html body #tb-screen #tb-box.hero .hr-d{margin:4px 0 0;color:#e8c9bd!important;font-size:13px}
    #tb-box.hero .hr-vid{display:none}
    html body #tb-screen #tb-box.hero .tb-code{margin:0}
    html body #tb-screen #tb-box.hero .tb-link{background:rgba(255,255,255,.08)!important;border-color:rgba(255,220,160,.3)!important;color:#e8c9bd!important}
    html body #tb-screen #tb-box.hero .tb-pc{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,220,160,.22)!important}
    html body #tb-screen #tb-box.hero .tb-pc.me{border-color:var(--th-acc,#ffd77a)!important}
    html body #tb-screen #tb-box.hero .tb-pc b{color:#fff!important}html body #tb-screen #tb-box.hero .tb-pc .nm i{color:#e8c9bd!important}
    html body #tb-screen #tb-box.hero .tb-pc .tag{background:rgba(255,255,255,.12);color:#ffd9a0;border-color:rgba(255,220,160,.3)}
    html body #tb-screen #tb-box.hero .tb-inv,html body #tb-screen #tb-box.hero .tb-lchat{background:rgba(0,0,0,.25)!important;border:1px solid rgba(255,220,160,.2)!important}
    html body #tb-screen #tb-box.hero .tb-inv .hrow,html body #tb-screen #tb-box.hero .tb-inv .pbg-h2,html body #tb-screen #tb-box.hero .mute{color:#e8c9bd!important}
    html body #tb-screen #tb-box.hero .tb-lchat .cm{background:rgba(255,255,255,.12);border-color:rgba(255,220,160,.25);color:#fff}
    html body #tb-screen #tb-box.hero .tb-lchat .cm.me{background:var(--th-acc2,#f0a53a);border-color:var(--th-acc2,#f0a53a);color:var(--th-on,#3a1a08)}
    html body #tb-screen #tb-box.hero .tb-lchat .qk button{background:rgba(255,255,255,.1);border-color:rgba(255,220,160,.3);color:#ffe6bf}
    html body #tb-screen #tb-box.hero .tb-lchat form{border-top-color:rgba(255,220,160,.2)}
    html body #tb-screen #tb-box.hero .warn{color:#ffb4a8!important}
    html body #tb-screen #tb-box.hero .hr-tabs{background:rgba(0,0,0,.28)}
    html body #tb-screen #tb-box.hero .hr-tabs button{background:transparent!important;border:0!important;color:#e8c9bd!important;box-shadow:none!important}
    html body #tb-screen #tb-box.hero .hr-tabs button.on{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important}
    .hr-art{display:block;position:relative;overflow:hidden;background:#111}
    .hr-art i{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:blur(26px) brightness(.85) saturate(1.1)}
    .hr-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
    .hr-art::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(42,15,20,.55),transparent 22%)}
  }
    body:has(#tb-box.hero .tb-lobby) #tb-chatbtn,body:has(#tb-box.hero .tb-lobby) #tb-leave{display:none!important}
    body:has(#tb-box.hero .tb-lobby) #msr-bub,body:has(#tb-box.hero .tb-lobby) #msr-peek{display:none!important}
  body:has(.tb-lobby) #tb-chatbtn,body:has(.tb-lobby) #tb-leave{display:none!important}
  body:has(.tb-lobby) #msr-bub,body:has(.tb-lobby) #msr-peek{display:none!important}
  /* Lúc đang chơi: ẩn hẳn bong bóng Messenger cam nổi (hay đè bàn trên điện thoại). Chat phòng đã nằm trong menu ba chấm (Trò chuyện / Hỏi đáp). */
  body.ingame #msr-bub,body.ingame #msr-peek{display:none!important}
  .hr-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:14px;padding:4px;border-radius:14px;background:#EAF0F8}
  .hr-tabs button{border:0;background:transparent;border-radius:11px;padding:9px 6px;font:700 14px var(--v-body,inherit);color:#64728F;cursor:pointer}
  .hr-tabs button.on{background:#fff;color:#1D2A4A;box-shadow:0 2px 6px rgba(29,42,74,.15)}
  #tb-box.hero .hr-sec{display:none}#tb-box.hero[data-tab="on"] .hr-sec[data-pane="on"],#tb-box.hero[data-tab="bot"] .hr-sec[data-pane="bot"]{display:block}
  #tb-box.hero .hr-sec .hr-h{display:none}
  .hr-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hr-row:has(>div:only-child){grid-template-columns:1fr}
  .hr-sec{margin-top:14px}.hr-sec+.hr-sec{border-top:1px solid #DFE6F1;padding-top:6px}.hr-h{font-weight:700;margin-top:6px}.hr-d{font-size:13px;color:#64728F;margin:2px 0 0}html body #tb-screen #tb-box .hr-d{color:#64728F!important}
  .hr-vid{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:0 0 10px;display:block;background:#0b0f1d}
  .tb-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.tb-grid .full{grid-column:1/-1}
  .tb-grid .tbtn{padding:11px}
  .tb-or{display:flex;align-items:center;gap:10px;color:var(--mute);font-size:13px;margin:12px 0 0;grid-column:1/-1}.tb-or::before,.tb-or::after{content:"";flex:1;height:1px;background:var(--line)}
  .tb-code{font-size:44px;letter-spacing:.25em;text-align:center;font-weight:bold;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;margin:4px 0}
  .tb-link{font-size:12.5px;word-break:break-all;background:#faf9ff;border:1px dashed #d9d2f0;border-radius:10px;padding:6px 10px;color:var(--ink2)}
  .tb-people{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .tb-pp{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:3px 10px 3px 3px;animation:tbpop .4s}
  .av{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:13px;flex:none}
  @keyframes tbpop{from{transform:scale(.6);opacity:0}}
  .spin{width:34px;height:34px;border:4px solid #ece7fb;border-top-color:#8a5cf6;border-radius:50%;animation:tbsp 1s linear infinite;margin:14px auto}@keyframes tbsp{to{transform:rotate(360deg)}}
  .warn{color:#be123c}
  #tb-game{display:none} body.ingame #tb-game{display:block} body.ingame #tb-screen{display:none}
  .tb-chat{position:fixed;right:12px;bottom:12px;z-index:40;width:310px;max-width:calc(100vw - 24px);background:rgba(255,255,255,.95);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 40px rgba(80,60,140,.2);display:none;flex-direction:column;overflow:hidden}
  .tb-chat.show{display:flex}
  .tb-chat .hd{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;font-weight:bold;border-bottom:1px solid var(--line)}
  .stkr{display:flex;gap:4px;overflow-x:auto;padding:4px 8px;scrollbar-width:thin}
  .stkr button{flex:none;width:44px;height:44px;border:0;border-radius:10px;background:rgba(120,100,180,.08);padding:3px;cursor:pointer}
  .stkr button:hover{background:rgba(255,138,30,.18)}
  .stkr img{width:100%;height:100%;object-fit:contain}
  .cstk{display:block;width:72px;height:72px;object-fit:contain;margin-top:2px}
  .stkr button.ce{font-size:28px;line-height:1}.cstk.ce{width:auto;height:auto;font-size:52px;line-height:1.1}.cstk.ce.sm{font-size:26px}
  .cstk.sm{display:inline-block;width:34px;height:34px;vertical-align:middle;margin:0}
  .tb-chat .ls{height:210px;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:4px}
  .cm{max-width:90%;background:#f3f0fb;border-radius:12px 12px 12px 3px;padding:3px 9px;align-self:flex-start;line-height:1.3}
  .cm.me{align-self:flex-end;background:#ffe4ee;border-radius:12px 12px 3px 12px}.cm b{font-size:12.5px;margin-right:5px}
  .tb-chat form{display:flex;gap:6px;padding:8px;border-top:1px solid var(--line)}
  .tb-chat input{flex:1;min-width:0;border:1px solid #e6e1f5;border-radius:16px;padding:6px 10px;outline:none}
  .tb-chat .qk{display:flex;flex-wrap:wrap;gap:4px;padding:0 8px 8px}.tb-chat .qk button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:1px 8px;cursor:pointer;font-size:13px}
  .tb-toast{position:fixed;right:16px;top:70px;z-index:60;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none;max-width:min(420px,70vw)}
  .tb-toast div{background:rgba(29,27,46,.9);color:#fff;padding:8px 16px;border-radius:12px;animation:tbt 3s forwards;font-size:15px;text-align:center}
  .tb-toast div.big{font-size:22px;background:var(--grad);padding:10px 22px}
  @keyframes tbt{0%{opacity:0;transform:translateY(-10px)}10%,85%{opacity:1;transform:none}100%{opacity:0}}
  .tb-modal{position:fixed;inset:0;z-index:70;background:rgba(29,27,46,.35);display:none;align-items:center;justify-content:center;padding:16px}
  .tb-modal.show{display:flex}.tb-modal .tb-panel{max-width:520px;max-height:90vh;overflow:auto;animation:tbmo .2s}
  /* bảng dài (kết quả ván nhiều người trên điện thoại): chỉ phần nội dung cuộn, hàng nút luôn nằm trong màn hình, không phải cuộn mới thấy "Chơi ván tiếp" */
  .tb-modal .tb-panel{max-height:calc(100dvh - 24px)}
  #tb-mbox:has(>.tb-mbody){display:flex;flex-direction:column;overflow:hidden}
  #tb-mbox>.tb-mbody{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain}
  #tb-mbox>h2,#tb-mbox>.tb-grid{flex:none}
  @keyframes tbmo{from{opacity:0}} /* bảng chỉ hiện dần, KHÔNG phóng to: đang phóng to thì nút xê dịch, chạm nhanh trên iPhone bị trượt ra ngoài (đo 25/12: 7/1800 lần) */
  #fxcanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:65}
  #tmsg{display:none}
  @media (max-width:640px){ .tb-top .tbtn,body .tb-top #pbgv button{width:34px!important;height:34px!important} .tb-top #pbgv{gap:4px!important} .tb-top{gap:6px;padding:5px 8px} .tb-top h1{font-size:14px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis} .tb-top .sp{display:none} .tb-top .tbtn{font-size:13px} .tb-top .code{display:none} }
  /* ===== giao diện 1 Ván: sáng, cam + xanh theo logo ===== */
  :root{--v-ink:#1D2A4A;--v-slate:#64728F;--v-line:#DFE6F1;--v-paper:#F2F6FC;--v-or:#FF8A1E;--v-or-d:#D96A00;--v-blue:#2E8BDA;--v-blue-d:#1D6AB0;--v-sun:#FFC93C;--v-disp:"Baloo 2","Be Vietnam Pro",system-ui,sans-serif;--v-body:"Be Vietnam Pro",system-ui,sans-serif}
  .tb-panel{background:#fff!important;border:1.5px solid var(--v-line)!important;color:var(--v-ink)!important;box-shadow:0 18px 50px rgba(29,42,74,.18)!important;font-family:var(--v-body);border-radius:22px!important}
  .tb-panel::before{display:none!important}
  .tb-panel h2,.tb-panel h3{font-family:var(--v-disp)!important;font-weight:800!important;color:var(--v-ink)!important;letter-spacing:-.01em}
  .tb-panel .sub,.tb-panel label,.tb-panel .mute{color:var(--v-slate)!important}
  .tb-panel label{font-weight:600;font-size:13.5px;margin-top:14px}
  .tb-panel input,.tb-panel select{background:var(--v-paper)!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body)!important}
  .tb-panel input:focus,.tb-panel select:focus{outline:none;border-color:var(--v-blue)!important;box-shadow:0 0 0 4px #E7F1FC}
  .tb-panel .tbtn{background:#fff!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body);font-weight:600}
  .tb-panel .tbtn:hover{border-color:var(--v-blue)!important;color:var(--v-blue-d)!important}
  .tb-panel .tbtn.pri{background:var(--v-or)!important;color:#fff!important;border:0!important;box-shadow:0 4px 0 var(--v-or-d)!important;font-family:var(--v-disp)!important;font-weight:700!important;font-size:17px!important;border-radius:999px!important}
  .tb-panel .tbtn.pri:active{transform:translateY(3px);box-shadow:0 1px 0 var(--v-or-d)!important}
  .tb-panel .tbtn.sm{padding:4px 9px;font-size:12.5px;border-radius:8px}
  .tb-code{background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:var(--v-or)!important;font-family:var(--v-disp)!important}
  .tb-link{background:var(--v-paper)!important;border-color:var(--v-line)!important;color:var(--v-slate)!important}
  .tb-screen:has(.tb-lobby) .tb-panel{max-width:560px}
  .tb-screen:has(.tb-lobby){align-items:flex-start;padding-top:8px}
  #tb-code{color:var(--v-slate)!important}#tb-code b{color:var(--v-or-d)!important;letter-spacing:.08em}
  .tb-or{color:var(--v-slate)!important}
  .tb-people2{display:flex;flex-direction:column;gap:6px;margin-top:6px}
  .tb-pc{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:12px;background:var(--v-paper);border:1.5px solid var(--v-line);animation:tbpop .4s}
  .tb-pc.me{border-color:var(--v-or);background:#FFF5EA}
  .tb-pc .av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;flex:0 0 auto;border:2px solid #fff;box-shadow:0 0 0 1.5px var(--v-line);overflow:hidden}
  .tb-pc .av.em{background:#E7F1FC;font-size:19px}.tb-pc .av img{width:100%;height:100%;object-fit:cover}
  /* avatar dạng ảnh luôn vừa đúng ô .av của từng game — không tự to ra làm xô bố cục */
  .av.im{overflow:hidden;border-radius:50%}
  .av.im>img{width:100%!important;height:100%!important;display:block;object-fit:cover;border-radius:50%}
  .tb-pc .nm{flex:1;min-width:0;display:flex;flex-direction:column}.tb-pc .nm b{color:var(--v-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tb-pc .nm i{font-size:11.5px;color:var(--v-slate);font-style:normal}
  .tb-pc .ac{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
  .tb-pc .tag{font-size:12px;padding:3px 8px;border-radius:8px;background:#fff;color:var(--v-slate);white-space:nowrap;border:1px solid var(--v-line)}.tb-pc .tag.me{background:var(--v-or);color:#fff;font-weight:700;border-color:var(--v-or)}.tb-pc .tag.fr{color:#1FAE6A}
  .tb-inv{max-height:200px;overflow:auto;border-radius:12px;background:var(--v-paper);border:1.5px solid var(--v-line);padding:4px 8px}
  .tb-inv .hrow{color:var(--v-ink)!important}.tb-inv .pbg-h2{color:var(--v-slate)!important}
  .tb-lchat{border-radius:12px;background:var(--v-paper);border:1.5px solid var(--v-line);overflow:hidden}
  .tb-lchat .ls{height:150px;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:5px}
  .tb-lchat .cm{align-self:flex-start;max-width:85%;padding:5px 10px;border-radius:12px;background:#fff;border:1px solid var(--v-line);color:var(--v-ink);font-size:14px}
  .tb-lchat .cm b{color:var(--v-blue-d);margin-right:5px}.tb-lchat .cm.me{align-self:flex-end;background:var(--v-blue);border-color:var(--v-blue);color:#fff}.tb-lchat .cm.me b{color:#fff}
  .tb-lchat .qk{display:flex;flex-wrap:wrap;gap:4px;padding:0 8px 6px}.tb-lchat .qk button{border:1px solid var(--v-line);background:#fff;color:var(--v-ink);border-radius:12px;padding:2px 9px;cursor:pointer;font:13px var(--v-body)}
  .tb-lchat form{display:flex;gap:6px;padding:6px 8px;border-top:1px solid var(--v-line)}.tb-lchat input{margin:0!important}
  body .tb-panel{background:#fff!important;border:1.5px solid var(--v-line)!important;color:var(--v-ink)!important;box-shadow:0 18px 50px rgba(29,42,74,.18)!important;font-family:var(--v-body);border-radius:22px!important}
  body .tb-panel::before{display:none!important}
  body .tb-panel h2,body .tb-panel h3{font-family:var(--v-disp)!important;font-weight:800!important;color:var(--v-ink)!important;letter-spacing:-.01em}
  body .tb-panel .sub,body .tb-panel label,body .tb-panel .mute{color:var(--v-slate)!important}
  body .tb-panel label{font-weight:600;font-size:13.5px;margin-top:14px}
  body .tb-panel input,body .tb-panel select{background:var(--v-paper)!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body)!important}
  body .tb-panel input:focus,body .tb-panel select:focus{outline:none;border-color:var(--v-blue)!important;box-shadow:0 0 0 4px #E7F1FC}
  body .tb-panel .tbtn{background:#fff!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body);font-weight:600}
  body .tb-panel .tbtn:hover{border-color:var(--v-blue)!important;color:var(--v-blue-d)!important}
  body .tb-panel .tbtn.pri{background:var(--v-or)!important;color:#fff!important;border:0!important;box-shadow:0 4px 0 var(--v-or-d)!important;font-family:var(--v-disp)!important;font-weight:700!important;font-size:17px!important;border-radius:999px!important}
  body .tb-panel .tbtn.pri:active{transform:translateY(3px);box-shadow:0 1px 0 var(--v-or-d)!important}
  body .tb-panel .tbtn.sm{padding:4px 9px;font-size:12.5px;border-radius:8px}
  body .tb-top{background:rgba(255,255,255,.94)!important;backdrop-filter:blur(10px)!important;border-bottom:1px solid #DFE6F1!important;box-shadow:none!important;color:var(--v-ink)!important}
  body .tb-top h1,body .tb-top h1 *{font-family:var(--v-disp)!important;font-weight:800!important;background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:var(--v-ink)!important;-webkit-text-fill-color:var(--v-ink)!important;text-shadow:none!important}
  body .tb-top .tbtn{background:#fff!important;color:var(--v-ink)!important;border:1.5px solid #DFE6F1!important;box-shadow:none!important;border-radius:999px!important;font-family:var(--v-body)!important;font-weight:600!important}
  body .tb-top .tbtn:hover{border-color:var(--v-blue)!important;color:var(--v-blue-d)!important}
  body .tb-top .tbtn.pri{background:var(--v-or)!important;color:#fff!important;border:0!important;box-shadow:0 3px 0 var(--v-or-d)!important}
  body .tb-top .code,body .tb-top .code b{color:var(--v-slate)!important}
  body .tb-modal .tb-panel{background:#fff!important;color:var(--v-ink)!important}

  html body #tb-screen #tb-box{background:#fff!important;border:1.5px solid var(--v-line)!important;color:var(--v-ink)!important;box-shadow:0 18px 50px rgba(29,42,74,.18)!important;font-family:var(--v-body);border-radius:22px!important}
  html body #tb-screen #tb-box::before{display:none!important}
  html body #tb-screen #tb-box h2,html body #tb-screen #tb-box h3{font-family:var(--v-disp)!important;font-weight:800!important;color:var(--v-ink)!important;letter-spacing:-.01em}
  html body #tb-screen #tb-box .sub,html body #tb-screen #tb-box label,html body #tb-screen #tb-box .mute{color:var(--v-slate)!important}
  html body #tb-screen #tb-box label{font-weight:600;font-size:13.5px;margin-top:14px}
  html body #tb-screen #tb-box input,html body #tb-screen #tb-box select{background:var(--v-paper)!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body)!important}
  html body #tb-screen #tb-box input:focus,html body #tb-screen #tb-box select:focus{outline:none;border-color:var(--v-blue)!important;box-shadow:0 0 0 4px #E7F1FC}
  html body #tb-screen #tb-box .tbtn{background:#fff!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;border-radius:12px!important;font-family:var(--v-body);font-weight:600}
  html body #tb-screen #tb-box .tbtn:hover{border-color:var(--v-blue)!important;color:var(--v-blue-d)!important}
  html body #tb-screen #tb-box .tbtn.pri{background:var(--v-or)!important;color:#fff!important;border:0!important;box-shadow:0 4px 0 var(--v-or-d)!important;font-family:var(--v-disp)!important;font-weight:700!important;font-size:17px!important;border-radius:999px!important}
  html body #tb-screen #tb-box .tbtn.pri:active{transform:translateY(3px);box-shadow:0 1px 0 var(--v-or-d)!important}
  html body #tb-screen #tb-box .tbtn.sm{padding:4px 9px;font-size:12.5px;border-radius:8px}
  html body #tb-screen #tb-box h2::before,html body #tb-screen #tb-box h2::after,html body #tb-screen #tb-box::after{display:none!important}
  html body #tb-screen #tb-box .tb-grid .tbtn:not(.pri){background:#fff!important;color:var(--v-ink)!important;border:1.5px solid var(--v-line)!important;box-shadow:none!important;text-shadow:none!important}
  html body #tb-screen #tb-box .tb-or,html body #tb-screen #tb-box .sub{color:var(--v-slate)!important;text-shadow:none!important}
  html body #tb-screen #tb-box .tb-or::before,html body #tb-screen #tb-box .tb-or::after{background:var(--v-line)!important}
  html body #tb-screen #tb-box .tb-pc{background:var(--v-paper)!important;border:1.5px solid var(--v-line)!important}html body #tb-screen #tb-box .tb-pc b{color:var(--v-ink)!important}
  html body #tb-screen #tb-box .tb-lchat .ls{background:transparent!important}
  :root:root body .tb-top{background:rgba(255,255,255,.94)!important;border-bottom:1px solid #DFE6F1!important;box-shadow:none!important}
  :root:root body .tb-top h1{color:var(--v-ink)!important;-webkit-text-fill-color:var(--v-ink)!important;-webkit-text-stroke:0!important;text-shadow:none!important;font-family:var(--v-disp)!important}
  :root:root body .tb-top a,:root:root body .tb-top button{background:#fff!important;color:var(--v-ink)!important;border:1.5px solid #DFE6F1!important;box-shadow:none!important;text-shadow:none!important;font-family:var(--v-body)!important;font-weight:600!important;border-radius:999px!important}
  :root:root body #tb-screen #tb-box h2{-webkit-text-stroke:0!important;text-shadow:none!important;-webkit-text-fill-color:var(--v-ink)!important}
  html body #tb-screen #tb-box label{text-shadow:none!important;font-family:var(--v-body)!important}
  body{font-family:var(--v-body)}
  .tb-top{font-family:var(--v-body)}
  .tb-top h1{font-family:var(--v-disp);font-weight:800;background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:var(--v-ink)!important}
  .tb-top .tbtn{font-family:var(--v-body);font-weight:600;border-radius:999px}
  :root:root:root body .tb-top{background:linear-gradient(90deg,var(--th-bg2,#3a1219),var(--th-bg,#2a0f14))!important;border-bottom:1px solid rgba(255,220,160,.25)!important;box-shadow:0 4px 18px rgba(0,0,0,.25)!important}
  :root:root:root body .tb-top h1,:root:root:root body .tb-top h1 *{color:var(--th-acc,#ffd77a)!important;-webkit-text-fill-color:var(--th-acc,#ffd77a)!important}
  :root:root:root body .tb-top a,:root:root:root body .tb-top button,:root:root:root body .tb-top .tbtn{background:rgba(255,255,255,.1)!important;color:#ffe6bf!important;border:1.5px solid rgba(255,220,160,.35)!important}
  :root:root:root body .tb-top a:hover,:root:root:root body .tb-top button:hover{background:rgba(255,215,122,.2)!important;border-color:var(--th-acc,#ffd77a)!important;color:#fff!important}
  :root:root:root body .tb-top .code,:root:root:root body .tb-top .code b{color:#ffd9a0!important}
  :root:root:root body .tb-top .code b{color:var(--th-acc,#ffd77a)!important}
  .tbtn.pri{background:var(--v-or);box-shadow:0 4px 0 var(--v-or-d)}
  .tb-bg i:nth-child(1){background:#FFE2C2}.tb-bg i:nth-child(2){background:#CFE4FA}.tb-bg i:nth-child(3){background:#FFF1C2}.tb-bg i:nth-child(4){background:#D9ECFF}
  .tb-modal{background:rgba(29,42,74,.45)}
  .tb-chat{font-family:var(--v-body)}
  @media (max-width:520px){ .tb-pc{flex-wrap:wrap}.tb-pc .ac{flex:1 1 100%;justify-content:flex-start;padding-left:43px} .tb-code{font-size:36px} }
  
  /* ===== máy chơi cùng: theo màu từng game (--th-bg / --th-bg2 / --th-acc của themes.js) ===== */
  .tb-bots .bh .sp{display:none}
  /* phòng riêng chơi với máy */
  html body #tb-screen #tb-box .br-wrap{--ba:var(--th-acc,#f5c46b)}
  html body #tb-screen #tb-box .br-tag{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--ba)!important;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:4px 12px 4px 6px;margin-bottom:8px}
  html body #tb-screen #tb-box .br-tag .bi{width:22px;height:22px}
  html body #tb-screen #tb-box .br-sec{margin:14px 0 0;padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.12)}
  html body #tb-screen #tb-box .br-lb{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-weight:800;font-size:15px;color:var(--ba)!important;margin-bottom:9px}
  html body #tb-screen #tb-box .br-lb small{font-weight:600;font-size:12.5px;color:rgba(255,255,255,.78)!important}
  html body #tb-screen #tb-box .br-one{color:#fff!important;font-size:14.5px}
  html body #tb-screen #tb-box .br-cnt{display:flex;flex-wrap:wrap;gap:7px}
  html body #tb-screen #tb-box .br-cnt button,html body #tb-screen #tb-box .br-seg button{min-width:44px!important;height:42px!important;padding:0 12px!important;margin:0!important;border-radius:12px!important;border:1.5px solid rgba(255,255,255,.22)!important;background:rgba(255,255,255,.08)!important;color:#fff!important;font-weight:800!important;font-size:16px!important;cursor:pointer;box-shadow:none!important;width:auto!important;flex:none}
  html body #tb-screen #tb-box .br-cnt button.on,html body #tb-screen #tb-box .br-seg button.on{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important;border-color:transparent!important;box-shadow:0 3px 10px rgba(0,0,0,.3)!important}
  html body #tb-screen #tb-box .br-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  html body #tb-screen #tb-box .br-seg button{display:inline-flex!important;align-items:center;justify-content:center;gap:5px;font-size:14px!important;width:100%!important;padding:0 6px!important;white-space:nowrap}
  html body #tb-screen #tb-box .br-seg .bi{width:22px;height:22px}
  html body #tb-screen #tb-box .br-seats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:7px}
  html body #tb-screen #tb-box .br-seat{display:grid;grid-template-columns:38px 1fr;grid-template-rows:auto auto;column-gap:8px;row-gap:2px;align-items:center;padding:7px 8px;border-radius:13px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.14);text-align:left}
  html body #tb-screen #tb-box .br-seat .av{grid-row:1/3}
  html body #tb-screen #tb-box .br-seat.me{border-color:var(--ba)}
  html body #tb-screen #tb-box .br-seat.easy{border-color:rgba(111,220,140,.6)}html body #tb-screen #tb-box .br-seat.hard{border-color:rgba(255,107,90,.7)}
  html body #tb-screen #tb-box .br-seat .av{width:38px!important;height:38px!important;border-radius:50%;object-fit:cover;display:inline-flex;align-items:center;justify-content:center;font-size:20px;color:#fff;font-weight:800}
  html body #tb-screen #tb-box .br-seat b{color:#fff!important;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  html body #tb-screen #tb-box .br-seat em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--ba)!important}
  html body #tb-screen #tb-box .br-seat select{appearance:none;-webkit-appearance:none;margin:0!important;width:100%!important;max-width:130px;min-height:0!important;height:28px!important;padding:0 22px 0 10px!important;border-radius:999px!important;border:0!important;font-size:12.5px!important;font-weight:700;background:rgba(0,0,0,.35) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23fff'/%3E%3C/svg%3E") no-repeat right 8px center!important;color:#fff!important;cursor:pointer}
  html body #tb-screen #tb-box .br-seat select option{color:#222;background:#fff}
  html body #tb-screen #tb-box .br-sec select:not([data-bl]){margin-bottom:4px}
  html body #tb-screen #tb-box .br-acts{margin-top:16px;position:sticky;bottom:0;z-index:3;padding:10px 0 2px;background:linear-gradient(transparent,var(--th-bg,#2a0f14) 30%)}
  @media (max-width:899px){html body #tb-screen #tb-box .br-wrap{background:linear-gradient(160deg,var(--th-bg2,#4a1820),var(--th-bg,#2a0f14));border-radius:18px;padding:16px 14px 6px;margin:-4px -4px 0;text-align:left}
    html body #tb-screen #tb-box .br-wrap h2,:root:root body #tb-screen #tb-box .br-wrap h2{color:var(--th-acc,#ffd77a)!important;-webkit-text-fill-color:var(--th-acc,#ffd77a)!important;text-align:left}
    html body #tb-screen #tb-box .br-wrap .sub{color:rgba(255,255,255,.85)!important;text-align:left}
    html body #tb-screen #tb-box .br-wrap .br-sec label{color:rgba(255,255,255,.9)!important}
    html body #tb-screen #tb-box .br-wrap .tbtn:not(.pri){background:rgba(255,255,255,.1)!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.25)!important}
    html body #tb-screen #tb-box .br-wrap .tbtn.pri{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important;border:0!important}
    html body #tb-screen #tb-box .br-seats{grid-template-columns:1fr 1fr}}
  @media (max-width:520px){html body #tb-screen #tb-box .br-seg .bi{display:none}html body #tb-screen #tb-box .br-seat{grid-template-columns:30px 1fr;column-gap:6px;padding:6px}html body #tb-screen #tb-box .br-seat .av{width:30px!important;height:30px!important;font-size:15px}}
  html body #tb-screen #tb-box .br-sec label{color:rgba(255,255,255,.9)!important}
  html body #tb-screen #tb-box .br-wrap button:focus-visible,html body #tb-screen #tb-box .br-wrap select:focus-visible{outline:3px solid #fff!important;outline-offset:2px}
  /* ===== SẢNH VÀO GAME TRÊN ĐIỆN THOẠI DỌC: gọn, vừa 1 màn hình, không cuộn ===== */
  @media (max-width:640px) and (orientation:portrait){
    html body .tb-top{flex-wrap:nowrap!important;gap:5px!important;padding:5px 8px!important;min-height:0!important}
    html body .tb-top h1{display:block!important;font-size:14px!important;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    html body .tb-top .tbtn,body .tb-top #pbgv button{width:34px!important;height:34px!important}
    html body #tb-screen .tb-screen{min-height:100dvh!important;padding:8px!important;display:flex!important;align-items:center!important;justify-content:center!important}
    html body #tb-screen #tb-box.hero{display:block!important;width:100%!important;max-width:440px!important;margin:auto!important;padding:4px!important;border-radius:18px!important}
    html body #tb-screen #tb-box .br-wrap{display:block;box-sizing:border-box;margin:0!important;padding:12px 14px!important}
    html body #tb-screen #tb-box .br-tag{margin-bottom:6px!important;font-size:12px!important;padding:3px 10px 3px 5px!important}
    html body #tb-screen #tb-box .br-tag .bi{width:18px;height:18px}
    html body #tb-screen #tb-box .br-wrap h2{font-size:21px!important;margin:0!important}
    html body #tb-screen #tb-box .br-wrap .sub{font-size:12.5px!important;margin:1px 0 0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    html body #tb-screen #tb-box .br-sec{margin:8px 0 0!important;padding:8px 10px!important;border-radius:12px!important}
    html body #tb-screen #tb-box .br-lb{margin-bottom:6px!important;font-size:14px!important}
    html body #tb-screen #tb-box .br-cnt{display:flex!important;flex-wrap:nowrap!important;gap:5px!important}
    html body #tb-screen #tb-box .br-cnt button{flex:1 1 0!important;min-width:0!important;height:40px!important;padding:0!important}
    html body #tb-screen #tb-box .br-seg button{height:40px!important}
    html body #tb-screen #tb-box .br-seats{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;scrollbar-width:none;padding-bottom:2px}
    html body #tb-screen #tb-box .br-seats::-webkit-scrollbar{display:none}
    html body #tb-screen #tb-box .br-seat{flex:0 0 auto!important;grid-template-columns:28px auto!important;grid-template-rows:auto!important;column-gap:7px!important;padding:5px 10px 5px 5px!important;align-items:center}
    html body #tb-screen #tb-box .br-seat .av{width:28px!important;height:28px!important;grid-row:1!important;font-size:15px!important}
    html body #tb-screen #tb-box .br-seat b{font-size:12px!important;max-width:84px}
    html body #tb-screen #tb-box .br-seat em{display:none!important}
    html body #tb-screen #tb-box .br-seat select{display:none!important}
    html body #tb-screen #tb-box .br-acts{margin-top:14px!important;position:static!important;padding:0!important;background:none!important}
  }

  html body #tb-screen #tb-box .tb-bots{--bk:var(--th-bg,#2b2f45);--bk2:var(--th-bg2,#3c4263);--ba:var(--th-acc,#f5c46b);--ba3:var(--th-acc3,#9a7a40);
    margin:8px 0 2px!important;padding:8px 10px 9px!important;border-radius:14px!important;position:relative;overflow:hidden;
    background:var(--th-glyph,none),linear-gradient(150deg,var(--bk2),var(--bk))!important;background-size:46px 46px,auto!important;
    border:1.5px solid var(--ba3)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 3px 10px rgba(0,0,0,.18)!important;color:#fff!important}
  html body #tb-screen #tb-box .tb-bots .bh{display:flex;align-items:center;gap:7px;font-size:13.5px;color:var(--ba)!important}
  html body #tb-screen #tb-box .tb-bots .bh b{flex:1;color:var(--ba)!important;font-weight:800;letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.35)}
  html[data-kind=elegant] body #tb-screen #tb-box .tb-bots .bh b{font-family:"Times New Roman",serif!important;letter-spacing:.08em;text-transform:uppercase;font-size:13px}
  html[data-kind=playful] body #tb-screen #tb-box .tb-bots{border-radius:18px!important;border-width:2px!important}
  html[data-kind=casino] body #tb-screen #tb-box .tb-bots{border-style:double!important;border-width:3px!important}
  html body #tb-screen #tb-box .tb-bots .bh .n{min-width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:rgba(0,0,0,.28);color:#fff!important;font-weight:800;font-size:14px;border:1px solid var(--ba3)}
  html body #tb-screen #tb-box .tb-bots .bb{width:28px!important;height:28px!important;min-width:0!important;padding:0!important;margin:0!important;border-radius:9px!important;border:0!important;background:var(--ba)!important;color:var(--bk)!important;font:900 18px/1 system-ui!important;cursor:pointer;box-shadow:0 2px 0 var(--ba3)!important;flex:none}
  html body #tb-screen #tb-box .tb-bots .bb:active{transform:translateY(2px);box-shadow:none!important}html body #tb-screen #tb-box .tb-bots .bb:disabled{opacity:.3;cursor:not-allowed;box-shadow:none!important}
  html body #tb-screen #tb-box .tb-bots .bl{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}
  html body #tb-screen #tb-box .tb-bots .bc{display:inline-flex;align-items:center;gap:5px;padding:3px 3px 3px 9px!important;border-radius:999px!important;background:rgba(0,0,0,.26)!important;border:1px solid var(--ba3)!important;font-size:12.5px;color:#fff!important}
  html body #tb-screen #tb-box .tb-bots .bc i{font-style:normal;color:#fff!important;white-space:nowrap}
  html body #tb-screen #tb-box .tb-bots .bc::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ba);flex:none;margin-right:-1px}
  html body #tb-screen #tb-box .tb-bots .bc.easy::before{background:#6fdc8c}html body #tb-screen #tb-box .tb-bots .bc.hard::before{background:#ff6b5a;box-shadow:0 0 6px #ff6b5a}
  html body #tb-screen #tb-box .tb-bots .bc select,html body #tb-screen #tb-box .tb-bots .bc em{appearance:none;-webkit-appearance:none;border:0!important;border-radius:999px!important;padding:3px 9px!important;height:auto!important;min-height:0!important;width:auto!important;margin:0!important;
    font:800 11.5px system-ui!important;font-style:normal!important;background:var(--ba)!important;color:var(--bk)!important;cursor:pointer;box-shadow:none!important;text-align:center}
  html body #tb-screen #tb-box .tb-bots .bc select option{color:#222;background:#fff}
  #tb-box .bi{width:24px;height:24px;object-fit:contain;vertical-align:-7px;margin-right:4px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));pointer-events:none}.bh .bi{width:28px;height:28px;vertical-align:-9px}.bc .bi{width:20px;height:20px;margin:0 -1px 0 -4px;vertical-align:middle}.bc::before{display:none!important}
  /* ===== hẹn giờ: theo màu từng game ===== */
  html[data-kind] body #tb-screen #tb-box:has(.tb-sform){background:var(--th-glyph,none),linear-gradient(160deg,var(--th-bg2),var(--th-bg))!important;background-size:52px 52px,auto!important;border:1.5px solid var(--th-acc3)!important;color:#fff!important}
  html[data-kind] body #tb-screen #tb-box .tb-sform h2{color:var(--th-acc)!important;-webkit-text-fill-color:var(--th-acc)!important;background:none!important;text-shadow:0 2px 4px rgba(0,0,0,.35)!important}html[data-kind] body #tb-screen #tb-box .tb-sform .sub,html[data-kind] body #tb-screen #tb-box .tb-sform label,html[data-kind] body #tb-screen #tb-box .tb-sform .hint{color:rgba(255,255,255,.78)!important}html[data-kind] body #tb-screen #tb-box .tb-sform .hint b{color:var(--th-acc)}
  html[data-kind] body #tb-screen #tb-box .tb-sform .seg button{background:rgba(0,0,0,.25)!important;border:1.5px solid var(--th-acc3)!important;color:#fff!important}
  html[data-kind] body #tb-screen #tb-box .tb-sform .seg button.on{background:var(--th-acc)!important;border-color:var(--th-acc)!important;color:var(--th-bg)!important}
  html[data-kind] body #tb-screen #tb-box .tb-sform input[type=time]{background:rgba(255,255,255,.94)!important;border:1.5px solid var(--th-acc3)!important;color:#222!important}
  html[data-kind] body #tb-screen #tb-box .tb-sform .tbtn.pri{background:var(--th-acc)!important;color:var(--th-bg)!important;border-color:var(--th-acc)!important;box-shadow:0 3px 0 var(--th-acc3)!important}
  html[data-kind] body #tb-screen #tb-box .tb-sform .tbtn:not(.pri){background:rgba(0,0,0,.25)!important;color:#fff!important;border:1.5px solid var(--th-acc3)!important}
  html[data-kind] body #tb-screen #tb-box .tb-sch{background:var(--th-glyph,none),linear-gradient(150deg,var(--th-bg2),var(--th-bg))!important;background-size:46px 46px,auto!important;border:1.5px solid var(--th-acc3)!important;color:#fff!important}
  html[data-kind] body #tb-screen #tb-box .tb-sch b{color:var(--th-acc)!important}html[data-kind] body #tb-screen #tb-box .tb-sch small{color:rgba(255,255,255,.78)!important}html[data-kind] body #tb-screen #tb-box .tb-sch .cd{color:#fff!important}html[data-kind] body #tb-screen #tb-box .tb-sch .cd span{color:var(--th-acc)!important}
  html[data-kind] body #tb-screen #tb-box .tb-myss .r{background:rgba(0,0,0,.22)!important;border-color:var(--th-acc3)!important}
  /* ===== quản lý phòng: trao quyền, mời ra ===== */
  .tb-pc .ac .tbtn.sm.own{border-color:#e8b84a!important;color:#8a5a00!important;background:#fff8e1!important}
  .tb-pc .ac .tbtn.sm.kick{border-color:#f3b7ae!important;color:#b42318!important;background:#fff5f4!important}
  .tb-pc.bot{opacity:.92}.tb-pc.bot .av{background:#e9e2d6!important;color:#5b4a36!important;font-size:16px}
  .tb-mg{display:flex;flex-direction:column;gap:6px;text-align:left}.tb-mg .r{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:var(--v-paper,#fff8ef);border:1px solid var(--v-line,#e6d6c2)}
  .tb-mg .r b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  /* ===== phòng hẹn giờ ===== */
  .tb-sch{display:flex;align-items:center;gap:10px;margin:8px 0;padding:9px 12px;border-radius:14px;background:linear-gradient(135deg,#fff4e0,#ffe7c2);border:1.5px solid #f0c27a;color:#6b3d00;text-align:left}
  .tb-sch .ic{font-size:26px}.tb-sch b{display:block;font-size:15px}.tb-sch small{font-size:12.5px;opacity:.85}.tb-sch .cd{margin-left:auto;white-space:nowrap;font:800 22px/1 var(--v-disp,system-ui);color:#c2410c;font-variant-numeric:tabular-nums;text-align:right}
  .tb-sch .cd span{display:block;font:600 11px/1.2 system-ui;color:#8a5a00}
  .tb-myss{margin-top:8px;display:flex;flex-direction:column;gap:5px}.tb-myss .r{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.1);border:1px solid rgba(255,220,160,.28);font-size:13px;color:#fff3df}
  .tb-myss .r b{flex:1;min-width:0}.tb-myss .r .tbtn.sm{flex:none}
  .tb-sform .seg{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0 8px}.tb-sform .seg button{flex:1;min-width:84px;padding:8px 6px;border-radius:10px;border:1.5px solid var(--v-line,#e6d6c2);background:#fff;font-weight:700;cursor:pointer;color:var(--v-ink,#333)}
  .tb-sform .seg button.on{background:var(--v-or,#f97316);border-color:var(--v-or,#f97316);color:#fff}
  .tb-sform input[type=time]{font-size:20px;padding:6px 10px;border-radius:10px;border:1.5px solid var(--v-line,#e6d6c2);width:100%;box-sizing:border-box}
  .tb-sform .hint{font-size:12.5px;color:var(--v-slate,#6b7280);margin-top:4px}
  #tb-manage{display:none!important}
  .tb-pc .nm{min-width:64px}.tb-pc .ac{max-width:72%}
  html body #tb-screen #tb-box .tb-pc .ac .tbtn.sm.own{background:#fff4d6!important;color:#8a5a00!important;border-color:#e8b84a!important}
  html body #tb-screen #tb-box .tb-pc .ac .tbtn.sm.kick{background:#fff1ef!important;color:#b42318!important;border-color:#f3b7ae!important}
/* phòng chờ nhiều người: xem core/lobby-room.js */
  `;
  /* mở luật chi tiết dạng lớp phủ toàn màn hình, không rời ván */
  function rulesPage(url){
    let ov=document.getElementById('tb-rpage');
    if(!ov){ const st=document.createElement('style'); st.textContent=`#tb-rpage{position:fixed;inset:0;z-index:2147483001;display:flex;flex-direction:column;background:#F2F6FC}#tb-rpage .rb{display:flex;gap:8px;align-items:center;padding:8px 10px;background:#fff;border-bottom:1.5px solid #DFE6F1}#tb-rpage .rb b{flex:1;color:#1D2A4A;font:800 18px "Baloo 2",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tb-rpage .rb button,#tb-rpage .rb a{font:600 14px "Be Vietnam Pro",sans-serif;color:#fff;background:#FF8A1E;box-shadow:0 3px 0 #D96A00;border:0;border-radius:999px;padding:7px 12px;cursor:pointer;text-decoration:none;white-space:nowrap}#tb-rpage iframe{flex:1;width:100%;border:0;background:#fff}`; document.head.appendChild(st);
      ov=document.createElement('div'); ov.id='tb-rpage';
      ov.innerHTML=`<div class="rb"><button type="button" class="x">← Quay lại ván</button><b>Luật chơi ${esc(CFG.title)}</b><a href="${url}" target="_blank" rel="noopener">Mở tab mới</a></div><iframe src="${url}${url.includes('?')?'&':'?'}ingame=1" title="Luật chơi"></iframe>`;
      document.body.appendChild(ov); ov.querySelector('.x').onclick=()=>{ ov.style.display='none'; };
    } else ov.style.display='flex';
  }
  function shell(){
    if(!document.getElementById('v1-fonts')){ const lk=document.createElement('link'); lk.id='v1-fonts'; lk.rel='stylesheet'; const ts=document.querySelector('script[src*="core/table.js"]'); lk.href=ts?new URL('../fonts/fonts.css',ts.src).href:'../../fonts/fonts.css'; document.head.appendChild(lk); }
    const st=document.createElement('style'); st.textContent=CSS+(CFG.css||''); document.head.appendChild(st);
    /* Sảnh điện thoại dùng chung kiểu đỏ rượu – vàng kim + ảnh bìa game (core/lobby-skin.css). Đá Quý có sảnh riêng nên bỏ qua */
    /* Nút trong màn hình phòng/sảnh: nhấn xuống thì lún + tối đi, thả ra thì nảy nhẹ — kể cả khi màn hình vẽ lại nút ngay lúc bấm
       (trước đây nút bị thay bằng nút mới tức thì nên không kịp thấy hiệu ứng nhấn). */
    if(!document.getElementById('tb-press-css')){ try{
      const st=document.createElement('style'); st.id='tb-press-css'; st.textContent=`
      html body #tb-screen #tb-box :is(button,summary,.tbtn).tb-prs{transform:scale(.94) translateY(1px)!important;filter:brightness(.9)!important;box-shadow:inset 0 3px 9px rgba(0,0,0,.42),inset 0 0 0 2px rgba(0,0,0,.14)!important;transition:transform .06s,filter .06s!important}
      @keyframes tbprs{0%{transform:scale(.92);filter:brightness(.82)}55%{transform:scale(1.03);filter:none}100%{transform:none;filter:none}}
      html body #tb-screen #tb-box :is(button,summary,.tbtn).tb-pop{animation:tbprs .24s ease-out!important}
      @media (prefers-reduced-motion:reduce){html body #tb-screen #tb-box :is(button,summary,.tbtn).tb-pop{animation:none!important}}`;
      document.head.appendChild(st);
      const Q='#tb-box button,#tb-box summary,#tb-box .tbtn', near=n=>{ const b=n&&n.closest&&n.closest(Q); return b&&!b.disabled?b:null; };
      const up=()=>document.querySelectorAll('#tb-box .tb-prs').forEach(x=>x.classList.remove('tb-prs'));
      document.addEventListener('pointerdown',e=>{ const b=near(e.target); if(b) b.classList.add('tb-prs'); },true);
      ['pointerup','pointercancel','dragstart','scroll'].forEach(k=>document.addEventListener(k,up,true));
      document.addEventListener('click',e=>{ if(!near(e.target)) return; const x=e.clientX, y=e.clientY, b0=near(e.target);
        requestAnimationFrame(()=>{ up(); const b=(b0&&b0.isConnected)?b0:near((x||y)?document.elementFromPoint(x,y):null); if(!b) return;
          b.classList.remove('tb-pop'); void b.offsetWidth; b.classList.add('tb-pop'); setTimeout(()=>b.classList.remove('tb-pop'),320); }); },true);
    }catch(e){} }
    if(!CFG.noLobbySkin&&!document.getElementById('lb-skin')){ try{ const me=[...document.scripts].find(x=>/core\/table\.js/.test(x.src||'')); if(me){ const lk=document.createElement('link'); lk.id='lb-skin'; lk.rel='stylesheet'; lk.href=me.src.replace(/table\.js(\?.*)?$/,'lobby-skin.css?v=5'); document.head.appendChild(lk); document.body.classList.add('lbskin'); document.documentElement.style.setProperty('--lb-cover','url("'+new URL(String(CFG.cover||'assets/cover.jpg'),location.href).href+'")'); } }catch(e){} }
    document.body.insertAdjacentHTML('afterbegin',`<div class="tb-bg"><i></i><i></i><i></i><i></i></div>
    <header class="tb-top"><button class="tbtn home" id="tb-home" title="Về trang chủ" aria-label="Về trang chủ">${TI.home}</button><h1>${esc(CFG.title)}</h1><div class="nv-ord" id="nv-ord" aria-label="Thứ tự lượt chơi"></div><span class="code" id="tb-code"></span><button class="tbtn tb-menu-btn" id="tb-menubtn" title="Thêm" aria-label="Thêm"><svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>
      <nav class="tb-dd" id="tb-dd"><button class="tbtn" id="tb-manage" style="display:none" title="Quản lý phòng">👑 Quản lý phòng</button><button class="tbtn" id="tb-chatbtn" style="display:none">${TI.chat} Trò chuyện<span class="bd" id="tb-unread" style="display:none"></span></button><button class="tbtn" id="tb-invite" style="display:none"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M19 8v6M16 11h6"/></svg> Mời bạn bè</button><button class="tbtn" id="tb-xem" style="display:none" title="Cho người khác xem ván"></button><button class="tbtn" id="tb-sound">${TI.sndOn} Cài đặt</button><button class="tbtn" id="tb-fs">${TI.fs} Toàn màn hình</button><button class="tbtn" id="tb-rules">${TI.rules} Luật chơi</button><button class="tbtn" id="tb-ask">${TI.ask} Hỏi đáp</button><button class="tbtn" id="tb-leave" style="display:none">${TI.leave} Rời phòng</button></nav></header>
    <div class="tb-wrap"><div id="tb-screen" class="tb-screen"><div class="tb-panel" id="tb-box"></div></div><div id="tb-game"></div></div>
    <div class="tb-chat" id="tb-chat"><div class="hd">Trò chuyện trong phòng <button class="tbtn" id="tb-chatx" style="padding:2px 8px">Đóng</button></div><div class="ls" id="tb-chatls"></div>
      <div class="qk">${(CFG.quick||['Hay quá!','Nhanh lên!','GG','Haha','Đỉnh!','Tiếc quá']).map(q=>`<button data-q="${q}">${q}</button>`).join('')}</div>
      <div class="stkr">${stkRow()}</div>
      <form id="tb-chatf" autocomplete="off"><input maxlength="80" placeholder="Nhắn cho cả phòng…"><button class="tbtn pri" type="submit">Gửi</button></form></div>
    <div class="tb-toast" id="tb-toast"></div><div class="tb-modal" id="tb-modal"><div class="tb-panel" id="tb-mbox"></div></div><canvas id="fxcanvas"></canvas><div id="tmsg"></div>`);
    try{ FX.setup(); }catch(e){}
    try{ navCss(); setTimeout(navTidy,600); setTimeout(navTidy,2500); }catch(e){}
    /* Menu ba chấm */
    const menuBtn=$('#tb-menubtn'), ddMenu=$('#tb-dd');
    if(menuBtn&&ddMenu){ menuBtn.onclick=e=>{ e.stopPropagation(); try{ navTidy(); navLegacy(); }catch(x){} try{ placeBug(); }catch(x){} try{ navGon(); }catch(x){} ddMenu.classList.toggle('open'); };
      document.addEventListener('click',e=>{ if(!e.target.closest('#tb-dd')&&!e.target.closest('#tb-menubtn')) ddMenu.classList.remove('open'); }); }
    /* Nút Home: hộp thoại xác nhận */
    const homeBtn=$('#tb-home');
    const hoiThoat=()=>{ const ph=!!ROOM&&MODE!=='watcher', choi=ph&&!!S&&!LOBBY&&!isOver(S)&&ME>=0;
      modal(ph?'Bạn có đồng ý thoát phòng không?':'Bạn có muốn rời đi không?','Bạn sẽ quay lại danh sách trò chơi.'+(choi?' Ghế của bạn vẫn được giữ, bấm <b>Vào lại</b> ở trang chủ để chơi tiếp.':''),
        [{t:'Có, rời đi',pri:1,f:()=>{ ghiRoi(1); leaveQuiet(); const u=ROOTP+'index.html'; window.GiuVan?GiuVan.di(u):location.href=u; }},{t:'Không'}]); const m=$('#tb-modal'); m.dataset.thoat='1'; };
    if(homeBtn){ homeBtn.onclick=e=>{ e.preventDefault(); hoiThoat(); }; }
    /* nút back của máy / trình duyệt: cùng bảng hỏi với nút ngôi nhà. Đang mở trang luật thì back là đóng luật; bảng hỏi đang mở mà back nữa thì coi như chọn Không */
    if(window.GiuVan) GiuVan.dat({ dang:()=>!!ROOM||(!!S&&!isOver(S)&&document.body.classList.contains('ingame')),
      hoi:()=>{ const rp=document.getElementById('tb-rpage'); if(rp&&rp.style.display!=='none'){ rp.style.display='none'; return; }
        const m=$('#tb-modal'); if(m.classList.contains('show')&&m.dataset.thoat){ closeModal(); return; } hoiThoat(); m.style.zIndex='2147483000'; /* nằm trên mọi bảng riêng của game (chọn người cướp, bỏ bài, xúc xắc…) */ } });
    /* Cài đặt: âm thanh (chung, hiệu ứng, nhạc nền, báo lượt, giọng đọc, rung) + màn hình (sáng/tối/bảo vệ mắt, độ sáng).
       Nạp core/caidat.js lần đầu bấm; lỗi mạng thì quay về bật/tắt tiếng như cũ để không bao giờ kẹt. */
    const camTat=()=>{ SFX.init(); SFX.on=!SFX.on; $('#tb-sound').innerHTML=(SFX.on?TI.sndOn:TI.sndOff)+' Cài đặt'; };
    $('#tb-sound').onclick=()=>{ SFX.init(); try{ ngCaiDat(); }catch(e){}
      if(window.PBGcd) return PBGcd.open();
      const e=document.createElement('script'); e.src=ROOTP+'core/caidat.js?v=1';
      e.onload=()=>{ if(window.PBGcd) PBGcd.open(); else camTat(); };
      e.onerror=camTat; document.head.appendChild(e); };
    /* Nút toàn màn hình */
    const fsBtn=$('#tb-fs'); if(fsBtn){
      const tgl=()=>{ try{ if(document.fullscreenElement||document.webkitFullscreenElement){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); } else { const el=document.documentElement; (el.requestFullscreen||el.webkitRequestFullscreen).call(el); } }catch(e){} };
      const sync=()=>{ const on=!!(document.fullscreenElement||document.webkitFullscreenElement); fsBtn.innerHTML=(on?TI.fsx:TI.fs)+' '+(on?'Thu nhỏ':'Toàn màn hình'); fsBtn.title=on?'Thoát toàn màn hình (Esc)':'Toàn màn hình (F11)'; fsBtn.setAttribute('aria-label',fsBtn.title); fsBtn.classList.toggle('on',on); };
      fsBtn.onclick=tgl;
      if(!document.__tbfsBind){ document.__tbfsBind=1; ['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{ const b=document.getElementById('tb-fs'); if(b){ const on=!!(document.fullscreenElement||document.webkitFullscreenElement); b.innerHTML=(on?TI.fsx:TI.fs)+' '+(on?'Thu nhỏ':'Toàn màn hình'); b.title=on?'Thoát toàn màn hình (Esc)':'Toàn màn hình (F11)'; b.setAttribute('aria-label',b.title); b.classList.toggle('on',on); } })); }
      sync();
    }
    $('#tb-rules').onclick=()=>{ if(CFG.rulesUrl){ rulesPage(CFG.rulesUrl); try{ ngHoi(); }catch(e){} } else modal('Luật chơi', CFG.rules, [{t:'Đã hiểu',pri:1}]); };
    $('#tb-ask').onclick=()=>{ const go=()=>HELP.toggle(CFG.id); if(window.HELP) go(); else { const a=document.createElement('script'); a.src=ROOTP+'core/helper.js?v=9'; a.onload=go; document.head.appendChild(a); } };
    $('#tb-xem').onclick=()=>{ const X=XEM(); if(!X) return; X.dat(!X.bat()); toast(X.bat()?'Ván này hiện trên trang chủ, ai cũng vào xem được. Bài kín đã được che':'Đã tắt. Không ai xem được ván này nữa'); };
    $('#tb-leave').onclick=askLeave; $('#tb-manage').onclick=manageRoom;
    $('#tb-chatbtn').onclick=()=>{ $$('#tb-chat .stkr').forEach(r=>r.innerHTML=stkRow()); $('#tb-chat').classList.toggle('show'); unread=0; renderChat(); };
    $('#tb-chatx').onclick=()=>$('#tb-chat').classList.remove('show');
    document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-stk]'); if(!b) return; if(Date.now()-(window.__stkT||0)<1500) return; window.__stkT=Date.now(); chatSend('::'+b.dataset.stk); });
    $('#tb-chatf').onsubmit=e=>{ e.preventDefault(); const i=$('#tb-chatf input'); if(chatSend(i.value)) i.value=''; };
    $$('.tb-chat .qk button').forEach(b=>b.onclick=()=>chatSend(b.dataset.q));
    document.addEventListener('pointerdown',()=>SFX.init());
  }
  function toast(msg, big){ const d=document.createElement('div'); if(big) d.className='big'; d.innerHTML=msg; $('#tb-toast').appendChild(d); setTimeout(()=>d.remove(),3000); }
  function modal(title, html, btns){ { const m=$('#tb-modal'); delete m.dataset.thoat; m.style.zIndex=''; }
    $('#tb-mbox').innerHTML=`<h2>${title}</h2><div class="tb-mbody" style="line-height:1.5;margin:10px 0">${html}</div><div class="tb-grid"></div>`;
    const g=$('#tb-mbox .tb-grid'); (btns&&btns.length?btns:[{t:'Đóng',pri:1}]).forEach(b=>{ const e=document.createElement('button'); e.className='tbtn'+(b.pri?' pri':''); e.textContent=b.t; e.onclick=()=>{ closeModal(); b.f&&b.f(); }; g.appendChild(e); });
    $('#tb-modal').classList.add('show');
  }
  function closeModal(){ const m=$('#tb-modal'); m.classList.remove('show'); m.style.zIndex=''; delete m.dataset.thoat; }
  /* ===== Báo lỗi ngay trong game: nút "🐞 Báo lỗi" nằm ngay sau mục "Tải app" trong menu ⋮ (không có thì sau "Hỏi đáp") ===== */
  function placeBug(){ const dd=document.getElementById('tb-dd'); if(!dd||document.getElementById('tb-bug')) return;
    const b=document.createElement('button'); b.type='button'; b.className='tbtn'; b.id='tb-bug'; b.innerHTML='🐞 Báo lỗi';
    const app=[...dd.querySelectorAll('button')].find(x=>/Tải app/.test(x.textContent||''));
    const anchor=app||document.getElementById('tb-ask'); if(anchor) anchor.after(b); else dd.appendChild(b);
    b.onclick=e=>{ e.stopPropagation(); dd.classList.remove('open'); openBug(); }; }
  /* ===== Menu ba chấm GỌN trong ván, giống Thương Nhân Đá Quý (Phi 27/12, 30/12: "sửa hết game thanh menu cũng thế"):
     chỉ còn Toàn màn hình, Cài đặt, hiệu ứng, lịch sử, trò chuyện, quản lý phòng, mic/loa, luật chơi và nút riêng của game.
     Tin cổ vũ, Cho người khác xem vào trong Cài đặt; Hỏi đáp nằm cuối trang Luật chơi; phóng to/thu nhỏ bàn gộp một dòng.
     Bỏ khỏi menu trong ván: Bạn bè, Tài khoản, Tải app, Báo lỗi, Pet, Mời bạn bè (vẫn có ở trang chủ, phòng chờ).
     Chỉ ẨN (không xoá) để mã khác vẫn bấm được; ra khỏi ván thì hiện lại như cũ. */
  const NG_AN=/^(Hiệu ứng|Mức hiệu ứng|Vừa màn hình|Rời ván đấu|Thêm chức năng|Bạn bè|Tài khoản|Tải app|Báo lỗi|Pet|Hỏi đáp|Âm thanh|Mời bạn bè|Tin cổ vũ|Cho người khác xem|\d+ người đang xem)/i, NG_ID={'pbg-topfr':1,'tb-bug':1,'tb-pet':1,'tb-ask':1,'tb-cv':1,'tb-xem':1,'tb-invite':1};
  const ngTen=b=>{ const l=b.querySelector('.nv-lb'); return ((l?l.textContent:b.textContent)||b.title||'').replace(/\s+/g,' ').replace(/^[^\p{L}\d]+/u,'').trim(); };
  function navGon(){ const dd=document.getElementById('tb-dd'); if(!dd) return; const trong=document.body.classList.contains('ingame');
    const ds=[...dd.querySelectorAll(':scope>button,:scope>a,#nv-xt>button')];
    ds.forEach(b=>b.classList.remove('nv-an')); let zr=document.getElementById('nv-zm'); ngHieuUng(dd,trong); ngTin(dd,trong); if(!trong){ if(zr) zr.hidden=true; return; }
    const fsOk=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled), xem=document.body.classList.contains('xem')||MODE==='watcher';
    const da={}, zin=[], zout=[]; { const f=document.getElementById('tb-fs'); if(f&&fsOk) da[ngTen(f).toLowerCase()]=1; }
    ds.forEach(b=>{ const t=ngTen(b); let an=NG_ID[b.id]||NG_AN.test(t);
      if(b.id==='tb-fs') an=!fsOk;                                   /* iPhone không bật được toàn màn hình: không hiện mục bấm vào không có gì */
      else if(b.id==='tb-leave') an=an||xem;                          /* người xem: nút Trang chủ đã là rời đi */
      else if(/^Phóng to/i.test(t)&&!/^Phóng to (bảng|ô)/i.test(t)){ zin.push(b); an=true; }
      else if(/^Thu nhỏ/i.test(t)&&!/màn hình/i.test(t)){ zout.push(b); an=true; }
      const k=t.toLowerCase(); if(!an&&k&&b.id!=='tb-fs'&&b.style.display!=='none'&&getComputedStyle(b).display!=='none'){ if(da[k]) an=true; else da[k]=1; }  /* hai dòng cùng chữ: giữ một (dòng đang ẩn sẵn và nút Toàn màn hình chung không tính) */
      if(an) b.classList.add('nv-an'); });
    if(zin.length||zout.length){ if(!zr){ zr=document.createElement('div'); zr.id='nv-zm'; zr.className='nv-zm'; zr.innerHTML='<span class="nv-ic">⤢</span><span class="nv-lb">Cỡ bàn</span><button type="button" data-z="-1" aria-label="Thu nhỏ bàn">−</button><button type="button" data-z="1" aria-label="Phóng to bàn">+</button><button type="button" data-z="0" aria-label="Vừa màn hình">⤢</button>';
        zr.addEventListener('click',e=>{ e.stopPropagation(); const z=e.target.closest('[data-z]'); if(!z) return; const L=z.dataset.z==='0'?zr._vua:z.dataset.z==='1'?zr._in:zr._out; if(L&&L[0]) L[0].click(); }); }
      zr._in=zin; zr._out=zout; zr._vua=ds.filter(b=>/^Vừa màn hình/i.test(ngTen(b))); zr.querySelector('[data-z="0"]').hidden=!zr._vua.length; const ref=document.getElementById('tb-sound'); if(zr.parentNode!==dd||zr.nextSibling!==ref) dd.insertBefore(zr,ref&&ref.parentNode===dd?ref:null); zr.hidden=false; }
    else if(zr) zr.hidden=true; }
  /* Hiệu ứng 3 mức ngay trong menu như Đá Quý (Phi 30/12: "có nút điều chỉnh chất lượng"). Game có mức riêng thì ghi đúng khoá của game đó; nút cũ nằm giữa bàn đã ẩn. */
  const FXK={'bien-muoi':'bm-fx','bon-mau':'bm-fx','tiec-sushi':'ts-fx','meo-no':'mn-fx','side-effects':'se-fx','dao-khai-hoang':'kh-fx'}, FXB={'dao-khai-hoang':['.kfx',/Đẹp/],'chess-3d':['[data-a="lite"]',/Đẹp/]};
  function fxLay(){ const chung=typeof FXMODE!=='undefined'?FXMODE:'lite'; if(chung==='off') return 'off'; const nb=FXB[CFG.id], b=nb&&document.querySelector(nb[0]); if(b) return nb[1].test(b.textContent)?'full':'lite';
    const k=FXK[CFG.id], v=k&&ls.get(k); return v==='full'||v==='lite'||v==='off'?v:(v==='auto'||k?'lite':chung); }
  function fxDat(m){ if(!['full','lite','off'].includes(m)) return; try{ FXMODE=m; ls.set('pbg-fx',m); applyFxMode(); }catch(e){}
    const k=FXK[CFG.id]; if(k&&CFG.id!=='dao-khai-hoang') ls.set(k,m==='off'&&!/^(bien-muoi|tiec-sushi)$/.test(CFG.id)?'lite':m);
    const nb=FXB[CFG.id], b=nb&&document.querySelector(nb[0]); if(b&&nb[1].test(b.textContent)!==(m==='full')) b.click();
    if(S&&document.body.classList.contains('ingame')) try{ draw(); }catch(e){} }
  function ngHieuUng(dd,trong){ let h=document.getElementById('nv-hu'); if(!trong){ if(h) h.hidden=true; return; }
    if(!h){ h=document.createElement('div'); h.id='nv-hu'; h.className='nv-hu'; h.innerHTML='<p><span class="nv-ic">✦</span>Hiệu ứng</p><div role="group" aria-label="Hiệu ứng"><button type="button" data-hu="full">Đầy đủ</button><button type="button" data-hu="lite">Nhẹ</button><button type="button" data-hu="off">Tắt</button></div>';
      h.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('[data-hu]'); if(!b) return; fxDat(b.dataset.hu); ve(b.dataset.hu); dd.classList.add('open'); /* Cờ Vua 3D: bấm nút cũ làm menu đóng */ }); }
    const ve=m=>h.querySelectorAll('[data-hu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hu===m)); ve(fxLay());
    const s=document.getElementById('tb-sound'); if(s&&s.parentNode===dd){ if(s.nextSibling!==h) s.after(h); } else if(h.parentNode!==dd) dd.appendChild(h); h.hidden=false; }
  /* Tin nhắn: đang ở phòng có người thì đã có dòng trò chuyện của phòng, chỉ hiện một trong hai */
  function ngTin(dd,trong){ let b=document.getElementById('nv-tin'); const c=document.getElementById('tb-chatbtn'), coChat=c&&dd.contains(c)&&c.style.display!=='none'&&getComputedStyle(c).display!=='none', co=trong&&!coChat&&window.PBG&&PBG.openMsgr;
    if(!co){ if(b) b.hidden=true; return; }
    if(!b){ b=document.createElement('button'); b.type='button'; b.id='nv-tin'; b.className='tbtn'; b.innerHTML=TI.chat+' <span class="nv-lb">Tin nhắn</span>'; b.onclick=e=>{ e.stopPropagation(); dd.classList.remove('open'); try{ PBG.openMsgr(); }catch(x){} }; const r=document.getElementById('tb-rules'); if(r&&r.parentNode===dd) r.before(b); else dd.appendChild(b); }
    b.hidden=false; }
  /* Cài đặt trong ván: thêm phần "Trong ván" (Cho người khác xem, Tin cổ vũ) như Đá Quý. Bảng Cài đặt vẽ lại mỗi lần gạt nút nên phải gắn lại. */
  function ngCaiDat(){ if(CFG.id==='da-quy'||!document.body.classList.contains('ingame')) return; let lan=0; const cho=setInterval(()=>{ const bd=document.querySelector('.cd-ov .cd-bd'); if(!bd&&++lan<60) return; clearInterval(cho); if(!bd) return; ngGan(bd); if(!bd._ng){ bd._ng=1; new MutationObserver(()=>ngGan(bd)).observe(bd,{childList:true}); } },50); }
  function ngGan(bd){ if(bd.querySelector('.nv-cd')||bd.querySelector('.dq-cd')||!document.body.classList.contains('ingame')) return; const X=XEM(), cv=window.PBG&&PBG.coVu, v=document.createElement('div'); v.className='nv-cd'; v.innerHTML='<div class="cd-sec">Trong ván</div>';
    const hang=(ten,phu,bat,bam)=>{ const r=document.createElement('div'); r.className='cd-row'; r.innerHTML='<div class="cd-lb">'+esc(ten)+'<small>'+esc(phu)+'</small></div><button type="button" class="cd-sw" role="switch" aria-label="'+esc(ten)+'"></button>'; const sw=r.lastChild; sw.setAttribute('aria-checked',bat()); sw.onclick=()=>{ bam(); sw.setAttribute('aria-checked',bat()); }; v.appendChild(r); };
    const bx=document.getElementById('tb-xem'); if(X&&bx&&MODE!=='watcher'&&!document.body.classList.contains('xem')&&bx.style.display!=='none'){ const n=X.so?X.so():0; hang('Cho người khác xem',n?n+' người đang xem':'Ván hiện trên trang chủ, bài kín được che',X.bat,()=>bx.click()); }
    const bc=document.getElementById('tb-cv'); if(cv&&bc&&!document.body.classList.contains('xem')) hang('Tin cổ vũ','Dòng tin ngắn trên thanh trên cùng',cv.bat,()=>bc.click());
    if(v.children.length>1) bd.prepend(v); }
  /* Hỏi đáp luật chơi: nút ở cuối trang Luật chơi (thay cho dòng Hỏi đáp trong menu) */
  function ngHoi(){ if(CFG.id==='da-quy') return; const tr=document.getElementById('tb-rpage'); if(!tr||tr.querySelector('.nv-hoi')) return; const d=document.createElement('div'), b=document.createElement('button'); d.className='rb nv-hoi'; d.style.cssText='border:0;border-top:1.5px solid #DFE6F1;padding-bottom:calc(11px + env(safe-area-inset-bottom,0px))';
    b.type='button'; b.textContent='Hỏi đáp luật chơi'; b.style.cssText='flex:1;max-width:360px;margin:auto;min-height:40px'; b.onclick=()=>{ tr.style.display='none'; const a=document.getElementById('tb-ask'); if(a) a.click(); }; d.appendChild(b); tr.appendChild(d); }
  function openBug(prev,err){ const cats=['Lỗi hiển thị / bố cục','Lỗi khi chơi (luật, bot, điểm)','Lỗi phòng / mạng / đăng nhập','Ý kiến khác'];
    modal('Báo lỗi cho chúng tôi',`<p style="margin:0 0 8px;color:#5b5346">Mô tả lỗi, bạn đang làm gì và lỗi hiện ra thế nào. Cảm ơn bạn đã giúp 1 Ván tốt hơn!</p>`+
      `<select id="tb-bugcat" style="width:100%;margin-bottom:8px;padding:8px;border-radius:8px;border:1px solid #d8cfbd">${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select>`+
      `<textarea id="tb-bugtxt" rows="5" maxlength="1500" placeholder="Ví dụ: bấm Rút bài xong thì bài không hiện..." style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #d8cfbd;font:inherit">${esc(prev||'')}</textarea>`+
      `<div style="color:#b42318;min-height:18px;font-size:13px;margin-top:4px">${esc(err||'')}</div>`,
      [{t:'Gửi báo lỗi',pri:1,f:()=>{ const txt=((document.getElementById('tb-bugtxt')||{}).value||'').trim(), cat=(document.getElementById('tb-bugcat')||{}).value||'';
        if(txt.length<5){ openBug(txt,'Bạn mô tả thêm một chút nhé (ít nhất 5 ký tự).'); return; }
        sendBug({cat,text:txt}).then(ok=>{ if(ok) modal('Đã nhận báo lỗi','Cảm ơn bạn! Chúng tôi sẽ xem xét sớm.',[{t:'Đóng',pri:1}]); else openBug(txt,'Chưa gửi được lúc này. Bạn thử lại sau ít phút nhé.'); }); }},
       {t:'Hủy'}]); }
  function sendBug(p){ const P=window.PBG; const rec=Object.assign({},p,{at:Date.now(),game:CFG.id,title:CFG.title,mode:MODE,page:location.pathname,ua:(navigator.userAgent||'').slice(0,160),vw:innerWidth,vh:innerHeight,uid:(P&&P.user&&P.user.uid)||null});
    if(!(P&&P.db&&P.fbOK)) return Promise.resolve(false);
    return P.db.collection('bugReports').add(rec).then(()=>true,()=>false); }
  const inLobby=()=>ROOM&&!document.body.classList.contains('ingame')&&(MODE==='host'?LOBBY:!S)&&document.querySelector('#tb-box .tb-lobby');
  window.addEventListener('pbg-rel',()=>{ if(inLobby()) lobby(); }); window.addEventListener('pbg-pc',()=>{ if(inLobby()) lobby(); });
  function acct(){ const P=window.PBG; let rk=null; try{ if(P&&P.user&&P.prog&&P.prog.rtier&&P.prog.G) rk=P.prog.rtier(P.prog.G()).k||null; }catch(e){} return P&&P.user?{uid:P.user.uid, av:(P.prof&&P.prof.avatar)||null, rk}:{uid:null,av:null,rk:null}; }
  /* thông tin tài khoản của người ngồi ghế i: {av,rk}; máy hoặc khách chưa đăng nhập thì null */
  const SEEN={};
  function seatInfo(i){ const s=S&&S.seats&&S.seats[i]; if(s&&s.bot&&s.ai&&typeof s.av==='string') return {av:s.av,rk:null,ai:1}; if(!s||s.bot) return null; let a=null; if(i===ME) a=acct(); else { const q=PEERS.find(p=>p.presence&&((s.peer&&p.peer===s.peer)||(s.pid&&String(p.presence.pid||'')===String(s.pid)))); if(q) a=q.presence; }
    const key=s.pid||('#'+i); if(a) SEEN[key]={av:typeof a.av==='string'?a.av:null,rk:a.uid&&Number.isInteger(a.rk)&&a.rk>=1&&a.rk<=12?a.rk:null}; return SEEN[key]||null; }
  let lastAcct=''; setInterval(()=>{ const a=acct(), k=a.uid+'|'+a.av+'|'+a.rk; if(k!==lastAcct){ lastAcct=k; if(ROOM) ROOM.presence(a).catch(()=>{}); if(inLobby()) lobby(); } },1500);
  function avHTML(av,name,i){ const u=window.PBGav?PBGav(av):(av&&/^https?:/.test(av)?av:null); return u?`<span class="av im"><img src="${esc(u)}" alt=""></span>`:av?`<span class="av em">${esc(av)}</span>`:avatar(name,i); }
  /* ảnh game không có chữ tiêu đề (art-wide.jpg, tạo bằng tools/mkart.py) */
  function noTitle(u){ return String(u||'').replace(/cover(-16x9)?\.jpg(\?v=\d+)?/,'art-wide.jpg?v=1'); }
  function coverUrl(){ return noTitle(CFG.cover||CFG.teaserPoster||'assets/cover.jpg'); }
  function artHtml(){ const c=esc(coverUrl()); return `<div class="hr-art" aria-hidden="true"><i style="background-image:url('${c}')"></i><img src="${c}" alt="" onerror="this.style.display='none'"></div>`; }
  function box(html,hero){ if(window.PBGroom) PBGroom.off(); document.body.classList.remove('ingame'); const _o=document.getElementById('nv-ord'); if(_o){ _o.innerHTML=''; _o._k=''; } document.body.classList.remove('nv-has'); const b=$('#tb-box'); b._last=null;
    b.classList.remove('hero'); b.innerHTML=hero?`<div class="hr-main">${html}</div>${artHtml()}`:html; if(hero) b.classList.add('hero'); }
  /* chip nhỏ (avatar tài khoản + huy hiệu Rank) cho các game có khung người chơi riêng; người máy / khách → chuỗi rỗng, giữ nguyên giao diện cũ */
  /* ghế i kèm tài khoản: ghế của chính mình mà chưa có uid (ván chơi với máy, ván cũ, chơi lại…) thì lấy tài khoản đang đăng nhập */
  function seatAcc(i){ const st=S&&S.seats&&S.seats[i]; if(!st||st.bot) return st; if(!st.uid&&i===ME){ const A=acct(); if(A.uid) return Object.assign({},st,{uid:A.uid,av:A.av||st.av}); } return st; }
  function chip(i,size){ const P=window.PBG, st=seatAcc(i); if(st&&st.bot&&!st.ai){ const z=botAv(st.name,{nt:1}); return z?'<span class="pcs '+(size||'s')+'">'+z+'</span>':''; } if(!P||!P.pc||!st||st.bot||!st.uid) return ''; return '<span class="pcs '+(size||'s')+'">'+P.pc.chip(st,{bg:COLORS[i%COLORS.length]})+'</span>'; }
  /* avatar cung hoàng đạo của ghế máy (theo TÊN ghế nên cố định suốt trận, kể cả khi kết nối lại) */
  function botAv(name,o){ const Z=ZB(); return (Z&&Z.av(name,o))||''; }
  function avatar(name,i){ const letter=`<span class="av" style="background:${COLORS[i%COLORS.length]}">${esc((name||'?').charAt(0).toUpperCase())}</span>`;
    const P=window.PBG, st=seatAcc(i); if(st&&st.bot&&!st.ai&&st.name===name){ const z=botAv(name); if(z) return z; }
    if(!P||!P.pc||!st||st.name!==name||st.bot||!st.uid) return letter;
    return P.pc.chip(st,{letter,bg:COLORS[i%COLORS.length]}); }


  /* ---------- Máy chơi cùng: danh sách máy, mỗi máy một độ khó (Dễ / Trung bình / Khó) ---------- */
  const BKIND=()=>{ const k=document.documentElement.getAttribute('data-kind'); return ['casino','elegant','playful','adventure'].includes(k)?k:'adventure'; };
  const BIMG=n=>'../../core/img/bot/'+BKIND()+'-'+n+'.webp';
  const LVLS=[['easy','Dễ'],['med','Trung bình'],['hard','Khó']];
  const LVT=v=>(LVLS.find(x=>x[0]===v)||LVLS[1])[1];
  /* Tên + avatar máy: 12 cung hoàng đạo dùng chung (core/bots.js). ZORD = thứ tự ngẫu nhiên của phòng này,
     máy thứ i lấy cung thứ i nên không trùng nhau; chủ phòng gửi ZORD qua presence để khách thấy đúng tên trong phòng chờ. */
  const ZB=()=>window.PBGbot||null;
  let ZORD=null;
  const zNew=()=>{ const Z=ZB(); ZORD=Z?Z.shuffle():null; return ZORD; };
  const zSet=o=>{ const Z=ZB(); if(Z&&Z.valid(o)) ZORD=o.slice(); };
  const zNames=ord=>{ const Z=ZB(); if(!Z) return Array.from({length:24},(_,i)=>'Bot '+(i+1)); const o=Z.valid(ord)?ord:(ZORD||zNew()); return Array.from({length:24},(_,i)=>Z.nameAt(o,i)); };
  const BOTN=()=>zNames();
  const zImg=(name,cls,lv)=>{ const Z=ZB(); return (Z&&Z.img(name,cls+' zav'))||`<img class="${cls}" src="${BIMG(lv)}" alt="" draggable="false">`; };
  const zTag=()=>{ const Z=ZB(); return Z?Z.tag:''; };
  const botKey=()=>'bg-bots-'+CFG.id;
  const botMax=()=>Math.max(1,(CFG.maxPlayers||4)-1);
  const botMin=()=>Math.max(1,(CFG.minPlayers||2)-1);
  function botsLoad(){ try{ const a=JSON.parse(ls.get(botKey())||'null'); if(Array.isArray(a)&&a.length&&a.every(x=>LVLS.some(l=>l[0]===x))) return a.slice(0,botMax()); }catch(e){}
    const o=CFG.botOptions||[1,2,3]; const n=Math.min(botMax(),Math.max(botMin(),CFG.defaultBots||o[Math.min(1,o.length-1)])); return Array(n).fill(ls.get('bg-diff')||'med'); }
  const botSeats=(L,ais)=>L.map((lv,i)=>{ const a=ais&&ais[i]&&AIX()&&AIX().get(ais[i]); return a?{name:a.name, bot:true, lvl:lv, ai:a.id, av:a.av}:{name:BOTN()[i]||('Máy '+(i+1)), bot:true, lvl:lv}; });
  let MB=null, LB=[];
  /* ---------- Quản lý phòng: mời ra, trao quyền chủ phòng ---------- */
  const KICK=new Set(); let XFER=null, XDONE=0, SCHED=null;
  /* ---------- Menu ---------- */
  // Hai cặp trò chơi dùng cùng tiền tố mạng. Chỉ tách khóa lưu cục bộ.
  function roomHistoryKey(){
    return (CFG.prefix==='tl'||CFG.prefix==='bm' ? CFG.id : CFG.prefix)+'-last';
  }
  function lastRoom(){ try{ const v=JSON.parse(ls.get(roomHistoryKey())||'null'); if(v && Date.now()-v.t<6*3600e3) return v; }catch(e){} return null; }
  // Không đề xuất phòng của tài khoản khác trên máy này.
  function resumableRoom(){
    const v=lastRoom();
    return v && v.pid===PID && typeof v.code==='string' && /^[A-Z0-9]{4,6}$/.test(v.code)
      && ['guest','host'].includes(v.role) && Number.isFinite(v.t) && v.t<=Date.now() ? v : null;
  }
  async function returnToRoom(btn,code){
    if(!btn || btn.disabled) return;
    btn.disabled=true;
    await idReady();
    if(!btn.isConnected) return;
    const v=resumableRoom();
    if(!v || v.code!==code){ menu(); toast('Hãy kiểm tra tài khoản và mã phòng.'); return; }
    // Hỏi chủ phòng hiện tại trước, vì quyền chủ có thể đã chuyển khi mất mạng.
    return joinRoom(code,false,v);
  }
  function saveLast(role){ ls.set(roomHistoryKey(), JSON.stringify({code:CODE,rid:ROOM?.session||'', role, t:Date.now(), pid:PID, prv:rieng()?1:0, van:S&&!LOBBY&&!isOver(S)?1:0})); }
  /* ghi lại phòng này đang chờ hay đang chơi: chủ phòng tải lại trang ở phòng chờ thì mở lại đúng phiên, giữa ván thì không được mở phòng chờ đè lên ván */
  let vanLuu=-1; function luuVan(){ const v=S&&!LOBBY&&!isOver(S)?1:0; if(MODE!=='host'||!ROOM||v===vanLuu) return; vanLuu=v; saveLast('host'); }
  /* ===== Lỡ bấm back / đóng tab giữa ván: nhớ là "còn ván đang chờ" để mở lại là về đúng ghế (Phi 02/01/2027) =====
     choi:1  = lúc rời đi ván chưa xong và mình đang có ghế;  tuy:1 = tự bấm Rời phòng / Trang chủ (không tự kéo vào lại, chỉ nhắc).
     Chủ phòng cất thêm bản ván trên máy mình: không còn người thật nào giữ phòng thì mở lại đúng ván cũ thay vì phòng trống. */
  const GIU=30*60e3, VANKEY='bg-van-chu';
  function ghiRoi(tuy){ if(!ROOM||!CODE||(MODE!=='host'&&MODE!=='client')) return;
    const choi=!!S&&!LOBBY&&!isOver(S)&&ME>=0;
    ls.set(roomHistoryKey(), JSON.stringify(Object.assign({code:CODE,rid:ROOM.session||'',role:MODE==='host'?'host':'guest',t:Date.now(),pid:PID,prv:rieng()?1:0,van:choi?1:0},choi?{choi:1}:{},tuy?{tuy:1}:{})));
    if(MODE==='host') catVan(choi); }
  function catVan(choi){ ls.set(VANKEY, choi?JSON.stringify({g:CFG.id,code:CODE,rid:ROOM.session||'',pid:PID,t:Date.now(),nk:NHIEM,st:S}):''); }
  /* người ngồi trong ván đổi (có người thế chỗ, đổi chủ phòng) thì cất lại ngay, không đợi lúc thoát: điện thoại tắt ngang là không kịp cất, bản cũ thiếu người làm web tưởng phòng chỉ có mình */
  let catK=''; function catDoi(){ if(MODE!=='host'||!ROOM||!S||LOBBY) return; const k=CODE+'|'+S.seats.map(p=>p.bot?'':p.pid||'').join()+(isOver(S)?'x':''); if(k===catK) return; catK=k; catVan(!isOver(S)&&ME>=0); }
  function boChoi(code){ const v=lastRoom(); if(v&&v.code===code&&v.choi){ delete v.choi; ls.set(roomHistoryKey(),JSON.stringify(v)); } }
  /* ván đang chờ mình (đúng tài khoản, rời chưa quá 30 phút); code: chỉ tính đúng phòng đó */
  function vanCho(code){ const v=resumableRoom(); return v&&v.choi&&Date.now()-v.t<GIU&&(!code||v.code===code)?v:null; }
  function vanCat(v){ try{ const x=JSON.parse(ls.get(VANKEY)||'null'); return x&&v&&x.g===CFG.id&&x.code===v.code&&x.rid===v.rid&&x.pid===PID&&Date.now()-x.t<6*3600e3&&x.st&&Array.isArray(x.st.seats)&&x.st.seats.some(p=>p&&!p.bot&&p.pid===PID)&&!isOver(x.st)?x.st:null; }catch(e){ return null; } }
  async function tuVaoLai(code){ dangVaoLai(code); await idReady(); const v=vanCho(code); if(!v){ menu(); return; } return joinRoom(v.code,false,v); }
  function dangVaoLai(code){ box(`<h2>Đang vào lại phòng ${esc(code)}…</h2><p class="sub" style="text-align:center">Ghế của bạn vẫn được giữ.</p><div class="spin"></div><div class="tb-grid"><button class="tbtn full" id="vl-thoi">Không vào lại</button></div>`); $('#vl-thoi').onclick=()=>{ boChoi(code); menu(); }; }
  addEventListener('pagehide',()=>ghiRoi());
  document.addEventListener('visibilitychange',()=>{ if(!ROOM) return; if(document.hidden) ghiRoi(); else boChoi(CODE); });   /* điện thoại có thể tắt hẳn trang đang ẩn mà không báo */
  /* bấm Tiến (hoặc vuốt) về trang ván còn được trình duyệt giữ nguyên: kết nối cũ đã chết, phòng có thể đã đổi chủ, vào lại cho sạch */
  addEventListener('pageshow',e=>{ if(!e.persisted||!ROOM||(MODE!=='host'&&MODE!=='client')) return; ghiRoi(); const v=vanCho(CODE); if(!v) return; leaveQuiet(); MODE='local'; S=null; document.body.classList.remove('ingame'); tuVaoLai(v.code); });
  function myName(){
    const P=window.PBG;
    const accName=P&&P.user&&P.prof&&P.prof.name ? clean(P.prof.name) : '';
    if (accName){ ls.set('bg-name',accName); return accName; }
    return clean(ls.get('bg-name'))||'';
  }
  // tuỳ chọn riêng của từng game (CFG.options = [{id,label,choices:[[v,t],...],def}])
  const optKey=id=>'bg-opt-'+CFG.id+'-'+id;
  function optHtml(pf){ return (CFG.options||[]).map(o=>{ const cur=ls.get(optKey(o.id))||o.def||o.choices[0][0];
    return `<label>${esc(o.label)}</label><select id="${pf}-opt-${o.id}">${o.choices.map(([v,t])=>`<option value="${esc(v)}" ${v===cur?'selected':''}>${esc(t)}</option>`).join('')}</select>`; }).join(''); }
  function optSave(pf){ (CFG.options||[]).forEach(o=>{ const el=$('#'+pf+'-opt-'+o.id); if(el) ls.set(optKey(o.id),el.value); }); }
  document.addEventListener('change',e=>{ const m=e.target&&e.target.id&&e.target.id.match(/^[ml]-opt-(.+)$/); if(m) ls.set(optKey(m[1]),e.target.value); });
  function getOpt(id){ const o=(CFG.options||[]).find(x=>x.id===id); return ls.get(optKey(id))||(o&&(o.def||o.choices[0][0]))||null; }
  function menu(){ ++roomEpoch;if(ROOM)leaveQuiet();
    MODE='local'; S=null; document.body.classList.remove('online'); setTop();
    const lr=resumableRoom(); const bots=CFG.botOptions||[1,2,3];
    const cover=coverUrl();
    box(`<div class="hr-main">${CFG.teaser?`<video class="hr-vid" src="${esc(CFG.teaser)}" ${CFG.teaserPoster?`poster="${esc(noTitle(CFG.teaserPoster))}"`:''} autoplay muted loop playsinline preload="auto" onclick="this.muted=!this.muted"></video>`:''}<h2>${esc(CFG.title)}</h2><p class="sub">${esc(CFG.tagline||'')}</p>
      <label>Tên của bạn</label><input id="m-name" maxlength="16" value="${esc(myName())}" placeholder="Nhập tên hoặc để trống tự đặt">
      <div class="hr-go">
        <button class="tbtn pri full" id="m-create">👥 Tạo phòng</button>
        <button class="tbtn full" id="m-local"><img class="bi" src="${BIMG('bot')}" alt="" draggable="false">Chơi với máy</button>
        ${lr?`<button class="tbtn pri full" id="m-resume">Vào lại phòng ${esc(lr.code)}</button>`:''}
        <button class="tbtn full ghost" id="m-join">Vào phòng bằng mã</button>
        <button class="tbtn full ghost" id="m-sched"><img class="bi" src="${BIMG('cal')}" alt="" draggable="false">Hẹn giờ mở phòng</button>
        <div id="m-myss"></div>
        ${(CFG.options||[]).length?`<details class="hr-more"><summary>Tuỳ chỉnh ván chơi</summary>${optHtml('m')}</details>`:''}</div></div>
      ${artHtml()}`);
    $('#tb-box').classList.add('hero');
    const setTab=t=>{ ls.set('bg-hrtab',t); const bx=$('#tb-box'); bx.dataset.tab=t; bx.querySelectorAll('.hr-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t)); };
    $('#tb-box').querySelectorAll('.hr-tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
    setTab(ls.get('bg-hrtab')==='bot'?'bot':'on');
    const nm=()=>{
      let v=clean($('#m-name').value) || myName();
      if(!v) v='Khách'+Math.floor(100+Math.random()*900);
      $('#m-name').value=v;
      ls.set('bg-name',v);
      return v;
    };
    $('#m-local').onclick=()=>{ ++roomEpoch; if(!nm()) return; optSave('m'); SFX.init(); botRoom(); };
    $('#m-sched').onclick=()=>{ if(nm()) schedForm(); }; drawMySched();
    $('#m-create').onclick=()=>{ if(nm()) createRoom(); };
    $('#m-join').onclick=()=>{ if(nm()) askJoin(''); };
    if(lr) $('#m-create').before($('#m-resume'));
    if(lr) $('#m-resume').onclick=()=>{ if(nm()) return returnToRoom($('#m-resume'),lr.code); };
  }
  /* ---------- Phòng riêng chơi với máy: chọn số máy, độ khó, thiết lập ván rồi mới bắt đầu ---------- */
  function botRoom(){
    MODE='local'; S=null; document.body.classList.remove('online'); setTop();
    if(!MB) MB=botsLoad(); zNew(); const mn=botMin(), mx=botMax();
    const P=window.PBG, meAv=P&&P.prof&&P.prof.avatar;
    const draw=()=>{ const all=MB.every(x=>x===MB[0])?MB[0]:'';
      /* Sảnh chơi với máy — bố cục dùng chung cho mọi game (CSS: core/lobby-skin.css).
         Giữ nguyên mọi id/data-* cũ (br-go, br-back, data-bn, data-ball, data-bl) để phần xử lý bên dưới không đổi. */
      const BN=BOTN(), seat=(av,name,tag,cls,bot)=>`<div class="lb-p ${cls||''}">${av}<b>${esc(name)}${bot?zTag():''}</b>${tag?`<em>${tag}</em>`:''}</div>`;
      const people=seat(meAv?`<img class="av" src="${esc(meAv)}" alt="" onerror="this.outerHTML=this.dataset.f" data-f="${esc(avatar(myName(),0))}">`:avatar(myName(),0), myName()||'Bạn','Bạn','me')
        + MB.map((l,i)=>seat(botAv(BN[i])||zImg(BN[i],'av',l), BN[i], LVT(l), l, 1)).join('');
      const more = (CFG.options||[]).length || MB.length>1 || (CFG.setup&&CFG.setupInMore);
      const _ob=$('#tb-box .lb-body'), _st=_ob?_ob.scrollTop:0, _od=$('#tb-box .lb-more'), _op=!!(_od&&_od.open);
      box(`<div class="lb" data-n="${MB.length+1}">
        <div class="lb-hero"><img class="lb-cover" src="${esc(coverUrl())}" alt="" onerror="this.style.display='none'">
          <button type="button" class="lb-back" id="br-back" aria-label="Quay lại"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
          <h2 class="lb-title">${esc(CFG.title)}</h2></div>
        <div class="lb-body">
          ${mn===mx?'':`<section class="lb-sec"><h3>Số máy chơi cùng</h3>
            <div class="lb-seg" role="radiogroup" aria-label="Số máy">${Array.from({length:mx-mn+1},(_,i)=>mn+i).map(n=>`<button type="button" role="radio" aria-checked="${n===MB.length}" class="${n===MB.length?'on':''}" data-bn="${n}">${n}</button>`).join('')}</div></section>`}
          <section class="lb-sec"><h3>Độ khó</h3>
            <div class="lb-seg lv" role="radiogroup" aria-label="Độ khó">${LVLS.map(([v,t])=>`<button type="button" role="radio" aria-checked="${all===v}" class="${v} ${all===v?'on':''}" data-ball="${v}">${t}</button>`).join('')}</div></section>
          <section class="lb-sec"><h3>Người chơi<span>${MB.length+1} người</span></h3><div class="lb-ppl">${people}</div></section>
          ${CFG.setup&&!CFG.setupInMore?`<section class="lb-sec lb-own">${CFG.setup.html(MB.length+1)}</section>`:''}
          ${more?`<details class="lb-more"><summary>Tuỳ chỉnh ván</summary><div class="lb-mb">
            ${MB.length>1?`<div class="lb-fld"><label>Độ khó từng máy</label><div class="lb-bots">${MB.map((l,i)=>`<div class="lb-bot">${zImg(BN[i],'bi',l)}<i>${esc(BN[i])}</i><select data-bl="${i}" aria-label="Độ khó của ${esc(BN[i])}">${LVLS.map(([v,t])=>`<option value="${v}" ${v===l?'selected':''}>${t}</option>`).join('')}</select></div>`).join('')}</div></div>`:''}
            ${(CFG.options||[]).length?`<div class="lb-fld">${optHtml('l')}</div>`:''}
            ${CFG.setup&&CFG.setupInMore?CFG.setup.html(MB.length+1):''}</div></details>`:''}
        </div>
        <div class="lb-foot"><div class="xem-ph" style="min-height:48px">${XEM()?XEM().hang():''}</div>${window.PBG_SAO?PBG_SAO.vanHTML(CFG.id,true):`<p class="sg-van" data-sg="${esc(CFG.id)}" style="min-height:22px;margin:0 0 7px"></p>`}<button class="tbtn pri" id="br-go">Bắt đầu chơi</button></div></div>`);
      document.body.classList.add('lbskin');
      { const d=$('#tb-box .lb-more'); if(d&&_op) d.open=true; const nb=$('#tb-box .lb-body'); if(nb&&_st) nb.scrollTop=_st; } /* vẽ lại không nhảy lên đầu */

      const save=()=>ls.set(botKey(),JSON.stringify(MB));
      $$('#tb-box [data-bn]').forEach(b=>b.onclick=()=>{ const n=+b.dataset.bn; const d=MB[MB.length-1]||ls.get('bg-diff')||'med'; while(MB.length<n) MB.push(d); MB.length=n; save(); SFX.click&&SFX.click(); draw(); });
      $$('#tb-box [data-ball]').forEach(b=>b.onclick=()=>{ MB=MB.map(()=>b.dataset.ball); ls.set('bg-diff',b.dataset.ball); save(); draw(); });
      $$('#tb-box [data-bl]').forEach(sl=>sl.onchange=()=>{ MB[+sl.dataset.bl]=sl.value; ls.set('bg-diff',sl.value); save(); draw(); });
      if(CFG.setup) CFG.setup.bind($('#tb-box'),MB.length+1,draw);
      $('#br-back').onclick=()=>menu();
      $('#br-go').onclick=()=>{ optSave('l'); save(); SFX.init(); { const A9=acct(); startGame([{name:myName(),pid:PID,uid:A9.uid||undefined,av:A9.av||undefined}].concat(botSeats(MB)), 'local'); } };
    };
    draw();
  }
  function askJoin(pre, watch=false){
    box(`<h2>${watch?'Xem phòng':'Vào phòng'}</h2><p class="sub">${watch?'Nhập tên hiển thị và mã phòng muốn theo dõi':'Nhập tên và mã phòng bạn bè gửi'}</p><label>Tên của bạn</label><input id="j-name" maxlength="16" value="${esc(myName())}">
      <label>Mã phòng</label><input id="j-code" maxlength="6" value="${esc(pre)}" style="letter-spacing:.3em;text-transform:uppercase;font-size:20px">
      <div class="tb-grid"><button class="tbtn pri" id="j-go">${watch?'Vào xem':'Vào phòng'}</button><button class="tbtn" id="j-back">Quay lại</button></div>`);
    let doi=0; const go=()=>{ const n=clean($('#j-name').value)||myName(); /* khung này có thể đã vẽ trước lúc đăng nhập: khi đó ô tên trống, lấy tên trong hồ sơ */
      if(!n){ const P=window.PBG, o=$('#j-name'); if(doi) return; if(!(P&&P.user&&!P.prof)){ toast('Hãy nhập tên'); return; }
        toast('Đang lấy tên của bạn, đợi chút nhé…'); const t0=Date.now(); doi=setInterval(()=>{ const con=o.isConnected; if(con&&!clean(o.value)&&!myName()&&Date.now()-t0<15000) return; clearInterval(doi); doi=0; if(con) (clean(o.value)||myName())?go():toast('Hãy nhập tên'); },300); return; } ls.set('bg-name',n); joinRoom($('#j-code').value, watch); };
    $('#j-go').onclick=go; $('#j-back').onclick=menu; $$('#tb-box input').forEach(i=>i.onkeydown=e=>{ if(e.key==='Enter') go(); });
    setTimeout(()=>{ (pre?$('#j-name'):$('#j-code')).focus(); },50);
  }

  /* ---------- Kết nối phòng ---------- */
  async function api(){
    if (window.PBG_WS){ for(let i=0;i<8 && typeof mqtt==='undefined';i++) await new Promise(r=>setTimeout(r,250)); return PeerRoom; }
    for(let i=0;i<20 && typeof mqtt==='undefined';i++) await new Promise(r=>setTimeout(r,250));
    if (typeof mqtt==='undefined'){ const s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js'; document.head.appendChild(s); for(let i=0;i<30 && typeof mqtt==='undefined';i++) await new Promise(r=>setTimeout(r,250)); }
    return typeof mqtt==='undefined' ? null : PeerRoom;
  }
  function genCode(){ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=A[Math.floor(Math.random()*A.length)]; return s; }
  function fail(msg, retry){ box(`<h2>Chưa kết nối được</h2><p class="warn" style="text-align:center">${msg}</p><div class="tb-grid"><button class="tbtn pri" id="f-r">Thử lại</button><button class="tbtn" id="f-b">Về menu</button></div>`); $('#f-r').onclick=retry; $('#f-b').onclick=menu; }
  let MKCODE=null, roomEpoch=0, hostVersion=0;
  async function createRoom(fixed, sched, rid, lan=0){ const ticket=++roomEpoch; SCHED=sched||null; if(!fixed){ KICK.clear(); } { const l0=fixed&&lastRoom(); PRV=!!(l0&&l0.code===fixed&&l0.prv); }
    box('<h2>Đang tạo phòng…</h2><div class="spin"></div>'); await idReady();
    const cu=fixed&&lastRoom(), phien=cu&&cu.code===fixed&&cu.pid===PID&&cu.role==='host'&&cu.rid&&(!cu.van||savedS)?cu.rid:undefined; /* mở lại phòng chờ của chính mình: giữ phiên cũ để khách đang chờ vẫn thấy chủ phòng */
    const A=await api(); if(ticket!==roomEpoch)return; if(!A) return fail('Không tải được phần kết nối. Kiểm tra mạng rồi thử lại.', ()=>createRoom(fixed));
    const boc=!fixed&&!MKCODE, code=fixed||MKCODE||genCode(); MKCODE=null; let r; try{ r=await A.join(CFG.prefix+'-'+code.toLowerCase(),{host:true,game:CFG.id,session:fixed&&rid||phien}); }catch(e){ if(ticket!==roomEpoch)return; return fail('Không kết nối được máy chủ phòng chơi.', ()=>createRoom(fixed,sched,rid)); }
    if(ticket!==roomEpoch)return r.leave();
    if(boc&&r.taken&&r.taken()&&lan<4){ r.leave(); return createRoom(undefined,sched,undefined,lan+1); } /* mã vừa bốc đang có phòng khác dùng: bốc mã khác */
    leaveQuiet(); ROOM=r; CODE=code; MODE='host'; LOBBY=true; lastAct={}; resetChat(); saveLast('host'); selfReset(); document.body.classList.add('online'); if(!SCHED){ try{ const sx=window.PBG&&PBG.sched&&PBG.sched.mineByCode(code); if(sx&&!sx.started) SCHED={at:sx.at,pub:sx.pub}; }catch(e){} } if(SCHED) PRV=SCHED.pub===false; saveLast('host'); LB=[]; zNew(); AIR=[]; AIROOM=null;
    if(AIPEND&&AIPEND.code===code){ const R0=AIPEND; AIPEND=null; AIROOM={code, target:Math.max(CFG.minPlayers||2,Math.min(CFG.maxPlayers||4,R0.target||4))}; AIR=R0.ais.map(a=>a.id); LB=R0.ais.map(a=>a.lvl||'med'); AIAT=Date.now(); }
    r.onPeers(ch=>{ if(ROOM!==r) return; PEERS=ch.peers; const me=PEERS.find(p=>p.sameTab); if(me) MYPEER=me.peer; MODE==='host'?onHostPeers():onClientPeers(); });
    if (fixed && savedS){ S=savedS; savedS=null; LOBBY=false; const mine=S.seats.find(p=>p.pid===PID); if(mine) mine.peer=null; setTimeout(()=>{ if(ROOM!==r)return; if(mine) mine.peer=MYPEER; ME=S.seats.indexOf(mine); commit(); },500); return; }
    hostPresence(true);
    lobby();
    if(!SCHED) [1500,4000].forEach(ms=>setTimeout(()=>{ if(ROOM!==r||SCHED||MODE!=='host'||!LOBBY) return; try{ const sx=window.PBG&&PBG.sched&&PBG.sched.mineByCode(code); if(sx){ SCHED={at:sx.at,pub:sx.pub}; PRV=SCHED.pub===false; saveLast('host'); hostPresence(); lobby(); } }catch(e){} },ms));
  }
  // Link mời có phiên và nút vào lại chỉ dành cho đúng ghế cũ. Nhập mã phòng
  // là thao tác chủ động riêng: cho phép khách chưa có ghế vào xem/thế chỗ theo luật phòng.
  function loiVaoVan(st,pid,inv,resume,canMask){
    if(isOver(st)) return 'Ván đã kết thúc.';
    if(!Array.isArray(st.seats))return 'Chưa nhận được dữ liệu ghế hợp lệ.';
    const hasSeat=st.seats.some(x=>x&&!x.bot&&x.pid===pid);
    if(!hasSeat&&(inv||resume))return 'Ván đã bắt đầu. Bạn không có chỗ trong ván này.';
    if(!hasSeat&&!canMask)return 'Trò chơi này chưa hỗ trợ vào xem giữa ván.';
    return '';
  }
  async function joinRoom(code, watch=false, resume=null){ const ticket=++roomEpoch;
    code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length<4){ toast('Mã phòng gồm 4 ký tự'); return; }
    if(watch) return xemPhong(code);
    if(resume) dangVaoLai(code); else box(`<h2>Đang vào phòng ${esc(code)}…</h2><div class="spin"></div>`);
    /* lời mời chỉ tính khi đúng mã phòng ghi trong link; link cũ còn trên thanh địa chỉ không được chặn lần vào phòng khác.
       Có lời mời thì chờ đăng nhập xong hẳn (mạng yếu có khi hơn 4 giây), không thì bị báo nhầm là sai tài khoản */
    const q=new URLSearchParams(location.search),inv=q.has('iv')&&!resume&&location.hash==='#p-'+code;
    await idReady(inv?15000:4000); if(ticket!==roomEpoch)return;
    const cat=resume&&resume.role==='host'?vanCat(resume):null, motMinh=!!cat&&!cat.seats.some(p=>p&&!p.bot&&p.pid!==PID); /* bản ván chủ phòng đã cất; motMinh: ngoài mình toàn máy, không có ai để chờ */
    const lr0=lastRoom(), wasHost=!watch&&!!lr0&&lr0.code===code&&lr0.role==='host'&&lr0.pid===PID; /* trước đó chính máy này là chủ phòng này */
    const A=await api(); if(ticket!==roomEpoch)return; if(!A) return fail('Không tải được phần kết nối.', ()=>joinRoom(code, watch, resume));
    let r; try{ r=await A.join(CFG.prefix+'-'+code.toLowerCase(),{host:false,game:CFG.id,cho:motMinh?4000:0}); }catch(e){ if(ticket!==roomEpoch)return; return fail('Không vào được phòng '+esc(code)+'. Kiểm tra lại mã và mạng.', ()=>joinRoom(code, watch, resume)); }
    if(ticket!==roomEpoch)return r.leave();
    const stop=why=>{ r.leave(); if(resume) boChoi(code); fail(why,()=>joinRoom(code,false,resume)); };
    if(!r.waitHost)return stop('Cần cập nhật ứng dụng trước khi vào phòng.');
    if(inv||resume||AIPEND?.code!==code){
      const expected=inv?q.get('rid'):resume?.rid;
      /* phòng chờ của chính mình vừa tải lại trang: chủ phòng khác (nếu đã trao quyền) trả lời trong chưa đầy 1 giây, không bắt khách chờ 16 giây */
      const nhanh=resume&&wasHost&&!lr0.van;
      const h=await Promise.race([r.waitHost(p=>p.role==='host'&&(!expected||p._room===expected)),new Promise(k=>{ if(nhanh) setTimeout(k,5000,null); })]);
      if(ticket!==roomEpoch)return r.leave();
      if(!h&&resume&&wasHost&&!r.peers().some(p=>!p.sameTab&&p.presence.role==='host'&&Date.now()-p.rxAt<25000)){
        /* ván đang chơi dở mà người trong phòng chưa kịp nhận quyền chủ phòng: mở phòng chờ lúc này là xoá ván của họ */
        if(lr0.van&&!savedS&&!cat&&r.peers().some(p=>!p.sameTab&&p.presence.role==='guest'&&!p.presence.gone&&Date.now()-p.rxAt<25000)) return stop('Ván đang chuyển chủ phòng. Đợi vài giây rồi bấm Thử lại.');
        r.leave(); if(cat){ savedS=cat; if(savedS.turnAt) savedS.turnAt=now(); return createRoom(code,null,resume.rid); }
        return createRoom(code); }   /* chính mình là chủ phòng này, không còn ai khác giữ phòng: mở lại đúng mã cũ, giữ nguyên riêng tư */
      if(!h)return stop('Phòng đã đóng hoặc chủ phòng đang mất kết nối.');
      const p=h.presence,rid=inv?q.get('rid'):resume?.rid;
      if(inv&&(location.hash!=='#p-'+code||!(Date.now()<+q.get('exp'))||q.get('to')!==window.PBG?.myId))return stop('Lời mời đã hết hạn hoặc sai tài khoản.');
      if(rid&&p._room!==rid)return stop('Phiên phòng cũ đã đóng.');
      if(p.kick?.includes(PID))return stop('Bạn đã được mời ra khỏi phòng.');
      r.session=p._room||'';
      if(p.lobby){
        const others=new Set(r.peers().filter(x=>x.presence.role==='guest'&&!x.presence.gone&&x.presence.pid!==PID).map(x=>x.presence.pid));
        if(1+others.size>=CFG.maxPlayers)return stop('Phòng đã đầy.');
      }else if(p.st){
        const why=loiVaoVan(p.st,PID,inv,resume,!!XEM()?.coThe(CFG.id));
        if(why)return stop(why);
      }
    }
    savedS=null;
    leaveQuiet(); ROOM=r; CODE=code; MODE=watch?'watcher':'client'; S=null; ME=-1; seq=0; resetChat(); selfReset(); if(!watch) saveLast(wasHost?'host':'guest'); document.body.classList.add('online');
    // Sau khi vào thành công, tải lại trang phải hiện lối quay lại thay vì hỏi mã lần nữa.
    if(/^#p-/i.test(location.hash)){
      if(inv){for(const k of ['iv','to','exp','rid'])q.delete(k);history.replaceState(null,'',location.pathname+(q.size?'?'+q:''))}
      try{ history.replaceState(history.state,'',location.pathname+location.search); }catch(e){}
    }
    r.onPeers(ch=>{ if(ROOM!==r) return; PEERS=ch.peers; const me=PEERS.find(p=>p.sameTab); if(me) MYPEER=me.peer; MODE==='host'?onHostPeers():onClientPeers(); });
    r.presence(Object.assign({role:watch?'viewer':'guest', name:myName(), pid:PID, act:null},acct())).catch(()=>{});
    if(!S) lobby(); setTimeout(()=>{ if(ROOM===r&&(MODE==='client'||MODE==='watcher') && !hostPeer() && !S) lobby(); },5000);
  }
  function leaveQuiet(){ ++roomEpoch;hostVersion=0;NHIEM=0;THO=null;vanLuu=-1;clearTimeout(waitT);waiting=false;first={};for(const k of Object.keys(seenAt))delete seenAt[k];MYPEER=null;goneSince=0;
    if(ROOM&&window.PBG?.syncRoom)PBG.syncRoom(null,CFG.title,0);
    try{ ROOM && ROOM.leave(); }catch(e){} ROOM=null; CODE=null; PEERS=[]; annKey=''; RK=0; RDY=0; PREV=null; SITQ=null; if(XV){ XV.stop(); XV=null; } document.body.classList.remove('xem','xem-may'); xemBao(''); }

  /* ---------- Xem ván người khác đang chơi (core/xem.js) ----------
     Người xem KHÔNG vào kênh chính của phòng: chỉ nhận bản ván đã che bài kín do máy của người chơi gửi. */
  let XV=null, XCO=false, XCODE='', XC=[], PRV=false;
  const rieng=()=>SCHED?SCHED.pub===false:PRV;
  /* PHÒNG RIÊNG TƯ (Phi 29/12): không ai xem được, không ai thế chỗ được; phòng vẫn hiện ở trang chủ nhưng không có nút, phải có mã mới vào được */
  function doiRieng(){ if(MODE!=='host'||!ROOM) return; const v=!rieng(); if(SCHED) SCHED.pub=!v; PRV=v; saveLast('host'); annKey='';
    if(LOBBY) hostPresence(); else if(S) commit(); announce(); try{ XEM()&&XEM().doi(); }catch(e){} xemNut(); if(LOBBY) lobby();
    toast(v?'Phòng riêng tư: không ai xem hay thế chỗ được, chỉ người có mã mới vào được':'Đã tắt riêng tư: người khác xem và thế chỗ được'); }
  function xemBao(t){ let b=document.getElementById('tb-xembao'); if(!t){ if(b) b.remove(); return; } if(!b){ b=document.createElement('div'); b.id='tb-xembao'; b.setAttribute('role','status');
      b.style.cssText='position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9500;max-width:92vw;padding:9px 16px;border-radius:14px;background:rgba(20,10,4,.92);color:#ffe9b8;border:1.5px solid #e0b04a;font:600 14px/1.3 "Times New Roman",serif;text-align:center;pointer-events:none'; document.body.appendChild(b); } if(b.textContent!==t) b.textContent=t; }
  function xemHet(td,tx,lai){ const c=CODE; leaveQuiet(); MODE='local'; S=null; ME=-1; LOBBY=false; document.body.classList.remove('online','ingame'); setTop();
    box(`<h2>${td}</h2><p class="sub" style="text-align:center">${tx}</p><div class="tb-grid"><button class="tbtn pri" id="xv-home">Về trang chủ</button><button class="tbtn" id="xv-lai">${lai?'Thử lại':'Chơi game này'}</button></div>`);
    $('#xv-home').onclick=()=>{ location.href=ROOTP+'index.html'; }; $('#xv-lai').onclick=()=>lai?xemPhong(c):menu(); }
  async function xemPhong(code){
    box('<h2>Đang vào xem ván…</h2><div class="spin"></div>'); await idReady(); if(vanCho(code)) return tuVaoLai(code);   /* ván này mình đang có ghế: về ghế chơi tiếp, không phải ngồi xem máy đánh hộ */ for(let i=0;i<50&&!XEM();i++) await new Promise(r=>setTimeout(r,100));
    leaveQuiet(); MODE='watcher'; CODE=code; S=null; ME=-1; LOBBY=false; XCO=false; resetChat(); setTop();
    if(!XEM()) return xemHet('Chưa vào xem được','Mạng đang chậm, bạn thử lại nhé.',true);
    document.body.classList.add('online','xem'); let v=null;
    v=XV=XEM().xem({prefix:CFG.prefix,code,name:myName()||'Khách'},m=>{ if(XV!==v||MODE!=='watcher') return;
      if(m.im!=null){ if(!m.co){ if(m.im>=12) m.mang?xemHet('Chưa vào xem được','Mạng đang chậm, bạn thử lại nhé.',true):xemHet('Không thấy ván này','Ván có thể đã xong, hoặc người chơi đã tắt cho xem.',true); }
        else if(m.im>=60) xemHet('Ván đã dừng','Người chơi đã rời đi hoặc mất mạng.',true); else xemBao(m.im>=25?'Đang chờ người chơi kết nối lại…':''); return; }
      if(m.end) return xemHet('Ván đã kết thúc','Người chơi đã rời ván hoặc tắt cho xem.',false);
      xemBao(''); XCO=true; document.body.classList.toggle('xem-may',m.solo);
      if(!m.solo){ const n0=chatList.length; chatList=m.ch.map(x=>({me:x.v===v.id,name:x.n,x:x.x,t:x.t})); if(chatList.length>n0&&n0&&!$('#tb-chat').classList.contains('show')) unread+=chatList.length-n0; renderChat(); }
      if(m.lb||!m.s){ S=null; document.body.classList.remove('ingame'); setTop(); if($('#tb-box').dataset.xcho!=='1'||!$('#xv-home')){ box(`<h2>Đang chờ ván mới</h2><p class="sub" style="text-align:center">Chủ phòng <b>${esc(m.host||'')}</b> chưa bắt đầu. Ván bắt đầu là bạn thấy ngay ở đây.</p><div class="spin"></div><div class="tb-grid"><button class="tbtn full" id="xv-home">Về trang chủ</button></div>`); $('#tb-box').dataset.xcho='1'; $('#xv-home').onclick=()=>{ leaveQuiet(); location.href=ROOTP+'index.html'; }; } return; }
      delete $('#tb-box').dataset.xcho; S=m.s; ME=-1; xemVe(v); });
  }
  /* bàn còn đang bị che (vừa mở trang, chưa qua màn chờ) thì vẽ lại lúc bàn hiện ra: vẽ khi chưa có bề rộng là bàn bị bẹp */
  let xvT=0; function xemVe(v){ try{ draw(); }catch(e){ setTimeout(()=>{ throw e; }); } clearInterval(xvT); xvT=0; const g=$('#tb-game'); if(g&&!g.clientWidth) xvT=setInterval(()=>{ if(XV!==v||!S){ clearInterval(xvT); return; } if(g.clientWidth){ clearInterval(xvT); try{ draw(); }catch(e){} } },250); }
  /* máy của người chơi: cho core/xem.js biết đang có ván nào để xem. Ván với máy và phòng do mình làm chủ mới gửi được */
  function xemGet(){ if(!CFG) return null; const solo=MODE==='local'&&!!S&&ME>=0;
    if(!solo&&!(MODE==='host'&&ROOM&&(S||LOBBY))) return null; if(solo&&!XCODE) XCODE=XEM().rid(5);
    return {id:CFG.id,title:CFG.title,prefix:CFG.prefix,code:solo?XCODE:CODE,solo,prv:!solo&&rieng(),lobby:!solo&&(LOBBY||!S),ver:S&&!LOBBY?(S.v||0)+':'+S.phase+':'+S.seats.map(p=>p.peer||'').join():'cho',S:()=>S,
      xong:!!S&&isOver(S),host:myName()||'Khách',max:CFG.maxPlayers||4,bots:S?S.seats.filter(p=>p.bot).length:0,chat:solo?null:()=>chatList.slice(-20).map(m=>({n:m.me&&!m.v?myName():m.name,x:m.x,t:m.t,v:m.v||''}))}; }
  function xemNut(){ const b=$('#tb-xem'), X=XEM(); if(!b) return; const co=!!X&&!!CFG&&X.coThe(CFG.id)&&((MODE==='local'&&!!S)||(MODE==='host'&&!rieng())); b.style.display=co?'':'none'; if(!co) return;
    const n=X.so(), t='Cho xem: '+(X.bat()?(n?n+' người đang xem':'Bật'):'Tắt'); if(b.dataset.t===t) return; b.dataset.t=t; b.innerHTML=X.MAT+' '+t; b.title=t; b.setAttribute('aria-pressed',X.bat()); }
  let xemDa=false; function xemMo(){ if(xemDa||!XEM()||!CFG) return; xemDa=true; const ph=$('#tb-box .xem-ph'); if(ph&&!ph.firstChild) ph.innerHTML=XEM().hang(); const go=()=>{ XEM().host(xemGet,{
      onView:(n,ten)=>{ xemNut(); if(ten) toast('<b>'+esc(ten)+'</b> đang xem ván của bạn'); },
      onChat:m=>{ XC=XC.concat({i:m.i,n:m.n,x:m.x}).slice(-4); chatList.push({me:false,name:m.n+' (xem)',x:m.x,t:Date.now(),v:m.i.split(':')[0]}); chatList=chatList.slice(-60); if(!$('#tb-chat').classList.contains('show')) unread++; toast('<b>'+esc(m.n)+':</b> '+cmsg(m)); renderChat(); if(ROOM) ROOM.presence({xc:XC}).catch(()=>{}); } }); xemNut(); };
    go(); window.addEventListener('pbg-xem',()=>{ annKey=''; announce(); xemNut(); }); }
  window.addEventListener('pbg-xem',xemMo);
  function askLeave(){
    if(MODE==='watcher') return modal('Thôi xem ván này?','Bạn sẽ quay lại danh sách trò chơi.',[{t:'Về trang chủ',pri:1,f:()=>{ leaveQuiet(); location.href=ROOTP+'index.html'; }},{t:'Xem tiếp'}]);
    modal('Rời phòng?', MODE==='host'?'Bạn là <b>chủ phòng</b>. Khi bạn rời, ván tạm dừng cho tới khi bạn bấm <b>Vào lại phòng</b> ở menu.':MODE==='watcher'?'Bạn đang xem với tư cách khán giả, rời phòng sẽ không ảnh hưởng đến người chơi.':'Ghế của bạn vẫn được giữ; vắng quá 15 giây máy sẽ đánh thay. Bấm <b>Vào lại phòng</b> ở menu để quay lại.',
      [{t:'Xác nhận rời phòng',pri:1,f:()=>{ if(MODE==='host' && S && !LOBBY) savedS=S; if(MODE!=='watcher') ghiRoi(1); const wasGame=!!(S&&!LOBBY); leaveQuiet(); MODE='local'; S=null; if(!wasGame&&!savedS){ location.href=ROOTP+'index.html'; return; } menu(); }},{t:'Ở lại'}]);
  }
  /* ===== MỘT TÀI KHOẢN = MỘT NGƯỜI TRONG PHÒNG =====
     Cùng tài khoản vào phòng lần nữa (tab khác, máy khác, mở lại link): phiên MỚI thay phiên CŨ.
     Phiên cũ là chủ phòng thì tự trao quyền (kèm ván đang chơi) cho phiên mới rồi rút lui, nên bạn vẫn là chủ phòng. */
  let JOINT=0; const SELF_OLD=new Set();
  function selfReset(){ JOINT=Date.now(); SELF_OLD.clear(); }
  function selfPeers(){ return PEERS.filter(p=>!p.sameTab&&p.presence&&!p.presence.gone&&(p.presence.role==='host'||p.presence.role==='guest')&&String(p.presence.pid||'')===PID&&fresh(p.peer)); }
  function selfChk(){ if(!ROOM||(MODE!=='host'&&MODE!=='client')) return false;
    const sp=selfPeers(); if(Date.now()-JOINT<4000){ sp.forEach(p=>SELF_OLD.add(p.peer)); return false; } /* ai có mặt sẵn lúc mình vào là phiên cũ hơn mình */
    const nw=sp.find(p=>!SELF_OLD.has(p.peer)); if(!nw) return false;
    if(MODE==='host'&&nw.presence.role==='guest'){ const inGame=!!(S&&!LOBBY);
      ROOM.presence({role:'guest', gone:1, xfer:{pid:PID,peer:nw.peer,self:1,t:Date.now(),lobby:!inGame,bots:LB,botn:ZORD,sched:SCHED,prv:rieng()?1:0,st:inGame?S:null,kick:[...KICK].slice(-20)}, lobby:null, st:null, kick:null, bots:null, sched:null, act:null}).catch(()=>{});
      retire(9000); }
    else { ROOM.presence({gone:1, act:null}).catch(()=>{}); retire(1500); }
    return true; }
  function retire(ms){ const r=ROOM, code=CODE; ROOM=null; CODE=null; PEERS=[]; annKey=''; MODE='local'; S=null; ME=-1; LOBBY=false; savedS=null; document.body.classList.remove('online'); try{ setTop(); }catch(e){}
    setTimeout(()=>{ try{ r&&r.leave(); }catch(e){} },ms||1500);
    box(`<h2>Bạn đang ở phòng này trên máy khác</h2><p class="sub" style="text-align:center">Tài khoản của bạn vừa vào phòng <b>${esc(code||'')}</b> ở một tab hoặc thiết bị khác, nên ở đây tạm dừng để bạn không bị thành hai người.</p><div class="tb-grid"><button class="tbtn pri full" id="rt-here">Chơi ở đây</button><button class="tbtn full" id="rt-home">Về trang chủ</button></div>`);
    const h=$('#rt-here'); if(h) h.onclick=()=>joinRoom(code); const g=$('#rt-home'); if(g) g.onclick=()=>{ location.href=ROOTP+'index.html'; }; }
  /* bao lâu rồi máy mình chưa nhận được tin của người đó: đo bằng đồng hồ máy mình (rxAt), không bằng giờ máy người gửi */
  const vang=p=>Date.now()-(p.rxAt||p.updatedAt||0);
  function fresh(peer){ const p=peer&&PEERS.find(q=>q.peer===peer); return !!p && (p.sameTab || vang(p)<25000); }
  /* Máy tắt ngang để lại tin cũ "tôi là chủ phòng" tới 40 giây: có chủ phòng đang sống thì luôn lấy người đó, không lấy dấu cũ (Phi 03/01/2027: vào lại phòng bị kẹt, một ván thành hai) */
  function hostPeer(){ const L=PEERS.filter(p=>!p.sameTab && p.presence && p.presence.role==='host'); if(L.length<2) return L[0];
    const song=L.filter(p=>vang(p)<13000), K=song.length?song:L; return K.sort((a,b)=>nhiem(b)-nhiem(a)||(song.length?((b.presence.st&&b.presence.st.v)||0)-((a.presence.st&&a.presence.st.v)||0):vang(a)-vang(b)))[0]; }
  /* nhiệm kỳ: mỗi lần có người NHẬN quyền vì chủ phòng mất thì tăng 1. Hai chủ phòng cùng lúc thì nhiệm kỳ mới hơn giữ ván; số nước đi nhảy liên tục nên so riêng nó thì có lúc cả hai cùng nhường */
  let NHIEM=0, THO=null; const nhiem=p=>+(p&&p.presence&&p.presence.nk)||0;
  const seenAt={};
  function guests(){ let g=PEERS.filter(p=>!p.sameTab && p.presence && p.presence.role==='guest' && !p.presence.gone && String(p.presence.pid||'')!==PID && fresh(p.peer) && !KICK.has(String(p.presence.pid||''))); g.forEach(p=>{ if(!seenAt[p.peer]) seenAt[p.peer]=Date.now()+Math.random(); });
    const last={}; g.forEach(p=>{ const k=String(p.presence.pid||''); if(k&&(!last[k]||seenAt[p.peer]>seenAt[last[k].peer])) last[k]=p; }); g=g.filter(p=>{ const k=String(p.presence.pid||''); return !k||last[k]===p; });
    return g.sort((a,b)=>seenAt[a.peer]-seenAt[b.peer]); }
  /* Link mời gọn: <web>/v#<thư mục game>-<mã phòng>; trang v/ tự chuyển vào đúng phòng. Không ra được tên game thì dùng link dài cũ. */
  function inviteLink(){ const m=location.pathname.match(/^(.*\/)games\/([a-z0-9-]+)\/(?:index\.html)?$/); return m?location.origin+m[1]+'v#'+m[2]+'-'+CODE:location.origin+location.pathname+'#p-'+CODE; }
  /* số ghế máy đang trống chỗ cho người thật: trang chủ dựa vào đây để hiện nút Thế chỗ */
  const soMay=()=>S&&!LOBBY&&!isOver(S)?S.seats.filter(p=>p.bot).length:0;
  function announce(){
    if (MODE!=='host' || !ROOM || !ROOM.announce) return;
    const names = (!LOBBY && S) ? S.seats.filter(p=>!p.bot && (p.peer===MYPEER || fresh(p.peer))).map(p=>p.name) : [myName(), ...guests().map(g=>clean(g.presence.name))];
    const X=XEM(), w=!!(X&&X.duoc(CFG.id)&&!rieng()); const k=[LOBBY,names.join(','),SCHED?SCHED.at:0,w,rieng(),soMay()].join('|'); if(k===annKey) return; annKey=k;
    ROOM.announce(Object.assign({g:CFG.id, t:CFG.title, code:CODE, host:myName(), n:names.length, max:CFG.maxPlayers, open:LOBBY, names:names.slice(0,6)}, (SCHED&&LOBBY&&SCHED.pub!==false)?{sat:SCHED.at}:{}, rieng()?{hide:1,rt:1}:{}, w?{w:1}:{}, soMay()&&!rieng()?{tc:soMay()}:{}));
  }

  /* ---------- Phòng chờ ---------- */
  /* trang cũ còn trong bộ nhớ đệm có thể chưa nạp core/lobby-room.js: tự nạp rồi vẽ tiếp */
  let roomLd=0; function needRoom(){ if(window.PBGroom) return false; if(!roomLd){ roomLd=1; const a=document.createElement('script'); a.src=ROOTP+'core/lobby-room.js?v=1'; a.onload=()=>{ PBGroom.theme(CFG.id); if(ROOM&&!S) lobby(); }; a.onerror=()=>{ roomLd=0; setTimeout(()=>{ if(ROOM&&!S) lobby(); },2000); }; document.head.appendChild(a); } return true; }
  /* ===== Van moi phai duoc dong y + ngoi the cho may ===== */
  let SITQ=null;   /* ghe may toi vua xin ngoi vao */
  let RK=0;        /* ma van moi: chu phong doi moi lan moi ca phong vao van moi */
  let RDY=0;       /* ma van moi ma chinh toi da bam San sang */
  let startWarn=0; /* lan bam Bat dau dau tien khi con nguoi chua san sang */
  let PREV=null, PREVB=''; /* ván vừa xong: cùng đúng những người đó chơi tiếp thì giữ điểm cộng dồn, phỉnh, đổi bên */
  function botSeats2(){ return (S&&Array.isArray(S.seats))?S.seats.map((p,i)=>({i,p})).filter(x=>x.p.bot):[]; }
  /* Bàn có phỉnh (đổi từ xu): chỉ được vào ghế lúc giữa hai ván, và bắt đầu với phỉnh của chính mình */
  const coPhinh=()=>!!(S&&S.tid&&(Array.isArray(S.chips)||Array.isArray(S.coins)));
  const nghiVan=()=>['result','show','wait'].includes(S&&S.phase);
  /* Đang XEM một phòng online (bấm Xem ở trang chủ, danh sách bạn bè) cũng thế chỗ được: bấm nút thì chuyển từ xem sang vào phòng thật. Xem ván người ta chơi một mình với máy thì không có phòng để vào */
  const xemPhongThat=()=>MODE==='watcher'&&!!XV&&XCO&&!document.body.classList.contains('xem-may');
  /* đang xem mà tài khoản của mình đang ngồi trong ván này (chơi ở máy khác): KHÔNG cho thế chỗ, vì vào phòng bằng cùng tài khoản là máy kia (có khi là chủ phòng) bị đẩy ra */
  const toiDangChoi=()=>{ const u=window.PBG&&PBG.user&&PBG.user.uid; return !!u&&!!S&&Array.isArray(S.seats)&&S.seats.some(p=>p&&!p.bot&&p.uid===u); };
  function canSit(){ return (MODE==='client'||(xemPhongThat()&&!toiDangChoi())) && !rieng() && !!S && !LOBBY && ME<0 && !isOver(S) && botSeats2().length>0; }
  function sitOff(){ if(SITQ===null) return; SITQ=null; if(ROOM) ROOM.presence({sit:null}).catch(()=>{}); }
  /* Nút nằm TRONG thanh đầu trang (không nổi đè lên bàn chơi); chỉ sửa khi đổi trạng thái để không mất cú chạm */
  function sitBar(){ let b=document.getElementById('tb-sit');
    if(SITQ!==null&&(ME>=0||!S||LOBBY)) sitOff();
    else if(SITQ!==null&&S.seats[SITQ]&&!S.seats[SITQ].bot){ sitOff(); toast('Ghế đó vừa có người ngồi rồi, bạn chọn ghế khác nhé'); }
    if(!canSit()){ if(b) b.remove(); return; }
    if(!b){ if(!document.querySelector('.tb-top')) return;
      if(!document.getElementById('tb-sit-css')){ const st=document.createElement('style'); st.id='tb-sit-css';
        st.textContent=':root:root:root:root:root:root body .tb-top #tb-sit#tb-sit#tb-sit{order:18!important;flex:none!important;grid-area:1/2;justify-self:end;display:flex!important;align-items:center;position:static!important;visibility:visible!important;margin:0!important}:root:root:root:root:root:root body .tb-top #tb-sit#tb-sit#tb-sit>button{display:block!important;width:auto!important;min-width:0!important;height:32px!important;margin:0!important;padding:0 12px!important;border:0!important;border-radius:10px!important;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif!important;color:#3b1d00!important;background:#f7b733!important;box-shadow:none!important;text-shadow:none!important;cursor:pointer;white-space:nowrap;touch-action:manipulation}:root:root:root:root:root:root body.f7g .tb-top #tb-sit#tb-sit#tb-sit{order:1!important}:root:root:root:root:root:root body .tb-top #tb-sit#tb-sit#tb-sit>button:active{transform:scale(.96)}:root:root:root:root:root:root body .tb-top #tb-sit#tb-sit#tb-sit>button.cho{background:#e8dcc4!important;color:#4a3a22!important}';
        document.head.appendChild(st); }
      b=document.createElement('span'); b.id='tb-sit'; b.innerHTML='<button type="button"></button>'; b.firstChild.onclick=askSit; }
    /* Thương Nhân Đá Quý gom cả thanh vào ô riêng #dq-nav (dựng sau): nút phải vào đúng ô đó, ngay trước nút ba chấm */
    { const dq=document.getElementById('dq-nav'), cha=(dq&&dq.closest('.tb-top'))?dq:document.querySelector('.tb-top'); if(b.parentElement!==cha){ const m=dq===cha&&[...dq.children].filter(x=>x.tagName==='BUTTON').pop(); cha.insertBefore(b,m||null); } }
    const x=b.firstChild, t=SITQ===null?'Thế chỗ':'Đang chờ ghế'; if(x.textContent!==t){ x.textContent=t; x.classList.toggle('cho',SITQ!==null); x.title=SITQ===null?'Ngồi thế chỗ máy':'Bấm để thôi chờ'; } }
  let NGOI=0; /* lúc bắt đầu vào phòng để thế chỗ: vào tới bàn là hiện bảng chọn ghế ngay */
  function vaoNgoi(code){ NGOI=Date.now(); document.body.classList.remove('ingame'); if(!myName()){ askJoin(code); return; } joinRoom(code); }
  /* vừa vào tới bàn (hoặc phòng chờ): mở bảng chọn ghế một lần, không còn ghế máy thì nói rõ */
  function ngoiMo(){ if(!NGOI||MODE!=='client'||!S) return; const cu=Date.now()-NGOI>90000; NGOI=0; if(cu||ME>=0||LOBBY||isOver(S)) return; if(canSit()) askSit(); else toast('Bàn không còn ghế máy để thế chỗ, bạn đang xem ván này'); }
  function askSit(){ if(MODE==='watcher'){ if(canSit()) vaoNgoi(CODE); return; } if(SITQ!==null){ sitOff(); sitBar(); toast('Đã thôi chờ ghế'); return; }
    const L=botSeats2(); if(!canSit()){ toast('Không còn ghế máy nào để ngồi'); sitBar(); return; }
    modal('Ngồi thế chỗ máy','<p>'+(coPhinh()?'Hết ván này bạn được vào ghế, bắt đầu với phỉnh của mình.':'Bạn nhận luôn bài và điểm của ghế đó.')+'</p><div class="tb-mg">'
      +L.map(x=>`<div class="r"><b>${esc(x.p.name)}</b><button class="tbtn sm own" type="button" data-sit="${x.i}">Ngồi ghế này</button></div>`).join('')+'</div>',[{t:'Huỷ'}]);
    $$('#tb-mbox [data-sit]').forEach(x=>x.onclick=()=>{ closeModal(); doSit(+x.dataset.sit); }); }
  function doSit(i){ if(!ROOM||!canSit()){ toast('Ván đã thay đổi, chưa ngồi được'); return; }
    const st=S.seats[i]; if(!st||!st.bot){ toast('Ghế đó vừa có người ngồi rồi'); return; }
    SITQ=i; ROOM.presence({sit:i}).catch(()=>{}); sitBar();
    if(coPhinh()){ toast('Hết ván này bạn được vào ghế '+esc(st.name)); return; }
    setTimeout(()=>{ if(SITQ===i&&ME<0&&canSit()) toast('Chưa ngồi được, chủ phòng có thể đang mất kết nối'); },6000); }
  /* Chủ phòng xếp người đang chờ vào ghế máy. Trả về true nếu có ghế đổi chủ */
  function sitChk(){ if(MODE!=='host'||!S||LOBBY||isOver(S)||rieng()) return false; const ph=coPhinh(); if(ph&&!nghiVan()) return false; let ch=false;
    guests().forEach(g=>{ const pr=g.presence||{}, i=pr.sit; if(!Number.isInteger(i)||i<0||i>=S.seats.length) return;
      if(S.seats.some(p=>p.peer===g.peer||(!p.bot&&p.pid&&p.pid===String(pr.pid||'')))) return; const st=S.seats[i]; if(!st||!st.bot) return;
      const nm=clean(pr.name)||st.name, cu=st.name;
      st.bot=false; st.peer=g.peer; st.pid=String(pr.pid||'').slice(0,20); st.name=nm;
      st.uid=okUid(pr)||undefined; st.av=okAv(pr.av)||undefined; delete st.lvl; delete st.ai;
      if(S.ordDice&&Array.isArray(S.ordDice.rows)) S.ordDice.rows.forEach(x=>{ if(x.name===cu) x.name=nm; });
      if(ph){ (Array.isArray(S.chips)?S.chips:S.coins)[i]=1000; if(S.bin&&st.pid){ delete S.bin[st.pid]; if(S.bin._w) delete S.bin._w[st.pid]; } }
      lastAct[g.peer]=(pr.act&&pr.act.n)||0;
      if(Array.isArray(S.log)) S.log.unshift(nm+' ngồi vào thế chỗ '+cu+'.');
      toast(esc(nm)+' ngồi vào thế chỗ '+esc(cu)); ch=true; });
    return ch; }
  function hostRK(){ const h=hostPeer(); return h?+(h.presence.rkv||0):0; }
  function imReady(){ return !!RDY && RDY===hostRK(); }
  function gReady(g){ return +((g.presence&&g.presence.rdy)||0)===RK; }
  function setReady(){ const k=hostRK(); if(!k||!ROOM) return; RDY=k; ROOM.presence({rdy:k}).catch(()=>{}); lobby(); }
  function lobby(){ if(needRoom()) return; try{ sitBar(); }catch(e){} try{ window.PBG&&PBG.onState&&PBG.onState({id:CFG.id,title:CFG.title,rid:ROOM?.session||'',code:CODE,link:CODE?inviteLink():null,mode:MODE,S:null,ME:-1}); }catch(e){}
    setTop();
    const A0=acct(), P=window.PBG, pv=pr=>({uid:pr.uid||null,av:pr.av||null});
    const people = MODE==='host' ? [Object.assign({name:myName(),host:1,me:1},A0), ...guests().map(g=>Object.assign({name:clean(g.presence.name),pid:String(g.presence.pid||'')},pv(g.presence)))]
      : (()=>{ const out=[], seen=new Set(), hp=hostPeer(); /* mỗi tài khoản chỉ hiện 1 dòng */
          if(hp){ const k=String(hp.presence.pid||''), mine=k===PID; out.push(Object.assign({name:clean(hp.presence.name),host:1,me:mine},mine?A0:pv(hp.presence))); if(k) seen.add(k); }
          PEERS.filter(p=>p.presence&&p.presence.role==='guest'&&!p.presence.gone&&fresh(p.peer)).sort((a,b)=>(b.sameTab?1:0)-(a.sameTab?1:0)).forEach(p=>{ const k=String(p.presence.pid||'')||p.peer; if(seen.has(k)) return; seen.add(k); out.push(Object.assign({name:clean(p.presence.name),me:p.sameTab},p.sameTab?A0:pv(p.presence))); });
          return out; })();
    const hb=MODE==='host'?null:hostPeer(), host=MODE==='host', gBots=host?LB:((hb&&Array.isArray(hb.presence.bots))?hb.presence.bots.filter(x=>LVLS.some(l=>l[0]===x)):[]);
    if(host){
      if(people.length+LB.length>CFG.maxPlayers) LB=LB.slice(0,Math.max(0,CFG.maxPlayers-people.length));
      if(AIROOM){ const cap=Math.max(0,AIROOM.target-people.length); if(LB.length>cap){ LB=LB.slice(0,cap); AIAT=Date.now(); setTimeout(hostPresence,0); } if(AIROOM.np!==people.length){ AIROOM.np=people.length; AIAT=Date.now(); } }
      AIR=AIR.slice(0,LB.length); }
    const sch=host?SCHED:((hb&&hb.presence.sched)||(CODE&&schedLocal(CODE))||null), early=!!(sch&&sch.at>Date.now());
    /* người thật: avatar + Rank lấy từ hồ sơ tài khoản (PBG.pc); máy: avatar riêng + độ khó, không bao giờ có Rank */
    const tier=u=>{ try{ const t=u&&P&&P.pc&&P.pc.rank?P.pc.rank(u):null; return t?{badge:t.badge,full:t.full}:null; }catch(e){ return null; } };
    /* Ván mới: ai đã bấm Sẵn sàng (chỉ màn hình chủ phòng mới biết của từng người) */
    const RDS=new Set(); if(host&&RK) guests().forEach(g=>{ if(gReady(g)) RDS.add(String(g.presence.pid||'')); });
    const rstat=p=>(!host||!RK)?'':(p.host?'Chủ phòng':p.me?'Sẵn sàng':(RDS.has(String(p.pid||''))?'Sẵn sàng':'Chưa sẵn sàng'));
    const rows=people.map((p,i)=>{ const r=p.uid&&!p.me&&P&&P.user?P.rel(p.uid):null;
      return {k:'p'+(p.uid||p.pid||(p.me?'me':p.name+i)), name:p.name, me:p.me, host:p.host, uid:p.uid, pid:p.pid, avv:p.av||'', rank:tier(p.uid), stat:rstat(p),
        av:(p.uid&&P&&P.pc)?P.pc.chip({name:p.name,uid:p.uid,av:p.av},{letter:avHTML(p.av,p.name,i)}):avHTML(p.av,p.name,i),
        fr:(p.me||!p.uid)?'':(!P||!P.user)?'login':(r==='friend'||r==='incoming'||r==='outgoing')?r:'none',
        extra:(r==='friend'&&P.prog&&P.prog.fsBadge)?P.prog.fsBadge(p.uid):'', manage:host&&!p.me&&!!p.pid}; });
    const BN=host?BOTN():zNames(hb&&hb.presence.botn), ais=host?AIR:((hb&&Array.isArray(hb.presence.ais))?hb.presence.ais:[]);
    const bots=gBots.map((l,i)=>{ const X=AIX(), a=ais[i]&&X&&X.get(ais[i]);
      return a?{k:'b'+a.id,i,lvl:l,ro:!host,name:a.name,tag:X.tag(),av:`<span class="wr-pic">${X.avImg(a.av)}</span>`}
        :{k:'b'+BN[i],i,lvl:l,ro:!host,name:BN[i],tag:zTag(),av:botAv(BN[i],{nt:1})||zImg(BN[i],'wr-pic',l)}; });
    const need=(CFG.minPlayers||2)-rows.length-bots.length, hn=hb?clean(hb.presence.name):'';
    const note=host?(early?'Chưa đến giờ hẹn':(need>0?`Cần thêm ${need} người hoặc máy để bắt đầu`:''))
      :!hb?(sch&&sch.at?'Chủ phòng chưa vào, bạn cứ ở đây chờ':'Chưa thấy chủ phòng, kiểm tra lại mã phòng')
      :early?'Đến giờ hẹn chủ phòng sẽ bắt đầu ván':`${MODE==='watcher'?'Bạn đang xem · ':''}Chờ ${hn} bắt đầu ván`;
    const rkG=host?0:hostRK();
    const note2=(host&&RK)?`${guests().filter(gReady).length}/${guests().length} người đã bấm Sẵn sàng${need>0?` · cần thêm ${need}`:''}`
      :(rkG&&MODE==='client')?(imReady()?'Đã sẵn sàng — chờ chủ phòng':'Chủ phòng mời bạn vào ván mới')
      :note;
    const rdyBtn=(rkG&&MODE==='client')?{on:imReady()}:null;
    const own=host?optHtml('l')+(CFG.setup?CFG.setup.html(rows.length+bots.length):''):((CFG.setup&&CFG.setup.view&&hb&&hb.presence.setup)?CFG.setup.view(hb.presence.setup):'');
    const ci=$('#l-chatf input'), cv=ci?ci.value:'', cf=ci&&document.activeElement===ci;
    const R=lobbyBox(PBGroom.html({id:CFG.id, title:CFG.title, code:CODE, host, people:rows, bots, max:CFG.maxPlayers||4, min:CFG.minPlayers||2, cover:coverUrl(),
      sched:sch&&sch.at?schedBanner(sch.at):'', top:CFG.setup&&CFG.setup.top?CFG.setup.top(host,hb&&hb.presence.setup,rows.length+bots.length):'', own, ownTitle:host?'Tuỳ chỉnh ván':'Thiết lập ván', rieng:(host&&!AIROOM)?{on:rieng()}:null,
      note:note2, ready:rdyBtn, early:host&&early, auto:!!(AIROOM&&!early),
      chat:PBGroom.chat({quick:['Chào cả nhà!','Sẵn sàng!','Chờ chút nhé','Vào nhanh nào'],stk:STKS.map(k=>`<button type="button" data-stk="${k}"><img src="${ROOTP}brand/stk/${k}.webp" alt="" loading="lazy"></button>`).join('')})}),{
      copy:()=>copyTxt(CODE,'Đã sao chép mã phòng '+CODE),
      share:()=>{ const t=`Vào chơi ${CFG.title} với mình nhé:`, u=inviteLink(); PBGroom.share({title:CFG.title,text:t,url:u},()=>copyTxt(t+' '+u,'Đã sao chép lời mời kèm link, dán vào Zalo/Messenger để gửi')); },
      add:()=>{ if(people.length+LB.length<CFG.maxPlayers) setBots(LB.concat(LB.length?LB[LB.length-1]:(ls.get('bg-diff')||'med'))); },
      del:i=>{ if(!(i>=0&&i<LB.length)) return; AIR.splice(i,1); if(ZORD&&i<ZORD.length) ZORD=ZORD.filter((_,k)=>k!==i).concat(ZORD[i]); setBots(LB.filter((_,k)=>k!==i)); }, /* bớt đúng máy đó, các máy còn lại giữ nguyên tên */
      lvl:(i,v)=>{ if(!LVLS.some(l=>l[0]===v)) return; ls.set('bg-diff',v); setBots(LB.map((x,k)=>k===i?v:x)); },
      rieng:()=>doiRieng(),
      prof:d=>P&&P.profile&&P.profile(d.uid,{name:d.n,av:d.a}), 'add-fr':d=>{ P&&P.addFriend(d.uid,{name:d.n,av:d.a}); toast('Đã gửi lời mời kết bạn tới '+esc(d.n)); }, acc:d=>P&&P.acceptFriend(d.uid), login:()=>P&&P.login(),
      xfer:d=>askXfer(d.pid,d.n), kick:d=>askKick(d.pid,d.n), ready:()=>setReady(), start:()=>hostStart() });
    lobbyBind(cv,cf);
    if(host&&CFG.setup&&R.ownNew) CFG.setup.bind($('#tb-box'),rows.length+bots.length,()=>{ if(CFG.setup.share) hostPresence(); lobby(); },()=>{ if(CFG.setup.share) hostPresence(); });
  }
  function setBots(L){ LB=L; aiFill(); ls.set(botKey(),JSON.stringify(LB.length?LB:botsLoad())); hostPresence(); lobby(); }
  /* vẽ phòng chờ: chỉ sửa phần thay đổi (core/lobby-room.js) */
  function lobbyBox(html,on){ document.body.classList.remove('ingame','nv-has'); const o=document.getElementById('nv-ord'); if(o&&o._k){ o.innerHTML=''; o._k=''; }
    const b=$('#tb-box'); b._last=null; b._st=0; b.classList.remove('hero','lob'); return PBGroom.mount(b,html,on); }
  function lobbyBind(cv,cf){ const P=window.PBG, b=$('#tb-box');
    const inv=$('#l-inv'); if(inv){ if(P&&P.renderInvite) P.renderInvite(inv); else inv.innerHTML='<div class="mute">Đang tải…</div>'; }
    renderChat(); const f=$('#l-chatf'); if(f){ const i=f.querySelector('input'); if(cv&&i.value!==cv) i.value=cv; if(cf&&document.activeElement!==i) i.focus({preventScroll:true}); f.onsubmit=e=>{ e.preventDefault(); const v=i.value; if(chatSend(v)) i.value=''; i.focus({preventScroll:true}); }; }
    b.querySelectorAll('.tb-lchat .qk button').forEach(x=>x.onclick=()=>chatSend(x.dataset.q)); }
  /* uid khách gửi qua phòng chỉ dùng để tra hồ sơ; pid của người đăng nhập luôn dẫn xuất từ uid nên đối chiếu được */
  function okUid(pr){ const u=pr&&pr.uid; return (typeof u==='string'&&/^[\w-]{6,40}$/.test(u)&&pr.pid===uidPid(u))?u:undefined; }
  function okAv(a){ return (typeof a==='string'&&a.length<300&&(/^a:[\w-]+$/.test(a)||/^https:/.test(a)||a.length<=4))?a:undefined; }
  /* Đúng những người và máy của ván vừa xong: giữ nguyên ghế để điểm, phỉnh, lượt đổi bên nối tiếp. Có người mới hay vắng thì trả null (ván mới tinh) */
  function vanCu(gs){ if(JSON.stringify(LB)!==PREVB||PREV.seats.some(p=>p.bot&&p.pid)) return null; const ng=PREV.seats.filter(p=>!p.bot&&p.pid!==PID); if(ng.length!==gs.length||!PREV.seats.some(p=>!p.bot&&p.pid===PID)) return null;
    const out=PREV.seats.map(p=>{ if(p.bot) return p; if(p.pid===PID) return Object.assign({},p,{peer:MYPEER}); const g=gs.find(x=>String(x.presence.pid||'')===p.pid); return g?Object.assign({},p,{peer:g.peer}):null; });
    return out.every(Boolean)?out:null; }
  function hostStart(){ optSave('l'); if(SCHED&&SCHED.at>Date.now()){ toast('Chưa đến giờ hẹn — còn '+fmtLeft(SCHED.at-Date.now())); return; }
    let gs=guests();
    if(RK){ const no=gs.filter(g=>!gReady(g));
      if(no.length){ const t=Date.now();
        if(!(startWarn&&t-startWarn<8000)){ startWarn=t; toast('Còn '+no.length+' người chưa bấm Sẵn sàng. Bấm lần nữa để bắt đầu không có họ, họ vẫn ở phòng xem ván.'); return; } }
      startWarn=0; gs=gs.filter(gReady); /* không tự bù máy cho đủ số người ván trước: thêm máy hay không là do chủ phòng chọn (Phi, 29/12) */ }
    const cu=(RK&&PREV)?vanCu(gs):null;
    if(cu){ gs.forEach(g=>lastAct[g.peer]=(g.presence.act&&g.presence.act.n)||0); const pv=PREV; RK=0; PREV=null; LOBBY=false; S=newGameDice(cu,now(),pv); S.v=(pv.v||0)+1; ME=S.seats.findIndex(p=>!p.bot&&p.pid===PID); commit(); return; }
    gs=gs.slice(0, CFG.maxPlayers-1);
    const A1=acct(), seats=[{name:myName(),pid:PID,peer:MYPEER,uid:A1.uid||undefined,av:A1.av||undefined}, ...gs.map(g=>({name:clean(g.presence.name), peer:g.peer, pid:String(g.presence.pid||'').slice(0,20), uid:okUid(g.presence), av:okAv(g.presence.av)}))];
    botSeats(LB.slice(0,Math.max(0,CFG.maxPlayers-seats.length)),AIR).forEach(b=>seats.push(b));
    if (seats.length<CFG.minPlayers){ toast(`Cần ít nhất ${CFG.minPlayers} người chơi — bấm Thêm máy hoặc chờ bạn bè vào phòng`); return; }
    if (SCHED){ try{ window.PBG&&PBG.sched&&PBG.sched.started(CODE).catch(()=>{}); }catch(e){} SCHED=null; }
    gs.forEach(g=>lastAct[g.peer]=(g.presence.act&&g.presence.act.n)||0);
    RK=0; PREV=null; LOBBY=false; startGame(seats,'host');
  }


  /* ===== NGƯỜI CHƠI AI ===== */
  /* AI suy nghĩ như người: mỗi nước chờ một khoảng NGẪU NHIÊN khác nhau theo tính cách.
     Nước đầu của lượt nghĩ lâu (vài giây, đôi khi rất lâu), các bước tiếp trong cùng lượt nghĩ ngắn hơn.
     Luôn dưới 60% thời gian của lượt để không bao giờ bị tính hết giờ. Máy thường ("Máy An"…) giữ tốc độ cũ. */
  const AITH={}; window.__aiThink=[];
  const THINK={ nhanh:[2500,6000], vui:[3000,8000], chac:[4000,11000], tinh:[5000,13000] };
  function aiThinking(seat,p,t){ const X=AIX(), a=X&&X.get(p.ai); const tk=String(S.turnAt||'')+'|'+String(S.turn!=null?S.turn:'')+'|'+String(S.round!=null?S.round:'');
    const k=tk+'|'+String(S.phase||'')+'|'+String(S.step!=null?S.step:''); let r=AITH[seat];
    if(!r||r.k!==k){ const first=!r||r.tk!==tk, R=THINK[(a&&a.style)||'chac']||THINK.chac, lim=CFG.turnLimit?CFG.turnLimit*600:20000;
      let ms=first?R[0]+Math.random()*(R[1]-R[0]):900+Math.random()*2600;
      if(first&&Math.random()<0.15) ms+=4000+Math.random()*6000;   /* thỉnh thoảng nghĩ rất lâu */
      ms=Math.round(Math.min(ms,lim)); r=AITH[seat]={k,tk,until:t+ms}; window.__aiThink.push({seat,ms,first,name:p.name}); if(window.__aiThink.length>200) window.__aiThink.shift(); }
    return t<r.until; }
  function aiFill(force){ const X=AIX(); if(!X) return; if(!force&&!AIR.some(Boolean)){ AIR=[]; return; }
    AIR=AIR.slice(0,LB.length); const have=AIR.filter(Boolean); const need=LB.length-have.length; if(need<=0) return;
    const add=X.pick(CFG.id,need,have); let k=0; AIR=LB.map((_,i)=>AIR[i]||(add[k++]||{}).id||null); }
  /* vào phòng AI: có người thật làm chủ rồi thì vào làm khách, chưa có thì mình làm chủ phòng */
  async function aiEnter(code){ for(let i=0;i<30&&!AIX();i++) await new Promise(r=>setTimeout(r,100)); const X=AIX(); if(X&&X.load) await X.load();
    const R0=X&&X.room(CFG.id,code); if(!R0){ toast('Phòng AI '+esc(code)+' đã đóng — tạo phòng mới nhé',true); return; }
    if(!myName()) ls.set('bg-name','Khách '+String(PID||'').slice(-3)); AIPEND=R0; await joinRoom(code); const aiRoom=ROOM; let n=0;
    const iv=setInterval(()=>{ if(!aiRoom||ROOM!==aiRoom||MODE!=='client'||S||CODE!==code||++n>10){ clearInterval(iv); return; } if(n<3+(parseInt(String(PID).replace(/\D/g,'').slice(-2)||'0',10)%3)) return; const hp=hostPeer(); if(hp&&fresh(hp.peer)){ clearInterval(iv); AIPEND=null; return; } clearInterval(iv); createRoom(code); },700); }
  function aiRest(){ if(!AIROOM||!S||!Array.isArray(S.seats)) return; const X=AIX(); if(!X) return; AIRND++; const used=S.seats.filter(p=>p.ai).map(p=>p.ai);
    S.seats.forEach(p=>{ if(!p.bot||!p.ai||!X.rests(p.ai,CODE+AIRND)) return; const nx=X.pick(CFG.id,1,used)[0]; if(!nx) return; used.push(nx.id); const old=p.name; p.name=nx.name; p.ai=nx.id; p.av=nx.av; p.lvl=nx.lvl; toast(esc(old)+' nghỉ, '+esc(nx.name)+' vào thay'); }); }
  /* phòng AI: đủ người là tự bắt đầu (20 giây sau lần cuối có người vào/ra; chủ phòng bấm sớm được) */
  setInterval(()=>{ if(!AIROOM||MODE!=='host'||!LOBBY||!ROOM) return; const el=document.getElementById('l-aicd'); const tot=1+guests().length+LB.length;
    if(tot<(CFG.minPlayers||2)){ if(el) el.textContent=''; return; } const left=Math.max(0,Math.ceil((AIAT+20000-Date.now())/1000)); if(el) el.textContent='Tự bắt đầu sau '+left+' giây';
    if(left<=0&&!document.querySelector('#tb-modal.show')){ AIAT=Date.now()+600000; hostStart(); } },1000);
  window.__tbAI=()=>({AIR,LB,AIROOM,MODE,LOBBY,CODE,seats:S&&S.seats&&S.seats.map(p=>({name:p.name,bot:!!p.bot,ai:p.ai||null}))});
  function askKick(pid,name){ modal('Mời người chơi ra khỏi phòng?','<b>'+esc(name||'Người chơi')+'</b> sẽ bị đưa ra khỏi phòng và không vào lại được phòng này.'+((S&&!LOBBY)?' Ghế của họ sẽ do máy chơi thay.':''),[{t:'Mời ra',pri:1,f:()=>doKick(pid,name)},{t:'Huỷ'}]); }
  function doKick(pid,name){ if(MODE!=='host'||!pid||pid===PID) return; KICK.add(String(pid));
    if(S&&!LOBBY){ const st=S.seats.find(p=>!p.bot&&p.pid===pid); if(st){ st.bot=true; st.lvl=st.lvl||'med'; st.peer=null; } if(Array.isArray(S.log)) S.log.unshift((name||'Một người chơi')+' đã bị mời ra khỏi phòng, máy chơi thay.'); commit(); }
    else { hostPresence(); lobby(); } toast('Đã mời '+esc(name||'người chơi')+' ra khỏi phòng'); }
  function askXfer(pid,name){ modal('Trao quyền chủ phòng?','<b>'+esc(name||'Người chơi')+'</b> sẽ thành chủ phòng: bắt đầu ván, thêm máy, mời người ra. Bạn vẫn ở trong phòng như người chơi bình thường.',[{t:'Trao quyền',pri:1,f:()=>doXfer(pid,name)},{t:'Huỷ'}]); }
  function doXfer(pid,name){ if(MODE!=='host'||!ROOM||!pid||pid===PID) return; const inGame=!!(S&&!LOBBY);
    XFER={pid:String(pid),t:Date.now(),lobby:!inGame,bots:LB,botn:ZORD,sched:SCHED};
    ROOM.presence({role:'guest', xfer:XFER, lobby:null, st:null, kick:null, bots:null, sched:null, act:null}).catch(()=>{});
    MODE='client'; seq=0; waiting=false; saveLast('guest'); SCHED=null; toast('Đã trao quyền chủ phòng cho '+esc(name||'người chơi'));
    if(!inGame){ S=null; LOBBY=false; lobby(); } else draw();
    setTimeout(()=>{ if(ROOM&&MODE!=='host') ROOM.presence({xfer:null}).catch(()=>{}); },60000); }
  function manageRoom(){ if(MODE!=='host'||!ROOM||!S) return; const others=S.seats.filter(p=>!p.bot&&p.pid&&p.pid!==PID);
    const html=others.length?`<div class="tb-mg">${others.map(p=>`<div class="r"><b>${esc(p.name)}</b>${fresh(p.peer)?'':'<small style="color:#b45309">vắng</small>'}<button class="tbtn sm own" data-mx="${esc(p.pid)}" data-pn="${esc(p.name)}">👑 Trao chủ phòng</button><button class="tbtn sm kick" data-mk="${esc(p.pid)}" data-pn="${esc(p.name)}">Mời ra</button></div>`).join('')}</div>`:'<p>Chỉ có bạn và máy trong ván này.</p>';
    modal('Quản lý phòng '+esc(CODE||''), html, [{t:'Đóng'}]);
    $$('#tb-mbox [data-mx]').forEach(x=>x.onclick=()=>{ closeModal(); askXfer(x.dataset.mx,x.dataset.pn); });
    $$('#tb-mbox [data-mk]').forEach(x=>x.onclick=()=>{ closeModal(); askKick(x.dataset.mk,x.dataset.pn); }); }
  setInterval(()=>{ const b=document.getElementById('tb-manage'); if(b&&b.closest('#tb-dd.open')) return; /* menu đang mở thì không thêm bớt hàng, kẻo ngón tay ấn trúng nút khác */ if(b) b.style.display=(MODE==='host'&&ROOM&&S&&!LOBBY&&S.seats.some(p=>!p.bot&&p.pid&&p.pid!==PID))?'inline-flex':'none'; },1000);

  /* ---------- Phòng hẹn giờ ---------- */
  function fmtLeft(ms){ ms=Math.max(0,ms); const h=Math.floor(ms/3600e3), m=Math.floor(ms%3600e3/60e3), s=Math.floor(ms%60e3/1e3); return h?`${h} giờ ${String(m).padStart(2,'0')} phút`:m?`${m} phút ${String(s).padStart(2,'0')} giây`:`${s} giây`; }
  function fmtAt(at){ const d=new Date(at), n=new Date(); const day=new Date(d).setHours(0,0,0,0), today=new Date(n).setHours(0,0,0,0); const dd=Math.round((day-today)/864e5);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} ${dd===0?'hôm nay':dd===1?'ngày mai':dd===2?'ngày kia':d.getDate()+'/'+(d.getMonth()+1)}`; }
  function schedLocal(code){ try{ const v=JSON.parse(sessionStorage.getItem('bg-sat-'+code)||'null'); if(v&&v.at) return v; }catch(e){} try{ const x=window.PBG&&PBG.sched&&PBG.sched.findCode&&PBG.sched.findCode(code); if(x) return {at:x.at}; }catch(e){} return null; }
  const cdFmt=ms=>{ ms=Math.max(0,ms); const h=Math.floor(ms/36e5), m=Math.floor(ms%36e5/6e4), x=Math.floor(ms%6e4/1e3); return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); };
  function schedBanner(at){ const left=at-Date.now(); return `<div class="tb-sch"><span class="ic"><img src="${BIMG('cal')}" alt="" style="width:40px;height:40px;object-fit:contain;display:block"></span><span><b>Phòng hẹn lúc ${fmtAt(at)}</b><small>${left>0?'Mọi người cứ vào phòng chờ trước':'Đã đến giờ hẹn'}</small></span><span class="cd" id="l-schcd">${left>0?cdFmt(left):'Bắt đầu được!'}<span>${left>0?'còn lại':''}</span></span></div>`; }
  setInterval(()=>{ const cd=document.getElementById('l-schcd'); if(!cd) return; const sc=MODE==='host'?SCHED:((hostPeer()&&hostPeer().presence.sched)||schedLocal(CODE)); if(!sc) return; const left=sc.at-Date.now();
    cd.innerHTML=left>0?`${cdFmt(left)}<span>còn lại</span>`:'Bắt đầu được!';
    const st=document.getElementById('l-start'); if(st&&MODE==='host'){ if(left<=0&&st.disabled){ st.disabled=false; const nt=document.getElementById('l-note'); if(nt) nt.textContent=''; toast('⏰ Đã đến giờ hẹn — bấm Bắt đầu ván',true); try{ SFX.chatPing(); }catch(e){} } } },1000);
  function schedForm(){ const P=window.PBG; if(!P||!P.user){ toast('Đăng nhập để đặt lịch phòng'); try{ P&&P.openLogin('Đăng nhập để đặt lịch mở phòng.'); }catch(e){} return; }
    const n=new Date(); const def=new Date(n.getTime()+60*60e3); def.setMinutes(def.getMinutes()<30?30:60,0,0);
    const hhmm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    let day=def.getDate()===n.getDate()?0:1, pub=1;
    box(`<div class="tb-sform"><h2><img class="bi" style="width:34px;height:34px;vertical-align:-8px" src="${BIMG('cal')}" alt="" draggable="false">Hẹn giờ mở phòng</h2><p class="sub">Phòng được tạo trước, mọi người vào chờ. Đến giờ, chủ phòng bấm Bắt đầu là vào ván.</p>
      <label>Ngày</label><div class="seg" id="s-day">${['Hôm nay','Ngày mai','Ngày kia'].map((t,i)=>`<button type="button" data-d="${i}" class="${i===day?'on':''}">${t}</button>`).join('')}</div>
      <label>Giờ bắt đầu</label><input type="time" id="s-time" value="${hhmm(def)}" step="300">
      <label>Ai được vào</label><div class="seg" id="s-pub"><button type="button" data-p="1" class="on">Mọi người (hiện ở sảnh)</button><button type="button" data-p="0">Chỉ người có mã</button></div>
      <div class="hint" id="s-hint"></div>
      <div class="tb-grid"><button class="tbtn pri" id="s-ok">Tạo phòng hẹn giờ</button><button class="tbtn" id="s-back">Quay lại</button></div></div>`);
    const calc=()=>{ const [h,m]=($('#s-time').value||'20:00').split(':').map(Number); const d=new Date(); d.setDate(d.getDate()+day); d.setHours(h||0,m||0,0,0); return d.getTime(); };
    const hint=()=>{ const at=calc(), left=at-Date.now(); $('#s-hint').innerHTML=left<5*60e3?'<span style="color:#b42318">Giờ hẹn phải sau bây giờ ít nhất 5 phút.</span>':left>48*3600e3+60e3?'<span style="color:#b42318">Chỉ hẹn được trong vòng 2 ngày.</span>':`Phòng mở lúc <b>${fmtAt(at)}</b> — còn ${fmtLeft(left)}.`; };
    $$('#s-day button').forEach(b=>b.onclick=()=>{ day=+b.dataset.d; $$('#s-day button').forEach(x=>x.classList.toggle('on',x===b)); hint(); });
    $$('#s-pub button').forEach(b=>b.onclick=()=>{ pub=+b.dataset.p; $$('#s-pub button').forEach(x=>x.classList.toggle('on',x===b)); });
    $('#s-time').oninput=hint; hint(); $('#s-back').onclick=menu;
    $('#s-ok').onclick=()=>{ const at=calc(), left=at-Date.now(); if(left<5*60e3||left>48*3600e3+60e3){ hint(); return; }
      const code=genCode(); const P=window.PBG;
      const done=()=>{ toast('Đã tạo phòng hẹn '+code+' lúc '+fmtAt(at),true); createRoom(code,{at,pub:!!pub}); };
      if(P.sched&&P.sched.add) P.sched.add({code,g:CFG.id,t:CFG.title,at,pub:!!pub,max:CFG.maxPlayers}).then(done,()=>{ toast('Chưa lưu được lịch, thử lại nhé'); }); else done(); }; }
  function drawMySched(){ const w=$('#m-myss'); if(!w) return; let L=[]; try{ L=(window.PBG&&PBG.sched&&PBG.sched.mine())||[]; }catch(e){} L=L.filter(x=>x.g===CFG.id&&!x.started&&x.at>Date.now()-2*3600e3);
    w.innerHTML=L.length?`<div class="tb-myss">${L.map(x=>`<div class="r"><b><img class="bi" src="${BIMG('cal')}" alt="" draggable="false">Phòng ${esc(x.code)} · ${fmtAt(x.at)}</b><button class="tbtn sm pri" data-so="${esc(x.code)}">Mở phòng chờ</button><button class="tbtn sm" data-sx="${esc(x.code)}">Huỷ</button></div>`).join('')}</div>`:'';
    w.querySelectorAll('[data-so]').forEach(b=>b.onclick=()=>{ const x=L.find(y=>y.code===b.dataset.so); if(x) createRoom(x.code,{at:x.at,pub:x.pub}); });
    w.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>modal('Huỷ phòng hẹn '+esc(b.dataset.sx)+'?','Phòng sẽ không còn hiện ở sảnh nữa.',[{t:'Huỷ phòng hẹn',pri:1,f:()=>{ PBG.sched.remove(b.dataset.sx).then(drawMySched).catch(()=>{}); }},{t:'Giữ lại'}])); }
  window.addEventListener('pbg-sched',()=>{ if(MODE==='local'&&!S&&$('#m-myss')) drawMySched(); });
  /* ---------- Ván chơi ---------- */

  /* ===== Tung xúc xắc chọn thứ tự đi (bật bằng CFG.diceOrder) ===== */
  const DICE_MS=5200; let diceShown='';
  function rollOrder(n){ const R=[...Array(n)].map(()=>[]); const d=()=>1+Math.floor(Math.random()*6);
    const sum=i=>R[i].map(r=>r[0]+r[1]); const cmp=(a,b)=>{ const A=sum(a),B=sum(b); for(let k=0;k<Math.max(A.length,B.length);k++){ const x=A[k]||0,y=B[k]||0; if(x!==y) return y-x; } return 0; };
    let grp=[[...Array(n).keys()]];
    for(let guard=0;guard<20;guard++){ let again=false; const next=[];
      grp.forEach(g=>{ if(g.length<2){ next.push(g); return; } g.forEach(i=>R[i].push([d(),d()])); g.sort(cmp);
        let k=0; while(k<g.length){ let j=k+1; while(j<g.length && cmp(g[k],g[j])===0) j++; const sub=g.slice(k,j); next.push(sub); if(sub.length>1) again=true; k=j; } });
      grp=next; if(!again) break; }
    return {order:grp.flat(), rolls:R}; }
  /* nhiều game tự dựng lại S.seats và bỏ mất uid/av — gắn lại để avatar tài khoản dùng chung hiện đúng.
     Chỉ thêm 2 trường hiển thị, KHÔNG đụng luật chơi hay dữ liệu ván. */
  function keepAcc(S, seats){ try{ if(!S||!Array.isArray(S.seats)) return S;
      S.seats.forEach((st,i)=>{ if(!st||st.bot) return;
        let src=null;
        if(st.pid) src=seats.find(x=>x&&!x.bot&&x.pid&&String(x.pid)===String(st.pid));
        if(!src&&st.peer) src=seats.find(x=>x&&!x.bot&&x.peer&&x.peer===st.peer);
        if(!src&&seats[i]&&!seats[i].bot&&seats[i].name===st.name) src=seats[i];
        if(!src) src=seats.find(x=>x&&!x.bot&&x.name===st.name);
        if(src){ if(!st.uid&&src.uid) st.uid=src.uid; if(!st.av&&src.av) st.av=src.av; } }); }catch(e){} return S; }
  function newGameDice(seats, t, prev){
    if (!CFG.diceOrder) return keepAcc(CFG.newGame(seats, t, prev), seats);
    const R=rollOrder(seats.length); const ordered=R.order.map(i=>seats[i]);
    const S=keepAcc(CFG.newGame(ordered, t, prev), ordered);
    if (typeof S.turn==='number') S.turn=0; if ('first' in S) S.first=0;
    if (Array.isArray(S.log) && typeof S.log[0]==='string' && /đi trước/.test(S.log[0])) S.log[0]=S.log[0].replace(/—\s*[^—]*đi trước\./,'— '+ordered[0].name+' đi trước.');
    S.ordDice={id:t+'-'+Math.random().toString(36).slice(2,7), rows:R.order.map(i=>({name:seats[i].name, color:seats[i].color||'', r:R.rolls[i]}))};
    S.diceUntil=t+DICE_MS; if (typeof S.turnAt==='number') S.turnAt=t+DICE_MS;
    if (Array.isArray(S.log)) S.log.unshift('🎲 Tung xúc xắc chọn lượt: '+S.ordDice.rows.map((x,k)=>(k+1)+'. '+x.name+' ('+x.r.map(a=>a[0]+a[1]).join('→')+')').join(', ')+'.');
    return S; }
  function dieSVG(v,cls){ const P={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]}[v];
    return `<svg viewBox="0 0 100 100" class="${cls||''}"><rect x="5" y="5" width="90" height="90" rx="20" fill="#fffdf6" stroke="#3a2412" stroke-width="5"/><rect x="11" y="11" width="78" height="30" rx="14" fill="#fff" opacity=".7"/>${P.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${v===1?'#c62828':'#2b1a0c'}"/>`).join('')}</svg>`; }
  function showDice(S){
    if (!S||!S.ordDice||diceShown===S.ordDice.id) return; diceShown=S.ordDice.id;
    const left=(S.diceUntil||0)-now(); if (left<800) return;
    if (!document.getElementById('dice-css')){ const st=document.createElement('style'); st.id='dice-css'; st.textContent=`
#dice-ov{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.72);backdrop-filter:blur(3px);animation:dov .3s both;padding:12px}
@keyframes dov{from{opacity:.4}} /* không bắt đầu từ 0: máy chậm thì lớp này đã chặn chạm mà chưa nhìn thấy */
#dice-ov .dbox{width:min(480px,100%);max-height:100%;overflow:auto;background:linear-gradient(180deg,#fff7e2,#f1dfb4);border:3px solid #6b4220;border-radius:20px;box-shadow:0 0 0 4px #e8c06a,0 20px 50px rgba(0,0,0,.6);padding:16px 16px 12px;font-family:"Times New Roman",serif;color:#2b1a0c;text-align:center}
#dice-ov h3{margin:0 0 10px;font-size:22px;color:#7a1f10}
#dice-ov .drow{display:flex;align-items:center;gap:10px;padding:7px 10px;margin:6px 0;border-radius:12px;background:#fffdf5;border:1.5px solid #d8b878;transition:transform .45s,background .3s}
#dice-ov .drow .rk{flex:none;width:30px;height:30px;border-radius:50%;background:#bfa678;color:#fff;font-weight:bold;display:flex;align-items:center;justify-content:center;font-size:16px;opacity:0;transform:scale(.3);transition:.35s}
#dice-ov.done .drow .rk{opacity:1;transform:none}
#dice-ov.done .drow.r1{background:#fff2b8;border-color:#e0a62c}#dice-ov.done .drow.r1 .rk{background:#d48a0a}
#dice-ov .drow .nm{flex:1;text-align:left;font-weight:bold;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dice-ov .drow .nm i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.35)}
#dice-ov .dd{display:flex;gap:4px;align-items:center}
#dice-ov .dd svg{width:34px;height:34px}
#dice-ov .rolling .dd svg{animation:dshake .18s infinite alternate}
@keyframes dshake{from{transform:rotate(-14deg) translateY(-2px)}to{transform:rotate(14deg) translateY(2px)}}
#dice-ov .sm{font-weight:bold;min-width:30px;font-size:20px;color:#7a1f10;text-align:right}
#dice-ov .tie{display:block;font-size:11px;line-height:1.1;color:#8a5a2b;font-style:italic;font-weight:normal}
#dice-ov .lbl{font-size:13px;color:#8a5a2b;opacity:0;transition:.3s}
#dice-ov.done .lbl{opacity:1}
#dice-ov .go{margin-top:8px;padding:8px 22px;border-radius:999px;border:2px solid #6b4220;background:linear-gradient(180deg,#ffe9a8,#e0a645);font:bold 16px "Times New Roman",serif;color:#3a1a08;cursor:pointer}
#dice-ov{background:rgba(29,42,74,.55)!important}
#dice-ov .dbox{background:#fff!important;border:0!important;box-shadow:0 24px 60px rgba(29,42,74,.35)!important;font-family:"Be Vietnam Pro",sans-serif!important;color:#1D2A4A}
#dice-ov h3{font-family:"Baloo 2",sans-serif!important;font-weight:800;color:#1D2A4A!important}
#dice-ov .drow{background:#F2F6FC!important;border:1.5px solid #DFE6F1!important}
#dice-ov.done .drow.r1{background:#FFF1E2!important;border-color:#FF8A1E!important}#dice-ov.done .drow.r1 .rk{background:#FF8A1E!important}
#dice-ov .drow .rk{background:#9AA7BE}
#dice-ov .sm{color:#1D2A4A!important;font-family:"Baloo 2",sans-serif}
#dice-ov .tie,#dice-ov .lbl{color:#64728F!important}
#dice-ov .go{border:0!important;background:#FF8A1E!important;color:#fff!important;box-shadow:0 4px 0 #D96A00;font:700 17px "Baloo 2",sans-serif!important}
@media (max-height:500px){#dice-ov .dbox{padding:10px}#dice-ov h3{font-size:18px;margin-bottom:4px}#dice-ov .drow{padding:4px 8px;margin:4px 0}#dice-ov .dd svg{width:26px;height:26px}}
`; document.head.appendChild(st); }
    const old=document.getElementById('dice-ov'); if(old) old.remove();
    const rows=S.ordDice.rows; const n=rows.length;
    const shuf=[...Array(n).keys()].sort(()=>Math.random()-.5); // hiện lúc tung theo thứ tự lộn xộn
    const ov=document.createElement('div'); ov.id='dice-ov';
    ov.innerHTML=`<div class="dbox"><h3>🎲 Tung xúc xắc chọn lượt đi</h3><div class="dlist" style="position:relative"></div><div class="lbl">Ai tổng cao nhất đi trước. Bằng điểm thì tung lại.</div><button class="go">Bắt đầu chơi</button></div>`;
    document.body.appendChild(ov);
    const list=ov.querySelector('.dlist');
    rows.forEach((x,k)=>{ const el=document.createElement('div'); el.className='drow rolling'; el.dataset.k=k;
      el.innerHTML=`<span class="rk">${k+1}</span><span class="nm">${esc(x.name)}</span><span class="dd">${dieSVG(1)}${dieSVG(1)}</span><span class="sm">?</span>`;
      list.appendChild(el); });
    const els=[...list.children]; const H=els[0]?els[0].getBoundingClientRect().height+12:52;
    els.forEach((el,k)=>{ el.style.transform=`translateY(${(shuf.indexOf(k)-k)*H}px)`; });
    try{ SFX&&SFX.init&&SFX.init(); }catch(e){}
    let tk=0; const spin=setInterval(()=>{ tk++; els.forEach(el=>{ if(!el.classList.contains('rolling')) return; el.querySelector('.dd').innerHTML=dieSVG(1+Math.floor(Math.random()*6))+dieSVG(1+Math.floor(Math.random()*6)); }); },200);
    els.forEach((el,k)=>{ setTimeout(()=>{ const r=rows[k].r, last=r[r.length-1]; el.classList.remove('rolling'); el.querySelector('.dd').innerHTML=dieSVG(last[0])+dieSVG(last[1]);
      el.querySelector('.sm').innerHTML=r.length>1?`<span class="tie">${r.slice(0,-1).map(a=>a[0]+a[1]).join(' → ')} hòa, tung lại →</span> ${last[0]+last[1]}`:(last[0]+last[1]); }, 900+shuf.indexOf(k)*280); });
    const tDone=900+n*280+250;
    setTimeout(()=>{ clearInterval(spin); els.forEach(el=>{ el.style.transform='translateY(0)'; }); els[0]&&els[0].classList.add('r1');
      els.forEach((el,k)=>{ el.querySelector('.rk').textContent=k+1; el.querySelector('.nm').insertAdjacentHTML('beforeend',` <small style="font-weight:normal;color:#8a5a2b">— đi thứ ${k+1}</small>`); });
      ov.classList.add('done'); }, tDone);
    const close=()=>{ clearInterval(spin); ov.style.pointerEvents='none'; ov.style.transition='opacity .3s'; ov.style.opacity='0'; setTimeout(()=>ov.remove(),300); };
    ov.querySelector('.go').onclick=close; setTimeout(close, Math.max(tDone+4000, left-200));
  }
  function startGame(seats, mode){
    if (seats[0]) seats[0].host=true;   // ghế đầu khi bắt đầu là chủ phòng (trước khi xáo chỗ)
    if (CFG.shuffleSeats!==false){ for(let i=seats.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [seats[i],seats[j]]=[seats[j],seats[i]]; } }
    const DL=ls.get('bg-diff')||'med'; seats.forEach(s=>{ if(s.bot&&!s.lvl) s.lvl=DL; });
    MODE=mode; S=newGameDice(seats.map((s,i)=>Object.assign({color:COLORS[i%COLORS.length]},s)), now()); S.v=1; ME=Math.max(0,S.seats.findIndex(p=>!p.bot&&p.pid===PID)); if(S.seats[ME]&&S.seats[ME].bot) ME=S.seats.findIndex(p=>!p.bot);
    if (!CFG.diceOrder && S.seats&&S.seats[0]&&S.seats[0].name&&S.log&&Array.isArray(S.log)) S.log.unshift('Bốc thăm thứ tự: '+S.seats.map(p=>p.name).join(' → ')+'. '+S.seats[S.turn>=0?S.turn:0].name+' đi trước.');
    if(mode==='local'){ XCODE=''; if(XEM()&&XEM().duoc(CFG.id)&&!ls.get('pbg-xem-bao')){ ls.set('pbg-xem-bao','1'); setTimeout(()=>toast('Mọi người có thể xem ván này. Tắt trong Cài đặt'),1800); } }
    document.body.classList.add('ingame'); setTop(); commit(); CFG.onStart && CFG.onStart();
  }
  function commit(){ luuVan(); catDoi(); S.v=Math.max(S.v||0,hostVersion)+1;hostVersion=S.v; aiTag(S); if (MODE==='host'){ ROOM.presence(Object.assign({role:'host', name:myName(), pid:PID, lobby:false, nk:NHIEM||null, st:S, now:Date.now(), kick:[...KICK].slice(-20), xfer:null, sched:null, prv:rieng()?1:null},acct())).catch(()=>{}); announce(); } draw(); if(XEM()) XEM().doi(); }
  function hostPresence(first){ if(MODE!=='host'||!ROOM) return; luuVan(); ROOM.presence(Object.assign({role:'host', name:myName(), pid:PID, lobby:true, rkv:RK, xfer:null, act:null, kick:[...KICK].slice(-20), bots:LB, ais:AIR, botn:ZORD, sched:SCHED?{at:SCHED.at}:null, prv:rieng()?1:null},(CFG.setup&&CFG.setup.share)?{setup:CFG.setup.share()}:{},acct(), first?{}:{})).catch(()=>{}); announce(); }
  // giữ các ô người chơi luôn nằm trong màn hình (không tràn viền trên điện thoại)
  /* điện thoại xoay ngang: nếu ván dài hơn màn hình thì thu nhỏ vừa khung (không áp dụng game có canvas/3D) */
  const LANDQ=window.matchMedia?matchMedia('(max-height:520px) and (orientation:landscape)'):null;
  function fitLand(){ try{ const g=document.getElementById('tb-game'); if(!g) return; if(!LANDQ||!LANDQ.matches||CFG.noFit||g.querySelector('canvas,.dd-md,.ww-md')){ if(g.style.zoom) g.style.zoom=''; return; }
    g.style.zoom=''; const top=g.getBoundingClientRect().top+scrollY, h=Math.max(g.scrollHeight+top,document.documentElement.scrollHeight), avail=innerHeight;
    if(h>avail+4){ const z=Math.max(.62,(avail-top)/(h-top)); g.style.zoom=z.toFixed(3); } }catch(e){} }
  if(LANDQ&&LANDQ.addEventListener) LANDQ.addEventListener('change',()=>{ fitLand(); });
  window.addEventListener('resize',()=>{ clearTimeout(window.__fitT); window.__fitT=setTimeout(fitLand,120); });
  function keepIn(){ try{ const W=document.documentElement.clientWidth; document.querySelectorAll('#tb-game [class*="seat"]').forEach(el=>{ if(el.parentElement&&el.parentElement.closest('[class*="seat"]')) return; el.style.translate=''; const r=el.getBoundingClientRect(); if(!r.width||r.width>W-8) return; let dx=0; if(r.left<4) dx=4-r.left; else if(r.right>W-4) dx=W-4-r.right; if(dx) el.style.translate=dx.toFixed(1)+'px 0'; }); }catch(e){} }
  addEventListener('resize',()=>requestAnimationFrame(keepIn));
  /* ===== THANH ĐIỀU HƯỚNG CHUNG: [Home · tên game] [thứ tự lượt] [⋮] =====
     Thứ tự lượt nằm NGAY TRONG thanh trên cùng (không nổi, không đè bàn chơi). Điện thoại dọc: xuống hàng thứ hai của chính thanh đó.
     Ô người chơi có bề rộng cố định theo số người — đổi lượt chỉ đổi màu, không đổi kích thước.
     CFG.order=false: game vai ẩn/không theo lượt thì không hiện. Nhiều người cùng đi một lúc: hiện chấm "đang chờ" thay cho số thứ tự. */
  const NV_OFF={'ma-soi':1,'avalon':1,'nha-doc-tai':1,'dem-ninja':1,'lo-to':1,'bau-cua':1,'xoc-dia':1,
    /* chủ web chốt 24/12: cờ vua, cờ tướng, cờ vây đã có thông tin lượt riêng nên không hiện thứ tự lượt */
    'chess':1,'chess-3d':1,'co-tuong':1,'co-vay':1};
  function navCss(){ if(document.getElementById('nv-css')) return; const st=document.createElement('style'); st.id='nv-css';
    const N=':root:root:root:root:root body';
    st.textContent=`
${N} .tb-top{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;padding:5px 10px!important;min-height:46px!important;box-sizing:border-box!important;zoom:1!important;overflow:visible!important}
${N} .tb-top>h1{display:block!important;order:0!important;flex:0 1 auto!important;min-width:0!important;max-width:30vw;margin:0!important;padding:0!important;font-size:16px!important;line-height:1.2!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;letter-spacing:0!important}
${N} .tb-top>.sp{display:none!important}
${N} .tb-top>#tb-home,${N} .tb-top>#tb-menubtn{flex:none!important;width:36px!important;height:36px!important;display:inline-flex!important}
${N} .tb-top>#tb-menubtn{order:20!important;margin-left:0!important}
${N} .tb-top>#tb-more{order:20!important;flex:none!important}
${N} .tb-top>#tb-home svg,${N} .tb-top>#tb-menubtn svg{width:20px!important;height:20px!important}
${N} .tb-top>#tb-home,${N} .tb-top>#tb-menubtn{padding:0!important;border-radius:50%!important;font-size:0!important}
${N} .tb-top>.code{order:19!important;flex:none!important}
${N} .tb-top>.code:empty{display:none!important}
${N} .tb-top #nv-ord{order:10!important;flex:1 1 0!important;min-width:0!important;height:30px;display:flex!important;align-items:center;justify-content:center;gap:5px;overflow:hidden;position:static!important;transform:none!important;background:none!important;border:0!important;padding:0!important;margin:0!important;pointer-events:none}
#nv-ord .nv-o{flex:0 1 118px;min-width:0;height:26px;box-sizing:border-box;display:flex;align-items:center;gap:5px;padding:0 8px 0 4px;border-radius:9px;border:1px solid color-mix(in srgb,currentColor 20%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);font:600 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;color:inherit;white-space:nowrap}
#nv-ord .nv-o>b{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font:700 11px/1 "Be Vietnam Pro",system-ui,sans-serif;background:color-mix(in srgb,currentColor 16%,transparent);color:inherit}
#nv-ord .nv-o>span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
#nv-ord .nv-o>b.nv-z,#nv-ord.multi .nv-o>b.nv-z,#nv-ord .nv-o.nv-on>b.nv-z{width:20px;height:20px;margin:0;border:0;background:none;font-size:0;overflow:hidden}#nv-ord .nv-z>img{display:block;width:100%;height:100%;border-radius:50%}
#nv-ord .nv-o.nv-me>span{font-weight:800}
#nv-ord .nv-o i{font-style:normal}#nv-ord .nv-s{display:none}
@media (max-width:640px) and (orientation:portrait){#nv-ord:is(.five,.many) .nv-f{display:none}#nv-ord:is(.five,.many) .nv-s{display:inline}}
@media (max-width:900px) and (orientation:landscape){#nv-ord.many .nv-f{display:none}#nv-ord.many .nv-s{display:inline}}
#nv-ord .nv-o.nv-on{background:var(--nv-on,#FF8A1E);border-color:color-mix(in srgb,#fff 55%,var(--nv-on,#FF8A1E));color:var(--nv-ont,#fff)}
#nv-ord .nv-o.nv-on>b{background:var(--nv-ont,#fff);color:var(--nv-on,#FF8A1E)}
#nv-ord.multi .nv-o>b{background:none;border:1.5px solid color-mix(in srgb,currentColor 40%,transparent);width:10px;height:10px;margin:0 4px;font-size:0}
#nv-ord.multi .nv-o.nv-on{background:color-mix(in srgb,var(--nv-on,#FF8A1E) 22%,transparent);border-color:var(--nv-on,#FF8A1E);color:inherit}
#nv-ord.multi .nv-o.nv-on>b{background:var(--nv-on,#FF8A1E);border-color:var(--nv-on,#FF8A1E)}
@media (max-width:640px) and (orientation:portrait){
  ${N} .tb-top{flex-wrap:wrap!important}
  ${N} .tb-top>h1{flex:1 1 0!important;max-width:none}
  ${N} .tb-top>#tb-home,${N} .tb-top>#tb-menubtn{width:32px!important;height:32px!important}
  ${N} .tb-top{min-height:40px!important;padding:3px 8px 4px!important;row-gap:3px!important}
  ${N} .tb-top #nv-ord{order:30!important;flex:1 1 100%!important;height:26px;gap:4px}
  #nv-ord .nv-o{height:24px}
  #nv-ord.many{height:52px!important}
  /* bàn bầu dục: thu lề trên/dưới của bàn để bù phần thanh cao thêm (hàng thứ tự lượt) */
  body.ov.nv-has .ov-tbl{margin-top:14px!important;margin-bottom:12px!important}
  ${N} .tb-top #nv-ord:empty{display:none!important}
  #nv-ord .nv-o{flex:1 1 0;max-width:132px;padding:0 6px 0 3px;font-size:12px}
  #nv-ord.many{flex-wrap:wrap;row-gap:4px;align-content:center}
  #nv-ord.many .nv-o{flex:0 0 calc(100%/var(--nv-cols,6) - 4px);max-width:none}
}
@media (max-height:520px) and (orientation:landscape){
  ${N} .tb-top{min-height:40px!important;padding:2px 10px!important}
  ${N} .tb-top>#tb-home,${N} .tb-top>#tb-menubtn{width:32px!important;height:32px!important}
  ${N} .tb-top>h1{max-width:22vw;font-size:14.5px!important}
  #nv-ord .nv-o{height:24px;font-size:12px}
}
#nv-ord.many .nv-o{padding:0 5px 0 3px;gap:3px}
@media (max-width:640px) and (orientation:portrait){#nv-ord.five{gap:3px}#nv-ord.five .nv-o{padding:0 4px 0 3px;gap:3px;font-size:11.5px}#nv-ord.five .nv-o>b{width:15px;height:15px;font-size:10px}}
${N} .tb-top #tb-dd .nv-ad{display:flex!important;align-items:center;gap:8px;width:auto!important;height:auto!important;padding:9px 16px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:14px!important;text-align:left;white-space:nowrap;justify-content:flex-start;position:static!important;margin:0!important}
${N} .tb-top #tb-dd .nv-ad::before{content:none!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad){display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important;width:100%!important;min-width:0!important;height:auto!important;min-height:40px;padding:8px 16px!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;position:static!important;text-align:left!important;white-space:nowrap;font-size:14px!important;font-weight:600!important;box-sizing:border-box!important;transform:none!important;filter:none!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad):hover{background:color-mix(in srgb,currentColor 10%,transparent)!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad)[style*="display: none"],${N} .tb-top #tb-dd :is(.tbtn,.nv-ad)[style*="display:none"]{display:none!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad)>svg,${N} .tb-top #tb-dd .ti{width:20px!important;height:20px!important;flex:none!important}
${N} .tb-top #tb-dd .bd{position:static!important;margin-left:auto!important;flex:none!important;width:auto!important;min-width:16px!important;height:16px!important;line-height:16px!important;padding:0 4px!important;border-radius:8px!important;text-align:center}
${N} .tb-top #tb-dd .bd:empty{display:none!important}
${N} .tb-top #tb-dd{right:8px!important;left:auto!important;top:100%!important;width:max-content!important;min-width:216px!important;max-width:min(300px,92vw)!important;padding:6px 0!important;border-radius:14px!important;overflow-x:hidden;background:var(--th-dd,#1a1a2e)!important;border:1px solid rgba(255,255,255,.15)!important;box-shadow:0 8px 28px rgba(0,0,0,.4)!important;flex-direction:column!important;order:99!important;z-index:70!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad){order:0!important;color:var(--th-ddt,#e8e0d0)!important;-webkit-text-fill-color:currentColor!important;max-width:100%!important;overflow:hidden;text-overflow:ellipsis;font-family:"Be Vietnam Pro",system-ui,sans-serif!important;letter-spacing:0!important;text-shadow:none!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad) :is(span,i,b):not(.bd){color:inherit!important}
${N} .tb-top #tb-dd [id*="fs"]:not(#tb-fs){display:none!important}
${N} .tb-top #tb-dd :is(.tbtn,.nv-ad,button,a).nv-an,${N} .tb-top #tb-dd .nv-zm[hidden]{display:none!important}
${N} .tb-top #tb-dd .nv-zm{display:flex!important;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:6px 16px;color:var(--th-ddt,#e8e0d0);font-family:"Be Vietnam Pro",system-ui,sans-serif;font-size:14px;white-space:nowrap}
${N} .tb-top #tb-dd .nv-zm button{display:inline-flex!important;align-items:center;justify-content:center;width:34px!important;height:30px!important;padding:0!important;border-radius:9px!important;border:1px solid currentColor!important;background:none!important;color:inherit!important;font:600 18px/1 system-ui!important}
${N} :is(.tb-top #tb-dd,#tb-menu#tb-menu) .nv-hu{padding:7px 16px 9px;color:var(--th-ddt,#e8e0d0);font-family:"Be Vietnam Pro",system-ui,sans-serif;font-size:14px}
${N} :is(.tb-top #tb-dd,#tb-menu#tb-menu) .nv-hu p{margin:0 0 6px;display:flex;align-items:center;gap:10px}
${N} :is(.tb-top #tb-dd,#tb-menu#tb-menu) .nv-hu>div{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
${N} :is(.tb-top #tb-dd,#tb-menu#tb-menu) .nv-hu button{min-height:34px!important;padding:0 6px!important;border-radius:9px!important;border:1px solid color-mix(in srgb,currentColor 45%,transparent)!important;background:none!important;color:inherit!important;font:600 12.5px/1.1 "Be Vietnam Pro",system-ui,sans-serif!important;white-space:nowrap;cursor:pointer}
${N} :is(.tb-top #tb-dd,#tb-menu#tb-menu) .nv-hu button[aria-pressed="true"]{background:#FF8A1E!important;border-color:#FF8A1E!important;color:#fff!important}
${N} .tb-top #tb-dd .nv-zm button[hidden]{display:none!important}
${N} .tb-top #tb-dd .nv-ad svg{width:20px;height:20px;flex:none}
${N} .tb-top #tb-dd{max-height:calc(100dvh - 60px);overflow-y:auto}
${N} .tb-top #tb-dd .nv-ic{display:inline-grid;place-items:center;width:20px;height:20px;flex:none;font-size:16px;line-height:1}
${N} .tb-top #tb-dd .nv-ic svg,${N} .tb-top #tb-dd .nv-ic img{width:20px;height:20px}
${N} .tb-top #tb-dd .nv-ic i{display:none}
${N}.nv-legacy #tb-game :is(.bgtools,.bmtools,.tstools){display:none!important}
${N}.nv-legacy.ingame :is(#bg,#bm,#ts){top:var(--nv-h,46px)!important;bottom:0!important;height:auto!important}
${N}.nv-legacy.ingame .tb-top{position:fixed!important;top:0;left:0;right:0;z-index:60!important}`;
    document.head.appendChild(st); }
  /* Nút lẻ các game tự gắn lên thanh trên cùng → gom hết vào menu ba chấm (nút trùng chức năng Toàn màn hình thì bỏ) */
  const NV_KEEP={'tb-home':1,'nv-ord':1,'tb-code':1,'tb-menubtn':1,'tb-dd':1,'tb-more':1};
  function navTidy(){ const top=document.querySelector('.tb-top'), dd=document.getElementById('tb-dd'); if(!top||!dd) return;
    if(document.body.classList.contains('tp-hd')) return; /* Cờ Tỷ Phú tự gom nút vào menu ba chấm riêng (#tb-more) */
    [...top.children].forEach(el=>{ if(NV_KEEP[el.id]||el.tagName==='H1'||el.classList.contains('sp')) return;
      if(el.tagName!=='BUTTON'&&el.tagName!=='A'){ if(el.id==='tb-menu'||el.id==='tb-menu-pop') el.remove(); return; }
      if(/fs/i.test(el.id)||el.id==='tb-more'||el.id==='tb-menu'){ el.style.setProperty('display','none','important'); el.dataset.nvx='1'; if(el.id==='tb-more'||el.id==='tb-menu') el.remove(); return; }
      const lb=(el.getAttribute('title')||el.getAttribute('aria-label')||'').split(':')[0].split('(')[0].trim(); const hasTx=(el.textContent||'').trim().length>1;
      if(!hasTx&&lb){ const sp=document.createElement('span'); sp.className='nv-lb'; sp.textContent=lb; const bd=el.querySelector('.bd'); if(bd) el.insertBefore(sp,bd); else el.appendChild(sp); }
      el.classList.add('nv-ad'); if(!el.classList.contains('tbtn')) el.classList.add('tbtn'); dd.insertBefore(el,document.getElementById('tb-sound')); });
    /* mọi dòng trong menu đều phải có chữ (nút chỉ có biểu tượng thì lấy chữ từ title) */
    dd.querySelectorAll(':scope>button,:scope>a').forEach(el=>{ if(el.querySelector('.nv-lb')) return; let tx=''; el.childNodes.forEach(n=>{ if(n.nodeType===3) tx+=n.textContent; else if(n.nodeType===1&&!n.classList.contains('bd')&&n.tagName!=='svg'&&n.tagName!=='SVG') tx+=n.textContent; }); if(tx.trim().length>1) return;
      const lb=(el.getAttribute('title')||el.getAttribute('aria-label')||'').split(/[:,(]/)[0].trim(); if(!lb) return; const sp=document.createElement('span'); sp.className='nv-lb'; sp.textContent=lb; const bd=el.querySelector('.bd'); if(bd) el.insertBefore(sp,bd); else el.appendChild(sp); el.classList.add('nv-ad'); }); }
  /* Game đời cũ tự vẽ thanh công cụ riêng (.bgtools/.bmtools/.tstools) và giấu thanh chung: nay dùng thanh chung, nút riêng của game vào menu ba chấm */
  const NV_SKIP=/Menu trò chơi|Toàn màn hình|Luật chơi|Trò chuyện|Âm thanh$|Cài đặt$/;
  function navLegacy(){ const tl=document.querySelector('#tb-game .bgtools,#tb-game .bmtools,#tb-game .tstools'), dd=document.getElementById('tb-dd'); if(!tl||!dd) return;
    document.body.classList.add('nv-legacy');
    const its=[...tl.querySelectorAll('button,a')].filter(b=>b.title&&!NV_SKIP.test(b.title)&&b.style.display!=='none');
    const key=its.map(b=>b.title+'|'+b.className).join('~'); let box=document.getElementById('nv-xt');
    if(!box){ box=document.createElement('div'); box.id='nv-xt'; box.style.display='contents'; dd.insertBefore(box,document.getElementById('tb-sound'));
      box.addEventListener('click',e=>{ const b=e.target.closest('[data-nvt]'); if(!b) return; const t=b.dataset.nvt; const src=[...document.querySelectorAll('#tb-game .bgtools *,#tb-game .bmtools *,#tb-game .tstools *')].find(x=>x.title===t); dd.classList.remove('open'); if(src) src.click(); }); }
    if(box._k===key) return; box._k=key;
    box.innerHTML=its.map(b=>`<button class="tbtn nv-ad" type="button" data-nvt="${esc(b.title)}"><span class="nv-ic">${b.innerHTML}</span><span class="nv-lb">${esc(b.title.split('·')[0].trim())}</span></button>`).join(''); }
  function navH(){ try{ const t=document.querySelector('.tb-top'); if(!t) return; const set=()=>{ const h=Math.round(t.getBoundingClientRect().height); if(h!==navH._h){ const first=navH._h==null; navH._h=h; document.documentElement.style.setProperty('--nv-h',h+'px'); /* thanh đổi chiều cao (vd xuống 2 hàng): báo cho game tự tính lại bố cục */ clearTimeout(navH._t); navH._t=setTimeout(()=>{ try{ window.dispatchEvent(new Event('resize')); }catch(e){} },first?250:60); } }; set(); if(!navH._ro&&window.ResizeObserver){ navH._ro=new ResizeObserver(set); navH._ro.observe(t); } }catch(e){} }
  const shortNm=n=>{ const t=String(n||'').replace(/^(Máy|Bot)\s+/i,''); return t||n; };
  try{ window.addEventListener('pbg-pc',()=>{ try{ if(S&&document.body.classList.contains('ingame')) orderBar(); }catch(e){} }); }catch(e){}
  function orderBar(){ try{ navCss(); navTidy(); navLegacy(); navH();
    const el=document.getElementById('nv-ord'); if(!el) return;
    const off=CFG.order===false||(CFG.order==null&&NV_OFF[CFG.id]);
    const rows=off?null:((S&&S.ordDice&&S.ordDice.rows&&S.ordDice.rows.length>=2)?S.ordDice.rows:((S&&Array.isArray(S.seats)&&S.seats.length>=2)?S.seats.map(p=>({name:p.name||'?'})):null));
    if(!rows){ if(el._k!==''){ el.innerHTML=''; el._k=''; } document.body.classList.remove('nv-has'); return; }
    let act=[]; if(S.phase!=='over'){ try{ act=(CFG.whoActs?CFG.whoActs(S):[])||[]; }catch(e){} }
    const actNames=act.map(i=>S.seats&&S.seats[i]&&S.seats[i].name), meName=S.seats&&S.seats[ME]&&S.seats[ME].name;
    const multi=act.length>=2, n=rows.length, many=n>=6; const zb={}; { const Z=ZB(); if(Z&&S.seats) S.seats.forEach(p=>{ if(p&&p.bot&&!p.ai&&Z.is(p.name)) zb[p.name]=Z.img(p.name,''); }); }
    /* người chơi thật: hiện avatar tài khoản trong cùng ô tròn 18px, không làm thanh cao thêm */
    const PP=window.PBG; if(PP&&PP.pc&&window.PBGav&&S.seats) S.seats.forEach((p,si)=>{ if(!p||p.bot||zb[p.name]) return; const sa=seatAcc(si); if(!sa||!sa.uid) return; const v=PP.pc.get(sa.uid), u=PBGav((v&&v.av)||sa.av); if(u) zb[p.name]='<img src="'+esc(u)+'" alt="" decoding="async">'; });
    const html=rows.map((x,k)=>{ const on=S.ordDice?actNames.includes(x.name):act.includes(k); const isAI=!!(S.seats&&S.seats.some(p=>p&&p.bot&&p.ai&&p.name===x.name)); return `<span class="nv-o${on?' nv-on':''}${x.name===meName?' nv-me':''}${isAI?' nv-ai':''}" title="${esc(x.name)}">${zb[x.name]?`<b class="nv-z">${zb[x.name]}</b>`:`<b>${k+1}</b>`}<span><i class="nv-f">${esc(x.name)}</i><i class="nv-s">${esc(shortNm(x.name))}</i></span></span>`; }).join('');
    const key=(multi?'m':'s')+n+html;
    if(el._k!==key){ el._k=key; el.className='nv-ord'+(multi?' multi':'')+(many?' many':'')+(n===5?' five':''); el.style.setProperty('--nv-cols',Math.ceil(n/2)); el.innerHTML=html; }
    try{ const hb=document.getElementById('tb-home')||document.getElementById('tb-menubtn'); if(hb){ const c=getComputedStyle(hb).color; if(c&&el._c!==c){ el._c=c; el.style.color=c; } } }catch(e){}
    document.body.classList.add('nv-has');
  }catch(e){} }
  /* Thông báo đẩy "Đến lượt bạn": chủ phòng gửi khi một người thật (không phải mình) đã tới lượt quá 8 giây mà chưa đi.
     Người đó đang nhìn màn hình thì máy họ tự bỏ qua (sw.js); máy chủ cũng chặn gửi dồn (45 giây/lần). */
  const PT={};
  function pushTurn(who,t){ const PB=window.PBG&&PBG.push; if(!PB||MODE!=='host'||!S||S.phase==='over'||LOBBY) return;
    Object.keys(PT).forEach(k=>{ if(who.indexOf(+k)<0) delete PT[k]; });
    for(const seat of who){ const p=S.seats[seat]; if(!p||p.bot||p.peer===MYPEER) continue; const e=PT[seat]=PT[seat]||{t:t,sent:0};
      if(e.sent||t-e.t<8000) continue; e.sent=1;
      let uid=p.uid||null; try{ const pr=PEERS.find(x=>x.peer===p.peer); if(pr&&pr.presence&&pr.presence.uid) uid=pr.presence.uid; }catch(x){}
      if(uid) PB.send(uid,'turn',{title:CFG.title,rid:ROOM?.session||'',code:CODE,link:CODE?inviteLink():''}); } }
  function draw(){ if(!S) return; document.body.classList.add('ingame'); setTop(); try{ sitBar(); ngoiMo(); }catch(e){} CFG.render(S, ME, API); requestAnimationFrame(()=>{ keepIn(); fitLand(); }); try{ showDice(S); }catch(e){} orderBar(); try{ window.PBG&&PBG.onState&&MODE==='watcher'?PBG.onState({id:CFG.id,title:CFG.title+' · đang xem',code:null,link:null,mode:MODE,S:null,ME:-1}):PBG.onState({id:CFG.id,title:CFG.title,rid:ROOM?.session||'',code:CODE,link:CODE?inviteLink():null,mode:MODE,S,ME}); }catch(e){} }
  function act(a){
    SFX.init(); if (!S) return false;
    if (MODE==='watcher'){ toast('Bạn đang ở chế độ xem, không thể thực hiện lượt chơi'); return false; }
    if (MODE==='client'){ if (waiting) return false; seq++; waiting=true;
      const msg={act:Object.assign({},a,{n:seq})};
      ROOM.presence(msg).catch(()=>{ waiting=false; });
      /* Chưa thấy chủ phòng xác nhận sau 4 giây: gửi lại ĐÚNG nước đi đó (chủ phòng bỏ qua
         nếu đã nhận, vì so theo số thứ tự n), rồi mở khoá để người chơi bấm được tiếp. */
      clearTimeout(waitT); waitT=setTimeout(()=>{ if(!waiting) return;
        try{ ROOM.presence(msg); }catch(e){}
        toast('Mạng chậm — đang gửi lại nước đi…');
        clearTimeout(waitT); waitT=setTimeout(()=>{ waiting=false; },4000); },4000);
      return true; }
    const ok=CFG.apply(S, ME, a, now()); if (ok) commit(); else SFX.error(); return ok;
  }
  let hpKey='';
  function onHostPeers(){
    if(selfChk()) return; chatIngest(); announce();
    if (LOBBY){ lobby(); return; }
    if (!S) return; let ch=false, ack=false;
    guests().forEach(g=>{ first[g.peer]=first[g.peer]||Date.now(); });
    guests().forEach(g=>{ if (S.seats.some(p=>p.peer===g.peer)) return; const pr=g.presence;
      let i=S.seats.findIndex(p=>!p.bot && p.pid && p.pid===pr.pid && p.peer!==MYPEER && (!fresh(p.peer) || (first[g.peer]||0)>(first[p.peer]||0)));
      if (i<0) i=S.seats.findIndex(p=>!p.bot && p.peer!==MYPEER && !p.pid && !fresh(p.peer) && p.name===clean(pr.name));
      if (i>=0){ S.seats[i].peer=g.peer; lastAct[g.peer]=(pr.act&&pr.act.n)||0; toast(esc(S.seats[i].name)+' đã vào lại phòng'); ch=true; } });
    if(sitChk()) ch=true;
    guests().forEach(g=>{ const a=g.presence.act; if(!a||typeof a.n!=='number'||a.n<=(lastAct[g.peer]||0)) return; lastAct[g.peer]=a.n;
      const seat=S.seats.findIndex(p=>p.peer===g.peer); if(seat>=0){ if(CFG.apply(S, seat, a, now())) ch=true; else ack=true; } });
    if (ch||ack){ hpKey=''; commit(); return; }
    /* Nhịp báo có mặt 10 giây một lần của từng người: không có gì đổi trên màn hình thì KHÔNG vẽ lại (vẽ lại đúng lúc đang chạm là mất cú chạm trên iPhone) */
    const k=JSON.stringify([S.v,S.phase,ME,S.seats.map((p,i)=>[p.peer||'',p.bot||p.peer===MYPEER||fresh(p.peer),seatInfo(i)])]); if(k===hpKey) return; hpKey=k; draw();
  }
  function kickedOut(){ const code=CODE; leaveQuiet(); try{ ls.set(roomHistoryKey(),''); }catch(e){} MODE='local'; S=null; ME=-1; document.body.classList.remove('online'); menu();
    modal('Bạn đã được mời ra khỏi phòng','Chủ phòng <b>'+esc(code||'')+'</b> đã mời bạn ra khỏi phòng. Bạn có thể tạo phòng mới hoặc vào phòng khác.',[{t:'Đã hiểu',pri:1}]); }
  function xferChk(){ if(MODE!=='client'||!ROOM) return false;
    const x=PEERS.find(p=>!p.sameTab&&p.presence&&p.presence.xfer&&fresh(p.peer)&&p.presence.xfer.pid===PID&&(p.presence.xfer.peer?p.presence.xfer.peer===MYPEER:Date.now()-(+p.presence.xfer.t||0)<90000)&&p.presence.xfer.t!==XDONE);
    if(!x||(hostPeer()&&fresh(hostPeer().peer))) return false; const xf=x.presence.xfer; XDONE=xf.t;
    const msg=xf.self?'Bạn vẫn là chủ phòng':'Bạn đã được trao quyền chủ phòng';
    if(xf.self){ SELF_OLD.add(x.peer); if(Array.isArray(xf.kick)) xf.kick.forEach(k=>KICK.add(String(k))); if(!xf.lobby&&xf.st&&(!S||(xf.st.v||0)>=(S.v||0))) S=xf.st; }
    if(xf.prv) PRV=true; if(S&&!xf.lobby){ const mine=S.seats.find(p=>!p.bot&&p.pid===PID); if(mine){ mine.peer=MYPEER; becomeHost(msg); return true; } }
    MODE='host'; LOBBY=true; S=null; ME=-1; lastAct={}; saveLast('host'); SCHED=xf.sched||null; LB=Array.isArray(xf.bots)?xf.bots:[]; zSet(xf.botn); hostPresence(); toast(msg,true); lobby(); return true; }
  /* vào phòng đang chơi mà không có ghế: hiện bản đã che, không để lộ bài của người chơi */
  function nhanSt(st){ THO=st; NHIEM=Math.max(NHIEM,nhiem(hostPeer())); hostVersion=Math.max(hostVersion,st.v||0);waiting=false; ME=st.seats.findIndex(p=>p.peer===MYPEER); S=st; if(ME<0&&XEM()&&XEM().coThe(CFG.id)){ const v=st.v, seats=st.seats, c=XEM().che(CFG.id,JSON.parse(JSON.stringify(st))); if(c){ S=c; S.v=v; S.seats=seats; } } }
  function onClientPeers(){
    if(selfChk()) return; chatIngest(); const h=hostPeer(); if(h) PRV=!!h.presence.prv;
    if (h&&Array.isArray(h.presence.kick)&&h.presence.kick.includes(PID)) return kickedOut();
    if (xferChk()) return;
    if (!h){ if(!S) lobby(); return; }
    const st=h.presence.st;
    if (st && !h.presence.lobby){
      if (!S || st.v>S.v){ OFFSET=(+h.presence.now||Date.now())-Date.now(); OFFSET=0; nhanSt(st); draw(); }
    } else { S=null; lobby(); }
  }
  /* Máy đánh thay, hết giờ, nhịp game */
  let holdSync=0;
  setInterval(()=>{
    if (!S || MODE==='client' || MODE==='watcher') { if(S) CFG.render && CFG.tickView && CFG.tickView(S,ME,API); return; }
    let ch=false; const t=now();
    if (S.diceUntil && t<S.diceUntil){ CFG.tickView && CFG.tickView(S,ME,API); return; }
    if (buyHold(S,t)){ if(S.phaseAt) S.phaseAt=t; if(S.turnAt) S.turnAt=t; if(t-holdSync>5000){ holdSync=t; commit(); } else CFG.tickView && CFG.tickView(S,ME,API); return; }
    if (sitChk()) ch=true; /* xếp ghế trước khi chia ván mới */
    if (CFG.tick && CFG.tick(S,t)) ch=true;
    const who=CFG.whoActs(S)||[];
    try{ pushTurn(who,t); }catch(e){}
    for (const seat of who){ const p=S.seats[seat]; if(!p) continue;
      const away = MODE==='host' && !p.bot && p.peer!==MYPEER && (!p.peer || !fresh(p.peer));
      if ((p.bot || away) && t-lastBot>(CFG.botDelay||900) && !(CFG.botBusy && CFG.botBusy()) && !(p.bot && p.ai && aiThinking(seat,p,t))){
        const a=CFG.botAction(S,seat,t);
        let applied=a && CFG.apply(S,seat,a,t);
        const expired=CFG.turnLimit && S.turnAt && t-S.turnAt>CFG.turnLimit*1000;
        if(!applied && (away || expired) && CFG.timeoutAction){
          const fallback=CFG.timeoutAction(S,seat,t);
          applied=fallback && CFG.apply(S,seat,fallback,t);
        }
        // Chỉ đồng bộ khi bàn chấp nhận nước đi. Ghế khác vẫn được phản hồi.
        if(applied){ ch=true; lastBot=t; if(p.ai&&AITH[seat]) AITH[seat].k=null; break; }
      }
      else if (CFG.turnLimit && S.turnAt && t-S.turnAt>CFG.turnLimit*1000 && CFG.timeoutAction){ const a=CFG.timeoutAction(S,seat,t); if(a && CFG.apply(S,seat,a,t)){ ch=true; toast(esc(p.name)+' hết giờ — tự động đi'); break; } }
    }
    if (ch) commit(); else CFG.tickView && CFG.tickView(S,ME,API);
  }, 400);

  /* ---------- Trò chuyện ---------- */
  const isStk=x=>/^::(s-[a-z]+|e-[a-z]+-\d)$/.test(x||''); const stkImg=x=>{ const m=/^::e-([a-z]+)-(\d)$/.exec(x); if(m){ const pk=(window.PBG_STKP||[]).find(p=>p.k===m[1]); return `<span class="cstk ce">${pk?pk.e[+m[2]]||'':''}</span>`; } return `<img class="cstk" src="${ROOTP}brand/stk/${x.slice(2)}.webp" alt="nhãn dán">`; };
  const cmsg=m=>isStk(m.x)?stkImg(m.x):esc(m.x);
  function resetChat(){ chatMine=[]; chatSeen=new Set(); chatList=[]; chatPrimed=false; unread=0; renderChat(); }
  function chatSend(t){ t=String(t||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,80); if(!t) return false; if(MODE==='watcher'){ if(!XV||document.body.classList.contains('xem-may')) return false; XV.chat(t); return true; } if(!ROOM){ chatList.push({me:true,name:'Bạn',x:t,t:Date.now()}); chatList=chatList.slice(-60); renderChat(); return true; } chatMine.push({i:Date.now(),x:t}); chatMine=chatMine.slice(-3); ROOM.presence({chat:chatMine}).catch(()=>{}); return true; }
  function chatIngest(){ let fresh=0;
    PEERS.forEach(pe=>{ const arr=pe.presence&&pe.presence.chat; if(!Array.isArray(arr)) return; arr.slice(-3).forEach(m=>{ if(!m||typeof m.x!=='string') return; const k=pe.peer+':'+m.i; if(chatSeen.has(k)) return; chatSeen.add(k);
      chatList.push({me:pe.sameTab, name:clean(pe.presence.name), x:String(m.x).slice(0,80), t:+m.i||Date.now()}); if(!pe.sameTab && chatPrimed){ fresh++; if(!$('#tb-chat').classList.contains('show')) unread++; toast(`<b>${esc(clean(pe.presence.name))}:</b> ${isStk(m.x)?stkImg(m.x).replace('class="cstk"','class="cstk sm"'):esc(String(m.x).slice(0,80))}`); } }); });
    PEERS.forEach(pe=>{ const arr=pe.presence&&pe.presence.xc; if(pe.sameTab||!Array.isArray(arr)) return; arr.slice(-4).forEach(m=>{ if(!m||typeof m.x!=='string') return; const k='x:'+m.i; if(chatSeen.has(k)) return; chatSeen.add(k); const x=m.x.slice(0,80), n=clean(m.n);
      chatList.push({me:false,name:n+' (xem)',x,t:Date.now(),v:String(m.i||'').split(':')[0]}); if(chatPrimed){ fresh++; if(!$('#tb-chat').classList.contains('show')) unread++; toast('<b>'+esc(n)+':</b> '+cmsg({x})); } }); });
    chatPrimed=true; if(fresh) SFX.chatPing(); chatList.sort((a,b)=>a.t-b.t); chatList=chatList.slice(-60); renderChat(); }
  function chatKey(m){ return (m.t||0)+'|'+(m.me?1:0)+'|'+m.name+'|'+m.x; }
  function chatItem(m){ return `<div class="cm ${m.me?'me':''}" data-k="${esc(chatKey(m))}"><b>${esc(m.me?'Bạn':m.name)}</b>${cmsg(m)}</div>`; }
  /* Vẽ khung chat theo kiểu cập nhật từng phần: chỉ thêm tin mới, không vẽ lại cả khung (tránh nhấp nháy khi nhắn dồn dập) */
  function paintChat(el,emptyHtml){ if(!el) return;
    const ks=chatList.map(chatKey), old=el._ks||null;
    if(old && old.length===ks.length && old.every((k,i)=>k===ks[i])) return;
    const nearEnd=el.scrollHeight-el.scrollTop-el.clientHeight<48, first=!old;
    let done=false;
    if(old && old.length && ks.length){
      for(let d=0; d<old.length && !done; d++){ const keep=old.length-d; if(keep>ks.length) continue;
        let ok=true; for(let i=0;i<keep;i++){ if(old[d+i]!==ks[i]){ ok=false; break; } }
        if(!ok) continue;
        const kids=el.querySelectorAll(':scope > .cm'); for(let i=0;i<d&&i<kids.length;i++) kids[i].remove();
        const add=chatList.slice(keep); if(add.length) el.insertAdjacentHTML('beforeend',add.map(chatItem).join(''));
        done=true; }
    }
    if(!done) el.innerHTML=chatList.length?chatList.map(chatItem).join(''):emptyHtml;
    el._ks=ks;
    if(first||nearEnd||(chatList.length&&chatList[chatList.length-1].me)) el.scrollTop=el.scrollHeight; }
  function renderChat(){ paintChat($('#l-chatls'),'<div class="mute" style="text-align:center;margin:auto">Chưa có tin nhắn — chào mọi người đi!</div>'); paintChat($('#tb-chatls'),'<div style="color:#8b889c;text-align:center;margin:auto">Chưa có tin nhắn</div>');
    const u=$('#tb-unread'); if(u){ u.style.display=unread?'':'none'; u.textContent=unread; } }
  /* ký hiệu sao chép (2 ô vuông chồng nhau) + hiệu ứng "Đã sao chép" ngay trên nút */
  const CPI='<svg class="cpi" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></svg><svg class="cpk" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function cpFx(b){ if(!b) return; const t=b.querySelector('.t'); if(t&&!b._t) b._t=t.textContent; b.classList.add('ok'); if(t) t.textContent="Đã chép"; clearTimeout(b._tm); b._tm=setTimeout(()=>{ b.classList.remove('ok'); if(t) t.textContent=b._t; },1600); }
  function copyTxt(t,msg){ const ok=()=>toast(msg||'Đã sao chép'); const fb=()=>{ try{ const ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,99999); const r=document.execCommand('copy'); ta.remove(); r?ok():toast('Mã phòng: '+CODE); }catch(e){ toast('Mã phòng: '+CODE); } };
    try{ if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,fb); else fb(); }catch(e){ fb(); } }
  const _s=(p)=>`<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const TI=window.TB_ICO={
    home:_s('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>'),
    chat:_s('<path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>'),
    friends:_s('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.5-3.4 3-5.2 6-5.2s5.5 1.8 6 5.2"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14.2c2.6.2 4.2 1.8 4.5 4.3"/>'),
    sndOn:_s('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    sndOff:_s('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>'),
    rules:_s('<path d="M12 6.5C10 5 7 4.7 3.5 5.5v13c3.5-.8 6.5-.5 8.5 1 2-1.5 5-1.8 8.5-1v-13C17 4.7 14 5 12 6.5z"/><path d="M12 6.5V19.5"/>'),
    ask:_s('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>'),
    fs:_s('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
    fsx:_s('<path d="M9 4v5H4M15 9V4h5M15 20v-5h5M4 15h5v5"/>'),
    leave:_s('<path d="M14 4.5H6.5v15H14"/><path d="M10.5 12H21M18 8.5l3.5 3.5-3.5 3.5"/>'),
    link:_s('<path d="M10 13.5a4 4 0 0 0 5.5.5l2.5-2.5a4 4 0 0 0-5.5-5.5L11 7.5"/><path d="M14 10.5a4 4 0 0 0-5.5-.5L6 12.5a4 4 0 0 0 5.5 5.5L13 16.5"/>')
  };
  function setTop(){ const on=MODE!=='local'; { const iv=$('#tb-invite'); if(iv) iv.style.display=(!on&&S)?'':'none'; } $('#tb-chatbtn').style.display=on?'':'none'; $('#tb-leave').style.display=on?'':'none'; $('#tb-code').innerHTML=on&&MODE==='watcher'?'Đang xem':''; if(MODE==='watcher'){ $('#tb-chatbtn').style.display=XCO&&!document.body.classList.contains('xem-may')?'':'none'; } xemNut(); if(!on) $('#tb-chat').classList.remove('show'); if(MODE==='watcher') try{ sitBar(); }catch(e){} }

  /* cho game tự vẽ khung người chơi: botAv(i,{nt,cls}) = avatar cung hoàng đạo của ghế máy i ('' nếu là người thật hoặc AI), botTag(i) = nhãn BOT nhỏ cạnh tên */
  const seatBot=i=>{ const st=S&&S.seats&&S.seats[i]; return st&&st.bot&&!st.ai?st:null; };
  const API={ seatInfo, act, fx:{get:fxLay,set:fxDat}, now, toast, modal, esc, avatar, chip, botAv:(i,o)=>{ const st=seatBot(i); return st?botAv(st.name,o):''; }, botTag:i=>seatBot(i)?zTag():'', me:()=>ME, mode:()=>MODE==='watcher'?'client':MODE, _seats:()=>S&&S.seats.map(s=>[s.name,!!s.bot,s.lvl||'']), isMine:seat=>seat===ME, menu, rematch:()=>{ if(!S||!S.seats) return; if(MODE==='watcher') return toast('Khán giả không thể yêu cầu chơi lại'); if(MODE==='client') return toast('Chờ chủ phòng mời cả phòng vào ván mới'); if(MODE!=='host'||AIROOM||!guests().length){ const pidMe=S.seats[ME]&&S.seats[ME].pid; aiRest(); S=newGameDice(S.seats, now(), S); if(pidMe){ const k=S.seats.findIndex(p=>!p.bot&&p.pid===pidMe); if(k>=0) ME=k; } commit(); return; } { const b=S.seats.filter(p=>p.bot&&!p.pid); /* chỉ giữ máy chủ phòng đã thêm; ghế máy chơi thay người bị mời ra thì bỏ */ LB=b.map(p=>p.lvl||'med'); AIR=b.some(p=>p.ai)?b.map(p=>p.ai||null):[]; PREV=S; PREVB=JSON.stringify(LB); } RK=Date.now(); RDY=RK; startWarn=0; aiRest(); S=null; ME=-1; LOBBY=true; sitBar(); hostPresence(); lobby(); toast('Đã mời cả phòng vào ván mới — chờ mọi người bấm Sẵn sàng'); } };
  /* Chủ phòng thoát giữa ván: một người chơi còn lại được chọn ngẫu nhiên (giống nhau trên mọi máy) làm chủ phòng mới */
  let goneSince=0, wokeAt=0, hidAt=0; document.addEventListener('visibilitychange',()=>{ if(document.hidden) hidAt=Date.now(); else if(hidAt&&Date.now()-hidAt>8000) wokeAt=Date.now(); });
  function hashStr(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  function becomeHost(msg,nhan){ if(ME<0&&THO&&S.v===THO.v) S=JSON.parse(JSON.stringify(THO)); /* chưa kịp xếp ghế thì S là bản đã che bài: lấy lại bản đủ */ const mine=S.seats.find(p=>!p.bot&&p.pid===PID); if(!mine) return; mine.peer=MYPEER||mine.peer; if(nhan) NHIEM++; MODE='host'; LOBBY=false; lastAct={}; goneSince=0; saveLast('host');
    S.seats.forEach(p=>{ if(p!==mine && !p.bot && !fresh(p.peer)) p.peer=null; });
    guests().forEach(g=>{ lastAct[g.peer]=(g.presence.act&&g.presence.act.n)||0; });
    if(S.turnAt) S.turnAt=now(); ME=S.seats.indexOf(mine);
    ROOM.presence({act:null,xfer:null}).catch(()=>{}); toast(msg||'Chủ phòng đã thoát — bạn được chọn làm chủ phòng mới'); commit(); }
  /* Ván đã kết thúc chưa. LƯU Ý: không được viết `S.winner>=0`, vì trong JavaScript
     `null >= 0` cho true — game nào khởi tạo winner:null (ví dụ Miền Viễn Tây) sẽ bị coi
     là đã kết thúc ngay từ đầu, khiến việc chuyển quyền chủ phòng không bao giờ chạy và
     cả bàn đứng hình khi chủ phòng mất kết nối. */
  function isOver(S){ if(!S) return false; if(S.phase==='over'||S.step==='over'||S.over===true) return true; /* S.over: ván hoà cũng là đã hết */
    const w=S.winner; if(w==null||w===false||w===-1) return false;
    return (typeof w==='number')?w>=0:true; }
  function migrateChk(){
    if(MODE!=='client'||!S||LOBBY||!ROOM||isOver(S)||ME<0&&!S.seats.some(p=>!p.bot&&p.pid===PID)){ goneSince=0; return; }   /* ME<0 mà có ghế theo tài khoản: vừa nối lại, chủ phòng chưa kịp xếp ghế */
    const h=hostPeer();
    /* Máy (bot) luôn đi trong khoảng 1 giây. Nếu người phải đi toàn là máy mà bàn vẫn
       đứng im thì chắc chắn máy của chủ phòng đang ngủ — khi đó chỉ cần chờ 9 giây là
       đủ kết luận, thay vì 25 giây như với người thật (người thật có thể mạng kém). */
    let choMay=false;
    try{ const w=(CFG&&CFG.whoActs)?(CFG.whoActs(S)||[]):[]; choMay = w.length>0 && w.every(i=>S.seats[i]&&S.seats[i].bot); }catch(e){}
    /* chủ phòng gửi nhịp có mặt 10 giây một lần (đi nước thì gửi ngay), nên ngưỡng phải quá 10 giây mới chắc là mất: 9 giây cũ làm phòng tự chuyển quyền nhầm lúc máy đang nghĩ hay đang chạy hiệu ứng */
    const imQua = h ? (vang(h) > (choMay?13000:16000)) : true;
    if(h&&!imQua&&!h.presence.lobby){ goneSince=0; return; }
    if(typeof ROOM.connected==='function'&&!ROOM.connected()){ goneSince=0; return; }
    if(Date.now()-wokeAt<9000){ goneSince=0; return; }   /* vừa mở khóa máy / quay lại app: chờ nối lại rồi mới kết luận chủ phòng đã mất, tránh tách thành hai ván */
    if(!goneSince) goneSince=Date.now(); if(Date.now()-goneSince<(choMay?1200:2500)) return;
    if(PEERS.some(p=>p.presence&&p.presence.xfer&&Date.now()-(+p.presence.xfer.t||0)<20000)) return;
    const hp=h&&h.peer; /* còn sống: nhận theo tài khoản, không chỉ theo mã kết nối cũ ghi trong ván (nối lại là có mã mới) */
    const conSong=p=>p.pid===PID||(p.peer!==hp&&fresh(p.peer))||PEERS.some(q=>!q.sameTab&&q.presence&&q.presence.role==='guest'&&!q.presence.gone&&String(q.presence.pid||'')===p.pid&&fresh(q.peer));
    const cand=S.seats.filter(p=>!p.bot&&p.pid&&conSong(p)).map(p=>p.pid).sort(); if(!cand.length) return;
    const pick=cand[hashStr(CODE+':'+cand.join(','))%cand.length]; if(pick===PID){ becomeHost('',1); return; }
    /* Dự phòng: mỗi máy có thể thấy danh sách ứng viên hơi khác nhau (ai còn "tươi", ai không),
       nên người được chọn theo công thức có thể không tự nhận. Sau 6 giây mà vẫn chưa có chủ
       phòng mới thì người có mã nhỏ nhất đứng ra nhận, khỏi chờ thêm. Nếu lỡ có hai người cùng
       nhận thì dupHostChk sẽ xử lý. */
    if(Date.now()-goneSince>6000 && cand[0]===PID) becomeHost('',1); }
  function dupHostChk(){ if(MODE!=='host'||!ROOM) return; const o=hostPeer(); if(!o||!fresh(o.peer)||o.presence.lobby&&!LOBBY) return; if(String(o.presence.pid||'')===PID){ selfChk(); return; } /* 2 chủ phòng cùng tài khoản: phiên mới hơn giữ phòng */ const ov=(o.presence.st&&o.presence.st.v)||0, mv=(S&&S.v)||0; const on=nhiem(o); if(LOBBY||on>NHIEM||on===NHIEM&&(ov>mv||ov===mv&&String(o.presence.pid)<String(PID))){ const code=CODE; leaveQuiet(); MODE='local'; S=null; joinRoom(code); } }
  let offSince=0;
  function rejoinBar(show){ let b=document.getElementById('tb-rj'); if(!show){ if(b) b.remove(); return; } if(b) return;
    if(!document.getElementById('tb-rj-css')){ const st=document.createElement('style'); st.id='tb-rj-css'; st.textContent='#tb-rj{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:100000;display:flex;align-items:center;gap:10px;max-width:94vw;padding:8px 12px;border-radius:14px;background:linear-gradient(#7a1d1d,#4d0f0f);border:2px solid #ffcf6b;color:#fff;font:700 14px/1.2 inherit;box-shadow:0 6px 18px rgba(0,0,0,.5)}#tb-rj button{border:0;border-radius:10px;padding:8px 12px;font:800 14px inherit;color:#3b1d00;background:linear-gradient(#ffe08a,#f2a81d);cursor:pointer;white-space:nowrap}'; document.head.appendChild(st); }
    b=document.createElement('div'); b.id='tb-rj'; b.innerHTML='<span>Mất kết nối phòng <b>'+esc(CODE||'')+'</b></span><button type="button">Vào lại phòng</button>'; document.body.appendChild(b);
    b.querySelector('button').onclick=()=>{ const code=CODE, host=MODE==='host'; rejoinBar(false); offSince=0; if(host && S && !LOBBY) savedS=S; leaveQuiet(); joinRoom(code,false,resumableRoom()); }; }
  /* ===== Theo dõi ván bị đứng hình =====
     Chỉ báo khi thực sự bất thường: chủ phòng mất tăm, hoặc lượt đã quá hạn mà vẫn
     không ai đi được. Người chơi suy nghĩ lâu thì KHÔNG bị báo nhầm. */
  let seenV=-1, stallAt=0, stallSaid=0;
  function stallBar(show,msg){ let b=document.getElementById('tb-stall');
    if(!show){ if(b) b.remove(); return; }
    if(!document.getElementById('tb-stall-css')){ const st=document.createElement('style'); st.id='tb-stall-css';
      st.textContent='#tb-stall{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:100001;display:flex;align-items:center;gap:10px;max-width:94vw;padding:7px 12px;border-radius:999px;background:rgba(20,10,4,.92);color:#ffe9b8;border:1.5px solid #e0b04a;box-shadow:0 6px 18px rgba(0,0,0,.5);font:600 13.5px "Times New Roman",serif}#tb-stall button{white-space:nowrap;font:bold 13px "Times New Roman",serif;padding:5px 12px;border-radius:999px;border:1.5px solid #e0b04a;background:linear-gradient(180deg,#ffe9a8,#e0a62c);color:#3a2208;cursor:pointer}';
      document.head.appendChild(st); }
    if(!b){ b=document.createElement('div'); b.id='tb-stall'; b.innerHTML='<span class="m"></span><button type="button">Đồng bộ lại</button>';
      b.querySelector('button').onclick=()=>{ resync(); }; document.body.appendChild(b); }
    const m=b.querySelector('.m'); if(m.textContent!==msg) m.textContent=msg; }
  /* Đồng bộ lại trạng thái mới nhất mà KHÔNG rời phòng, không đụng tới bài hay máu */
  function resync(){ try{
      stallBar(false); stallAt=Date.now();
      if(MODE==='client'){ const h=hostPeer();
        if(h&&h.presence&&h.presence.st&&!h.presence.lobby){ const st=h.presence.st;
          if(!S||st.v>S.v) nhanSt(st); draw(); }
        goneSince=0; migrateChk(); }
      else if(MODE==='host'&&S){ commit(); }
      if(ROOM&&typeof ROOM.ping==='function') ROOM.ping();
      toast('Đã đồng bộ lại trạng thái ván đấu');
    }catch(e){ toast('Chưa đồng bộ được, thử lại sau một lát'); } }
  function stallChk(){
    if(!S||LOBBY||isOver(S)||MODE==='local'||MODE==='watcher'){ stallBar(false); seenV=-1; stallSaid=0; return; }
    const v=S.v||0; if(v!==seenV){ seenV=v; stallAt=Date.now(); stallBar(false); stallSaid=0; return; }
    if(!stallAt){ stallAt=Date.now(); return; }
    const d=Date.now()-stallAt;
    const h=MODE==='client'?hostPeer():null;
    /* Báo cho người chơi biết SỚM HƠN lúc máy tự chuyển quyền chủ phòng (9–16 giây),
       để họ hiểu vì sao bàn đang khựng chứ không tưởng là máy mình lỗi. */
    const imLang = (MODE!=='client')?0:(h?vang(h):1e9);
    /* 29/12: ngưỡng cũ 7 giây NGẮN HƠN nhịp 10 giây của chủ phòng, nên ai suy nghĩ quá 12 giây là cả bàn thấy "Chủ phòng đang mất kết nối" dù vẫn chơi bình thường. Chỉ báo khi lỡ hẳn một nhịp */
    const chuPhongMat = imLang > 13000;
    const quaHan = !!S.turnAt && Date.now()-S.turnAt > ((CFG&&CFG.turnLimit)||60)*1000 + 8000;
    /* Máy không bao giờ "suy nghĩ" lâu: nếu người phải đi toàn là máy mà 9 giây rồi
       vẫn chưa đi, chắc chắn máy của chủ phòng đang ngủ hoặc mất mạng. */
    let mayDungIm=false;
    try{ const w=(CFG&&CFG.whoActs)?(CFG.whoActs(S)||[]):[]; mayDungIm = MODE==='client' && w.length>0 && w.every(i=>S.seats[i]&&S.seats[i].bot) && d>9000 && imLang>11000;  /* máy đang nghĩ hay đang chạy hiệu ứng mà chủ phòng vẫn gửi nhịp đều thì không phải mất kết nối */ }catch(e){}
    if(d>12000 && (chuPhongMat||quaHan) || mayDungIm){
      stallBar(true, (chuPhongMat||mayDungIm)?'Chủ phòng đang mất kết nối — ván sẽ tự chuyển quyền…':'Ván đang đứng — thử đồng bộ lại');
      if(!stallSaid){ stallSaid=1; try{ console.warn('[1van] VAN DUNG HINH', JSON.stringify(window.__tbDiag?window.__tbDiag():{})); }catch(e){} }
    } else if(d<=9000) stallBar(false); }
  /* Nhật ký kỹ thuật: mở Console gõ __tbDiag() để xem vì sao ván đứng */
  window.__tbDiag=()=>{ const h=hostPeer(); return {MODE,LOBBY,co_S:!!S,ME,PID,phase:S&&S.phase,step:S&&S.step,
    van:S&&S.round!=null?S.round:null, maVanMoi:RK, choVanMoi:(MODE==='host'?!!RK:!!hostRK()), toiSanSang:(MODE==='host'?true:imReady()),
    daSanSang:(MODE==='host'?guests().filter(gReady).length:null), soKhach:(MODE==='host'?guests().length:null), ngoiDuoc:canSit(),
    winner:S?(S.winner===undefined?'(chua co)':S.winner):null, daXong:isOver(S), v:S&&S.v,
    phaiDi:(S&&CFG&&CFG.whoActs)?(CFG.whoActs(S)||[]).map(i=>({ghe:i,ten:S.seats[i]&&S.seats[i].name,may:!!(S.seats[i]&&S.seats[i].bot)})):[],
    tuLuotDenGio:S&&S.turnAt?Date.now()-S.turnAt:null, dungBaoLau:stallAt?Date.now()-stallAt:0,
    chuPhong:h?{moi:fresh(h.peer),cachDay:vang(h)}:'(khong thay)',
    ketNoi:(ROOM&&typeof ROOM.connected==='function')?ROOM.connected():'n/a',
    ungVienChuPhong:S?S.seats.filter(p=>!p.bot&&p.pid&&p.peer&&fresh(p.peer)).map(p=>p.name):[] }; };
  function rejoinChk(){ selfChk(); migrateChk(); dupHostChk(); stallChk(); if(!ROOM||MODE==='local'||typeof ROOM.connected!=='function'){ offSince=0; rejoinBar(false); return; } if(ROOM.connected()){ offSince=0; rejoinBar(false); return; } if(!offSince) offSince=Date.now(); if(Date.now()-offSince>=4000) rejoinBar(true); }
  /* Đổi xu lấy phỉnh khi vào phòng: {t:'buyin',c} với c ∈ 10,20,50,100,200,500 xu (1 xu = 100 phỉnh, bàn phát sẵn 1000). */
  const BUYIN=[10,20,50,100,200,500], BUY_HOLD=45000;
  function buyHold(S,t){ const w=S&&S.bin&&S.bin._w; if(!w) return false; return Object.keys(w).some(k=>!S.bin[k]&&t-w[k]<BUY_HOLD); }
  function buyinWrap(cfg){ if(cfg.__bw||!cfg.apply||!cfg.newGame) return; cfg.__bw=1; const ap=cfg.apply, ng=cfg.newGame;
    cfg.newGame=function(seats,t,prev){ const S=ng.apply(this,arguments); if(S&&S.tid&&(Array.isArray(S.chips)||Array.isArray(S.coins))) S.bin=(prev&&prev.bin&&prev.tid===S.tid)?prev.bin:{}; return S; };
    cfg.apply=function(S,seat,a,t){
      /* người chơi đang mở bảng đổi xu: tạm dừng bàn (tối đa BUY_HOLD) để đồng hồ không chạy, máy không lật bài thay */
      if(a&&a.t==='bwait'){ const p=S&&S.seats&&S.seats[seat]; if(!p||p.bot||!S.bin) return false; const k=p.pid||('s'+seat); if(S.bin[k]) return false; const w=S.bin._w=S.bin._w||{}; if(w[k]) return false; w[k]=t; return true; }
      if(a&&a.t==='buyin'){ const arr=S&&(Array.isArray(S.chips)?S.chips:S.coins), p=S&&S.seats&&S.seats[seat];
        if(!arr||!p||p.bot||!S.bin||BUYIN.indexOf(a.c)<0) return false; const k=p.pid||('s'+seat); if(S.bin[k]) return false;
        const add=a.c*100-1000; S.bin[k]=a.c; arr[seat]+=add; if(S.bin._w) delete S.bin._w[k];
        const bb=S.bin._bot||0; if(add>bb){ S.seats.forEach((q,i)=>{ if(q.bot) arr[i]+=add-bb; }); S.bin._bot=add; }
        if(Array.isArray(S.log)) S.log.unshift(p.name+' đổi '+a.c+' xu lấy '+(a.c*100)+' phỉnh.'); return true; }
      return ap.apply(this,arguments); }; }
  function init(cfg){ CFG=cfg; setTimeout(xemMo,0); setInterval(()=>{ if(MODE==='watcher') try{ sitBar(); }catch(e){} },1500); /* đăng nhập xong muộn hơn lúc vẽ bàn: soát lại nút Thế chỗ (cùng tài khoản đang ngồi thì ẩn) */ try{ const Z=ZB(); if(Z&&Z.watch){ const go=()=>Z.watch(()=>S&&S.seats&&S.seats.map(x=>({name:x.name,bot:!!x.bot&&!x.ai}))); if(document.body) go(); else document.addEventListener('DOMContentLoaded',go); } }catch(e){} buyinWrap(cfg); setTimeout(()=>{ const iv=$('#tb-invite'); if(iv) iv.onclick=()=>modal('Mời bạn bè chơi cùng?','Bạn sẽ tạo một phòng mới để gửi mã hoặc link cho bạn bè. Ván đang chơi với máy sẽ dừng lại.',[{t:'Tạo phòng mời bạn',pri:1,f:()=>createRoom()},{t:'Chơi tiếp với máy'}]); },0); try{ window.TB_applyTheme&&TB_applyTheme(cfg.id); window.PBGroom&&PBGroom.theme(cfg.id); }catch(e){} shell(); setInterval(rejoinChk,1500); if(!window.PBG&&!document.getElementById('pbg-js')){ const a=document.createElement('script'); a.id='pbg-js'; a.src='../../core/account.js'; document.head.appendChild(a); } const h=location.hash||''; const w=h.match(/^#s-([a-z0-9]{4,6})$/i), tc=h.match(/^#n-([a-z0-9]{4,6})$/i), m=h.match(/^#p-([a-z0-9]{4,6})(?:~(\d{12,14}))?$/i); if(m&&m[2]){ try{ sessionStorage.setItem('bg-sat-'+m[1].toUpperCase(),JSON.stringify({at:+m[2]})); }catch(e){} } if(w){ menu(); xemPhong(w[1].toUpperCase()); } else if(tc){ menu(); box('<h2>Đang vào phòng '+esc(tc[1].toUpperCase())+'…</h2><div class="spin"></div>'); const t0=Date.now(); (function di(){ const PB=window.PBG; /* chưa đăng nhập thì giữ nguyên link, đăng nhập xong vào đúng phòng */ if(PB?((!PB.user&&!PB.fbFail)||PB.reloading):Date.now()-t0<20000){ setTimeout(di,300); return; } if(PB&&PB.user&&!myName()&&Date.now()-t0<30000){ setTimeout(di,300); return; } try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} vaoNgoi(tc[1].toUpperCase()); })(); } else if(m&&vanCho(m[1].toUpperCase())){ menu(); try{ history.replaceState(null,'',location.pathname); }catch(e){} tuVaoLai(m[1].toUpperCase()); } else if(m){ menu(); if(new URLSearchParams(location.search).has('iv'))joinRoom(m[1].toUpperCase());else askJoin(m[1].toUpperCase()); } else { menu(); if(h==='#go-resume'){
      try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
      const resume=$('#m-resume'); if(resume) resume.click(); else askJoin('');
    } else if(!h&&!location.search.includes('iv=')&&vanCho()&&!vanCho().tuy) tuVaoLai(vanCho().code);
    else if((h==='#local'||(!h&&!resumableRoom()))&&!location.search.includes('iv=')&&!CFG.noAuto){ const b=$('#m-local'); if(b) b.click(); } } const mk=h.match(/^#mk-([a-z0-9]{4,6})$/i); if(mk){ MKCODE=mk[1].toUpperCase(); const mkT=Date.now(); setTimeout(function mkGo(){ const PB=window.PBG; /* account.js tải chậm: chờ tối đa 20 giây, chưa biết đã đăng nhập hay chưa thì chưa được xóa link */ if(PB?(!PB.user||PB.reloading):Date.now()-mkT<20000){ setTimeout(mkGo,300); return; } /* chưa đăng nhập: giữ nguyên link để đăng nhập xong vẫn tạo đúng phòng */ const b=$('#m-create'); if(b) b.click(); try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} },400); } const ai=h.match(/^#ai-([a-z0-9]{4,6})$/i); if(ai){ try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} aiEnter(ai[1].toUpperCase()); } const g=h.match(/^#go-(create|local|join|rules)$/); if(g){ setTimeout(()=>{ const b={create:'#m-create',local:'#m-local',join:'#m-join'}[g[1]]; if(g[1]==='rules'){ const r=$('#tb-rules'); if(r) r.click(); else modal('Luật chơi',CFG.rules,[{t:'Đã hiểu',pri:1}]); } else if($(b)) $(b).click(); try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} },350); } }
  return { init, API, opt:getOpt };
})();

/* === theme mặc định cho thanh điều hướng: sáng === */
(function(){
  if(document.getElementById('tb-dd-theme')) return;
  const s=document.createElement('style'); s.id='tb-dd-theme';
  s.textContent=`
    .tb-top>.tbtn .ti{color:inherit}
    html body .tb-top{overflow:visible!important}
    html body .tb-dd{z-index:60}
    html body .tb-top:has(.tb-dd.open){z-index:9000!important}
    :root:root:root:root:root body .tb-top .tb-dd .tbtn{color:#2b2a22!important;background:none!important;border:0!important;box-shadow:none!important;opacity:1!important;text-shadow:none!important;border-radius:0!important;width:100%!important;height:auto!important}
    :root:root:root:root:root body .tb-top .tb-dd .tbtn:hover{background:rgba(0,0,0,.06)!important}
  `;
  document.head.appendChild(s);

  /* Công bố chiều cao còn lại cho khu chơi: --tbh = chiều cao nhìn thấy trừ thanh tiêu đề.
     Chỉ ĐO rồi đặt biến, không đổi bố cục của game nào. Game nào cần thì tự dùng --tbh
     để co khu chơi cho vừa, khỏi phải cuộn cả trang (chuẩn ổn định mục 3 và 7). */
  (function(){
    let last = -1;
    function do_(){
      const vv = window.visualViewport;
      const vh = Math.round((vv && vv.height) || window.innerHeight || 0);
      const top = document.querySelector('.tb-top');
      const hd = top ? Math.round(top.getBoundingClientRect().height) : 0;
      const h = Math.max(160, vh - hd);
      if (h === last) return;                       // không đổi thì không ghi, tránh vẽ lại thừa
      last = h;
      document.documentElement.style.setProperty('--tbh', h + 'px');
    }
    let t = 0;
    const go = () => { clearTimeout(t); t = setTimeout(() => requestAnimationFrame(do_), 80); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
    window.addEventListener('resize', go);
    window.addEventListener('orientationchange', go);
    document.addEventListener('fullscreenchange', go);
    if (window.visualViewport) { visualViewport.addEventListener('resize', go); }
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(go);
      const watch = () => { const t2 = document.querySelector('.tb-top'); if (t2) ro.observe(t2); else setTimeout(watch, 400); };
      watch();
    }
  })();
})();
