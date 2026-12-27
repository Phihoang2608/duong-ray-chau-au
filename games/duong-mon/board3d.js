/* THIÊN NHIÊN GỌI MỜI — bàn chơi 3D (three.js)
   Đường mòn 11 tấm: Đầu đường, 9 ô cảnh cố định (đảo, biển, bãi biển, đồng bằng ×2, rừng ×2, núi ×2), Cuối đường.
   Tranh trên mỗi tấm vẽ bằng canvas theo phong cách poster của Parks. Điểm dừng (tài nguyên) đặt lên trên, đổi mỗi mùa. */
import * as THREE from '../../core/vendor/three.module.min.js';

const LAND=['dau','z1','z2','z3','z4','z5','z6','z7','z8','z9','cuoi'];
const LAND_N={dau:'Đầu đường',cuoi:'Cuối đường'};
const SEASON_SKY=[['#f7c9c4','#fbe7d0'],['#bfe3f0','#f3f0c9'],['#f4b77a','#f9e2b4']];

/* ---------- vẽ tranh tấm đường mòn kiểu poster Parks ---------- */
function rng(seed){ let s=seed*9301+49297; return ()=>{ s=(s*9301+49297)%233280; return s/233280; }; }
function paint(type,season){
  const W=512,H=704,c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); const R=rng(type.length*31+7);
  const sky=(a,b,h)=>{ const gr=g.createLinearGradient(0,0,0,h||H); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(0,0,W,h||H); };
  const poly=(pts,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.closePath(); g.fill(); };
  const ridge=(y,amp,col,n,seed)=>{ const r=rng(seed); g.fillStyle=col; g.beginPath(); g.moveTo(0,H); g.lineTo(0,y); const k=n||6; for(let i=0;i<=k;i++){ const x=i*W/k; g.quadraticCurveTo(x-W/k/2,y-amp*(0.4+r()),x,y+(r()-.5)*amp*.5); } g.lineTo(W,H); g.closePath(); g.fill(); };
  const sun=(x,y,r,col)=>{ g.fillStyle=col||'#fff3c4'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  const cloud=(x,y,s)=>{ g.fillStyle='rgba(255,255,255,.85)'; [[0,0,1],[.9,-.35,.8],[1.7,0,.75],[-.8,.1,.7]].forEach(([a,b,r])=>{ g.beginPath(); g.ellipse(x+a*s,y+b*s,s*r*1.3,s*r*.7,0,0,7); g.fill(); }); };
  const tree=(x,y,s,col,dark)=>{ g.fillStyle=dark; g.fillRect(x-s*.08,y-s*.2,s*.16,s*.45); g.fillStyle=col; g.beginPath(); g.moveTo(x,y-s*1.4); g.lineTo(x+s*.55,y-s*.1); g.lineTo(x-s*.55,y-s*.1); g.closePath(); g.fill(); g.fillStyle=dark; g.beginPath(); g.moveTo(x,y-s*1.4); g.lineTo(x+s*.55,y-s*.1); g.lineTo(x,y-s*.1); g.closePath(); g.globalAlpha=.25; g.fill(); g.globalAlpha=1; };
  const blob=(x,y,s,col,hi)=>{ g.fillStyle=col; g.beginPath(); g.arc(x,y,s,0,7); g.fill(); if(hi){ g.fillStyle=hi; for(let i=0;i<14;i++){ const a=R()*6.28, d=R()*s*.8; g.beginPath(); g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d-s*.2,s*.09,0,7); g.fill(); } } };
  const palm=(x,y,h)=>{ g.strokeStyle='#6a4428'; g.lineWidth=h*.06; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+h*.15,y-h*.5,x+h*.05,y-h); g.stroke(); g.strokeStyle='#2f6b3a'; g.lineWidth=h*.07; g.lineCap='round'; for(let i=0;i<6;i++){ const a=-Math.PI+i*Math.PI/5; g.beginPath(); g.moveTo(x+h*.05,y-h); g.quadraticCurveTo(x+h*.05+Math.cos(a)*h*.3,y-h+Math.sin(a)*h*.3-h*.12,x+h*.05+Math.cos(a)*h*.5,y-h+Math.sin(a)*h*.25+h*.12); g.stroke(); } };
  const waves=(y0,y1,col,n)=>{ g.strokeStyle=col; g.lineWidth=3; for(let i=0;i<n;i++){ const x=R()*W, y=y0+R()*(y1-y0); g.beginPath(); g.moveTo(x-14,y); g.quadraticCurveTo(x-7,y-7,x,y); g.quadraticCurveTo(x+7,y-7,x+14,y); g.stroke(); } };
  const sk=SEASON_SKY[season||0];
  switch(type){
    case 'dau': sky(sk[0],sk[1]); ridge(300,60,'#9ab88a',5,3); ridge(380,50,'#6f9a62',6,5); ridge(470,40,'#4f7f4a',7,9);
      g.fillStyle='#e9d6a5'; g.beginPath(); g.moveTo(W*.42,H); g.quadraticCurveTo(W*.5,H*.75,W*.48,H*.6); g.lineTo(W*.52,H*.6); g.quadraticCurveTo(W*.62,H*.75,W*.68,H); g.fill();
      g.fillStyle='#7a4a2a'; g.fillRect(W*.2,H*.55,14,170); g.fillStyle='#a8673a'; g.fillRect(W*.12,H*.56,150,46); g.fillRect(W*.12,H*.64,130,40); for(let i=0;i<8;i++) tree(60+R()*120,560+R()*120,40+R()*30,'#3f7a45','#24502c'); break;
    case 'dao': sky(sk[0],sk[1],H*.45); sun(380,150,60); cloud(120,130,34); g.fillStyle='#2f8fc0'; g.fillRect(0,H*.42,W,H); waves(H*.48,H,'rgba(230,248,255,.7)',40);
      g.fillStyle='#4a7a58'; g.beginPath(); g.moveTo(80,H*.66); g.bezierCurveTo(90,330,150,250,190,270); g.bezierCurveTo(220,200,300,220,320,300); g.bezierCurveTo(380,300,430,380,440,H*.66); g.closePath(); g.fill();
      g.fillStyle='#355f45'; g.beginPath(); g.moveTo(260,H*.66); g.bezierCurveTo(300,320,350,300,440,H*.66); g.fill();
      g.fillStyle='#f1dca5'; g.beginPath(); g.ellipse(260,H*.665,200,26,0,0,7); g.fill(); palm(150,H*.66,110); palm(340,H*.66,90); palm(390,H*.67,70);
      g.fillStyle='#fff'; g.globalAlpha=.6; g.beginPath(); g.ellipse(260,H*.69,215,12,0,0,7); g.fill(); g.globalAlpha=1; break;
    case 'bien': { const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,sk[1]); gr.addColorStop(.25,'#3fa6cf'); gr.addColorStop(1,'#14567f'); g.fillStyle=gr; g.fillRect(0,0,W,H); cloud(360,80,30);
      for(let r=0;r<14;r++){ g.strokeStyle=`rgba(255,255,255,${.15+r*.02})`; g.lineWidth=3; g.beginPath(); for(let x=0;x<=W;x+=16) g.lineTo(x,200+r*36+Math.sin(x/40+r)*8); g.stroke(); }
      g.fillStyle='#22344a'; g.beginPath(); g.moveTo(170,470); g.bezierCurveTo(230,420,330,430,360,480); g.bezierCurveTo(330,520,220,520,170,470); g.fill(); g.beginPath(); g.moveTo(350,470); g.lineTo(410,420); g.lineTo(400,470); g.lineTo(420,520); g.closePath(); g.fill(); g.fillStyle='#e8f6ff'; g.beginPath(); g.ellipse(250,488,50,10,0,0,7); g.fill();
      g.fillStyle='#c9553a'; g.beginPath(); g.moveTo(80,250); g.lineTo(150,250); g.lineTo(140,264); g.lineTo(90,264); g.fill(); g.fillStyle='#f6e7c0'; g.beginPath(); g.moveTo(112,180); g.lineTo(112,248); g.lineTo(150,246); g.fill(); break; }
    case 'baibien': sky(sk[0],sk[1],H*.36); sun(120,120,48,'#ffe7a8'); g.fillStyle='#3aa0c8'; g.fillRect(0,H*.32,W,H*.2); waves(H*.34,H*.5,'rgba(255,255,255,.7)',18);
      g.fillStyle='#f3dfaa'; g.beginPath(); g.moveTo(0,H*.5); for(let x=0;x<=W;x+=32) g.lineTo(x,H*.5+Math.sin(x/60)*10); g.lineTo(W,H); g.lineTo(0,H); g.fill();
      g.strokeStyle='#fff'; g.lineWidth=6; g.beginPath(); for(let x=0;x<=W;x+=32) g.lineTo(x,H*.5+Math.sin(x/60)*10); g.stroke();
      palm(90,H*.88,200); palm(420,H*.82,170); g.fillStyle='#e05a3a'; g.beginPath(); g.moveTo(230,520); g.quadraticCurveTo(290,450,350,520); g.fill(); g.strokeStyle='#6a4428'; g.lineWidth=5; g.beginPath(); g.moveTo(290,480); g.lineTo(300,600); g.stroke();
      for(let i=0;i<60;i++){ g.fillStyle='rgba(180,140,80,.35)'; g.beginPath(); g.arc(R()*W,H*.55+R()*H*.45,1.5+R()*2,0,7); g.fill(); }
      g.fillStyle='#d98a5a'; g.beginPath(); g.ellipse(180,640,16,10,0,0,7); g.fill(); break;
    case 'dongbang': case 'dongbang2': { const gold=type==='dongbang2'; sky(sk[0],sk[1],H*.32); cloud(gold?380:140,110,30);
      ridge(H*.3,30,'#7fa86a',5,11); for(let r=0;r<9;r++){ const y=H*.3+r*H*.08; for(let k=0;k<4;k++){ const x=k*W/4+(r%2)*40; g.fillStyle=gold?['#e8c55a','#d9b23f','#f0d36a','#c9a23a'][(r+k)%4]:['#8fc75a','#a7d36a','#79b84f','#b9dc77'][(r+k)%4]; g.fillRect(x-30,y,W/4-6,H*.075); g.strokeStyle='rgba(60,90,30,.35)'; g.lineWidth=1.5; for(let j=1;j<4;j++){ g.beginPath(); g.moveTo(x-28,y+j*H*.019); g.lineTo(x+W/4-38,y+j*H*.019); g.stroke(); } } }
      g.strokeStyle='#7fc4e0'; g.lineWidth=14; g.beginPath(); g.moveTo(gold?W:0,H*.42); g.bezierCurveTo(W*.4,H*.5,W*.7,H*.7,W*.3,H); g.stroke();
      for(let i=0;i<6;i++) blob(30+i*90,H*.31,26,'#3f7a3a','#5f9a4a');
      if(!gold){ g.fillStyle='#3a3a3a'; g.beginPath(); g.ellipse(330,560,44,24,0,0,7); g.fill(); g.fillRect(300,570,8,30); g.fillRect(350,570,8,30); g.beginPath(); g.ellipse(378,546,18,12,0,0,7); g.fill(); g.strokeStyle='#3a3a3a'; g.lineWidth=4; g.beginPath(); g.arc(378,532,12,Math.PI,0); g.stroke(); }
      else { g.fillStyle='#fff'; for(let i=0;i<4;i++){ const x=90+i*90, y=150+R()*60; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+18,y-16,x+36,y); g.quadraticCurveTo(x+18,y-6,x,y); g.fill(); } }
      g.fillStyle='#f2e0a8'; g.beginPath(); g.moveTo(150,620); g.lineTo(190,580); g.lineTo(230,620); g.fill(); g.fillStyle='#4a6a8a'; g.fillRect(178,620,24,46); break; }
    case 'rung': case 'rung2': { const pine=type==='rung2'; sky(sk[0],sk[1],H*.4); sun(pine?100:400,140,40,'#fff6d8');
      ridge(260,60,'#7fa98a',5,21); ridge(330,40,'#5a8a6a',6,23);
      if(!pine){ for(let r=0;r<5;r++) for(let i=0;i<6;i++) blob(i*100+(r%2)*50+R()*20,330+r*80,52+R()*18,['#2f6b35','#3f8a3f','#24572a','#4a9a46'][(r+i)%4],'rgba(160,220,120,.5)');
        g.fillStyle='#8a5a33'; g.beginPath(); g.ellipse(250,640,40,20,0,0,7); g.fill(); g.fillStyle='#b5753f'; g.beginPath(); g.ellipse(250,600,22,30,0,0,7); g.fill(); g.strokeStyle='#5a3a22'; g.lineWidth=4; g.beginPath(); g.moveTo(240,575); g.lineTo(225,540); g.moveTo(260,575); g.lineTo(275,540); g.stroke(); }
      else { for(let r=0;r<6;r++) for(let i=0;i<8;i++) tree(i*70+(r%2)*35+R()*10,330+r*70,70+R()*30,['#24502c','#2f6b35','#3f7a45'][(r+i)%3],'#173a20');
        g.strokeStyle='#8fd0e8'; g.lineWidth=18; g.beginPath(); g.moveTo(W*.6,H*.5); g.bezierCurveTo(W*.3,H*.65,W*.8,H*.8,W*.45,H); g.stroke(); g.strokeStyle='#e6f8ff'; g.lineWidth=3; g.setLineDash([8,12]); g.stroke(); g.setLineDash([]); }
      break; }
    case 'nui': case 'nui2': { const snow=type==='nui'; sky(snow?'#c9d6f0':sk[0],snow?'#f2efe6':sk[1]); if(!snow) sun(W*.5,300,70,'#ffd98a');
      const peak=(x,y,w,col,dk)=>{ poly([x-w,H*.8,x,y,x+w,H*.8],col); poly([x,y,x+w,H*.8,x+w*.15,H*.8],dk); if(snow) poly([x,y,x-w*.25,y+w*.35,x-w*.05,y+w*.28,x+w*.1,y+w*.4,x+w*.28,y+w*.33],'#f6f7fb'); };
      peak(150,snow?110:220,190,'#7d7fa8','#5d5f88'); peak(380,snow?60:170,210,'#6a6d98','#4e5180');
      if(!snow){ for(let i=0;i<4;i++){ g.fillStyle='rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(R()*W,360+i*40,140,22,0,0,7); g.fill(); } }
      else { cloud(110,300,28); g.fillStyle='#2b2b38'; g.beginPath(); g.moveTo(330,180); g.quadraticCurveTo(350,170,370,180); g.quadraticCurveTo(350,176,330,180); g.fill(); }
      ridge(470,50,snow?'#5f8a5a':'#6a8a4a',6,31); ridge(560,40,snow?'#3f6b3f':'#4f7a3a',7,33); for(let i=0;i<10;i++) tree(R()*W,600+R()*90,40+R()*20,'#2f5f35','#183a20'); break; }
    case 'cuoi': sky('#2a3560','#7a5a8a',H*.6); for(let i=0;i<70;i++){ g.fillStyle='rgba(255,255,240,'+(0.4+R()*.6)+')'; g.beginPath(); g.arc(R()*W,R()*H*.5,R()*2+.5,0,7); g.fill(); } sun(400,110,36,'#f4efd6');
      ridge(380,60,'#3a4a5a',5,41); ridge(470,40,'#2f4a3a',6,43); g.fillStyle='#4a6a3a'; g.fillRect(0,520,W,H);
      [[140,560,'#e8a33a'],[340,590,'#d9573a']].forEach(([x,y,col])=>{ poly([x-80,y+70,x,y-60,x+80,y+70],col); poly([x,y-60,x+80,y+70,x+20,y+70],'rgba(0,0,0,.2)'); poly([x-18,y+70,x,y+10,x+18,y+70],'#2a2a2a'); });
      g.fillStyle='#ffb347'; g.beginPath(); g.moveTo(250,660); g.quadraticCurveTo(230,620,250,590); g.quadraticCurveTo(270,620,250,660); g.fill(); g.fillStyle='#ffe28a'; g.beginPath(); g.moveTo(250,660); g.quadraticCurveTo(240,635,250,615); g.quadraticCurveTo(260,635,250,660); g.fill(); break;
  }
  /* hạt sần giấy in kiểu poster */
  const id=g.getImageData(0,0,W,H), d=id.data; for(let i=0;i<d.length;i+=4){ const n=(Math.random()-.5)*18; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } g.putImageData(id,0,0);
  g.strokeStyle='rgba(255,250,235,.9)'; g.lineWidth=14; g.strokeRect(7,7,W-14,H-14);
  return c; }
