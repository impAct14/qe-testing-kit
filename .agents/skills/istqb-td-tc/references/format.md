# Định dạng trao đổi TD và TC

Lấy [coupon.json](../examples/coupon.json) làm mẫu cấu trúc, thay toàn bộ nghiệp vụ khi áp dụng vào dự án khác. Dùng ID duy nhất trong mỗi loại, không có khoảng trắng, giữ nguyên qua các đợt. ID item duy nhất trong cả kế hoạch.

| Khối JSON | Trường |
|---|---|
| Gốc | `basis` mô tả phiên bản, `module` là phạm vi. Mỗi file cho một module. |
| `requirements[]` | `id, source, text`. Thêm `question` nếu chưa rõ, không thiết kế cho REQ đó. |
| `designs[]` | `id, requirement, condition, technique, risk, rationale, items`. Ghi lý do chọn kỹ thuật, rủi ro và giả định trong rationale hoặc condition. |
| `items[]` trong TD | `id, focus, expected`. Ghi dữ liệu, điều kiện và kết quả cụ thể. |
| `cases[]` | `id, items, scenario, precondition, data, steps, priority`. items là danh sách ID, mỗi bước có `action` và `expected` dạng chuỗi. Dùng một dòng cho mỗi hành động. |

Mức risk gồm High, Medium, Low. Nếu TC phủ nhiều TD, lấy mức cao nhất. Priority còn cho phép Critical. Các mức này do nhóm QA đánh giá. Khi xuất nhiều module, đặt tiền tố theo module để ghép báo cáo không trùng ID.

## Xuất file

Chạy từ thư mục chứa SKILL.md với Node.js 20.6 trở lên. Công cụ chỉ đọc JSON và ghi vào thư mục mới. Nó không gọi dịch vụ AI hay gửi request nghiệp vụ.

```bash
node scripts/export.mjs examples/coupon.json out/design --td-only
node scripts/export.mjs examples/coupon.json out/review
```

- `--td-only` chỉ xem thiết kế, bỏ qua cases và ghi DESIGNED cho từng item. Khi chưa sinh TC có thể bỏ trường cases.
- Mặc định yêu cầu đủ liên kết. Để xem bản nháp có khoảng trống, dùng `--allow-gaps` với `cases: []` nếu chưa có TC. Mã trùng, ID sai và liên kết treo luôn bị từ chối.
- `td.csv` có một dòng mỗi item. `tc.csv` có 9 cột, một dòng mỗi TC và các bước đánh số trong ô. Chỉ xuất khi có TC. `rtm.csv` giữ từng liên kết, kể cả OPEN cho câu hỏi và GAP cho phần bỏ trống. `coverage.md` tổng hợp số mục đã thiết kế theo kỹ thuật.
- Khi chỉ trả bảng, dùng cùng các trường. Không nhúng ID truy vết thành cột tùy ý trong file dùng cho runner. Giữ RTM đi kèm TC.
