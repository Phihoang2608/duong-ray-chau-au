/* ĐIỆN THOẠI LUÔN CHƠI MÀN NGANG — core/land.js (đặt đầu tiên trong <head>)
   Trình duyệt không cho web tự xoay máy, nên trên điện thoại trang được mở bên trong "khung ngang" land.html:
   - máy cầm dọc: khung xoay 90° để nội dung luôn hiện ngang (chạy trên cả iPhone);
   - Android: chạm lần đầu là vào toàn màn hình và khoá ngang thật.
   Máy tính, máy tính bảng lớn: không làm gì. */
(function(){
  try{
    var inFrame = window.top !== window.self;
    var coarse = matchMedia('(pointer:coarse)').matches, small = Math.min(screen.width, screen.height) <= 820;
    if(!coarse || !small) return;
    if(!inFrame) return; /* đã bỏ ép xoay ngang: web chạy theo đúng chiều máy */
    /* đang ở trong khung: chạm lần đầu thì nhờ khung xin toàn màn hình + khoá ngang (Android) */
    var asked = false;
    function ask(){ if(asked) return; asked = true; try{ window.top.__landLock && window.top.__landLock(); }catch(e){} }
    addEventListener('pointerup', ask, true); addEventListener('touchend', ask, true);
  }catch(e){}
})();

/* Dùng chung cả cho trò chơi không nạp account.js. Không tải lại cửa sổ đang chơi. */
(function(){
  'use strict';
  if(window.PBGupdate || !document.currentScript) return;
  const root = new URL('../', document.currentScript.src);
  if (root.origin !== location.origin) return;
  const home = location.pathname===root.pathname || location.pathname===root.pathname+'index.html';
  const sw = navigator.serviceWorker;
  let checking=null, last=0, version=0, changed=false, message='';
  const widgets=new Set();
  function render(){
    widgets.forEach(el=>{
      el.status.textContent=(version?'Phiên bản app v'+version+' · ':'')+
        (sw && navigator.onLine===false?'Đang ngoại tuyến. Thử lại khi có mạng.':checking?'Đang kiểm tra…':!sw?'Trình duyệt chưa hỗ trợ cập nhật ứng dụng.':
          changed ? (home?'Đã tải bản mới. Tải lại để dùng.':'Đã tải bản mới. Mở lại game sau khi chơi xong.') : message);
      el.check.disabled=!!checking||!sw;
      el.reload.hidden=!(home&&changed);
    });
  }
  function askVersion(worker){
    if(!worker) return Promise.resolve(0);
    return new Promise(resolve=>{
      const channel=new MessageChannel();
      const end=v=>{ clearTimeout(timer); channel.port1.close(); resolve(v); };
      const timer=setTimeout(()=>end(0),1600);
      channel.port1.onmessage=e=>end(Number(e.data&&e.data.v)||0);
      try{ worker.postMessage({t:'ver'},[channel.port2]); }catch(e){ end(0); }
    });
  }
  function activated(worker){
    return new Promise((resolve,reject)=>{
      const finish=ok=>{clearTimeout(timer);worker.removeEventListener('statechange',watch);ok?resolve():reject();};
      const watch=()=>{ if(worker.state==='activated') finish(true); else if(worker.state==='redundant') finish(false); };
      const timer=setTimeout(()=>finish(false),15000);
      worker.addEventListener('statechange',watch); watch();
    });
  }
  async function run(){
    const before=sw.controller;
    const old=await askVersion(before);
    if(old) version=old;
    if(navigator.onLine===false) throw Error();
    let reg=await sw.getRegistration(root.href);
    if(!reg || reg.scope!==root.href || reg.updateViaCache!=='none'){
      reg=await sw.register(new URL('sw.js',root).href,{scope:root.href,updateViaCache:'none'});
    }else if(!reg.installing && !reg.waiting){
      await reg.update();
    }
    const next=reg.installing||reg.waiting||reg.active;
    if(!next) throw Error();
    if(next.state!=='activated') await activated(next);
    const v=await askVersion(reg.active);
    if(!v) throw Error();
    if(old && v!==old) changed=true;
    version=v; message='Đã kiểm tra, chưa có bản mới hơn.';
  }
  function check(force){
    if(!sw || checking || (!force && Date.now()-last<30000)) return checking;
    last=Date.now();
    let timer;
    checking=Promise.race([run(),new Promise((_,reject)=>{timer=setTimeout(reject,22000);})])
      .catch(()=>{message=navigator.onLine?'Chưa kiểm tra được. Hãy thử lại.':'Đang ngoại tuyến. Thử lại khi có mạng.';})
      .finally(()=>{ clearTimeout(timer); checking=null;render(); });
    render();return checking;
  }
  window.PBGupdate={check};
  if(sw){
    const first=sw.controller;
    sw.addEventListener('controllerchange',async()=>{
      const v=await askVersion(sw.controller);
      if(v){ if(first && first!==sw.controller) changed=true;version=v;render(); }
    });
    sw.addEventListener('message',e=>{if(e.data&&e.data.t==='nv'){changed=true;render();}});
    const wake=()=>{ if(!document.hidden) check(false); };
    document.addEventListener('visibilitychange',wake);
    window.addEventListener('pageshow',wake);
    window.addEventListener('offline',render);
    window.addEventListener('online',()=>check(true));
    if(document.readyState==='complete') wake(); else window.addEventListener('load',wake,{once:true});
  }
  if(!window.customElements || customElements.get('pbg-update')) return;
  customElements.define('pbg-update',class extends HTMLElement{
    connectedCallback(){
      if(!this.check){
        const box=this.attachShadow({mode:'open'});
        box.innerHTML='<style>:host{display:block;margin:10px 0;font:600 14px/1.4 system-ui,sans-serif}button{font:inherit;background:#15634e;color:white;border:0;border-radius:10px;padding:9px 12px;cursor:pointer;margin:3px}button:disabled{opacity:.65}div{margin:4px 0;overflow-wrap:anywhere}</style><div role="status" aria-live="polite"></div><button type="button">Kiểm tra cập nhật</button><button type="button" hidden>Tải lại</button>';
        this.status=box.querySelector('div');
        [this.check,this.reload]=box.querySelectorAll('button');
        this.check.onclick=()=>check(true);
        this.reload.onclick=()=>{if(home && changed) location.reload();};
      }
      widgets.add(this); render();
    }
    disconnectedCallback(){ widgets.delete(this); }
  });
})();