/* tranh toàn cảnh liền mạch 9 ô: Việt Nam từ Bắc vào Nam (vẽ tạm bằng code, ảnh vẽ tay ở assets/trail/pano.webp sẽ thay nếu có) */
const ZONES=['Tây Bắc','Đông Bắc','Vịnh Hạ Long','Đồng bằng Bắc Bộ','Dãy Trường Sơn','Tây Nguyên','Vịnh Nha Trang','Đồng bằng Nam Bộ','Rừng ngập mặn'];
function paintPano(){ const Z=400, W=Z*9, H=560, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); const R=rng(11);
  const gr=g.createLinearGradient(0,0,0,H*.5); gr.addColorStop(0,'#f6c9a8'); gr.addColorStop(1,'#fbeccd'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  [[300,90,46],[2650,70,40]].forEach(([x,y,r])=>{ g.fillStyle='#fff3c4'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); });
  const band=(fn,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W;x+=8) g.lineTo(x,fn(x)); g.lineTo(W,H); g.closePath(); g.fill(); };
  const zx=x=>x/Z; const sm=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); };
  /* núi xa: cao ở Tây Bắc, Trường Sơn; thấp ở đồng bằng */
  const far=x=>{ const z=zx(x); const hgt=Math.max(sm(2.2,0,z), sm(3.4,4.5,z)*(1-sm(5.6,6.4,z))*0.8, 0.12); return H*.42 - hgt*170 + Math.sin(x/55)*18*hgt + Math.sin(x/23)*7*hgt; };
  band(far,'#9a93b8'); band(x=>far(x)+40+Math.sin(x/70)*10,'#7f8fa8');
  /* biển: Hạ Long (z 2–3), Nha Trang (z 6–7) */
  const seaA=x=>{ const z=zx(x); return Math.max(sm(1.75,2.15,z)*(1-sm(2.85,3.25,z)), sm(5.75,6.15,z)*(1-sm(6.85,7.25,z))); };
  g.fillStyle='#3a9cc8'; g.fillRect(0,H*.5,W,H*.5);
  /* đất liền với độ cao */
  const land=x=>H*.5+seaA(x)*H*.55 + Math.sin(x/90)*8;
  band(x=>land(x)-6,'#6f9a52');
  for(let x=0;x<W;x+=2){ const s=seaA(x); if(s>.02){ g.fillStyle=`rgba(58,156,200,${s})`; g.fillRect(x,H*.5,2,H*.5); } }
  /* sóng */
  g.strokeStyle='rgba(235,250,255,.7)'; g.lineWidth=3; for(let i=0;i<220;i++){ const x=R()*W, y=H*.52+R()*H*.45; if(seaA(x)>.6){ g.beginPath(); g.moveTo(x-12,y); g.quadraticCurveTo(x-6,y-6,x,y); g.quadraticCurveTo(x+6,y-6,x+12,y); g.stroke(); } }
  /* núi đá vôi Hạ Long */
  for(let i=0;i<14;i++){ const x=Z*2+40+R()*(Z-80), y=H*.55+R()*H*.3, s=30+R()*55; g.fillStyle=i%2?'#4f7a62':'#3f6a55'; g.beginPath(); g.moveTo(x-s*.45,y); g.bezierCurveTo(x-s*.5,y-s*.8,x-s*.2,y-s*1.4,x,y-s*1.3); g.bezierCurveTo(x+s*.3,y-s*1.2,x+s*.5,y-s*.6,x+s*.45,y); g.fill(); g.fillStyle='rgba(255,255,255,.5)'; g.fillRect(x-s*.5,y-2,s,4); }
  /* đảo Nha Trang + bãi cát */
  for(let i=0;i<4;i++){ const x=Z*6+60+i*90, y=H*.6+(i%2)*40; g.fillStyle='#5a8a5a'; g.beginPath(); g.ellipse(x,y,60,26,0,Math.PI,0); g.fill(); }
  g.fillStyle='#f1dca5'; g.beginPath(); g.moveTo(Z*6.2,H); g.bezierCurveTo(Z*6.4,H*.86,Z*6.8,H*.9,Z*7.1,H*.8); g.lineTo(Z*7.3,H); g.fill();
  /* 1 Tây Bắc: ruộng bậc thang */
  for(let i=0;i<12;i++){ const y=H*.52+i*20; g.strokeStyle=i%2?'#d9c24a':'#a9c94f'; g.lineWidth=14; g.beginPath(); g.moveTo(0,y+10); g.bezierCurveTo(Z*.3,y-14,Z*.7,y+18,Z*1.05,y-4); g.stroke(); g.strokeStyle='rgba(90,110,40,.5)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(0,y+18); g.bezierCurveTo(Z*.3,y-6,Z*.7,y+26,Z*1.05,y+4); g.stroke(); }
  /* 2 Đông Bắc: đồi bát úp */
  for(let i=0;i<16;i++){ const x=Z+30+R()*(Z*.9), y=H*.56+R()*H*.4, s=34+R()*30; g.fillStyle=['#5f9f45','#6fae4f','#4f8f3f'][i%3]; g.beginPath(); g.ellipse(x,y,s,s*.7,0,Math.PI,0); g.fill(); g.strokeStyle='rgba(40,90,40,.5)'; g.lineWidth=2; for(let k=1;k<4;k++){ g.beginPath(); g.ellipse(x,y,s*(1-k*.22),s*.7*(1-k*.22),0,Math.PI,0); g.stroke(); } }
  /* 4 Đồng bằng Bắc Bộ: ruộng lúa, lũy tre, trâu */
  for(let r=0;r<6;r++) for(let k=0;k<5;k++){ const x=Z*3+k*Z/5+(r%2)*20, y=H*.56+r*40; g.fillStyle=['#9fcf6a','#b7d96a','#7fb85a','#c9d97a'][(r+k)%4]; g.fillRect(x+3,y+3,Z/5-6,34); }
  for(let i=0;i<5;i++){ const x=Z*3+30+i*80; g.fillStyle='#3f7a3a'; g.beginPath(); g.arc(x,H*.53,22,0,7); g.fill(); }
  g.fillStyle='#3a3a3a'; g.beginPath(); g.ellipse(Z*3.6,H*.82,30,16,0,0,7); g.fill(); g.fillRect(Z*3.6-22,H*.84,6,20); g.fillRect(Z*3.6+14,H*.84,6,20); g.beginPath(); g.ellipse(Z*3.6+34,H*.8,12,8,0,0,7); g.fill();
  /* 5 Trường Sơn: rừng phủ núi */
  for(let i=0;i<60;i++){ const x=Z*4+R()*Z, y=H*.5+R()*H*.48; g.fillStyle=['#2f6b35','#3f8a3f','#24572a'][i%3]; g.beginPath(); g.arc(x,y,14+R()*14,0,7); g.fill(); }
  /* 6 Tây Nguyên: rừng già, cây cổ thụ, voi */
  for(let i=0;i<7;i++){ const x=Z*5+30+i*55, y=H*.95; g.fillStyle='#5a3a22'; g.fillRect(x-8,y-150,16,150); g.fillStyle=['#2f5f2f','#3f7a35'][i%2]; g.beginPath(); g.ellipse(x,y-160,55,40,0,0,7); g.fill(); }
  g.fillStyle='#6a6a72'; g.beginPath(); g.ellipse(Z*5.55,H*.86,42,26,0,0,7); g.fill(); g.beginPath(); g.ellipse(Z*5.55+40,H*.82,18,16,0,0,7); g.fill(); g.fillRect(Z*5.55+48,H*.84,7,30);
  /* 8 Đồng bằng Nam Bộ: sông, dừa, xuồng */
  g.fillStyle='#7cc0d8'; g.beginPath(); g.moveTo(Z*7,H*.62); g.bezierCurveTo(Z*7.4,H*.7,Z*7.6,H*.6,Z*8,H*.72); g.lineTo(Z*8,H*.84); g.bezierCurveTo(Z*7.6,H*.74,Z*7.4,H*.84,Z*7,H*.74); g.fill();
  const palm=(x,y,h)=>{ g.strokeStyle='#6a4428'; g.lineWidth=5; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+10,y-h*.5,x+4,y-h); g.stroke(); g.strokeStyle='#2f6b3a'; g.lineWidth=6; g.lineCap='round'; for(let i=0;i<6;i++){ const a=-Math.PI+i*Math.PI/5; g.beginPath(); g.moveTo(x+4,y-h); g.quadraticCurveTo(x+4+Math.cos(a)*h*.3,y-h+Math.sin(a)*h*.3-h*.12,x+4+Math.cos(a)*h*.5,y-h+Math.sin(a)*h*.25+h*.12); g.stroke(); } };
  for(let i=0;i<6;i++) palm(Z*7.05+i*60,H*.62+((i*37)%50),70+((i*23)%30)); for(let i=0;i<3;i++) palm(Z*6.4+i*70,H*.9,60);
  g.fillStyle='#8a5a33'; g.beginPath(); g.moveTo(Z*7.45,H*.74); g.lineTo(Z*7.6,H*.74); g.lineTo(Z*7.57,H*.77); g.lineTo(Z*7.48,H*.77); g.fill();
  /* 9 Rừng ngập mặn: đước với rễ */
  g.fillStyle='#5f9ab0'; g.fillRect(Z*8,H*.7,Z,H*.3);
  for(let i=0;i<10;i++){ const x=Z*8+20+i*38, y=H*.72+(i%3)*30; g.strokeStyle='#5a3a22'; g.lineWidth=3; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(x,y-20); g.quadraticCurveTo(x+k*10,y-10,x+k*14,y+12); g.stroke(); } g.fillStyle=['#2f6b35','#3f7a3a'][i%2]; g.beginPath(); g.ellipse(x,y-36,30,22,0,0,7); g.fill(); }
  g.fillStyle='#fff'; for(let i=0;i<5;i++){ const x=Z*8+60+i*60, y=120+(i%2)*30; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+12,y-10,x+24,y); g.quadraticCurveTo(x+12,y-4,x,y); g.fill(); }
  /* hạt sần poster */
  const id=g.getImageData(0,0,W,H), d=id.data; for(let i=0;i<d.length;i+=4){ const n=(Math.random()-.5)*16; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } g.putImageData(id,0,0);
  return c; }

