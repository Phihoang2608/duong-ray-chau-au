# Rank v2 (bản thử, nhánh rank-v2) — hệ thống SAO

- Một rank chung cho cả web, tính theo thắng/thua. EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc xếp theo độ hiếm và giá trị đá quý: Đồng, Bạc, Vàng, Bạch Kim, Ngọc Trai, Lam Ngọc (sapphire), Lục Bảo (emerald), Hắc Ngọc (opal đen), Hồng Ngọc (ruby), Kim Cương (mỗi bậc 4 hạng IV→I), Tinh Anh (hạng đơn 220 sao) và Thánh Đế.
- Số sao mỗi hạng: Đồng 4, Bạc 6, Vàng 9, Bạch Kim 13, Ngọc Trai 18, Lam Ngọc 22, Lục Bảo 27, Hắc Ngọc 33, Hồng Ngọc 40, Kim Cương 49. Đủ sao thì lên hạng kế tiếp.
- Thắng +1 sao. Thua −1 sao, riêng bậc thấp mất ít hơn: Đồng không mất, Bạc ¼ sao, Vàng ½ sao, Bạch Kim ¾ sao, từ Ngọc Trai 1 sao.
- Hệ số (nhân với 1 sao): theo game (Đảo Khai Hoang, Rừng Tranh Bá ×1,5; Cờ Tỷ Phú, Đường Ray, Ma Sói ×1,25; Poker ×0,5; Bầu Cua, Ba Cây, Xì Dách ×0) và theo số người trong bàn (thắng ×(1−1/n)/0,5; thua ×(1/n)/0,5). Sao có thể lẻ, ví dụ +1,5 sao.
- Chơi với máy: không tính sao (không cộng, không trừ), chỉ nhận EXP và xu. Ván dưới 3 phút không tính.
- Khiên: thua 3 ván liên tiếp ở 0 sao mới rớt bậc. Phai rank: từ Kim Cương, 14 ngày không chơi, mỗi ngày −2 sao.
- Mục tiêu: người thắng 55% cần khoảng 9.900 ván lên Thánh Đế; thắng 60% khoảng 5.200; thắng 65% khoảng 3.500; thắng liền tối thiểu 1.104 ván.
- Dữ liệu: users/{uid}.prog.rp (số sao), prog.rk {w,l,pl,sh,ws,t,dt}.
