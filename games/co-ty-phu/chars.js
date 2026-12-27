/* ===================== CỜ TỶ PHÚ — NHÂN VẬT 3D CÓ XƯƠNG (lớp WebGL đặt trùng camera với ảnh bàn) =====================
   - Mô hình GLB rig + AnimationMixer, crossfade giữa trạng thái, quỹ đạo liên tục, xoay bằng slerp.
   - Cùng phép chiếu với ảnh nền: camera trực giao, K=108 px/đơn vị, ELEV=36°, khung 2560x1600, tâm (1280, 823.8).
   - API: window.CHARS = {ready, init, set, walk, play, turn, jail, hide, scale, lowfx}
*/
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const K=108, W=2560, CX=1280, TH=.08, R2=Math.SQRT1_2;
let ELEV=36*Math.PI/180, H=1600, CY=823.8;
const MODELS=['meo','cho','tho','gau','cao','gautruc','hamster','canhcut'];   /* bộ thú chibi tự dựng (Blender), cùng màu nhà */
const RECOLOR=false;
const SC=.70;
const HC=(window.TPCHAR||[]).length?window.TPCHAR.map(x=>x.c):['#EF8A32','#3478D4','#ED74AC','#32965D','#DA4545','#23AF9B','#EDB829','#8054CC'];   /* màu nhà của 6 quân: trang phục nhân vật nhuộm cùng màu */                     /* chiều cao nhân vật ≈ 1.3–1.5 nhà */
let CAM_YAW=Math.PI/4;         /* hướng nhìn về camera (+x,+z) */
const lowfx=()=>{ try{ return document.documentElement.classList.contains('nhe-off')||localStorage.getItem('tp-lowfx')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };

let lblBox=null, pending={}, haloTex=null;
function haloTexture(){ if(haloTex) return haloTex; const cv=document.createElement('canvas'); cv.width=cv.height=128; const q=cv.getContext('2d'); const g=q.createRadialGradient(64,64,6,64,64,64); g.addColorStop(0,'rgba(255,226,120,.9)'); g.addColorStop(.3,'rgba(255,200,70,.5)'); g.addColorStop(.7,'rgba(255,180,40,.12)'); g.addColorStop(1,'rgba(255,170,30,0)'); q.fillStyle=g; q.fillRect(0,0,128,128); haloTex=new THREE.CanvasTexture(cv); return haloTex; } const V3=new THREE.Vector3();
let renderer, scene, camera, clock, mixers=[], chars=[], cache={}, loader, canvas, running=false, lastT=0, ready=false, sun, arrowGeo, arrowMat, outlineMat;

function cam(){ const c=new THREE.OrthographicCamera(-CX/K,(W-CX)/K,CY/K,-(H-CY)/K,.1,200); const n=new THREE.Vector3(Math.cos(ELEV)*Math.sin(CAM_YAW),Math.sin(ELEV),Math.cos(ELEV)*Math.cos(CAM_YAW)); c.position.copy(n.multiplyScalar(80)); c.lookAt(0,0,0); c.updateProjectionMatrix(); return c; }

function init(bd){
  if(renderer) return;
  canvas=document.createElement('canvas'); canvas.id='chars3d'; canvas.style.cssText='position:absolute;left:0;top:0;width:2560px;height:1600px;pointer-events:none;z-index:25';
  bd.appendChild(canvas);
  lblBox=document.createElement('div'); lblBox.id='chars-lbl'; lblBox.style.cssText='position:absolute;left:0;top:0;width:2560px;height:1600px;pointer-events:none;z-index:26;overflow:visible'; bd.appendChild(lblBox);
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.02;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene(); camera=cam(); clock=new THREE.Clock();
  scene.add(new THREE.HemisphereLight('#e6f0fb','#d4b48c',.95));
  sun=new THREE.DirectionalLight('#fff0d0',2.6); sun.position.set(-13,15,17); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
  const s=sun.shadow.camera; s.left=-8; s.right=8; s.top=8; s.bottom=-8; s.near=1; s.far=80; sun.shadow.bias=-.0006; sun.shadow.normalBias=.03; sun.shadow.radius=3; scene.add(sun);
  scene.add(new THREE.AmbientLight('#ffffff',.38));
  /* đèn ven (rim) từ phía sau để nhân vật tách khỏi nền */ { const rim=new THREE.DirectionalLight('#ffffff',1.1); rim.position.set(8,10,-9); scene.add(rim); } 
  /* mặt nhận bóng vô hình: bóng nhân vật đổ cùng hướng nhà cửa trong ảnh nền */
  const shp=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.ShadowMaterial({opacity:.30})); shp.rotation.x=-Math.PI/2; shp.position.y=TH+.002; shp.receiveShadow=true; scene.add(shp);
  arrowGeo=new THREE.ConeGeometry(.09,.18,12); arrowMat=new THREE.MeshStandardMaterial({color:'#ffc43d',emissive:'#ff9a1a',emissiveIntensity:.5,roughness:.4});
  outlineMat=new THREE.MeshBasicMaterial({color:'#ffd76a',side:THREE.BackSide,transparent:true,opacity:.55,depthWrite:false});
  loader=new GLTFLoader();
  setScale(1,1); start();
  const ro=new ResizeObserver(()=>fit()); ro.observe(bd); fit(); addEventListener('pbg-nhe',()=>{ banT=performance.now(); canVe=true; fit(); });
  ready=true;
}
let curPR=0;
function fit(){ if(!renderer||!canvas) return; const r=canvas.getBoundingClientRect(); const s=Math.max(.05,r.width/W); const pr=Math.min(1.6,Math.max(.4,s*(devicePixelRatio||1)))*(lowfx()?.7:1); if(Math.abs(pr-curPR)>.02){ curPR=pr; renderer.setPixelRatio(pr); renderer.setSize(W,H,false); canVe=true; } }
function setScale(){}
/* đổi góc camera (PC 36° / điện thoại dọc 60°): khung bd cao H, gốc bàn chiếu xuống y=CY */
function setProj(o){ ELEV=o.el*Math.PI/180; CAM_YAW=(o.yaw===0?0:Math.PI/4); for(const q of chars){ if(q){ q.tyaw=CAM_YAW; } } H=o.H; CY=o.cy; if(!renderer||!canvas) return; camera=cam(); canvas.style.height=H+'px'; if(lblBox) lblBox.style.height=H+'px'; curPR=0; fit(); }

