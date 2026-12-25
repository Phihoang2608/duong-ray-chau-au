/* Vòng quay may mắn: CHỈ PHẦN NHÌN. Lượt quay, bốc ô, trao thưởng và ghi lịch sử nằm trong PBG.pet (hàm quay),
   làm xong hết rồi mới cho vòng quay chạy, nên tắt trang giữa chừng vẫn đủ quà và tải lại không đổi được kết quả.
   Tỷ lệ công khai, không giả vờ suýt trúng. Chỉ có phần thưởng ảo, không bán lượt quay. */
(function () {
  if (window.PETWHEEL) return;
  const TAU = Math.PI * 2, SPIN_MS = 4600, TURNS = 5, DEN = 20;      // DEN: số bóng đèn trên vành
  const ease = t => 1 - Math.pow(1 - t, 4) * (1 + 4 * t);             // tăng tốc đoạn đầu, giảm dần suốt phần còn lại
  const GIAM = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* màu ô: quà thường nền kem, nhóm trang phục mỗi loại một màu đậm. [sáng, đậm, chữ] */
  const MAU = { nen: ['#FFFBF1', '#FCE9C6', '#6A3D12'], nen2: ['#FFF3DA', '#F9DCA8', '#6A3D12'], hat: ['#8E6BFF', '#5B36D6', '#fff'], scarf: ['#1FC7A6', '#0B8A78', '#fff'], suit: ['#4C9BFF', '#1E5FD8', '#fff'], wing: ['#FF6F9F', '#D92B6B', '#fff'], ve: ['#FF9F45', '#EC6A10', '#fff'] };

  const CSS = `
  .wh-san{position:relative;border-radius:22px;padding:32px 14px 16px;overflow:hidden;color:#fff;text-align:center;background:radial-gradient(75% 60% at 50% 40%,#4B3FA8 0,#2A2470 52%,#191546 100%)}
  .wh-san:before{content:"";position:absolute;left:50%;top:176px;width:760px;height:760px;margin:-380px 0 0 -380px;background:repeating-conic-gradient(rgba(255,220,140,.10) 0 9deg,transparent 9deg 18deg);-webkit-mask:radial-gradient(#000 20%,transparent 66%);mask:radial-gradient(#000 20%,transparent 66%);pointer-events:none}
  .wh-box{position:relative;container-type:inline-size;width:min(100%,326px);aspect-ratio:1;margin:0 auto;touch-action:manipulation;filter:drop-shadow(0 14px 18px rgba(6,4,30,.5))}
  .wh-box canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:50%}
  .wh-box .den{pointer-events:none}.wh-box .d2{opacity:0}
  .wh-san.chay .d1{animation:whD .5s steps(1) infinite}.wh-san.chay .d2{animation:whD .5s steps(1) -.25s infinite}
  .wh-san.trung .d2,.wh-san.trung .d1{opacity:1}
  @keyframes whD{0%{opacity:1}50%{opacity:0}}
  .wh-pin{position:absolute;left:50%;top:-21px;width:44px;height:63px;margin-left:-22px;z-index:3;transform-origin:50% 30%;filter:drop-shadow(0 4px 4px rgba(20,8,40,.5));pointer-events:none}
  .wh-go{position:absolute;left:50%;top:50%;width:29%;height:29%;transform:translate(-50%,-50%);z-index:2;border-radius:50%;border:0;padding:0;cursor:pointer;touch-action:manipulation;color:#fff;font-family:"Baloo 2",inherit;font-weight:800;font-size:22px;font-size:7.4cqw;line-height:1;letter-spacing:.5px;text-shadow:0 2px 2px rgba(130,45,0,.55);
    background:radial-gradient(90% 60% at 50% 12%,rgba(255,255,255,.6),rgba(255,255,255,0) 70%),linear-gradient(#FFA940,#F0690A);box-shadow:0 0 0 5px #FFE7A6,0 0 0 7px #C98618,0 7px 12px 5px rgba(60,20,0,.35),inset 0 -5px 8px rgba(160,50,0,.45)}
  .wh-go:active{transform:translate(-50%,-50%) scale(.95)}.wh-go[disabled]{cursor:default}.wh-go.het{filter:saturate(.3) brightness(.95)}
  .wh-go small{display:block;font:700 12px/1.2 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:0;margin-top:2px}
  .wh-cnt{position:relative;display:inline-block;margin-top:18px;min-height:36px;padding:7px 16px;border-radius:99px;background:rgba(255,255,255,.13);font-weight:700;font-size:15px;line-height:22px}.wh-cnt span{color:#FFD76B;font-size:17px}
  .wh-note{position:relative;color:#CFCBF3;font-size:13px;margin-top:9px;line-height:1.45}
  .wh-h{font-weight:700;margin:16px 0 8px}
  .wh-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .wh-it{display:flex;align-items:center;gap:9px;min-height:60px;padding:7px 10px 7px 8px;border:1.5px solid #DCE4EF;border-radius:14px;background:#fff;color:#1D2A4A;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
  .wh-it img{width:40px;height:40px;object-fit:contain;flex:none}.wh-it b{display:block;font-size:14px;line-height:1.25;font-weight:700}.wh-it small{font-size:13px;color:#55627F}.wh-it i{width:5px;align-self:stretch;border-radius:9px;margin-left:auto;flex:none}
  .wh-hist{background:#fff;border:1.5px solid #DCE4EF;border-radius:14px;max-height:200px;overflow:auto}
  .wh-hist .hr{display:flex;align-items:center;gap:9px;padding:6px 11px;border-top:1px solid #EAF0F8;font-size:14px}.wh-hist .hr:first-child{border-top:0}.wh-hist .hr img{width:30px;height:30px;object-fit:contain}.wh-hist .hr time{margin-left:auto;color:#55627F;font-size:13px;flex:none}
  .wh-em{text-align:center;color:#55627F;padding:16px 10px;font-size:14px}
  .wh-win{position:fixed;inset:0;z-index:9900;display:none;align-items:center;justify-content:center;background:rgba(18,14,50,.72);padding:18px;box-sizing:border-box;overflow:hidden}.wh-win.on{display:flex}
  .wh-win.mung:before{content:"";position:absolute;left:50%;top:50%;width:1100px;height:1100px;margin:-550px 0 0 -550px;background:repeating-conic-gradient(rgba(255,214,110,.26) 0 10deg,transparent 10deg 20deg);-webkit-mask:radial-gradient(#000 12%,transparent 62%);mask:radial-gradient(#000 12%,transparent 62%);animation:whX 24s linear infinite}
  @keyframes whX{to{transform:rotate(1turn)}}
  .wh-wc{position:relative;width:min(340px,100%);max-height:100%;overflow:auto;box-sizing:border-box;text-align:center;padding:20px 18px 18px;border-radius:24px;background:#fff;color:#1D2A4A;box-shadow:0 20px 50px rgba(8,4,40,.5);animation:whPop .36s cubic-bezier(.2,1.4,.5,1)}
  @keyframes whPop{from{transform:scale(.72);opacity:0}}
  .wh-wc .td{font-size:14px;font-weight:700;color:#55627F}.wh-wc .an{width:172px;height:172px;margin:10px auto 4px;border-radius:50%;display:grid;place-items:center}.wh-wc .an img{width:124px;height:124px;object-fit:contain;filter:drop-shadow(0 7px 8px rgba(40,30,80,.28))}
  .wh-wc h4{margin:8px 0 6px;font-size:23px;line-height:1.2;font-family:"Baloo 2",inherit}.wh-wc .rr{display:inline-block;font-size:13px;font-weight:700;border-radius:99px;padding:3px 12px}.wh-wc p{margin:10px 0 14px;color:#33415F;font-size:14.5px;line-height:1.5}
  .wh-wc .nut{display:flex;gap:8px}.wh-wc .nut button{flex:1;padding:8px 10px}
  .wh-mon{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:0 0 14px}.wh-mon span{border-radius:12px;background:#F2F5FA;padding:5px;aspect-ratio:1;display:grid;place-items:center;position:relative}.wh-mon img{width:100%;height:100%;object-fit:contain}.wh-mon .co{background:#DFF5EA;box-shadow:inset 0 0 0 2px #2F9E6B}
  @media(max-height:560px) and (min-width:640px){.wh-san{display:grid;grid-template-columns:auto 1fr;column-gap:18px;align-items:center}.wh-box{width:min(58dvh,300px);grid-row:1/4}.wh-cnt{margin:0 auto}.wh-san:before{left:24%}}
  @media(prefers-reduced-motion:reduce){.wh-win.mung:before,.wh-wc,.wh-san.chay .den{animation:none}}`;
  function css() { if (!document.getElementById('wheel-css')) { const s = document.createElement('style'); s.id = 'wheel-css'; s.textContent = CSS; document.head.appendChild(s); } }

  const MO = (px) => { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.translate(px / 2, px / 2); return [c, x, px / 2]; };
  const tone = (s, i) => MAU[s.nh] && s.kind === 'nhom' && s.nh !== 'food' ? MAU[s.nh] : s.kind === 've' ? MAU.ve : MAU[i % 4 ? 'nen' : 'nen2'];
  const vang = (x, R) => { const g = x.createLinearGradient(-R * .5, -R, R * .5, R); [[0, '#FFF6CF'], [.28, '#F7C948'], [.5, '#FFE99B'], [.72, '#D8921B'], [1, '#FFDD7A']].forEach(q => g.addColorStop(q[0], q[1])); return g; };

  /* mặt quay: vẽ một lần, lúc quay chỉ xoay cả tấm */
  function mat(slots, px, imgs, D, ROOT) {
    const [c, x, R] = MO(px), n = slots.length, step = TAU / n, r = R * .845;
    slots.forEach((s, i) => {
      const a0 = -Math.PI / 2 + i * step, mid = a0 + step / 2, m = tone(s, i), g = x.createRadialGradient(0, 0, r * .25, 0, 0, r);
      g.addColorStop(0, m[0]); g.addColorStop(1, m[1]); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a0, a0 + step); x.closePath(); x.fillStyle = g; x.fill();
      x.save(); x.rotate(mid + Math.PI / 2);                          // từ đây trục đứng là trục của ô, đầu ô ở trên
      /* tên ô uốn theo vành ngoài */
      const lab = D.slotInfo(s).wn, rc = r * .885; let fs = R * .083; const F = () => x.font = '700 ' + fs.toFixed(1) + 'px "Be Vietnam Pro",system-ui,sans-serif'; F(); while (x.measureText(lab).width > rc * step * .84 && fs > R * .05) { fs *= .96; F(); }
      x.fillStyle = m[2]; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(lab).width; let d = 0;
      for (const k of lab) { const z = x.measureText(k).width; x.save(); x.rotate((d + z / 2 - w / 2) / rc); x.fillText(k, 0, -rc); x.restore(); d += z; }
      /* ảnh quà trên đĩa sáng cho nổi khỏi nền đậm */
      const im = imgs[ROOT + D.slotInfo(s).img], z = R * .27, y = -r * .635;
      if (m[2] === '#fff') { const q = x.createRadialGradient(0, y, 0, 0, y, z * .72); q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(.55, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(-z, y - z, z * 2, z * 2); }
      if (im && im.naturalWidth) { x.shadowColor = 'rgba(50,20,40,.35)'; x.shadowBlur = px * .012; x.shadowOffsetY = px * .006; x.drawImage(im, -z / 2, y - z / 2, z, z); }
      x.restore();
    });
    /* nan vàng giữa các ô, bóng đổ sát vành */
    for (let i = 0; i < n; i++) { x.save(); x.rotate(i * step); x.fillStyle = vang(x, R); x.fillRect(-R * .0085, -r, R * .017, r); x.restore(); }
    const b = x.createRadialGradient(0, 0, r * .86, 0, 0, r); b.addColorStop(0, 'rgba(60,20,40,0)'); b.addColorStop(1, 'rgba(60,20,40,.3)'); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = b; x.fill();
    return c;
  }
  /* vành ngoài đứng yên: hai vòng vàng ôm một vòng men tím */
  function vanh(x, R) {
    x.save(); x.translate(R, R); const vg = (a, b, m) => { x.beginPath(); x.arc(0, 0, a, 0, TAU); x.closePath(); x.moveTo(b, 0); x.arc(0, 0, b, 0, TAU, true); x.closePath(); x.fillStyle = m; x.fill(); };
    vg(R - 1, R * .835, vang(x, R)); const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#7A3BE0'); g.addColorStop(.5, '#4A1FA6'); g.addColorStop(1, '#6A2FD0'); vg(R * .972, R * .868, g);
    x.lineWidth = Math.max(1, R * .006); x.strokeStyle = 'rgba(70,30,0,.45)'; [.972, .868].forEach(k => { x.beginPath(); x.arc(0, 0, R * k, 0, 7); x.stroke(); }); x.restore();
  }
  function den(cv, px, le) { cv.width = cv.height = px; const x = cv.getContext('2d'), R = px / 2; x.translate(R, R);
    for (let i = 0; i < DEN; i++) { const a = (i + .5) / DEN * TAU, X = Math.cos(a) * R * .92, Y = Math.sin(a) * R * .92, q = R * .026; if (le != null && i % 2 !== le) continue;
      if (le == null) { x.beginPath(); x.arc(X, Y, q, 0, 7); x.fillStyle = '#C9A2F5'; x.fill(); continue; }
      const g = x.createRadialGradient(X, Y, 0, X, Y, q * 2.6); g.addColorStop(0, '#FFFDF0'); g.addColorStop(.36, '#FFE27A'); g.addColorStop(.45, 'rgba(255,205,80,.5)'); g.addColorStop(1, 'rgba(255,190,60,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, q * 2.6, 0, 7); x.fill(); } }

  function render(bd, A) {
    css(); const D = A.data(), ROOT = A.ROOT, slots = D.WHEEL, rmap = {}; D.wheelRates(slots).forEach(r => rmap[r.id] = r.p);
    const pc = s => (rmap[s.id] * 100).toFixed(1).replace('.', ',').replace(',0', '') + '%';
    bd.innerHTML = `<div class="wh-san"><div class="wh-box" id="whBox">
        <svg class="wh-pin" viewBox="0 -7 46 66" aria-hidden="true"><defs><linearGradient id="whG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3BF"/><stop offset=".5" stop-color="#F2B632"/><stop offset="1" stop-color="#B9760F"/></linearGradient><linearGradient id="whR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A6B"/><stop offset="1" stop-color="#C4152E"/></linearGradient></defs>
          <path d="M23 57 6 27A20 20 0 1 1 40 27z" fill="url(#whG)" stroke="#8A540A" stroke-width="1.5" stroke-linejoin="round"/><path d="M23 47 11 25.5A14 14 0 1 1 35 25.5z" fill="url(#whR)"/><path d="M13 15a11 9 0 0 1 14-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></svg>
        <canvas id="whCv"></canvas><canvas class="den d0"></canvas><canvas class="den d1"></canvas><canvas class="den d2"></canvas>
        <button class="wh-go" id="whGo" type="button">QUAY<small id="whGoS"></small></button></div>
      <div class="wh-cnt" id="whCnt" aria-live="polite"></div>
      <div class="wh-note" id="whNote">Quà chỉ là vật phẩm ảo để trang trí, không tạo lợi thế khi chơi và không đổi ra tiền.</div></div>
      <div class="wh-h">Phần thưởng và tỷ lệ</div><div class="wh-list" id="whList"></div><div class="wh-h">Lịch sử nhận thưởng</div><div class="wh-hist" id="whHist"></div>`;
    const $ = q => bd.querySelector(q), san = $('.wh-san'), pin = $('.wh-pin');

    $('#whList').innerHTML = slots.map((s, i) => { const f = D.slotInfo(s), m = tone(s, i); return `<button type="button" class="wh-it" data-wi="${i}"><img src="${ROOT + f.img}" alt="" decoding="async"><span><b>${A.esc(f.wn)}</b><small>${pc(s)}</small></span><i style="background:${m[1]}"></i></button>`; }).join('');
    bd.querySelectorAll('[data-wi]').forEach(e => e.onclick = () => chiTiet(+e.dataset.wi));

    function lichSu() { const h = A.hist().map(r => [r, slots.find(x => x.id === r.s)]).filter(q => q[1]).slice(0, 30), z = n => ('0' + n).slice(-2);
      $('#whHist').innerHTML = h.length ? h.map(([r, s]) => { const f = D.slotInfo(s, r.it), d = new Date(r.t); return `<div class="hr"><img src="${ROOT + f.img}" alt="" loading="lazy"><span>${A.esc(f.n)}</span><time>${z(d.getDate())}/${z(d.getMonth() + 1)} ${z(d.getHours())}:${z(d.getMinutes())}</time></div>`; }).join('') : '<div class="wh-em">Chưa quay lần nào. Quay thử một lượt nhé!</div>'; }
    lichSu();

    /* ---- hình ---- */
    const box = $('#whBox'), cv = $('#whCv'), ctx = cv.getContext('2d'); let px = 0, mt = null, vn = null, rot = 0, busy = false, raf = 0, anhXong = false; const imgs = {};
    function dung() { const w = Math.max(160, Math.round(box.clientWidth)), p = Math.round(w * Math.min(window.devicePixelRatio || 1, 2)); if (!anhXong || !box.isConnected || p === px && mt) return; px = p; cv.width = cv.height = px; mt = mat(slots, px, imgs, D, ROOT); const c = document.createElement('canvas'); c.width = c.height = px; vanh(c.getContext('2d'), px / 2); vn = c; den($('.d0'), px); den($('.d1'), px, 0); den($('.d2'), px, 1); ve(); }
    function ve() { if (!mt) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, px); ctx.translate(px / 2, px / 2); ctx.rotate(rot); ctx.drawImage(mt, -px / 2, -px / 2); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(vn, 0, 0); }
    Promise.all([...new Set(slots.map(s => ROOT + D.slotInfo(s).img))].map(u => new Promise(ok => { const im = imgs[u] = new Image(); im.onload = im.onerror = ok; im.src = u; })).concat(document.fonts && document.fonts.load ? [Promise.race([document.fonts.load('700 16px "Be Vietnam Pro"', 'Áo choàng'), new Promise(ok => setTimeout(ok, 1200))]).catch(() => 0)] : [])).then(() => { anhXong = true; dung(); });
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (!busy) dung(); }).observe(box);

    cv.onclick = e => { if (busy) return; const r = cv.getBoundingClientRect(), X = e.clientX - r.left - r.width / 2, Y = e.clientY - r.top - r.height / 2, k = Math.hypot(X, Y) / r.width * 2; if (k > .84 || k < .3) return; const a = ((Math.atan2(Y, X) - rot + Math.PI / 2) % TAU + TAU) % TAU; chiTiet(Math.floor(a / TAU * slots.length) % slots.length); };

    function dem() { const n = A.spins(), g = $('#whGo'); $('#whCnt').innerHTML = n ? `Còn <span>${n}</span> lượt quay${A.mien() ? ', 1 lượt miễn phí' : ''}` : 'Hết lượt rồi. Làm nhiệm vụ để có thêm vé.'; g.disabled = busy || !n; g.classList.toggle('het', !n && !busy); $('#whGoS').textContent = n ? 'còn ' + n : ''; }
    dem();

    /* ---- quay ---- */
    let lanCuoi = 0;
    $('#whGo').onclick = () => {
      if (busy || Date.now() - lanCuoi < 900) return; lanCuoi = Date.now();                       // chống bấm dồn
      if (!A.spins()) return A.toast('Hết lượt quay rồi. Làm nhiệm vụ để nhận thêm vé nhé!');
      busy = true; dem(); let res; try { res = A.quay(); } catch (e) { busy = false; dem(); return A.toast(e && e.msg ? e.msg : 'Chưa quay được, thử lại giúp mình nhé.'); }
      dem(); san.classList.remove('trung'); san.classList.add('chay');
      /* góc dừng tính ngược từ ô đã bốc: kim trên đỉnh luôn chỉ đúng giữa ô đó */
      const step = TAU / slots.length, k = v => (v % TAU + TAU) % TAU, tong = TURNS * TAU + k(-(res.i + .5) * step - rot), dau = rot, t0 = performance.now(), het = () => { rot = dau + tong; ve(); pin.style.transform = ''; san.classList.remove('chay'); san.classList.add('trung'); setTimeout(() => xong(res), 260); };
      cancelAnimationFrame(raf); if (GIAM()) return het(); let nay = 0, o = Math.floor(rot / step);
      const tick = now => { if (!cv.isConnected) return; const t = Math.min(1, Math.max(0, now - t0) / SPIN_MS); rot = dau + tong * ease(t); ve();
        const q = Math.floor(rot / step); if (q !== o) { o = q; nay = 1; } nay *= .82; pin.style.transform = nay > .02 ? `rotate(${(-17 * nay).toFixed(1)}deg)` : '';   // kim nảy khi qua nan
        t < 1 ? raf = requestAnimationFrame(tick) : het(); };
      raf = requestAnimationFrame(tick);
    };
    function xong(res) { busy = false; const s = slots[res.i], f = Object.assign({}, D.slotInfo(s, res.it), res.it ? { img: A.anh(res.it) } : 0), mac = res.it && f.kind !== 'food'; A.xong(); dem(); lichSu(); hop(f, 'Bạn nhận được', res.note, { mung: 1, mac: mac ? res.it : '' }); }
    function chiTiet(i) { const s = slots[i], f = D.slotInfo(s), L = s.kind === 'nhom' ? A.nhomDo(s.nh) : [];
      hop(f, 'Cơ hội ' + pc(s) + ' mỗi lượt', f.d, { L }); }

    /* hộp mừng và hộp chi tiết dùng chung */
    function hop(f, td, mo, c) {
      let w = document.getElementById('whWin'); if (!w) { w = document.createElement('div'); w.id = 'whWin'; w.className = 'wh-win'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); document.body.appendChild(w); }
      const R = D.RARITY[f.r], L = c.L || [], dong = () => { w.classList.remove('on', 'mung'); w.innerHTML = ''; };
      w.innerHTML = `<div class="wh-wc"><div class="td">${A.esc(td)}</div>${L.length ? `<h4>${A.esc(f.wn)}</h4><p>${A.esc(mo || '')}</p><div class="wh-mon">${L.map(id => `<span class="${A.co(id) ? 'co' : ''}" title="${A.esc(D.ITEMS[id].n)}"><img src="${ROOT + A.anh(id)}" alt="${A.esc(D.ITEMS[id].n)}"></span>`).join('')}</div>`
        : `<div class="an" style="background:radial-gradient(${R.bg},${R.bg} 55%,transparent 72%)"><img src="${ROOT + f.img}" alt=""></div><h4>${A.esc(f.n)}</h4><span class="rr" style="color:${R.k === 'l' ? '#8A5600' : R.k === 't' ? '#4A5B78' : R.c};background:${R.bg}">${R.n}</span><p>${A.esc(mo || '')}</p>`}
        <div class="nut">${c.mac ? '<button class="pet-b p2" data-whx type="button">Để sau</button><button class="pet-b" data-whm type="button">Mặc ngay</button>' : `<button class="pet-b" data-whx type="button">${c.mung ? 'Tuyệt!' : 'Đóng'}</button>`}</div></div>`;
      w.classList.toggle('mung', !!c.mung); w.classList.add('on'); w.onclick = e => { if (e.target.closest('[data-whm]')) A.macNgay(c.mac); if (e.target === w || e.target.closest('[data-whx],[data-whm]')) dong(); };
    }
  }
  window.PETWHEEL = { render };
})();
