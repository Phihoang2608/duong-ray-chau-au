/* ===================== NHÀ ĐỘC TÀI — HÌNH VẼ ===================== */
const SHART=(()=>{
  const C={lib:['#3d7fd9','#173c7a'],fas:['#c8374a','#6e1020'],hit:['#7a1226','#1a0509']};
  const svg=(b,c)=>'<svg class="avi" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+b+'</svg>';
  const IC={
    lib:svg('<path d="M50 10 L84 22 V50 C84 72 68 86 50 92 C32 86 16 72 16 50 V22Z" fill="#e8f1ff" stroke="#fff" stroke-width="3"/><path d="M50 22 V80 M30 40 H70" stroke="#2f6fd0" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="40" r="9" fill="#ffd978" stroke="#b7791f" stroke-width="3"/>'),
    fas:svg('<path d="M18 38 Q50 6 82 38 V62 Q82 86 50 92 Q18 86 18 62Z" fill="#f7d6d9" stroke="#fff" stroke-width="3"/><path d="M28 48 Q38 40 46 50 Q38 58 28 48Z M72 48 Q62 40 54 50 Q62 58 72 48Z" fill="#7a1226"/><path d="M38 74 Q50 66 62 74" stroke="#7a1226" stroke-width="5" fill="none" stroke-linecap="round"/>'),
    hit:svg('<path d="M14 70 L22 30 L38 52 L50 22 L62 52 L78 30 L86 70Z" fill="#ffd978" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="70" width="72" height="14" rx="4" fill="#b7791f" stroke="#fff" stroke-width="3"/><circle cx="50" cy="52" r="6" fill="#c8374a"/>')};
  const DESC={lib:'Bạn là Phe Tự Do. Bạn không biết ai là ai, hãy dùng lý lẽ và phiếu bầu để tìm ra Nhà Độc Tài. Ban hành 5 Luật Tự Do, hoặc hành quyết Nhà Độc Tài để thắng.',
    fas:'Bạn là Phe Độc Tài. Bạn biết ai là đồng bọn và ai là Nhà Độc Tài. Ban hành 6 Luật Độc Tài, hoặc đưa Nhà Độc Tài làm Thủ Tướng sau khi có 3 Luật Độc Tài để thắng.',
    hit:'Bạn là Nhà Độc Tài. Hãy giấu thân phận. Với 5–6 người, Phe Độc Tài biết bạn và bạn biết họ. Với 7–10 người, bạn không biết ai là đồng bọn nhưng họ biết bạn.'};
  const card=(r,big)=>'<div class="rc2 '+r+'"><span class="md">'+IC[r]+'</span><b>'+SH.RN[r]+'</b><small>'+(r==='lib'?'Phe Tự Do':'Phe Độc Tài')+'</small></div>';
  const GL={L:'<svg viewBox="0 0 24 24"><path d="M12 2.6l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.6 6.2 19.9l1.5-6.4L2.8 9.2l6.5-.6z" fill="currentColor"/></svg>',
    F:'<svg viewBox="0 0 24 24"><path d="M3 9.5l7 2.2v2.6c-3.2.6-6-1.2-7-4.8zM21 9.5l-7 2.2v2.6c3.2.6 6-1.2 7-4.8z" fill="currentColor"/><path d="M9 19h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};
  const pol=(c,small)=>'<span class="sh-pol '+(c==='L'?'L':'F')+(small?' sm':'')+'" title="'+(c==='L'?'Luật Tự Do':'Luật Độc Tài')+'"><i>'+GL[c==='L'?'L':'F']+'</i><b>'+(c==='L'?'Tự Do':'Độc Tài')+'</b></span>';
  const SKY={k:'sh',h:'<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#c8374a" stroke-width="2" opacity=".6"><circle cx="200" cy="150" r="110"/><circle cx="200" cy="150" r="70"/></g><g fill="#c8374a" opacity=".25"><rect x="20" y="170" width="40" height="130"/><rect x="70" y="130" width="50" height="170"/><rect x="290" y="150" width="45" height="150"/><rect x="345" y="190" width="40" height="110"/></g></svg>'};
  return {C,IC,DESC,card,pol,SKY,GL};
})();
