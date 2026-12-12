# Rank v2 — hệ thống SAO

- Một rank chung cho cả web, tính theo thắng/thua. EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc xếp theo độ hiếm và giá trị đá quý: Đồng, Bạc, Vàng, Bạch Kim, Ngọc Trai, Lam Ngọc (sapphire), Lục Bảo (emerald), Hắc Ngọc (opal đen), Hồng Ngọc (ruby), Kim Cương (mỗi bậc 4 hạng IV→I), Tinh Anh (hạng đơn 220 sao) và Thánh Đế.
- Số sao mỗi hạng (IV→I) của từng bậc: Đồng, Bạc, Vàng 4 sao; Bạch Kim, Ngọc Trai, Lam Ngọc 5 sao; Lục Bảo, Hắc Ngọc, Hồng Ngọc, Kim Cương 6 sao; Tinh Anh là một hạng đơn 220 sao; Thánh Đế là bậc cuối. Đủ sao thì lên hạng kế tiếp.
- Thắng +1 sao. Thua −1 sao, riêng bậc thấp mất ít hơn: Đồng không mất, Bạc ¼ sao, Vàng ½ sao, Bạch Kim ¾ sao, từ Ngọc Trai 1 sao.
- Hệ số (nhân với 1 sao): theo game (Đảo Khai Hoang, Rừng Tranh Bá ×1,5; Cờ Tỷ Phú, Đường Ray, Ma Sói ×1,25; Poker ×0,5; Bầu Cua, Ba Cây, Xì Dách ×0) và theo số người trong bàn (thắng ×(1−1/n)/0,5; thua ×(1/n)/0,5). Sao có thể lẻ, ví dụ +1,5 sao.
- Chơi với máy: vẫn tính sao nhưng chỉ một nửa (thắng +0,5 hệ số, thua mất một nửa) và tinh túy cũng một nửa. Ván dưới 3 phút không tính.
- Ván hòa (Cờ Vua, Cờ Tướng…): không cộng, không trừ sao; vẫn nhận EXP, xu, tinh túy và không làm mất chuỗi thắng.
- Thoát/tắt trang giữa ván online với người thật mà quá 5 phút không quay lại: tính là thua (ván chưa tới 3 phút thì không tính). Web ghi nhịp "còn trong ván" mỗi phút vào prog.pg.
- Tinh túy: thua ở bàn từ 5 người trở lên chỉ nhận một nửa, để thua không còn lên rank.
- Khiên: thua 3 ván liên tiếp ở 0 sao mới rớt bậc. Phai rank: từ Kim Cương, 14 ngày không chơi (đấu máy cũng tính là có chơi), mỗi ngày quá hạn −2 sao.
- Giải tuần: tính cả người chưa vào web từ tuần mới (điểm tuần trước còn ở wes), để thứ hạng không lệch theo người vào sớm hay muộn.
- Mục tiêu: người thắng 55% cần khoảng 9.900 ván lên Thánh Đế; thắng 60% khoảng 5.200; thắng 65% khoảng 3.500; thắng liền tối thiểu 1.104 ván.
- Dữ liệu: users/{uid}.prog.rp (số sao), prog.rk {w,l,pl,sh,ws,t,dt,act}, prog.pg (ván online dang dở).

**Giới hạn đấu máy:** mỗi ngày (giờ Việt Nam) chỉ 10 ván đấu với máy đầu tiên được tính sao (mỗi ván bằng một nửa). Từ ván thứ 11 trở đi trong ngày không đổi sao và không có tinh túy; đấu với người thật không bị giới hạn. Dữ liệu: `prog.bc = {d, n, w}`.
