# Máy chủ 1 Ván Board Game (Cloudflare Worker)
- `src/index.js`: trạm chuyển tin kiểu MQTT qua WebSocket, mỗi phòng là một Durable Object (ngủ đông khi rảnh).
- Tự deploy khi đẩy code trong thư mục `server/` lên nhánh main (GitHub Actions, cần 2 secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
- Chạy thử trên máy: `npx wrangler dev` rồi mở web với `window.PBG_SERVER_WS='ws://127.0.0.1:8787/ws'`.
- Web tự bật máy chủ: `core/wsmqtt.js` kiểm tra `https://1van-server.phialeister.workers.dev/health`; chạy được thì từ lần tải trang sau sẽ dùng máy chủ (thêm `?noserver` vào địa chỉ để tắt tạm).
- Quản trị: điền email Google vào `ADMIN_EMAILS` (hoặc mã người chơi vào `ADMIN_UIDS`) trong `wrangler.toml`, trang quản trị ở `/admin/`.
