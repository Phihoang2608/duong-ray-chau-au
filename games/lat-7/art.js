/* ===================== LẬT 7 — hình lá bài =====================
   Nền lá bài là ảnh vẽ sẵn (assets/cards/*.webp); số và chữ vẽ bằng SVG phía trên nên luôn sắc nét ở mọi cỡ. */
const L7ART=(()=>{
  const COL=['#7d8294','#e8504a','#f28a30','#f2b632','#b4c42e','#5fbf4a','#2fb27e','#22b3c4','#3a8fe0','#5a6be0','#8d5bd6','#c05bc2','#e0559a'];
  const DK  =['#40445a','#8f1f1a','#954a0c','#8a6208','#5f6c10','#2a7418','#126c4a','#0b6471','#144f93','#2a3590','#522a8c','#7a2a7c','#8f1f58'];
  const mix=(h,t)=>{ const n=parseInt(h.slice(1),16), f=a=>Math.round(a+(255-a)*t).toString(16).padStart(2,'0'); return '#'+f(n>>16)+f((n>>8)&255)+f(n&255); };
  const F='font-family="\'Times New Roman\',Times,Georgia,serif" font-weight="bold"';
  const IMG='assets/cards/';
  const wrap=(cls,id,img,svg,tp)=>`<div class="f7c ${cls}" ${id?`data-id="${id}"`:''} ${tp?`data-tp="${tp}"`:''}><img src="${IMG}${img}.webp" alt="" draggable="false"><svg viewBox="0 0 100 140" aria-hidden="true">${svg}</svg></div>`;

  /* chữ số lớn: viền kem ngoài, viền tối, tô chuyển màu, bóng đổ, ánh sáng */
  function bigText(id,txt,col,dk,x,y,fs,light){
    const lt=mix(col,.5), tx=`x="${x}" y="${y}" text-anchor="middle" ${F} font-size="${fs}"`;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light||lt}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs>
      <text ${tx} dx="1.6" dy="2.6" fill="${dk}" fill-opacity=".38" stroke="${dk}" stroke-opacity=".38" stroke-width="6" stroke-linejoin="round">${txt}</text>
      <text ${tx} fill="#fff7dc" stroke="#fff7dc" stroke-width="6.4" stroke-linejoin="round">${txt}</text>
      <text ${tx} fill="${dk}" stroke="${dk}" stroke-width="4.4" stroke-linejoin="round">${txt}</text>
      <text ${tx} fill="url(#${id})" stroke="url(#${id})" stroke-width=".6">${txt}</text>
      <text ${tx} fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".7" transform="translate(-.5 -.7)">${txt}</text>`; }
  const cornerT=(txt,col,dk,big)=>{ const fs=big?7.6:10.4, dy=fs*.36, st='text-anchor="middle" '+F+' font-size="'+fs+'" fill="'+dk+'" stroke="#fff7dc" stroke-width=".9" paint-order="stroke" stroke-linejoin="round"';
    return `<text x="13.8" y="${14+dy}" ${st}>${txt}</text><text x="87" y="${126+dy}" ${st}>${txt}</text>`; };

  const gem=(id,x,y,col,dk)=>`<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="5.7" fill="url(#${id})" stroke="#fff7dc" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="5.7" fill="none" stroke="${dk}" stroke-opacity=".55" stroke-width=".4"/>`;
  const gems=(id,col,dk)=>gem(id+'a',86.2,14,col,dk)+gem(id+'b',13,126,col,dk);

  const numSvg=v=>{ const big=v>=10; return bigText('g'+v,v,COL[v],DK[v],50,big?93:106,big?74:112)+cornerT(v,COL[v],DK[v],big)+gems('ge'+v,COL[v],DK[v]); };
  const num=(c,o={})=>wrap('n '+(c.v>=10?'w2 ':'')+(o.cls||''),c.id,'f'+c.v,numSvg(c.v),'n'+c.v);

  const modLabel=c=>c.t==='x'?'×2':'+'+c.v;
  const modSvg=t=>{ const long=t.length>2, fs=long?46:t==='×2'?62:64;
    return bigText('gm'+t,t,'#e39a14','#5a2c00',50,long?78:82,fs,'#ffe38a')
      +gem('gmA'+t,13.8,14,'#e39a14','#5a2c00')+gem('gmB'+t,86.2,14,'#e39a14','#5a2c00')+`<text x="50" y="130.6" text-anchor="middle" ${F} font-size="11" fill="#ffe9a8" textLength="52" lengthAdjust="spacing">THƯỞNG</text>`; };
  const mod=(c,o={})=>wrap('m '+(o.cls||''),c.id,'fm',modSvg(modLabel(c)),c.t==='x'?'mx':'m'+c.v);

  const ACT={freeze:['ffreeze','ĐÓNG BĂNG',11,58],flip3:['fflip3','LẬT BA',12,44],second:['fsecond','CƠ HỘI THỨ HAI',9.5,72]};
  const act=(c,o={})=>{ const a=ACT[c.t];
    return wrap('a '+c.t+' '+(o.cls||''),c.id,a[0],`<text x="50" y="${126.8+a[2]*.35}" text-anchor="middle" ${F} font-size="${a[2]}" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width=".5" textLength="${a[3]}" lengthAdjust="spacingAndGlyphs">${a[1]}</text>`,'a'+c.t); };

  const card=(c,o)=>c.k==='n'?num(c,o):c.k==='m'?mod(c,o):act(c,o);
  const back=(o={})=>wrap('back '+(o.cls||''),'','fback',bigText('gb','7','#e6a41e','#5a2c00',50,87,62,'#ffe38a'),'back');
  const mini=v=>wrap('n sm '+(v>=10?'w2':''),'','f'+v,numSvg(v),'n'+v);
  const miniMod=t=>wrap('m sm','','fm',modSvg(t),t==='×2'?'mx':'m'+String(t).replace('+',''));
  return {COL,DK,card,num,mod,act,back,mini,miniMod};
})();
