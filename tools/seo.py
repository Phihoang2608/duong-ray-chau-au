#!/usr/bin/env python3
"""Tối ưu SEO cho toàn bộ web 1 Ván Board Game.
Chạy lại bất cứ lúc nào: python3 tools/seo.py
Khi gắn tên miền mới, chỉ cần đổi BASE bên dưới rồi chạy lại."""
import os, re, json, html, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get('SEO_BASE', 'https://1vanbgvn.com/')
BRAND = '1 Ván Board Game'
TODAY = datetime.date.today().isoformat()

# id: (tên game, tiêu đề tìm kiếm, mô tả, số người, thể loại, ảnh og, gợi ý từ khóa luật)
G = {
 'tlmb': ('Tiến Lên Miền Bắc', 'Chơi Tiến Lên Miền Bắc online miễn phí – đánh bài đồng chất',
   'Chơi Tiến Lên Miền Bắc online miễn phí: chặn bài đồng chất, đôi cùng màu, chặt 2 bằng tứ quý và đôi thông. Chơi giải trí với bạn bè hoặc máy.', '2–4', 'Game bài', 'assets/cover.jpg', 'Tiến Lên Miền Bắc'),
 'sam-loc': ('Sâm Lốc', 'Sâm Lốc online – đánh Sâm báo Sâm với bạn bè',
   'Chơi Sâm Lốc online miễn phí: mỗi người 10 lá, báo Sâm, báo 1, tứ quý chặt 2, ăn trắng. Chơi giải trí với bạn bè hoặc máy.', '2–5', 'Game bài', 'assets/cover.jpg', 'Sâm Lốc'),
 'bai-tan': ('Bài Tấn', 'Bài Tấn online – tấn công, đỡ bài bằng chất chủ',
   'Chơi Bài Tấn (Durak) online miễn phí: tấn thêm lá cùng số, đỡ bằng lá lớn hơn hoặc chất chủ, ai còn bài cuối cùng thì thua. 2–6 người.', '2–6', 'Game bài', 'assets/cover.jpg', 'Durak'),
 'mau-binh': ('Mậu Binh', 'Mậu Binh online – binh xập xám 13 lá với bạn bè',
   'Chơi Mậu Binh (Xập Xám) online miễn phí: xếp 13 lá thành 3 chi, so chi, sập hầm, binh lủng. Có tự xếp bài. Chơi với bạn bè hoặc máy.', '2–4', 'Game bài', 'assets/cover.jpg', 'Xập Xám'),
 'lieng': ('Liêng', 'Liêng online – bài cào tố 3 lá với bạn bè',
   'Chơi Liêng (Cào Tố) online miễn phí: 3 lá, Sáp, Liêng, Ảnh, tính điểm, tố và theo. Chơi giải trí bằng phỉnh ảo, không dùng tiền thật.', '2–6', 'Game bài', 'assets/cover.jpg', 'Cào Tố'),
 'xi-to': ('Xì Tố', 'Xì Tố online – bài 5 lá, 1 lá tẩy, 4 vòng tố',
   'Chơi Xì Tố (Xì Phé) online miễn phí: bộ bài 7 đến A, 1 lá tẩy úp, 4 lá ngửa, 4 vòng tố. Chơi giải trí bằng phỉnh ảo, không dùng tiền thật.', '2–6', 'Game bài', 'assets/cover.jpg', 'Xì Phé'),
 'cat-te': ('Cát Tê', 'Cát Tê online – bài Catte 6 lá với bạn bè',
   'Chơi Cát Tê (Catte, Sắc Tê) online miễn phí: 6 lá, 6 vòng, chặn bài cùng chất hoặc úp, thắng vòng cuối để thắng ván. 2–6 người.', '2–6', 'Game bài', 'assets/cover.jpg', 'Catte'),
 'o-an-quan': ('Ô Ăn Quan', 'Ô Ăn Quan online – trò chơi dân gian rải sỏi 2 người',
   'Chơi Ô Ăn Quan online miễn phí: rải dân, ăn quan, quan non, hết quan tàn dân kéo về. Chơi với bạn bè hoặc với máy trên điện thoại và máy tính.', '2', 'Trò chơi dân gian', 'assets/cover.jpg', 'Ô Ăn Quan'),
 'ca-ngua': ('Cờ Cá Ngựa', 'Chơi Cờ Cá Ngựa online miễn phí – đổ xúc xắc, 2–4 người',
   'Chơi Cờ Cá Ngựa online miễn phí: đổ xúc xắc ra quân, đá ngựa, đưa 4 ngựa về đích. 2–4 người, thêm máy nếu thiếu.', '2–4', 'Trò chơi dân gian', 'assets/cover.jpg', 'Cá Ngựa'),
 'co-ganh': ('Cờ Gánh', 'Cờ Gánh online – cờ dân gian Quảng Nam 2 người',
   'Chơi Cờ Gánh online miễn phí: bàn 5×5, gánh, chẹt, vây để lật quân đối thủ. Chơi với bạn bè hoặc với máy.', '2', 'Trò chơi dân gian', 'assets/cover.jpg', 'Cờ Gánh'),
 'lo-to': ('Lô Tô', 'Lô Tô online – dò số hô Kinh cùng cả nhà',
   'Chơi Lô Tô online miễn phí: 90 số, vé 3 hàng, tự dò số, hô Kinh khi đủ hàng. 2–8 người, chơi cùng gia đình và bạn bè.', '2–8', 'Trò chơi dân gian', 'assets/cover.jpg', 'Lô Tô'),
 'xoc-dia': ('Xóc Đĩa', 'Xóc Đĩa online – đoán chẵn lẻ bằng phỉnh ảo',
   'Chơi Xóc Đĩa online miễn phí bằng phỉnh ảo: 4 đồng xu đỏ trắng, đặt Chẵn Lẻ, bốn đỏ, bốn trắng. Chỉ để giải trí, không dùng tiền thật.', '1–8', 'Trò chơi dân gian', 'assets/cover.jpg', 'Xóc Đĩa'),
 'da-quy': ('Thương Nhân Đá Quý', 'Thương Nhân Đá Quý – board game buôn đá quý online',
   'Chơi Thương Nhân Đá Quý online miễn phí: gom đá quý, mua thẻ, mời quý tộc, 90 thẻ phát triển. Chơi với bạn bè hoặc máy trên điện thoại và máy tính.', '2–4', 'Board game chiến thuật', 'assets/cover-16x9.jpg', 'Splendor'),
 'duong-ray-chau-au': ('Đường Ray Châu Âu', 'Đường Ray Châu Âu – board game xây đường sắt online tiếng Việt',
   'Chơi Đường Ray Châu Âu online miễn phí: gom bài toa tàu, chiếm tuyến đường sắt, nối các thành phố châu Âu. Có ga tàu, đường hầm, phà, chơi cùng bạn bè.', '2–5', 'Board game xây đường', 'assets/og.jpg', 'Ticket to Ride Europe'),
 'duong-ray-bac-my': ('Đường Ray Bắc Mỹ', 'Đường Ray Bắc Mỹ – board game đường sắt online tiếng Việt',
   'Chơi Đường Ray Bắc Mỹ online miễn phí: chinh phục mạng đường sắt từ Vancouver đến La Habana. Chơi cùng bạn bè hoặc máy.', '2–5', 'Board game xây đường', 'assets/cover.jpg', 'Ticket to Ride'),
 'dao-khai-hoang': ('Đảo Khai Hoang', 'Đảo Khai Hoang – board game xây làng, trao đổi tài nguyên online',
   'Chơi Đảo Khai Hoang online miễn phí: đổ xúc xắc lấy tài nguyên, xây làng, thành phố, mở đường và trao đổi. Chơi cùng bạn bè hoặc máy.', '2–4', 'Board game chiến thuật', 'assets/cover.jpg', 'Catan'),
 'bang': ('Miền Viễn Tây (Bang!)', 'Miền Viễn Tây – game bài đấu súng vai trò ẩn online tiếng Việt',
   'Chơi Miền Viễn Tây online tiếng Việt miễn phí: Cảnh sát trưởng, Phó, Thổ phỉ, Kẻ phản bội với vai bí mật và 16 nhân vật. Chơi 4–7 người cùng bạn bè.', '4–7', 'Game bài vai trò ẩn', 'assets/cover.jpg', 'Bang'),
 'tien-len': ('Tú Lơ Khơ (Tiến Lên)', 'Chơi Tiến Lên Miền Nam online miễn phí – đánh bài Tú Lơ Khơ',
   'Chơi Tiến Lên miền Nam (Tú Lơ Khơ) online miễn phí với bạn bè: chặt heo bằng tứ quý, đôi thông. Chơi giải trí, không dùng tiền thật.', '2–4', 'Game bài', 'assets/cover.jpg', 'Tiến Lên'),
 'poker': ("Poker Texas Hold'em", "Poker Texas Hold'em online miễn phí với bạn bè",
   "Chơi Poker Texas Hold'em online miễn phí: 2 lá tẩy, 5 lá chung, 4 vòng tố. Tạo phòng chơi với bạn bè, chơi giải trí, không dùng tiền thật.", '2–8', 'Game bài', 'assets/cover.jpg', 'Poker'),
 'side-effects': ('Phòng Khám Tâm Trí', 'Phòng Khám Tâm Trí – game bài tâm lý online tiếng Việt',
   'Chơi Phòng Khám Tâm Trí online tiếng Việt: chữa hết bệnh của mình, tặng tác dụng phụ và cơn kích phát cho đối thủ. Game bài tâm lý cho 2–6 người.', '2–6', 'Game bài', 'assets/cover.jpg', 'Side Effects'),
 'bon-mau': ('Uno', 'Uno online – game bài 4 màu tiếng Việt',
   'Chơi Uno online miễn phí 2–8 người: đánh bài cùng màu hoặc cùng số, Cấm lượt, Đảo chiều, +2, +4 Đổi màu, hô Uno trước lá cuối. Chơi với bạn bè hoặc máy.', '2–8', 'Game bài', 'assets/cover.jpg', 'Uno'),
 'meo-no': ('Mèo Nổ', 'Chơi Mèo Nổ online miễn phí – game bài né bom tiếng Việt',
   'Chơi Mèo Nổ online miễn phí: rút bài né Mèo Nổ, Gỡ Bom cứu mạng, Tấn Công đẩy lượt. Chơi cùng bạn bè trên điện thoại.', '2–5', 'Game bài', 'assets/cover.jpg', 'Exploding Kittens'),
 'the-gang': ('Băng Cướp', 'Băng Cướp – game poker hợp tác online',
   'Chơi Băng Cướp online: cả nhóm cùng xếp chip theo sức mạnh bài poker qua 4 vòng, mở két 3/4 lần để thắng. Game hợp tác 2–6 người.', '2–6', 'Game bài hợp tác', 'assets/cover.jpg', 'The Gang'),
 'avalon': ('Hiệp Sĩ Bàn Tròn', 'Hiệp Sĩ Bàn Tròn online tiếng Việt – chơi với bạn bè',
   'Chơi Hiệp Sĩ Bàn Tròn online miễn phí tiếng Việt: Merlin, Percival, Sát Thủ, Morgana, đề cử đội, bỏ phiếu, nhiệm vụ bí mật, 5–10 người.', '5–10', 'Game suy luận', 'assets/cover.jpg', 'Avalon'),
 'nha-doc-tai': ('Bí Mật Của Nhà Độc Tài', 'Bí Mật Của Nhà Độc Tài online tiếng Việt – chơi với bạn bè',
   'Chơi Bí Mật Của Nhà Độc Tài online miễn phí tiếng Việt: Phe Tự Do, Phe Độc Tài, bầu Tổng Thống và Thủ Tướng, ban hành luật, 5–10 người.', '5–10', 'Game suy luận', 'assets/cover.jpg', 'Secret Hitler'),
 'dem-ninja': ('Trăng Máu', 'Trăng Máu online tiếng Việt – chơi với bạn bè',
   'Chơi Trăng Máu online miễn phí tiếng Việt: Nhà Hạc, Nhà Sen, Lãng Khách, bài Ninja, token Honor, 4–11 người.', '4–11', 'Game suy luận', 'assets/cover.jpg', 'Night of the Ninja'),
 'ma-soi': ('Ma Sói', 'Chơi Ma Sói online miễn phí – tiếng Việt, quản trò tự động',
   'Chơi Ma Sói online miễn phí tiếng Việt: đêm Sói cắn người, ngày cả làng bỏ phiếu treo cổ. Có Tiên Tri, Bảo Vệ, Phù Thủy, Thợ Săn, quản trò tự động, 5–12 người.', '5–12', 'Game suy luận', 'assets/cover.jpg', 'Werewolf'),
 'ganh-xiec': ('Gánh Xiếc', 'Gánh Xiếc – game bài xếp bộ online',
   'Chơi Gánh Xiếc online miễn phí: đánh bộ bài hoặc nhặt lá trên bàn, giữ nguyên thứ tự tay bài, ít bài dư nhất thắng. Chơi cùng bạn bè hoặc máy.', '3–5', 'Game bài', 'assets/cover.jpg', 'Scout'),
 'van-dong-vien': ('Vận Động Viên Phép Thuật', 'Vận Động Viên Phép Thuật – board game đua xúc xắc online',
   'Chơi Vận Động Viên Phép Thuật online miễn phí tiếng Việt: chọn đội trong 36 nhân vật quái chiêu, đổ xúc xắc đua 4 chặng. 2–6 người, thêm máy nếu thiếu.', '2–6', 'Board game đua', 'assets/cover.jpg', 'Đua xúc xắc'),
 'va-chan': ('Tiệm Vá Chăn', 'Tiệm Vá Chăn – board game khâu vá xếp hình 2 người online',
   'Chơi Tiệm Vá Chăn online miễn phí tiếng Việt: mua vải bằng cúc và thời gian, xoay lật mảnh vải, khâu kín chăn 9×9. Trò 2 người hoặc chơi với máy.', '2', 'Board game xếp hình', 'assets/cover.jpg', 'Tiệm Vá Chăn'),
 'chan-meo': ('Chăn Ấm Mèo Ngoan', 'Chăn Ấm Mèo Ngoan – board game mèo xếp hình online',
   'Chơi Chăn Ấm Mèo Ngoan online miễn phí tiếng Việt: xếp vải lục giác, ghép màu lấy cúc, ghép hoa văn gọi mèo tới nằm. 2–4 người hoặc chơi với máy.', '2–4', 'Board game xếp hình', 'assets/cover.jpg', 'Chăn Ấm Mèo Ngoan'),
 'gach-bong': ('Nghệ Nhân Gạch Bông', 'Nghệ Nhân Gạch Bông – board game xếp gạch online',
   'Chơi Nghệ Nhân Gạch Bông online miễn phí tiếng Việt: chọn gạch từ khay, xếp đầy hàng, lát nền nhà 5×5 lấy điểm. 2–4 người, thêm máy nếu thiếu.', '2–4', 'Board game xếp gạch', 'assets/cover.jpg', 'Nghệ Nhân Gạch Bông'),
 'den-long': ('Đêm Hội Đèn Lồng', 'Đêm Hội Đèn Lồng – game bài suy luận online',
   'Chơi Đêm Hội Đèn Lồng online miễn phí tiếng Việt: giữ kín một lá, đoán lá người khác, giữ đèn sáng tới cuối vòng. 2–6 người, thêm máy nếu thiếu.', '2–6', 'Game bài suy luận', 'assets/cover.jpg', 'Đêm hội đèn lồng'),
 'lat-7': ('Liều Hay Dừng', 'Liều Hay Dừng – game bài đẩy vận may online',
   'Chơi Liều Hay Dừng online miễn phí: rút thêm hay dừng lại, gom số khác nhau, trùng số là bùng, Đủ Bảy thưởng 15 điểm. 3–8 người, thêm máy nếu thiếu.', '3–8', 'Game bài', 'assets/cover.jpg', 'Flip 7'),
 'rung-tranh-ba': ('Rừng Tranh Bá', 'Rừng Tranh Bá – board game chiến tranh bất đối xứng online',
   'Chơi Rừng Tranh Bá online: 4 phe Mèo, Chim, Liên Minh, Lang Thang với 4 cách chơi khác nhau trên cùng bản đồ rừng, đạt 30 điểm để thắng. Chơi cùng bạn bè hoặc máy.', '2–4', 'Board game chiến thuật', 'assets/cover.jpg', 'Root'),
 'thuyen-truong': ('Hải Tặc Săn Vàng', 'Hải Tặc Săn Vàng – game thẻ hải tặc lật và xếp cột online',
   'Chơi Hải Tặc Săn Vàng online miễn phí: rút thẻ hải tặc hai mặt, lật hoặc đặt vào 5 cột trên bảng phiêu lưu, gom xu và Bản Đồ Kho Báu. 2–5 người, thêm máy nếu thiếu người.', '2–5', 'Game thẻ', 'assets/cover.jpg', 'Lật thẻ hải tặc'),
 'co-ty-phu': ('Cờ Tỷ Phú', 'Chơi Cờ Tỷ Phú online miễn phí – mua đất xây nhà với bạn bè',
   'Chơi Cờ Tỷ Phú online miễn phí: tung xúc xắc mua đất, xây nhà và khách sạn, thu tiền thuê, đấu giá, trao đổi và làm đối thủ phá sản. 2–6 người.', '2–6', 'Board game kinh tế', 'assets/cover.jpg', 'Monopoly'),
 'thung-lung': ('Thung Lũng Hòa Sắc', 'Thung Lũng Hòa Sắc – board game xếp đất nuôi thú online',
   'Chơi Thung Lũng Hòa Sắc online: xếp đĩa đất thành rừng, núi, sông, đồng, nhà rồi đón 36 loài thú về ở. Có thêm phần chơi Bốn Mùa.', '1–4', 'Board game xếp ô', 'assets/cover.jpg', 'Xếp đất nuôi thú'),
 'tiec-sushi': ('Tiệc Sushi Chuyền Tay', 'Tiệc Sushi Chuyền Tay – game bài chọn và chuyền bài online',
   'Chơi Tiệc Sushi Chuyền Tay online: chọn 1 lá rồi chuyền bài, gom nigiri, tempura, sashimi qua 3 vòng. Chơi cùng bạn bè hoặc máy.', '2–5', 'Game bài', 'assets/cover.jpg', 'Sushi Go'),
 'bien-muoi': ('Vịnh Gom Sò', 'Vịnh Gom Sò – game bài gom bộ sưu tập online',
   'Chơi Vịnh Gom Sò online: rút bài, đánh cặp lấy lợi thế, gom bộ sưu tập rồi hô DỪNG hoặc CƠ HỘI CUỐI. Chơi cùng bạn bè hoặc máy.', '2–4', 'Game bài', 'assets/cover.jpg', 'Sea Salt & Paper'),
 'phom': ('Phỏm (Tá Lả)', 'Phỏm (Tá Lả) online – đánh phỏm với bạn bè',
   'Chơi Phỏm (Tá Lả) online miễn phí với bạn bè: bốc, ăn bài, xếp phỏm, ù sớm nhất. Chơi giải trí, không dùng tiền thật.', '2–4', 'Game bài', 'assets/cover.jpg', 'Phỏm'),
 'bau-cua': ('Bầu Cua Tôm Cá', 'Bầu Cua Tôm Cá online – chơi cùng bạn bè ngày Tết',
   'Chơi Bầu Cua Tôm Cá online với bạn bè: đặt 6 linh vật, lắc bát mở thưởng. Trò dân gian ngày Tết, chơi giải trí bằng điểm, không dùng tiền thật.', '1–6', 'Trò chơi dân gian', 'assets/cover.jpg', 'Bầu Cua'),
 'xi-dach': ('Xì Dách', 'Xì Dách (Blackjack) online với bạn bè',
   'Chơi Xì Dách online với bạn bè: rút đủ 21 điểm, săn xì bàn, ngũ linh, đấu nhà cái. Chơi giải trí bằng điểm, không dùng tiền thật.', '1–7', 'Game bài', 'assets/cover.jpg', 'Xì Dách'),
 'co-tuong': ('Cờ Tướng', 'Chơi cờ tướng online miễn phí – đấu với máy hoặc bạn bè',
   'Chơi cờ tướng online miễn phí tiếng Việt: đấu với máy 3 mức dễ, vừa, khó hoặc tạo phòng mời bạn bè. Đồng hồ, chiếu tướng, đổi chữ Hán hoặc chữ Việt trên quân.', '2–2', 'Cờ chiến thuật', 'assets/cover.jpg', 'Cờ tướng'),
 'chess-3d': ('Cờ Vua 3D', 'Cờ vua 3D online – bàn cờ 3D xoay góc nhìn, chơi với máy hoặc bạn bè',
   'Chơi cờ vua 3D online miễn phí tiếng Việt: bàn cờ và quân cờ 3D, xoay góc nhìn, đấu với máy 3 mức dễ, vừa, khó hoặc tạo phòng mời bạn bè. Có đồng hồ, nhập thành, phong cấp.', '2–2', 'Cờ chiến thuật', 'assets/cover.jpg', 'Cờ vua 3D'),
 'chess': ('Cờ Vua Pha Lê', 'Chơi cờ vua online miễn phí – đấu với máy hoặc bạn bè',
   'Chơi cờ vua online miễn phí tiếng Việt: đấu với máy 3 mức dễ, vừa, khó hoặc tạo phòng mời bạn bè. Đồng hồ, nhập thành, phong cấp, bộ cờ pha lê đẹp mắt.', '2–2', 'Cờ chiến thuật', 'assets/cover.webp', 'Cờ vua'),
 'co-vay': ('Cờ Vây', 'Chơi cờ vây (Go) online miễn phí – đấu với máy hoặc bạn bè',
   'Chơi cờ vây (Go) online miễn phí tiếng Việt: bàn 9×9, 13×13, 19×19, đấu với máy 3 mức hoặc mời bạn bè. Đặt quân vây đất, ăn quân, đồng hồ và đếm điểm tự động.', '2–2', 'Cờ chiến thuật', 'assets/cover.webp', 'Cờ vây'),
 'ba-cay': ('Ba Cây', 'Ba Cây online – đánh bài 3 cây với bạn bè',
   'Chơi Ba Cây online với bạn bè: chia 3 lá so nút, ba tiên lớn nhất bàn. Ván nhanh gọn, chơi giải trí bằng điểm, không dùng tiền thật.', '2–8', 'Game bài', 'assets/cover.jpg', 'Ba Cây'),
}
NOINDEX = ['games/da-quy/xem.html', 'games/dao-khai-hoang/the-mau.html']
HUB_TITLE = f'{BRAND} – Chơi board game online miễn phí với bạn bè | 1vanbgvn.com'
HUB_DESC = 'Chơi board game online miễn phí bằng tiếng Việt trên điện thoại và máy tính: Mèo Nổ, Tiến Lên, Phỏm, Poker, Cờ Tướng, Cờ Vua, Cá Ngựa, Ô Ăn Quan, Bầu Cua và 40+ game khác. Tạo phòng chơi cùng bạn bè, không cần cài đặt.'
FAQ = [
 ('Chơi board game online ở 1 Ván Board Game có mất phí không?', 'Hoàn toàn miễn phí. Bạn mở web trên điện thoại hoặc máy tính là chơi được ngay, không cần cài đặt và không dùng tiền thật.'),
 ('Làm sao để chơi cùng bạn bè?', 'Chọn game, bấm Tạo phòng rồi gửi mã phòng hoặc đường link cho bạn bè. Bạn bè mở link là vào cùng bàn chơi.'),
 ('Không đủ người thì chơi được không?', 'Được. Mỗi game đều có máy chơi cùng với 3 mức dễ, vừa, khó, nên bạn có thể chơi một mình bất cứ lúc nào.'),
 ('Web có những board game nào?', 'Có Mèo Nổ, Đường Ray Châu Âu, Đường Ray Bắc Mỹ, Thương Nhân Đá Quý, Đảo Khai Hoang, Miền Viễn Tây, Phòng Khám Tâm Trí, Tiệc Sushi Chuyền Tay, Thung Lũng Hòa Sắc, Băng Cướp, Gánh Xiếc, Vịnh Gom Sò cùng các game bài Tiến Lên, Phỏm, Poker, Xì Dách, Ba Cây, Bầu Cua.'),
 ('Có cài thành app trên điện thoại được không?', 'Được. Bấm nút Tải app trên web để thêm 1 Ván Board Game ra màn hình chính, mở toàn màn hình như một ứng dụng.'),
]
A = html.escape
def url(p): return BASE + p.replace('index.html', '') if p.endswith('index.html') else BASE + p
def ld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '</script>'

