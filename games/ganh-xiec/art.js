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
  const pad=n=>String(n).padStart(2,'0');
  function svg(c){ const a=c.v[0], b=c.v[1], lo=Math.min(a,b), hi=Math.max(a,b);
    return `<img src="assets/cards/la-${pad(lo)}-${pad(hi)}.webp" class="${a>b?'inv':''}" alt="${a}-${b}" draggable="false" decoding="async">`; }
  const card=(c,o={})=>`<div class="gxc ${(o.u!=null?o.u:c.u)?'fl':''} ${o.cls||''}" ${o.attr||''} ${o.style?`style="${o.style}"`:''}>${svg(c)}</div>`;
  const back=(cls='',st='')=>`<div class="gxc back ${cls}" style="${st}"><img src="assets/cards/mat-sau.webp" alt="" draggable="false" decoding="async"></div>`;
  return {COL,card,back,svg};
})();
