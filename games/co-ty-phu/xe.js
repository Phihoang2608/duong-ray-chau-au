/* Ô tô chạy trên hai đại lộ quanh bàn cờ. Nền (ban*.webp) đã bỏ xe; mỗi xe là một ô trong bộ hình xe-<góc máy>.webp (4 loại x 18 hướng).
   Đường đi giao cho trình duyệt tự chạy (Web Animations trên lớp riêng), mã chỉ đổi ô hình khi xe đang rẽ, nên không tốn sức mỗi khung hình.
   "Giảm chuyển động" thì xe đứng yên. Chỉ trang trí, không đụng luật chơi. */
window.TPXE=(()=>{
  const K=108, R2=Math.SQRT1_2, CX=1280, RO=-8.5, LAN=.45, Y=-.2, W=150, H=130, AX=75, AY=74, N=9, V=1.5;
  const DEN={36:[1248,49,64,136],60:[1248,-105.3,64,98.7],70:[443.3,483.3,64.4,78.9]}; /* cột đèn trước ngã tư nằm trên xe */
  let lop=null, xe=[], P=null, SE=1, CE=0, box=null, E=null, hen=0;
  const dung=()=>{ try{ return document.documentElement.classList.contains('nhe-off')||matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  let nhe=false; /* chế độ hiệu ứng nhẹ: bớt nửa số xe */
  const pj=(x,z)=>P.sq?[CX+K*x,P.cy+K*(z*SE-Y*CE)]:[CX+K*(x-z)*R2,P.cy+K*((x+z)*R2*SE-Y*CE)];
  /* làn 0 (sát bàn): từ đường dọc đi lên rồi rẽ phải; làn 1 (ngoài): đi ngược lại, rẽ trái */
  const lan=d=>{ const o=RO+(d?-LAN:LAN), r=d?1.9:1, a=(d?E.x:E.z)-(o+r), b=(d?E.z:E.x)-(o+r), q=r*Math.PI/2; return {d,o,r,a,b,q,L:a+q+b}; };
  function cho(l,s){ const c=l.o+l.r; let x,z,f; if(s<l.a){ f=0; x=l.d?c+l.a-s:l.o; z=l.d?l.o:c+l.a-s; }
    else if(s<l.a+l.q){ const g=(s-l.a)/l.r, sn=Math.sin(g), cs=Math.cos(g); f=Math.round(g/(Math.PI/2)*(N-1)); x=c-l.r*(l.d?sn:cs); z=c-l.r*(l.d?cs:sn); }
    else { const e=s-l.a-l.q; f=N-1; x=l.d?l.o:c+e; z=l.d?c+e:l.o; } const p=pj(x,z); return [p[0]-box[0]-AX,p[1]-box[1]-AY,l.d*N+f]; }
  const px=p=>'translate3d('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px,0)';
  /* các mốc của một vòng: đầu đường, vào cua, 12 điểm trên cua, ra cua, cuối đường */
  const moc=l=>{ const s=[0]; for(let i=0;i<=12;i++) s.push(l.a+l.q*i/12); s.push(l.L-.001); return s.map(v=>({offset:Math.min(1,v/l.L),transform:px(cho(l,v))})); };
  const hinh=(c,q)=>{ if(q===c.f) return; c.f=q; c.e.style.backgroundPosition=(-q*W)+'px '+(-c.k*H)+'px'; };
  const doi=()=>{ for(const c of xe){ const t=c.an?c.an.currentTime:c.s/V*1000; hinh(c,cho(c.l,((t||0)/1000*V)%c.l.L)[2]); } };
  const nhip=()=>{ clearTimeout(hen); if(!lop||!lop.isConnected) return; if(!document.hidden) doi(); hen=setTimeout(nhip,70); };
  const ve=t=>{ for(const c of xe) if(c.an){ c.an.pause(); c.an.currentTime=(c.s/V+t)*1000; } doi(); }; /* đặt xe ở một thời điểm (dùng khi quay hình) */
  function dat(bd,cfg){ if(!bd) return; P=cfg; try{ nhe=localStorage.getItem('tp-lowfx')==='1'; }catch(e){} SE=Math.sin(cfg.el*Math.PI/180); CE=Math.cos(cfg.el*Math.PI/180); box=cfg.bgBox;
    E=cfg.sq?{x:(box[0]+box[2]-CX)/K+1.2,z:(box[1]+box[3]-cfg.cy)/(K*SE)+1.2}:{x:RO+box[2]/2/(K*R2)+1.4,z:RO+box[2]/2/(K*R2)+1.4};
    let l=bd.querySelector('.xel'); if(!l){ l=document.createElement('div'); l.className='xel'; l.setAttribute('aria-hidden','true'); const bg=bd.querySelector('img.bg'); bg.after(l); }
    lop=l; l.style.cssText=`left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; l.innerHTML=''; xe=[]; const src=`assets/pho/xe-${cfg.el}.webp?v=1`;
    [0,1].forEach(d=>{ const w=lan(d), n=Math.max(2,Math.round(w.L/(nhe?17:8.5))); for(let i=0;i<n;i++){ const e=document.createElement('i'); e.style.backgroundImage=`url(${src})`; e.style.zIndex=d?1:2; l.appendChild(e); xe.push({e,l:w,s:(i+[.1,.32,-.12,.2,-.05,.28][i%6]+d*.4)*w.L/n+w.L,k:(i*3+d*2+(i>>2))%4,f:-1}); } });
    const q=DEN[cfg.el]; if(q){ const g=document.createElement('img'); g.src=`assets/pho/den-${cfg.el}.webp?v=1`; g.alt=''; g.draggable=false; g.style.cssText=`left:${q[0]-box[0]}px;top:${q[1]-box[1]}px;width:${q[2]}px;height:${q[3]}px`; l.appendChild(g); }
const yen=dung(); xe.forEach(c=>{ c.s%=c.l.L; const m=moc(c.l); if(c.e.animate){ c.an=c.e.animate(m,{duration:c.l.L/V*1000,iterations:Infinity,easing:'linear'}); c.an.currentTime=c.s/V*1000; if(yen) c.an.pause(); } else c.e.style.transform=px(cho(c.l,c.s)); }); doi(); if(!yen) nhip(); }
  return {dat,ve,lai(){ if(lop&&lop.parentElement&&P) dat(lop.parentElement,P); },get so(){ return xe.length; }};
})();
