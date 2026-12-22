/* ===================== TRĂNG MÁU — GIAO DIỆN ===================== */
const NJUI=(()=>{
  const A=NJART; let curApi=null, sel=[], pickC=[], pickK='', lastKey='', seenKey='', showHouse=false;
  const NAME=(S,i)=>S.seats[i].name, hn=h=>NJ.houseName(h);
  function head(S){ if(S.phase==='over') return ['Ván kết thúc',S.lg[0]||'',false];
    const r='Vòng '+S.round;
    if(S.stage==='draft1') return [r+' · Chọn bài (1/2)','Giữ 1 lá, chuyền 2 lá sang trái',true];
    if(S.stage==='draft2') return [r+' · Chọn bài (2/2)','Giữ 1 lá, bỏ lá còn lại vào giữa bàn',true];
    if(S.stage==='reveal') return [r+' · Lật Nhà','Ai thắng vòng này?',false];
    if(S.stage==='between') return [r+' kết thúc','Chuẩn bị vòng kế tiếp',true];
    const p=NJ.PN[NJ.PH[S.ph]]; if(S.sub==='mind') return [r+' · Trước bình minh','Ai lật Chủ Mưu?',true];
    return [r+' · Đêm · Pha '+(S.ph+1)+'/5: '+p, S.sub==='choose'?'Ai có lá '+p+' hãy đánh ra':(S.cur?NAME(S,S.cur.seat)+' đang hành động':'Đang xử lý…'),!S.skip]; }
  /* danh sách mục tiêu hợp lệ cho bước hiện tại */
  function tgt(S,ME){ if(ME<0||S.stage!=='night'||S.sub!=='resolve'||!S.cur||S.cur.seat!==ME) return null; const c=S.cur,k=NJ.kind(c.card),n=NJ.num(c.card);
    const oth=al=>S.seats.map((p,i)=>i).filter(i=>i!==ME&&(!al||S.alive[i]));
    if(k==='spy'&&c.step===0) return {m:1,l:oth(false),t:'Chạm chọn người bạn muốn xem lá Nhà.'};
    if(k==='mys'&&c.step===0) return {m:1,l:oth(false),t:'Chạm chọn người để xem lá Nhà và 1 lá Ninja của họ.'};
    if(k==='shi'&&c.step===0) return {m:1,l:oth(true),t:'Chạm chọn người bạn muốn xem Nhà (có thể giết sau đó).'};
    if(k==='bas') return {m:1,l:oth(true),t:'Chạm chọn người bạn muốn giết (không xem Nhà trước).'};
    if(k==='trk'){ if(n===1&&c.step===0) return {m:2,l:S.seats.map((p,i)=>i),t:'Chạm chọn 2 người (có thể gồm cả bạn) để xem lá Nhà của họ.'};
      if(n===3&&c.step===0) return {m:1,l:oth(false),t:'Chạm chọn người bạn muốn xem lá Nhà.'};
      if(n===4&&c.step===0) return {m:1,l:oth(false),t:'Chạm chọn người để xem Nhà hoặc 1 token Honor của họ.'};
      if(n===5) return {m:1,l:oth(true).filter(i=>S.tok[i].length>S.tok[ME].length),t:'Chạm chọn người đang có NHIỀU token hơn bạn để lấy 1 token ngẫu nhiên.'};
      if(n===6) return {m:1,l:oth(true),t:'Chạm chọn người bạn muốn kết án tử.'}; }
    return null; }
  function actionPanel(S,ME,esc){ const T=tgt(S,ME); const c=S.cur; const k=c&&NJ.kind(c.card), n=c&&NJ.num(c.card);
    const need=T.m, ok=sel.length===need;
    const tx='<h4>Bạn dùng '+esc(NJ.cardName(c.card))+'</h4><p>'+T.t+(sel.length?' Đã chọn: <b>'+sel.map(i=>esc(NAME(S,i))).join(', ')+'</b>':'')+'</p>';
    if(k==='trk'&&n===5) return DD.pn(tx+(T.l.length?'':'<p>Không ai có nhiều token hơn bạn.</p>')+'<div class="dd-bt"><button class="dd-b pri" data-go="tgt" '+(ok?'':'disabled')+'>Lấy token</button><button class="dd-b" data-go="skip">Bỏ qua</button></div>');
    return DD.pn(tx+'<div class="dd-bt"><button class="dd-b pri" data-go="'+(need===2?'tgt2':'tgt')+'" '+(ok?'':'disabled')+'>Xác nhận</button></div>'); }
  function stepPanel(S,ME,esc){ const c=S.cur, k=NJ.kind(c.card), n=NJ.num(c.card), st=c.step, h=esc, yn=(a,b,act)=>'<div class="dd-bt"><button class="dd-b grn" data-yn="'+act+':1">'+a+'</button><button class="dd-b pri" data-yn="'+act+':0">'+b+'</button></div>';
    if((k==='spy'||k==='mys')&&st===9){ const d=c.d, hk=d.h==='R'?'R':d.h[0]+'-'+Math.max(1,Math.min(6,+d.h.slice(1)||1));
      return DD.pn('<h4>Bạn xem bài của '+h(NAME(S,d.to))+'</h4><div class="nj-pk"><figure><span class="hs"><img src="assets/hf-'+hk+'.webp?v=21" alt="" draggable="false"><i>'+A.IC[d.h[0]]+'</i></span><figcaption>'+h(hn(d.h))+'</figcaption></figure>'
        +(k==='mys'?(d.card?'<figure>'+A.chip(d.card)+'<figcaption>Lá Ninja</figcaption></figure>':'<figure><p>Họ không còn lá Ninja.</p></figure>'):'')
        +'</div><div class="nj-pkt"><span><i data-pkbar></i></span><b data-pk>'+NJ.TM.peek+'s</b></div><div class="dd-bt"><button class="dd-b pri" data-go="ok">Đã xem</button></div>'); }
    if(k==='shi'&&st===1) return DD.pn('<h4>Shinobi</h4><p>Bạn đã xem Nhà của '+h(NAME(S,c.d.to))+'. Giết người này?</p>'+yn('Giết','Không giết','kill'));
    if(k!=='trk') return null;
    if(n===1&&st===1) return DD.pn('<h4>Kẻ Đổi Dạng</h4><p>Bạn đã xem Nhà của '+h(NAME(S,c.d.a))+' và '+h(NAME(S,c.d.b))+'. Đổi chỗ hai lá Nhà (không ai hay biết)?</p>'+yn('Đổi','Không đổi','swap'));
    if(n===2&&st===0) return DD.pn('<h4>Kẻ Đào Mộ</h4><p>Chọn 1 trong 2 lá trong chồng bài bỏ (ngẫu nhiên).</p><div class="nj-bk">'+c.d.opts.map((x,i)=>'<button class="nj-cdb" data-take="'+i+'">'+A.chip(x,'big')+'</button>').join('')+'</div>');
    if(n===2&&st===1) return DD.pn('<h4>Kẻ Đào Mộ</h4><p>Bạn lấy '+h(NJ.cardName(c.d.card))+'. Dùng ngay hay bỏ vào tay?</p>'+yn('Dùng ngay','Giữ lại','use'));
    if(n===3&&st===1) return DD.pn('<h4>Kẻ Gây Rối</h4><p>Bạn đã xem Nhà của '+h(NAME(S,c.d.to))+'. Có lật công khai không?</p>'+yn('Lật công khai','Giữ bí mật','rev'));
    if(n===4&&st===0) return null;
    if(n===4&&st===1){ const to=c.d.to, L=S.tok[to].length; return DD.pn('<h4>Thương Nhân Linh Hồn</h4><p>Xem lá Nhà hoặc 1 token Honor của '+h(NAME(S,to))+'.</p><div class="dd-bt"><button class="dd-b pri" data-look="house">Xem lá Nhà</button></div>'+(L?'<div class="nj-bk">'+Array.from({length:L},(_,i)=>'<button class="nj-back" data-look="tk'+i+'">Token '+(i+1)+'</button>').join('')+'</div>':'')); }
    if(n===4&&st===2) return DD.pn('<h4>Thương Nhân Linh Hồn</h4><p>Đổi 1 token của bạn lấy token vừa xem? Chọn token của bạn để đổi:</p><div class="nj-bk">'+S.tok[ME].map((v,i)=>'<button class="nj-back on" data-swapt="'+i+'">'+v+'</button>').join('')+'</div><div class="dd-bt"><button class="dd-b" data-swapt="-1">Không đổi</button></div>');
    return null; }
  function panel(S,ME,esc){
    if(S.phase==='over') return ''; if(ME<0) return DD.pn('Bạn đang xem ván này.','info');
    const st=S.stage, acts=NJ.whoActs(S).includes(ME);
    if(st==='draft1'||st==='draft2'){ const L=st==='draft1'?S.d1[ME]:S.d2[ME];
      if(!acts||!L.length) return DD.pn('Bạn đã chọn xong. Chờ mọi người ('+(st==='draft1'?S.keep.filter(x=>x!=null).length:Object.keys(S.pk).length)+'/'+S.N+')…','info');
      return DD.pn('<h4>'+(st==='draft1'?'Chọn 1 lá giữ lại':'Chọn 1 lá giữ, lá kia bỏ vào giữa bàn')+'</h4><div class="nj-bk">'+L.map((x,i)=>'<button class="nj-cdb" data-pick="'+i+'">'+A.chip(x,'big')+'</button>').join('')+'</div>'); }
    /* Đợt 6: câu ai thắng vòng đã hiện ở thanh tin trên bàn thì không lặp lại ở khung dưới */
    const dup=S.res&&S.pub&&S.pub[0]===S.res.why;
    if(st==='reveal') return dup?'':DD.pn('<p>'+esc(S.res.why)+'</p>','');
    if(st==='between') return dup?DD.pn('Vòng mới sắp bắt đầu.','info'):DD.pn('<p>'+esc(S.res.why)+' Vòng mới sắp bắt đầu.</p>','');
    if(st==='night'){ const sub=S.sub, p=NJ.PH[S.ph];
      if(sub==='choose'){ if(S.skip) return DD.pn('Không ai có lá '+NJ.PN[p]+'. Chuyển pha…','sleep');
        if(!acts){ const mine=S.hand[ME].some(c=>NJ.kind(c)===p); return DD.pn(mine&&S.dec[ME]?'Bạn đã chọn. Chờ mọi người…':'Bạn không có lá '+NJ.PN[p]+'. Chờ pha này kết thúc…','sleep'); }
        const mine=S.hand[ME].filter(c=>NJ.kind(c)===p);
        /* Mặc định chọn sẵn TẤT CẢ lá đúng pha: bấm một nút là đánh luôn. Muốn giữ thì bấm "Giữ, không đánh". */
        const pk=S.gid+':'+S.round+':'+S.ph; if(pickK!==pk){ pickK=pk; pickC=mine.map((_,i)=>i); }
        const n=pickC.length;
        return DD.pn('<h4>Pha '+NJ.PN[p]+'</h4><div class="nj-bk">'+mine.map((x,i)=>'<button class="nj-cdb'+(pickC.includes(i)?' on':'')+'" data-play="'+i+'">'+A.chip(x,'big')+'</button>').join('')+'</div><div class="dd-bt nj-pb"><button class="dd-b pri" data-go="plays" '+(n?'':'disabled')+'>'+'Đánh '+n+' lá'+'</button><button class="dd-b" data-go="keep">Giữ</button></div>'); }
      if(sub==='resolve'){ if(!S.cur) return DD.pn('Đang xử lý…','sleep'); if(S.cur.seat!==ME) return DD.pn(esc(NAME(S,S.cur.seat))+' đang dùng '+esc(NJ.cardName(S.cur.card))+'…','sleep');
        return stepPanel(S,ME,esc)||actionPanel(S,ME,esc); }
      if(sub==='react'){ const r=S.react; if(!r) return ''; if(r.tg!==ME) return DD.pn(esc(NAME(S,r.killer))+' đang nhắm vào '+esc(NAME(S,r.tg))+'…','sleep');
        return DD.pn('<h4>'+esc(NAME(S,r.killer))+' sắp hạ bạn!</h4><p>Bạn có thể lật lá phản ứng:</p><div class="nj-bk">'+r.opts.map(x=>'<button class="nj-cdb" data-react="'+x+'">'+A.chip(x,'big')+'</button>').join('')+'</div><div class="dd-bt"><button class="dd-b" data-react="">Không dùng</button></div>'); }
      if(sub==='mind'){ if(!NJ.mindHolders(S).includes(ME)) return DD.pn('Sắp sáng. Ai giữ lá Chủ Mưu có thể lật nó…','sleep'); if(S.dec[ME]!=null) return DD.pn('Bạn đã quyết định.','info');
        return DD.pn('<h4>Bạn có Chủ Mưu</h4><p>Lật ngay: Nhà của bạn thắng vòng này (nếu bạn còn sống và không phải Lãng Khách).</p><div class="dd-bt"><button class="dd-b grn" data-mind="1">Lật Chủ Mưu</button><button class="dd-b pri" data-mind="0">Giữ lại</button></div>'); } }
    return ''; }
  function notes(S,ME,esc){ const L=ME>=0?(S.priv[ME]||[]):[]; if(!L.length) return '';
    const tx=x=>x.k==='house'?'Nhà của <b>'+esc(NAME(S,x.to))+'</b>: '+hn(x.h):x.k==='card'?'Lá Ninja của <b>'+esc(NAME(S,x.to))+'</b>: '+esc(NJ.cardName(x.card)):x.k==='token'?'Token của <b>'+esc(NAME(S,x.to))+'</b>: '+x.v+' điểm':x.k==='got'?'Bạn nhận token '+x.v+' điểm':x.k==='gd'?'Chồng bài bỏ: '+x.cards.map(c=>esc(NJ.cardName(c))).join(', '):'';
    return '<details class="dd-lg" open><summary>Điều bạn biết (riêng bạn)</summary>'+L.slice().reverse().map(x=>'<p>'+tx(x)+'</p>').join('')+'</details>'; }

  const flyT={}, slT={}, tfT={}; let prevAl=null, swTm=null; const HIT=1400, SWL=3000;
  function table(S,ME,esc,km,T,showAll){
    const N=S.seats.length, base=ME>=0?ME:0, now=Date.now(), night=S.stage==='night';
    /* Hệ thống bố cục bàn chữ nhật — hỗ trợ 4..10 người.
       ME luôn ở BOTTOM-CENTER. Thứ tự seats đi NGƯỢC kim đồng hồ bắt đầu từ ME. */
    const SC  = N<=4?.95 : N<=6?.82 : N<=8?.72 : N<=10?.64 : .58;
    /* Phân phối cứng: {b, r, t, l} — bottom/right/top/left */
    const LAYOUTS = {
      4:{b:1,r:1,t:1,l:1}, 5:{b:1,r:1,t:2,l:1}, 6:{b:2,r:1,t:2,l:1},
      7:{b:3,r:1,t:2,l:1}, 8:{b:2,r:2,t:2,l:2}, 9:{b:3,r:2,t:2,l:2},
      10:{b:3,r:2,t:3,l:2}, 11:{b:3,r:2,t:4,l:2}
    };
    const LY = LAYOUTS[N] || {b:1,r:1,t:Math.max(0,N-3),l:1};
    /* Hàng trên và hàng dưới: y = GIỮA dải đỏ của khung bàn (đo từ pixel table.webp 1344×756:
       dải đỏ trên y 68→158 px ⇒ giữa 14.9%; dải đỏ dưới y 597→687 px ⇒ giữa 84.9%).
       CSS (.nj-st.eT/.eB) dời seat lên để CHÂN chùa (không phải tâm avatar) chạm đúng y này. */
    /* Cột trái, cột phải: x = GIỮA dải đỏ hai bên (đo pixel: dải trái x 133→225 px ⇒ giữa 13.3%; dải phải x 1118→1210 px ⇒ giữa 86.6%) */
    /* Đợt 7: điện thoại cầm dọc dùng bàn dọc table-p.webp (1344×1344): dải đỏ trên y 68→158 ⇒ giữa 8.4%, dải dưới y 1186→1275 ⇒ giữa 91.5% */
    const PORT=isPort(), xL=PORT?0.15:0.133, xR=PORT?0.85:0.867, yT=PORT?0.084:0.149, yB=PORT?0.915:0.849;
    /* Danh sách slot (x,y,e) theo thứ tự ngược chiều kim đồng hồ bắt đầu từ ME ở bottom-center; e = cạnh bàn */
    const slots=[]; slots.push({x:0.5, y:yB, e:'B'});   // 0 = ME
    /* Đợt 7: bàn dọc, chùa phụ hàng dưới lùi ra xa chùa của mình để tên không chạm nhau */
    /* Căn lại: lùi xa hơn nữa (tên + phi tiêu của chùa phụ không chạm tên ME) */
    const tB=(i,c,lf)=>PORT&&c===1?(lf?.36:.68):(i+1)/(c+1);
    const bExtra=LY.b-1, bLeft=Math.ceil(bExtra/2), bRight=bExtra-bLeft;
    for(let i=0;i<bRight;i++){ const t=tB(i,bRight,0); slots.push({x:0.5+t*(xR-0.5), y:yB, e:'B'}); }
    /* Đợt 6: cột hai bên có 2 chùa thì giãn ra (26% và 74%) để tên chùa trên không đè mái chùa dưới */
    /* Điện thoại hẹp (360px): giãn thêm để tên chùa trên không chạm đỉnh chùa dưới */
    const tS=(i,c,rt)=>c===2?(PORT?(rt?(LY.b>=3?[.37,.7]:[.34,.695]):(LY.t>=3?[.345,.665]:[.24,.6])):[.26,.74])[i]:PORT&&c===1&&!rt?.44:(i+1)/(c+1);
    for(let i=0;i<LY.r;i++){ const t=tS(i,LY.r,1); slots.push({x:xR, y:yB-t*(yB-yT), e:'R'}); }
    /* Bàn dọc, hàng trên 3 chùa: giãn ra hai bên để tên + phi tiêu không chạm nhau */
    const tT=(i,c)=>PORT&&c===3?[.175,.5,.825][i]:(i+1)/(c+1);
    for(let i=0;i<LY.t;i++){ const t=tT(i,LY.t); slots.push({x:xR-t*(xR-xL), y:yT, e:'T'}); }
    for(let i=0;i<LY.l;i++){ const t=tS(i,LY.l); slots.push({x:xL, y:yT+t*(yB-yT), e:'L'}); }
    for(let i=0;i<bLeft;i++){ const t=tB(i,bLeft,1); slots.push({x:xL+t*(0.5-xL), y:yB, e:'B'}); }
    /* Nếu số slot sinh ra ít hơn N (edge case), bổ sung quanh viền đều */
    while(slots.length<N){ const k=slots.length, a=k*2*Math.PI/N; slots.push({x:0.5+0.35*Math.cos(a), y:0.5+0.25*Math.sin(a)}); }
    function rectPos(i){ const k=(i-base+N)%N; const s=slots[k]||slots[0]; return {x:s.x*100, y:s.y*100, e:''}; }
    /* Bàn 3D xa gần: mỗi chùa có một điểm mốc trên mặt bàn nghiêng; place3d() đo điểm mốc sau khi vẽ rồi đặt chùa đứng đúng chỗ, chùa ở xa nhỏ hơn chùa ở gần */
    const mkH=S.seats.map((p,i)=>{ const k=(i-base+N)%N, s=slots[k]||slots[0]; const fx=.07+(s.x-xL)/(xR-xL)*.86, fy=.09+(s.y-yT)/(yB-yT)*.84; return '<i class="mk" data-m="'+i+'" style="left:'+(fx*100).toFixed(1)+'%;top:'+(fy*100).toFixed(1)+'%"></i>'; }).join('');
    const tb3='<div class="nj-3d"><div class="pl">'+(PORT?A.TBLP:A.TBL)+mkH+'</div></div>';
    const RAD = 0;  /* unused, kept for compat */
    const ak=S.gid+':'+S.round, aliveNow=S.alive.slice();
    if(prevAl&&prevAl.k===ak&&S.stage!=='draft1'&&S.stage!=='draft2') aliveNow.forEach((a,i)=>{ if(!a&&prevAl.a[i]&&slT[ak+':'+i]==null){ slT[ak+':'+i]=now; try{DD.sfx.ding();}catch(e){} } });
    prevAl={k:ak,a:aliveNow};
    /* Animation kiếm đâm + vệt máu khi có người bị hạ.
       Khi kill: kiếm (màu theo kẻ giết: xanh=Shinobi, tím=Sát Thủ, trắng=phản đòn) bay từ seat kẻ giết → seat nạn nhân, kết thúc = vệt máu nhỏ xuất hiện */
    /* Kiếm bay + vệt máu khi có người bị hạ.
       Màu kiếm: b=xanh (Shinobi/Sát Thủ), p=tím (Kẻ Lừa Lọc kết án tử), w=trắng (Tăng Gương phản đòn) */
    /* Kiếm đâm: thanh katana bay từ chùa kẻ giết, lùi lấy đà rồi đâm thẳng vào chùa nạn nhân.
       Đến lúc mũi kiếm chạm (HIT ms) chùa nạn nhân mới rung, tối lại và hiện vệt máu.
       Loé chém và vệt máu được tạo cùng lúc với kiếm (trễ HIT-el ms) để chạy chung một nhịp với kiếm.
       Toạ độ px thật được placeSwords() đo lại sau khi vẽ (tâm avatar trong chùa). */
    let slashH=S.seats.map((p,i)=>{ const t0=slT[ak+':'+i]; if(t0==null||now-t0>SWL) return ''; const el=now-t0;
      const pp=rectPos(i), x=pp.x, y=pp.y;
      let killer=-1, swcol='b';
      const info=S.killMeta&&S.killMeta[i];
      if(info){ killer=info.by; const c=info.card;
        if(c==='monk') swcol='w';               // Tăng Gương phản công → tia trắng
        else if(c==='bas'||c==='trk') swcol='p'; // Sát Thủ Mù → vệt tím
        else swcol='b';                          // Shinobi → vệt xanh
      }
      let kx=50, ky=50;
      if(killer>=0&&killer!==i){ const kp=rectPos(killer); kx=kp.x; ky=kp.y; } else killer=-1;
      const rot=Math.atan2(y-ky,x-kx)*180/Math.PI;
      const swH='<div class="nj-sw" data-an="1" data-c="'+swcol+'" data-k="'+killer+'" data-v="'+i+'" style="left:'+kx.toFixed(1)+'%;top:'+ky.toFixed(1)+'%;--sx:'+kx.toFixed(1)+'%;--sy:'+ky.toFixed(1)+'%;--ex:'+x.toFixed(1)+'%;--ey:'+y.toFixed(1)+'%;--r:'+rot.toFixed(1)+'deg;animation-delay:'+(-el)+'ms">'+A.katana(swcol)+'</div>';
      /* Lúc kiếm rút ra: loé sáng ở chùa kẻ ra tay (màu theo lá). Tăng Gương: thêm khiên gương trắng và chữ Phản công */
      const ouH=killer>=0?'<div class="nj-ou" data-an="1" data-c="'+swcol+'" data-v="'+killer+'" data-k="'+i+'" style="left:'+kx.toFixed(1)+'%;top:'+ky.toFixed(1)+'%;animation-delay:'+(-el)+'ms"></div>'+(swcol==='w'?'<div class="nj-mr" data-an="1" data-v="'+killer+'" data-k="'+i+'" style="left:'+kx.toFixed(1)+'%;top:'+ky.toFixed(1)+'%;animation-delay:'+(-el)+'ms"><i></i><b>Phản công!</b></div>':''):'';
      const blH=ouH+'<div class="nj-ht" data-an="1" data-c="'+swcol+'" data-v="'+i+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;animation-delay:'+(HIT-el)+'ms"><i></i><i></i></div><img class="nj-bl" data-an="1" data-v="'+i+'" src="'+A.BLOOD+'" alt="" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;animation-delay:'+(HIT-el)+'ms">';
      /* Chữ "Đã chết" mờ dần hiện ra ngay sau khi mũi kiếm chạm, không đợi hết hiệu ứng */
      const dtH='<u class="nj-dt in" data-an="1" data-v="'+i+'" data-k="dt" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;animation-delay:'+(HIT+250-el)+'ms">Đã chết</u>';
      return swH+blH+dtH; }).join('');
    /* Người đã chết: vệt máu ở lại trên chùa (không mất sau hiệu ứng chém), tới hết vòng */
    if(S.stage!=='draft1'&&S.stage!=='draft2') slashH+=S.seats.map((p,i)=>{ if(S.alive[i]) return ''; const t0=slT[ak+':'+i]; if(t0!=null&&now-t0<=SWL) return ''; const pp=rectPos(i);
      return '<img class="nj-bl keep" data-v="'+i+'" src="'+A.BLOOD+'" alt="" style="left:'+pp.x.toFixed(1)+'%;top:'+pp.y.toFixed(1)+'%"><u class="nj-dt" data-v="'+i+'" style="left:'+pp.x.toFixed(1)+'%;top:'+pp.y.toFixed(1)+'%">Đã chết</u>'; }).join('');
    /* Hết vòng: phi tiêu (úp, không số) bay từ giữa bàn vào chùa từng người được thưởng token Honor, rồi nằm lại trên chùa tới hết vòng */
    if((S.stage==='reveal'||S.stage==='between')&&S.res&&S.res.gain){
      const gk=ak+':tf'; if(tfT[gk]==null) tfT[gk]=now; const el=now-tfT[gk];
      Object.keys(S.res.gain).map(Number).sort((a,b)=>((a-base+N)%N)-((b-base+N)%N)).forEach((i,k)=>{ const pp=rectPos(i);
        slashH+='<img class="nj-tf" data-an="1" data-v="'+i+'" data-k="tf" src="'+A.SHUB+'" alt="" draggable="false" style="--ex:'+pp.x.toFixed(1)+'%;--ey:'+pp.y.toFixed(1)+'%;left:'+pp.x.toFixed(1)+'%;top:'+pp.y.toFixed(1)+'%;animation-delay:'+(1100+k*260-el)+'ms">'; });
    }
    /* Vẽ lại đúng lúc mũi kiếm chạm để nạn nhân mới "chết" (tối chùa, hiện ☠) */
    const pend=S.seats.map((p,i)=>{ const t0=slT[ak+':'+i]; return t0!=null&&now-t0<HIT?HIT-(now-t0):1e9; }).reduce((m,v)=>Math.min(m,v),1e9);
    clearTimeout(swTm); if(pend<1e9) swTm=setTimeout(()=>{ const S2=window.__AS; if(S2&&curApi) render(S2,curApi.me(),curApi); },pend+30);
    /* Bỏ layer lá-nhà phụ: hf (khung chùa quanh avatar) đã hiện đủ thông tin nhà cho mỗi seat.
       Vẫn giữ biến houseH='' cho dòng cũ không vỡ. */
    const houseH='';
    let seatsH=S.seats.map((p,i)=>{ const cl=[], l1=[]; const pp=rectPos(i), x=pp.x, y=pp.y;
      const t0k=slT[ak+':'+i], ek=t0k==null?-1:now-t0k, fresh=ek>=0&&ek<HIT, hit=ek>=HIT&&ek<HIT+700;
      const dead=S.stage!=='draft1'&&S.stage!=='draft2'&&!S.alive[i]&&!fresh; const can=!!(T&&T.l.includes(i));
      if(pp.e) cl.push('e'+pp.e); if(i===ME) cl.push('me'); if(dead) cl.push('dead'); if(hit) cl.push('hit'); if(can) cl.push('can'); if(sel.includes(i)) cl.push('sel');
      const act=(night&&S.sub==='resolve'&&S.cur&&S.cur.seat===i)||(night&&S.sub==='react'&&S.react&&S.react.tg===i); if(act) cl.push('act');
      /* Bỏ ô chữ thân phận (Hạc 3, Sen 3) dưới tên: ngôi chùa đã cho biết Nhà và hạng rồi */
      const hc=night&&S.hand[i]?S.hand[i].length:0;
      const dn=night&&S.sub==='choose'&&S.dec[i]!=null&&!S.skip;
      /* khung "ngôi nhà" bao quanh avatar:
         - Chính mình (ME): sáng luôn (biết Nhà mình)
         - Người khác: sáng khi ME đã xem (Điệp Viên, Pháp Sư...), hoặc reveal
         - Còn lại: đen */
      const hvis = (showAll||i===ME)?S.house[i] : (km[i]||null);
      const hrank = hvis?(hvis[0]==='R'?0:+hvis.slice(1)):0;
      const hf = A.houseFrame(hvis?hvis[0]:null, hrank);
      const tot = NJ.tot(S,i);  // tổng điểm Honor (0-20)
      /* Luật gốc: token Honor úp mặt, người khác không biết điểm. Chỉ mình thấy điểm của mình; hết ván mới lộ */
      const tkHTML = tot>0&&(i===ME||S.phase==='over') ? '<i class="tk" title="'+tot+' điểm Honor">'+A.shu(tot)+'</i>' : '';
      /* Tên dưới chùa (ngắn gọn, (bạn) cho ME) */
      return '<div class="nj-st '+cl.join(' ')+'" data-seat="'+i+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;--sc:'+SC+(hit?';--hd:'+(-(ek-HIT))+'ms':'')+'" '+(can?'data-p="'+i+'"':'')+'>'+hf+DD.av(S,i,esc)+(hc&&!dead?'<em class="hc" title="Số lá trên tay">'+hc+'</em>':'')+(dn?'<s>✔</s>':'')+(dead?'<s>☠</s>':'')+'<div class="lab"><span class="nm"><b><span>'+esc(p.name)+'</span>'+(i===ME?'<span class="me">&nbsp;(bạn)</span>':'')+'</b>'+tkHTML+'</span>'+l1.join('')+'</div></div>'; }).join('');
    /* bài đã đánh ra giữa bàn */
    let played='';
    if(night&&S.queue&&S.queue.length&&(S.sub==='resolve'||S.sub==='react')){ const q=S.queue, n=q.length, step=Math.min(11,32/Math.max(n-1,1)), w=n>5?50:(n>3?58:66);
      played=q.map((e,k)=>{ const key=S.gid+':'+S.round+':'+S.ph+':'+k; if(flyT[key]==null) flyT[key]=now+k*160; const el=now-flyT[key];
        const sp=rectPos(e.seat), sx=sp.x, sy=sp.y;
        const tx=50+(k-(n-1)/2)*step, ty=(PORT?51:45)+(k%2?2:-1), rot=(k-(n-1)/2)*6;
        const fl=el<1000?' fly" style="--sx:'+sx.toFixed(1)+'%;--sy:'+sy.toFixed(1)+'%;animation-delay:'+(-el)+'ms;':'" style="';
        const state=k<S.qi?' done':(k===S.qi?' now':'');
        return '<div class="nj-pl'+state+fl+'left:'+tx.toFixed(1)+'%;top:'+ty.toFixed(1)+'%;--r:'+rot.toFixed(1)+'deg;--pw:'+w+'px;z-index:'+(k+1)+'">'+A.chip(e.card,'mini')+'<u style="background:'+DD.col(S,e.seat)+'">'+esc(S.seats[e.seat].name.charAt(0).toUpperCase())+'</u></div>'; }).join(''); }
    const L=S.disc.length;
    const pile='<div class="nj-pile"'+(PORT?' data-t="'+(LY.t%2)+'"':'')+'>'+(L?'<span class="cb c3"></span>'+(L>1?'<span class="cb c2"></span>':'')+'<span class="cb c1"></span><b>'+L+'</b>':'<span class="cb e"></span>')+'<small>Chồng bỏ</small></div>';
    /* Bỏ chữ pha/vòng giữa bàn: thanh tiêu đề trên cùng đã ghi rồi */
    /* Bỏ houseH (chùa nhỏ nổi trên đầu avatar) — chùa bao avatar đã đủ */
    return '<div class="nj-tb" data-fit="1" data-port="'+(PORT?1:0)+'"><div class="nj-ring" data-fit="1" data-port="'+(PORT?1:0)+'" data-yt="'+yT+'" data-sc="'+SC+'" data-n="'+N+'" data-top="'+(LY.t>0?1:0)+'">'+tb3+pile+played+seatsH+slashH+'</div></div>'; }
  /* thanh thông báo: ai bị hạ (đỏ) · chuyển pha/vòng (xanh đêm) · đến lượt bạn (giấy cuộn) */
  const bnT={}, phT={}; let bnTm=null;
  function banner(S,ME,esc,T,over){ const now=Date.now(), ak=S.gid+':'+S.round; let kind='phase', ttl='', tx='', wait=0;
    /* Báo "đã bị hạ" chỉ khi mũi kiếm đã chạm (sau HIT ms) */ const dead=S.seats.map((p,i)=>i).filter(i=>{ const t0=slT[ak+':'+i]; return t0!=null&&now-t0>=HIT&&now-t0<2600+HIT; });
    const pk=ak+':'+S.stage+':'+(S.stage==='night'?(S.sub==='mind'?'m':S.ph):''); if(phT[pk]==null) phT[pk]=now;
    const acts=!over&&ME>=0&&NJ.whoActs(S).includes(ME);
    if(over){ ttl='Ván kết thúc'; tx=S.lg[0]||''; }
    else if(dead.length){ kind='kill'; ttl=dead.map(i=>NAME(S,i)+(i===ME?' (bạn)':'')).join(', ')+' đã bị hạ!'; tx=S.pub[0]||''; wait=2600+HIT-(now-Math.max(...dead.map(i=>slT[ak+':'+i]))); }
    else if(acts){ kind='turn'; ttl='Đến lượt bạn'; const st=S.stage;
      tx=st==='draft1'?'Chọn 1 lá giữ lại, 2 lá còn lại chuyền sang trái':st==='draft2'?'Chọn 1 lá giữ, lá kia bỏ vào giữa bàn':S.sub==='choose'?'Đánh hay giữ lá '+NJ.PN[NJ.PH[S.ph]]+'?':S.sub==='react'?'Bạn đang bị nhắm tới — có lật lá phản ứng không?':S.sub==='mind'?'Bạn có muốn lật Chủ Mưu không?':(T?T.t:'Hãy chọn hành động của bạn'); }
    /* Tên pha đã có ở thanh tiêu đề trên cùng ⇒ thanh này chỉ hiện tin mới (ai đánh gì, ai chết, ai thắng), không lặp lại tên pha */
    else { const nw=S.pub[0]||''; if(!nw||/^Pha \d+: /.test(nw)||nw==='Màn đêm buông xuống…') return ''; ttl=nw; }
    const bk=ak+':'+kind+':'+ttl; if(bnT[bk]==null) bnT[bk]=now;
    /* "Đến lượt bạn": hiện 3.5s rồi tự biến mất */
    if(kind==='turn'&&now-bnT[bk]>3500) return '';
    if(kind==='turn') wait=Math.max(wait,3500-(now-bnT[bk])+100);
    clearTimeout(bnTm); if(wait>0) bnTm=setTimeout(()=>{ const S2=window.__AS; if(S2&&curApi) render(S2,curApi.me(),curApi); },wait+60);
    return '<div class="nj-bn '+kind+'" style="animation-delay:'+(-(now-bnT[bk]))+'ms"><div><b>'+esc(ttl)+'</b>'+(tx?'<span>'+esc(tx)+'</span>':'')+'</div></div>'; }
  /* Thanh báo pha: vết mực lớn giữa màn hình mỗi khi sang pha mới, hiện vài giây rồi tan.
     Màu = giấy + màu của pha (Điệp Viên vàng, Pháp Sư cam, Kẻ Lừa Lọc đỏ, Sát Thủ Mù tím, Shinobi xanh).
     Hết vòng: báo Nhà nào thắng, chúc mừng nếu là Nhà của bạn, và giải thích vì sao thắng. */
  const pxT={}; let pxTm=null;
  const PXC={spy:'#e3b02c',mys:'#ec7a2c',trk:'#d9443c',bas:'#8e52d4',shi:'#3f82e4'};
  const HN={C:'Nhà Hạc',L:'Nhà Sen'};
  function whyWin(S){ const r=S.res||{}; if(!r.win||r.mind>=0) return r.why||'';
    const live=S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0), rk=sd=>live.filter(i=>NJ.side(S.house[i])===sd).map(i=>NJ.rankOf(S.house[i])).sort((a,b)=>a-b);
    const w=r.win, l=w==='C'?'L':'C', a=rk(w), b=rk(l);
    if(!b.length) return HN[l]+' không còn ai sống, '+HN[w]+' còn người số '+a[0]+'.';
    let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++;
    if(i>=b.length) return 'Hai Nhà đều còn '+b.join(', ')+', nhưng '+HN[w]+' còn thêm người số '+a[i]+'.';
    const pre=i?'Hai Nhà đều còn số '+a.slice(0,i).join(', ')+'. So người kế tiếp: ':'Người mạnh nhất còn sống: ';
    return pre+HN[w]+' số '+a[i]+', '+HN[l]+' số '+b[i]+'. Số nhỏ hơn là hạng cao hơn, nên '+a[i]+' thắng '+b[i]+'.'; }
  function splash(S,ME,esc,over){ if(over) return ''; const now=Date.now(), st=S.stage, R=S.round||1;
    let pk='', c='#c9a24a', no='', ttl='', sub='', why='', cg='', dur=2800, cls='';
    if(st==='draft1'){ pk='d1'; c='#3aa981'; no='V'+R; ttl='Vòng '+R+' · Chọn bài'; sub='Giữ 1 lá, chuyền 2 lá sang trái'; }
    else if(st==='draft2'){ pk='d2'; c='#2f9c9a'; no='V'+R; ttl='Chọn bài lượt 2'; sub='Giữ 1 lá, bỏ 1 lá vào giữa bàn'; }
    else if(st==='night'&&S.sub==='mind'){ pk='m'; c='#c63a8a'; no='★'; ttl='Trước bình minh'; sub='Ai giữ Chủ Mưu có thể lật lá'; }
    else if(st==='night'){ const p=NJ.PH[S.ph]; pk='n'+S.ph; c=PXC[p]; no=''+(S.ph+1); ttl='Pha '+(S.ph+1)+' · '+NJ.PN[p]; sub='Ai có lá '+NJ.PN[p]+' hãy đánh ra'; }
    else if(st==='reveal'&&S.res){ const r=S.res, w=r.win, my=ME>=0?S.house[ME]:null; pk='rv'; dur=7000; cls=' win';
      c=w==='C'?'#c8323c':w==='L'?'#3f82e4':'#8f98a3'; no=w==='C'?'Hạc':w==='L'?'Sen':'Hòa';
      ttl=w?HN[w]+' thắng vòng '+R+'!':'Không Nhà nào thắng vòng '+R; why=whyWin(S);
      if(my&&w&&NJ.side(my)===w) cg='Chúc mừng! Nhà của bạn thắng, bạn được rút token Honor.';
      else if(my==='R'&&S.alive[ME]) cg='Bạn là Lãng Khách còn sống, bạn được rút token Honor.';
      else if(my&&w) cg='Nhà của bạn thua vòng này.'; }
    if(!pk) return ''; const k=S.gid+':'+R+':'+pk; if(pxT[k]==null) pxT[k]=now; const el=now-pxT[k]; if(el>dur) return '';
    clearTimeout(pxTm); pxTm=setTimeout(()=>{ const S2=window.__AS; if(S2&&curApi) render(S2,curApi.me(),curApi); },dur-el+80);
    const brush='<svg viewBox="0 0 640 150" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="njink" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.022 0.55" numOctaves="3" seed="11"/><feDisplacementMap in="SourceGraphic" scale="22"/></filter></defs>'
      +'<path class="b" d="M26 14 C170 0 470 -2 626 12 L616 140 C460 152 170 150 12 136 C24 100 18 50 26 14Z" filter="url(#njink)"/>'
      +'<path class="p" d="M42 24 C190 10 460 8 604 22 L596 128 C450 140 190 138 30 126 C40 96 34 56 42 24Z" filter="url(#njink)"/>'
      +'</svg>';
    return '<div class="nj-px'+cls+'" data-an="1" data-v="'+esc(k)+'" data-k="px" style="--pc:'+c+';--pd:'+dur+'ms;animation-delay:'+(-el)+'ms"><i>'+brush+'</i><div class="tx"><em>'+esc(no)+'</em><div><b>'+esc(ttl)+'</b>'+(cg?'<strong>'+esc(cg)+'</strong>':'')+(why?'<span>'+esc(why)+'</span>':sub?'<span>'+esc(sub)+'</span>':'')+'</div></div></div>'; }
  /* Dí vào lá bài (máy tính: rê chuột, điện thoại: chạm) thì hiện tên và chức năng của lá.
     Điện thoại: lá nào chạm là chọn ngay (chọn bài, Kẻ Đào Mộ, lá phản ứng) thì chạm lần đầu chỉ hiện chức năng, chạm lần nữa mới chọn. */
  let tipEl=null, tipFor=null, tipTm=null, armed=null, touchAt=0;
  function tipHide(){ clearTimeout(tipTm); if(tipEl) tipEl.classList.remove('show'); tipFor=null; }
  function tipShow(c,hint){ if(!c) return; const em=c.querySelector('em'), sm=c.querySelector('small'), dg=c.querySelector('img.dg'); if(!em) return;
    if(!tipEl){ tipEl=document.createElement('div'); tipEl.id='nj-tip'; document.body.appendChild(tipEl); }
    tipEl.textContent=''; const b=document.createElement('b'); b.textContent=em.textContent+(dg&&dg.alt?' ('+dg.alt+')':''); tipEl.appendChild(b);
    if(sm&&sm.textContent){ const p=document.createElement('span'); p.textContent=sm.textContent; tipEl.appendChild(p); }
    if(hint){ const i=document.createElement('i'); i.textContent=hint; tipEl.appendChild(i); }
    tipEl.classList.add('show'); tipFor=c; const r=c.getBoundingClientRect(), w=tipEl.offsetWidth, h=tipEl.offsetHeight;
    let x=r.left+r.width/2-w/2, y=r.top-h-8; x=Math.max(6,Math.min(innerWidth-w-6,x)); if(y<6) y=Math.min(innerHeight-h-6,r.bottom+8);
    tipEl.style.left=Math.round(x)+'px'; tipEl.style.top=Math.round(y)+'px';
    clearTimeout(tipTm); if(!hint) tipTm=setTimeout(tipHide,6000); }
  function tipSync(){ if(armed){ const b=document.querySelector('#dd-nj '+armed); if(b){ b.classList.add('on'); const c=b.querySelector('.njc'); if(c&&tipEl&&tipEl.classList.contains('show')) tipFor=c; } else { armed=null; tipHide(); } }
    else if(tipFor&&!tipFor.isConnected) tipHide(); }
  if(!window.__njTip){ window.__njTip=1;
    document.addEventListener('pointerdown',e=>{ touchAt=e.pointerType==='mouse'?0:Date.now(); },true);
    document.addEventListener('mouseover',e=>{ if(Date.now()-touchAt<1200) return; const c=e.target.closest&&e.target.closest('#dd-nj .njc'); if(c) tipShow(c); else if(tipFor&&!armed) tipHide(); });
    document.addEventListener('click',e=>{ if(Date.now()-touchAt>1200) return; const c=e.target.closest&&e.target.closest('#dd-nj .njc');
      if(!c){ if(armed){ const o=document.querySelector('#dd-nj '+armed); if(o) o.classList.remove('on'); } armed=null; tipHide(); return; }
      const btn=c.closest('[data-pick],[data-take],[data-react]');
      if(btn){ const k=btn.hasAttribute('data-pick')?'[data-pick="'+btn.dataset.pick+'"]':btn.hasAttribute('data-take')?'[data-take="'+btn.dataset.take+'"]':'[data-react="'+btn.dataset.react+'"]';
        if(armed!==k){ e.stopPropagation(); e.preventDefault(); if(armed){ const o=document.querySelector('#dd-nj '+armed); if(o) o.classList.remove('on'); } armed=k; btn.classList.add('on'); tipShow(c,'Chạm lần nữa để chọn lá này'); return; }
        armed=null; tipHide(); return; }
      tipShow(c); },true); }
  function render(S,ME,api){
    const root=DD.mount('dd-nj','ninja'); setCP(); if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled)) document.body.classList.add('nj-nofs'); DD.sky(A.SKY); if(!root.dataset.b){ root.addEventListener('click',onClick); root.dataset.b='1'; }
    window.__AS=S; curApi=api; const esc=api.esc, over=S.phase==='over';
    const key=S.gid+':'+S.round+':'+S.stage+':'+S.ph+':'+S.sub+':'+(S.cur?S.cur.seat+S.cur.card+S.cur.step:'')+':'+S.qi; if(key!==lastKey){ if(lastKey!==''){ if(S.stage==='reveal') DD.sfx.ding(); if(S.stage==='over') DD.sfx.win(); } lastKey=key; sel=[]; pickC=[]; armed=null; tipHide(); }
    const [ttl,sub,tmr]=head(S); DD.setTimer(false,0); const km=ME>=0?NJ.known(S,ME):{}; const T=tgt(S,ME);
    const myH=ME>=0?S.kn[ME]:null;
    /* Bỏ chip Nhà 'Hạc 3' — chùa ME đã hiển thị sẵn số */
    let h=DD.hd(esc,ttl,sub,tmr&&S.stage!=='between'||tmr,'');
    const showAll=S.stage==='reveal'||S.stage==='between'||over;
    const tbH=table(S,ME,esc,km,T,showAll);
    /* Thanh thông báo nằm trong một ô cố định: hiện hay tắt cũng không đẩy bàn lên xuống */
    h+='<div class="nj-bns">'+banner(S,ME,esc,T,over)+'</div>';
    h+='<div class="nj-lay"><div class="nj-l">'+tbH+'</div><div class="nj-r">';
    h+=panel(S,ME,esc);
    if(ME>=0&&S.hand[ME]&&S.hand[ME].length&&!over) h+='<div class="nj-hand cards"><b>Bài trên tay</b><div>'+S.hand[ME].map(x=>A.chip(x)).join('')+'</div></div>';
    if(ME>=0&&S.tok[ME].length) h+='<div class="nj-hand toks"><b>Token Honor của bạn</b><div>'+S.tok[ME].map(v=>'<span class="nj-tk">'+v+'</span>').join('')+'<span class="nj-sum">Tổng '+NJ.tot(S,ME)+' / '+NJ.WIN+'</span></div></div>';
    /* Ba ô thu gọn (Điều bạn biết, Diễn biến công khai, Nhật ký ván) xếp thành một hàng ở góc dưới, không chồng lên nhau */
    h+='<div class="nj-lgs">'+notes(S,ME,esc);
    h+='<details class="dd-lg" '+(over?'open':'')+'><summary>Diễn biến công khai</summary>'+S.pub.slice(0,16).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>';
    if(S.lg.length>1) h+='<details class="dd-lg"><summary>Nhật ký ván</summary>'+S.lg.slice(0,10).map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>';
    h+='</div></div></div>';
    /* Điện thoại (bố cục gọn): một nút mở nhật ký thay cho ba ô thu gọn */
    h+='<button class="nj-mb" data-more="1" title="Nhật ký" aria-label="Nhật ký"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 7h12M8 12h12M8 17h12"/><circle cx="4" cy="7" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="17" r="1"/></svg></button>';
    h+='<div class="nj-pxs">'+splash(S,ME,esc,over)+'</div>';
    h+=DD.dock();
    const sk=S.gid+':'+S.round; if(ME>=0&&seenKey!==sk&&!over&&S.stage==='draft1'){ showHouse=true; seenKey=sk; }
    if(showHouse&&myH){
      const hasR=S.house.some(x=>x==='R');
      let tx='';
      if(myH[0]==='C') tx='Bạn thuộc <b>Nhà Hạc</b>, giết phe <b>Sen</b>.';
      else if(myH[0]==='L') tx='Bạn thuộc <b>Nhà Sen</b>, giết phe <b>Hạc</b>.';
      else tx='Bạn là <b>Lãng Khách</b>, không thuộc Nhà nào. Sống sót đến sáng là thắng điểm.';
      if(hasR&&myH[0]!=='R') tx+=' Ván này có cả <b>Lãng Khách</b>.';
      h+=DD.modal(A.houseCard(myH)+'<p class="nj-hint">'+tx+'</p><button class="dd-b pri" data-close="1">Đã hiểu</button>');
    }
    if(over){ const tt=S.seats.map((p,i)=>NJ.tot(S,i)); const od=S.seats.map((p,i)=>[i,tt[i]]).sort((a,b)=>b[1]-a[1]), w0=od[0], w2=od.find(x=>!S.winners.includes(x[0])); const meW=ME>=0&&S.winners.includes(ME); const why=(S.winTeam==='honor'?'Đạt '+w0[1]+' điểm Honor, chạm mốc '+NJ.WIN+' điểm trước':'Túi token đã hết, người nhiều điểm nhất thắng với '+w0[1]+' điểm')+(w2?', hơn '+S.seats[w2[0]].name+' ('+w2[1]+' điểm).':'.'); h+=DD.modal('<h3>'+esc(ttl)+'</h3>'+(meW?'<p class="nj-cg">Chúc mừng! Bạn thắng ván này</p>':'')+'<p>'+esc(S.lg[0]||'')+'</p><p class="nj-why">'+esc(why)+'</p><div class="dd-rows">'+S.seats.map((p,i)=>[i,tt[i]]).sort((a,b)=>b[1]-a[1]).map(([i,v])=>'<div class="dd-rr '+(S.winners.includes(i)?'w':'')+'"><span class="mini" style="background:'+DD.col(S,i)+'">'+esc(S.seats[i].name.charAt(0).toUpperCase())+'</span><b>'+esc(S.seats[i].name)+'</b><span>'+v+' điểm</span></div>').join('')+'</div>'+(api.mode()!=='client'?'<button class="dd-b pri" data-again="1">Chơi ván mới</button>':'<p>Chờ chủ phòng bắt đầu ván mới</p>')); }
    patch(root,h); tipSync(); fitSeats(); placeSwords(); placeSplash(); DD.setTimer(tmr,S.deadline); tickView(S); }
  /* Đợt 7: không xoá rồi dựng lại cả màn hình mỗi lần máy đi (làm chùa, ảnh bàn chớp giật).
     Chỉ sửa đúng chỗ thay đổi: chùa, ảnh bàn, lá bài giữ nguyên, ảnh không phải tải lại, hiệu ứng không chạy lại từ đầu. */
  function patch(root,h){ const tp=document.createElement('template'); tp.innerHTML=h;
    if(!root.firstChild){ root.appendChild(tp.content); return; } morph(root,tp.content); }
  const key=n=>n.nodeType===1?(n.getAttribute('data-seat')||'')+'|'+(n.className&&n.className.baseVal==null?String(n.className).split(' ')[0]:''):'';
  function morph(a,b){ const B=[...b.childNodes];
    const same=(x,y)=>x.nodeType===y.nodeType&&x.nodeName===y.nodeName&&key(x)===key(y);
    for(let i=0;i<B.length;i++){ const nb=B[i]; let na=a.childNodes[i];
      if(!na){ a.appendChild(nb.cloneNode(true)); continue; }
      /* Có khối mới chen vào hay khối cũ mất đi (thanh thông báo, ô bài trên tay...): chỉ thêm hoặc bớt đúng khối đó,
         không thay luôn mọi khối phía sau (trước đây làm cả bàn và chùa bị dựng lại, chớp giật) */
      if(!same(na,nb)){
        if(na.nodeType===1&&!B.slice(i).some(x=>same(na,x))){ a.removeChild(na); i--; continue; }
        let f=null; for(let j=i+1;j<a.childNodes.length;j++){ if(same(a.childNodes[j],nb)){ f=a.childNodes[j]; break; } }
        if(f){ a.insertBefore(f,na); na=f; } else { a.insertBefore(nb.cloneNode(true),na); continue; } }
      if(na.nodeType!==1){ if(na.nodeValue!==nb.nodeValue) na.nodeValue=nb.nodeValue; continue; }
      /* Kiếm, vệt máu, loé chém đang chạy: giữ nguyên, không đổi animation-delay (đổi sẽ làm hiệu ứng nhảy cóc tới cuối) */
      if(na.hasAttribute('data-an')&&na.getAttribute('data-v')===nb.getAttribute('data-v')&&na.getAttribute('data-k')===nb.getAttribute('data-k')) continue;
      const det=na.nodeName==='DETAILS', fit=na.hasAttribute('data-fit');
      for(const at of [...na.attributes]){ const n=at.name; if(det&&n==='open') continue; if(fit&&n==='style') continue; if(!nb.hasAttribute(n)) na.removeAttribute(n); }
      for(const at of nb.attributes){ const n=at.name; if(det&&n==='open') continue; if(fit&&n==='style') continue; let v=at.value;
        /* Chùa đang rung (--hd): giữ độ trễ cũ để cú rung chạy trọn */
        if(n==='style'){ const o=na.getAttribute('style')||'', m=o.match(/--hd:[^;]*/); if(m&&v.indexOf('--hd:')>=0) v=v.replace(/--hd:[^;]*/,m[0]); }
        if(na.getAttribute(n)!==v) na.setAttribute(n,v); }
      /* ô thu gọn: giữ trạng thái người chơi bấm mở/đóng, chỉ đổi khi game muốn mở hay đóng khác lần trước */
      if(det){ const w=nb.hasAttribute('open'); if(na.__o!==w){ na.__o=w; na.open=w; } }
      morph(na,nb); }
    while(a.childNodes.length>B.length) a.removeChild(a.lastChild); }
  /* Chùa co giãn theo bề rộng bàn: bàn nhỏ (điện thoại) thì chùa nhỏ theo, để chân chùa vẫn đứng gọn trên dải đỏ.
     --k = hệ số co (0.55..1), --ik = 1/k để tên & chip giữ cỡ chữ dễ đọc. */
  function fitSeats(){ const r=document.querySelector('#dd-nj .nj-ring'); if(!r) return;
    if(setCP()){ fitCompact(r); fitLabels(r); clearTimeout(r.__ft2); r.__ft2=setTimeout(()=>{ fitCompact(r); fitLabels(r); placeSwords(); placeSplash(); },350); return; }
    if(r.style.width){ r.style.width=''; r.style.marginTop=''; r.style.marginLeft=''; } /* Máy tính: cột phải bắt đầu ngay dưới thanh tiêu đề */ const hd=document.querySelector('#dd-nj .dd-hd'), nj=document.getElementById('dd-nj'); if(hd&&nj) nj.style.setProperty('--njrt',Math.round(hd.getBoundingClientRect().bottom+8)+'px'); const w=r.clientWidth||1150;
    /* Bàn hẹp (điện thoại): chùa không co nhỏ quá (sàn kmin theo số người), còn tên thì nhỏ lại cho cân với chùa */
    const n=+r.dataset.n||6, sc0=+r.dataset.sc||1, port=r.dataset.port==='1';
    /* Đợt 7: bàn dọc cao hơn nên chùa được to hơn */
    const kmin=port?(n<=4?.8:n<=6?.9:n<=8?.82:.76):w<700?(n<=4?.63:n<=6?.74:n<=8?.66:.6):.55;
    const k=Math.max(kmin,Math.min(1,w/1150)); r.style.setProperty('--k',k.toFixed(3));
    const lf=w<700?.8:sc0; r.style.setProperty('--ik',(lf/(sc0*k)).toFixed(3));
    /* Chùa hàng trên đứng trên dải đỏ nên nhô lên khỏi mép bàn: chừa đúng khoảng đó phía trên bàn
       để chùa (và số lá bài) không đè lên thanh thông báo. Phần nhô = 158px×scale (đỉnh khung + số lá ~10px) − 14.9% chiều cao bàn. */
    const sc=(+r.dataset.sc||1)*k, up=r.dataset.top==='1'?168*sc-(+r.dataset.yt||.149)*r.clientHeight:0, tb=r.parentNode;
    /* Đợt 7: trên điện thoại thanh thông báo nổi đè lên khoảng trời phía trên bàn. Chừa đủ chỗ cho cả thanh lẫn phần chùa nhô lên,
       để thanh hiện hay tắt thì bàn vẫn đứng im một chỗ. Đo phần chùa nhô thật trên màn hình. */
    let mt=Math.max(6,Math.ceil(up)+4); const bs=document.querySelector('#dd-nj .nj-bns');
    if(bs&&bs.offsetHeight===0){ const bh=parseFloat(getComputedStyle(bs).getPropertyValue('--bh'))||60, rt=r.getBoundingClientRect().top; let p=0;
      r.querySelectorAll('.nj-st>.nj-hf,.nj-st>em.hc').forEach(c=>{ const b=c.getBoundingClientRect(); if(!b.height) return; const t=rt-b.top; if(t>p&&t<r.clientHeight*.5) p=t; });
      mt=Math.max(mt,Math.ceil(p+bh+12)); }
    /* Cùng số người, cùng bề rộng thì khoảng chừa chỉ được tăng, không giảm (chùa đang rung khi bị đâm không làm bàn nhích) */
    const fk=n+'|'+w+'|'+(bs&&bs.offsetHeight===0?1:0); if(fitM.k===fk) mt=Math.max(mt,fitM.v); fitM={k:fk,v:mt};
    place3d(r); if(tb) tb.style.setProperty('margin-top',mt+'px','important'); fitLabels(r); clearTimeout(r.__ft2); r.__ft2=setTimeout(()=>fitLabels(r),320); }
  let fitM={k:'',v:0};
  /* Tên dài (người thật) trên màn hẹp: đo tên từng chùa, chỗ nào chạm tên / phi tiêu / mái chùa bên cạnh thì rút ngắn tên lại (hiện "…") cho vừa khoảng trống */
  function fitLabels(r){ const L=[...r.querySelectorAll('.nj-st>.lab>.nm')]; if(!L.length) return;
    /* Đo lại khi bàn đổi cỡ (ảnh bàn vừa tải xong, xoay máy, phông chữ tải xong), vì lần vẽ đầu bàn có thể chưa đủ cao */
    if(!r.__ro&&window.ResizeObserver){ let w0=-1,h0=-1; r.__ro=new ResizeObserver(()=>{ const w=r.clientWidth,h=r.clientHeight; if(w===w0&&h===h0) return; w0=w; h0=h; fitLabels(r); }); r.__ro.observe(r);
      if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>fitLabels(r));
      /* Chùa co giãn có hiệu ứng .2s: đo lại khi hiệu ứng xong, không đo lúc chùa đang to dở */
      r.addEventListener('transitionend',e=>{ if(e.target&&e.target.classList&&e.target.classList.contains('nj-st')){ clearTimeout(r.__ft); r.__ft=setTimeout(()=>fitLabels(r),30); } }); }
    L.forEach(m=>{ const b=m.querySelector('b'); if(b) b.style.maxWidth=''; });
    const box=(e,fx,fy)=>{ const q=e.getBoundingClientRect(), dx=q.width*(fx||0), dy=q.height*(fy||0); return {l:q.left+dx,r:q.right-dx,t:q.top+dy,b:q.bottom-dy}; };
    const ov=(a,c)=>{ const x=Math.min(a.r,c.r)-Math.max(a.l,c.l), y=Math.min(a.b,c.b)-Math.max(a.t,c.t); return x>1&&y>1?x:0; };
    const vis=e=>{ const c=getComputedStyle(e); return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&e.getClientRects().length; };
    const obs=[]; r.querySelectorAll('.nj-st').forEach(st=>{ st.querySelectorAll(':scope>.nj-hf').forEach(h=>{ if(vis(h)) obs.push({st,e:h,fx:.26,fy:.12}); }); st.querySelectorAll(':scope>em.hc,:scope>s').forEach(e=>{ if(vis(e)) obs.push({st,e}); }); });
    /* Chồng bỏ giữa bàn (máy xoay ngang, bàn thấp) cũng là chỗ tên không được chạm */
    r.querySelectorAll('.nj-pile,.nj-pile small').forEach(e=>{ if(vis(e)) obs.push({st:null,e}); });
    /* Đo đúng phần chữ tên (b) và phi tiêu (i.tk), không đo cả khung .nm vì khung này giãn rộng hơn chữ */
    const parts=m=>{ const a=[]; const b=m.querySelector('b'), t=m.querySelector('i.tk'); if(b&&b.offsetWidth) a.push(box(b)); if(t&&vis(t)) a.push(box(t,.12,.12)); return a; };
    for(let pass=0;pass<8;pass++){ let moved=false; const P=L.map(parts);
      L.forEach((m,i)=>{ const b=m.querySelector('b'); if(!b||!b.offsetWidth) return; const st=m.closest('.nj-st'), R=box(b); let need=0;
        /* Hai tên chạm nhau thì mỗi tên nhường một nửa; tên của bạn ("(bạn)") được giữ, tên kia nhường hết */
        const me=!!b.querySelector('.me');
        L.forEach((m2,j)=>{ if(j===i) return; const b2=m2.querySelector('b'), me2=!!(b2&&b2.querySelector('.me')); P[i].forEach(a=>P[j].forEach(q=>{ const o=ov(a,q); if(!o||me&&!me2) return; need=Math.max(need,me2?o:o/2+1); })); });
        obs.forEach(o=>{ if(o.st===st) return; const q=box(o.e,o.fx,o.fy); P[i].forEach(a=>{ const v=ov(a,q); need=Math.max(need,v); }); });
        if(need>1.5){ const sc=b.getBoundingClientRect().width/b.offsetWidth||1, cen=getComputedStyle(m.parentNode).alignItems==='center';
          const nw=Math.max(40,b.offsetWidth-(need+3)*(cen?2:1)/sc); if(nw<b.offsetWidth-.5){ b.style.maxWidth=nw.toFixed(1)+'px'; moved=true; } } });
      if(!moved) break; } }
  /* Đo tâm avatar (vòng tròn giữa thân chùa) của kẻ giết và nạn nhân, đặt kiếm và vệt máu đúng chỗ */
  /* Thanh báo pha: đặt đúng giữa bàn (khoảng trống có con hạc), không đè thanh tiêu đề */
  /* Thanh báo pha LÊN ĐẦU: đặt ngay dưới thanh tiêu đề (hoặc thanh tin mới), KHÔNG che giữa bàn chơi */
  function placeSplash(){ const p=document.querySelector('#dd-nj .nj-px'), r=document.querySelector('#dd-nj .nj-ring'); if(!p||!r) return;
    const cp=document.body.classList.contains('nj-cp');
    /* Điện thoại: thanh báo pha nằm gọn trong dải riêng giữa tin mới và bàn chơi (không che người chơi).
       Riêng bảng kết quả cuối vòng (.win) vẫn hiện to giữa màn hình. */
    if(cp&&!p.classList.contains('win')){ const band=document.querySelector('#dd-nj .nj-pxs'), bb=band&&band.getBoundingClientRect();
      if(bb&&bb.height>4){ p.style.width=Math.round(bb.width)+'px'; p.style.left=Math.round(bb.left+bb.width/2)+'px';
        p.style.top=Math.round(bb.top+bb.height/2)+'px'; return; } }
    p.style.width=cp?Math.round(Math.min(620,Math.max(220,r.getBoundingClientRect().width*.98)))+'px':'';
    const hd=document.querySelector('#dd-nj .dd-hd'), bns=document.querySelector('#dd-nj .nj-bns');
    let topEdge=8; const bb=bns&&bns.getBoundingClientRect();
    if(bb&&bb.height>0) topEdge=bb.bottom+6; else if(hd){ const hb=hd.getBoundingClientRect(); if(hb.height>0) topEdge=hb.bottom+6; }
    const ph=p.offsetHeight||90;
    /* Máy tính: canh thanh báo pha vào khoảng trống giữa thanh tiêu đề và người chơi trên cùng,
       để nó không đè lên tháp của ai. Không đủ chỗ thì giữ như cũ. */
    let cy=topEdge+ph/2;
    if(!cp){ /* bám ngay dưới thanh tiêu đề, rồi nhích lên nếu còn chạm tháp của người chơi trên cùng */
      const hb=hd?hd.getBoundingClientRect():null; const te=hb&&hb.height>0?hb.bottom+4:8;
      let hi=Infinity; document.querySelectorAll('#dd-nj .nj-st').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.height>0&&b.top<hi) hi=b.top; });
      cy=te+ph/2;
      if(hi<Infinity&&cy+ph/2>hi-6) cy=Math.max(ph/2+4,hi-6-ph/2); }
    p.style.top=Math.round(cy)+'px'; p.style.left=Math.round(innerWidth/2)+'px'; }
  function placeSwords(){ const r=document.querySelector('#dd-nj .nj-ring'); if(!r) return; const R=r.getBoundingClientRect(), f=(R.width/(r.offsetWidth||1))||1;
    const cen=i=>{ const a=r.querySelector('.nj-st[data-seat="'+i+'"] .av'); if(!a) return null; const b=a.getBoundingClientRect(); return [(b.left+b.width/2-R.left)/f,(b.top+b.height/2-R.top)/f]; };
    const k=+(getComputedStyle(r).getPropertyValue('--k'))||1, sc=(+r.dataset.sc||1), s=Math.max(.62,sc*k*1.05);
    r.querySelectorAll('.nj-sw').forEach(el=>{ const v=cen(+el.dataset.v); if(!v) return; const kk=+el.dataset.k, a=kk>=0?cen(kk):[r.offsetWidth/2,r.offsetHeight/2]; if(!a) return;
      const rot=Math.atan2(v[1]-a[1],v[0]-a[0])*180/Math.PI;
      el.style.setProperty('--sx',a[0].toFixed(1)+'px'); el.style.setProperty('--sy',a[1].toFixed(1)+'px'); el.style.setProperty('--ex',v[0].toFixed(1)+'px'); el.style.setProperty('--ey',v[1].toFixed(1)+'px');
      el.style.left=a[0].toFixed(1)+'px'; el.style.top=a[1].toFixed(1)+'px'; el.style.setProperty('--r',rot.toFixed(1)+'deg'); el.style.setProperty('--s',s.toFixed(3)); });
    const pl=r.querySelector('.nj-pile');
    r.querySelectorAll('.nj-tf').forEach(el=>{ const v=cen(+el.dataset.v); if(!v) return; let a=[r.offsetWidth/2,r.offsetHeight/2];
      /* Bay ra từ huy hiệu Nhà thắng trên thanh báo giữa màn hình; không có thanh báo thì từ chồng bài giữa bàn */
      const src=document.querySelector('#dd-nj .nj-px .tx>em')||pl;
      if(src){ const b=src.getBoundingClientRect(); if(b.width) a=[(b.left+b.width/2-R.left)/f,(b.top+b.height/2-R.top)/f]; }
      const ex=v[0]+34*s, ey=v[1]-26*s;
      el.style.setProperty('--sx',a[0].toFixed(1)+'px'); el.style.setProperty('--sy',a[1].toFixed(1)+'px');
      el.style.setProperty('--ex',ex.toFixed(1)+'px'); el.style.setProperty('--ey',ey.toFixed(1)+'px');
      el.style.left=ex.toFixed(1)+'px'; el.style.top=ey.toFixed(1)+'px'; el.style.setProperty('--s',s.toFixed(3)); });
    r.querySelectorAll('.nj-bl,.nj-ht,.nj-ou,.nj-mr,.nj-dt').forEach(el=>{ const v=cen(+el.dataset.v); if(!v) return; el.style.left=v[0].toFixed(1)+'px'; el.style.top=v[1].toFixed(1)+'px'; el.style.setProperty('--s',s.toFixed(3)); }); }
  /* Điện thoại cầm dọc: bàn dọc. Xoay máy thì vẽ lại theo bàn mới */
  const PQ=window.matchMedia?matchMedia('(max-width:700px) and (orientation:portrait)'):null;
  function isPort(){ return !!(PQ&&PQ.matches); }
  /* Bố cục gọn cho điện thoại (dọc và ngang): mọi thứ trong một màn hình, không phải vuốt. CSS ở compact.css */
  const LQ=window.matchMedia?matchMedia('(max-height:520px) and (orientation:landscape) and (max-width:1000px)'):null;
  function setCP(){ const b=document.body, p=isPort(), l=!p&&!!(LQ&&LQ.matches), c=p||l; b.classList.toggle('nj-cp',c); b.classList.toggle('nj-cpp',p); b.classList.toggle('nj-cpl',l);
    if(c){ const tp=document.querySelector('.tb-top'), nj=document.getElementById('dd-nj'); if(tp&&nj) nj.style.setProperty('--njtop',Math.round(tp.getBoundingClientRect().bottom)+'px'); }
    return c; }
  /* Đo chỗ trống dành cho bàn rồi đặt cỡ bàn vừa khít: tính cả phần chùa, số lá bài và tên nhô ra ngoài mép bàn */
  function place3d(r){ const mk=r.querySelectorAll('.nj-3d .mk'); if(!mk.length) return; const R=r.getBoundingClientRect(), f=(R.width/(r.offsetWidth||1))||1, cs=getComputedStyle(r);
    const k=+cs.getPropertyValue('--k')||1, ik=+cs.getPropertyValue('--ik')||1, sc0=+r.dataset.sc||1;
    /* không còn dải viền hẹp nên chùa được to hơn: máy tính ×1.4, điện thoại ngang ×1.1, dọc ×1.12 */ const B=r.dataset.port==='1'?1.12:document.body.classList.contains('nj-cp')?1.1:1.4;
    mk.forEach(m=>{ const st=r.querySelector('.nj-st[data-seat="'+m.dataset.m+'"]'); if(!st) return; const b=m.getBoundingClientRect(); if(!b.width) return;
      const d=Math.max(.45,Math.min(1.1,b.width/(100*f))), cx=((b.left+b.right)/2-R.left)/f, cy=((b.top+b.bottom)/2-R.top)/f, s=sc0*k*d*B;
      /* chân chùa (đáy khung 180px, tâm co giãn ở 97px) đứng đúng điểm mốc */
      st.style.left=cx.toFixed(1)+'px'; st.style.top=(cy-83*s+11).toFixed(1)+'px'; st.style.setProperty('--sc',(sc0*d*B).toFixed(3)); st.style.setProperty('--ik',(ik/(B*Math.pow(d,.6))).toFixed(3)); st.style.zIndex=String(3+Math.round(cy/8)); }); }
  function fitCompact(r){ const tb=r.parentNode, n=+r.dataset.n||6, sc0=+r.dataset.sc||1, port=r.dataset.port==='1', ar=port?1/1.18:1344/756;
    tb.style.setProperty('margin-top','0px','important'); const cw=tb.clientWidth, ch=tb.clientHeight; if(cw<50||ch<50) return;
    const km=port?(n<=4?.8:n<=6?.9:n<=8?.82:.76):(n<=4?.63:n<=6?.74:n<=8?.66:.6), ref=port?414:541;
    let w=Math.min(cw,ch*ar), eT=0,eB=0,eL=0,eR=0;
    for(let it=0;it<4;it++){ r.style.width=w.toFixed(1)+'px'; const f=Math.min(1.25,w/ref), k=km*f; r.style.setProperty('--k',k.toFixed(3));
      r.style.setProperty('--ik',(Math.max(.62,Math.min(.9,.8*f))/(sc0*k)).toFixed(3)); place3d(r);
      const R=r.getBoundingClientRect(); eT=eB=eL=eR=0;
      r.querySelectorAll('.nj-st>.nj-hf,.nj-st>em.hc,.nj-st>.lab>*').forEach(c=>{ const b=c.getBoundingClientRect(); if(!b.height||!b.width) return; const o=+getComputedStyle(c).opacity; if(o<.05) return;
        eT=Math.max(eT,R.top-b.top); eB=Math.max(eB,b.bottom-R.bottom); eL=Math.max(eL,R.left-b.left); eR=Math.max(eR,b.right-R.right); });
      const nw=Math.max(140,Math.min(cw-eL-eR,(ch-eT-eB)*ar)); if(Math.abs(nw-w)<1.5){ w=Math.min(w,nw); break; } w=nw; }
    r.style.width=w.toFixed(1)+'px'; place3d(r); /* Cầm dọc: bàn bám mép trên, khay bên dưới cao thấp thế nào bàn cũng đứng yên */ r.style.marginTop=(port?eT:eT-eB).toFixed(1)+'px'; r.style.marginLeft=(eL-eR).toFixed(1)+'px'; }
  if(!window.__njFit){ window.__njFit=1; window.addEventListener('resize',()=>{ fitSeats(); placeSwords(); });
    const rr=()=>{ const S2=window.__AS; if(S2&&curApi) render(S2,curApi.me(),curApi); };
    if(PQ&&PQ.addEventListener) PQ.addEventListener('change',rr); if(LQ&&LQ.addEventListener) LQ.addEventListener('change',rr); }
  function tickView(S){ DD.tickView(curApi);
    /* đếm ngược thời gian xem bài (Điệp Viên, Pháp Sư) */
    const b=document.querySelector('[data-pk]'); if(b&&S&&S.deadline&&curApi){ const ms=Math.max(0,S.deadline-curApi.now()), tot=Math.max(1,S.deadline-S.turnAt); b.textContent=Math.ceil(ms/1000)+'s'; const r=document.querySelector('[data-pkbar]'); if(r) r.style.width=(100*ms/tot)+'%'; } }
  function onClick(e){ const api=curApi, S=window.__AS; if(!S) return; const ME=api.me(), rt=document.getElementById('dd-nj'); if(rt&&!e.target.closest('.nj-lgs')){ const mb=e.target.closest('[data-more]'); if(mb){ rt.classList.toggle('nj-more'); return; } rt.classList.remove('nj-more'); }
    const el=e.target.closest('[data-chat],[data-mic],[data-spk],[data-again],[data-close],[data-house],[data-p],[data-go],[data-pick],[data-play],[data-yn],[data-card],[data-take],[data-look],[data-swapt],[data-react],[data-mind]'); if(!el) return; const D=el.dataset;
    if(DD.dockClick(D,api,null)) return;
    if('again' in D){ api.rematch(); return; }
    if('close' in D){ if(e.target.closest('.in')&&!e.target.closest('button')) return; showHouse=false; render(S,ME,api); return; }
    if('house' in D){ showHouse=true; render(S,ME,api); return; }
    const T=tgt(S,ME);
    if('p' in D){ if(!T) return; const i=+D.p, k=sel.indexOf(i); if(k>=0) sel.splice(k,1); else { if(T.m===1) sel=[i]; else if(sel.length<T.m) sel.push(i); else sel=[sel[1],i]; } DD.sfx.pick(); render(S,ME,api); return; }
    if('pick' in D){ api.act({t:'pick',i:+D.pick}); return; }
    if('play' in D){ const i=+D.play, k=pickC.indexOf(i); if(k>=0) pickC.splice(k,1); else pickC.push(i); render(S,ME,api); return; }
    if('react' in D){ api.act({t:'react',c:D.react||null}); return; }
    if('mind' in D){ api.act({t:'mind',ok:D.mind==='1'}); return; }
    if('card' in D){ api.act({t:'card',i:+D.card}); return; }
    if('take' in D){ api.act({t:'take',i:+D.take}); return; }
    if('look' in D){ const v=D.look; if(v==='house') api.act({t:'look',what:'house'}); else api.act({t:'look',what:'token',i:+v.slice(2)}); return; }
    if('swapt' in D){ api.act({t:'swap',mine:+D.swapt}); return; }
    if('yn' in D){ const [a,v]=D.yn.split(':'), ok=v==='1'; api.act({t:a==='kill'?'kill':a==='swap'?'swap':a==='use'?'use':'rev',ok}); return; }
    if('go' in D){ const g=D.go;
      if(g==='ok'){ api.act({t:'ok'}); return; }
      if(g==='keep'){ api.act({t:'plays',cs:[]}); pickC=[]; return; }
      if(g==='plays'){ const p=NJ.PH[S.ph], mine=S.hand[ME].filter(c=>NJ.kind(c)===p); api.act({t:'plays',cs:pickC.map(i=>mine[i])}); pickC=[]; return; }
      if(g==='skip'){ api.act({t:'skip'}); return; }
      if(g==='tgt'){ if(sel.length!==1) return; api.act({t:'tgt',to:sel[0]}); sel=[]; return; }
      if(g==='tgt2'){ if(sel.length!==2) return; api.act({t:'tgt2',a:sel[0],b:sel[1]}); sel=[]; } } }
  return {render,tickView};
})();

