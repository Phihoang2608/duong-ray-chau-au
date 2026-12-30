/* ===================== NGHỆ NHÂN GẠCH BÔNG — GIAO DIỆN =====================
   Hai lần chạm: chọn gạch → chọn hàng. Chọn gạch chỉ đổi lớp hiển thị, không gửi gì lên phòng chơi.
   Bố cục tính MỘT lần theo màn hình và số người (hàm bo), nên lượt chơi hay số gạch không làm bàn co giãn. */
const GBUI=(()=>{
  const G=GB, C=G.C, R5=[0,1,2,3,4], AN=5;
  let root=null, api=null, sel=null, hide=false, pop=null, nhac='', lastEv=-1, primed=false, tkey='', myKey='', H={}, layer=null, B={u:20,lv:1}, bkey='', gui=null;
  const sfx=n=>{ try{ if(SFX[n]) SFX[n](); }catch(e){} }, cue=n=>{ try{ if(SFX.cue) SFX.cue(n); }catch(e){} };
  const sig=(n,v)=>{ try{ return !!(SFX.sig&&SFX.sig(n,{vol:v})); }catch(e){ return false; } }, sau=(f,ms)=>setTimeout(f,ms);
  const noFx=()=>{ try{ if(typeof FXMODE!=='undefined'&&FXMODE==='off') return true; }catch(e){} return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const V='?v=6', src=c=>`assets/${c===AN?'an':'g'+c}.webp${V}`, img=c=>`<img src="${src(c)}" alt="${c===AN?'Ấn Thợ Cả':C[c].n}" draggable="false">`, ghost=c=>`<img src="assets/m${c}.webp${V}" alt="" draggable="false">`;
  const am=v=>(''+v).replace('-','−'), $=id=>document.getElementById(id);
  /* biểu tượng khác HÌNH chứ không chỉ khác màu: tròn = vừa đủ, vuông đứt = còn thiếu, tam giác = vỡ, vòng cấm = không được */
  const IC={du:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#1f7a3d"/><path d="M5.5 10.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    thieu:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="3" fill="#fff" stroke="#17706c" stroke-width="2.4" stroke-dasharray="4 2.4"/><path d="M10 6v8M6 10h8" stroke="#17706c" stroke-width="2.4" stroke-linecap="round"/></svg>',
    vo:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5L19 18H1Z" fill="#c2410c" stroke="#c2410c" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 7v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="10" cy="15.2" r="1.4" fill="#fff"/></svg>',
    bad:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#5f6f6c" stroke-width="2.4"/><path d="M4.6 4.6l10.8 10.8" stroke="#5f6f6c" stroke-width="2.4"/></svg>'};

  /* ô vừa tạo điểm trong lúc lát nền: cả dải ngang và dải dọc của viên mới */
  function sang(S,i){ const e=S.ev, g=S.step==='tile'&&e&&e.t==='tile'&&e.g[i]; const on=new Set(); if(!g) return on; const w=S.P[i].wall, r=e.r, k=g.k; on.add(r*5+k); [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dr,dk])=>{ for(let a=r+dr,b=k+dk;a>=0&&a<5&&b>=0&&b<5&&w[a*5+b];a+=dr,b+=dk) on.add(a*5+b); }); return on; }
  const loi=g=>`+${g.v} (${g.h>1&&g.d>1?`ngang ${g.h} + dọc ${g.d}`:g.h>1?`ngang ${g.h} viên`:g.d>1?`dọc ${g.d} viên`:'đứng một mình'})${g.fr?' · Đủ hàng +2':''}${g.fc?' · Đủ cột +7':''}${g.fs?' · Đủ bộ 5 +10':''}`;

  /* câu đầy đủ của một nước xem trước: dùng cho thanh thông báo (rê chuột) và người dùng trình đọc màn hình */
  function cau(q,r){ if(!q.ok) return `Hàng ${r+1}: ${q.why.toLowerCase()}`; const a=[r<0?`Bỏ cả ${q.n} viên`:`Hàng ${r+1}: đặt ${q.put}`]; if(q.broken&&r>=0) a.push('vỡ '+q.broken); else if(r>=0) a.push(q.left?'còn thiếu '+q.left:'vừa đủ'); if(q.seal) a.push('nhận Ấn'); a.push(q.add?`phạt thêm ${am(q.add)}`:q.broken||q.seal?'hàng vỡ đã đầy, không phạt thêm':'không phạt'); if(q.pen0) a.push(`đang ${am(q.pen0)}, tổng ${am(q.pen1)}`); return a.join(' · '); }
  /* chú thích ngắn ngay trên hàng; bề rộng còn trống mỗi hàng khác nhau nên hàng càng dài chữ càng gọn */
  function info(q,r){ const w=B.u*.85+(4-r)*(B.u+B.g)-6, fs=Math.max(12.5,Math.min(16,B.u*.3)), ic=Math.max(13,Math.min(20,B.u*.38)), dai=t=>t.length*fs*.5+5, ro=n=>n<=w;
    if(!q.ok) return `<span class="if">${IC.bad}</span>`;
    const t=q.broken?'Vỡ '+q.broken:'', p=q.add?am(q.add):'', tg=q.add&&q.pen0?'tổng '+am(q.pen1):''; let n=ic+(p?dai(p)+4:0); const doc=p&&!ro(n+2), chu=t?ro(n+dai(t)):!doc; if(chu&&t) n+=dai(t); const co=q.seal&&p&&chu&&ro(n+fs*1.3); if(co) n+=fs*1.3; const tong=tg&&chu&&ro(n+dai(tg));
    return `<span class="if${doc?' nho':''}">${IC[q.kind]}${chu&&t?`<span>${t}</span>`:''}${p?`<b class="ph">${co?img(AN):''}${p}</b>`:''}${tong?`<span class="tg">${tg}</span>`:''}</span>`; }

  /* ô +2, +7, +10: chạm vào thì hiện ghi chú của đúng hàng, cột hay bộ đó */
  const nut=(i,x,t)=>`data-gc="${i}:${x}" role="button" tabindex="0" aria-label="${t}: chạm để xem giải thích"`;

  /* bàn của một người. k: 'me' = bàn mình, bấm được · 'xem' = bàn phóng to · 'op' = bàn thu nhỏ */
  function board(S,i,k,can){ const p=S.P[i], big=k!=='op', hl=big?sang(S,i):new Set(), a=k==='me'&&can&&sel?sel:null, ls=big||S.step!=='pick'?null:p.last; let h='<div class="gb-bd">'+(ls?`<span class="vl${ls.r<0?' bo':''}">${img(ls.c)}<b>×${ls.k}</b></span>`:'');
    R5.forEach(r=>{ const l=p.line[r], q=a?G.preview(S,i,{s:a.s,c:a.c,r}):null, put=q?q.put:0; let c='';
      for(let j=4;j>=0;j--) if(j<=r) c+=j<l.n?`<i class="sl co" data-l="${i}-${r}-${j}">${img(l.c)}</i>`:`<i class="sl${j<l.n+put?' pv':''}" data-l="${i}-${r}-${j}">${j<l.n+put?img(a.c):''}</i>`;
      const x=(big?(q?info(q,r):'<span class="if"></span>'):'')+c;
      h+=q?`<button class="rw ${q.kind}" data-r="${r}" ${q.ok?'':'aria-disabled="true"'} aria-label="${cau(q,r)}">${x}</button>`:`<div class="rw${ls&&ls.r===r?' moi':''}">${x}</div>`;
      h+='<div class="wl">'+R5.map(k=>{ const t=G.kindAt(r,k), on=p.wall[r*5+k]; return `<i class="${on?'on':'k'+t}${hl.has(r*5+k)?' hl':''}" data-w="${i}-${r}-${k}">${on?img(t):ghost(t)}</i>`; }).join('')+(big?`<b class="bn${G.rowDone(p.wall,r)?' ok':''}" data-b="r${r}" ${nut(i,"r"+r,"+2, hàng ngang "+(r+1))}>+2</b>`:'')+'</div>'; });
    if(big) h+=`<div class="st"><b class="bn" ${nut(i,"s","+10, đủ bộ 5")}>+10</b>`+R5.map(c=>{ const n=R5.filter(r=>p.wall[r*5+G.colOf(r,c)]).length; return `<span class="${n===5?'ok':''}" data-b="s${c}" ${nut(i,"s"+c,"Bộ "+C[c].n+", "+n+" trên 5 viên")}>${img(c)}<b>${n}${B.u<36&&k!=='xem'?'':'/5'}</b></span>`; }).join('')+'</div><div class="wl cd">'+R5.map(k=>`<b class="bn${G.colDone(p.wall,k)?' ok':''}" data-b="c${k}" ${nut(i,"c"+k,"+7, cột dọc "+(k+1))}>+7</b>`).join('')+'</div>';
    if(!big&&B.mini) return h+'</div>';
    const q=a?G.preview(S,i,{s:a.s,c:a.c,r:-1}):null, pn=G.floorPts(p);
    const fl=(big?`<span class="t">${q?`${IC.vo}<span>Bỏ hết</span><b class="ph">${am(q.add)}</b>`:`<span>Gạch vỡ</span>${pn?`<b class="ph">${am(pn)}</b>`:''}`}</span>`:'')+G.FLOOR.map((v,k)=>`<i class="${p.fl[k]!=null?'co':''}" data-f="${i}-${k}">${p.fl[k]!=null?img(p.fl[k]):big?`<small>${am(v)}</small>`:''}</i>`).join('');
    return h+'</div>'+(q?`<button class="gb-fl ok" data-r="-1" aria-label="${cau(q,-1)}">${fl}</button>`:`<div class="gb-fl">${fl}</div>`); }

  const face=(S,i)=>(S.seats[i].bot&&api.botAv(i))||api.avatar(S.seats[i].name,i), ten=(S,i)=>api.esc(S.seats[i].name);
  const di=(S,i)=>S.phase==='play'&&S.step==='pick'&&S.turn===i;                /* cùng nguồn whoActs với thanh thứ tự phía trên */
  const cam=(S,i)=>!S.seal&&S.next===i&&S.phase==='play';
  const an=(S,i)=>`<span class="an${cam(S,i)?'':' o'}" title="${cam(S,i)?'Giữ Ấn Thợ Cả: đi đầu vòng sau':''}">${cam(S,i)?img(AN):''}</span>`;
  const pts=(S,i)=>`<b class="pt" data-p="${i}">${S.P[i].pts}</b>`;
  function opp(S,i){ const l=ten(S,i); return `<button class="op${B.lv===2?'':' gon'}${di(S,i)?' turn':''}" data-op="${i}" aria-label="Xem bàn của ${l}, ${S.P[i].pts} điểm${di(S,i)?', đang đến lượt':''}"><span class="hd">${face(S,i)}<span class="nm">${l}</span>${B.lv===2&&B.mini&&G.floorPts(S.P[i])?`<span class="pv0" title="Gạch vỡ">${am(G.floorPts(S.P[i]))}</span>`:''}${an(S,i)}${pts(S,i)}</span>${B.lv===2?board(S,i,'op'):''}</button>`; }
  const dau=(S,i,me)=>`<div class="hd">${face(S,i)}<span class="nm">${ten(S,i)}</span>${an(S,i)}${pts(S,i)}</div>`;

  function khay(S,s){ const a=S.tray[s]; if(!a.length) return ''; const t=(c,j)=>B.pk?`<span class="tl" data-q="${s},${c}">${img(c)}</span>`:`<button class="tl" data-q="${s},${c}" data-pick="${s},${c}" aria-label="Khay ${s+1}: lấy ${a.filter(x=>x===c).length} ${C[c].n}">${img(c)}</button>`;
    return B.pk?`<button class="tg" data-tray="${s}" aria-label="Khay ${s+1}: ${[...new Set(a)].map(c=>a.filter(x=>x===c).length+' '+C[c].n).join(', ')}">${a.map(t).join('')}</button>`:`<div class="tg">${a.map(t).join('')}</div>`; }
  function pool(S){ return `<button class="sq${S.seal?'':' z'}" data-an="1" data-seal="1" aria-label="Ấn Thợ Cả${S.seal?'':', đã có người nhận'}: chạm để xem giải thích">${img(AN)}</button>`+R5.map(c=>{ const n=S.mid[c]; return `<button class="mt${n?'':' z'}" data-q="-1,${c}" data-m="${c}" ${n?`data-pick="-1,${c}"`:'disabled'} aria-label="Giữa bàn: ${n} ${C[c].n}">${img(c)}<b>×${n}</b></button>`; }).join(''); }

  function hint(S,ME){ if(S.phase==='over') return S.log[0]; if(nhac) return nhac; const e=S.ev;
    if(ME>=0&&di(S,ME)){ if(gui) return 'Đang đặt…'; if(!sel) return 'Lượt bạn'; return `${G.count(S,sel.s,sel.c)} ${C[sel.c].n} · Chọn hàng`; }
    if(S.step==='tile'){ if(ME>=0&&e&&e.t==='tile'&&e.g[ME]) return 'Hàng '+(e.r+1)+': '+loi(e.g[ME]); if(ME>=0&&e&&e.t==='floor'&&e.lost[ME]) return 'Gạch vỡ: '+am(-e.lost[ME])+' điểm'; return 'Đang lát gạch'; }
    if(ME>=0&&e&&e.t==='take'&&e.seat===ME&&e.seal) return 'Nhận Ấn · Đi đầu vòng sau';
    return e&&e.t==='take'&&e.seat!==ME?`${S.seats[e.seat].name}: ${e.k} ${C[e.c].n}${e.r>=0?' → hàng '+(e.r+1):''}${e.broken?' · vỡ '+e.broken:''}`:`Chờ ${S.seats[S.turn].name}`; }

  function result(S,ME){ const W=S.winners, ord=S.seats.map((_,i)=>i).sort((x,y)=>S.res[y].pts-S.res[x].pts||S.res[y].row-S.res[x].row), cell=(n,k)=>n?`${n}<small> +${n*k}</small>`:'0';
    return `<div class="gb-ov kq"><div class="bx"><h3>${W.map(i=>i===ME?'Bạn':ten(S,i)).join(', ')} thắng!</h3><div class="tb"><table><tr><th></th><th>Lát nền</th><th>Hàng</th><th>Cột</th><th>Bộ 5</th><th>Tổng</th></tr>`
      +ord.map(i=>{ const r=S.res[i]; return `<tr class="${W.includes(i)?'w':''}"><td><span class="who">${ten(S,i)}</span></td><td>${r.base}</td><td>${cell(r.row,2)}</td><td>${cell(r.col,7)}</td><td>${cell(r.set,10)}</td><td><b>${r.pts}</b></td></tr>`; }).join('')
      +`</table></div><div class="ro"><button class="gb-b" data-hide="1">Xem bàn</button>${api.mode()!=='client'&&ME>=0?'<button class="gb-b pri" data-again="1">Chơi ván mới</button>':'<span class="wt">Chờ chủ phòng mở ván mới</span>'}</div></div></div>`; }

  /* ---------- các bảng mở thêm: chạm ra ngoài, nút Đóng hoặc phím Esc đều đóng được ---------- */
  const bang=(cls,t,b)=>`<div class="gb-ov ${cls}" data-ngoai="1"><div class="bx" role="dialog" aria-label="${t}"><div class="td"><h3>${t}</h3><button class="x" data-dong="1" aria-label="Đóng">×</button></div><div class="tb">${b}</div></div></div>`;
  function chuThich(){ const w=(on,hl)=>'<div class="mw">'+Array.from({length:25},(_,x)=>{ const r=x/5|0,k=x%5,t=G.kindAt(r,k),o=on.includes(x); return `<i class="${o?'':'k'+t}${hl.includes(x)?' hl':''}">${o?img(t):''}</i>`; }).join('')+'</div>';
    const o=(h,d,t,x)=>`<div class="ck">${h}<div><div class="tt"><b>${t}</b><em>${x}</em></div><p>${d}</p></div></div>`, cung=R5.map(r=>r*5+G.colOf(r,0));
    return bang('ct','Cách tính điểm','<h4>Lát 1 viên</h4><div class="cs">'
      +o(w([6,18],[6]),'Không có viên sát cạnh.','Đứng một mình','+1')
      +o(w([6,7,8,20],[6,7,8]),'Đếm cả dải liền nhau.','Nối dải ngang 3 viên','+3')
      +o(w([6,11,16,3],[6,11,16]),'Đếm như dải ngang.','Nối dải dọc 3 viên','+3')
      +o(w([6,7,8,12,17],[6,7,8,12,17]),'Được cả hai dải: 3 + 3.','Nối cả ngang và dọc','+6')
      +'</div><h4>Gạch vỡ, trừ cuối vòng</h4><div class="gv">'+G.FLOOR.map(v=>`<i>${am(v)}</i>`).join('')+'</div><p>Ấn cũng chiếm 1 ô. Điểm không xuống dưới 0.</p><h4>Thưởng cuối ván</h4><div class="cs">'
      +o(w([10,11,12,13,14],[10,11,12,13,14]),'Mỗi hàng kín 5 viên.','Đủ hàng ngang','+2')
      +o(w([2,7,12,17,22],[2,7,12,17,22]),'Mỗi cột kín 5 viên.','Đủ cột dọc','+7')
      +o(w(cung,cung),'Đủ 5 viên cùng loại, nằm chéo nhau.','Đủ bộ 5','+10')
      +'</div><p>Có người kín 1 hàng ngang thì hết ván. Bằng điểm: ai nhiều hàng ngang hơn thắng.</p>'); }
  function ghiChu(S,x){ const [i,q]=x.split(':'), w=S.P[+i].wall, k=q[0], tong=k==='s', n=+q.slice(1)||0, L=R5.map(j=>k==='r'?n*5+j:k==='c'?j*5+n:j*5+G.colOf(j,n)), co=L.filter(z=>w[z]).length, thieu=5-co, diem=k==='r'?2:k==='c'?7:10;
    const ve='<div class="mw to">'+Array.from({length:25},(_,z)=>{ const t=G.kindAt(z/5|0,z%5); return `<i class="${w[z]?'':'k'+t}${L.includes(z)?' hl':' mo'}">${w[z]?img(t):ghost(t)}</i>`; }).join('')+'</div>';
    const ten1=k==='r'?`Kín hàng ngang ${n+1}`:k==='c'?`Kín cột dọc ${n+1}`:`Đủ 5 viên ${C[n].n}`;
    return bang('nho gc',`+${diem} điểm`,`<div class="ag">${ve}<div><p>${ten1}: <b class="lo">+${diem}</b></p>${k==='s'?'<p>Cùng loại thì nằm chéo nhau.</p>':''}<p>Cộng khi hết ván.</p><p class="${thieu?'':'lo'}">${thieu?`Đã có ${co}, còn thiếu ${thieu}.`:'Đã đủ!'}</p></div></div>${tong?`<div class="bo5">${R5.map(c=>`<button data-gc="${i}:s${c}" class="${c===n?'on':''}" aria-label="Xem bộ ${C[c].n}">${img(c)}</button>`).join('')}</div>`:''}`); }
  function anGiai(S,ME){ const f=ME>=0?S.P[ME].fl.length:0, g=cam(S,ME)||S.seal?null:S.next; return bang('nho','Ấn Thợ Cả',`<div class="ag">${img(AN)}<div><p>Ai lấy ở giữa bàn trước thì nhận.</p><p class="lo">Được: đi đầu vòng sau.</p><p class="ha">Mất: 1 ô gạch vỡ${ME>=0&&S.seal?f<7?` (${am(G.FLOOR[f])})`:' (đã đầy, không trừ)':''}.</p>${S.seal?'':`<p>${ME>=0&&S.next===ME?'Bạn':ten(S,g==null?S.next:g)} đang giữ.</p>`}</div></div>`); }
  function chonKhay(S,s){ const a=S.tray[s]||[]; return bang('nho ck2','Chọn gạch',`<div class="pk">${[...new Set(a)].map(c=>`<button data-pick="${s},${c}">${img(c)}<span>${a.filter(x=>x===c).length} ${C[c].n}</span></button>`).join('')}</div>`); }
  function xemBan(S,i){ return bang('xb',ten(S,i),`<div class="gb-me"><div class="in${di(S,i)?' turn':''}">${dau(S,i,false)}${board(S,i,'xem')}</div></div>`); }

  /* chỉ thay phần thật sự đổi để màn hình đứng yên và không mất cú chạm */
  function set(id,h){ if(H[id]===h) return; H[id]=h; const e=$(id); if(e) e.innerHTML=h; }

  /* ---------- BỐ CỤC ----------
     Thử mọi phương án (bàn đối thủ đầy đủ hay thu gọn, khu giữa bàn nằm ngang hay dọc, mọi cỡ ô) rồi lấy phương án tốt nhất.
     Luôn có kết quả hợp lệ: cỡ ô nhỏ nhất vẫn dương, kể cả cửa sổ rất hẹp. */
  const so=(v,d,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(v)?v:d));
  let vhCu=0;
  function cao(){ const vv=window.visualViewport, ae=document.activeElement, go=ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName); if(go&&vhCu) return vhCu;      /* đang gõ chat: bàn phím không được làm bàn chơi co lại */
    let h=window.innerHeight||document.documentElement.clientHeight||600; if(vv&&Math.abs(vv.scale-1)<.02&&vv.height>120) h=Math.min(h,Math.round(vv.height)); return vhCu=h; }
  function tinh(o){ const {W,H:HH,n,T,me,side,low}=o, F=3.14, g=low?2:3, nt=low?26:34, hd=low?28:40, gp=low?5:8, cg=low?6:12, mp=low?4:8, exW=low?16:26, exH=low?10:22, h=HH-nt-gp;
    const meW=c=>me?11.72*c+9*g+exW:0, meH=c=>me?6.48*c+5*g+hd+exH:0, uMin=side?(W>=610?20:15):W>=340?20:15; let best=null;
    const fit=(w,hh)=>{ let b=[0,3,0]; for(let c=1;c<=T;c++){ const r=Math.ceil(T/c), t=Math.min((w-(c-1)*gp)/c,(hh-(r-1)*gp)/r)/F, v=t*(c*r===T?1.2:1); if(v>b[2]) b=[t,c,v]; } return b; };
    const giua=(w,hh,doc)=>{ if(doc){ const m=Math.min(46,(hh-10-5*gp)/6-6); return m<16?null:{m,gon:1,pw:m+18,t:fit(w-m-18-gp,hh)}; }
      let m=Math.min(46,(w-14-5*gp-138)/6), gon=0; if(m<30){ m=Math.min(44,(w-14-5*gp-36)/6); gon=1; } return m<14?null:{m,gon,pw:0,t:fit(w,hh-m-(gon&&m<26?30:18)-gp)}; };
    for(const lv of n?[2,1]:[0]){ if(lv===1&&best&&best.t>=15&&best.u>=(me?uMin:0)) break; let op=0,oW=0,oH=0;      /* bàn đối thủ luôn hiện sẵn; chỉ thu gọn khi màn hình quá nhỏ */
      if(side){ if(lv===2){ op=low?Math.min(18,((h-(n-1)*gp)/n-34)/5,(W*.22-32)/10.25):Math.min(27,((h-(n-1)*gp)/n-52)/5.78,(W*.195-32)/10.25); if(op<(low?7:9)) continue; oW=op*10.25+32+cg; } else if(lv) oW=(low?74:92)+cg; }
      else if(lv===2){ op=Math.min(W<600?13:20,((W-(n-1)*6)/n-24)/10.25); if(op<6.4) continue; oH=op*5+(W<330?42:46)+gp; } else if(lv) oH=42+gp;
      for(const doc of side?[0,1]:[0]) for(let c=me?Math.floor(side?Math.min(80,(h-meH(0))/6.48):Math.min(64,(W-9*g-exW)/11.72)):0;c>=(me?6:0);c--){
        const w=side?W-oW-(me?meW(c)+cg:0)-2*mp:W-2*mp, hh=side?h-2*mp:h-oH-(me?meH(c)+gp:0)-2*mp; if(w<60||hh<50){ if(!me) break; continue; }
        const q=giua(w,hh,doc); if(q&&q.t[0]>=5){ const t=Math.min(66,q.t[0]), tot=(me?Math.min(c,t*1.22,q.m*1.7):t)+.04*c+.12*t-(lv===2&&me&&c<uMin?50:0)-(lv===2&&t<15?50:0); const x={lv,op,doc,u:c,t,tc:q.t[1],m:q.m,gon:q.gon,g,nt,hd,gp,cg,mp,tot}; if(!best||x.tot>best.tot*(best.lv===2&&lv===1?(best.t<34||best.u<30?1.02:1.22):1)) best=x; }
        if(!me) break; } }
    if(!best) best={lv:n?1:0,op:0,doc:0,u:me?10:0,t:12,tc:Math.min(T,5),m:16,gon:1,g,nt,hd,gp,cg,mp};
    best.u=me?Math.floor(so(best.u,10,6,96)):0; best.t=Math.floor(so(best.t,12,5,66)); best.m=Math.floor(so(best.m,16,14,46)); best.op=so(best.op,0,0,27); best.tc=so(best.tc,3,1,T); return best; }

  function layout(S,ME){ const top=document.querySelector('.tb-top'), tb=top?Math.round(top.getBoundingClientRect().bottom):0, VW=document.documentElement.clientWidth||window.innerWidth||360, HH=Math.max(170,cao()-tb), tay=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches), k=[VW,HH,tb,S.N,ME>=0,tay].join();
    if(k===bkey) return; bkey=k; const side=VW>HH*1.12, low=side&&HH<430, st=root.style;
    root.className=(side?'side':'doc')+(low?' low':''); st.height=HH+'px';
    const cs=getComputedStyle(root), f=x=>parseFloat(cs[x])||0;                                                      /* lề đã gồm vùng tai thỏ, Dynamic Island */
    B=tinh({W:Math.max(180,VW-f('paddingLeft')-f('paddingRight')),H:Math.max(150,HH-f('paddingTop')-f('paddingBottom')),n:S.N-(ME>=0?1:0),T:S.tray.length,me:ME>=0,side,low});
    B.mini=!side||low; root.classList.toggle('hep',!side&&VW<346); B.pk=tay?B.t<24.5:B.t<20;       /* mỗi viên nhận chạm cả một phần tư khay (1,57 lần cỡ gạch); vẫn nhỏ hơn ngón tay thì chạm khay để mở bảng chọn gạch lớn */
    B.xu=Math.floor(so(Math.min((VW-70)/11.9,(HH-150)/6.7),20,14,60)); root.classList.toggle('pdoc',!!B.doc); root.classList.toggle('pgon',!!B.gon); root.classList.toggle('khaybam',B.pk); root.classList.toggle('mnho',!!B.gon&&!B.doc&&B.m<26);
    for(const [a,v] of [['tb',tb+'px'],['u0',B.u+'px'],['o',B.op.toFixed(2)+'px'],['t',B.t+'px'],['m',B.m+'px'],['tc',B.tc],['n',Math.max(1,S.N-(ME>=0?1:0))],['hd',B.hd+'px'],['nt',B.nt+'px'],['g0',B.g+'px'],['gp',B.gp+'px'],['cg',B.cg+'px'],['mp',B.mp+'px'],['xu',B.xu+'px']]) st.setProperty('--'+a,v); }

  /* chọn gạch chỉ bật tắt lớp trên các viên có sẵn, không vẽ lại khay */
  function danh(S,ME){ const can=ME>=0&&di(S,ME)&&!gui, k=sel?sel.s+','+sel.c:''; root.classList.toggle('chon',!!sel); root.classList.toggle('duoc',can);
    root.querySelectorAll('[data-q]').forEach(e=>{ const on=e.dataset.q===k; e.classList.toggle('on',on); if(e.tagName==='BUTTON'){ e.disabled=!can||!e.dataset.pick; e.setAttribute('aria-pressed',on); } }); root.querySelectorAll('[data-tray]').forEach(e=>{ e.disabled=!can; }); }

  function render(S,ME,a){ api=a;
    if(!root||!root.isConnected){ H={}; bkey=''; $('tb-game').innerHTML='<div id="gb"><div class="gb-nt" id="gb-nt"></div><div class="gb-ops" id="gb-ops"></div><div class="gb-mk"><div class="gb-tys" id="gb-tys"></div><div class="gb-mid" id="gb-mid"></div></div><div class="gb-me" id="gb-me"></div><div id="gb-end"></div></div>'; root=$('gb'); root.addEventListener('click',click); root.addEventListener('pointerover',re2); root.addEventListener('pointerout',re2); document.body.classList.add('gbg'); }
    window.__GS=S; const k=S.round+'/'+S.seq; if(k!==tkey){ tkey=k; sel=null; gui=null; nhac=''; if(pop&&pop.k==='khay') pop=null; if(S.phase!=='over') hide=false; }
    const from=before(S), can=ME>=0&&di(S,ME), n=S.seats.length, others=S.seats.map((_,i)=>i).filter(i=>i!==ME).sort((x,y)=>((x-ME+n)%n)-((y-ME+n)%n));
    layout(S,ME); const h=api.esc(hint(S,ME)), xong=S.phase==='over'&&hide;
    /* nút và bàn từng người nằm ở ô riêng: người khác đi một nước thì không vẽ lại chỗ mình đang chạm */
    set('gb-nt','<div class="o" id="gb-tb"></div><span id="gb-vg"></span><div class="o" id="gb-nu"></div>'); set('gb-tb',`<p role="status" class="${can?'go':''}" title="${h}">${h}</p>`); set('gb-vg',`Vòng <b>${S.round}</b>`); set('gb-nu',`<button ${xong?'data-hide="1" aria-label="Xem kết quả"':'data-ct="1" aria-label="Cách tính điểm"'}>${xong?'★':'?'}</button>`);
    const ds=others.map(i=>`<div class="o" id="gb-o${i}"></div>`).join(''); if(H['gb-ops']!==ds){ others.forEach(i=>delete H['gb-o'+i]); set('gb-ops',ds); } others.forEach(i=>set('gb-o'+i,opp(S,i)));
    set('gb-tys',S.tray.map((_,s)=>`<div class="ty" id="gb-y${s}" data-s="${s}"></div>`).join('')); S.tray.forEach((t,s)=>{ const kk=(B.pk?'p':'')+t.join(), id='gb-y'+s, e=$(id); if(e&&e._k!==kk){ e._k=kk; e.innerHTML=khay(S,s); e.classList.toggle('z',!t.length); } });
    set('gb-mid',pool(S)); set('gb-me',ME>=0?`<div class="in${can?' turn':''}">${dau(S,ME,true)}${board(S,ME,'me',can&&!gui)}</div>`:'');
    vua(); danh(S,ME); set('gb-end',pop?(pop.k==='ct'?chuThich():pop.k==='an'?anGiai(S,ME):pop.k==='gc'?ghiChu(S,pop.x):pop.k==='khay'?chonKhay(S,pop.s):xemBan(S,pop.i)):S.phase==='over'&&!hide?result(S,ME):'');
    effects(S,ME,from); if(ME>=0) baoLuot(S,ME); }

  /* chữ chú thích trên hàng không đủ chỗ thì bỏ bớt phần phụ, không để bị cắt */
  function vua(){ if(!sel) return; root.querySelectorAll('.gb-me .rw .if').forEach(e=>{ const tran=()=>{ const x=e.getBoundingClientRect().right; return [...e.children].some(c=>c.getBoundingClientRect().right>x+.5); }; for(const s of ['.tg','span:not(.tg)','.ph img']){ if(!tran()) return; const c=e.querySelector(s); if(c) c.remove(); } const p=e.querySelector('.ph'); if(p&&tran()){ p.style.fontSize='9.5px'; if(tran()) p.remove(); } }); }

  /* tới lượt mình: giọng "Đến lượt bạn", trễ một nhịp để không chồng lên tiếng nước đi trước */
  function baoLuot(S,ME){ const k=di(S,ME)?S.round+'/'+S.seq:''; if(k&&k!==myKey) sau(()=>{ const N=window.__GS; if(N&&di(N,ME)) sfx('turn'); },800); myKey=k; }

  /* ---------- hiệu ứng bay: đo chỗ cũ trước khi vẽ lại, bay bằng transform rồi tự dọn ---------- */
  const box=q=>{ const e=root.querySelector(q); if(!e) return null; const b=e.getBoundingClientRect(); return b.width?b:null; };
  /* đối thủ đang thu gọn thì không có ô để bay tới: bay về ô điểm của người đó */
  const cho=(q,i)=>root.querySelector(q)||root.querySelector(`[data-p="${i}"]`);
  function before(S){ const e=S.ev; if(!e||!primed||e.n===lastEv||noFx()) return null;
    if(e.t==='take'){ if(e.s<0) return [box(`[data-m="${e.c}"] img`)].filter(Boolean); const all=[...root.querySelectorAll(`#gb-y${e.s} [data-q]`)], cq=e.s+','+e.c, L=all.filter(x=>x.dataset.q===cq).map(x=>x.getBoundingClientRect()); L.rest=all.filter(x=>x.dataset.q!==cq).map(x=>({c:+x.dataset.q.split(',')[1],b:x.getBoundingClientRect()})); return L; }
    if(e.t==='tile') return e.g.map((g,i)=>g?box(`[data-l="${i}-${e.r}-0"]`):null); return null; }
  function lop(){ if(!layer||!layer.isConnected){ layer=document.createElement('div'); layer.className='gb-fly'; layer.setAttribute('aria-hidden','true'); document.body.appendChild(layer); } return layer; }
  function fly(c,a,q,i,ms,delay,to,ro){ const el=cho(q,i); if(!a||!el) return; const b=el.getBoundingClientRect(); if(!b.width) return; const nho=el.classList.contains('pt'), bw=nho?14:b.width;
    const w=Math.max(a.width,bw), m=document.createElement('img'); m.src=src(c); m.alt=''; m.style.width=m.style.height=w+'px'; lop().appendChild(m); const at=(x,y,s)=>`translate(${x-w/2}px,${y-w/2}px) scale(${s})`, ax=a.left+a.width/2, ay=a.top+a.height/2, bx=b.left+b.width/2, by=b.top+b.height/2, sa=a.width/w, sb=bw/w; m.style.transform=at(ax,ay,sa);
    const t=to&&!nho?el.querySelector('img'):null; if(t) t.style.opacity=0; try{ m.animate([{transform:at(ax,ay,sa)},{transform:at((ax+bx)/2,(ay+by)/2-16,Math.max(sa,sb)*(ro?1.3:1.08))},{transform:at(bx,by,sb)}],{duration:ms,delay,easing:'cubic-bezier(.35,.05,.3,1)',fill:'both'}); }catch(e){}
    sau(()=>{ m.remove(); if(t) t.style.opacity=''; },ms+delay); }
  function noi(q,i,txt,bad){ const el=cho(q,i); if(!el||noFx()) return; const b=el.getBoundingClientRect(); if(!b.width) return; const d=document.createElement('b'); d.className=bad?'bad':''; d.textContent=txt; d.style.fontSize=Math.max(16,Math.min(32,b.width*.7))+'px'; lop().appendChild(d); const VW=document.documentElement.clientWidth, x=Math.max(d.offsetWidth*.1+6,Math.min(VW-d.offsetWidth*1.1-6,b.left+b.width/2-d.offsetWidth/2)), y=b.top+b.height/2-d.offsetHeight/2;
    try{ d.animate([{transform:`translate(${x}px,${y+6}px) scale(.6)`,opacity:0},{transform:`translate(${x}px,${y-4}px) scale(1.12)`,opacity:1,offset:.25},{transform:`translate(${x}px,${y-10}px) scale(1)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y-22}px) scale(1)`,opacity:0}],{duration:1000,fill:'both'}); }catch(e){} sau(()=>d.remove(),1000); }

  function effects(S,ME,from){ const e=S.ev; if(!e) return; if(!primed){ primed=true; lastEv=e.n; return; } if(e.n===lastEv) return; lastEv=e.n; const p=S.P[e.seat];
    if(e.t==='round'){ if(!sig('pebble-sow',.5)) cue('shuffle'); if(!noFx()) root.querySelectorAll('.tg').forEach((t,i)=>{ try{ t.animate([{transform:'scale(.86)',opacity:0},{transform:'none',opacity:1}],{duration:240,delay:i*35,easing:'ease-out',fill:'backwards'}); }catch(x){} }); }
    else if(e.t==='take'){ sig('go-stone',.7)||sfx('stone'); if(e.broken) sau(()=>sig('plate-tap',.65),330); if(e.seal) sau(()=>sig('gavel',.5),380);
      if(from&&from.length){ const f=j=>from[Math.min(j,from.length-1)], ro=e.seat!==ME, ms=ro?760:400; for(let j=0;j<e.put;j++) fly(e.c,f(j),`[data-l="${e.seat}-${e.r}-${p.line[e.r].n-1-j}"]`,e.seat,ms,j*45,1,ro); const fl=p.fl.length; for(let j=0;j<Math.min(e.broken,7);j++){ const k=fl-1-j; if(k>=0&&p.fl[k]===e.c) fly(e.c,f(e.put+j),`[data-f="${e.seat}-${k}"]`,e.seat,ms,(e.put+j)*45,1,ro); } (from.rest||[]).forEach((x,j)=>fly(x.c,x.b,`[data-m="${x.c}"]`,-1,360,50+j*35)); } }
    else if(e.t==='tile'){ sig('piece-move',.75)||sfx('stone'); let mine=0; e.g.forEach((g,i)=>{ if(!g) return; const q=`[data-w="${i}-${e.r}-${g.k}"]`; if(from) fly(g.c,from[i],q,i,430,0,1); sau(()=>noi(q,i,'+'+g.v),430); if(i===ME){ mine=g.v; sau(()=>{ if(g.fr) noi(`[data-b="r${e.r}"]`,i,'Đủ hàng +2'); if(g.fc) noi(`[data-b="c${g.k}"]`,i,'Đủ cột +7'); if(g.fs) noi(`[data-b="s${g.c}"]`,i,'Đủ bộ 5 +10'); },1400); } }); if(mine) sau(()=>mine>=5?cue('good'):sig('score-up',.35),430); }
    else if(e.t==='floor'){ if(e.lost.some(Boolean)) sig('trade-fail',.35); e.lost.forEach((v,i)=>{ if(v) noi(`[data-f="${i}-1"]`,i,'−'+v,1); }); }
    else if(e.t==='win'){ if(layer) layer.textContent=''; sau(()=>{ if(S.winners.includes(ME)) sfx('win'); else sfx('lose'); },500); } }

  /* rê chuột qua hàng: thanh thông báo ghi đủ hậu quả của nước đó */
  function re2(ev){ if(ev.pointerType!=='mouse'||!sel) return; const b=ev.target.closest('[data-r]'), p=root.querySelector('.gb-nt p'); if(!p) return; const S=window.__GS, ME=api.me(); p.textContent=ev.type==='pointerover'&&b?cau(G.preview(S,ME,{s:sel.s,c:sel.c,r:+b.dataset.r}),+b.dataset.r):hint(S,ME); }

  function click(ev){ const S=window.__GS, ME=api.me(), q=s=>ev.target.closest(s); let b; try{ SFX.init(); }catch(x){} const re=()=>render(S,ME,api);
    if(q('[data-dong]')||ev.target.dataset.ngoai){ pop=null; return re(); }
    if(q('[data-ct]')){ pop={k:'ct'}; return re(); }
    if((b=q('[data-gc]'))){ pop={k:'gc',x:b.dataset.gc}; return re(); }
    if(q('[data-an]')){ pop={k:'an'}; return re(); }
    if((b=q('[data-op]'))){ pop={k:'op',i:+b.dataset.op}; return re(); }
    if(q('[data-hide]')){ hide=!hide; return re(); }
    if(q('[data-again]')) return api.rematch();
    if(ME<0||!di(S,ME)||gui) return; nhac='';
    if((b=q('[data-tray]'))){ const s=+b.dataset.tray, a=[...new Set(S.tray[s])]; sfx('pop'); if(sel&&sel.s===s){ sel=null; return re(); } if(a.length===1) sel={s,c:a[0]}; else { sel=null; pop={k:'khay',s}; } return re(); }
    if((b=q('[data-pick]'))){ const [s,c]=b.dataset.pick.split(',').map(Number); sfx('pop'); pop=null; sel=sel&&sel.s===s&&sel.c===c?null:{s,c}; return re(); }
    if((b=q('[data-r]'))&&sel){ const r=+b.dataset.r, x=G.preview(S,ME,{s:sel.s,c:sel.c,r}); if(!x.ok){ nhac=cau(x,r); return re(); }
      const m={t:'take',s:sel.s,c:sel.c,r}; const g=gui=Date.now(); if(api.act(m)===false) gui=null; else sau(()=>{ if(gui===g){ gui=null; xep(); } },8300);      /* mạng rớt hoặc nước không được nhận: mở khóa để bấm lại (khung phòng gửi lại một lần ở giây thứ 4) */ const N=window.__GS; if(N===S&&gui) re(); return; }
    if(sel&&(q('.gb-mk')||ev.target===root)){ sel=null; re(); } }
  document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&root&&e.target.closest&&e.target.closest('b[data-gc],span[data-gc]')){ e.preventDefault(); return e.target.click(); } if(e.key==='Escape'&&root&&api&&(pop||sel)){ pop=null; sel=null; render(window.__GS,api.me(),api); } });
  /* đổi cỡ, xoay, toàn màn hình: xếp lại ngay trong khung hình đó (không để lộ bàn cỡ cũ), rồi soát lại một lần khi thanh trên và thanh địa chỉ đã đứng yên */
  let rt=0, rf=0; const xep=()=>{ rf=0; if(root&&api&&window.__GS&&document.body.classList.contains('ingame')) render(window.__GS,api.me(),api); }, again=()=>{ if(!rf) rf=requestAnimationFrame(xep); clearTimeout(rt); rt=setTimeout(xep,160); };
  addEventListener('resize',again); addEventListener('orientationchange',again); addEventListener('fullscreenchange',again); if(window.visualViewport) visualViewport.addEventListener('resize',again);
  return {render,tickView(){},_tinh:tinh};
})();
if(typeof module!=='undefined') module.exports=GBUI;
