import {THREE,YAW,B,M,EM,GOLD,rnd,setSeed,pick,LAN,lantern,lanternString,lampPost,tree,bush,shophouse} from './lib.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const pos=i=> i<=10?[11,11-i]: i<=20?[11-(i-10),1]: i<=30?[1,1+(i-20)]:[1+(i-30),11];
export const tc=i=>{ const [r,c]=pos(i); return [c-6,r-6]; };
export const outDir=i=> i%10===0?null: i<10?[0,1]: i<20?[-1,0]: i<30?[0,-1]:[1,0];
/* ô đất dài, ô góc to: slot theo cạnh */
export const EU=1.0, DU=1.46, TU=2*DU+9*EU;
const SW=k=>(k===0||k===10)?DU:EU;
const SS=k=>{ let s=0; for(let j=0;j<k;j++) s+=SW(j); return s; };
export const cellGeo=i=>{ const p=pos(i), ci=p[1]-1, ri=p[0]-1; return {x:SS(ci)+SW(ci)/2-TU/2, z:SS(ri)+SW(ri)/2-TU/2, w:SW(ci), d:SW(ri)}; };
const KIND=['go','p','chest','p','tax','r','p','chance','p','p','jail','p','ue','p','p','r','p','chest','p','p','park','p','chance','p','p','r','p','p','uw','p','gojail','p','p','chest','p','r','chance','p','tax','p'];
const GRP={1:'brown',3:'brown',6:'lblue',8:'lblue',9:'lblue',11:'pink',13:'pink',14:'pink',16:'orange',18:'orange',19:'orange',21:'red',23:'red',24:'red',26:'yellow',27:'yellow',29:'yellow',31:'green',32:'green',34:'green',37:'dblue',39:'dblue'};
const COL={brown:'#9a6240',lblue:'#7fcdf2',pink:'#e7479f',orange:'#f58a26',red:'#e0352f',yellow:'#f6d21c',green:'#1fa55a',dblue:'#2c5fd6',r:'#454a5e',u:'#8f96a8'};
export const TH=.08, G=-.30;
const dkc=c=>'#'+[1,3,5].map(k=>Math.round(parseInt(c.substr(k,2),16)*.72).toString(16).padStart(2,'0')).join('');
const FAR=[-.17,-.17];

function texCanvas(S,fn){ const cv=document.createElement('canvas'); cv.width=cv.height=S; fn(cv.getContext('2d'),S); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function signTex(txt,bg,fg,font='bold 150px "Baloo 2",Arial'){ return texCanvas(256,(q,S)=>{ q.fillStyle=bg; q.fillRect(0,0,S,S); q.fillStyle=fg; q.font=font; q.textAlign='center'; q.textBaseline='middle'; q.fillText(txt,S/2,S/2+10); }); }

/* ---------- vật trang trí trên các ô đặc biệt ---------- */
function propGo(){ const b=new B();
  b.cyl(.5,.54,.05,'#b9a98a',0,0,0,24);
  [-1,1].forEach(s=>{ b.cyl(.06,.08,.74,'#c5362b',s*.3,.03,0,12); b.cyl(.095,.095,.06,GOLD(),s*.3,.03,0,12); b.cyl(.09,.09,.05,GOLD(),s*.3,.72,0,12); });
  b.box(.88,.13,.17,'#c5362b',0,.69,0);
  b.rbox(.54,.16,.04,EM('#ffd86a',1.25),0,.69,.105,.02).castShadow=false;
  b.roof(1.02,.18,.38,'#3c2a3a',0,.82,0); b.box(.94,.045,.07,GOLD(),0,1.0,0);
  b.roof(.68,.16,.3,'#4a3550',0,1.0,0); b.cyl(.022,.022,.12,GOLD(),0,1.18,0,6); b.sph(.055,GOLD(),0,1.28,0);
  lantern(b,-.22,.48,.1,'#ff5340',.64,.9); lantern(b,.22,.48,.1,'#ffae2b',.64,.9);
  b.glow(0,.69,.16,'#ffcf6a',1.1,.5); return b; }
function propJail(){ const b=new B();
  const W=1.4, D=1.3, bh=.48, bar='#363c49', frame='#242833';
  b.rbox(W,.07,D,'#8b93a6',0,0,0,.03);                 // nền đá
  b.rbox(W-.1,.02,D-.1,'#737a8a',0,.07,0,.02);         // sàn trong
  // 4 cạnh song sắt đứng + 2 thanh ngang (MỞ NÓC, không mái)
  const side=(x,z,len,horiz)=>{ const n=Math.max(4,Math.round(len/0.135));
    for(let i=0;i<=n;i++){ const t=-len/2+i*len/n; b.cyl(.022,.022,bh,bar,horiz?x+t:x,.07,horiz?z:z+t,8); }
    [.1,.07+bh-.02].forEach(y=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(horiz?len:.05,.045,horiz?.05:len),M(frame)); m.position.set(x,y,z); m.castShadow=true; b.g.add(m); }); };
  side(0,-D/2,W,true); side(0,D/2,W,true); side(-W/2,0,D,false); side(W/2,0,D,false);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>b.box(.06,bh+.12,.06,frame,sx*W/2,.07,sz*D/2));  // cột góc
  b.cyl(.05,.05,.04,GOLD(),W/2-.03,.22,.04,12); b.cyl(.022,.03,.05,GOLD(),W/2-.03,.26,.04,10);        // ổ khóa vàng mặt trước
  lantern(b,-W/2,.07+bh+.14,-D/2,'#ffae2b',.5,.85);     // đèn lồng cột sau
  return b; }
function propPark(){ const b=new B();
  b.box(.64,.014,.5,'#39414f',0,0,.04); for(let i=0;i<5;i++) b.box(.022,.016,.4,'#e6ebf3',-.26+i*.13,0,.04);
  b.box(.64,.02,.03,'#f2c84a',0,.006,-.19);
  b.cyl(.026,.032,.6,'#2a2d3a',-.27,0,-.16,8);
  const sg=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.03),[M('#2a62d8'),M('#2a62d8'),M('#2a62d8'),M('#2a62d8'),new THREE.MeshStandardMaterial({map:signTex('P','#2a62d8','#ffffff'),emissive:'#ffffff',emissiveMap:signTex('P','#1b47a8','#ffffff'),emissiveIntensity:.85}),M('#2a62d8')]); b.add(sg,-.27,.6,-.16);
  /* xe cute tròn */
  b.rbox(.46,.14,.26,'#ef6a6a',.07,.06,.07,.07); b.rbox(.3,.15,.24,'#ff8a8a',.02,.17,.07,.07); b.rbox(.26,.09,.25,EM('#bfe8ff',.55),.02,.19,.07,.05).castShadow=false;
  [[-.1,-.07],[.22,-.07],[-.1,.21],[.22,.21]].forEach(([x,z])=>{ const w=b.cyl(.055,.055,.035,'#1c1c22',x,0,z,14); w.rotation.x=Math.PI/2; w.position.y=.055; b.cyl(.025,.025,.04,'#cfd6e0',x,.055,z,10).rotation.x=Math.PI/2; });
  b.sph(.025,EM('#fff3c0',3),.31,.1,.0).castShadow=false; b.sph(.025,EM('#fff3c0',3),.31,.1,.14).castShadow=false;
  b.sph(.02,EM('#ff5a5a',2),-.17,.1,.0).castShadow=false; return b; }
function propGoJail(){ const b=new B();
  b.cyl(.44,.48,.05,'#b9a98a',0,0,0,20);
  b.rbox(.36,.56,.36,'#2d4f9e',-.08,.03,-.08,.04); b.box(.44,.05,.44,'#1d3572',-.08,.59,-.08); b.hip(.5,.16,.5,'#16284e',-.08,.64,-.08);
  b.box(.22,.2,.02,EM('#cfe8ff',1.05),-.08,.28,.112).castShadow=false;
  b.cyl(.05,.05,.07,EM('#ff3b30',2.6),-.15,.66,-.08,10).castShadow=false; b.cyl(.05,.05,.07,EM('#3b7bff',2.6),-.01,.66,-.08,10).castShadow=false; b.glow(-.15,.72,-.08,'#ff3b30',.5,.8); b.glow(-.01,.72,-.08,'#3b7bff',.5,.8);
  /* thanh chắn sọc nghiêng */
  b.cyl(.035,.045,.26,'#20222e',.26,.03,.22,10);
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.64,.05,.06),M('#e23b30')); bar.rotation.z=-.5; b.add(bar,.5,.34,.22);
  for(let i=0;i<4;i++){ const st=new THREE.Mesh(new THREE.BoxGeometry(.07,.052,.062),M('#f4f4f4')); st.rotation.z=-.5; b.add(st,.28+i*.15,.22+i*.082,.22); }
  b.cyl(.06,.06,.03,'#3a3f52',.26,.03,.22,10); return b; }
function propTrain(){ const b=new B(); b.box(.7,.02,.05,'#3a3f52',0,0,-.09); b.box(.7,.02,.05,'#3a3f52',0,0,.09); for(let i=0;i<6;i++) b.box(.05,.015,.3,'#5a4630',-.3+i*.12,0,0);
  b.rbox(.26,.2,.2,'#c8372d',-.14,.07,0,.03); b.box(.3,.03,.24,'#3a1d1a',-.14,.27,0); b.box(.1,.09,.02,EM('#ffd486',1.4),-.14,.15,.102).castShadow=false;
  const bo=b.cyl(.085,.085,.32,'#2c3a4f',.12,.0,0,16); bo.rotation.z=Math.PI/2; bo.position.y=.16; b.cyl(.03,.04,.12,'#20222e',.2,.24,0,10); b.cyl(.045,.03,.03,'#e2b04a',.2,.36,0,10);
  b.sph(.03,EM('#fff0b8',3),.285,.16,0).castShadow=false; b.glow(.3,.16,0,'#ffe9a8',.4,.8);
  [-.2,-.06,.08,.2].forEach(x=>{ [-.1,.1].forEach(z=>{ const w=b.cyl(.05,.05,.025,'#e2b04a',x,0,z,12); w.rotation.x=Math.PI/2; w.position.y=.05; }); }); return b; }
function propChance(){ const b=new B();
  const gold=M('#ffd64a',{metalness:.45,roughness:.26,emissive:'#ff9e14',emissiveIntensity:.5});
  const g=new THREE.Group();
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.15,.055,16,30,Math.PI*1.5),gold); hook.rotation.z=Math.PI*0.72; hook.position.set(-.01,.2,0); g.add(hook);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.14,16),gold); stem.rotation.z=.12; stem.position.set(.085,.02,0); g.add(stem);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.065,20,16),gold); dot.position.set(.05,-.16,0); g.add(dot);
  g.position.y=.24; g.rotation.y=-Math.PI/4;
  g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } });
  b.g.add(g); b.glow(0,.3,0,'#ffe488',1.05,.5); return b; }
function propChest(){ const b=new B(); const g=new B();
  g.rbox(.44,.24,.3,'#7a4420',0,0,0,.025); g.box(.46,.03,.32,'#5a3016',0,0,0);
  [-.16,0,.16].forEach(x=>g.box(.05,.26,.33,GOLD(),x,0,0)); g.box(.46,.04,.05,GOLD(),0,.24,0);
  const lid=g.cyl(.17,.17,.44,'#8a5226',0,.24,0,20); lid.rotation.z=Math.PI/2;
  [-.16,0,.16].forEach(x=>{ const r=g.cyl(.185,.185,.05,GOLD(),0,.24,0,20); r.rotation.z=Math.PI/2; r.position.x=x; r.scale.set(1,1,1); });
  g.box(.09,.1,.04,GOLD(),0,.13,.155); g.cyl(.02,.02,.03,'#3a2a10',0,.11,.175,8);
  for(let i=0;i<7;i++){ const a=(rnd()-.5)*.3; g.cyl(.045,.045,.016,EM('#ffd84a',1.4,{metalness:.7,roughness:.25}),a,.02+i*.014,.16+(rnd()-.5)*.06,12); }
  g.sph(.05,EM('#ffe27a',1.1),0,.3,0,1,1.1,1).castShadow=false;
  b.put(g,0,0,0,Math.PI/4,.92); b.glow(0,.26,0,'#ffd84a',1.0,.5); return b; }
