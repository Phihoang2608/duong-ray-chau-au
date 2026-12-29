---
name: 1vanbg-stability
description: Quy chuẩn ổn định BẮT BUỘC cho web 1 Ván Board Game (repo duong-ray-chau-au). Áp dụng cho MỌI lần sửa — dù là sửa luật, thêm tính năng, đổi màu, chỉnh avatar/rank, sửa CSS hay chỉ một nút nhỏ: bố cục cố định (không giật/nhảy/nhấp nháy), hiệu năng tốt, không cuộn toàn màn hình, không che thanh thông báo khi chưa toàn màn hình, kiểm thử cửa sổ desktop có chiều cao thấp và bật/tắt fullscreen, và chạy đủ checklist kiểm thử thật trước khi báo xong.
---

# 1vanbg-stability — Chuẩn ổn định cho 1 Ván Board Game

Mục tiêu: mượt, đứng yên khi không có hành động, bố cục cố định, không giật/lag khi đông người. Đây là tiêu chuẩn mặc định — KHÔNG cần người dùng nhắc lại mỗi lần. Chủ web là Phi; luôn trả lời tiếng Việt, chỉ in đậm đề mục.

## Khi nào dùng
Dùng cho MỌI thay đổi trong repo này, dù nhỏ: sửa luật chơi, thêm/sửa tính năng, đổi màu, chỉnh avatar/rank/điểm, cập nhật CSS/JS/HTML, sửa một nút. Đặc biệt bắt buộc khi đụng vào component dùng chung (`core/*.js`) vì nó ảnh hưởng mọi game.

Không thay đổi luật chơi hay làm mất chức năng cũ khi chỉ được yêu cầu sửa giao diện/hiệu năng.

## 0. TRƯỚC khi sửa (bắt buộc)
1. `git fetch origin && git status && git log --oneline -5 origin/main`: đang ở nhánh nào, có thay đổi chưa lưu không, có phiên khác vừa đẩy không. Có thay đổi lạ thì dừng lại hỏi, không ghi đè.
2. Tạo nhánh riêng từ `origin/main` và điểm khôi phục: `git tag -f truoc-khi-sua-$(date +%m%d-%H%M)` (tag ở máy, không cần đẩy).
3. `cd tests-game && npm ci && cd .. && node tests-game/run.mjs fast`: ghi lại kết quả TRƯỚC khi sửa. Đang có lỗi sẵn thì báo ngay, đừng nhận nhầm là lỗi của mình.
4. Xác định đúng file cần sửa và ai đang dùng nó: `grep -rl "core/<tên file>" games/*/index.html`. Tra `tests-game/game-matrix.json` (danh sách mọi game lấy từ mã nguồn, game nào dùng khung chung, bàn oval, BETA).
5. Tính năng mới thì làm module riêng (một file trong `core/` hoặc thư mục game), CSS có tiền tố riêng, không thêm biến toàn cục trùng tên, dọn timer và listener khi tắt. Rủi ro cao thì PHẢI có công tắc riêng: một khoá `on` trong file json của tính năng đó (mẫu đang chạy: `ai-config.json`, đọc ở `core/ai.js`), nạp bằng `try/catch`; `on:false` hoặc file hỏng thì tính năng tự ẩn, web và game cũ vẫn chạy. Web CHƯA có công tắc dùng chung cho mọi tính năng, đừng ghi là có. Kèm một bài kiểm thử: tắt công tắc rồi mở trang chủ và một game, không được có lỗi.
6. Đổi cấu trúc dữ liệu: đọc được cả dạng cũ lẫn dạng mới, không xoá trường cũ. Xu, EXP, vật phẩm, lượt quay phải do máy chủ duyệt (`server/src/bank.js`), mỗi giao dịch có mã riêng để không cộng hai lần.

