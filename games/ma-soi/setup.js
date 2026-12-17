/* ===================== MA SÓI — chủ phòng chọn vai trong ván (gợi ý theo số người) ===================== */
const WWSET=(()=>{
  const KEY='ms-vai-v1';
  /* Bộ vai gợi ý theo số người (Dân Làng tự thêm cho đủ) */
  const SUG={
    5:['wolf','seer','guard'],
    6:['wolf','seer','guard','witch'],
    7:['wolf','wolf','seer','guard','witch'],
    8:['wolf','wolf','seer','guard','witch','hunter'],
    9:['wolf','wolf','seer','guard','witch','hunter','cupid'],
    10:['wolf','wolf','wolfcub','seer','guard','witch','hunter','cupid'],
    11:['wolf','wolf','wolfcub','seer','guard','witch','hunter','cupid','idiot'],
    12:['wolf','wolf','wolfcub','seer','guard','witch','hunter','cupid','idiot','lycan']
  };
  const WOLF=['wolf','wolfcub','wolfwitch','minion'];
  const VIL=['seer','apprentice','guard','witch','hunter','cupid','prince','idiot','mayor','lycan','cursed','priest','oldwoman','siblings','tough'];
  const SOLO=['tanner'];
  /* Vai hay dùng hiện sẵn; các vai còn lại nằm trong mục Thêm vai khác */
  const BASIC=['wolf','wolfcub','seer','guard','witch','hunter','cupid','idiot'];
  let more=null, last='';
  const sug=n=>(SUG[Math.max(5,Math.min(12,n))]||SUG[12]).slice();
  const cnt=L=>{ const c={}; L.forEach(r=>c[r]=(c[r]||0)+1); return c; };
  const load=()=>{ try{ const v=JSON.parse(localStorage.getItem(KEY)||'null'); if(v&&v.mode) return v; }catch(e){} return {mode:'sug',pick:null,gm:false,talk:0}; };
  const TALK=[[0,'Tự động'],[60,'1 phút'],[120,'2 phút'],[180,'3 phút'],[300,'5 phút']];
  /* Quản trò (máy hay người) và thời gian bàn luận ban ngày */
  function opts(){ const v=load(); return {gm:!!v.gm,talk:+v.talk||0}; }
  const players=n=>n-(load().gm&&n>=6?1:0);
  const save=v=>{ try{ localStorage.setItem(KEY,JSON.stringify(v)); }catch(e){} };
  const maxOf=(r,n)=>r==='wolf'?Math.max(1,Math.floor((n-1)/2)):r==='siblings'?2:1;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* Danh sách vai đem vào ván, hoặc null để chia ngẫu nhiên như cũ */
  function list(n){ const v=load(); if(v.mode==='rand') return null;
    if(v.mode==='pick'&&v.pick){ const L=[]; Object.keys(v.pick).forEach(r=>{ if(WW.RN[r]&&r!=='vill') for(let k=0;k<Math.min(v.pick[r],maxOf(r,n));k++) L.push(r); }); return L; }
    return sug(n); }

  function check(n,L){ const c=cnt(L), bite=(c.wolf||0)+(c.wolfcub||0), wolfTeam=L.filter(r=>WOLF.includes(r)).length, out=[];
    if(!bite) out.push('Cần ít nhất 1 Ma Sói hoặc Sói Con.');
    if(L.length>n) out.push('Nhiều vai hơn số người '+(L.length-n)+' vai. Bỏ bớt, nếu không ván sẽ tự bỏ các vai cuối.');
    else if(wolfTeam*2>=n) out.push('Phe Sói đông quá, dân làng khó thắng.');
    return out; }

  const CSS=`
  #tb-box .msv-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:10px}
  #tb-box .msv-seg button{height:40px;border-radius:12px;border:1.5px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font-weight:800;font-size:14px;cursor:pointer;padding:0 6px;white-space:nowrap}
  #tb-box .msv-seg button.on{background:linear-gradient(var(--th-acc,#ffd77a),var(--th-acc2,#f0a53a));color:var(--th-on,#3a1a08);border-color:transparent}
  #tb-box .msv-seg.two{grid-template-columns:1fr 1fr}
  #tb-box .msv-seg.five{grid-template-columns:repeat(5,1fr);gap:5px}
  #tb-box .msv-seg.five button{font-size:13px;padding:0 2px}
  #tb-box .msv-sum{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13.5px;color:rgba(255,255,255,.85);margin:2px 0 8px}
  #tb-box .msv-sum b{color:#ffd77a}
  #tb-box .msv-warn{font-size:13px;color:#ffb4a8;margin:0 0 8px;line-height:1.4}
  #tb-box .msv-note{font-size:13px;color:rgba(255,255,255,.7);margin:6px 0 0;line-height:1.4}
  #tb-box .msv-g{font-size:12.5px;font-weight:800;letter-spacing:.02em;margin:10px 0 6px;color:var(--t1)}
  #tb-box .msv-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:6px}
  #tb-box .msv-r{display:grid;grid-template-columns:36px 1fr;grid-template-areas:'i n' 'i q';align-items:center;column-gap:7px;row-gap:3px;padding:6px 7px 6px 6px;border-radius:12px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12);min-width:0}
  #tb-box .msv-r.on{border-color:var(--t1);background:linear-gradient(135deg,color-mix(in srgb,var(--t1) 35%,transparent),rgba(0,0,0,.15))}
  #tb-box .msv-r img{grid-area:i;width:36px;height:36px;border-radius:50%;object-fit:cover;flex:none;border:2px solid var(--t1)}
  #tb-box .msv-r .nm{grid-area:n;min-width:0;font-size:13px;font-weight:700;line-height:1.2;color:#fff;overflow-wrap:anywhere}
  #tb-box .msv-r:not(:has(.msv-q,.msv-x)) .nm{grid-row:1/3}
  #tb-box .msv-r .nm small{display:block;font-weight:600;font-size:11.5px;color:rgba(255,255,255,.7)}
  #tb-box .msv-q{grid-area:q;display:flex;align-items:center;gap:4px}
  #tb-box .msv-q button{width:26px;height:26px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font-weight:900;font-size:16px;line-height:1;padding:0;cursor:pointer}
  #tb-box .msv-q button:disabled{opacity:.3;cursor:default}
  #tb-box .msv-q i{min-width:16px;text-align:center;font-style:normal;font-weight:900;color:#ffd77a;font-size:14px}
  #tb-box .msv-x{grid-area:q;font-weight:900;color:#ffd77a;font-size:14px}
  #tb-box .msv-r.pk{cursor:pointer;grid-template-columns:44px 1fr;min-height:58px;padding:7px 8px;position:relative;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .12s,background .15s}
  #tb-box .msv-r.pk:active{transform:scale(.96)}
  #tb-box .msv-r.pk img{width:44px;height:44px;opacity:.55;filter:grayscale(.6)}
  #tb-box .msv-r.pk.on img{opacity:1;filter:none}
  #tb-box .msv-r.pk .nm{font-size:14px}
  #tb-box .msv-r.pk .nm small{font-size:11.5px}
  #tb-box .msv-ck{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:#2fae5a;color:#fff;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 5px #0008}
  #tb-box .msv-r.pk .msv-q button{width:32px;height:30px;font-size:18px;border-radius:9px}
  #tb-box .msv-r.pk .msv-q i{min-width:20px;font-size:16px}
  #tb-box .msv-info{margin:8px 0 2px;padding:9px 11px;border-radius:12px;background:rgba(0,0,0,.25);border-left:4px solid var(--t1,#ffd77a);font-size:13.5px;line-height:1.45;color:rgba(255,255,255,.9)}
  #tb-box .msv-info b{color:#ffd77a}
  #tb-box .msv-btns{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}
  #tb-box .msv-btns button,#tb-box .msv-more{height:40px;border-radius:12px;border:1.5px dashed rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;padding:0 8px}
  #tb-box .msv-more{width:100%;margin-top:10px;border-style:solid;border-color:rgba(255,215,122,.5);color:#ffd77a}
  #tb-box .msv-btns button:disabled{opacity:.35;cursor:default}`;
  function css(){ if(document.getElementById('msv-css')) return; const s=document.createElement('style'); s.id='msv-css'; s.textContent=CSS; document.head.appendChild(s); }

  function html(n0){ css(); const v=load(), n=players(n0), mode=v.mode, L=mode==='rand'?[]:list(n), c=cnt(L), vill=Math.max(0,n-L.length);
    const TEAM=WWART.TEAM, wolves=L.filter(r=>WOLF.includes(r)).length;
    const row=(r,team)=>{ const k=c[r]||0, col=TEAM[team][0], nm=WW.RN[r];
      if(mode!=='pick'){ if(!k) return '';
        return `<div class="msv-r on" style="--t1:${col}" title="${esc(WWART.DESC[r]||'')}"><img src="assets/roles/${r}.webp?v=5" alt="" draggable="false" loading="lazy"><div class="nm">${nm}</div>${k>1?`<span class="msv-x">×${k}</span>`:''}</div>`; }
      const multi=maxOf(r,n)>1&&r!=='siblings';
      const q=multi?`<div class="msv-q"><button type="button" data-msv="${r}" data-d="-1" ${k?'':'disabled'} aria-label="Bớt ${nm}">−</button><i>${k}</i><button type="button" data-msv="${r}" data-d="1" ${k>=maxOf(r,n)?'disabled':''} aria-label="Thêm ${nm}">+</button></div>`:'';
      const sub=r==='siblings'?'<small>2 người</small>':(!multi?`<small>${k?'Bấm để bỏ':'Bấm để thêm'}</small>`:'');
      return `<div class="msv-r pk ${k?'on':''}" style="--t1:${col}" role="button" tabindex="0" aria-pressed="${!!k}" data-msvc="${r}"><img src="assets/roles/${r}.webp?v=5" alt="" draggable="false" loading="lazy"><div class="nm">${nm}${sub}</div>${q}${k&&!multi?'<span class="msv-ck">✓</span>':''}</div>`; };
    const grp=(title,team,arr)=>{ const rows=arr.map(r=>row(r,team)).join(''); return rows?`<div class="msv-g" style="--t1:${TEAM[team][0]}">${title}</div><div class="msv-l">${rows}</div>`:''; };
    const vRow=vill?`<div class="msv-r on" style="--t1:${TEAM.village[0]}" title="${esc(WWART.DESC.vill)}"><img src="assets/roles/vill.webp?v=5" alt="" draggable="false" loading="lazy"><div class="nm">Dân Làng<small>tự thêm cho đủ</small></div><span class="msv-x">×${vill}</span></div>`:'';
    const warn=mode==='rand'?[]:check(n,L);
    let body;
    if(mode==='rand') body=`<p class="msv-note">Mỗi ván bốc ngẫu nhiên vai đặc biệt theo số người. Không ai biết trước trong ván có vai gì.</p>`;
    else { const sum=`<div class="msv-sum"><span>Ván <b>${n}</b> người</span><span>Phe Sói <b>${wolves}</b></span><span>Vai đặc biệt <b>${L.length-wolves}</b></span><span>Dân Làng <b>${vill}</b></span></div>`+(warn.length?`<p class="msv-warn">${warn.join(' ')}</p>`:'');
      const vBox=vRow?`<div class="msv-l" style="margin-top:6px">${vRow}</div>`:'';
      if(mode==='sug') body=sum+grp('Phe Ma Sói','wolf',WOLF)+grp('Phe Dân Làng','village',VIL)+vBox+grp('Phe riêng','tanner',SOLO)
        +`<p class="msv-note">Đây là bộ vai gợi ý cho ${n} người, đã cân hai phe.</p><div class="msv-btns" style="grid-template-columns:1fr"><button type="button" data-msvm="pick">✎ Sửa bộ vai này</button></div>`;
      else { const isB=r=>BASIC.includes(r), extra=[...WOLF,...VIL,...SOLO].filter(r=>!isB(r)), extraOn=extra.filter(r=>c[r]).length, open=more||extraOn>0&&more!==false;
        const lr=last&&WW.RN[last]?last:'', lt=lr?WW.teamOf(lr):'';
        body=sum+`<p class="msv-note" style="margin:0 0 4px">Bấm vào thẻ vai để thêm hoặc bỏ. Vai đã chọn có dấu ✓.</p>`
          +(lr?`<div class="msv-info" style="--t1:${TEAM[lt]?TEAM[lt][0]:'#ffd77a'}"><b>${WW.RN[lr]}:</b> ${esc(WWART.DESC[lr]||'')}</div>`:'')
          +grp('Phe Ma Sói','wolf',WOLF.filter(isB))+grp('Phe Dân Làng','village',VIL.filter(isB))+vBox
          +`<button type="button" class="msv-more" data-msvx="1">${open?'▲ Ẩn bớt vai khác':'▼ Thêm vai khác ('+extra.length+' vai)'}${!open&&extraOn?' · đang chọn '+extraOn:''}</button>`
          +(open?grp('Phe Ma Sói','wolf',WOLF.filter(r=>!isB(r)))+grp('Phe Dân Làng','village',VIL.filter(r=>!isB(r)))+grp('Phe riêng','tanner',SOLO):'')
          +`<div class="msv-btns"><button type="button" data-msvr="sug">↺ Dùng bộ gợi ý</button><button type="button" data-msvr="clr">✕ Bỏ hết vai</button></div>`; } }
    const gmSec=`<div class="br-sec msv-gm"><div class="br-lb">Quản trò<small>người dẫn ván</small></div>
      <div class="msv-seg two" role="radiogroup" aria-label="Ai làm quản trò">${[[0,'Máy làm quản trò'],[1,'Bạn làm quản trò']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${!!v.gm===!!k}" class="${!!v.gm===!!k?'on':''}" data-msvg="${k}">${t}</button>`).join('')}</div>
      <p class="msv-note">${v.gm?(n0>=6?'Bạn không nhận vai. Bạn thấy vai của mọi người, đọc lời dẫn và tự bấm Tiếp để chuyển từng bước. Ván có '+n+' người chơi.':'Cần ít nhất 6 người (5 người chơi và bạn làm quản trò). Chưa đủ người thì máy sẽ làm quản trò.'):'Máy tự gọi từng vai ban đêm, tự đếm giờ và chuyển sang ngày, bỏ phiếu.'}</p></div>
      <div class="br-sec msv-tk"><div class="br-lb">Thời gian bàn luận ban ngày</div>
      <div class="msv-seg five" role="radiogroup" aria-label="Thời gian bàn luận">${TALK.map(([k,t])=>`<button type="button" role="radio" aria-checked="${(+v.talk||0)===k}" class="${(+v.talk||0)===k?'on':''}" data-msvt="${k}">${t}</button>`).join('')}</div>
      <p class="msv-note">${(+v.talk||0)?'Hết giờ là cả làng chuyển sang bỏ phiếu.':'Tự động: càng đông người càng được bàn lâu hơn, tối đa 2 phút rưỡi.'}${v.gm?' Khi bạn làm quản trò, hết giờ thì bạn bấm Tiếp để bỏ phiếu.':''}</p></div>`;
    return gmSec+`<div class="br-sec msv" id="msv"><div class="br-lb">Vai trong ván<small>chủ phòng chọn</small></div>
      <div class="msv-seg" role="radiogroup" aria-label="Cách chọn vai">${[['sug','Gợi ý'],['pick','Tự chọn'],['rand','Ngẫu nhiên']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${mode===k}" class="${mode===k?'on':''}" data-msvm="${k}">${t}</button>`).join('')}</div>${body}</div>`; }

  /* Vẽ lại mà giữ nguyên chỗ đang cuộn, để bấm vai ở dưới không bị nhảy lên đầu */
  const keep=redraw=>()=>{ const q=()=>document.querySelector('#tb-box .hr-main'), b=document.getElementById('tb-box'), a=[q()?q().scrollTop:0,b?b.scrollTop:0,window.scrollY]; redraw(); if(q()) q().scrollTop=a[0]; if(b) b.scrollTop=a[1]; window.scrollTo(0,a[2]); };
  function bind(root,n0,redraw0){ const box=root&&root.querySelector('#msv'); if(!box) return; const n=players(n0), redraw=keep(redraw0);
    const setPick=f=>{ const v=load(); if(v.mode!=='pick') return; v.pick=v.pick||cnt(sug(n)); f(v.pick); save(v); redraw(); };
    root.querySelectorAll('[data-msvg]').forEach(b=>b.onclick=()=>{ const v=load(); v.gm=b.dataset.msvg==='1'; save(v); redraw(); });
    root.querySelectorAll('[data-msvt]').forEach(b=>b.onclick=()=>{ const v=load(); v.talk=+b.dataset.msvt; save(v); redraw(); });
    box.querySelectorAll('[data-msvm]').forEach(b=>b.onclick=()=>{ const v=load(), m=b.dataset.msvm; if(m==='pick'&&v.mode!=='pick') v.pick=cnt(v.mode==='sug'||!v.pick?sug(n):list(n)||sug(n)); if(m==='pick'&&!v.pick) v.pick=cnt(sug(n)); v.mode=m; last=''; save(v); redraw(); });
    box.querySelectorAll('[data-msv]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const r=b.dataset.msv, d=+b.dataset.d; last=r;
      setPick(P=>{ P[r]=Math.max(0,Math.min(maxOf(r,n),Math.min(P[r]||0,maxOf(r,n))+d)); if(!P[r]) delete P[r]; }); });
    box.querySelectorAll('[data-msvc]').forEach(el=>{ const go=()=>{ const r=el.dataset.msvc, mx=maxOf(r,n); last=r;
        setPick(P=>{ const k=Math.min(P[r]||0,mx); if(r==='siblings') P[r]=k?0:2; else if(mx>1) P[r]=k>=mx?0:k+1; else P[r]=k?0:1; if(!P[r]) delete P[r]; }); };
      el.onclick=go; el.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } }; });
    box.querySelectorAll('[data-msvx]').forEach(b=>b.onclick=()=>{ const c=load().pick||{}, on=[...WOLF,...VIL,...SOLO].some(r=>!BASIC.includes(r)&&c[r]); const open=more||on&&more!==false; more=!open; redraw(); });
    box.querySelectorAll('[data-msvr]').forEach(b=>b.onclick=()=>{ const k=b.dataset.msvr; last=''; setPick(P=>{ Object.keys(P).forEach(r=>delete P[r]); if(k==='sug') Object.assign(P,cnt(sug(n))); else P.wolf=1; }); }); }

  return {html,bind,list,sug,check,opts};
})();
