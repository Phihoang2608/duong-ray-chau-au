/* Máy chủ chuyển tiếp (TURN) cho gọi thoại / video — tài khoản Metered (app 1vanboardgame, gói Free Trial 500MB/tháng).
   Cần khi 2 người ở 2 mạng khác nhau (4G, wifi công ty) — không có thì vào phòng nhưng không nghe, không thấy nhau.
   Đổi sang gói Free 20GB trên dashboard.metered.ca thì vẫn dùng nguyên thông tin này. */
(function(){
  var U='e083e20fba7c466c09464572', C='g9qs2nkjMA2eLQA3';
  /* Mã tạm thời: xin từ Cloudflare Worker (tools/turn-worker), mã sống 24 giờ, chỉ phát cho người đã đăng nhập. */
  var W = 'https://turn-1van.phialeister.workers.dev/';
  /* Mã mới cần ~1-2 phút mới dùng được, nên account.js xin sẵn ngay khi đăng nhập (PBG_TURN_PREFETCH) và lưu lại ~20 giờ. */
  function key(u){ return 'pbg-turn:'+u.uid; }
  function get(force){ var P=window.PBG, u=P&&P.user; if(!W||!u) return Promise.resolve([]);
    if(!force){ try{ var c=JSON.parse(localStorage.getItem(key(u))||'null'); if(c&&c.exp>Date.now()+600e3) return Promise.resolve(c.servers); }catch(e){} }
    return u.getIdToken().then(function(t){ return fetch(W,{headers:{authorization:'Bearer '+t}}); }).then(function(r){ return r.ok?r.json():null; })
      .then(function(d){ if(!d||!d.servers) return []; try{ localStorage.setItem(key(u),JSON.stringify(d)); }catch(e){} return d.servers; }).catch(function(){ return []; }); }
  window.PBG_TURN = window.PBG_TURN || { url: '', get: get, servers: [
    { urls: 'stun:stun.relay.metered.ca:80' },
    { urls: ['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp','turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'], username: U, credential: C }
  ]};
})();
