# Dựng ảnh 3D cho Cờ Tỷ Phú "Phố đêm đèn lồng"

Ảnh nền bàn cờ (`games/co-ty-phu/assets/pho/ban.webp`, `ban-m.webp`) và 36 ảnh nhà (`assets/pho/h/c{0-5}_l{0-5}.webp`) được dựng bằng three.js rồi chụp lại, game chỉ hiển thị ảnh nên nhẹ máy.

Cách dựng lại:
1. `npm i three@0.170` trong thư mục này, chạy `python3 -m http.server 8801`.
2. Ảnh nền: `node go.js '[{"fn":"renderBoard","W":2560,"H":1600,"cx":1280,"cy":830,"pr":2,"out":"out/b2.png"}]'` rồi `python3 post.py out/b2.png ban.webp 2560 1600 82` (và `1600 1000 80` cho `ban-m.webp`).
3. Ảnh nhà: `renderHome` với `W:160,H:240,ax:80,ay:196,pr:2,level:0..5,col:<màu người chơi>` rồi `python3 homes_post.py`.

Phép chiếu (phải khớp với `ui.js`): góc nhìn 36 độ, 96 px mỗi ô, tâm bàn ở (1280, 830) trong ảnh 2560x1600.
`scene.js`: `buildBoard` (bàn + công viên), `buildTown` (phố cổ, sông hoa đăng), `buildHome` (đèn lồng chủ đất, nhà 1–4 tầng, khách sạn).
