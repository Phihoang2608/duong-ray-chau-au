/* Máy chủ chuyển tiếp (TURN) cho gọi thoại / video — tài khoản Metered (app 1vanboardgame, gói Free Trial 500MB/tháng).
   Cần khi 2 người ở 2 mạng khác nhau (4G, wifi công ty) — không có thì vào phòng nhưng không nghe, không thấy nhau.
   Đổi sang gói Free 20GB trên dashboard.metered.ca thì vẫn dùng nguyên thông tin này. */
(function(){
  var U='e083e20fba7c466c09464572', C='g9qs2nkjMA2eLQA3';
  window.PBG_TURN = window.PBG_TURN || { url: '', servers: [
    { urls: 'stun:stun.relay.metered.ca:80' },
    { urls: ['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp','turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'], username: U, credential: C }
  ]};
})();
