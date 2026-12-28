/* ===================== BẮN! — BỘ BIỂU TƯỢNG RIÊNG (SVG, phong cách huy hiệu đồng miền Tây) ===================== */
const BGI=(()=>{
  const INK='#3a1a08', BR1='#ffe9a8', BR2='#e0a83a', BR3='#9a6414';
  /* Màu loang của khung đồng nằm CHUNG một chỗ trong trang. Trước đây mỗi ký hiệu mang một mã riêng tăng dần, nên lần vẽ lại nào
     trình duyệt cũng tưởng mọi ký hiệu đều mới và thay hết, máy yếu bị khựng (đo 28/12/2026). */
  const MAU={};
  function mau(c1,c2,c3){ const k=c1+c2+c3; if(MAU[k]) return MAU[k]; const g=MAU[k]='bgig'+(Object.keys(MAU).length+1);
    let d=document.getElementById('bgi-mau'); if(!d){ d=document.createElementNS('http://www.w3.org/2000/svg','svg'); d.id='bgi-mau'; d.setAttribute('width','0'); d.setAttribute('height','0'); d.setAttribute('aria-hidden','true'); d.style.position='absolute'; (document.body||document.documentElement).appendChild(d); }
    d.insertAdjacentHTML('beforeend',`<defs><radialGradient id="${g}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient></defs>`); return g; }
  // khung huy hiệu đồng tròn
  function coin(inner,{c1=BR1,c2=BR2,c3=BR3}={}){
    return `<circle cx="50" cy="50" r="46" fill="url(#${mau(c1,c2,c3)})" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="50" r="38" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 4" opacity=".55"/>${inner}`; }
  const S=(body,vb)=>`<svg viewBox="${vb||'0 0 100 100'}" class="bgic" aria-hidden="true">${body}</svg>`;
  const P={
    // tầm bắn: kính ngắm
    range:()=>coin(`<circle cx="50" cy="50" r="20" fill="none" stroke="${INK}" stroke-width="5"/><path d="M50 18v20M50 62v20M18 50h20M62 50h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4.5" fill="#b3200f"/>`),
    // bài trên tay: quạt 3 lá
    hand:()=>`<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><rect x="18" y="22" width="34" height="50" rx="5" fill="#f3e2b8" transform="rotate(-18 35 72)"/><rect x="33" y="18" width="34" height="50" rx="5" fill="#fbefd2"/><rect x="48" y="22" width="34" height="50" rx="5" fill="#8a1a0e" transform="rotate(18 65 72)"/></g><path d="M50 34l4 8-4 8-4-8z" fill="#b3200f"/>`,
    // đồng hồ cát
    clock:()=>coin(`<path d="M36 24h28M36 76h28M38 26q0 16 12 24q-12 8-12 24M62 26q0 16-12 24q12 8 12 24" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M42 68q8-8 16 0z" fill="${INK}"/><path d="M44 32h12q-2 7-6 10q-4-3-6-10z" fill="${INK}" opacity=".8"/>`),
    // chiếc loa đồng (thông báo)
    horn:()=>`<path d="M16 42h14l34-20v56L30 58H16z" fill="${BR2}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M30 58l6 20h10l-4-18" fill="${BR3}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M74 36q8 14 0 28M82 28q14 22 0 44" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    // ba chấm (thêm chức năng)
    more:()=>coin(`<circle cx="30" cy="50" r="7" fill="${INK}"/><circle cx="50" cy="50" r="7" fill="${INK}"/><circle cx="70" cy="50" r="7" fill="${INK}"/>`),
    // mũi tên quay lại
    back:()=>coin(`<path d="M60 28L38 50l22 22" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`),
    // nhà (menu)
    home:()=>`<path d="M14 50L50 18l36 32" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 46v38h52V46" fill="#c88a4a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M24 58h52M24 70h52" stroke="${INK}" stroke-width="2.5" opacity=".5"/><rect x="42" y="60" width="16" height="24" fill="#5a2a0e" stroke="${INK}" stroke-width="4"/>`,
    // tải app: điện thoại có mũi tên
    app:()=>`<rect x="28" y="12" width="44" height="76" rx="8" fill="#e9d2a2" stroke="${INK}" stroke-width="5"/><rect x="34" y="22" width="32" height="52" rx="2" fill="#7a4a1e"/><path d="M50 30v26M40 46l10 11 10-11" fill="none" stroke="${BR1}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="81" r="3" fill="${INK}"/>`,
    // tài khoản: mũ cao bồi
    acc:()=>`<ellipse cx="50" cy="66" rx="42" ry="12" fill="#8a5a2b" stroke="${INK}" stroke-width="5"/><path d="M28 64q-2-34 10-38q6 6 12 0q6 6 12 0q12 4 10 38z" fill="#a8743e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M29 56q21 8 42 0" stroke="#b3200f" stroke-width="6" fill="none"/>`,
    // toàn màn hình: 4 góc
    fs:()=>`<path d="M16 38V16h22M62 16h22v22M84 62v22H62M38 84H16V62" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    // nhật ký: cuộn giấy
    log:()=>`<path d="M24 18h48q8 0 8 8v52q0 6-6 6H30q-6 0-6-6z" fill="#f3e2b8" stroke="${INK}" stroke-width="5"/><path d="M16 24q0-8 8-8t8 8v8H16z" fill="#d9b77a" stroke="${INK}" stroke-width="4"/><path d="M36 34h34M36 46h34M36 58h26M36 70h20" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`,
    // âm thanh: chuông đồng
    snd:()=>`<path d="M50 14q-22 0-24 28l-6 26h60l-6-26q-2-28-24-28z" fill="${BR2}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M16 68h68" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="78" r="7" fill="${BR3}" stroke="${INK}" stroke-width="4"/><path d="M40 30q4-8 10-8" stroke="#fff6d0" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    sndoff:()=>P.snd()+`<path d="M14 86L86 14" stroke="#b3200f" stroke-width="9" stroke-linecap="round"/>`,
    // nhạc: đàn guitar
    mus:()=>`<g transform="rotate(35 50 50)"><rect x="46" y="6" width="8" height="40" fill="#6b3e1e" stroke="${INK}" stroke-width="3"/><rect x="43" y="2" width="14" height="10" rx="2" fill="#4a2a10" stroke="${INK}" stroke-width="3"/><path d="M50 42q-20-2-20 16q0 8 6 12q-10 6-6 16q6 12 20 12t20-12q4-10-6-16q6-4 6-12q0-18-20-16z" fill="#d08a3a" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="66" r="6" fill="${INK}"/><path d="M48 46v42M52 46v42" stroke="#fff3d0" stroke-width="1.2"/></g>`,
    // luật: sách bìa da
    rules:()=>`<path d="M50 24q-16-10-36-6v60q20-4 36 6q16-10 36-6V18q-20-4-36 6z" fill="#f3e2b8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M50 24v60" stroke="${INK}" stroke-width="4"/><path d="M22 34q12-2 20 2M22 46q12-2 20 2M58 36q8-4 20-2M58 48q8-4 20-2" stroke="${INK}" stroke-width="3" opacity=".6" fill="none"/>`,
    // chat: tờ giấy có bóng nói
    chat:()=>`<path d="M14 20h72v46H44L26 82V66H14z" fill="#f3e2b8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="34" cy="43" r="5" fill="${INK}"/><circle cx="50" cy="43" r="5" fill="${INK}"/><circle cx="66" cy="43" r="5" fill="${INK}"/>`,
    // đúng / sai
    ok:()=>`<path d="M18 52l22 22 44-48" fill="none" stroke="#1f6a24" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
    no:()=>`<path d="M22 22l56 56M78 22L22 78" stroke="#a8200f" stroke-width="13" stroke-linecap="round"/>`,
    // né: chiếc ủng phi + vệt gió
    dodge:()=>`<path d="M10 40h22M6 54h24M12 68h16" stroke="#7a9ab0" stroke-width="5" stroke-linecap="round"/><path d="M44 16h20v40l18 8q8 4 6 14H40l-4-10z" fill="#8a4a1e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="80" r="7" fill="${BR2}" stroke="${INK}" stroke-width="3"/>`,
    // đầu lâu (gục ngã)
    skull:()=>`<path d="M50 14q-30 0-30 30q0 14 10 20v14h40V64q10-6 10-20q0-30-30-30z" fill="#f3ecd8" stroke="${INK}" stroke-width="5"/><circle cx="38" cy="44" r="9" fill="${INK}"/><circle cx="62" cy="44" r="9" fill="${INK}"/><path d="M50 52l-5 10h10z" fill="${INK}"/><path d="M40 70v8M50 70v8M60 70v8" stroke="${INK}" stroke-width="3"/>`,
    // tim / hồi máu: bình thuốc
    heal:()=>`<path d="M40 14h20v14l14 18v34q0 6-6 6H32q-6 0-6-6V46l14-18z" fill="#e8f4ff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M28 56h44v24q0 4-4 4H32q-4 0-4-4z" fill="#c0261a"/><path d="M50 60v18M41 69h18" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="38" y="8" width="24" height="10" rx="2" fill="#8a5a2b" stroke="${INK}" stroke-width="4"/>`,
    // nhà tù: song sắt
    jail:()=>`<rect x="14" y="14" width="72" height="72" rx="6" fill="#3a2a1a" stroke="${INK}" stroke-width="5"/>${[28,42,58,72].map(x=>`<rect x="${x-3}" y="14" width="6" height="72" fill="#9aa1a9" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="14" y="44" width="72" height="7" fill="#9aa1a9" stroke="${INK}" stroke-width="2"/>`,
    // đạn (máu)
    bullet:()=>`<path d="M38 30q0-22 12-26q12 4 12 26z" fill="#d9d4c4" stroke="${INK}" stroke-width="4"/><rect x="36" y="30" width="28" height="60" rx="3" fill="${BR2}" stroke="${INK}" stroke-width="4"/>`,
    // sao cảnh sát
    star:()=>{ let d=''; for(let k=0;k<12;k++){ const a=-Math.PI/2+k*Math.PI/6, r=k%2?20:42; d+=(k?'L':'M')+(50+Math.cos(a)*r).toFixed(1)+' '+(50+Math.sin(a)*r).toFixed(1); } return `<path d="${d}z" fill="${BR2}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`+[...Array(6)].map((_,k)=>{ const a=-Math.PI/2+k*Math.PI/3; return `<circle cx="${50+Math.cos(a)*42}" cy="${50+Math.sin(a)*42}" r="5.5" fill="${BR1}" stroke="${INK}" stroke-width="3"/>`; }).join('')+`<circle cx="50" cy="50" r="11" fill="${BR1}" stroke="${INK}" stroke-width="3"/>`; },
    // súng nhỏ
    gun:()=>`<path d="M8 40h54l6-6h10v10h-6v8H8z" fill="#5a5f66" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="38" y="32" width="22" height="22" rx="6" fill="#7a8088" stroke="${INK}" stroke-width="4"/><path d="M58 52q6 0 8 8l6 22q2 6-6 6h-8q-6 0-6-6l-4-24z" fill="#8a5a2b" stroke="${INK}" stroke-width="4"/>`,
    // hành động "chạm"
    tap:()=>`<path d="M42 50V22q0-8 7-8t7 8v24l18 4q10 2 8 14l-4 18q-2 8-10 8H50q-6 0-10-6L26 62q-4-6 2-10t12 2z" fill="#f1c7a0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    // chồng bài
    deck:()=>`<rect x="26" y="22" width="44" height="62" rx="6" fill="#5a1408" stroke="${INK}" stroke-width="4"/><rect x="30" y="18" width="44" height="62" rx="6" fill="#8a1a0e" stroke="${INK}" stroke-width="4"/><circle cx="52" cy="49" r="10" fill="none" stroke="${BR2}" stroke-width="4"/>`,
    // chợ, rút, v.v.
    bag:()=>`<path d="M30 34q20-8 40 0l8 46q0 6-6 6H28q-6 0-6-6z" fill="#c8a05a" stroke="${INK}" stroke-width="5"/><path d="M36 34q14-22 28 0" fill="none" stroke="${INK}" stroke-width="5"/><text x="50" y="72" text-anchor="middle" font-size="26" font-weight="bold" fill="${INK}" font-family="Times New Roman">$</text>`,
  };
  function ic(name,cls){ const f=P[name]; return f?S(f()).replace('class="bgic"',`class="bgic ${cls||''}"`):''; }
  return {ic,P};
})();
