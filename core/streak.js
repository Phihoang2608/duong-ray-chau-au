/* CHUỖI LỬA — core/streak.js
   Màn hình chuỗi ngày chơi kiểu Duolingo: ngọn lửa động, lịch tháng, màn chúc mừng mỗi ngày giữ chuỗi,
   cảnh báo sắp mất chuỗi, chuỗi với bạn bè kiểu TikTok. Dữ liệu lấy từ P.prog.streakInfo() và P.prog.fsAll(). */
(function(){
  const P=window.PBG; if(!P||window.PBG_STREAK) return;
  const ROOT=(P.ROOT!=null?P.ROOT:'');
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const I=()=>{ try{ return P.prog.streakInfo(); }catch(e){ return null; } };
  const DOW=['T2','T3','T4','T5','T6','T7','CN'];
  const pad=n=>String(n).padStart(2,'0');
  const ymd=ms=>{ const d=new Date(ms); return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()); };
  const parse=s=>{ const a=s.split('-'); return Date.UTC(+a[0],+a[1]-1,+a[2]); };
  const flame=(n,hot,px)=>{ const cls=n>=100?'v3':n>=30?'v2':n>=7?'v1':''; return `<span class="sk-fl ${cls} ${hot?'on':'off'}" style="width:${px}px;height:${px}px"><i class="gl"></i><img src="${ROOT}brand/ic/i-fire.webp" alt=""></span>`; };

  /* các ngày có chơi + ngày được băng cứu (ngày trống nằm giữa chuỗi hiện tại) */
  function dayMap(S){ const played=new Set(S.days), ice=new Set();
    if(S.st>0&&S.days.length){ const last=S.days.slice(-S.st); if(last.length>1){ const a=parse(last[0]), b=parse(last[last.length-1]); for(let x=a;x<=b;x+=864e5){ const k=ymd(x); if(!played.has(k)) ice.add(k); } } }
    return {played,ice}; }
  function weekStrip(S){ const m=dayMap(S), t=parse(S.today), wd=(new Date(t).getUTCDay()+6)%7, mon=t-wd*864e5;
    return `<div class="sk-wk">${DOW.map((n,i)=>{ const k=ymd(mon+i*864e5), on=m.played.has(k), ic=m.ice.has(k), td=k===S.today;
      return `<div class="d ${on?'on':''} ${ic?'ice':''} ${td?'td':''}"><small>${n}</small><b>${on?'<img src="'+ROOT+'brand/ic/i-fire.webp" alt="">':ic?'❄':td?'•':''}</b></div>`; }).join('')}</div>`; }
  function monthGrid(S){ const m=dayMap(S), t=parse(S.today), d0=new Date(t), y=d0.getUTCFullYear(), mo=d0.getUTCMonth();
    const first=Date.UTC(y,mo,1), lead=(new Date(first).getUTCDay()+6)%7, dim=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
    let h=DOW.map(n=>`<span class="h">${n}</span>`).join(''); for(let i=0;i<lead;i++) h+='<span></span>';
    for(let d=1;d<=dim;d++){ const k=y+'-'+pad(mo+1)+'-'+pad(d), on=m.played.has(k), ic=m.ice.has(k), td=k===S.today, fut=k>S.today;
      h+=`<span class="c ${on?'on':''} ${ic?'ice':''} ${td?'td':''} ${fut?'fut':''}">${on?'<img src="'+ROOT+'brand/ic/i-fire.webp" alt=""><em>'+d+'</em>':ic?'❄<em>'+d+'</em>':d}</span>`; }
    return `<div class="sk-mh">Tháng ${mo+1}/${y}</div><div class="sk-mg">${h}</div>`; }
  function leftText(S){ const ms=864e5-(((S.now||Date.now())+7*36e5)%864e5), h=Math.floor(ms/36e5), m=Math.floor(ms%36e5/6e4); return h>0?h+' giờ '+m+' phút':m+' phút'; }

  /* ---------- CSS ---------- */
  function css(){ if(document.getElementById('sk-css')) return; const s=document.createElement('style'); s.id='sk-css'; s.textContent=`
  #sk-ov{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(10,12,24,.72);backdrop-filter:blur(3px)}
  #sk-ov.open{display:flex;animation:skIn .22s ease}@keyframes skIn{from{opacity:0}to{opacity:1}}
  #sk-ov .bx{position:relative;width:min(430px,100%);max-height:92vh;overflow:auto;border-radius:24px;background:linear-gradient(180deg,#fff8ec,#fff);box-shadow:0 24px 70px rgba(0,0,0,.5);padding:20px 18px 18px;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;color:#3a2a18;text-align:center}
  #sk-ov .x{position:absolute;right:10px;top:8px;width:34px;height:34px;border:0;border-radius:50%;background:#f3e6cf;color:#7a5a2a;font:700 20px/1 sans-serif;cursor:pointer}
  #sk-ov.cele .bx{background:radial-gradient(circle at 50% 22%,#ff9a3c 0,#e85a10 38%,#7a1f0a 100%);color:#fff;text-align:center;padding:26px 18px}
  .sk-fl{position:relative;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle}
  .sk-fl img{position:relative;width:100%;height:100%;object-fit:contain;transform-origin:50% 90%}
  .sk-fl .gl{position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,rgba(255,170,40,.55),transparent 66%);opacity:0}
  .sk-fl.on img{animation:skFl 1.1s ease-in-out infinite}.sk-fl.on .gl{opacity:1;animation:skGl 1.4s ease-in-out infinite}
  .sk-fl.off img{filter:grayscale(1) brightness(1.1);opacity:.55}
  .sk-fl.v1.on img{filter:hue-rotate(-14deg) saturate(1.3)}.sk-fl.v2.on img{filter:hue-rotate(150deg) saturate(1.5) brightness(1.1)}.sk-fl.v3.on img{filter:hue-rotate(250deg) saturate(1.6) brightness(1.1)}
  .sk-fl.v2.on .gl{background:radial-gradient(circle,rgba(70,170,255,.55),transparent 66%)}.sk-fl.v3.on .gl{background:radial-gradient(circle,rgba(190,90,255,.55),transparent 66%)}
  @keyframes skFl{0%,100%{transform:scale(1) rotate(-2deg)}30%{transform:scale(1.07,1.12) rotate(2deg)}60%{transform:scale(.97,1.04) rotate(-1deg)}}
  @keyframes skGl{0%,100%{transform:scale(.92);opacity:.7}50%{transform:scale(1.1);opacity:1}}
  .sk-n{font:800 54px/1 "Baloo 2",sans-serif;color:#e8620c;margin:2px 0 0}.sk-n small{font:800 18px "Baloo 2",sans-serif;color:#a8641c;margin-left:4px}
  .sk-sub{margin:4px 0 12px;color:#8a6a3a}.sk-sub.risk{color:#c4361c}
  .sk-wk{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:8px 0 14px;padding:10px 6px;border-radius:16px;background:#fff;border:1.5px solid #f0ddb8}
  .sk-wk .d{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px;color:#9a7a4a}.sk-wk .d b{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f4ead6;font-size:14px;color:#9ec9e8}
  .sk-wk .d.on b{background:linear-gradient(180deg,#ffd27a,#ff8a1e)}.sk-wk .d.ice b{background:#dff1fb}.sk-wk .d.td small{color:#e8620c;font-weight:800}.sk-wk .d b img{width:20px;height:20px}
  .sk-mh{font:800 15px "Baloo 2",sans-serif;color:#7a4a00;margin:6px 0}.sk-mg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;padding:8px;border-radius:16px;background:#fff;border:1.5px solid #f0ddb8}
  .sk-mg .h{font-size:11px;color:#a8884a;font-weight:700}.sk-mg .c{position:relative;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:10px;font-size:12.5px;color:#7a6440}
  .sk-mg .c.on{background:linear-gradient(180deg,#fff0cf,#ffd27a);color:#7a3a00}.sk-mg .c.on img{position:absolute;width:70%;height:70%;opacity:.95}.sk-mg .c.on em{position:relative;font-style:normal;font-weight:800;font-size:10px;bottom:-34%}
  .sk-mg .c.ice{background:#dff1fb;color:#3c8ab8}.sk-mg .c.ice em{font-style:normal;font-size:9px;display:block}.sk-mg .c.td{box-shadow:0 0 0 2px #ff8a1e}.sk-mg .c.fut{opacity:.45}
  .sk-st{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:12px 0}.sk-st div{padding:8px 4px;border-radius:12px;background:#fff;border:1.5px solid #f0ddb8;font-size:11.5px;color:#8a6a3a}.sk-st b{display:block;font:800 19px "Baloo 2",sans-serif;color:#3a2a18}
  .sk-nx{margin:6px 0 10px;padding:9px 11px;border-radius:12px;background:#fff3d6;border:1.5px solid #f2cf94;color:#7a4a00;font-size:12.5px}
  .sk-fr{margin-top:10px;text-align:left}.sk-fr h4{margin:0 0 6px;font:800 15px "Baloo 2",sans-serif;color:#7a4a00;text-align:center}
  .sk-fr .r{display:flex;align-items:center;gap:8px;padding:7px 9px;margin-bottom:5px;border-radius:12px;background:#fff;border:1.5px solid #f0ddb8}.sk-fr .r b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sk-fr .r span{font:800 14px "Baloo 2",sans-serif;color:#e8620c}.sk-fr .r small{color:#c4361c}.sk-fr .r.ok span{color:#2e9e5b}
  .sk-btn{display:inline-block;margin-top:8px;padding:11px 26px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffb23e,#ff7a1e);color:#fff;font:800 15px "Baloo 2",sans-serif;cursor:pointer;box-shadow:0 4px 0 #b84e0a}
  .sk-btn.sm{padding:7px 14px;font-size:13px;margin-top:0}.sk-cele-n{font:800 84px/1 "Baloo 2",sans-serif;color:#fff;text-shadow:0 4px 0 #a8380a,0 0 24px rgba(255,220,120,.8);animation:skPop .6s cubic-bezier(.2,1.6,.4,1)}
  @keyframes skPop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
  #sk-ov.cele .sk-wk{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.35)}#sk-ov.cele .sk-wk .d{color:#ffe7c4}#sk-ov.cele .sk-wk .d.td small{color:#fff}
  #sk-ov.cele .sk-btn{background:#fff;color:#c4480a;box-shadow:0 4px 0 #f0b27a}#sk-ov.cele .sk-sub{color:#ffe7c4}
  #sk-ov.cele .sk-nx{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.4);color:#fff}
  .pj-st.risk{animation:skRisk 1.2s ease-in-out infinite}@keyframes skRisk{0%,100%{box-shadow:0 0 0 0 rgba(255,80,40,.0)}50%{box-shadow:0 0 0 4px rgba(255,80,40,.35)}}
  .pj-st{cursor:pointer}
  @media (prefers-reduced-motion:reduce){.sk-fl.on img,.sk-fl.on .gl,.pj-st.risk,.sk-cele-n{animation:none}}`; document.head.appendChild(s); }

  let ov=null;
  function box(cls){ css(); if(!ov){ ov=document.createElement('div'); ov.id='sk-ov'; ov.innerHTML='<div class="bx"></div>'; document.body.appendChild(ov); ov.addEventListener('click',e=>{ if(e.target===ov||e.target.closest('[data-x]')) hide(); }); document.addEventListener('keydown',e=>{ if(e.key==='Escape') hide(); }); }
    ov.className=(cls||'')+' open'; return ov.querySelector('.bx'); }
  function hide(){ if(ov) ov.classList.remove('open'); }

  /* ---------- màn Chuỗi lửa ---------- */
  function open(){ const S=I(); if(!S) return; const b=box('');
    const risk=S.st>0&&!S.hot, fr=(P.prog.fsAll&&P.prog.fsAll())||[];
    b.innerHTML=`<button class="x" data-x aria-label="Đóng">×</button>
      ${flame(S.st,S.hot||S.st===0&&false,112)}
      <div class="sk-n">${S.st}<small>ngày</small></div>
      <div class="sk-sub ${risk?'risk':''}">${S.st===0?'Chơi 1 ván hôm nay để thắp lửa!':risk?`Chơi 1 ván để giữ chuỗi! Còn <b>${leftText(S)}</b>`:'Hôm nay bạn đã giữ lửa. Mai nhớ quay lại nhé!'}</div>
      ${weekStrip(S)}
      <div class="sk-st"><div><b>${S.best}</b>Kỷ lục</div><div><b>${S.frz}/2</b>Băng giữ chuỗi</div><div><b>${S.next?S.next[0]-S.st:'✓'}</b>${S.next?'Ngày tới mốc':'Đủ mốc'}</div></div>
      ${S.next?`<div class="sk-nx">Mốc <b>${S.next[0]} ngày</b>: thưởng <b>✦${S.next[1]} tinh túy</b> (nhận 1 lần)</div>`:''}
      <div style="margin:6px 0 4px"><button class="sk-btn sm" data-frz>Mua băng giữ chuỗi · 200 xu</button></div>
      ${monthGrid(S)}
      <div class="sk-fr"><h4>Chuỗi lửa với bạn bè</h4>${fr.length?fr.map(f=>`<div class="r ${f.done?'ok':''}"><b>${esc(f.name)}</b>${f.risk?'<small>⏳ hôm nay cùng chơi nhé</small>':''}<span>${flame(f.n,f.done,18)} ${f.n}</span></div>`).join(''):'<div class="sk-nx" style="text-align:center">Hôm nay cùng chơi 1 ván online với một người bạn để thắp ngọn lửa chung. Lỡ một ngày là lửa tắt!</div>'}</div>`;
    const bf=b.querySelector('[data-frz]'); if(bf) bf.onclick=()=>{ try{ P.prog.buyFreeze(); setTimeout(open,700); }catch(e){} }; }

  /* ---------- màn chúc mừng khi giữ chuỗi ngày hôm nay ---------- */
  function celebrate(){ const S=I(); if(!S||S.st<1) return; const b=box('cele');
    const ms=S.ms.find(m=>m[0]===S.st);
    b.innerHTML=`${flame(S.st,true,132)}
      <div class="sk-cele-n">${S.st}</div>
      <div style="font:800 22px 'Baloo 2',sans-serif;margin:2px 0 4px">${S.st===1?'Ngọn lửa đã được thắp!':'ngày liên tiếp!'}</div>
      <div class="sk-sub">${S.st===1?'Chơi mỗi ngày để lửa cháy mãi nhé.':'Bạn đang giữ lửa rất tốt. Mai nhớ quay lại nhé!'}</div>
      ${weekStrip(S)}
      ${ms?`<div class="sk-nx">Mốc ${ms[0]} ngày! Thưởng ✦${ms[1]} tinh túy đã được cộng.</div>`:(S.next?`<div class="sk-nx">Còn <b>${S.next[0]-S.st}</b> ngày nữa tới mốc ${S.next[0]} ngày (✦${S.next[1]} tinh túy).</div>`:'')}
      <button class="sk-btn" data-x>Tiếp tục</button>`;
    try{ window.SFX&&SFX.play&&SFX.play('chime'); }catch(e){} }

  /* ---------- cảnh báo sắp mất chuỗi + gắn vào biểu tượng lửa ---------- */
  function mark(){ const S=I(); if(!S) return; const risk=S.st>0&&!S.hot;
    document.querySelectorAll('.pj-st').forEach(e=>{ e.classList.toggle('risk',risk); if(risk) e.title='Sắp mất chuỗi '+S.st+' ngày! Còn '+leftText(S)+'. Bấm để xem.'; }); }
  function warn(){ const S=I(); if(!S||S.st<1||S.hot) return; const h=new Date((S.now||Date.now())+7*36e5).getUTCHours(); if(h<18) return;
    let k='sk-w:'+S.today; try{ if(localStorage.getItem(k)) return; localStorage.setItem(k,'1'); }catch(e){}
    P.toast&&P.toast('Chuỗi lửa '+S.st+' ngày sắp mất! Chơi 1 ván trước 24h để giữ lửa.'); }

  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('.pj-st'); if(t&&!e.target.closest('#sk-ov')){ e.preventDefault(); e.stopPropagation(); open(); } },true);
  setInterval(()=>{ if(!document.hidden) mark(); },30000); setTimeout(()=>{ mark(); warn(); },2500);
  { const o=P.onProgRefresh; P.onProgRefresh=function(){ try{ o&&o.apply(this,arguments); }catch(e){} try{ mark(); }catch(e){} }; }   // chỉ cập nhật khi rank/chuỗi đổi, không theo dõi DOM của game (nhẹ cho ván chơi)
  window.PBG_STREAK={open,celebrate,mark};
})();
