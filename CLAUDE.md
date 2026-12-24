# 1 Ván Board Game — hướng dẫn cho Claude

Web chơi board game / game bài online tiếng Việt (1vanbgvn.com), tĩnh trên GitHub Pages. Chủ web: Phi. Luôn trả lời tiếng Việt, chỉ in đậm đề mục, nội dung dài không in đậm.

## BẮT BUỘC: Skill ổn định
Trước khi báo hoàn thành BẤT KỲ thay đổi nào — sửa luật, thêm tính năng, đổi màu, chỉnh avatar/rank/điểm, cập nhật CSS/JS/HTML, hay chỉ một nút nhỏ — PHẢI áp dụng skill **`1vanbg-stability`** (`.claude/skills/1vanbg-stability/SKILL.md`): bố cục cố định (không giật/nhảy/nhấp nháy), hiệu năng tốt, không cuộn toàn màn hình, và chạy đủ checklist kiểm thử thật (không chỉ đọc mã) rồi chụp ảnh PC + điện thoại.

Không báo xong nếu còn lỗi nghiêm trọng hoặc chưa chạy checklist. Không đổi luật chơi / làm mất chức năng cũ khi chỉ được yêu cầu sửa giao diện hay hiệu năng.

KHÔNG CHỒNG LỚP: không phần tử nào đè lên phần tử khác (header: Home trái · tên GIỮA bằng flex không `position:absolute` · ba chấm phải · dãy thứ tự xuống hàng 2; chỉ MỘT thanh thứ tự; banner dưới header; ẩn bong bóng chat cam khi chơi). Kiểm bằng `python3 .claude/skills/1vanbg-stability/check_overlap.py <game> <số máy> <rộng> <cao>` — phải "SẠCH".

<<<<<<< Updated upstream
**DESKTOP CHƯA TOÀN MÀN HÌNH (BẮT BUỘC MỌI GAME):** cửa sổ trình duyệt bình thường là tiêu chuẩn, fullscreen chỉ là tùy chọn. Sau MỌI lần chỉnh sửa, thực hiện mục 3A trong Skill: kiểm thử viewport desktop thấp (500–768px), resize, bật/tắt fullscreen và zoom 80/100/125% khi hỗ trợ. Thanh thông báo phải có hàng riêng, không bị bài/animation che; không ép fullscreen, không dùng z-index/overflow để giấu lỗi. Chụp ảnh cửa sổ bình thường và fullscreen. Sửa component/CSS dùng chung phải kiểm hồi quy TẤT CẢ game chịu ảnh hưởng. Thiếu kiểm thử thật ghi CHƯA KIỂM THỬ, không báo hoàn thành chỉ vì fullscreen không lỗi.
=======
RESPONSIVE THEO CHIỀU CAO (chế độ CHƯA toàn màn hình): người chơi hay mở ở cửa sổ thường có thanh địa chỉ nên chiều cao thấp. Bố cục phải vừa theo cả rộng LẪN cao, dùng `100dvh`/`visualViewport` (không `100vh` cứng); khi thấp thì thu nhỏ bàn + khoảng trống để không tràn/đè/che thông báo, KHÔNG ép toàn màn hình, KHÔNG dùng z-index/overflow để giấu. Bàn oval chung có `fitH()` tự co. PHẢI thử các chiều cao 500/600/650/700/768 (xem skill mục 7).
>>>>>>> Stashed changes

## Cơ bản
- Repo: `Phihoang2608/duong-ray-chau-au`. Sửa thẳng file là chạy (không có bước build).
- Mỗi game ở `games/<id>/` (index.html, game.js, ui.js, art.js, style.css, luat.html, assets/). Khung chung ở `core/` (table.js, room.js, account.js, prog.js, …) — sửa `core/*` ảnh hưởng mọi game, phải thử nhiều game.
- Sau khi sửa: tăng `const V` trong `sw.js` (+1), `git pull --rebase origin main`, rồi `git push origin main` và `git push -f origin main:gh-pages`.
- Online qua Firebase (Auth/Firestore) + MQTT. KHÔNG làm mất dữ liệu tài khoản/xu/rank/bạn bè; không đổi công thức rank/tiền/nhiệm vụ trừ khi được yêu cầu; đổi security rules phải hỏi chủ web.
- Thử: `python3 -m http.server 8790` + Playwright (Chrome `/usr/bin/google-chrome`, chặn `**/firebasejs/**`, `localStorage 'pbg-skip'='1'`, MQTT giả qua BroadcastChannel). Chụp ảnh cả điện thoại dọc/ngang lẫn PC.

Xem thêm skill `phi-board-games-web` cho chi tiết cấu trúc và cách thêm game mới.
