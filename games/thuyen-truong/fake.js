/* TRANG THỬ: khách giả và chủ phòng giả chạy cùng trang, đi qua máy chủ MQTT thật, để thử phòng 2 người bằng 1 trình duyệt. Không đưa lên web chính. */
(()=>{
  const st=document.createElement('div'); st.id='fk';
  st.style.cssText='position:fixed;right:2px;top:40%;z-index:99999;display:flex;flex-direction:column;align-items:flex-end;gap:3px;font:11px sans-serif;opacity:.85';
  const mk=(t,f)=>{ const b=document.createElement('button'); b.textContent=t; b.style.cssText='padding:4px 6px;border-radius:6px;border:1px solid #333;background:#ffe;color:#222'; b.onclick=f; st.appendChild(b); return b; };
  const lg=document.createElement('span'); lg.id='fk-log'; lg.style.cssText='background:#000a;color:#fff;padding:2px 6px;border-radius:6px;max-width:300px';
  const say=s=>{ lg.textContent=s; console.log('[fake]',s); };
  const codeNow=()=>{ const e=document.querySelector('#tb-box .tb-code'); return e?e.textContent.trim():''; };
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  mk('Ẩn thử',()=>{ st.style.display='none'; });

  /* ===== KHÁCH GIẢ: vào phòng chủ (trang này) đang mở, tự chơi theo máy ===== */
  async function fakeGuest(){
    const code=codeNow(); if(!code){ say('Chưa thấy mã phòng'); return; }
    const r=await PeerRoom.join('tt-'+code.toLowerCase(),{host:false}); let seq=0, lastV=-1;
    r.presence({role:'guest',name:'Khách Thử',pid:'fakeguest1',act:null}); say('Khách Thử đã vào '+code);
    r.onPeers(ch=>{ const h=ch.peers.find(p=>!p.isMe&&p.presence&&p.presence.role==='host'); if(!h) return; const S=h.presence.st;
      if(!S||h.presence.lobby){ if(h.presence.setup) say('Khách thấy map: '+(h.presence.setup.bd.rand?'ngẫu nhiên':h.presence.setup.bd.key)+', thắng '+(h.presence.setup.goal||'luật gốc')); return; }
      if(S.v===lastV) return; lastV=S.v; const me=S.seats.findIndex(p=>p.peer===r.id);
      if(S.phase!=='play'){ say('Hết ván. Khách thấy người thắng: '+S.winners.map(i=>S.seats[i].name).join(', ')); return; }
      if(!TT.whoActs(S).includes(me)) return;
      setTimeout(()=>{ const a=TT.botAction(JSON.parse(JSON.stringify(S)),me,Date.now()); if(a){ seq++; r.presence({act:Object.assign({},a,{n:seq})}); say('Khách đi: '+a.t+(a.c!=null?' cột '+(a.c+1):'')); } },700);
    });
    window.__fg=r;
  }

  /* ===== CHỦ PHÒNG GIẢ: mở phòng, đổi map, bắt đầu ván và tự chơi; trang này vào làm khách ===== */
  let H=null;
  async function fakeHost(){
    const code='Z'+Math.random().toString(36).slice(2,5).toUpperCase().replace(/[^A-Z0-9]/g,'Q');
    const r=await PeerRoom.join('tt-'+code.toLowerCase(),{host:true});
    H={r,code,setup:{bd:TT.genBoard(),goal:11},S:null,last:{}};
    const pres=()=>r.presence({role:'host',name:'Chủ Thử',pid:'fakehost1',lobby:!H.S,st:H.S,now:Date.now(),bots:[],kick:[],xfer:null,act:null,sched:null,setup:H.setup});
    H.pres=pres; pres(); say('Phòng chủ thử: '+code+' (nhập mã này để vào)');
    r.onPeers(ch=>{ H.peers=ch.peers; if(!H.S) return; let ch2=false;
      ch.peers.filter(p=>!p.isMe&&p.presence&&p.presence.role==='guest').forEach(g=>{ const a=g.presence.act; if(!a||a.n<=(H.last[g.peer]||0)) return; H.last[g.peer]=a.n;
        const seat=H.S.seats.findIndex(s=>s.peer===g.peer); if(seat>=0&&TT.apply(H.S,seat,a,Date.now())) ch2=true; });
      if(ch2){ H.S.v=(H.S.v||0)+1; pres(); botLoop(); } });
    window.__fh=H;
  }
  function hostShuffle(){ if(!H) return say('Chưa mở phòng chủ thử'); H.setup={bd:TT.genBoard(),goal:[9,10,11,12,15][Math.floor(Math.random()*5)]}; H.pres(); say('Chủ thử xáo map, thắng '+H.setup.goal); }
  function hostStart(){ if(!H) return say('Chưa mở phòng chủ thử'); const g=(H.peers||[]).filter(p=>!p.isMe&&p.presence&&p.presence.role==='guest');
    const seats=[{name:'Chủ Thử',pid:'fakehost1',peer:H.r.id,bot:false},...g.map(p=>({name:p.presence.name,pid:p.presence.pid,peer:p.peer}))];
    const old=TTSET.get; TTSET.get=()=>JSON.parse(JSON.stringify(H.setup)); try{ H.S=TT.newGame(seats,Date.now()); } finally{ TTSET.get=old; }
    H.S.v=1; H.pres(); say('Chủ thử bắt đầu ván, '+seats.length+' người'); botLoop(); }
  async function botLoop(){ if(!H||!H.S||H.busy) return; H.busy=1; try{
      while(H.S.phase==='play'&&TT.whoActs(H.S).includes(0)){ await pause(800); const a=TT.botAction(JSON.parse(JSON.stringify(H.S)),0,Date.now()); if(!a||!TT.apply(H.S,0,a,Date.now())) break; H.S.v++; H.pres(); }
    } finally{ H.busy=0; } }


  /* ===== TỰ BẤM HỘ: bấm vào giao diện thật (chọn cột, Đặt thẻ, chọn thẻ) khi tới lượt trang này ===== */
  let AU=null;
  function autoClick(){ if(AU){ clearInterval(AU); AU=null; say('Tắt tự bấm'); return; } say('Bật tự bấm');
    AU=setInterval(()=>{ const g=document.getElementById('tb-game'); if(!g) return;
      const pk=g.querySelector('.cell.tile.pickable'); if(pk){ pk.click(); return; }
      const pl=g.querySelector('[data-a="place"]'); if(pl&&!pl.disabled&&g.querySelector('.bh.sel,.cell.slot.ghost')){ pl.click(); return; }
      const L=[...g.querySelectorAll('.bh.legal,.cell.slot.next')]; if(L.length&&pl&&!g.querySelector('.bh.sel,.cell.slot.ghost')) L[Math.floor(Math.random()*L.length)].click();
    },900); }
  mk('+ Khách thử',fakeGuest); mk('Mở phòng chủ thử',fakeHost); mk('Chủ thử xáo map',hostShuffle); mk('Chủ thử bắt đầu',hostStart); mk('Tự bấm hộ',autoClick); st.appendChild(lg);
  document.body.appendChild(st);
})();
