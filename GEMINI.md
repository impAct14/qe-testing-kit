# Quy tắc QA dùng với Gemini và Antigravity

Đọc [hướng dẫn chung](docs/qe/QA_AUTOMATION.md). Dùng tiếng Việt. Chọn tài liệu theo việc đang làm, không nạp toàn bộ repo vào ngữ cảnh.

## Phân tích và thiết kế

- Khi nhận yêu cầu, Swagger, màn hình hoặc bộ TC cũ, ghi nguồn và phiên bản. Dùng [istqb-td-tc](.agents/skills/istqb-td-tc/SKILL.md) để tạo TD, TC hoặc rà khoảng trống. Lệnh [generate_td_tc_istqb](.agent/workflows/generate_td_tc_istqb.md) hỗ trợ cả API và UI.
- Khi chỉ có ảnh hoặc thiết kế, giới hạn expected trong phần quan sát được. Ghi câu hỏi mở cho xử lý phía server, quyền, mã lỗi, trạng thái lưu hoặc ngưỡng chưa được quy định.
- Với [FULL RBT](plans/manual/README.md), duyệt quy tắc và TD trước khi viết TC. Xuất CSV kèm RTM. Giữ mã khi cập nhật.
- Dùng [prompt theo nhiệm vụ](prompt_templates/README.md) khi cần chuyển sang môi trường chỉ nhận văn bản.

## Thực thi và debug

1. Phân biệt [workflow Antigravity](.agent/workflows/), [CLI](playwright-agent-cli/CLAUDE.md) và suite Playwright trong [sơ đồ repo](agent_architecture_overview.md). Đọc quy tắc tương ứng trước khi chạy.
2. Với UI, kiểm tra trạng thái ban đầu và DOM thật tại đúng frame. Debug ở headed, viewport 1920×1080 cho Web Builder. Xác minh locator và điều kiện chờ bằng trạng thái quan sát được. Không dùng sleep để che lỗi.
3. Dùng [quy tắc automation](.agent/rules/automation_rules.md), [locator](.agent/rules/locator_strategy.md) và [Playwright](.agent/rules/playwright_rules.md) cho luồng tại gốc. Áp dụng POM với code TypeScript. Khi đối chiếu giao diện, xem [quy tắc Figma](.agent/rules/figma_comparison_rules.md).
4. Tối đa ba lần thử mỗi bước, tính cả lần đầu. Với runner CSV, timeout bước 60 giây ghi SKIP kèm lý do, ba TC SKIP liên tiếp thì dừng. Lỗi assertion ghi FAIL. Không bỏ bước kiểm tra, đổi expected theo actual hay tự thêm retry.
5. Dữ liệu tạo mới cần độc lập, có thể truy vết. Tránh xóa hoặc ghi đè trạng thái có sẵn. Không gửi bí mật, tài khoản hoặc dữ liệu thật vào prompt, log hay báo cáo chia sẻ.

## Bàn giao

Nêu ID, nguồn expected, thay đổi, lệnh đã chạy, kết quả thực tế, bằng chứng đã làm sạch và phần chưa kiểm tra. Tách lỗi test, môi trường, dữ liệu và ứng dụng theo [hướng dẫn phân tích](docs/qe/DEBUGGING.md). Nếu sửa helper chung, chạy lại các case bị ảnh hưởng khi có môi trường. Xóa log debug tạm do mình tạo trước khi bàn giao.