def head_block(path, title, desc, img, kind, extra=None, noindex=False):
    u = url(path)
    out = [f'<title>{A(title)}</title>', f'<meta name="description" content="{A(desc)}">',
           f'<link rel="canonical" href="{u}">',
           f'<meta name="robots" content="{"noindex, follow" if noindex else "index, follow, max-image-preview:large"}">',
           f'<meta property="og:site_name" content="{BRAND}">', '<meta property="og:locale" content="vi_VN">',
           f'<meta property="og:type" content="{kind}">', f'<meta property="og:title" content="{A(title)}">',
           f'<meta property="og:description" content="{A(desc)}">', f'<meta property="og:url" content="{u}">',
           f'<meta property="og:image" content="{BASE + img}">', '<meta name="twitter:card" content="summary_large_image">',
           f'<meta name="twitter:title" content="{A(title)}">', f'<meta name="twitter:description" content="{A(desc)}">',
           f'<meta name="twitter:image" content="{BASE + img}">']
    pre = '../' * path.count('/')
    out += [f'<link rel="icon" href="{BASE}favicon.ico" sizes="16x16 32x32 48x48">',
            f'<link rel="icon" type="image/png" sizes="48x48" href="{BASE}brand/favicon-48.png">',
            f'<link rel="icon" type="image/png" sizes="96x96" href="{BASE}brand/favicon-96.png">',
            f'<link rel="icon" type="image/png" sizes="192x192" href="{BASE}brand/favicon-192.png">',
            f'<link rel="image_src" href="{BASE + img}">',
            f'<meta property="og:image:alt" content="{A(title)}">']
    try:
        from PIL import Image
        iw, ih = Image.open(os.path.join(ROOT, img)).size
        out += [f'<meta property="og:image:width" content="{iw}">', f'<meta property="og:image:height" content="{ih}">']
    except Exception:
        pass
    if extra: out += [ld(x) for x in extra]
    return '<!-- SEO:BEGIN -->\n' + '\n'.join(out) + '\n<!-- SEO:END -->'

