/* Máy chủ THÔNG BÁO của 1 Ván Board Game (Cloudflare Worker + 1 Durable Object có SQLite)
   - Lưu đăng ký nhận thông báo của từng máy, gửi Web Push (không cần Firebase Messaging).
   - Thông báo từ bạn bè (rủ chơi, kết bạn, tin nhắn, đến lượt): web gọi /push/send, máy chủ tự soạn chữ.
   - Nhắc hằng ngày/tuần: cron 15 phút gọi /cron, dựa trên trạng thái người chơi tự báo lên (/push/state).
   - Tin về trò chơi (game mới, cập nhật, sự kiện): đọc SITE/tin-tuc.json mỗi lượt cron, chỉ đẩy tin có "push":1 (xem pickNews).
   - Giới hạn: nhắc + tin tối đa 2 cái/ngày/người, chỉ gửi 9h-22h giờ Việt Nam, người chơi tắt được từng loại. */
import { verifyToken } from './auth.js';
import { vapidNew, send as wpSend } from './wp.js';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,authorization' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'content-type': 'application/json' } });
const clip = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const vn = (ms = Date.now()) => new Date(ms + 7 * 3600e3);
const dayOf = (ms = Date.now()) => vn(ms).toISOString().slice(0, 10);
export const KINDS = ['invite', 'friend', 'msg', 'turn', 'sched', 'gift', 'chest', 'streak', 'quest', 'week', 'fstreak', 'back', 'news'];
const SOCIAL = { invite: 30, freq: 600, facc: 60, msg: 4, turn: 45 };      // giây tối thiểu giữa 2 lần cùng người gửi -> người nhận
const PREF_OF = { invite: 'invite', freq: 'friend', facc: 'friend', msg: 'msg', turn: 'turn' };

