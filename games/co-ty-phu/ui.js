/* ===================== CỜ TỶ PHÚ — GIAO DIỆN ===================== */
const TPUI=(()=>{
  const SQ=TP.SQ, COL=TP.COL, A=TPART, $=s=>document.querySelector(s);
  let root=null, curApi=null, curS=null, curME=-1, sel=-1, tr=null, bkAsk=false, lastRn=-1, lastCard=-1, lastKey='';
  const snd=n=>{ try{ if(n==='dice'){ SFX.noise(.25,{vol:.3,freq:1400,sweep:600,q:.8}); } else if(n==='cash'){ SFX.tone(880,.08,{type:'triangle',vol:.2}); } else SFX.pop(); }catch(e){} };
  function pos(i){ if(i<=10) return [11,11-i]; if(i<=20) return [11-(i-10),1]; if(i<=30) return [1,1+(i-20)]; return [1+(i-30),11]; }
  const ICON={go:'🏁',jail:'🚔',park:'🅿️',gojail:'👮',chance:'🎴',chest:'📦',tax:'💰',r:'🚂',u:'💡'};
  const colOf=(s)=>s.g?COL[s.g]:(COL[s.k]||'#999');
  function cell(S,i,big){ const s=SQ[i], o=S.ow[i], tk=S.seats.map((p,k)=>S.pos[k]===i&&!S.bk[k]?`<b class="tk" style="background:${p.color}">${k+1}</b>`:'').join('');
    const h=S.hs[i], hs=h===5?`<span class="hs">${A.hotel()}</span>`:(h?`<span class="hs">${A.house().repeat(h)}</span>`:'');
    const ic=s.k==='p'?'':`<span class="ic">${ICON[s.k]||''}</span>`;
    const nm=big?`<span class="nm">${s.n}</span>`:'';
    const pr=s.pr?`<span class="pr">${s.pr}</span>`:(s.k==='tax'?`<span class="pr">${s.amt}</span>`:'');
    const own=o>=0?`<i class="ob" style="background:${S.seats[o].color}"></i>`:'';
    const now=S.phase==='play'&&S.pos[S.turn]===i?' now':'';
    return `<div class="c k-${s.k}${S.mg[i]?' mg':''}${sel===i?' sel':''}${now}" data-a="sel" data-sq="${i}" style="grid-row:${pos(i)[0]};grid-column:${pos(i)[1]}">${s.k==='p'?`<i class="bd" style="background:${COL[s.g]}"></i>`:''}${ic}${nm}${hs}${pr}${own}<div class="tks">${tk}</div></div>`; }
  function deed(S,i,ME,esc){ const s=SQ[i], o=S.ow[i]; let h=`<div class="deed"><div class="dh" style="background:${colOf(s)};color:${s.g==='lblue'||s.g==='yellow'||s.k==='u'?'#222':'#fff'}">${esc(s.n)}</div>`;
    if(s.k==='p'){ const R=s.rent; h+=`<table><tr><td>Thuê</td><td>${R[0]}</td></tr><tr><td>Thuê khi đủ bộ màu</td><td>${R[0]*2}</td></tr>`+[1,2,3,4].map(k=>`<tr><td>Với ${k} nhà</td><td>${R[k]}</td></tr>`).join('')+`<tr><td>Với khách sạn</td><td>${R[5]}</td></tr><tr class="sp"><td>Giá mua</td><td>${s.pr}</td></tr><tr><td>Xây mỗi nhà hoặc khách sạn</td><td>${s.hc}</td></tr><tr><td>Thế chấp</td><td>${s.pr/2}</td></tr></table>`; }
    else if(s.k==='r') h+=`<table><tr><td>Có 1 ga</td><td>25</td></tr><tr><td>Có 2 ga</td><td>50</td></tr><tr><td>Có 3 ga</td><td>100</td></tr><tr><td>Có 4 ga</td><td>200</td></tr><tr class="sp"><td>Giá mua</td><td>200</td></tr><tr><td>Thế chấp</td><td>100</td></tr></table>`;
    else if(s.k==='u') h+=`<p class="dt">Có 1 công ty tiện ích: thuê bằng 4 lần số xúc xắc.<br>Có cả 2: thuê bằng 10 lần số xúc xắc.</p><table><tr class="sp"><td>Giá mua</td><td>150</td></tr><tr><td>Thế chấp</td><td>75</td></tr></table>`;
    else h+=`<p class="dt">${s.k==='tax'?'Nộp '+s.amt+' cho ngân hàng.':s.k==='go'?'Mỗi lần đi qua nhận 200.':s.k==='jail'?'Ghé thăm nhà tù. Ai bị bắt thì ở đây.':s.k==='gojail'?'Đi thẳng vào tù, không nhận 200.':s.k==='park'?'Nghỉ ngơi, không có gì xảy ra.':'Rút một thẻ.'}</p>`;
    if(s.pr) h+=`<div class="own">${o>=0?`Chủ: <b style="color:${S.seats[o].color}">${esc(S.seats[o].name)}</b>${S.mg[i]?' (đang thế chấp)':''}${S.hs[i]?' · '+(S.hs[i]===5?'khách sạn':S.hs[i]+' nhà'):''}`:'Chưa có chủ'}</div>`;
    return h+'</div>'; }
  function manageBtns(S,ME,i){ if(ME<0||S.turn!==ME||S.ow[i]!==ME||!['roll','end','debt'].includes(S.step)||S.trade||S.auction) return ''; const s=SQ[i], b=[];
    if(TP.canBuild(S,ME,i)&&S.step!=='debt') b.push(`<button class="tbtn pri" data-a="build" data-sq="${i}">🏠 Xây ${S.hs[i]===4?'khách sạn':'nhà'} (${s.hc})</button>`);
    if(TP.canSell(S,ME,i)) b.push(`<button class="tbtn" data-a="sellb" data-sq="${i}">Bán ${S.hs[i]===5?'khách sạn':'nhà'} (+${s.hc/2})</button>`);
    if(TP.canMort(S,ME,i)) b.push(`<button class="tbtn" data-a="mort" data-sq="${i}">Thế chấp (+${TP.mgVal(i)})</button>`);
    if(S.mg[i]&&S.step!=='debt') b.push(`<button class="tbtn ${TP.canUnmort(S,ME,i)?'pri':''}" data-a="unmort" data-sq="${i}" ${TP.canUnmort(S,ME,i)?'':'disabled'}>Chuộc (${TP.umCost(i)})</button>`);
    return b.length?`<div class="mb">${b.join('')}</div>`:''; }
  const tradeable=(S,p)=>[...Array(40).keys()].filter(i=>S.ow[i]===p&&SQ[i].pr&&!(SQ[i].g&&TP.GROUPS[SQ[i].g].some(j=>S.hs[j]>0)));
  function chip(i,on,attr,S){ const s=SQ[i]; return `<button class="chip${on?' on':''}" ${attr} style="--g:${colOf(s)}"><i></i>${s.n}${S.mg[i]?' (TC)':''}</button>`; }
  function offerText(S,T,esc){ const L=(arr,c)=>[...arr.map(i=>SQ[i].n),...(c?['$'+c]:[])].join(', ')||'không gì'; return `<b>${esc(S.seats[T.from].name)}</b> đưa: ${esc(L(T.gp,T.gc))}<br>và muốn nhận: ${esc(L(T.wp,T.wc))}`; }

  function render(S,ME,api){
    curApi=api; curS=S; curME=ME; window.__GS=S;
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="tp" id="tp"></div>'; root=$('#tp'); root.addEventListener('click',onClick); root.addEventListener('input',onInput); }
    const esc=api.esc, play=S.phase==='play', my=play&&ME>=0&&S.turn===ME, W=Math.max(300,root.clientWidth||innerWidth), hh=(document.querySelector('.tb-top')||{offsetHeight:50}).offsetHeight;
    const bw=Math.floor(Math.min(W-8,720,Math.max(320,(innerHeight-hh-10)))), cs=bw/11, big=cs>=46;
    if(S.rn!==lastRn){ if(lastRn>=0) snd('dice'); lastRn=S.rn; }
    const key=S.turns+':'+S.step; if(key!==lastKey){ lastKey=key; bkAsk=false; }
    let h=`<div class="tp-board${big?' big':''}" style="--bw:${bw}px;--c:${cs}px">`;
    for(let i=0;i<40;i++) h+=cell(S,i,big);
    // giữa bàn
    const d=S.dice, cp=S.card&&S.card.seat===S.turn&&S.rolled?S.card:null;
    h+=`<div class="mid"><div class="logo">CỜ TỶ PHÚ</div><div class="dice ${S.rn!==undefined?'':'nd'}" key="${S.rn||0}">${d[0]?A.die(d[0],'dd a')+A.die(d[1],'dd b'):''}</div>`
      +(cp?`<div class="cardp ${cp.deck}"><b>${cp.deck==='chance'?'CƠ HỘI':'KHÍ VẬN'}</b><span>${esc(cp.t)}</span></div>`:`<div class="who">${play?'Lượt của <b style="color:'+S.seats[S.turn].color+'">'+esc(S.seats[S.turn].name)+'</b>':''}</div>`)
      +`<div class="lg">${S.log.slice(0,3).map(x=>`<div>${esc(x)}</div>`).join('')}</div></div></div>`;
    // bảng người chơi
    h+='<div class="tp-pl">'+S.seats.map((p,i)=>{ const n=[...Array(40).keys()].filter(k=>S.ow[k]===i).length, tradeOn=my&&i!==ME&&!S.bk[i]&&['roll','end'].includes(S.step)&&!S.trade&&!S.auction;
      return `<div class="pl${S.turn===i&&play?' turn':''}${S.bk[i]?' bk':''}${i===ME?' me':''}" ${tradeOn?`data-a="tto" data-to="${i}"`:''}><span class="pdot" style="background:${p.color}">${i+1}</span><div class="nm">${esc(p.name)}${i===ME?' (bạn)':''}</div><div class="cs">${S.bk[i]?'Phá sản':'$'+S.cash[i]}</div><small>${S.bk[i]?'':n+' đất'+(S.jail[i]>=0?' · 🚔':'')+(S.gj[i].length?' · 🎫'+S.gj[i].length:'')}</small></div>`; }).join('')+'</div>';
    // khu thao tác
    let ac='';
    if(S.phase==='over'){ ac=`<div class="pan win">🏆 <b>${esc(S.seats[S.winner].name)}</b> thắng ván!<div class="sm">${S.seats.map((p,i)=>`${esc(p.name)}: ${S.bk[i]?'phá sản':'tài sản $'+TP.worth(S,i)}`).join(' · ')}</div><button class="tbtn pri" data-a="rematch">Chơi lại</button></div>`; }
    else if(S.trade){ const T=S.trade; ac=`<div class="pan"><h4>🤝 Đề nghị trao đổi</h4><p>${offerText(S,T,esc)}</p>`+(T.to===ME?`<div class="row"><button class="tbtn pri" data-a="accept">Đồng ý</button><button class="tbtn" data-a="reject">Từ chối</button></div>`:T.from===ME?`<div class="row"><button class="tbtn" data-a="cancel">Rút lại</button></div><p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`:`<p class="sm">Chờ ${esc(S.seats[T.to].name)} trả lời…</p>`)+'</div>'; }
    else if(S.auction){ const A2=S.auction, mine=A2.cur===ME; ac=`<div class="pan"><h4>🔨 Đấu giá: ${esc(SQ[A2.sq].n)}</h4><p>Giá hiện tại: <b>$${A2.bid}</b>${A2.bidder>=0?' của '+esc(S.seats[A2.bidder].name):' (chưa ai trả)'}</p>`+(mine?`<div class="row">${[1,10,50,100].map(x=>`<button class="tbtn ${A2.bid+x<=S.cash[ME]?'pri':''}" data-a="bid" data-inc="${x}" ${A2.bid+x<=S.cash[ME]?'':'disabled'}>+${x}</button>`).join('')}<button class="tbtn" data-a="pass">Bỏ qua</button></div>`:`<p class="sm">Đến lượt ${esc(S.seats[A2.cur].name)} trả giá…</p>`)+'</div>'; }
    else if(S.step==='buy'){ ac=`<div class="pan"><h4>${my?'Bạn':esc(S.seats[S.turn].name)} đang đứng ở ${esc(SQ[S.buy].n)}</h4>`+(my?`<div class="row"><button class="tbtn pri" data-a="buy" ${S.cash[ME]>=SQ[S.buy].pr?'':'disabled'}>Mua $${SQ[S.buy].pr}</button><button class="tbtn" data-a="decline">Không mua (đấu giá)</button></div>`:'<p class="sm">Đang quyết định mua hay đấu giá…</p>')+'</div>'; }
    else if(S.step==='debt'){ const dd=S.debt; ac=`<div class="pan bad"><h4>⚠️ ${my?'Bạn':esc(S.seats[S.turn].name)} thiếu tiền</h4><p>Cần trả <b>$${dd.amt}</b>${dd.to>=0?' cho '+esc(S.seats[dd.to].name):''}, đang có $${S.cash[S.turn]}.</p>`
      +(my?`<p class="sm">Chạm vào đất của bạn để thế chấp hoặc bán nhà.</p><div class="row"><button class="tbtn pri" data-a="settle" ${S.cash[ME]>=dd.amt?'':'disabled'}>Trả tiền</button>`+(bkAsk?`<button class="tbtn danger" data-a="bankrupt">Chắc chắn phá sản</button>`:`<button class="tbtn" data-a="bkask">Phá sản</button>`)+'</div>':'')+'</div>'; }
    else if(play&&my&&S.step==='roll'){ const j=S.jail[ME]>=0; ac=`<div class="pan"><h4>${j?'🚔 Bạn đang ở tù (lần '+(S.jail[ME]+1)+'/3)':(S.rolled?'Tung tiếp (ra đôi)':'Đến lượt bạn')}</h4><div class="row"><button class="tbtn pri big" data-a="roll">🎲 Tung xúc xắc</button>`+(j?`<button class="tbtn" data-a="jailpay" ${S.cash[ME]>=50?'':'disabled'}>Nộp 50 ra tù</button>${S.gj[ME].length?'<button class="tbtn" data-a="jailcard">Dùng thẻ ra tù</button>':''}`:'')+`</div>${j?'<p class="sm">Tung ra đôi thì được ra tù. Lần thứ 3 không ra đôi phải nộp 50.</p>':''}</div>`; }
    else if(play&&my&&S.step==='end'){ ac=`<div class="pan"><h4>Xây nhà, thế chấp, trao đổi hoặc kết thúc lượt</h4><div class="row"><button class="tbtn pri big" data-a="end">Kết thúc lượt</button></div><p class="sm">Chạm vào ô để xem và quản lý. Chạm tên người chơi để trao đổi.</p></div>`; }
    else if(play) ac=`<div class="pan"><p class="sm">Chờ <b>${esc(S.seats[S.turn].name)}</b>…</p></div>`;
    // khung trao đổi
    if(tr&&my&&['roll','end'].includes(S.step)&&!S.trade&&!S.auction&&tr.to>=0){ const mine=tradeable(S,ME), their=tradeable(S,tr.to);
      ac+=`<div class="pan tr"><h4>🤝 Trao đổi với ${esc(S.seats[tr.to].name)}</h4><div class="lbl">Bạn đưa</div><div class="chips">${mine.map(i=>chip(i,tr.gp.includes(i),`data-a="trp" data-k="gp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền: $<input type="number" min="0" max="${S.cash[ME]}" data-tr="gc" value="${tr.gc||''}" placeholder="0"></label>
        <div class="lbl">Bạn nhận</div><div class="chips">${their.map(i=>chip(i,tr.wp.includes(i),`data-a="trp" data-k="wp" data-sq="${i}"`,S)).join('')||'<small>không có đất tự do</small>'}</div><label>Tiền: $<input type="number" min="0" max="${S.cash[tr.to]}" data-tr="wc" value="${tr.wc||''}" placeholder="0"></label>
        <div class="row"><button class="tbtn pri" data-a="offer">Gửi đề nghị</button><button class="tbtn" data-a="tclose">Đóng</button></div></div>`; }
    // thẻ đất đang chọn
    if(sel>=0) ac+=`<div class="pan dp">${deed(S,sel,ME,esc)}${manageBtns(S,ME,sel)}</div>`;
    // tài sản của tôi
    if(ME>=0&&!S.bk[ME]){ const mine=[...Array(40).keys()].filter(i=>S.ow[i]===ME); if(mine.length) ac+=`<div class="pan"><h4>Tài sản của bạn</h4><div class="chips">${mine.map(i=>chip(i,sel===i,`data-a="sel" data-sq="${i}"`,S)+(S.hs[i]?`<small class="hn">${S.hs[i]===5?'KS':S.hs[i]+'🏠'}</small>`:'')).join('')}</div></div>`; }
    h+=ac;
    root.innerHTML=h; }
  function onInput(e){ const el=e.target.closest('[data-tr]'); if(el&&tr) tr[el.dataset.tr]=Math.max(0,Math.floor(+el.value||0)); }
  function onClick(e){ const el=e.target.closest('[data-a]'); if(!el||!curApi) return; const S=curS, a=el.dataset.a, api=curApi, sq=+el.dataset.sq, ME=curME;
    if(a==='sel'){ sel=(sel===sq?-1:sq); snd('pop'); render(S,ME,api); return; }
    if(a==='bkask'){ bkAsk=true; render(S,ME,api); return; }
    if(a==='tto'){ tr=tr&&tr.to===+el.dataset.to?null:{to:+el.dataset.to,gp:[],wp:[],gc:0,wc:0}; render(S,ME,api); return; }
    if(a==='tclose'){ tr=null; render(S,ME,api); return; }
    if(a==='trp'){ const k=el.dataset.k, i=sq, ix=tr[k].indexOf(i); if(ix>=0) tr[k].splice(ix,1); else tr[k].push(i); render(S,ME,api); return; }
    if(a==='offer'){ if(!tr) return; const T={t:'offer',to:tr.to,gp:tr.gp,wp:tr.wp,gc:tr.gc||0,wc:tr.wc||0}; if(!TP.tradeOk(S,{from:ME,to:T.to,gc:T.gc,wc:T.wc,gp:T.gp,wp:T.wp,gj:0,wj:0})){ api.toast('Đề nghị chưa hợp lệ (kiểm tra tiền và đất)'); return; } tr=null; api.act(T); return; }
    if(a==='rematch'){ api.rematch(); return; }
    if(a==='bid'){ api.act({t:'bid',amt:S.auction.bid+(+el.dataset.inc)}); snd('cash'); return; }
    if(['roll','jailpay','jailcard','buy','decline','end','settle','pass','accept','reject','cancel','bankrupt'].includes(a)){ if(a==='buy'||a==='settle') snd('cash'); api.act({t:a}); return; }
    if(['build','sellb','mort','unmort'].includes(a)){ snd('cash'); api.act({t:a,sq}); return; } }
  return {render,tickView(){}};
})();
