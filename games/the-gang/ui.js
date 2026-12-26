/* ===================== BĂNG CƯỚP — GIAO DIỆN ===================== */
const TGUI=(()=>{
  let root=null, last='', shownBoard=0, resStart={}, lastRound=-1, introSeen={};
  const sel={seat:'',tgt:'',rank:'12',grank:'12',gcat:'1'};   /* giữ lựa chọn trong các ô chọn khi bàn vẽ lại */
  const $=s=>document.querySelector(s);
  const STEP=['Trước Flop','Flop','Turn','River'];

  function seatHtml(S,i,ME,api,reveal){
    const p=S.seats[i], mine=i===ME, open=mine||reveal, r=S.round, res=S.res, blk=TG.has(S,'ch',8)&&!res;
    const held=S.pick[r][i], rd=S.ready[i], pk=S.peek&&S.peek.to===ME&&S.peek.from===i&&!mine;
    const cards=S.hands[i].map((c,k)=>open||(pk&&c===S.peek.card)?TGArt.card(c,pk&&!open?'peek':'',`style="--i:${k}"`):TGArt.back('')).join('');
    let hist='';
    for(let q=0;q<4;q++){
      const v=S.pick[q][i], bad=res&&q===3&&res.bad.includes(i), skip=!S.seq.includes(q);
      if(skip) hist+=`<span class="hc skip" title="${STEP[q]}: bỏ qua">–</span>`;
      else if(blk && q<r) hist+=`<span class="hc gone" title="Mất điện: chip ${STEP[q]} đã bỏ">✕</span>`;
      else if(q<=r && v) hist+=`<span class="hc ${q===r&&!res?'cur':''} ${res&&q===3?(bad?'bad':'ok'):''}">${TGArt.chip(q,v,TG.isDark(S,q,v)?'dark':'')}</span>`;
      else hist+=`<span class="hc empty ${q===r&&!res?'cur':''}" title="${STEP[q]}"><i style="--c:${TGArt.CH[q].b}"></i></span>`;
    }
    const st = res||S.phase==='guess' ? '' : (!held?'<span class="tgst wait">Chưa có chip</span>':rd?'<span class="tgst ok">✔ Đã chốt</span>':'<span class="tgst think">Đang cân nhắc…</span>');
    const nm = S.hands[i] && open && !res ? `<div class="hn">${TG.name(S.hands[i],TG.boardAt(S,r))}</div>` : '';
    const tags=(S.muscle===i?'<span class="tgtag">💪 Cơ bắp</span>':'')+(S.gq&&S.gq.top===i&&!res?'<span class="tgtag">🎯 Đang bị đoán</span>':'');
    const prev = mine&&S.prevHands&&!res ? `<div class="tgprev">Trước khi trộn: ${S.prevHands[i].map(c=>TGArt.card(c,'mini')).join('')}</div>` : '';
    const P=Oval.pos(S.n,(i-Math.max(0,ME)+S.n)%S.n), top=P.y<50;
    const l2 = held ? 'Giữ chip '+held : 'Chưa có chip';
    const l3 = res||S.phase==='guess' ? (S.hands[i]&&open?TG.name(S.hands[i],TG.boardAt(S,r)):'') : (!held?'Chưa chọn':rd?'✔ Đã chốt':'Đang cân nhắc…');
    const pl=Oval.plate({av:api.avatar(p.name,i), name:p.name, me:mine, bot:p.bot, l2, l3, turn:mine&&!rd&&!res, cls:rd&&!res?'rd':''});
    const body=`<div class="tgcards">${cards}</div>${nm}${tags}${prev}<div class="tghist">${hist}</div>`;
    return `<div class="ov-seat tgseat ${top?'top':'bot'} ${mine?'me':''} ${rd&&!res?'rd':''}" style="left:${P.x}%;top:${P.y}%;--sc:${p.color||'#888'}">${top?pl+body:body+pl}</div>`;
  }

  /* các lá đang có hiệu lực */
  function actHtml(S){ const L=S.act.ch.map(id=>['ch',id,TG.CH[id]]).concat(S.act.sp?[['sp',S.act.sp,TG.SP[S.act.sp]]]:[]);
    if(!L.length) return '';
    return `<div class="tgact"><div class="fh">${S.mode==='basic'?'':'Chế độ '+TG.MODES[S.mode]+' · '}Lá đang có hiệu lực ở phi vụ này${S.perm?' (lá '+TG.CH[S.perm].n+' giữ suốt ván)':''}</div><div class="acts">${L.map(([k,id,o])=>`<div class="act ${k}">${TGArt.rule(k,id,o.n)}<div><b>${o.n}</b><p>${o.d}</p></div></div>`).join('')}</div></div>`; }

  /* bảng điều khiển lá Chuyên gia */
  function spHtml(S,ME,api){ const id=S.act.sp; if(!id&&!S.pre) return ''; const esc=api.esc, nm=i=>esc(S.seats[i].name), o=TG.SP[id]||{};
    let h='';
    const myHand=(act)=>`<div class="hpick">${S.hands[ME].map((c,k)=>`<button class="hpb" data-hi="${k}" data-ha="${act}">${TGArt.card(c,'')}</button>`).join('')}</div>`;
    if(S.pre&&S.pre.k==='con'){ const d=S.pre.done; h+=`<p>Xem kỹ và <b>nhớ lá tẩy của bạn</b>. Khi cả băng bấm xong, toàn bộ lá tẩy sẽ được gom lại, xáo và chia lại. Đã xong: <b>${d.filter(Boolean).length}/${S.n}</b>.</p>`+(ME>=0&&!d[ME]?'<button class="tbtn gold" data-a="look">Đã nhớ bài, trộn đi</button>':'<i>Chờ cả băng…</i>'); }
    else if(S.pre&&S.pre.k==='coord'){ const d=S.pre.sel; h+=`<p>Mỗi người chọn <b>1 lá tẩy</b> để chuyển cho người bên trái. Cả băng chọn xong thì chuyển cùng lúc. Đã chọn: <b>${d.filter(x=>x>=0).length}/${S.n}</b>.</p>`+(ME>=0&&d[ME]<0?`Chuyển lá nào cho <b>${nm((ME+1)%S.n)}</b>? ${myHand('pass')}`:'<i>Chờ cả băng…</i>'); }
    else if(o.g){
      if(S.pend){ const p=S.pend;
        if(p.seat===ME) h+=p.k==='inf'?`<p>Chọn 1 lá tẩy để bí mật cho <b>${nm(p.tgt)}</b> xem:</p>${myHand('show')}`:`<p>Chọn 1 lá để <b>úp bỏ</b> (có thể bỏ lá vừa nhận):</p>${myHand('discard')}`;
        else h+=`<p><i>Chờ ${nm(p.seat)} ${p.k==='inf'?'chọn lá cho '+nm(p.tgt)+' xem':'chọn lá úp bỏ'}…</i></p>`; }
      else if(S.prop){ const p=S.prop, ok=p.ok.filter(Boolean).length;
        h+=`<p><b>${nm(p.by)}</b> đề xuất: <b>${esc(TG.propTxt(S,p))}</b>. Đã đồng ý <b>${ok}/${S.n}</b>${p.ok.map((x,i)=>x?'':' · chờ '+nm(i)).join('')}.</p>`;
        if(ME>=0) h+=`<div class="cbt">${!p.ok[ME]?'<button class="tbtn gold" data-a="agree">✔ Đồng ý</button>':''}<button class="tbtn" data-a="veto">✖ Không đồng ý</button></div>`; }
      else if(!S.spUsed){
        if(ME>=0&&S.phase==='play'){ const opts=(v,ex)=>S.seats.map((_,i)=>i===ex?'':`<option value="${i}" ${String(i)===String(v)?'selected':''}>${nm(i)}${i===ME?' (bạn)':''}</option>`).join('');
          const ps=sel.seat===''?ME:+sel.seat, pt=sel.tgt===''||+sel.tgt===ps?(ps+1)%S.n:+sel.tgt;
          h+=`<p>Bàn với cả băng (qua chat hoặc nói chuyện) rồi đề xuất. Mọi người đồng ý thì lá có hiệu lực, chỉ dùng được 1 lần trong phi vụ này.</p><div class="spf"><label>Ai dùng <select data-s="seat">${opts(ps,-1)}</select></label>`
            +(id===1?`<label>Cho ai xem <select data-s="tgt">${opts(pt,ps)}</select></label>`:'')
            +(id===4?`<label>Hạng lá <select data-s="rank">${TG.RL.map((x,k)=>`<option value="${k}" ${String(k)===sel.rank?'selected':''}>${x}</option>`).join('')}</select></label>`:'')
            +`<button class="tbtn gold" data-a="prop">Đề xuất dùng</button></div>`; }
        else h+='<p><i>Chưa ai đề xuất dùng lá này.</i></p>'; }
    }
    if(S.peek&&S.peek.to===ME) h+=`<p class="spk">🔍 ${nm(S.peek.from)} đã cho bạn xem lá <b>${TG.cardTxt(S.peek.card)}</b>. Đừng nói cho ai biết!</p>`;
    else if(S.peek) h+=`<p><i>${nm(S.peek.from)} đã bí mật cho ${nm(S.peek.to)} xem 1 lá.</i></p>`;
    if(S.ann.length) h+=`<ul class="ann">${S.ann.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`;
    if(!h) return '';
    return `<div class="tgsp">${id?`<div class="spt">${TGArt.rule('sp',id,o.n,'sm')}<div><div class="fh">Chuyên gia: ${o.n}</div><small>${o.d}</small></div></div>`:''}<div class="spb">${h}</div></div>`; }

  /* bước đoán bài (Quét võng mạc / Quét vân tay) */
  function guessHtml(S,ME,api){ const g=S.gq, esc=api.esc, top=esc(S.seats[g.top].name);
    const what=[g.r?'1 hạng lá có trong lá tẩy':'',g.f?'bộ bài cuối cùng':''].filter(Boolean).join(' và ');
    let h=`<div class="tgguess"><div class="fh">${g.r?'👁 Quét võng mạc':''}${g.r&&g.f?' + ':''}${g.f?'☝ Quét vân tay':''}</div><p>Trước khi lật bài, cả băng (trừ <b>${top}</b>, người cầm chip đỏ ${S.n}) phải đoán đúng <b>${what}</b> của ${top}. Đoán sai thì phi vụ thất bại dù chip xếp đúng.</p>`;
    if(ME===g.top) h+='<p class="spk">Cả băng đang đoán bài của bạn. Bạn không được tham gia bàn bạc hay gợi ý.</p>';
    else if(ME>=0) h+=`<div class="spf">${g.r?`<label>${top} có lá <select data-s="grank">${TG.RL.map((x,k)=>`<option value="${k}" ${String(k)===sel.grank?'selected':''}>${x}</option>`).join('')}</select></label>`:''}${g.f?`<label>Bộ bài của ${top} <select data-s="gcat">${TG.CAT.map((x,k)=>`<option value="${k}" ${String(k)===sel.gcat?'selected':''}>${x}</option>`).join('')}</select></label>`:''}<button class="tbtn gold" data-a="guess">Nộp câu trả lời của cả băng</button></div><small>Bàn với cả băng qua chat rồi một người bấm nộp.</small>`;
    return h+'</div>'; }

  const nextBtn=over=>over?'<button class="tbtn gold" data-a="again">Chơi lại từ đầu</button>':'<button class="tbtn gold" data-a="next">Phi vụ tiếp theo ›</button>';
  /* điện thoại cầm dọc: lật bài xong thì nút đi tiếp hiện vào chỗ bốn bước (đã xong hết) ở hàng trên cùng, khỏi phải cuộn xuống đáy */
  function topNext(S){ if(!S.res) return ''; if(!resStart[S.gid]) resStart[S.gid]=Date.now(); return `<div class="ract rtop">${nextBtn(S.phase==='over')}</div>`; }
  const topDelay=S=>S.res?`style="--rd:${((S.res.order.length+2)*0.9-(Date.now()-resStart[S.gid])/1000).toFixed(2)}s"`:'';
  function resultHtml(S,ME,api){
    const R=S.res, over=S.phase==='over', win=S.vault>=TG.NEED, now=Date.now(); if(!resStart[S.gid]) resStart[S.gid]=now; const el=(now-resStart[S.gid])/1000;
    const dl=k=>`style="animation-delay:${(k*0.9-el).toFixed(2)}s"`;
    const strip=R.order.map((i,k)=>{ const prev=k?R.order[k-1]:-1, wrong=prev>=0&&TG.cmp(S,R.vals,i,prev)<0;
      return `<div class="rs ${R.bad.includes(i)?'bad':''} ${wrong?'wrong':''}" ${dl(k+1)}><div class="rc">${TGArt.chip(3,S.pick[3][i])}</div><b>${api.esc(S.seats[i].name)}</b><div class="rh">${S.hands[i].map(c=>TGArt.card(c,'mini')).join('')}</div><small>${R.names[i]}</small></div>`; }).join('<span class="rarr">›</span>');
    const k=R.order.length+1, G=R.guess;
    const gl=G?`<p class="rg ${G.ok?'ok':'bad'}" ${dl(k)}>${G.rank!=null?`Đoán ${api.esc(S.seats[G.top].name)} có lá <b>${TG.RL[G.rank]}</b>: ${G.rok?'✔ đúng':'✖ sai'}. `:''}${G.cat!=null?`Đoán bộ <b>${TG.CAT[G.cat]}</b>: ${G.fok?'✔ đúng':'✖ sai (thật ra là '+TG.CAT[G.real]+')'}.`:''}</p>`:'';
    const why=R.pass?'Cả băng xếp đúng thứ tự.':!R.orderOk?'Thứ tự đúng (yếu → mạnh): '+R.truth.map(i=>api.esc(S.seats[i].name)+' ('+R.names[i]+')').join(' › '):'Chip xếp đúng nhưng cả băng đoán sai bài.';
    return `<div class="tgres ${R.pass?'win':'lose'}"><div class="rhd2">Lật bài từ chip <b>1</b> đến chip <b>${S.n}</b>, mỗi bài phải <b>mạnh hơn hoặc bằng</b> bài trước</div>
      <div class="rstrip">${strip}</div>${gl}
      <div class="rtitle" ${dl(k)}>${R.pass?TGArt.vaultDoor(64):TGArt.siren(64)}<div><h2>${R.pass?'MỞ ĐƯỢC KÉT!':'BÁO ĐỘNG!'}</h2><p>${why}</p></div></div>
      ${!over&&S.mode!=='basic'&&S.mode!=='master'?`<p class="rnext" ${dl(k+1)}>${R.pass?'Phi vụ sau sẽ khó hơn: thêm 1 lá Thử thách.':'Phi vụ sau sẽ dễ hơn: có 1 lá Chuyên gia giúp sức.'}</p>`:''}
      ${over?`<div class="rfin ${win?'win':'lose'}" ${dl(k+1)}>${win?TGArt.bag(70):TGArt.siren(70)}<h2>${win?'CẢ BĂNG THẮNG! Đã mở '+S.vault+' két':'CẢ BĂNG THUA! Báo động '+S.alarm+' lần'}</h2></div>`:''}
      <div class="ract" ${dl(k+1)}>${nextBtn(over)}</div></div>`;
  }

  /* màn hình mở lá mới đầu phi vụ */
  function intro(S){ if(introSeen[S.gid]) return; introSeen[S.gid]=1;
    const L=S.act.ch.map(id=>['ch',id,TG.CH[id]]).concat(S.act.sp?[['sp',S.act.sp,TG.SP[S.act.sp]]]:[]); if(!L.length) return;
    const d=document.createElement('div'); d.className='tgintro';
    d.innerHTML=`<div class="ib"><h3>Phi vụ số ${S.heist}</h3><div class="il">${L.map(([k,id,o])=>`<div class="ic ${k}">${TGArt.rule(k,id,o.n)}<p>${o.d}</p></div>`).join('')}</div><button class="tbtn gold">Đã hiểu</button></div>`;
    d.onclick=e=>{ if(e.target.closest('button')||e.target===d) d.remove(); }; document.body.appendChild(d); try{ SFX.flip(); }catch(e){} }

  function render(S,ME,api){
    TGArt.defs(); Oval.use('gang');
    if(!root){ document.getElementById('tb-game').innerHTML='<div id="tg" class="ov-stage"></div>'; root=$('#tg'); root.addEventListener('click',onClick); root.addEventListener('change',e=>{ const k=e.target.dataset&&e.target.dataset.s; if(k) sel[k]=e.target.value; }); }
    const n=S.n, r=S.round, res=S.res, me=ME, gp=S.phase==='guess';
    const myHeld = me>=0 ? S.pick[r][me] : 0;
    let steps=''; for(let q=0;q<4;q++){ const skip=!S.seq.includes(q); steps+=`<div class="step ${skip?'skip':''} ${!skip&&(q<r||res||gp)?'done':''} ${q===r&&!res&&!gp?'now':''}"><div class="sc">${TGArt.chip(q,q+1,'sm')}</div><b>${STEP[q]}</b></div>`; if(q<3) steps+='<span class="sln"></span>'; }
    const vis=res?5:TG.BN[r]; let bd='';
    for(let k=0;k<5;k++){ if(k<vis){ const fresh=k>=shownBoard && shownBoard>0 || (k>=shownBoard&&k<vis&&lastRound>=0&&S.round>lastRound); bd+=TGArt.card(S.board[k],fresh?'flip':'',`style="--i:${k}"`); } else bd+='<div class="slot"></div>'; }
    const lab=`<div class="blab"><span style="grid-column:1/4">FLOP</span><span>TURN</span><span>RIVER</span></div>`;
    let rack=''; for(let c=1;c<=n;c++){ const o=S.pick[r].indexOf(c), mineC=o===me&&o>=0, dk=TG.isDark(S,r,c), lock=dk&&o>=0, myLock=myHeld&&TG.isDark(S,r,myHeld)&&!mineC;
      rack+=`<button class="rk ${o<0?'free':mineC?'mine':'taken'} ${dk?'dk':''}" data-chip="${c}" ${me<0||res||S.pre||lock||myLock?'disabled':''} title="${o<0?'Lấy chip '+c:mineC?'Chip của bạn':'Cướp chip của '+api.esc(S.seats[o].name)}">${TGArt.chip(r,c,dk?'dark':'')}
        <span class="own">${o<0?(dk?'🔒 mặt tối':c===1?'yếu nhất':c===n?'mạnh nhất':'trống'):(mineC?'BẠN':'⚔ CƯỚP')}</span></button>`; }
    const rdy=S.ready.filter(Boolean).length, allPick=S.pick[r].every(x=>x>0);
    const myName = me>=0 ? TG.name(S.hands[me],TG.boardAt(S,r)) : '';
    const topN=topNext(S);
    let h=`<div class="tgroot ${res?'isres':''}">
      <div class="tghead"><div class="tglogo">${TGArt.mask(54)}<div><h1>BĂNG CƯỚP</h1><small>THE GANG · ${TG.MODES[S.mode]||'Cơ bản'}</small></div></div><div class="stw" ${topDelay(S)}><div class="steps">${steps}</div>${topN}</div><div class="trk" title="Mở 3 két để thắng, ${S.alarmMax} lần báo động là thua"><div class="tv">${[0,1,2].map(q=>`<span class="${q<S.vault?'on':''}">${TGArt.vaultDoor(30)}</span>`).join('')}</div><div class="ta">${[...Array(S.alarmMax)].map((_,q)=>`<span class="${q<S.alarm?'on':''}">${TGArt.siren(26)}</span>`).join('')}</div></div></div>
      ${actHtml(S)}
`;
    h+=`<div class="ov-tbl tg-ov"><div class="ov-mid"><div class="tgvl"><div class="vwall">${TGArt.vaultDoor(150)}</div><div class="board">${bd}</div>${lab}</div></div>${S.seats.map((_,i)=>seatHtml(S,i,ME,api,!!res)).join('')}</div>`;
    h+=`<div class="tgfeed"><div class="fh">📣 Hoạt động của cả băng · phi vụ ${S.heist}</div>${S.feed.slice(0,5).map((f,k)=>`<div class="fi ${k===0?'new':''}">${f.seat>=0?`<span class="fd" style="background:${S.seats[f.seat].color||'#888'}">${api.esc(S.seats[f.seat].name.charAt(0).toUpperCase())}</span><b>${api.esc(S.seats[f.seat].name)}</b> ${api.esc(f.txt)}`:`<span class="fd sys">★</span>${api.esc(f.txt)}`}</div>`).join('')}</div>`;
    if(!res) h+=spHtml(S,me,api);
    if(gp) h+=guessHtml(S,me,api);
    if(!res&&!gp){
      h+=`<div class="tgrack ${S.pre?'off':''}"><div class="rkh"><span class="rdot" style="--c:${TGArt.CH[r].b}"></span>Chip <b>${TGArt.CH[r].n}</b>, vòng ${STEP[r]}: chip <b>1</b> = bài yếu nhất, chip <b>${n}</b> = bài mạnh nhất${S.pre?' · <i>làm xong lá Chuyên gia ở trên rồi mới lấy chip</i>':''}</div><div class="rks">${rack}</div></div>`;
    }
    if(!res&&!gp){
      const dkMine=myHeld&&TG.isDark(S,r,myHeld), wait=S.prop||S.pend?' <i>Đang chờ xong lá Chuyên gia.</i>':'';
      h+=`<div class="tgctl"><div class="ctxt">${me>=0?`Bài của bạn: <b>${myName}</b>. `:''}${!allPick?'Bấm chip trống để lấy, hoặc <b>⚔ CƯỚP</b> chip người khác.':`Đã chốt <b>${rdy}/${n}</b>.`}${dkMine?' Chip mặt tối: giữ luôn.':''}${wait}</div>
        ${me>=0?`<div class="cbt"><button class="tbtn" data-a="drop" ${myHeld&&!dkMine?'':'disabled'}>Trả chip</button>${S.ready[me]?'<button class="tbtn" data-a="unready">↩ Bỏ chốt</button>':`<button class="tbtn gold" data-a="ready" ${myHeld?'':'disabled'}>✔ Chốt vòng này</button>`}</div>`:'<div class="cbt"><i>Bạn đang xem</i></div>'}</div>`;
    } else if(res) h+=resultHtml(S,ME,api);
    h+=`<div class="tglog">${S.log.slice(0,4).map(l=>`<div>${api.esc(l)}</div>`).join('')}</div>
      </div>`;
    root.innerHTML=h;
    Oval.side(S,ME,api,{rowsTab:'Phi vụ', rowsTitle:'Phi vụ '+S.heist, rows:S.seats.map((p,i)=>[api.esc(p.name)+(i===ME?' (bạn)':''), S.pick[S.round]&&S.pick[S.round][i]?'chip '+S.pick[S.round][i]:'–', i===ME]), log:S.feed.map(f=>(f.seat>=0?S.seats[f.seat].name+' ':'')+f.txt).concat(S.log)});
    if(S.phase==='play') intro(S);
    const key=S.gid+'|'+S.round+'|'+S.phase+'|'+(S.lastAct?S.lastAct.n:0);
    if(key!==last){ const first=last===''; last=key;
      if(!first && S.lastAct){ const k=S.lastAct.k; if(k==='round') SFX.flip(); else if(k==='steal') SFX.clack(3); else if(k==='take') SFX.clack(1); else if(k==='ready') SFX.chime&&SFX.chime(); else SFX.pop(); }
      if((S.phase==='result'||S.phase==='over') && !resStart['p'+S.gid]){ resStart['p'+S.gid]=1; setTimeout(()=>{ if(S.res.pass){ SFX.reward(); if(S.phase==='over') FX.confetti(innerWidth/2,innerHeight*.35,90); } else SFX.error(); },4400); }
    }
    shownBoard=vis; lastRound=S.round;
  }
  function pop(c,S,from){
    if(!S) return; const n=S.n, r=S.round, old=document.querySelector('.tgpop'); if(old) old.remove();
    const mean=c===1?'Bài yếu nhất cả bàn':c===n?'Bài mạnh nhất cả bàn':'Mạnh hơn '+(c-1)+' người · yếu hơn '+(n-c)+' người';
    const d=document.createElement('div'); d.className='tgpop';
    let sp=''; for(let i=0;i<10;i++){ const a=i*36+Math.random()*20; sp+=`<i style="--a:${a}deg;--d:${110+Math.random()*60}px;--s:${.6+Math.random()*.7}">◆</i>`; }
    d.innerHTML=`<div class="pcard"><div class="rays"></div>${sp}<div class="pchip">${TGArt.chip(r,c)}</div>
      <div class="ptt">Chip ${TGArt.CH[r].n} · số ${c}/${n}</div><div class="psb">${mean}</div>${from>=0?`<div class="pst">Giật từ ${Table.API.esc(S.seats[from].name)}!</div>`:''}${TG.isDark(S,r,c)?'<div class="pst">Chip mặt tối: giữ luôn đến hết vòng</div>':''}</div>`;
    document.body.appendChild(d); setTimeout(()=>d.classList.add('out'),1250); setTimeout(()=>d.remove(),1650);
  }
  function tickView(){}
  function onClick(e){ const api=Table.API, S=window.__S;
    const c=e.target.closest('[data-chip]'); if(c&&!c.disabled){ const n=+c.dataset.chip, from=S?S.pick[S.round].indexOf(n):-1; if(api.act({t:'take',c:n})) pop(n,S,from); return; }
    const hb=e.target.closest('[data-hi]'); if(hb){ SFX.pop(); api.act({t:hb.dataset.ha,i:+hb.dataset.hi}); return; }
    const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; SFX.pop(); const a=b.dataset.a;
    if(a==='again'){ api.rematch(); return; }
    if(a==='prop'){ const g=k=>{ const el=root.querySelector(`[data-s="${k}"]`); return el?+el.value:undefined; }; api.act({t:'prop',seat:g('seat'),tgt:g('tgt'),rank:g('rank')}); return; }
    if(a==='guess'){ const g=k=>{ const el=root.querySelector(`[data-s="${k}"]`); return el?+el.value:undefined; }; api.act({t:'guess',rank:g('grank'),cat:g('gcat')}); return; }
    api.act({t:a}); }
  return { render:(S,ME,api)=>{ window.__S=S; render(S,ME,api); }, tickView };
})();
