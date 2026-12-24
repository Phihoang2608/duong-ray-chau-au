/* CHỈ DÙNG ĐỂ THỬ (nhánh thu-*): giả lập tài khoản, Firestore, MQTT. Không đưa lên main. */
(()=>{
const q=new URLSearchParams(location.search), U=q.get('u')||'A';
/* kho riêng cho từng khung */
const P='T'+(q.get('s')||'')+U+':', LS=window.localStorage, sp=Storage.prototype, g=sp.getItem, s=sp.setItem, r=sp.removeItem;
sp.getItem=function(k){ return g.call(this,this===LS?P+k:k); }; sp.setItem=function(k,v){ return s.call(this,this===LS?P+k:k,v); }; sp.removeItem=function(k){ return r.call(this,this===LS?P+k:k); };
const N={A:['Minh Anh','a:meeple-xanh',150],B:['Quốc Bảo','a:gau',64],C:['Nguyễn Hoàng Phương','a:ech',22],D:['Lan','a:cao',310],E:['Tú Uyên','a:gautruc',5],F:['Đăng Khoa','a:meeple-hong',95]};
const USERS={}; Object.entries(N).forEach(([k,[name,avatar,rp]])=>{ USERS['uid_test_'+k]={name,avatar,createdAt:Date.now()-9e9,stats:{games:40,wins:18,minutes:900},prog:{rp,xp:900,xu:500,rkb:1,s0:1,own:[],ach:{}},history:[]}; });
const guest=q.get('khach')==='1';
if(guest){ localStorage.setItem('bg-name',N[U]?N[U][0]:'Khách'); localStorage.setItem('pbg-uid',''); }
if(N[U]) localStorage.setItem('bg-name',N[U][0]);
['pbg-skip','pbg-tour','pbg-welcome'].forEach(k=>localStorage.setItem(k,'1')); localStorage.setItem('pbg-beta','phi1van'); if(q.get('noai')) localStorage.setItem('pbg-ai-show','0');
if(q.get('bots')) window.__presetBots=q.get('bots');
try{ navigator.serviceWorker.register=()=>Promise.reject(new Error('thu')); }catch(e){}
window.__err=[]; addEventListener('error',e=>__err.push(String(e.message||(e.target&&e.target.src)||'?')),true); addEventListener('unhandledrejection',e=>__err.push('rej '+(e.reason&&e.reason.message||e.reason)));
/* chặn firebase thật */
const d=Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,'src');
Object.defineProperty(HTMLScriptElement.prototype,'src',{configurable:true,get(){ return d.get.call(this); },set(v){ if(/firebasejs/.test(v)||/unpkg.com\/mqtt|npm\/mqtt/.test(v)) v='data:text/javascript,0'; d.set.call(this,v); }});
const mk=(col,id)=>({ id, get:()=>Promise.resolve({exists:col==='users'&&!!USERS[id],id,data:()=>col==='users'?JSON.parse(JSON.stringify(USERS[id]||null)):null}), set:(o)=>{ if(col==='users'&&USERS[id]) Object.assign(USERS[id],{}); return Promise.resolve(); }, update:()=>Promise.resolve(), delete:()=>Promise.resolve(), collection:c=>cl(id+'/'+c), onSnapshot:f=>{ return ()=>{}; }, get parent(){ return cl(col); } });
const FR={A:{uid_test_B:'friend',uid_test_C:'incoming'},B:{uid_test_A:'friend'},C:{uid_test_A:'outgoing'}};
const cl=n=>{ const m=/uid_test_(\w)\/friends/.exec(n), docs=m?Object.entries(FR[m[1]]||{}).map(([id,st])=>({id,data:()=>({status:st,name:(USERS[id]||{}).name,av:(USERS[id]||{}).avatar})})):[]; const snap={docs,forEach:f=>docs.forEach(f),size:docs.length,empty:!docs.length};
  const c={doc:id=>mk(n,id||'x'),orderBy:()=>c,limit:()=>c,where:()=>c,startAt:()=>c,endAt:()=>c,startAfter:()=>c,add:()=>Promise.resolve(mk(n,'x')),get:()=>Promise.resolve(snap),onSnapshot:f=>{ if(typeof f==='function') setTimeout(()=>f(snap),80); return ()=>{}; }}; return c; };
const user=guest?null:{uid:'uid_test_'+U,email:U.toLowerCase()+'@thu.local',displayName:N[U]?N[U][0]:'Thử',photoURL:null,updateProfile:()=>Promise.resolve(),getIdToken:()=>Promise.resolve('')};
const auth={currentUser:user,onAuthStateChanged(f){ setTimeout(()=>f(user),60); return ()=>{}; },setPersistence:()=>Promise.resolve(),signOut:()=>Promise.resolve()};
const A=()=>auth; A.GoogleAuthProvider=function(){}; A.FacebookAuthProvider=function(){ this.addScope=()=>{}; }; A.Auth={Persistence:{LOCAL:'local'}};
const F=()=>({collection:cl,doc:p=>mk('users',p),runTransaction:()=>Promise.resolve(),batch:()=>({set(){},update(){},commit:()=>Promise.resolve()}),enablePersistence:()=>Promise.resolve(),settings(){}}); F.FieldValue={serverTimestamp:()=>Date.now(),arrayUnion:()=>[],increment:n=>n,delete:()=>null}; F.Timestamp={now:()=>({toMillis:()=>Date.now()})};
window.firebase={initializeApp(){},auth:A,firestore:F,apps:[1]};
addEventListener('DOMContentLoaded',()=>{ const st=document.createElement('style'); st.textContent='#pj-ov{display:none!important}'; document.head.appendChild(st); });
if(guest) addEventListener('DOMContentLoaded',()=>{ const st=document.createElement('style'); st.textContent='#pbg-login{display:none!important}'; document.head.appendChild(st); });
/* MQTT giả giữa các khung */
const bc=new BroadcastChannel('thu-mq'+(q.get('s')||'')), ret={}, clients=[];
const dl=(t,p)=>clients.forEach(c=>c._d(t,p));
bc.onmessage=e=>{ const m=e.data; if(m.t==='pub'){ if(m.r){ if(m.p==='') delete ret[m.k]; else ret[m.k]=m.p; } dl(m.k,m.p); } else if(m.t==='sync') Object.entries(ret).forEach(([k,p])=>bc.postMessage({t:'pub',k,p,r:1})); };
class C{ constructor(){ this.h={}; this.S=[]; this.connected=false; clients.push(this); setTimeout(()=>{ this.connected=true; this._e('connect'); },60); }
 on(e,f){ (this.h[e]=this.h[e]||[]).push(f); return this; } once(e,f){ return this.on(e,f); } _e(e,...a){ (this.h[e]||[]).slice().forEach(f=>f(...a)); }
 _d(t,p){ if(this.S.some(x=>x===t||(/[+#]$/.test(x)&&t.startsWith(x.slice(0,-1))))) this._e('message',t,{toString:()=>p}); }
 subscribe(x,o,cb){ if(typeof o==='function') cb=o; [].concat(x).forEach(y=>this.S.push(y)); cb&&cb(null,[]); Object.entries(ret).forEach(([k,p])=>this._d(k,p)); bc.postMessage({t:'sync'}); return this; }
 unsubscribe(x){ this.S=this.S.filter(y=>y!==x); return this; }
 publish(t,p,o,cb){ if(typeof o==='function'){ cb=o; o={}; } p=String(p==null?'':p); const r=!!(o&&o.retain); if(r){ if(p==='') delete ret[t]; else ret[t]=p; } bc.postMessage({t:'pub',k:t,p,r}); clients.forEach(c=>{ if(c!==this) c._d(t,p); }); setTimeout(()=>this._d(t,p),0); cb&&cb(); return this; }
 end(f,o,cb){ this.connected=false; const i=clients.indexOf(this); if(i>=0) clients.splice(i,1); [f,o,cb].forEach(x=>typeof x==='function'&&x()); } reconnect(){} }
window.mqtt={connect:()=>new C()};
/* người thật giả lập trên kênh "đang online" không cần: các khung khác tự báo */
})();

/* phòng AI giả để thử đếm ngược */
if(/[?&]aip=1/.test(location.search)){ let X; Object.defineProperty(window,'PBG_AI',{configurable:true,get:()=>X,set:v=>{ X=v; const r=v.room; v.room=(g,code)=>r.call(v,g,code)||{g,code,target:4,ais:v.pick(g,3,[])}; }}); }
