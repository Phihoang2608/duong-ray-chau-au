/* CỜ TỶ PHÚ — hình vẽ SVG tự thiết kế (xúc xắc, quân cờ, nhà, khách sạn) */
const TPART=(()=>{
  const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]};
  const die=(v,cls)=>`<svg viewBox="0 0 100 100" class="${cls||''}"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fffdf6" stroke="#3a2412" stroke-width="5"/>${(PIPS[v]||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${v===1?'#c62828':'#2b1a0c'}"/>`).join('')}</svg>`;
  const house=c=>`<svg viewBox="0 0 10 10"><path d="M1 9V4.5L5 1l4 3.5V9z" fill="${c||'#2e9b4e'}" stroke="#14451f" stroke-width=".8"/></svg>`;
  const hotel=()=>`<svg viewBox="0 0 20 10"><rect x="1" y="1.5" width="18" height="7.5" rx="1.2" fill="#d32f2f" stroke="#5b0d0d" stroke-width=".9"/><rect x="4" y="3.4" width="2.6" height="2.6" fill="#ffe9a8"/><rect x="8.7" y="3.4" width="2.6" height="2.6" fill="#ffe9a8"/><rect x="13.4" y="3.4" width="2.6" height="2.6" fill="#ffe9a8"/></svg>`;
  return {die,house,hotel};
})();
