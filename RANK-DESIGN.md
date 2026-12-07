# Rank v2 (bản thử, nhánh rank-v2)

- Một rank chung cho cả web, tính theo thắng/thua (LP + MMR ẩn). EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc: Đồng, Bạc, Vàng, Bạch Kim, Hồng Ngọc, Ngọc Trai, Hắc Ngọc, Lam Ngọc, Lục Bảo, Kim Cương (mỗi bậc 4 hạng IV→I), Tinh Anh và Thánh Đế là hạng đơn xếp theo LP.
- Ai cũng bắt đầu từ Đồng IV. Bậc càng cao càng dài (hệ số ~1,5): 308, 460, 690, 1035, 1550, 2325, 3485, 5230, 7845, 11770, 17650 LP cho Đồng … Tinh Anh; Thánh Đế bắt đầu ở 52.600 điểm.
- Thưởng người mới: Đồng +6 LP mỗi ván (và bớt trừ khi thua), Bạc +5, Vàng +4, Bạch Kim +3, Hồng Ngọc +2, Ngọc Trai +1, từ Hắc Ngọc trở lên không còn.
- Mỗi ván: thắng +6..+16 LP, thua -6..-15 LP; MMR ẩn cao hơn rank thì thắng được nhiều/thua mất ít; thắng liền 3 ván +2 LP.
- Mục tiêu: người thắng 55% cần khoảng 10.700 ván lên Thánh Đế; thắng 60% khoảng 7.800; thắng 65% khoảng 6.300; thắng liền cần tối thiểu khoảng 3.000 ván.
- Chơi với máy: 50% LP, chỉ lên tới hết Bạch Kim.
- Khiên rớt bậc: thua 3 ván liên tiếp ở 0 LP mới rớt bậc.
- Phai rank: từ Kim Cương trở lên, 14 ngày không chơi, mỗi ngày -250 LP (không thấp hơn đầu Kim Cương).
- Khung viền/ảnh mở theo nhóm bậc (uk) dùng lại 8 khung cũ; cần vẽ khung riêng cho 12 bậc nếu muốn.
- Dữ liệu: users/{uid}.prog.rp (điểm rank), prog.rk {mmr,w,l,pl,sh,ws,t,dt}. Bảng xếp hạng sắp theo prog.rp.

## Phân bổ theo game
- Mọi game dùng chung một rank. Mỗi ván tính LP nhân với hệ số f = hệ số game × hệ số số người chơi.
- Hệ số số người: thắng ở bàn n người nhân (1−1/n)/0,5; thua nhân (1/n)/0,5 (2 người: 1 và 1; 4 người: thắng ×1,5, thua ×0,5). Kỳ vọng LP của người chơi ngang tài là 0 ở mọi bàn.
- Hệ số game: Đảo Khai Hoang, Rừng Tranh Bá 1,5; Cờ Tỷ Phú, Đường Ray (2 bản), Ma Sói 1,25; Poker 0,5; Bầu Cua, Ba Cây, Xì Dách 0 (không tính rank); các game còn lại 1.
- Ván dưới 3 phút không tính rank. Đánh với máy vẫn 50% LP như cũ.
