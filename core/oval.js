/* BÀN BẦU DỤC DÙNG CHUNG — core/oval.js
   Kiểu bàn rộng, người chơi ngồi quanh mép bàn, thẻ tên kính mờ (ảnh đại diện + tên + 2 dòng phụ),
   đồng hồ lượt trên ảnh đại diện, chip nhà cái, cột phải Lịch sử / Điểm / Chat trên máy tính.
   Mỗi game một bảng màu (theme). Cách dùng trong ui.js:
     Oval.use('poker')                         — gọi 1 lần khi dựng giao diện
     Oval.pos(n, rel)                          — vị trí ghế thứ rel (0 = bạn, ở dưới giữa) → {x,y} theo %
     Oval.plate({av,name,me,bot,l2,l3,turn,tmr,dealer,out,cls}) — HTML thẻ tên
     Oval.side(S, ME, api, {rows:[[tên, giá trị, làNgườiNày]], log:[...] , rowsTitle}) — cột phải (tự ẩn khi màn nhỏ)
*/
const Oval = (()=>{
  const TH = {
    // bg: nền trang · rim: viền bàn · f1/f2: mặt bàn · acc: dòng phụ 1 · hi: viền lượt · b1/b2: lưng bài
    poker:   {bg:'#0b0f17', bg2:'#121a28', rim:'#1b2333', rim2:'#2a3447', f1:'#1a2333', f2:'#0f1521', acc:'#5b9dff', hi:'#6aa7ff', b1:'#22305a', b2:'#2c3d70'},
    tienlen: {bg:'#07130f', bg2:'#0c1f19', rim:'#13261f', rim2:'#22413a', f1:'#15352b', f2:'#0b1e18', acc:'#3fd6a0', hi:'#4fe3b0', b1:'#174a3a', b2:'#1f5e4a'},
    phom:    {bg:'#150a0e', bg2:'#221017', rim:'#2a141b', rim2:'#43222c', f1:'#3a1822', f2:'#1d0b11', acc:'#ff8fa6', hi:'#ffb3c2', b1:'#5a1f2e', b2:'#76293d'},
    xidach:  {bg:'#0e0a18', bg2:'#181128', rim:'#1f1733', rim2:'#33284f', f1:'#24193d', f2:'#120c21', acc:'#b08cff', hi:'#c3a6ff', b1:'#3a2a66', b2:'#4b3785'},
    bacay:   {bg:'#06121a', bg2:'#0b1f2b', rim:'#112836', rim2:'#1e4154', f1:'#123447', f2:'#081b26', acc:'#4cc9f0', hi:'#7fdcff', b1:'#14405a', b2:'#1b5675'},
    gang:    {bg:'#06101c', bg2:'#0d2038', rim:'#4a3512', rim2:'#9a7226', f1:'#1f5e4b', f2:'#0b2a24', acc:'#f2c14e', hi:'#ffd36b', b1:'#173a5e', b2:'#0c2b47'},
    west:    {bg:'#160e07', bg2:'#24170c', rim:'#3b2410', rim2:'#5e3a1a', f1:'#6b4a2b', f2:'#3e2914', acc:'#ffb454', hi:'#ffc977', b1:'#6b3a17', b2:'#8a4c1f'},
    meo:     {bg:'#fff6e9', bg2:'#ffebd0', rim:'#c97a1e', rim2:'#f0a95a', f1:'#ffe7bc', f2:'#f6c87e', acc:'#ff8a1e', hi:'#ffad5c', b1:'#ffb25c', b2:'#e8842a'},
    side:    {bg:'#071417', bg2:'#0d2227', rim:'#123038', rim2:'#1f4d58', f1:'#14404a', f2:'#0a2228', acc:'#5eead4', hi:'#7af2df', b1:'#155563', b2:'#1d7181'},
    xiec:    {bg:'#170a0a', bg2:'#271212', rim:'#3a1616', rim2:'#5c2424', f1:'#5a1d1d', f2:'#2e0d0d', acc:'#ffd166', hi:'#ffdf8a', b1:'#7a1f1f', b2:'#f2c14e'},
    lat7:    {bg:'#0a1020', bg2:'#111a33', rim:'#18244a', rim2:'#2a3b75', f1:'#1b2b5c', f2:'#0d1533', acc:'#ff9f43', hi:'#ffb76b', b1:'#253c86', b2:'#ff9f43'},
    bien:    {bg:'#061b3a', bg2:'#0a2d55', rim:'#1f6b8f', rim2:'#3fb0c8', f1:'#3fc9d8', f2:'#0d5985', acc:'#ffe7a3', hi:'#9be7ff', b1:'#1b4f80', b2:'#3fb0c8'},
    tlmb:    {bg:'#0a1410', bg2:'#11261c', rim:'#3a2a12', rim2:'#6b4f22', f1:'#1c5a3c', f2:'#0c2a1c', acc:'#ffd36b', hi:'#ffe08a', b1:'#7a1f1f', b2:'#a82c2c'},
    sam:     {bg:'#160a12', bg2:'#28111f', rim:'#32152a', rim2:'#532447', f1:'#4a1c3e', f2:'#230c1d', acc:'#ff9ecf', hi:'#ffc0e0', b1:'#6a2259', b2:'#8a2f74'},
    tan:     {bg:'#120c08', bg2:'#22160d', rim:'#3a2410', rim2:'#5f3b1a', f1:'#2f5d3a', f2:'#142a1b', acc:'#ffb454', hi:'#ffc977', b1:'#243a6e', b2:'#31509a'},
    binh:    {bg:'#090d1a', bg2:'#111a33', rim:'#1b2550', rim2:'#2e3f85', f1:'#1c2a63', f2:'#0d1536', acc:'#8fb4ff', hi:'#b3ccff', b1:'#7a1f3a', b2:'#a82c52'},
    lieng:   {bg:'#140808', bg2:'#261010', rim:'#3a1414', rim2:'#5e2222', f1:'#6a1f1f', f2:'#300c0c', acc:'#ffd36b', hi:'#ffe08a', b1:'#1f2f5a', b2:'#2c4285'},
    xito:    {bg:'#07121a', bg2:'#0c2230', rim:'#0f2e40', rim2:'#1c4d69', f1:'#0f4a5c', f2:'#072530', acc:'#5eead4', hi:'#8ff5e4', b1:'#5a1f2e', b2:'#7d2a40'},
    catte:   {bg:'#101008', bg2:'#1f1f0e', rim:'#34300f', rim2:'#57501c', f1:'#4d5a1e', f2:'#242b0d', acc:'#e6f08a', hi:'#f2f8b0', b1:'#5a2d12', b2:'#7d401b'},
    quan:    {bg:'#12100a', bg2:'#241d10', rim:'#3a2a12', rim2:'#6b4f22', f1:'#5a431f', f2:'#2a1f0e', acc:'#ffd36b', hi:'#ffe08a', b1:'#5a2d12', b2:'#7d401b'},
    ngua:    {bg:'#5fb0f0', bg2:'#bfe4ff', rim:'#1b2f52', rim2:'#2d4d85', f1:'#1c3a63', f2:'#0d1c36', acc:'#ffd36b', hi:'#ffe08a', b1:'#253c86', b2:'#31509a'},
    ganh:    {bg:'#10140c', bg2:'#1c2414', rim:'#2a3a1a', rim2:'#47602b', f1:'#34502a', f2:'#182614', acc:'#c8f08a', hi:'#dcf8b0', b1:'#5a2d12', b2:'#7d401b'},
    loto:    {bg:'#1a0a0a', bg2:'#301212', rim:'#4a1616', rim2:'#7a2424', f1:'#7a1f1f', f2:'#3a0c0c', acc:'#ffd36b', hi:'#ffe08a', b1:'#7a1f1f', b2:'#f2c14e'},
    xocdia:  {bg:'#0c0a18', bg2:'#17122c', rim:'#221a40', rim2:'#392c6a', f1:'#2a1f55', f2:'#140e2a', acc:'#ffd36b', hi:'#ffe08a', b1:'#3a2a66', b2:'#4b3785'},
    sushi:   {bg:'#140b08', bg2:'#22140e', rim:'#2e1b12', rim2:'#4a2d1e', f1:'#3f2a1d', f2:'#21140c', acc:'#ff7a59', hi:'#ff9b80', b1:'#7a2e1e', b2:'#f5e6c8'},
  };
  const CSS = `
  html body.ov.ingame:not(.ov-keepbg){background:radial-gradient(120% 90% at 50% 0%,var(--ov-bg2) 0%,var(--ov-bg) 60%)!important;background-attachment:fixed!important;color:#e8ecf3}
  html body.ov.ingame:not(.ov-keepbg) .tb-bg{display:none!important}
  html body.ov.ingame .tb-top{background:rgba(8,11,18,.6)!important;border-bottom:1px solid rgba(255,255,255,.08)!important;backdrop-filter:blur(12px)!important;color:#e8ecf3!important}
  html body.ov.ingame .tb-top .tbtn{background:rgba(255,255,255,.06)!important;color:#e8ecf3!important;border:1px solid rgba(255,255,255,.14)!important}
  html body.ov.ingame .tb-top .tbtn:hover{background:rgba(255,255,255,.13)!important;color:#fff!important}
  html body.ov.ingame .tb-top h1,html body.ov.ingame .tb-top h1 *{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important}
  html body.ov.ingame .tb-top a,html body.ov.ingame .tb-top .code,html body.ov.ingame .tb-top .code b{color:#e8ecf3!important}
  html body.ov.ingame #tb-game .tbtn{background:rgba(255,255,255,.07);color:#eef2f8;border:1px solid rgba(255,255,255,.16);box-shadow:none}
  html body.ov.ingame #tb-game .tbtn:disabled{opacity:.45}
  html body.ov.ingame #tb-game .tbtn.pri{background:var(--ov-acc);border-color:var(--ov-acc);color:#0b0f17;font-weight:bold}
  html body.ov.ingame #tb-game .tbtn.gold{background:linear-gradient(180deg,#ffd36b,#f2b233);border-color:#f2b233;color:#2a1c00;font-weight:bold}

  /* bàn */
  .ov-stage{position:relative;width:100%;max-width:1320px;margin:0 auto;padding:10px 24px 6px;box-sizing:border-box}
  .ov-tbl{position:relative;width:100%;aspect-ratio:2.15/1;max-height:calc(100dvh - 250px);min-height:300px;margin:36px auto 44px}
  .ov-tbl::before{content:"";position:absolute;inset:0;border-radius:999px;background:linear-gradient(180deg,var(--ov-rim2),var(--ov-rim));box-shadow:0 30px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -2px 0 rgba(0,0,0,.4)}
  .ov-tbl::after{content:"";position:absolute;inset:3.2% 2.2%;border-radius:999px;background:radial-gradient(ellipse at 50% 42%,var(--ov-f1) 0%,var(--ov-f2) 78%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),inset 0 10px 40px rgba(0,0,0,.45)}
  .ov-tbl > *{position:absolute;z-index:1}
  .ov-mid{left:50%;top:46%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;width:58%;text-align:center}
  .ov-pot{font-size:14px;color:#c9d1de;letter-spacing:.04em}.ov-pot b{color:#fff;font-size:16px}
  .ov-st{font-size:14px;color:#dfe6f2;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08);border-radius:999px;padding:5px 14px}
  .ov-slot{width:var(--cw,58px);height:calc(var(--cw,58px)*1.42);border-radius:8px;border:1.5px dashed rgba(255,255,255,.22);background:rgba(255,255,255,.03)}

  /* ghế + thẻ tên */
  .ov-seat{transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:2}
  .ov-seat.top{transform:translate(-50%,-34px)}.ov-seat.bot{transform:translate(-50%,calc(-100% + 34px))}
  .ov-plate{position:relative;display:flex;align-items:center;gap:10px;min-width:176px;max-width:230px;padding:8px 16px 8px 8px;box-sizing:border-box;
    background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);border-radius:12px;
    backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 10px 26px rgba(0,0,0,.35);color:#fff;text-align:left}
  .ov-av{position:relative;flex:none;width:46px;height:46px}
  .ov-av .av{width:46px!important;height:46px!important;font-size:19px!important;border-radius:50%!important;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.18)}
  .ov-av .av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
  .ov-tx{min-width:0;line-height:1.25;overflow:hidden}
  .ov-l2,.ov-l3{overflow:hidden;text-overflow:ellipsis}
  .ov-n{font-weight:bold;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ov-n small{font-weight:normal;color:#9aa6b8;font-size:11.5px;margin-left:3px}
  .ov-l2{font-size:12.5px;font-weight:bold;color:var(--ov-acc);white-space:nowrap}
  .ov-l3{font-size:12.5px;color:#a3acbb;white-space:nowrap}
  .ov-plate.turn{border-color:var(--ov-hi);background:linear-gradient(180deg,color-mix(in srgb,var(--ov-hi) 22%,transparent),rgba(255,255,255,.05));box-shadow:0 0 0 1px var(--ov-hi),0 0 26px color-mix(in srgb,var(--ov-hi) 45%,transparent),0 10px 26px rgba(0,0,0,.35)}
  .ov-plate.me{border-color:rgba(255,255,255,.28)}
  .ov-plate.out{opacity:.5;filter:saturate(.4)}
  .ov-tm{position:absolute;right:-6px;bottom:-4px;min-width:24px;height:24px;padding:0 4px;box-sizing:border-box;border-radius:999px;background:#0b0f17;border:2px solid var(--ov-hi);color:#fff;font-size:11.5px;font-weight:bold;display:flex;align-items:center;justify-content:center}
  .ov-tm::after{content:'s'}
  .ov-tm.hot{border-color:#ff5f6d;color:#ffb3b9;animation:ovhot .8s infinite}@keyframes ovhot{50%{transform:scale(1.12)}}
  .ov-d{position:absolute;right:-12px;top:-10px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe08a,#f2b233);color:#3a2600;font-weight:bold;font-size:13px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.4)}
  .ov-badge{display:inline-block;font-size:11px;font-weight:bold;border-radius:6px;padding:0 6px;margin-left:5px;background:rgba(255,255,255,.14);color:#fff;vertical-align:1px}
  .ov-tag{font-size:12.5px;font-weight:bold;border-radius:999px;padding:2px 10px;background:rgba(255,255,255,.92);color:#0b0f17;white-space:nowrap}
  .ov-tag.win{background:#fde047}.ov-tag.lose{background:#fecaca}.ov-tag.info{background:#dbe7ff}

  /* giao diện cũ được chuyển sang */
  .ov-legacy .felt.ov-tbl{background:none!important;box-shadow:none!important;border-radius:0!important;height:auto!important;width:100%!important;margin:36px auto 44px!important}
  .ov-legacy .felt.ov-tbl .arc{color:rgba(255,255,255,.35);z-index:1}
  .ov-legacy .felt.ov-tbl .center,.ov-legacy .felt.ov-tbl .st{z-index:1}
  .ov-legacy .felt.ov-tbl .st{background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08)}
  .ov-legacy .seatbox{z-index:2;min-width:0}
  .ov-legacy .seatbox .tag{border-radius:999px}
  .ov-legacy > .ctrl.ov-ctrl{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03))!important;border:1px solid rgba(255,255,255,.12)!important;color:#e8ecf3}
  .ov-legacy > .ctrl.ov-ctrl span{color:#c9d1de}.ov-legacy > .ctrl.ov-ctrl b{color:var(--ov-acc)}
  .ov-legacy .xlog{color:#aab3c2}.ov-legacy .note{color:#8590a3}
  @media (min-width:1180px){ body.ov-hasside .ov-legacy .xlog{display:none} }
  @media (max-width:760px),(max-height:520px){ .ov-legacy .felt.ov-tbl .arc{display:none} }

  /* lưng bài theo màu bàn */
  body.ov .pc.back{background:linear-gradient(160deg,var(--ov-b2),var(--ov-b1))!important;border:1.5px solid rgba(255,255,255,.22)!important}
  body.ov .pc.back::after{background:repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 4px,transparent 4px 8px)!important;border-color:rgba(255,255,255,.18)!important}
  body.ov .pc{box-shadow:0 6px 14px rgba(0,0,0,.4)}

  /* khung điều khiển dưới bàn */
  .ov-ctrl{max-width:920px;margin:0 auto 8px;padding:12px 16px;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);color:#e8ecf3}
  .ov-ctrl b{color:var(--ov-acc)}
  .ov-ctrl input[type=range]{accent-color:var(--ov-acc)}
  .ov-note{max-width:920px;margin:0 auto;color:#8590a3;font-size:12.5px;text-align:center}
  .ov-log{max-width:920px;margin:4px auto;color:#aab3c2;font-size:13px}

  /* cột phải */
  .ov-side{display:none}
  @media (min-width:1180px){
    body.ov-hasside #tb-game{padding-right:286px;box-sizing:border-box}
    body.ov-hasside .ov-side{display:flex;flex-direction:column;position:fixed;right:16px;top:70px;bottom:16px;width:256px;z-index:20;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);color:#e8ecf3;overflow:hidden}
    body.ov-keepbg .ov-side{background:color-mix(in srgb,var(--ov-bg) 88%,transparent)!important}
    .ov-side .ov-tabs{display:flex;gap:2px;padding:12px 12px 8px;border-bottom:1px solid rgba(255,255,255,.08)}
    .ov-side .ov-tabs button{flex:1;background:none;border:0;color:#9aa6b8;font:inherit;font-size:14px;padding:6px 4px;border-radius:8px;cursor:pointer}
    .ov-side .ov-tabs button.on{color:#fff;font-weight:bold;background:rgba(255,255,255,.08)}
    .ov-side .ov-bd{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
    .ov-side .ov-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.06);font-size:13.5px}
    .ov-side .ov-row .k{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ov-side .ov-row .v{font-weight:bold;color:var(--ov-acc)}
    .ov-side .ov-row.me{border-color:color-mix(in srgb,var(--ov-acc) 45%,transparent)}
    .ov-side .ov-lg{font-size:13px;line-height:1.4;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.04);color:#cfd6e2}
    .ov-side .ov-hint{color:#8590a3;font-size:12.5px;text-align:center;padding:10px}
    .ov-side .ov-h{font-size:12px;color:#8590a3;text-transform:none;margin:4px 2px}
    body.ov-hasside.ov-chat .tb-chat{display:flex!important;right:17px!important;top:118px!important;bottom:17px!important;width:254px!important;max-width:none!important;border-radius:0 0 15px 15px!important;background:transparent!important;border:0!important;box-shadow:none!important;z-index:21!important;flex-direction:column}
    body.ov-hasside.ov-chat .tb-chat .hd{display:none!important}
    body.ov-hasside.ov-chat .tb-chat .ls{flex:1;height:auto!important}
    body.ov-hasside.ov-chat .tb-chat .cm{color:#0b0f17}
    body.ov-hasside .tb-chat input{background:rgba(255,255,255,.92)}
    body.ov-hasside #tb-chatbtn{display:none!important}
  }

  /* điện thoại xoay ngang: thanh trên gọn lại, bong bóng tin nhắn nhỏ lại, bàn không bị ép dẹt */
  @media (max-height:520px) and (orientation:landscape){
    html body.ov.ingame .tb-top{padding:3px 10px!important;gap:6px!important;min-height:0!important}
    html body.ov.ingame .tb-top .tbtn{padding:3px 10px!important;font-size:12.5px!important}
    html body.ov.ingame .tb-top h1{font-size:15px!important}
    body.ov.ingame #msr-bub{width:40px!important;height:40px!important;opacity:.88}
    body.ov.ingame #msr-bub .core svg{width:22px;height:22px}
    .ov-tbl{min-height:170px!important;max-height:calc(100vh - 170px)!important;margin-top:12px!important;margin-bottom:28px!important}
  }

  /* điện thoại */
  @media (max-width:760px){
    .ov-mid .ov-st.big{max-width:48%;font-size:15px;line-height:1.25;white-space:normal;text-align:center;padding:8px 10px}
    .ov-stage{padding:6px 6px 4px}
    .ov-tbl{aspect-ratio:.82/1;max-height:none;margin:34px auto 26px;width:94%}
    .ov-tbl::after{inset:2.6% 3.4%}
    .ov-mid{width:78%;top:47%}
    .ov-plate{min-width:0;max-width:128px;padding:5px 9px 5px 5px;gap:6px;border-radius:10px}
    .ov-av,.ov-av .av{width:32px!important;height:32px!important;font-size:14px!important}
    .ov-n{font-size:12.5px}.ov-l2{font-size:11.5px}.ov-l3{display:none}
    .ov-tm{min-width:20px;height:20px;font-size:10.5px;right:-5px;bottom:-5px}
    .ov-d{width:20px;height:20px;font-size:11px;right:-8px;top:-8px}
  }
  /* điện thoại dọc, từ 4 người: bàn cao hết chỗ trống, ô người chơi dạng cột hẹp bám hai mép để không che giữa bàn */
  @media (max-width:760px) and (orientation:portrait){
    body.ov-cp .ov-tbl{width:100%;aspect-ratio:auto;min-height:0}
    body.ov-cp .ov-tbl::before,body.ov-cp .ov-tbl::after{border-radius:64px}
    body.ov-cp .ov-tbl::after{inset:10px}
    body.ov-cp .ov-seat:not(.me) .ov-plate,body.ov-cp .seatbox:not(.ov-mine) .ov-plate{flex-direction:column;gap:1px;width:76px;max-width:76px;padding:4px 4px 3px;text-align:center;backdrop-filter:none;-webkit-backdrop-filter:none;background:rgba(18,24,38,.86)}
    body.ov-cp .ov-seat:not(.me) .ov-plate.turn,body.ov-cp .seatbox:not(.ov-mine) .ov-plate.turn{background:color-mix(in srgb,var(--ov-hi) 26%,rgba(18,24,38,.92))}
    body.ov-cp .ov-seat:not(.me) .ov-tx,body.ov-cp .seatbox:not(.ov-mine) .ov-tx{width:100%}
    body.ov-cp .ov-seat:not(.me) .ov-n small,body.ov-cp .seatbox:not(.ov-mine) .ov-n small{display:none}
    body.ov-cp .ov-seat:not(.me) .ov-av,body.ov-cp .ov-seat:not(.me) .ov-av .av,body.ov-cp .seatbox:not(.ov-mine) .ov-av,body.ov-cp .seatbox:not(.ov-mine) .ov-av .av{width:28px!important;height:28px!important;font-size:13px!important}
    body.ov-cp .ov-seat:not(.me) .ov-n .ov-badge,body.ov-cp .seatbox:not(.ov-mine) .ov-n .ov-badge{position:absolute;left:-4px;top:-7px;margin:0;font-size:10px;background:#dbe7ff;color:#0b0f17}
    body.ov-cp .ov-seat.ov-mine .ov-plate,body.ov-cp .seatbox.ov-mine .ov-plate{max-width:200px}
    body.ov-cp .ov-n{font-size:12px}body.ov-cp .ov-l2{font-size:11px}
    body.ov-cp .ov-seat,body.ov-cp .seatbox{gap:3px;min-width:0}
    body.ov-cp .ov-seat.ov-sd{transform:translate(-50%,-50%)}
    body.ov-cp .ov-seat.ov-mine,body.ov-cp .seatbox.ov-mine{transform:translate(-50%,calc(-100% + 8px))}
    body.ov-cp .ov-seat.ov-tp,body.ov-cp .seatbox.ov-tp{transform:translate(-50%,0)}
    body.ov-cp .ov-seat:not(.me),body.ov-cp .seatbox:not(.ov-mine){zoom:var(--ovz,1)}
    body.ov-cp .ov-mid{width:auto;max-width:calc(100% - 172px);gap:6px}
    body.ov-cp .ov-tag{font-size:11.5px;padding:1px 7px}
    body.ov-cp .ov-note,body.ov-cp .ov-legacy .note{display:none}
    body.ov-cp .ov-legacy .xlog{max-height:2.7em;overflow:hidden;font-size:12px;margin:2px 8px}
    body.ov-cp .ov-legacy .felt.ov-tbl{margin:6px auto 8px!important}
    body.ov-cp .ov-legacy .felt.ov-tbl .center{width:calc(100% - 176px);top:46%}
    body.ov-cp .ov-legacy .felt.ov-tbl .center .st{font-size:13px;padding:4px 8px}
    body.ov-cp .seatbox:not(.ov-mine) .cards .pc{--cw:22px}body.ov-cp .seatbox:not(.ov-mine) .cards{gap:2px}
    body.ov-cp .seatbox .tag{font-size:11px;padding:0 6px}
    body.ov-cp .ov-stage{padding:4px 6px 2px}
    body.ov-cp .ov-tbl{margin:6px auto 8px}
  }
  @media (max-width:760px) and (orientation:landscape), (max-height:520px){
    .ov-tbl{aspect-ratio:2.3/1;max-height:calc(100vh - 150px);width:100%;margin:16px auto 20px}
    .ov-mid{width:56%}
    .ov-plate{min-width:0;max-width:150px;padding:4px 9px 4px 4px;gap:6px;border-radius:10px}
    .ov-av,.ov-av .av{width:30px!important;height:30px!important;font-size:13px!important}
    .ov-n{font-size:12.5px}.ov-l2{font-size:11.5px}.ov-l3{display:none}
    .ov-tm{min-width:20px;height:20px;font-size:10.5px;right:-5px;bottom:-5px}
    .ov-seat.top{transform:translate(-50%,-22px)}.ov-seat.bot{transform:translate(-50%,calc(-100% + 22px))}
  }
  /* BÀN ĐÔNG TRÊN MÀN NGANG (body.ov-ng): bài và nhãn nằm CẠNH thẻ tên chứ không chồng dọc, nên hai người cùng một bên không đè nhau.
     Chỉ các game trong danh sách NG. Hàng nhãn luôn chừa sẵn chỗ để nhãn hiện hay mất thì ghế vẫn đứng yên. */
  body.ov-ng .ov-tbl > .ov-seat,body.ov-ng .ov-tbl > .seatbox{display:grid;width:max-content;align-items:center;justify-items:center;gap:4px 8px;min-width:0;grid-auto-columns:auto}
  body.ov-ng .ov-tbl > * > .ov-plate{grid-area:pl}
  body.ov-ng .ov-tbl > * > .cards,body.ov-ng .ov-tbl > * > .fan{grid-area:ca}
  body.ov-ng .ov-tbl > * > .ov-tag,body.ov-ng .ov-tbl > * > .tag{grid-area:ta}
  body.ov-ng .ov-tbl > * > .bv-betc,body.ov-ng .ov-tbl > * > .betc{grid-area:be;margin:0}
  body.ov-ng .ov-tbl > .ov-ngL,body.ov-ng .ov-tbl > .ov-ngT{grid-template:"pl ca be" auto "pl ta be" 22px / auto auto auto}
  body.ov-ng .ov-tbl > .ov-ngR{grid-template:"be ca pl" auto "be ta pl" 22px / auto auto auto}
  /* Liêng, Xì Tố: phỉnh cược chung hàng với nhãn, dưới lá bài, để ghế hẹp bớt */
  body.ov-ng .ov-tbl > .ov-seat.ov-ngL,body.ov-ng .ov-tbl > .ov-seat.ov-ngT{grid-template:"pl ca ca" auto "pl ta be" 24px / auto auto 1fr}
  body.ov-ng .ov-tbl > .ov-seat.ov-ngR{grid-template:"ca ca pl" auto "be ta pl" 24px / 1fr auto auto}
  body.ov-ng .ov-tbl > .ov-ngL{left:-1%!important;transform:translate(0,-50%);justify-items:start}
  body.ov-ng .ov-tbl > .ov-ngR{left:auto!important;right:-1%;transform:translate(0,-50%);justify-items:end}
  body.ov-ng .ov-tbl > .ov-ngT{transform:translate(-88px,-34px);justify-items:start}
  body.ov-ng .ov-tbl > .ov-ngM{grid-template:"xx ca be" auto "xx ta be" 22px "pl pl pl" auto / 1fr auto 1fr;transform:translate(-50%,calc(-100% + 34px))}
  body.ov-ng .ov-tbl > .ov-ngM > .bv-betc,body.ov-ng .ov-tbl > .ov-ngM > .betc{justify-self:start}
  body.ov-ng.ov-ngt .ov-tbl > .ov-ngM{grid-template:"ca pl" auto "ta be" 22px / auto auto;transform:translate(-50%,calc(-100% + 30px))}
  body.ov-ng .ov-tbl > .ov-seat:not(.ov-ngM),body.ov-ng .ov-tbl > .seatbox:not(.ov-ngM){zoom:var(--ovz,1)}
  body.ov-ng .ov-tbl > * > .cards .pc + .pc,body.ov-ng .ov-tbl > .dealer > .cards .pc + .pc{margin-left:var(--ngm,0px)}
  body.ov-ng .ov-tbl > .ov-ngL .fan,body.ov-ng .ov-tbl > .ov-ngT .fan{padding-left:6px}
  /* game có tay bài riêng dưới bàn: ghế của mình chỉ có thẻ tên, nhãn đứng bên phải để chừa chỗ cho bài giữa bàn */
  body.ov-ng:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-tbl > .ov-ngM{grid-template:"xx pl ta" auto / 1fr auto 1fr;transform:translate(-50%,calc(-100% + 34px))}
  body.ov-ng:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-tbl > .ov-ngM > .ov-tag{justify-self:start}
  body.ov-ng .ov-tbl > .dealer{top:2%}body.ov-ng.ovt-xidach .ov-tbl > .center{top:52.5%!important}
  body.ov-ng.ov-ngt .ov-tbl > .dealer{display:grid;grid-template:"dl ca" auto "ta ca" 22px / auto auto;gap:4px 8px;justify-items:center;align-items:center}
  body.ov-ng.ov-ngt .ov-tbl > .dealer > .dl{grid-area:dl}
  @media (max-height:520px){ body.ov-ng .ov-tbl > .ov-ngT{transform:translate(-75px,-14px)} }
  body.ov-ng.ov-ngt:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid{top:46%!important;gap:4px}
  body.ov-ng.ov-ngt:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid .pc{--cw:clamp(30px,3.2vw,46px)}
  body.ov-ng.ov-ngt:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid .ov-st{padding:3px 12px}
  body.ov-ng .ov-legacy .felt.ov-tbl .arc{display:none}
  /* điện thoại dọc, các game trong NG: lá bài xếp chồng mép cho vừa bề ngang ghế; Xì Dách để nhãn điểm và phỉnh cược chung một hàng */
  body.ov-cp.ov-ngd .ov-tbl > * > .cards .pc + .pc{margin-left:var(--ngm,0px)!important}
  body.ov-cp.ovt-xidach .ov-tbl > .seatbox{display:grid;width:max-content;grid-template:"ca ca" auto "ta be" 20px "pl pl" auto / auto auto;gap:3px 5px;justify-items:center;justify-content:center;align-items:center}
  body.ov-cp.ovt-xidach .ov-tbl > * > .ov-plate{grid-area:pl}body.ov-cp.ovt-xidach .ov-tbl > .seatbox > .cards{grid-area:ca}body.ov-cp.ovt-xidach .ov-tbl > .seatbox > .tag{grid-area:ta}
  body.ov-cp.ovt-xidach .ov-tbl > .seatbox > .betc{grid-area:be;margin:0}body.ov-cp.ovt-xidach .seatbox .betc .chip{min-width:20px;width:20px;height:20px;font-size:8px;border-width:2px;padding:0}
  body.ov-cp.ovt-xidach .ov-tbl > .seatbox.ov-mine .ov-plate{max-width:176px}
  body.ov-cp.ovt-xidach .ov-tbl > .dealer{top:4%}
  body.ov-cp:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-tbl > .ov-mid{top:54%!important;gap:3px;max-width:calc(100% - 180px)}
  body.ov-cp:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid .ov-st{font-size:12.5px;line-height:1.25;padding:3px 9px;border-radius:12px}
  body.ov-cp:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid .ov-pot{font-size:11px;line-height:1.25}body.ov-cp:is(.ovt-tienlen,.ovt-tlmb,.ovt-catte) .ov-mid .ov-pot b{font-size:12.5px}
  body.ov-cp:is(.ovt-tienlen,.ovt-tlmb) .ov-mid :is(.pile,.bv-pile){flex-wrap:nowrap;gap:0}body.ov-cp:is(.ovt-tienlen,.ovt-tlmb) .ov-mid :is(.pile,.bv-pile) .pc + .pc{margin-left:var(--ngm,3px)}`;
  let injected=false, cur=null, tab='rows';
  const NG=new Set(['lieng','xito','xidach','tienlen','tlmb','catte']); // game dùng cách xếp ghế nằm ngang khi màn ngang
  const OWN=new Set(['bien','xiec','meo','side','ngua','quan','loto','xocdia','lat7','sushi','west']); // game có bàn riêng: giữ nguyên cách xếp cũ
  function use(name,opt){
    const t=TH[name]||TH.poker; if(opt&&opt.keepBg) document.body.classList.add('ov-keepbg');
    if(!injected){ injected=true; const st=document.createElement('style'); st.id='ov-css'; st.textContent=CSS; document.head.appendChild(st); }
    if(cur!==name){ cur=name; const r=document.body.style;
      r.setProperty('--ov-bg',t.bg); r.setProperty('--ov-bg2',t.bg2); r.setProperty('--ov-rim',t.rim); r.setProperty('--ov-rim2',t.rim2);
      r.setProperty('--ov-f1',t.f1); r.setProperty('--ov-f2',t.f2); r.setProperty('--ov-acc',t.acc); r.setProperty('--ov-hi',t.hi);
      r.setProperty('--ov-b1',t.b1); r.setProperty('--ov-b2',t.b2);
      document.body.classList.add('ov','ovt-'+name);
      document.documentElement.style.backgroundColor=t.bg;
      const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=t.bg; }
  }
  /* ghế quanh mép bàn: 0 = bạn ở dưới giữa, đi theo chiều kim đồng hồ */
  function pos(n, rel){
    const narrow = typeof innerWidth!=='undefined' && innerWidth<=760 && innerHeight>innerWidth;
    if(narrow && n>=5 && rel>0 && !OWN.has(cur)){ const m=n-1, D={4:[1,2,1],5:[1,3,1],6:[2,2,2],7:[2,3,2],8:[2,4,2],9:[3,3,3],10:[3,4,3],11:[4,3,4]}[m]||[Math.floor(m/3),m-2*Math.floor(m/3),Math.floor(m/3)];
      const L=D[0], T=D[1], k=rel-1, sy=(j,c)=>24+54*(j+.5)/c, TX={1:[50],2:[30,70],3:[16,50,84],4:[12.5,37.5,62.5,87.5]}[T];
      if(k<L) return {x:12, y:sy(L-1-k,L)};
      if(k<L+T) return {x:TX?TX[k-L]:100*(k-L+.5)/T, y:4};
      return {x:88, y:sy(k-L-T,D[2])}; }
    const a=Math.PI/2 + rel*2*Math.PI/Math.max(1,n);
    const rx=narrow?40:41, ry=narrow?46:46;
    return {x:50+rx*Math.cos(a), y:50+ry*Math.sin(a)};
  }
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function plate(o){
    const cls=['ov-plate', o.turn?'turn':'', o.me?'me':'', o.out?'out':'', o.cls||''].join(' ');
    const tm=o.tmr!=null?`<span class="ov-tm tmr ${o.tmr<=10?'hot':''}" data-ovtm>${o.tmr}</span>`:'';
    /* ghế máy: avatar cung hoàng đạo (core/bots.js) + nhãn BOT nhỏ cạnh tên, không thêm chữ "máy" */
    const ZB=window.PBGbot, zb=!o.me&&!!ZB&&(ZB.has(o.av)||(!!o.bot&&ZB.is(o.name)));
    const av=o.av||'';
    return `<div class="${cls}">${o.dealer?'<span class="ov-d">D</span>':''}<div class="ov-av">${av}${tm}</div>
      <div class="ov-tx"><div class="ov-n">${E(o.name)}${o.me?' <small>(bạn)</small>':zb?ZB.tag:o.bot&&!/^máy\s/i.test(o.name||'')?' <small>máy</small>':''}${o.badge||''}</div>
      ${o.l2!=null?`<div class="ov-l2">${o.l2}</div>`:''}${o.l3!=null?`<div class="ov-l3">${o.l3}</div>`:''}</div></div>`;
  }
  /* cột phải: Điểm / Lịch sử / Chat */
  function side(S, ME, api, o){
    o=o||{}; document.body.classList.add('ov-hasside');
    let el=document.getElementById('ov-side');
    if(!el){ el=document.createElement('aside'); el.id='ov-side'; el.className='ov-side'; document.body.appendChild(el);
      el.addEventListener('click',e=>{ const b=e.target.closest('[data-ovt]'); if(!b) return; tab=b.dataset.ovt;
        document.body.classList.toggle('ov-chat', tab==='chat');
        if(tab==='chat'){ const c=document.getElementById('tb-chat'); if(c&&!c.classList.contains('show')){ const cb=document.getElementById('tb-chatbtn'); if(cb) cb.click(); else c.classList.add('show'); } }
        side.last&&side(side.last[0],side.last[1],side.last[2],side.last[3]); }); }
    side.last=[S,ME,api,o];
    const rows=(o.rows||[]).map(r=>`<div class="ov-row ${r[2]?'me':''}"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join('');
    const log=(o.log||[]).slice(0,40).map(l=>`<div class="ov-lg">${E(l)}</div>`).join('');
    const body= tab==='rows' ? (o.rowsTitle?`<div class="ov-h">${E(o.rowsTitle)}</div>`:'')+(rows||'<div class="ov-hint">Chưa có điểm.</div>')
              : tab==='log' ? (log||'<div class="ov-hint">Chưa có diễn biến.</div>') : '';
    el.innerHTML=`<div class="ov-tabs"><button data-ovt="rows" class="${tab==='rows'?'on':''}">${E(o.rowsTab||'Điểm')}</button><button data-ovt="log" class="${tab==='log'?'on':''}">Lịch sử</button><button data-ovt="chat" class="${tab==='chat'?'on':''}">Chat</button></div><div class="ov-bd">${body}</div>`;
  }
  function tick(left){ document.querySelectorAll('.ov-plate.turn [data-ovtm]').forEach(e=>{ e.textContent=left; e.classList.toggle('hot', left<=10); }); }
  /* chuyển giao diện cũ (.felt.tbl + .seatbox .nm/.sub) sang bàn mới, không phải viết lại luật vẽ của từng game */
  /* kéo các ô người chơi vào trong màn hình để không bị tràn mép/che trên điện thoại */
  function clampSeats(root){ if(laNgang()){ root.querySelectorAll('.seatbox,.ov-seat').forEach(sb=>{ sb.style.marginLeft=''; sb.style.marginTop=''; }); return; } const vw=document.documentElement.clientWidth; root.querySelectorAll('.seatbox,.ov-seat').forEach(sb=>{ sb.style.marginLeft=''; sb.style.marginTop=''; const r=sb.getBoundingClientRect(); if(!r.width) return; const ob=document.getElementById('tb-ord'), lim=ob?ob.getBoundingClientRect().bottom+6:0; if(lim&&r.top<lim&&r.top>lim-90) sb.style.marginTop=Math.round(lim-r.top)+'px'; let dx=0; if(r.right>vw-8) dx=vw-8-r.right; if(r.left+dx<8) dx=8-r.left; if(dx) sb.style.marginLeft=Math.round(dx)+'px'; }); }
  /* điện thoại dọc: kéo bàn cao hết phần trống, rồi thu nhỏ ô người chơi cho tới khi không còn ô nào đè nhau hay đè giữa bàn */
  function fit(stage){
    const tb=stage.querySelector('.ov-tbl'); if(!tb) return;
    const seats=[...tb.querySelectorAll(':scope > .ov-seat, :scope > .seatbox')];
    const narrow=innerWidth<=760 && innerHeight>innerWidth, on=narrow && seats.length>=2 && !OWN.has(cur);
    document.body.classList.toggle('ov-cp', on);
    if(!on){ tb.style.removeProperty('height'); tb.style.removeProperty('--ovz'); return; }
    seats.forEach(s=>{ const x=parseFloat(s.style.left), y=parseFloat(s.style.top), me=s.classList.contains('me')||!!s.querySelector('.ov-plate.me');
      s.classList.toggle('ov-mine', me);
      s.classList.toggle('ov-sd', !me && (x<22||x>78) && y>8 && y<92); s.classList.toggle('ov-tp', !me && y<=8); });
    if(NG.has(cur)){ epBai(tb); epGiua(tb); }
    tb.style.setProperty('--ovz',1); tb.style.removeProperty('height');
    if(!tb.getBoundingClientRect().width){ fit.cho=true; return; }   // bàn còn đang ẩn, chưa có bề rộng: đo lại sau, không thì bàn bị bẹp
    const host=document.getElementById('tb-game')||stage.parentNode; let bot=0;
    [...host.querySelectorAll('*')].forEach(e=>{ if(e.closest('.ov-seat,.seatbox')||(NG.has(cur)&&e.parentNode.closest&&e.parentNode.closest('.xlog'))) return; const r=e.getBoundingClientRect(); if(r.width&&r.height&&getComputedStyle(e).position!=='fixed') bot=Math.max(bot,r.bottom); });
    const w=tb.getBoundingClientRect().width, h0=Math.max(tb.getBoundingClientRect().height, w*.95);
    const ord=document.getElementById('tb-ord'), top=tb.getBoundingClientRect().top, lim=ord?ord.getBoundingClientRect().bottom+4:0;
    const lo=seats.length<=4?.6:.72; const slack=innerHeight-scrollY-bot-6 + (tb.getBoundingClientRect().height-h0);
    tb.style.setProperty('height',Math.round(Math.min(w*1.75, Math.max(slack<0?w*lo:h0, h0+slack)))+'px','important');   // thiếu chỗ thì cho bàn thấp bớt (tới 0,72 bề rộng) để trang không phải cuộn
    { const over=document.documentElement.scrollHeight-innerHeight, hh=tb.getBoundingClientRect().height; if(over>0&&over<200) tb.style.setProperty('height',Math.round(Math.max(w*lo,hh-over))+'px','important'); }
    const hit=()=>{ const R=e=>e.getBoundingClientRect(), I=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3;
      const sr=seats.map(R), mid=[...tb.querySelectorAll(':scope > .ov-mid > *, :scope > .center > *')].filter(e=>e.offsetWidth).map(R);
      for(let i=0;i<sr.length;i++){ if(seats[i].classList.contains('ov-mine')) continue; for(let j=0;j<sr.length;j++) if(j!==i&&(j>i||seats[j].classList.contains('ov-mine'))&&I(sr[i],sr[j])) return true; for(const m of mid) if(I(sr[i],m)) return true; }
      return false; };
    for(let z=1; z>=(NG.has(cur)?.74:.8) && hit(); z-=.06) tb.style.setProperty('--ovz',(z-.06).toFixed(2));
    fit.h=tb.style.height; fit.z=tb.style.getPropertyValue('--ovz'); fit.w=innerWidth;
  }
  /* màn ngang, bàn đông: chọn phía cho từng ghế, xếp lá bài chồng mép vừa bề rộng, rồi thu nhỏ ghế nếu vẫn chạm nhau.
     Mức thu nhỏ chỉ giảm chứ không tăng lại trong cùng một cỡ màn hình, để ghế không phình ra thu vào giữa ván. */
  function laNgang(){ return NG.has(cur) && !(innerWidth<=760 && innerHeight>innerWidth); }
  function ghe(tb){ return [...tb.querySelectorAll(':scope > .ov-seat, :scope > .seatbox')]; }
  function chiaPhia(){ const on=laNgang(), b=document.body, thap=cur==='xidach'?520:620; if(b.classList.contains('ov-ng')!==on) b.classList.toggle('ov-ng',on); if(b.classList.contains('ov-ngt')!==(on&&innerHeight<=thap)) b.classList.toggle('ov-ngt',on&&innerHeight<=thap); b.classList.toggle('ov-ngd',NG.has(cur)&&!on);
    /* vừa xoay máy: ghế còn giữ chỗ của chiều cũ, tính lại theo chiều mới (ghế xếp theo thứ tự người chơi, ghế của mình là gốc) */
    if(NG.has(cur)) document.querySelectorAll('.ov-stage .ov-tbl').forEach(tb=>{ if(tb._ng===undefined){ tb._ng=on; return; } if(tb._ng===on) return; tb._ng=on; const g=[...tb.querySelectorAll(':scope > .ov-seat')], n=g.length, me=Math.max(0,g.findIndex(s=>s.classList.contains('me')));
      g.forEach((s,i)=>{ const P=pos(n,(i-me+n)%n); s.style.left=P.x+'%'; s.style.top=P.y+'%'; }); });
    document.querySelectorAll('.ov-stage .ov-tbl').forEach(tb=>ghe(tb).forEach(s=>{ const x=parseFloat(s.style.left), me=s.classList.contains('me')||!!s.querySelector('.ov-plate.me');
      const c=!on?'':me?'ov-ngM':x<42?'ov-ngL':x>58?'ov-ngR':parseFloat(s.style.top)<50?'ov-ngT':'ov-ngM';
      ['ov-ngM','ov-ngL','ov-ngR','ov-ngT'].forEach(k=>{ if(s.classList.contains(k)!==(k===c)) s.classList.toggle(k,k===c); }); })); }
  /* lá bài của một người xếp chồng mép để không rộng quá chỗ dành cho ghế đó */
  function epBai(tb){ const W=tb.clientWidth, doc=document.body.classList.contains('ov-cp');
    tb.querySelectorAll(':scope > * > .cards').forEach(c=>{ const n=c.children.length; c.style.setProperty('gap','0px'); if(n<2){ c.style.removeProperty('--ngm'); return; } const w=c.children[0].offsetWidth, o=c.parentNode, cai=o.classList.contains('dealer'), me=o.classList.contains('ov-ngM')||o.classList.contains('ov-mine');
      const max=Math.max(w*1.5, doc?(cai?W-190:me?W*.52:Math.min(92,W*.235)):W*(cai||me?.28:.125)); c.style.setProperty('--ngm',Math.min(3,(max-w)/(n-1)-w).toFixed(1)+'px'); }); }
  function epGiua(tb){ const p=tb.querySelector('.ov-mid .pile,.ov-mid .bv-pile'); if(!p) return; const n=p.children.length, w=n?p.children[0].offsetWidth:0; if(n>1&&w) p.style.setProperty('--ngm',Math.min(3,(tb.clientWidth-184-w)/(n-1)-w).toFixed(1)+'px'); }
  let ngK='', ngZ=1;
  function ngang(stage){
    const tb=stage.querySelector('.ov-tbl'); if(!tb||!laNgang()) return; const W=tb.clientWidth; if(!W) return;
    const seats=ghe(tb), k=innerWidth+'x'+innerHeight+'|'+seats.length; if(k!==ngK){ ngK=k; ngZ=1; }
    epBai(tb);
    tb.style.setProperty('--ovz',ngZ);
    const R=e=>e.getBoundingClientRect(), I=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
    const cham=()=>{ const g=seats.map(s=>[...s.children].filter(e=>e.offsetWidth).map(R)), m=[...tb.querySelectorAll(':scope > .ov-mid > *, :scope > .center > *, :scope > .dealer > *')].filter(e=>e.offsetWidth).map(R);
      for(let i=0;i<g.length;i++){ if(seats[i].classList.contains('ov-ngM')) continue; for(let j=0;j<g.length;j++) if(j>i||(j<i&&seats[j].classList.contains('ov-ngM'))) for(const a of g[i]) for(const b of g[j]) if(I(a,b)) return true; for(const a of g[i]) for(const b of m) if(I(a,b)) return true; }
      return false; };
    while(ngZ>.66 && cham()){ ngZ=+(ngZ-.06).toFixed(2); tb.style.setProperty('--ovz',ngZ); }
  }
  /* bàn vừa được vẽ lại (thẻ mới, chưa có chiều cao): dùng ngay chiều cao vừa đo để không chớp bẹp trước khi đo lại */
  function giu(){ if(!fit.h||fit.w!==innerWidth||!document.body.classList.contains('ov-cp')) return; document.querySelectorAll('.ov-stage .ov-tbl').forEach(t=>{ if(!t.style.height){ t.style.setProperty('height',fit.h,'important'); t.style.setProperty('--ovz',fit.z); } }); }
  function adapt(root, o){
    o=o||{}; if(!root) return; use(o.theme||'poker');
    root.classList.add('ov-stage','ov-legacy');
    root.querySelectorAll('.felt.tbl,.felt').forEach(f=>{ if(!f.closest('.ov-plate')) f.classList.add('ov-tbl'); });
    root.querySelectorAll('.seatbox').forEach(sb=>{
      const nm=sb.querySelector(':scope > .nm'); if(!nm) return;
      const sub=sb.querySelector(':scope > .sub');
      const av=nm.querySelector('.av'); const b=nm.querySelector('b'); const tm=nm.querySelector('.tmr');
      const roles=[...nm.querySelectorAll('.role')]; const dealer=roles.some(r=>r.classList.contains('d')||r.textContent.trim()==='D');
      const badge=roles.filter(r=>!(r.classList.contains('d')||r.textContent.trim()==='D')).map(r=>`<span class="ov-badge">${r.innerHTML}</span>`).join('');
      const me=/\(bạn\)/.test(nm.textContent);
      const tnum=tm?parseInt(tm.textContent,10):null;
      const extra=[...nm.childNodes].filter(x=>x.nodeType===1&&!x.matches('.av,b,.tmr,.role')).map(x=>x.outerHTML).join('');
      const html=plate({av:av?av.outerHTML:'', name:b?b.textContent:'', me, l2:sub?sub.innerHTML:null, l3:o.l3?o.l3(sb):null, turn:sb.classList.contains('turn'), tmr:isNaN(tnum)?null:tnum, dealer, out:sb.classList.contains('out'), badge:badge+extra});
      const t=document.createElement('div'); t.innerHTML=html; const pl=t.firstElementChild;
      nm.replaceWith(pl); if(sub) sub.remove();
      sb.classList.add('ov-lseat'); const y=parseFloat(sb.style.top); if(!isNaN(y)) sb.classList.add(y<45?'ov-up':'ov-dn');
    });
    root.querySelectorAll(':scope > .ctrl').forEach(c=>c.classList.add('ov-ctrl'));
    clampSeats(root);
    if(!adapt._rz){ adapt._rz=1; addEventListener('resize',()=>document.querySelectorAll('.ov-legacy').forEach(clampSeats)); }
    if(o.S) side(o.S,o.ME,o.api,{rowsTab:o.rowsTab, rowsTitle:o.rowsTitle, rows:o.rows||[], log:o.log||o.S.log||[]});
  }
  /* TỰ CO KHU CHƠI THEO CHIỀU CAO: khi cả bàn + bài + nút cao hơn khung nhìn (cửa sổ thường có thanh địa chỉ/tab,
     không phải toàn màn hình), thu nhỏ ĐỀU toàn khu để VỪA khung mà KHÔNG vùng nào đè vùng nào. Bố cục giữ nguyên,
     chỉ nhỏ lại — nên thanh thông báo, bài đã đánh, bài trên tay, nút thao tác đều còn chỗ, không bị che.
     Dùng visualViewport nên đúng cả khi thanh địa chỉ hiện/ẩn; chạy lại khi đổi cỡ cửa sổ hay bật/tắt toàn màn hình. */
  function fitH(stage){
    if(!stage) return;
    stage.style.transform=''; stage.style.height='';           // reset để đo kích thước thật
    if(document.body.classList.contains('ov-cp')) return;      // điện thoại dọc đã tự xếp lại ghế
    const hdr=document.querySelector('.tb-top');
    const top=hdr?hdr.getBoundingClientRect().bottom:0;
    const vv=(window.visualViewport&&window.visualViewport.height)||innerHeight;
    const avail=vv-top-4;
    const nat=stage.scrollHeight;                               // chiều cao thật của khu chơi
    if(avail<140 || nat<=avail+1) return;                      // đã vừa, không cần co
    const f=Math.max(.52, avail/nat);
    if(f>=.995) return;
    stage.style.transformOrigin='top center';
    stage.style.transform='scale('+f.toFixed(3)+')';
    stage.style.height=Math.ceil(nat*f)+'px';                  // ép khung bằng đúng chiều cao đã co → không thừa khoảng, không cuộn oan
  }
  if(typeof document!=='undefined'){ let q=0; const run=()=>{ q=0; fit.cho=false; document.querySelectorAll('.ov-stage').forEach(st=>{ try{ fit(st); }catch(e){} try{ chiaPhia(); ngang(st); }catch(e){} clampSeats(st); try{ fitH(st); }catch(e){} }); if(fit.cho) setTimeout(go,300); }; const go=()=>{ if(q) return; q=requestAnimationFrame(run); };
    /* xoay máy, thanh trên đổi chiều cao, thanh địa chỉ thu vào: bàn đổi cỡ mà không có gì được vẽ lại, nên phải tự theo dõi cỡ bàn để xếp lại */
    let RO=null, cho=0; const kenh=typeof MessageChannel!=='undefined'?new MessageChannel():null; if(kenh) kenh.port1.onmessage=()=>{ cho=0; run(); };
    if(document.fonts&&document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',()=>{ if(NG.has(cur)) run(); });   // phông chữ tải xong muộn làm thẻ tên rộng ra
    const theoCo=ds=>{ if(!kenh||typeof ResizeObserver==='undefined') return; if(!RO) RO=new ResizeObserver(es=>{ let doi=false; es.forEach(e=>{ const k=e.target.clientWidth+'x'+e.target.clientHeight; if(e.target._co&&e.target._co!==k) doi=true; e.target._co=k; }); if(doi&&!cho){ cho=1; kenh.port2.postMessage(0); } }); RO.disconnect(); ds.forEach(t=>RO.observe(t)); };
    const start=()=>{ new MutationObserver(()=>{ chiaPhia(); giu();
      /* sáu game trong NG: bàn vừa vẽ mới thì xếp NGAY trước khi trình duyệt kịp hiện ra, không đợi khung hình sau, để không chớp cảnh bài đè nhau */
      if(NG.has(cur)){ const moi=[...document.querySelectorAll('.ov-stage .ov-tbl')].filter(t=>!t._xep); if(moi.length){ moi.forEach(t=>{ t._xep=1; }); run(); theoCo(moi); } } go(); }).observe(document.body,{childList:true,subtree:true}); addEventListener('resize',go); if(window.visualViewport){ visualViewport.addEventListener('resize',go); visualViewport.addEventListener('scroll',go); } go(); };
    if(document.body) start(); else addEventListener('DOMContentLoaded',start); }
  return { use, pos, plate, side, tick, adapt, themes:TH, esc:E };
})();
if (typeof module!=='undefined') module.exports=Oval;
