/* ===== Cấu hình nhận diện 8 nhân vật (một nguồn duy nhất cho giao diện, nhãn tên, thẻ người chơi, cờ và nhà) ===== */
(function(){
  const mix=(c,t,k)=>{ const n=parseInt(c.slice(1),16), m=parseInt(t.slice(1),16), f=(s)=>Math.round(((n>>s)&255)*(1-k)+((m>>s)&255)*k); return '#'+[16,8,0].map(s=>f(s).toString(16).padStart(2,'0')).join(''); };
  const lum=c=>{ const n=parseInt(c.slice(1),16); return (0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))/255; };
  const D=[
    ['meo','Mèo','#EF8A32','paw','Mái cam, hai tai mèo nhỏ trên mái, dấu chân mèo trên mặt tiền; khách sạn có phù hiệu mèo vàng'],
    ['cho','Chó','#3478D4','bone','Mái xanh dương, khúc xương trên mái, dấu chân chó; khách sạn có logo xương vàng'],
    ['tho','Thỏ','#ED74AC','ears','Mái hồng, hai tai thỏ dài, cà rốt trên mặt tiền; khách sạn đôi tai thỏ viền vàng'],
    ['gau','Gấu','#32965D','bear','Mái xanh lá, hai tai tròn nhỏ, biểu tượng mặt gấu; khách sạn sang trọng'],
    ['cao','Cáo','#DA4545','tail','Mái đỏ, tai cáo nhọn, đuôi cáo trắng'],
    ['gautruc','Gấu trúc','#23AF9B','bamboo','Mái xanh ngọc, hai tai đen tròn, họa tiết lá tre'],
    ['hamster','Hamster','#EDB829','seed','Mái vàng, tai tròn nhỏ, hạt hướng dương'],
    ['canhcut','Cánh cụt','#8054CC','bow','Mái tím, nơ vàng, trang trí cánh chim']
  ];
  window.TPCHAR=D.map((d,i)=>({ i, id:d[0], name:d[1], c:d[2],
    bg:mix(d[2],'#ffffff',.82),              /* màu nền nhạt */
    bg1:mix(d[2],'#1a0a0e',.62), bg2:mix(d[2],'#12060a',.74),   /* nền thẻ đậm hài hòa */
    border:mix(d[2],'#000000',.18),          /* màu viền */
    text:lum(d[2])>.62?'#2a1a05':'#ffffff',  /* chữ tương phản trên màu chính */
    avatar:'assets/tokens/'+d[0]+'.webp?v=12', flag:d[3], detail:d[4] }));
})();
