import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
/* ---- hằng số phép chiếu: dùng chung cho ảnh nền, ảnh nhà và giao diện game ---- */
export const ELEV=36*Math.PI/180, K=96;
let seed=1;
export const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
export const setSeed=s=>{ seed=s*7919+13; };
export const pick=a=>a[Math.floor(rnd()*a.length)];
const mc={};
export const M=(c,o)=>{ if(o) return new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:0,...o}); return mc[c]||(mc[c]=new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:0})); };
export const EM=(c,i=1.5,o={})=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.6,...o});
export const GOLD=()=>M('#e2b04a',{metalness:.85,roughness:.32});
let glowTex=null;
function gtex(){ if(glowTex) return glowTex; const cv=document.createElement('canvas'); cv.width=cv.height=128; const q=cv.getContext('2d'); const g=q.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.25,'rgba(255,255,255,.55)'); g.addColorStop(.6,'rgba(255,255,255,.14)'); g.addColorStop(1,'rgba(255,255,255,0)'); q.fillStyle=g; q.fillRect(0,0,128,128); glowTex=new THREE.CanvasTexture(cv); return glowTex; }
export let GLOWS=true; export const setGlows=v=>{ GLOWS=v; };
export class B{
  constructor(){ this.g=new THREE.Group(); }
  add(m,x=0,y=0,z=0,sh=true){ m.position.set(x,y,z); if(sh){ m.castShadow=true; m.receiveShadow=true; } this.g.add(m); return m; }
  mat(c){ return typeof c==='string'?M(c):c; }
  box(w,h,d,c,x=0,y=0,z=0){ return this.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),this.mat(c)),x,y+h/2,z); }
  rbox(w,h,d,c,x=0,y=0,z=0,r=.05){ return this.add(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),this.mat(c)),x,y+h/2,z); }
  cyl(rt,rb,h,c,x=0,y=0,z=0,seg=20){ return this.add(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),this.mat(c)),x,y+h/2,z); }
  cone(r,h,c,x=0,y=0,z=0,seg=20){ return this.add(new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),this.mat(c)),x,y+h/2,z); }
  sph(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1){ const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),this.mat(c)); m.scale.set(sx,sy,sz); return this.add(m,x,y,z); }
  /* mái dốc hai bên, nóc chạy theo trục x */
  roof(w,h,d,c,x=0,y=0,z=0){ const s=new THREE.Shape(); s.moveTo(-d/2,0); s.lineTo(d/2,0); s.lineTo(.04,h); s.lineTo(-.04,h); s.closePath(); const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}); g.translate(0,0,-w/2); g.rotateY(Math.PI/2); return this.add(new THREE.Mesh(g,this.mat(c)),x,y,z); }
  /* mái 4 phía kiểu chóp */
  hip(w,h,d,c,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2,h,4),this.mat(c)); m.rotation.y=Math.PI/4; m.scale.set(w,1,d); return this.add(m,x,y+h/2,z); }
  glow(x,y,z,c,s=.6,op=.8){ if(!GLOWS) return; const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gtex(),color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op})); sp.scale.set(s,s,1); sp.position.set(x,y,z); this.g.add(sp); }
  pool(x,y,z,c,r=1.5,op=.5){ if(!GLOWS) return; const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:gtex(),color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op})); m.rotation.x=-Math.PI/2; m.position.set(x,y,z); this.g.add(m); }
  put(o,x=0,y=0,z=0,ry=0,s=1){ const g=o.g||o; g.position.set(x,y,z); g.rotation.y=ry; g.scale.setScalar(s); this.g.add(g); return g; }
}
export const LAN=['#ff5340','#ffae2b','#ff6fa8','#3fd6c6','#8a78ff','#8fdc4a','#ffd84a'];
/* đèn lồng lụa treo */
export function lantern(b,x,y,z,c,s=1,gl=1){ const r=.13*s;
  b.sph(r,EM(c,1.35),x,y,z,1,1.12,1).castShadow=false;
  b.cyl(r*.42,r*.42,r*.22,'#5a3414',x,y+r*1.02,z,10); b.cyl(r*.42,r*.42,r*.22,'#5a3414',x,y-r*1.24,z,10);
  b.cyl(.012*s,.012*s,r*1.1,'#d93a2a',x,y-r*2.3,z,6);
  if(gl) b.glow(x,y,z,c,r*7.5*gl,.6); }
/* dây đèn lồng võng giữa hai điểm */
export function lanternString(b,p1,p2,n,sag=.35,cols=LAN,s=.8){ const pts=[]; for(let i=0;i<=24;i++){ const t=i/24; pts.push(new THREE.Vector3(p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t-sag*4*t*(1-t),p1[2]+(p2[2]-p1[2])*t)); }
  const curve=new THREE.CatmullRomCurve3(pts); const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.012,5),M('#1b1420')); b.g.add(tube);
  for(let i=0;i<n;i++){ const t=(i+.5)/n, p=curve.getPoint(t); lantern(b,p.x,p.y-.2*s,p.z,cols[(i+Math.floor(rnd()*7))%cols.length],s,.8); } }
