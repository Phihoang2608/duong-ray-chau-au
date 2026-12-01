/* ===================== SIDE EFFECTS — LÁ BÀI TAROT (ảnh) ===================== */
const SEArt=(()=>{
  const B='assets/tarot/web/';
  const P={};
  function defs(){}
  function src(c){ const k=c[0], key=c.slice(2);
    if(k==='d') return B+'dis_'+key+'.webp'; if(k==='r') return B+'drug_'+key+'.webp'; if(k==='t') return B+'ther.webp'; return B+'epi.webp'; }
  /* ký hiệu tròn: phải = thuốc của bệnh, trái = tác dụng phụ (nhìn xa vẫn nhận ra bằng màu + biểu tượng) */
  function em(d,kind){ const D=SE.D[d]; if(!D) return ''; const f=kind==='drug'?'drug_'+d:'dis_'+d; return `<i class="em ${kind||''}" style="--c:${D.c};background-image:url(${B}${f}.webp)"></i>`; }
  function badges(c){ const k=c[0], x=c.slice(2), D=SE.D[x]; if(!D||k!=='r') return '';
    const left=k==='r'?D.cause:SE.K.filter(y=>SE.D[y].cause.includes(x));
    const right=D.drug?em(x,'drug'):`<i class="em drug" style="--c:#7ad0a0;background-image:url(${B}ther.webp)"></i>`;
    return left.length?`<div class="bd l">${left.map(y=>em(y)).join('')}</div>`:''; }
  function card(c,o){ o=o||{}; const img=`<img class="sec ${o.cls||''}" src="${src(c)}" alt="" draggable="false" loading="eager" ${o.attr||''}>`;
    const b=o.nobadge?'':badges(c); return b?`<div class="cw">${img}${b}</div>`:img; }
  function psy(d,tr,cls,attr){ const D=SE.D[d]||{};
    if(!tr) return `<div class="secw ${cls||''}" ${attr||''}>${card('d:'+d)}</div>`;
    return `<div class="secw tr ${cls||''}" ${attr||''}>${card('d:'+d,{nobadge:1})}<div class="ovl">${D.drug?card('r:'+d):`<img class="sec" src="${B}ther.webp" alt="" draggable="false">`}</div><span class="done">ĐÃ CHỮA</span></div>`; }
  function back(cls){ return `<img class="sec back ${cls||''}" src="${B}back_s.webp" alt="" draggable="false">`; }
  /* nạp trước toàn bộ ảnh bài ngay khi vào trang */
  try{ const names=['ther','epi','back_s']; SE.K.forEach(k=>{ names.push('dis_'+k); if(SE.D[k].drug) names.push('drug_'+k); }); names.forEach(n=>{ const i=new Image(); i.decoding='async'; i.src=B+n+'.webp'; (window.__sePre=window.__sePre||[]).push(i); }); }catch(e){}
  const capsule=(x,y,s,rot,c1,c2)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-22" y="-9" width="22" height="18" rx="9" fill="${c1}"/><rect x="0" y="-9" width="22" height="18" rx="9" fill="${c2}"/></g>`;
  function logo(w){ return `<svg viewBox="0 0 120 60" width="${w||90}" xmlns="http://www.w3.org/2000/svg">${capsule(60,30,1.8,-25,'#8e2a2a','#e8dcc0')}</svg>`; }
  return { P, em, card, psy, back, logo, capsule, defs, src };
})();
