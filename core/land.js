/* ĐIỆN THOẠI LUÔN CHƠI MÀN NGANG — core/land.js (đặt đầu tiên trong <head>)
   Trình duyệt không cho web tự xoay máy, nên trên điện thoại trang được mở bên trong "khung ngang" land.html:
   - máy cầm dọc: khung xoay 90° để nội dung luôn hiện ngang (chạy trên cả iPhone);
   - Android: chạm lần đầu là vào toàn màn hình và khoá ngang thật.
   Máy tính, máy tính bảng lớn: không làm gì. */
/* luôn dùng https: mở bằng http thì đăng nhập lưu riêng, nên sẽ bị bắt đăng nhập lại */
(function(){ try{ if(location.protocol==='http:'&&/(^|\.)1vanbgvn\.com$/i.test(location.hostname)) location.replace('https://'+location.host+location.pathname+location.search+location.hash); }catch(e){} })();
(function(){
  try{
    var inFrame = window.top !== window.self;
    var coarse = matchMedia('(pointer:coarse)').matches, small = Math.min(screen.width, screen.height) <= 820;
    if(!coarse || !small) return;
    if(!inFrame) return; /* đã bỏ ép xoay ngang: web chạy theo đúng chiều máy */
    /* đang ở trong khung: chạm lần đầu thì nhờ khung xin toàn màn hình + khoá ngang (Android) */
    var asked = false;
    function ask(){ if(asked) return; asked = true; try{ window.top.__landLock && window.top.__landLock(); }catch(e){} }
    addEventListener('pointerup', ask, true); addEventListener('touchend', ask, true);
  }catch(e){}
})();
