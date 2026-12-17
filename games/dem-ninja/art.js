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
  const AS='assets/', VQ='?v=21';
  const KC={spy:'#e3b02c',mys:'#ec7a2c',trk:'#d9443c',bas:'#8e52d4',shi:'#3f82e4',monk:'#dfe5ee',mart:'#dfe5ee',mind:'#dfe5ee'};
  const KD={spy:'Xem lá Nhà của một người.',mys:'Xem lá Nhà của một người, rồi xem 1 lá Ninja úp của họ.',bas:'Giết một người mà không cần xem Nhà trước.',shi:'Xem Nhà của một người, rồi chọn giết hay không.',
    trk1:'Xem Nhà của 2 người, có thể đổi chỗ hai lá Nhà.',trk2:'Lấy 1 trong 2 lá ngẫu nhiên từ chồng bỏ, dùng ngay hoặc giữ.',trk3:'Xem Nhà của một người, có thể lật công khai.',trk4:'Xem Nhà hoặc 1 token của một người, có thể đổi token.',trk5:'Công khai lá Nhà của bạn, lấy 1 token của người nhiều token hơn.',trk6:'Công khai lá Nhà của bạn, kết án tử một người (không ai cứu được).',
    monk:'Khi bị nhắm tới, lật lá này: kẻ giết chết thay bạn.',mart:'Khi bị nhắm tới, lật lá này: bạn chết nhưng nhận 1 token Honor.',mind:'Còn sống đến sáng, lật lá này để Nhà của bạn thắng ngay.'};
  const KN={spy:'Điệp Viên',mys:'Pháp Sư',bas:'Sát Thủ Mù',shi:'Shinobi',trk1:'Kẻ Lừa Lọc',trk2:'Kẻ Lừa Lọc',trk3:'Kẻ Lừa Lọc',trk4:'Kẻ Lừa Lọc',trk5:'Kẻ Lừa Lọc',trk6:'Kẻ Lừa Lọc',monk:'Tăng Gương',mart:'Người Tử Vì Đạo',mind:'Chủ Mưu'};
  const artFile=c=>{ const k=NJ.kind(c); return k==='trk'?'trk'+NJ.num(c):k; };
  function chip(c,cls){ const k=NJ.kind(c), n=NJ.num(c), key=k==='trk'?'trk'+n:k, f=artFile(c);
    const white=['monk','mart','mind'].includes(k);
    /* Vệt số: dùng background CSS theo màu KC[k] (cam/xanh/đỏ...) thay vì ảnh no-*.webp (thiếu nhiều số).
       Chỉ còn ảnh digit nd-{n}.webp cho SỐ, nền vệt tự vẽ bằng CSS */
    return '<span class="njc '+(white?'wh ':k==='trk'?'tk ':'rl ')+(cls||'')+'" style="--c:'+KC[k]+';--py:'+({spy:'33%',shi:'80%',mind:'70%',monk:'0%',mart:'0%',mys:'0%'}[k]||'100%')+'"><span class="ar"><i>'+PI[k]+'</i><img src="'+AS+f+'.webp'+VQ+'" alt="" onerror="this.remove()"></span><span class="bd"><span class="hd">'+(white?'':'<b class="no" style="--nc:'+KC[k]+'"><img class="dg" src="'+AS+'nd-'+n+'.webp'+VQ+'" alt="'+n+'"></b>')+'<em>'+KN[key]+'</em></span><small>'+KD[key]+'</small></span></span>'; }
  const HCN={C:'Nhà Hạc',L:'Nhà Sen',R:'Lãng Khách'};
  /* Lá bài Nhà của BẠN (hiển thị modal đầu vòng) — ảnh có chữ "Bạn" và số hạng viết mực tay */
  const houseCard=h=>{ const s=h[0], r=h.slice(1);
    /* Lá bài phe chỉ hiện ở màn đầu ván (ảnh Phi chọn): tím = Lãng Khách, xanh = Sen 1-6, đỏ = Hạc 1-6 */
    const fname=s==='R'?'bai-R':'bai-'+s+'-'+Math.max(1,Math.min(6,+r||1));
    return '<span class="njh'+(s==='R'?' rn':'')+'"><img src="'+AS+fname+'.webp?v=1" alt="" draggable="false"></span>'; };