function tokTex(k){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
  g.fillStyle=k==='S'?'#f6c343':'#4fb3e0'; g.beginPath(); g.arc(64,64,62,0,7); g.fill(); g.fillStyle='#fff';
  if(k==='S'){ for(let i=0;i<8;i++){ g.save(); g.translate(64,64); g.rotate(i*Math.PI/4); g.fillRect(-7,-48,14,26); g.restore(); } g.beginPath(); g.arc(64,64,22,0,7); g.fill(); }
  else { g.beginPath(); g.moveTo(64,20); g.bezierCurveTo(84,50,96,66,96,80); g.arc(64,80,32,0,Math.PI); g.bezierCurveTo(32,66,44,50,64,20); g.fill(); }
  return c; }

/* ---------- bàn chơi ---------- */
const B={ok:false};
let renderer,scene,camera,root,overlay,tiles=[],meeples={},wx={},bugMesh,glowT=0,state=null,pickCb=null,hikerCb=null,raycaster,ptr;
let cam={x:0,tilt:1.42,dist:17,tx:0}, drag=null, lastSeason=-1, lastTrail='';
const K=1.5, TW=2.1*K, TD=2.9*K, SP=TW+0.04, GAP=0.55*K;
const posOf=i=>new THREE.Vector3(i===0?-5*SP:i===10?(4*SP+TW+GAP):(i-5)*SP, 0, 0);

