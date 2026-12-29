/* PET CHUNG của 1 Ván Board Game: MỘT hệ thống duy nhất cho mọi trang và mọi game.
   - Con số cân bằng: core/petdata.js. Bộ vẽ: core/pet-hinh.js. Vòng quay: core/wheel.js.
   - Dữ liệu: users/{uid}.prog.pet trên Firestore. Mọi ô CHỈ TĂNG (số đếm chia theo từng máy, chuỗi có mốc giờ đứng đầu),
     nên hai máy gộp lại không mất và không nhân đôi, tải lại trang hay ghi lại nhiều lần vẫn ra đúng một kết quả.
     KHÔNG dùng delete: web lưu bằng set(merge) nên khóa đã xóa vẫn còn trên máy chủ.
   - Bản sao trên máy (pbg-pet:<uid>) giữ phần chưa kịp gửi khi mất mạng; lần vào sau tự gộp lại.
   - Trong ván: chỉ đứng ở chỗ game chừa sẵn, không có chỗ thì không hiện. Không bong bóng chat, không đè lên gì. */
(function () {
  const P = window.PBG, D = window.PETDATA; if (!P || !D || P.pet) return;
  const BASE = (document.currentScript && document.currentScript.src || 'core/').replace(/[^/]*$/, ''), ROOT = BASE.replace(/core\/$/, '');
  const V = '15', EXP = D.EXP, LOAI = D.LOAI, SP = Object.keys(LOAI);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const toast = (t, ms) => P.toast && P.toast(t, ms || 3200);
  const vn = t => new Date((t || Date.now()) + 7 * 3600e3), homNay = () => vn().toISOString().slice(0, 10);
  const thuHai = () => { const d = vn(); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
  function chuan(x) { return JSON.stringify(x || {}, (k, v) => k === 'v' ? undefined : v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, i) => (a[i] = v[i], a), {}) : v); }
  const trongVan = () => document.body.classList.contains('ingame');

  /* ================= DỮ LIỆU ================= */
  let dev = ls.get('pbg-pet-dev'); if (!/^\w{6}$/.test(dev || '')) { dev = Math.random().toString(36).slice(2, 8).padEnd(6, '0'); ls.set('pbg-pet-dev', dev); }
  const join = (a, b) => P.petJoin(a, b), san = () => !!(P.own && P.own() && P.prog && P.prog.save);
  let uid = '', cur = null, mayChu = ''; const TRONG = {};
  const khoa = () => 'pbg-pet:' + uid;
  /* trạng thái hiện tại: bản trên hồ sơ gộp với bản sao trên máy */
  function S() {
    if (!san()) return TRONG; const g = P.prog.G();
    if (uid !== P.user.uid) { uid = P.user.uid; cur = null; mayChu = chuan(g.pet); }
    if (g.pet !== cur || !cur) { let m = null; try { m = JSON.parse(ls.get(khoa())); } catch (e) { } cur = g.pet = join(join(g.pet || {}, cur || {}), m || {}); cur.v = 2; }
    return cur;
  }
  function luu(xu) { if (!san()) return; S(); ls.set(khoa(), JSON.stringify(cur)); if (xu) P.prog.save(); gui(300); ve(); }
  /* Ghi lên máy chủ bằng giao dịch: đọc bản mới nhất, gộp với bản trên máy, rồi mới ghi. Hai máy ghi cùng lúc vẫn đủ phần của cả hai.
     Tách khỏi xu: luật bảo mật có lúc từ chối lần ghi xu, không được kéo Pet mất theo. Lỗi mạng thì giữ trên máy và thử lại. */
  let gTm = 0, dangGui = false, canGui = false, lanHong = 0;
  function gui(ms) { canGui = true; clearTimeout(gTm); gTm = setTimeout(guiNgay, ms); }
  async function guiNgay() { if (dangGui || !canGui || !san() || !P.db || !P.db.runTransaction) return; if (navigator.onLine === false) return; dangGui = true; canGui = false; const u = P.user.uid;
    try { const ref = P.db.collection('users').doc(u); const moi = await Promise.race([P.db.runTransaction(t => t.get(ref).then(d => { if (!d.exists) return null; const may = (d.data().prog || {}).pet, j = join(may || {}, S()); if (chuan(j) !== chuan(may)) t.set(ref, { prog: { pet: j } }, { merge: true }); return j; })), new Promise((_, no) => setTimeout(no, 15000, new Error('cham')))]);
      lanHong = 0; if (moi && san() && P.user.uid === u) { const tr = chuan(cur); cur = P.prog.G().pet = join(moi, S()); ls.set(khoa(), JSON.stringify(cur)); if (chuan(cur) !== tr) ve(); if (chuan(cur) !== chuan(moi)) canGui = true; } }
    catch (e) { canGui = true; lanHong++; console.warn("[pet] chua luu duoc", e && (e.code || e.message)); } finally { dangGui = false; if (canGui) gui(lanHong ? Math.min(60000, 2000 * Math.pow(2, lanHong)) : 300); } }
  addEventListener('online', () => { lanHong = 0; if (canGui) gui(500); });
  /* quay lại trang sau một lúc: lấy phần máy khác vừa có */
  let xaTu = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { xaTu = Date.now(); if (canGui) guiNgay(); } else if (san() && Date.now() - xaTu > 60000) gui(400); });
  const o = (r, ...k) => k.reduce((a, x) => a[x] = a[x] || {}, r);
  const tong = m => Object.values(m || {}).reduce((a, b) => a + (+b || 0), 0);
  const cong = (r, k, n) => { const m = o(r, k); m[dev] = (m[dev] || 0) + n; };          // chỉ cộng vào ô của máy này
  const dat = (r, k, v) => { r[k] = Date.now().toString(36).padStart(9, '0') + '|' + v; }; // ghi sau thắng ghi trước
  const lay = (r, k, d) => { const x = r && r[k]; return x ? x.slice(10) : d; };
  const demNgay = (r, k) => { const x = (r && r[k] || '').split('|'); return x[0] === homNay() ? +x[1] : 0; };
  const congNgay = (r, k, n) => { r[k] = homNay() + '|' + String(demNgay(r, k) + n).padStart(6, '0'); };

  const cd = () => S().s || {};
  const expCua = sp => tong((S().x || {})[sp]), capTu = e => Math.min(EXP.capToiDa, 1 + Math.floor(e / EXP.capMoi)), cap = sp => capTu(expCua(sp));
  const capCao = () => Math.max(...SP.map(cap));
  const daChon = () => !!LOAI[lay(cd(), 'a', '')], chon = () => { const a = lay(cd(), 'a', ''); return LOAI[a] ? a : SP[0]; };
  const duocDoi = () => !daChon() || cap(chon()) >= D.CAP_DOI;   // con đang nuôi đạt cấp D.CAP_DOI mới được đổi
  const dang = sp => Math.min(2, (S().ev || {})[sp] || 0);
  const tenPet = sp => { sp = sp || chon(); return lay(cd().n, sp, '') || LOAI[sp].ten[dang(sp)]; };
  const coDo = id => { const i = D.ITEMS[id]; return !!i && (!!i.san || !!(S().own || {})[id]); };
  const hopLoai = (id, sp) => { const i = D.ITEMS[id]; return !!i && (!i.hop || i.hop.indexOf(sp) >= 0); };
  const mac = (sp, k) => { const id = lay((cd().e || {})[sp], k, ''); return id && coDo(id) && hopLoai(id, sp) ? id : ''; };
  const doAn = id => Math.max(0, tong((S().fi || {})[id]) - tong((S().fo || {})[id]));
  const ve0 = () => Math.max(0, tong(S().ti) - tong(S().to)), mienPhi = () => san() && (S().fr || '') < homNay() ? 1 : 0, luotQuay = () => san() ? mienPhi() + ve0() : 0;
  const expCho = () => Math.max(0, tong(S().ci) - tong(S().co));
  const duocTien = sp => { sp = sp || chon(); const c = LOAI[sp].tien[dang(sp)]; return c != null && cap(sp) >= c; };
  const an = () => ls.get('pbg-pet-an') === '1';
  const NHE = () => { const v = ls.get('pbg-pet-nhe'); if (v) return v === '1'; if (Date.now() - (+ls.get('pbg-pet-cham') || 0) < 7 * 864e5) return true; return (navigator.deviceMemory || 8) <= 3 || !!(navigator.connection && navigator.connection.saveData) || matchMedia('(prefers-reduced-motion:reduce)').matches; };
  /* bộ vẽ báo máy chạy không nổi: nhớ 7 ngày, chuyển sang ảnh tĩnh. Người chơi bật lại được trong Thông tin Pet */
  function mayCham() { if (ls.get('pbg-pet-nhe') === '0') return; ls.set('pbg-pet-cham', String(Date.now())); setTimeout(hinhLai, 0); }

  function them(id, n) { const i = D.ITEMS[id], s = S(); if (!i) return ''; n = n || 1;
    if (i.k === 'food') { cong(o(s, 'fi'), id, n); return i.n + ' đã vào Tủ đồ.'; }
    if (coDo(id)) { const x = D.DUP_XU[i.r] || 20; P.prog.wallet(x, 'Vật phẩm trùng: ' + i.n); return 'Bạn đã có món này, đổi thành ' + x + ' xu.'; }
    o(s, 'own')[id] = 1; const sp = chon(); return hopLoai(id, sp) ? 'Đã vào Tủ đồ, mặc được cho ' + tenPet(sp) + '.' : 'Đã vào Tủ đồ. Món này hợp với ' + hopVoi(id) + '.'; }
  const hopVoi = id => { const h = D.ITEMS[id].hop; return h ? h.map(x => LOAI[x].n).join(', ') : 'mọi Pet'; };

  /* chuyển dữ liệu của bản Pet cũ (chỉ nằm trên máy). Mỗi máy một ô riêng 'm'+mã máy: chuyển lại bao nhiêu lần cũng chỉ tính một lần */
  function chuyenCu() {
    let c = null; try { c = JSON.parse(ls.get('thu-cung:' + uid)); } catch (e) { } if (!c || !Array.isArray(c.ds)) return false;
    const s = S(), tr = JSON.stringify(s), M = { non: ['hat', 'h-non-la'], khan: ['scarf', 'k-khan-do'], ao: ['suit', 'k-ao-choang'] }, lanDau = !(s.mg || {})[dev];
    c.ds.slice(0, 3).forEach((q, i) => { const sp = ['soi', 'rong', 'saola'][i], e = (Math.max(1, +q.cap || 1) - 1) * EXP.capMoi + Math.max(0, Math.min(EXP.capMoi - 1, +q.xp || 0));
      if (e > 0) { const m = o(s, 'x', sp); m['m' + dev] = Math.max(m['m' + dev] || 0, e); }
      if (q.gd > 0) o(s, 'ev')[sp] = Math.max(o(s, 'ev')[sp] || 0, Math.min(2, q.gd));
      Object.keys(M).forEach(k => { if (q.mac && q.mac[k]) { if (!D.ITEMS[M[k][1]].san) o(s, 'own')[M[k][1]] = 1; if (lanDau && !lay((cd().e || {})[sp], M[k][0], '')) dat(o(s, 's', 'e', sp), M[k][0], M[k][1]); } }); });
    if (lanDau) { if (!lay(cd(), 'a', '') && c.ds.some(q => q.cap > 1 || q.xp > 0 || q.gd > 0)) dat(o(s, 's'), 'a', ['soi', 'rong', 'saola'][c.pet] || 'soi'); if (c.an) ls.set('pbg-pet-an', '1'); }
    o(s, 'mg')[dev] = 1; return JSON.stringify(s) !== tr;
  }

  /* nhiệm vụ đã nhận thưởng (ở bất kỳ trang nào) thì được vé quay, mỗi nhiệm vụ mỗi kỳ một lần */
  function doiVe() { if (!san()) return 0; let M; try { M = P.prog.missions(); } catch (e) { return 0; }
    const s = S(), q = o(s, 'qt'); let n = 0; const xet = (id, ky, sl) => { if ((q[id] || '') < ky) { q[id] = ky; cong(s, 'ti', sl); n += sl; } };
    M.d.forEach(m => m.got && xet(m.id, homNay(), EXP.veNgay)); M.w.forEach(m => m.got && xet(m.id, thuHai(), EXP.veTuan)); if (M.wb.got) xet('wb', thuHai(), EXP.veTronTuan);
    if (n) luu(); return n; }

  /* ================= EXP: CHỈ khi ván kết thúc hợp lệ ================= */
  let cho = [];
  function van(v) { /* v:{win,online,game,title,giay,khoa} do core/account.js gọi đúng lúc ván kết thúc */
    if (!san()) { if (cho.length < 5) cho.push(v); return 0; }
    if (!(v.giay >= EXP.vanToiThieu)) return 0;
    const s = S(), sp = chon(), now = Date.now(), k = String(v.khoa || ''), g = s.g = s.g || [];
    if (k && g.some(x => { const [t, h] = x.split('|'); return h === k && now - parseInt(t, 36) < 10 * 6e4; })) return 0;   // cùng một ván báo hai lần (hai tab, nối lại mạng)
    if (k) { g.unshift(now.toString(36).padStart(9, '0') + '|' + k); g.length = Math.min(g.length, 30); }
    const on = !!v.online, tran = on ? EXP.tranNguoiNgay : EXP.tranMayNgay, b = o(s, 'bd'), goc = v.win ? (on ? EXP.thangNguoi : EXP.thangMay) : EXP.choiXong;
    const e = Math.max(0, Math.min(goc, tran - demNgay(b, on ? 'o' : 'm'))), th = e ? Math.min(expCho(), EXP.choMoiVan) : 0, c0 = cap(sp);
    if (e) { congNgay(b, on ? 'o' : 'm', e); if (!daChon()) cong(s, 'ci', e); /* chưa chọn Pet: để dành, không mất */ else { if (th) cong(s, 'co', th); cong(o(s, 'x'), sp, e + th); } }
    if (daChon()) daCham(); luu(); if (!daChon()) { setTimeout(() => toast('Chọn một Pet ở trang chủ để nhận ' + e + ' EXP vừa rồi.'), 3600); return 0; } const c1 = cap(sp), T = tenPet(sp), kq = c1 > c0 ? 'lencap' : v.win ? 'mung' : 'buon'; hv(kq, 5000); ls.set('pbg-pet-kq', Date.now() + '|' + kq);
    setTimeout(() => toast(!e ? T + ' đã đủ EXP ' + (on ? '' : 'với máy ') + 'hôm nay.' : duocTien(sp) && c1 > c0 ? T + ' đủ cấp tiến hóa rồi! Mở Pet để tiến hóa.' : c1 > c0 ? T + ' lên cấp ' + c1 + '!' : T + ' +' + (e + th) + ' EXP'), 3600);
    /* Pet phản ứng ngay cho ra con vật sống: thắng thì nhảy mừng, thua thì ỉu một lúc rồi thôi. */
    try { const H = window.PETHINH; if (H && CHO) { if (v.win) { H.thuc && H.thuc(); H.vui && H.vui(); hv('vui', 3200); } else { H.buon && H.buon(); hv('doi', 2600); } } } catch (e) { }
    return e + th;
  }

  /* ================= QUÀ, VÒNG QUAY, CHO ĂN ================= */
  const quaCho = () => { if (!san()) return []; const c = capCao(), l = S().lv || {}; return Object.keys(D.QUA_CAP).filter(k => +k <= c && !l[k]).map(k => ({ k, q: D.QUA_CAP[k] })); };
  const nvCho = () => { try { const M = P.prog.missions(); return M.d.concat(M.w).filter(m => m.done && !m.got).concat(M.wb.ready && !M.wb.got ? [{ id: 'wb', n: 'Trọn bộ nhiệm vụ tuần' }] : []); } catch (e) { return []; } };
  function nhanNV(id) { try { id === 'wb' ? P.prog.weekBonusClaim() : P.prog.missionClaim(id); } catch (e) { } const n = doiVe(); luu(); if (n) toast('Nhận thưởng xong, +' + n + ' vé quay!'); }

  function nhanCap(k) { const s = S(), q = D.QUA_CAP[k]; if (!q || (s.lv || {})[k] || +k > capCao()) return ''; o(s, 'lv')[k] = 1; const t = q[0] === 've' ? (cong(s, 'ti', q[1]), '+' + q[1] + ' vé quay') : them(q[1]); luu(1); return t; }

  /* Trừ lượt, bốc ô, trao thưởng và ghi lịch sử trong CÙNG một lần lưu, xong mới cho vòng quay chạy.
     Tắt trang giữa chừng vẫn có đúng phần thưởng đó, tải lại không đổi được kết quả. */
  function quay() {
    if (!san()) throw { msg: 'Đăng nhập để quay nhé.' }; if (navigator.onLine === false) throw { msg: 'Đang mất mạng, chưa quay được. Lượt của bạn vẫn còn nguyên.' }; if (!luotQuay()) throw { msg: 'Hết lượt quay rồi.' };
    const s = S(), W = D.WHEEL; if (mienPhi()) s.fr = homNay(); else cong(s, 'to', 1);
    const b = new Uint32Array(1); crypto.getRandomValues(b); let r = b[0] / 4294967296 * W.reduce((a, x) => a + x.w, 0), i = W.length - 1; for (let k = 0; k < W.length; k++) { r -= W[k].w; if (r < 0) { i = k; break; } }
    const w = W[i]; let note = '', it = '';
    if (w.kind === 'nhom') { let L = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].k === w.nh && hopLoai(id, chon())); if (w.nh !== 'food') { const m = L.filter(id => !coDo(id)); if (m.length) L = m; } crypto.getRandomValues(b); it = L[b[0] % L.length]; }
    s.h = [Date.now().toString(36).padStart(9, '0') + '|' + dev + '|' + w.id + (it ? '|' + it : '')].concat(s.h || []).slice(0, 30);
    if (w.kind === 'xu') { P.prog.wallet(w.n, 'Vòng quay may mắn'); note = '+' + w.n + ' xu đã vào ví.'; }
    else if (w.kind === 'exp') { cong(s, 'ci', w.n); note = 'Chơi xong ván kế tiếp là Pet được cộng.'; }
    else if (w.kind === 've') { cong(s, 'ti', w.n); note = 'Thêm ' + w.n + ' lượt quay!'; }
    else note = them(it || w.it);
    dangQ = bang() ? Date.now() + 5200 : 0; luu(1); return { i, note, it };
  }
  function choAn(id, im) { const s = S(), i = D.ITEMS[id]; if (!i || !doAn(id)) return false; if (demNgay(s, 'fd') >= EXP.anMoiNgay) { toast('Hôm nay Pet ăn đủ rồi, mai cho ăn tiếp nhé!'); return false; }
    cong(o(s, 'fo'), id, 1); congNgay(s, 'fd', 1); cong(s, 'ci', i.exp); daCham(); luu(); if (im) return true; hv('an'); nenMat(); toast('Ngon quá! Ván kế tiếp được thêm ' + i.exp + ' EXP.'); }
  const sachTen = v => String(v || '').normalize('NFC').replace(/[<>|\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  function datTen(sp, v) { v = sachTen(v); dat(o(S(), 's', 'n'), sp, LOAI[sp].ten.includes(v) ? '' : v); luu(); }
  function chonPet(sp) { if (!LOAI[sp] || sp === lay(cd(), 'a', '')) return false; if (!duocDoi()) { toast(tenPet() + ' phải đạt cấp ' + D.CAP_DOI + ' mới đổi được Pet.'); return false; }
    dat(o(S(), 's'), 'a', sp); xemSp = ''; luu(); hinhLai(); datSau(); return true; }
  function macDo(id) { const i = D.ITEMS[id], sp = chon(); if (!i || !coDo(id)) return; if (!hopLoai(id, sp)) return toast(i.n + ' hợp với ' + hopVoi(id) + '.');
    const e = o(S(), 's', 'e', sp); dat(e, i.k, mac(sp, i.k) === id ? '' : id); luu(); hinhLai(); if (mac(sp, i.k) === id) hv('metit'); }

  /* ================= HÌNH ================= */
  const nap = {}; const js = f => nap[f] = nap[f] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = BASE + f + '?v=' + V; e.onload = ok; e.onerror = () => { delete nap[f]; e.remove(); no(); }; document.head.appendChild(e); });
  const anhNho = sp => `<img src="${ROOT}assets/pet/c-${{ soi: 's', rong: 'r', saola: 'l' }[sp]}${dang(sp) + 1}.webp" alt="" width="160" height="160" decoding="async">`;
  const nhom = () => '<div class="pet-n3">' + SP.map(anhNho).join('') + '</div>', anhPet = () => daChon() ? anhNho(chon()) : nhom();
  let xemSp = '', tenGo = '', loaiDo = 'hat';   // con đang ngắm thử trong màn chọn
  let CHO = null, luotVe = 0;   // CHO: chỗ đang đứng {el, lon, game}
  const doLop = sp => { const r = {}; ['hat', 'scarf', 'suit', 'wing'].forEach(k => { const i = D.ITEMS[mac(sp, k)]; if (i && i.lop) r[k] = i.lop; }); return r; };
  async function hinhVao(c) { /* đưa Pet vào một chỗ đứng; mỗi lúc chỉ một chỗ có hoạt ảnh */
    const l = ++luotVe, sp = c.lon && xemSp || chon(), H = window.PETHINH; if (CHO && CHO.el !== c.el && CHO.el.isConnected) CHO.el.innerHTML = anhPet(); CHO = c;
    if (H) H.thao(); if (!daChon() && !(c.lon && xemSp)) { c.el.innerHTML = nhom(); return; } c.el.innerHTML = anhNho(sp);
    try {
      await js('pet-hinh.js'); if (l !== luotVe) return; PETHINH.nhe(NHE()); PETHINH.khiCham = mayCham; nenMat(); if (await PETHINH.dat({ sp, gd: dang(sp), mac: doLop(sp) }) && l === luotVe) { c.el.innerHTML = ''; PETHINH.gan(c.el, { lon: c.lon, lat: c.lat }); c.xong && c.xong(1); }
      else if (l === luotVe && c.xong) c.xong(0);
    } catch (e) { if (l === luotVe && c.xong) c.xong(0); }
  }
  function hinhLai() { if (CHO && CHO.el.isConnected) hinhVao(CHO); }
  /* k: tên biểu cảm trong core/pet-hinh.js (BC). Chế độ nhẹ vẫn đổi mắt, chỉ không nhảy */
  /* Đến lượt người chơi: Pet tỉnh dậy, nghiêng đầu ngó sang. Bám vào tiếng báo lượt sẵn có của core/audio.js
     nên không phải sửa từng game, và tôn trọng cài đặt tắt tiếng (vẫn phản ứng hình, chỉ không kêu). */
  /* Ảnh khoe Pet: nền ấm, Pet to giữa khung, tên, cấp, loài và địa chỉ web. Tải thẳng về máy. */
  async function anhKhoe() {
    const H = window.PETHINH; if (!H || !H.chup) return toast('Mở Pet lên rồi chụp nhé.');
    toast('Đang chụp…');
    const k = await H.chup(); if (!k) return toast('Chưa chụp được, thử lại sau một giây nhé.');
    const sp = chon(), W = 1080, Hc = 1350, c = document.createElement('canvas'); c.width = W; c.height = Hc; const x = c.getContext('2d');
    const nen = x.createLinearGradient(0, 0, 0, Hc); nen.addColorStop(0, '#2d1430'); nen.addColorStop(.55, '#4a1d33'); nen.addColorStop(1, '#2a1026');
    x.fillStyle = nen; x.fillRect(0, 0, W, Hc);
    const r = x.createRadialGradient(W / 2, Hc * .46, 40, W / 2, Hc * .46, W * .62);
    r.addColorStop(0, 'rgba(255,214,140,.30)'); r.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = r; x.fillRect(0, 0, W, Hc);
    /* cắt bớt viền trong suốt quanh Pet để nó to và nằm giữa khung, không bị lọt thỏm */
    let sx = 0, sy = 0, sw = k.width, sh = k.height;
    try { const d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data;
      let x0 = k.width, y0 = k.height, x1 = -1, y1 = -1;
      for (let y = 0; y < k.height; y++) for (let i = y * k.width * 4 + 3, xx = 0; xx < k.width; xx++, i += 4)
        if (d[i] > 12) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) { const m = Math.round(Math.max(x1 - x0, y1 - y0) * .06);
        sx = Math.max(0, x0 - m); sy = Math.max(0, y0 - m);
        sw = Math.min(k.width - sx, x1 - x0 + 1 + m * 2); sh = Math.min(k.height - sy, y1 - y0 + 1 + m * 2); }
    } catch (e) { }
    const vua = Math.min(W * .80 / sw, Hc * .60 / sh), pw = sw * vua, ph = sh * vua;
    x.drawImage(k, sx, sy, sw, sh, (W - pw) / 2, Hc * .44 - ph / 2, pw, ph);
    x.textAlign = 'center'; x.fillStyle = '#ffe9bd';
    x.font = '700 76px "Times New Roman",Times,serif'; x.fillText(tenPet(sp), W / 2, Hc * .80);
    x.fillStyle = '#e4c7a8'; x.font = '40px "Times New Roman",Times,serif';
    x.fillText(LOAI[sp].n + ' · Cấp ' + cap(sp), W / 2, Hc * .855);
    x.fillStyle = 'rgba(255,233,189,.72)'; x.font = '34px "Times New Roman",Times,serif';
    x.fillText('1vanbgvn.com', W / 2, Hc * .945);
    const ten = 'pet-' + tenPet(sp).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() + '.png';
    c.toBlob(bl => { if (!bl) return toast('Chưa chụp được.'); const u = URL.createObjectURL(bl), a = document.createElement('a');
      a.href = u; a.download = ten || 'pet.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      toast('Đã lưu ảnh ' + tenPet(sp) + ' về máy.'); }, 'image/png');
  }

  function luotToi() { const H = window.PETHINH; if (!H || !CHO || !san() || !daChon()) return; try { H.thuc && H.thuc(); hv('nghieng', 1800); } catch (e) { } }
  (function () { const g = () => { if (typeof SFX === 'undefined' || SFX.__pet) return !!(typeof SFX !== 'undefined'); SFX.__pet = 1; const c = SFX.myTurn; if (typeof c === 'function') SFX.myTurn = function () { try { luotToi(); } catch (e) { } return c.apply(this, arguments); }; return true; };
    if (!g()) { let n = 0; const t = setInterval(() => { if (g() || ++n > 40) clearInterval(t); }, 300); } })();

  function hv(k, ms) { const H = window.PETHINH; if (H && CHO && H.bieuCam) H.bieuCam(k, ms); }
  /* vẻ mặt giữ lâu theo cách chăm: vắng 3 ngày thì dỗi, hôm nay chưa ăn thì đói, khuya thì buồn ngủ */
  const vangNgay = () => { const g = san() && S().gp; return g ? Math.round((Date.parse(homNay()) - Date.parse(g)) / 864e5) : 0; };
  const gio = () => vn().getUTCHours(), khuya = () => gio() >= 22 || gio() < 5;
  const tamTrang = () => !san() || !daChon() ? '' : vangNgay() >= 3 ? 'gian' : !demNgay(S(), 'fd') ? 'doi' : khuya() ? 'buonngu' : '';
  const nenMat = () => { const H = window.PETHINH; if (H && H.nen) H.nen(CHO && CHO.nen != null ? CHO.nen : xemSp ? '' : tamTrang()); };
  /* thanh Vui vẻ: ăn, được vuốt ve và chơi game trong ngày */
  const doVui = () => { const b = S().bd, choi = demNgay(b, 'o') + demNgay(b, 'm') > 0; return Math.min(100, 10 + demNgay(S(), 'fd') * 10 + Math.min(3, demNgay(S(), 'vv')) * 8 + (choi ? 16 : 0)); };
  /* đã chăm hôm nay: ghi một ô ngày, chỉ tăng nên gộp hai máy vẫn đúng */
  function daCham() { const s = S(); if ((s.gp || '') < homNay()) { s.gp = homNay(); return true; } return false; }
  function vuot() { if (!san() || !daChon()) return; const s = S(), m = daCham(); if (demNgay(s, 'vv') < 3) { congNgay(s, 'vv', 1); luu(); } else if (m) luu(); }
  /* mỗi ngày một bánh quy miễn phí */
  const banhFree = () => san() && daChon() && (S().bq || '') < homNay();
  function nhanBanh() { if (!banhFree()) return false; const s = S(); s.bq = homNay(); cong(o(s, 'fi'), 'f-banh-quy', 1); luu(); return true; }
  /* mua đồ ăn ngay trong phòng: cùng giá, cùng ví xu với Shop */
  function muaAn(id) { const i = D.ITEMS[id], gia = D.giaShop(id); if (!san() || !i || i.k !== 'food' || !gia) return false; const x = P.prog.G().xu || 0; if (x < gia) { toast('Chưa đủ xu: cần ' + gia + ', bạn có ' + x + '. Chơi game và nhận quà hằng ngày để có thêm nhé!'); return false; }
    P.prog.wallet(-gia, 'Mua: ' + i.n); cong(o(S(), 'fi'), id, 1); luu(1); try { P.prog.refresh(); } catch (e) { } return true; }

  /* ================= GIAO DIỆN ================= */
  const CSS = `
  .pet-b{appearance:none;border:0;border-radius:12px;min-height:44px;padding:8px 14px;background:linear-gradient(#FF9A36,#F0760F);color:#fff;text-shadow:0 1px 1px rgba(110,45,0,.45);font-weight:700;font-size:15px;line-height:1.25;font-family:inherit;cursor:pointer;touch-action:manipulation;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;box-sizing:border-box;text-align:center}
  .pet-b.p2{background:#EAF0F8;color:#1D2A4A;text-shadow:none}.pet-b:active{transform:scale(.97)}.pet-b:disabled{opacity:.55;cursor:default;transform:none}
  .pet-btn{appearance:none;border:0;border-radius:12px;min-height:44px;padding:8px 22px;background:linear-gradient(#FF9A36,#F0760F);color:#fff;text-shadow:0 1px 1px rgba(110,45,0,.45);font-weight:700;font-size:15px;line-height:1.25;font-family:inherit;cursor:pointer}
  .pet-em.goc{position:absolute;top:-6px;right:-5px}.pet-nut .pet-b{position:relative}.pet-em{font-style:normal;background:#D8392F;color:#fff;border-radius:99px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;font-size:12px;line-height:20px;text-align:center;font-weight:700}
  .pet-san{position:relative;overflow:hidden;background:linear-gradient(#DDEBFA,#F6EEDC);border-radius:16px}.pet-san>img,.pet-san>svg{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);height:88%;width:auto;max-width:96%;object-fit:contain}
  .pet-n3{position:absolute;inset:6px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:2px}.pet-n3 img:first-child{grid-column:1/-1}.pet-n3 img{width:100%;height:100%;object-fit:contain;min-height:0}.a .pet-n3{position:static;width:100%;height:100%}
  .pet-bar{height:10px;border-radius:9px;background:#DCE4EF;overflow:hidden}.pet-bar i{display:block;height:100%;border-radius:9px;background:#2F9E6B}
  #petRow{box-sizing:border-box}.pet-the{height:100%;box-sizing:border-box;display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 8px;background:#fff;border:1.5px solid #DCE4EF;border-radius:14px;color:#1D2A4A}
  .pet-the .pet-san{height:100%;border:0;padding:0;cursor:pointer;touch-action:manipulation;width:100%}.pet-tt{min-width:0}.pet-the .pet-san{border-radius:10px}.pet-the .pet-n3{inset:2px;gap:0}.pet-tt b{font-size:15px;line-height:1.25}.pet-tt .c{color:#55627F;font-size:12.5px;margin-left:6px;white-space:nowrap}.pet-tt .n1{display:flex;align-items:baseline;min-width:0}.pet-tt .n1 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pet-tt .pet-bar{margin:6px 0 0;height:8px;max-width:260px}.pet-tt p{margin:1px 0 0;font-size:12.5px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#55627F}.pet-nut{display:flex;gap:6px}.pet-nut .ngan{display:none}.pet-nut .pet-b{font-size:13.5px;padding:6px 11px;white-space:nowrap}
  .pet-thu{height:100%;display:flex;align-items:center;gap:10px;justify-content:space-between;padding:0 6px 0 14px;background:#fff;border:1.5px solid #DCE4EF;border-radius:14px;color:#55627F;font-size:14px;box-sizing:border-box}
  .pet-lb{display:flex;align-items:center;gap:10px;margin:10px auto 0;padding:6px 8px;max-width:760px;background:#fff;border:1.5px solid #DCE4EF;border-radius:14px;color:#1D2A4A;box-sizing:border-box;text-align:left}.pet-lb .a{width:48px;height:48px;flex:none}.pet-lb .a>*{width:100%;height:100%;object-fit:contain}.pet-lb .t{flex:1;min-width:0;font-size:14px;line-height:1.35}
  .pet-ov{position:fixed;inset:0;z-index:9850;background:rgba(20,28,48,.55);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}.pet-ov[hidden]{display:none}
  .pet-bx{width:min(600px,100%);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:#F7F9FC;color:#1D2A4A;border-radius:22px;overflow:hidden;font-size:15px;line-height:1.4;font-family:inherit;text-align:left}
  .pet-bx *{box-sizing:border-box}.pet-dau{display:grid;grid-template-columns:120px minmax(0,1fr) 44px;gap:12px;padding:12px;background:#fff;border-bottom:1.5px solid #DCE4EF;align-items:center}.pet-dau .pet-san{height:112px}.pet-dau h2{margin:0;font-size:20px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pet-dau small{font-size:14px;color:#55627F}.pet-dau .pet-bar{margin:6px 0 4px}
  .pet-hd{display:flex;align-items:center;min-height:32px}.pet-hd h2{min-width:0}.pet-but{flex:none;width:44px;height:44px;margin:-6px 0;border:0;background:none;color:#55627F;cursor:pointer;touch-action:manipulation;display:grid;place-items:center}.pet-but[hidden]{display:none}
  .pet-x{width:44px;height:44px;border:0;border-radius:50%;background:#EAF0F8;color:#1D2A4A;font-size:22px;line-height:1;cursor:pointer;align-self:start;touch-action:manipulation}
  .pet-th{padding:12px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;flex:1 1 auto;min-height:0}
  
  .pet-2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;margin:0 0 12px;background:#EAF0F8;border-radius:14px}.pet-2 button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:0 4px;border:0;border-radius:11px;background:none;color:#1D2A4A;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer;touch-action:manipulation}.pet-2 button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px rgba(20,30,60,.18)}
  .pet-ve{display:flex;align-items:center;gap:10px;margin:0 0 10px}.pet-ve h3{margin:0;font-size:18px}.pet-ve .pet-b{min-height:44px;padding:6px 13px}
  .pet-h{font-weight:700;margin:14px 0 7px}.pet-h:first-child{margin-top:0}.pet-sub{color:#55627F;margin:0 0 10px;font-size:14px}
  .pet-ds{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #DCE4EF;border-radius:14px;padding:9px 11px;margin-bottom:8px}.pet-ds .i{flex:1;min-width:0}.pet-ds small{display:block;color:#55627F;font-size:14px}.pet-ds .pet-bar{margin:5px 0 3px}.pet-ds .pet-b{flex:none}
  .pet-ch{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}.pet-ch .pet-b[aria-pressed=true]{background:#1D2A4A;color:#fff}
  .pet-lu{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.pet-lu button{position:relative;min-height:112px;border:2px solid #DCE4EF;border-radius:14px;background:#fff;color:#1D2A4A;padding:7px 5px;font-weight:600;font-size:14px;line-height:1.25;font-family:inherit;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;gap:3px;justify-content:center}.pet-lu button[aria-pressed=true]{border-color:#2F9E6B;background:#EDF8F2}.pet-lu .h{width:54px;height:54px;object-fit:contain}.pet-lu .h>*{width:100%;height:100%;object-fit:contain}.pet-lu small{font-weight:400;font-size:12.5px;color:#55627F}.pet-lu .kh{filter:grayscale(1);opacity:.6}
  .pet-ch.pet-ld{position:sticky;top:-12px;z-index:3;background:#F7F9FC;margin:-12px -12px 0;padding:12px 12px 8px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}.pet-ld .pet-b{flex-direction:column;gap:0;padding:5px 2px;font-size:14px;min-height:48px}.pet-ld small{font-weight:500;opacity:.8;font-size:12.5px}
  .pet-bx.t-do{height:min(720px,calc(100dvh - 24px))} /* cao cố định: đổi nhóm đồ thì bảng không nhảy */
  .t-do .pet-dau{grid-template-columns:200px minmax(0,1fr) 44px}.t-do .pet-dau .pet-san{height:190px}
  .pet-tu .h{width:68px;height:68px}.pet-tu button{min-height:132px}.pet-tu .r-h{background:linear-gradient(#EAF4FF,#fff 62%)}.pet-tu .r-s{background:linear-gradient(#F1E6FF,#fff 62%)}.pet-tu .r-l{background:linear-gradient(#FFEFC4,#fff 62%)}.pet-tu .khoa .h{filter:grayscale(1);opacity:.38}.pet-tu .khoa span{color:#55627F}
  .pet-doi{width:100%;margin-bottom:10px}.pet-lu button:disabled{opacity:.55;cursor:default}
  .pet-lu.pet-cn{grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:12px}.pet-cn button{min-height:96px;padding:6px 3px;font-size:13px}.pet-cn .h{width:48px;height:48px}
  .pet-in{width:100%;min-height:44px;border:1.5px solid #C6D1E0;border-radius:12px;padding:8px 12px;font-size:16px;line-height:1.3;font-family:inherit;color:#1D2A4A;background:#fff;margin-bottom:10px}
  .pet-ng{position:fixed;z-index:12;border:0;padding:0;margin:0;background:none!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border-radius:0;overflow:visible}.pet-ng[hidden]{display:none!important}.pet-ng .pet-san{position:absolute;inset:0;background:none;border-radius:0;overflow:visible}
  @media(max-width:540px){.pet-the{grid-template-columns:50px minmax(0,1fr) auto;gap:8px;padding:5px 6px}.pet-tt b{font-size:14px}.pet-nut .pet-b{font-size:13px;padding:6px 11px}.pet-nut .dai{display:none}.pet-nut .ngan{display:inline}}
  @media(max-width:720px){
    .pet-ov{align-items:flex-end;padding:0}.pet-bx{border-radius:20px 20px 0 0;max-height:calc(100dvh - 20px);width:100%;padding-bottom:env(safe-area-inset-bottom,0px)}.pet-dau{grid-template-columns:92px minmax(0,1fr) 44px}.pet-dau .pet-san{height:92px}.pet-bx.t-do{height:calc(100dvh - 20px)}.t-do .pet-dau{grid-template-columns:170px minmax(0,1fr) 44px}.t-do .pet-dau .pet-san{height:170px}}
  @media(max-width:360px){.pet-2 button{font-size:13.5px;gap:3px}.t-do .pet-dau{grid-template-columns:110px minmax(0,1fr) 44px}.t-do .pet-dau .pet-san{height:120px}}
  @media(max-height:480px){.pet-cn button{min-height:62px;flex-direction:row;font-size:12px}.pet-cn .h{width:32px;height:32px;flex:none}.pet-cn small{display:none}.pet-dau .pet-san{height:64px}.pet-dau{padding:8px 12px}.t-do .pet-dau{grid-template-columns:130px minmax(0,1fr) 44px}.t-do .pet-dau .pet-san{height:104px}.t-quay .pet-dau{grid-template-columns:minmax(0,1fr) 44px;padding:4px 12px}.t-quay .pet-dau .pet-san,.t-quay .pet-dau .pet-bar,.t-quay .pet-dau small{display:none}}`;
  const st = document.createElement('style'); st.id = 'pet-css'; st.textContent = CSS; document.head.appendChild(st);

  const ic = n => `<img src="${ROOT}${n}" alt="" loading="lazy" decoding="async">`;
  const thanhEXP = sp => { const e = expCua(sp), c = capTu(e); return c >= EXP.capToiDa ? 100 : (e % EXP.capMoi) / EXP.capMoi * 100; };
  const chuEXP = sp => cap(sp) >= EXP.capToiDa ? 'Cấp tối đa' : expCua(sp) % EXP.capMoi + '/' + EXP.capMoi + ' EXP';
  /* một câu, chọn theo việc đáng làm nhất lúc này */
  function noi() {
    if (!san()) return P.authKnown && !P.user ? 'Đăng nhập để nuôi Pet và quay thưởng.' : 'Chào bạn!';
    if (!daChon()) return 'Chọn một con để nuôi. Lên cấp ' + D.CAP_DOI + ' mới đổi được con khác.'; if (duocTien()) return 'Mình đủ cấp tiến hóa rồi, mở ra xem nhé!'; const q = quaCho().length + nvCho().length;
    if (q) return 'Có ' + q + ' phần thưởng chưa nhận.'; return !demNgay(S(), 'fd') ? 'Mình đang đói, ghé phòng cho mình ăn nhé!' : 'Chơi xong ván là mình có thêm EXP.';
  }

  /* ---------- thẻ ở trang chủ: khung có sẵn trong index.html, chiều cao cố định nên không đẩy trang ---------- */
  let the = null, kieu = '';
  function veThe() { const h = document.getElementById('petRow'); if (!h) return; const moi = san() && !daChon(), k = an() ? 'an' : moi ? 'moi' : 'mo'; h.classList.toggle('thu', an());
    if (k !== kieu) { kieu = k; the = h;
      if (an()) { h.innerHTML = '<div class="pet-thu"><span>Pet đang ẩn</span><button type="button" class="pet-b p2" data-pt="hien">Hiện Pet</button></div>'; if (CHO && !CHO.game && !ban()) { window.PETHINH && PETHINH.thao(); CHO = null; } }
      else { h.innerHTML = `<div class="pet-the"><button type="button" class="pet-san" data-pt="phong" aria-label="Vào phòng Pet"></button><div class="pet-tt"><div class="n1"><b></b><span class="c"></span></div><div class="pet-bar"><i></i></div><p></p></div>
        <div class="pet-nut"><button type="button" class="pet-b" data-pt="phong">${moi ? 'Chọn Pet' : coPhong ? 'Phòng Pet' : 'Mở Pet'}<em class="pet-em" hidden></em></button>${moi ? '' : '<button type="button" class="pet-b p2" data-pt="quay" aria-label="Vòng quay"><span class="dai">Vòng quay</span><span class="ngan">Quay</span><em class="pet-em goc" hidden>1</em></button>'}</div></div>`; xem.observe(h); }
      h.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => b.dataset.pt === 'hien' ? anHien(0) : mo(b.dataset.pt)); }
    if (an()) return; const sp = chon(), q = s => h.querySelector(s); const cho = moi || !san(); q('.n1 b').textContent = moi ? 'Chọn Pet' : cho ? 'Pet của bạn' : tenPet(sp); q('.n1 .c').textContent = cho ? '' : 'Cấp ' + cap(sp); q('.pet-bar').hidden = cho; q('.pet-tt p').hidden = !cho; q('.pet-bar i').style.width = thanhEXP(sp) + '%'; q('.pet-tt p').textContent = moi ? 'Nuôi 1 trong 3 con' : 'Đăng nhập để nuôi';
    const n = moi ? 0 : soViec(), e = q('.pet-em'), eq = q('.pet-em.goc'); e.hidden = !n; e.textContent = n; if (eq) eq.hidden = !(san() && mienPhi()); const s = q('.pet-san'); if (!san() || moi) { if (!s.querySelector('.pet-n3')) { if (CHO && CHO.el === s) { window.PETHINH && PETHINH.thao(); CHO = null; } s.innerHTML = nhom(); } } else if (!s.firstChild) s.innerHTML = anhNho(sp); }
  const soTin = () => san() ? quaCho().length + (duocTien() ? 1 : 0) : 0, soNV = () => san() ? nvCho().length : 0, soViec = () => soTin() + soNV();   // quà lên cấp và tiến hóa ở mục Thông tin, thưởng nhiệm vụ ở mục Nhiệm vụ
  /* chỉ nạp phần hoạt ảnh khi thẻ thật sự nằm trong màn hình và máy đang rảnh */
  const xem = new IntersectionObserver(es => { const s = document.querySelector('#petRow .pet-san'); if (!s || ban()) return; if (es[es.length - 1].isIntersecting) { if (!CHO || CHO.el !== s) (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { if (!an() && !ban() && s.isConnected) hinhVao({ el: s }); }, { timeout: 4000 }); else if (window.PETHINH) PETHINH.mo(); } else if (CHO && CHO.el === s && window.PETHINH) PETHINH.dung(); }, { threshold: .15 });
  function anHien(v) { ls.set('pbg-pet-an', v ? '1' : '0'); dong(); if (v && window.PETPHONG) PETPHONG.dong(); veThe(); datCho(); document.querySelectorAll('.pet-lb').forEach(e => e.hidden = !!v); }

  /* ---------- bảng trợ lý ---------- */
  /* màn chọn Pet: lần đầu, và khi con đang nuôi đã đủ cấp để đổi. Chạm để ngắm, bấm nút dưới mới chốt */
  function veChon(b) { const cu = daChon() ? chon() : '', x = xemSp;
    b.innerHTML = (cu ? '<div class="pet-ve"><button type="button" class="pet-b p2" data-mu="pet">‹ Quay lại</button></div>' : '') + '<div class="pet-lu pet-cn" role="group" aria-label="Chọn Pet">' + SP.map(k => `<button type="button" data-sp="${k}" aria-pressed="${k === x}" ${k === cu ? 'disabled' : ''}><span class="h">${anhNho(k)}</span><span>${LOAI[k].n}</span>${k === cu ? '<small>Đang nuôi</small>' : expCua(k) ? '<small>Cấp ' + cap(k) + '</small>' : ''}</button>`).join('') + `</div><p class="pet-sub">Con bạn chọn phải lên cấp ${D.CAP_DOI} thì mới đổi sang con khác được${cu ? '. ' + esc(tenPet(cu)) + ' vẫn giữ nguyên cấp và đồ' : ''}.</p>${x ? `<div class="pet-h">Đặt tên cho bé</div><input class="pet-in" data-ten="1" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="${LOAI[x].ten[dang(x)]}" value="${esc(tenGo || lay(cd().n, x, ''))}" aria-label="Tên Pet">` : ''}<button type="button" class="pet-b" data-nuoi="1" style="width:100%" ${x ? '' : 'disabled'}>${x ? 'Nuôi ' + LOAI[x].n : 'Chọn một con ở trên'}</button>`;
    b.querySelectorAll('[data-sp]').forEach(e => e.onclick = () => { xemSp = e.dataset.sp; veBang(); hinhLai(); }); const ot = b.querySelector('[data-ten]'); if (ot) { ot.oninput = () => tenGo = ot.value; ot.onkeydown = e => { if (e.key === 'Enter') ot.blur(); }; }
    b.querySelector('[data-nuoi]').onclick = () => { const k = xemSp, t = tenGo; if (k && chonPet(k)) { if (sachTen(t)) datTen(k, t); tenGo = ''; if (vaoPhong) { vaoPhong = false; dong(); moPhong(); } else { tab = 'pet'; veBang(true); } toast('Từ giờ ' + tenPet() + ' đi cùng bạn!'); } }; }
  let ov = null, tab = '', truoc = null, focusCu = null; const bang = () => !!ov && !ov.hidden;
  const coPhong = D.PHONG !== false, phong = () => !!(window.PETPHONG && PETPHONG.mo_()), ban = () => bang() || phong(); let vaoPhong = false;   // bảng hoặc phòng đang mở thì không nơi khác được lấy khung vẽ
  /* Phi 27/12: menu Pet phải gọn. Chỉ ba mục, Phi muốn giữ Nhiệm vụ trong đây; gợi ý trò, luật chơi đã có sẵn ở trang chủ, vòng quay có nút riêng trên thẻ Pet */
  const MUC = [['pet', 'Thông tin'], ['nv', 'Nhiệm vụ'], ['do', 'Tủ đồ']];
  /* phòng Pet: core/pet-phong.js, chỉ tải khi bấm vào. Tải hỏng hoặc tắt công tắc PHONG trong petdata.js thì mở bảng cũ */
  function moPhong() { if (!coPhong) return mo('pet'); if (an()) anHien(0); doiVe(); vaoPhong = !daChon(); if (vaoPhong) return mo('pet'); js('pet-phong.js').then(() => { if (!san()) return; if (bang()) dong(); PETPHONG.mo(PH); }, () => { toast('Mạng yếu, chưa mở được phòng. Mở tạm bảng Pet nhé.'); mo('pet'); }); }
  function mo(t) {
    if (!P.user || !P.prof) { if (P.authKnown && !P.user) P.openLogin ? P.openLogin() : P.login && P.login(); else toast('Đang tải hồ sơ, đợi mình chút nhé.'); return; }
    if (t === 'phong') return moPhong();
    if (!ov) { ov = document.createElement('div'); ov.className = 'pet-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Pet');
      ov.innerHTML = '<div class="pet-bx"><div class="pet-dau"><div class="pet-san"></div><div style="min-width:0"><div class="pet-hd"><h2></h2><button type="button" class="pet-but" aria-label="Đổi tên Pet" title="Đổi tên"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button></div><small class="c"></small><div class="pet-bar"><i></i></div><small class="e"></small></div><button type="button" class="pet-x" aria-label="Đóng">×</button></div><div class="pet-th"></div></div>';
      document.body.appendChild(ov); ov.querySelector('.pet-x').onclick = dong; ov.querySelector('.pet-but').onclick = () => { tab = 'pet'; veBang(true); const i = ov.querySelector('.pet-nd .pet-in'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); i.select(); } }; ov.onclick = e => { if (e.target === ov) dong(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && bang() && !document.querySelector('.wh-win.on')) dong(); }); }
    if (!bang()) { focusCu = document.activeElement; truoc = CHO; ov.hidden = false; hinhVao({ el: ov.querySelector('.pet-san'), lon: 1 }); ov.querySelector('.pet-x').focus({ preventScroll: true }); }
    doiVe(); tab = !daChon() ? 'chon' : TRANG[t] ? t : 'pet'; veBang(true);
  }
  function dong() { if (!bang() || (window.PETHINH && PETHINH.dangTienHoa())) return; ov.hidden = true; dangQ = 0; xemSp = tenGo = ''; vaoPhong = false; if (document.body.classList.contains('shop-mode') && P.prog.shopLai) P.prog.shopLai(); ov.querySelector('.pet-th').innerHTML = ''; let t = truoc; truoc = null; CHO = null; if (!t || !t.el.isConnected) { const s = daChon() && document.querySelector('#petRow .pet-san'); t = s ? { el: s } : null; /* chọn Pet xong thì thẻ trang chủ đã được dựng lại */ } window.PETHINH && PETHINH.thao(); if (t && t.el.isConnected && !an()) hinhVao(t); else if (phong()) PETPHONG.dung(); datCho(); if (phong()) PETPHONG.ve(); try { focusCu && focusCu.focus({ preventScroll: true }); } catch (e) { } }
  function veDau() { const sp = chon(), q = s => ov.querySelector(s); if (tab === 'chon') { const x = xemSp; q('h2').textContent = x ? LOAI[x].n : daChon() ? 'Đổi Pet' : 'Chọn Pet của bạn'; q('.c').textContent = x ? LOAI[x].mota[dang(x)] : 'Chọn một con bên dưới để xem.'; q('.pet-dau .pet-bar').hidden = q('.pet-but').hidden = true; q('.e').textContent = ''; return; } q('.pet-dau .pet-bar').hidden = q('.pet-but').hidden = false; q('h2').textContent = tenPet(sp); q('.c').textContent = 'Cấp ' + cap(sp) + ' · ' + LOAI[sp].n; q('.pet-dau .pet-bar i').style.width = thanhEXP(sp) + '%'; q('.e').textContent = chuEXP(sp) + (expCho() ? ' · ' + expCho() + ' EXP chờ' : ''); }
  function veBang(moi) { if (!bang()) return; ov.firstElementChild.className = 'pet-bx t-' + tab; veDau(); const b = ov.querySelector('.pet-th');
    if (tab === 'chon') veChon(b);
    else if (tab === 'quay' && !moi) return;                                     // vòng quay tự cập nhật, không vẽ lại giữa lúc quay
    else { const y = b.scrollTop; b.innerHTML = (tab === 'quay' ? '<div class="pet-ve"><h3>Vòng quay may mắn</h3></div>' : `<div class="pet-2" role="group" aria-label="Mục">${MUC.map(m => `<button type="button" data-mu="${m[0]}" aria-pressed="${m[0] === tab}">${m[1]}${(m[0] === 'nv' ? soNV() : m[0] === 'pet' ? soTin() : 0) ? `<em class="pet-em">${m[0] === 'nv' ? soNV() : soTin()}</em>` : ''}</button>`).join('')}</div>`) + '<div class="pet-nd"></div>'; TRANG[tab](b.querySelector('.pet-nd')); b.scrollTop = moi ? 0 : y; }
    b.querySelectorAll('[data-mu]').forEach(e => e.onclick = () => { const cu = xemSp; tab = e.dataset.mu; xemSp = ''; if (cu) hinhLai(); veBang(true); }); if (moi) b.scrollTop = 0; }
  const nv = k => { try { return P.prog.missions()[k]; } catch (e) { return []; } };
  const dsNV = L => L.map(m => `<div class="pet-ds"><div class="i"><b>${esc(m.n)}</b><div class="pet-bar"><i style="width:${Math.min(100, m.p / m.t * 100)}%"></i></div><small>${m.p}/${m.t} · ${m.xu} xu, ${m.xp} EXP, 1 vé quay</small></div>${m.got ? '<button type="button" class="pet-b p2" disabled>Đã nhận</button>' : m.done ? `<button type="button" class="pet-b" data-nh="${m.id}">Nhận</button>` : ''}</div>`).join('');
  const bam = (b, s, f) => b.querySelectorAll('[data-' + s + ']').forEach(e => e.onclick = () => f(e.dataset[s], e));
  const TRANG = {
    nv(b) { const w = nv('wb'); b.innerHTML = '<div class="pet-h">Hôm nay</div>' + dsNV(nv('d')) + '<div class="pet-h">Tuần này</div>' + dsNV(nv('w')) + (w.ready && !w.got ? `<div class="pet-ds"><div class="i"><b>Trọn bộ tuần</b><small>Thưởng thêm ${EXP.veTronTuan} vé quay</small></div><button type="button" class="pet-b" data-nh="wb">Nhận</button></div>` : '') + '<p class="pet-sub">Hôm nay làm mới lúc 0 giờ, tuần làm mới vào thứ Hai. Ván bỏ dở không tính.</p>'; bam(b, 'nh', id => { nhanNV(id); veBang(); }); },
    quay(b) { b.innerHTML = '<p class="pet-sub">Đang mở vòng quay…</p>'; js('wheel.js').then(() => { if (b.isConnected) PETWHEEL.render(b, API); }, () => { b.innerHTML = '<p class="pet-sub">Mạng yếu, chưa mở được vòng quay. Bạn thử lại nhé.</p>'; }); },
    do(b) { const sp = chon(), N = [['hat', 'Mũ'], ['scarf', 'Đeo cổ'], ['suit', 'Áo'], ['wing', 'Cánh']].concat(coPhong ? [] : [['food', 'Đồ ăn']]), ds = k => Object.keys(D.ITEMS).filter(id => D.ITEMS[id].k === k && (k === 'food' || hopLoai(id, sp))), co = k => ds(k).filter(coDo).length;
      const R = 'thsl', L = ds(loaiDo).sort((a, c) => loaiDo === 'food' ? 0 : coDo(c) - coDo(a) || R.indexOf(D.ITEMS[a].r) - R.indexOf(D.ITEMS[c].r));
      b.innerHTML = `<div class="pet-ch pet-ld" role="tablist">` + N.map(([k, t]) => `<button type="button" class="pet-b p2" data-ld="${k}" aria-pressed="${k === loaiDo}"><span>${t}</span><small>${k === 'food' ? ds(k).reduce((a, id) => a + doAn(id), 0) : co(k) + '/' + ds(k).length}</small></button>`).join('') + '</div><div class="pet-lu pet-tu">' + L.map(id => { const i = D.ITEMS[id], f = loaiDo === 'food', c = f ? doAn(id) > 0 : coDo(id), d = !f && mac(sp, i.k) === id;
        return `<button type="button" data-do="${id}" class="r-${i.r}${c ? '' : ' khoa'}" aria-pressed="${d}"><img class="h" src="${ROOT + D.anhDo(id, sp)}" alt="" loading="lazy" decoding="async"><span>${esc(i.n)}</span><small>${f ? 'Còn ' + doAn(id) + ' · +' + i.exp + ' EXP' : d ? 'Đang mặc' : c ? D.RARITY[i.r].n : 'Chưa có'}</small></button>`; }).join('') + '</div><p class="pet-sub" style="margin-top:12px">Mua trong Shop, quay vòng quay hoặc lên cấp để có thêm đồ. Đồ chỉ để trang trí.</p>';
      bam(b, 'ld', k => { loaiDo = k; veBang(); ov.querySelector('.pet-th').scrollTop = 0; });
      bam(b, 'do', id => { const f = D.ITEMS[id].k === 'food'; if (f ? !doAn(id) : !coDo(id)) return toast(D.ITEMS[id].n + ': ' + D.ITEMS[id].d + ' Mua trong Shop giá ' + D.giaShop(id) + ' xu hoặc quay vòng quay.'); f ? choAn(id) : macDo(id); veBang(); }); },
    pet(b) { const sp = chon(), g = dang(sp), c = LOAI[sp].tien[g], d = duocTien(sp);
      b.innerHTML = quaCho().map(x => `<div class="pet-ds"><div class="i"><b>${x.q[0] === 've' ? x.q[1] + ' vé quay' : esc(D.ITEMS[x.q[1]].n)}</b><small>Quà lên cấp ${x.k}</small></div><button type="button" class="pet-b" data-cp="${x.k}">Nhận</button></div>`).join('') + `<p class="pet-sub">${LOAI[sp].mota[g]}</p>${c != null ? `<button type="button" class="pet-b" data-ti="1" style="width:100%;margin-bottom:10px" ${d ? '' : 'disabled'}>${d ? 'Tiến hóa thành ' + LOAI[sp].ten[g + 1] : 'Tiến hóa ở cấp ' + c}</button>` : ''}
        <div class="pet-h">Đổi Pet</div>${duocDoi() ? '<button type="button" class="pet-b p2" data-doi="1" style="width:100%">Đổi sang Pet khác</button>' : `<p class="pet-sub">${esc(tenPet(sp))} lên cấp ${D.CAP_DOI} thì đổi được con khác, còn ${D.CAP_DOI - cap(sp)} cấp nữa.</p>`}
        <div class="pet-h">Tên riêng (tối đa 14 chữ cái)</div><div style="display:flex;gap:8px"><input class="pet-in" maxlength="14" value="${esc(tenPet(sp))}" aria-label="Tên Pet"><button type="button" class="pet-b" data-tn="1" style="height:44px">Lưu</button></div>
        <div class="pet-h">Cách có EXP</div><p class="pet-sub">Thắng người thật ${EXP.thangNguoi}, thắng máy ${EXP.thangMay}, chơi xong ${EXP.choiXong}. Với máy, mỗi ngày tối đa ${EXP.tranMayNgay} (hôm nay ${demNgay(S().bd, 'm')}).</p>
        <div class="pet-h">Khoe Pet</div><button type="button" class="pet-b p2" data-anh="1" style="width:100%">Chụp ảnh ${esc(tenPet(sp))}</button><p class="pet-sub">Lưu một tấm ảnh Pet về máy để đăng lên mạng.</p>
        <div class="pet-ch"><button type="button" class="pet-b p2" data-nhe="1" aria-pressed="${NHE()}">Chế độ nhẹ: ${NHE() ? 'bật' : 'tắt'}</button><button type="button" class="pet-b p2" data-an="1">${an() ? 'Hiện Pet' : 'Ẩn Pet'}</button></div>`;
      bam(b, 'cp', k => { const t = nhanCap(k); if (t) toast(t); veBang(); }); bam(b, 'ti', tien); bam(b, 'doi', () => { tab = 'chon'; veBang(true); }); bam(b, 'anh', () => { anhKhoe(); }); bam(b, 'nhe', () => { ls.set('pbg-pet-nhe', NHE() ? '0' : '1'); hinhLai(); veBang(); }); bam(b, 'an', () => anHien(!an()));
const luuTen = () => { datTen(sp, b.querySelector('.pet-in').value); b.querySelector('.pet-in').blur(); veBang(); toast('Từ giờ mình tên là ' + tenPet(sp) + '!'); }; bam(b, 'tn', luuTen); b.querySelector('.pet-in').onkeydown = e => { if (e.key === 'Enter') luuTen(); }; }
  };
  let dangT = false;
  async function tien() { const sp = chon(); if (dangT || !duocTien(sp)) return; dangT = true; const m = dang(sp) + 1, xong = () => { o(S(), 'ev')[sp] = Math.max(dang(sp), m); luu(); veBang(); };
    try { if (!window.PETHINH || !PETHINH.ok() || !CHO || !CHO.el.contains(document.querySelector('.tc-san')) || !await PETHINH.tienHoa(m, xong)) xong(); } catch (e) { toast('Mạng yếu, chưa tải được hình. Bạn thử lại nhé.'); } finally { setTimeout(() => { dangT = false; veBang(); }, 600); } }


  /* ---------- trong ván: chỉ đứng ở lề trống hoặc ô game chừa sẵn ---------- */
  let KH = '', ng = null, choCu = '', rf = 0, vanDang = false;
  function datCho() { if (!KH || !ng) return; const k = document.querySelector(KH), tat = () => { document.body.classList.remove('pet-le'); if (!ng.hidden) { ng.hidden = true; if (CHO && CHO.game && !ban()) { window.PETHINH && PETHINH.thao(); CHO = null; } } };
    if (!k || !vanDang || !trongVan() || an() || !daChon()) { document.body.classList.toggle('pet-an', an()); return tat(); } document.body.classList.remove('pet-an');
    const r = k.getBoundingClientRect(), le = innerWidth - r.right, ria = le >= 124 && innerHeight >= 480; document.body.classList.toggle('pet-le', ria); let x, y, w, h;
    if (ria) { w = h = Math.round(Math.min(150, le - 14)); x = r.right + (le - w) / 2; y = innerHeight - h - 12; } else { const q = k.querySelector('.tc-o'), z = q && q.getBoundingClientRect(); if (!z || z.width < 20 || z.height < 20) return tat(); x = z.left; y = z.top; w = z.width; h = z.height; }
    const c = [x, y, w, h].map(Math.round); if (c.join() !== choCu) { choCu = c.join(); ['left', 'top', 'width', 'height'].forEach((p, i) => ng.style[p] = c[i] + 'px'); }
    ng.hidden = false; if (!ban() && (!CHO || !CHO.game)) hinhVao({ el: ng.firstChild, game: 1, lat: 1 }); }
  const datSau = () => { if (!rf) rf = requestAnimationFrame(() => { rf = 0; datCho(); }); };
  function gan(q) { KH = q.khung; ng = document.createElement('button'); ng.type = 'button'; ng.className = 'pet-ng'; ng.hidden = true; ng.setAttribute('aria-label', 'Mở bảng Pet'); ng.innerHTML = '<div class="pet-san"></div>'; ng.onclick = () => mo('pet'); document.body.appendChild(ng); addEventListener('resize', datSau); window.visualViewport && visualViewport.addEventListener('resize', datSau); }

  /* nút Pet trong menu ba chấm của mọi game dùng core/table.js */
  function nutMenu(n) { const d = document.getElementById('tb-dd'); if (!d) { if (n < 40) setTimeout(nutMenu, 300, n + 1); return; } if (document.getElementById('tb-pet')) return; if (d.classList.contains('open')) { setTimeout(nutMenu, 300, n); return; } const b = document.createElement('button'); b.type = 'button'; b.className = 'tbtn'; b.id = 'tb-pet'; b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="5.6" r="2.2"/><circle cx="14.6" cy="5.6" r="2.2"/><circle cx="18.4" cy="10" r="2.2"/><path d="M12.2 10.6c3 0 6 3.500 6 6.200 0 1.900-1.500 2.700-3 2.700-1.200 0-1.900-.600-3-.600s-1.800.600-3 .600c-1.500 0-3-.800-3-2.700 0-2.700 3-6.200 6-6.200z"/></svg> Pet'; b.onclick = () => { d.classList.remove('open'); mo('pet'); }; const r = document.getElementById('tb-rules'); r && r.parentNode === d ? d.insertBefore(b, r) : d.appendChild(b); }   /* menu có thể đã được core/table.js sắp lại */
  /* dải Pet ở phòng chờ: nằm cuối khung, chỉ dùng ảnh tĩnh */
  function phongCho(n) { const R = window.PBGroom; if (!R) { if (n < 40) setTimeout(phongCho, 300, n + 1); return; } if (R.mount._pet) return; const cu = R.mount;
    R.mount = function (box) { const r = cu.apply(this, arguments); try { if (box && !box.querySelector(':scope>.pet-lb')) { const d = document.createElement('div'); d.className = 'pet-lb'; d.hidden = an(); d.innerHTML = '<div class="a"></div><div class="t"></div><button type="button" class="pet-b p2">Mở Pet</button>'; d.querySelector('button').onclick = () => mo('pet'); box.appendChild(d); veLb(); } } catch (e) { } return r; }; R.mount._pet = 1; }
  const veLb = () => document.querySelectorAll('.pet-lb').forEach(d => { const h = anhPet(); if (d._h !== h) { d._h = h; d.querySelector('.a').innerHTML = h; } d.querySelector('.t').textContent = (daChon() ? tenPet() + ': ' : '') + noi(); });

  let tv = 0, dangQ = 0; function ve() { if (tv || Date.now() < dangQ) return; /* vòng quay đang chạy: chưa hiện quà ở chỗ khác */ tv = setTimeout(() => { tv = 0; try { veThe(); veLb(); if (!ban()) nenMat(); if (phong()) PETPHONG.ve(); if (bang() && !(document.activeElement && document.activeElement.matches('.pet-th input'))) veBang(); } catch (e) { console.warn('[pet]', e); } }, 30); }
  const API = { S, spins: luotQuay, mien: mienPhi, ve: ve0, quay, data: () => D, ROOT, esc, toast, xong: () => { dangQ = 0; veDau(); hv('vui'); ve(); },
    hist: () => (S().h || []).map(x => { const a = x.split('|'); return { t: parseInt(a[0], 36), s: a[2], it: a[3] || '' }; }),
    /* cho vòng quay: món có trong một ô nhóm, đã có chưa, và mặc ngay món vừa trúng */
    anh: id => D.anhDo(id, chon()), nhomDo: nh => Object.keys(D.ITEMS).filter(id => D.ITEMS[id].k === nh && hopLoai(id, chon())), co: id => D.ITEMS[id].k === 'food' ? doAn(id) > 0 : coDo(id), macNgay: id => { if (mac(chon(), D.ITEMS[id].k) !== id) macDo(id); } };

  /* phần dữ liệu và việc làm mà phòng Pet dùng. Phòng chỉ lo hình và nút, không tự ghi gì */
  const PH = { D, ROOT, esc, toast, ten: () => tenPet(), cap: () => cap(chon()), exp: () => thanhEXP(chon()), chuEXP: () => chuEXP(chon()), xu: () => P.prog.G().xu || 0, dang: () => ({ soi: 's', rong: 'r', saola: 'l' })[chon()] + (dang(chon()) + 1),
    doAn, daAn: () => demNgay(S(), 'fd'), doVui, tamTrang, khuya, nhe: NHE, san, soViec: () => ({ pet: soTin(), nv: soNV() }),
    choAn: id => choAn(id, true), muaAn, banhFree, nhanBanh, vuot, bang: () => bang(), moBang: mo,
    dung(el, xong) { truocPhong = CHO && CHO.el !== el ? CHO : truocPhong; hinhVao({ el, lon: 1, nen: '', xong }); }, nen(k) { if (CHO) CHO.nen = k; nenMat(); },
    ve() { const t = truocPhong; truocPhong = null; CHO = null; window.PETHINH && PETHINH.thao(); const s = t && t.el.isConnected ? t : daChon() && document.querySelector('#petRow .pet-san') ? { el: document.querySelector('#petRow .pet-san') } : null; if (s && !an()) hinhVao(s); datCho(); ve(); },
    ketQua() { const x = (ls.get('pbg-pet-kq') || '').split('|'); if (!x[1] || Date.now() - x[0] > 15 * 6e4) return ''; ls.set('pbg-pet-kq', ''); return x[1]; } };
  let truocPhong = null;

  /* Đồ Pet bán trong Shop: chỉ hiện món con đang nuôi dùng được. Xu do core/prog.js trừ, ở đây chỉ trao món và mặc luôn */
  const LOP_SHOP = [['hat', 'Mũ'], ['scarf', 'Đồ đeo cổ'], ['suit', 'Áo choàng'], ['wing', 'Đôi cánh'], ['food', 'Đồ ăn']];
  function shop() { if (!san() || !daChon()) return []; const sp = chon(), L = [];
    LOP_SHOP.forEach(([k, grp]) => Object.keys(D.ITEMS).filter(id => D.ITEMS[id].k === k && (k === 'food' || hopLoai(id, sp))).sort((a, b) => D.giaShop(a) - D.giaShop(b)).forEach(id => { const i = D.ITEMS[id], an = k === 'food';
      L.push({ t: 'pet', k: id, n: i.n, grp, an, price: D.giaShop(id), own: !an && coDo(id), use: !an && mac(sp, k) === id, img: ROOT + D.anhDo(id, sp), note: i.d + (an ? ' Đang có ' + doAn(id) + '. Cho ăn trong Tủ đồ của Pet, mỗi ngày tối đa ' + EXP.anMoiNgay + ' món, ván kế tiếp được thêm ' + i.exp + ' EXP.' : ''),
        daCo: () => !an && coDo(id), buy: () => { them(id); luu(); if (!an && mac(sp, k) !== id) macDo(id); }, useIt: () => { if (mac(sp, k) !== id) macDo(id); } }); })); return L; }

  /* ---------- khởi động ---------- */
  let sanUid = '', soLan = 0;
  function batDau() { if (!san()) return false; if (sanUid === P.user.uid) return true; S(); sanUid = uid; try { chuyenCu(); } catch (e) { console.warn('[pet] chuyen du lieu cu', e); }
    if (chuan(cur) !== mayChu) luu(); /* bản sao trên máy hoặc dữ liệu cũ có phần máy chủ chưa có */ doiVe(); const c = cho; cho = []; c.forEach(van); hinhLai(); ve(); datSau(); if (document.body.classList.contains('shop-mode') && P.prog.shopLai) P.prog.shopLai(); return true; }
  function khoi() { veThe(); if (/\/games\//.test(location.pathname)) { nutMenu(0); } phongCho(0); const h = setInterval(() => { if (batDau()) { clearInterval(h); } else if (++soLan > 300) clearInterval(h); else if (soLan % 5 === 0) ve(); }, 400); }
  addEventListener('pbg-auth', () => { batDau(); ve(); }); addEventListener('storage', e => { if (e.key === khoa() && san()) { cur = null; S(); ve(); } });
  P.pet = { open: mo, daChon, shop, ten: () => tenPet(), close: dong, van, gan, dat: datSau, vanDang(v) { if (v !== vanDang) { vanDang = v; datSau(); } }, refresh: ve, spins: luotQuay, _thu: () => ({ an: demNgay(S(), 'fd'), vv: demNgay(S(), 'vv'), tt: tamTrang(), vui: doVui(), banh: banhFree(), sp: chon(), cap: cap(chon()), exp: SP.reduce((a, x) => (a[x] = expCua(x), a), {}), ve: ve0(), mien: mienPhi(), cho: expCho(), ds: S(), dev, them: (id, n) => { them(id, n); luu(); }, quay, nhanCap, chonPet, daChon: daChon(), duocDoi: duocDoi(), nhe: NHE(), san: san() }) };
  if (window.PET_KHUNG) gan({ khung: window.PET_KHUNG });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoi); else khoi();
  (P.petQ || []).forEach(f => { try { f(P.pet); } catch (e) { } }); P.petQ = { push(f) { f(P.pet); } };
})();
