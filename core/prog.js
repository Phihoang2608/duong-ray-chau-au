/* HÀNH TRÌNH — core/prog.js
   Quà đăng nhập hằng ngày, kinh nghiệm (EXP), cấp, rank, xu, thành tích, tủ ảnh đại diện.
   Dữ liệu lưu trong users/{uid}.prog (1 trường dạng map). Được core/account.js nạp sau khi đăng nhập. */
(function(){
  const P=window.PBG; if(!P||P.prog) return;
  const ROOT=P.ROOT||'';
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=s=>document.querySelector(s);
  const IC=(n,s,cls)=>`<img class="pj-ic ${cls||''}" src="${ROOT}brand/ic/${n}.webp" alt="" style="width:${s||22}px;height:${s||22}px">`;

  /* ---------- rank (theo cấp) ---------- */
  const TIERS=[
    {k:1,name:'Đồng',      from:1, col:'#c2773a',col2:'#7a4220'},
    {k:2,name:'Bạc',       from:4, col:'#b9c3cf',col2:'#6c7787'},
    {k:3,name:'Vàng',      from:7, col:'#f4c430',col2:'#a8740c'},
    {k:4,name:'Bạch Kim',  from:11,col:'#6fe0d4',col2:'#2a8f8a'},
    {k:5,name:'Kim Cương', from:16,col:'#5aa8ff',col2:'#2147b8'},
    {k:6,name:'Tinh Anh',  from:22,col:'#b57bff',col2:'#5b2aa8'},
    {k:7,name:'Cao Thủ',   from:29,col:'#ff5a4a',col2:'#8f1d18'},
    {k:8,name:'Thách Đấu', from:37,col:'#ffd84a',col2:'#ff7a1e'}];
  const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
  const needXP=lv=>80+lv*20;                       // EXP cần để từ cấp lv lên lv+1
  function lvl(xp){ let lv=1, x=xp||0; while(x>=needXP(lv)){ x-=needXP(lv); lv++; } return {lv,cur:x,need:needXP(lv)}; }
  function tier(lv){ let t=TIERS[0]; TIERS.forEach(T=>{ if(lv>=T.from) t=T; }); const nx=TIERS[t.k]; const span=nx?nx.from-t.from:99; const step=lv-t.from;
    return Object.assign({},t,{sub:nx?ROMAN[Math.max(0,span-1-step)]:'',badge:ROOT+'brand/rank/r'+t.k+'.webp',full:t.name+(nx?' '+ROMAN[Math.max(0,span-1-step)]:'')}); }

  /* ---------- tủ ảnh đại diện ---------- */
  // how: free | tier:<k> | coin:<giá> | ach:<id> | daily
  const AVS=[
    ['meeple-xanh','Meeple Xanh','free'],['meeple-hong','Meeple Hồng','free'],['cao','Cáo Nhỏ','free'],['ech','Ếch Lá','free'],['gautruc','Gấu Trúc Xúc Xắc','free'],['gau','Gấu Khăn Len','free'],
    ['hiepsi','Hiệp Sĩ Bạc','tier:2'],['cuopbien','Mèo Cướp Biển','tier:3'],['phapsu','Phù Thủy Sao','tier:4'],['congchua','Công Chúa Băng','tier:5'],['ninja','Gấu Mèo Ninja','tier:6'],['samurai','Hổ Samurai','tier:7'],['longvuong','Long Vương','tier:8'],
    ['phihanh','Mèo Phi Hành Gia','coin:300'],['caoboi','Cún Cao Bồi','coin:300'],['matcarong','Ma Cà Rồng Tí Hon','coin:500'],
    ['kylan','Kỳ Lân Cầu Vồng','daily'],['cumeo','Cú Thông Thái','ach:g5'],['sutu','Vua Sư Tử','ach:w50'],['vangmeeple','Meeple Vàng','ach:on1']
  ].map(([k,n,how])=>({k,n,how,id:'a:'+k,src:ROOT+'brand/av/'+k+'.webp'}));

  /* ---------- thành tích ---------- */
  const ACH=[
    {id:'p1',  n:'Ván đầu tiên',       d:'Chơi xong 1 ván',              t:s=>s.games>=1,  xp:30, xu:20},
    {id:'w1',  n:'Chiến thắng đầu tay', d:'Thắng 1 ván',                  t:s=>s.wins>=1,   xp:50, xu:30},
    {id:'p10', n:'Chăm chỉ',           d:'Chơi 10 ván',                  t:s=>s.games>=10, xp:80, xu:50},
    {id:'w10', n:'Thợ săn chiến thắng', d:'Thắng 10 ván',                 t:s=>s.wins>=10,  xp:120,xu:80},
    {id:'s3',  n:'Chuỗi lửa',          d:'Thắng 3 ván liên tiếp',        t:s=>s.ws>=3,     xp:100,xu:60},
    {id:'g5',  n:'Nhà thám hiểm',      d:'Chơi 5 game khác nhau',        t:s=>s.ng>=5,     xp:100,xu:50, av:'cumeo'},
    {id:'on1', n:'Đấu thủ online',     d:'Thắng 1 ván online với người thật', t:s=>s.onw>=1, xp:80, xu:50, av:'vangmeeple'},
    {id:'d7',  n:'Trung thành',        d:'Đăng nhập 7 ngày liên tiếp',   t:s=>s.streak>=7, xp:150,xu:100},
    {id:'p50', n:'Lão làng',           d:'Chơi 50 ván',                  t:s=>s.games>=50, xp:200,xu:150},
    {id:'w50', n:'Nhà vô địch',        d:'Thắng 50 ván',                 t:s=>s.wins>=50,  xp:300,xu:200, av:'sutu'},
    {id:'f5',  n:'Hội bạn thân',       d:'Có 5 người bạn',               t:s=>s.fr>=5,     xp:80, xu:60}];

  /* ---------- quà 7 ngày ---------- */
  const DAILY=[{xu:50},{xp:60},{xu:80},{xp:100},{xu:120},{xp:150},{xu:200,xp:200,av:'kylan'}];

  /* ---------- trạng thái ---------- */
  const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const yest=()=>{ const d=new Date(Date.now()-864e5); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  function G(){ const pr=P.prof||{}; const g=pr.prog=pr.prog||{}; g.xp=g.xp||0; g.xu=g.xu||0; g.own=g.own||[]; g.ach=g.ach||{}; g.ws=g.ws||0; g.onw=g.onw||0; g.streak=g.streak||0; return g; }
  function save(){ if(!P.user||!P.db) return; try{ P.db.collection('users').doc(P.user.uid).set({prog:G()},{merge:true}).catch(()=>{}); }catch(e){} }
  function owns(a){ const g=G(); if(!a) return false; if(a.how==='free') return true; if(a.how.startsWith('tier:')) return tier(lvl(g.xp).lv).k>=+a.how.slice(5); return g.own.indexOf(a.k)>=0; }
  function lockText(a){ const h=a.how; if(h.startsWith('tier:')) return 'Đạt rank '+TIERS[+h.slice(5)-1].name; if(h.startsWith('coin:')) return h.slice(5)+' xu'; if(h==='daily') return 'Quà ngày thứ 7'; if(h.startsWith('ach:')){ const A=ACH.find(x=>x.id===h.slice(4)); return 'Thành tích: '+(A?A.n:''); } return ''; }
  function stats(){ const pr=P.prof||{}, s=pr.stats||{}, g=G(); return {games:s.games||0,wins:s.wins||0,ws:g.ws,onw:g.onw,ng:Object.keys(pr.byGame||{}).length,streak:g.streak,fr:Object.values(P.friends||{}).filter(f=>f.status==='friend').length}; }

  /* ---------- giao diện ---------- */
  const CSS=`
  .pj-bd{display:inline-flex;align-items:center;gap:4px;font-weight:800}
  .pj-bd img{width:22px;height:22px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
  .pj-xu{display:inline-flex;align-items:center;gap:4px;font-weight:800;color:#a86a00}
  .pj-xu::before{content:"";width:18px;height:18px;background:url(${ROOT}brand/ic/i-coin.webp) center/contain no-repeat}
  .pj-ic{object-fit:contain;vertical-align:middle;filter:drop-shadow(0 1px 1px rgba(0,0,0,.2))}
  .pj-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px}
  .pj-card{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#fff8ea,#ffeccc);border:1.5px solid #f3d29a;color:#2b2140;box-sizing:border-box}
  .pj-card .bg{width:64px;height:64px;flex:none;object-fit:contain;filter:drop-shadow(0 3px 5px rgba(0,0,0,.25))}
  .pj-card .i{flex:1;min-width:0}
  .pj-card .rk{font:800 17px/1.15 "Baloo 2","Be Vietnam Pro",sans-serif}
  .pj-card .lv{font-size:12.5px;color:#6b5a78;margin:2px 0 4px}
  .pj-bar{height:9px;border-radius:9px;background:#f1e3c8;overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.12)}
  .pj-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ffb23e,#ff7a1e)}
  .pj-row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
  #pj-hub .pj-btn{min-width:0;font-size:12.5px;padding:8px 6px}
  .pj-btn{flex:1;min-width:120px;border:0;border-radius:12px;padding:9px 10px;font:800 14px "Be Vietnam Pro",sans-serif;cursor:pointer;background:#fff;color:#2b2140;box-shadow:0 0 0 1.5px #ead9b8;position:relative}
  .pj-btn.o{background:linear-gradient(180deg,#ffa53e,#ff7a1e);color:#fff;box-shadow:0 3px 0 #d65a00}
  .pj-btn .dot{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;background:#ef4444;border:2px solid #fff}
  #pj-ov{position:fixed;inset:0;z-index:2147483600;background:rgba(30,20,50,.55);display:none;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px)}
  #pj-ov.open{display:flex}
  #pj-ov .bx{width:min(560px,100%);max-height:92vh;overflow:auto;background:#fffaf0;border-radius:22px;padding:18px;color:#2b2140;font-family:"Be Vietnam Pro",sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.4);position:relative;animation:pjIn .25s ease}
  @keyframes pjIn{from{transform:scale(.9);opacity:0}}
  #pj-ov h3{margin:0 0 4px;font:800 22px "Baloo 2",sans-serif;text-align:center}
  #pj-ov .sub{text-align:center;color:#6b5a78;font-size:13.5px;margin-bottom:12px}
  #pj-ov .x{position:absolute;top:10px;right:12px;border:0;background:#f1e6d2;width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer}
  .pj-days{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pj-day{border-radius:14px;padding:8px 4px;text-align:center;background:#fff;box-shadow:0 0 0 1.5px #ead9b8;position:relative;min-height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
  .pj-day b{font-size:12px;color:#6b5a78}
  .pj-day .rw{font-weight:800;font-size:14px}
  .pj-day .ic{height:46px;display:flex;align-items:center;justify-content:center;line-height:0}
  .pj-day .ic img{max-width:44px;max-height:44px}
  .pj-day .rw{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;line-height:1.2}
  .pj-day.done{opacity:.55}
  .pj-day.done::after{content:"";position:absolute;inset:0;background:url(${ROOT}brand/ic/i-check.webp) center/44px no-repeat}
  .pj-day.now{box-shadow:0 0 0 3px #ff8a1e,0 0 16px rgba(255,138,30,.5);animation:pjPulse 1.4s infinite}
  .pj-day.big{grid-column:span 2;background:linear-gradient(135deg,#fff1d6,#ffd9f1)}
  @keyframes pjPulse{50%{transform:scale(1.04)}}
  .pj-avs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
  .pj-av{border:0;background:#fff;border-radius:16px;padding:6px 4px 7px;cursor:pointer;box-shadow:0 0 0 1.5px #ead9b8;display:flex;flex-direction:column;align-items:center;gap:4px;font:600 11.5px "Be Vietnam Pro",sans-serif;color:#2b2140;position:relative}
  .pj-av img{width:70px;height:70px;border-radius:50%;object-fit:cover;background:#f3ead6}
  .pj-av.on{box-shadow:0 0 0 3px #ff8a1e}
  .pj-av.lk img{filter:grayscale(1) brightness(.75)}
  .pj-av.lk::before{content:"";position:absolute;top:24px;left:50%;transform:translateX(-50%);width:30px;height:30px;background:url(${ROOT}brand/ic/i-lock.webp) center/contain no-repeat;z-index:1}
  .pj-av .lt{font-size:10.5px;color:#a0522d;font-weight:800}
  .pj-av .em{font-size:40px;width:70px;height:70px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#f3ead6}
  .pj-h{font:800 15px "Baloo 2",sans-serif;margin:14px 0 8px;color:#2b2140}
  .pj-ach{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:#fff;box-shadow:0 0 0 1.5px #ead9b8;margin-bottom:6px}
  .pj-ach .ic{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:#f1e6d2;flex:none}
  .pj-ach.ok .ic{background:linear-gradient(135deg,#ffe08a,#ffb23e)}
  .pj-ach .t{flex:1;font-size:13px} .pj-ach .t b{display:block;font-size:14px}
  .pj-ach .rw{font-size:12px;color:#6b5a78;text-align:right}
  .pj-tiers{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pj-tier{text-align:center;font-size:12px;font-weight:800;padding:6px 2px;border-radius:12px;background:#fff;box-shadow:0 0 0 1.5px #ead9b8}
  .pj-tier img{width:58px;height:58px;object-fit:contain;display:block;margin:0 auto 2px}
  .pj-tier.lk img{filter:grayscale(1) opacity(.45)}
  .pj-tier.me{box-shadow:0 0 0 3px #ff8a1e}
  .pj-tier small{display:block;font-weight:600;color:#6b5a78}
  .pj-up{text-align:center}
  .pj-up img.bg{width:150px;height:150px;object-fit:contain;animation:pjRise .8s cubic-bezier(.2,1.6,.4,1)}
  @keyframes pjRise{from{transform:scale(.2) rotate(-20deg);opacity:0}}
  .pj-up .big{font:800 30px "Baloo 2",sans-serif;background:linear-gradient(90deg,#ff7a1e,#ffb23e);-webkit-background-clip:text;color:transparent}
  .pj-gain{display:flex;justify-content:center;gap:16px;font-weight:800;font-size:16px;margin:8px 0}
  .pj-ok{display:block;margin:14px auto 0;border:0;border-radius:14px;padding:11px 28px;font:800 16px "Be Vietnam Pro",sans-serif;color:#fff;background:linear-gradient(180deg,#ffa53e,#ff7a1e);box-shadow:0 4px 0 #d65a00;cursor:pointer}
  .pj-ok:disabled{background:#cbbfae;box-shadow:none;cursor:default}
  .pj-fly{position:fixed;z-index:2147483601;pointer-events:none;font:800 18px "Baloo 2",sans-serif;color:#ff7a1e;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:pjFly 1.6s ease forwards}
  @keyframes pjFly{to{transform:translateY(-70px);opacity:0}}
  .pj-chip{display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 12px 0 6px;border-radius:999px;border:0;cursor:pointer;background:linear-gradient(180deg,#fff8ea,#ffe9c2);box-shadow:0 0 0 1.5px #f3d29a,0 2px 6px rgba(0,0,0,.08);font:800 13.5px "Be Vietnam Pro",sans-serif;color:#2b2140;white-space:nowrap;flex:none}
  .pj-chip img.b{width:32px;height:32px;object-fit:contain}
  .pj-chip .l{display:flex;flex-direction:column;line-height:1.1;align-items:flex-start}
  .pj-chip .l small{font-size:10.5px;color:#8a6a3a;font-weight:700}
  .pj-chip .dot{width:9px;height:9px;border-radius:50%;background:#ef4444;margin-left:-2px}
  #pbg-fab .pj-fx{display:inline-flex;align-items:center;gap:3px;margin-left:4px;padding-left:6px;border-left:1px solid rgba(255,255,255,.35)}
  #pbg-fab .pj-fx img{width:20px;height:20px;object-fit:contain}
  #pbg-fab .pj-fx .pj-xu{color:#ffd54a}
  @media(max-width:1500px) and (min-width:861px){.pj-chip .l{display:none}}
  @media(max-width:600px){.pj-chip{height:38px;padding:0 9px 0 4px;font-size:12.5px;gap:4px}.pj-chip img.b{width:28px;height:28px}.pj-chip .l{display:none}}
  .pbg-av.fr,.me-av.fr,#pbg-fab .av.fr{box-shadow:0 0 0 2.5px var(--pjf,#c2773a),0 0 8px var(--pjf,#c2773a)!important}
  @media(max-width:520px){.pj-days{grid-template-columns:repeat(3,1fr)}.pj-day.big{grid-column:span 3}.pj-tiers{grid-template-columns:repeat(4,1fr)}.pj-tier img{width:46px;height:46px}}`;
  const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
  const ov=document.createElement('div'); ov.id='pj-ov'; ov.innerHTML='<div class="bx"></div>'; document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov&&!ov.dataset.lock) close(); });
  function open(html,lock){ ov.querySelector('.bx').innerHTML=(lock?'':'<button class="x" data-x>×</button>')+html; ov.dataset.lock=lock?'1':''; ov.classList.add('open'); const x=ov.querySelector('[data-x]'); if(x) x.onclick=close; return ov.querySelector('.bx'); }
  function close(){ ov.classList.remove('open'); const q=queue.shift(); if(q) setTimeout(q,250); }
  const queue=[]; const later=f=>{ if(ov.classList.contains('open')) queue.push(f); else f(); };
  function fly(txt,el){ const r=(el&&el.getBoundingClientRect())||{left:innerWidth/2,top:innerHeight/2,width:0}; const f=document.createElement('div'); f.className='pj-fly'; f.textContent=txt; f.style.left=(r.left+r.width/2-40)+'px'; f.style.top=(r.top-10)+'px'; document.body.appendChild(f); setTimeout(()=>f.remove(),1700); }
  const rwHTML=r=>[r.xu?`<span class="pj-xu">+${r.xu}</span>`:'',r.xp?`<span style="white-space:nowrap">${IC('i-exp',18)}+${r.xp} EXP</span>`:''].filter(Boolean).join(' ');

  /* ---------- cộng thưởng (có báo lên cấp / lên rank) ---------- */
  function grant(r,why){ const g=G(); const L0=lvl(g.xp), T0=tier(L0.lv);
    g.xp+=r.xp||0; g.xu+=r.xu||0; if(r.av&&g.own.indexOf(r.av)<0) g.own.push(r.av);
    const L1=lvl(g.xp), T1=tier(L1.lv); save(); refresh();
    if(L1.lv>L0.lv) later(()=>levelUp(L1,T1,T1.k>T0.k)); }
  function levelUp(L,T,newTier){ const un=newTier?AVS.filter(a=>a.how==='tier:'+T.k):[];
    const b=open(`<div class="pj-up"><img class="bg" src="${T.badge}" alt=""><div class="big">${newTier?'LÊN RANK!':'LÊN CẤP!'}</div><h3>${esc(T.full)} · Cấp ${L.lv}</h3>
      ${un.length?`<div class="sub">Mở khóa ảnh đại diện mới:</div><div style="display:flex;justify-content:center;gap:10px">${un.map(a=>`<div class="pj-av"><img src="${a.src}" alt=""><span>${esc(a.n)}</span></div>`).join('')}</div>`:'<div class="sub">Chơi tiếp để leo rank cao hơn!</div>'}
      <button class="pj-ok" data-ok>Tuyệt vời!</button></div>`);
    try{ window.SFX&&SFX.play&&SFX.play('win'); }catch(e){} b.querySelector('[data-ok]').onclick=close; }

  /* ---------- thành tích ---------- */
  function checkAch(){ const g=G(), s=stats(); ACH.forEach(A=>{ if(!g.ach[A.id]&&A.t(s)){ g.ach[A.id]=Date.now(); grant({xp:A.xp,xu:A.xu,av:A.av});
    later(()=>{ const b=open(`<div class="pj-up">${IC('i-medal',96)}<div class="big">THÀNH TÍCH MỚI</div><h3>${esc(A.n)}</h3><div class="sub">${esc(A.d)}</div><div class="pj-gain">${rwHTML(A)}</div>${A.av?(()=>{ const a=AVS.find(x=>x.k===A.av); return `<div class="sub">Nhận ảnh đại diện:</div><div class="pj-av" style="margin:0 auto;width:110px"><img src="${a.src}"><span>${esc(a.n)}</span></div>`; })():''}<button class="pj-ok" data-ok>Nhận</button></div>`); b.querySelector('[data-ok]').onclick=close; }); } }); }

  /* ---------- quà hằng ngày ---------- */
  function dailyState(){ const g=G(), t=today(); const claimed=g.day===t; let idx; if(claimed) idx=(g.didx||0); else idx=(g.day===yest())?((g.didx||0)+1)%7:0; return {claimed,idx}; }
  function dailyOpen(auto){ const g=G(), S=dailyState();
    const cell=(r,i)=>{ const a=r.av&&AVS.find(x=>x.k===r.av); const done=S.claimed?i<=S.idx:i<S.idx, now=!S.claimed&&i===S.idx;
      return `<div class="pj-day ${done?'done':''} ${now?'now':''} ${i===6?'big':''}"><b>Ngày ${i+1}</b><div class="ic">${a?IC('i-chest',44):r.xu?IC('i-coin',38):IC('i-exp',38)}</div><div class="rw">${rwHTML(r)}</div>${a?`<small>+ ${esc(a.n)}</small>`:''}</div>`; };
    const b=open(`<h3>Quà đăng nhập hằng ngày</h3><div class="sub">Vào web mỗi ngày để nhận quà. Đăng nhập đủ 7 ngày liền nhận Rương lớn và ảnh <b>Kỳ Lân Cầu Vồng</b>. Bỏ lỡ 1 ngày sẽ quay lại Ngày 1.</div>
      <div class="pj-days">${DAILY.map(cell).join('')}</div>
      <button class="pj-ok" data-claim ${S.claimed?'disabled':''}>${S.claimed?'Hôm nay đã nhận, mai quay lại nhé!':'Nhận quà Ngày '+(S.idx+1)}</button>`);
    const c=b.querySelector('[data-claim]'); if(c&&!S.claimed) c.onclick=()=>{ const r=DAILY[S.idx]; g.streak=(g.day===yest())?(g.streak||0)+1:1; g.day=today(); g.didx=S.idx; fly('+'+(r.xu?r.xu+' xu':'')+(r.xp?' +'+r.xp+' EXP':''),c); grant(r); checkAch(); setTimeout(()=>{ close(); },700); }; }

  /* ---------- tủ ảnh đại diện ---------- */
  function avOpen(){ const g=G(), pr=P.prof||{}, cur=pr.avatar;
    const groups=[['Miễn phí',a=>a.how==='free'],['Mở theo rank',a=>a.how.startsWith('tier:')],['Cửa hàng (đổi bằng xu)',a=>a.how.startsWith('coin:')],['Quà & thành tích',a=>a.how==='daily'||a.how.startsWith('ach:')]];
    const b=open(`<h3>Tủ ảnh đại diện</h3><div class="sub">Bạn có <span class="pj-xu">${g.xu}</span> · Bấm ảnh đã mở để dùng</div>`+
      groups.map(([t,f])=>`<div class="pj-h">${t}</div><div class="pj-avs">`+AVS.filter(f).map(a=>{ const ok=owns(a); return `<button class="pj-av ${ok?'':'lk'} ${cur===a.id?'on':''}" data-a="${a.k}"><img src="${a.src}" alt="" loading="lazy"><span>${esc(a.n)}</span>${ok?'':`<span class="lt">${esc(lockText(a))}</span>`}</button>`; }).join('')+'</div>').join('')+
      (P.user&&P.user.photoURL?`<div class="pj-h">Ảnh tài khoản</div><div class="pj-avs"><button class="pj-av ${cur===P.user.photoURL?'on':''}" data-url="${esc(P.user.photoURL)}"><img src="${esc(P.user.photoURL)}"><span>Ảnh Google/Facebook</span></button></div>`:''));
    b.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=()=>{ const a=AVS.find(x=>x.k===btn.dataset.a);
      if(owns(a)) return pick(a.id);
      if(a.how.startsWith('coin:')){ const price=+a.how.slice(5); if(g.xu<price){ P.toast&&P.toast('Chưa đủ xu: cần '+price+' xu, bạn có '+g.xu+'. Chơi và nhận quà hằng ngày để có thêm xu.'); return; }
        if(!confirmBuy(a,price)) return; g.xu-=price; g.own.push(a.k); save(); refresh(); pick(a.id); P.toast&&P.toast('Đã mua '+esc(a.n)+'!'); return; }
      P.toast&&P.toast('Ảnh này mở khi: '+esc(lockText(a))); });
    const u=b.querySelector('[data-url]'); if(u) u.onclick=()=>pick(u.dataset.url); }
  function confirmBuy(a,price){ return window.confirm('Đổi '+price+' xu lấy ảnh "'+a.n+'"?'); }
  function pick(av){ if(!P.user) return; P.prof.avatar=av; P.saveProf&&P.saveProf({avatar:av}); close(); refresh(); P.toast&&P.toast('Đã đổi ảnh đại diện'); }

  /* ---------- bảng rank & thành tích ---------- */
  function rankOpen(){ const g=G(), L=lvl(g.xp), T=tier(L.lv), s=stats();
    const b=open(`<h3>Hành trình của bạn</h3><div class="sub">Chơi ván nào cũng được EXP, thắng được nhiều hơn. Lên cấp để leo rank và mở ảnh đại diện.</div>${cardHTML(true)}
      <div class="pj-h">Các bậc rank</div><div class="pj-tiers">${TIERS.map(t=>`<div class="pj-tier ${t.k>T.k?'lk':''} ${t.k===T.k?'me':''}"><img src="${ROOT}brand/rank/r${t.k}.webp" alt="">${t.name}<small>từ cấp ${t.from}</small></div>`).join('')}</div>
      <div class="pj-h">Cách nhận EXP & xu</div><div class="pj-ach"><div class="ic">${IC('i-game',28)}</div><div class="t">Chơi xong 1 ván: <b style="display:inline">+20 EXP, +3 xu</b><br>Thắng thêm: <b style="display:inline">+40 EXP, +10 xu</b><br>Chơi online với người thật: <b style="display:inline">EXP x1,5</b></div></div>
      <div class="pj-h">Thành tích (${ACH.filter(A=>g.ach[A.id]).length}/${ACH.length})</div>${ACH.map(A=>`<div class="pj-ach ${g.ach[A.id]?'ok':''}"><div class="ic">${IC(g.ach[A.id]?'i-medal':'i-lock',26)}</div><div class="t"><b>${esc(A.n)}</b>${esc(A.d)}</div><div class="rw">${rwHTML(A)}${A.av?'<br>+ ảnh đại diện':''}</div></div>`).join('')}`);
    bindCard(b); }
  function cardHTML(inModal){ const g=G(), L=lvl(g.xp), T=tier(L.lv), S=dailyState();
    return `<div class="pj-card"><img class="bg" src="${T.badge}" alt="Rank ${esc(T.full)}"><div class="i"><div class="rk" style="color:${T.col2}">${esc(T.full)}</div><div class="lv">Cấp ${L.lv} · ${L.cur}/${L.need} EXP · <span class="pj-xu">${g.xu}</span></div><div class="pj-bar"><i style="width:${Math.round(L.cur*100/L.need)}%"></i></div></div></div>
      <div class="pj-row"><button class="pj-btn o" data-pj="daily">${IC('i-gift',22)}Quà hằng ngày${S.claimed?'':'<span class="dot"></span>'}</button><button class="pj-btn" data-pj="av">${IC('i-avatar',22)}Đổi ảnh đại diện</button>${inModal?'':`<button class="pj-btn" data-pj="rank">${IC('i-trophy',22)}Rank & thành tích</button>`}</div>`; }
  function bindCard(root){ root.querySelectorAll('[data-pj]').forEach(b=>b.onclick=()=>{ const k=b.dataset.pj; if(k==='daily') dailyOpen(); else if(k==='av') avOpen(); else rankOpen(); }); }

  /* ---------- gắn vào trang ---------- */
  function refresh(){ if(!P.user||!P.prof) return; const g=G(), T=tier(lvl(g.xp).lv);
    document.documentElement.style.setProperty('--pjf',T.col);
    const sc=document.querySelector('.stat-card'); if(sc){ let box=document.getElementById('pj-hub'); if(!box){ box=document.createElement('div'); box.id='pj-hub'; box.style.cssText='width:100%;margin-bottom:12px;grid-column:1/-1;align-self:stretch'; const h=sc.querySelector('.sec-head'); h?h.after(box):sc.prepend(box); } box.innerHTML=cardHTML(); bindCard(box); }
    const dr=document.getElementById('pj-dr'); if(dr){ dr.innerHTML=cardHTML(); bindCard(dr); }
    const L=lvl(g.xp), S=dailyState();
    const ta=document.querySelector('.top-actions'); if(ta){ let c=document.getElementById('pj-chip'); if(!c){ c=document.createElement('button'); c.id='pj-chip'; c.className='pj-chip'; c.title='Rank, cấp và xu của bạn'; ta.prepend(c); c.onclick=()=>rankOpen(); }
      c.innerHTML=`<img class="b" src="${T.badge}" alt=""><span class="l">${esc(T.full)}<small>Cấp ${L.lv}</small></span><span class="pj-xu">${g.xu}</span>${S.claimed?'':'<i class="dot"></i>'}`; }
    const fb=document.getElementById('pbg-fab'); if(fb){ let x=fb.querySelector('.pj-fx'); if(!x){ x=document.createElement('span'); x.className='pj-fx'; fb.appendChild(x); } x.innerHTML=`<img src="${T.badge}" alt=""><span class="pj-xu">${g.xu}</span>`; }
    ['#pbg-fab .av','#rightMeAv'].forEach(s=>{ const e=$(s); if(e) e.classList.add('fr'); });
    try{ P.onProgRefresh&&P.onProgRefresh(); }catch(e){} }

  /* ---------- ván chơi kết thúc ---------- */
  function onGame(o){ if(!P.user||!P.prof) return; const g=G(); const online=!!o.online;
    let xp=20+(o.win?40:0), xu=3+(o.win?10:0); if(online){ xp=Math.round(xp*1.5); }
    g.ws=o.win?(g.ws||0)+1:0; if(o.win&&online) g.onw=(g.onw||0)+1;
    setTimeout(()=>{ fly('+'+xp+' EXP  +'+xu+' xu'); grant({xp,xu}); checkAch(); },1200); }

  function start(){ G(); refresh(); checkAch();
    const isHub=!!document.querySelector('.stat-card');
    if(isHub&&!dailyState().claimed) setTimeout(()=>later(()=>dailyOpen(true)),900); }

  P.prog={ start, refresh, onGame, dailyOpen, avOpen, rankOpen, cardHTML, bindCard, lvl, tier, TIERS, AVS, G,
    badgeOf:(prog)=>tier(lvl((prog&&prog.xp)||0).lv) };
})();
