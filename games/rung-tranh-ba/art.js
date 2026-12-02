/* ===================== RỪNG TRANH BÁ — HÌNH VẼ (SVG gốc của web) ===================== */
const RTART=(()=>{
  const SU={f:{c:'#e3a47c',e:'🦊',n:'Cáo'},r:{c:'#e8da8e',e:'🐰',n:'Thỏ'},m:{c:'#a9c5da',e:'🐭',n:'Chuột'},b:{c:'#9db5e8',e:'🐦',n:'Chim'}};
  const FC=['#e08a2e','#3a77c4','#4f9a45','#8d8d94'];
  const FE=['🐱','🦅','🐁','🦝'];
  const FIC={
    0:'<path d="M6 22 L8 8 L14 14 L22 14 L28 8 L30 22 Q18 34 6 22Z" fill="#fff" stroke="#3a2412" stroke-width="2"/><circle cx="13" cy="20" r="2" fill="#3a2412"/><circle cx="23" cy="20" r="2" fill="#3a2412"/>',
    1:'<path d="M3 24 Q12 4 33 8 Q22 12 24 20 Q16 18 12 26Z" fill="#fff" stroke="#1d3b66" stroke-width="2"/><circle cx="24" cy="12" r="1.6" fill="#1d3b66"/>',
    2:'<path d="M18 4 L22 14 L33 14 L24 21 L28 32 L18 25 L8 32 L12 21 L3 14 L14 14Z" fill="#fff" stroke="#235a1d" stroke-width="2"/>',
    3:'<path d="M18 4 Q30 8 28 22 L28 32 L8 32 L8 22 Q6 8 18 4Z" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="14" cy="18" r="2" fill="#333"/><circle cx="22" cy="18" r="2" fill="#333"/>'};
  const fac=(f,s)=>`<svg class="fi" width="${s||26}" height="${s||26}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="${FC[f]}" stroke="#2b1a0c" stroke-width="2"/><g transform="translate(0 0)">${FIC[f]}</g></svg>`;
  const BG={'M:S':['🪚','#b88a4a'],'M:W':['🔨','#a86d3a'],'M:R':['🏕️','#c9953e'],'E:r':['🪺','#5a8dd6'],'A:f':['⛺','#e3a47c'],'A:r':['⛺','#e8da8e'],'A:m':['⛺','#a9c5da'],'X':['🏚️','#777']};
  const IC={boot:'🥾',bag:'🎒',crossbow:'🏹',hammer:'🔨',sword:'🗡️',tea:'🍵',coins:'🪙',torch:'🔦'};
  const cardHTML=(c,o)=>{ o=o||{}; const s=SU[c.s]||SU.b; const cost=c.cost||[];
    const costH=cost.map(x=>x==='a'?'<i class="cs any">★</i>':`<i class="cs" style="background:${SU[x].c}">${SU[x].e}</i>`).join('');
    const body=c.k==='amb'?'Phục kích: chơi khi bị tấn công ở khoảng cùng chất, gây 2 sát thương ngay.':c.k==='dom'?'Thống trị: cần 10 điểm để kích hoạt, thắng khi đạt điều kiện.':c.k==='item'?`Chế tạo: nhận ${IC[c.item]} ${c.item==='boot'?'Giày':c.item==='bag'?'Túi':c.item==='crossbow'?'Nỏ':c.item==='hammer'?'Búa':c.item==='sword'?'Kiếm':c.item==='tea'?'Trà':'Xu'} (+${c.vp} điểm)`:c.k==='fav'?'Ân huệ: đuổi mọi quân địch ở các khoảng cùng chất.':(RT.EFN[c.e]||'');
    return `<div class="rc ${o.cls||''}" ${o.attr||''} style="--sc:${s.c}"><div class="rh"><b>${s.e}</b><span>${c.nm}</span></div><div class="rb">${body}</div><div class="rf">${costH||'<small>—</small>'}</div></div>`; };
  return {SU,FC,FE,fac,BG,IC,cardHTML};
})();
