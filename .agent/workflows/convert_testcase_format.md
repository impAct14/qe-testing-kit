---
description: Chuyển đổi định dạng test cases từ RBT CSV sang định dạng TestHub/TestRail CSV.
skills:
  - convert_testcase_format
---

# Workflow: Chuyển đổi định dạng Test Case sang TestHub Format

Workflow này sử dụng skill `convert_testcase_format` để tự động hóa quá trình đổi tên cột và cấu trúc của file Test Cases cũ sang cấu trúc import tương thích của TestHub/TestRail.

## ⚠️ Nguyên tắc thực thi

- Đảm bảo file CSV nguồn chứa các cột cơ bản: `Test Scenario`, `Pre-Condition`, `Test Steps`, `Expected Result`.
- Đầu ra sẽ là file CSV mới chứa đúng 20 cột theo chuẩn TestHub.
- Mọi giá trị ở các cột không ánh xạ trực tiếp sẽ được để trống để TestHub tự động điền khi import.

## Các bước thực hiện

1. **Chuẩn bị file nguồn**: Định vị file CSV kịch bản cần convert (ví dụ: `test_cases/testcases_block_account.csv`).
2. **Chạy script chuyển đổi**:
   Sử dụng Node.js chạy script chuyển đổi:
   ```bash
   node .agent/skills/convert_testcase_format/scripts/convert.js <file_nguồn> <file_đích>
   ```
3. **Kiểm tra đầu ra**: Mở file đầu ra để kiểm tra xem cấu trúc cột và dữ liệu đã khớp hoàn toàn chưa trước khi gửi cho user hoặc import lên hệ thống.
