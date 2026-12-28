/* HỒ SƠ NGƯỜI CHƠI — ba màn trong cùng một khung cố định: hồ sơ › các ván của một game › bảng tổng kết một ván.
   Mở bằng PBG.profile(uid,{name,av}) (core/account.js tự nạp file này lúc bấm lần đầu).
   Đọc dữ liệu tiết kiệm: mở hồ sơ = 1 lượt đọc users/{uid}; bấm một game = tối đa 10 lượt đọc users/{uid}/van/{game}/tran; mở bảng tổng kết = 0.
   Ván cũ không có bảng tổng kết thì lấy từ 30 ván gần nhất đã lưu trong hồ sơ (history) và nói rõ là chỉ còn tên, điểm. Không tự đoán số liệu.
   Chỉ hiện kết quả ván. KHÔNG hiện email, bạn bè, mã phòng, số sao. */
(function(){
  if(window.PBG_HOSO) return;
  const P=window.PBG, H=P._hs, esc=P.esc||H.esc, ROOT=P.ROOT, TRANG=10, NHO=120000;
  const $=s=>document.querySelector(s), box=()=>$('#pbg-login .box');
  /* các ván trước bản này của hai game không ghi được thắng thua (thắng theo phe, theo cả băng) */
  const THIEU_THANG=['bang','the-gang'];
  const CUNG={'bach-duong':'Bạch Dương','kim-nguu':'Kim Ngưu','song-tu':'Song Tử','cu-giai':'Cự Giải','su-tu':'Sư Tử','xu-nu':'Xử Nữ','thien-binh':'Thiên Bình','bo-cap':'Bọ Cạp','nhan-ma':'Nhân Mã','ma-ket':'Ma Kết','bao-binh':'Bảo Bình','song-ngu':'Song Ngư'};
  const IC={lui:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    toi:'<svg class="hs-m" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
  const css=document.createElement('style'); css.id='hs-css'; css.textContent=`
  #pbg-login .box:has(>.hs-h){width:min(480px,100%)!important;height:min(700px,calc(100dvh - 28px));max-height:none!important;padding:0!important;overflow:hidden!important;display:flex;flex-direction:column;box-sizing:border-box}
  .hs-h{flex:none;display:flex;align-items:center;gap:8px;height:54px;padding:0 10px;border-bottom:1px solid #E6ECF5;box-sizing:border-box}
  .hs-h b{flex:1;min-width:0;text-align:center;font:800 19px/1.2 "Baloo 2",sans-serif;color:#1D2A4A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hs-h button{flex:none;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:50%;background:#F2F6FC;color:#64728F;font:400 22px/1 sans-serif;cursor:pointer;touch-action:manipulation}
  .hs-h button[hidden]{display:grid;visibility:hidden}
  .hs-b{flex:1 1 auto;min-height:0;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 18px 18px}
  #pbg-login .hs-b .pbg-prof .hd{padding-right:0}
  #pbg-login .box .hs-b h3{padding:0!important;text-align:left!important}
  .hs-b .row2:empty{display:none}
  .hs-l{display:flex;flex-direction:column;gap:6px;margin:0}
  .hs-g,.hs-v{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:0;padding:7px 10px 7px 7px;border:0;border-radius:12px;background:#F2F6FC;color:#1D2A4A;text-align:left;font:400 14px/1.3 "Be Vietnam Pro",sans-serif;cursor:pointer;touch-action:manipulation}
  .hs-g img{flex:none;width:44px;height:44px;border-radius:9px;object-fit:cover;background:#DFE6F1}
  .hs-g>span,.hs-v>.t{flex:1;min-width:0}.hs-g b,.hs-v b{display:block;font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hs-g small,.hs-v small{display:block;font-size:13px;color:#5A6885;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hs-m{flex:none;color:#8A95AB}
  .hs-v{min-height:56px;padding-left:10px;border-left:4px solid #C9D4E5}.hs-v.k1{border-left-color:#FFC93C;background:#FFF8E1}
  .hs-k{flex:none;width:52px;text-align:center;font-weight:700;font-size:13.5px;color:#5A6885}.k1>.hs-k{color:#9A6200}
  .hs-d{flex:none;font-weight:700;font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
  .hs-them{display:block;width:100%;margin:8px 0 0;padding:11px;border:1.5px solid #DFE6F1;border-radius:12px;background:#fff;color:#1D6AB0;font:600 14px "Be Vietnam Pro",sans-serif;cursor:pointer;touch-action:manipulation}
  .hs-n{margin:10px 2px 0!important;text-align:center;font-size:13px!important;line-height:1.45;color:#5A6885}
  .hs-cho{padding:26px 8px;text-align:center;color:#5A6885;font-size:14px}
  .hs-kq{display:flex;align-items:center;gap:12px;margin:0 0 12px}.hs-kq img{flex:none;background:#DFE6F1;width:52px;height:52px;border-radius:11px;object-fit:cover}
  .hs-kq b{display:block;font:800 18px/1.2 "Baloo 2",sans-serif;color:#1D2A4A}.hs-kq small{display:block;font-size:13px;line-height:1.4;color:#5A6885}
  .hs-w{overflow:auto hidden;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;border:1px solid #DFE6F1;border-radius:14px}
  .hs-t{width:100%;border-collapse:separate;border-spacing:0;font:400 13.5px/1.3 "Be Vietnam Pro",sans-serif;color:#1D2A4A;font-variant-numeric:tabular-nums}
  .hs-t th,.hs-t td{padding:8px 6px;text-align:center;border-top:1px solid #EDF1F7;font-weight:400}
  .hs-t tr:first-child>*{border-top:0}
  .hs-t th:first-child{position:sticky;left:0;z-index:1;text-align:left;padding-left:12px;background:#fff;color:#5A6885;font-weight:500;min-width:84px}
  .hs-t .nguoi{vertical-align:top;font-weight:600;min-width:62px;color:#1D2A4A}.hs-t .nguoi span.ten{display:block;margin:4px auto 0;max-width:96px;font-size:13px;line-height:1.25;overflow-wrap:anywhere}
  .hs-t .thang{background:#FFF8E1}.hs-t em{display:block;width:max-content;margin:4px auto 0;padding:1px 8px;border-radius:99px;background:#FFC93C;color:#4A2F00;font:700 12px/1.5 "Be Vietnam Pro",sans-serif}
  .hs-t .tong td{font:800 20px/1.1 "Baloo 2",sans-serif}
  .hs-t.doc th:first-child{min-width:140px;max-width:180px;color:#1D2A4A;font-weight:600}.hs-t.doc tr.thang th:first-child{background:#FFF8E1}.hs-t.doc .o{display:flex;align-items:center;gap:8px}.hs-t.doc .o span.ten{min-width:0;overflow-wrap:anywhere;font-size:13px}.hs-t.doc em{margin:2px 0 0;padding:0 7px}
  .hs-t.doc tr:first-child>*{color:#5A6885;font-weight:500;font-size:13px;vertical-align:bottom}.hs-t.doc td.d{font:800 17px/1.1 "Baloo 2",sans-serif}
  .hs-a{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;overflow:hidden;background:#E3EAF6;color:#3B4A6B;font:700 15px/1 "Be Vietnam Pro",sans-serif}.hs-a img{width:100%;height:100%;object-fit:cover;display:block}
  /* tối đa 4 người và số ngắn: chia cột đều cho vừa bề ngang điện thoại, khỏi phải kéo */
  @media (min-width:350px) and (max-width:520px){ .hs-t.deu{table-layout:fixed}.hs-t.deu th:first-child{width:80px;min-width:0}.hs-t.deu .nguoi{min-width:0}.hs-t.deu th,.hs-t.deu td{padding-left:3px;padding-right:3px}.hs-t.deu th:first-child{padding-left:10px}.hs-t.deu .tong td{font-size:18px} }
  @media (max-width:520px){ .hs-t.doc{font-size:13px}.hs-t.doc th,.hs-t.doc td{padding-left:4px;padding-right:4px}.hs-t.doc th:first-child{min-width:116px;max-width:130px;padding-left:8px}.hs-t.doc .o{gap:6px} }
  @media (max-height:480px){ #pbg-login .box:has(>.hs-h){width:min(660px,96vw)!important;height:calc(100dvh - 12px)} .hs-h{height:46px} .hs-h button{width:38px;height:38px} .hs-b{padding:10px 16px 14px} }
  @media (max-width:380px){ .hs-b{padding-left:12px;padding-right:12px} .hs-t th,.hs-t td{padding-left:4px;padding-right:4px} .hs-t th:first-child{min-width:74px;padding-left:9px} }
  @media (hover:hover) and (pointer:fine){ .hs-g:hover,.hs-v:hover{box-shadow:inset 0 0 0 1.5px #BFD2EC} .hs-them:hover{background:#F6F8FC} }
  .hs-h button:focus-visible,.hs-g:focus-visible,.hs-v:focus-visible,.hs-them:focus-visible{outline:3px solid #2E8BDA;outline-offset:1px}`;
  document.head.appendChild(css);

  let X=null, so=0;                      // X: hồ sơ đang mở; so: số thứ tự lần mở, câu trả lời của lần mở cũ thì bỏ
  const KHO={};                          // ván đã tải, nhớ 2 phút: uid|game → {t,ds,het,last}
  const tenGame=(id,t)=>{ const g=(window.GAMES||[]).find(x=>x.id===id); return (g&&g.title)||t||id; };
  const okId=id=>/^[a-z0-9-]{2,40}$/.test(id||''), anhGame=(id,ngay)=>okId(id)?`<img src="${ROOT}games/${id}/assets/thumb.jpg" alt="" width="44" height="44" ${ngay?'':'loading="lazy" '}decoding="async">`:'';
  const s0=n=>Number(n||0).toLocaleString('vi-VN'), diem=(v,s)=>typeof v==='number'?(s&&v>0?'+':'')+v.toLocaleString('vi-VN'):esc(v);
  const truoc=ms=>{ const d=Math.floor(ms/864e5); return d>=365?Math.floor(d/365)+' năm trước':d>=30?Math.floor(d/30)+' tháng trước':d>=2?d+' ngày trước':H.ago(ms)+' trước'; };
  const hai=n=>String(n).padStart(2,'0'), ngay=t=>{ const d=new Date(t); return hai(d.getDate())+'/'+hai(d.getMonth()+1)+(d.getFullYear()!==new Date().getFullYear()?'/'+d.getFullYear():'')+' '+hai(d.getHours())+':'+hai(d.getMinutes()); };
  const KQ={1:'Thắng',0:'Thua',2:'Hòa'}, kq=k=>KQ[k]||'—';
  function av(p){ const a=p.av||'', z=/^z:/.test(a)?a.slice(2):Object.keys(CUNG).find(k=>!a&&p.bot&&CUNG[k]===String(p.name).replace(/\s+\d+$/,'')), u=z&&CUNG[z]?ROOT+'core/img/zodiac/'+z+'.webp?v=1':(!z&&window.PBGav?PBGav(a):null);
    return `<span class="hs-a" aria-hidden="true">${u?`<img src="${esc(u)}" alt="" loading="lazy" decoding="async">`:esc(!z&&a&&a.length<=8&&!/^a:/.test(a)?a:(String(p.name||'?').trim()[0]||'?').toUpperCase())}</span>`; }

  /* ---------- gom ván: ván có bảng tổng kết (cloud) + 30 ván gần nhất trong hồ sơ ---------- */
  function vanCu(h){ const opp=(Array.isArray(h.opp)?h.opp:[]).slice(0,15), p=[{name:X.v.name||X.info.name||'Người chơi',av:X.v.avatar||'',pts:h.pts,win:!!h.win}].concat(opp), d=p.map(x=>typeof x.pts==='number'?x.pts:null);
    return {t:+h.t||0,cu:1,game:h.game,k:h.win?1:(opp.some(o=>o&&o.win)?0:-1),m:+h.mins||0,i:0,p:p.map(x=>({name:String(x&&x.name||'?').slice(0,24),av:x&&x.av||'',bot:!!(x&&x.bot)})),w:p.map((x,i)=>i).filter(i=>p[i]&&p[i].win),d:d.every(x=>x!==null)?d:null,u:'điểm',s:0,x:null,r:[],g:''}; }
  const cuCua=id=>(Array.isArray(X.v.history)?X.v.history:[]).filter(h=>h&&h.t&&(!id||h.game===id)).map(vanCu).sort((a,b)=>b.t-a.t);
  function dsVan(id){ const K=KHO[X.uid+'|'+id]||{ds:[],het:false}, co=new Set(K.ds.map(x=>x.t)), min=K.ds.length?K.ds[K.ds.length-1].t:Infinity;
    return K.ds.concat(cuCua(id).filter(h=>!co.has(h.t)&&(K.het||h.t>min))).sort((a,b)=>b.t-a.t); }
  const han=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('cham')),ms))]);
  function taiVan(id,them){ const kh=X.uid+'|'+id, n=so; let K=KHO[kh]; if(K&&!them&&!K.loi&&Date.now()-K.t<NHO){ return ve(); }
    if(!K||!them) K=KHO[kh]={t:Date.now(),ds:[],het:false}; if(K.dang) return; K.dang=1; K.loi=0; ve();
    let q; try{ q=H.uref(X.uid).collection('van').doc(id).collection('tran').orderBy('t','desc'); if(K.last&&q.startAfter) q=q.startAfter(K.last); q=q.limit(TRANG); }catch(e){ K.dang=0; K.het=true; return ve(); }
    han(q.get({source:'server'}),15000).then(s=>{ (s.docs||[]).forEach(d=>{ const v=d.data()||{}, b=window.PBG_VAN&&PBG_VAN.mo(v.b); if(b&&v.t&&!K.ds.some(x=>x.t===v.t)) K.ds.push(Object.assign(b,{t:+v.t,game:id})); });
      K.last=s.docs&&s.docs.length?s.docs[s.docs.length-1].data().t:K.last; K.het=!s.docs||s.docs.length<TRANG; })
      .catch(e=>{ if(e&&e.code==='permission-denied') K.het=true; else K.loi=1; })   // máy chủ chưa mở phần này: vẫn dùng được 30 ván gần nhất
      .then(()=>{ K.dang=0; if(X&&n===so&&X.game===id) ve(); }); }

  /* ---------- ba màn ---------- */
  function dauTrang(ten,lui){ return `<div class="hs-h"><button type="button" data-hs-lui aria-label="Quay lại" ${lui?'':'hidden'}>${IC.lui}</button><b>${esc(ten)}</b><button type="button" data-pclose aria-label="Đóng">×</button></div>`; }
  function nutBan(){ const u=X.uid, fr=P.rel(u), o=Object.values(P.online).find(x=>x.uid===u), toi=P.user&&u===P.user.uid;
    const a=!P.user?`<button class="pbg-b g" data-l>Đăng nhập</button>`:toi?'':fr==='friend'?'<button class="pbg-b" disabled>Đã là bạn bè</button>':fr==='outgoing'?'<button class="pbg-b" disabled>Đã gửi lời mời</button>':fr==='incoming'?'<button class="pbg-b g" data-acc>Đồng ý kết bạn</button>':'<button class="pbg-b g" data-add>+ Kết bạn</button>';
    const b=P.user&&o&&o.id!==P.myId&&P.dangChoi(o)?H.cungPhong(o)?'':`<button class="pbg-b hen" data-inv ${H.daHen(o)?'disabled':''}>${H.daHen(o)?'Đã hẹn sau ván':'Hẹn sau ván này'}</button>`:P.room&&o&&o.id!==P.myId?'<button class="pbg-b y" data-inv>Mời vào phòng</button>':'';
    return `<div class="row2">${a}${b}</div>`+(P.user&&!toi&&P.openDM?'<div class="row2"><button class="pbg-b y" data-dmsg>💬 Nhắn tin</button>'+(P.challenge?'<button class="pbg-b hen" data-hen>⚔️ Hẹn đấu</button>':'')+'</div>':''); }
  function dongVan(x,coGame){ const toi=x.i>=0&&x.d?diem(x.d[x.i],x.s):'', voi=x.p.filter((p,i)=>i!==x.i).map(p=>p.name).join(', ');
    return `<button type="button" class="hs-v k${x.k}" data-hs-van="${x.t}" data-hs-g="${esc(x.game||'')}"><span class="hs-k">${kq(x.k)}</span><span class="t"><b>${coGame?esc(tenGame(x.game,x.ten)):ngay(x.t)}</b><small>${coGame?ngay(x.t):voi?'Với '+esc(voi):'Chơi một mình'}</small></span>${toi!==''?`<span class="hs-d">${toi}${x.u==='điểm'?' điểm':''}</span>`:''}${IC.toi}</button>`; }
  function manHoSo(){ const v=X.v||{}, st=v.stats||{}, g=+st.games||0, w=+st.wins||0, by=v.byGame||{}, ok=X.tt==='ok', o=Object.values(P.online).find(x=>x.uid===X.uid), on=H.liveUid(X.uid), c=x=>ok?x:'…';
    const L=Object.entries(by).filter(([k,x])=>x&&+x.games>0).sort((a,b)=>b[1].games-a[1].games), cat=X.het?L.length:6;
    let duoi='';
    if(!P.user) duoi='<div class="hs-cho">Đăng nhập để xem người này đã chơi những gì.</div>';
    else if(X.tt==='loi') duoi='<div class="hs-cho">Mạng yếu, chưa tải được hồ sơ.</div><button type="button" class="hs-them" data-hs-lai>Thử lại</button>';
    else if(X.tt==='khong') duoi='<div class="hs-cho">Tài khoản này không còn nữa.</div>';
    else if(ok){ const gan=(Array.isArray(v.history)?v.history:[]).filter(h=>h&&h.t).sort((a,b)=>b.t-a.t).slice(0,3).map(h=>Object.assign(vanCu(h),{ten:h.title}));
      duoi=(L.length?`<div class="pbg-h">Game đã chơi</div><div class="hs-l">`+L.slice(0,cat).map(([k,x])=>`<button type="button" class="hs-g" data-hs-game="${esc(k)}">${anhGame(k)}<span><b>${esc(tenGame(k,x.title))}</b><small>${s0(x.games)} ván · thắng ${s0(x.wins)}</small></span>${IC.toi}</button>`).join('')+'</div>'+(L.length>cat?`<button type="button" class="hs-them" data-hs-het>Xem cả ${L.length} game</button>`:''):'<div class="hs-cho">Chưa chơi ván nào.</div>')
        +(gan.length?`<div class="pbg-h">Ván gần đây</div><div class="hs-l">${gan.map(x=>dongVan(x,1)).join('')}</div>`:''); }
    const bac=v.prog&&P.prog?P.prog.badgeOf(v.prog):null, a=v.avatar||X.info.av;
    return dauTrang('Hồ sơ người chơi',0)+`<div class="hs-b"><div class="pbg-prof"><div class="hd">${P.prog&&v.prog?`<span class="pbg-avc">${P.prog.framedAv(a,60,v.prog)}${P.prog.capHTML?P.prog.capHTML(v.prog.xp||0):''}</span>`:H.avHTML(a,'')}<div><h3>${esc(v.name||X.info.name||'Người chơi')}</h3>${bac?`<div class="pj-bd" style="margin:2px 0"><img src="${esc(bac.badge)}" alt="" style="width:30px;height:30px">${esc(bac.full)}</div>`:''}<div class="st"><span class="pbg-dot ${on?'':'off'}"></span>${on?'Đang online'+(o&&o.game?' · '+esc(o.game)+H.xemA(o):''):'Offline'+(v.lastSeen?' · '+truoc(Date.now()-v.lastSeen):'')}</div></div></div>
      ${P.user&&(ok||X.tt==='tai')?`<div class="pbg-st"><div><b>${c(s0(g))}</b><span>Ván đã chơi</span></div><div><b>${c(s0(w))}</b><span>Ván thắng</span></div><div><b>${c((g?Math.round(w*100/g):0)+'%')}</b><span>Tỉ lệ thắng</span></div><div><b>${c(Math.floor((st.minutes||0)/60)+'g '+((st.minutes||0)%60)+'p')}</b><span>Thời gian chơi</span></div><div><b>${c(v.createdAt?new Date(v.createdAt).toLocaleDateString('vi-VN'):'—')}</b><span>Ngày tham gia</span></div><div><b>${c(L.length)}</b><span>Game đã chơi</span></div></div>`:''}
      ${X.tt==='khong'?'':nutBan()}${duoi}</div></div>`; }
  function manGame(){ const id=X.game, x=(X.v.byGame||{})[id]||{}, g=+x.games||0, w=+x.wins||0, K=KHO[X.uid+'|'+id]||{ds:[]}, D=dsVan(id), con=g-D.length;
    let cuoi=''; if(K.loi) cuoi='<div class="hs-cho">Mạng yếu, chưa tải được các ván.</div><button type="button" class="hs-them" data-hs-them>Thử lại</button>'; else if(K.dang) cuoi='<div class="hs-cho">Đang tải…</div>';
    else if(!K.het) cuoi='<button type="button" class="hs-them" data-hs-them>Xem thêm</button>'; else if(!D.length) cuoi='<div class="hs-cho">Các ván đã chơi không được lưu lại chi tiết.</div>'; else if(con>0) cuoi=`<p class="hs-n">Còn ${s0(con)} ván cũ hơn không được lưu chi tiết.</p>`;
    return dauTrang(tenGame(id,x.title),1)+`<div class="hs-b"><div class="pbg-prof"><div class="pbg-st"><div><b>${s0(g)}</b><span>Ván đã chơi</span></div><div><b>${s0(w)}</b><span>Ván thắng</span></div><div><b>${g?Math.round(w*100/g):0}%</b><span>Tỉ lệ thắng</span></div></div>${THIEU_THANG.includes(id)?'<p class="hs-n" style="margin:0 2px 10px!important">Các ván cũ của game này không ghi được thắng thua, nên số thắng có thể thiếu.</p>':''}<div class="pbg-h">Các ván đã chơi</div><div class="hs-l">${D.map(v=>dongVan(v)).join('')}</div>${cuoi}</div></div>`; }
  function bang(x){ const n=x.p.length, W=i=>x.w.includes(i), th=x.x||x.p.map((_,i)=>i).sort((a,b)=>W(b)-W(a)||(x.d&&typeof x.d[a]==='number'&&typeof x.d[b]==='number'?x.d[b]-x.d[a]:0)||a-b);
    const tong=x.d?(x.u==='điểm'?'Tổng điểm':x.u==='Đ'?'Tài sản':x.u==='phỉnh'?(x.s?'Phỉnh':'Phỉnh cuối ván'):x.u[0].toUpperCase()+x.u.slice(1)):'', o=(r,i)=>diem(r[1][i],0);
    const ngan=(x.d||[]).every(v=>diem(v,x.s).length<=6)&&x.r.every(r=>r[1].every(v=>String(diem(v,0)).split(/\s+/).every(c=>c.length<=7)));
    if(n<=4) return `<div class="hs-w"><table class="hs-t${ngan?' deu':''}"><tr><th></th>${th.map(i=>`<th scope="col" class="nguoi${W(i)?' thang':''}">${av(x.p[i])}<span class="ten">${esc(x.p[i].name)}</span>${W(i)?'<em>Thắng</em>':''}</th>`).join('')}</tr>${x.d?`<tr class="tong"><th scope="row">${esc(tong)}</th>${th.map(i=>`<td class="${W(i)?'thang':''}">${diem(x.d[i],x.s)}</td>`).join('')}</tr>`:''}${x.r.map(r=>`<tr><th scope="row">${esc(r[0])}</th>${th.map(i=>`<td class="${W(i)?'thang':''}">${o(r,i)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    return `<div class="hs-w"><table class="hs-t doc"><tr><th>Người chơi</th>${x.d?`<td>${esc(tong)}</td>`:''}${x.r.map(r=>`<td>${esc(r[0])}</td>`).join('')}</tr>${th.map(i=>`<tr class="${W(i)?'thang':''}"><th scope="row"><span class="o">${av(x.p[i])}<span class="ten">${esc(x.p[i].name)}${W(i)?'<em>Thắng</em>':''}</span></span></th>${x.d?`<td class="d">${diem(x.d[i],x.s)}</td>`:''}${x.r.map(r=>`<td>${o(r,i)}</td>`).join('')}</tr>`).join('')}</table></div>`; }
  function manVan(){ const x=X.van, ten=tenGame(x.game,x.ten||((X.v.byGame||{})[x.game]||{}).title);
    return dauTrang('Bảng tổng kết',1)+`<div class="hs-b"><div class="hs-kq">${anhGame(x.game,1)}<div><b>${esc(ten)}${x.k>=0?' · '+kq(x.k):''}</b><small>${ngay(x.t)}${x.m?' · '+x.m+' phút':''}</small>${x.g?`<small>${esc(x.g)}</small>`:''}</div></div>${bang(x)}${x.cu?`<p class="hs-n">Ván này chỉ lưu tên${x.d?' và điểm':''}, không có bảng chi tiết.</p>`:''}</div>`; }

  function ve(giuCuon){ const b=box(); if(!X||!b||!$('#pbg-login[data-prof]')) return; const cu=b.querySelector('.hs-b'), y=cu&&giuCuon!==0&&b._man===X.man?cu.scrollTop:(X.cuon&&X.cuon[X.man])||0;
    const h=X.man==='van'?manVan():X.man==='game'?manGame():manHoSo(); if(b._man===X.man&&b._h===h&&b.querySelector('.hs-h')) return; b._man=X.man; b._h=h; b.innerHTML=h; const n=b.querySelector('.hs-b'); if(n) n.scrollTop=y; }
  function sang(man,them){ const n=box()&&box().querySelector('.hs-b'); X.cuon=X.cuon||{}; if(n) X.cuon[X.man]=n.scrollTop; Object.assign(X,them||{}); X.cuon[man]=0; X.truoc=(X.truoc||[]).concat(X.man); X.man=man; ve(0); const l=$('#pbg-login [data-hs-lui]'); if(l) l.focus({preventScroll:true}); }
  function lui(){ const L=X.truoc||[]; if(!L.length) return; X.man=L.pop(); ve(0); }
  function dong(){ const L=$('#pbg-login'); L.classList.remove('open'); L.removeAttribute('data-prof'); so++; X=null; const b=box(); b._h=b._man=null; H.dongXong(); }
  function tai(){ const n=so; X.tt='tai'; ve(); if(!P.user||!P.db){ X.tt='khach'; return ve(); }
    han(H.uref(X.uid).get({source:'server'}),15000).then(d=>{ if(!X||n!==so) return; if(d.exists){ X.v=d.data()||{}; X.tt='ok'; } else X.tt='khong'; ve(); }).catch(()=>{ if(X&&n===so){ X.tt='loi'; ve(); } }); }
  function mo(uid,info){ if(!uid||!box()) return; so++; X={uid,info:info||{},v:{name:info&&info.name,avatar:info&&info.av},tt:'tai',man:'hoso',truoc:[],cuon:{}}; const L=$('#pbg-login'); L.setAttribute('data-prof','1'); box()._h=null; L.classList.add('open'); tai(); }

  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('#pbg-login[data-prof] button'); if(!t||!X||t.disabled) return; const h=a=>t.hasAttribute(a), o=()=>Object.values(P.online).find(x=>x.uid===X.uid), ten={name:X.v.name||X.info.name,av:X.v.avatar||X.info.av}, uid=X.uid;
    if(h('data-pclose')) return dong(); if(h('data-hs-lui')) return lui(); if(h('data-hs-lai')) return tai(); if(h('data-hs-het')){ X.het=1; return ve(); }
    if(h('data-hs-them')) return taiVan(X.game,1);
    if(h('data-hs-game')){ const id=t.dataset.hsGame; sang('game',{game:id}); return okId(id)?H.nap('van-dau.js?v=1',()=>window.PBG_VAN).catch(()=>{}).then(()=>{ if(X&&X.game===id) taiVan(id); }):void((KHO[uid+'|'+id]={t:Date.now(),ds:[],het:true}),ve()); }
    if(h('data-hs-van')){ const k=+t.dataset.hsVan, g=t.dataset.hsG, x=dsVan(g).concat(cuCua(g)).find(x=>x.t===k); if(x) sang('van',{van:x}); return; }
    if(h('data-l')){ dong(); return P.login(); }
    if(h('data-dmsg')){ dong(); return P.openDM(Object.assign({uid},ten)); } if(h('data-hen')){ dong(); return P.challenge(Object.assign({uid},ten)); }
    if(h('data-add')){ t.disabled=true; P.addFriend(uid,ten); return setTimeout(()=>X&&ve(),500); } if(h('data-acc')){ t.disabled=true; P.acceptFriend(uid); return setTimeout(()=>X&&ve(),500); }
    if(h('data-inv')){ const q=o(); if(q) H.invite(q.id); t.disabled=true; } });
  addEventListener('pbg-rel',()=>{ if(X&&X.man==='hoso'&&$('#pbg-login.open[data-prof]')) ve(); });
  window.PBG_HOSO={ mo, dong, dang:()=>X&&{man:X.man,uid:X.uid,tt:X.tt} };
})();