## 1. Bố cục cố định (không giật, không nhảy)
- Khi KHÔNG có hành động, màn hình phải đứng yên tuyệt đối. Không có animation nền tự chạy gây nhấp nháy.
- Chuyển lượt: chỉ đổi màu nhận diện người đang đi. Khung người chơi KHÔNG được dịch chuyển.
- Điểm số / xu / tài nguyên đổi: khung không to nhỏ, không đẩy phần tử bên cạnh. Dành sẵn chỗ (min-width, chữ số căn phải, font tabular) để số dài hơn không làm xô layout.
- Mua / rút / đánh bài: các lá còn lại KHÔNG tự co giãn. Ô mất nội dung thì GIỮ NGUYÊN kích thước (để trống đúng chỗ), không được sụp.
- Đồng hồ đếm ngược: chỉ thay con số, không đổi bề rộng khung (dùng chữ số đều hoặc min-width).
- Thông báo/pha xuất hiện: KHÔNG đẩy các thành phần khác. Chừa một hàng cố định trong luồng bố cục cho thanh thông báo, không dùng overlay/vị trí tuyệt đối đè lên bài, map, người chơi hay nút thao tác.
- Avatar, rank, tên, điểm: không bị che, không tràn khỏi khung. Tên dài phải cắt bằng `…` (ellipsis), không xuống dòng vỡ layout.

## 2. Hiệu năng
- Chỉ cập nhật phần tử THỰC SỰ đổi; không render lại cả bàn chơi khi một dữ liệu thay đổi. Ưu tiên patch DOM theo khoá (diff) thay vì `innerHTML` toàn bộ mỗi lần.
- Không tạo lại DOM hay tải lại ảnh không cần thiết. Cache avatar và huy hiệu rank.
- Kiểm tra timer, event listener, subscription (MQTT/Firebase) bị TRÙNG LẶP — mỗi lần vào lại không được chồng thêm listener. Gỡ listener/`clearInterval`/`clearTimeout` khi rời màn.
- Đồng bộ multiplayer không được gây render liên tục; gộp cập nhật, tránh vẽ lại mỗi gói tin.
- Hạn chế forced reflow / layout thrashing (đọc rồi ghi layout xen kẽ trong vòng lặp). Gom đọc, gom ghi.
- Animation chỉ bằng `transform` và `opacity`. KHÔNG `transition: all`. Không để hiệu ứng làm gián đoạn logic trận đấu.
- Không đánh đổi độ chính xác trạng thái game để lấy hiệu năng. Trạng thái S vẫn là JSON thuần, đồng bộ đúng.

## 3. Responsive
- Màn chơi chính KHÔNG cuộn dọc/ngang toàn trang ở các cỡ hỗ trợ (điện thoại dọc/ngang, máy tính bảng, PC). Tận dụng hết chỗ trống.
- Tự thích ứng số người chơi (ít nhất → đông nhất) và trường hợp nhiều lá bài/tài nguyên nhất.
- Bỏ nút thừa, thông tin trùng, lớp khung không cần. Không dùng `overflow:hidden` để CHE lỗi (chỉ dùng khi thật sự đúng mục đích).
- Không làm chữ/lá bài nhỏ tới mức khó đọc.
- Dùng `100dvh` + `env(safe-area-inset-*)` cho trình duyệt điện thoại. Bàn phím khi chat không được làm vỡ bố cục.

## 3A. Desktop chưa toàn màn hình là tiêu chuẩn (BẮT BUỘC cho TẤT CẢ game)

Lỗi tái diễn: khi cửa sổ trình duyệt bình thường, bài đè lên bài khác và che mất thanh thông báo; bật fullscreen thì hết lỗi. Fullscreen chạy đẹp KHÔNG có nghĩa đã sửa xong. Mọi game, kể cả màn chọn chế độ, tạo phòng, ghép đấu, lobby, đang chơi, xem trận và tổng kết, phải tự thích ứng với chiều rộng VÀ chiều cao khả dụng.

