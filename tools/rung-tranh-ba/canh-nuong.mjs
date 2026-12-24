// Nướng sẵn cảnh: độ cao đất, vị trí cây, mặt nạ đường mòn + bóng cây. Chạy lại khi đổi bản đồ:  node tools/rtb-nuong-canh.mjs
import fs from 'fs'; import {pathToFileURL} from 'url'; 
const ROOT=process.argv[2], G=ROOT+'/games/rung-tranh-ba/', PY=process.argv[3];
const THREE=await import(pathToFileURL(ROOT+'/core/vendor/three.module.min.js'));
const src=fs.readFileSync(G+'index.html','utf8'), a=src.indexOf('/* ---------- bản đồ ---------- */'), b=src.indexOf('/* ---------- nền trời, ánh sáng ---------- */');
const E=new Function('THREE',src.slice(a,b)+'\nreturn {CL,LS,GY,PATHS,RIV,EXT,H,riverS,pathDist,areaE,kdist,PADS,vnoise,fbm,mulberry32,sstep,KEEPC,KPS,clearingFlat,hillAt,FORESTS};')(THREE);
const {CL,LS,GY,PATHS,RIV,H,riverS,pathDist,areaE,kdist,PADS,vnoise,mulberry32,sstep,FORESTS}=E;
const R=mulberry32(41);
// ---- lưới đất: dày trong bàn, thưa dần ra xa
const axis=(lo,hi,st,far)=>{ const A=[]; for(let v=lo;v<=hi+1e-6;v+=st) A.push(v); let s=st,v=hi; while(v<far){ s=Math.min(16,s*1.22); v+=s; A.push(v);} s=st; v=lo; while(v>-far){ s=Math.min(16,s*1.22); v-=s; A.unshift(v);} return A; };
const X=axis(-72,72,1.2,380), Z=axis(-58,60,1.2,380);
const riverW=(x,z)=>riverS(x,z);
const nv=X.length*Z.length, Y=new Int16Array(nv), RV=new Uint8Array(nv);
for(let i=0;i<Z.length;i++) for(let j=0;j<X.length;j++){ const x=X[j],z=Z[i],k=i*X.length+j, rs=riverW(x,z); let y=H(x,z); const far=Math.abs(x)>73||z<-59||z>61; if(far) y+=((GY-1.0)-y)*sstep(9,2.5,rs); Y[k]=Math.round(y*200); RV[k]=Math.max(0,Math.min(255,Math.round((rs+4)*16))); }
console.log('đất',X.length,Z.length,nv,'đỉnh',(X.length-1)*(Z.length-1)*2,'mặt');
// ---- cây: rải đều kiểu Poisson
// chỗ trống quanh khu, đường, cầu, sông, lâu đài; mỗi cây còn phải chừa phần tán che ra phía sau (nhìn từ phía nam ở màn ngang, từ phía đông ở màn dọc)
const ok1=(x,z,m,p)=>{ for(const c of CL) if(Math.hypot(x-c.x,z-c.z)<c.R+m) return false; if(kdist(x,z)<8.8+m) return false; if(riverS(x,z)<m*.8) return false; return pathDist(x,z)>p+m; };
const okT=(x,z,m)=>{ for(const p of PADS) if(Math.hypot(x-p.x,z-p.z)<7.4+m) return false; for(const f of FORESTS) if(Math.hypot(x-f.px,z-f.pz)<2.6+m) return false; const q=1.9*m+.5; return ok1(x,z,m+1.0,2.1)&&ok1(x,z-q,m*.9,1.7)&&ok1(x-q,z,m*.9,1.7); };
const T=[]; const grid=new Map(), cell=3, key=(x,z)=>Math.floor(x/cell)+'_'+Math.floor(z/cell);
const free=(x,z,r)=>{ const q=Math.ceil((r*2+1)/cell); for(let i=-q;i<=q;i++) for(let j=-q;j<=q;j++){ const L=grid.get((Math.floor(x/cell)+i)+'_'+(Math.floor(z/cell)+j)); if(L) for(const t of L){ if(Math.hypot(t.x-x,t.z-z)<(t.r+r)*t.pk) return false; } } return true; };
const put=t=>{ T.push(t); const k=key(t.x,t.z); (grid.get(k)||grid.set(k,[]).get(k)).push(t); };
// trong bàn: rừng thưa, cây đứng thành từng lùm quanh vài tâm, giữa các lùm là bãi cỏ
const lum=(x,z)=>vnoise(x*.105+21,z*.105+8)*.7+vnoise(x*.26+3,z*.26+5)*.3;
for(let pass=0;pass<3;pass++){ const r0=[1.28,1.0,.74][pass]; for(let t=0;t<26000;t++){ const x=(R()-.5)*104*LS, z=(R()-.5)*80*LS; const e=areaE(x,z); if(e>1.03) continue; const r=r0*(.88+R()*.26); if(lum(x,z)<(e>.93?.42:.565)) continue; if(!okT(x,z,r*.78)) continue; if(!free(x,z,r)) continue; const n=vnoise(x*.09+7,z*.09+3); put({x,z,r,pk:.84,k:n>.6&&R()<.85?1:0,o:0}); } }
const n0=T.length;
// vành rừng ôm quanh bàn: dày sát mép, thưa dần ra ngoài
for(let t=0;t<90000&&T.length<n0+900;t++){ const x=(R()-.5)*216*LS, z=(R()-.5)*176*LS+4, e=areaE(x,z); if(e<1.05) continue; const cl=vnoise(x*.055+11,z*.055+5); if(cl<.36+(e-1.05)*.42&&R()>.05) continue; if(riverS(x,z)<2.6) continue; const r=1.15+R()*.75; if(PADS.some(p=>Math.hypot(x-p.x,z-p.z)<8+r)) continue; if(!okT(x,z,r*.78)) continue; if(!free(x,z,r)) continue; put({x,z,r,pk:.8,k:cl>.6?1:0,o:1}); }
const n1=T.length;
for(let t=0;t<40000&&T.length<n1+420;t++){ const x=(R()-.5)*620,z=(R()-.5)*620; if(Math.abs(x)<136&&z>-106&&z<118) continue; if(riverS(x,z)<7) continue; const cl=vnoise(x*.03,z*.03); if(cl<.46) continue; const r=1.9+R()*1.3; if(!free(x,z,r)) continue; put({x,z,r,pk:.9,k:R()<.4?1:0,o:2}); }
console.log('cây trong bàn',n0,'quanh bàn',n1-n0,'xa',T.length-n1);
// ---- vật rải: 10 cỏ, 11 hoa trắng, 12 hoa hồng, 13 đá, 14 lau, 15 bụi, 16 khúc gỗ, 17 gốc cây, 18 nấm, 19 dương xỉ
const nTree=T.length, TT=T.slice(), Q=[]; const nearTree=(x,z,m)=>{ const q=1; for(let i=-q;i<=q;i++) for(let j=-q;j<=q;j++){ const L=grid.get((Math.floor(x/cell)+i)+'_'+(Math.floor(z/cell)+j)); if(L) for(const t of L) if(Math.hypot(t.x-x,t.z-z)<t.r*.75+m) return true; } return false; };
const edge=(x,z)=>{ let d=pathDist(x,z)-1.6; for(const c of CL) d=Math.min(d,Math.hypot(x-c.x,z-c.z)-c.R); return d; };
const sc=(k,n,smin_,smax,f,lim=1.16)=>{ for(let t=0,c=0;c<n&&t<n*60;t++){ const x=(R()-.5)*118*LS,z=(R()-.5)*92*LS+2; if(areaE(x,z)>lim||kdist(x,z)<8) continue; const rs=riverS(x,z); if(rs<1.3||edge(x,z)<.25||!f(x,z,rs,edge(x,z))) continue; if(nearTree(x,z,.1)) continue; Q.push({x,z,r:smin_+R()*(smax-smin_),k}); c++; } };
sc(10,520,.7,1.3,(x,z,rs,e)=>e<2.2||rs<4); sc(10,620,.8,1.5,()=>true,1.5); sc(11,150,.8,1.25,(x,z)=>vnoise(x*.12,z*.12)>.5); sc(12,120,.8,1.25,(x,z)=>vnoise(x*.12+40,z*.12)>.55); sc(13,80,.3,.8,(x,z,rs,e)=>e<1.6); sc(13,60,.5,1.5,(x,z,rs,e)=>e>1.4,1.5); sc(15,120,.45,.8,(x,z,rs,e)=>e>1.2); sc(16,7,.8,1,(x,z,rs,e)=>e>1.2); sc(17,9,.7,1.1,(x,z,rs,e)=>e>.8); sc(18,16,.8,1.3,()=>true); sc(19,70,.7,1.1,()=>true);
for(let i=4;i<RIV.length-4;i+=1){ const a=RIV[i-2],b=RIV[i+2]; let tx=b[0]-a[0],tz=b[1]-a[1]; const L=Math.hypot(tx,tz)||1; tx/=L;tz/=L; for(const s of [-1,1]){ if(R()>.42||vnoise(i*.12,s*7)<.45) continue; const w=RIV[i][2]+.15+R()*.7,x=RIV[i][0]-tz*s*w,z=RIV[i][1]+tx*s*w; if(pathDist(x,z)<3||riverS(x,z)<-.4) continue; Q.push({x,z,r:.8+R()*.7,k:R()<.72?14:13}); if(R()<.3) Q.push({x:x-tz*s*.4,z:z+tx*s*.4,r:.25+R()*.4,k:13}); } }
T.push(...Q); console.log('vật rải',Q.length);
// ---- mặt nạ: R đất/đường (0.5 = mép), G sáng (bóng cây), B = vệt mòn
const D={x0:-76,x1:76,z0:-60,z1:64}, S=8, W=(D.x1-D.x0)*S, HH=(D.z1-D.z0)*S; const M=new Float32Array(W*HH*3);
// khoảng cách tới đoạn đường: dùng lưới thô cho nhanh
const segs=[]; PATHS.forEach(p=>{ for(let i=0;i<p.length-1;i++) segs.push([p[i][0],p[i][1],p[i+1][0],p[i+1][1]]); });
const bk=new Map(), bc=4; segs.forEach(s=>{ const cx=(s[0]+s[2])/2, cz=(s[1]+s[3])/2; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const k=(Math.floor(cx/bc)+i)+'_'+(Math.floor(cz/bc)+j); (bk.get(k)||bk.set(k,[]).get(k)).push(s);} });
const sd=(x,z)=>{ let m=9; const L=bk.get(Math.floor(x/bc)+'_'+Math.floor(z/bc)); if(L) for(const [ax,az,bx,bz] of L){ const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))); m=Math.min(m,Math.hypot(ax+dx*t-x,az+dz*t-z)); } return m; };
const smin=(a,b,k)=>{ const h=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k/4; };
for(let i=0;i<HH;i++) for(let j=0;j<W;j++){ const x=D.x0+(j+.5)/S,z=D.z0+(i+.5)/S; const pd=sd(x,z)-1.75; let cd=9; for(const c of CL) cd=Math.min(cd,Math.hypot(x-c.x,z-c.z)-c.R-.1); let kd=9; for(const c of [0]) kd=9; let d=smin(pd,cd,2.6); d+=(vnoise(x*1.1,z*1.1)-.5)*.7+(vnoise(x*3.1+9,z*3.1)-.5)*.28; const k=(i*W+j)*3; M[k]=Math.max(0,Math.min(1,.5-d/6)); M[k+1]=1; M[k+2]=Math.max(0,1-Math.abs(sd(x,z)-.55)/.5)*(cd>0?1:Math.max(0,1+cd/3)); }
// bóng cây đổ theo hướng nắng (nắng từ trước-trái)
const sx=.607,sz=-.794; const splat=(x,z,r,op)=>{ const x0=Math.max(0,Math.floor((x-r-D.x0)*S)),x1=Math.min(W-1,Math.ceil((x+r-D.x0)*S)),z0=Math.max(0,Math.floor((z-r-D.z0)*S)),z1=Math.min(HH-1,Math.ceil((z+r-D.z0)*S)); for(let i=z0;i<=z1;i++) for(let j=x0;j<=x1;j++){ const d=Math.hypot(D.x0+(j+.5)/S-x,D.z0+(i+.5)/S-z)/r; if(d<1){ const a=op*sstep(1,.55,d); M[(i*W+j)*3+1]*=1-a; } } };
for(const t of T) if(t.k>=10){ if(t.k===13||t.k===15) splat(t.x+sx*t.r*.4,t.z+sz*t.r*.4,t.r*1.25,.4); } else if(t.o<2){ splat(t.x,t.z,t.r*1.45,.42); splat(t.x+sx*t.r*.9,t.z+sz*t.r*.9,t.r*1.15,.42); splat(t.x+sx*t.r*1.9,t.z+sz*t.r*1.9,t.r*.95,.38); }
const raw=Buffer.alloc(W*HH*3); for(let i=0;i<W*HH*3;i++) raw[i]=Math.round(Math.max(0,Math.min(1,M[i]))*255); 
fs.writeFileSync('/tmp/mask.raw',raw); console.log('mặt nạ',W,HH);
// ---- ghi file nhị phân
const head={v:1,nx:X.length,nz:Z.length,nt:T.length,n0,n1,D:[D.x0,D.x1,D.z0,D.z1]}; const J=Buffer.from(JSON.stringify(head)); const jl=Buffer.alloc(4); jl.writeUInt32LE(J.length);
const pad=Buffer.alloc((4-(J.length%4))%4,32); jl.writeUInt32LE(J.length+pad.length);
const tb=new Int16Array(T.length*4); T.forEach((t,i)=>{ tb[i*4]=Math.round(t.x*80); tb[i*4+1]=Math.round(t.z*80); tb[i*4+2]=Math.round(t.r*4000); tb[i*4+3]=t.k; });
fs.writeFileSync(G+'canh/canh-2.bin',Buffer.concat([jl,J,pad,Buffer.from(new Float32Array(X).buffer),Buffer.from(new Float32Array(Z).buffer),Buffer.from(tb.buffer),Buffer.from(Y.buffer),Buffer.from(RV.buffer)]));
console.log('canh-2.bin',fs.statSync(G+'canh/canh-2.bin').size);
