/* Giảm lag dùng chung (theo mẫu nút của Thương Nhân Đá Quý). Chỉ những game nặng mới nạp file này, TRƯỚC core/table.js.
   - Nút "Giảm lag" trên thanh đầu, chỉ hiện trong ván: bấm là tắt hiệu ứng, bấm lại thì về mức cũ. Khung cố định, bật chỉ đổi màu.
   - Mức: full (đầy đủ) / lite (nhẹ) / off (tắt). Mức nằm ở <html class="nhe-off">, đổi mức thì phát sự kiện 'pbg-nhe'.
   - Không đụng luật chơi, không đụng bộ đếm giờ: hiệu ứng vẫn "chạy xong" ngay nên các bước chờ hiệu ứng không bị kẹt. */
(() => {
  if (window.PBGnhe) return;
  const id = (location.pathname.match(/games\/([^/]+)/) || [])[1] || '', d = document.documentElement;
  /* k: chỗ nhớ mức (dùng lại chỗ nhớ cũ của game nếu có), md: mức ban đầu, muc: các mức game có, nut: có nút trên thanh đầu */
  const G = {
    'tiec-sushi': { k: 'ts-fx', md: 'lite', muc: ['full', 'lite', 'off'], nut: 1 },
    'bien-muoi': { k: 'bm-fx', md: 'lite', muc: ['full', 'lite', 'off'], nut: 0 },
    'dao-khai-hoang': { k: 'kh-fx', md: 'lite', muc: ['full', 'lite', 'off'], nut: 1 },
    'co-ty-phu': { k: 'tp-nhe', md: 'full', muc: ['full', 'off'], nut: 1 },
    'duong-mon': { k: 'dm-nhe', md: 'full', muc: ['full', 'off'], nut: 1 },
    /* rieng: game tự tắt hiệu ứng trong mã của mình, chỉ cần dừng đúng vài phần có chuyển động (quét mọi phần tử lại nặng hơn) */
    'bang': { k: 'bang-nhe', md: 'full', muc: ['full', 'off'], nut: 1, rieng: ':is(.seat,.sbadge,.bgbar,.bghand,.pile,.pt,.tmr,.box,.yt,.bgbn,.bgc)' },
  }[id] || { k: 'pbg-nhe-' + id, md: 'full', muc: ['full', 'off'], nut: 1 };
  const doc = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ghi = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  let m = doc(G.k); if (!G.muc.includes(m)) m = G.md;
  let cu = doc(G.k + '-cu'); if (!G.muc.includes(cu) || cu === 'off') cu = G.md;
  const lop = () => { d.classList.toggle('nhe-off', m === 'off'); };
  const ve = () => { const b = document.getElementById('tb-nhe'); if (b) b.setAttribute('aria-pressed', m === 'off'); };
  function dat(x) { if (!G.muc.includes(x) || x === m) return; if (x === 'off') { cu = m; ghi(G.k + '-cu', cu); } m = x; ghi(G.k, m); lop(); ve(); dispatchEvent(new CustomEvent('pbg-nhe', { detail: m })); }
  lop();
  const st = document.createElement('style'); st.textContent = (G.rieng ? `
html.nhe-off ${G.rieng}{animation:none!important;transition:none!important}` : `
html.nhe-off body :is(*,*::before,*::after){animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:1ms!important;transition-delay:0s!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}`) + `
body:not(.ingame) #tb-nhe{display:none!important}
:root:root:root:root:root body .tb-top>#tb-nhe{order:19!important;flex:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:92px!important;min-width:0!important;height:32px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:99px!important;font:600 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif!important;letter-spacing:0!important;white-space:nowrap!important}
:root:root:root:root:root body:not(.ingame) .tb-top>#tb-nhe{display:none!important}
#tb-nhe svg{width:15px!important;height:15px!important;flex:none;fill:currentColor}
:root:root:root:root:root body .tb-top>#tb-nhe[aria-pressed=true]{background:#493c29!important;color:#ffda91!important;-webkit-text-fill-color:currentColor!important}
#tb-nhe:focus-visible{outline:2px solid #ffda91;outline-offset:2px}
@media (max-height:520px) and (orientation:landscape){:root:root:root:root:root body .tb-top>#tb-nhe{height:28px!important}}
/* điện thoại dọc: chỉ còn chữ, nhường chỗ cho tên trò và nút nhắn tin */
@media (max-width:640px) and (orientation:portrait){:root:root:root:root:root body .tb-top>#tb-nhe{width:62px!important;font-size:11.5px!important}#tb-nhe svg{display:none!important}}
/* máy tính bảng và điện thoại nằm ngang: thanh đầu một hàng còn phải chứa thứ tự lượt và tin cổ vũ, nút chỉ còn hình tia chớp */
@media (min-width:641px) and (max-width:1100px){:root:root:root:root:root body .tb-top>#tb-nhe{width:34px!important;font-size:0!important;gap:0!important}
/* thêm nút nhắn tin thì ô thứ tự lượt hẹp lại một chút, không thì hết chỗ cho tin cổ vũ */
:root:root:root:root:root body.ingame .tb-top #nv-ord>*{max-width:98px!important}}`;
  document.head.appendChild(st);
  /* hiệu ứng viết bằng Element.animate: khi tắt thì xong ngay (vẫn báo "finish") */
  const A = Element.prototype.animate;
  if (A) Element.prototype.animate = function (kf, o) { if (m === 'off') o = Object.assign({}, typeof o === 'object' ? o : {}, { duration: 1, delay: 0, endDelay: 0, iterations: 1 }); return A.call(this, kf, o); };
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('#tb-nhe')) return; const bat = m !== 'off'; dat(bat ? 'off' : cu);
    try { Table.API.toast(bat ? 'Đã giảm lag: tắt hiệu ứng cho máy chạy nhẹ' : 'Đã bật lại hiệu ứng'); } catch (x) { } });
  window.PBGnhe = { get: () => m, dat, muc: G.muc,
    nut: () => G.nut ? `<button type="button" class="tbtn" id="tb-nhe" aria-pressed="${m === 'off'}" aria-label="Giảm lag" title="Giảm lag: tắt hiệu ứng cho máy chạy nhẹ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4.5 13.5H11L9.5 22 19.5 9.800H13Z"/></svg>Giảm lag</button>` : '' };
})();
