# Đồ nghề của Rừng Tranh Bá

Chỉ cần khi đổi mô hình nhân vật hoặc đổi bản đồ. Người chơi không tải các tệp này.

## Nhân vật (games/rung-tranh-ba/glb)
Tệp `.txt` là mô hình gốc của Phi, tệp `.glb` là bản nhẹ mà game dùng. Đổi mô hình thì thay tệp `.txt` rồi chạy:

    cd tools/rung-tranh-ba && npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp three
    pip install xatlas scipy numpy pillow
    G=../../games/rung-tranh-ba/glb/; T=/tmp/quan/
    node quan-1-giam-mat.mjs $G $T 7000 2200
    for k in cat bird; do python3 quan-2-nuong-mau.py $T$k 1024; done
    for k in fox tok vag; do python3 quan-2-nuong-mau.py $T$k 768; done
    node quan-3-dong-goi.mjs $G $T $G

## Bản đồ và công trình kiểu đồ chơi (games/rung-tranh-ba/do-choi)
Dựng bằng Blender (`pip install bpy numpy pillow`), nguồn nằm ở `tools/rung-tranh-ba/do-choi`:
- `bo_cuc.py`: vị trí 12 khu, 18 đường, sông, rừng, góc pháo đài. Số liệu này phải khớp `do-choi/ban.js`.
- `ban_do.py`: dựng ảnh nền và bản đồ dòng nước. `vat.py`, `manh.py`: dựng riêng từng công trình có bóng, nền trong suốt.
- `mat_sym.py`: chân dung chuột trên huy hiệu Cảm tình. `goi.py`: thêm viền trắng quanh công trình rồi nén thành webp. Đổi ảnh thì đặt số mới sau tên (`nen-2.webp`), vì máy người chơi giữ ảnh cũ theo tên.

## Bản đồ cũ (games/rung-tranh-ba/canh)
Không còn dùng, giữ tạm cho máy còn trang cũ trong bộ nhớ, bản sau xoá được. `canh-hoa-tiet.py`, `canh-nuong.mjs` thuộc bản đồ cũ này.