/* nhuộm phần trang phục (ô màu bão hoà, không phải da/kim loại) sang màu nhà của người chơi */
const texCache={};
function recolor(img,hex,key){ if(texCache[key]) return texCache[key]; const cv=document.createElement('canvas'); cv.width=img.width; cv.height=img.height; const q=cv.getContext('2d'); q.drawImage(img,0,0); const d=q.getImageData(0,0,cv.width,cv.height), p=d.data;
  const T=hex2hsl(hex);
  for(let i=0;i<p.length;i+=4){ const [h,sa,l]=rgb2hsl(p[i],p[i+1],p[i+2]); if(sa<.42) continue; if(h>=10&&h<=42&&l>.45) continue; /* da */
    const ns=Math.min(1,sa*.55+T[1]*.55), nl=Math.min(.92,Math.max(.08,l*.8+T[2]*.25)); const [r,g,b]=hsl2rgb(T[0],ns,nl); p[i]=r; p[i+1]=g; p[i+2]=b; }
  q.putImageData(d,0,0); const t=new THREE.CanvasTexture(cv); t.flipY=false; t.colorSpace=THREE.SRGBColorSpace; t.magFilter=THREE.LinearFilter; texCache[key]=t; return t; }
function rgb2hsl(r,g,b){ r/=255;g/=255;b/=255; const mx=Math.max(r,g,b),mn=Math.min(r,g,b); let h=0,s=0; const l=(mx+mn)/2; if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); if(mx===r) h=(g-b)/d+(g<b?6:0); else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h*=60; } return [h,s,l]; }
function hsl2rgb(h,s,l){ h/=360; const f=(p,q,t)=>{ if(t<0)t+=1; if(t>1)t-=1; if(t<1/6) return p+(q-p)*6*t; if(t<1/2) return q; if(t<2/3) return p+(q-p)*(2/3-t)*6; return p; }; let r,g,b; if(s===0){ r=g=b=l; } else { const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q; r=f(p,q,h+1/3); g=f(p,q,h); b=f(p,q,h-1/3); } return [Math.round(r*255),Math.round(g*255),Math.round(b*255)]; }
function hex2hsl(x){ const n=parseInt(x.slice(1),16); return rgb2hsl(n>>16&255,n>>8&255,n&255); }
function load(name){ if(cache[name]) return cache[name]; cache[name]=new Promise((res,rej)=>loader.load('assets/chars/'+name+'.glb?v=7',g=>res(g),undefined,rej)); return cache[name]; }

