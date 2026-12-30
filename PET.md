# Hệ thống Pet chung

Một hệ thống duy nhất cho mọi trang. Gộp từ nhánh `pet-vong-quay` (vòng quay, tủ đồ; Mộc đã bỏ theo yêu cầu) và Pet trong Bốn Màu (sói, rồng, sao la).

| File | Việc |
|---|---|
| `core/petdata.js` | Mọi con số: EXP, trần mỗi ngày, cấp, mở khóa, vật phẩm, tỷ lệ vòng quay. Cân bằng lại thì chỉ sửa ở đây |
| `core/pet.js` | Dữ liệu, EXP, quà, tủ đồ, bảng Pet, chỗ đứng |
| `core/pet-hinh.js` | Chỉ vẽ |
| `core/pet-phong.js` | Phòng Pet: cảnh phòng, khay cho ăn, vuốt ve, giường, hiệu ứng. Chỉ tải khi bấm "Phòng Pet" |
| `core/wheel.js` | Chỉ phần nhìn của vòng quay |
| `core/pet-games.json` | Danh sách game cho phần gợi ý cũ, không còn dùng từ bản 14 |
| `core/xem-thu.js` | Dữ liệu giả, chỉ chạy trên `*.githack.com` |
| `tests/pet.spec.js` | Bài thử P1 đến P18 |
| `tests/pet-phong.spec.js` | Bài thử phòng Pet PP1 đến PP7 |

## Luật chọn Pet
Lần đầu chọn 1 trong 3 con (sói sấm sét, rồng lửa, sao la). Con đang nuôi đạt cấp `CAP_DOI` (10) mới đổi được, con mới cũng phải đạt cấp 10 mới đổi tiếp. Con cũ giữ nguyên cấp và đồ. Chưa chọn Pet mà chơi xong ván thì EXP được để dành.

## Dữ liệu: `users/{uid}.prog.pet`
Mọi ô chỉ tăng. Số đếm chia theo từng máy rồi cộng lại, chuỗi có mốc giờ đứng đầu thì lấy chuỗi lớn hơn. Gộp hai bản bao nhiêu lần cũng ra một kết quả.
Không dùng `delete`: web lưu bằng `set(merge)` nên khóa đã xóa vẫn còn trên máy chủ. Ghi bằng giao dịch riêng, không đi chung với xu.

`x` EXP theo loài và máy · `ev` dạng tiến hóa · `own` đồ · `fi`/`fo` đồ ăn nhận/dùng · `ti`/`to` vé nhận/dùng · `ci`/`co` EXP chờ nhận/dùng · `fr` ngày đã quay miễn phí · `qt` nhiệm vụ đã đổi vé · `bd` EXP trong ngày · `lv` quà cấp đã nhận · `s` lựa chọn · `h` lịch sử quay · `g` ván đã tính · `mg` máy đã chuyển dữ liệu cũ

## Khôi phục
- Mã trước khi gộp: tag cục bộ `truoc-gop-pet`, commit `61b721ed` cộng nhánh `bon-mau-sang`; nhánh `pet-vong-quay` giữ nguyên.
- Pet nằm trong một ô riêng `prog.pet`. Quay về bản web cũ thì ô này bị bỏ qua, xu, rank, bạn bè không đổi; đưa bản mới lên lại thì Pet hiện đủ như trước.
- Dữ liệu cũ trên máy (`thu-cung:<uid>`) chỉ đọc, không xóa.

## Trang phục và vòng quay (bản 7)
- 35 món, mỗi Pet mặc được 23: mũ 9, đeo cổ 6, áo choàng 4, cánh 4. Danh sách ở `core/petdata.js` (`ITEMS`), ảnh ở `assets/thu-cung/<dạng>-<lop>.webp`, hình nhỏ ở `assets/pet/do-*.webp`.
- Thêm món mới: cần đủ ảnh cho 3 dạng của mỗi loài mặc được, bài thử P15 báo thiếu ảnh nào.
- Vòng quay 10 ô. Ô mũ, đeo cổ, áo, cánh cho một món ngẫu nhiên hợp Pet đang nuôi, ưu tiên món chưa có; đủ hết thì đổi thành xu.
- Bản 8: đồ được vẽ mặc thẳng lên từng dạng Pet rồi mới tách lớp, nên ôm đúng đầu, cổ, lưng. Ảnh dùng khung rộng hơn thân (thêm 30% trái, 10% phải, 12% trên, 7% dưới). File `-x` là lớp xóa phần sừng cũ dưới mũ (danh sách `XOA` trong `core/pet-hinh.js`).

## Phòng Pet và biểu cảm (bản 15, V=573)
- Nút "Phòng Pet" ở trang chủ mở phòng. Trong phòng có đúng ba nút Tủ đồ, Nhiệm vụ và Thông tin. Trong ván thì không mở phòng, menu ba chấm mở bảng Pet có ba mục đó.
- Tắt phòng: `PHONG: false` trong `core/petdata.js`, nút ở trang chủ trở lại mở bảng cũ.
- Cho ăn ngay trong phòng: chạm món đang có là ăn, món chưa có thì chạm hai lần để mua bằng xu ảo. Trần 5 món một ngày giữ nguyên. Mỗi ngày nhận một bánh quy miễn phí.
- Ô dữ liệu mới, vẫn chỉ tăng: `gp` ngày gần nhất chơi với Pet · `vv` số lần vuốt được tính trong ngày · `bq` ngày đã nhận bánh miễn phí.
- 12 vẻ mặt có hiệu ứng riêng: vui, thích, ăn, đói, buồn ngủ, ngủ, ăn mừng, buồn, lên cấp, dỗi, mê tít, giật mình (bảng `BC` trong `core/pet-hinh.js`). Mắt là ảnh chồng `assets/thu-cung/<dạng>-m-<kiểu mắt>.webp`, đủ 9 dạng x 7 kiểu.
- Tâm trạng nền (`tamTrang` trong `core/pet.js`): vắng 3 ngày thì dỗi, chưa ăn thì đói, 22 giờ đến 5 giờ thì buồn ngủ. Để yên trong phòng 42 giây thì buồn ngủ, 80 giây thì ngủ. Pet không bao giờ ốm, chết hay tụt cấp.
- Chế độ nhẹ: mắt vẫn đổi, hiệu ứng đứng yên. Máy không có WebGL2 thì dùng ảnh tĩnh, mắt vẫn đổi.
- Menu Pet gọn theo yêu cầu 27/12: bỏ gợi ý trò chơi, hướng dẫn chơi, phần thưởng khỏi bảng Pet. Phi muốn giữ Nhiệm vụ: một mục gồm hôm nay và tuần này, cùng dữ liệu với nút Nhiệm vụ của trang chủ, nhận ở đâu cũng được và vé quay tự cộng (`doiVe`). Vòng quay chỉ còn nút Quay trên thẻ Pet, quà lên cấp nằm trong Thông tin.
