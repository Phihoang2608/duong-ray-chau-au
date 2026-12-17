/* ===================== ĐẢO KHAI HOANG — chủ phòng chọn map và điểm thắng trước ván =====================
   Chủ phòng xáo map ngẫu nhiên (ô đất, số, cảng), xáo lại riêng số, xoay hoặc lật map, chạm 2 ô để đổi chỗ,
   rồi chọn số điểm để thắng. Người trong phòng xem cùng map đang chọn (qua Table: share/view).
   Luật xếp số giữ như game: số 6 và 8 không nằm cạnh nhau, sa mạc không có số. */
const KHSET=(()=>{
  const KEY='kh-setup-v1', GOALS=[8,9,10,11,12], STD=10;
  const VB='-366 -346 732 692';
  let pick=-1, msg='';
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
  function css(){ if(document.getElementById('khm-css')) return; const s=document.createElement('style'); s.id='khm-css'; s.textContent=CSS; document.head.appendChild(s); }

  function html(){ css(); const v=load();
    const tip=msg?`<p class="khm-tip${msg.bad?' bad':''}">${msg.t}</p>`:`<p class="khm-tip">${pick>=0?'Chạm thêm 1 ô nữa để đổi chỗ 2 ô (đất và số đi cùng nhau).':'Chạm 2 ô đất để đổi chỗ cho nhau.'}</p>`;
    return `<div class="br-sec khm"><div class="br-lb khm-lb">Bản đồ<small>Bấm Xáo map đến khi ưng</small></div>
      ${preview(v,true)}${tip}
      <div class="khm-act"><button type="button" class="rnd" data-kha="new">🎲 Xáo map khác</button><button type="button" data-kha="num">🔢 Xáo lại số</button><button type="button" data-kha="rot">⟳ Xoay map</button><button type="button" data-kha="mir">⇆ Lật map</button></div>
      <p class="khm-note">Số 6 và 8 không bao giờ nằm cạnh nhau. Kẻ cướp đứng ở sa mạc lúc đầu ván.</p>
      </div><div class="br-sec khm"><div class="br-lb khm-lb">Điểm thắng<small>Ai đạt trước thì thắng</small></div>
      <div class="khm-goal">${GOALS.map(g=>`<button type="button" data-khg="${g}" class="${v.goal===g?'on':''}">${g}${g===STD?'<small>luật gốc</small>':''}</button>`).join('')}</div>
      <p class="khm-note">${goalTxt(v.goal)}</p></div>`; }
  function bind(box,n,redraw0){
    /* vẽ lại mà giữ nguyên chỗ đang cuộn, để bấm Xáo map không bị nhảy lên đầu khung */
    const redraw=()=>{ const m=box.querySelector('.hr-main'), t=m?m.scrollTop:0, y=window.scrollY;
      redraw0(); const m2=document.querySelector('#tb-box .hr-main'); if(m2) m2.scrollTop=t; window.scrollTo(0,y); };
    const v=load(), done=()=>{ save(v); if(typeof SFX!=='undefined'&&SFX.click) try{ SFX.click(); }catch(e){} redraw(); };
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
      if(!KH.hotOK(h2)){ msg={t:'Không đổi được: số 6 và 8 sẽ nằm cạnh nhau. Thử ô khác nhé.',bad:1}; redraw(); return; }
      v.hex=h2; msg={t:'Đã đổi chỗ 2 ô.'}; done(); }));
  }
  /* gửi cho người trong phòng xem, và phần chỉ xem của họ */
  const share=()=>{ const v=load(); return {hex:v.hex,ports:v.ports,goal:v.goal}; };
  function view(d){ css(); if(!d||!KH.okHex(d.hex)) return ''; const g=GOALS.includes(+d.goal)?+d.goal:STD;
    const dd={hex:d.hex,ports:KH.okPorts(d.ports)?d.ports:[-1,-1,-1,-1,0,1,2,3,4]};
    return `<div class="br-sec khm khv"><div class="br-lb khm-lb">Map chủ phòng đang chọn<small>Thắng: <b>${g} điểm</b></small></div>${preview(dd,false)}<p class="khm-note">${goalTxt(g)}</p></div>`; }
  return {get,html,bind,share,view};
})();
