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
  function chip(c,cls){ const k=NJ.kind(c), n=NJ.num(c); return '<span class="nj-cd '+(cls||'')+'" style="--c:'+PC[k]+'"><i>'+PI[k]+'</i><b>'+(n||'')+'</b><small>'+NJ.cardName(c).replace(/ \(\d\)$/,'')+'</small></span>'; }
  const houseCard=h=>'<div class="dd-rc" style="--c1:'+HC[h[0]][0]+';--c2:'+HC[h[0]][1]+'">'+IC[h[0]]+'<h3>'+NJ.houseName(h)+'</h3><small>'+(h==='R'?'Không thuộc Nhà nào':'Hạng '+h.slice(1)+(h.slice(1)==='1'?' (cao nhất)':''))+'</small></div>';
  const SKY={k:'nj',h:'<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><circle cx="310" cy="70" r="34" fill="#f4eac2" opacity=".55"/><g fill="#0b0f22" opacity=".9"><path d="M0 300 V210 L40 160 L70 205 L120 130 L170 210 L220 170 L270 215 L330 150 L400 215 V300Z"/></g><g fill="#e8453c" opacity=".35"><rect x="60" y="205" width="40" height="6"/><rect x="66" y="195" width="28" height="10"/></g></svg>'};
  return {HC,IC,PC,PI,chip,houseCard,SKY};
})();