function propTax(){ const b=new B(); [[-.1,0,6],[.06,.04,9],[.0,-.14,4],[.17,-.1,5]].forEach(([x,z,n])=>{ for(let i=0;i<n;i++) b.cyl(.065,.065,.022,M(i%2?'#e9b949':'#f3cc62',{metalness:.7,roughness:.3}),x+(rnd()-.5)*.012,i*.024,z+(rnd()-.5)*.012,16); });
  b.glow(0,.16,0,'#ffcf5a',.7,.35); return b; }
function propPower(){ const b=new B(); [[-.09,-.09],[.09,-.09],[-.09,.09],[.09,.09]].forEach(([x,z])=>{ const l=b.box(.022,.66,.022,'#7f8798',x*.7,0,z*.7); });
  [.18,.38,.56].forEach((y,i)=>{ b.box(.3-i*.05,.02,.02,'#7f8798',0,y,0); b.box(.02,.02,.3-i*.05,'#7f8798',0,y,0); }); b.box(.46,.025,.03,'#7f8798',0,.6,0);
  const s=new THREE.Shape(); [[.02,.2],[-.08,-.01],[-.01,-.01],[-.04,-.2],[.09,.04],[.01,.04]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}); const m=new THREE.Mesh(g,EM('#ffe14a',2.4)); m.rotation.y=Math.PI/4; b.add(m,.02,.32,.14,false); b.glow(.04,.32,.16,'#ffe14a',.7,.6); return b; }
function propWater(){ const b=new B(); [[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([x,z])=>b.cyl(.016,.016,.34,'#7f8798',x,0,z,6)); b.cyl(.17,.17,.24,'#3f9be0',0,.32,0,20); b.cone(.19,.1,'#2a6fb0',0,.56,0,20); b.cyl(.175,.175,.03,'#d7ecff',0,.4,0,20);
  b.sph(.05,EM('#8fdcff',1.6),0,.44,.175,1,1.3,.5).castShadow=false; return b; }

/* ---------- công viên giữa bàn ---------- */
function parkTex(){ return texCanvas(2048,(q,S)=>{ const u=S/9, C=S/2;
  /* ---- CỎ olive dịu, chuyển sắc rất nhẹ, KHÔNG speckle ---- */
  const gg=q.createRadialGradient(C,C,u*1.0,C,C,u*5.0); gg.addColorStop(0,'#a5c88a'); gg.addColorStop(1,'#91b978'); q.fillStyle=gg; q.fillRect(0,0,S,S);
  for(let i=0;i<26;i++){ q.fillStyle=Math.random()<.5?'rgba(175,200,150,.07)':'rgba(130,160,110,.07)'; q.beginPath(); q.ellipse(Math.random()*S,Math.random()*S,u*(1.2+Math.random()*2.2),u*(.9+Math.random()*1.6),Math.random()*3,0,7); q.fill(); }
  /* ---- 4 LỐI ĐI THẲNG tới 4 góc, lát đá be ---- */
  const PR=1.88;
  const pathTo=(dx,dz)=>{ const n=Math.SQRT1_2, sx=C+dx*n*u*PR, sy=C+dz*n*u*PR, ex=C+dx*u*4.5, ey=C+dz*u*4.5;
    q.lineCap='butt'; q.lineWidth=u*.98; q.strokeStyle='#c9bda2'; q.beginPath(); q.moveTo(sx,sy); q.lineTo(ex,ey); q.stroke();
    q.lineWidth=u*.86; q.strokeStyle='#e7ddcb'; q.beginPath(); q.moveTo(sx,sy); q.lineTo(ex,ey); q.stroke();
    /* ron gạch ngang */
    q.strokeStyle='rgba(150,138,112,.4)'; q.lineWidth=S*.0022; const L=Math.hypot(ex-sx,ey-sy), ux=(ex-sx)/L, uy=(ey-sy)/L, px=-uy, py=ux;
    for(let d=u*.4; d<L; d+=u*.55){ const mx=sx+ux*d, my=sy+uy*d; q.beginPath(); q.moveTo(mx+px*u*.43,my+py*u*.43); q.lineTo(mx-px*u*.43,my-py*u*.43); q.stroke(); } };
  pathTo(1,1); pathTo(1,-1); pathTo(-1,1); pathTo(-1,-1);
  /* ---- QUẢNG TRƯỜNG TRÒN LÁT ĐÁ KEM (đường kính ~33%) ---- */
  q.fillStyle='#c7bca4'; q.beginPath(); q.arc(C,C,u*(PR+.13),0,7); q.fill();
  q.fillStyle='#d8cdbb'; q.beginPath(); q.arc(C,C,u*PR,0,7); q.fill();
  q.strokeStyle='rgba(150,138,112,.35)'; q.lineWidth=S*.004; [PR*.32,PR*.58,PR*.82].forEach(r=>{ q.beginPath(); q.arc(C,C,u*r,0,7); q.stroke(); });
  for(let i=0;i<24;i++){ const a=i/24*6.283; q.beginPath(); q.moveTo(C+Math.cos(a)*u*PR*.32,C+Math.sin(a)*u*PR*.32); q.lineTo(C+Math.cos(a)*u*PR*.82,C+Math.sin(a)*u*PR*.82); q.stroke(); }
  q.fillStyle='rgba(120,110,88,.1)'; q.textAlign='center'; q.textBaseline='middle'; q.font='bold '+(u*.46)+'px Georgia,serif'; q.fillText('1 VÁN',C,C);
  }); }
function fountain(){ const b=new B(); const water=new THREE.MeshStandardMaterial({color:'#5fc3e2',roughness:.05,metalness:.6,transparent:true,opacity:.9}); const jet=new THREE.MeshStandardMaterial({color:'#cfeefb',roughness:.1,metalness:.2,transparent:true,opacity:.6});
  b.cyl(1.05,1.15,.16,'#b9bdc3',0,0,0,28); b.cyl(1.0,1.02,.05,'#a6aab0',0,.14,0,28);
  const w1=new THREE.Mesh(new THREE.CircleGeometry(.96,30),water); w1.rotation.x=-Math.PI/2; w1.position.y=.19; b.g.add(w1);
  [.42,.66,.88].forEach(r=>{ const ring=new THREE.Mesh(new THREE.RingGeometry(r-.025,r,32),new THREE.MeshStandardMaterial({color:'#e2f5fc',transparent:true,opacity:.35,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; ring.position.y=.2; b.g.add(ring); });
  b.cyl(.3,.38,.46,'#b9bdc3',0,.14,0,18); b.cyl(.47,.49,.06,'#c2c6cc',0,.58,0,18); b.cyl(.44,.45,.04,'#a6aab0',0,.62,0,18);
  const w2=new THREE.Mesh(new THREE.CircleGeometry(.4,22),water); w2.rotation.x=-Math.PI/2; w2.position.y=.63; b.g.add(w2);
  b.cyl(.07,.09,.22,'#b2b6bc',0,.62,0,12);
  const stream=(x,z,h,r)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.35,r,h,8),jet); m.position.set(x,.84+h/2,z); m.castShadow=false; b.g.add(m); b.sph(r*1.2,jet,x,.84+h,z).castShadow=false; };
  stream(0,0,.8,.055); for(let i=0;i<6;i++){ const a=i/6*6.283; stream(Math.cos(a)*.17,Math.sin(a)*.17,.42,.03); }
  for(let i=0;i<16;i++){ const a=rnd()*6.28,rr=.18+rnd()*.72; b.sph(.02,jet,Math.cos(a)*rr,.5+rnd()*.55,Math.sin(a)*rr).castShadow=false; }
  return b; }
function gazebo(){ const b=new B(); b.cyl(.62,.66,.1,'#b9a98a',0,0,0,6); for(let i=0;i<6;i++){ const a=i/6*6.283+.52; b.cyl(.035,.035,.72,'#c5362b',Math.cos(a)*.5,.1,Math.sin(a)*.5,8); }
  b.cyl(.6,.6,.05,'#5a2a1c',0,.82,0,6); const r=b.cone(.86,.42,'#33405e',0,.86,0,6); const r2=b.cone(.4,.26,'#3c4a6c',0,1.2,0,6); b.sph(.05,GOLD(),0,1.48,0);
  for(let i=0;i<6;i++){ const a=i/6*6.283; lantern(b,Math.cos(a)*.62,.72,Math.sin(a)*.62,LAN[i%LAN.length],.5,.8); }
  b.sph(.07,EM('#ffe2a6',2.2),0,.74,0).castShadow=false; b.pool(0,.12,0,'#ffb85a',1.1,.5); return b; }
function _star(q,cx,cy,r){ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.42:r; q[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } q.closePath(); q.fill(); }
function cardFace(label,col,sym){ return texCanvas(512,(q,S)=>{ q.fillStyle=col; q.fillRect(0,0,S,S);
  q.strokeStyle='rgba(0,0,0,.55)'; q.lineWidth=18; q.strokeRect(9,9,S-18,S-18); q.strokeStyle='rgba(255,255,255,.95)'; q.lineWidth=10; q.strokeRect(34,34,S-68,S-68);
  q.fillStyle='rgba(255,255,255,.95)';
  if(sym==='q'){ q.textAlign='center'; q.textBaseline='middle'; q.font='bold 320px Georgia,serif'; q.fillText('?',S/2,S*.4); }
  else { _star(q,S/2,S*.4,S*.26); }
  q.fillStyle='#fff6e6'; q.textAlign='center'; q.textBaseline='middle'; q.font='bold 86px Arial'; q.fillText(label,S/2,S*.82); }); }
function cardDeck(label,col,sym){ const b=new B();
  b.rbox(1.02,.06,1.32,M('#a9a192',{roughness:.92}),0,0,0,.14);                 /* bệ đá */
  const n=13, ex=.004; for(let i=0;i<n;i++) b.rbox(.8,.022,1.06,M(i%2?'#ece2c8':'#d9ceb2',{roughness:.6}),i*ex,.07+i*.022,0,.07);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(.76,1.02),new THREE.MeshStandardMaterial({map:cardFace(label,col,sym),roughness:.5})); top.rotation.x=-Math.PI/2; top.position.set(n*ex,.07+n*.022+.002,0); b.g.add(top);
  return b; }
function bench(){ const b=new B(); b.box(.5,.04,.16,'#7a4f2c',0,.14,0); b.box(.5,.16,.03,'#7a4f2c',0,.18,-.075); [-.2,.2].forEach(x=>b.box(.04,.14,.14,'#2a2d3a',x,0,0)); return b; }
function deck(col,sym,emi){ const b=new B(); b.cyl(.5,.54,.08,'#b9a98a',0,0,0,24); const t=texCanvas(256,(q,S)=>{ q.fillStyle=col; q.fillRect(0,0,S,S); q.strokeStyle='#ffe9a8'; q.lineWidth=10; q.strokeRect(14,14,S-28,S-28); q.fillStyle='#fff3c8'; q.font='bold 150px "Baloo 2",Arial'; q.textAlign='center'; q.textBaseline='middle'; q.fillText(sym,S/2,S/2+8); });
  for(let i=0;i<7;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.46,.016,.62),i===6?[M('#f6ecd6'),M('#f6ecd6'),new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35}),M('#f6ecd6'),M('#f6ecd6'),M('#f6ecd6')]:M('#f6ecd6')); m.rotation.y=(rnd()-.5)*.16; b.add(m,(rnd()-.5)*.02,.09+i*.017,(rnd()-.5)*.02); }
  b.glow(0,.3,0,emi,1.3,.35); return b; }
function lotus(b,x,z){ b.cyl(.09,.09,.012,'#2f8a50',x,.035,z,12); if(rnd()<.6){ b.sph(.035,EM('#ff9ac0',.9),x+.02,.07,z,1,.8,1).castShadow=false; } }

