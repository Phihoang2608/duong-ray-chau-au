import {THREE,B,M,EM,GOLD,rnd,setSeed,pick,LAN,lantern,lanternString,lampPost,tree,bush,shophouse} from './lib.js';
export const pos=i=> i<=10?[11,11-i]: i<=20?[11-(i-10),1]: i<=30?[1,1+(i-20)]:[1+(i-30),11];
export const tc=i=>{ const [r,c]=pos(i); return [c-6,r-6]; };
export const outDir=i=> i%10===0?null: i<10?[0,1]: i<20?[-1,0]: i<30?[0,-1]:[1,0];
const KIND=['go','p','chest','p','tax','r','p','chance','p','p','jail','p','ue','p','p','r','p','chest','p','p','park','p','chance','p','p','r','p','p','uw','p','gojail','p','p','chest','p','r','chance','p','tax','p'];
const GRP={1:'brown',3:'brown',6:'lblue',8:'lblue',9:'lblue',11:'pink',13:'pink',14:'pink',16:'orange',18:'orange',19:'orange',21:'red',23:'red',24:'red',26:'yellow',27:'yellow',29:'yellow',31:'green',32:'green',34:'green',37:'dblue',39:'dblue'};
const COL={brown:'#9a6240',lblue:'#7fcdf2',pink:'#e7479f',orange:'#f58a26',red:'#e0352f',yellow:'#f6d21c',green:'#1fa55a',dblue:'#2c5fd6',r:'#454a5e',u:'#8f96a8'};
export const TH=.08, G=-.62;
const FAR=[-.17,-.17];

function texCanvas(S,fn){ const cv=document.createElement('canvas'); cv.width=cv.height=S; fn(cv.getContext('2d'),S); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function signTex(txt,bg,fg,font='bold 150px "Baloo 2",Arial'){ return texCanvas(256,(q,S)=>{ q.fillStyle=bg; q.fillRect(0,0,S,S); q.fillStyle=fg; q.font=font; q.textAlign='center'; q.textBaseline='middle'; q.fillText(txt,S/2,S/2+10); }); }

/* ---------- vật trang trí trên các ô đặc biệt ---------- */
function propGo(){ const b=new B();
  [-1,1].forEach(s=>{ b.cyl(.05,.06,.62,'#c5362b',s*.26,0,0,12); b.cyl(.075,.075,.05,'#e2b04a',s*.26,0,0,12); });
  b.box(.74,.07,.14,'#c5362b',0,.56,0); b.roof(.86,.14,.3,'#3c2a3a',0,.63,0); b.box(.6,.05,.12,'#c5362b',0,.76,0); b.roof(.62,.12,.24,'#3c2a3a',0,.81,0);
  b.box(.34,.1,.02,EM('#ffd978',1.1),0,.44,.075).castShadow=false;
  lantern(b,-.14,.36,.03,'#ff5340',.5,.7); lantern(b,.14,.36,.03,'#ffae2b',.5,.7); return b; }
function propJail(){ const b=new B(); b.rbox(.5,.4,.42,'#7d8494',0,0,0,.03); b.box(.56,.06,.48,'#555b6b',0,.4,0);
  b.box(.26,.24,.02,EM('#ffb04a',1.3),0,.1,.212).castShadow=false; for(let i=0;i<5;i++) b.cyl(.012,.012,.26,'#22252e',-.1+i*.05,.09,.225,6);
  b.box(.3,.03,.04,'#22252e',0,.34,.22); b.box(.3,.03,.04,'#22252e',0,.08,.22); return b; }
function propPark(){ const b=new B(); b.cyl(.02,.02,.5,'#2a2d3a',-.2,0,-.12,8);
  const s=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.03),[M('#2a62d8'),M('#2a62d8'),M('#2a62d8'),M('#2a62d8'),new THREE.MeshStandardMaterial({map:signTex('P','#2a62d8','#ffffff'),emissive:'#ffffff',emissiveMap:signTex('P','#1b47a8','#ffffff'),emissiveIntensity:.8}),M('#2a62d8')]); b.add(s,-.2,.56,-.12);
  /* xe hơi nhỏ */
  b.rbox(.4,.11,.2,'#f0c23a',.1,.05,.05,.04); b.rbox(.22,.1,.17,'#f6d466',.08,.15,.05,.04); b.box(.2,.06,.172,EM('#9fe0ff',.5),.08,.17,.05);
  [[-.04,-.05],[.24,-.05],[-.04,.15],[.24,.15]].forEach(([x,z])=>{ const w=b.cyl(.045,.045,.03,'#1c1c22',x,.0,z,12); w.rotation.x=Math.PI/2; w.position.y=.045; });
  b.sph(.02,EM('#fff3c0',3),.305,.1,0).castShadow=false; b.sph(.02,EM('#fff3c0',3),.305,.1,.1).castShadow=false; return b; }
