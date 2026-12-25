---
description: Thiết kế test từ Swagger hoặc OpenAPI, sinh script khi được yêu cầu.
skills:
  - istqb-td-tc
---

Đọc [hướng dẫn istqb-td-tc](../skills/istqb-td-tc/SKILL.md) trước khi xử lý.

Ghi phiên bản hợp đồng, method, path và operationId. Lập TD theo trường bắt buộc, kiểu, biên, enum, điều kiện liên trường và quyền truy cập đã mô tả. Phân biệt thiếu trường, null, chuỗi rỗng. Đưa quy tắc chưa rõ vào danh sách câu hỏi.

Sinh TC có request giả lập, status và kết quả nghiệp vụ cụ thể. Đối chiếu dữ liệu sau lệnh ghi khi có căn cứ. Tránh đặt SLA, mã lỗi hoặc tác dụng phụ ngoài tài liệu.

Chỉ khi được yêu cầu code, dùng framework và client đã có trong dự án. Đọc hướng dẫn API tương ứng trong docs/qe từ thư mục gốc. Gắn ID case vào script. Không kích hoạt luồng chạy Web Builder cho API.

Ghi kết quả ở thư mục mới do người dùng chọn hoặc trong `test_cases/<module>/<version>/` tính từ thư mục làm việc. Không ghi đè bộ case cũ. Nếu chỉ có chat, trả bảng tương đương.
