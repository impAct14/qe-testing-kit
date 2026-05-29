---
description: Sinh manual test cases chất lượng cao theo quy trình AI-RBT 6 bước (Risk-Based Testing) từ requirements và định dạng sẵn tương thích TestHub/TestRail.
skills:
  - rbt_manual_testing
  - requirements_analyzer
---

> **BẮT BUỘC (MANDATORY SKILL):** Bạn PHẢI nạp và đọc kỹ nội dung của skill **`rbt_manual_testing`** (tại `.agent/skills/rbt_manual_testing/SKILL.md`) trước khi bắt đầu thực hiện tác vụ này. Sử dụng **Mode FULL RBT** của skill. Ngoài ra, tham khảo thêm skill **`requirements_analyzer`** để hiểu cách phân tích giao diện nếu cần.

# Workflow: Sinh Manual Test Cases theo AI-RBT Framework (TestHub CSV Format)

Workflow này sử dụng **Mode FULL RBT** của skill `rbt_manual_testing` — quy trình **AI-RBT (AI-Driven Risk-Based Testing)** gồm 6 bước tuần tự để sinh manual test cases từ tài liệu yêu cầu và xuất ra định dạng TestHub CSV 20 cột hoàn chỉnh.

## ⚠️ Nguyên tắc thực thi

- **Mode:** FULL RBT (6 bước tuần tự)
- **BẮT BUỘC chạy tuần tự** từng bước, KHÔNG gộp nhiều bước
- **PHẢI dừng lại** chờ user phản hồi tại Bước 2 (Q&A) và Bước 4 (Review Scenarios)
- Nếu user chưa cung cấp requirements, hỏi user cung cấp trước khi bắt đầu
- Tất cả output bằng **Tiếng Việt**
- **BẮT BUỘC:** Tất cả các file test case sinh ra **PHẢI** được lưu dưới định dạng `.csv` theo đúng cấu trúc 20 cột của TestHub vào thư mục `test_cases/`.

## Các bước thực hiện

Thực hiện theo hướng dẫn chi tiết trong skill `rbt_manual_testing` → phần **Mode 2: FULL RBT** kết hợp với định dạng đầu ra ở Bước 6 dưới đây:

### Bước 1: Khởi tạo ngữ cảnh (Context & Role-play)
1. Yêu cầu user cung cấp: tên dự án, mô tả hệ thống, mục tiêu MVP, tài liệu yêu cầu
2. Đọc kỹ tài liệu, xác nhận hiểu bối cảnh
3. **Chờ user xác nhận** → sang Bước 2

### Bước 2: Phân tích yêu cầu (Analysis & QnA)
1. Xác định Happy Path, Alternate Paths, Exception Paths
2. Phát hiện Ambiguities (thiếu sót, mâu thuẫn, chưa rõ ràng)
3. Đặt câu hỏi Q&A có đánh số (Q1, Q2...) cho user/PO/BA, kèm ngữ cảnh + assumption
4. **DỪNG LẠI — Chờ user trả lời câu hỏi** → sang Bước 3

### Bước 3: Phân rã hệ thống (Decomposition)
1. Chia tính năng thành Modules / Sub-modules
2. Mô tả chức năng từng Module + Dependencies giữa chúng

### Bước 4: Đảm bảo độ bao phủ (Traceability)
1. Map Module → mã Yêu cầu (REQ-01, REQ-02...)
2. Cross-check thiếu sót (Gap Analysis), liệt kê High-Level Scenarios
3. **Chờ user review** scenarios → sang Bước 5

### Bước 5: Sinh Test Case chi tiết (RBT & TC Generation)
1. Đánh giá Risk Level (High/Medium/Low) cho mỗi Module
2. Sinh test cases đầy đủ: Title, Pre-condition, Steps, Expected, Test Data, Priority
3. Áp dụng kỹ thuật: EP, BVA, Decision Table, State Transition
4. Test Data phải cụ thể (không placeholder chung)

### Bước 6: Chuẩn hóa Format (TestHub CSV Mapping)
1. Đóng gói toàn bộ test cases vào file CSV chuẩn tương thích với TestHub (20 cột, phân tách bằng dấu phẩy `,`):
   `case_id,module_id,case_code,case_name,case_is_approved,case_approved_by_id,case_description,case_pre_conditions,case_need_automation,case_is_automated,case_is_api,case_risk_level,case_ordering,case_qa_id,case_dev_id,collection_id,step_action,step_input_data,step_expected_result,step_sort`
2. **Quy tắc ánh xạ giá trị vào 20 cột**:
   - `case_name` (index 3) & `case_description` (index 6): Nhận giá trị `Test Scenario` (hoặc `Test Title`).
   - `case_pre_conditions` (index 7): Nhận giá trị `Pre-Condition`.
   - `step_input_data` (index 17): Nhận giá trị `Test Data`.
   - `step_action` (index 16): Nhận giá trị `Test Steps`.
   - `step_expected_result` (index 18): Nhận giá trị `Expected Result`.
   - *Tất cả các cột khác* (`case_id`, `module_id`, `case_code`, `case_is_approved`, etc.) để trống.
3. **Quy tắc tách dòng cho các Steps**:
   - Nếu kịch bản kiểm thử có nhiều bước (Steps) và kết quả mong đợi (Expected Result) được đánh số (1., 2., 3.,...):
     - Phân tách chúng thành các dòng riêng biệt.
     - **Dòng đầu tiên** của Test Case: Điền đầy đủ thông tin ở các cột `case_name`, `case_description`, `case_pre_conditions`, `step_input_data`, cùng với bước đầu tiên (`step_action`) và kết quả mong đợi đầu tiên (`step_expected_result`).
     - **Các dòng tiếp theo**: Chỉ điền `step_action` và `step_expected_result` tương ứng của các bước tiếp theo. Các cột khác (bao gồm thông tin case-level như `case_name`, `case_description`, `case_pre_conditions`, `step_input_data`) đều để trống.
   - Nếu các bước hoặc kết quả không được đánh số (hoặc chỉ có 1 dòng chung), giữ nguyên trên 1 dòng.
4. Xuất kết quả dưới dạng file CSV và lưu trực tiếp vào thư mục `test_cases/` (`test_cases/<module_name>.csv`).

## Output

- File Test Cases định dạng CSV tương thích TestHub (20 cột) hoàn chỉnh
- Traceability Matrix
- Danh sách Ambiguities đã giải quyết
