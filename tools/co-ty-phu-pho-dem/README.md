# Dựng ảnh 3D cho Cờ Tỷ Phú "Phố đêm đèn lồng"

Ảnh nền bàn cờ (`games/co-ty-phu/assets/pho/ban.webp`, `ban-m.webp`) và 36 ảnh nhà (`assets/pho/h/c{0-5}_l{0-5}.webp`) được dựng bằng three.js rồi chụp lại, game chỉ hiển thị ảnh nên nhẹ máy.

Cách dựng lại:
1. `npm i three@0.170` trong thư mục này, chạy `python3 -m http.server 8801`.
2. Ảnh nền: `node go.js '[{"fn":"renderBoard","W":2560,"H":1600,"cx":1280,"cy":830,"pr":2,"out":"out/b2.png"}]'` rồi `python3 post.py out/b2.png ban.webp 2560 1600 82` (và `1600 1000 80` cho `ban-m.webp`).
3. Ảnh nhà: `renderHome` với `W:160,H:240,ax:80,ay:196,pr:2,level:0..5,col:<màu người chơi>` rồi `python3 homes_post.py`.

Phép chiếu (phải khớp với `ui.js`): góc nhìn 36 độ, 96 px mỗi ô, tâm bàn ở (1280, 830) trong ảnh 2560x1600.
`scene.js`: `buildBoard` (bàn + công viên), `buildTown` (phố cổ, sông hoa đăng), `buildHome` (đèn lồng chủ đất, nhà 1–4 tầng, khách sạn).

Ô tô chạy (`games/co-ty-phu/xe.js`): nền dựng với `"models":true,"noCar":1` nên không có xe; bộ hình xe `assets/pho/xe-<36|60|70>.webp` dựng bằng `renderCars` (w 150, h 130, ax 75, ay 74, k 108, `dir:[[3.14159,1.5708],[-1.5708,0]]`, đặt biến môi trường ELEV/YAW theo góc máy); `den-*.webp` là cột đèn trước ngã tư nằm trên xe.

Sửa thẳng trên ảnh bàn đã dựng (28/12/2026, thư mục `sua-anh/`, chỉ cần numpy và Pillow): đổi thẻ Cơ hội sang tím của ô, đặt lại cây trong 2 bồn giữa bàn, 4 chậu dài và 6 chậu dừa, giữ nguyên phần còn lại của ảnh. Ảnh gốc lấy ở commit d14a276. Chạy: `ANH_GOC=<thư mục 5 ảnh ban*.webp gốc> python3 sua-anh/sua.py ban-s` rồi lấy `ra/ban-s.png` nén webp. `scene.js` đã sửa cùng vị trí nên dựng lại từ đầu cũng đúng.
