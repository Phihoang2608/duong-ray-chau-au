/* BỘ KHUNG DÙNG CHUNG — core/room.js
   ===================== PHÒNG ONLINE KHÔNG CẦN ĐĂNG NHẬP (qua máy chủ trung gian MQTT công cộng) =====================
   Giả lập các hàm của "room" (join, presence, onPeers, peers, leave) để phần còn lại của game dùng chung.
   Mỗi người đăng trạng thái của mình lên 1 kênh riêng (giữ lại trên máy chủ), ai cũng nghe được mọi kênh trong phòng.
   Không nối thẳng máy với máy nên mạng 4G hay Wi-Fi đều vào được; tạm thoát ra Zalo rồi quay lại vẫn tự nối lại. */
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const PeerRoom = {
  join(name, opts){ return PeerRoom._waitMqtt().then(()=>PeerRoom._join(name, opts)); },
  _waitMqtt(){ return new Promise(res=>{ if(typeof mqtt!=='undefined'||window.PBG_WS) return res(); let n=0; const iv=setInterval(()=>{ if(typeof mqtt!=='undefined'||++n>60){ clearInterval(iv); res(); } },200); }); },
  _join(name, opts){
    return new Promise((resolve, reject)=>{
      if (typeof mqtt==='undefined'&&!window.PBG_WS) return reject(new Error('Chưa tải được thư viện kết nối'));
      // These legacy prefixes are shared by different games. Separate them at the topic level.
      const channelName = /^(tl|bm)-/.test(name)&&opts?.game?opts.game+'-'+name:name;
      const base = 'duongraychauau/v3/' + channelName + '/p/';
      const myId = 'u' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      const sources=new Map(), waits=new Set();
      const S = { members:Object.create(null), ts:Object.create(null), rx:Object.create(null), taken:false, handlers:[], last:[], me:{}, done:false, clients:[], hb:null, closed:false, echo:0 };
      /* rxAt: lúc MÁY MÌNH nhận tin gần nhất của từng người. updatedAt là giờ trên máy NGƯỜI GỬI, đồng hồ hai máy lệch nhau vài giây là tính sai "bao lâu rồi chưa thấy" */
      const emit = ()=>{ if(S.closed) return;
        const now = Date.now();
        Object.keys(S.members).forEach(id=>{ if (id!==myId && now-(S.rx[id]||0) > 40000){ delete S.members[id]; delete S.ts[id]; delete S.rx[id];sources.delete(id); } });
        S.members[myId] = S.me;
        S.last = Object.keys(S.members).filter(id=>!api.session||!S.members[id]._room||S.members[id]._room===api.session).map(id=>Object.freeze({ peer:id, presence:S.members[id]||{}, sameTab:id===myId, isMe:id===myId, kind:'viewer', by:null, guest:false, updatedAt:S.rx[id]||now, rxAt:S.rx[id]||now }));
        S.handlers.forEach(h=>{ try{ h({peers:S.last, joined:[], left:[], updated:[]}); }catch(e){ console.error(e); } });
      };
      // Gửi lên MỌI máy chủ đang nối được: chỉ cần 2 người chung 1 máy chủ là thấy nhau
      let sentAt=0, probeReplyAt=0; const pub = ()=>{ if (S.closed || !Object.keys(S.me).length) return; const msg=JSON.stringify(Object.assign({}, S.me, {_ts:sentAt=Math.max(Date.now(),sentAt+1)})); S.clients.forEach(c=>{ if (c.connected) c.publish(base+myId, msg, {retain:true, qos:0}); }); };
      // Thông báo phòng đang mở lên sảnh chính (giữ lại trên máy chủ, tự hết hạn nếu không làm mới)
      S.annTopic = 'duongraychauau/v3hub/rooms/' + channelName;
      const pubAnn = ()=>{ if(S.closed) return; const msg = S.ann ? JSON.stringify(Object.assign({}, S.ann, {_ts:Date.now()})) : ''; S.clients.forEach(c=>{ if (c.connected) c.publish(S.annTopic, msg, {retain:true, qos:0}); }); };
      let pubT=null; const pubSoon = ()=>{ if (pubT) return; pubT=setTimeout(()=>{ pubT=null; pub(); }, 50); };
      const api = {
        name:channelName, id:myId, session:opts?.session || (opts?.host ? myId : ''),
        // Only read host metadata until an explicit join has been checked.
        waitHost(test,ms=opts?.cho||16000){
          return new Promise(resolve=>{
            let off=()=>{},timer,probeT,retryT;
            const finish=value=>{clearTimeout(timer);clearTimeout(probeT);clearTimeout(retryT);off();waits.delete(cancel);resolve(value)};
            // Some brokers do not deliver retained snapshots after reconnect. Request
            // the live host's latest snapshot without registering a guest or changing state.
            const probe=()=>{if(S.closed)return;const msg=JSON.stringify({_probe:1,_game:opts?.game,_room:api.session||undefined,_ts:Date.now()});
              S.clients.forEach(c=>{if(c.connected)c.publish(base+myId,msg,{retain:false,qos:0});});};
            const cancel=()=>finish(null);
            if(S.closed) return cancel();
            waits.add(cancel);timer=setTimeout(cancel,ms);probeT=setTimeout(probe,100);retryT=setTimeout(probe,2500);
            off=api.onPeers(({peers})=>{
              const h=peers.filter(p=>!p.sameTab && Date.now()-p.rxAt<25000 && test(p.presence))
                .sort((a,b)=>b.updatedAt-a.updatedAt)[0];
              if(h) finish(h);
            });
          });
        },
        presence: async (patch)=>{
          if(S.closed) return;
          const me = Object.assign({}, S.me);
          if(opts?.game) me._game=opts.game;
          if(api.session) me._room=api.session;
          for (const k in patch){ if (patch[k]===null) delete me[k]; else me[k]=JSON.parse(JSON.stringify(patch[k])); }
          S.me = me; pubSoon(); emit();
        },
        onPeers(h){ S.handlers.push(h); setTimeout(emit, 0); return ()=>{ S.handlers=S.handlers.filter(x=>x!==h); }; },
        peers(){ return S.last.filter(p=>!api.session||!p.presence._room||p.presence._room===api.session); },
        connected(){ return S.clients.some(c=>c.connected); },
        /* đã có chủ phòng khác (phiên khác) giữ đúng mã này: bên tạo phòng nên lấy mã khác */
        taken(){ return S.taken; },
        announce(obj){ if(S.closed||(!obj&&!S.ann))return; S.ann = obj ? {...obj,session:api.session} : null; pubAnn(); },
        leave: async ()=>{ if(S.closed)return; try{ window.Voice&&Voice.room&&Voice.room.id===myId&&Voice.onRoom(null); }catch(e){} S.closed=true; clearTimeout(pubT); clearTimeout(deadline); clearInterval(S.hb); waits.forEach(cancel=>cancel()); S.handlers.length=0; sources.clear(); document.removeEventListener('visibilitychange',onVis); window.removeEventListener('online',wake); window.removeEventListener('pageshow',wake); S.clients.forEach(c=>{ try{ c.publish(base+myId, '', {retain:true}); if (S.ann) c.publish(S.annTopic, '', {retain:true}); c.end(false); }catch(e){} }); }
      };
      const onMsg = (source, topic, buf, pk)=>{
        if(S.closed || !topic.startsWith(base))return;
        const id = topic.slice(base.length); if (id===myId){ if (buf&&buf.length!==0) S.echo=Date.now(); return; } if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||Object.prototype.hasOwnProperty.call(Object.prototype,id)) return;
        const txt = buf ? buf.toString() : '';
        if (!txt){ const seen=sources.get(id); if(seen){seen.delete(source);if(seen.size)return;sources.delete(id);} delete S.members[id]; delete S.rx[id]; emit(); return; }
        try{ const p=JSON.parse(txt); if (!p || typeof p!=='object') return; const t=+p._ts||0;
          /* _ts là đồng hồ máy NGƯỜI GỬI, điện thoại chạy lệch vài phút là thường. Tin vừa phát (retain=false) thì chắc chắn mới, giờ lệch bao nhiêu cũng nhận;
             chỉ tin máy chủ giữ sẵn (retain) mới phải soi tuổi, vì có thể là của người đã đi từ lâu. Không biết loại nào thì soi như tin giữ sẵn. */
          const moi=!!pk&&pk.retain===false;
          if(!Number.isFinite(t)||!moi&&(Date.now()-t>40000||t>Date.now()+30000))return;
          if(opts?.game && p._game && opts.game!==p._game)return;
          if(!p._game && opts?.game && /^(tl|bm)-/.test(name))return;
          if(api.session && p._room && api.session!==p._room){ if(p.role==='host'||p.host) S.taken=true; return; }
          if(p._probe===1){
            // A probe isn't membership. Do not render, retain it or expose a new seat.
            // Rate-limit duplicates arriving from multiple brokers.
            if((S.me.role==='host'||S.me.host)&&Date.now()-probeReplyAt>=750){probeReplyAt=Date.now();pubSoon();}
            return;
          }
          if(!sources.has(id))sources.set(id,new Set());
          sources.get(id).add(source);
          if(t<=(S.ts[id]||0))return;
          delete p._ts; S.members[id]=p; S.ts[id]=t; S.rx[id]=moi?Date.now():Math.min(Date.now(),Math.max(S.rx[id]||0,t)); emit();  /* tin giữ sẵn trên máy chủ (retain) là tin CŨ: không coi là vừa nghe thấy */ }catch(e){}
      };
      (window.pbgBrokers?pbgBrokers(BROKERS):BROKERS).forEach((url,i)=>{
        let c; try{ c = (window.pbgConnect||mqtt.connect.bind(mqtt))(url, { clientId:myId+'_'+i, clean:true, keepalive:30, reconnectPeriod:3000, connectTimeout:7000,
          will:{ topic:base+myId, payload:'', retain:true, qos:0 } }); }catch(e){ return; }
        S.clients.push(c);
        c.on('connect', ()=>{ if (S.closed){ try{ c.end(true); }catch(e){} return; }
          c.subscribe(base+'+', {qos:0}, err=>{
            if (err || S.closed) return; pub(); if(S.ann)pubAnn();
            if (!S.done){ S.done=true; clearTimeout(deadline); S.hb=setInterval(()=>{ pub(); if (S.ann) pubAnn(); emit(); }, 10000); setTimeout(()=>{ try{ window.Voice&&Voice.onRoom(api); }catch(e){} resolve(api); emit(); }, 700); }
          });
        });
        c.on('message', (t,m,p)=>onMsg(i,t,m,p)); c.on('error', ()=>{});
      });
      const deadline=setTimeout(()=>{ if (!S.done){ S.done=S.closed=true; document.removeEventListener('visibilitychange',onVis); window.removeEventListener('online',wake); window.removeEventListener('pageshow',wake); S.clients.forEach(c=>{ try{ c.end(true); }catch(e){} }); reject(new Error('Không kết nối được máy chủ')); } }, 15000);
      /* Quay lại sau khi khóa máy / chuyển app / đổi mạng: nối lại ngay chỗ đã đứt. iPhone có thể để lại kết nối "chết" mà vẫn báo đang nối:
         gửi thử một tin cho chính mình, 5 giây không thấy về thì cắt để thư viện tự nối lại. Rời phòng thì gỡ hết, phòng cũ không sống lại. */
      let hid=0, wakeAt=0;
      function onVis(){ if (document.hidden){ hid=Date.now(); return; } wake(); }
      function wake(){ if (S.closed||document.hidden||Date.now()-wakeAt<1500) return; wakeAt=Date.now(); const away=hid?Date.now()-hid:0; hid=0;
        S.clients.forEach(c=>{ if (!c.connected&&(away>3000||!c.stream||c.stream.destroyed)){ try{ c.reconnect(); }catch(e){} } });
        if (S.done&&away>15000){ const t=Date.now(); pub(); setTimeout(()=>{ if (S.closed||S.echo>=t||document.hidden) return; S.clients.forEach(c=>{ try{ if (c.connected&&c.stream&&c.stream.destroy) c.stream.destroy(); }catch(e){} }); },5000); } }
      document.addEventListener('visibilitychange',onVis); window.addEventListener('online',wake); window.addEventListener('pageshow',wake);
    });
  }
};

