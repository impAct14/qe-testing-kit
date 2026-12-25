# Bước 5: Sinh mã Automation (Script Generation)

**Workflow:** `/generate_automation_from_testcases` (tiếp tục)
**Skill:** `qa_automation_engineer`

---

## Mục đích

AI dùng Page Object từ Bước 3 và dữ liệu từ Bước 4 để viết script, chạy test và xác minh kết quả.

## Cách sử dụng

1. Gửi file `prompt.txt` cho AI.
2. Kiểm tra ID, số test thực chạy và bằng chứng cho từng assertion bắt buộc.
3. Khi đạt tiêu chí ổn định của dự án, sang Bước 6.

## Code Pattern: Arrange → Act → Assert

```
Arrange: Setup data, khởi tạo pages
Act:     Thực hiện hành động
Assert:  Kiểm tra kết quả
```

## Khi test thất bại

Đối chiếu [bảng chẩn đoán](../../../docs/qe/DEBUGGING.md) trước khi sửa. Chỉ tự sửa lỗi script có bằng chứng. Tối đa 3 lần thử mỗi bước, tính cả lần đầu. Dừng sớm khi runner yêu cầu. Giữ lỗi nghiệp vụ và ghi rõ phần chưa kiểm chứng.

- Smart Waits bắt buộc — xem `.agent/rules/playwright_rules.md`.
- Mỗi test case phải có **assertion rõ ràng** ở cuối.