/* tạo một nhân vật từ GLB (clone có skeleton) */
async function make(tk){
  const g=await load(MODELS[tk%MODELS.length]);
  const {clone}=await import('three/addons/utils/SkeletonUtils.js').catch(()=>({clone:null}));
  const model=clone?clone(g.scene):g.scene.clone(true);
  const mname=MODELS[tk%MODELS.length];
  model.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; o.frustumCulled=false; if(o.material&&o.material.isMeshStandardMaterial){ const m=o.material.clone(); m.roughness=Math.min(m.roughness,.62); m.emissive=m.color.clone(); m.emissiveIntensity=.05; o.material=m; } if(RECOLOR&&o.material&&o.material.map&&o.material.map.image){ const m=o.material.clone(); m.map=recolor(o.material.map.image,HC[tk%6],mname+':'+tk); m.needsUpdate=true; o.material=m; } }
    /* ẩn vũ khí, đồ cầm tay của bộ KayKit */ if(/Crossbow|Knife|Throwable|Sword|Axe|Shield|Staff|Wand|Spellbook|Arrow|Quiver|Mug|Bow|Dagger|Hammer/i.test(o.name)) o.visible=false; });
  model.scale.setScalar(SC);
  const grp=new THREE.Group(); grp.add(model);
  /* bóng tiếp xúc mềm dưới chân (ngoài bóng đổ thật) */
  const blob=new THREE.Mesh(new THREE.CircleGeometry(.26,24),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.18,depthWrite:false})); blob.rotation.x=-Math.PI/2; blob.position.y=TH+.004; grp.add(blob);
  const mixer=new THREE.AnimationMixer(model); const acts={}; g.animations.forEach(a=>{ acts[a.name]=mixer.clipAction(a); });
  /* vầng sáng dưới chân khi đang di chuyển (sprite cộng sáng) + danh sách vật liệu để tăng sáng */
  const mats=[]; model.traverse(o=>{ if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial) mats.push(o.material); });
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({map:haloTexture(),transparent:true,opacity:0,depthWrite:false,blending:THREE.NormalBlending})); halo.rotation.x=-Math.PI/2; halo.position.y=TH+.006; grp.add(halo);
  const c={tk,grp,model,mixer,acts,cur:null,blob,halo,mats,glow:0,path:null,yaw:CAM_YAW,tyaw:CAM_YAW,idleT:4+Math.random()*5,arrow:null,outline:null,jail:false,hidden:false,oneShot:null,sc:1};
  mixers.push(mixer); scene.add(grp);
  const idle=acts.Idle; if(idle){ idle.timeScale=.9+Math.random()*.2; idle.play(); idle.time=Math.random()*idle.getClip().duration; c.cur=idle; }
  model.rotation.y=CAM_YAW;
  return c; }