/* ---------- bàn cờ ---------- */
export function buildBoard(){ setSeed(7); const b=new B();
  /* bệ mỏng (bậc thấp): mặt trên gỗ đỏ ngang mặt bàn (y=0), nền xám bên dưới */
  b.rbox(12.3,.1,12.3,M('#eadfc8',{roughness:.7}),0,-.1,0,.6);
  b.box(12.55,.035,12.55,M('#cfd4db'),0,-.1,0);
  b.rbox(12.72,.5,12.72,M('#8a5a34',{roughness:.62}),0,-.6,0,.95);
  b.box(12.92,.05,12.92,M('#c3c9d0'),0,-.6,0);
  b.rbox(12.98,.12,12.98,M('#5e3a1f',{roughness:.7}),0,-.72,0,1.15);
  /* chỉ vàng mảnh quanh bệ gỗ + bóng mềm dưới bàn */
  b.box(12.78,.022,12.78,GOLD(),0,-.40,0); b.box(12.78,.012,12.78,GOLD(),0,-.17,0);
  [[0,6.08,12.2,.03],[0,-6.08,12.2,.03],[6.08,0,.03,12.2],[-6.08,0,.03,12.2]].forEach(([x,z,w,d])=>b.box(w,.01,d,GOLD(),x,-.002,z));
  { const sh=new THREE.Mesh(new THREE.PlaneGeometry(17,17),new THREE.MeshBasicMaterial({map:texCanvas(256,(q,S)=>{ const g=q.createRadialGradient(S/2,S/2,S*.28,S/2,S/2,S*.5); g.addColorStop(0,'rgba(0,0,0,.42)'); g.addColorStop(.6,'rgba(0,0,0,.18)'); g.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=g; q.fillRect(0,0,S,S); }),transparent:true,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=G+.012; b.g.add(sh); }
  b.box(TU-.02,.03,TU-.02,'#a98a5c',0,.0,0); b.box(TU-.02,.012,TU-.02,M('#cdbf9f',{roughness:.8}),0,-.012,0);
  /* 40 ô: ô đất kem+dải màu; ô không mua được tô kín màu riêng */
  const SPEC={go:'#d2b997',jail:'#66748a',park:'#2f7fd0',gojail:'#e8632c',tax:'#8e1c1c',chance:'#7b45e0',chest:'#12a08a'};
  for(let i=0;i<40;i++){ const g=cellGeo(i), x=g.x, z=g.z, k=KIND[i], o=outDir(i), corner=!o, sp=SPEC[k];
    const base=sp?sp:(k==='p'?'#fff8e9':k==='r'?'#f3f1ea':(k==='ue'||k==='uw')?'#f1f4f3':'#fff8e9');
    b.rbox(g.w-.008,TH,g.d-.008,sp?M(base,{roughness:.5,emissive:base,emissiveIntensity:.3}):M(base,{roughness:.55}),x,0,z,.012);
    if(sp){ b.rbox(g.w-.03,.006,g.d-.03,M(base,{roughness:.45,emissive:base,emissiveIntensity:.55}),x,TH,z,.012); }
    const band=k==='p'?COL[GRP[i]]:k==='r'?COL.r:(k==='ue'||k==='uw')?COL.u:null;
    if(band&&o){ const BD=.44, tw=g.w-.008, td=g.d-.008, bw=o[0]?BD:tw, bd=o[0]?td:BD, bx=x+o[0]*(tw/2-BD/2), bz=z+o[1]*(td/2-BD/2); b.rbox(bw,.024,bd,M(band,{roughness:.5,emissive:band,emissiveIntensity:.27}),bx,TH-.018,bz,.008); b.box(o[0]?.012:bw,.028,o[0]?bd:.012,M(dkc(band),{roughness:.6}),bx-o[0]*(BD/2-.006),TH-.02,bz-o[1]*(BD/2-.006)); }
    const P={r:propTrain}[k];
    if(P){ if(corner){ b.put(P(),x,TH,z,k==='jail'?0:Math.PI/4,k==='jail'?1.0:1.06); }
      else { const ry=(k==='r')?(i<10||(i>20&&i<30)?0:Math.PI/2):0; const px=x-o[0]*(g.w*.14), pz=z-o[1]*(g.d*.14); b.put(P(),px,TH,pz,ry,.95); } }
  }
  /* ---- CÔNG VIÊN TỐI GIẢN: quảng trường tung xúc xắc + 2 chồng bài + 2 cụm cây-ghế ---- */
  { const pl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshStandardMaterial({map:parkTex(),roughness:.96})); pl.rotation.x=-Math.PI/2; pl.receiveShadow=true; pl.position.y=.034; b.g.add(pl);
    [[0,4.52,9.1,.07],[0,-4.52,9.1,.07],[4.52,0,.07,9.1],[-4.52,0,.07,9.1]].forEach(([x,z,w,d])=>b.rbox(w,.07,d,'#b6babf',x,0,z,.02));
    const greens=['#5f8a4e','#6f9a58','#557d46','#67935180'.slice(0,7)];
    if(YAW===0){ b.put(cardDeck('CƠ HỘI','#7b45e0','q'),0,.02,-3.2,0,1.05); b.put(cardDeck('KHÍ VẬN','#0f8a78','s'),0,.02,3.25,0,1.05); }
    else { b.put(cardDeck('CƠ HỘI','#7b45e0','q'),-3.05,.02,-.05,Math.PI/4,1.25); b.put(cardDeck('KHÍ VẬN','#0f8a78','s'),-.05,.02,-3.05,Math.PI/4,1.25); }
    /* dưới-trái (+z): 3 cây + 1 ghế */

    /* dưới-phải (+x): 3 cây + 1 ghế */

  }
  return b; }

/* ---------- phố đêm quanh bàn ---------- */
function paveTex(){ const t=texCanvas(1024,(q,S)=>{ q.fillStyle='#3a1d26'; q.fillRect(0,0,S,S); const n=8, u=S/n; for(let r=0;r<n;r++) for(let c=0;c<n*2;c++){ const off=(r%2)*u/4; q.fillStyle=pick(['#3e2029','#3a1e26','#44232d','#381c24','#40212a']); q.fillRect(c*u/2+off-u/2+2,r*u+2,u/2-4,u-4); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(26,18); return t; }
function boat(c1='#5a3a22'){ const b=new B(); const h=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,6.283,Math.PI/2,Math.PI/2),M(c1,{side:THREE.DoubleSide})); h.scale.set(.95,.3,.34); b.add(h,0,.24,0); b.box(1.3,.03,.44,'#7a5232',0,.2,0);
  const cv=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.6,16,1,true,0,Math.PI),M('#8a6a3c',{side:THREE.DoubleSide})); cv.rotation.z=Math.PI/2; cv.rotation.y=Math.PI/2; b.add(cv,-.05,.22,0);
  b.cyl(.012,.012,.5,'#3a2114',.7,.2,0,6); lantern(b,.7,.62,0,'#ff5340',.7); lantern(b,-.5,.5,.0,'#ffae2b',.55); b.pool(0,.02,.6,'#ff9a4a',1.4,.3); return b; }
function floatLan(b,x,y,z){ const c=pick(['#ff7aa8','#ffb04a','#ffd84a','#ff6a4a','#7fe0d0']); b.cyl(.07,.045,.05,EM(c,1.1),x,y,z,8).castShadow=false; b.sph(.022,EM('#fff3c0',3.5),x,y+.07,z).castShadow=false; b.glow(x,y+.06,z,c,.5,.65); b.pool(x+.12,y+.004,z+.12,c,.36,.3); }
function lanternRack(){ const b=new B(); [-1,1].forEach(s=>b.cyl(.03,.035,1.55,'#3a2114',s*1.05,0,0,8)); [1.5,1.05,.6].forEach(y=>b.box(2.2,.035,.035,'#3a2114',0,y,0));
  [1.5,1.05,.6].forEach((y,r)=>{ for(let i=0;i<5;i++) lantern(b,-.84+i*.42,y-.2,0,LAN[(i+r*2)%LAN.length],.95,.9); }); b.pool(0,.03,.4,'#ff9a4a',1.9,.5); return b; }
function stall(ac){ const b=new B(); b.rbox(.9,.42,.5,'#7a4f2c',0,.08,0,.03); [[-.4,-.2],[.4,-.2],[-.4,.2],[.4,.2]].forEach(([x,z])=>b.cyl(.02,.02,1.0,'#3a2114',x,.3,z,6));
  const r=new THREE.Mesh(new THREE.BoxGeometry(1.1,.04,.5),M(ac)); r.rotation.x=.3; b.add(r,0,1.25,.16); const r2=new THREE.Mesh(new THREE.BoxGeometry(1.1,.04,.5),M(ac)); r2.rotation.x=-.3; b.add(r2,0,1.25,-.16);
  [-.3,0,.3].forEach((x,i)=>lantern(b,x,1.0,.3,LAN[(i*2+1)%7],.55,.8)); b.sph(.07,EM('#ffe2a6',2),0,1.1,0).castShadow=false; b.pool(0,.03,.5,'#ffb85a',1.3,.5);
  [[-.25,'#ff6a4a'],[0,'#ffd84a'],[.25,'#8fdc4a']].forEach(([x,c])=>b.sph(.07,c,x,.56,.05)); [-1,1].forEach(s=>{ const w=b.cyl(.14,.14,.03,'#2a1a12',s*.3,0,.27,14); w.rotation.x=Math.PI/2; w.position.y=.14; }); return b; }
function glassTex(base,cols,rows){ const t=texCanvas(512,(q,S)=>{ q.fillStyle=base; q.fillRect(0,0,S,S); const cw=S/cols,ch=S/rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){ const f=.82+rnd()*.5; q.fillStyle=new THREE.Color(base).multiplyScalar(f).getStyle(); q.fillRect(c*cw+1,r*ch+1,cw-2,ch-2); if(rnd()<.14){ q.fillStyle='rgba(225,242,255,.55)'; q.fillRect(c*cw+1,r*ch+1,cw-2,ch-2);} }
  q.strokeStyle='rgba(255,255,255,.5)'; q.lineWidth=S*.01; for(let c=0;c<=cols;c++){q.beginPath();q.moveTo(c*cw,0);q.lineTo(c*cw,S);q.stroke();} for(let r=0;r<=rows;r++){q.beginPath();q.moveTo(0,r*ch);q.lineTo(S,r*ch);q.stroke();} }); return t; }
function modBoat(){ const b=new B(); b.rbox(.9,.18,.34,M('#f2f5f8',{roughness:.5}),0,.09,0,.08); b.rbox(.52,.16,.28,M('#eef4fa'),-.05,.24,0,.06); b.rbox(.3,.12,.24,M('#2f80bc',{roughness:.2,metalness:.4}),-.05,.3,0,.04); b.cyl(.012,.012,.3,'#cfd8e0',.22,.3,0,6); return b; }
function pier(len){ const b=new B(); b.rbox(len,.08,.52,M('#cdbb96',{roughness:.95}),0,0,0,.02); const n=Math.round(len/0.5); for(let i=0;i<n;i++) b.box(.46,.012,.03,'#b7a580',-len/2+.25+i*.5,.05,0); [-1,1].forEach(s=>{ for(let i=0;i<=n;i++) b.cyl(.03,.03,.34,'#8a7a5a',-len/2+i*.5,-.2,s*.23,6); }); return b; }
function seaTex(){ return texCanvas(1600,(q,S)=>{ const C=S/2;
  const g=q.createRadialGradient(C,C,S*.05,C,C,S*.62); g.addColorStop(0,'#8fd8d5'); g.addColorStop(.32,'#5cbcc6'); g.addColorStop(.64,'#459fb9'); g.addColorStop(1,'#2f7f9a'); q.fillStyle=g; q.fillRect(0,0,S,S);
  for(let i=0;i<5000;i++){ const x=Math.random()*S,y=Math.random()*S,a=Math.random()*6.28,len=6+Math.random()*24; q.strokeStyle=Math.random()<.5?'rgba(255,255,255,.06)':'rgba(8,54,82,.07)'; q.lineWidth=1+Math.random()*2; q.beginPath(); q.moveTo(x,y); q.quadraticCurveTo(x+Math.cos(a)*len*.5,y+Math.sin(a)*len*.5-3,x+Math.cos(a)*len,y+Math.sin(a)*len); q.stroke(); }
  for(let i=0;i<650;i++){ const x=Math.random()*S,y=Math.random()*S; q.fillStyle='rgba(255,252,228,'+(.12+Math.random()*.32)+')'; q.beginPath(); q.arc(x,y,.7+Math.random()*2.3,0,7); q.fill(); } }); }
