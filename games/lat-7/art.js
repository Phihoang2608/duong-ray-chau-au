/* ===================== LẬT 7 — hình lá bài (tự vẽ bằng HTML/CSS/SVG, thiết kế riêng) ===================== */
const L7ART=(()=>{
  const COL=['#7d8294','#e8504a','#f28a30','#f2b632','#b4c42e','#5fbf4a','#2fb27e','#22b3c4','#3a8fe0','#5a6be0','#8d5bd6','#c05bc2','#e0559a'];
  const DK  =['#40445a','#8f1f1a','#954a0c','#8a6208','#5f6c10','#2a7418','#126c4a','#0b6471','#144f93','#2a3590','#522a8c','#7a2a7c','#8f1f58'];
  const SNOW=`<svg viewBox="0 0 100 100" class="ic"><g stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M50 8V92M14 29L86 71M14 71L86 29"/><path d="M50 8l-9 10M50 8l9 10M50 92l-9-10M50 92l9-10M14 29l13-2M14 29l5 12M86 71l-13 2M86 71l-5-12M14 71l5-12M14 71l13 2M86 29l-5 12M86 29l-13-2" stroke-width="4"/></g><circle cx="50" cy="50" r="7" fill="#fff"/></svg>`;
  const FLIP=`<svg viewBox="0 0 100 100" class="ic"><g fill="#fff" stroke="#3d1a78" stroke-width="3" stroke-linejoin="round"><rect x="14" y="24" width="38" height="54" rx="7" transform="rotate(-16 33 51)" opacity=".75"/><rect x="31" y="20" width="38" height="54" rx="7" opacity=".9"/><rect x="48" y="24" width="38" height="54" rx="7" transform="rotate(16 67 51)"/></g><text x="67" y="62" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="30" fill="#6a2fd0">3</text></svg>`;
  const HEART=`<svg viewBox="0 0 100 100" class="ic"><path d="M50 88C20 66 8 48 8 32 8 18 19 9 31 9c8 0 15 4 19 11 4-7 11-11 19-11 12 0 23 9 23 23 0 16-12 34-42 56z" fill="#fff" stroke="#8c1830" stroke-width="3"/><text x="50" y="56" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="38" fill="#d62a4a">2</text></svg>`;
  const num=(c,o={})=>`<div class="f7c n ${c.v>=10?'w2 ':''}${o.cls||''}" data-id="${c.id}" style="--c:${COL[c.v]};--d:${DK[c.v]}"><i class="cn tl">${c.v}</i><b>${c.v}</b><i class="cn br">${c.v}</i><u></u></div>`;
  const mod=(c,o={})=>{ const t=c.t==='x'?'×2':'+'+c.v; return `<div class="f7c m ${o.cls||''}" data-id="${c.id}"><i class="cn tl">${t}</i><b>${t}</b><span class="lb">THƯỞNG</span><u></u></div>`; };
  const act=(c,o={})=>{ const k=c.t, ic=k==='freeze'?SNOW:k==='flip3'?FLIP:HEART, lb=k==='freeze'?'ĐÓNG BĂNG':k==='flip3'?'LẬT BA':'CƠ HỘI THỨ HAI';
    return `<div class="f7c a ${k} ${o.cls||''}" data-id="${c.id}">${ic}<span class="lb">${lb}</span><u></u></div>`; };
  const card=(c,o)=>c.k==='n'?num(c,o):c.k==='m'?mod(c,o):act(c,o);
  const back=(o={})=>`<div class="f7c back ${o.cls||''}"><b>7</b><u></u></div>`;
  /* lá số thu nhỏ theo giá trị (dùng cho bảng kết quả, không có id) */
  const mini=v=>`<div class="f7c n sm ${v>=10?'w2':''}" style="--c:${COL[v]};--d:${DK[v]}"><b>${v}</b></div>`;
  const miniMod=t=>`<div class="f7c m sm"><b>${t}</b></div>`;
  return {COL,DK,card,num,mod,act,back,mini,miniMod};
})();