/* giờ mở rương của mỗi người mỗi ngày: phải khớp chestInfo() trong core/prog.js */
export function chestMin(uid, day) { let h = 0; const sd = uid + day; for (let i = 0; i < sd.length; i++) h = (h * 31 + sd.charCodeAt(i)) >>> 0; return (19 + h % 4) * 60 + h % 60; }
const path = u => { u = String(u || ''); try { u = new URL(u, 'https://x/').pathname.replace(/^\/+/, '') + new URL(u, 'https://x/').hash; } catch (e) { u = ''; } u = u.replace(/^duong-ray-chau-au\//, ''); return /^(games\/[\w-]+\/(index\.html)?(#[\w-]{1,40})?|giao-luu\/(#[\w-]{1,40})?|v\/?#[\w-]{1,60})$/.test(u) ? u : ''; };

/* Soạn nội dung thông báo từ bạn bè (chữ do máy chủ ghép, người gửi chỉ đưa tên game/mã phòng/đoạn xem trước) */
export function social(k, from, d) {
  const n = clip(from, 24) || 'Một người bạn', t = clip(d.title, 40), code = clip(d.code, 12).toUpperCase();
  if (k === 'invite') return { t: n + ' rủ bạn chơi' + (t ? ' ' + t : ''), b: (code ? 'Phòng ' + code + ' · ' : '') + 'Bấm để vào bàn ngay', u: path(d.link), g: 'inv-' + code };
  if (k === 'freq') return { t: n + ' muốn kết bạn', b: 'Bấm để xem lời mời', u: '#/ban-be', g: 'freq' };
  if (k === 'facc') return { t: n + ' đã đồng ý kết bạn', b: 'Rủ nhau làm 1 ván thôi!', u: '#/ban-be', g: 'facc' };
  if (k === 'msg') return { t: clip(d.gn, 30) ? clip(d.gn, 30) + ' · ' + n : n, b: clip(d.x, 90) || 'Tin nhắn mới', u: '?po=msg', g: 'msg-' + clip(d.cid, 40) };
  if (k === 'turn') return { t: 'Đến lượt bạn!', b: (t || 'Ván đang chờ') + (code ? ' · phòng ' + code : ''), u: path(d.link), g: 'turn-' + code };
  return null;
}

/* Chọn lời nhắc cho 1 người tại thời điểm now. u = {uid, st, seen, st_t, sent:{k:1} hôm nay, prefs}
   Trả về mảng {k, t, b, u, key}. Ban ngày tối đa 1 cái (quà / nhiệm vụ / giải tuần), buổi tối tối đa 1 cái
   (chuỗi > chuỗi bạn bè > rương). Phòng hẹn giờ không tính vào giới hạn. */
export function remind(u, now = Date.now()) {
  const out = [], st = u.st || {}, pf = u.prefs || {}, sent = u.sent || {};
  const d = vn(now), min = d.getUTCHours() * 60 + d.getUTCMinutes(), today = dayOf(now), yest = dayOf(now - 864e5), dow = d.getUTCDay();
  const on = k => pf[k] !== 0 && pf[k] !== false;
  for (const s of (Array.isArray(st.sched) ? st.sched : []).slice(0, 6)) {
    const dt = +s.at - now, key = 'sched:' + clip(s.code, 12);
    if (dt > 0 && dt <= 16 * 60e3 && on('sched') && !sent[key]) out.push({ k: 'sched', key, t: 'Phòng hẹn giờ sắp mở', b: (clip(s.t, 40) || 'Ván hẹn') + ' bắt đầu sau ' + Math.max(1, Math.round(dt / 60e3)) + ' phút', u: path('games/' + clip(s.g, 30) + '/#mk-' + clip(s.code, 12)) });
  }
  if (min < 9 * 60 || min >= 22 * 60) return out;
  const idle = now - (u.seen || 0), n = Object.keys(sent).filter(k => !k.startsWith('sched:')).length;
  if (idle < 20 * 60e3) return out;                      // đang dùng app thì khỏi nhắc
  if (idle > 3 * 864e5) {                                  // nghỉ lâu: chỉ rủ quay lại đúng 2 lần (3 ngày, 7 ngày) rồi im
    if (!on('back') || min < 19 * 60 + 30 || n) return out;
    const days = Math.floor(idle / 864e5), tag = days >= 7 ? 'back7' : 'back3';
    if ((days === 3 || days === 7) && (st.back || '') !== tag + ':' + dayOf(u.seen)) out.push({ k: 'back', key: 'back', mark: tag + ':' + dayOf(u.seen), t: days >= 7 ? 'Cả tuần rồi chưa làm ván nào!' : 'Lâu rồi không thấy bạn', b: days >= 7 ? 'Bạn bè vẫn đang chờ. Vào làm 1 ván nhé!' : 'Rảnh không? Làm 1 ván!', u: '' });
    return out;
  }
  if (n >= 2) return out;
  const dayUsed = sent.gift || sent.quest || sent.week, eveUsed = sent.streak || sent.fstreak || sent.chest;
  if (!dayUsed) {
    const q = st.q || {};
    if (dow === 1 && on('week') && st.wes > 0 && (u.st_t || 0) > now - 8 * 864e5 && (u.st_t || 0) < now - (min + 1) * 60e3) out.push({ k: 'week', key: 'week', t: 'Giải tuần đã chốt', b: 'Vào xem thứ hạng và nhận thưởng tuần', u: '' });
    else if (min >= 12 * 60 && on('gift') && st.gift !== today) out.push({ k: 'gift', key: 'gift', t: 'Quà hôm nay đang chờ', b: 'Vào nhận xu mỗi ngày, đừng để mất lượt', u: '' });
    else if (min >= 17 * 60 + 30 && on('quest') && q.day === today && q.n > q.done) out.push({ k: 'quest', key: 'quest', t: 'Còn ' + (q.n - q.done) + ' nhiệm vụ hôm nay', b: 'Làm nốt để nhận xu và EXP', u: '' });
  }
  if (!eveUsed && n + out.filter(x => x.k !== 'sched').length < 2) {
    const risk = st.s > 0 && st.pd === yest, fr = (Array.isArray(st.fs) ? st.fs : []).filter(x => x === yest).length, played = st.pd === today;
    if (risk && on('streak')) { if (min >= 20 * 60) out.push({ k: 'streak', key: 'streak', t: 'Chuỗi ' + st.s + ' ngày sắp mất!', b: 'Chơi 1 ván trước nửa đêm để giữ chuỗi', u: '' }); }
    else if (fr && !played && on('fstreak')) { if (min >= 20 * 60 + 30) out.push({ k: 'fstreak', key: 'fstreak', t: 'Chuỗi bạn bè sắp đứt', b: fr > 1 ? fr + ' chuỗi đang chờ bạn chơi hôm nay' : 'Rủ bạn làm 1 ván để giữ chuỗi', u: '' }); }
    else if (on('chest') && st.cd !== today && min >= chestMin(u.uid, today)) out.push({ k: 'chest', key: 'chest', t: 'Rương quà tối đã mở!', b: 'Vào mở rương nhận xu nào', u: '' });
  }
  return out;
}

/* ---------- Tin về trò chơi ----------
   Lọc tin-tuc.json: chỉ giữ tin cho phép đẩy, đã tới giờ, đăng chưa quá 48 giờ, chưa hết hạn, chữ và đường dẫn hợp lệ. Mới nhất đứng trước. */
export function cleanNews(j, now = Date.now()) {
  const l = Array.isArray(j) ? j : j && Array.isArray(j.tin) ? j.tin : [];
  return l.slice(0, 60).map(x => { if (!x || typeof x !== 'object') return null; const at = Date.parse(x.at), end = x.end ? Date.parse(x.end) : Infinity, g = /^[\w-]{1,40}$/.test(x.g || '') ? x.g : '';
    return { id: clip(x.id, 40), t: clip(x.t, 60), b: clip(x.b, 100), g, at, end, push: x.push === 1 || x.push === true }; })
    .filter(x => x && x.push && /^[\w-]+$/.test(x.id) && x.t && x.at <= now && now - x.at < 48 * 3600e3 && x.end > now).sort((a, b) => b.at - a.at);
}
/* Chọn tối đa 1 tin cho 1 người. u = {prefs, seen, sent (đã gửi hôm nay), news: [{id, t}] tin đã đẩy 30 ngày qua}.
   Không báo dồn: 9h-21h, đang mở app thì thôi, tối đa 1 tin/ngày và 3 tin/7 ngày, tính chung vào hạn 2 lời nhắc/ngày. */
export function pickNews(u, list, now = Date.now()) {
  const pf = u.prefs || {}, sent = u.sent || {}, had = u.news || [], d = vn(now), min = d.getUTCHours() * 60 + d.getUTCMinutes();
  if (!list.length || pf.news === 0 || pf.news === false || min < 9 * 60 || min >= 21 * 60) return null;
  if (now - (u.seen || 0) < 20 * 60e3) return null;
  if (Object.keys(sent).filter(k => !k.startsWith('sched:')).length >= 2 || had.some(x => dayOf(x.t) === dayOf(now)) || had.filter(x => now - x.t < 7 * 864e5).length >= 3) return null;
  const x = list.find(n => !had.some(h => h.id === n.id)); if (!x) return null;
  return { k: 'news', key: 'news', id: x.id, t: x.t, b: x.b, u: x.g ? path('games/' + x.g + '/') : '', im: x.g };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (url.pathname === '/' || url.pathname === '/health') return J({ ok: true, t: Date.now() });
    if (url.pathname.startsWith('/push/')) return env.PUSH.get(env.PUSH.idFromName('push-v1')).fetch(req);
    return new Response('Không có', { status: 404, headers: CORS });
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(env.PUSH.get(env.PUSH.idFromName('push-v1')).fetch('https://do/push/cron', { method: 'POST', headers: { 'x-cron': '1' } })); }
};

export class Push {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql; this.vapid = null;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS subs(ep TEXT PRIMARY KEY, uid TEXT, p256dh TEXT, auth TEXT, t INTEGER)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS subs_uid ON subs(uid)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY, name TEXT, prefs TEXT, st TEXT, seen INTEGER, st_t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sent(uid TEXT, day TEXT, k TEXT, PRIMARY KEY(uid, day, k))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS queue(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, payload TEXT, opt TEXT, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS news(uid TEXT, id TEXT, t INTEGER, PRIMARY KEY(uid, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rl(key TEXT PRIMARY KEY, t INTEGER, n INTEGER)`);
  }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.all(q, ...a)[0] || null; }
  async key() { if (this.vapid) return this.vapid; let v = await this.ctx.storage.get('vapid'); if (!v) { v = await vapidNew(); await this.ctx.storage.put('vapid', v); } return (this.vapid = v); }
  /* hạn mức: tối đa `max` lần trong `sec` giây cho 1 khoá */
  limit(key, sec, max = 1) { const now = Date.now(), r = this.one('SELECT t,n FROM rl WHERE key=?', key);
    if (!r || now - r.t > sec * 1000) { this.sql.exec('INSERT OR REPLACE INTO rl(key,t,n) VALUES(?,?,1)', key, now); return true; }
    if (r.n >= max) return false; this.sql.exec('UPDATE rl SET n=n+1 WHERE key=?', key); return true; }
  upUser(uid, b) {
    const u = this.one('SELECT * FROM users WHERE uid=?', uid) || {}, now = Date.now();
    const name = b.name != null ? clip(b.name, 24) : (u.name || '');
    let prefs = u.prefs || '{}'; if (b.prefs && typeof b.prefs === 'object') { const p = {}; for (const k of KINDS) if (b.prefs[k] === 0 || b.prefs[k] === false) p[k] = 0; prefs = JSON.stringify(p); }
    let st = u.st || '{}', st_t = u.st_t || 0;
    if (b.st && typeof b.st === 'object') { const old = JSON.parse(st), s = JSON.stringify(Object.assign({}, b.st, { back: old.back })); if (s.length < 4000) { st = s; st_t = now; } }
    this.sql.exec('INSERT OR REPLACE INTO users(uid,name,prefs,st,seen,st_t) VALUES(?,?,?,?,?,?)', uid, name, prefs, st, now, st_t);
  }
  enqueue(uid, payload, opt) { this.sql.exec('INSERT INTO queue(uid,payload,opt,t) VALUES(?,?,?,?)', uid, JSON.stringify(payload), JSON.stringify(opt || {}), Date.now()); }
  async kick() { if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 200); }
  /* gửi tối đa ~40 thông báo mỗi lượt (giới hạn số kết nối của Worker miễn phí), còn thì hẹn lượt sau */
  async alarm() {
    const v = await this.key(); let budget = 40;
    this.sql.exec('DELETE FROM queue WHERE t<?', Date.now() - 2 * 3600e3);
    while (budget > 0) {
      const q = this.one('SELECT * FROM queue ORDER BY id LIMIT 1'); if (!q) break;
      this.sql.exec('DELETE FROM queue WHERE id=?', q.id);
      const subs = this.all('SELECT * FROM subs WHERE uid=? ORDER BY t DESC LIMIT 5', q.uid);
      for (const s of subs) { budget--; const code = await wpSend(s, JSON.parse(q.payload), v, this.env.CONTACT || 'https://1vanbgvn.com/', JSON.parse(q.opt || '{}')); if (code === 404 || code === 410) this.sql.exec('DELETE FROM subs WHERE ep=?', s.ep); }
    }
    if (this.one('SELECT id FROM queue LIMIT 1')) await this.ctx.storage.setAlarm(Date.now() + 1000);
  }
  async news(now) { try { const r = await fetch((this.env.SITE || 'https://1vanbgvn.com/') + 'tin-tuc.json', { headers: { 'cache-control': 'no-cache' } }); return r.ok ? cleanNews(await r.json(), now) : []; } catch (e) { return []; } }
  async cron() {
    const now = Date.now(), today = dayOf(now), list = await this.news(now); let n = 0;
    this.sql.exec('DELETE FROM sent WHERE day<?', dayOf(now - 3 * 864e5)); this.sql.exec('DELETE FROM rl WHERE t<?', now - 864e5); this.sql.exec('DELETE FROM news WHERE t<?', now - 30 * 864e5);
    const rows = this.all('SELECT u.* FROM users u WHERE u.seen>? AND EXISTS(SELECT 1 FROM subs s WHERE s.uid=u.uid)', now - 30 * 864e5);
    for (const r of rows) {
      const sent = {}; for (const x of this.all('SELECT k FROM sent WHERE uid=? AND day=?', r.uid, today)) sent[x.k] = 1;
      let st = {}, prefs = {}; try { st = JSON.parse(r.st || '{}'); prefs = JSON.parse(r.prefs || '{}'); } catch (e) {}
      for (const m of remind({ uid: r.uid, st, prefs, sent, seen: r.seen, st_t: r.st_t }, now)) {
        this.sql.exec('INSERT OR IGNORE INTO sent(uid,day,k) VALUES(?,?,?)', r.uid, today, m.key);
        if (m.mark) { st.back = m.mark; this.sql.exec('UPDATE users SET st=? WHERE uid=?', JSON.stringify(st), r.uid); }
        this.enqueue(r.uid, { t: m.t, b: m.b, u: m.u || '', k: m.k, g: m.k }, { ttl: m.k === 'sched' ? 900 : 3 * 3600, topic: m.k }); n++; sent[m.key] = 1;
      }
      const w = list.length && pickNews({ prefs, sent, seen: r.seen, news: this.all('SELECT id,t FROM news WHERE uid=?', r.uid) }, list, now);
      if (w) { this.sql.exec('INSERT OR IGNORE INTO sent(uid,day,k) VALUES(?,?,?)', r.uid, today, w.key); this.sql.exec('INSERT OR REPLACE INTO news(uid,id,t) VALUES(?,?,?)', r.uid, w.id, now);
        this.enqueue(r.uid, { t: w.t, b: w.b, u: w.u, k: w.k, g: 'news-' + w.id, im: w.im }, { ttl: 12 * 3600, topic: 'news' }); n++; }
    }
    if (n) await this.kick(); return n;
  }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (p === '/push/key') return J({ key: (await this.key()).pub });
      if (p === '/push/cron') { if (req.headers.get('x-cron') !== '1' || url.hostname !== 'do') return J({ error: 'no' }, 403); return J({ ok: true, n: await this.cron() }); }
      if (req.method !== 'POST') return J({ error: 'POST' }, 405);
      const tok = await verifyToken(req.headers.get('authorization'), this.env), uid = tok.uid;
      const b = await req.json().catch(() => ({}));
      if (p === '/push/sub') {
        const s = b.sub || {}, k = s.keys || {};
        if (!/^https:\/\/[^\s]{10,500}$/.test(s.endpoint || '') || !k.p256dh || !k.auth) return J({ error: 'Đăng ký sai' }, 400);
        this.sql.exec('INSERT OR REPLACE INTO subs(ep,uid,p256dh,auth,t) VALUES(?,?,?,?,?)', s.endpoint, uid, String(k.p256dh).slice(0, 200), String(k.auth).slice(0, 60), Date.now());
        const old = this.all('SELECT ep FROM subs WHERE uid=? ORDER BY t DESC LIMIT -1 OFFSET 5', uid); for (const o of old) this.sql.exec('DELETE FROM subs WHERE ep=?', o.ep);
        this.upUser(uid, b);
        if (b.hello && this.limit('hello:' + uid, 3600)) { this.enqueue(uid, { t: 'Đã bật thông báo', b: 'Bạn bè rủ chơi hay có quà là 1 Ván báo ngay', u: '', k: 'hello', g: 'hello' }, { ttl: 600 }); await this.kick(); }
        return J({ ok: true });
      }
      if (p === '/push/unsub') { if (b.ep) this.sql.exec('DELETE FROM subs WHERE ep=? AND uid=?', String(b.ep), uid); else this.sql.exec('DELETE FROM subs WHERE uid=?', uid); return J({ ok: true }); }
      if (p === '/push/state') { this.upUser(uid, b); return J({ ok: true }); }
      if (p === '/push/send') {
        const k = String(b.k || ''), d = b.d && typeof b.d === 'object' ? b.d : {};
        if (!(k in SOCIAL)) return J({ error: 'Loại sai' }, 400);
        if (!this.limit('s:' + uid, 60, 40)) return J({ error: 'Gửi quá nhanh' }, 429);
        const me = this.one('SELECT name FROM users WHERE uid=?', uid), from = (me && me.name) || clip(b.name, 24);
        const tos = [...new Set([].concat(b.to || []).map(x => clip(x, 64)).filter(x => x && x !== uid))].slice(0, 10); let n = 0;
        const m = social(k, from, d); if (!m) return J({ ok: true, n: 0 });
        for (const to of tos) {
          const u = this.one('SELECT prefs FROM users WHERE uid=?', to); if (!u) continue;
          let pf = {}; try { pf = JSON.parse(u.prefs || '{}'); } catch (e) {} if (pf[PREF_OF[k]] === 0) continue;
          const rk = k === 'turn' ? 't:' + to + ':' + m.g : k === 'msg' ? 'm:' + uid + ':' + to + ':' + m.g : k + ':' + uid + ':' + to;
          if (!this.limit(rk, SOCIAL[k]) || !this.limit('in:' + to, 86400, 120)) continue;
          this.enqueue(to, { t: m.t, b: m.b, u: m.u || '', k: PREF_OF[k], g: m.g }, { ttl: k === 'turn' ? 120 : k === 'invite' ? 900 : 6 * 3600, urgency: 'high', topic: m.g }); n++;
        }
        if (n) await this.kick(); return J({ ok: true, n });
      }
      return J({ error: 'Không có' }, 404);
    } catch (e) { return J({ error: String(e && e.message || e) }, /đăng nhập|Token|khoá|ký|dự án|thuật/i.test(String(e && e.message)) ? 401 : 500); }
  }
}
