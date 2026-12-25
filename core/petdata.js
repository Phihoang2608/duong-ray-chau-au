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
     mo: 'free' hoặc số cấp cần đạt (tính theo Pet cao cấp nhất đang có).
     hinh: '3d' (core/pet3d.js) hoặc 'lop' (core/pet-hinh.js, tiến hóa 3 dạng). tien: cấp để tiến hóa. */
  const LOAI = {
    moc:   { n: 'Mộc',         hinh: '3d',  mo: 'free', tien: [],      ten: ['Mộc'], mota: ['Quân cờ gỗ hay cười, bạn đồng hành đầu tiên.'] },
    soi:   { n: 'Sói sấm sét', hinh: 'lop', mo: 'free', tien: [5, 10], ten: ['Tích Tắc', 'Lôi Nha', 'Thiên Lôi Lang'],
             mota: ['Sói con bông xù, hay giật mình vì tia điện ở chóp đuôi.', 'Bờm mây nổi giông, mỗi bước chân kéo theo tia sét.', 'Chúa tể mây giông, vai mang giáp đồng cổ.'] },
    rong:  { n: 'Rồng lửa',    hinh: 'lop', mo: 3,      tien: [5, 10], ten: ['Tí Than', 'Hỏa Lân', 'Xích Long Vương'],
             mota: ['Rồng con mũm mĩm, trong ngực lúc nào cũng ấm.', 'Thân dài uốn lượn, bờm lửa cháy rực.', 'Vua rồng đỏ, gạc vàng râu dài.'] },
    saola: { n: 'Sao la',      hinh: 'lop', mo: 5,      tien: [5, 10], ten: ['Mầm', 'Lâm Giác', 'Sơn Lâm Chúa'],
             mota: ['Sao la con, sừng gỗ vừa nhú hai lá non.', 'Sừng quấn dây leo, chạy êm như gió rừng.', 'Chúa tể rừng già, sừng nở hoa.'] }
  };
  const MAC_DINH = 'soi';   // Pet của người chưa chọn con nào

  /* quà theo cấp cao nhất đạt được: mỗi mốc một lần cho cả tài khoản, dù nuôi nhiều Pet */
  const QUA_CAP = { 2: ['ve', 1], 3: ['ve', 1], 5: ['it', 'f-banh-kem'], 8: ['it', 'h-no-hoa'], 10: ['ve', 2], 12: ['it', 'g-kinh-ram'], 15: ['it', 's-sun'], 20: ['it', 's-night'] };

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
    glass: 'Kính mắt',
    suit:  'Trang phục',
    frame: 'Khung ảnh đại diện',
    fx:    'Hiệu ứng hồ sơ',
    skin:  'Ngoại hình Pet'
  };

  /* Vật phẩm.
     img: ảnh; r: độ hiếm; d: mô tả
     hop: ['moc'], hop: ['moc'], a3d: cách dựng trên mô hình 3D — slot (hat/scarf/glass), shape, màu c1/c2
     lop: tên lớp ảnh khi mặc cho sói, rồng, sao la (non/khan/ao)
     hop: loài mặc được; bỏ trống là mọi loài. exp: EXP chờ khi cho ăn */
  const ITEMS = {
    /* --- thức ăn --- */
    'f-banh-quy': { k: 'food', n: 'Bánh quy bơ',   r: 't', img: A + 'banh-quy.webp', exp: 12, d: 'Món ăn vặt Pet thích nhất. Ăn xong, ván kế tiếp được thêm EXP.' },
    'f-ca-rot':   { k: 'food', n: 'Cà rốt giòn',   r: 't', img: A + 'ca-rot.webp',   exp: 18, d: 'Giòn tan, nhiều năng lượng.' },
    'f-banh-kem': { k: 'food', n: 'Bánh kem nhỏ',  r: 'h', img: A + 'banh-kem.webp', exp: 40, d: 'Bánh ngày hội. Pet vui lắm đấy!' },

    /* --- mũ --- */
    'h-non-la':    { k: 'hat', n: 'Nón lá', r: 't', img: 'assets/pet/non-la.webp', d: 'Nón lá Việt Nam, ai cũng có sẵn một chiếc.', lop: 'non', hop: ['soi', 'rong', 'saola'], san: 1 },
    'h-luoi-trai': { k: 'hat', n: 'Mũ lưỡi trai',  r: 'h', img: A + 'mu-luoi-trai.webp', d: 'Mũ thể thao năng động.',
                     hop: ['moc'], a3d: { slot: 'hat', shape: 'mu-luoi-trai', c1: 0x4FA8E8, c2: 0x2E7FBE } },
    'h-no-hoa':    { k: 'hat', n: 'Nơ cài đầu',    r: 'h', img: A + 'no-hoa.webp', d: 'Chiếc nơ hồng xinh xắn.',
                     a3d: { slot: 'hat', shape: 'no-hoa', c1: 0xF08AA8, c2: 0xE8B64C } },
    'h-mu-chop':   { k: 'hat', n: 'Mũ chóp phù thủy', r: 's', img: A + 'mu-chop.webp', d: 'Đội vào là biết chơi bài rất cao tay.',
                     hop: ['moc'], a3d: { slot: 'hat', shape: 'mu-chop', c1: 0x6B4AA0, c2: 0xE8B64C } },
    'h-vuong-mien':{ k: 'hat', n: 'Vương miện vàng', r: 'l', img: A + 'vuong-mien.webp', d: 'Dành cho nhà vô địch bàn chơi.',
                     hop: ['moc'], a3d: { slot: 'hat', shape: 'vuong-mien', c1: 0xE8B64C, c2: 0xD1484B } },

    /* --- khăn quàng --- */
    'k-khan-do':   { k: 'scarf', n: 'Khăn quàng đỏ', r: 'h', img: A + 'khan-quang.webp', d: 'Ấm áp, nổi bật trên bàn chơi.',
                     a3d: { slot: 'scarf', shape: 'khan-quang', c1: 0xC94B45, c2: 0xE8B64C }, lop: 'khan' },
    'k-ao-choang': { k: 'suit', n: 'Áo choàng tím',  r: 's', img: A + 'ao-choang.webp', d: 'Áo choàng của bậc thầy chiến thuật.',
                     a3d: { slot: 'scarf', shape: 'ao-choang', c1: 0x7F4FBF, c2: 0xE8B64C }, lop: 'ao' },

    /* --- kính --- */
    'g-kinh-tron': { k: 'glass', n: 'Kính tròn vàng', r: 's', img: A + 'kinh-tron.webp', d: 'Trông thông thái hẳn ra.',
                     hop: ['moc'], a3d: { slot: 'glass', shape: 'kinh-tron', c1: 0xE8B64C } },
    'g-kinh-ram':  { k: 'glass', n: 'Kính râm',       r: 'h', img: A + 'kinh-ram.webp', d: 'Cực ngầu khi thắng ván.',
                     a3d: { slot: 'glass', shape: 'kinh-ram', c1: 0x22304E } },

    /* --- trang trí hồ sơ --- */
    'p-khung-vang': { k: 'frame', n: 'Khung ảnh vàng', r: 's', img: A + 'khung.webp',    d: 'Khung vàng cho ảnh đại diện của bạn.' },
    'p-hao-quang':  { k: 'fx',    n: 'Hào quang tím',  r: 'l', img: A + 'hieu-ung.webp', d: 'Hiệu ứng lấp lánh quanh hồ sơ.' },

    /* --- ngoại hình Pet --- */
    's-mint':   { k: 'skin', hop: ['moc'], n: 'Pet Bạc Hà', r: 's', img: A + 'skin.webp', skin: 'mint',   d: 'Đổi màu Pet sang xanh bạc hà.' },
    's-sun':    { k: 'skin', hop: ['moc'], n: 'Pet Nắng',   r: 'h', img: A + 'skin.webp', skin: 'sun',    d: 'Màu vàng nắng ấm áp.' },
    's-rose':   { k: 'skin', hop: ['moc'], n: 'Pet Hồng Đào', r: 'h', img: A + 'skin.webp', skin: 'rose', d: 'Màu hồng đào dịu dàng.' },
    's-wood':   { k: 'skin', hop: ['moc'], n: 'Pet Gỗ Mộc', r: 's', img: A + 'skin.webp', skin: 'wood',   d: 'Màu gỗ như quân cờ thật.' },
    's-violet': { k: 'skin', hop: ['moc'], n: 'Pet Tím Khói', r: 's', img: A + 'skin.webp', skin: 'violet', d: 'Màu tím khói huyền bí.' },
    's-night':  { k: 'skin', hop: ['moc'], n: 'Pet Đêm',    r: 'l', img: A + 'skin.webp', skin: 'night',  d: 'Ngoại hình hiếm nhất: xanh đêm sâu thẳm.' }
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
    { id: 'w9', wn: 'Mũ',  kind: 'item', it: 'h-luoi-trai', w: 28, r: 'h' },
    { id: 'w10', wn: 'Khăn', kind: 'item', it: 'k-khan-do',   w: 18, r: 's' },
    { id: 'w11', wn: 'Kính', kind: 'item', it: 'g-kinh-tron', w: 10, r: 's' },
    { id: 'w12', wn: 'Vương miện', kind: 'item', it: 'h-vuong-mien', w: 4, r: 'l' }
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

  window.PETDATA = { MAC_DINH, EXP, LOAI, QUA_CAP, RARITY, KIND, ITEMS, WHEEL, DUP_XU, wheelRates, slotInfo, A };
})();