const HIKER=[['M',-0.22,0],['L',-0.08,0],['L',-0.02,0.26],['L',0.08,0],['L',0.24,0],['L',0.12,0.34],['L',0.10,0.44],['L',0.18,0.56],['L',0.26,0.52],['L',0.29,0.0],['L',0.34,0.0],['L',0.31,0.6],['L',0.20,0.66],['L',0.108,0.674],['A',0.04,0.76,0.11,-0.9,4.1],['L',-0.06,0.66],['L',-0.12,0.69],['L',-0.29,0.65],['L',-0.31,0.36],['L',-0.12,0.33],['L',-0.10,0.30]];
const HB={x0:-0.32,x1:0.35,y0:0,y1:0.88};
function hikerPath(p,f){ HIKER.forEach(c=>{ if(c[0]==='M') p.moveTo(...f(c[1],c[2])); else if(c[0]==='L') p.lineTo(...f(c[1],c[2])); else { const [cx,cy]=f(c[1],c[2]); p.absarc?p.absarc(cx,cy,c[3],c[4],c[5],false):p.arc(cx,cy,c[3]*f.s,-c[4],-c[5],true); } }); p.closePath&&p.closePath(); }
function meepleGeo(){ const s=new THREE.Shape(); hikerPath(s,(x,y)=>[x,y]);
  const geo=new THREE.ExtrudeGeometry(s,{depth:0.16,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.02,bevelSegments:2}); geo.translate(0,0,-0.08); return geo; }
