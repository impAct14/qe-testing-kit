---
name: qe-improve-kit
description: Biến một bài học QA được phép chia sẻ thành cải tiến nhỏ cho QE Testing Kit, có ví dụ giả lập và kiểm thử chống tái diễn. Dùng khi muốn cải thiện kit sau một task.
---

# Từ bài học QA đến thay đổi kiểm chứng được

Dùng trong repo QE Testing Kit. Nhận mô tả do người dùng chủ động cung cấp hoặc một lỗi tái hiện được bằng ví dụ công khai trong repo. Không tự thu thập Memory, lịch sử hội thoại, log công việc hay file từ máy khác. Không đưa dữ liệu công ty lên repo cá nhân. Nếu đầu vào chứa chi tiết riêng, bỏ qua chi tiết đó và chỉ làm với một tình huống giả lập độc lập. Nếu chưa xác định được hành vi mong muốn, ghi câu hỏi và chờ làm rõ trước khi sửa.

## Cách làm

1. Viết ba dòng gồm điều dễ kết luận sai, căn cứ để phân biệt đúng sai và ví dụ phản chứng. Tách quy tắc phổ quát khỏi lựa chọn riêng của một dự án.
2. Tìm quy tắc và test liên quan bằng từ khóa trong repo. Chọn đúng nơi sửa. Nếu đã có cả hướng dẫn và kiểm thử cho cùng hành vi, chỉ ra vị trí và tránh tạo bản trùng.
   - Sai khi suy ra biên, luật, trạng thái hoặc liên kết REQ → TD → TC, xem [thiết kế](../istqb-td-tc/SKILL.md).
   - Sai khi đếm case, hiểu retry hoặc so hai lượt chạy, xem [regression](../sit-regression/SKILL.md).
   - Sai khi chẩn đoán hoặc sửa test, xem [chẩn đoán](../../../docs/qe/DEBUGGING.md) và [quy trình](../../../docs/qe/WORKFLOW.md).
3. Dùng dữ liệu hư cấu tối thiểu. Với code, viết test tái hiện lỗi và một đối chứng đúng. Chạy trước khi sửa, kiểm tra lỗi xuất hiện vì đúng nguyên nhân. Nếu chỉ bổ sung hướng dẫn, đưa ví dụ gồm đầu vào, quyết định và điều kiện làm thay đổi quyết định. Không gọi review văn bản là chạy test.
4. Sửa phạm vi nhỏ nhất. Chạy lại test đích và bộ liên quan. Giữ nguyên expected đã xác minh. Nếu test đã xanh từ đầu, chỉ ghi bổ sung độ phủ khi có giá trị độc lập.
5. Review diff và file mới. Loại bỏ nội dung riêng, ví dụ lấy từ hệ thống thật và file runtime. Tóm tắt thay đổi, bằng chứng trước/sau và giới hạn còn lại. Chỉ đẩy nhánh hay mở PR khi nhiệm vụ bao gồm thao tác đó.

## Mẫu nhập cho một lần cải tiến

```text
$qe-improve-kit
Điều dễ sai | Runner trả thành công dù bộ lọc không chọn được test.
Quy tắc     | Chỉ kết luận đạt khi tất cả TC dự kiến có bằng chứng đạt.
Ví dụ giả   | Có 2 TC dự kiến, nhận 0 kết quả.
Đối chứng   | Cả 2 TC đều PASS ngay lần đầu.
Phạm vi     | Kiểm tra kit, bổ sung test nếu thiếu, chạy lại offline.
```

Đối với ví dụ trên, kiểm tra trước [bộ test regression](../../../tests/sit-regression.test.mjs). Khi báo cáo trống, ghi thiếu kết quả và kiểm tra bộ lọc. Không tự quy nguyên nhân cho runner khi chưa có bằng chứng.
