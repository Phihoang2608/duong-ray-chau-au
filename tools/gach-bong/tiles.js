/* Hình gạch bông của game Nghệ Nhân Gạch Bông: 5 hoa văn tự vẽ. Dùng bởi tools/gach-bong/ve.py để in ra ảnh .webp */
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i*360/n,i)).join('');
const rot=(a,s)=>`<g transform="rotate(${a} 100 100)">${s}</g>`;
const PET=(l,w,fill,extra='')=>`<path d="M100 100C${100-w} ${100-l*.35} ${100-w} ${100-l*.72} 100 ${100-l}C${100+w} ${100-l*.72} ${100+w} ${100-l*.35} 100 100Z" fill="${fill}" ${extra}/>`;
const corner=s=>[0,90,180,270].map(a=>rot(a,s)).join('');
/* PHONG CÁCH TRUNG CỔ: gạch đá góc vuông, bốn cạnh vát đẽo, chỉ vàng khảm, hoa văn khắc gồm các mặt phẳng sáng/tối cắt sắc.
   Mỗi loại một màu và một dáng khác hẳn: hoa 8 cánh, mặt trời, bốn lá giáo, sóng gấp khúc, sao la bàn. */
const P=(pts,f,x='')=>`<path d="M${pts.map(q=>q.join(' ')).join('L')}Z" fill="${f}" ${x}/>`;
/* một cánh hình thoi khắc nổi: nửa trái sáng, nửa phải tối, viền đậm */
const kite=(r0,rm,r1,w,L,D,o,sw=5)=>P([[100,100-r0],[100-w,100-rm],[100,100-r1],[100+w,100-rm]],o,`stroke="${o}" stroke-width="${sw}" stroke-linejoin="miter"`)+P([[100,100-r0],[100-w,100-rm],[100,100-r1]],L)+P([[100,100-r0],[100+w,100-rm],[100,100-r1]],D);
/* viên đá nhiều mặt ở giữa: mỗi mặt một độ sáng theo hướng đèn từ trên trái */
const mix=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t).toString(16).padStart(2,'0')).join('');
const gem=(n,r,L,D,o,off=0)=>{ const q=k=>{ const a=(k*360/n+off-90)*Math.PI/180; return [100+r*Math.cos(a),100+r*Math.sin(a)].map(v=>+v.toFixed(1)); }; let h=P(Array.from({length:n},(_,k)=>q(k)),o,`stroke="${o}" stroke-width="6"`); for(let k=0;k<n;k++){ const m=(k+.5)*360/n+off, t=(1-Math.cos((m+45)*Math.PI/180))/2; h+=P([[100,100],q(k),q(k+1)],mix(L,D,t)); } return h; };
const goc=(o,L,D)=>corner(P([[24,24],[64,24],[24,64]],o)+P([[24,24],[53,24],[38.5,38.5]],L)+P([[24,24],[24,53],[38.5,38.5]],D));
const zig=(y,o=0)=>Array.from({length:9},(_,i)=>[-20+i*30,y+(i%2?-13:13)+o]);
const band=(y,h,f)=>P([...zig(y),...zig(y,h).reverse()],f);
const T=[
 {n:'sen',a:'#ff6fa6',b:'#e8407f',e:'#8f1746',p:'#ffe1ec',q:'#f5aac7', m:()=>goc('#8f1746','#ffd0e0','#f79abd')+R(8,a=>rot(a+22.5,kite(10,50,76,17,'#ffb3cf','#d9336f','#8f1746')))+R(8,a=>rot(a,kite(10,42,66,16,'#ffffff','#f7c6d8','#8f1746')))+gem(8,18,'#fff2a8','#e08a10','#8f1746',22.5), f:c=>R(8,a=>rot(a,P([[100,100],[82,56],[100,28],[118,56]],c)))},
 {n:'nang',a:'#ffcf3a',b:'#f7a815',e:'#8a4700',p:'#fff1c2',q:'#efcd74', m:()=>goc('#8a4700','#fff3bd','#ffdb6b')+R(12,(a,i)=>rot(a,i%2?kite(30,42,64,9,'#ffe27a','#d9620c','#8a4700',4):kite(30,42,78,13,'#ff9436','#c93f06','#8a4700',4)))+gem(12,38,'#fffbe0','#f59a1c','#8a4700',15)+gem(6,18,'#ffb03a','#c93f06','#8a4700'), f:c=>R(12,a=>rot(a,P([[86,58],[100,24],[114,58],[100,100]],c)))},
 {n:'tre',a:'#46cf7d',b:'#1da75a',e:'#07532b',p:'#d6f4e1',q:'#98d9b2', m:()=>R(4,a=>rot(a,kite(8,40,72,13,'#8fe6ac','#12793f','#07532b')))+[45,135,225,315].map(a=>rot(a,kite(6,52,100,27,'#ffffff','#bdebc6','#07532b')+'<path d="M100 84V22" stroke="#1da75a" stroke-width="3"/>')).join('')+gem(4,20,'#fff2a8','#e08a10','#07532b'), f:c=>[45,135,225,315].map(a=>rot(a,P([[100,100],[73,50],[100,6],[127,50]],c))).join('')},
 {n:'song',a:'#45b2ff',b:'#1c86e6',e:'#083f7d',p:'#d8edff',q:'#99ccf2', m:()=>[34,80,126,172].map(y=>band(y-17,34,'#083f7d')+band(y-12,12,'#ffffff')+band(y,12,'#a9d8ff')).join(''), f:c=>[34,80,126,172].map(y=>band(y-11,22,c)).join('')},
 {n:'sao',a:'#8f5cf0',b:'#6433cf',e:'#2c0f73',p:'#e8ddff',q:'#bda5ef', m:()=>goc('#2c0f73','#dccbff','#b190f5')+R(4,a=>rot(a+45,kite(0,24,72,15,'#d9c6ff','#8a5cf0','#2c0f73')))+R(4,a=>rot(a,kite(0,24,80,17,'#ffffff','#cbb4fa','#2c0f73')))+gem(4,15,'#fff2a8','#e08a10','#2c0f73'), f:c=>R(8,(a,i)=>rot(a,P([[100,100],[84,76],[100,i%2?32:20],[116,76]],c)))}];
