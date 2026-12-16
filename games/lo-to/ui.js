/* ===================== GIAO DIỆN LÔ TÔ ===================== */
const LTUI=(()=>{
  let root=null, lastSeq=-1, lastOver=false, auto=true, voice=false, showAll=false, autoT=null;
  const HO=['Con số gì đây, con số gì ra…','Cờ ra con mấy, con mấy gì ra…','Lẳng lặng mà nghe, tôi kêu con số…','Số gì đây, số gì đây…','Mời bà con dò cho kỹ nha…'];
  const COLS=['#e5484d','#f2913d','#f2b233','#2faa5f','#17a2b8','#2f7de1','#7c5cff','#d6409f','#8d6e63'];
  const ball=(v,cls)=>`<span class="lt-ball ${cls||''}" style="--c:${COLS[Math.min(8,Math.floor(v/10))]}">${v}</span>`;
  function say(v){ try{ if(!voice||!window.speechSynthesis) return; const u=new SpeechSynthesisUtterance('Số '+v); u.lang='vi-VN'; u.rate=1; speechSynthesis.speak(u); }catch(e){} }
  function ticketHTML(S,i,big){ const mk=S.marks[i], dr=S.drawn;
    return `<div class="lt-tk ${big?'big':''}">${S.tickets[i].map((r,ri)=>`<div class="lt-r ${S.over&&S.winner===i&&S.winRow===ri?'win':''}">${r.map(v=>v?`<button class="lt-n ${mk.includes(v)?'on':''} ${big&&dr.includes(v)&&!mk.includes(v)?'due':''}" ${big?`data-n="${v}"`:'disabled'}>${v}</button>`:'<span class="lt-n x"></span>').join('')}</div>`).join('')}</div>`; }
  function render(S,ME,api){
    BV.css(); Oval.use('loto');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage lt" id="lt"></div>'; root=document.getElementById('lt'); root.addEventListener('click',onClick); }
    const cur=S.drawn[S.drawn.length-1], t=api.now(), fresh=S.last&&S.last.seq!==lastSeq&&S.seq!==lastSeq;
    const left=S.over||!S.bag.length?0:Math.max(0,Math.ceil((LT_GAP-(t-S.drawAt))/1000));
    let h=`<div class="lt-top"><div class="lt-cur">${cur?ball(cur,'xl '+(S.last&&S.last.k==='draw'&&S.last.seq!==lastSeq?'pop':'')):'<span class="lt-ball xl q">?</span>'}<div class="lt-say">${S.over?api.esc(S.note):cur?HO[S.drawn.length%HO.length]+' <b>số '+cur+'</b>':'Sắp gọi số đầu tiên…'}<small>Đã gọi ${S.drawn.length}/90${left?` · số tiếp theo sau <b data-cd>${left}</b>s`:''}</small></div></div>
      <div class="lt-hist">${S.drawn.slice(-9,-1).reverse().map(v=>ball(v)).join('')}<button class="tbtn sm" data-a="all">${showAll?'Ẩn bảng số':'Xem các số đã gọi'}</button></div>
      ${showAll?`<div class="lt-all">${Array.from({length:90},(_,k)=>k+1).map(v=>`<i class="${S.drawn.includes(v)?'on':''}">${v}</i>`).join('')}</div>`:''}</div>`;
    h+=`<div class="lt-others">${S.seats.map((p,i)=>i===ME?'':`<div class="lt-o ${S.over&&S.winner===i?'win':''}"><div class="hd">${api.avatar(p.name,i)}<b>${api.esc(p.name)}</b><span>${LT.need(S,i)===1&&!S.over?'<em>Đang chờ!</em>':'còn '+LT.need(S,i)+' số'}</span></div>${ticketHTML(S,i,false)}</div>`).join('')}</div>`;
    if (ME>=0){ const pend=LT.pending(S,ME).length, full=LT.fullRow(S,ME)>=0;
      h+=`<div class="ov-ctrl lt-me"><div class="bv-hint">${S.over?(S.winner===ME?'<span class="ok">Bạn đã KINH!</span>':'Ván đã xong'):full?'<span class="ok">Đủ một hàng rồi — bấm KINH ngay!</span>':pend?'Có '+pend+' số chưa dò — chạm vào số đang nháy':'Vé của bạn — đủ 5 số trên một hàng thì hô KINH'}</div>${ticketHTML(S,ME,true)}
        <div class="bv-acts"><button class="tbtn ${auto?'pri':''}" data-a="auto">Tự dò số: ${auto?'Bật':'Tắt'}</button><button class="tbtn ${voice?'pri':''}" data-a="voice">Đọc số: ${voice?'Bật':'Tắt'}</button><button class="tbtn gold lt-kinh ${full?'go':''}" data-a="kinh" ${S.over?'disabled':''}>KINH!</button></div></div>`;
    } else h+='<div class="ov-ctrl lt-me"><div class="bv-hint">Bạn đang xem ván này.</div></div>';
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Còn thiếu', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), LT.need(S,i)+' số', i===ME]).sort((a,b)=>parseInt(a[1])-parseInt(b[1])), log:S.log});
    if (S.last && S.last.seq!==lastSeq){ lastSeq=S.last.seq; if(S.last.k==='draw'){ SFX.ding&&SFX.ding(); say(S.last.v); } else if(S.last.k==='miss'){ SFX.error&&SFX.error(); api.toast(api.esc(S.seats[S.last.seat].name)+' hô kinh hụt!'); } }
    clearTimeout(autoT); if (ME>=0&&auto&&!S.over){ const p=LT.pending(S,ME); if(p.length) autoT=setTimeout(()=>api.act({t:'mark',n:p[0]}),450); }
    if (S.over && !lastOver){ lastOver=true; setTimeout(()=>api.modal(S.winner<0?'Ván hòa':S.winner===ME?'KINH! Bạn thắng!':api.esc(S.seats[S.winner].name)+' KINH!',`<p>${api.esc(S.note)}</p><table class="rt"><tr><th>Người chơi</th><th>Còn thiếu</th><th>Số ván thắng</th></tr>${S.seats.map((p,i)=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(p.name,i)} ${api.esc(p.name)}</td><td>${i===S.winner?'Kinh':LT.need(S,i)+' số'}</td><td>${S.scores[i]}</td></tr>`).join('')}</table>`,[{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp',pri:1,f:()=>api.rematch()},{t:'Xem bàn'}]),1200); if(S.winner===ME){ SFX.fanfare(); FX.rain(5); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function tickView(S,ME,api){ if(!root||S.over) return; const e=root.querySelector('[data-cd]'); if(e) e.textContent=Math.max(0,Math.ceil((LT_GAP-(api.now()-S.drawAt))/1000)); }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S) return; const ME=api.me();
    const b=e.target.closest('[data-a]'); if(b){ const a=b.dataset.a; SFX.pop();
      if(a==='all'){ showAll=!showAll; render(S,ME,api); } else if(a==='auto'){ auto=!auto; render(S,ME,api); } else if(a==='voice'){ voice=!voice; if(voice) say(S.drawn[S.drawn.length-1]||0); render(S,ME,api); }
      else if(a==='kinh'&&!S.over&&ME>=0){ if(LT.fullRow(S,ME)<0&&!LT.pending(S,ME).length){ api.toast('Chưa đủ 5 số trên hàng nào đâu!'); } api.act({t:'kinh'}); } return; }
    const nEl=e.target.closest('[data-n]'); if(nEl&&ME>=0&&!S.over){ const v=+nEl.dataset.n; if(S.marks[ME].includes(v)) return; if(!S.drawn.includes(v)){ api.toast('Số '+v+' chưa được gọi'); return; } api.act({t:'mark',n:v}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
