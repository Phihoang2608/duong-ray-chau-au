/* ===================== GIAO DIỆN ĐẢO KHAI HOANG ===================== */
const KHUI=(()=>{
  // Narrow game-only override: the local Baloo 2 Vietnamese/Latin font is already
  // declared by index.html. Keep each existing size, weight, line height and color.
  const fontStyle=document.createElement('style');
  fontStyle.id='kh-unified-font';
  fontStyle.textContent=`
    body, body button, body input, body select, body textarea,
    #kh#kh#kh, #kh#kh#kh *,
    #khtip, .kbn, .kturn, .kcx,
    #kdsc#kdsc, #kdsc#kdsc *, #kdst#kdst, #kdst#kdst *,
    #kvic#kvic, #kvic#kvic *, #krev#krev, #krev#krev *,
    #ktrd#ktrd, #ktrd#ktrd *, #kh-player-detail, #kh-player-detail *,
    #tb-box#tb-box, #tb-box#tb-box *, .tb-top, .tb-top *,
    .kh-prod-flight, .kh-prod-flight *, .kh-prod-receipt, .khm-map, .khm-map * {
      font-family:"KhFont","Baloo 2",Arial,sans-serif!important;
    }
    #kh#kh #khd .kh-robber-layer{pointer-events:none;animation:none!important}
  `;
  document.head.appendChild(fontStyle);
  let robberLayoutKey='', robberLayout=null;
  const PC=['#e11d48','#2563eb','#16a34a','#f8fafc'];
  const A=KHART, R=A.R;
  let f1=v=>Math.round(v*10)/10, lastVp={}, lastArgs=null, root=null, prevAw={}, pop=null, mode=null, robH=null, lastEv=null, tg=0, tw=3, og=0, oq=1, ow=3, on=1, ot=-1, dsel=null, DP=[], boardSig='', sayTxt='', sayUntil=0, sayTm=null, dsc=[0,0,0,0,0];
  const KH_TIP={knight:'Hiệp sĩ: dời kẻ cướp sang ô khác và lấy trộm 1 lá của người có nhà ở ô đó. Ai dùng từ 3 hiệp sĩ trở lên và nhiều nhất sẽ nhận Quân đội mạnh nhất (+2 điểm).',vp:'Điểm thưởng: mỗi thẻ được +1 điểm ẩn, không cần dùng. Đủ điểm là thắng.',road:'Làm đường: xây ngay 2 đường miễn phí.',plenty:'Được mùa: lấy 2 tài nguyên bất kỳ từ ngân hàng.',mono:'Độc quyền: chọn 1 loại tài nguyên, mọi người phải đưa bạn toàn bộ số lá loại đó.'};
  const TIP_LR=mx=>`Đường dài nhất (+2 điểm): có chuỗi đường liền nhau dài từ 5 đoạn trở lên và dài hơn mọi người. Hiện cao nhất: ${mx}. Ai vượt qua sẽ lấy giải.`, TIP_LA=mk=>`Quân đội mạnh nhất (+2 điểm): đã dùng từ 3 hiệp sĩ trở lên và nhiều hơn mọi người. Hiện cao nhất: ${mk}. Ai vượt qua sẽ lấy giải.`;
  function zoomInit(){ const frame=root.querySelector('.frame'), svgs=[root.querySelector('#khs'),root.querySelector('#khd')], base=svgs[0]; if(!frame||!base) return;
    const Z={s:1,x:VB.minX,y:VB.minY,moved:false}, ptrs=new Map(); let pinch=null;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const apply=()=>{ const w=VB.w/Z.s, h=VB.h/Z.s; Z.x=w>=VB.w?VB.minX+(VB.w-w)/2:clamp(Z.x,VB.minX,VB.minX+VB.w-w); Z.y=h>=VB.h?VB.minY+(VB.h-h)/2:clamp(Z.y,VB.minY,VB.minY+VB.h-h); const v=Z.x+' '+Z.y+' '+w+' '+h; svgs.forEach(e=>e.setAttribute('viewBox',v)); frame.classList.toggle('zoomed',Z.s>1.02); frame.classList.toggle('zout',Z.s<.98); const rb=root.querySelector('[data-z=reset]'); if(rb){ rb.textContent=Math.round(Z.s*100)+'%'; rb.classList.toggle('on',Math.abs(Z.s-1)>.02); } };
    const toSvg=(cx,cy)=>{ const m=base.getScreenCTM(); if(!m) return {x:Z.x,y:Z.y}; const q=new DOMPoint(cx,cy).matrixTransform(m.inverse()); return {x:q.x,y:q.y}; };
    const zoomAt=(ns,cx,cy)=>{ ns=clamp(ns,.65,4.5); if(Math.abs(ns-1)<.04) ns=1; const p=toSvg(cx,cy), r=Z.s/ns; Z.x=p.x-(p.x-Z.x)*r; Z.y=p.y-(p.y-Z.y)*r; Z.s=ns; apply(); };
    const center=()=>{ const r=frame.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
    root.querySelector('.kzm').addEventListener('click',e=>{ const b=e.target.closest('[data-z]'); if(!b) return; e.stopPropagation(); const k=b.dataset.z; if(k==='reset'){ Z.s=1; Z.x=VB.minX; Z.y=VB.minY; apply(); } else { const c=center(); zoomAt(Z.s*(k==='in'?1.5:1/1.5),c[0],c[1]); } });
    frame.addEventListener('pointerdown',e=>{ if(e.isPrimary) ptrs.clear(); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); Z.moved=false; if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:Z.s}; Z.moved=true; } });
    frame.addEventListener('pointermove',e=>{ const o=ptrs.get(e.pointerId); if(!o) return;
      if(ptrs.size===2&&pinch){ ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); const [a,b]=[...ptrs.values()], d=Math.hypot(a.x-b.x,a.y-b.y)||1; zoomAt(pinch.s*d/pinch.d,(a.x+b.x)/2,(a.y+b.y)/2); Z.moved=true; return; }
      const dx=e.clientX-o.x, dy=e.clientY-o.y; if(Z.s>1.02&&e.pointerType!=='mouse'||Z.s>1.02&&e.buttons===1){ if(Math.abs(dx)+Math.abs(dy)>0){ const m=base.getScreenCTM(); if(m){ Z.x-=dx/m.a; Z.y-=dy/m.d; apply(); } if(Math.hypot(dx,dy)>0) Z.mv=(Z.mv||0)+Math.hypot(dx,dy); if(Z.mv>14) Z.moved=true; } ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); } });
    const up=e=>{ ptrs.delete(e.pointerId); if(ptrs.size<2) pinch=null; if(!ptrs.size) Z.mv=0; };
    window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true); frame.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse') up(e); });
    frame.addEventListener('click',e=>{ if(Z.moved){ e.stopPropagation(); e.preventDefault(); Z.moved=false; } },true);
    frame.addEventListener('wheel',e=>{ if(!(e.ctrlKey||e.metaKey||Z.s>1)&&!e.shiftKey) return; e.preventDefault(); zoomAt(Z.s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY); },{passive:false}); }
  function tipInit(){ if(document.getElementById('khtip')) return; const tip=document.createElement('div'); tip.id='khtip'; document.body.appendChild(tip);
    const show=el=>{ tip.textContent=el.dataset.tip; tip.style.display='block'; const r=el.getBoundingClientRect(), tw=tip.offsetWidth, th=tip.offsetHeight; let x=r.left+r.width/2-tw/2; x=Math.max(6,Math.min(innerWidth-tw-6,x)); let y=r.top-th-10; if(y<6) y=r.bottom+10; tip.style.left=x+'px'; tip.style.top=y+'px'; };
    const hide=()=>{ tip.style.display='none'; };
    document.addEventListener('pointerover',e=>{ if(e.pointerType==='mouse'){ const el=e.target.closest&&e.target.closest('[data-tip]'); if(el) show(el); } });
    document.addEventListener('pointerout',e=>{ if(e.pointerType==='mouse'&&e.target.closest&&e.target.closest('[data-tip]')) hide(); });
    document.addEventListener('pointerdown',e=>{ const el=e.target.closest&&e.target.closest('[data-tip]'); if(el) show(el); else hide(); });
    ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{ if(e.pointerType!=='mouse') hide(); }));
    document.addEventListener('scroll',hide,true); window.addEventListener('blur',hide);
    document.addEventListener('click',e=>{ if(pop&&!(e.target.closest&&e.target.closest('.pop,.kh-trade-compose,#ktrd,.kh-board-tools,[data-kh-panel],[data-k],[data-a="res"],[data-a="pop"],[data-a="offerto"]'))){ pop=null; if(lastArgs) render(...lastArgs); } },true); }
  // Một thanh duy nhất cho hướng dẫn lượt, sự kiện và nhật ký.
  let noticeStatus='', noticeGame=null, noticeItems=[];
  function renderNotice(S,st,api){
    if(!root||!S)return;
    const viewKey=S.t0+'|'+(lastArgs?lastArgs[1]:-1);
    if(noticeGame!==viewKey){noticeGame=viewKey;noticeItems=[];sayTxt='';sayUntil=0;clearTimeout(sayTm);}
    noticeStatus=st;
    const waiting=!!diceAnim, log=Array.isArray(S.log)?S.log:[], me=lastArgs?lastArgs[1]:-1, o=S.offer;
    const knight=!!S.kn&&S.step==='robber', seven=!knight&&!!S.rolled&&S.dice&&S.dice[0]+S.dice[1]===7&&(S.step==='discard'||S.step==='robber'), own=me>=0&&S.turn===me&&S.phase==='play'&&!o&&!seven;
    const notice=root.querySelector('.kh-notice'), cta=root.querySelector('.kh-notice-offer');
    notice.classList.toggle('kh-notice-own',own);notice.classList.toggle('kh-notice-seven',seven);notice.classList.toggle('kh-notice-trade',!!o);cta.hidden=!o;
    let status=waiting?'Xúc xắc đang lăn':(st||'Chờ lượt');
    if(o)status=o.from===me?'Bạn đang đề nghị trao đổi':api.esc(S.seats[o.from].name)+' muốn trao đổi';
    else if(pendingOffer)status='Đang gửi yêu cầu trao đổi…';
    else if(seven)status='Ra số 7!'+(waiting?'':' · '+(st||'').replace(/^Ra 7!\s*/,''));
    else if(knight)status=S.turn!==me?api.esc(S.seats[S.turn].name)+' dùng thẻ Hiệp sĩ':'Dùng thẻ Hiệp sĩ · '+(robH!=null?'Chọn người lấy 1 lá':'Chọn ô dời kẻ cướp');
    else if(own&&!waiting&&!/^Đến lượt bạn/.test(status))status='Đến lượt bạn · '+status.replace(/^Lượt của bạn · /,'');
    const msg=waiting?'Đang lăn xúc xắc…':(pendingOffer?'Chờ chủ phòng xác nhận…':Date.now()<sayUntil&&sayTxt?sayTxt:(log[0]?api.esc(log[0]):'Ván đấu đang diễn ra.'));
    setH(root.querySelector('.kh-notice-status'),status);
    const node=root.querySelector('.kh-notice-message');if(node.__h!==msg){setH(node,msg);node.scrollLeft=0;}
    if(!waiting&&msg&&noticeItems[0]!==msg){noticeItems.unshift(msg);noticeItems=noticeItems.slice(0,18);}
    const hist=[...new Set([...noticeItems,...log.slice(waiting?1:0,18).map(x=>api.esc(x))])].slice(0,18);
    setH(root.querySelector('.kh-notice-log'),hist.map(x=>'<li>'+x+'</li>').join(''));
  }
  function say(m){
    sayTxt=m;sayUntil=Date.now()+4200;clearTimeout(sayTm);
    if(lastArgs)renderNotice(lastArgs[0],noticeStatus,lastArgs[2]);
    sayTm=setTimeout(()=>{sayTxt='';sayUntil=0;if(lastArgs)renderNotice(lastArgs[0],noticeStatus,lastArgs[2]);},4250);
  }
  const $=s=>document.querySelector(s);
  const VB={minX:-372,minY:-362,w:744,h:724};
  const X=v=>v*R;
  // Chỉ hiện vị trí xây hợp lệ và đủ vật liệu; bảng công thức vẫn là lối tắt lọc.
  function buildReady(S,ME){ const P=ME>=0?S.P[ME]:null, main=!!P&&S.turn===ME&&S.phase==='play'&&S.step==='main'&&!S.offer;
    return {road:main&&P.roads>0&&(S.free>0||KH.canPay(P,KH_COST.road)),town:main&&P.towns>0&&KH.canPay(P,KH_COST.town),city:main&&P.cities>0&&KH.canPay(P,KH_COST.city)}; }
  // The tile number is immovable. Only the robber searches for space among pieces.
  function robberPosition(S,h){
    const H=KH.HEX,V=KH.V,E=KH.E,cx=X(H[h].x),cy=X(H[h].y),numbered=!!S.hex[h].num;
    const rect=(x,y,w,t)=>[x-w,y-t,x+w,y+t];
    const cross=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
    const inside=(x,y,r)=>Math.abs(x)<=r*.866&&Math.abs(y)+Math.abs(x)*.577<=r;
    const circleRect=(b,x,y,r)=>Math.hypot(x-Math.max(b[0],Math.min(x,b[2])),y-Math.max(b[1],Math.min(y,b[3])))<r;
    // Exact projected bounds of house/city art, including 7% high contrast, glow and clearance.
    const houses=V.flatMap((v,i)=>{const o=S.vo[i];if(!o)return [];const x=X(v.x)-cx,y=X(v.y)-cy;return [[x-(o.city?35:23),y-(o.city?43:29),x+(o.city?35:23),y+(o.city?29:21)]];});
    // Roads use rotated sprite bounds, not a wide bounding box.
    const roads=E.flatMap((e,i)=>{if(S.eo[i]<0)return [];const a=V[e.a],b=V[e.b],dx=X(b.x-a.x),dy=X(b.y-a.y),len=Math.hypot(dx,dy),w=Math.min(len-14,46);return [{x:X((a.x+b.x)/2)-cx,y:X((a.y+b.y)/2)-cy,u:dx/len,v:dy/len,w:w*.55+2,t:w*.26+3}];});
    const roadRect=(b,o)=>{
      const x=(b[0]+b[2])/2-o.x,y=(b[1]+b[3])/2-o.y,hw=(b[2]-b[0])/2,hh=(b[3]-b[1])/2,u=Math.abs(o.u),v=Math.abs(o.v);
      return Math.abs(x)<hw+o.w*u+o.t*v&&Math.abs(y)<hh+o.w*v+o.t*u&&Math.abs(x*o.u+y*o.v)<o.w+hw*u+hh*v&&Math.abs(-x*o.v+y*o.u)<o.t+hw*v+hh*u;
    };
    const others=H.flatMap((v,i)=>i!==h&&S.hex[i].num?[[X(v.x)-cx+1.5,X(v.y)-cy+2,24]]:[]);
    const portBounds=KH.PORT_E.flatMap(i=>{const e=E[i],a=V[e.a],b=V[e.b],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,L=Math.hypot(mx,my),ux=mx/L,uy=my/L,px=X(mx+ux*1.08)-cx,py=X(my+uy*1.08)-cy;return [[px-24,py-43,px+24,py+16],rect(px+ux*43,py+uy*43,31,20)];});
    const freeHouseRect=b=>!portBounds.some(o=>cross(b,o))&&!houses.some(o=>cross(b,o))&&!others.some(([x,y,r])=>circleRect(b,x,y,r));
    const freeRect=b=>freeHouseRect(b)&&!roads.some(o=>roadRect(b,o));
    const rb=(x,y,z)=>rect(x,y,25*z+1.5,37*z+1.5);
    const wholly=(b,r)=>inside(b[0],b[1],r)&&inside(b[0],b[3],r)&&inside(b[2],b[1],r)&&inside(b[2],b[3],r);
    const make=(x,y,z)=>({x:cx+x,y:cy+y+15*z,z});
    const candidates=[];
    for(let y=-42;y<=42;y+=3)for(let x=-42;x<=42;x+=3)if(inside(x,y,R-1))
      candidates.push({x,y,score:Math.hypot(x,y)+Math.max(0,Math.abs(y)-18)*.2});
    candidates.sort((a,b)=>a.score-b.score);
    // Own number may be covered. Prefer the full-size figure and the closest
    // safe point inside the selected tile; houses and roads stay unobstructed.
    const choose=(sizes,free)=>{
      for(const z of sizes){
        const p=candidates.find(({x,y})=>{const b=rb(x,y,z);return wholly(b,R+12)&&free(b);});
        if(p)return make(p.x,p.y,z);
      }
      return null;
    };
    const sizes=numbered?[1.02,.96,.90,.84,.78,.72,.66,.60]:[1.224,1.12,1.02,.96,.90,.84,.78,.72,.66,.60];
    const safe=choose(sizes,freeRect)||choose([.84,.78,.72,.66,.60,.54,.48],freeHouseRect);
    if(safe)return safe;
    // Pathological congestion: never send the robber into another tile or
    // hide it. Choose the smallest overlap with houses inside its own tile.
    const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    const z=.60;let best=null;
    for(const p of candidates){const b=rb(p.x,p.y,z);if(!wholly(b,R+12))continue;
      const score=houses.reduce((sum,o)=>sum+overlap(b,o)*20,0)+portBounds.reduce((sum,o)=>sum+overlap(b,o)*8,0)+roads.filter(o=>roadRect(b,o)).length*20+p.score;
      if(!best||score<best.score)best={...p,score};
    }
    return best?make(best.x,best.y,z):make(0,0,z);
  }
  // A persistent SVG group avoids restarting or cutting off the move when
  // an unrelated state update redraws the board. Coordinates are SVG units.
  function syncRobber(layer,S,np){
    const blocked=S.robber,tile=S.hex[blocked],last=layer.__robberView;
    const next={game:S.t0,h:blocked,x:+f1(np.x),y:+f1(np.y),z:np.z};
    if(last&&last.game===next.game&&last.h===next.h&&last.x===next.x&&last.y===next.y&&last.z===next.z)return;
    const moving=last&&last.game===next.game&&last.h!==next.h;
    let from=last;
    if(moving){
      try{const m=layer.transform.animVal.getItem(0).matrix;from={x:m.e,y:m.f};}catch(e){}
    }
    const old=layer.querySelector('animateTransform');if(old)old.remove();
    layer.setAttribute('transform','translate('+next.x+' '+next.y+')');
    setH(layer,`<title>Tên cướp${tile.num?' · ô số '+tile.num:''}</title>${A.robber(0,0,next.z)}`);
    layer.__robberView=next;
    if(!moving||window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const a=document.createElementNS('http://www.w3.org/2000/svg','animateTransform');
    const mx=f1(from.x+(next.x-from.x)*.5),my=f1(from.y+(next.y-from.y)*.5-22);
    const attrs={attributeName:'transform',type:'translate',begin:'indefinite',dur:'.72s',values:from.x+' '+from.y+';'+mx+' '+my+';'+next.x+' '+next.y,keyTimes:'0;.5;1',calcMode:'spline',keySplines:'.3 0 .65 1;.25 0 .3 1',fill:'remove'};
    Object.entries(attrs).forEach(([k,v])=>a.setAttribute(k,v));
    layer.appendChild(a);
    a.addEventListener('endEvent',()=>a.remove(),{once:true});
    try{a.beginElement();}catch(e){a.remove();}
  }
  function dynSVG(S,ME,ev){ const H=KH.HEX, V=KH.V, E=KH.E, my=S.turn===ME&&S.phase!=='over'; let s=''; const ready=buildReady(S,ME), show=k=>ready[k]&&(!mode||mode===k||(k==='road'&&S.free>0));
    if (ev&&ev.k==='roll'){ const sum=ev.d[0]+ev.d[1]; S.hex.forEach((h,i)=>{ if(h.num===sum) s+=`<polygon points="${A.hexPts(X(H[i].x),X(H[i].y),R-3)}" class="hot ${i===S.robber?'blocked':''}"/>`; }); }
    if (my && S.step==='robber' && robH==null) S.hex.forEach((h,i)=>{ if(i!==S.robber) s+=`<polygon points="${A.hexPts(X(H[i].x),X(H[i].y),R-4)}" class="pickh" data-h="${i}"/>`; });
    if (robH!=null) s+=`<polygon points="${A.hexPts(X(H[robH].x),X(H[robH].y),R-4)}" class="pickh on"/>`;
    // Dim the blocked terrain below buildings. Its number remains at the tile center.
    const blocked=S.robber,tile=S.hex[blocked],ctr=H[blocked],cx=X(ctr.x),cy=X(ctr.y);
    const layoutKey=blocked+'|'+S.vo.map(o=>o?(o.city?'c':'h'):'-').join('')+'|'+S.eo.map(o=>o>=0?'1':'0').join('')+'|'+S.hex.map(h=>h.num?'1':'0').join('');
    if(layoutKey!==robberLayoutKey){robberLayout=robberPosition(S,blocked);robberLayoutKey=layoutKey;}
    s+=`<polygon points="${A.hexPts(cx,cy,R-2)}" class="rdim" pointer-events="none"><title>Ô bị tên cướp chặn</title></polygon>`;
    E.forEach((e,i)=>{ const o=S.eo[i]; if(o<0) return; const a=V[e.a], b=V[e.b]; s+=`<g class="${ev&&ev.k==='road'&&ev.e===i?'newp':''}">${A.road(X(a.x),X(a.y),X(b.x),X(b.y),PC[o])}</g>`; });
    if (my){ const wantRoad=(S.phase==='setup'&&S.step==='road')||show('road');
      if (wantRoad) E.forEach((e,i)=>{ if(KH.roadOK(S,ME,i)){ const a=V[e.a], b=V[e.b], mx=X((a.x+b.x)/2), my=X((a.y+b.y)/2), dx=X(b.x-a.x),dy=X(b.y-a.y), len=Math.hypot(dx,dy)||1; s+=`<line x1="${f1(X(a.x*.8+b.x*.2))}" y1="${f1(X(a.y*.8+b.y*.2))}" x2="${f1(X(a.x*.2+b.x*.8))}" y2="${f1(X(a.y*.2+b.y*.8))}" class="spot kh-road-guide" style="--pc:${PC[ME]}"/><line x1="${f1(X(a.x*.76+b.x*.24))}" y1="${f1(X(a.y*.76+b.y*.24))}" x2="${f1(X(a.x*.24+b.x*.76))}" y2="${f1(X(a.y*.24+b.y*.76))}" class="ehit" data-e="${i}"/><circle class="kh-build-mark kh-road-mark" cx="${mx}" cy="${my}" r="9" data-e="${i}" style="--pc:${PC[ME]}"><title>Xây đường</title></circle><path class="kh-build-glyph" d="M${mx-dx/len*5} ${my-dy/len*5} L${mx+dx/len*5} ${my+dy/len*5}"/>`; } }); }
    V.forEach((v,i)=>{ const o=S.vo[i]; if(!o) return; const fresh=ev&&(ev.k==='town'||ev.k==='city')&&ev.v===i; const canUp=show('city')&&o.p===ME&&!o.city;
      s+=`<g class="${fresh?'newp':''}" ${canUp?`data-c="${i}" style="cursor:pointer"`:''}>${A.house(X(v.x),X(v.y),PC[o.p],o.city)}${canUp?`<circle cx="${X(v.x)}" cy="${X(v.y)}" r="19" class="kh-city-ring"/><circle cx="${X(v.x)}" cy="${X(v.y)-22}" r="10" class="kh-build-mark"/><path class="kh-build-glyph" d="M${X(v.x)-5} ${X(v.y)-21} l5 -5 5 5 M${X(v.x)} ${X(v.y)-26} v10"/><circle cx="${X(v.x)}" cy="${X(v.y)-9}" r="30" class="vhit"/><title>Nâng cấp thành phố</title>`:''}</g>`;
      if (fresh) s+=[0,1,2,3,4,5].map(k=>`<circle class="dust" style="--dx:${Math.cos(k)*22}px;--dy:${Math.sin(k)*10}px" cx="${X(v.x)}" cy="${X(v.y)+8}" r="4"/>`).join(''); });
    if (my&&S.phase==='play'&&S.step==='main'&&!S.offer&&ME>=0){ const Pm=S.P[ME];
      KH.PORT_E.forEach((e,i)=>{ const E0=E[e]; if(![E0.a,E0.b].some(v=>S.vo[v]&&S.vo[v].p===ME)) return; const t=S.ports[i]; const ok=t>=0?Pm.res[t]>=2:Pm.res.some(x=>x>=3); if(!ok) return;
        const a=V[E0.a], b=V[E0.b], mx=(a.x+b.x)/2, my2=(a.y+b.y)/2, L=Math.hypot(mx,my2), px=(mx+mx/L*1.08)*R, py=(my2+my2/L*1.08)*R, ang=Math.atan2(my2,mx), cx=px+Math.cos(ang)*43, cy=py+Math.sin(ang)*43;
        s+=`<g class="pglow" data-port="${i}" style="cursor:pointer"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="31" class="pgr"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="34" class="pgh"/><title>Đổi tài nguyên qua ngân hàng</title></g>`; }); }
    if (my){ const wantTown=(S.phase==='setup'&&S.step==='town')||show('town');
      if (wantTown) V.forEach((v,i)=>{ if(KH.townOK(S,ME,i)) s+=`<g data-v="${i}" style="cursor:pointer"><circle cx="${X(v.x)}" cy="${X(v.y)}" r="24" class="vhit"/><circle cx="${X(v.x)}" cy="${X(v.y)}" r="11" class="kh-build-mark" style="--pc:${PC[ME]}"/><path class="kh-build-glyph" d="M${X(v.x)-5} ${X(v.y)} h10 M${X(v.x)} ${X(v.y)-5} v10"/><title>Xây nhà</title></g>`; }); }
    if(tile.num)s+=`<g class="kh-blocked-token" pointer-events="none">${A.token(cx,cy,tile.num)}</g>`;
    return s; }
  // Hiệu ứng tài nguyên chỉ đọc số lá thực tế từ ev.got.
  function prodTarget(seat){
    const card=root&&root.querySelector(`.pl[data-p="${seat}"]`); if(!card) return null;
    const r=card.getBoundingClientRect(); if(r.width<3||r.height<3||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight) return null;
    const count=card.querySelector('.rn2'), cr=count&&count.getBoundingClientRect();
    const visible=cr&&cr.width>0&&cr.height>0&&cr.left>=r.left&&cr.right<=r.right&&cr.top>=r.top&&cr.bottom<=r.bottom;
    return {card,count,x:visible?cr.left+cr.width/2:r.left+r.width/2,y:visible?cr.top+cr.height/2:r.top+r.height*.65,r};
  }
  function prodReceipt(seat,n,target){
    const count=target&&target.count;
    if(count){count.classList.remove('kh-prod-count-pulse');void count.offsetWidth;count.classList.add('kh-prod-count-pulse');const seq=(count.__prodPulse||0)+1;count.__prodPulse=seq;setTimeout(()=>{if(count.__prodPulse===seq)count.classList.remove('kh-prod-count-pulse');},460);}
  }
  function prodFX(S,sum,got,ME){
    if(!Array.isArray(got))return;
    const remaining=got.map(g=>g.slice()), jobs=[], activeHex=new Set(), gameStart=S.t0;
    S.hex.forEach((hx,hi)=>{
      if(hx.num!==sum||hi===S.robber||hx.res>=5)return; const per=new Map();
      KH.HEX[hi].v.forEach(v=>{const o=S.vo[v];if(!o)return;const left=remaining[o.p];if(!left)return;const n=Math.min(o.city?2:1,left[hx.res]||0);if(n<=0)return;left[hx.res]-=n;per.set(o.p,(per.get(o.p)||0)+n);});
      per.forEach((n,seat)=>{jobs.push({hi,seat,n,res:hx.res});activeHex.add(hi);});
    });
    if(!jobs.length)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stillHere=()=>root&&root.isConnected!==false&&lastArgs&&lastArgs[0].t0===gameStart;
    const colors=['#609346','#bd6540','#8fae59','#daba54','#91a5b6'];let ding=false;
    const landed=(job,target)=>{prodReceipt(job.seat,job.n,target);if(target){const el=document.createElement('div');el.className='kh-prod-receipt';el.innerHTML='<span>+'+job.n+'</span><img src="assets/ic-'+job.res+'.webp?v=2026112823y" alt="">';const lane=jobs.filter(j=>j.seat===job.seat).indexOf(job);Object.assign(el.style,{left:Math.max(55,Math.min(innerWidth-55,target.x))+'px',top:Math.max(18,target.y-24-(lane%4)*23)+'px'});document.body.appendChild(el);setTimeout(()=>el.remove(),1900);}if(job.seat===ME&&!ding){ding=true;try{SFX.ding&&SFX.ding();}catch(_){}}};
    setTimeout(()=>{
      if(!stillHere())return;
      if(reduced){jobs.forEach(job=>landed(job,prodTarget(job.seat)));return;}
      // Một ánh sáng nhỏ cho mỗi ô sản xuất, xuất hiện sau khi xúc xắc đã dừng.
      activeHex.forEach(hi=>{const H=KH.HEX[hi],p=svgPt(X(H.x),X(H.y));if(!p)return;const g=document.createElement('div');g.className='kh-prod-tile';const m=root.querySelector('#khd').getScreenCTM(),size=Math.max(20,R*Math.abs(m.a)*1.65);Object.assign(g.style,{left:(p.left+10)+'px',top:(p.top+10)+'px',width:size+'px',height:size+'px'});g.style.setProperty('--wc',colors[S.hex[hi].res]);document.body.appendChild(g);setTimeout(()=>g.remove(),1550);});
      const seats=[...new Set(jobs.map(j=>j.seat))];let begin=null;
      const cleanup=()=>jobs.forEach(j=>{if(j.el)j.el.remove();});
      const frame=now=>{
        if(!stillHere()){cleanup();return;}
        if(begin===null)begin=now;
        const targets=new Map(seats.map(seat=>[seat,prodTarget(seat)]));let pending=false;
        for(let i=0;i<jobs.length;i++){
          const j=jobs[i];if(j.done)continue;
          const delay=850+Math.min(i*180,900);if(now-begin<delay){pending=true;continue;}
          const target=targets.get(j.seat);
          if(!target){if(j.el)j.el.remove();j.done=true;landed(j,null);continue;}
          if(!j.el){
            const H=KH.HEX[j.hi],p=svgPt(X(H.x),X(H.y));if(!p){j.done=true;landed(j,target);continue;}
            j.x=p.left+10;j.y=p.top+10;j.start=now;
            const dist=Math.hypot(target.x-j.x,target.y-j.y);j.duration=Math.min(2400,Math.max(1600,1450+dist*1.1));
            j.el=document.createElement('div');j.el.className='kh-prod-flight';j.el.setAttribute('aria-hidden','true');
            j.el.innerHTML='<img src="assets/ic-'+j.res+'.webp?v=2026112823y" alt=""><b>+'+j.n+'</b>';document.body.appendChild(j.el);
          }
          const t=Math.min(1,(now-j.start)/j.duration), q=t*t*(3-2*t), z=1-q, dx=target.x-j.x,dy=target.y-j.y,len=Math.max(1,Math.hypot(dx,dy));
          const bend=Math.min(62,Math.max(14,len*.16))*(i%2===0?1:-1),nx=-dy/len*bend,ny=dx/len*bend;
          const x=z*z*z*j.x+3*z*z*q*(j.x+dx*.23+nx)+3*z*q*q*(j.x+dx*.78+nx)+q*q*q*target.x;
          const y=z*z*z*j.y+3*z*z*q*(j.y+dy*.23+ny)+3*z*q*q*(j.y+dy*.78+ny)+q*q*q*target.y;
          const scale=t<.18?.65+t/.18*.45:1.1-(t-.18)/.82*.68, alpha=Math.min(1,t/.08,Math.max(0,(1-t)/.05));
          j.el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) scale(${scale.toFixed(3)})`;
          j.el.style.opacity=String(alpha);
          if(t>=1){j.el.remove();j.done=true;landed(j,target);}else pending=true;
        }
        if(pending)requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },reduced?0:820);
  }
  /* Dùng thẻ Hiệp sĩ: chính lá thẻ bay từ ô người dùng ra giữa bàn rồi mờ đi. So số hiệp sĩ đã dùng nên máy nào cũng thấy,
     kể cả khi mạng gộp nhiều nước vào một lần. Không chặn bấm, không đụng tới luật. */
  let knSeen=null;
  function knightFX(S,ME,api){ const v=S.P.map(p=>p.knights||0), old=knSeen; knSeen={t0:S.t0,v}; if(!old||old.t0!==S.t0||old.v.length!==v.length) return;
    const i=v.findIndex((x,k)=>x>old.v[k]); if(i<0) return; const last=document.getElementById('kh-knight-fx'); if(last) last.remove();
    const fr=rectOf('.frame'); if(!fr||fr.width<10) return; const pl=rectOf(`.pl[data-p="${i}"]`), h=Math.round(Math.max(120,Math.min(250,fr.height*.5))), cx=fr.left+fr.width/2, cy=fr.top+fr.height/2;
    const el=document.createElement('div'); el.id='kh-knight-fx'; el.setAttribute('aria-hidden','true'); el.style.cssText=`left:${cx}px;top:${cy}px;--h:${h}px;--pc:${PC[i]}`;
    el.innerHTML=`<div class="kkc">${A.devCard('knight').replace(/khfclip/g,'khfclip-fx')}</div><b>${i===ME?'Bạn':api.esc(S.seats[i].name)} dùng thẻ Hiệp sĩ</b>`; document.body.appendChild(el); keu('dao-kiem',330,.95);   /* keng đúng lúc lá bài dừng lại */
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches, from=pl&&pl.width>3&&!still?`translate(${(pl.left+pl.width/2-cx).toFixed(0)}px,${(pl.top+pl.height/2-cy).toFixed(0)}px) scale(.2)`:'scale(.9)';
    el.firstChild.animate([{transform:from,opacity:0},{transform:'scale(1.06)',opacity:1,offset:.2,easing:'ease-out'},{transform:'scale(1)',opacity:1,offset:.28},{transform:'scale(1)',opacity:1,offset:.82},{transform:'scale(.94)',opacity:0}],{duration:1900,fill:'both',easing:'cubic-bezier(.3,.1,.2,1)'});
    el.lastChild.animate([{opacity:0},{opacity:0,offset:.15},{opacity:1,offset:.27},{opacity:1,offset:.82},{opacity:0}],{duration:1900,fill:'both'});
    setTimeout(()=>el.remove(),1950); }
  let hideMed=null;
  /* ===== Bảng lớn giữa bàn: danh hiệu và bị cướp (Phi 02/01/2027) =====
     Chỉ để xem, không chặn bấm. Nhiều việc xảy ra liền nhau thì hiện lần lượt; lá Hiệp sĩ hiện xong mới tới danh hiệu.
     Danh hiệu soi theo S.longest / S.largest đổi chủ, không theo S.ev: tin "giành Quân đội" bị tin "dùng Hiệp sĩ" ghi đè ngay trong cùng một nước nên trước đây không bao giờ hiện. */
  let bigQ=[], bigT=0, awSeen=null;
  const keu=(n,ms,vol)=>setTimeout(()=>{ try{ SFX.sig&&SFX.sig(n,{vol:vol||.85}); }catch(e){} },ms||0);
  const tat=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function bigClear(){ bigQ=[]; clearTimeout(bigT); bigT=0; document.querySelectorAll('.kh-big').forEach(e=>e.remove()); }
  function big(make,ms){ if(document.hidden) return; if(bigQ.length<3) bigQ.push([make,ms]); if(!bigT) bigNext(document.getElementById('kh-knight-fx')?1500:0); }
  function bigNext(doi){ bigT=setTimeout(()=>{ const x=bigQ.shift(); if(!x){ bigT=0; return; }
      const fr=rectOf('.frame'); if(fr&&fr.width>10){ const el=x[0](), m=x[1]; el.classList.add('kh-big'); el.setAttribute('role','status'); el.style.left=fr.left+fr.width/2+'px'; el.style.top=fr.top+fr.height/2+'px'; document.body.appendChild(el);
        const z=Math.min(1,Math.min(innerWidth-16,fr.width+40)/el.offsetWidth,Math.min(innerHeight-70,fr.height+60)/el.offsetHeight), T=k=>`translate(-50%,-50%) scale(${(z*k).toFixed(3)})`;
        el.animate(tat()?[{transform:T(1),opacity:0},{transform:T(1),opacity:1,offset:.08},{transform:T(1),opacity:1,offset:.92},{transform:T(1),opacity:0}]:[{transform:T(.3),opacity:0},{transform:T(1.08),opacity:1,offset:.09},{transform:T(1),opacity:1,offset:.14},{transform:T(1),opacity:1,offset:.92},{transform:T(.9),opacity:0}],{duration:m,fill:'both',easing:'ease-out'});
        setTimeout(()=>el.remove(),m); } bigNext(x[1]+120); },doi||0); }
  const AWN={lr:['Con đường dài nhất','award-road','dao-road'],la:['Quân đội mạnh nhất','award-army','dao-army']};
  function awardFX(S,ME,api){ const cu=awSeen, nay=awSeen={t0:S.t0,lr:S.longest,la:S.largest}; if(!cu||cu.t0!==S.t0||S.phase==='over'||(S.ev&&S.ev.k==='undo')) return;
    ['lr','la'].forEach(c=>{ const moi=nay[c], truoc=cu[c]; if(moi===truoc) return; const [ten,anh,tieng]=AWN[c], toi=moi===ME&&ME>=0, mat=truoc===ME&&ME>=0, nm=i=>api.esc(S.seats[i].name); if(moi<0&&!mat) return;
      const so=moi<0?0:c==='lr'?S.P[moi].lr:S.P[moi].knights, tu=truoc>=0&&!mat?'từ '+nm(truoc):'';
      say(moi<0?'Đường của bạn bị cắt, mất '+ten:`${toi?'Bạn':'<b>'+nm(moi)+'</b>'} giành ${ten} (+2)${mat?' của bạn':tu?' '+tu:''}`);
      big(()=>{ const el=document.createElement('div'); el.className='kh-aw'+(toi?' toi':'')+(mat?' mat':'');
        el.innerHTML=`<i class="tia"></i><div class="anh"><img src="assets/${anh}.webp?v=2026112823y" alt=""><em><img src="assets/vp-coin.webp?v=2026112823y" alt=""><b>${mat?'−2':'+2'}</b></em></div>
          <div class="chu" style="--pc:${moi>=0?PC[moi]:'#9c1f10'}"><small>${mat?'Bạn bị mất danh hiệu':toi?'Chúc mừng bạn!':'Chúc mừng '+nm(moi)+'!'}</small><b>${ten}</b><span>${moi<0?'Đường của bạn đã bị cắt':mat?nm(moi)+' đã giành mất':so+(c==='lr'?' đoạn đường':' hiệp sĩ')+(tu?' · giành '+tu:'')}</span></div>`;
        keu(tieng,0,.9); mat?keu('dao-buon',650,.8):keu('dao-chuc',650,toi?.95:.7);
        if(toi) setTimeout(()=>{ try{ FX.confetti(innerWidth/2,innerHeight*.4,window.KH_LITE?50:130); }catch(e){} },250);
        if(moi>=0){ const m=root.querySelector(`.pl[data-p="${moi}"] .medal.${c}`); if(m) m.classList.add('land'); const t=root.querySelector(`.pl[data-p="${moi}"] .vtk`); if(t){ t.classList.remove('kpul'); void t.offsetWidth; t.classList.add('kpul'); setTimeout(()=>t.classList.remove('kpul'),700); } }
        return el; },toi||mat?3600:3000); }); }
  function cuopFX(S,ME,ev,api){ const r=stealDisplay(S,ME,ev,api); say(r.message); if(!r.card){ keu('dao-laugh',0,.7); return; }
    const bi=ME>=0&&ME===ev.vic, duoc=ME>=0&&ME===ev.seat, nm=i=>api.esc(S.seats[i].name), ai=(i,t)=>`<div class="ai" style="--pc:${PC[i]}">${avt(S,i,api,'s')}<b>${i===ME?'Bạn':nm(i)}</b><small>${t}</small></div>`;
    big(()=>{ const el=document.createElement('div'); el.className='kh-cuop'+(bi?' bi':'');
      el.innerHTML=`<div class="td"><img src="assets/robber.webp?v=2026112823y" alt=""><b>${bi?'Bạn bị cướp 1 '+KH_RES[ev.r]+'!':duoc?'Bạn cướp được 1 '+KH_RES[ev.r]+'!':nm(ev.vic)+' bị cướp!'}</b></div><div class="hg">${ai(ev.vic,'mất 1 lá')}<div class="duong">${r.card}</div>${ai(ev.seat,'lấy 1 lá')}</div>`;
      keu('dao-laugh',0,.8); if(bi) keu('dao-cuop',0,.9);
      const la=el.querySelector('.kh-steal-card'), K=(x,z,g,o,f)=>({transform:`translateX(${x}px) scale(${z}) rotate(${g}deg)`,opacity:o,...(f?{offset:f}:{})}); if(!tat()) la.animate([K(-58,.5,-14,0),K(-40,1,-6,1,.22),K(-40,1,-6,1,.4),K(40,1,8,1,.72),K(40,1,8,1)],{duration:1900,fill:'both',easing:'ease-in-out'});
      if(bi){ const d=document.createElement('div'); d.className='kh-big-do'; document.body.appendChild(d); d.animate([{opacity:0},{opacity:1,offset:.12},{opacity:.35,offset:.5},{opacity:0}],{duration:1500,fill:'both'}); setTimeout(()=>d.remove(),1500);
        const o=root.querySelector(`.pl[data-p="${ME}"]`); if(o&&!tat()) o.animate([0,-7,7,-5,5,-2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:520}); }
      return el; },bi||duoc?2900:2000); }
  function stealDisplay(S,ME,ev,api){
    const thief=api.esc(S.seats[ev.seat].name), victim=api.esc(S.seats[ev.vic].name);
    if(!Number.isInteger(ev.r)||ev.r<0||ev.r>=KH_RES.length)return {message:'<b>'+victim+'</b> không có lá nào để lấy',card:null};
    const involved=ME>=0&&(ME===ev.seat||ME===ev.vic);
    const card=involved?A.resCard(ev.r):A.devBack();
    const message=ME===ev.vic?'<b>'+thief+'</b> lấy của bạn 1 '+KH_RES[ev.r]:
      ME===ev.seat?'Bạn lấy được 1 '+KH_RES[ev.r]+' của <b>'+victim+'</b>':
      '<b>'+thief+'</b> lấy 1 lá của <b>'+victim+'</b>';
    return {message,card:`<div class="kstealc kh-steal-card" aria-label="${involved?'1 '+KH_RES[ev.r]:'1 tài nguyên úp'}">${card}</div>`};
  }
  function svgPt(x,y){ const svg=root.querySelector('#khd'); if(!svg) return null; const m=svg.getScreenCTM(); if(!m) return null; return {left:m.a*x+m.c*y+m.e-10,top:m.b*x+m.d*y+m.f-10,width:20,height:20}; }
  function rectOf(sel){ const e=root&&root.querySelector(sel); return e?e.getBoundingClientRect():null; }
  function fly(from,to,html,w,h,delay){ if(!from||!to) return; const el=document.createElement('div'); el.className='khfly'; el.innerHTML=html;
    const x0=from.left+from.width/2-w/2, y0=from.top+from.height/2-h/2, x1=to.left+to.width/2-w/2, y1=to.top+to.height/2-h/2;
    Object.assign(el.style,{left:x0+'px',top:y0+'px',width:w+'px',height:h+'px'}); document.body.appendChild(el);
    el.animate([{transform:'translate(0,0) scale(.3) rotate(-20deg)',opacity:0},{transform:'translate(0,-30px) scale(1.15) rotate(0)',opacity:1,offset:.25},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(.55) rotate(10deg)`,opacity:.3}],{duration:1100,delay:delay||0,easing:'cubic-bezier(.4,.1,.3,1)',fill:'both'}).onfinish=()=>el.remove(); }
  let root0chat=null, root0=null;
  function resRow(c){ return c.map((x,r)=>x?`<span class="cr">${[...Array(x)].map(()=>`<svg viewBox="-9 -8 18 16" width="22" height="20">${A.resMini(r,0,0,.8)}</svg>`).join('')}</span>`:'').join(''); }
  /* Một điều kiện dùng chung cho cả tiếng báo lẫn bảng: đã nghe tiếng thì phải có bảng. */
  const invited=(S,ME)=>{const o=S.offer;return !!o&&ME>=0&&ME!==o.from&&(o.to<0||o.to===ME)&&!(o.no||[]).includes(ME);};
  function openOffer(){ panel='offer';offerAt=Date.now(); if(dstat){dstat=false;if(lastArgs)statModal(lastArgs[0]);} const d=document.getElementById('kh-player-detail');if(d)d.remove();
    const h=root.querySelector('.kh-notice-history');if(h&&!h.hidden){h.hidden=true;root.querySelector('.kh-notice-history-btn').setAttribute('aria-expanded','false');} }
  function offerBox(S,ME,api){ const o=S.offer;if(!o)return '';
    const nm=api.esc(S.seats[o.from].name), mine=ME===o.from, no=Array.isArray(o.no)?o.no:[], targets=S.seats.map((_,i)=>i).filter(i=>i!==o.from&&(o.to<0||o.to===i)), pending=targets.filter(i=>!no.includes(i)), eligible=ME>=0&&!mine&&pending.includes(ME), can=eligible&&o.get.every((x,i)=>S.P[ME].res[i]>=x);
    const list=v=>v.map((x,r)=>x?`<span class="kh-offer-resource"><img src="assets/ic-${r}.webp?v=2026112823y" alt=""><b>${x}</b> ${KH_RES[r]}</span>`:'').join('');
    const row=(label,v)=>`<div class="kh-offer-row"><small>${label}</small><div>${list(v)}</div></div>`;
    const head=mine?'Yêu cầu của bạn':nm+' muốn trao đổi';
    const detail=mine?(no.length?no.map(i=>api.esc(S.seats[i].name)).join(', ')+' không muốn trao đổi với bạn.<br>':'')+'Đang chờ '+pending.length+' người phản hồi':eligible?(can?'Bạn có thể đồng ý hoặc từ chối.':'Bạn chưa đủ tài nguyên. Người khác chỉ thấy là bạn không muốn trao đổi.'):(no.includes(ME)?'Bạn không trao đổi lần này.':'Bạn đang xem đề nghị của người chơi khác.');
    return `<h3>${head}</h3>${row(mine?'Bạn đưa':eligible?'Bạn nhận':nm+' đưa',o.give)}${row(mine?'Bạn nhận':eligible?'Bạn đưa':nm+' nhận',o.get)}<p class="kh-offer-detail">${detail}</p><div class="kh-offer-actions">${mine?'<button type="button" class="kh-offer-decline" data-a="cancel">Hủy yêu cầu</button>':eligible?`<button type="button" class="kh-offer-accept" data-a="yes" ${can?'':'disabled'}>Đồng ý</button><button type="button" class="kh-offer-decline" data-a="no">Từ chối</button>`:'<button type="button" class="kh-offer-decline" data-kh-panel="close">Đóng</button>'}</div>`;
  }

  /* Tự co bố cục ngang cho vừa trọn màn hình: thiết kế ở chiều cao ảo 412px rồi phóng/thu theo màn hình thật */
  function fit(){ if(!root) return; const el=root;
    const land=matchMedia('(orientation:landscape) and (max-height:640px)').matches;
    if(!land){ el.style.cssText=''; return; }
    const hdr=document.querySelector('.tb-top'); const hh=(hdr&&getComputedStyle(hdr).display!=='none')?hdr.offsetHeight:0;
    const vv=window.visualViewport, vh=Math.max(200,(vv?vv.height:innerHeight)-hh), vw=vv?vv.width:innerWidth;
    let s=Math.min(1.4,vh/412); /* 412: đủ chỗ cho cả ô chat ở cột phải (380 bị hụt ~30px) */ if(vw/s<700) s=vw/700; s=Math.max(.55,s);
    el.style.cssText=`width:${(vw/s).toFixed(1)}px;height:${(vh/s).toFixed(1)}px;transform:scale(${s.toFixed(4)});transform-origin:0 0`; }
  window.addEventListener('resize',()=>requestAnimationFrame(()=>{ fit(); setTimeout(chuaTaiNguyen,60); })); window.addEventListener('orientationchange',()=>setTimeout(fit,250));
  if(window.visualViewport) window.visualViewport.addEventListener('resize',()=>requestAnimationFrame(fit));
  document.addEventListener('fullscreenchange',()=>setTimeout(fit,100)); document.addEventListener('webkitfullscreenchange',()=>setTimeout(fit,100));
  function setH(el,h){ if(el.__h===h) return; el.__h=h; el.innerHTML=h; }
  // Chỉ hoạt ảnh hiển thị; kết quả lấy nguyên vẹn từ state/event đã được xác nhận.
  let diceAnim=null, diceTimer=null;
  function renderDice(S,ME,isNew,ev){
    const dock=root.querySelector('.kh-dice-dock'), roll=dock.querySelector('.kh-dice-roll');
    roll.disabled=!(S.turn===ME&&S.phase==='play'&&S.step==='roll');
    const face=(a,b,label)=>{ setH(dock.querySelector('.kh-die-one'),a?A.die(a):'<span class="kh-die-placeholder">?</span>'); setH(dock.querySelector('.kh-die-two'),b?A.die(b,'#fdecc8'):'<span class="kh-die-placeholder">?</span>'); const result=dock.querySelector('.kh-dice-result'); if(result.textContent!==label) result.textContent=label; };
    const final=()=>{const d=lastArgs&&lastArgs[0].dice;face(d&&d[0],d&&d[1],d?String(d[0]+d[1]):'—');};
    if(isNew&&ev.k==='roll'&&Array.isArray(ev.d)){
      clearTimeout(diceTimer); const d=ev.d.slice(), token={n:ev.n}; diceAnim=token;
      try{ SFX.sig&&SFX.sig('dice-roll',{vol:.7}); }catch(_){}
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduced){ diceAnim=null; dock.classList.toggle('rolling',false); face(d[0],d[1],String(d[0]+d[1])); return; }
      dock.classList.toggle('rolling',false); void dock.offsetWidth; dock.classList.toggle('rolling',true);
      // Dữ liệu mặt và tổng chỉ đặt một lần từ kết quả thật. CSS lăn, không đổi chấm.
      face(d[0],d[1],String(d[0]+d[1]));
      diceTimer=setTimeout(()=>{if(diceAnim!==token)return;diceAnim=null;dock.classList.toggle('rolling',false);if(lastArgs)renderNotice(lastArgs[0],noticeStatus,lastArgs[2]);},800);
    }else if(!diceAnim){ dock.classList.toggle('rolling',false); final(); }
  }
  function patchN(a,b){ const ac=a.childNodes, bc=b.childNodes; let i=0;
    for(;i<bc.length;i++){ const x=ac[i], y=bc[i]; if(!x){ a.appendChild(y.cloneNode(true)); continue; }
      if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName){ a.replaceChild(y.cloneNode(true),x); continue; }
      if(x.nodeType===3){ if(x.nodeValue!==y.nodeValue) x.nodeValue=y.nodeValue; continue; }
      if(x.nodeType!==1) continue;
      for(const at of [...x.attributes]) if(!y.hasAttribute(at.name)) x.removeAttribute(at.name);
      for(const at of [...y.attributes]) if(x.getAttribute(at.name)!==at.value) x.setAttribute(at.name,at.value);
      if('disabled' in x) x.disabled=y.hasAttribute('disabled');
      patchN(x,y); }
    while(ac.length>bc.length) a.removeChild(a.lastChild); }
  function morph(el,h){ if(el.__h===h) return; if(el.__h==null){ el.__h=h; el.innerHTML=h; return; } el.__h=h; const t=document.createElement('div'); t.innerHTML=h; patchN(el,t); }
  let panel='', seenOffer='', offerAt=0, wasInvited=false, pendingOffer=null, pendingOfferTimer=null, tradeError='';
  /* cú chạm đang dở đúng lúc bảng vừa hiện thì không được tính là đóng, từ chối hay hủy */
  const early=e=>Date.now()-offerAt<450&&!!e.target.closest('.kh-offer-layer');
  /* Lời mời trao đổi: chừa nguyên hàng tài nguyên của mình (điện thoại dọc ở đáy, màn ngang ở cột bên), để vừa đọc lời mời vừa thấy mình đang có gì (Phi 02/01/2027) */
  function chuaTaiNguyen(){ const of=root&&root.querySelector('.kh-offer-layer'); if(!of||of.hidden) return; const h=root.querySelector('.hand'), lop=of.getBoundingClientRect(), tl=lop.width/of.offsetWidth||1, b=h&&h.getBoundingClientRect(),   /* màn ngang cả khu chơi bị thu nhỏ: đổi về tỉ lệ của lớp */
      q=b&&{left:(b.left-lop.left)/tl,top:(b.top-lop.top)/tl,width:b.width/tl,height:b.height/tl}, W=of.offsetWidth, H=of.offsetHeight, co=!!q&&q.width>10&&q.height>10, day=co&&q.width>W*.6;
    const v={'--ofb':day?Math.max(0,H-q.top+8):0,'--ofr':co&&!day&&q.left>300?W-q.left+8:0,'--hx':co?q.left-3:-99,'--hy':co?q.top-3:-99,'--hw':co?q.width+6:0,'--hh':co?q.height+6:0};
    for(const k in v){ const t=Math.round(v[k])+'px'; if(of.style.getPropertyValue(k)!==t) of.style.setProperty(k,t); } of.classList.toggle('cao',day); }
  function syncPanel(){ if(!root) return; ['build','chat','dev','offer'].forEach(k=>root.classList.toggle('kh-panel-'+k,panel===k));
    const compose=root.querySelector('.kh-trade-compose'); if(compose)compose.hidden=!pop||!!(lastArgs&&lastArgs[0].offer);
    const ref=root.querySelector('.kh-ref-layer'); if(ref) ref.hidden=panel!=='build'; const of=root.querySelector('.kh-offer-layer');if(of){of.hidden=panel!=='offer';chuaTaiNguyen();}
    const title=root.querySelector('.lft .kh-sheet-head b'); if(title) title.textContent=panel==='dev'?'Thẻ phát triển':'Xây dựng';
    root.querySelectorAll('[data-kh-panel]').forEach(b=>{const k=b.dataset.khPanel;if(k!=='close') b.setAttribute('aria-pressed',String(k==='players'?panel!=='chat':panel===k));}); }
  function render(S,ME,api){
    if(!root){ document.getElementById('tb-game').innerHTML=`<div id="kh"><div class="kh-trade-compose" hidden><button type="button" class="kh-ref-backdrop" data-a="closepop" aria-label="Đóng bảng trao đổi"></button><section class="kh-trade-compose-sheet" role="dialog" aria-modal="true" aria-label="Soạn yêu cầu trao đổi"><header class="kh-ref-head"><b>Trao đổi tài nguyên</b><button type="button" data-a="closepop" aria-label="Đóng bảng trao đổi">×</button></header><div class="kh-trade-compose-content"></div></section></div><div class="kh-offer-layer" hidden><button class="kh-ref-backdrop" type="button" data-kh-panel="close" aria-label="Đóng bảng trao đổi"></button><section class="kh-offer-sheet" role="dialog" aria-modal="true" aria-label="Đề nghị trao đổi"><header class="kh-ref-head"><b>Trao đổi tài nguyên</b><button type="button" data-kh-panel="close" aria-label="Đóng bảng trao đổi">×</button></header><div class="kh-offer-body"></div></section></div><div class="kh-ref-layer" hidden><button type="button" class="kh-ref-backdrop" data-kh-panel="close" aria-label="Đóng bảng xây dựng"></button><section class="kh-ref-sheet" role="dialog" aria-modal="true" aria-label="Chi phí xây dựng và giải thưởng"><header class="kh-ref-head"><b>Chi phí xây dựng</b><button type="button" data-kh-panel="close" aria-label="Đóng bảng xây dựng">×</button></header><div class="kh-ref-body"></div></section></div><div class="khwrap"><div class="kh-notice"><div class="kh-notice-copy"><div class="kh-notice-status" role="status"></div><div class="kh-notice-message" tabindex="0" aria-label="Thông báo mới"></div></div><button type="button" class="kh-notice-offer" data-kh-panel="offer" hidden>Trao đổi</button><button type="button" class="kh-notice-history-btn" data-a="notice-history" aria-label="Nhật ký ván đấu" aria-expanded="false" title="Nhật ký ván đấu"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg></button><div class="kh-notice-history" hidden><b>Nhật ký ván đấu</b><ol class="kh-notice-log"></ol></div></div><button type="button" class="kh-sheet-scrim" data-kh-panel="close" aria-label="Đóng bảng"></button><div class="lft"></div><div class="kbwrap"><div class="frame"><svg id="khs" viewBox="${VB.minX} ${VB.minY} ${VB.w} ${VB.h}" preserveAspectRatio="xMidYMid meet"></svg><svg id="khd" viewBox="${VB.minX} ${VB.minY} ${VB.w} ${VB.h}" preserveAspectRatio="xMidYMid meet"></svg></div><div class="kh-board-tools" role="group" aria-label="Tiện ích bàn cờ"><button class="kh-readability" type="button" aria-pressed="false" aria-label="Chế độ Dễ nhìn" title="Bật chế độ Dễ nhìn">Dễ nhìn</button><div class="kh-tools-secondary"><button class="kfx" type="button" title="Đổi chế độ hiệu ứng"></button><button class="kfs" type="button" title="Toàn màn hình" aria-label="Toàn màn hình">⛶</button><div class="kzm"><button type="button" data-z="in" title="Phóng to bản đồ" aria-label="Phóng to">＋</button><button type="button" data-z="out" title="Thu nhỏ bản đồ" aria-label="Thu nhỏ">－</button><button type="button" data-z="reset" title="Về cỡ ban đầu (100%)" aria-label="Về cỡ ban đầu">100%</button></div></div></div><div class="hov"></div></div><div class="side"><div class="ofn"></div><div class="kh-side-tabs" role="group" aria-label="Thông tin ván"><button type="button" data-kh-panel="players" aria-pressed="true">Người chơi</button><button type="button" data-kh-panel="chat" aria-pressed="false">Chat</button></div><div class="s1"></div><div class="kh-dice-dock" role="group" aria-label="Xúc xắc"><button type="button" class="kh-dice-display" data-a="dstat" title="Thống kê xúc xắc" aria-label="Xem thống kê xúc xắc"><span class="kh-die-slot kh-die-one" aria-hidden="true"></span><span class="kh-die-slot kh-die-two" aria-hidden="true"></span><span class="kh-dice-result" aria-live="polite"></span></button><button type="button" class="tbtn pri kh-dice-roll" data-a="roll">Đổ xúc xắc</button></div><div class="chs"><div class="kh-sheet-head"><b>Trò chuyện</b><button type="button" data-kh-panel="close" aria-label="Đóng trò chuyện">×</button></div></div><div class="s2"></div></div></div></div>`;
      { const ch=document.getElementById('tb-chat'); if(ch){ root0chat=ch; root0=document.querySelector('#kh .chs'); root0.appendChild(ch); ch.classList.add('show'); } }
      root=$('#kh'); document.body.classList.add('kh-layout');
      { const read=root.querySelector('.kh-readability'); let high=false;
        try{ high=localStorage.getItem('kh-readability')==='1'; }catch(e){}
        const apply=()=>{ root.classList.toggle('kh-high-contrast',high); read.setAttribute('aria-pressed',String(high)); read.title=high?'Tắt chế độ Dễ nhìn, về Art':'Bật chế độ Dễ nhìn'; };
        read.addEventListener('click',e=>{ e.stopPropagation(); high=!high; try{localStorage.setItem('kh-readability',high?'1':'0');}catch(_){} apply(); }); apply(); }
      { const fx=root.querySelector('.kfx'); const lab=()=>{ fx.textContent=window.KH_LITE?'🌙 Nhẹ':'✨ Đẹp'; }; lab(); fx.addEventListener('click',e=>{ e.stopPropagation(); const m=KH_FX.toggle(); lab(); boardSig=''; if(lastArgs) render(...lastArgs); if(lastArgs) lastArgs[2].toast(m==='lite'?'Chế độ nhẹ: ít hiệu ứng, mượt trên máy yếu':'Chế độ đẹp: đầy đủ hiệu ứng'); }); } { const fs=root.querySelector('.kfs'); const de=document.documentElement;
        const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
        const sync=()=>{ document.body.classList.toggle('khfs',isFs()); fs.textContent=isFs()?'🗗':'⛶'; fs.title=isFs()?'Thu nhỏ':'Toàn màn hình'; };
        document.addEventListener('fullscreenchange',sync); document.addEventListener('webkitfullscreenchange',sync);
        fs.addEventListener('click',async e=>{ e.stopPropagation();
          try{ if(isFs()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); try{screen.orientation.unlock();}catch(_){ } }
            else if(de.requestFullscreen||de.webkitRequestFullscreen){ await (de.requestFullscreen||de.webkitRequestFullscreen).call(de); try{ await screen.orientation.lock('landscape'); }catch(_){ } }
            else if(lastArgs) lastArgs[2].toast('iPhone chưa hỗ trợ nút này: bấm Chia sẻ → Thêm vào Màn hình chính rồi mở game từ biểu tượng để chơi toàn màn hình'); }
          catch(err){ if(lastArgs) lastArgs[2].toast('Trình duyệt không cho bật toàn màn hình'); } }); }
      root.addEventListener('click',e=>{ if(!e.target.closest('.kh-notice')){const h=root.querySelector('.kh-notice-history');if(h&&!h.hidden){h.hidden=true;root.querySelector('.kh-notice-history-btn').setAttribute('aria-expanded','false');}} const b=e.target.closest('[data-kh-panel]'); if(b){ e.preventDefault(); const k=b.dataset.khPanel;if(k==='offer'&&!(window.__S&&window.__S.offer))return; if(k==='close'&&early(e))return; panel=k==='close'||k==='players'||k===panel?'':k; syncPanel(); return; }
        onClick(e); const action=e.target.closest('[data-m],[data-a="buydev"]'); if(panel==='build'&&action&&!action.disabled){panel='';syncPanel();}
      }); tipInit(); zoomInit(); fit(); setTimeout(fit,300); root.addEventListener('change',onChange); }
    if(lastArgs&&(lastArgs[0].t0!==S.t0||lastArgs[1]!==ME)){
      lastEv=null;bigClear();
    }
    lastArgs=[S,ME,api]; const sig=S.hex.map(h=>h.res+'.'+h.num).join()+S.ports.join()+(window.KH_LITE?'L':'F');
    if (sig!==boardSig){ boardSig=sig; root.querySelector('#khs').innerHTML=A.board(S,VB); }
    // Paint the blocked tile's number above its shadow at the exact original
    // size and coordinates; hide only the identical copy beneath the shadow.
    { const sourceTokens=[...root.querySelector('#khs').children].filter(el=>el.classList.contains('tok'));let ti=0;
      S.hex.forEach((h,i)=>{if(h.num){const el=sourceTokens[ti++];if(el)el.style.visibility=i===S.robber?'hidden':'';}}); }

    if(!window.__khLT) window.__khLT={v:null}; { const nm=S.turn===ME&&S.phase!=='over'&&ME>=0; if(nm&&window.__khLT.v===false&&root){ try{SFX.pop&&SFX.pop();}catch(e){} } window.__khLT.v=nm; }
    const t=api.now(), my=S.turn===ME&&S.phase!=='over', P=ME>=0?S.P[ME]:null, main=my&&S.phase==='play'&&S.step==='main'&&!S.offer;
    if(pendingOffer){const p=pendingOffer, ev=S.ev; if(p.game!==S.t0||p.seat!==ME||S.offer&&S.offer.from===ME||ev&&ev.n!==p.ev&&ev.seat===ME&&['offer','trade','nodeal'].includes(ev.k)){pendingOffer=null;clearTimeout(pendingOfferTimer);TG=[0,0,0,0,0];TW=[0,0,0,0,0];tradeError='';}}
    /* có cả ME: vừa tải lại trang thì lúc đầu chưa nhận ra ghế, nhận ra rồi vẫn phải mở bảng */
    const inv=invited(S,ME), offerKey=S.offer?S.t0+':'+S.offer.from+':'+S.offer.at+':'+ME:''; if(offerKey===seenOffer&&wasInvited&&!inv&&panel==='offer')panel=''; wasInvited=inv;
    if(offerKey!==seenOffer){seenOffer=offerKey;if(S.offer){pop=null;if(ME===S.offer.from||inv)openOffer();else if(panel==='offer')panel='';}else{if(panel==='offer')panel='';sayTxt='';sayUntil=0;clearTimeout(sayTm);}}
    if(tradeSeenGame!==S.t0||tradeSeenTurn!==S.turn){pop=null;tradeSeenGame=S.t0;tradeSeenTurn=S.turn;standardBankRate=false;tradeError='';} if(S.phase!=='play'||S.step==='discard'||S.step==='robber')pop=null;
    if (S.step!=='discard'||!S.disc||S.disc[ME]==null) dsc=[0,0,0,0,0];
    const dNeed=(S.step==='discard'&&S.disc&&S.disc[ME]!=null)?S.disc[ME]:0, dSel=dsc.reduce((a,b)=>a+b,0);
    if (!main) mode=null; if (!(my&&S.step==='robber')) robH=null;
    if (main&&P&&mode){ const C=KH_COST, okm={road:(KH.canPay(P,C.road)||S.free>0)&&P.roads>0, town:KH.canPay(P,C.town)&&P.towns>0, city:KH.canPay(P,C.city)&&P.cities>0}; if(okm[mode]===false) mode=null; }
    if (lastEv===null) lastEv=S.ev?S.ev.n:0; const ev=S.ev, isNew=ev&&ev.n!==lastEv; if(isNew){sayTxt='';sayUntil=0;clearTimeout(sayTm);}
    const dyn=root.querySelector('#khd');
    if(!dyn.querySelector('.kh-board-dynamic'))dyn.innerHTML='<g class="kh-board-dynamic"></g><g class="kh-robber-layer" pointer-events="none"></g>';
    setH(dyn.querySelector('.kh-board-dynamic'),dynSVG(S,ME,isNew?ev:null));
    syncRobber(dyn.querySelector('.kh-robber-layer'),S,robberLayout);
    let st;
    if (S.phase==='over') st=`<b>${api.esc(S.seats[S.winner].name)}</b> chiến thắng với ${KH.vp(S,S.winner,true)} điểm!`;
    else if (S.phase==='setup') st=my?(S.step==='town'?'Đặt <b>nhà</b>':'Đặt <b>đường</b> nối nhà'):'Chờ '+api.esc(S.seats[S.turn].name)+' xếp nhà';
    else if (S.step==='discard') st=(S.disc&&S.disc[ME]!=null)?`Ra 7! Bạn phải bỏ <b>${S.disc[ME]}</b> lá — bấm tài nguyên có vòng đỏ`:`Ra 7! Chờ ${Object.keys(S.disc||{}).map(i=>api.esc(S.seats[i].name)).join(', ')} bỏ bớt lá`;
    else if (S.step==='robber') st=my?(robH!=null?'Chọn người để lấy 1 lá':'Bấm vào ô đất để dời <b>kẻ cướp</b>'):api.esc(S.seats[S.turn].name)+' đang dời kẻ cướp';
    else if (S.step==='roll') st=my?'Đến lượt bạn: <b>đổ xúc xắc</b>':'Chờ '+api.esc(S.seats[S.turn].name)+' đổ xúc xắc';
    else st=my?(S.free?`Xây ${S.free} đường miễn phí`:mode==='road'?'Chọn cạnh để xây đường':mode==='town'?'Chọn chỗ xây nhà':mode==='city'?'Chọn nhà để nâng thành phố':''):api.esc(S.seats[S.turn].name)+' đang xây dựng';
    renderDice(S,ME,isNew,ev);
    renderNotice(S,st||(my?'Lượt của bạn · Xây hoặc trao đổi':'Chờ lượt'),api);
    let h='';
    const h2=h; let L=h, HV=`<div class="dtop">${h2}<span class="kh-goal-compact" title="Điểm cần để thắng">Đích ${KH.goalOf(S)}đ</span></div>`, dvH='', refHTML=''; const L0=L.length; h='';
    h+=`<div class="pls"><div class="kgoal" title="Điểm cần để thắng ván này">🏆 Đạt <b>${KH.goalOf(S)} điểm</b> để thắng</div>${S.seats.map((p,i)=>{ const Q=S.P[i]; const left=S.turn===i&&S.phase!=='over'?Math.max(0,60-Math.floor((t-S.turnAt)/1000)):null;
      return `<div class="pl ${S.turn===i?'turn':''} ${S.turn===i&&i===ME&&S.phase!=='over'?'mine':''} ${S.step==='discard'&&S.disc&&S.disc[i]!=null?'mustd':''} ${S.winner===i?'win':''}" data-p="${i}" style="--pc:${PC[i]}"><div class="ph"><svg viewBox="-12 -16 24 28" class="pk">${A.house(0,0,PC[i],false,1)}</svg><b>${avt(S,i,api,'s')}${api.esc(p.name)}</b>${i===ME?'<span class="kh-you">Bạn</span>':''}${S.step==='discard'&&S.disc&&S.disc[i]!=null?`<span class="dtag">Bỏ ${S.disc[i]}</span>`:''}${(()=>{const v=KH.vp(S,i,i===ME||S.phase==='over');const up=lastVp[i]!==undefined&&v>lastVp[i];lastVp[i]=v;return `<span class="vp${up?' up':''}" title="Điểm chiến thắng (cần ${KH.goalOf(S)})"><span class="vtk${String(v).length>1?' two':''}"><img src="assets/vp-coin.webp?v=2026112823y" alt=""><b>${v}</b></span></span>`;})()}<span class="meds">${S.longest===i?`<span class="medal lr" data-tip="${TIP_LR(Math.max(0,...S.P.map(q=>q.lr)))}">${A.medal('road')}</span>`:''}${S.largest===i?`<span class="medal la" data-tip="${TIP_LA(Math.max(0,...S.P.map(q=>q.knights)))}">${A.medal('army')}</span>`:''}</span>${left!=null?` <span class="tmr"></span>`:''}</div>
        <div class="pcn"><span title="Nhà"><img src="assets/house-neutral.webp?v=2026112823y">${5-Q.towns}</span><span title="Thành phố"><img src="assets/city-neutral.webp?v=2026112823y">${4-Q.cities}</span><span title="Đường"><img src="assets/road-neutral.webp?v=2026112823y" class="rd">${15-Q.roads}</span></div>
        <div class="ps"><span title="Tài nguyên"><i>Tài nguyên: </i><u>🎴</u><b class="rn2">${KH.tot(Q.res)}</b></span><span title="Thẻ phát triển"><i>Thẻ PT: </i><u>📜</u>${Q.dev.length+Q.newDev.length}</span><span title="Hiệp sĩ đã dùng"><i>Hiệp sĩ: </i><u>⚔️</u>${Q.knights}</span></div>
        </div>`; }).join('')}</div>`;
    const S1=h; h='';
    { const V='?v=2026112823y';
      const cc=c=>c.map((x,r)=>x?`<span class="cr">${[...Array(x)].map(()=>`<svg viewBox="-9 -8 18 16" width="21" height="19">${A.resMini(r,0,0,.8)}</svg>`).join('')}</span>`:'').join('');
      const cn=(c,lim)=>{ if(!P) return 0; return Math.min(lim,...c.map((x,r)=>x?Math.floor(P.res[r]/x):1e9)); };
      const row=(ic,t,pt,c,att,dis,on,n)=>`<button class="ctr cbtn ${on?'on':''} ${dis?'':'can'}" ${att} ${dis?'disabled':''}><span class="cic">${ic}${!dis&&n>1?`<i class="cn">x${n}</i>`:''}</span><span class="ctx"><b>${t}</b><small>${pt}</small></span><span class="cco">${cc(c)}</span></button>`;
      const okR=main&&P&&(KH.canPay(P,KH_COST.road)||S.free)&&P.roads>0, okT=main&&P&&KH.canPay(P,KH_COST.town)&&P.towns>0, okC=main&&P&&KH.canPay(P,KH_COST.city)&&P.cities>0, okD=main&&P&&KH.canPay(P,KH_COST.dev)&&S.dev.length>0;
      const refRow=(img,name,detail,c,att,enabled)=>`<div class="kh-ref-cost"><img class="kh-ref-piece" src="assets/${img}${V}" alt=""><div class="kh-ref-cost-info"><b>${name}</b>${detail?'<small>'+detail+'</small>':''}<div class="kh-ref-res">${c.map((n,r)=>n?`<span><img src="assets/ic-${r}.webp${V}" alt=""><b>${n}</b> ${KH_RES[r]}</span>`:'').join('')}</div></div><button type="button" class="kh-ref-action" ${att} ${enabled?'':'disabled'}>${name==='Thẻ phát triển'?'Mua':'Xây'}</button></div>`;
      refHTML+=refRow('road-neutral.webp','Đường',S.free?'Còn '+S.free+' đường miễn phí':'',KH_COST.road,'data-m="road"',okR)+refRow('house-neutral.webp','Nhà','1 điểm chiến thắng',KH_COST.town,'data-m="town"',okT)+refRow('city-neutral.webp','Thành phố','2 điểm tổng · nâng cấp nhà',KH_COST.city,'data-m="city"',okC)+refRow('card-back.webp','Thẻ phát triển','',KH_COST.dev,'data-a="buydev"',okD);
      L+=`<div class="box ctab"><div class="cth">Bảng chi phí xây dựng</div>${row(`<img src="assets/road-neutral.webp${V}" class="ci rd">`,'Đường',S.free?`Còn ${S.free} đường miễn phí`:'',KH_COST.road,'data-m="road"',!okR,mode==='road',S.free>0?S.free:cn(KH_COST.road,P?P.roads:0))}${row(`<img src="assets/house-neutral.webp${V}" class="ci">`,'Nhà','+1 điểm',KH_COST.town,'data-m="town"',!okT,mode==='town',cn(KH_COST.town,P?P.towns:0))}${row(`<img src="assets/city-neutral.webp${V}" class="ci">`,'Thành phố','+2 điểm · nâng từ nhà',KH_COST.city,'data-m="city"',!okC,mode==='city',cn(KH_COST.city,P?P.cities:0))}${row(`<span class="ci dcs">${A.devBack()}</span>`,'Thẻ phát triển','',KH_COST.dev,'data-a="buydev"',!okD,false,cn(KH_COST.dev,S.dev.length))}${my&&S.phase==='play'?'<div class="chint">Bấm vào mục để xây</div>':''}</div>`; }
    if (P){
      HV+=`<div class="box hand">${P.res.map((x,r)=>`<div class="rstack clk ${x?'':'none'} ${dNeed&&x?'dsc':''}" data-a="${dNeed?'dpick':'res'}" data-r="${r}" title="${KH_RES[r]}: ${dNeed?'bấm để chọn bỏ':'bấm để đổi với người chơi khác'}"><img class="kh-res-icon" src="assets/ic-${r}.webp?v=2026112823y" alt=""><span class="kh-res-name">${KH_RES[r]}</span>${[...Array(Math.max(1,Math.min(x,4)))].map((_,k)=>`<div class="rc" style="--k:${k}">${A.resCard(r)}</div>`).join('')}<b>${x}</b>${dsc[r]?`<i class="dsel">−${dsc[r]}</i>`:''}</div>`).join('')}<button type="button" class="kh-dev-badge" data-kh-panel="dev" title="Thẻ phát triển của bạn" aria-label="Thẻ phát triển, ${P.dev.length+P.newDev.length} lá"><img src="assets/card-back.webp?v=2026112823y" alt=""><span>Thẻ PT</span><b>${P.dev.length+P.newDev.length}</b></button></div>`;
      const cost=c=>c.map((x,r)=>x?`<span class="cr">${[...Array(x)].map(()=>`<svg viewBox="-9 -8 18 16" width="15" height="14">${A.resMini(r,0,0,.8)}</svg>`).join('')}</span>`:'').join('');
      const B=(k,label,c,dis)=>`<button class="tbtn bld ${mode===k?'on':''}" data-m="${k}" ${dis?'disabled':''}><b>${label}</b><span>${cost(c)}</span></button>`;

      const dv={}; P.dev.forEach(d=>dv[d]=(dv[d]||0)+1); const nv={}; P.newDev.forEach(d=>nv[d]=(nv[d]||0)+1);
      const canDev=my&&S.phase==='play'&&!S.devPlayed&&(S.step==='main'||S.step==='roll');
      const devs=Object.keys(KH_DEVN).filter(k=>dv[k]||nv[k]);
      const totD=devs.reduce((s,k)=>s+(dv[k]||0)+(nv[k]||0),0), fD=totD<=3?1:totD<=6?.86:totD<=10?.74:.6;
      dvH=`<div class="box dv ${totD?'':'kh-dv-empty'}"><div class="cth">Thẻ phát triển <span class="dtot">${totD}</span></div><div class="dvl2" style="--f:${fD}">${devs.map(k=>{ const nd=dv[k]||0, nn=nv[k]||0, n=nd+nn;
        const cs=[...Array(n)].map((_,q)=>`<div class="dc ${q>=nd?'new':''}" style="--i:${q}">${A.devCard(k)}</div>`).join('');
        const bt=k==='vp'?'<small>+1 điểm ẩn mỗi thẻ</small>':nd?`<button class="tbtn sm" data-dev="${k}" ${canDev&&(k==='knight'||S.step==='main')?'':'disabled'}>Dùng${nn?` (${nd})`:''}</button>${nn?`<small>${nn} mới mua</small>`:''}`:'<small>mới mua</small>';
        return `<div class="dg" style="--n:${n}"><div class="dstk" data-tip="${KH_TIP[k]}">${cs}<b class="dn">×${n}</b></div>${bt}</div>`; }).join('')}</div>
        ${dsel?`<div class="dpick">${dsel==='mono'?'Gom loại:':'Nhận 2 lá:'} ${KH_RES.map((nm,r)=>`<button class="tbtn sm" data-pr="${r}" title="${nm}"><img class="ri" src="assets/ic-${r}.webp?v=2026112823y" alt="${nm}"></button>`).join('')} <button class="tbtn sm" data-a="dcancel">Huỷ</button></div>`:''}</div>`;
      { const rp=KH.rates(S,ME), canBank=main&&P.res.some((x,r)=>x>=rp[r]), canOpen=!!S.offer||S.phase==='play'&&(S.step==='roll'||S.step==='main');
        const popH=pop&&!S.offer&&S.phase!=='over'?`<div class="kh-trade-pop"><div class="kh-trade-body">${tradePanelHTML(S,ME,api,P,main,rp)}</div></div>`:'';
        setH(root.querySelector('.kh-trade-compose-content'),popH);
                HV+=`<div class="tbar"><button class="bt bm ${canBank?'ring':''} ${pop?'on':''} ${S.offer?'kh-trade-pending':''}" data-a="trade-open" data-k="offer" ${canOpen?'':'disabled'} title="Trao đổi tài nguyên" aria-label="Trao đổi tài nguyên" aria-expanded="${!!pop}"><svg class="kh-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg><span class="kh-action-label">Trao đổi</span></button>${S.undo===ME&&ME>=0&&S.phase!=='over'?'<button class="tbtn kundo" data-a="undo" title="Quay lại nước vừa đi" aria-label="Hoàn tác"><svg class="kh-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12" transform="translate(0 -1)"/></svg><span class="kh-action-label">Hoàn tác</span></button>':''}${my&&S.phase==='play'&&S.step==='roll'?'<button class="tbtn pri kend rdy kroll" data-a="roll" aria-label="Đổ xúc xắc"><svg class="kh-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8" cy="8" r=".8" fill="currentColor"/><circle cx="16" cy="8" r=".8" fill="currentColor"/><circle cx="8" cy="16" r=".8" fill="currentColor"/><circle cx="16" cy="16" r=".8" fill="currentColor"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg><span class="kh-action-label">Đổ xúc xắc</span></button>':`<button class="tbtn pri kend ${main?'rdy':''}" data-a="end" ${main?'':'disabled'}><svg class="kh-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/><path d="M21 5v14"/></svg><span class="kh-action-label">Kết thúc lượt</span></button>`}<button type="button" class="kh-action-small" data-kh-panel="build" title="Chi phí xây dựng và giải thưởng" aria-label="Chi phí xây dựng và giải thưởng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/></svg><span class="kh-action-label">Xây dựng</span></button><button type="button" class="kh-action-small" data-kh-panel="chat" title="Trò chuyện và nhãn dán" aria-label="Trò chuyện và nhãn dán"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.8-4.1A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8M8 14h5"/></svg><span class="kh-action-label">Chat</span></button></div>`; }
      { const mx=Math.max(0,...S.P.map(q=>q.lr)), mk=Math.max(0,...S.P.map(q=>q.knights)); const hd=i=>i>=0?`<span class="hold" style="--pc:${PC[i]}">${api.esc(S.seats[i].name)}</span>`:'<span class="hold none">Chưa ai</span>';
        const slot=(k,cls,own)=>own<0?`<span class="medal ${cls}">${A.medal(k)}</span>`:`<span class="slot"></span>`;
        const refAward=(kind,title,min,best,owner)=>`<div class="kh-ref-award"><span class="kh-ref-medal">${A.medal(kind)}</span><div><b>${title}</b><small>${min} · Cao nhất: ${best}</small>${hd(owner)}</div><strong>+2đ</strong></div>`;
        refHTML+='<h3>Giải thưởng</h3>'+refAward('road','Đường dài nhất','Tối thiểu 5 đoạn liên tiếp',mx,S.longest)+refAward('army','Quân đội mạnh nhất','Tối thiểu 3 hiệp sĩ đã dùng',mk,S.largest);
        L+=`<div class="box awp"><div class="cth">Giải thưởng +2 điểm</div>
          <div class="arow" data-tip="${TIP_LR(mx)}">${slot('road','lr',S.longest)}<span class="atx"><b>Đường dài nhất</b><small>Từ 5 đoạn trở lên · cao nhất: ${mx}</small>${hd(S.longest)}</span></div>
          <div class="arow" data-tip="${TIP_LA(mk)}">${slot('army','la',S.largest)}<span class="atx"><b>Quân đội mạnh nhất</b><small>Từ 3 hiệp sĩ trở lên · cao nhất: ${mk}</small>${hd(S.largest)}</span></div></div>`; }
      if(S.phase==='over'&&api.mode()!=='client') L+=`<div class="box"><button class="tbtn gold wide" data-a="again">Chơi ván mới</button></div>`; }
    h+=`<div class="xlog">${S.log.slice(0,6).map(l=>`<div>${api.esc(l)}</div>`).join('')}</div>`;
    const preM={lr:rectOf('.medal.lr'),la:rectOf('.medal.la')}; const awardEv=isNew&&ev.k==='award';
    L=`<div class="kh-sheet-head"><b>${panel==='dev'?'Thẻ phát triển':'Xây dựng'}</b><button type="button" data-kh-panel="close" aria-label="Đóng bảng">×</button></div>`+L.slice(0,L0)+(dvH||'')+L.slice(L0);
    setH(root.querySelector('.hov'),HV); setH(root.querySelector('.lft'),L); setH(root.querySelector('.kh-ref-body'),refHTML); setH(root.querySelector('.s1'),S1); tickView(S,ME,api); setH(root.querySelector('.s2'),h); root.classList.toggle('kh-spectator',ME<0); syncPanel();
    if(hideMed&&Date.now()<hideMed.until){ const m=root.querySelector(`.pl[data-p="${hideMed.seat}"] .medal.${hideMed.c}`); if(m) m.style.visibility='hidden'; }
    { const keys={lr:S.longest,la:S.largest}; [['lr','road'],['la','army']].forEach(([c,k])=>{ if(!awardEv&&prevAw[c]!==undefined&&prevAw[c]!==keys[c]&&keys[c]!==undefined){ const to=rectOf('.medal.'+c); const el=root.querySelector('.medal.'+c); if(el&&to&&preM[c]){ el.style.visibility='hidden'; fly(preM[c],to,A.medal(k),48,48,0); setTimeout(()=>{ el.style.visibility=''; el.classList.add('land'); },1150); } else if(el) el.classList.add('land'); } prevAw[c]=keys[c]; }); }
    const ofH=offerBox(S,ME,api); setH(root.querySelector('.kh-offer-body'),ofH);
    if(root0chat){ root0chat.classList.add('show'); let cf=root0chat.querySelector('.cfeed'); if(!cf){ cf=document.createElement('div'); cf.className='cfeed'; const hd=root0chat.querySelector('.hd'); if(hd) hd.after(cf); else root0chat.prepend(cf); }
      const tl=S.log.slice(0,12).filter(l=>/muốn đổi|đổi với|lời mời|yêu cầu đổi|muốn trao đổi/.test(l)).slice(0,S.offer?2:3).reverse();
      setH(cf,tl.map(l=>`<div class="tl">${api.esc(l)}</div>`).join('')); }
    const dscH0=dNeed?`<div class="box ofr hot dscp"><div class="cth">Ra 7! Bạn phải bỏ ${dNeed} lá</div><div class="chint">Bạn có ${KH.tot(P.res)} lá, phải bỏ một nửa (làm tròn xuống). Bấm vào tài nguyên có vòng đỏ để chọn lá bỏ.</div><div class="orow"><small>Đã chọn ${dSel}/${dNeed}</small>${dSel?resRow(dsc):'<span class="chint">chưa chọn</span>'}</div><div class="obt"><button class="tbtn" data-a="dclr">Làm lại</button><button class="tbtn" data-a="dauto">Tự chọn</button></div><button class="tbtn pri wide" data-a="ddo" ${dSel===dNeed?'':'disabled'}>Bỏ ${dNeed} lá</button></div>`:'';
    dscModal(S,ME,api,dNeed,P); cuopModal(S,ME,api); statModal(S); vicRender(S,ME,api); setH(root.querySelector('.ofn'),'');
    knightFX(S,ME,api); setTimeout(()=>{ if(lastArgs) awardFX(...lastArgs); },0);
    if(isNew){ lastEv=ev.n;
      if(ev.k==='roll'){ SFX.clack(3); const sum=ev.d[0]+ev.d[1]; if(sum===7){ try{ SFX.sig&&SFX.sig('dao-robber',{vol:.9}); if(typeof DAOVOICE!=='undefined') setTimeout(function(){DAOVOICE('dao-v-robber');},650); }catch(_){}  const ks=ev.disc?Object.keys(ev.disc):[]; say(ks.length?'Ra 7! '+ks.map(i=>'<b>'+api.esc(S.seats[i].name)+'</b>').join(', ')+' có hơn 7 lá, phải bỏ một nửa':'Ra 7! <b>Kẻ cướp</b> xuất hiện'); if(ev.disc&&ev.disc[ME]!=null) SFX.ding&&SFX.ding(); }
        if(ev.got){ prodFX(S,sum,ev.got,ME); } }
      else if(ev.k==='award'){ /* hiện và kêu ở awardFX */ }
      else if(ev.k==='nodeal'){ if(ev.seat===ME){ try{ if(!(SFX.sig&&SFX.sig('trade-fail',{vol:.6}))) SFX.chimeSoft&&SFX.chimeSoft(); }catch(_){} } say((ev.to>=0&&S.seats[ev.to]?(ev.to===ME?'Bạn':api.esc(S.seats[ev.to].name))+' không':'Không ai')+' muốn trao đổi với '+(ev.seat===ME?'bạn':api.esc(S.seats[ev.seat].name))+'.'); }
      else if(ev.k==='offer'){ if(S.offer&&ev.seat===ME) say('Đã gửi yêu cầu đổi, chờ người khác trả lời'); if(inv) { SFX.ding&&SFX.ding(); try{ if(typeof DAOVOICE!=='undefined') setTimeout(function(){DAOVOICE('dao-v-offer');},250); }catch(_){}  var _RI=['🌲','🧱','🐑','🌾','🪨']; var _fmtR=function(v){ try{ return (v||[]).map(function(c,r){return c?c+' '+_RI[r]+' '+KH_RES[r]:'';}).filter(Boolean).join(' + ')||'tài nguyên'; }catch(_){ return 'tài nguyên'; } }; var _g=_fmtR(S.offer.give), _w=_fmtR(S.offer.get); say('<b>'+api.esc(S.seats[ev.seat].name)+'</b> muốn đổi '+_g+' lấy '+_w+' — bấm Trao đổi để trả lời'); } }
      else if(ev.k==='trade'){ if(!(SFX.sig&&SFX.sig('trade',{vol:.85}))) SFX.clack&&SFX.clack(2); say((ev.seat===ME?'Bạn':api.esc(S.seats[ev.seat].name))+' đã trao đổi tài nguyên.'); }
      else if(ev.k==='town'||ev.k==='city'||ev.k==='road'){ try{ SFX.sig&&SFX.sig('dao-build',{vol:.8}); }catch(_){} SFX.clack(2); if(ev.seat===ME&&ev.k!=='road') SFX.reward(); say(api.esc(S.seats[ev.seat].name)+(ev.k==='road'?' xây đường':ev.k==='city'?' nâng cấp thành phố':' đặt nhà')); }
      else if(ev.k==='discard'){ SFX.pop&&SFX.pop(); say((ev.seat===ME?'Bạn':api.esc(S.seats[ev.seat].name))+' đã bỏ '+(ev.count!=null?ev.count:KH.tot(ev.res||[]))+' lá'); }
      else if(ev.k==='steal'){ SFX.flip(); cuopFX(S,ME,ev,api); }
      else if(ev.k==='buydev'){ if(!(SFX.sig&&SFX.sig('dao-devcard',{vol:.75}))) SFX.flip(); if(ev.seat===ME){ say('Bạn nhận thẻ: '+KH_DEVN[ev.d],true); fly(rectOf('[data-a="buydev"]'),rectOf('.dv')||rectOf('.hand'),A.devCard(ev.d),56,78,0); } }
      else if(ev.k==='over'){ SFX.ding(); if(S.winner===ME){ SFX.reward(); FX.confetti(innerWidth/2,innerHeight*.4,140); } }
      else if(ev.k==='dev'||ev.k==='trade'){ SFX.pop(); if(ev.k==='dev'){ say('<b>'+api.esc(S.seats[ev.seat].name)+'</b> dùng thẻ '+KH_DEVN[ev.d]); try{SFX.chime&&SFX.chime();}catch(e){} } }
      if(my && (S.step==='roll'||S.phase==='setup'&&S.step==='town') && ev.k!=='roll' && SFX.hiss) SFX.hiss(); }
  }
  function buildBar(S,ME,P,main){ if(!P||S.phase!=='play'||S.turn!==ME||S.step!=='main'||S.offer) return '';
    const C=KH_COST, V='?v=2026112823y';
    const it=[['road','Đường',main&&(KH.canPay(P,C.road)||S.free>0)&&P.roads>0,'road-neutral.webp','rd'],['town','Nhà',main&&KH.canPay(P,C.town)&&P.towns>0,'house-neutral.webp',''],['city','Thành phố',main&&KH.canPay(P,C.city)&&P.cities>0,'city-neutral.webp',''],['dev','Thẻ PT',main&&KH.canPay(P,C.dev)&&S.dev.length>0,'card-back.webp','cd']];
    return `<div class="xbb">${it.map(([k,t,ok,img,c])=>`<button type="button" class="xbbt ${ok?'can':''} ${mode===k?'on':''}" ${k==='dev'?'data-a="buydev"':`data-m="${k}"`} ${ok?'':'disabled'}><img class="${c}" src="assets/${img}${V}" alt=""><b>${mode===k?'Chọn chỗ':t}</b></button>`).join('')}</div>`; }
  /* ===== Kết thúc ván: bảng chiến thắng + xem lại ván ===== */
  const CN=['red','blue','green','white'];
  let vic=null, vicKey='', vicClosed='', vicAt=0, rev=null, revTab='pl', vicBtn=null;
  function gKey(S){ return (S.t0||0)+'_'+S.winner; }
  function ptsOf(S,i){ let t=0,c=0; S.vo.forEach(o=>{ if(o&&o.p===i){ if(o.city) c++; else t++; } }); const P=S.P[i], vc=P.dev.filter(d=>d==='vp').length+P.newDev.filter(d=>d==='vp').length;
    return {t,c,lr:S.longest===i,la:S.largest===i,vc,tot:KH.vp(S,i,true),roads:S.eo.filter(x=>x===i).length}; }
  /* ai cũng có avatar: máy và người có tài khoản dùng chip chung của web, khách thì chữ cái đầu tên */
  function avt(S,i,api,z){ const p=S.seats[i], c=api.chip(i,z); if(c) return c; const f=p.ai&&api.seatInfo?api.seatInfo(i):null, u=f&&window.PBGav?PBGav(f.av):null;
    return `<span class="pcs ${z}">${u?`<span class="av im"><img src="${api.esc(u)}" alt=""></span>`:api.avatar(p.name,i)}</span>`; }
  function fmtDur(ms){ if(!(ms>0)) return ''; const m=Math.round(ms/60000); return m<1?'dưới 1 phút':m+' phút'; }
  function vicRender(S,ME,api){
    if(S.phase!=='over'||S.winner<0){ [vic,rev,vicBtn].forEach(e=>e&&e.remove()); vic=rev=vicBtn=null; vicAt=0; return; }
    const k=gKey(S); if(k!==vicKey){ vicKey=k; vicAt=Date.now()+1500; setTimeout(()=>{ if(lastArgs) render(...lastArgs); },1550); }
    if(Date.now()<vicAt) return;
    const show=vicClosed!==k;
    if(!vicBtn){ vicBtn=document.createElement('button'); vicBtn.type='button'; vicBtn.id='kvicb'; vicBtn.className='tbtn pri'; vicBtn.textContent='Kết quả ván'; vicBtn.onclick=()=>{ vicClosed=''; render(...lastArgs); }; document.body.appendChild(vicBtn); }
    vicBtn.style.display=show||rev?'none':'';
    if(!show){ if(vic){ vic.remove(); vic=null; } } else {
      if(!vic){ vic=document.createElement('div'); vic.id='kvic'; document.body.appendChild(vic); vic.addEventListener('click',vicClick); }
      const W=S.winner, order=S.seats.map((_,i)=>i).sort((a,b)=>KH.vp(S,b,true)-KH.vp(S,a,true)||(a===W?-1:b===W?1:0));
      const rolls=(S.dr&&S.dr.length)||(S.dh?S.dh.reduce((a,b)=>a+b,0):0), host=api.mode()!=='client'&&api.mode()!=='watcher';
      const rows=order.map((i,n)=>{ const q=ptsOf(S,i); const br=[q.t?q.t+' nhà':'',q.c?q.c+' thành phố':'',q.lr?'đường dài nhất':'',q.la?'quân đội mạnh nhất':'',q.vc?q.vc+' thẻ điểm':''].filter(Boolean).join(' · ');
        return `<div class="vr ${i===W?'w':''}" style="--pc:${PC[i]}"><b class="vk">${n+1}</b><img src="assets/house-${CN[i]||'red'}.webp?v=2026112823y" alt=""><div class="vn"><b>${avt(S,i,api,'s')}${api.esc(S.seats[i].name)}${i===ME?' (bạn)':''}</b><small>${br||'—'}</small></div><b class="vp">${q.tot}</b></div>`; }).join('');
      setH(vic,`<div class="vpn"><i class="xnl n1"></i><i class="xnl n2"></i><i class="xnl n3"></i><i class="xnl n4"></i>
        <div class="vrib"><span>CHIẾN THẮNG!</span></div>
        <div class="vwin" style="--pc:${PC[W]}"><img class="vh" src="assets/house-${CN[W]||'red'}.webp?v=2026112823y" alt=""><div><div class="vwn">${avt(S,W,api,'m')}${api.esc(S.seats[W].name)}</div><div class="vws">${W===ME?'Chúc mừng bạn đã chinh phục hòn đảo!':'Chúc mừng '+api.esc(S.seats[W].name)+' đã chinh phục hòn đảo!'}</div></div><div class="vcoin"><img src="assets/vp-coin.webp?v=2026112823y" alt=""><b>${KH.vp(S,W,true)}</b></div></div>
        <div class="vrk">${rows}</div>
        <div class="vmeta">${S.round||1} vòng · ${rolls} lần đổ xúc xắc${S.tEnd&&S.t0?' · '+fmtDur(S.tEnd-S.t0):''}</div>
        <div class="vbt"><button type="button" class="tbtn pri" data-v="again" ${host?'':'disabled'}>${host?'Chơi ván mới':'Chờ chủ phòng mở ván mới'}</button><button type="button" class="tbtn vgr" data-v="review">Xem lại ván</button><button type="button" class="tbtn" data-v="map">Xem bản đồ</button></div></div>`); }
    if(rev) revRender(S,ME,api); }
  function vicClick(e){ const b=e.target.closest('[data-v]'); if(!b||b.disabled) return; const v=b.dataset.v, [S,ME,api]=lastArgs;
    if(v==='again'){ api.rematch(); return; }
    if(v==='map'){ vicClosed=vicKey; render(S,ME,api); return; }
    if(v==='review'){ vicClosed=vicKey; revTab='pl'; rev=document.createElement('div'); rev.id='krev'; document.body.appendChild(rev); rev.addEventListener('click',revClick); render(S,ME,api); } }
  function revClick(e){ const b=e.target.closest('[data-r]'); if(!b) return; const v=b.dataset.r;
    if(v==='close'){ rev.remove(); rev=null; render(...lastArgs); return; }
    if(v==='back'){ rev.remove(); rev=null; vicClosed=''; render(...lastArgs); return; }
    revTab=v; render(...lastArgs); }
  const icR=r=>`<img class="ri" src="assets/ic-${r}.webp?v=2026112823y" alt="${KH_RES[r]}" title="${KH_RES[r]}">`;
  function revRender(S,ME,api){
    const n=S.seats.length, X=Array.isArray(S.sx)?S.sx:S.seats.map(()=>({})), g=(i,k)=>(X[i]&&X[i][k])||0;
    const head=`<tr><th></th>${S.seats.map((p,i)=>`<th style="--pc:${PC[i]}"><img src="assets/house-${CN[i]||'red'}.webp?v=2026112823y" alt=""><span class="rav">${avt(S,i,api,'m')}</span><b>${api.esc(p.name)}</b><em${i===S.winner?'':' class="no" aria-hidden="true"'}>Thắng</em></th>`).join('')}</tr>`;
    const row=(lab,f,cls)=>`<tr class="${cls||''}"><td>${lab}</td>${S.seats.map((_,i)=>`<td>${f(i)}</td>`).join('')}</tr>`, sec=t=>`<tr class="sec"><td colspan="${n+1}">${t}</td></tr>`;
    const P=i=>ptsOf(S,i);
    let body='';
    if(revTab==='pl'){
      body=`<div class="rtw"><table class="rt">${head}
        ${sec('Điểm')}${row('<b>Tổng điểm</b>',i=>`<b class="big">${P(i).tot}</b>`,'tot')}${row('Nhà',i=>P(i).t)}${row('Thành phố',i=>P(i).c)}${row('Đường đã xây',i=>P(i).roads)}${row('Đường dài nhất',i=>S.P[i].lr+(P(i).lr?' ★':''))}${row('Hiệp sĩ đã dùng',i=>S.P[i].knights+(P(i).la?' ★':''))}${row('Thẻ điểm thưởng',i=>P(i).vc)}
        ${sec('Tài nguyên nhận từ xúc xắc')}${[0,1,2,3,4].map(r=>row(icR(r)+KH_RES[r],i=>(X[i]&&X[i].prod?X[i].prod[r]:0))).join('')}${row('<b>Tổng</b>',i=>`<b>${X[i]&&X[i].prod?X[i].prod.reduce((a,b)=>a+b,0):0}</b>`)}${row('Nhận lúc đặt nhà đầu',i=>g(i,'start'))}
        ${sec('Trao đổi')}${row('Ngân hàng (đưa → nhận)',i=>g(i,'bankG')||g(i,'bankR')?g(i,'bankG')+' → '+g(i,'bankR'):'—')}${row('Cảng (đưa → nhận)',i=>g(i,'portG')||g(i,'portR')?g(i,'portG')+' → '+g(i,'portR'):'—')}${row('Đổi với người chơi',i=>g(i,'trN')?g(i,'trN')+' lần<small>đưa '+g(i,'trG')+', nhận '+g(i,'trR')+'</small>':'—')}
        ${sec('Kẻ cướp và mất bài')}${row('Cướp được',i=>g(i,'stole'))}${row('Bị cướp',i=>g(i,'robbed'))}${row('Bỏ khi ra 7',i=>g(i,'disc'))}${row('Độc quyền gom được',i=>g(i,'monoG'))}${row('Mất vì Độc quyền',i=>g(i,'monoL'))}
        ${sec('Thẻ phát triển và lượt chơi')}${row('Thẻ đã mua',i=>g(i,'devB'))}${row('Thẻ đã dùng',i=>g(i,'devU'))}${row('Được mùa nhận',i=>g(i,'plenty'))}${row('Tài nguyên đã tiêu để xây/mua',i=>g(i,'spent'))}${row('Số lần đổ xúc xắc',i=>g(i,'rolls'))}${row('Đổ ra 7',i=>g(i,'sevens'))}
      </table></div>`; }
    else if(revTab==='dice'){
      const h=Array.isArray(S.dh)?S.dh:Array(13).fill(0), tot=h.reduce((a,b)=>a+b,0), W=[0,0,1,2,3,4,5,6,5,4,3,2,1], mx=Math.max(1,...h.slice(2).map((x,i)=>Math.max(x,tot*W[i+2]/36)));
      const cols=[2,3,4,5,6,7,8,9,10,11,12].map(k=>`<div class="xsc ${k===7?'s7':''}"><i class="xsn">${h[k]}</i><div class="xsb"><span class="xse" style="height:${Math.round(tot*W[k]/36/mx*100)}%"></span><span class="xsv" style="height:${Math.round(h[k]/mx*100)}%"></span></div><b>${k}</b></div>`).join('');
      const seq=(S.dr||[]).map((x,j)=>`<span class="dq ${x===7?'s7':''}"><i>${j+1}</i>${x}</span>`).join('');
      body=`<div class="rsum">Đã đổ <b>${tot}</b> lần · ra 7: <b>${h[7]}</b> lần</div><div class="xsg">${cols}</div><div class="xslg"><span><i class="lv"></i>Số lần đã ra</span><span><i class="le"></i>Mức trung bình theo xác suất</span></div><div class="rlab">Thứ tự các lần đổ</div><div class="dseq">${seq||'<span class="mute">Chưa có</span>'}</div>`; }
    else if(revTab==='map'){
      const a=root&&root.querySelector('#khs'), b=root&&root.querySelector('#khd'), vb=`${VB.minX} ${VB.minY} ${VB.w} ${VB.h}`;
      body=`<div class="rmap"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${a?a.innerHTML:''}</svg><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" class="top">${b?b.innerHTML.replace(/class="(hot|spot|vspot|vhit|ehit|pickh)[^"]*"/g,'class="hid"'):''}</svg></div><div class="rleg">${S.seats.map((p,i)=>`<span style="--pc:${PC[i]}"><img src="assets/house-${CN[i]||'red'}.webp?v=2026112823y" alt="">${avt(S,i,api,'s')}${api.esc(p.name)}</span>`).join('')}</div>`; }
    else { const L=S.log.slice().reverse(); body=`<div class="rlog">${L.map((l,j)=>`<div><i>${j+1}</i>${api.esc(l)}</div>`).join('')}</div>`; }
    const tabs=[['pl','Người chơi'],['dice','Xúc xắc'],['map','Bản đồ'],['log','Nhật ký']].map(([k,t])=>`<button type="button" class="rtab ${revTab===k?'on':''}" data-r="${k}">${t}</button>`).join('');
    setH(rev,`<div class="rpn"><i class="xnl n1"></i><i class="xnl n2"></i><i class="xnl n3"></i><i class="xnl n4"></i><div class="rhd"><div class="rtt">Xem lại ván</div><button type="button" class="rx" data-r="close" aria-label="Đóng">×</button></div><div class="rtabs">${tabs}</div><div class="rbody">${body}</div><div class="rft"><button type="button" class="tbtn" data-r="back">Về bảng kết quả</button><button type="button" class="tbtn" data-r="close">Xem bản đồ thật</button></div></div>`);
    if(revTab==='log'){ const lg=rev.querySelector('.rlog'); if(lg&&!lg.__s){ lg.__s=1; } } }
  let TG=[0,0,0,0,0], TW=[0,0,0,0,0], tradeSeenGame=null, tradeSeenTurn=null, standardBankRate=false;
  // Một bảng duy nhất: ngân hàng là một đối tác; cảng chỉ thay đổi tỷ lệ tốt nhất.
  function tradePanelHTML(S,ME,api,P,main,bestRates){
    const bank=pop==='bank', hasPort=bestRates.some(x=>x<4), rt=standardBankRate?[4,4,4,4,4]:bestRates; TG=TG.map((x,r)=>Math.min(x,P.res[r]));
    const sg=TG.reduce((a,b)=>a+b,0),sw=TW.reduce((a,b)=>a+b,0),elig=P.res.map((n,r)=>n>=rt[r]);
    if(ot>=0&&(ot===ME||ot>=S.seats.length))ot=-1;
    if(bank&&!elig[tg]&&elig.some(Boolean))tg=elig.findIndex(Boolean);
    if(tw===tg)tw=(tg+1)%5;
    const target=(label,val,active,color)=>`<button type="button" class="kh-trade-target ${active?'on':''}" data-a="tgt" data-p="${val}" aria-pressed="${active}" title="${label}" ${color?`style="--pc:${color}"`:''}>${color?'<i></i>':''}<span>${label}</span></button>`;
    const targets=target('Tất cả',-1,!bank&&ot<0)+S.seats.map((p,k)=>k===ME?'':target(api.esc(p.name),k,!bank&&ot===k,PC[k])).join('')+target('Ngân hàng',-2,bank);
    const col=(r,isG)=>{
      const has=P.res[r],img=`<img src="assets/ic-${r}.webp?v=2026112823y" alt="${KH_RES[r]}">`;
      if(bank){const disabled=isG?!elig[r]:r===tg,sel=isG?tg===r:tw===r;
        return `<div class="kh-trade-cell"><button type="button" class="rbtn kh-qty-card ${sel?'sel':''} ${isG&&rt[r]<4?'kh-rate-owned':''}" data-a="${isG?'bg':'bw'}" data-r="${r}" ${disabled?'disabled':''} title="${isG?'Đổi '+rt[r]+' '+KH_RES[r]+' lấy 1':'Nhận '+KH_RES[r]}">${isG?`<span class="kh-stock" title="Đang có">${has}</span>`:''}${img}<b>${isG?rt[r]+':1':'1'}</b></button></div>`;}
      const v=isG?TG[r]:TW[r],canP=v<9&&(!isG||has>v),add=isG?'tgp':'twp',sub=isG?'tgm':'twm';
      return `<div class="kh-trade-cell"><button type="button" class="rbtn kh-qty-card ${v?'sel':''}" data-a="${add}" data-r="${r}" ${canP?'':'disabled'} title="Thêm ${KH_RES[r]}" aria-label="Thêm ${KH_RES[r]}, đã chọn ${v}">${isG?`<span class="kh-stock" title="Đang có">${has}</span>`:''}<span class="kh-plus" aria-hidden="true">+</span>${img}<b>${v}</b></button><button type="button" class="kh-qty-minus" data-a="${sub}" data-r="${r}" ${v?'':'disabled'} aria-label="Bớt ${KH_RES[r]}">−</button></div>`;
    };
    const hint=tradeError||(!main?(S.turn!==ME?'Chờ đến lượt bạn.':S.step==='roll'?'Đổ xúc xắc trước khi đổi.':S.offer?'Chờ yêu cầu trao đổi hiện tại.':'Chưa thể trao đổi.'):bank&&!elig.some(Boolean)?'Chưa đủ tài nguyên để đổi.':!bank&&(!sg||!sw)?'Chọn ít nhất 1 lá đưa và 1 lá lấy.':'');
    const ready=main&&!pendingOffer&&(bank?elig[tg]&&tg!==tw:sg>0&&sw>0);
    const rateControl=bank&&hasPort?`<span class="kh-bank-rate" role="group" aria-label="Chọn tỷ lệ trao đổi"><button type="button" data-a="bank-rate" data-k="best" aria-pressed="${!standardBankRate}" title="Dùng tỷ lệ tốt nhất từ cảng">Ưu đãi cảng</button><button type="button" data-a="bank-rate" data-k="standard" aria-pressed="${standardBankRate}" title="Đổi 4 lấy 1 để giảm số lá trên tay">4:1 thường</button></span>`:'';
    const after=bank&&elig[tg]&&tg!==tw?KH.tot(P.res)-rt[tg]+1:null;
    const afterHint=after!==null?`<small class="kh-bank-after ${after>7?'risk':'safe'}" title="Số lá còn trên tay sau giao dịch">Còn ${after} lá</small>`:'';

    const submit=bank?`Đổi ${rt[tg]} <img class="ri" src="assets/ic-${tg}.webp?v=2026112823y" alt="${KH_RES[tg]}"> lấy 1 <img class="ri" src="assets/ic-${tw}.webp?v=2026112823y" alt="${KH_RES[tw]}">`:'Gửi yêu cầu đổi';
    return `<div class="plb kh-trade-choose">Đổi với</div><div class="kh-trade-recipients" role="group" aria-label="Đổi với">${targets}</div><div class="plb kh-trade-label"><span>Đưa ${bank?(hasPort?'':'<small>· 4:1</small>'):'<small>· Chạm để thêm</small>'}</span>${rateControl}</div><div class="rrow">${KH_RES.map((_,r)=>col(r,true)).join('')}</div><div class="plb kh-trade-label"><span>Lấy</span>${afterHint}</div><div class="rrow">${KH_RES.map((_,r)=>col(r,false)).join('')}</div>${hint?`<div class="kh-trade-hint" role="status">${hint}</div>`:''}<div class="kh-trade-footer">${bank?'':`<button type="button" class="tbtn kh-clear-trade" data-a="tclr" ${sg||sw?'':'disabled'} title="Xóa lựa chọn">Làm lại</button>`}<button type="button" class="tbtn pri wide kh-trade-submit" data-a="${bank?'trade':'offer'}" ${ready?'':'disabled'}>${submit}</button></div>`;
  }
  let dmod=null, dstat=false, smod=null;
  function statModal(S){ if(!dstat){ if(smod){ smod.remove(); smod=null; } return; }
    if(!smod){ smod=document.createElement('div'); smod.id='kdst'; document.body.appendChild(smod); smod.addEventListener('click',e=>{ dstat=false; statModal(S); }); }
    const h=Array.isArray(S.dh)?S.dh:Array(13).fill(0), tot=h.reduce((a,b)=>a+b,0), W=[0,0,1,2,3,4,5,6,5,4,3,2,1], mx=Math.max(1,...h.slice(2).map((x,i)=>Math.max(x,tot*W[i+2]/36)));
    const cols=[2,3,4,5,6,7,8,9,10,11,12].map(n=>{ const ex=tot*W[n]/36; return `<div class="xsc ${n===7?'s7':''}"><i class="xsn">${h[n]}</i><div class="xsb"><span class="xse" style="height:${Math.round(ex/mx*100)}%"></span><span class="xsv" style="height:${Math.round(h[n]/mx*100)}%"></span></div><b>${n}</b></div>`; }).join('');
    morph(smod,`<div class="xdp xst"><i class="xnl n1"></i><i class="xnl n2"></i><i class="xnl n3"></i><i class="xnl n4"></i><div class="xstt">Thống kê xúc xắc</div><div class="xsts">Ván này đã đổ <b>${tot}</b> lần</div><div class="xsg">${cols}</div><div class="xslg"><span><i class="lv"></i>Số lần đã ra</span><span><i class="le"></i>Mức trung bình theo xác suất</span></div><div class="xsh">Chạm bất kỳ đâu để đóng</div></div>`); }

  /* Chọn người để cướp: bảng riêng nằm trên cùng (như bảng bỏ bài), không nằm trong khung bàn nên không bị dải thông báo, ô người chơi hay bàn đè lên */
  let cmod=null;
  function cuopModal(S,ME,api){ const vs=robH!=null&&ME>=0&&S.turn===ME&&S.step==='robber'&&S.phase!=='over'?KH.victims(S,robH,ME):[];
    if(!vs.length){ if(cmod){ cmod.remove(); cmod=null; } return; }
    if(!cmod){ cmod=document.createElement('div'); cmod.id='kcuop'; cmod.setAttribute('role','dialog'); cmod.setAttribute('aria-label','Chọn người để cướp'); document.body.appendChild(cmod); cmod.addEventListener('click',onClick); }
    setH(cmod,`<div class="kcp"><div class="kct"><img src="assets/robber.webp?v=2026112823y" alt="">Cướp 1 lá của ai?</div><div class="kcl">${vs.map(v=>`<button type="button" class="kcn" data-vic="${v}" style="--pc:${PC[v]}">${avt(S,v,api,'s')}<b>${api.esc(S.seats[v].name)}</b><span>${KH.tot(S.P[v].res)} lá</span></button>`).join('')}</div><button type="button" class="kcx" data-a="cuop-lai">Chọn ô khác</button></div>`); }
  function dscModal(S,ME,api,need,P){ if(!need||!P){ if(dmod){ dmod.remove(); dmod=null; } return; }
    if(!dmod){ dmod=document.createElement('div'); dmod.id='kdsc'; document.body.appendChild(dmod); dmod.addEventListener('click',onClick); }
    const sel=dsc.reduce((a,b)=>a+b,0), V='?v=2026112823y';
    const cols=KH_RES.map((nm,r)=>{ const has=P.res[r], n=dsc[r]; return `<div class="xdc ${n?'pick':''} ${has?'':'none'}"><div class="xdi"><img src="assets/ic-${r}.webp${V}" alt=""><i>${has}</i></div><b class="xdn">${nm}</b>
      <div class="xstep"><button type="button" class="xpm" data-a="dplus" data-r="${r}" ${has>n&&sel<need?'':'disabled'} aria-label="Thêm ${nm}">+</button><div class="xdv">${n}</div><button type="button" class="xpm" data-a="dminus" data-r="${r}" ${n?'':'disabled'} aria-label="Bớt ${nm}">−</button></div></div>`; }).join('');
    morph(dmod,`<div class="xdp"><i class="xnl n1"></i><i class="xnl n2"></i><i class="xnl n3"></i><i class="xnl n4"></i><div class="xdt"><img src="assets/robber.webp${V}" alt="">RA SỐ 7!</div>
      <div class="xds">Bạn có <b>${KH.tot(P.res)}</b> lá — phải bỏ <b>${need}</b> lá</div>
      <div class="xdg">${cols}</div>
      <div class="xdpr"><span style="width:${Math.round(sel/need*100)}%"></span><em>Đã chọn ${sel}/${need}</em></div>
      <div class="xdb"><button type="button" class="tbtn" data-a="dauto">Tự chọn</button><button type="button" class="tbtn" data-a="dclr" ${sel?'':'disabled'}>Làm lại</button><button type="button" class="tbtn pri xdok" data-a="ddo" ${sel===need?'':'disabled'}>Bỏ ${need} lá</button></div></div>`); }
  let lastTk=-1; function tickView(S,ME,api){ const el=root&&root.querySelector('.pl.turn .tmr'); if(!el) return; const l=Math.max(0,60-Math.floor((api.now()-S.turnAt)/1000)); el.textContent=l; const low=l<=10&&l>0; el.classList.toggle('low',low); const pl=el.closest('.pl'); if(pl) pl.classList.toggle('lowt',low); if(low&&l!==lastTk&&S.turn===ME&&S.phase!=='over'){ try{ SFX.tone(l<=3?1500:1100,.09,{type:'square',vol:.16}); }catch(e){} } lastTk=l; }
  function onChange(e){ const s=e.target.dataset.s; if(!s) return; const v=+e.target.value; if(s==='g') tg=v; else if(s==='w') tw=v; else if(s==='og') og=v; else if(s==='oq') oq=v; else if(s==='ow') ow=v; else if(s==='on') on=v; else if(s==='ot') ot=v; render(window.__S,Table.API.me(),Table.API); }
  function offerAction(S,t){
    return {t,gameAt:S.t0,offerAt:S.offer.at,offerFrom:S.offer.from};
  }
  function onClick(e){ const api=Table.API, S=window.__S, ME=api.me(); if(!S) return; const rr=()=>render(S,ME,api);
    const t=e.target.closest('[data-port],[data-v],[data-e],[data-c],[data-h],[data-vic],[data-m],[data-a],[data-dev],[data-pr]'); if(!t) return; const d=t.dataset;
    if (t.disabled) return;
    if (d.v!=null){ const v=+d.v; if(ME<0||S.turn!==ME||!KH.V[v]||!KH.townOK(S,ME,v)||!(S.phase==='setup'&&S.step==='town'||buildReady(S,ME).town))return; mode=null; api.act({t:'town',v:+d.v}); rr(); return; }
    if (d.e!=null){ const i=+d.e; if(ME<0||S.turn!==ME||!KH.E[i]||!KH.roadOK(S,ME,i)||!(S.phase==='setup'&&S.step==='road'||buildReady(S,ME).road))return; mode=null; api.act({t:'road',e:+d.e}); const S2=window.__S; if(!S2.free) mode=null; render(S2,ME,api); return; }
    if (d.c!=null){ const o=S.vo[+d.c]; if(!buildReady(S,ME).city||!o||o.p!==ME||o.city)return; mode=null; api.act({t:'city',v:+d.c}); rr(); return; }
    if (d.vic!=null){ api.act({t:'robber',h:robH,v:+d.vic}); robH=null; return; }
    if (d.port!=null){ const i=+d.port, t=S.ports[i], Pm=S.P[ME]; if(!Pm) return; const rp=KH.rates(S,ME); pop='bank';standardBankRate=false; if(t>=0) tg=t; else { const f=Pm.res.findIndex((x,r)=>x>=rp[r]); if(f>=0) tg=f; } if(tw===tg) tw=(tg+1)%5; rr(); return; }
    if (d.h!=null){ if(!(S.turn===ME&&S.step==='robber')) return; const h=+d.h; if(h===S.robber){ say('Hãy chọn ô khác ô hiện tại'); return; }
      const vs=KH.victims(S,h,ME); if(vs.length>1){ robH=h; rr(); } else api.act({t:'robber',h,v:vs[0]}); return; }
    SFX.pop();
    if (d.m){ mode = mode===d.m?null:d.m; rr(); return; }
    if (d.dev){ if(d.dev==='knight') api.act({t:'knight'}); else if(d.dev==='road') api.act({t:'roaddev'}); else { dsel=d.dev; DP=[]; rr(); } return; }
    if (d.pr!=null){ const r=+d.pr; if(dsel==='mono'){ api.act({t:'mono',r}); dsel=null; } else { DP.push(r); if(DP.length===2){ api.act({t:'plenty',r1:DP[0],r2:DP[1]}); dsel=null; } else say('Đã chọn '+KH_RES[r]+', chọn thêm 1 lá'); } return; }
    const a=d.a; if(early(e))return; if(a==='notice-history'){const hist=root.querySelector('.kh-notice-history');hist.hidden=!hist.hidden;t.setAttribute('aria-expanded',String(!hist.hidden));return;} if(a==='cuop-lai'){ robH=null; rr(); return; } if(a==='dstat'){ dstat=!dstat; rr(); return; }
    if(a==='dplus'||a==='dminus'){ const Pm=ME>=0?S.P[ME]:null, nd=S.disc&&S.disc[ME]; if(!Pm||!nd) return; const r=+d.r, sel=dsc.reduce((x,y)=>x+y,0); if(a==='dplus'){ if(sel>=nd){ say('Đã chọn đủ '+nd+' lá — bấm nút Bỏ lá'); return; } if(dsc[r]>=Pm.res[r]) return; dsc[r]++; } else { if(dsc[r]<=0) return; dsc[r]--; } rr(); return; }
    if(a==='dpick'){ const Pm=ME>=0?S.P[ME]:null, nd=S.disc&&S.disc[ME]; if(!Pm||!nd) return; const r=+d.r, sel=dsc.reduce((x,y)=>x+y,0); if(sel>=nd){ say('Đã chọn đủ '+nd+' lá — bấm Bỏ lá để xác nhận'); return; } if(dsc[r]>=Pm.res[r]) return; dsc[r]++; rr(); return; }
    if(a==='dclr'){ dsc=[0,0,0,0,0]; rr(); return; }
    if(a==='dauto'){ const Pm=S.P[ME], nd=S.disc&&S.disc[ME]; if(Pm&&nd){ dsc=KH.autoLost(Pm,nd); rr(); } return; }
    if(a==='ddo'){ const nd=S.disc&&S.disc[ME]; if(nd&&dsc.reduce((x,y)=>x+y,0)===nd){ api.act({t:'discard',res:dsc.slice()}); dsc=[0,0,0,0,0]; } return; }
    if (a==='closepop'){ pop=null;standardBankRate=false;tradeError=''; rr(); return; } if(a==='dcancel'){ dsel=null; rr(); return; } if(a==='again'){ api.rematch(); return; }
    if (a==='res'){ const r=+d.r, Pm=ME>=0?S.P[ME]:null; if(!Pm||Pm.res[r]<1){ say('Bạn chưa có '+KH_RES[r]+' để đổi'); return; } TG=[0,0,0,0,0]; TW=[0,0,0,0,0]; TG[r]=1; pop='offer';standardBankRate=false; rr(); return; }
    if(a==='trade-open'){if(pendingOffer){say('Đang chờ chủ phòng xác nhận yêu cầu trao đổi.');return;}if(S.offer){panel=panel==='offer'?'':'offer';syncPanel();return;}standardBankRate=false;tradeError='';panel=''; if(pop){ pop=null; } else { pop='offer'; ot=-1; TG=[0,0,0,0,0]; TW=[0,0,0,0,0]; } rr(); return; }
    if(a==='bank-rate'){if(pop!=='bank'||ME<0)return;standardBankRate=d.k==='standard';rr();return;}
    if (a==='pop'){ pop=pop===d.k?null:d.k; if(pop==='offer'){ TG=[0,0,0,0,0]; TW=[0,0,0,0,0]; } rr(); return; }
    if (a==='bg'){ tg=+d.r; if(tw===tg) tw=(tg+1)%5; rr(); return; }
    if (a==='bw'){ tw=+d.r; rr(); return; }
    if (a==='og'){ og=+d.r; if(ow===og) ow=(og+1)%5; rr(); return; }
    if (a==='ow'){ ow=+d.r; if(og===ow) og=(ow+1)%5; rr(); return; }
    if (a==='trade'){ if(ME<0||S.turn!==ME||S.phase!=='play'||S.step!=='main'||S.offer||pop!=='bank')return; const rate=standardBankRate?4:KH.rates(S,ME)[tg]; if(S.P[ME].res[tg]<rate||tg===tw)return; const ok=api.act({t:'trade',give:tg,get:tw,bank:rate===4});if(ok===false){tradeError='Chưa thực hiện được giao dịch. Hãy thử lại.';say(tradeError);rr();return;}pop=null;standardBankRate=false;rr();return; }
    if (a==='offerto'){ ot=+d.p; pop='offer'; rr(); return; }
    if (a==='offer'){
      if(pendingOffer)return;
      if(ME<0||S.turn!==ME||S.phase!=='play'||S.step!=='main'||S.offer||pop!=='offer'||!TG.some(x=>x)||!TW.some(x=>x)){tradeError='Hãy chọn tài nguyên và gửi trong lượt của bạn, sau khi đổ xúc xắc.';say(tradeError);rr();return;}
      const give=TG.slice(),get=TW.slice(), to=ot, remote=api.mode()==='client';
      if(remote)pendingOffer={game:S.t0,seat:ME,ev:S.ev&&S.ev.n,give,get,to};
      tradeError='';const ok=api.act({t:'offer',give,get,to});
      if(ok===false){pendingOffer=null;tradeError='Chưa gửi được yêu cầu. Hãy thử lại.';say(tradeError);rr();return;}
      pop=null;
      if(remote&&pendingOffer){const p=pendingOffer;clearTimeout(pendingOfferTimer);pendingOfferTimer=setTimeout(()=>{if(pendingOffer!==p)return;pendingOffer=null;const args=lastArgs;if(!args||args[0].t0!==p.game)return;tradeError='Chưa nhận được xác nhận từ chủ phòng. Kiểm tra kết nối rồi thử lại.';say(tradeError);if(args[0].turn===p.seat&&args[0].step==='main'&&!args[0].offer){TG=p.give;TW=p.get;ot=p.to;pop='offer';panel='';}render(...args);},6500);}
      else{TG=[0,0,0,0,0];TW=[0,0,0,0,0];}
      rr();return;
    }
    if (a==='tgp'||a==='tgm'||a==='twp'||a==='twm'){ tradeError='';const r=+d.r, Pm=ME>=0?S.P[ME]:null; if(!Pm) return; const V=a[1]==='g'?TG:TW, O=a[1]==='g'?TW:TG;
      if(a[2]==='p'){ if(a[1]==='g'&&V[r]>=Pm.res[r]) return; if(V[r]>=9) return; if(O[r]) O[r]=0; V[r]++; } else { if(V[r]<=0) return; V[r]--; } rr(); return; }
    if (a==='tgt'){ const dest=+d.p;if(dest===-2){const rates=standardBankRate?[4,4,4,4,4]:KH.rates(S,ME),selected=TG.findIndex((x,r)=>x>0&&S.P[ME].res[r]>=rates[r]);if(selected>=0)tg=selected;const wanted=TW.findIndex((x,r)=>x>0&&r!==tg);if(wanted>=0)tw=wanted;pop='bank';}else{ot=dest;pop='offer';}rr();return; }
    if (a==='tclr'){ TG=[0,0,0,0,0]; TW=[0,0,0,0,0]; rr(); return; }
    if (a==='yes'||a==='no'){const o=S.offer;if(!o||ME<0||ME===o.from||(o.to>=0&&o.to!==ME)||(o.no||[]).includes(ME))return;const ok=api.act({...offerAction(S,'answer'),ok:a==='yes'});if(ok===false){say('Chưa gửi được phản hồi. Hãy thử lại.');return;}panel='';syncPanel();
      /* máy chủ phòng chưa nhận được câu trả lời (mạng rớt): lời mời còn đó thì mở lại bảng để bấm lại */
      if(api.mode()==='client'){const k=seenOffer;setTimeout(()=>{if(lastArgs&&k===seenOffer&&!panel&&invited(lastArgs[0],lastArgs[1])){openOffer();syncPanel();}},9000);}return;}
    if(a==='cancel'){ if(S.offer&&ME===S.offer.from) api.act(offerAction(S,'cancel')); return; }
    if (a) api.act({t:a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();

/* ========== GIỌNG NGƯỜI THẬT CHO CATAN (kẻ cướp ra 7 + kết ván) ========== */
var DAOVOICE;
(function(){
  if(typeof KHUI==='undefined'||!KHUI.render) return;
  var vbase='../../assets/sfx/voice/';
  var ALL=['dao-v-robber','dao-v-win','dao-v-offer'];
  var buf={},tried={},cur=null,loaded=false;
  function load(n){ if(buf[n]||tried[n]||typeof SFX==='undefined'||!SFX.ctx) return; tried[n]=1;
    fetch(vbase+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
  function loadAll(){ if(loaded||typeof SFX==='undefined'||!SFX.ctx) return; loaded=true; ALL.forEach(load); }
  DAOVOICE=function(n){ if(typeof SFX==='undefined'||!SFX.ok||!SFX.ok()) return; load(n); var d=buf[n]; if(!d) return;
    if(cur){ try{cur.stop();}catch(e){} cur=null; }
    var c=SFX.ctx,s=c.createBufferSource(),g=c.createGain(); s.buffer=d; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); cur=s; };
  document.addEventListener('pointerdown',function(){ if(SFX&&SFX.init)SFX.init(); setTimeout(loadAll,80); },{once:true});
  var overDone=false;
  function watch(S){ if(!S) return; loadAll();
    if(S.phase==='over'){ if(!overDone&&SFX&&SFX.ok&&SFX.ok()){ overDone=true; setTimeout(function(){DAOVOICE('dao-v-win');},400); } }
    else overDone=false; }
  var r=KHUI.render; KHUI.render=function(S,ME,api){ try{watch(S);}catch(e){} return r.apply(this,arguments); };
})();
