# Máy chủ 1 Ván Board Game (Cloudflare Worker)
- `src/index.js`: trạm chuyển tin kiểu MQTT qua WebSocket, mỗi phòng là một Durable Object (ngủ đông khi rảnh).
- Tự deploy khi đẩy code trong thư mục `server/` lên nhánh main (GitHub Actions, cần 2 secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
- Chạy thử trên máy: `npx wrangler dev` rồi mở web với `window.PBG_SERVER_WS='ws://127.0.0.1:8787/ws'`.
- Bật cho web thật: điền địa chỉ `wss://1van-server.<tên>.workers.dev/ws` vào `core/wsmqtt.js`.