/* ========== GIỌNG QUẢN TRÒ TRÒ NINJA (file người thật ở assets/sfx/voice/) ==========
   Vào vòng mới (draft) → "Vòng mới…"; vào đêm → "Màn đêm buông…"; lật nhà → "Lật mặt…". */
(function(){
  if(typeof NJUI==='undefined'||!NJUI.render) return;
  var vbase='../../assets/sfx/voice/';
  var MAP={draft1:'nj-draft', draft2:'nj-draft2', night:'nj-night', reveal:'nj-reveal', between:'nj-between'};
  var PH=['spy','mys','trk','bas','shi'];
  var PHMAP={spy:'nj-ph-spy',mys:'nj-ph-mys',trk:'nj-ph-trk',bas:'nj-ph-bas',shi:'nj-ph-shi'};
  var ALL=['nj-draft','nj-draft2','nj-night','nj-reveal','nj-between','nj-ph-spy','nj-ph-mys','nj-ph-trk','nj-ph-bas','nj-ph-shi'];
  var buf={}, tried={}, cur=null, loaded=false;
  function load(n){ if(buf[n]||tried[n]||typeof SFX==='undefined'||!SFX.ctx) return; tried[n]=1;
    fetch(vbase+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
  function loadAll(){ if(loaded||typeof SFX==='undefined'||!SFX.ctx) return; loaded=true; ALL.forEach(load); }
  function speak(n){ if(typeof SFX==='undefined'||!SFX.ok||!SFX.ok()) return; load(n); var d=buf[n]; if(!d) return;
    if(cur){ try{cur.stop();}catch(e){} cur=null; }
    var c=SFX.ctx, s=c.createBufferSource(), g=c.createGain(); s.buffer=d; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); cur=s; }
  document.addEventListener('pointerdown',function(){ if(SFX&&SFX.init)SFX.init(); setTimeout(loadAll,80); },{once:true});
  var started=false, lastStage='', lastPh=-1;
  function watch(S){ if(!S) return; loadAll();
    var ready=(typeof SFX!=='undefined'&&SFX.ok&&SFX.ok());
    if(!started){ started=true; lastStage=S.stage; lastPh=(S.stage==='night'&&typeof S.ph==='number')?S.ph:-1; return; }
    if(S.stage!==lastStage){ if(ready&&MAP[S.stage]) speak(MAP[S.stage]); lastStage=S.stage; lastPh=-1; }
    if(S.stage==='night'&&typeof S.ph==='number'&&S.ph!==lastPh){
      var p=PH[S.ph];
      if(ready&&p&&PHMAP[p]){ var d=(lastPh<0?1800:0); (function(f){ setTimeout(function(){ speak(f); }, d); })(PHMAP[p]); }
      lastPh=S.ph; } }
  var r=NJUI.render;
  NJUI.render=function(S,ME,api){ try{ watch(S); }catch(e){} return r.apply(this,arguments); };
})();
