/* ===================== THUNG LŨNG HÒA SẮC — GIAO DIỆN (bản 2) ===================== */
const TLUI=(()=>{
  const A=TLART, $=s=>document.querySelector(s);
  let api=null, root=null, selT=0, selH=null, lastKey='', lastFx=0, fresh=null, viewP=null;
  /* ----- bàn chơi 3D (three3d.js). Máy không chạy được WebGL hoặc người chơi tắt thì dùng bản vẽ 2D như cũ ----- */
  let host3d=null, v3d=null, want3d=null, q3d=null, lastSync='';
  const LS=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } };
  const LSet=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  const wideScreen=()=>{ try{ return window.matchMedia('(min-width:1000px)').matches; }catch(e){ return (window.innerWidth||0)>=1000; } };
  let lastWide=null;
  try{ window.addEventListener('resize',()=>{ const w=wideScreen(); if(lastWide!==null&&w!==lastWide){ const S=window.__TS; if(S&&api) render(S,api.me(),api); } lastWide=w; }); }catch(e){}
  function on3d(){ if(want3d==null) want3d = LS('tl-3d','1')==='1'; return want3d && !!window.TL3D; }
  function qual(){ if(q3d==null) q3d = LS('tl-3dq', (navigator.deviceMemory&&navigator.deviceMemory<=4)||/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'med' : 'high'); return q3d; }
  function ensure3d(){
    if(!window.TL3D) return null;
    if(!host3d){ host3d=document.createElement('div'); host3d.className='bd3'; }
    if(!v3d){
      try{
        v3d = window.TL3D.create(host3d, { quality: qual(),
          animalKey: id => (TL_ANIMALS[id]||{}).k, whisperKey: id => (TL_WHISPERS[id]||{}).k });
        v3d.onPick = k => { const S=window.__TS; if(S&&api) hexTap(S, api.me(), k); };
      }catch(e){ console.warn('Bàn 3D lỗi, chuyển về bản 2D:', e); want3d=false; v3d=null; }
    }
    return v3d;
  }
  function kill3d(){ if(v3d){ try{ v3d.dispose(); }catch(e){} v3d=null; } if(host3d&&host3d.parentNode) host3d.parentNode.removeChild(host3d); host3d=null; lastSync=''; }
  window.addEventListener('tl3d-ready', ()=>{ const S=window.__TS; if(S&&api&&on3d()) render(S,api.me(),api); });

  const SCN=[['cay','Cây'],['nui','Núi'],['dong','Đồng'],['nha','Nhà'],['nuoc','Sông'],['vat','Con vật'],['thi','Thì thầm'],['den','Đền thánh']];
  function hint(S,ME,my,P){
    if(S.phase==='over') return S.seats[S.winner].name+' thắng!';
    if(!my) return 'Đang chờ <b>'+S.seats[S.turn].name+'</b> đi…';
    if(!S.took) return '<b>Lượt của bạn.</b> Chọn 1 ô ở <b>bàn giữa</b> để lấy 3 mảnh đất';
    if(S.tray.length) return 'Chạm 1 mảnh đất bên dưới, rồi chạm <b>ô sáng</b> trên bảng để đặt';
    if(selH!=null) return 'Chạm <b>ô sáng</b> để thả con vật';
    return 'Có thể nhận 1 thẻ, thả con vật vào ô đúng mẫu. Xong bấm <b>Kết thúc lượt</b>'; }
  function hlFor(S,P,my){ const hl={}; if(!my||!P) return hl;
    if(S.took&&S.tray.length){ TL.legal(S,P,S.tray[selT]).forEach(k=>hl[k]=1); return hl; }
    const list=selH!=null?[selH]:P.hand.map((_,i)=>i); list.forEach(i=>{ TL.spotsFor(P,i).forEach(k=>hl[k]=1); TL.sanctFor(P,i).forEach(k=>hl[k]=1); }); return hl; }
  function render(S,ME,API){
    api=API; if(!root){ document.getElementById('tb-game').innerHTML='<div class="thl" id="thl"></div>'; root=$('#thl'); root.addEventListener('click',onClick); }
    window.__TS=S; const my=S.phase==='play'&&S.turn===ME, P=ME>=0?S.P[ME]:null, esc=API.esc;
    const key=S.turns+':'+S.turn; if(key!==lastKey){ lastKey=key; selT=0; selH=null; }
    if(selT>=S.tray.length) selT=Math.max(0,S.tray.length-1); if(selH!=null&&(!P||!P.hand[selH])) selH=null;
    if(S.fx&&S.fx.n!==lastFx){ lastFx=S.fx.n; fresh=(S.fx.t==='place'||S.fx.t==='cube')&&S.fx.seat===ME?S.fx.hex:null; try{ if(typeof SFX!=='undefined'){ const t=S.fx.t; if(t==='take') SFX.clack(2); else if(t==='place') SFX.stone(); else if(t==='cube'){ SFX.tone(660,.12,{type:'triangle',vol:.18}); SFX.tone(990,.18,{type:'triangle',vol:.14,at:.09}); } else SFX.draw(); } }catch(e){} }
    const sc=S.P.map(p=>TL.score(p,S.opt)), hl=hlFor(S,P,my);
    const use3=on3d();
    /* Chỉ dời bảng thẻ con vật sang cột phải trên màn hình RỘNG (máy tính).
       Trên điện thoại giữ nguyên chỗ cũ như bản 2D, nếu không trang sẽ dài gấp đôi. */
    const wide3 = use3 && wideScreen();
    let h=`<div class="tl-top"><div class="pls">${S.seats.map((p,i)=>`<div class="pl ${S.turn===i&&S.phase==='play'?'turn':''} ${i===ME?'me':''}" data-view="${i}"><i style="background:${p.color||'#888'}"></i><b>${Table.API.chip(i,'s')}${esc(i===ME?'Bạn':p.name)}</b><span>${sc[i].total}</span></div>`).join('')}</div>
      <div class="lg"><span class="md">${S.opt.name}${S.last?' · <b>Vòng cuối</b>':''}</span>${esc(S.log[0]||'')}</div></div><div class="tl-main">`;
    // ---- cột trái: bàn giữa, thẻ, đền thánh ----
    h+=`<aside class="tl-mk"><div class="pn mkt"><h4>Bàn giữa <small>túi còn ${S.bag.length}</small></h4><div class="wells">${S.slots.map((sl,i)=>`<button class="wl ${my&&!S.took&&sl.length?'go':''}" data-slot="${i}" ${my&&!S.took&&sl.length?'':'disabled'}>${sl.length?A.well(sl,86):'<span class="em">trống</span>'}</button>`).join('')}</div></div>
      `;
    const rivHTML=`<div class="pn riv"><h4>Thẻ con vật <small>còn ${S.deck.length}</small></h4><div class="cards">${S.river.map((cd,i)=>{ const can=my&&TL.canCard(S,P); return A.card(cd,{cls:can?'can take':'',attr:can?`data-card="${i}" role="button" tabindex="0"`:'',foot:can?'<b class="tk">Nhận thẻ này</b>':''}); }).join('')}</div></div>`;
    if(!wide3) h+=rivHTML;
    h+=`</aside>`;
    // ---- giữa: bảng của tôi ----
    if(P){ h+=`<section class="tl-me ${my?'turn':''}"><div class="hint">${hint(S,ME,my,P)}</div>${use3?`<div class="bd bd3w" id="tl-bd3"><div class="c3"><button class="t3" data-cam="r" title="Về góc nhìn mặc định">⟲ Góc mặc định</button><button class="t3" data-cam="t" title="Nhìn thẳng từ trên xuống để đếm tầng">⤓ Nhìn từ trên</button><button class="t3" data-cam="q" title="Chất lượng đồ hoạ">◐ ${{low:'Thấp',med:'Vừa',high:'Cao'}[qual()]}</button><button class="t3" data-cam="2" title="Chuyển về bàn phẳng 2D">▦ Bàn 2D</button></div></div>`
      :`<div class="bd">${A.boardSvg(P,{s:46,hl,fresh})}${window.TL3D?'<div class="c3 c3b"><button class="t3" data-cam="3" title="Chuyển sang bàn 3D">⛰ Bàn 3D</button></div>':''}</div>`}`;
      if(my&&S.took&&S.tray.length) h+=`<div class="tray"><span class="lb">Đặt hết 3 mảnh:</span>${S.tray.map((c,i)=>`<button class="tr ${i===selT?'on':''}" data-tray="${i}">${A.tok(c,60)}<small>${TL_CN[c]}</small></button>`).join('')}</div>`;
      if(my) h+=`<div class="acts">${S.took&&!S.tray.length?`<button class="tb pri big" data-end="1">Kết thúc lượt</button>`:`<button class="tb dis big" disabled>${S.took?'Đặt hết mảnh đất trước':'Lấy mảnh đất trước'}</button>`}</div>`;
      h+=`<div class="brk">${SCN.filter(([k])=>(k!=='thi'||S.opt.w)&&(k!=='den'||S.opt.s)).map(([k,n])=>`<span><small>${n}</small><b>${sc[ME][k]}</b></span>`).join('')}<span class="tt"><small>Tổng</small><b>${sc[ME].total}</b></span></div></section>`; }
    // ---- cột phải: thẻ đang giữ + đối thủ ----
    h+=`<aside class="tl-side">`;
    if(wide3) h+=rivHTML;
    if(S.opt.s) h+=`<div class="pn sts"><h4>Đền thánh <small>xây chồng đất đặc biệt</small></h4><div class="tiles">${S.svis.map((id,i)=>{ const can=my&&TL.canTile(S,P); return A.tile(id,{foot:can?`<button class="tb gold" data-tile="${i}">Nhận</button>`:''}); }).join('')||'<span class="em">hết</span>'}</div></div>`;
    if(P){ h+=`<div class="pn hand"><h4>Thẻ của bạn <small>${TL.handCount(P)}/4</small></h4><div class="cards">${P.hand.length?P.hand.map((hd,i)=>{
        if(hd.kind==='s') return A.tile(hd.id,{cls:'mine',foot:`<small class="sx">${hd.at?'Đang xây…':'Chưa bắt đầu'}</small>`});
        const can=my&&(TL.spotsFor(P,i).length||TL.sanctFor(P,i).length); return A.card(hd,{cls:(can?'can ':'')+(selH===i?'sel':''),attr:`data-hand="${i}"`}); }).join(''):'<span class="em">Chưa có thẻ — mỗi lượt được nhận 1 thẻ con vật</span>'}</div>
        ${P.done.length?`<div class="done"><small>Đã xong:</small>${P.done.map(d=>`<span>${d.kind==='s'?TL_SANCTS[d.id].name:TL.cardOf(d).name}${d.kind==='a'?' +'+TL_ANIMALS[d.id].s[d.n-1]:''}</span>`).join('')}</div>`:''}</div>`; }
    h+=`<div class="pn opps"><h4>Người chơi khác</h4>${S.seats.map((p,i)=>i===ME?'':`<div class="op ${S.turn===i&&S.phase==='play'?'turn':''}" data-view="${i}"><div class="oh"><i style="background:${p.color||'#888'}"></i><b>${Table.API.chip(i,'s')}${esc(p.name)}</b><span>${sc[i].total} điểm</span></div>${A.boardSvg(S.P[i],{s:17,mini:1})}<div class="oc">${S.P[i].hand.map(hd=>`<em>${hd.kind==='s'?'Đền':TL.cardOf(hd).name}${hd.kind!=='s'?' '+hd.n+'/'+TL.need(hd):''}</em>`).join('')}</div></div>`).join('')}</div></aside></div>`;
    // ---- kết thúc ----
    if(S.phase==='over'){ const rows=S.seats.map((p,i)=>({p,i,s:sc[i]})).sort((a,b)=>b.s.total-a.s.total);
      h+=`<div class="tl-res"><div class="rp"><h3>${esc(S.seats[S.winner].name)} thắng!</h3><table><tr><th></th>${rows.map(r=>`<th>${esc(r.p.name)}</th>`).join('')}</tr>${SCN.filter(([k])=>(k!=='thi'||S.opt.w)&&(k!=='den'||S.opt.s)).map(([k,n])=>`<tr><td>${n}</td>${rows.map(r=>`<td>${r.s[k]}</td>`).join('')}</tr>`).join('')}<tr class="tt"><td>Tổng</td>${rows.map(r=>`<td>${r.s.total}</td>`).join('')}</tr></table>${API.mode()!=='client'?'<button class="tb pri big" data-again="1">Chơi ván mới</button>':'<p class="em">Chờ chủ phòng bắt đầu ván mới…</p>'}</div></div>`; }
    if(viewP!=null&&S.P[viewP]&&viewP!==ME) h+=`<div class="tl-view" data-close="1"><div class="vp"><h3>Thung lũng của ${esc(S.seats[viewP].name)} · ${sc[viewP].total} điểm</h3>${A.boardSvg(S.P[viewP],{s:40})}<div class="cards">${S.P[viewP].hand.map(hd=>hd.kind==='s'?A.tile(hd.id,{}):A.card(hd,{})).join('')}</div><button class="tb" data-close="1">Đóng</button></div></div>`;
    root.className='thl'+(use3?' tl3':'')+(wide3?' tl3w':''); root.innerHTML=h; fresh=null;
    /* canvas 3D phải được GIỮ LẠI, chỉ chuyển chỗ — dựng lại sẽ mất ngữ cảnh WebGL và gây giật */
    if(use3&&P){ const box=$('#tl-bd3'), v=ensure3d();
      if(box&&v&&host3d){ box.insertBefore(host3d, box.firstChild);
        const layout=Object.keys(P.board).join('|');
        if(lastSync!==layout){ lastSync=layout; v.setBoard(Object.keys(P.board), P.dry||[]); }
        v.sync(P.board, hl);
        const t=(my&&S.took&&S.tray.length)?S.tray[selT]:null; v.preview(null,null);
        v.resize(); window.__V3=v;
      } else if(box&&!v){ want3d=false; render(S,ME,API); return; }
    } else if(!use3) kill3d();
  }
  function onClick(e){ const S=window.__TS; if(!S||!api) return; const ME=api.me(), my=S.phase==='play'&&S.turn===ME, P=S.P[ME]; let el;
    let c3;
    if((c3=e.target.closest('[data-cam]'))){ const v=c3.dataset.cam;
      if(v==='r'&&v3d) v3d.resetCamera();
      else if(v==='t'&&v3d) v3d.topView();
      else if(v==='q'){ const o=['low','med','high'], i=(o.indexOf(qual())+1)%3; q3d=o[i]; LSet('tl-3dq',q3d); if(v3d) v3d.setQuality(q3d); lastSync=''; render(S,ME,api); }
      else if(v==='2'){ want3d=false; LSet('tl-3d','0'); kill3d(); render(S,ME,api); }
      else if(v==='3'){ want3d=true; LSet('tl-3d','1'); render(S,ME,api); }
      return; }
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-close]')&&(e.target.closest('.vp')==null||e.target.closest('button'))){ viewP=null; render(S,ME,api); return; }
    if((el=e.target.closest('[data-view]'))){ const i=+el.dataset.view; if(i!==ME){ viewP=i; render(S,ME,api); } return; }
    if(!my) return;
    if((el=e.target.closest('[data-slot]'))){ api.act({t:'take',slot:+el.dataset.slot}); return; }
    if((el=e.target.closest('[data-card]'))){ api.act({t:'card',i:+el.dataset.card}); return; }
    if((el=e.target.closest('[data-tile]'))){ api.act({t:'tile',i:+el.dataset.tile}); return; }
    if(e.target.closest('[data-end]')){ api.act({t:'end'}); return; }
    if((el=e.target.closest('[data-tray]'))){ selT=+el.dataset.tray; render(S,ME,api); return; }
    if((el=e.target.closest('[data-hand]'))){ const i=+el.dataset.hand; if(!TL.spotsFor(P,i).length&&!TL.sanctFor(P,i).length){ api.toast('Bảng chưa có chỗ đúng mẫu cho thẻ này'); return; } selH=selH===i?null:i; render(S,ME,api); return; }
    if((el=e.target.closest('.tl-me [data-hex]'))){ hexTap(S,ME,el.dataset.hex); return; } }
  /* chạm một ô trên bảng của mình — dùng chung cho bản 2D và bản 3D */
  function hexTap(S,ME,k){ if(!S||!api) return; const my=S.phase==='play'&&S.turn===ME, P=S.P[ME]; if(!my||!P) return;
    {
      if(S.took&&S.tray.length){ if(TL.placeRule(S,P,k,S.tray[selT])) api.act({t:'place',i:selT,hex:k}); else api.toast('Không đặt '+TL_CN[S.tray[selT]]+' vào ô này được'); return; }
      const list=selH!=null?[selH]:P.hand.map((_,i)=>i); const opts=[];
      list.forEach(i=>{ if(TL.spotsFor(P,i).indexOf(k)>=0) opts.push({t:'cube',h:i,hex:k}); if(TL.sanctFor(P,i).indexOf(k)>=0) opts.push({t:'scube',h:i,hex:k}); });
      if(opts.length===1){ api.act(opts[0]); selH=null; } else if(opts.length>1) api.toast('Chạm thẻ con vật muốn thả trước'); else if(!S.took) api.toast('Lấy mảnh đất ở bàn giữa trước'); return; } }
  return {render,tickView(){}};
})();

/* ========== TIẾNG +ĐIỂM KHI LÊN ĐIỂM (score-up dùng chung) ========== */
(function(){
  if(typeof TLUI==='undefined'||!TLUI.render) return;
  var last=null;
  function getScore(S,ME){ if(ME==null||ME<0||!S||!S.P||!S.P[ME]) return null; try{ var v=TL.score(S.P[ME],S.opt); return (typeof v==='number'&&isFinite(v))?v:null; }catch(e){ return null; } }
  function watch(S,ME){ var v=getScore(S,ME); if(v==null) return;
    if(last==null){ last=v; return; }
    if(v>last){ try{ if(typeof SFX!=='undefined'&&SFX.score&&SFX.ok&&SFX.ok()) SFX.score({vol:.8}); }catch(e){} }
    last=v; }
  var r=TLUI.render; TLUI.render=function(S,ME,api){ try{watch(S,ME);}catch(e){} return r.apply(this,arguments); };
})();