function concreteTex(c){ return texCanvas(512,(q,S)=>{ q.fillStyle=c||'#c3bdae'; q.fillRect(0,0,S,S);
  for(let i=0;i<2600;i++){ const g=168+Math.floor(Math.random()*46); q.fillStyle='rgba('+g+','+(g-5)+','+(g-16)+',.45)'; q.beginPath(); q.arc(Math.random()*S,Math.random()*S,1+Math.random()*3,0,7); q.fill(); }
  q.strokeStyle='rgba(110,104,90,.45)'; q.lineWidth=2.5; for(let i=1;i<4;i++){ q.beginPath(); q.moveTo(0,i*S/4); q.lineTo(S,i*S/4); q.stroke(); q.beginPath(); q.moveTo(i*S/4,0); q.lineTo(i*S/4,S); q.stroke(); } }); }
function rockCluster(b,x,z,s){ for(let i=0;i<4;i++){ const a=Math.random()*6.28,r=Math.random()*.3*s; const m=new THREE.Mesh(new THREE.IcosahedronGeometry((.12+Math.random()*.12)*s,0),M(pick(['#9aa1a8','#b4bac0','#868d94','#aeb4ba']),{roughness:.95})); m.position.set(x+Math.cos(a)*r,.02,z+Math.sin(a)*r); m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3); m.scale.y=.7; m.castShadow=true; b.g.add(m); } }

