---
description: Quy trình mở subagent browser và thực hiện các test case trong file được chỉ định
---

# 🚀 Thực thi Test Case bằng Browser Subagent

Workflow này hướng dẫn Agent cách sử dụng **Browser Subagent** để thực thi trực tiếp các test case từ một file cụ thể được người dùng cung cấp.

## 🛠 Hướng dẫn thực thi (Dành cho Agent)

Khi người dùng gọi workflow này và cung cấp một file chứa test case (ví dụ: file markdown, csv), bạn (Agent) cần thực hiện các bước sau:

### Bước 1: Phân tích file Test Case
1. Sử dụng công cụ đọc file (ví dụ: `view_file`) để đọc nội dung file `@tên_file` được người dùng đính kèm.
2. Trích xuất danh sách các test case cần chạy, bao gồm:
   - Các bước (steps) chi tiết.
   - Dữ liệu đầu vào (test data) nếu có.
   - Kết quả mong muốn (expected results) để đối chiếu.

### Bước 2: Khởi chạy Browser Subagent
Sử dụng công cụ `browser_subagent` để bắt đầu quá trình thực thi trên trình duyệt.
- `TaskName`: Đặt tên rõ ràng (VD: "Executing test cases from [tên file]").
- `Task`: Cung cấp prompt chi tiết cho subagent. Hãy đưa cho subagent danh sách các test case đã trích xuất, yêu cầu subagent truy cập vào hệ thống, thực hiện từng bước, kiểm tra các kết quả mong muốn và cuối cùng trả về một báo cáo chi tiết về trạng thái (PASS/FAIL) của từng test case.

### Bước 3: Đánh giá và Lưu Báo cáo
Sau khi `browser_subagent` trả về kết quả:
- Xem xét lại toàn bộ quá trình chạy và lỗi (nếu có).
- **BẮT BUỘC:** Tạo file báo cáo kết quả thực thi dưới định dạng `.toml` và lưu vào thư mục `test_reports/` bằng công cụ tạo file.
  - Định dạng tên file: `test_reports/execution_report_<tên_module>_<YYYYMMDD_HHMMSS>.toml`
  - Cấu trúc file `.toml` cần tuân thủ định dạng mẫu sau:
    ```toml
    [metadata]
    test_suite = "Tên Module/Chức năng được test"
    timestamp = "YYYYMMDD_HHMMSS"
    environment = "Môi trường thực thi (VD: prod / dev)"
    executor = "Antigravity Browser Agent"
    total_execution_time = "Thời gian chạy thực tế (VD: 15m 30s)"

    [summary]
    total = Tổng số TC đã chạy
    passed = Số TC Pass
    failed = Số TC Fail
    skipped = Số TC Skip
    pass_rate = "Tỷ lệ pass (VD: 80%)"
    duration = "Tổng thời gian (VD: 15 minutes)"

    [results]
    # Phân loại theo Group hoặc Feature
    TC_ID_001 = "PASS"
    TC_ID_002 = "FAIL" # Ghi chú ngắn gọn lý do fail (VD: Cannot find element)
    TC_ID_003 = "SKIP" # Lý do skip
    ```
- Trả lời lại cho người dùng một báo cáo tóm tắt và cung cấp đường dẫn đến file `.toml` vừa được tạo ra.

---
**💡 Cú pháp kích hoạt khuyến nghị cho User:**
```
/execute_test_with_subagent_browser_only @[đường_dẫn_đến_file_chứa_test_cases]
```
