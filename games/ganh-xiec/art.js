/* ===================== GÁNH XIẾC — hình lá bài (tự vẽ bằng SVG) ===================== */
const GXART=(()=>{
  const COL=['','#e4572e','#f09a14','#e2c522','#7fba3a','#2fa86b','#1fa5b8','#3a7bd5','#6a5acd','#b04fc9','#e0457b'];
  const DK=['','#8f2a12','#9a5a06','#7d6d08','#47701a','#14663f','#0d6471','#1f4a95','#3a2f94','#702a86','#8c1f4c'];
  function svg(c){ const up=c.v[c.u], dn=c.v[1-c.u]; const id='g'+up+'_'+dn;
    const dots=[...Array(up)].map((_,i)=>{ const col=i%5,row=Math.floor(i/5); return `<circle cx="${16+col*9}" cy="${100+row*9}" r="2.6" fill="#ffffffcc"/>`; }).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COL[up]}"/><stop offset="1" stop-color="${DK[up]}"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COL[dn]}"/><stop offset="1" stop-color="${DK[dn]}"/></linearGradient><clipPath id="${id}c"><rect x="5" y="5" width="90" height="130" rx="9"/></clipPath></defs>
      <rect x="1.5" y="1.5" width="97" height="137" rx="12" fill="#fff6e0" stroke="#c9a85a" stroke-width="2"/>
      <g clip-path="url(#${id}c)"><rect x="5" y="5" width="90" height="130" fill="url(#${id}a)"/>
        <path d="M5 5 h90 v0 M5 14 q11 9 22 0 t22 0 t22 0 t22 0 v-9 h-90z" fill="#fff6e0" opacity=".9"/>
        <path d="M95 52 L95 135 L5 135 L5 118 Z" fill="url(#${id}b)"/><path d="M5 118 L95 52" stroke="#fff6e0" stroke-width="3"/>
        <circle cx="76" cy="28" r="22" fill="#ffffff14"/></g>
      <text x="36" y="76" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="bold" font-size="${up===10?50:62}" fill="#fff" stroke="${DK[up]}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${up}</text>
      ${dots}
      <g transform="translate(72 112) rotate(180)"><text x="0" y="12" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="bold" font-size="${dn===10?22:28}" fill="#fff" stroke="${DK[dn]}" stroke-width="2.5" paint-order="stroke" stroke-linejoin="round">${dn}</text></g></svg>`; }
  const card=(c,o={})=>`<div class="gxc ${o.cls||''}" ${o.attr||''}>${svg(c)}</div>`;
  const back=(cls='')=>`<div class="gxc back ${cls}"><svg viewBox="0 0 100 140"><rect x="1.5" y="1.5" width="97" height="137" rx="12" fill="#fff6e0" stroke="#c9a85a" stroke-width="2"/><rect x="7" y="7" width="86" height="126" rx="8" fill="#b2262e"/><path d="M50 30 L80 70 H20z" fill="#f6d36b"/><rect x="26" y="70" width="48" height="34" fill="#f6d36b"/><path d="M50 30 v-14 l12 5 l-12 4" fill="#fff6e0"/></svg></div>`;
  return {COL,card,back,svg};
})();
