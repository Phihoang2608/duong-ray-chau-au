/* ===================== NGHỆ NHÂN GẠCH BÔNG — GIAO DIỆN ===================== */
const GBUI=(()=>{
  const G=GB, C=G.C, R5=[0,1,2,3,4];
  let root=null, api=null, sel=null, hide=false, ct=false, lastEv=-1, primed=false, tkey='', myKey='', H={}, layer=null;
  const sfx=n=>{ try{ if(SFX[n]) SFX[n](); }catch(e){} }, cue=n=>{ try{ if(SFX.cue) SFX.cue(n); }catch(e){} };
  const sig=(n,v)=>{ try{ return !!(SFX.sig&&SFX.sig(n,{vol:v})); }catch(e){ return false; } }, sau=(f,ms)=>setTimeout(f,ms);
  const noFx=()=>{ try{ if(typeof FXMODE!=='undefined'&&FXMODE==='off') return true; }catch(e){} return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const V='?v=5', img=c=>`<img src="assets/${c===5?'an':'g'+c}.webp${V}" alt="${c===5?'Ấn Thợ Cả':C[c].n}" draggable="false">`, ghost=c=>`<img src="assets/m${c}.webp${V}" alt="" draggable="false">`;

  /* ô vừa tạo điểm trong lúc lát nền: cả dải ngang và dải dọc của viên mới */
  function sang(S,i){ const e=S.ev, g=S.step==='tile'&&e&&e.t==='tile'&&e.g[i]; const on=new Set(); if(!g) return on; const w=S.P[i].wall, r=e.r, k=g.k; on.add(r*5+k); [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dr,dk])=>{ for(let a=r+dr,b=k+dk;a>=0&&a<5&&b>=0&&b<5&&w[a*5+b];a+=dr,b+=dk) on.add(a*5+b); }); return on; }
  /* chi tiết điểm của một viên vừa lát, viết bằng lời */
  const loi=g=>`+${g.v} (${g.h>1&&g.d>1?`ngang ${g.h} + dọc ${g.d}`:g.h>1?`ngang ${g.h} viên`:g.d>1?`dọc ${g.d} viên`:'đứng một mình'})${g.fr?' · Đủ hàng +2':''}${g.fc?' · Đủ cột +7':''}${g.fs?' · Đủ bộ 5 +10':''}`;
  /* bàn của một người: giàn xếp (trái) + nền nhà (phải) + hàng gạch vỡ. me=true thì bấm được */
  function board(S,i,me,can){ const p=S.P[i], hl=me?sang(S,i):new Set(), a=can&&sel?sel:null, n=a?G.count(S,a.s,a.c):0; let h='<div class="gb-bd">';
    R5.forEach(r=>{ const l=p.line[r], ok=a&&G.fits(p,a.c,r), put=ok?Math.min(n,r+1-l.n):0, br=ok?n-put:0; let c='';
      for(let k=0;k<5;k++){ const j=4-k; if(j>r){ c+='<i class="no"></i>'; continue; } /* ô thứ j tính từ phải sang */
        c+=j<l.n?`<i class="sl" data-l="${i}-${r}-${j}">${img(l.c)}</i>`:`<i class="sl${j<l.n+put?' pv':''}" data-l="${i}-${r}-${j}">${j<l.n+put?img(a.c):''}</i>`; }
      const inner=`<span class="br">${br?'−'+br:''}</span><span class="ln">${c}</span>`;
      h+=me&&a?`<button class="rw${ok?' ok':' bad'}" data-r="${r}" ${ok?'':'disabled'} aria-label="Hàng ${r+1}${br?', vỡ '+br:''}">${inner}</button>`:`<div class="rw">${inner}</div>`;
      h+='<div class="wl">'+R5.map(k=>{ const t=G.kindAt(r,k), on=p.wall[r*5+k]; return `<i class="${on?'on':'k'+t}${hl.has(r*5+k)?' hl':''}" data-w="${i}-${r}-${k}">${on?img(t):ghost(t)}</i>`; }).join('')+(me?`<b class="bn${G.rowDone(p.wall,r)?' ok':''}" data-b="r${r}" title="Lát đủ hàng ngang này: +2 điểm cuối ván">+2</b>`:'')+'</div>'; });
    if(me) h+='<div class="st" title="Lát đủ 5 viên cùng loại: +10 điểm cuối ván">'+R5.map(c=>{ const k=R5.filter(r=>p.wall[r*5+G.colOf(r,c)]).length; return `<span class="${k===5?'ok':''}" data-b="s${c}">${img(c)}<b>${k===5?'+10':k+'/5'}</b></span>`; }).join('')+'</div><div class="wl cd">'+R5.map(k=>`<b class="bn${G.colDone(p.wall,k)?' ok':''}" data-b="c${k}" title="Lát đủ cột dọc này: +7 điểm cuối ván">+7</b>`).join('')+'</div>';
    const fl=G.FLOOR.map((v,k)=>`<i data-f="${i}-${k}">${p.fl[k]!=null?img(p.fl[k]):`<small>${('' + v).replace('-','−')}</small>`}</i>`).join('');
    h+='</div>'+(me&&a?`<button class="gb-fl ok" data-r="-1" aria-label="Bỏ hết xuống gạch vỡ"><span class="t">Gạch vỡ</span>${fl}</button>`:`<div class="gb-fl"><span class="t">Gạch vỡ</span>${fl}</div>`);
    return h; }

  const face=(S,i)=>(S.seats[i].bot&&api.botAv(i))||api.avatar(S.seats[i].name,i);
  const pts=(S,i)=>`<b class="pt" data-p="${i}">${S.P[i].pts}</b>`;
  function trays(S,can){ return S.tray.map((a,s)=>`<div class="ty${a.length?'':' z'}" data-s="${s}">${a.map((c,j)=>{ const on=sel&&sel.s===s&&sel.c===c; return `<button class="tl${on?' on':''}" data-pick="${s},${c}" data-t="${s}-${j}" ${can?'':'disabled'} aria-label="Khay ${s+1}: ${C[c].n}">${img(c)}</button>`; }).join('')}</div>`).join(''); }
  function pool(S,can){ return `<div class="sq${S.seal?'':' z'}" data-seal="1" title="Ai lấy ở giữa bàn trước sẽ nhận Ấn: đi đầu vòng sau, mất 1 ô gạch vỡ">${S.seal?img(5):''}</div>`+R5.map(c=>{ const n=S.mid[c], on=sel&&sel.s===-1&&sel.c===c; return `<button class="mt${n?'':' z'}${on?' on':''}" data-pick="-1,${c}" data-m="${c}" ${can&&n?'':'disabled'} aria-label="Giữa bàn: ${n} gạch ${C[c].n}">${n?img(c):''}<b>${n?'×'+n:''}</b></button>`; }).join(''); }

  function hint(S,ME){ if(S.phase==='over') return S.log[0]; if(ME>=0&&S.step==='pick'&&S.turn===ME){ if(!sel) return 'Lượt bạn: chọn gạch'; const n=G.count(S,sel.s,sel.c); return n+' '+C[sel.c].n+': chọn hàng sáng'; }
    const e=S.ev; if(ME>=0&&S.step==='tile'&&e){ if(e.t==='tile'&&e.g[ME]) return 'Hàng '+(e.r+1)+': '+loi(e.g[ME]); if(e.t==='floor'&&e.lost[ME]) return 'Gạch vỡ: −'+e.lost[ME]+' điểm'; } return S.log[0]||''; }

  function result(S,ME){ const W=S.winners, ord=S.seats.map((_,i)=>i).sort((x,y)=>S.res[y].pts-S.res[x].pts||S.res[y].row-S.res[x].row), cell=(n,k)=>n?`${n}<small> +${n*k}</small>`:'0';
    return `<div class="gb-ov"><div class="bx"><h3>${W.map(i=>i===ME?'Bạn':api.esc(S.seats[i].name)).join(', ')} thắng!</h3><div class="tb"><table><tr><th></th><th>Lát nền</th><th>Hàng</th><th>Cột</th><th>Bộ 5</th><th>Tổng</th></tr>`
      +ord.map(i=>{ const r=S.res[i]; return `<tr class="${W.includes(i)?'w':''}"><td><span class="who">${api.esc(S.seats[i].name)}</span></td><td>${r.base}</td><td>${cell(r.row,2)}</td><td>${cell(r.col,7)}</td><td>${cell(r.set,10)}</td><td><b>${r.pts}</b></td></tr>`; }).join('')
      +`</table></div><div class="ro"><button class="gb-b" data-hide="1">Xem bàn</button>${api.mode()!=='client'&&ME>=0?'<button class="gb-b pri" data-again="1">Chơi ván mới</button>':'<span class="wt">Chờ chủ phòng mở ván mới</span>'}</div></div></div>`; }

  /* bảng chú thích cách tính điểm, có hình bằng đúng gạch trong game */
  function chuThich(){ const w=(on,hl)=>'<div class="mw">'+Array.from({length:25},(_,x)=>{ const r=x/5|0,k=x%5,t=G.kindAt(r,k),o=on.includes(x); return `<i class="${o?'':'k'+t}${(hl||[]).includes(x)?' hl':''}">${o?img(t):''}</i>`; }).join('')+'</div>';
    const o=(h,d,t,x)=>`<div class="ck">${h}<div><div class="td"><b>${t}</b><em>${x}</em></div><p>${d}</p></div></div>`, cung=R5.map(r=>r*5+G.colOf(r,2));
    return '<div class="gb-ov ct"><div class="bx"><h3>Cách tính điểm</h3><div class="tb"><h4>Mỗi khi lát 1 viên (cộng ngay)</h4><div class="cs">'
      +o(w([6,18],[6]),'Không có viên nào nằm sát cạnh.','Đứng một mình','+1')
      +o(w([6,7,8,20],[6,7,8]),'Tính số viên của cả dải liền nhau, gồm viên mới.','Nối dải ngang 3 viên','+3')
      +o(w([6,11,16,3],[6,11,16]),'Dải dọc cũng tính giống dải ngang.','Nối dải dọc 3 viên','+3')
      +o(w([6,7,8,12,17],[6,7,8,12,17]),'Viên mới nằm ở chỗ giao nhau thì được cả hai dải: 3 + 3.','Nối cả ngang và dọc','+6')
      +'</div><h4>Gạch vỡ (trừ cuối mỗi vòng)</h4><div class="gv">'+G.FLOOR.map(v=>`<i>${(''+v).replace('-','−')}</i>`).join('')+'</div><p>Mỗi ô có gạch bị trừ đúng số ghi trên ô, Ấn Thợ Cả cũng chiếm 1 ô. Đầy 7 ô là trừ 14. Điểm không xuống dưới 0.</p><h4>Thưởng khi hết ván</h4><div class="cs">'
      +o(w([10,11,12,13,14],[10,11,12,13,14]),'Mỗi hàng ngang lát kín 5 viên.','Đủ hàng ngang','+2')
      +o(w([2,7,12,17,22],[2,7,12,17,22]),'Mỗi cột dọc lát kín 5 viên.','Đủ cột dọc','+7')
      +o(w(cung,cung),'Lát đủ 5 viên cùng một loại.','Đủ bộ 5','+10')
      +'</div><p>Ván kết thúc sau vòng có người lát kín một hàng ngang. Bằng điểm thì ai nhiều hàng ngang hơn thắng, vẫn bằng thì cùng thắng.</p></div><div class="ro"><button class="gb-b pri" data-ct="1">Đã hiểu</button></div></div></div>'; }

  /* chỉ thay phần thật sự đổi để màn hình đứng yên */
  function set(id,h){ if(H[id]===h) return; H[id]=h; document.getElementById(id).innerHTML=h; }

  /* tính cỡ ô theo cả rộng lẫn cao; chỉ phụ thuộc màn hình và số người nên bàn không co giãn trong ván */
  function layout(S,ME){ const top=document.querySelector('.tb-top'), tb=top?Math.round(top.getBoundingClientRect().bottom):0, W=document.documentElement.clientWidth, HH=Math.max(230,innerHeight-tb);
    const n=S.N-(ME>=0?1:0), T=S.tray.length, side=W>HH*1.12, st=root.style, low=side&&HH<400, F=3.3, RM=11.3, RH=6.55, nt=low?24:32, hd=low?28:38, gap=side?8:6, pad=low?12:side?26:22; let me=0, tl=0, op, tc=3, m;
    const meH=c=>c*RH+hd+15+(low?14:side?26:18), opH=o=>o*5.92+(low?32:side?54:46), midW=k=>k*6+(low||W<=400?155:180), midH=k=>k+16;
    /* khay to nhất có thể trong khung w×h */
    const fit=(w,h)=>{ let b=[0,3]; for(let c=2;c<=5;c++){ const r=Math.ceil(T/c), t=Math.min((w-(c-1)*gap-2)/c,(h-(r-1)*gap)/r)/F; if(t>b[0]) b=[t,c]; } return b; };
    if(side){ const h=HH-nt-(low?10:22), oh=(h-(n-1)*(low?5:10))/Math.max(1,n); op=n?Math.max(8,Math.min(34,(oh-(low?33:55))/5.92,(W*.2-32)/10.67)):0; const opW=n?op*10.67+(low?22:32):0, free=W-opW-(low?16:24)-(low?16:28)-(ME>=0?(low?46:62):0);
      if(ME<0){ m=Math.max(20,Math.min(60,(free-180)/6)); [tl,tc]=fit(free,h-midH(m)-10); }
      else { let best=-1; for(let c=Math.floor(Math.min(104,(h-meH(0))/RH));c>=20;c--){ const w=free-c*RM, k=Math.min(60,(w-(low?155:180))/6); if(k<20) continue; const [t,q]=fit(w,h-midH(k)-(low?4:10)), v=Math.min(c,t*1.45); if(v>best+.01){ best=v; me=c; tl=t; tc=q; m=k; } } }
      tl=Math.min(88,tl); m=Math.max(20,Math.min(m,Math.max(26,tl*1.05))); }
    else { op=n?Math.max(6,Math.min(22,((W-16-(n-1)*6)/n-26)/10.67)):0; const h=HH-nt-10-(n?opH(op)+8:0)-16; m=Math.max(20,Math.min(50,(W-16-(W<=400?155:180))/6)); me=ME>=0?Math.min(66,(W-16-50)/RM):0;
      const chua=c=>h-(ME>=0?meH(c):0)-midH(m)-10; [tl,tc]=fit(W-18,chua(me)); while(me>24&&tl<23){ me--; [tl,tc]=fit(W-18,chua(me)); } tl=Math.min(60,tl); }
    me=Math.floor(me); tl=Math.floor(tl); m=Math.floor(m);
    root.classList.toggle('side',side); root.classList.toggle('low',low); root.classList.toggle('kin',!side&&n>2);
    st.height=HH+'px'; for(const [k,v] of [['tb',tb+'px'],['c',me+'px'],['o',(op||0).toFixed(2)+'px'],['t',tl+'px'],['m',m+'px'],['tc',tc],['n',n||1],['hd',hd+'px'],['nt',nt+'px']]) st.setProperty('--'+k,v); }

  function render(S,ME,a){ api=a;
    if(!root||!root.isConnected){ H={}; document.getElementById('tb-game').innerHTML='<div id="gb"><div class="gb-nt" id="gb-nt"></div><div class="gb-ops" id="gb-ops"></div><div class="gb-mk"><div class="gb-tys" id="gb-tys"></div><div class="gb-mid" id="gb-mid"></div></div><div class="gb-me" id="gb-me"></div><div id="gb-end"></div></div>'; root=document.getElementById('gb'); root.addEventListener('click',click); document.body.classList.add('gbg'); }
    window.__GS=S; const k=S.round+'/'+S.seq; if(k!==tkey){ tkey=k; sel=null; if(S.phase!=='over') hide=false; }
    const from=before(S), can=ME>=0&&S.phase==='play'&&S.step==='pick'&&S.turn===ME, view=ME>=0?ME:-1, others=S.seats.map((_,i)=>i).filter(i=>i!==view).sort((x,y)=>((x-ME+S.N)%S.N)-((y-ME+S.N)%S.N));
    layout(S,view); const h=api.esc(hint(S,ME)), on=i=>S.phase==='play'&&S.step==='pick'&&S.turn===i;
    set('gb-nt',`<p role="status" class="${can?'go':''}" title="${h}">${h}</p><span>Vòng <b>${S.round}</b></span><button data-ct="1">Tính điểm</button>${S.phase==='over'&&hide?'<button data-hide="1">Kết quả</button>':''}`);
    set('gb-ops',others.map(i=>`<div class="op${on(i)?' turn':''}"><div class="hd">${face(S,i)}<span class="nm">${api.esc(S.seats[i].name)}</span>${S.next===i&&!S.seal&&S.phase==='play'?`<span class="an">${img(5)}</span>`:''}${pts(S,i)}</div>${board(S,i,false,false)}</div>`).join(''));
    set('gb-tys',trays(S,can)); set('gb-mid',pool(S,can));
    if(view>=0) set('gb-me',`<div class="in${can?' turn':''}"><div class="hd">${face(S,view)}<span class="nm">${api.esc(S.seats[view].name)}</span>${S.next===view&&!S.seal&&S.phase==='play'?`<span class="an" title="Bạn đi đầu vòng sau">${img(5)}</span>`:''}<span class="cg">Đủ hàng +2 · Đủ cột +7 · Đủ 5 cùng loại +10</span><span class="ls">${S.P[view].fl.length?'Gạch vỡ '+(''+G.floorPts(S.P[view])).replace('-','−'):''}</span>${pts(S,view)}<small>điểm</small></div>${board(S,view,true,can)}</div>`);
    set('gb-end',ct?chuThich():S.phase==='over'&&!hide?result(S,ME):'');
    effects(S,ME,from); if(ME>=0) baoLuot(S,ME); }

  /* tới lượt mình: giọng "Đến lượt bạn", trễ một nhịp để không chồng lên tiếng nước đi trước */
  function baoLuot(S,ME){ const k=S.phase==='play'&&S.step==='pick'&&S.turn===ME?S.round+'/'+S.seq:''; if(k&&k!==myKey) sau(()=>{ const N=window.__GS; if(N&&N.phase==='play'&&N.step==='pick'&&N.turn===ME) sfx('turn'); },800); myKey=k; }

  /* ---------- hiệu ứng bay: đo chỗ cũ trước khi vẽ lại, bay bằng transform rồi tự dọn ---------- */
  const box=q=>{ const e=root.querySelector(q); if(!e) return null; const b=e.getBoundingClientRect(); return b.width?b:null; };
  function before(S){ const e=S.ev; if(!e||!primed||e.n===lastEv||noFx()) return null;
    if(e.t==='take'){ if(e.s<0) return [box(`[data-m="${e.c}"] img`)].filter(Boolean); const L=[...root.querySelectorAll(`[data-pick="${e.s},${e.c}"] img`)].map(x=>x.getBoundingClientRect()); L.rest=[...root.querySelectorAll(`.ty[data-s="${e.s}"] .tl`)].filter(x=>x.dataset.pick!==e.s+','+e.c).map(x=>({c:+x.dataset.pick.split(',')[1],b:x.getBoundingClientRect()})); return L; }
    if(e.t==='tile') return e.g.map((g,i)=>g?box(`[data-l="${i}-${e.r}-0"]`):null); return null; }
  function fly(src,a,q,ms,delay,to){ const el=root.querySelector(q); if(!a||!el) return; const b=el.getBoundingClientRect(); if(!b.width) return; if(!layer||!layer.isConnected){ layer=document.createElement('div'); layer.className='gb-fly'; layer.setAttribute('aria-hidden','true'); document.body.appendChild(layer); }
    const w=Math.max(a.width,b.width), m=document.createElement('img'); m.src=src; m.alt=''; m.style.width=m.style.height=w+'px'; layer.appendChild(m); const at=(r,s)=>`translate(${r.left+r.width/2-w/2}px,${r.top+r.height/2-w/2}px) scale(${s})`, sa=a.width/w, sb=b.width/w, mid={left:(a.left+b.left)/2,top:Math.min(a.top,b.top)*.35+(a.top+b.top)/2*.65-14,width:(a.width+b.width)/2,height:(a.height+b.height)/2}; m.style.transform=at(a,sa);
    const t=to?el.querySelector('img'):null; if(t) t.style.opacity=0; try{ m.animate([{transform:at(a,sa)},{transform:at(mid,Math.max(sa,sb)*1.12)},{transform:at(b,sb)}],{duration:ms,delay,easing:'cubic-bezier(.35,.05,.3,1)',fill:'both'}); }catch(e){}
    sau(()=>{ m.remove(); if(t) t.style.opacity=''; },ms+delay); }
  const src=c=>`assets/${c===5?'an':'g'+c}.webp${V}`;
  function pop(q,txt,bad){ const b=box(q); if(!b||noFx()) return; if(!layer||!layer.isConnected){ layer=document.createElement('div'); layer.className='gb-fly'; layer.setAttribute('aria-hidden','true'); document.body.appendChild(layer); } const d=document.createElement('b'); d.className=bad?'bad':''; d.textContent=txt; d.style.fontSize=Math.max(17,Math.min(34,b.width*.72))+'px'; layer.appendChild(d); const x=Math.max(d.offsetWidth*.1+6,Math.min(document.documentElement.clientWidth-d.offsetWidth*1.1-6,b.left+b.width/2-d.offsetWidth/2)), y=b.top+b.height/2-d.offsetHeight/2;
    try{ d.animate([{transform:`translate(${x}px,${y+6}px) scale(.6)`,opacity:0},{transform:`translate(${x}px,${y-4}px) scale(1.15)`,opacity:1,offset:.25},{transform:`translate(${x}px,${y-10}px) scale(1)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y-22}px) scale(1)`,opacity:0}],{duration:1000,fill:'both'}); }catch(e){} sau(()=>d.remove(),1000); }

  function effects(S,ME,from){ const e=S.ev; if(!e) return; if(!primed){ primed=true; lastEv=e.n; return; } if(e.n===lastEv) return; lastEv=e.n; const p=S.P[e.seat];
    if(e.t==='round'){ if(!sig('pebble-sow',.5)) cue('shuffle'); if(!noFx()) root.querySelectorAll('.ty').forEach((t,i)=>{ try{ t.animate([{transform:'scale(.82)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:i*45,easing:'ease-out',fill:'backwards'}); }catch(x){} }); }
    else if(e.t==='take'){ sig('go-stone',.7)||sfx('stone'); if(e.broken) sau(()=>sig('plate-tap',.65),330); if(e.seal) sau(()=>sig('gavel',.5),380);
      if(from&&from.length){ const f=j=>from[Math.min(j,from.length-1)]; for(let j=0;j<e.put;j++) fly(src(e.c),f(j),`[data-l="${e.seat}-${e.r}-${S.P[e.seat].line[e.r].n-1-j}"]`,420,j*50,1); const fl=p.fl.length; for(let j=0;j<Math.min(e.broken,7);j++){ const k=fl-1-j; if(k>=0&&p.fl[k]===e.c) fly(src(e.c),f(e.put+j),`[data-f="${e.seat}-${k}"]`,420,(e.put+j)*50,1); } (from.rest||[]).forEach((x,j)=>fly(src(x.c),x.b,`[data-m="${x.c}"]`,380,60+j*40)); } }
    else if(e.t==='tile'){ sig('piece-move',.75)||sfx('stone'); let mine=false; e.g.forEach((g,i)=>{ if(!g) return; if(from) fly(src(g.c),from[i],`[data-w="${i}-${e.r}-${g.k}"]`,430,0,1); sau(()=>{ pop(`[data-w="${i}-${e.r}-${g.k}"]`,'+'+g.v); },430); if(i===ME) sau(()=>{ if(g.fr) pop(`[data-b="r${e.r}"]`,'Đủ hàng +2'); if(g.fc) pop(`[data-b="c${g.k}"]`,'Đủ cột +7'); if(g.fs) pop(`[data-b="s${g.c}"]`,'Đủ bộ 5 +10'); },1400); if(i===ME) mine=g.v; }); if(mine) sau(()=>mine>=5?cue('good'):sig('score-up',.35),430); }
    else if(e.t==='floor'){ if(e.lost.some(Boolean)) sig('trade-fail',.35); e.lost.forEach((v,i)=>{ if(v) pop(`[data-f="${i}-1"]`,'−'+v,1); }); }
    else if(e.t==='win'){ if(layer) layer.textContent=''; } if(e.t==='win') sau(()=>{ if(S.winners.includes(ME)) sfx('win'); else sfx('lose'); },500); }

  function click(ev){ const S=window.__GS, ME=api.me(), q=s=>ev.target.closest(s); let b; try{ SFX.init(); }catch(x){} const re=()=>render(S,ME,api);
    if(q('[data-ct]')){ ct=!ct; return re(); }
    if(q('[data-hide]')){ hide=!hide; return re(); }
    if(q('[data-again]')) return api.rematch();
    if(ME<0||S.phase!=='play'||S.step!=='pick'||S.turn!==ME) return;
    if((b=q('[data-pick]'))){ const [s,c]=b.dataset.pick.split(',').map(Number); sfx('pop'); sel=sel&&sel.s===s&&sel.c===c?null:{s,c}; return re(); }
    if((b=q('[data-r]'))&&sel) return api.act({t:'take',s:sel.s,c:sel.c,r:+b.dataset.r});
    if(sel&&q('.gb-mk')){ sel=null; re(); } }
  let rt=0; const again=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(root&&api&&window.__GS&&document.body.classList.contains('ingame')) render(window.__GS,api.me(),api); },120); };
  addEventListener('resize',again); addEventListener('fullscreenchange',again);
  return {render,tickView(){}};
})();
