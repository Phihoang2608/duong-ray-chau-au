/* TRANG XẾP HẠNG — hai tab: Hạng của tôi | BXH tuần.
   Chỉ là phần hiển thị: công thức Rank, tinh túy, phần thưởng (LG_PRIZE) và reset tuần vẫn nằm nguyên trong core/prog.js. */
(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PB=()=>window.PBG, PR=()=>{ const p=PB(); return p&&p.prog; };
  const ROOT='brand/';
  const IC={
    es:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#E8B84D" d="M12 1.5c.7 5.6 3.4 8.3 9 9v3c-5.6.7-8.3 3.4-9 9h0c-.7-5.6-3.4-8.3-9-9v-3c5.6-.7 8.3-3.4 9-9z"/></svg>',
    crown:'<svg class="xh-crown" viewBox="0 0 34 26" aria-hidden="true"><path fill="#E8B84D" stroke="#B8862B" stroke-width="1.2" stroke-linejoin="round" d="M3 21 1.6 6.5l8 6L17 2l7.4 10.5 8-6L31 21z"/><rect x="3" y="21" width="28" height="4" rx="1.6" fill="#D6A23A" stroke="#B8862B" stroke-width="1.2"/><circle cx="17" cy="14.5" r="2.1" fill="#fff" opacity=".9"/></svg>',
    gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="2"/><path d="M2.5 9h19V6.5a1 1 0 0 0-1-1h-17a1 1 0 0 0-1 1zM12 5.5v15M12 5.5C10.5 2.5 7 2.6 7 4.6c0 1.2 2 .9 5 .9zm0 0c1.500-3 5-2.900 5-.9 0 1.200-2 .9-5 .9z"/></svg>',
    clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>',
    me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.500c0 4.300-2.900 7.600-7 9.500-4.100-1.900-7-5.200-7-9.500V6z"/><path d="M9 12l2.200 2.200L15.200 10"/></svg>',
    wk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    back:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  const fnum=x=>{ const v=Math.round(x*10)/10; return (v%1===0?String(v):v.toFixed(1)).replace('.',','); };
  const avHTML=av=>{ const p=PR(); let h=''; try{ h=p.avInner(av); }catch(e){ h=esc(av||''); } return '<span class="xh-av">'+h+'</span>'; };

  const nut=r=>{ const p=PB(); return p&&p.nutHS?p.nutHS(r.uid,r.name,r.av):''; };   // chạm vào người chơi: mở hồ sơ (core/ho-so.js)

  let ladPrev=null, ladInit=false, tab='me', board=null, boardAt=0, busy=false, sel=-1, cdTm=null, built=false;

  /* ---------- thời gian tuần ---------- */
  function weekInfo(wk){ // wk = 'YYYY-MM-DD' (thứ Hai, giờ Việt Nam)
    let a=String(wk||'').split('-').map(Number);
    if(a.length!==3||!a[0]){ const d=new Date(Date.now()+7*3600e3); d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7)); a=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]; }
    const start=Date.UTC(a[0],a[1]-1,a[2])-7*3600e3, end=start+7*864e5, s=new Date(start+7*3600e3), e=new Date(end-1+7*3600e3);
    const dm=d=>String(d.getUTCDate()).padStart(2,'0')+'/'+String(d.getUTCMonth()+1).padStart(2,'0');
    return {end, label:dm(s)+'–'+dm(e)}; }
  function cdText(end){ let ms=end-Date.now(); if(ms<=0) return 'Đang chốt bảng';
    const m=Math.floor(ms/6e4), d=Math.floor(m/1440), h=Math.floor(m%1440/60), mi=m%60, p=n=>String(n).padStart(2,'0');
    return d>0?('Còn '+d+' ngày '+p(h)+' giờ '+p(mi)+' phút'):h>0?('Còn '+h+' giờ '+p(mi)+' phút'):('Còn '+mi+' phút'); }
  function tick(){ const el=document.querySelectorAll('[data-xhcd]'); if(!el.length) return; const t=cdText(weekInfo(board&&board.wk).end); el.forEach(x=>x.textContent=t); }

  /* ---------- BXH TUẦN ---------- */
  function myState(B){ // hạng tuần của mình + khoảng cách tinh túy với người ngay phía trên
    const R=B.rows, i=R.findIndex(r=>r.uid===B.me), es=B.mine||0, st={es, pos:0, posTxt:'—', gapLb:'Khoảng cách', gapTxt:'—', prizePos:0};
    if(i>=0&&es>0){
      if(B.exact){ st.pos=i+1; st.posTxt='#'+st.pos; st.prizePos=st.pos;
        if(st.pos===1){ st.gapLb='Hơn hạng 2'; st.gapTxt=R[1]?fnum(es-R[1].es):'—'; }
        else { st.gapLb='Cách hạng '+(st.pos-1); st.gapTxt=fnum(R[st.pos-2].es-es); } }
      else { st.posTxt='30+'; st.prizePos=31; st.gapLb='Cách hạng 20'; st.gapTxt=R[19]?fnum(Math.max(0,R[19].es-es)):'—'; }
    } else { // chưa có tinh túy tuần này
      const sc=R.filter(r=>r.es>0), k=Math.min(sc.length,20);
      if(k){ st.gapLb='Cách hạng '+k; st.gapTxt=fnum(sc[k-1].es); } }
    return st; }
  function podCell(r,pos,meUid){
    if(!r) return '<div class="xh-pc p'+pos+' nil"><div class="xh-avw"><span class="xh-av">?</span></div><div class="xh-pnm">Còn trống</div><div class="xh-pes xh-es">&nbsp;</div><div class="xh-step">'+pos+'</div></div>';
    return '<div class="xh-pc hs-r p'+pos+(r.uid===meUid?' me':'')+'">'+nut(r)+'<div class="xh-avw">'+(pos===1?IC.crown:'')+avHTML(r.av)+'<i class="xh-pno">'+pos+'</i></div>'
      +'<div class="xh-pnm" title="'+esc(r.name)+'">'+esc(r.name)+'</div><div class="xh-pes xh-es">'+IC.es+fnum(r.es)+'</div><div class="xh-step">'+pos+'</div></div>'; }
  function rowHTML(r,no,meUid){ const p=PR(); let T=null; try{ T=p.rtier(r.prog); }catch(e){}
    return '<div class="xh-row hs-r'+(r.uid===meUid?' me':'')+'">'+nut(r)+'<span class="no">'+no+'</span>'+avHTML(r.av)
      +'<span class="nm"><span>'+esc(r.name)+(r.uid===meUid?' (bạn)':'')+'</span>'+(T?'<img src="'+esc(T.badge)+'" alt="'+esc(T.full)+'" title="'+esc(T.full)+'" loading="lazy">':'')+'</span>'
      +'<span class="xh-es">'+IC.es+fnum(r.es)+'</span></div>'; }
  function weekHTML(){
    const p=PB(), pr=PR();
    if(!p||!p.user) return loginHTML('Đăng nhập để xem BXH tuần','Xem Top 3, thứ hạng của bạn và phần thưởng mỗi tuần.');
    if(!pr||!p.prof||!board) return '<div class="xh-card xh-empty">Đang tải bảng xếp hạng…</div>';
    const B=board, W=weekInfo(B.wk), sc=B.rows.filter(r=>r.es>0), top=sc.slice(0,3), rest=sc.slice(3,20), st=myState(B);
    let T=null; try{ T=pr.rtier(pr.G()); }catch(e){}
    const pod=top.length
      ? '<div class="xh-pod-row">'+podCell(top[1],2,B.me)+podCell(top[0],1,B.me)+podCell(top[2],3,B.me)+'</div>'
      : '<div class="xh-empty" style="color:#fff;position:relative"><b style="color:#fff">Tuần này chưa ai ghi điểm</b>Chơi một ván có tính rank để mở màn bảng xếp hạng.</div>';
    let list='';
    if(rest.length){ list=rest.map((r,i)=>rowHTML(r,i+4,B.me)).join('');
      if(st.es>0&&(!B.exact||st.pos>20)){ const me=B.rows.find(r=>r.uid===B.me); if(me) list+='<div class="xh-gap">•••</div>'+rowHTML(me,B.exact?st.pos:'30+',B.me); } }
    return '<div class="xh-cols'+(rest.length?'':' one')+'"><div class="xh-colL">'
      +'<section class="xh-pod" aria-label="Top 3 tuần"><div class="xh-pod-top"><span>Tuần <b>'+W.label+'</b></span><span class="xh-cd">'+IC.clock+'<span data-xhcd>'+cdText(W.end)+'</span></span></div>'+pod+'</section>'
      +'<section class="xh-card xh-my" aria-label="Thứ hạng tuần của bạn"><div class="xh-my-row">'
        +'<div class="xh-my-c k"><small>Hạng tuần</small><b>'+st.posTxt+'</b></div>'
        +'<div class="xh-my-c"><small>Tinh túy</small><b>'+fnum(st.es)+'</b></div>'
        +'<div class="xh-my-c"><small>'+st.gapLb+'</small><b>'+st.gapTxt+'</b></div></div>'
        +(T?'<button type="button" class="xh-my-tier" data-xhgo="me"><img src="'+esc(T.badge)+'" alt=""><span>Bậc Rank: <b>'+esc(T.full)+'</b></span><i>Xem ›</i></button>':'')
      +'</section>'
      +'<div class="xh-acts"><button type="button" class="xh-btn pri" data-xhprize="'+st.prizePos+'">'+IC.gift+'Xem phần thưởng</button></div>'
      +(B.err?'<p class="xh-foot">Không tải được bảng từ máy chủ, đang hiện dữ liệu trên máy bạn.</p>':'')
      +'</div><div class="xh-colR">'
      +(rest.length?'<section class="xh-card xh-list" aria-label="Hạng 4 đến 20">'+list+'</section>':'')
      +'<p class="xh-foot">Xếp theo tinh túy kiếm được trong tuần. Chủ nhật 23:59 chốt bảng và trao thưởng.</p>'
      +'</div></div>'; }

  /* ---------- HẠNG CỦA TÔI ---------- */
  function tierDetail(i){ const pr=PR(), M=pr.rkMeta, TI=pr.TIERS, t=TI[i], g=pr.G(), rp=Math.max(0,+g.rp||0), T=pr.rtier(g), cur=T.k-1, need=M.START[i];
    let cond = i===0?'Bậc khởi đầu của mọi người chơi.':('Cần <strong>'+fnum(need)+' sao</strong> tích lũy.');
    cond += ' '+(i<cur?'Bạn đã vượt qua bậc này.':i===cur?'Đây là bậc hiện tại của bạn.':('Bạn còn thiếu <strong>'+fnum(Math.max(0,need-rp))+' sao</strong>.'));
    const per = i<10?('Gồm 4 hạng IV, III, II, I — mỗi hạng '+M.PER[i]+' sao.'):i===10?('Một hạng duy nhất dài '+M.TA_STARS+' sao, vượt qua là lên Thánh Đế.'):'Bậc cao nhất của 1 Ván Board Game.';
    const lf=M.LOSSF[i], loss = lf===0?'Thua không mất sao.':lf===1?'Bàn 2 người, mỗi lần thua mất 1 sao.':('Bàn 2 người, '+({0.25:'4 lần thua mới mất 1 sao.',0.5:'2 lần thua mới mất 1 sao.',0.75:'4 lần thua mất 3 sao.'}[lf]||''));
    return '<img src="'+ROOT+'rank/'+t.bi+'.webp" alt=""><div><b>'+esc(t.name)+' · Bậc '+t.k+'/12</b><p>'+cond+'</p><p>'+per+' '+loss+'</p></div>'; }
  let rkB=null, rkAt=0, rkBusy=false; const RK_MAX=100;   // bảng xếp hạng Rank (toàn bộ người chơi, xếp theo số sao)
  async function loadRk(){ const p=PB(), pr=PR(); if(rkBusy||!p||!p.user||!p.db||!pr||!p.prof) return; if(rkB&&Date.now()-rkAt<60000) return;
    rkBusy=true; const rows=[]; let err=false;
    try{ const qs=await p.db.collection('users').orderBy('prog.rp','desc').limit(RK_MAX).get();
      qs.forEach(d=>{ const u=d.data()||{}, g=u.prog||{}; if((+g.rp||0)>0) rows.push({uid:d.id,name:u.name||'Người chơi',av:u.avatar,prog:g,rp:+g.rp||0}); }); }catch(e){ err=true; }
    const g=pr.G(), mine=Math.max(0,+g.rp||0), fetched=rows.length; let inList=false;
    rows.forEach(r=>{ if(r.uid===p.user.uid){ inList=true; r.rp=mine; r.prog=g; r.name=(p.prof&&p.prof.name)||r.name; r.av=(p.prof&&p.prof.avatar)||r.av; } });
    if(!inList) rows.push({uid:p.user.uid,name:(p.prof&&p.prof.name)||'Bạn',av:p.prof&&p.prof.avatar,prog:g,rp:mine});
    rows.sort((a,b)=>b.rp-a.rp);
    rkB={rows, me:p.user.uid, exact:inList||fetched<RK_MAX, err}; rkAt=Date.now(); rkBusy=false; draw(); }
  function rkPos(){ if(!rkB) return null; const i=rkB.rows.findIndex(r=>r.uid===rkB.me); if(i<0) return null; return rkB.exact?('#'+(i+1)):(RK_MAX+'+'); }
  function rkRow(r,no,meUid){ const pr=PR(); let T=null; try{ T=pr.rtier(r.prog); }catch(e){}
    return '<div class="xh-row hs-r'+(r.uid===meUid?' me':'')+(no<=3?' t'+no:'')+'"'+(r.uid===meUid?' id="xhRkMe"':'')+'>'+nut(r)+'<span class="no">'+no+'</span>'+avHTML(r.av)
      +'<span class="nm2"><b>'+esc(r.name)+(r.uid===meUid?' (bạn)':'')+'</b>'+(T?'<small><img src="'+esc(T.badge)+'" alt="" loading="lazy">'+esc(T.full)+'</small>':'')+'</span>'
      +'<span class="xh-tr">'+fnum(r.rp)+' sao</span></div>'; }
  function rkListHTML(){
    if(!rkB) return '<section class="xh-card xh-list xh-rkl" id="xhRkList"><div class="xh-sec-h">Bảng xếp hạng Rank<small>Đang tải…</small></div></section>';
    const R=rkB.rows, i=R.findIndex(r=>r.uid===rkB.me); let body='';
    if(rkB.exact) body=R.map((r,k)=>rkRow(r,k+1,rkB.me)).join('');
    else { body=R.filter(r=>r.uid!==rkB.me).slice(0,RK_MAX).map((r,k)=>rkRow(r,k+1,rkB.me)).join(''); if(i>=0) body+='<div class="xh-gap">•••</div>'+rkRow(R[i],RK_MAX+'+',rkB.me); }
    return '<section class="xh-card xh-list xh-rkl" id="xhRkList"><div class="xh-sec-h">Bảng xếp hạng Rank<small>'+(R.length>1?('Xếp theo số sao · '+(rkB.exact?R.length:RK_MAX+'+')+' người'):'Xếp theo số sao')+'</small></div>'
      +body+(rkB.err?'<p class="xh-foot">Không tải được bảng từ máy chủ.</p>':'')+'</section>'; }
  function meHTML(){
    const p=PB(), pr=PR();
    if(!p||!p.user) return loginHTML('Đăng nhập để xem hạng của bạn','Mỗi ván thắng giúp bạn leo qua 12 bậc Rank, từ Đồng đến Thánh Đế.')+(window.PBG_SAO?'<section class="xh-card xh-gd">'+PBG_SAO.guide()+'</section>':'');
    if(!pr||!p.prof) return '<div class="xh-card xh-empty">Đang tải hạng của bạn…</div>';
    const g=pr.G(), T=pr.rtier(g), TI=pr.TIERS, M=pr.rkMeta, cur=T.k-1, rk=g.rk||{}, es=Math.max(0,Math.min(100,+rk.es||0));
    if(sel<0||sel>11) sel=cur;
    let nextNm='', lack=0, have='', pct=T.pct||0;
    if(T.k>=12){ nextNm=''; }
    else if(T.k===11){ nextNm='Thánh Đế'; lack=T.div-T.lp; have=fnum(T.lp)+'/'+T.div+' sao'; }
    else { const di=M.DIV.indexOf(T.sub); nextNm = di<3?(T.name+' '+M.DIV[di+1]):(TI[cur+1].name+(cur+1<10?' IV':'')); lack=T.div-T.lp; have=fnum(T.lp)+'/'+T.div+' sao'; }
    const prog = T.k>=12
      ? '<div class="xh-prog"><div class="xh-prog-top"><span>Bậc cao nhất</span><span>'+fnum(T.lp)+' sao Thánh Đế</span></div><div class="xh-bar"><i style="width:100%"></i></div></div>'
      : '<div class="xh-prog"><div class="xh-prog-top"><span>'+have+'</span><span>Còn thiếu <b>'+fnum(lack)+' sao</b> để lên '+esc(nextNm)+'</span></div><div class="xh-bar"><i style="width:'+Math.max(0,Math.min(100,pct))+'%"></i></div></div>';
    const esBar='<div class="xh-prog"><div class="xh-prog-top"><span class="xh-es">'+IC.es+fnum(es)+'/100 tinh túy</span><span>Đủ 100 thì +1 sao</span></div><div class="xh-bar es"><i style="width:'+es+'%"></i></div></div>';
    const frac=T.k>=12?1:Math.max(0,Math.min(1,(T.pct||0)/100)), fill=Math.min(100,((cur+frac)/11)*100);
    const prevFill=(ladPrev&&ladPrev.k<T.k)?Math.min(100,((ladPrev.k-1+ladPrev.f)/11)*100):fill, rose=!!(ladPrev&&ladPrev.k<T.k);
    ladPrev={k:T.k,f:frac};
    const grid=TI.map((t,i)=>'<button type="button" class="xh-t '+(i<cur?'ok':i===cur?'now':'lk')+(rose&&i===cur?' up':'')+(i===sel?' sel':'')+'" data-xht="'+i+'" aria-label="'+esc(t.name)+(i<cur?' — đã đạt':i===cur?' — bậc hiện tại':' — chưa đạt')+'"><img src="'+ROOT+'rank/'+t.bi+'.webp" alt="" width="48" height="48"><span class="xh-tn">'+esc(t.name)+'</span><small>Bậc '+t.k+'</small></button>').join('');
    const lad='<div class="xh-lad" id="xhLad" tabindex="0" aria-label="12 bậc Rank, vuốt ngang để xem"><div class="xh-lad-in"><div class="xh-rail" aria-hidden="true"><i id="xhRailFill" data-w="'+fill.toFixed(2)+'" style="width:'+(rose?prevFill:fill).toFixed(2)+'%"></i></div>'+grid+'</div></div>';
    let guide=''; try{ guide=pr.rkGuideHTML(); }catch(e){}
    return '<section class="xh-card xh-road"><div class="xh-sec-h">Lộ trình 12 bậc<small>Bấm huy hiệu để xem điều kiện</small></div>'+lad+'<div class="xh-det" id="xhDet">'+tierDetail(sel)+'</div></section>'
      +'<div class="xh-cols"><div class="xh-colL">'
      +'<section class="xh-card xh-hero" style="--xh-tc:'+esc(T.col)+'"><img class="xh-hero-bd" src="'+esc(T.badge)+'" alt="Huy hiệu '+esc(T.full)+'" width="156" height="156">'
        +'<h3 class="xh-hero-nm">'+esc(T.full)+'</h3><div class="xh-hero-sub">Bậc '+T.k+'/12 · '+fnum(T.rp)+' sao tích lũy</div>'+(window.PBG_SAO?PBG_SAO.hang(T.lp,T.div):'')+prog+esBar+(rkPos()?'<button type="button" class="xh-my-tier xh-jump" data-xhjump><span>Hạng <b>'+rkPos()+'</b> trên bảng Rank</span><i>Xem ›</i></button>':'')+'</section>'
      +'<section class="xh-card xh-nums"><div class="xh-my-c"><small>Ván thắng</small><b>'+(rk.w||0)+'</b></div><div class="xh-my-c"><small>Ván thua</small><b>'+(rk.l||0)+'</b></div><div class="xh-my-c"><small>Tỉ lệ thắng</small><b>'+(((rk.w||0)+(rk.l||0))?Math.round((rk.w||0)*100/((rk.w||0)+(rk.l||0)))+'%':'—')+'</b></div></section>'
      +'</div><div class="xh-colR">'
      +(guide?'<details class="xh-card xh-more" open><summary>Cách lên Rank</summary><div class="xh-more-b">'+guide+'</div></details>':'')
      +'</div></div>'
      +rkListHTML(); }
  function loginHTML(h,sub){ return '<div class="xh-card xh-empty"><b>'+h+'</b>'+sub+'<div style="margin-top:14px"><button type="button" class="xh-btn pri" data-xhlogin>Đăng nhập</button></div></div>'; }

  /* ---------- bảng phần thưởng ---------- */
  function sheet(pos){ const pr=PR(); if(!pr||!pr.LG_PRIZE) return; let el=$('xhSheet');
    if(!el){ el=document.createElement('div'); el.id='xhSheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Phần thưởng tuần'); document.body.appendChild(el);
      el.addEventListener('click',e=>{ if(e.target===el||e.target.closest('[data-xsx]')) el.classList.remove('on'); });
      document.addEventListener('keydown',e=>{ if(e.key==='Escape') el.classList.remove('on'); }); }
    const L=pr.LG_PRIZE, tiers=[[1,1,'Hạng 1','g1'],[2,2,'Hạng 2','g2'],[3,3,'Hạng 3','g3'],[4,10,'Hạng 4–10','']], W=weekInfo(board&&board.wk);
    const rows=tiers.map(([a,b,lb,c])=>{ const z=L(a), cur=pos>=a&&pos<=b;
      return '<div class="xs-r '+c+(cur?' cur':'')+'"><span class="rk">'+(a===b?a:'4+')+'</span><span class="tt">'+lb+'</span><span class="pz"><span><img src="'+ROOT+'ic/i-coin.webp" alt="">+'+z[0]+' xu</span><span>'+IC.es+'+'+z[1]+' tinh túy</span></span></div>'; }).join('')
      +'<div class="xs-r none'+(pos>10?' cur':'')+'"><span class="rk">11+</span><span class="tt">Hạng 11 trở xuống</span><span class="pz">Chưa có thưởng</span></div>';
    el.innerHTML='<div class="xs-box"><div class="xs-grab"></div><div class="xs-h"><b>Phần thưởng tuần</b><button type="button" class="xs-x" data-xsx aria-label="Đóng">×</button></div>'
      +'<p class="xs-sub">Tuần '+W.label+' · <span data-xhcd>'+cdText(W.end)+'</span>. Thưởng trao khi sang tuần mới.</p>'+rows+'</div>';
    el.classList.add('on'); }

  /* ---------- dựng trang ---------- */
  function build(){ const host=$('rkPage'); if(!host||built) return; built=true;
    host.innerHTML='<div class="xh-wrap"><div class="xh-head"><button class="xh-back" id="rkBack" type="button">'+IC.back+' Trang chủ</button><h2 class="xh-h1">Xếp hạng</h2></div>'
      +'<div class="xh-tabs" role="tablist"><button type="button" class="xh-tab" role="tab" data-xhtab="me" id="xhTabMe">'+IC.me+'Hạng của tôi</button><button type="button" class="xh-tab" role="tab" data-xhtab="wk" id="xhTabWk">'+IC.wk+'BXH tuần</button></div>'
      +'<div class="xh-pane" id="xhMe" role="tabpanel" aria-labelledby="xhTabMe"></div><div class="xh-pane" id="xhWk" role="tabpanel" aria-labelledby="xhTabWk"></div></div>';
    host.addEventListener('click',e=>{ const t=e.target.closest('[data-xhtab],[data-xhgo],[data-xht],[data-xhprize],[data-xhjump],[data-xhlogin],#rkBack'); if(!t) return;
      if(t.id==='rkBack'){ if(window.XH.onBack) window.XH.onBack(); return; }
      if(t.dataset.xhtab||t.dataset.xhgo){ show(t.dataset.xhtab||t.dataset.xhgo,true); return; }
      if(t.dataset.xht!=null){ sel=+t.dataset.xht; const l=$('xhLad'); if(l&&l.scrollWidth>l.clientWidth){ try{ l.scrollTo({left:Math.max(0,t.offsetLeft+t.offsetWidth/2-l.clientWidth/2),behavior:'smooth'}); }catch(e){} } host.querySelectorAll('.xh-t').forEach(b=>b.classList.toggle('sel',+b.dataset.xht===sel)); const d=$('xhDet'); if(d) d.innerHTML=tierDetail(sel); return; }
      if(t.dataset.xhprize!=null){ sheet(+t.dataset.xhprize||0); return; }
      if(t.dataset.xhjump!=null){ const m=$('xhRkMe')||$('xhRkList'); if(m){ const st=parseFloat(getComputedStyle(host).getPropertyValue('--xh-stick'))||0, y=m.getBoundingClientRect().top+window.scrollY-st-90; window.scrollTo({top:Math.max(0,y),behavior:'smooth'}); } return; }
      if(t.dataset.xhlogin!=null){ const p=PB(); if(p&&p.login) p.login(); } });
    try{ const q=()=>{ const m=document.querySelector('.mb-top'); let h=0; if(m){ const cs=getComputedStyle(m); if(cs.display!=='none'&&(cs.position==='sticky'||cs.position==='fixed')) h=m.offsetHeight; } host.style.setProperty('--xh-stick',h+'px'); }; q(); addEventListener('resize',q); }catch(e){} }
  let sig='';
  function draw(force){ const me=$('xhMe'), wk=$('xhWk'); if(!me||!wk) return;
    const p=PB(), pr=PR(); let g=null; try{ g=pr&&p.prof&&pr.G(); }catch(e){}
    const s=[tab,p&&p.user?p.user.uid:'-',pr?1:0,g?[g.rp,g.wes,g.wk,g.rk&&g.rk.es,g.rk&&g.rk.w,g.rk&&g.rk.l].join(','):'',boardAt,rkAt,sel].join('|');
    if(!force&&s===sig) return; sig=s;
    if(tab==='me'){ const o=$('xhLad'), keep=o?o.scrollLeft:0; me.innerHTML=meHTML(); ladFix(keep); } else wk.innerHTML=weekHTML(); }
  /* đặt vị trí cuộn của dải Rank: lần đầu đưa bậc hiện tại ra giữa (không sát mép), các lần sau giữ nguyên; chạy hiệu ứng khi thăng bậc */
  function ladFix(keep){ const l=$('xhLad'); if(!l) return; const first=!ladInit;
    const go=()=>{ const max=l.scrollWidth-l.clientWidth; if(max<=0){ l.scrollLeft=0; return; }
      if(first){ const n=l.querySelector('.xh-t.now'); if(n&&l.clientWidth>0){ ladInit=true; l.scrollLeft=Math.max(0,Math.min(max,n.offsetLeft+n.offsetWidth/2-l.clientWidth/2)); } }
      else l.scrollLeft=Math.min(keep,max); };
    go(); requestAnimationFrame(()=>{ go(); const f=$('xhRailFill'); if(f&&f.dataset.w) f.style.width=f.dataset.w+'%'; }); }
  async function load(){ const p=PB(), pr=PR(); if(busy||!p||!p.user||!pr||!pr.lgBoard||!p.prof) return; if(board&&Date.now()-boardAt<45000) return;
    busy=true; try{ const b=await pr.lgBoard(); if(b){ board=b; boardAt=Date.now(); } }catch(e){} busy=false; draw(); tick(); }
  function show(t,push){ build(); tab=(t==='wk'||t==='lg')?'wk':'me';
    $('xhTabMe').classList.toggle('on',tab==='me'); $('xhTabWk').classList.toggle('on',tab==='wk'); $('xhTabMe').setAttribute('aria-selected',tab==='me'); $('xhTabWk').setAttribute('aria-selected',tab==='wk');
    $('xhMe').classList.toggle('on',tab==='me'); $('xhWk').classList.toggle('on',tab==='wk');
    if(push){ const h=tab==='wk'?'#giai-tuan':'#rank'; try{ if(location.hash!==h) history.replaceState(history.state,'',location.pathname+location.search+h); }catch(e){} }
    draw(true); if(tab==='wk') load(); else loadRk();
    clearInterval(cdTm); cdTm=setInterval(()=>{ if(!document.body.classList.contains('view-rk')){ clearInterval(cdTm); return; } tick(); draw(); if(tab==='wk') load(); else loadRk(); },1000*20); }
  window.XH={ open:t=>show(t,false), refresh:()=>{ boardAt=0; draw(true); if(tab==='wk') load(); }, onBack:null };
  // dữ liệu tài khoản về trễ: vẽ lại khi có
  let tries=0; const iv=setInterval(()=>{ if(++tries>40) clearInterval(iv); if(built&&document.body.classList.contains('view-rk')){ draw(); if(tab==='wk') load(); else loadRk(); } },500);
  window.addEventListener('pbg-auth',()=>{ board=null; boardAt=0; rkB=null; rkAt=0; sig=''; setTimeout(()=>{ if(built) { draw(true); if(tab==='wk') load(); } },300); });
})();
