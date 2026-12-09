/* ĐIỆN THOẠI LUÔN CHƠI MÀN NGANG — core/land.js (đặt đầu tiên trong <head>)
   Trình duyệt không cho web tự xoay máy, nên trên điện thoại trang được mở bên trong "khung ngang" land.html:
   - máy cầm dọc: khung xoay 90° để nội dung luôn hiện ngang (chạy trên cả iPhone);
   - Android: chạm lần đầu là vào toàn màn hình và khoá ngang thật.
   Máy tính, máy tính bảng lớn: không làm gì. */
(function(){
  try{
    var inFrame = window.top !== window.self;
    var coarse = matchMedia('(pointer:coarse)').matches, small = Math.min(screen.width, screen.height) <= 820;
    if(!coarse || !small) return;
    if(!inFrame){
      if(/[?&]doc=1/.test(location.search)) return;
      var me = document.currentScript && document.currentScript.src || '';
      var base = me.replace(/core\/land\.js.*$/, '');
      document.documentElement.style.background = '#0b0f17';
      location.replace(base + 'land.html?v=3#' + encodeURIComponent(location.href));
      /* phần còn lại của trang chỉ còn là chữ, không chạy script nào nữa (tránh kết nối thừa trước khi chuyển) */
      try{ document.write('<plaintext style="display:none">'); }catch(e){}
      return;
    }
    /* đang ở trong khung: chạm lần đầu thì nhờ khung xin toàn màn hình + khoá ngang (Android) */
    var asked = false;
    function ask(){ if(asked) return; asked = true; try{ window.top.__landLock && window.top.__landLock(); }catch(e){} }
    addEventListener('pointerup', ask, true); addEventListener('touchend', ask, true);
  }catch(e){}
})();
