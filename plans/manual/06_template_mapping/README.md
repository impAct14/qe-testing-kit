# 06. Xuất file và kiểm tra liên kết

Dùng [định dạng trao đổi](../../../.agents/skills/istqb-td-tc/references/format.md). Xuất vào thư mục mới. Giữ file JSON, TD và RTM cạnh bản CSV. So tập TC ID hai chiều trước và sau chuyển đổi. Đếm item riêng biệt theo kỹ thuật. Ghi rõ phần chưa được chạy.

## Bàn giao

TD, TC, RTM, báo cáo mức liên kết và danh sách câu hỏi. Nếu chỉ có TD, không tự tạo TC để lấp đầy báo cáo.

[Prompt cho bước này](prompt.txt) · [Quay lại sáu bước](../README.md)

## Chuyển TC 9 cột sang TestHub

Chạy từ gốc repo sau khi xuất bản mẫu trong README. Tạo file mới để giữ nguyên đầu vào.

```bash
node .agent/skills/convert_testcase_format/scripts/convert.js out/coupon/tc.csv out/coupon/testhub.csv --keep-id
```

Dùng `--keep-id` nếu hệ thống nhận mã ngoài ở `case_code`. Bỏ cờ để trống mã theo mẫu nhập cũ. Khi đó lưu bảng đối chiếu thứ tự case với mã gốc trước khi import. Các trường module, risk, priority của file 9 cột không tự chuyển sang ID nội bộ của hệ thống. Đối chiếu mẫu import tại nơi sử dụng.

[Quy tắc ánh xạ](../../../.agent/skills/convert_testcase_format/SKILL.md) áp dụng cho phiên bản 20 cột này. Kiểm tra bằng cách đọc lại CSV trước khi import.
