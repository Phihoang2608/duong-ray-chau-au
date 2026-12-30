/* core/hen.js — HẸN ĐẤU NGƯỜI ĐANG CHƠI DỞ (nạp từ core/account.js, API: PBG.hen)
   Người đang ở trong ván với người thật thì không mời thẳng được, chỉ hẹn: lời hẹn nằm chờ trên máy họ, ván của họ chạy tiếp.
   Họ chơi xong (hoặc rời ván) thì hiện thẻ "Lời hẹn đấu" có nút vào phòng của người hẹn nếu phòng còn mở, hoặc nhắn tin.
   Người hẹn cũng được báo ngay lúc bạn kia chơi xong (nhìn cờ pl trong tin online).
   Tin gửi qua kênh riêng u/<id>:
     {t:'hen',hid,title,link,code}   lời hẹn
     {t:'hennhan',hid}               máy bên kia đã nhận lời hẹn
     {t:'henban',title}              mời nhầm người đang chơi (tab cũ, tin online về trễ): máy bên kia đã tự đổi thành lời hẹn */
(function(){
  const P=window.PBG; if(!P||P.hen) return;
  const HAN=3*3600e3, T0=Date.now(), esc=s=>P.esc(s), GAME=/\/games\//.test(location.pathname);
  /* lưu trên máy theo tài khoản: den = lời hẹn mình nhận, di = lời hẹn mình đã gửi */
  const khoa=k=>'pbg-hen-'+k+':'+P.myId;
  const doc=k=>{ try{ return (JSON.parse(localStorage.getItem(khoa(k))||'[]')||[]).filter(x=>x&&x.hid&&Date.now()-x.at<HAN); }catch(e){ return []; } };
  const ghi=(k,L)=>{ try{ localStorage.setItem(khoa(k),JSON.stringify(L.slice(-12))); }catch(e){} };
  const sua=(k,hid,f)=>{ const L=doc(k); const x=L.find(y=>y.hid===hid); if(!x) return; f(x); ghi(k,L); };
  const bo=(k,hid)=>{ ghi(k,doc(k).filter(x=>x.hid!==hid)); ve(); try{ P.bellUpd(); }catch(e){} };
  const tim=x=>{ const L=Object.values(P.online); return (x.uid&&L.find(o=>o.uid===x.uid))||L.find(o=>o.id===x.id)||null; };
  const phong=o=>{ const m=/· phòng ([A-Z0-9]{4,6})$/.exec(o&&o.game||''); return m&&/^[a-z0-9-]{2,30}$/.test(o.gid||'')?{code:m[1],link:P.ROOT+'games/'+o.gid+'/index.html#p-'+m[1]}:null; };
  const tenGame=o=>String(o&&o.game||'').replace(/ · (phòng [A-Z0-9]+|đang xem)$/,'');
  const ten=x=>'<b>'+esc(x.name||'Người chơi')+'</b>';

  const noi=(h,ms,nut)=>P.toast('<span>'+h+'</span>',ms,nut||[],1), co=(x,h,ms,nut)=>P.toast(P.avHTML(x.av,'sm')+'<span>'+h+'</span>',ms,nut||[],1);

  /* thông báo cũ của cùng một lời hẹn: tin mới tới thì cất đi, không để hai câu chồng nhau */
  const cuTB={}, kh=o=>'di:'+(o.uid||o.id); const thay=(k,el,o)=>{ if(cuTB[k]) cuTB[k].el.remove(); if(el) cuTB[k]={el,o}; else delete cuTB[k]; };

  /* ---------- gửi lời hẹn ---------- */
  function gui(o){ if(!o) return; if(!P.user) return P.openLogin('Đăng nhập để hẹn đấu.');
    if(da(o)) return noi('Bạn đã hẹn '+ten(o)+' rồi. Bạn ấy chơi xong web sẽ báo.');
    const hid=Date.now().toString(36)+Math.random().toString(36).slice(2,7), to=o.uid||o.id, R=P.room||{};
    ghi('di',doc('di').concat({hid,uid:o.uid||null,id:o.id,name:o.name,av:o.av,at:Date.now()}));
    const msg=()=>P.send(to,{t:'hen',hid,title:R.title||'',link:R.link||'',code:R.code||''});
    msg(); const cu=o.pl===undefined; if(cu) P.send(to,{t:'poke'});   /* máy bên kia còn chạy bản cũ, chưa hiểu lời hẹn: báo kiểu cũ, loại không làm rời ván */
    thay(kh(o),noi('Đã hẹn '+ten(o)+'. Bạn ấy chơi xong web sẽ báo bạn.',6000),o);
    if(!cu) [4000,9000,16000].forEach((ms,i)=>setTimeout(()=>{ const x=doc('di').find(y=>y.hid===hid); if(!x||x.ok) return; if(i<2) return msg();
      bo('di',hid); veLai(); noi('Chưa gửi được lời hẹn tới '+ten(o)+'. Bạn thử lại hoặc nhắn tin nhé.',7000); },ms));
    veLai(); }
  const da=o=>!!o&&doc('di').some(x=>(x.uid&&x.uid===o.uid)||x.id===o.id);
  const veLai=()=>{ try{ window.dispatchEvent(new Event('pbg-hen')); }catch(e){} };

  /* ---------- nhận ---------- */
  function them(m){ const uid=m.fuid||null, id=m.from;
    const L=doc('den').filter(x=>!(uid?x.uid===uid:x.id===id));
    const x={hid:String(m.hid||'i'+Date.now().toString(36)).slice(0,24),uid,id,name:String(m.name||'Người chơi').slice(0,40),av:String(m.av||'👤').slice(0,300),title:String(m.title||'').slice(0,60),at:Date.now(),thay:0};
    ghi('den',L.concat(x)); try{ P.bellUpd(); }catch(e){} return x; }
  function bao(x){ if(P.dangVan()<2) return nhip(); thay('den',co(x,`${ten(x)} hẹn bạn chơi${x.title?' <b>'+esc(x.title)+'</b>':''}. Xong ván này web sẽ nhắc.`,7000,[{t:'Đã rõ'}])); }
  function onMsg(m){ if(!m) return;
    if(m.t==='hen'){ P.send(m.fuid||m.from,{t:'hennhan',hid:m.hid}); if(doc('den').some(x=>x.hid===m.hid)) return; bao(them(m)); }
    else if(m.t==='inv'){ const cu=doc('den').find(x=>x.uid&&x.uid===m.fuid&&Date.now()-x.at<60000); if(!cu) bao(them(m)); P.send(m.fuid||m.from,{t:'henban',title:tenGame({game:P.vanTT().title})}); }
    else if(m.t==='hennhan') sua('di',m.hid,x=>{ x.ok=1; });
    else if(m.t==='henban'){ const o={uid:m.fuid||null,id:m.from,name:m.name,av:m.av}; if(da(o)) return;
      ghi('di',doc('di').concat({hid:'b'+Date.now().toString(36),uid:o.uid,id:o.id,name:o.name,av:o.av,at:Date.now(),ok:1,cho:Date.now()+8000}));
      thay(kh(o),noi(ten(o)+' đang chơi dở'+(m.title?' <b>'+esc(m.title)+'</b>':'')+' nên lời mời đã đổi thành lời hẹn. Bạn ấy chơi xong web sẽ báo bạn.',8000),o); veLai(); } }

  /* ---------- thẻ "Lời hẹn đấu" sau ván ---------- */
  function tinh(x){ const o=tim(x); if(!o) return {s:'Không còn online',nt:1};
    const r=phong(o), g=esc(tenGame(o));
    if(P.dangChoi(o)) return {s:'Đang chơi dở '+g+' với người khác',hen:o,nt:1};
    if(r) return {s:'Phòng '+r.code+' đang mở'+(g&&g!==esc(x.title)?' · '+g:''),vao:r};
    return {s:'Đang online, chưa mở phòng',nt:1}; }
  const nut=(x,t)=>(t.vao?`<button class="pbg-b g" type="button" data-hv="${esc(x.hid)}">Vào phòng</button>`:'')+(t.hen&&!da(t.hen)?`<button class="pbg-b hen" type="button" data-hh="${esc(x.hid)}">Hẹn đấu</button>`:'')+(t.nt&&x.uid?`<button class="pbg-b ${t.hen?'':'y'}" type="button" data-hn="${esc(x.hid)}">Nhắn tin</button>`:'');
  function gan(el){ const lay=b=>doc('den').find(x=>x.hid===b);
    el.querySelectorAll('[data-hv]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const x=lay(b.dataset.hv), t=x&&tinh(x); if(!t||!t.vao) return ve(); bo('den',x.hid); P.go(t.vao.link); });
    el.querySelectorAll('[data-hh]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const x=lay(b.dataset.hh), o=x&&tim(x); if(o){ gui(o); bo('den',x.hid); } });
    el.querySelectorAll('[data-hn]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const x=lay(b.dataset.hn); if(x){ dong(); P.openDM&&P.openDM({uid:x.uid,name:x.name,av:x.av}); } });
    el.querySelectorAll('[data-hx]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); bo('den',b.dataset.hx); }); }
  const CSS=`#pbg-hen{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9890;box-sizing:border-box;width:min(420px,calc(100vw - 16px));max-height:min(60vh,360px);overflow:auto;flex-direction:column;align-items:stretch;gap:0;padding:8px 12px 10px}
  #pbg-hen .hh{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700}
  #pbg-hen .hh button{flex:none;width:40px;height:40px;margin:-4px -8px -4px 0;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer}
  #pbg-hen .hr{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 0}
  #pbg-hen .hr+.hr{border-top:1px solid rgba(255,255,255,.16)}
  #pbg-hen .hi{flex:1 1 170px;min-width:0;overflow-wrap:anywhere;line-height:1.35}#pbg-hen .hi small{display:block;opacity:.8;font-size:12.5px}
  #pbg-hen .hb{display:flex;gap:6px;margin-left:auto}#pbg-hen .pbg-b{min-height:36px;padding:6px 14px;touch-action:manipulation}`;
  let mo=false;
  const dong=()=>{ mo=false; const el=document.getElementById('pbg-hen'); if(el) el.remove(); };
  function ve(){ const L=mo?doc('den').slice().reverse().slice(0,4):[]; let el=document.getElementById('pbg-hen'); if(!L.length){ dong(); return; }
    if(!document.getElementById('pbg-hen-css')){ const st=document.createElement('style'); st.id='pbg-hen-css'; st.textContent=CSS; document.head.appendChild(st); }
    if(!el){ el=document.createElement('div'); el.id='pbg-hen'; el.className='pbg-t'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Lời hẹn đấu'); document.body.appendChild(el); }
    const tb=document.querySelector('.tb-top'), r=tb&&tb.getBoundingClientRect(); el.style.top=(r&&r.height&&r.bottom<innerHeight/3?Math.max(8,r.bottom+6):10)+'px';
    const h=`<div class="hh"><span>⚔️ Lời hẹn đấu</span><button type="button" data-dong aria-label="Để sau">×</button></div>`+L.map(x=>{ const t=tinh(x); return `<div class="hr">${P.avHTML(x.av,'sm')}<div class="hi">${ten(x)} hẹn bạn chơi${x.title?' <b>'+esc(x.title)+'</b>':' một ván'}<small>${t.s}</small></div><div class="hb">${nut(x,t)}</div></div>`; }).join('');
    if(el._h===h) return; el._h=h; el.innerHTML=h; gan(el); el.querySelector('[data-dong]').onclick=dong; }
  /* mục trong bảng chuông: còn đó tới khi vào phòng, bấm bỏ, hoặc quá 3 tiếng */
  function html(){ return doc('den').slice().reverse().map(x=>{ const t=tinh(x); return `<div class="ni inv hen new">${P.avHTML(x.av,'sm')}<div class="nt"><span class="nm">${ten(x)} hẹn bạn chơi${x.title?' <b>'+esc(x.title)+'</b>':' một ván'}</span><small>${t.s}</small></div>${nut(x,t)}<button class="pbg-b" type="button" data-hx="${esc(x.hid)}" aria-label="Bỏ lời hẹn">✕</button></div>`; }).join(''); }

  /* ---------- nhịp: hiện thẻ khi mình chơi xong, báo khi người mình hẹn chơi xong ---------- */
  const biet=()=>GAME?(P.vanBiet||Date.now()-T0>26000):Date.now()-T0>2500;
  const che=()=>!!document.querySelector('#pbg-gate,#pbg-login.open,#pj-ov.open'+(innerWidth<640?',#msr.open':''));
  function nhip(){ if(!P.user||document.hidden) return;
    if(P.dangVan()>=2){ if(mo) dong(); }
    else if(biet()){ const L=doc('den'); if(L.some(x=>!x.thay)&&!che()){ L.forEach(x=>{ x.thay=1; }); ghi('den',L); mo=true; thay('den'); } if(mo) ve(); }
    if(P.room) for(const k in cuTB){ const o=cuTB[k].o&&tim(cuTB[k].o), r=o&&phong(o); if(r&&r.code===P.room.code) thay(k); }   /* bạn ấy đã vào phòng mình rồi, khỏi nhắc mời nữa */
    doc('di').forEach(x=>{ if(x.cho&&Date.now()<x.cho) return; const o=tim(x); if(!o||P.dangChoi(o)) return;
      bo('di',x.hid); veLai(); const minh=P.van===2, moi=!!P.room&&!minh, y={uid:o.uid,name:o.name||x.name,av:o.av||x.av};
      thay(kh(y),co(y,`${ten(y)} chơi xong rồi.`,20000,minh?[{t:'Đã rõ'}]:[moi?{t:'Mời chơi',cls:'g',f:()=>P.invite(o.id)}:{t:'Nhắn tin',cls:'g',f:()=>P.openDM&&P.openDM(y)},{t:'Để sau'}]),y);
      P.note({av:y.av,uid:y.uid,html:ten(y)+' đã chơi xong, bạn hẹn đấu với bạn ấy lúc nãy',k:'inv',key:'hen|'+x.hid}); }); }
  setInterval(nhip,3000); addEventListener('pbg-van',()=>setTimeout(nhip,1200)); addEventListener('pbg-online',()=>{ if(doc('di').length||mo) nhip(); });

  /* bấm thông báo ngoài màn hình (sw.js) lúc đang giữa ván với người khác: không để máy tự chuyển trang */
  try{ navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data||{}; if(d.t==='van?'&&e.ports&&e.ports[0]) e.ports[0].postMessage({van:P.van===2}); else if(d.t==='di'&&d.u) P.go(d.u); }); }catch(e){}

  P.hen={gui,da,onMsg,html,gan,so:()=>doc('den').length};
  (P.henQ||[]).splice(0).forEach(onMsg);
})();