- Lấy kích thước viewport CSS thật (và khung chứa thực tế); không lấy screen.width/screen.height làm diện tích bàn chơi, không mặc định fullscreen. Rà soát 100vh/100dvh, innerHeight, visualViewport, height/min-height cứng, offset tuyệt đối, phần trừ header/footer; không trừ thanh trình duyệt hai lần.
- Phân vùng bằng Grid/Flex trong luồng bố cục: header, thanh thông báo, bàn chơi/map/bài đã đánh, bài cá nhân, người chơi, nút thao tác. Dành hàng riêng, kích thước ổn định cho thông báo và hành động; dùng minmax(0,1fr), min-width:0, min-height:0 ở đúng vị trí. Bài/animation/nhãn kết quả không được che thông báo, cả trong lúc di chuyển.
- Responsive theo chiều cao kể cả khi desktop rất rộng. Giảm khoảng trống, padding, chi tiết phụ trước; không thu chữ tới mức khó đọc, ép fullscreen, tăng z-index hoặc dùng overflow:hidden để che lỗi. Khi nội dung quá dài, cuộn nội bộ vùng chi tiết phù hợp, giữ tất cả hành động quan trọng truy cập được.
- Tự thích ứng khi resize, zoom, fullscreenchange, xoay màn hình; ưu tiên CSS, gom đo kích thước qua requestAnimationFrame/ResizeObserver nếu cần, chỉ cập nhật khi kích thước thật sự đổi; không tái tạo toàn bảng, mất focus hoặc reset trận.
- Kiểm thử bằng trình duyệt ở cửa sổ bình thường có thanh tab/địa chỉ, cửa sổ tối đa hóa chưa fullscreen, fullscreen, và bật/tắt fullscreen nhiều lần ngay trong trận. Kiểm thử kéo thay đổi kích thước cửa sổ. Nếu công cụ chỉ mô phỏng viewport, ghi rõ EMULATION, không coi là kiểm thử fullscreen thực tế.
- Ma trận viewport CSS bắt buộc: 1280×500, 1280×560, 1366×600, 1366×650, 1366×700, 1366×768, 1920×1080; thêm điện thoại dọc/ngang và zoom trình duyệt 80%, 100%, 125% khi hỗ trợ. Ghi kích thước viewport thật thay vì chỉ độ phân giải monitor.
- Kiểm tra cùng một trạng thái khó nhất ở cả hai chế độ: số người tối đa, nhiều lá/tài nguyên, thông báo đang hiện, nhãn bộ bài, chuyển lượt, animation đang chạy. Dùng getBoundingClientRect để phát hiện giao nhau ngoài ý muốn, kiểm tra phần tử bị cắt/ẩn, scrollWidth/clientWidth, scrollHeight/clientHeight và elementFromPoint để xác minh thao tác không bị chặn. Script overlap SẠCH chưa đủ nếu thanh thông báo biến mất hoặc bài/nút không đọc/ấn được.
- Chụp ảnh đối chiếu cửa sổ bình thường và fullscreen. Nếu môi trường không kiểm thử được trường hợp bắt buộc, ghi CHƯA KIỂM THỬ, không báo PASS hoặc hoàn thành chỉ vì fullscreen không lỗi.
- Sửa shared component/CSS thì chạy kiểm thử hồi quy cửa sổ chiều cao thấp cho TẤT CẢ game chịu ảnh hưởng; lập danh sách game, viewport, kết quả, lỗi còn lại. Coi các lỗi che khuất, tràn, mất thông báo và nút không bấm được là lỗi ngăn phát hành.

## 4. Checklist kiểm thử BẮT BUỘC trước khi báo xong
Phân biệt rõ: ĐỌC MÃ không phải kiểm thử. Phải CHẠY THẬT và xem kết quả.

Cách chạy (theo dự án này):
```
cd <repo> && python3 -m http.server 8790   # server thử
# Playwright + Chrome (/usr/bin/google-chrome), chặn **/firebasejs/**, localStorage 'pbg-skip'='1',
# thay mqtt.min.js bằng MQTT giả (BroadcastChannel) để chơi offline tự động.
```
Trước khi báo xong, kiểm tra và tự trả lời được từng mục:
- [ ] Không có lỗi JavaScript (bắt `pageerror`, đọc console).
- [ ] Giao diện không giật, không nhảy bố cục khi chuyển lượt / đổi điểm / rút bài.
- [ ] Các nút bấm có phản hồi (click/tap chạy đúng).
- [ ] Bộ thử `tests/` đạt trên WebKit, Chromium, Firefox (đăng nhập, chạm, lớp che, vào ra game, cập nhật bản mới).
- [ ] Mọi bảng / màn chờ / màn nhắc xoay ngang mới thêm đều có nút thoát; không lớp trong suốt nào phủ màn hình.
- [ ] Điện thoại DỌC, điện thoại NGANG và máy tính — chụp ảnh cả ba (`page.screenshot`), KHÔNG cuộn toàn trang.
- [ ] Desktop cửa sổ bình thường chiều cao thấp, cửa sổ tối đa hóa và fullscreen đều đạt; bật/tắt fullscreen và resize không che bài/nút/thông báo (mục 3A).
- [ ] Số người chơi TỐI THIỂU và TỐI ĐA đều vừa, không tràn, không đè. Chạy `check_overlap.py` (mục 6) → phải "SẠCH".
- [ ] Thử ở CHẾ ĐỘ CHƯA TOÀN MÀN HÌNH (cửa sổ thấp): chiều cao 500/600/650/700/768 — cả bàn + bài + nút phải VỪA khung, không cuộn oan, không đè, thông báo không bị che (mục 7).
- [ ] Chuyển lượt, cập nhật điểm/tài nguyên hiển thị đúng.
- [ ] Chơi với máy và (nếu đổi phần liên quan) multiplayer đều chạy.
- [ ] Quan sát màn hình khi KHÔNG có hành động ~60s (hoặc mô phỏng tick) — phải đứng yên.
- [ ] Hồi quy: chức năng cũ vẫn chạy; luật chơi không đổi ngoài ý muốn.
- [ ] Nếu sửa component dùng chung (`core/*.js`): kiểm thử hồi quy TẤT CẢ game chịu ảnh hưởng bằng ma trận ở mục 3A; phân biệt kiểm thử thật và mô phỏng, ghi rõ trường hợp chưa thử.
- [ ] Đo nặng: với dữ liệu lớn (số xu/điểm lớn, tên dài, nhiều người) không vỡ layout.

