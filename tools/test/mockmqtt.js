(()=>{
const bc=new BroadcastChannel('mockmqtt'); const retained={};
bc.onmessage=e=>{ const m=e.data; if(m.t==='pub'){ if(m.retain){ if(m.p==='') delete retained[m.topic]; else retained[m.topic]=m.p; } clients.forEach(c=>c._deliver(m.topic,m.p)); } if(m.t==='sync'){ Object.entries(retained).forEach(([k,v])=>bc.postMessage({t:'ret',topic:k,p:v})); } if(m.t==='ret'){ retained[m.topic]=m.p; clients.forEach(c=>c._deliver(m.topic,m.p,true)); } };
const clients=[];
class C{ constructor(o){ this.h={}; this.subs=[]; this.o=o; this.connected=false; clients.push(this); setTimeout(()=>{ this.connected=true; this._e('connect'); },80); }
  on(e,f){ (this.h[e]=this.h[e]||[]).push(f); return this; } once(e,f){ const g=(...a)=>{ this.h[e]=(this.h[e]||[]).filter(x=>x!==g); f(...a); }; return this.on(e,g); } unsubscribe(s){ this.subs=this.subs.filter(x=>x!==s); } _e(e,...a){ (this.h[e]||[]).forEach(f=>f(...a)); }
  _match(t){ return this.subs.some(s=>s.endsWith('+') ? t.startsWith(s.slice(0,-1)) && !t.slice(s.length-1).includes('/') : s===t); }
  _deliver(t,p){ if(this._match(t)) this._e('message',t,{toString:()=>p}); }
  subscribe(s,o,cb){ if(Array.isArray(s)){ s.forEach(x=>this.subscribe(x)); cb&&cb(null); return; } if(typeof o==='function') cb=o; this.subs.push(s); cb&&cb(null); Object.entries(retained).forEach(([k,v])=>this._deliver(k,v)); bc.postMessage({t:'sync'}); }
  publish(t,p,o){ if(o&&o.retain){ if(p==='') delete retained[t]; else retained[t]=p; } bc.postMessage({t:'pub',topic:t,p,retain:o&&o.retain}); clients.forEach(c=>c._deliver(t,p)); }
  end(){ const i=clients.indexOf(this); if(i>=0) clients.splice(i,1); this.connected=false; } reconnect(){} }
window.mqtt={connect:(u,o)=>new C(o)};
})();