/* vết mẻ nhỏ ở mép đá, mỗi loại một chỗ khác nhau */
const me=(i,f)=>[[[0,58],[5,63],[4,72],[0,76]],[[128,0],[134,5],[143,4],[148,0]],[[200,120],[195,126],[196,137],[200,142]],[[52,200],[58,195],[70,196],[75,200]]].map((q,k)=>`<g transform="translate(${k%2?(i*17)%40-20:0} ${k%2?0:(i*23)%40-20})">${P(q,f)}</g>`).join('');
/* ghost = ô chưa lát: phẳng, nhạt, chỉ có bóng hình */
function tile(i,ghost){ const t=T[i], id='t'+i; if(ghost) return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="in"><rect x="20" y="20" width="160" height="160"/></clipPath></defs><rect width="200" height="200" fill="${t.p}"/><rect x="11" y="11" width="178" height="178" fill="none" stroke="${t.q}" stroke-width="3" opacity=".7"/><g clip-path="url(#in)" opacity=".6">${t.f(t.q)}</g></svg>`;
 const L=mix(t.a,'#ffffff',.62), l=mix(t.a,'#ffffff',.3), d=mix(t.b,t.e,.42), D=mix(t.b,t.e,.78);
 return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient><clipPath id="in"><rect x="24" y="24" width="152" height="152"/></clipPath>
 <filter id="da" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".085 .11" numOctaves="4" seed="${i+4}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.9 0 0 0 -.92"/></filter><filter id="toi" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".12 .09" numOctaves="4" seed="${i+31}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .1  1.9 0 0 0 -.95"/></filter></defs>
 <rect width="200" height="200" fill="${t.e}"/>${P([[2,2],[198,2],[178,22],[22,22]],L)}${P([[2,2],[22,22],[22,178],[2,198]],l)}${P([[198,2],[198,198],[178,178],[178,22]],d)}${P([[2,198],[22,178],[178,178],[198,198]],D)}
 <rect x="19" y="19" width="162" height="162" fill="${t.e}"/><rect x="21.5" y="21.5" width="157" height="157" fill="#ffd766"/><rect x="25" y="25" width="150" height="150" fill="${t.e}"/><rect x="27" y="27" width="146" height="146" fill="url(#${id}a)"/><g clip-path="url(#in)">${t.m()}</g>
 <rect width="200" height="200" filter="url(#da)" opacity=".3"/><rect width="200" height="200" filter="url(#toi)" opacity=".26"/>${me(i,t.e)}</svg>`; }
/* Ấn Thợ Cả: con dấu son khắc hình cái bay và viên gạch */
const seal=()=>`<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="g" cx=".35" cy=".28" r=".9"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e2a93a"/><stop offset="1" stop-color="#8a5510"/></radialGradient><radialGradient id="r" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e8483a"/><stop offset="1" stop-color="#8c1414"/></radialGradient></defs><circle cx="100" cy="103" r="96" fill="#5a3206"/><circle cx="100" cy="98" r="95" fill="url(#g)"/><circle cx="100" cy="98" r="74" fill="#6d0e0e"/><circle cx="100" cy="99" r="71" fill="url(#r)"/>${R(24,a=>`<circle cx="100" cy="14" r="4" fill="#7a4a0c" transform="rotate(${a} 100 98)"/>`)}
 <path d="M100 44L138 100Q100 122 62 100Z" fill="#ffe7ae" stroke="#6d0e0e" stroke-width="3"/><path d="M100 44L100 110Q80 110 62 100Z" fill="#fff8e2"/><path d="M100 108v14" stroke="#ffe7ae" stroke-width="8"/><rect x="89" y="120" width="22" height="40" rx="10" fill="#ffcf6b" stroke="#6d0e0e" stroke-width="3"/></svg>`;
/* đĩa tròn trơn: một mặt sáng, một viền mảnh, không hoa văn để mắt chỉ nhìn vào gạch */
const tray=()=>`<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"><circle cx="200" cy="200" r="198" fill="#b98d4a"/><circle cx="200" cy="200" r="188" fill="#f3ead6"/></svg>`;
if(typeof window!=='undefined') Object.assign(window,{GBART:{tile,seal,tray,T}});
