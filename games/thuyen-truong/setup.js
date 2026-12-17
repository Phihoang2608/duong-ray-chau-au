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
    const m={coin:`${C}<b>${b.n}</b>`,map:MP,xy:`<b>${b.x}</b>${C}<i>›</i><b>${b.y}</b>`,perCol:`${C}<b>${b.n}/cột</b>`,perDiff:`${C}<b>${b.n}/khác</b>`,
      pay:`${C}<b>−${b.n}</b>`,eqMap:`<b>=</b>${MP}`,neFlip:`<b>≠</b><u>lật</u>`,eqNew:`<b>=</b><u>+thẻ</u>`,endEq:`<b>=</b>${C}<b>${b.n}</b>`,endNe:`<b>≠</b>${C}<b>${b.n}</b>`};
    return `<span class="tsm-b${b.k==='pay'?' pay':''}${b.k==='endEq'||b.k==='endNe'?' end':''}">${m[b.k]||''}</span>`; }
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

  const CSS=`
  #tb-box .tsm{margin:6px 0 4px}#tb-box .tsm-lb{font-weight:700;margin:10px 0 6px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
  #tb-box .tsm-lb small{font-weight:400;opacity:.75;font-size:13px;text-align:right}
  #tb-box .tsm-seg{display:grid;grid-template-columns:1.6fr repeat(5,1fr);gap:6px}
  #tb-box .tsm-seg button,#tb-box .tsm-act button,#tb-box .tsm-goal button{min-height:42px;border-radius:12px;border:2px solid #d9c7a3;background:#fffaf0;color:#3b2a12;font:inherit;font-weight:700;cursor:pointer;padding:4px 6px}
  #tb-box .tsm-seg button.on,#tb-box .tsm-goal button.on{background:#ff8a1e;border-color:#d96a00;color:#fff}
  #tb-box .tsm-act{display:grid;grid-template-columns:2fr 1.4fr 1fr 1fr;gap:6px;margin-top:8px}
  #tb-box .tsm-act .rnd{background:linear-gradient(180deg,#ffb347,#ff8a1e);border-color:#d96a00;color:#fff}
  #tb-box .tsm-goal{display:grid;grid-template-columns:1.8fr repeat(5,1fr);gap:6px}
  #tb-box .tsm-name{text-align:center;font-weight:700;margin:8px 0 4px}
  #tb-box .tsm-map{position:relative;border-radius:16px;padding:8px;background:#3ea3cf center/cover no-repeat;border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.18);max-width:420px;margin:0 auto}
  #tb-box .tsm-map.bg-A{background-image:url(${AS}bg_A.jpg?v=2)}#tb-box .tsm-map.bg-B{background-image:url(${AS}bg_B.jpg?v=2)}#tb-box .tsm-map.bg-C{background-image:url(${AS}bg_C.jpg?v=1)}#tb-box .tsm-map.bg-D{background-image:url(${AS}bg_D.jpg?v=1)}#tb-box .tsm-map.bg-E{background-image:url(${AS}bg_E.jpg?v=1)}
  #tb-box .tsm-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
  #tb-box .tsm-c{aspect-ratio:1.25;border-radius:9px;min-width:0}
  #tb-box .tsm-c.sl{background:rgba(255,255,255,.55);border:2px dashed rgba(255,255,255,.95)}
  #tb-box .tsm-c.bh{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.95);border:2px solid #ffc93c;padding:0;font:inherit;color:#1d2a4a;cursor:pointer}
  #tb-box .tsm-c.bh.on{box-shadow:0 0 0 3px #ff8a1e}
  #tb-box .tsm-b{display:flex;align-items:center;justify-content:center;gap:1px;font-size:13px;line-height:1;white-space:nowrap}
  #tb-box .tsm-b img{width:17px;height:17px}#tb-box .tsm-b u{text-decoration:none;font-size:11px}#tb-box .tsm-b i{font-style:normal;opacity:.7}
  #tb-box .tsm-b.pay b{color:#c62828}#tb-box .tsm-b.end{border-bottom:2px solid #ffc93c}
  #tb-box .tsm-tip{font-size:14px;margin:6px 0 0;text-align:center}
  #tb-box .tsm-note{font-size:13.5px;opacity:.85;margin:6px 0 0;line-height:1.4}
  #tb-box .tsm-ro{font-size:13px;opacity:.75;text-align:center;margin:4px 0 0}
  @media(max-width:420px){#tb-box .tsm-seg{grid-template-columns:repeat(3,1fr)}#tb-box .tsm-seg button:first-child{grid-column:span 3}
    #tb-box .tsm-goal{grid-template-columns:repeat(5,1fr)}#tb-box .tsm-goal button:first-child{grid-column:span 5}
    #tb-box .tsm-act{grid-template-columns:1fr 1fr}#tb-box .tsm-b{font-size:11.5px}#tb-box .tsm-b img{width:14px;height:14px}}`;
  function css(){ if(document.getElementById('tsm-css')) return; const s=document.createElement('style'); s.id='tsm-css'; s.textContent=CSS; document.head.appendChild(s); }

  function html(){ css(); const v=load(), bd=v.bd, cur=bd.rand?'R':(bd.key||'');
    return `<div class="tsm"><div class="tsm-lb">Bản đồ<small>Bấm Xáo map đến khi ưng</small></div>
      <div class="tsm-seg">${[['R','🎲 Ngẫu nhiên'],['A','A'],['B','B'],['C','C'],['D','D'],['E','E']].map(([k,t])=>`<button type="button" data-tsk="${k}" class="${cur===k?'on':''}">${t}</button>`).join('')}</div>
      <div class="tsm-name">${title(bd)}</div>${preview(bd,true)}
      <div class="tsm-act"><button type="button" class="rnd" data-tsa="new">🎲 Xáo map khác</button><button type="button" data-tsa="flip">⇆ Xoay map</button><button type="button" data-tsa="l" aria-label="Dời các cột sang trái">◀ Dời</button><button type="button" data-tsa="r" aria-label="Dời các cột sang phải">Dời ▶</button></div>
      <div class="tsm-lb">Điểm thắng</div>
      <div class="tsm-goal">${GOALS.map(g=>`<button type="button" data-tsg="${g}" class="${v.goal===g?'on':''}">${g?g:'Luật gốc'}</button>`).join('')}</div>
      <p class="tsm-note">${goalTxt(v.goal)}</p></div>`; }
  function bind(box,n,redraw){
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
    return `<div class="tsm"><div class="tsm-lb">Map chủ phòng đang chọn<small>${g?'Thắng: '+g+' xu':'Luật gốc'}</small></div><div class="tsm-name">${title(d.bd)}</div>${preview(d.bd,false)}<p class="tsm-note">${goalTxt(g)}</p></div>`; }
  return {get,html,bind,share,view};
})();
