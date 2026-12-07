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

/* ---- Nút chọn màu giao diện ---- */
(function(){
  var T=[['nuoc','Xanh nước biển','#1E88E5'],['keo','Kẹo hồng','#FF5FA2'],['tim','Tím nho','#9B5CF6'],['bacha','Bạc hà','#1FCB8C'],['cam','Cam chanh','#FF8A1E'],['do','Đỏ vàng kim','#B3243A']];
  function apply(k){
    if(k==='nuoc')document.documentElement.removeAttribute('data-candy');
    else document.documentElement.setAttribute('data-candy',k);
    try{localStorage.setItem('candy-theme',k)}catch(e){}
    var os=document.querySelectorAll('#candy-sw .cs-o');
    for(var i=0;i<os.length;i++)os[i].classList.toggle('on',os[i].getAttribute('data-k')===k);
  }
  function build(){
    if(document.getElementById('candy-sw'))return;
    if(!/[?&]pick=1/.test(location.search))return;   /* nút chọn màu chỉ hiện khi thêm ?pick=1 */
    var cur='nuoc';try{cur=localStorage.getItem('candy-theme')||'nuoc'}catch(e){}
    var d=document.createElement('div');d.id='candy-sw';
    d.innerHTML='<div class="cs-panel"><p class="cs-t">Chọn màu</p><div class="cs-grid">'+
      T.map(function(t){return '<button type="button" class="cs-o" data-k="'+t[0]+'"><i style="background:'+t[2]+'"></i>'+t[1]+'</button>'}).join('')+
      '</div></div><button type="button" class="cs-btn" aria-label="Chọn màu giao diện">🎨</button>';
    document.body.appendChild(d);
    d.querySelector('.cs-btn').addEventListener('click',function(e){e.stopPropagation();d.classList.toggle('open')});
    d.querySelector('.cs-panel').addEventListener('click',function(e){
      var b=e.target.closest('.cs-o');if(b)apply(b.getAttribute('data-k'));e.stopPropagation()});
    document.addEventListener('click',function(){d.classList.remove('open')});
    apply(cur);
  }
  if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
