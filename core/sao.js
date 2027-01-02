/* core/sao.js — SAO VÀ TINH TÚY: mỗi trò cho gì khi thắng, ký hiệu trên thẻ trò, câu nhắc trước ván, phần hướng dẫn lên rank.
   Đây là chỗ DUY NHẤT xếp loại trò; core/prog.js đọc ở đây để tính, nên chữ hiện ra luôn khớp cách tính thật.
   - 'ca'  : thắng người thật +1 sao, thêm tinh túy (trò chiến thuật, ván dài, đấu trí)
   - 'sao' : thắng người thật +1 sao (trò bài và cờ gọn, có kỹ năng)
   - 'tt'  : chỉ có tinh túy (trò dễ, nhanh, may rủi)
   Sao luôn là số nguyên. Đủ 100 tinh túy thì thêm 1 sao. */
(function(){
  if(window.PBG_SAO) return;
  const ROOT=((document.currentScript&&document.currentScript.src)||'').replace(/core\/sao\.js.*$/,'');
  const L={
    ca:['da-quy','gach-bong','va-chan','chan-meo','duong-ray-chau-au','duong-ray-bac-my','dao-khai-hoang','co-ty-phu','duong-mon','thung-lung','rung-tranh-ba','bang','co-tuong','co-vay','chess','chess-3d','ma-soi','avalon','nha-doc-tai','dem-ninja'],
    sao:['den-long','tien-len','tlmb','sam-loc','phom','mau-binh','bai-tan','cat-te','ganh-xiec','bien-muoi','tiec-sushi','side-effects','meo-no','the-gang','thuyen-truong','o-an-quan','co-ganh'],
    tt:['van-dong-vien','bon-mau','lat-7','ca-ngua','lo-to','poker','xi-to','lieng','xi-dach','ba-cay','bau-cua','xoc-dia']};
  const NUA=['lieng','xi-dach','ba-cay','bau-cua','xoc-dia'];                 // đặt cược may rủi: tinh túy tính một nửa
  const GON=['tien-len','sam-loc','phom','co-ganh','o-an-quan','ganh-xiec','bai-tan'];   // trò gọn, thắng là lên 1 sao
  const MAY=50;                                                              // thắng máy ở trò có sao: +50 tinh túy (2 ván = 1 sao)
  const M={}; Object.keys(L).forEach(k=>L[k].forEach(g=>M[g]=k));
  const of=g=>M[g]||'sao';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const NGOI=c=>`<img class="sg-i" src="${ROOT}brand/rank/star-${c||'on'}.webp" alt="" width="18" height="18">`;
  /* viên tinh túy: vẽ bằng SVG, bốn mặt sáng tối như đá mài */
  const NGOC=`<svg class="sg-i sg-ng" viewBox="0 0 24 24" aria-hidden="true"><path fill="#7DB8FF" d="M12 1 15 9 12 12z"/><path fill="#4C86F0" d="M15 9 23 12 12 12z"/><path fill="#6A5AE0" d="M23 12 15 15 12 12z"/><path fill="#4A3CC0" d="M15 15 12 23 12 12z"/><path fill="#5B6BE6" d="M12 23 9 15 12 12z"/><path fill="#7C8BF5" d="M9 15 1 12 12 12z"/><path fill="#A9D3FF" d="M1 12 9 9 12 12z"/><path fill="#D6ECFF" d="M9 9 12 1 12 12z"/></svg>`;
  const css=document.createElement('style'); css.textContent=`
  .sg-i{display:inline-block!important;width:1.25em!important;height:1.25em!important;object-fit:contain!important;vertical-align:-.27em;transform:none!important}
  .sg-tag{position:absolute;right:8px;top:8px;z-index:3;display:inline-flex;align-items:center;gap:1px;height:30px;padding:0 5px 0 9px;box-sizing:border-box;border-radius:15px;background:linear-gradient(180deg,#fff,#FFF3D6);border:1px solid #F2C66B;box-shadow:0 2px 6px rgba(29,20,8,.32);color:#A34A06;font:800 15px/1 "Baloo 2","Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;pointer-events:none}
  .sg-tag .sg-i{width:24px!important;height:24px!important;vertical-align:0;flex:none}.sg-tag .sg-ng{width:19px!important;height:19px!important;margin-left:3px}
  .sg-tag img.sg-i,.sg-kh img.sg-i{margin-left:2px;filter:saturate(1.7) brightness(1.18) drop-shadow(0 1px 1px rgba(120,70,0,.35))}
  .sg-tag.tt{background:linear-gradient(180deg,#fff,#E6EEFF);border-color:#A9BEF5;color:#3F4FC4;padding:0 7px 0 9px}.sg-tag.tt .sg-ng{margin-left:2px}
  @media(max-width:640px){.sg-tag{right:6px;top:6px;height:26px;font-size:13.5px;padding:0 4px 0 7px}.sg-tag .sg-i{width:21px!important;height:21px!important}.sg-tag .sg-ng{width:17px!important;height:17px!important;margin-left:2px}.sg-tag.tt{padding:0 6px 0 8px}}
  .sg-kh{display:inline-flex;align-items:center;gap:1px;font-weight:800;white-space:nowrap}.sg-kh .sg-i{width:1.55em!important;height:1.55em!important;vertical-align:0}.sg-kh .sg-ng{width:1.2em!important;height:1.2em!important;margin-left:3px}
  .sg-so{white-space:nowrap}.sg-s{display:inline-block;width:1.3em;height:1.3em;margin:0 .12em;vertical-align:-.3em;overflow:hidden;white-space:nowrap;text-indent:200%;background:url(${ROOT}brand/rank/star-on.webp) center/contain no-repeat;filter:saturate(1.7) brightness(1.18)}
  .sg-van{display:flex;align-items:center;justify-content:center;gap:5px;min-height:22px;margin:0 0 7px;font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;color:inherit}
  .sg-hang{display:flex;justify-content:center;gap:6px;margin:8px 0 2px}.sg-hang img{width:30px;height:30px;object-fit:contain}
  .sg{scroll-margin-top:170px;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#1D2A4A;text-align:left}.sg h4{margin:18px 0 8px;font:800 16px "Baloo 2","Be Vietnam Pro",sans-serif}.sg h4:first-child{margin-top:4px}
  .sg p{margin:0;font-size:13.5px;line-height:1.5;color:#64728F}.sg-b{display:flex;gap:12px;align-items:center;padding:11px 12px;margin-bottom:8px;border:1.5px solid #DFE6F1;border-radius:14px;background:#fff}
  .sg-b>i{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:12px;background:#FFF4DC;font:800 24px/1 sans-serif;color:#D89A1E}.sg-b>i img,.sg-b>i svg{width:30px!important;height:30px!important}
  .sg-b div{min-width:0}.sg-b strong{display:block;font-size:14.5px;line-height:1.35;color:#1D2A4A}
  .sg-n{padding:12px;margin-bottom:10px;border:1.5px solid #DFE6F1;border-radius:14px;background:#fff}.sg-n.ca{border-color:#F0B53C;background:#FFFAEE}.sg-n.tt{background:#F6F9FE}
  .sg-n>strong{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:15px}.sg-n>strong em{font-style:normal;color:#2F6FC4}.sg-c{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
  .sg-c a{display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border-radius:17px;background:#fff;border:1.5px solid #DFE6F1;color:#1D2A4A;font:600 13px/1 "Be Vietnam Pro",sans-serif;text-decoration:none;touch-action:manipulation}.sg-c a:active{background:#FFF1DE}
  .sg ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.6;color:#64728F}`; document.head.appendChild(css);

  /* ký hiệu trên ảnh trò ở trang chủ */
  function tag(g){ if(g==='rung-tranh-ba') return ''; /* game riêng, chưa cộng sao và tinh túy: không ghi thưởng kẻo hứa suông */ const k=of(g), ten=k==='tt'?'Thắng được tinh túy':'Thắng người thật: +1 sao'+(k==='ca'?' và tinh túy':''); return `<span class="sg-tag${k==='tt'?' tt':''}" role="img" aria-label="${ten}" title="${ten}">${k==='tt'?'+'+NGOC:'+1'+NGOI()+(k==='ca'?NGOC:'')}</span>`; }
  const KH=(...x)=>`<span class="sg-kh">${x.join('')}</span>`;
  /* câu trước ván. may = đấu với máy */
  function van(g,may){ const k=of(g); if(k==='tt') return 'Thắng ván này: '+KH('+',NGOC); return may?`Thắng máy: ${KH('+'+MAY,NGOC)} · Thắng 2 ván: ${KH('+1',NGOI())}`:`Thắng ván này: ${KH('+1',NGOI(),k==='ca'?NGOC:'')}`; }
  /* câu có số sao ("+1 sao", "2/4 sao"): đổi chữ "sao" đứng sau con số thành hình. Chữ vẫn nằm trong trang cho máy đọc màn hình. Nhận chữ thường, trả HTML đã an toàn. */
  const chu=s=>esc(s).replace(/([+−-]?\d[\d.\/]*)( sao)(?![\p{L}\p{M}])/gu,'<span class="sg-so">$1<span class="sg-s">$2</span></span>');
  const vanHTML=(g,may)=>`<p class="sg-van"><span>${van(g,may)}</span></p>`;
  /* một dãy sao của hạng hiện tại: sáng = đã có */
  function hang(co,tong){ if(!(tong>0&&tong<=6)) return ''; let h=''; for(let i=0;i<tong;i++) h+=`<img src="${ROOT}brand/rank/star-${i<co?'on':'off'}.webp" alt="" width="30" height="30">`; return `<div class="sg-hang" role="img" aria-label="${co} trên ${tong} sao">${h}</div>`; }
  function guide(){ const G=(window.GAMES||[]).filter(x=>x.ready&&x.id!=='rung-tranh-ba'&&!(window.PBG_BETA&&PBG_BETA.is(x.id)&&!PBG_BETA.ok())), nm=x=>String(x.title).replace(/\s*\(.*\)\s*$/,'');
    const ds=k=>`<div class="sg-c">${G.filter(x=>of(x.id)===k).map(x=>`<a href="${ROOT}games/${x.id}/">${esc(nm(x))}</a>`).join('')}</div>`;
    return `<div class="sg"><h4>Lên rank thế nào?</h4>
      <div class="sg-b"><i>${NGOI()}</i><div><strong>Thắng 1 ván với người thật: lên 1 sao</strong><p>Sao lên từng ngôi một, không có nửa sao.</p></div></div>
      <div class="sg-b"><i>${NGOC}</i><div><strong>Đủ 100 tinh túy: thêm 1 sao nữa</strong><p>Tinh túy có từ ván chơi, nhiệm vụ, rương tối, chuỗi ngày và giải tuần.</p></div></div>
      <div class="sg-b"><i><img src="${ROOT}brand/rank/k1.webp" alt=""></i><div><strong>Đủ sao là thăng hạng</strong><p>Đồng IV → Đồng III → Đồng II → Đồng I → Bạc IV. Đồng, Bạc, Vàng mỗi hạng 4 sao; lên cao hơn thì 5 đến 6 sao.</p></div></div>
      <h4>Chơi trò nào để lên rank?</h4>
      <div class="sg-n ca"><strong>${KH('+1',NGOI(),NGOC)}</strong><p>Lên rank nhanh nhất. Trò chiến thuật, đấu trí, ván dài hơn.</p>${ds('ca')}</div>
      <div class="sg-n"><strong>${KH('+1',NGOI())}</strong><p>Trò gọn hơn, thắng là lên sao ngay.</p>${ds('sao')}</div>
      <div class="sg-n tt"><strong>${KH('+',NGOC)}<em>chỉ có tinh túy</em></strong><p>Trò dễ, nhanh, vui. Thua cũng không mất sao.</p>${ds('tt')}</div>
      <h4>Chơi với máy</h4><p>Thắng máy ở trò có sao được ${MAY} tinh túy, nên thắng 2 ván là thêm 1 sao. Thua máy không mất sao. Mỗi ngày tính 10 ván máy đầu tiên.</p>
      <h4>Khi nào mất sao?</h4><ul><li>Đồng: thua không mất sao.</li><li>Bạc: 4 lần thua mới mất 1 sao. Vàng: 2 lần. Bạch Kim: 4 lần mất 3 sao.</li><li>Từ Ngọc Trai trở lên: mỗi lần thua mất 1 sao.</li><li>Số trên là bàn 2 người. Bàn càng đông càng lâu mất: bàn 4 người thì chậm gấp 3.</li><li>Đang ở 0 sao của bậc thì có 3 lần được giữ bậc.</li><li>Ván hòa và ván dưới 3 phút không đổi sao. Bỏ ván với người thật quá 5 phút tính là thua.</li><li>Từ Kim Cương, nghỉ quá 14 ngày thì mỗi ngày mất 2 sao, nhưng không rớt khỏi Kim Cương.</li></ul></div>`; }
  window.PBG_SAO={of,L,NUA,GON,MAY,tag,van,vanHTML,chu,hang,guide,NGOI,ROOT};
  document.querySelectorAll('[data-sg]').forEach(e=>{ e.innerHTML='<span>'+van(e.dataset.sg,true)+'</span>'; });   /* bàn chơi vẽ xong trước khi file này về */
})();