/* ===== CÂY DỪA stylized: lá = dải cong nhiều phân đoạn, có lá chét tách khe, gân giữa ===== */
function palmFrondGeo(len,droop,twist){ const seg=14, leaflets=9, pos=[], idx=[], nrm=[];
  // đường gân: cong lên nhẹ rồi rủ xuống
  const spine=t=>{ const x=len*t; const y=len*(.22*Math.sin(t*Math.PI*.55) - droop*Math.pow(t,2.2)); return [x,y]; };
  let vi=0;
  for(let i=0;i<=seg;i++){ const t=i/seg; const [x,y]=spine(t); const w=len*(.16*(1-Math.pow(t,1.6))+.006); // nửa bề rộng
    // mỗi hàng: tâm + các lá chét 2 bên, mỗi lá chét là 2 đỉnh (gốc rộng, mép mỏng) → tạo khe
    pos.push(x,y,0); nrm.push(0,1,0);
    for(let k=1;k<=leaflets;k++){ const f=k/leaflets; const zz=w*f; const sag=-w*f*f*.55*(0.5+t); // lá chét rủ xuống
      pos.push(x+len*.012*k*(1-t),y+sag,zz); nrm.push(0,1,0); pos.push(x+len*.012*k*(1-t),y+sag,-zz); nrm.push(0,1,0); } }
  const row=1+leaflets*2;
  for(let i=0;i<seg;i++){ const a=i*row, b=(i+1)*row;
    // dải gân giữa + lá chét: nối tâm→lá chét 1, lá chét k→k+1 chỉ cách 2 (chừa khe bằng cách bỏ mỗi tam giác lẻ)
    for(let k=0;k<leaflets;k++){ const c0=k===0?0:1+(k-1)*2, c1=1+k*2; // bên +z
      if(k%2===0){ idx.push(a+c0,b+c0,a+c1, a+c1,b+c0,b+c1); }
      const d0=k===0?0:2+(k-1)*2, d1=2+k*2; // bên -z
      if(k%2===0){ idx.push(a+d1,b+d0,a+d0, a+d1,b+d1,b+d0); } } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function palm(b,x,z,s,thang){ /* thang: góc nhìn thẳng từ trên, thân ngả về phía người xem để tán nằm trên chậu */ setSeed(Math.floor((x*73+z*31)*1000)&0x7fffffff);
  const hvar=.85+rnd()*.35, lean=thang?.38*s:(.3+rnd()*.35)*s, dir=thang?Math.PI/2:rnd()*6.283, H=1.35*s*hvar;
  const trunkMat=M('#b8945f',{roughness:.88}), ringMat=M('#8f6b3e',{roughness:.9});
  // thân: chuỗi đoạn trụ thuôn dần, cong theo sin, có đốt
  const N=9; let px=x,pz=z,py=0; const pts=[];
  for(let i=0;i<=N;i++){ const t=i/N; const off=Math.sin(t*1.4)*lean; pts.push(new THREE.Vector3(x+Math.cos(dir)*off, G+t*H, z+Math.sin(dir)*off)); }
  for(let i=0;i<N;i++){ const a=pts[i], c=pts[i+1]; const t=i/N; const r0=(.065-t*.03)*s, r1=(.065-(t+1/N)*.03)*s; const len=a.distanceTo(c);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,9),trunkMat); m.position.copy(a).lerp(c,.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),c.clone().sub(a).normalize()); m.castShadow=true; b.g.add(m);
    const rg=new THREE.Mesh(new THREE.TorusGeometry(r0*1.02,.008*s,5,10),ringMat); rg.position.copy(a); rg.quaternion.copy(m.quaternion); rg.rotateX(Math.PI/2); b.g.add(rg); }
  const top=pts[N]; const greens=['#33834b','#3f9457','#286c3c','#4da162','#317745'];
  // 8–12 tàu lá xoè 360°, cao thấp khác nhau
  const nf=8+Math.floor(rnd()*5), base=rnd()*6.283;
  for(let i=0;i<nf;i++){ const a=base+i/nf*6.283+(rnd()-.5)*.3; const len=(.75+rnd()*.3)*s*hvar; const droop=.55+rnd()*.35;
    const fr=new THREE.Mesh(palmFrondGeo(len,droop,0),M(pick(greens),{roughness:.85,side:THREE.DoubleSide}));
    fr.position.copy(top).add(new THREE.Vector3(0,-.02*s-rnd()*.05*s,0)); fr.rotation.set(0,-a,(.35+rnd()*.3)); fr.castShadow=true; b.g.add(fr); }
  // 2–3 quả dừa dưới tán
  for(let i=0;i<2+Math.floor(rnd()*2);i++){ const a=rnd()*6.283; b.sph(.05*s,M('#8a5a2a',{roughness:.85}),top.x+Math.cos(a)*.07*s,top.y-.09*s,top.z+Math.sin(a)*.07*s); }
  // bóng tiếp xúc gốc
  const sh=new THREE.Mesh(new THREE.CircleGeometry(.22*s,16),new THREE.MeshBasicMaterial({color:'#2a2418',transparent:true,opacity:.28,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.set(x,G+.006,z); b.g.add(sh);
  setSeed(7); }
function sandTex(){ const t=texCanvas(1024,(q,S)=>{ q.fillStyle='#e6d9bd'; q.fillRect(0,0,S,S);
  for(let i=0;i<9000;i++){ const g=200+Math.floor(Math.random()*40); q.fillStyle='rgba('+g+','+(g-14)+','+(g-44)+',.45)'; q.fillRect(Math.random()*S,Math.random()*S,1.5,1.5); }
  for(let i=0;i<40;i++){ q.fillStyle=Math.random()<.5?'rgba(255,248,230,.10)':'rgba(170,150,110,.10)'; q.beginPath(); q.ellipse(Math.random()*S,Math.random()*S,40+Math.random()*120,25+Math.random()*70,Math.random()*3,0,7); q.fill(); }
  /* gợn cát nhẹ */ q.strokeStyle='rgba(160,140,100,.10)'; q.lineWidth=2; for(let i=0;i<70;i++){ const y=Math.random()*S; q.beginPath(); q.moveTo(0,y); for(let x=0;x<=S;x+=40) q.lineTo(x,y+Math.sin(x*.02+i)*6); q.stroke(); } }); t.repeat.set(6,6); return t; }
function paverTex(){ const t=texCanvas(1024,(q,S)=>{ q.fillStyle='#cfc6b4'; q.fillRect(0,0,S,S); const bw=128,bh=64;
  for(let y=0,row=0;y<S;y+=bh,row++){ const off=(row%2)*bw/2; for(let x=-bw;x<S+bw;x+=bw){ const g=196+Math.floor(Math.random()*26), w=Math.floor(Math.random()*8); q.fillStyle='rgb('+(g+4)+','+(g-2)+','+(g-16+w)+')'; q.fillRect(x+off+1.5,y+1.5,bw-3,bh-3); } }
  for(let i=0;i<2500;i++){ const g=150+Math.random()*90; q.fillStyle='rgba('+g+','+g+','+(g-10)+',.18)'; q.fillRect(Math.random()*S,Math.random()*S,2,2); } }); t.repeat.set(5,5); return t; }
function asphaltTex(){ const t=texCanvas(256,(q,S)=>{ q.fillStyle='#494d53'; q.fillRect(0,0,S,S); for(let i=0;i<5200;i++){ const g=54+Math.random()*30; q.fillStyle='rgba('+g+','+g+','+(g+7)+',.5)'; q.fillRect(Math.random()*S,Math.random()*S,1+Math.random(),1+Math.random()); } }); t.repeat.set(16,16); return t; }
export function buildTown(){ setSeed(7); const b=new B();
  const white='#ffffff';
  const glassCols=['#2f6fb0','#3b86c6','#4f9bd6','#2b6ca8','#357fbd','#59a6dd'];
  const emis='#49b4ff';
  const gtexs=glassCols.map(c=>glassTex(c,8,12));
  const GT=()=>pick(gtexs);
  const roofKit=(h,w,d,H)=>{ const s=Math.min(w,d);
    h.box(s*.34,.12,s*.3,'#cdd4dc',w*.12,H+.06,d*.08);
    if(rnd()<.55) h.box(s*.22,.08,s*.22,'#c2c9d2',-w*.16,H+.04,-d*.12);
    h.cyl(.018,.018,.45+rnd()*.5,'#aab3bd',-w*.08,H+.22,d*.12,6);
    if(rnd()<.35) h.cyl(.1,.1,.14,'#b7bfc8',w*.05,H+.07,-d*.05,14);
    if(rnd()<.4) h.sph(.026,EM('#ff5a4a',1.7),-w*.08,H+.72,d*.12); };
  /* ---- MẶT BIỂN: texture nông->sâu, gợn sóng không song song, lấp lánh ---- */
  const ISX=-7, ISZ=-7;
  { const sea=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.MeshStandardMaterial({map:seaTex(),roughness:.22,metalness:.35})); sea.rotation.x=-Math.PI/2; sea.position.set(ISX,G-.34,ISZ); sea.receiveShadow=true; b.g.add(sea); }
  /* ---- ĐẢO: bờ kè bê tông nhiều bậc + đá sát nước + bọt sóng ---- */
  b.rbox(33.4,.6,33.4,M('#857f73',{roughness:.96}),ISX,G-.95,ISZ,.8);
  { const foam=new THREE.Mesh(new THREE.RingGeometry(21.0,22.3,80),new THREE.MeshStandardMaterial({color:'#e2f5f8',transparent:true,opacity:.6,roughness:.5,side:THREE.DoubleSide})); foam.rotation.x=-Math.PI/2; foam.position.set(ISX,G-.30,ISZ); foam.scale.setScalar(1.08); b.g.add(foam); }
  b.rbox(32.4,.55,32.4,M('#ffffff',{map:concreteTex('#aaa394'),roughness:.9}),ISX,G-.6,ISZ,.8);
  b.rbox(31.0,.56,31.0,M('#ffffff',{map:paverTex(),roughness:.94}),ISX,G-.56,ISZ,1.0);
  for(let i=0;i<40;i++){ const a=i/40*6.283, rx=ISX+Math.cos(a)*14.6, rz=ISZ+Math.sin(a)*14.6; if(Math.abs(rx)<7.6&&Math.abs(rz)<7.6) continue; rockCluster(b,rx,rz,1.1); }
  /* bến tàu nối bờ ra biển (góc trước) + thuyền neo */
  { const jx=7.0, jz=7.0; b.put(pier(5.2),jx+1.7,G-.02,jz+1.7,Math.PI/4); b.put(modBoat(),jx+3.0,G-.27,jz+1.2,-.5); }
  /* ---- THÁP (kính lưới ô cửa, nóc chi tiết) ---- */
  function towerSq(w,d,fl){ const h=new B(); const fh=.5,H=fl*fh, tex=GT();
    h.rbox(w,H,d,M(white,{map:tex,roughness:.12,metalness:.5}),0,0,0,.03);
    [[-w/2,0,.05,d],[w/2,0,.05,d],[0,-d/2,w,.05],[0,d/2,w,.05]].forEach(([fx,fz,fw,fd])=>h.box(fw,H,fd,'#e8ecf1',fx,H/2,fz));
    for(let f=Math.max(2,Math.round(fl/3));f<fl;f+=Math.max(2,Math.round(fl/3))) h.box(w+.02,.03,d+.02,EM(emis,1.6),0,f*fh,0);
    h.box(w+.07,.06,d+.07,'#eef2f6',0,H,0); roofKit(h,w,d,H); return h; }
  function towerCyl(r,fl){ const h=new B(); const fh=.5,H=fl*fh, tex=GT();
    h.cyl(r,r*1.04,H,M(white,{map:tex,roughness:.12,metalness:.5}),0,0,0,30);
    for(let f=Math.max(2,Math.round(fl/3));f<fl;f+=Math.max(2,Math.round(fl/3))) h.cyl(r+.02,r+.02,.03,EM(emis,1.6),0,f*fh,0,30);
    h.cyl(r*1.08,r*1.08,.06,'#eef2f6',0,H,0,30); h.cyl(r*.4,r*.12,.4,'#d6dde4',0,H+.03,0,16); h.cyl(.018,.018,.6,'#aab3bd',0,H+.4,0,6); h.sph(.026,EM('#ff5a4a',1.7),0,H+1.0,0); return h; }
  function towerTaper(w,fl){ const h=new B(); const fh=.5; let y=0,ww=w;
    for(let t=0;t<3;t++){ const seg=Math.max(2,fl-t*2), H=seg*fh, tex=GT();
      h.rbox(ww,H,ww,M(white,{map:tex,roughness:.12,metalness:.5}),0,y,0,.03);
      [-ww/2,ww/2].forEach(fx=>h.box(.05,H,ww,'#e8ecf1',fx,y+H/2,0));
      h.box(ww+.05,.05,ww+.05,'#eef2f6',0,y+H,0); y+=H; ww*=.68; }
    roofKit(h,ww*1.6,ww*1.6,y); return h; }
  /* nhà phố ấm: cửa hàng/chung cư có ban công, mái dốc */
  function warmBuild(w,d,fl){ const h=new B(); const fh=.55,H=fl*fh;
    const wc=pick(['#e9c48a','#e7a86a','#d98c6a','#cfc39a','#b7c7a6','#e3b7a0','#d6a97a','#efd9b0']);
    const rc=pick(['#9c4b38','#7a3b2c','#b5603f','#8a5a3a','#6f4a66']), trim='#f5ecd8', aw=pick(['#c8402f','#2f7d5a','#2f6bb0','#d98a2b']);
    h.rbox(w,H,d,M(wc,{roughness:.85}),0,0,0,.03);
    /* tầng trệt: kính lớn + mái hiên sọc */
    h.rbox(w*.78,fh*.52,.02,M('#bfe0ee',{roughness:.2,metalness:.3}),0,fh*.3,d/2+.008,.02);
    h.box(w*.92,.04,.22,M(aw),0,fh*.58,d/2+.11);
    /* các tầng trên: cửa sổ khung + ban công lan can */
    for(let f=1;f<fl;f++){ const y=f*fh+fh*.5;
      [-1,1].forEach(sx=>{ h.rbox(w*.28,fh*.52,.02,M(trim),sx*w*.25,y,d/2+.006,.02); h.rbox(w*.2,fh*.4,.02,M('#d6ecf4',{roughness:.3,metalness:.2}),sx*w*.25,y,d/2+.016,.015); });
      h.box(w*.92,.04,.16,M(trim),0,f*fh+.02,d/2+.08); for(let i=0;i<6;i++) h.box(.02,.14,.02,M(trim),-w*.42+i*w*.84/5,f*fh+.1,d/2+.14); }
    /* mái dốc + ống khói nhỏ */
    h.roof(w+.12,.4,d+.12,M(rc,{roughness:.82}),0,H,0); if(rnd()<.5) h.rbox(.1,.18,.1,M(rc),w*.28,H+.06,-d*.1,.02);
    return h; }
  const mk=(fl,warm)=>{ if(warm&&fl<=4&&rnd()<.82) return warmBuild(1.15+rnd()*.5,1.0+rnd()*.4,Math.max(2,Math.min(fl,3)));
    const r=rnd(); if(r<.33) return towerCyl(.5+rnd()*.32,fl); if(r<.62) return towerTaper(1.05+rnd()*.5,fl); return towerSq(1.05+rnd()*.7,.95+rnd()*.5,fl); };
  /* ---- ĐƯỜNG GIAO THÔNG: ngã tư liền mạch, vỉa hè bo góc, vạch sang đường, đèn tín hiệu ---- */
  const pod=(col)=>{ const c=new B(); c.rbox(.5,.15,.26,M(col,{roughness:.4,metalness:.3}),0,.095,0,.06); c.rbox(.3,.11,.24,M(col,{roughness:.4,metalness:.3}),-.03,.2,0,.04); c.rbox(.24,.08,.2,M('#2b3540',{roughness:.15,metalness:.4}),-.03,.22,0,.03);
    [-1,1].forEach(sx=>[-1,1].forEach(sz=>{ const w=c.cyl(.055,.055,.055,'#1a1d22',sx*.17,.055,sz*.1,12); w.rotation.z=Math.PI/2; })); c.sph(.022,EM('#fff3c0',1.1),.25,.1,.08); c.sph(.02,EM('#ff5a4a',1),-.25,.1,.08); return c; };
  const RDC=M('#ffffff',{map:asphaltTex(),roughness:.96}), WALKC=M('#ffffff',{map:concreteTex('#c6ccd0'),roughness:.92}), PW=M('#eef4fa'), PY=M('#f2c84b');
  { const cx=-8.6,cz=-8.6, RW=2.4, SWd=.62, half=RW/2, y=G+.013;
    const pl=(w,d,mat,x,z,dy=0)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat); m.rotation.x=-Math.PI/2; m.position.set(x,y+dy,z); m.receiveShadow=true; b.g.add(m); return m; };
    const armN=15.4, armS=16.6, armE=16.6, armW=15.4;
    pl(RW, armN+armS, RDC, cx, cz+(armS-armN)/2);
    pl(armW+armE, RW, RDC, cx+(armE-armW)/2, cz);
    const arms=[{u:[0,-1],len:armN},{u:[0,1],len:armS},{u:[1,0],len:armE},{u:[-1,0],len:armW}];
    arms.forEach(({u,len})=>{ const gap=half+.12, L=len-gap, mx=cx+u[0]*(gap+L/2), mz=cz+u[1]*(gap+L/2), perp=[-u[1],u[0]];
      [-1,1].forEach(side=>{ const ox=perp[0]*side*(half+SWd/2), oz=perp[1]*side*(half+SWd/2); pl(u[0]?L:SWd, u[0]?SWd:L, WALKC, mx+ox, mz+oz); }); });
    [[1,1,0],[1,-1,Math.PI/2],[-1,-1,Math.PI],[-1,1,-Math.PI/2]].forEach(([sx,sz,rot])=>{ const m=new THREE.Mesh(new THREE.CircleGeometry(SWd,8,rot,Math.PI/2),WALKC); m.rotation.x=-Math.PI/2; m.position.set(cx+sx*half,y+.0004,cz+sz*half); b.g.add(m); });
    arms.forEach(({u,len})=>{ for(let d=half+1.4; d<len-.7; d+=1.4){ const x=cx+u[0]*d, z=cz+u[1]*d; pl(u[0]?.7:.08, u[0]?.08:.7, PY, x, z,.001); } });
    arms.forEach(({u,len})=>{ const d=half+.5, bx=cx+u[0]*d, bz=cz+u[1]*d, perp=[-u[1],u[0]];
      for(let i=-5;i<=5;i++){ const sx=perp[0]*i*.22, sz=perp[1]*i*.22; pl(u[0]?.15:RW*.88, u[0]?RW*.88:.15, PW, bx+sx, bz+sz,.0015); }
      const sd=half+1.12, lx=cx+u[0]*sd, lz=cz+u[1]*sd; pl(u[0]?.1:RW*.94, u[0]?RW*.94:.1, PW, lx, lz,.0015); });
    const tl=(x,z)=>{ b.cyl(.03,.04,1.5,'#3a3f48',x,G,z,8); b.box(.12,.34,.12,'#2a2d34',x,G+1.5,z); [['#e04030',.26],['#f2c84b',.17],['#4caf50',.08]].forEach(([c,yy])=>b.sph(.034,EM(c,1.3),x,G+1.5+yy,z+.07)); };
    [[half+SWd,half+SWd],[half+SWd,-(half+SWd)],[-(half+SWd),half+SWd],[-(half+SWd),-(half+SWd)]].forEach(([dx,dz])=>tl(cx+dx,cz+dz));
    const cols=['#e85b53','#3b86c6','#f3c150','#eef4fa','#56b5c0','#33384a'];
    for(let i=0;i<4;i++){ b.put(pod(pick(cols)), cx+(i%2?.58:-.58), G+.02, cz-armN+2+i*5, 0); }
    for(let i=0;i<4;i++){ b.put(pod(pick(cols)), cx-armW+2+i*5, G+.02, cz+(i%2?.58:-.58), Math.PI/2); }
  }
  const rowT=(along,from,to,axis,tall)=>{ const warm=tall<=3; let p=from; while(p<to){ const wW=1.7+rnd()*.4, vc=p+wW/2, fl=tall+Math.floor(rnd()*4); if(Math.abs(vc+8.6)>=2.2){ const t=mk(fl,warm); if(axis==='x') b.put(t,along,G,vc,0); else b.put(t,vc,G,along,0); } p+=wW+.3+(rnd()<.3?.5:0); } };
  rowT(-11,-19,6,'x',3); rowT(-14.6,-19,7,'x',5); rowT(-18.2,-19,8,'x',7);
  rowT(-11,-19,6,'z',3); rowT(-14.6,-19,7,'z',5); rowT(-18.2,-19,8,'z',7);
  /* ---- cây đường phố (trong bồn, cạnh vỉa hè nhánh vào phố) ---- */
  const greens=['#3f9c63','#4aa86e','#358a56'];
  for(let i=0;i<6;i++){ const d=-11.3-i*1.9; b.rbox(.44,.1,.44,M('#b9bcc2'),d,G-.05,-6.0,.04); tree(b,d,-6.0,.4+rnd()*.12,pick(greens),0); b.rbox(.44,.1,.44,M('#b9bcc2'),-6.0,G-.05,d,.04); tree(b,-6.0,d,.4+rnd()*.12,pick(greens),0); }
  /* ---- promenade ven biển: cột đèn + ghế quay ra biển (cạnh trước đảo) ---- */
  const plamp=(x,z)=>{ b.cyl(.022,.032,1.5,'#c2c6cc',x,G,z,8); b.cyl(.09,.05,.1,'#c2c6cc',x,G+1.5,z,8); b.sph(.05,EM('#fff0cf',1.4),x,G+1.5,z); };
  for(let i=0;i<=3;i++){ plamp(7.6, i*3.0-1.0); plamp(i*3.0-1.0, 7.6); }
  for(let i=0;i<2;i++){ b.put(bench(), 7.2, G+.02, i*3.4+0.2, Math.PI/2); b.put(bench(), i*3.4+0.2, G+.02, 7.2, 0); }
  [[7.9,-3.4],[7.9,2.6],[-3.4,7.9],[2.6,7.9],[8.6,8.6]].forEach(([px,pz])=>palm(b,px,pz,1.1));
  return b; }


