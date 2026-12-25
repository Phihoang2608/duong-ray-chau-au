/* Pet đồng hành của 1 Ván Board Game.
   Gồm: khu vực Pet trên trang chủ và sảnh chờ, bảng tương tác (thông tin, nhiệm vụ, gợi ý game,
   vòng quay, tủ đồ, thưởng chưa nhận), lời thoại theo trạng thái tài khoản, chăm sóc và trang bị.
   Dữ liệu lưu trong hồ sơ Firestore theo UID: prog.pet — đồng bộ giữa máy tính và điện thoại.
   Không có cơ chế Pet chết, không mất vật phẩm, không phạt vì nghỉ chơi. */
(function () {
  const P = window.PBG; if (!P || P.pet) return;
  const BASE = (function () { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : 'core/'; })();
  const ROOT = BASE.replace(/core\/$/, '');          // gốc web, để lấy assets/
  const D = () => window.PETDATA;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const $ = s => document.querySelector(s);
  const toast = (h, ms, b) => P.toast ? P.toast(h, ms, b) : 0;
  const DEF_NAME = 'Mộc';

  /* ngày theo giờ Việt Nam */
  const vnToday = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const vnMonday = () => { const d = new Date(Date.now() + 7 * 3600e3); const n = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

  /* quà khi Pet lên cấp */
  const LV_GIFT = { 3: [['ve', 1]], 5: [['it', 'f-banh-kem']], 8: [['it', 'h-no-hoa']],
    10: [['ve', 1], ['it', 's-sun']], 12: [['it', 'g-kinh-ram']], 15: [['it', 'k-khan-do']],
    18: [['ve', 2]], 20: [['it', 's-night']] };

  /* ================= TRẠNG THÁI ================= */
  function G() { return P.prog ? P.prog.G() : ((P.prof = P.prof || {}).prog = P.prof.prog || {}); }
  function S() {                                     // trạng thái Pet, tự vá thiếu
    const g = G(); const p = g.pet = g.pet || {};
    p.name = p.name || DEF_NAME; p.skin = p.skin || 'classic';
    p.lv = p.lv || 1; p.xp = p.xp || 0;
    p.eq = p.eq || {}; p.own = Array.isArray(p.own) ? p.own : [];
    p.food = p.food || {}; p.hist = Array.isArray(p.hist) ? p.hist : []; p.pend = Array.isArray(p.pend) ? p.pend : [];
    const t = vnToday();
    p.sp = p.sp || {}; if (p.sp.d !== t) { p.sp.d = t; p.sp.free = 1; }
    if (p.sp.tk == null) p.sp.tk = 0;
    if (p.fd !== t) { p.fd = t; p.fn = 0; }
    return p;
  }
  function save() { try { P.prog && P.prog.save && P.prog.save(); } catch (e) { } }
  function logged() { return !!(P.user && P.prof); }

  /* số lượt quay còn dùng được */
  const spins = () => { const p = S(); return (p.sp.free || 0) + (p.sp.tk || 0); };

  /* ================= VẬT PHẨM ================= */
  function has(id) { return S().own.indexOf(id) >= 0; }
  function addItem(id, n) {                          // trả về {dup:true, xu:n} nếu đã có (đồ mặc)
    const it = D().ITEMS[id]; if (!it) return null; const p = S();
    if (it.k === 'food') { p.food[id] = (p.food[id] || 0) + (n || 1); return { food: 1, n: n || 1 }; }
    if (has(id)) { const x = D().DUP_XU[it.r] || 20; P.prog && P.prog.wallet(x, 'Vật phẩm trùng: ' + it.n); return { dup: 1, xu: x }; }
    p.own.push(id); return { got: 1 };
  }
  /* ---- cầu nối máy chủ riêng: khi Worker đang bật thì số lượt quay lấy theo máy chủ ---- */
  const api = () => window.PBG_API || '';
  async function bank(path, body) {
    const tok = await P.user.getIdToken();
    const r = await fetch(api() + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error('bank ' + r.status);
    return r.json();
  }
  async function syncSpin() {                        // lấy lượt quay thật từ máy chủ
    if (!api() || !logged()) return;
    try { const j = await bank('/api/spin/state'); const p = S(); p.sp.free = j.free || 0; p.sp.tk = j.tk || 0; refresh(); } catch (e) { }
  }
  function addTicket(n) {
    const p = S(); n = n || 1;
    p.sp.tk = Math.max(0, (p.sp.tk || 0) + n);
    if (api() && logged()) bank('/api/spin/ticket', { n: n }).then(j => { if (j && j.tk != null) { p.sp.tk = j.tk; p.sp.free = j.free; save(); refresh(); } }).catch(() => { });
  }
  function addPetXp(n) {                             // cộng EXP Pet, tự lên cấp, quà bỏ vào mục chưa nhận
    const p = S(), DT = D(); let up = 0;
    p.xp += Math.max(0, Math.round(n || 0));
    while (p.lv < DT.PET_MAX && p.xp >= DT.petNeed(p.lv)) { p.xp -= DT.petNeed(p.lv); p.lv++; up++; giftFor(p.lv); }
    if (p.lv >= DT.PET_MAX) p.xp = Math.min(p.xp, DT.petNeed(DT.PET_MAX));
    return up;
  }
  function giftFor(lv) {
    (LV_GIFT[lv] || []).forEach(g => S().pend.push({ id: 'lv' + lv + '-' + g[0] + '-' + (g[1] || ''), k: g[0], v: g[1], t: Date.now(), why: 'Pet lên cấp ' + lv }));
  }

  /* ================= LỜI THOẠI =================
     Chọn câu hợp với tình hình tài khoản lúc đó, không lặp lại câu vừa nói. */
  let lastSay = '';
  function pick(a) { if (!a.length) return ''; for (let i = 0; i < 6; i++) { const s = a[(Math.random() * a.length) | 0]; if (s !== lastSay) return (lastSay = s); } return (lastSay = a[0]); }
  function gameName() {
    const L = (window.GAMES || []).filter(g => g.ready !== false);
    return L.length ? L[(Math.random() * L.length) | 0] : null;
  }
  function say(ctx) {
    const p = S(), lines = [];
    if (!logged()) return pick(['Chào bạn! Đăng nhập để mình đi chơi cùng bạn nhé.', 'Mình là ' + p.name + '. Đăng nhập là mình nhớ bạn luôn đó!']);
    const nm = (P.prof && P.prof.name) || 'bạn';
    if (ctx === 'click') lines.push('Bạn gọi mình à?', 'Hí hí, nhột quá!', 'Mình đây, cần gì nào?');
    if (spins() > 0) lines.push('Hôm nay bạn vẫn còn lượt quay may mắn đấy!', 'Vòng quay đang chờ bạn kìa, quay thử một lượt nhé?');
    let qdone = 0; try { qdone = P.prog.questBadge() || 0; } catch (e) { }
    if (qdone > 0) lines.push('Bạn đã hoàn thành nhiệm vụ rồi. Nhận thưởng thôi!', 'Có ' + qdone + ' phần thưởng nhiệm vụ chưa nhận nè.');
    if (p.pend.length) lines.push('Còn quà chưa nhận trong mục Phần thưởng đó nha.');
    const gm = gameName();
    if (gm) lines.push('Bạn đã thử ' + gm.title + ' chưa? Cùng chơi một ván nào!', 'Mình thấy ' + gm.title + ' vui lắm, chơi thử không?');
    if ((p.fn || 0) < D().FEED_DAY && Object.keys(p.food).some(k => p.food[k] > 0)) lines.push('Bụng mình hơi đói… cho mình ăn chút nhé?');
    lines.push('Chào ' + nm + '! Hôm nay mình chơi một ván nhé?', 'Mình là ' + p.name + ', bạn đồng hành của bạn đây!',
      'Chơi với bạn bè vui hơn nhiều đó, rủ ai đó đi!', 'Pet cấp ' + p.lv + ' rồi, cố lên nào!');
    return pick(lines);
  }

  /* ================= GIAO DIỆN ================= */
  const CSS = `
  .pet-row{margin:14px 0 4px}
  .pet-card{position:relative;max-width:880px;margin:0 auto;display:grid;grid-template-columns:186px 1fr;gap:14px;align-items:stretch;
    background:linear-gradient(160deg,#FFFBF2 0%,#FBF0DC 62%,#F4E3C6 100%);
    border:2px solid #E3CFA8;border-radius:22px;padding:14px 16px 14px 14px;
    box-shadow:0 10px 24px rgba(120,86,40,.12),inset 0 1px 0 #fff;overflow:hidden}
  .pet-card::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:20px;
    background:radial-gradient(130% 90% at 12% 0%,rgba(255,255,255,.7),transparent 58%)}
  .pet-stage{position:relative;height:208px;border-radius:18px;
    background:radial-gradient(120% 92% at 50% 8%,#FFFDF8 0%,#F7EAD2 60%,#EBD9B6 100%);
    border:2px solid #E6D3AE;box-shadow:inset 0 6px 16px rgba(150,110,56,.13);overflow:hidden;cursor:pointer}
  .pet-stage .pet-tap{position:absolute;left:0;right:0;bottom:7px;text-align:center;font-size:11.5px;color:#9C8A6E}
  .pet-side{display:flex;flex-direction:column;gap:9px;min-width:0;position:relative;z-index:1}
  .pet-info{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 18px;align-items:end;margin-top:auto}
  .pet-meta{min-width:0;max-width:430px}
  .pet-bubble{position:relative;background:#fff;border:2px solid #E6D3AE;border-radius:14px;padding:9px 90px 9px 12px;
    font-size:14.5px;color:#4A3A22;line-height:1.45;min-height:44px;box-shadow:0 3px 10px rgba(140,100,50,.08)}
  .pet-bubble::before{content:"";position:absolute;left:-9px;top:17px;width:0;height:0;
    border:8px solid transparent;border-right-color:#E6D3AE}
  .pet-bubble::after{content:"";position:absolute;left:-6px;top:17px;width:0;height:0;
    border:8px solid transparent;border-right-color:#fff}
  .pet-id{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .pet-id b{font-family:var(--display,inherit);font-size:19px;color:#6B4A1E}
  .pet-id .pn-ed{background:none;border:0;cursor:pointer;padding:2px;opacity:.6;line-height:0}
  .pet-id .pn-ed:hover{opacity:1}
  .pet-lv{background:#6B4A1E;color:#FFE7B8;font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px}
  .pet-bar{height:11px;border-radius:999px;background:#E6D3AE;overflow:hidden;box-shadow:inset 0 1px 3px rgba(120,86,40,.3)}
  .pet-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#5FC48B,#2E9C68);transition:width .5s}
  .pet-xp{font-size:11.5px;color:#8A7555}
  .pet-acts{display:flex;gap:8px;flex-wrap:wrap}
  .pet-acts button{position:relative;display:inline-flex;align-items:center;gap:7px;border:2px solid #E0C79C;
    background:linear-gradient(180deg,#FFFDF7,#F6E9CF);color:#6B4A1E;font-weight:700;font-size:13.5px;
    border-radius:12px;padding:8px 13px;cursor:pointer;transition:transform .08s,box-shadow .15s;box-shadow:0 2px 0 #E0C79C}
  .pet-acts button:hover{box-shadow:0 4px 10px rgba(140,100,50,.18)}
  .pet-acts button:active{transform:translateY(2px);box-shadow:0 0 0 #E0C79C}
  .pet-acts button.go{background:linear-gradient(180deg,#FFB745,#F08A1E);border-color:#D97A12;color:#fff;box-shadow:0 2px 0 #C96E0C}
  .pet-acts button img{width:19px;height:19px;object-fit:contain}
  .pet-acts em[hidden]{display:none}
  .pet-acts em{font-style:normal;background:#D94A3D;color:#fff;font-size:11px;font-weight:800;
    border-radius:999px;min-width:19px;height:19px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px}
  .pet-fold{position:absolute;top:9px;right:10px;z-index:2;border:0;background:rgba(255,255,255,.72);
    color:#8A7555;border-radius:9px;font-size:12px;padding:4px 9px;cursor:pointer;font-weight:600}
  .pet-fold:hover{background:#fff;color:#6B4A1E}
  .pet-row.fold .pet-card{grid-template-columns:1fr;padding:9px 12px}
  .pet-row.fold .pet-stage,.pet-row.fold .pet-side{display:none}
  .pet-mini{display:none;align-items:center;gap:10px;font-weight:700;color:#6B4A1E}
  .pet-row.fold .pet-mini{display:flex}
  .pet-mini img{width:26px;height:26px}
  .pet-mini button{margin-left:auto;border:2px solid #E0C79C;background:#FFFDF7;color:#6B4A1E;
    border-radius:10px;padding:5px 12px;font-weight:700;cursor:pointer}
  @media(max-width:860px){ .pet-info{grid-template-columns:1fr} .pet-meta{max-width:none} }
  @media(max-width:720px){
    .pet-card{grid-template-columns:118px 1fr;gap:10px;padding:10px 12px 10px 10px;border-radius:18px}
    .pet-bubble{padding-right:46px}
    .pet-fold{padding:3px 7px;font-size:0;line-height:0}
    .pet-fold::after{content:"▾";font-size:15px;line-height:1}
    .pet-row.fold .pet-fold::after{content:"▸"}
    .pet-stage .pet-tap{display:none}
    .pet-stage{height:146px;border-radius:14px}
    .pet-bubble{font-size:13px;padding:7px 10px;min-height:38px}
    .pet-id b{font-size:16px} .pet-acts button{font-size:12.5px;padding:7px 10px;gap:5px}
    .pet-acts button img{width:17px;height:17px}
  }

  /* ---- Pet ở sảnh chờ ---- */
  .pet-lb{display:flex;align-items:center;gap:10px;max-width:760px;margin:8px auto 0;padding:7px 11px 7px 7px;flex:0 0 auto;
    background:linear-gradient(160deg,#FFFBF2,#F6EAD4);border:2px solid #E3CFA8;border-radius:16px;
    box-shadow:0 5px 14px rgba(120,86,40,.12)}
  .pet-lb .pl-3d{position:relative;width:74px;height:80px;flex:0 0 auto;border-radius:12px;cursor:pointer;
    background:radial-gradient(120% 92% at 50% 8%,#FFFDF8,#EFE0C2);border:2px solid #E6D3AE}
  .pet-lb .pl-tx{flex:1;min-width:0}
  .pet-lb .pl-tx b{display:block;color:#6B4A1E;font-size:15px}
  .pet-lb .pl-tx span{display:block;color:#8A7555;font-size:13px;line-height:1.4}
  .pet-lb .pl-f{flex:0 0 auto;border:0;background:rgba(255,255,255,.75);color:#8A7555;border-radius:9px;
    width:28px;height:28px;cursor:pointer;font-size:15px;line-height:1}
  .pet-lb .pl-f::after{content:"▾"} .pet-lb.fold .pl-f::after{content:"▸"}
  .pet-lb.fold .pl-3d{display:none}
  @media(max-width:520px){ .pet-lb{gap:9px;padding:7px 10px 7px 7px} .pet-lb .pl-3d{width:66px;height:72px}
    .pet-lb .pl-tx span{font-size:12px} .pet-lb .pet-btn{padding:7px 11px;font-size:13px} }

  /* ---- bảng tương tác ---- */
  body.pet-open #pbg-ib,body.pet-open #pbg-fab,body.pet-open #msr-bub{display:none!important}
  .pet-ov{position:fixed;inset:0;z-index:9850;background:rgba(28,20,8,.55);backdrop-filter:blur(3px);
    display:none;align-items:center;justify-content:center;padding:16px}
  .pet-ov.open{display:flex}
  .pet-bx{position:relative;width:min(760px,100%);max-height:min(88vh,760px);display:flex;flex-direction:column;
    background:linear-gradient(170deg,#FFFCF4,#F7EBD6);border:2px solid #E3CFA8;border-radius:22px;
    box-shadow:0 24px 60px rgba(40,26,8,.4);overflow:hidden}
  .pet-bx>.x{position:absolute;top:10px;right:12px;z-index:3;border:0;background:rgba(255,255,255,.8);
    width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1;color:#6B4A1E;cursor:pointer}
  .pet-hd{display:flex;align-items:center;gap:12px;padding:14px 56px 12px 16px;border-bottom:2px solid #EBDCBF;background:#FFFDF7}
  .pet-hd .hv{width:52px;height:52px;border-radius:14px;background:#F3E6CC;border:2px solid #E6D3AE;flex:0 0 auto;position:relative;overflow:hidden}
  .pet-hd h3{margin:0;font-size:18px;color:#6B4A1E;font-family:var(--display,inherit)}
  .pet-hd small{color:#8A7555;font-size:12.5px}
  .pet-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;background:#FFFDF7;border-bottom:2px solid #EBDCBF}
  .pet-tabs button{flex:0 0 auto;border:2px solid #E6D3AE;background:#F7EDD9;color:#7A5C2E;font-weight:700;
    font-size:13.5px;border-radius:999px;padding:7px 14px;cursor:pointer;position:relative;white-space:nowrap}
  .pet-tabs button.on{background:#6B4A1E;border-color:#6B4A1E;color:#FFE7B8}
  .pet-tabs i.dot{position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#D94A3D;border:2px solid #FFFDF7}
  .pet-bd{padding:14px 16px 18px;overflow:auto;-webkit-overflow-scrolling:touch}
  .pet-h{font-weight:800;color:#6B4A1E;margin:14px 0 8px;font-size:14.5px}
  .pet-h:first-child{margin-top:0}
  .pet-sub{color:#8A7555;font-size:13px;margin:0 0 10px}
  .pet-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}
  .pit{position:relative;background:#fff;border:2px solid #E6D3AE;border-radius:14px;padding:9px 7px 8px;
    text-align:center;cursor:pointer;transition:transform .08s,box-shadow .15s}
  .pit:hover{box-shadow:0 5px 14px rgba(140,100,50,.18)}
  .pit:active{transform:translateY(2px)}
  .pit img{width:52px;height:52px;object-fit:contain;display:block;margin:0 auto 4px}
  .pit b{display:block;font-size:12.5px;color:#4A3A22;font-weight:700;line-height:1.3}
  .pit .rr{display:inline-block;font-size:10.5px;font-weight:800;border-radius:999px;padding:1px 7px;margin-top:3px}
  .pit .qn{position:absolute;top:5px;right:6px;background:#6B4A1E;color:#FFE7B8;font-size:11px;font-weight:800;
    border-radius:999px;padding:1px 7px}
  .pit.on{border-color:#2E9C68;box-shadow:0 0 0 3px rgba(46,156,104,.18)}
  .pit.lk{opacity:.45;filter:grayscale(.7)}
  .pit .eqd{position:absolute;top:5px;left:6px;background:#2E9C68;color:#fff;font-size:10.5px;font-weight:800;border-radius:999px;padding:1px 7px}
  .pet-ms{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #E6D3AE;border-radius:14px;padding:10px 12px;margin-bottom:9px}
  .pet-ms .mi{flex:1;min-width:0}
  .pet-ms b{display:block;font-size:14px;color:#4A3A22}
  .pet-ms .mb{height:9px;border-radius:999px;background:#EEE3CC;overflow:hidden;margin:6px 0 4px}
  .pet-ms .mb i{display:block;height:100%;background:linear-gradient(90deg,#FFC14F,#F08A1E)}
  .pet-ms small{color:#8A7555;font-size:12px}
  .pet-ms .mbtn{border:2px solid #D97A12;background:linear-gradient(180deg,#FFB745,#F08A1E);color:#fff;
    font-weight:800;border-radius:11px;padding:8px 14px;cursor:pointer;flex:0 0 auto;box-shadow:0 2px 0 #C96E0C}
  .pet-ms .mbtn:active{transform:translateY(2px);box-shadow:none}
  .pet-ms .mbtn.gh{background:#F2E8D4;border-color:#E0C79C;color:#8A7555;box-shadow:none}
  .pet-ms .mbtn[disabled]{opacity:.5;cursor:default}
  .pet-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .pet-bq{background:#fff;border:2px solid #E6D3AE;border-radius:14px;padding:11px 13px}
  .pet-bq b{color:#6B4A1E}
  .pn-in{width:100%;border:2px solid #E6D3AE;border-radius:11px;padding:9px 11px;font-size:15px;background:#fff;color:#4A3A22}
  .pet-btn{border:2px solid #D97A12;background:linear-gradient(180deg,#FFB745,#F08A1E);color:#fff;font-weight:800;
    border-radius:12px;padding:9px 16px;cursor:pointer;box-shadow:0 2px 0 #C96E0C;font-size:14px}
  .pet-btn:active{transform:translateY(2px);box-shadow:none}
  .pet-btn.gh{background:linear-gradient(180deg,#FFFDF7,#F3E7D0);border-color:#E0C79C;color:#6B4A1E;box-shadow:0 2px 0 #E0C79C}
  .pet-btn[disabled]{opacity:.5;cursor:default;transform:none}
  .pet-prev{position:relative;height:190px;border-radius:16px;border:2px solid #E6D3AE;overflow:hidden;
    background:radial-gradient(120% 92% at 50% 8%,#FFFDF8,#F0E0C2)}
  .pet-gm{display:flex;align-items:center;gap:11px;background:#fff;border:2px solid #E6D3AE;border-radius:14px;padding:9px 11px;margin-bottom:9px}
  .pet-gm img{width:56px;height:42px;object-fit:cover;border-radius:9px;background:#EEE3CC;flex:0 0 auto}
  .pet-gm .gi{flex:1;min-width:0} .pet-gm b{display:block;font-size:14.5px;color:#4A3A22}
  .pet-gm small{color:#8A7555;font-size:12px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pet-em{text-align:center;color:#9C8A6E;padding:26px 10px;font-size:13.5px}
  @media(max-width:560px){ .pet-row2{grid-template-columns:1fr} .pet-bd{padding:12px 12px 16px}
    .pet-grid{grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px} .pit img{width:44px;height:44px} }
  `.replace(/#9C8A6E/g, '#9C8A6E').replace(/#8A7555/g, '#8A7555').replace(/#9C8A6E/g, '#9C8A6E').replace(/#FFB745/g, '#FFB745');

  function injectCSS() {
    if (document.getElementById('pet-css')) return;
    const s = document.createElement('style'); s.id = 'pet-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- khu vực Pet ---------- */
  let card = null, pet3d = null, sayTm = 0;
  const FOLDK = 'pbg-pet-fold';

  function mount(host) {
    if (!host || card) return;
    injectCSS();
    const row = document.createElement('section');
    row.className = 'pet-row'; row.id = 'petRow'; row.setAttribute('aria-label', 'Pet đồng hành');
    row.innerHTML = `<div class="pet-card">
      <button class="pet-fold" data-pfold type="button">Thu gọn</button>
      <div class="pet-mini"><img src="${ROOT}brand/logo.webp" alt=""><span id="petMiniNm">Pet</span>
        <button data-pfold type="button">Mở Pet</button></div>
      <div class="pet-stage" id="petStage" role="button" tabindex="0" aria-label="Bấm vào Pet để mở bảng tương tác">
        <div class="pet-tap">Bấm vào mình nhé!</div></div>
      <div class="pet-side">
        <div class="pet-bubble" id="petSay">Chào bạn!</div>
        <div class="pet-info"><div class="pet-meta">
        <div class="pet-id"><b id="petNm">Mộc</b>
          <button class="pn-ed" data-pedit title="Đổi tên Pet" type="button">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A7555" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
          </button>
          <span class="pet-lv" id="petLv">Cấp 1</span></div>
        <div class="pet-bar"><i id="petBar" style="width:0%"></i></div>
        <div class="pet-xp" id="petXp">0 / 60 EXP</div></div>
        <div class="pet-acts">
          <button class="go" data-ptab="wheel" type="button"><img src="${ROOT}assets/pet/ve.webp" alt="">Vòng quay<em id="petSpN" hidden>0</em></button>
          <button data-ptab="quest" type="button"><img src="${ROOT}brand/ic/i-check.webp" alt="">Nhiệm vụ<em id="petQsN" hidden>0</em></button>
          <button data-ptab="bag" type="button"><img src="${ROOT}brand/ic/i-chest.webp" alt="">Tủ đồ</button>
        </div></div>
      </div></div>`;
    host.appendChild(row); card = row;

    row.querySelectorAll('[data-pfold]').forEach(b => b.onclick = () => {
      const f = !row.classList.contains('fold');
      row.classList.toggle('fold', f);
      try { localStorage.setItem(FOLDK, f ? '1' : ''); } catch (e) { }
      if (f) { if (pet3d) { pet3d.destroy && pet3d.destroy(); pet3d = null; } }
      else make3d();
    });
    const st = row.querySelector('#petStage');
    const tap = () => { if (pet3d) { pet3d.play('happy', 1300); pet3d.talk(900); } bubble(say('click')); setTimeout(() => openPanel('pet'), 260); };
    st.onclick = tap; st.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } };
    row.querySelector('[data-pedit]').onclick = e => { e.stopPropagation(); rename(); };
    row.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => openPanel(b.dataset.ptab));

    try { if (localStorage.getItem(FOLDK)) row.classList.add('fold'); } catch (e) { }
    if (!row.classList.contains('fold')) make3d();
    refresh();
    /* nói chuyện: lúc vào và sau đó thỉnh thoảng, không làm phiền liên tục */
    setTimeout(() => { bubble(say('hello')); }, 1200);
    clearInterval(sayTm); sayTm = setInterval(() => {
      if (document.hidden || !card || card.classList.contains('fold')) return;
      if (document.querySelector('.pet-ov.open')) return;
      bubble(say('idle'));
    }, 42000);
  }

  function make3d() {
    const host = card && card.querySelector('#petStage'); if (!host || pet3d) return;
    const go = () => {
      const p = S(); const lite = matchMedia('(max-width:720px)').matches || (navigator.deviceMemory || 4) <= 3;
      pet3d = window.PET3D.mount(host, { skin: p.skin, acc: acc3d(), lite: lite });
    };
    if (window.PET3D) go();
    else { const s = document.createElement('script'); s.src = BASE + 'pet3d.js?v=1'; s.onload = go; document.head.appendChild(s); }
  }
  function acc3d(eq) {                                 // đồ đang mặc -> cấu hình cho mô hình 3D
    const p = S(); eq = eq || p.eq; const out = {};
    ['hat', 'scarf', 'glass', 'suit'].forEach(k => {
      const it = D().ITEMS[eq[k]]; if (it && it.a3d) out[it.a3d.slot] = it.a3d;
    });
    return out;
  }
  function apply3d() { if (!pet3d || !pet3d.ready) return; const p = S();
    pet3d.setSkin(p.skin); const a = acc3d();
    ['hat', 'scarf', 'glass'].forEach(k => pet3d.setAcc(k, a[k] || null)); }

  function bubble(t) { const b = card && card.querySelector('#petSay'); if (!b || !t) return; b.textContent = t; if (pet3d) pet3d.talk(Math.min(2600, 420 + t.length * 42)); }

  function refresh() {
    if (!card) return; const p = S(), DT = D();
    const need = DT.petNeed(p.lv), max = p.lv >= DT.PET_MAX;
    card.querySelector('#petNm').textContent = p.name;
    const mn = card.querySelector('#petMiniNm'); if (mn) mn.textContent = p.name + ' · Cấp ' + p.lv;
    card.querySelector('#petLv').textContent = 'Cấp ' + p.lv + (max ? ' (tối đa)' : '');
    card.querySelector('#petBar').style.width = (max ? 100 : Math.min(100, p.xp / need * 100)) + '%';
    card.querySelector('#petXp').textContent = max ? 'Đã đạt cấp tối đa' : (p.xp + ' / ' + need + ' EXP Pet');
    const sp = card.querySelector('#petSpN'), n = spins();
    sp.hidden = !n; sp.textContent = n;
    let q = 0; try { q = P.prog.questBadge() || 0; } catch (e) { } q += p.pend.length;
    const qs = card.querySelector('#petQsN'); qs.hidden = !q; qs.textContent = q;
  }

  function rename() {
    if (!logged()) { P.openLogin && P.openLogin(); return; }
    const p = S();
    panel(`<h3>Đặt tên cho Pet</h3><p class="pet-sub">Tên dài tối đa 14 ký tự.</p>
      <input class="pn-in" id="pnIn" maxlength="14" value="${esc(p.name)}" placeholder="Tên Pet">
      <div style="display:flex;gap:9px;margin-top:12px"><button class="pet-btn" id="pnOk">Lưu tên</button>
      <button class="pet-btn gh" data-pclose>Để sau</button></div>`, { small: 1 });
    const i = $('#pnIn'); i && i.focus();
    $('#pnOk').onclick = () => {
      const v = (i.value || '').trim().slice(0, 14) || DEF_NAME;
      p.name = v; save(); refresh(); closePanel();
      if (pet3d) pet3d.play('happy', 1500);
      bubble('Từ giờ mình tên là ' + v + '. Cảm ơn bạn!');
    };
  }

  /* ================= BẢNG TƯƠNG TÁC ================= */
  let ov = null, curTab = 'pet';
  function shell() {
    if (ov) return ov;
    injectCSS();
    ov = document.createElement('div'); ov.className = 'pet-ov';
    ov.innerHTML = `<div class="pet-bx"><button class="x" data-pclose type="button" aria-label="Đóng">×</button>
      <div class="pet-hd"><div class="hv" id="petHv"></div><div><h3 id="petHn">Pet</h3><small id="petHs"></small></div></div>
      <div class="pet-tabs" id="petTabs"></div><div class="pet-bd" id="petBd"></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.closest('[data-pclose]')) closePanel();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) closePanel(); });
    return ov;
  }
  function panel(html, o) {                            // hộp thoại nhỏ dùng chung
    shell(); o = o || {};
    ov.querySelector('.pet-hd').style.display = o.small ? 'none' : '';
    ov.querySelector('#petTabs').style.display = o.small ? 'none' : '';
    ov.querySelector('.pet-bx').style.width = o.small ? 'min(420px,100%)' : '';
    ov.querySelector('#petBd').innerHTML = html;
    ov.classList.add('open'); document.body.classList.add('pet-open');
  }
  function closePanel() { if (ov) ov.classList.remove('open'); document.body.classList.remove('pet-open'); if (prev3d) { prev3d.destroy && prev3d.destroy(); prev3d = null; } }

  const TABS = [['pet', 'Pet'], ['quest', 'Nhiệm vụ'], ['sugg', 'Gợi ý chơi'], ['wheel', 'Vòng quay'], ['bag', 'Tủ đồ'], ['gift', 'Phần thưởng']];
  function openPanel(tab) {
    if (!logged()) { P.openLogin && P.openLogin(); return; }
    shell(); curTab = tab || 'pet';
    const p = S();
    ov.querySelector('.pet-hd').style.display = '';
    ov.querySelector('#petTabs').style.display = '';
    ov.querySelector('.pet-bx').style.width = '';
    const SK = (window.PET3D && window.PET3D.SKIN) || {};
    const col = '#' + ((SK[p.skin] || SK.classic || { body: 0x4FA8E8 }).body).toString(16).padStart(6, '0');
    ov.querySelector('#petHv').innerHTML = `<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      <circle cx="20" cy="14" r="8.2" fill="${col}"/>
      <path d="M20 37c-9 0-11.6-4.2-9.6-9.3 1.3-3.3 4-4.6 5.4-5.4h8.4c1.4.8 4.1 2.1 5.4 5.4C31.6 32.8 29 37 20 37z" fill="${col}"/>
      <circle cx="9" cy="25" r="3.6" fill="${col}"/><circle cx="31" cy="25" r="3.6" fill="${col}"/>
      <circle cx="17" cy="13.5" r="1.5" fill="#1B2742"/><circle cx="23" cy="13.5" r="1.5" fill="#1B2742"/>
      <path d="M17.5 17.5a3.2 3.2 0 0 0 5 0" stroke="#1B2742" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
    ov.querySelector('#petHn').textContent = p.name;
    ov.querySelector('#petHs').textContent = 'Cấp ' + p.lv + ' · ' + spins() + ' lượt quay · ' + (G().xu || 0) + ' xu';
    drawTabs(); drawBody();
    ov.classList.add('open'); document.body.classList.add('pet-open');
  }
  function drawTabs() {
    const p = S(); let q = 0; try { q = P.prog.questBadge() || 0; } catch (e) { }
    ov.querySelector('#petTabs').innerHTML = TABS.map(([k, n]) => {
      const dot = (k === 'quest' && q) || (k === 'wheel' && spins()) || (k === 'gift' && p.pend.length);
      return `<button data-pt="${k}" class="${curTab === k ? 'on' : ''}" type="button">${n}${dot ? '<i class="dot"></i>' : ''}</button>`;
    }).join('');
    ov.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { curTab = b.dataset.pt; drawTabs(); drawBody(); });
  }
  function drawBody() {
    const bd = ov.querySelector('#petBd');
    if (prev3d) { prev3d.destroy && prev3d.destroy(); prev3d = null; }
    bd.scrollTop = 0;
    ({ pet: tabPet, quest: tabQuest, sugg: tabSugg, wheel: tabWheel, bag: tabBag, gift: tabGift }[curTab] || tabPet)(bd);
  }

  /* ---------- tab: thông tin Pet + chăm sóc ---------- */
  let prev3d = null;
  function tabPet(bd) {
    const p = S(), DT = D(), need = DT.petNeed(p.lv), max = p.lv >= DT.PET_MAX;
    const foods = Object.keys(p.food).filter(k => p.food[k] > 0);
    const eqNames = ['hat', 'scarf', 'glass', 'suit'].map(k => p.eq[k] && DT.ITEMS[p.eq[k]] ? DT.ITEMS[p.eq[k]].n : null).filter(Boolean);
    bd.innerHTML = `<div class="pet-row2">
      <div><div class="pet-prev" id="petPrev"></div>
        <div style="display:flex;gap:8px;margin-top:9px;flex-wrap:wrap">
          <button class="pet-btn gh" data-pa="wave" type="button">Vẫy tay</button>
          <button class="pet-btn gh" data-pa="happy" type="button">Vui mừng</button>
          <button class="pet-btn gh" data-pa="sleep" type="button">Đi ngủ</button>
        </div></div>
      <div>
        <div class="pet-bq"><b>${esc(p.name)}</b> · Cấp ${p.lv}${max ? ' (tối đa)' : ''}
          <div class="pet-bar" style="margin:8px 0 4px"><i style="width:${max ? 100 : Math.min(100, p.xp / need * 100)}%"></i></div>
          <small style="color:#8A7555">${max ? 'Pet đã đạt cấp cao nhất' : p.xp + ' / ' + need + ' EXP Pet'}</small>
          <div style="margin-top:8px"><button class="pet-btn gh" data-pa="rename" type="button">Đổi tên</button></div>
        </div>
        <div class="pet-bq" style="margin-top:10px"><b>Đang mặc</b><br>
          <small style="color:#8A7555">${eqNames.length ? esc(eqNames.join(' · ')) : 'Chưa mặc gì cả — mở Tủ đồ để trang bị.'}</small></div>
        <div class="pet-bq" style="margin-top:10px"><b>Cho ăn</b> <small style="color:#8A7555">(còn ${DT.FEED_DAY - (p.fn || 0)} lần hôm nay)</small>
          <div class="pet-grid" style="margin-top:8px;grid-template-columns:repeat(auto-fill,minmax(88px,1fr))">
          ${foods.length ? foods.map(k => { const it = DT.ITEMS[k]; return `<div class="pit" data-feed="${k}"><span class="qn">×${p.food[k]}</span>
            <img src="${ROOT + it.img.replace(/^assets\//, 'assets/')}" alt=""><b>${esc(it.n)}</b>
            <span class="rr" style="color:${DT.RARITY[it.r].c};background:${DT.RARITY[it.r].bg}">+${it.exp} EXP</span></div>`; }).join('')
          : '<div class="pet-em" style="grid-column:1/-1">Chưa có thức ăn. Quay vòng quay để nhận nhé!</div>'}</div>
        </div></div></div>`;
    const host = bd.querySelector('#petPrev');
    const go = () => { prev3d = window.PET3D.mount(host, { skin: p.skin, acc: acc3d(), lite: matchMedia('(max-width:720px)').matches }); };
    if (window.PET3D) go(); else { const s = document.createElement('script'); s.src = BASE + 'pet3d.js?v=1'; s.onload = go; document.head.appendChild(s); }
    bd.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => {
      const k = b.dataset.pa;
      if (k === 'rename') return rename();
      if (prev3d) prev3d.play(k, k === 'sleep' ? 0 : 1800);
      if (pet3d) pet3d.play(k, k === 'sleep' ? 0 : 1800);
    });
    bd.querySelectorAll('[data-feed]').forEach(b => b.onclick = () => feed(b.dataset.feed));
  }
  function feed(id) {
    const p = S(), DT = D(), it = DT.ITEMS[id];
    if (!it || !(p.food[id] > 0)) return;
    if ((p.fn || 0) >= DT.FEED_DAY) { toast('Hôm nay Pet ăn đủ rồi, mai cho ăn tiếp nhé!'); return; }
    p.food[id]--; if (!p.food[id]) delete p.food[id]; p.fn = (p.fn || 0) + 1;
    const up = addPetXp(it.exp); save(); refresh();
    if (prev3d) prev3d.play('happy', 1800); if (pet3d) pet3d.play('happy', 1800);
    bubble(up ? 'Ngon quá! Mình lên cấp ' + p.lv + ' rồi!' : 'Ngon quá, cảm ơn bạn!');
    toast(up ? ('Pet lên cấp ' + p.lv + '!') : ('Pet nhận +' + it.exp + ' EXP'));
    drawTabs(); tabPet(ov.querySelector('#petBd'));
  }

  /* ---------- tab: nhiệm vụ (dùng lại hệ nhiệm vụ sẵn có của web) ---------- */
  function tabQuest(bd) {
    let M = null; try { M = P.prog.missions(); } catch (e) { }
    if (!M) { bd.innerHTML = '<div class="pet-em">Chưa tải được nhiệm vụ. Thử lại sau nhé.</div>'; return; }
    const row = m => `<div class="pet-ms"><div class="mi"><b>${esc(m.n)}</b>
        <div class="mb"><i style="width:${Math.min(100, m.p / m.t * 100)}%"></i></div>
        <small>${m.p}/${m.t} · thưởng ${m.xu} xu · ${m.xp} EXP</small></div>
      ${m.got ? '<button class="mbtn gh" disabled>Đã nhận</button>'
        : m.done ? `<button class="mbtn" data-claim="${m.id}" type="button">Nhận thưởng</button>`
        : '<button class="mbtn gh" data-play type="button">Chơi ngay</button>'}</div>`;
    bd.innerHTML = `<p class="pet-sub">Tiến độ tự cập nhật theo ván chơi thật. Ván bỏ dở hoặc tạo phòng rồi thoát không được tính.</p>
      <div class="pet-h">Nhiệm vụ hằng ngày <small style="font-weight:400;color:#8A7555">· làm mới 00:00 giờ Việt Nam</small></div>
      ${M.d.map(row).join('')}
      <div class="pet-h">Nhiệm vụ hằng tuần <small style="font-weight:400;color:#8A7555">· làm mới thứ Hai</small></div>
      ${M.w.map(row).join('')}
      ${M.wb.ready && !M.wb.got ? '<div class="pet-ms"><div class="mi"><b>Thưởng trọn bộ tuần</b><small>Hoàn thành cả 5 nhiệm vụ tuần</small></div><button class="mbtn" data-wb type="button">Nhận</button></div>' : ''}`;
    bd.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
      try { P.prog.missionClaim(b.dataset.claim); } catch (e) { }
      addTicket(1); save();                                   // mỗi nhiệm vụ xong tặng thêm 1 vé quay
      toast('Đã nhận thưởng nhiệm vụ và +1 vé quay!');
      if (pet3d) pet3d.play('happy', 1600); refresh(); drawTabs(); tabQuest(bd);
    });
    const wb = bd.querySelector('[data-wb]'); if (wb) wb.onclick = () => {
      try { P.prog.weekBonusClaim(); } catch (e) { } addTicket(2); save();
      toast('Nhận thưởng tuần và +2 vé quay!'); refresh(); drawTabs(); tabQuest(bd);
    };
    bd.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { closePanel(); curTab = 'sugg'; openPanel('sugg'); });
  }

  /* ---------- tab: gợi ý trò chơi ---------- */
  function tabSugg(bd) {
    const all = (window.GAMES || []).filter(g => g.ready !== false);
    if (!all.length) { bd.innerHTML = '<div class="pet-em">Chưa lấy được danh sách trò chơi.</div>'; return; }
    const seed = (P.user && P.user.uid || 'x') + vnToday();
    let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const pickN = [], used = {};
    while (pickN.length < Math.min(4, all.length)) { const j = h % all.length; if (!used[j]) { used[j] = 1; pickN.push(all[j]); } h = Math.floor(h / 7) + 13 + pickN.length; }
    const TH = window.THUMBS || {};
    bd.innerHTML = `<p class="pet-sub">Hôm nay mình gợi ý mấy trò này cho bạn. Chơi trò Pet gợi ý còn được tính nhiệm vụ nữa đó!</p>` +
      pickN.map(g => { const t = TH[g.id]; const img = (typeof t === 'string' && !/\.mp4$/.test(t)) ? t : ('games/' + g.id + '/assets/thumb.jpg');
        return `<div class="pet-gm"><img src="${ROOT + img}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
          <div class="gi"><b>${esc(g.title)}</b><small>${esc(g.players || '')}${g.desc ? ' · ' + esc(g.desc) : ''}</small></div>
          <a class="pet-btn" href="${ROOT}games/${g.id}/index.html">Chơi ngay</a></div>`; }).join('');
  }

  /* ---------- tab: vòng quay (nạp khi cần) ---------- */
  function tabWheel(bd) {
    bd.innerHTML = '<div class="pet-em">Đang mở vòng quay…</div>';
    const go = () => window.PETWHEEL.render(bd, API);
    if (window.PETWHEEL) go();
    else { const s = document.createElement('script'); s.src = BASE + 'wheel.js?v=1'; s.onload = go;
      s.onerror = () => bd.innerHTML = '<div class="pet-em">Không tải được vòng quay. Thử lại sau nhé.</div>'; document.head.appendChild(s); }
  }

  /* ---------- tab: tủ đồ ---------- */
  function tabBag(bd) {
    const p = S(), DT = D();
    const groups = [['hat', 'Mũ'], ['scarf', 'Khăn quàng cổ'], ['glass', 'Kính mắt'], ['suit', 'Trang phục'],
                    ['skin', 'Ngoại hình Pet'], ['frame', 'Khung ảnh đại diện'], ['fx', 'Hiệu ứng hồ sơ'], ['food', 'Thức ăn']];
    let html = `<div class="pet-row2"><div><div class="pet-prev" id="petPrev2"></div>
        <p class="pet-sub" style="margin-top:8px">Bấm vào món đồ để mặc thử — Pet đổi ngay tại đây.</p></div><div>`;
    let any = false;
    groups.forEach(([k, nm]) => {
      let ids = Object.keys(DT.ITEMS).filter(id => DT.ITEMS[id].k === k && (k === 'food' ? p.food[id] > 0 : has(id)));
      if (!ids.length) return; any = true;
      html += `<div class="pet-h">${nm}</div><div class="pet-grid">` + ids.map(id => {
        const it = DT.ITEMS[id], R = DT.RARITY[it.r], on = (k === 'skin') ? p.skin === it.skin : p.eq[k] === id;
        return `<div class="pit ${on ? 'on' : ''}" data-item="${id}">${on ? '<span class="eqd">Đang dùng</span>' : ''}
          ${k === 'food' ? `<span class="qn">×${p.food[id]}</span>` : ''}
          <img src="${ROOT + it.img}" alt=""><b>${esc(it.n)}</b>
          <span class="rr" style="color:${R.c};background:${R.bg}">${R.n}</span></div>`;
      }).join('') + '</div>';
    });
    if (!any) html += '<div class="pet-em">Tủ đồ còn trống. Quay vòng quay hoặc làm nhiệm vụ để có đồ nhé!</div>';
    html += '</div></div>';
    bd.innerHTML = html;
    const host = bd.querySelector('#petPrev2');
    const go = () => { prev3d = window.PET3D.mount(host, { skin: p.skin, acc: acc3d(), lite: matchMedia('(max-width:720px)').matches }); };
    if (window.PET3D) go(); else { const s = document.createElement('script'); s.src = BASE + 'pet3d.js?v=1'; s.onload = go; document.head.appendChild(s); }
    bd.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item, bd));
  }
  function useItem(id, bd) {
    const p = S(), DT = D(), it = DT.ITEMS[id]; if (!it) return;
    if (it.k === 'food') return feedFromBag(id, bd);
    if (it.k === 'skin') { p.skin = (p.skin === it.skin) ? 'classic' : it.skin; }
    else if (it.k === 'frame' || it.k === 'fx') { p.eq[it.k] = p.eq[it.k] === id ? '' : id; toast(p.eq[it.k] ? ('Đã dùng ' + it.n) : ('Đã bỏ ' + it.n)); }
    else { p.eq[it.k] = p.eq[it.k] === id ? '' : id; }
    save(); apply3d();
    if (prev3d && prev3d.ready) { prev3d.setSkin(p.skin); const a = acc3d(); ['hat', 'scarf', 'glass'].forEach(k => prev3d.setAcc(k, a[k] || null)); prev3d.play('happy', 1100); }
    if (pet3d) pet3d.play('happy', 1100);
    tabBag(bd);
  }
  function feedFromBag(id, bd) { feed(id); curTab = 'bag'; tabBag(bd); }

  /* ---------- tab: phần thưởng chưa nhận ---------- */
  function tabGift(bd) {
    const p = S(), DT = D();
    let M = null, mq = []; try { M = P.prog.missions(); mq = M.d.concat(M.w).filter(x => x.done && !x.got); } catch (e) { }
    let html = '';
    if (p.pend.length) {
      html += '<div class="pet-h">Quà của Pet</div>' + p.pend.map((g, i) => {
        const it = g.k === 'it' ? DT.ITEMS[g.v] : null;
        return `<div class="pet-ms"><div class="mi"><b>${it ? esc(it.n) : (g.v || 1) + ' vé quay'}</b><small>${esc(g.why || '')}</small></div>
          <button class="mbtn" data-pg="${i}" type="button">Nhận</button></div>`;
      }).join('');
    }
    if (mq.length) {
      html += '<div class="pet-h">Nhiệm vụ đã xong</div>' + mq.map(m =>
        `<div class="pet-ms"><div class="mi"><b>${esc(m.n)}</b><small>${m.xu} xu · ${m.xp} EXP · +1 vé quay</small></div>
         <button class="mbtn" data-claim2="${m.id}" type="button">Nhận thưởng</button></div>`).join('');
    }
    if (!html) html = '<div class="pet-em">Không còn phần thưởng nào chờ nhận.<br>Làm nhiệm vụ hoặc quay vòng quay để có thêm nhé!</div>';
    bd.innerHTML = html;
    bd.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => {
      const i = +b.dataset.pg, g = p.pend[i]; if (!g) return;
      p.pend.splice(i, 1);
      if (g.k === 've') { addTicket(g.v || 1); toast('Nhận ' + (g.v || 1) + ' vé quay!'); }
      else { const r = addItem(g.v, 1); const it = DT.ITEMS[g.v]; toast(r && r.dup ? ('Đã có ' + it.n + ', đổi thành ' + r.xu + ' xu') : ('Nhận ' + it.n + '!')); }
      save(); refresh(); if (pet3d) pet3d.play('happy', 1500); drawTabs(); tabGift(bd);
    });
    bd.querySelectorAll('[data-claim2]').forEach(b => b.onclick = () => {
      try { P.prog.missionClaim(b.dataset.claim2); } catch (e) { }
      addTicket(1); save(); toast('Đã nhận thưởng và +1 vé quay!');
      refresh(); drawTabs(); tabGift(bd);
    });
  }

  /* ================= API cho vòng quay dùng ================= */
  const API = {
    S, G, save, refresh, spins, addItem, addTicket, addPetXp, has,
    data: D, ROOT, esc, toast,
    wallet: (n, w) => P.prog && P.prog.wallet(n, w),
    petPlay: (m, ms) => { if (pet3d) pet3d.play(m, ms); },
    bubble, drawTabs: () => { try { drawTabs(); } catch (e) { } },
    user: () => P.user
  };

  /* ================= GẮN VÀO TRANG ================= */
  function host() {
    /* trang chủ: đặt ngay dưới khối rank, trên kho trò chơi — khu vực riêng, không đè gì cả */
    const rk = document.getElementById('rkHub'); if (rk && rk.parentNode) { const d = document.createElement('div'); rk.after(d); return d; }
    const lw = document.querySelector('.lower-row'); if (lw && lw.parentNode) { const d = document.createElement('div'); lw.before(d); return d; }
    const lb = document.getElementById('petHost'); if (lb) return lb;
    return null;
  }
  function start() {
    if (document.body.classList.contains('tb-game')) return;   // trong bàn chơi thì không hiện
    const h = host(); if (h) mount(h);
    lobbyHook();
  }

  /* ---------- Pet ở SẢNH CHỜ (phòng chờ của các game) ----------
     Gắn thành phần tử ANH EM của khung phòng chờ, nằm ngoài vùng vẽ lại của lobby-room.js,
     nên phòng chờ cập nhật bao nhiêu lần Pet cũng không bị dựng lại, không nháy, không nhảy bố cục.
     Khi ván bắt đầu thì khung phòng chờ biến mất kéo theo Pet — Pet không bao giờ đè lên bàn chơi. */
  let lbPet = null, lbTry = 0;
  function lobbyHook() {
    const R = window.PBGroom;
    if (!R) { if (lbTry++ < 40) setTimeout(lobbyHook, 250); return; }
    if (R.mount._pet) return;
    const o = R.mount;
    const w = function (box, h, on) { const r = o.apply(this, arguments); try { lobbyStrip(box); } catch (e) { } return r; };
    w._pet = 1; R.mount = w;
  }
  function lobbyStrip(box) {
    if (!box) return;
    /* Đặt dải Pet NGAY TRONG khung phòng chơi (.wr-pane.w-on) — nếu treo ngoài .tb-panel
       thì bị cắt mất vì khung đó cao cố định và overflow:hidden. */
    const host = box.querySelector('.wr-side .wr-pane.w-on') || box.querySelector('.wr-pane.w-on') || box;
    if (host.querySelector(':scope>.pet-lb')) return;
    injectCSS();
    const p = S(), d = document.createElement('div');
    d.className = 'pet-lb'; d.id = 'petLobby';
    let fold = false; try { fold = !!localStorage.getItem(FOLDK); } catch (e) { }
    if (fold) d.classList.add('fold');
    d.innerHTML = `<div class="pl-3d" id="petLb3d"></div>
      <div class="pl-tx"><b id="petLbNm">${esc(p.name)}</b><span id="petLbSay">Chúc bạn chơi vui nhé!</span></div>
      <button class="pet-btn" data-plb="wheel" type="button">Vòng quay</button>
      <button class="pl-f" data-plb="fold" type="button" aria-label="Thu gọn Pet"></button>`;
    host.appendChild(d);
    /* Cửa sổ thấp thì ẩn hẳn dải Pet để không đẩy nút "Bắt đầu ván" hay ô chat đi đâu. */
    const fit = () => { try {
      const pane = d.parentElement; if (!pane) return;
      d.style.display = 'none';
      /* chỗ trống = đáy khung phòng trừ đi đáy phần tử cuối cùng đang hiện */
      let low = pane.getBoundingClientRect().top;
      [].forEach.call(pane.children, c => { if (c === d) return;
        const r = c.getBoundingClientRect(); if (r.height > 0 && r.bottom > low) low = r.bottom; });
      const room = pane.getBoundingClientRect().bottom - low;
      d.style.display = (room >= 104) ? '' : 'none';
    } catch (e) { d.style.display = ''; } };
    fit();
    const ro2 = ('ResizeObserver' in window) ? new ResizeObserver(fit) : null;
    if (ro2) { try { ro2.observe(d.parentElement); } catch (e) { } }
    addEventListener('resize', fit, { passive: true });
    const h3 = d.querySelector('#petLb3d');
    const go = () => { if (d.classList.contains('fold') || lbPet) return;
      lbPet = window.PET3D.mount(h3, { skin: p.skin, acc: acc3d(), lite: true }); };
    const load = () => { if (window.PET3D) go(); else { const s2 = document.createElement('script'); s2.src = BASE + 'pet3d.js?v=1'; s2.onload = go; document.head.appendChild(s2); } };
    if (!fold) load();
    d.querySelectorAll('[data-plb]').forEach(b => b.onclick = () => {
      if (b.dataset.plb === 'fold') {
        const f = !d.classList.contains('fold'); d.classList.toggle('fold', f);
        try { localStorage.setItem(FOLDK, f ? '1' : ''); } catch (e) { }
        if (f) { if (lbPet) { lbPet.destroy && lbPet.destroy(); lbPet = null; } } else load();
      } else openPanel('wheel');
    });
    h3.onclick = () => openPanel('pet');
    setTimeout(() => { const e = d.querySelector('#petLbSay'); if (e) e.textContent = say('lobby'); }, 900);
  }

  P.pet = { open: openPanel, close: closePanel, refresh, S, mount, API, say, bubble,
    addItem, addTicket, addPetXp, spins };

  /* Sau khi hồ sơ về: vẽ lại thẻ, áp ngoại hình/phụ kiện, và trao nốt phần thưởng
     của lượt quay đã ghi nhận nhưng chưa trao xong (mất mạng hoặc tắt trang giữa chừng). */
  function afterLogin() {
    if (!logged()) return;
    const p = S();
    if (p.sp.pin && Date.now() - (p.sp.pin.t || 0) > 20000) {
      const s = D().WHEEL[p.sp.pin.i];
      if (s) {
        const inf = D().slotInfo(s);
        if (s.kind === 'xu') P.prog && P.prog.wallet(s.n, 'Vòng quay may mắn');
        else if (s.kind === 'exp') addPetXp(s.n);
        else if (s.kind === 've') addTicket(s.n);
        else addItem(s.it, 1);
        p.hist.unshift({ t: p.sp.pin.t || Date.now(), s: s.id }); if (p.hist.length > 30) p.hist.length = 30;
        setTimeout(() => toast('Lượt quay lần trước của bạn: ' + inf.n + ' — đã vào kho rồi nhé!'), 1400);
      }
      delete p.sp.pin; save();
    }
    refresh(); apply3d(); syncSpin();
  }
  let afterTm = 0;
  function sched() { clearTimeout(afterTm); afterTm = setTimeout(afterLogin, 1500); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('pbg-auth', sched);
  window.addEventListener('pbg-pc', refresh);
  if (logged()) sched(); else setTimeout(() => { if (logged()) sched(); }, 2500);
})();
