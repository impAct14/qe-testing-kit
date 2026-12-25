---
description: Sinh script UI từ manual test case đã review.
---

Dùng [kế hoạch automation](../../../plans/automation/README.md) cho yêu cầu sinh script vào automation-suite. Giữ ID gốc, kiểm tra DOM trước khi viết locator, dùng POM và smart waits. Không dùng luồng này thay cho lệnh chạy CSV.

Với yêu cầu thực thi CSV Web Builder, chuyển sang [run-tc](run-tc.md) và tuân thủ điều kiện dừng của CLI.

## Kiểm chứng script

Chạy phạm vi nhỏ nhất có thể xác minh test. Đối chiếu ID, số case thực chạy và kết quả nghiệp vụ. Chỉ tự sửa lỗi script đã xác định. Tối đa 3 lần thử mỗi bước, kể cả lần đầu, dừng sớm theo runner. Không bỏ assertion, tăng retry hay đổi expected để đạt PASS. Ghi kết quả trước và sau, các case chưa chạy và lý do dừng.