/* ================= NGOẠI CẢNH BẰNG MODEL THẬT (KayKit CC0) ================= */
const _mc={}; const _ldr=new GLTFLoader();
async function mdl(path){ if(!_mc[path]){ const g=await _ldr.loadAsync(path); g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; if(o.material&&o.material.map){ o.material.map.anisotropy=4; } } }); _mc[path]=g.scene; } return _mc[path].clone(true); }
const CITY=n=>'assets/city/'+n+'.gltf', HEX=n=>'assets/hex/'+n+'.gltf';
export async function buildTownModels(o={}){ setSeed(7); const b=new B(); const ISX=-7, ISZ=-7;
  /* biển xanh ngọc phía trước + đảo có bờ kè */
  { const sea=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshStandardMaterial({map:seaTex(),roughness:.22,metalness:.35})); sea.rotation.x=-Math.PI/2; sea.position.set(ISX,G-.34,ISZ); sea.receiveShadow=true; b.g.add(sea); }
  b.rbox(33.4,.6,33.4,M('#857f73',{roughness:.96}),ISX,G-.95,ISZ,.8);
  /* (bỏ vòng bọt tròn: đảo nay là hình vuông) */
  b.rbox(32.4,.55,32.4,M('#ffffff',{map:concreteTex('#aaa394'),roughness:.9}),ISX,G-.6,ISZ,.8);
  b.rbox(31.0,.56,31.0,M('#ffffff',{map:paverTex(),roughness:.94}),ISX,G-.56,ISZ,1.0);
  for(let i=0;i<40;i++){ const a=i/40*6.283, rx=ISX+Math.cos(a)*16.0, rz=ISZ+Math.sin(a)*16.0; if(rx<-7.5||rz<-7.5) continue; if(rx<8.9&&rz<8.9&&!(rx>8.3||rz>8.3)) continue; rockCluster(b,rx,rz,1.1); }
  /* ---- helper đặt model ---- */
  const put=async(p,x,z,ry=0,s=1,y=G)=>{ const m=await mdl(p); m.position.set(x,y,z); m.rotation.y=ry; m.scale.setScalar(s); b.g.add(m); return m; };
  /* ---- 2 ĐẠI LỘ THẲNG song song 2 cạnh sau bàn, giao tại (-9,-9), kéo dài -41..+31 (ra ngoài khung) ---- */
  const ST='road_straight', CR='road_straight_crossing', JN='road_junction';
  const RO=-8.5, LO=-58.5, HI=59.5;
  for(let z=LO; z<=HI; z+=2){ if(z===RO) continue; await put(CITY((z===RO-2||z===RO+2)?CR:ST),RO,z,0); }
  for(let x=LO; x<=HI; x+=2){ if(x===RO) continue; await put(CITY((x===RO-2||x===RO+2)?CR:ST),x,RO,Math.PI/2); }
  await put(CITY(JN),RO,RO,0);
  /* ---- mặt đất phủ kín + NHÀ hai bên đại lộ, lưới 2x2, không đè đường/bàn ---- */
  /* đất liền chữ L phía SAU bàn: dải x<=-8 (dọc) và dải z<=-8 (ngang); phía trước giữ đảo + biển */
  { const mat=new THREE.MeshStandardMaterial({map:paverTex(),roughness:.94});
    const g1=new THREE.Mesh(new THREE.PlaneGeometry(60,140),mat); g1.rotation.x=-Math.PI/2; g1.position.set(-37.5,G-.005,1.5); g1.receiveShadow=true; b.g.add(g1);   /* x -68..-8 */
    const g2=new THREE.Mesh(new THREE.PlaneGeometry(140,60),mat); g2.rotation.x=-Math.PI/2; g2.position.set(1.5,G-.005,-37.5); g2.receiveShadow=true; b.g.add(g2);   /* z -68..-8 */
    const k1=new THREE.Mesh(new THREE.BoxGeometry(60,.6,140),M('#9a9488',{roughness:.95})); k1.position.set(-37.5,G-.31,1.5); b.g.add(k1);
    const k2=new THREE.Mesh(new THREE.BoxGeometry(140,.6,60),M('#9a9488',{roughness:.95})); k2.position.set(1.5,G-.31,-37.5); b.g.add(k2); }
  const BL=['building_A','building_B','building_C','building_D','building_E','building_F','building_G','building_H'];
  const onRoad=(x,z)=> x===RO || z===RO;
  for(let x=-58.5;x<=59.5;x+=2) for(let z=-58.5;z<=59.5;z+=2){ if(onRoad(x,z)) continue; if(!(x<=RO||z<=RO)) continue; if(Math.abs(x)<=8.6&&Math.abs(z)<=8.6) continue;
    const near=(Math.abs(x-RO)===2)||(Math.abs(z-RO)===2); if(!near&&rnd()<.5) continue;
    const ry=[0,Math.PI/2,Math.PI,-Math.PI/2][Math.floor(rnd()*4)]; await put(CITY(pick(BL)),x,z,ry,.98); }
  /* ---- xe chạy làn phải ---- */
  const CARS=['car_sedan','car_hatchback','car_stationwagon','car_taxi'];
  for(let i=0;i<11;i++){ const z=-37+i*7; if(Math.abs(z-RO)<2.5) continue; if(o.noCar){ pick(CARS); continue; } await put(CITY(pick(CARS)),RO+(i%2?.45:-.45),z,(i%2?0:Math.PI),1,G+.1); }
  for(let i=0;i<11;i++){ const x=-37+i*7; if(Math.abs(x-RO)<2.5) continue; if(o.noCar){ pick(CARS); continue; } await put(CITY(pick(CARS)),x,RO+(i%2?-.45:.45),(i%2?Math.PI/2:-Math.PI/2),1,G+.1); }
  /* ---- đèn giao thông 4 góc ngã tư + cột đèn dọc đường ---- */
  if(!o.noLight) for(const [dx,dz,ry] of [[1.05,1.05,Math.PI],[1.05,-1.05,Math.PI/2],[-1.05,-1.05,0],[-1.05,1.05,-Math.PI/2]]) await put(CITY('trafficlight_A'),RO+dx,RO+dz,ry,1,G+.1);
  for(let z=-38.5; z<=41; z+=4){ if(Math.abs(z-RO)<2) continue; await put(CITY('streetlight'),RO-1.05,z,Math.PI/2,1,G+.1); }
  for(let x=-38.5; x<=41; x+=4){ if(Math.abs(x-RO)<2) continue; await put(CITY('streetlight'),x,RO-1.05,0,1,G+.1); }
  /* ---- helper: bồn cây đá bo góc (có thể gắn ghế gỗ) ---- */
  const planter=async(x,z,w,d,ry,opt={})=>{ const wall=M('#ffffff',{map:concreteTex('#b9b2a2'),roughness:.9});
    const bx=new B(); bx.rbox(w,.26,d,wall,0,0,0,.08); bx.rbox(w-.16,.06,d-.16,M('#5c4a36',{roughness:1}),0,.206,0,.04);
    if(opt.bench){ bx.box(w*.8,.05,.22,M('#9a6a3c',{roughness:.8}),0,.27,d/2+.12); [-1,1].forEach(sx=>bx.box(.05,.22,.2,M('#7a5330'),sx*w*.36,.06,d/2+.12)); }
    b.put(bx,x,G,z,ry);
    if(opt.tree){ const m=await mdl(HEX(opt.tree)); m.position.set(x,G+.22,z); m.rotation.y=rnd()*6.28; m.scale.setScalar(opt.s||.7); b.g.add(m); }
    if(opt.bush){ for(let i=0;i<opt.bush;i++){ const doc=d>w, u=(i-(opt.bush-1)/2)*(Math.max(w,d)-.24)/opt.bush, n=(rnd()-.5)*.08, px=x+(doc?n:u), pz=z+(doc?u:n); /* xếp dọc theo chiều dài chậu */ bush(b,px,pz,.52,pick(['#4f9a5a','#3f8a4e','#5aa868']),rnd()<.5?pick(['#ff6a8a','#ffd24a','#ffffff','#e85aa0']):null); } }
    if(opt.palm){ palm(b,x,z,.95,YAW===0); } };
  /* ---- VỈA HÈ 2 ĐẠI LỘ: bồn cây nhỏ theo hàng phía bàn cờ ---- */
  for(let z=-38.5; z<=8; z+=4){ if(Math.abs(z-RO)<2.6) continue; await planter(RO+1.6,z,.6,.6,0,{tree:'trees_B_small',s:.4}); }
  for(let x=-38.5; x<=8; x+=4){ if(Math.abs(x-RO)<2.6) continue; await planter(x,RO+1.6,.6,.6,0,{tree:'trees_B_small',s:.4}); }
  for(let z=-36.5; z<=41; z+=8){ if(Math.abs(z-RO)<3) continue; await put(CITY('bench'),RO+1.3,z,-Math.PI/2,1.2); }
  for(let x=-36.5; x<=41; x+=8){ if(Math.abs(x-RO)<3) continue; await put(CITY('bench'),x,RO+1.3,Math.PI,1.2); }
  /* ---- HAI BÊN BÀN (cạnh +x và +z): bồn cây chữ nhật bo góc, thành đá, ghế gỗ, đối xứng ---- */
  for(const t of [-3.2,2.2]){ await planter(7.4,t,.6,1.9,0,{bush:4,bench:true}); await planter(t,7.4,1.9,.6,0,{bush:4,bench:true}); }
  /* ---- PHỐ ĐI BỘ VEN BIỂN: dừa trong bồn vuông, đèn xen kẽ, ghế hướng biển, lan can thấp ---- */
  for(const t of [-5.6,-.5,4.9]){ await planter(8.05,t,.8,.8,0,{palm:true}); await planter(t,8.05,.8,.8,0,{palm:true}); }
  for(const t of [-3.1,2.3]){ await put(CITY('streetlight'),8.1,t,-Math.PI/2,1,G); await put(CITY('streetlight'),t,8.1,Math.PI,1,G); }
  for(const t of [-1.9,3.6]){ await put(CITY('bench'),8.15,t,-Math.PI/2,1.25); await put(CITY('bench'),t,8.15,Math.PI,1.25); }
  { const rail=M('#8e949c',{roughness:.5,metalness:.4}); const L=16.2;
    for(const [x,z,ry] of [[8.45,0.6,0],[0.6,8.45,Math.PI/2]]){ const g=new B(); g.box(.03,.03,L,rail,0,.5,0); g.box(.03,.03,L,rail,0,.28,0); for(let i=0;i<=13;i++) g.cyl(.018,.02,.52,'#8e949c',0,0,-L/2+i*1.245,6); b.put(g,x,G,z,ry); } }
  /* cây tán tự nhiên trong 2 thuỳ cỏ của bàn (y = mặt bàn) */
  /* hai bồn cây cảnh thấp, bố cục khác nhau, cây bụi tán tự nhiên + vài bông hoa trắng/vàng */
      { const bush=(x,z,r,col)=>{ const g=new THREE.Group(); const cols=[col,'#5a9a4c','#4c8a42','#6aa85a']; [[0,0,0,1],[.55,.1,.3,.7],[-.5,.05,.35,.65],[.1,.15,-.5,.6],[-.2,.3,.1,.55]].forEach(([ox,oy,oz,k],i)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r*k,14,10),new THREE.MeshStandardMaterial({color:cols[i%4],roughness:.9})); m.scale.set(1,.78,1); m.position.set(ox*r,r*.55+oy*r,oz*r); m.castShadow=true; g.add(m); }); g.position.set(x,.02,z); return g; };
        const flower=(x,z,col)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshStandardMaterial({color:col,roughness:.6,emissive:col,emissiveIntensity:.25})); m.position.set(x,.30,z); return m; };
        const bed=(cx,cz,w,d,ry,plan)=>{ const g=new THREE.Group(); const wall=new THREE.Mesh(new RoundedBoxGeometry(w,.14,d,2,.04),new THREE.MeshStandardMaterial({color:'#bfb39c',roughness:.85})); wall.position.y=.09; wall.castShadow=true; wall.receiveShadow=true; g.add(wall);
          const soil=new THREE.Mesh(new THREE.BoxGeometry(w-.1,.04,d-.1),new THREE.MeshStandardMaterial({color:'#5b4332',roughness:1})); soil.position.y=.17; g.add(soil);
          plan.forEach(([x,z,r,col])=>{ const bb=bush(x,z,r,col); bb.position.y=.17; g.add(bb); });
          for(let i=0;i<6;i++){ const f=flower((Math.random()-.5)*(w-.3),(Math.random()-.5)*(d-.3),i%2?'#fff6d6':'#f6d34a'); f.position.y=.33; g.add(f); }
          g.position.set(cx,.02,cz); g.rotation.y=ry; return g; };
        b.g.add(bed(YAW===0?-3.3:-.2,YAW===0?0:3.0,YAW===0?.8:1.5,YAW===0?1.5:.8,0,YAW===0?[[0,-.41,.21,'#4f8f45'],[-.01,.06,.265,'#3f7f3a'],[0,.5,.165,'#5c9c4f']]:[[-.45,-.1,.22,'#4f8f45'],[.1,.1,.28,'#3f7f3a'],[.55,-.15,.18,'#5c9c4f']]));
        b.g.add(bed(YAW===0?3.3:3.0,YAW===0?0:-.1,.8,1.5,0,YAW===0?[[0,-.43,.195,'#5c9c4f'],[-.01,.02,.255,'#4f8f45'],[.13,.49,.155,'#3f7f3a'],[-.17,.45,.125,'#6aa85a']]:[[.05,-.5,.2,'#5c9c4f'],[-.12,.0,.26,'#4f8f45'],[.1,.5,.17,'#3f7f3a'],[-.2,.42,.14,'#6aa85a']])); }
  return b; }
