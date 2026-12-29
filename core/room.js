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
      const base = 'duongraychauau/v3/' + name + '/p/';
      const myId = 'u' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      const S = { members:{}, ts:{}, seq:{}, src:{}, handlers:[], last:[], me:{}, done:false, clients:[], hb:null, closed:false, echo:0 };
      const emit = ()=>{
        const now = Date.now();
        Object.keys(S.members).forEach(id=>{ if (id!==myId && now-(S.ts[id]||0) > 40000){ delete S.members[id]; delete S.ts[id]; delete S.src[id]; } });
        S.members[myId] = S.me;
        S.last = Object.keys(S.members).map(id=>Object.freeze({ peer:id, presence:S.members[id]||{}, sameTab:id===myId, isMe:id===myId, kind:'viewer', by:null, guest:false, updatedAt:S.ts[id]||now }));
        S.handlers.forEach(h=>{ try{ h({peers:S.last, joined:[], left:[], updated:[]}); }catch(e){ console.error(e); } });
      };
      // Gửi lên MỌI máy chủ đang nối được: chỉ cần 2 người chung 1 máy chủ là thấy nhau
      const pub = ()=>{ if (S.closed) return; const msg=JSON.stringify(Object.assign({}, S.me, {_ts:Date.now()})); S.clients.forEach(c=>{ if (c.connected) c.publish(base+myId, msg, {retain:true, qos:0}); }); };
      // Thông báo phòng đang mở lên sảnh chính (giữ lại trên máy chủ, tự hết hạn nếu không làm mới)
      S.annTopic = 'duongraychauau/v3hub/rooms/' + name;
      const pubAnn = ()=>{ const msg = S.ann ? JSON.stringify(Object.assign({}, S.ann, {_ts:Date.now()})) : ''; S.clients.forEach(c=>{ if (c.connected) c.publish(S.annTopic, msg, {retain:true, qos:0}); }); };
      let pubT=null; const pubSoon = ()=>{ if (pubT) return; pubT=setTimeout(()=>{ pubT=null; pub(); }, 50); };
      const api = {
        name, id:myId,
        presence: async (patch)=>{
          const me = Object.assign({}, S.me);
          for (const k in patch){ if (patch[k]===null) delete me[k]; else me[k]=JSON.parse(JSON.stringify(patch[k])); }
          S.me = me; pubSoon(); emit();
        },
        onPeers(h){ S.handlers.push(h); setTimeout(emit, 0); return ()=>{ S.handlers=S.handlers.filter(x=>x!==h); }; },
        peers(){ return S.last; },
        connected(){ return S.clients.some(c=>c.connected); },
        announce(obj){ S.ann = obj; pubAnn(); },
        leave: async ()=>{ try{ window.Voice&&Voice.room&&Voice.room.id===myId&&Voice.onRoom(null); }catch(e){} S.closed=true; clearInterval(S.hb); document.removeEventListener('visibilitychange',onVis); window.removeEventListener('online',wake); window.removeEventListener('pageshow',wake); S.clients.forEach(c=>{ try{ c.publish(base+myId, '', {retain:true}); if (S.ann) c.publish(S.annTopic, '', {retain:true}); /* chỉ người đang rao phòng (chủ phòng) mới gỡ tin: trước 29/12 khách hay người xem rời ra cũng xoá mất phòng khỏi trang chủ */ c.end(false); }catch(e){} }); }
      };
      /* ts[id] = lúc MÁY NÀY nhận được tin mới gần nhất, seq[id] = số giờ ghi trong tin (giờ của máy gửi) chỉ để xếp thứ tự.
         Không so giờ máy gửi với giờ máy mình: đồng hồ hai điện thoại lệch chục giây là chủ phòng còn chơi vẫn bị coi là mất kết nối.
         src[id][i] = lần cuối nghe người đó qua máy chủ trung gian i. Mỗi người nối cùng lúc nhiều máy chủ; rớt MỘT máy chủ thì nơi đó báo "đã thoát",
         còn nghe được ở nơi khác thì người đó vẫn đang chơi. */
      const onMsg = (topic, buf, i)=>{
        const id = topic.slice(base.length); if (id===myId){ if (buf&&buf.length!==0) S.echo=Date.now(); return; } if (!id || S.closed) return;
        const txt = buf ? buf.toString() : '', now = Date.now(), sr = S.src[id] = S.src[id] || {};
        if (!txt){ delete sr[i]; if (Object.keys(sr).some(k=>now-sr[k]<25000)) return; delete S.members[id]; delete S.ts[id]; delete S.src[id]; emit(); return; }
        try{ const p=JSON.parse(txt); if (!p || typeof p!=='object') return; const t=+p._ts||0, q=S.seq[id];
          if (q===undefined){ S.seq[id]=t; if (now-t > 40000) return; S.ts[id]=Math.min(t, now); }   /* tin đầu có thể là tin cũ máy chủ giữ lại: tạm tin giờ ghi trong đó */
          else if (t===q){ if (S.members[id]) sr[i]=now; if (S.members[id] || now-t > 40000) return; S.ts[id]=Math.min(t, now); }
          else if (t<q && q-t<60000) return;
          else { S.seq[id]=t; S.ts[id]=now; }
          sr[i]=now; delete p._ts; S.members[id]=p; emit(); }catch(e){}
      };
      (window.pbgBrokers?pbgBrokers(BROKERS):BROKERS).forEach((url,i)=>{
        let c; try{ c = (window.pbgConnect||mqtt.connect.bind(mqtt))(url, { clientId:myId+'_'+i, clean:true, keepalive:30, reconnectPeriod:3000, connectTimeout:7000,
          will:{ topic:base+myId, payload:'', retain:true, qos:0 } }); }catch(e){ return; }
        S.clients.push(c);
        c.on('connect', ()=>{ if (S.closed){ try{ c.end(true); }catch(e){} return; }
          c.subscribe(base+'+', {qos:0}, err=>{
            if (err) return; pub();
            if (!S.done){ S.done=true; S.hb=setInterval(()=>{ pub(); if (S.ann) pubAnn(); emit(); }, 10000); setTimeout(()=>{ try{ window.Voice&&Voice.onRoom(api); }catch(e){} resolve(api); emit(); }, 700); }
          });
        });
        c.on('message', (t, b)=>onMsg(t, b, i)); c.on('error', ()=>{});
      });
      setTimeout(()=>{ if (!S.done){ S.done=S.closed=true; document.removeEventListener('visibilitychange',onVis); window.removeEventListener('online',wake); window.removeEventListener('pageshow',wake); S.clients.forEach(c=>{ try{ c.end(true); }catch(e){} }); reject(new Error('Không kết nối được máy chủ')); } }, 15000);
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
