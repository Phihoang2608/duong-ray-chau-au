/* ===================== ĐÊM CỦA NHỮNG NINJA — HÌNH VẼ ===================== */
const NJART=(()=>{
  const svg=b=>'<svg class="avi" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+b+'</svg>';
  const HC={C:['#e8453c','#7a1410'],L:['#b05fd6','#4a1a73'],R:['#7b8794','#2b323a']};
  const IC={
    C:svg('<path d="M30 78 Q20 50 44 36 Q36 24 52 18 L64 26 L52 30 Q62 36 58 50 Q54 64 70 70 L50 72 Q40 84 30 78Z" fill="#fff" stroke="#e8453c" stroke-width="4" stroke-linejoin="round"/><circle cx="55" cy="26" r="3" fill="#e8453c"/>'),
    L:svg('<g fill="#ffe3f4" stroke="#b05fd6" stroke-width="3"><path d="M50 22 Q62 44 50 70 Q38 44 50 22Z"/><path d="M50 70 Q24 62 22 38 Q40 44 50 70Z"/><path d="M50 70 Q76 62 78 38 Q60 44 50 70Z"/></g><path d="M20 80 H80" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    R:svg('<path d="M50 10 L62 40 L92 40 L68 58 L78 88 L50 70 L22 88 L32 58 L8 40 L38 40Z" fill="#cfd6dd" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>')};
  const PC={spy:'#4aa3df',mys:'#a66bd6',trk:'#e0a030',bas:'#d64a4a',shi:'#8f98a3',monk:'#3aa981',mart:'#d6704a',mind:'#c63a8a'};
  const PI={spy:'👁',mys:'🔮',trk:'🎭',bas:'🗡',shi:'⚔',monk:'🪞',mart:'🕯',mind:'🧠'};
  const AS='assets/', VQ='?v=9';
  const KC={spy:'#e3b02c',mys:'#ec7a2c',trk:'#d9443c',bas:'#8e52d4',shi:'#3f82e4',monk:'#dfe5ee',mart:'#dfe5ee',mind:'#dfe5ee'};
  const KD={spy:'Xem lá Nhà của một người.',mys:'Xem lá Nhà của một người, rồi xem 1 lá Ninja úp của họ.',bas:'Giết một người mà không cần xem Nhà trước.',shi:'Xem Nhà của một người, rồi chọn giết hay không.',
    trk1:'Xem Nhà của 2 người, có thể đổi chỗ hai lá Nhà.',trk2:'Lấy 1 trong 2 lá ngẫu nhiên từ chồng bỏ, dùng ngay hoặc giữ.',trk3:'Xem Nhà của một người, có thể lật công khai.',trk4:'Xem Nhà hoặc 1 token của một người, có thể đổi token.',trk5:'Công khai lá Nhà của bạn, lấy 1 token của người nhiều token hơn.',trk6:'Công khai lá Nhà của bạn, kết án tử một người (không ai cứu được).',
    monk:'Khi bị nhắm tới, lật lá này: kẻ giết chết thay bạn.',mart:'Khi bị nhắm tới, lật lá này: bạn chết nhưng nhận 1 token Honor.',mind:'Còn sống đến sáng, lật lá này để Nhà của bạn thắng ngay.'};
  const KN={spy:'Điệp Viên',mys:'Pháp Sư',bas:'Sát Thủ Mù',shi:'Shinobi',trk1:'Kẻ Lừa Lọc',trk2:'Kẻ Lừa Lọc',trk3:'Kẻ Lừa Lọc',trk4:'Kẻ Lừa Lọc',trk5:'Kẻ Lừa Lọc',trk6:'Kẻ Lừa Lọc',monk:'Tăng Gương',mart:'Người Tử Vì Đạo',mind:'Chủ Mưu'};
  const artFile=c=>{ const k=NJ.kind(c); return k==='trk'?'trk'+NJ.num(c):k; };
  function chip(c,cls){ const k=NJ.kind(c), n=NJ.num(c), key=k==='trk'?'trk'+n:k, f=artFile(c);
    const white=['monk','mart','mind'].includes(k);
    return '<span class="njc '+(white?'wh ':k==='trk'?'tk ':'rl ')+(cls||'')+'" style="--c:'+KC[k]+';--py:'+({spy:'33%',shi:'80%',mind:'70%',monk:'0%',mart:'0%',mys:'0%'}[k]||'100%')+'"><span class="ar"><i>'+PI[k]+'</i><img src="'+AS+f+'.webp'+VQ+'" alt="" onerror="this.remove()"></span><span class="bd"><span class="hd">'+(white?'':'<b class="no"><img class="bl" src="'+AS+'no-'+k+'-'+n+'.webp'+VQ+'" alt=""><img class="dg" src="'+AS+'nd-'+n+'.webp'+VQ+'" alt="'+n+'"></b>')+'<em>'+KN[key]+'</em></span><small>'+KD[key]+'</small></span></span>'; }
  const HCN={C:'Nhà Hạc',L:'Nhà Sen',R:'Lãng Khách'};
  const houseCard=h=>{ const s=h[0], r=h.slice(1);
    return '<span class="njh'+(s==='R'?' rn':'')+'"><img src="'+AS+'house-'+s+'.webp'+VQ+'" alt=""><b class="win">'+(s==='R'?'X':r)+'</b><em>'+HCN[s]+'</em><small>'+(s==='R'?'Không thuộc Nhà nào':'Hạng '+r+(r==='1'?' (cao nhất)':''))+'</small></span>'; };
const TBL='<img class="tbl" src="assets/table.webp?v=1" alt="" draggable="false">';
  const SKY={k:'nj3',h:'<img class="njbg" src="assets/bg.webp?v=1" alt="">'};
  /* ---- Khung "ngôi nhà" bao quanh avatar (ô ghế) ---- */
  /* h: 'C' (Hạc đỏ) | 'L' (Sen xanh) | 'R' (Lãng tím) | null (chưa biết, đen) */
  /* n: hạng (1..N), chỉ hiện khi đã reveal */
  const HFM={C:['#d4283a','#5a0e14','#ffd978'],L:['#2f66c6','#0b1a52','#9fc9ff'],R:['#8a2fbe','#2a0a4a','#d4b0ff']};
  function houseFrame(h,n){
    const u=h||'u', col=h?HFM[h]:['#2a2028','#0a080c','#8a7a68'];
    const [c1,c2,ac]=col;
    const g='hfg'+u+(n||0);
    const num=n?'<g><circle cx="76" cy="12" r="8" fill="#f6ecd4" stroke="'+ac+'" stroke-width="1"/><text x="76" y="16" text-anchor="middle" font-family="NjInk,\'Times New Roman\',serif" font-weight="700" font-size="12" fill="#3a1414">'+n+'</text></g>':'';
    return '<svg class="nj-hf '+(h?'on':'off')+'" viewBox="0 0 90 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
      '<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs>'+
      '<g stroke="'+ac+'" stroke-width="0.8" stroke-linejoin="round">'+
        /* chuôi nóc */
        '<path d="M45 4 L45 10" stroke-width="1.2"/>'+
        '<circle cx="45" cy="3" r="2" fill="'+ac+'"/>'+
        /* mái đỉnh */
        '<path d="M30 20 Q33 11 45 10 Q57 11 60 20 L58 24 L32 24 Z" fill="url(#'+g+')"/>'+
        '<path d="M31 24 L59 24 L57 28 L33 28 Z" fill="'+c2+'" opacity=".55"/>'+
        /* mái giữa */
        '<path d="M20 32 Q24 25 45 24 Q66 25 70 32 L68 36 L22 36 Z" fill="url(#'+g+')"/>'+
        '<path d="M21 36 L69 36 L67 40 L23 40 Z" fill="'+c2+'" opacity=".55"/>'+
        /* mái dưới (rộng nhất) */
        '<path d="M8 46 Q14 38 45 37 Q76 38 82 46 L80 50 L10 50 Z" fill="url(#'+g+')"/>'+
        '<path d="M10 50 L80 50 L78 54 L12 54 Z" fill="'+c2+'" opacity=".55"/>'+
        /* thân chùa — 2 cột bên avatar + nền sau avatar */
        '<rect x="10" y="54" width="10" height="14" fill="url(#'+g+')"/>'+
        '<rect x="70" y="54" width="10" height="14" fill="url(#'+g+')"/>'+
        '<rect x="20" y="54" width="50" height="14" fill="'+c2+'" opacity=".82"/>'+
        '<path d="M8 68 L82 68 L80 70 L10 70 Z" fill="url(#'+g+')"/>'+
      '</g>'+num+
    '</svg>';
  }
  /* Shuriken (phi tiêu) — dùng cho token Honor */
  const SHU='<svg class="nj-shu" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="shr" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff2c4"/><stop offset=".55" stop-color="#e0a92a"/><stop offset="1" stop-color="#6a3a0e"/></radialGradient></defs><g transform="rotate(14 12 12)" stroke="#2a1408" stroke-width="0.5" stroke-linejoin="round"><path d="M12 1.2 L13.6 9.6 L22.8 11.2 L15.4 14.4 L17.6 22.8 L12 17.4 L6.4 22.8 L8.6 14.4 L1.2 11.2 L10.4 9.6 Z" fill="url(#shr)"/><circle cx="12" cy="12" r="2" fill="#2a1408"/><circle cx="12" cy="12" r="0.9" fill="#ffe9b0"/></g></svg>';
  return {HC,IC,PC,PI,chip,houseCard,SKY,TBL,houseFrame,SHU};
})();
