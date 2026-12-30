# Rank v2 — hệ thống SAO

- Một rank chung cho cả web, tính theo thắng/thua. EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc xếp theo độ hiếm và giá trị đá quý: Đồng, Bạc, Vàng, Bạch Kim, Ngọc Trai, Lam Ngọc (sapphire), Lục Bảo (emerald), Hắc Ngọc (opal đen), Hồng Ngọc (ruby), Kim Cương (mỗi bậc 4 hạng IV→I), Tinh Anh (hạng đơn 220 sao) và Thánh Đế.
- Số sao mỗi hạng (IV→I) của từng bậc: Đồng, Bạc, Vàng 4 sao; Bạch Kim, Ngọc Trai, Lam Ngọc 5 sao; Lục Bảo, Hắc Ngọc, Hồng Ngọc, Kim Cương 6 sao; Tinh Anh là một hạng đơn 220 sao; Thánh Đế là bậc cuối. Đủ sao thì lên hạng kế tiếp.
- SAO CHỈ CÓ SỐ NGUYÊN (Phi chốt 25/12/2026). Thắng 1 ván với người thật = +1 sao, bàn mấy người cũng vậy. Đủ 100 tinh túy = thêm 1 sao.
- Xếp loại trò ở `core/sao.js` (nguồn duy nhất, prog.js và mọi chữ hiển thị đọc từ đó): `ca` = sao + tinh túy; `sao` = chỉ sao; `tt` = chỉ tinh túy (trò dễ, may rủi; thua không mất sao; nhóm đặt cược tinh túy tính một nửa).
- Thua người thật: cộng dồn `rk.no` += LOSSF[bậc] / (số người − 1); đủ 1 thì mất đúng 1 sao. Bàn 2 người: Đồng không mất, Bạc 4 lần, Vàng 2 lần, Bạch Kim 4 lần mất 3 sao, từ Ngọc Trai mỗi lần 1 sao. Kỳ vọng thắng thua cân bằng ở mọi cỡ bàn.
- Đấu máy: thắng trò có sao được +50 tinh túy (2 ván = 1 sao, không tính vào giải tuần), tinh túy của ván tính một nửa; thua máy không mất sao. Ván dưới 3 phút không tính.
- Sao lẻ của cách tính cũ được làm tròn LÊN một lần lúc mở web (prog.start).
- Ván hòa (Cờ Vua, Cờ Tướng…): không cộng, không trừ sao; vẫn nhận EXP, xu, tinh túy và không làm mất chuỗi thắng.
- Thoát/tắt trang giữa ván online với người thật mà quá 5 phút không quay lại: tính là thua (ván chưa tới 3 phút thì không tính). Web ghi nhịp "còn trong ván" mỗi phút vào prog.pg.
- Tinh túy: thua ở bàn từ 5 người trở lên chỉ nhận một nửa, để thua không còn lên rank.
- Khiên: thua 3 ván liên tiếp ở 0 sao mới rớt bậc. Phai rank: từ Kim Cương, 14 ngày không chơi (đấu máy cũng tính là có chơi), mỗi ngày quá hạn −2 sao.
- Giải tuần: tính cả người chưa vào web từ tuần mới (điểm tuần trước còn ở wes), để thứ hạng không lệch theo người vào sớm hay muộn.
- Mục tiêu: người thắng 55% cần khoảng 9.900 ván lên Thánh Đế; thắng 60% khoảng 5.200; thắng 65% khoảng 3.500; thắng liền tối thiểu 1.104 ván.
- Dữ liệu: users/{uid}.prog.rp (số sao), prog.rk {w,l,pl,sh,ws,t,dt,act}, prog.pg (ván online dang dở).

**Giới hạn đấu máy:** mỗi ngày (giờ Việt Nam) chỉ 10 ván đấu với máy đầu tiên được tính sao (thắng = +50 tinh túy). Từ ván thứ 11 trở đi trong ngày không đổi sao và không có tinh túy; đấu với người thật không bị giới hạn. Dữ liệu: `prog.bc = {d, n, w}`.