function propGoJail(){ const b=new B(); b.rbox(.34,.5,.34,'#2d4f9e',0,0,0,.03); b.box(.4,.05,.4,'#1d3572',0,.5,0); b.box(.2,.18,.02,EM('#cfe8ff',1.0),0,.24,.172).castShadow=false;
  b.cyl(.05,.05,.07,EM('#ff3b30',2.6),-.07,.55,0,10).castShadow=false; b.cyl(.05,.05,.07,EM('#3b7bff',2.6),.07,.55,0,10).castShadow=false; b.glow(-.07,.6,0,'#ff3b30',.5,.8); b.glow(.07,.6,0,'#3b7bff',.5,.8); return b; }
function propTrain(){ const b=new B(); b.box(.7,.02,.05,'#3a3f52',0,0,-.09); b.box(.7,.02,.05,'#3a3f52',0,0,.09); for(let i=0;i<6;i++) b.box(.05,.015,.3,'#5a4630',-.3+i*.12,0,0);
  b.rbox(.26,.2,.2,'#c8372d',-.14,.07,0,.03); b.box(.3,.03,.24,'#3a1d1a',-.14,.27,0); b.box(.1,.09,.02,EM('#ffd486',1.4),-.14,.15,.102).castShadow=false;
  const bo=b.cyl(.085,.085,.32,'#2c3a4f',.12,.0,0,16); bo.rotation.z=Math.PI/2; bo.position.y=.16; b.cyl(.03,.04,.12,'#20222e',.2,.24,0,10); b.cyl(.045,.03,.03,'#e2b04a',.2,.36,0,10);
  b.sph(.03,EM('#fff0b8',3),.285,.16,0).castShadow=false; b.glow(.3,.16,0,'#ffe9a8',.4,.8);
  [-.2,-.06,.08,.2].forEach(x=>{ [-.1,.1].forEach(z=>{ const w=b.cyl(.05,.05,.025,'#e2b04a',x,0,z,12); w.rotation.x=Math.PI/2; w.position.y=.05; }); }); return b; }
function propChance(){ const b=new B(); b.cyl(.03,.04,.2,'#3a2a5c',0,0,0,8);
  const mats=[0,1,2,3,4,5].map(i=>i===2||i===3?M('#6b3fd6'):new THREE.MeshStandardMaterial({map:signTex('?','#7a4be6','#fff6c8'),emissive:'#ffffff',emissiveMap:signTex('?','#4a2bb0','#ffe9a0'),emissiveIntensity:1.0}));
  const c=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),mats); c.rotation.y=Math.PI/4; b.add(c,0,.36,0); b.box(.2,.03,.2,'#e2b04a',0,.5,0).rotation.y=Math.PI/4; b.glow(0,.36,0,'#9a7bff',1.0,.55); return b; }
function propChest(){ const b=new B(); const g=new B(); g.rbox(.36,.18,.24,'#8a5326',0,0,0,.02); const lid=g.cyl(.12,.12,.36,'#9a5f2c',0,0,0,16); lid.rotation.z=Math.PI/2; lid.position.set(0,.18,0); lid.scale.set(1,1,1);
  [-.13,0,.13].forEach(x=>{ g.box(.035,.2,.25,GOLD(),x,0,0); }); g.box(.06,.07,.02,GOLD(),0,.1,.125);
  for(let i=0;i<5;i++) g.cyl(.035,.035,.012,EM('#ffd24a',1.6,{metalness:.6,roughness:.3}),-.2+rnd()*.1,.0+i*.012,.16+rnd()*.03,12);
  b.put(g,0,0,0,Math.PI/4); b.glow(0,.16,0,'#ffd24a',.8,.45); return b; }
function propTax(){ const b=new B(); [[-.1,0,6],[.06,.04,9],[.0,-.14,4],[.17,-.1,5]].forEach(([x,z,n])=>{ for(let i=0;i<n;i++) b.cyl(.065,.065,.022,M(i%2?'#e9b949':'#f3cc62',{metalness:.7,roughness:.3}),x+(rnd()-.5)*.012,i*.024,z+(rnd()-.5)*.012,16); });
  b.glow(0,.16,0,'#ffcf5a',.7,.35); return b; }
