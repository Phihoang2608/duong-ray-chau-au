/* MQTT giả: nối trang với "máy chủ" nằm trong bài kiểm thử (tests-game/lib/fixtures.mjs) nên hai người chơi ở hai
   trình duyệt riêng (hai bộ nhớ riêng, như hai máy thật) vẫn gặp nhau, và bài thử có thể cố tình làm chậm, gửi trùng, rớt mạng. */
(() => {
  if (window.__mqRecv) return;   /* trang chủ và account.js có thể cùng nạp thư viện: nạp lần hai không được làm mất các đường nối của lần đầu */
  const all = {}; let n = 0;
  class C {
    constructor(url, o) { this.h = {}; this.o = o || {}; this.id = 'c' + (++n) + Math.random().toString(36).slice(2, 8); this.connected = false; all[this.id] = this;
      /* mặc định chỉ có một máy chủ (emqx). Bài thử nhiều máy chủ: window.__mqAll = ['emqx','hivemq',...]: mỗi máy chủ giữ tin riêng như ngoài đời */
      const may = (/emqx|hivemq|mosquitto/.exec(url) || [''])[0], co = window.__mqAll || ['emqx'];
      if (co.includes(may)) window.__mq({ op: 'connect', c: this.id, b: may, will: this.o.will }).then(() => { this.connected = true; this._e('connect'); }); }
    on(e, f) { (this.h[e] = this.h[e] || []).push(f); return this; }
    once(e, f) { const g = (...a) => { this.h[e] = this.h[e].filter(x => x !== g); f(...a); }; return this.on(e, g); }
    removeListener(e, f) { this.h[e] = (this.h[e] || []).filter(x => x !== f); return this; } off(e, f) { return this.removeListener(e, f); }
    _e(e, ...a) { (this.h[e] || []).slice().forEach(f => f(...a)); }
    subscribe(s, o, cb) { if (typeof o === 'function') cb = o; window.__mq({ op: 'sub', c: this.id, s: [].concat(s) }).then(() => cb && cb(null, [])); return this; }
    unsubscribe(s) { window.__mq({ op: 'unsub', c: this.id, s: [].concat(s) }); return this; }
    publish(t, m, o, cb) { if (typeof o === 'function') cb = o; window.__mq({ op: 'pub', c: this.id, t, m: m == null ? '' : String(m), r: !!(o && o.retain) }).then(() => cb && cb()); return this; }
    end() { this.connected = false; window.__mq({ op: 'end', c: this.id }); delete all[this.id]; return this; }
    reconnect() { }
  }
  window.mqtt = { connect: (u, o) => new C(u, o) };
  /* r: tin giữ sẵn trên máy chủ (retain), giống tham số thứ ba của thư viện mqtt thật */
  window.__mqRecv = (id, t, m, r) => { const c = all[id]; if (c) c._e('message', t, { toString: () => m, length: m.length }, { retain: !!r }); };
  window.__mqLink = (on) => { for (const c of Object.values(all)) if (on !== c.connected && (on ? c.was : true)) { c.was = c.was || c.connected; c.connected = on; c._e(on ? 'connect' : 'close'); } };
})();
