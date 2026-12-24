/* 1 Ván Board Game — danh tính người chơi máy DÙNG CHUNG cho mọi game (window.PBGbot).
   - 12 cung hoàng đạo, mỗi cung MỘT avatar cố định (core/img/zodiac/<id>.webp, nền trong suốt).
   - Tên máy không có chữ "Máy"; phân biệt với người thật bằng chữ "(bot)" nhỏ cạnh tên.
   - Avatar suy ra từ TÊN ghế máy (S.seats[i].name) nên tự giữ nguyên suốt trận, khi chuyển lượt,
     khi kết nối lại hay chuyển chủ phòng — không cần thêm dữ liệu vào trạng thái ván.
   - Không đụng tới avatar tài khoản, huy hiệu Rank, độ khó hay luật chơi. */
(function(){
  'use strict';
  if(window.PBGbot) return;
  const Z=[['bach-duong','Bạch Dương'],['kim-nguu','Kim Ngưu'],['song-tu','Song Tử'],['cu-giai','Cự Giải'],
           ['su-tu','Sư Tử'],['xu-nu','Xử Nữ'],['thien-binh','Thiên Bình'],['bo-cap','Bọ Cạp'],
           ['nhan-ma','Nhân Mã'],['ma-ket','Ma Kết'],['bao-binh','Bảo Bình'],['song-ngu','Song Ngư']];
  const VER=1;
  const cur=document.currentScript&&document.currentScript.src;
  const BASE=(cur?cur.replace(/[^/]*(\?.*)?$/,''):'../../core/')+'img/zodiac/';
  const ID={}; Z.forEach(([id,n])=>{ ID[n]=id; });
  const NAMES=Z.map(z=>z[1]);
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* tên gốc: "Sư Tử 2" (phòng trên 12 máy) vẫn dùng avatar Sư Tử */
  const base=n=>String(n||'').replace(/\s+\d+$/,'');
  const idOf=n=>ID[base(n)]||null;
  const urlOf=n=>{ const id=idOf(n); return id?BASE+id+'.webp?v='+VER:null; };

  /* tải trước + giải mã sẵn cả 12 ảnh (≈130KB) để đổi lượt / vẽ lại bàn không bao giờ nhấp nháy */
  const KEEP=[];
  function preload(){ if(KEEP.length) return; Z.forEach(([id])=>{ const im=new Image(); im.decoding='sync'; im.src=BASE+id+'.webp?v='+VER; if(im.decode) im.decode().catch(()=>{}); KEEP.push(im); }); }

  /* thứ tự ngẫu nhiên của 12 cung cho MỘT phòng/ván: máy thứ i lấy cung thứ i → không trùng nhau khi đủ avatar */
  function shuffle(){ const a=NAMES.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  /* tên máy thứ i theo thứ tự ord; quá 12 máy thì quay vòng kèm số ("Sư Tử 2") */
  function nameAt(ord,i){ const o=valid(ord)?ord:NAMES, n=o[i%o.length], k=Math.floor(i/o.length); return k?n+' '+(k+1):n; }
  function valid(o){ return Array.isArray(o)&&o.length===NAMES.length&&o.every(n=>ID[n])&&new Set(o).size===NAMES.length; }

  function css(){ if(document.getElementById('pbg-zav-css')) return; const st=document.createElement('style'); st.id='pbg-zav-css';
    st.textContent=
      '.zav{position:relative;background:none!important;padding:0!important;overflow:visible!important;box-sizing:border-box}'+
      '.zav>img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;pointer-events:none;user-select:none;-webkit-user-drag:none}'+
      'img.zav{object-fit:cover;border-radius:50%;background:none!important}'+
      '.pcs{display:inline-flex;vertical-align:middle;margin-right:5px;line-height:0}.pcs.s .zav{width:18px;height:18px;min-width:18px;flex:none;display:inline-flex}.pcs.m .zav{width:26px;height:26px;min-width:26px;flex:none;display:inline-flex}'+
      'img.zin{display:inline-block;width:1.35em;height:1.35em;min-width:1.35em;flex:none;margin:0 .35em 0 0;vertical-align:-.32em;border:0;box-shadow:none;padding:0}'+
      /* nhãn "(bot)" nhỏ đứng cạnh tên, giống "(bạn)" của người chơi */
      /* thẻ tên bàn oval hẹp (điện thoại): cho "(bot)" tự xuống dòng thay vì cắt mất tên */
      '.ov-n:has(.zbot){white-space:normal;overflow:visible;text-overflow:clip}'+
      '.ov-n:has(.zbot) .zbot{display:inline-block;font-size:.72em;line-height:1.1}'+
      '.zbot{display:inline-block;flex:none;margin-left:4px;font:inherit;font-size:.78em;font-weight:400;font-style:normal;letter-spacing:0;text-transform:none;vertical-align:baseline;opacity:.62;color:inherit;white-space:nowrap}'+
    (document.head||document.documentElement).appendChild(st); }

  /* <img> trần (tự đặt class/kích thước) */
  function img(name,cls){ const u=urlOf(name); return u?'<img'+(cls?' class="'+E(cls)+'"':'')+' src="'+E(u)+'" alt="" width="160" height="160" decoding="sync" draggable="false">':''; }
  /* khối avatar chuẩn: <span class="av zav">…</span>, vừa mọi khung .av sẵn có của từng game.
     o.cls: class thêm; o.over: HTML chồng thêm (o.nt giữ lại cho tương thích, không còn tác dụng) */
  function av(name,o){ o=o||{}; const u=urlOf(name); if(!u) return '';
    return '<span class="av zav'+(o.nt?' nt':'')+(o.cls?' '+E(o.cls):'')+'" title="'+E(name)+' (bot)"><img src="'+E(u)+'" alt="" decoding="sync" draggable="false">'+(o.over||'')+'</span>'; }
  const TAG='<span class="zbot" aria-label="người chơi máy">(bot)</span>';


  /* ---------- Tự gắn avatar nhỏ trước TÊN máy ở những chỗ game chỉ in tên (bảng điểm, bảng kết quả, hộp thoại tổng kết…) ----------
     Dùng chung cho mọi game: không phải sửa từng bảng điểm riêng lẻ. Nguyên tắc ổn định:
     - chỉ chạm vào nút chữ có nội dung ĐÚNG BẰNG tên một ghế máy; dòng nào game đã tự vẽ avatar cung hoàng đạo thì bỏ qua;
     - ảnh cao theo cỡ chữ (em) nên không đổi chiều cao dòng; ảnh đã tải trước nên không nhấp nháy;
     - gom về một lần quét mỗi khung hình (rAF), chạy trước khi trình duyệt vẽ; không quét phòng chờ, khung chat, thanh thứ tự. */
  const SKIP='#nv-ord,#tb-box,.tb-chat,.tb-chatw,.tb-lchat,[id*="chat" i],[class*="chat" i],[class*="log" i],#pbg-dr,#msr,#msr-bub,svg,select,option,textarea,input,script,style,title,[contenteditable]';
  let getSeats=null, mo=null, raf=0;
  function scan(){ raf=0; let seats=null; try{ seats=getSeats&&getSeats(); }catch(e){} if(!Array.isArray(seats)||!seats.length) return;
    const bots=new Set(), all=[]; seats.forEach(p=>{ if(!p||!p.name) return; all.push(String(p.name)); if(p.bot&&idOf(p.name)) bots.add(String(p.name)); });
    seats.forEach(p=>{ if(p&&!p.bot&&bots.has(String(p.name))) bots.delete(String(p.name)); });   /* người thật trùng tên: không gắn nhầm */
    if(!bots.size) return;
    const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null), todo=[]; let n;
    while((n=tw.nextNode())){ const v=n.nodeValue; if(v.length>24||v.length<5) continue; const t=v.trim(); if(!bots.has(t)) continue;
      const par=n.parentElement; if(!par||par.closest(SKIP)) continue;
      const pv=n.previousSibling; if(pv&&pv.nodeType===1&&pv.classList&&pv.classList.contains('zin')) continue;
      /* phạm vi của "dòng" này = tổ tiên lớn nhất (tối đa 4 cấp) chưa nhắc tới người chơi nào khác */
      let sc=par; for(let k=0;k<3;k++){ const up=sc.parentElement; if(!up||up===document.body||up.id==='tb-game'||up.id==='tb-modal'||up.id==='tb-screen') break; const tx=up.textContent; if(tx.length>400||all.some(nm=>nm!==t&&tx.indexOf(nm)>=0)||tx.split(t).length>2) break; sc=up; }
      if(sc.querySelector('img[src*="img/zodiac/"]')) continue;
      const r=par.getClientRects(); if(!r.length) continue;
      todo.push([n,t]); }
    todo.forEach(([nd,t])=>{ if(!nd.parentNode) return; const im=document.createElement('img'); im.className='zav zin'; im.src=urlOf(t); im.alt=''; im.decoding='sync'; im.draggable=false; im.title=t+' (bot)'; nd.parentNode.insertBefore(im,nd); }); }
  function kick(){ if(!raf) raf=requestAnimationFrame(scan); }
  /* seatsFn: hàm trả về S.seats hiện tại (hoặc null khi chưa vào ván) */
  function watch(seatsFn){ getSeats=seatsFn; if(mo||!window.MutationObserver||!document.body) return; mo=new MutationObserver(kick); mo.observe(document.body,{childList:true,subtree:true,characterData:true}); kick(); }

  css(); preload();
  window.PBGbot={ list:Z.map(([id,name])=>({id,name})), names:NAMES.slice(), is:n=>!!idOf(n), id:idOf, url:urlOf, img, av, tag:TAG,
    shuffle, nameAt, valid, preload, watch, rescan:kick, has:html=>/\bzav\b/.test(String(html||'')) };
})();
