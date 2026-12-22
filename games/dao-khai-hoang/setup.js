/* ===================== ĐẢO KHAI HOANG — chủ phòng chọn map và điểm thắng trước ván =====================
   Chủ phòng xáo map ngẫu nhiên (ô đất, số, cảng), xáo lại riêng số, xoay hoặc lật map, chạm 2 ô để đổi chỗ,
   rồi chọn số điểm để thắng. Người trong phòng xem cùng map đang chọn (qua Table: share/view).
   Luật xếp số giữ như game: số 6 và 8 không nằm cạnh nhau, sa mạc không có số. */
const KHSET=(()=>{
  const KEY='kh-setup-v1', GOALS=[8,9,10,11,12], STD=10;
  const VB='-366 -346 732 692';
  let pick=-1, msg='', botDetailsOpen=false;
  function load(){ try{ const v=JSON.parse(localStorage.getItem(KEY)||'null');
      if(v&&KH.okHex(v.hex)) return {hex:v.hex,ports:KH.okPorts(v.ports)?v.ports:KH.newPorts(),goal:GOALS.includes(+v.goal)?+v.goal:STD}; }catch(e){}
    const v={hex:KH.makeBoard(),ports:KH.newPorts(),goal:STD}; save(v); return v; }
  function save(v){ try{ localStorage.setItem(KEY,JSON.stringify({hex:v.hex,ports:v.ports,goal:v.goal})); }catch(e){} }
  const get=()=>load();

  /* xem trước: vẽ đúng bàn cờ trong game (ảnh ô đất, số, cảng), có lớp chạm để đổi chỗ ô */
  function preview(d,tap){
    let s='';
    try{ s=KHART.board({hex:d.hex,ports:d.ports},{minX:-372,minY:-348,w:744,h:696}); }catch(e){ s=''; }
    /* đổi tên id trong ảnh xem trước để không trùng với bàn cờ thật (trùng id làm ô đất mất khung lục giác) */
    s=s.replace(/id="([^"]+)"/g,'id="khpv-$1"').replace(/url\(#([^)]+)\)/g,'url(#khpv-$1)');
    const H=KH.HEX, R=KHART.R;
    const rob=d.hex.findIndex(h=>h.res===5); if(rob>=0){ try{ s+=KHART.robber(H[rob].x*R,H[rob].y*R+R*.14); }catch(e){} }
    if(tap) s+=H.map((h,i)=>`<polygon class="khm-hit${pick===i?' on':''}" data-khx="${i}" role="button" aria-label="Ô ${d.hex[i].res===5?'sa mạc':(KH_RES[d.hex[i].res]||'đất')+(d.hex[i].num?' số '+d.hex[i].num:'')}" points="${KHART.hexPts(h.x*R,h.y*R,R-3)}"/>`).join('');
    return `<div class="khm-map${tap?' tap':''}"><svg viewBox="${VB}" preserveAspectRatio="xMidYMid meet" role="${tap?'group':'img'}" aria-label="Xem trước map">${s}</svg></div>`; }
  const goalTxt=g=>g===STD?'Luật gốc: ai đạt <b>10 điểm</b> trong lượt của mình trước thì thắng.':`Ván này ai đạt <b>${g} điểm</b> trong lượt của mình trước thì thắng${g<STD?' (ván ngắn hơn)':' (ván dài hơn)'}.`;

  const P='html body #tb-screen #tb-box ';
  const CSS=`
  ${P}.khm-lb small{font-weight:400;opacity:.85;font-size:13px;text-align:right;color:#fff}
  ${P}.khm-goal{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
  ${P}.khm-act{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
  ${P}.khm-act button,${P}.khm-goal button{min-width:0!important;width:100%!important;height:42px!important;padding:0 6px!important;margin:0!important;border-radius:12px!important;border:1.5px solid rgba(255,255,255,.22)!important;background:rgba(255,255,255,.08)!important;color:#fff!important;font-weight:800!important;font-size:15px!important;cursor:pointer;white-space:nowrap;box-shadow:none!important;line-height:1.05}
  ${P}.khm-goal button{height:48px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
  ${P}.khm-goal button small{font-size:10.5px;font-weight:600;opacity:.85}
  ${P}.khm-goal button.on{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important;border-color:transparent!important;box-shadow:0 3px 10px rgba(0,0,0,.3)!important}
  ${P}.khm-act button.rnd{background:linear-gradient(#ffb347,#ff8a1e)!important;border-color:transparent!important;color:#fff!important}
  ${P}.khm-map{position:relative;border-radius:16px;overflow:hidden;border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.25);max-width:420px;margin:8px auto 0;background:#22b9e6;line-height:0}
  ${P}.khm-map svg{display:block;width:100%;height:auto;aspect-ratio:732/692}
  ${P}.khm-map text{font-family:"KhFont","Baloo 2","Arial Black",sans-serif;text-anchor:middle}
  ${P}.khm-map .nm{font-size:18px;font-weight:bold;fill:#2b2214}${P}.khm-map .nm.hot{fill:#c0262d}${P}.khm-map .nm.sh{fill:#fff;opacity:.8}
  ${P}.khm-map .pt{font-size:9.5px;font-weight:bold;fill:#3b2a14}
  ${P}.khm-map .khm-hit{fill:#fff;fill-opacity:0;stroke:none;cursor:pointer}
  ${P}.khm-map .khm-hit:hover{fill-opacity:.12}
  ${P}.khm-map .khm-hit.on{fill:#ffe36b;fill-opacity:.28;stroke:#ffd54a;stroke-width:7}
  ${P}.khm-tip{font-size:13.5px;margin:8px 0 0;text-align:center;color:#fff;background:rgba(0,0,0,.25);border-radius:10px;padding:6px 8px;line-height:1.4}
  ${P}.khm-tip.bad{background:rgba(198,40,40,.45)}
  ${P}.khm-note{font-size:13.5px;opacity:.92;margin:8px 0 0;line-height:1.45;color:#fff}
  ${P}.khv{background:linear-gradient(160deg,var(--th-bg2,#4a1820),var(--th-bg,#2a0f14))!important;border:0!important;margin:12px 0!important;text-align:left;color:#fff}
  ${P}.khv .khm-lb{color:var(--th-acc,#ffd77a)!important;display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:700}
  ${P}.khv .khm-lb small b{color:var(--th-acc,#ffd77a)}
  @media(max-width:430px){${P}.khm-act button{font-size:13px!important;padding:0 3px!important;letter-spacing:-.2px}${P}.khm-goal button{font-size:14px!important;padding:0 2px!important}${P}.khm-goal button small{font-size:9px;letter-spacing:-.2px}}
  @media(max-height:520px){${P}.khm-map{max-width:min(420px,calc((100vh - 170px)*1.06));max-width:min(420px,calc((100dvh - 170px)*1.06))}}
  @media(max-width:400px){${P}.khm-act{gap:5px}${P}.khm-act button{font-size:12px!important;letter-spacing:-.3px;padding:0 2px!important}}`;

  const COMPACT=`
  ${P}.br-wrap.khm-compact{display:flex;flex-direction:column;gap:5px;margin:0!important;padding:8px!important;border-radius:12px!important;text-align:left;min-width:0}
  html body #tb-screen:has(.khm-compact){padding:4px!important;min-height:calc(100dvh - 58px)!important;box-sizing:border-box}
  html body #tb-screen #tb-box.hero:has(.khm-compact){display:block!important;width:min(98vw,470px)!important;max-width:470px!important;margin:0 auto!important;padding:0!important;min-height:0!important;border-radius:14px!important}
  html body #tb-screen #tb-box.hero:has(.khm-compact) .hr-art{display:none!important}
  html body #tb-screen #tb-box.hero:has(.khm-compact) .hr-main{padding:4px!important;max-height:calc(100dvh - 70px)!important;min-height:0!important;overflow:auto;scrollbar-width:none}
  ${P}.khm-compact>.br-tag,${P}.khm-compact>.sub,${P}.khm-compact .br-lb small,${P}.khm-compact .khm-note{display:none!important}
  ${P}.khm-compact>h2{font-size:21px!important;-webkit-text-stroke:0!important;text-shadow:none!important;line-height:1.1;margin:1px 0 3px!important;text-align:center!important}
  ${P}.khm-compact .br-sec{padding:5px 7px!important;margin:0!important;border-radius:9px!important;min-width:0;background:#ffffff0a!important}
  ${P}.khm-compact .br-lb{font-size:12px!important;line-height:1.15;margin:0!important;white-space:nowrap}
  ${P}.khm-compact :is(.khm-count,.khm-level,.khm-edit-goal){display:grid;grid-template-columns:78px minmax(0,1fr);align-items:center;gap:5px}
  ${P}.khm-compact .br-cnt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
  ${P}.khm-compact .br-seg,${P}.khm-compact .khm-goal{gap:4px}
  ${P}.khm-compact :is(.br-cnt,.br-seg,.khm-goal,.khm-act) button{min-width:0!important;width:100%!important;height:33px!important;padding:0 3px!important;font-size:12px!important;border-radius:7px!important;box-shadow:none!important}
  ${P}.khm-compact .br-seg .bi{display:none!important}
  ${P}.khm-compact .khm-goal button small{font-size:9px!important;line-height:1}
  ${P}.khm-compact .khm-edit-map .khm-lb{justify-content:space-between}
  ${P}.khm-compact .khm-edit-map .khm-lb small{display:inline!important;font-size:10px!important}
  ${P}.khm-compact .khm-map{width:min(100%,clamp(125px,calc((100dvh - 430px)*1.057),295px));max-width:none!important;margin:4px auto!important;box-sizing:border-box;border:1px solid #bda17b!important;border-radius:9px!important;background:#4a7380;box-shadow:none}
  ${P}.khm-compact .khm-tip.idle{display:none!important}
  ${P}.khm-compact .khm-tip:not(.bad){font-size:10px;margin:0;padding:0;background:none;line-height:1.1}
  ${P}.khm-compact .khm-tip.bad{font-size:11px;padding:4px 6px;margin:3px 0}
  ${P}.khm-compact .khm-act{grid-template-columns:repeat(4,minmax(0,1fr));margin-top:5px;gap:4px}
  ${P}.khm-compact .khm-bot-details{padding:4px 7px!important;border:1px solid #ffffff22;border-radius:9px!important;margin:0!important}
  ${P}.khm-compact .khm-bot-details summary{font-size:12px;font-weight:700;color:#ffdfae;cursor:pointer;padding:2px 0}
  ${P}.khm-compact .khm-bot-details .br-seats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:6px}
  ${P}.khm-compact .khm-bot-details .br-seat{display:flex;flex-direction:column;gap:3px;padding:4px;min-width:0;border-radius:7px}
  ${P}.khm-compact .khm-bot-details .br-seat.me,${P}.khm-compact .khm-bot-details .av{display:none!important}
  ${P}.khm-compact .khm-bot-details .br-seat select{max-width:100%;font-size:11px!important;padding-left:4px!important}
  ${P}.khm-compact .br-acts{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,1fr)!important;margin:0!important;padding:3px 0 0!important;position:sticky;bottom:0;gap:6px;background:var(--th-bg,#422d21)!important}
  ${P}.khm-compact .br-acts button{min-width:0;width:100%!important;height:41px!important;min-height:41px!important;margin:0!important;padding:5px 4px!important;font-size:14px!important;box-shadow:none!important;border-radius:9px!important}
  @media(orientation:landscape) and (min-width:680px){
   html body #tb-screen #tb-box.hero:has(.khm-compact){width:min(95vw,810px)!important;max-width:810px!important}
   ${P}.br-wrap.khm-compact{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-areas:"title map" "count map" "level map" "details map" "goal map" "actions actions";align-items:center;gap:6px 12px;padding:12px!important}
   ${P}.khm-compact>h2{grid-area:title;text-align:left!important}
   ${P}.khm-compact .khm-count{grid-area:count}${P}.khm-compact .khm-level{grid-area:level}${P}.khm-compact .khm-bot-details{grid-area:details}${P}.khm-compact .khm-edit-map{grid-area:map;align-self:stretch}${P}.khm-compact .khm-edit-goal{grid-area:goal}${P}.khm-compact .br-acts{grid-area:actions}
   ${P}.khm-compact .khm-map{width:min(100%,clamp(130px,calc((100dvh - 190px)*1.057),325px));margin:4px auto!important}
   ${P}.khm-compact .br-acts{position:static}
  }
  @media(max-height:600px) and (orientation:portrait){${P}.khm-compact{gap:3px;padding:5px!important}${P}.khm-compact .br-sec{padding:4px!important}${P}.khm-compact .khm-map{width:min(100%,clamp(115px,calc((100dvh - 400px)*1.057),235px))}${P}.khm-compact :is(.br-cnt,.br-seg,.khm-goal,.khm-act) button{height:30px!important}}
  `;
  /* Sảnh chơi với máy (nền kem): ảnh bìa chỉ còn là dải mờ phía sau tên game, phần chọn map đổi sang chữ tối cho dễ đọc */
  const L=P+'.lb ';
  const LBHEAD=`
  ${P}.hr-main:has(.khm),${P}.lb-body:has(.khm){overflow-anchor:none}
  ${P}.lb:has(.khm) .lb-hero{flex:none!important;height:60px!important;min-height:0!important;max-height:none!important;background:#3a2a1c!important}
  ${P}.lb:has(.khm) .lb-cover{filter:blur(7px) brightness(.62) saturate(1.1);transform:scale(1.25)}
  ${P}.lb:has(.khm) .lb-hero::after{display:none!important}
  ${P}.lb:has(.khm) .lb-title{left:64px!important;right:14px!important;top:0!important;bottom:0!important;line-height:60px!important;font-size:21px!important}
  ${P}.lb:has(.khm) .lb-back{top:10px!important}
`;
  /* bộ màu chữ tối cho nền sáng: dùng ở sảnh chơi với máy và ở phòng online trên điện thoại (phòng online trên máy tính nền tối thì giữ màu cũ) */
  const LIGHT=L=>`
  ${L}.br-sec.khm{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;border-radius:0!important}
  ${L}.br-sec.khm.khm-edit-goal{margin-top:14px!important;padding-top:12px!important;border-top:1px solid var(--lb-line,#e6dfd2)!important}
  ${L}.khm-lb{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 8px!important;color:var(--lb-mut,#6b6259)!important;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:.04em;text-transform:uppercase}
  ${L}.khm-lb small{color:var(--lb-mut,#6b6259)!important;opacity:1;font-size:12.5px;font-weight:500;letter-spacing:0;text-transform:none}
  ${L}.khm-map{margin-top:0;border:1px solid var(--lb-line,#e6dfd2);border-radius:14px;box-shadow:none}
  ${L}.khm-tip{color:var(--lb-ink,#2b221c)!important;background:var(--lb-soft,#f1ece2)!important;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  ${L}.khm-tip.bad{color:#a3241c!important;background:#fde9e6!important}
  ${L}.khm-note{color:var(--lb-mut,#6b6259)!important;opacity:1}
  /* giữ nguyên nút cam Xáo map và nút điểm đang chọn như cũ; các nút thường chỉ đổi chữ sang màu tối cho đọc được trên nền sáng */
  ${L}.khm-act button:not(.rnd),${L}.khm-goal button:not(.on){background:rgba(60,40,20,.07)!important;color:var(--lb-ink,#2b221c)!important;border-color:rgba(60,40,20,.16)!important}
  ${L}.khm-map .khm-hit.on{stroke:#fff}`;
  const H=P.trim()+'.hero ';
  const LBCSS=LBHEAD+LIGHT(L)+`@media (max-width:899.98px) and (min-height:480.02px),(max-width:559.98px){${LIGHT(H)}
  ${H}.br-sec.khm.khv,${H}.br-sec.khm.khm-edit-map{margin-top:14px!important}${H}.khv .khm-lb{color:#6b6259!important}${H}.khv .khm-lb small b{color:#a3741a!important}}`;

  function css(){ if(document.getElementById('khm-css')) return; const s=document.createElement('style'); s.id='khm-css'; s.textContent=CSS+COMPACT+LBCSS; document.head.appendChild(s); }

  function html(){ css(); const v=load();
    const tip=msg?`<p class="khm-tip${msg.bad?' bad':''}">${msg.t}</p>`:`<p class="khm-tip${pick<0?' idle':''}">${pick>=0?'Chọn ô thứ hai.':'Chạm hai ô để đổi chỗ.'}</p>`;
    return `<div class="br-sec khm khm-edit-map"><div class="br-lb khm-lb">Bản đồ<small>Chạm 2 ô để đổi chỗ</small></div>
      ${preview(v,true)}${tip}
      <div class="khm-act"><button type="button" class="rnd" data-kha="new">Xáo map</button><button type="button" data-kha="num">Xáo số</button><button type="button" data-kha="rot">Xoay</button><button type="button" data-kha="mir">Lật</button></div>
      <p class="khm-note">Số 6 và 8 không bao giờ nằm cạnh nhau. Kẻ cướp đứng ở sa mạc lúc đầu ván.</p>
      </div><div class="br-sec khm khm-edit-goal"><div class="br-lb khm-lb">Điểm thắng<small>Ai đạt trước thì thắng</small></div>
      <div class="khm-goal">${GOALS.map(g=>`<button type="button" data-khg="${g}" aria-pressed="${v.goal===g}" title="${g===STD?'10 điểm (luật gốc)':g+' điểm'}" class="${v.goal===g?'on':''}">${g}${g===STD?'<small>gốc</small>':''}</button>`).join('')}</div>
      <p class="khm-note">${goalTxt(v.goal)}</p></div>`; }
  function bind(box,n,redraw0,share0){
    const wrap=box.querySelector('.br-wrap');
    if(wrap){
      wrap.classList.add('khm-compact');
      const title=wrap.querySelector('h2');if(title)title.textContent='Chơi với máy';
      const cnt=wrap.querySelector('.br-cnt'), lvl=wrap.querySelector('.br-seg'), seats=wrap.querySelector('.br-seats');
      if(cnt){const sec=cnt.closest('.br-sec');sec.classList.add('khm-count');const h=sec.querySelector('.br-lb');if(h)h.textContent='Số máy';}
      if(lvl)lvl.closest('.br-sec').classList.add('khm-level');
      if(seats){const sec=seats.closest('.br-sec'), details=document.createElement('details'), summary=document.createElement('summary');details.className='khm-bot-details';details.open=botDetailsOpen;summary.textContent='Độ khó từng máy · '+(n-1)+' máy';details.appendChild(summary);details.appendChild(seats);sec.replaceWith(details);details.addEventListener('toggle',()=>{botDetailsOpen=details.open;});}
    }
    /* Đổi map/điểm thắng: chỉ thay đúng 2 khung Bản đồ + Điểm thắng tại chỗ, KHÔNG dựng lại cả màn hình
       → trang đứng yên, ảnh bìa không nháy, không nhảy lên đầu. Chỉ khi không tìm thấy khung mới vẽ lại toàn bộ (vẫn giữ chỗ cuộn). */
    const SC='.lb-body,.hr-main';
    const full=()=>{ const m=box.querySelector(SC), t=m?m.scrollTop:0, y=window.scrollY;
      redraw0(); const m2=document.querySelector('#tb-box .lb-body,#tb-box .hr-main'); if(m2) m2.scrollTop=t; window.scrollTo(0,y); };
    const redraw=()=>{ const om=box.querySelector('.khm-edit-map'), og=box.querySelector('.khm-edit-goal');
      if(!om||!og||!document.body.contains(om)){ full(); return; }
      const m=box.querySelector(SC), t=m?m.scrollTop:0, y=window.scrollY, tmp=document.createElement('div'); tmp.innerHTML=html();
      const nm=tmp.querySelector('.khm-edit-map'), ng=tmp.querySelector('.khm-edit-goal'); if(!nm||!ng){ full(); return; }
      om.replaceWith(nm); og.replaceWith(ng); attach();
      const keep=()=>{ if(m&&m.scrollTop!==t) m.scrollTop=t; if(window.scrollY!==y) window.scrollTo(0,y); }; keep(); requestAnimationFrame(keep);
      if(share0) try{ share0(); }catch(e){} };
    const v=load(), done=()=>{ save(v); if(typeof SFX!=='undefined'&&SFX.click) try{ SFX.click(); }catch(e){} redraw(); };
    function attach(){
    box.querySelectorAll('[data-kha]').forEach(b=>b.onclick=()=>{ const a=b.dataset.kha; pick=-1; msg='';
      if(a==='new'){ v.hex=KH.makeBoard(); v.ports=KH.newPorts(); }
      else if(a==='num') v.hex=KH.renumber(v.hex);
      else if(a==='rot') v.hex=KH.rotHex(v.hex,1);
      else if(a==='mir') v.hex=KH.mirHex(v.hex);
      done(); });
    box.querySelectorAll('[data-khg]').forEach(b=>b.onclick=()=>{ v.goal=+b.dataset.khg; done(); });
    box.querySelectorAll('[data-khx]').forEach(p=>p.addEventListener('click',()=>{ const i=+p.dataset.khx; msg='';
      if(pick<0){ pick=i; redraw(); return; }
      if(pick===i){ pick=-1; redraw(); return; }
      const h2=KH.swapHex(v.hex,pick,i); pick=-1;
      if(!KH.hotOK(h2)){ msg={t:'Không đổi được: 6 và 8 sẽ nằm cạnh nhau.',bad:1}; redraw(); return; }
      v.hex=h2; msg={t:'Đã đổi chỗ 2 ô.'}; done(); }));
    }
    attach();
  }
  /* gửi cho người trong phòng xem, và phần chỉ xem của họ */
  const share=()=>{ const v=load(); return {hex:v.hex,ports:v.ports,goal:v.goal}; };
  function view(d){ css(); if(!d||!KH.okHex(d.hex)) return ''; const g=GOALS.includes(+d.goal)?+d.goal:STD;
    const dd={hex:d.hex,ports:KH.okPorts(d.ports)?d.ports:[-1,-1,-1,-1,0,1,2,3,4]};
    return `<div class="br-sec khm khv"><div class="br-lb khm-lb">Map chủ phòng đang chọn<small>Thắng: <b>${g} điểm</b></small></div>${preview(dd,false)}<p class="khm-note">${goalTxt(g)}</p></div>`; }
  return {get,html,bind,share,view};
})();
