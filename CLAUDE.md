# QE Testing Kit

@docs/qe/QA_AUTOMATION.md

Giao tiếp và bàn giao bằng tiếng Việt. Xác định mục tiêu trước khi chọn tài liệu. Không tự sửa ứng dụng hay chạy test trên môi trường thật khi chỉ được giao phân tích.

## Phân tích, TD và TC

Dùng [istqb-td-tc](.agents/skills/istqb-td-tc/SKILL.md) cho yêu cầu mới, viết TC từ TD, review và cập nhật test cũ. Với FULL RBT theo [kế hoạch manual](plans/manual/README.md), duyệt sau phân tích và sau TD. Giữ ID gốc, ghi câu hỏi mở và báo mức liên kết riêng với kết quả chạy.

## Chọn nơi làm việc

- Antigravity tại gốc dùng [workflows](.agent/workflows/), [skills](.agent/skills/) và [rules](.agent/rules/). Giữ quy trình độc lập với câu lệnh của runner khác.
- Playwright Agent CLI chạy trong [thư mục riêng](playwright-agent-cli/README.md). Đọc [quy tắc CLI](playwright-agent-cli/CLAUDE.md) trước khi thao tác. Giữ giới hạn thử, phân loại A/B/C, log theo lượt và quy tắc reset của CLI.
- Code Playwright trong [automation-suite](automation-suite/) theo POM. Dùng [quy trình sửa test](docs/qe/WORKFLOW.md) để đối chiếu trước và sau. Karate chỉ áp dụng cho dự án có runner thích hợp.

Đọc [AGENTS.md](AGENTS.md) khi cần quy ước chi tiết. Tài liệu phiên cũ và báo cáo trong repo là bằng chứng lịch sử, cần kiểm tra trạng thái hiện tại trước khi dùng.