STRIP = [r'<!-- SEO:BEGIN -->.*?<!-- SEO:END -->\n?', r'<title>.*?</title>\n?', r'<meta\s+name="description"[^>]*>\n?',
         r'<meta\s+property="og:[^"]*"[^>]*>\n?', r'<meta\s+name="twitter:[^"]*"[^>]*>\n?', r'<link\s+rel="canonical"[^>]*>\n?',
         r'<meta\s+name="robots"[^>]*>\n?', r'<link\s+rel="(?:shortcut )?icon"[^>]*>\n?', r'<link\s+rel="image_src"[^>]*>\n?']
def apply(path, block):
    f = os.path.join(ROOT, path); s = open(f, encoding='utf-8').read()
    hd_end = s.lower().index('</head>'); head, rest = s[:hd_end], s[hd_end:]
    for r in STRIP: head = re.sub(r, '', head, flags=re.S | re.I)
    m = re.search(r'<meta[^>]*viewport[^>]*>\n?', head) or re.search(r'<meta[^>]*charset[^>]*>\n?', head)
    i = m.end() if m else head.lower().index('<head>') + 6
    if not head[i-1:i] == '\n': block = '\n' + block
    head = head[:i] + block + '\n' + head[i:]
    s = (head + rest).replace('Phi Board Games', BRAND)
    open(f, 'w', encoding='utf-8').write(s)

