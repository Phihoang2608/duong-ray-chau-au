/* core/news.js — TIN VỀ TRÒ CHƠI (game mới, cập nhật, sự kiện) hiện trong chuông thông báo ở trang chủ, ai cũng xem được, không cần đăng nhập.
   Nguồn: tin-tuc.json ở gốc web. Thêm tin: xem mục "Đăng tin về trò chơi" trong CLAUDE.md. Máy chủ thông báo (push-server) đọc cùng file này.
   account.js gọi: PBG.news.unread() (số trên chuông), .html() (phần tin trong bảng), .seen() (đã mở chuông), .clear() (Xóa hết). */
(function(){
  const P=window.PBG; if(!P||P.news) return;
  const ROOT=P.ROOT||'', DAY=864e5, esc=P.esc||(s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
  const ls={ get(k){ try{ return +localStorage.getItem(k)||0; }catch(e){ return 0; } }, set(k,v){ try{ localStorage.setItem(k,String(v)); }catch(e){} } };
  const TAG={ moi:'Game mới', capnhat:'Cập nhật', sukien:'Sự kiện' };
  let raw=[], tr=false;
  const lock=g=>{ const B=window.PBG_BETA; return !!(g&&B&&B.is(g)&&!B.ok()); };   // game còn thử nghiệm: người chưa được vào thì không báo
  function parse(j){ const l=j&&Array.isArray(j.tin)?j.tin:[];
    return l.slice(0,60).map(x=>x&&typeof x==='object'?{ id:String(x.id||''), at:Date.parse(x.at), end:x.end?Date.parse(x.end):Infinity, k:TAG[x.k]?x.k:'capnhat', g:/^[\w-]{1,40}$/.test(x.g||'')?x.g:'', t:String(x.t||'').slice(0,60), b:String(x.b||'').slice(0,100) }:null)
      .filter(x=>x&&x.id&&x.t&&x.at>0).sort((a,b)=>b.at-a.at); }
  /* tin đang hiện: đã tới giờ, chưa hết hạn, trong 60 ngày, chưa bị "Xóa hết", nhiều nhất 6 tin */
  function list(){ const n=Date.now(), c=ls.get('pbg-news-clr'); return raw.filter(x=>x.at<=n&&x.end>n&&n-x.at<60*DAY&&x.at>c&&!lock(x.g)).slice(0,6); }
  const unread=()=>{ const n=Date.now(), s=ls.get('pbg-news-seen'); return list().filter(x=>x.at>s&&n-x.at<14*DAY).length; };
  const ago=t=>{ const m=Math.floor((Date.now()-t)/60000); return m<60?Math.max(1,m)+' phút trước':m<1440?Math.floor(m/60)+' giờ trước':Math.floor(m/1440)+' ngày trước'; };
  function html(){ const l=list(); if(!l.length) return ''; const s=ls.get('pbg-news-seen');
    return '<div class="nsec">Trò chơi</div>'+l.map(x=>{ const T=x.g?'a':'div';
      return '<'+T+' class="ni nw'+(x.at>s?' new':'')+'"'+(x.g?' href="'+esc(ROOT+'games/'+x.g+'/')+'"':'')+'><img class="nth" src="'+esc(ROOT+(x.g?'games/'+x.g+'/assets/thumb.jpg':'pwa/icon-192.png'))+'" alt="" width="44" height="44" decoding="async"><div class="nt"><b>'+esc(x.t)+'</b>'+(x.b?'<span class="nm">'+esc(x.b)+'</span>':'')+'<small><i class="k-'+x.k+'">'+TAG[x.k]+'</i> · '+ago(x.at)+'</small></div>'+(x.g?'<span class="pbg-b g">Chơi</span>':'')+'</'+T+'>'; }).join(''); }
  const mark=k=>{ const l=list(); if(l.length) ls.set(k,Math.max(ls.get(k),l[0].at)); };
  const upd=()=>{ try{ (P.notesRedraw||P.bellUpd)(); }catch(e){} };
  function load(){ if(tr) return; tr=true; fetch(ROOT+'tin-tuc.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{ if(j) raw=parse(j); upd(); }).catch(()=>{}).then(()=>{ tr=false; }); }
  P.news={ list, unread, html, seen:()=>mark('pbg-news-seen'), clear:()=>{ mark('pbg-news-seen'); mark('pbg-news-clr'); }, load, _parse:parse };
  let last=Date.now(); load();
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&Date.now()-last>30*60e3){ last=Date.now(); load(); } });   // mở lại app sau 30 phút: xem có tin mới không
})();
