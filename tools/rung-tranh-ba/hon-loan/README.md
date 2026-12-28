# Cảnh Hỗn loạn của Chim

Người chơi không tải các tệp này. Hình gốc của Phi: `hon-loan-chim-2-gemini.png` (1254 x 1254, nền xanh lá, dải băng để trống).

Chép hình gốc vào một thư mục trống rồi chạy trong đó, lần lượt (`pip install opencv-python-headless numpy pillow`):

1. `1-tach-nen.py`: tách nền xanh, khử ánh xanh ở rìa.
2. `2-chia-lop.py`: chia hình thành 16 lớp theo đường vẽ tay, ảnh tự quyết định đường biên.
3. `3-to-phan-khuat.py`: tô phần bị che để lớp nào dời đi cũng không hở, tách vương miện, lông vũ, mảnh gỗ.
4. `4-goi.py .72 1180 84`: ghép vào `hon-loan-manh.webp` và in bảng tọa độ, dán vào `const M` trong `games/rung-tranh-ba/do-choi/hon-loan.js`.

Tiếng: `tieng.py <thư mục tiếng gốc> <thư mục ra>`. Đổi mốc rơi vương miện trong `hon-loan.js` (MIEN) thì đổi mốc trong `tieng.py` cho khớp.