Chụp ảnh thật là bắt buộc (chủ web yêu cầu: "làm gì cũng phải có ảnh"). Gửi ảnh PC + điện thoại sau khi sửa.

## 5. Khi đổi màu / nút / avatar / rank
- Chỉ đổi đúng thứ được yêu cầu. GIỮ NGUYÊN màu nút và kiểu dáng đang có nếu không được yêu cầu đổi (chủ web đã dặn: "các nút bấm, màu đang đẹp đừng đổi đi hết").
- Giữ nguyên bộ avatar động vật và huy hiệu rank hiện có.
- Màu rank theo bậc nhưng phải đủ tương phản; không dùng chữ vàng nhạt trên nền trắng.
- Tiền hiển thị có dấu phân cách hàng nghìn (1.479), không viết tắt k/M, không tràn.

## 5A. Không bao giờ tự thêm máy (Phi, 29/12/2026) — BẮT BUỘC mọi game
- Máy chỉ vào ván khi người chơi tự chọn: chủ phòng bấm "Thêm máy", hoặc tự chọn số máy ở "Chơi với máy". Không code nào được tự thêm, tự bù hay tự giữ máy.
- Cấm: bù máy cho đủ số ghế ván trước khi bấm "Ván mới"; bù cho đủ `minPlayers`; bù cho người chưa bấm Sẵn sàng; mang máy chơi thay người bị mời ra sang ván sau; giữ máy chủ phòng đã bớt.
- Thiếu người theo luật thì chỉ báo "Cần thêm N người hoặc máy". `minPlayers` đúng luật gốc, không đặt cao để ép máy.
- Kiểm tra: số ghế lúc bắt đầu = người thật trong phòng + đúng số máy đang hiện ở phòng chờ. Bài `tests-game/e2e/van-moi-khong-bu-may.spec.mjs` phải đạt; sửa phòng chờ, Ván mới, ghép phòng, hẹn giờ, phòng AI hay thêm game mới thì thêm bài thử tương tự.

## 6. Không chồng lớp (overlap) — BẮT BUỘC
Không phần tử nào được ĐÈ lên phần tử khác ngoài ý muốn, trên cả điện thoại dọc/ngang lẫn máy tính, với MỌI số người chơi (tối thiểu đến tối đa).
- Thanh trên (header): Home bên trái · tên trò ở GIỮA bằng flex (KHÔNG căn giữa bằng `position:absolute` đè lên thành phần khác) · ba chấm bên phải · dãy thứ tự người chơi xuống HÀNG 2 khi hẹp. Cho `.tb-top` được `flex-wrap:wrap`, tên dài cắt bằng `…`.
- Chỉ hiển thị MỘT thanh thứ tự lượt chơi (dùng `#nv-ord` dùng chung). Không vẽ thêm thanh thứ tự riêng của game.
- Thông báo/pha (banner) đặt NGAY DƯỚI header (lấy `.tb-top` `getBoundingClientRect().bottom`), không đè tên trò, không che bàn.
- Bong bóng Messenger cam nổi (`#msr-bub`) ẩn hẳn khi đang chơi (`body.ingame`); chat phòng nằm trong menu ba chấm.
- Nút nổi, chip, badge không chồng lên chữ hay nút khác; chừa khoảng cách, dùng `gap`, không dùng lề âm gây đè.
- Phòng chờ (`.tb-lobby`): nút "Bắt đầu ván" (`.lob-foot`) không được đè ô nhập/sticker của tab Trò chuyện khi cửa sổ thấp. Pane chat phải nối chuỗi flex (`.tb-chatw` → `.tb-lchat` → `.ls` đều `flex:1 1 auto;min-height:0`, pane `overflow:hidden`, `max-height` có chừa chỗ cho nút) để ô nhập luôn nằm TRONG pane, nút nằm DƯỚI. Thử ở cả cửa sổ desktop thấp (vd 1280×560, 1280×500) lẫn điện thoại.

