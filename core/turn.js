/* Máy chủ chuyển tiếp (TURN) cho gọi thoại / video — tài khoản Metered (app 1vanboardgame).
   Cần khi 2 người ở 2 mạng khác nhau (4G, wifi công ty) — không có thì vào phòng nhưng không nghe, không thấy nhau.
   Không để mã cố định ở đây nữa: mã tạm thời (sống 24 giờ) được xin từ Cloudflare Worker turn-1van
   (tài khoản Cloudflare Phialeister@gmail.com, code ở tools/turn-worker/worker.js), chỉ phát cho người đã đăng nhập.
   Khóa bí mật Metered chỉ nằm trong biến METERED_SECRET của Worker. */
(function(){
  var W = 'https://turn-1van.phialeister.workers.dev/';
  /* Mã mới cần ~1-2 phút mới dùng được, nên account.js xin sẵn ngay khi đăng nhập và lưu lại ~20 giờ. */
  function key(u){ return 'pbg-turn:'+u.uid; }
  function get(force){ var P=window.PBG, u=P&&P.user; if(!W||!u) return Promise.resolve([]);
    if(!force){ try{ var c=JSON.parse(localStorage.getItem(key(u))||'null'); if(c&&c.exp>Date.now()+600e3) return Promise.resolve(c.servers); }catch(e){} }
    return u.getIdToken().then(function(t){ return fetch(W,{headers:{authorization:'Bearer '+t}}); }).then(function(r){ return r.ok?r.json():null; })
      .then(function(d){ if(!d||!d.servers) return []; try{ localStorage.setItem(key(u),JSON.stringify(d)); }catch(e){} return d.servers; }).catch(function(){ return []; }); }
  window.PBG_TURN = window.PBG_TURN || { url: '', get: get, servers: [ { urls: 'stun:stun.relay.metered.ca:80' } ] };
})();