/* ---------- nhà của chủ đất: số tầng = số nhà, tầng 5 = khách sạn ---------- */
/* đặc điểm con vật trên nóc nhà: 0 Mèo,1 Chó,2 Thỏ,3 Rồng,4 Ô tô,5 Robot */
export function homeTopper(b,tk,col,y,acc='#f0e8d8'){ const S=f=>new THREE.Color(col).multiplyScalar(f).getStyle();
  const C=M(col,{roughness:.55}), A=M(acc,{roughness:.5}), AD=M(new THREE.Color(acc).multiplyScalar(.82).getStyle());
  if(tk===0){ // Mèo: tai nhọn (vành màu phụ)
    [-1,1].forEach(sx=>{ const e=new THREE.Mesh(new THREE.ConeGeometry(.085,.18,4),C); e.rotation.set(0,Math.PI/4,-sx*.3); e.position.set(sx*.12,y+.08,0); e.castShadow=true; b.g.add(e);
      const i=new THREE.Mesh(new THREE.ConeGeometry(.045,.1,4),A); i.rotation.set(0,Math.PI/4,-sx*.3); i.position.set(sx*.12,y+.09,.02); b.g.add(i); }); }
  else if(tk===1){ // Chó: tai cụp màu phụ + mũi
    [-1,1].forEach(sx=>{ const e=b.rbox(.085,.2,.04,acc,sx*.15,y-.07,0,.035); e.rotation.z=sx*.5; }); b.sph(.045,S(.42),0,y+.03,.13); }
  else if(tk===2){ // Thỏ: tai dài, lòng màu phụ
    [-1,1].forEach(sx=>{ b.sph(.055,col,sx*.085,y+.17,0,.8,2.7,.55); b.sph(.03,acc,sx*.085,y+.17,.02,.6,2.3,.45); }); }
  else if(tk===3){ // Gấu: 2 tai tròn + kính tròn
    [-1,1].forEach(sx=>{ b.sph(.07,col,sx*.13,y+.06,0); b.sph(.04,acc,sx*.13,y+.065,.035); });
    [-1,1].forEach(sx=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,8,16),M('#3b2f2a')); t.position.set(sx*.055,y-.02,.14); b.g.add(t); }); }
  else if(tk===4){ // Cáo: 2 tai nhọn to, lòng sáng
    [-1,1].forEach(sx=>{ const e=new THREE.Mesh(new THREE.ConeGeometry(.08,.22,4),C); e.rotation.set(0,Math.PI/4,-sx*.25); e.position.set(sx*.13,y+.09,0); e.castShadow=true; b.g.add(e);
      const i=new THREE.Mesh(new THREE.ConeGeometry(.045,.13,4),A); i.rotation.set(0,Math.PI/4,-sx*.25); i.position.set(sx*.13,y+.09,.02); b.g.add(i); }); }
  else if(tk===5){ // Gấu trúc: 2 tai đen tròn + quầng mắt
    [-1,1].forEach(sx=>{ b.sph(.07,'#2a2a30',sx*.13,y+.06,0); b.sph(.035,'#2a2a30',sx*.06,y-.03,.13,1,1.3,.5); }); }
  else if(tk===6){ // Hamster: 2 tai tròn nhỏ + đồng xu vàng
    [-1,1].forEach(sx=>{ b.sph(.055,col,sx*.12,y+.05,0); b.sph(.03,acc,sx*.12,y+.055,.03); });
    b.cyl(.07,.07,.02,'#f3c43a',0,y+.07,.1,16); }
  else if(tk===7){ // Cánh cụt: mỏ cam + nơ đỏ
    const bk=new THREE.Mesh(new THREE.ConeGeometry(.05,.12,10),M('#f0932b')); bk.rotation.x=Math.PI/2; bk.position.set(0,y+.02,.16); b.g.add(bk);
    [-1,1].forEach(sx=>{ const w=new THREE.Mesh(new THREE.ConeGeometry(.04,.08,10),M('#d93a3a')); w.rotation.z=sx*Math.PI/2; w.position.set(sx*.05,y-.08,.14); b.g.add(w); }); b.sph(.022,'#d93a3a',0,y-.08,.15); }
}
/* ===== NHÀ CỬA v3: cờ sở hữu + 5 cấp kiến trúc khác nhau, tỉ lệ màu 50% chủ / 30% kem / 15% kính / 5% vàng ===== */
export const HOME_PAL=[
  {c:'#EF8A32'},{c:'#3478D4'},{c:'#ED74AC'},{c:'#32965D'},{c:'#DA4545'},{c:'#23AF9B'},{c:'#EDB829'},{c:'#8054CC'}];
const CREAM='#FFF4DC', GLASS='#A8D3E5', GOLDC='#E8BD62', WOOD='#A66C45';
const shade=(h,f)=>new THREE.Color(h).multiplyScalar(f).getStyle();
/* phù hiệu nhỏ của từng con (đặt trên mặt tiền / nóc), thu nhỏ, tinh tế */
function badge(b,tk,col,x,y,z,s=1){ s*=1.75; const W=M('#fff8ee',{roughness:.5}), C=M(col,{roughness:.5}), D=M('#2a2a30');
  const disc=b.cyl(.075*s,.075*s,.02,W,x,y,z,20); disc.rotation.x=Math.PI/2;
  const g=new THREE.Group(); g.position.set(x,y,z+.012);
  const dot=(dx,dy,r,m)=>{ const q=new THREE.Mesh(new THREE.SphereGeometry(r*s,10,8),m); q.scale.z=.35; q.position.set(dx*s,dy*s,0); g.add(q); };
  if(tk===0||tk===1){ dot(0,-.012,.028,C); dot(-.03,.025,.013,C); dot(-.01,.04,.013,C); dot(.01,.04,.013,C); dot(.03,.025,.013,C); }   /* bàn chân */
  else if(tk===2){ dot(-.015,.015,.014,C); dot(.015,.015,.014,C); const e1=new THREE.Mesh(new THREE.CapsuleGeometry(.011*s,.05*s,4,8),C); e1.position.set(-.015*s,.02*s,0); g.add(e1); const e2=e1.clone(); e2.position.x=.015*s; g.add(e2); }
  else if(tk===3){ dot(0,0,.03,C); dot(-.028,.028,.014,C); dot(.028,.028,.014,C); }
  else if(tk===4){ const t=new THREE.Mesh(new THREE.ConeGeometry(.03*s,.07*s,4),C); t.rotation.z=Math.PI/4; t.position.set(0,0,0); g.add(t); dot(.02,.02,.012,W); }
  else if(tk===5){ dot(0,0,.028,D); dot(-.028,.028,.014,D); dot(.028,.028,.014,D); }
  else if(tk===6){ const r=new THREE.Mesh(new THREE.TorusGeometry(.03*s,.009*s,8,20),M(GOLDC)); g.add(r); dot(0,0,.012,M(GOLDC)); }
  else { const l=new THREE.Mesh(new THREE.ConeGeometry(.022*s,.045*s,8),C); l.rotation.z=Math.PI/2; l.position.x=-.025*s; g.add(l); const r2=l.clone(); r2.rotation.z=-Math.PI/2; r2.position.x=.025*s; g.add(r2); dot(0,0,.011,C); }
  b.g.add(g); }
/* điểm nhấn trên nóc: nhỏ, kiểu phù hiệu kiến trúc */
function roofMark(b,tk,col,y,s=1){ s*=1.7; const C=M(col,{roughness:.55}), K=M('#2a2a30'), W=M('#fff8ee');
  if(tk===0||tk===4){ [-1,1].forEach(sx=>{ const e=new THREE.Mesh(new THREE.ConeGeometry(.045*s,.1*s,4),C); e.rotation.y=Math.PI/4; e.position.set(sx*.07*s,y+.05*s,0); b.g.add(e); }); if(tk===4){ b.sph(.05*s,'#ffffff',.14*s,y+.04*s,0,1.8,.8,.8); b.sph(.03*s,'#ffffff',.2*s,y+.05*s,0,1,.9,.9); } }
  else if(tk===2){ [-1,1].forEach(sx=>{ b.sph(.03*s,col,sx*.05*s,y+.12*s,0,.8,3.6,.6); b.sph(.016*s,'#ffd6e8',sx*.05*s,y+.12*s,.012*s,.6,3.2,.4); }); const ca=new THREE.Mesh(new THREE.ConeGeometry(.018*s,.07*s,8),M('#f08a2a')); ca.rotation.z=Math.PI; ca.position.set(0,y+.035*s,.05*s); b.g.add(ca); b.sph(.012*s,'#4aa54a',0,y+.075*s,.05*s); }
  else if(tk===3){ [-1,1].forEach(sx=>b.sph(.04*s,col,sx*.07*s,y+.04*s,0)); }
  else if(tk===5){ [-1,1].forEach(sx=>b.sph(.04*s,'#2a2a30',sx*.07*s,y+.04*s,0)); }
  else if(tk===6){ [-1,1].forEach(sx=>b.sph(.03*s,col,sx*.06*s,y+.03*s,0)); b.sph(.03*s,'#3a2a1a',0,y+.07*s,0,.7,1.6,.6); b.sph(.012*s,'#f2ead2',0,y+.07*s,.02*s,.4,1.3,.3); }
  else if(tk===7){ [-1,1].forEach(sx=>{ const w=new THREE.Mesh(new THREE.ConeGeometry(.03*s,.06*s,8),M(GOLDC)); w.rotation.z=sx*Math.PI/2; w.position.set(sx*.035*s,y+.03*s,0); b.g.add(w); }); b.sph(.016*s,GOLDC,0,y+.03*s,0); }
  else { const bn=b.cyl(.012*s,.012*s,.1*s,W,0,y+.03*s,0,8); bn.rotation.z=Math.PI/2; [-1,1].forEach(sx=>[-1,1].forEach(sy=>b.sph(.016*s,'#fff8ee',sx*.05*s,y+.03*s+sy*.012*s,0))); } }