function propPower(){ const b=new B(); [[-.09,-.09],[.09,-.09],[-.09,.09],[.09,.09]].forEach(([x,z])=>{ const l=b.box(.022,.66,.022,'#7f8798',x*.7,0,z*.7); });
  [.18,.38,.56].forEach((y,i)=>{ b.box(.3-i*.05,.02,.02,'#7f8798',0,y,0); b.box(.02,.02,.3-i*.05,'#7f8798',0,y,0); }); b.box(.46,.025,.03,'#7f8798',0,.6,0);
  const s=new THREE.Shape(); [[.02,.2],[-.08,-.01],[-.01,-.01],[-.04,-.2],[.09,.04],[.01,.04]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}); const m=new THREE.Mesh(g,EM('#ffe14a',2.4)); m.rotation.y=Math.PI/4; b.add(m,.02,.32,.14,false); b.glow(.04,.32,.16,'#ffe14a',.7,.6); return b; }
function propWater(){ const b=new B(); [[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([x,z])=>b.cyl(.016,.016,.34,'#7f8798',x,0,z,6)); b.cyl(.17,.17,.24,'#3f9be0',0,.32,0,20); b.cone(.19,.1,'#2a6fb0',0,.56,0,20); b.cyl(.175,.175,.03,'#d7ecff',0,.4,0,20);
  b.sph(.05,EM('#8fdcff',1.6),0,.44,.175,1,1.3,.5).castShadow=false; return b; }

/* ---------- công viên giữa bàn ---------- */
function parkTex(){ return texCanvas(2048,(q,S)=>{ const u=S/9; const R=(a,b)=>a+rnd()*(b-a);
  const g=q.createRadialGradient(S/2,S/2,S*.1,S/2,S/2,S*.75); g.addColorStop(0,'#2f8452'); g.addColorStop(1,'#226640'); q.fillStyle=g; q.fillRect(0,0,S,S);
  for(let i=0;i<2600;i++){ q.fillStyle=pick(['rgba(60,150,85,.22)','rgba(22,84,52,.24)','rgba(110,185,100,.1)']); const r=R(6,26); q.beginPath(); q.ellipse(R(0,S),R(0,S),r,r*.6,R(0,3),0,7); q.fill(); }
  /* viền */
  q.strokeStyle='#d9c79e'; q.lineWidth=u*.16; q.strokeRect(u*.08,u*.08,S-u*.16,S-u*.16);
  /* lối đi chéo */
  const path=(x1,y1,x2,y2)=>{ q.strokeStyle='#bfae88'; q.lineWidth=u*.62; q.beginPath(); q.moveTo(x1,y1); q.lineTo(x2,y2); q.stroke(); q.strokeStyle='#d6c7a2'; q.lineWidth=u*.5; q.stroke();
    q.save(); q.strokeStyle='rgba(150,130,95,.55)'; q.lineWidth=3; const L=Math.hypot(x2-x1,y2-y1), n=Math.floor(L/(u*.28)), a=Math.atan2(y2-y1,x2-x1); for(let i=1;i<n;i++){ const t=i/n, px=x1+(x2-x1)*t, py=y1+(y2-y1)*t; q.beginPath(); q.moveTo(px-Math.sin(a)*u*.25,py+Math.cos(a)*u*.25); q.lineTo(px+Math.sin(a)*u*.25,py-Math.cos(a)*u*.25); q.stroke(); } q.restore(); };
  path(0,0,S,S); path(S,0,0,S);
  /* sân tròn */
  q.fillStyle='#bfae88'; q.beginPath(); q.arc(S/2,S/2,u*1.95,0,7); q.fill(); q.fillStyle='#cbbb94'; q.beginPath(); q.arc(S/2,S/2,u*1.84,0,7); q.fill();
  for(let k=0;k<4;k++){ q.strokeStyle=k%2?'rgba(170,140,95,.7)':'rgba(205,120,70,.55)'; q.lineWidth=u*(k%2?.03:.07); q.beginPath(); q.arc(S/2,S/2,u*(1.7-k*.36),0,7); q.stroke(); }
  q.save(); q.translate(S/2,S/2); for(let k=0;k<16;k++){ q.rotate(Math.PI/8); q.fillStyle=k%2?'rgba(214,128,74,.5)':'rgba(240,200,120,.6)'; q.beginPath(); q.moveTo(0,-u*.2); q.lineTo(u*.09,-u*.62); q.lineTo(0,-u*.98); q.lineTo(-u*.09,-u*.62); q.closePath(); q.fill(); }
  q.fillStyle='#d6804a'; q.beginPath(); q.arc(0,0,u*.2,0,7); q.fill(); q.fillStyle='#f2d28a'; q.beginPath(); q.arc(0,0,u*.11,0,7); q.fill(); q.restore();
  /* hồ sen (góc xa bên trái: x<0, quanh (-2.9,0)) */
  const px=S/2-u*2.95, py=S/2; q.fillStyle='#cdbb92'; q.beginPath(); q.ellipse(px,py,u*1.02,u*1.42,0,0,7); q.fill();
  const pg=q.createRadialGradient(px,py,u*.1,px,py,u*1.3); pg.addColorStop(0,'#2f7fb0'); pg.addColorStop(1,'#1d5a8c'); q.fillStyle=pg; q.beginPath(); q.ellipse(px,py,u*.9,u*1.3,0,0,7); q.fill();
  for(let i=0;i<9;i++){ q.strokeStyle='rgba(190,230,255,.22)'; q.lineWidth=3; q.beginPath(); q.ellipse(px+R(-.4,.4)*u,py+R(-.8,.8)*u,R(.1,.3)*u,R(.05,.12)*u,0,0,7); q.stroke(); }
  /* luống hoa (góc xa bên phải: z<0, quanh (0,-2.95)) */
  const fx=S/2, fy=S/2-u*2.95; [['#e9567a',0],['#ffd24a',1],['#ff8a3c',2]].forEach(([c,k])=>{ q.fillStyle='#5a4028'; q.beginPath(); q.ellipse(fx+(k-1)*u*.95,fy+Math.abs(k-1)*u*.5,u*.4,u*.3,0,0,7); q.fill(); });
  }); }
function gazebo(){ const b=new B(); b.cyl(.62,.66,.1,'#b9a98a',0,0,0,6); for(let i=0;i<6;i++){ const a=i/6*6.283+.52; b.cyl(.035,.035,.72,'#c5362b',Math.cos(a)*.5,.1,Math.sin(a)*.5,8); }
  b.cyl(.6,.6,.05,'#5a2a1c',0,.82,0,6); const r=b.cone(.86,.42,'#33405e',0,.86,0,6); const r2=b.cone(.4,.26,'#3c4a6c',0,1.2,0,6); b.sph(.05,GOLD(),0,1.48,0);
  for(let i=0;i<6;i++){ const a=i/6*6.283; lantern(b,Math.cos(a)*.62,.72,Math.sin(a)*.62,LAN[i%LAN.length],.5,.8); }
  b.sph(.07,EM('#ffe2a6',2.2),0,.74,0).castShadow=false; b.pool(0,.12,0,'#ffb85a',1.1,.5); return b; }
function bench(){ const b=new B(); b.box(.5,.04,.16,'#7a4f2c',0,.14,0); b.box(.5,.16,.03,'#7a4f2c',0,.18,-.075); [-.2,.2].forEach(x=>b.box(.04,.14,.14,'#2a2d3a',x,0,0)); return b; }
function deck(col,sym,emi){ const b=new B(); b.cyl(.5,.54,.08,'#b9a98a',0,0,0,24); const t=texCanvas(256,(q,S)=>{ q.fillStyle=col; q.fillRect(0,0,S,S); q.strokeStyle='#ffe9a8'; q.lineWidth=10; q.strokeRect(14,14,S-28,S-28); q.fillStyle='#fff3c8'; q.font='bold 150px "Baloo 2",Arial'; q.textAlign='center'; q.textBaseline='middle'; q.fillText(sym,S/2,S/2+8); });
  for(let i=0;i<7;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.46,.016,.62),i===6?[M('#f6ecd6'),M('#f6ecd6'),new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35}),M('#f6ecd6'),M('#f6ecd6'),M('#f6ecd6')]:M('#f6ecd6')); m.rotation.y=(rnd()-.5)*.16; b.add(m,(rnd()-.5)*.02,.09+i*.017,(rnd()-.5)*.02); }
  b.glow(0,.3,0,emi,1.3,.35); return b; }
