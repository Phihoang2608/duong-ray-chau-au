/* Dựng cảnh bắn, súng máy, bộ lạc, thuốc nổ cho Miền Viễn Tây trên bàn đang mở (phần vẽ của ván thật đã bị khoá), bằng đúng luật trong game.js.
   Cần nạp lib/ghe-bang.js trước. Dùng chung cho e2e/bang-hieu-ung.spec.mjs. */
(() => {
  const id = k => BG.CARDS.find(c => c.k === k).id, la = (s, r1, r2, bo = []) => BG.CARDS.find(c => c.s === s && c.r >= r1 && c.r <= r2 && c.k !== 'dyn' && c.k !== 'jail' && !bo.includes(c.id)).id;
  /* ghế 0 là mình. Trả về S; __bangChay() bắt đầu cảnh */
  window.__bangCanhDong = ten => { const S = window.__bangVan({ n: 7, bo: i => [2, 3, 1, 4, 2, 3, 1][i], sher: i => i === (ten.startsWith('thuốc nổ') ? 0 : 2), ch: i => ['vet', 'rose', 'willy', 'paul', 'jour', 'slab', 'suzy'][i], hand: () => 5, turn: 1 });
    Table.API.me = () => 0; document.querySelectorAll('.bgban,.bgfx,#bgkill').forEach(e => e.remove()); document.querySelector('#bgintro')?.remove(); S.evN = 100; S.evs = [];
    S.P.forEach(P => { P.eq = P.eq.filter(c => !['dyn', 'jail', 'barrel'].includes(BG.kOf(c))); P.hand = P.hand.filter(c => ['stage', 'wells', 'store', 'cat', 'panic', 'duel'].includes(BG.kOf(c))); P.life = P.max; });
    const ve = () => BGUI.render(S, 0, Table.API), t = () => Date.now(); let chay = null;
    const tra = (n, ms) => { let k = 0; const f = () => { if (S.pend && k++ < n) { BG.apply(S, S.pend.who, { t: 'take' }, t()); ve(); setTimeout(f, ms); } }; setTimeout(f, ms); };
    if (ten === 'đứng yên') S.P[3].eq.push(id('dyn'));
    if (ten === 'bắn 1 phát') { S.P[1].hand = [id('bang')]; chay = () => { BG.apply(S, 1, { t: 'play', id: id('bang'), tg: 2 }, t()); ve(); tra(1, 1000); }; }
    if (ten === 'súng máy' || ten === 'bộ lạc') { const c = id(ten === 'súng máy' ? 'gatling' : 'indians'); S.P[1].hand = [c]; chay = () => { BG.apply(S, 1, { t: 'play', id: c }, t()); ve(); tra(6, 900); }; }
    if (ten.startsWith('thuốc nổ')) { /* người 2 giữ thuốc nổ. "chuyền rồi nổ": người 2 ngồi tù nên chuyền xong mất lượt, người 3 rút thử và nổ ngay trong cùng một nước */
      const no = la('s', 2, 9), kh = la('d', 2, 14), tu = la('c', 2, 14); S.P[1].hand = []; S.P[2].eq = [id('dyn')]; S.P[3].eq = [id('scope')]; S.deck = S.deck.filter(c => ![no, kh, tu].includes(c));
      if (ten === 'thuốc nổ: chuyền rồi nổ') { S.P[2].eq.push(id('jail')); S.deck.push(no, tu, kh); } else if (ten === 'thuốc nổ: nổ ngay') S.deck.push(no); else S.deck.push(kh);
      chay = () => { BG.apply(S, 1, { t: 'end' }, t()); ve(); }; }
    ve(); window.__bangChay = chay || (() => { }); window.__bangS = S; window.__bangDyn = id('dyn'); return S; };
  /* ghi lại những gì người chơi NHÌN THẤY ở từng khung hình */
  window.__bangGhi = (ms, ghe) => new Promise(ok => { const G = [], t0 = performance.now(), hien = e => e && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0;
    const f = () => { const L = document.getElementById('bgfxl'), bo = document.querySelector('#bg .pile.dis .bgc[data-cid]');
      G.push({ t: Math.round(performance.now() - t0), mau: document.querySelectorAll(`#bg .seat[data-p="${ghe}"] .bglife i.on`).length, giu: [...document.querySelectorAll('#bg .seat')].filter(s => hien(s.querySelector(`[data-zc="${window.__bangDyn}"]`))).map(s => +s.dataset.p), bo: bo ? +bo.dataset.cid : null, so: L ? L.childElementCount : 0,
        fx: [...new Set([...(L ? L.children : [])].map(e => e.className.split(' ')[0] + (e.classList.contains('no') ? '.no' : '')))], chu: [...document.querySelectorAll('#bgfxl .bgbangt,#bgfxl .bgdynshow b,.bgfx,.bgban')].map(e => e.textContent.trim()) });
      performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(G); }; requestAnimationFrame(f); });
})();
