# 1 Ván Board Game — hướng dẫn cho Claude

Web chơi board game / game bài online tiếng Việt (1vanbgvn.com), tĩnh trên GitHub Pages. Chủ web: Phi. Luôn trả lời tiếng Việt, chỉ in đậm đề mục, nội dung dài không in đậm.

## BẮT BUỘC: Skill ổn định, dùng TRƯỚC và SAU mọi thay đổi mã nguồn
Áp dụng cho MỌI phiên làm việc, kể cả khi chủ web không nhắc. Ưu tiên số một: ổn định, đúng luật, tính năng cũ và mới chạy được cùng nhau.
- TRƯỚC khi sửa: đọc skill `1vanbg-stability` mục 0, chạy `cd tests-game && npm ci` (tự bật cổng chặn `.githooks/pre-push`), lấy code mới nhất, tạo điểm khôi phục, chạy `node tests-game/run.mjs fast` để biết trạng thái trước khi sửa.
- SAU khi sửa: chạy `node tests-game/run.mjs fast`, rồi `node tests-game/run.mjs game <id>` (sửa một game) hoặc `node tests-game/run.mjs full` (sửa `core/`, trang chủ, CSS chung, tài khoản, phòng). Báo cáo theo mẫu ở skill mục 9.
- Hai bộ kiểm thử đi cùng nhau: `tests-game/` (luật, bố cục, phòng chơi, hiệu năng, so ảnh của mọi game) và `tests/` (đăng nhập, cảm ứng iPhone, cập nhật bản mới, xem skill `1vanbg-auth-recovery`).
- Sửa lỗi nào thì thêm bài tái hiện lỗi đó vào `tests-game/unit/regress.test.mjs` hoặc `tests-game/e2e/`. KHÔNG xoá, tắt, nới bài kiểm thử để cho qua.
- KHÔNG đẩy lên `main` hay `gh-pages` (web chính thức) khi chưa đạt `full` và chưa được chủ web đồng ý. KHÔNG dùng `--no-verify`, không sửa tay biên nhận.

Trước khi báo hoàn thành BẤT KỲ thay đổi nào — sửa luật, thêm tính năng, đổi màu, chỉnh avatar/rank/điểm, cập nhật CSS/JS/HTML, hay chỉ một nút nhỏ — PHẢI áp dụng skill **`1vanbg-stability`** (`.claude/skills/1vanbg-stability/SKILL.md`): bố cục cố định (không giật/nhảy/nhấp nháy), hiệu năng tốt, không cuộn toàn màn hình, và chạy đủ checklist kiểm thử thật (không chỉ đọc mã) rồi chụp ảnh PC + điện thoại.

Không báo xong nếu còn lỗi nghiêm trọng hoặc chưa chạy checklist. Không đổi luật chơi / làm mất chức năng cũ khi chỉ được yêu cầu sửa giao diện hay hiệu năng.

KHÔNG CHỒNG LỚP: không phần tử nào đè lên phần tử khác (header: Home trái · tên GIỮA bằng flex không `position:absolute` · ba chấm phải · dãy thứ tự xuống hàng 2; chỉ MỘT thanh thứ tự; banner dưới header; ẩn bong bóng chat cam khi chơi). Kiểm bằng `python3 .claude/skills/1vanbg-stability/check_overlap.py <game> <số máy> <rộng> <cao>` — phải "SẠCH".

**DESKTOP CHƯA TOÀN MÀN HÌNH (BẮT BUỘC MỌI GAME):** cửa sổ trình duyệt bình thường (có thanh địa chỉ + tab) là tiêu chuẩn, fullscreen chỉ là tùy chọn. Bố cục phải vừa theo cả RỘNG lẫn CAO: dùng `100dvh`/`visualViewport` (không `100vh` cứng); khi chiều cao thấp thì thu nhỏ bàn + khoảng trống để không tràn/đè/che thanh thông báo. Thanh thông báo có hàng riêng, không bị bài/animation che; KHÔNG ép fullscreen, KHÔNG dùng z-index/overflow để giấu lỗi. Bàn oval chung (`core/oval.js`) có `fitH()` tự co khu chơi theo chiều cao. Sau MỌI lần sửa: kiểm thử viewport desktop thấp (500/600/650/700/768px), resize, bật/tắt fullscreen; sửa component/CSS dùng chung phải kiểm hồi quy TẤT CẢ game chịu ảnh hưởng; chụp ảnh cửa sổ bình thường và fullscreen. Thiếu kiểm thử thật thì ghi CHƯA KIỂM THỬ, không báo hoàn thành chỉ vì fullscreen không lỗi. Xem Skill mục 7.

## BẮT BUỘC: Bảo vệ đăng nhập, cảm ứng, tự phục hồi
MỌI lần sửa repo này, kể cả chỉ đổi màu hay sửa một game, PHẢI áp dụng thêm skill **`1vanbg-auth-recovery`** (`.claude/skills/1vanbg-auth-recovery/SKILL.md`): không làm mất phiên đăng nhập, không lớp che chặn chạm trên iPhone, không màn chờ vô tận, không ghi đè hay ghi nhầm dữ liệu người chơi. Phi không cần nhắc lại. Skill này đi kèm bài thử chạy được trong `tests/`; GitHub Actions `kiem-thu.yml` tự chạy khi đẩy mã. Không phát hành khi job KẾT LUẬN chưa xanh, không bỏ qua hay nới bài thử để cho đạt.

