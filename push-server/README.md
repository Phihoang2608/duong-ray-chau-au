# Máy chủ thông báo 1 Ván Board Game (Cloudflare Worker `1van-push`)
- Tách riêng khỏi `server/` để bật thông báo mà không đụng tới phòng chơi hay ngân hàng xu.
- `src/index.js`: lưu đăng ký, soạn và gửi thông báo, luật nhắc hằng ngày (hàm `remind`). `src/wp.js`: mã hoá Web Push.
- Tự deploy khi đẩy thay đổi trong `push-server/` lên main (cần 2 secret GitHub `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; chưa có thì bỏ qua).
- Khoá VAPID tự sinh lần đầu và nằm trong bộ nhớ của Worker, không có khoá bí mật nào trong repo.
- Web (`core/push.js`) hỏi `/push/key`; máy chủ chưa chạy thì web tự ẩn hết phần thông báo.
- Tin về trò chơi: mỗi lượt cron đọc `tin-tuc.json` ở gốc web, đẩy tin có `"push": 1` đăng chưa quá 48 giờ. Mỗi người tối đa 1 tin/ngày, 3 tin/7 ngày, 9h–21h, tính chung vào hạn 2 lời nhắc/ngày; tắt riêng được ở mục "Game mới và cập nhật".
- Thêm secret xong máy chủ KHÔNG tự bật: vào Actions → Deploy may chu thong bao → Run workflow.
- Chạy thử: `npx wrangler dev --var DEV:1 --test-scheduled`.
