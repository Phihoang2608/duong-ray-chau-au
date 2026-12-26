/* PHÒNG PET: một căn phòng ngủ ấm để ngắm, vuốt ve và cho Pet ăn. Chỉ lo hình và nút.
   Mọi dữ liệu (đồ ăn, xu, số lần ăn, tâm trạng) nằm ở core/pet.js, phòng gọi qua PH. Khung vẽ Pet là của core/pet-hinh.js.
   Chỉ tải khi người chơi bấm "Phòng Pet". Tắt: PHONG trong core/petdata.js.
   Hai ảnh nền: dọc cho điện thoại cầm dọc, ngang cho điện thoại xoay ngang và máy tính. Tọa độ trong BO tính theo phần của ảnh. */
(function () {
  if (window.PETPHONG) return;
  const BO = {
    doc: { w: 390, h: 844, chan: .652, x: .43, giuong: [.775, .558, .34, .085], bong: [.195, .613, .11, .055], bat: [.785, .622] },
    ngang: { w: 1600, h: 900, chan: .862, x: .43, giuong: [.745, .735, .2, .17], bong: [.297, .84, .062, .11], bat: [.683, .86] }
  };
  /* tên biểu cảm hiện cạnh thanh Vui vẻ */
  const TEN = { vui: 'Đang vui', cuoi: '', nghieng: '', thich: 'Thích lắm', an: 'Đang ăn', doi: 'Đang đói', buonngu: 'Buồn ngủ', ngu: 'Đang ngủ', mung: 'Ăn mừng', buon: 'Buồn thiu', lencap: 'Lên cấp', gian: 'Đang dỗi', metit: 'Mê tít', giatminh: 'Giật mình' };
  const CSS = `
  .pp{position:fixed;inset:0;z-index:9845;background:#8FB4C9;color:#1D2A4A;font-family:inherit;font-size:15px;line-height:1.35;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}.pp[hidden]{display:none}.pp *{box-sizing:border-box}
  .pp button{font-family:inherit;color:inherit;touch-action:manipulation;cursor:pointer}
  .pp-canh{position:absolute;left:0;top:0;transform-origin:0 0}.pp-canh img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}.pp-canh .bat{opacity:0}.pp-canh .bat.on{opacity:1}
  .pp-do{position:absolute;transform:translate(-50%,-50%);border:0;background:none;padding:0;border-radius:40%}
  .pp-toi{position:absolute;inset:0;background:#0E1640;opacity:0;transition:opacity .5s;pointer-events:none}.pp.ngu .pp-toi{opacity:.42}
  .pp-pet,.pp-fx{position:absolute;pointer-events:none}.pp-pet>img{position:absolute;left:0;bottom:2%;width:100%;height:96%;object-fit:contain;object-position:50% 100%}
  .pp-cham{position:absolute;border:0;background:none;padding:0;border-radius:45%}
  .pp-trang{background:rgba(255,255,255,.95);border-radius:16px;box-shadow:0 2px 8px rgba(20,30,60,.14)}
  .pp-tren{position:absolute;left:max(10px,env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));width:min(480px,calc(100% - 20px));display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px}
  .pp-lui{width:44px;height:44px;border:0;border-radius:50%!important;display:grid;place-items:center;padding:0}.pp-ten{min-width:0;padding:5px 12px 8px}.pp-ten div:first-child{display:flex;align-items:baseline;gap:6px;min-width:0}.pp-ten b{font-family:"Baloo 2","Be Vietnam Pro",sans-serif;font-weight:800;font-size:18px;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp-ten small{color:#55627F;font-size:13px;white-space:nowrap}
  .pp-bar{height:8px;border-radius:9px;background:#DCE4EF;overflow:hidden;margin-top:4px}.pp-bar i{display:block;height:100%;width:100%;border-radius:9px;background:#2F9E6B;transform:scaleX(0);transform-origin:0 0;transition:transform .4s}
  .pp-xu{display:flex;align-items:center;gap:5px;padding:0 12px 0 8px;height:44px;font-weight:700;font-variant-numeric:tabular-nums}.pp-xu img{width:24px;height:24px}
  .pp-do2{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}.pp-do2 .pp-trang{padding:6px 10px 9px;font-size:13px;font-weight:600;min-width:0}.pp-do2 span{display:flex;justify-content:space-between;gap:6px;white-space:nowrap}.pp-do2 b{overflow:hidden;text-overflow:ellipsis}
  .pp-khay{position:absolute;left:0;right:0;bottom:0;background:#F7F9FC;border-radius:24px 24px 0 0;padding:8px 12px calc(12px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 20px rgba(20,30,60,.16)}.pp-khay>*{max-width:560px;margin-left:auto;margin-right:auto}
  .pp-kd{display:flex;justify-content:space-between;align-items:center;min-height:44px;gap:8px;padding:0 4px;margin-bottom:4px}.pp-kd h2{margin:0;font-family:"Baloo 2","Be Vietnam Pro",sans-serif;font-weight:800;font-size:19px;line-height:1.1;white-space:nowrap}.pp-kd span{color:#55627F;font-size:13.5px;text-align:right}
  .pp-cam{appearance:none;border:0;border-radius:12px;min-height:44px;padding:6px 14px;background:linear-gradient(#FF9A36,#F0760F);color:#fff!important;text-shadow:0 1px 1px rgba(110,45,0,.45);font-weight:700;font-size:14px;line-height:1.2}.pp-cam:active{transform:scale(.97)}
  .pp-mon{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.pp-m{position:relative;appearance:none;background:#fff;border:2px solid #DCE4EF;border-radius:16px;padding:6px 5px 7px;min-height:122px;text-align:center;font-size:13.5px;font-weight:600;line-height:1.25;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.pp-m img.a{width:52px;height:52px;object-fit:contain;display:block}.pp-m .g{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:4px;width:100%;height:28px;font-size:12.5px;font-weight:500;color:#55627F}.pp-m.het .g{border-radius:10px;background:linear-gradient(#FF9A36,#F0760F);color:#fff;font-weight:700;font-size:13.5px;text-shadow:0 1px 1px rgba(110,45,0,.45)}.pp-m .g img{width:17px;height:17px}.pp-m.het img.a{opacity:.42;filter:grayscale(1)}.pp-m:active{transform:scale(.97)}.pp-m.on{border-color:#FF8A1E;background:#FFF6EA}
  .pp-sl{position:absolute;top:5px;right:5px;background:#1D2A4A;color:#fff;border-radius:99px;font-size:12.5px;font-weight:700;padding:1px 8px}
  .pp-nut{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:9px!important}.pp-nut button{position:relative;border:0;border-radius:14px;background:#EAF0F8;min-height:48px;padding:4px 4px;font-size:14px;white-space:nowrap;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px}.pp-nut img{width:26px;height:26px;object-fit:contain}.pp-nut em{position:absolute;top:4px;right:6px;font-style:normal;background:#D8392F;color:#fff;border-radius:99px;min-width:18px;height:18px;padding:0 5px;font-size:11.5px;line-height:18px;font-weight:700}.pp-nut em[hidden]{display:none}
  .pp-f{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}
  .pp.nang .pp-khay{left:auto;right:max(16px,env(safe-area-inset-right,0px));bottom:auto;top:16px;width:min(372px,42vw);border-radius:22px;padding:8px 14px 14px;box-shadow:0 8px 26px rgba(20,30,60,.22)}.pp.nang .pp-tren{width:min(480px,calc(100% - min(372px,42vw) - 48px))}
  @media(max-height:480px){.pp-nut button{font-size:13px;gap:5px}.pp.nang .pp-khay{top:8px;right:max(8px,env(safe-area-inset-right,0px));padding:4px 10px 10px;width:min(372px,46vw)}.pp.nang .pp-tren{width:calc(100% - min(372px,46vw) - 34px)}.pp-m{min-height:104px}.pp-m img.a{width:40px;height:40px}.pp-nut button{min-height:44px}.pp-nut img{width:20px;height:20px}.pp.nang .pp-do2{position:fixed;right:max(8px,env(safe-area-inset-right,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));width:min(372px,46vw)}}
  html.pet-phong,body.pet-phong{overflow:hidden!important}body.pet-phong #msr-bub,body.pet-phong #msr-peek{display:none!important}
  @media(max-width:380px){.pp-nut{gap:6px}.pp-nut button{font-size:13px;gap:4px}.pp-nut img{width:21px;height:21px}}
  @media(max-width:350px){.pp-m{font-size:12.5px}}`;
  let el = null, PH = null, mo_ = false, H = 0, kieu = '', bcT = '', nen = '', tT = 0, nhipT = 0, rongT = 0, lan = 0, cham = [], xacNhan = '', xnT = 0, dangAn = 0, coGL = true, ghiChu = '', gcT = 0, focusCu = null, ro = null, vuiTruoc = 0;
  const $ = q => el.querySelector(q), ngu = ms => new Promise(r => setTimeout(r, ms)), hinh = () => window.PETHINH;

  function dung_() {
    if (!document.getElementById('pp-css')) { const s = document.createElement('style'); s.id = 'pp-css'; s.textContent = CSS; document.head.appendChild(s); }
    const R = PH.ROOT, A = R + 'assets/pet/', an = Object.keys(PH.D.ITEMS).filter(id => PH.D.ITEMS[id].k === 'food');
    el = document.createElement('div'); el.className = 'pp'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Phòng Pet');
    el.innerHTML = `<div class="pp-canh"><img class="nen" alt="" decoding="async"><img class="bat day" alt="" decoding="async"><img class="bat trong" alt="" decoding="async"><button type="button" class="pp-do giuong" aria-label="Cho Pet đi ngủ"></button><button type="button" class="pp-do bong" aria-label="Chơi bóng với Pet"></button></div><div class="pp-pet"></div><div class="pp-toi"></div><button type="button" class="pp-cham"></button><div class="pp-fx" aria-hidden="true"></div>
      <div class="pp-tren"><button type="button" class="pp-trang pp-lui" aria-label="Ra khỏi phòng"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="pp-trang pp-ten"><div><b></b><small></small></div><div class="pp-bar"><i class="exp"></i></div></div><div class="pp-trang pp-xu"><img src="${R}brand/ic/i-coin.webp" alt="Xu"><span></span></div>
        <div class="pp-do2"><div class="pp-trang"><span>No bụng<b class="no"></b></span><div class="pp-bar"><i class="bno" style="background:#FF9A36"></i></div></div><div class="pp-trang"><span>Vui vẻ<b class="vui" aria-live="polite"></b></span><div class="pp-bar"><i class="bvui" style="background:#E8609A"></i></div></div></div></div>
      <div class="pp-khay"><div class="pp-kd"><h2>Cho ăn</h2><button type="button" class="pp-cam banh">Nhận bánh miễn phí</button><span></span></div>
        <div class="pp-mon">${an.map(id => { const i = PH.D.ITEMS[id]; return `<button type="button" class="pp-m" data-an="${id}"><i class="pp-sl" style="font-style:normal"></i><img class="a" src="${R + i.img}" alt="" decoding="async"><span>${PH.esc(i.n)}</span><span class="g"></span></button>`; }).join('')}</div>
        <div class="pp-nut">${[['do', 'Tủ đồ', A + 'non-la.webp'], ['nv', 'Nhiệm vụ', PH.ROOT + 'brand/ic/i-check.webp'], ['pet', 'Thông tin', A + 'c-' + PH.dang() + '.webp']].map(x => `<button type="button" data-mo="${x[0]}"><img src="${x[2]}" alt="" decoding="async">${x[1]}<em hidden></em></button>`).join('')}</div></div>`;
    document.body.appendChild(el);
    $('.pp-lui').onclick = dong; $('.pp-cham').onclick = vuot; $('.giuong').onclick = () => { rong(); datNen(nen === 'ngu' ? '' : 'ngu'); }; $('.bong').onclick = () => { rong(); danhThuc(); bc('vui', 1800); };
    $('.banh').onclick = () => { if (PH.nhanBanh()) { rong(); ghi('Đã nhận 1 bánh quy. Mai lại có bánh mới nhé!'); ve(); } };
    el.querySelectorAll('[data-an]').forEach(b => b.onclick = () => choAn(b.dataset.an, b)); el.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { rong(); PH.moBang(b.dataset.mo); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && mo_ && !PH.bang()) dong(); });
    ro = new ResizeObserver(() => dat()); ro.observe(el); ro.observe($('.pp-khay'));
    ['pointerdown', 'keydown'].forEach(k => el.addEventListener(k, () => { rongT = Date.now(); }, { passive: true }));
  }

  /* xếp cảnh: ảnh phòng luôn phủ kín, chân Pet đứng đúng trên thảm, khay và thanh trên không che Pet */
  function dat() {
    if (!mo_) return; const w = el.clientWidth, h = el.clientHeight; if (w < 2 || h < 2) return;
    const doc = w < h * .86, k = doc ? 'doc' : 'ngang', B = BO[k], khay = $('.pp-khay'); if (kieu !== k) { kieu = k; el.classList.toggle('nang', !doc); const G = PH.ROOT + 'assets/pet/phong/' + k; $('.nen').src = G + '.webp'; $('.day').src = G + '-bat-day.webp'; $('.trong').src = G + '-bat-trong.webp'; }
    let s, ox, oy, cao, day; const tren = $('.pp-tren').getBoundingClientRect().bottom + 6;
    if (doc) { const hs = h - khay.offsetHeight; day = hs - Math.min(34, hs * .06); s = Math.max(w / B.w, day / (B.chan * B.h)); ox = (w - B.w * s) / 2; oy = day - B.chan * B.h * s; }
    else { const ws = w - khay.offsetWidth - 16; s = Math.max(h / B.h, w / B.w, (w - ws / 2) / (B.w / 2)); ox = Math.min(0, ws / 2 - B.w * s / 2); oy = Math.min(0, h - B.h * s); if (h <= 480) oy = Math.min(0, Math.max(oy, h - 32 - B.chan * B.h * s)); /* điện thoại xoay ngang: hạ cảnh xuống để Pet đứng to hơn */ day = oy + B.chan * B.h * s; if (day > h - 10) { oy -= day - h + 10; day = h - 10; } }
    const c = $('.pp-canh').style; c.width = B.w * s + 'px'; c.height = B.h * s + 'px'; c.transform = `translate(${ox}px,${oy}px)`;
    for (const [q, b] of [['.giuong', B.giuong], ['.bong', B.bong]]) { const z = $(q).style; z.left = b[0] * 100 + '%'; z.top = b[1] * 100 + '%'; z.width = b[2] * 100 + '%'; z.height = b[3] * 100 + '%'; }
    cao = Math.max(90, Math.min(day - tren, (doc ? 318 : 470) * s)); const rong_ = Math.min(cao * 1.12, doc ? w * .84 : w * .5), x = Math.max(6, ox + B.x * B.w * s - rong_ / 2);
    for (const q of ['.pp-pet', '.pp-fx']) { const z = $(q).style; z.left = x + 'px'; z.top = day - cao + 'px'; z.width = rong_ + 'px'; z.height = cao + 7 + 'px'; }
    const z = $('.pp-cham').style; z.left = x + rong_ * .1 + 'px'; z.width = rong_ * .8 + 'px'; z.top = day - cao * .92 + 'px'; z.height = cao * .92 + 'px';
  }

  function chu(q, t) { const e = $(q); if (e.textContent !== String(t)) e.textContent = t; }
  const thanh = (q, p) => { $(q).style.transform = `scaleX(${Math.max(0, Math.min(100, p)) / 100})`; };
  function ve() {
    if (!mo_) return; if (!PH.san()) return dong(); const an = PH.daAn(), v = PH.doVui(), toi = PH.D.EXP.anMoiNgay, no = an >= toi;
    chu('.pp-ten b', PH.ten()); chu('.pp-ten small', 'Cấp ' + PH.cap()); thanh('.exp', PH.exp()); chu('.pp-xu span', PH.xu()); chu('.no', an + '/' + toi); thanh('.bno', an / toi * 100); thanh('.bvui', v); chu('.vui', TEN[bcT || nen] || (v < 30 ? 'Hơi buồn' : v < 60 ? 'Bình thường' : v < 85 ? 'Vui' : 'Rất vui'));
    $('.pp-cham').setAttribute('aria-label', 'Vuốt ve ' + PH.ten()); $('.day').classList.toggle('on', an > 0); $('.trong').classList.toggle('on', !an);
    const f = PH.banhFree() && !ghiChu; $('.banh').hidden = !f; $('.pp-kd span').hidden = f; chu('.pp-kd span', ghiChu || (no ? 'Hôm nay no rồi, mai ăn tiếp nhé' : 'Chạm vào món để cho ăn'));
    el.querySelectorAll('[data-an]').forEach(b => { const id = b.dataset.an, i = PH.D.ITEMS[id], n = PH.doAn(id), g = b.querySelector('.g'), sl = b.querySelector('.pp-sl'), h = n ? '+' + i.exp + ' EXP' : xacNhan === id ? 'Mua nhé?' : `Mua ${PH.D.giaShop(id)} <img src="${PH.ROOT}brand/ic/i-coin.webp" alt="xu">`; b.classList.toggle('het', !n); sl.hidden = !n; sl.textContent = n; if (g._h !== h) { g._h = h; g.innerHTML = h; } b.setAttribute('aria-label', n ? 'Cho ăn ' + i.n + ', còn ' + n : 'Mua ' + i.n + ' giá ' + PH.D.giaShop(id) + ' xu'); });
    const n = PH.soViec(); for (const k of ['nv', 'pet']) { const e = $(`[data-mo=${k}] em`); e.hidden = !n[k]; e.textContent = n[k]; } const ip = $('[data-mo=pet] img'), sp = PH.ROOT + 'assets/pet/c-' + PH.dang() + '.webp'; if (ip.getAttribute('src') !== sp) ip.src = sp;
  }
  function ghi(t) { ghiChu = t; clearTimeout(gcT); gcT = setTimeout(() => { ghiChu = ''; ve(); }, 3600); ve(); }

  /* ---------- biểu cảm ---------- */
  /* máy không vẽ được khung WebGL: vẫn đổi mắt bằng ảnh chồng lên nhau */
  function anhTinh() { if (coGL) return; const G = PH.ROOT + 'assets/thu-cung/' + PH.dang(), m = ((hinh() && hinh().BC || {})[bcT || nen] || {}).m; $('.pp-pet').innerHTML = `<img src="${G}-soi.webp" alt="">` + (m ? `<img src="${G}-m-${m}.webp" alt="">` : ''); }
  function bc(k, ms) { ms = ms || 2600; bcT = k; clearTimeout(tT); tT = setTimeout(() => { bcT = ''; anhTinh(); don(); ve(); }, ms); if (hinh() && hinh().bieuCam) hinh().bieuCam(k, ms); anhTinh(); don(); hieuUng(k, true); ve(); }
  function datNen(k) { nen = k; el.classList.toggle('ngu', k === 'ngu'); PH.nen(k); anhTinh(); if (!bcT) { don(); hieuUng(k, true); } ve(); }
  const theoCham = () => datNen(PH.tamTrang());
  function danhThuc() { rongT = Date.now(); if (nen === 'ngu' || nen === 'buonngu' && !PH.khuya()) theoCham(); }
  const diem = q => { const d = coGL && hinh() && hinh().diem && hinh().diem(q); if (d) return d; const f = $('.pp-fx'), a = { mieng: [.8, .45], mat: [.66, .4], dinh: [.6, .16] }[q]; return { x: f.clientWidth * a[0], y: f.clientHeight * a[1] }; };
  const SVG = {
    tim: '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5.200 5.200 0 0 1 10-2 5.200 5.200 0 0 1 10 2c0 4-3 7.500-10 13z" fill="#FF4F78" stroke="#fff" stroke-width="1.600"/></svg>',
    sao: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" fill="#FFC83D" stroke="#fff" stroke-width="1.300" stroke-linejoin="round"/></svg>',
    giot: '<svg viewBox="0 0 20 27"><path d="M10 1c5 7.500 8 11 8 16a8 8 0 0 1-16 0c0-5 3-8.500 8-16z" fill="#58BDF5" stroke="#fff" stroke-width="1.500"/></svg>',
    gian: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><g stroke="#fff" stroke-width="5.500"><path d="M9 3c0 4-2 6-6 6M15 3c0 4 2 6 6 6M9 21c0-4-2-6-6-6M15 21c0-4 2-6 6-6"/></g><g stroke="#E0392F" stroke-width="3"><path d="M9 3c0 4-2 6-6 6M15 3c0 4 2 6 6 6M9 21c0-4-2-6-6-6M15 21c0-4 2-6 6-6"/></g></svg>',
    than: '<svg viewBox="0 0 14 30"><path d="M4 2h7l-1.500 16h-4zM5 22h5v5H5z" fill="#FF8A1E" stroke="#fff" stroke-width="2.400" stroke-linejoin="round" paint-order="stroke"/></svg>',
    z: '<svg viewBox="0 0 24 24"><path d="M5 4h14L9.500 17.500H19V21H4.500L14 7.500H5z" fill="#5B7FD6" stroke="#fff" stroke-width="2.200" stroke-linejoin="round" paint-order="stroke"/></svg>'
  };
  const don = () => { $('.pp-fx').innerHTML = ''; };
  /* một hình nhỏ bay lên rồi mất. Chế độ nhẹ: đứng yên, tự mất cùng biểu cảm */
  function bay(k, x, y, co, o) { o = o || {}; const f = $('.pp-fx'); if (f.childElementCount > 46) return; const e = document.createElement('i'); e.className = 'pp-f'; e.dataset.k = k; e.style.cssText = `width:${co}px;height:${k === 'giot' ? co * 1.35 : k === 'than' ? co * 2.1 : co}px`; e.innerHTML = SVG[k] || ''; if (o.mau) { e.style.background = o.mau; e.style.borderRadius = o.tron || '2px'; } f.appendChild(e);
    const p = (dx, dy, s, g) => `translate(${x + dx - co / 2}px,${y + dy - co / 2}px) rotate(${g || 0}deg) scale(${s})`; if (PH.nhe() || !e.animate) { e.style.transform = p(0, 0, 1, o.g); return e; }
    e.style.transform = p(0, 0, 1, o.g); const a = e.animate([{ transform: p(0, 0, .3, o.g), opacity: 0 }, { transform: p((o.dx || 0) * .25, (o.dy || 0) * .25, 1, o.g), opacity: 1, offset: .22 }, { transform: p((o.dx || 0) * .8, (o.dy || 0) * .8, 1, (o.g || 0) + (o.xoay || 0) * .8), opacity: 1, offset: .75 }, { transform: p(o.dx || 0, o.dy || 0, .9, (o.g || 0) + (o.xoay || 0)), opacity: 0 }], { duration: o.ms || 1500, delay: o.tre || 0, easing: 'ease-out', fill: 'backwards' }); a.onfinish = () => e.remove(); return e; }
  function hieuUng(k, dau) {
    if (!mo_ || PH.bang()) return; const f = $('.pp-fx'), W = f.clientWidth, U = Math.max(16, W * .085), nhe = PH.nhe(), M = diem('mieng'), T = diem('mat'), D = diem('dinh'); if (nhe && !dau) return;
    if (k === 'thich' || k === 'metit') for (let i = 0; i < (dau ? 3 : 1); i++) bay('tim', D.x + (i - 1) * U * 1.5 + (dau ? 0 : (Math.random() - .5) * U * 3), D.y + (i === 1 ? -U * .3 : U * .5), U * (1.15 - .2 * i), { dy: -U * 2, dx: (i - 1) * U * .5, g: (i - 1) * 14, tre: i * 160 });
    else if (k === 'ngu' || k === 'buonngu') for (let i = 0; i < (nhe ? 3 : 1); i++) bay('z', T.x + U * (1.2 + i * .8), D.y + U * (.8 - i * .9), U * (.7 + i * .3) * (k === 'ngu' ? 1.1 : .8), { dy: -U * 2.2, dx: U * 1.2, ms: 2300, g: -8 });
    else if (k === 'buon') bay('giot', T.x + U * .15, T.y + U * 1.1, U * .62, { dy: U * 1.7, ms: 1500 });
    else if (k === 'doi') bay('giot', M.x + U * .05, M.y + U * .75, U * .5, { dy: U * 1.3, ms: 1700 });
    else if (k === 'gian') bay('gian', D.x + U * 1.5, D.y + U * .3, U * 1.5, { ms: 1700, dy: -4 });
    else if (k === 'giatminh') dau && bay('than', D.x + U * 1.7, D.y, U * 1.05, { ms: 1100, dy: -U * .5, g: 10 });
    else if (k === 'lencap') { for (let i = 0; i < 5; i++) bay('sao', W * (.12 + i * .19), D.y + (i % 2 ? U * 1.4 : -U * .1), U * (.9 + (i % 3) * .25), { dy: -U * 1.4, g: i * 20 - 30, xoay: 40, tre: i * 110, ms: 1800 }); }
    else if (k === 'mung') { const C = ['#E8574B', '#FFC83D', '#2F8FE0', '#3FAE6A', '#8A63D2'], n = dau ? nhe ? 14 : 26 : 6; for (let i = 0; i < n; i++) { const x = (i * 61 % 100) / 100 * W, y = nhe ? (i * 37 % 60) / 100 * f.clientHeight : -U * (i % 4), s = U * .36; if (Math.abs(x - T.x) < U && nhe) continue; bay('giay', x, y, s, { mau: C[i % 5], dy: f.clientHeight * (.7 + (i % 5) * .06), dx: (i % 3 - 1) * U, g: i * 47, xoay: 260, tre: i * 45 % 900, ms: 2100 }); } }
  }
  function nhip() { /* mỗi 1,7 giây: nhả hiệu ứng của vẻ mặt đang có, thỉnh thoảng tự cười hay nghiêng đầu, để yên lâu thì buồn ngủ rồi ngủ */
    if (!mo_ || document.hidden || PH.bang()) return; const im = Date.now() - rongT; lan++;
    if (!bcT && !dangAn) { if (im > 80000 && nen !== 'ngu') return datNen('ngu'); if (im > 42000 && !nen) return datNen('buonngu'); }
    const k = bcT || nen; if (k) return hieuUng(k); if (lan % 5 === 0) { const c = Math.random() < .7 ? 'cuoi' : 'nghieng'; bcT = c; clearTimeout(tT); tT = setTimeout(() => { bcT = ''; anhTinh(); ve(); }, 2300); hinh() && hinh().bieuCam && hinh().bieuCam(c, 2300); anhTinh(); } }
  const rong = () => { rongT = Date.now(); };

  function vuot() { const t = Date.now(); rong(); cham = cham.filter(x => t - x < 2200).concat(t); if (dangAn) return;
    const dangNgu = nen === 'ngu'; if (dangNgu) theoCham(); if (dangNgu || cham.length >= 5) { cham = []; return bc('giatminh', 1300); }
    if (bcT === 'giatminh') return; PH.vuot(); if (nen === 'gian') theoCham(); if (bcT === 'thich') { hieuUng('thich'); clearTimeout(tT); tT = setTimeout(() => { bcT = ''; anhTinh(); don(); ve(); }, 2400); hinh() && hinh().bieuCam && hinh().bieuCam('thich', 2400); } else bc('thich', 2600); }

  async function choAn(id, b) {
    rong(); if (dangAn) return; const i = PH.D.ITEMS[id];
    if (!PH.doAn(id)) { if (xacNhan !== id) { xacNhan = id; clearTimeout(xnT); xnT = setTimeout(() => { xacNhan = ''; ve(); }, 8000); return ve(); } xacNhan = ''; clearTimeout(xnT); if (PH.muaAn(id)) ghi('Đã mua ' + i.n + '. Chạm lần nữa để cho ăn.'); return ve(); }
    if (PH.daAn() >= PH.D.EXP.anMoiNgay) return ghi('Hôm nay no rồi, mai ăn tiếp nhé');
    dangAn = 1; b.classList.add('on'); try {
      danhThuc(); if (!PH.choAn(id)) return; if (nen === 'doi' || nen === 'gian') theoCham(); ve(); const nhe = PH.nhe(), f = $('.pp-fx'), fr = f.getBoundingClientRect(), ar = b.querySelector('.a').getBoundingClientRect(), M = diem('mieng'), U = Math.max(30, f.clientWidth * .17);
      const e = document.createElement('i'); e.className = 'pp-f'; e.dataset.k = 'mon'; e.style.cssText = `width:${U}px;height:${U}px;background:url("${PH.ROOT + i.img}") center/contain no-repeat;filter:drop-shadow(0 3px 4px rgba(0,0,0,.28))`; const o = (x, y, s, g) => `translate(${x - U / 2}px,${y - U / 2}px) rotate(${g}deg) scale(${s})`, X = M.x + U * .34, Y = M.y + U * .12;
      e.style.transform = o(X, Y, 1, -14);
      if (!nhe && e.animate) { f.appendChild(e); await xong(e.animate([{ transform: o(ar.left + ar.width / 2 - fr.left, ar.top + ar.height / 2 - fr.top, 1, 0) }, { transform: o((ar.left + ar.width / 2 - fr.left) * .4 + X * .6, Math.min(Y, 40) - U * .2, 1.15, -30), offset: .6 }, { transform: o(X, Y, 1, -14) }], { duration: 620, easing: 'ease-in-out' }), 620); }
      if (!mo_) return; bc('an', 2300); $('.pp-fx').appendChild(e);
      for (let c = 1; c <= 3; c++) { await ngu(nhe ? 380 : 480); if (!mo_) return; e.style.transform = o(X - U * .06 * c, Y, 1 - c * .27, -14); if (!nhe) for (let q = 0; q < 6; q++) bay('vun', M.x + U * .15 + (Math.random() - .5) * U * .4, M.y + U * .2, U * (.09 + Math.random() * .07), { mau: ['#C98647', '#E0A561', '#A5622E'][q % 3], tron: '40%', dy: U * (.7 + Math.random() * .6), dx: (Math.random() - .5) * U, ms: 700 }); }
      e.remove(); await ngu(250); if (!mo_) return; bc('metit', 1700); ghi('Ván kế tiếp được thêm ' + i.exp + ' EXP');
    } finally { dangAn = 0; b.classList.remove('on'); ve(); }
  }
  const xong = (a, ms) => Promise.race([new Promise(r => { a.onfinish = a.oncancel = r; }), ngu(ms + 300)]);   // ẩn trang giữa chừng cũng không kẹt

  /* khóa trang phía sau: trang chủ có chỗ rộng hơn màn hình vài chấm ở máy 430 và 320, không khóa thì phòng bị kéo rộng theo và cắt mép phải */
  const khoa = v => [document.documentElement, document.body].forEach(e => e.classList.toggle('pet-phong', v));
  function dungPet() { PH.dung($('.pp-pet'), ok => { coGL = !!ok; anhTinh(); if (bcT && hinh() && hinh().bieuCam && ok) hinh().bieuCam(bcT, 2000); }); PH.nen(nen); }
  function mo(ph) {
    PH = ph; if (!el) dung_(); if (mo_) return; mo_ = true; focusCu = document.activeElement; el.hidden = false; kieu = ''; ghiChu = xacNhan = ''; bcT = ''; dangAn = 0; cham = []; rong(); khoa(true); nen = ''; dat(); dungPet(); theoCham(); clearInterval(nhipT); nhipT = setInterval(nhip, 1700); $('.pp-lui').focus({ preventScroll: true });
    const kq = PH.ketQua(); setTimeout(() => { if (mo_ && !bcT && !PH.bang()) { if (kq) bc(kq, 4200); else if (!nen) bc('vui', 1900); } }, 700); }
  function dong() { if (!mo_) return; mo_ = false; clearInterval(nhipT); clearTimeout(tT); clearTimeout(gcT); clearTimeout(xnT); don(); el.hidden = true; el.classList.remove('ngu'); khoa(false); PH.ve(); try { focusCu && focusCu.isConnected && focusCu.focus({ preventScroll: true }); } catch (e) { } }
  window.PETPHONG = { mo, dong, mo_: () => mo_, dung: () => mo_ && dungPet(), ve() { if (mo_ && !dangAn && !['ngu', 'buonngu'].includes(nen) && nen !== PH.tamTrang()) theoCham(); ve(); }, _thu: () => ({ nen, bc: bcT, coGL, kieu, dangAn, bcGoi: bc, nenGoi: datNen }) };
})();
