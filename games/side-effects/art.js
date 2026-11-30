/* ===================== SIDE EFFECTS — LÁ BÀI TAROT (ảnh) ===================== */
const SEArt=(()=>{
  const B='assets/tarot/web/';
  const P={};
  function defs(){}
  function src(c){ const k=c[0], key=c.slice(2);
    if(k==='d') return B+'dis_'+key+'.webp'; if(k==='r') return B+'drug_'+key+'.webp'; if(k==='t') return B+'ther.webp'; return B+'epi.webp'; }
  function card(c,o){ o=o||{}; return `<img class="sec ${o.cls||''}" src="${src(c)}" alt="" draggable="false" loading="eager" ${o.attr||''}>`; }
  function psy(d,tr,cls,attr){ const D=SE.D[d]||{};
    return `<div class="secw ${cls||''} ${tr?'tr':''}" ${attr||''}><img class="sec" src="${B}dis_${d}.webp" alt="" draggable="false">${tr?`<div class="stamp"><img src="${D.drug?B+'drug_'+d+'.webp':B+'ther.webp'}" alt=""><b>ĐÃ CHỮA</b></div>`:''}</div>`; }
  function back(cls){ return `<img class="sec back ${cls||''}" src="${B}back.webp?v=4" alt="" draggable="false">`; }
  const capsule=(x,y,s,rot,c1,c2)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-22" y="-9" width="22" height="18" rx="9" fill="${c1}"/><rect x="0" y="-9" width="22" height="18" rx="9" fill="${c2}"/></g>`;
  function logo(w){ return `<svg viewBox="0 0 120 60" width="${w||90}" xmlns="http://www.w3.org/2000/svg">${capsule(60,30,1.8,-25,'#8e2a2a','#e8dcc0')}</svg>`; }
  return { P, card, psy, back, logo, capsule, defs, src };
})();
