/* Ô tô chạy trên hai đại lộ quanh bàn cờ. Nền (ban*.webp) đã bỏ xe; mỗi xe là một ô trong bộ hình xe-<góc máy>.webp (4 loại x 18 hướng).
   Chỉ đổi transform và ô hình nên nhẹ; tab ẩn thì tự dừng; "giảm chuyển động" thì xe đứng yên; chế độ nhẹ thì cập nhật thưa hơn. Chỉ trang trí, không đụng luật chơi. */
window.TPXE=(()=>{
  const K=108, R2=Math.SQRT1_2, CX=1280, RO=-8.5, LAN=.45, Y=-.2, W=150, H=130, AX=75, AY=74, N=9, V=1.5;
  const DEN={36:[1248,49,64,136],60:[1248,-105.3,64,98.7],70:[443.3,483.3,64.4,78.9]}; /* cột đèn trước ngã tư nằm trên xe */
  let lop=null, xe=[], P=null, SE=1, CE=0, box=null, E=null, chay=false, t0=0, truoc=0;
  const nho=()=>{ try{ return localStorage.getItem('tp-lowfx')==='1'; }catch(e){ return false; } }, dung=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const pj=(x,z)=>P.sq?[CX+K*x,P.cy+K*(z*SE-Y*CE)]:[CX+K*(x-z)*R2,P.cy+K*((x+z)*R2*SE-Y*CE)];
  /* làn 0 (sát bàn): từ đường dọc đi lên rồi rẽ phải; làn 1 (ngoài): đi ngược lại, rẽ trái */
  const lan=d=>{ const o=RO+(d?-LAN:LAN), r=d?1.9:1, a=(d?E.x:E.z)-(o+r), b=(d?E.z:E.x)-(o+r), q=r*Math.PI/2; return {d,o,r,a,b,q,L:a+q+b}; };
  function cho(l,s){ const c=l.o+l.r; let x,z,f; if(s<l.a){ f=0; x=l.d?c+l.a-s:l.o; z=l.d?l.o:c+l.a-s; }
    else if(s<l.a+l.q){ const g=(s-l.a)/l.r, sn=Math.sin(g), cs=Math.cos(g); f=Math.round(g/(Math.PI/2)*(N-1)); x=c-l.r*(l.d?sn:cs); z=c-l.r*(l.d?cs:sn); }
    else { const e=s-l.a-l.q; f=N-1; x=l.d?l.o:c+e; z=l.d?c+e:l.o; } const p=pj(x,z); return [p[0]-box[0]-AX,p[1]-box[1]-AY,l.d*N+f]; }
  function ve(t){ for(const c of xe){ const p=cho(c.l,(c.s+t*V)%c.l.L); c.e.style.transform='translate3d('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px,0)'; if(p[2]!==c.f){ c.f=p[2]; c.e.style.backgroundPosition=(-p[2]*W)+'px '+(-c.k*H)+'px'; } } }
  function vong(n){ if(!lop||!lop.isConnected){ chay=false; return; } requestAnimationFrame(vong); const dt=n-truoc; if(dt<(nho()?66:0)) return; truoc=n; if(dung()) return; t0+=Math.min(.1,dt/1000); /* quay lại tab: đi tiếp từ chỗ cũ, không nhảy */ ve(t0); }
  function dat(bd,cfg){ if(!bd) return; P=cfg; SE=Math.sin(cfg.el*Math.PI/180); CE=Math.cos(cfg.el*Math.PI/180); box=cfg.bgBox;
    E=cfg.sq?{x:(box[0]+box[2]-CX)/K+1.2,z:(box[1]+box[3]-cfg.cy)/(K*SE)+1.2}:{x:RO+box[2]/2/(K*R2)+1.4,z:RO+box[2]/2/(K*R2)+1.4};
    let l=bd.querySelector('.xel'); if(!l){ l=document.createElement('div'); l.className='xel'; l.setAttribute('aria-hidden','true'); const bg=bd.querySelector('img.bg'); bg.after(l); }
    lop=l; l.style.cssText=`left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; l.innerHTML=''; xe=[]; const src=`assets/pho/xe-${cfg.el}.webp?v=1`;
    [0,1].forEach(d=>{ const w=lan(d), n=Math.max(2,Math.round(w.L/8.5)); for(let i=0;i<n;i++){ const e=document.createElement('i'); e.style.backgroundImage=`url(${src})`; e.style.zIndex=d?1:2; l.appendChild(e); xe.push({e,l:w,s:(i+[.1,.32,-.12,.2,-.05,.28][i%6]+d*.4)*w.L/n+w.L,k:(i*3+d*2+(i>>2))%4,f:-1}); } });
    const q=DEN[cfg.el]; if(q){ const g=document.createElement('img'); g.src=`assets/pho/den-${cfg.el}.webp?v=1`; g.alt=''; g.draggable=false; g.style.cssText=`left:${q[0]-box[0]}px;top:${q[1]-box[1]}px;width:${q[2]}px;height:${q[3]}px`; l.appendChild(g); }
    ve(t0); if(!chay){ chay=true; truoc=performance.now(); requestAnimationFrame(vong); } }
  return {dat,ve,get so(){ return xe.length; }};
})();
