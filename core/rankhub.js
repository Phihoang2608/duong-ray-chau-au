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
    background:linear-gradient(160deg,rgba(255,214,120,.10),rgba(255,214,120,.03));box-shadow:inset 0 0 22px rgba(0,0,0,.35)}
  .rk-card::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,236,170,.2),transparent);transform:skewX(-18deg);animation:rkSheen 5s ease-in-out infinite;pointer-events:none}
  @keyframes rkSheen{0%,55%{left:-60%}100%{left:130%}}
  .rk-fm{position:relative;width:min(100%,300px)}
  .rk-inf{width:100%}
  .rk-bn{justify-content:space-between}
  .rk-frm{position:absolute;inset:0;width:100%;height:100%;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5));z-index:2;pointer-events:none}
  .rk-fm::before{content:"";position:absolute;left:var(--hx);top:var(--hy);width:var(--hw);height:var(--hh);background:radial-gradient(circle at 50% 40%,#6b1626,#2a0a12);z-index:0}
  .rk-bg{position:absolute;z-index:1;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));animation:rkFloat 3.6s ease-in-out infinite}
  @keyframes rkFloat{50%{transform:translateY(-4%)}}
  .rk-inf{min-width:0;position:relative;z-index:1}
  .rk-nm{font:800 25px/1.1 "Baloo 2",sans-serif;color:#fff3d6;text-shadow:0 2px 0 rgba(0,0,0,.4)}
  .rk-sub{font-size:13px;color:#e6cd9c;margin:3px 0 9px}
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

  const FR=[[640, 416, 0.0969, 0.149, 0.8094, 0.6995], [640, 407, 0.0781, 0.1229, 0.8422, 0.7592], [640, 418, 0.0953, 0.1388, 0.8109, 0.7201], [640, 460, 0.1266, 0.1826, 0.7469, 0.6391], [640, 421, 0.1984, 0.2067, 0.6031, 0.5891], [640, 465, 0.1797, 0.2473, 0.6391, 0.5054]];   // [w,h,hx,hy,hw,hh] của 6 khung (hx..hh là lỗ trống giữa khung, tỉ lệ 0..1)
  const FMAP=[0,1,2,3,3,3,4,4,5,5,5,5];       // bậc 1..12 -> khung 1..6
  function fmHTML(T){ const i=FMAP[Math.max(0,Math.min(11,T.k-1))], f=FR[i], W=f[0],H=f[1], cx=f[2]+f[4]/2, cy=f[3]+f[5]/2, sw=Math.min(f[4],f[5]*H/W)*0.96, sh=sw*W/H;
    return `<div class="rk-fm" style="aspect-ratio:${W}/${H};--hx:${f[2]*100}%;--hy:${f[3]*100}%;--hw:${f[4]*100}%;--hh:${f[5]*100}%"><img class="rk-bg" src="${esc(T.badge)}" alt="Rank ${esc(T.full)}" style="left:${(cx-sw/2)*100}%;top:${(cy-sh/2)*100}%;width:${sw*100}%;height:${sh*100}%"><img class="rk-frm" src="brand/rank/frame-${i+1}.webp" alt=""></div>`; }
  let LIST=null, LISTERR=false, lastKey='';
  const P=()=>window.PBG;
  const T0=()=>{ const p=P(); return (p&&p.prog)?p.prog.rtier({rp:0}):null; };

  function starsHTML(T){
    const n=T.div, lit=Math.floor(T.lp);
    if(n<=9){ let h=''; for(let i=0;i<n;i++) h+=`<span class="rk-st ${i<lit?'pop':'off'}" style="--i:${i}"></span>`; return `<div class="rk-stars">${h}</div><div class="rk-bn"><span>${lit}/${n} sao</span><span>Còn ${n-lit} sao để lên hạng</span></div>`; }
    return `<div class="rk-bar"><i data-w="${T.pct}"></i></div><div class="rk-bn"><span>${lit}/${n} sao</span><span>Còn ${n-lit} sao để lên hạng</span></div>`;
  }
  function meHTML(){
    const p=P(), pg=p&&p.prog; if(!pg) return `<div class="rk-empty">Đang tải rank…</div>`;
    const logged=!!(p.user&&p.prof), g=logged?pg.G():{}, T=pg.rtier(g), rk=g.rk||{}, w=rk.w||0, l=rk.l||0;
    const sub=T.k>=12?'Bậc cao nhất':(T.k===11?'Hạng đơn · lên Thánh Đế khi đủ sao':'Bậc '+T.k+'/12');
    const top=T.k>=12?`<div class="rk-bn"><span>${Math.floor(T.lp)} sao</span><span>Bạn đang ở đỉnh</span></div>`:starsHTML(T);
    return `<div class="rk-card">${fmHTML(T)}
      <div class="rk-inf"><div class="rk-nm">${esc(T.full)}</div><div class="rk-sub">${esc(sub)} · ${w} thắng · ${l} thua${(w+l)?' · '+Math.round(w*100/(w+l))+'%':''}</div>${top}</div></div>
      <div class="rk-acts">${logged?`<button data-rk="daily">Quà hằng ngày</button><button class="g" data-rk="av">Tủ đồ</button><button class="g" data-rk="rank">Chi tiết rank</button>`:`<button data-rk="login">Đăng nhập để tính rank</button><button class="g" data-rk="rank">Xem các bậc</button>`}</div>`;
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
  function render(force){
    const p=P(); if(!p||!p.prog) return;
    const g=(p.user&&p.prof)?p.prog.G():{};
    const key=JSON.stringify([!!p.user,g.rp,g.rk&&g.rk.w,g.rk&&g.rk.l,LIST&&LIST.map(u=>u.id+':'+(u.prog&&u.prog.rp)),LISTERR]);
    if(!force&&key===lastKey) return; lastKey=key;
    box.innerHTML=`<div class="rk-me"><div class="rk-h">Rank của bạn</div>${meHTML()}</div><div class="rk-top"><div class="rk-h">Bảng xếp hạng<small>Top 10 theo sao</small></div>${topHTML()}</div>`;
    box.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.rk; if(k==='login') p.login&&p.login(); else if(k==='daily') p.prog.dailyOpen(); else if(k==='av') p.prog.avOpen(); else p.prog.rankOpen(); });
    requestAnimationFrame(()=>box.querySelectorAll('.rk-bar i').forEach(i=>{ i.style.width=i.dataset.w+'%'; }));
  }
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