let MGEO=null, FRAME=null, SLOT=null, MATTOP=null, CAPS={};
function slotTex(){ const c=document.createElement('canvas'); c.width=210; c.height=290; const g=c.getContext('2d'); g.setLineDash([10,8]); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=2.5; [1.5,208.5].forEach(x=>{ g.beginPath(); g.moveTo(x,4); g.lineTo(x,286); g.stroke(); }); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function frameTex(){ const c=document.createElement('canvas'); c.width=210; c.height=290; const g=c.getContext('2d'); g.strokeStyle='rgba(255,255,255,.45)'; g.lineWidth=14; g.strokeRect(7,7,196,276); g.strokeStyle='#ffffff'; g.lineWidth=6; g.strokeRect(3,3,204,284); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
/* mặt trên quân người leo núi: hình người đi trekking (ba lô, gậy, mũ) vẽ nét trắng trên màu người chơi */
function capTex(col){ if(CAPS[col]) return CAPS[col]; const S=256, c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d');
  const w=HB.x1-HB.x0, h=HB.y1-HB.y0, sc=S/Math.max(w,h); const f=(x,y)=>[(x-HB.x0)*sc,S-(y-HB.y0)*sc]; f.s=sc;
  g.fillStyle=col; g.fillRect(0,0,S,S);
  g.beginPath(); hikerPath(g,f); g.closePath(); g.save(); g.clip();
  g.lineJoin='round'; g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=14; g.stroke();
  g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=4; g.stroke(); g.restore();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const L=Math.max(w,h); t.repeat.set(1/L,1/L); t.offset.set(-HB.x0/L,-HB.y0/L); CAPS[col]=t; return t; }

function init(){
  if(B.ok) return true;
  try{
    root=document.createElement('div'); root.className='d3-root';
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true}); renderer.setPixelRatio(NHE()?1:Math.min(devicePixelRatio||1,1.75)); renderer.shadowMap.enabled=true; renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace; root.appendChild(renderer.domElement);
    overlay=document.createElement('div'); overlay.className='d3-ov'; root.appendChild(overlay);
    scene=new THREE.Scene(); camera=new THREE.PerspectiveCamera(36,2,0.1,200);
    scene.add(new THREE.HemisphereLight(0xfff6e4,0x8a7a5a,1.6));
    const sunL=new THREE.DirectionalLight(0xffffff,1.6); sunL.position.set(-6,14,9); sunL.castShadow=true; sunL.shadow.mapSize.set(1024,1024); Object.assign(sunL.shadow.camera,{left:-16,right:16,top:8,bottom:-8}); scene.add(sunL);
    /* mặt bàn gỗ */
    const tc=document.createElement('canvas'); tc.width=tc.height=256; const tg=tc.getContext('2d'); tg.fillStyle='#b88a5a'; tg.fillRect(0,0,256,256); for(let i=0;i<60;i++){ tg.strokeStyle=`rgba(${90+Math.random()*40},${55+Math.random()*30},30,.25)`; tg.lineWidth=1+Math.random()*3; tg.beginPath(); const y=Math.random()*256; tg.moveTo(0,y); tg.bezierCurveTo(80,y+Math.random()*10-5,170,y+Math.random()*10-5,256,y); tg.stroke(); }
    const tt=new THREE.CanvasTexture(tc); tt.wrapS=tt.wrapT=THREE.RepeatWrapping; tt.repeat.set(6,3); tt.colorSpace=THREE.SRGBColorSpace;
    const table=new THREE.Mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95})); table.rotation.x=-Math.PI/2; table.position.y=-0.12; table.receiveShadow=true; scene.add(table);
    /* tấm nền xanh dưới đường mòn */
    const mg=new THREE.MeshStandardMaterial({color:0xf2eee6,roughness:.9}); MATTOP=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}); const mat=new THREE.Mesh(new THREE.BoxGeometry(SP*9+0.3,0.08,(SP*9+0.3)/5.8),[mg,mg,MATTOP,mg,mg,mg]); mat.position.y=-0.08; mat.receiveShadow=true; scene.add(mat);
    FRAME=frameTex(); SLOT=slotTex(); MGEO=meepleGeo(); raycaster=new THREE.Raycaster(); ptr=new THREE.Vector2();
    for(let i=0;i<11;i++){ const grp=new THREE.Group(); grp.position.copy(posOf(i));
      const side=new THREE.MeshStandardMaterial({color:0xf3ead2,roughness:.8});
      const top=new THREE.MeshStandardMaterial({roughness:.75,emissive:0x000000});
      const slot=i>0&&i<10; let box;
      if(slot){ const inv=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}); box=new THREE.Mesh(new THREE.BoxGeometry(TW,0.12,TD),inv); box.position.y=-0.06; box.userData.tile=i; grp.add(box);
        const fr=new THREE.Mesh(new THREE.PlaneGeometry(TW,TD),new THREE.MeshBasicMaterial({map:SLOT,transparent:true,depthWrite:false})); fr.rotation.x=-Math.PI/2; fr.position.y=-0.025; fr.position.y=0.02; grp.add(fr); }
      else { box=new THREE.Mesh(new THREE.BoxGeometry(TW,0.12,TD),[side,side,top,side,side,side]); box.castShadow=i!==0; box.receiveShadow=true; box.userData.tile=i; grp.add(box); }
      const ring=new THREE.Mesh(new THREE.PlaneGeometry(TW,TD),new THREE.MeshBasicMaterial({map:FRAME,transparent:true,opacity:0,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.y=slot?-0.02:0.065; grp.add(ring);
      scene.add(grp); tiles.push({grp,box,top,ring}); }
    tiles[10].grp.visible=false; /* Cuối đường là bảng HTML đặt ngay sau ô thứ 9 */
    const ro=new ResizeObserver(()=>resize()); ro.observe(root);
    const el=renderer.domElement;
    el.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,cx:cam.tx,tl:cam.tilt,moved:false,id:e.pointerId}; });
    el.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>6) drag.moved=true; if(!drag.moved) return;
       });
    el.addEventListener('pointerup',e=>{ const d=drag; drag=null; if(d&&!d.moved) pick(e); });
    el.addEventListener('pointerleave',()=>{ drag=null; });
    /* bản đồ cố định: không phóng to/thu nhỏ */
    renderer.setAnimationLoop(frame); B.ok=true; return true;
  }catch(e){ console.warn('3D không chạy được',e); B.ok=false; B.fail=true; return false; } }
