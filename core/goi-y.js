/* core/goi-y.js — GỢI Ý TRÒ CHƠI: mỗi giờ một trò, mỗi ngày một "Trò hôm nay". Hiện ở thẻ ngoài trang chủ (#gyCard) và trong chuông.
   - Tự đổi theo giờ Việt Nam, không cần máy chủ, không cần ai đăng. Ai mở web cùng giờ cũng thấy cùng một trò.
   - Đi hết cả danh sách rồi mới lặp lại; mỗi vòng dùng câu khác. Thêm trò / sửa câu: sửa bảng DS (mỗi câu tối đa 80 chữ cái, chỉ viết điều có thật).
   - Trò đang thử nghiệm (core/beta.js) tự được bỏ qua.
   account.js gọi: PBG_GOIY.unread() .html() .seen() .clear() */
(function(){
  if(window.PBG_GOIY) return;
  const ROOT=((document.currentScript&&document.currentScript.src)||'').replace(/core\/goi-y\.js.*$/,'');
  const DS={
   'da-quy':['Thương Nhân Đá Quý','Gom đá, mua mỏ, mời quý tộc. Ai chạm 15 điểm trước?','Đối thủ sắp mua thẻ đẹp? Giữ chỗ trước một bước!','Chỉ cần 2 người là chơi được, ván nào cũng khác'],
   'duong-ray-chau-au':['Đường Ray Châu Âu','Gom toa tàu, nối liền các thành phố châu Âu','Tuyến đường ngon chỉ có một, chần chừ là mất!','Rủ 2–5 người đi một vòng châu Âu bằng tàu hỏa'],
   'duong-ray-bac-my':['Đường Ray Bắc Mỹ','Từ Vancouver tới La Habana, bạn nối được mấy tuyến?','Vượt dãy Rocky, chiếm tuyến đường dài nhất','Bản đồ rộng, vé dài, điểm lớn'],
   'dao-khai-hoang':['Đảo Khai Hoang','Đổ xúc xắc, gom gỗ gạch, dựng làng đầu tiên','Đổi cừu lấy lúa không? Khéo trao đổi là thắng','Mở đường, xây thành phố, chiếm cả hòn đảo'],
   'bang':['Miền Viễn Tây','Cảnh sát trưởng hay Thổ phỉ? Rút súng đi!','Ai là Kẻ phản bội trong bàn? Vai nào cũng bí mật','16 nhân vật, mỗi người một chiêu riêng'],
   'rung-tranh-ba':['Rừng Tranh Bá','Mèo, Chim, Liên Minh, Lang Thang: bạn chọn phe nào?','Bốn phe, bốn cách chơi, ai chạm 30 điểm trước?','Xây xưởng, nổi dậy, chiếm rừng. Rủ 2–4 người vào phòng'],
   'co-tuong':['Cờ Tướng','Một ván cờ tướng cho tỉnh người nào','Đấu máy 3 mức: dễ, vừa, khó. Bạn thắng tới mức nào?','Rủ một người bạn vào phòng, phân cao thấp'],
   'co-vay':['Cờ Vây','Mới chơi? Bắt đầu từ bàn 9×9 cho nhanh','Đặt quân, vây đất, luật ít mà sâu','Bàn 19×19 đang chờ người đủ kiên nhẫn'],
   'chess-3d':['Cờ Vua 3D','Xoay góc nhìn, chiếu hết trên bàn cờ 3D','Quân cờ đổ bóng như thật, vào ngắm thử một ván','Đấu máy khó xem trụ được bao nhiêu nước'],
   'chess':['Cờ Vua Pha Lê','Bộ quân pha lê, luật cờ vua đầy đủ','Khai cuộc yêu thích của bạn là gì? Thử ngay','Đấu máy 3 mức hoặc mời bạn vào phòng'],
   'tien-len':['Tú Lơ Khơ','Chặt heo bằng tứ quý, đã tay hết nấc!','Cầm đôi thông mà chưa đánh thì phí quá','Tiến Lên miền Nam, vào là chơi được luôn'],
   'poker':['Poker Texas Hold\'em','2 lá tẩy, 5 lá chung. Bạn theo hay bỏ?','Mặt lạnh lên, bài xấu vẫn thắng được','4 vòng tố, ván nào cũng hồi hộp'],
   'side-effects':['Phòng Khám Tâm Trí','Chữa cho mình, tặng tác dụng phụ cho bạn bè','Chữa hết rối loạn trước là thắng','Trò bài lạ, càng chơi xấu nhau càng vui'],
   'bon-mau':['Uno','Còn 1 lá mà quên hô là toang!','Tung +4 vào mặt đứa bạn thân xem sao','Tối đa 8 người, càng đông càng loạn'],
   'meo-no':['Mèo Nổ','Rút lá tiếp theo… có phải bom không?','Còn thẻ Gỡ Bom thì còn cười được','Đẩy lượt cho người khác, để họ ăn bom'],
   'the-gang':['Băng Cướp','Cả bàn cùng một phe: mở đủ 3 két là thắng','Không được nói bài, chỉ được xếp chip. Hiểu nhau không?','Trò hợp tác, không ai phải thua một mình'],
   'van-dong-vien':['Vận Động Viên Phép Thuật','36 nhân vật, mỗi người một chiêu quái đản','Quả Chuối làm cả sân trượt chân, bạn né được không?','Đổ xúc xắc là chạy, luật học trong một phút'],
   'gach-bong':['Nghệ Nhân Gạch Bông','Lấy đúng số gạch cho đầy hàng, dư một viên là vỡ','Lát được cả cột dọc không? Thưởng 7 điểm','Luật dễ nhớ, càng chơi càng nhiều nước hay'],
   'va-chan':['Tiệm Vá Chăn','Khâu kín ô 7×7 trước là được thêm 7 điểm','Đi chậm một bước, mua thêm được một mảnh','Trò hai người, tính toán mà vẫn thư giãn'],
   'chan-meo':['Chăn Ấm Mèo Ngoan','Ghép đúng hoa văn là mèo tới nằm trên chăn','Một mảnh vải mà vừa được mèo vừa được cúc','Mười chú mèo, mỗi ván gặp ba con khác nhau'],
   'den-long':['Đêm Hội Đèn Lồng','Đoán trúng lá người khác là họ tắt đèn ngay','Giữ kín Thỏ Ngọc tới cuối vòng được không?','Mỗi vòng chỉ một hai phút, luật dễ nhớ'],
   'lat-7':['Liều Hay Dừng','Rút thêm một lá nữa thôi… hay dừng?','Đủ 7 số khác nhau: thưởng ngay 15 điểm','Luật học trong 1 phút, tham là bùng!'],
   'ganh-xiec':['Gánh Xiếc','Không được xếp lại bài trên tay, khó mà vui','Lật ngược cả tay bài, thế cờ đổi luôn','Đánh hay nhặt? Một quyết định đổi cả ván'],
   'duong-mon':['Thiên Nhiên Gọi Mời','Leo núi qua 3 mùa, ngắm 63 danh thắng Việt Nam','Chơi một mình cũng được, thư giãn lắm','Danh thắng tỉnh mình có trong game đấy, tìm thử xem'],
   'tiec-sushi':['Tiệc Sushi Chuyền Tay','Chọn 1 lá rồi chuyền bài, ngon là phải nhanh tay','Gom đủ bộ sashimi trước khi bị giành mất','Mọi người chọn cùng lúc, không phải chờ lượt'],
   'bien-muoi':['Vịnh Gom Sò','Hô DỪNG hay liều hô CƠ HỘI CUỐI?','Gom sò, đánh cặp, hô đúng lúc là thắng','Trò bài biển nhẹ nhàng cho 2–4 người'],
   'phom':['Phỏm','Ù một ván cho vui cả ngày nào','Đánh lá này có bị ăn không ta?','Xếp phỏm khéo, về nhất ít điểm'],
   'bau-cua':['Bầu Cua Tôm Cá','Bầu, cua, tôm, cá, gà, nai: chọn con nào?','Lắc bát mở thưởng như ngày Tết','Đông người lắc chung mới vui'],
   'xi-dach':['Xì Dách','Rút thêm hay dằn? 21 điểm đang chờ','Có ai ra ngũ linh ván này không?','Ván nhanh, vào là chơi ngay'],
   'ba-cay':['Ba Cây','3 lá, so nút, xong trong tích tắc','Ba tiên về tay ai ván này?','Bàn tối đa 8 người, chơi nhanh gọn'],
   'avalon':['Hiệp Sĩ Bàn Tròn','Merlin biết hết nhưng không được để lộ','Ai đang phá nhiệm vụ? Nhìn kỹ bạn bè mình đi','Nhóm 5–10 người thì vào ngay trò này'],
   'nha-doc-tai':['Bí Mật Của Nhà Độc Tài','Tin ai làm Thủ Tướng đây? Chọn nhầm là thua','Nhà Độc Tài đang ngồi trong bàn, tìm đi','Tối nay tụ 5–10 người, cãi nhau cho vui'],
   'dem-ninja':['Trăng Máu','Hạc hay Sen? Đừng tin ai cả','Dò phe, hạ kẻ địch trong đêm','4–11 người, đánh nhanh, lật kèo nhanh'],
   'ma-soi':['Ma Sói','Đêm xuống rồi… ai là Sói?','Có quản trò tự động, đủ người là chơi luôn','Tiên Tri, Phù Thủy hay Dân Làng? Vào bốc vai đi'],
   'thuyen-truong':['Hải Tặc Săn Vàng','Lật thẻ hay giữ? Mặt sau có thể đẹp hơn','Gom xu, tìm Bản Đồ Kho Báu trước cả bọn','Xong 4 cột là chốt vòng cuối, nhanh lên!'],
   'tlmb':['Tiến Lên Miền Bắc','Chặn bài phải đồng chất, khó hơn miền Nam nhé','Không được về bằng quân 2, tính kỹ vào','Dân miền Bắc vào đây làm một ván'],
   'sam-loc':['Sâm Lốc','Báo Sâm không? Ăn cả làng hoặc đền cả làng','Tứ quý chặt 2, nghe thôi đã sướng','Mỗi người 10 lá, ván nhanh mà gay cấn'],
   'bai-tan':['Bài Tấn','Ai còn bài cuối cùng là người thua','Giữ chất chủ tới phút chót nhé','Tấn công dồn dập, xem ai đỡ nổi'],
   'mau-binh':['Mậu Binh','13 lá, 3 chi. Bạn xếp kiểu nào?','Sập hầm là nhân đôi, xếp cẩn thận','So từng chi với cả bàn, hồi hộp từng lá'],
   'lieng':['Liêng','Tố láo hay úp bài? Ba lá là đủ căng','Cầm Sáp mà mặt vẫn phải tỉnh','Một vòng tố, ai gan hơn thì thắng'],
   'xi-to':['Xì Tố','Bốn lá ngửa, một lá tẩy. Đoán được không?','Lá tẩy của đối thủ là gì? Nhìn cách họ tố','Bốn vòng tố, càng về sau càng căng'],
   'cat-te':['Cát Tê','Thắng 1 trong 4 vòng đầu mới được sống tiếp','Vòng cuối mới biết ai cười','Sáu lá, sáu vòng, giữ bài to tới khi nào?'],
   'o-an-quan':['Ô Ăn Quan','Rải sỏi, ăn dân, ăn quan như hồi nhỏ','Tính trước mấy bước để ăn liền hai ô?','Trò tuổi thơ, 2 người là đủ'],
   'ca-ngua':['Cờ Cá Ngựa','Đá ngựa đối thủ về chuồng, hả hê lắm','Đưa đủ 4 ngựa về đích trước cả nhà','Tung xúc xắc đi, ngựa đang chờ ra quân'],
   'co-ganh':['Cờ Gánh','Gánh hai quân một lúc, cờ dân gian xứ Quảng','Quân bị bắt là đổi màu, thế cờ lật liên tục','Đã chơi cờ gánh bao giờ chưa? Thử một ván'],
   'lo-to':['Lô Tô','Dò vé đi, đủ 5 số một hàng thì hô Kinh!','Không cần tính toán, cứ nghe gọi số là vui','Mở web là có không khí hội chợ'],
   'xoc-dia':['Xóc Đĩa','Chẵn hay Lẻ? Bốn đồng xu trong bát','Chơi vui bằng phỉnh ảo, không dính tiền thật','Đoán đúng mấy lần liền? Vào thử xem'],
   'co-ty-phu':['Cờ Tỷ Phú','Mua đất, xây khách sạn, chờ bạn bè ghé vào','Hôm nay ai phá sản trước?','Chọn nhân vật 3D rồi tung xúc xắc thôi']};
  /* trò vừa bị khóa thử nghiệm thì tự nghỉ, mở khóa lại thì tự quay về, khỏi phải xóa câu */
  try{ PBG_BETA.games.forEach(id=>{ delete DS[id]; }); }catch(e){}
  const ID=Object.keys(DS), N=ID.length, GIO=36e5, NGAY=864e5, VN=7*GIO;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ls={ get(k){ try{ return +localStorage.getItem(k)||0; }catch(e){ return 0; } }, set(k,v){ try{ localStorage.setItem(k,String(v)); }catch(e){} } };

  /* thứ tự xáo cố định theo từng vòng: cùng vòng thì máy nào cũng ra cùng thứ tự */
  const nho={};
  function xao(v){ if(nho[v]) return nho[v]; let h=(v*2654435761+97)>>>0; const r=()=>{ h=(h+0x6D2B79F5)>>>0; let t=Math.imul(h^h>>>15,1|h); t=t+Math.imul(t^t>>>7,61|t)^t; return (t^t>>>14)>>>0; };
    const a=ID.slice(); for(let i=N-1;i>0;i--){ const j=r()%(i+1); [a[i],a[j]]=[a[j],a[i]]; } return nho[v]=a; }
  /* vòng mới: chỗ thứ q chỉ nhận trò đã nghỉ đủ CACH giờ kể từ vòng trước, nên một trò phải ít nhất CACH giờ sau mới gặp lại, dù danh sách có mấy trò */
  const xep={}, V0=Math.floor(Math.floor((Date.UTC(2026,11,1)+VN)/GIO)/N), CACH=Math.min(24,N-1);
  function vong(v){ if(v<=V0) return xao(v); for(let i=V0+1;i<=v;i++) if(!xep[i]){ const vt={}; (xep[i-1]||xao(i-1)).forEach((g,p)=>vt[g]=p); const con=xao(i).slice(), ra=[]; for(let q=0;q<N;q++) ra.push(con.splice(con.findIndex(g=>vt[g]<=q+N-CACH),1)[0]); xep[i]=ra; } return xep[v]; }
  function luc(H){ const v=Math.floor(H/N), g=vong(v)[H-v*N]; return {g,cau:DS[g][1+(v%3+3)%3],at:H*GIO-VN,gio:H%24,k:'gio'}; }
  const gioNay=t=>Math.floor(((t||Date.now())+VN)/GIO);
  function hien(t){ return luc(gioNay(t)); }
  function homNay(t){ const D=Math.floor(((t||Date.now())+VN)/NGAY), v=Math.floor(D/N), ds=xao(100003+v); const tr=[0,1,2].map(i=>luc(gioNay(t)-i).g); let i=D-v*N; while(tr.includes(ds[i%N])) i++; const g=ds[i%N]; return {g,cau:DS[g][1+(D%3)],at:D*NGAY-VN,k:'ngay'}; }

  /* ---------- trong chuông ---------- */
  function list(){ const H=gioNay(), c=ls.get('pbg-gy-clr'); return [luc(H),luc(H-1),luc(H-2),homNay()].filter(x=>x.at>c); }
  /* số trên chuông: chỉ tính trò của giờ này và trò hôm nay, vắng mấy ngày cũng không dồn thành số lớn */
  function unread(){ const s=ls.get('pbg-gy-seen'); return [hien(),homNay()].filter(x=>x.at>Math.max(s,ls.get('pbg-gy-clr'))).length; }
  const link=g=>ROOT+'games/'+g+'/';
  const nhan=x=>x.k==='ngay'?'Trò hôm nay':'Gợi ý lúc '+x.gio+' giờ';
  function html(){ const l=list(); if(!l.length) return ''; const s=ls.get('pbg-gy-seen');
    return '<div class="nsec">Mỗi giờ một trò</div>'+l.map(x=>`<a class="ni gy${x.at>s?' new':''}" href="${esc(link(x.g))}"><img class="nth" src="${esc(link(x.g)+'assets/thumb.jpg')}" alt="" width="44" height="44" decoding="async"><div class="nt"><b>${esc(DS[x.g][0])}</b><span class="nm">${esc(x.cau)}</span><small><i>${nhan(x)}</i></small></div><span class="pbg-b g">Chơi</span></a>`).join(''); }
  const moc=k=>ls.set(k,Math.max(hien().at,homNay().at));

  /* ---------- thẻ ngoài trang chủ: cỡ cố định, sang giờ mới chỉ thay ảnh và chữ ---------- */
  let cu=0;
  function the(){ const c=document.getElementById('gyCard'); if(!c) return; const x=hien(); if(+c.dataset.at===x.at) return; c.dataset.at=x.at; c.dataset.g=x.g; c.href=link(x.g);
    c.querySelector('img').src=link(x.g)+'assets/thumb.jpg'; c.querySelector('small').textContent=nhan(x); c.querySelector('b').textContent=DS[x.g][0]; c.querySelector('span span').textContent=x.cau; }
  function nhip(){ const x=hien(), P=window.PBG; if(x.at===cu) return; const dau=!cu; cu=x.at; the(); if(dau) return; if(!P) return;
    try{ (P.notesRedraw||P.bellUpd||(()=>{}))(); }catch(e){}
    /* đang mở trang chủ lúc sang giờ mới: thẻ còn trong màn hình thì thẻ tự đổi là đủ; đã cuộn qua thì báo một dòng ngắn, một lần */
    if(document.hidden||!document.getElementById('gyCard')||!P.toast||document.querySelector('#pbg-notes.open,#pj-ov.open,#sk-ov.open,#pbg-login.open,#pbg-dr.open')) return;
    const o=document.getElementById('gyCard').getBoundingClientRect(); if(o.bottom>0&&o.top<innerHeight) return;
    P.toast('<span>'+x.gio+' giờ: <b>'+esc(DS[x.g][0])+'</b></span>',5000,[{t:'Chơi',cls:'g',f:()=>{ location.href=link(x.g); }}]); }
  window.PBG_GOIY={ list, unread, html, seen:()=>moc('pbg-gy-seen'), clear:()=>{ moc('pbg-gy-seen'); moc('pbg-gy-clr'); }, _luc:luc, _gio:gioNay, _homNay:homNay, _nhip:nhip, DS };
  nhip(); setInterval(nhip,15000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) nhip(); });
})();
