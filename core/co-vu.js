/* core/co-vu.js — TIN CỔ VŨ trong ván: một dòng ngắn nằm ở chỗ trống trên thanh trên cùng, không đè bàn chơi.
   - Đầu ván 1 tin, giữa ván tối đa 4 tin (điểm số công khai), cuối ván tối đa 3 tin. Nội dung lấy từ số liệu thật, không bịa.
   - Chỉ ĐỌC ván chơi và hồ sơ. Việc duy nhất có ghi là khi người chơi tự bấm Nhận / Mở (gọi đúng hàm của prog.js).
   - Tắt/bật: menu ba chấm > "Tin cổ vũ". Game không có thanh .tb-top thì tin cuối ván hiện bằng PBG.toast. */
(function(){
  const P=window.PBG; if(!P||P.coVu||!P.prog) return;
  const KEY='pbg-co-vu', ROOT=(document.currentScript&&document.currentScript.src||'../../core/co-vu.js').replace(/core\/co-vu\.js.*$/,'');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chu=s=>window.PBG_SAO&&PBG_SAO.chu?PBG_SAO.chu(s):esc(s);
  const bat=()=>{ try{ return localStorage.getItem(KEY)!=='0'; }catch(e){ return true; } };
  const $=s=>document.querySelector(s);
  const NGAN=20000, HAN={dau:45000,giua:6000,cuoi:60000}, MAX_GIUA=4;
  let hang=[], dang=null, nhip=0, van=null, luotCuoi=0;

  const css=document.createElement('style'); css.textContent=`
  #pbg-cv{position:fixed;z-index:9400;box-sizing:border-box;height:30px;display:flex;align-items:center;gap:6px;padding:0 10px 0 5px;border-radius:15px;overflow:hidden;pointer-events:none;
    font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#3A1A08;background:linear-gradient(180deg,#FFF0C2,#FFCB62);border:1px solid #fff6dc;opacity:0;transform:translateY(-6px);transition:opacity .22s,transform .22s}
  #pbg-cv.on{opacity:1;transform:none}#pbg-cv.len{background:linear-gradient(180deg,#D9F8DF,#8FE0A2);color:#0F3D1E}#pbg-cv.gap{background:linear-gradient(180deg,#FFE0D2,#FFAE8C);color:#54160A}
  #pbg-cv img{flex:none;width:22px;height:22px;object-fit:contain}#pbg-cv span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.5}
  #pbg-cv button{flex:none;pointer-events:auto;touch-action:manipulation;height:26px;margin-right:-8px;padding:0 12px;border:0;border-radius:13px;font:800 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#fff;background:#B4400A;cursor:pointer}
  #pbg-cv button:active{background:#8E3006}.cv-an{visibility:hidden!important}
  @media (prefers-reduced-motion:reduce){#pbg-cv{transition:none;transform:none}}`; document.head.appendChild(css);

  /* ---------- chỗ trống trên thanh trên cùng ---------- */
  function cho(){ const thay=ds=>ds.map(s=>$(s)).find(e=>e&&e.getBoundingClientRect().width>1);
    /* Thương Nhân Đá Quý (#dq-nav) và Cờ Tỷ Phú (#tb-more) có nút riêng trên thanh */
    const bar=thay(['#dq-nav','.tb-top']), nha=thay(['#dq-home','#tb-home']), menu=thay(['#dq-more','#tb-more','#tb-menubtn']); if(!bar||!nha||!menu) return null;
    const a=nha.getBoundingClientRect(), z=menu.getBoundingClientRect();
    const giua=(a.top+a.bottom)/2, L=a.right+8, R=bar.getBoundingClientRect().right-8, vat=[[z.left,z.right]], ten=[];
    const cung=r=>r.width>1&&r.height>1&&r.top<giua+15&&r.bottom>giua-15;
    [...bar.children].forEach(e=>{ if(e===nha||e===menu||e.id==='tb-dd'||e.contains(nha)||e.contains(menu)) return;
      if(e.id==='nv-ord'){ [...e.children].forEach(c=>{ const r=c.getBoundingClientRect(); if(cung(r)) vat.push([r.left,r.right]); }); return; }
      const r=e.getBoundingClientRect(); if(!cung(r)) return; if(e.id==='tb-code'||e.tagName==='BUTTON') vat.push([r.left,r.right]); else ten.push(e); });
    /* chữ tên trò: chỉ phần chữ mới tính là vật cản, phần trống bên phải thì không */
    const rongTen=ten.map(e=>{ const g=document.createRange(); g.selectNodeContents(e); const r=g.getBoundingClientRect(), k=e.getBoundingClientRect(); return [r.left,Math.min(r.right,k.right)]; });
    const tim=ds=>{ let x=L, tot=[0,0]; ds.slice().sort((p,q)=>p[0]-q[0]).concat([[R,R]]).forEach(v=>{ const den=Math.min(v[0]-8,R); if(den-x>tot[1]-tot[0]) tot=[x,den]; x=Math.max(x,v[1]+8); }); return tot; };
    const c1=tim(vat.concat(rongTen)), c2=tim(vat), y=giua;
    return [{l:c1[0],w:c1[1]-c1[0],y,an:[]},{l:c2[0],w:c2[1]-c2[0],y,an:ten}]; }
  /* mỗi tin có câu đủ, câu ngắn, câu rất ngắn: chọn câu dài nhất vừa chỗ; ưu tiên không phải ẩn tên trò */
  function chon(cs,co){ for(let v=0;v<co.length;v++) for(const c of cs) if(co[v]<=c.w) return {v,w:co[v],c}; return null; }
  function dat(el){ const cs=cho(), k0=cs&&chon(cs,el._co); if(!k0) return false; const {v,w,c}=k0, l=c.an.length?c.l:c.l+c.w-w, k=[v,Math.round(l),Math.round(c.y-15)].join(); if(el._k===k) return true; el._k=k;
    el.querySelector('span').innerHTML=chu(el._ds[v]); el.style.left=Math.round(l)+'px'; el.style.top=Math.round(c.y-15)+'px'; el.style.width=w+'px';
    (el._an||[]).forEach(e=>e.classList.remove('cv-an')); el._an=c.an; c.an.forEach(e=>e.classList.add('cv-an')); return true; }
  function cat(){ if(!dang) return; const el=dang.el; dang=null; luotCuoi=Date.now(); (el._an||[]).forEach(e=>e.classList.remove('cv-an')); el.remove(); }

  /* ---------- hàng chờ ---------- */
  const ban=()=>{ const t=$('#pbg-toasts'); return document.hidden||(t&&t.children.length>0)||!!$('#pj-ov.open,#sk-ov.open,#pbg-login.open,#pbg-gate,#pickov'); };
  function them(m){ if(!bat()) return; hang.push(Object.assign({luc:Date.now()+(m.cho||0)},m)); if(!nhip) nhip=setInterval(chay,300); }
  function chay(){ const t=Date.now(); try{
      if(dang){ if(ban()){ const m=dang.m; const moi=!dang.ve||t-dang.t0<1500; /* chưa được vẽ lần nào thì người chơi chưa thấy, phải chờ hiện lại */ cat(); if(moi) hang.unshift(m); return; }
        if(t>dang.het||!dat(dang.el)) cat(); return; }
      hang=hang.filter(m=>t<m.luc+HAN[m.k]); if(!hang.length){ clearInterval(nhip); nhip=0; return; }
      if(ban()||t-luotCuoi<500) return; const i=hang.findIndex(m=>m.luc<=t); if(i<0) return;
      const m=hang[i], n=m.lay?m.lay():m; if(!n){ hang.splice(i,1); return; }
      if(!$('.tb-top')){ hang.splice(i,1); if(m.k==='cuoi') P.toast(chu(n.t[0]),n.nut?8000:4500,n.nut?[{t:n.nut,cls:'g',f:n.f}]:[]); return; }
      if(hien(m,n,t)) hang.splice(i,1);
    }catch(e){ cat(); hang=[]; clearInterval(nhip); nhip=0; console.warn(e); } }
  function hien(m,n,t){ const el=document.createElement('div'); el.id='pbg-cv'; el.className=n.m||''; el.setAttribute('role','status'); el._ds=n.nut?n.t.concat(''):n.t;
    el.innerHTML=`<img src="${ROOT}brand/${n.i==='sao'?'rank/star-on':'ic/'+(n.i||'i-game')}.webp" alt=""><span></span>`; el.title=n.t[0];
    if(n.nut){ const b=document.createElement('button'); b.type='button'; b.textContent=n.nut; b.onclick=()=>{ cat(); try{ n.f(); }catch(e){ console.warn(e); } }; el.appendChild(b); }
    /* đo bề rộng thật của từng câu một lần, ngoài màn hình */
    el.style.cssText='left:-9999px;top:0;width:max-content'; document.body.appendChild(el); const o1=el.querySelector('span');
    el._co=el._ds.map(x=>{ o1.innerHTML=chu(x); return Math.ceil(el.getBoundingClientRect().width)+2; });
    if(!dat(el)){ el.remove(); return false; } const o=dang={el,m,t0:t,het:t+30000};
    /* máy khựng có lúc 8–9 giây không vẽ: đếm giờ từ lúc tin được vẽ, không thì tin hết giờ trước khi kịp hiện */
    requestAnimationFrame(()=>{ el.classList.add('on'); o.ve=1; o.t0=Date.now(); o.het=o.t0+(n.nut?8000:4200); });
    if(n.keu) try{ window.SFX&&SFX.play&&SFX.play('chime'); }catch(e){} return true; }

  /* ---------- số liệu của người chơi ---------- */
  const soTran=n=>n.toLocaleString('vi-VN');
  const g=()=>P.prog.G()||{};
  function ganXong(){ const M=P.prog.missions(); return M.d.concat(M.w).filter(x=>!x.done&&x.t>1&&x.t-x.p===1)[0]||null; }
  function capGan(){ const L=P.prog.lvl(g().xp), con=L.need-L.cur; return !L.max&&con>0&&con<=60?{i:'i-exp',t:[`Còn ${con} EXP là lên cấp ${L.lv+1}`,`Còn ${con} EXP lên cấp`,'Sắp lên cấp']}:null; }
  function tinDau(id){ const h=P.prog.habit(), q=(h.qs||[]), b=((P.prof||{}).byGame||{})[id], ws=g().ws||0, m=ganXong(), sa=window.PBG_SAO, k=sa&&sa.of(id), T=P.prog.rtier(g());
    if(k&&k!=='tt'&&van&&van.nguoi) return T.div>0&&T.div<=6&&T.lp===T.div-1?{i:'sao',m:'len',t:['Thắng ván này là thăng hạng!','Thắng là thăng hạng!']}:{i:'i-trophy',t:['Thắng ván này: +1 sao','Thắng: +1 sao']};
    if(h.st>0&&!h.hot) return {i:'i-fire',t:[`Chơi hết ván này để giữ chuỗi ${h.st} ngày`,`Xong ván để giữ chuỗi ${h.st} ngày`,`Giữ chuỗi ${h.st} ngày`]};
    if(ws>=2) return {i:'i-trophy',t:[`Bạn đang thắng ${ws} ván liền`,`Đang thắng ${ws} ván`]};
    if(m) return {i:'i-check',t:[`Sắp xong: ${m.n} (${m.p}/${m.t})`,`${m.n} (${m.p}/${m.t})`,'Sắp xong nhiệm vụ']};
    if(!b||!b.games) return {i:'i-game',t:['Lần đầu chơi trò này, chúc may mắn!','Ván đầu, chúc may mắn!','Chúc may mắn!']};
    const w=q.find(x=>x.id==='q2'&&!x.ok); if(w) return {i:'i-coin',t:[`Thắng 1 ván hôm nay: thêm ${w.xu} xu`,`Thắng 1 ván: +${w.xu} xu`,`Thắng: +${w.xu} xu`]};
    return capGan()||(b.wins?{i:'i-medal',t:[`Bạn đã thắng trò này ${soTran(b.wins)} ván`,`Đã thắng ${soTran(b.wins)} ván`]}:{i:'i-medal',t:['Thử giành ván thắng đầu tiên nhé','Giành ván thắng đầu nhé','Cố lên nhé!']}); }

  /* ---------- điểm công khai của từng trò (đúng số đang hiện trên bàn, không lộ điểm giấu) ---------- */
  const DIEM={
    'da-quy':S=>({d:S.P.map(p=>p.pts),dich:15,sat:3}),
    'dao-khai-hoang':S=>({d:S.P.map((p,i)=>S.vo.reduce((v,o)=>v+(o&&o.p===i?(o.city?2:1):0),0)+(S.longest===i?2:0)+(S.largest===i?2:0)),dich:S.goal||10,sat:2}),
    'van-dong-vien':S=>({d:S.score}),
    'gach-bong':S=>({d:S.P.map(p=>p.pts)}),
    'va-chan':S=>({d:S.P.map(p=>p.b)}),
    'chan-meo':S=>({d:S.P.map(p=>p.cats.length*5+p.btn.length*3+(p.rb>=0?3:0))}),
    'den-long':S=>({d:S.tok,dich:S.goal,sat:1}),
    'lat-7':S=>({d:S.tot,dich:200,sat:30}),
    'bien-muoi':S=>({d:S.P.map(p=>p.pts),dich:S.target,sat:5}),
    'ganh-xiec':S=>({d:S.scores}), 'tiec-sushi':S=>({d:S.P.map(p=>p.pts)}) };
  const diem=(id,S)=>{ try{ const r=DIEM[id]&&DIEM[id](S); return r&&r.d.length===S.seats.length&&r.d.every(x=>typeof x==='number'&&isFinite(x))?r:null; }catch(e){ return null; } };
  const nhat=d=>{ const m=Math.max(...d), k=d.filter(x=>x===m).length; return k===1&&m>0?d.indexOf(m):-1; };
  function giua(n){ if(van.dem>=MAX_GIUA||Date.now()-van.giuaLuc<NGAN) return false; van.dem++; van.giuaLuc=Date.now(); them(Object.assign({k:'giua'},n)); return true; }
  function theoDoi(id,S,ME){ const ten=i=>S.seats[i].name;
    if(id==='co-ty-phu'&&Array.isArray(S.bk)){ const n=S.bk.filter(Boolean).length; if(n>van.bk){ const i=S.bk.findIndex((x,j)=>x&&!van.bks[j]); van.bk=n; van.bks=S.bk.slice(); if(i>=0&&i!==ME&&!S.bk[ME]) giua({i:'i-trophy',m:'len',t:[`${ten(i)} phá sản, còn ${S.bk.length-n} người`,`Còn ${S.bk.length-n} người chơi`]}); } return; }
    const D=diem(id,S); if(!D) return; const d=D.d, k=d.join(); if(k===van.k) return; const dau=!van.k; van.k=k; van.D=D; const n=nhat(d), cu=van.nhat; if(n>=0) van.nhat=n; if(dau) return;
    if(D.dich){ const toi=D.dich-d[ME]; if(toi>0&&toi<=D.sat&&!van.ganToi){ if(giua({i:'i-trophy',m:'len',t:[`Bạn còn ${toi} điểm nữa là thắng!`,`Còn ${toi} điểm là thắng!`,'Sắp thắng rồi!']})) van.ganToi=1; return; }
      const j=d.findIndex((x,i)=>i!==ME&&D.dich-x>0&&D.dich-x<=D.sat); if(j>=0&&!van.ganHo){ if(giua({i:'i-clock',m:'gap',t:[`${ten(j)} còn ${D.dich-d[j]} điểm là thắng`,`${ten(j)} sắp thắng`,'Đối thủ sắp thắng']})) van.ganHo=1; return; } }
    if(n<0||n===cu) return;
    if(n===ME) giua({i:'i-medal',m:'len',t:['Bạn vừa lên dẫn đầu!','Bạn dẫn đầu!']}); else if(cu===ME) giua({i:'i-chart',m:'gap',t:[`${ten(n)} vừa vượt bạn`,'Bạn vừa bị vượt']}); }

  /* ---------- cuối ván ---------- */
  function tinCuoi(o,truoc){ const ra=[], G=g(), M=P.prog.missions(), tat=M.d.concat(M.w), b=((P.prof||{}).byGame||{})[o.game]||{};
    const D=van&&van.id===o.game&&van.D, ME=van?van.me:-1;
    const R=sau; if(R&&R.lp>0) ra.push({i:'i-trophy',m:'len',keu:1,t:[`+${R.lp} sao! ${R.T1.full}${R.T1.div>0&&R.T1.div<=6?` · ${R.T1.lp}/${R.T1.div}`:''}`,`+${R.lp} sao!`]}); else if(R&&R.lp<0) ra.push({i:'i-chart',m:'gap',t:['Mất 1 sao, thắng 1 ván là lấy lại','Mất 1 sao']}); else if(R&&R.may) ra.push({i:'i-trophy',t:[`Thắng máy: +${R.may} tinh túy, 2 ván là 1 sao`,`+${R.may} tinh túy`]});
    if(o.win&&G.ws>=2) ra.push({i:'i-trophy',keu:1,t:[`Thắng ${G.ws} ván liền!`]});
    else if(o.win&&[1,5,10,25,50,100,200].includes(b.wins)) ra.push({i:'i-medal',keu:1,t:b.wins===1?['Ván thắng đầu tiên ở trò này!','Ván thắng đầu tiên!']:[`Ván thắng thứ ${b.wins} ở trò này!`,`Ván thắng thứ ${b.wins}!`]});
    else if(!o.win&&!o.draw&&D){ const kem=Math.max(...D.d)-D.d[ME]; if(kem>0&&kem<=Math.max(2,(D.dich||0)*.1)) ra.push({i:'i-chart',t:[`Suýt thắng! Chỉ kém ${kem} điểm`,`Chỉ kém ${kem} điểm!`]}); }
    tat.filter(x=>x.done&&!x.got).sort((x,y)=>!!truoc[x.id]-!!truoc[y.id]).slice(0,2).forEach(x=>ra.push({lay:()=>{ const v=P.prog.missions(), c=v.d.concat(v.w).find(q=>q.id===x.id); return c&&c.done&&!c.got?{i:'i-gift',t:['Xong: '+x.n,x.n,'Xong!'],nut:`Nhận ${x.xu} xu`,f:()=>P.prog.missionClaim(x.id)}:null; }}));
    const h=P.prog.habit(); if(h.chest&&h.chest.ready) ra.push({lay:()=>P.prog.habit().chest.ready?{i:'i-chest',t:['Rương quà tối đã mở','Rương quà tối'],nut:'Mở',f:()=>P.prog.chestOpen()}:null});
    const m=ganXong(); if(m) ra.push({i:'i-check',t:[`Sắp xong: ${m.n} (${m.p}/${m.t})`,`${m.n} (${m.p}/${m.t})`,'Sắp xong nhiệm vụ']});
    if(ra.length<3) ra.push({lay:capGan});
    ra.slice(0,3).forEach((x,i)=>them(Object.assign({k:'cuoi',cho:5000+i*50},x))); }

  let sau=null; window.addEventListener('pbg-rank',e=>{ sau=e.detail; });
  /* ---------- nối vào ván ---------- */
  const het=S=>S.over||S.phase==='over'||S.step==='over';
  function nghe(o){ if(!o||!o.S||!(o.ME>=0)||!P.user||!P.prof||!Array.isArray(o.S.seats)){ if(o&&!o.S){ van=null; hang=[]; cat(); } return; }
    const S=o.S; if(het(S)){ if(van&&!van.het){ van.het=1; const D=diem(o.id,S); if(D) van.D=D; hang=hang.filter(m=>m.k==='cuoi'); if(dang&&dang.m.k!=='cuoi') cat(); } return; }
    if(!van||van.het||van.id!==o.id||van.me!==o.ME){ van={id:o.id,me:o.ME,nguoi:o.mode!=='local'&&S.seats.some((p,i)=>i!==o.ME&&!p.bot),dem:0,giuaLuc:Date.now(),k:'',nhat:-1,bk:(S.bk||[]).filter(Boolean).length,bks:(S.bk||[]).slice()}; hang=[]; cat(); them({k:'dau',cho:2500,lay:()=>tinDau(o.id)}); }
    theoDoi(o.id,S,o.ME); }
  { const cu=P.onState; P.onState=Object.assign(function(o){ let r; if(o&&o.S&&het(o.S)) try{ nghe(o); }catch(e){} r=cu.apply(this,arguments); if(!(o&&o.S&&het(o.S))) try{ nghe(o); }catch(e){ console.warn(e); } return r; },cu); }
  { const cu=P.prog.onGame; P.prog.onGame=function(o){ const truoc={}; try{ const M=P.prog.missions(); M.d.concat(M.w).forEach(x=>{ if(x.done) truoc[x.id]=1; }); }catch(e){}
      sau=null; const r=cu.apply(this,arguments); try{ if(P.user&&P.prof) tinCuoi(o,truoc); }catch(e){ console.warn(e); } return r; }; }

  /* ---------- công tắc trong menu ba chấm ---------- */
  function nut(){ const dd=$('#tb-dd'); if(!dd||$('#tb-cv')) return; if(dd.classList.contains('open')) return void setTimeout(nut,400); const b=document.createElement('button'); b.type='button'; b.className='tbtn'; b.id='tb-cv';
    const ve=()=>{ b.setAttribute('aria-pressed',bat()); b.title='Tin cổ vũ: '+(bat()?'bật':'tắt'); b.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20h4"/></svg> Tin cổ vũ: ${bat()?'bật':'tắt'}`; };
    b.onclick=()=>{ try{ localStorage.setItem(KEY,bat()?'0':'1'); }catch(e){} if(!bat()){ hang=[]; cat(); } ve(); }; ve(); const s=$('#tb-sound'); if(s&&s.parentNode===dd) s.after(b); else dd.appendChild(b); }
  nut(); setTimeout(nut,1500);
  P.coVu={bat,them,_van:()=>van};
})();