const XL=()=>5*SP+TW/2+0.02, XR=()=>4*SP+TW/2+0.02, BW=()=>XL()+XR(), BH=()=>(SP*9+0.3)/5.8;
function resize(){ if(!root) return; try{ B.kick(); }catch(e){} const w=root.clientWidth||600; const port=w<620&&innerHeight>innerWidth; cam.port=port;
  const slot=root.parentElement; let h;
  if(port){ h=Math.min(Math.round(innerHeight*0.6), Math.round(w*BW()/(BH()+4.2))); }
  else { h=Math.round(w*(TD+0.62)/BW()); }
  if(slot&&Math.abs(slot.clientHeight-h)>2) slot.style.height=h+'px';
  if(resize._w!==w||resize._h!==h||resize._p!==port){ resize._w=w; resize._h=h; resize._p=port; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
  const tf=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  if(port){ camera.up.set(-1,0,0); cam.fit=Math.max((BW()/2)/tf, ((BH()+4.2)/2)/tf/camera.aspect); cam.cz=-1.6; }
  else { camera.up.set(0,0,-1); cam.fit=Math.max((BW()/2)/tf/camera.aspect, ((TD+0.62)/2)/tf); cam.cz=-0.29; }
  cam.dist=cam.fit; cam.tx=(XR()-XL())/2; }
function pick(e){ const r=renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); raycaster.setFromCamera(ptr,camera);
  const ms=Object.values(meeples).filter(m=>m.userData.pickable); const hm=raycaster.intersectObjects(ms,false); if(hm.length&&hikerCb){ hikerCb(hm[0].object.userData.h); return; }
  const hit=raycaster.intersectObjects(tiles.map(t=>t.box),false); if(hit.length&&pickCb) pickCb(hit[0].object.userData.tile); }
let _ft=0,_fForce=0,_shDirty=true;
const NHE=()=>document.documentElement.classList.contains('nhe-off');
B.kick=function(){ _fForce=performance.now()+(NHE()?400:1500); _shDirty=true; };
addEventListener('pbg-nhe',()=>{ if(!renderer) return; renderer.setPixelRatio(NHE()?1:Math.min(devicePixelRatio||1,1.75)); resize._w=0; resize(); });
function frame(t){ if(document.hidden||!root||!root.isConnected) return; { const now=performance.now(); let lvl=(dieAnim||now<_fForce)?2:0; if(lvl<2){ const ms=Object.values(meeples); for(let i=0;i<ms.length;i++){ const m=ms[i], u=m.userData; { const dx=m.position.x-u.to.x, dz=m.position.z-u.to.z; if(dx*dx+dz*dz>1e-6){ lvl=2; break; } } if(u.sel) lvl=1; } } /* bàn đứng yên (không có bọ xoay): 1 hình/giây; Giảm lag: 30 hình/giây khi có chuyển động */ const nh=NHE(), gap=lvl===2?(nh?30:15):lvl===1?(nh?120:50):(bugMesh&&!nh?250:1000); if(t-_ft<gap) return; _ft=t; if(lvl>0||_shDirty){ renderer.shadowMap.needsUpdate=true; _shDirty=false; } } glowT=t/1000; 
  const tgt=new THREE.Vector3(cam.tx,0,cam.cz||0); camera.position.set(cam.tx, cam.dist, (cam.cz||0)+0.001); camera.lookAt(tgt);
  tiles.forEach((T,i)=>{ const go=state&&state.dest.has(i); const p=.5+.5*Math.sin(glowT*4); T.ring.material.opacity=0; T.top.emissive.setRGB(0,0,0); });
  Object.values(meeples).forEach(m=>{ const u=m.userData; m.position.lerp(u.to,0.18); if(u.sel){ m.position.y=u.to.y+0.1+0.06*Math.sin(glowT*6); } m.rotation.set(-Math.PI/2,0,u.ry+(u.sel?Math.sin(glowT*3)*.15:0)); });
  if(bugMesh) bugMesh.rotation.y=glowT*.6;
  animDie(t);
  renderer.render(scene,camera); placeOverlay(); }
