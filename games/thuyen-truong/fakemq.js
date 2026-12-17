/* TRANG THỬ: máy chủ MQTT giả chạy ngay trong trang (máy thử không vào được máy chủ thật). Không đưa lên web chính. */
(()=>{
  const subs=[], ret={};
  const match=(f,t)=>{ const a=f.split('/'), b=t.split('/'); for(let i=0;i<a.length;i++){ if(a[i]==='#') return true; if(i>=b.length) return false; if(a[i]!=='+'&&a[i]!==b[i]) return false; } return a.length===b.length; };
  const deliver=(topic,msg)=>{ subs.forEach(s=>{ if(s.c.connected&&match(s.f,topic)) setTimeout(()=>s.c._emit('message',topic,{toString:()=>msg}),5); }); };
  function connect(url,opts){
    const h={}; const c={ connected:false, options:opts||{},
      on(e,f){ (h[e]=h[e]||[]).push(f); return c; }, once(e,f){ const g=(...a)=>{ h[e]=h[e].filter(x=>x!==g); f(...a); }; return c.on(e,g); },
      off(e,f){ h[e]=(h[e]||[]).filter(x=>x!==f); return c; }, removeListener(e,f){ return c.off(e,f); },
      _emit(e,...a){ (h[e]||[]).slice().forEach(f=>{ try{ f(...a); }catch(x){ console.error(x); } }); },
      subscribe(t,o,cb){ if(typeof o==='function'){ cb=o; } const L=Array.isArray(t)?t:(typeof t==='object'?Object.keys(t):[t]);
        L.forEach(f=>{ subs.push({f,c}); Object.keys(ret).forEach(k=>{ if(match(f,k)) setTimeout(()=>c._emit('message',k,{toString:()=>ret[k]}),5); }); }); cb&&setTimeout(()=>cb(null,[]),1); return c; },
      unsubscribe(t,cb){ const L=Array.isArray(t)?t:[t]; for(let i=subs.length-1;i>=0;i--) if(subs[i].c===c&&L.includes(subs[i].f)) subs.splice(i,1); cb&&cb(); return c; },
      publish(t,m,o,cb){ if(typeof o==='function'){ cb=o; o={}; } m=m==null?'':String(m); if(o&&o.retain){ if(m) ret[t]=m; else delete ret[t]; } deliver(t,m); cb&&cb(); return c; },
      end(f,cb){ c.connected=false; for(let i=subs.length-1;i>=0;i--) if(subs[i].c===c) subs.splice(i,1); if(typeof f==='function') f(); cb&&cb(); return c; },
      reconnect(){ return c; } };
    setTimeout(()=>{ c.connected=true; c._emit('connect'); },30);
    return c;
  }
  window.mqtt={connect}; window.pbgConnect=(u,o)=>connect(u,o); window.pbgBrokers=()=>['wss://fake/mqtt'];
  window.__fakeRet=ret;
})();
