/* Máy chủ 1 Ván Board Game — Cloudflare Worker + Durable Object
   Giai đoạn 1: trạm chuyển tin kiểu MQTT (giữ trạng thái, di chúc khi rớt mạng, kênh '+'/'#')
   qua WebSocket, để phòng chơi không còn phụ thuộc máy chủ MQTT công cộng.
   Mỗi "vùng" (một phòng chơi, sảnh phòng, ...) là một Durable Object riêng, ngủ đông khi rảnh để không tốn tiền. */

const MAX_MSG = 256 * 1024;          // 1 tin tối đa 256KB
const MAX_RETAIN_PER_NS = 400;       // số kênh giữ lại tối đa mỗi vùng
const PERSIST = [/^phibg\/v1\/chathist$/]; // kênh giữ lại cả khi người gửi thoát (ghi xuống bộ nhớ)

// Chủ đề -> vùng (Durable Object). Phải khớp với core/wsmqtt.js
export function nsOf(topic) {
  const p = String(topic || '').split('/');
  if (p[0] === 'duongraychauau' && p[1] === 'v3' && p[2]) return 'room:' + p[2];
  if (p[0] === 'duongraychauau' && p[1] === 'v3hub') return 'hub';
  if (p[0] === 'phibg') return 'pbg';
  return 'misc:' + (p[0] || '') + '/' + (p[1] || '');
}
export function match(pattern, topic) {
  const a = pattern.split('/'), b = topic.split('/');
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '#') return true;
    if (i >= b.length) return false;
    if (a[i] !== '+' && a[i] !== b[i]) return false;
  }
  return a.length === b.length;
}
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,authorization' };
export { Bank } from './bank.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (url.pathname === '/' || url.pathname === '/health') return new Response(JSON.stringify({ ok: true, t: Date.now() }), { headers: { ...CORS, 'content-type': 'application/json' } });
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Cần WebSocket', { status: 426, headers: CORS });
      const ns = String(url.searchParams.get('ns') || '').slice(0, 120);
      if (!ns) return new Response('Thiếu ns', { status: 400, headers: CORS });
      return env.HUB.get(env.HUB.idFromName(ns)).fetch(req);
    }
    if (url.pathname.startsWith('/api/')) return env.BANK.get(env.BANK.idFromName('bank-v1')).fetch(req);
    return new Response('Không có', { status: 404, headers: CORS });
  }
};

export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env;
    this.retained = new Map();   // topic -> {m, by}
    this.woke = true;            // vừa thức dậy sau ngủ đông: bộ nhớ trống, cần nhờ mọi người gửi lại
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get('persist');
      if (saved) for (const [t, m] of Object.entries(saved)) this.retained.set(t, { m, by: null });
    });
  }
  async fetch(req) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: crypto.randomUUID().slice(0, 12), subs: [], will: null });
    this.wakeCheck(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  wakeCheck(except) {
    if (!this.woke) return; this.woke = false;
    // Có người đang nối mà bộ nhớ trống => vừa ngủ đông dậy: nhờ họ gửi lại trạng thái
    const others = this.ctx.getWebSockets().filter(w => w !== except);
    if (others.length) for (const w of others) this.send(w, { resync: 1 });
  }
  send(ws, obj) { try { ws.send(JSON.stringify(obj)); } catch (e) {} }
  att(ws) { try { return ws.deserializeAttachment() || { subs: [] }; } catch (e) { return { subs: [] }; } }
  async webSocketMessage(ws, raw) {
    this.wakeCheck(ws);
    if (typeof raw !== 'string' || raw.length > MAX_MSG) return;
    let o; try { o = JSON.parse(raw); } catch (e) { return; }
    const a = this.att(ws);
    if (o.sub) {
      const pats = [].concat(o.sub).map(String).slice(0, 20);
      a.subs = [...new Set(a.subs.concat(pats))].slice(0, 30); ws.serializeAttachment(a);
      for (const [t, r] of this.retained) if (pats.some(p => match(p, t))) this.send(ws, { t, m: r.m });
      if (o.ack) this.send(ws, { ack: o.ack });
      return;
    }
    if (o.unsub) { a.subs = a.subs.filter(p => ![].concat(o.unsub).includes(p)); ws.serializeAttachment(a); return; }
    if (o.will !== undefined) { a.will = o.will && o.will.t ? { t: String(o.will.t), m: String(o.will.m || ''), r: !!o.will.r } : null; ws.serializeAttachment(a); return; }
    if (o.pub) await this.publish(String(o.pub), typeof o.m === 'string' ? o.m : '', !!o.r, a.id, ws);
  }
  async publish(t, m, retain, by, from) {
    if (retain) {
      if (!m) this.retained.delete(t);
      else { if (!this.retained.has(t) && this.retained.size >= MAX_RETAIN_PER_NS) this.retained.delete(this.retained.keys().next().value); this.retained.set(t, { m, by }); }
      if (PERSIST.some(r => r.test(t))) {
        const keep = {}; for (const [k, v] of this.retained) if (PERSIST.some(r => r.test(k))) keep[k] = v.m;
        await this.ctx.storage.put('persist', keep);
      }
    }
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === from) continue;
      const a = this.att(ws);
      if (a.subs && a.subs.some(p => match(p, t))) this.send(ws, { t, m });
    }
  }
  async gone(ws) {
    const a = this.att(ws);
    // di chúc (như MQTT) + xoá các kênh giữ lại của người này (trừ kênh cần lưu lâu)
    if (a.will) await this.publish(a.will.t, a.will.m, a.will.r, a.id, ws);
    for (const [t, r] of [...this.retained]) if (r.by === a.id && !PERSIST.some(x => x.test(t))) { this.retained.delete(t); await this.publish(t, '', false, a.id, ws); }
  }
  async webSocketClose(ws) { await this.gone(ws); try { ws.close(1000, 'bye'); } catch (e) {} }
  async webSocketError(ws) { await this.gone(ws); }
}