def ensure_h1(path, text):
    """Trang game là app toàn màn hình, không có tiêu đề H1: chèn H1 ẩn bằng CSS (đọc được bởi Google và trình đọc màn hình)."""
    f = os.path.join(ROOT, path); s = open(f, encoding='utf-8').read()
    s = re.sub(r'<h1 class="seo-h1">.*?</h1>\n?', '', s, flags=re.S)
    if re.search(r'<h1[\s>]', s): open(f, 'w', encoding='utf-8').write(s); return
    m = re.search(r'<body[^>]*>', s, re.I)
    if not m: return
    tag = '<h1 class="seo-h1" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">' + A(text) + '</h1>\n'
    s = s[:m.end()] + '\n' + tag + s[m.end():]
    open(f, 'w', encoding='utf-8').write(s)

def crumbs(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(items)]}

pages = []
# Trang chủ
ORG_ID = BASE + '#organization'
org_full = {'@context': 'https://schema.org', '@type': 'Organization', '@id': ORG_ID, 'name': BRAND, 'url': BASE,
       'alternateName': ['1 Ván', '1vanbgvn'],
       'logo': {'@type': 'ImageObject', '@id': BASE + '#logo', 'url': BASE + 'brand/icon-512.png', 'width': 512, 'height': 512, 'caption': BRAND},
       'image': {'@type': 'ImageObject', 'url': BASE + 'og.jpg', 'width': 1200, 'height': 630}}
