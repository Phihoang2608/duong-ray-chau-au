/* Xác thực token đăng nhập Firebase (ID token, RS256) bằng khoá công khai của Google. */
let JWKS = null, JWKS_T = 0;
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const dec = s => JSON.parse(new TextDecoder().decode(b64u(s)));
async function keys() {
  if (JWKS && Date.now() - JWKS_T < 3600e3) return JWKS;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  JWKS = (await r.json()).keys; JWKS_T = Date.now(); return JWKS;
}
export async function verifyToken(auth, env) {
  const raw = String(auth || '').replace(/^Bearer\s+/i, ''); if (!raw) throw new Error('Chưa đăng nhập');
  const [h, p, s] = raw.split('.'); if (!h || !p) throw new Error('Token sai');
  const H = dec(h), P = dec(p), proj = env.FB_PROJECT || 'phiboardgames', now = Date.now() / 1000;
  if (env.DEV === '1' && H.alg === 'none') return { uid: P.user_id || P.sub, raw, claims: P }; // trình giả lập Firebase (chỉ khi chạy thử)
  if (H.alg !== 'RS256') throw new Error('Sai thuật toán');
  if (P.aud !== proj || P.iss !== 'https://securetoken.google.com/' + proj) throw new Error('Sai dự án');
  if (!(P.exp > now) || !(P.iat <= now + 300) || !P.sub) throw new Error('Token hết hạn');
  const jwk = (await keys()).find(k => k.kid === H.kid); if (!jwk) throw new Error('Không thấy khoá');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
  if (!ok) throw new Error('Chữ ký sai');
  return { uid: P.sub, raw, claims: P };
}
