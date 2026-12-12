/* ===================== GIAO DIỆN MẬU BINH ===================== */
const MBHUI=(()=>{
  let root=null, ord=null, ordKey='', pick=-1, lastOver=false, lastDone='';
  const ROWS=[[10,13,'Chi cuối',2],[5,10,'Chi giữa',1],[0,5,'Chi đầu',0]];
  const sgn=x=>(x>0?'+':x<0?'−':'')+Math.abs(x);
  function rowsHTML(a, small, res, i){ const v=MBH.vals(a);
    return `<div class="mb-rows ${small?'sm':''}">${ROWS.map(([s,e,lb,k])=>`<div class="mb-row"><div class="cs">${a.slice(s,e).map((c,j)=>Cards.face(c,'',j)).join('')}</div>${small?`<span class="nm">${MBH.CAT[MBH.cat(v[k])]}${res?` <b class="${res.chi[i][k]>0?'up':res.chi[i][k]<0?'dn':''}">${sgn(res.chi[i][k])}</b>`:''}</span>`:''}</div>`).join('')}</div>`; }
  function render(S,ME,api){
    BV.css(); Oval.use('binh');
    if(!root){ document.getElementById('tb-game').innerHTML='<div class="ov-stage bv mbh" id="mbh"></div>'; root=document.getElementById('mbh'); root.addEventListener('click',onClick); }
    const n=S.seats.length, t=api.now(), me=Math.max(0,ME), res=S.res;
    if (ME>=0){ const k=S.round+'|'+S.hands[ME].join(); if (k!==ordKey){ ordKey=k; ord=MBH.arrange(S.hands[ME]); pick=-1; } }
    const left=Math.max(0,Math.ceil((MBH_MS-(t-S.phaseAt))/1000));
    let h='<div class="ov-tbl">';
    S.seats.forEach((p,i)=>{ const P=Oval.pos(n,(i-me+n)%n), top=P.y<50, mine=i===ME;
      const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2:(S.scores[i]>=0?'+':'')+S.scores[i]+' điểm', l3:res?'Ván này '+sgn(res.pts[i]):(S.done[i]?'Đã xếp xong':'Đang xếp bài…'), turn:!S.over&&!S.done[i]});
      let body='', tag='';
      if (res){ if(!mine||ME<0) body=rowsHTML(S.arr[i],true,res,i); tag=res.bad[i]?'<div class="ov-tag lose">Binh lủng</div>':res.sap[i].length?`<div class="ov-tag win">Sập ${res.sap[i].length} nhà</div>`:`<div class="ov-tag ${res.pts[i]>0?'win':res.pts[i]<0?'lose':'info'}">${sgn(res.pts[i])} chi</div>`; }
      else { if(!mine) body=`<div class="fan">${BV.backs(13)}</div>`; tag=S.done[i]?'<div class="ov-tag win">Xong</div>':''; }
      h+=`<div class="ov-seat bv-seat mb-seat ${top?'top':'bot'} ${mine?'me':''}" style="left:${P.x}%;top:${P.y}%">${top?pl+tag+body:body+tag+pl}</div>`; });
    h+=`<div class="ov-mid"><div class="ov-st">${S.over?api.esc(S.note):`Xếp bài — còn <b data-cd="${MBH_MS}">${left}</b> giây`}</div><div class="ov-pot">VÁN ${S.round}</div></div></div>`;
    if (ME>=0){
      if (S.over){ h+=`<div class="bv-mine ov-ctrl"><div class="bv-hint">Bài của bạn · ván này <b>${sgn(res.pts[ME])}</b> chi${res.bad[ME]?' · <span class="no">Binh lủng</span>':''}</div>${rowsHTML(S.arr[ME],true,res,ME)}</div>`; }
      else if (S.done[ME]){ h+=`<div class="bv-mine ov-ctrl"><div class="bv-hint">Bạn đã xếp xong — chờ mọi người…</div>${rowsHTML(S.arr[ME],true)}</div>`; }
      else { const v=MBH.vals(ord), ok=MBH.valid(ord);
        h+=`<div class="bv-mine ov-ctrl turn"><div class="bv-hint">${ok?'Chạm 2 lá để đổi chỗ. Chi đầu ≥ chi giữa ≥ chi cuối.':'<span class="no">Binh lủng! Chi dưới phải mạnh hơn hoặc bằng chi trên — hãy xếp lại.</span>'}</div>
          <div class="mb-edit">${ROWS.map(([s,e,lb,k])=>`<div class="mb-row"><span class="lb">${lb}<br><b>${MBH.CAT[MBH.cat(v[k])]}</b></span><div class="cs">${ord.slice(s,e).map((c,j)=>Cards.face(c,(s+j===pick?'sel':''),j).replace('data-c=','data-p="'+(s+j)+'" data-c=')).join('')}</div></div>`).join('')}</div>
          <div class="bv-acts"><button class="tbtn" data-a="auto">Tự xếp</button><button class="tbtn" data-a="sort">Xếp theo số</button><button class="tbtn pri" data-a="ok">Xong</button></div></div>`; }
    } else h+='<div class="bv-mine ov-ctrl"><div class="bv-hint">Bạn đang xem ván này.</div></div>';
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Điểm', rowsTitle:'Ván '+S.round, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), (S.scores[i]>=0?'+':'')+S.scores[i], i===ME]).sort((x,y)=>parseInt(y[1])-parseInt(x[1])), log:S.log});
    const dk=S.round+S.done.join(); if (dk!==lastDone){ lastDone=dk; SFX.flip(); }
    if (S.over && !lastOver){ lastOver=true; SFX.clack(3); setTimeout(()=>endModal(S,ME,api),2600); if(ME>=0&&res.pts[ME]>0){ SFX.fanfare(); if(S.winner===ME) FX.rain(4); } else SFX.chime(); }
    if (!S.over) lastOver=false;
  }
  function endModal(S,ME,api){ if(!S.over||!S.res) return; const r=S.res, o=S.seats.map((_,i)=>i).sort((a,b)=>r.pts[b]-r.pts[a]);
    api.modal(ME>=0?(r.pts[ME]>0?'Bạn thắng '+r.pts[ME]+' chi!':r.pts[ME]<0?'Bạn thua '+(-r.pts[ME])+' chi':'Bạn hòa ván này'):api.esc(S.note), `<table class="rt"><tr><th>Người chơi</th><th>Chi đầu</th><th>Chi giữa</th><th>Chi cuối</th><th>Ván này</th><th>Tổng</th></tr>${o.map(i=>`<tr class="${i===S.winner?'w':''}"><td>${api.avatar(S.seats[i].name,i)} ${api.esc(S.seats[i].name)}${r.bad[i]?' <small>(lủng)</small>':''}</td>${[0,1,2].map(k=>`<td>${r.names[i][k]}<br><small>${sgn(r.chi[i][k])}</small></td>`).join('')}<td><b>${sgn(r.pts[i])}</b></td><td>${S.scores[i]}</td></tr>`).join('')}</table><p style="font-size:13.5px;color:#555268">Thắng cả 3 chi của một người (sập hầm) được nhân đôi. Tứ quý, thùng phá sảnh, cù lũ chi giữa, sám chi cuối được thưởng thêm chi.</p>`,
      [{t:api.mode()==='client'?'Chờ ván mới':'Chơi ván tiếp', pri:1, f:()=>api.rematch()},{t:'Xem bàn'}]); }
  function tickView(S,ME,api){ if(!root||S.over) return; const cd=root.querySelector('[data-cd]'); if(cd){ const l=Math.max(0,Math.ceil((MBH_MS-(api.now()-S.phaseAt))/1000)); cd.textContent=l; if(l<=10&&l>0&&l!==tickView.l&&ME>=0&&!S.done[ME]){ tickView.l=l; SFX.tick(l%2,true); } } }
  function onClick(e){ const api=Table.API, S=window.__S; if(!S||S.over) return; const ME=api.me(); if(ME<0||S.done[ME]) return;
    const c=e.target.closest('.mb-edit .pc'); if(c){ const p=+c.dataset.p; if(pick<0) pick=p; else { if(p!==pick){ [ord[p],ord[pick]]=[ord[pick],ord[p]]; SFX.flip(); } pick=-1; } SFX.pop(); render(S,ME,api); return; }
    const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a; SFX.pop();
    if(a==='auto'){ ord=MBH.arrange(S.hands[ME]); pick=-1; render(S,ME,api); }
    else if(a==='sort'){ ord=S.hands[ME].slice().sort((x,y)=>(y>>2)-(x>>2)||y-x); pick=-1; render(S,ME,api); }
    else if(a==='ok'){ if(!MBH.valid(ord)){ api.modal('Bài đang binh lủng','<p>Chi đầu phải mạnh hơn hoặc bằng chi giữa, chi giữa phải mạnh hơn hoặc bằng chi cuối. Nếu vẫn chốt, bạn sẽ thua cả 3 chi với mọi người.</p>',[{t:'Xếp lại',pri:1},{t:'Tự xếp giúp tôi',f:()=>{ ord=MBH.arrange(S.hands[ME]); render(window.__S,ME,api); }},{t:'Vẫn chốt',f:()=>api.act({t:'set',a:ord.slice()})}]); return; } api.act({t:'set',a:MBH.tidy(ord)}); } }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