org = {'@type': 'Organization', '@id': ORG_ID, 'name': BRAND, 'url': BASE,
       'logo': {'@type': 'ImageObject', 'url': BASE + 'brand/icon-512.png', 'width': 512, 'height': 512}}
home_page = {'@context': 'https://schema.org', '@type': 'WebPage', '@id': BASE + '#webpage', 'url': BASE, 'name': None,
             'inLanguage': 'vi', 'isPartOf': {'@id': BASE + '#website'}, 'about': {'@id': ORG_ID},
             'primaryImageOfPage': {'@type': 'ImageObject', 'url': BASE + 'og.jpg', 'width': 1200, 'height': 630},
             'image': BASE + 'og.jpg', 'thumbnailUrl': BASE + 'og.jpg'}
site = {'@context': 'https://schema.org', '@type': 'WebSite', '@id': BASE + '#website', 'name': BRAND,
        'alternateName': ['1vanboardgame', 'Một Ván Board Game', '1 Van Board Game', '1van', '1vanbgvn',
                          'board game online tiếng Việt', 'chơi board game online'],
        'url': BASE, 'inLanguage': 'vi', 'publisher': {'@id': ORG_ID},
        'potentialAction': {'@type': 'SearchAction', 'target': {'@type': 'EntryPoint', 'urlTemplate': BASE + '#{search_term_string}'},
                            'query-input': 'required name=search_term_string'}}
