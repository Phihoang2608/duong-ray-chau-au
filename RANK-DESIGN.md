# Rank v2 (bản thử, nhánh rank-v2)

- Một rank chung cho cả web, tính theo thắng/thua (LP + MMR ẩn). EXP/cấp chỉ còn để nhận xu và quà.
- 12 bậc: Đồng, Bạc, Vàng, Bạch Kim, Hồng Ngọc, Ngọc Trai, Hắc Ngọc, Lam Ngọc, Lục Bảo, Kim Cương (mỗi bậc 4 hạng IV→I, 100 LP/hạng), Tinh Anh (từ 4000 điểm) và Thánh Đế (từ 4600 điểm) là hạng đơn xếp theo LP.
- 5 ván đầu: xếp hạng (MMR khởi điểm 800, thắng +90, thua -45), rank khởi điểm tối đa Vàng II.
- Mỗi ván: thắng +12..+32 LP, thua -12..-30 LP, chênh lệch MMR ẩn so với rank điều chỉnh tốc độ; thắng liền 3 ván +3 LP.
- Chơi với máy: 50% LP, tối đa tới hết Bạch Kim I. Online với người: 100%.
- Khiên rớt bậc: thua 3 ván liên tiếp ở 0 LP mới rớt bậc. Rớt hạng trong cùng bậc thì tự do.
- Phai rank: từ Kim Cương trở lên, 14 ngày không chơi, mỗi ngày -25 LP (không thấp hơn Kim Cương IV).
- Khung viền/ảnh mở theo nhóm bậc (uk) dùng lại 8 khung cũ; cần vẽ khung riêng cho 12 bậc nếu muốn.
- Dữ liệu: users/{uid}.prog.rp (điểm rank), prog.rk {mmr,w,l,pl,sh,ws,t,dt}. Bảng xếp hạng sắp theo prog.rp (người chưa xếp hạng xong chưa có rp).