function fade(c,name,opt={}){ const a=c.acts[name]; if(!a) return null; if(c.cur===a&&!opt.restart) return a;
  a.reset(); a.enabled=true; a.setLoop(opt.once?THREE.LoopOnce:THREE.LoopRepeat, Infinity); a.clampWhenFinished=!!opt.once; a.timeScale=opt.ts||1;
  if(c.cur&&c.cur!==a){ a.crossFadeFrom(c.cur,opt.dur??.18,true); } a.play(); c.cur=a; return a; }

/* ---- API ---- */
const api={
  setProj,
  get ready(){ return ready; },
  init,
  lowfx,
  /* tạo/đặt nhân vật ngay tại toạ độ thế giới (x,z); tk = kiểu quân */
  async set(k,tk,x,z,opt={}){ let c=chars[k]; if(c&&c.tk!==tk){ scene.remove(c.grp); mixers=mixers.filter(m=>m!==c.mixer); if(c.lbl) c.lbl.remove(); chars[k]=null; c=null; }
    if(!c){ /* chống gọi chồng khi model đang tải: dùng chung một promise cho cùng ghế */
      if(!pending[k]||pending[k].tk!==tk){ pending[k]={tk,p:make(tk)}; } const pk=pending[k]; c=await pk.p; if(pending[k]===pk) pending[k]=null;
      if(chars[k]&&chars[k]!==c){ if(chars[k].tk===tk){ scene.remove(c.grp); mixers=mixers.filter(m=>m!==c.mixer); c=chars[k]; } else { const o=chars[k]; scene.remove(o.grp); mixers=mixers.filter(m=>m!==o.mixer); if(o.lbl) o.lbl.remove(); } }
      chars[k]=c; }
    c.hidden=false; c.grp.visible=true; if(c.lbl) c.lbl.style.display='';
    if(c.path){ /* đang đi: không dịch chuyển/huỷ đường đi (nếu không walk sẽ không bao giờ báo xong, quân bị kẹt) */ return c; }
    const far=Math.hypot(c.grp.position.x-x,c.grp.position.z-z);
    if(c.placed&&far>.005&&far<2.5&&opt.smooth!==false){ c.glide={fx:c.grp.position.x,fz:c.grp.position.z,tx:x,tz:z,t0:performance.now(),dur:420}; } else { c.glide=null; c.grp.position.set(x,TH,z); }
    c.placed=true; if(opt.yaw!==undefined){ c.yaw=c.tyaw=opt.yaw; c.model.rotation.y=opt.yaw; } else { c.tyaw=CAM_YAW; }
    return c; },
  /* đi theo quỹ đạo liên tục: pts = [[x,z],...] (điểm đầu = vị trí hiện tại), msPerCell, cb.cell(i) khi qua mốc i, cb.done() */
  walk(k,pts,msPerCell,cb={}){ const c=chars[k]; if(!c||pts.length<2){ cb.done&&cb.done(); return; }
    /* bo góc nhẹ: thay điểm góc bằng 2 điểm trước/sau để đường cong mềm */
    const P=[]; for(let i=0;i<pts.length;i++){ const p=new THREE.Vector3(pts[i][0],TH,pts[i][1]); if(i>0&&i<pts.length-1){ const a=new THREE.Vector3(pts[i-1][0],TH,pts[i-1][1]), b=new THREE.Vector3(pts[i+1][0],TH,pts[i+1][1]); const d1=a.clone().sub(p).normalize(), d2=b.clone().sub(p).normalize(); if(d1.dot(d2)>-.95){ P.push(p.clone().add(d1.multiplyScalar(.22))); P.push(p.clone().add(d2.multiplyScalar(.22))); continue; } } P.push(p); }
    const curve=new THREE.CatmullRomCurve3(P,false,'centripetal',.3); const len=curve.getLength(); const n=pts.length-1, T=n*msPerCell;
    const run=msPerCell<=260; const a=fade(c,run?'Running_A':'Walking_A',{dur:.14}); const base=run?1.5:.8; /* tốc độ chân (đơn vị/giây) ở scale 1, thú chibi sải ngắn */
    const v=len/(T/1000); if(a) a.timeScale=Math.min(3.0,Math.max(.6,v/(base*SC)));
    /* mốc ô: chia theo chiều dài tích luỹ của từng đoạn */
    const marks=[0]; let acc=0; for(let i=1;i<pts.length;i++){ acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); marks.push(acc); } const tot=marks[marks.length-1]||1;
    c.path={curve,len,T,t0:performance.now(),marks:marks.map(m=>m/tot),next:1,cb,lastU:0,v};
  },
  /* animation sự kiện ngắn rồi về idle */
  play(k,name,opt={}){ const c=chars[k]; if(!c) return; const map={cheer:'Cheer',hit:'Hit_A',pickup:'PickUp',jump:'Jump_Full_Short',interact:'Interact',sitdown:'Sit_Floor_Down',standup:'Sit_Floor_StandUp'}; const nm=map[name]||name; const a=fade(c,nm,{once:true,dur:.15,ts:opt.ts||1,restart:true}); if(!a) return;
    c.oneShot={a,back:opt.back||'Idle',hold:!!opt.hold}; },
  turn(k){ chars.forEach((c,i)=>{ if(!c) return; const on=i===k&&!c.hidden; if(on&&!c.arrow){ const m=new THREE.Mesh(arrowGeo,arrowMat); m.rotation.x=Math.PI; m.position.y=1.55*SC+.22; c.grp.add(m); c.arrow=m; } if(!on&&c.arrow){ c.grp.remove(c.arrow); c.arrow=null; }
    if(on&&!c.outline){ const o=c.model.clone(false); c.model.traverse(x=>{ if(x.isSkinnedMesh&&x.visible){ const m=new THREE.SkinnedMesh(x.geometry,outlineMat); m.bind(x.skeleton,x.bindMatrix); m.scale.setScalar(1.06); m.frustumCulled=false; x.parent.add(m); (c._ol=c._ol||[]).push(m); } }); c.outline=o; }
    if(!on&&c.outline){ (c._ol||[]).forEach(m=>m.parent&&m.parent.remove(m)); c._ol=[]; c.outline=null; } }); },
  jail(k,on){ const c=chars[k]; if(!c||c.jail===on) return; c.jail=on; if(on){ api.play(k,'hit',{back:'Idle'}); /* vào tù: cúi đầu một nhịp rồi đứng buồn */ } else { c.oneShot=null; api.play(k,'jump',{back:'Idle'}); } },
  hide(k,on){ const c=chars[k]; if(!c) return; c.hidden=on; c.grp.visible=!on; if(c.lbl) c.lbl.style.display=on?'none':''; },
  /* bảng tên trên đầu nhân vật: text + màu của con vật */
  label(k,text,color,tcol){ const c=chars[k]; if(!c||!lblBox) return; if(!c.lbl){ c.lbl=document.createElement('div'); c.lbl.className='nmtag'; c.lbl.innerHTML='<i></i><b></b>'; lblBox.appendChild(c.lbl); }
    const b=c.lbl.querySelector('b'); if(b.dataset.t!==text){ b.dataset.t=text; b.textContent=String(text).trim(); } c.lbl.style.setProperty('--nc',color||'#fff'); c.lbl.style.setProperty('--nt',tcol||'#fff'); c.lbl.style.display=c.hidden?'none':''; },
  scale(k,f){ const c=chars[k]; if(!c) return; c.tsc=f; if(c.sc===undefined){ c.sc=f; c.model.scale.setScalar(SC*f); } },
  /* quay mặt theo hướng (radian quanh trục y) */
  face(k,yaw){ const c=chars[k]; if(c) c.tyaw=yaw; },
  bankrupt(k){ const c=chars[k]; if(!c) return; api.play(k,'sitdown',{back:'Sit_Floor_Idle'}); setTimeout(()=>api.hide(k,true),2600); },
  _dbg(k){ const c=chars[k]; return c?{x:+c.grp.position.x.toFixed(3),z:+c.grp.position.z.toFixed(3),sc:c.sc,hidden:c.hidden,glide:!!c.glide,path:!!c.path,glow:+c.glow.toFixed(2),halo:+c.halo.material.opacity.toFixed(2),em:+c.mats[0].emissiveIntensity.toFixed(2),cur:c.cur&&c.cur.getClip?c.cur.getClip().name:String(c.cur)}:null; },
  _raw(k){ return chars[k]; },
  snapshot(){ return renderer?renderer.domElement.toDataURL('image/png'):null; },
};