faq = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}
home_page['name'] = HUB_TITLE; home_page['description'] = HUB_DESC
def game_imgs(d, og):
    """Ảnh của một game cho Google Hình ảnh: ảnh minh họa không chữ trước, rồi ảnh og."""
    out = []
    for f in ('assets/art.jpg', og, 'assets/cover.jpg'):
        if f and os.path.exists(os.path.join(ROOT, d + f)) and d + f not in out: out.append(d + f)
    return out[:2]
itemlist = {'@context': 'https://schema.org', '@type': 'ItemList', '@id': BASE + '#games', 'name': 'Board game online miễn phí trên ' + BRAND,
            'numberOfItems': len(G), 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'name': v[0], 'url': url(f'games/{k}/index.html'),
                 'image': BASE + (game_imgs(f'games/{k}/', v[5]) or [f'games/{k}/' + v[5]])[0]}
                for i, (k, v) in enumerate(G.items())]}
home_page['mainEntity'] = {'@id': BASE + '#games'}
apply('index.html', head_block('index.html', HUB_TITLE, HUB_DESC, 'og.jpg', 'website', [site, org_full, home_page, itemlist, faq])); pages.append(('index.html', '1.0'))
for gid, (name, title, desc, players, genre, img, kw) in G.items():
    d = f'games/{gid}/'
    game = {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': name, 'url': url(d + 'index.html'), 'description': desc,
            'genre': genre, 'inLanguage': 'vi', 'gamePlatform': ['Trình duyệt web', 'Điện thoại', 'Máy tính'], 'applicationCategory': 'Game',
            'playMode': ['MultiPlayer', 'SinglePlayer'], 'numberOfPlayers': {'@type': 'QuantitativeValue', 'minValue': int(players.split('–')[0]), 'maxValue': int(players.split('–')[-1])},
            'image': [BASE + x for x in (game_imgs(d, img) or [d + img])], 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'VND'}, 'publisher': org}
    bc = crumbs([(BRAND, BASE), (name, url(d + 'index.html'))])
    apply(d + 'index.html', head_block(d + 'index.html', f'{title} | {BRAND}', desc, d + img, 'website', [game, bc])); pages.append((d + 'index.html', '0.9'))
    ensure_h1(d + 'index.html', title)
    if os.path.exists(os.path.join(ROOT, d + 'luat.html')):
        t = f'Luật chơi {name}: cách chơi chi tiết, dễ hiểu | {BRAND}'
        ds = f'Luật chơi {name} bằng tiếng Việt: chuẩn bị, lượt chơi, cách tính điểm, có ví dụ minh họa. Đọc xong chơi thử online miễn phí với bạn bè.' if kw not in name else f'Luật chơi {name} bằng tiếng Việt: chuẩn bị, lượt chơi, cách tính điểm, có ví dụ minh họa. Đọc xong chơi thử online miễn phí với bạn bè.'
        art = {'@context': 'https://schema.org', '@type': 'Article', 'headline': f'Luật chơi {name}', 'description': ds, 'inLanguage': 'vi', 'image': BASE + d + img,
               'author': org, 'publisher': org, 'dateModified': TODAY, 'mainEntityOfPage': url(d + 'luat.html')}
        apply(d + 'luat.html', head_block(d + 'luat.html', t, ds, d + img, 'article', [art, crumbs([(BRAND, BASE), (name, url(d + 'index.html')), ('Luật chơi', url(d + 'luat.html'))])])); pages.append((d + 'luat.html', '0.8'))
    if os.path.exists(os.path.join(ROOT, d + 'tom-tat.html')):
        t = f'Tóm tắt luật {name} trong 1 trang | {BRAND}'
        ds = f'Tóm tắt nhanh luật chơi {name} trong 1 trang: hành động mỗi lượt, cách ghi điểm, mẹo cho người mới. Có bản in PDF.'
        apply(d + 'tom-tat.html', head_block(d + 'tom-tat.html', t, ds, d + img, 'article', [crumbs([(BRAND, BASE), (name, url(d + 'index.html')), ('Tóm tắt luật', url(d + 'tom-tat.html'))])])); pages.append((d + 'tom-tat.html', '0.6'))
