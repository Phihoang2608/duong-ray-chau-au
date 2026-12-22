# Máy chủ thông báo 1 Ván Board Game (Cloudflare Worker `1van-push`)
- Tách riêng khỏi `server/` để bật thông báo mà không đụng tới phòng chơi hay ngân hàng xu.
- `src/index.js`: lưu đăng ký, soạn và gửi thông báo, luật nhắc hằng ngày (hàm `remind`). `src/wp.js`: mã hoá Web Push.
- Tự deploy khi đẩy thay đổi trong `push-server/` lên main (cần 2 secret GitHub `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; chưa có thì bỏ qua).
- Khoá VAPID tự sinh lần đầu và nằm trong bộ nhớ của Worker, không có khoá bí mật nào trong repo.
- Web (`core/push.js`) hỏi `/push/key`; máy chủ chưa chạy thì web tự ẩn hết phần thông báo.
- Chạy thử: `npx wrangler dev --var DEV:1 --test-scheduled`.
