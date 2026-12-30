/* ===================== BẮN! MIỀN VIỄN TÂY — HÌNH VẼ (SVG tự vẽ) ===================== */
const BGART=(()=>{
  let uid=0; const U=p=>p+(++uid);
  /* ---------- biểu tượng minh hoạ cho từng loại lá (viewBox 0 0 100 100) ---------- */
  const WOOD='#8a5a2b', WOOD2='#5e3a18', IRON='#4a4f57', IRON2='#2a2d33', GOLD='#e0b04a', CREAM='#fff4d6';
  const revolver=(x,y,s,rot,c)=>`<g transform="translate(${x} ${y}) rotate(${rot||0}) scale(${s})">
    <path d="M-34-6h46l6-5h8v7h-6v6h-58z" fill="${c||IRON}" stroke="${IRON2}" stroke-width="2"/>
    <rect x="-8" y="-10" width="18" height="16" rx="5" fill="${IRON}" stroke="${IRON2}" stroke-width="2"/>
    <circle cx="-2" cy="-2" r="2" fill="${IRON2}"/><circle cx="5" cy="-2" r="2" fill="${IRON2}"/>
    <path d="M10 4c3 0 6 2 7 6l4 18c1 4-2 7-6 7h-6c-3 0-5-2-5-5l-2-16z" fill="${WOOD}" stroke="${WOOD2}" stroke-width="2"/>
    <path d="M2 4q2 9-4 10" fill="none" stroke="${IRON2}" stroke-width="2.5"/><path d="M-36-6v-4h4v4" fill="${IRON2}"/></g>`;
  const rifle=(len,c)=>`<g transform="rotate(-18 50 50)"><rect x="${50-len/2}" y="44" width="${len}" height="6" rx="2" fill="${IRON}" stroke="${IRON2}" stroke-width="1.6"/>
    <path d="M${50+len/2-26} 46h24l6 3-2 13h-10l-6-7h-12z" fill="${WOOD}" stroke="${WOOD2}" stroke-width="1.8"/>
    <rect x="${50+len/2-34}" y="49" width="10" height="6" rx="2" fill="${IRON2}"/>
    <path d="M${50+len/2-30} 55q2 6 7 5" fill="none" stroke="${IRON2}" stroke-width="2"/>
    ${len>70?`<rect x="${50-len/2+12}" y="38" width="22" height="5" rx="2.5" fill="${IRON2}"/><circle cx="${50-len/2+12}" cy="40.5" r="3.5" fill="#9fd3ff" stroke="${IRON2}" stroke-width="1.5"/>`:''}</g>`;
  const burst=(x,y,r,c)=>{ let d=''; for(let k=0;k<16;k++){ const a=k/16*Math.PI*2, rr=k%2?r*.5:r; d+=(k?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1); } return `<path d="${d}z" fill="${c||'#ffcf3a'}" stroke="#d2541a" stroke-width="2" stroke-linejoin="round"/>`; };
  const ICON={
    bang:()=>`${burst(30,40,26)}<text x="30" y="46" font-size="15" text-anchor="middle" font-weight="bold" fill="#b3200f" font-family="Times New Roman">BẮN!</text>${revolver(64,58,1,-12)}`,
    missed:()=>`<path d="M14 40h30M8 50h36M16 60h28" stroke="#b08b5a" stroke-width="3" stroke-linecap="round" opacity=".7"/><g transform="translate(52 50) rotate(-6)"><path d="M0-7h18q12 0 14 7q-2 7-14 7h-18z" fill="#d8a243" stroke="#7a5518" stroke-width="2"/><rect x="-10" y="-7" width="12" height="14" fill="#c2873a" stroke="#7a5518" stroke-width="2"/></g>
      <g transform="translate(70 24)"><ellipse cx="0" cy="10" rx="22" ry="5" fill="#6b4423"/><path d="M-12 10q0-16 12-16t12 16z" fill="#7d5130" stroke="#3f2611" stroke-width="2"/><circle cx="4" cy="2" r="3" fill="#2b1708"/></g>`,
    beer:()=>`<path d="M28 34h36v44q0 6-6 6H34q-6 0-6-6z" fill="#f3b23a" stroke="#7a4a12" stroke-width="2.5"/><path d="M64 44h8q8 0 8 10v8q0 10-8 10h-8" fill="none" stroke="#7a4a12" stroke-width="5"/>
      <path d="M33 42v34M41 42v34M49 42v34M57 42v34" stroke="#ffd36e" stroke-width="2" opacity=".7"/><path d="M24 36q0-14 12-12q4-10 14-4q10-6 14 4q10 0 8 12z" fill="#fffaf0" stroke="#c9b58c" stroke-width="2"/><circle cx="38" cy="58" r="2" fill="#fff4c4"/><circle cx="52" cy="66" r="1.6" fill="#fff4c4"/>`,
    panic:()=>`<circle cx="50" cy="48" r="28" fill="#e8b98a" stroke="#6a4020" stroke-width="2.5"/><path d="M22 52q28 10 56 0v14q-28 18-56 0z" fill="#b8312b" stroke="#6e1612" stroke-width="2.5"/><circle cx="42" cy="58" r="2" fill="#fff" opacity=".6"/><circle cx="58" cy="62" r="2" fill="#fff" opacity=".6"/>
      <path d="M22 30q28-22 56 0" fill="#3a2a1c"/><ellipse cx="50" cy="26" rx="34" ry="6" fill="#3a2a1c"/><path d="M33 20q17-22 34 0" fill="#4a3624"/><circle cx="40" cy="44" r="3.4" fill="#1d1208"/><circle cx="60" cy="44" r="3.4" fill="#1d1208"/><path d="M34 38l10 3M66 38l-10 3" stroke="#1d1208" stroke-width="2.5" stroke-linecap="round"/>`,
    cat:()=>`<g transform="rotate(-14 46 50)"><rect x="24" y="24" width="38" height="52" rx="5" fill="#fff4d6" stroke="#6b3e1e" stroke-width="2.5"/><path d="M30 40h26M30 48h20M30 56h24" stroke="#c9a06a" stroke-width="2"/></g>
      <path d="M58 30l26 40M84 30L58 70" stroke="#c0261a" stroke-width="7" stroke-linecap="round"/><path d="M14 74q10-8 20 0" fill="none" stroke="#8a5a2b" stroke-width="3"/>`,
    stage:()=>`<rect x="18" y="30" width="56" height="30" rx="5" fill="#a0522d" stroke="#4a2410" stroke-width="2.5"/><rect x="24" y="35" width="16" height="12" rx="2" fill="#ffe7a6" stroke="#4a2410" stroke-width="1.5"/><rect x="46" y="35" width="16" height="12" rx="2" fill="#ffe7a6" stroke="#4a2410" stroke-width="1.5"/>
      <path d="M14 30h64l-4-8H18z" fill="#5e3a18"/><rect x="26" y="16" width="34" height="8" rx="2" fill="#c08a4a" stroke="#4a2410" stroke-width="1.5"/>
      ${[30,66].map(x=>`<circle cx="${x}" cy="68" r="11" fill="none" stroke="#3a220e" stroke-width="3.5"/><circle cx="${x}" cy="68" r="2.5" fill="#3a220e"/><path d="M${x-10} 68h20M${x} 58v20M${x-7} 61l14 14M${x+7} 61l-14 14" stroke="#3a220e" stroke-width="1.6"/>`).join('')}<path d="M74 50l14-6" stroke="#5e3a18" stroke-width="3"/>`,
    wells:()=>`<rect x="20" y="40" width="60" height="38" rx="4" fill="#7d4f24" stroke="#3a220e" stroke-width="2.5"/><path d="M20 40q30-24 60 0z" fill="#9a6532" stroke="#3a220e" stroke-width="2.5"/><path d="M20 52h60M34 40v38M66 40v38" stroke="#3a220e" stroke-width="2.5"/>
      <rect x="44" y="48" width="12" height="14" rx="2" fill="${GOLD}" stroke="#6b4a10" stroke-width="2"/><circle cx="50" cy="55" r="2" fill="#3a220e"/>${[[28,26],[50,18],[72,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${GOLD}" stroke="#8a6414" stroke-width="2"/><text x="${x}" y="${y+3.5}" font-size="9" text-anchor="middle" fill="#7a5410" font-weight="bold">$</text>`).join('')}`,
    gatling:()=>`<g transform="rotate(-8 50 50)">${[0,1,2,3].map(k=>`<rect x="40" y="${34+k*5}" width="46" height="4" rx="2" fill="${IRON}" stroke="${IRON2}" stroke-width="1"/>`).join('')}<rect x="30" y="30" width="16" height="26" rx="3" fill="${GOLD}" stroke="#7a5410" stroke-width="2"/><path d="M30 43h-10l-4 6" fill="none" stroke="${IRON2}" stroke-width="3"/></g>
      ${burst(88,36,10)}<circle cx="34" cy="72" r="13" fill="none" stroke="${WOOD2}" stroke-width="4"/><path d="M34 59v26M21 72h26" stroke="${WOOD2}" stroke-width="2"/><path d="M30 58l-12 24h32z" fill="none" stroke="${WOOD2}" stroke-width="3"/>`,
    indians:()=>[[-28],[28],[0]].map(([r],k)=>`<g transform="rotate(${r} 50 50)"><path d="M50 14v66" stroke="#7a4a22" stroke-width="3.5"/><path d="M50 8l-6 12h12z" fill="${IRON}" stroke="${IRON2}" stroke-width="1.5"/>
      <path d="M50 70l-8 14M50 74l-8 14M50 70l8 14M50 74l8 14" stroke="${['#c0261a','#e0a62c','#2e7d4f'][k]}" stroke-width="3.5" stroke-linecap="round"/></g>`).join(''),
    duel:()=>`${revolver(40,46,.9,35)}${revolver(60,46,.9,145)}<circle cx="50" cy="28" r="6" fill="#ffcf3a" stroke="#d2541a" stroke-width="2"/>`,
    store:()=>`<path d="M14 36h72l-6-16H20z" fill="#c0392b" stroke="#5e1a12" stroke-width="2"/><path d="M26 20l-4 16M38 20l-2 16M50 20v16M62 20l2 16M74 20l4 16" stroke="#fff3d6" stroke-width="5"/>
      <path d="M14 36q6 8 12 0q6 8 12 0q6 8 12 0q6 8 12 0q6 8 12 0q6 8 12 0" fill="#c0392b" stroke="#5e1a12" stroke-width="2"/><rect x="18" y="44" width="64" height="34" fill="#a26a35" stroke="#4a2a10" stroke-width="2.5"/>
      <circle cx="32" cy="56" r="7" fill="#e63b2e"/><circle cx="46" cy="58" r="6" fill="#f0a020"/><rect x="56" y="50" width="16" height="14" rx="2" fill="#f3e3b5" stroke="#6b4a24" stroke-width="1.5"/><path d="M24 70h52" stroke="#4a2a10" stroke-width="2"/>`,
    saloon:()=>`<rect x="14" y="18" width="72" height="66" fill="#3a2410"/><text x="50" y="30" font-size="11" text-anchor="middle" fill="${GOLD}" font-weight="bold" font-family="Times New Roman">SALOON</text>
      ${[0,1].map(k=>`<path d="M${k?52:18} 40h30v32h-30z" fill="#b97a3e" stroke="#4a2a10" stroke-width="2.5"/><path d="M${k?56:22} 46h22M${k?56:22} 52h22M${k?56:22} 58h22M${k?56:22} 64h22" stroke="#7a4a1e" stroke-width="2"/>`).join('')}<path d="M18 40q16-8 30 0M52 40q14-8 30 0" fill="#b97a3e" stroke="#4a2a10" stroke-width="2"/>`,
    barrel:()=>`<path d="M30 16h40q8 34 0 68H30q-8-34 0-68z" fill="#a0612b" stroke="#4a2a10" stroke-width="2.5"/><path d="M40 16q-4 34 0 68M50 16v68M60 16q4 34 0 68" stroke="#6e3e16" stroke-width="2"/>
      <path d="M26 30h48M24 50h52M26 70h48" stroke="${IRON}" stroke-width="5"/><path d="M26 30h48M24 50h52M26 70h48" stroke="#8a929c" stroke-width="1.5"/>`,
    scope:()=>`<g transform="rotate(-20 50 50)"><rect x="14" y="42" width="72" height="14" rx="7" fill="${IRON}" stroke="${IRON2}" stroke-width="2"/><rect x="40" y="36" width="10" height="6" fill="${IRON2}"/><rect x="58" y="36" width="10" height="6" fill="${IRON2}"/></g>
      <circle cx="24" cy="66" r="16" fill="#cfe9ff" stroke="${IRON2}" stroke-width="4"/><path d="M24 52v28M10 66h28" stroke="#b3200f" stroke-width="2"/><circle cx="24" cy="66" r="6" fill="none" stroke="#b3200f" stroke-width="1.6"/>`,
    mustang:()=>`<path d="M30 86q-2-26 8-40q-4-10 0-22q8 2 12 10q12-2 22 8l14 18q2 6-4 8l-10-2q-6 0-10-6l-4 2q4 12 0 24z" fill="#9a5b2c" stroke="#3e1f0b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M38 24q-14 10-12 34q-8-14 2-30q4-6 10-4z" fill="#3e2412"/><path d="M42 30q-8 14-8 30" stroke="#3e2412" stroke-width="5" fill="none"/><circle cx="62" cy="44" r="3" fill="#1d1208"/><path d="M78 66l-6 2" stroke="#1d1208" stroke-width="2"/><path d="M36 26l-4-10 8 6" fill="#9a5b2c" stroke="#3e1f0b" stroke-width="2"/>`,
    jail:()=>`<rect x="16" y="16" width="68" height="68" rx="6" fill="#4a3a2a" stroke="#22180e" stroke-width="3"/><rect x="24" y="24" width="52" height="52" fill="#1c1510"/><circle cx="50" cy="44" r="12" fill="#d9a67a"/><rect x="40" y="56" width="20" height="20" fill="#e0e0e0"/><path d="M40 62h20M40 68h20" stroke="#333" stroke-width="3"/>
      ${[30,40,50,60,70].map(x=>`<rect x="${x-2}" y="24" width="4" height="52" fill="#8a929c" stroke="#3a3f45" stroke-width="1"/>`).join('')}<rect x="24" y="46" width="52" height="4" fill="#8a929c"/>`,
    dyn:()=>`${[0,1,2].map(k=>`<rect x="${30+k*13}" y="36" width="12" height="46" rx="3" fill="#c0261a" stroke="#5e0e08" stroke-width="2"/>`).join('')}<rect x="27" y="52" width="46" height="7" fill="#d9c08a" stroke="#6b4a24" stroke-width="1.5"/>
      <path d="M49 36q2-14 14-16q8-2 10-10" fill="none" stroke="#3a2a1a" stroke-width="2.5"/>${burst(74,12,9,'#ffe15a')}<text x="50" y="78" font-size="8" text-anchor="middle" fill="#ffe7c2" font-weight="bold">TNT</text>`,
    volc:()=>`${revolver(52,54,1.05,-8,'#6b5a3a')}${burst(14,42,9)}${burst(20,58,7)}`,
    scho:()=>`${revolver(54,52,1.08,-10)}`,
    remi:()=>rifle(64),
    carb:()=>rifle(74),
    winc:()=>rifle(86)};
  /* biểu tượng vẽ tay cho lá bài bản mở rộng Dodge City (không có ảnh webp) */
  const ICONX={
    dodge:()=>`<path d="M14 78q22-6 30-30t42-26" fill="none" stroke="#b3200f" stroke-width="5" stroke-dasharray="3 8" stroke-linecap="round"/><path d="M82 14l8 10-12 2z" fill="#b3200f"/>
      <g transform="translate(46 44) rotate(-12)"><ellipse cx="0" cy="-14" rx="16" ry="4" fill="#8a5a2b" stroke="#3e1f0b" stroke-width="2"/><path d="M-9-14q0-12 9-12t9 12z" fill="#8a5a2b" stroke="#3e1f0b" stroke-width="2"/><circle cx="0" cy="-2" r="7" fill="#d9a67a" stroke="#3e1f0b" stroke-width="2"/><path d="M-7 5l-10 20M7 5l12 12M-3 5v16l-8 14M3 5v16l10 14" stroke="#3b2a1a" stroke-width="5" stroke-linecap="round" fill="none"/></g>`,
    punch:()=>`<path d="M26 44q0-10 8-10h34q10 0 10 10v22q0 14-14 14H42q-16 0-16-14z" fill="#e0b088" stroke="#5a3a1c" stroke-width="3"/><path d="M38 34v18M50 34v18M62 34v18M26 52h44" stroke="#5a3a1c" stroke-width="2.5" fill="none"/><path d="M26 60l-10 4v14l12 2" fill="#d9a67a" stroke="#5a3a1c" stroke-width="3"/>${burst(80,22,13,'#ffd23a')}${burst(20,26,8,'#ff8a2a')}`,
    longshot:()=>`${rifle(92)}<path d="M84 34h12M88 28v12" stroke="#b3200f" stroke-width="3"/><circle cx="90" cy="34" r="9" fill="none" stroke="#b3200f" stroke-width="2.5"/><path d="M6 76h14M26 76h14" stroke="#7a4a1e" stroke-width="3" stroke-linecap="round"/>`,
    whisky:()=>`<path d="M30 30h26l4 52H26z" fill="#d98a1e" stroke="#4a2a10" stroke-width="3"/><rect x="36" y="14" width="14" height="18" rx="3" fill="#9a5b2c" stroke="#4a2a10" stroke-width="3"/><rect x="31" y="46" width="24" height="22" fill="#fff4d6" stroke="#4a2a10" stroke-width="1.5"/><text x="43" y="61" font-size="11" text-anchor="middle" font-weight="bold" fill="#4a2a10">XXX</text>
      <path d="M64 56h22l-3 26H67z" fill="#f0b03a" fill-opacity=".85" stroke="#4a2a10" stroke-width="3"/>`,
    tequila:()=>`<path d="M22 28h56l-24 32v20h12v6H34v-6h12V60z" fill="#d6f0c2" fill-opacity=".85" stroke="#3a4a2a" stroke-width="3" stroke-linejoin="round"/><path d="M30 34h40l-9 12H39z" fill="#e9d84a" fill-opacity=".8"/><path d="M20 28h60" stroke="#fff" stroke-width="5" stroke-dasharray="2 3"/><circle cx="76" cy="24" r="11" fill="#7fc23a" stroke="#2e5a12" stroke-width="3"/><path d="M76 13v22M65 24h22" stroke="#2e5a12" stroke-width="2"/>`,
    brawl:()=>`<circle cx="50" cy="52" r="34" fill="#e8dcc0" stroke="#7a6a4a" stroke-width="3" stroke-dasharray="6 5"/><g stroke="#3a1a08" stroke-width="3" stroke-linejoin="round"><path d="M24 62q0-14 10-14h10q6 0 6 8v6q0 8-8 8H30q-6 0-6-8z" fill="#e0b088"/><path d="M76 62q0-14-10-14H56q-6 0-6 8v6q0 8 8 8h12q6 0 6-8z" fill="#d9a67a" transform="translate(-4 -14)"/></g>${burst(50,28,12,'#ffd23a')}<path d="M30 22l4 8M72 24l-4 8M16 50l8 2" stroke="#b3200f" stroke-width="3" stroke-linecap="round"/>`,
    rag:()=>`<path d="M30 80V50q0-6 5-6t5 6V34q0-6 5-6t5 6v-4q0-6 5-6t5 6v6q0-5 5-5t5 6v26q0 14-14 14H44q-14 0-14-14z" fill="#e0b088" stroke="#5a3a1c" stroke-width="3" stroke-linejoin="round"/><rect x="58" y="14" width="26" height="36" rx="3" fill="#fff4d6" stroke="#5a3a1c" stroke-width="2.5" transform="rotate(14 71 32)"/><path d="M66 24h12M64 32h14" stroke="#b3200f" stroke-width="2.5" transform="rotate(14 71 32)"/><path d="M12 70h14M10 58h12" stroke="#7a4a1e" stroke-width="3" stroke-linecap="round"/>`,
    pony:()=>`<path d="M24 86q-2-26 8-40q-4-10 0-22q8 2 12 10q14-2 24 8l12 16q2 6-4 8l-10-2q-6 0-10-6l-4 2q4 12 0 24z" fill="#b97a3e" stroke="#3e1f0b" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 24q-14 10-12 34q-8-14 2-30q4-6 10-4z" fill="#3e2412"/><circle cx="62" cy="44" r="3" fill="#1d1208"/><g stroke="#5a3a1c" stroke-width="2"><rect x="66" y="10" width="18" height="26" rx="2" fill="#fff4d6" transform="rotate(-10 75 23)"/><rect x="72" y="14" width="18" height="26" rx="2" fill="#fff4d6" transform="rotate(8 81 27)"/></g><text x="82" y="34" font-size="14" font-weight="bold" fill="#b3200f" text-anchor="middle">3</text>`,
    plate:()=>`<path d="M50 10l34 10v28q0 26-34 42Q16 74 16 48V20z" fill="#9aa3ad" stroke="${IRON2}" stroke-width="4" stroke-linejoin="round"/><path d="M50 18l26 8v22q0 20-26 34z" fill="#c4ccd4"/><circle cx="50" cy="44" r="10" fill="${GOLD}" stroke="${IRON2}" stroke-width="3"/><g fill="${IRON2}"><circle cx="28" cy="30" r="2.5"/><circle cx="72" cy="30" r="2.5"/><circle cx="50" cy="76" r="2.5"/></g>`,
    calumet:()=>`<path d="M14 72q14 10 34-6l28-26q6-6 10-2l-2-8" fill="none" stroke="#6a3d1d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M74 36q8 4 14-6l-8-8q-8 4-6 14z" fill="#8a5a2b" stroke="#3e1f0b" stroke-width="3"/><path d="M20 66l-8 8M26 70l-8 8M32 72l-8 8" stroke="#b3200f" stroke-width="3"/><path d="M76 18q-10-6 0-12t0-8" fill="none" stroke="#bbb" stroke-width="3" stroke-linecap="round"/><path d="M88 14q-10-6 0-12" fill="none" stroke="#ccc" stroke-width="3" stroke-linecap="round"/><path d="M40 60l8-14M50 62l8-12" stroke="#e8dcc0" stroke-width="3"/>`
  };
  const BG_ICONK=Object.keys(ICON);
  const BASE=(()=>{ try{ const sc=document.currentScript&&document.currentScript.src; if(sc) return sc.replace(/art\.js.*$/,''); }catch(e){} return ''; })();
  const IMG=(f,cls)=>`<img class="${cls||'bgi'}" src="${BASE}assets/${f}.webp${'?v=g6'}" alt="" draggable="false" loading="lazy">`;
  const XIMG=new Set(['dodge','punch','longshot','whisky','tequila','brawl','rag','pony','plate','calumet']); // lá Dodge City đã có ảnh
  function icon(k,cls){ return (ICON[k]||XIMG.has(k))?IMG('cd/'+k,cls):(ICONX[k]?iconSvg(k,cls):''); }
  function iconSvg(k,cls){ return `<svg viewBox="0 0 100 100" class="${cls||'bgi'}" aria-hidden="true">${(ICON[k]||ICONX[k]||ICON.bang)()}</svg>`; }

  /* ---------- lá bài ---------- */
  const T=k=>BG.TYPE[k];
  /* ký hiệu tầm bắn in ngay trên lá súng (vòng ngắm + số), đi theo lá ở mọi chỗ: trên tay, lúc rút, chồng bỏ, chợ phiên, ô trang bị */
  const gunTag=n=>`<span class="tam" title="Tầm bắn ${n}">${BGI.ic('range')}${n}</span>`;
  function card(id,cls,attr){ const C=BG.CARDS[id], t=T(C.k), red=C.s==='h'||C.s==='d';
    return `<div class="bgc ${t.blue?'blue':'brown'} k-${C.k} ${cls||''}" data-cid="${id}" ${attr||''}><div class="nm">${t.name}</div><div class="art">${icon(C.k)}</div>${t.gun?gunTag(t.gun):''}
      <div class="ft"><span class="su ${red?'red':''}">${BG_RANK(C.r)}${BG_SUIT[C.s]}</span><span class="tx">${t.sh}</span></div></div>`; }
  function back(cls){ return `<div class="bgc back ${cls||''}"><div class="bk">${IMG('cd/back','bkimg')}</div></div>`; }
  function backSvg(cls){ return `<div class="bgc back ${cls||''}"><div class="bk"><svg viewBox="0 0 60 84"><defs><pattern id="bkp" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 1l1.5 3.5L11 5l-3 2.5 1 4L6 9.5 3 11.5l1-4L1 5l3.5-.5z" fill="#a8742f" opacity=".45"/></pattern></defs>
      <rect x="3" y="3" width="54" height="78" rx="5" fill="url(#bkp)" stroke="#e0b04a" stroke-width="1.5"/><circle cx="30" cy="42" r="15" fill="#5a1408" stroke="#e0b04a" stroke-width="1.6"/>
      <text x="30" y="46.5" font-size="11" text-anchor="middle" fill="#ffd877" font-weight="bold" font-family="Times New Roman">BẮN!</text></svg></div></div>`; }

  /* ---------- chân dung nhân vật (ghép từ các phần) ---------- */
  const SKIN={a:'#f1c7a0',b:'#d9a272',c:'#a86f45',d:'#7a4a2a',e:'#e7b48a'};
  const P={ // da, tóc, mũ, áo, nền, đặc điểm
    bart:{s:'b',hair:'#4a2e18',hat:'#6b4a2a',hatS:'wide',shirt:'#7a2e1e',vest:'#3b2a1a',bg:['#f6b26b','#c0602a'],beard:'stubble',stache:'horse',band:1,scar:1,brow:'angry'},
    black:{s:'a',hair:'#1d1712',hat:'#1d1712',hatS:'flat',shirt:'#f1ece2',vest:'#1f1f24',bg:['#b23b3b','#4a0f12'],stache:'thin',tie:'#b3200f',brow:'sly',smile:1},
    cala:{s:'e',hair:'#7a3b1a',hat:'#8a5a2b',hatS:'wide',shirt:'#a83246',vest:'#5e3a18',bg:['#ffd27a','#d07a2a'],fem:1,long:1,lip:1,brow:'angry',smile:1},
    gringo:{s:'c',hair:'#2a1a10',hat:'#c9a46a',hatS:'sombrero',shirt:'#e9dcc0',vest:'#6a3d1d',bg:['#f4c06a','#a8551e'],stache:'big',brow:'angry',poncho:'#b3402a'},
    jesse:{s:'a',hair:'#3b2615',hat:'#2b2b2b',hatS:'bowler',shirt:'#e8e1d0',vest:'#5a4a7a',bg:['#9db8d8','#3c4f78'],stache:'thin',brow:'sly',smile:1},
    jour:{s:'b',hair:'#9a8a7a',hat:'#4a3a2a',hatS:'flat',shirt:'#3d5a7a',vest:'#2a2a2a',bg:['#c9d8e0','#5a7a8a'],beard:'full',beardC:'#cfc6bb',stache:'big',brow:'calm',glasses:1},
    kit:{s:'b',hair:'#6b4a2a',hat:'#8a6a3a',hatS:'wide',shirt:'#5e7a3a',vest:'#7a5a2a',bg:['#cfe3a0','#6a8a3a'],beard:'full',stache:'horse',brow:'calm',feather:1},
    lucky:{s:'a',hair:'#d9a441',hat:'#f2efe6',hatS:'wide',shirt:'#3a6aa8',vest:'#e0b04a',bg:['#ffe28a','#d49a1a'],brow:'calm',smile:1,card:1},
    paul:{s:'a',hair:'#1d1712',hat:'#3b2a20',hatS:'flat',shirt:'#3a3a3a',vest:'#1a1a1a',bg:['#8a8f9a','#2f333c'],stache:'thin',brow:'sly',cloak:'#2a2420',shadow:1},
    pedro:{s:'c',hair:'#1d1208',hat:'#d8b06a',hatS:'sombrero',shirt:'#f0e6d2',vest:'#2e6a4a',bg:['#f6d48a','#b8742a'],stache:'big',brow:'calm',smile:1,poncho:'#2e8a5a'},
    rose:{s:'a',hair:'#b3401a',hat:'#7a1f2a',hatS:'flat',shirt:'#f3e6d0',vest:'#7a1f2a',bg:['#f4b6c2','#9a3a5a'],fem:1,long:1,lip:1,brow:'calm',smile:1,patch:0,mono:1},
    sid:{s:'b',hair:'#5a5a5a',hat:'#2a2a2a',hatS:'top',shirt:'#f0ece2',vest:'#2a2a3a',bg:['#b8d8c8','#3a6a5a'],beard:'goatee',beardC:'#6a6a6a',stache:'thin',brow:'calm',glasses:1,smile:1},
    slab:{s:'a',hair:'#1d1712',hat:'#121212',hatS:'wide',shirt:'#2a2a2a',vest:'#121212',bg:['#6a6a72','#1a1a1f'],stache:'thin',brow:'angry',patch:1,scar:1},
    suzy:{s:'e',hair:'#e8c46a',hat:null,shirt:'#d84a7a',vest:'#7a1f4a',bg:['#ffd0e0','#c0507a'],fem:1,long:1,lip:1,brow:'calm',smile:1,bow:'#d84a7a'},
    vult:{s:'d',hair:'#3a3a3a',hat:'#3b2f26',hatS:'flat',shirt:'#5a4a3a',vest:'#2a2018',bg:['#c9a27a','#5a3a1e'],beard:'stubble',stache:'horse',brow:'angry',hook:1},
    willy:{s:'a',hair:'#c98a3a',hat:'#d8c08a',hatS:'wide',shirt:'#2e6aa8',vest:'#8a3a1a',bg:['#a8d8ff','#3a7ac0'],brow:'calm',smile:1,young:1,band:'#c0261a'},
    miner:{s:'b',hair:'#5a4a3a',hat:'#c9a43a',hatS:'flat',shirt:'#8a6a3a',vest:'#3a4a6a',bg:['#ffe28a','#8a6a1a'],beard:'full',beardC:'#8a6a4a',stache:'big',brow:'calm',smile:1},
    cardsharp:{s:'a',hair:'#1d1712',hat:'#1d1712',hatS:'bowler',shirt:'#f1ece2',vest:'#7a1f2a',bg:['#7ac08a','#1f5a3a'],stache:'thin',brow:'sly',smile:1,card:1,tie:'#e0b04a'},
    sniper:{s:'c',hair:'#2a1a10',hat:'#6a5a3a',hatS:'wide',shirt:'#5a6a4a',vest:'#3a3a2a',bg:['#cfe0e8','#5a7a8a'],stache:'horse',brow:'angry',glasses:1},
    priest:{s:'a',hair:'#8a8a8a',hat:'#1a1a1a',hatS:'flat',shirt:'#1a1a1a',vest:'#1a1a1a',bg:['#e8e0f0','#6a5a8a'],beard:'goatee',beardC:'#9a9a9a',brow:'calm',smile:1,tie:'#f1ece2'},
    bandit:{s:'d',hair:'#1d1208',hat:'#3a2a1a',hatS:'wide',shirt:'#5a1a1a',vest:'#1a1a1a',bg:['#e07a5a','#5a1a12'],beard:'stubble',stache:'horse',brow:'angry',scar:1,band:'#222'},
    drover:{s:'e',hair:'#6b3a1a',hat:'#b9884a',hatS:'wide',shirt:'#a8503a',vest:'#6a4a2a',bg:['#f0d49a','#9a6a2a'],stache:'big',brow:'calm',smile:1,band:'#e0b04a'},
    gambler:{s:'a',hair:'#d9a441',hat:'#2a2a2a',hatS:'flat',shirt:'#f3e6d0',vest:'#2a5a3a',bg:['#b8a0e0','#4a2a7a'],stache:'thin',brow:'sly',smile:1,card:1},
    vet:{s:'b',hair:'#6a6a6a',hat:'#2a3a5a',hatS:'flat',shirt:'#2a3a5a',vest:'#3a4a7a',bg:['#a0b0d0','#2a3a5a'],beard:'full',beardC:'#9a9a9a',stache:'big',brow:'angry',patch:1},
    barkeep:{s:'e',hair:'#a8301a',hat:null,shirt:'#f3e6d0',vest:'#7a2e1e',bg:['#ffd0a0','#b8602a'],fem:1,long:1,lip:1,brow:'calm',smile:1,bow:'#e0b04a'},
    lefty:{s:'a',hair:'#3b2615',hat:'#4a3a2a',hatS:'wide',shirt:'#4a6a8a',vest:'#5a3a1a',bg:['#9ad0b0','#2a6a4a'],stache:'thin',brow:'sly',smile:1,scar:1},
    underdog:{s:'c',hair:'#2a1a10',hat:'#8a7a5a',hatS:'flat',shirt:'#8a8a7a',vest:'#5a5a4a',bg:['#d8d0c0','#7a7a6a'],brow:'sad',young:1,band:'#7a6a4a'},
    tinker:{s:'b',hair:'#4a3a2a',hat:'#5a4a3a',hatS:'flat',shirt:'#6a5a4a',vest:'#2a2a2a',bg:['#d0d8e0','#5a6a7a'],stache:'horse',brow:'calm',glasses:1,smile:1}};
  const NEWCH=new Set([]); // các nhân vật còn dùng hình vẽ SVG (chưa có ảnh)
  function hat(o){ const c=o.hat, d=WOOD2; if(!c) return o.bow?`<path d="M52 22l-10-7v14zM58 22l10-7v14z" fill="${o.bow}" stroke="#5a1030" stroke-width="1.5"/><circle cx="55" cy="22" r="3.5" fill="${o.bow}" stroke="#5a1030" stroke-width="1.5"/>`:'';
    if(o.hatS==='sombrero') return `<ellipse cx="50" cy="30" rx="44" ry="9" fill="${c}" stroke="#6a4a1a" stroke-width="2"/><path d="M33 30q2-26 17-26t17 26z" fill="${c}" stroke="#6a4a1a" stroke-width="2"/><path d="M34 24h32" stroke="#b3200f" stroke-width="3"/><path d="M10 31q40 8 80 0" fill="none" stroke="#b3200f" stroke-width="2" stroke-dasharray="3 3"/>`;
    if(o.hatS==='bowler') return `<ellipse cx="50" cy="29" rx="24" ry="5" fill="${c}" stroke="#000" stroke-width="1.5"/><path d="M34 29q0-22 16-22t16 22z" fill="${c}" stroke="#000" stroke-width="1.5"/><path d="M34 25h32" stroke="#6a1a1a" stroke-width="3"/>`;
    if(o.hatS==='top') return `<ellipse cx="50" cy="29" rx="24" ry="5" fill="${c}" stroke="#000" stroke-width="1.5"/><rect x="36" y="2" width="28" height="27" fill="${c}" stroke="#000" stroke-width="1.5"/><rect x="36" y="22" width="28" height="4" fill="#6a1a1a"/>`;
    const w=o.hatS==='flat'?30:36;
    return `<path d="M${50-w} 30q${w} 12 ${w*2} 0q-6-6-14-4H${50-w+14}q-8-2-14 4z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M34 27q-2-20 8-22q8 6 16 0q10 2 8 22z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M35 23q15 4 30 0" stroke="${o.band&&typeof o.band==='string'?o.band:'#3a220e'}" stroke-width="3.5" fill="none"/>
      ${o.feather?'<path d="M64 22q10-14 6-24q-4 12-10 22z" fill="#e8e2d0" stroke="#7a6a4a" stroke-width="1.2"/>':''}`; }
  function portrait(k,cls){ return NEWCH.has(k)?portraitSvg(k,cls||'bgp'):(P[k]?IMG('ch/'+k,cls||'bgp'):''); }
  function portraitSvg(k,cls){ const o=P[k]||P.bart, sk=SKIN[o.s], id=U('pg');
    const eyeY=48, br=o.brow==='angry'?`<path d="M38 41l9 3M62 41l-9 3" stroke="#2a1a10" stroke-width="2.6" stroke-linecap="round"/>`:o.brow==='sly'?`<path d="M38 42q5-3 9 0M53 41q5-2 9 2" stroke="#2a1a10" stroke-width="2.3" fill="none" stroke-linecap="round"/>`:`<path d="M38 42q5-2 9 0M53 42q5-2 9 0" stroke="#2a1a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    const eyes=o.patch?`<circle cx="43" cy="${eyeY}" r="2.4" fill="#1d1208"/><ellipse cx="57" cy="${eyeY}" rx="5" ry="4.2" fill="#111"/><path d="M36 40l30 10" stroke="#111" stroke-width="1.6"/>`:`<circle cx="43" cy="${eyeY}" r="2.4" fill="#1d1208"/><circle cx="57" cy="${eyeY}" r="2.4" fill="#1d1208"/>${o.fem?'<path d="M39 46l-2-2M61 46l2-2" stroke="#1d1208" stroke-width="1.3"/>':''}`;
    const gl=o.glasses?`<circle cx="43" cy="${eyeY}" r="5.2" fill="none" stroke="#6a5a3a" stroke-width="1.6"/><circle cx="57" cy="${eyeY}" r="5.2" fill="none" stroke="#6a5a3a" stroke-width="1.6"/><path d="M48 ${eyeY}h4" stroke="#6a5a3a" stroke-width="1.6"/>`:o.mono?`<circle cx="57" cy="${eyeY}" r="5" fill="none" stroke="#c9a04a" stroke-width="1.5"/>`:'';
    const mouth=o.smile?`<path d="M44 62q6 5 12 0" stroke="${o.lip?'#b3203a':'#6a2a1a'}" stroke-width="${o.lip?3:2.2}" fill="none" stroke-linecap="round"/>`:`<path d="M45 63h10" stroke="#6a2a1a" stroke-width="2.2" stroke-linecap="round"/>`;
    const bc=o.beardC||o.hair;
    const beard=o.beard==='full'?`<path d="M32 52q2 22 18 24q16-2 18-24q-4 8-8 9q-10-4-20 0q-4-1-8-9z" fill="${bc}"/>`:o.beard==='goatee'?`<path d="M45 66q5 8 10 0z" fill="${bc}"/>`:o.beard==='stubble'?`<path d="M34 56q4 16 16 18q12-2 16-18" fill="${bc}" opacity=".28"/>`:'';
    const st=o.stache==='big'?`<path d="M40 60q10-6 20 0q-2 6-10 2q-8 4-10-2z" fill="${bc}"/>`:o.stache==='horse'?`<path d="M42 58q8-4 16 0v10h-3v-7q-5-2-10 0v7h-3z" fill="${bc}"/>`:o.stache==='thin'?`<path d="M43 59q7-3 14 0" stroke="${bc}" stroke-width="2.4" fill="none"/>`:'';
    const hairBack=o.long?`<path d="M28 34q-6 30 2 52h40q8-22 2-52z" fill="${o.hair}"/>`:'';
    const hairFront=o.hat?`<path d="M32 34q2 8 4 14M68 34q-2 8-4 14" stroke="${o.hair}" stroke-width="5" stroke-linecap="round"/>`:`<path d="M30 44q0-26 20-26t20 26q-8-14-20-14t-20 14z" fill="${o.hair}"/>`;
    const body=`<path d="M14 100q2-24 24-28h24q22 4 24 28z" fill="${o.shirt}"/><path d="M14 100q2-24 24-28l6 28zM86 100q-2-24-24-28l-6 28z" fill="${o.vest}"/>
      ${o.tie?`<path d="M47 74h6l-3 16z" fill="${o.tie}"/>`:`<path d="M42 72l8 10 8-10" fill="${o.band===1?'#b3200f':'#e8d8b0'}" stroke="#6a4a2a" stroke-width="1"/>`}
      ${o.poncho?`<path d="M14 100q4-22 26-28l10 12 10-12q22 6 26 28z" fill="${o.poncho}"/><path d="M20 92h60" stroke="#ffe08a" stroke-width="2.5" stroke-dasharray="4 3"/>`:''}
      ${o.cloak?`<path d="M10 100q4-30 28-30h24q24 0 28 30z" fill="${o.cloak}" opacity=".92"/>`:''}
      ${o.card?'<g transform="translate(66 80) rotate(15)"><rect x="0" y="0" width="12" height="16" rx="2" fill="#fff" stroke="#6a4a2a"/><text x="6" y="11" font-size="9" text-anchor="middle" fill="#c0261a">♥</text></g>':''}
      ${o.hook?'<path d="M76 98q4-14-4-16" fill="none" stroke="#8a929c" stroke-width="3"/>':''}`;
    return `<svg viewBox="0 0 100 100" class="${cls||'bgp'}" aria-hidden="true"><defs><radialGradient id="${id}" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="${o.bg[0]}"/><stop offset="1" stop-color="${o.bg[1]}"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#${id})"/><circle cx="78" cy="20" r="10" fill="#fff6d0" opacity=".35"/><path d="M0 84q20-8 40 0t60-4v20H0z" fill="#000" opacity=".12"/>
      ${hairBack}${body}<rect x="44" y="64" width="12" height="10" fill="${sk}"/><ellipse cx="50" cy="${o.young?50:51}" rx="${o.fem?17:18}" ry="${o.fem?20:21}" fill="${sk}" stroke="#6a3a1a" stroke-width="1.2"/>
      <ellipse cx="32.5" cy="52" rx="3" ry="5" fill="${sk}"/><ellipse cx="67.5" cy="52" rx="3" ry="5" fill="${sk}"/>
      ${beard}${hairFront}${br}${eyes}${gl}<path d="M50 50q-3 7 0 9h3" fill="none" stroke="#8a4a2a" stroke-width="1.8" stroke-linecap="round"/>${st}${mouth}
      ${o.scar?'<path d="M60 52l6 10M61 55l3-1.5M63 58l3-1.5" stroke="#9a3a2a" stroke-width="1.5"/>':''}${o.fem?`<circle cx="38" cy="58" r="3" fill="#f08a8a" opacity=".35"/><circle cx="62" cy="58" r="3" fill="#f08a8a" opacity=".35"/>`:''}
      ${o.shadow?'<path d="M30 28h40v14q-20 6-40 0z" fill="#000" opacity=".35"/>':''}${hat(o)}</svg>`; }

  /* ---------- huy hiệu vai ---------- */
  function role(r,cls){ return IMG('cd/r-'+r,cls||'bgr'); }
  function roleSvg(r,cls){ const c=BG_ROLE[r].c;
    const star=(n,s)=>{ let d=''; for(let k=0;k<n*2;k++){ const a=-Math.PI/2+k*Math.PI/n, rr=k%2?s*.45:s; d+=(k?'L':'M')+(50+Math.cos(a)*rr).toFixed(1)+' '+(50+Math.sin(a)*rr).toFixed(1); } return d+'z'; };
    let inner='';
    if(r==='sher') inner=`<path d="${star(6,40)}" fill="#f2c94c" stroke="#7a5410" stroke-width="3"/>${[...Array(6)].map((_,k)=>{ const a=-Math.PI/2+k*Math.PI/3; return `<circle cx="${50+Math.cos(a)*40}" cy="${50+Math.sin(a)*40}" r="5" fill="#f2c94c" stroke="#7a5410" stroke-width="2"/>`; }).join('')}<circle cx="50" cy="50" r="15" fill="#e0a62c" stroke="#7a5410" stroke-width="2"/><text x="50" y="55" font-size="13" text-anchor="middle" font-weight="bold" fill="#5a3a08" font-family="Times New Roman">S</text>`;
    else if(r==='dep') inner=`<path d="${star(5,38)}" fill="#c9d6e8" stroke="#2b4a7a" stroke-width="3"/><circle cx="50" cy="52" r="13" fill="#8aa6cc" stroke="#2b4a7a" stroke-width="2"/><text x="50" y="57" font-size="12" text-anchor="middle" font-weight="bold" fill="#1a2f55" font-family="Times New Roman">P</text>`;
    else if(r==='out') inner=`<circle cx="50" cy="50" r="38" fill="#2a1a12" stroke="#b91c1c" stroke-width="4"/><path d="M20 56q30 12 60 0v12q-30 16-60 0z" fill="#b91c1c"/><circle cx="40" cy="44" r="5" fill="#ffd877"/><circle cx="60" cy="44" r="5" fill="#ffd877"/><path d="M30 34l14 5M70 34l-14 5" stroke="#ffd877" stroke-width="3"/>`;
    else inner=`<circle cx="50" cy="50" r="38" fill="#2a1840" stroke="#7c3aed" stroke-width="4"/><path d="M28 64q10-30 22-6q12 24 22-10q4-10-2-14" fill="none" stroke="#b9f27a" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="32" r="5" fill="#b9f27a"/><circle cx="69" cy="31" r="1.4" fill="#111"/>`;
    return `<svg viewBox="0 0 100 100" class="${cls||'bgr'}" aria-hidden="true">${inner}</svg>`; }
  function bullets(life,max,cls){ let h=''; for(let k=0;k<max;k++) h+=`<i class="${k<life?'on':''}"></i>`; return `<span class="bglife ${cls||''}" title="Máu ${life}/${max}">${h}</span>`; }
  return {icon,iconSvg,card,back,portrait,role,bullets,ICONK:BG_ICONK,P,IMG};
})();