for p in NOINDEX:
    if os.path.exists(os.path.join(ROOT, p)):
        f = os.path.join(ROOT, p); s = open(f, encoding='utf-8').read()
        tt = re.search(r'<title>(.*?)</title>', s, re.S); t = (tt.group(1).strip() if tt else BRAND).replace('Phi Board Games', BRAND)
        apply(p, head_block(p, t, HUB_DESC, 'og.jpg', 'website', None, noindex=True))

if os.path.exists(os.path.join(ROOT, 'games/duong-mon/index.html')):
    pages.append(('games/duong-mon/index.html', '0.9')); ensure_h1('games/duong-mon/index.html', 'Thiên Nhiên Gọi Mời – board game du lịch danh thắng Việt Nam online')

# Trang phụ: giao lưu. Hai trang chính sách / xóa dữ liệu (Facebook bắt buộc) để noindex nên KHÔNG đưa vào sitemap,
# nếu không Search Console báo "Bị loại trừ bởi thẻ noindex".
for extra_page, extra_pr in [('giao-luu/index.html', '0.7')]:
    if os.path.exists(os.path.join(ROOT, extra_page)):
        pages.append((extra_page, extra_pr))

# Sitemap + robots
OGI = {f'games/{k}/': v[5] for k, v in G.items()}
def page_imgs(p):
    if p == 'index.html': return ['og.jpg']
    m = re.match(r'(games/[^/]+/)', p)
    return game_imgs(m.group(1), OGI.get(m.group(1))) if m else []
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
for p, pr in pages:
    im = ''.join(f'<image:image><image:loc>{BASE + x}</image:loc></image:image>' for x in page_imgs(p))
    sm.append(f'  <url><loc>{url(p)}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority>{im}</url>')
