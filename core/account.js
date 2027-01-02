/* BỘ KHUNG DÙNG CHUNG — core/account.js
   Tài khoản 1 Ván Board Game: đăng nhập (Firebase Auth), hồ sơ, bạn bè, thành tích (Firestore),
   danh sách đang online + thông báo + mời chơi (MQTT, không giới hạn số người). */
(function(){
  if (window.PBG) return;
  const BASE=(document.currentScript&&document.currentScript.src||'').replace(/account\.js.*$/,'');
  /* File trang trí (CSS) tải hụt thì tự tải lại, ở mọi trang có nạp file này. Không có đoạn này thì trang trơ ra nút trắng tới khi mở lại web */
  (function(){ let lan=0, hen=0; /* Chrome vẫn để lại một vỏ rỗng cho file tải hụt: đọc nội dung là báo lỗi */ const hong=l=>{ if(!l.sheet) return true; if(new URL(l.href,location.href).origin!==location.origin) return false; try{ return !l.sheet.cssRules.length; }catch(e){ return true; } };
    const cu=()=>[...document.querySelectorAll('link[rel="stylesheet"]')].filter(l=>!l._cho&&hong(l));
    function chua(){ clearTimeout(hen); if(document.readyState!=='complete') return; const ds=cu(); if(!ds.length) return; lan++;
      ds.forEach(l=>{ const m=document.createElement('link'); m.rel='stylesheet'; const u=new URL(l.href,location.href); u.searchParams.set('lai',lan); m.href=u.href; m._cho=1; m.onload=()=>{ m._cho=0; l.remove(); }; m.onerror=()=>m.remove(); l.after(m); });
      if(lan<6) hen=setTimeout(chua,1500*lan); }
    const xem=()=>setTimeout(chua,300); if(document.readyState==='complete') xem(); else addEventListener('load',xem);
    addEventListener('online',()=>{ lan=0; xem(); }); document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ lan=0; xem(); } }); })();
  const FBV='10.12.2', CDN='https://www.gstatic.com/firebasejs/'+FBV+'/';
  const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  const TP='phibg/v1/';
  const AV=['🦁','🐯','🦊','🐼','🐨','🐸','🐵','🦉','🐲','🦄','🐙','🐬','🦅','🐺','🐻','🐰','👑','💎','🎲','🃏','⚔️','🛡️','🌟','🔥'];
  const ls={ get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} } };
  try{ const r=new URLSearchParams(location.search).get('ref'); if(r&&/^[A-Za-z0-9_-]{10,64}$/.test(r)) ls.set('pbg-ref',r); }catch(e){}   // link mời bạn: ?ref=<uid người mời>
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=s=>document.querySelector(s);
  /* Trình duyệt bên trong Messenger/Zalo/Facebook/Instagram: Google không đăng nhập được ở đây (trang trắng) */
  const UA=navigator.userAgent||'';
  /* App mở từ biểu tượng ngoài màn hình chính iPhone cũng không có chữ "Safari" trong tên trình duyệt: KHÔNG được coi là đang ở trong app khác */
  const HOMEAPP=navigator.standalone===true||(()=>{ try{ return matchMedia('(display-mode: standalone)').matches; }catch(e){ return false; } })();
  const INAPP=/FBAN|FBAV|FB_IAB|Messenger|Instagram|Zalo|MicroMessenger|Line\/|Twitter|; wv\)/i.test(UA)||(/iPhone|iPad|iPod/.test(UA)&&!/Safari/.test(UA)&&!HOMEAPP);
  const INAPP_NAME=/Messenger|FBAN|FBAV|FB_IAB/i.test(UA)?'Messenger':/Zalo/i.test(UA)?'Zalo':/Instagram/i.test(UA)?'Instagram':'ứng dụng này';
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  /* ---------- GIỮ ĐĂNG NHẬP TRÊN IPHONE ----------
     Firebase cất phiên đăng nhập trong IndexedDB. Trên iPhone/iPad, thoát web giữa chừng rồi mở lại thì IndexedDB có thể TREO:
     không trả lời, không báo lỗi (firebase-js-sdk #10540, #9132), nên onAuthStateChanged không bao giờ chạy và người chơi kẹt ở màn chờ.
     Cách chữa: trên iPhone/iPad (và máy nào từng bị kẹt, cờ pbg-noidb) cất phiên ở localStorage, đúng tên khóa và đúng dạng Firebase vẫn dùng.
     Phiên cũ trong IndexedDB được chép sang một lần, có hạn chờ; không xóa phiên của ai. */
  const IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
  const lsOK=(()=>{ const t=()=>{ try{ localStorage.setItem('pbg-t','x'.repeat(4096)); localStorage.removeItem('pbg-t'); return true; }catch(e){ try{ localStorage.removeItem('pbg-t'); }catch(x){} return false; } };
    if(t()) return true; try{ Object.keys(localStorage).filter(k=>/^(msr-c:|pbg-sn:)/.test(k)).forEach(k=>localStorage.removeItem(k)); }catch(e){} return t(); })();   // chỉ xóa bản tạm của tin nhắn và danh sách người từng gặp, máy chủ vẫn còn đủ
  const lsDel=k=>{ try{ localStorage.removeItem(k); }catch(e){} };
  const NOIDB=lsOK&&(IOS||ls.get('pbg-noidb')==='1')&&!!window.IDBFactory&&!!window.indexedDB;
  const FBDB='firebaseLocalStorageDb', FBST='firebaseLocalStorage'; let idbOpen=null, SKEY='';
  function idbOff(){ if(idbOpen) return; idbOpen=IDBFactory.prototype.open;   // chỉ chặn các kho của Firebase; kho khác vẫn mở bình thường
    IDBFactory.prototype.open=function(n){ if(/^(firebase|validate-browser-context)/.test(String(n))) throw new Error('pbg: dùng localStorage'); return idbOpen.apply(this,arguments); }; }
  const idbRun=(mode,fn)=>new Promise((ok,no)=>{ const r=idbOpen.call(indexedDB,FBDB); r.onupgradeneeded=()=>{ try{ r.transaction.abort(); }catch(e){} }; r.onerror=()=>no(r.error);
    r.onsuccess=()=>{ const db=r.result; try{ if(!db.objectStoreNames.contains(FBST)){ db.close(); ok(null); return; } const q=fn(db.transaction(FBST,mode).objectStore(FBST)); q.onsuccess=()=>{ ok(q.result); db.close(); }; q.onerror=()=>{ no(q.error); db.close(); }; }catch(e){ try{ db.close(); }catch(x){} no(e); } }; });
  const idbForget=()=>idbRun('readwrite',o=>o.delete(SKEY)).then(()=>lsDel('pbg-out')).catch(()=>{});
  function authStore(cfg){ if(!NOIDB) return Promise.resolve(); SKEY='firebase:authUser:'+cfg.apiKey+':[DEFAULT]'; idbOff();
    if(ls.get('pbg-out')==='1'&&!ls.get(SKEY)){ idbForget(); return Promise.resolve(); }   // đã bấm Đăng xuất: không lấy lại phiên cũ
    if(ls.get(SKEY)) return Promise.resolve();
    const read=()=>idbRun('readonly',o=>o.get(SKEY)).then(r=>{ const v=r&&r.value; if(v&&v.uid&&!ls.get(SKEY)&&ls.get('pbg-out')!=='1') ls.set(SKEY,JSON.stringify(v)); });   // đọc xong muộn vẫn dùng được: Firebase tự thấy và tự vào
    return Promise.race([read().catch(()=>wait(400).then(read)).catch(()=>{}),wait(4000)]); }
  /* Đã có phiên trên máy thì khỏi chờ khung phụ của Google (có thể mất 5–30 giây trên iPhone); khung này chỉ cần khi bấm đăng nhập Google */
  function skipHelper(){ if(!NOIDB||window.gapi||!ls.get(SKEY)) return; try{ if(Object.keys(sessionStorage).some(k=>/pendingRedirect/.test(k))) return; }catch(e){}
    window.gapi={__pbg:1,load:(n,o)=>setTimeout(()=>{ if(o&&o.ontimeout) o.ontimeout(); },0)}; }
  /* Trên điện thoại, lúc mở trang Firebase chờ khung phụ của Google xong mới trả lời "có đăng nhập hay không". Khung này có thể tải được
     một nửa rồi im luôn (tập lệnh thứ hai không trả lời), làm người chơi kẹt khoảng 30 giây ở "Đang kiểm tra đăng nhập".
     Chỉ giới hạn đúng LẦN CHỜ ĐẦU đó ở 6 giây rồi đi tiếp bằng phiên đã lưu trên máy; bấm đăng nhập Google sau này vẫn chạy như cũ. */
  function capHelper(a){ try{ const r=a._delegate._popupRedirectResolver, o=r._initialize; if(!r._shouldInitProactively||typeof o!=='function') return;
    r._initialize=function(){ delete r._initialize; return Promise.race([o.apply(r,arguments),wait(6000).then(()=>{ throw new Error('khung phụ của Google không trả lời'); })]); }; }catch(e){} }
  const helperBack=()=>{ if(window.gapi&&window.gapi.__pbg){ try{ delete window.gapi; }catch(e){ window.gapi=undefined; } } };
  const load=src=>new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=no; document.head.appendChild(s); });
  const ago=ms=>{ const m=Math.floor(ms/60000); if(m<1) return 'vừa vào'; if(m<60) return m+' phút'; const h=Math.floor(m/60); return h+' giờ '+(m%60)+' phút'; };

  /* Người chơi AI (core/ai.js): nạp kèm trên mọi trang */
  try{ if(!window.PBG_AI&&!document.getElementById('pbg-ai-js')){ const a=document.createElement('script'); a.id='pbg-ai-js'; a.src=BASE+'ai.js?v=1'; document.head.appendChild(a); } }catch(e){}
  window.PBGav=x=>!x?null:/^https?:/.test(x)?x:/^a:[\w-]+$/.test(x)?BASE.replace(/core\/$/,'')+'brand/av/'+x.slice(2)+'.webp':null;
  const P={ user:null, prof:null, db:null, auth:null, fbOK:false, online:{}, friends:{}, mq:null, myId:null, since:Date.now(), room:null, gameTitle:null, firstSync:true, playMin:0 };
  window.PBG=P;
  /* CHỈ ghi hồ sơ khi hồ sơ của ĐÚNG tài khoản đang đăng nhập đã đọc xong từ máy chủ (không ghi đè bằng số 0 hay tên trống, không ghi nhầm sang tài khoản khác) */
  P.profUid=null; P.own=()=>!!(P.user&&P.prof&&P.profUid===P.user.uid);
  /* Đang ở trong phòng giao lưu thì mở game/lời mời ở tab mới, để không bị văng khỏi phòng giao lưu */
  /* Mở link phòng của CHÍNH trò đang mở (dán link, app bắt link): trình duyệt chỉ đổi phần #, trang không tải lại nên người chơi vẫn nằm ở phòng cũ.
     Đưa qua P.go để vào đúng phòng mới; đang giữa ván với người thật thì P.go hỏi trước. */
  let hashT=0; addEventListener('hashchange',()=>{ clearTimeout(hashT); hashT=setTimeout(()=>{ /* chờ một nhịp: người chơi có thể đang tự tải lại trang */
    if(P._di||!/\/games\/[\w-]+\/(index\.html)?$/.test(location.pathname)||!/^#(p|mk|s|n|ai)-[a-z0-9]{4,6}(~\d+)?$/i.test(location.hash)) return;
    const u=location.href; try{ history.replaceState(history.state,'',location.pathname+location.search); }catch(e){} P.go(u); },500); });
  P.inGL=()=>{ const g=window.__GL; return !!(g&&g.code); };
  P.go=(u,boVan)=>{ if(!u) return; try{ if(!/^https?:$/.test(new URL(u,location.href).protocol)) return; }catch(e){ return; }
    /* đang giữa ván với người thật: một chạm không được làm rời ván, phải hỏi lại */
    const target=new URL(u,location.href),q=target.searchParams,iv=q.get('iv');
    if(iv&&(target.origin!==location.origin||q.get('to')!==P.myId||!(+q.get('exp')>Date.now())))return toast('Lời mời đã hết hạn hoặc sai tài khoản.');
    if((P.van===2||iv&&(P.van||P.room))&&!boVan&&!P.inGL()){ if(P._hoiRoi) P._hoiRoi.remove(); P._hoiRoi=toast('<span>Bạn đang chơi dở với người khác. Sang phòng kia là rời ván này.</span>',15000,[{t:'Chơi tiếp',cls:'g'},{t:'Rời ván',f:()=>P.go(u,1)}],1); return; }
    if(P.inGL()){ const w=window.open(u,'_blank'); if(w) return; } if(iv){
      let used={};try{used=JSON.parse(ls.get('pbg-used-inv')||'{}')||{}}catch(e){}
      for(const k in used)if(used[k]<Date.now())delete used[k];
      if(used[iv])return toast('Đã xử lý lời mời này.');
      used[iv]=+q.get('exp');ls.set('pbg-used-inv',JSON.stringify(used));
      q.set('exp',String(Math.max(+q.get('exp'),Date.now()+60000)));   /* đã bấm nhận lúc còn hạn: mạng chậm, trang game tải lâu cũng không thành quá hạn */
    }
    const same=target.href.split('#')[0]===location.href.split('#')[0];
    P._di=1;location.href=target.href;if(same)location.reload(); };

  /* ---------- giao diện ---------- */
  const CSS=`
  #pbg-fab{position:fixed;left:10px;bottom:10px;z-index:9000;display:flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border-radius:999px;cursor:pointer;
    background:linear-gradient(180deg,#5a1830,#2b0b17);border:1.5px solid #c9a24e;color:#f6e3a6;font:bold 13px "Times New Roman",serif;box-shadow:0 4px 12px rgba(0,0,0,.5)}
  #pbg-fab .av{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#140609;border:1px solid #c9a24e;font-size:16px;overflow:hidden}
  #pbg-fab .av img,.pbg-av img{width:100%;height:100%;object-fit:cover}
  #pbg-fab .on{display:inline-flex;align-items:center;gap:3px;font-weight:normal;font-size:12px;color:#bdf5c9}
  #pbg-fab .on::before{content:"";width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px #22c55e}
  #pbg-fab .bd{min-width:16px;height:16px;border-radius:8px;background:#ef4444;color:#fff;font-size:10px;display:none;align-items:center;justify-content:center;padding:0 4px}
  #pbg-fab{display:none!important}
  #pbg-login .inapp{background:#FFF4D6;border:1.5px solid #F5C451;border-radius:12px;padding:10px 12px;margin:0 0 12px;color:#5b3b00;font-size:14px;line-height:1.45;text-align:left}
  #pbg-login .inapp .main{margin-top:8px}
  #pbg-login .inapp .ext-msg{display:block;margin-top:6px;color:#2b6b2b;font-weight:600}
  body:not(.ingame) .tb-screen{padding-bottom:76px!important}
  #pbg-topfr .bd{display:inline-block;min-width:16px;height:16px;line-height:16px;border-radius:8px;background:#EF4444;color:#fff;font-size:11px;padding:0 4px;margin-left:4px}
  #pbg-dr{position:fixed;top:0;right:0;bottom:0;width:min(360px,94vw);z-index:9500;transform:translateX(105%);transition:transform .25s;display:flex;flex-direction:column;
    background:linear-gradient(180deg,#3b0f1e,#1a0710);border-left:2px solid #c9a24e;box-shadow:-8px 0 30px rgba(0,0,0,.6);color:#f6ead0;font-family:"Times New Roman",serif}
  #pbg-dr.open{transform:none}
  #pbg-dim{position:fixed;inset:0;z-index:9400;background:rgba(0,0,0,.45);display:none}#pbg-dim.open{display:block}
  .pbg-hd{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid rgba(201,162,78,.5)}
  .pbg-av{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:#140609;border:2px solid #c9a24e;overflow:hidden;flex:0 0 auto}
  .pbg-av.sm{width:30px;height:30px;font-size:16px;border-width:1px}
  .pbg-nm{font-weight:bold;font-size:17px;color:#ffe08a}.pbg-sub{font-size:12px;opacity:.75}
  .pbg-x{margin-left:auto;background:none;border:none;color:#f6e3a6;font-size:24px;cursor:pointer}
  .pbg-tabs{display:flex;gap:2px;padding:8px 8px 0}
  .pbg-tabs button{flex:1;padding:7px 2px;border:1px solid rgba(201,162,78,.5);border-bottom:none;border-radius:8px 8px 0 0;background:rgba(0,0,0,.25);color:#e9d9b0;font:bold 13px "Times New Roman",serif;cursor:pointer;position:relative}
  .pbg-tabs button.on{background:#5e1730;color:#ffe08a}
  .pbg-tabs .bd{position:absolute;top:-6px;right:2px;background:#ef4444;color:#fff;border-radius:8px;font-size:10px;padding:0 5px}
  .pbg-body{flex:1;overflow:auto;padding:10px 12px;border-top:1px solid rgba(201,162,78,.5)}
  .pbg-row{display:flex;align-items:center;gap:9px;padding:7px 4px;border-bottom:1px dashed rgba(201,162,78,.25)}
  .pbg-row .i{flex:1;min-width:0}.pbg-row .n{font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pbg-row .s{font-size:12px;opacity:.75}
  .pbg-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;display:inline-block;margin-right:4px;box-shadow:0 0 5px #22c55e}
  .pbg-dot.off{background:#777;box-shadow:none}
  .pbg-b{padding:5px 10px;border-radius:8px;border:1px solid #c9a24e;background:linear-gradient(180deg,#6b1a33,#3a0d1c);color:#f6e3a6;font:bold 12.5px "Times New Roman",serif;cursor:pointer;white-space:nowrap}
  .pbg-b.g{background:linear-gradient(180deg,#1f9d5a,#0b5c32)}.pbg-b.y{background:linear-gradient(180deg,#f5c518,#b7791f);color:#3d2a00}.pbg-b.hen{background:linear-gradient(180deg,#2b3a78,#151c44);color:#ffd77a}
  .pbg-b:disabled{opacity:.5}
  .pbg-h{font-weight:bold;color:#ffe08a;margin:10px 0 4px;font-size:14px}
  .pbg-in{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #c9a24e;background:#140609;color:#fff;font:15px "Times New Roman",serif;margin:4px 0}
  .pbg-avs{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:6px 0}
  .pbg-avs button{font-size:20px;padding:3px 0;border-radius:8px;border:1px solid transparent;background:rgba(0,0,0,.3);cursor:pointer}
  .pbg-avs button.on{border-color:#ffe08a;background:#5e1730}
  .pbg-st{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}
  .pbg-st div{text-align:center;padding:8px 2px;border-radius:10px;background:rgba(0,0,0,.3);border:1px solid rgba(201,162,78,.4)}
  .pbg-st b{display:block;font-size:20px;color:#ffe08a}.pbg-st span{font-size:11.5px;opacity:.8}
  .pbg-empty{opacity:.7;font-size:13.5px;padding:10px 2px;line-height:1.45}
  #pbg-login{position:fixed;inset:0;z-index:9800;background:rgba(10,3,8,.7);display:none;align-items:center;justify-content:center;padding:14px}
  #pbg-login.open{display:flex}
  #pbg-login .box{width:min(380px,100%);max-height:94vh;overflow:auto;padding:22px 22px 18px;border-radius:16px;background:linear-gradient(180deg,#fbf1d6,#e7cf93);color:#3a2410;border:3px solid #b8862b;box-shadow:0 0 0 6px #5e1730,0 0 0 8px #d4a548,0 20px 50px rgba(0,0,0,.7);font-family:"Times New Roman",serif}
  #pbg-login h3{margin:0 0 4px;text-align:center;font-size:24px;color:#5e1730}
  #pbg-login p{margin:4px 0 10px;text-align:center;font-size:14px}
  #pbg-login .pbg-in{background:#fffaf0;color:#3a2410;border-color:#b8862b}
  #pbg-login .gbtn{width:100%;padding:10px;border-radius:10px;border:1px solid #999;background:#fff;color:#222;font:bold 15px Arial,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
  #pbg-login .or{text-align:center;margin:10px 0;font-size:13px;opacity:.7}
  #pbg-login .row2{display:flex;gap:8px;margin-top:6px}#pbg-login .row2 .pbg-b{flex:1;padding:9px}
  #pbg-login .skip{display:block;margin:12px auto 0;background:none;border:none;color:#5e1730;text-decoration:underline;cursor:pointer;font:14px "Times New Roman",serif}
  #pbg-login .err{color:#b91c1c;font-size:13px;text-align:center;min-height:16px}
  #pbg-toasts{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9900;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none}
  .pbg-t{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:12px;background:linear-gradient(180deg,#4a1426,#250812);border:1.5px solid #c9a24e;color:#f6ead0;font:14px "Times New Roman",serif;box-shadow:0 6px 18px rgba(0,0,0,.55);animation:pbgIn .3s ease-out;max-width:92vw}
  @keyframes pbgIn{from{opacity:0;transform:translateY(-10px)}}

  .hs-r{position:relative}.hs-tap{position:absolute;inset:0;z-index:1;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:inherit;background:transparent;cursor:pointer;touch-action:manipulation}.hs-tap:focus-visible{outline:3px solid #2E8BDA;outline-offset:-2px}
  .pbg-hi{padding:7px 8px;margin:5px 0;border-radius:10px;background:rgba(0,0,0,.25);border-left:4px solid #777}
  .pbg-hi.w{border-left-color:#f5c518;background:linear-gradient(90deg,rgba(245,197,24,.15),rgba(0,0,0,.2))}
  .pbg-hi .r1{display:flex;justify-content:space-between;gap:6px}.pbg-hi .r1 b{color:#ffe08a}.pbg-hi .res{font-weight:bold;white-space:nowrap}
  .pbg-hi.l .res{color:#fca5a5}.pbg-hi .r2,.pbg-hi .r3{font-size:12.5px;opacity:.85;margin-top:2px}

  .pl-n[data-prof]:not([data-prof=""]){cursor:pointer}.pl-n[data-prof]:not([data-prof=""]):hover{text-decoration:underline;color:#ffe08a}
  .pbg-prof{color:#3a2410}.pbg-prof .hd{display:flex;align-items:center;gap:12px;margin-bottom:8px}.pbg-prof .hd .pbg-av{width:62px;height:62px;font-size:34px;border-width:3px}
  .pbg-prof h3{text-align:left!important;margin:0!important}.pbg-prof .st{font-size:13.5px}
  .pbg-prof .pbg-st div{background:rgba(94,23,48,.08);border-color:rgba(184,134,43,.5)}.pbg-prof .pbg-st b{color:#5e1730}.pbg-prof .pbg-st span{color:#3a2410}
  .pbg-prof .pbg-h{color:#5e1730}.pbg-prof .pbg-hi{background:rgba(94,23,48,.08);color:#3a2410}.pbg-prof .pbg-hi .r1 b{color:#5e1730}
  .tb-inv .hrow{color:#f6ead0}.tb-inv .pbg-h2{color:#ffe08a}
  .pbg-av.xs{width:24px;height:24px;font-size:13px;border-width:1px}
  .pbg-chat{display:flex;flex-direction:column;gap:6px}
  .pbg-msgs{max-height:320px;min-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 2px}
  #pbg-dr .pbg-msgs{max-height:calc(100vh - 250px)}
  .pbg-msg{display:flex;gap:6px;align-items:flex-start}.pbg-msg.me{flex-direction:row-reverse}
  .pbg-msg .bb{max-width:78%;padding:5px 9px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid rgba(201,162,78,.35)}
  .pbg-msg.me .bb{background:linear-gradient(180deg,#7a1f3d,#4a0f24);border-color:#e9c46a}
  .pbg-msg .nm{font-size:11.5px;font-weight:bold;color:#ffe08a}.pbg-msg .nm i{font-weight:normal;opacity:.6;margin-left:3px}
  .pbg-msg .tx{font-size:14px;line-height:1.35;word-break:break-word;color:#f6ead0}
  .pbg-cin{display:flex;gap:6px}.pbg-cin input{flex:1;min-width:0;padding:8px 10px;border-radius:9px;border:1px solid #c9a24e;background:#140609;color:#fff;font:14px "Times New Roman",serif}
  #pbg-hub-fr,#pbg-hub-chat{background:linear-gradient(180deg,rgba(74,20,38,.92),rgba(30,8,16,.94))!important;color:#f6ead0;border:1px solid rgba(201,162,78,.6)!important}
  #pbg-hub-fr h3,#pbg-hub-chat h3{color:#ffe08a}
  .pbg-h2{font-weight:bold;color:#ffe08a;font-size:13.5px;margin:10px 2px 4px}
  .hrow{display:flex;align-items:center;gap:7px;padding:5px 2px;border-bottom:1px dashed rgba(201,162,78,.25);font-size:14px}
  .hrow b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:bold}.hrow small{opacity:.75;font-size:11.5px;white-space:nowrap}
  .hrow .pbg-b{padding:3px 8px;font-size:12px;flex:none;white-space:nowrap}.hrow .sgi{flex:1;min-width:0}.hrow .sgi .n{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hrow .sgi .s{font-size:12px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbg-nav{display:inline-flex;gap:inherit;align-items:center}
  #pbg-nav a{position:relative}#pbg-nav .nb{position:absolute;top:-6px;right:-10px;background:#ef4444;color:#fff;border-radius:8px;font:bold 10px/15px Arial;padding:0 5px;font-style:normal}
  #pbg-nav .acc{font-weight:bold}
  #pbg-nav .appb{background:linear-gradient(90deg,#16a34a,#0f7a43);color:#fff!important;border-radius:10px;font-weight:bold}
  @media (max-width:980px){ header .nav{display:flex!important;flex-wrap:wrap;gap:2px 4px!important;font-size:13px;flex:1 1 100%;order:5} header .nav>a{display:none} header .nav a{padding:5px 8px!important;white-space:nowrap} header .bar{flex-wrap:wrap!important} #pbg-nav{flex-wrap:nowrap;gap:2px} }
  
  
  /* ===== giao diện sáng 1 Ván ===== */
  #pbg-dr{background:#fff!important;border-left:1.5px solid #DFE6F1!important;box-shadow:-10px 0 40px rgba(29,42,74,.18)!important;color:#1D2A4A!important;font-family:"Be Vietnam Pro",system-ui,sans-serif!important}
  #pbg-dim{background:rgba(29,42,74,.4)}
  .pbg-hd{border-bottom:1px solid #DFE6F1}
  .pbg-av{background:#E7F1FC;border:2px solid #fff;box-shadow:0 0 0 1.5px #DFE6F1}
  .pbg-nm{color:#1D2A4A;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:19px}
  .pbg-x{color:#64728F}
  .pbg-tabs button{border:0;border-radius:10px;background:#F2F6FC;color:#64728F;font:600 13px "Be Vietnam Pro",sans-serif}
  .pbg-tabs button.on{background:#FF8A1E;color:#fff}
  .pbg-body{border-top:1px solid #DFE6F1}
  .right-rail.docked{padding:0!important;gap:0!important;overflow:hidden!important}
  .right-rail.docked>*:not(#pbg-dr){display:none!important}
  #pbg-dr.dock{position:relative;top:auto;right:auto;bottom:auto;width:100%;flex:1;min-height:0;transform:none!important;box-shadow:none!important;border-left:0!important;z-index:1}
  #pbg-dr.dock .pbg-x{display:none}
  .fs{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:9px;font:800 11.5px "Be Vietnam Pro",sans-serif;color:#9A7A3A;background:#F3EBD6}.fs.on{color:#C25A00;background:#FFE9CC}
  #pbg-dr.dock .pbg-hd>div:nth-of-type(1){min-width:0;flex:1}#pbg-dr.dock .pbg-nm,#pbg-dr.dock .pbg-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #pbg-dr.dock .pbg-hd{gap:8px;padding:12px 10px 8px}
  .pbg-hb{display:flex;align-items:center;gap:5px;margin-left:auto;flex:0 0 auto}
  .pbg-hb button{border:0;border-radius:10px;padding:6px 9px;font:700 12px "Be Vietnam Pro",sans-serif;cursor:pointer;background:#F2F6FC;color:#64728F}
  .pbg-hb button.on{background:#FF8A1E;color:#fff}.pbg-hb button.lo{background:#fff;border:1px solid #DFE6F1;color:#E0463E}
  #pbg-dr.dock .pbg-tabs{overflow-x:auto;scrollbar-width:none;padding:8px 8px 6px}#pbg-dr.dock .pbg-tabs::-webkit-scrollbar{display:none}
  #pbg-dr.dock .pbg-tabs button{flex:1 1 auto;padding:7px 6px;font-size:12px;white-space:nowrap}
  #pbg-dr.dock .pbg-body{padding:8px}
  .pbg-row{border-bottom:1px solid #DFE6F1}
  .pbg-b{border:1.5px solid #DFE6F1;background:#fff;color:#1D2A4A;font:600 12.5px "Be Vietnam Pro",sans-serif;border-radius:10px}
  .pbg-b:hover{border-color:#2E8BDA;color:#1D6AB0}
  .pbg-b.g{background:#FF8A1E;color:#fff;border-color:#FF8A1E}.pbg-b.y{background:#FFC93C;color:#3A2600;border-color:#FFC93C}.pbg-b.hen{background:linear-gradient(180deg,#2b3a78,#151c44);color:#ffd77a;border-color:#c9a24a}
  .pbg-h,.pbg-h2{color:#46516B!important}
  .pbg-in{border:1.5px solid #DFE6F1;background:#F2F6FC;color:#1D2A4A;font:15px "Be Vietnam Pro",sans-serif;border-radius:10px}
  .pbg-avs button{background:#F2F6FC}.pbg-avs button.on{border-color:#FF8A1E;background:#FFF1E2}
  .pbg-st div{background:#F2F6FC;border:0}.pbg-st b{color:#1D2A4A;font-family:"Baloo 2",sans-serif}
  .pbg-msg .bb{background:#F2F6FC!important;border:1px solid #DFE6F1!important}.pbg-msg.me .bb{background:#2E8BDA!important;border-color:#2E8BDA!important}
  .pbg-msg .nm{color:#1D6AB0!important}.pbg-msg .tx{color:#1D2A4A!important}.pbg-msg.me .nm,.pbg-msg.me .tx{color:#fff!important}
  .pbg-msg .nm i{opacity:1!important;color:#4E5A75!important;font-weight:500!important;font-size:11.5px}.pbg-msg.me .nm i{color:rgba(255,255,255,.88)!important}
  .pbg-empty{color:#4E5A75!important;font-size:13.5px!important}.hrow small,.pbg-row small{color:#4E5A75!important}
  .pbg-greet{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px}.pbg-greet button{border:1.5px solid #DFE6F1;background:#fff;color:#1D2A4A;border-radius:999px;padding:5px 11px;font:600 13px 'Be Vietnam Pro',sans-serif;cursor:pointer}.pbg-greet button:hover{border-color:#2E8BDA;color:#1D6AB0}
  /* ===== Bảng tài khoản & bạn bè (bản 12/2026): MỘT khối CSS duy nhất cho bảng, mọi luật gắn #pbg-dr. Sửa bảng thì sửa ở đây, đừng thêm luật .pbg-* rời ở chỗ khác. ===== */
  #pbg-dr{font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",sans-serif!important;font-size:14px;line-height:1.35;color:#1D2A4A!important}
  #pbg-dr *,#pbg-dr *::before,#pbg-dr *::after{box-sizing:border-box}
  #pbg-dr .pbg-hd{display:flex;align-items:center;gap:10px;height:60px;padding:0 10px 0 12px;flex:none;border-bottom:1px solid #E6ECF5}
  #pbg-dr .pbg-hav{width:46px;height:46px;flex:none;display:grid;place-items:center}
  #pbg-dr .pbg-hav .pbg-av{width:38px;height:38px;font-size:21px}
  #pbg-dr .pbg-hin{flex:1;min-width:0}
  #pbg-dr .pbg-nm{font:800 16px/1.25 "Baloo 2","Be Vietnam Pro",system-ui,sans-serif;color:#1D2A4A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbg-dr .pbg-hd .pbg-sub{font-size:12px;line-height:1.3;color:#64728F;opacity:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbg-dr .pbg-x{width:34px;height:34px;flex:none;margin:0;padding:0;border:0;border-radius:50%;background:#F2F6FC;color:#46516B;font:400 21px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer}
  #pbg-dr .pbg-card{margin:10px 10px 0;padding:10px;border:1px solid #DFE6F1;border-radius:14px;background:#F8FAFD;flex:none;display:grid;gap:8px;min-width:0}
  #pbg-dr .pbg-rk{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;height:44px;margin:0;padding:0;border:0;background:none;color:#1D2A4A;font:inherit;text-align:left;cursor:pointer;overflow:hidden}
  #pbg-dr .pbg-rk .rkb{width:40px;height:40px;object-fit:contain;display:block;border-radius:0}
  #pbg-dr .pbg-rk .rkt{min-width:0;display:grid;gap:6px}
  #pbg-dr .pbg-rk .rkl{display:flex;align-items:baseline;justify-content:space-between;gap:6px;min-width:0}
  #pbg-dr .pbg-rk .rkn{font-weight:700;font-size:14.5px;color:#1D2A4A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  #pbg-dr .pbg-rk .rks{font-size:11.5px;font-weight:500;color:#64728F;white-space:nowrap;flex:none;font-variant-numeric:tabular-nums}
  #pbg-dr .pbg-rk .rkbar{display:block;height:6px;border-radius:99px;background:#E3E9F3;overflow:hidden}
  #pbg-dr .pbg-rk .rkbar i{display:block;width:100%;height:100%;border-radius:99px;transform-origin:left center;background:linear-gradient(90deg,#3B82F6,#60A5FA)}
  #pbg-dr .pbg-rk .rkxu{display:inline-flex;align-items:center;gap:4px;height:28px;max-width:132px;padding:0 9px 0 7px;border:1px solid #DFE6F1;border-radius:99px;background:#fff;color:#1D2A4A;font-weight:700;font-size:13px;font-variant-numeric:tabular-nums;min-width:0}
  #pbg-dr .pbg-rk .rkxu img{width:16px;height:16px;flex:none;border-radius:0}
  #pbg-dr .pbg-rk .rkxu b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
  #pbg-dr .pbg-acts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
  #pbg-dr .pbg-acts button{height:36px;min-width:0;margin:0;padding:0 8px;border:1px solid #DFE6F1;border-radius:10px;background:#fff;color:#1D2A4A;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
  #pbg-dr .pbg-acts button b{font-weight:700;font-variant-numeric:tabular-nums;color:#1D6AB0}
  #pbg-dr .pbg-acts .qg.on{background:#FF8A1E;border-color:#FF8A1E;color:#fff}
  #pbg-dr .pbg-acts .qg:not(.on){background:#F2F6FC;color:#64728F}
  #pbg-dr .pbg-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;padding:10px 10px 8px;flex:none}
  #pbg-dr .pbg-tabs button{position:relative;height:36px;min-width:0;margin:0;padding:0 4px;border:0;border-radius:10px;background:#F2F6FC;color:#46516B;font:600 13px "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
  #pbg-dr .pbg-tabs button.on{background:#FF8A1E;color:#fff}
  #pbg-dr .pbg-tabs .bd{position:absolute;top:3px;right:3px;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:#EF4444;color:#fff;font:700 10px/15px system-ui,sans-serif;text-align:center}
  #pbg-dr .pbg-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:6px 12px 14px;border-top:1px solid #E6ECF5;overscroll-behavior:contain;overflow-anchor:none}
  #pbg-dr .pbg-body>.pbg-sub{font-size:12.5px;color:#64728F;opacity:1;padding:4px 0 4px}
  #pbg-dr .pbg-h,#pbg-dr .pbg-h2{font-size:13px;font-weight:700;color:#46516B!important;margin:12px 0 4px}
  #pbg-dr .pbg-row{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 0;border-bottom:1px solid #EDF1F7;font-size:14px}
  #pbg-dr .pbg-row>.pbg-av{width:34px;height:34px;font-size:18px;flex:none;border-width:1.5px}
  #pbg-dr .pbg-row .i{flex:1;min-width:0}
  #pbg-dr .pbg-row .n{display:block;font-weight:600;font-size:14px;line-height:1.35;color:#1D2A4A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbg-dr .pbg-row .s{font-size:12px;line-height:1.35;color:#64728F;opacity:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbg-dr .pbg-row .pbg-b{flex:none;height:30px;padding:0 10px;font-size:12.5px;line-height:1}
  #pbg-dr .pbg-dot{width:8px;height:8px;margin-right:6px;box-shadow:none;vertical-align:1px}
  #pbg-dr .pbg-dot.off{background:#B8C2D3}
  #pbg-dr .pbg-rc{display:inline-flex;align-items:center;gap:3px;font-weight:600;color:#46516B;vertical-align:bottom}
  #pbg-dr .pbg-rc img{width:16px;height:16px;object-fit:contain;flex:none}
  #pbg-dr .pbg-rkno{width:22px;flex:none;text-align:center;font-weight:700;color:#8A95AB;font-variant-numeric:tabular-nums}
  #pbg-dr .pbg-rkno.t{color:#E08A00}
  #pbg-dr .pbg-rt{flex:none;font-size:12px;color:#64728F;white-space:nowrap;font-variant-numeric:tabular-nums}
  #pbg-dr .pbg-find{display:flex;gap:6px;align-items:center}
  #pbg-dr .pbg-find .pbg-in{flex:1;min-width:0;height:38px;margin:0}
  #pbg-dr .pbg-find .pbg-b{flex:none;height:38px;padding:0 14px}
  #pbg-dr.dock .pbg-hd{height:56px}
  @media (max-width:345px){ #pbg-dr .pbg-tabs{gap:4px;padding-left:8px;padding-right:8px} #pbg-dr .pbg-tabs button{font-size:11.5px;padding:0 1px;letter-spacing:-.2px} #pbg-dr .pbg-card{margin-left:8px;margin-right:8px} #pbg-dr .pbg-rk{gap:8px} #pbg-dr .pbg-rk .rkxu{max-width:104px} }
  /* bảng đang mở thì ẩn bong bóng chat / nút nổi để không đè lên nội dung bảng */
  body:has(#pbg-dr.open:not(.dock)) #msr-bub,body:has(#pbg-dr.open:not(.dock)) #pbg-fab{visibility:hidden!important}
  @media (max-height:480px){ #pbg-dr .pbg-hd{height:50px} #pbg-dr .pbg-hav{width:40px;height:40px} #pbg-dr .pbg-hav .pj-fw{transform:scale(.86)} #pbg-dr .pbg-card{margin-top:6px;padding:6px 10px;gap:6px} #pbg-dr .pbg-rk{height:36px;grid-template-columns:32px minmax(0,1fr) auto} #pbg-dr .pbg-rk .rkb{width:32px;height:32px} #pbg-dr .pbg-rk .rkt{gap:4px} #pbg-dr .pbg-acts button{height:30px} #pbg-dr .pbg-tabs{padding:6px 10px} #pbg-dr .pbg-tabs button{height:32px} #pbg-dr .pbg-row{min-height:46px;padding:4px 0} }
  .pbg-cin input{background:#F2F6FC!important;color:#1D2A4A!important;border:1.5px solid #DFE6F1!important;font-family:"Be Vietnam Pro",sans-serif!important}
  .hrow{border-bottom:1px solid #DFE6F1!important}
  .pl-n[data-prof]:not([data-prof=""]):hover{color:#1D6AB0}
  .pbg-hi{background:#F2F6FC;border-left-color:#C9D4E5}.pbg-hi.w{border-left-color:#FFC93C;background:#FFF8E1}.pbg-hi .r1 b{color:#1D2A4A}
  #pbg-login{background:rgba(29,42,74,.5)}
  #pbg-login .box{background:#fff!important;color:#1D2A4A!important;border:0!important;border-radius:22px!important;box-shadow:0 24px 60px rgba(29,42,74,.3)!important;font-family:"Be Vietnam Pro",sans-serif!important}
  #pbg-login h3{color:#1D2A4A!important;font-family:"Baloo 2",sans-serif;font-weight:800}
  #pbg-login .pbg-in{background:#F2F6FC;color:#1D2A4A;border-color:#DFE6F1}
  #pbg-login .gbtn{border:1.5px solid #DFE6F1;border-radius:999px;font-family:"Be Vietnam Pro",sans-serif;font-weight:600}
  #pbg-login .skip{color:#1D6AB0;font-family:"Be Vietnam Pro",sans-serif}
  /* thông báo có câu dài và nút: rộng gần hết màn hình điện thoại, nút xuống hàng dưới, không bị bóp thành cột cao che bàn */
  .pbg-t.rong{box-sizing:border-box;flex-wrap:wrap;width:min(400px,calc(100vw - 20px));max-width:none}.pbg-t.rong>span:not(.pbg-av){flex:1 1 190px;min-width:0;line-height:1.35}
  .pbg-t.rong.hai>span:not(.pbg-av){flex-basis:calc(100% - 60px)}.pbg-t.rong.hai>span:not(.pbg-av)+button{margin-left:auto}
  body.lbskin:not(.ingame):not(.playing) .pbg-t.rong{width:min(360px,76vw)}
  .pbg-t{background:#1D2A4A;border:0;color:#fff;font:14px "Be Vietnam Pro",sans-serif;box-shadow:0 10px 30px rgba(29,42,74,.3)}
  #pbg-fab{background:#fff;border:1.5px solid #DFE6F1;color:#1D2A4A;font:600 13px "Be Vietnam Pro",sans-serif;box-shadow:0 6px 18px rgba(29,42,74,.18)}
  #pbg-fab .av{background:#E7F1FC;border:0}
  #pbg-fab .on{color:#1FAE6A}
  .pbg-prof{color:#1D2A4A}.pbg-prof .pbg-st div{background:#F2F6FC}.pbg-prof .pbg-st b,.pbg-prof .pbg-h,.pbg-prof .pbg-hi .r1 b{color:#1D2A4A}.pbg-prof .pbg-st span,.pbg-prof .pbg-hi{color:#64728F}
  .tb-inv .hrow{color:#1D2A4A}.tb-inv .pbg-h2{color:#64728F}

  /* ===== màn hình đăng nhập mới ===== */
  #pbg-login{background:rgba(29,42,74,.55)!important;backdrop-filter:blur(4px);z-index:2147483600!important}
  #pbg-gate{z-index:2147483500!important}
  #pbg-login .box{width:min(400px,100%)!important;padding:26px 26px 20px!important;text-align:left}
  #pbg-login .lg-logo{display:block;width:150px;height:auto;margin:0 auto 6px}
  @media(max-height:480px){
    #pbg-login{align-items:center!important;padding:6px!important}
    #pbg-login .box{width:min(440px,96vw)!important;max-height:98vh!important;padding:8px 20px 6px!important}
    #pbg-login .box .lg-logo{width:70px!important;margin:0 auto 0!important}
    #pbg-login .box h3{font-size:17px!important;margin:0 0 1px!important;line-height:1.2!important}
    #pbg-login .box .lead{font-size:11.5px!important;margin:0 0 2px!important}
    #pbg-login .box .fl{margin:3px 0 1px!important;font-size:11.5px!important}
    #pbg-login .box .pbg-in{padding:6px 12px!important;font-size:14px!important}
    #pbg-login .box .main{padding:7px!important;font-size:15px!important;margin-top:2px!important}
    #pbg-login .box .gbtn{padding:6px!important;font-size:13px!important}
    #pbg-login .box p,#pbg-login .box .or,#pbg-login .box .sw{margin:3px 0!important;font-size:12px!important}
    #pbg-login .box .row{margin:3px 0!important}
    #pbg-login .box .inapp{padding:5px 10px!important;margin:0 0 4px!important;font-size:12px!important;line-height:1.35!important}
  }
  #pbg-login h3{font-size:27px!important;text-align:center!important;margin:2px 0 2px!important;letter-spacing:-.01em}
  #pbg-login .lead{text-align:center;color:#64728F;font-size:14px;margin:0 0 16px}
  #pbg-login .fl{display:block;font-size:13.5px;font-weight:600;color:#1D2A4A;margin:12px 0 5px}
  #pbg-login .fi{position:relative}
  #pbg-login .pbg-in{width:100%;margin:0!important;padding:12px 14px!important;border:1.5px solid #DFE6F1!important;border-radius:12px!important;background:#F6F8FC!important;font:15px "Be Vietnam Pro",sans-serif!important;color:#1D2A4A!important}
  #pbg-login .pbg-in:focus{outline:none;border-color:#2E8BDA!important;background:#fff!important;box-shadow:0 0 0 4px #E7F1FC}
  #pbg-login .fi .pbg-in{padding-right:64px!important}
  #pbg-login .show{position:absolute;right:10px;top:50%;transform:translateY(-50%);border:0;background:none;color:#1D6AB0;font:600 13px "Be Vietnam Pro",sans-serif;cursor:pointer;padding:6px}
  #pbg-login .lg-spin{width:34px;height:34px;margin:14px auto 10px;border-radius:50%;border:4px solid #DFE6F1;border-top-color:#FF8A1E;animation:pbgspin .8s linear infinite}@keyframes pbgspin{to{transform:rotate(360deg)}}
  #pbg-login .rw{display:flex;justify-content:space-between;align-items:center;margin:12px 0 4px;font-size:13.5px}
  #pbg-login .rw label{display:flex;align-items:center;gap:7px;color:#64728F;cursor:pointer}
  #pbg-login .rw input{width:17px;height:17px;accent-color:#FF8A1E;margin:0}
  #pbg-login .lnk{border:0;background:none;color:#1D6AB0;font:600 13.5px "Be Vietnam Pro",sans-serif;cursor:pointer;padding:0}
  #pbg-login .lnk:hover{text-decoration:underline}
  #pbg-login .err{min-height:18px;margin:6px 0 2px;color:#DC2626!important;font-size:13px}
  #pbg-login .err.ok{color:#1FAE6A!important}
  #pbg-login .main{width:100%;margin-top:4px;padding:13px;border:0;border-radius:14px;background:#FF8A1E;color:#fff;font:700 18px "Baloo 2",sans-serif;cursor:pointer;box-shadow:0 4px 0 #D96A00;transition:transform .08s,box-shadow .08s}
  #pbg-login .main:active{transform:translateY(3px);box-shadow:0 1px 0 #D96A00}
  #pbg-login .main:disabled{opacity:.6;cursor:wait}
  #pbg-login .or{display:flex;align-items:center;gap:10px;margin:14px 0!important;color:#64728F;font-size:13px;opacity:1!important}
  #pbg-login .or::before,#pbg-login .or::after{content:"";flex:1;height:1px;background:#DFE6F1}
  #pbg-login .gbtn{width:100%;padding:12px!important;border:1.5px solid #DFE6F1!important;border-radius:14px!important;background:#fff!important;color:#1D2A4A!important;font:600 15px "Be Vietnam Pro",sans-serif!important;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer}
  #pbg-login .gbtn:hover{border-color:#C9D4E5!important;background:#F6F8FC!important}

  /* ===== đăng nhập kiểu 2 cột trên máy tính ===== */
  #pbg-login .lg-art{display:none}
  @media (min-width:900px){
    #pbg-login .box:has(>.lg-main){display:grid!important;grid-template-columns:minmax(380px,430px) 1fr;width:min(1040px,94vw)!important;height:min(640px,90vh);max-height:none!important;padding:0!important;overflow:hidden!important;border-radius:28px!important;background:#2a0f14!important;box-shadow:0 30px 80px rgba(0,0,0,.55)!important}
    #pbg-login .lg-main{position:relative;overflow:auto;padding:30px 44px 24px;color:#f6e7c4;background:linear-gradient(180deg,#2c1014,#47191c 60%,#2c1014)}
    #pbg-login .lg-main:after{content:"";position:absolute;right:0;top:0;bottom:0;width:26px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.35));pointer-events:none}
    #pbg-login .lg-logo{width:130px;margin:0 auto 4px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}
    #pbg-login .lg-main h3{color:#ffd166!important;font-size:34px!important;text-shadow:0 3px 0 #6a3d00,0 6px 14px rgba(0,0,0,.5)}
    #pbg-login .lg-main .lead,#pbg-login .lg-main .rw label,#pbg-login .lg-main .or,#pbg-login .lg-main .foot{color:#e9cf9c!important}
    #pbg-login .lg-main .fl{color:#ffd9a0}
    #pbg-login .lg-main .pbg-in{background:rgba(255,255,255,.08)!important;border:1.5px solid rgba(255,209,102,.35)!important;color:#fff3d6!important;border-radius:14px!important}
    #pbg-login .lg-main .pbg-in::placeholder{color:#c79a62}
    #pbg-login .lg-main .pbg-in:focus{border-color:#ffd166!important;background:rgba(255,255,255,.14)!important;box-shadow:0 0 0 4px rgba(255,209,102,.2)}
    #pbg-login .lg-main .show,#pbg-login .lg-main .lnk{color:#ffd166}
    #pbg-login .lg-main .rw input{accent-color:#ffb13b}
    #pbg-login .lg-main .main{background:linear-gradient(180deg,#ffd873,#f2a81f);color:#4a2400;box-shadow:0 5px 0 #a8650c,0 10px 20px rgba(0,0,0,.35);border-radius:16px}
    #pbg-login .lg-main .or::before,#pbg-login .lg-main .or::after{background:rgba(255,209,102,.3)}
    #pbg-login .lg-main .gbtn{background:rgba(255,255,255,.09)!important;border:1.5px solid rgba(255,209,102,.35)!important;color:#fff3d6!important}
    #pbg-login .lg-main .gbtn:hover{background:rgba(255,255,255,.16)!important}
    #pbg-login .lg-main .gbtn.fbb{background:#1877f2!important;border-color:#1877f2!important;color:#fff!important}
    #pbg-login .lg-main .err{color:#ff9a8a!important}
    #pbg-login .lg-main .back{color:#ffd166}
    #pbg-login .lg-art{display:block;position:relative;overflow:hidden}
    #pbg-login .lg-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
    #pbg-login .lg-art:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(0,0,0,.28),transparent 28%,transparent 70%,rgba(0,0,0,.35))}
    #pbg-login .lg-plate{display:none!important}
    #pbg-login .lg-plate{position:absolute;z-index:2;left:50%;top:34px;transform:translateX(-50%);min-width:340px;white-space:nowrap;padding:14px 30px 12px;text-align:center;border-radius:22px 22px 30px 30px;background:linear-gradient(180deg,#fff7dc,#ead29a);border:3px solid #b8862a;box-shadow:0 10px 24px rgba(0,0,0,.4),inset 0 2px 0 #fff}
    #pbg-login .lg-plate small{display:block;font:600 13px "Be Vietnam Pro",sans-serif;color:#7a5a20;letter-spacing:.08em;text-transform:uppercase}
    #pbg-login .lg-plate b{display:block;font:800 40px/1.1 "Baloo 2","Times New Roman",serif;color:#5a2a0a;text-shadow:0 2px 0 #fff}
    #pbg-login .lg-plate span{display:block;margin-top:2px;font:600 14px "Be Vietnam Pro",sans-serif;color:#7a5a20}
    #pbg-login .box>.close{z-index:5;right:16px;top:14px;background:rgba(255,255,255,.9)}
  }
  #topBellBtn .nb{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#EF4444;color:#fff;font:700 11px/18px "Be Vietnam Pro",sans-serif;display:none;align-items:center;justify-content:center;border:2px solid #fff;box-sizing:content-box}
  #pbg-notes{position:fixed;z-index:2147483000;width:316px;max-width:calc(100vw - 16px);max-height:min(56vh,400px);display:none;flex-direction:column;background:#fff;border:1px solid #E6EAF2;border-radius:16px;box-shadow:0 12px 30px rgba(29,42,74,.16);font:13px/1.35 "Be Vietnam Pro",sans-serif;color:#1D2A4A;overflow:hidden}
  #pbg-notes.open{display:flex;animation:pbgNIn .14s ease-out}
  @keyframes pbgNIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
  #pbg-notes .nh{display:flex;align-items:center;gap:2px;padding:4px 4px 4px 14px;border-bottom:1px solid #EEF2F8;flex:none}
  #pbg-notes .nh b{flex:1;font:700 16px "Baloo 2",sans-serif}
  #pbg-notes .nh .lnk{background:none;border:0;color:#D96A00;font:600 12.5px "Be Vietnam Pro",sans-serif;cursor:pointer;padding:10px 8px;border-radius:10px}
  #pbg-notes .nh .lnk:hover{background:#FFF1E2}
  #pbg-notes .nx{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#F2F4F8;color:#4A5675;font:400 22px/1 sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center}
  #pbg-notes .nx:hover{background:#FFE3C7;color:#D96A00}
  #pbg-notes .nl{overflow:auto;overscroll-behavior:contain;padding:4px}
  #pbg-notes .ni{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:10px;cursor:pointer}
  #pbg-notes .ni+.ni{margin-top:1px}
  #pbg-notes .ni:hover{background:#F4F7FC}
  #pbg-notes .ni.new{background:#FFF6EC}
  #pbg-notes .ni .pbg-av.sm{width:28px;height:28px;font-size:15px}
  #pbg-notes .nt{flex:1;min-width:0}
  #pbg-notes .nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  #pbg-notes .nt small{display:block;color:#7A86A0;font-size:11.5px;margin-top:1px}
  #pbg-notes .ni .pbg-b{flex:none;padding:6px 10px;font-size:12px}
  #pbg-notes .nsec{padding:9px 8px 4px;font:700 12px "Be Vietnam Pro",sans-serif;color:#64728F}
  #pbg-notes button.ni{width:100%;border:0;background:none;font:inherit;color:inherit;text-align:left;touch-action:manipulation}#pbg-notes button.ni.new{background:#FFF6EC}#pbg-notes .tn .nth{object-fit:contain;padding:5px;box-sizing:border-box}#pbg-notes .tn .nt{display:block}
  #pbg-notes a.ni{color:inherit;text-decoration:none;touch-action:manipulation}
  #pbg-notes div.nw{cursor:default}
  #pbg-notes .nth{flex:none;width:44px;height:44px;border-radius:10px;object-fit:cover;background:#EEF2F8}
  #pbg-notes :is(.nw,.gy) .nt b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #pbg-notes :is(.nw,.gy) small i{font-style:normal;font-weight:700;color:#D96A00}
  #pbg-notes .nw small i.k-moi{color:#1E8E4A}
  #pbg-notes .nf{flex:none;border-top:1px solid #EEF2F8;padding:4px}
  #pbg-notes .nf button{width:100%;min-height:40px;border:0;border-radius:10px;background:none;color:#D96A00;font:700 13px "Be Vietnam Pro",sans-serif;cursor:pointer}
  #pbg-notes .nf button:hover{background:#FFF1E2}
  #pbg-notes .ne{padding:22px 16px;text-align:center;color:#64728F;font-size:13px}
  @media(max-width:520px){#pbg-notes{left:8px!important;right:8px!important;width:auto;max-height:min(58vh,420px)}#pbg-notes .nx{width:44px;height:44px}#pbg-notes .nh .lnk{padding:13px 8px}}
  #pbg-login .gbtn.fbb{margin-top:10px;background:#1877F2!important;border-color:#1877F2!important;color:#fff!important}
  #pbg-login .gbtn.fbb:hover{background:#166FE5!important;border-color:#166FE5!important}
  #pbg-login .foot{text-align:center;margin:16px 0 0;font-size:14px;color:#64728F}
  #pbg-login .close{position:absolute;right:14px;top:12px;width:34px;height:34px;border-radius:50%;border:0;background:#F2F6FC;color:#64728F;font-size:20px;line-height:1;cursor:pointer}
  #pbg-login .box{position:relative}
  #pbg-login .pbg-prof .hd{padding-right:30px}.pbg-prof .hd h3{overflow-wrap:anywhere}
  #pbg-login .box>.close[data-pclose]{position:sticky;float:right;top:0;margin:-14px -12px 0 0;z-index:5;box-shadow:0 2px 8px rgba(0,0,0,.15)}
  #pbg-login .back{display:block;text-align:center;margin:12px 0 0;color:#64728F;font-size:13.5px;text-decoration:none}
  #pbg-gate{position:fixed;inset:0;z-index:9700;background:#F2F6FC;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;font:15px "Be Vietnam Pro",sans-serif;color:#64728F}
  #pbg-gate img{width:170px}
  #pbg-gate .gs{visibility:hidden;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 20px;text-align:center}
  #pbg-gate.slow .gs{visibility:visible}
  #pbg-gate .gs button{padding:12px 30px;border:0;border-radius:14px;background:#FF8A1E;color:#fff;font:700 18px "Baloo 2",sans-serif;cursor:pointer;box-shadow:0 4px 0 #D96A00}
  #pbg-gate .gs button:active{transform:translateY(3px);box-shadow:0 1px 0 #D96A00}
  #pbg-gate .gs a{padding:8px;color:#64728F;font-size:14px;text-decoration:none}
  body.pbg-locked{overflow:hidden}
  /* iPhone/iPad: ô nhập dưới 16px làm Safari tự phóng to trang, nút bị đẩy ra ngoài màn hình */
  @supports (-webkit-touch-callout:none){ #pbg-login .box .pbg-in,#pbg-login .lg-main .pbg-in{font-size:16px!important} #pbg-login .box{max-height:calc(100dvh - 16px)!important} }
`;
  function ui(){
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const d=document.createElement('div'); d.innerHTML=`<div id="pbg-fab" title="Tài khoản · Bạn bè · Đang online"><span class="av">👤</span><span class="nm">Đăng nhập</span><span class="on">0</span><span class="bd"></span></div>
      <div id="pbg-dim"></div><div id="pbg-dr"></div><div id="pbg-login"><div class="box"></div></div><div id="pbg-toasts"></div>`;
    while(d.firstChild) document.body.appendChild(d.firstChild);
    $('#pbg-fab').onclick=()=>P.user?openDr():openLogin();
    $('#pbg-dim').onclick=closeDr;
  }
  function toast(html,ms,btns,rong){ const t=document.createElement('div'); t.className='pbg-t'+(rong?' rong'+((btns||[]).length>1?' hai':''):''); t.innerHTML=html; (btns||[]).forEach(b=>{ const e=document.createElement('button'); e.className='pbg-b '+(b.cls||''); e.textContent=b.t; e.onclick=()=>{ t.remove(); b.f&&b.f(); }; t.appendChild(e); }); $('#pbg-toasts').appendChild(t); setTimeout(()=>t.remove(),ms||4500); return t; }
  P.notes=[]; P.noteNew=0;
  // Mỗi thông báo (theo nội dung/khóa) chỉ được hiện TỐI ĐA 3 lần, kể cả sau khi tải lại trang
  const NOTE_MAX=3;
  function noteKey(n){ return n.key||((n.k||'')+'|'+String(n.html||'').replace(/<[^>]+>/g,'').slice(0,160)); }
  function noteCnt(){ try{ return JSON.parse(localStorage.getItem('pbg-ncnt')||'{}')||{}; }catch(e){ return {}; } }
  function note(n){ const key=noteKey(n); const cnt=noteCnt(); if((cnt[key]||0)>=NOTE_MAX) return;
    cnt[key]=(cnt[key]||0)+1; const ks=Object.keys(cnt); if(ks.length>300) ks.slice(0,ks.length-300).forEach(k=>delete cnt[k]);
    try{ localStorage.setItem('pbg-ncnt',JSON.stringify(cnt)); }catch(e){}
    n.key=key; n.at=Date.now(); P.notes.unshift(n); if(P.notes.length>40) P.notes.length=40; P.noteNew++; bellUpd(); if(nOpen&&n.k!=='on') drawNotes(); }   /* đang mở bảng: dòng "vừa vào web" để lần mở sau mới hiện, không vẽ lại làm nút xê dịch lúc người chơi đang bấm */   /* đang mở bảng: dòng "vừa vào web" để lần mở sau mới hiện, không vẽ lại làm nút xê dịch lúc người chơi đang bấm */
  P.note=note;
  function bellUpd(){ const b=document.getElementById('topBellBtn'); if(!b) return; let c=b.querySelector('.nb'); const inc=Object.values(P.friends||{}).filter(f=>f.status==='incoming').length; const n=P.noteNew+inc+(P.hen?P.hen.so():0)+(P.news?P.news.unread():0)+(window.PBG_GOIY?PBG_GOIY.unread():0)+(window.PBG_TIN?PBG_TIN.unread():0);
    if(!c){ c=document.createElement('span'); c.className='nb'; b.appendChild(c); } c.textContent=n>9?'9+':n; c.style.display=n?'flex':'none'; }
  P.bellUpd=bellUpd;
  let nOpen=false;
  function agoS(t){ const m=Math.floor((Date.now()-t)/60000); return m<1?'vừa xong':m<60?m+' phút trước':Math.floor(m/60)+' giờ trước'; }
  function drawNotes(){ const el=document.getElementById('pbg-notes'); if(!el) return; const nw=(window.PBG_TIN?PBG_TIN.html():'')+(P.news?P.news.html():'')+(window.PBG_GOIY?PBG_GOIY.html():''); const inc=Object.entries(P.friends||{}).filter(([,f])=>f.status==='incoming');
    /* tin trò chơi đứng trên các dòng "vừa vào web": web đông, các dòng đó chen lên đầu liên tục, đẩy tin khuất đi và làm bấm nhầm */
    const dong=({n,i})=>`<div class="ni ${n.k||''} ${i<P._seen?'':'new'}" ${n.link?`data-link="${esc(n.link)}"`:''}${n.uid?` data-uid="${esc(n.uid)}"`:''}>${avHTML(n.av,'sm')}<div class="nt"><span class="nm">${n.html}</span><small>${agoS(n.at)}</small></div>${n.btn?`<button class="pbg-b ${n.btn.a==='add'?'y':'g'}" data-act="${i}">${esc(n.btn.t)}</button>`:n.link?`<button class="pbg-b g">${n.k==='room'?'Vào chơi':'Vào'}</button>`:''}</div>`, ds=P.notes.map((n,i)=>({n,i})), on=ds.filter(x=>x.n.k==='on'), hen=P.hen?P.hen.html():'';
    el.innerHTML=`<div class="nh"><b>Thông báo</b>${P.notes.length||nw?'<button class="lnk" data-clr>Xóa hết</button>':''}<button class="nx" data-x title="Đóng" aria-label="Đóng thông báo">×</button></div><div class="nl">`+
      inc.map(([uid,f])=>`<div class="ni fr">${avHTML(f.av,'sm')}<div class="nt"><b>${esc(f.name||'')}</b> muốn kết bạn<small>Lời mời kết bạn</small></div><button class="pbg-b g" data-acc="${esc(uid)}">Đồng ý</button></div>`).join('')+
      hen+ds.filter(x=>x.n.k!=='on').map(dong).join('')+nw+(on.length?(nw?'<div class="nsec">Vừa online</div>':'')+on.map(dong).join(''):'')+
      (ds.length||inc.length||nw||hen?'':'<div class="ne">Chưa có thông báo nào.<br>Ai vào web, mời bạn chơi hay kết bạn sẽ hiện ở đây.</div>')+`</div>`;
    el.querySelectorAll('[data-acc]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); acceptFriend(b.dataset.acc); setTimeout(()=>{ drawNotes(); bellUpd(); },600); });
    el.querySelectorAll('[data-link]').forEach(r=>r.onclick=()=>{ P.go(r.dataset.link); });
    el.querySelectorAll('[data-uid]').forEach(r=>r.onclick=()=>{ closeNotes(); profile(r.dataset.uid); });
    el.querySelectorAll('[data-act]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const n=P.notes[+b.dataset.act]; if(!n||!n.btn) return; noteAct(n); b.disabled=true; b.textContent=n.btn.done||'Đã gửi'; });
    const c=el.querySelector('[data-clr]'); if(c) c.onclick=e=>{ e.stopPropagation(); P.notes=[]; P._seen=0; P.news&&P.news.clear(); window.PBG_GOIY&&PBG_GOIY.clear(); window.PBG_TIN&&PBG_TIN.clear(); drawNotes(); bellUpd(); };
    const x=el.querySelector('[data-x]'); if(x) x.onclick=e=>{ e.stopPropagation(); closeNotes(); };
    if(hen) P.hen.gan(el);
    try{ window.PBG_TIN&&PBG_TIN.bind(el); }catch(e){}
    try{ P.push&&P.push.hint&&P.push.hint(el,closeNotes); }catch(e){} }
  function noteAct(n){ const a=n.btn.a;
    if(a==='add'){ if(!P.user) return openLogin(); addFriend(n.uid); n.btn.done='Đã gửi'; }
    else if(a==='poke'){ if(!P.user) return openLogin(); const o=n.oid&&P.online[n.oid];
      if(o&&P.dangChoi(o)){ henDau(o); n.btn.done='Đã hẹn'; return; } if(P.room&&o) invite(n.oid); else send(n.uid||n.oid,{t:'poke'}); toast('Đã rủ '+(o?esc(o.name):'bạn ấy')+' chơi. Tạo phòng rồi bấm Mời để vào cùng nhau nhé!',5000); n.btn.done='Đã rủ'; }
    else if(a==='play'){ closeNotes(); const r=document.getElementById('roomsSec')||document.getElementById('games'); if(r) r.scrollIntoView({behavior:'smooth'}); else P.go((BASE||'core/').replace(/core\/$/,'')+'index.html#games'); }
    else if(a==='link'&&n.link) P.go(n.link); }
  // gợi ý định kỳ: kết bạn và rủ chơi
  let lastSug=0; const sugDone={};
  function suggest(){ if(!P.user||document.hidden||Date.now()-lastSug<6*60000) return;
    const fr=P.friends||{}; const onF=Object.entries(P.online).filter(([k,o])=>k!==P.myId&&o.uid&&fr[o.uid]&&fr[o.uid].status==='friend');
    if(onF.length&&!sugDone['grp'+onF.length]){ sugDone['grp'+onF.length]=1; lastSug=Date.now(); const [k,o]=onF[Math.floor(Math.random()*onF.length)];
      note({av:o.av,uid:o.uid,oid:k,html:onF.length>1?`<b>${onF.length} bạn bè</b> đang online, có cả <b>${esc(o.name)}</b>. Mở phòng rủ cả nhóm làm 1 ván đi!`:`<b>${esc(o.name)}</b> đang online${o.game?' ở '+esc(o.game):''}. Rủ bạn ấy chơi cùng không?`,k:'on',btn:{t:'Rủ chơi',a:'poke'}}); return; }
    const cand=[...Object.entries(P.online).filter(([k,o])=>k!==P.myId&&o.uid&&o.uid!==P.user.uid&&!fr[o.uid]).map(([k,o])=>({uid:o.uid,oid:k,name:o.name,av:o.av,game:o.game,on:1})),
      ...(P.recent||[]).filter(r=>!fr[r.uid])].filter(c=>!sugDone[c.uid]);
    if(cand.length){ const c=cand[0]; sugDone[c.uid]=1; lastSug=Date.now();
      note({av:c.av,uid:c.uid,oid:c.oid,html:`Gợi ý kết bạn: <b>${esc(c.name)}</b>${c.on?' đang online':''}${c.game?', hay chơi '+esc(c.game):''}. Kết bạn để mời nhau vào phòng nhanh hơn.`,k:'sug',btn:{t:'Kết bạn',a:'add'}}); } }
  setTimeout(()=>{ suggest(); setInterval(suggest,60000); },45000);
  P.suggest=()=>{ lastSug=0; suggest(); };
  // Bảng thông báo: bấm ra ngoài, cuộn trang, phím Esc hoặc nút × đều đóng; không trôi theo khi cuộn
  let nY=0;
  function nPlace(el){ const b=[document.getElementById('topBellBtn'),document.getElementById('mbBell')].find(x=>x&&x.offsetParent!==null); const r=b?b.getBoundingClientRect():{right:innerWidth-10,bottom:60};
    el.style.top=Math.max(8,r.bottom+8)+'px'; el.style.right=Math.max(8,innerWidth-r.right-6)+'px'; }
  function nOut(e){ const el=document.getElementById('pbg-notes'); if(!nOpen||!el) return; const t=e.target; if(el.contains(t)||(t.closest&&t.closest('#topBellBtn,#mbBell'))) return; closeNotes(); }
  function nScroll(){ if(nOpen&&Math.abs(scrollY-nY)>12) closeNotes(); }
  function nKey(e){ if(nOpen&&e.key==='Escape') closeNotes(); }
  function nResize(){ const el=document.getElementById('pbg-notes'); if(nOpen&&el) nPlace(el); }
  function openNotes(){ let el=document.getElementById('pbg-notes'); if(!el){ el=document.createElement('div'); el.id='pbg-notes'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Thông báo'); document.body.appendChild(el); el.onclick=e=>e.stopPropagation(); }
    if(nOpen) return closeNotes(); nPlace(el); newsLoad();
    P._seen=0; drawNotes(); P._seen=P.notes.length; el.classList.add('open'); nOpen=true; P.noteNew=0; P.news&&P.news.seen(); window.PBG_GOIY&&PBG_GOIY.seen(); window.PBG_TIN&&PBG_TIN.seen(); bellUpd(); nY=scrollY;
    document.addEventListener('pointerdown',nOut,true); addEventListener('scroll',nScroll,{passive:true}); document.addEventListener('keydown',nKey); addEventListener('resize',nResize); }
  function closeNotes(){ const el=document.getElementById('pbg-notes'); if(el) el.classList.remove('open'); nOpen=false;
    document.removeEventListener('pointerdown',nOut,true); removeEventListener('scroll',nScroll); document.removeEventListener('keydown',nKey); removeEventListener('resize',nResize); }
  P.openNotes=openNotes; P.closeNotes=closeNotes;
  /* tin về trò chơi (core/news.js): nạp sau khi trang đã mở xong cho nhẹ; bấm chuông sớm thì nạp ngay */
  let newsP=null; function newsLoad(){ if(!newsP) newsP=load(BASE+'news.js?v=1').catch(()=>{ newsP=null; }); }
  P.notesRedraw=()=>{ if(nOpen){ drawNotes(); P.news&&P.news.seen(); window.PBG_GOIY&&PBG_GOIY.seen(); window.PBG_TIN&&PBG_TIN.seen(); } bellUpd(); };
  P.toast=toast;
  function avHTML(a,cls){ const u=PBGav(a); return `<span class="pbg-av ${cls||''}">${u?`<img src="${esc(u)}" alt="">`:esc(a||'👤')}</span>`; }

  /* ---------- đăng nhập ---------- */
  let LOCK=false; const GICON=`<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const retry=()=>{ if(P.fbOK&&!P.authKnown) ls.set('pbg-noidb','1'); location.reload(); };   // Firebase tải được mà không trả lời: lần sau cất phiên ở localStorage
  /* lý do đang phải chờ, nói thẳng cho người chơi biết */
  const whyWait=()=>navigator.onLine===false?'Máy đang mất kết nối mạng. Có mạng lại là web tự thử tiếp.':P.fbOK?'Chưa xác nhận được phiên đăng nhập. Tài khoản của bạn vẫn còn nguyên, bấm Thử lại nhé.':'Chưa tải được phần đăng nhập. Kiểm tra wifi hoặc 4G rồi bấm Thử lại nhé.';
  function openLogin(msg,mode){ if(!$('#pbg-login')){ setTimeout(()=>{ if(!P.user) openLogin(msg,mode); },300); return; }   /* gọi sớm khi khung chưa dựng: chờ, không báo lỗi */
    const b=$('#pbg-login .box'), shut=()=>{ P.afterLogin=null; closeLogin(); }; /* người chơi tự đóng: bỏ luôn việc định làm sau khi đăng nhập */ if(P._lgOpen&&$('#pbg-login').classList.contains('open')&&P._lgKey===String(msg)+'|'+String(mode)&&Date.now()-P._lgAt<60000&&b.contains(document.activeElement)) return; P._lgKey=String(msg)+'|'+String(mode); P._lgAt=Date.now(); P._lgOpen=true; $('#pbg-login').removeAttribute('data-prof'); mode=mode||'in';
    if(typeof msg==='object'&&msg){ mode=msg.mode||mode; msg=msg.msg; }
    const logo=`<img class="lg-logo" src="${ROOT}brand/logo.webp" alt="1 Ván Board Game">`;
    const close=LOCK?'':'<button class="close" type="button" aria-label="Đóng">×</button>';
    const back=LOCK?`<a class="back" href="${ROOT}index.html">← Về trang chủ xem các game</a>`:'';
    if(!P.fbOK||!P.authKnown){ /* Firebase chưa tải xong: hiện chờ rồi TỰ chuyển sang form đăng nhập (hoặc tự đóng nếu máy đã nhớ tài khoản) */
      const failed=()=>{ b.innerHTML=`${close}${logo}<h3>Chưa kết nối được</h3><p class="lead">${whyWait()}</p><button class="main" type="button" data-retry>Thử lại</button>${back}`; const c=b.querySelector('.close'); if(c) c.onclick=shut; b.querySelector('[data-retry]').onclick=retry; };
      $('#pbg-login').classList.add('open');
            b.innerHTML=`${close}${logo}<h3>Đang kết nối…</h3><p class="lead">Đợi một chút, khung đăng nhập sẽ tự hiện ra.</p><div class="lg-spin" aria-hidden="true"></div>${back}`; const c=b.querySelector('.close'); if(c) c.onclick=shut;
      clearInterval(P._lgW); const t0=Date.now(), key=P._lgKey; let bad=false; if(P.fbFail){ bad=true; failed(); }
      P._lgW=setInterval(()=>{ const L=$('#pbg-login'); if(!L.classList.contains('open')||P._lgKey!==key){ clearInterval(P._lgW); return; }
        if(P.fbOK&&P.authKnown){ clearInterval(P._lgW); P._lgOpen=false; if(P.user){ L.classList.remove('open'); return; } openLogin(msg,mode); return; }
        if(!bad&&(P.fbFail||navigator.onLine===false||Date.now()-t0>12000)){ bad=true; failed(); } },200);   // vẫn canh tiếp: có trả lời muộn thì tự hiện khung đăng nhập
      return; }
    const pwF=(k,ph,ac)=>`<div class="fi"><input class="pbg-in" ${k} type="password" placeholder="${ph}" autocomplete="${ac}"><button class="show" type="button">Hiện</button></div>`;
    const gbtn=INAPP?'':`<button class="gbtn" type="button" data-g>@G@Tiếp tục với Google</button>`;
    const inapp=INAPP?`<div class="inapp"><b>Bạn đang mở trong ${INAPP_NAME}</b><br>Google không đăng nhập được trong ứng dụng này. Hãy mở bằng Chrome hoặc Safari để đăng nhập bằng Google, hoặc đăng nhập bằng email bên dưới.<button class="main" type="button" data-ext>Mở bằng trình duyệt</button><small class="ext-msg"></small></div>`:'';
    const iosapp=IOS&&navigator.standalone===true&&!INAPP&&mode==='in'?`<div class="inapp"><b>Bạn đang mở app trên iPhone</b><br>App lưu đăng nhập riêng với Safari nên cần đăng nhập một lần ở đây. Nếu chọn Google xong mà không vào được, hãy đăng nhập bằng email, hoặc chơi trên Safari.</div>`:'';
    let body='';
    if(mode==='up') body=`<h3>Tạo tài khoản</h3><p class="lead">Đăng ký miễn phí để bắt đầu chơi cùng bạn bè.</p>
      <form data-f novalidate><label class="fl">Tên hiển thị</label><input class="pbg-in" data-n maxlength="18" placeholder="Tên bạn bè sẽ thấy" autocomplete="nickname">
      <label class="fl">Email</label><input class="pbg-in" data-e type="email" placeholder="Nhập email của bạn" autocomplete="email">
      <label class="fl">Mật khẩu</label>${pwF('data-p','Ít nhất 6 ký tự','new-password')}
      <label class="fl">Nhập lại mật khẩu</label>${pwF('data-p2','Nhập lại mật khẩu','new-password')}
      <div class="err">${esc(msg||'')}</div><button class="main" type="submit">Tạo tài khoản</button></form>
      ${gbtn?'<div class="or">hoặc</div>'+gbtn:''}<p class="foot">Đã có tài khoản? <button class="lnk" type="button" data-m="in">Đăng nhập</button></p>`;
    else if(mode==='fg') body=`<h3>Quên mật khẩu</h3><p class="lead">Nhập email, chúng tôi gửi link để bạn đặt mật khẩu mới.</p>
      <form data-f novalidate><label class="fl">Email</label><input class="pbg-in" data-e type="email" placeholder="Nhập email của bạn" autocomplete="email">
      <div class="err">${esc(msg||'')}</div><button class="main" type="submit">Gửi link đặt lại</button></form>
      <p class="foot"><button class="lnk" type="button" data-m="in">← Quay lại đăng nhập</button></p>`;
    else body=`<h3>Chào mừng trở lại!</h3><p class="lead">${esc(msg||'Đăng nhập để chơi cùng bạn bè và lưu thành tích.')}</p>
      <form data-f novalidate><label class="fl">Email</label><input class="pbg-in" data-e type="email" placeholder="Nhập email của bạn" autocomplete="email">
      <label class="fl">Mật khẩu</label>${pwF('data-p','Nhập mật khẩu','current-password')}
      <div class="rw"><label style="cursor:default">${lsOK||window.indexedDB?'Máy này sẽ tự nhớ đăng nhập':'Trình duyệt này không cho lưu, lần sau phải đăng nhập lại'}</label><button class="lnk" type="button" data-m="fg">Quên mật khẩu?</button></div>
      <div class="err"></div><button class="main" type="submit">Đăng nhập</button></form>
      ${gbtn?'<div class="or">hoặc</div>'+gbtn:''}<p class="foot">Chưa có tài khoản? <button class="lnk" type="button" data-m="up">Đăng ký</button></p>`;
    b.innerHTML=close+'<div class="lg-main">'+logo+inapp+iosapp+body.replace('@G@','@@G@@')+back+'</div><div class="lg-art" aria-hidden="true"><img src="'+ROOT+'brand/login-dao.jpg?v=1" alt=""><div class="lg-plate"><small>Đang chờ bạn tại</small><b>Đảo Khai Hoang</b><span>Xây nhà · Mở đường · Chiếm đảo</span></div></div>';
    b.innerHTML=b.innerHTML.replace('@@G@@',GICON);
    const q=x=>b.querySelector(x), err=(m,ok)=>{ const e=q('.err'); if(e){ e.textContent=m; e.classList.toggle('ok',!!ok); } };
    const fe=e=>{ const c=(e&&e.code)||''; err(c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')||c.includes('invalid-login')?'Sai email hoặc mật khẩu.':c.includes('email-already')?'Email này đã có tài khoản, hãy đăng nhập.':c.includes('weak-password')?'Mật khẩu cần ít nhất 6 ký tự.':c.includes('invalid-email')||c.includes('missing-email')?'Email chưa đúng.':c.includes('too-many')?'Thử sai nhiều lần, đợi một lát rồi thử lại.':c.includes('popup-blocked')?(IOS?'iPhone vừa chặn cửa sổ Google. Bấm lại nút Google; vẫn bị chặn thì vào Cài đặt, Safari, tắt Chặn cửa sổ bật lên, hoặc đăng nhập bằng email.':'Trình duyệt vừa chặn cửa sổ Google. Cho phép cửa sổ bật lên trên thanh địa chỉ rồi bấm lại, hoặc đăng nhập bằng email.'):c.includes('popup')?'Cửa sổ Google đã đóng. Bấm lại nút Google để đăng nhập.':c.includes('unauthorized-domain')?'Tên miền này chưa được cho phép đăng nhập.':c.includes('network')?'Mất kết nối mạng, thử lại.':c.includes('internal-error')?'Chưa mở được Google. Bấm lại lần nữa, hoặc đăng nhập bằng email.':'Không đăng nhập được: '+(e&&e.message||c)); const m=q('.main'); if(m) m.disabled=false; };
    const c=q('.close'); if(c) c.onclick=shut;
    const ext=q('[data-ext]'); if(ext) ext.onclick=()=>{ const href=location.href; if(/Android/i.test(UA)){ location.href='intent://'+href.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end'; return; } try{ navigator.clipboard.writeText(href); }catch(e){} const m=q('.ext-msg'); if(m) m.textContent='Đã chép link. Hãy mở Safari và dán link vào thanh địa chỉ rồi đăng nhập.'; };
    b.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>openLogin('',x.dataset.m));
    b.querySelectorAll('.show').forEach(x=>x.onclick=()=>{ const i=x.previousElementSibling; const h=i.type==='password'; i.type=h?'text':'password'; x.textContent=h?'Ẩn':'Hiện'; });
    /* Một việc đăng nhập tại một thời điểm, có hạn chờ; hết hạn thì trả nút lại cho người chơi. Đăng nhập trả lời muộn vẫn tự vào (onAuthStateChanged). */
    const done=()=>{ if(!LOCK||P.user) $('#pbg-login').classList.remove('open'); };
    let busy=0; const run=(job,ok)=>{ if(busy) return; const id=busy=Date.now(), m=q('.main'); m.disabled=true; const free=()=>{ if(busy===id){ busy=0; m.disabled=false; return true; } return false; };
      const t=setTimeout(()=>{ if(free()) err('Mạng đang chậm, chưa nhận được trả lời. Bấm lại lần nữa nhé.'); },25000);
      let p; try{ p=job(); }catch(e){ p=Promise.reject(e); } p.then(x=>{ clearTimeout(t); free(); ok(x); }).catch(e=>{ clearTimeout(t); if(free()) fe(e); }); };
    try{ const le=ls.get('pbg-last-email'), ei=q('[data-e]'); if(le&&ei&&mode!=='up') ei.value=le; }catch(e){}
    /* Google: mở cửa sổ NGAY trong lúc bấm (chờ thêm một bước là Safari chặn). Không dùng chuyển trang: Safari 16.1+, Chrome 115+ và Firefox làm mất kết quả khi quay về. */
    let gAt=0; const g=q('[data-g]'); if(g) g.onclick=()=>{ if(Date.now()-gAt<1200) return; const at=gAt=Date.now(); err(''); const pr=new firebase.auth.GoogleAuthProvider(); try{ const le=ls.get('pbg-last-email'); if(le) pr.setCustomParameters({login_hint:le}); }catch(e){}
      setTimeout(()=>{ if(gAt===at&&!P.user&&b.contains(g)) err('Chọn Google xong mà chưa vào được thì bấm lại nút Google, hoặc đăng nhập bằng email.'); },30000);
      let p; try{ p=P.auth.signInWithPopup(pr); }catch(e){ p=Promise.reject(e); } p.then(done).catch(e=>{ if((e&&e.code||'').includes('cancelled-popup')) return; if(gAt===at) gAt=0; fe(e); }); };
    const v=k=>{ const i=q(k); return i?i.value.trim():''; }, pv=k=>{ const i=q(k); return i?i.value:''; };
    q('[data-f]').onsubmit=e=>{ e.preventDefault(); if(busy) return; err('');
      if(!v('[data-e]')) return err('Nhập email của bạn.');
      if(mode==='fg') return run(()=>P.auth.sendPasswordResetEmail(v('[data-e]')),()=>err('Đã gửi link. Mở email và làm theo hướng dẫn.',true));
      if(!pv('[data-p]')) return err('Nhập mật khẩu.');
      if(mode==='up'){ if(!v('[data-n]')) return err('Đặt tên hiển thị cho bạn.'); if(pv('[data-p]').length<6) return err('Mật khẩu cần ít nhất 6 ký tự.'); if(pv('[data-p]')!==pv('[data-p2]')) return err('Hai mật khẩu chưa khớp.');
        ls.set('pbg-signup-name',v('[data-n]').slice(0,18)); const nm=v('[data-n]'); return run(()=>P.auth.createUserWithEmailAndPassword(v('[data-e]'),pv('[data-p]')),x=>{ try{ x.user.updateProfile({displayName:nm}).catch(()=>{}); }catch(y){} done(); }); }
      run(()=>P.auth.signInWithEmailAndPassword(v('[data-e]'),pv('[data-p]')),done); };
    $('#pbg-login').classList.add('open'); setTimeout(()=>{ const i=q('[data-n]')||q('[data-e]'); if(i&&window.innerWidth>700) i.focus(); },60); }
  function closeLogin(){ if(LOCK&&!P.user) return; $('#pbg-login').classList.remove('open'); }
  P.need=function(cb,msg){ if(P.user){ cb&&cb(); return true; } P.afterLogin=cb||null; openLogin(msg||'Đăng nhập để vào chơi cùng mọi người.'); return false; };
  P.login=openLogin;

  /* ---------- ngăn kéo: online / bạn bè / thành tích / BXH ---------- */
  let TAB='on';
  /* thanh bên phải (màn rộng, trang chủ, đã đăng nhập): ghim cố định, có tab Rank + BXH ở trong */
  const DOCKMQ=window.matchMedia('(min-width:1025px)'); let DOCKED=false, HUBHOME=null;
  function dockSync(){ const hub=document.getElementById('rkHub'), rail=document.querySelector('.right-rail'), d=$('#pbg-dr'); if(!d) return;
    if(hub&&!HUBHOME&&!d.contains(hub)) HUBHOME={p:hub.parentNode,n:hub.nextSibling};
    const want=!!(hub&&rail&&P.user&&DOCKMQ.matches); if(want===DOCKED) return; DOCKED=want;
    if(want){ rail.classList.add('docked'); rail.appendChild(d); d.classList.add('dock','open'); $('#pbg-dim').classList.remove('open'); if(TAB==='on'||TAB==='fr') TAB='rank'; }
    else { if(rail) rail.classList.remove('docked'); document.body.appendChild(d); d.classList.remove('dock','open');
      if(hub&&HUBHOME){ hub.style.display=''; HUBHOME.p.insertBefore(hub,HUBHOME.n&&HUBHOME.n.parentNode===HUBHOME.p?HUBHOME.n:null); } if(TAB==='rank') TAB='on'; } }
  (DOCKMQ.addEventListener?DOCKMQ.addEventListener('change',()=>{ dockSync(); drawDr(); }):DOCKMQ.addListener(()=>{ dockSync(); drawDr(); }));
  function openDr(t){ if(t==='me'){ if(window.openMePage){ window.openMePage(); return; } t='fr'; } if(t) TAB=t; dockSync(); $('#pbg-dr').classList.add('open'); if(!DOCKED) $('#pbg-dim').classList.add('open'); drawDr(); }
  function closeDr(){ if(DOCKED) return; $('#pbg-dr').classList.remove('open'); $('#pbg-dim').classList.remove('open'); }
  P.open=openDr; P.drawDr=()=>drawDr();
  function incoming(){ return Object.values(P.friends).filter(f=>f.status==='incoming'); }
  function rcHTML(rp){ try{ if(rp==null||!P.prog||!P.prog.badgeOf) return ''; const T=P.prog.badgeOf({rp:+rp||0}); return T?`<span class="pbg-rc"><img src="${esc(T.badge)}" alt="">${esc(T.full)}</span> · `:''; }catch(e){ return ''; } }
  function drawDr(){ const d=$('#pbg-dr'); try{ dockSync(); }catch(e){} if(!d.classList.contains('open')) return; const pr=P.prof||{}; if(TAB==='rank'&&!DOCKED) TAB='on'; if(TAB==='on'&&DOCKED) TAB='fr';
    const OTH=onlineOthers(), nIn=incoming().length, nOn=OTH.length+1;
    let body='';
    const onHTML=()=>{ const meO=P.online[P.myId]; const L=(meO?[meO]:[]).concat(OTH);
      return `<div class="pbg-sub">${OTH.length?'Bạn và '+OTH.length+' người khác đang online':'Chỉ có bạn, chưa có ai khác online'}</div>`+(L.length?L.map(o=>{ const me=o.id===P.myId, fr=P.friends[o.uid];
        return `<div class="pbg-row">${avHTML(o.av,'sm')}<div class="i"><div class="n pl-n" data-prof="${esc(o.uid||'')}" data-n="${esc(o.name)}" data-a="${esc(o.av||'')}"><span class="pbg-dot"></span>${esc(o.name)}${me?' (bạn)':''}${o.guest?' <small>· khách</small>':''}</div><div class="s">${rcHTML(o.rp)}${whereLive(o)+xemA(o)} · ${ago(Date.now()-o.since)}</div></div>
          ${me||!P.user?'':o.guest?`<button class="pbg-b" data-nudge="${esc(o.id)}" title="Khách chưa đăng nhập">Mời kết bạn</button>`:fr&&fr.status==='friend'?inviteBtn(o):fr&&fr.status==='outgoing'?'<button class="pbg-b" disabled>Đã gửi</button>':fr&&fr.status==='incoming'?`<button class="pbg-b g" data-acc="${esc(o.uid)}">Đồng ý</button>`:`<button class="pbg-b" data-add="${esc(o.uid)}">Kết bạn</button>`}</div>`; }).join(''):'<div class="pbg-empty">Chưa có ai online.</div>'); };
    const aiHTML=()=>{ try{ return window.PBG_AI&&PBG_AI.drHTML?PBG_AI.drHTML():''; }catch(e){ return ''; } };
    if(TAB==='on'){ body=onHTML()+aiHTML(); }
    else if(TAB==='fr'){ const F=Object.entries(P.friends);
      const inc=F.filter(([,f])=>f.status==='incoming'), fr=F.filter(([,f])=>f.status==='friend'), out=F.filter(([,f])=>f.status==='outgoing');
      const onl=uid=>Object.values(P.online).find(o=>o.uid===uid);
      body=`<div class="pbg-h">Tìm bạn theo tên</div><div class="pbg-find"><input class="pbg-in" data-q placeholder="Nhập tên người chơi…"><button class="pbg-b" data-find>Tìm</button></div><div data-res></div>`
       +(inc.length?`<div class="pbg-h">Lời mời kết bạn (${inc.length})</div>`+inc.map(([id,f])=>`<div class="pbg-row">${avHTML(f.av,'sm')}<div class="i"><div class="n">${esc(f.name)}</div></div><button class="pbg-b g" data-acc="${esc(id)}">Đồng ý</button><button class="pbg-b" data-rm="${esc(id)}">Từ chối</button></div>`).join(''):'')
       +(P.prog&&P.prog.fsHTML?P.prog.fsHTML():'')+sugHTML()+`<div class="pbg-h">Bạn bè (${fr.length})</div>`+(fr.length?fr.sort((a,b)=>!!onl(b[0])-!!onl(a[0])).map(([id,f])=>{ const o=onl(id); return `<div class="pbg-row">${avHTML(f.av,'sm')}<div class="i"><div class="n pl-n" data-prof="${esc(id)}" data-n="${esc(f.name)}" data-a="${esc(f.av||'')}"><span class="pbg-dot ${o?'':'off'}"></span>${esc(f.name)}${P.prog&&P.prog.fsBadge?' '+P.prog.fsBadge(id):''}</div><div class="s">${o?rcHTML(o.rp)+whereLive(o)+xemA(o):'Đang offline'}</div></div>${o?inviteBtn(o):''}<button class="pbg-b" data-rm="${esc(id)}" title="Xóa bạn">✕</button></div>`; }).join(''):'<div class="pbg-empty">Chưa có bạn nào. Xem mục Đang online bên dưới, bấm "Kết bạn", hoặc tìm theo tên ở trên.</div>')
       +(out.length?`<div class="pbg-h">Đã gửi lời mời</div>`+out.map(([id,f])=>`<div class="pbg-row">${avHTML(f.av,'sm')}<div class="i"><div class="n">${esc(f.name)}</div><div class="s">Đang chờ đồng ý</div></div><button class="pbg-b" data-rm="${esc(id)}">Hủy</button></div>`).join(''):'')
       +(DOCKED?`<div class="pbg-h">Đang online (${nOn})</div>`+onHTML():'')+aiHTML(); }
    else if(TAB==='me'){ const s=pr.stats||{}, g=s.games||0, w=s.wins||0, by=pr.byGame||{};
      body=`<div class="pbg-h">Hồ sơ</div><input class="pbg-in" data-nm maxlength="18" value="${esc(pr.name||'')}" placeholder="Tên hiển thị"><div id="pj-dr" style="margin:10px 0"></div><button class="pbg-b g" data-save>Lưu hồ sơ</button>
       <div class="pbg-h">Thống kê</div><div class="pbg-st"><div><b>${g}</b><span>Ván đã chơi</span></div><div><b>${w}</b><span>Ván thắng</span></div><div><b>${g?Math.round(w*100/g):0}%</b><span>Tỉ lệ thắng</span></div><div><b>${Math.floor((s.minutes||0)/60)}g ${(s.minutes||0)%60}p</b><span>Thời gian chơi</span></div><div><b>${Object.values(P.friends).filter(f=>f.status==='friend').length}</b><span>Bạn bè</span></div><div><b>${pr.createdAt?new Date(pr.createdAt).toLocaleDateString('vi-VN'):'—'}</b><span>Ngày tham gia</span></div></div>
       ${Object.keys(by).length?`<div class="pbg-h">Theo từng game</div>`+Object.entries(by).map(([k,v])=>`<div class="pbg-row"><div class="i"><div class="n">${esc(v.title||k)}</div></div><div class="s">${v.games||0} ván · thắng ${v.wins||0}</div></div>`).join(''):''}
       <div class="pbg-h">Lịch sử ván chơi</div>${histHTML()}
       <div style="margin-top:14px"><button class="pbg-b" data-out>Đăng xuất</button></div>`; }
    else if(TAB==='chat'){ P.unread=0; body=`<div class="pbg-h">Trò chuyện chung</div>`+chatBox('pbg-chat-dr'); }
    else if(TAB==='rank'){ body=`<div data-rk-slot></div>`; }
    else if(TAB==='quest'){ body=P.prog&&P.prog.questHTML?P.prog.questHTML():'<div class="pbg-empty">Đang tải…</div>'; }
    else if(TAB==='top'){ body=`<div class="pbg-h">Bảng xếp hạng (theo rank)</div><div data-top class="${P._topH?'':'pbg-empty'}">${P._topH||'Đang tải…'}</div>`; }
    const rkh=document.getElementById('rkHub'); if(rkh&&d.contains(rkh)){ rkh.style.display='none'; document.body.appendChild(rkh); }
    // Thẻ ghim tóm tắt (Rank/xu/nhiệm vụ/quà) — click để mở trang "Tôi"
    let pinned='';
    try{
      if(P.user&&P.prog&&P.prog.G){
        const g=P.prog.G()||{}, T=P.prog.rtier?P.prog.rtier(g):null, h=P.prog.habit&&P.prog.habit(), Q=P.prog.QUESTS||[];
        const es=Math.min(100,Math.floor((g.rk&&g.rk.es)||0));
        const t=new Date().toISOString().slice(0,10); const done=(g.qd&&g.qd.day===t?g.qd.done||{}:(g.q&&g.q.day===t?g.q.done||{}:{}))||{};
        const total=Array.isArray(Q)?Math.min(3,Q.length):0; let ok=0; if(total) Q.slice(0,total).forEach(q=>{ if(done[q.id]) ok++; });
        const hasGift = h && (h.qr===undefined ? !h.qdone : h.qr!==0);
        const root=(T&&T.badge?T.badge.split('brand/rank/')[0]:(P.ROOT||'')), pct=T?Math.max(0,Math.min(100,T.pct||0)):0;
        pinned = `<div class="pbg-card">
          <button class="pbg-rk" data-pin-me type="button" aria-label="Mở trang Tôi">${T&&T.badge?`<img class="rkb" src="${esc(T.badge)}" alt="" width="40" height="40">`:'<span class="rkb"></span>'}
            <span class="rkt"><span class="rkl"><b class="rkn">${esc(T?T.full:'')}</b><span class="rks">${T&&P.prog.lpText?esc(P.prog.lpText(T)):''}</span></span><span class="rkbar"><i style="transform:scaleX(${pct/100})"></i></span></span>
            <span class="rkxu" title="${(g.xu||0).toLocaleString('vi-VN')} xu"><img src="${esc(root)}brand/ic/i-coin.webp" alt="" width="16" height="16"><b>${(g.xu||0).toLocaleString('vi-VN')}</b></span></button>
          <div class="pbg-acts"><button class="qa" data-pin-me type="button">Nhiệm vụ <b>${ok}/${total}</b></button><button class="qg ${hasGift?'on':''}" data-pin-me type="button">${hasGift?'Quà hằng ngày':'Đã nhận quà'}</button></div>
        </div>`;
      }
    }catch(e){ pinned=''; }
    const html=`<div class="pbg-hd"><span class="pbg-hav">${avHTML(pr.avatar,'')}</span><div class="pbg-hin"><div class="pbg-nm">${esc(pr.name||'Người chơi')}</div><div class="pbg-sub">${esc(P.user&&P.user.email||'')}</div></div>${DOCKED?`<div class="pbg-hb"><button data-pin-me class="lo" type="button">Tôi</button><button data-out class="lo" title="Đăng xuất">Đăng xuất</button></div>`:''}<button class="pbg-x">×</button></div>
      ${pinned}
      <div class="pbg-tabs">${DOCKED?`<button data-t="rank" class="${TAB==='rank'?'on':''}">Rank</button>`:''}${(DOCKED||TAB==='quest')&&P.prog&&P.prog.questHTML?`<button data-t="quest" class="${TAB==='quest'?'on':''}">Nhiệm vụ${(()=>{ const n=P.prog.questBadge?P.prog.questBadge():0; return n?`<span class="bd">${n}</span>`:''; })()}</button>`:''}${DOCKED?'':`<button data-t="on" class="${TAB==='on'?'on':''}">Online (${nOn})</button>`}<button data-t="fr" class="${TAB==='fr'?'on':''}">Bạn bè${nIn?`<span class="bd">${nIn}</span>`:''}</button><button data-t="chat" class="${TAB==='chat'?'on':''}">Chat${P.unread?`<span class="bd">${P.unread}</span>`:''}</button>${DOCKED?'':`<button data-t="top" class="${TAB==='top'?'on':''}">BXH</button>`}</div>
      <div class="pbg-body">${body}</div>`;
    // Dữ liệu không đổi thì KHÔNG vẽ lại (hết nháy, không mất chữ đang gõ, không tải lại BXH). Có đổi thì giữ vị trí cuộn và ô đang nhập.
    if(d._h===html&&d.firstChild) return;
    const ob=d.querySelector('.pbg-body'), ae=document.activeElement, keepSt=d._tab===TAB&&ob?ob.scrollTop:0;
    const kq=d._tab===TAB?d.querySelector('[data-q]'):null, kc=d._tab===TAB?d.querySelector('.pbg-cin input'):null, kv={q:kq?kq.value:'',c:kc?kc.value:'',fq:!!kq&&ae===kq,fc:!!kc&&ae===kc};
    if(kq&&kv.fq&&kv.q&&d._tab===TAB){ clearTimeout(d._lz); d._lz=setTimeout(drawDr,4000); return; }   // đang gõ tìm bạn: hoãn vẽ lại
    d._h=html; d._tab=TAB; d.innerHTML=html;
    { const nb=d.querySelector('.pbg-body'); if(nb&&keepSt) nb.scrollTop=keepSt; const nq=d.querySelector('[data-q]'); if(nq&&kv.q){ nq.value=kv.q; } const nc=d.querySelector('.pbg-cin input'); if(nc&&kv.c){ nc.value=kv.c; if(kv.fc){ try{ nc.focus({preventScroll:true}); nc.setSelectionRange(kv.c.length,kv.c.length); }catch(e){} } } }
    d.querySelectorAll('[data-pin-me]').forEach(b=>b.onclick=()=>{ if(typeof closeDr==='function') closeDr(); if(window.openMePage) window.openMePage(); });
    const slot=d.querySelector('[data-rk-slot]'); if(slot&&rkh){ rkh.style.display=''; slot.appendChild(rkh); }
    if(TAB==='fr'&&P.prog&&P.prog.fsLoad&&!d._fsq){ d._fsq=1; P.prog.fsLoad().then(()=>{ d._fsq=0; }); }
    if(TAB==='quest'&&P.prog&&P.prog.questBind) P.prog.questBind(d);
    d.querySelector('.pbg-x').onclick=closeDr;
    d.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; drawDr(); });
    d.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addFriend(b.dataset.add));
    d.querySelectorAll('[data-nudge]').forEach(b=>b.onclick=()=>{ const o=P.online[b.dataset.nudge]; if(o) nudgeGuest(o); b.disabled=true; b.textContent='Đã mời'; });
    d.querySelectorAll('[data-prof]').forEach(b=>{ if(b.dataset.prof) b.onclick=()=>profile(b.dataset.prof,{name:b.dataset.n,av:b.dataset.a}); });
    d.querySelectorAll('.pbg-row .n').forEach((n,i)=>{});
    d.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>{ ls.set('pbg-hide-'+b.dataset.hide,'1'); drawDr(); hubSide(); });
    d.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>acceptFriend(b.dataset.acc));
    d.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>removeFriend(b.dataset.rm));
    d.querySelectorAll('[data-inv]').forEach(b=>b.onclick=()=>invite(b.dataset.inv));
    const av=d.querySelectorAll('[data-av]'); av.forEach(b=>b.onclick=()=>{ av.forEach(x=>x.classList.remove('on')); b.classList.add('on'); });
    try{ if(P.prog) P.prog.refresh(); }catch(e){}
    const sv=d.querySelector('[data-save]'); if(sv) sv.onclick=()=>{ const nm=d.querySelector('[data-nm]').value.trim().slice(0,18); const a=d.querySelector('[data-av].on'); if(!nm) return toast('Hãy nhập tên'); saveProf({name:nm,nameLower:nm.toLowerCase(),avatar:a?a.dataset.av:(pr.avatar||'👤')}).then(()=>toast('Đã lưu hồ sơ')).catch(e=>toast('Không lưu được: '+esc(e.message))); };
    d.querySelectorAll('[data-out]').forEach(out=>out.onclick=()=>{ logout(); closeDr(); });
    const fd=d.querySelector('[data-find]'); if(fd) fd.onclick=()=>findUser(d.querySelector('[data-q]').value.trim(),d.querySelector('[data-res]'));
    if(TAB==='top') loadTop(d.querySelector('[data-top]'));
    if(TAB==='chat') bindChat(document.getElementById('pbg-chat-dr'));
  }
  const whereLive=o=>!o?'Đang offline':o.pl?'Đang chơi · '+esc(o.game||''):o.code?'Trong phòng · '+esc(o.game||o.code):'Đang online · '+esc(o.game||'sảnh');
  const daHen=o=>!!(P.hen&&P.hen.da(o)), cungPhong=o=>!!(P.room&&P.room.code&&o.gid===P.room.id&&o.code===P.room.code&&(!P.room.rid||o.rid===P.room.rid));
  function inviteBtn(o){ if(cungPhong(o))return ''; if(o.id!==P.myId&&P.dangChoi(o)) return  `<button class="pbg-b hen" data-inv="${esc(o.id)}" ${daHen(o)?'disabled':''}>${daHen(o)?'Đã hẹn':'Hẹn đấu'}</button>`; return P.room&&o.id!==P.myId?`<button class="pbg-b y" data-inv="${esc(o.id)}">Mời chơi</button>`:''; }

  function logout(){ if(NOIDB) ls.set('pbg-out','1'); P._out=1; P.auth.signOut().then(()=>NOIDB?Promise.race([idbForget(),wait(1500)]):null).then(()=>location.reload()).catch(()=>{ P._out=0; lsDel('pbg-out'); toast('Chưa đăng xuất được, thử lại nhé'); }); }
  P.logout=logout;

  /* ---------- Firestore: hồ sơ, bạn bè, thành tích ---------- */
  const uref=uid=>P.db.collection('users').doc(uid);
  function saveProf(o){ if(!P.user) return Promise.resolve(); if(!P.own()) return Promise.reject(new Error('hồ sơ chưa tải xong, đợi vài giây rồi thử lại')); P.prof=Object.assign(P.prof||{},o); if(o.name) ls.set('bg-name',o.name); publish(); fab(); return uref(P.user.uid).set(o,{merge:true}); }
  function myCard(){ return {name:(P.prof&&P.prof.name)||'Người chơi', av:(P.prof&&P.prof.avatar)||'👤'}; }
  function addFriend(uid){ if(!P.user||uid===P.user.uid) return; const o=Object.values(P.online).find(x=>x.uid===uid)||seenAll()[uid]||{}; const f=P.friends[uid];
    if(f&&f.status==='incoming') return acceptFriend(uid);
    const me=myCard(), at=Date.now();
    Promise.all([uref(uid).collection('friends').doc(P.user.uid).set({status:'incoming',name:me.name,av:me.av,at}),uref(P.user.uid).collection('friends').doc(uid).set({status:'outgoing',name:o.name||'Người chơi',av:o.av||'👤',at})])
      .then(()=>{ send(uid,{t:'freq'}); toast('Đã gửi lời mời kết bạn'); }).catch(e=>toast('Không gửi được: '+e.message)); }
  function acceptFriend(uid){ const f=P.friends[uid]||{}; const me=myCard();
    Promise.all([uref(P.user.uid).collection('friends').doc(uid).set({status:'friend',name:f.name||'Người chơi',av:f.av||'👤',at:Date.now()},{merge:true}),uref(uid).collection('friends').doc(P.user.uid).set({status:'friend',name:me.name,av:me.av,at:Date.now()})])
      .then(()=>{ send(uid,{t:'facc'}); toast('Đã thành bạn bè với '+esc(f.name||'')); }); }
  function removeFriend(uid){ Promise.all([uref(P.user.uid).collection('friends').doc(uid).delete(),uref(uid).collection('friends').doc(P.user.uid).delete()]).catch(()=>{}); }
  function findUser(q,box){ if(!q) return; box.innerHTML='<div class="pbg-empty">Đang tìm…</div>'; const ql=q.toLowerCase();
    uref('x').parent.where('nameLower','>=',ql).where('nameLower','<=',ql+'').limit(10).get().then(s=>{ const L=s.docs.filter(d=>d.id!==P.user.uid);
      box.innerHTML=L.length?L.map(d=>{ const v=d.data(), f=P.friends[d.id]; return `<div class="pbg-row">${avHTML(v.avatar,'sm')}<div class="i"><div class="n">${esc(v.name)}</div></div>${f?`<span class="pbg-sub">${f.status==='friend'?'Bạn bè':f.status==='outgoing'?'Đã gửi':'Chờ bạn đồng ý'}</span>`:`<button class="pbg-b" data-add2="${d.id}" data-n="${esc(v.name)}" data-a="${esc(v.avatar||'')}">Kết bạn</button>`}</div>`; }).join(''):'<div class="pbg-empty">Không tìm thấy ai tên như vậy.</div>';
      box.querySelectorAll('[data-add2]').forEach(b=>b.onclick=()=>{ const me=myCard(), at=Date.now(), uid=b.dataset.add2;
        Promise.all([uref(uid).collection('friends').doc(P.user.uid).set({status:'incoming',name:me.name,av:me.av,at}),uref(P.user.uid).collection('friends').doc(uid).set({status:'outgoing',name:b.dataset.n,av:b.dataset.a||'👤',at})]).then(()=>{ send(uid,{t:'freq'}); toast('Đã gửi lời mời kết bạn'); b.disabled=true; b.textContent='Đã gửi'; }); }); })
      .catch(e=>box.innerHTML='<div class="pbg-empty">Lỗi tìm kiếm: '+esc(e.message)+'</div>'); }
  function loadTop(box){ if(!box) return; if(P._topH){ box.className=''; box.innerHTML=P._topH; if(Date.now()-(P._topAt||0)<60000) return; }
    uref('x').parent.orderBy('prog.rp','desc').limit(30).get().then(s=>{ const h=s.docs.length?s.docs.map((d,i)=>{ const v=d.data(), st=v.stats||{}, T=P.prog&&P.prog.badgeOf(v.prog);
        return `<div class="pbg-row hs-r">${P.nutHS(d.id,v.name,v.avatar)}<b class="pbg-rkno ${i<3?'t':''}">${i+1}</b>${avHTML(v.avatar,'sm')}<div class="i"><div class="n">${esc(v.name)}${P.user&&d.id===P.user.uid?' (bạn)':''}</div><div class="s">${T?`<span class="pbg-rc"><img src="${T.badge}" alt="">${esc(T.full)}</span> · ${esc(P.prog.lpText(T))}`:`Thắng ${st.wins||0}`}</div></div><span class="pbg-rt" title="Đã chơi ${Math.floor((st.minutes||0)/60)} giờ ${(st.minutes||0)%60} phút">${st.games||0} ván</span></div>`; }).join(''):'<div class="pbg-empty">Chưa có ai trên bảng xếp hạng.</div>';
      P._topH=h; P._topAt=Date.now(); const cur=document.querySelector('#pbg-dr [data-top]'); if(cur&&cur.innerHTML!==h){ cur.className=''; cur.innerHTML=h; } }).catch(e=>{ if(!P._topH) box.textContent='Không tải được: '+e.message; }); }
  function addStats(o){ if(!P.user) return; const inc=firebase.firestore.FieldValue.increment, u={stats:{}};
    if(o.games) u.stats.games=inc(o.games); if(o.wins) u.stats.wins=inc(o.wins); if(o.minutes) u.stats.minutes=inc(o.minutes);
    if(o.game){ u.byGame={}; u.byGame[o.game]={title:o.title||o.game,games:inc(o.games||0),wins:inc(o.wins||0)}; }
    uref(P.user.uid).set(u,{merge:true}).catch(()=>{});
    if(!P.own()) return; const s=(P.prof.stats=P.prof.stats||{}); s.games=(s.games||0)+(o.games||0); s.wins=(s.wins||0)+(o.wins||0); s.minutes=(s.minutes||0)+(o.minutes||0);
    if(o.game){ const b=(P.prof.byGame=P.prof.byGame||{}); const g=b[o.game]=b[o.game]||{title:o.title,games:0,wins:0}; g.games+=o.games||0; g.wins+=o.wins||0; } }

  /* ---------- online qua MQTT ---------- */
  /* ---------- ĐANG CHƠI ----------
     P.van: ván trên trang này. 2 = với người thật, 1 = chỉ với máy, 0 = không ở trong ván (phòng chờ, đang xem, hết ván).
     P.vanCong: số báo cho mọi người (pl trong tin online). Xuống thì chờ 2,5 giây, vì đổi chủ phòng hay nối lại có lúc mất ván trong chốc lát.
     pbg-van trong máy: để tab khác của cùng tài khoản biết, và để tải lại trang giữa ván không bị coi là đã chơi xong. */
  P.van=0; P.vanCong=0; P.vanBiet=false; const VTAB=Math.random().toString(36).slice(2); let vT=null;
  const vanDoc=()=>{ try{ return JSON.parse(ls.get('pbg-van')||'null')||{}; }catch(e){ return {}; } };
  const vanGhi=dong=>{ const m=vanDoc(); if(P.vanCong||m.tab===VTAB) ls.set('pbg-van',JSON.stringify({n:P.vanCong,t:Date.now(),id:P.gameId||'',title:P.gameTitle||'',tab:VTAB,dong:dong?1:0,ai:P.myId})); };
  const vanHa=()=>{ vT=null; if(P.vanCong===P.van) return; P.vanCong=P.van; vanGhi(); publish(); try{ window.dispatchEvent(new Event('pbg-van')); }catch(e){} };
  P.setVan=function(n){ n=+n||0; if(n===P.van&&P.vanBiet) return; if(n===P.van&&!n&&P.vanCong) return; /* vừa tải lại trang giữa ván, chưa vào lại */ P.vanBiet=true; P.van=n; clearTimeout(vT); vT=null;
    if(n>P.vanCong) vanHa(); else if(n<P.vanCong) vT=setTimeout(vanHa,2500); };
  /* ván của tài khoản này ở tab khác (tab đó còn sống thì cứ 20 giây ghi một lần) */
  const vanKhac=()=>{ const m=vanDoc(); return m.n&&!m.dong&&m.tab!==VTAB&&m.ai===P.myId&&Date.now()-m.t<90000?m:null; };
  /* ván của tài khoản này ở MÁY khác (chơi trên điện thoại, máy tính vẫn mở trang chủ): hai máy cùng ghi một dòng online, máy rảnh không được xoá chữ "đang chơi" của máy kia */
  let vanMay=null, vanNhac=0;
  const vanNghe=o=>{ if(!o||!o.tb||o.tb===VTAB||o.kh) return; if(o.pl) vanMay={n:o.pl,title:o.game,id:o.gid,tab:o.tb,t:Date.now()}; else { if(vanMay&&vanMay.tab===o.tb) vanMay=null; if(P.vanCong===2&&Date.now()-vanNhac>3000){ vanNhac=Date.now(); setTimeout(publish,200); } } };
  P.vanTT=()=>{ const k=vanKhac()||(vanMay&&Date.now()-vanMay.t<130000?vanMay:null); return k&&k.n>P.vanCong?{n:k.n,title:k.title,id:k.id,khac:1}:{n:P.vanCong,title:P.gameTitle,id:P.gameId}; };
  P.dangVan=()=>P.vanTT().n;
  /* người o (trong danh sách online) có đang chơi với người thật không. Máy họ còn bản cũ, chưa có pl: đang ở trong phòng thì coi như đang chơi cho chắc */
  P.dangChoi=o=>!!o&&(o.pl===2||(o.pl===undefined&&!o.wt&&/· phòng /.test(o.game||'')));
  setInterval(()=>{ if(P.vanCong) vanGhi(); },20000);
  addEventListener('pagehide',()=>vanGhi(1)); addEventListener('pageshow',e=>{ if(e.persisted&&P.vanCong) vanGhi(); });
  /* cách tính từ trạng thái ván mà bàn chơi báo lên */
  function vanTu(o){ const S=o.S; if(!S||!(o.ME>=0)||o.mode==='watcher'||S.over===true||S.phase==='over'||S.step==='over'||(o.id==='phom'&&S.phase==='result')) return 0;
    const luot=/^(poker|xi-dach|ba-cay|bau-cua|lieng|xi-to|xoc-dia)$/.test(o.id||''); /* chơi nhiều lượt liền, hết lượt chưa phải hết ván */
    const w=S.winner; if(!luot&&w!=null&&w!==false&&w!==-1&&(typeof w!=='number'||w>=0)) return 0;
    return o.mode!=='local'&&(S.seats||[]).some((p,i)=>i!==o.ME&&p&&!p.bot)?2:1; }
  function presence(){ const V={title:P.gameTitle,id:P.gameId,n:P.vanCong}; const me=P.user?myCard():{name:ls.get('bg-name')||'Khách',av:'👤'};
    return JSON.stringify({id:P.myId,uid:P.user?P.user.uid:null,guest:!P.user,name:me.name,av:me.av,rp:(P.user&&P.prog&&P.prog.G?(+(P.prog.G()||{}).rp||0):null),since:P.since,code:P.room?.code,rid:P.room?.rid,game:V.title||null,gid:V.id||null,pl:V.n,kh:V.khac,tb:VTAB,xm:P.xemMa||undefined,wt:/· đang xem$/.test(V.title||'')?1:undefined,ts:Date.now()}); }
  /* ván đang chơi mà người chơi cho xem (core/xem.js đặt mã): hiện chữ Xem ngay cạnh tên game */
  P.setXem=ma=>{ if((P.xemMa||null)===(ma||null)) return; P.xemMa=ma||null; publish(); };
  const xemA=o=>o&&o.game&&/^[A-Z0-9]{4,6}$/.test(o.xm||'')&&/^[a-z0-9-]{2,30}$/.test(o.gid||'')&&o.id!==P.myId?` · <a class="pbg-xemv" href="${BASE}../games/${o.gid}/#s-${o.xm}">Xem</a>`:'';
  let links=[], generation=0;
  const sessions=new Map(), seenInv=new Map(), TTL=95000, VANG=20000;
  /* ĐỒNG HỒ LỆCH: o.ts là giờ máy người gửi. Hạn online tính theo lúc MÁY MÌNH nhận tin (rx); lech = giờ máy mình trừ giờ máy họ, để đọc đúng hạn lời mời của họ */
  const luc=o=>o.rx||o.ts, lech=new Map();
  const channel=()=>TP+'on/'+P.myId+'~'+VTAB;
  function publish(){
    if(!P.authKnown&&!P.fbFail)return;
    const payload=presence();
    for(const c of links) if(c.connected)c.publish(channel(),payload,{retain:true,qos:0});
  }
  P.syncRoom=(room,title,n)=>{
    const changed=JSON.stringify(P.room)!==JSON.stringify(room)||P.gameTitle!==title;
    if(room)P.gameId=room.id; P.room=room; P.gameTitle=title; P.setVan(n);
    if(changed)publish();
  };
  function selectLive(id){
    let best=null; const tabs=new Map();
    for(const o of sessions.values()){
      if(o.id!==id||Date.now()-(o.rx||o.ts)>TTL)continue;
      const key=o.tb||'legacy', prev=tabs.get(key);
      if(!prev||o.ts>prev.ts)tabs.set(key,o);
    }
    for(const o of tabs.values()){
      const score=x=>x.pl===2?3:x.pl?2:x.code?1:0;
      if(!best||score(o)>score(best)||score(o)===score(best)&&(o.rx||o.ts)>(best.rx||best.ts))best=o;
    }
    return best;
  }
  function reconcile(id){
    const o=selectLive(id),old=P.online[id];
    if(o)P.online[id]=o; else delete P.online[id];
    if(o!==old){fab();drawDr();}
  }
  function cleanup(){
    const ids=new Set();
    for(const [key,o] of sessions)if(Date.now()-luc(o)>TTL){sessions.delete(key);ids.add(o.id)}
    ids.forEach(reconcile);
    for(const [key,until] of seenInv)if(Date.now()>until)seenInv.delete(key);
  }
  function inviteURL(m){
    const u=new URL('../games/'+m.gid+'/',BASE);
    const q=new URLSearchParams({iv:m.iid,exp:m.expires,rid:m.rid||'',to:m.to});
    u.search=q.toString();u.hash='p-'+m.code;return u.href;
  }
  function validateInvite(m){
    if(!m.from||m.from===P.myId||m.fuid&&m.fuid!==m.from)return false;
    if(!m.iid){
      const u=new URL(m.link,location.href);
      if(u.origin!==location.origin)return false;
      const g=u.pathname.match(/\/games\/([a-z0-9-]+)\/(?:index.html)?$/),v=u.hash.match(/^#([a-z0-9-]+)-([A-Z0-9]{4,6})$/);
      if(!v||v[2]!==m.code||!(g?v[1]==='p':/\/v\/?$/.test(u.pathname)))return false;
      Object.assign(m,{gid:g?g[1]:v[1],iid:'old-'+m.code+'-'+m.from,to:P.myId,sent:Date.now(),expires:Date.now()+60000,mode:'online'});
    }
    { const d=lech.get(String(m.iid).split('-')[0]); if(d&&Number.isFinite(m.sent)&&Number.isFinite(m.expires)){m.sent+=d;m.expires+=d;} }
    if(m.to!==P.myId||m.mode!=='online'||!/^[-a-z0-9]{1,64}$/.test(m.gid)||Object.prototype.hasOwnProperty.call(Object.prototype,m.iid)||!/^[-a-zA-Z0-9_]{1,120}$/.test(m.iid)||!/^\w{0,80}$/.test(m.rid||'')||! /^[A-Z0-9]{4,6}$/.test(m.code))return false;
    if(!Number.isFinite(m.sent)||!Number.isFinite(m.expires)||m.sent>Date.now()+30000||m.expires<=Date.now()||m.expires-m.sent>120000||seenInv.has(m.iid))return false;
    seenInv.set(m.iid,m.expires);m.link=inviteURL(m);return true;
  }
  /* Mỗi máy có một "máy chủ chính" (P.mq) và hai máy có thể khác nhau: phải gửi lên MỌI máy chủ đang nối, bên nhận bỏ tin trùng theo mid */
  let midN=0; const daNhan=new Map();
  function trung(m){ if(!m||typeof m.mid!=='string') return false; const t=Date.now(); for(const [k,h] of daNhan) if(t>h) daNhan.delete(k); if(daNhan.has(m.mid)) return true; daNhan.set(m.mid,t+60000); return false; }
  function send(uid,msg){ if(!P.mq) return; msg=Object.assign({},msg,{mid:VTAB+'.'+(++midN)}); msg.from=P.myId; msg.fuid=P.user&&P.user.uid; const me=myCard(); msg.name=me.name; msg.av=me.av; for(const c of links) if(c.connected)c.publish(TP+'u/'+uid,JSON.stringify(msg)); try{ P.push&&P.push.relay(uid,msg); }catch(e){} }
  P.send=send;
  /* Chào bạn bè vừa kết nối xong mà chưa thấy online: máy họ (nếu đang mở) báo có mặt lại ngay, khỏi chờ nhịp 25 giây. Mỗi người một lần cho mỗi lần kết nối */
  const daChao=new Set(); let chaoT=0, chaoLai=0;
  function chao(ids){ if(!P.user) return; (ids||Object.keys(P.friends).filter(u=>P.friends[u]&&P.friends[u].status==='friend')).slice(0,60).forEach(u=>{ if(u===P.myId||P.online[u]||daChao.has(u)) return; daChao.add(u); send(u,{t:'chao'}); }); }
  const chaoSau=ms=>{ clearTimeout(chaoT); chaoT=setTimeout(()=>{ if(P.mq&&P.mq.connected) chao(); },ms); };
  function henDau(o){ if(P.hen){ P.hen.gui(o); return P.user?'hen':false; } toast('Đang tải, bạn bấm lại sau vài giây nhé.'); return false; }
  P.invite=id=>invite(id);
  function invite(id){ const o=P.online[id]; if(!o||o.id===P.myId||cungPhong(o)) return false; if(P.dangChoi(o)) return henDau(o); if(!P.room) return false; const tgt=o.uid||o.id; if(!P.mq?.connected||!P.room.id)return toast('Đang nối lại, hãy thử lại.');
    const sent=Date.now(),m={t:'inv',title:P.room.title,gid:P.room.id,code:P.room.code,rid:P.room.rid,to:tgt,mode:'online',iid:VTAB+'-'+sent,sent,expires:sent+120000};
    m.link=inviteURL(m);send(tgt,m); toast('Đã mời '+esc(o.name)+' vào phòng '+esc(P.room.code)); return 'invite'; }
  function mqttStart(){
    if(links.length)return;
    const epoch=++generation;
    function go(){
      if(epoch!==generation)return;
      const topic=channel();
      function primary(){
        const c=links.find(x=>x.connected);
        if(!c||P.mq===c&&c._active)return;
        P.mq=c;c._active=true;
        c.subscribe(TP+'chat');c.subscribe(TP+'chathist');
        try{P.onMq&&P.onMq(c)}catch(e){}
      }
      BROKERS.forEach((url,i)=>{
        if(!window.mqtt?.connect)return;
        const c=mqtt.connect(url,{clientId:'pbg_'+VTAB+i+'_'+epoch,clean:true,keepalive:30,reconnectPeriod:5000,connectTimeout:8000,
          will:{topic,payload:'',retain:true,qos:0}});
        c._dang=1;c.on('reconnect',()=>{c._dang=1});   /* đang nối dở */
        links.push(c);if(!P.mq)P.mq=c;
        c.on('connect',()=>{ c._dang=0;
          if(epoch!==generation){try{c.end(true)}catch(e){}return}   /* đã đổi tài khoản lúc đường này còn nối dở: đóng hẳn, không để thành kết nối trùng */
          c.subscribe(TP+'on/+');c.subscribe(TP+'u/'+P.myId);
          primary();publish();daChao.clear();chaoSau(1500);setTimeout(()=>{if(epoch===generation)P.firstSync=false},3500);
        });
        c.on('close',()=>{c._dang=0;c._active=false;if(epoch===generation)primary()});
        c.on('error',()=>{});
        c.on('message',(t,b,pk)=>{
          if(epoch!==generation)return;
          const m=b.toString();
          if(t===channel()&&m)c._echo=Date.now();
          if(t===TP+'u/'+P.myId){
            /* tin riêng nhận từ máy chủ nào cũng được; tin của bản cũ (không có mid) gửi lên một máy chủ nên không bị lặp */
            let d;try{d=JSON.parse(m)}catch(e){return}
            if(trung(d))return;
            if(d&&d.t==='chao'){if(Date.now()-chaoLai>2000){chaoLai=Date.now();publish()}return}
          }else if(c!==P.mq&&!t.startsWith(TP+'on/'))return;
          onMsg(t,m,i,pk);
        });
      });
      if(P._iv)return;
      P._iv=setInterval(()=>{cleanup();publish()},25000);
      addEventListener('pagehide',e=>{if(!e.persisted)for(const c of links)if(c.connected)c.publish(channel(),'',{retain:true})});
      const sync=()=>{if(document.hidden)return;cleanup();for(const c of links)if(c.connected)c.subscribe(TP+'on/+');else if(!c._dang)try{c.reconnect()}catch(e){} /* đang nối dở mà nối thêm thì thành hai đường trùng nhau, trên Safari mất kết nối chập chờn */ publish()};
      document.addEventListener('visibilitychange',sync);addEventListener('online',sync);addEventListener('pageshow',sync);
    }
    if(window.mqtt)go();else load('https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js').then(go).catch(()=>{});
  }
  function onMsg(t,m,source,pk){
    try{ if(P.msgrMsg&&P.msgrMsg(t,m)) return; }catch(e){ console.warn(e); }
    if(t===TP+'chat'||t===TP+'chathist'){ let d; try{ d=JSON.parse(m); }catch(e){ return; } let ch=false; (Array.isArray(d)?d:[d]).forEach(x=>{ if(addChat(x,t===TP+'chat')) ch=true; }); if(ch) drawChat(); return; }
    if(t.startsWith(TP+'on/')){
      const key=source+':'+t,[id,tab]=t.slice((TP+'on/').length).split('~');
      if(!id||Object.prototype.hasOwnProperty.call(Object.prototype,id))return;
      /* mất kết nối hoặc đổi trang: còn tab khác thì đổi ngay, không còn thì chờ VANG giây (đang tải trang game, vừa chuyển app) rồi mới coi là offline */
      if(!m){if(sessions.delete(key)){if(selectLive(id))reconcile(id);else setTimeout(()=>reconcile(id),VANG)}return}
      let o;try{o=JSON.parse(m)}catch(e){return}
      if(!o||o.id!==id||tab&&o.tb!==tab||o.uid&&o.uid!==id||!Number.isFinite(o.ts))return;
      const now=Date.now(),moi=!!pk&&pk.retain===false;   /* tin vừa phát: chắc chắn đang online, dù đồng hồ máy họ lệch. Tin máy chủ giữ sẵn thì soi tuổi như cũ */
      if(!moi&&(now-o.ts>TTL||o.ts>now+30000)||sessions.get(key)?.ts>o.ts)return;
      o.rx=moi?now:Math.min(now,o.ts);
      if(moi&&o.tb){const d=now-o.ts,cu=lech.get(o.tb);if(cu===undefined||Math.abs(d)<Math.abs(cu))lech.set(o.tb,Math.abs(d)<5000?0:d);if(lech.size>400)lech.delete(lech.keys().next().value)}
      if(id===P.myId){P._echo=Date.now();vanNghe(o)}
      sessions.set(key,o);o=selectLive(id);
      if(!o)return;
      const prev=P.online[id];
      if(prev&&['id','uid','tb','name','av','game','gid','code','rid','pl','rp','xm','wt'].every(k=>prev[k]===o[k])){P.online[id]=o;return}
      const isNew=!P.online[id]; P.online[id]=o; rememberSeen(o);
      if(isNew&&!P.firstSync&&id!==P.myId&&!(o.uid&&P.user&&o.uid===P.user.uid)){ const fr=o.uid&&P.friends[o.uid]&&P.friends[o.uid].status==='friend'; const where=o.game?esc(o.game):'web';
        if(fr) note({av:o.av,uid:o.uid,oid:id,html:`Bạn bè <b>${esc(o.name)}</b> vừa online ở ${where}. Rủ làm 1 ván không?`,k:'on',btn:{t:'Rủ chơi',a:'poke'}});
        else if(o.uid&&P.user&&!P.friends[o.uid]) note({av:o.av,uid:o.uid,oid:id,html:`<b>${esc(o.name)}</b> vừa vào ${where}. Kết bạn để rủ nhau chơi nhé!`,k:'on',btn:{t:'Kết bạn',a:'add'}});
        else note({av:o.av,uid:o.uid,html:`<b>${esc(o.name)}</b> vừa vào ${where}`,k:'on'}); }
      fab(); drawDr(); return; }
    let msg; try{ msg=JSON.parse(m); }catch(e){ return; }
    if(msg?.t==='inv'){try{if(t!==TP+'u/'+P.myId||!validateInvite(msg))return}catch(e){return} if(msg.from&&!P.online[msg.from])chao([msg.from]);}
    if(/^hen/.test(msg.t)||msg.t==='inv'&&P.dangVan()>=2){ if(P.hen) P.hen.onMsg(msg); else (P.henQ=P.henQ||[]).push(msg); }
    else if(msg.t==='inv'){ note({av:msg.av,html:`<b>${esc(msg.name)}</b> mời bạn chơi <b>${esc(msg.title||'')}</b> (phòng ${esc(msg.code||'')})`,link:msg.link,k:'inv'}); toast(`${avHTML(msg.av,'sm')} <span><b>${esc(msg.name)}</b> mời bạn chơi <b>${esc(msg.title||'')}</b> (phòng ${esc(msg.code||'')})</span>`,20000,[{t:'Vào chơi',cls:'g',f:()=>{ P.go(msg.link); }},{t:'Để sau'}]); }
    else if(msg.t==='freq'){ note({av:msg.av,html:`<b>${esc(msg.name)}</b> gửi lời mời kết bạn`,k:'fr'}); toast(`${avHTML(msg.av,'sm')} <span><b>${esc(msg.name)}</b> gửi lời mời kết bạn</span>`,10000,[{t:'Đồng ý',cls:'g',f:()=>acceptFriend(msg.fuid)},{t:'Xem',f:()=>openDr('fr')}]); }
    else if(msg.t==='nudge'){ if(P.user){ if(msg.fuid&&!P.friends[msg.fuid]) addFriend(msg.fuid); return; } let L=[]; try{ L=JSON.parse(ls.get('pbg-nudge')||'[]'); }catch(e){} L.push({fuid:msg.fuid,name:msg.name,av:msg.av}); ls.set('pbg-nudge',JSON.stringify(L.slice(-10)));
      toast(`${avHTML(msg.av,'sm')} <span><b>${esc(msg.name)}</b> muốn kết bạn với bạn — đăng nhập để đồng ý</span>`,20000,[{t:'Đăng nhập',cls:'g',f:()=>openLogin('Đăng nhập xong sẽ tự gửi lời mời kết bạn tới '+msg.name+'.')},{t:'Để sau'}]); }
    else if(msg.t==='poke'){ note({av:msg.av,uid:msg.fuid,oid:msg.from,html:`<b>${esc(msg.name)}</b> rủ bạn chơi 1 ván! Tạo phòng rồi mời lại, hoặc vào phòng của bạn ấy.`,k:'inv',btn:{t:'Chơi ngay',a:'play'}}); toast(`${avHTML(msg.av,'sm')} <span><b>${esc(msg.name)}</b> rủ bạn chơi 1 ván!</span>`,8000,[{t:'Xem',cls:'g',f:()=>openNotes()}]); }
    else if(msg.t==='facc') note({av:msg.av,html:`<b>${esc(msg.name)}</b> đã đồng ý kết bạn`,k:'fr'});
  }




  /* ---------- người dùng gần đây từ tài khoản (không phụ thuộc máy chủ online) ---------- */
  P.recent=[];
  function beat(){ if(!P.own()) return; const o={lastSeen:Date.now(),game:P.gameTitle||null}; if(P.prof.name) o.name=P.prof.name; if(P.prof.avatar) o.avatar=P.prof.avatar; uref(P.user.uid).set(o,{merge:true}).catch(()=>{}); }
  function loadRecent(){ if(!P.user||!P.db) return; uref('x').parent.orderBy('lastSeen','desc').limit(40).get().then(s=>{ P.recent=s.docs.filter(d=>d.id!==P.user.uid).map(d=>{ const v=d.data(); return {uid:d.id,name:v.name||'Người chơi',av:v.avatar||'👤',last:v.lastSeen||0,game:v.game||null}; }); fab(); drawDr(); }).catch(()=>{}); }
  setInterval(()=>{ if(P.user&&!document.hidden){ beat(); loadRecent(); } },90000);
  const liveUid=uid=>Object.values(P.online).some(o=>o.uid===uid);
  /* ---------- mời khách (chưa đăng nhập) kết bạn: họ đăng nhập xong sẽ tự gửi lời mời lại ---------- */
  function nudgeGuest(o){ if(!P.user) return openLogin(); send(o.id,{t:'nudge'}); toast('Đã mời '+esc(o.name)+' đăng nhập để kết bạn'); }
  function applyNudges(){ if(!P.user) return; let L=[]; try{ L=JSON.parse(ls.get('pbg-nudge')||'[]'); }catch(e){} if(!L.length) return; ls.set('pbg-nudge','[]');
    L.forEach(n=>{ if(n.fuid&&n.fuid!==P.user.uid&&!P.friends[n.fuid]){ const me=myCard(), at=Date.now(); Promise.all([uref(n.fuid).collection('friends').doc(P.user.uid).set({status:'incoming',name:me.name,av:me.av,at}),uref(P.user.uid).collection('friends').doc(n.fuid).set({status:'outgoing',name:n.name||'Người chơi',av:n.av||'👤',at})]).then(()=>{ send(n.fuid,{t:'freq'}); toast('Đã gửi lời mời kết bạn tới '+esc(n.name)); }).catch(()=>{}); } }); }


  /* ---------- API cho phòng chờ: quan hệ, kết bạn, hồ sơ, mời ---------- */
  P.rel=uid=>{ const f=P.friends[uid]; return f?f.status:null; };
  P.addFriend=(uid,info)=>{ if(info&&!Object.values(P.online).some(o=>o.uid===uid)&&!seenAll()[uid]) ls.set('pbg-sn:'+uid,JSON.stringify({uid,name:info.name,av:info.av,last:Date.now(),first:Date.now()})); addFriend(uid); };
  P.acceptFriend=uid=>acceptFriend(uid);
  P.renderInvite=function(box){ if(!P.user){ const lh='<div class="mute" style="padding:6px 2px">Đăng nhập để mời bạn bè. <button class="tbtn sm" data-il>Đăng nhập</button></div>'; if(box._ih===lh) return; box._ih=lh; box.innerHTML=lh; box.querySelector('[data-il]').onclick=()=>openLogin(); return; }
    const L=Object.values(P.online).filter(o=>o.id!==P.myId&&!cungPhong(o)); const fr=L.filter(o=>o.uid&&P.rel(o.uid)==='friend'), ot=L.filter(o=>!(o.uid&&P.rel(o.uid)==='friend'));
    const row=(o,isF)=>`<div class="hrow">${avHTML(o.av,'xs')}<b class="pl-n" data-prof="${esc(o.uid||'')}" data-n="${esc(o.name)}" data-a="${esc(o.av||'')}"><span class="pbg-dot"></span>${esc(o.name)}${o.guest?' <small>· khách</small>':''}</b><small>${whereLive(o)}</small>${P.dangChoi(o)?`<button class="tbtn sm pri" data-iv="${esc(o.id)}" data-hen ${daHen(o)?'disabled':''}>${daHen(o)?'Đã hẹn':'Hẹn đấu'}</button>`:`<button class="tbtn sm pri" data-iv="${esc(o.id)}">Mời chơi</button>`}${!isF&&P.user?(o.guest?`<button class="tbtn sm" data-ng="${esc(o.id)}">Mời kết bạn</button>`:P.rel(o.uid)==='outgoing'?'':`<button class="tbtn sm" data-ia="${esc(o.uid)}">+ Kết bạn</button>`):''}</div>`;
    const ih=(fr.length?`<div class="pbg-h2">Bạn bè đang online</div>`+fr.map(o=>row(o,true)).join(''):`<div class="mute" style="padding:6px 2px">Chưa có bạn bè nào đang online.</div>`)+(ot.length?`<div class="pbg-h2">Người khác đang online</div>`+ot.slice(0,20).map(o=>row(o,false)).join(''):'');
    if(box._ih===ih) return; box._ih=ih; box.innerHTML=ih;
    box.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ const result=invite(b.dataset.iv); if(result!=='hen'&&result!=='invite') return; b.disabled=true; b.textContent=result==='hen'?'Đã hẹn':'Đã mời'; });
    box.querySelectorAll('[data-ia]').forEach(b=>b.onclick=()=>{ addFriend(b.dataset.ia); b.disabled=true; b.textContent='Đã gửi'; });
    box.querySelectorAll('[data-ng]').forEach(b=>b.onclick=()=>{ const o=P.online[b.dataset.ng]; if(o) nudgeGuest(o); b.disabled=true; b.textContent='Đã mời'; });
    box.querySelectorAll('[data-prof]').forEach(b=>{ if(b.dataset.prof) b.onclick=()=>profile(b.dataset.prof,{name:b.dataset.n,av:b.dataset.a}); }); };
  /* ---------- trang cá nhân ---------- */
  /* nạp một file của core/ đúng một lần; hỏng thì lần sau nạp lại được */
  const NAP={}; const nap=(f,co)=>co()?Promise.resolve():NAP[f]||(NAP[f]=load(BASE+f).then(()=>{ if(!co()) throw new Error(f); }).catch(e=>{ delete NAP[f]; throw e; }));
  const napVan=()=>nap('van-dau.js?v=1',()=>window.PBG_VAN), napHoSo=()=>nap('ho-so.js?v=1',()=>window.PBG_HOSO);
  P._hs={esc,avHTML,ago,xemA,daHen,cungPhong,invite,liveUid,uref,nap,dongXong:()=>{ if(LOCK&&!P.user) openLogin(); }};
  let hsLan=0;
  function profile(uid,info){ if(!uid) return; if(window.PBG_HOSO) return PBG_HOSO.mo(uid,info);
    const L=$('#pbg-login'), b=L.querySelector('.box'), n=++hsLan, dong=()=>{ hsLan++; L.classList.remove('open'); L.removeAttribute('data-prof'); P._hs.dongXong(); };
    b.innerHTML='<button class="close" type="button" aria-label="Đóng" data-pclose>×</button><div class="pbg-empty">Đang mở hồ sơ…</div>'; b.querySelector('[data-pclose]').onclick=dong; L.setAttribute('data-prof','1'); L.classList.add('open');
    napHoSo().then(()=>{ if(n===hsLan&&L.hasAttribute('data-prof')) PBG_HOSO.mo(uid,info); }).catch(()=>{ if(n===hsLan){ dong(); toast('Mạng yếu, chưa mở được hồ sơ. Bấm lại nhé!'); } }); }
  /* chạm vào người trong bảng xếp hạng: nút thật phủ đúng một dòng, không đổi gì trong dòng đó */
  P.nutHS=(uid,ten,av)=>uid?`<button type="button" class="hs-tap" data-hs="${esc(uid)}" data-n="${esc(ten||'')}" data-a="${esc(av||'')}" aria-label="Xem hồ sơ ${esc(ten||'người chơi')}"></button>`:'';
  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('button.hs-tap'); if(t) profile(t.dataset.hs,{name:t.dataset.n,av:t.dataset.a}); });
  document.addEventListener('click',e=>{ const L=$('#pbg-login'); if(L&&e.target===L&&L.hasAttribute('data-prof')){ const c=L.querySelector('[data-pclose]'); c&&c.click(); } });
  document.addEventListener('keydown',e=>{ const L=$('#pbg-login'); if(e.key==='Escape'&&L&&L.classList.contains('open')&&L.hasAttribute('data-prof')){ const c=L.querySelector('[data-pclose]'); c&&c.click(); } });
  /* link sang phòng khác (thẻ mở phòng trong tin nhắn, chữ Xem) cũng phải hỏi khi đang giữa ván với người thật */
  document.addEventListener('click',e=>{ if(P.van!==2) return; const a=e.target.closest&&e.target.closest('a[data-go],a.pbg-xemv'); if(!a) return; e.preventDefault(); P.go(a.href); },true);
  addEventListener('pbg-hen',()=>{ try{ fab(); drawDr(); }catch(e){} });
  P.profile=profile; P.toast=toast; P.saveProf=saveProf;
  /* ---------- Phòng hẹn giờ: lưu trong users/{uid}.sched (mảng), schedAt = giờ hẹn gần nhất để sảnh tìm ---------- */
  P.sched=(function(){ const S={pub:[],t:0};
    const clean=L=>(Array.isArray(L)?L:[]).filter(x=>x&&x.code&&x.at>Date.now()-3*3600e3&&!x.started).slice(0,6);
    const mine=()=>clean(P.prof&&P.prof.sched);
    function save(L){ if(!P.user) return Promise.reject(new Error('login')); if(!P.own()) return Promise.reject(new Error('hồ sơ chưa tải xong')); L=clean(L); const at=L.length?Math.min(...L.map(x=>x.at)):0; P.prof=Object.assign(P.prof||{},{sched:L,schedAt:at});
      try{ window.dispatchEvent(new Event('pbg-sched')); }catch(e){} return uref(P.user.uid).set({sched:L,schedAt:at},{merge:true}); }
    return {
      mine, mineByCode:c=>mine().find(x=>x.code===c)||null,
      findCode:c=>mine().concat(S.pub).find(x=>x.code===c)||null,
      add:o=>save(mine().filter(x=>x.code!==o.code).concat([{code:o.code,g:o.g,t:String(o.t||'').slice(0,60),at:+o.at,pub:!!o.pub,max:o.max||0,host:(P.prof&&P.prof.name)||'Người chơi',hav:(P.prof&&P.prof.avatar)||null}])),
      remove:c=>save(mine().filter(x=>x.code!==c)),
      started:c=>save(mine().filter(x=>x.code!==c)),
      list(){ if(!P.db||!P.user) return Promise.resolve([]); if(Date.now()-S.t<20000) return Promise.resolve(S.pub);
        return uref('x').parent.where('schedAt','>',Date.now()-3*3600e3).orderBy('schedAt').limit(30).get().then(s=>{ const R=[];
          s.docs.forEach(d=>{ const v=d.data(); clean(v.sched).forEach(x=>{ if(x.pub||d.id===P.user.uid) R.push(Object.assign({},x,{uid:d.id,host:v.name||x.host,hav:v.avatar||x.hav})); }); });
          S.pub=R.sort((a,b)=>a.at-b.at); S.t=Date.now(); return S.pub; }).catch(e=>{ try{ console.warn('sched',e&&e.code); }catch(x){} return S.pub; }); }
    }; })();


  /* ---------- lịch sử ván chơi (lưu máy + tài khoản) ---------- */
  function getHist(){ let L=[]; try{ L=JSON.parse(ls.get('pbg-hist')||'[]'); }catch(e){} const C=(P.prof&&P.prof.history)||[]; const m={}; L.concat(C).forEach(h=>m[h.t]=h); return Object.values(m).sort((a,b)=>b.t-a.t).slice(0,40); }
  function addHistory(h){ let L=[]; try{ L=JSON.parse(ls.get('pbg-hist')||'[]'); }catch(e){} L.unshift(h); ls.set('pbg-hist',JSON.stringify(L.slice(0,40)));
    if(P.own()){ P.prof.history=[h].concat(P.prof.history||[]).slice(0,30); uref(P.user.uid).set({history:P.prof.history},{merge:true}).catch(()=>{}); } drawDr(); }
  /* ---------- bảng tổng kết từng ván: users/{uid}/van/{game}/tran/{giờ} = {t, b}. Mỗi ván thêm đúng 1 lượt ghi. ----------
     Ghi trượt (mất mạng, máy chủ chưa mở phần này) thì thôi: ván vẫn có trong lịch sử, chỉ thiếu bảng chi tiết. */
  function ghiTran(o){ if(!P.own()||!/^[a-z0-9-]{2,40}$/.test(o.id||'')) return; const uid=P.user.uid, toi={name:P.prof.name,av:P.prof.avatar};
    const ghi=()=>{ const b=PBG_VAN.goi(Object.assign({toi},o)); if(b&&P.user&&P.user.uid===uid) uref(uid).collection('van').doc(o.id).collection('tran').doc(String(o.t)).set({t:o.t,b}).catch(()=>{}); };
    if(window.PBG_VAN) return ghi(); try{ o=Object.assign({},o,{S:JSON.parse(JSON.stringify(o.S||null))}); }catch(e){} napVan().then(ghi).catch(()=>{}); }
  /* game không dùng khung bàn chơi chung (Đường Ray) tự báo ván vừa xong. o: {id,title,ME,seats:[{name,av,bot}],win,phut,them:{d,w,x,r,g}} */
  P.ghiVan=o=>{ try{ if(!P.user||!(o.ME>=0)) return; const t=Date.now(), d=(o.them&&o.them.d)||[], w=(o.them&&o.them.w)||[], x=(o.them&&o.them.x)||[], mins=o.phut>0?Math.max(1,Math.round(o.phut)):0;
    addStats({games:1,wins:o.win?1:0,game:o.id,title:o.title,minutes:mins});
    addHistory({t,game:o.id,title:o.title,mode:o.may?'máy':'online',win:!!o.win,rank:x.indexOf(o.ME)+1,n:o.seats.length,mins,pts:d[o.ME]!=null?d[o.ME]:null,opp:o.seats.map((p,i)=>i===o.ME?null:{name:p.name,bot:!!p.bot,pts:d[i]!=null?d[i]:null,win:w.includes(i)}).filter(Boolean)});
    ghiTran({id:o.id,t,ME:o.ME,seats:o.seats,kq:o.win?1:0,phut:mins,them:o.them}); }catch(e){ console.warn(e); } };
  function histHTML(){ const H=getHist(); if(!H.length) return '<div class="pbg-empty">Chưa có ván nào. Chơi xong một ván là lịch sử sẽ hiện ở đây.</div>';
    return H.map(h=>{ const d=new Date(h.t), ds=d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');
      return `<div class="pbg-hi ${h.win?'w':'l'}"><div class="r1"><b>${esc(h.title)}</b><span class="res">${h.win?'Thắng':'Thua'}${h.rank>0&&h.n>2?` · hạng ${h.rank}/${h.n}`:''}</span></div>
        <div class="r2">${ds} · ${h.mins} phút · ${h.mode==='máy'?'chơi với máy':'online'}${h.pts!=null?` · <b>${h.pts} điểm</b>`:''}</div>
        <div class="r3">Với: ${(h.opp||[]).map(o=>`${esc(o.name)}${o.bot?'':''}${o.pts!=null?` (${o.pts})`:''}${o.win?'':''}`).join(', ')||'—'}</div></div>`; }).join(''); }

  /* ---------- gợi ý kết bạn: nhớ những người đã gặp online ---------- */
  function seenAll(){ const S={}; try{ for(let k=0;k<localStorage.length;k++){ const key=localStorage.key(k); if(key&&key.startsWith('pbg-sn:')){ try{ const v=JSON.parse(localStorage.getItem(key)); if(v&&v.uid) S[v.uid]=v; }catch(e){} } } }catch(e){} return S; }
  function rememberSeen(o){ if(!o||!o.uid||o.guest||(P.user&&o.uid===P.user.uid)) return; let old=null; try{ old=JSON.parse(ls.get('pbg-sn:'+o.uid)||'null'); }catch(e){}
    ls.set('pbg-sn:'+o.uid,JSON.stringify({uid:o.uid,name:o.name,av:o.av,last:Date.now(),first:(old&&old.first)||Date.now()}));
    const S=seenAll(), k=Object.keys(S); if(k.length>60) k.sort((a,b)=>S[a].last-S[b].last).slice(0,k.length-60).forEach(x=>{ try{ localStorage.removeItem('pbg-sn:'+x); }catch(e){} }); }
  function suggests(){ const S=seenAll(); (P.recent||[]).forEach(r=>{ if(!S[r.uid]||S[r.uid].last<r.last) S[r.uid]={uid:r.uid,name:r.name,av:r.av,last:r.last}; }); return Object.values(S).filter(x=>!(P.user&&x.uid===P.user.uid)&&!P.friends[x.uid]&&!(ls.get('pbg-hide-'+x.uid))).sort((a,b)=>b.last-a.last).slice(0,15); }
  function onAgo(d){ const m=Math.floor(d/60000); return m<1?'vừa online':'online '+(m<60?m+' phút':m<1440?Math.floor(m/60)+' giờ':Math.floor(m/1440)+' ngày')+' trước'; }
  function sugHTML(){ const L=suggests(); if(!P.user) return ''; if(!L.length) return ''; const on=liveUid;
    return `<div class="pbg-h2 pbg-h">Gợi ý kết bạn</div>`+L.map(x=>`<div class="hrow pbg-row">${avHTML(x.av,'xs')}<div class="i sgi"><b class="n pl-n" data-prof="${esc(x.uid)}" data-n="${esc(x.name)}" data-a="${esc(x.av||'')}">${esc(x.name)||'Người chơi'}</b><div class="s"><span class="pbg-dot ${on(x.uid)?'':'off'}"></span>${on(x.uid)?'đang online':onAgo(Date.now()-x.last)}</div></div><button class="pbg-b" data-add="${esc(x.uid)}" data-n="${esc(x.name)}" data-a="${esc(x.av||'')}">+ Kết bạn</button><button class="pbg-b" data-hide="${esc(x.uid)}" title="Ẩn gợi ý">✕</button></div>`).join(''); }

  /* ---------- trò chuyện chung (MQTT: tin trực tiếp + 1 tin giữ lại chứa 40 tin gần nhất) ---------- */
  P.chat=[]; P.unread=0; const seenC=new Set();
  try{ JSON.parse(ls.get('pbg-chat')||'[]').forEach(m=>{ if(!seenC.has(m.id)){ seenC.add(m.id); P.chat.push(m); } }); }catch(e){}
  function addChat(m,live){ if(!m||!m.id||seenC.has(m.id)||typeof m.text!=='string') return false; seenC.add(m.id); P.chat.push(m); P.chat.sort((a,b)=>a.t-b.t); if(P.chat.length>80) P.chat=P.chat.slice(-80); ls.set('pbg-chat',JSON.stringify(P.chat.slice(-40)));
    if(live&&m.mine!==true&&!(P.user&&m.uid===P.user.uid)){ const open=$('#pbg-dr').classList.contains('open')&&TAB==='chat'; if(!open){ P.unread++; } } return true; }
  function sendChat(text){ text=String(text||'').trim().slice(0,200); if(!text||!P.mq) return; if(!P.user){ openLogin('Đăng nhập để trò chuyện cùng mọi người.'); return; }
    const me=myCard(), m={id:P.user.uid.slice(0,6)+Date.now().toString(36)+Math.random().toString(36).slice(2,5),uid:P.user.uid,name:me.name,av:me.av,t:Date.now(),text};
    addChat(m,false); P.mq.publish(TP+'chat',JSON.stringify(m)); P.mq.publish(TP+'chathist',JSON.stringify(P.chat.slice(-40)),{retain:true}); drawChat(); }
  function chatHTML(){ return P.chat.length?P.chat.slice(-60).map(m=>{ const me=P.user&&m.uid===P.user.uid, tm=new Date(m.t); return `<div class="pbg-msg ${me?'me':''}">${avHTML(m.av,'xs')}<div class="bb"><div class="nm">${esc(m.name)} <i>${tm.getHours()}:${String(tm.getMinutes()).padStart(2,'0')}</i></div><div class="tx">${esc(m.text)}</div></div></div>`; }).join(''):`<div class="pbg-empty" style="text-align:center">Sảnh đang yên tĩnh. Gửi một lời chào để rủ mọi người vào chơi nhé!${P.user?`<div class="pbg-greet">${['Chào mọi người 👋','Có ai làm một ván không?','Phòng mình còn chỗ, vào chơi nhé!'].map(t=>`<button type="button" data-greet="${t}">${t}</button>`).join('')}</div>`:''}</div>`; }
  function chatBox(id){ return `<div class="pbg-chat" id="${id}"><div class="pbg-msgs">${chatHTML()}</div><form class="pbg-cin"><input maxlength="200" placeholder="${P.user?'Nhập tin nhắn…':'Đăng nhập để trò chuyện'}" ${P.user?'':'readonly'}><button class="pbg-b g">Gửi</button></form></div>`; }
  function bindChat(root){ if(!root) return; const f=root.querySelector('.pbg-cin'), inp=f.querySelector('input'); const ms=root.querySelector('.pbg-msgs'); ms.scrollTop=ms.scrollHeight;
    inp.onfocus=()=>{ if(!P.user) openLogin('Đăng nhập để trò chuyện cùng mọi người.'); };
    f.onsubmit=e=>{ e.preventDefault(); const v=inp.value; inp.value=''; sendChat(v); setTimeout(()=>{ const i=document.querySelector('#'+root.id+' .pbg-cin input'); i&&i.focus(); },30); }; }
  function drawChat(){ const keep=id=>{ const r=document.getElementById(id); if(!r) return; const inp=r.querySelector('input'), v=inp?inp.value:'', foc=document.activeElement===inp; r.outerHTML=chatBox(id); const n=document.getElementById(id); bindChat(n); if(v){ n.querySelector('input').value=v; } if(foc) n.querySelector('input').focus(); };
    keep('pbg-chat-hub'); if($('#pbg-dr').classList.contains('open')&&TAB==='chat'){ P.unread=0; keep('pbg-chat-dr'); } fab(); hubSide(); }
  P.sendChat=sendChat; P.esc=esc; P.avHTML=avHTML; P.myCard=myCard; P.TP=TP; P.openLogin=(m,k)=>openLogin(m,k); P.findUsers=(q)=>{ const ql=String(q||'').toLowerCase(); return uref('x').parent.where('nameLower','>=',ql).where('nameLower','<=',ql+'\uf8ff').limit(10).get().then(s=>s.docs.filter(d=>!P.user||d.id!==P.user.uid).map(d=>({uid:d.id,name:d.data().name,av:d.data().avatar}))); }; P.isOn=uid=>Object.values(P.online).some(o=>o.uid===uid); P.closeDr=()=>closeDr();


  /* ---------- trang chủ: khung Bạn bè + Trò chuyện + nút trên thanh đầu ---------- */
  /* danh sách người khác đang online — MỘT nguồn dùng chung cho mọi khối trên trang (cột phải, Bạn bè & Online, số liệu) */
  function onlineOthers(){ const others=Object.values(P.online||{}).filter(o=>o.id!==P.myId).sort((a,b)=>a.since-b.since);

    const seen=new Set(); return others.filter(o=>{ const k=o.uid||o.id; if(seen.has(k)) return false; seen.add(k); return true; }); }
  P.onlineOthers=onlineOthers;
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-greet]'); if(!b) return; const box=b.closest('.pbg-chat'); const i=box&&box.querySelector('.pbg-cin input'); if(i){ i.value=b.dataset.greet; i.focus(); } });
  function hubSide(){ const side=document.querySelector('aside.side#rooms'); if(!side) return;
    let fp=document.getElementById('pbg-hub-fr'); if(!fp){ fp=document.createElement('div'); fp.className='pane glass'; fp.id='pbg-hub-fr'; side.appendChild(fp);
      const cp=document.createElement('div'); cp.className='pane glass'; cp.id='pbg-hub-chat'; side.appendChild(cp); cp.innerHTML=`<div class="ph"><h3>Trò chuyện chung</h3><span class="cnt" id="pbg-cc">${P.chat.length}</span></div>`+chatBox('pbg-chat-hub'); bindChat(document.getElementById('pbg-chat-hub'));
      const old=document.getElementById('onlineList'); if(old){ const pane=old.closest('.pane'); if(pane) pane.style.display='none'; } }
    const cc=document.getElementById('pbg-cc'); if(cc) cc.textContent=P.chat.length;
    const F=Object.entries(P.friends), fr=F.filter(([,f])=>f.status==='friend'), inc=F.filter(([,f])=>f.status==='incoming'); const onl=uid=>Object.values(P.online).find(o=>o.uid===uid);
    const others=onlineOthers();
    fp.innerHTML=`<div class="ph"><h3>Bạn bè & Online</h3><span class="cnt" title="Số người đang online, tính cả bạn">${others.length+1} online</span></div>
      ${!P.user?`<div class="pbg-empty" style="color:inherit">Đăng nhập để kết bạn, mời bạn vào phòng và lưu thành tích.</div><button class="pbg-b g" data-hlogin style="width:100%;padding:9px">Đăng nhập / Tạo tài khoản</button>`:''}
      ${inc.length?`<div class="pbg-h2">Lời mời kết bạn</div>`+inc.map(([id,f])=>`<div class="hrow">${avHTML(f.av,'xs')}<b>${esc(f.name)}</b><button class="pbg-b g" data-acc="${esc(id)}">Đồng ý</button></div>`).join(''):''}
      ${P.user?`<div class="pbg-h2">Bạn bè (${fr.length})</div>`+(fr.length?fr.map(([id,f])=>{ const o=onl(id); return `<div class="hrow">${avHTML(f.av,'xs')}<b class="pl-n" data-prof="${esc(id)}" data-n="${esc(f.name)}" data-a="${esc(f.av||'')}"><span class="pbg-dot ${o?'':'off'}"></span>${esc(f.name)}</b><small>${whereLive(o)+(o?xemA(o):'')}</small></div>`; }).join(''):'<div class="pbg-empty" style="color:inherit">Chưa có bạn — bấm "Kết bạn" ở người đang online bên dưới.</div>'):''}
      ${sugHTML()}<div class="pbg-h2">Đang online: bạn${others.length?' + '+others.length+' người khác':''}</div>${others.length?others.slice(0,30).map(o=>{ const f=o.uid&&P.friends[o.uid]; return `<div class="hrow">${avHTML(o.av,'xs')}<b class="pl-n" data-prof="${esc(o.uid||'')}" data-n="${esc(o.name)}" data-a="${esc(o.av||'')}"><span class="pbg-dot"></span>${esc(o.name)}${o.guest?' <small>· khách</small>':''}</b><small>${whereLive(o)+xemA(o)}</small>${!P.user?`<button class="pbg-b" data-hlogin>+ Kết bạn</button>`:''}${P.user&&o.guest?`<button class="pbg-b" data-nudge="${esc(o.id)}">Mời kết bạn</button>`:''}${P.user&&!o.guest?(f&&f.status==='friend'?'':f&&f.status==='outgoing'?'<button class="pbg-b" disabled>Đã gửi</button>':f&&f.status==='incoming'?`<button class="pbg-b g" data-acc="${esc(o.uid)}">Đồng ý</button>`:`<button class="pbg-b" data-add="${esc(o.uid)}">+ Kết bạn</button>`):''}</div>`; }).join(''):'<div class="pbg-empty" style="color:inherit">Gửi mã phòng hoặc lời mời để rủ bạn bè vào chơi nhé!</div>'}
      ${P.user?`<button class="pbg-b" data-hfr style="width:100%;margin-top:8px;padding:8px">Tìm bạn theo tên · Xem tất cả</button>`:''}`;
    fp.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addFriend(b.dataset.add));
    fp.querySelectorAll('[data-nudge]').forEach(b=>b.onclick=()=>{ const o=P.online[b.dataset.nudge]; if(o) nudgeGuest(o); b.disabled=true; b.textContent='Đã mời'; });
    fp.querySelectorAll('[data-prof]').forEach(b=>{ if(b.dataset.prof) b.onclick=()=>profile(b.dataset.prof,{name:b.dataset.n,av:b.dataset.a}); });
    fp.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>{ ls.set('pbg-hide-'+b.dataset.hide,'1'); hubSide(); drawDr(); });
    fp.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>acceptFriend(b.dataset.acc));
    fp.querySelectorAll('[data-hlogin]').forEach(hl=>hl.onclick=()=>openLogin());
    const hf=fp.querySelector('[data-hfr]'); if(hf) hf.onclick=()=>openDr('fr');
    const nav=document.querySelector('header .nav'); if(nav&&!document.getElementById('pbg-nav')){ const w=document.createElement('span'); w.id='pbg-nav'; w.innerHTML=`<a href="#" data-n="fr">Bạn bè</a><a href="#" data-n="chat">Trò chuyện<em class="nb"></em></a><a href="#" data-n="app" data-pbg-app class="appb">Tải app</a><a href="#" data-n="me" class="acc"><span>Đăng nhập</span></a>`; nav.appendChild(w);
      appBtns(); w.querySelectorAll('a').forEach(a=>a.onclick=e=>{ e.preventDefault(); const k=a.dataset.n; if(k==='app'){ installApp(); return; } if(!P.user&&k!=='chat'){ openLogin(); return; } if(innerWidth<1100||k==='me'){ openDr(k==='me'?'me':k); } else { const t=document.getElementById(k==='chat'?'pbg-hub-chat':'pbg-hub-fr'); t&&t.scrollIntoView({behavior:'smooth',block:'center'}); } }); }
    const acc=document.querySelector('#pbg-nav .acc span'); if(acc) acc.textContent=P.user?((P.prof&&P.prof.name)||'Tài khoản'):'Đăng nhập';
    const nb=document.querySelector('#pbg-nav .nb'); if(nb){ nb.textContent=P.unread||''; nb.style.display=P.unread?'inline-block':'none'; } }


  /* ---------- tải game thành app (PWA) ---------- */
  const ROOT=BASE.replace(/core\/$/,''); P.ROOT=ROOT;
  try{ if(!document.getElementById('v1-fonts')&&!document.querySelector('link[href*="fonts/fonts.css"]')){ const lk=document.createElement('link'); lk.id='v1-fonts'; lk.rel='stylesheet'; lk.href=ROOT+'fonts/fonts.css'; document.head.appendChild(lk); } }catch(e){}
  let deferredInstall=null;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
  const appEv=()=>{ try{ dispatchEvent(new Event('pbg-app')); }catch(e){} };
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredInstall=e; appBtns(); appEv(); });
  P.canInstall=()=>!!deferredInstall;
  addEventListener('appinstalled',()=>{ deferredInstall=null; toast('Đã cài app 1 Ván Board Game! Mở từ biểu tượng ngoài màn hình chính.',6000); appBtns(); });
  function pwaSetup(){ try{ if(!document.querySelector('link[rel=manifest]')){ const l=document.createElement('link'); l.rel='manifest'; l.href=ROOT+'manifest.json'; document.head.appendChild(l); }
      if(!document.querySelector('link[rel=apple-touch-icon]')){ const l=document.createElement('link'); l.rel='apple-touch-icon'; l.href=ROOT+'pwa/apple-icon.png'; document.head.appendChild(l); }
      if(!document.querySelector('meta[name=theme-color]')){ const m=document.createElement('meta'); m.name='theme-color'; m.content='#5e1730'; document.head.appendChild(m); }
      if('serviceWorker' in navigator){
        if(!window.PBGupdate) navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT,updateViaCache:'none'}).catch(()=>{});
        /* Lắng nghe báo "có bản mới" từ sw và hiện toast cho user tải lại */
        let shown=false;
        navigator.serviceWorker.addEventListener('message',ev=>{
          if(!ev||!ev.data||ev.data.t!=='nv'||shown||/\/games\//.test(location.pathname)) return; shown=true;
          toast('Đã có bản mới của 1 Ván Board Game — bấm để tải lại',15000,[{t:'Tải lại',cls:'g',f:()=>location.reload()},{t:'Để sau'}]);
        });
      } }catch(e){} }
  function installApp(){ if(standalone()){ toast('Bạn đang dùng app rồi'); return; }
    if(deferredInstall){ deferredInstall.prompt(); deferredInstall.userChoice.then(c=>{ if(c&&c.outcome==='accepted') toast('Đang cài app…'); deferredInstall=null; appBtns(); appEv(); }); return; }
    const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document), inapp=/FBAN|FBAV|Instagram|Zalo|Line\/|MicroMessenger|TikTok/i.test(ua);
    const b=$('#pbg-login .box');
    b.innerHTML=`<h3>Tải app 1 Ván Board Game</h3>
      ${inapp?`<p><b>Bạn đang mở trong Zalo / Facebook / Messenger.</b> Bấm nút <b>⋮</b> hoặc <b>…</b> góc trên rồi chọn <b>Mở bằng trình duyệt</b> (Chrome / Safari), sau đó bấm lại nút Tải app.</p>`:''}
      ${ios?`<p style="text-align:left">Trên iPhone / iPad (Safari):</p><ol style="text-align:left;margin:4px 0 8px 18px;padding:0;line-height:1.6"><li>Bấm nút <b>Chia sẻ</b> <span style="font-size:18px">⬆️</span> ở thanh dưới</li><li>Kéo xuống chọn <b>Thêm vào MH chính</b></li><li>Bấm <b>Thêm</b> — biểu tượng <b>1 Ván</b> sẽ hiện ngoài màn hình</li></ol>`
          :`<p style="text-align:left">Trên Android (Chrome) hoặc máy tính:</p><ol style="text-align:left;margin:4px 0 8px 18px;padding:0;line-height:1.6"><li>Bấm nút <b>⋮</b> (3 chấm ở góc trên bên phải Chrome)</li><li>Chọn <b>Cài đặt ứng dụng</b> (hoặc <b>Thêm vào màn hình chính</b>)</li><li>Bấm <b>Cài đặt</b> / <b>Thêm</b> — biểu tượng <b>1 Ván</b> hiện ngoài màn hình chính</li></ol><p style="font-size:13px">Dùng Samsung Internet: bấm <b>☰</b> rồi chọn <b>Thêm trang vào</b> → <b>Màn hình chính</b>.</p><p style="font-size:13px">Máy tính dùng Chrome/Edge: có thể bấm biểu tượng <b>⊕</b> ở cuối thanh địa chỉ.</p>`}
      <p style="font-size:13px">App chạy toàn màn hình, không có thanh địa chỉ, mở nhanh như ứng dụng thật.</p><button class="skip">Đóng</button>`;
    b.querySelector('.skip').onclick=closeLogin; $('#pbg-login').classList.add('open'); }
  P.install=installApp;
  /* ---------- nút tròn gợi ý cài app: bấm là cài, cài rồi thì mất hẳn ---------- */
  function installBanner(){ try{
    if(standalone()||document.getElementById('pbg-ib')) return; if(/\/games\//.test(location.pathname)) return;
    try{ if(localStorage.getItem('pbg-app-ok')==='1') return; }catch(e){}
    let t=0; try{ t=+localStorage.getItem('pbg-ib')||0; }catch(e){} if(Date.now()-t<7*864e5) return;
    if(document.documentElement.classList.contains('bmingame')) return;
    if(!document.getElementById('pbg-ib-css')){ const st=document.createElement('style'); st.id='pbg-ib-css'; st.textContent='#pbg-ib{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:58px;height:58px;animation:pbgib .4s ease-out}#pbg-ib .go{position:relative;width:58px;height:58px;padding:0;border:3px solid #fff;border-radius:50%;background:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(29,42,74,.28);overflow:visible;animation:pbgibp 1.6s ease-out 1s 3;transition:transform .08s}#pbg-ib .go:active{transform:scale(.92)}#pbg-ib .go img{width:100%;height:100%;border-radius:50%;display:block;object-fit:cover}#pbg-ib .go i{position:absolute;right:-5px;bottom:-5px;width:24px;height:24px;border-radius:50%;background:#FF8A1E;border:2px solid #fff;display:flex;align-items:center;justify-content:center}#pbg-ib .no{position:absolute;left:-6px;top:-6px;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:#64728F;color:#fff;font:700 13px/20px sans-serif;cursor:pointer}@media(min-width:768px){#pbg-ib{left:20px;bottom:24px}}@keyframes pbgib{from{transform:scale(0)}}@keyframes pbgibp{0%{box-shadow:0 6px 18px rgba(29,42,74,.28),0 0 0 0 rgba(255,138,30,.55)}100%{box-shadow:0 6px 18px rgba(29,42,74,.28),0 0 0 14px rgba(255,138,30,0)}}'; document.head.appendChild(st); }
    const b=document.createElement('div'); b.id='pbg-ib'; b.innerHTML='<button class="go" aria-label="Cài app 1 Ván Board Game" title="Cài app"><img src="'+ROOT+'pwa/icon-192.png" alt=""><i><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><path d="M6 11l6 6 6-6"/></svg></i></button><button class="no" aria-label="Ẩn">×</button>';
    b.querySelector('.go').onclick=()=>installApp();
    b.querySelector('.no').onclick=()=>{ try{ localStorage.setItem('pbg-ib',String(Date.now())); }catch(e){} b.remove(); };
    document.body.appendChild(b);
    const iv=setInterval(()=>{ if(!document.getElementById('pbg-ib')){ clearInterval(iv); return; } if(standalone()||document.documentElement.classList.contains('bmingame')||document.querySelector('.bmwrap')){ b.remove(); clearInterval(iv); return; } const busy=document.querySelector('#pbg-dr.open,#pbg-login.open,#pj-ov.open,#pbg-notes.open,#tb-rpage.open'); b.style.display=busy?'none':''; },600); }catch(e){} }
  addEventListener('appinstalled',()=>{ try{ localStorage.setItem('pbg-app-ok','1'); }catch(e){} const b=document.getElementById('pbg-ib'); if(b) b.remove(); });
  setTimeout(installBanner,3500);
  function appBtns(){ const hide=standalone(); document.querySelectorAll('[data-pbg-app]').forEach(e=>e.style.display=hide?'none':''); }

  /* ---------- nút nổi ---------- */
  function topFr(){ const tb=document.querySelector('.tb-top'); if(!tb) return; let b=document.getElementById('pbg-topfr'); if(!b){ if(document.querySelector('#tb-dd.open')){ setTimeout(topFr,400); return; } b=document.createElement('button'); b.className='tbtn'; b.id='pbg-topfr'; b.title='Bạn bè, online, lời mời'; b.onclick=()=>openDr(P.user?'fr':'on'); const dd=document.getElementById('tb-dd'); if(dd){ dd.insertBefore(b,dd.firstChild); } else { const ref=document.getElementById('tb-sound'); if(ref&&ref.parentNode===tb) tb.insertBefore(b,ref); else tb.appendChild(b); } }
    const inc=Object.values(P.friends||{}).filter(f=>f.status==='incoming').length+(P.noteNew||0); b.setAttribute('aria-label','Bạn bè'); b.innerHTML=((window.TB_ICO&&window.TB_ICO.friends)||'Bạn bè')+(inc?`<span class="bd">${inc>9?'9+':inc}</span>`:''); }
  let liveT=0; function liveEv(){ if(liveT) return; liveT=setTimeout(()=>{ liveT=0; try{ window.dispatchEvent(new Event('pbg-online')); }catch(e){} },400); }
  let lastRel=''; function fab(){ liveEv(); try{ try{ topFr(); }catch(e){} const k=JSON.stringify(Object.entries(P.friends).map(([a,b])=>a+b.status))+(P.user?P.user.uid:''); if(k!==lastRel){ lastRel=k; window.dispatchEvent(new Event('pbg-rel')); } }catch(e){} try{ hubSide(); }catch(e){} try{ const inv=document.getElementById('l-inv'); if(inv&&!inv.contains(document.activeElement)) P.renderInvite(inv); }catch(e){} const f=$('#pbg-fab'); if(!f) return; const pr=P.prof; f.querySelector('.av').innerHTML=pr?(PBGav(pr.avatar)?`<img src="${esc(PBGav(pr.avatar))}">`:esc(pr.avatar||'👤')):'👤';
    f.querySelector('.nm').textContent=P.user?(pr&&pr.name||'…'):'Đăng nhập'; f.querySelector('.on').textContent=Object.keys(P.online).length;
    const n=incoming().length+(P.unread||0), bd=f.querySelector('.bd'); bd.textContent=n; bd.style.display=n?'inline-flex':'none'; }

  /* ---------- nối với bàn chơi ---------- */
  let lastPhase=null, minT=null, RD={};
  /* Pet nhận EXP đúng lúc ván kết thúc. Khóa ván giống nhau ở mọi tab, mọi máy của cùng một người nên không cộng hai lần. */
  function petVan(o,k){ try{ const S=o.S; let h=5381; const t=JSON.stringify([o.id,o.code||'m'+Math.round((P.gStart||0)/1000),S.gid||0,(S.seats||[]).map(x=>x&&x.name),k.luot?S.round||S.hand||S.no||Math.round(Date.now()/6e4):[S.winner,S.winners,S.order,Array.isArray(S.log)?[S.log.length,S.log[S.log.length-1]]:0]]); for(let i=0;i<t.length;i++) h=(h*33^t.charCodeAt(i))>>>0;
    const v=Object.assign({game:o.id,title:o.title,khoa:h.toString(36)},k); (P.petQ=P.petQ||[]).push(p=>p.van(v)); }catch(e){} }
  function petNap(){ if(P.pet||window.PETDATA) return; const them=f=>new Promise(ok=>{ const e=document.createElement('script'); e.src=BASE+f+'?v=15'; e.async=true; e.onload=ok; e.onerror=()=>{}; document.head.appendChild(e); }); them('petdata.js').then(()=>them('pet.js')); }
  if(document.readyState==='complete') setTimeout(petNap,200); else addEventListener('load',()=>setTimeout(petNap,200));
  P.onState=function(o){ const room=o.code&&['host','client'].includes(o.mode)?{id:o.id,rid:o.rid||'',code:o.code,link:o.link,title:o.title}:null; const gt=o.title+(room?' · phòng '+room.code:'');
    if(gt!==P.gameTitle||JSON.stringify(room)!==JSON.stringify(P.room)){ P.room=room; P.gameTitle=gt; publish(); }
    try{ P.setVan(vanTu(o)); }catch(e){}
    try{ const vd=!!o.S&&o.ME>=0; if(P.pet) P.pet.vanDang(vd); else if(vd!==P._pvd){ P._pvd=vd; (P.petQ=P.petQ||[]).push(p=>p.vanDang(P._pvd)); } }catch(e){}
    const S=o.S; if(!S) return; let ph=S.over?'over':S.phase;
    if(o.id==='phom'&&ph==='result') ph='over';            // phỏm: hết 1 ván = 1 lượt kết quả
    /* game chia lượt (Poker, Xì Dách, Ba Cây, Bầu Cua): hết mỗi lượt +vài EXP; cứ 8 lượt tính như 1 ván (nhiệm vụ, xu, thống kê) */
    const RP={poker:'result','xi-dach':'result','ba-cay':'show','bau-cua':'show','lieng':'result','xi-to':'result','xoc-dia':'show'}[o.id];
    if(RP&&o.ME>=0){ const ch=+((S.chips||S.coins||[])[o.ME])||0, onl=o.mode!=='local'&&!(S.seats||[]).every((p,i)=>i===o.ME||p.bot);
      if(RD.id!==o.id+(o.code||'')){ RD={id:o.id+(o.code||''),ph:S.phase,ch,ch0:ch,n:0,t0:Date.now(),dau:(S.chips||S.coins||[]).slice()}; }
      else if(S.phase===RP&&RD.ph!==RP){ const win=ch>RD.ch; try{ P.prog&&P.prog.onRound&&P.prog.onRound({win,online:onl,title:o.title,game:o.id}); }catch(e){}
        RD.ch=ch; RD.n++; if(RD.n>=8){ const w8=ch>RD.ch0, mins=Math.max(1,Math.round((Date.now()-RD.t0)/60000));
          addStats({games:1,wins:w8?1:0,game:o.id,title:o.title,minutes:mins});
          petVan(o,{win:w8,online:onl,giay:(Date.now()-RD.t0)/1000,luot:1});
          try{ ghiTran({id:o.id,t:Date.now(),S,ME:o.ME,kq:w8?1:ch===RD.ch0?2:0,phut:mins,truoc:RD.dau,luot:RD.n}); RD.dau=(S.chips||S.coins||[]).slice(); }catch(e){}
          try{ P.prog&&P.prog.onGame({win:w8,title:o.title,place:w8?1:0,online:onl,n:(S.seats||[]).length,game:o.id,mins}); }catch(e){}
          RD.n=0; RD.ch0=ch; RD.t0=Date.now(); } }
      RD.ph=S.phase; }
    if(ph!=='over'&&(lastPhase==null||lastPhase==='over')) P.gStart=Date.now();
    if(ph!=='over'&&o.ME>=0&&o.mode!=='local'&&!(S.seats||[]).every((p,i)=>i===o.ME||p.bot)){ try{ P.prog&&P.prog.live&&P.prog.live({online:true,game:o.id,n:(S.seats||[]).length,s:P.gStart||Date.now()}); }catch(e){} }
    if(ph==='over'&&!(lastPhase&&lastPhase!=='over')&&o.ME>=0&&o.mode!=='local'){ try{ P.prog&&P.prog.liveEnd&&P.prog.liveEnd(); }catch(e){} }
    if(ph==='over'&&lastPhase&&lastPhase!=='over'&&o.ME>=0){ const ME=o.ME; const rw=S.res&&Array.isArray(S.res.rows)&&S.res.rows[ME]; const KV=window.PBG_VAN?PBG_VAN.doc(o.id,S):null, WV=KV&&Array.isArray(KV.w)?KV.w:null; /* game thắng theo phe (Miền Viễn Tây) hay thắng cả băng (Băng Cướp): S.winner không phải số ghế, phải hỏi bảng tổng kết */
      const win=S.winner===ME||(Array.isArray(S.winners)&&S.winners.includes(ME))||(S.winner==null&&Array.isArray(S.order)&&S.order[0]===ME)||(rw&&rw.place===1)||(S.res&&S.res.u===ME)||(!!WV&&WV.includes(ME));
      addStats({games:1,wins:win?1:0,game:o.id||o.title,title:o.title,minutes:Math.max(1,Math.round((Date.now()-(P.gStart||Date.now()))/60000))}); P.playMin=0;
      try{ if(!win&&!(S.winner===-1)&&typeof SFX!=='undefined'&&SFX.lose) setTimeout(()=>SFX.lose(),600); }catch(e){}
      petVan(o,{win:!!win,online:o.mode!=='local'&&!(S.seats||[]).every((p,i)=>i===ME||p.bot),giay:(Date.now()-(P.gStart||Date.now()))/1000});
      try{ P.prog&&P.prog.onGame({win,title:o.title,place:rw&&rw.place?rw.place:Array.isArray(S.order)?S.order.indexOf(ME)+1:(Array.isArray(S.rank)?S.rank.indexOf(ME)+1:0),draw:S.winner===-1&&!win&&!!S.reason&&(S.seats||[]).length===2,online:o.mode!=='local'&&!(S.seats||[]).every((p,i)=>i===ME||p.bot),n:(S.seats||[]).length,game:o.id,mins:Math.round((Date.now()-(P.gStart||Date.now()))/60000)}); }catch(e){}
      try{ const sc=i=>{ const q=S.P&&S.P[i]; const v=q&&(q.pts??q.score??q.points); return v!=null?v:(S.scores&&S.scores[i]!=null?S.scores[i]:(S.pts&&S.pts[i]!=null?S.pts[i]:null)); };
        const rank=Array.isArray(S.order)?S.order.indexOf(ME)+1:(win?1:0);
        const tV=Date.now(); addHistory({t:tV,game:o.id||o.title,title:o.title,mode:o.mode==='local'?'máy':'online',win,rank,n:(S.seats||[]).length,mins:Math.max(1,Math.round((Date.now()-(P.gStart||Date.now()))/60000)),pts:sc(ME),
          opp:(S.seats||[]).map((p,i)=>i===ME?null:{name:p.name,bot:!!p.bot,pts:sc(i),win:WV?WV.includes(i):S.winner===i}).filter(Boolean)});
        ghiTran({id:o.id,t:tV,S,ME,kq:win?1:(WV?!WV.length&&!KV.thua:S.winner===-1&&!!S.reason)?2:0,phut:(Date.now()-(P.gStart||Date.now()))/60000,d:(S.seats||[]).map((_,i)=>sc(i))}); }catch(e){} }
    lastPhase=ph;
    if(!minT){ minT=setInterval(()=>{ if(document.body.classList.contains('ingame')&&!document.hidden){ P.playMin++; } },60000); } };
  if(/\/games\//.test(location.pathname)) setTimeout(()=>napVan().catch(()=>{}),1500);
  P.setGame=function(title){ P.gameTitle=title; publish(); beat(); };

  /* ---------- khởi động ---------- */
  function start(){ ui(); pwaSetup(); load(BASE+'push.js?v=2').catch(()=>{}); load(BASE+'hen.js?v=1').catch(()=>{}); if(document.getElementById('topBellBtn')) setTimeout(newsLoad,2500); if(document.getElementById('tinStrip')&&!window.PBG_TIN) load(BASE+'tin.js?v=1').catch(()=>{}); load(BASE+'msgr.js?v=11').then(()=>{ try{ P.msgrStart&&P.msgrStart(); }catch(e){ console.warn(e); } }).catch(()=>{});
    P.myId=ls.get('pbg-id')||('g'+Math.random().toString(36).slice(2,10)); ls.set('pbg-id',P.myId); lastId=P.myId; const guestId=P.myId;
    if(/\/games\//.test(location.pathname)) P.gameTitle=(document.title||'').split('|')[0].split(' – ')[0].trim()||null;
    const IS_GAME=!/\/games\/rung-tranh-ba\//.test(location.pathname)&&/\/games\//.test(location.pathname)&&!/luat|tom-tat|xem\.html/.test(location.pathname); let gated=false;
    if(IS_GAME||/\/games\/rung-tranh-ba\/(?:index\.html)?$/.test(location.pathname)){ const m=location.pathname.match(/\/games\/([\w-]+)/); P.gameId=m?m[1]:null;
      { const v=vanDoc(); if(v.n===2&&v.id===P.gameId&&Date.now()-v.t<30000){ P.vanCong=2; vT=setTimeout(vanHa,25000); } } }   /* tải lại trang giữa ván: vẫn báo đang chơi trong lúc vào lại */
    /* ---------- MÀN CHỜ XÁC NHẬN ĐĂNG NHẬP ----------
       3 giây: báo đang kết nối. 12 giây (hoặc mất mạng, hoặc Firebase lỗi): có nút Thử lại + Về trang chủ.
       Hết giờ KHÔNG BAO GIỜ tự cho vào game khi chưa đăng nhập, và cũng không bao giờ coi "đang chờ" là "đã đăng xuất". */
    const unGate=()=>{ const g=document.getElementById('pbg-gate'); if(g) g.remove(); document.body.classList.remove('pbg-locked'); LOCK=false; };
    const T0=Date.now();
    const gateSay=()=>{ const g=document.getElementById('pbg-gate'); if(!g||P.authKnown) return; const ms=Date.now()-T0, slow=P.fbFail||navigator.onLine===false||ms>=12000;
      const a=slow?'Chưa kết nối được':ms>=3000?'Đang kết nối, đợi một chút nhé…':'Đang kiểm tra đăng nhập…'; const t=g.querySelector('.gt'); if(t.textContent!==a) t.textContent=a;
      if(slow){ const w=whyWait(), x=g.querySelector('.gw'); if(x.textContent!==w) x.textContent=w; } g.classList.toggle('slow',slow); };
    if(IS_GAME){ LOCK=true; const g=document.createElement('div'); g.id='pbg-gate'; g.innerHTML=`<img src="${ROOT}brand/logo.webp" alt=""><span class="gt">Đang kiểm tra đăng nhập…</span><div class="gs"><span class="gw">Kết nối lâu hơn bình thường.</span><button type="button">Thử lại</button><a href="${ROOT}index.html">← Về trang chủ xem các game</a></div>`; document.body.appendChild(g); document.body.classList.add('pbg-locked'); g.querySelector('button').onclick=retry;
      const w=setInterval(()=>{ if(P.authKnown) clearInterval(w); else gateSay(); },500); }
    mqttStart();
    /* Đọc hồ sơ thẳng từ máy chủ; mạng yếu thì thử lại, quay lại web hoặc có mạng lại cũng thử tiếp. Chỉ tạo hồ sơ mới khi MÁY CHỦ xác nhận chưa có. */
    let profBusy=null;
    const newProf=u=>{ const nm=(ls.get('pbg-signup-name')||u.displayName||(u.email||'').split('@')[0]||'Người chơi').slice(0,18); return {name:nm,nameLower:nm.toLowerCase(),avatar:'a:'+['meeple-xanh','meeple-hong','cao','ech','gautruc','gau'][Math.floor(Math.random()*6)],createdAt:Date.now(),stats:{games:0,wins:0,minutes:0}}; };
    const same=u=>!!(P.user&&P.user.uid===u.uid);
    function readProf(u,n){ return uref(u.uid).get({source:'server'}).then(d=>{ const v=d.exists?d.data():null; if(v&&v.name&&v.avatar) return v;
        /* chưa có, hoặc thiếu tên/ảnh: làm trong một giao dịch, chỉ điền chỗ đang trống, không đụng số liệu cũ */
        let made=false; return P.db.runTransaction(t=>t.get(uref(u.uid)).then(x=>{ const old=x.exists?x.data():{}, def=newProf(u), add={}; for(const k in def) if(old[k]==null) add[k]=def[k]; if(old.name) delete add.nameLower; made=!x.exists; if(Object.keys(add).length) t.set(uref(u.uid),add,{merge:true}); return Object.assign({},old,add); }))
          .then(pr=>{ ls.set('pbg-signup-name',''); if(made) setTimeout(()=>note({av:pr.avatar,html:`Chào mừng <b>${esc(pr.name)}</b> đến với 1 Ván! Vào <b>Hồ sơ cá nhân</b> để đổi tên và ảnh đại diện.`,k:'sug'}),500); return pr; }); })
      .catch(e=>{ if(n>=4||!same(u)) throw e; return wait(1500*(n+1)).then(()=>readProf(u,n+1)); }); }
    function loadProf(u){ if(profBusy===u.uid||(P.own()&&same(u))) return; profBusy=u.uid;
      readProf(u,0).then(pr=>{ profBusy=null; if(!same(u)||P.own()) return; P.prof=pr; P.profUid=u.uid; if(pr.name) ls.set('bg-name',pr.name); beat(); try{ window.dispatchEvent(new Event('pbg-sched')); }catch(e){}
        (P.prog?Promise.resolve():(window.PBG_SAO?Promise.resolve():load(BASE+'sao.js?v=1').catch(()=>{})).then(()=>load(BASE+'prog.js?v=41'))).then(()=>{ if(!same(u)) return; try{ P.prog.start(); }catch(e){ console.warn(e); } try{ if(!window.PBG_STREAK) load(BASE+'streak.js?v=1').catch(()=>{}); }catch(e){} try{ if(!window.PBG_TIN) load(BASE+'tin.js?v=1').catch(()=>{}); }catch(e){} try{ if(IS_GAME&&!P.coVu) load(BASE+'co-vu.js?v=1').catch(()=>{}); }catch(e){} }).catch(()=>{}); loadRecent(); fab(); drawDr(); drawChat(); applyNudges(); if(!IS_GAME) setTimeout(()=>napHoSo().catch(()=>{}),6000); })
      .catch(e=>{ if(profBusy===u.uid) profBusy=null; console.warn(e); }); }
    let lastUid=null, booting=false;
    function onUser(u){ helperBack(); if(u) lsDel('pbg-out'); const first=!P.authKnown; P.fbFail=false;
      if(P.profUid&&(!u||u.uid!==P.profUid)){ P.prof=null; P.profUid=null; }
      P.user=u; P.authKnown=true; P.friends={}; try{ ls.set('pbg-uid',u?u.uid:''); if(u&&u.email) ls.set('pbg-last-email',u.email); window.dispatchEvent(new Event('pbg-auth')); }catch(e){} if(P.unsubF){ P.unsubF(); P.unsubF=null; }
      /* đổi sang tài khoản KHÁC ngay trên trang đang mở: tải lại để không còn xu, rank, bạn bè của tài khoản trước trong bộ nhớ */
      if(u&&lastUid&&lastUid!==u.uid){ P.profUid=null; const f=P.afterLogin; P.afterLogin=null; if(f) f(); setTimeout(()=>location.reload(),f?1500:0); return; }
      const again=!!u&&lastUid===u.uid; if(u) lastUid=u.uid;
      setTimeout(()=>{ try{ P.onAuth&&P.onAuth(u); }catch(e){} },50);
      if(!u){ P.prof=null; P.myId=ls.get('pbg-id')||guestId; republishId(); fab(); drawDr(); drawChat(); if(IS_GAME&&!P._out){ LOCK=true; gated=true; const L=$('#pbg-login'); if(!L.classList.contains('open')||L.querySelector('[data-retry],.lg-spin')) openLogin(first?'Đăng nhập để vào chơi. Chỉ mất vài giây!':'Phiên đăng nhập đã hết. Đăng nhập lại để chơi tiếp.'); } return; }
      if(IS_GAME){ $('#pbg-login').classList.remove('open'); if(gated){ gated=false; let ok=!again;   /* cùng tài khoản quay lại: giữ nguyên ván đang chơi, không tải lại trang */ try{ const t=+sessionStorage.getItem('pbg-rl')||0; if(Date.now()-t<30000) ok=false; else if(ok) sessionStorage.setItem('pbg-rl',String(Date.now())); }catch(e){} if(ok){ P.reloading=true; setTimeout(()=>location.reload(),300); } }
        /* sắp tải lại: giữ màn chờ tới khi trang mới lên, để không ai chạm vào trang sắp bị thay (chạm là mất). Tải lại quá 12 giây chưa xong thì thôi, cho vào luôn trang đang có */
        if(P.reloading){ const g=document.getElementById('pbg-gate'); if(g){ g.classList.remove('slow'); g.querySelector('.gt').textContent='Đăng nhập xong, đang vào game…'; } setTimeout(()=>{ try{ window.stop(); }catch(e){} P.reloading=false; unGate(); if(same(u)&&!P.own()){ profBusy=null; loadProf(u); } /* stop() có thể đã cắt lượt đọc hồ sơ */ },12000); } else unGate(); }
      else if($('#pbg-login [data-f],#pbg-login [data-retry],#pbg-login .lg-spin')) $('#pbg-login').classList.remove('open');
      if(P.afterLogin){ const f=P.afterLogin; P.afterLogin=null; setTimeout(f,200); }
      loadProf(u);
      P.myId=u.uid; republishId();
      setTimeout(()=>{ try{ if(window.PBG_TURN&&PBG_TURN.get) PBG_TURN.get(); else load(BASE+'turn.js?v=5').then(()=>{ try{ PBG_TURN.get(); }catch(e){} }).catch(()=>{}); }catch(e){} },4000);
      P.unsubF=uref(u.uid).collection('friends').onSnapshot(s=>{ if(!same(u)) return; P.friends={}; s.forEach(d=>P.friends[d.id]=d.data()); chaoSau(1200); fab(); drawDr(); try{ P.prog&&P.prog.refCheck&&P.own()&&P.prog.refCheck(); }catch(e){} },()=>{}); }
    const fail=e=>{ if(e) console.warn('[dang nhap]',e.code||e.message||e.type||e); P.fbFail=true; try{ window.dispatchEvent(new Event('pbg-auth')); }catch(e){} gateSay(); fab(); };
    function boot(){ if(booting||P.fbOK) return; booting=true; P.fbFail=false;
      (window.PBG_FB?Promise.resolve():load(BASE+'fbconfig.js')).then(()=>{ const cfg=window.PBG_FB; if(!cfg||!cfg.apiKey) throw new Error('thiếu cấu hình đăng nhập');
        return Promise.all([authStore(cfg),(window.firebase?Promise.resolve():load(CDN+'firebase-app-compat.js')).then(()=>Promise.all([firebase.auth?null:load(CDN+'firebase-auth-compat.js'),firebase.firestore?null:load(CDN+'firebase-firestore-compat.js')]))]).then(()=>{ skipHelper();
          if(!firebase.apps||!firebase.apps.length) firebase.initializeApp(cfg); P.auth=firebase.auth(); capHelper(P.auth); P.db=firebase.firestore(); P.fbOK=true;
          /* Khung phụ của Google bị chặn hoặc treo (mạng công ty, chặn quảng cáo): Firebase chờ tới 30 giây mới chịu trả lời. Quá 6 giây thì báo lỗi hộ để hiện khung đăng nhập bằng email ngay */
          setTimeout(()=>{ if(!P.authKnown) document.querySelectorAll('script[src*="apis.google.com/js/api.js"]').forEach(x=>{ try{ x.onerror&&x.onerror(new Event('error')); x.remove(); }catch(e){} }); },6000);
          P.auth.onAuthStateChanged(onUser,fail);   // mặc định của Firebase trên web đã là LOCAL: nhớ đăng nhập tới khi tự đăng xuất
        }); }).catch(fail).then(()=>{ booting=false; }); }
    boot();
    /* ---------- QUAY LẠI WEB (mở khóa máy, chuyển app, nút Quay lại của Safari, có mạng lại) ----------
       Chỉ kiểm tra và nối lại phần bị đứt; không tải lại trang, không tạo thêm listener hay kết nối. */
    let hidAt=0, wakeT=0; const onHide=()=>{ if(!hidAt) hidAt=Date.now(); };
    function wake(){ clearTimeout(wakeT); wakeT=setTimeout(()=>{ if(document.hidden) return; const away=hidAt?Date.now()-hidAt:0; hidAt=0;
      if(!P.fbOK) boot(); gateSay();
      if(P.authKnown){ const L=$('#pbg-login');
        if(P.user){ if(IS_GAME&&!gated&&!P.reloading&&document.getElementById('pbg-gate')) unGate(); if(!P.own()) loadProf(P.user); else if(P.prog&&P.prog.wake) P.prog.wake(away); }
        else if(IS_GAME&&!P._out&&!L.classList.contains('open')){ LOCK=true; gated=true; openLogin('Đăng nhập để vào chơi.'); } }
      /* từng đường nối: đường nào báo đang nối mà 5 giây không thấy tin của chính mình dội về là đường chết (iPhone hay để lại), cắt để tự nối lại */
      if(navigator.onLine!==false){ let gui=0; links.forEach(c=>{ try{ if(!c.connected){ if(!c._dang&&(away>3000||!c.stream||c.stream.destroyed)) c.reconnect(); } else { if(!gui){ gui=1; publish(); } if(away>25000){ const t=Date.now(); setTimeout(()=>{ if(links.includes(c)&&c.connected&&!(c._echo>=t)&&c.stream&&c.stream.destroy) c.stream.destroy(); },5000); } } }catch(e){} }); } },250); }
    document.addEventListener('visibilitychange',()=>{ document.hidden?onHide():wake(); });
    addEventListener('pagehide',onHide); addEventListener('pageshow',e=>{ if(e.persisted) wake(); }); document.addEventListener('resume',wake);
    addEventListener('online',()=>{ if(P.authKnown) toast('Đã có mạng lại'); wake(); }); addEventListener('offline',()=>{ gateSay(); if(P.authKnown) toast('Mất kết nối mạng. Có mạng lại web sẽ tự nối tiếp.',6000); });
  }
  let lastId=null;
  function republishId(){ if(lastId===P.myId){publish();return;} const old=lastId; lastId=P.myId; if(!links.length)return;
    generation++;for(const c of links){try{if(old&&c.connected)c.publish(TP+'on/'+old+'~'+VTAB,'',{retain:true});c.end(!c.connected)}catch(e){}}   /* đang nối dở thì phải đóng mạnh: end(false) của thư viện mqtt lúc này vẫn để nó nối xong và sống mãi */
    links=[];sessions.clear();daChao.clear();P.mq=null;P.online={};P.firstSync=true;mqttStart(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();

