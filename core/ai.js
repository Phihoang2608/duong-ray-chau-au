/* core/ai.js — NGƯỜI CHƠI AI (không cần máy chủ, 0đ)
   - Danh sách AI cố định: mã riêng, tên tiếng Việt, avatar có sẵn (brand/av), độ khó và phong cách riêng.
   - Lịch hoạt động TÍNH SẴN theo giờ Việt Nam: mọi máy dùng cùng một công thức nên cùng lúc ai cũng thấy
     AI nào đang online / ở sảnh / đang chờ phòng / đang chơi, và cùng một danh sách "phòng AI" với cùng mã phòng.
   - Người thật bấm vào phòng AI thì máy của họ làm chủ phòng (core/table.js), các AI ngồi ghế máy
     và đánh bằng bot sẵn có của game. AI KHÔNG có tài khoản Firebase: không rank, không xu, không bảng xếp hạng,
     không được đếm vào số người thật đang online. Ván có AI tính như ván với máy.
   - Cài đặt chung đọc từ /ai-config.json (sửa ở trang /admin/). Người chơi tự tắt ở trang Tôi. */
(function(){
  if (window.PBG_AI) return;
  const cs=document.currentScript, BASE=(cs&&cs.src||'').replace(/ai\.js.*$/,''), ROOT=BASE.replace(/core\/$/,'');
  const ls={ get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DEF={ on:true, max:8, hours:[8,23], games:['co-ty-phu','da-quy','ganh-xiec'], diff:'mix', rooms:2, realCap:30, slotMin:15, inviteFrom:8, inviteTo:22 };
  let CFG=Object.assign({},DEF);
  try{ const pv=JSON.parse(ls.get('pbg-ai-cfg-preview')||'null'); if(pv&&typeof pv==='object') CFG=Object.assign({},DEF,pv); }catch(e){}
  const TITLES={ 'co-ty-phu':'Cờ Tỷ Phú', 'da-quy':'Thương Nhân Đá Quý', 'ganh-xiec':'Gánh Xiếc' };
  const TARGET={ 'co-ty-phu':4, 'da-quy':4, 'ganh-xiec':4 };
  const STYLES={ nhanh:'Đi nhanh, thích mạo hiểm', chac:'Chậm mà chắc', vui:'Vui vẻ, hay chào hỏi', tinh:'Tính toán kỹ' };
  /* [mã, tên, avatar, độ khó, phong cách, game hay chơi] — tên không trùng nhau, không trùng tên máy "Máy …" */
  const R=[
    ['ai01','Minh Khang','sutu','hard','tinh',['da-quy','co-ty-phu']],
    ['ai02','Thu Hà','tienca','med','vui',['ganh-xiec','co-ty-phu']],
    ['ai03','Bảo Ngọc','congchua','easy','vui',['co-ty-phu','ganh-xiec']],
    ['ai04','Quốc Huy','hiepsi','hard','chac',['da-quy','ganh-xiec']],
    ['ai05','Lan Chi','thobac','med','chac',['da-quy','co-ty-phu']],
    ['ai06','Tuấn Kiệt','ninja','hard','nhanh',['ganh-xiec','da-quy']],
    ['ai07','Hải Yến','dauben','med','vui',['co-ty-phu']],
    ['ai08','Đức Anh','robot','med','tinh',['da-quy']],
    ['ai09','Phương Linh','meothantai','easy','vui',['ganh-xiec','co-ty-phu']],
    ['ai10','Gia Bảo','gau','easy','nhanh',['co-ty-phu','da-quy']],
    ['ai11','Khánh Vy','kylan','med','nhanh',['ganh-xiec']],
    ['ai12','Hoàng Nam','samurai','hard','tinh',['da-quy','co-ty-phu']],
    ['ai13','Ngọc Ánh','phihanh','med','chac',['co-ty-phu','ganh-xiec']],
    ['ai14','Trung Kiên','longvuong','hard','chac',['ganh-xiec','da-quy']],
    ['ai15','Mai Anh','cumeo','easy','vui',['da-quy','ganh-xiec']],
    ['ai16','Thành Đạt','cuopbien','med','nhanh',['co-ty-phu']],
    ['ai17','Diệu Linh','phapsu','med','tinh',['ganh-xiec','da-quy']],
    ['ai18','Nhật Minh','caoboi','easy','nhanh',['co-ty-phu','ganh-xiec']],
    ['ai19','Minh Thư','ech','easy','chac',['da-quy']],
    ['ai20','Quang Vinh','gautruc','hard','nhanh',['co-ty-phu','da-quy']],
    ['ai21','Hà My','meeple-hong','med','vui',['ganh-xiec','co-ty-phu']],
    ['ai22','Đình Phong','matcarong','med','tinh',['da-quy','ganh-xiec']],
    ['ai23','Thảo Nguyên','meeple-xanh','easy','chac',['co-ty-phu','da-quy']],
    ['ai24','Khôi Nguyên','cao','hard','vui',['ganh-xiec']]
  ];
  const ROSTER=R.map(([id,name,av,lvl,style,fav])=>({id,name,av:'a:'+av,lvl,style,styleText:STYLES[style],fav,ai:true}));
  const BYID={}, BYNAME={}; ROSTER.forEach(a=>{ BYID[a.id]=a; BYNAME[a.name]=a; });

  /* băm chuỗi -> số (giống nhau trên mọi máy) */
  function h32(s){ let x=2166136261>>>0; s=String(s); for(let i=0;i<s.length;i++){ x^=s.charCodeAt(i); x=Math.imul(x,16777619)>>>0; } x^=x>>>13; x=Math.imul(x,0x5bd1e995)>>>0; x^=x>>>15; return x>>>0; }
  const VN=t=>new Date(t+7*3600e3);
  const slotOf=t=>Math.floor((t+7*3600e3)/((CFG.slotMin||15)*60e3));
  const hourOf=t=>VN(t).getUTCHours()+VN(t).getUTCMinutes()/60;
  const dayKey=t=>VN(t).toISOString().slice(0,10);
  const lvlOf=a=>CFG.diff&&CFG.diff!=='mix'?CFG.diff:a.lvl;
  const games=()=>(Array.isArray(CFG.games)?CFG.games:[]).filter(g=>typeof g==='string');
  const title=g=>{ const G=(window.GAMES||[]).find(x=>x.id===g); return (G&&G.title)||TITLES[g]||g; };

  /* số người thật đang online (chỉ người thật — AI không bao giờ nằm trong danh sách này) */
  function realOnline(){ try{ const P=window.PBG; if(P&&P.onlineOthers) return P.onlineOthers().length+1; }catch(e){} return 1; }
  function inHours(t){ const H=CFG.hours||[8,23], h=hourOf(t); return H[0]<=H[1]?(h>=H[0]&&h<H[1]):(h>=H[0]||h<H[1]); }
  /* độ đông theo giờ: tối 19–22h đông nhất */
  function curve(t){ const h=hourOf(t); return h>=19&&h<22?1:h>=12&&h<14?0.75:h>=17?0.85:0.55; }
  function activeCount(t){ if(!CFG.on||!inHours(t)) return 0; const base=Math.round((+CFG.max||0)*curve(t)); const cap=Math.max(1,+CFG.realCap||30), real=realOnline();
    if(real>=cap) return 0; return Math.max(0,Math.min(ROSTER.length,Math.round(base*(1-real/cap)))); }

  /* Lịch của một khung giờ: ai online, phòng AI nào đang mở */
  const CACHE={};
  function plan(t){ t=t||Date.now(); const s=slotOf(t), n=activeCount(t), k=s+'|'+n+'|'+JSON.stringify(CFG);
    if(CACHE.k===k) return CACHE.v;
    const order=ROSTER.slice().sort((a,b)=>h32(a.id+'|'+s)-h32(b.id+'|'+s)).slice(0,n);
    const G=games(), rooms=[], used=new Set(), state={};
    const maxRooms=Math.min(+CFG.rooms||0, G.length);
    for(const g of G.slice().sort((a,b)=>h32(a+'|'+s)-h32(b+'|'+s))){
      if(rooms.length>=maxRooms) break;
      const host=order.find(a=>!used.has(a.id)&&a.fav.includes(g))||order.find(a=>!used.has(a.id)); if(!host) break;
      used.add(host.id); const ais=[host];
      if(h32(g+'|mate|'+s)%2===0){ const m=order.find(a=>!used.has(a.id)&&a.fav.includes(g)); if(m){ used.add(m.id); ais.push(m); } }
      const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code='';
      for(let i=0;i<4;i++) code+=A[h32('room|'+g+'|'+s+'|'+i)%A.length];
      const room={ g, code, title:title(g), target:TARGET[g]||4, ais:ais.map(a=>({id:a.id,name:a.name,av:a.av,lvl:lvlOf(a)})), slot:s };
      rooms.push(room); ais.forEach(a=>state[a.id]={st:'wait', g, code});
    }
    order.forEach(a=>{ if(state[a.id]) return; const r=h32(a.id+'|st|'+s)%10, g=a.fav.find(x=>G.includes(x))||G[h32(a.id+'g'+s)%Math.max(1,G.length)];
      state[a.id]= r<5&&g ? {st:'play', g} : {st:'lobby'}; });
    CACHE.k=k; CACHE.v={ slot:s, rooms, state, active:order };
    return CACHE.v; }
  const STXT={ lobby:'Đang ở sảnh', wait:'Đang chờ phòng', play:'Đang chơi', off:'Offline' };

  /* Cài đặt riêng của người chơi */
  const showAI=()=>ls.get('pbg-ai-show')!=='0';
  const wantInv=()=>ls.get('pbg-ai-inv-ok')==='1';
  const frs=()=>{ try{ const a=JSON.parse(ls.get('pbg-ai-fr')||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } };

  const API=window.PBG_AI={
    roster:ROSTER, cfg:()=>CFG, title, plan, h32,
    get:id=>BYID[id]||null,
    byName:n=>BYNAME[n]||null,
    isAI:x=>!!(x&&(BYID[x]||BYNAME[x])),
    show:showAI,
    stateOf(id){ const p=plan(); return p.state[id]||{st:'off'}; },
    stText(id){ const s=API.stateOf(id); return STXT[s.st]+(s.g&&s.st!=='lobby'?' · '+title(s.g):''); },
    /* phòng AI đang mở (ẩn nếu người chơi tắt AI) */
    rooms(){ return showAI()?plan().rooms:[]; },
    /* tìm phòng AI theo mã (khung giờ hiện tại hoặc trước đó để không hụt khi vừa sang khung mới) */
    room(g,code){ code=String(code||'').toUpperCase(); const t=Date.now(), st=(CFG.slotMin||15)*60e3;
      for(const tt of [t,t-st]){ const r=plan(tt).rooms.find(x=>x.g===g&&x.code===code); if(r) return r; } return null; },
    /* chọn AI cho ghế máy khi chủ phòng bật "Người chơi AI" (ưu tiên AI thích game này) */
    pick(g,n,avoid){ const s=slotOf(Date.now()), bad=new Set(avoid||[]);
      return ROSTER.filter(a=>!bad.has(a.id)).sort((a,b)=>((b.fav.includes(g)?1:0)-(a.fav.includes(g)?1:0))||(h32(a.id+'|pk|'+s)-h32(b.id+'|pk|'+s))).slice(0,n).map(a=>({id:a.id,name:a.name,av:a.av,lvl:lvlOf(a)})); },
    /* sau ván: AI này nghỉ không? (mỗi ván ~30%) */
    rests(id,round){ return h32(id+'|rest|'+round)%10<3; },
    tag:()=>'<span class="ai-tag" title="Người chơi AI">AI</span>',
    isFriend:id=>frs().includes(id),
    befriend(id){ const a=frs(); if(!a.includes(id)){ a.push(id); ls.set('pbg-ai-fr',JSON.stringify(a.slice(-50))); } },
    unfriend(id){ ls.set('pbg-ai-fr',JSON.stringify(frs().filter(x=>x!==id))); },
    setShow(v){ ls.set('pbg-ai-show',v?'1':'0'); },
    setInvite(v){ ls.set('pbg-ai-inv-ok',v?'1':'0'); },
    wantInvite:wantInv,
    roomUrl(r,fromGame){ return (fromGame?'../../':ROOT)+'games/'+r.g+'/#ai-'+r.code; },
    /* khối "Người chơi AI" trong bảng Online/Bạn bè (account.js) */
    drHTML(){ if(!showAI()) return ''; const p=plan(); const L=p.active.slice().sort((a,b)=>(API.isFriend(b.id)-API.isFriend(a.id))||a.name.localeCompare(b.name,'vi'));
      const fl=ROSTER.filter(a=>API.isFriend(a.id)&&!p.state[a.id]);
      const inGame=/\/games\//.test(location.pathname);
      const row=a=>{ const s=p.state[a.id]||{st:'off'}, r=s.st==='wait'?p.rooms.find(x=>x.code===s.code):null, fr=API.isFriend(a.id);
        return `<div class="pbg-row ai-row"><span class="ai-av">${API.avImg(a.av)}</span><div class="i"><div class="n"><span class="pbg-dot ${s.st==='off'?'off':''}"></span>${esc(a.name)} ${API.tag()}</div><div class="s">${esc(STXT[s.st]+(s.g&&s.st!=='lobby'?' · '+title(s.g):''))}</div></div>`
          +(r?`<a class="pbg-b g" href="${esc(API.roomUrl(r,inGame))}">Vào phòng</a>`:'')
          +(fr?`<button class="pbg-b" data-aiunfr="${a.id}" title="Bỏ kết bạn">Bạn bè ✓</button>`:`<button class="pbg-b" data-aifr="${a.id}">Kết bạn</button>`)+`</div>`; };
      return `<div class="pbg-h">Người chơi AI (${L.length}) <small class="ai-note">không tính vào số người online</small></div>`
        +(L.length?L.map(row).join(''):'<div class="pbg-sub">Giờ này các AI đang nghỉ.</div>')
        +(fl.length?`<div class="pbg-h">AI bạn bè đang nghỉ</div>`+fl.map(row).join(''):''); },
    avImg(av){ const u=window.PBGav?PBGav(av):(ROOT+'brand/av/'+String(av).slice(2)+'.webp'); return `<img src="${esc(u)}" alt="" loading="lazy">`; },
    load
  };

  /* bấm Kết bạn / Bỏ kết bạn với AI (chỉ lưu trên máy người chơi, AI không có tài khoản) */
  document.addEventListener('click',e=>{ const a=e.target.closest('[data-aifr],[data-aiunfr]'); if(!a) return; e.preventDefault();
    if(a.dataset.aifr) API.befriend(a.dataset.aifr); else API.unfriend(a.dataset.aiunfr);
    try{ window.PBG&&PBG.drawDr&&PBG.drawDr(); }catch(x){} });

  /* nhãn AI dùng chung */
  if(!document.getElementById('ai-css')){ const st=document.createElement('style'); st.id='ai-css';
    st.textContent=`.ai-tag,html body .ai-tag{display:inline-block;flex:none;font:800 9px/1 "Be Vietnam Pro",system-ui,sans-serif!important;letter-spacing:.3px;padding:2px 4px 1px!important;margin-left:4px;border-radius:4px!important;background:#2b6cb0!important;color:#fff!important;-webkit-text-fill-color:#fff!important;vertical-align:middle;text-transform:uppercase;white-space:nowrap;width:auto!important;height:auto!important;min-width:0!important;border:0!important;box-shadow:none!important;text-shadow:none!important}
.ai-row .ai-av{flex:none;width:30px;height:30px;border-radius:50%;overflow:hidden;background:#e8eef7;display:grid;place-items:center}.ai-row .ai-av img{width:100%;height:100%;object-fit:cover}
.ai-row .n{display:flex;align-items:center;gap:2px;min-width:0}.ai-note{font-weight:500;opacity:.65;font-size:11px;margin-left:4px}
a.pbg-b{text-decoration:none;display:inline-flex;align-items:center}
.tb-bots .bc .bi.ai-av{display:inline-grid;place-items:center;border-radius:50%;overflow:hidden;background:#e8eef7}.tb-bots .bc .bi.ai-av img{width:100%;height:100%;object-fit:cover;display:block}
.tb-bots .bc i{display:inline-flex;align-items:center;min-width:0}
.ai-tog{margin-top:8px}.ai-cd{font-variant-numeric:tabular-nums;font-weight:600;opacity:.85}
#nv-ord .nv-o em.ai-tag{margin-left:2px;padding:2px 3px 1px;font-size:8px}
#nv-ord .nv-o.nv-ai>b{background:#2b6cb0!important;color:#fff!important}
@media(max-width:560px){#nv-ord .nv-o em.ai-tag{display:none}}#nv-ord.five .nv-o em.ai-tag,#nv-ord.many .nv-o em.ai-tag{display:none}`;
    (document.head||document.documentElement).appendChild(st); }

  /* Cài đặt chung: /ai-config.json (đổi mỗi giờ để luôn lấy bản mới) */
  let loaded=null;
  function load(){ if(loaded) return loaded;
    loaded=fetch(ROOT+'ai-config.json?h='+Math.floor(Date.now()/36e5),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
      let pv=null; try{ pv=JSON.parse(ls.get('pbg-ai-cfg-preview')||'null'); }catch(e){}
      if(j&&typeof j==='object') CFG=Object.assign({},DEF,j,pv&&typeof pv==='object'?pv:{}); CACHE.k=null; return CFG; }).catch(()=>CFG);
    return loaded; }
  load();

  /* Lời mời từ AI: chỉ người đã bật "Nhận lời mời từ AI", tối đa 1 lần/ngày, chỉ ở trang chủ, ngoài giờ im lặng */
  function tryInvite(){ try{
    const P=window.PBG; if(!P||!P.user||!P.note||!wantInv()||!showAI()) return;
    if(/\/games\//.test(location.pathname)||document.body.classList.contains('ingame')) return;
    const t=Date.now(), h=hourOf(t); if(h<(+CFG.inviteFrom||8)||h>=(+CFG.inviteTo||22)) return;
    if(ls.get('pbg-ai-inv-day')===dayKey(t)) return;
    const rs=plan(t).rooms; if(!rs.length) return;
    let rec=[]; try{ rec=JSON.parse(ls.get('pbg-recent')||'[]'); }catch(e){}
    const r=rs.find(x=>rec.includes(x.g))||rs[h32(P.user.uid+dayKey(t))%rs.length], a=r.ais[0];
    ls.set('pbg-ai-inv-day',dayKey(t));
    P.note({ av:a.av, k:'ai', link:API.roomUrl(r,false), html:`<b>${esc(a.name)}</b>${API.tag()} rủ bạn chơi <b>${esc(r.title)}</b> · phòng ${esc(r.code)}` });
  }catch(e){} }
  setTimeout(()=>{ tryInvite(); setInterval(tryInvite,5*60e3); }, 120e3+Math.random()*120e3);
})();