export function buildHome(level,col,tk=0){
  const b=new B(); const P=HOME_PAL[tk]||HOME_PAL[0]; col=P.c;
  const own=M(shade(col,.92),{roughness:.5,emissive:col,emissiveIntensity:.12}), ownD=M(shade(col,.72),{roughness:.55}), ownL=M(new THREE.Color(col).lerp(new THREE.Color('#ffffff'),.18).getStyle(),{roughness:.55,emissive:col,emissiveIntensity:.06}), cream=M(CREAM,{roughness:.6}), glass=M(GLASS,{roughness:.25,metalness:.1}), gold=M(GOLDC,{roughness:.35,metalness:.4}), wood=M(WOOD,{roughness:.7}), dark=M('#4a4a52',{roughness:.6}), warm=M('#ffe7a8',{roughness:.4,emissive:'#ffd27a',emissiveIntensity:.35});
  const win=(x,y,z,w,h,m=glass)=>{ b.rbox(w+.04,h+.04,.025,cream,x,y,z,.012); b.rbox(w,h,.02,m,x,y,z+.012,.01); };
  const winS=(x,y,z,w,h,m=glass)=>{ b.rbox(.025,h+.04,w+.04,cream,x,y,z,.012); b.rbox(.02,h,w,m,x+.012,y,z,.01); };
  const rail=(x,y,z,w,d)=>{ b.box(w,.012,.012,gold,x,y+.07,z+d/2); b.box(.012,.012,d,gold,x-w/2,y+.07,z); b.box(.012,.012,d,gold,x+w/2,y+.07,z); for(let i=0;i<=4;i++) b.box(.01,.07,.01,gold,x-w/2+i*w/4,y,z+d/2); };
  /* ---- cấp 0: cột cờ sở hữu ---- */
  if(level===0){
    b.cyl(.05,.06,.02,gold,0,0,0,14); b.cyl(.012,.014,.5,gold,0,.02,0,10); b.sph(.02,GOLDC,0,.53,0);
    /* lá cờ cong nhẹ: dải mỏng uốn bằng nhiều lát */
    const seg=7, L=.24, H=.15; for(let i=0;i<seg;i++){ const t=i/seg, x0=.012+t*L, w=L/seg+.004, dy=Math.sin(t*3.2)*.012, h=H*(1-t*.25); b.rbox(w,h,.014,i%2?own:ownD,x0+w/2,.52-h/2-dy-t*.02,0,.004); }
    badge(b,tk,col,.11,.455,.012,.6);
    return b; }
  const d0=.46;
  /* ---- cấp 1: nhà nhỏ một tầng, tường kem, mái ngói màu chủ, bậc thềm ---- */
  if(level===1){ const w=.5, d=d0, h=.3;
    b.rbox(w+.1,.04,d+.1,M('#d9cfbd'),0,-.02,0,.02); b.box(w*.5,.03,.1,cream,0,.0,d/2+.05);          /* nền + bậc thềm */
    b.rbox(w,h,d,ownL,0,.02,0,.03); b.rbox(w+.02,.08,d+.02,ownD,0,.02,0,.02);
    b.rbox(.14,.2,.02,wood,-.1,.02,d/2+.005,.02); b.sph(.012,GOLDC,-.055,.12,d/2+.02);                   /* cửa gỗ */
    win(.13,.17,d/2,.13,.12); winS(w/2,.17,0,.14,.12);
    b.roof(w+.14,.2,d+.14,own,0,h+.02,0); b.rbox(w+.16,.03,.05,ownD,0,h+.22,0,.01);                      /* mái ngói màu chủ */
    b.rbox(.06,.1,.06,cream,w*.3,h+.08,-.08,.01);                                                           /* ống khói */
    badge(b,tk,col,.17,h*.5+.02,d/2+.03,.5); roofMark(b,tk,col,h+.2,.8);
    return b; }
  /* ---- cấp 2: biệt thự hai tầng, mái nhiều khối, ban công, mái hiên ---- */
  if(level===2){ const w=.56, d=d0, fh=.3;
    b.rbox(w+.1,.04,d+.1,M('#d9cfbd'),0,-.02,0,.02);
    b.rbox(w,fh*2,d,ownL,0,.02,0,.03);
    b.rbox(w*.42,fh*2+.02,.12,ownD,-.14,.02,d/2-.02,.02);                                                  /* khối mặt tiền màu chủ */
    b.rbox(.14,.2,.02,wood,-.14,.02,d/2+.1,.02);                                                           /* cửa */
    b.box(.26,.02,.16,ownD,-.14,.25,d/2+.08); [-1,1].forEach(sx=>b.box(.012,.12,.012,gold,-.14+sx*.11,.13,d/2+.15)); /* mái hiên */
    win(.16,.16,d/2,.14,.13); win(.16,fh+.15,d/2,.16,.14); win(-.14,fh+.16,d/2+.1,.14,.13);
    b.box(.3,.02,.12,cream,.16,fh,d/2+.05); rail(.16,fh+.02,d/2+.05,.3,.12);                                /* ban công */
    winS(w/2,.16,.05,.14,.13); winS(w/2,fh+.15,.05,.14,.13);
    b.roof(w*.56,.16,d+.14,own,.16,fh*2+.02,0); b.roof(w*.46,.2,d+.1,own,-.14,fh*2+.02,0);              /* mái hai khối */
    b.rbox(w*.46+.04,.03,.05,ownD,-.14,fh*2+.22,0,.01);
    badge(b,tk,col,-.14,fh+.45,d/2+.16,.5); roofMark(b,tk,col,fh*2+.2,.8);
    return b; }
  /* ---- cấp 3: nhà phố cao cấp ba tầng, hiện đại, kính lớn, ban công từng tầng ---- */
  if(level===3){ const w=.54, d=d0, fh=.3, H=fh*3;
    b.rbox(w+.1,.04,d+.1,M('#d9cfbd'),0,-.02,0,.02);
    b.rbox(w,H,d,ownL,0,.02,0,.025);
    b.rbox(w*.4,H+.02,.06,ownD,.15,.02,d/2-.01,.015); b.rbox(.06,H+.02,d,ownD,w/2-.02,.02,0,.012);          /* dải màu chủ dọc mặt tiền + cạnh bên */
    b.rbox(w*.52,fh*.8,.02,glass,-.12,.03,d/2+.005,.01); b.box(.012,fh*.8,.02,gold,-.12,.03,d/2+.01);     /* cửa kính lớn tầng trệt */
    for(let k=1;k<3;k++){ const y=.02+k*fh; b.box(w*.62,.02,.1,cream,-.1,y,d/2+.04); rail(-.1,y+.02,d/2+.04,w*.62,.1); b.rbox(w*.5,fh*.6,.02,glass,-.1,y+.08,d/2+.005,.01); win(.16,y+fh*.5,d/2+.02,.1,.14,warm); }
    win(.16,fh*.5,d/2+.02,.1,.14,warm);
    for(let k=0;k<3;k++){ winS(w/2,.02+k*fh+fh*.5,.02,.16,.14); b.box(w+.02,.012,d+.02,ownD,0,.02+k*fh+fh-.006,0); }
    b.rbox(w+.04,.04,d+.04,ownD,0,H+.02,0,.01); b.rbox(w*.5,.03,d*.6,cream,-.08,H+.06,0,.01);             /* mái bằng + sân nhỏ */
    /* chậu cây */
    badge(b,tk,col,.16,H-.08,d/2+.05,.5); roofMark(b,tk,col,H+.08,.75);
    return b; }
  /* ---- cấp 4: chung cư cao cấp bốn tầng, mái bằng, kính xanh, sân thượng ---- */
  if(level===4){ const w=.6, d=d0+.04, fh=.3, H=fh*4;
    b.rbox(w+.1,.04,d+.1,M('#d9cfbd'),0,-.02,0,.02);
    b.rbox(w,H,d,own,0,.02,0,.025);                                                                         /* khối chính màu chủ */
    b.rbox(w*.5,H+.02,d*.55,ownL,-.12,.02,d*.3,.02);                                                      /* khối kem lồi phía trước */
    for(let k=0;k<4;k++){ const y=.02+k*fh; b.box(w+.02,.016,d+.02,cream,0,y+fh-.008,0);                  /* vạch phân tầng */
      b.rbox(w*.44,fh*.55,.02,glass,-.12,y+.1,d/2+.005+d*.05,.008);                                       /* băng kính */
      win(.17,y+fh*.5,d/2+.005,.13,.15,k%2?warm:glass); winS(w/2,y+fh*.5,.0,.16,.15); }
    b.rbox(w*.36,fh*.7,.02,glass,-.12,.03,d/2+.005+d*.05,.01); b.box(.012,fh*.7,.02,gold,-.12,.03,d/2+.01+d*.05);   /* sảnh kính */
    b.rbox(w+.04,.04,d+.04,ownD,0,H+.02,0,.01); rail(0,H+.06,d/2-.06,w*.9,d*.8);                           /* sân thượng */
    
    b.rbox(.16,.06,.12,cream,.08,H+.06,.1,.01);                                                             /* buồng thang máy */
    badge(b,tk,col,.17,H-.06,d/2+.03,.5); roofMark(b,tk,col,H+.1,.7);
    return b; }
  /* ---- khách sạn: Luxury Boutique Hotel 6 tầng, sảnh lớn, mái che, biển H, viền vàng, sao trên nóc ---- */
  { const w=.66, d=d0+.08, fh=.235, H=fh*6;
    b.rbox(w+.12,.04,d+.12,M('#d9cfbd'),0,-.02,0,.02);
    b.rbox(w,H,d,ownL,0,.02,0,.03);                                                                        /* thân màu chủ nhạt */
    [-1,1].forEach(sx=>b.rbox(w*.22,H+.02,d*.2,ownD,sx*w*.4,.02,d/2-.02,.02));                              /* hai cột cánh màu chủ */
    b.rbox(w*.5,fh*1.2,d*.3,own,0,.02,d/2+.02,.02);                                                        /* sảnh đón khách */
    b.rbox(w*.3,fh*.9,.02,glass,0,.05,d/2+d*.15+.005,.01); [-1,1].forEach(sx=>b.box(.012,fh*.9,.02,gold,sx*w*.15,.05,d/2+d*.15+.01));
    b.box(w*.56,.02,.22,ownD,0,fh*1.2+.02,d/2+.1); [-1,1].forEach(sx=>b.box(.012,fh*1.2,.012,gold,sx*w*.26,.02,d/2+.2));   /* mái che lối vào */
    for(let k=1;k<6;k++){ const y=.02+k*fh; b.box(w+.02,.014,d+.02,gold,0,y-.007,0);                                     /* viền vàng mỗi tầng */
      for(let i=-1;i<=1;i++) win(i*w*.19,y+fh*.5,d/2+.005,.1,.14,(k+i)%2?warm:glass); winS(w/2,y+fh*.5,.0,.14,.14,k%2?warm:glass); }
    b.box(w*.5,.03,.1,cream,0,fh*1.2+.02,d/2+.0); rail(0,fh*1.2+.05,d/2,w*.5,.1);                        /* ban công trên sảnh */
    /* biển HOTEL (tấm vàng + chữ H nổi) */
    b.rbox(w*.34,.1,.03,gold,0,H-.12,d/2+.02,.01); b.box(.016,.07,.02,own,-.02,H-.105,d/2+.04); b.box(.016,.07,.02,own,.02,H-.105,d/2+.04); b.box(.04,.014,.02,own,0,H-.08,d/2+.04);
    b.rbox(w+.06,.05,d+.06,own,0,H+.02,0,.012); rail(0,H+.07,0,w*.86,d*.8); b.rbox(w*.4,.08,d*.4,cream,0,H+.07,-.02,.015);   /* sân thượng + khối mái */
    b.rbox(w*.3,.06,d*.3,ownD,0,H+.15,-.02,.01);
    /* ngôi sao vàng trên nóc */
    { const st=new THREE.Shape(); for(let i=0;i<10;i++){ const r=i%2?.03:.07, a=i/10*Math.PI*2-Math.PI/2; i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r); } st.closePath(); const sg=new THREE.ExtrudeGeometry(st,{depth:.02,bevelEnabled:false}); const sm=new THREE.Mesh(sg,gold); sm.position.set(0,H+.3,-.02); sm.rotation.y=Math.PI/8; b.g.add(sm); b.cyl(.01,.01,.1,gold,0,H+.21,-.02,8); }
    
    badge(b,tk,col,0,fh*3.5,d/2+.03,.6); roofMark(b,tk,col,H+.08,.7);
    return b; }
}


/* một ô đất đúng như trên bàn (cùng hình khối, vật liệu), dải màu = màu chủ */
export function buildTileIcon(col){ const b=new B(), w=EU, d=DU, BD=.44; b.rbox(w-.008,TH,d-.008,M('#fff8e9',{roughness:.55}),0,0,0,.012); b.rbox(w-.008,.024,BD,M(col,{roughness:.5,emissive:col,emissiveIntensity:.27}),0,TH-.018,(d-.008)/2-BD/2,.008); b.box(w-.008,.028,.012,M(dkc(col),{roughness:.6}),0,TH-.02,(d-.008)/2-BD+.006); return b; }
