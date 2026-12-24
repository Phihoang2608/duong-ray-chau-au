const __e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ===================== RỪNG TRANH BÁ — GIAO DIỆN ===================== */
const RTUI=(()=>{
  const A=RTART, $=s=>document.querySelector(s);
  let api=null, root=null, UI={mode:null,a:null,cnt:null,card:null,view:null,aid:null,lastKey:''}, lastFx=0;
  const SC={f:'#d9835a',r:'#c9b23f',m:'#6f98b8'};
  const ico=n=>A.IC[n]||'?';
  const flat=()=>{ try{ return localStorage.getItem('rt-flat')==='1'; }catch(e){ return false; } };
  function ph(S){ const st=S.st; return ({bfx:'Đầu lượt',mD:'Ban ngày',eB:'Đầu lượt: Sắc lệnh',eD:'Ban ngày: chế tạo',eR:'Ban ngày: thực thi Sắc lệnh',eL:'Chọn thủ lĩnh mới',aB:'Đầu lượt',aD:'Ban ngày',aE:'Buổi tối: hành quân',vB:'Đầu lượt',vD:'Ban ngày',disc:'Bỏ bớt bài',setupM:'Chuẩn bị',setupE:'Chuẩn bị',setupV:'Chuẩn bị',setupV2:'Chuẩn bị'})[st]||''; }
  const DEFS='<defs><radialGradient id="gl" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient><radialGradient id="tg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient><linearGradient id="pw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b98d52"/><stop offset="1" stop-color="#7a5528"/></linearGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="3.2" flood-color="#2a1a05" flood-opacity=".5"/></filter></defs>';
  const cyl=(x,y,r,fill)=>`<g transform="translate(${x} ${y})"><path d="M${-r} 0v5a${r} ${r*.55} 0 0 0 ${2*r} 0v-5z" fill="${fill}"/><path d="M${-r} 0v5a${r} ${r*.55} 0 0 0 ${2*r} 0v-5z" fill="#000" opacity=".4"/><circle r="${r}" fill="${fill}" stroke="#2b1a0c" stroke-width="1.4"/><circle r="${r}" fill="url(#tg)"/></g>`;
  const cube=(x,y,fill,em)=>`<g transform="translate(${x} ${y})" filter="url(#sh)"><path d="M0 -8L9 -3.5L0 1L-9 -3.5Z" fill="${fill}"/><path d="M0 -8L9 -3.5L0 1L-9 -3.5Z" fill="#fff" opacity=".4"/><path d="M-9 -3.5L0 1V11L-9 6.5Z" fill="${fill}"/><path d="M0 1L9 -3.5V6.5L0 11Z" fill="${fill}"/><path d="M0 1L9 -3.5V6.5L0 11Z" fill="#000" opacity=".38"/><path d="M-9 -3.5L0 1V11L-9 6.5Z" fill="#000" opacity=".12"/><path d="M0 -8L9 -3.5V6.5L0 11L-9 6.5V-3.5Z" fill="none" stroke="#2b1a0c" stroke-width="1" stroke-linejoin="round"/><text class="bg" x="-4" y="7">${em}</text></g>`;
  function mapSVG(S,ME,hl,pend){ let h='<svg class="rmap" viewBox="0 0 570 440" preserveAspectRatio="xMidYMid meet">'+DEFS;
    RT.CL.forEach((c,i)=>c.adj.forEach(j=>{ if(j>i){ const d=`x1="${c.x}" x2="${RT.CL[j].x}"`; h+=`<line class="pth0" ${d} y1="${c.y+5}" y2="${RT.CL[j].y+5}"/><line class="pth" ${d} y1="${c.y}" y2="${RT.CL[j].y}"/>`; } }));
    RT.FOR.forEach((fr,i)=>{ const [x,y]=RT.FPOS[i]; const sel=S.F[3]&&S.F[3].loc===12+i;
      h+=`<g class="rfo ${hl['f'+(12+i)]||''}" data-f="${12+i}" transform="translate(${x} ${y})" filter="url(#sh)"><ellipse class="gnd" rx="27" ry="23" cy="4"/><g class="tree"><path d="M0 -30L15 -6H-15Z" fill="#2f6b34"/><path d="M0 -20L18 4H-18Z" fill="#3a7d3c"/><path d="M0 -8L21 16H-21Z" fill="#478f45"/><path d="M0 -30L15 -6H0Z" fill="#fff" opacity=".12"/><rect x="-3" y="16" width="6" height="6" fill="#6b4a25"/></g><text y="33" class="n">Rừng ${i+1}</text>${sel?'<text x="0" y="-32" class="pawn">🦝</text>':''}</g>`; });
    S.C.forEach((C,i)=>{ const c=RT.CL[i], rl=RT.ruler(S,i), col=A.SU[c.s].c, sc=rl>=0?A.FC[rl]:'#6b5a3a';
      let g=`<g class="cl ${hl[i]||''}" data-c="${i}" transform="translate(${c.x} ${c.y})"><g filter="url(#sh)"><path d="M-34 0v9a34 34 0 0 0 68 0v-9z" fill="${col}"/><path d="M-34 0v9a34 34 0 0 0 68 0v-9z" fill="#000" opacity=".42"/></g><circle class="top" r="34" fill="${col}" stroke="${sc}" stroke-width="${rl>=0?5:2}"/><circle r="32" fill="url(#gl)" pointer-events="none"/><text class="id" x="-24" y="-20">${i+1}</text><text class="su" y="4">${A.SU[c.s].e}</text>`;
      const sl=c.sl; for(let k=0;k<sl;k++){ const b=C.b[k], x=-sl*9+k*18+9; if(b) g+=cube(x,12,(A.BG[b]||['','#fff'])[1],A.BG[b][0]); else g+=`<path class="slot" d="M${x} 6L${x+9} 10.5L${x} 15L${x-9} 10.5Z"/>`; }
      let wi=0; [0,1,2].forEach(f=>{ if(C.w[f]>0){ g+=cyl(-18+wi*20,-24,10,A.FC[f])+`<text class="wn" x="${-18+wi*20}" y="-24">${C.w[f]}</text>`; wi++; } });
      let ti=0; const tk=(e,n)=>{ g+=`<text class="tk" x="${-22+ti*15}" y="46">${e}${n>1?n:''}</text>`; ti++; };
      if(C.wd) tk('🪵',C.wd); if(S.keep===i) tk('👑',1); if(C.sy) tk('🌿',1);
      if(S.F[3]&&S.F[3].loc===i) g+=`<text class="pawn" x="25" y="-8">🦝</text>`;
      if(pend&&pend.c===i) g+=`<circle r="40" class="fxr"/>`; h+=g+'</g>'; });
    return h+'</svg>'; }
  function cardsRow(S,ME,P,sel){ return `<div class="hand">${P.hand.map((c,i)=>A.cardHTML(c,{cls:(i===sel?'sel ':'')+(RT.canCraft(S,ME,i)?'can':''),attr:`data-hc="${i}"`})).join('')||'<em>Chưa có lá bài</em>'}</div>`; }
  function board(S,ME,f){ const F=S.F[f], P=S.P[ME]; let h='';
    if(f===0){ const t=(c,n)=>`<span>${n}/6</span>`; h+=`<div class="trk"><b>Xưởng cưa</b> đã xây ${RT.onMap(S,0,'M:S')}/6 · <b>Xưởng thợ</b> ${RT.onMap(S,0,'M:W')}/6 · <b>Trại lính</b> ${RT.onMap(S,0,'M:R')}/6 · Gỗ trên bản đồ ${RT.onMap(S,0,'wd')}/8 · Lính dự trữ ${RT.supW(S,0)}</div>`; if(S.st==='mD') h+=`<div class="trk">Số hành động còn lại: <b>${F.acts}</b>${F.mv>0?' · đang hành quân (còn 1 bước)':''}</div>`; }
    if(f===1){ h+=`<div class="trk">Thủ lĩnh: <b>${F.leader||'—'}</b> · Tổ ${RT.onMap(S,1,'b')}/7 · Lính dự trữ ${RT.supW(S,1)}</div><div class="dec">`+['Tuyển','Di chuyển','Chiến đấu','Xây'].map((n,ci)=>`<div class="dcol"><h5>${n}</h5>${F.dec[ci].map(cd=>`<span class="dc ${cd.vz?'vz':''}" style="background:${A.SU[cd.s].c}">${cd.vz?'🪶':A.SU[cd.s].e}</span>`).join('')||'<small>trống</small>'}</div>`).join('')+'</div>';
      if(S.st==='eR'&&F.q[F.qi]) h+=`<div class="trk now">Đang thực thi: <b>${['Tuyển','Di chuyển','Chiến đấu','Xây'][F.q[F.qi].col]}</b> (${A.SU[F.q[F.qi].card.s].e} ${F.q[F.qi].card.s==='b'?'khoảng bất kỳ':'khoảng '+A.SU[F.q[F.qi].card.s].n})</div>`; }
    if(f===2){ h+=`<div class="trk">Người ủng hộ: <b>${F.sup.length}</b> · Sĩ quan: <b>${F.off}</b>${S.st==='aE'?' (còn '+F.ops+' lượt hành quân)':''} · Thiện cảm ${RT.onMap(S,2,'sy')}/10 · Căn cứ ${RT.onMap(S,2,'b')}/3</div><div class="sup">`+F.sup.map(c=>`<span class="dc" style="background:${A.SU[c.s].c}" title="${c.nm}">${A.SU[c.s].e}</span>`).join('')+'</div>'; }
    if(f===3){ h+=`<div class="trk">Nhân vật: <b>${F.char||'—'}</b> · ${F.loc>=12?'Đang ở Rừng '+(F.loc-11):(F.loc>=0?'Ở khoảng '+(F.loc+1):'')}</div><div class="its">`+F.it.map(x=>`<span class="it ${x.st}" data-it="${x.id}" title="${x.st==='r'?'sẵn sàng':x.st==='x'?'đã dùng':'hỏng'}">${ico(x.n)}</span>`).join('')+'</div><div class="trk">Quan hệ: '+[0,1,2].filter(g=>S.seatOf[g]>=0).map(g=>RT.FSHORT[g]+' '+['Thù địch','Trung lập','Thân 1','Thân 2','Đồng minh'][F.rel[g]+1]).join(' · ')+'</div>'+
      `<div class="qs">`+F.qv.map((q,qi)=>`<div class="q" style="background:${A.SU[q.s].c}">${A.SU[q.s].e} ${q.nm}<br>${ico(q.a)}${ico(q.b)}</div>`).join('')+'</div>'; }
    return h; }
  function pub(S,i){ const f=S.seats[i].fac, P=S.P[i], F=S.F[f]; let h=`<h3>${A.fac(f,28)} ${__e(S.seats[i].name)} — ${RT.FNAME[f]} · ${P.vp} điểm</h3><div class="trk">Bài trên tay: ${P.hand.length} · Đồ đã chế: ${Object.keys(P.items).filter(k=>P.items[k]>0).map(k=>ico(k)+'×'+P.items[k]).join(' ')||'chưa có'}</div>`;
    if(P.effc.length) h+=`<div class="trk"><b>Hiệu ứng kéo dài</b>: ${P.effc.map(c=>c.nm).join(', ')}</div>`; if(P.domOn) h+=`<div class="trk">👑 Đã kích hoạt Thống trị (${A.SU[P.domOn.s].n})</div>`;
    if(f===0) h+=`<div class="trk">Xưởng cưa ${RT.onMap(S,0,'M:S')}/6 · Xưởng thợ ${RT.onMap(S,0,'M:W')}/6 · Trại lính ${RT.onMap(S,0,'M:R')}/6</div>`;
    if(f===2) h+=`<div class="trk">Người ủng hộ ${F.sup.length} · Sĩ quan ${F.off} · Thiện cảm ${RT.onMap(S,2,'sy')}/10</div>`;
    if(f===3) h+=`<div class="its">`+F.it.map(x=>`<span class="it ${x.st}">${ico(x.n)}</span>`).join('')+'</div>'; return h; }
  // ---- bảng điều khiển ----
  const btn=(id,label,cls)=>`<button class="rb2 ${cls||''} ${UI.mode===id?'on':''}" data-mode="${id}">${label}</button>`;
  function modesFor(S,ME,f){ const st=S.st, F=S.F[f], m=[]; const E=a=>m.push(a);
    if(st==='mD'){ if(F.acts>0||F.mv>0){ E(['move','Hành quân']); } if(F.acts>0){ E(['battle','Tấn công']); E(['build:S','Xây xưởng cưa']); E(['build:W','Xây xưởng thợ']); E(['build:R','Xây trại lính']); if(!F.rec) E(['recruit','Tuyển quân']); E(['wood','Làm thêm gỗ (bỏ 1 lá)']); }
      if(RT.cands&&hasE(S,ME,'tax')&&!S.P[ME].used.tax) E(['tax','Thu thuế']); if(hasE(S,ME,'warren')&&!S.P[ME].used.warren&&!F.began) E(['warren','Hang chỉ huy: đánh']); if(hasE(S,ME,'code')&&!S.P[ME].used.code) E(['code','Giải mã']); E(['end','Hết ban ngày','end']); }
    else if(st==='eR'){ const e=F.q[F.qi]; if(e) E([['rec','move','bat','bld'][e.col],'Thực thi lệnh']); }
    else if(st==='aB'){ E(['revolt','Nổi dậy']); E(['spread','Lan thiện cảm']); E(['end','Xong đầu lượt','end']); }
    else if(st==='aD'){ E(['end','Hết ban ngày','end']); }
    else if(st==='aE'){ if(F.ops>0){ E(['move','Hành quân']); E(['bat','Tấn công']); E(['rec','Tuyển quân']); E(['org','Tổ chức']); } E(['end','Kết thúc lượt','end']); }
    else if(st==='vB'){ if(!F.slipped) E(['slip','Lẻn đi (miễn phí)']); E(['ok','Sang ban ngày','end']); }
    else if(st==='vD'){ E(['mv','Di chuyển']); E(['bat','Tấn công']); E(['exp','Khám phá phế tích']); E(['aid','Giúp đỡ']); E(['quest','Làm nhiệm vụ']); E(['str','Bắn nỏ']); E(['rep','Sửa đồ']); if(F.char==='Thief'&&!F.steal) E(['steal','Trộm bài']); if(F.char==='Tinker'&&!F.labor) E(['labor','Làm thuê (nhặt bài)']); E(['end','Hết lượt','end']); }
    else if(st==='eD') E(['end','Xong chế tạo → thực thi lệnh','end']);
    return m; }
  const hasE=(S,seat,e)=>S.P[seat].eff.indexOf(e)>=0;
  function hint(S,ME,my,f){ if(S.phase==='over') return S.seats[S.winner].name+' thắng!';
    if(S.pend){ const p=S.pend; if(p.who!==ME) return 'Đang chờ <b>'+S.seats[p.who].name+'</b> quyết định…'; if(p.k==='amb') return 'Bạn bị tấn công! Có thể chơi Phục kích.'; if(p.k==='cnt') return 'Đối thủ phục kích. Phản đòn?'; return 'Bạn có hơn 5 lá: chạm 1 lá để bỏ.'; }
    if(!my) return 'Đang chờ <b>'+S.seats[RT.actor(S)].name+'</b>… ('+ph(S)+')';
    const st=S.st; return ({setupM:'Đặt 3 công trình đầu tiên: chọn loại rồi chạm khoảng trống ở Pháo đài hoặc kề Pháo đài.',setupE:'Chọn thủ lĩnh khởi đầu.',setupV:'Chọn nhân vật.',setupV2:'Chạm 1 khu rừng để đặt quân cờ.',bfx:'Đầu lượt: dùng hiệu ứng (nếu muốn) rồi bấm Tiếp tục.',
      eB:'Đặt 1–2 lá vào Sắc lệnh (tối đa 1 lá Chim). Chạm lá bài rồi chọn cột.',eL:'Hỗn loạn! Chọn thủ lĩnh mới.',aB:'Đầu lượt: Nổi dậy hoặc lan thiện cảm.',aD:'Ban ngày: chế tạo, Ủng hộ (đưa bài vào người ủng hộ), Huấn luyện sĩ quan.',vB:'Đầu lượt: có thể lẻn đi 1 bước miễn phí.'})[st]||('<b>Lượt của bạn</b> · '+ph(S)); }
  function render(S,ME,API){ api=API; window.__RTAPI=API; if(!root){ document.getElementById('tb-game').innerHTML='<div class="rt" id="rt"></div>'; root=$('#rt'); root.addEventListener('click',onClick); } root.classList.toggle('flat',flat());
    window.__RS=S; const my=S.phase==='play'&&((S.pend&&S.pend.who===ME)||(!S.pend&&RT.actor(S)===ME)), P=ME>=0?S.P[ME]:null, f=ME>=0?S.seats[ME].fac:-1, esc=API.esc;
    const key=S.turns+':'+S.turn+':'+S.st+':'+(S.pend?S.pend.k:''); if(key!==UI.lastKey){ UI.lastKey=key; UI.mode=null; UI.a=null; UI.cnt=null; UI.card=null; UI.aid=null; }
    if(S.fx&&S.fx.n!==lastFx){ lastFx=S.fx.n; try{ if(typeof SFX!=='undefined'){ if(S.fx.t==='battle') SFX.clack&&SFX.clack(3); } }catch(e){} }
    const hl=highlights(S,ME,my,f); let h=`<div class="rt-top"><div class="pls">${S.seats.map((p,i)=>`<div class="pl ${RT.actor(S)===i&&S.phase==='play'?'turn':''}" data-view="${i}">${A.fac(p.fac,22)}<b>${Table.API.chip(i,'s')}${esc(i===ME?'Bạn':p.name)}</b><span>${S.P[i].vp}</span><small>🂠${S.P[i].hand.length}</small></div>`).join('')}</div>
      <div class="lg"><span class="md">Vòng ${S.turns}</span>${esc(S.log[0]||'')}</div></div><div class="rt-main"><div class="mapw"><button class="m3" data-m3 title="Đổi 3D / phẳng">${flat()?'3D':'2D'}</button><div class="stage">${mapSVG(S,ME,hl,S.pend&&S.pend.bt)}</div></div><aside class="side">`;
    if(P){ h+=`<div class="pn me ${my?'turn':''}"><div class="hint">${hint(S,ME,my,f)}</div><h4>${A.fac(f,24)} ${RT.FNAME[f]}</h4>${board(S,ME,f)}${my?controls(S,ME,f):''}</div>`;
      h+=`<div class="pn"><h4>Bài của bạn</h4>${cardsRow(S,ME,P,UI.card)}${my?cardActs(S,ME,f):''}</div>`;
      if(P.effc.length) h+=`<div class="pn"><h4>Hiệu ứng đang có</h4>${P.effc.map(c=>`<div class="ef"><b>${c.nm}</b>: ${RT.EFN[c.e]}</div>`).join('')}</div>`;
      if(S.peek&&S.peek.seat===ME) h+=`<div class="pn"><h4>Bài ${esc(S.seats[S.peek.tg].name)} (chỉ bạn thấy)</h4>${S.peek.h.join(', ')||'trống'}</div>`; }
    h+=`<div class="pn log"><h4>Diễn biến</h4>${S.log.slice(0,10).map(x=>`<div>${esc(x)}</div>`).join('')}</div></aside></div>`;
    if(S.phase==='over'){ h+=`<div class="rt-res"><div class="rp"><h3>${esc(S.seats[S.winner].name)} (${RT.FNAME[S.seats[S.winner].fac]}) thắng!</h3>${S.seats.map((p,i)=>`<div>${A.fac(p.fac,20)} ${esc(p.name)}: <b>${S.P[i].vp}</b> điểm</div>`).join('')}<button class="rb2 end" data-again="1">Chơi lại</button></div></div>`; }
    if(UI.view!=null&&S.seats[UI.view]) h+=`<div class="rt-view" data-close="1"><div class="vp">${pub(S,UI.view)}<button class="rb2" data-close="1">Đóng</button></div></div>`;
    root.innerHTML=h; }
  function highlights(S,ME,my,f){ const hl={}; if(!my||f<0||S.pend) return hl; const m=UI.mode, st=S.st, F=S.F[f];
    const all=fn=>{ for(let i=0;i<12;i++) if(fn(i)) hl[i]='go'; };
    if(st==='setupM'&&UI.mode&&UI.mode.indexOf('set:')===0) all(i=>(i===S.keep||RT.adjC(i,S.keep))&&RT.open(S,i)>0);
    if(st==='setupV2') for(let i=12;i<19;i++) hl['f'+i]='go';
    if(m==='move'||m==='org'||m==='rec'&&st==='aE'){ if(m==='move'){ if(UI.a==null) all(i=>S.C[i].w[f]>0&&CL(i).some(b=>RT.canMove(S,f,i,b))); else { all(()=>false); CL(UI.a).forEach(b=>{ if(RT.canMove(S,f,UI.a,b)) hl[b]='go'; }); hl[UI.a]='sel'; } } else all(i=>S.C[i].w[2]>0&&!S.C[i].sy); }
    if(m==='rec'&&st==='aE') all(i=>S.C[i].b.some(x=>x[0]==='A'));
    if(m==='battle'||m==='bat'||m==='warren') all(i=>RT.canBattle(S,ME,i)&&RT.battleTargets(S,i,f).length);
    if(m&&m.indexOf('build:')===0) all(i=>RT.canBuildM(S,i,m[6]));
    if(m==='wood') all(i=>RT.cnt(S.C[i],'M:S')>0); if(m==='tax') all(i=>S.C[i].w[0]>0);
    if(m==='revolt') all(i=>RT.canRevolt(S,i)); if(m==='spread') all(i=>RT.canSpread(S,i));
    if(st==='eR'){ const e=F.q[F.qi]; if(e){ const o=RT.decOptions(S,e.col,e.card); o.forEach(x=>{ if(e.col===1){ if(UI.a==null) hl[x.a]='go'; else if(x.a===UI.a) hl[x.b]='go'; } else hl[x.c]='go'; }); if(UI.a!=null) hl[UI.a]='sel'; } }
    if(st==='vB'&&m==='slip'){ RT.vNear(F.loc).forEach(t=>{ hl[t<12?t:'f'+t]='go'; }); }
    if(st==='vD'){ if(m==='mv') RT.vNear(F.loc).forEach(t=>{ hl[t<12?t:'f'+t]='go'; }); }
    return hl; }
  const CL=i=>RT.CL[i].adj;
  function controls(S,ME,f){ const st=S.st, F=S.F[f]; let h='';
    if(S.pend){ const p=S.pend, bt=p.bt; const P=S.P[ME];
      if(p.k==='amb'||p.k==='cnt'){ const ai=P.hand.map((c,i)=>(c.k==='amb'&&RT.fits(c,RT.CL[bt.c].s)&&(p.k==='cnt'?bt.amb:true))?i:-1).filter(i=>i>=0); const sc=S.pend.k==='amb'&&S.P[bt.a].eff.indexOf('scout')>=0;
        h+=`<div class="trk">${__e(S.seats[bt.a].name)} tấn công ở khoảng ${bt.c+1}.</div><div class="row">`;
        if(!sc||p.k==='cnt') ai.forEach(i=>{ h+=`<button class="rb2" data-pend="${p.k}" data-i="${i}">Phục kích (${P.hand[i].nm})</button>`; });
        if(P.eff.indexOf('armor')>=0) h+=`<label class="ck"><input type="checkbox" id="ck-arm"> Dùng Giáp sắt</label>`; if(p.k==='amb'&&P.eff.indexOf('sapper')>=0) h+=`<label class="ck"><input type="checkbox" id="ck-sap"> Dùng Đặc công</label>`;
        h+=`<button class="rb2 end" data-pend="${p.k}" data-i="-1">Không phục kích</button></div>`; }
      return h; }
    if(st==='bfx'){ const P=S.P[ME]; ['royal','stand','bank'].forEach(e=>{ if(P.eff.indexOf(e)>=0&&!P.used[e]){ if(e==='royal') h+=`<button class="rb2" data-fx="royal">Sắc phong: +điểm</button>`; else S.seats.forEach((s,i)=>{ if(i!==ME) h+=`<button class="rb2" data-fx="${e}" data-tg="${i}">${e==='stand'?'Chặn đường':'Ngân hàng'}: ${RT.FSHORT[s.fac]}</button>`; }); } }); return h+`<button class="rb2 end" data-ok="1">Tiếp tục</button>`; }
    if(st==='setupM'){ h+='<div class="row">'; F.todo.forEach(b=>{ h+=`<button class="rb2 ${UI.mode==='set:'+b?'on':''}" data-mode="set:${b}">${({S:'Xưởng cưa',W:'Xưởng thợ',R:'Trại lính'})[b]}</button>`; }); return h+'</div>'; }
    if(st==='setupE'||st==='eL'){ h+='<div class="row">'; (st==='eL'?RT.bestL(S):['Builder','Charismatic','Commander','Despot']).forEach(l=>{ const D={Builder:'Thợ xây (Tuyển+Di chuyển)',Charismatic:'Lôi cuốn (Tuyển+Đánh; tuyển 2 lính)',Commander:'Chỉ huy (Di chuyển+Đánh; +1 sát thương khi tấn công)',Despot:'Bạo chúa (Di chuyển+Xây; +1 điểm khi phá công trình)'}[l]; h+=`<button class="rb2" data-lead="${l}">${D}</button>`; }); return h+'</div>'; }
    if(st==='setupV'){ return '<div class="row">'+[['Thief','Kẻ trộm (trộm bài)'],['Tinker','Thợ sửa (nhặt bài bỏ)'],['Ranger','Kiểm lâm (giảm 1 sát thương khi thủ)']].map(c=>`<button class="rb2" data-char="${c[0]}">${c[1]}</button>`).join('')+'</div>'; }
    if(st==='eB'){ h+=`<div class="trk">Đã thêm ${F.added}/2 lá. ${UI.card!=null?'Chọn cột cho lá đã chạm:':''}</div>`; if(UI.card!=null) h+='<div class="row">'+['Tuyển','Di chuyển','Chiến đấu','Xây'].map((n,c)=>`<button class="rb2" data-col="${c}">${n}</button>`).join('')+'</div>'; return h+`<button class="rb2 end" data-end="1">Xong Sắc lệnh</button>`; }
    const ms=modesFor(S,ME,f); h+='<div class="row">'+ms.map(([id,l,c])=>c==='end'?`<button class="rb2 end" data-end="1">${l}</button>`:btn(id,l)).join('')+'</div>';
    if(UI.cnt){ h+=`<div class="trk">Chuyển bao nhiêu lính?</div><div class="row">`; for(let n=1;n<=UI.cnt.max;n++) h+=`<button class="rb2" data-n="${n}">${n}</button>`; h+='</div>'; }
    if(UI.aid) h+=aidPanel(S,ME,f); if(UI.mode==='quest') h+=questPanel(S,f); if(UI.mode==='rep') h+='<div class="row">'+F.it.filter(x=>x.st==='d').map(x=>`<button class="rb2" data-rep="${x.id}">Sửa ${ico(x.n)}</button>`).join('')+'</div>';
    if(UI.mode==='steal'||UI.mode==='code') h+='<div class="row">'+S.seats.map((s,i)=>i!==ME&&(UI.mode==='code'||RT.has(S,F.loc,s.fac))?`<button class="rb2" data-tg="${i}">${esc2(s.name)}</button>`:'').join('')+'</div>';
    if(UI.mode==='labor') h+=`<button class="rb2" data-doit="labor">Nhặt 1 lá từ chồng bỏ</button>`;
    if(UI.mode==='exp') h+=`<button class="rb2" data-doit="exp">Khám phá ngay</button>`; if(UI.mode==='recruit') h+=`<button class="rb2" data-doit="recruit">Tuyển quân ở mọi trại lính</button>`;
    if(UI.mode==='aid'&&!UI.aid&&S.F[3].loc<12) h+='<div class="row">'+[0,1,2].filter(g=>S.seatOf[g]>=0&&RT.has(S,S.F[3].loc,g)&&S.F[3].rel[g]>=0).map(g=>`<button class="rb2" data-aidf="${g}">Giúp ${RT.FSHORT[g]}</button>`).join('')+'</div>';
    if(UI.mode==='str') h+='<div class="row">'+[0,1,2].filter(g=>S.seatOf[g]>=0&&S.F[3].loc<12&&RT.has(S,S.F[3].loc,g)).map(g=>`<button class="rb2" data-str="${g}">Bắn ${RT.FSHORT[g]}</button>`).join('')+'</div>';
    return h; }
  const esc2=s=>String(s).replace(/[<>&]/g,'');
  function aidPanel(S,ME,f){ const F=S.F[3], g=UI.aid, D=S.P[S.seatOf[g]], P=S.P[ME]; const loc=F.loc; const ci=P.hand.map((c,i)=>RT.fits(c,RT.CL[loc].s)?i:-1).filter(i=>i>=0);
    if(!ci.length) return '<div class="trk">Không có lá bài hợp chất khoảng này.</div>'; const its=F.it.filter(x=>x.st==='r');
    return `<div class="trk">Giúp ${RT.FSHORT[g]}: chọn lá bài đưa, đồ dùng để nộp, và đồ muốn lấy.</div><div class="row">${ci.map(i=>`<button class="rb2 ${UI.aidc===i?'on':''}" data-aidc="${i}">${A.SU[P.hand[i].s].e} ${P.hand[i].nm}</button>`).join('')}</div><div class="row">${its.map(x=>`<button class="rb2 ${UI.aidi===x.id?'on':''}" data-aidi="${x.id}">${ico(x.n)}</button>`).join('')}</div><div class="row">${Object.keys(D.items).filter(k=>D.items[k]>0).map(k=>`<button class="rb2 ${UI.aidt===k?'on':''}" data-aidt="${k}">Lấy ${ico(k)}</button>`).join('')}<button class="rb2 end" data-aidgo="1">Xác nhận giúp</button></div>`; }
  function questPanel(S,F){ const loc=F.loc; return '<div class="row">'+F.qv.map((q,qi)=>{ const ok=loc<12&&RT.CL[loc].s===q.s&&F.it.some(x=>x.st==='r'&&x.n===q.a)&&F.it.filter(x=>x.st==='r'&&x.n===q.b).length>(q.a===q.b?1:0); return `<button class="rb2" ${ok?'':'disabled'} data-qi="${qi}">${A.SU[q.s].e} ${q.nm} ${ico(q.a)}${ico(q.b)}</button>`+(ok?`<button class="rb2" data-qi="${qi}" data-draw="1">…hoặc rút 2 lá</button>`:''); }).join('')+'</div>'; }
  function cardActs(S,ME,f){ const i=UI.card; const P=S.P[ME]; if(i==null||!P.hand[i]) return ''; const c=P.hand[i], st=S.st; let h='<div class="row">';
    if(RT.canCraft(S,ME,i)&&['mD','eD','aD','vD'].indexOf(st)>=0) h+=`<button class="rb2" data-craft="${i}">Chế tạo</button>`;
    if(st==='mD'&&c.s==='b'&&c.k!=='dom') h+=`<button class="rb2" data-bird="${i}">Bỏ lá Chim: +1 hành động</button>`;
    if(st==='mD'&&UI.mode==='wood') h+=`<button class="rb2" data-woodc="${i}">Dùng lá này làm gỗ</button>`;
    if(st==='aD'){ h+=`<button class="rb2" data-mob="${i}">Đưa vào người ủng hộ</button><button class="rb2" data-train="${i}">Huấn luyện sĩ quan</button>`; }
    if(c.k==='dom'){ if(S.P[ME].vp>=10) h+=`<button class="rb2" data-dom="${i}">Kích hoạt Thống trị</button>`; }
    if(c.k==='dom'&&false) h+='';
    return h+'</div>'; }
  // ---- xử lý chạm ----
  function act(a){ UI.mode=a.t==='move'?UI.mode:UI.mode; const ok=api.act(a); UI.a=null; UI.cnt=null; return ok; }
  function onClick(e){ const S=window.__RS; if(!S||!api) return; const ME=api.me(); const my=S.phase==='play'&&((S.pend&&S.pend.who===ME)||(!S.pend&&RT.actor(S)===ME)); let el; const f=ME>=0?S.seats[ME].fac:-1;
    const re=()=>render(S,ME,api);
    if(e.target.closest('[data-m3]')){ try{ localStorage.setItem('rt-flat',flat()?'0':'1'); }catch(x){} root.classList.toggle('flat',flat()); e.target.closest('[data-m3]').textContent=flat()?'3D':'2D'; return; }
    if(e.target.closest('[data-again]')){ api.rematch(); return; }
    if(e.target.closest('[data-close]')&&(!e.target.closest('.vp')||e.target.closest('button'))){ UI.view=null; re(); return; }
    if((el=e.target.closest('[data-view]'))){ const i=+el.dataset.view; if(i!==ME){ UI.view=i; re(); } return; }
    if(!my) return; const F=S.F[f];
    if((el=e.target.closest('[data-pend]'))){ const k=el.dataset.pend, i=+el.dataset.i, arm=document.getElementById('ck-arm'), sap=document.getElementById('ck-sap'); api.act(k==='amb'?{t:'amb',i,arm:arm&&arm.checked?1:0,sap:sap&&sap.checked?1:0}:{t:'cnt',i,arm:arm&&arm.checked?1:0}); return; }
    if(S.pend){ if(S.pend.k==='disc'&&(el=e.target.closest('[data-hc]'))){ api.act({t:'disc',i:+el.dataset.hc}); } return; }
    if((el=e.target.closest('[data-ok]'))){ api.act({t:'ok'}); return; }
    if((el=e.target.closest('[data-fx]'))){ api.act({t:'fx',e:el.dataset.fx,tg:el.dataset.tg!=null?+el.dataset.tg:undefined}); return; }
    if((el=e.target.closest('[data-lead]'))){ api.act({t:'lead',l:el.dataset.lead}); return; }
    if((el=e.target.closest('[data-char]'))){ api.act({t:'char',ch:el.dataset.char}); return; }
    if((el=e.target.closest('[data-end]'))){ api.act({t:'end'}); return; }
    if((el=e.target.closest('[data-mode]'))){ const m=el.dataset.mode; UI.mode=UI.mode===m?null:m; UI.a=null; UI.cnt=null; UI.aid=null; if(m==='slip'&&S.st==='vB'){} re(); return; }
    if((el=e.target.closest('[data-n]'))){ const n=+el.dataset.n, c=UI.cnt; if(c){ api.act(c.t==='move'?{t:'move',a:c.a,b:c.b,n}:null); UI.cnt=null; UI.a=null; } return; }
    if((el=e.target.closest('[data-col]'))){ if(UI.card!=null){ api.act({t:'add',i:UI.card,col:+el.dataset.col}); UI.card=null; } return; }
    if((el=e.target.closest('[data-hc]'))){ const i=+el.dataset.hc; UI.card=UI.card===i?null:i; re(); return; }
    if((el=e.target.closest('[data-craft]'))){ api.act({t:'craft',i:+el.dataset.craft}); UI.card=null; return; }
    if((el=e.target.closest('[data-bird]'))){ api.act({t:'bird',i:+el.dataset.bird}); UI.card=null; return; }
    if((el=e.target.closest('[data-mob]'))){ api.act({t:'mob',i:+el.dataset.mob}); UI.card=null; return; }
    if((el=e.target.closest('[data-train]'))){ api.act({t:'train',i:+el.dataset.train}); UI.card=null; return; }
    if((el=e.target.closest('[data-dom]'))){ api.act({t:'dom',i:+el.dataset.dom}); UI.card=null; return; }
    if((el=e.target.closest('[data-woodc]'))){ UI.woodc=+el.dataset.woodc; api.toast('Giờ chạm khoảng trống có xưởng cưa'); return; }
    if((el=e.target.closest('[data-doit]'))){ const d=el.dataset.doit; api.act(d==='recruit'?{t:'recruit'}:{t:d}); UI.mode=null; return; }
    if((el=e.target.closest('[data-rep]'))){ api.act({t:'rep',it:+el.dataset.rep}); return; }
    if((el=e.target.closest('[data-tg]'))){ const m=UI.mode; api.act(m==='code'?{t:'code',tg:+el.dataset.tg}:{t:'steal',tg:+el.dataset.tg}); UI.mode=null; return; }
    if((el=e.target.closest('[data-str]'))){ api.act({t:'str',df:+el.dataset.str}); return; }
    if((el=e.target.closest('[data-aidf]'))){ UI.aid=+el.dataset.aidf; UI.aidc=null; UI.aidi=null; UI.aidt=null; re(); return; }
    if((el=e.target.closest('[data-aidc]'))){ UI.aidc=+el.dataset.aidc; re(); return; } if((el=e.target.closest('[data-aidi]'))){ UI.aidi=+el.dataset.aidi; re(); return; } if((el=e.target.closest('[data-aidt]'))){ UI.aidt=UI.aidt===el.dataset.aidt?null:el.dataset.aidt; re(); return; }
    if((el=e.target.closest('[data-aidgo]'))){ if(UI.aidc==null||UI.aidi==null){ api.toast('Chọn lá bài và đồ dùng trước'); return; } api.act({t:'aid',df:UI.aid,i:UI.aidc,it:UI.aidi,take:UI.aidt||null}); UI.aid=null; return; }
    if((el=e.target.closest('[data-qi]'))){ const q=F.qv[+el.dataset.qi]; const x=F.it.find(z=>z.st==='r'&&z.n===q.a), y=F.it.find(z=>z.st==='r'&&z.n===q.b&&z.id!==x.id); api.act({t:'quest',q:+el.dataset.qi,a:x.id,b:y.id,draw:el.dataset.draw?1:0}); return; }
    // --- chạm bản đồ ---
    let c=-1; if((el=e.target.closest('[data-c]'))) c=+el.dataset.c; else if((el=e.target.closest('[data-f]'))) c=+el.dataset.f; if(c<0) return; mapClick(S,ME,f,c,F); }
  function pickDf(S,f,c,cb){ const t=RT.battleTargets(S,c,f); if(t.length===1) return cb(t[0]); const m=t.map(g=>RT.FSHORT[g]+' (nhập '+g+')').join(' / '); const ans=window.prompt('Tấn công ai? '+t.map(g=>g+' = '+RT.FSHORT[g]).join(', '),t[0]); const g=+ans; if(t.indexOf(g)>=0) cb(g); }
  function mapClick(S,ME,f,c,F){ const st=S.st, m=UI.mode;
    if(st==='setupM'&&m&&m.indexOf('set:')===0){ api.act({t:'setup',c,b:m[4]}); return; }
    if(st==='setupV2'){ api.act({t:'pawn',f:c}); return; }
    if(st==='vB'&&m==='slip'){ api.act({t:'slip',to:c}); return; }
    if(st==='eR'){ const e=F.q[F.qi]; if(!e) return; const o=RT.decOptions(S,e.col,e.card);
      if(e.col===0){ api.act({t:'rec',c}); } else if(e.col===3){ api.act({t:'bld',c}); } else if(e.col===2){ pickDf(S,f,c,df=>api.act({t:'bat',c,df})); }
      else { if(UI.a==null){ if(o.some(x=>x.a===c)){ UI.a=c; render(S,ME,api); } } else if(c===UI.a){ UI.a=null; render(S,ME,api); } else if(o.some(x=>x.a===UI.a&&x.b===c)){ const mx=S.C[UI.a].w[1]; if(mx>1){ UI.cnt={t:'move',a:UI.a,b:c,max:mx}; render(S,ME,api); } else { api.act({t:'move',a:UI.a,b:c,n:1}); UI.a=null; } } } return; }
    if(m==='move'){ if(UI.a==null){ if(S.C[c]&&S.C[c].w[f]>0){ UI.a=c; render(S,ME,api); } } else if(c===UI.a){ UI.a=null; render(S,ME,api); } else { const mx=S.C[UI.a].w[f]; if(!RT.canMove(S,f,UI.a,c)){ api.toast('Không đi được: cần cai trị khoảng đi hoặc khoảng đến'); return; } if(mx>1){ UI.cnt={t:'move',a:UI.a,b:c,max:mx}; render(S,ME,api); } else { api.act({t:'move',a:UI.a,b:c,n:1}); UI.a=null; } } return; }
    if(m==='battle'||m==='bat'||m==='warren'){ if(f===3){ pickDf(S,3,c,df=>api.act({t:'bat',df})); return; } pickDf(S,f,c,df=>{ const br=S.P[ME].eff.indexOf('brutal')>=0&&window.confirm('Dùng Chiến thuật tàn bạo (+1 sát thương, đối thủ được 1 điểm)?'); api.act(f===0?{t:m==='warren'?'warren':'battle',c,df,br:br?1:0}:{t:'bat',c,df}); }); return; }
    if(m&&m.indexOf('build:')===0){ api.act({t:'build',c,b:m[6]}); return; }
    if(m==='wood'){ const i=UI.woodc!=null?UI.woodc:S.P[ME].hand.findIndex(x=>RT.fits(x,RT.CL[c].s)); if(i<0){ api.toast('Không có lá bài hợp chất khoảng này'); return; } api.act({t:'wood',c,i}); UI.woodc=null; return; }
    if(m==='tax'){ api.act({t:'tax',c}); return; }
    if(m==='revolt'){ api.act({t:'revolt',c}); return; } if(m==='spread'){ api.act({t:'spread',c}); return; }
    if(m==='org'){ api.act({t:'org',c}); return; } if(m==='rec'&&st==='aE'){ api.act({t:'rec',c}); return; }
    if(m==='mv'){ api.act({t:'mv',to:c}); return; } }
  return {render,tickView(){}};
})();
