/* ===================== ĐÊM HỘI ĐÈN LỒNG — GIAO DIỆN ===================== */
const DLUI=(()=>{
  const G=DL, C=G.C, KC=['#1f7a55','#7d4d2a','#5a2a7a','#a8352a','#1f7a72','#a8601a','#c2481a','#2a62a8','#1b4fa8','#b8325e'];
  let GS=null, root=null, api=null, sel=null, to=null, keep=null, low=null, showT=false, lastEv=-1, primed=false, privSeen=-1, tkey='', last='';
  const sfx=n=>{ try{ if(SFX[n]) SFX[n](); }catch(e){} }, cue=n=>{ try{ if(SFX.cue) SFX.cue(n); }catch(e){} };
  const sig=(n,v)=>{ try{ return !!(SFX.sig&&SFX.sig(n,{vol:v})); }catch(e){ return false; } }, sau=(f,ms)=>setTimeout(f,ms);
  /* mỗi con vật một tiếng riêng khi đánh ra: [tên file trong assets/sfx, độ to] */
  const TIENG=[['dl-domdom',.7],['dl-cu',.55],['cat-meow',.6],['gavel',.6],['go-stone',.75],['toon3',.6],['card-riffle',.45],['bird-chirp',.6],['swell1',.55],['water-drop',.7]];
  const card=(c,w,cls)=>`<span class="dc ${cls||''}" style="--w:${w}px;--k:${KC[c]}"><img src="assets/cards/${c}.webp?v=2" alt="" draggable="false"><span class="v">${G.val(GS,c)}</span><span class="t"><b>${C[c].n}</b><small>${C[c].a}</small></span></span>`;
  const back=w=>`<span class="dc bk" style="--w:${w}px"><img src="assets/cards/back.webp?v=2" alt="" draggable="false"></span>`;
  const lamps=(k,n)=>`<span class="lt" title="${k}/${n} đèn">${Array.from({length:n},(_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')}</span>`;
  const mini=(L,w,max)=>{ const a=L.slice(-max); return (L.length>max?`<em>+${L.length-max}</em>`:'')+a.map((p,i)=>card(p.c,w,'mn')).join(''); };

  function table(S,ME,full){ const n=ME>=0?G.unseen(S,ME):G.unseen(S,-1);
    const K=G.cnt(S);
    return `<div class="dl-tb${full?' full':''}"><h4>${full?'Các lá trong bộ bài':'Lá bạn chưa thấy'}</h4><ul>`+C.map((x,c)=>!K[c]?'':`<li class="${n[c]?'':'z'}">${full?card(c,44,'mn'):`<b>${G.val(S,c)}</b>`}<span>${x.n}<small>${full?x.d:x.a}</small></span><i title="Còn chưa thấy / tổng số">${n[c]}/${K[c]}</i></li>`).join('')+'</ul>'
      +(full?'':'<div class="lg"><h4>Diễn biến</h4>'+S.log.slice(0,9).map(l=>`<p>${api.esc(l)}</p>`).join('')+'</div>')+'</div>'; }

  function opp(S,i,ME,w,max,T,nar){ const p=S.seats[i], off=S.out[i], kn=ME>=0&&!off?S.kn[ME][i]:null, tg=T.includes(i), turn=S.step!=='roundend'&&S.phase==='play'&&S.turn===i;
    const st=off?`<span class="st ko" title="Tắt đèn">Tắt${nar?'':' đèn'}</span>`:S.safe[i]?`<span class="st sf" title="Được che">${nar?'Che':'Được che'}</span>`:'', tag=tg?'button':'div';
    return `<${tag} class="dl-p${off?' off':''}${turn?' turn':''}${tg?' tg':''}${to===i?' sel':''}" ${tg?`data-to="${i}" aria-label="Chọn ${api.esc(p.name)}"`:''}><span class="h">${(p.bot&&api.botAv(i))||api.avatar(p.name,i)}<span class="nm"><b>${api.esc(p.name)}</b><span>${lamps(S.tok[i],S.goal)}${kn!=null?`<span class="st kn" title="Bạn biết lá này">${G.val(S,kn)}${nar?'':' '+C[kn].n}</span>`:st}</span></span></span><span class="rw">${S.pl[i].length?mini(S.pl[i],w,max):'<em>chưa đánh lá nào</em>'}</span></${tag}>`; }

  function dock(S,ME){ const my=S.phase==='play'&&S.turn===ME, h=S.hand[ME]||[];
    if(S.out[ME]) return '<div class="q">Bạn đã tắt đèn, chờ vòng sau nhé.</div>';
    if(!my||S.step==='roundend'||S.phase==='over'){ const c=h[0]; return `<div class="q">${S.phase==='play'&&S.step!=='roundend'?'Chờ '+api.esc(S.seats[S.turn].name)+'…':''}</div><p class="tx">${c!=null?C[c].n+': '+C[c].d:''}</p>`; }
    if(S.step==='keep'){ if(keep==null) return '<div class="q go">Chọn 1 lá để giữ lại</div><p class="tx">Các lá còn lại đặt xuống đáy chồng rút.</p>';
      const rest=h.slice(); rest.splice(keep,1); const o=low?rest.slice().reverse():rest;
      return `<div class="q go">Giữ ${C[h[keep]].n}</div><p class="tx">${o.length>1?'Xuống đáy: '+C[o[0]].n+' nằm trên, '+C[o[1]].n+' nằm dưới cùng.':o.length?'Xuống đáy: '+C[o[0]].n+'.':''}</p><div class="ro">${o.length>1?'<button class="dl-b" data-sw="1">Đổi thứ tự</button>':''}<button class="dl-b pri" data-keep="1">Xong</button></div>`; }
    if(sel==null) return `<div class="q go">${G.mustEight(h)?'Bạn buộc phải đánh Công Lam':'Lượt của bạn: chọn 1 trong 2 lá để đánh'}</div><p class="tx">Chạm vào lá để đọc tác dụng.</p>`;
    const T=G.targets(S,ME,sel), can=G.canPlay(S,ME,sel);
    if(!can) return `<div class="q">Đang cầm Công Lam cùng ${C[sel].n} nên phải đánh Công Lam.</div><p class="tx">${C[sel].d}</p>`;
    if(!T.length){ const none=[1,2,3,7].includes(sel); return `<div class="q go">${C[sel].n}: ${none?'không chọn được ai':C[sel].a}</div><p class="tx">${none?'Mọi người còn lại đang được che, đánh lá này sẽ không có tác dụng.':C[sel].d}</p><div class="ro"><button class="dl-b pri" data-go="1">${sel===9?'Vẫn đánh (tắt đèn)':'Đánh'}</button></div>`; }
    if(to==null) return `<div class="q go">${C[sel].n}: chọn một người</div><p class="tx${T.length>2?' hd3':''}">${C[sel].d}</p><div class="ro who">${T.map(i=>`<button class="dl-b" data-to="${i}"><b>${i===ME?'Chính bạn':api.esc(S.seats[i].name)}</b></button>`).join('')}</div>`;
    const who=to===ME?'chính bạn':api.esc(S.seats[to].name);
    if(sel===1){ const n=G.unseen(S,ME); return `<div class="q go one">${who} cầm lá nào?</div><div class="dl-gs">${C.map((x,c)=>c===1||!G.cnt(S)[c]?'':`<button data-g="${c}" class="${n[c]?'':'z'}"><b>${G.val(S,c)}</b><span>${x.n}</span></button>`).join('')}</div>`; }
    return `<div class="q go">${C[sel].n} → ${who}</div><p class="tx">${C[sel].d}</p><div class="ro"><button class="dl-b" data-un="1">Chọn lại</button><button class="dl-b pri" data-go="1">Đánh</button></div>`; }

  function result(S,ME){ const r=S.rs, over=S.phase==='over', N=i=>api.esc(S.seats[i].name);
    return `<div class="dl-ov"><div class="bx"><h3>${over?S.winners.map(N).join(', ')+' thắng cả trận!':r.win.map(N).join(', ')+' được 1 đèn'}</h3><p class="sb">${r.why==='last'?'Người cuối cùng còn giữ đèn':r.tie?'Cùng cầm lá lớn nhất, so tổng số các lá đã ra':'Hết chồng rút, lá lớn nhất thắng'}</p><div class="dl-rs">`
      +S.seats.map((p,i)=>`<div class="${r.win.includes(i)?'w':''}">${r.hand[i]!=null?card(r.hand[i],36,'mn'):'<span class="no"></span>'}<span><b>${api.esc(p.name)}${i===ME?' (bạn)':''}</b><small>${r.hand[i]!=null?'Cầm '+C[r.hand[i]].n+' ('+G.val(S,r.hand[i])+')'+(r.tie&&r.tie.includes(i)?', tổng '+r.sum[i]:''):'Đã tắt đèn'}${r.bonus===i?' · Đom Đóm +1':''}</small></span>${lamps(S.tok[i],S.goal)}</div>`).join('')+'</div>'
      +(over?(api.mode()!=='client'&&ME>=0?'<button class="dl-b pri" data-again="1">Chơi trận mới</button>':'<div class="dl-w">Chờ chủ phòng mở trận mới</div>')
        :ME>=0&&!S.ready[ME]?'<button class="dl-b pri" data-next="1">Vòng tiếp theo</button>':`<div class="dl-w">Chờ ${S.seats.filter((p,i)=>!S.ready[i]).map(p=>api.esc(p.name)).join(', ')||'mọi người'}…</div>`)+'</div></div>'; }
  function secret(S,ME,p){ const N=i=>i===ME?'Bạn':api.esc(S.seats[i].name); let h='',b='';
    if(p.k==='see'){ h=N(p.to)+' đang cầm'; b=`<div>${card(p.c,120)}</div>`; }
    else if(p.k==='duel'){ const m=p.a===ME, x=m?p.x:p.y, y=m?p.y:p.x; h=x===y?'Bằng nhau, không ai tắt đèn':x>y?'Bạn lớn hơn!':'Bạn nhỏ hơn, tắt đèn'; b=`<div>${card(x,104)}Bạn</div><div>${card(y,104)}${N(m?p.b:p.a)}</div>`; }
    else { h='Đổi lá với '+N(p.to); b=`<div>${card(p.x,104)}Bạn đưa</div><div>${card(p.y,104)}Bạn nhận</div>`; }
    return `<div class="dl-ov"><div class="bx"><h3>${h}</h3><p class="sb">Chỉ mình bạn thấy</p><div class="two">${b}</div><button class="dl-b pri" data-ps="1">Đã rõ</button></div></div>`; }

  function render(S,ME,a){ api=a; GS=S;
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="dl"></div>'; root=document.getElementById('dl'); root.addEventListener('click',click); document.body.classList.add('dlg'); }
    window.__GS=S; try{ document.body.classList.toggle('dl-nofx',typeof FXMODE!=='undefined'&&FXMODE==='off'); }catch(e){}
    const k=S.round+'/'+S.turn+'/'+S.step+'/'+(S.pl[S.turn]||[]).length; if(k!==tkey){ tkey=k; sel=to=keep=null; low=false; }
    const top=document.querySelector('.tb-top'), tb=top?Math.round(top.getBoundingClientRect().bottom):0, VW=document.documentElement.clientWidth, VH=innerHeight, H=Math.max(250,VH-tb);
    const land=VH<=520&&VW>VH*1.25&&VW<1100, wide=!land&&VW>=1100, others=S.seats.map((_,i)=>i).filter(i=>i!==ME).sort((x,y)=>((x-ME+S.N)%S.N)-((y-ME+S.N)%S.N)), n=others.length;
    const my=S.phase==='play'&&S.turn===ME&&ME>=0, h=ME>=0?S.hand[ME]:[], T=my&&S.step==='play'&&sel!=null&&G.canPlay(S,ME,sel)?G.targets(S,ME,sel):[];
    const cols=land||(VW>=900&&H<620)?n:VW<700?(n<=1?1:n<=4?2:n===5&&H<560?3:2):Math.min(n,n===4?4:n>=5?3:n), rows=Math.ceil(n/cols);
    /* cỡ lá: của mình theo chiều cao, chừa chỗ cho 3 lá (Cáo Đỏ) để khung không đổi bề rộng */
    const three=my&&S.step==='keep'&&h.length>2, hc=three?3:2, iw=wide?Math.min(VW,1360)-268-30:Math.min(VW,1060)-16;
    const dh=land?H-26-(H<300?62:76)-44:Math.round(Math.max(118,Math.min(H>860?300:250,H*(VW<560?.27:.31)))), hw=Math.floor(Math.min((land?dh+14:dh)/1.4,(iw-32)*(VW<560?.5:.5)/2-4)), w3=three?Math.floor(Math.min(hw,(iw-32)*(VW<560?.68:.6)/3-6)):hw;
    const mh=land?0:H<520?52:H<680?64:84, mw=land?26:Math.min(S.up.length&&VW<560?40:99,Math.floor((mh-4)/1.4)), opH=(H-32-mh-dh-30-24-34-(rows-1)*6)/rows, ow=land?(H<300?16:20):Math.max(14,Math.min(n===1?124:n===2?100:n<=3?84:76,Math.floor((opH-56)/1.4))), pw=(land?iw-150:iw)/cols-24, max=Math.max(2,Math.floor(pw/(ow+4))-1);
    let o=`<div class="dl-in${land?' land':''}${wide?' wide':''}"><div class="dl-nt"><p role="status" title="${api.esc(S.log[0]||'')}">${api.esc(S.log[0]||'')}</p>${VW>430||land?`<span>Vòng <b>${S.round}</b></span>`:''}${wide?'':'<button data-tb="1">Lá bài</button>'}</div>`;
    o+=`<div class="dl-ops" style="--cols:${cols};--ph:${Math.round(ow*1.4)+(land?42:56)}px">${others.map(i=>opp(S,i,ME,ow,max,T,pw<150)).join('')}</div>`;
    o+=`<div class="dl-md" style="--mh:${mh}px;--w:${mw}px"><div class="pl">${S.deck.length?back(mw):'<i class="empty"></i>'}<span class="l"><b>${S.deck.length}</b>lá còn</span></div>${land?'':`<div class="pl">${S.aside!=null?back(mw):'<i class="empty"></i>'}<span class="l">Lá để<br>riêng</span></div>`}${S.up.length?`<div class="pl up" title="3 lá lộ (bàn 2 người)">${S.up.map(c=>card(c,mw,'mn')).join('')}</div>`:''}</div>`;
    if(ME>=0) o+=`<div class="dl-me${my&&S.step!=='roundend'?' turn':''}" style="--dh:${dh}px"><div class="hd">${api.avatar(S.seats[ME].name,ME)}<b class="n">${api.esc(S.seats[ME].name)}</b>${lamps(S.tok[ME],S.goal)}${S.out[ME]?'<span class="st ko">Tắt đèn</span>':S.safe[ME]?'<span class="st">Được che</span>':''}<span class="rw">${mini(S.pl[ME],20,Math.max(2,Math.floor((iw*.4-40)/26)))}</span></div>`
      +`<div class="dl-hn" style="--w:${w3}px;--hc:${hc}">${h.map((c,i)=>{ const act=my&&(S.step==='play'||S.step==='keep'), on=S.step==='keep'?keep===i:sel===c&&i===h.indexOf(c), nw=i===h.length-1&&h.length>1; return `<button data-h="${i}" class="${on?'on':''}" ${act?'':'disabled'} aria-label="${C[c].n}">${card(c,w3,(nw&&last!==tkey?'nw ':'')+(act&&S.step==='play'&&!G.canPlay(S,ME,c)?'dm':''))}</button>`; }).join('')||'<i class="empty"></i>'}</div><div class="dl-dk">${dock(S,ME)}</div></div>`;
    if(wide) o+=`<aside class="dl-sd">${table(S,ME)}</aside>`;
    o+='</div>'; const pv=ME>=0?S.priv[ME]:null;
    if(showT) o+=`<div class="dl-ov"><div class="bx">${table(S,ME,true)}<p></p><button class="dl-b pri" data-tb="1">Đóng</button></div></div>`;
    else if(pv&&pv.n!==privSeen) o+=secret(S,ME,pv);
    else if(S.rs&&(S.step==='roundend'||S.phase==='over')) o+=result(S,ME);
    root.style.height=H+'px'; root.style.setProperty('--tb',tb+'px'); if(o!==root._h){ root._h=o; root.innerHTML=o; } last=tkey;
    effects(S,ME); if(ME>=0) baoLuot(S,ME); }

  /* tới lượt mình: giọng "Đến lượt bạn", trễ một nhịp để không chồng lên tiếng nước đi trước */
  let myKey='';
  function baoLuot(S,ME){ const k=S.phase==='play'&&S.step==='play'&&S.turn===ME?S.round+'/'+S.seq:''; if(k&&k!==myKey) sau(()=>{ const N=window.__GS; if(N&&N.phase==='play'&&N.turn===ME) sfx('turn'); },S.ev&&S.ev.ko!=null?1700:800); myKey=k; }
  function effects(S,ME){ const e=S.ev; if(!e) return; if(!primed){ primed=true; lastEv=e.n; return; } if(e.n===lastEv) return; lastEv=e.n;
    if(e.t==='round') cue('shuffle'); else if(e.t==='keep') sig('deal-card',.35);
    else if(e.t==='play'){ const [n,v]=TIENG[e.c]; if(!sig(n,v)) sfx('flip');
      if(e.c===1&&!e.none) sau(()=>{ if(e.ok) sig('reveal-sting',.6); else sig('trade-fail',.4); },900);
      if(e.ko!=null) sau(()=>cue(e.ko===ME?'out':'bad'),e.c===1?1450:650); }
    else if(e.t==='end') sau(()=>cue(e.win.includes(ME)||e.bonus===ME?'good':'ding'),900);
    else if(e.t==='win') sau(()=>{ if(S.winners.includes(ME)) sfx('win'); else sfx('lose'); },900); }

  function click(ev){ const S=window.__GS, ME=api.me(), q=s=>ev.target.closest(s); let b; try{ SFX.init(); }catch(x){} const re=()=>render(S,ME,api);
    if(q('[data-tb]')){ showT=!showT; return re(); }
    if(q('[data-ps]')){ privSeen=S.priv[ME]?S.priv[ME].n:-1; return re(); }
    if(q('[data-again]')) return api.rematch();
    if(ME<0) return; if(q('[data-next]')) return api.act({t:'next'});
    if(S.phase!=='play'||S.turn!==ME) return;
    if((b=q('[data-h]'))){ sfx('pop'); const i=+b.dataset.h; if(S.step==='keep'){ keep=i; low=false; } else { sel=S.hand[ME][i]; to=null; } return re(); }
    if(q('[data-sw]')){ low=!low; return re(); }
    if(q('[data-keep]')&&keep!=null){ const r=S.hand[ME].slice(), c=r.splice(keep,1)[0]; return api.act({t:'keep',c,b:low?r.reverse():r}); }
    if((b=q('[data-to]'))&&sel!=null){ sfx('pop'); to=+b.dataset.to; return re(); }
    if(q('[data-un]')){ to=null; return re(); }
    if((b=q('[data-g]'))&&sel===1&&to!=null) return api.act({t:'play',c:1,to,g:+b.dataset.g});
    if(q('[data-go]')&&sel!=null) return api.act(to!=null?{t:'play',c:sel,to}:{t:'play',c:sel}); }
  let rt=0; const again=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(root&&api&&window.__GS&&document.body.classList.contains('ingame')) render(window.__GS,api.me(),api); },120); };
  addEventListener('resize',again); addEventListener('fullscreenchange',again);
  return {render,tickView(){}};
})();