Kiểm thử tự động bằng script kèm theo: `check_overlap.py`.
```
cd <repo> && python3 -m http.server 8790
python3 .claude/skills/1vanbg-stability/check_overlap.py <game_id> <số máy> <rộng> <cao>
# vd: lat-7 ở điện thoại dọc, nhiều mức người chơi:
python3 .claude/skills/1vanbg-stability/check_overlap.py lat-7 4 360 640
python3 .claude/skills/1vanbg-stability/check_overlap.py lat-7 8 360 640
```
Script báo "SẠCH" khi không có chồng lớp THẬT (đã bỏ qua cặp cha-con và chữ bị `overflow:hidden` cắt), không tràn ngang, không cuộn toàn trang, không lỗi JS. Nếu báo "LỖI" kèm cặp "A ✖ B" thì phải sửa rồi chạy lại. Sửa `core/*.js` hoặc CSS dùng chung thì chạy script cho TẤT CẢ game chịu ảnh hưởng, gồm viewport desktop thấp ở mục 3A; kiểm tra thêm bằng ảnh và thao tác thật vì script không thay thế kiểm thử hiển thị/thanh thông báo.

## 7. Responsive theo CHIỀU CAO + chế độ CHƯA toàn màn hình — BẮT BUỘC
Người chơi thường mở ở cửa sổ trình duyệt bình thường (có thanh địa chỉ + thanh tab), nên chiều cao khả dụng THẤP hơn toàn màn hình nhiều. Bố cục phải vừa theo CẢ chiều rộng LẪN chiều cao, không chỉ chiều rộng.
- Dùng `100dvh`/`visualViewport`, KHÔNG dùng `100vh` cứng (sai khi có thanh địa chỉ). Rà `100vh`, `innerHeight`, chiều cao cố định, `min-height` khi tính kích thước bàn.
- Khi chiều cao giảm: tự thu gọn khoảng trống và THU NHỎ bàn chơi để vừa khung. Bàn bầu dục chung (`core/oval.js`) có `fitH()` tự co cả khu chơi (`.ov-stage`) theo chiều cao khả dụng, giữ nguyên bố cục nên không vùng nào đè vùng nào — chạy lại khi resize/đổi toàn màn hình/visualViewport đổi.
- Luôn chừa chỗ riêng cho: thanh thông báo, bài đã đánh (giữa bàn), bài trên tay, nút thao tác. KHÔNG để chúng đè nhau ở BẤT KỲ cỡ nào.
- KHÔNG sửa bằng cách ép người chơi bật toàn màn hình. KHÔNG dùng `z-index`/`overflow:hidden` để che lỗi.
- Khi đổi cỡ cửa sổ hay bật/tắt toàn màn hình, bố cục phải tự cập nhật, không rung giật (co/đặt lại trong cùng một khung rAF).
- Kiểm thử BẮT BUỘC ở các chiều cao thấp: 500, 600, 650, 700, 768 (và cả toàn màn hình để chắc không co oan). Dùng trình duyệt thật có thanh địa chỉ, không chỉ toàn màn hình. Vì bàn oval dùng chung nên sửa xong phải thử nhiều game dùng nó (poker, the-gang, tien-len, phom, mậu binh…).

## 7A. Bộ kiểm thử tự động của game (thư mục `tests-game/`; bộ `tests/` lo đăng nhập và cảm ứng)
| Sửa gì | Phải chạy |
|---|---|
| Bất kỳ thứ gì | `node tests-game/run.mjs fast` (soi mã, cú pháp, luật chơi 40 game, ngân hàng xu, lỗi cũ) |
| Một game | `node tests-game/run.mjs game <id>` |
| `core/`, trang chủ, CSS chung, tài khoản, chat, phòng, sw.js | `node tests-game/run.mjs full` (mọi game, 8 cỡ màn hình, 2 người chơi, hiệu năng, so ảnh trước và sau) |