function lotus(b,x,z){ b.cyl(.09,.09,.012,'#2f8a50',x,.035,z,12); if(rnd()<.6){ b.sph(.035,EM('#ff9ac0',.9),x+.02,.07,z,1,.8,1).castShadow=false; } }

/* ---------- bàn cờ ---------- */
export function buildBoard(){ setSeed(7); const b=new B();
  /* bệ + mặt bàn sơn mài */
  b.rbox(12.9,.16,12.9,'#585f7a',0,G,0,.06); b.rbox(12.35,.2,12.35,'#6a7190',0,G+.1,0,.06);
  b.rbox(11.86,.5,11.86,M('#5b2620',{roughness:.35}),0,-.5,0,.1);
  [[0,5.84,11.9,.07],[0,-5.84,11.9,.07],[5.84,0,.07,11.9],[-5.84,0,.07,11.9]].forEach(([x,z,w,d])=>b.box(w,.02,d,GOLD(),x,-.008,z));
  b.box(11.2,.02,11.2,'#2a1512',0,-.012,0);
  /* 40 ô */
  for(let i=0;i<40;i++){ const [x,z]=tc(i), k=KIND[i], o=outDir(i);
    const base=k==='p'?'#f6e8c9':k==='r'?'#e3e7ef':(k==='ue'||k==='uw')?'#e8eef2':k==='chance'?'#dccbff':k==='chest'?'#c4f0e2':k==='tax'?'#ffd5c8':k==='go'?'#ffdc8c':k==='jail'?'#cfd4de':k==='park'?'#c3e6f2':'#f6b4aa';
    b.rbox(.955,TH,.955,M(base,{roughness:.6}),x,0,z,.035);
    const band=k==='p'?COL[GRP[i]]:k==='r'?COL.r:(k==='ue'||k==='uw')?COL.u:k==='chance'?'#7a4be6':k==='chest'?'#12a88f':k==='tax'?'#c2332b':null;
    if(band&&o){ const bw=o[0]?.27:.955, bd=o[0]?.955:.27; b.rbox(bw,.02,bd,M(band,{roughness:.5,emissive:band,emissiveIntensity:.22}),x+o[0]*.3425,TH-.006,z+o[1]*.3425,.03); }
    if(!o){ b.rbox(.86,.012,.86,M(k==='go'?'#e9603a':k==='jail'?'#8b93a6':k==='park'?'#3f9fc8':'#d8433a',{roughness:.5}),x,TH-.004,z,.03); b.rbox(.74,.012,.74,M(base,{roughness:.6}),x,TH,z,.03); }
    const P={go:propGo,jail:propJail,park:propPark,gojail:propGoJail,r:propTrain,chance:propChance,chest:propChest,tax:propTax,ue:propPower,uw:propWater}[k];
    if(P){ const corner=!o, ry=(k==='r')?(i<10||(i>20&&i<30)?0:Math.PI/2):(k==='go'||k==='jail'||k==='gojail'||k==='park')?Math.PI/4:0; b.put(P(),x+FAR[0]*(corner?.6:1),TH,z+FAR[1]*(corner?.6:1),ry,corner?1.02:.92); }
  }
  /* công viên */
  { const pl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshStandardMaterial({map:parkTex(),roughness:.95})); pl.rotation.x=-Math.PI/2; pl.receiveShadow=true; pl.position.y=.012; b.g.add(pl);
    /* bờ kè thấp quanh công viên */
    [[0,4.52,9.1,.07],[0,-4.52,9.1,.07],[4.52,0,.07,9.1],[-4.52,0,.07,9.1]].forEach(([x,z,w,d])=>b.rbox(w,.07,d,'#cdbb92',x,0,z,.02));
    /* nước hồ bóng */
    { const w=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshStandardMaterial({color:'#2a77aa',roughness:.08,metalness:.55,transparent:true,opacity:.55})); w.rotation.x=-Math.PI/2; w.scale.set(.9,1.3,1); w.position.set(-2.95,.02,0); b.g.add(w);
      for(let i=0;i<9;i++) lotus(b,-2.95+(rnd()-.5)*1.2,(rnd()-.5)*1.9);
      /* cầu gỗ cong thấp */ const br=new B(); for(let i=0;i<7;i++){ const t=(i-3)/3; br.box(.2,.03,.34,'#a8562e',t*.52,.05+.12*(1-t*t),0); } [-1,1].forEach(s=>{ for(let i=0;i<7;i+=3){ const t=(i-3)/3; br.cyl(.015,.015,.16,'#c5362b',t*.52,.06+.12*(1-t*t),s*.16,6); } }); b.put(br,-2.95,.0,0,Math.PI/2*0,1); }
    /* luống hoa thấp phía xa */
    [['#e9567a',-.95,-2.45],['#ffd24a',0,-2.95],['#ff8a3c',.95,-2.45]].forEach(([c,x,z])=>{ for(let i=0;i<9;i++) bush(b,x+(rnd()-.5)*.6,z+(rnd()-.5)*.42,.42,'#2b7a4c',c); });
    for(let i=0;i<10;i++){ bush(b,-4.1+rnd()*.3,-3.6+i*.75,.5,'#256b45',i%2?'#ff7aa8':null); bush(b,-3.6+i*.75,-4.1+rnd()*.3,.5,'#256b45',i%2?null:'#ffd24a'); }
    /* cây có đèn dây ở nửa gần */
    [[-1.2,3.4,1.15],[.4,3.7,1.0],[1.6,3.2,.9],[-2.4,3.7,.85],[3.4,-1.2,1.15],[3.7,.5,1.0],[3.2,1.8,.9],[3.7,-2.4,.85],[2.9,3.1,1.25],[4.0,2.6,.8],[-3.7,3.9,.75],[3.9,-3.7,.75],[-.6,2.2,.7],[2.2,-.6,.7]].forEach(([x,z,s],i)=>tree(b,x,z,s,pick(['#1f6a46','#23754c','#1b5f43']),i<10?14:6));
    tree(b,-1.6,-1.9,.62,'#d9548c',5); tree(b,-1.9,-1.3,.5,'#e86aa0',3); tree(b,1.7,-3.9,.6,'#23754c',5);
    /* đèn công viên quanh sân tròn */
    [[1.62,1.62,5],[-1.62,-1.62,4],[2.25,0,0],[0,2.25,0],[-2.25,0,0],[0,-2.25,0]].forEach(([x,z,L])=>lampPost(b,x,z,.95,L));
    [[2.3,2.3,5],[-3.2,2.9,0],[2.9,-3.2,0]].forEach(([x,z,L])=>lampPost(b,x,z,1.1,L));
    b.put(gazebo(),3.05,.02,1.05,0,.92);
    b.put(bench(),.9,.02,2.55,Math.PI*.9); b.put(bench(),-.9,.02,2.55,Math.PI*1.1); b.put(bench(),-1.5,.02,-2.0,.6); b.put(bench(),1.2,.02,-1.9,-.5);
    b.put(deck('#6b3fd6','?','#9a7bff'),-2.05,.012,2.05,Math.PI/4+.1); b.put(deck('#0f9c86','★','#4fe0c4'),2.05,.012,-2.05,Math.PI/4-.1);
  }
  return b; }

