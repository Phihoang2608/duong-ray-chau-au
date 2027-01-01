/* core/wsmqtt.js — nối tới MÁY CHỦ RIÊNG của 1 Ván Board Game (Cloudflare Worker) mà vẫn dùng như MQTT.
   Các phần khác (room.js, sảnh, account.js) gọi pbgConnect(url, opts): url là máy chủ riêng thì dùng WebSocket tới
   Worker, còn lại thì dùng thư viện mqtt như cũ. Nhờ vậy phòng chơi chạy song song máy chủ riêng + MQTT công cộng:
   một bên rớt thì bên kia vẫn chạy. */
(function(){
  /* bản xem thử trên githack: dữ liệu giả, kênh riêng, không nối máy chủ thật (core/xem-thu.js) */
  if (/\.githack\.com$/.test(location.hostname) || window.__XEMTHU) { try { localStorage.removeItem('pbg-srv-ok'); localStorage.setItem('pbg-srv-fail', String(Date.now())); } catch (e) {} document.write('<script src="' + document.currentScript.src.replace(/wsmqtt\.js.*$/, 'xem-thu.js?v=1') + '"><\/script>'); }
  // Địa chỉ máy chủ riêng. Để trống = chưa bật (chỉ dùng MQTT công cộng).
  // Máy chủ riêng tự bật khi đã chạy: kiểm tra /health ngầm, lần tải trang sau mới dùng (để không bao giờ làm chậm/hỏng trang)
  const HOST = 'https://1van-server.phialeister.workers.dev';
  let okAt = 0; try { okAt = +localStorage.getItem('pbg-srv-ok') || 0; } catch (e) {}
  // Máy chủ chưa chạy thì lần kiểm tra hỏng sẽ hiện lỗi đỏ (CORS) trong trình duyệt: hỏng rồi thì 1 ngày sau mới thử lại
  let failAt = 0; try { failAt = +localStorage.getItem('pbg-srv-fail') || 0; } catch (e) {}
  const bad = () => { try { localStorage.removeItem('pbg-srv-ok'); localStorage.setItem('pbg-srv-fail', String(Date.now())); } catch (e) {} };
  if (!window.PBG_SERVER_WS && !/[?&]noserver/.test(location.search) && Date.now() - failAt > 24 * 3600e3) {
    try { fetch(HOST + '/health', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { try { if (j && j.ok) { localStorage.setItem('pbg-srv-ok', String(Date.now())); localStorage.removeItem('pbg-srv-fail'); } else bad(); } catch (e) {} }).catch(bad); } catch (e) {}
  }
  const SERVER = window.PBG_SERVER_WS || ((Date.now() - okAt < 6 * 3600e3) ? HOST.replace(/^https/, 'wss') + '/ws' : '');
  window.PBG_WS = SERVER;
  // API ngân hàng xu cùng máy chủ: wss://host/ws -> https://host
  if (SERVER && !window.PBG_API) window.PBG_API = SERVER.replace(/^ws(s?):/,'http$1:').replace(/\/ws(\?.*)?$/,'');
  const nsOf = t => { const p=String(t||'').split('/');
    if (p[0]==='duongraychauau'&&p[1]==='v3'&&p[2]&&p[2]!=='+'&&p[2]!=='#') return 'room:'+p[2];
    if (p[0]==='duongraychauau'&&p[1]==='v3hub') return 'hub';
    if (p[0]==='phibg') return 'pbg';
    return 'misc:'+(p[0]||'')+'/'+(p[1]||''); };
  function WsClient(base, opts){
    opts=opts||{}; const H={}; const socks={}; let ended=false, ackN=0; const acks={};
    const c={ connected:true,
      on(ev,fn){ (H[ev]=H[ev]||[]).push(fn); return c; },
      subscribe(pat, o, cb){ if(typeof o==='function'){ cb=o; } const s=sock(nsOf(pat)); s.subs.add(pat); const id=++ackN; if(cb) acks[id]=cb; s.send({sub:pat, ack:id}); return c; },
      publish(t, m, o, cb){ sock(nsOf(t)).send({pub:t, m:m==null?'':String(m), r:!!(o&&o.retain)}); if(typeof o==='function') o(); else if(cb) cb(); return c; },
      end(){ if(ended)return; ended=true; for(const key in acks)delete acks[key]; c.connected=false; document.removeEventListener('visibilitychange',onVis); Object.values(socks).forEach(s=>{ try{ s.ws&&s.ws.close(); }catch(e){} clearInterval(s.ping); clearTimeout(s.rt); }); },
      reconnect(){ if(ended) return; Object.values(socks).forEach(s=>{ if(!s.open&&!(s.ws&&s.ws.readyState===0)){ clearTimeout(s.rt); s.open_(); } }); }
    };
    const emit=(ev,...a)=>(H[ev]||[]).forEach(f=>{ try{ f(...a); }catch(e){ console.error(e); } });
    function sock(ns){
      if (socks[ns]) return socks[ns];
      const s={ ns, ws:null, open:false, q:[], subs:new Set(), will:null, tries:0, ping:null, rt:null };
      s.send=o=>{ const txt=JSON.stringify(o); if(s.open){ try{ s.ws.send(txt); return; }catch(e){} } if(!o.pub||!o.r) s.q.push(txt); else { s.q=s.q.filter(x=>{ try{ return JSON.parse(x).pub!==o.pub; }catch(e){ return true; } }); s.q.push(txt); } if(s.q.length>200) s.q.splice(0,s.q.length-200); };
      s.open_=()=>{ if(ended) return; let ws; try{ ws=new WebSocket(base+(base.includes('?')?'&':'?')+'ns='+encodeURIComponent(ns)); }catch(e){ return retry(); }
        s.ws=ws;
        ws.onopen=()=>{ if(ended||s.ws!==ws)return; s.open=true; s.tries=0; c.connected=true;
          if (s.will) ws.send(JSON.stringify({will:s.will}));
          const q=s.q; s.q=[]; const subs=[...s.subs];
          if (subs.length) ws.send(JSON.stringify({sub:subs}));
          q.forEach(x=>{ try{ const o=JSON.parse(x); if(o.sub) return; }catch(e){} ws.send(x); });
          q.forEach(x=>{ try{ const o=JSON.parse(x); if(o.sub) ws.send(x); }catch(e){} });
          s.last=Date.now(); clearInterval(s.ping); s.ping=setInterval(()=>{ if(Date.now()-s.last>60000){ try{ ws.close(); }catch(e){} return; } try{ ws.send('ping'); }catch(e){} },25000);   // máy chủ im hơn 60 giây: kết nối đã chết, đóng để nối lại
          if (s.wasOpen) emit('connect'); s.wasOpen=true; };
        ws.onmessage=e=>{ if(ended||s.ws!==ws)return; s.last=Date.now(); if(e.data==='pong') return; let o; try{ o=JSON.parse(e.data); }catch(x){ return; }
          if (o.ack){ const f=acks[o.ack]; delete acks[o.ack]; if(f) f(null,[]); return; }
          if (o.resync){ emit('connect'); return; }
          if (o.t!==undefined) emit('message', o.t, { toString:()=>o.m||'' }); };
        ws.onclose=()=>{ if(ended||s.ws!==ws)return; s.open=false; clearInterval(s.ping); if(!Object.values(socks).some(x=>x.open)) c.connected=false; retry(); };
        ws.onerror=()=>{};
      };
      const retry=()=>{ if(ended) return; clearTimeout(s.rt); s.tries++; s.rt=setTimeout(s.open_, Math.min(15000, 800*Math.pow(1.7,s.tries))); };
      socks[ns]=s; s.open_(); return s;
    }
    if (opts.will&&opts.will.topic){ const s=sock(nsOf(opts.will.topic)); s.will={t:opts.will.topic, m:opts.will.payload?String(opts.will.payload):'', r:!!opts.will.retain}; }
    setTimeout(()=>{if(!ended)emit('connect')},0);
    function onVis(){ if(!document.hidden) c.reconnect(); } document.addEventListener('visibilitychange',onVis);
    return c;
  }
  window.pbgConnect=function(url, opts){
    if (SERVER && url===SERVER) return WsClient(SERVER, opts);
    if (typeof mqtt==='undefined') throw new Error('mqtt chưa tải');
    return mqtt.connect(url, opts);
  };
  window.pbgBrokers=function(list){ return SERVER ? [SERVER].concat(list) : list.slice(); };
})();
