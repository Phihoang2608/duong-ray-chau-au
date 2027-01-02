// Vẽ bộ đất phẳng (SVG): node tools/thung-lung/phang.mjs
// Mỗi mảnh là một khối lục giác thấp. Mỗi lớp có màu riêng và một khe kem ở giữa nên đếm được ngay chồng gồm những gì.
import fs from 'fs';
const OUT=new URL('../../games/thung-lung/assets/do-choi/',import.meta.url);
const U=100, SE=Math.sin(55*Math.PI/180), R=.84, H=.25, KHE=.045, W=2.4, HH=3.2, SB=.95;   // 1 đơn vị = bán kính ô
export const MAU={b:['#8dbdd8','#6c9fbd','#5d8fac','#eef7fb'],g:['#bfc2c4','#9da1a4','#8d9194','#f4f5f5'],n:['#b58e70','#977155','#876348','#e6d2c0'],v:['#9dbd8c','#7c9e6c','#6d8e5e','#f0f6ea'],y:['#ecd183','#ceb05c','#bd9f4c','#fffaf0'],r:['#dc9a82','#bd7860','#ab6951','#fdf1ec']};
const f=x=>+(x*U).toFixed(1), P=a=>a.map(([x,y])=>f(x)+','+f(y)).join(' ');
const hex=(cx,cy,r)=>[0,60,120,180,240,300].map(a=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)*SE]);
/* một lớp: mặt trên ở cao độ z+H, ba mặt bên nhìn thấy */
function lop(t,cx,y0,z){ const m=MAU[t], a=hex(cx,y0-z-H,R), k=H-KHE, d=([x,y])=>[x,y+k], e=([x,y])=>[x,y+H+.01], [p0,p1,p2,p3]=a;
  return (z?`<polygon points="${P([p0,d(p0),e(p0),e(p1),e(p2),e(p3),d(p3),p3])}" fill="#fffaf0"/>`:'')+`<polygon points="${P([p0,p1,d(p1),d(p0)])}" fill="${m[2]}"/><polygon points="${P([p1,p2,d(p2),d(p1)])}" fill="${m[1]}"/><polygon points="${P([p2,p3,d(p3),d(p2)])}" fill="${m[2]}"/><polygon points="${P(a)}" fill="${m[0]}"/>`; }
/* dấu hiệu trên mặt: một hình đơn giản cho mỗi loại đất */
const dau=(t,cx,cy)=>{ const c=MAU[t][3], g=s=>`<g transform="translate(${f(cx)} ${f(cy)})" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
  return g({b:'<path d="M-38-9q9.500-12 19 0t19 0 19 0 19 0M-38 13q9.500-12 19 0t19 0 19 0 19 0"/>',
    g:`<path d="M-36 20-10-22 6 4 15-9 36 20Z" fill="${c}"/>`, n:'<ellipse rx="34" ry="26"/><ellipse rx="15" ry="11"/>',
    v:`<path d="M0-29C27-14 27 12 0 25-27 12-27-14 0-29Z" fill="${c}"/><path d="M0-8V31" stroke="${MAU.v[1]}" stroke-width="5"/>`,
    y:'<path d="M0 29V-27M0-7-15-20M0-7 15-20M0 9-17-5M0 9 17-5M0 25-17 11M0 25 17 11"/>', r:`<path d="M-34 2 0-26 34 2M-22-2V24H22V-2"/>`}[t]); };
const svg=(w,h,s,vb)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||`0 0 ${f(w)} ${f(h)}`}" width="${f(w)}" height="${f(h)}">${s}</svg>`;
function chong(st,thu){ const cx=W/2, y0=HH-SB+.05; let s=''; [...st].forEach((t,i)=>{ s+=lop(t,cx,y0,i*H); }); const y=y0-st.length*H, t=st[st.length-1];
  /* có thú thì mặt trên là nền kem, viền vẫn giữ màu đất */
  s+=thu?`<polygon points="${P(hex(cx,y,R*.8))}" fill="#fffaf0"/>`:dau(t,cx,y); return svg(W,HH,s); }
const ST={b:'b',g1:'g',g2:'gg',g3:'ggg',n1:'n',n2:'nn',t1:'v',t2:'nv',t3:'nnv',y1:'y',y2:'yy',y3:'yyy',rn:'nr',rg:'gr',r1:'r'};
for(const k in ST) for(const q of ['','_']) fs.writeFileSync(new URL(`o-${k}${q}.svg`,OUT),chong(ST[k],!!q));
/* bàn chơi: nền trơn, ô lục giác nhạt, đầu nguồn và cửa sông chỉ có một mũi tên nước */
{ const OFF=[1,.5,0,.5,1], NN=[4,5,6,5,4], BW=8.8, BH=10.3, CY=5.25; let s='<rect width="880" height="1030" rx="70" fill="#f3eddf"/>';
  for(let c=0;c<5;c++) for(let r=0;r<NN[c];r++){ const x=BW/2+(c-2)*1.62, y=CY+(r+OFF[c]-2.5)*1.836*SE, e=c+','+r, w=e==='0,0'||e==='4,3';
    s+=`<polygon points="${P(hex(x,y,.95))}" fill="${w?'#dcebf2':'#fffdf7'}" stroke="${w?'#8dbdd8':'#ddd3bd'}" stroke-width="4" stroke-linejoin="round"/>`;
    if(w) s+=`<path transform="translate(${f(x)} ${f(y)})" d="M0-26V22M-18 5 0 24 18 5" fill="none" stroke="#6c9fbd" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`; }
  fs.writeFileSync(new URL('ban.svg',OUT),svg(BW,BH,s)); }
console.log('ok');
