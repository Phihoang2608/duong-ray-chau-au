/* Ngân hàng xu (giai đoạn 2) + quản trị (giai đoạn 3)
   Một Durable Object duy nhất giữ sổ cái bằng SQLite: số dư xu, EXP, lịch sử giao dịch, hạn mức theo ngày.
   Người chơi không tự ghi số dư nữa: mọi thay đổi xu/EXP gửi lên đây, máy chủ kiểm tra hạn mức rồi mới cộng. */
import { verifyToken } from './auth.js';

const DAY = () => { const d = new Date(Date.now() + 7 * 3600e3); return d.toISOString().slice(0, 10); }; // ngày theo giờ Việt Nam
// Hạn mức cộng mỗi ngày theo loại (xu). Trừ xu thì luôn được (nhưng không âm).
export const CAPS = { table: 1000, ref: 2000, newbie: 200, other: 1500, xp: 4000 };
export function catOf(why) {
  const w = String(why || '');
  if (/^Rời bàn/.test(w)) return 'table';
  if (/Mời bạn|link mời/i.test(w)) return 'ref';
  if (/^Quà tân thủ/.test(w)) return 'newbie';
  return 'other';
}
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });

export class Bank {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY, name TEXT, av TEXT, xu INTEGER DEFAULT 0, xp INTEGER DEFAULT 0,
        banned INTEGER DEFAULT 0, newbie INTEGER DEFAULT 0, created INTEGER, seen INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tx(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, cid TEXT, n INTEGER, xp INTEGER, why TEXT, ok INTEGER, t INTEGER)`);
    this.sql.exec(`CREATE UNIQUE INDEX IF NOT EXISTS tx_cid ON tx(uid, cid)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS tx_uid ON tx(uid, id)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily(uid TEXT, day TEXT, cat TEXT, n INTEGER, PRIMARY KEY(uid, day, cat))`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS u_xu ON users(xu)`); this.sql.exec(`CREATE INDEX IF NOT EXISTS u_xp ON users(xp)`);
  }
  one(q, ...a) { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; }
  user(uid) { return this.one('SELECT * FROM users WHERE uid=?', uid); }
  isAdmin(tok) { const L = k => String(this.env[k] || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    return L('ADMIN_UIDS').includes(String(tok.uid).toLowerCase()) || (!!tok.claims.email && (tok.claims.email_verified !== false || this.env.DEV === '1') && L('ADMIN_EMAILS').includes(String(tok.claims.email).toLowerCase())); }
  async ensure(tok, body) {
    let u = this.user(tok.uid);
    if (!u) {
      // lần đầu: lấy số dư cũ từ Firestore (đọc bằng chính token của người chơi), giới hạn 20.000 xu
      let xu = 0, xp = 0, s0 = 0;
      try {
        const host = this.env.FS_HOST || 'https://firestore.googleapis.com';
        const r = await fetch(`${host}/v1/projects/${this.env.FB_PROJECT || 'phiboardgames'}/databases/(default)/documents/users/${tok.uid}`, { headers: { authorization: 'Bearer ' + tok.raw } });
        if (r.ok) { const d = await r.json(); const p = d.fields && d.fields.prog && d.fields.prog.mapValue && d.fields.prog.mapValue.fields;
          if (p) { xu = +((p.xu && (p.xu.integerValue || p.xu.doubleValue)) || 0); xp = +((p.xp && (p.xp.integerValue || p.xp.doubleValue)) || 0); s0 = p.s0 ? 1 : 0; } }
      } catch (e) {}
      xu = Math.max(0, Math.min(20000, Math.round(xu))); xp = Math.max(0, Math.min(500000, Math.round(xp)));
      this.sql.exec('INSERT INTO users(uid,name,av,xu,xp,newbie,created,seen) VALUES(?,?,?,?,?,?,?,?)', tok.uid, String(body.name || '').slice(0, 40), String(body.av || '').slice(0, 200), xu, xp, s0, Date.now(), Date.now());
      u = this.user(tok.uid);
    } else if (body.name || body.av) {
      this.sql.exec('UPDATE users SET name=COALESCE(?,name), av=COALESCE(?,av), seen=? WHERE uid=?', body.name ? String(body.name).slice(0, 40) : null, body.av ? String(body.av).slice(0, 200) : null, Date.now(), tok.uid);
      u = this.user(tok.uid);
    }
    return u;
  }
  used(uid, day, cat) { const r = this.one('SELECT n FROM daily WHERE uid=? AND day=? AND cat=?', uid, day, cat); return r ? r.n : 0; }
  addUsed(uid, day, cat, n) { this.sql.exec('INSERT INTO daily(uid,day,cat,n) VALUES(?,?,?,?) ON CONFLICT(uid,day,cat) DO UPDATE SET n=n+excluded.n', uid, day, cat, n); }
  // áp một giao dịch, trả về số thực nhận
  apply(u, t) {
    const cid = String(t.id || '').slice(0, 40); if (!cid) return null;
    if (this.one('SELECT id FROM tx WHERE uid=? AND cid=?', u.uid, cid)) return { dup: 1 };
    let n = Math.round(+t.n || 0), xp = Math.max(0, Math.round(+t.xp || 0)); const why = String(t.why || '').slice(0, 80), day = DAY();
    let ok = 1;
    if (u.banned) { n = Math.min(0, n); xp = 0; ok = 0; }
    if (n > 0) {
      const cat = catOf(why);
      if (cat === 'newbie') { if (u.newbie) n = 0; else { n = Math.min(n, CAPS.newbie); this.sql.exec('UPDATE users SET newbie=1 WHERE uid=?', u.uid); u.newbie = 1; } }
      else if (cat === 'ref') { const all = this.one("SELECT COALESCE(SUM(n),0) s FROM daily WHERE uid=? AND cat='ref'", u.uid).s; n = Math.max(0, Math.min(n, CAPS.ref - all)); if (n) this.addUsed(u.uid, day, 'ref', n); }
      else { const left = CAPS[cat] - this.used(u.uid, day, cat); n = Math.max(0, Math.min(n, left)); if (n) this.addUsed(u.uid, day, cat, n); }
      if (n < Math.round(+t.n || 0)) ok = 0;
    }
    if (n < 0) n = -Math.min(-n, u.xu);
    if (xp > 0) { const left = CAPS.xp - this.used(u.uid, day, 'xp'); const g = Math.max(0, Math.min(xp, left)); if (g < xp) ok = 0; xp = g; if (xp) this.addUsed(u.uid, day, 'xp', xp); }
    u.xu += n; u.xp += xp;
    this.sql.exec('UPDATE users SET xu=?, xp=?, seen=? WHERE uid=?', u.xu, u.xp, Date.now(), u.uid);
    this.sql.exec('INSERT INTO tx(uid,cid,n,xp,why,ok,t) VALUES(?,?,?,?,?,?,?)', u.uid, cid, n, xp, why, ok, Date.now());
    return { n, xp, ok };
  }
  pub(u) { return { uid: u.uid, xu: u.xu, xp: u.xp, banned: !!u.banned, day: DAY(), caps: CAPS,
    used: Object.fromEntries(['table', 'other', 'xp'].map(c => [c, this.used(u.uid, DAY(), c)])) }; }
  async fetch(req) {
    const url = new URL(req.url), path = url.pathname;
    let body = {}; if (req.method === 'POST') { try { body = await req.json(); } catch (e) {} }
    if (path === '/api/top') {
      const k = url.searchParams.get('k') === 'xp' ? 'xp' : 'xu';
      const rows = this.sql.exec(`SELECT uid,name,av,xu,xp FROM users WHERE banned=0 ORDER BY ${k} DESC LIMIT 50`).toArray();
      return J({ k, rows });
    }
    let tok; try { tok = await verifyToken(req.headers.get('authorization'), this.env); } catch (e) { return J({ err: 'auth', msg: String(e.message || e) }, 401); }
    if (path === '/api/whoami') return J({ uid: tok.uid, email: tok.claims.email || '', admin: this.isAdmin(tok) });
    if (path === '/api/me') { const u = await this.ensure(tok, body); return J(this.pub(u)); }
    if (path === '/api/tx') {
      const u = await this.ensure(tok, body); const list = Array.isArray(body.tx) ? body.tx.slice(0, 50) : [];
      const res = list.map(t => ({ id: t.id, r: this.apply(u, t) }));
      return J(Object.assign(this.pub(u), { res }));
    }
    if (path.startsWith('/api/admin/')) {
      if (!this.isAdmin(tok)) return J({ err: 'forbidden' }, 403);
      if (path === '/api/admin/stats') {
        const day = DAY(), since = Date.now() - 864e5;
        return J({ users: this.one('SELECT COUNT(*) c FROM users').c, active24h: this.one('SELECT COUNT(*) c FROM users WHERE seen>?', since).c,
          banned: this.one('SELECT COUNT(*) c FROM users WHERE banned=1').c, totalXu: this.one('SELECT COALESCE(SUM(xu),0) s FROM users').s,
          earnedToday: this.one("SELECT COALESCE(SUM(n),0) s FROM daily WHERE day=? AND cat!='xp'", day).s,
          capped24h: this.one('SELECT COUNT(*) c FROM tx WHERE ok=0 AND t>?', since).c });
      }
      if (path === '/api/admin/users') {
        const q = '%' + String(url.searchParams.get('q') || '') + '%', ord = url.searchParams.get('o') === 'xu' ? 'xu DESC' : 'seen DESC';
        return J({ rows: this.sql.exec(`SELECT uid,name,av,xu,xp,banned,created,seen FROM users WHERE name LIKE ? OR uid LIKE ? ORDER BY ${ord} LIMIT 100`, q, q).toArray() });
      }
      if (path === '/api/admin/user') {
        const uid = String(url.searchParams.get('uid') || body.uid || ''); let u = this.user(uid); if (!u) return J({ err: 'notfound' }, 404);
        if (req.method === 'POST') {
          if (body.xu != null) { const v = Math.max(0, Math.round(+body.xu || 0)); this.sql.exec('INSERT INTO tx(uid,cid,n,xp,why,ok,t) VALUES(?,?,?,?,?,?,?)', uid, 'admin-' + Date.now(), v - u.xu, 0, 'Quản trị chỉnh xu: ' + String(body.why || '').slice(0, 60), 1, Date.now()); this.sql.exec('UPDATE users SET xu=? WHERE uid=?', v, uid); }
          if (body.banned != null) this.sql.exec('UPDATE users SET banned=? WHERE uid=?', body.banned ? 1 : 0, uid);
          u = this.user(uid);
        }
        return J({ user: u, tx: this.sql.exec('SELECT n,xp,why,ok,t FROM tx WHERE uid=? ORDER BY id DESC LIMIT 60', uid).toArray() });
      }
    }
    return J({ err: 'notfound' }, 404);
  }
}