/* ---------- phố đêm quanh bàn ---------- */
function paveTex(){ const t=texCanvas(1024,(q,S)=>{ q.fillStyle='#2e3552'; q.fillRect(0,0,S,S); const n=8, u=S/n; for(let r=0;r<n;r++) for(let c=0;c<n*2;c++){ const off=(r%2)*u/4; q.fillStyle=pick(['#333b5a','#30375a','#373f60','#2d3452','#343c5c']); q.fillRect(c*u/2+off-u/2+2,r*u+2,u/2-4,u-4); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(26,18); return t; }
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
export function buildTown(){ setSeed(21); const b=new B();
  { const pl=new THREE.Mesh(new THREE.PlaneGeometry(64,44),new THREE.MeshStandardMaterial({map:paveTex(),roughness:.85})); pl.rotation.x=-Math.PI/2; pl.receiveShadow=true; const g=new THREE.Group(); g.add(pl); const s=13.6/Math.SQRT2-22; g.position.set(s/Math.SQRT2,G,s/Math.SQRT2); g.rotation.y=Math.PI/4; b.g.add(g);
    const rv=new THREE.Mesh(new THREE.PlaneGeometry(64,18),new THREE.MeshStandardMaterial({color:'#123a66',roughness:.1,metalness:.6})); rv.rotation.x=-Math.PI/2; const g2=new THREE.Group(); g2.add(rv); const s2=13.6/Math.SQRT2+9; g2.position.set(s2/Math.SQRT2,G-.34,s2/Math.SQRT2); g2.rotation.y=Math.PI/4; b.g.add(g2);
    const q=new B(); q.box(64,.5,.34,'#6a7190',0,G-.4,0); q.box(64,.06,.44,'#8a91ad',0,G+.06,0); for(let i=-20;i<=20;i++){ q.cyl(.035,.04,.36,'#2a2d3a',i*1.5,G+.1,0,8); if(i%2===0) lantern(q,i*1.5,G+.62,0,LAN[(i+40)%7],.6,.9); else q.sph(.045,'#2a2d3a',i*1.5,G+.48,0); } q.box(64,.03,.03,'#2a2d3a',0,G+.36,0);
    const s3=13.45/Math.SQRT2; b.put(q,s3/Math.SQRT2,0,s3/Math.SQRT2,Math.PI/4); }
  /* đèn hoa đăng + thuyền */
  for(let i=0;i<70;i++){ const a=(rnd()-.5)*40, d=14.3+rnd()*7; const x=(d+a)/2*1, z=(d-a)/2; floatLan(b,x,G-.33,z); }
  b.put(boat(),12.4,G-.36,4.2,Math.PI/4+.25,1.5); b.put(boat('#4a2f3a'),3.4,G-.36,13.2,Math.PI/4-.3,1.35); b.put(boat('#3a4a3a'),9.4,G-.36,9.4,Math.PI/4+2.9,1.1);
  /* hai dãy nhà phố cổ phía xa */
  const walls=['#e9b24c','#e2a13e','#f0c56a','#d99a3a','#ecd6a4','#d98a52','#e6b860'], roofs=['#7a3b2c','#6a3326','#5c3a30','#804432','#4f3540'], acc=['#c8402f','#2f7f6a','#3b5fb0','#d98a2a','#8a3fa0'];
  const row=(along,from,to,face)=>{ let p=from; while(p<to){ const w=1.35+rnd()*.65, f=rnd()<.42?3:2, h=shophouse({w,d:1.25+rnd()*.3,floors:f,wall:pick(walls),roof:pick(roofs),accent:pick(acc),sign:rnd()<.6,lan:rnd()<.85?3:2});
      if(face==='x') b.put(h,along,G,p+w/2,Math.PI/2); else b.put(h,p+w/2,G,along,0); p+=w+.06+(rnd()<.18?.5:0); } };
  row(-8.9,-7.9,13.5,'x'); row(-8.9,-7.9,13.5,'z');
  row(-11.2,-11,14,'x'); row(-11.2,-11,14,'z'); row(-13.5,-13.4,13,'x'); row(-13.5,-13.4,13,'z'); row(-15.8,-15.7,11,'x'); row(-15.8,-15.7,11,'z');
  /* cây đa treo đèn lồng ở góc xa */
  { const t=new B(); t.cyl(.22,.32,1.3,'#4a3324',0,0,0,10); [[0,1.9,0,1.05],[.7,1.6,.3,.75],[-.6,1.65,-.3,.78],[.2,1.55,-.7,.7],[-.3,1.5,.7,.7],[0,2.5,0,.7]].forEach(([x,y,z,r])=>t.sph(r,M('#1c5c40',{roughness:.95}),x,y,z,1,.85,1));
    for(let i=0;i<16;i++){ const a=i/16*6.283, r=.75+rnd()*.5; lantern(t,Math.cos(a)*r,1.0+rnd()*.35,Math.sin(a)*r,LAN[i%7],.8,.9); } t.pool(0,.03,0,'#ffb04a',2.6,.5); b.put(t,-7.2,G,-7.2,0,1.25); }
  /* cột + dây đèn lồng qua phố xa */
  const pole=(x,z,h=2.1)=>{ b.cyl(.04,.055,h,'#2a2230',x,G,z,8); b.sph(.06,GOLD(),x,G+h+.03,z); };
  for(let k=0;k<5;k++){ const z=-5.2+k*2.9; pole(-6.55,z); if(k<4){ lanternString(b,[-6.55,G+2.08,z],[-6.55,G+2.08,z+2.9],5,.32); } lanternString(b,[-6.55,G+2.08,z],[-8.25,G+1.7,z+(k%2?.9:-.9)],3,.22); }
  for(let k=0;k<5;k++){ const x=-5.2+k*2.9; pole(x,-6.55); if(k<4){ lanternString(b,[x,G+2.08,-6.55],[x+2.9,G+2.08,-6.55],5,.32); } lanternString(b,[x,G+2.08,-6.55],[x+(k%2?.9:-.9),G+1.7,-8.25],3,.22); }
  /* đèn đường có ánh sáng thật */
  [[-7.4,-3.6,5],[-7.4,2.2,5],[-3.6,-7.4,5],[2.2,-7.4,5],[-7.4,8.2,4],[8.2,-7.4,4]].forEach(([x,z,L])=>{ const p=new B(); lampPost(p,0,0,1.5,L); b.put(p,x,G,z); });
  /* hai khoảng sân gần: giàn đèn lồng, xe hàng, cây */
  const yard=(sx)=>{ const P=(x,z)=>sx>0?[x,z]:[z,x];
    let [x,z]=P(9.3,-1.2); b.put(lanternRack(),x,G,z,Math.PI/4,1.05);
    [x,z]=P(10.9,-5.6); b.put(lanternRack(),x,G,z,Math.PI/4,.95);
    [x,z]=P(8.0,2.6); b.put(stall(pick(acc)),x,G,z,Math.PI/4+(sx>0?.25:-.25),1.05);
    [x,z]=P(12.6,-3.4); b.put(stall(pick(acc)),x,G,z,Math.PI/4,1.0);
    [[7.3,-3.2,1.2],[10.4,.9,1.3],[12.6,-7.0,1.3],[8.4,-6.6,1.1],[13.6,-1.4,1.1],[7.0,4.6,.9]].forEach(([a,c,s],i)=>{ const [tx,tz]=P(a,c); const t=new B(); tree(t,0,0,s,pick(['#1f6a46','#23754c','#1b5f43']),12); if(i%2===0){ for(let j=0;j<4;j++){ const an=j/4*6.283+.4; lantern(t,Math.cos(an)*.34*s,.62*s,Math.sin(an)*.34*s,LAN[(i+j)%7],.6,.8); } } b.put(t,tx,G,tz); });
    [[7.0,-.4,5],[9.6,-3.8,4],[11.4,-1.0,0],[8.6,3.4,0]].forEach(([a,c,L])=>{ const [lx,lz]=P(a,c); const p=new B(); lampPost(p,0,0,1.35,L); b.put(p,lx,G,lz); });
    for(let i=0;i<9;i++){ const [fx,fz]=P(6.45,-4.8+i*1.2); const c=LAN[i%7]; b.rbox(.12,.16,.12,EM(c,1.0),fx,G,fz,.02).castShadow=false; b.glow(fx,G+.1,fz,c,.55,.6); b.pool(fx,G+.02,fz,c,.5,.35); } };
  yard(1); yard(-1);
  return b; }

/* ---------- nhà của chủ đất: số tầng = số nhà, tầng 5 = khách sạn ---------- */
export function buildHome(level,col){ const b=new B(), wall='#e9cf98', wood='#3a2114', dk=new THREE.Color(col).multiplyScalar(.62).getStyle();
  if(level===0){ /* cột đèn lồng đánh dấu chủ đất */ b.cyl(.05,.06,.05,'#3a2114',0,0,0,10); b.cyl(.018,.022,.5,'#3a2114',0,0,0,8); b.box(.2,.02,.02,'#3a2114',.08,.48,0); b.sph(.115,EM(col,.7),.16,.33,0,1,1.15,1).castShadow=false; b.cyl(.04,.04,.03,'#5a3414',.16,.44,0,8); b.cyl(.04,.04,.03,'#5a3414',.16,.2,0,8); b.cyl(.008,.008,.1,'#d93a2a',.16,.09,0,5); return b; }
  if(level<5){ const w=.5, d=.46, fh=.27, H=level*fh; b.rbox(w,H,d,wall,0,0,0,.02); b.box(w+.03,.03,d+.03,'#8f7a5a',0,0,0);
    for(let k=0;k<level;k++){ const y=k*fh; if(k>0){ b.box(w+.05,.025,d+.05,dk,0,y-.012,0); }
      if(k===0){ b.box(.13,.19,.02,wood,-.09,.01,d/2+.002); b.box(.14,.13,.02,EM('#ffb648',2.4),.12,.08,d/2+.002).castShadow=false; b.box(.02,.2,.13,EM('#ffb648',2.4),w/2+.002,.05,-.02).castShadow=false; }
      else { [-.12,.12].forEach(x=>b.box(.12,.15,.02,EM('#ffb648',2.4),x,y+.06,d/2+.002).castShadow=false); b.box(.02,.15,.2,EM('#ffb648',2.4),w/2+.002,y+.06,0).castShadow=false; b.box(.42,.02,.07,wood,0,y+.035,d/2+.03); } }
    { const aw=new THREE.Mesh(new THREE.BoxGeometry(.3,.015,.14),M(col)); aw.rotation.x=.45; b.add(aw,.06,.24,d/2+.06); }
    b.roof(w+.1,.17,d+.14,M(col,{roughness:.55}),0,H,0); b.box(w+.12,.025,.035,dk,0,H+.17,0);
    b.sph(.045,EM(col,.75),-.2,.17,d/2+.07,1,1.15,1).castShadow=false; b.sph(.045,EM('#ffae2b',1.4),w/2+.07,.17,.15,1,1.15,1).castShadow=false;
    return b; }
  /* khách sạn: tháp 5 tầng mái cong, viền vàng */
  const w=.6, d=.56; b.rbox(w+.1,.1,d+.1,'#8f7a5a',0,0,0,.02); let y=.1;
  for(let k=0;k<4;k++){ const s=1-k*.09, fh=.27; b.rbox(w*s,fh,d*s,wall,0,y,0,.02);
    [-.14,0,.14].forEach(x=>b.box(.08*s,.14,.02,EM('#ffb648',2.4),x*s,y+.07,d*s/2+.002).castShadow=false); [-.13,.13].forEach(z=>b.box(.02,.14,.09*s,EM('#ffb648',2.4),w*s/2+.002,y+.07,z*s).castShadow=false);
    y+=fh; const e=b.hip((w*s+.24),.12,(d*s+.24),M(col,{roughness:.5}),0,y-.02,0); b.box(w*s+.1,.02,d*s+.1,GOLD(),0,y-.03,0); }
  b.hip(.4,.3,.38,M(col,{roughness:.5}),0,y+.02,0); b.sph(.045,GOLD(),0,y+.36,0); b.cyl(.012,.012,.12,GOLD(),0,y+.36,0,6);
  if(level===5){ b.box(.2,.26,.03,wood,0,.1,d/2+.012); b.box(.14,.2,.02,EM('#ffb648',2.6),0,.11,d/2+.03).castShadow=false; [-1,1].forEach(s=>{ b.sph(.05,EM('#ff5340',1.5),s*.2,.3,d/2+.08,1,1.15,1).castShadow=false; }); }
  return b; }
