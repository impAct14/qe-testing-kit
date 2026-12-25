---
name: convert_testcase_format
description: Chuyển CSV test case chuẩn sang mẫu nhập TestHub 20 cột và kiểm tra ID.
---

# Chuyển định dạng TestHub

Dùng khi đầu vào có một dòng cho mỗi TC và có các cột trong bảng. Chạy từ gốc với Node.js, chỉ định file đích mới. Giữ RTM và bản gốc vì định dạng đích không lưu toàn bộ trường.

```bash
node .agent/skills/convert_testcase_format/scripts/convert.js out/coupon/tc.csv out/coupon/testhub.csv --keep-id
```

| Cột nguồn | Cột đích |
|---|---|
| TC ID | case_code khi dùng `--keep-id` |
| Test Scenario hoặc Test Title | case_name và case_description |
| Pre-Condition | case_pre_conditions |
| Test Data | step_input_data |
| Test Steps | step_action |
| Expected Result | step_expected_result |

Mặc định để trống các cột khác, kể cả case_code nếu không dùng cờ. Không tự điền ID nội bộ, trạng thái duyệt hoặc ánh xạ mức rủi ro sang mã hệ thống. Xác nhận mẫu import trước khi chọn cờ.

Khi bước và kết quả được đánh số thành nhiều cặp tương ứng, dòng đầu chứa thông tin case và cặp đầu tiên. Dòng sau chỉ ghi hành động và kết quả. Khi chỉ có một expected chung hoặc số lượng không khớp, giữ nguyên các ô nhiều dòng và kiểm tra thủ công trước khi nhập.

Đọc lại file, đối chiếu số TC, ID, tiền điều kiện, dữ liệu, thứ tự bước và expected. Không ghi đè đầu vào hay tự động import.

## Chuyển nhiều file

Dùng `node .agent/skills/convert_testcase_format/scripts/batch_convert.js <thư-mục-nguồn> <thư-mục-mới> [--keep-id]`. Lệnh chỉ đọc CSV ở cấp đầu, bỏ qua TD, RTM của kit và file đã có định dạng TestHub. Luôn chỉ định thư mục mới. Nếu có file lỗi hoặc không có gì được chuyển đổi, lệnh trả mã 1. Kiểm tra các lỗi trước khi dùng phần đã xuất.
