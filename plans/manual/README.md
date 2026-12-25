# Thiết kế kiểm thử theo rủi ro

Dùng [istqb-td-tc](../../.agents/skills/istqb-td-tc/SKILL.md) cho logic thiết kế. Chọn QUICK khi yêu cầu nhỏ, rõ và có thể duyệt cùng lúc. FULL RBT phù hợp khi có nhiều quy tắc, phụ thuộc hoặc rủi ro cần thống nhất với người phụ trách.

| Bước | Hướng dẫn | Dùng với AI |
|---|---|---|
| 1 | [Chốt phạm vi và nguồn](01_context_and_roleplay/README.md) | [Prompt 1](01_context_and_roleplay/prompt.txt) |
| 2 | [Phân tích và xác nhận yêu cầu](02_analysis_and_qna/README.md) | [Prompt 2](02_analysis_and_qna/prompt.txt) |
| 3 | [Tách module và đánh giá rủi ro](03_decomposition/README.md) | [Prompt 3](03_decomposition/prompt.txt) |
| 4 | [Lập TD và ma trận truy vết](04_traceability/README.md) | [Prompt 4](04_traceability/prompt.txt) |
| 5 | [Viết TC theo TD đã duyệt](05_rbt_and_tc_generation/README.md) | [Prompt 5](05_rbt_and_tc_generation/prompt.txt) |
| 6 | [Xuất file và kiểm tra liên kết](06_template_mapping/README.md) | [Prompt 6](06_template_mapping/prompt.txt) |

## Hai điểm duyệt của FULL RBT

- Sau bước 2, xác nhận các quy tắc và tách câu hỏi chưa chốt. Có thể tiếp tục phần độc lập đã rõ sau khi review.
- Sau bước 4, duyệt TD, danh sách mục cần phủ, rủi ro và phần loại trừ. Yêu cầu chỉ sinh TD kết thúc tại đây.

Giữ nguyên ID qua các bước. Khi thay đổi phiên bản, phân loại ID giữ, sửa, thêm hoặc đề xuất ngừng dùng. Không xóa lịch sử hoặc tính case cũ là đã chạy trên phiên bản mới.

[Xem ví dụ ngắn](QUICK_START.md) · [Hợp đồng xuất file](../../.agents/skills/istqb-td-tc/references/format.md)
