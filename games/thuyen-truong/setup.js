/* ===================== HẢI TẶC SĂN VÀNG — chủ phòng chọn map và điểm thắng trước ván =====================
   Chủ phòng xáo map ngẫu nhiên, chọn bảng có sẵn A–E, xoay (đảo trái phải) hoặc dời cột sang trái/phải,
   rồi chọn mốc xu để thắng. Người trong phòng xem cùng map đang chọn (qua Table: share/view). */
const TTSET=(()=>{
  const KEY='tt-setup-v1', AS='assets/', GOALS=[0,9,10,11,12,15];
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let tip=-1;
  function load(){ try{ const v=JSON.parse(localStorage.getItem(KEY)||'null'); if(v&&TT.okBd(v.bd)) return {bd:v.bd,goal:GOALS.includes(+v.goal)?+v.goal:0}; }catch(e){}
    let k='A'; try{ k=localStorage.getItem('bg-opt-thuyen-truong-board')||'A'; }catch(e){}
    return {bd:k==='R'?TT.genBoard():TT.presetBd(TT.BOARDS[k]?k:'A'),goal:0}; }
  const save=v=>{ try{ localStorage.setItem(KEY,JSON.stringify(v)); }catch(e){} };
  const get=()=>load();

  const C=`<img src="${AS}coin.svg" alt="">`, MP=`<img src="${AS}treasure.png?v=7" alt="">`;
  function chip(b){ if(!b) return '';
    const m={coin:`${C}<b>${b.n}</b>`,map:MP,xy:`<b>${b.x}</b><i>›</i><b>${b.y}</b>${C}`,perCol:`${C}<b>${b.n}/cột</b>`,perDiff:`${C}<b>${b.n}/khác</b>`,
      pay:`${C}<b>−${b.n}</b>`,eqMap:`<b>=</b>${MP}`,neFlip:`<b>≠</b><u>lật</u>`,eqNew:`<b>=</b><u>+thẻ</u>`,endEq:`<b>=</b>${C}<b>${b.n}</b>`,endNe:`<b>≠</b>${C}<b>${b.n}</b>`};
    return `<span class="tsm-b${b.k==='perCol'||b.k==='perDiff'?' st':''}${b.k==='pay'?' pay':''}${b.k==='endEq'||b.k==='endNe'?' end':''}">${m[b.k]||''}</span>`; }
  function preview(bd,tap){
    const top=bd.cols.some(c=>c.b&&c.r+c.n>=5), rows=top?6:5; let h='';
    for(let r=rows-1;r>=0;r--) bd.cols.forEach((c,i)=>{
      if(c.b&&r===c.r+c.n) h+=`<button type="button" class="tsm-c bh${tip===i?' on':''}" ${tap?`data-tsb="${i}"`:'tabindex="-1"'}>${chip(c.b)}</button>`;
      else if(r>=c.r&&r<c.r+c.n) h+='<span class="tsm-c sl"></span>';
      else h+='<span class="tsm-c"></span>'; });
    const t=tip>=0&&bd.cols[tip]?`<p class="tsm-tip"><b>Cột ${tip+1}:</b> ${esc(bd.cols[tip].b?TT.BTXT[bd.cols[tip].b.k](bd.cols[tip].b):'không có phần thưởng.')}</p>`:'';
    return `<div class="tsm-map bg-${esc(bd.bg||'A')}"><div class="tsm-g" style="grid-template-rows:repeat(${rows},1fr)">${h}</div></div>${t}`; }
  const title=bd=>bd.rand?'Map ngẫu nhiên':'Bảng '+esc(bd.key||bd.bg)+' – '+esc(bd.name)+(bd.mod?' (đã đổi chỗ cột)':'');
  const goalTxt=g=>g?`Ai có đủ <b>${g} xu</b> trước thì cả bàn chơi nốt vòng đó, rồi tính điểm cuối ván. Xong 4 cột vẫn kết thúc như thường.`:'Luật gốc: ai xong 4 cột trước thì cả bàn chơi nốt vòng đó.';

  const P='html body #tb-screen #tb-box ';
  const CSS=`
  ${P}.tsm-lb small{font-weight:400;opacity:.8;font-size:13px;text-align:right;color:#fff}
  ${P}.tsm-seg,${P}.tsm-goal{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}${P}.tsm-seg button:first-child,${P}.tsm-goal button:first-child{grid-column:span 5}
  ${P}.tsm-act{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
  ${P}.tsm-seg button,${P}.tsm-act button,${P}.tsm-goal button{min-width:0!important;width:100%!important;height:42px!important;padding:0 6px!important;margin:0!important;border-radius:12px!important;border:1.5px solid rgba(255,255,255,.22)!important;background:rgba(255,255,255,.08)!important;color:#fff!important;font-weight:800!important;font-size:15px!important;cursor:pointer;white-space:nowrap;box-shadow:none!important}
  ${P}.tsm-seg button.on,${P}.tsm-goal button.on{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a))!important;color:var(--th-on,#3a1a08)!important;border-color:transparent!important;box-shadow:0 3px 10px rgba(0,0,0,.3)!important}
  ${P}.tsm-act button.rnd{background:linear-gradient(#ffb347,#ff8a1e)!important;border-color:transparent!important;color:#fff!important}
  ${P}.tsm-name{text-align:center;font-weight:800;margin:10px 0 6px;color:#fff}
  ${P}.tsm-map{position:relative;border-radius:16px;padding:8px;background:#3ea3cf center/cover no-repeat;border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.25);max-width:400px;margin:0 auto}
  ${P}.tsm-map.bg-A{background-image:url(${AS}bg_A.jpg?v=2)}${P}.tsm-map.bg-B{background-image:url(${AS}bg_B.jpg?v=2)}${P}.tsm-map.bg-C{background-image:url(${AS}bg_C.jpg?v=1)}${P}.tsm-map.bg-D{background-image:url(${AS}bg_D.jpg?v=1)}${P}.tsm-map.bg-E{background-image:url(${AS}bg_E.jpg?v=1)}
  ${P}.tsm-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
  ${P}.tsm-c{aspect-ratio:1.3;border-radius:9px;min-width:0}
  ${P}.tsm-c.sl{background:rgba(255,255,255,.5);border:2px dashed rgba(255,255,255,.95)}
  ${P}button.tsm-c.bh{display:flex!important;align-items:center;justify-content:center;width:100%!important;height:auto!important;min-height:0!important;margin:0!important;background:rgba(255,255,255,.95)!important;border:2px solid #ffc93c!important;border-radius:9px!important;padding:0!important;color:#1d2a4a!important;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)!important}
  ${P}button.tsm-c.bh.on{box-shadow:0 0 0 3px #ff8a1e!important}
  ${P}.tsm-b{display:flex;align-items:center;justify-content:center;gap:1px;font-size:13px;line-height:1;white-space:nowrap;color:#1d2a4a}
  ${P}.tsm-b b{color:#1d2a4a!important;font-weight:800}
  ${P}.tsm-b img{width:17px;height:17px;margin:0}${P}.tsm-b u{text-decoration:none;font-size:11px;font-weight:700}${P}.tsm-b i{font-style:normal;opacity:.7}
  ${P}.tsm-b.pay b{color:#c62828!important}${P}.tsm-b.end{border-bottom:2px solid #f0a53a}
  ${P}.tsm-tip{font-size:14px;margin:8px 0 0;text-align:center;color:#fff;background:rgba(0,0,0,.25);border-radius:10px;padding:6px 8px}
  ${P}.tb-lobby .br-sec.tsm,${P}.tsv{background:linear-gradient(160deg,var(--th-bg2,#4a1820),var(--th-bg,#2a0f14))!important;border:0!important;margin:12px 0!important;text-align:left;color:#fff}
  ${P}.tb-lobby .tsm .tsm-lb,${P}.tsv .tsm-lb{color:var(--th-acc,#ffd77a)!important;display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:700}
  ${P}.tsv .tsm-lb small b{color:var(--th-acc,#ffd77a)}
  ${P}.tsm-note{font-size:13.5px;opacity:.9;margin:8px 0 0;line-height:1.45;color:#fff}
  ${P}.tsm-gap{height:6px}
  @media(max-width:430px){${P}.tsm-b{font-size:11.5px}${P}.tsm-b img{width:14px;height:14px}}
  ${P}button.tsm-c.bh{container-type:inline-size;overflow:hidden}
  ${P}.tsm-b{font-size:clamp(8px,31cqi,14px)}${P}.tsm-b img{width:1.25em;height:1.25em}${P}.tsm-b u{font-size:.85em}
  ${P}.tsm-b.st{flex-direction:column;gap:0;font-size:clamp(8px,25cqi,13px)}${P}.tsm-b.st img{width:1.15em;height:1.15em}`;
  function css(){ if(document.getElementById('tsm-css')) return; const s=document.createElement('style'); s.id='tsm-css'; s.textContent=CSS; document.head.appendChild(s); }

  function html(){ css(); const v=load(), bd=v.bd, cur=bd.rand?'R':(bd.key||'');
    return `<div class="br-sec tsm"><div class="br-lb tsm-lb">Bản đồ<small>Bấm Xáo map đến khi ưng</small></div>
      <div class="tsm-seg">${[['R','🎲 Ngẫu nhiên'],['A','A'],['B','B'],['C','C'],['D','D'],['E','E']].map(([k,t])=>`<button type="button" data-tsk="${k}" class="${cur===k?'on':''}">${t}</button>`).join('')}</div>
      <div class="tsm-name">${title(bd)}</div>${preview(bd,true)}
      <div class="tsm-act"><button type="button" class="rnd" data-tsa="new">🎲 Xáo map khác</button><button type="button" data-tsa="flip">⇆ Xoay map</button><button type="button" data-tsa="l" aria-label="Dời các cột sang trái">◀ Dời</button><button type="button" data-tsa="r" aria-label="Dời các cột sang phải">Dời ▶</button></div>
      </div><div class="br-sec tsm"><div class="br-lb tsm-lb">Điểm thắng<small>Chọn số xu để vào vòng cuối</small></div>
      <div class="tsm-goal">${GOALS.map(g=>`<button type="button" data-tsg="${g}" class="${v.goal===g?'on':''}">${g?g:'Luật gốc'}</button>`).join('')}</div>
      <p class="tsm-note">${goalTxt(v.goal)}</p></div>`; }
  function bind(box,n,redraw0){
    /* vẽ lại mà giữ nguyên chỗ đang cuộn, để bấm Xáo map không bị nhảy lên đầu khung */
    const redraw=()=>{ const m=box.querySelector('.hr-main'), t=m?m.scrollTop:0, y=window.scrollY;
      redraw0(); const m2=document.querySelector('#tb-box .hr-main'); if(m2) m2.scrollTop=t; window.scrollTo(0,y); };
    const v=load(), done=()=>{ save(v); if(typeof SFX!=='undefined'&&SFX.click) try{ SFX.click(); }catch(e){} redraw(); };
    box.querySelectorAll('[data-tsk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.tsk; tip=-1; v.bd=k==='R'?TT.genBoard():TT.presetBd(k); done(); });
    box.querySelectorAll('[data-tsa]').forEach(b=>b.onclick=()=>{ const a=b.dataset.tsa, c=v.bd.cols; tip=-1;
      if(a==='new') v.bd=TT.genBoard();
      else{ if(a==='flip') c.reverse(); else if(a==='l') c.push(c.shift()); else c.unshift(c.pop()); if(!v.bd.rand) v.bd.mod=1; }
      done(); });
    box.querySelectorAll('[data-tsg]').forEach(b=>b.onclick=()=>{ v.goal=+b.dataset.tsg; done(); });
    box.querySelectorAll('[data-tsb]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.tsb; tip=tip===i?-1:i; redraw(); });
  }
  /* gửi cho người trong phòng xem, và phần chỉ xem của họ */
  const share=()=>load();
  function view(d){ css(); if(!d||!TT.okBd(d.bd)) return ''; const g=GOALS.includes(+d.goal)?+d.goal:0;
    return `<div class="br-sec tsm tsv"><div class="br-lb tsm-lb">Map chủ phòng đang chọn<small>${g?'Thắng: <b>'+g+' xu</b>':'Luật gốc'}</small></div><div class="tsm-name">${title(d.bd)}</div>${preview(d.bd,false)}<p class="tsm-note">${goalTxt(g)}</p></div>`; }
  return {get,html,bind,share,view};
})();
