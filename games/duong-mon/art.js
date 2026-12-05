/* THIÊN NHIÊN GỌI MỜI — hình vẽ (SVG tự vẽ, phong cách tranh cổ động du lịch) */
const DMART=(()=>{
  let UID=0; const uid=()=>'d'+(UID++).toString(36);
  const rnd=seed=>{ let s=seed*9301+49297; return ()=>{ s=(s*9301+49297)%233280; return s/233280; }; };
  /* ---------- token ---------- */
  const TCOL={F:'#5a9e3f',M:'#e0612c',S:'#f7b52a',W:'#1fb3d1',A:'#7a5ac0',P:'#fffaf0'};
  /* Token phẳng: chính hình dạng là token (không có nền tròn), viền sáng + bóng nhẹ */
  const SHAPE={
    F:'M0 -13.5 L6 -6 H3.5 L8.5 0 H5 L11 7 H2 V12.5 H-2 V7 H-11 L-5 0 H-8.5 L-3.5 -6 H-6 Z',
    M:'M-13 11 L-6.5 -2 L-4 1.5 L1 -12.5 L5 -5 L7 -7.5 L13 11 Z',
    S:'',
    W:'M0 -13.5 C4.5 -6.5 9.5 -1 9.5 4 A9.5 9.5 0 0 1 -9.5 4 C-9.5 -1 -4.5 -6.5 0 -13.5 Z',
    A:'M-12.5 -1 C-12.5 -7 -7 -9.5 -1 -9.5 C2 -9.5 3.5 -9 5 -8 C6.5 -10.5 9.5 -11 11.5 -9.5 C13 -8.3 13 -5.5 12.6 -3 C12.2 0 12.6 3 13.2 5.5 C13.5 7 12.8 8.3 11.5 8 C10.6 7.8 10.6 6.8 11 6 C10.2 3.6 9.6 1.5 8.8 0 L8 1 L8 11 L5.4 11 L5 5 L-4.5 5 L-5 11 L-7.6 11 L-8 4.4 C-9.5 4 -10.6 3 -11.3 2 L-12.8 4.5 L-13.5 4 L-12.2 0.8 C-12.4 0.2 -12.5 -0.4 -12.5 -1 Z'};
  function sunPath(){ let d=''; for(let i=0;i<16;i++){ const r=i%2?7.6:13.2, a=Math.PI*2*i/16-Math.PI/2; d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)+' '; } return d+'Z'; }
  SHAPE.S=sunPath();
  const DETAIL={
    F:'', M:'<path d="M1 -12.5 L-1.6 -7.2 L0.6 -8 L1.6 -6.4 L3 -8.8 Z" fill="#fff" opacity=".85"/>',
    S:'<circle r="5.2" fill="#ffe089"/>', W:'<path d="M-4.5 3 A5 5 0 0 0 0 8.4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/>',
    A:'<path d="M5 -7.5 C2.5 -7 1.6 -3.6 2.6 -1 C3.6 1.2 6.4 1.2 7.6 -0.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/><circle cx="10.2" cy="-6.2" r="1" fill="#2a1d40"/><path d="M12.2 -2.4 L14.2 -1.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>'};
  const ICON={P:'<rect x="-10" y="-12" width="20" height="24" rx="1.6" fill="#fffaf0" stroke="#c9b894" stroke-width="1"/><rect x="-8" y="-10" width="16" height="15" fill="#f3a04a"/><rect x="-8" y="-10" width="16" height="6" fill="#e0612c"/><circle cx="3" cy="-3" r="3.2" fill="#ffe089"/><path d="M-8 5 L-3 -2 L0 1.5 L2.5 -0.5 L8 5 Z" fill="#6b3f2a"/><path d="M-3 -2 L-4.4 0 L-2.6 -0.6 Z" fill="#fff"/>'};
  function tok(k,s){ s=s||26;
    if(k==='P'||!SHAPE[k]) return `<svg class="tk" width="${s}" height="${s}" viewBox="-14 -14 28 28">${ICON.P}</svg>`;
    return `<svg class="tk" width="${s}" height="${s}" viewBox="-14.5 -14.5 29 29" style="filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.3))"><path d="${SHAPE[k]}" fill="${TCOL[k]}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>${DETAIL[k]||''}</svg>`; }
  function tent(s,col){ s=s||30; col=col||'#f5b62a'; const dk=shade(col,-34), lt=shade(col,22);
    return `<svg class="tent" width="${s}" height="${Math.round(s*.82)}" viewBox="0 0 44 36" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))"><path d="M22 2 L22 5" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round"/><path d="M22 3 L26 4.5 L22 6 Z" fill="#e8483a"/><path d="M22 5 L41 33 H3 Z" fill="${col}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 5 L41 33 H22 Z" fill="${dk}" opacity=".35"/><path d="M22 5 L12 33" stroke="${lt}" stroke-width="1.4" opacity=".8"/><path d="M22 14 L16 33 H28 Z" fill="#3a2a1c"/><path d="M22 14 L16 33 H19.5 Z" fill="${lt}"/><path d="M1 33.5 H43" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round"/><path d="M3 33 L0.5 35.5 M41 33 L43.5 35.5" stroke="#6b4a2a" stroke-width="1.4" stroke-linecap="round"/></svg>`; }
  function camera(s){ s=s||30; return `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><rect x="3" y="9" width="26" height="18" rx="4" fill="#3a3f52"/><rect x="10" y="5" width="9" height="6" rx="2" fill="#3a3f52"/><circle cx="16" cy="18" r="7" fill="#9fd3f5" stroke="#cfd6e6" stroke-width="2.5"/><circle cx="14" cy="16" r="2" fill="#fff" opacity=".8"/><rect x="23" y="12" width="4" height="2.4" rx="1" fill="#ffd24a"/></svg>`; }
  function firstMark(s){ s=s||30; return `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f5d3a" stroke="#e8c36a" stroke-width="2.5"/><path d="M16 5 L19 16 L16 27 L13 16 Z" fill="#e8c36a"/><path d="M16 5 L19 16 L13 16 Z" fill="#fff3c9"/><circle cx="16" cy="16" r="2" fill="#2f5d3a"/></svg>`; }
  function hiker(col,s,dim){ s=s||26; const dk=shade(col,-40);
    return `<svg class="hk" width="${s}" height="${Math.round(s*1.2)}" viewBox="0 0 30 36" style="${dim?'opacity:.45;':''}filter:drop-shadow(0 1.5px 1.5px rgba(0,0,0,.3))"><path d="M15 1.5 a5.2 5.2 0 0 1 5.2 5.2 a5.2 5.2 0 0 1 -2 4.1 L22.5 12 Q25.5 13 25.5 16.5 L25.5 25 L22 25 L22.5 34 L16.8 34 L15 26 L13.2 34 L7.5 34 L8 25 L5 24.5 L5.5 15 Q6.5 12 11.8 10.8 a5.2 5.2 0 0 1 -2 -4.1 A5.2 5.2 0 0 1 15 1.5 Z" fill="${col}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 6 Q15 2.5 19 6" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M12 14 L12 22 M18 14 L18 22 M11 22 H19" stroke="${dk}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M27.5 13 L26.5 34" stroke="${dk}" stroke-width="1.6" stroke-linecap="round"/></svg>`; }
  function fire(lit,s){ s=s||24; const c=lit?'#e0612c':'#b9b2a6';
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))"><path d="M12 1.5 Q13.5 1.5 14.4 3 L22.3 17.8 Q23.4 20.6 20.4 21.6 Q12 23.4 3.6 21.6 Q.6 20.6 1.7 17.8 L9.6 3 Q10.5 1.5 12 1.5 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/>${lit?'<path d="M12 6.5 C14 9 15.6 10.6 15 13.4 A3.2 3.2 0 0 1 9 13.4 C8.6 11.6 10.2 10.6 10.6 8.6 C11.4 10 12 10.4 12 6.5 Z" fill="#fff"/>':''}<path d="M6.5 18.6 L17.5 15.6 M6.5 15.6 L17.5 18.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`; }
  function shade(hex,p){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(v+(p/100)*255))); return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1); }

  /* ---------- tranh vườn (poster) ---------- */
  const SKY=[['#ffd8a8','#ff9e7a','#7d6bb0'],['#bfe3f7','#e8f4fb','#fff6e0'],['#ffe6b3','#ffc1a1','#f28c8c'],['#1f2a5a','#4a4f8f','#f2a37a'],['#cfe8d8','#f1f6e6','#fff1d0']];
  function hills(y,amp,col,r,n){ let d=`M0 ${y}`; const k=n||4; for(let i=0;i<=k;i++){ const x=i*140/k, yy=y-amp*(0.4+r()*0.6); d+=` Q ${x-70/k} ${yy} ${x} ${y-amp*0.3*r()}`; } return `<path d="${d} L140 150 L0 150 Z" fill="${col}"/>`; }
  function peaks(base,h,col,snow,r,n){ let s=''; for(let i=0;i<n;i++){ const cx=10+r()*120, w=30+r()*40, hh=h*(0.6+r()*0.5); s+=`<path d="M${cx-w} ${base} L${cx} ${base-hh} L${cx+w} ${base} Z" fill="${col}"/>`; if(snow) s+=`<path d="M${cx} ${base-hh} L${cx-w*0.22} ${base-hh*0.78} L${cx-w*0.05} ${base-hh*0.82} L${cx+w*0.08} ${base-hh*0.75} L${cx+w*0.22} ${base-hh*0.78} Z" fill="#fffaf0"/>`; } return s; }
  function pines(base,n,col,r,sz){ let s=''; for(let i=0;i<n;i++){ const x=r()*140, h=(sz||16)*(0.7+r()*0.6), y=base+r()*10; s+=`<path d="M${x} ${y-h} L${x+h*0.35} ${y} L${x-h*0.35} ${y} Z" fill="${col}"/>`; } return s; }
  function karst(base,col,r,n){ let s=''; for(let i=0;i<n;i++){ const x=r()*140, w=10+r()*14, h=30+r()*45; s+=`<path d="M${x-w} ${base} C${x-w} ${base-h*0.7} ${x-w*0.6} ${base-h} ${x} ${base-h} C${x+w*0.6} ${base-h} ${x+w} ${base-h*0.6} ${x+w} ${base} Z" fill="${col}"/>`; } return s; }
  function scene(p){ const r=rnd(p.id+7), sky=SKY[p.id%SKY.length], g=uid(); const sunY=30+r()*30, sunX=25+r()*90, night=p.id%SKY.length===3;
    let s=`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[2]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs><rect width="140" height="150" fill="url(#${g})"/>`;
    s+=`<circle cx="${sunX}" cy="${sunY}" r="${night?9:14}" fill="${night?'#fff3c9':'#fff2c2'}" opacity=".95"/>`; if(night) for(let i=0;i<14;i++) s+=`<circle cx="${r()*140}" cy="${r()*60}" r="${0.6+r()}" fill="#fff" opacity=".8"/>`;
    const sc=p.scene;
    if(sc==='peak'){ s+=peaks(118,85,'#8b7fb5',true,r,2)+peaks(126,60,'#5d5a8f',true,r,2)+hills(150,26,'#3f5b4c',r,3)+pines(140,8,'#2c4436',r,14); }
    else if(sc==='forest'){ s+=hills(110,30,'#8fbf7a',r,3)+pines(108,10,'#5f9a5a',r,18)+hills(130,25,'#4f8a4a',r,4)+pines(132,14,'#2e5e33',r,24)+hills(150,10,'#24452a',r,5); }
    else if(sc==='sea'){ s+=karst(112,'#7f9bb8',r,5)+`<rect y="110" width="140" height="40" fill="#3f86b8"/>`+karst(118,'#4f6d8a',r,3)+`<path d="M0 124 Q35 120 70 124 T140 124 L140 150 L0 150 Z" fill="#2e6e9e"/>`+[0,1,2].map(i=>`<path d="M${10+i*40+r()*20} ${130+i*5} q8 -2 16 0" stroke="#bfe3f7" stroke-width="1.5" fill="none"/>`).join('')+`<path d="M${60+r()*40} 128 l10 0 l-2 4 l-8 0 z M${65+r()*30} 128 l0 -12 l7 10 z" fill="#c25a1f"/>`; }
    else if(sc==='cave'){ s+=karst(120,'#6f8f7a',r,6)+`<path d="M30 150 L30 95 Q70 55 110 95 L110 150 Z" fill="#2c3a33"/><path d="M45 150 Q70 85 95 150 Z" fill="#0f1714"/><path d="M50 150 Q70 120 90 150 Z" fill="#3f86b8" opacity=".9"/>`+pines(96,6,'#3f6a4a',r,12); }
    else if(p.name.indexOf('Tháp Rùa')===0){ s+=`<path d="M0 92 Q30 84 60 90 T140 88 L140 104 L0 104 Z" fill="#4f8a55"/>`+[8,26,112,130].map(x=>`<circle cx="${x}" cy="${86+r()*4}" r="${9+r()*4}" fill="#2f6b3a"/>`).join('')+`<rect y="102" width="140" height="48" fill="#4f9a8a"/>`+[0,1,2,3,4].map(i=>`<path d="M${r()*120} ${112+i*7} q6 -2 12 0" stroke="#cfeee6" stroke-width="1.2" fill="none"/>`).join('')+`<ellipse cx="70" cy="118" rx="22" ry="5" fill="#3f6b3a"/><circle cx="58" cy="112" r="6" fill="#3f7a3a"/><circle cx="84" cy="113" r="5" fill="#3f7a3a"/><rect x="61" y="96" width="18" height="20" fill="#e8dcc2"/><rect x="63" y="84" width="14" height="13" fill="#e8dcc2"/><rect x="65.5" y="74" width="9" height="11" fill="#e8dcc2"/><path d="M59 96 L81 96 L79 93 L61 93 Z M61 84 L79 84 L77 81 L63 81 Z M64 74 L76 74 L74 71 L66 71 Z" fill="#8a5a3a"/><path d="M68 71 L70 64 L72 71 Z" fill="#8a5a3a"/><path d="M64 116 v-7 a3 3 0 0 1 6 0 v7 M71 116 v-7 a3 3 0 0 1 6 0 v7 M66 92 v-5 a2 2 0 0 1 4 0 v5 M71 92 v-5 a2 2 0 0 1 4 0 v5" fill="#6a5a4a"/><path d="M50 130 L90 130" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M60 122 L80 122 L78 140 L62 140 Z" fill="#e8dcc2" opacity=".25"/>`; }
    else if(sc==='lake'){ s+=peaks(108,55,'#6b7fa8',false,r,3)+hills(112,18,'#4f7a5a',r,4)+`<rect y="112" width="140" height="38" fill="#5fa8d8"/>`+`<path d="M0 112 L140 112" stroke="#d8eef9" stroke-width="1.5"/>`+[0,1,2,3].map(()=>`<path d="M${r()*120} ${120+r()*25} h${8+r()*14}" stroke="#d8eef9" stroke-width="1.2"/>`).join('')+pines(116,5,'#2e5e33',r,14); }
    else if(sc==='wetland'){ s+=hills(112,10,'#9cc27a',r,5)+`<rect y="112" width="140" height="38" fill="#7fb7c8"/>`+[0,1,2].map(i=>`<rect y="${120+i*9}" width="140" height="4" fill="#9cc27a" opacity=".85"/>`).join('')+[...Array(14)].map(()=>{ const x=r()*140, y=150-r()*10; return `<path d="M${x} ${y} l${-2+r()*4} -14" stroke="#4f7a3a" stroke-width="1.4"/>`; }).join('')+[0,1,2].map(()=>{ const x=20+r()*100, y=25+r()*30; return `<path d="M${x-5} ${y} q2.5 -3 5 0 q2.5 -3 5 0" stroke="#2c2c3a" stroke-width="1.3" fill="none"/>`; }).join(''); }
    else if(sc==='dry'){ s+=hills(118,14,'#d9b26a',r,3)+hills(150,24,'#c2933f',r,4)+[0,1,2].map(()=>{ const x=15+r()*110, y=110+r()*20; return `<path d="M${x} ${y} l0 -14" stroke="#5a3d22" stroke-width="2"/><ellipse cx="${x}" cy="${y-16}" rx="12" ry="4" fill="#5f7a3a"/>`; }).join(''); }
    else if(sc==='dune'){ s+=`<path d="M0 110 Q40 85 80 108 T140 100 L140 150 L0 150 Z" fill="#f2c27a"/><path d="M0 128 Q50 105 100 128 T140 124 L140 150 L0 150 Z" fill="#e8a04f"/><path d="M0 142 Q60 125 140 142 L140 150 L0 150 Z" fill="#d07f35"/>`; }
    else if(sc==='falls'){ s+=hills(105,30,'#5f8f5a',r,3)+`<path d="M38 150 L48 70 L92 70 L102 150 Z" fill="#3f6a4a"/><path d="M52 70 L88 70 L94 150 L46 150 Z" fill="#e8f6ff"/>`+[0,1,2,3,4].map(i=>`<path d="M${56+i*7} 74 L${54+i*8} 146" stroke="#9fd3f5" stroke-width="1.5"/>`).join('')+`<ellipse cx="70" cy="148" rx="40" ry="6" fill="#fff" opacity=".8"/>`; }
    else if(sc==='terrace'){ s+=peaks(95,40,'#7a93a8',false,r,2); const cols=['#c9d96a','#a8c94f','#8fb83f','#d8c45a','#b8c94a','#9ab84a']; for(let i=0;i<6;i++){ const y=92+i*10; s+=`<path d="M0 ${y+8} Q70 ${y-6} 140 ${y+6} L140 150 L0 150 Z" fill="${cols[i]}" stroke="#6f8a35" stroke-width=".8"/>`; } }
    return s; }
  /* tranh thẻ phong cảnh vẽ lại từ cảnh thật (assets/parks/<id>.webp); thẻ chưa có tranh dùng hình vẽ bằng code */
    function parkCard(pid,o){ o=o||{}; const p=DM_PARKS[pid]; const cost=[]; DM_TOK.forEach(k=>{ for(let i=0;i<p.c[k];i++) cost.push(k); });
    return `<div class="pk ${o.cls||''}" ${o.attr||''} title="${p.name}: ${p.pts} điểm · Giá: ${Object.entries(p.c).filter(([k,v])=>v).map(([k,v])=>v+' '+DM_TN[k]).join(', ')}${p.ia?' · Khi mua: '+DM_IA_TXT(p.ia):''}">${p.art?`<img class="pk-art" src="assets/parks/v${pid}.webp?v=5" alt="${p.name}" loading="lazy" decoding="async">`:`<svg class="pk-art" viewBox="0 0 140 150" preserveAspectRatio="xMidYMid slice">${scene(p)}</svg>`}
      <div class="pk-pt">${p.pts}</div>${o.rain?`<div class="pk-rain">${tok('W',20)}</div>`:''}
      <div class="pk-nm">${p.name}</div><div class="pk-cost">${cost.map(k=>tok(k,o.small?15:19)).join('')}</div>${p.ia?`<div class="pk-ia" title="Hành động tức thì khi mua: ${DM_IA_TXT(p.ia)}">${bolt(13)}${iaIcon(p.ia,o.small?14:17)}</div>`:''}${o.foot||''}</div>`; }
  function cardBack(label,n){ const id=uid(); return `<div class="pk back"><svg class="bk-bg" viewBox="0 0 140 220" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff0e4"/><stop offset=".45" stop-color="#5fc8b4"/><stop offset="1" stop-color="#2a9a8e"/></linearGradient></defs><rect width="140" height="220" fill="url(#${id})"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M-10 ${30+i*24} C30 ${18+i*24} 60 ${44+i*24} 150 ${26+i*24}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/>`).join('')}<circle cx="112" cy="34" r="12" fill="#fff6d0" opacity=".9"/><path d="M0 150 L38 96 L58 122 L82 84 L140 150 Z" fill="#1f7f78" opacity=".85"/><path d="M38 96 L46 108 L40 106 L34 112 Z M82 84 L92 100 L84 97 L76 104 Z" fill="#fff"/><path d="M0 170 Q35 140 70 160 T140 150 L140 220 L0 220 Z" fill="#17665f"/>${[12,30,108,126].map(x=>`<path d="M${x} 192 l7 -22 l7 22 Z" fill="#0f4f49"/>`).join('')}<rect x="6" y="6" width="128" height="208" rx="9" fill="none" stroke="#fffbe8" stroke-width="2.5"/></svg><div class="bk-in"><svg viewBox="0 0 60 60" width="40" height="40"><circle cx="30" cy="30" r="27" fill="#fffbe8"/><path d="M12 42 L26 20 L32 30 L38 24 L48 42 Z" fill="#2a9a8e"/><circle cx="40" cy="18" r="4" fill="#f2b53a"/></svg>${label?`<b>${label}</b>`:''}</div></div>`; }

  function gearBack(n){ return `<div class="pk back gback"><svg class="bk-bg" viewBox="0 0 140 220" preserveAspectRatio="xMidYMid slice">
    <rect width="140" height="220" fill="#e9dcbc"/><rect x="6" y="6" width="128" height="208" rx="12" fill="#5a7a3a"/><rect x="12" y="12" width="116" height="196" rx="9" fill="none" stroke="#f3e6c4" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="70" cy="104" r="44" fill="#fffbe8" stroke="#e9dcbc" stroke-width="3"/><g transform="translate(70 104) scale(2.2) translate(-17 -16)">${BOOT}</g></svg>
    </div>`; }
  /* ---------- điểm dừng trên đường mòn ---------- */
  const SITE_ICON={dau:'<path d="M6 28 L16 8 L26 28 Z" fill="#fff"/><rect x="14" y="20" width="4" height="8" fill="#2f5d3a"/>',cuoi:'<path d="M3 28 Q3 11 16 6 Q29 11 29 28 Z" fill="#ffcf5a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 28 V20 Q11 15 16 14 Q21 15 21 20 V28 M11 21.5 H21" fill="none" stroke="#8a4a2a" stroke-width="2"/>',
    rung:null,nui:null,thunglung:null,bien:null,thac:null,ngam:'<circle cx="16" cy="18" r="8" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="16" cy="18" r="3" fill="#fff"/><rect x="10" y="7" width="12" height="5" rx="2" fill="#fff"/>',
    hoangda:null,nhanghi:'<path d="M4 16 L16 6 L28 16 V28 H4 Z" fill="#fff"/><rect x="13" y="19" width="6" height="9" fill="#8a5a33"/>',quansat:'<path d="M10 28 L13 10 H19 L22 28 M12 18 H20" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M8 10 L16 4 L24 10 Z" fill="#fff"/>',song:'<path d="M4 12 q6 -5 12 0 t12 0 M4 20 q6 -5 12 0 t12 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>'};
  const SITE_COL={dongvat:'#7a5ac0',xucxac:'#7a5ab0',cho:'#c76a2a',tram:'#2f5d3a',dau:'#3d6b4a',cuoi:'#8a4a2a',rung:'#3f7a45',nui:'#6d6b7a',thunglung:'#d89a1f',bien:'#2f7dc4',thac:'#3a9a9a',ngam:'#7a5ab0',hoangda:'#c25a1f',nhanghi:'#a0522d',quansat:'#5a6f8a',song:'#2a8aa8'};
  const SITE_TOK={rung:['F'],nui:['M'],thunglung:['S','S'],bien:['W','W']};
  function site(k,o){ o=o||{}; const ic=SITE_ICON[k]; const toks=SITE_TOK[k];
    const icon=toks?`<span class="st-tk">${toks.map(x=>tok(x,22)).join('')}</span>`:`<svg width="30" height="30" viewBox="0 0 32 32">${ic}</svg>`;
    return `<div class="st ${o.cls||''}" ${o.attr||''} style="--sc:${SITE_COL[k]}"><div class="st-ic">${icon}</div><div class="st-nm">${k==='dau'?'Đầu đường':k==='cuoi'?'Cuối đường':DM_SITE_N[k]}</div>${o.wx?`<div class="st-wx">${tok(o.wx,24)}</div>`:''}<div class="st-hk">${o.hk||''}</div>${o.adv?'<span class="st-adv">NÂNG CAO</span>':''}</div>`; }

  /* ---------- thẻ nhỏ ---------- */
  const GEAR_IC={disc:'<path d="M5 8 L13 5 L19 8 L27 5 V24 L19 27 L13 24 L5 27 Z" fill="#fff"/><path d="M13 5 V24 M19 8 V27" stroke="#c9b894" stroke-width="1.4"/>',sub:'<path d="M6 12 H24 L20 8 M26 20 H8 L12 24" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    site:'<path d="M16 4 C22 4 25 9 25 13 C25 19 16 28 16 28 C16 28 7 19 7 13 C7 9 10 4 16 4 Z" fill="#fff"/><circle cx="16" cy="13" r="3.5" fill="#6b8f4a"/>',photo:'<rect x="4" y="10" width="24" height="16" rx="3" fill="#fff"/><circle cx="16" cy="18" r="5" fill="#6b8f4a"/><rect x="11" y="6" width="9" height="5" rx="1.5" fill="#fff"/>',
    end:'<path d="M9 6 V27 M9 7 H23 L19 12 L23 17 H9" stroke="#fff" stroke-width="2.6" fill="none"/>',inst:'<rect x="6" y="12" width="20" height="15" rx="2" fill="#fff"/><path d="M4 12 H28 V8 H4 Z M16 8 V27" fill="#fff" stroke="#6b8f4a" stroke-width="1.6"/>',
    resv:'<rect x="7" y="4" width="18" height="24" rx="2" fill="#fff"/><path d="M11 10 H21 M11 15 H21 M11 20 H17" stroke="#6b8f4a" stroke-width="1.8"/>',fill:'<path d="M11 4 H21 V9 L24 13 V27 H8 V13 L11 9 Z" fill="#fff"/><rect x="10" y="16" width="12" height="8" fill="#5fb2ea"/>'};
  /* hình minh họa chức năng đồ dùng: đủ số token, không dùng số */
  function gearVis(g){ const ar='<i class="gv-ar"><svg width="10" height="12" viewBox="0 0 12 14"><path d="M1 1 L11 7 L1 13Z" fill="#2e2a26"/></svg></i>', rep=(k,n,s)=>Array.from({length:n},()=>tok(k,s||22)).join('');
    const site=s=>`<span class="gv-site" style="--sc:${SITE_COL[s]||'#6b8f4a'}">${stopBadge(s)}</span>`;
    switch(g.k){
      case 'disc': return `${pkX()}<span class="gv-minus">−</span>${tok(g.x,22)}`;
      case 'resv': return `<span class="gv-res">${resIcon(18)}</span><span class="gv-minus">−</span>${pent(1,20)}`;
      case 'sub': return `${tok(g.y,22)}<span class="gv-eq">=</span>${tok(g.x,22)}`;
      case 'site': return `${site(g.s)}${ar}${tok(g.x,22)}`;
      case 'photo': return `${tok('P',22)}${ar}${tok(g.x,22)}`;
      case 'end': return `${tent(22)}${ar}${tok(g.x,22)}`;
      case 'inst': return Object.entries(g.g).map(([k,v])=>rep(k,v,22)).join('');
    } return ''; }
  function gear(gid,o){ o=o||{}; const g=DM_GEAR[gid]; const c=o.cost!=null?o.cost:g.cost;
    return `<div class="gc gk-${g.k} ${o.cls||''}" ${o.attr||''} title="${g.name}: ${DM_GEAR_TXT(g)}"><div class="gc-art" style="background-image:url(assets/gear/g${gid}.webp?v=1)">${o.nocost?'':`<span class="gc-cost">${c?Array.from({length:c},()=>tok('S',20)).join(''):'<b>0</b>'}</span>`}</div><div class="gc-nm">${g.name}</div><div class="gc-vis">${gearVis(g)}</div><div class="gc-tx">${DM_GEAR_TXT(g)}</div>${o.foot||''}</div>`; }
  function bolt(s){ return `<svg width="${s}" height="${s}" viewBox="0 0 16 16"><path d="M9.5 1 L3 9 H7.5 L6 15 L13 6.5 H8.5 Z" fill="#f7b52a" stroke="#7a4a1a" stroke-width="1"/></svg>`; }
  function iaIcon(ia,s){ if(ia.g) return Object.entries(ia.g).map(([k,v])=>Array.from({length:v},()=>tok(k,s)).join('')).join(''); if(ia.can) return canSmall(s); if(ia.die) return die(s,5); if(ia.bug) return bug(s); return ''; }
  /* bọ rùa nhiếp ảnh (huy hiệu chụp thêm ảnh) */
  function bug(s,dim){ s=s||26; return `<svg class="bug" width="${s}" height="${s}" viewBox="0 0 32 32" style="${dim?'opacity:.4;':''}filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))"><circle cx="16" cy="9" r="5" fill="#2b2b2b"/><path d="M13 5 L10 1.5 M19 5 L22 1.5" stroke="#2b2b2b" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="16" cy="19" rx="11" ry="11" fill="#e0453a" stroke="#fff" stroke-width="1.6"/><path d="M16 8.5 V30" stroke="#2b2b2b" stroke-width="1.6"/><circle cx="10.5" cy="16" r="2.2" fill="#2b2b2b"/><circle cx="21.5" cy="16" r="2.2" fill="#2b2b2b"/><circle cx="11.5" cy="23.5" r="1.9" fill="#2b2b2b"/><circle cx="20.5" cy="23.5" r="1.9" fill="#2b2b2b"/><circle cx="13" cy="11" r="1" fill="#fff"/><circle cx="19" cy="11" r="1" fill="#fff"/></svg>`; }
  function badge(s){ s=s||34; return `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#c9553a" stroke="#fff" stroke-width="2"/><circle cx="20" cy="20" r="13.5" fill="#6b6f7a"/>${[0,1,2,3,4,5].map(i=>`<path d="M20 20 L${20+13*Math.cos(i*Math.PI/3)} ${20+13*Math.sin(i*Math.PI/3)} A13 13 0 0 1 ${20+13*Math.cos(i*Math.PI/3+0.8)} ${20+13*Math.sin(i*Math.PI/3+0.8)} Z" fill="${i%2?'#868a94':'#5a5e68'}"/>`).join('')}<g transform="translate(10 10) scale(.62)">${bug(32).replace(/<\/?svg[^>]*>/g,'')}</g></svg>`; }
  function canReward(c){
    if(c.x==='wild') return `${pent(1,22)}<span class="cr-ar">&#8594;</span>${tok('A',24)}`;
    if(c.ph) return `${pent(1,22)}<span class="cr-ar">&#8594;</span>${tok('P',24)}`;
    if(c.die) return die(32,5);
    const e=Object.entries(c.g), n=e.reduce((s,[,v])=>s+v,0), s=n===1?34:n===2?25:19;
    return e.map(([k,v])=>Array.from({length:v},()=>tok(k,s)).join('')).join(''); }
  function canTok(cid,o){ o=o||{}; const c=DM_CANS[cid]; return `<div class="ct ${o.cls||''}" ${o.attr||''} title="${DM_CAN_TXT(c)}"><span class="ct-r">${canReward(c)}</span></div>`; }
  function canteen(cid,filled,o){ return canTok(cid,o); }
  /* 1 hàng bình nước: ô – giọt nước – ô */
  function canRow(row,used,o){ o=o||{}; return `<div class="crow ${used?'used':''} ${o.cls||''}" ${o.attr||''}>${row[0]!=null?canTok(row[0]):o.pick!=null?`<button type="button" class="ct empty pickslot" data-place="${o.pick}_0" title="Đặt vào đây"></button>`:'<div class="ct empty"></div>'}<span class="cw">${used?tok('W',22):`<svg width="22" height="22" viewBox="-14.5 -14.5 29 29"><path d="M0 -13.5 C4.5 -6.5 9.5 -1 9.5 4 A9.5 9.5 0 0 1 -9.5 4 C-9.5 -1 -4.5 -6.5 0 -13.5 Z" fill="none" stroke="#7ab8c8" stroke-width="2" stroke-dasharray="3 3"/></svg>`}</span>${row[1]!=null?canTok(row[1]):o.pick!=null?`<button type="button" class="ct empty pickslot" data-place="${o.pick}_1" title="Đặt vào đây"></button>`:'<div class="ct empty"></div>'}</div>`; }
  const SEA_COL=['#e98aa8','#5aa04a','#e8a33a'];
  /* thẻ mùa kiểu Parks: nền tranh phong cảnh theo mùa, tên trên dải ruy băng, luật bằng biểu tượng */
  const SEA_BG=[['#fde3ea','#f3a9bf','#e98aa8'],['#e2f4d2','#9fd27f','#5aa04a'],['#fdecc8','#f4b860','#e08a2a']];
  function seaArt(s){ const c=SEA_BG[s]; let m='';
    if(s===0) for(let i=0;i<7;i++){ const x=14+i*24, y=12+(i%3)*7; m+=`<g transform="translate(${x} ${y})" opacity=".9">${[0,72,144,216,288].map(r=>`<ellipse rx="2.6" ry="4.2" cy="-3.6" fill="#fff" transform="rotate(${r})"/>`).join('')}<circle r="1.8" fill="#f2c43a"/></g>`; }
    if(s===1) m=`<circle cx="150" cy="16" r="11" fill="#ffd54a"/><g stroke="#ffd54a" stroke-width="2.4" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(r=>`<line x1="150" y1="0" x2="150" y2="3" transform="rotate(${r} 150 16)"/>`).join('')}</g>`;
    if(s===2) for(let i=0;i<8;i++){ const x=10+i*22, y=10+((i*5)%4)*6; m+=`<path d="M${x} ${y} q5 -6 10 0 q-5 6 -10 0z" fill="${['#c9552a','#e8a33a','#a8461f'][i%3]}" transform="rotate(${i*40} ${x+5} ${y})"/>`; }
    return `<svg class="st-art" viewBox="0 0 180 70" preserveAspectRatio="xMidYMid slice"><rect width="180" height="70" fill="${c[0]}"/>${m}<path d="M0 52 Q30 30 62 44 T120 36 T180 42 V70 H0Z" fill="${c[1]}"/><path d="M0 60 Q40 46 90 56 T180 52 V70 H0Z" fill="${c[2]}"/></svg>`; }
  function seasonTile(sid,o){ o=o||{}; const se=DM_SEAS[sid];
    const rew=se.s<2?({gear:bootIcon(24),ph:tok('P',24),A:tok('A',24),can:canSmall(20)})[se.b]:`<span class="st3">+3</span>${parkIcon(20)}`;
    const BN={gear:'1 Đồ dùng (lá trên cùng của chồng úp, miễn phí)',ph:'1 Ảnh',A:'1 Động vật',can:'1 Bình nước'};
    const tip=se.s<2?`<b>${se.name}</b><span>Khi mùa này kết thúc (mọi người leo núi đã tới Cuối đường), ai đang giữ nhiều <i>${DM_TN[se.need]}</i> nhất trong ba lô sẽ nhận thưởng: <i>${BN[se.b]}</i>.</span><span>Hòa nhau thì tất cả người hòa đều nhận. Không ai có ${DM_TN[se.need]} thì không ai nhận.</span>`
      :`<b>${se.name} (mùa cuối)</b><span>Cuối ván, ai có nhiều biểu tượng <i>${DM_TN[se.need]}</i> nhất in trên các thẻ phong cảnh đã mua được cộng <i>3 điểm</i>.</span><span>Hòa nhau thì tất cả người hòa đều được 3 điểm.</span>`;
    return `<div class="stile st2 s${se.s} ${o.cls||''}" style="--tc:${SEA_COL[se.s]}" data-seainfo="1"><span class="st-tip">${tip}</span>${seaArt(se.s)}<span class="stl-n">${se.name}</span><span class="stl-r">${se.s<2?'':`<span class="st-pk">${parkIcon(14)}</span>`}${tok(se.need,26)}<span class="st-max">most</span><i>›</i>${rew}</span></div>`; }
  function seasonCard(sid){ return seasonTile(sid); }
  const PCOL=['#f2b51a','#2fa3d8','#3f9a45','#e0612c','#7a5ac0'], PAS_COL=DM_PAS.map(p=>PCOL[p.col]), PACK_COL=['#ffd974','#5bd0e6','#87be75','#ec8b60','#9b82d3'], PAS_BG=DM_PAS.map(p=>PACK_COL[p.col]);
  const ptsC=n=>`<span class="pz"><svg viewBox="0 0 24 24"><path d="M12 1.2l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L12 17.7l-6.5 3.4 1.3-7.2L1.5 8.8l7.3-1z" fill="#f2c43a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><b>${n}</b></span>`, nX=n=>n>1?`<span class="nx">${n}×</span>`:'';
  const pkX=x=>`<span class="pkx">${parkIcon(18)}${x?`<span class="pkx-t">${tok(x,13)}</span>`:''}</span>`;
  function pasReqIc(p){ const r=p.req; return ({park:()=>nX(r.n)+pkX(r.x), sym:()=>nX(r.n)+tok(r.x,20)+`<span class="sm-pk">${parkIcon(13)}</span>`, gear:()=>nX(r.n)+bootIcon(20), wph:()=>tok('A',20)+'<i>›</i>'+tok('P',20), ia:()=>nX(r.n)+pkX()+bolt(16)})[r.k](); }
  const endIc=(p,s)=>ptsC(1)+'<i>/</i>'+({park:()=>pkX(p.ex), sym2:()=>`<span class="nx">2×</span>`+tok(p.ex,s), gear:()=>bootIcon(s), ph3:()=>`<span class="nx">3×</span>`+tok('P',s), ia:()=>pkX()+bolt(s*.8)})[p.ek]();
  const gearIc=(p,s)=>({disc:()=>pkX()+`<span class="minus">−</span>`+tok(p.x,s), swapA:()=>tok(p.x,s)+'<i>›</i>'+tok('A',s), freegear:()=>bootIcon(s)+`<span class="eq">=</span><span class="zr">0</span>`, wph2:()=>tok('A',s)+'<i>›</i>'+tok('P',s*.9)+tok('P',s*.9), iadie:()=>bolt(s*.8)+'<i>+</i>'+die(s,5), filldie:()=>tok('W',s)+'<i>+</i>'+die(s,5)})[p.gk]();
  function flipIc(s){ s=s||30; return `<svg class="flip-ic" width="${s}" height="${s}" viewBox="0 0 32 32"><rect x="9" y="5" width="14" height="20" rx="2.5" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M16 11 l1.6 3.3 3.6.4 -2.7 2.4 .8 3.5 -3.3-1.9 -3.3 1.9 .8-3.5 -2.7-2.4 3.6-.4z" fill="#f2c43a"/><path d="M4 18 a12 12 0 0 0 9 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M11 25.5 l2.6 2.7 -3.5 1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 14 a12 12 0 0 0 -9 -10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M21 6.5 l-2.6 -2.7 3.5 -1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
  function pasFxIc(p,ch){ const sel=ch==='gear'||ch==='end'; return `<span class="op ${sel&&ch!=='gear'?'off':''} ${ch==='gear'?'on':''}">${gearIc(p,28)}</span><span class="or">/</span><span class="op ${sel&&ch!=='end'?'off':''} ${ch==='end'?'on':''}">${endIc(p,28)}</span>`; }
  function pasCard(pid,o){ o=o||{}; const p=DM_PAS[pid], up=!!o.flip;
    const tip=`<b>${p.name}</b><span><i>Điều kiện lật thẻ:</i> ${DM_PAS_REQ(p)}</span><span><i>Khi lật, chọn 1 trong 2 ưu đãi:</i></span><span class="${o.flip==='gear'?'on':o.flip?'off':''}">1. ${DM_PAS_GEAR(p)}</span><span class="${o.flip==='end'?'on':o.flip?'off':''}">2. ${DM_PAS_END(p)}</span>`;
    const body=up?`<div class="pc-ic fr">${pasFxIc(p,o.flip)}</div>`
      :`<div class="pc-cond"><div class="pc-ic">${pasReqIc(p)}</div></div><span class="pc-flip">${flipIc(26)}</span>`;
    return `<div class="pc pcl ${up?'up':'down'} ${o.cls||''}" ${o.attr||''} data-pasinfo="${pid}" style="--pcc:${PAS_COL[pid]};--pbg:${PAS_BG[pid]}">${body}<div class="pc-tip">${tip}</div>${o.foot||''}</div>`; }
  /* ---------- BẢN ĐỒ: phong cảnh nhìn từ trên cao, mỗi điểm dừng một vùng đất ---------- */
  const BIO={dongvat:'#c9a052',xucxac:'#8fb35a',cho:'#5a8a3f',tram:'#6f8f4a',dau:'#e9dcc0',cuoi:'#e9dcc0',bien:'#2fa7c4',rung:'#2f6b34',nui:'#8d90a8',thunglung:'#d9a93a',ngam:'#c8643a',thac:'#3a9aa8',hoangda:'#c9a052',nhanghi:'#4d7d3c',quansat:'#7a8c4a',song:'#3f8a4a'};
  function biome(k,x,w,h,seed){ const R=rnd(seed+7), g=[]; const base=BIO[k]||'#8a9a6a';
    g.push(`<rect x="${x}" y="0" width="${w}" height="${h}" fill="${base}"/>`);
    const P=(n,f)=>{ for(let i=0;i<n;i++) g.push(f(x+R()*w,R()*h,R())); };
    if(k==='bien'){ g.push(`<rect x="${x}" y="${h*.72}" width="${w}" height="${h*.28}" fill="#f1d9a4"/><path d="M${x} ${h*.72} Q${x+w*.25} ${h*.66} ${x+w*.5} ${h*.72} T${x+w} ${h*.72}" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`);
      P(14,(a,b)=>b<h*.66?`<path d="M${a-9} ${b} q4.5 -5 9 0 t9 0" fill="none" stroke="#bfeef7" stroke-width="2" opacity=".75"/>`:''); }
    else if(k==='rung'||k==='nhanghi'){ P(k==='rung'?46:26,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${7+r*9}" fill="${['#24572a','#3c8a3f','#2f7535','#4a9a46'][Math.floor(r*4)]}"/><circle cx="${a-2}" cy="${b-2}" r="${(7+r*9)*.45}" fill="#6dbb5a" opacity=".45"/>`);
      if(k==='nhanghi') g.push(`<rect x="${x+w*.33}" y="${h*.42}" width="${w*.34}" height="${h*.16}" rx="3" fill="#a45a32"/><path d="M${x+w*.3} ${h*.43} L${x+w*.5} ${h*.33} L${x+w*.7} ${h*.43} Z" fill="#7a3a22"/>`); }
    else if(k==='nui'||k==='quansat'){ P(k==='nui'?9:5,(a,b,r)=>{ const s=22+r*26; return `<path d="M${a-s} ${b+s*.6} L${a} ${b-s*.7} L${a+s} ${b+s*.6} Z" fill="${r>.5?'#6f7390':'#9a9db4'}"/><path d="M${a} ${b-s*.7} L${a-s*.32} ${b-s*.22} L${a-s*.08} ${b-s*.3} L${a+s*.12} ${b-s*.16} L${a+s*.3} ${b-s*.25} Z" fill="#f4f6fb"/>`; });
      if(k==='quansat'){ g.push(`<rect x="${x}" y="0" width="${w}" height="${h}" fill="#7a9a4a" opacity=".55"/>`); P(12,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${5+r*5}" fill="#3f6b34"/>`); g.push(`<rect x="${x+w*.46}" y="${h*.38}" width="${w*.08}" height="${h*.2}" fill="#5a3a22"/><rect x="${x+w*.4}" y="${h*.34}" width="${w*.2}" height="${h*.06}" fill="#7a4a2a"/>`); } }
    else if(k==='xucxac'){ P(9,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${8+r*8}" fill="#d8e88a" opacity=".55"/>`); P(14,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${2+r*2}" fill="${['#ff8fb0','#ffe066','#fff'][Math.floor(r*3)]}"/>`); }
    else if(k==='cho'){ P(16,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${6+r*7}" fill="#3f7a3a"/>`); [0.3,0.62].forEach((t,j)=>g.push(`<rect x="${x+w*.28}" y="${h*t}" width="${w*.44}" height="${h*.11}" rx="3" fill="${j?'#d9773f':'#c9553a'}"/><path d="M${x+w*.26} ${h*t} L${x+w*.5} ${h*t-h*.06} L${x+w*.74} ${h*t} Z" fill="#7a3a22"/>`)); }
    else if(k==='tram'){ P(10,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${7+r*8}" fill="#3f6b34"/>`); g.push(`<rect x="${x+w*.36}" y="${h*.4}" width="${w*.28}" height="${h*.14}" rx="3" fill="#e8d8b0"/><path d="M${x+w*.32} ${h*.41} L${x+w*.5} ${h*.32} L${x+w*.68} ${h*.41} Z" fill="#2f5d3a"/><rect x="${x+w*.47}" y="${h*.47}" width="${w*.06}" height="${h*.07}" fill="#6b3f2a"/>`); }
    else if(k==='thunglung'||k==='hoangda'||k==='dongvat'){ for(let i=0;i<9;i++) g.push(`<path d="M${x} ${h*(i/9)+R()*6} C${x+w*.3} ${h*(i/9)-8} ${x+w*.7} ${h*(i/9)+10} ${x+w} ${h*(i/9)}" stroke="${k!=='thunglung'?'#b08a3a':'#f2c45a'}" stroke-width="7" fill="none" opacity=".6"/>`);
      P(k!=='thunglung'?14:6,(a,b,r)=>k!=='thunglung'?`<circle cx="${a}" cy="${b}" r="${4+r*4}" fill="#6f7a32"/>`:`<circle cx="${a}" cy="${b}" r="${5+r*4}" fill="#5a8a3a"/>`); }
    else if(k==='ngam'){ for(let i=0;i<8;i++){ const y=h*(i/8)+R()*8; g.push(`<path d="M${x} ${y} C${x+w*.35} ${y-14} ${x+w*.6} ${y+14} ${x+w} ${y-4} L${x+w} ${y+18} C${x+w*.6} ${y+30} ${x+w*.35} ${y+4} ${x} ${y+18} Z" fill="${['#b04a2a','#d9773f','#e89a5a','#9a3a22'][i%4]}" opacity=".85"/>`); } }
    else if(k==='thac'||k==='song'){ if(k==='song'){ P(18,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${6+r*7}" fill="${r>.5?'#2f6b34':'#4a8a3f'}"/>`); }
      g.push(`<path d="M${x+w*.55} 0 C${x+w*.2} ${h*.25} ${x+w*.85} ${h*.5} ${x+w*.4} ${h*.75} S${x+w*.6} ${h} ${x+w*.5} ${h}" stroke="#5fc6e0" stroke-width="${k==='thac'?30:20}" fill="none"/><path d="M${x+w*.55} 0 C${x+w*.2} ${h*.25} ${x+w*.85} ${h*.5} ${x+w*.4} ${h*.75}" stroke="#d6f4fb" stroke-width="3" fill="none" stroke-dasharray="6 10"/>`);
      if(k==='thac') P(10,(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${3+r*5}" fill="#fff" opacity=".5"/>`); }
    else { P(10,(a,b,r)=>`<path d="M${a} ${b} l6 -10 l6 10 Z" fill="#cdb98a" opacity=".6"/>`); }
    return g.join(''); }
  /* bản đồ cố định: ô 1–3 biển và bãi biển, ô 4–6 đồng bằng, ô 7–9 đồi bát úp, ruộng bậc thang, đỉnh núi cao */
  function mapBg(trail,W,H,y){ const id=uid(), N=trail.length, TW=N*W, R=rnd(77), g=[];
    const z1=W*4, z2=W*7;
    g.push(`<defs><linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f5"/><stop offset="1" stop-color="#eaf6f0"/></linearGradient>
      <linearGradient id="${id}se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7fb8"/><stop offset=".7" stop-color="#3fb0d0"/><stop offset="1" stop-color="#8fd9e0"/></linearGradient>
      <linearGradient id="${id}x1" x1="0" x2="1"><stop offset="0" stop-color="#e9d39a" stop-opacity="0"/><stop offset="1" stop-color="#e9d39a"/></linearGradient>
      <linearGradient id="${id}x2" x1="0" x2="1"><stop offset="0" stop-color="#7fb85a" stop-opacity="0"/><stop offset="1" stop-color="#7fb85a"/></linearGradient>
      <linearGradient id="${id}mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b6f9a"/><stop offset="1" stop-color="#3f6b4a"/></linearGradient></defs>`);
    g.push(`<rect width="${TW}" height="${H}" fill="url(#${id}sk)"/>`);
    /* ---- vùng biển ---- */
    g.push(`<rect x="0" y="0" width="${z1}" height="${H*.62}" fill="url(#${id}se)"/>`);
    for(let i=0;i<26;i++){ const a=R()*z1, b=8+R()*H*.5; g.push(`<path d="M${a-10} ${b} q5 -5 10 0 t10 0" fill="none" stroke="#e6f8ff" stroke-width="2" opacity=".7"/>`); }
    [[W*.7,H*.16,30],[W*1.6,H*.1,22],[W*2.9,H*.2,34],[W*3.5,H*.08,18]].forEach(([a,b,s])=>{ g.push(`<path d="M${a-s*.6} ${b+s} C${a-s*.7} ${b+s*.2} ${a-s*.4} ${b-s*.5} ${a-s*.1} ${b-s*.4} C${a+s*.1} ${b-s*.9} ${a+s*.5} ${b-s*.3} ${a+s*.55} ${b+s} Z" fill="#4f7a5a"/><path d="M${a-s*.1} ${b-s*.4} C${a+s*.1} ${b-s*.9} ${a+s*.5} ${b-s*.3} ${a+s*.55} ${b+s} L${a+s*.2} ${b+s} Z" fill="#3a5f46"/><ellipse cx="${a}" cy="${b+s}" rx="${s*.75}" ry="${s*.12}" fill="#fff" opacity=".55"/>`); });
    [[W*1.15,H*.34],[W*2.3,H*.42]].forEach(([a,b])=>g.push(`<path d="M${a-14} ${b} L${a+14} ${b} L${a+9} ${b+6} L${a-9} ${b+6} Z" fill="#8a4a2a"/><path d="M${a} ${b-20} L${a} ${b} M${a} ${b-19} L${a+12} ${b-4} L${a} ${b-4}" stroke="#5a3a22" stroke-width="1.6" fill="#f2c45a"/>`));
    g.push(`<path d="M0 ${H*.6} C${W} ${H*.56} ${W*2} ${H*.66} ${W*3} ${H*.6} S${W*3.8} ${H*.58} ${z1} ${H*.62} L${z1} ${H} L0 ${H} Z" fill="#f1dba2"/>`);
    g.push(`<path d="M0 ${H*.6} C${W} ${H*.56} ${W*2} ${H*.66} ${W*3} ${H*.6} S${W*3.8} ${H*.58} ${z1} ${H*.62}" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/>`);
    for(let i=0;i<7;i++){ const a=W*.4+i*W*.52+R()*20, b=H*.7+R()*H*.22; g.push(`<path d="M${a} ${b+16} Q${a+3} ${b} ${a+1} ${b-12}" stroke="#7a5230" stroke-width="3" fill="none"/>`+[0,1,2,3,4].map(j=>{ const an=-2.6+j*.55; return `<path d="M${a+1} ${b-12} q${Math.cos(an)*9} ${Math.sin(an)*9-3} ${Math.cos(an)*17} ${Math.sin(an)*17+4}" stroke="#3f8a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; }).join('')); }
    for(let i=0;i<20;i++) g.push(`<circle cx="${R()*z1}" cy="${H*.68+R()*H*.3}" r="${1+R()*1.5}" fill="#c9ad6a" opacity=".7"/>`);
    /* ---- đồng bằng ---- */
    g.push(`<rect x="${z1}" y="${H*.2}" width="${z2-z1}" height="${H*.8}" fill="#8cc263"/>`);
    g.push(`<path d="M${z1} ${H*.24} C${z1+W} ${H*.14} ${z1+W*2} ${H*.26} ${z2} ${H*.18} L${z2} ${H*.3} L${z1} ${H*.3} Z" fill="#a9d27a"/>`);
    const rows=6, cols=7; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const x0=z1+c*(z2-z1)/cols, y0=H*.3+r*H*.7/rows; const col=['#9fcf6a','#b7d96a','#7fb85a','#c9d97a','#94c75f'][Math.floor(R()*5)]; g.push(`<rect x="${x0+2}" y="${y0+2}" width="${(z2-z1)/cols-4}" height="${H*.7/rows-4}" rx="2" fill="${col}"/>`); for(let k=1;k<4;k++) g.push(`<path d="M${x0+4} ${y0+k*H*.7/rows/4} H${x0+(z2-z1)/cols-4}" stroke="#6f9f45" stroke-width="1" opacity=".5"/>`); }
    g.push(`<path d="M${z1+W*.2} ${H} C${z1+W*.9} ${H*.7} ${z1+W*.4} ${H*.45} ${z1+W*1.6} ${H*.36} S${z1+W*2.6} ${H*.3} ${z2} ${H*.34}" stroke="#5fb8d8" stroke-width="9" fill="none"/>`);
    [[z1+W*.55,H*.26],[z1+W*1.8,H*.22],[z1+W*2.55,H*.27]].forEach(([a,b])=>g.push(`<circle cx="${a-14}" cy="${b+2}" r="9" fill="#3f7a3a"/><circle cx="${a+16}" cy="${b+1}" r="8" fill="#3f7a3a"/><rect x="${a-8}" y="${b-4}" width="16" height="10" fill="#f0e2c0"/><path d="M${a-11} ${b-3} L${a} ${b-12} L${a+11} ${b-3} Z" fill="#b5532f"/>`));
    for(let i=0;i<5;i++){ const a=z1+W*.3+R()*(z2-z1-W*.6), b=H*.45+R()*H*.45; g.push(`<path d="M${a-7} ${b} L${a} ${b-9} L${a+7} ${b} Z" fill="#e8d28a"/><path d="M${a} ${b} V${b+7}" stroke="#4a3a2a" stroke-width="2"/>`); }
    /* ---- vùng cao ---- */
    const hx=z2, bx=z2+W, tx=z2+W*2, ex=TW;
    g.push(`<rect x="${hx}" y="0" width="${ex-hx}" height="${H}" fill="#8fb86a"/>`);
    g.push(`<path d="M${tx-W*.4} ${H*.75} L${tx+W*.35} ${H*.04} L${tx+W*.7} ${H*.22} L${ex-W*.05} ${H*.02} L${ex+20} ${H*.45} L${ex+20} ${H} L${tx-W*.4} ${H} Z" fill="url(#${id}mt)"/>`);
    g.push(`<path d="M${tx+W*.35} ${H*.04} L${tx+W*.18} ${H*.2} L${tx+W*.3} ${H*.18} L${tx+W*.4} ${H*.24} L${tx+W*.52} ${H*.14} Z M${ex-W*.05} ${H*.02} L${ex-W*.25} ${H*.18} L${ex-W*.12} ${H*.15} L${ex+5} ${H*.2} Z" fill="#f4f6fb"/>`);
    [[tx+W*.15,H*.3],[ex-W*.4,H*.38]].forEach(([a,b])=>g.push(`<ellipse cx="${a}" cy="${b}" rx="34" ry="9" fill="#fff" opacity=".8"/><ellipse cx="${a+18}" cy="${b-6}" rx="20" ry="8" fill="#fff" opacity=".8"/>`));
    for(let i=0;i<9;i++){ const a=hx+R()*W*1.1, b=H*.2+R()*H*.8, s=22+R()*18; g.push(`<path d="M${a-s} ${b+s*.35} Q${a} ${b-s*.9} ${a+s} ${b+s*.35} Z" fill="${['#5f9f45','#6fae4f','#4f8f3f'][i%3]}"/>`); for(let k=0;k<3;k++) g.push(`<path d="M${a-s*.75+k*4} ${b+s*.1-k*s*.22} Q${a} ${b-s*.5-k*s*.2} ${a+s*.75-k*4} ${b+s*.1-k*s*.22}" stroke="#3f7a35" stroke-width="2" fill="none" opacity=".7"/>`); }
    for(let i=0;i<11;i++){ const yy=H*.32+i*H*.062; g.push(`<path d="M${bx-W*.05} ${yy+8} C${bx+W*.3} ${yy-10} ${bx+W*.7} ${yy+14} ${bx+W*1.1} ${yy-2}" stroke="${i%2?'#d9c24a':'#a9c94f'}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${bx-W*.05} ${yy+13} C${bx+W*.3} ${yy-5} ${bx+W*.7} ${yy+19} ${bx+W*1.1} ${yy+3}" stroke="#7a8a35" stroke-width="1.5" fill="none" opacity=".6"/>`); }
    /* chuyển vùng */
    g.push(`<rect x="${z1-W*.45}" y="${H*.6}" width="${W*.9}" height="${H*.4}" fill="url(#${id}x2)" opacity=".9"/>`);
    g.push(`<rect x="${z2-W*.3}" y="0" width="${W*.6}" height="${H}" fill="url(#${id}x2)" opacity=".5"/>`);
    let s=`<svg class="mp-bg" width="${TW}" height="${H}" viewBox="0 0 ${TW} ${H}" preserveAspectRatio="none">${g.join('')}`;
    const pts=trail.map((k,i)=>[i*W+W/2,y[i]]); let d=`M${pts[0][0]} ${pts[0][1]}`; for(let i=1;i<pts.length;i++){ const [a,b]=pts[i-1],[c,e]=pts[i]; d+=` C${a+W*.5} ${b} ${c-W*.5} ${e} ${c} ${e}`; }
    s+=`<path d="${d}" stroke="rgba(60,35,15,.35)" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6dd" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    s+=[['Biển & bãi biển',W*2.5],['Đồng bằng',(z1+z2)/2],['Đồi núi & ruộng bậc thang',(z2+TW)/2]].map(([t,x])=>`<text x="${x}" y="${H-8}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="13" fill="#fff" stroke="rgba(40,30,10,.55)" stroke-width="3" paint-order="stroke">${t}</text>`).join('');
    return s+'</svg>'; }
  const PIPS=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
  /* xúc xắc tài nguyên 3D: khối lập phương, mỗi mặt là một phần thưởng (không có chấm số) */
  function die(s,n){ s=s||26; return `<img class="die3" src="assets/ui/die.webp?v=2" width="${s}" height="${s}" alt="Xúc xắc" draggable="false">`; }
  function diceFace(f,s){ const d=DM_DICE[f]; if(d.can) return canSmall(Math.round((s||22)*.8)); return Object.entries(d.g).map(([k,v])=>Array.from({length:v},()=>tok(k,s||22)).join('')).join(''); }
  /* ---------- khu cắm trại ---------- */
  function pent(n,s){ s=s||24; return `<svg class="pent" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1.2 23 9.3 18.9 22.6H5.1L1 9.3z" fill="#2e2a26"/><text x="12" y="18" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13" fill="#fff">${n}</text></svg>`; }
  function campIc(c){ const ar='<i class="car"><svg width="12" height="14" viewBox="0 0 12 14"><path d="M1 1 L11 7 L1 13Z" fill="#2e2a26"/></svg></i>', rep=(k,n,s)=>Array.from({length:n},()=>tok(k,s)).join('');
    const gIc=g=>{ const e=Object.entries(g), tot=e.reduce((s,[,v])=>s+v,0), s=tot>=5?17:tot>=3?21:tot===2&&e.length>1?20:25; return `<span class="cg ${tot>=3?'many':''}">${e.map(([k,v])=>rep(k,v,s)).join('')}</span>`; };
    if(c.pick2) return `<span class="cl"><span class="cv2">${tok('M',20)}<b>/</b>${tok('F',20)}</span><i class="car">+</i><span class="cv2">${tok('S',20)}<b>/</b>${tok('W',20)}</span></span>`;
    if(c.ph1){ const top=c.g?gIc(c.g):c.bug?`<span class="cbug">${bug(24)}</span>`:''; return `<span class="cv">${top?`<span class="cl">${top}</span>`:''}<span class="cl">${pent(1)}${ar}${tok('P',22)}</span></span>`; }
    if(c.shop) return `<span class="cl">${c.can?canSmall(20):gIc(c.g)}${bootIcon(28)}</span>`;
    const pay=c.p?gIc(c.p):c.payAny?pent(c.payAny):c.payPh?rep('P',c.payPh,22):'';
    const get=c.g?gIc(c.g):c.any?pent(c.any):c.dice?Array.from({length:c.dice},()=>die(22,5)).join(''):'';
    return `<span class="cl">${pay?pay+ar:''}${get}</span>`; }
  function campBar(bar,o){ o=o||{}; const used=o.used||[], cols=o.colors||[], pk=o.pick||[];
    return `<div class="cbar">${DM_CAMP[bar].map((c,i)=>{ const u=used[i], p=pk.includes(i), tg=p?'button':'div';
      return `<${tg} ${p?'type="button" data-cell="'+i+'"':''} class="cc ${p?'pick':''} ${u!=null?'used':''} ${o.dim&&!p?'dim':''} ${o.ok?(o.ok[i]?'okg':'nok'):''}" title="${DM_CAMP_TXT(c)}"><span class="cc-in">${campIc(c)}</span>${u!=null?`<span class="cc-tok" style="--c:${cols[u]||'#888'}">${tent(18,cols[u]||'#888')}</span>`:''}</${tg}>`; }).join('')}</div>`; }
  /* lửa trại: biển báo gỗ 2 mặt — mặt trước lửa cháy, mặt sau lửa tắt */
  function fireSign(lit){ const face=on=>{ const bd=on?'#e8572e':'#8f8a82', bg=on?'#fffaf0':'#e4e1da';
      const fl=on?`<path d="M50 30 C62 44 70 52 66 66 C64 74 57 79 50 79 C42 79 35 74 34 66 C31 55 39 47 44 40 C45 50 48 53 51 54 C53 46 49 38 50 30Z" fill="#e23b2a"/>
        <path d="M51 44 C59 53 63 59 60 68 C58 74 54 77 50 77 C45 77 41 74 40 68 C39 61 44 56 47 52 C48 58 50 60 52 61 C54 56 51 50 51 44Z" fill="#f6862a"/>
        <path d="M51 58 C55 63 57 66 56 70 C55 74 53 76 50 76 C47 76 45 74 45 71 C45 67 48 64 49 62 C50 65 51 66 52 66 C53 63 51 61 51 58Z" fill="#ffd23f"/>`
        :`<path d="M44 66 q-6 -9 0 -18 q6 -9 0 -18 M56 64 q-6 -9 0 -18 q6 -9 0 -16" stroke="#b9b5ad" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      const lg=c=>`<rect x="26" y="76" width="48" height="8" rx="4" fill="${c[0]}" transform="rotate(16 50 80)"/><rect x="26" y="76" width="48" height="8" rx="4" fill="${c[1]}" transform="rotate(-16 50 80)"/>`;
      return `<svg viewBox="0 0 100 92" width="100" height="92"><path d="M50 5 Q55 5 58 10 L95 76 Q98 82 95 86 Q92 89 86 89 H14 Q8 89 5 86 Q2 82 5 76 L42 10 Q45 5 50 5Z" fill="${bg}" stroke="${bd}" stroke-width="7" stroke-linejoin="round"/>${fl}${lg(on?['#9a5a2e','#7a4420']:['#8a8780','#6f6c66'])}</svg>`; };
    return `<div class="fsign"><div class="fs-in"><div class="fs-f">${face(true)}</div><div class="fs-b">${face(false)}</div></div></div>`; }
  function stopBadge(k){ const toks=SITE_TOK[k];
    if(toks) return toks.map(x=>tok(x,24)).join('');
    if(k==='ngam') return `<span class="mb-ng">${pent(1,15)}<svg class="mb-tri" width="7" height="9" viewBox="0 0 7 9"><path d="M0 0 L7 4.5 L0 9Z" fill="#2e2a26"/></svg>${tok('P',17)}<i class="mb-sl"><svg width="10" height="26" viewBox="0 0 10 26"><path d="M8.5 1.5 L1.5 24.5" stroke="#5a4026" stroke-width="2.6" stroke-linecap="round"/></svg></i>${canSmall(13)}</span>`;
    if(k==='dongvat') return `${pent(1,22)}<span class="mb-or">›</span>${tok('A',24)}`;
    if(k==='xucxac') return die(26,5);
    if(k==='cho') return `${tok('S',18)}<span class="mb-or">›</span>${bootIcon(22)}`;
    if(k==='tram') return `${parkIcon(18)}<span class="mb-or">/</span>${resIcon(20)}`;
    return `<svg width="26" height="26" viewBox="0 0 32 32" class="mb-svg">${SITE_ICON[k]||''}</svg>`; }
  function canSmall(sz){ const s=sz||16; return `<svg width="${s}" height="${Math.round(s*1.37)}" viewBox="0 0 34 42"><rect x="12" y="1.5" width="10" height="6" rx="2" fill="#7a5a3a"/><path d="M9 10 H25 Q31 10 31 17 V36 Q31 40 27 40 H7 Q3 40 3 36 V17 Q3 10 9 10 Z" fill="#1fb3d1" stroke="#fff" stroke-width="2"/></svg>`; }
  /* ---------- ĐỒ CỦA NGƯỜI CHƠI: bình nước và ba lô ---------- */
  function bottle(col,w){ w=w||110; const dk=shade(col,-35), lt=shade(col,40);
    return `<svg class="bt" width="${w}" height="${w*1.9}" viewBox="0 0 100 190"><path d="M30 6 Q50 -6 70 6" stroke="${dk}" stroke-width="3" fill="none"/><rect x="32" y="6" width="36" height="20" rx="5" fill="${dk}"/><rect x="36" y="24" width="28" height="10" fill="${shade(col,-20)}"/>
      <path d="M20 34 H80 Q92 34 92 50 V172 Q92 186 78 186 H22 Q8 186 8 172 V50 Q8 34 20 34 Z" fill="${col}" opacity=".92"/><path d="M18 46 Q16 110 20 170" stroke="${lt}" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>
      <rect x="26" y="62" width="48" height="16" rx="4" fill="#fff" opacity=".9"/><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="${dk}" font-family="sans-serif">BÌNH NƯỚC</text>
      ${[0,1,2,3].map(i=>`<path d="M50 ${92+i*22} c5 7 8 10 8 13 a8 8 0 0 1 -16 0 c0 -3 3 -6 8 -13 z" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>`).join('')}</svg>`; }

  /* bảng cá nhân kiểu Parks: bình nước to và ba lô to tô màu người chơi */
  function boardBottle(col){ const dk=shade(col,-30), lt=shade(col,28), xl=shade(col,45);
    return `<svg class="bb-svg" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="bbg${col.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="${dk}"/><stop offset=".35" stop-color="${col}"/><stop offset=".7" stop-color="${lt}"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
      <path d="M38 6 h24 a4 4 0 0 1 4 4 v14 h-32 v-14 a4 4 0 0 1 4-4z" fill="#b9b3a6"/><path d="M36 22 h28 v8 h-28z" fill="#9f9889"/>
      <path d="M58 8 c18 -4 26 8 20 18" fill="none" stroke="#9f9889" stroke-width="3" stroke-linecap="round"/>
      <path d="M34 30 h32 c0 6 4 10 12 14 c8 4 12 10 12 20 v118 a12 12 0 0 1-12 12 h-56 a12 12 0 0 1-12-12 v-118 c0-10 4-16 12-20 c8-4 12-8 12-14z" fill="url(#bbg${col.slice(1)})" stroke="${dk}" stroke-width="1.5"/>
      <path d="M18 70 h64 M18 176 h64" stroke="${dk}" stroke-opacity=".35" stroke-width="2"/>
      <rect x="22" y="78" width="7" height="92" rx="3.5" fill="#fff" fill-opacity=".28"/>
      </svg>`; }
  function boardPack(col){ const dk=shade(col,-32), lt=shade(col,22), xl=shade(col,38);
    return `<svg class="bp-svg" viewBox="0 0 140 170" preserveAspectRatio="xMidYMid meet">
      <path d="M44 10 c0-6 52-6 52 0 v12 h-8 v-8 h-36 v8 h-8z" fill="#c9c2b2"/>
      <rect x="14" y="20" width="112" height="140" rx="22" fill="${col}" stroke="${dk}" stroke-width="2"/>
      <path d="M14 46 c0-16 10-26 26-26 h60 c16 0 26 10 26 26 v14 c-30 10-82 10-112 0z" fill="${lt}" stroke="${dk}" stroke-width="1.5"/>
      <rect x="30" y="18" width="9" height="140" rx="4.5" fill="#e9e2d0" stroke="#bfb6a2"/><rect x="101" y="18" width="9" height="140" rx="4.5" fill="#e9e2d0" stroke="#bfb6a2"/>
      <path d="M22 150 h96" stroke="${xl}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 3"/></svg>`; }
  function backpack(col,w){ w=w||130; const dk=shade(col,-38), lt=shade(col,30);
    return `<svg class="bp" width="${w}" height="${w*1.25}" viewBox="0 0 120 150"><path d="M38 18 Q38 4 60 4 Q82 4 82 18" stroke="${dk}" stroke-width="7" fill="none"/>
      <path d="M14 34 Q14 16 34 16 H86 Q106 16 106 34 V136 Q106 146 96 146 H24 Q14 146 14 136 Z" fill="${col}"/><path d="M14 52 Q60 40 106 52 V30 Q106 16 86 16 H34 Q14 16 14 30 Z" fill="${dk}" opacity=".55"/>
      <rect x="28" y="70" width="64" height="52" rx="10" fill="${lt}" opacity=".55"/><path d="M28 86 H92" stroke="${dk}" stroke-width="2" stroke-dasharray="3 3"/>
      <rect x="22" y="30" width="8" height="110" rx="3" fill="${shade(col,-55)}" opacity=".6"/><rect x="90" y="30" width="8" height="110" rx="3" fill="${shade(col,-55)}" opacity=".6"/>
      <path d="M52 52 L60 44 L68 52 L60 60 Z" fill="#e8c36a" stroke="#8a6a2a" stroke-width="1.2"/></svg>`; }
  const BOOT='<path d="M7 3.5 H17.5 Q18.5 3.5 18.5 4.5 V16 Q24 17 27.5 18.6 Q30.5 20 30.5 23.5 V25 H3.5 V19 Q3.5 16.5 5.5 15.5 L6 4.5 Q6 3.5 7 3.5 Z" fill="#b8642a" stroke="#5a3218" stroke-width="1.3" stroke-linejoin="round"/><path d="M6 3.5 H18.5 V7 H6 Z" fill="#7a4220"/><path d="M18.5 16 Q23 17.4 26 19" fill="none" stroke="#7a4220" stroke-width="1.2"/><path d="M9.5 9.5 L15 11 M9.5 12.5 L15 14 M15 9.5 L9.5 11 M15 12.5 L9.5 14" stroke="#ffd36a" stroke-width="1.3" stroke-linecap="round"/><path d="M2.5 25 H31.5 V27.5 Q31.5 29 30 29 H4 Q2.5 29 2.5 27.5 Z" fill="#3a2414"/><path d="M5 27 H9 M12 27 H16 M19 27 H23 M26 27 H30" stroke="#6a4a30" stroke-width="1.2"/>';
  function bootIcon(s){ s=s||28; return `<svg class="boot-ic" width="${s}" height="${s}" viewBox="0 0 34 32" style="filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))">${BOOT}</svg>`; }
  /* token thẻ phong cảnh: huy hiệu khiên xanh có cây thông + dãy núi (khác hẳn token Ảnh) */
  /* ký hiệu Dự trữ: 1 lá thẻ phong cảnh úp (giống chồng bài) */
  function resIcon(s){ s=s||22; const id=uid(); return `<svg class="res-ic" width="${Math.round(s*.72)}" height="${s}" viewBox="0 0 36 50" style="filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.35))"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff0e4"/><stop offset=".5" stop-color="#5fc8b4"/><stop offset="1" stop-color="#2a9a8e"/></linearGradient></defs><rect x="1" y="1" width="34" height="48" rx="4" fill="url(#${id})" stroke="#fffbe8" stroke-width="2"/><circle cx="26" cy="11" r="3.4" fill="#fff6d0"/><path d="M2 36 L12 22 L17 29 L23 19 L34 36 Z" fill="#1f7f78"/><path d="M2 40 Q11 34 18 38 T34 36 V48 H2 Z" fill="#17665f"/></svg>`; }
  function parkIcon(s){ s=s||28; return `<svg width="${s}" height="${s*1.15}" viewBox="0 0 32 37" style="filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))"><path d="M16 1.5 L29 6 V18 Q29 29 16 35.5 Q3 29 3 18 V6 Z" fill="#2f6b3a" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 23 L12 15 L15 19 L19.5 12.5 L25.5 23 Z" fill="#e8c36a"/><path d="M19.5 12.5 L17.6 15.3 L19.5 14.6 L21.2 15.6 Z" fill="#fff"/><path d="M11 25.5 L13.5 21 H12.4 L14.6 17.5 L16.8 21 H15.7 L18.2 25.5 Z" fill="#fff"/><rect x="14" y="25.5" width="1.4" height="2.2" fill="#fff"/></svg>`; }
  return {pasGearIc:(id,sz)=>gearIc(DM_PAS[id],sz||26),pasEndIc:(id,sz)=>endIc(DM_PAS[id],sz||26),flipIc,canSmall,resIcon,boardBottle,boardPack,PAS_COL,PCOL,gearBack,campBar,campIc,pent,fireSign,bolt,iaIcon,bug,badge,canTok,canRow,seasonTile,pasCard,die,diceFace,mapBg,stopBadge,bottle,backpack,bootIcon,parkIcon,BIO,tok,tent,canReward,camera,firstMark,hiker,fire,parkCard,cardBack,site,gear,canteen,seasonCard,scene,shade};
})();
