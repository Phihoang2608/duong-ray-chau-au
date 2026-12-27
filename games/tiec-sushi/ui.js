/* ===================== GIAO DIỆN TIỆC SUSHI CHUYỀN TAY ===================== */
const TSUI=(()=>{
  const A=TSART, $=s=>document.querySelector(s), LIMIT=40;
  const RULE={ne:'Nigiri Trứng: 1 điểm. Nếu có Mù Tạt đã đánh trước đó chưa dùng thì được nhân 3.',ns:'Nigiri Cá Hồi: 2 điểm. Đặt sau một Mù Tạt chưa dùng thì được 6 điểm.',nm:'Nigiri Mực: 3 điểm. Đặt sau một Mù Tạt chưa dùng thì được 9 điểm.',
    wa:'Mù Tạt: nigiri kế tiếp bạn đánh ra được nhân 3 điểm. Mỗi Mù Tạt chỉ dùng cho 1 nigiri, và phải đánh trước nigiri.',
    mk:'Cuốn Rong Biển (1, 2 hoặc 3 cuộn): cuối vòng, ai nhiều cuộn nhất được 6 điểm, nhì được 3 điểm. Hòa thì chia đều (làm tròn xuống); hòa nhất thì không có hạng nhì.',
    tp:'Tempura: mỗi cặp 2 lá được 5 điểm.',ss:'Sashimi: mỗi bộ 3 lá được 10 điểm.',gy:'Há Cảo: 1 lá = 1 điểm, 2 lá = 3, 3 lá = 6, 4 lá = 10, từ 5 lá = 15 điểm.',
    ms:'Súp Miso: 3 điểm mỗi lá. Nhưng nếu có từ 2 lá Súp Miso được đánh ra trong cùng một lượt (của bất kỳ ai) thì tất cả đều bị bỏ.',tf:'Đậu Hũ: 1 lá = 2 điểm, 2 lá = 6 điểm, từ 3 lá trở lên = 0 điểm.',
    ch:'Đôi Đũa: sau khi đã đánh ra, ở lượt sau bạn có thể trả nó về tay để chọn 2 lá cùng lúc. Đũa được chuyền đi cùng bài.',pd:'Bánh Flan: giữ lại qua cả 3 vòng. Hết ván: ai nhiều nhất +6, ít nhất −6 điểm (ván 2 người không bị trừ).'};
  const ruleOf=k=>RULE[k]||RULE[TS.K[k].g];
  let sel=-1, sel2=-1, chop=false, note='', root=null, lastEv=null, ZM=1, lastSec=-1, dragT=0;
  const PREV={};
  function syncKids(a,b){ const A_=a.childNodes, B=b.childNodes; let i=0;
    for(;i<B.length;i++){ const o=A_[i], n=B[i]; if(!o){ a.appendChild(n.cloneNode(true)); continue; } if(o.nodeType===1&&n.nodeType===1&&o.hasAttribute('data-keep')&&n.hasAttribute('data-keep')) continue; if(o.isEqualNode(n)) continue;
      if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName||o.nodeType!==1||o.namespaceURI!==n.namespaceURI||(o.nodeName==='svg')){ a.replaceChild(n.cloneNode(true),o); continue; }
      const oa=o.attributes, na=n.attributes; for(let k=oa.length-1;k>=0;k--){ const at=oa[k]; if(!n.hasAttribute(at.name)) o.removeAttribute(at.name); }
      for(let k=0;k<na.length;k++){ const at=na[k]; let v=at.value; if(at.name==='class'&&o.classList.contains('hasimg')&&!/\bhasimg\b/.test(v)) v+=' hasimg'; if(o.getAttribute(at.name)!==v) o.setAttribute(at.name,v); }
      syncKids(o,n); }
    while(A_.length>B.length) a.removeChild(a.lastChild); }
  function morph(par,html){ const t=document.createElement('template'); t.innerHTML=html; syncKids(par,t.content); }
  const LITE=()=>document.documentElement.classList.contains('tslite');
  const _anim=Element.prototype.animate;
  if(!Element.prototype.__tsw){ Element.prototype.__tsw=1; Element.prototype.animate=function(kf,o){ const d=document.documentElement;
    if(d.classList.contains('tsoff')&&this.closest&&this.closest('#ts,.tsfly,.tspp,.tsban,.tssp,body')){ o=typeof o==='number'?1:Object.assign({},o,{duration:1,delay:0}); }
    if(d.classList.contains('tslite')&&Array.isArray(kf)) kf=kf.map(f=>{ if(!f||f.filter==null) return f; const g=Object.assign({},f); delete g.filter; return g; });
    return _anim.call(this,kf,o); }; }
  const FXN={full:'✨ Hiệu ứng: Đầy đủ',lite:'🌙 Hiệu ứng: Nhẹ',off:'⚡ Hiệu ứng: Tắt'};
  function fxMode(){ let m=null; try{ m=localStorage.getItem('ts-fx'); }catch(e){} return m&&FXN[m]?m:'lite'; }
  function applyFx(){ const m=fxMode(), d=document.documentElement; d.classList.toggle('tslite',m!=='full'); d.classList.toggle('tsoff',m==='off'); document.querySelectorAll('[data-tool="fx"]').forEach(b=>{ b.textContent=m==='full'?'✨':m==='lite'?'🌙':'⚡'; b.title=FXN[m]; }); }
  addEventListener('pbg-nhe',()=>applyFx());
  function cycleFx(){ const o=['full','lite','off'], m=o[(o.indexOf(fxMode())+1)%3]; try{ localStorage.setItem('ts-fx',m); }catch(e){} applyFx(); Table.API.toast(FXN[m]); }
  applyFx();
  const SND={ tach(){ if(SFX.cue&&SFX.cue('place'))return; if(!SFX.ok||!SFX.ok()) return; SFX.noise(.045,{vol:.38,freq:4200,q:2}); SFX.noise(.035,{vol:.22,freq:1700,q:1,at:.035}); SFX.tone(1900,.03,{type:'triangle',vol:.05,at:.002}); },
    tinh(){ if(SFX.cue&&SFX.cue('ding'))return; if(!SFX.ok||!SFX.ok()) return; SFX.tone(2093,.45,{vol:.09,attack:.002}); SFX.tone(4186,.2,{vol:.03,attack:.001}); SFX.tone(3136,.35,{vol:.05,at:.06,attack:.002}); },
    pop(){ if(SFX.pop) SFX.pop(); } };
  const rectOf=sel=>{ const e=root&&root.querySelector(sel); return e?e.getBoundingClientRect():null; };
  function fly(from,to,html,w,h,delay,done,o){ o=o||{}; if(!from||!to){ done&&done(); return; } const el=document.createElement('div'); el.className='tsfly'; el.innerHTML=html;
    const x0=from.left+from.width/2-w/2, y0=from.top+from.height/2-h/2, x1=to.left+to.width/2-w/2, y1=to.top+to.height/2-h/2;
    Object.assign(el.style,{left:x0+'px',top:y0+'px',width:w+'px',height:h+'px'}); document.body.appendChild(el);
    const s0=o.s0==null?1:o.s0, s1=o.s1==null?.7:o.s1, o1=o.o1==null?.3:o.o1, lift=o.lift==null?Math.min(90,Math.abs(x1-x0)*.15+30):o.lift, my=(y1-y0)/2-lift;
    const an=el.animate([{transform:`translate(0,0) scale(${s0}) rotate(0)`,opacity:1},{transform:`translate(${(x1-x0)/2}px,${my}px) scale(${(s0+s1)/2*1.15}) rotate(${(Math.random()-.5)*20}deg)`,opacity:1,offset:.45},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(${s1}) rotate(0)`,opacity:o1}],{duration:o.dur||700,delay:delay||0,easing:'cubic-bezier(.4,.1,.3,1)',fill:'both'});
    if(!o.mute){ if(delay) setTimeout(SND.tach,delay); else SND.tach(); }
    an.onfinish=()=>{ el.remove(); done&&done(); }; }
  function ptsPop(seat,n){ const e=root&&root.querySelector(`.pod[data-p="${seat}"] .pts`); if(!e||n<=0) return; const r=e.getBoundingClientRect(); const b=document.createElement('div'); b.className='tspp'; b.textContent='+'+n; document.body.appendChild(b);
    b.style.left=(r.left+r.width/2-b.offsetWidth/2)+'px'; b.style.top=(r.top-2)+'px';
    b.animate([{opacity:0,transform:'translateY(8px) scale(.6)'},{opacity:1,transform:'translateY(-10px) scale(1.15)',offset:.25},{opacity:1,transform:'translateY(-16px) scale(1)',offset:.7},{opacity:0,transform:'translateY(-30px)'}],{duration:1300,easing:'ease-out',fill:'both'}).onfinish=()=>b.remove();
    e.animate([{transform:'scale(1)'},{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:560,easing:'ease-out'}); SND.tinh(); }
  function banner(title,msg,ms){ const b=document.createElement('div'); b.className='tsban'; b.innerHTML=`<div class="t">${title}</div><div class="m">${msg}</div>`; document.body.appendChild(b); setTimeout(()=>b.classList.add('out'),(ms||2400)); setTimeout(()=>b.remove(),(ms||2400)+600); }
  function sparkle(rect,n,col){ if(!rect||document.documentElement.classList.contains('tsoff')) return; n=LITE()?Math.ceil((n||14)/3):(n||14); for(let i=0;i<n;i++){ const p=document.createElement('div'); p.className='tssp'; p.style.background=col||'#fff6c8'; p.style.left=(rect.left+rect.width/2)+'px'; p.style.top=(rect.top+rect.height/2)+'px'; document.body.appendChild(p);
      const a=Math.random()*Math.PI*2, d=24+Math.random()*50; p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:600+Math.random()*350,easing:'ease-out'}).onfinish=()=>p.remove(); } }
  const SUM={nig:'Trứng 1đ · Cá hồi 2đ · Mực 3đ (×3 với Mù Tạt)',wa:'Nhân 3 điểm cho nigiri kế tiếp',mk:'Nhiều cuộn nhất +6 · nhì +3',tp:'Mỗi cặp 2 lá = 5 điểm',ss:'Mỗi bộ 3 lá = 10 điểm',gy:'1 · 3 · 6 · 10 · 15 điểm',ms:'3 điểm mỗi lá (trùng lượt thì bỏ)',tf:'1 lá = 2đ · 2 lá = 6đ · ≥3 lá = 0đ',ch:'Chọn 2 lá trong một lượt',pd:'Cuối ván: nhiều nhất +6 · ít nhất −6'};
  function zoomCard(k){ let ov=document.getElementById('tszoom'); if(!ov){ ov=document.createElement('div'); ov.id='tszoom'; document.body.appendChild(ov); ov.addEventListener('click',()=>ov.classList.remove('on'));
 }
    const T=A.THEME[k], g=TS_KINDS[k].g; ov.style.setProperty('--zc',T[1]); ov.style.setProperty('--zc2',T[2]); ov.style.setProperty('--zc3',T[3]);
    ov.innerHTML=`<div class="zwrap"><div class="tszc"><div class="ztilt">${A.card(k)}</div></div><div class="zi"><div class="zrib">${TS_KINDS[k].n}</div><div class="zchip">${SUM[g]||''}</div><p>${ruleOf(k)}</p><small>Chạm ra ngoài để đóng</small></div></div>`;
    ov.classList.remove('on'); void ov.offsetWidth; ov.classList.add('on'); }
  function showMenu(){ const S=window.__S; if(!S) return; const kinds=['ne','ns','nm','wa'].concat(S.menu.flatMap(g=>g==='mk'?['mk1','mk2','mk3']:[g]),['ch','pd']);
    Table.API.modal('📋 Thực đơn hôm nay',`<div id="tsmenu"><div class="mg">${kinds.map(k=>`<div data-k="${k}">${A.card(k)}</div>`).join('')}</div><small>Chạm vào một món để xem cách tính điểm</small></div>`,[{t:'Đóng',pri:1}]); }
  document.addEventListener('click',e=>{ const c=e.target.closest&&e.target.closest('#tsmenu [data-k]'); if(c) zoomCard(c.dataset.k); });
  function showHist(){ const api=Table.API, S=window.__S; if(!S) return; const L=S.log; api.modal('📜 Lịch sử ván chơi',`<div class="tshist">${L.map((l,i)=>`<div><i>${L.length-i}</i>${api.esc(l)}</div>`).join('')}</div>`,[{t:'Đóng',pri:1}]); }
  function setZ(z){ ZM=Math.max(1,Math.min(2.4,z)); if(Math.abs(ZM-1)<.04) ZM=1; const w=root&&root.querySelector('.tswrap'); if(w) w.style.zoom=ZM===1?'':ZM; root&&root.classList.toggle('zoomed',ZM>1); setTimeout(fit,50); }
  (function pinch(){ let d0=0,z0=1; const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    document.addEventListener('touchstart',e=>{ if(e.touches.length===2&&root&&root.contains(e.target)){ d0=dist(e.touches); z0=ZM; } },{passive:true});
    document.addEventListener('touchmove',e=>{ if(d0&&e.touches.length===2){ e.preventDefault(); setZ(z0*dist(e.touches)/d0); } },{passive:false});
    document.addEventListener('touchend',e=>{ if(e.touches.length<2) d0=0; },{passive:true}); })();
  const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function fsHelp(){ Table.API.modal('Chơi toàn màn hình','<p>Trình duyệt này không cho bật toàn màn hình trực tiếp.</p><p>• <b>iPhone (Safari):</b> bấm nút Chia sẻ ⬆️ → <b>Thêm vào MH chính</b>.</p><p>• <b>Android (Chrome):</b> bấm ⋮ → <b>Thêm vào màn hình chính</b>.</p><p>• Đang mở trong Zalo / Messenger: bấm ⋮ → <b>Mở bằng trình duyệt</b> trước.</p>',[{t:'Đã hiểu',pri:1}]); }
  function toggleFS(){ const d=document.documentElement; if(isFS()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; }
    const rq=d.requestFullscreen||d.webkitRequestFullscreen; if(rq){ try{ const p=rq.call(d,{navigationUI:'hide'}); if(p&&p.catch) p.catch(fsHelp); }catch(e){ fsHelp(); } } else fsHelp(); }
  document.addEventListener('fullscreenchange',()=>setTimeout(()=>{ try{ fit(); }catch(e){} },300));

  /* ---------- hiển thị ---------- */
const G=['🚶','🚶‍♀️','🧑‍🍳','🙋‍♂️','🚶‍♂️','👩‍🦰','🧓','🧒','🧑‍💼','👨‍🦱'];
  const BG='<div class="tsbg"><div class="tssign">寿司 · SUSHI</div>'+G.map((g,k)=>`<i class="${k%2?'rev':''}" style="top:${k%2?'auto':'1.5%'};bottom:${k%2?'1.5%':'auto'};animation-duration:${30+k*5}s;animation-delay:-${(k*13)%40}s">${g}</i>`).join('')+'<b class="pl1">🪴</b><b class="pl2">🪴</b></div>';
  const RX=31, RY=35; let dragI=-1;
  const order=(S,ME)=>{ const n=S.seats.length, st=ME>=0?ME:0; return Array.from({length:n},(_,k)=>(st+k)%n); };
  function groups(table){ const g={}; table.forEach(k=>{ g[k]=(g[k]||0)+1; }); return TS_ORDER.filter(k=>g[k]).map(k=>({k,n:g[k]})); }
  function boostSet(table){ let wa=0; const b={}; table.forEach(k=>{ const g=TS.grp(k); if(g==='wa') wa++; else if(g==='nig'&&wa>0){ wa--; b[k]=1; } }); return b; }
  function rowHtml(table,noEmpty){ if(!table.length) return noEmpty?'':`<span class="tsempty">chưa có món nào</span>`; const bs=boostSet(table);
    return groups(table).map(({k,n})=>`<div class="tsgrp ${bs[k]?'boost':''}" data-k="${k}" title="${TS_KINDS[k].n}">${A.card(k)}${n>1?`<i class="n">${n}</i>`:''}</div>`).join(''); }
  function liveTxt(p){ const v=TS.scoreNow(p.table), ic=TS.makiIcons(p.table); return `${v}đ${ic?` · 🍣${ic}`:''}${p.pud?` · 🍮${p.pud}`:''}`; }
  function clockHtml(S,api){ const el=Math.min(LIMIT,Math.max(0,(api.now()-S.turnAt)/1000)); const left=Math.max(0,LIMIT-Math.floor(el)); return `<span class="tmr ${left<=8?'low':''}">⏱<span class="ckt">${left}</span>s</span>`; }
  const podPos=(rank,n)=>{ const hx=RX, hy=RY, P=4*hx+4*hy; let t=rank/n*P, x, y; const seg=[[hx,'b1'],[2*hy,'l'],[2*hx,'t'],[2*hy,'r'],[hx,'b2']];
    for(const [L,k] of seg){ if(t<=L+1e-6||k==='b2'){ if(k==='b1'){ x=50-t; y=50+hy; } else if(k==='l'){ x=50-hx; y=50+hy-t; } else if(k==='t'){ x=50-hx+t; y=50-hy; } else if(k==='r'){ x=50+hx; y=50-hy+t; } else { x=50+hx-t; y=50+hy; } break; } t-=L; }
    return `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%`; };
  function podHtml(S,i,api,rank,me){ const p=S.P[i], s=S.seats[i], n=S.seats.length, isMe=i===me, picking=S.phase==='play'&&S.step==='pick';
    const st=picking?(p.pick!==null?'<span class="tbadge ok">✔</span>':'<span class="tbadge wt">…</span>'):'';
    const head=`<div class="ph">${api.avatar(s.name,i)}<span class="pn">${isMe&&api.me()>=0?'Bạn':api.esc(s.name)}${s.bot?' 🤖':''}</span>${st}</div>`;
    if(isMe) return `<div class="pod mine ${picking&&p.pick!==null?'done':''}" data-p="${i}" data-seat="${i}" style="${podPos(rank,n)}">${head}<div class="pm2">${picking&&p.pick===null?clockHtml(S,api):''}<span class="pts"><b>${p.pts}</b><small>đ</small></span><span class="rpt">${liveTxt(p)}</span></div></div>`;
    return `<div class="pod op ${picking&&p.pick!==null?'done':''}" data-p="${i}" data-seat="${i}" style="${podPos(rank,n)}">${head}<div class="pm2"><span class="pts"><b>${p.pts}</b><small>đ</small></span><span class="rpt">${liveTxt(p)}</span></div>
      <div class="tshd"><div class="tsbk">${A.back()}<b>${p.hand.length}</b></div><div class="tsrow">${rowHtml(p.table)}</div></div></div>`; }
  function potHtml(S,me,api){ const nxt=S.seats[(me+1)%S.seats.length].name;
    return `<div class="tspot"><div class="steam"><i></i><i></i><i></i></div><div class="pv">Vòng <b>${S.round}</b>/3</div><div class="pl2">Lượt <b>${S.tn}</b></div><div class="pnx">↻ <b>${api.esc(nxt)}</b></div><button data-a="menu" title="Thực đơn hôm nay">📋 Thực đơn</button></div>`; }
  const shortRule=k=>{ const r=ruleOf(k), x=r.indexOf(': '); return x>0&&x<22?r.slice(x+2):r; };
  function mineHtml(S,ME,api){ const kx=api.me()<0, p=S.P[ME], canPick=S.phase==='play'&&S.step==='pick'&&p.pick===null, hasCh=p.table.indexOf('ch')>=0&&p.hand.length>=2, chosen=p.pick||[];
    const idx=p.hand.map((k,i)=>i).filter(i=>chosen.indexOf(i)<0).sort((a,b)=>TS_ORDER.indexOf(p.hand[a])-TS_ORDER.indexOf(p.hand[b])||a-b);
    const hand=idx.map(i=>{ const c=(canPick?(chop?(i===sel?'sel':i===sel2?'sel sel2':''):(i===sel?'sel':'')):'lock')+(i===dragI?' dragging':''); return `<div class="hc ${c}" data-h="${i}" data-k="${p.hand[i]}">${kx?A.back():A.card(p.hand[i])}</div>`; }).join('');
    const pend=chosen.map(i=>`<div class="tsgrp pend" data-k="${p.hand[i]}">${kx?A.back():A.card(p.hand[i])}<em>đã chọn</em></div>`).join('');
    const rl=kx?'Bạn đang xem ván này':canPick?(chop?'🥢 Kéo 2 lá xuống bàn ăn để đánh cùng lúc':'👆 Chạm lá để xem chức năng · kéo xuống bàn ăn để lấy'):(S.phase==='play'&&S.step==='pick'?'✔ Đã chọn — chờ mọi người lật bài…':(note||''));
    const act=canPick&&hasCh?`<button class="tbtn gold" data-a="chop">${chop?'✖ Bỏ đũa':'🥢 Dùng đũa'}</button>`:'';
    return `<div class="tsmine"><div class="tshand">${hand}</div><div class="tsrl">${rl}</div><div class="tsact">${act}</div>
      <div class="tstray ${canPick&&!pend?'can':''}" data-p="${ME}"><div class="trlab">🍱 Bàn ăn của ${kx?api.esc(S.seats[ME].name):'bạn'}</div><div class="tsrow tsmyrow">${pend}${rowHtml(p.table,!!pend)}</div>${canPick&&!pend&&!p.table.length?'':''}</div></div>`; }
  function render(S,ME,api){ window.__S=S; window.__ME=ME; document.documentElement.classList.add('tsingame'); applyFx();
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="ts"></div>'; root=$('#ts'); root.addEventListener('click',onClick);
      root.addEventListener('contextmenu',e=>{ const el=e.target.closest('[data-k]'); if(el){ e.preventDefault(); zoomCard(el.dataset.k); } });
      initTips(); initDrag(); }
    const me=ME>=0&&S.P[ME]?ME:0; const P=S.P[me];
    if(S.step!=='pick'||P.pick!==null){ sel=-1; sel2=-1; chop=false; }
    if(sel>=P.hand.length) sel=-1; if(sel2>=P.hand.length) sel2=-1; if(chop&&P.table.indexOf('ch')<0){ chop=false; sel2=-1; }
    if(lastEv===null) lastEv=S.ev?S.ev.n:0; const ev=S.ev, isNew=ev&&ev.n!==lastEv; const pre={};
    if(isNew&&ev.k==='reveal'){ S.seats.forEach((_,i)=>{ pre[i]=i===me?(rectOf('.tstray .pend')||rectOf('.tstray')):(rectOf(`.pod[data-p="${i}"] .tsbk`)||rectOf(`.pod[data-p="${i}"]`)); }); }
    if(isNew){ const e=ev, N=x=>S.seats[x]?S.seats[x].name:''; note=({reveal:'Đã lật bài — chuyền phần còn lại sang '+N((me+1)%S.seats.length),round:'Hết vòng '+e.round,newround:'',over:'Hết ván!',pick:''})[e.k]||note; }
    const ord=order(S,me);
    const h=`<div class="tswrap"><div class="tstools"><b class="tsttl">🍣 Tiệc Sushi Chuyền Tay</b><a href="../../index.html" title="Menu trò chơi">🏠</a>
      <button data-tool="chat" style="${api.mode()==='local'?'display:none':''}" title="Trò chuyện trong phòng">💬<i class="tscu"></i></button>
      <button data-tool="fx" title="Mức hiệu ứng">✨</button><button data-tool="app" data-pbg-app title="Tải app">📲</button><button data-tool="acc" title="Tài khoản · Bạn bè · Online">👤</button><button data-tool="fs" title="Toàn màn hình">⛶</button><button data-hist="1" title="Lịch sử ván">📜</button><button data-tool="snd" title="Âm thanh">${SFX.on===false?'🔇':'🔊'}</button><button data-tool="rules" title="Luật chơi">📖</button><button data-tool="zin" title="Phóng to">＋</button><button data-tool="zout" title="Thu nhỏ">－</button></div>
      <div class="tsfeed" data-keep="1" data-hist="1" title="Bấm để xem lịch sử ván"></div><div class="tsmain"><div class="tsroom">${BG}<div class="tsnoren"><i></i><i></i><i></i><i><b>寿司</b></i><i></i><i></i><i></i></div><i class="tsln l"></i><i class="tsln r"></i><div class="tsring" data-keep="1"></div>${potHtml(S,me,api)}${ord.map((i,rank)=>podHtml(S,i,api,rank,me)).join('')}</div>${mineHtml(S,me,api)}</div></div>`;
    const first=!root.firstChild; if(first) root.innerHTML=h; else morph(root,h);
    root.classList.toggle('land',innerWidth>innerHeight*1.05); root.classList.toggle('wide',innerWidth>=1000&&innerWidth>innerHeight*1.2); root.dataset.n=S.seats.length; applyFx(); fit(); syncResult(S,me,api); renderFeed(); if(S.phase==='over') introSeen=false; else if(!introSeen&&S.phase==='play'&&S.round===1&&S.tn===1) showIntro(S);
    if(isNew){ lastEv=ev.n; { const nm=x=>api.esc(S.seats[x].name);
      if(ev.k==='pick') pushFeed(ev.seat===ME?'✋ <b>Bạn</b> đã chọn bài':`✋ <b>${nm(ev.seat)}</b> đã chọn bài`);
      else if(ev.k==='reveal') pushFeed(S.seats.map((_,i)=>`<b>${i===ME?'Bạn':nm(i)}</b> lấy ${ev.played[i].map(k=>TS_KINDS[k].n).join(' + ')}`).join(' · ')+(ev.cancel?' (Súp Miso trùng nên bị bỏ)':''));
      else if(ev.k==='round') pushFeed('🏁 Hết vòng '+ev.round); else if(ev.k==='newround'&&S.round>0) pushFeed('🍣 Vòng '+S.round+' bắt đầu'); }
      if(ev.k==='reveal'){ const n=S.seats.length;
        S.seats.forEach((_,i)=>{ const to=i===me?rectOf('.tstray .tsmyrow'):rectOf(`.pod[data-p="${i}"] .tsrow`); const w=Math.min(46,Math.max(26,(to?to.height:50)/1.4));
          ev.played[i].forEach((k,j)=>{ fly(pre[i],to,A.card(k),w,w*1.4,j*40,()=>arrive(i,k,to,me),{dur:360,s0:1.15,s1:1,o1:.4,lift:14}); }); });
        if(ev.cancel) setTimeout(()=>banner('Súp Miso trùng!','Các lá Súp Miso cùng lượt bị bỏ',1500),400);
        const sv=root.querySelector('.tsring svg'); if(sv) sv.animate([{filter:'brightness(1)'},{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:450});
        root.querySelectorAll('.tshand .hc').forEach((c,x)=>c.animate([{transform:'translateY(-26px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:300+x*22,easing:'ease-out',fill:'backwards'})); }
      if(ev.k==='pick'&&ev.seat!==me) SND.pop();
      if(ev.k==='newround'&&S.round>0&&!first) banner('Vòng '+S.round+' / 3','Kéo 1 lá xuống bàn ăn, rồi chuyền phần còn lại sang trái',2400);
      if(ev.k==='over'){ banner('🏆 '+api.esc(S.seats[ev.seat].name)+' thắng!',S.P[ev.seat].pts+' điểm',3200); if(ev.seat===me&&window.FX&&FX.confetti){ for(let i=0;i<4;i++) setTimeout(()=>FX.confetti(innerWidth*(.2+i*.2),innerHeight*.35,26,['#ffd36b','#ff5f8f','#fff']),i*250); } } }
    S.P.forEach((p,i)=>{ if(PREV[i]!=null&&p.pts>PREV[i]) setTimeout(()=>ptsPop(i,p.pts-PREV[i]),ev&&ev.k==='round'?500:0); PREV[i]=p.pts; });
    window.__TSSTATE=S.round+':'+S.tn; }
  /* ---------- gợi ý chức năng, thông báo, giới thiệu ---------- */
  let tipPin=false, tipEl=null, lastTouch=0, pressT=0, peekEl=null, introSeen=false, feed=[];
  const TIPHOST='#ts .hc,#ts .tsgrp';
  function hideTip(){ tipPin=false; if(tipEl) tipEl.classList.remove('on'); }
  function showTip(h){ const k=h.dataset.k; if(!k||!TS_KINDS[k]) return; if(!tipEl){ tipEl=document.createElement('div'); tipEl.id='tstip'; document.body.appendChild(tipEl); }
    tipEl.innerHTML=`<div class="tt">${TS_KINDS[k].n}</div><div class="tc">${SUM[TS_KINDS[k].g]||''}</div><div class="tr">${ruleOf(k)}</div>`; tipEl.classList.add('on');
    const r=h.getBoundingClientRect(), w=tipEl.offsetWidth, th=tipEl.offsetHeight, ex=0; let top=r.top-th-10-ex; if(top<4) top=r.bottom+10+ex; if(top+th>innerHeight-4) top=Math.max(4,innerHeight-th-4);
    tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px'; tipEl.style.top=top+'px'; }
  function initTips(){ const host=e=>{ const h=e.target.closest&&e.target.closest(TIPHOST); return h&&root&&root.contains(h)?h:null; };
    document.addEventListener('mouseover',e=>{ if(Date.now()-lastTouch<900) return; const h=host(e); if(h) showTip(h); else if(!tipPin) hideTip(); });
    document.addEventListener('click',e=>{ if(!host(e)) hideTip(); },true);
    document.addEventListener('touchstart',e=>{ lastTouch=Date.now(); const h=host(e); if(!h) return; peekEl=h; pressT=Date.now(); h.classList.add('peek'); showTip(h); },{passive:true});
    const end=()=>{ if(!peekEl) return; peekEl.classList.remove('peek'); if(Date.now()-pressT>380) dragT=Date.now(); peekEl=null; if(!tipPin) hideTip(); };
    document.addEventListener('touchend',end); document.addEventListener('touchcancel',end); }
  function pushFeed(t){ feed.push({t,at:Date.now()}); if(feed.length>6) feed.shift(); renderFeed(); setTimeout(renderFeed,14500); }
  function renderFeed(){ const el=root&&root.querySelector('.tsfeed'); if(!el) return; const now=Date.now(), v=feed.filter(f=>now-f.at<14000).slice(-3);
    el.innerHTML=`<div class="fl">📢<span>Thông báo</span></div><div class="fls">${v.length?v.map((f,i)=>`<div class="fi ${i===v.length-1?'new':''}">${f.t}</div>`).join(''):'<div class="fi new">🍣 Chọn 1 lá, rồi chuyền phần còn lại sang trái</div>'}</div>`; }
  function showIntro(S){ introSeen=true; const old=document.getElementById('tsintro'); if(old) old.remove(); const ov=document.createElement('div'); ov.id='tsintro';
    const kinds=['ne','ns','nm','wa'].concat(S.menu.flatMap(g=>g==='mk'?['mk1']:[g]),['ch','pd']);
    ov.innerHTML=`<div class="ip"><h2>🍣 Thực đơn hôm nay</h2><p>Đọc kỹ chức năng từng món · tự bắt đầu sau <b id="tsit">10</b>s</p><div class="ig">${kinds.map(k=>`<div class="ic"><div class="icw">${A.card(k)}</div><div class="it"><b>${k==='mk1'?'Cuốn Rong Biển (1, 2, 3 cuộn)':TS_KINDS[k].n}</b><span>${shortRule(k)}</span></div></div>`).join('')}</div><div class="ibar"><i></i></div><button class="tbtn" data-skip="1">Bỏ qua ▶</button></div>`;
    document.body.appendChild(ov); let n=10; const close=()=>{ clearInterval(t); ov.remove(); }, t=setInterval(()=>{ n--; const e=document.getElementById('tsit'); if(e) e.textContent=n; if(n<=0) close(); },1000);
    ov.querySelector('[data-skip]').addEventListener('click',close); }
  function arrive(i,k,to,me){ if(!root) return; sparkle(to,5,'#ffe9a0'); const g=root.querySelector((i===me?'.tstray':`.pod[data-p="${i}"]`)+` .tsgrp[data-k="${k}"]`); if(g) g.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.25)',filter:'brightness(1.4)',offset:.4},{transform:'scale(1)',filter:'brightness(1)'}],{duration:260,easing:'ease-out'}); }
  function passAnim(S,me){ if(!root) return; const n=S.seats.length, rc=i=>i===me?rectOf('.tshand'):(rectOf(`.pod[data-p="${i}"] .tsbk`)||rectOf(`.pod[data-p="${i}"]`));
    for(let i=0;i<n;i++){ const a0=rc(i), b0=rc((i+1)%n); for(let q=0;q<4;q++){ const a=a0&&{left:a0.left+q*5,top:a0.top-q*4,width:a0.width,height:a0.height}, b=b0&&{left:b0.left+q*5,top:b0.top-q*4,width:b0.width,height:b0.height}; fly(a,b,A.back(),34,48,0,null,{dur:900,s0:1.1,s1:.9,o1:.6,lift:26,mute:q>0}); } }
    const sv=root.querySelector('.tsring svg'); if(sv) sv.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:900}); }
  function drawRing(){ const rm=root.querySelector('.tsroom'), rg=rm&&rm.querySelector('.tsring'); if(!rg) return; const W=rm.clientWidth, H=rm.clientHeight; if(!W||!H) return; const key=W+'x'+H; if(rg.dataset.k===key&&rg.firstChild) return; rg.dataset.k=key;
    const cx=W/2, cy=H/2, rx=W*RX/100, ry=H*RY/100, bw=Math.max(16,Math.min(38,Math.min(W,H)*.075)), r=Math.min(rx,ry)*.38, x0=cx-rx, x1=cx+rx, y0=cy-ry, y1=cy+ry;
    const d=`M${x0} ${cy}V${y0+r}A${r} ${r} 0 0 1 ${x0+r} ${y0}H${x1-r}A${r} ${r} 0 0 1 ${x1} ${y0+r}V${y1-r}A${r} ${r} 0 0 1 ${x1-r} ${y1}H${x0+r}A${r} ${r} 0 0 1 ${x0} ${y1-r}Z`, E=['🍣','🍙','🍤','🥟','🍥','🍱','🍣','🍙','🍡','🍤'];
    const plates=E.map((e,k)=>`<g><animateMotion dur="52s" repeatCount="indefinite" begin="-${(k*5.2).toFixed(1)}s" path="${d}"/><ellipse rx="${bw*.62}" ry="${bw*.46}" fill="#f4f6f8" stroke="#aab3bf" stroke-width="1.5"/><ellipse rx="${bw*.46}" ry="${bw*.32}" fill="none" stroke="#d5dbe2"/><text text-anchor="middle" dominant-baseline="central" font-size="${bw*.6}">${e}</text></g>`).join('');
    const R=(g,a,b,extra)=>`<rect x="${x0-g}" y="${y0-g}" width="${rx*2+2*g}" height="${ry*2+2*g}" rx="${Math.max(2,r+g)}" ${extra}/>`;
    rg.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="tsg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b7683"/><stop offset=".5" stop-color="#363d48"/><stop offset="1" stop-color="#58626f"/></linearGradient><linearGradient id="tsg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#aeb8c4"/><stop offset="1" stop-color="#e6ebf0"/></linearGradient></defs>
      ${R(0,0,0,`fill="url(#tsg1)" stroke="url(#tsg2)" stroke-width="${bw*1.7}"`)}
      ${R(bw*.85,0,0,'fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".9"')}${R(-bw*.85,0,0,'fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".6"')}
      ${R(0,0,0,`fill="none" stroke="#1c2129" stroke-width="${bw*1.15}"`)}
      ${R(0,0,0,`class="tsbelt" fill="none" stroke="#a9b4c4" stroke-width="${bw*1.05}" stroke-dasharray="2 14" opacity=".55"`)}
      <g class="tsplates">${plates}</g></svg>`; }
  /* ---------- tính cỡ ---------- */
  function fit(){ if(!root) return; const rm=root.querySelector('.tsroom'); if(!rm) return; const land=root.classList.contains('land'); const H=root.clientHeight||innerHeight; drawRing();
    const rw=rm.clientWidth||300, n=+root.dataset.n||3, podW=rw*(n>=5?.27:n===4?.3:.34); const wide=root.classList.contains('wide'); const pdw=Math.min(podW,wide?250:9999); root.style.setProperty('--pw',Math.max(11,Math.min(wide?40:30,(pdw-18)/5.6))+'px');
    const hd=root.querySelector('.tshand'), tr=root.querySelector('.tstray'); if(!hd||!tr) return; const nC=hd.children.length;
    const fitW=(c,Wh)=>{ let ov=0; if(nC>1&&nC*c>Wh){ const step=(Wh-c)/(nC-1); if(step<c*.6){ c=Wh/(1+(nC-1)*.6); ov=-(c-c*.6); } else ov=-(c-step); } return [c,ov]; };
    const Wh=hd.clientWidth-6; let c,ov;
    if(land){ hd.style.flex=''; const Hh=hd.clientHeight-14; [c,ov]=fitW(Math.max(24,Math.min(Hh/1.4,wide?124:110)),Wh); }
    else { const hb=Math.max(92,Math.min(H*.25,190)); [c,ov]=fitW(Math.max(24,Math.min((hb-16)/1.4,112)),Wh); hd.style.flex='0 0 '+Math.round(c*1.4+18)+'px'; }
    hd.style.setProperty('--hw',c+'px'); hd.style.setProperty('--ov',ov+'px');
    const mm=Math.max(22,Math.min(wide?118:land?66:90,(tr.clientHeight-24)/1.4)); root.querySelectorAll('.tsmyrow').forEach(r=>{ r.style.setProperty('--mw',mm+'px'); r.style.minHeight=(mm*1.4)+'px'; }); }
  addEventListener('resize',()=>{ try{ if(root){ root.classList.toggle('land',innerWidth>innerHeight*1.05); root.classList.toggle('wide',innerWidth>=1000&&innerWidth>innerHeight*1.2); } fit(); }catch(e){} });
  /* ---------- bảng kết quả ---------- */
  const CAT=[['nig','Nigiri'],['mk','Cuốn'],['tp','Tempura'],['ss','Sashimi'],['gy','Há cảo'],['ms','Miso'],['tf','Đậu hũ']];
  function syncResult(S,ME,api){ let ov=document.getElementById('tsres'); const need=(S.step==='roundover'||S.phase==='over')&&S.rres; if(!need){ if(ov) ov.remove(); return; }
    const R=S.rres, fin=S.phase==='over';
    const rows=order(S,ME).map(i=>{ const r=R.rows.find(x=>x.seat===i), chips=CAT.filter(([k])=>r.b[k]>0).map(([k,l])=>`${l} <b>${r.b[k]}</b>`).join(' · ')||'—';
      const pg=R.pud?R.pud.gain[i]:0; return `<div class="rb ${fin&&S.winner===i?'win':''}"><div class="rh">${api.avatar(S.seats[i].name,i)}<b>${api.esc(S.seats[i].name)}${i===ME&&api.me()>=0?' (Bạn)':''}</b><span class="rg ${r.gain?'':'z'}">+${r.gain}</span><span class="pts"><b>${S.P[i].pts}</b><small>đ</small></span></div>
        <div class="rl">${chips}</div>${fin?`<div class="rt">🍮 Bánh flan: ${R.pud.counts[i]} lá → ${pg>0?'+':''}${pg} điểm</div>`:`<div class="rt">🍮 Bánh flan: ${S.P[i].pud}</div>`}</div>`; }).join('');
    const html=`<div class="rp"><h3>${fin?'🏆 '+api.esc(S.seats[S.winner].name)+' thắng ván!':'Hết vòng '+R.round+' / 3'}</h3><p class="rw">${fin?'Tổng điểm sau 3 vòng, đã tính cả Bánh flan.':'Mỗi vòng ghi điểm riêng; Bánh flan chỉ tính khi hết cả 3 vòng.'}</p><div class="rbs">${rows}</div>
      <div class="rbt">${fin?'<button class="tbtn gold" data-a="again">🔁 Chơi lại</button> <a class="tbtn" href="../../index.html" style="text-decoration:none;display:inline-block">🏠 Trang chủ</a>':'<button class="tbtn gold" data-a="next">Vòng tiếp theo ▶</button>'}</div></div>`;
    if(!ov){ ov=document.createElement('div'); ov.id='tsres'; root.appendChild(ov); }
    if(ov.dataset.k!==S.round+(fin?'f':'')+':'+S.evN){ ov.dataset.k=S.round+(fin?'f':'')+':'+S.evN; ov.innerHTML=html; } }
  function tickView(S,ME,api){ if(!root||S.phase!=='play'||S.step!=='pick') return; const left=Math.max(0,LIMIT-Math.floor((api.now()-S.turnAt)/1000));
    if(left===lastSec) return; lastSec=left; root.querySelectorAll('.ckt').forEach(e=>e.textContent=left); root.querySelectorAll('.tmr').forEach(w=>w.classList.toggle('low',left<=8));
    const P=S.P[ME]; if(left<=5&&left>0&&P&&P.pick===null&&SFX.ok&&SFX.ok()){ if(SFX.cue&&SFX.cue('tick')){} else SFX.tone(left<=3?1900:1400,.05,{type:'triangle',vol:.12,attack:.001}); } }
  function syncChatBadge(){ const u=document.getElementById('tb-unread'); const n=u&&u.style.display!=='none'?u.textContent:''; document.querySelectorAll('.tscu').forEach(e=>{ e.textContent=n; e.style.display=n?'':'none'; }); }
  setInterval(syncChatBadge,700);
  function showTable(i){ const S=window.__S, api=Table.API; if(!S||!S.P[i]) return; const p=S.P[i];
    api.modal('🍱 Bàn ăn của '+api.esc(S.seats[i].name),`<div id="tsmenu"><div class="mg big">${p.table.length?groups(p.table).map(({k,n})=>`<div data-k="${k}" class="tsgrp">${A.card(k)}${n>1?`<i class="n">${n}</i>`:''}</div>`).join(''):'<span class="tsempty" style="color:#6b5040">Chưa có món nào</span>'}</div><small>Điểm vòng này: ${TS.scoreNow(p.table)} · Còn ${p.hand.length} lá trên tay · Chạm một món để xem chức năng</small></div>`,[{t:'Đóng',pri:1}]); }
  /* kéo thả lá bài xuống bàn ăn */
  function initDrag(){ let d=null;
    const inTray=(x,y)=>{ const t=root.querySelector('.tstray'); if(!t) return false; const r=t.getBoundingClientRect(); return x>r.left-12&&x<r.right+12&&y>r.top-26&&y<r.bottom+12; };
    root.addEventListener('pointerdown',e=>{ const hc=e.target.closest&&e.target.closest('.tshand .hc'); if(!hc||(e.button&&e.button>0)) return; const S=window.__S, me=Table.API.me(); const m=me>=0?me:0; if(!S||S.phase!=='play'||S.step!=='pick'||S.P[m].pick!==null) return;
      d={hc,i:+hc.dataset.h,k:hc.dataset.k,id:e.pointerId,x0:e.clientX,y0:e.clientY,on:false,g:null,r:hc.getBoundingClientRect()}; });
    document.addEventListener('pointermove',e=>{ if(!d||e.pointerId!==d.id) return; const dx=e.clientX-d.x0, dy=e.clientY-d.y0;
      if(!d.on){ if(Math.hypot(dx,dy)<10) return; d.on=true; hideTip(); dragI=d.i; d.hc.classList.add('dragging'); const g=document.createElement('div'); g.className='tsfly tsdrag'; g.innerHTML=A.card(d.k); Object.assign(g.style,{left:d.r.left+'px',top:d.r.top+'px',width:d.r.width*1.12+'px',height:d.r.height*1.12+'px'}); document.body.appendChild(g); d.g=g; root.classList.add('dragging'); SND.pop(); }
      e.preventDefault(); d.g.style.transform=`translate(${dx-d.r.width*.06}px,${dy-d.r.height*.06}px) rotate(${Math.max(-12,Math.min(12,dx/12))}deg)`;
      const cx=e.clientX, cy=e.clientY; d.hot=inTray(cx,cy)||dy>d.r.height*.9; const t=root.querySelector('.tstray'); t&&t.classList.toggle('hot',d.hot); },{passive:false});
    const end=(e,ok)=>{ if(!d||e.pointerId!==d.id) return; const x=d; d=null; if(!x.on) return; dragT=Date.now(); const S=window.__S, api=Table.API, me=api.me()>=0?api.me():0; const t=root.querySelector('.tstray'); t&&t.classList.remove('hot'); root.classList.remove('dragging'); dragI=-1; x.hc.classList.remove('dragging');
      const g=x.g, tr=t?t.getBoundingClientRect():null, back=()=>{ const a=g.animate([{transform:g.style.transform},{transform:'translate(0,0) rotate(0)'}],{duration:260,easing:'ease-out'}); a.onfinish=()=>g.remove(); };
      if(ok&&x.hot&&tr&&S&&S.phase==='play'&&S.step==='pick'&&S.P[me].pick===null){ SND.tach();
        const P=S.P[me], i=x.i; const fin=()=>g.remove();
        if(chop){ if(i===sel){ sel=sel2; sel2=-1; } else if(i===sel2) sel2=-1; else if(sel<0) sel=i; else sel2=i; fin(); if(sel>=0&&sel2>=0){ api.act({t:'pick',i:sel,j:sel2}); sel=-1; sel2=-1; chop=false; } else render(S,api.me(),api); sparkle(tr,8,'#7dffb0'); }
        else { sel=-1; sel2=-1; const dx=tr.left+tr.width/2-(x.r.left+x.r.width/2), dy=tr.top+tr.height/2-(x.r.top+x.r.height/2); const a=g.animate([{transform:g.style.transform,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.62) rotate(0)`,opacity:.9}],{duration:240,easing:'ease-in'}); a.onfinish=()=>{ g.remove(); sparkle(tr,10,'#ffe9a0'); }; api.act({t:'pick',i}); } }
      else back(); };
    document.addEventListener('pointerup',e=>end(e,true)); document.addEventListener('pointercancel',e=>end(e,false)); }
  function onClick(e){ const api=Table.API, S=window.__S, ME=api.me(); if(!S) return; if(Date.now()-dragT<350) return; const me=ME>=0?ME:0;
    const tl=e.target.closest('[data-tool]'); if(tl){ const k=tl.dataset.tool; if(k==='chat'){ const cb=document.getElementById('tb-chatbtn'); if(cb) cb.click(); } else if(k==='fx') cycleFx(); else if(k==='app'){ window.PBG&&PBG.install(); } else if(k==='acc'){ if(window.PBG) (PBG.user?PBG.open():PBG.login()); } else if(k==='fs') toggleFS(); else if(k==='snd'){ const sb=document.getElementById('tb-sound'); sb&&sb.click(); tl.textContent=SFX.on===false?'🔇':'🔊'; } else if(k==='rules'){ const rb=document.getElementById('tb-rules'); rb&&rb.click(); } else if(k==='zin') setZ(ZM*1.2); else if(k==='zout') setZ(ZM/1.2); return; }
    if(e.target.closest('[data-hist]')){ showHist(); return; }
    const b=e.target.closest('[data-a]'); if(b&&!b.disabled){ SND.pop(); const a=b.dataset.a; const P=S.P[me];
      if(a==='menu'){ showMenu(); return; } if(a==='again'){ api.rematch(); return; }
      if(a==='info'){ if(sel>=0&&P.hand[sel]) zoomCard(P.hand[sel]); return; }
      if(a==='chop'){ chop=!chop; sel2=-1; render(S,ME,api); return; }
      if(a==='ok'){ if(P.pick!==null) return; if(chop&&sel>=0&&sel2>=0){ api.act({t:'pick',i:sel,j:sel2}); } else if(!chop&&sel>=0){ api.act({t:'pick',i:sel}); } sel=-1; sel2=-1; chop=false; return; }
      api.act({t:a}); return; }
    const hc=e.target.closest('.tshand .hc'); if(hc){ const P=S.P[me]; const i=+hc.dataset.h;
      SND.pop(); showTip(hc); tipPin=true; return; }

    const z=e.target.closest('#ts [data-k]'); if(z){ zoomCard(z.dataset.k); return; }
    const pd=e.target.closest('.pod[data-seat]'); if(pd){ showTable(+pd.dataset.seat); } }
  document.addEventListener('dragstart',e=>{ if(e.target.closest&&e.target.closest('#ts')) e.preventDefault(); });
  return {render,tickView,fit};
})();

/* ========== TIẾNG +ĐIỂM KHI LÊN ĐIỂM (score-up dùng chung) ========== */
(function(){
  if(typeof TSUI==='undefined'||!TSUI.render) return;
  var last=null;
  function getScore(S,ME){ if(ME==null||ME<0||!S||!S.P||!S.P[ME]) return null; try{ var v=S.P[ME].pts; return (typeof v==='number'&&isFinite(v))?v:null; }catch(e){ return null; } }
  function watch(S,ME){ var v=getScore(S,ME); if(v==null) return;
    if(last==null){ last=v; return; }
    if(v>last){ try{ if(typeof SFX!=='undefined'&&SFX.score&&SFX.ok&&SFX.ok()) SFX.score({vol:.8}); }catch(e){} }
    last=v; }
  var r=TSUI.render; TSUI.render=function(S,ME,api){ try{watch(S,ME);}catch(e){} return r.apply(this,arguments); };
})();
