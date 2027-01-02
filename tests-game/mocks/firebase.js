(function(){ if(window.firebase) return; let cbs=[],user=null; try{ const e=localStorage.getItem('__mu'); if(e){ let o; try{o=JSON.parse(e);}catch(x2){o=null;} if(o&&o.uid) user={uid:o.uid,email:o.email||'',displayName:o.displayName||o.name||'Phi',photoURL:o.photoURL||null,updateProfile:()=>Promise.resolve()}; else user={uid:'u_'+e.split('@')[0],email:e,displayName:null,photoURL:null,updateProfile:()=>Promise.resolve()}; } }catch(x){}
 const doc={get:()=>Promise.resolve({exists:false,data:()=>null}),set:()=>Promise.resolve(),collection:()=>({onSnapshot:()=>()=>{},doc:()=>doc}),onSnapshot:()=>()=>{}};
 const col={doc:()=>doc,orderBy:()=>col,limit:()=>col,where:()=>col,get:()=>Promise.resolve({docs:[]})};
 doc.parent=col;
 const auth={onAuthStateChanged(f){cbs.push(f);setTimeout(()=>f(user),+localStorage.getItem('__mucham')||50);return()=>{}},setPersistence:()=>Promise.resolve(),
  signInWithEmailAndPassword(e){try{localStorage.setItem('__mu',e)}catch(x){} user={uid:'u_'+e.split('@')[0],email:e,displayName:null,photoURL:null,updateProfile:()=>Promise.resolve()};cbs.forEach(f=>f(user));return Promise.resolve({user})},
  createUserWithEmailAndPassword(e){return this.signInWithEmailAndPassword(e)},sendPasswordResetEmail:()=>Promise.resolve(),signOut(){user=null;cbs.forEach(f=>f(null));return Promise.resolve()},signInWithPopup(){return this.signInWithEmailAndPassword('google@x.com')}};
 const a=()=>auth; a.GoogleAuthProvider=function(){}; a.FacebookAuthProvider=function(){this.addScope=()=>{}}; a.Auth={Persistence:{LOCAL:'local',SESSION:'session'}};
 window.firebase={initializeApp:()=>{},auth:a,firestore:()=>({collection:()=>col,doc:()=>doc})};
 window.firebase.firestore.FieldValue={serverTimestamp:()=>0,arrayUnion:()=>0,increment:()=>0};
})();
