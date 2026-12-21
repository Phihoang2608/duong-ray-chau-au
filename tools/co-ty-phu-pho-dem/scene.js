import {THREE,B,M,EM,GOLD,rnd,setSeed,pick,LAN,lantern,lanternString,lampPost,tree,bush,shophouse} from './lib.js';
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
function parkTex(){ return texCanvas(2048,(q,S)=>{ const u=S/9; const R=(a,b)=>a+rnd()*(b-a);
  const g=q.createRadialGradient(S/2,S/2,S*.1,S/2,S/2,S*.75); g.addColorStop(0,'#3a9c5e'); g.addColorStop(1,'#2a7a48'); q.fillStyle=g; q.fillRect(0,0,S,S);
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
  /* bệ mỏng (bậc thấp): mặt trên gỗ đỏ ngang mặt bàn (y=0), nền xám bên dưới */
  b.rbox(12.3,.1,12.3,M('#7a5a3a',{roughness:.5}),0,-.1,0,.05);
  b.box(12.55,.035,12.55,GOLD(),0,-.1,0);
  b.rbox(12.72,.5,12.72,M('#4a1f29',{roughness:.62}),0,-.6,0,.06);
  b.box(12.92,.05,12.92,GOLD(),0,-.6,0);
  b.rbox(12.98,.12,12.98,M('#2c1016',{roughness:.62}),0,-.72,0,.05);
  const RIM=TU/2-DU; [[0,RIM+DU*.5,12.0,.07],[0,-(RIM+DU*.5),12.0,.07],[RIM+DU*.5,0,.07,12.0],[-(RIM+DU*.5),0,.07,12.0]].forEach(([x,z,w,d])=>b.box(w,.02,d,GOLD(),x,-.008,z));
  b.box(TU-.7,.02,TU-.7,'#2a1512',0,-.012,0);
  /* 40 ô: ô đất kem+dải màu; ô không mua được tô kín màu riêng */
  const SPEC={go:'#f0894a',jail:'#6a7184',park:'#3f9fc8',gojail:'#d8433a',tax:'#35406a',chance:'#7b45e0',chest:'#0f9c86'};
  for(let i=0;i<40;i++){ const g=cellGeo(i), x=g.x, z=g.z, k=KIND[i], o=outDir(i), corner=!o, sp=SPEC[k];
    const base=sp?sp:(k==='p'?'#f6e8c9':k==='r'?'#e3e7ef':(k==='ue'||k==='uw')?'#e8eef2':'#f6e8c9');
    b.rbox(g.w+.01,TH,g.d+.01,sp?M(base,{roughness:.5,emissive:base,emissiveIntensity:.3}):M(base,{roughness:.6}),x,0,z,.016);
    if(sp){ b.rbox(g.w-.1,.012,g.d-.1,M(base,{roughness:.45,emissive:base,emissiveIntensity:.55}),x,TH,z,.03); }
    const band=k==='p'?COL[GRP[i]]:k==='r'?COL.r:(k==='ue'||k==='uw')?COL.u:null;
    if(band&&o){ const BD=.41, tw=g.w+.01, td=g.d+.01, bw=o[0]?BD:tw, bd=o[0]?td:BD, bx=x+o[0]*(tw/2-BD/2), bz=z+o[1]*(td/2-BD/2); b.rbox(bw,.024,bd,M(band,{roughness:.5,emissive:band,emissiveIntensity:.27}),bx,TH-.002,bz,.02); }
    const P={go:propGo,jail:propJail,park:propPark,gojail:propGoJail,r:propTrain}[k];
    if(P){ if(corner){ b.put(P(),x,TH,z,k==='jail'?0:Math.PI/4,k==='jail'?1.0:1.06); }
      else { const ry=(k==='r')?(i<10||(i>20&&i<30)?0:Math.PI/2):0; const px=x-o[0]*(g.w*.14), pz=z-o[1]*(g.d*.14); b.put(P(),px,TH,pz,ry,.95); } }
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
    [['#e9567a',-.8,-2.5],['#ffd24a',0,-2.75],['#ff8a3c',.8,-2.5]].forEach(([c,x,z])=>{ for(let i=0;i<4;i++) bush(b,x+(rnd()-.5)*.5,z+(rnd()-.5)*.35,.4,'#2b7a4c',c); });
    /* cây có đèn dây ở nửa gần */
    [[-3.7,3.75,.7],[3.75,-3.7,.7],[3.9,3.9,.62],[-1.3,3.75,.6],[3.75,-1.3,.6]].forEach(([x,z,s])=>tree(b,x,z,s,pick(['#1f6a46','#23754c','#1b5f43']),8));
    /* đèn công viên quanh sân tròn */
    [[2.1,2.1,5],[-2.1,-2.1,4],[2.3,-2.3,0],[-2.3,2.3,0]].forEach(([x,z,L])=>lampPost(b,x,z,.95,L));
    b.put(gazebo(),3.05,.02,1.05,0,.92);
    b.put(bench(),.9,.02,2.5,Math.PI*.9); b.put(bench(),-.9,.02,2.5,Math.PI*1.1);
    b.put(deck('#6b3fd6','?','#9a7bff'),-2.05,.012,2.05,Math.PI/4+.1); b.put(deck('#0f9c86','★','#4fe0c4'),2.05,.012,-2.05,Math.PI/4-.1);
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
export function buildTown(){ setSeed(21); const b=new B();
  { const pl=new THREE.Mesh(new THREE.PlaneGeometry(64,44),new THREE.MeshStandardMaterial({map:paveTex(),roughness:.85})); pl.rotation.x=-Math.PI/2; pl.receiveShadow=true; const g=new THREE.Group(); g.add(pl); const s=13.6/Math.SQRT2-22; g.position.set(s/Math.SQRT2,G,s/Math.SQRT2); g.rotation.y=Math.PI/4; b.g.add(g);
    const rv=new THREE.Mesh(new THREE.PlaneGeometry(64,18),new THREE.MeshStandardMaterial({color:'#123a66',roughness:.1,metalness:.6})); rv.rotation.x=-Math.PI/2; const g2=new THREE.Group(); g2.add(rv); const s2=13.6/Math.SQRT2+9; g2.position.set(s2/Math.SQRT2,G-.34,s2/Math.SQRT2); g2.rotation.y=Math.PI/4; b.g.add(g2);
    const q=new B(); q.box(64,.5,.34,'#6a7190',0,G-.4,0); q.box(64,.06,.44,'#8a91ad',0,G+.06,0); for(let i=-20;i<=20;i++){ q.cyl(.035,.04,.36,'#2a2d3a',i*1.5,G+.1,0,8); if(i%2===0) lantern(q,i*1.5,G+.62,0,LAN[(i+40)%7],.6,.9); else q.sph(.045,'#2a2d3a',i*1.5,G+.48,0); } q.box(64,.03,.03,'#2a2d3a',0,G+.36,0);
    const s3=13.45/Math.SQRT2; b.put(q,s3/Math.SQRT2,0,s3/Math.SQRT2,Math.PI/4); }
  /* đèn hoa đăng + thuyền */
  for(let i=0;i<16;i++){ const a=(rnd()-.5)*40, d=17+rnd()*6; const x=(d+a)/2*1, z=(d-a)/2; floatLan(b,x,G-.33,z); }
  b.put(boat(),12.4,G-.36,4.2,Math.PI/4+.25,1.5); b.put(boat('#4a2f3a'),3.4,G-.36,13.2,Math.PI/4-.3,1.35); b.put(boat('#3a4a3a'),9.4,G-.36,9.4,Math.PI/4+2.9,1.1);
  /* hai dãy nhà phố cổ phía xa */
  const walls=['#e9b24c','#e2a13e','#f0c56a','#d99a3a','#ecd6a4','#d98a52','#e6b860'], roofs=['#7a3b2c','#6a3326','#5c3a30','#804432','#4f3540'], acc=['#c8402f','#2f7f6a','#3b5fb0','#d98a2a','#8a3fa0'];
  const row=(along,from,to,face)=>{ let p=from; while(p<to){ const w=1.35+rnd()*.65, f=rnd()<.42?3:2, h=shophouse({w,d:1.25+rnd()*.3,floors:f,wall:pick(walls),roof:pick(roofs),accent:pick(acc),sign:rnd()<.6,lan:rnd()<.85?3:2});
      if(face==='x') b.put(h,along,G,p+w/2,Math.PI/2); else b.put(h,p+w/2,G,along,0); p+=w+.5+(rnd()<.4?.8:0); } };
  row(-11.8,-10.0,15.5,'x'); row(-11.8,-10.0,15.5,'z');
  /* cột + dây đèn lồng qua phố xa */
  const pole=(x,z,h=2.1)=>{ b.cyl(.04,.055,h,'#2a2230',x,G,z,8); b.sph(.06,GOLD(),x,G+h+.03,z); };
  for(let k=0;k<5;k++){ const z=-6.4+k*3.3; pole(-7.9,z); if(k<4){ lanternString(b,[-7.9,G+2.08,z],[-7.9,G+2.08,z+3.3],5,.32); } }
  for(let k=0;k<5;k++){ const x=-6.4+k*3.3; pole(x,-7.9); if(k<4){ lanternString(b,[x,G+2.08,-7.9],[x+3.3,G+2.08,-7.9],5,.32); } }
  /* đèn đường có ánh sáng thật */
  [[-8.8,-4.2,5],[-8.8,2.6,5],[-4.2,-8.8,5],[2.6,-8.8,5],[-8.8,9.4,4],[9.4,-8.8,4]].forEach(([x,z,L])=>{ const p=new B(); lampPost(p,0,0,1.5,L); b.put(p,x,G,z); });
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
  else if(tk===3){ // Rồng: sừng màu phụ + vây lưng
    [-1,1].forEach(sx=>{ const h=new THREE.Mesh(new THREE.ConeGeometry(.045,.19,8),A); h.rotation.set(-.6,0,-sx*.22); h.position.set(sx*.1,y+.06,-.02); h.castShadow=true; b.g.add(h); });
    for(let i=0;i<3;i++) b.cone(.038,.09,acc,0,y+.01,-.03-i*.075,4); }
  else if(tk===4){ // Ô tô: xe con, cabin màu phụ
    b.rbox(.3,.1,.16,col,0,y+.02,0,.03); b.rbox(.16,.085,.14,acc,0,y+.11,0,.03);
    [-1,1].forEach(sx=>[-1,1].forEach(sz=>b.cyl(.042,.042,.04,S(.35),sx*.11,y,sz*.065,12))); b.sph(.03,A,0,y+.06,.14); }
  else { // Robot: ăng-ten + màn hình màu phụ
    b.cyl(.014,.014,.17,S(.6),0,y+.02,0,8); b.sph(.045,A,0,y+.21,0);
    [-1,1].forEach(sx=>b.sph(.03,AD,sx*.12,y+.05,0)); b.rbox(.22,.08,.03,A,0,y+.05,.07,.02); } }
export function buildHome(level,col,tk=0){
  const b=new B();
  const S=f=>new THREE.Color(col).multiplyScalar(f).getStyle(), L=f=>new THREE.Color(col).lerp(new THREE.Color('#ffffff'),f).getStyle();
  /* màu phụ theo con vật: Mèo kem, Chó nâu kem, Thỏ trắng, Rồng vàng, Ô tô kem, Robot bạc */
  const ACC=['#f7edd6','#ecd6a6','#f8f2f2','#f0c64a','#f2ead6','#dbe2ea'][tk]||'#f0e8d8';
  const AD=f=>new THREE.Color(ACC).multiplyScalar(f).getStyle();
  const base=M(col,{roughness:.55}), roof=M(S(.78),{roughness:.5}), rim=M(S(.6),{roughness:.5}), trim=M(ACC,{roughness:.45}), dk=M(S(.42)), glass=M(S(.72),{roughness:.4});
  /* cửa sổ bo tròn: khung sáng + kính sáng + nan ngang */
  const winF=(x,y,z,w,h)=>{ b.rbox(w+.05,h+.05,.03,trim,x,y,z,.03); b.rbox(w,h,.02,glass,x,y,z+.02,.025); b.box(w,.018,.03,trim,x,y,z+.025); b.box(.018,h,.03,trim,x,y,z+.025); };
  const winS=(x,y,z,w,h)=>{ b.rbox(.03,h+.05,w+.05,trim,x,y,z,.03); b.rbox(.02,h,w,glass,x+.02,y,z,.025); b.box(.03,.018,w,trim,x+.025,y,z); };
  if(level===0){ /* cọc đánh dấu chủ đất */
    b.cyl(.06,.08,.04,trim,0,0,0,12); b.cyl(.022,.028,.4,S(.55),0,0,0,10);
    b.sph(.1,base,0,.45,0,1,1.06,1); b.sph(.05,glass,0,.48,.06,.8,.8,.5);
    return b; }
  if(level<5){ const w=.52, d=.46, fh=.3, H=level*fh, Y0=.03;
    b.rbox(w+.12,.06,d+.12,rim,0,-.02,0,.03);          /* bệ sáng */
    b.rbox(w,H,d,base,0,Y0,0,.08);                        /* thân bo tròn */
    for(let k=1;k<level;k++) b.rbox(w+.03,.035,d+.03,rim,0,Y0+k*fh-.015,0,.02);   /* diềm tầng sáng */
    /* cửa vòm: khung sáng + cánh tối + tay nắm */
    b.rbox(w*.34,fh*.76,.03,trim,-.02,Y0,d/2+.006,.05); b.rbox(w*.34-.07,fh*.76-.07,.025,dk,-.02,Y0+.03,d/2+.02,.05);
    b.sph(.018,trim,w*.1,Y0+fh*.36,d/2+.04);
    winF(.17,Y0+fh*.5,d/2,.14,.15);
    for(let k=1;k<level;k++){ const y=Y0+k*fh+fh*.5; winF(-.13,y,d/2,.14,.16); winF(.13,y,d/2,.14,.16); winS(w/2,y,0,.14,.16); }
    /* mái dốc gọn + nóc + ống khói nhỏ */
    b.roof(w+.13,.22,d+.13,roof,0,Y0+H,0); b.rbox(w+.15,.035,.05,dk,0,Y0+H+.22,0,.015);
    b.rbox(.07,.13,.07,roof,w*.27,Y0+H+.04,-.1,.02); b.rbox(.085,.03,.085,dk,w*.27,Y0+H+.16,-.1,.012);
    homeTopper(b,tk,col,Y0+H+.2,ACC);
    return b; }
  /* khách sạn: khối lớn 2 tầng, mái chóp */
  const w=.64, d=.56, Y0=.03;
  b.rbox(w+.14,.06,d+.14,rim,0,-.02,0,.03); b.rbox(w,.42,d,base,0,Y0,0,.08);
  /* cổng vòm sáng */
  b.rbox(w*.32,.3,.03,trim,0,Y0,d/2+.006,.06); b.rbox(w*.32-.07,.26,.025,dk,0,Y0+.03,d/2+.02,.06);
  [-1,1].forEach(sx=>winF(sx*w*.31,Y0+.26,d/2,.14,.16)); winS(w/2,Y0+.24,0,.15,.17);
  b.rbox(w+.03,.035,d+.03,dk,0,Y0+.4,0,.02);
  b.hip(w+.15,.19,d+.15,roof,0,Y0+.42,0);
  const y2=Y0+.56; b.rbox(w*.66,.3,d*.66,base,0,y2,0,.07);
  [-1,1].forEach(sx=>winF(sx*w*.17,y2+.15,d*.33,.13,.15));
  b.rbox(w*.66,.035,d*.66,dk,0,y2+.3,0,.02);
  b.hip(w*.82,.3,d*.82,roof,0,y2+.3,0);
  b.cyl(.022,.022,.08,dk,0,y2+.58,0,8); b.sph(.045,glass,0,y2+.64,0);
  homeTopper(b,tk,col,y2+.6,ACC);
  return b; }
