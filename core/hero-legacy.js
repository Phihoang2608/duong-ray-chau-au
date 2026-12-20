/* Giao diện vào phòng kiểu "hero" cho các game có menu riêng (Đường Ray Châu Âu / Bắc Mỹ).
   Cột trái tối + ảnh lớn bên phải, 2 tab: Chơi với bạn bè / Chơi với máy. Không đổi logic game. */
(function(){
  var css = [
  ':root{--hl-cover:none}',
  'html body #menu .mpanel,html body #lobby .lbox{background:var(--th-bg,#2a0f14)!important;color:#f6e6d0!important;border:0!important;box-shadow:none!important;font-family:"Be Vietnam Pro",system-ui,sans-serif!important;text-align:left!important;animation:none!important;scrollbar-width:none}',
  'html body #menu .mpanel::-webkit-scrollbar,html body #lobby .lbox::-webkit-scrollbar{display:none}',
  'html body #menu .mtrainrow,html body #menu .scene{display:none!important}',
  'html body #menu .mpanel h1,html body #lobby .lbox h2{font-family:"Baloo 2",sans-serif!important;font-weight:800!important;font-size:30px!important;color:var(--th-acc,#ffd77a)!important;-webkit-text-fill-color:var(--th-acc,#ffd77a)!important;background:none!important;text-shadow:none!important;margin:0 0 6px!important;animation:none!important}',
  'html body #menu .mpanel .sub,html body #lobby .lbox p{color:#d9bfa6!important;font-style:normal!important;font-size:14px;margin:0 0 14px}',
  'html body #lobby .lbox h3{color:var(--th-acc,#ffd77a)!important;font-size:14px;margin:14px 0 6px}',
  'html body #menu .mpanel label,html body #lobby .lbox label{color:#d9bfa6!important;font-size:13px;font-weight:600!important;display:block;margin:10px 0 4px}',
  'html body #menu .mpanel input,html body #menu .mpanel select,html body #lobby .lbox input,html body #lobby .lbox select{background:#3a1820!important;border:1.5px solid #5a2a34!important;color:#fff!important;border-radius:12px!important;padding:10px 12px;width:100%;box-sizing:border-box;font:600 15px "Be Vietnam Pro",sans-serif}',
  'html body #menu .mpanel button,html body #lobby .lbox button,html body #menu .mpanel #hubBtn{background:#3a1820!important;color:#f6e6d0!important;border:1.5px solid #6a3340!important;border-radius:12px!important;box-shadow:none!important;text-shadow:none!important;font:600 15px "Be Vietnam Pro",sans-serif!important;padding:11px 14px!important;cursor:pointer;width:100%;box-sizing:border-box;display:block;margin:8px 0 0;text-align:center;text-decoration:none}',
  'html body #menu .mpanel button:hover,html body #lobby .lbox button:hover{border-color:var(--th-acc,#ffd77a)!important;color:var(--th-acc,#ffd77a)!important}',
  'html body #menu .mpanel button.primary,html body #lobby .lbox button.primary,html body #lobby .lbox button.cpcode{background:var(--th-acc,#ffd77a)!important;color:var(--th-on,#3a1408)!important;border:0!important;font-weight:800!important;box-shadow:0 3px 0 var(--th-acc3,#b8892a)!important}',
  'html body #menu .mpanel button.big{font-size:16px!important}',
  'html body #menu .mpanel #resumeBtn[style*="display: none"]{display:none!important}',
  '.hl-tabs{display:flex;gap:6px;background:#1c0a0e;border-radius:14px;padding:4px;margin:14px 0 10px}',
  'html body #menu .mpanel .hl-tabs button{margin:0!important;border:0!important;background:transparent!important;color:#d9bfa6!important;padding:9px 6px!important;border-radius:10px!important}',
  'html body #menu .mpanel .hl-tabs button.on{background:var(--th-acc,#ffd77a)!important;color:var(--th-on,#3a1408)!important;font-weight:800!important}',
  'html body #menu .mpanel .ghost{background:transparent!important;border-style:dashed!important}.hl-det{margin-top:12px}.hl-det summary{cursor:pointer;font-size:13px;color:#d9bfa6}',
  '.hl-more{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.hl-more>*{margin:8px 0 0!important}',
  'html body #menu .mpanel .hl-more #hubBtn{grid-column:1/-1}',
  'html body #lobby .lbox .invite .code{background:var(--th-acc,#ffd77a)!important;color:var(--th-on,#3a1408)!important;box-shadow:none!important;animation:none!important;font-size:38px!important;padding:6px 18px 6px 28px;border-radius:12px;display:inline-block}',
  'html body #lobby .lbox .invite{text-align:left}',
  'html body #lobby .lbox .ilab{color:#d9bfa6;font-size:12px}',
  'html body #lobby .lbox .steps{color:#d9bfa6;font-size:13.5px}html body #lobby .lbox .steps b{color:var(--th-acc,#ffd77a)}',
  'html body #lobby .lbox .ilink{background:#3a1820!important;border:1px dashed #6a3340!important;color:#d9bfa6!important}',
  'html body #lobby .lbox .lp{background:#3a1820!important;color:#fff!important;animation:none!important}',
  'html body #lobby .lbox .lbtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}html body #lobby .lbox .lbtns button{margin:0!important}',
  /* chỉ ẩn nút "Sao chép lời mời" ở sảnh chủ phòng (đứng ngay trước nút Bắt đầu ván). Trước đây ẩn MỌI nút đầu tiên nên mất nút Vào phòng / Thử lại / Rời phòng */
  'html body #lobby .lbox .lbtns button:first-child:not(.primary):has(+button.primary){display:none}html body #lobby .lbox .lbtns button.primary{grid-column:1/-1}',
  'html body #lobby .lbox .lchat{border-top:1px solid #5a2a34!important}',
  'html body #lobby .lbox .chatList,html body #lobby .lbox .chatBox{background:#1c0a0e!important;color:#f6e6d0!important;border:1px solid #5a2a34!important;border-radius:12px}html body #lobby .lbox .cmempty,html body #lobby .lbox .cmx{color:#d9bfa6!important}html body #lobby .lbox .chatForm{display:flex;gap:6px;margin-top:6px}html body #lobby .lbox .chatForm button{width:auto;margin:0!important}html body #lobby .lbox .quick button{width:auto;display:inline-block;padding:6px 10px!important;font-size:12.5px!important}',
  '@media(min-width:900px){',
  ' #menu{display:grid;grid-template-columns:minmax(400px,500px) 1fr;padding:0!important;background:var(--th-bg,#2a0f14)!important;align-items:stretch!important;justify-content:stretch!important}',
  ' #menu.hidden{display:none!important}',
  ' #menu::before{display:none!important}',
  ' #menu::after,#lobby:not(.hidden)::after{content:"";background:var(--hl-cover) center/cover no-repeat var(--th-bg,#2a0f14);display:block;grid-column:2}',
  ' html body #menu .mpanel{grid-column:1;border-radius:0!important;max-width:none!important;width:auto!important;height:100%;padding:48px 44px!important;overflow:auto;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}',
  ' #lobby:not(.hidden){display:grid!important;grid-template-columns:minmax(400px,520px) 1fr;padding:0!important;background:var(--th-bg,#2a0f14)!important;align-items:stretch!important;justify-content:stretch!important;backdrop-filter:none!important}',
  ' html body #lobby .lbox{grid-column:1;border-radius:0!important;max-width:none!important;width:auto!important;max-height:none!important;height:100%;padding:36px 40px!important;overflow:auto;box-sizing:border-box}',
  '}',
  '@media(min-width:900px){html body #lobby:not(.hidden) .lbox .lchat{position:absolute;right:20px;top:20px;bottom:20px;width:min(380px,calc(100% - 580px));margin:0;padding:14px;border-radius:20px;background:rgba(28,10,14,.78)!important;border:1px solid rgba(255,220,160,.25)!important;backdrop-filter:blur(8px);display:flex;flex-direction:column;z-index:2}html body #lobby .lbox .lchat .chatBox{flex:1;min-height:0;display:flex;flex-direction:column}html body #lobby .lbox .lchat .chatList{flex:1;height:auto!important}}',
  '@media(max-width:899px){',
  ' #menu::before{background:rgba(20,6,10,.55)!important}',
  ' html body #menu .mpanel,html body #lobby .lbox{border-radius:20px!important;padding:22px 20px!important;max-width:460px!important;box-shadow:0 20px 50px rgba(0,0,0,.5)!important}',
  ' #lobby{background:rgba(20,6,10,.8)!important}',
  '}'
  ].join('\n');
  function $(s,r){return (r||document).querySelector(s)}
  window.HeroLegacy = { init:function(o){
    var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
    try{window.TB_applyTheme&&TB_applyTheme(o.id)}catch(e){}
    document.documentElement.style.setProperty('--hl-cover','url("'+o.cover+'")');
    var m=$('#menu'), p=m&&$('.mpanel',m); if(!p) return;
    var sub=$('.sub',p), nameL=$('label[for=pname]',p), nameI=$('#pname',p);
    var nbL=$('label[for=nbots]',p), nbS=$('#nbots',p);
    var cr=$('#createBtn',p), jn=$('#joinBtn',p), rs=$('#resumeBtn',p), startB=$('#startBtn',p);
    var more=document.createElement('div'); more.className='hl-more';
    ['#rulesBtn2','#soundBtn2','#hubBtn'].forEach(function(s){var e=$(s,p); if(e) more.appendChild(e)});
    var go=document.createElement('div'); go.className='hl-go';
    if(cr){ cr.style.gridColumn=''; cr.textContent='👥 Tạo phòng'; go.appendChild(cr); }
    if(startB){ startB.classList.remove('big'); startB.innerHTML='<img class="bi" src="../../core/img/bot/adventure-bot.webp" alt="" draggable="false">Chơi với máy'; go.appendChild(startB); }
    if(rs) go.appendChild(rs);
    if(jn){ jn.style.gridColumn=''; jn.classList.add('ghost'); go.appendChild(jn); }
    var det=document.createElement('details'); det.className='hl-det'; det.innerHTML='<summary>Tuỳ chỉnh khi chơi với máy</summary>';
    if(nbL){ nbL.textContent='Số đối thủ máy'; det.appendChild(nbL);} if(nbS) det.appendChild(nbS);
    if(nbS) go.appendChild(det);
    var junk=$('.mgrid',p); if(junk) junk.remove();
    p.appendChild(go); p.appendChild(more);
  }};
})();
