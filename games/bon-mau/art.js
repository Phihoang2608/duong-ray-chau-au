/* ===================== BỐN MÀU — BỘ BÀI PHẲNG, THIẾT KẾ RIÊNG CỦA 1 VÁN BOARD GAME =====================
   Mỗi màu đi với một hình: đỏ = tròn, vàng = sao, xanh lá = chiếc lá, xanh dương = giọt nước.
   Người khó phân biệt màu vẫn nhìn hình mà đánh được. Không dùng logo, chữ hay bố cục của hãng nào. */
const BMArt=(()=>{
  const INK='#2a2d4a', F=`font-family="'Baloo 2','Be Vietnam Pro',system-ui,sans-serif" font-weight="800" text-anchor="middle"`;
  /* nền lá, hình chìm, màu chữ */
  const COL={ r:['#f25a56','#dc4340','#fff'], y:['#f9c22e','#eda90c','#4a2f00'], g:['#34b87a','#229a61','#fff'], b:['#4491f2','#2b75d6','#fff'] };
  const star=(()=>{ let p=''; for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2, q=i%2?50:84; p+=(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q+5).toFixed(1); } return p+'Z'; })();
  /* hình của từng màu, vẽ quanh (0,0), cao khoảng 180 */
  const SHAPE={
    r:f=>`<circle r="80" fill="${f}"/>`,
    y:f=>`<path d="${star}" fill="${f}" stroke="${f}" stroke-width="26" stroke-linejoin="round"/>`,
    g:f=>`<path d="M58 -86C92 -30 88 34 42 66 8 90 -38 82 -62 92 -92 40 -90 -22 -46 -56 -14 -80 30 -72 58 -86Z" fill="${f}"/>`,
    b:f=>`<path d="M0 -98C22 -58 76 -18 76 26A76 68 0 0 1 -76 26C-76 -18 -22 -58 0 -98Z" fill="${f}"/>` };
  const shape=(c,x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${SHAPE[c](f||COL[c][0])}</g>`;
  const bon=(s,d,f)=>shape('r',-d,-d,s,f)+shape('y',d,-d,s,f)+shape('g',-d,d,s,f)+shape('b',d,d,s,f);
  /* biểu tượng ở giữa lá */
  const ICON={
    S:t=>`<g fill="none" stroke="${t}" stroke-width="17" stroke-linecap="round"><circle r="43"/><path d="M-29 29L29 -29"/></g>`,
    R:t=>`<g fill="none" stroke="${t}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><path d="M-40 -20H38M18 -42L40 -20L18 2"/><path d="M40 28H-38M-18 6L-40 28L-18 50"/></g>`,
    D:t=>`<text y="33" ${F} font-size="98" fill="${t}">+2</text>` };
  const goc=(k,t)=>{ const g=k==='S'?`<g transform="translate(34 36) scale(.36)">${ICON.S(t)}</g>`:k==='R'?`<g transform="translate(34 34) scale(.38)">${ICON.R(t)}</g>`
      :`<text x="${k==='D'?37:32}" y="51" ${F} font-size="${k==='D'?40:46}" fill="${t}">${k==='D'?'+2':k}</text>${k==='6'||k==='9'?`<rect x="21" y="57" width="22" height="5" rx="2.5" fill="${t}"/>`:''}`;
    return g+`<g transform="rotate(180 100 140)">${g}</g>`; };
  function face(id){ const c=id[0], k=id[1];
    if(c==='k'){ const f=k==='F', g=f?`<text x="38" y="51" ${F} font-size="40" fill="#fff">+4</text>`:`<g transform="translate(34 34)">${bon(.105,11)}</g>`;
      return `<rect width="200" height="280" fill="${INK}"/><g transform="translate(100 140)">${bon(f?.36:.4,f?42:40)}${f?`<circle r="47" fill="${INK}"/><text x="-3" y="22" ${F} font-size="64" fill="#fff">+4</text>`:''}</g>${g}<g transform="rotate(180 100 140)">${g}</g>`; }
    const [nen,chim,t]=COL[c], num=k>='0'&&k<='9';
    return `<rect width="200" height="280" fill="${nen}"/>${shape(c,100,140,.98,chim)}<g transform="translate(100 ${c==='b'?148:140})">${num?`<text y="46" ${F} font-size="136" fill="${t}">${k}</text>${k==='6'||k==='9'?`<rect x="-22" y="56" width="44" height="8" rx="4" fill="${t}"/>`:''}`:ICON[k](t)}</g>${goc(k,t)}`; }
  let done=false;
  function defs(){ if(done||document.getElementById('bm-defs')) return; done=true;
    const ids=[]; BM.COLORS.forEach(c=>{ for(let n=0;n<=9;n++) ids.push(c+n); ['S','R','D'].forEach(k=>ids.push(c+k)); }); ids.push('kW','kF');
    let s=''; ids.forEach(id=>{ s+=`<symbol id="bmc-${id}" viewBox="0 0 200 280">${face(id)}</symbol>`; });
    s+=`<symbol id="bmc-back" viewBox="0 0 200 280"><rect width="200" height="280" fill="#6a62d6"/><rect x="18" y="18" width="164" height="244" rx="20" fill="none" stroke="#857eea" stroke-width="5"/><g transform="translate(100 140)">${bon(.36,40,'#fff')}</g></symbol>`;
    const d=document.createElement('div'); d.id='bm-defs'; d.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${s}</defs></svg>`; document.body.appendChild(d); }
  function card(id,o){ o=o||{}; return `<div class="mc k-${id} c-${id[0]} ${o.cls||''}" data-id="${id}"><div class="art"><svg viewBox="0 0 200 280" preserveAspectRatio="xMidYMid slice"><use href="#bmc-${id}"/></svg></div>${o.badge?`<i class="bdg">${o.badge}</i>`:''}</div>`; }
  function back(cls){ return card('back',{cls:'back '+(cls||'')}); }
  /* hình nhỏ báo màu đang chơi */
  function dot(c){ return `<svg class="cdot" viewBox="-105 -105 210 210" aria-hidden="true">${SHAPE[c](COL[c][0])}</svg>`; }
  return { defs, card, back, dot, COL };
})();
