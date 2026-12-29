/* ===================== VẬN ĐỘNG VIÊN PHÉP THUẬT — GIAO DIỆN =====================
   Đường đua là một vòng chữ U: 0–12 cạnh đầu, 13–14 khúc cua, 15–27 cạnh kia, 28–29 cạnh cuối, rồi vạch đích quẹo vào trong. Màn dọc thì xoay cả vòng.
   Luật chạy xong ngay, còn màn hình diễn lại từng sự kiện trong S.ev theo thứ tự; câu hỏi chỉ hiện khi diễn xong. */
const VDUI=(()=>{
  const G=VDV, C=G.C, MAU=['#ff5a5a','#3fa9f5','#ffc02e','#46c46a','#b06ae0','#ff8a2e'];
  let GS=null, api=null, root=null, L=null, W=null, q=[], run=false, since=0, sel=[], view=null, key='', wkey='', hint='', dice=null, said='', lastStep='', myKey='', tmr=0;
  const esc=x=>api.esc(x), img=(c,k)=>`<img src="assets/nv/${c}.webp?v=2" alt="" draggable="false"${k?` class="${k}"`:''}>`, mau=p=>MAU[p%6];
  const sig=(n,v)=>{ try{ return !!(SFX.sig&&SFX.sig(n,{vol:v})); }catch(e){ return false; } }, sfx=n=>{ try{ if(SFX[n]) SFX[n](); }catch(e){} }, cue=n=>{ try{ if(SFX.cue) SFX.cue(n); }catch(e){} };
  const nhe=()=>{ try{ return (typeof FXMODE!=='undefined'&&FXMODE==='off')||matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){ return false; } };
  const IC={star:'<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.4 9 8.6z" fill="#ffd23c" stroke="#a86a10" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    rock:'<svg viewBox="0 0 24 24"><path d="M3 20l2-9 5-6 7 1 4 7 1 7z" fill="#9aa0b4" stroke="#4a4e62" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 9l4 3-2 5" fill="none" stroke="#5d6278" stroke-width="1.6"/></svg>'};
  const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}, xx=v=>`<span class="xx v${v}">${Array.from({length:9},(_,i)=>`<i class="${PIP[v].includes(i)?'on':''}"></i>`).join('')}</span>`;

  /* ---------- kích thước ---------- */
  function measure(){ const top=document.querySelector('.tb-top'), tb=top?Math.round(top.getBoundingClientRect().bottom):0, w=document.documentElement.clientWidth, H=Math.max(230,innerHeight-tb), land=w>H*1.02, low=H<420, nt=low?26:32, pad=low?4:8;
    const o={w,H,tb,land,low,nt,pad,bw:Math.min(w-pad*2,land?1500:640)}; o.ch=H-nt-pad*3;
    if(land){ o.bh=o.ch; o.dk=0; o.m=low?5:8; o.cw=(o.bw-2*o.m)/13; o.ro=Math.round(Math.max(50,Math.min(120,o.ch*.21,o.cw*1.15))); o.mh=(o.bh-2*o.m-2*o.ro)/2; o.tk=Math.round(Math.min(o.cw*.95,o.ro*.92)); }
    else { o.dk=Math.round(Math.max(128,Math.min(190,H*.235))); o.bh=o.ch-o.dk-pad; o.m=6; o.rh=(o.bh-2*o.m)/13; o.sc=Math.round(Math.min(120,o.bw*.23)); o.tk=Math.round(Math.min(o.sc*.7,o.rh*1.32)); }
    o.k=[land,Math.round(o.bw),Math.round(o.bh),o.dk].join(); return o; }
  /* đường đua liền một dải: M là chỗ cho viền đỏ trắng, GP là khe cỏ tách ô Xuất Phát với ô 29 */
  const GP=()=>L.low?8:14;
  function cell(i){ const m=L.m, g=GP(); if(L.land){ const w=L.cw, x=i<=12?i:i<=15?12:i<=27?27-i:i<=29?0:1, y=i<=12?0:i===13?1:i===14?2:i<=27?3:i===28?2:1, Y=[0,L.ro,L.ro+L.mh,L.ro+2*L.mh], h=[L.ro,L.mh,L.mh,L.ro], t=i>=29?g:0; return {x:m+x*w,y:m+Y[y]+t,w,h:h[y]-t}; }
    const c=i<=12?0:i===13?1:i===14?2:i<=27?3:i===28?2:1, r=i<=12?i:i<=15?12:i<=27?27-i:i<=29?0:1, W0=L.bw-2*m, k=(W0-2*L.sc)/2, X=[0,L.sc,L.sc+k,W0-L.sc], t=i>=29?g:0; return {x:m+X[c]+t,y:m+r*L.rh,w:(c===0||c===3?L.sc:k)-t,h:L.rh*(i===30?1.6:1)}; }
  function spot(i,j,n){ const c=cell(i), big=n<=1?1:n===2?.86:n<=4?.72:.6; let dx=0,dy=0; if(n>1){ const wide=c.w>c.h*1.25, cols=wide?Math.min(n,n>3?Math.ceil(n/2):n):n<=2?n:2, rows=Math.ceil(n/cols), x=j%cols, y=Math.floor(j/cols), inr=y===rows-1&&n%cols?n%cols:cols; dx=(x-(inr-1)/2)*Math.min(L.tk*big*.92,(c.w-L.tk*big*.8)/Math.max(1,cols-1)); dy=(y-(rows-1)/2)*Math.min(L.tk*big*.8,(c.h-L.tk*big*.7)/Math.max(1,rows-1)); }
    return `translate(${Math.round(c.x+c.w/2+dx-L.tk/2)}px,${Math.round(c.y+c.h/2+dy-L.tk*.56)}px) scale(${big})`; }

  /* ---------- khung nhìn chặng đua ---------- */
  const TX={mv:0,wp:480,roll:850,pw:420,trip:330,up:260,br:320,out:600,fin:750,turn:220,copy:260,gain:700,miss:320,sum:380,pred:420};
  function initView(S,snap){ const R=S.R; W={race:S.race,no:R.no,wild:R.wild,rs:R.rs.map(r=>({c:r.c,p:r.p,pos:snap?r.pos:0,trip:snap?r.trip:0,out:snap?r.out:0,place:snap?r.place:0,br:snap?r.br:0,cp:snap?r.cp.slice():[],x:0})),cur:snap?R.cur:-1,last:snap?(S.ev.length?S.ev[S.ev.length-1].i:0):S.ev0||0,sum:''}; q=[]; dice=null; said=''; }
  function sync(S){ if(!S.R) return; const fresh=!W||W.race!==S.race&&S.step==='race'; if(fresh) initView(S,!W||S.R.turns>1);
    if(S.race!==W.race&&S.step!=='race') return; for(const e of S.ev) if(e.i>W.last){ W.last=e.i; q.push(e); } if(q.length&&!run) pump(); }
  function snapR(){ const S=GS; if(!S||!S.R||S.race!==W.race&&S.step==='race') return; if(S.R.rs.length!==W.rs.length||S.R.rs.some((r,i)=>r.c!==W.rs[i].c)) return; S.R.rs.forEach((r,i)=>Object.assign(W.rs[i],{pos:r.pos,trip:r.trip,out:r.out,place:r.place,br:r.br,cp:r.cp.slice()})); if(S.step==='race') W.cur=S.R.cur; }
  function pump(){ clearTimeout(tmr); if(!q.length){ run=false; snapR(); place(); draw(); return; } if(!run) since=Date.now(); run=true;
    const e=q.shift(), n=q.length, sp=(nhe()?.35:1)*(n>70?.12:n>35?.25:n>16?.5:n>8?.75:1), ms=play(e,sp); tmr=setTimeout(pump,e.g===undefined||!q[0]||!q[0].g?ms:40); }
  const busy=()=>run&&Date.now()-since<45000, ten=i=>C[W.rs[i].c].n;
  function play(e,sp){ const r=W.rs[e.s]; let ms=(TX[e.k]||200)*sp;
    if(e.k==='mv'){ const st=Math.abs(e.t-e.f), d=st>1?Math.max(70,150*sp):Math.max(80,230*sp), who=[e.s].concat(e.rd||[]); for(let i=1;i<=st;i++) setTimeout(()=>{ if(!W||!W.rs[e.s]) return; const p=e.f+(e.t>e.f?i:-i); who.forEach(w=>{ W.rs[w].pos=p; }); place(who,i<st); },(i-1)*d); if(!sig('piece-move',.45)) sfx('pop'); return st*d+60; }
    if(e.k==='wp'){ r.pos=e.t; place([e.s],false,1); sig('swell1',.4); }
    else if(e.k==='roll'){ dice={v:e.v,s:e.s,w:e.w,n:(dice?dice.n:0)+1}; if(!sig('dice-roll',.55)) sfx('pop'); say(e.s,e.w?'đấu kiếm…':'đổ xúc xắc…',1); dock(); const at=dice; setTimeout(()=>{ if(dice===at){ at.on=1; dock(); say(e.s,'ra '+e.v,1); } },ms*.62); }
    else if(e.k==='turn'){ W.cur=e.s; dice=null; say(e.s,'tới lượt',1); chips(); place(); dock(); }
    else if(e.k==='pw'){ say(e.s,C[e.c].a+(e.c!==r.c?' (chép '+C[e.c].n+')':'')); flash(e.s); sig(['toon1','toon2','toon4','toon5'][G.KEYS.indexOf(e.c)%4],.4); }
    else if(e.k==='trip'){ r.trip=1; say(e.s,'vấp ngã!',1); place([e.s]); chips(); sig('drop1',.6); }
    else if(e.k==='up'){ r.trip=0; say(e.s,'đứng dậy, mất nước đi chính',1); place([e.s]); chips(); }
    else if(e.k==='br'){ r.br+=e.v; say(e.s,(e.v>0?'+':'−')+Math.abs(e.v)+' điểm đồng',1); chips(); sig('coin-drop',.5); }
    else if(e.k==='out'){ r.out=1; say(e.s,'bị loại!',1); place([e.s]); chips(); sig('meo-chom',.6); }
    else if(e.k==='fin'){ r.place=r.place||e.v; r.pos=30; say(e.s,e.v===1?'về nhất!':'về nhì!',1); place([e.s]); chips(); sig(e.v===1?'circus-fanfare':'rew1',.6); }
    else if(e.k==='gain'){ r.cp.push(e.c); say(e.s,'có năng lực '+C[e.c].n,1); chips(); }
    else if(e.k==='miss') say(e.s,'đi dư, đứng yên',1); else if(e.k==='copy') say(e.s,'chép '+ten(e.t),1); else if(e.k==='pred') say(e.s,'đoán '+ten(e.t)+' về nhất',1); else if(e.k==='sum') say(e.s,'đi '+e.b+' ô ('+e.a+(e.b>=e.a?' + ':' − ')+Math.abs(e.b-e.a)+')',1);
    return Math.max(60,ms); }
  function say(i,t,plain){ said=`${img(W.rs[i].c)}<span><b>${ten(i)}</b> ${plain?t:'<i>'+t+'</i>'}</span>`; const a=root&&root.querySelector('.vd-an'); if(a) a.innerHTML=said; }
  function flash(i){ if(nhe()) return; root.querySelectorAll(`[data-tk="${i}"] .im,.vd-ls [data-r="${i}"]`).forEach(x=>{ try{ x.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:420}); }catch(e){} }); }

  /* đặt quân: chỉ đổi transform */
  function place(who,hop,warp){ const t=root&&root.querySelector('.vd-tk'); if(!t||!W) return; const g={}; W.rs.forEach((r,i)=>{ if(!r.out) (g[r.pos]=g[r.pos]||[]).push(i); });
    W.rs.forEach((r,i)=>{ const el=t.children[i]; if(!el) return; const l=g[r.pos]||[i]; el.classList.toggle('trip',!!r.trip); el.classList.toggle('out',!!r.out); el.classList.toggle('cur',W.cur===i&&!r.place&&!r.out); el.classList.toggle('wp',!!warp&&who.includes(i)); const tf=who&&hop&&who.includes(i)?spot(r.pos,0,1):spot(r.pos,Math.max(0,l.indexOf(i)),l.length); if(el._t!==tf){ el._t=tf; el.style.zIndex=10+Math.round(+tf.split(',')[1].split('px')[0]/4); el.style.transform=tf; if(who&&who.includes(i)&&!warp&&!nhe()) try{ el.firstChild.animate([{transform:'translateY(0)'},{transform:'translateY(-22%)'},{transform:'translateY(0)'}],{duration:150}); }catch(e){} } }); }

  /* ---------- các phần của màn hình ---------- */
  const set=(s,h)=>{ const x=root.querySelector(s); if(x&&x._h!==h){ x._h=h; x.innerHTML=h; } };
  /* vẽ đường đua bằng SVG: một dải đường duy nhất, bo góc, các ô chỉ cách nhau một vạch sơn */
  function bo(P,R,kin){ const n=P.length, q=(a,b,r)=>{ const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, k=Math.min(r,d/2)/d; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; }, f=v=>v.map(z=>z.toFixed(1)).join(' '); let d='';
    P.forEach((p,i)=>{ if(!kin&&(i===0||i===n-1)){ d+=(i?'L':'M')+f(p); return; } const r=Array.isArray(R)?R[i]:R, a=q(p,P[(i-1+n)%n],r), b=q(p,P[(i+1)%n],r); d+=(d?'L':'M')+f(a)+'Q'+f(p)+' '+f(b); }); return d+(kin?'Z':''); }
  function board(){ const m=L.m, w=L.bw-2*m, h=L.bh-2*m, g=GP(), wild=W.wild, T=c=>[c[0]+m,c[1]+m], c30=cell(30); let K;
    if(L.land){ const c=L.cw, r=L.ro, v=L.mh; K=[[[0,0],[0,r]],[[w,0],[w-c,r]],[[w,h],[w-c,h-r]],[[0,h],[c,h-r]],[[0,r+g],[c,r+v]],[[2*c,r+g],[2*c,r+v]]]; }
    else { const c=L.sc, r=L.rh, x=c+g, x2=x+c30.w; K=[[[0,0],[c,0]],[[0,h],[c,12*r]],[[w,h],[w-c,12*r]],[[w,0],[w-c,r]],[[x,0],[x2,r]],[[x,r+c30.h],[x2,r+c30.h]]]; }
    K=K.map(p=>p.map(T)); const Ro=Math.min(L.land?L.cw:L.sc,L.land?L.ro:L.rh*1.5)*.62, Ri=L.low?8:14, n=K.length, mid=t=>bo(K.map(([a,b])=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]),Ro+(Ri-Ro)*t);
    const road=bo(K.map(p=>p[0]).concat(K.map(p=>p[1]).reverse()),K.map((_,i)=>i===0||i===n-1?7:Ro).concat(K.map((_,i)=>i===0||i===n-1?7:Ri)),true), k=L.low?5:L.land?9:7;
    const mu=wild?{a:'#a45be0',b:'#9750d4',sa:'#f0ac1e',ro:'#5d6384',up:'#1fa86a',lu:'#dd3f56',st:'#2f8be8',v:'#ffd23c',v2:'#5a2ba0',dat:'#2d2a6e',dat2:'#343180'}:{a:'#ee7d50',b:'#e67145',st:'#2f8be8',v:'#ffffff',v2:'#e2383f',dat:'#58bb5c',dat2:'#64c667'};
    const gt=(x,y,t,sz,o)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Times New Roman,Times,serif" font-weight="bold" font-size="${sz}" fill="#fff" stroke="${o||'rgba(40,14,50,.55)'}" stroke-width="3" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${t}</text>`;
    let o='', v='', t='';
    for(let i=0;i<=30;i++){ const c=cell(i), s=wild&&G.WILD[i]||{}, kd=i===0?'st':s.star?'sa':s.rock?'ro':s.arrow?(s.arrow>0?'up':'lu'):i%2?'a':'b', X=c.x+c.w/2, Y=c.y+c.h/2, z=Math.min(c.w,c.h), R=q=>`<rect x="${(c.x-.6).toFixed(1)}" y="${(c.y-.6).toFixed(1)}" width="${(c.w+1.2).toFixed(1)}" height="${(c.h+1.2).toFixed(1)}" fill="${q}"/>`;
      o+=R(i===30?'url(#vd-co)':mu[kd]);
      if(i<30){ const e=cell(i+1), nx=e.x+e.w/2-X, ny=e.y+e.h/2-Y, ng=Math.abs(nx)>Math.abs(ny), a=Math.atan2(ng?0:ny,ng?nx:0)*180/Math.PI;
        const x=nx>0?c.x+c.w:c.x, y=ny>0?c.y+c.h:c.y; v+=ng?`<path d="M${x.toFixed(1)} ${Math.max(c.y,e.y)}V${Math.min(c.y+c.h,e.y+e.h)}"/>`:`<path d="M${Math.max(c.x,e.x)} ${y.toFixed(1)}H${Math.min(c.x+c.w,e.x+e.w)}"/>`;
        if(s.arrow){ const N=Math.min(3,Math.abs(s.arrow)), u=Math.min(z*(L.low?.15:.2),17); t+=`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${a+(s.arrow<0?180:0)})" fill="none" stroke-linejoin="round" stroke-linecap="round">${Array.from({length:N},(_,j)=>{ const q=(j-(N-1)/2)*u*1.15; return `<path d="M${q-u*.45} ${-u*1.25}L${q+u*.55} 0L${q-u*.45} ${u*1.25}" stroke="rgba(20,10,40,.35)" stroke-width="${u*.72}"/><path d="M${q-u*.45} ${-u*1.25}L${q+u*.55} 0L${q-u*.45} ${u*1.25}" stroke="#fff" stroke-width="${u*.46}"/>`; }).join('')}</g>`; } }
      if(s.star) t+=`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${(z*.68/24).toFixed(2)}) translate(-12 -12)">${IC.star.replace(/<\/?svg[^>]*>/g,'')}<path d="M8.5 10.5L12 5.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>`;
      if(s.rock) t+=`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${(z*.7/40).toFixed(2)})"><ellipse cy="15" rx="24" ry="5" fill="rgba(10,8,30,.35)"/><path d="M-22 15L-18 1L-9 -5L0 3L2 15Z" fill="#8d94b4" stroke="#2e3250" stroke-width="2" stroke-linejoin="round"/><path d="M-6 15L-2 -8L8 -16L19 -7L23 15Z" fill="#b4bbd6" stroke="#2e3250" stroke-width="2" stroke-linejoin="round"/><path d="M-2 -8L8 -16L10 -4L4 3Z" fill="#dfe4f5"/><path d="M10 -4L15 6L12 14" fill="none" stroke="#5a6084" stroke-width="2"/></g>`;
      const gx={12:L.land?-9:9,15:-9,27:L.land?9:-9,29:9}[i]||0, gy={12:L.land?9:-6,15:-6,27:L.land?-6:9,29:9}[i]||0; if(i>0&&i<30) t+=gt(gx+c.x+(L.land?(i===12||i===13||i===14||i===15?c.w-15:15):i>=15&&i<=27?c.w-13:13),c.y+(i>=15&&i<=27&&L.land||i===12&&!L.land?c.h-7:17)+gy,i,L.low?13:L.land?17:14);
      if(s.arrow) t+=gt(L.land?c.x+c.w-19:c.x+(i>=15?15:c.w-17),c.y+(L.land&&i<=12?c.h-9:19),(s.arrow>0?'+':'−')+Math.abs(s.arrow),L.low?15:L.land?21:17,'rgba(20,10,40,.7)');
      if(i===0){ const fs=L.low?12:L.land?18:15; t+=`<g fill="none" stroke="#fff" stroke-width="3" opacity=".85">${L.land&&!L.low?[.25,.5,.75].map(q=>`<path d="M${c.x+c.w-7} ${c.y+c.h*q-c.h*.09}h-9v${c.h*.18}h9"/>`).join(''):''}</g>`+gt(X,L.land?c.y+c.h/2-2:Y-2,'XUẤT',fs)+gt(X,L.land?c.y+c.h/2+fs-2:Y+fs-3,'PHÁT',fs); }
      if(i===30){ const bh=L.low?17:L.land?28:22; t+=`<rect x="${c.x+3}" y="${c.y+c.h-bh-3}" width="${c.w-6}" height="${bh}" rx="7" fill="#ff8a1e" stroke="#fff" stroke-width="2.5"/>`+gt(X,c.y+c.h-bh/2+(L.low?2:4),'ĐÍCH',L.low?14:L.land?21:17,'#8a3a00'); } }
    /* cỏ cây trong lòng sân, ở khoảng không bị bảng che */
    const cay=(x,y,s)=>wild?`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="13" rx="15" ry="4" fill="rgba(10,6,40,.4)"/><path d="M-12 12L-8 -6L-3 -10L1 12Z" fill="#4fd6e8" stroke="#1a5a88" stroke-width="1.6" stroke-linejoin="round"/><path d="M-2 13L2 -20L8 -26L13 -16L12 13Z" fill="#7cf0f5" stroke="#1a5a88" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 -20L8 -26L7 12L1 12Z" fill="#c9fdff"/></g>`:`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="14" rx="16" ry="4" fill="rgba(10,60,30,.3)"/><rect x="-3" y="2" width="6" height="12" rx="2" fill="#8a5a30"/><circle cx="-8" cy="-3" r="10" fill="#2f8f45"/><circle cx="8" cy="-3" r="10" fill="#2a8440"/><circle cy="-12" r="12" fill="#3aa552"/><circle cx="-4" cy="-16" r="5" fill="#6fd07c"/></g>`;
    const cx=L.land?m+L.cw*1.55:m+w-L.sc-22, cy=L.land?m+L.ro+L.mh*1.55:m+L.rh*2, trang=L.low?'':L.land?cay(cx-L.cw*.22,cy+6,1.25)+cay(cx+L.cw*.2,cy+L.mh*.16,.95):cay(cx,cy+4,.85)+cay(cx-32,cy+14,.65);
    return `<svg class="dg" width="${L.bw}" height="${L.bh}" viewBox="0 0 ${L.bw} ${L.bh}" aria-hidden="true"><defs><pattern id="vd-co" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><path d="M0 0h10v10H0zM10 10h10v10H10z" fill="#241c3f"/></pattern><pattern id="vd-dat" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(${wild?45:0})"><rect width="56" height="56" fill="${mu.dat}"/><rect width="28" height="56" fill="${mu.dat2}"/></pattern><clipPath id="vd-cat"><path d="${road}"/></clipPath></defs>
      <rect width="${L.bw}" height="${L.bh}" rx="${(Ro+k/2).toFixed(1)}" fill="url(#vd-dat)"/>${trang}
      <path d="${road}" fill="rgba(20,10,30,.35)" transform="translate(0 ${L.low?2:4})" stroke="rgba(20,10,30,.35)" stroke-width="${k}"/>
      <path d="${road}" fill="none" stroke="${mu.v}" stroke-width="${k}"/><path d="${road}" fill="none" stroke="${mu.v2}" stroke-width="${k}" stroke-dasharray="${k*2} ${k*2}"/>
      <g clip-path="url(#vd-cat)">${o}<path d="${mid(.5)}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="${((L.land?L.ro:L.sc)*.34).toFixed(1)}"/><g fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6" stroke-dasharray="9 8"><path d="${mid(.33)}"/><path d="${mid(.67)}"/></g><g stroke="#fff" stroke-width="2.4" stroke-opacity=".92">${v}</g><path d="${road}" fill="none" stroke="rgba(40,10,30,.35)" stroke-width="${k+5}"/><path d="${road}" fill="none" stroke="${mu.v}" stroke-width="${k}"/><path d="${road}" fill="none" stroke="${mu.v2}" stroke-width="${k}" stroke-dasharray="${k*2} ${k*2}"/>${''}</g>${t}</svg>`
      +`<div class="vd-tk" style="--tk:${L.tk}px">${W.rs.map((r,i)=>`<div class="t" data-tk="${i}" style="--c:${mau(r.p)}"><span class="im">${img(r.c)}</span></div>`).join('')}</div>`; }
  function mid(){ const m=L.m; if(L.land){ const x=m+L.cw*2+14, y=m+L.ro+10; return `left:${x}px;top:${y}px;width:${L.bw-m-L.cw-12-x}px;height:${2*L.mh-20}px`; } const y=m+L.rh*2.6+12; return `left:${m+L.sc+10}px;top:${y}px;width:${L.bw-2*(m+L.sc+10)}px;height:${m+L.rh*12-10-y}px`; }
  function chips(){ if(!W||!root.querySelector('.vd-ls')) return; const S=GS, n=W.rs.length; set('.vd-ls',W.rs.map((r,i)=>`<button class="r${W.cur===i?' cur':''}${r.out||r.place?' off':''}" data-r="${i}" style="--c:${mau(r.p)}" aria-label="${C[r.c].n}">${img(r.c)}<span class="nn"><b>${C[r.c].n}</b><small>${S.score[r.p]-(S.res&&S.step!=='race'&&S.res.no===W.no?S.res.br[r.p]+S.res.md[r.p]:0)} điểm${r.br?(r.br>0?' +':' −')+Math.abs(r.br):''} · ${esc(S.seats[r.p].name)}</small></span><span class="s">${r.cp.length?'Có '+C[r.cp[r.cp.length-1]].n+': '+C[r.cp[r.cp.length-1]].s:C[r.c].s}</span><i class="tt">${r.place?(r.place===1?'Nhất':'Nhì'):r.out?'Loại':r.trip?'Vấp':''}</i></button>`).join('')); }

  /* câu hỏi */
  const rb=(S,i,v,pre)=>`<button class="b" data-v="${v}">${img(S.R.rs[i].c)}<span>${pre||''}${C[S.R.rs[i].c].n}</span></button>`, nut=(v,t,p)=>`<button class="b${p?' pri':''}" data-v="${v}"><span>${t}</span></button>`;
  function ask(S,P){ const R=S.R, r=R.rs[P.s], x=P.x||{}, me=C[r.c].n, N=i=>C[R.rs[i].c].n, co=(a,b)=>nut(1,a,1)+nut(0,b||'Thôi');
    switch(P.k){
      case 'which': return ['Cho ai đi trước?',P.o.map(i=>rb(S,i,i)).join('')];
      case 'copy': return [me+' chép ai?',P.o.map(i=>rb(S,i,i)).join('')];
      case 'mas': return ['Đoán ai sẽ về nhất?',P.o.map(i=>rb(S,i,i)).join('')];
      case 'che': return [x.l.length===1&&x.l[0]===P.s?`${me} đi 2 rồi đi thêm 1?`:`Cho ${x.l.map(N).join(', ')} đi 2, ${me} đi 1?`,co('Cổ vũ')];
      case 'hyp': return ['Kéo ai về ô của mình?',P.o.map(i=>i<0?nut(-1,'Không kéo'):rb(S,i,i)).join('')];
      case 'thi': return ['Nhảy tới ô có đúng 2 người?',P.o.map(p=>p<0?nut(-1,'Không nhảy'):nut(p,'Ô '+p+': '+R.rs.filter(z=>!z.place&&!z.out&&z.pos===p).map(z=>C[z.c].n).join(' và '))).join('')];
      case 'go': return [`Lượt của ${me}`,nut('roll','Đổ xúc xắc',1)+(P.o.includes('leg')?nut('leg','Đi luôn 5 ô',1):'')+P.o.filter(z=>z[0]==='f').map(z=>rb(S,+z.slice(1),z,'Đổi: ')).join('')];
      case 'gen': return ['Đoán sẽ đổ ra số mấy?',P.o.map(v=>nut(v,v||'Không đoán')).join('')];
      case 'rr': return [`Ra ${x.v}. Giữ hay đổ lại?`,nut('keep','Giữ '+x.v,1)+(P.o.includes('self')?nut('self',`Đổ lại (còn ${x.l})`):'')+(P.o.includes('dice')?nut('dice','Nhờ Lái Buôn đổ lại'):'')];
      case 'alc': return [`Ra ${x.v}. Biến thành 4?`,co('Đi 4 ô','Giữ '+x.v)];
      case 'roc': return [`Ra ${x.v}. Nhân đôi thành ${2*x.v} rồi vấp?`,co('Nhân đôi','Giữ '+x.v)];
      case 'due': return [`Thách đấu ${N(x.w)}?`,co('Đấu kiếm')];
      case 'suc': return [`${N(x.m)} đi tới ${x.to>=30?'đích':'ô '+x.to}. Đi theo?`,nut(1,'Đi theo',1)+nut(0,'Ở lại')+nut(2,'Theo cả lượt này')]; }
    return ['','']; }
  function dock(){ if(!root||!root.querySelector('.vd-dk')) return; const S=GS, ME=api.me(), P=S.step==='race'&&!run?S.pend:null, my=P&&P.p===ME; let h;
    const d=`<div class="dd${dice&&!dice.on?' lac':''}">${dice?xx(dice.on?dice.v:1+(dice.n*2+dice.v)%6):xx(5).replace('class="xx','class="xx trong')}</div>`;
    if(my&&P.k!=='egg'&&P.k!=='twi'){ const [t,b]=ask(S,P), n=P.o.length; h=`${d}<div class="qq my"><p>${t}</p><div class="bs n${n>8?8:n}">${b}</div></div>`; }
    else { const w=P?P.p:W.cur>=0?W.rs[W.cur].p:-1, c=P?W.rs[P.s].c:W.cur>=0?W.rs[W.cur].c:''; h=`${d}<div class="qq"><p>${w<0?'Chuẩn bị xuất phát':w===ME?C[c].n+' của bạn đang chạy':esc(S.seats[w].name)+(P?' đang chọn…':': '+C[c].n)}</p><p class="mm">${c?C[c].d:''}</p></div>`; }
    set('.vd-dk',h); }

  /* thẻ nhân vật để chọn đội, chọn người chạy */
  const card=(c,o)=>`<button class="c${o.on?' on':''}${o.p>=0?' da':''}" data-c="${c}" ${o.p>=0?`style="--c:${mau(o.p)}"`:''} aria-label="${C[c].n}">${img(c)}<b>${C[c].n}</b><span>${o.p>=0?esc(GS.seats[o.p].name):C[c].s}</span></button>`;
  function pickScreen(S,ME){ const dr=S.step==='draft', mine=dr?S.ord[S.oi]===ME:ME>=0&&!S.picks[ME], L0=dr?S.row.map(x=>x.c):ME>=0?S.hands[ME]:[], n=Math.max(1,L0.length), need=dr?1:S.each;
    sel=sel.filter(c=>L0.includes(c)); const side=L.land?(L.low?190:Math.min(300,L.w*.24)):0, gw=L.bw-side-(side?10:0), tr=L.land?0:Math.ceil(S.N/2)*(L.H<640?38:46)+6, dk=L.land?(L.low?84:120):L.H<640?128:150, gh=L.ch-dk-tr-(tr?16:8);
    let best=[1,0]; for(let k=1;k<=n;k++){ const rw=Math.ceil(n/k), cw=(gw-(k-1)*8)/k, ch=(gh-(rw-1)*8)/rw, s=Math.min(cw,ch*(L.land?.92:.86)); if(s>best[1]) best=[k,s]; } const k=best[0], rw=Math.ceil(n/k), ch=Math.min((gh-(rw-1)*8)/rw,L.land?250:210), cw=Math.min((gw-(k-1)*8)/k,190), tx=ch>=128&&cw>=96;
    const f=sel[sel.length-1]||(hint&&L0.includes(hint)?hint:''), ok=mine&&sel.length===need, wait=dr?(mine?'':esc(S.seats[S.ord[S.oi]].name)+' đang chọn…'):ME<0?'Mọi người đang chọn kín…':S.picks[ME]?'Chờ '+S.picks.map((p,i)=>p?'':esc(S.seats[i].name)).filter(Boolean).join(', ')+'…':'';
    const head=dr?(mine?'Đến lượt bạn: chọn 1 vận động viên':wait):mine?`Chọn kín ${need===2?'2 vận động viên':'1 vận động viên'} chạy chặng ${S.race+1}`:wait, taken=dr&&f&&S.row.find(z=>z.c===f).p>=0;
    const team=S.seats.map((s,i)=>`<div class="p${dr&&S.ord[S.oi]===i?' cur':''}" style="--c:${mau(i)}"><span class="pn"><b>${esc(s.name)}</b><em>${dr?(S.ord.slice(S.oi).filter(z=>z===i).length?'':'xong'):S.picks[i]?'đã chọn':''} ${S.race>=0?S.score[i]+' điểm':''}</em></span><span class="tm">${S.teams[i].map(c=>`<i data-c="${c}" class="${dr||S.hands[i].includes(c)?'':'z'}">${img(c)}</i>`).join('')}</span></div>`).join('');
    return `<div class="vd-ch${L.land?' land':''}${L.low?' low':''}" style="--k:${k};--cw:${Math.floor(cw)}px;--rh:${Math.floor(ch)}px;--dk:${dk}px;--sd:${side}px;--tr:${tr}px"><div class="gr${tx?'':' gon'}">${L0.map(c=>card(c,{on:sel.includes(c),p:dr?S.row.find(z=>z.c===c).p:-1})).join('')||`<p class="xem">${wait}</p>`}</div><div class="tms">${team}</div>
      <div class="dk"><div class="qq"><p class="${mine?'go':''}">${head}</p><p class="mm">${f?`<b>${C[f].n}.</b> ${C[f].d}`:dr?'Chạm vào một nhân vật để xem năng lực.':`${G.TRACK[S.race%2]}: nhất ${G.GOLD[S.race]} điểm, nhì ${G.SILVER[S.race]} điểm.${S.race%2?' Có sao, đá vấp và mũi tên.':''}`}</p></div>${mine?`<button class="b pri" data-ok="1" ${ok&&!taken?'':'disabled'}><span>${dr?'Chọn':'Ra sân'}</span></button>`:''}</div></div>`; }

  /* ---------- bảng nổi ---------- */
  const box=(h,cls)=>`<div class="vd-ov"><div class="bx ${cls||''}">${h}</div></div>`, dong='<button class="b pri" data-x="1"><span>Đóng</span></button>';
  const info=c=>`<div class="if">${img(c)}<div><h3>${C[c].n}</h3><i>${C[c].a}</i><p>${C[c].d}</p>${C[c].g?`<p class="g">${C[c].g}</p>`:''}</div></div>`;
  function overlay(S,ME){ if(view){ if(view.c) return box(view.c.map(info).join('')+dong); return box('<h2>36 vận động viên</h2><div class="al">'+G.KEYS.map(info).join('')+'</div>'+dong,'to'); }
    if(run||W&&S.race!==W.race&&S.step==='race') return ''; const P=S.step==='race'?S.pend:null;
    if(P&&P.p===ME&&(P.k==='egg'||P.k==='twi')) return box(`<h2>${P.k==='egg'?'Quả Trứng nở ra ai?':'Song Sinh giống ai?'}</h2><div class="ch3">${P.o.filter(Boolean).map(c=>`<button class="c" data-v="${c}">${img(c)}<b>${C[c].n}</b><span>${C[c].s}</span></button>`).join('')}</div>${P.o.includes('')?'<button class="b" data-v=""><span>Không lấy</span></button>':''}`);
    if((S.step==='raceend'||S.phase==='over')&&S.res) return result(S,ME); return ''; }
  function result(S,ME){ const r=S.res, over=S.phase==='over', rk=S.score.map((v,i)=>i).sort((a,b)=>S.score[b]-S.score[a]), xep=r.rs.map((x,i)=>i).sort((a,b)=>(r.rs[a].place||9)-(r.rs[b].place||9)||!!r.rs[a].out-!!r.rs[b].out||r.rs[b].pos-r.rs[a].pos);
    const dau=r.fin.map((i,k)=>`<div class="bu b${k+1}">${img(r.rs[i].c)}<b>${k?'Nhì':'Nhất'} · +${(k?G.SILVER:G.GOLD)[r.no]}</b><small>${C[r.rs[i].c].n}<br>${esc(S.seats[r.rs[i].p].name)}</small></div>`).join('');
    return box(`<h2>${over?S.winners.map(i=>esc(S.seats[i].name)).join(', ')+' thắng!':'Hết chặng '+(r.no+1)}</h2><div class="pd">${dau||'<p>Không ai về đích.</p>'}</div>
      <table><tr><th></th><th>Chặng này</th><th>Tổng</th></tr>${rk.map(i=>`<tr class="${i===ME?'me':''}"><td><span class="tn"><i style="background:${mau(i)}"></i>${xep.filter(k=>r.rs[k].p===i).map(k=>img(r.rs[k].c)).join('')}<b>${esc(S.seats[i].name)}</b></span></td><td>+${r.gain[i]}${r.br[i]?` <small>(${r.br[i]} đồng)</small>`:''}</td><td><b>${S.score[i]}</b></td></tr>`).join('')}</table>
      ${over?(api.mode()!=='client'&&ME>=0?'<button class="b pri" data-again="1"><span>Chơi ván mới</span></button>':'<p class="w">Chờ chủ phòng mở ván mới</p>'):ME>=0&&!S.ready[ME]?`<button class="b pri" data-next="1"><span>Chặng ${r.no+2}: ${G.TRACK[(r.no+1)%2]}</span></button>`:`<p class="w">Chờ ${S.seats.filter((p,i)=>!S.ready[i]).map(p=>esc(p.name)).join(', ')}…</p>`}`,'kq'); }

  function draw(){ const S=GS, ME=api.me(); if(!root||!S) return; L=measure(); root.style.height=L.H+'px'; root.style.setProperty('--tb',L.tb+'px'); root.className=(L.land?'land':'doc')+(L.low?' low':'')+(!L.land&&L.rh<36?' be':'')+(L.land&&!L.low&&L.H<530?' lun':'');
    const race=!!W&&(S.step==='race'||S.step==='raceend'||S.phase==='over'||run), k=race?'r'+W.race+L.k+W.wild:'p'+L.k; const st=(race?'race':S.step)+S.oi+S.round+S.race; if(st!==lastStep){ lastStep=st; if(!race){ sel=[]; hint=''; } }
    if(k!==key){ key=k; root.innerHTML=`<div class="vd-nt"><p role="status"></p><span></span><button data-all="1">Nhân vật</button></div>`+(race?`<div class="vd-bd ${W.wild?'wild':'mild'}" style="width:${L.bw}px;height:${L.bh}px">${board()}<div class="vd-md n${W.rs.length}" style="${mid()}"><div class="vd-ls"></div><div class="vd-an"></div>${L.land?'<div class="vd-dk"></div>':''}</div></div>${L.land?'':`<div class="vd-dk" style="height:${L.dk}px"></div>`}`:'<div class="vd-pk"></div>')+'<div class="vd-o"></div>'; if(race){ place(); if(said) root.querySelector('.vd-an').innerHTML=said; } }
    const no=race?W.no:Math.max(0,S.race); set('.vd-nt p',esc(S.log[0]||'')); set('.vd-nt span',S.step==='draft'&&!race?`Chọn đội <b>${S.round}/${S.rounds}</b>`:`Chặng <b>${no+1}/4</b>${L.w>430?' · '+G.TRACK[no%2]:''}`);
    if(race){ chips(); dock(); } else set('.vd-pk',pickScreen(S,ME)); set('.vd-o',overlay(S,ME)); }
  function render(S,ME,a){ api=a; const moi=GS&&(S.race<0&&GS.race>=0||S.pend&&GS.pend&&S.qn<GS.qn); GS=S; window.__GS=S;
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="vd"></div>'; root=document.getElementById('vd'); root.addEventListener('click',click); document.body.classList.add('vdg'); }
    if(moi){ clearTimeout(tmr); W=null; q=[]; run=false; key=''; view=null; } L=measure(); if(S.R) sync(S); draw(); if(ME>=0&&!run) bao(S,ME); else if(ME>=0) setTimeout(()=>{ if(GS&&!run) bao(GS,api.me()); },1500); }
  /* tới lượt mình */
  function bao(S,ME){ const k=S.phase!=='play'?'':S.step==='draft'&&S.ord[S.oi]===ME?'d'+S.round+S.oi:S.step==='race'&&S.pend&&S.pend.p===ME&&(S.pend.k==='go'||S.pend.k==='which')?'r'+S.pend.q:''; if(k&&k!==myKey) sfx('turn'); if(k) myKey=k;
    if(S.phase==='over'&&myKey!=='het'){ myKey='het'; sfx(S.winners.includes(ME)?'win':'lose'); } }

  function click(ev){ const S=GS, ME=api.me(), f=s=>ev.target.closest(s); let b; try{ SFX.init(); }catch(x){}
    if(f('[data-x]')||ev.target.classList.contains('vd-ov')&&view){ view=null; return draw(); } if(f('[data-all]')){ view={}; return draw(); } if(f('[data-again]')) return api.rematch();
    if((b=f('.vd-ls [data-r]'))){ const r=W.rs[+b.dataset.r]; view={c:[r.c].concat(r.cp)}; return draw(); } if((b=f('.tm [data-c]'))){ view={c:[b.dataset.c]}; return draw(); }
    if((b=f('.gr [data-c]'))){ const c=b.dataset.c, dr=S.step==='draft', mine=dr?S.ord[S.oi]===ME:ME>=0&&!S.picks[ME]; sfx('pop'); hint=c; if(mine&&!(dr&&S.row.find(z=>z.c===c).p>=0)){ const n=dr?1:S.each; if(sel.includes(c)) sel=sel.filter(z=>z!==c); else sel=sel.concat(c).slice(-n); } else if(dr) sel=[]; return draw(); }
    if(ME<0) return; if(f('[data-next]')) return api.act({t:'next'}); if(f('[data-ok]')&&sel.length) return api.act(S.step==='draft'?{t:'draft',c:sel[0]}:{t:'pick',c:sel.slice()});
    if((b=f('[data-v]'))&&S.pend&&S.pend.p===ME&&!run){ const v=S.pend.o.find(z=>String(z)===b.dataset.v); if(v!==undefined){ sfx('pop'); api.act({t:'ans',q:S.pend.q,v}); } } }
  let rt=0; const again=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(root&&api&&GS&&document.body.classList.contains('ingame')) draw(); },120); }; addEventListener('resize',again); addEventListener('fullscreenchange',again);
  return {render,tickView(){},busy};
})();
/* 3 người: chọn chơi thường (mỗi người 1 vận động viên mỗi chặng) hoặc đội đôi (mỗi người 2). Chủ phòng chọn, người trong phòng thấy. */
const VDBAN=(()=>{ const KEY='vd-kieu'; let tam='', ve=null; const get=()=>{ try{ return localStorage.getItem(KEY)||tam; }catch(e){ return tam; } }, set=v=>{ tam=v; try{ localStorage.setItem(KEY,v); }catch(e){} };
  const ta=n=>n===2?'2 người: mỗi bên chọn 8 vận động viên, mỗi chặng cho 2 người chạy.':n===3?'':'Mỗi người chọn 4 vận động viên, mỗi chặng cho 1 người chạy.';
  const html=n=>`<div class="vd-ban"><h3>Đội hình</h3>${n===3?`<div class="bs2" role="radiogroup">${[['','Thường','1 người mỗi chặng'],['doi','Đội đôi','2 người mỗi chặng']].map(([k,t,s])=>`<div role="radio" tabindex="0" aria-checked="${k===get()}" class="nb${k===get()?' on':''}" data-kieu="${k}">${t}<small>${s}</small></div>`).join('')}</div>`:`<p>${ta(n)}</p>`}</div>`;
  const cham=e=>{ const x=e.target.closest&&e.target.closest('#tb-box [data-kieu]'); if(x&&ve&&x.dataset.kieu!==get()){ set(x.dataset.kieu); ve(); } }; document.addEventListener('click',cham); document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#tb-box [data-kieu]')){ e.preventDefault(); cham(e); } });
  return {noi:c=>{ c.setup={html,bind:(b,n,re)=>{ ve=re; },share:()=>({kieu:get()}),view:v=>`<div class="vd-ban"><h3>Đội hình</h3><p>3 người: ${v&&v.kieu==='doi'?'đội đôi, mỗi chặng 2 người chạy':'mỗi chặng 1 người chạy'}. 2 người: mỗi bên 2 người chạy.</p></div>`}; c.newGame=(s,t)=>VDV.newGame(s,t,get()); return c; }}; })();
