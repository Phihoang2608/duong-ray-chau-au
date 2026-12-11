/* ===================== HIỆP SĨ BÀN TRÒN — hình vai trò (SVG) ===================== */
const AVART=(()=>{
  const C={merlin:['#5b7be0','#1a2a73'],percival:['#4aa3e8','#13457a'],servant:['#7fa7d8','#2a4670'],assassin:['#c43a4d','#4a0f1d'],morgana:['#a64ad0','#3d0f5a'],mordred:['#8a1f3a','#2a0612'],oberon:['#7a6a8a','#241a30'],minion:['#b5483a','#4a1510']};
  const D={
    merlin:'<path d="M50 6 L74 62 H26Z" fill="#3f4fc0" stroke="#e8c45a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="64" rx="34" ry="8" fill="#2a3590" stroke="#e8c45a" stroke-width="3"/><path d="M50 26 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill="#ffe27a"/><path d="M30 72 Q50 96 70 72 Q50 82 30 72Z" fill="#f4f1ff" stroke="#c9c5e8" stroke-width="2"/>',
    percival:'<path d="M50 8 L84 20 V50 Q84 78 50 94 Q16 78 16 50 V20Z" fill="#dfe6f2" stroke="#fff" stroke-width="3"/><path d="M50 16 L77 26 V50 Q77 72 50 86 Q23 72 23 50 V26Z" fill="#2f78c4"/><path d="M50 22 V80 M32 44 H68" stroke="#ffe27a" stroke-width="7" stroke-linecap="round"/>',
    servant:'<path d="M50 8 L84 20 V50 Q84 78 50 94 Q16 78 16 50 V20Z" fill="#cfd8e6" stroke="#fff" stroke-width="3"/><path d="M50 16 L77 26 V50 Q77 72 50 86 Q23 72 23 50 V26Z" fill="#46689a"/><circle cx="50" cy="48" r="14" fill="#f4f1ff" stroke="#c9d6ee" stroke-width="3"/><path d="M50 40 V56 M42 48 H58" stroke="#46689a" stroke-width="4" stroke-linecap="round"/>',
    assassin:'<path d="M50 6 L58 60 H42Z" fill="#e6e9f0" stroke="#fff" stroke-width="2"/><path d="M50 6 L58 60 H50Z" fill="#aab2c2"/><rect x="34" y="60" width="32" height="8" rx="3" fill="#c89a3a" stroke="#6a4a12" stroke-width="2"/><rect x="45" y="68" width="10" height="22" rx="3" fill="#5a1a1a" stroke="#2a0a0a" stroke-width="2"/><circle cx="50" cy="93" r="5" fill="#c89a3a"/><path d="M42 24 q-10 6 -16 20 M58 24 q10 6 16 20" fill="none" stroke="#c43a4d" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    morgana:'<path d="M66 12 A38 38 0 1 0 66 88 A30 30 0 1 1 66 12Z" fill="#e8d3ff" stroke="#fff" stroke-width="2"/><circle cx="52" cy="50" r="9" fill="#7a2aa8"/><circle cx="52" cy="50" r="4" fill="#1a0030"/><path d="M70 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M74 64 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z" fill="#ffe27a"/>',
    mordred:'<path d="M14 72 L20 28 L38 50 L50 18 L62 50 L80 28 L86 72Z" fill="#2a0612" stroke="#e8c45a" stroke-width="4" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="12" rx="3" fill="#8a1f3a" stroke="#e8c45a" stroke-width="3"/><circle cx="50" cy="16" r="5" fill="#c0283a"/><circle cx="20" cy="26" r="4" fill="#c0283a"/><circle cx="80" cy="26" r="4" fill="#c0283a"/>',
    oberon:'<path d="M18 86 Q18 30 50 14 Q82 30 82 86Z" fill="#3a2f4a" stroke="#c9c5e8" stroke-width="3"/><path d="M30 56 Q50 38 70 56 Q50 74 30 56Z" fill="#fff" stroke="#241a30" stroke-width="2.5"/><circle cx="50" cy="56" r="10" fill="#8a6ab0"/><circle cx="50" cy="56" r="4.5" fill="#0a0414"/>',
    minion:'<path d="M26 14 L74 86 M74 14 L26 86" stroke="#e6e9f0" stroke-width="9" stroke-linecap="round"/><path d="M26 14 L74 86 M74 14 L26 86" stroke="#9aa2b2" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="12" fill="#b5483a" stroke="#fff" stroke-width="3"/>'
  };
  const icon=(r,cls)=>'<svg viewBox="0 0 100 100" class="avi '+(cls||'')+'" aria-label="'+AV.RN[r]+'">'+D[r]+'</svg>';
  const DESC={
    merlin:'Bạn biết ai thuộc phe Mordred (trừ Mordred). Hãy dẫn dắt phe Chính Nghĩa một cách kín đáo: nếu Sát Thủ đoán ra bạn ở cuối ván, phe Chính Nghĩa thua.',
    percival:'Bạn thấy hai người là Merlin hoặc Morgana nhưng không biết ai là ai. Hãy bảo vệ Merlin thật.',
    servant:'Bạn không biết gì cả. Dùng lý lẽ và lá phiếu để giúp các nhiệm vụ thành công.',
    assassin:'Phe Mordred. Bạn biết đồng bọn (trừ Oberon). Nếu phe Chính Nghĩa hoàn thành 3 nhiệm vụ, bạn có một lần đoán ra Merlin để lật ngược thế cờ.',
    morgana:'Phe Mordred. Bạn biết đồng bọn (trừ Oberon). Bạn hiện ra giống Merlin trước mắt Percival, hãy đánh lừa anh ta.',
    mordred:'Phe Mordred. Bạn biết đồng bọn (trừ Oberon) nhưng Merlin không nhìn thấy bạn.',
    oberon:'Phe Mordred nhưng làm việc một mình: bạn không biết đồng bọn và họ cũng không biết bạn. Merlin vẫn nhìn thấy bạn.',
    minion:'Phe Mordred. Bạn biết đồng bọn (trừ Oberon). Hãy làm nhiệm vụ thất bại mà không bị lộ.'
  };
  const card=(r,cls)=>'<div class="rc2 '+(AV.isEvil(r)?'evil':'good')+'"><span class="md">'+icon(r)+'</span><b>'+AV.RN[r]+'</b><small>'+(AV.isEvil(r)?'Phe Mordred':'Phe Chính Nghĩa')+'</small></div>';
  const TK={ok:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',bad:'<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'};
  const SKY={k:'av',h:'<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="avg"><stop offset="0" stop-color="#e8c45a" stop-opacity=".35"/><stop offset="1" stop-color="#e8c45a" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="150" r="140" fill="url(#avg)"/><circle cx="200" cy="150" r="110" fill="none" stroke="#e8c45a" stroke-opacity=".35" stroke-width="3"/><circle cx="200" cy="150" r="80" fill="none" stroke="#e8c45a" stroke-opacity=".25" stroke-width="2"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{ const a=i/12*Math.PI*2; return `<circle cx="${200+110*Math.cos(a)}" cy="${150+110*Math.sin(a)}" r="5" fill="#e8c45a" fill-opacity=".5"/>`; }).join('')+'</svg>'};
  return {C,icon,card,DESC,SKY,TK};
})();
