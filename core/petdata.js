/* CẤU HÌNH TẬP TRUNG của hệ thống Pet: loài, EXP, cấp, tiến hóa, mở khóa, vật phẩm, vòng quay.
   Muốn cân bằng lại thì CHỈ sửa file này, không phải tìm số trong code.
   Vật phẩm chỉ để sưu tập và trang trí — không món nào tạo lợi thế trong ván board game. */
(function () {
  if (window.PETDATA) return;
  const A = 'assets/pet/';

  /* ---------- EXP (đang giữ mức thử nghiệm) ----------
     EXP chỉ vào khi ván kết thúc hợp lệ. Đồ ăn và ô EXP trên vòng quay KHÔNG cộng thẳng: chúng thành
     "EXP chờ" và chỉ vào khi chơi xong ván kế tiếp. */
  const EXP = {
    thangNguoi: 60, thangMay: 30, choiXong: 10,   // thắng người thật / thắng máy / chơi xong mà không thắng
    capMoi: 60,                                   // EXP mỗi cấp
    capToiDa: 50,
    vanToiThieu: 60,                              // ván ngắn hơn số giây này không được EXP
    tranMayNgay: 150,                             // với máy: tối đa mỗi ngày (5 ván thắng)
    tranNguoiNgay: 600,                           // với người thật: tối đa mỗi ngày
    choMoiVan: 60,                                // EXP chờ được cộng tối đa mỗi ván
    anMoiNgay: 5,                                 // số lần cho ăn mỗi ngày
    veNgay: 1, veTuan: 1, veTronTuan: 2           // vé quay khi nhận thưởng nhiệm vụ ngày / tuần / trọn bộ tuần
  };

  /* ---------- LOÀI PET ----------
     tien: cấp để tiến hóa. */
  const LOAI = {
    soi:   { n: 'Sói sấm sét', tien: [5, 10], ten: ['Tích Tắc', 'Lôi Nha', 'Thiên Lôi Lang'],
             mota: ['Sói con bông xù, hay giật mình vì tia điện ở chóp đuôi.', 'Bờm mây nổi giông, mỗi bước chân kéo theo tia sét.', 'Chúa tể mây giông, vai mang giáp đồng cổ.'] },
    rong:  { n: 'Rồng lửa',    tien: [5, 10], ten: ['Tí Than', 'Hỏa Lân', 'Xích Long Vương'],
             mota: ['Rồng con mũm mĩm, trong ngực lúc nào cũng ấm.', 'Thân dài uốn lượn, bờm lửa cháy rực.', 'Vua rồng đỏ, gạc vàng râu dài.'] },
    saola: { n: 'Sao la',      tien: [5, 10], ten: ['Mầm', 'Lâm Giác', 'Sơn Lâm Chúa'],
             mota: ['Sao la con, sừng gỗ vừa nhú hai lá non.', 'Sừng quấn dây leo, chạy êm như gió rừng.', 'Chúa tể rừng già, sừng nở hoa.'] }
  };
  /* Lần đầu chọn 1 trong 3 con. Con đang nuôi phải đạt cấp này mới được đổi sang con khác (con mới cũng vậy). */
  const CAP_DOI = 10;

  /* quà theo cấp cao nhất đạt được: mỗi mốc một lần cho cả tài khoản, dù nuôi nhiều Pet */
  const QUA_CAP = { 2: ['ve', 1], 3: ['ve', 1], 5: ['it', 'f-banh-kem'], 8: ['it', 'h-non-la'], 10: ['ve', 2], 12: ['it', 'k-khan-do'], 15: ['it', 'k-ao-choang'], 20: ['ve', 3], 25: ['it', 'h-vuong-mien'], 30: ['it', 'a-sao'], 40: ['it', 'c-thien-than'] };

  /* độ hiếm: khóa, tên, màu nền, màu viền */
  const RARITY = {
    t: { k: 't', n: 'Thường',      c: '#8FA3BF', bg: '#EEF2F8' },
    h: { k: 'h', n: 'Hiếm',        c: '#2E8BDA', bg: '#E7F1FC' },
    s: { k: 's', n: 'Sử thi',      c: '#9B5BD8', bg: '#F2EAFC' },
    l: { k: 'l', n: 'Huyền thoại', c: '#E09A18', bg: '#FFF4DF' }
  };

  /* loại vật phẩm */
  const KIND = {
    xu:    'Xu',
    exp:   'EXP chờ',
    ve:    'Vé quay',
    food:  'Thức ăn',
    hat:   'Mũ',
    scarf: 'Đồ đeo cổ',
    suit:  'Áo choàng',
    wing:  'Đôi cánh'
  };

  /* xu và EXP dùng đúng hình chung của cả web, không vẽ hình riêng */
  const XU = 'brand/ic/i-coin.webp', EX = 'brand/ic/i-exp.webp';
  /* Giá trong Shop (xu, tiền ảo của web) theo độ hiếm; đồ ăn có giá riêng */
  const GIA = { t: 120, h: 250, s: 600, l: 1500 }, GIA_AN = { 'f-banh-quy': 15, 'f-ca-rot': 20, 'f-banh-kem': 45 };
  const giaShop = id => GIA_AN[id] || (ITEMS[id] ? GIA[ITEMS[id].r] : 0) || 0;

  /* Vật phẩm.
     img: ảnh; r: độ hiếm; d: mô tả
     lop: tên lớp ảnh khi mặc; hop: loài mặc được, bỏ trống là mọi loài; exp: EXP chờ khi cho ăn */
  const ITEMS = {
    /* --- thức ăn --- */
    'f-banh-quy': { k: 'food', n: 'Bánh quy bơ',   r: 't', img: A + 'banh-quy.webp', exp: 12, d: 'Món ăn vặt Pet thích nhất. Ăn xong, ván kế tiếp được thêm EXP.' },
    'f-ca-rot':   { k: 'food', n: 'Cà rốt giòn',   r: 't', img: A + 'ca-rot.webp',   exp: 18, d: 'Giòn tan, nhiều năng lượng.' },
    'f-banh-kem': { k: 'food', n: 'Bánh kem nhỏ',  r: 'h', img: A + 'banh-kem.webp', exp: 40, d: 'Bánh ngày hội. Pet vui lắm đấy!' },

    /* --- đồ mặc: mỗi món có ảnh assets/thu-cung/<dạng>-<lop>.webp cho từng dạng của loài mặc được ---
       hop: đồ riêng của một loài; không ghi là con nào cũng mặc được. Mỗi Pet mặc được 23 món. */
    'h-non-la': { k: 'hat', n: 'Nón lá', r: 't', img: A + 'non-la.webp', d: 'Nón lá Việt Nam, che nắng cực tốt.', lop: 'non' },
    'h-vong-hoa': { k: 'hat', n: 'Vòng hoa', r: 't', img: A + 'do-vh.webp', d: 'Kết từ hoa dại buổi sớm.', lop: 'vh' },
    'h-sinh-nhat': { k: 'hat', n: 'Mũ sinh nhật', r: 't', img: A + 'do-sn.webp', d: 'Hôm nào cũng là ngày vui.', lop: 'sn' },
    'h-noel': { k: 'hat', n: 'Mũ Noel', r: 'h', img: A + 'do-nl.webp', d: 'Ấm hai tai, có cục bông trắng.', lop: 'nl' },
    'h-phu-thuy': { k: 'hat', n: 'Mũ phù thủy', r: 'h', img: A + 'do-pt.webp', d: 'Thêu trăng sao, chóp mũ hơi cong.', lop: 'pt' },
    'h-thuyen-truong': { k: 'hat', n: 'Mũ thuyền trưởng', r: 'h', img: A + 'do-ht.webp', d: 'Có mỏ neo đồng và một chiếc lông trắng.', lop: 'ht' },
    'h-vuong-mien': { k: 'hat', n: 'Vương miện', r: 's', img: A + 'do-vm.webp', d: 'Dành cho bậc thầy trên bàn chơi.', lop: 'vm' },
    'h-phi-cong': { k: 'hat', n: 'Mũ phi công', r: 'h', img: A + 'do-pc.webp', d: 'Da nâu lót lông, kính gió bằng đồng.', lop: 'pc', hop: ['soi'] },
    'h-giap-sam': { k: 'hat', n: 'Mũ giáp sấm', r: 's', img: A + 'do-giap.webp', d: 'Mào tinh thể tím, chạm vào tê tay.', lop: 'giap', hop: ['soi'] },
    'h-khan-dong': { k: 'hat', n: 'Khăn đóng gấm', r: 'h', img: A + 'do-kd.webp', d: 'Gấm đỏ hoa văn mây vàng.', lop: 'kd', hop: ['rong'] },
    'h-long-vuong': { k: 'hat', n: 'Mũ miện long vương', r: 's', img: A + 'do-vl.webp', d: 'Ngọn lửa vàng và ngọc đỏ.', lop: 'vl', hop: ['rong'] },
    'h-nam': { k: 'hat', n: 'Mũ nấm', r: 'h', img: A + 'do-nam.webp', d: 'Hái dưới gốc cây già nhất rừng.', lop: 'nam', hop: ['saola'] },
    'h-nguyet-que': { k: 'hat', n: 'Vòng nguyệt quế', r: 's', img: A + 'do-nq.webp', d: 'Lá vàng, giữa trán có viên ngọc xanh.', lop: 'nq', hop: ['saola'] },
    'k-khan-do': { k: 'scarf', n: 'Khăn quàng đỏ', r: 't', img: A + 'khan-quang.webp', d: 'Ấm áp, nổi bật trên bàn chơi.', lop: 'khan' },
    'k-chuong': { k: 'scarf', n: 'Vòng chuông vàng', r: 't', img: A + 'do-chuong.webp', imgR: A + 'do-chuong-r.webp', d: 'Đi tới đâu leng keng tới đó.', lop: 'chuong' },
    'k-no': { k: 'scarf', n: 'Nơ xanh', r: 't', img: A + 'do-no.webp', d: 'Lịch sự như đi dự tiệc.', lop: 'no' },
    'k-huy-chuong': { k: 'scarf', n: 'Huy chương sao', r: 'h', img: A + 'do-hc.webp', imgR: A + 'do-hc-r.webp', d: 'Thưởng cho người bạn chăm chỉ.', lop: 'hc' },
    'k-trang': { k: 'scarf', n: 'Vòng trăng bạc', r: 'h', img: A + 'do-trang.webp', d: 'Da đen đinh bạc, treo vầng trăng nhỏ.', lop: 'trang', hop: ['soi'] },
    'k-tia-set': { k: 'scarf', n: 'Dây tinh thể sét', r: 's', img: A + 'do-set.webp', d: 'Giữ một tia sét thật bên trong.', lop: 'set', hop: ['soi'] },
    'k-ngoc-boi': { k: 'scarf', n: 'Dây ngọc bội', r: 'h', img: A + 'do-xu.webp', d: 'Ngọc xanh và đồng tiền cổ.', lop: 'xu', hop: ['rong'] },
    'k-hoa-chau': { k: 'scarf', n: 'Dây hỏa châu', r: 's', img: A + 'do-ngoc.webp', d: 'Viên ngọc cháy mãi không tắt.', lop: 'ngoc', hop: ['rong'] },
    'k-hoa-su': { k: 'scarf', n: 'Vòng hoa sứ', r: 'h', img: A + 'do-lei.webp', d: 'Thơm cả một góc rừng.', lop: 'lei', hop: ['saola'] },
    'k-luc-bao': { k: 'scarf', n: 'Dây lục bảo', r: 's', img: A + 'do-luc.webp', d: 'Dây leo ôm giọt ngọc lục bảo.', lop: 'luc', hop: ['saola'] },
    'k-ao-choang': { k: 'suit', n: 'Áo choàng tím', r: 'h', img: A + 'do-ao-tim.webp', d: 'Áo choàng của bậc thầy chiến thuật.', lop: 'ao' },
    'a-gam': { k: 'suit', n: 'Áo choàng gấm đỏ', r: 'h', img: A + 'do-ao-gam.webp', d: 'Gấm đỏ dệt hoa tròn vàng.', lop: 'ao-gam' },
    'a-sao': { k: 'suit', n: 'Áo choàng sao đêm', r: 's', img: A + 'do-ao-sao.webp', d: 'Cả bầu trời đêm trên lưng.', lop: 'ao-sao' },
    'a-may': { k: 'suit', n: 'Áo choàng mây giông', r: 's', img: A + 'do-ao-may.webp', d: 'Dệt từ mây trước cơn mưa.', lop: 'ao-may', hop: ['soi'] },
    'a-vay': { k: 'suit', n: 'Áo choàng vảy vàng', r: 's', img: A + 'do-ao-vay.webp', d: 'Từng lớp vảy ánh kim.', lop: 'ao-vay', hop: ['rong'] },
    'a-la': { k: 'suit', n: 'Áo choàng lá rừng', r: 's', img: A + 'do-ao-la.webp', d: 'Xanh mát quanh năm.', lop: 'ao-la', hop: ['saola'] },
    'c-buom': { k: 'wing', n: 'Cánh bướm', r: 's', img: A + 'do-buom.webp', d: 'Viền vàng, đổi màu theo nắng.', lop: 'buom' },
    'c-tien': { k: 'wing', n: 'Cánh tiên', r: 's', img: A + 'do-tien.webp', d: 'Trong veo, lấp lánh bụi sao.', lop: 'tien' },
    'c-thien-than': { k: 'wing', n: 'Cánh thiên thần', r: 'l', img: A + 'do-ct.webp', d: 'Lông trắng, chóp cánh dát vàng.', lop: 'ct' },
    'c-giong': { k: 'wing', n: 'Cánh giông tố', r: 'l', img: A + 'do-giong.webp', d: 'Mây giông kết lại, sét chạy khắp cánh.', lop: 'giong', hop: ['soi'] },
    'c-lua': { k: 'wing', n: 'Cánh rồng lửa', r: 'l', img: A + 'do-lua.webp', d: 'Mép cánh cháy đỏ như than.', lop: 'lua', hop: ['rong'] },
    'c-la': { k: 'wing', n: 'Cánh lá rừng', r: 'l', img: A + 'do-la.webp', d: 'Trăm chiếc lá non và hoa trắng nhỏ.', lop: 'la', hop: ['saola'] }
  };

  /* ---------- Vòng quay: 10 ô, tổng trọng số 1000 ----------
     w = trọng số. Tỷ lệ hiện cho người chơi = w / tổng w. Công khai, không giấu.
     kind: xu | exp | ve | nhom
     nhom: một món ngẫu nhiên cùng loại (nh) mà Pet đang nuôi dùng được, các món bằng cơ hội nhau, ưu tiên món CHƯA có. */
  const WHEEL = [
    { id: 'w1',  wn: '50 xu',     kind: 'xu',   n: 50,  w: 180, r: 't', label: '50 xu',   img: XU },
    { id: 'g1',  wn: 'Mũ',        kind: 'nhom', nh: 'hat',   w: 90,  r: 'h', label: 'Một chiếc mũ',     img: A + 'do-pt.webp' },
    { id: 'g0',  wn: 'Đồ ăn',     kind: 'nhom', nh: 'food',  w: 190, r: 't', label: 'Một món ăn',       img: A + 'banh-kem.webp' },
    { id: 'g2',  wn: 'Đồ đeo cổ', kind: 'nhom', nh: 'scarf', w: 80,  r: 'h', label: 'Một món đeo cổ',   img: A + 'do-chuong.webp' },
    { id: 'w3',  wn: '100 xu',    kind: 'xu',   n: 100, w: 150, r: 't', label: '100 xu',  img: XU },
    { id: 'w7',  wn: 'Vé quay',   kind: 've',   n: 1,   w: 60,  r: 'h', label: '1 vé quay', img: A + 've.webp' },
    { id: 'w4',  wn: '25 EXP',    kind: 'exp',  n: 25,  w: 120, r: 't', label: '25 EXP chờ', img: EX },
    { id: 'g3',  wn: 'Áo choàng', kind: 'nhom', nh: 'suit',  w: 50,  r: 's', label: 'Một chiếc áo choàng', img: A + 'do-ao-sao.webp' },
    { id: 'w6',  wn: '200 xu',    kind: 'xu',   n: 200, w: 60,  r: 'h', label: '200 xu',  img: XU },
    { id: 'g4',  wn: 'Đôi cánh',  kind: 'nhom', nh: 'wing',  w: 20,  r: 'l', label: 'Một đôi cánh',     img: A + 'do-ct.webp' }
  ];

  /* vật phẩm trùng (đã có mũ/kính/khăn rồi) đổi thành xu theo độ hiếm */
  const DUP_XU = { t: 20, h: 80, s: 200, l: 600 };

  function wheelRates(list) {
    list = list || WHEEL; const tot = list.reduce((s, x) => s + x.w, 0);
    return list.map(x => ({ id: x.id, p: x.w / tot }));
  }
  /* rồng thân đỏ nên vài món có bản màu riêng (imgR) cho nổi */
  const anhDo = (id, sp) => { const i = ITEMS[id] || {}; return sp === 'rong' && i.imgR || i.img; };
  /* id: món đã trúng, dùng khi ô là một nhóm */
  function slotInfo(s, id) {
    if (s.kind === 'nhom' && ITEMS[id]) return slotInfo({ kind: 'item', it: id });
    if (s.kind === 'item') { const it = ITEMS[s.it] || {}; return { n: it.n || s.it, wn: s.wn || it.n, img: it.img, r: it.r || s.r, d: it.d || '', kind: it.k }; }
    return { n: s.label, wn: s.wn || s.label, img: s.img, r: s.r, kind: s.kind,
             d: s.kind === 'xu' ? 'Xu dùng mua đồ trong Shop và đổi phỉnh.'
              : s.kind === 'exp' ? 'Cộng vào Pet khi bạn chơi xong ván kế tiếp.'
              : s.kind === 'nhom' ? 'Các món bằng cơ hội nhau, ưu tiên món bạn chưa có. Đủ hết rồi thì đổi thành xu.'
              : 'Thêm một lượt quay nữa.' };
  }

  window.PETDATA = { PHONG: true /* công tắc phòng Pet: false thì nút ở trang chủ mở bảng Pet như cũ */, CAP_DOI, EXP, LOAI, QUA_CAP, RARITY, KIND, ITEMS, WHEEL, DUP_XU, wheelRates, slotInfo, anhDo, giaShop, A };
})();
