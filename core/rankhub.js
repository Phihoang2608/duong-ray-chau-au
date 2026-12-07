/* RANK HUB — khối Rank + Bảng xếp hạng nằm ngay đầu trang chủ (bản thử trên nhánh rank-v2).
   Dùng dữ liệu của core/prog.js (P.prog) và danh sách users trên Firestore (P.db). */
(function(){
  const box=document.getElementById('rkHub'); if(!box) return;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CSS=`
  .rk-hub{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:16px;margin:0 0 18px;padding:16px;border-radius:24px;position:relative;overflow:hidden;
    background:radial-gradient(120% 140% at 0% 0%,#5a1220 0%,#2a0a12 55%,#1c0610 100%);border:1.5px solid #b98a2e;box-shadow:0 10px 28px rgba(60,10,20,.28),inset 0 0 0 1px rgba(255,214,120,.18);color:#fff3d6;font-family:"Be Vietnam Pro",sans-serif}
  .rk-hub::before{content:"";position:absolute;inset:6px;border-radius:19px;border:1px solid rgba(255,214,120,.28);pointer-events:none}
  .rk-me,.rk-top{position:relative;z-index:1;min-width:0}
  .rk-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;font:800 18px "Baloo 2",sans-serif;color:#ffd978;letter-spacing:.01em}
  .rk-h small{font:600 12.5px "Be Vietnam Pro",sans-serif;color:#d9b97a}
  .rk-card{position:relative;display:grid;grid-template-columns:1fr;justify-items:center;gap:12px;padding:16px 14px 14px;text-align:center;border-radius:18px;overflow:hidden;
    background:radial-gradient(90% 60% at 50% 38%,rgba(120,40,70,.55),rgba(30,8,16,.2) 70%),linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.18));box-shadow:inset 0 0 22px rgba(0,0,0,.4)}
  .rk-stage{position:relative;width:min(100%,380px);aspect-ratio:380/350;margin:0 auto}
  .rk-stage svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .rk-stage .sig{transform-origin:190px 205px;animation:rkTurn 60s linear infinite}
  @keyframes rkTurn{to{transform:rotate(360deg)}}
  .rk-stage .st{transform-box:fill-box;transform-origin:center;rotate:var(--r,0deg)}
  .rk-stage .st.on{filter:drop-shadow(0 0 6px rgba(255,210,80,.95));animation:rkPop .6s cubic-bezier(.2,1.8,.4,1) both,rkTw 2.8s ease-in-out 1s infinite;animation-delay:calc(var(--i)*90ms),calc(1s + var(--i)*.25s)}
  @keyframes rkTw{50%{transform:scale(1.14)}}
  .rk-stage .st.off{opacity:.55}
  .rk-bg{position:absolute;z-index:1;left:22%;top:28%;width:56%;height:auto;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 10px 14px rgba(0,0,0,.65));animation:rkFloat 3.6s ease-in-out infinite}
  @keyframes rkFloat{50%{transform:translateY(-3%)}}
  .rk-stage .rk-bg{animation:rkFloat 4.2s ease-in-out infinite,rkGlow 4.2s ease-in-out infinite}
  @keyframes rkGlow{0%,100%{filter:drop-shadow(0 10px 14px rgba(0,0,0,.65)) drop-shadow(0 0 0 rgba(255,214,110,0))}50%{filter:drop-shadow(0 10px 14px rgba(0,0,0,.65)) drop-shadow(0 0 14px rgba(255,214,110,.55))}}
  .rk-sh{position:absolute;z-index:2;left:22%;top:28%;width:56%;aspect-ratio:1;pointer-events:none;-webkit-mask:var(--b) center/contain no-repeat;mask:var(--b) center/contain no-repeat;
    background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%) 160% 0/250% 100% no-repeat;mix-blend-mode:soft-light;animation:rkFloat 4.2s ease-in-out infinite,rkShine 5.5s ease-in-out 1s infinite}
  @keyframes rkShine{0%{background-position:160% 0}35%,100%{background-position:-60% 0}}
  @media (prefers-reduced-motion:reduce){.rk-stage .rk-bg,.rk-sh{animation:none}}
  .rk-bw{position:absolute;z-index:1;left:22%;top:28%;width:56%;aspect-ratio:1;animation:rkFloat 4.2s ease-in-out infinite,rkGlow 4.2s ease-in-out infinite;filter:drop-shadow(0 10px 14px rgba(0,0,0,.65))}
  @property --fa{syntax:'<number>';inherits:true;initial-value:0}
  .rk-bw{animation:rkFloat 4.2s ease-in-out infinite,rkGlow 4.2s ease-in-out infinite,rkFlap 2.6s ease-in-out infinite}
  .rk-w{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;clip-path:inset(0 calc(100% - var(--x1)) 0 var(--x0));transform-origin:var(--px) 50%;transform:rotate(calc(var(--fa)*var(--k)*var(--sg)*1deg))}
  .rk-w.wc{clip-path:inset(0 calc(100% - var(--R)) 0 var(--L));transform:none}
  @keyframes rkFlap{0%,100%{--fa:0}22%{--fa:9}48%{--fa:-2}70%{--fa:3.5}}
  @media (prefers-reduced-motion:reduce){.rk-w,.rk-bw{animation:none}}
  .rk-card{background:radial-gradient(78% 58% at 50% 36%,var(--rkh,#6a1a30) 0%,var(--rkc,#2a0a12) 62%,rgba(0,0,0,.55) 135%)!important;transition:background .6s}
  .rk-tt{font-weight:700!important;letter-spacing:.04em;color:#ffd978;opacity:1!important;margin-right:4px}
  .rk-es{width:min(90%,330px);margin:2px auto 0;position:relative}
  .rk-eh{display:flex;justify-content:space-between;align-items:baseline;margin:0 4px 5px;font:800 14px "Baloo 2",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#bfeaff;text-shadow:0 0 10px rgba(110,200,255,.6)}
  .rk-eh em{font-style:normal;color:#ffe58a;margin-right:3px;text-shadow:0 0 8px #ffd24a}
  .rk-eh b{font:800 21px "Baloo 2",sans-serif;color:#fff;letter-spacing:0;text-shadow:0 0 12px rgba(120,210,255,.8)}.rk-eh small{font-size:13px;opacity:.75;font-weight:700}
  .rk-es .rk-pb{width:100%;height:20px;border-radius:12px;margin:0;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(20,40,90,.55));border:1.5px solid rgba(160,220,255,.55);box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 0 14px rgba(90,170,255,.35);overflow:visible}
  .rk-es .rk-pb i{border-radius:12px;background:linear-gradient(180deg,#9df0ff 0%,#3aa8ff 45%,#6a4dff 100%);box-shadow:0 0 14px rgba(90,190,255,.95),inset 0 2px 3px rgba(255,255,255,.7);overflow:hidden}
  .rk-es .rk-pb i::before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.75) 50%,transparent 70%) -120% 0/60% 100% no-repeat;animation:rkEsw 2.2s linear infinite}
  @keyframes rkEsw{to{background-position:260% 0}}
  .rk-es .rk-pb i::after{right:-9px;width:26px;height:26px;margin-top:-13px;background:radial-gradient(#fff 0 22%,#aef 38%,rgba(120,200,255,.0) 70%);animation:rkOrb 1.4s ease-in-out infinite}
  @keyframes rkOrb{50%{transform:scale(1.35);opacity:.8}}
  .rk-tk{position:absolute;top:3px;bottom:3px;width:1px;background:rgba(255,255,255,.28);z-index:1}
  .rk-sp{position:absolute;left:var(--x);top:-5px;width:9px;height:9px;pointer-events:none;z-index:2;background:radial-gradient(#fff 0 25%,transparent 26%),linear-gradient(#fff,#fff) 50% 50%/2px 100% no-repeat,linear-gradient(#fff,#fff) 50% 50%/100% 2px no-repeat;opacity:0;animation:rkSp 2.4s ease-in-out var(--d) infinite;filter:drop-shadow(0 0 4px #bfeaff)}
  @keyframes rkSp{0%,100%{opacity:0;transform:scale(.3) rotate(0)}40%{opacity:1;transform:scale(1.2) rotate(45deg)}70%{opacity:0;transform:scale(.4) rotate(90deg)}}
  .rk-es.burst .rk-pb{animation:rkFlash .9s ease-out}
  @keyframes rkFlash{0%{box-shadow:0 0 0 rgba(255,230,140,0)}30%{box-shadow:0 0 34px 10px rgba(255,226,130,.95),inset 0 0 12px #fff}100%{box-shadow:0 0 14px rgba(90,170,255,.35)}}
  .rk-bp{position:absolute;right:0;top:50%;width:10px;height:10px;margin:-5px 0 0;background:radial-gradient(#fff 0 25%,transparent 26%),linear-gradient(#ffe58a,#ffe58a) 50% 50%/2px 100% no-repeat,linear-gradient(#ffe58a,#ffe58a) 50% 50%/100% 2px no-repeat;filter:drop-shadow(0 0 5px #ffd24a);pointer-events:none;z-index:5;animation:rkBp 1.2s cubic-bezier(.1,.7,.3,1) forwards}
  @keyframes rkBp{from{transform:translate(0,0) scale(.2)}35%{opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(var(--s)) rotate(180deg);opacity:0}}
  .rk-up{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font:900 22px "Baloo 2",sans-serif;color:#ffe58a;text-shadow:0 0 14px #ffb300,0 2px 0 #7a4a00;white-space:nowrap;pointer-events:none;animation:rkUp 1.7s ease-out forwards;z-index:6}
  @keyframes rkUp{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.25)}100%{opacity:0;transform:translate(-50%,-34px) scale(1)}}
  @media (prefers-reduced-motion:reduce){.rk-es .rk-pb i::before,.rk-es .rk-pb i::after,.rk-sp{animation:none}}
  .rk-hub{background:radial-gradient(120% 140% at 0% 0%,#1b4590 0%,#0c2150 55%,#071331 100%)!important;box-shadow:0 10px 28px rgba(8,24,70,.4),inset 0 0 0 1px rgba(255,214,120,.2)!important}
  .rk-bar{background:#08183c!important}
  .rk-card{box-shadow:inset 0 0 26px rgba(0,0,0,.45),0 0 0 1px rgba(150,200,255,.18)!important}
  .rk-hab{width:100%;border-radius:14px;padding:9px 11px;background:rgba(0,0,0,.28);border:1px solid rgba(150,200,255,.25);text-align:left}
  .rk-hr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}
  .rk-fr,.rk-mu,.rk-ic{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font:800 13.5px "Baloo 2",sans-serif;background:rgba(255,255,255,.08);color:#cfd8ea;border:1px solid rgba(255,255,255,.18)}
  .rk-fr img{width:18px;height:18px;filter:grayscale(1) opacity(.7)}.rk-fr.on{color:#ffd24a;border-color:rgba(255,200,80,.6);background:rgba(255,160,40,.14)}.rk-fr.on img{filter:none;animation:rkFire 1.4s ease-in-out infinite}
  @keyframes rkFire{50%{transform:scale(1.18) rotate(-6deg)}}
  .rk-mu{color:#bfeaff;border-color:rgba(130,200,255,.55);background:rgba(60,140,255,.16)}.rk-ic{color:#9fd8ff}
  .rk-nx{margin:6px 0 0;font-size:12px;color:#aebfdc;text-align:center}
  .rk-qs{margin-top:7px;display:grid;gap:4px}.rk-qs b{font:800 13px "Baloo 2",sans-serif;color:#ffe9b0;letter-spacing:.02em}
  .rk-qs .q{display:flex;align-items:center;gap:7px;font-size:12.8px;color:#dfe8f8;padding:4px 8px;border-radius:9px;background:rgba(255,255,255,.05)}
  .rk-qs .q i{font-style:normal;width:16px;text-align:center;color:#8fa3c4}.rk-qs .q em{margin-left:auto;font-style:normal;font-weight:700;color:#bfeaff}
  .rk-qs .q.ok{background:rgba(70,200,120,.16);color:#c8f5d8}.rk-qs .q.ok i{color:#5ae08a}.rk-qs .q.ok{text-decoration:line-through;text-decoration-color:rgba(90,224,138,.5)}
  .rk-acts button{flex:1 1 30%;min-width:0;position:relative}.rk-acts button.wide{flex-basis:100%}.rk-dot{position:absolute;top:5px;right:7px;width:9px;height:9px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 6px #ff4d5e}
  .rk-lv{display:flex;align-items:center;gap:9px;margin:0 0 8px;font:800 14px "Baloo 2",sans-serif;color:#ffe9b0}
  .rk-lv .xb{flex:1;height:8px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}.rk-lv .xb i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#3fae6a,#b6f27a);box-shadow:0 0 8px rgba(150,240,120,.7)}
  .rk-lv .co{display:inline-flex;align-items:center;gap:4px;color:#ffd24a}.rk-lv .co img{width:18px;height:18px}.rk-lv b{color:#fff;font-size:16px}
  .rk-mu.x2{color:#ffe58a;border-color:rgba(255,215,100,.6);background:rgba(255,190,50,.14)}
  .right-rail .rk-hub{grid-template-columns:minmax(0,1fr);gap:12px;margin:0 0 4px;padding:12px;border-radius:20px;flex:0 0 auto}
  .right-rail .rk-me.cmp .rk-card{grid-template-columns:84px minmax(0,1fr);padding:8px 10px;gap:8px}
  .right-rail .rk-me.cmp .rk-stage{width:84px}
  .right-rail .rk-me.cmp .rk-nm{font-size:16px;margin-top:4px}
  .right-rail .rk-es .rk-eh{font-size:12px}
  .right-rail .rk-row{grid-template-columns:20px 52px minmax(0,1fr) auto;gap:8px;padding:6px 8px}
  .right-rail .rk-av{justify-self:center}
  .right-rail .rk-mini span{display:none}
  .right-rail .rk-h{font-size:16px}.right-rail .rk-h small{display:none}
  .right-rail .rk-me .rk-acts button,.right-rail .rk-me .rk-acts button.h{flex:1 1 44%;font-size:12.5px}
  .right-rail .rk-me .rk-acts button.wide{flex-basis:100%}
  .right-rail .rk-chip b{font-size:15px}
  .rk-acts button.h{flex-basis:46%}
  .rk-me .rk-acts button{flex:1 1 30%;min-width:0;padding:9px 4px;line-height:1.2}
  .rk-me .rk-acts button.h{flex-basis:46%}.rk-me .rk-acts button.wide{flex-basis:100%}

  .rk-tg{display:block;width:100%;margin:8px 0 0;padding:7px;border:1px solid rgba(255,214,120,.4);border-radius:12px;background:rgba(255,255,255,.06);color:#ffe9b0;font:700 13px "Be Vietnam Pro",sans-serif;cursor:pointer}
  .rk-me.cmp .rk-card{grid-template-columns:112px minmax(0,1fr);justify-items:stretch;align-items:center;text-align:left;padding:10px 12px;gap:10px;cursor:pointer}
  .rk-me.cmp .rk-stage{width:112px;margin:0}
  .rk-me.cmp .rk-inf{min-width:0;text-align:left}
  .rk-me.cmp .rk-nm{font-size:19px;margin-top:6px}
  .rk-me.cmp .rk-es{width:100%;margin:0}
  .rk-me.cmp .rk-sub,.rk-me.cmp .rk-hab,.rk-me.cmp .rk-chips,.rk-me.cmp .rk-acts,.rk-me.cmp .rk-lg,.rk-me.cmp .rk-pill{display:none}
  .rk-pt{font:800 15px "Be Vietnam Pro",sans-serif;color:#fff3d6;letter-spacing:.02em}.rk-pt small{font-weight:600;opacity:.75}
  .rk-pb{position:relative;width:min(78%,300px);height:6px;border-radius:6px;background:rgba(255,255,255,.18);margin:5px auto 0}
  .rk-pb i{position:absolute;left:0;top:0;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#b57d12,#ffe58a);box-shadow:0 0 10px rgba(255,214,110,.9);transition:width 1.3s cubic-bezier(.2,.8,.2,1)}
  .rk-pb i::after{content:"";position:absolute;right:-4px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:radial-gradient(#fff,#ffe58a 55%,transparent 70%)}
  .rk-lg{margin-top:8px;font:800 15px "Baloo 2",sans-serif}.rk-lg.up{color:#ffd24a}.rk-lg.dn{color:#ff9a8a}
  .rk-pill{display:inline-block;margin-top:9px;padding:5px 22px;border-radius:999px;font-size:14px;color:#ffe9b0;background:linear-gradient(180deg,rgba(255,214,120,.22),rgba(255,214,120,.08));border:1px solid rgba(255,214,120,.55)}
  .rk-pill b{color:#ffd24a}
  .rk-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
  .rk-chip{border-radius:12px;padding:7px 4px;background:rgba(255,255,255,.07);border:1px solid rgba(255,214,120,.28);text-align:center;line-height:1.2}
  .rk-chip b{display:block;font:800 17px "Baloo 2",sans-serif;color:#ffe9b0}.rk-chip span{font-size:11.5px;color:#d9b97a}
  .rk-card{position:relative;display:grid;grid-template-columns:1fr;justify-items:center;gap:12px;padding:16px 14px 14px;border-radius:18px;overflow:hidden;text-align:center;
    background:radial-gradient(90% 60% at 50% 38%,rgba(120,40,70,.55),rgba(30,8,16,.2) 70%),linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.18));box-shadow:inset 0 0 22px rgba(0,0,0,.4)}
  .right-rail .stat-card{display:none!important}
  .rk-inf{width:100%}
  .rk-bn{justify-content:space-between}
  .rk-frm{position:absolute;inset:0;width:100%;height:100%;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5));z-index:2;pointer-events:none}
  .rk-fm::before{content:"";position:absolute;left:var(--hx);top:var(--hy);width:var(--hw);height:var(--hh);background:radial-gradient(circle at 50% 40%,#6b1626,#2a0a12);z-index:0}
  .rk-bg{position:absolute;z-index:1;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));animation:rkFloat 3.6s ease-in-out infinite}
  @keyframes rkFloat{50%{transform:translateY(-4%)}}
  .rk-inf{min-width:0;position:relative;z-index:1}
  .rk-nm{font:800 25px/1.1 "Baloo 2",sans-serif;color:#fff3d6;text-shadow:0 2px 0 rgba(0,0,0,.4)}
  .rk-sub{font-size:13px;color:#e6cd9c;margin:3px 0 4px}.rk-note{font-size:14px;color:#ffe9b0}.rk-note b{font-size:17px;color:#ffd24a}
  .rk-stars{display:flex;flex-wrap:nowrap;gap:5px;align-items:center;justify-content:center}
  .rk-st{flex:1 1 0;max-width:34px;aspect-ratio:1;display:inline-block;filter:drop-shadow(0 0 3px rgba(255,200,70,.75))}
  .rk-st::before{content:"";display:block;width:100%;height:100%;background:url(brand/rank/star-on.webp) center/contain no-repeat}
  .rk-st.off{filter:none}
  .rk-st.off::before{background-image:url(brand/rank/star-off.webp);opacity:.85}
  .rk-st.pop{animation:rkPop .55s cubic-bezier(.2,1.8,.4,1) both;animation-delay:calc(var(--i)*70ms)}
  @keyframes rkPop{from{transform:scale(0) rotate(-60deg);opacity:0}}
  .rk-bar{position:relative;height:16px;border-radius:10px;background:#2a0a12;border:1.5px solid #b98a2e;overflow:hidden}
  .rk-bar i{display:block;height:100%;width:0;border-radius:10px;background:linear-gradient(90deg,#b57d12,#f6cf55,#fff1a0);transition:width 1.2s cubic-bezier(.2,.8,.2,1);position:relative}
  .rk-bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%);background-size:200% 100%;animation:rkBar 2.4s linear infinite}
  @keyframes rkBar{from{background-position:200% 0}to{background-position:-200% 0}}
  .rk-bn{display:flex;justify-content:space-between;font-size:12.5px;color:#e6cd9c;margin-top:5px}
  .rk-acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
  .rk-acts button{flex:1;min-width:108px;border:0;border-radius:12px;padding:9px 8px;font:800 13.5px "Be Vietnam Pro",sans-serif;cursor:pointer;color:#3a0c12;background:linear-gradient(180deg,#ffe58a,#e2ad2e);box-shadow:0 3px 0 #8a5a06}
  .rk-acts button.g{background:rgba(255,255,255,.08);color:#ffe9b0;box-shadow:0 0 0 1.5px rgba(255,214,120,.5)}
  .rk-acts button:active{transform:translateY(2px);box-shadow:none}
  .rk-list{display:flex;flex-direction:column;gap:6px}
  .rk-row{display:grid;grid-template-columns:30px 52px 1fr auto;gap:8px;align-items:center;padding:6px 10px 6px 8px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,214,120,.2)}
  .rk-row.me{background:rgba(255,214,120,.18);border-color:#ffd978}
  .rk-no{font:800 17px "Baloo 2",sans-serif;text-align:center;color:#e6cd9c}
  .rk-row:nth-child(1) .rk-no{color:#ffd24a;font-size:22px}.rk-row:nth-child(2) .rk-no{color:#dfe6ee;font-size:20px}.rk-row:nth-child(3) .rk-no{color:#e39a5b;font-size:19px}
  .rk-av{width:52px;height:46px;display:flex;align-items:center;justify-content:center}
  .rk-nmx{min-width:0;line-height:1.2}.rk-nmx b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff3d6}.rk-nmx small{font-size:12px;color:#d9b97a}
  .rk-mini{display:flex;align-items:center;gap:5px;font:800 12.5px "Be Vietnam Pro",sans-serif;color:#ffe9b0}
  .rk-mini img{width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
  .rk-empty{padding:18px 8px;text-align:center;color:#d9b97a;font-size:13.5px}
  #pj-hub{display:none!important}
  @media(max-width:900px){.rk-hub{grid-template-columns:1fr;padding:12px;border-radius:20px}.rk-nm{font-size:21px}.rk-st{max-width:30px}}
  @media(max-width:420px){.rk-acts button{min-width:0;font-size:12.5px}.rk-row{grid-template-columns:24px 50px 1fr auto}.rk-mini span{display:none}}
  body.fx-off .rk-card::after,body.fx-off .rk-bg,body.fx-off .rk-bar i::after,body.fx-off .rk-st.pop{animation:none!important}
  @media(prefers-reduced-motion:reduce){.rk-card::after,.rk-bg,.rk-bar i::after,.rk-st.pop{animation:none!important}}`;
  const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);

  const pt=(a,r,cx=190,cy=205)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];
  const WG={1:[20.2,79.9],2:[20.2,79.9],3:[20.2,79.8],4:[21.2,78.8],5:[22.9,77.2],6:[22.9,77.2],7:[22.8,77.3],8:[22.9,77.2],9:[27.9,72.2],10:[28.5,71.7],11:[28.5,71.6],12:[29.5,70.7]};
  const BG={1:['#0d2a5c','#2a63b8']};
  function bwHTML(T){const m=/k(\d+)\.webp/.exec(T.badge||''),w=m&&WG[+m[1]]||[24,76],u=esc(T.badge),a=esc('Rank '+T.full),N=8,L=w[0],R=w[1];let h='';
    for(let i=0;i<N;i++){const x0=L*i/N,x1=L*(i+1)/N+(i===N-1?3:.7),k=1-(i+.5)/N;h+=`<img class="rk-w" src="${u}" alt="" style="--x0:${x0.toFixed(2)}%;--x1:${x1.toFixed(2)}%;--k:${k.toFixed(3)};--sg:1;--px:${L}%">`;
      const y0=R+(100-R)*i/N-(i===0?3:.7),y1=R+(100-R)*(i+1)/N,k2=(i+.5)/N;h+=`<img class="rk-w" src="${u}" alt="" style="--x0:${y0.toFixed(2)}%;--x1:${y1.toFixed(2)}%;--k:${k2.toFixed(3)};--sg:-1;--px:${R}%">`;}
    return `<div class="rk-bw" style="--L:${L}%;--R:${R}%">${h}<img class="rk-w wc" src="${u}" alt="${a}"></div>`;}
  function ringHTML(T){
    const n=T.div, many=n>9, cnt=many?5:n, lit=many?Math.floor(T.pct/20):Math.floor(T.lp), R=170;
    let sig=''; for(let i=0;i<60;i++){ const a=i*6, l=i%5===0?10:5, [x1,y1]=pt(a,150), [x2,y2]=pt(a,150-l); sig+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e7c06a" stroke-width="${i%5===0?1.6:.8}" opacity=".55"/>`; }
    let tri=''; for(let k=0;k<3;k++){ const pts=[0,1,2].map(j=>pt(-90+k*0+j*120+ (k?60:0),(k===2?100:132))).map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' '); tri+=`<polygon points="${pts}" fill="none" stroke="#e7c06a" stroke-width="1" opacity="${k===2?.22:.3}"/>`; }
    let body=`<defs><radialGradient id="rkh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd978" stop-opacity=".35"/><stop offset="1" stop-color="#ffd978" stop-opacity="0"/></radialGradient></defs>
      <circle cx="190" cy="205" r="170" fill="url(#rkh)"/><g class="sig"><circle cx="190" cy="205" r="150" fill="none" stroke="#e7c06a" stroke-width="1.2" opacity=".6"/><circle cx="190" cy="205" r="118" fill="none" stroke="#e7c06a" stroke-width="1" opacity=".35"/>${sig}${tri}</g>`;
    const gap=Math.min(40,300/Math.max(1,cnt-1)), mid=(cnt-1)/2;
    for(let i=0;i<cnt;i++){ const d=i-mid, x=190+d*gap, y=44+d*d*(cnt>6?1.5:2.4), sz=(cnt>6?31:36)+(i===cnt-1?3:0), on=i<lit, rot=d*(cnt>6?5:7);
      body+=`<image class="st ${on?'on':'off'}" style="--i:${i};--r:${rot.toFixed(1)}deg" href="brand/rank/star-${on?'on':'off'}.webp" x="${(x-sz/2).toFixed(1)}" y="${(y-sz/2).toFixed(1)}" width="${sz}" height="${sz}"/>`; }
    return `<div class="rk-stage"><svg viewBox="0 0 380 350" aria-hidden="true">${body}</svg>${bwHTML(T)}<i class="rk-sh" style="--b:url('${esc(T.badge)}')"></i></div>`; }
  let LIST=null, LISTERR=false, lastKey='';
  const P=()=>window.PBG;
  const T0=()=>{ const p=P(); return (p&&p.prog)?p.prog.rtier({rp:0}):null; };

  function starsHTML(T){
    const n=T.div, lit=Math.floor(T.lp);
    if(n<=9){ let h=''; for(let i=0;i<n;i++) h+=`<span class="rk-st ${i<lit?'pop':'off'}" style="--i:${i}"></span>`; return `<div class="rk-stars">${h}</div><div class="rk-bn"><span>${lit}/${n} sao</span><span>Còn ${n-lit} sao để lên hạng</span></div>`; }
    return `<div class="rk-bar"><i data-w="${T.pct}"></i></div><div class="rk-bn"><span>${lit}/${n} sao</span><span>Còn ${n-lit} sao để lên hạng</span></div>`;
  }
  const fmul=x=>String(x).replace('.',',');
  function habitHTML(p){ let H; try{ H=p.prog.habit&&p.prog.habit(); }catch(e){} if(!H) return '';
    const nq=H.qs.filter(q=>q.ok).length, nx=H.next;
    return `<div class="rk-hab"><div class="rk-lv"><span class="lv">Cấp <b>${H.lv}</b>${H.lmax?' · MAX':''}</span><span class="xb"><i style="width:${H.lpct}%"></i></span><span class="co"><img src="brand/ic/i-coin.webp" alt="">${H.xu}</span></div><div class="rk-hr"><span class="rk-fr ${H.hot?'on':''}" title="${H.hot?'Hôm nay đã giữ chuỗi!':'Chơi 1 ván hôm nay để giữ chuỗi'}"><img src="brand/ic/i-fire.webp" alt="">${H.st} ngày</span>${(H.mul>1||H.lv>1)?`<span class="rk-mu" title="Chuỗi ngày ×${fmul(H.mul)} · cấp +${H.lv}%">Tinh túy ×${fmul(Math.round(H.mul*H.lmul*100)/100)}</span>`:''}${H.dbl?`<span class="rk-mu x2">Thẻ ×2 · ${H.dbl} ván</span>`:''}<span class="rk-ic" title="Băng giữ chuỗi: tự dùng khi lỡ ngày, hoặc giữ bậc khi thua">❄ ${H.frz}/2 băng</span></div>
      ${nx?`<div class="rk-nx">Còn ${nx[0]-H.st} ngày tới mốc ${nx[0]} ngày: thưởng ✦${nx[1]} tinh túy</div>`:''}
      <div class="rk-qs"><b>Nhiệm vụ hôm nay · ${nq}/3</b>${H.qs.map(q=>`<span class="q ${q.ok?'ok':''}"><i>${q.ok?'✓':'○'}</i>${esc(q.n)}<em>✦+${q.es}</em></span>`).join('')}</div></div>`; }
  let OPEN=false;
  function meHTML(){
    const p=P(), pg=p&&p.prog; if(!pg) return `<div class="rk-empty">Đang tải rank…</div>`;
    const logged=!!(p.user&&p.prof), g=logged?pg.G():{}, T=pg.rtier(g), rk=g.rk||{}, w=rk.w||0, l=rk.l||0, stt=(logged&&p.prof.stats)||{}, games=stt.games||0, mins=stt.minutes||0;
    const rate=(w+l)?Math.round(w*100/(w+l)):(games?Math.round((stt.wins||0)*100/games):0), tm=mins>=60?(Math.floor(mins/60)+'g'+(mins%60)+'p'):(mins+'p');
    const sub=T.k>=12?'Bậc cao nhất':(T.k===11?'Hạng đơn · đủ sao lên Thánh Đế':'Bậc '+T.k+'/12'), lit=Math.floor(T.lp);
    const note=T.k>=12?`<b>${lit}</b> sao · bạn đang ở đỉnh`:`<b>${lit}/${T.div}</b> sao · còn ${T.div-lit} sao để lên hạng`;
    const es=Math.min(99,Math.floor(rk.es||0)), pct=es, an=!!rk.an;
    return `<div class="rk-card" style="--rkc:${(BG[T.k]||BG[1])[0]};--rkh:${(BG[T.k]||BG[1])[1]}">${ringHTML(T)}<div class="rk-inf"><div class="rk-es" data-from="${an?Math.min(99,Math.floor(rk.pe||0)):es}" data-up="${an&&rk.up?1:0}"><div class="rk-eh"><span><em>✦</em> Tinh túy</span><b>${es}<small>/100</small></b></div><div class="rk-pb"><i data-w="${pct}"></i><u class="rk-tk" style="left:25%"></u><u class="rk-tk" style="left:50%"></u><u class="rk-tk" style="left:75%"></u><s class="rk-sp" style="--x:12%;--d:0s"></s><s class="rk-sp" style="--x:31%;--d:.7s"></s><s class="rk-sp" style="--x:49%;--d:1.4s"></s><s class="rk-sp" style="--x:67%;--d:.3s"></s><s class="rk-sp" style="--x:84%;--d:1.1s"></s></div></div><div class="rk-nm">${esc(T.full)}</div><div class="rk-sub">${esc(sub)}</div>${rk.eg?`<div class="rk-lg up">Tinh túy +${rk.eg}</div>`:''}${T.k>=12?'<div class="rk-pill">Bạn đang ở đỉnh</div>':''}</div>
      ${logged?habitHTML(p):''}
      <div class="rk-chips"><div class="rk-chip"><b>${w||(stt.wins||0)}</b><span>Chiến thắng</span></div><div class="rk-chip"><b>${rate}%</b><span>Tỉ lệ thắng</span></div><div class="rk-chip"><b>${tm}</b><span>Thời gian</span></div></div></div>
      <div class="rk-acts">${logged?`<button data-rk="daily">Quà hằng ngày</button><button class="g" data-rk="av">Tủ đồ</button><button class="g" data-rk="rank">Chi tiết rank</button><button class="g h" data-rk="chest">Rương tối${(()=>{ try{ return p.prog.habit().chest.ready?'<i class="rk-dot"></i>':''; }catch(e){ return ''; } })()}</button><button class="g h" data-rk="lg">Giải tuần</button><button class="g h" data-rk="frz">Băng · 200 xu</button><button class="g h" data-rk="dbl">Thẻ ×2 · 150 xu</button><button class="g wide" data-rk="me">Hồ sơ & lịch sử</button>`:`<button data-rk="login">Đăng nhập để tính rank</button><button class="g" data-rk="rank">Xem các bậc</button>`}</div>`;
  }
  function topHTML(){
    const p=P(), pg=p&&p.prog;
    if(LISTERR) return `<div class="rk-empty">Đăng nhập để xem bảng xếp hạng.</div>`;
    if(!LIST) return `<div class="rk-empty">Đang tải bảng xếp hạng…</div>`;
    if(!LIST.length) return `<div class="rk-empty">Chưa có ai lên bảng. Chơi online với người thật để có sao nhé!</div>`;
    const myId=p&&p.user&&p.user.uid;
    return `<div class="rk-list">`+LIST.map((u,i)=>{ const T=pg.rtier(u.prog), av=pg.framedAv?pg.framedAv(u.avatar,32,u.prog):'';
      return `<div class="rk-row ${u.id===myId?'me':''}"><span class="rk-no">${i+1}</span><span class="rk-av">${av}</span><span class="rk-nmx"><b>${esc(u.name||'Người chơi')}</b><small>${esc(T.full)}</small></span><span class="rk-mini"><img src="${esc(T.badge)}" alt=""><span>${Math.floor(T.rp)} sao</span></span></div>`; }).join('')+`</div>`;
  }
  function burst(es){ const bar=es.querySelector('.rk-pb'); if(!bar) return; const n=16;
    for(let k=0;k<n;k++){ const d=document.createElement('b'); d.className='rk-bp'; const a=k/n*Math.PI*2+Math.random()*.4, r=34+Math.random()*34;
      d.style.cssText=`--dx:${Math.cos(a)*r*1.6}px;--dy:${Math.sin(a)*r}px;--s:${.6+Math.random()*.9}`; bar.appendChild(d); setTimeout(()=>d.remove(),1400); }
    const st=document.createElement('div'); st.className='rk-up'; st.textContent='+1 SAO'; es.appendChild(st); setTimeout(()=>st.remove(),1800); }
  function render(force){
    const p=P(); if(!p||!p.prog) return;
    const g=(p.user&&p.prof)?p.prog.G():{};
    const key=JSON.stringify([!!p.user,g.rp,g.rk&&g.rk.w,g.rk&&g.rk.l,g.rk&&g.rk.es,g.pst,g.dbl,g.xu,g.xp,g.q1,g.q2,g.q3,g.frz,g.cd,g.wes,LIST&&LIST.map(u=>u.id+':'+(u.prog&&u.prog.rp)),LISTERR]);
    if(!force&&key===lastKey) return; lastKey=key;
    box.innerHTML=`<div class="rk-me ${OPEN?'open':'cmp'}"><div class="rk-h">Rank của bạn</div>${meHTML()}<button class="rk-tg" type="button">${OPEN?'Thu gọn ▴':'Chạm để xem đầy đủ ▾'}</button></div><div class="rk-top"><div class="rk-h">Bảng xếp hạng<small>Top 10 theo sao</small></div>${topHTML()}</div>`;
    const tg=()=>{ OPEN=!OPEN; render(true); };
    const tb=box.querySelector('.rk-tg'); if(tb) tb.onclick=tg;
    const cd=box.querySelector('.rk-me.cmp .rk-card'); if(cd) cd.onclick=tg;
    box.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.rk; if(k==='login') p.login&&p.login(); else if(k==='daily') p.prog.dailyOpen(); else if(k==='av') p.prog.avOpen(); else if(k==='me') p.open&&p.open('me'); else if(k==='chest') p.prog.chestOpen(); else if(k==='lg') p.prog.leagueOpen(); else if(k==='frz') p.prog.buyFreeze(); else if(k==='dbl') p.prog.buyDouble(); else p.prog.rankOpen(); });
    box.querySelectorAll('.rk-es').forEach(es=>{ const i=es.querySelector('.rk-pb i'), tgt=+i.dataset.w, from=+es.dataset.from, up=es.dataset.up==='1';
      i.style.transition='none'; i.style.width=from+'%';
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!up){ i.style.transition=''; i.style.width=tgt+'%'; return; }
        i.style.transition='width 1.1s cubic-bezier(.3,.7,.2,1)'; i.style.width='100%';
        setTimeout(()=>{ es.classList.add('burst'); burst(es);
          setTimeout(()=>{ i.style.transition='none'; i.style.width='0%'; requestAnimationFrame(()=>requestAnimationFrame(()=>{ i.style.transition='width 1s cubic-bezier(.3,.7,.2,1)'; i.style.width=tgt+'%'; })); },700);
          setTimeout(()=>es.classList.remove('burst'),1800); },1150); })); });
    const gg=(p.user&&p.prof)?p.prog.G():null; if(gg&&gg.rk) gg.rk.an=0;
  }
  /* màn hình rộng: đặt Rank + BXH ở thanh dọc bên phải; màn hẹp: về lại đầu trang chủ */
  const mq=window.matchMedia('(min-width:1281px)'), home=box.parentNode, nextSib=box.nextSibling;
  function place(){ const rail=document.querySelector('.right-rail');
    if(mq.matches&&rail){ if(box.parentNode!==rail) rail.insertBefore(box,rail.firstChild); rail.style.overflowY='auto'; }
    else if(box.parentNode!==home){ home.insertBefore(box,nextSib&&nextSib.parentNode===home?nextSib:null); } }
  place(); (mq.addEventListener?mq.addEventListener('change',place):mq.addListener(place));
  function load(){
    const p=P(); if(!p||!p.db||!p.user) { LISTERR=!(p&&p.user); render(); return; }
    p.db.collection('users').orderBy('prog.rp','desc').limit(10).get().then(s=>{ LIST=s.docs.map(d=>{ const x=d.data()||{}; return {id:d.id,name:x.name,avatar:x.avatar,prog:x.prog||{}}; }).filter(u=>(u.prog.rp||0)>0); LISTERR=false; render(); })
      .catch(()=>{ LIST=[]; render(); });
  }
  let tries=0, loaded=false, hooked=false;
  const iv=setInterval(()=>{ tries++; const p=P();
    if(p&&p.prog){ if(!hooked){ hooked=true; const o=p.onProgRefresh; p.onProgRefresh=function(){ try{ o&&o.apply(this,arguments); }catch(e){} render(); }; }
      render(); if(p.user&&p.db&&!loaded){ loaded=true; load(); setInterval(load,120000); } }
    if(tries>80) clearInterval(iv); },300);
  window.addEventListener('pbg-rel',()=>render());
})();
