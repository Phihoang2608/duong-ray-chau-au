# Rank v2 (bản thử, nhánh rank-v2)

- Một rank chung cho cả web, tính theo thắng/thua (LP + MMR ẩn). EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc: Đồng, Bạc, Vàng, Bạch Kim, Hồng Ngọc, Ngọc Trai, Hắc Ngọc, Lam Ngọc, Lục Bảo, Kim Cương (mỗi bậc 4 hạng IV→I), Tinh Anh (từ 56.000 điểm) và Thánh Đế (từ 61.600 điểm) là hạng đơn xếp theo LP.
- Ai cũng bắt đầu từ Đồng IV, không có ván xếp hạng nhảy cóc. 1 hạng = 1400 LP, 1 bậc = 5600 LP.
- Mỗi ván: thắng +6..+16 LP, thua -6..-15 LP; MMR ẩn cao hơn rank thì thắng được nhiều/thua mất ít; thắng liền 3 ván +2 LP.
- Mục tiêu: người thắng 55% cần khoảng 9.700 ván lên Thánh Đế; thắng 60% khoảng 8.100; thắng liền không thua cần tối thiểu khoảng 3.400 ván.
- Chơi với máy: 50% LP, chỉ lên tới hết Bạch Kim I.
- Khiên rớt bậc: thua 3 ván liên tiếp ở 0 LP mới rớt bậc.
- Phai rank: từ Kim Cương trở lên, 14 ngày không chơi, mỗi ngày -195 LP (không thấp hơn đầu Kim Cương).
- Khung viền/ảnh mở theo nhóm bậc (uk) dùng lại 8 khung cũ; cần vẽ khung riêng cho 12 bậc nếu muốn.
- Dữ liệu: users/{uid}.prog.rp (điểm rank), prog.rk {mmr,w,l,pl,sh,ws,t,dt}. Bảng xếp hạng sắp theo prog.rp.
