/* Đo ô người chơi của Miền Viễn Tây: mọi nhãn trong ô phải hiện ĐỦ, không bị cắt, không bị hàng khác đè.
   Chạy trong trang (page.evaluate hoặc trang thử). Dùng chung cho tests-game/e2e/bang-ghe.spec.mjs. */
(() => {
  const CH = 'bart black cala gringo jesse jour kit lucky paul pedro rose sid slab suzy vult willy miner cardsharp sniper priest bandit drover gambler vet barkeep lefty underdog tinker'.split(' ');
  const TEN = ['Nguyễn Hoàng Dươ', 'Bảo Bình', 'Song Tử', 'Hanh', 'Bọ Cạp', 'Bạch Dương', 'Thiên Bình'];
  /* bộ trang bị thật của một người: mỗi loại một lá, súng một khẩu, tối đa 8 lá */
  const BO = [[], ['scho'], ['scope', 'scho'], ['barrel', 'mustang', 'scho'], ['barrel', 'mustang', 'scope', 'volc'], ['dyn', 'barrel', 'mustang', 'scope', 'winc'], ['jail', 'dyn', 'barrel', 'mustang', 'scope', 'winc', 'plate', 'calumet'], ['dyn'], ['scope', 'volc']];
  /* dựng một ván ở trạng thái cho trước. bo(i) = số thứ tự bộ trang bị của ghế i; sher(i) = ghế i là Cảnh sát trưởng */
  window.__bangVan = ({ n, bo, sher, ch = i => 'vet', hand = i => 10 + i % 3, dead = () => false, turn = 0, step = 'play', ten = TEN, hn = null, fc = null, store = 0, flip = false, dong = '', pend = null, them = [] }) => {
    const S = BG.newGame(Array.from({ length: n }, (_, i) => ({ name: ten[i], bot: true })), Date.now(), null, { dc: true, hn: false, fc: false });
    S.intro = 0; S.diceUntil = 0; S.evs = []; S.ev = null; S.pend = null; S.phase = 'play'; S.step = step; S.turn = turn; S.turnAt = Date.now(); S.log = ['Hanh rút 2 lá.'];
    const kho = BG.CARDS.map(c => c.id), lay = k => { const i = kho.findIndex(id => BG.CARDS[id].k === k); return i < 0 ? BG.CARDS.find(c => c.k === k).id : kho.splice(i, 1)[0]; };
    S.P.forEach((p, i) => { p.role = sher(i) ? 'sher' : 'out'; p.shown = p.role === 'sher'; p.ch = ch(i); p.max = BG.CH[p.ch].hp + (sher(i) ? 1 : 0); p.dead = dead(i); p.life = p.dead ? 0 : p.max - 1; if (p.dead) p.shown = true;
      p.eq = p.dead ? [] : BO[bo(i)].filter(k => !(k === 'jail' && sher(i))).map(lay); });
    const co = them.map(lay); S.P.forEach((p, i) => { p.hand = p.dead ? [] : Array.from({ length: hand(i) }, () => kho.pop() ?? 0); }); S.P[0].hand.unshift(...co); S.deck = S.deck.slice(0, 40); S.disc = [0]; S.evH = hn; S.evF = fc; if (dong) S.log.unshift(dong); if (flip) S.flip = { ids: [1, 2], pick: 2, ok: true }; if (store) { S.step = 'store'; S.store = { ids: kho.splice(0, store), order: [1], who: 1 }; } if (pend) { S.pend = pend; S.step = 'resp'; } return S; };
  const DAI = k => Object.entries(BG[k]).sort((a, b) => b[1].n.length - a[1].n.length)[0][0]; /* sự kiện có tên dài nhất */
  /* những cảnh khó nhất */
  window.__bangCanh = { 'ảnh của Phi': { n: 4, me: -1, turn: 2, bo: i => [7, 0, 0, 8][i], sher: i => i === 3, ch: i => ['lucky', 'slab', 'gringo', 'cala'][i], hand: i => [2, 3, 5, 0][i], ten: ['Song Tử', 'Song Ngư', 'Hanh', 'Bọ Cạp'] },
    ...Object.fromEntries([4, 5, 6, 7].flatMap(n => [0, -1].flatMap(me => [
      [`${n} người ${me < 0 ? 'xem' : 'chơi'}: ít trang bị`, { n, me, bo: i => (i + 1) % 3, sher: i => i === 1, ch: i => CH[(i * 5 + n) % CH.length], hand: i => i % 5 }],
      [`${n} người ${me < 0 ? 'xem' : 'chơi'}: mỗi người 3–4 lá, có người đã gục`, { n, me, bo: i => 3 + i % 2, sher: i => i === n - 1, dead: i => i === 2, ch: i => CH[(i * 3 + n) % CH.length] }],
      [`${n} người ${me < 0 ? 'xem' : 'chơi'}: ai cũng Cảnh sát trưởng 6 máu, thuốc nổ, 5–7 lá`, { n, me, bo: i => 5 + i % 2, sher: () => true }],
      [`${n} người ${me < 0 ? 'xem' : 'chơi'}: ai cũng bị nhốt, giữ thuốc nổ, 8 lá`, { n, me, bo: () => 6, sher: i => i === 0 && me === 0, ch: () => 'willy' }],
    ])).concat([4, 6, 7].flatMap(n => [
      [`${n} người: mình đang bị bắn, có 3 nút`, { n, me: 0, bo: i => 3 + i % 2, sher: i => i === 1, ch: i => i ? CH[(i * 3 + n) % CH.length] : 'sid', turn: 1, pend: { k: 'shot', who: 0, from: 1, need: 1, got: 0, kind: 'bang' } }],
      [`${n} người: mình phải bỏ bài cuối lượt`, { n, me: 0, bo: i => 3 + i % 2, sher: i => i === 1, step: 'discard' }],
      [`${n} người: đang chọn người để bắn`, { n, me: 0, bo: i => i ? 5 + i % 2 : 5, sher: i => i === 1, ch: i => CH[(i * 7 + n) % CH.length], them: ['bang'], chon: 'bang' }],
      [`${n} người: trên tay có đủ năm loại súng`, { n, me: 0, bo: i => [1, 2, 4, 5, 8][i % 5], sher: i => i === 1, them: ['volc', 'scho', 'remi', 'carb', 'winc'] }],
      [`${n} người: có sự kiện High Noon`, { n, me: 0, bo: i => 3 + i % 2, sher: i => i === 1, hn: 'doctor' }],
    ])).concat([4, 5, 6, 7].flatMap(n => [
      [`${n} người: hai sự kiện cùng lúc, nhật ký dài`, { n, me: 0, bo: i => 3 + i % 2, sher: i => i === 1, ch: i => CH[(i * 4 + n) % CH.length], hn: 'sermon', fc: 'medic', dong: 'Nguyễn Hoàng Dươ quậy phá, bắt Bạch Dương bỏ lá Thùng gỗ đang đặt trước mặt.' }],
      [`${n} người xem: hai sự kiện, đang rút thử hai lá`, { n, me: -1, bo: i => i % 4, sher: i => i === 0, ch: i => CH[(i * 6 + n) % CH.length], hn: 'sermon', fc: 'medic', flip: true }],
      [`${n} người: hai sự kiện tên dài, mình đang bị bắn`, { n, me: 0, bo: i => 3 + i % 2, sher: i => i === 1, ch: i => i ? CH[(i * 3 + n) % CH.length] : 'sid', turn: 1, hn: DAI('EVH'), fc: DAI('EVF'), pend: { k: 'shot', who: 0, from: 1, need: 1, got: 0, kind: 'bang' } }],
      [`${n} người: hai sự kiện tên dài, mình phải bỏ bài`, { n, me: 0, bo: i => 5 + i % 2, sher: i => i === 1, hn: DAI('EVH'), fc: DAI('EVF'), step: 'discard' }],
      [`${n} người: chợ phiên, người khác đang chọn`, { n, me: 0, bo: i => 2 + i % 3, sher: i => i === 1, turn: 1, store: n }],
    ]))) };
  /* vẽ một cảnh lên bàn đang mở (ván thật đã bị khoá vẽ), rồi chạm lá bài nếu cảnh cần chọn mục tiêu */
  window.__bangVe = ten => { const c = window.__bangCanh[ten], S = window.__bangVan(c), don = () => { document.querySelector('#bgintro')?.remove(); document.querySelectorAll('.bgban,.bgfx').forEach(e => e.remove()); };
    Table.API.me = () => c.me; Table.API.chip = i => { const t = S.seats[i].name; return PBGbot.is(t) ? '<span class="pcs s">' + PBGbot.av(t, { nt: 1 }) + '</span>' : ''; };
    don(); BGUI.render(S, c.me, Table.API); if (c.chon) { const id = S.P[c.me].hand.find(h => BG.CARDS[h].k === c.chon); document.querySelector(`#bg .bghand [data-cid="${id}"]`).click(); } don(); return S; };
  window.__bangDo = S => { const loi = [], vis = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; }, T = .75;
    const bang = document.querySelector('#bg'), sat = [...bang.querySelectorAll('.seat')], giua = bang.querySelector('.bgctr .piles').getBoundingClientRect();
    const cat = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > T && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > T;
    for (const s of sat) { const i = +s.dataset.seat, P = S.P[i], bao = m => loi.push(`ghế ${i + 1}: ${m}`), q = x => [...s.querySelectorAll(x)].filter(vis);
      const muc = [['chân dung', q('.sx .pt')], ['tên', q('.sn b')], ['nhân vật', q('.sn small')], ['vai', q('.rb')], ['máu', q('.bglife')], ['số bài', q('.ch.hc')], ['tầm bắn', q('.ch.rg')], ['khoảng cách', q('.ch.dc')], ['trạng thái', q('.st')], ['trang bị', q('.eqm')], ['còn lại', q('.eqmore')], ['nhãn Chọn', q('.aim')]];
      const co = Object.fromEntries(muc.map(([t, a]) => [t, a.length]));
      ['chân dung', 'tên', 'máu', 'số bài', 'tầm bắn'].forEach(t => co[t] === 1 || bao('thiếu ' + t)); if (!co['nhân vật'] && !co['nhãn Chọn']) bao('thiếu nhân vật');
      if (s.querySelector('.ch.dc') && !co['khoảng cách']) bao('thiếu khoảng cách'); const st = s.querySelectorAll('.st').length; if (co['trạng thái'] !== st) bao(`thiếu trạng thái (${co['trạng thái']}/${st})`);
      const con = +(q('.eqmore')[0]?.textContent.replace(/\D/g, '') || 0); if (co['trang bị'] + con !== P.eq.length) bao(`trang bị hiện ${co['trang bị']} lá, +${con}, thật ra có ${P.eq.length}`); if (P.eq.length && !co['trang bị']) bao('không thấy lá trang bị nào');
      const o = s.getBoundingClientRect(), L = muc.flatMap(([t, a]) => a.map(e => ({ t, e, r: e.getBoundingClientRect() })));
      for (const x of L) { for (let p = x.e.parentElement; p && p !== bang.parentElement; p = p.parentElement) { const c = getComputedStyle(p); if (c.overflow === 'visible' && p !== s) continue; const b = p.getBoundingClientRect(), v = { l: b.left + parseFloat(c.borderLeftWidth), t: b.top + parseFloat(c.borderTopWidth), r: b.right - parseFloat(c.borderRightWidth), b: b.bottom - parseFloat(c.borderBottomWidth) };
          if (x.r.left < v.l - T || x.r.right > v.r + T || x.r.top < v.t - T || x.r.bottom > v.b + T) { bao(`${x.t} bị cắt bởi ${p === s ? 'viền ô' : '.' + p.className.split(' ')[0]} (${Math.round(Math.max(v.l - x.r.left, x.r.right - v.r, v.t - x.r.top, x.r.bottom - v.b))}px)`); break; } }
        const m = document.elementFromPoint((x.r.left + x.r.right) / 2, (x.r.top + x.r.bottom) / 2); if (m && !s.contains(m)) bao(`${x.t} bị ${m.className || m.id} đè`); }
      for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (cat(L[a].r, L[b].r)) bao(`${L[a].t} đè ${L[b].t}`);
      const nho = q('.eqm .ec').map(e => e.getBoundingClientRect().width); if (nho.some(w => w < 15)) bao('lá trang bị nhỏ dưới 15px');
      if (cat(o, giua)) bao('ô đè lên chồng bài giữa'); sat.forEach(z => z !== s && cat(o, z.getBoundingClientRect()) && bao('ô đè ô khác')); }
    /* cả bàn: không khu nào đè khu nào, không phải cuộn */
    const mn = bang.querySelector('.bgmain'); if (mn.scrollHeight > mn.clientHeight + 1) loi.push(`bàn phải cuộn ${mn.scrollHeight - mn.clientHeight}px`);
    const khu = ['.bgme', '.bgbar', '.bghand'].map(k => bang.querySelector(k)).filter(Boolean); for (const k of khu) { const r = k.getBoundingClientRect(); if (r.bottom > innerHeight + 1) loi.push('.' + k.className.split(' ')[0] + ' lòi ra ngoài màn hình'); if (cat(r, giua)) loi.push('.' + k.className.split(' ')[0] + ' đè chồng bài giữa'); sat.forEach(z => cat(r, z.getBoundingClientRect()) && loi.push('.' + k.className.split(' ')[0] + ' đè ghế')); }
    for (const e of bang.querySelectorAll('.evchip')) { const r = e.getBoundingClientRect(); if ([...sat, ...khu].some(z => cat(r, z.getBoundingClientRect()))) loi.push('tên sự kiện đè ô người chơi hoặc khu của mình'); if (!e.closest('.piles') && cat(r, giua)) loi.push('tên sự kiện đè chồng bài giữa'); }
    const toi = bang.querySelector('.bgme'); if (toi) { const o = toi.getBoundingClientRect(); for (const k of ['.pt', '.mn b', '.bglife', '.rng', '.mr', '.mr small', '.slot']) for (const e of toi.querySelectorAll(k)) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.left < o.left - T || r.right > o.right + T || r.top < o.top - T || r.bottom > o.bottom + T) { loi.push(`khu của mình: ${k} bị cắt`); break; } } }
    const thanh = bang.querySelector('.bgbar'); if (thanh && thanh.scrollHeight > thanh.clientHeight + 1 && thanh.querySelectorAll('.bgbtn').length < 4) loi.push(`thanh nút phải cuộn ${thanh.scrollHeight - thanh.clientHeight}px`);
    const tay = bang.querySelector('.bghand'), len = tay && tay.querySelector('.bgc.sel'); if (len && len.getBoundingClientRect().top < tay.getBoundingClientRect().top - T) loi.push('lá đang chọn bị cắt ở mép trên');
    /* thanh thứ tự: người đang đi phải hiện đủ, không ô nào bị cắt dở ở mép */
    const ow = bang.querySelector('.bgord .ow'); if (ow) { const w = ow.getBoundingClientRect(); ow.querySelectorAll('.o').forEach((e, k) => { const r = e.getBoundingClientRect(), th = Math.min(r.right, w.right) - Math.max(r.left, w.left); if (th > 1 && th < r.width - 1.5) loi.push(`thanh lượt: ô ${k + 1} bị cắt dở (${Math.round(th)}/${Math.round(r.width)}px)`); if (e.classList.contains('on') && th < r.width - 1.5) loi.push('thanh lượt: không thấy đủ người đang đi'); }); }
    const rong = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().width; }; /* dư chưa tới 1px cũng thành … nên không dựa vào scrollWidth */
    /* chữ phải đọc được trọn: tên người máy, tên nhân vật, nhật ký. Tên người thật dài tới 16 chữ thì cho phép … khi ô đã kín */
    for (const e of bang.querySelectorAll('.seat .sn b,.seat .sn small,.bgme .mn b,.bgme .mn small,.bgme .tin,.logl span')) if (vis(e) && (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight + 2 || (!e.classList.contains('hai') && rong(e) > e.getBoundingClientRect().width + .02)) && !/Nguyễn Hoàng/.test(e.textContent)) loi.push(`${e.closest('.seat') ? 'ô' : e.closest('.bgme') ? 'khu của mình' : 'nhật ký'}: chữ bị cụt "${e.textContent.trim().slice(0, 40)}"`);
    return [...new Set(loi)]; };
  /* hiện một bảng thông báo dài rồi đo: không đè ô nào, không lòi khỏi màn hình */
  window.__bangBan = () => { document.querySelectorAll('.bgban').forEach(e => e.remove()); const loi = []; BGUI.banner('📜 Thầy Thuốc Ghé Qua', 'Mỗi lượt được bắn tối đa 2 lá BẮN! nếu có đủ bài.', 900); const b = [...document.querySelectorAll('.bgban')].at(-1); if (!b) return ['không thấy bảng thông báo'];
    const x = b.offsetWidth, y = b.offsetHeight, cx = parseFloat(b.style.left), cy = parseFloat(b.style.top), r = { left: cx - x / 2, right: cx + x / 2, top: cy - y / 2, bottom: cy + y / 2 };
    for (const e of document.querySelectorAll('#bg .seat,#bg .bgme,#bg .bghand,#bg .bgord')) { const q = e.getBoundingClientRect(); if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) loi.push('bảng thông báo đè lên ' + (e.classList.contains('seat') ? 'ô người chơi' : '.' + e.classList[0])); }
    if (parseFloat(getComputedStyle(b.querySelector('.t')).fontSize) < 12) loi.push('chữ bảng thông báo quá nhỏ'); b.remove(); return [...new Set(loi)]; };
})();
