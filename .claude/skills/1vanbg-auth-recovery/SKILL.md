---
name: 1vanbg-auth-recovery
description: Quy tắc BẮT BUỘC bảo vệ phiên đăng nhập, cảm ứng trên iPhone và khả năng tự phục hồi của web 1 Ván Board Game (repo duong-ray-chau-au). Áp dụng cho MỌI lần sửa repo này, dù chỉ sửa giao diện, một game, CSS hay sw.js, kèm bộ thử tự động trong tests/ phải chạy đạt trước khi phát hành.
---

# 1vanbg-auth-recovery: không ai bị mất đăng nhập, không ai bị kẹt

Dùng cùng skill `1vanbg-stability` (chống giật, chống che, chống tràn, hiệu năng). Skill này không thay thế và không nới lỏng quy tắc nào ở đó. Chủ web là Phi, không cần Phi nhắc lại.

## Lỗi đã từng xảy ra (đừng để lặp lại)
- Trên iPhone, kho IndexedDB có lúc TREO: gọi mở mà không trả lời, không báo lỗi (firebase-js-sdk #10540). `onAuthStateChanged` không bao giờ chạy, màn "Đang kiểm tra đăng nhập" đứng mãi.
- App mở từ màn hình chính iPhone không có chữ "Safari" trong tên trình duyệt nên bị nhận nhầm là Messenger, mất nút Google.
- Hết 12 giây web tự mở khóa dù chưa đăng nhập.
- `beat()` và `save()` chạy khi hồ sơ chưa tải xong: ghi tên trống, số 0, hoặc ghi số của tài khoản A vào tài khoản B.
- Tab mở từ trước ghi đè tiến độ của tab mới.
- Bảng `modal(tiêu đề, nội dung, [])` không có nút nào: che cả màn hình, không đóng được.
- Ảnh và tên game là `div`/`h3` thường, sự kiện gắn ở `document`: WebKit chỉ báo touchstart/touchend, KHÔNG tạo `click`, chạm vào không có gì xảy ra. Thấy trên WebKit mô phỏng, đã đổi sang nút và liên kết thật.
- Màn báo lỗi "máy không hỗ trợ 3D" không có lối về.
- Đăng nhập xong web bấm hộ một cái nút đã bị vẽ lại (không còn trên trang) nên không vào game.

## Quy tắc đăng nhập (core/account.js)
1. Ba trạng thái khác nhau: đang chờ (`!P.authKnown`), chưa đăng nhập (`P.authKnown && !P.user`), đã đăng nhập (`P.user`). Không bao giờ coi "đang chờ" là "đã đăng xuất".
2. Hết giờ thì hiện đường thoát, KHÔNG tự mở khóa: 3 giây báo đang kết nối; 12 giây, mất mạng hoặc Firebase lỗi thì có Thử lại + Về trang chủ.
3. iPhone/iPad cất phiên ở localStorage (đúng kho LOCAL chính thức của Firebase) nhờ `authStore()`/`idbOff()`. Đừng gỡ `idbOff()`: chỉ đổi thứ tự kho lưu là chưa đủ, vì SDK còn đọc một kho IndexedDB khác trước mỗi lần gọi mạng, kho đó treo thì bấm đăng nhập cũng treo.
4. Không `localStorage.clear()`, không xóa IndexedDB, không đụng khóa `firebase:*`. Dọn bộ nhớ chỉ được xóa `msr-c:*` và `pbg-sn:*`.
5. Không lưu mật khẩu. Không dùng `pbg-uid`/`pbg-id` thay cho đăng nhập; chúng chỉ để đặt tên kênh.
6. Google: gọi `signInWithPopup` NGAY trong cú chạm, không `await` gì trước đó. Không dùng `signInWithRedirect` khi authDomain khác tên miền web.
7. Mọi nút gửi đi (đăng nhập, đăng ký, quên mật khẩu) đi qua `run()`: có hạn chờ 25 giây, luôn trả lại nút.
8. Nhận trình duyệt trong Messenger/Zalo phải loại trừ app màn hình chính (`HOMEAPP`).

## Quy tắc dữ liệu người chơi
1. Mọi chỗ ghi `users/{uid}` phải qua `P.own()` (hồ sơ của đúng tài khoản đã đọc xong từ máy chủ). Ngoại lệ duy nhất: `FieldValue.increment`.
2. Chỉ tạo hồ sơ mới trong giao dịch (`runTransaction`), chỉ điền chỗ đang trống.
3. Không ghi `null` hay giá trị mặc định đè lên tên, avatar, xu, rank, XP, vật phẩm.
4. Kết quả đọc về trễ phải kiểm lại `P.user.uid` trước khi dùng. Đổi sang tài khoản khác thì tải lại trang.
5. `prog.save()` gộp 3 phía khi tab khác vừa lưu. Thêm trường số đếm mới vào `prog` thì cân nhắc thêm vào danh sách `ADD`.

## Quy tắc chạm
1. Thứ bấm được phải là `<button>` hoặc `<a href>` thật, có `touch-action:manipulation`. KHÔNG gắn `data-…` lên `div`/`span`/`h3` rồi bắt `click` ở `document` hay `body`. Không dựa vào hover; hiệu ứng `:hover` đặt trong `@media (hover:hover) and (pointer:fine)`.
2. Lớp phủ đóng rồi phải `display:none` hoặc gỡ khỏi trang; không để lớp trong suốt phủ màn hình. Không chữa bằng cách tăng z-index.
3. Mọi bảng, màn chờ, màn nhắc xoay ngang đều phải có ít nhất một nút thoát chạy được.
4. Cờ `busy/waiting/locked` phải có hạn hoặc nằm trong `finally`.
5. Không vẽ lại bàn chơi khi không có gì đổi (vẽ lại đúng lúc đang chạm là mất cú chạm).
6. Việc làm sau khi đăng nhập: nhớ ĐÍCH ĐẾN (mã game, link), không nhớ phần tử DOM.
7. Trang sắp tự tải lại hoặc chuyển đi thì phải giữ màn chờ tới lúc trang mới lên. Không mở khóa rồi mới tải lại: máy chậm thì người chơi chạm vào trang sắp bị thay và mất cú chạm (bài 11b, 11c).

## Quy tắc quay lại web
`wake()` trong account.js, room.js: chạy khi `visibilitychange`, `pageshow`, `online`. Chỉ kiểm tra và nối lại phần bị đứt. Không tải lại trang theo focus, không thêm listener/timer/kết nối mỗi lần quay lại, rời phòng phải gỡ hết listener. Ván đang chơi giữ nguyên.

## Service worker
Tăng `V` mỗi lần phát hành. Không cache địa chỉ ngoài tên miền. Không tự tải lại khi có bản mới, chỉ báo. Mất mạng ở trang chưa lưu thì trả trang báo mất mạng, không trả trang chủ. File mới phải chạy được cùng file cũ còn trong bộ nhớ đệm (kiểm tra hàm có tồn tại trước khi gọi).

## Thử tự động (bắt buộc)
```
cd tests && npm ci && npx playwright install webkit chromium firefox
WEB_CU=<thư mục git worktree của e841bbe7> npm test                          # tất cả
npx playwright test --project=iphone ios-touch.spec.js                        # một phần (khi emulator đang chạy)
WEB_CU=... npm run chung-minh                                                 # các bài @loi-cu PHẢI hỏng trên bản cũ
```
Máy không cài được trình duyệt thì đẩy lên một nhánh: GitHub Actions `kiem-thu.yml` tự chạy, xem job KẾT LUẬN.

- `auth-persistence`: đóng mở lại, đổi tài khoản, kho treo, nhiều tab, không ghi đè hồ sơ
- `auth-recovery`: thư viện/mạng/Google hỏng, sai mật khẩu, bấm dồn, app màn hình chính, xoay ngang
- `ios-touch`, `overlay-blocking`: chạm thật, lớp vô hình, TẤT CẢ game trong thư mục `games/`
- `game-navigation`: 30 lần vào ra, nút Quay lại, link mời
- `session-resume`: khóa màn hình, đổi mạng, trùng kết nối
- `pwa-update`: lên bản mới, bộ nhớ đệm, mất mạng

Luật thử: chạm bằng `touchscreen.tap` sau khi kiểm `elementFromPoint`, không `element.click()`. Chỉ dùng tài khoản giả trên Firebase Emulator. Sửa lỗi nào thì thêm bài thử cho lỗi đó, gắn `@loi-cu` nếu bản cũ có lỗi. KHÔNG sửa, bỏ qua hay nới bài thử chỉ để nó đạt.

## Trước khi phát hành
- Job KẾT LUẬN phải xanh trên đúng commit sắp đưa lên. Còn lỗi P0 thì không phát hành: không đăng nhập được, mất phiên, không chạm được, kẹt màn chờ, không thoát được game, mất hoặc nhầm dữ liệu, đăng nhập xong không vào được game.
- WebKit của Playwright là GIẢ LẬP. iPhone thật, Messenger/Facebook/Zalo thật, khóa màn hình thật, đổi Wi-Fi sang 4G thật phải ghi NOT TESTED nếu chưa có người thử.
