---
description: Sinh Test Design và Test Case theo FULL RBT, xuất TestHub 20 cột và RTM.
skills:
  - rbt_manual_testing
  - istqb-td-tc
  - convert_testcase_format
---

Dùng [FULL RBT](../skills/rbt_manual_testing/SKILL.md) và [kế hoạch sáu bước](../../plans/manual/README.md). Chốt nguồn và câu hỏi ở bước 2. Review TD, rủi ro và các item cần phủ ở bước 4. Giữ nguyên REQ, TD và item ID qua các lần duyệt.

Viết TC từ item đã có expected. Xuất file trung gian 9 cột với ma trận liên kết. Áp dụng [quy tắc chuyển đổi](../skills/convert_testcase_format/SKILL.md) để tạo CSV TestHub 20 cột trong thư mục phiên bản mới. Mặc định để trống case_code, chỉ truyền --keep-id khi hệ thống nhận mã ngoài. Nếu bỏ mã, giữ bảng đối chiếu thứ tự với TC ID.

So sánh lại từng TC với bản trước chuyển đổi. Bàn giao file TestHub, TD, RTM, báo cáo mục thiếu, câu hỏi mở và các trường không mang sang được. Không import tự động.
