/* HÀNH TRÌNH — core/prog.js
   Quà đăng nhập hằng ngày, kinh nghiệm (EXP), cấp, rank, xu, thành tích, tủ ảnh đại diện.
   Dữ liệu lưu trong users/{uid}.prog (1 trường dạng map). Được core/account.js nạp sau khi đăng nhập. */
(function(){
  const P=window.PBG; if(!P||P.prog) return;
  const ROOT=P.ROOT||'';
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=s=>document.querySelector(s);
  const IC=(n,s,cls)=>`<img class="pj-ic ${cls||''}" src="${ROOT}brand/ic/${n}.webp" alt="" style="width:${s||22}px;height:${s||22}px">`;

  /* ---------- RANK v2: theo thắng/thua, tính bằng SAO (kiểu Liên Quân), một rank chung ---------- */
  // rp = số sao tích lũy. Mỗi bậc thường có 4 hạng (IV→I); đủ số sao của hạng thì lên hạng kế tiếp.
  // Thắng +1 sao, thua −1 sao. Bậc thấp thua ít mất sao hơn. Tinh Anh và Thánh Đế là hạng đơn.
  const TIERS=[
    {k:1, uk:1,name:'Đồng',      bi:'k1',    col:'#c2773a',col2:'#7a4220'},
    {k:2, uk:2,name:'Bạc',       bi:'k2',    col:'#b9c3cf',col2:'#6c7787'},
    {k:3, uk:3,name:'Vàng',      bi:'k3',    col:'#f4c430',col2:'#a8740c'},
    {k:4, uk:4,name:'Bạch Kim',  bi:'k4',    col:'#6fe0d4',col2:'#2a8f8a'},
    {k:5, uk:4,name:'Ngọc Trai', bi:'k5',col:'#f3e3d3',col2:'#8a6f5a'},
    {k:6, uk:5,name:'Lam Ngọc',  bi:'k6',    col:'#5aa8ff',col2:'#2147b8'},
    {k:7, uk:5,name:'Lục Bảo',   bi:'k7', col:'#4cd37a',col2:'#16703a'},
    {k:8, uk:6,name:'Hắc Ngọc',  bi:'k8',    col:'#9a9ab8',col2:'#2a2a44'},
    {k:9, uk:6,name:'Hồng Ngọc', bi:'k9',    col:'#ff6fa3',col2:'#a8204f'},
    {k:10,uk:7,name:'Kim Cương', bi:'k10',  col:'#9fe8f5',col2:'#2a7f93'},
    {k:11,uk:7,name:'Tinh Anh',  bi:'k11',    col:'#b57bff',col2:'#5b2aa8'},
    {k:12,uk:8,name:'Thánh Đế',  bi:'k12',    col:'#ffd84a',col2:'#ff7a1e'}];
  // số sao mỗi HẠNG của từng bậc (Đồng … Kim Cương); Tinh Anh là một hạng đơn dài 220 sao rồi lên Thánh Đế
  const PER=[4,4,4,5,5,5,6,6,6,6], TA_STARS=220;
  const TS=PER.map(n=>n*4).concat([TA_STARS]);                                  // số sao cả bậc
  const START=[]; (()=>{ let x=0; TS.forEach(n=>{ START.push(x); x+=n; }); START.push(x); })();   // START[i] = sao bắt đầu bậc i; START[11]=Thánh Đế
  const DIV=['IV','III','II','I'], APEX1=START[10], APEX2=START[11], DECAY_FROM=START[9], DECAY_DAY=2;
  // Thua: cộng dồn "nợ sao" theo bậc, chia cho số đối thủ; đủ 1 thì mất đúng 1 sao. Đồng không mất, Bạc 4 lần thua mất 1 sao, Vàng 2 lần…
  const LOSSF=[0,0.25,0.5,0.75,1,1,1,1,1,1,1,1];
  // Trò nào cho sao, trò nào chỉ cho tinh túy: xem core/sao.js (nguồn duy nhất). Chưa có file thì tự nạp.
  if(!window.PBG_SAO){ const a=document.createElement('script'); a.src=ROOT+'core/sao.js?v=1'; document.head.appendChild(a); }
  const loai=id=>window.PBG_SAO?PBG_SAO.of(id):'sao', MAY_ES=50;
  const BOT_F=0.5, BOT_CAP=10;                                                 // đấu với máy: tinh túy của ván tính một nửa; thắng trò có sao được MAY_ES tinh túy (2 ván = 1 sao)
  const MIN_MINS=3;                                                // ván dưới 3 phút không tính rank (chống bỏ cuộc/cày ảo)
  const needXP=lv=>lv<20?Math.round(120+2.5*lv*lv):1800+50*(lv-20);   // cấp 1–19 lên nhanh; từ cấp 20 mỗi cấp cần ~30 ván (1800–2250 EXP)                       // EXP vẫn dùng cho cấp, xu, thành tích
  const MAXLV=30;                                   // cấp tối đa
  function lvl(xp){ let lv=1, x=xp||0; while(lv<MAXLV&&x>=needXP(lv)){ x-=needXP(lv); lv++; } return lv>=MAXLV?{lv,cur:needXP(lv),need:needXP(lv),max:true}:{lv,cur:x,need:needXP(lv)}; }
  const tierIdx=rp=>{ let i=0; while(i<11&&rp>=START[i+1]) i++; return i; };
  const fs=x=>{ const v=Math.round(x*10)/10; return (v%1===0?String(v):v.toFixed(1)).replace('.',','); };
  // nhận cả đối tượng prog (g) — trả về bậc rank hiện tại (chưa có rp thì là Đồng IV, 0 sao)
  function rtier(g){ g=g||{}; const rp=Math.max(0,Math.floor((+g.rp||0)+1e-6)); const i=tierIdx(rp), t=TIERS[i]; let sub='',lp,pct,div=0;
    if(i===11){ lp=rp-APEX2; pct=100; }
    else if(i===10){ lp=rp-APEX1; div=TS[10]; pct=Math.min(100,Math.round(lp*100/TS[10])); }
    else { div=PER[i]; const r=rp-START[i]; sub=DIV[Math.min(3,Math.floor(r/div))]; lp=r-Math.floor(r/div)*div; pct=Math.round(lp*100/div); }
    return Object.assign({},t,{sub,lp,pct,rp,div,full:t.name+(sub?' '+sub:''),badge:ROOT+'brand/rank/'+t.bi+'.webp'}); }
  const lpText=T=>T.k>=12?(Math.floor(T.lp)+' sao'):(Math.floor(T.lp)+'/'+T.div+' sao');

  // ---- tính sao sau mỗi ván xếp hạng ----
  /* Sao chỉ có số nguyên. Trả về lp = số sao đổi (−1, 0, +1), may = tinh túy thưởng khi thắng máy. */
  function rankGame(win,online,opt){ opt=opt||{}; const g=G(), rk=g.rk=g.rk||{w:0,l:0,pl:0,sh:0,ws:0,t:0}, k=loai(opt.game), T0=rtier(g);
    if(g.rp==null) g.rp=0; const khong=o=>Object.assign({delta:0,T0,T1:rtier(g),lp:0,may:0,skip:true,loai:k},o);
    if(opt.ngan) return khong({ngan:true});                                          // ván quá ngắn
    if(opt.draw){ rk.act=Date.now(); return khong({draw:true}); }                    // ván hòa: không cộng, không trừ sao
    if(!online){ const td=today(); g.bc=(g.bc&&g.bc.d===td)?g.bc:{d:td,n:0};   // chống cày với máy: mỗi ngày chỉ 10 ván với máy được tính
      if(g.bc.n>=BOT_CAP){ if(!g.bc.w){ g.bc.w=1; P.toast&&P.toast('Hôm nay bạn đã đủ '+BOT_CAP+' ván với máy được tính rank. Đấu với người thật để lên sao tiếp nhé!'); } return khong({cap:true}); }
      g.bc.n++; }
    const now=Date.now(), i0=tierIdx(g.rp), cuoc=window.PBG_SAO&&PBG_SAO.NUA.indexOf(opt.game)>=0;
    rk.t=now; rk.dt=now; rk.act=now;
    if(!cuoc){ rk.pl=(rk.pl||0)+1; if(win){ rk.w++; rk.ws=(rk.ws||0)+1; } else { rk.l++; rk.ws=0; } }
    if(k==='tt') return khong({skip:false});
    let d=0, may=0, iced=0, giu=0;
    if(win){ rk.sh=0; if(online) d=1; else may=MAY_ES; }
    else if(online){ const no=(rk.no||0)+(LOSSF[i0]==null?1:LOSSF[i0])/Math.max(1,(opt.n||2)-1); if(no>=0.999){ d=-1; rk.no=Math.max(0,Math.round((no-1)*1e4)/1e4); } else rk.no=Math.round(no*1e4)/1e4; }
    let np=g.rp+d;
    if(g.rp>=APEX2){ if(np<APEX2) np=APEX2; }                 // Thánh Đế: sàn là đầu Thánh Đế
    else { const floor=START[i0];
      if(np<floor&&floor>0){ if((rk.sh||0)<3){ rk.sh=(rk.sh||0)+1; np=floor; giu=1; } else if((g.frz||0)>0){ g.frz--; np=floor; iced=1; } else { rk.sh=0; np=floor-1; } } } // khiên: 3 lần được giữ bậc ở 0 sao; hết khiên thì dùng 1 băng giữ chuỗi
    if(np<0) np=0; d=np-g.rp; g.rp=np; rk.lg=d; return {delta:d,T0,T1:rtier(g),lp:d,may,loai:k,placed:false,iced,giu}; }
  // phai rank: từ Kim Cương trở lên, 14 ngày không chơi, mỗi ngày −2 sao (không thấp hơn đầu Kim Cương)
  // (tính cả ván đấu máy là có chơi; mỗi ngày quá hạn trừ đúng 2 sao, đồng hồ dời tiến theo số ngày đã trừ)
  function decay(){ const g=G(), rk=g.rk; if(!rk||g.rp==null||g.rp<DECAY_FROM||!(rk.t||rk.act)) return; const base=Math.max(rk.t||0,rk.dt||0,rk.act||0);
    const days=Math.floor((Date.now()-base)/864e5)-14; if(days>0){ g.rp=Math.max(DECAY_FROM,g.rp-DECAY_DAY*days); rk.dt=base+days*864e5; save(); } }


  /* ---------- HỆ THỐNG GỘP: Tinh túy là "nhiên liệu" nối rank với chuỗi ngày, nhiệm vụ, rương, giải tuần ---------- */
  // nhiệm vụ ngày: [khóa, tên, EXP, xu, tinh túy]
  const QUESTS=[['q1','Chơi 1 ván',10,10,6],['q2','Thắng 1 ván',30,25,10],['q3','Chơi online với người thật',40,30,18]];
  // hệ số tinh túy theo chuỗi ngày chơi
  const stMul=n=>n>=30?1.5:n>=14?1.3:n>=7?1.2:n>=3?1.1:1;
  // mốc chuỗi: thưởng tinh túy 1 lần cho mỗi mốc
  const ST_MS=[[7,40],[14,60],[30,100],[60,150],[100,250]];
  // thưởng giải tuần theo hạng: [xu, tinh túy]
  const LG_PRIZE=pos=>pos===1?[200,60]:pos===2?[120,40]:pos===3?[80,25]:pos<=10?[40,10]:[0,0];
  const LV_XU=30, LV_ES=10, lvMul=lv=>1+lv/100;   // lên cấp: +30 xu, +10 tinh túy; mỗi cấp cộng thêm 1% tinh túy mỗi ván (cấp 30: +30%)
  const fm=x=>String(Math.round(x*100)/100).replace('.',',');
  // cộng tinh túy; đủ 100 thì +1 sao. Trả về số sao được thêm.
  function pushEss(g,n,ngoai){ const rk=g.rk=g.rk||{w:0,l:0,pl:0,sh:0,ws:0,t:0}; if(g.rp==null) g.rp=0; rollWeek(g);
    rk.pe=rk.es||0; rk.es=(rk.es||0)+n; rk.eg=n; rk.an=1; let st=0; while(rk.es>=100){ rk.es-=100; st++; } rk.up=st; if(st) g.rp+=st; g.wes=(g.wes||0)+n-(ngoai||0); return st; }   // ngoai: phần không tính vào giải tuần (thưởng thắng máy)
  // thưởng tinh túy lẻ (rương, giải tuần): có báo lên hạng nếu qua bậc
  function bonusEss(n,why){ if(!n) return; const g=G(), T0=rtier(g), st=pushEss(g,n), T1=rtier(g); save(); refresh();
    if(st&&(T1.k>T0.k||T1.sub!==T0.sub)) later(()=>rankUp({T0,T1,lp:st,delta:st})); }
  // thông tin cho khối hiển thị (hub rank + thẻ Hành trình)
  function habit(){ const g=G(), t=today(), st=stShow(g), qd=g.qd===t, CI=chestInfo();
    const L=lvl(g.xp);
    return {st, hot:g.pd===t, mul:stMul(st), lv:L.lv, lmax:!!L.max, lpct:L.max?100:Math.round(L.cur*100/L.need), lmul:lvMul(L.lv), xu:g.xu||0, frz:g.frz||0, wes:(g.wk===weekId()?(g.wes||0):0), chest:{ready:CI.ready&&!CI.claimed, claimed:CI.claimed, hh:CI.hh},
      next:ST_MS.find(m=>m[0]>st)||null,
      daily:{claimed:g.day===t},
      qs:QUESTS.map(q=>({id:q[0],ok:!!(qd&&g[q[0]]),n:q[1],xp:q[2],xu:q[3],es:q[4]}))}; }

  // dữ liệu cho màn Chuỗi lửa (core/streak.js)
  // các ngày CÓ CHƠI ván (không tính ngày chỉ mở web). Dữ liệu cũ chưa có pdays: bù theo độ dài chuỗi hiện tại.
  function playDays(g){ const L=(Array.isArray(g.pdays)?g.pdays:[]).slice(), st=stShow(g); if(!g.pd||!st) return L;
    const first=L.length?L[0]:null, fm=s=>{ const a=s.split('-'); return Date.UTC(+a[0],+a[1]-1,+a[2]); }, ymd=ms=>{ const d=new Date(ms); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
    const end=first?fm(first)-864e5:fm(g.pd), add=[]; for(let i=0;i<st&&add.length+L.length<st;i++){ const k=ymd(end-i*864e5); if(L.indexOf(k)<0) add.unshift(k); } return add.concat(L); }
  function streakInfo(){ const g=G(), t=today(); return {st:stShow(g), best:Math.max(g.bst||0,stShow(g)), hot:g.pd===t, frz:g.frz||0, days:playDays(g), today:t, now:NOW(), next:ST_MS.find(m=>m[0]>stShow(g))||null, ms:ST_MS}; }
  function fsAll(){ const g=G(), t=today(), y=yest(); return Object.keys(P.friends||{}).filter(id=>P.friends[id].status==='friend'&&fsOf(id)>0).map(id=>{ const e=g.fs[id]; return {id, name:(P.friends[id]||{}).name||'Bạn', av:(P.friends[id]||{}).av, n:fsOf(id), done:e.l===t, risk:e.l===y}; }).sort((a,b)=>b.n-a.n); }

  /* ---------- rương quà tối ---------- */
  function chestInfo(){ const g=G(), t=today(); let h=0; const sd=((P.user&&P.user.uid)||'x')+t; for(let i=0;i<sd.length;i++) h=(h*31+sd.charCodeAt(i))>>>0;
    const hr=19+h%4, mn=h%60; const base=new Date(NOW()+7*3600e3); base.setUTCHours(hr,mn,0,0); const at=base.getTime()-7*3600e3;
    return {claimed:g.cd===t, ready:NOW()>=at, at:at+DRIFT, hh:String(hr).padStart(2,'0')+':'+String(mn).padStart(2,'0'), xu:20+h%31, xp:20, es:15+h%21}; }
  function chestOpen(){ const C=chestInfo(), g=G();
    const b=open(`<div class="pj-up">${IC('i-chest',96)}<div class="big">RƯƠNG QUÀ TỐI</div>
      ${C.claimed?'<div class="sub">Hôm nay bạn đã mở rương rồi. Tối mai lại có rương mới!</div>':C.ready?`<div class="sub">Rương đã mở! Bên trong có:</div><div class="pj-gain"><span class="pj-xu">+${C.xu}</span><span>${IC('i-exp',18)}+${C.xp} EXP</span><span>✦ +${C.es} tinh túy</span></div>`:`<div class="sub">Mỗi tối có 1 rương quà. Rương hôm nay mở lúc <b>${C.hh}</b> — quay lại nhận nhé!</div>`}
      ${(!C.claimed&&C.ready)?'<button class="pj-ok" data-ok>Mở rương</button>':''}
      ${(!C.claimed&&!C.ready&&window.Notification&&Notification.permission==='default')?'<button class="pj-ok alt" data-nt>Nhắc tôi khi rương mở</button>':''}</div>`);
    const ok=b.querySelector('[data-ok]'); if(ok) ok.onclick=()=>{ g.cd=today(); fly('+'+C.xu+' xu  +'+C.es+' tinh túy'); grant({xu:C.xu,xp:C.xp},'Rương quà tối'); bonusEss(C.es); try{ window.SFX&&SFX.play&&SFX.play('chime'); }catch(e){} close(); };
    const nt=b.querySelector('[data-nt]'); if(nt) nt.onclick=()=>{ try{ Notification.requestPermission().then(st=>{ if(st==='granted'){ P.toast&&P.toast('Sẽ nhắc bạn khi rương mở (nếu web còn mở).'); schedChest(); } }); }catch(e){} nt.remove(); }; }
  function schedChest(){ try{ const C=chestInfo(); if(C.claimed||C.ready||!window.Notification||Notification.permission!=='granted') return; const dt=C.at-Date.now(); if(dt>0&&dt<6*36e5) setTimeout(()=>{ try{ new Notification('Rương quà tối đã mở!',{body:'Vào 1 Ván Board Game mở rương nhận xu nào!',icon:ROOT+'brand/ic/i-chest.webp'}); }catch(e){} },dt); }catch(e){} }

  /* ---------- băng giữ chuỗi ---------- */
  function stShow(g){ const t=today(); if(!g.pd) return 0; if(g.pd===t||g.pd===yest()) return g.pst||0; const gap=dayDiff(g.pd,t)-1; return gap<=(g.frz||0)?(g.pst||0):0; }
  function buyFreeze(){ const g=G(); if((g.frz||0)>=2) return P.toast&&P.toast('Bạn đã có tối đa 2 băng giữ chuỗi rồi.');
    buy(200,'Băng giữ chuỗi — lỡ 1 ngày không chơi, chuỗi vẫn được giữ (tự dùng)',()=>{ g.frz=(g.frz||0)+1; save(); refresh(); P.toast&&P.toast('Đã mua 1 băng giữ chuỗi.'); }); }

  /* ---------- giải đấu tuần ---------- */
  async function leagueOpen(){ if(window.openLgPage){ try{ ov.classList.remove('open'); }catch(e){} return window.openLgPage(); } const g=G(); rollWeek(g); save();
    const b=open(`<h3>Giải đấu tuần</h3><div class="sub">Đua <b>tinh túy kiếm trong tuần</b> (thứ Hai → Chủ nhật): chơi với người thật, bàn đông, ván lâu và giữ chuỗi ngày thì tinh túy càng nhiều. Sang tuần mới, top nhận thưởng: hạng 1 <b>+200 xu và +60 tinh túy</b>, hạng 2 +120 xu +40 tinh túy, hạng 3 +80 xu +25 tinh túy, hạng 4–10 +40 xu +10 tinh túy.</div><div id="pj-lg" style="margin-top:8px"><div class="sub">Đang tải bảng đấu…</div></div>`);
    let rows=[]; try{ let qs; try{ qs=await P.db.collection('users').where('prog.wk','==',g.wk).orderBy('prog.wes','desc').limit(30).get(); }catch(e1){ qs=await P.db.collection('users').orderBy('prog.wes','desc').limit(30).get(); }
      qs.forEach(d=>{ const u=d.data()||{}; if(u.prog&&u.prog.wk===g.wk&&(u.prog.wes||0)>0) rows.push({uid:d.id,name:u.name||'Người chơi',av:u.avatar,prog:u.prog,xp:u.prog.wes||0}); }); }catch(e){}
    if(P.user&&!rows.some(r=>r.uid===P.user.uid)) rows.push({uid:P.user.uid,name:(P.prof&&P.prof.name)||'Bạn',av:P.prof&&P.prof.avatar,prog:g,xp:g.wes||0});
    rows.sort((x,y)=>y.xp-x.xp);
    const el=b.querySelector('#pj-lg'); if(!el) return;
    el.innerHTML=rows.slice(0,20).map((r,i)=>{ const T=rtier(r.prog); const me=P.user&&r.uid===P.user.uid;
      return `<div class="pj-lr ${me?'me':''}"><b class="no">${i+1}</b><span class="avv">${framedAv(r.av,26,r.prog)}</span><span class="nm">${esc(me?(r.name+' (bạn)'):r.name)}</span><img class="bgg" src="${T.badge}" alt="" title="${esc(T.full)}"><span class="xpp">✦ ${r.xp}</span></div>`; }).join('')||'<div class="sub">Tuần này chưa ai ghi điểm — chơi 1 ván để mở màn!</div>'; }
  async function weeklyPrize(){ const g=G(); rollWeek(g); if(!P.user||!P.db||!g.pwk||g.pwC||!((g.pwes||0)>0)) return; g.pwC=1; save();
    let pos=0, qerr=false; try{ const rows=new Map(), grab=async(f1,f2)=>{ let qs; try{ qs=await P.db.collection('users').where('prog.'+f1,'==',g.pwk).orderBy('prog.'+f2,'desc').limit(30).get(); }catch(e1){ qs=await P.db.collection('users').orderBy('prog.'+f2,'desc').limit(60).get(); }
        qs.forEach(d=>{ const u=d.data()||{}, pr=u.prog||{}; if(pr[f1]===g.pwk&&(pr[f2]||0)>0) rows.set(d.id,Math.max(rows.get(d.id)||0,pr[f2]||0)); }); };
      // người đã vào web từ tuần mới: điểm tuần trước nằm ở pwes; người CHƯA vào: điểm tuần trước vẫn còn ở wes (wk = tuần trước)
      await Promise.all([grab('pwk','pwes'),grab('wk','wes')]);
      const list=[...rows].map(([uid,xp])=>({uid,xp})).sort((x,y)=>y.xp-x.xp); pos=list.findIndex(r=>r.uid===P.user.uid)+1; }catch(e){ qerr=true; }
    if(qerr){ g.pwC=0; save(); return; }   // lỗi mạng: để lần sau thử lại, không mất thưởng
    if(!pos) return; const [xu,es]=LG_PRIZE(pos);
    if(xu) later(()=>{ const b=open(`<div class="pj-up">${IC('i-trophy',96)}<div class="big">GIẢI ĐẤU TUẦN</div><h3>Tuần trước bạn đứng hạng #${pos}!</h3><div class="pj-gain"><span class="pj-xu">+${xu}</span><span>✦ +${es} tinh túy</span></div><button class="pj-ok" data-ok>Nhận thưởng</button></div>`); try{ window.SFX&&SFX.play&&SFX.play('win'); }catch(e){} b.querySelector('[data-ok]').onclick=()=>{ grant({xu},'Giải đấu tuần #'+pos); bonusEss(es); close(); }; });
    else P.toast&&P.toast('Giải tuần trước bạn đứng hạng #'+pos+'. Tuần này cố lên nhé!'); }

  /* ---------- tủ ảnh đại diện ---------- */
  // how: free | tier:<k> | coin:<giá> | ach:<id> | daily
  const AVS=[
    ['meeple-xanh','Meeple Xanh','free'],['meeple-hong','Meeple Hồng','free'],['cao','Cáo Nhỏ','free'],['ech','Ếch Lá','free'],['gautruc','Gấu Trúc Xúc Xắc','free'],['gau','Gấu Khăn Len','free'],
    ['hiepsi','Hiệp Sĩ Bạc','tier:2'],['thobac','Thỏ Cung Thủ','tier:2'],['cuopbien','Mèo Cướp Biển','tier:3'],['meothantai','Mèo Thần Tài','tier:3'],['phapsu','Phù Thủy Sao','tier:4'],['congchua','Công Chúa Băng','tier:5'],['ninja','Gấu Mèo Ninja','tier:6'],['samurai','Hổ Samurai','tier:7'],['longvuong','Long Vương','tier:8'],
    ['phihanh','Mèo Phi Hành Gia','coin:150'],['caoboi','Cún Cao Bồi','coin:150'],['dauben','Chim Cánh Cụt Đầu Bếp','coin:250'],['robot','Robot Tí Hon','coin:300'],['matcarong','Ma Cà Rồng Tí Hon','coin:400'],['tienca','Nàng Tiên Cá','coin:500'],
    ['kylan','Kỳ Lân Cầu Vồng','daily'],['cumeo','Cú Thông Thái','ach:g5'],['sutu','Vua Sư Tử','ach:w50'],['vangmeeple','Meeple Vàng','ach:on1']
  ].map(([k,n,how])=>({k,n,how,id:'a:'+k,src:ROOT+'brand/av/'+k+'.webp'}));

  /* ---------- khung viền (vẽ SVG, nét sắc ở mọi màn hình) ---------- */
  // viewBox 0..140, ảnh đại diện là hình tròn tâm (70,70) bán kính 50
  const grad=(id,stops)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const ring=(g,w,ed)=>`<circle cx="70" cy="70" r="${52+w/2}" fill="none" stroke="url(#${g})" stroke-width="${w}"/><circle cx="70" cy="70" r="${52+w}" fill="none" stroke="${ed}" stroke-width="1.6"/><circle cx="70" cy="70" r="51.5" fill="none" stroke="${ed}" stroke-width="1.6"/>`;
  const gem=(x,y,r,c1,c2)=>`<g><path d="M${x} ${y-r}L${x+r*.85} ${y}L${x} ${y+r}L${x-r*.85} ${y}Z" fill="${c2}" stroke="#fff" stroke-width="1.2"/><path d="M${x} ${y-r}L${x+r*.85} ${y}L${x} ${y}Z" fill="${c1}" opacity=".9"/></g>`;
  const wing=(s,c1,c2,n)=>{ let p=''; for(let i=0;i<n;i++){ const y=58+i*9, l=34-i*5; p+=`<path d="M${70+s*58} ${y} q${s*l*.6} ${-12} ${s*l} ${-4-i*2} q${-s*l*.35} ${10} ${-s*l} ${10}z" fill="url(#${c1})" stroke="${c2}" stroke-width="1"/>`; } return p; };
  const crown=(c,ed,gemc)=>`<path d="M50 20l8 8 12-16 12 16 8-8-4 16H54z" fill="url(#${c})" stroke="${ed}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="70" cy="27" r="3.2" fill="${gemc}" stroke="#fff" stroke-width="1"/>`;
  const flames=(c)=>[...Array(10)].map((_,i)=>{ const an=i*36*Math.PI/180, x=70+Math.cos(an)*60, y=70+Math.sin(an)*60, d=an*180/Math.PI+90; return `<path d="M0 6q-6-8 0-18q6 10 0 18z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${d.toFixed(0)})" fill="${c}" opacity=".85"/>`; }).join('');
  const FRAMES=[
    {k:'f0',n:'Không khung',how:'free',svg:''},
    {k:'f1',n:'Khung Đồng',how:'tier:1',svg:`<defs>${grad('g1',['#f3b47a','#b8662f','#6f3a18'])}</defs>${ring('g1',8,'#5a2e12')}${[0,90,180,270].map(d=>`<circle cx="${70+Math.cos(d*Math.PI/180)*56}" cy="${70+Math.sin(d*Math.PI/180)*56}" r="3" fill="#ffcf9a"/>`).join('')}`},
    {k:'f2',n:'Khung Bạc Cánh',how:'tier:2',svg:`<defs>${grad('g2',['#ffffff','#c7cfda','#7b8696'])}</defs>${wing(1,'g2','#6b7584',3)}${wing(-1,'g2','#6b7584',3)}${ring('g2',8,'#5d6776')}${gem(70,17,6,'#cdeeff','#4aa8e8')}`},
    {k:'f3',n:'Khung Vàng Vương Miện',how:'tier:3',svg:`<defs>${grad('g3',['#fff3b0','#f2b928','#a8700a'])}</defs>${ring('g3',9,'#8a5a06')}${crown('g3','#8a5a06','#e8344a')}${gem(70,124,5,'#ffb3bd','#e8344a')}${gem(16,70,4,'#ffb3bd','#e8344a')}${gem(124,70,4,'#ffb3bd','#e8344a')}`},
    {k:'f4',n:'Khung Bạch Kim',how:'tier:4',svg:`<defs>${grad('g4',['#f4fffd','#8fe6dc','#2a8f8a'])}</defs>${wing(1,'g4','#1f6f6a',4)}${wing(-1,'g4','#1f6f6a',4)}${ring('g4',9,'#1f6f6a')}${[-30,0,30].map(d=>{ const an=(d-90)*Math.PI/180; return gem(70+Math.cos(an)*57,70+Math.sin(an)*57,d?5:7,'#e6fffc','#28c7c0'); }).join('')}`},
    {k:'f5',n:'Khung Kim Cương',how:'tier:5',svg:`<defs>${grad('g5',['#e4f2ff','#5aa8ff','#1d3fa8'])}</defs>${wing(1,'g5','#173a8f',4)}${wing(-1,'g5','#173a8f',4)}${ring('g5',10,'#173a8f')}${[...Array(12)].map((_,i)=>{ const an=i*30*Math.PI/180; return `<circle cx="${(70+Math.cos(an)*57).toFixed(1)}" cy="${(70+Math.sin(an)*57).toFixed(1)}" r="2.2" fill="#fff"/>`; }).join('')}${gem(70,14,8,'#ffffff','#7cc4ff')}`},
    {k:'f6',n:'Khung Tinh Anh',how:'tier:6',svg:`<defs>${grad('g6',['#f0e2ff','#b57bff','#4b1f9a'])}</defs>${flames('#b98cff')}${ring('g6',10,'#3d1880')}${gem(70,14,8,'#f3e6ff','#9b4dff')}${gem(18,88,5,'#f3e6ff','#9b4dff')}${gem(122,88,5,'#f3e6ff','#9b4dff')}`},
    {k:'f7',n:'Khung Cao Thủ',how:'tier:7',svg:`<defs>${grad('g7',['#ffc9a8','#e2402f','#6e1410'])}${grad('g7b',['#fff0b0','#e9a92b'])}</defs>${flames('#ff8a3d')}<path d="M34 34q-14-22-6-30q6 14 18 20z M106 34q14-22 6-30q-6 14-18 20z" fill="url(#g7b)" stroke="#7a3a08" stroke-width="1.2"/>${ring('g7',10,'#5a0f0c')}${crown('g7b','#7a3a08','#e8344a')}`},
    {k:'f8',n:'Khung Thách Đấu',how:'tier:8',svg:`<defs>${grad('g8',['#fffbe0','#ffd84a','#c0780e'])}${grad('g8w',['#ffffff','#f3ecff','#d6c7f5'])}<linearGradient id="g8r" x1="0" x2="1"><stop offset="0" stop-color="#ff5a7a"/><stop offset=".33" stop-color="#ffd84a"/><stop offset=".66" stop-color="#4ade80"/><stop offset="1" stop-color="#5aa8ff"/></linearGradient></defs>${wing(1,'g8w','#b8a6e0',5)}${wing(-1,'g8w','#b8a6e0',5)}<circle cx="70" cy="70" r="66" fill="none" stroke="url(#g8r)" stroke-width="2.5" opacity=".9"/>${ring('g8',10,'#9a5c06')}${crown('g8','#9a5c06','#5aa8ff')}${gem(70,124,6,'#fff','#ff5a7a')}`},
    {k:'fhoa',n:'Khung Vườn Hoa',how:'coin:400',svg:`<defs>${grad('gh',['#fff0f6','#ffb3d1','#e0608f'])}</defs>${ring('gh',8,'#b8406c')}${[...Array(8)].map((_,i)=>{ const an=i*45*Math.PI/180, x=70+Math.cos(an)*57, y=70+Math.sin(an)*57; return [0,72,144,216,288].map(d=>`<ellipse cx="${x.toFixed(1)}" cy="${(y-4).toFixed(1)}" rx="2.6" ry="4.2" fill="${i%2?'#fff':'#ffd1e3'}" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join('')+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#ffc93a"/>`; }).join('')}`},
    {k:'fsao',n:'Khung Dải Ngân Hà',how:'coin:800',svg:`<defs>${grad('gs',['#7b6cff','#2b1f7a','#120c3a'])}</defs>${ring('gs',10,'#0d0830')}${[...Array(14)].map((_,i)=>{ const an=i*25.7*Math.PI/180, rr=55+(i%3)*2; return `<path d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z" transform="translate(${(70+Math.cos(an)*rr).toFixed(1)} ${(70+Math.sin(an)*rr).toFixed(1)}) scale(${i%3?0.8:1.3})" fill="${i%2?'#fff':'#ffe27a'}"/>`; }).join('')}<circle cx="104" cy="26" r="7" fill="#ffe27a"/><circle cx="101" cy="23" r="6" fill="#2b1f7a"/>`}
  ];
  const frameSVG=(k,uid)=>{ const F=FRAMES.find(f=>f.k===k); if(!F||!F.svg) return ''; return `<svg class="pj-frm" viewBox="0 0 140 140" aria-hidden="true">${F.svg.replace(/id="(g\w+)"/g,(m,i)=>`id="${i}-${uid}"`).replace(/url\(#(g\w+)\)/g,(m,i)=>`url(#${i}-${uid})`)}</svg>`; };
  let FUID=0;
  function framed(avInner,k,size){ const pd=Math.round(size*.2); return `<span class="pj-fw" style="width:${size+2*pd}px;height:${size+2*pd}px;padding:${pd}px"><span class="pj-fi">${avInner}</span>${frameSVG(k,k+'s'+size)}</span>`; }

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
    {id:'ps7', n:'Lửa bền bỉ',        d:'Chơi game 7 ngày liên tiếp',   t:s=>s.pst>=7,    xp:150,xu:100},
    {id:'p50', n:'Lão làng',           d:'Chơi 50 ván',                  t:s=>s.games>=50, xp:200,xu:150},
    {id:'w50', n:'Nhà vô địch',        d:'Thắng 50 ván',                 t:s=>s.wins>=50,  xp:300,xu:200, av:'sutu'},
    {id:'f5',  n:'Hội bạn thân',       d:'Có 5 người bạn',               t:s=>s.fr>=5,     xp:80, xu:60}];

  /* ---------- quà 7 ngày ---------- */
  const DAILY=[{xu:50},{xu:50},{xu:50},{xu:50},{xu:50},{xu:50},{xu:50,av:'kylan'}];   // mỗi ngày đăng nhập +50 xu; đủ 7 ngày liền tặng thêm ảnh Kỳ Lân

  /* ---------- trạng thái ---------- */
  const today=()=>vnD();
  const yest=()=>vnD(NOW()-864e5);
  let DRIFT=0; const NOW=()=>Date.now()-DRIFT;
  const vnD=t=>{ const d=new Date((t==null?NOW():t)+7*3600e3); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
  async function clockSync(){ try{ if(!P.user||!P.db||!window.firebase||!firebase.firestore||!firebase.firestore.FieldValue) return;
    const ref=P.db.collection('users').doc(P.user.uid);
    await ref.set({prog:{tt:firebase.firestore.FieldValue.serverTimestamp()}},{merge:true});
    const d=await ref.get(); const tt=d.data()&&d.data().prog&&d.data().prog.tt; const ms=tt&&tt.toMillis?tt.toMillis():0;
    if(ms){ const dr=Date.now()-ms; if(Math.abs(dr)>5*60e3){ DRIFT=dr; refresh(); } } }catch(e){} }
    const dayDiff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
  const weekId=()=>{ const d=new Date(NOW()+7*3600e3); const m=new Date(d); m.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7)); return m.getUTCFullYear()+'-'+String(m.getUTCMonth()+1).padStart(2,'0')+'-'+String(m.getUTCDate()).padStart(2,'0'); };
  function rollWeek(g){ const w=weekId(); if(g.wk!==w){ if(g.wk){ g.pwk=g.wk; g.pwxp=g.wxp||0; g.pwes=g.wes||0; g.pwC=0; } g.wk=w; g.wxp=0; g.wes=0; } }
  const SNOW='<svg viewBox="0 0 24 24" width="17" height="17" style="vertical-align:-3px"><g stroke="#3fa9dd" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M12 3l-1.8 1.8M12 3l1.8 1.8M12 21l-1.8-1.8M12 21l1.8-1.8"/></g></svg>';
  function G(){ const pr=P.prof||{}; const g=pr.prog=pr.prog||{}; g.xp=g.xp||0; g.xu=g.xu||0; g.own=g.own||[]; g.ach=g.ach||{}; g.ws=g.ws||0; g.onw=g.onw||0; g.streak=g.streak||0; return g; }
  /* Lưu tiến độ. Luật Firebase chỉ cho xu TĂNG tối đa 700 mỗi lần ghi và cách lần tăng trước ít nhất 10 giây (mốc giờ máy chủ prog.xt).
     Vì vậy xu tăng được gửi dần: mỗi 12 giây tối đa +700, phần còn lại gửi ở lần sau (số xu trên máy vẫn hiện đủ). */
  const XU_STEP=700, XT_MS=12000; let srvXu=null, xuTm=null, xuTry=0;
  const lastXt=()=>{ try{ return +localStorage.getItem('pbg-xt:'+P.user.uid)||0; }catch(e){ return 0; } };
  /* ---------- NHIỀU TAB / NHIỀU MÁY CÙNG MỘT TÀI KHOẢN ----------
     Mỗi lần lưu là ghi cả khối prog, nên tab mở từ trước có thể ghi đè số mới của tab khác. Cách giữ: nhớ bản máy chủ gần nhất (base);
     tab khác vừa lưu thì đọc lại máy chủ rồi GỘP: số đếm cộng phần chênh của tab này, danh sách lấy hợp, còn lại ai đổi thì lấy của người đó.
     Lúc ghi chỉ gửi những mục tab này ĐÃ ĐỔI so với base; số đếm tăng thì gửi phần CỘNG THÊM (máy chủ tự cộng). Nhờ vậy tab khác ghi xen vào giữa
     lúc đọc và lúc ghi cũng không bị đè mất EXP, xu, rank vừa kiếm. Số giảm (tiêu xu, sang tuần mới về 0) vẫn ghi thẳng giá trị, vì luật cấm số âm. */
  const own=()=>P.own?P.own():!!(P.user&&P.prof), cl=o=>JSON.parse(JSON.stringify(o||{})), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const ADD=['xp','xu','wxp','wes','rp','rxp','onw','bg','frz'], PVK=()=>'pbg-pv:'+(P.user&&P.user.uid), rdPv=()=>{ try{ return localStorage.getItem(PVK())||''; }catch(e){ return ''; } };
  let base=null, pv='', syncing=null, dangGhi=0, choSync=false, docLai=false, docTm=null, docHong=0; const HAN_DOC=12e3;
  const conNo=()=>{ const m=P.prof.prog||{}; return Object.keys(m).some(k=>k!=='xt'&&k!=='tt'&&k!=='pet'&&m[k]!==undefined&&!((base||{})[k]===undefined&&rong(m[k]))&&!eq(m[k],(base||{})[k])); };   // còn mục nào trên máy chưa gửi lên
  const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  /* Pet: mọi ô chỉ tăng nên gộp = lấy số lớn hơn từng ô, hợp danh sách, chuỗi có mốc giờ đứng đầu thì lấy chuỗi lớn hơn */
  function petJoin(a,b){ if(a==null) return cl2(b); if(b==null) return cl2(a);
    if(typeof a==='number'&&typeof b==='number') return Math.max(a,b); if(typeof a==='string'&&typeof b==='string') return a>b?a:b;
    if(Array.isArray(a)&&Array.isArray(b)) return [...new Set(a.concat(b))].sort().reverse().slice(0,30);
    if(isO(a)&&isO(b)){ const o=cl(a); for(const k of Object.keys(b)) o[k]=petJoin(a[k],b[k]); return o; } return cl2(b); }
  P.petJoin=petJoin;
  function merge3(b,m,t,top){ const o=cl(t); for(const k of Object.keys(m)){ if(k==='xt'||k==='tt'||eq(m[k],b[k])) continue;
      if(top&&k==='pet'){ o[k]=petJoin(t[k],m[k]); continue; }
      if(t[k]===undefined||eq(t[k],b[k])) o[k]=cl2(m[k]);
      else if(typeof m[k]==='number'&&typeof t[k]==='number'&&(!top||ADD.indexOf(k)>=0)&&typeof (b[k]||0)==='number') o[k]=top?Math.max(0,t[k]+m[k]-(b[k]||0)):Math.max(t[k],m[k]);
      else if(Array.isArray(m[k])&&Array.isArray(t[k])) o[k]=t[k].concat(m[k].filter(x=>!t[k].some(y=>eq(x,y))));
      else if(isO(m[k])&&isO(t[k])) o[k]=merge3(isO(b[k])?b[k]:{},m[k],t[k],false);
      else o[k]=cl2(m[k]); } return o; }
  const cl2=x=>x===undefined?null:JSON.parse(JSON.stringify(x));
  function mark(){ try{ pv=Date.now()+':'+Math.random().toString(36).slice(2,8); localStorage.setItem(PVK(),pv); }catch(e){} }
  const rong=v=>v==null||v===0||v===''||(typeof v==='object'&&!Object.keys(v).length);
  /* set(merge) không bao giờ xóa mục cũ, nên bản đọc về mà MẤT mục mình đã biết là bản đọc dở: không được tin (25/12/2026: vật phẩm và EXP bị ghi đè bằng số 0) */
  const docDo=t=>!!base&&Object.keys(base).some(k=>k!=='xt'&&k!=='tt'&&k!=='pet'&&!rong(base[k])&&t[k]===undefined);
  let lanDo=0;
  /* những mục cần ghi, so với bản máy chủ gần nhất */
  function phanDoi(d,b,xu0){ const FV=window.firebase&&firebase.firestore&&firebase.firestore.FieldValue, o={}; for(const k of Object.keys(d)){ const v=d[k]; if(v===undefined) continue;
      if(k==='xt'){ o.xt=v; continue; }
      const c=k==='xu'?xu0:b[k]; if(k!=='xu'||xu0!=null){ if(eq(v,c)) continue; }
      if(b[k]===undefined&&rong(v)) continue;   // máy chủ chưa có mục này mà máy này cũng trống: đừng ghi, kẻo xóa mất đồ thật khi bản vừa đọc bị thiếu mục
      o[k]=FV&&FV.increment&&ADD.indexOf(k)>=0&&typeof v==='number'&&typeof c==='number'&&v>c?FV.increment(v-c):v; } return o; }
  /* máy chủ từ chối một lần ghi: trả base về như chưa ghi, để lần lưu sau gửi lại đúng phần đó */
  function traLai(cu,moi){ if(!base) return; for(const k of Object.keys(moi)){ if(eq(moi[k],cu[k])) continue; if(ADD.indexOf(k)>=0&&typeof base[k]==='number'&&typeof moi[k]==='number') base[k]-=moi[k]-(cu[k]||0); else if(eq(base[k],moi[k])){ if(cu[k]===undefined) delete base[k]; else base[k]=cl2(cu[k]); } } }
  const ghiXong=()=>{ dangGhi--; if(!dangGhi&&choSync){ choSync=false; syncProg(); } };
  function syncProg(){ if(syncing){ docLai=true; return syncing; }   /* tab khác vừa lưu trong lúc đang đọc: bản đang đọc có thể đã cũ, đọc thêm một lượt */
    if(dangGhi){ choSync=true; return Promise.resolve(); }   // còn lượt ghi chưa xong thì đọc về sẽ thiếu phần đó
    if(!own()||!P.db) return Promise.resolve(); const uid=P.user.uid, seen=rdPv(); clearTimeout(docTm);
    /* đang đọc thì mọi lượt lưu đều chờ, nên không được chờ mãi: quá HAN_DOC coi như đọc hỏng */
    return syncing=new Promise((ok,no)=>{ setTimeout(()=>no(new Error('đọc quá lâu')),HAN_DOC); P.db.collection('users').doc(uid).get({source:'server'}).then(ok,no); }).then(d=>{ docHong=0; if(!own()||P.user.uid!==uid||!d.exists) return; const v=d.data(), t=v.prog||{}, m=cl(P.prof.prog);
        if(docDo(t)){ if(lanDo<6) setTimeout(syncProg,400*Math.pow(2,lanDo++)); return false; } lanDo=0;
        const o=merge3(base||t,m,t,true), dirty=!eq(o,Object.assign(cl(t),{xt:o.xt,tt:o.tt})); P.prof=Object.assign({},v,{prog:o}); base=cl(t); srvXu=t.xu||0; pv=seen; refresh(); return dirty; })
      .then(x=>{ syncing=null; if(docLai){ docLai=false; syncProg(); } else if(x) save(); },e=>{ syncing=null; docLai=false;
        /* đọc hỏng (mạng chập chờn) mà còn điểm chưa gửi hoặc tab khác vừa lưu: tự đọc lại sau 3, 6, 12… tối đa 60 giây, không bỏ đó chờ ván sau */
        if(own()&&P.user.uid===uid&&(conNo()||rdPv()!==pv)) docTm=setTimeout(syncProg,Math.min(60e3,3000*Math.pow(2,docHong++))); }); }
  addEventListener('storage',e=>{ try{ if(e.key&&P.user&&e.key===PVK()&&own()&&base) setTimeout(syncProg,300); }catch(x){} });
  function wake(away){ if(!base||!own()) return; if(rdPv()!==pv||away>5*60e3) syncProg(); }
  function save(){ if(!own()||!P.db||syncing) return; if(base&&rdPv()!==pv){ syncProg(); return; }   // đang đồng bộ: xong sẽ tự lưu phần chưa lưu
    try{ const g=G(), xuGoc=srvXu; if(srvXu==null) srvXu=g.xu;
    const d=Object.assign({},g); delete d.xt; delete d.tt; delete d.pet; let more=0;   // Pet có đường ghi riêng (core/pet.js): bản cũ trên máy này không được đè Pet của máy khác
    if(d.xu>srvXu){ const wait=XT_MS-(Date.now()-lastXt());
      if(wait>0){ d.xu=srvXu; more=wait; }
      else { d.xu=Math.min(d.xu,srvXu+XU_STEP); if(d.xu<g.xu) more=XT_MS; const FV=window.firebase&&firebase.firestore&&firebase.firestore.FieldValue; if(FV&&FV.serverTimestamp) d.xt=FV.serverTimestamp(); try{ localStorage.setItem('pbg-xt:'+P.user.uid,String(Date.now())); }catch(e){} } }
    const prev=srvXu, uid0=P.user.uid, d0=cl(Object.assign({},d,{xt:undefined})); srvXu=d.xu;
    const cu=base, gui=cu?phanDoi(d,cu,xuGoc):d;
    if(Object.keys(gui).length){ const w=P.db.collection('users').doc(P.user.uid).set({prog:gui},{merge:true}); if(cu) base=cl(d0); dangGhi++;   // tính là đã gửi ngay lúc này, để lượt lưu kế tiếp không cộng trùng
      w.then(()=>{ xuTry=0; if(gui.xt!==undefined) try{ localStorage.setItem('pbg-xt:'+uid0,String(Date.now())); }catch(_){}   // đếm từ lúc máy chủ NHẬN: mạng chậm không làm lần sau bị từ chối
        if(P.user&&P.user.uid===uid0){ if(!base) base=cl(d0); if(rdPv()!==pv) choSync=true; mark(); } ghiXong(); }).catch(e=>{ srvXu=prev; if(cu&&P.user&&P.user.uid===uid0) traLai(cu,d0); ghiXong(); if(e&&/permission/i.test(e.code||e.message||'')&&xuTry<3){ xuTry++; try{ localStorage.setItem('pbg-xt:'+P.user.uid,String(Date.now())); }catch(_){} clearTimeout(xuTm); xuTm=setTimeout(save,xuTry===1?300:XT_MS+500); } }); }   // bị từ chối vì xu thì gửi lại ngay phần còn lại (EXP, nhiệm vụ…), xu đợi đủ giờ
    if(more){ clearTimeout(xuTm); xuTm=setTimeout(save,more+500); } }catch(e){} }
  function owns(a){ const g=G(); if(!a) return false; if(a.how==='free') return true; if(a.how.startsWith('tier:')) return rtier(g).uk>=+a.how.slice(5); return g.own.indexOf(a.k)>=0; }
  function ownsF(F){ const g=G(); if(F.how==='free') return true; if(F.how.startsWith('tier:')) return rtier(g).uk>=+F.how.slice(5); return g.own.indexOf('fr:'+F.k)>=0; }
  function curFrame(prog){ prog=prog||G(); if(prog.fr) return prog.fr; return 'f'+Math.max(1,rtier(prog).uk); }
  function avInner(av){ const u=window.PBGav&&PBGav(av); return u?`<img src="${esc(u)}" alt="" loading="lazy" decoding="async">`:esc(av||'👤'); }
  function framedAv(av,size,prog){ return framed(avInner(av),curFrame(prog),size); }
  function lockText(a){ const h=a.how; if(h.startsWith('tier:')) return 'Đạt rank '+(TIERS.find(t=>t.uk===+h.slice(5))||TIERS[0]).name; if(h.startsWith('coin:')) return h.slice(5)+' xu'; if(h==='daily') return 'Quà ngày thứ 7'; if(h.startsWith('ach:')){ const A=ACH.find(x=>x.id===h.slice(4)); return 'Thành tích: '+(A?A.n:''); } return ''; }
  function stats(){ const pr=P.prof||{}, s=pr.stats||{}, g=G(); return {games:s.games||0,wins:s.wins||0,ws:g.ws,onw:g.onw,ng:Object.keys(pr.byGame||{}).length,streak:g.streak,pst:g.pst||0,fr:Object.values(P.friends||{}).filter(f=>f.status==='friend').length}; }

  /* ---------- giao diện ---------- */
  const CSS=`
  .pj-row2{margin-top:7px;flex-wrap:wrap}
  .pj-btn.sm{padding:4px 10px;font-size:12.5px;gap:4px}
  .pj-st{display:inline-flex;align-items:center;gap:3px;font-weight:800;color:#b0b0b0}
  .pj-st.on{color:#e0612c}
  .pj-st img{filter:grayscale(1) opacity(.55)}
  .pj-st.on img{filter:none}
  .pj-qs{margin-top:7px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12.5px}
  .pj-qs .qh{width:100%;font-size:12.5px;color:#8a6a3a}
  .pj-qs .q{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#fff;border:1px solid #eadcbe;color:#5a4a30}
  .pj-qs .q.ok{background:#e9f6e4;border-color:#9ccf8a;color:#2f6b34;text-decoration:line-through}
  .pj-qs .q i{font-style:normal;color:#a8946a;font-size:11px}
  .pj-lr{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:10px}
  .pj-lr.me{background:#fff3dd;box-shadow:0 0 0 2px #f3a43c}
  .pj-lr .no{width:22px;text-align:center;color:#c66a00;flex:none}
  .pj-lr .nm{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .pj-lr .bgg{width:26px;height:26px;object-fit:contain;flex:none}
  .pj-lr .xpp{font-weight:800;color:#2a7fb8;display:inline-flex;gap:3px;align-items:center;flex:none}
  .pj-ok.alt{background:#fff;color:#c66a00;border:2px solid #f3a43c}

  .pj-bd{display:inline-flex;align-items:center;gap:4px;font-weight:800}
  .pj-bd img{width:22px;height:22px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
  .pj-tabs{flex-wrap:wrap}
  .pj-cb{display:block;width:46px;height:64px;margin:2px auto 4px;border-radius:6px;border:2px solid #cfc8b8;background:repeating-linear-gradient(45deg,#ff7aa8 0 6px,#ff5f8f 6px 12px);position:relative;box-shadow:0 3px 8px rgba(0,0,0,.25)}.pj-cb i{position:absolute;inset:4px;border-radius:3px;border:1.5px solid rgba(255,255,255,.7)}.pj-cb i.d{background:linear-gradient(135deg,rgba(138,92,246,.55),rgba(255,95,143,.2))}
  .pj-tbp{display:block;width:76px;height:46px;margin:6px auto 8px;border-radius:999px;background:linear-gradient(180deg,#999,#555);position:relative;box-shadow:0 4px 10px rgba(0,0,0,.3)}.pj-tbp i{position:absolute;inset:4px 5px;border-radius:999px;background:repeating-linear-gradient(90deg,#d8d0c0 0 8px,#c8bea8 8px 16px)}
  .pj-sp{border:1px solid #eadfcb;border-radius:14px;padding:8px 10px;margin:8px 0;background:#fffaf0}.pj-sp .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.pj-sp .ok{color:#2e7d32;font-weight:bold;font-size:14px}.pj-sp .e{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:30px;line-height:1}
  .pj-ok.sm{padding:6px 12px;font-size:14px;margin:0;width:auto;display:inline-flex;align-items:center;gap:4px}
  .pj-wal .bal{display:flex;align-items:center;justify-content:center;gap:8px;font-size:34px;color:#a86a00;margin:4px 0 8px}.pj-wal .bal span{font-size:18px}
  .pj-ref{background:#eef8ec;border:1px solid #bfe1b8;border-radius:12px;padding:8px 12px;margin:0 0 8px;font-size:15px;color:#24461f}.pj-ref .s{font-size:14px;margin:2px 0 6px}.pj-ref .r{display:flex;gap:6px;align-items:center}.pj-ref input{flex:1;min-width:0;border:1px solid #bfe1b8;border-radius:10px;padding:6px 8px;font-size:13px;background:#fff}
  .pj-wal .how{background:#fff7e3;border:1px solid #efdcb1;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.5;color:#5a4630}
  .pj-xl{max-height:260px;overflow:auto;border:1px solid #eadfcb;border-radius:12px}.pj-xl .r{display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid #f1e8d6;font-size:14px}.pj-xl .r:last-child{border:0}.pj-xl .w{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pj-xl .t{color:#9a8a72;font-size:12px}.pj-xl b.p{color:#2e7d32}.pj-xl b.m{color:#c62828}
  .pj-buys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 6px}.pj-buyb{border:2px solid #c9a227;background:#fff;border-radius:12px;padding:9px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;color:#3a2a18}.pj-buyb b{font-size:17px;color:#7f1a21}.pj-buyb span{font-size:12px;color:#7a6a4a}.pj-buyb:hover:not(:disabled){background:#fff3cf}.pj-buyb:disabled{opacity:.38;cursor:not-allowed;border-color:#bbb}.pj-buyn{font-size:12px;color:#7a6a4a;margin:4px 0 0}@media(max-height:430px){.pj-buy svg{display:none}.pj-buy h3{margin:0 0 2px;font-size:16px}.pj-buy p{margin:2px 0;font-size:12px}.pj-buys{grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 0 4px}.pj-buyb{padding:6px 2px}.pj-buyb b{font-size:14px}.pj-buyb span{font-size:10px}}
  .pj-bbar{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:rgba(14,18,28,.94);color:#f2f4f8;border:1px solid rgba(255,214,107,.55);border-radius:999px;padding:8px 10px 8px 16px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:15px "Times New Roman",serif;max-width:calc(100vw - 20px)}.pj-bbar b{color:#ffd86b}
  .pj-bblk{position:fixed;inset:0;z-index:70;background:rgba(6,8,14,.78);display:flex;align-items:center;justify-content:center;padding:16px}.pj-bblk .bx{background:#fffaf0;color:#3a2a18;border-radius:20px;max-width:420px;padding:20px 22px;text-align:center;font:16px/1.5 "Times New Roman",serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}.pj-bblk h3{margin:6px 0}.pj-bblk .pj-ok{display:inline-block;text-decoration:none}
  .pj-xu{display:inline-flex;align-items:center;gap:4px;font-weight:800;color:#a86a00;vertical-align:middle;line-height:1;position:relative;top:-1px}
  .pj-xu::before{content:"";flex:none;width:18px;height:18px;background:url(${ROOT}brand/ic/i-coin.webp) center/contain no-repeat}
  .pj-ic{object-fit:contain;vertical-align:middle;filter:drop-shadow(0 1px 1px rgba(0,0,0,.2))}
  .pj-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px}
  .pj-card{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#fff8ea,#ffeccc);border:1.5px solid #f3d29a;color:#2b2140;box-sizing:border-box}
  .pj-card .bg{width:64px;height:64px;flex:none;object-fit:contain;filter:drop-shadow(0 3px 5px rgba(0,0,0,.25))}
  .pj-card .i{flex:1;min-width:0}
  .pj-card .rk{font:800 17px/1.15 "Baloo 2","Be Vietnam Pro",sans-serif}
  .pj-cap{position:relative;flex:none;display:inline-grid;place-items:center;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 50% 32%,#fff,#E3EEFF);box-shadow:0 2px 6px rgba(30,70,150,.22);box-sizing:border-box}
  .pj-cap svg{position:absolute;inset:0;width:100%;height:100%}.pj-cap circle{fill:none;stroke-width:5.5}.pj-cap .n{stroke:#C9DAF6}.pj-cap .c{stroke:#2F7BEA;stroke-linecap:round}
  .pj-cap b{position:relative;display:block!important;margin:-9px 0 0!important;font:800 21px/1 "Baloo 2","Be Vietnam Pro",sans-serif!important;color:#1B4FA8!important}.pj-cap>i{position:absolute;left:0;right:0;bottom:11px;text-align:center;font:800 8.5px/1 "Be Vietnam Pro",sans-serif;letter-spacing:.06em;color:#5C7FB8}
  .pbg-avc{position:relative;flex:none;margin-bottom:8px}.pbg-avc .pj-cap{position:absolute;right:-3px;bottom:-14px;width:36px;height:36px;border:2px solid #fff}.pbg-avc .pj-cap b{margin:0!important;font-size:15px!important}.pbg-avc .pj-cap>i{display:none}
  .pj-up .pj-cap{margin:6px auto 2px}
  .pj-card .lv{font-size:12.5px;color:#6b5a78;margin:2px 0 4px}
  .pj-bar{height:9px;border-radius:9px;background:#f1e3c8;overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.12)}
  .pj-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ffb23e,#ff7a1e)}
  .pj-row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
  #pj-hub .pj-row{display:grid;grid-template-columns:repeat(3,1fr)}
  #pj-hub .pj-btn{min-width:0;font-size:12px;padding:7px 4px;flex-direction:column;gap:3px;line-height:1.2}
  #pj-hub .pj-btn .pj-ic{width:26px!important;height:26px!important}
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
  .pj-av.lk img{filter:grayscale(1) brightness(.75)}.pj-shop .pj-av.lk img{filter:none}.pj-shop .pj-av.lk::before{display:none}
  .pj-av.lk::before{content:"";position:absolute;top:24px;left:50%;transform:translateX(-50%);width:30px;height:30px;background:url(${ROOT}brand/ic/i-lock.webp) center/contain no-repeat;z-index:1}
  .pj-av .lt{font-size:10.5px;color:#a0522d;font-weight:800}
  .pj-av .em{font-size:40px;width:70px;height:70px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#f3ead6}
  .pj-h{font:800 15px "Baloo 2",sans-serif;margin:14px 0 8px;color:#2b2140}
  .pj-ach{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:#fff;box-shadow:0 0 0 1.5px #ead9b8;margin-bottom:6px}
  .pj-ach .ic{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:#f1e6d2;flex:none}
  .pj-ach.ok .ic{background:linear-gradient(135deg,#ffe08a,#ffb23e)}
  .pj-ach .t{flex:1;font-size:13px} .pj-ach .t b{display:block;font-size:14px}
  .pj-ach .rw{font-size:12px;color:#6b5a78;display:grid;grid-template-columns:56px 92px;align-items:center;justify-items:start;column-gap:4px;flex:none}
  .pj-ach .rw>span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;line-height:1}
  .pj-ach .rw .pj-ic{vertical-align:middle}
  .pj-ach .rw .av{grid-column:1/-1;justify-self:end;font-size:11.5px;color:#7c4dbb;margin-top:3px}
  @media(max-width:480px){.pj-ach .rw{grid-template-columns:auto;justify-items:end;row-gap:4px;font-size:11.5px}.pj-ach .rw>span:empty{display:none}}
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
  #pbg-fab .pj-fx .pj-st{margin-left:3px;color:#ffb066;font-size:13px}#pbg-fab .pj-fx .pj-st.on{color:#ffd9a8}#pbg-fab .pj-fx .pj-st img{width:17px;height:17px}
  @media(max-width:1500px) and (min-width:861px){.pj-chip .l{display:none}}
  @media(max-width:600px){.pj-chip{height:38px;padding:0 9px 0 4px;font-size:12.5px;gap:4px}.pj-chip img.b{width:28px;height:28px}.pj-chip .l{display:none}}
  .me-av.pj-meav{overflow:visible!important;border:0!important;background:none!important}
  .pj-fw{position:relative;display:inline-flex;flex:none;box-sizing:border-box}
  .pj-fi{width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#f3ead6;font-size:28px}
  .pj-fi img{width:100%;height:100%;object-fit:cover}
  .pj-frm{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}
  .pj-tabs{display:flex;gap:6px;justify-content:center;margin:4px 0 6px}
  .pj-tabs button{border:0;border-radius:999px;padding:8px 16px;font:800 14px "Be Vietnam Pro",sans-serif;background:#f1e6d2;color:#5a4630;cursor:pointer}
  .pj-tabs button.on{background:linear-gradient(180deg,#ffa53e,#ff7a1e);color:#fff}
  .pj-av .pj-fw{margin:2px 0 4px}
  body.fx-off .pj-day.now,body.fx-off #pj-ov .bx,body.fx-off .pj-up img.bg{animation:none!important}
  @media (prefers-reduced-motion:reduce){.pj-day.now,#pj-ov .bx,.pj-up img.bg,.pj-fly{animation:none!important}}
  @media(max-width:420px){#pj-ov{padding:8px}#pj-ov .bx{padding:14px 12px;border-radius:18px}#pj-ov h3{font-size:19px}.pj-avs{grid-template-columns:repeat(3,1fr);gap:8px}.pj-av img{width:60px;height:60px}.pj-av{font-size:11px}}
  @media(max-height:520px) and (orientation:landscape){#pj-ov .bx{max-height:96vh;width:min(760px,100%)}.pj-days{grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.pj-day.big{grid-column:auto}.pj-day{min-height:78px;padding:6px 2px}.pj-day .rw{font-size:11.5px}.pj-day .rw .pj-ic{width:14px!important;height:14px!important}.pj-day small{font-size:10px}}
  .pbg-av.fr,.me-av.fr,#pbg-fab .av.fr{box-shadow:0 0 0 2.5px var(--pjf,#c2773a),0 0 8px var(--pjf,#c2773a)!important}
  @media(max-width:520px){.pj-days{grid-template-columns:repeat(3,1fr)}.pj-day.big{grid-column:span 3}.pj-tiers{grid-template-columns:repeat(4,1fr)}.pj-tier img{width:46px;height:46px}}`;
  const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
  const ov=document.createElement('div'); ov.id='pj-ov'; ov.innerHTML='<div class="bx"></div>'; document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov&&!ov.dataset.lock) close(); });
  function open(html,lock){ ov.querySelector('.bx').innerHTML=(lock?'':'<button class="x" data-x>×</button>')+html; ov.dataset.lock=lock?'1':''; ov.classList.add('open'); const x=ov.querySelector('[data-x]'); if(x) x.onclick=close; return ov.querySelector('.bx'); }
  function close(){ ov.classList.remove('open'); const q=queue.shift(); if(q) setTimeout(q,250); }
  const queue=[]; const later=f=>{ if(ov.classList.contains('open')) queue.push(f); else f(); };
  const chuSao=s=>window.PBG_SAO&&PBG_SAO.chu?PBG_SAO.chu(s):esc(s);
  function fly(txt,el){ const f=document.createElement('div'); f.className='pj-fly'; f.innerHTML=chuSao(txt);
    if(el){ const r=el.getBoundingClientRect(); f.style.left=(r.left+r.width/2-40)+'px'; f.style.top=(r.top-10)+'px'; }
    else f.style.visibility='hidden';   /* không có nút gốc: đặt ở phía trên, tránh đè chữ trong hộp thoại giữa màn hình */
    document.body.appendChild(f);
    if(!el){ const w=f.offsetWidth||180; f.style.left=Math.round(Math.max(8,(innerWidth-w)/2))+'px'; f.style.top=Math.round(Math.max(54,innerHeight*0.14))+'px'; f.style.visibility=''; }
    setTimeout(()=>f.remove(),1700); }
  const rwHTML=r=>[r.xu?`<span class="pj-xu">+${r.xu}</span>`:'<span></span>',r.xp?`<span>${IC('i-exp',18)}+${r.xp} EXP</span>`:'<span></span>'].join(' ');

  /* ---------- VÍ XU: mọi khoản cộng/trừ đi qua đây và được ghi vào lịch sử ---------- */
  function wallet(n,why){ n=Math.round(+n||0); if(!n) return; obPush(n,0,why); const g=G(); g.xu=Math.max(0,(g.xu||0)+n); g.xl=Array.isArray(g.xl)?g.xl:[]; g.xl.unshift({t:NOW(),n,w:String(why||'').slice(0,60)}); if(g.xl.length>40) g.xl.length=40; }

  /* ---------- NGÂN HÀNG XU TRÊN MÁY CHỦ (khi đã bật máy chủ riêng) ----------
     Mọi thay đổi xu/EXP xếp vào hàng chờ, gửi lên máy chủ; máy chủ kiểm hạn mức rồi trả số dư thật.
     Số dư trên máy người chơi luôn = số dư máy chủ + các giao dịch chưa gửi kịp. */
  const BAPI=()=>window.PBG_API||'';
  let OBX=null, OBU=null, obT=null, obBusy=false, bankWarn={};
  const OBK=()=>'pbg-obx:'+(P.user&&P.user.uid);
  function obLoad(){ const u=P.user&&P.user.uid; if(OBX&&OBU===u) return OBX; OBU=u; try{ OBX=JSON.parse(localStorage.getItem(OBK())||'[]'); if(!Array.isArray(OBX)) OBX=[]; }catch(e){ OBX=[]; } return OBX; }
  function obSave(){ try{ localStorage.setItem(OBK(),JSON.stringify(obLoad().slice(-300))); }catch(e){} }
  function obPush(n,xp,why){ if(!BAPI()||!P.user) return; obLoad().push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),n:n||0,xp:xp||0,why:String(why||'').slice(0,80)}); obSave(); clearTimeout(obT); obT=setTimeout(obFlush,1200); }
  async function bankCall(path,body){ const tok=await P.user.getIdToken(); const r=await fetch(BAPI()+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify(body||{})}); if(!r.ok) throw new Error('bank '+r.status); return r.json(); }
  function bankMe(){ const pr=P.prof||{}; return {name:pr.name||'',av:pr.avatar||''}; }
  function obApply(r){ if(!r||r.xu==null) return; const g=G(), pend=obLoad();
    const nx=Math.max(0,r.xu+pend.reduce((s,t)=>s+(t.n||0),0)), nxp=Math.max(0,r.xp+pend.reduce((s,t)=>s+(t.xp||0),0));
    const ch=nx!==g.xu||nxp!==g.xp; g.xu=nx; g.xp=nxp; P.bank={on:true,banned:!!r.banned,used:r.used,caps:r.caps,day:r.day};
    if(r.banned&&!bankWarn.ban){ bankWarn.ban=1; setTimeout(()=>P.toast&&P.toast('Tài khoản của bạn đang bị khoá cộng xu. Liên hệ quản trị viên nếu có nhầm lẫn.'),800); }
    if(ch){ srvXu=null; save(); refresh(); } }
  async function obFlush(){ if(obBusy||!BAPI()||!P.user) return; const L=obLoad(); if(!L.length) return; obBusy=true; const batch=L.slice(0,50);
    try{ const r=await bankCall('/api/tx',Object.assign({tx:batch},bankMe())); const ids=new Set(batch.map(b=>b.id)); OBX=obLoad().filter(t=>!ids.has(t.id)); obSave();
      const cut=(r.res||[]).filter(x=>x.r&&x.r.ok===0&&!x.r.dup); if(cut.length&&!bankWarn[r.day]){ bankWarn[r.day]=1; setTimeout(()=>P.toast&&P.toast('Hôm nay bạn đã nhận đủ hạn mức xu/EXP. Phần vượt sẽ không được cộng, mai nhận tiếp nhé!'),600); }
      obApply(r); }
    catch(e){ clearTimeout(obT); obT=setTimeout(obFlush,15000); }
    obBusy=false; if(obLoad().length) { clearTimeout(obT); obT=setTimeout(obFlush,600); } }
  async function bankStart(){ if(!BAPI()||!P.user) return; try{ const r=await bankCall('/api/me',bankMe()); obApply(r); obFlush(); }catch(e){ setTimeout(bankStart,30000); } }
  addEventListener('pagehide',()=>{ try{ if(BAPI()&&P.user&&obLoad().length) obFlush(); }catch(e){} });
  /* ---------- cộng thưởng (có báo lên cấp / lên rank) ---------- */
  function grant(r,why){ const g=G(); rollWeek(g); const L0=lvl(g.xp);
    let ex=0; if(L0.max&&(r.xp||0)>0){ ex=Math.floor(r.xp/10); }                 // đã max cấp: EXP thừa đổi thành xu (10 EXP = 1 xu)
    g.xp+=r.xp||0; g.wxp=(g.wxp||0)+(r.xp||0); if(r.xp>0) obPush(0,r.xp,why||'EXP'); wallet(r.xu||0,why||'Phần thưởng'); wallet(ex,'EXP thừa đổi xu'); if(r.av&&g.own.indexOf(r.av)<0) g.own.push(r.av);
    const L1=lvl(g.xp), T1=rtier(g), gained=L1.lv-L0.lv; if(gained>0) wallet(gained*LV_XU,'Lên cấp '+L1.lv);   // mỗi cấp mới: +xu và +tinh túy
    save(); refresh();
    if(gained>0){ later(()=>levelUp(L1,T1,false,gained)); bonusEss(gained*LV_ES); }
    if(ex) setTimeout(()=>P.toast&&P.toast('Đã max cấp '+MAXLV+': EXP thừa đổi thành +'+ex+' xu'),600); }

  function levelUp(L,T,newTier,gained){ const un=newTier?AVS.filter(a=>a.how==='tier:'+T.k):[];
    const b=open(`<div class="pj-up"><img class="bg" src="${T.badge}" alt=""><div class="big">${newTier?'LÊN RANK!':'LÊN CẤP!'}</div><h3>${esc(T.full)}</h3>${capHTML(G().xp)}${gained?`<div class="pj-gain"><span class="pj-xu">+${gained*LV_XU}</span><span>✦ +${gained*LV_ES} tinh túy</span><span>Tinh túy mỗi ván +${L.lv}%</span></div>`:''}
      ${un.length?`<div class="sub">Mở khóa ảnh đại diện mới:</div><div style="display:flex;justify-content:center;gap:10px">${un.map(a=>`<div class="pj-av"><img src="${a.src}" alt=""><span>${esc(a.n)}</span></div>`).join('')}</div>`:'<div class="sub">Chơi tiếp để leo rank cao hơn!</div>'}
      <button class="pj-ok" data-ok>Tuyệt vời!</button></div>`);
    try{ window.SFX&&SFX.play&&SFX.play('win'); }catch(e){} b.querySelector('[data-ok]').onclick=close; }

  const rOrd=T=>T.k*10+Math.max(0,DIV.indexOf(T.sub));
  function rankPay(T0,T1){ const g=G(); const best=g.rkb!=null?g.rkb:rOrd(T0), o=rOrd(T1); if(o<=best) return 0;
    const pay=Math.floor(o/10)>Math.floor(best/10)?200:50; g.rkb=o; wallet(pay,'Lên rank '+T1.full); save(); refresh(); return pay; }
  function rankUp(R){ const pay=R.placed?0:rankPay(R.T0,R.T1); const T=R.T1, up=R.T1.k>R.T0.k, un=up?AVS.filter(a=>a.how==='tier:'+T.uk&&T.uk>R.T0.uk):[];
    const title=R.placed?'XẾP HẠNG XONG!':(up?'LÊN BẬC RANK!':'THĂNG HẠNG!');
    const b=open(`<div class="pj-up"><img class="bg" src="${T.badge}" alt=""><div class="big">${title}</div><h3>${esc(T.full)}</h3>${window.PBG_SAO?PBG_SAO.hang(T.lp,T.div):''}<div class="sub">${esc(lpText(T))}</div>${pay?`<div class="pj-gain"><span class="pj-xu">+${pay}</span></div>`:''}
      ${un.length?`<div class="sub">Mở khóa ảnh đại diện mới:</div><div style="display:flex;justify-content:center;gap:10px">${un.map(a=>`<div class="pj-av"><img src="${a.src}" alt=""><span>${esc(a.n)}</span></div>`).join('')}</div>`:''}
      <button class="pj-ok" data-ok>Tuyệt vời!</button></div>`);
    try{ window.SFX&&SFX.play&&SFX.play('win'); }catch(e){} b.querySelector('[data-ok]').onclick=close; }

  /* ---------- thành tích ---------- */
  function checkAch(){ const g=G(), s=stats(); ACH.forEach(A=>{ if(!g.ach[A.id]&&A.t(s)){ g.ach[A.id]=Date.now(); grant({xp:A.xp,xu:A.xu,av:A.av},'Thành tích: '+A.n);
    later(()=>{ const b=open(`<div class="pj-up">${IC('i-medal',96)}<div class="big">THÀNH TÍCH MỚI</div><h3>${esc(A.n)}</h3><div class="sub">${esc(A.d)}</div><div class="pj-gain">${rwHTML(A)}</div>${A.av?(()=>{ const a=AVS.find(x=>x.k===A.av); return `<div class="sub">Nhận ảnh đại diện:</div><div class="pj-av" style="margin:0 auto;width:110px"><img src="${a.src}"><span>${esc(a.n)}</span></div>`; })():''}<button class="pj-ok" data-ok>Nhận</button></div>`); b.querySelector('[data-ok]').onclick=close; }); } }); }

  /* ---------- quà hằng ngày ---------- */
  function dailyState(){ const g=G(), t=today(); const claimed=g.day===t; let idx; if(claimed) idx=(g.didx||0); else idx=(g.day===yest())?((g.didx||0)+1)%7:0; return {claimed,idx}; }
  function dailyOpen(auto){ const g=G(), S=dailyState();
    const cell=(r,i)=>{ const a=r.av&&AVS.find(x=>x.k===r.av); const done=S.claimed?i<=S.idx:i<S.idx, now=!S.claimed&&i===S.idx;
      return `<div class="pj-day ${done?'done':''} ${now?'now':''} ${i===6?'big':''}"><b>Ngày ${i+1}</b><div class="ic">${a?IC('i-chest',44):r.xu?IC('i-coin',38):IC('i-exp',38)}</div><div class="rw">${rwHTML(r)}</div>${a?`<small>+ ${esc(a.n)}</small>`:''}</div>`; };
    const b=open(`<h3>Quà đăng nhập hằng ngày</h3><div class="sub">Mỗi ngày vào web nhận <b>50 xu</b>. Đăng nhập đủ 7 ngày liền được tặng thêm ảnh <b>Kỳ Lân Cầu Vồng</b>.</div>
      <div class="pj-days">${DAILY.map(cell).join('')}</div>
      <button class="pj-ok" data-claim ${S.claimed?'disabled':''}>${S.claimed?'Hôm nay đã nhận, mai quay lại nhé!':'Nhận quà Ngày '+(S.idx+1)}</button>`);
    const c=b.querySelector('[data-claim]'); if(c&&!S.claimed) c.onclick=()=>{ const r=DAILY[S.idx]; g.streak=(g.day===yest())?(g.streak||0)+1:1; g.day=today(); g.didx=S.idx; fly('+'+(r.xu?r.xu+' xu':'')+(r.xp?' +'+r.xp+' EXP':''),c); grant(r,'Quà đăng nhập'); checkAch(); setTimeout(()=>{ close(); },700); }; }

  /* ---------- tủ ảnh đại diện ---------- */
  let AVTAB='av';
  function avOpen(tab){ if(tab) AVTAB=tab; const SH=spHost(); if(SH) return avPage(SH); if(AVTAB==='all') AVTAB='sh'; const g=G(), pr=P.prof||{}, cur=pr.avatar;
    const tabs=`<div class="pj-tabs">${[['sh','Shop vật phẩm'],['av','Ảnh đại diện'],['fr','Khung viền'],['cb','Lưng bài'],['tb','Màu bàn'],['sp','Nhãn dán'],['vi','Ví xu']].map(([k,n])=>`<button data-tab="${k}" class="${AVTAB===k?'on':''}">${n}</button>`).join('')}</div>`;
    let body='';
    if(AVTAB==='sh'){ const lt=n=>`<span class="lt">${IC('i-coin',13)} ${n} xu</span>`, cf=curFrame();
      const sec=[['Ảnh đại diện',AVS.filter(a=>a.how.startsWith('coin:')&&!owns(a)).map(a=>`<button class="pj-av lk" data-a="${a.k}"><img src="${a.src}" alt="" loading="lazy" decoding="async"><span>${esc(a.n)}</span>${lt(a.how.slice(5))}</button>`)],
        ['Khung viền',FRAMES.filter(F=>F.how.startsWith('coin:')&&!ownsF(F)).map(F=>`<button class="pj-av lk" data-f="${F.k}">${framed(avInner(cur),F.k,58)}<span>${esc(F.n)}</span>${lt(F.how.slice(5))}</button>`)],
        ['Lưng bài',CBACKS.filter(C=>C.p&&!has('cb:'+C.k)).map(C=>`<button class="pj-av lk" data-cb="${C.k}">${cbPrev(C)}<span>${esc(C.n)}</span>${lt(C.p)}</button>`)],
        ['Màu bàn',TSKINS.filter(T=>T.p&&!has('tb:'+T.k)).map(T=>`<button class="pj-av lk" data-tb="${T.k}">${tbPrev(T)}<span>${esc(T.n)}</span>${lt(T.p)}</button>`)]];
      const stk=STKP.filter(p=>!has('sp:'+p.k)).map(p=>`<div class="pj-sp"><div class="h"><b>${esc(p.n)}</b><button class="pj-ok sm" data-sp="${p.k}">${IC('i-coin',14)} ${STK_PRICE} xu</button></div><div class="e">${p.e.map(x=>`<span>${x}</span>`).join('')}</div></div>`).join('');
      body=`<div class="pj-shop"><div class="sub" style="margin:0">Mua bằng xu. Bấm vào món đồ để mua, mua xong dùng được ngay.</div>`+sec.filter(x=>x[1].length).map(([t,L])=>`<div class="pj-h">${t} (${L.length})</div><div class="pj-avs">${L.join('')}</div>`).join('')+(stk?`<div class="pj-h">Nhãn dán</div>${stk}`:'')+
        `<div class="pj-h">Vật phẩm</div><div class="pj-sp"><div class="h"><b>Băng giữ chuỗi (${g.frz||0}/2)</b><button class="pj-ok sm" data-shfrz>${IC('i-coin',14)} 200 xu</button></div><div class="e" style="font-size:13px">Lỡ 1 ngày không chơi, chuỗi ngày vẫn giữ.</div></div></div>`; }
    else if(AVTAB==='av'){ const groups=[['Miễn phí',a=>a.how==='free'],['Mở theo rank',a=>a.how.startsWith('tier:')],['Cửa hàng (đổi bằng xu)',a=>a.how.startsWith('coin:')],['Quà & thành tích',a=>a.how==='daily'||a.how.startsWith('ach:')]];
      body=groups.map(([t,f])=>`<div class="pj-h">${t}</div><div class="pj-avs">`+AVS.filter(f).map(a=>{ const ok=owns(a); return `<button class="pj-av ${ok?'':'lk'} ${cur===a.id?'on':''}" data-a="${a.k}"><img src="${a.src}" alt="" loading="lazy" decoding="async"><span>${esc(a.n)}</span>${ok?'':`<span class="lt">${a.how.startsWith('coin:')?IC('i-coin',13)+' ':''}${esc(lockText(a))}</span>`}</button>`; }).join('')+'</div>').join('')+
      (P.user&&P.user.photoURL?`<div class="pj-h">Ảnh tài khoản</div><div class="pj-avs"><button class="pj-av ${cur===P.user.photoURL?'on':''}" data-url="${esc(P.user.photoURL)}"><img src="${esc(P.user.photoURL)}"><span>Ảnh Google/Facebook</span></button></div>`:''); }
    else if(AVTAB!=='fr') body=skinBody(AVTAB);
    else { const cf=curFrame(); const groups=[['Khung theo rank',F=>F.how==='free'||F.how.startsWith('tier:')],['Cửa hàng (đổi bằng xu)',F=>F.how.startsWith('coin:')]];
      body=`<div class="sub" style="margin:0">Khung mặc định đổi theo rank. Chọn khung khác để khoe với bạn bè!</div>`+groups.map(([t,f])=>`<div class="pj-h">${t}</div><div class="pj-avs">`+FRAMES.filter(f).map(F=>{ const ok=ownsF(F); return `<button class="pj-av ${ok?'':'lk'} ${cf===F.k?'on':''}" data-f="${F.k}">${framed(avInner(cur),F.k,58)}<span>${esc(F.n)}</span>${ok?'':`<span class="lt">${F.how.startsWith('coin:')?IC('i-coin',13)+' ':''}${esc(lockText(F))}</span>`}</button>`; }).join('')+'</div>').join(''); }
    const b=open(`<h3>${AVTAB==='sh'?'Shop vật phẩm':'Tủ đồ & Ví xu'}</h3><div class="sub">Bạn có <span class="pj-xu">${g.xu}</span> xu</div>${tabs}${body}`);
    b.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{ AVTAB=t.dataset.tab; avOpen(); }); skinBind(b); const fz=b.querySelector('[data-shfrz]'); if(fz) fz.onclick=()=>buyFreeze();
    b.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=()=>{ const a=AVS.find(x=>x.k===btn.dataset.a);
      if(owns(a)) return pick(a.id);
      if(a.how.startsWith('coin:')) return buy(+a.how.slice(5),a.n,()=>{ g.own.push(a.k); pick(a.id); });
      P.toast&&P.toast('Ảnh này mở khi: '+esc(lockText(a))); });
    b.querySelectorAll('[data-f]').forEach(btn=>btn.onclick=()=>{ const F=FRAMES.find(x=>x.k===btn.dataset.f);
      if(ownsF(F)){ g.fr=F.k; save(); refresh(); avOpen(); P.toast&&P.toast('Đã đổi khung: '+esc(F.n)); return; }
      if(F.how.startsWith('coin:')) return buy(+F.how.slice(5),F.n,()=>{ g.own.push('fr:'+F.k); g.fr=F.k; save(); refresh(); avOpen(); });
      P.toast&&P.toast('Khung này mở khi: '+esc(lockText(F))); });
    const u=b.querySelector('[data-url]'); if(u) u.onclick=()=>pick(u.dataset.url); }
  /* ---------- SHOP DẠNG TRANG RIÊNG (trang chủ, body.shop-mode) ---------- */
  const SPCSS=`
  .sp-page{--sp-ink:#1D2540;--sp-sub:#46516B;--sp-line:#E3E7F0;--sp-or:#FF7A1A;color:var(--sp-ink);font-family:"Be Vietnam Pro",sans-serif}
  .sp-crumb{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--sp-sub);margin:2px 0 10px}
  .sp-crumb button{border:1px solid var(--sp-line);background:#fff;border-radius:10px;padding:6px 12px;font:600 14px inherit;font-family:inherit;color:var(--sp-ink);cursor:pointer}
  .sp-crumb button:hover{border-color:#FFB571;background:#FFF6EC}
  .sp-crumb b{color:var(--sp-ink)}
  .sp-head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:22px 24px;border-radius:22px;background:linear-gradient(120deg,#13806B,#1FA37F 55%,#3CC39A);color:#fff;box-shadow:0 10px 28px rgba(19,128,107,.25)}
  .sp-head h1{margin:0;font:800 30px "Baloo 2",sans-serif;line-height:1.1}
  .sp-head p{margin:4px 0 0;font-size:14.5px;color:rgba(255,255,255,.92)}
  .sp-bal{display:flex;align-items:center;gap:10px;background:#fff;color:#7A4B00;border-radius:16px;padding:10px 16px 10px 12px;box-shadow:0 4px 0 rgba(0,0,0,.08)}
  .sp-bal small{display:block;font-size:12.5px;color:#6B5A3E;font-weight:600}
  .sp-bal b{font:800 24px "Baloo 2",sans-serif;line-height:1}
  .sp-tabs{position:sticky;top:0;z-index:5;display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:14px 2px 12px;margin:0 0 4px;background:var(--paper,#F4F6FB);scrollbar-width:thin;-webkit-overflow-scrolling:touch}
  .sp-tabs::-webkit-scrollbar{height:4px}.sp-tabs::-webkit-scrollbar-thumb{background:#d5dae6;border-radius:4px}
  .sp-tabs button{flex:0 0 auto;scroll-snap-align:start;display:inline-flex;align-items:center;gap:7px;border:1px solid var(--sp-line);background:#fff;border-radius:999px;padding:9px 16px;font:700 14.5px inherit;font-family:inherit;color:var(--sp-ink);cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}
  .sp-tabs button:hover{border-color:#FFB571}
  .sp-tabs button i{font-style:normal;font-size:12px;font-weight:700;min-width:22px;padding:1px 7px;border-radius:999px;background:#EEF1F7;color:var(--sp-sub)}
  .sp-tabs button.on{background:linear-gradient(180deg,#FF9A3C,#FF7A1A);border-color:#F26A0C;color:#fff;box-shadow:0 4px 12px rgba(255,122,26,.35)}
  .sp-tabs button.on i{background:rgba(255,255,255,.25);color:#fff}
  .sp-tabs button:focus-visible,.sp-card:focus-visible,.sp-crumb button:focus-visible{outline:3px solid #2F6FEB;outline-offset:2px}
  .sp-note{font-size:14.5px;color:var(--sp-sub);margin:4px 0 6px}
  .sp-sec{display:flex;align-items:baseline;gap:10px;margin:22px 0 12px}
  .sp-sec h2{margin:0;font:800 20px "Baloo 2",sans-serif;color:var(--sp-ink)}
  .sp-sec span{font-size:13.5px;color:var(--sp-sub);font-weight:600}
  .sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}
  .sp-card{position:relative;display:flex;flex-direction:column;text-align:left;border:1px solid var(--sp-line);background:#fff;border-radius:18px;padding:10px;cursor:pointer;font-family:inherit;color:inherit;transition:transform .15s,box-shadow .15s,border-color .15s}
  .sp-card:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(29,37,64,.10);border-color:#FFC48F}
  .sp-card.on{border:2px solid var(--sp-or);padding:9px}
  .sp-prev{height:150px;border-radius:13px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(circle at 50% 40%,#FFFFFF,#F3EEE4 75%)}
  .sp-prev.t-fr{background:radial-gradient(circle at 50% 40%,#FFFFFF,#ECE8FA 75%)}
  .sp-prev.t-cb{background:linear-gradient(160deg,#2F3A57,#1C2338)}
  .sp-prev.t-tb{background:linear-gradient(160deg,#EAF4EE,#D6E9DD)}
  .sp-prev.t-sp{background:linear-gradient(160deg,#FFF5E5,#FFE6C7)}
  .sp-prev.t-pet{background:radial-gradient(circle at 50% 40%,#FFFFFF,#DCEBF8 80%)}.sp-prev .ptp{width:116px;height:116px;object-fit:contain}
  .sp-prev.t-it{background:linear-gradient(160deg,#E7F3FF,#CFE6FF)}
  .sp-prev .av{width:112px;height:112px;border-radius:50%;object-fit:cover;box-shadow:0 6px 16px rgba(0,0,0,.12);background:#f3ead6}
  .sp-prev.lk .av,.sp-prev.lk .pj-fw{filter:grayscale(.7);opacity:.8}
  .sp-prev .pj-cb{transform:scale(1.6);margin:0}
  .sp-prev .pj-tbp{transform:scale(1.65);margin:0}
  .sp-prev .emo{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:30px;line-height:1}
  .sp-prev .big{font-size:64px}
  .sp-nm{margin:10px 2px 2px;font-weight:700;font-size:15px;line-height:1.3;color:var(--sp-ink);min-height:39px}
  .sp-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 2px 0;min-height:30px}
  .sp-price{display:inline-flex;align-items:center;gap:5px;font:800 17px "Baloo 2",sans-serif;color:#9A5B00}
  .sp-price .pj-ic{width:20px!important;height:20px!important}
  .sp-buy{font-size:13px;font-weight:700;color:#fff;background:var(--sp-or);border-radius:999px;padding:5px 12px}
  .sp-st{font-size:13px;font-weight:700;border-radius:999px;padding:4px 10px}
  .sp-st.on{background:#FFF0E0;color:#C25400}
  .sp-st.ok{background:#E6F6EC;color:#16803C}
  .sp-st.lk{background:#EEF1F7;color:#46516B;font-weight:600}
  .sp-tag{position:absolute;top:16px;left:16px;font-size:12px;font-weight:700;border-radius:999px;padding:3px 9px;background:rgba(255,255,255,.95);color:#C25400;box-shadow:0 2px 6px rgba(0,0,0,.12)}
  .sp-empty{padding:28px;border:1.5px dashed #D5DAE6;border-radius:16px;text-align:center;color:var(--sp-sub);font-size:15px;background:#fff}
  .sp-page .pj-wal,.sp-page .pj-sp{background:#fff;border:1px solid var(--sp-line);border-radius:18px;padding:16px}
  .sp-page .pj-wal .how{font-size:14.5px;color:#3E3526}
  .sp-page .pj-xl .r{font-size:14px}
  /* hộp xác nhận */
  .sp-dlg{text-align:center;min-width:min(380px,82vw)}
  .sp-dlg .sp-prev{height:170px;margin:4px 0 12px}
  .sp-dlg h3{margin:0 0 2px!important}
  .sp-dlg .st{display:inline-block;margin:4px 0 10px}
  .sp-dlg .bill{border:1px solid #EADFCB;background:#FFFAF0;border-radius:14px;padding:10px 14px;text-align:left;font-size:14.5px;color:#3E3526;margin:0 0 14px}
  .sp-dlg .bill div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}
  .sp-dlg .bill .t{border-top:1px dashed #E0CFAE;margin-top:4px;padding-top:7px;font-weight:800}
  .sp-dlg .bill .neg{color:#C0392B}
  .sp-dlg .warn{color:#C0392B;font-size:14px;margin:-6px 0 12px;font-weight:600}
  .sp-dlg .acts{display:flex;gap:10px;justify-content:center}
  .sp-dlg .acts .pj-ok{margin:0}
  .sp-dlg .acts .no{background:#EEF1F7!important;color:#1D2540!important;box-shadow:0 4px 0 #D3D8E3!important}
  .sp-dlg .note{font-size:13.5px;color:#46516B;margin:-4px 0 12px}
  @media(max-width:860px){.sp-head{padding:16px}.sp-head h1{font-size:24px}.sp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp-prev{height:124px}.sp-prev .av{width:92px;height:92px}.sp-prev .ptp{width:98px;height:98px}.sp-nm{font-size:14px}.sp-price{font-size:15px}.sp-buy{display:none}}
  @media(prefers-reduced-motion:reduce){.sp-card{transition:none}.sp-card:hover{transform:none}}
  `;
  function spItems(){ const g=G(), cur=(P.prof||{}).avatar, cf=curFrame(); const L=[];
    AVS.forEach(a=>{ const ok=owns(a); L.push({t:'av',k:a.k,n:a.n,grp:a.how==='free'?'Miễn phí':a.how.startsWith('tier:')?'Mở theo rank':a.how.startsWith('coin:')?'Cửa hàng':'Quà & thành tích',
      price:a.how.startsWith('coin:')?+a.how.slice(5):0,lock:lockText(a),own:ok,use:cur===a.id,prev:`<img class="av" src="${a.src}" alt="" loading="lazy" decoding="async">`,
      buy:()=>{ g.own.push(a.k); pick(a.id); },useIt:()=>pick(a.id)}); });
    if(P.user&&P.user.photoURL) L.push({t:'av',k:'url',n:'Ảnh Google/Facebook',grp:'Ảnh tài khoản',price:0,own:true,use:cur===P.user.photoURL,prev:`<img class="av" src="${esc(P.user.photoURL)}" alt="">`,useIt:()=>pick(P.user.photoURL)});
    FRAMES.forEach(F=>{ L.push({t:'fr',k:F.k,n:F.n,grp:F.how.startsWith('coin:')?'Cửa hàng':'Khung theo rank',price:F.how.startsWith('coin:')?+F.how.slice(5):0,lock:lockText(F),own:ownsF(F),use:cf===F.k,prev:framed(avInner(cur),F.k,76),
      buy:()=>{ g.own.push('fr:'+F.k); g.fr=F.k; save(); refresh(); },useIt:()=>{ g.fr=F.k; save(); refresh(); }}); });
    CBACKS.forEach(C=>{ L.push({t:'cb',k:C.k,n:C.n,grp:C.p?'Cửa hàng':'Miễn phí',price:C.p||0,own:!C.p||has('cb:'+C.k),use:(g.cb||'cb0')===C.k,prev:cbPrev(C),note:'Dùng cho các game bài tây.',
      buy:()=>{ g.own.push('cb:'+C.k); g.cb=C.k; save(); applySkins(); },useIt:()=>{ g.cb=C.k; save(); applySkins(); }}); });
    TSKINS.forEach(T=>{ L.push({t:'tb',k:T.k,n:T.n,grp:T.p?'Cửa hàng':'Miễn phí',price:T.p||0,own:!T.p||has('tb:'+T.k),use:(g.tb||'t0')===T.k,prev:tbPrev(T),note:'Đổi mặt bàn trong các game bài.',
      buy:()=>{ g.own.push('tb:'+T.k); g.tb=T.k; save(); applySkins(); },useIt:()=>{ g.tb=T.k; save(); applySkins(); }}); });
    STKP.forEach(p=>{ L.push({t:'sp',k:p.k,n:'Gói nhãn dán '+p.n,grp:'Gói nhãn dán',price:STK_PRICE,own:has('sp:'+p.k),use:false,prev:`<span class="emo">${p.e.slice(0,8).map(x=>`<span>${x}</span>`).join('')}</span>`,note:'Dùng trong khung trò chuyện của phòng chơi.',
      buy:()=>{ g.own.push('sp:'+p.k); save(); }}); });
    L.push({t:'it',k:'frz',n:'Băng giữ chuỗi ('+(g.frz||0)+'/2)',grp:'Vật phẩm',price:200,own:false,use:false,max:(g.frz||0)>=2,prev:'<span class="big">🧊</span>',note:'Lỡ 1 ngày không chơi, chuỗi ngày vẫn được giữ (tự dùng).',
      buy:()=>{ g.frz=(g.frz||0)+1; save(); refresh(); }});
    petDo().forEach(x=>L.push({...x,prev:`<img class="ptp" src="${esc(x.img)}" alt="" loading="lazy" decoding="async">`}));
    return L; }
  const petDo=()=>{ try{ return P.pet&&P.pet.shop?P.pet.shop():[]; }catch(e){ return []; } };   // đồ Pet do core/pet.js giữ
  const SPT={av:'Ảnh đại diện',fr:'Khung viền',cb:'Lưng bài',tb:'Màu bàn',sp:'Nhãn dán',pet:'Đồ Pet',it:'Vật phẩm'};
  function spCard(it,i){ const st=it.use?'<span class="sp-st on">Đang dùng</span>':it.own?`<span class="sp-st ok">${it.t==='sp'?'Đã có':'Đã có · Dùng'}</span>`:it.max?'<span class="sp-st lk">Đã đủ 2/2</span>':it.price?`<span class="sp-price">${IC('i-coin',20)}${it.price}</span><span class="sp-buy">Mua</span>`:`<span class="sp-st lk">🔒 ${esc(it.lock||'')}</span>`;
    return `<button class="sp-card ${it.use?'on':''}" data-spi="${i}" aria-label="${esc(it.n)}"><span class="sp-prev t-${it.t} ${!it.own&&!it.price?'lk':''}">${it.prev}</span><span class="sp-nm">${esc(it.n)}</span><span class="sp-foot">${st}</span></button>`; }
  function spDlg(it,host){ const g=G(), can=it.price&&!it.own&&!it.max, left=g.xu-(it.price||0);
    const st=it.use?'<span class="sp-st on st">Đang dùng</span>':it.own?'<span class="sp-st ok st">Đã sở hữu</span>':it.price?'<span class="sp-st lk st">Chưa sở hữu</span>':`<span class="sp-st lk st">🔒 ${esc(it.lock||'')}</span>`;
    let body='', acts='';
    if(can){ body=`<div class="bill"><div><span>Giá</span><b>${it.price} xu</b></div><div><span>Bạn đang có</span><span>${g.xu} xu</span></div><div class="t"><span>Còn lại sau khi mua</span><span class="${left<0?'neg':''}">${left} xu</span></div></div>`+(left<0?`<div class="warn">Bạn còn thiếu ${-left} xu. Chơi game và nhận quà hằng ngày để có thêm xu nhé!</div>`:'');
      acts=`<button class="pj-ok" data-y ${left<0?'disabled':''}>${it.t==='sp'||it.t==='it'||it.an?'Mua ngay':'Mua & dùng ngay'}</button><button class="pj-ok no" data-n>Thôi</button>`; }
    else if(it.own&&!it.use&&it.useIt) acts=`<button class="pj-ok" data-u>Dùng ngay</button><button class="pj-ok no" data-n>Đóng</button>`;
    else acts=`<button class="pj-ok no" data-n>Đóng</button>`;
    const b=open(`<div class="sp-dlg"><div class="sp-prev t-${it.t}">${it.prev}</div><h3>${esc(it.n)}</h3><div style="font-size:13.5px;color:#46516B">${SPT[it.t]||''}</div>${st}${it.note?`<div class="note">${esc(it.note)}</div>`:''}${it.max?'<div class="note">Bạn đã có tối đa 2 băng giữ chuỗi.</div>':''}${body}<div class="acts">${acts}</div></div>`);
    const n=b.querySelector('[data-n]'); if(n) n.onclick=close;
    const u=b.querySelector('[data-u]'); if(u) u.onclick=()=>{ close(); it.useIt(); avOpen(); P.toast&&P.toast('Đã dùng: '+esc(it.n)); };
    const y=b.querySelector('[data-y]'); if(y) y.onclick=()=>{ const g2=G(); if(g2.xu<it.price) return; if(it.daCo&&it.daCo()){ close(); avOpen(); P.toast&&P.toast('Bạn đã có món này rồi'); return; } wallet(-it.price,'Mua: '+it.n); save(); close(); it.buy(); refresh(); avOpen(); P.toast&&P.toast('Đã mua thành công: '+esc(it.n)); };
    const f=b.querySelector('[data-y],[data-u],[data-n]'); if(f) f.focus({preventScroll:true}); }
  function avPage(host){ if(ov.classList.contains('open')) close();
    if(!document.getElementById('sp-css')){ const s=document.createElement('style'); s.id='sp-css'; s.textContent=SPCSS; document.head.appendChild(s); }
    const g=G(), L=spItems(); if(AVTAB==='sh') AVTAB='all';
    const forSale=L.filter(it=>it.price);
    const cnt={all:forSale.length,av:L.filter(x=>x.t==='av').length,fr:L.filter(x=>x.t==='fr').length,cb:L.filter(x=>x.t==='cb').length,tb:L.filter(x=>x.t==='tb').length,sp:L.filter(x=>x.t==='sp').length,pet:L.filter(x=>x.t==='pet').length};
    const tabs=[['all','Tất cả'],['pet','Đồ Pet'],['av','Ảnh đại diện'],['fr','Khung viền'],['cb','Lưng bài'],['tb','Màu bàn'],['sp','Nhãn dán'],['vi','Ví xu']];
    const grid=list=>`<div class="sp-grid">${list.map(it=>spCard(it,L.indexOf(it))).join('')}</div>`;
    const sec=(t,list,sub)=>list.length?`<div class="sp-sec"><h2>${t}</h2><span>${sub||list.length+' món'}</span></div>${grid(list)}`:'';
    let body='';
    if(AVTAB==='all'){ body=`<p class="sp-note">Bấm vào món đồ để xem trước và mua. Mua xong dùng được ngay.</p>`+['pet','av','fr','cb','tb','sp','it'].map(t=>{ const l=forSale.filter(x=>x.t===t); const nOwn=l.filter(x=>x.own).length; return sec(SPT[t],l,l.length+' món'+(nOwn?' · đã có '+nOwn:'')); }).join(''); }
    else if(AVTAB==='vi') body=skinBody('vi');
    else if(AVTAB==='pet'&&!cnt.pet) body='<div class="sp-empty">Bạn chưa có Pet. Chọn một con để nuôi rồi quay lại mua đồ nhé!<br><button class="pj-ok" data-sppet style="margin-top:14px">Chọn Pet</button></div>';
    else { const l=L.filter(x=>x.t===AVTAB); const grps=[...new Set(l.map(x=>x.grp))];
      body=`<p class="sp-note">${AVTAB==='fr'?'Khung mặc định đổi theo rank. Chọn khung khác để khoe với bạn bè!':AVTAB==='pet'?'Đồ hợp với '+esc(P.pet.ten())+', mua xong mặc luôn. Đồ mặc chỉ để trang trí.':AVTAB==='av'?'Ảnh đại diện hiện ở trang cá nhân, phòng chơi và bảng xếp hạng.':(l[0]&&l[0].note)||''}</p>`+grps.map(gp=>sec(gp,l.filter(x=>x.grp===gp))).join(''); }
    host.innerHTML=`<div class="sp-page"><nav class="sp-crumb" aria-label="Đường dẫn"><button data-sp-back>← Trang chủ</button><span>/</span><b>Shop vật phẩm</b></nav>
      <header class="sp-head"><div><h1>Shop vật phẩm</h1><p>Dùng xu mua đồ cho Pet, ảnh đại diện, khung viền, lưng bài, màu bàn và nhãn dán.</p></div><div class="sp-bal">${IC('i-coin',40)}<div><small>Bạn có</small><b>${g.xu}</b> <span style="font-weight:700">xu</span></div></div></header>
      <div class="sp-tabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" aria-selected="${AVTAB===k}" data-tab="${k}" class="${AVTAB===k?'on':''}">${n}${cnt[k]!=null?`<i>${cnt[k]}</i>`:''}</button>`).join('')}</div>
      <div class="sp-body">${body||'<div class="sp-empty">Chưa có món nào ở mục này.</div>'}</div></div>`;
    const tb=host.querySelector('.sp-tabs'), on=tb.querySelector('.on'); if(on&&on.scrollIntoView) tb.scrollLeft=Math.max(0,on.offsetLeft-40);
    host.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{ AVTAB=t.dataset.tab; avPage(host); });
    host.querySelectorAll('[data-spi]').forEach(c=>c.onclick=()=>spDlg(L[+c.dataset.spi],host));
    const cp=host.querySelector('[data-sppet]'); if(cp) cp.onclick=()=>{ if(P.pet) P.pet.open(); };
    const bk=host.querySelector('[data-sp-back]'); if(bk) bk.onclick=()=>{ if(window.shopClose) shopClose(); else history.back(); }; }
  function shopLai(){ const h=spHost(); if(h&&!ov.classList.contains('open')) avPage(h); }   // Pet nạp xong hoặc vừa chọn Pet: vẽ lại Shop
  function spHost(){ return document.body&&document.body.classList.contains('shop-mode')?document.getElementById('shopView'):null; }
  function buy(price,name,done){ const g=G(); if(g.xu<price){ P.toast&&P.toast('Chưa đủ xu: cần '+price+', bạn có '+g.xu+'. Chơi game và nhận quà hằng ngày để có thêm xu nhé!'); return; }
    const b=open(`<div class="pj-up"><img src="${ROOT}brand/ic/i-coin.webp" style="width:80px;height:80px" alt=""><h3>Đổi ${price} xu?</h3><div class="sub">Lấy "${esc(name)}". Bạn đang có ${g.xu} xu.</div><div style="display:flex;gap:10px;justify-content:center"><button class="pj-ok" data-y>Đổi ngay</button><button class="pj-ok" data-n style="background:#e9dfcd;color:#5a4630;box-shadow:0 4px 0 #cbbfae">Thôi</button></div></div>`);
    b.querySelector('[data-n]').onclick=()=>avOpen(); b.querySelector('[data-y]').onclick=()=>{ wallet(-price,'Mua: '+name); save(); done(); refresh(); P.toast&&P.toast('Đã đổi thành công: '+esc(name)); }; }
  function pick(av){ if(!P.user) return; if(!own()){ P.toast&&P.toast('Hồ sơ chưa tải xong, đợi vài giây rồi thử lại'); return; } P.prof.avatar=av; P.saveProf&&P.saveProf({avatar:av}).catch(()=>{}); refresh(); avOpen(); P.toast&&P.toast('Đã đổi ảnh đại diện'); }

  /* ---------- bảng rank & thành tích ---------- */
  function rankOpen(){ if(window.openRkPage){ try{ ov.classList.remove('open'); }catch(e){} return window.openRkPage(); } const g=G(), L=lvl(g.xp), T=rtier(g), s=stats(), rk=g.rk||{};
    const b=open(`<h3>Hành trình của bạn</h3><div class="sub">Rank chung cho cả web, tính bằng sao. Thắng người thật: lên 1 sao, đủ 100 tinh túy là thêm 1 sao. Đủ sao thì lên hạng. Cấp & EXP vẫn dùng để nhận xu và quà.</div>${cardHTML(true)}
      <div class="pj-h">Thành tích xếp hạng</div><div class="pj-ach"><div class="ic">${IC('i-trophy',28)}</div><div class="t">${rk.w||0} thắng · ${rk.l||0} thua${(rk.w||rk.l)?' · '+Math.round((rk.w||0)*100/((rk.w||0)+(rk.l||0)))+'% thắng':''}<br>Chuỗi thắng: <b style="display:inline">${rk.ws||0}</b></div></div>
      <div class="pj-h">Các bậc rank</div><div class="pj-tiers">${TIERS.map(t=>`<div class="pj-tier ${t.k>T.k?'lk':''} ${t.k===T.k?'me':''}"><img src="${ROOT}brand/rank/${t.bi}.webp" alt="">${t.name}<small>${t.k>=12?'hạng đơn':(t.k===11?'hạng đơn '+TA_STARS+' sao':PER[t.k-1]+' sao/hạng')}</small></div>`).join('')}</div>
      <div class="pj-ach" style="display:block">${rkGuideHTML()}</div>
      <div class="pj-h">Tinh túy nối mọi thứ lại</div><div class="pj-ach"><div class="ic">${IC('i-fire',28)}</div><div class="t">Tinh túy đủ 100 thì <b style="display:inline">+1 sao</b>. Kiếm tinh túy bằng: chơi ván online (bàn đông, ván lâu, thắng được nhiều hơn), <b style="display:inline">nhiệm vụ ngày</b>, <b style="display:inline">rương tối</b>, <b style="display:inline">mốc chuỗi 7 · 14 · 30 · 60 · 100 ngày</b> và <b style="display:inline">giải tuần</b>.<br>Chuỗi ngày chơi nhân tinh túy: 3 ngày ×1,1 · 7 ngày ×1,2 · 14 ngày ×1,3 · 30 ngày ×1,5.<br>Băng giữ chuỗi vừa giữ chuỗi ngày, vừa cứu bạn khỏi rớt bậc khi thua (200 xu, giữ tối đa 2).<br><b style="display:inline">Cấp</b> tối đa là ${MAXLV}: mỗi cấp mới thưởng ${LV_XU} xu và ${LV_ES} tinh túy, và mỗi cấp cộng 1% tinh túy mỗi ván (cấp ${MAXLV}: +${MAXLV}%). Đã max cấp thì EXP thừa đổi thành xu.<br><b style="display:inline">Xu</b> dùng để mua băng giữ chuỗi, ảnh đại diện, khung, lưng bài, màu bàn, nhãn dán và để vào các bàn cược. Xu không giúp leo rank.</div></div>
      <div class="pj-h">Cách nhận EXP & xu</div><div class="pj-ach"><div class="ic">${IC('i-game',28)}</div><div class="t">Chơi xong 1 ván: <b style="display:inline">+20 EXP</b>, thắng thêm <b style="display:inline">+40 EXP</b><br>Xu theo thứ hạng ván: hạng 1 <b style="display:inline">+20</b>, hạng 2 +10, hạng 3 +5, còn lại +2 (chơi với máy: 1/3)<br>Chơi online với người thật: <b style="display:inline">EXP x1,5</b><br>Ván càng lâu EXP càng nhiều (ván dài nhất ×1,8, ván chớp nhoáng ×0,5)<br>Nhiệm vụ ngày và tuần đều có thưởng xu<br>Tối đa cấp ${MAXLV}. Từ cấp 20 trở lên mỗi cấp cần khoảng 30 ván</div></div>
      <div class="pj-h">Thành tích (${ACH.filter(A=>g.ach[A.id]).length}/${ACH.length})</div>${ACH.map(A=>`<div class="pj-ach ${g.ach[A.id]?'ok':''}"><div class="ic">${IC(g.ach[A.id]?'i-medal':'i-lock',26)}</div><div class="t"><b>${esc(A.n)}</b>${esc(A.d)}</div><div class="rw">${rwHTML(A)}${A.av?'<span class="av">+ ảnh đại diện</span>':''}</div></div>`).join('')}`);
    bindCard(b); }
  /* Vòng tròn cấp: đứng riêng, không ghi chung dòng với tên hạng. Viền xanh chạy theo EXP */
  function capHTML(xp){ const L=lvl(xp), pt=L.max?100:Math.max(0,Math.min(100,Math.round(L.cur*100/L.need))), t=L.max?'Cấp '+L.lv+', cao nhất':`Cấp ${L.lv}, còn ${L.need-L.cur} EXP là lên cấp ${L.lv+1}`;
    return `<span class="pj-cap" role="img" aria-label="${t}" title="${t}"><svg viewBox="0 0 60 60" aria-hidden="true"><circle class="n" cx="30" cy="30" r="26"/><circle class="c" cx="30" cy="30" r="26" pathLength="100" stroke-dasharray="${pt} 100" transform="rotate(-90 30 30)"/></svg><b>${L.lv}</b><i>CẤP</i></span>`; }
  function cardHTML(inModal){ const g=G(), L=lvl(g.xp), T=rtier(g), S=dailyState();
    return `<div class="pj-card"><img class="bg" src="${T.badge}" alt="Rank ${esc(T.full)}"><div class="i"><div class="rk" style="color:${T.col2}">${esc(T.full)}</div><div class="lv">${esc(lpText(T))} · <span class="pj-xu">${g.xu}</span></div><div class="pj-bar"><i style="width:${T.pct}%"></i></div></div>${capHTML(g.xp)}</div>
      <div class="pj-row"><button class="pj-btn o" data-pj="daily">${IC('i-gift',22)}Quà hằng ngày${S.claimed?'':'<span class="dot"></span>'}</button><button class="pj-btn" data-pj="shop">${IC('i-coin',22)}Shop vật phẩm</button><button class="pj-btn" data-pj="av">${IC('i-avatar',22)}Tủ đồ</button>${inModal?'':`<button class="pj-btn" data-pj="rank">${IC('i-trophy',22)}Rank & thành tích</button>`}</div>
      ${(()=>{ const CI=chestInfo(), st=stShow(g), hot=g.pd===today();
        const qd=g.qd===today(), qs=QUESTS.map(q=>[qd&&g[q[0]],q[1],'+'+q[2]+' EXP · +'+q[3]+' xu · ✦+'+q[4]]), nq=qs.filter(q=>q[0]).length;
        return `<div class="pj-row pj-row2">
          <span class="pj-st ${hot?'on':''}" title="Chuỗi ngày có chơi game. ${hot?'Hôm nay đã giữ chuỗi!':'Chơi 1 ván hôm nay để giữ chuỗi!'}">${IC('i-fire',22)}<b>${st}</b> ngày</span>
          <button class="pj-btn sm" data-pj="frz" title="Băng giữ chuỗi: lỡ 1 ngày không chơi, chuỗi vẫn giữ. 200 xu/cái, tối đa 2.">${SNOW}${g.frz||0}/2 · Mua băng</button>
          <button class="pj-btn sm" data-pj="chest">${IC('i-chest',20)}Rương tối${(!CI.claimed&&CI.ready)?'<span class="dot"></span>':''}</button>
          <button class="pj-btn sm" data-pj="lg">${IC('i-trophy',20)}Giải tuần</button></div>
        <div class="pj-qs"><b class="qh">Nhiệm vụ hôm nay · ${nq}/3</b>${qs.map(q=>`<span class="q ${q[0]?'ok':''}">${IC(q[0]?'i-check':'i-clock',15)}${q[1]}<i>${q[2]}</i></span>`).join('')}</div>`; })()}`; }
  /* Thẻ rank gọn cho trang "Tôi" trên điện thoại: chỉ huy hiệu + tên bậc + "x/y sao" + thanh tiến độ + vòng tròn cấp (xu đã có ở thanh trên cùng) */
  function rankHTML(){ const g=G(), L=lvl(g.xp), T=rtier(g);
    return `<div class="pj-card"><img class="bg" src="${T.badge}" alt="Rank ${esc(T.full)}"><div class="i"><div class="rk" style="color:${T.col2}">${esc(T.full)}</div><div class="lv">${esc(lpText(T))}</div><div class="pj-bar"><i style="width:${T.pct}%"></i></div></div>${capHTML(g.xp)}</div>`; }
  function bindCard(root){ root.querySelectorAll('[data-pj]').forEach(b=>b.onclick=()=>{ const k=b.dataset.pj; if(k==='daily') dailyOpen(); else if(k==='shop') avOpen('sh'); else if(k==='av') avOpen('av'); else if(k==='frz') buyFreeze(); else if(k==='chest') chestOpen(); else if(k==='lg') leagueOpen(); else rankOpen(); }); }

  /* ---------- gắn vào trang ---------- */
  function refresh(){ if(!P.user||!P.prof) return; const g=G(), T=rtier(g);
    document.documentElement.style.setProperty('--pjf',T.col);
    const sc=document.querySelector('.stat-card'); if(sc){ let box=document.getElementById('pj-hub'); if(!box){ box=document.createElement('div'); box.id='pj-hub'; box.style.cssText='width:100%;margin-bottom:12px;grid-column:1/-1;align-self:stretch'; const h=sc.querySelector('.sec-head'); h?h.after(box):sc.prepend(box); } box.innerHTML=cardHTML(); bindCard(box); }
    const dr=document.getElementById('pj-dr'); if(dr){ dr.innerHTML=cardHTML(); bindCard(dr); }
    const L=lvl(g.xp), S=dailyState();
    const ta=document.querySelector('.top-actions'); if(ta){ let c=document.getElementById('pj-chip'); if(!c){ c=document.createElement('button'); c.id='pj-chip'; c.className='pj-chip'; c.title='Rank, cấp và xu của bạn'; ta.prepend(c); c.onclick=()=>rankOpen(); }
      c.innerHTML=`<img class="b" src="${T.badge}" alt=""><span class="l">${esc(T.full)}<small>${lpText(T)}</small></span><span class="pj-st ${g.pd===today()?'on':''}">${IC('i-fire',16)}${stShow(g)}</span><span class="pj-xu">${g.xu}</span>${S.claimed?'':'<i class="dot"></i>'}`; }
    const fb=document.getElementById('pbg-fab'); if(fb){ let x=fb.querySelector('.pj-fx'); if(!x){ x=document.createElement('span'); x.className='pj-fx'; fb.appendChild(x); } x.innerHTML=`<img src="${T.badge}" alt=""><span class="pj-xu">${g.xu}</span><span class="pj-st ${g.pd===today()?'on':''}" title="Chuỗi lửa">${IC('i-fire',17)}<b>${stShow(g)}</b></span>`; }
    const me=document.getElementById('rightMeAv'); if(me&&P.prof){ me.classList.add('pj-meav'); me.innerHTML=framedAv(P.prof.avatar,30); }
    const dh=document.querySelector('#pbg-dr .pbg-hd .pbg-av'); if(dh&&P.prof){ dh.outerHTML=framedAv(P.prof.avatar,32); }
    ['#pbg-fab .av','#rightMeAv'].forEach(s=>{ const e=$(s); if(e) e.classList.add('fr'); });
    try{ P.onProgRefresh&&P.onProgRefresh(); }catch(e){} }

  /* ---------- ván chơi kết thúc ---------- */
  /* EXP mỗi lượt (game chia nhiều lượt: Poker, Xì Dách, Ba Cây, Bầu Cua). Mỗi ngày tối đa RX_CAP EXP từ lượt, để không cày quá nhanh. */
  const RX_CAP=300;
  function onRound(o){ if(!P.user||!P.prof) return; const g=G(), t=today(); if(g.rxd!==t){ g.rxd=t; g.rxp=0; }
    if((g.rxp||0)>=RX_CAP) return; let xp=o.win?8:4; xp=o.online?Math.round(xp*1.5):Math.ceil(xp/2);
    xp=Math.min(xp,RX_CAP-(g.rxp||0)); g.rxp=(g.rxp||0)+xp; fly('+'+xp+' EXP'); grant({xp},'Lượt '+(o.title||'')); }
  function onGame(o){ if(!P.user||!P.prof) return; const g=G(); const online=!!o.online;
    /* chuỗi ngày chơi (băng giữ chuỗi tự dùng khi lỡ ngày) */
    const t=today(); let frozen=0, msb=0, msd=0; const newDay=(g.pd!==t);
    if(g.pd!==t){ if(!g.pd){ g.pst=1; g.smk=0; } else { const gap=dayDiff(g.pd,t); if(gap<=1) g.pst=(g.pst||0)+1; else { const miss=gap-1; if(miss<=(g.frz||0)){ g.frz-=miss; frozen=miss; g.pst=(g.pst||0)+1; } else { g.pst=1; g.smk=0; } } } g.pd=t; g.pdays=Array.isArray(g.pdays)?g.pdays:[]; if(g.pdays[g.pdays.length-1]!==t){ g.pdays.push(t); while(g.pdays.length>62) g.pdays.shift(); } if((g.pst||0)>(g.bst||0)) g.bst=g.pst; }
    ST_MS.forEach(m=>{ if((g.pst||0)>=m[0]&&(g.smk||0)<m[0]){ g.smk=m[0]; msb+=m[1]; msd=m[0]; } });   // mốc chuỗi: thưởng tinh túy 1 lần
    /* nhiệm vụ ngày: xong việc nào thưởng EXP + xu + tinh túy */
    if(g.qd!==t){ g.qd=t; g.q1=0; g.q2=0; g.q3=0; }
    const qdone=[];
    QUESTS.forEach(q=>{ const ok=q[0]==='q1'||(q[0]==='q2'&&o.win)||(q[0]==='q3'&&online); if(ok&&!g[q[0]]){ g[q[0]]=1; qdone.push([q[1],q[2],q[3],q[4]]); } });
    let xp=20+(o.win?40:0); if(online){ xp=Math.round(xp*1.5); }
    /* xu theo thứ hạng ván (độc lập với rank): 2 người thắng 20 / thua 2; đông người hạng 1: 20, hạng 2: 10, hạng 3: 5, còn lại 2; hòa 10. Chơi với máy còn 1/3. */
    const nP=Math.max(2,o.n||2), pl=o.win?1:(+o.place||0);
    let xu=o.draw?10:nP<=2?(o.win?20:2):pl===1?20:pl===2?10:pl===3?5:2; if(!online) xu=Math.ceil(xu/3);
    if(o.mins!=null){ xp=Math.round(xp*Math.min(1.8,Math.max(0.5,0.4+o.mins/12))); }   // ván càng lâu EXP càng nhiều (ván chớp nhoáng ×0,5, ván 17 phút trở lên ×1,8)
    let tired='';
    if(!online){ if(g.bgd!==t){ g.bgd=t; g.bg=0; } g.bg=(g.bg||0)+1;
      if(g.bg>20){ xp=Math.round(xp/4); tired='Ván máy thứ '+g.bg+' hôm nay: EXP còn 1/4. Chơi online với người thật để nhận đủ!'; }
      else if(g.bg>10){ xp=Math.round(xp/2); tired='Ván máy thứ '+g.bg+' hôm nay: EXP còn 1/2. Chơi online với người thật để nhận đủ!'; } }
    qdone.forEach(q=>{ xp+=q[1]; xu+=q[2]; });
    mAdd(o);
    g.ws=o.win?(g.ws||0)+1:(o.draw?(g.ws||0):0); if(o.win&&online) g.onw=(g.onw||0)+1;
    g.pg=null;   // ván này đã kết thúc bình thường: không còn "ván dang dở"
    const n=Math.max(2,o.n||2), R=rankGame(!!o.win,online,{game:o.game,n,ngan:o.mins!=null&&o.mins<MIN_MINS,draw:!!o.draw});
    /* Tinh túy = nhiên liệu chung: ván rank (bàn đông, ván lâu, thắng +20%, nhân hệ số chuỗi ngày) + nhiệm vụ ngày + mốc chuỗi. Đủ 100 thì +1 sao rồi làm lại. */
    const mul=stMul(g.pst||0)*lvMul(lvl(g.xp).lv), qe=qdone.reduce((a,q)=>a+q[3],0); 
    let base=0; if((!R.skip||R.draw)&&R.loai!=='sao'){ const m=o.mins!=null?o.mins:10, pf=Math.min(8,n)*3, df=Math.min(2.5,0.6+m/15); base=Math.max(1,Math.round(pf*df*(o.win?1.2:1)*mul*(online?1:BOT_F)*((!o.win&&n>=5)?0.5:1)*(window.PBG_SAO&&PBG_SAO.NUA.indexOf(o.game)>=0?0.5:1))); }
    const eg=base+qe+msb+(R.may||0);
    if(eg>0){ const st=pushEss(g,eg,R.may||0); R.T1=rtier(g); R.them=st; if(st){ R.lp=(R.lp||0)+st; g.rk.lg=R.lp; } } else (g.rk=g.rk||{}).eg=0;
    R.eg=eg; R.win=!!o.win; R.online=online; R.game=o.game; R.newDay=newDay; try{ window.dispatchEvent(new CustomEvent('pbg-rank',{detail:R})); }catch(e){}
    markDay(); try{ fsLoad(true); }catch(e){} save();   // lưu ngay: thoát game liền sau khi hết ván vẫn không mất kết quả
    setTimeout(()=>{ fly((R.draw?'Ván hòa: giữ nguyên sao  ':'')+(R.lp>0?'+'+R.lp+' sao  ':R.lp<0?'−1 sao  ':'')+(R.skip&&!eg&&!R.draw?'Ván này không tính rank  +':(eg?'+'+eg+' tinh túy  +':''))+xp+' EXP  +'+xu+' xu'); grant({xp,xu},'Ván '+(o.title||o.game||'game')+(online?'':' (máy)'));
      if(frozen) P.toast&&P.toast('Băng giữ chuỗi đã cứu chuỗi '+g.pst+' ngày của bạn! (−'+frozen+' băng)');
      if(R.iced) setTimeout(()=>P.toast&&P.toast('Băng đã giữ bậc cho bạn, lần thua này không bị rớt hạng! (−1 băng)'),300);
      if(msd) setTimeout(()=>P.toast&&P.toast('Chuỗi '+msd+' ngày! Thưởng '+msb+' tinh túy.'),500);
      if(tired) setTimeout(()=>P.toast&&P.toast(tired),200);
      qdone.forEach((q,i)=>setTimeout(()=>P.toast&&P.toast('Xong nhiệm vụ: '+q[0]+' (+'+q[1]+' EXP, +'+q[2]+' xu, +'+q[3]+' tinh túy)'),700+i*1200));
      checkAch();
      if(newDay) setTimeout(()=>{ try{ window.PBG_STREAK&&PBG_STREAK.celebrate(); }catch(e){} },2800);
      if(R.T1.k>R.T0.k||(R.T1.k===R.T0.k&&R.T1.k<11&&R.T1.rp>R.T0.rp&&R.T1.sub!==R.T0.sub)) later(()=>rankUp(R)); },1200); }


  /* ---------- ván online đang chơi: thoát/tắt trang quá 5 phút không quay lại thì tính thua ---------- */
  const LEAVE_MS=5*60e3; let liveAt=0, liveSave=0;
  function live(o){ if(!P.user||!P.prof||!o||!o.online) return; const g=G(), now=NOW();
    if(!g.pg||g.pg.s!==o.s){ g.pg={game:o.game,n:o.n,s:o.s,seen:now}; liveSave=0; } else g.pg.seen=now;
    liveAt=Date.now(); if(Date.now()-liveSave>6e4){ liveSave=Date.now(); save(); } }
  function liveEnd(){ if(!P.user||!P.prof) return; const g=G(); if(g.pg){ g.pg=null; save(); } }   // xem lại phòng đã kết thúc: xóa ván dang dở cũ, tránh bị tính thua oan sau này
  function pendingLoss(){ const g=G(), pg=g.pg; if(!pg||!P.user||!P.prof) return;
    if(NOW()-pg.seen<LEAVE_MS) return;                                   // còn trong 5 phút: vẫn được quay lại
    g.pg=null; if((pg.seen-pg.s)<MIN_MINS*60e3){ save(); return; }       // ván dưới 3 phút không tính
    g.ws=0; const R=rankGame(false,true,{game:pg.game,n:Math.max(2,pg.n||2)}); save(); refresh();
    if(!R.skip) later(()=>{ P.toast&&P.toast('Bạn đã rời một ván online quá 5 phút nên ván đó tính là thua'+(R.delta<0?' ('+chuSao('−1 sao')+')':'')+'.'); }); }
  setInterval(()=>{ try{ if(liveAt&&Date.now()-liveAt<9e4&&Date.now()-liveSave>6e4){ const g=G(); if(g.pg){ g.pg.seen=NOW(); liveSave=Date.now(); save(); } } }catch(e){} },3e4);

  function markDay(){ const g=G(), t=today(); g.days=g.days||[]; if(g.days[g.days.length-1]!==t){ g.days.push(t); while(g.days.length>62) g.days.shift(); save(); } }
  function start(){ const g=G(); base=cl(g); pv=rdPv(); srvXu=g.xu; rollWeek(g); markDay(); bankStart();
    if(g.rp%1){ g.rp=Math.ceil(g.rp-0.001); save(); }   // sao lẻ của cách tính cũ: làm tròn LÊN thành sao nguyên, không ai mất gì
    if(!g.s0){ g.s0=1; wallet(200,'Quà tân thủ'); save(); setTimeout(()=>P.toast&&P.toast('Tặng bạn 200 xu khởi đầu!'),1500); }
    try{ refJoin(g); }catch(e){} setTimeout(()=>{ try{ refCheck(); }catch(e){} },4000);
    if(g.rkb==null){ g.rkb=rOrd(rtier(g)); save(); }
    try{ betSettleOld(); }catch(e){} applySkins(); clockSync(); decay(); pendingLoss(); refresh(); checkAch(); schedChest();
    const isHub=!!document.querySelector('.stat-card');
    if(isHub) weeklyPrize();
    if(isHub&&!dailyState().claimed) setTimeout(()=>later(()=>dailyOpen(true)),900); }


  /* ---------- HỆ THỐNG NHIỆM VỤ: ngày (xoay vòng) + tuần (có thưởng trọn bộ), nhận thưởng thủ công ---------- */
  // [id, tên, chỉ số, mục tiêu, EXP, xu, tinh túy]
  const MISS_D=[['d_p3','Chơi 3 ván','play',3,30,20,8],['d_p5','Chơi 5 ván','play',5,50,30,12],['d_w2','Thắng 2 ván','win',2,50,30,12],
    ['d_o2','Chơi 2 ván online với người thật','onl',2,60,40,15],['d_ow1','Thắng 1 ván online','onw',1,70,50,18],['d_g2','Chơi 2 game khác nhau','gms',2,40,20,10],
    ['d_g3','Chơi 3 game khác nhau','gms',3,60,35,15],['d_l1','Có 1 ván kéo dài từ 10 phút','long',1,50,30,12]];
  const MISS_W=[['w_p15','Chơi 15 ván','play',15,150,60,25],['w_w7','Thắng 7 ván','win',7,200,80,30],['w_o6','Chơi 6 ván online với người thật','onl',6,200,80,30],
    ['w_g4','Thử 4 game khác nhau','gms',4,150,60,25],['w_d5','Chơi 5 ngày trong tuần','days',5,250,100,40]];
  const W_BONUS=[300,150,60];                     // EXP, xu, tinh túy khi xong cả 5 nhiệm vụ tuần
  /* Ngày/tuần mới phải ghi số 0 rõ ràng cho từng ô: web lưu bằng set(merge) nên ô nào không nhắc tới thì số hôm trước còn nguyên trên máy chủ. */
  const m0=L=>{ const c={}; L.forEach(m=>c[m[0]]=0); return c; }, p0=()=>({play:0,win:0,onl:0,onw:0,long:0,gms:0});
  function mState(){ const g=G(), t=today(), w=weekId();
    if(!g.mq||g.mq.d!==t) g.mq={d:t,p:p0(),c:m0(MISS_D),gs:[]};
    if(!g.mw||g.mw.w!==w) g.mw={w:w,p:Object.assign(p0(),{days:0}),c:m0(MISS_W),gs:[],ds:[],b:0};
    return g; }
  function dailyPick(){ const g=G(), sd=((P.user&&P.user.uid)||'x')+today(); let h=0; for(let i=0;i<sd.length;i++) h=(h*31+sd.charCodeAt(i))>>>0;
    const idx=[]; let k=h; while(idx.length<3){ const j=k%MISS_D.length; if(idx.indexOf(j)<0) idx.push(j); k=Math.floor(k/7)+13+idx.length; } return idx; }
  function mAdd(o){ if(!P.user||!P.prof) return; if(o.mins!=null&&o.mins<MIN_MINS) return;   // ván chớp nhoáng không tính nhiệm vụ
    const g=mState(); [g.mq,g.mw].forEach(S=>{ const a=(m,n)=>{ S.p[m]=(S.p[m]||0)+n; };
      a('play',1); if(o.win) a('win',1); if(o.online){ a('onl',1); if(o.win) a('onw',1); } if((o.mins||0)>=10) a('long',1);
      if(o.game&&S.gs.indexOf(o.game)<0){ S.gs.push(o.game); S.p.gms=S.gs.length; } });
    const t=today(); if(g.mw.ds.indexOf(t)<0){ g.mw.ds.push(t); g.mw.p.days=g.mw.ds.length; } }
  function mk(m,S){ const p=Math.min(m[3],S.p[m[2]]||0); return {id:m[0],n:m[1],p:p,t:m[3],xp:m[4],xu:m[5],es:m[6],done:p>=m[3],got:!!S.c[m[0]]}; }
  function missions(){ const g=mState(); const d=dailyPick().map(i=>mk(MISS_D[i],g.mq)), w=MISS_W.map(m=>mk(m,g.mw));
    return {d:d, w:w, wb:{ready:w.every(x=>x.got), got:!!g.mw.b}}; }
  function questBadge(){ try{ const M=missions(); return M.d.concat(M.w).filter(x=>x.done&&!x.got).length+((M.wb.ready&&!M.wb.got)?1:0); }catch(e){ return 0; } }
  function missionClaim(id){ const g=mState(), all=MISS_D.concat(MISS_W), m=all.find(x=>x[0]===id); if(!m) return;
    const S=id[0]==='d'?g.mq:g.mw, v=mk(m,S); if(!v.done||v.got) return; S.c[id]=1;
    fly('+'+v.xp+' EXP  +'+v.xu+' xu  ✦+'+v.es); grant({xp:v.xp,xu:v.xu},'Nhiệm vụ'); bonusEss(v.es); try{ window.SFX&&SFX.play&&SFX.play('chime'); }catch(e){} }
  function weekBonusClaim(){ const g=mState(), M=missions(); if(!M.wb.ready||g.mw.b) return; g.mw.b=1;
    fly('Trọn bộ tuần!  +'+W_BONUS[0]+' EXP  +'+W_BONUS[1]+' xu  ✦+'+W_BONUS[2]); grant({xp:W_BONUS[0],xu:W_BONUS[1]},'Trọn bộ nhiệm vụ tuần'); bonusEss(W_BONUS[2]); }
  function questHTML(){ if(!P.user||!P.prof) return '<div class="qs-e">Đăng nhập để nhận nhiệm vụ.</div>';
    const g=G(), t=today(), qd=g.qd===t, M=missions();
    const core=QUESTS.map(q=>({n:q[1],ok:!!(qd&&g[q[0]]),xp:q[2],xu:q[3],es:q[4]}));
    const row=v=>`<div class="qs-r ${v.got?'got':v.done?'rdy':''}"><div class="qs-t"><b>${esc(v.n)}</b><span class="qs-rw">+${v.xp} EXP · +${v.xu} xu · ✦${v.es}</span>
        <div class="qs-b"><i style="width:${Math.round(v.p*100/v.t)}%"></i></div></div>
        ${v.got?'<span class="qs-ok">✓ Đã nhận</span>':v.done?`<button class="qs-go" data-mc="${v.id}">Nhận</button>`:`<span class="qs-n">${v.p}/${v.t}</span>`}</div>`;
    const dn=M.d.filter(x=>x.got).length, wn=M.w.filter(x=>x.got).length;
    return `<style>.qs-h{display:flex;justify-content:space-between;align-items:baseline;margin:12px 0 7px;font:800 15px "Baloo 2",sans-serif;color:#1D2A4A}.qs-h small{font:600 12px "Be Vietnam Pro",sans-serif;color:#64728F}
      .qs-r{display:flex;align-items:center;gap:10px;padding:9px 11px;margin:0 0 7px;border:1.5px solid #DFE6F1;border-radius:14px;background:#fff}.qs-r.rdy{border-color:#FF8A1E;background:#FFF7EE}.qs-r.got{opacity:.62}
      .qs-t{flex:1;min-width:0}.qs-t b{display:block;font:700 13.5px "Be Vietnam Pro",sans-serif;color:#1D2A4A}.qs-rw{display:block;margin:1px 0 5px;font:600 11.5px "Be Vietnam Pro",sans-serif;color:#7C8AA8}
      .qs-b{height:7px;border-radius:5px;background:#E9EEF7;overflow:hidden}.qs-b i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#FFB547,#FF8A1E)}
      .qs-n{font:800 13px "Be Vietnam Pro",sans-serif;color:#64728F;min-width:34px;text-align:right}.qs-ok{font:700 12px "Be Vietnam Pro",sans-serif;color:#2E9E5B;white-space:nowrap}
      .qs-go{border:0;border-radius:10px;padding:8px 14px;font:800 13px "Be Vietnam Pro",sans-serif;color:#fff;background:linear-gradient(180deg,#FFA23A,#FF7A00);box-shadow:0 3px 0 #C25A00;cursor:pointer}.qs-go:active{transform:translateY(2px);box-shadow:none}
      .qs-c{display:flex;align-items:center;gap:8px;padding:6px 10px;margin:0 0 5px;border-radius:10px;background:#F2F6FC;font:600 12.5px "Be Vietnam Pro",sans-serif;color:#64728F}.qs-c.ok{color:#2E9E5B}.qs-c em{margin-left:auto;font-style:normal;font-weight:700}
      .qs-wb{margin:6px 0 10px;padding:11px;border-radius:14px;text-align:center;font:700 13px "Be Vietnam Pro",sans-serif;color:#7A5200;background:linear-gradient(180deg,#FFF3C9,#FFE08A);border:1.5px solid #E6B93A}.qs-wb button{margin-top:8px}.qs-e{padding:20px;text-align:center;color:#64728F}</style>
      <div class="qs-h">Mỗi ngày<small>${dn}/3</small></div>
      ${core.map(c=>`<div class="qs-c ${c.ok?'ok':''}">${c.ok?'✓':'○'} ${esc(c.n)}<em>+${c.xu} xu · ✦${c.es}</em></div>`).join('')}
      ${M.d.map(row).join('')}
      <div class="qs-h">Mỗi tuần<small>${wn}/5</small></div>
      ${M.w.map(row).join('')}
      <div class="qs-wb">Xong cả 5 nhiệm vụ tuần: <b>+${W_BONUS[0]} EXP · +${W_BONUS[1]} xu · ✦${W_BONUS[2]}</b><br>${M.wb.got?'<span class="qs-ok">✓ Đã nhận thưởng trọn bộ</span>':M.wb.ready?'<button class="qs-go" data-mb="1">Nhận thưởng trọn bộ</button>':`<small>Còn ${5-wn} nhiệm vụ nữa</small>`}</div>`; }
  function questBind(root){ root.querySelectorAll('[data-mc]').forEach(b=>b.onclick=()=>{ missionClaim(b.dataset.mc); try{ P.drawDr&&P.drawDr(); }catch(e){} });
    root.querySelectorAll('[data-mb]').forEach(b=>b.onclick=()=>{ weekBonusClaim(); try{ P.drawDr&&P.drawDr(); }catch(e){} }); }

  /* ---------- CHUỖI BẠN BÈ: mỗi ngày cả hai cùng chơi ít nhất 1 ván thì chuỗi với người đó +1 ---------- */
  // [ngày, xu, EXP, tinh túy, danh hiệu, mã emoji Twemoji, lớp CSS màu]
  const FS_MS=[
    [2,10,10,3,'Quen Mặt','1f91d','fs2'],
    [3,15,15,5,'Người Chơi Cùng','1f3b2','fs3'],
    [5,25,25,8,'Bạn Chơi Ăn Ý','1f0cf','fs5'],
    [7,40,40,12,'Bạn Hiền','1f375','fs7'],
    [10,60,60,16,'Bạn Tốt','1f31f','fs10'],
    [14,90,90,22,'Chiến Hữu','2694','fs14'],
    [21,130,130,30,'Bạn Thân','1f49e','fs21'],
    [30,200,200,40,'Bằng Hữu','1f3c5','fs30'],
    [50,300,300,60,'Tâm Giao','1fab7','fs50'],
    [100,600,600,100,'Tri Kỷ','1f451','fs100']
  ];
  const FS_TW='https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/';
  function fsTier(n){ let cur=null; for(const m of FS_MS){ if(n>=m[0]) cur=m; else break; } return cur; }   // mốc cao nhất đã đạt
  function fsTitle(n){ const c=fsTier(n); return c?c[4]:'Người Mới'; }
  function fsBdg(m,size,locked){ size=size||56; const [d,,,,nm,code,cls]=m;
    return `<span class="fs-bdg ${cls} ${locked?'lk':''}" style="width:${size}px;height:${size}px" title="${nm} · ${d} ngày"><img src="${FS_TW}${code}.png" alt="" loading="lazy" width="${Math.round(size*0.6)}" height="${Math.round(size*0.6)}"></span>`; }
  function fsBdgOf(n,size){ const c=fsTier(n); if(!c) return `<span class="fs-bdg fs0" style="width:${size||56}px;height:${size||56}px" title="Chưa có mốc"><img src="${FS_TW}2728.png" alt="" width="${Math.round((size||56)*0.55)}" height="${Math.round((size||56)*0.55)}"></span>`; return fsBdg(c,size); }
  let FPD={}, FRP={}, FPT=0;                                            // ngày chơi gần nhất của bạn bè (lấy từ hồ sơ), nhớ tạm 3 phút
  function fsLoad(force){ if(!P.user||!P.db||!P.prof) return Promise.resolve();
    const ids=Object.entries(P.friends||{}).filter(([,f])=>f.status==='friend').map(([id])=>id).slice(0,30); if(!ids.length) return Promise.resolve();
    if(!force&&Date.now()-FPT<18e4) return Promise.resolve(); FPT=Date.now();
    return Promise.all(ids.map(id=>P.db.collection('users').doc(id).get().then(d=>{ const u=d.exists?d.data():null; FPD[id]=(u&&u.prog&&u.prog.pd)||''; FRP[id]=u&&u.prog?Math.floor(+u.prog.rp||0):null; }).catch(()=>{}))).then(fsUpdate); }
  function fsUpdate(){ const g=G(); if(!g.fs) g.fs={}; const t=today(), y=yest(); let ch=false, got=[];
    Object.keys(FPD).forEach(id=>{ const e=g.fs[id]||(g.fs[id]={n:0,l:'',m:0});
      if(g.pd===t&&FPD[id]===t&&e.l!==t){ e.n=(e.l===y)?e.n+1:1; e.l=t; ch=true;
        FS_MS.forEach(m=>{ if(e.n>=m[0]&&(e.m||0)<m[0]){ e.m=m[0]; got.push([id,m]); } }); } });
    if(ch){ save(); got.forEach((x,i)=>{ const nm=(P.friends[x[0]]||{}).name||'bạn'; setTimeout(()=>{ P.toast&&P.toast('Chuỗi '+x[1][0]+' ngày với '+nm+'! +'+x[1][1]+' xu, +'+x[1][2]+' EXP, ✦+'+x[1][3]); grant({xu:x[1][1],xp:x[1][2]}); bonusEss(x[1][3]); },900+i*1200); }); refresh(); try{ P.drawDr&&P.drawDr(); }catch(e){} } }
  function fsOf(id){ const g=G(), e=g.fs&&g.fs[id]; if(!e) return 0; const t=today(); return (e.l===t||e.l===yest())?e.n:0; }
  function fsBadge(id){ const n=fsOf(id); if(!n) return ''; const done=(G().fs[id].l===today()), c=fsTier(n);
    const title=(c?c[4]+' · ':'')+n+' ngày'+(done?' (đã chơi hôm nay)':' (hôm nay chưa chơi)');
    return `<span class="fs ${done?'on':''}" title="${title}"><img src="${ROOT}brand/ic/i-fire.webp" alt="" style="width:13px;height:13px;vertical-align:-2px${done?'':';filter:grayscale(.8)'}"> ${n}${done?'':' ⏳'}</span>`; }
  /* cho phần tin riêng (core/tin.js): bạn bè, chuỗi chung, hôm nay ai đã chơi, số sao để so rank */
  function banBe(){ const g=G(), t=today(), y=yest(); return Object.keys(P.friends||{}).filter(id=>P.friends[id].status==='friend').map(id=>{ const e=(g.fs&&g.fs[id])||{}; return {id,name:P.friends[id].name||'Bạn',av:P.friends[id].av||'',n:fsOf(id),xong:e.l===t,hen:e.l===y,ho:FPD[id]===t,rp:FRP[id]==null?null:FRP[id]}; }); }
  function fsNext(n){ return FS_MS.find(m=>m[0]>n)||null; }
  function fsPrev(n){ let p=0; FS_MS.forEach(m=>{ if(m[0]<=n) p=m[0]; }); return p; }
  function fsTop(k){ const ids=Object.keys(P.friends||{}).filter(id=>P.friends[id].status==='friend'&&fsOf(id)>0).sort((a,b)=>fsOf(b)-fsOf(a)); return ids.slice(0,k||3).map(id=>({id:id,name:(P.friends[id]||{}).name||'',av:(P.friends[id]||{}).av||'',n:fsOf(id)})); }
  function fsAll(){ const ids=Object.keys(P.friends||{}).filter(id=>P.friends[id].status==='friend').sort((a,b)=>fsOf(b)-fsOf(a)); return ids.map(id=>({id:id,name:(P.friends[id]||{}).name||'',av:(P.friends[id]||{}).av||'',n:fsOf(id)})); }
  /* (24/12) Lớp của khối này đổi fsw → frsw: game Thiên Nhiên Gọi Mời có lớp .fsw riêng (ô lửa trại 84×100px) nên khối bị bóp hẹp và đè lên danh sách bạn bè khi mở trong game đó. */
  function fsHTML(){ if(!P.user||!P.prof) return ''; const T=fsTop(3), g=G();
    const card=x=>{ const nx=fsNext(x.n), pv=fsPrev(x.n), pct=nx?Math.round((x.n-pv)*100/(nx[0]-pv)):100, done=(g.fs[x.id].l===today()), tt=fsTier(x.n);
      return `<div class="fsc"><div class="fsc-h">${fsBdgOf(x.n,34)}<div class="fsc-nm"><b>${esc(x.name)}</b><small>${tt?tt[4]:'Người Mới'}</small></div><span class="fs ${done?'on':''}"><img src="${ROOT}brand/ic/i-fire.webp" alt="" style="width:14px;height:14px;vertical-align:-2px"> ${x.n}</span></div>
        <div class="fsc-b"><i style="width:${Math.max(4,pct)}%"></i></div></div>`; };
    return `<style>.frsw{margin:6px 0 10px;padding:11px;border-radius:16px;background:linear-gradient(180deg,#FFF7EA,#FFEFD6);border:1.5px solid #F2CF94}
      .frsw-t{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 8px;font:800 15px "Baloo 2",sans-serif;color:#7A4A00}.frsw-t small{font:600 11.5px "Be Vietnam Pro",sans-serif;color:#A27A3A}
      .fsc{display:block;padding:8px 10px;margin:0 0 7px;border-radius:12px;background:#fff;border:1px solid #F0DDB8}
      .fsc-h{display:flex;gap:8px;align-items:center;font:700 13.5px "Be Vietnam Pro",sans-serif;color:#1D2A4A}
      .fsc-nm{flex:1;min-width:0;display:flex;flex-direction:column}.fsc-nm b{line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fsc-nm small{font:600 10.5px "Be Vietnam Pro",sans-serif;color:#A27A3A;margin-top:-1px}
      .fsc-b{height:7px;margin:6px 0 0;border-radius:6px;background:#F1E6CF;overflow:hidden}.fsc-b i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#FFC24A,#FF7A00);box-shadow:0 0 6px rgba(255,140,0,.5)}
      .frsw-i{font:600 12px "Be Vietnam Pro",sans-serif;color:#8A6A30;margin:0 0 8px}
      .frsw-go{display:block;width:100%;margin-top:6px;padding:9px 12px;border:0;border-radius:11px;font:800 13px "Be Vietnam Pro",sans-serif;color:#fff;background:linear-gradient(180deg,#B8860B,#8B4513);box-shadow:0 3px 0 #5a2d0a;cursor:pointer;text-align:center}.frsw-go:active{transform:translateY(2px);box-shadow:none}</style>
      <div class="frsw"><div class="frsw-t">Chuỗi bạn bè<small>cùng chơi mỗi ngày</small></div>
      ${T.length?T.map(card).join(''):'<div class="frsw-i">Hôm nay cùng chơi ít nhất 1 ván với một người bạn để bắt đầu chuỗi. Lỡ một ngày thì chuỗi với người đó về 0.</div>'}
      <button class="frsw-go" data-fs-open="1">Mở trang Tri Kỷ · 10 mốc danh hiệu</button></div>`; }
  /* ---------- TRANG TRI KỶ: full page với 10 mốc danh hiệu, dải tiến độ, danh sách bạn ---------- */
  function fsPageHTML(){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem chuỗi với bạn bè.</div>`;
    const A=fsAll(), g=G(), best=Math.max(0,...Object.values(g.fs||{}).map(e=>e.m||0));
    const rw=m=>`+${m[1]} xu · +${m[2]} EXP · ✦${m[3]}`;
    const topN=A.length?Math.max(0,...A.map(x=>x.n)):0;
    const curTier=fsTier(topN), nxTier=fsNext(topN);
    const pctAll=nxTier?Math.round(topN*100/nxTier[0]):100;
    const friendCard=x=>{ const nx=fsNext(x.n), pv=fsPrev(x.n), pct=nx?Math.round((x.n-pv)*100/(nx[0]-pv)):100, done=(g.fs[x.id]&&g.fs[x.id].l===today()), tt=fsTier(x.n);
      return `<div class="fskf">
        ${fsBdgOf(x.n,72)}
        <div class="fskf-b">
          <div class="fskf-nm"><b>${esc(x.name)}</b>${done?'<span class="fskf-ok">🔥 hôm nay đã chơi</span>':'<span class="fskf-wt">⏳ hôm nay cùng chơi để giữ chuỗi</span>'}</div>
          <div class="fskf-tl">${tt?tt[4]:'Người Mới'} · <b>${x.n}</b> ngày</div>
          <div class="fskf-bar"><i style="width:${Math.max(3,pct)}%"></i></div>
          <div class="fskf-nx">${nx?`Còn <b>${nx[0]-x.n}</b> ngày lên <b>${nx[4]}</b> · ${rw(nx)}`:'Đã đạt mốc cao nhất — Tri Kỷ vĩnh viễn!'}</div>
        </div>
      </div>`; };
    /* (24/12) 10 mốc danh hiệu: mỗi mốc một hàng gọn — huy hiệu nhỏ bên trái, tên + (ngày · xu · ✦) ở giữa, trạng thái bên phải.
       Không còn đường tiến trình xuyên qua huy hiệu; thay bằng MỘT thanh tổng "đã mở x/10" ở trên.
       Logic giữ nguyên: mốc "đã mở" khi best (mốc cao nhất từng nhận thưởng với một người bạn bất kỳ) ≥ số ngày của mốc. */
    const openN=FS_MS.filter(m=>best>=m[0]).length;
    const IC_OK='<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#2E9B57"/><path d="M5.6 10.4l2.9 2.9 5.9-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const IC_LK='<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M6.4 9V6.8a3.6 3.6 0 0 1 7.2 0V9" fill="none" stroke="#9A7B45" stroke-width="1.8" stroke-linecap="round"/><rect x="4.4" y="9" width="11.2" height="8" rx="2" fill="#C9A866"/><circle cx="10" cy="12.6" r="1.3" fill="#7A5A1E"/></svg>';
    const node=(m,i)=>{ const ok=best>=m[0], now=curTier&&curTier[0]===m[0];
      return `<div class="fsm-r ${ok?'ok':'lk'} ${now?'now':''}" title="${esc(m[4])} · ${m[0]} ngày · +${m[1]} xu · +${m[2]} EXP · ✦${m[3]}">
        ${fsBdg(m,36,false)}
        <div class="fsm-b"><b>${esc(m[4])}</b><span>${m[0]} ngày · +${m[1]} xu · ✦${m[3]}</span></div>
        <div class="fsm-s">${ok?IC_OK+'<i>Đã nhận</i>':IC_LK}</div>
      </div>`; };
    return `<div class="fskh">
      <div class="fskh-t"><b>Hành trình Tri Kỷ</b><small>Chơi cùng nhau mỗi ngày — chuỗi lớn dần, tình bạn lên bậc</small></div>
      <div class="fskh-you">
        ${fsBdgOf(topN,96)}
        <div class="fskh-y">
          <div class="fskh-dh">${curTier?curTier[4]:'Người Mới'}</div>
          <div class="fskh-sub">Chuỗi cao nhất hiện tại: <b>${topN}</b> ngày${A.length?` với ${esc(A[0].name)}`:''}</div>
          ${nxTier?`<div class="fskh-bar"><i style="width:${pctAll}%"></i></div>
          <div class="fskh-nx">Còn <b>${nxTier[0]-topN}</b> ngày để lên <b>${nxTier[4]}</b></div>`:'<div class="fskh-nx fskh-max">👑 Đã đạt mốc cao nhất — Tri Kỷ vĩnh viễn</div>'}
        </div>
      </div>
    </div>
    <div class="fsks">
      <div class="fsks-h">Bạn bè đang cùng chuỗi (${A.filter(x=>x.n>0).length})</div>
      ${A.length?A.map(friendCard).join(''):'<div class="fsk-empty">Chưa có bạn nào trong chuỗi. Cùng chơi ít nhất 1 ván online với bạn bè mỗi ngày để bắt đầu chuỗi.</div>'}
    </div>
    <div class="fskms fsm">
      <div class="fsm-h"><b>10 mốc danh hiệu</b><span>Mỗi mốc thưởng 1 lần cho mỗi người bạn</span></div>
      <div class="fsm-p" title="Đã mở ${openN}/10 danh hiệu"><div class="fsm-bar"><i style="width:${openN*10}%"></i></div><b>${openN}/10</b></div>
      <div class="fsm-l">${FS_MS.map(node).join('')}</div>
    </div>
    <div class="fsk-note">
      <div class="fsk-note-h">Luật chơi</div>
      <ul>
        <li>Mỗi ngày (giờ Việt Nam) cả hai cùng chơi ít nhất 1 ván online → chuỗi với người đó +1.</li>
        <li>Lỡ 1 ngày → chuỗi với người đó về 0.</li>
        <li>Chuỗi tính riêng cho từng người, không lẫn lộn.</li>
        <li>Mỗi mốc chỉ nhận thưởng 1 lần cho mỗi người bạn — mất chuỗi rồi gây lại vẫn giữ thưởng đã nhận.</li>
      </ul>
    </div>`; }

  /* ---------- TRANG NHIỆM VỤ: 3 section các thanh nhiệm vụ đẹp ---------- */
  const QS_CLS={
    q1:'qc6', q2:'qc9', q3:'qc3',
    d_p3:'qc6', d_p5:'qc6', d_w2:'qc9', d_o2:'qc3', d_ow1:'qc5', d_g2:'qc4', d_g3:'qc4', d_l1:'qc2',
    w_p15:'qc6', w_w7:'qc9', w_o6:'qc3', w_g4:'qc4', w_d5:'qc1'
  };
  // dải màu dọc bên trái thay cho icon (lớp qsl-qcN)
  function qsCls(id){ return 'qsl-'+(QS_CLS[id]||'qc6'); }

  function qsPageHTML(){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem nhiệm vụ.</div>`;
    const g=G(), t=today(), qd=g.qd===t, M=missions();
    const core=QUESTS.map(q=>({id:q[0],n:q[1],ok:!!(qd&&g[q[0]]),xp:q[2],xu:q[3],es:q[4]}));
    const coreDone=core.filter(x=>x.ok).length;
    const dDone=M.d.filter(x=>x.got).length, wDone=M.w.filter(x=>x.got).length;

    const bar=(p,t)=>`<div class="qsp-bar"><i style="width:${Math.min(100,Math.round(p*100/t))}%"></i></div>`;

    // Thanh nhiệm vụ cốt lõi (tự nhận)
    const coreRow=c=>`<div class="qsp-row ${qsCls(c.id)} ${c.ok?'done':''}">
      <div class="qsp-b">
        <div class="qsp-t"><b>${esc(c.n)}</b>${c.ok?'<span class="qsp-tag ok">✓ Đã xong</span>':'<span class="qsp-tag pg">0/1</span>'}</div>
        <div class="qsp-rw">+${c.xp} EXP · +${c.xu} xu · ✦${c.es}</div>
        ${bar(c.ok?1:0,1)}
      </div>
    </div>`;

    // Thanh nhiệm vụ ngày/tuần
    const msRow=v=>`<div class="qsp-row ${qsCls(v.id)} ${v.got?'done':v.done?'rdy':''}">
      <div class="qsp-b">
        <div class="qsp-t"><b>${esc(v.n)}</b>${v.got?'<span class="qsp-tag ok">✓ Đã nhận</span>':v.done?`<button class="qsp-go" data-mc="${v.id}">Nhận thưởng</button>`:`<span class="qsp-tag pg">${v.p}/${v.t}</span>`}</div>
        <div class="qsp-rw">+${v.xp} EXP · +${v.xu} xu · ✦${v.es}</div>
        ${bar(v.p,v.t)}
      </div>
    </div>`;

    return `<div class="qsp-sum">
      <div class="qsp-sum-row"><div class="qsp-sum-b"><b>Cốt lõi</b><small>${coreDone}/3</small></div></div>
      <div class="qsp-sum-row"><div class="qsp-sum-b"><b>Mỗi ngày</b><small>${dDone}/3</small></div></div>
      <div class="qsp-sum-row"><div class="qsp-sum-b"><b>Mỗi tuần</b><small>${wDone}/5</small></div></div>
    </div>
    <div class="qsp-sec">
      <div class="qsp-h">Cốt lõi <small>${coreDone}/3</small></div>
      ${core.map(coreRow).join('')}
    </div>
    <div class="qsp-sec">
      <div class="qsp-h">Mỗi ngày <small>${dDone}/3</small></div>
      ${M.d.map(msRow).join('')}
    </div>
    <div class="qsp-sec">
      <div class="qsp-h">Mỗi tuần <small>${wDone}/5</small></div>
      ${M.w.map(msRow).join('')}
      <div class="qsp-wb ${M.wb.got?'got':M.wb.ready?'rdy':''}">
        <span class="qsp-wb-ic">🎁</span>
        <div class="qsp-wb-b"><b>Thưởng trọn bộ tuần</b>
          <div class="qsp-wb-rw">+${W_BONUS[0]} EXP · +${W_BONUS[1]} xu · ✦${W_BONUS[2]}</div></div>
        ${M.wb.got?'<span class="qsp-tag ok">✓ Đã nhận</span>':M.wb.ready?'<button class="qsp-go lg" data-mb="1">Nhận</button>':`<span class="qsp-tag pg">${wDone}/5</span>`}
      </div>
    </div>`; }

  /* ---------- TRANG CHUỖI NGÀY CHƠI (full page) — 5 mốc 7/14/30/60/100 ---------- */
  // mốc chuỗi + tên danh hiệu + emoji + class
  const ST_MST=[
    [7,40,'Lửa Nhỏ','1f525','sc1'],
    [14,60,'Lửa Bền','1f331','sc2'],
    [30,100,'Lửa Vàng','1f3c5','sc3'],
    [60,150,'Lửa Rực','1f3c6','sc4'],
    [100,250,'Lửa Thánh','1f451','sc5']
  ];
  function stPageHTML(){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem chuỗi ngày chơi.</div>`;
    const g=G(), st=stShow(g), best=Math.max(g.bst||0,st), frz=g.frz||0;
    const pdays=g.pdays||[], t=today();
    const curTier=ST_MST.filter(m=>st>=m[0]).pop();
    const nxTier=ST_MST.find(m=>m[0]>st);
    const pctAll=nxTier?Math.round(st*100/nxTier[0]):100;
    const idx=curTier?ST_MST.findIndex(m=>m[0]===curTier[0]):-1;
    let prog; if(idx<0) prog=st>0?Math.min(11,(st/7)*11):0;
    else if(idx===4) prog=100;
    else { const cd=ST_MST[idx][0], nd=ST_MST[idx+1][0]; prog=idx/4*100+Math.min(1,(st-cd)/(nd-cd))*(1/4)*100; }
    // 5 mốc dạng danh sách: đã đạt = màu đậm, mốc kế tiếp = viền cam nhấp nháy, mốc sau = màu dịu + khóa. Đoạn nối nằm SAU huy hiệu, không đè.
    const smk=Math.max(g.smk||0,st);
    const node=(m,i)=>{ const ok=smk>=m[0], nx=!ok&&nxTier&&nxTier[0]===m[0], nm=ST_MST[i+1];
      const f=nm?(smk>=nm[0]?1:Math.max(0,Math.min(1,(st-m[0])/(nm[0]-m[0])))):0;
      const pill=ok?'<span class="stm-pl ok">✓ Đã đạt</span>':nx?`<span class="stm-pl nx">Còn ${m[0]-st} ngày</span>`:'<span class="stm-pl lk">Chưa mở</span>';
      return `<div class="stm-r ${ok?'ok':nx?'nx':'lk'}" style="--f:${f.toFixed(3)}">
        <span class="stm-ic"><span class="fs-bdg ${m[4]}"><img src="${FS_TW}${m[3]}.png" alt="" width="34" height="34"></span>${ok||nx?'':'<i class="stm-lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"/></svg></i>'}</span>
        <span class="stm-b"><b>${esc(m[2])}</b><small>${m[0]} ngày liên tiếp</small></span>
        <span class="stm-e"><span class="stm-rw">✦${m[1]}</span>${pill}</span>
      </div>`; };
    // lịch 4 tuần (Thứ Hai → Chủ nhật), tuần cuối là tuần này. Tính theo giờ Việt Nam, không lệch ngày.
    const days=playDays(g), ymd=ms=>{ const d=new Date(ms); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
    const tA=t.split('-'), tMs=Date.UTC(+tA[0],+tA[1]-1,+tA[2]), wd=(new Date(tMs).getUTCDay()+6)%7, start=tMs-(21+wd)*864e5;
    const cal=[]; for(let i=0;i<28;i++){ const ms=start+i*864e5, ds=ymd(ms); cal.push({ds,dn:new Date(ms).getUTCDate(),on:days.indexOf(ds)>=0,today:ds===t,fut:ms>tMs}); }
    const played=cal.filter(d=>d.on).length;
    return `<div class="fskh fskh-st">
      <div class="fskh-t"><b>Chuỗi Lửa</b><small>Chơi mỗi ngày — giữ ngọn lửa cháy mãi</small></div>
      <div class="fskh-you">
        <span class="fs-bdg st-me ${curTier?curTier[4]:'sc0'}"><img src="${FS_TW}${curTier?curTier[3]:'1f525'}.png" alt="" width="54" height="54"></span>
        <div class="fskh-y">
          <div class="fskh-dh">${curTier?curTier[2]:'Mới bắt đầu'}</div>
          ${nxTier?`<div class="fskh-bar"><i style="width:${pctAll}%"></i></div>
          <div class="fskh-nx">Còn <b>${nxTier[0]-st}</b> ngày để lên <b>${nxTier[2]}</b></div>`:'<div class="fskh-nx fskh-max">👑 Lửa Thánh vĩnh viễn</div>'}
        </div>
      </div>
      <div class="st-sts">
        <div class="st-s"><span>🔥</span><b>${st}</b><small>ngày liên tiếp</small></div>
        <div class="st-s"><span>🏆</span><b>${best}</b><small>kỷ lục</small></div>
        <div class="st-s"><span>🧊</span><b>${frz}</b><small>băng giữ chuỗi</small></div>
      </div>
    </div>
    <div class="fskms stm-box">
      <div class="fsks-h">5 mốc Chuỗi Lửa <small>nhận ✦ 1 lần khi đạt</small></div>
      <div class="stm">${ST_MST.map(node).join('')}</div>
    </div>
    <div class="fsks st-calw">
      <div class="fsks-h">28 ngày gần đây <small>đã chơi ${played}/28 ngày</small></div>
      <div class="st-cal">${['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<span class="st-wd">${x}</span>`).join('')}${cal.map(d=>`<span class="st-cd ${d.on?'on':''} ${d.today?'tod':''} ${d.fut?'fut':''}" title="${d.ds}${d.on?' · đã chơi':''}">${d.dn}</span>`).join('')}</div>
      <div class="st-lg"><span><i class="st-lg-on"></i>Đã chơi</span><span><i class="st-lg-off"></i>Chưa chơi</span><span><i class="st-lg-tod"></i>Hôm nay</span></div>
    </div>
    <div class="fsk-note">
      <div class="fsk-note-h">Luật chuỗi</div>
      <ul>
        <li>Chuỗi +1 mỗi ngày (giờ Việt Nam) khi bạn chơi ít nhất 1 ván.</li>
        <li>Lỡ 1 ngày → chuỗi về 0, trừ khi bạn có <b>Băng giữ chuỗi</b> (mua 200 xu ở Shop, giữ tối đa 2 ngày).</li>
        <li>Giữ chuỗi càng lâu → tinh túy mỗi ván nhân cao hơn (3 ngày ×1.1, 7 ngày ×1.2, 14 ngày ×1.3, 30 ngày ×1.5).</li>
      </ul>
    </div>`; }

  /* ---------- TRANG XẾP HẠNG (full page) — 12 bậc rank ---------- */
  function rkPageHTML(){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem xếp hạng.</div>`;
    const g=G(), L=lvl(g.xp), T=rtier(g), curIdx=T.k-1;
    const nxTier=TIERS[curIdx+1];
    const node=(t,i)=>{ const ok=i<=curIdx, now=i===curIdx, left=i/(TIERS.length-1)*100;
      return `<div class="fsk-node ${ok?'ok':'lk'} ${now?'now':''}" style="left:${left}%">
        <img class="fs-rkb ${ok?'':'lk'}" src="${ROOT}brand/rank/${t.bi}.webp" alt="${esc(t.name)}" width="60" height="60" loading="lazy">
        <div class="fsk-node-nm">${esc(t.name)}</div>
        <div class="fsk-node-dy">Bậc ${t.k}</div>
      </div>`; };
    const pctInTier=T.pct||0;
    return `<div class="fskh fskh-rk" style="background:linear-gradient(160deg,${T.col2} 0%,#1a0f2a 100%)!important">
      <div class="fskh-t"><b>Hành trình Rank</b><small>Thắng ván xếp hạng — leo bậc, lên sao</small></div>
      <div class="fskh-you">
        <img class="fs-rkb fs-rkb-me" src="${ROOT}brand/rank/${TIERS[curIdx].bi}.webp" alt="${esc(T.name)}" width="104" height="104">
        <div class="fskh-y">
          <div class="fskh-dh" style="color:${T.col}!important">${esc(T.full||T.name)}</div>
          <div class="fskh-sub">${g.rp||0} sao tích lũy</div>
          ${nxTier?`<div class="fskh-bar"><i style="width:${pctInTier}%"></i></div>
          <div class="fskh-nx">Đạt ${pctInTier}% bậc hiện tại · Bậc kế: <b>${nxTier.name}</b></div>`:'<div class="fskh-nx fskh-max">👑 Bậc cao nhất — Thánh Đế</div>'}
        </div>
        ${capHTML(g.xp)}
      </div>
    </div>
    <div class="fskms">
      <div class="fsks-h">12 bậc Rank <small>leo từ Đồng đến Thánh Đế</small></div>
      <div class="fsk-track-wrap"><div class="fsk-track-inner" style="min-width:1400px">
        <div class="fsk-rail fs-rkrail" style="--p:${((curIdx+pctInTier/100)/(TIERS.length-1)*100).toFixed(1)}"><i style="width:${((curIdx+pctInTier/100)/(TIERS.length-1)*100).toFixed(1)}%"></i></div>
        ${TIERS.map(node).join('')}
      </div></div>
      <div class="fsk-swipe-hint">← vuốt ngang để xem đủ 12 bậc →</div>
    </div>
    ${rkGuideHTML()}
    </div>`; }

  /* ---------- HƯỚNG DẪN LÊN RANK: nằm ở core/sao.js, cùng chỗ xếp loại trò ---------- */
  const rkGuideHTML=()=>window.PBG_SAO?PBG_SAO.guide():'';

  /* ---------- TRANG GIẢI TUẦN (full page) — top 20 ---------- */
  async function lgLoad(){
    try{ if(!P.user||!P.db) return [];
      const g=G(); rollWeek(g);
      let qs; try{ qs=await P.db.collection('users').where('prog.wk','==',g.wk).orderBy('prog.wes','desc').limit(30).get(); }catch(e1){ qs=await P.db.collection('users').orderBy('prog.wes','desc').limit(30).get(); }
      const rows=[]; qs.forEach(d=>{ const u=d.data()||{}; if(u.prog&&u.prog.wk===g.wk&&(u.prog.wes||0)>0) rows.push({uid:d.id,name:u.name||'Người chơi',av:u.avatar,prog:u.prog,es:u.prog.wes||0}); });
      if(P.user&&!rows.some(r=>r.uid===P.user.uid)) rows.push({uid:P.user.uid,name:(P.prof&&P.prof.name)||'Bạn',av:P.prof&&P.prof.avatar,prog:g,es:g.wes||0});
      rows.sort((x,y)=>y.es-x.es); return rows.slice(0,20);
    }catch(e){ return []; } }
  /* Dữ liệu cho trang Xếp hạng mới (core/xephang.js): cùng truy vấn với lgLoad, chỉ trả thêm vị trí của mình.
     fetched = số người lấy được từ máy chủ (tối đa 30); mình nằm ngoài số đó thì không biết hạng chính xác. */
  async function lgBoard(){
    if(!P.user||!P.db) return null;
    const g=G(); rollWeek(g); const rows=[]; let err=false;
    try{ let qs; try{ qs=await P.db.collection('users').where('prog.wk','==',g.wk).orderBy('prog.wes','desc').limit(30).get(); }catch(e1){ qs=await P.db.collection('users').orderBy('prog.wes','desc').limit(30).get(); }
      qs.forEach(d=>{ const u=d.data()||{}; if(u.prog&&u.prog.wk===g.wk&&(u.prog.wes||0)>0) rows.push({uid:d.id,name:u.name||'Người chơi',av:u.avatar,prog:u.prog,es:u.prog.wes||0}); });
    }catch(e){ err=true; }
    const fetched=rows.length, mine=g.wes||0; let inList=rows.some(r=>r.uid===P.user.uid);
    rows.forEach(r=>{ if(r.uid===P.user.uid){ r.es=Math.max(r.es,mine); r.prog=g; r.name=(P.prof&&P.prof.name)||r.name; r.av=(P.prof&&P.prof.avatar)||r.av; } });
    if(!inList&&mine>0) rows.push({uid:P.user.uid,name:(P.prof&&P.prof.name)||'Bạn',av:P.prof&&P.prof.avatar,prog:g,es:mine});
    rows.sort((x,y)=>y.es-x.es);
    return {wk:g.wk, rows, me:P.user.uid, mine, fetched, exact:inList||fetched<30, err};
  }
  function lgPageHTML(rows){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem giải tuần.</div>`;
    rows = rows || [];
    const g=G(); const myES=g.wes||0; const myPos=rows.findIndex(r=>r.uid===P.user.uid)+1;
    const prize=[['👑','Quán Quân','#FFD86B','#B8860B',200,60],['🥈','Hạng 2','#D0D5DC','#6B7280',120,40],['🥉','Hạng 3','#D8A378','#8B4513',80,25]];
    const row=(r,i)=>{ const T=rtier(r.prog), me=P.user&&r.uid===P.user.uid;
      const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`;
      const pr=i<3?prize[i]:i<10?['','Top 10','#A0D8FF','#2A6ED4',40,10]:['','',''];
      return `<div class="lgr ${me?'me':''} ${i<3?'top':''}">
        <span class="lgr-no" style="${i<3?`background:linear-gradient(135deg,${pr[2]},${pr[3]});color:#fff`:''}">${medal}</span>
        <span class="lgr-nm">${esc(me?(r.name+' (bạn)'):r.name)}</span>
        <span class="lgr-tier" style="color:${T.col2}">${esc(T.name)}</span>
        <span class="lgr-es">✦ ${r.es}</span>
        ${i<10?`<span class="lgr-pz">+${pr[4]} xu · ✦${pr[5]}</span>`:'<span class="lgr-pz">—</span>'}
      </div>`; };
    return `<div class="fskh fskh-lg">
      <div class="fskh-t"><b>Giải Đấu Tuần</b><small>Chủ nhật 23:59 trao thưởng — tuần mới bắt đầu</small></div>
      <div class="fskh-you">
        <span class="fs-bdg qc7" style="width:96px;height:96px;flex-shrink:0"><img src="${FS_TW}1f3c6.png" alt="" width="58" height="58"></span>
        <div class="fskh-y">
          <div class="fskh-dh">${myPos>0?`Hạng #${myPos}`:'Chưa có điểm'}</div>
          <div class="fskh-sub">Tinh túy tuần này: <b>✦ ${myES}</b> · Tuần: ${g.wk||'—'}</div>
          <div class="fskh-nx">${myPos>=1&&myPos<=10?`Đang ở top ${myPos<=3?'3':'10'} — cố gắng giữ hạng!`:'Chơi với người thật, bàn đông, ván lâu để leo top.'}</div>
        </div>
      </div>
    </div>
    <div class="fsks">
      <div class="fsks-h">Bảng xếp hạng tuần (top 20)</div>
      <div class="lgbox">
        ${rows.length?rows.map(row).join(''):'<div class="fsk-empty">Tuần này chưa ai có điểm. Chơi 1 ván online để mở màn!</div>'}
      </div>
    </div>
    <div class="fskms">
      <div class="fsks-h">Thưởng tuần (trao vào Chủ nhật 23:59)</div>
      <div class="lgpz">
        <div class="lgpz-c top1"><span>👑</span><b>Quán Quân</b><em>+200 xu · ✦60</em></div>
        <div class="lgpz-c top2"><span>🥈</span><b>Hạng 2</b><em>+120 xu · ✦40</em></div>
        <div class="lgpz-c top3"><span>🥉</span><b>Hạng 3</b><em>+80 xu · ✦25</em></div>
        <div class="lgpz-c top10"><span>🏅</span><b>Top 4–10</b><em>+40 xu · ✦10</em></div>
      </div>
    </div>
    <div class="fsk-note">
      <div class="fsk-note-h">Luật giải tuần</div>
      <ul>
        <li>Xếp theo <b>tinh túy kiếm được trong tuần</b> (từ thứ Hai đến Chủ nhật).</li>
        <li>Chơi với người thật, bàn đông, ván lâu, giữ chuỗi ngày → tinh túy nhân cao hơn.</li>
        <li>Chủ nhật 23:59 chốt bảng, trao thưởng, tuần mới reset về 0.</li>
      </ul>
    </div>`; }

  /* ---------- TRANG THÀNH TÍCH (full page) ---------- */
  const ACH_IC=['1f3b2','1f947','1f4aa','1f3c6','1f525','1f30d','1f310','1f3c5','1f331','1f948','1f3c5','1f465'];
  function achPageHTML(){
    if(!P.user||!P.prof) return `<div class="fsk-empty">Đăng nhập để xem thành tích.</div>`;
    const g=G(), s=stats();
    const got=ACH.filter(A=>g.ach&&g.ach[A.id]).length;
    const row=(A,i)=>{ const ok=!!(g.ach&&g.ach[A.id]), code=ACH_IC[i]||'1f3c5';
      return `<div class="achr ${ok?'got':''}">
        <span class="fs-bdg ${ok?'qc8':'qc0'}" style="width:60px;height:60px;flex-shrink:0;${ok?'':'filter:grayscale(1);opacity:.5'}"><img src="${FS_TW}${code}.png" alt="" width="36" height="36"></span>
        <div class="achr-b">
          <div class="achr-h"><b>${esc(A.n)}</b>${ok?'<span class="achr-ok">✓ Đã đạt</span>':'<span class="achr-wt">Chưa đạt</span>'}</div>
          <div class="achr-d">${esc(A.d)}</div>
          <div class="achr-rw">+${A.xp} EXP · +${A.xu} xu${A.av?' · 🎁 ảnh đại diện':''}</div>
        </div>
      </div>`; };
    return `<div class="fskh fskh-ach">
      <div class="fskh-t"><b>Hành trình Thành Tích</b><small>Mở từng huy chương — chứng minh bạn là cao thủ</small></div>
      <div class="fskh-you">
        <span class="fs-bdg qc8" style="width:96px;height:96px;flex-shrink:0"><img src="${FS_TW}1f3c5.png" alt="" width="58" height="58"></span>
        <div class="fskh-y">
          <div class="fskh-dh">${got}/${ACH.length} huy chương</div>
          <div class="fskh-sub">${s.games||0} ván · ${s.wins||0} thắng · ${s.ng||0} game khác nhau · ${s.fr||0} bạn</div>
          <div class="fskh-bar"><i style="width:${Math.round(got*100/ACH.length)}%"></i></div>
        </div>
      </div>
    </div>
    <div class="fsks">
      <div class="fsks-h">Danh sách thành tích</div>
      <div class="achbox">${ACH.map(row).join('')}</div>
    </div>`; }

  /* ---------- ĐỒ TRANG TRÍ: lưng bài, màu bàn, gói nhãn dán (mua bằng xu) ---------- */
  const CBACKS=[
    {k:'cb0',n:'Mặc định của game',p:0},
    {k:'cbdo',n:'Đỏ Rượu Hoa Văn',p:200,bg:'repeating-linear-gradient(45deg,#7d1526 0 5px,#5e0f1d 5px 10px)',in:'radial-gradient(circle,#f1cf73 0 16%,transparent 17%),radial-gradient(circle,transparent 0 30%,rgba(241,207,115,.55) 31% 34%,transparent 35%),linear-gradient(135deg,#94203a,#4d0a17)',bd:'#f1cf73'},
    {k:'cbngoc',n:'Ngọc Lục Bảo',p:200,bg:'repeating-linear-gradient(-45deg,#0f6b55 0 6px,#0b5443 6px 12px)',in:'conic-gradient(from 45deg,#13a07d 0 25%,#0b5443 0 50%,#13a07d 0 75%,#0b5443 0) 0 0/14px 14px',bd:'#d9f7ec'},
    {k:'cbkim',n:'Đen Vàng Kim',p:200,bg:'linear-gradient(160deg,#2a2a2a,#0d0d0d)',in:'repeating-linear-gradient(90deg,transparent 0 6px,rgba(232,190,90,.35) 6px 7px),repeating-linear-gradient(0deg,transparent 0 6px,rgba(232,190,90,.35) 6px 7px),#141414',bd:'#e8be5a'},
    {k:'cbsao',n:'Tím Ngân Hà',p:200,bg:'linear-gradient(160deg,#3b2a8f,#140d3d)',in:'radial-gradient(circle at 25% 30%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 1.5px),radial-gradient(circle at 45% 80%,#ffd86b 0 1.5px,transparent 2px),radial-gradient(ellipse at 50% 50%,#7b5cff,#1c1250)',bd:'#c9b8ff'}];
  const TSKINS=[
    {k:'t0',n:'Theo từng game',p:0},
    {k:'tdo',n:'Nỉ Đỏ Sòng Bài',p:300,f1:'#b8293c',f2:'#5a0c17',rim:'#2e1a10',rim2:'#6e4526'},
    {k:'tlam',n:'Nỉ Xanh Đêm',p:300,f1:'#2456a8',f2:'#0b1f45',rim:'#151a24',rim2:'#3c4658'},
    {k:'ttim',n:'Nhung Tím Hoàng Gia',p:300,f1:'#6c3bb8',f2:'#25104d',rim:'#2b1d0d',rim2:'#a3792f'},
    {k:'tgo',n:'Mặt Gỗ Sồi',p:300,f1:'#b9844e',f2:'#6b4321',rim:'#3a2312',rim2:'#7a5030'},
    {k:'tden',n:'Đá Đen Bóng',p:300,f1:'#3a3f47',f2:'#0e1013',rim:'#5b4a22',rim2:'#c9a24a'}];
  const STKP=window.PBG_STKP=window.PBG_STKP||[
    {k:'meo',n:'Mèo Lầy',e:['😸','😹','😻','🙀','😿','😼','😽','😾']},
    {k:'an',n:'Ăn Uống',e:['🍜','🧋','🍕','🍗','🍉','🍦','🥟','🍻']},
    {k:'vui',n:'Ăn Mừng',e:['🎉','🥳','🏆','💪','🔥','👑','💯','🚀']},
    {k:'cay',n:'Cay Cú',e:['😤','🤬','😭','🥲','🤡','💀','🙈','🫠']}];
  const STK_PRICE=100;
  const has=k=>G().own.indexOf(k)>=0;
  function applySkins(){ const g=G(); let css='';
    const C=CBACKS.find(x=>x.k===g.cb&&x.p&&has('cb:'+x.k));
    if(C) css+=`html body .pc.back.back{background:${C.bg}!important;border:2px solid ${C.bd}!important}html body .pc.back.back::after{background:${C.in}!important;border:1.5px solid ${C.bd}!important;opacity:1}`;
    const T=TSKINS.find(x=>x.k===g.tb&&x.p&&has('tb:'+x.k));
    if(T) css+=`html body.ov{--ov-f1:${T.f1}!important;--ov-f2:${T.f2}!important;--ov-rim:${T.rim}!important;--ov-rim2:${T.rim2}!important}`;
    let st=document.getElementById('pj-skin'); if(!st){ st=document.createElement('style'); st.id='pj-skin'; document.head.appendChild(st); } st.textContent=css; }
  function stkOwned(){ return STKP.filter(p=>has('sp:'+p.k)); }
  const cbPrev=C=>`<span class="pj-cb" style="${C.p?`background:${C.bg};border-color:${C.bd}`:''}">${C.p?`<i style="background:${C.in};border-color:${C.bd}"></i>`:'<i class="d"></i>'}</span>`;
  const tbPrev=T=>`<span class="pj-tbp" style="${T.p?`background:linear-gradient(180deg,${T.rim2},${T.rim})`:''}"><i style="${T.p?`background:radial-gradient(ellipse at 50% 42%,${T.f1},${T.f2} 80%)`:''}"></i></span>`;
  function skinBody(tab){ const g=G();
    if(tab==='cb') return `<div class="sub" style="margin:0">Lưng bài dùng cho các game bài tây (Poker, Tiến Lên, Phỏm, Xì Dách, Ba Cây).</div><div class="pj-avs">`+CBACKS.map(C=>{ const ok=!C.p||has('cb:'+C.k), on=(g.cb||'cb0')===C.k; return `<button class="pj-av ${ok?'':'lk'} ${on?'on':''}" data-cb="${C.k}">${cbPrev(C)}<span>${esc(C.n)}</span>${ok?'':`<span class="lt">${IC('i-coin',13)} ${C.p} xu</span>`}</button>`; }).join('')+'</div>';
    if(tab==='tb') return `<div class="sub" style="margin:0">Màu bàn thay mặt bàn hình bầu dục trong các game bài.</div><div class="pj-avs">`+TSKINS.map(T=>{ const ok=!T.p||has('tb:'+T.k), on=(g.tb||'t0')===T.k; return `<button class="pj-av ${ok?'':'lk'} ${on?'on':''}" data-tb="${T.k}">${tbPrev(T)}<span>${esc(T.n)}</span>${ok?'':`<span class="lt">${IC('i-coin',13)} ${T.p} xu</span>`}</button>`; }).join('')+'</div>';
    if(tab==='sp') return `<div class="sub" style="margin:0">Gói nhãn dán dùng trong khung trò chuyện của phòng chơi. Mỗi gói ${STK_PRICE} xu.</div>`+STKP.map(p=>{ const ok=has('sp:'+p.k); return `<div class="pj-sp"><div class="h"><b>${esc(p.n)}</b>${ok?'<span class="ok">Đã có</span>':`<button class="pj-ok sm" data-sp="${p.k}">${IC('i-coin',14)} ${STK_PRICE} xu</button>`}</div><div class="e">${p.e.map(x=>`<span>${x}</span>`).join('')}</div></div>`; }).join('');
    if(tab==='vi'){ const L=(g.xl||[]); return `<div class="pj-wal"><div class="bal">${IC('i-coin',34)}<b>${g.xu}</b><span>xu</span></div>${refHTML()}
      <div class="how"><div><b>Kiếm xu</b></div><div>Đăng nhập mỗi ngày: +50</div><div>Ván với người: hạng 1 +20, hạng 2 +10, hạng 3 +5, còn lại +2 (2 người: thắng +20, thua +2)</div><div>Ván với máy: 1/3 số trên</div><div>Nhiệm vụ ngày: +10 đến +50 xu mỗi nhiệm vụ</div><div>Mời bạn tạo tài khoản: +100 xu mỗi người (cả bạn và người được mời)</div><div>Lên cấp: +30 · Lên bậc rank: +50 · Lên rank mới: +200</div><div>Giải tuần: top 1 +200, top 2 +120, top 3 +80, top 10 +40</div><div>Bàn cược: 1 xu đổi 100 phỉnh, rời bàn đổi ngược lại</div></div>
      <div class="pj-h">Lịch sử gần đây</div>${L.length?`<div class="pj-xl">`+L.slice(0,30).map(x=>{ const d=new Date(x.t+7*3600e3); return `<div class="r"><span class="w">${esc(x.w||'')}</span><span class="t">${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}</span><b class="${x.n>0?'p':'m'}">${x.n>0?'+':''}${x.n}</b></div>`; }).join('')+'</div>':'<div class="sub">Chưa có giao dịch nào.</div>'}</div>`; }
    return ''; }
  function skinBind(b){ const g=G();
    b.querySelectorAll('[data-cb]').forEach(x=>x.onclick=()=>{ const C=CBACKS.find(c=>c.k===x.dataset.cb); if(!C.p||has('cb:'+C.k)){ g.cb=C.k; save(); applySkins(); avOpen(); return; } buy(C.p,'Lưng bài '+C.n,()=>{ g.own.push('cb:'+C.k); g.cb=C.k; save(); applySkins(); avOpen(); }); });
    b.querySelectorAll('[data-tb]').forEach(x=>x.onclick=()=>{ const T=TSKINS.find(c=>c.k===x.dataset.tb); if(!T.p||has('tb:'+T.k)){ g.tb=T.k; save(); applySkins(); avOpen(); return; } buy(T.p,'Màu bàn '+T.n,()=>{ g.own.push('tb:'+T.k); g.tb=T.k; save(); applySkins(); avOpen(); }); });
    b.querySelectorAll('[data-sp]').forEach(x=>x.onclick=()=>{ const p=STKP.find(c=>c.k===x.dataset.sp); buy(STK_PRICE,'Gói nhãn dán '+p.n,()=>{ g.own.push('sp:'+p.k); save(); avOpen(); }); }); }
  function walletOpen(){ avOpen('vi'); }


  /* ---------- MỜI BẠN: bạn mới tạo tài khoản qua link mời -> mỗi người +100 xu (người mời tối đa 20 bạn) ---------- */
  const REF_XU=100, REF_MAX=20;
  const refLink=()=>{ try{ return new URL(ROOT+'index.html',location.href).href.split('#')[0].split('?')[0]+'?ref='+encodeURIComponent(P.user.uid); }catch(e){ return ''; } };
  function refJoin(g){ let r=null; try{ r=localStorage.getItem('pbg-ref'); localStorage.removeItem('pbg-ref'); }catch(e){}
    if(!r||!P.user||r===P.user.uid||g.rfb) return;
    const ct=Date.parse((P.user.metadata&&P.user.metadata.creationTime)||'')||0; if(ct&&Date.now()-ct>3*864e5) return;   // chỉ tài khoản mới tạo
    g.rfb=r; wallet(REF_XU,'Quà tạo tài khoản qua link mời'); save(); refresh();
    try{ const pr=P.prof||{}, at=Date.now(); P.db.collection('users').doc(r).collection('friends').doc(P.user.uid).set({status:'incoming',name:pr.name||'Người chơi',av:pr.avatar||'👤',at,ref:1},{merge:true}).catch(()=>{});
      P.db.collection('users').doc(P.user.uid).collection('friends').doc(r).set({status:'outgoing',name:'Người mời bạn',av:'👤',at},{merge:true}).catch(()=>{}); }catch(e){}
    setTimeout(()=>P.toast&&P.toast('Bạn được tặng '+REF_XU+' xu vì tạo tài khoản qua link mời của bạn bè!'),2200); }
  let refBusy=false;
  async function refCheck(){ if(refBusy||!P.user||!P.db||!P.friends) return; const g=G(); g.rfd=Array.isArray(g.rfd)?g.rfd:[];
    const ids=Object.keys(P.friends).filter(id=>P.friends[id]&&P.friends[id].ref&&g.rfd.indexOf(id)<0); if(!ids.length||g.rfd.length>=REF_MAX) return;
    refBusy=true; try{ for(const id of ids){ if(g.rfd.length>=REF_MAX) break;
      const d=await P.db.collection('users').doc(id).get(); const u=d.exists?(d.data()||{}):{};
      if(u.prog&&u.prog.rfb===P.user.uid&&g.rfd.indexOf(id)<0){ g.rfd.push(id); wallet(REF_XU,'Mời bạn: '+String(u.name||'bạn mới').slice(0,24)); save(); refresh(); P.toast&&P.toast(esc(u.name||'Một người bạn')+' đã tạo tài khoản qua link mời của bạn: +'+REF_XU+' xu!'); } } }catch(e){} refBusy=false; }
  setInterval(()=>{ try{ refCheck(); }catch(e){} },20e3);
  function refHTML(){ const g=G(), n=(g.rfd||[]).length; return `<div class="pj-ref"><div><b>Mời bạn bè, mỗi người +${REF_XU} xu</b></div><div class="s">Bạn bè tạo tài khoản mới qua link này: bạn được ${REF_XU} xu, bạn ấy cũng được ${REF_XU} xu. Đã mời ${n}/${REF_MAX}.</div><div class="r"><input readonly value="${esc(refLink())}"><button class="pj-ok sm" data-ref-copy>Sao chép</button>${navigator.share?'<button class="pj-ok sm" data-ref-share>Chia sẻ</button>':''}</div></div>`; }
  document.addEventListener('click',e=>{ const c=e.target.closest&&e.target.closest('[data-ref-copy],[data-ref-share]'); if(!c) return; const L=refLink();
    if(c.hasAttribute('data-ref-share')){ navigator.share({title:'1 Ván Board Game',text:'Vào chơi board game với mình! Tạo tài khoản qua link này để nhận '+REF_XU+' xu.',url:L}).catch(()=>{}); return; }
    const done=()=>P.toast&&P.toast('Đã sao chép link mời'); try{ navigator.clipboard.writeText(L).then(done,()=>{ const i=c.parentNode.querySelector('input'); i.select(); document.execCommand('copy'); done(); }); }catch(_){ } });
  /* ---------- BÀN CƯỢC: vào bàn bằng xu (1 xu = 100 phỉnh), rời bàn đổi phỉnh ra xu. Bàn máy: tiền lời chỉ tính 1/3 ---------- */
  const PH=100, REBUY=1000, RB_XU=REBUY/PH;
  const BUYS=[10,20,50,100,200,500]; let binAsk=null, betCtx=null;
  /* hạn mức: mỗi ngày chỉ được đổi tối đa DAY_MAX xu sang phỉnh (tính cả lúc vào bàn và mua thêm) */
  const DAY_MAX=500;
  const dayKey=()=>{ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  function dayUsed(g){ return g.bday&&g.bday.d===dayKey()?(+g.bday.n||0):0; }
  function dayLeft(g){ return Math.max(0,DAY_MAX-dayUsed(g)); }
  function dayAdd(g,n){ g.bday={d:dayKey(),n:dayUsed(g)+n}; }
  /* hạn mức chiều ngược lại: mỗi ngày chỉ được đổi phỉnh ra tối đa OUT_MAX xu */
  const OUT_MAX=1000;
  function outUsed(g){ return g.bout&&g.bout.d===dayKey()?(+g.bout.n||0):0; }
  function outLeft(g){ return Math.max(0,OUT_MAX-outUsed(g)); }
  let betApi=null, betSaveT=0, betTm=null, binWait=null;
  function betSettle(){ const g=G(), T=g.tbl; if(!T) return 0; g.tbl=null;
    const back=Math.round(Math.max(0,T.chips||0)/PH), cr=(T.bot&&back>T.buy)?T.buy+Math.floor((back-T.buy)/3):back;
    g.tset=[T.id].concat((g.tset||[]).filter(x=>x!==T.id)).slice(0,8);
    const paid=Math.min(cr,outLeft(g)); g.bout={d:dayKey(),n:outUsed(g)+paid};
    wallet(paid,'Rời bàn '+T.name+' ('+T.chips+' phỉnh'+(cr<back?', bàn máy: lời tính 1/3':'')+(paid<cr?', vượt hạn mức '+OUT_MAX+' xu/ngày: chỉ nhận '+paid+' xu':'')+')'); save(); refresh();
    if(paid<cr) setTimeout(()=>P.toast&&P.toast('Hôm nay bạn đã đổi phỉnh ra đủ '+OUT_MAX+' xu. Lần này chỉ nhận được '+paid+'/'+cr+' xu, phần còn lại không được tính.'),2200);
    return paid; }
  function betSettleOld(){ const T=G().tbl; if(!T) return; if(T.path!==location.pathname||NOW()-(T.at||0)>10*60e3){ const n=T.chips, cr=betSettle(); setTimeout(()=>P.toast&&P.toast('Đã đổi '+n+' phỉnh ở bàn '+T.name+' thành '+cr+' xu.'),1800); } }
  function betSaveSoon(){ clearTimeout(betTm); if(Date.now()-betSaveT>3e3){ betSaveT=Date.now(); save(); } else betTm=setTimeout(()=>{ betSaveT=Date.now(); save(); },3e3); }
  // gọi trong render() của game cược. Trả về HTML (thanh mua phỉnh / màn chặn) để chèn vào cuối khung game.
  function bet(o){ const S=o.S, ME=o.ME; if(!S||ME==null||ME<0||!S.seats||!S.seats[ME]||!document.body.classList.contains('ingame')) return '';
    betApi=o.api; betCtx=S.tid||(o.game+'-cu'); const chips=Math.max(0,+(o.chips[ME])||0), tid=S.tid||(o.game+'-cu'), bot=S.seats.every((p,i)=>i===ME||p.bot);
    if(!P.user||!P.prof) return chips<o.min?`<div class="pj-bbar"><span>Bạn đã hết phỉnh.</span><button class="pj-ok sm" data-bet-login>Đăng nhập để mua phỉnh bằng xu</button></div>`:'';
    const g=G(); let T=g.tbl;
    if(T&&T.id!==tid){ const n=T.chips, cr=betSettle(); P.toast&&P.toast('Đã đổi '+n+' phỉnh ở bàn cũ thành '+cr+' xu.'); T=null; }
    if(!T){ const me=S.seats[ME], bk=me.pid||('s'+ME), got=S.bin?S.bin[bk]:0, MIN=BUYS[0];
      if(S.bin&&!got&&!(binAsk&&binAsk.tid===tid&&NOW()-binAsk.t>5000)&&g.xu>=MIN&&dayLeft(g)>=MIN){
        if(binAsk&&binAsk.tid===tid) return `<div class="pj-bblk"><div class="bx">${IC('i-coin',64)}<h3>Đang đổi ${binAsk.c} xu lấy phỉnh…</h3></div></div>`;
        if(binWait!==tid&&o.api&&o.api.act){ binWait=tid; setTimeout(()=>{ try{ o.api.act({t:'bwait'}); }catch(e){} },0); }
        return `<div class="pj-bblk"><div class="bx pj-buy">${IC('i-coin',56)}<h3>Bạn muốn đổi bao nhiêu xu thành phỉnh?</h3><p>1 xu = 100 phỉnh. Ví đang có <b>${g.xu} xu</b>. Hôm nay còn đổi được <b>${dayLeft(g)}/${DAY_MAX} xu</b>.</p><div class="pj-buys">${BUYS.map(c=>{ const ok=g.xu>=c&&dayLeft(g)>=c; return `<button class="pj-buyb" data-bet-buy="${c}" ${ok?'':'disabled'}><b>${c} xu</b><span>${(c*PH).toLocaleString('vi-VN')} phỉnh</span></button>`; }).join('')}</div><p class="pj-buyn">Rời bàn, phỉnh còn lại sẽ được đổi về xu.</p></div></div>`; }
      const cost=got&&binAsk&&binAsk.tid===tid?got:Math.round(chips/PH); binAsk=null;
      if(g.xu<cost) return `<div class="pj-bblk"><div class="bx">${IC('i-coin',64)}<h3>Chưa đủ xu để vào bàn</h3><p>Vào bàn cần <b>${cost} xu</b> để đổi ${chips} phỉnh (1 xu = 100 phỉnh). Bạn đang có ${g.xu} xu.</p><p>Nhận 50 xu mỗi ngày khi đăng nhập, hoặc chơi các game khác để kiếm thêm.</p><a class="pj-ok" href="${ROOT}index.html">Về sảnh</a></div></div>`;
      if(dayLeft(g)<cost) return `<div class="pj-bblk"><div class="bx">${IC('i-coin',64)}<h3>Hết hạn mức đổi xu hôm nay</h3><p>Mỗi ngày chỉ được đổi tối đa <b>${DAY_MAX} xu</b> sang phỉnh. Hôm nay bạn đã đổi <b>${dayUsed(g)} xu</b>, vào bàn này cần thêm ${cost} xu.</p><p>Hạn mức sẽ được làm mới vào ngày mai. Bạn vẫn chơi được các game không dùng phỉnh.</p><a class="pj-ok" href="${ROOT}index.html">Về sảnh</a></div></div>`;
      wallet(-cost,'Vào bàn '+o.name+' ('+chips+' phỉnh)'); dayAdd(g,cost); T=g.tbl={id:tid,name:o.name,buy:cost,chips,bot,at:NOW(),path:location.pathname}; save(); refresh();
      setTimeout(()=>P.toast&&P.toast('Đã đổi '+cost+' xu lấy '+(cost*PH).toLocaleString('vi-VN')+' phỉnh. Hôm nay còn đổi vào được '+dayLeft(G())+'/'+DAY_MAX+' xu, đổi ra được '+outLeft(G())+'/'+OUT_MAX+' xu.'),300); }
    if(T.pend){ if(chips>=T.pend.c+REBUY){ wallet(-RB_XU,'Mua thêm '+REBUY+' phỉnh ('+o.name+')'); dayAdd(g,RB_XU); T.buy+=RB_XU; T.pend=null; save(); refresh(); } else if(NOW()-T.pend.t>20e3) T.pend=null; }
    T.bot=T.bot&&bot; if(T.chips!==chips){ T.chips=chips; T.at=NOW(); betSaveSoon(); } else if(NOW()-T.at>60e3){ T.at=NOW(); betSaveSoon(); }
    if(chips<o.min) return `<div class="pj-bbar"><span>Bạn đã hết phỉnh. Ví còn <b>${g.xu} xu</b>.</span>${T.pend?'<span>Đang mua…</span>':dayLeft(g)<RB_XU?`<span>Hôm nay đã đổi đủ ${DAY_MAX} xu, mai mới đổi tiếp được.</span>`:(g.xu>=RB_XU?`<button class="pj-ok sm" data-bet-rebuy>Mua ${REBUY} phỉnh (${RB_XU} xu) · hôm nay còn ${dayLeft(g)} xu</button>`:`<a class="pj-ok sm" href="${ROOT}index.html">Hết xu, về sảnh</a>`)}</div>`;
    return ''; }
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-bet-buy]'); if(!b||b.disabled||!betApi||!betCtx) return; const c=+b.getAttribute('data-bet-buy'), g=G();
    if(BUYS.indexOf(c)<0||g.xu<c||dayLeft(g)<c) return; binAsk={tid:betCtx,c,t:NOW()}; b.closest('.bx').innerHTML='<h3>Đang đổi '+c+' xu lấy phỉnh…</h3>'; betApi.act({t:'buyin',c}); setTimeout(()=>{ try{ refresh(); }catch(e){} },5200); });
  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-bet-rebuy],[data-bet-login]'); if(!t) return;
    if(t.hasAttribute('data-bet-login')){ P.login&&P.login(); return; }
    const g=G(), T=g.tbl; if(!T||!betApi||T.pend) return; if(g.xu<RB_XU){ P.toast&&P.toast('Không đủ xu.'); return; } if(dayLeft(g)<RB_XU){ P.toast&&P.toast('Hôm nay bạn đã đổi đủ '+DAY_MAX+' xu sang phỉnh. Mai mới đổi tiếp được.'); return; }
    T.pend={c:T.chips,t:NOW()}; t.disabled=true; t.textContent='Đang mua…'; betApi.act({t:'rebuy'}); });
  window.addEventListener('pagehide',()=>{ try{ if(G().tbl) save(); }catch(e){} });
  P.prog={ save, shopLai, banBe, capHTML, chestInfo, dailyState, today, wake, onRound, refCheck, bet, betSettle, walletOpen, stkOwned, applySkins, wallet, fsLoad, fsBadge, fsTop, fsHTML, fsPageHTML, fsBdgOf, fsTitle, fsTier, FS_MS, qsPageHTML, stPageHTML, rkPageHTML, lgPageHTML, lgLoad, lgBoard, LG_PRIZE, rkGuideHTML, avInner, rkMeta:{START,PER,TA_STARS,LOSSF,DIV}, achPageHTML, questHTML, questBind, questBadge, missions, missionClaim, weekBonusClaim, habit, QUESTS, stMul, start, refresh, onGame, live, liveEnd, streakInfo, fsAll, dailyOpen, avOpen, rankOpen, chestOpen, leagueOpen, buyFreeze, cardHTML, rankHTML, bindCard, lvl, rtier, TIERS, AVS, ACH, G,
    badgeOf:(prog)=>rtier(prog||{}), lpText, framedAv, FRAMES };

  /* ===== PBG.pc: danh tính người chơi dùng chung (avatar tài khoản + huy hiệu Rank) cho mọi game =====
     - Rank/avatar luôn lấy từ hồ sơ Firestore (users/{uid}), KHÔNG lấy từ dữ liệu client gửi qua phòng.
     - Có bộ nhớ đệm 5 phút, gộp truy vấn trùng; khi dữ liệu về thì tự cập nhật các chip đang hiện, không vẽ lại game.
     - Người chơi máy / khách: không có Rank. */
  (function(){
    const TTL=300000, C={}, Q={}, E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const css=document.createElement('style'); css.textContent='.pcw{position:relative;display:inline-flex;flex:none;vertical-align:middle;line-height:0;cursor:default}.pcw[data-u]:not([data-u=""]){cursor:pointer}.pcw>.av{margin:0}.pcw .pcb{position:absolute;right:-4px;bottom:-4px;width:46%;min-width:13px;max-width:22px;height:auto;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 1px 1px #0009);pointer-events:none}.pcw .pcb[hidden]{display:none}.pcw[style*="--pcr"]>.av.im{outline:2px solid var(--pcr);outline-offset:-2px}.pcf{position:relative;display:inline-block;flex:none;width:var(--pcs,32px);height:var(--pcs,32px);max-width:100%;max-height:100%;line-height:0;vertical-align:middle;border-radius:50%}.pcf-i{width:100%;height:100%;display:block;border-radius:50%;object-fit:cover;background:#E9DEC6}.pcf-t{width:100%;height:100%;display:flex;align-items:center;justify-content:center;border-radius:50%;box-sizing:border-box;font:800 calc(var(--pcs,32px)*.44)/1 "Be Vietnam Pro",system-ui,sans-serif;color:#fff;background:var(--pcr,#6b4a14);overflow:hidden}.pcf-t.pcf-e{font-size:calc(var(--pcs,32px)*.56);background:#F3E7CD;color:#5A3806}.pcf.pcf-r{outline:2px solid var(--pcr);outline-offset:-2px}.pcf>.pcb{right:-2px;bottom:-2px;width:44%;min-width:11px}.pcs{display:inline-flex;vertical-align:middle;margin-right:5px;line-height:0}.pcs.s .av{width:18px;height:18px;min-width:18px;font-size:10px;line-height:18px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}.pcs.m .av{width:26px;height:26px;min-width:26px;font-size:13px;line-height:26px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}.pcs .pcb{width:11px;min-width:11px;right:-4px;bottom:-4px}.pcs.m .pcb{width:15px;min-width:15px}.pcw .av.im{overflow:hidden}.pcw .av.im img{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}';
    document.head.appendChild(css);
    function me(){ return P.user&&P.user.uid; }
    function tierOf(prog){ try{ return rtier(prog||{}); }catch(e){ return null; } }
    function paint(uid){ document.querySelectorAll('.pcw[data-u="'+uid+'"]').forEach(w=>{ const v=C[uid]&&C[uid].v; if(!v) return; const b=w.querySelector('.pcb'); if(b&&v.tier){ b.src=v.tier.badge; b.alt=v.tier.full; b.hidden=false; w.title=(v.name||'')+' · '+v.tier.full; }
      const im=w.querySelector('.av.im img')||w.querySelector('img.pcf-i'); const u=window.PBGav&&PBGav(v.av); if(u&&im&&im.getAttribute('src')!==u) im.src=u; else if(u&&!im){ const a=w.querySelector('.av'); if(a){ a.classList.add('im'); a.innerHTML='<img src="'+E(u)+'" alt="">'; } } }); }
    function get(uid){ if(!uid) return null; const c=C[uid]; if(uid===me()&&P.prof){ const v={name:P.prof.name,av:P.prof.avatar,tier:tierOf(G())}; C[uid]={t:Date.now(),v}; return v; }
      if(c&&Date.now()-c.t<TTL) return c.v; if(c&&c.v&&!Q[uid]) load(uid); else if(!c) load(uid); return c?c.v:null; }
    function load(uid){ if(Q[uid]||!P.db) return; Q[uid]=1; P.db.collection('users').doc(uid).get().then(d=>{ const x=d.exists?d.data():{}; C[uid]={t:Date.now(),v:{name:x.name,av:x.avatar,tier:x.prog?tierOf(x.prog):null}}; }).catch(()=>{ C[uid]=C[uid]||{t:Date.now()-TTL+30000,v:{}}; }).then(()=>{ delete Q[uid]; paint(uid); try{ window.dispatchEvent(new CustomEvent('pbg-pc',{detail:uid})); }catch(e){} }); }
    /* seat: {name,bot,uid,av}; o: {i:thứ tự (màu chữ cái), cls:'class thêm cho .av'} → HTML một khối gọn, giữ nguyên kích thước vòng avatar của từng game */
    function chip(seat,o){ o=o||{}; seat=seat||{}; const uid=(!seat.bot&&seat.uid)||'', v=uid?get(uid):null, avr=(v&&v.av)||seat.av||'', u=window.PBGav&&PBGav(avr), name=seat.name||(v&&v.name)||'?';
      const letter=o.letter||('<span class="av" style="background:'+E(o.bg||'#6b4a14')+'">'+E(name.charAt(0).toUpperCase())+'</span>');
      let a; if(!seat.bot&&u) a='<span class="av im"><img src="'+E(u)+'" alt="" loading="lazy" decoding="async">'+(o.over||'')+'</span>'; else if(!seat.bot&&avr&&!/^https?:|^a:/.test(avr)) a='<span class="av em">'+E(avr)+(o.over||'')+'</span>'; else a=letter;
      const t=v&&v.tier, hid=t?'':' hidden';
      return '<span class="pcw"'+((o.bg&&o.ring!==false)?' style="--pcr:'+E(o.bg)+'"':'')+(uid?' data-u="'+E(uid)+'"':'')+(t?' title="'+E(name)+' · '+E(t.full)+'"':'')+'>'+a+(uid?'<img class="pcb" src="'+(t?E(t.badge):'data:image/gif;base64,R0lGODlhAQABAAAAACw=')+'" alt="'+(t?E(t.full):'')+'"'+hid+'>':'')+'</span>'; }
    document.addEventListener('click',e=>{ const w=e.target.closest&&e.target.closest('.pcw[data-u]'); if(!w||!w.dataset.u||!P.profile) return; const v=C[w.dataset.u]&&C[w.dataset.u].v||{}; P.profile(w.dataset.u,{name:v.name,av:v.av}); },true);
    /* ===== face(): khối danh tính DÙNG CHUNG cho mọi game =====
       seat {name,bot,ai,uid,av}; o {size, color (viền màu quân cờ), rank:false, cls}
       - ô vuông cố định theo o.size → đổi lượt / đổi điểm không xô bố cục
       - người chơi: avatar TÀI KHOẢN thật + huy hiệu Rank thật, bấm vào mở hồ sơ công khai
       - người chơi máy: avatar cung hoàng đạo dùng chung (window.PBGbot), KHÔNG có huy hiệu Rank */
    const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    function face(seat,o){ o=o||{}; seat=seat||{};
      const uid=(!seat.bot&&seat.uid)||'', v=uid?get(uid):null, nm=seat.name||(v&&v.name)||'?';
      const sz=+o.size||32, stl='--pcs:'+sz+'px'+(o.color?';--pcr:'+E(o.color):'');
      let inner=null;
      if(seat.bot){ const Z=window.PBGbot, u=(Z&&!seat.ai&&Z.url)?Z.url(nm):''; inner=u?'<img class="pcf-i" src="'+E(u)+'" alt="" decoding="async">':null; }
      else { const avr=(v&&v.av)||seat.av||'', u=window.PBGav&&PBGav(avr);
        if(u) inner='<img class="pcf-i" src="'+E(u)+'" alt="" loading="lazy" decoding="async">';
        else if(avr&&!/^https?:|^a:/.test(avr)) inner='<span class="pcf-t pcf-e">'+E(avr)+'</span>'; }
      if(!inner) inner='<span class="pcf-t">'+E(String(nm).replace(/^(Máy|Bot)\s+/i,'').charAt(0).toUpperCase()||'?')+'</span>';
      const t=(!seat.bot&&o.rank!==false&&v&&v.tier)||null;
      const bdg=(seat.bot||o.rank===false)?'':'<img class="pcb" src="'+(t?E(t.badge):BLANK)+'" alt=""'+(t?'':' hidden')+'>';
      return '<span class="pcf pcw'+(o.color?' pcf-r':'')+(o.cls?' '+E(o.cls):'')+'" style="'+stl+'"'+(uid?' data-u="'+E(uid)+'"':'')+' title="'+E(nm+(t?' · '+t.full:''))+'">'+inner+bdg+'</span>'; }

    /* đổi avatar / tên tài khoản → cập nhật ngay mọi avatar của mình đang hiện, không vẽ lại bàn chơi */
    try{ if(P.saveProf&&!P.saveProf._pc){ const o0=P.saveProf; P.saveProf=function(){ const r=o0.apply(this,arguments); Promise.resolve(r).catch(()=>{}).then(()=>{ const u=me(); if(u){ delete C[u]; get(u); paint(u); try{ window.dispatchEvent(new CustomEvent('pbg-pc',{detail:u})); }catch(e){} } }); return r; }; P.saveProf._pc=1; } }catch(e){}

    P.pc={chip,face,get,rank:uid=>{ const v=get(uid); return v&&v.tier||null; },paint,short:t=>t?t.full:''};
  })();
})();