## BẮT BUỘC: Không bao giờ tự thêm máy (Phi, 29/12/2026)
Người chơi máy CHỈ có khi người chơi tự chọn: chủ phòng bấm "Thêm máy" ở phòng chờ, hoặc người chơi tự chọn số máy ở "Chơi với máy". KHÔNG có đường nào khác được tự thêm, tự bù hay tự giữ máy vào ván: không bù cho đủ số ghế ván trước, không bù cho đủ số người tối thiểu, không bù cho người chưa bấm Sẵn sàng, không mang máy chơi thay người bị mời ra sang ván sau. Thiếu người theo luật thì chỉ BÁO "cần thêm N người hoặc máy", không tự thêm. Áp dụng cho MỌI game, cả game có mã phòng riêng (Đường Ray, Rừng Tranh Bá). Lỗi cũ: "Ván mới" tự bù máy làm phòng 2 người Gạch Bông thành 3 (sửa ở `core/table.js` hostStart). Bài thử `tests-game/e2e/van-moi-khong-bu-may.spec.mjs` phải luôn đạt; sửa phòng chờ, Ván mới, ghép phòng, hẹn giờ, phòng AI hay game mới thì thêm bài thử tương tự. Số người tối thiểu (`minPlayers`) phải đúng luật gốc của game, không đặt cao hơn để ép thêm máy.

## Cơ bản
- Repo: `Phihoang2608/duong-ray-chau-au`. Sửa thẳng file là chạy (không có bước build).
- Tên + avatar người chơi máy dùng CHUNG ở `core/bots.js` (`window.PBGbot`): 12 cung hoàng đạo, ảnh cố định trong `core/img/zodiac/*.webp`, nhãn BOT nhỏ, xáo ngẫu nhiên mỗi phòng và không trùng. Không đặt tên máy riêng trong từng game, không thêm chữ "Máy" trước tên.
- Mỗi game ở `games/<id>/` (index.html, game.js, ui.js, art.js, style.css, luat.html, assets/). Khung chung ở `core/` (table.js, room.js, account.js, prog.js, …) — sửa `core/*` ảnh hưởng mọi game, phải thử nhiều game.
- Sau khi sửa: tăng `const V` trong `sw.js` (+1), commit riêng cho từng việc, `git pull --rebase origin main`, đẩy lên một NHÁNH và đợi `kiem-thu.yml` xanh. LƯU Ý: web đang phát thẳng từ nhánh `main`, đẩy lên `main` là người chơi thấy ngay. Chỉ đẩy khi chủ web đồng ý VÀ `node tests-game/run.mjs full` đạt: `DUOC_PHEP="<lời đồng ý>" git push origin HEAD:main HEAD:gh-pages`. Nếu Phi đã đổi Settings > Pages > Source sang "GitHub Actions" thì job "phát hành khi bài thử đạt" mới là chỗ đưa bản lên web, chờ job đó xanh. Lỗi nặng thì khôi phục: `node tests-game/tools/rollback.mjs <tag hoặc commit>`.
- Online qua Firebase (Auth/Firestore) + MQTT. KHÔNG làm mất dữ liệu tài khoản/xu/rank/bạn bè; không đổi công thức rank/tiền/nhiệm vụ trừ khi được yêu cầu; đổi security rules phải hỏi chủ web.
- Thử: `python3 -m http.server 8790` + Playwright (Chrome `/usr/bin/google-chrome`, chặn `**/firebasejs/**`, `localStorage 'pbg-skip'='1'`, MQTT giả qua BroadcastChannel). Chụp ảnh cả điện thoại dọc/ngang lẫn PC.

## Tag "Game mới" ở trang chủ
Game nào mở cho mọi người (kể cả vừa gỡ BETA) thì thêm `ngay:'2026-12-27T09:47+07:00'` (đúng giờ lên web) vào dòng của game đó trong `GAMES` ở `index.html`. Trang chủ tự gắn tag "Game mới" lên ảnh bìa đúng 7 ngày rồi tự bỏ, không phải xóa tay. Game còn BETA thì không gắn. Phi yêu cầu 27/12/2026: game mới nào cũng phải có tag này trong một tuần.

Game mới còn phải khai bảng tổng kết ván ở `T` trong `core/van-dau.js` (hồ sơ người chơi đọc bảng này; bài `tests-game/unit/van-dau.test.mjs` báo đỏ nếu thiếu).

## Đăng tin về trò chơi
Phi nhắn một câu (vd "đăng tin: có game Bốn Màu") là đủ. Claude thêm một mục vào đầu `tin-tuc.json` rồi đẩy lên, không cần tăng `V`:
- `id` không trùng (ngày-tên), `at` giờ đăng có `+07:00` (đặt giờ tương lai = hẹn giờ), `k`: `moi` / `capnhat` / `sukien`, `g` mã game (rỗng nếu chung), `t` tối đa 60 chữ cái, `b` tối đa 100, `end` giờ hết hạn (không bắt buộc).
- Không có `"push": 1` thì tin chỉ nằm trong chuông trên web. Có `"push": 1` thì đẩy tới điện thoại mọi người đã bật: CHỈ thêm khi Phi nói rõ là báo tới điện thoại, và cho Phi xem chữ trước.
- Chỉ ghi điều có thật trên web. Không tự đăng tin khi Phi chưa bảo. `tests/thong-bao.spec.js` kiểm tra file này.

Xem thêm skill `phi-board-games-web` cho chi tiết cấu trúc và cách thêm game mới.
