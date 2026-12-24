/* Vòng quay may mắn — phong cách board game: viền gỗ, nẹp kim loại vàng, kim chỉ cố định trên đỉnh.
   Kết quả do MÁY CHỦ xác định (Cloudflare Worker /api/spin). Khi chưa bật máy chủ riêng thì
   bốc kết quả bằng crypto ngay trên máy NHƯNG ghi nhận vào hồ sơ TRƯỚC khi quay, nên tải lại trang
   vẫn nhận đúng phần thưởng đã ghi — không quay lại được để đổi kết quả.
   Kim luôn dừng đúng ô đã xác định: góc dừng tính ngược từ ô đó ra.
   Không dùng hiệu ứng giả vờ suýt trúng. Tỷ lệ công khai ngay trong bảng. */
(function () {
  if (window.PETWHEEL) return;

  /* màu từng ô theo độ hiếm, hai sắc độ xen kẽ cho dễ phân biệt */
  const TONE = {
    t: ['#F3E6CA', '#E7D5B0'], h: ['#BFE0F7', '#9CCDF0'],
    s: ['#DCC9F2', '#C4A9E8'], l: ['#FFE39C', '#FFD061']
  };
  const INK = '#5A4120', WOOD1 = '#8A5A2B', WOOD2 = '#6B4420', GOLD1 = '#F6D479', GOLD2 = '#C08D22';
  const SPIN_MS = 4600, TURNS = 5;
  const ease = t => 1 - Math.pow(1 - t, 4) * (1 + 4 * t);   // tăng tốc 25% đầu, giảm tốc dần suốt phần còn lại

  const CSS = `
  .wh-wrap{display:grid;grid-template-columns:minmax(0,320px) 1fr;gap:16px;align-items:start}
  .wh-left{position:relative}
  .wh-box{position:relative;width:100%;aspect-ratio:1;max-width:320px;margin:0 auto;touch-action:manipulation}
  .wh-box canvas{width:100%;height:100%;display:block;border-radius:50%}
  .wh-pin{position:absolute;left:50%;top:-9px;transform:translateX(-50%);z-index:3;filter:drop-shadow(0 3px 5px rgba(70,44,10,.45))}
  .wh-go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;
    width:27%;height:27%;border-radius:50%;border:3px solid ${GOLD2};cursor:pointer;
    background:radial-gradient(70% 70% at 36% 28%,#FFF0C0,${GOLD1} 46%,${GOLD2});
    color:${INK};font-weight:900;font-size:clamp(13px,3.6vw,17px);letter-spacing:.6px;font-family:var(--display,inherit);
    box-shadow:0 5px 14px rgba(70,44,10,.4),inset 0 2px 5px rgba(255,255,255,.75);transition:transform .09s}
  .wh-go:active{transform:translate(-50%,-50%) scale(.94)}
  .wh-go[disabled]{cursor:default;filter:grayscale(.45) brightness(.94)}
  .wh-go small{display:block;font-size:9.5px;font-weight:700;letter-spacing:0;opacity:.72;margin-top:1px}
  .wh-cnt{text-align:center;margin-top:11px;font-weight:800;color:#6B4A1E;font-size:14.5px}
  .wh-cnt span{color:#C9521F}
  .wh-note{text-align:center;color:#8A7555;font-size:12px;margin-top:3px;line-height:1.45}
  .wh-h{font-weight:800;color:#6B4A1E;margin:0 0 8px;font-size:14.5px}
  .wh-h.m{margin-top:14px}
  .wh-list{background:#fff;border:2px solid #E6D3AE;border-radius:14px;overflow:hidden}
  .wh-it{display:flex;align-items:center;gap:9px;padding:7px 10px;border-top:1px solid #F0E6D2;cursor:pointer}
  .wh-it:first-child{border-top:0}
  .wh-it:hover{background:#FDF7EA}
  .wh-it img{width:30px;height:30px;object-fit:contain;flex:0 0 auto}
  .wh-it b{flex:1;min-width:0;font-size:13.5px;color:#4A3A22;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .wh-it .rr{font-size:10.5px;font-weight:800;border-radius:999px;padding:1px 7px;flex:0 0 auto}
  .wh-it .pc{font-size:12.5px;font-weight:800;color:#6B4A1E;min-width:46px;text-align:right;flex:0 0 auto}
  .wh-hist{background:#fff;border:2px solid #E6D3AE;border-radius:14px;max-height:188px;overflow:auto}
  .wh-hist .hr{display:flex;align-items:center;gap:9px;padding:6px 10px;border-top:1px solid #F0E6D2;font-size:13px;color:#4A3A22}
  .wh-hist .hr:first-child{border-top:0}
  .wh-hist .hr img{width:24px;height:24px;object-fit:contain}
  .wh-hist .hr time{margin-left:auto;color:#9C8A6E;font-size:11.5px;flex:0 0 auto}
  .wh-em{text-align:center;color:#9C8A6E;padding:16px 10px;font-size:13px}
  .wh-win{position:fixed;inset:0;z-index:9900;display:none;align-items:center;justify-content:center;background:rgba(28,20,8,.6);padding:18px}
  .wh-win.on{display:flex}
  .wh-wc{position:relative;width:min(330px,100%);text-align:center;padding:24px 20px 20px;border-radius:22px;
    background:linear-gradient(170deg,#FFFDF5,#F7EAD2);border:2px solid #E3CFA8;box-shadow:0 20px 50px rgba(40,26,8,.45);
    animation:whPop .36s cubic-bezier(.2,1.4,.5,1)}
  @keyframes whPop{from{transform:scale(.72);opacity:0}to{transform:scale(1);opacity:1}}
  .wh-wc .ray{position:absolute;inset:-40%;z-index:0;border-radius:50%;opacity:.5;
    background:conic-gradient(from 0deg,rgba(255,214,107,.85) 0 6deg,transparent 6deg 30deg);animation:whSpin 9s linear infinite}
  @keyframes whSpin{to{transform:rotate(360deg)}}
  .wh-wc>*{position:relative;z-index:1}
  .wh-wc img{width:98px;height:98px;object-fit:contain;filter:drop-shadow(0 7px 14px rgba(110,78,26,.3))}
  .wh-wc h4{margin:8px 0 3px;font-size:21px;color:#6B4A1E;font-family:var(--display,inherit)}
  .wh-wc .rr{display:inline-block;font-size:11.5px;font-weight:800;border-radius:999px;padding:2px 10px}
  .wh-wc p{margin:9px 0 14px;color:#8A7555;font-size:13.5px;line-height:1.5}
  @media(max-width:620px){ .wh-wrap{grid-template-columns:1fr} .wh-box{max-width:288px} }
  `;

  function css() { if (!document.getElementById('wheel-css')) { const s = document.createElement('style'); s.id = 'wheel-css'; s.textContent = CSS; document.head.appendChild(s); } }

  /* ------- vẽ mặt vòng quay một lần vào canvas ngầm, lúc quay chỉ xoay ------- */
  function face(slots, px, imgs, D, ROOT) {
    const c = document.createElement('canvas'); c.width = c.height = px;
    const x = c.getContext('2d'), R = px / 2, step = Math.PI * 2 / slots.length;
    x.translate(R, R);

    /* vành gỗ ngoài */
    const wg = x.createLinearGradient(-R, -R, R, R);
    wg.addColorStop(0, '#A06B36'); wg.addColorStop(.42, WOOD1); wg.addColorStop(1, WOOD2);
    x.beginPath(); x.arc(0, 0, R - 1, 0, 7); x.fillStyle = wg; x.fill();
    x.lineWidth = 2; x.strokeStyle = '#4E3016'; x.stroke();
    /* vân gỗ nhẹ */
    x.save(); x.globalAlpha = .13; x.strokeStyle = '#3A2410'; x.lineWidth = 1.2;
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + .04 * Math.sin(i);
      x.beginPath(); x.arc(0, 0, R - 5 - (i % 4) * 1.6, a, a + .055); x.stroke(); }
    x.restore();

    const rOut = R * 0.885, rIn = R * 0.272;   // rIn khớp đúng mép nút QUAY để ô không bị nút che

    /* nẹp kim loại vàng ngoài */
    const gg = x.createLinearGradient(0, -rOut, 0, rOut);
    gg.addColorStop(0, '#FFF0BE'); gg.addColorStop(.35, GOLD1); gg.addColorStop(.7, GOLD2); gg.addColorStop(1, '#8E6413');
    x.beginPath(); x.arc(0, 0, rOut + R * 0.045, 0, 7); x.fillStyle = gg; x.fill();

    /* các ô phần thưởng */
    slots.forEach((s, i) => {
      const inf = D.slotInfo(s), tone = TONE[inf.r] || TONE.t, col = tone[i % 2];
      const a0 = -Math.PI / 2 + i * step, a1 = a0 + step;
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, rOut, a0, a1); x.closePath();
      const sg = x.createRadialGradient(0, 0, rIn, 0, 0, rOut);
      sg.addColorStop(0, col); sg.addColorStop(.62, col);
      sg.addColorStop(1, shade(col, -.14));
      x.fillStyle = sg; x.fill();
      x.lineWidth = 2.4; x.strokeStyle = 'rgba(90,65,32,.55)'; x.stroke();

      /* Ảnh vật phẩm và chữ nằm DỌC theo bán kính (từ tâm ra ngoài) cho rộng chỗ.
         Ô nằm nửa trái thì lật 180° để chữ không bị ngược. */
      const mid = a0 + step / 2, im = imgs[ROOT + inf.img], isz = R * 0.205;
      /* ảnh: dựng thẳng theo trục ô, đỉnh ảnh hướng ra vành ngoài */
      if (im && im.complete && im.naturalWidth) {
        x.save(); x.rotate(mid + Math.PI / 2);
        x.shadowColor = 'rgba(80,55,20,.28)'; x.shadowBlur = 5; x.shadowOffsetY = 2;
        x.drawImage(im, -isz / 2, -rOut * 0.775 - isz / 2, isz, isz);
        x.restore(); x.shadowBlur = 0; x.shadowOffsetY = 0;
      }
      /* chữ: chạy dọc theo bán kính cho rộng chỗ; ô nửa trái lật 180° để không bị ngược */
      const flip = Math.cos(mid) < 0, lab = inf.wn || inf.n;
      const x0 = rOut * 0.325, maxW = rOut * 0.645 - x0;        // khoảng trống giữa nút QUAY và ảnh
      x.save(); x.rotate(mid + (flip ? Math.PI : 0));
      let fs = R * 0.068;                                        // chữ dài thì tự thu nhỏ cho vừa ô
      const F = v => '800 ' + Math.round(v) + 'px "Be Vietnam Pro",system-ui,sans-serif';
      x.font = F(fs);
      while (x.measureText(lab).width > maxW && fs > R * 0.042) { fs -= R * 0.004; x.font = F(fs); }
      x.fillStyle = INK; x.textBaseline = 'middle';
      x.textAlign = flip ? 'right' : 'left';
      x.fillText(lab, (flip ? -1 : 1) * x0, 0);
      x.restore();
    });

    /* nẹp vàng trong + đinh tán */
    x.beginPath(); x.arc(0, 0, rOut, 0, 7); x.lineWidth = R * 0.052; x.strokeStyle = gg; x.stroke();
    x.beginPath(); x.arc(0, 0, rOut, 0, 7); x.lineWidth = 1.6; x.strokeStyle = 'rgba(80,55,15,.5)'; x.stroke();
    for (let i = 0; i < slots.length; i++) {
      const a = -Math.PI / 2 + i * step, rr = rOut + R * 0.004;
      x.beginPath(); x.arc(Math.cos(a) * rr, Math.sin(a) * rr, R * 0.024, 0, 7);
      const d = x.createRadialGradient(Math.cos(a) * rr - 1, Math.sin(a) * rr - 1, 0, Math.cos(a) * rr, Math.sin(a) * rr, R * 0.024);
      d.addColorStop(0, '#FFF6D8'); d.addColorStop(1, '#9A6E15'); x.fillStyle = d; x.fill();
    }
    /* trục giữa */
    x.beginPath(); x.arc(0, 0, rIn, 0, 7);
    const cg = x.createRadialGradient(-rIn * .3, -rIn * .3, 1, 0, 0, rIn);
    cg.addColorStop(0, '#FFF3CC'); cg.addColorStop(1, GOLD2); x.fillStyle = cg; x.fill();
    x.lineWidth = 2; x.strokeStyle = '#8E6413'; x.stroke();
    return c;
  }
  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(v + 255 * p)));
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function short(n) {                                 // tên ngắn, tối đa 2 dòng
    const w = String(n).split(' ');
    if (w.length <= 2) return [w.join(' ')];
    return [w.slice(0, 2).join(' '), w.slice(2).join(' ')];
  }

  /* ---------------- vẽ bảng ---------------- */
  function render(bd, A) {
    css();
    const D = A.data(), ROOT = A.ROOT, p = A.S();
    const slots = D.WHEEL, rates = D.wheelRates(slots), rmap = {};
    rates.forEach(r => rmap[r.id] = r.p);

    bd.innerHTML = `<div class="wh-wrap">
      <div class="wh-left">
        <div class="wh-box" id="whBox">
          <svg class="wh-pin" width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">
            <path d="M17 41 3.5 15.5A14.5 14.5 0 0 1 17 1a14.5 14.5 0 0 1 13.5 14.5z" fill="#7A4D20" stroke="#4E3016" stroke-width="2"/>
            <path d="M17 36 7 15.2A11 11 0 0 1 17 5.6a11 11 0 0 1 10 9.6z" fill="url(#whG)" stroke="#8E6413" stroke-width="1.6"/>
            <circle cx="17" cy="14" r="4" fill="#FFF3CC" stroke="#8E6413" stroke-width="1.4"/>
            <defs><linearGradient id="whG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#FFF0BE"/><stop offset=".55" stop-color="${GOLD1}"/><stop offset="1" stop-color="${GOLD2}"/>
            </linearGradient></defs></svg>
          <canvas id="whCv"></canvas>
          <button class="wh-go" id="whGo" type="button">QUAY<small id="whGoS"></small></button>
        </div>
        <div class="wh-cnt" id="whCnt"></div>
        <div class="wh-note" id="whNote">Tỷ lệ công khai ngay bên cạnh. Vật phẩm chỉ để sưu tập và trang trí,
          không tạo lợi thế khi chơi, và không đổi được ra tiền thật.</div>
      </div>
      <div>
        <div class="wh-h">Phần thưởng và tỷ lệ</div>
        <div class="wh-list" id="whList"></div>
        <div class="wh-h m">Lịch sử nhận thưởng</div>
        <div class="wh-hist" id="whHist"></div>
      </div></div>`;

    /* danh sách thưởng + tỷ lệ, bấm xem chi tiết */
    bd.querySelector('#whList').innerHTML = slots.map((s, i) => {
      const inf = D.slotInfo(s), R = D.RARITY[inf.r];
      return `<div class="wh-it" data-wi="${i}"><img src="${ROOT + inf.img}" alt="" loading="lazy">
        <b>${A.esc(inf.n)}</b><span class="rr" style="color:${R.c};background:${R.bg}">${R.n}</span>
        <span class="pc">${(rmap[s.id] * 100).toFixed(1)}%</span></div>`;
    }).join('');
    bd.querySelectorAll('[data-wi]').forEach(e => e.onclick = () => detail(+e.dataset.wi));

    drawHist();
    function drawHist() {
      const h = A.S().hist || [];
      bd.querySelector('#whHist').innerHTML = h.length ? h.slice(0, 30).map(r => {
        const s = slots.find(x => x.id === r.s) || slots[0], inf = D.slotInfo(s);
        const d = new Date(r.t);
        return `<div class="hr"><img src="${ROOT + inf.img}" alt=""><span>${A.esc(inf.n)}</span>
          <time>${('0' + d.getDate()).slice(-2)}/${('0' + (d.getMonth() + 1)).slice(-2)} ${('0' + d.getHours()).slice(-2)}:${('0' + d.getMinutes()).slice(-2)}</time></div>`;
      }).join('') : '<div class="wh-em">Chưa quay lần nào. Quay thử một lượt nhé!</div>';
    }

    /* ---- canvas ---- */
    const box = bd.querySelector('#whBox'), cv = bd.querySelector('#whCv'), ctx = cv.getContext('2d');
    let px = 0, faceCv = null, rot = 0, busy = false, raf = 0;
    const imgs = {};
    let pend = slots.length;
    slots.forEach(s => { const u = ROOT + D.slotInfo(s).img;
      if (imgs[u]) { if (!--pend) build(); return; }
      const im = new Image(); imgs[u] = im; im.onload = im.onerror = () => { if (!--pend) build(); }; im.src = u; });

    function size() {
      const w = Math.max(160, Math.round(box.clientWidth));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      px = Math.round(w * dpr); cv.width = cv.height = px;
      cv.style.width = cv.style.height = '100%';
    }
    function build() { size(); faceCv = face(slots, px, imgs, D, ROOT); paint(); }
    function paint() {
      if (!faceCv) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, px);
      ctx.translate(px / 2, px / 2); ctx.rotate(rot); ctx.drawImage(faceCv, -px / 2, -px / 2);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    const ro = ('ResizeObserver' in window) ? new ResizeObserver(() => { if (busy) return; build(); }) : null;
    if (ro) ro.observe(box);

    /* bấm vào một ô trên vòng quay -> chi tiết vật phẩm */
    cv.onclick = e => {
      if (busy) return;
      const r = cv.getBoundingClientRect(), cx = e.clientX - r.left - r.width / 2, cy = e.clientY - r.top - r.height / 2;
      if (Math.hypot(cx, cy) > r.width / 2 * .9 || Math.hypot(cx, cy) < r.width / 2 * .24) return;
      let a = Math.atan2(cy, cx) - rot + Math.PI / 2;
      a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      detail(Math.floor(a / (Math.PI * 2 / slots.length)) % slots.length);
    };

    function detail(i) {
      const s = slots[i], inf = D.slotInfo(s), R = D.RARITY[inf.r];
      win(inf, R, (rmap[s.id] * 100).toFixed(1) + '% mỗi lượt quay', inf.d, 'Đóng');
    }

    function cnt() {
      const q = A.S(), n = A.spins();
      bd.querySelector('#whCnt').innerHTML = n
        ? `Bạn còn <span>${n}</span> lượt quay${q.sp.free ? ' (có 1 lượt miễn phí hôm nay)' : ''}`
        : 'Hết lượt quay hôm nay — mai có lượt miễn phí mới, hoặc làm nhiệm vụ để nhận vé.';
      const g = bd.querySelector('#whGo');
      g.disabled = busy || !n;
      bd.querySelector('#whGoS').textContent = n ? ('còn ' + n) : '';
    }
    cnt();

    /* ---------------- QUAY ---------------- */
    let lastT = 0;
    bd.querySelector('#whGo').onclick = async () => {
      if (busy) return;
      if (Date.now() - lastT < 900) return;            // chống bấm dồn
      lastT = Date.now();
      if (!A.spins()) { A.toast('Hết lượt quay rồi. Làm nhiệm vụ để nhận thêm vé nhé!'); return; }
      busy = true; cnt();

      let res;
      try { res = await roll(A, slots); }
      catch (e) { busy = false; cnt(); A.toast(e && e.msg ? e.msg : 'Chưa quay được, thử lại giúp mình nhé.'); return; }

      /* góc dừng tính ngược từ ô máy chủ đã chọn: kim trên đỉnh luôn chỉ đúng ô đó */
      const step = Math.PI * 2 / slots.length;
      const center = (res.i + .5) * step;
      const base = ((rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let target = -center; target = ((target % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let delta = target - base; if (delta < 0) delta += Math.PI * 2;
      const total = TURNS * Math.PI * 2 + delta, from = rot, t0 = performance.now();

      cancelAnimationFrame(raf);
      const tick = now => {
        const t = Math.min(1, (now - t0) / SPIN_MS);
        rot = from + total * ease(t); paint();
        if (t < 1) raf = requestAnimationFrame(tick);
        else { rot = from + total; paint(); setTimeout(() => done(res), 240); }
      };
      raf = requestAnimationFrame(tick);
    };

    function done(res) {
      busy = false;
      const s = slots[res.i], inf = D.slotInfo(s), R = D.RARITY[inf.r];
      const got = grant(A, s);                          // bỏ thẳng vào kho tài khoản
      const q = A.S();
      q.hist.unshift({ t: Date.now(), s: s.id }); if (q.hist.length > 30) q.hist.length = 30;
      if (q.sp.pin && q.sp.pin.id === res.id) delete q.sp.pin;   // đã trao xong, xóa phiếu ghi nhận
      A.save(); A.refresh(); A.drawTabs(); cnt(); drawHist();
      A.petPlay('happy', 2400); A.bubble('Chúc mừng! Bạn nhận được ' + inf.n + '!');
      win(inf, R, 'Bạn nhận được', got.note, 'Tuyệt!');
    }

    /* hộp mừng / hộp chi tiết dùng chung */
    function win(inf, R, title, desc, btn) {
      let w = document.getElementById('whWin');
      if (!w) { w = document.createElement('div'); w.id = 'whWin'; w.className = 'wh-win'; document.body.appendChild(w); }
      w.innerHTML = `<div class="wh-wc"><i class="ray"></i>
        <div style="font-size:13px;font-weight:700;color:#8A7555">${A.esc(title)}</div>
        <img src="${ROOT + inf.img}" alt=""><h4>${A.esc(inf.n)}</h4>
        <span class="rr" style="color:${R.c};background:${R.bg}">${R.n}</span>
        <p>${A.esc(desc || '')}</p><button class="pet-btn" data-whx type="button">${A.esc(btn)}</button></div>`;
      w.classList.add('on');
      w.onclick = e => { if (e.target === w || e.target.closest('[data-whx]')) w.classList.remove('on'); };
    }
  }

  /* ---------------- xác định kết quả ----------------
     1) Máy chủ riêng đang bật  -> máy chủ bốc bằng số ngẫu nhiên an toàn và ghi giao dịch.
     2) Chưa bật                -> bốc bằng crypto trên máy, nhưng GHI NHẬN vào hồ sơ trước khi quay. */
  async function roll(A, slots) {
    const p = A.S();
    /* còn phiếu ghi nhận dở từ lần trước (mất mạng, tắt trang): trả lại đúng kết quả đó */
    if (p.sp.pin && slots[p.sp.pin.i]) return { i: p.sp.pin.i, id: p.sp.pin.id, resumed: 1 };

    const API = window.PBG_API || '';
    if (API && A.user()) {
      try {
        const tok = await A.user().getIdToken();
        const r = await fetch(API + '/api/spin', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: '{}' });
        const j = await r.json();
        if (r.ok && j && j.i != null) {
          const q = A.S(); q.sp.free = j.free || 0; q.sp.tk = j.tk || 0;
          q.sp.pin = { i: j.i, id: j.id, t: Date.now() }; A.save();
          return { i: j.i, id: j.id, server: 1 };
        }
        if (j && j.err === 'nospin') throw { msg: 'Hết lượt quay rồi.' };
      } catch (e) { if (e && e.msg) throw e; /* máy chủ lỗi -> quay tạm ở máy */ }
    }
    /* trừ lượt trước, rồi ghi phiếu kết quả, rồi mới quay */
    if (!A.spins()) throw { msg: 'Hết lượt quay rồi.' };
    if (p.sp.free > 0) p.sp.free--; else p.sp.tk--;
    const i = draw(slots);
    p.sp.pin = { i: i, id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t: Date.now() };
    A.save();
    return { i: i, id: p.sp.pin.id };
  }
  function draw(slots) {
    const tot = slots.reduce((s, x) => s + x.w, 0);
    const b = new Uint32Array(1); (crypto || window.msCrypto).getRandomValues(b);
    let r = b[0] / 4294967296 * tot;
    for (let i = 0; i < slots.length; i++) { r -= slots[i].w; if (r < 0) return i; }
    return slots.length - 1;
  }

  /* trao thưởng vào kho tài khoản */
  function grant(A, s) {
    const D = A.data();
    if (s.kind === 'xu') { A.wallet(s.n, 'Vòng quay may mắn'); return { note: '+' + s.n + ' xu đã vào ví của bạn.' }; }
    if (s.kind === 'exp') { const up = A.addPetXp(s.n); return { note: '+' + s.n + ' EXP Pet' + (up ? '. Pet lên cấp rồi!' : '.') }; }
    if (s.kind === 've') { A.addTicket(s.n); return { note: 'Thêm ' + s.n + ' lượt quay nữa!' }; }
    const it = D.ITEMS[s.it], r = A.addItem(s.it, 1);
    if (r && r.dup) return { note: 'Bạn đã có món này rồi, đổi thành ' + r.xu + ' xu.' };
    if (r && r.food) return { note: 'Đã cho vào tủ đồ. Dùng để cho Pet ăn nhé!' };
    return { note: 'Đã cho vào tủ đồ. Vào Tủ đồ để mặc cho Pet!' };
  }

  window.PETWHEEL = { render, draw };
})();
