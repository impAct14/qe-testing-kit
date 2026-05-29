---
name: convert_testcase_format
description: Skill chuyển đổi cấu trúc file test cases từ định dạng CSV cũ (dành cho RBT) sang định dạng CSV mới (để import vào TestHub/TestRail).
---

# Convert Test Case Format Skill

## 🎯 Mục tiêu
Skill này hỗ trợ chuyển đổi tự động định dạng bảng kịch bản kiểm thử (Test Cases) từ dạng CSV cũ (sử dụng các cột như `Test Scenario`, `Pre-Condition`, `Test Steps`, `Expected Result`) sang định dạng CSV mới tương thích với hệ thống TestHub/TestRail (bao gồm 20 cột như `case_name`, `case_description`, `step_action`, v.v.).

## 🔄 Ánh xạ các cột (Mappings)

| Cột cũ (Source CSV) | Cột mới (Target CSV) | Ghi chú |
|---|---|---|
| `Test Scenario` | `case_name` | Tên của test case |
| `Test Scenario` | `case_description` | Mô tả chi tiết test case |
| `Pre-Condition` | `case_pre_conditions` | Điều kiện tiên quyết |
| `Test Steps` | `step_action` | Các bước thực hiện |
| `Test Data` | `step_input_data` | Dữ liệu kiểm thử |
| `Expected Result` | `step_expected_result` | Kết quả mong đợi |
| *Tất cả các cột khác* | *Để trống* | `case_id`, `module_id`, `case_code`, `step_sort`, v.v. |

## 🛠️ Cách sử dụng

Skill này cung cấp một script Node.js nằm ở thư mục `scripts/convert.js` để thực hiện việc chuyển đổi một cách chính xác, xử lý được các ký tự đặc biệt, dấu xuống dòng trong ô và dấu nháy kép.

### Lệnh chạy convert:
```bash
node .agent/skills/convert_testcase_format/scripts/convert.js <đường_dẫn_file_csv_cũ> <đường_dẫn_file_csv_mới>
```

Ví dụ:
```bash
node .agent/skills/convert_testcase_format/scripts/convert.js test_cases/testcases_block_account.csv test_cases/testcases_block_account_new.csv
```
