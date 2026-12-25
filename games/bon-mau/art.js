/* ===================== BỐN MÀU — TRANH VẼ SVG NGUYÊN BẢN =====================
   Thiết kế riêng của 1 Ván Board Game: lá bài bo tròn, nền chuyển sắc có hoa văn kim cương mờ,
   "đồng xu" tròn ở giữa mang số hoặc biểu tượng, số nhỏ ở hai góc. Không dùng logo, chữ hay bố cục của hãng nào. */
const BMArt=(()=>{
  const OL='#1b1740';
  const COL={ r:['#ff6b6b','#e5383b','#9d0f1c'], y:['#ffe27a','#f4b400','#b57a00'], g:['#6fe08c','#2a9d4a','#0f5f2a'], b:['#6fb4ff','#1e6fd9','#0b3a8c'] };
  const S=(w=5)=>`stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const star=(cx,cy,R,r,n,fill,w=0)=>{ let p=''; for(let i=0;i<n*2;i++){ const a=i*Math.PI/n-Math.PI/2, q=i%2?r:R; p+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1); } return `<path d="${p}Z" fill="${fill}" ${w?S(w):''}/>`; };
  const spark=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="${f}"/>`;
  const arrow=(d,f)=>`<path d="${d}" fill="none" stroke="${OL}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const head=(pts,f)=>`<path d="${pts}" fill="${f}" ${S(5)}/>`;

  /* biểu tượng ở tâm (toạ độ quanh 0,0, đồng xu bán kính 56) */
  const ICON={
    S:c=>`<circle r="30" fill="none" stroke="${OL}" stroke-width="16"/><circle r="30" fill="none" stroke="#fff" stroke-width="9"/><path d="M-21 21 L21 -21" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M-21 21 L21 -21" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`,
    R:c=>`${arrow('M-26 -12 Q0 -42 26 -12','#fff')}${head('M20 -32 L40 -8 L12 -4Z','#fff')}${arrow('M26 12 Q0 42 -26 12','#fff')}${head('M-20 32 L-40 8 L-12 4Z','#fff')}`,
    D:c=>`<g transform="translate(-14 -6) rotate(-12)"><rect x="-17" y="-26" width="34" height="48" rx="6" fill="#fff" ${S(4)}/></g><g transform="translate(14 -2) rotate(10)"><rect x="-17" y="-26" width="34" height="48" rx="6" fill="#fff" ${S(4)}/><text x="0" y="6" text-anchor="middle" font-family="'Times New Roman',serif" font-size="30" font-weight="700" fill="${COL[c][1]}" stroke="${OL}" stroke-width="1.2" paint-order="stroke">+2</text></g>`,
    W:c=>`<path d="M0 -44 A44 44 0 0 1 44 0 L0 0Z" fill="#ffd23f" ${S(4)}/><path d="M44 0 A44 44 0 0 1 0 44 L0 0Z" fill="#2a9d4a" ${S(4)}/><path d="M0 44 A44 44 0 0 1 -44 0 L0 0Z" fill="#1e6fd9" ${S(4)}/><path d="M-44 0 A44 44 0 0 1 0 -44 L0 0Z" fill="#e5383b" ${S(4)}/><circle r="10" fill="#fff" ${S(4)}/>`,
    F:c=>`<g transform="translate(-30 4) rotate(-26)"><rect x="-14" y="-24" width="28" height="42" rx="5" fill="#e5383b" ${S(4)}/></g><g transform="translate(-10 -4) rotate(-9)"><rect x="-14" y="-24" width="28" height="42" rx="5" fill="#f4b400" ${S(4)}/></g><g transform="translate(10 -4) rotate(9)"><rect x="-14" y="-24" width="28" height="42" rx="5" fill="#2a9d4a" ${S(4)}/></g><g transform="translate(30 4) rotate(26)"><rect x="-14" y="-24" width="28" height="42" rx="5" fill="#1e6fd9" ${S(4)}/></g><text x="0" y="40" text-anchor="middle" font-family="'Times New Roman',serif" font-size="34" font-weight="700" fill="#fff" stroke="${OL}" stroke-width="6" paint-order="stroke">+4</text>`
  };
  const short=(c)=>c[1]==='S'?'⊘':c[1]==='R'?'⇄':c[1]==='D'?'+2':c[1]==='F'?'+4':c[1]==='W'?'★':c[1];
  const corner=(c,fill)=>{ const t=short(c); const fs=t.length>1?24:30;
    return `<g><rect x="12" y="12" width="40" height="40" rx="12" fill="rgba(255,255,255,.92)" ${S(3)}/><text x="32" y="${t.length>1?39:42}" text-anchor="middle" font-family="'Times New Roman',serif" font-size="${fs}" font-weight="700" fill="${fill}">${t}</text></g>`; };

  function face(id){
    const c=id[0], k=id[1];
    if(c==='k'){
      return `<defs><linearGradient id="bmgk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2660"/><stop offset="1" stop-color="#0d0b26"/></linearGradient></defs>
      <rect width="200" height="280" fill="url(#bmgk)"/>
      <g opacity=".95"><path d="M100 140 L100 0 L200 0 L200 140Z" fill="#e5383b" opacity=".28"/><path d="M100 140 L200 140 L200 280 L100 280Z" fill="#2a9d4a" opacity=".28"/><path d="M100 140 L100 280 L0 280 L0 140Z" fill="#1e6fd9" opacity=".28"/><path d="M100 140 L0 140 L0 0 L100 0Z" fill="#f4b400" opacity=".28"/></g>
      <rect width="200" height="280" fill="url(#bmdia)" opacity=".5"/>
      <g transform="translate(100 140)"><circle r="72" fill="#fff" ${S(6)}/><circle r="64" fill="#15123a"/><g transform="scale(1.18)">${ICON[k]('r')}</g></g>
      ${spark(160,58,1.2,'#fff')}${spark(40,226,1,'#ffe27a')}${spark(158,232,.7,'#fff')}${spark(44,64,.6,'#8fd3ff')}
      <g><rect x="12" y="12" width="40" height="40" rx="12" fill="#fff" ${S(3)}/>${k==='F'?`<text x="32" y="40" text-anchor="middle" font-family="'Times New Roman',serif" font-size="24" font-weight="700" fill="#15123a">+4</text>`:`<path transform="translate(32 32)" d="M0 -13 A13 13 0 0 1 13 0 L0 0Z" fill="#f4b400"/><path transform="translate(32 32)" d="M13 0 A13 13 0 0 1 0 13 L0 0Z" fill="#2a9d4a"/><path transform="translate(32 32)" d="M0 13 A13 13 0 0 1 -13 0 L0 0Z" fill="#1e6fd9"/><path transform="translate(32 32)" d="M-13 0 A13 13 0 0 1 0 -13 L0 0Z" fill="#e5383b"/>`}</g>
      <g transform="rotate(180 100 140)"><rect x="12" y="12" width="40" height="40" rx="12" fill="#fff" ${S(3)}/>${k==='F'?`<text x="32" y="40" text-anchor="middle" font-family="'Times New Roman',serif" font-size="24" font-weight="700" fill="#15123a">+4</text>`:`<path transform="translate(32 32)" d="M0 -13 A13 13 0 0 1 13 0 L0 0Z" fill="#f4b400"/><path transform="translate(32 32)" d="M13 0 A13 13 0 0 1 0 13 L0 0Z" fill="#2a9d4a"/><path transform="translate(32 32)" d="M0 13 A13 13 0 0 1 -13 0 L0 0Z" fill="#1e6fd9"/><path transform="translate(32 32)" d="M-13 0 A13 13 0 0 1 0 -13 L0 0Z" fill="#e5383b"/>`}</g>`;
    }
    const [lo,mid,dk]=COL[c], num=k>='0'&&k<='9', ink=c==='y'?'#6b4a00':dk;
    const cen=num?`<text x="0" y="30" text-anchor="middle" font-family="'Times New Roman',serif" font-size="96" font-weight="700" fill="#fff" stroke="${OL}" stroke-width="9" paint-order="stroke">${k}</text>${(k==='6'||k==='9')?`<rect x="-20" y="40" width="40" height="7" rx="3.5" fill="#fff" ${S(2.5)}/>`:''}`:ICON[k](c);
    return `<defs><linearGradient id="bmg${c}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${lo}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dk}"/></linearGradient><radialGradient id="bmc${c}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${lo}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs>
      <rect width="200" height="280" fill="url(#bmg${c})"/><rect width="200" height="280" fill="url(#bmdia)" opacity=".55"/>
      <ellipse cx="62" cy="40" rx="90" ry="46" fill="#fff" opacity=".13" transform="rotate(-24 62 40)"/>
      <g transform="translate(100 140)"><circle r="70" fill="rgba(0,0,0,.18)" transform="translate(0 5)"/><circle r="70" fill="#fff" ${S(6)}/><circle r="61" fill="url(#bmc${c})"/><circle r="61" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>${cen}</g>
      ${spark(160,56,1.1,'#fff')}${spark(36,228,.9,'#fff')}${spark(162,234,.6,'#fff')}
      ${corner(id,ink)}<g transform="rotate(180 100 140)">${corner(id,ink)}</g>`;
  }
  let done=false;
  function defs(){ if(done||document.getElementById('bm-defs')) return; done=true;
    const ids=[]; BM.COLORS.forEach(c=>{ for(let n=0;n<=9;n++) ids.push(c+n); ['S','R','D'].forEach(k=>ids.push(c+k)); }); ids.push('kW','kF');
    let s=`<pattern id="bmdia" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="26" height="26" fill="none"/><path d="M13 0 V26 M0 13 H26" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/></pattern>`;
    ids.forEach(id=>{ s+=`<symbol id="bmc-${id}" viewBox="0 0 200 280">${face(id)}</symbol>`; });
    s+=`<symbol id="bmc-back" viewBox="0 0 200 280"><defs><radialGradient id="bmgb" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#3d3590"/><stop offset="1" stop-color="#0d0b26"/></radialGradient></defs><rect width="200" height="280" fill="url(#bmgb)"/><rect width="200" height="280" fill="url(#bmdia)" opacity=".5"/>
      <rect x="14" y="14" width="172" height="252" rx="14" fill="none" stroke="#ffe27a" stroke-width="3" opacity=".8"/>
      <g transform="translate(100 140) rotate(-12)"><rect x="-62" y="-92" width="124" height="184" rx="46" fill="#fff" ${S(6)}/>
        <path d="M0 -84 A46 46 0 0 1 56 -40 L0 0Z" fill="#f4b400"/><path d="M56 -40 L56 40 A46 46 0 0 1 0 84 L0 0Z" fill="#2a9d4a"/><path d="M0 84 A46 46 0 0 1 -56 40 L0 0Z" fill="#1e6fd9"/><path d="M-56 40 L-56 -40 A46 46 0 0 1 0 -84 L0 0Z" fill="#e5383b"/>
        <rect x="-62" y="-92" width="124" height="184" rx="46" fill="none" ${S(6)}/></g>
      <circle cx="100" cy="140" r="26" fill="#fff" ${S(5)}/><text x="100" y="152" text-anchor="middle" font-family="'Times New Roman',serif" font-size="34" font-weight="700" fill="${OL}">4</text></symbol>`;
    const d=document.createElement('div'); d.id='bm-defs'; d.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${s}</defs></svg>`; document.body.appendChild(d); }
  function card(id,o){ o=o||{}; return `<div class="mc k-${id} c-${id[0]} ${o.cls||''}" data-id="${id}"><div class="art"><svg viewBox="0 0 200 280" preserveAspectRatio="xMidYMid slice"><use href="#bmc-${id}"/></svg></div>${o.badge?`<i class="bdg">${o.badge}</i>`:''}</div>`; }
  function back(cls){ return card('back',{cls:'back '+(cls||'')}); }
  /* chấm màu nhỏ dùng cho chỉ báo màu hiện tại */
  function dot(c){ return `<i class="cdot c-${c}"></i>`; }
  return { defs, card, back, dot, COL };
})();
