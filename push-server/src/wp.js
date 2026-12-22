/* Web Push thuần WebCrypto (RFC 8291 aes128gcm + VAPID RFC 8292) — chạy được trên Cloudflare Worker và Node. */
const te = new TextEncoder();
export const b64u = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const cat = (...xs) => { const n = xs.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let p = 0; for (const x of xs) { o.set(x, p); p += x.length; } return o; };
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
/* Tạo cặp khoá VAPID (lưu jwk riêng tư, đưa pub cho trình duyệt) */
export async function vapidNew() {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
  return { jwk, pub };
}
async function vapidAuth(endpoint, vapid, contact) {
  const aud = new URL(endpoint).origin;
  const head = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })));
  const key = await crypto.subtle.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head + '.' + body));
  return 'vapid t=' + head + '.' + body + '.' + b64u(sig) + ', k=' + vapid.pub;
}
/* Mã hoá nội dung cho 1 máy nhận: trả về thân tin (salt|rs|idlen|khoá công khai|bản mã) */
export async function encrypt(p256dh, auth, text) {
  const ua = unb64u(p256dh), secret = unb64u(auth);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const ikm = await hkdf(secret, ecdh, cat(te.encode('WebPush: info\0'), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([as.length]), as, ct);
}
/* Gửi 1 thông báo. Trả về mã HTTP (201 = xong; 404/410 = máy đã gỡ đăng ký) */
export async function send(sub, payload, vapid, contact, opt = {}) {
  const body = await encrypt(sub.p256dh, sub.auth, JSON.stringify(payload));
  const h = { authorization: await vapidAuth(sub.ep, vapid, contact), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(opt.ttl || 3600), urgency: opt.urgency || 'normal' };
  if (opt.topic) h.topic = String(opt.topic).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  try { const r = await fetch(sub.ep, { method: 'POST', headers: h, body }); return r.status; } catch (e) { return 0; }
}
