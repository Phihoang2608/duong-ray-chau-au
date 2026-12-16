/* TEST ONLY — không deploy. MQTT giả chạy trên BroadcastChannel + localStorage (giữ tin retained), dùng cho room.js qua pbgConnect. */
(function(){
  const bc=new BroadcastChannel('__fakemq'), LIVE=new Set(), KEY='__fakemq_ret';
  const ret=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } };
  const match=(f,t)=>{ const a=f.split('/'), b=t.split('/'); for(let i=0;i<a.length;i++){ if(a[i]==='#') return true; if(i>=b.length) return false; if(a[i]!=='+'&&a[i]!==b[i]) return false; } return a.length===b.length; };
  const deliver=(t,m)=>LIVE.forEach(c=>{ if(c.connected&&c.subs.some(f=>match(f,t))) c._fire('message',t,{toString:()=>m}); });
  bc.onmessage=e=>deliver(e.data.t,e.data.m);
  function connect(url,opts){ const c={connected:false,h:{},subs:[],opts};
    c.on=(e,f)=>{ (c.h[e]=c.h[e]||[]).push(f); return c; }; c.once=c.on;
    c._fire=(e,...a)=>(c.h[e]||[]).forEach(f=>{ try{ f(...a); }catch(x){ console.error(x); } });
    c.subscribe=(t,o,cb)=>{ if(typeof o==='function'){ cb=o; } const L=Array.isArray(t)?t:(typeof t==='object'?Object.keys(t):[t]); c.subs.push(...L);
      setTimeout(()=>{ cb&&cb(null); const R=ret(); Object.keys(R).forEach(k=>{ if(L.some(f=>match(f,k))) c._fire('message',k,{toString:()=>R[k]}); }); },10); return c; };
    c.unsubscribe=(t)=>{ const L=Array.isArray(t)?t:[t]; c.subs=c.subs.filter(f=>!L.includes(f)); return c; };
    c.publish=(t,m,o,cb)=>{ if(typeof o==='function'){ cb=o; o={}; } m=String(m==null?'':m); if(o&&o.retain){ const R=ret(); if(m) R[t]=m; else delete R[t]; localStorage.setItem(KEY,JSON.stringify(R)); }
      (window.__mqlog=window.__mqlog||[]).push(t); bc.postMessage({t,m}); deliver(t,m); cb&&cb(null); return c; };
    c.end=()=>{ c.connected=false; LIVE.delete(c); return c; }; c.reconnect=()=>c;
    LIVE.add(c); setTimeout(()=>{ c.connected=true; c._fire('connect'); },60); return c; }
  const fake=function(url,opts){ return connect(url,opts); };
  Object.defineProperty(window,'pbgConnect',{configurable:true,get(){ return fake; },set(){}});
  Object.defineProperty(window,'pbgBrokers',{configurable:true,get(){ return l=>l.slice(0,1); },set(){}});
})();