(function(){ try{ const cs=document.currentScript; if(cs&&cs.src&&!window.Voice){ if(!window.PBG_TURN){ const t=document.createElement('script'); t.src=cs.src.replace(/room\.js(\?.*)?$/,'turn.js?v=5'); t.async=false; document.head.appendChild(t); } const v=document.createElement('script'); v.src=cs.src.replace(/room\.js(\?.*)?$/,'voice.js?v=12'); v.async=false; document.head.appendChild(v); } }catch(e){} })();

/* ===== BẤM BACK / VUỐT BACK GIỮA VÁN: hỏi trước, không văng ra (Phi 02/01/2027) =====
   Lúc đang có ván hoặc đang trong phòng thì thêm một bước vào lịch sử trình duyệt; bấm back chỉ lùi bước đó và hiện bảng hỏi như nút ngôi nhà.
   dang() = có gì để mất không;  hoi() = mở bảng hỏi.  Không có gì để mất thì back đi thẳng như thường. Lùi hai lần liền không chạm gì thì trình duyệt vẫn cho ra: không ai bị nhốt. */
window.GiuVan=(()=>{ let c=null, giu=!!(history.state&&history.state.vanGiu), lui=false;
  const dang=()=>{ try{ return !!(c&&c.dang()); }catch(e){ return false; } };
  const them=()=>{ if(giu||lui||!dang()) return; try{ history.pushState(Object.assign({},history.state,{vanGiu:1}),'',location.href); giu=true; }catch(e){} };
  addEventListener('popstate',()=>{ if(!c) return; if(history.state&&history.state.vanGiu){ giu=true; return; } if(!giu) return; giu=false;
    if(dang()){ them(); try{ c.hoi(); }catch(e){} } else { lui=true; history.back(); setTimeout(()=>{ lui=false; },1500); } });
  return { dat(o){ const moi=!c; c=o; if(moi) setInterval(them,500); them(); },
    di(u){ lui=true; giu?location.replace(u):location.href=u; } }; })();
