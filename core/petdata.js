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
  const QUA_CAP = { 2: ['ve', 1], 3: ['ve', 1], 5: ['it', 'f-banh-kem'], 8: ['it', 'h-non-la'], 10: ['ve', 2], 12: ['it', 'k-khan-do'], 15: ['it', 'k-ao-choang'], 20: ['ve', 3] };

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
    scarf: 'Khăn quàng cổ',
    suit:  'Trang phục'
  };

  /* Vật phẩm.
     img: ảnh; r: độ hiếm; d: mô tả
     lop: tên lớp ảnh khi mặc cho sói, rồng, sao la (non/khan/ao)
     hop: loài mặc được; bỏ trống là mọi loài. exp: EXP chờ khi cho ăn */
  const ITEMS = {
    /* --- thức ăn --- */
    'f-banh-quy': { k: 'food', n: 'Bánh quy bơ',   r: 't', img: A + 'banh-quy.webp', exp: 12, d: 'Món ăn vặt Pet thích nhất. Ăn xong, ván kế tiếp được thêm EXP.' },
    'f-ca-rot':   { k: 'food', n: 'Cà rốt giòn',   r: 't', img: A + 'ca-rot.webp',   exp: 18, d: 'Giòn tan, nhiều năng lượng.' },
    'f-banh-kem': { k: 'food', n: 'Bánh kem nhỏ',  r: 'h', img: A + 'banh-kem.webp', exp: 40, d: 'Bánh ngày hội. Pet vui lắm đấy!' },

    /* --- đồ mặc: cần có đủ lớp ảnh assets/thu-cung/<dạng>-<lop>.webp cho mọi Pet --- */
    'h-non-la':    { k: 'hat',   n: 'Nón lá',        r: 'h', img: A + 'non-la.webp',     d: 'Nón lá Việt Nam, che nắng cực tốt.', lop: 'non' },
    'k-khan-do':   { k: 'scarf', n: 'Khăn quàng đỏ', r: 'h', img: A + 'khan-quang.webp', d: 'Ấm áp, nổi bật trên bàn chơi.', lop: 'khan' },
    'k-ao-choang': { k: 'suit',  n: 'Áo choàng tím', r: 's', img: A + 'ao-choang.webp',  d: 'Áo choàng của bậc thầy chiến thuật.', lop: 'ao' }
  };

  /* ---------- Vòng quay: 12 ô ----------
     w = trọng số. Tỷ lệ hiện cho người chơi = w / tổng w. Công khai, không giấu.
     kind: xu | exp | ve | item */
  const WHEEL = [
    { id: 'w1', wn: '50 xu',  kind: 'xu',   n: 50,  w: 180, r: 't', label: '50 xu',    img: A + 'xu.webp' },
    { id: 'w2', wn: 'Bánh quy',  kind: 'item', it: 'f-banh-quy', w: 150, r: 't' },
    { id: 'w3', wn: '100 xu',  kind: 'xu',   n: 100, w: 150, r: 't', label: '100 xu',   img: A + 'xu.webp' },
    { id: 'w4', wn: '25 EXP',  kind: 'exp',  n: 25,  w: 140, r: 't', label: '25 EXP chờ', img: A + 'exp.webp' },
    { id: 'w5', wn: 'Cà rốt',  kind: 'item', it: 'f-ca-rot',   w: 120, r: 't' },
    { id: 'w6', wn: '200 xu',  kind: 'xu',   n: 200, w: 90,  r: 'h', label: '200 xu',   img: A + 'xu.webp' },
    { id: 'w7', wn: 'Vé quay',  kind: 've',   n: 1,   w: 60,  r: 'h', label: '1 vé quay', img: A + 've.webp' },
    { id: 'w8', wn: 'Bánh kem',  kind: 'item', it: 'f-banh-kem', w: 50, r: 'h' },
    { id: 'w9', wn: 'Nón lá', kind: 'item', it: 'h-non-la', w: 28, r: 'h' },
    { id: 'w10', wn: 'Khăn', kind: 'item', it: 'k-khan-do',   w: 18, r: 'h' },
    { id: 'w11', wn: 'Áo choàng', kind: 'item', it: 'k-ao-choang', w: 10, r: 's' },
    { id: 'w12', wn: '3 vé quay', kind: 've', n: 3, w: 4, r: 'l', label: '3 vé quay', img: A + 've.webp' }
  ];

  /* vật phẩm trùng (đã có mũ/kính/khăn rồi) đổi thành xu theo độ hiếm */
  const DUP_XU = { t: 20, h: 80, s: 200, l: 600 };

  function wheelRates(list) {
    list = list || WHEEL; const tot = list.reduce((s, x) => s + x.w, 0);
    return list.map(x => ({ id: x.id, p: x.w / tot }));
  }
  function slotInfo(s) {
    if (s.kind === 'item') { const it = ITEMS[s.it] || {}; return { n: it.n || s.it, wn: s.wn || it.n, img: it.img, r: it.r || s.r, d: it.d || '', kind: it.k }; }
    return { n: s.label, wn: s.wn || s.label, img: s.img, r: s.r, kind: s.kind,
             d: s.kind === 'xu' ? 'Xu dùng mua đồ trong Shop và đổi phỉnh.'
              : s.kind === 'exp' ? 'Cộng vào Pet khi bạn chơi xong ván kế tiếp.'
              : 'Thêm một lượt quay nữa.' };
  }

  window.PETDATA = { CAP_DOI, EXP, LOAI, QUA_CAP, RARITY, KIND, ITEMS, WHEEL, DUP_XU, wheelRates, slotInfo, A };
})();
