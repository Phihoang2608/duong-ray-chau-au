/* ===================== LẬT 7 — hình lá bài (tự vẽ bằng SVG, thiết kế riêng) ===================== */
const L7ART=(()=>{
  const COL=['#7d8294','#e8504a','#f28a30','#f2b632','#b4c42e','#5fbf4a','#2fb27e','#22b3c4','#3a8fe0','#5a6be0','#8d5bd6','#c05bc2','#e0559a'];
  const DK  =['#40445a','#8f1f1a','#954a0c','#8a6208','#5f6c10','#2a7418','#126c4a','#0b6471','#144f93','#2a3590','#522a8c','#7a2a7c','#8f1f58'];
  const mix=(h,t,to)=>{ const n=parseInt(h.slice(1),16), T=parseInt((to||'#ffffff').slice(1),16), f=(a,b)=>Math.round(a+(b-a)*t).toString(16).padStart(2,'0');
    return '#'+f(n>>16,T>>16)+f((n>>8)&255,(T>>8)&255)+f(n&255,T&255); };
  const F='font-family="Georgia,\'Times New Roman\',serif" font-weight="bold"';
  const star=(cx,cy,R,r,k)=>{ let p=[]; for(let i=0;i<k*2;i++){ const a=Math.PI*i/k-Math.PI/2, rr=i%2?r:R; p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1)); } return p.join(' '); };
  const spark=(x,y,s,c)=>`<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c||'#fff'}"/>`;
  const wrap=(cls,id,style,inner)=>`<div class="f7c ${cls}" ${id?`data-id="${id}"`:''} ${style?`style="${style}"`:''}><svg viewBox="0 0 100 140" aria-hidden="true">${inner}</svg></div>`;

  /* ----- lá số ----- */
  function numInner(v){ const c=COL[v], d=DK[v], lt=mix(c,.55), pl=mix(c,.88), big=v>=10, fs=big?72:104, y=big?96:106, cnt=v===0?1:v;
    let dots=''; const rows=cnt>6?[6,cnt-6]:[cnt];
    rows.forEach((k,ri)=>{ const yy=rows.length>1?(ri?128:119):124; for(let i=0;i<k;i++){ const x=50+(i-(k-1)/2)*9;
      dots+=v===0?`<circle cx="${x}" cy="${yy}" r="3.2" fill="none" stroke="${d}" stroke-width="1.4"/>`:`<circle cx="${x}" cy="${yy}" r="2.8" fill="${c}" stroke="${d}" stroke-width=".8"/><circle cx="${x-.8}" cy="${yy-.9}" r=".9" fill="#fff" fill-opacity=".8"/>`; } });
    return `<defs><linearGradient id="nb${v}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
      <radialGradient id="np${v}" cx=".5" cy=".45" r=".72"><stop offset="0" stop-color="#fffefb"/><stop offset=".62" stop-color="#fff8e8"/><stop offset="1" stop-color="${pl}"/></radialGradient>
      <linearGradient id="nt${v}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#nb${v})" stroke="${d}" stroke-width="1.6"/>
      <rect x="6" y="6" width="88" height="128" rx="7" fill="url(#np${v})" stroke="#fff" stroke-opacity=".9"/>
      <rect x="10" y="10" width="80" height="120" rx="5" fill="none" stroke="${c}" stroke-opacity=".5"/>
      <polygon points="${star(50,72,40,27,14)}" fill="${c}" fill-opacity=".14"/>
      <circle cx="50" cy="72" r="31" fill="none" stroke="${c}" stroke-opacity=".3" stroke-width="1.4" stroke-dasharray="2 3.2"/>
      <text x="17" y="${big?26:28}" text-anchor="middle" ${F} font-size="${big?17:21}" fill="${d}">${v}</text><text x="83" y="124" text-anchor="middle" ${F} font-size="${big?17:21}" fill="${d}" transform="rotate(180 83 119)">${v}</text>
      <text x="52" y="${y+3}" text-anchor="middle" ${F} font-size="${fs}" fill="${d}" fill-opacity=".35">${v}</text>
      <text x="50" y="${y}" text-anchor="middle" ${F} font-size="${fs}" fill="url(#nt${v})" stroke="${d}" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round">${v}</text>
      <text x="50" y="${y}" text-anchor="middle" ${F} font-size="${fs}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7">${v}</text>
      ${dots}<path d="M6 12Q6 6 12 6H88Q94 6 94 12V52Q50 38 6 58Z" fill="#fff" fill-opacity=".2"/>`; }
  const num=(c,o={})=>wrap('n '+(c.v>=10?'w2 ':'')+(o.cls||''),c.id,'',numInner(c.v));

  /* ----- lá thưởng ----- */
  function modInner(t){ const x2=t==='×2', fs=x2?46:(t.length>2?31:40);
    let rays=''; for(let i=0;i<18;i++){ const a=i*20*Math.PI/180; rays+=`<path d="M50 66L${(50+60*Math.cos(a-.09)).toFixed(1)} ${(66+60*Math.sin(a-.09)).toFixed(1)}L${(50+60*Math.cos(a+.09)).toFixed(1)} ${(66+60*Math.sin(a+.09)).toFixed(1)}Z" fill="#fff" fill-opacity=".34"/>`; }
    return `<defs><linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f6bd2c"/><stop offset="1" stop-color="#a86608"/></linearGradient>
      <radialGradient id="mp" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".65" stop-color="#ffe9a0"/><stop offset="1" stop-color="#f2b933"/></radialGradient>
      <linearGradient id="mc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c9"/><stop offset=".5" stop-color="#f7c53a"/><stop offset="1" stop-color="#c47d0b"/></linearGradient></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#mb)" stroke="#7a4a05" stroke-width="1.6"/>
      <rect x="6" y="6" width="88" height="128" rx="7" fill="url(#mp)" stroke="#fff" stroke-opacity=".85"/><g>${rays}</g>
      <rect x="10" y="10" width="80" height="120" rx="5" fill="none" stroke="#a86608" stroke-opacity=".5"/>
      <circle cx="50" cy="66" r="31" fill="url(#mc)" stroke="#7a4a05" stroke-width="2.2"/><circle cx="50" cy="66" r="25" fill="none" stroke="#8a5606" stroke-width="1.2" stroke-dasharray="1.6 2.4"/>
      <text x="50" y="${66+fs*.34}" text-anchor="middle" ${F} font-size="${fs}" fill="#5a2c00" stroke="#fff3c0" stroke-width="1.4" paint-order="stroke">${t}</text>
      ${spark(20,30,7)}${spark(80,34,5)}${spark(74,100,6)}${spark(24,98,4)}
      <path d="M14 113H86L81 131H19Z" fill="#7a2a05" stroke="#ffe08a" stroke-width="1.2"/><text x="50" y="126" text-anchor="middle" ${F} font-size="11.5" fill="#ffe9a8" letter-spacing="1.2">THƯỞNG</text>
      <path d="M6 12Q6 6 12 6H88Q94 6 94 12V46Q50 34 6 50Z" fill="#fff" fill-opacity=".25"/>`; }
  const modLabel=c=>c.t==='x'?'×2':'+'+c.v;
  const mod=(c,o={})=>wrap('m '+(o.cls||''),c.id,'',modInner(modLabel(c)));

  /* ----- lá hành động ----- */
  const ribbon=(txt,fill,fs,two)=>`<path d="M8 104H92L88 133H12Z" fill="${fill}" stroke="#fff" stroke-width="1.4"/>`+(two?`<text x="50" y="117" text-anchor="middle" ${F} font-size="${fs}" fill="#fff" letter-spacing=".6">${two[0]}</text><text x="50" y="129" text-anchor="middle" ${F} font-size="${fs}" fill="#fff" letter-spacing=".6">${two[1]}</text>`:`<text x="50" y="123" text-anchor="middle" ${F} font-size="${fs}" fill="#fff" letter-spacing=".8">${txt}</text>`);
  function freezeInner(){ let arms=''; for(let i=0;i<6;i++){ const r=i*60;
      arms+=`<g transform="rotate(${r} 50 60)"><path d="M50 60V22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M50 36L42 28M50 36L58 28M50 46L43 40M50 46L57 40" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></g>`; }
    let ice=''; [[8,14],[22,22],[36,12],[50,26],[64,12],[78,22],[92,14]].forEach(([x,h])=>ice+=`<path d="M${x-7} 6L${x+7} 6L${x} ${6+h*1.2}Z" fill="#fff" fill-opacity=".85" stroke="#9ed5ff" stroke-width=".8"/>`);
    return `<defs><linearGradient id="fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2f7ff"/><stop offset=".5" stop-color="#5eaef2"/><stop offset="1" stop-color="#1a47a8"/></linearGradient>
      <radialGradient id="fp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#f4fcff"/><stop offset=".55" stop-color="#9fd8ff"/><stop offset="1" stop-color="#3b82e0"/></radialGradient></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#fb)" stroke="#0f3478" stroke-width="1.6"/><rect x="6" y="6" width="88" height="128" rx="7" fill="url(#fp)" stroke="#fff" stroke-opacity=".9"/>
      ${ice}<g>${arms}</g><circle cx="50" cy="60" r="6.5" fill="#fff" stroke="#6bb7f5"/>${spark(18,66,6)}${spark(84,50,5)}${spark(78,88,4)}${spark(24,40,4)}
      ${ribbon('ĐÓNG BĂNG','#1a47a8',11.5)}`; }
  function flipInner(){ const card=(x,y,rot,fill)=>`<g transform="rotate(${rot} ${x} ${y})"><rect x="${x-14}" y="${y-20}" width="28" height="40" rx="4" fill="${fill}" stroke="#2c0f6e" stroke-width="1.6"/></g>`;
    return `<defs><linearGradient id="lb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6d8ff"/><stop offset=".5" stop-color="#8a5ae8"/><stop offset="1" stop-color="#2f1280"/></linearGradient>
      <radialGradient id="lp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#f6f0ff"/><stop offset=".55" stop-color="#bda3ff"/><stop offset="1" stop-color="#6a3cd0"/></radialGradient></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#lb)" stroke="#220a62" stroke-width="1.6"/><rect x="6" y="6" width="88" height="128" rx="7" fill="url(#lp)" stroke="#fff" stroke-opacity=".9"/>
      <path d="M22 44A30 30 0 0 1 50 22" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M50 22l-9-2 5 8Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M78 76A30 30 0 0 1 50 98" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M50 98l9 2-5-8Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      ${card(36,64,-18,'#d9c6ff')}${card(64,64,18,'#c2a8ff')}${card(50,62,0,'#fff')}
      <text x="50" y="75" text-anchor="middle" ${F} font-size="30" fill="#5a2fd0" stroke="#2c0f6e" stroke-width="1" paint-order="stroke">3</text>
      ${spark(16,28,6)}${spark(86,30,5)}${spark(84,92,5)}${spark(14,86,4)}
      ${ribbon('LẬT BA','#3a1a99',12.5)}`; }
  function secondInner(){
    return `<defs><linearGradient id="sb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0e8"/><stop offset=".5" stop-color="#ee5775"/><stop offset="1" stop-color="#8c1233"/></linearGradient>
      <radialGradient id="sp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff6f8"/><stop offset=".55" stop-color="#ffb3c4"/><stop offset="1" stop-color="#e0486a"/></radialGradient>
      <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8aa3"/><stop offset=".6" stop-color="#e02450"/><stop offset="1" stop-color="#8f1030"/></linearGradient></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#sb)" stroke="#6a0a24" stroke-width="1.6"/><rect x="6" y="6" width="88" height="128" rx="7" fill="url(#sp)" stroke="#fff" stroke-opacity=".9"/>
      <ellipse cx="50" cy="22" rx="17" ry="5" fill="none" stroke="#ffe08a" stroke-width="3"/>
      <path d="M44 66C28 60 12 48 8 34 20 36 34 44 44 56Z" fill="#fff" stroke="#e58aa0" stroke-width="1.2"/><path d="M56 66C72 60 88 48 92 34 80 36 66 44 56 56Z" fill="#fff" stroke="#e58aa0" stroke-width="1.2"/>
      <path d="M44 66C30 66 18 60 12 50 24 50 36 56 44 62Z" fill="#ffe4ea" stroke="#e58aa0" stroke-width="1"/><path d="M56 66C70 66 82 60 88 50 76 50 64 56 56 62Z" fill="#ffe4ea" stroke="#e58aa0" stroke-width="1"/>
      <path d="M50 92C30 78 24 66 24 56 24 46 31 40 39 40c5 0 9 3 11 7 2-4 6-7 11-7 8 0 15 6 15 16 0 10-6 22-26 36Z" fill="url(#sh)" stroke="#6a0a24" stroke-width="2.2"/>
      <path d="M32 52C32 46 36 44 40 45" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
      <text x="50" y="72" text-anchor="middle" ${F} font-size="26" fill="#fff" stroke="#6a0a24" stroke-width="1.6" paint-order="stroke">2</text>
      ${spark(16,92,5)}${spark(86,90,6)}${spark(80,22,4)}${spark(18,24,4)}
      ${ribbon('',"#8c1233",10.5,['CƠ HỘI','THỨ HAI'])}`; }
  const act=(c,o={})=>wrap('a '+c.t+' '+(o.cls||''),c.id,'',c.t==='freeze'?freezeInner():c.t==='flip3'?flipInner():secondInner());

  const card=(c,o)=>c.k==='n'?num(c,o):c.k==='m'?mod(c,o):act(c,o);
  /* mặt sau */
  const back=(o={})=>wrap('back '+(o.cls||''),'','',`<defs><linearGradient id="bb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17a0a8"/><stop offset="1" stop-color="#06343b"/></linearGradient>
      <radialGradient id="bm" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff0b0"/><stop offset=".6" stop-color="#f6bd2c"/><stop offset="1" stop-color="#a86608"/></radialGradient>
      <pattern id="bl" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H12M0 0V12" stroke="#ffd166" stroke-opacity=".28" stroke-width="1"/><circle cx="6" cy="6" r="1.2" fill="#ffd166" fill-opacity=".4"/></pattern></defs>
      <rect x="1" y="1" width="98" height="138" rx="11" fill="url(#bb)" stroke="#ffd166" stroke-width="2.4"/><rect x="7" y="7" width="86" height="126" rx="7" fill="url(#bl)" stroke="#ffd166" stroke-opacity=".8"/>
      <circle cx="50" cy="70" r="30" fill="url(#bm)" stroke="#6b3d00" stroke-width="2.4"/><circle cx="50" cy="70" r="24" fill="none" stroke="#7a4a05" stroke-width="1.2" stroke-dasharray="1.8 2.6"/>
      <text x="50" y="86" text-anchor="middle" ${F} font-size="46" fill="#5a2c00" stroke="#fff3c0" stroke-width="1.4" paint-order="stroke">7</text>${spark(22,28,7,'#ffe9a0')}${spark(80,112,7,'#ffe9a0')}${spark(80,30,4,'#ffe9a0')}${spark(20,110,4,'#ffe9a0')}`);
  /* thu nhỏ cho bảng kết quả */
  const mini=v=>wrap('n sm '+(v>=10?'w2':''),'','',numInner(v));
  const miniMod=t=>wrap('m sm','','',modInner(t));
  return {COL,DK,card,num,mod,act,back,mini,miniMod};
})();