const TBL='<img class="tbl" src="assets/table.webp?v=2" alt="" draggable="false">';
/* Đợt 7: bàn dọc cho điện thoại đứng (cùng khung đỏ, lòng bàn cao hơn) */
const TBLP='<img class="tbl" src="assets/table-p.webp?v=2" alt="" draggable="false">';
  const SKY={k:'nj3',h:'<img class="njbg" src="assets/bg.webp?v=1" alt="">'};
  /* ---- Khung "ngôi nhà" bao quanh avatar (ô ghế) ---- */
  /* h: 'C' (Hạc đỏ) | 'L' (Sen xanh) | 'R' (Lãng tím) | null (chưa biết, đen) */
  /* n: hạng (1..N), chỉ hiện khi đã reveal */
  const HFM={C:['#d4283a','#5a0e14','#ffd978'],L:['#2f66c6','#0b1a52','#9fc9ff'],R:['#8a2fbe','#2a0a4a','#d4b0ff']};
  function houseFrame(h,n){
    /* Chùa Nhật — ảnh Gemini đã có số sẵn trong vòng tròn nhỏ trên đỉnh
       h: 'C' (Hạc đỏ 1-6) | 'L' (Sen xanh 1-6) | 'R' (Lãng tím) | null (chưa biết → đen có '?') */
    let key, cls;
    if(!h){ key='U'; cls='off'; }
    else if(h==='R'){ key='R'; cls='on'; }
    else { key=h+'-'+Math.max(1,Math.min(6,n||1)); cls='on'; }
    return '<span class="nj-hf '+cls+'" data-h="'+(h||'U')+'" style="background-image:url('+AS+'hf-'+key+'.webp'+VQ+')"></span>';
  }
  /* Shuriken (phi tiêu) có số — dùng cho token Honor; n=tổng điểm 0-20 */
  function shu(n){ n=Math.max(0,Math.min(20,n|0)); if(n===0) return ''; return '<img class="nj-shu-img" src="'+AS+'shu-'+n+'.webp'+VQ+'" alt="'+n+'" draggable="false">'; }
  const SHU='<img class="nj-shu-img" src="'+AS+'shu-1.webp'+VQ+'" alt="" draggable="false">';
  /* Phi tiêu úp (không số): token Honor của người khác */
  const SHUB=AS+'shu-back.webp'+VQ;
  /* Kiếm 3 màu + vệt máu (dùng cho animation giết) */
  const SW={b:AS+'sw-b.webp'+VQ,p:AS+'sw-p.webp'+VQ,w:AS+'sw-w.webp'+VQ};
  const BLOOD=AS+'blood.webp'+VQ;
  /* Thanh katana vẽ bằng SVG (sắc nét mọi cỡ), lưỡi ngắn gọn. Mũi kiếm ở mép phải (x=128, y=11).
     c: b = chuôi xanh (Shinobi, Sát Thủ Mù) | p = chuôi tím (Kẻ Lừa Lọc) | w = chuôi trắng (Tăng Gương phản đòn) */
  function katana(c){ const H={b:'#1f4596',p:'#5b2b8f',w:'#ece4cf'}[c]||'#1f4596', W=c==='w'?'#7a6a4a':'#f1e3bd';
    let wrap=''; for(let i=0;i<5;i++) wrap+='<path d="M'+(9+i*6.6)+' 8.2l3 3.3-3 3.3-3-3.3z" fill="'+W+'" opacity=".85"/>';
    return '<svg viewBox="0 0 128 22" aria-hidden="true"><defs><linearGradient id="njkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d3dae2"/><stop offset="1" stop-color="#6f7a87"/></linearGradient></defs>'
      +'<path d="M53 8.4Q92 5.6 128 11Q91 12.4 53 14.6Z" fill="url(#njkb)" stroke="#3c434c" stroke-width=".5"/>'
      +'<path d="M55 12.7Q90 10.8 121 11.2" fill="none" stroke="#fff" stroke-width=".8" opacity=".8"/>'
      +'<rect x="47" y="8.3" width="6.5" height="6.4" rx="1" fill="#c99a3a" stroke="#5a3a10" stroke-width=".5"/>'
      +'<ellipse cx="44.5" cy="11.5" rx="3" ry="8.8" fill="#2a2018" stroke="#d6aa4a" stroke-width="1.3"/>'
      +'<rect x="4" y="7.7" width="37" height="7.6" rx="3.4" fill="'+H+'" stroke="#111" stroke-width=".7"/>'+wrap
      +'<rect x="1" y="7.2" width="5" height="8.6" rx="1.8" fill="#d6aa4a" stroke="#5a3a10" stroke-width=".5"/></svg>'; }
  return {HC,IC,PC,PI,chip,houseCard,SKY,TBL,TBLP,houseFrame,SHU,SHUB,shu,SW,BLOOD,katana};
})();