function placeOverlay(){ if(!state) return; const w=root.clientWidth,h=root.clientHeight; const v=new THREE.Vector3();
  { let box=overlay._hl; if(!box||!box.isConnected){ box=document.createElement('div'); box.className='d3-hlw'; overlay.prepend(box); overlay._hl=box; } const ds=state.dest?[...state.dest].filter(i=>i>0&&i<10):[]; const key=ds.join(','); if(box._k!==key){ box._k=key; box.innerHTML=ds.map(i=>`<div class="d3-hl" data-hl="${i}"></div>`).join(''); }
    box.querySelectorAll('[data-hl]').forEach(el=>{ const p=posOf(+el.dataset.hl); const a=new THREE.Vector3(p.x-TW/2+0.04,0.07,p.z-TD/2+0.04).project(camera), b=new THREE.Vector3(p.x+TW/2-0.04,0.07,p.z+TD/2-0.04).project(camera); const x0=(a.x*.5+.5)*w, y0=(-a.y*.5+.5)*h, x1=(b.x*.5+.5)*w, y1=(-b.y*.5+.5)*h; const st=`left:${Math.round(Math.min(x0,x1))}px;top:${Math.round(Math.min(y0,y1))}px;width:${Math.round(Math.abs(x1-x0))}px;height:${Math.round(Math.abs(y1-y0))}px`; if(el._st!==st){ el._st=st; el.style.cssText=st; } }); }
  const a=new THREE.Vector3(-TW/2,0,TD/2).add(posOf(5)).project(camera), b2=new THREE.Vector3(TW/2,0,TD/2).add(posOf(5)).project(camera); const tpx=Math.max(40,Math.round((b2.x-a.x)*.5*w)); if(overlay._tw!==tpx){ overlay._tw=tpx; overlay.style.setProperty('--tw',tpx+'px'); }
  overlay.querySelectorAll('[data-i]').forEach(el=>{ const i=+el.dataset.i; v.copy(posOf(i)); v.z-=cam.port?TD*.5+0.1:TD*.5; v.y+=0.05; v.project(camera); const x=(v.x*.5+.5)*w, y=(-v.y*.5+.5)*h; const rx=Math.round(x); let ry=Math.round(y); if(el._tw!==overlay._tw){ el._tw=overlay._tw; el.style.transform='none'; const bw=el.offsetWidth; el._hh=el.offsetHeight; el._k=cam.port?1:Math.min(1,(overlay._tw-6)/Math.max(1,bw)); el._x=null; }
    if(!cam.port){ const mn=Math.round((el._hh||30)*(el._k||1)/2)+3; if(ry<mn) ry=mn; }
    if(el._x!==rx||el._y!==ry){ el._x=rx; el._y=ry; el.style.transformOrigin=cam.port?'0 50%':'50% 50%'; el.style.transform=`translate(${rx}px,${ry}px) ${cam.port?'translate(0,-50%)':'translate(-50%,-50%)'} scale(${(el._k||1)})`; } const dsp=v.z<1?'':'none'; if(el.style.display!==dsp) el.style.display=dsp; });
  overlay.querySelectorAll('[data-w]').forEach(el=>{ const i=+el.dataset.w; v.copy(posOf(i)); v.x+=TW*.3; v.z+=TD*.33; v.project(camera); const x=(v.x*.5+.5)*w, y=(-v.y*.5+.5)*h; const k=Math.max(.5,Math.min(1.6,overlay._tw/120)); el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%) scale(${k.toFixed(2)})`; }); }
function setTops(season){ const mk=(c)=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; };
  [10].forEach(i=>{ const T=tiles[i]; if(T.top.map) T.top.map.dispose(); T.top.map=mk(paint(LAND[i],season)); T.top.needsUpdate=true; });
  if(!tiles[0]._w){ tiles[0]._w=1; const c=document.createElement('canvas'); c.width=210; c.height=290; const g=c.getContext('2d'); g.fillStyle='#ffffff'; g.fillRect(0,0,210,290); g.save(); g.translate(105,250); g.fillStyle='#2f6b34'; g.font='800 40px "Baloo 2",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('START',0,0); g.restore(); tiles[0].top.map=mk(c); tiles[0].top.color.set(0xffffff); tiles[0].top.needsUpdate=true; }
  if(PANO) return; const apply=tex=>{ PANO=tex; MATTOP.map=tex; MATTOP.needsUpdate=true; B.kick(); };
  apply(mk(paintPano()));
  new THREE.TextureLoader().load('assets/trail/pano3.webp?v=1',tex=>{ tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4; PANO=null; apply(tex); },undefined,()=>{}); }
let PANO=null;
function disc(k){ const tt=new THREE.CanvasTexture(tokTex(k)); tt.colorSpace=THREE.SRGBColorSpace; tt.center.set(.5,.5); tt.rotation=window.__TR!=null?window.__TR:Math.PI/2; const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.08,32),[new THREE.MeshStandardMaterial({color:k==='S'?0xd9a52a:0x2f8fc0}),new THREE.MeshStandardMaterial({map:tt}),new THREE.MeshStandardMaterial({color:0x888888})]); m.castShadow=true; return m; }
function bug(){ const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.SphereGeometry(.22,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xd8392f,roughness:.4})); body.castShadow=true; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.1,16,10),new THREE.MeshStandardMaterial({color:0x222222})); head.position.set(0,.04,.22); g.add(head);
  [[.1,.12,.05],[-.1,.12,.05],[.08,.08,-.12],[-.08,.08,-.12]].forEach(([x,y,z])=>{ const d=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshStandardMaterial({color:0x111111})); d.position.set(x,y+.04,z); g.add(d); }); return g; }

/* S: trạng thái game; o: {me,dest:[i],selH,colors,season,badges:[html theo ô],onPick,onHiker} */
B.mount=function(slot){ if(!init()) return false; if(root.parentNode!==slot) slot.appendChild(root); resize(); return true; };
B.update=function(S,o){ if(!B.ok) return; B.kick(); if(S.turns!==cam.turns){ cam.turns=S.turns; cam.pan=false; }
 pickCb=o.onPick; hikerCb=o.onHiker; state={dest:new Set(o.dest)};
  if(o.season!==lastSeason){ lastSeason=o.season; setTops(o.season); }
  const key=S.trail.join(',')+'|'+JSON.stringify(S.wx)+'|'+S.bugPos;
  if(key!==lastTrail){ lastTrail=key; Object.values(wx).forEach(m=>scene.remove(m)); wx={};
    
    if(bugMesh){ scene.remove(bugMesh); bugMesh=null; } if(S.bugPos>0){ bugMesh=bug(); bugMesh.position.copy(posOf(S.bugPos)); bugMesh.position.x-=TW*.3; bugMesh.position.z+=TD*.32; bugMesh.position.y=0.07; scene.add(bugMesh); } }
  else { if(bugMesh&&S.bugPos<=0){ scene.remove(bugMesh); bugMesh=null; } }
  /* người leo núi */
  const seen=new Set(), at={};
  S.P.forEach((P,pi)=>P.h.forEach((x,hi)=>{ (at[x]=at[x]||[]).push([pi,hi]); }));
  Object.entries(at).forEach(([x,list])=>list.forEach(([pi,hi],j)=>{ const id=pi+'_'+hi; seen.add(id); let m=meeples[id];
    if(!m){ const cl=o.colors[pi]||'#888'; m=new THREE.Mesh(MGEO,[new THREE.MeshStandardMaterial({map:capTex(cl),roughness:.5}),new THREE.MeshStandardMaterial({color:new THREE.Color(cl).multiplyScalar(.75),roughness:.5})]); m.castShadow=true; m.scale.setScalar(window.DM_PHONE?1.479:1.2325); m.position.copy(posOf(+x)); m.userData.ry=(Math.random()-.5)*.5; scene.add(m); meeples[id]=m; }
    { const cl=o.colors[pi]||'#888'; if(m.userData.cl!==cl){ m.userData.cl=cl; m.material[0].map=capTex(cl); m.material[0].needsUpdate=true; m.material[1].color.set(new THREE.Color(cl).multiplyScalar(.75)); } }
    const n=list.length, col=j%3, row=Math.floor(j/3); const p=posOf(+x); p.x+=(col-(Math.min(n,3)-1)/2)*0.62; p.z+=0.4+row*0.5-(n>3?0.3:0); p.y=0.2; m.userData.to=p; m.userData.h=hi; m.visible=+x!==10;
    m.userData.pickable=pi===o.me&&o.pickH.includes(hi); m.userData.sel=pi===o.me&&hi===o.selH&&o.pickH.length>0; }));
  Object.keys(meeples).forEach(id=>{ if(!seen.has(id)){ scene.remove(meeples[id]); delete meeples[id]; } });
  { const bh=o.badges.map((b,i)=>b?`<div class="d3-b ${b.cls||''}" data-i="${i}" ${b.to!=null?`data-to="${b.to}"`:''}>${b.html}</div>`:'').join('')+Object.entries(S.wx||{}).map(([i,k])=>k&&typeof DMART!=="undefined"?`<div class="d3-w" data-w="${i}">${DMART.tok(k,44)}</div>`:'').join(''); if(overlay._bh!==bh){ overlay._bh=bh; overlay.innerHTML=bh; overlay._hl=null; } }
  placeOverlay(); };
B.focus=function(){};
/* ---------- xúc xắc 3D trên mặt bàn + bảng chú giải ---------- */
let DIE=null, dieAnim=null, legEl=null, legT=0;
function pipTex(n){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#fffaf0'; g.fillRect(0,0,128,128); g.strokeStyle='#d8cfb8'; g.lineWidth=6; g.strokeRect(3,3,122,122);
  const P=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][n-1];
  g.fillStyle=n===1?'#c9393a':'#3a2a5a'; P.forEach(([a,b])=>{ g.beginPath(); g.arc(64+a*32,64+b*32,n===1?17:12,0,7); g.fill(); }); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
/* mặt hộp three.js: +x,-x,+y,-y,+z,-z mang số 3,4,1,6,2,5 */
const FACE_N=[3,4,1,6,2,5];
const UP_ROT={1:[0,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0],6:[Math.PI,0,0]};
function animDie(t){ if(!dieAnim) return; const a=dieAnim, k=Math.min(1,(t-a.t0)/1300), e=1-Math.pow(1-k,3);
  DIE.position.set(a.x, 0.32+Math.abs(Math.sin(k*Math.PI*2.5))*(1-k)*2.6, a.z-(1-e)*1.5);
  DIE.rotation.set(a.r[0]+(1-e)*9, a.r[1]+(1-e)*7, a.r[2]+(1-e)*5);
  if(k>=1&&!a.done){ a.done=true; if(legEl) legEl.classList.add('done'); clearTimeout(legT); legT=setTimeout(()=>{ if(DIE){ scene.remove(DIE); } if(legEl){ legEl.remove(); legEl=null; } dieAnim=null; },5000); } }
B.dice=function(face,legendHtml){ if(!B.ok) return; B.kick(); const n=face+1;
  if(!DIE){ DIE=new THREE.Mesh(new THREE.BoxGeometry(.64,.64,.64),FACE_N.map(v=>new THREE.MeshStandardMaterial({map:pipTex(v),roughness:.4}))); DIE.castShadow=true; DIE.rotation.order='YXZ'; }
  scene.add(DIE); const r=UP_ROT[n]; const x=cam.port?0:6, z=cam.port?-(BH()/2+1.6):BH()/2+0.8;
  dieAnim={t0:performance.now(),x,z,r:[r[0],(Math.random()-.5)*1.2,r[2]],done:false};
  clearTimeout(legT); if(legEl) legEl.remove(); legEl=document.createElement('div'); legEl.className='d3-leg'; legEl.innerHTML=legendHtml; root.appendChild(legEl); };
B.LAND=LAND; B.LAND_N=LAND_N;
window.DM3D=B; window.dispatchEvent(new Event('dm3d-ready'));
