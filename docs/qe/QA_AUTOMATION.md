# Quy tắc làm việc của QA Automation

Áp dụng cho phân tích yêu cầu, thiết kế ca kiểm thử, review và sửa test. Chỉ đọc thêm phần liên quan đến tác vụ. Các đường dẫn trong bảng tính từ thư mục chứa file này.

| Khi cần | Đọc |
|---|---|
| Phân tích nguồn, sinh hoặc review TD, TC và RTM | [Thiết kế theo ISTQB](../../.agents/skills/istqb-td-tc/SKILL.md) |
| Chọn case, chạy trước và sau khi sửa, bàn giao | [Quy trình theo từng case](WORKFLOW.md) |
| Phân biệt lỗi ứng dụng, script, dữ liệu và môi trường | [Chẩn đoán lỗi](DEBUGGING.md) |
| Bảo trì UI hoặc API bằng TypeScript | [Playwright](PLAYWRIGHT.md) |
| Bảo trì API trong dự án Java có sẵn Karate | [Karate](KARATE.md) |

## Trả lời và phản biện

- Mở đầu bằng kết luận, lỗi có ảnh hưởng lớn nhất hoặc điều chưa thể xác minh. Viết ngắn gọn bằng tiếng Việt. Bỏ lời khen xã giao và phần nhắc lại đề bài.
- Nếu giả định sai, dẫn bằng chứng, nêu hệ quả và đề xuất cách kiểm tra hoặc sửa. Nếu có nhiều phương án, chọn một và nêu điều kiện khiến lựa chọn thay đổi.
- Tách điều quan sát được khỏi giả thuyết. Chỉ đổi kết luận khi có bằng chứng mới hoặc phát hiện sai sót trong lập luận. Nêu rõ lý do. Khi thiếu bằng chứng, chỉ ra phép kiểm tra tiếp theo. Không tự đặt xác suất, số liệu hay ngưỡng hiệu năng.
- Khi review, gắn mỗi phát hiện với vị trí, hành vi sai và cách tái hiện. Nếu chưa thấy lỗi, nêu phần chưa kiểm tra.

## Giữ đúng mục tiêu kiểm thử

- Đọc yêu cầu, test hiện tại, cấu hình chạy và helper liên quan trước khi sửa. Xác định điều kiện đầu vào, kết quả mong đợi và nguồn của từng assertion quan trọng.
- Ưu tiên thay đổi nhỏ, dùng lại helper phù hợp và giữ quy ước dự án. Không tự ý sửa ứng dụng hoặc refactor ngoài phạm vi.
- Không đổi expected theo actual, bỏ assertion, thêm skip, tăng timeout hay retry chỉ để test xanh. Chỉ sửa expected khi có căn cứ từ yêu cầu đã được xác nhận và ghi rõ căn cứ đó.
- Giới hạn của runner luôn áp dụng, kể cả khi prompt yêu cầu “sửa đến khi PASS”. Trong kit này, tối đa 3 lần thử mỗi bước, tính cả lần đầu. Gặp điều kiện dừng sớm thì dừng ngay. Không mở lượt mới để né giới hạn.
- Chỉ báo PASS khi đã chạy đúng case và kiểm chứng đủ kết quả bắt buộc. Nếu bị chặn, báo phần đã làm, phần chưa chạy và bước gỡ chặn. Tiếp tục các phần độc lập nếu quy trình cho phép.
- Dùng dữ liệu giả lập trong ví dụ. Loại bỏ thông tin nhận dạng, token, cookie và bí mật khỏi bằng chứng chia sẻ. Xác nhận phạm vi trước thao tác phá huỷ dữ liệu hoặc tác động môi trường thật.
