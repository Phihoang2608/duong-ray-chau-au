/* ===================== THUNG LŨNG HÒA SẮC: HÌNH (đồ chơi 3D dựng sẵn thành ảnh, xem tools/thung-lung) =====================
   Mọi ảnh dựng cùng một góc máy nên chỉ cần đặt đúng chỗ là khớp. Đơn vị: 1 = bán kính ô. */
const TLART=(()=>{
  const DIR='assets/do-choi/', V='?v=4', SE=Math.sin(55*Math.PI/180), CE=Math.cos(55*Math.PI/180);
  const BW=9.5, BH=11.2, BCY=5.65, SW=2.4, SH=3.2, SB=.95, TH=.42;
  const src=n=>DIR+n+'.webp'+V, img=(n,c,a)=>`<img class="${c||''}" src="${src(n)}" alt="${a||''}" draggable="false">`;
  const pc=x=>(100*x).toFixed(3)+'%';
  /* tâm ô trên ảnh bàn chơi, tính theo phần trăm */
  const at=k=>{ const [c,r]=k.split(',').map(Number); return [BW/2+(c-2)*1.62, BCY+(r+TL.OFF[c]-2.5)*1.836*SE-.046]; };
  const TOK={b:'o-b',g:'o-g1',n:'o-n1',v:'o-t1',y:'o-y1',r:'o-r1'};
  const tok=(t,c)=>img(TOK[t],'tk '+(c||''),TL_CN[t]);
  /* tên ảnh của 1 chồng: có thú đứng trên thì dùng bản mặt phẳng */
  function stackImg(c){ const cd=TL.codeOf(c.st); if(!cd) return null; let n=cd==='r'?(c.st[0]==='g'?'rg':'rn'):cd; if(c.a!=null&&/^(t2|t3|g2|g3|rn|rg)$/.test(n)) n+='_'; return 'o-'+n; }
  const ICON={b:'o-b',g1:'o-g1',g2:'o-g2',g3:'o-g3',t1:'o-t1',t2:'o-t2',t3:'o-t3',y1:'o-y1',y2:'o-y2',y3:'o-y3',r:'o-rn'};
  const VE={a:'<svg viewBox="0 0 40 36"><g fill="#8a5230"><ellipse cx="20" cy="24" rx="9" ry="7.500"/><ellipse cx="8.500" cy="16" rx="4" ry="5"/><ellipse cx="31.500" cy="16" rx="4" ry="5"/><ellipse cx="15" cy="8.500" rx="4" ry="5.200"/><ellipse cx="25" cy="8.500" rx="4" ry="5.200"/></g></svg>',o:'<svg viewBox="0 0 40 36"><path d="M10 4h20l9 14-9 14H10L1 18Z" fill="#fff6d8" stroke="#c99a4a" stroke-width="2.500" stroke-dasharray="4 3"/></svg>'};
  const gach='<svg class="gx" viewBox="0 0 40 36"><circle cx="20" cy="18" r="15.500" fill="none" stroke="#d3231f" stroke-width="3.600"/><path d="M9 29 31 7" stroke="#d3231f" stroke-width="3.600"/></svg>';
  /* số tầng ghi ở chân chồng, nhìn là biết cao mấy, kể cả khi có thú đứng trên */
  const tang=n=>`<svg class="tg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fffdf4" stroke="#2c3a22" stroke-width="2"/><text x="12" y="17.500" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="16" fill="#2c3a22">${n}</text></svg>`;
  const icon=c=>VE[c]?`<span class="ic ve" role="img" aria-label="${tlCodeName(c)}">${VE[c]}</span>`:`<span class="ic">${img(ICON[c],'',tlCodeName(c))}</span>`;
  const cam=c=>`<span class="ic cam" title="Không kề ${tlXa(c)}">${VE[c]||img(ICON[c]||ICON[c+'1'],'','Không kề '+tlXa(c))}${gach}</span>`;
  /* ---- lá thú: cỡ chữ theo bề rộng lá (cqw) nên to nhỏ đều đọc được ---- */
  function card(h,o){ o=o||{}; const a=TL_ANIMALS[h.id], n=h.n||0, tag=o.attr?'button':'div';
    const lb=`Thẻ ${a.name}: đứng trên ${tlCodeName(a.on)}, kề ${a.near.map(tlCodeName).join(' và ')}${a.xa?', không kề '+tlXa(a.xa):''}. Điểm ${a.s.join(', ')}`;
    return `<${tag} class="hc k-${a.on[0]} ${o.cls||''}" ${o.attr||''} ${tag==='button'?`type="button" aria-label="${lb}"`:''}><span class="hb"><span class="ha">${img('the-'+a.k,'',a.name)}</span><span class="hn">${a.name}</span>
      <span class="hr"><span class="on">${icon(a.on)}</span><i>+</i><span class="nr n${a.near.length+(a.xa?1:0)}">${a.near.map(icon).join('')}${a.xa?cam(a.xa):''}</span></span>
      <span class="hp">${a.s.map((v,i)=>`<b class="${i<n?'on':''}">${v}</b>`).join('')}</span></span></${tag}>`; }
  /* ---- linh thú: khung vàng, ô đứng + cách tính điểm bằng chữ ---- */
  const linh=(id,right,cls)=>{ const a=TL_LINH[id]; return `<li class="lt ${cls||''}"><span class="lp k-${a.on[0]}">${img('the-'+a.k,'',a.name)}</span><span class="lx"><b>${a.name}</b><span class="lo">${icon(a.on)}<em>Đứng trên ${tlCodeName(a.on)}${/2/.test(a.on)?' trở lên':''}</em></span><span class="ld">${a.d}.</span></span><span class="lr">${right||''}</span></li>`; };
  const raft=r=>`<span class="rf">${img('be','rb')}${r.p.map((t,i)=>tok(t,'p'+i)).join('')}</span>`;
  const drop='<svg class="dr" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.5C6 8 2.5 11.5 2.5 15.500a7.5 7.5 0 0 0 15 0C17.5 11.5 14 8 10 1.500Z" fill="#37a8f0" stroke="#14609c" stroke-width="1.6"/><path d="M6.2 15.500a3.8 3.8 0 0 0 2.6 3.6" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>';
  /* ---- bàn chơi: khung dựng một lần, sau đó chỉ đổi ảnh ô nào thay đổi ---- */
  function board(host,small){
    const g=[`<img class="bg" src="${src('ban')}" alt="Bàn chơi" draggable="false">`], C={}, ord=TL.KEYS.slice().sort((a,b)=>at(a)[1]-at(b)[1]);
    let lo='',mi='',hi=''; ord.forEach(k=>{ const [x,y]=at(k);
      lo+=`<i class="hl" data-l="${k}" style="left:${pc(x/BW)};top:${pc(y/BH)}"></i>`;
      mi+=`<div class="cl" data-c="${k}" style="left:${pc((x-SW/2)/BW)};top:${pc((y-(SH-SB))/BH)}"></div>`;
      if(!small) hi+=`<button type="button" class="ht" data-hex="${k}" aria-label="Ô ${k}" style="left:${pc(x/BW)};top:${pc(y/BH)}"></button>`; });
    host.innerHTML=g.join('')+lo+mi+hi; ord.forEach(k=>{ C[k]={c:host.querySelector(`[data-c="${k}"]`),l:host.querySelector(`[data-l="${k}"]`),h:host.querySelector(`[data-hex="${k}"]`),s:'',on:null}; });
    return { sync(P,hl,fresh){ TL.KEYS.forEach(k=>{ const q=C[k], c=P.board[k], sg=c.st.join('')+'|'+c.a;
        if(q.s!==sg){ q.s=sg; const n=stackImg(c), up=(c.st.length*TH*CE/SH*100).toFixed(2); q.c.innerHTML=(n?img(n,'sk'+(fresh===k&&c.a==null?' pop':'')):'')+(c.a!=null?`<img class="an${c.a>=100?' lt':''}${fresh===k?' pop':''}" style="bottom:${up}%" src="${src('t-'+tlCon(c.a).k)}" alt="${tlCon(c.a).name}" draggable="false">`:'')+(c.st.length>1&&c.st[c.st.length-1]!=='r'?tang(c.st.length):'');
          if(q.h){ q.h.style.marginTop=(-c.st.length*.77)+'%'; q.h.setAttribute('aria-label',(c.st.length?tlCodeName(TL.codeOf(c.st)):'Ô trống')+(c.a!=null?', có '+tlCon(c.a).name:'')); } }
        const on=!!(hl&&hl[k]); if(q.on!==on){ q.on=on; q.l.className='hl'+(on?' on':''); if(q.h) q.h.classList.toggle('on',on); } }); },
      cell:k=>C[k]&&C[k].c }; }
  return {src,img,tok,icon,cam,card,linh,raft,drop,board,BW,BH};
})();