- Lỗi bố cục cũ nằm trong `tests-game/e2e/layout-baseline.json`: chỉ được bớt đi. Sửa xong lỗi cũ thì chạy `UPDATE_LAYOUT=1 npx playwright test games` rồi `node tools/layout-baseline.mjs` (trong thư mục `tests-game`). Không thêm lỗi mới vào đó để cho qua.
- Giao diện đổi CÓ CHỦ Ý theo yêu cầu: khai tên màn và lý do vào `tests-game/visual-ok.json` với đúng số V. Ảnh trước, sau, chỗ khác nhau nằm ở `tests-game/.out/visual/`, gửi cho chủ web.
- Lỗi biết trước nhưng chưa sửa: `tests-game/known-issues.json`, ghi rõ triệu chứng. Sửa xong thì xoá dòng đó.
- Bộ soi bố cục tự được kiểm tra bằng lỗi giả ở `tests-game/e2e/bo-soi.spec.mjs`. Gặp kiểu che mới mà bộ soi không thấy thì thêm lỗi giả vào đó trước, rồi mới sửa `scan`.
- Thêm game mới: chạy `node tests-game/tools/matrix.mjs`; các bài kiểm thử tự nhận game mới.
- Bộ này là trình duyệt Chrome thật nhưng GIẢ LẬP cỡ màn hình, Firebase và máy chủ tin nhắn. Chưa thay được: iPhone thật (Safari), bật toàn màn hình thật, 4G thật, gọi thoại. Khi báo cáo phải ghi những thứ đó là CHƯA KIỂM THỬ nếu chưa làm.

## 8. Triển khai an toàn
- BẮT BUỘC kèm skill `1vanbg-auth-recovery` cho mọi thay đổi: giữ phiên đăng nhập, chạm được trên iPhone, quay lại web tự phục hồi, không ghi nhầm hồ sơ. Đẩy lên một nhánh trước, đợi GitHub Actions `kiem-thu.yml` (job KẾT LUẬN) xanh rồi mới đẩy `main`.
- Giữ nguyên Firebase Auth/Firestore và MQTT đang chạy. KHÔNG làm mất dữ liệu tài khoản, xu, rank, bạn bè, lịch sử. KHÔNG đổi công thức tính rank/tiền/nhiệm vụ trừ khi được yêu cầu.
- Đổi security rules Firebase thì phải hỏi chủ web trước.
- Sau khi sửa JS/CSS/HTML: tăng `const V` trong `sw.js` (+1) để PWA nhận bản mới. Luôn `git pull --rebase` trước khi commit (có thể có phiên khác sửa cùng lúc).
- Web phát thẳng từ `main`. Chỉ đẩy lên `main` / `gh-pages` khi: đạt `node tests-game/run.mjs full` trên đúng nội dung đó VÀ chủ web đồng ý. `.githooks/pre-push` chặn các trường hợp còn lại; không dùng `--no-verify`, không reset hay ghi đè lịch sử Git.
- Mỗi lần đưa lên: ghi số V và commit của bản ổn định trước đó. Khôi phục: `node tests-game/tools/rollback.mjs <tag hoặc commit>` (xem trước), thêm `--that` để làm thật. Lệnh này tạo commit mới và tăng V, không đụng dữ liệu người chơi.
- KHÔNG báo hoàn thành nếu còn lỗi nghiêm trọng, hoặc nếu chưa chạy checklist ở mục 4.

## 9. Mẫu báo cáo sau mỗi lần sửa
Ngắn gọn, tiếng Việt, đủ các ý: đã sửa gì; file nào; chức năng nào có thể bị ảnh hưởng; đã kiểm thử thật những gì; bài nào đạt, bài nào trượt, bài nào CHƯA thực hiện được; có lỗi mới không; hiệu năng trước và sau; ảnh trước và sau; đủ điều kiện đưa lên web hay chưa, và cách khôi phục.
Không nói đã kiểm thử nếu chỉ đọc mã. Không nói hoàn thành nếu còn lỗi nặng.

Thứ tự ưu tiên khi phải chọn: ĐÚNG LUẬT, ỔN ĐỊNH, MƯỢT MÀ, DỄ CHƠI, ĐẸP.