sm.append('</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: {BASE}sitemap.xml\n')

# Phần giới thiệu tĩnh ở trang chủ (Google đọc được, người chơi cũng đọc được)
f = os.path.join(ROOT, 'index.html'); s = open(f, encoding='utf-8').read()
s = re.sub(r'<!-- SEOHUB:BEGIN -->.*?<!-- SEOHUB:END -->\n?', '', s, flags=re.S)
s = s.replace('<h1 class="greet">', '<div class="greet">').replace('</b></h1>', '</b></div>', 1) if '<h1 class="greet">' in s else s
faqh = ''.join(f'<details><summary>{A(q)}</summary><p>{A(a)}</p></details>' for q, a in FAQ)
sec = f'''<!-- SEOHUB:BEGIN -->
<section class="seo-about" id="gioi-thieu">
<style>
.seo-about{{margin:28px 0 10px;padding:22px 22px 18px;border:1px solid var(--line);border-radius:var(--r-xl);background:linear-gradient(160deg,var(--bg-elev),var(--bg));color:var(--muted);font-size:15px;line-height:1.65}}
.seo-about h1{{margin:0 0 8px;font-size:24px;color:var(--gold)}}
.seo-about h2{{margin:20px 0 10px;font-size:19px;color:var(--cream)}}
.seo-about p{{margin:0 0 8px}}
.seo-about details{{border-top:1px solid var(--line);padding:8px 0}}
.seo-about summary{{cursor:pointer;color:var(--cream);font-weight:bold}}
.seo-about details p{{margin:6px 0 0}}
@media(max-width:600px){{.seo-about{{padding:16px 14px}}.seo-about h1{{font-size:20px}}}}
</style>
<h1>{BRAND} – chơi board game online miễn phí với bạn bè</h1>
<p>{BRAND} là nơi chơi board game online (boardgame online) và game bài online bằng tiếng Việt, ngay trên trình duyệt điện thoại hoặc máy tính, không cần cài đặt. Tạo phòng, gửi mã cho bạn bè là cùng ngồi vào bàn, hoặc chơi với máy khi chưa đủ người. Rảnh không? Làm 1 ván!</p>
<h2>Câu hỏi thường gặp</h2>
{faqh}
</section>
<!-- SEOHUB:END -->
'''
s = s.replace('  </main>', sec + '  </main>', 1)
open(f, 'w', encoding='utf-8').write(s)
print('BASE', BASE, '| trang đã tối ưu:', len(pages))