const qa=new THREE.Quaternion(), qb=new THREE.Quaternion(), AX=new THREE.Vector3(0,1,0);
/* nhịp vẽ: quân đang đi, nhảy, xoay thì vẽ đủ nhịp; cả bàn đứng yên thì 30 hình/giây là đủ cho dáng thở.
   Giảm lag: đang đi 30 hình/giây, đứng yên thì ngừng dáng thở, chỉ vẽ lại khi có gì đổi (canVe) */
let banT=0, canVe=true; ['set','turn','jail','hide','label','scale','face','play'].forEach(k=>{ const f=api[k]; api[k]=function(){ canVe=true; const r=f.apply(this,arguments); if(r&&r.then) r.then(()=>{ canVe=true; },()=>{}); return r; }; }); const dangBan=c=>c&&!c.hidden&&(c.path||c.glide||c.oneShot||c.glow>.01||Math.abs(Math.atan2(Math.sin(c.tyaw-c.yaw),Math.cos(c.tyaw-c.yaw)))>.02||(c.tsc!==undefined&&Math.abs(c.tsc-c.sc)>.002));
function tick(now){ if(!running) return; requestAnimationFrame(tick); if(document.hidden) return; const low=lowfx(); if(chars.some(dangBan)) banT=now; const ban=now-banT<700; if(now-lastT<(ban?(low?30:0):(low?250:30))) return; if(low&&!ban&&!canVe&&now-lastT<3000) return; canVe=false; const dt=Math.min(.05,(now-lastT)/1000||0); lastT=now;
  let active=false; const lbls=[];
  for(const c of chars){ if(!c||c.hidden) continue; active=true;
    if(c.path){ const p=c.path; let u=(now-p.t0)/p.T; if(u>=1) u=1; /* tăng tốc nhẹ – đều – giảm tốc nhẹ */ const e=u<.12?(u/.12)*(u/.12)*.12*.5/.5:u>.88?1-((1-u)/.12)*((1-u)/.12)*.12:u; const ue=Math.max(0,Math.min(1,smooth(u)));
      const pos=p.curve.getPointAt(ue); c.grp.position.copy(pos); const tan=p.curve.getTangentAt(Math.min(.999,ue+.002)); if(tan.lengthSq()>1e-6) c.tyaw=Math.atan2(tan.x,tan.z);
      while(p.next<p.marks.length&&ue>=p.marks[p.next]-1e-4){ const i=p.next++; p.cb.cell&&p.cb.cell(i); }
      if(u>=1){ c.path=null; c.tyaw=CAM_YAW; const l=fade(c,'Jump_Land',{once:true,dur:.1,ts:1.6}); if(l) c.oneShot={a:l,back:'Idle'}; p.cb.done&&p.cb.done(); } }
    else if(c.glide){ const g=c.glide; let u=(now-g.t0)/g.dur; if(u>=1){ u=1; } const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2; c.grp.position.set(g.fx+(g.tx-g.fx)*e,TH,g.fz+(g.tz-g.fz)*e); if(u>=1) c.glide=null; }
    else { c.idleT-=dt; if(c.idleT<=0&&!c.oneShot&&!c.jail&&!low){ c.idleT=6+Math.random()*7; const alt=c.cur===c.acts.Idle?'Unarmed_Idle':'Idle'; fade(c,alt,{dur:.5}); } }
    if(c.oneShot){ const a=c.oneShot.a; if(!a.isRunning()||(a.time>=a.getClip().duration-.02)){ const back=c.oneShot.back; c.oneShot=null; if(!c.path) fade(c,back,{dur:.25}); } }
    /* xoay mượt bằng slerp quaternion */
    qa.setFromAxisAngle(AX,c.yaw); qb.setFromAxisAngle(AX,c.tyaw); qa.slerp(qb,Math.min(1,dt*(c.path?14:6))); const e=new THREE.Euler().setFromQuaternion(qa); c.yaw=e.y; c.model.rotation.y=c.yaw;
    if(c.arrow) c.arrow.position.y=1.55*SC+.22+Math.sin(now/300)*.05;
    if(c.tsc!==undefined&&Math.abs(c.tsc-c.sc)>.002){ c.sc+=(c.tsc-c.sc)*Math.min(1,dt*8); c.model.scale.setScalar(SC*c.sc); }
    c.blob.scale.setScalar(c.sc);
    /* đang đi: sáng lên (emissive + vầng sáng nhấp nhô + to thêm 6%) rồi dịu dần khi dừng */
    { const want=c.path?1:0; c.glow+=(want-c.glow)*Math.min(1,dt*(want?10:4)); const gl=c.glow; for(const m of c.mats) m.emissiveIntensity=.05+gl*.38; c.halo.material.opacity=gl*(.62+Math.sin(now/160)*.1); c.halo.scale.setScalar(c.sc*(1+gl*.15+Math.sin(now/200)*.04*gl)); c.model.scale.setScalar(SC*c.sc*(1+gl*.06)); }
    if(c.lbl){ V3.set(c.grp.position.x,c.grp.position.y+1.55*SC*c.sc+(c.arrow?.5:.2),c.grp.position.z).project(camera); c.lbl.classList.toggle('tdot',!c.arrow&&!c.path); lbls.push({el:c.lbl,x:(V3.x+1)/2*W,y:(1-V3.y)/2*H,w:c.lbl.offsetWidth||140,h:c.lbl.offsetHeight||40}); { const w=window.__lawn, l=lbls[lbls.length-1]; if(w&&(c.arrow||c.path)){ /* nhìn thẳng: bảng tên nằm gọn trên bãi cỏ, không che tên đất */ V3.set(c.grp.position.x,c.grp.position.y,c.grp.position.z).project(camera); const fy=(1-V3.y)/2*H, top=fy<w[1]+90; if(top) l.y=fy+l.h+14; l.x=Math.max(w[0]+l.w/2+6,Math.min(w[2]-l.w/2-6,l.x)); l.y=Math.max(w[1]+l.h+6,Math.min(w[3]-6,l.y)); } } }
  }
  /* bảng tên không đè nhau: thẻ ở dưới giữ chỗ, thẻ sau bị đè thì đẩy lên trên */
  lbls.sort((a,b)=>b.y-a.y); const done=[];
  for(const l of lbls){ let guard=0; while(guard++<6&&done.some(d=>Math.abs(d.x-l.x)<(d.w+l.w)/2+6&&Math.abs(d.y-l.y)<(d.h+l.h)/2+6)) l.y-=l.h+4; { const v=window.__bdVis; if(v&&v[1]-v[0]>l.w) l.x=Math.max(v[0]+l.w/2+8,Math.min(v[1]-l.w/2-8,l.x)); } done.push(l); l.el.style.transform='translate(-50%,-100%) translate('+l.x.toFixed(1)+'px,'+l.y.toFixed(1)+'px)'; }
  if(!low||ban) for(const m of mixers) m.update(dt);
  if(active) renderer.render(scene,camera); }
const smooth=u=>{ /* ease in/out nhẹ (15% đầu, 15% cuối), giữa tuyến tính */ const a=.15; if(u<a) return (u*u)/(2*a)/(1-a); if(u>1-a) return 1-((1-u)*(1-u))/(2*a)/(1-a); return (u-a/2)/(1-a); };
function start(){ if(running) return; running=true; lastT=performance.now(); requestAnimationFrame(tick); }
window.CHARS=api;
export default api;