export function lampPost(b,x,z,h=1.5,light=null){ b.cyl(.035,.05,h,'#20222e',x,0,z,10); b.cyl(.09,.11,.08,'#20222e',x,0,z,12); b.cyl(.07,.035,.07,'#20222e',x,h,z,10);
  b.sph(.12,EM('#ffd48a',1.25),x,h+.16,z).castShadow=false; b.glow(x,h+.16,z,'#ffcf7a',.8,.6); b.pool(x,.03,z,'#ffb85a',1.5,.26);
  if(light){ const L=new THREE.PointLight('#ffc477',light,6,1.6); L.position.set(x,h+.2,z); b.g.add(L); } }
export function tree(b,x,z,s=1,c='#1f6a46',fairy=0){ const h=.55*s; b.cyl(.06*s,.09*s,h,'#4a3324',x,0,z,8);
  const cc=[[0,h+.32*s,0,.42],[.22*s,h+.2*s,.1*s,.3],[-.2*s,h+.22*s,-.08*s,.31],[.02*s,h+.18*s,-.22*s,.28],[-.04*s,h+.55*s,.04*s,.3]];
  cc.forEach(([dx,dy,dz,r])=>{ b.sph(r*s,M(c,{roughness:.9}),x+dx,dy,z+dz,1,.92,1); });
  for(let i=0;i<fairy;i++){ const a=rnd()*6.283, e=rnd()*1.2+.1, r=.46*s; const px=x+Math.cos(a)*Math.cos(e)*r, py=h+.32*s+Math.sin(e)*r*.9, pz=z+Math.sin(a)*Math.cos(e)*r; const col=pick(['#ffe9a8','#ffd070','#fff2c8']); b.sph(.022*s,EM(col,3),px,py,pz).castShadow=false; b.glow(px,py,pz,col,.16*s,.7); } }
export function bush(b,x,z,s=1,c='#256b45',flower=null){ b.sph(.2*s,M(c,{roughness:.95}),x,.13*s,z,1.25,.75,1.1); if(flower){ for(let i=0;i<7;i++){ const a=rnd()*6.283, r=rnd()*.2*s; b.sph(.035*s,M(flower,{emissive:flower,emissiveIntensity:.35}),x+Math.cos(a)*r*1.2,.2*s+rnd()*.06,z+Math.sin(a)*r).castShadow=false; } } }
/* nhà phố cổ: mặt tiền quay về +z */
export function shophouse(o){ const b=new B(), w=o.w||1.5, d=o.d||1.3, f=o.floors||2, fh=.82, H=f*fh, wall=o.wall||'#e9b24c', rc=o.roof||'#7a3b2c', wood='#3a2114', ac=o.accent||'#c8402f';
  b.rbox(w,H,d,wall,0,0,0,.03); b.box(w+.04,.1,d+.04,'#8f7a5a',0,0,0);
  const fz=d/2;
  b.box(w*.3,fh*.74,.05,wood,0,.05,fz+.005); b.box(w*.22,fh*.64,.02,EM('#ffb65e',1.5),0,.07,fz+.03).castShadow=false;
  b.box(.03,fh*.64,.03,wood,0,.07,fz+.04);
  [-1,1].forEach(sx=>{ b.box(w*.17,fh*.4,.03,EM('#ffd486',1.25),sx*w*.33,.3,fz+.008).castShadow=false; b.box(w*.2,.04,.05,wood,sx*w*.33,.27,fz+.02); b.box(.025,fh*.4,.03,wood,sx*w*.33,.3,fz+.02); });
  for(let k=1;k<f;k++){ const y=k*fh; b.box(w*1.0,.05,.26,'#5a3a22',0,y-.02,fz+.12); b.box(w*.98,.035,.03,wood,0,y+.2,fz+.24); for(let i=0;i<=6;i++) b.box(.025,.2,.025,wood,-w*.47+i*w*.94/6,y,fz+.24);
    [-1,1].forEach(sx=>{ b.box(w*.2,fh*.56,.03,EM('#ffd486',1.3),sx*w*.25,y+.14,fz+.008).castShadow=false; b.box(.025,fh*.56,.03,wood,sx*w*.25,y+.14,fz+.02); b.box(w*.07,fh*.56,.03,'#2f6b5a',sx*w*.25-w*.14,y+.14,fz+.02); b.box(w*.07,fh*.56,.03,'#2f6b5a',sx*w*.25+w*.14,y+.14,fz+.02); }); }
  /* mái hiên vải */
  { const aw=new THREE.Mesh(new THREE.BoxGeometry(w*1.02,.03,.42),M(ac)); aw.rotation.x=.42; b.add(aw,0,fh*.92,fz+.2); }
  b.roof(w+.16,.42,d+.34,rc,0,H,0); b.box(w+.2,.05,.06,'#4c2319',0,H+.42,0);
  for(let i=0;i<6;i++){ b.box(.03,.03,d+.3,'#5e2c20',-w/2+.12+i*(w-.24)/5,H+.2,0).rotation.x=0; }
  if(o.sign){ b.box(w*.5,.16,.03,'#3a1c12',0,fh*.99,fz+.34); b.box(w*.44,.1,.02,EM('#ffcf6a',.9),0,fh*1.02,fz+.355).castShadow=false; }
  const n=o.lan===undefined?3:o.lan; for(let i=0;i<n;i++) lantern(b,-w*.36+i*(w*.72)/Math.max(1,n-1),fh*.66,fz+.34,pick(LAN),.62,.8);
  b.pool(0,.03,fz+.7,'#ffb04a',1.1,.4);
  return b; }
