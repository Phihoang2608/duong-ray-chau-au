/* BỘ KHUNG DÙNG CHUNG — core/caidat.js: bảng Cài đặt cho người chơi (âm thanh + màn hình)
   Dùng được ở mọi game và ở trang chủ. Mở bằng window.PBGcd.open().
   Lựa chọn lưu ở localStorage 'pbg-cd' nên đổi máy vẫn giữ trên cùng trình duyệt. */
(function () {
  if (window.PBGcd) return;

  var KEY = 'pbg-cd';
  var MAC = { sang: 'Sáng', toi: 'Tối', mat: 'Bảo vệ mắt' };
  var MD = {
    am: 1, amV: 55,          /* âm thanh chung + âm lượng chung */
    hu: 1, huV: 80,          /* hiệu ứng âm thanh (bài, quân cờ, xu…) */
    nh: 1, nhV: 30,          /* nhạc nền trong game */
    luot: 1,                 /* tiếng báo khi đến lượt */
    giong: 1,                /* giọng người đọc "Đến lượt bạn" */
    rung: 1,                 /* rung điện thoại khi đến lượt */
    man: 'sang', sangV: 100, /* màn hình + độ sáng */
    thuc: 0                  /* giữ màn hình luôn sáng */
  };

  var S = load();
  function load() {
    var o = {}, i;
    for (i in MD) o[i] = MD[i];
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || '{}');
      for (i in MD) if (r[i] !== undefined && r[i] !== null) o[i] = r[i];
    } catch (e) { }
    if (!MAC[o.man]) o.man = MD.man;
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------- ÁP DỤNG ÂM THANH ---------- */
  function fxBus() {
    if (typeof SFX === 'undefined' || !SFX.ctx) return null;
    if (!SFX.fx) { try { SFX.fx = SFX.ctx.createGain(); SFX.fx.gain.value = 1; SFX.fx.connect(SFX.master); } catch (e) { return null; } }
    return SFX.fx;
  }
  function apAm() {
    if (typeof SFX === 'undefined') return;
    try {
      SFX.on = !!S.am;                                   /* cũng kéo nhạc nền theo, xem audio.js */
      if (SFX.master) SFX.master.gain.value = (+S.amV || 0) / 100;
      var f = fxBus(); if (f) f.gain.value = S.hu ? (+S.huV || 0) / 100 : 0;
      SFX.nhacTat = !S.nh;                               /* audio.js đọc cờ này khi chỉnh nhạc */
      SFX.nhacVol = (+S.nhV || 0) / 100;
      if (window.PBGaudio && PBGaudio.vol) PBGaudio.vol();
    } catch (e) { }
  }

  /* ---------- ÁP DỤNG MÀN HÌNH ---------- */
  function lop() {
    var d = document.getElementById('pbg-man');
    if (!d) {
      d = document.createElement('div'); d.id = 'pbg-man';
      d.setAttribute('aria-hidden', 'true');
      (document.body || document.documentElement).appendChild(d);
    }
    return d;
  }
  function apMan() {
    var d = lop(), v = Math.max(30, Math.min(100, +S.sangV || 100));
    var toi = (100 - v) / 100;                            /* thanh độ sáng: kéo xuống là phủ thêm màu tối */
    if (S.man === 'toi') {
      d.style.background = 'rgba(0,0,0,' + Math.min(.72, toi + .34).toFixed(3) + ')';
    } else if (S.man === 'mat') {
      d.style.background = 'rgba(255,176,74,' + (.16 + toi * .22).toFixed(3) + ')';
    } else {
      d.style.background = toi > 0 ? 'rgba(0,0,0,' + toi.toFixed(3) + ')' : 'transparent';
    }
    d.style.display = (S.man === 'sang' && toi <= 0) ? 'none' : 'block';
  }

  /* ---------- GIỮ MÀN HÌNH LUÔN SÁNG ---------- */
  var kho = null;
  function apThuc() {
    try {
      if (!('wakeLock' in navigator)) return;
      if (S.thuc && !kho && !document.hidden) {
        navigator.wakeLock.request('screen').then(function (k) {
          kho = k; k.addEventListener('release', function () { kho = null; });
        }).catch(function () { });
      } else if (!S.thuc && kho) { try { kho.release(); } catch (e) { } kho = null; }
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.thuc && !kho) apThuc(); });

  function apDung() { apAm(); apMan(); apThuc(); }

  /* ---------- RUNG + TIẾNG BÁO LƯỢT ---------- */
  function rung() { try { if (S.rung && navigator.vibrate) navigator.vibrate([18, 60, 18]); } catch (e) { } }

  /* ---------- GIAO DIỆN ---------- */
  var CSS = [
    '#pbg-man{position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:none}',
    '.cd-ov{position:fixed;inset:0;z-index:9960;background:rgba(28,22,40,.46);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;padding:14px}',
    '.cd-ov.show{display:flex}',
    /* nền sáng, trắng như các bảng khác của web */
    '.cd-win{width:min(460px,100%);max-height:min(86dvh,640px);display:flex;flex-direction:column;border-radius:18px;overflow:hidden;',
    'background:#fff;border:1px solid rgba(120,110,170,.18);box-shadow:0 18px 50px rgba(30,20,60,.22);color:#1d1b2e;font-family:"Times New Roman",Times,serif}',
    '.cd-hd{display:flex;align-items:center;gap:10px;padding:13px 16px;border-bottom:1px solid rgba(120,110,170,.18);flex:0 0 auto;background:#fff}',
    '.cd-hd h3{margin:0;font-size:20px;color:#1d1b2e;font-weight:700;flex:1}',
    '.cd-x{width:32px;height:32px;border-radius:9px;border:1px solid rgba(120,110,170,.2);background:#f6f4fb;color:#555268;font-size:18px;line-height:1;cursor:pointer;touch-action:manipulation;flex:0 0 auto}',
    '.cd-bd{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 16px 16px;background:#fff}',
    '.cd-sec{margin:10px 0 2px;font-size:12.5px;letter-spacing:.07em;text-transform:uppercase;color:#8b889c;font-weight:700}',
    '.cd-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(120,110,170,.14)}',
    '.cd-row:last-child{border-bottom:0}',
    '.cd-lb{flex:1;min-width:0;font-size:15.5px;line-height:1.35;color:#1d1b2e}',
    '.cd-lb small{display:block;font-size:12.5px;color:#8b889c;margin-top:1px}',
    /* công tắc bật/tắt */
    '.cd-sw{flex:0 0 auto;width:50px;height:28px;border-radius:999px;border:1px solid rgba(120,110,170,.22);background:#e8e5f1;position:relative;cursor:pointer;touch-action:manipulation;padding:0}',
    '.cd-sw::after{content:"";position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(30,20,60,.26);transition:transform .16s ease}',
    '.cd-sw[aria-checked="true"]{background:#d2a93a;border-color:#c9a227}',
    '.cd-sw[aria-checked="true"]::after{transform:translateX(22px)}',
    '.cd-bug{flex:0 0 auto;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid rgba(120,110,170,.3);background:#f4f1fb;color:#1d1b2e;font:600 14px inherit;font-family:inherit;cursor:pointer;touch-action:manipulation}',
    /* thanh kéo */
    '.cd-sl{display:flex;align-items:center;gap:10px;padding:2px 0 10px}',
    '.cd-sl input[type=range]{flex:1;min-width:0;height:26px;accent-color:#c9a227;touch-action:manipulation}',
    '.cd-sl b{flex:0 0 46px;text-align:right;font-size:14px;color:#555268;font-weight:600;font-variant-numeric:tabular-nums}',
    '.cd-sl.off b{opacity:.42}.cd-sl.off input{opacity:.38}',
    /* ba nút màn hình */
    '.cd-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px 0 10px}',
    '.cd-seg button{padding:10px 4px;border-radius:11px;border:1px solid rgba(120,110,170,.22);background:#f6f4fb;color:#555268;font-size:15px;font-family:inherit;cursor:pointer;touch-action:manipulation}',
    '.cd-seg button[aria-pressed="true"]{background:#d2a93a;border-color:#c9a227;color:#2a2112;font-weight:700}',
    '.cd-ft{flex:0 0 auto;padding:11px 16px;border-top:1px solid rgba(120,110,170,.18);display:flex;gap:9px;background:#fff}',
    '.cd-ft button{flex:1;padding:11px;border-radius:12px;border:1px solid rgba(120,110,170,.22);background:#f6f4fb;color:#555268;font-size:15.5px;font-family:inherit;cursor:pointer;touch-action:manipulation}',
    '.cd-ft .pri{background:#d2a93a;border-color:#c9a227;color:#2a2112;font-weight:700}',
    '@media (max-width:420px){.cd-win{max-height:92dvh}.cd-lb{font-size:15px}}'
  ].join('');

  var cssDone = false;
  function themCSS() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'pbg-cd-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ov = null;
  function dong() { if (ov) ov.classList.remove('show'); }

  function cong(lb, sub, key, khi) {
    var r = document.createElement('div'); r.className = 'cd-row';
    r.innerHTML = '<div class="cd-lb">' + lb + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cd-sw'; b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', S[key] ? 'true' : 'false');
    b.setAttribute('aria-label', lb.replace(/<[^>]+>/g, ''));
    b.onclick = function () {
      S[key] = S[key] ? 0 : 1; b.setAttribute('aria-checked', S[key] ? 'true' : 'false');
      save(); apDung(); if (khi) khi(); ve();
    };
    r.appendChild(b); return r;
  }

  function thanh(key, min, max, dv, tat) {
    var w = document.createElement('div'); w.className = 'cd-sl' + (tat ? ' off' : '');
    var i = document.createElement('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = 1; i.value = S[key];
    i.disabled = !!tat;
    var b = document.createElement('b'); b.textContent = S[key] + dv;
    i.oninput = function () { S[key] = +i.value; b.textContent = S[key] + dv; save(); apDung(); };
    w.appendChild(i); w.appendChild(b); return w;
  }

  function muc(t) { var d = document.createElement('div'); d.className = 'cd-sec'; d.textContent = t; return d; }

  function ve() {
    var bd = ov.querySelector('.cd-bd');
    bd.innerHTML = '';
    var tatHet = !S.am;

    bd.appendChild(muc('Âm thanh'));
    bd.appendChild(cong('Âm thanh', 'Tắt cái này là tắt hết tiếng trong game', 'am'));
    bd.appendChild(thanh('amV', 0, 100, '%', tatHet));

    bd.appendChild(cong('Hiệu ứng âm thanh', 'Tiếng đánh bài, đi quân, ăn xu, thắng thua', 'hu'));
    bd.appendChild(thanh('huV', 0, 100, '%', tatHet || !S.hu));

    bd.appendChild(cong('Nhạc nền trong game', 'Nhạc chạy nhẹ suốt ván', 'nh'));
    bd.appendChild(thanh('nhV', 0, 100, '%', tatHet || !S.nh));

    bd.appendChild(cong('Tiếng báo đến lượt', 'Có tiếng chuông báo khi tới lượt mình', 'luot'));
    bd.appendChild(cong('Giọng đọc “Đến lượt bạn”', 'Giọng người thật, tắt thì chỉ còn tiếng chuông', 'giong'));
    bd.appendChild(cong('Rung khi đến lượt', 'Chỉ có trên điện thoại', 'rung'));

    bd.appendChild(muc('Màn hình'));
    var seg = document.createElement('div'); seg.className = 'cd-seg';
    ['sang', 'toi', 'mat'].forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = MAC[k];
      b.setAttribute('aria-pressed', S.man === k ? 'true' : 'false');
      b.onclick = function () { S.man = k; save(); apDung(); ve(); };
      seg.appendChild(b);
    });
    bd.appendChild(seg);
    var ghi = document.createElement('div'); ghi.className = 'cd-lb';
    ghi.innerHTML = '<small style="margin:0 0 6px">' +
      (S.man === 'toi' ? 'Phủ thêm lớp tối, đỡ chói khi chơi đêm.' :
       S.man === 'mat' ? 'Phủ lớp vàng ấm, giảm ánh xanh cho đỡ mỏi mắt.' :
       'Màu gốc của web, sáng rõ nhất.') + '</small>';
    bd.appendChild(ghi);

    bd.appendChild(document.createElement('div')).className = 'cd-sec';
    bd.lastChild.textContent = 'Độ sáng';
    bd.appendChild(thanh('sangV', 30, 100, '%', false));

    bd.appendChild(cong('Giữ màn hình luôn sáng', 'Không để máy tự tắt màn khi đang chờ lượt', 'thuc'));
    /* phần riêng của ván đang chơi (core/table.js): hỏng thì bảng Cài đặt vẫn dùng được */
    if (window.PBGcdVan) try { PBGcdVan(bd, muc); } catch (e) { console.warn(e); }
  }

  function mo() {
    themCSS();
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'cd-ov';
      ov.innerHTML =
        '<div class="cd-win" role="dialog" aria-modal="true" aria-label="Cài đặt">' +
        '<div class="cd-hd"><h3>Cài đặt</h3><button type="button" class="cd-x" aria-label="Đóng">✕</button></div>' +
        '<div class="cd-bd"></div>' +
        '<div class="cd-ft"><button type="button" class="mac">Mặc định</button><button type="button" class="pri">Xong</button></div>' +
        '</div>';
      document.body.appendChild(ov);
      ov.querySelector('.cd-x').onclick = dong;
      ov.querySelector('.cd-ft .pri').onclick = dong;
      ov.querySelector('.cd-ft .mac').onclick = function () {
        for (var i in MD) S[i] = MD[i];
        save(); apDung(); ve();
      };
      ov.addEventListener('click', function (e) { if (e.target === ov) dong(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('show')) dong(); });
    }
    if (typeof SFX !== 'undefined' && SFX.init) SFX.init();
    apDung();
    ve();
    ov.classList.add('show');
  }

  /* áp dụng ngay khi trang mở, không đợi người chơi bấm vào Cài đặt */
  function dau() { apMan(); apAm(); apThuc(); }
  if (document.body) dau(); else document.addEventListener('DOMContentLoaded', dau);
  themCSS();
  if (typeof SFX !== 'undefined') {
    var oi = SFX.init;
    SFX.init = function () { var r = oi.apply(this, arguments); apAm(); return r; };
  }

  window.PBGcd = { open: mo, close: dong, get: function (k) { return k ? S[k] : JSON.parse(JSON.stringify(S)); }, apply: apDung, rung: rung };
})();
