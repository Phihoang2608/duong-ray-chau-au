/* Máy chủ chuyển tiếp (TURN) cho gọi thoại / video.
   Cần khi 2 người ở 2 mạng khác nhau (4G, wifi nhà mạng khác, mạng công ty) — nếu không, đã vào phòng nhưng không nghe, không thấy nhau.
   url: link lấy thông tin đăng nhập TURN (ví dụ Metered: https://<tên-app>.metered.live/api/v1/turn/credentials?apiKey=<khóa>)
   servers: hoặc ghi sẵn danh sách iceServers. */
window.PBG_TURN = window.PBG_TURN || { url: '', servers: [] };
