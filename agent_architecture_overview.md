# Các thành phần của QE Testing Kit

## Phần dùng chung

[Quy tắc QA](docs/qe/QA_AUTOMATION.md) áp dụng cho review, thiết kế, automation và chẩn đoán lỗi. [Quy trình ISTQB](.agents/skills/istqb-td-tc/SKILL.md) là nơi duy nhất định nghĩa cách phân tích, chọn kỹ thuật và truy vết. Các file cùng tên dưới `.claude/skills/`, `.agent/skills/` và `playwright-agent-cli/.claude/skills/` đưa agent về quy trình đó.

Một kế hoạch gồm yêu cầu có nguồn, TD có điều kiện và rủi ro, các item có expected, TC trỏ đến item. [Bộ xuất file](.agents/skills/istqb-td-tc/scripts/export.mjs) kiểm tra ID và tạo bản CSV cùng RTM. Xem [định dạng trao đổi](.agents/skills/istqb-td-tc/references/format.md).

## Từ thiết kế đến thực thi

| Nhiệm vụ | Điểm vào | Phạm vi |
|---|---|---|
| Làm việc theo từng bước với QA/BA | [Manual](plans/manual/README.md) | Duyệt quy tắc, thiết kế và case |
| Dùng trình duyệt của Antigravity | [Workflows](.agent/workflows/) | Quy trình tại gốc và quy tắc trong `.agent/` |
| Chạy CSV Web Builder qua agent | [Playwright Agent CLI](playwright-agent-cli/README.md) | Parser, runner và báo cáo TOML của CLI |
| Viết test tự động bằng TypeScript | [Automation suite](automation-suite/) | Test, page object và cấu hình Playwright |
| Bảo trì bộ Karate có sẵn | [Hướng dẫn Java](docs/qe/KARATE.md) | Dùng runner và cấu hình của dự án đích |

## Khi thay đổi

- Đổi kỹ thuật hoặc trường TD/TC trong phần dùng chung. Cập nhật ví dụ và kiểm thử đi kèm. Không sao chép toàn bộ hướng dẫn vào từng agent.
- Đổi cách điều khiển trình duyệt trong đúng runner. Quy tắc Web Builder không mặc định áp dụng cho API hay trang khác.
- Giữ kế hoạch và phiên bản nguồn khi chuyển đổi định dạng. File chạy có thể mất thông tin TD, risk hoặc priority. Dùng RTM để liên kết kết quả theo ID.
- Kết quả cũ chỉ mô tả phiên đã chạy. Kiểm tra lại điều kiện, môi trường và phiên bản trước khi tái dùng.
