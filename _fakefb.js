/* TEST ONLY - Firebase giả cho thử luồng đăng nhập. Không deploy. */
(function(){ if(window.firebase&&window.firebase.__fake) return;
  const KEY='__fakefb', st=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } }, sv=o=>{ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} };
  const merge=(a,b)=>{ for(const k in b){ const v=b[k]; if(v&&v.__inc!=null){ a[k]=(+a[k]||0)+v.__inc; } else if(v&&v.__ts){ a[k]={toMillis:()=>Date.now(),_ms:Date.now()}; } else if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])) merge(a[k],v); else a[k]=v; } return a; };
  const snapDoc=(p)=>{ const d=st()[p]; return {id:p.split('/').pop(),exists:!!d,data:()=>d?JSON.parse(JSON.stringify(d)):undefined,ref:docRef(p)}; };
  const empty={docs:[],empty:true,size:0,forEach(){},docChanges:()=>[]};
  function query(p){ const q={ where:()=>q, orderBy:()=>q, limit:()=>q, startAfter:()=>q, get:()=>Promise.resolve(empty), onSnapshot:(cb)=>{ setTimeout(()=>{ try{ (cb.next||cb)(empty); }catch(e){} },10); return ()=>{}; }, doc:id=>docRef(p+'/'+id), add:v=>{ const id='a'+Math.random().toString(36).slice(2,9); return docRef(p+'/'+id).set(v).then(()=>docRef(p+'/'+id)); } }; return q; }
  function docRef(p){ const r={ id:p.split('/').pop(), path:p, get parent(){ return query(p.split('/').slice(0,-1).join('/')); },
    get:()=>Promise.resolve(snapDoc(p)),
    set:(v,o)=>{ const s=st(); s[p]=(o&&o.merge)?merge(s[p]||{},v):merge({},v); sv(s); (window.__fbw=window.__fbw||[]).push(['set',p,JSON.stringify(v).slice(0,300)]); return Promise.resolve(); },
    update:(v)=>{ const s=st(); const o=s[p]||{}; for(const k in v){ const ks=k.split('.'); let t=o; ks.slice(0,-1).forEach(x=>{ t=t[x]=t[x]||{}; }); const last=ks[ks.length-1]; const m={}; m[last]=v[k]; merge(t,m); } s[p]=o; sv(s); (window.__fbw=window.__fbw||[]).push(['update',p,JSON.stringify(v).slice(0,300)]); return Promise.resolve(); },
    delete:()=>{ const s=st(); delete s[p]; sv(s); return Promise.resolve(); },
    onSnapshot:(cb)=>{ setTimeout(()=>{ try{ (cb.next||cb)(snapDoc(p)); }catch(e){} },10); return ()=>{}; },
    collection:c=>query(p+'/'+c) }; return r; }
  const db={ collection:c=>query(c), doc:p=>docRef(p), batch:()=>{ const ops=[]; return {set:(r,v,o)=>ops.push(()=>r.set(v,o)),update:(r,v)=>ops.push(()=>r.update(v)),delete:r=>ops.push(()=>r.delete()),commit:()=>Promise.all(ops.map(f=>f()))}; }, runTransaction:f=>f({get:r=>r.get(),set:(r,v,o)=>r.set(v,o),update:(r,v)=>r.update(v)}), enablePersistence:()=>Promise.resolve(), settings(){} };
  const U={uid:'test-phi',email:'test@example.invalid',displayName:'Phi Test',getIdToken:()=>Promise.resolve('fake')};
  const auth={ currentUser:U, setPersistence:()=>Promise.resolve(), onAuthStateChanged:cb=>{ setTimeout(()=>cb(U),50); return ()=>{}; }, signOut:()=>Promise.resolve(), signInWithEmailAndPassword:()=>Promise.resolve({user:U}), signInWithPopup:()=>Promise.resolve({user:U}), signInWithRedirect:()=>Promise.resolve(), getRedirectResult:()=>Promise.resolve({user:null}) };
  const fsF=()=>db; fsF.FieldValue={ serverTimestamp:()=>({__ts:1}), increment:n=>({__inc:n}), arrayUnion:(...a)=>a, arrayRemove:()=>[], delete:()=>null }; fsF.Timestamp={now:()=>({toMillis:()=>Date.now()})};
  const aF=()=>auth; aF.Auth={Persistence:{LOCAL:'local'}}; aF.GoogleAuthProvider=function(){ this.addScope=()=>{}; this.setCustomParameters=()=>{}; }; aF.FacebookAuthProvider=aF.GoogleAuthProvider; aF.EmailAuthProvider={};
  window.firebase={__fake:1, initializeApp:()=>({}), apps:[1], auth:aF, firestore:fsF };
})();
