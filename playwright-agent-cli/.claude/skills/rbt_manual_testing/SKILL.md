---
name: rbt_manual_testing
description: "Điều phối QUICK và FULL RBT. Dùng cho sinh test thủ công, đánh giá rủi ro và đối chiếu yêu cầu với TD, TC."
---

# Chọn cách thiết kế test

Đọc [hướng dẫn thiết kế dùng chung](../../../../.agents/skills/istqb-td-tc/SKILL.md). Với yêu cầu chỉ sinh TD hoặc review TC, chọn trực tiếp chế độ tương ứng. Dùng cùng nguồn expected cho cả hai luồng dưới đây.

## QUICK

Với yêu cầu nhỏ và rõ, làm trong một lượt. Ghi nguồn, lập TD ngắn và viết TC cho các mục đã rõ. Xác định phân lớp hoặc quy tắc quyết định thực tế. Nêu khoảng trống và tách phần cần hỏi. Không ép số lượng case theo mức rủi ro.

## FULL RBT

Dùng khi yêu cầu chồng chéo, rủi ro cao hoặc cần duyệt từng phần. Theo [kế hoạch sáu bước](../../../../plans/manual/README.md) với điểm duyệt sau phân tích và sau thiết kế. Đánh giá khả năng xảy ra cùng tác động. Ưu tiên điều kiện quan trọng, ghi lý do và phạm vi loại trừ. Chỉ tạo TC từ các item có kết quả đã xác định.

## Bàn giao

- Giữ mã gốc và ma trận hai chiều khi chia lô. Kiểm tra các ID trùng, các item chưa có TC, phần nghiệp vụ bị bỏ sót và các case có expected mơ hồ.
- Xuất CSV 9 cột mặc định. Khi cần TestHub, dùng [hướng dẫn định dạng](../../../../plans/manual/06_template_mapping/README.md). Giữ bản gốc trước khi chuyển đổi.
- Trao đổi bằng tiếng Việt, dùng dữ liệu giả lập. Với yêu cầu chạy CSV, chuyển sang hướng dẫn thực thi của công cụ đang dùng.
