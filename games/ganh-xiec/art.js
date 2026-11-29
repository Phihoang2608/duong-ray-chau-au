/* ===================== GÁNH XIẾC — hình lá bài (tự vẽ bằng SVG) =====================
   Lá bài có 2 số ở 2 đầu, đối xứng khi xoay 180°. Lá "lật" chỉ là xoay lá 180°. */
const GXART=(()=>{
  const COL=['','#e4572e','#f09a14','#e8c524','#7fba3a','#2fa86b','#1fa5b8','#3a7bd5','#6a5acd','#b04fc9','#e0457b'];
  const DK=['','#8f2a12','#9a5a06','#8a7508','#47701a','#14663f','#0d6471','#1f4a95','#3a2f94','#702a86','#8c1f4c'];
  function half(n,id){ const two=n===10;
    const pips=[...Array(n)].map((_,i)=>{ const c=i%5,r=Math.floor(i/5); return `<circle cx="${59+c*8.6}" cy="${27+r*9}" r="2.7" fill="#ffffffd9"/>`; }).join('');
    return `<polygon points="5,5 95,5 95,45 5,95" fill="url(#${id})"/>
      <path d="M5 5 H95 V8 q-5.6 7 -11.25 0 t-11.25 0 t-11.25 0 t-11.25 0 t-11.25 0 t-11.25 0 t-11.25 0 t-11.25 0 Z" fill="#fff6e0" opacity=".92"/>
      <circle cx="26" cy="44" r="23" fill="#ffffff1a"/>${pips}
      <text x="${two?30:29}" y="${two?66:71}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="bold" font-size="${two?42:58}" fill="#fff" stroke="${DK[n]}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round">${n}</text>`; }
  function svg(c){ const a=c.v[0], b=c.v[1], id='gx'+a+'_'+b;
    const gr=(k,n)=>`<linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COL[n]}"/><stop offset="1" stop-color="${DK[n]}"/></linearGradient>`;
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${gr(id+'a',a)}${gr(id+'b',b)}<clipPath id="${id}c"><rect x="5" y="5" width="90" height="130" rx="9"/></clipPath></defs>
      <rect x="1.5" y="1.5" width="97" height="137" rx="12" fill="#fff6e0" stroke="#c9a85a" stroke-width="2"/>
      <g clip-path="url(#${id}c)">${half(a,id+'a')}<g transform="rotate(180 50 70)">${half(b,id+'b')}</g><path d="M5 95 L95 45" stroke="#fff6e0" stroke-width="3"/></g></svg>`; }
  const card=(c,o={})=>`<div class="gxc ${(o.u!=null?o.u:c.u)?'fl':''} ${o.cls||''}" ${o.attr||''} ${o.style?`style="${o.style}"`:''}>${svg(c)}</div>`;
  const back=(cls='',st='')=>`<div class="gxc back ${cls}" style="${st}"><svg viewBox="0 0 100 140"><rect x="1.5" y="1.5" width="97" height="137" rx="12" fill="#fff6e0" stroke="#c9a85a" stroke-width="2"/><rect x="7" y="7" width="86" height="126" rx="8" fill="#b2262e"/><path d="M50 32 L82 74 H18z" fill="#f6d36b"/><rect x="25" y="74" width="50" height="34" fill="#f6d36b"/><path d="M50 32 v-14 l13 5 l-13 4" fill="#fff6e0"/><path d="M42 108 v-18 q8 -10 16 0 v18z" fill="#7f1a21"/></svg></div>`;
  return {COL,card,back,svg};
})();
