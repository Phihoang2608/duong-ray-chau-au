# 1 Ván Board Game: địa chỉ phụ

Repo này phát một bản y hệt web 1 Ván Board Game ở https://phihoang2608.github.io/1van/ để người chơi vào khi tên miền 1vanbgvn.com bị lỗi. Tài khoản, xu, rank, bạn bè và phòng chơi dùng chung với web chính.

Không sửa web ở đây. Sửa ở repo `duong-ray-chau-au` như bình thường: khoảng 15 phút một lần, repo này tự lấy bản mới nhất đã đạt bài thử (job KẾT LUẬN xanh) rồi phát lại.

- `dung.py`: dựng bản phụ. Đổi link ảnh và biểu tượng khỏi 1vanbgvn.com, bảo Google đừng ghi bản phụ, bỏ các phần không dành cho người chơi. Kiểm lại, thiếu gì thì dừng và giữ bản đang chạy.
- `.github/workflows/dong-bo.yml`: lịch tự chạy. Muốn chạy ngay: tab Actions, chọn "Đồng bộ bản phụ", bấm Run workflow.
- `dang-chay.txt`: mã bản đang phát.

Bài thử của bản phụ nằm ở repo chính: `tests/dia-chi-phu.spec.js`.
