/* core/tin.js — TIN RIÊNG CỦA BẠN: rank, sao, tinh túy, so kè bảng xếp hạng, chuỗi lửa, chuỗi với bạn bè, quà.
   - Hơn 40 loại (bảng LOAI). Mỗi lần chỉ ra MỘT tin, cách nhau vài phút, mỗi loại có giờ nghỉ riêng nên không lặp.
   - Mọi con số lấy từ hồ sơ thật; không đủ dữ liệu thì loại đó tự bỏ qua.
   - Hiện ở dải "Dành cho bạn" ngoài trang chủ (#tinStrip) và trong chuông. Trong ván chỉ ghi lại việc vừa xảy ra (lên sao, thăng hạng), về trang chủ mới hiện.
   - Chỉ đọc hồ sơ; danh sách tin cất ở máy (localStorage pbg-tin:<uid>), không ghi lên máy chủ.
   account.js gọi: PBG_TIN.unread() .html() .bind(el) .seen() .clear() */
(function(){
  const P=window.PBG; if(!P||window.PBG_TIN) return;
  const S=()=>window.PBG_SAO, ROOT=P.ROOT||'', GIO=36e5, TRANGCHU=()=>!!document.getElementById('tinStrip');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chu=s=>S()&&S().chu?S().chu(s):esc(s);
  const DAU=7000, CACH=3*60e3, TOIDA=8;                       // tin đầu sau 7 giây, các tin sau cách nhau 3 phút, chuông giữ 8 tin
  const B=t=>'brand/ic/i-'+t+'.webp', SAO='brand/rank/star-on.webp';
  const khoa=()=>'pbg-tin:'+(P.user&&P.user.uid||'');
  let D=null, Dk='';
  function doc(){ const k=khoa(); if(D&&Dk===k) return D; Dk=k; try{ D=JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ D={}; } D.nho=D.nho||{}; D.ds=Array.isArray(D.ds)?D.ds:[]; D.cho=Array.isArray(D.cho)?D.cho:[]; D.hon=D.hon||null; return D; }
  function cat(){ try{ localStorage.setItem(khoa(),JSON.stringify(D)); }catch(e){} }
  const chonCau=(a,h)=>a[h%a.length];
  const tenTro=id=>{ const g=(window.GAMES||[]).find(x=>x.id===id); return g?String(g.title).replace(/\s*\(.*\)\s*$/,''):((window.PBG_GOIY&&PBG_GOIY.DS[id])||[id])[0]; };

  /* ---------- gom số liệu một lần cho cả lượt ---------- */
  function boCanh(){ const pg=P.prog, g=pg.G(), t=new Date(Date.now()+7*GIO), T=pg.rtier(g), bb=(pg.banBe?pg.banBe():[]), ngay=Math.floor((Date.now()+7*GIO)/864e5);
    const top=(window.PBG_TOP||[]).map(u=>({id:u.id,name:u.name||'Người chơi',rp:Math.floor((u.prog&&u.prog.rp)||0)})), toi=P.user.uid, rp=T.rp;
    const chuoi=bb.filter(b=>b.n>0).sort((a,b)=>b.n-a.n);
    return {pg,g,T,rp,toi,top,bb,h:t.getUTCHours(),m:t.getUTCMinutes(),thu:t.getUTCDay(),ngay,rk:g.rk||{},es:Math.floor((g.rk&&g.rk.es)||0),habit:pg.habit(),st:pg.streakInfo(),daChoi:g.pd===pg.today(),
      chuoi,no:chuoi.filter(b=>!b.xong),M:pg.missions(),L:pg.lvl(g.xp),byGame:(P.prof&&P.prof.byGame)||{},stats:(P.prof&&P.prof.stats)||{}}; }
  const con=(c)=>{ const p=24*60-(c.h*60+c.m), h=Math.floor(p/60); return h>0?h+' giờ':p+' phút'; };
  const dem=b=>b.length>1?` và ${b.length-1} bạn khác`:'';
  const goi=(c,loai)=>{ const ds=(S()?S().L[loai]:[]).filter(id=>!(window.PBG_BETA&&PBG_BETA.is(id))&&tenTro(id)!==id); return ds.length?ds[(c.ngay*3+c.h)%ds.length]:null; };
  const choiTro=id=>({a:'game',v:id,n:'Chơi'}), xem=(a,n)=>({a,n:n||'Xem'});
  const cum=(c,ok)=>c.bb.filter(b=>b.rp!=null&&ok(b)).sort((a,b)=>Math.abs(a.rp-c.rp)-Math.abs(b.rp-c.rp))[0];
  const tenBac=(c,rp)=>c.pg.rtier({rp}).full;

  /* ---------- BẢNG LOẠI TIN ----------  [mã, nhóm, ưu tiên (nhỏ là gấp), nghỉ mấy giờ, hàm trả {t,b,i,...nút} hoặc null] */
  const LOAI=[
    /* chỉ cách lên rank */
    ['cach','rank',5,72,c=>({t:'Lên rank dễ lắm',b:'Thắng người thật: lên 1 sao',i:SAO,...xem('cach','Cách lên')})],
    ['tinhtuy','rank',5,72,c=>({t:`Bạn có ${c.es}/100 tinh túy`,b:'Đủ 100 thì được thêm 1 sao',i:SAO,...xem('cach')})],
    ['ganday','rank',2,20,c=>c.es>=80&&{t:`Tinh túy ${c.es}/100 rồi!`,b:'Sắp được thêm 1 sao, làm ván nữa thôi',i:SAO,...choiTro(goi(c,'ca'))}],
    ['trotot','rank',4,20,c=>{ const id=goi(c,'ca'); return id&&{t:`Lên sao với ${tenTro(id)}`,b:'Thắng người thật: +1 sao và thêm tinh túy',i:SAO,...choiTro(id)}; }],
    ['trogon','rank',4,22,c=>{ const l=S()?S().GON:[], id=l[c.ngay%l.length]; return id&&{t:`Ít thời gian? ${tenTro(id)}`,b:'Trò gọn, thắng người thật là lên 1 sao',i:SAO,...choiTro(id)}; }],
    ['trode','rank',6,40,c=>{ const l=['bon-mau','lat-7','ca-ngua','lo-to'].filter(x=>!(window.PBG_BETA&&PBG_BETA.is(x))), id=l[c.ngay%l.length]; return {t:`Chơi nhẹ: ${tenTro(id)}`,b:'Trò dễ, thua không mất sao, vẫn có tinh túy',i:B('game'),...choiTro(id)}; }],
    ['daumay','rank',6,72,c=>({t:'Chưa có ai chơi cùng?',b:'Thắng máy 2 ván ở trò có sao là thêm 1 sao',i:B('game'),...choiTro(goi(c,'sao'))})],
    ['khongmat','rank',5,96,c=>c.T.k<=3&&{t:c.T.k===1?'Ở bậc Đồng, thua không mất sao':`Bậc ${c.T.name} thua ít mất sao`,b:c.T.k===1?'Cứ mạnh dạn chơi, chỉ có lên thôi':(c.T.k===2?'Bàn 2 người, thua 4 lần mới mất 1 sao':'Bàn 2 người, thua 2 lần mới mất 1 sao'),i:SAO,...xem('rank')}],
    ['backe','rank',6,48,c=>c.T.k<12&&{t:`Bậc kế tiếp: ${c.pg.TIERS[c.T.k].name}`,b:`Bạn đang ở ${c.T.full}, leo tiếp nào`,i:`brand/rank/${c.pg.TIERS[c.T.k].bi}.webp`,...xem('rank')}],
    ['thangtoi','rank',3,20,c=>c.T.div>0&&c.T.div<=6&&c.T.lp===c.T.div-1&&{t:'Thắng 1 ván nữa là thăng hạng!',b:`${c.T.full} đang có ${c.T.lp}/${c.T.div} sao`,i:SAO,...choiTro(goi(c,'ca'))}],
    ['ngoichoi','rank',2,20,c=>{ const d=Math.floor((Date.now()-Math.max(c.rk.t||0,c.rk.dt||0,c.rk.act||0))/864e5); return c.T.k>=10&&(c.rk.t||c.rk.act)&&d>=10&&d<14&&{t:`${d} ngày chưa chơi rồi`,b:'Quá 14 ngày sẽ bị trừ 2 sao mỗi ngày',i:c.T.badge,...choiTro(goi(c,'ca'))}; }],
    /* so kè */
    ['banhon','sosanh',3,20,c=>{ const b=cum(c,x=>x.rp>c.rp); return b&&{t:`${b.name} đang hơn bạn ${b.rp-c.rp} sao`,b:`Bạn ấy ở ${tenBac(c,b.rp)}. Đuổi theo nào!`,i:B('chart'),...choiTro(goi(c,'ca'))}; }],
    ['bankem','sosanh',4,30,c=>{ const b=cum(c,x=>x.rp<c.rp); return b&&{t:`Bạn đang hơn ${b.name} ${c.rp-b.rp} sao`,b:'Đừng để bị vượt nhé',i:B('medal'),...xem('rank')}; }],
    ['banbang','sosanh',3,20,c=>{ const b=cum(c,x=>x.rp===c.rp&&x.rp>0); return b&&{t:`Bạn và ${b.name} bằng sao nhau`,b:'Ai thắng trước thì vượt lên trước',i:B('chart'),...choiTro(goi(c,'sao'))}; }],
    ['nhatnhom','sosanh',5,48,c=>{ const l=c.bb.filter(b=>b.rp!=null); return l.length>1&&l.every(b=>b.rp<c.rp)&&{t:'Bạn đứng đầu nhóm bạn bè!',b:`Cao rank nhất trong ${l.length+1} người`,i:B('trophy'),...xem('rank')}; }],
    ['trongtop','sosanh',4,24,c=>{ const i=c.top.findIndex(u=>u.id===c.toi); return i>0&&{t:`Bạn đang hạng ${i+1} bảng rank`,b:`Ngay trên bạn là ${c.top[i-1].name}, hơn ${Math.max(0,c.top[i-1].rp-c.rp)} sao`,i:B('trophy'),...xem('rank')}; }],
    ['nhatbang','sosanh',5,48,c=>c.top.length>1&&c.top[0].id===c.toi&&{t:'Bạn đang đứng đầu cả web!',b:`${c.top[1].name} đang đuổi phía sau, kém ${Math.max(0,c.rp-c.top[1].rp)} sao`,i:B('trophy'),...xem('rank')}],
    ['cuatop','sosanh',5,48,c=>{ const l=c.top[9]; return l&&!c.top.some(u=>u.id===c.toi)&&l.rp>=c.rp&&l.rp-c.rp<=10&&{t:'Sắp vào Top 10 rồi!',b:`Hạng 10 là ${l.name}, hơn bạn ${l.rp-c.rp} sao`,i:B('trophy'),...choiTro(goi(c,'ca'))}; }],
    /* giải tuần */
    ['tuanmoi','tuan',4,100,c=>c.thu===1&&{t:'Giải tuần mới bắt đầu',b:'Ai cũng từ 0, chơi sớm là dẫn đầu',i:B('trophy'),...xem('tuan')}],
    ['tuancuoi','tuan',2,20,c=>c.thu===0&&c.h>=9&&{t:`Giải tuần chốt sau ${con(c)}`,b:c.habit.wes>0?`Bạn đang có ${c.habit.wes} tinh túy tuần này`:'Chơi 1 ván để có tên trên bảng',i:B('trophy'),...xem('tuan')}],
    ['tuangiua','tuan',6,48,c=>c.thu>=3&&c.thu<=6&&c.habit.wes>0&&{t:`Tuần này: ${c.habit.wes} tinh túy`,b:'Top 10 cuối tuần có thưởng xu',i:B('trophy'),...xem('tuan')}],
    /* chuỗi lửa của mình */
    ['luamoi','lua',4,40,c=>!c.st.st&&!c.daChoi&&{t:'Thắp ngọn lửa đầu tiên',b:'Chơi 1 ván hôm nay để bắt đầu chuỗi ngày',i:B('fire'),...choiTro(goi(c,'sao'))}],
    ['luagiu','lua',3,20,c=>c.st.st>0&&!c.daChoi&&c.h<18&&{t:`Chuỗi ${c.st.st} ngày đang chờ bạn`,b:'Chơi 1 ván hôm nay để lửa cháy tiếp',i:B('fire'),...choiTro(goi(c,'sao'))}],
    ['luatoi','lua',1,20,c=>c.st.st>0&&!c.daChoi&&c.h>=18&&c.h<22&&{t:`Chuỗi ${c.st.st} ngày sắp mất!`,b:`Còn ${con(c)} để giữ lửa`,i:B('fire'),...choiTro(goi(c,'sao'))}],
    ['luagap','lua',0,20,c=>c.st.st>0&&!c.daChoi&&c.h>=22&&{t:`Gấp: chuỗi ${c.st.st} ngày`,b:`Chỉ còn ${con(c)}, làm 1 ván nhanh thôi`,i:B('fire'),...choiTro(goi(c,'sao'))}],
    ['luamoc','lua',4,22,c=>c.st.next&&c.st.st>0&&c.st.next[0]-c.st.st<=3&&{t:`Còn ${c.st.next[0]-c.st.st} ngày tới mốc ${c.st.next[0]} ngày`,b:`Đạt mốc được ${c.st.next[1]} tinh túy`,i:B('fire'),...xem('lua')}],
    ['luabang','lua',6,72,c=>c.st.st>=3&&!c.st.frz&&(c.g.xu||0)>=200&&{t:'Bạn chưa có băng giữ chuỗi',b:'Lỡ một ngày là mất chuỗi. 200 xu một băng',i:B('fire'),...xem('lua')}],
    ['luakyluc','lua',5,48,c=>c.st.st>=3&&c.st.st>=c.st.best&&c.daChoi&&{t:`Kỷ lục mới: ${c.st.st} ngày liền`,b:'Dài nhất từ trước tới nay, mai lại vào nhé',i:B('fire'),...xem('lua')}],
    /* chuỗi với bạn bè: nhắc nhiều lần trong ngày để không đứt */
    ['bansang','ban',3,20,c=>{ const l=c.no.filter(b=>!b.ho); return l.length&&!c.daChoi&&c.h<12&&{t:`Chuỗi ${l[0].n} ngày với ${l[0].name}`,b:'Hôm nay cả hai cùng chơi 1 ván để nối tiếp nhé',i:B('fire'),...choiTro(goi(c,'sao'))}; }],
    ['bancho','ban',1,8,c=>{ const l=c.no.filter(b=>b.ho); return l.length&&!c.daChoi&&{t:`${l[0].name} chơi rồi, còn thiếu bạn!`,b:`Chơi 1 ván để giữ chuỗi ${l[0].n} ngày${dem(l)}`,i:B('fire'),...choiTro(goi(c,'sao'))}; }],
    ['banru','ban',2,8,c=>{ const l=c.no.filter(b=>!b.ho); return l.length&&c.daChoi&&{t:`${l[0].name} chưa chơi hôm nay`,b:`Nhắn bạn ấy giữ chuỗi ${l[0].n} ngày${dem(l)}`,i:B('fire'),a:'nhan',v:l[0].id,n:'Nhắn'}; }],
    ['banchieu','ban',2,20,c=>{ const l=c.no; return l.length&&!c.daChoi&&c.h>=12&&c.h<18&&{t:`Đừng quên ${l[0].name} nhé`,b:`Chuỗi ${l[0].n} ngày hôm nay chưa nối${dem(l)}`,i:B('fire'),...choiTro(goi(c,'sao'))}; }],
    ['bantoi','ban',1,20,c=>{ const l=c.no; return l.length&&c.h>=18&&c.h<22&&{t:`Chuỗi với ${l[0].name} sắp đứt!`,b:`${l[0].n} ngày rồi, còn ${con(c)} để nối${dem(l)}`,i:B('fire'),...(c.daChoi?{a:'nhan',v:l[0].id,n:'Nhắn'}:choiTro(goi(c,'sao')))}; }],
    ['bangap','ban',0,20,c=>{ const l=c.no; return l.length&&c.h>=22&&{t:`Chỉ còn ${con(c)}!`,b:`Chuỗi ${l[0].n} ngày với ${l[0].name} sắp tắt`,i:B('fire'),...(c.daChoi?{a:'nhan',v:l[0].id,n:'Nhắn'}:choiTro(goi(c,'sao')))}; }],
    ['banmoc','ban',4,30,c=>{ for(const b of c.chuoi){ const m=(c.pg.FS_MS||[]).find(x=>x[0]>b.n); if(m&&m[0]-b.n<=2) return {t:`Bạn và ${b.name} sắp thành ${m[4]}`,b:`Còn ${m[0]-b.n} ngày nữa, được thưởng ${m[1]} xu`,i:B('gift'),...xem('ban')}; } return null; }],
    ['banxong','ban',5,30,c=>{ const b=c.chuoi.find(x=>x.xong&&x.n>=2); return b&&{t:`Bạn và ${b.name}: ${b.n} ngày liền`,b:'Hôm nay đã nối xong, mai lại tiếp nhé',i:B('fire'),...xem('ban')}; }],
    ['banmoi','ban',5,48,c=>{ const l=c.bb.filter(b=>!b.n); const b=l[c.ngay%Math.max(1,l.length)]; return b&&{t:`Bắt đầu chuỗi với ${b.name}?`,b:'Mỗi ngày cả hai cùng chơi 1 ván là có lửa chung',i:B('fire'),a:'nhan',v:b.id,n:'Rủ'}; }],
    ['chuaban','ban',6,72,c=>!c.bb.length&&{t:'Có bạn thì vui hơn',b:'Kết bạn để so rank và giữ chuỗi lửa chung',i:B('avatar'),...xem('ban','Kết bạn')}],
    /* quà và việc cần nhận */
    ['nvxong','qua',1,6,c=>{ const x=c.M.d.concat(c.M.w).find(q=>q.done&&!q.got); return x&&{t:'Nhiệm vụ xong, chưa nhận quà',b:`${x.n}: ${x.xu} xu và ${x.es} tinh túy`,i:B('gift'),...xem('nv','Nhận')}; }],
    ['nvgan','qua',4,12,c=>{ const x=c.M.d.concat(c.M.w).find(q=>!q.done&&q.t>1&&q.t-q.p===1); return x&&{t:`Sắp xong: ${x.n}`,b:`Đang ${x.p}/${x.t}, xong được ${x.xu} xu`,i:B('check'),...xem('nv')}; }],
    ['quangay','qua',2,20,c=>!c.pg.dailyState().claimed&&{t:'Quà hôm nay chưa nhận',b:'Vào nhận mỗi ngày, quà ngày 7 lớn nhất',i:B('gift'),...xem('quangay','Nhận')}],
    ['ruong','qua',1,20,c=>c.habit.chest.ready&&{t:'Rương tối đã mở',b:'Có xu, EXP và tinh túy bên trong',i:B('chest'),...xem('ruong','Mở')}],
    ['ruongcho','qua',6,20,c=>!c.habit.chest.ready&&!c.habit.chest.claimed&&c.h>=16&&{t:`Rương tối mở lúc ${c.habit.chest.hh}`,b:'Nhớ quay lại nhận nhé',i:B('chest'),...xem('ruong')}],
    ['xunay','qua',5,20,c=>{ const n0=(c.ngay)*864e5-7*GIO, n=(Array.isArray(c.g.xl)?c.g.xl:[]).filter(x=>x.t>=n0&&x.n>0).reduce((s,x)=>s+x.n,0); return n>=20&&{t:`Hôm nay bạn nhận ${n.toLocaleString('vi-VN')} xu`,b:'Đổi ảnh đại diện, khung, lưng bài trong Shop',i:B('coin'),...xem('shop','Shop')}; }],
    ['gancap','qua',4,20,c=>!c.L.max&&c.L.need-c.L.cur<=60&&{t:`Sắp lên cấp ${c.L.lv+1}`,b:`Còn ${c.L.need-c.L.cur} EXP, lên cấp được 30 xu`,i:B('exp'),...choiTro(goi(c,'sao'))}],
    ['thanglien','qua',4,20,c=>(c.g.ws||0)>=2&&{t:`Đang thắng ${c.g.ws} ván liền`,b:'Đang có đà, thêm ván nữa nào',i:B('trophy'),...choiTro(goi(c,'ca'))}],
    ['tromoi','qua',5,30,c=>{ const l=(window.GAMES||[]).filter(x=>x.ready&&!c.byGame[x.id]&&!(window.PBG_BETA&&PBG_BETA.is(x.id))), x=l[c.ngay%Math.max(1,l.length)]; return x&&{t:`Chưa thử ${tenTro(x.id)} à?`,b:S()?({ca:'Thắng người thật: +1 sao và tinh túy',sao:'Thắng người thật: +1 sao',tt:'Trò dễ, có thêm tinh túy'})[S().of(x.id)]:'Vào thử một ván',i:B('game'),...choiTro(x.id)}; }]
  ];

  /* ---------- việc vừa xảy ra (ghi ngay, hiện trước mọi tin khác) ---------- */
  function ghi(ma,o){ doc(); D.cho=D.cho.filter(x=>x.ma!==ma); D.cho.push(Object.assign({ma,luc:Date.now()},o)); D.cho=D.cho.slice(-6); cat(); }
  function sauVan(R){ if(!R||!P.prog) return; const T=R.T1, sao=T.div>0&&T.div<=6?` · ${T.lp}/${T.div} sao`:'';
    const len=T.k>R.T0.k||(T.k===R.T0.k&&T.rp>R.T0.rp&&T.sub!==R.T0.sub);
    if(len) ghi('ev-hang',{t:`Bạn đã lên ${T.full}!`,b:T.k>R.T0.k?'Bậc mới, huy hiệu mới. Khoe bạn bè thôi':'Thăng hạng rồi, leo tiếp nào',i:T.badge,...xem('rank')});
    else if(R.lp>0) ghi('ev-sao',{t:`+${R.lp} sao cho bạn`,b:`${T.full}${sao}`,i:SAO,...xem('rank')});
    else if(R.lp<0) ghi('ev-mat',{t:'Vừa mất 1 sao',b:'Thắng 1 ván là lấy lại ngay',i:'brand/rank/star-off.webp',...choiTro(R.game)});
    if(R.giu) ghi('ev-khien',{t:`Bạn được giữ bậc ${T.name}`,b:'Ở 0 sao có 3 lần được giữ bậc',i:T.badge,...xem('rank')});
    if(R.newDay){ const s=P.prog.streakInfo(); if(s.st>1) ghi('ev-lua',{t:`Lửa cháy ${s.st} ngày liền`,b:'Hôm nay đã giữ chuỗi, mai lại vào nhé',i:B('fire'),...xem('lua')}); } }
  window.addEventListener('pbg-rank',e=>{ try{ if(P.user) sauVan(e.detail); }catch(x){ console.warn(x); } });
  /* so với lần trước: mình vừa vượt ai, ai vừa vượt mình (bạn bè và Top 10) */
  function soSanh(c){ const nay={}, ten={}; c.bb.forEach(b=>{ if(b.rp!=null){ nay[b.id]=b.rp; ten[b.id]=b.name; } }); c.top.forEach(u=>{ if(u.id!==c.toi){ nay[u.id]=u.rp; ten[u.id]=u.name; } });
    const cu=D.hon; if(!Object.keys(nay).length) return; const ma={}; Object.keys(nay).forEach(id=>ma[id]=Math.sign(c.rp-nay[id]));
    if(cu) for(const id of Object.keys(ma)){ if(!(id in cu)) continue;
      if(ma[id]>0&&cu[id]<=0) ghi('ev-vuot',{t:`Bạn vừa vượt ${ten[id]}!`,b:'Trên bảng rank, giữ vững nhé',i:B('medal'),...xem('rank')});
      else if(ma[id]<0&&cu[id]>=0) ghi('ev-bivuot',{t:`${ten[id]} vừa vượt bạn`,b:`Bạn ấy hơn ${nay[id]-c.rp} sao. Lấy lại nào!`,i:B('chart'),...choiTro(goi(c,'ca'))}); }
    D.hon=Object.assign({},cu,ma); }

  /* Cùng một câu chỉ hiện TỐI ĐA 3 lần (quy định chung của web). Nhắc việc hằng ngày (lửa, bạn bè, quà, giải tuần) thì tính riêng từng ngày. */
  const LAPLAI=3, dauCau=(ma,nhom,o,ngay)=>ma+'|'+o.t+'|'+o.b+(/^(lua|ban|qua|tuan)$/.test(nhom)?'|'+ngay:'');
  function dem1(k){ D.dem=D.dem||{}; D.dem[k]=(D.dem[k]||0)+1; const nay=Math.floor((Date.now()+7*GIO)/864e5), ks=Object.keys(D.dem).filter(x=>{ const m=/\|(\d{5,})$/.exec(x); if(m&&+m[1]!==nay){ delete D.dem[x]; return false; } return true; }); ks.slice(0,Math.max(0,ks.length-500)).forEach(x=>delete D.dem[x]); }
  /* ---------- chọn đúng một tin ---------- */
  function chon(c){ const t=Date.now(); D.cho=D.cho.filter(x=>t-x.luc<24*GIO); if(D.cho.length) return D.cho.shift();
    const cuoi=D.ds[0]&&D.ds[0].nhom, ds=[];
    LOAI.forEach((L,i)=>{ if(t-(D.nho[L[0]]||0)<L[3]*GIO) return; let o=null; try{ o=L[4](c); }catch(e){ o=null; } if(o&&o.t&&!(o.a==='game'&&!o.v)&&((D.dem||{})[dauCau(L[0],L[1],o,c.ngay)]||0)<LAPLAI) ds.push({o,p:L[2]+(L[1]===cuoi&&L[2]>1?3:0),cu:D.nho[L[0]]||0,i,L}); });
    if(!ds.length) return null; ds.sort((a,b)=>a.p-b.p||a.cu-b.cu||((a.i*7+c.ngay)%LOAI.length)-((b.i*7+c.ngay)%LOAI.length)); const x=ds[0]; D.nho[x.L[0]]=t; dem1(dauCau(x.L[0],x.L[1],x.o,c.ngay)); return Object.assign({ma:x.L[0],nhom:x.L[1]},x.o); }
  function ra(){ if(!P.user||!P.prof||!P.prog||!P.prog.G||(P.own&&!P.own())) return null; doc(); const c=boCanh(); soSanh(c); const o=chon(c); if(!o){ cat(); return null; }
    o.at=Date.now(); D.ds=[o].concat(D.ds.filter(x=>x.ma!==o.ma&&o.at-x.at<2*864e5)).slice(0,TOIDA); cat(); dai(); try{ (P.notesRedraw||P.bellUpd||(()=>{}))(); }catch(e){} return o; }

  /* ---------- hiện ---------- */
  const anh=x=>/^(https?:|\/|\.\.?\/|data:)/.test(x)?x:ROOT+x;
  /* mở trang Rank rồi đưa tới phần hướng dẫn (trang vẽ lại khi bảng tải xong nên canh hai lần) */
  function cachLen(){ if(!window.openRkPage) return P.prog&&P.prog.rankOpen(); window.openRkPage(); [350,1300].forEach(t=>setTimeout(()=>{ const e=document.querySelector('#rkPage .sg'); if(e&&e.offsetParent&&(t<1000||Math.abs(e.getBoundingClientRect().top)<innerHeight)) e.scrollIntoView({block:'start'}); },t)); }
  function lam(o){ if(!o) return; const pg=P.prog;
    if(o.a==='game') location.href=ROOT+'games/'+o.v+'/'; else if(o.a==='cach') cachLen(); else if(o.a==='rank') (window.openRkPage||(()=>pg&&pg.rankOpen()))(); else if(o.a==='tuan') (window.openLgPage||(()=>pg&&pg.leagueOpen()))();
    else if(o.a==='lua') window.PBG_STREAK&&PBG_STREAK.open(); else if(o.a==='ban') P.open&&P.open('fr'); else if(o.a==='nv') P.open&&P.open('quest'); else if(o.a==='quangay') pg.dailyOpen(); else if(o.a==='ruong') pg.chestOpen(); else if(o.a==='shop') (window.shopOpen||(()=>pg.avOpen('sh')))();
    else if(o.a==='nhan'){ if(P.openDM){ const f=(P.friends||{})[o.v]||{}; P.openDM({uid:o.v,name:f.name,av:f.av}); } else P.open&&P.open('fr'); } }
  function dai(){ const e=document.getElementById('tinStrip'); if(!e) return; const o=P.user&&doc().ds[0]; if(!o) return; const k=o.ma+o.at; if(e.dataset.k===k) return; e.dataset.k=k; e.querySelector('img').src=anh(o.i); e.querySelector('b').innerHTML=chu(o.t); e.querySelector('small').innerHTML=chu(o.b); e.querySelector('em').textContent=o.n; }
  function unread(){ if(!P.user) return 0; doc(); return D.ds.filter(x=>x.at>(D.xem||0)).length; }
  function html(){ if(!P.user) return ''; doc(); if(!D.ds.length) return ''; return '<div class="nsec">Dành cho bạn</div>'+D.ds.map((o,i)=>`<button type="button" class="ni gy tn${o.at>(D.xem||0)?' new':''}" data-tin="${i}"><img class="nth" src="${esc(anh(o.i))}" alt="" width="44" height="44"><span class="nt"><b>${chu(o.t)}</b><span class="nm">${chu(o.b)}</span></span><span class="pbg-b g">${esc(o.n)}</span></button>`).join(''); }
  const bind=el=>el.querySelectorAll('[data-tin]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const o=doc().ds[+b.dataset.tin]; if(P.closeNotes) P.closeNotes(); lam(o); });
  window.PBG_TIN={LOAI,ra,html,bind,unread,seen:()=>{ if(P.user){ doc(); D.xem=Date.now(); cat(); } },clear:()=>{ if(P.user){ doc(); D.ds=[]; cat(); } },sauVan,_boCanh:boCanh,_doc:doc};

  if(!TRANGCHU()) return;                                     // trong ván: chỉ ghi việc vừa xảy ra
  document.getElementById('tinStrip').addEventListener('click',()=>{ const o=P.user&&doc().ds[0]; if(o) lam(o); else cachLen(); });
  let bd=0, cuoi=0;
  /* bạn bè hôm nay đã chơi chưa, đang bao nhiêu sao: đọc hồ sơ nhiều nhất 20 phút một lần */
  async function banMoi(){ let t=0; const k='pbg-tin-b:'+P.user.uid; try{ t=+sessionStorage.getItem(k)||0; }catch(e){} if(P._tinB&&Date.now()-t<20*60e3) return; P._tinB=1; try{ sessionStorage.setItem(k,String(Date.now())); }catch(e){} await Promise.race([P.prog.fsLoad(),new Promise(r=>setTimeout(r,6000))]); }
  setInterval(async()=>{ if(document.hidden||!P.user||!P.prof||!P.prog||!P.prog.G) return; const t=Date.now(); if(!bd){ bd=t; dai(); return; } if(t-bd<DAU||(cuoi&&t-cuoi<CACH)) return; if(document.querySelector('#pbg-notes.open,#pj-ov.open,#sk-ov.open,#pbg-login.open')) return;
    cuoi=t; try{ await banMoi(); ra(); }catch(e){ console.warn(e); } },1000);
})();
