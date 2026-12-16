/* Cloudflare Worker: phát mã TURN tạm thời (hết hạn sau 24 giờ) cho người chơi đã đăng nhập.
   Khóa bí mật Metered chỉ nằm trong biến môi trường METERED_SECRET của Worker, không bao giờ xuống trình duyệt.
   Biến cần đặt trong Cloudflare: METERED_SECRET (Secret), METERED_HOST (vd 1vanboardgame.metered.live). */
const PROJECT = 'phiboardgames';
const ORIGINS = ['https://phihoang2608.github.io', 'https://1vanbgvn.com', 'https://www.1vanbgvn.com', 'https://1vanboardgame.com', 'https://www.1vanboardgame.com'];
const TTL = 86400;            // mã sống 24 giờ
const REUSE = 20 * 3600;      // dùng lại mã cũ trong 20 giờ
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let keys = null, keysAt = 0;

const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const json = (o, st, cors) => new Response(JSON.stringify(o), { status: st || 200, headers: Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, cors) });

async function verify(tok) {
  const p = (tok || '').split('.'); if (p.length !== 3) throw 'bad';
  const h = JSON.parse(new TextDecoder().decode(b64u(p[0]))), c = JSON.parse(new TextDecoder().decode(b64u(p[1])));
  if (h.alg !== 'RS256' || !h.kid) throw 'alg';
  if (!keys || Date.now() - keysAt > 3600e3) { const r = await fetch(JWKS); keys = (await r.json()).keys; keysAt = Date.now(); }
  const jwk = keys.find(k => k.kid === h.kid); if (!jwk) throw 'kid';
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  const now = Date.now() / 1000;
  if (!ok || c.aud !== PROJECT || c.iss !== 'https://securetoken.google.com/' + PROJECT || !c.sub || c.exp < now || c.iat > now + 300) throw 'claims';
  return c.sub;
}

export default {
  async fetch(req, env, ctx) {
    const o = req.headers.get('origin') || '';
    const cors = ORIGINS.includes(o) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'authorization', 'access-control-allow-methods': 'GET, OPTIONS', 'vary': 'origin' } : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!cors['access-control-allow-origin']) return json({ error: 'origin' }, 403);
    let uid; try { uid = await verify((req.headers.get('authorization') || '').replace(/^Bearer /, '')); } catch (e) { return json({ error: 'login' }, 401, cors); }
    const ck = new Request('https://turn-cache.local/' + encodeURIComponent(uid)), cache = caches.default;
    let hit = await cache.match(ck);
    if (hit) { const d = await hit.json(); return json(d, 200, cors); }
    const r = await fetch('https://' + env.METERED_HOST + '/api/v1/turn/credential?secretKey=' + encodeURIComponent(env.METERED_SECRET), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ expiryInSeconds: TTL, label: uid.slice(0, 40) }) });
    if (!r.ok) return json({ error: 'metered', status: r.status }, 502, cors);
    const m = await r.json();
    const d = { exp: Date.now() + REUSE * 1000, servers: [
      { urls: 'stun:stun.relay.metered.ca:80' },
      { urls: ['turn:global.relay.metered.ca:80', 'turn:global.relay.metered.ca:80?transport=tcp', 'turn:global.relay.metered.ca:443', 'turns:global.relay.metered.ca:443?transport=tcp'], username: m.username, credential: m.password } ] };
    ctx.waitUntil(cache.put(ck, new Response(JSON.stringify(d), { headers: { 'cache-control': 'max-age=' + REUSE } })));
    return json(d, 200, cors);
  }
};
