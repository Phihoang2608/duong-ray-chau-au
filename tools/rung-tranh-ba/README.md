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

## Bản đồ (games/rung-tranh-ba/canh)
- `canh-hoa-tiet.py <thư mục canh/>` vẽ lại ảnh cỏ, đất, lá, sóng.
- `canh-nuong.mjs <thư mục repo>` tính lại địa hình, sông, chỗ đứng của cây và bóng đổ từ phần "bản đồ" trong `index.html`, ghi ra `canh-2.bin` và `/tmp/mask.raw` (RGB 1216×992). Đổi mặt nạ sang ảnh bằng Pillow: `Image.frombytes('RGB',(1216,992),...).save('canh/dat-mask-2.webp',quality=86)`. Chạy lại mỗi khi đổi cỡ khu, đường, sông hay chỗ lâu đài.
- Các tệp `canh.bin`, `dat-mask.webp` là bản cũ, giữ tạm cho máy còn trang cũ trong bộ nhớ, bản sau xoá được.

Đổi ảnh trong `canh/` hoặc `img/` thì đặt tên mới, vì máy người chơi giữ ảnh cũ theo tên.
