/* Hiệu ứng lấp lánh khi bấm nút hoặc thẻ game (giao diện kẹo). Tự tắt khi người dùng chọn giảm chuyển động. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var C=['#FF5FA2','#FFD43B','#8B5CF6','#5EEAD4','#7DD3FC','#FF9A3D'];
  document.addEventListener('pointerdown',function(e){
    if(document.body.classList.contains('fx-off'))return;
    var t=e.target.closest&&e.target.closest('button,.g-card,.rail-btn,.btn-pill,.hero-play,.md-btn,.g-cats button');
    if(!t)return;
    for(var i=0;i<9;i++){
      var s=document.createElement('i'),a=Math.PI*2*i/9+Math.random()*.5,d=28+Math.random()*34;
      s.className='candy-star';
      s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';
      s.style.setProperty('--c',C[(Math.random()*C.length)|0]);
      s.style.setProperty('--dx',Math.cos(a)*d+'px');
      s.style.setProperty('--dy',Math.sin(a)*d+'px');
      s.style.setProperty('--rot',(Math.random()*240-120)+'deg');
      document.body.appendChild(s);
      setTimeout(function(n){return function(){n.remove()}}(s),720);
    }
  },{passive:true});
})();
