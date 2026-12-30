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

## Bản đồ và công trình (games/rung-tranh-ba/do-choi)
Dựng bằng Blender (`pip install bpy numpy pillow scipy`), nguồn nằm ở `tools/rung-tranh-ba/do-choi`:
- `bo_cuc.py`: vị trí 12 khu, 18 đường, sông, rừng, góc pháo đài. Số liệu này phải khớp `do-choi/ban.js`.
- `chat.py` chất liệu gỗ, đá, vải; `khoi.py` khối cơ bản, máy quay, nắng; `cay.py` cây, cỏ.
- `vat.py`: công trình của các phe, pháo đài, huy hiệu Cảm tình. Quy tắc: 1 công trình = 1 ô xây, nền đá khít đúng khung ô (3,5 x 2,9), nhà cao gần bằng quân. `o.py`: khung ô xây còn trống.
- Trong bàn chỉ để vài cụm cây thấp trên thảm cỏ, rừng dày ở rìa (mục "cây" trong `ban_do.py`).
- `ban_do.py` dựng ảnh nền và bản đồ dòng nước, `manh.py` dựng riêng từng món nền trong suốt, `goi.py` nén thành webp.

Chạy: `python3 ban_do.py nen 4096 2533 9 nen.png`, `python3 ban_do.py nuoc 1400 866 1 nuoc.png` (thu về 1024 x 633), `python3 manh.py 72 32 ra`, rồi `python3 goi.py <do-choi/> <thư mục có nen.png và ra/> <số bản> 72`.
Bản đồ mùa đông: `python3 mua-dong.py <do-choi/> nen-dong.png` đổi `nen-7.webp` sang cảnh tuyết, giữ nguyên chỗ mọi khu, đường, cầu. Đổi nền thường thì chạy lại để hai mùa khớp nhau.
Đổi ảnh thì đặt số mới sau tên (`nen-7.webp`), vì máy người chơi giữ ảnh cũ theo tên.

## Bản đồ cũ (games/rung-tranh-ba/canh)
Không còn dùng, giữ tạm cho máy còn trang cũ trong bộ nhớ, bản sau xoá được. `canh-hoa-tiet.py`, `canh-nuong.mjs` thuộc bản đồ cũ này.
