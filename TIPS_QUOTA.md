# Làm việc với bộ yêu cầu lớn

Chia theo module hoặc nhóm quy tắc có cùng nguồn. Dùng một bảng theo dõi có phiên bản, dải ID, trạng thái, số mục cần phủ, câu hỏi mở và tệp đầu ra. Chỉ đưa vào lượt mới phần tài liệu liên quan, hợp đồng dữ liệu chung và kết luận đã duyệt.

## Ví dụ với 83 TC

Bắt đầu bằng 10 TC mỗi lượt nếu kích thước tương tự nhau. Tám lô 10 case và một lô 3 case. Nếu đầu vào dài, giảm số case mỗi lô. Giữ cùng quy ước ID và cùng phiên bản nghiệp vụ. Đừng cắt đôi một bảng quyết định hay luồng trạng thái.

```text
Đọc phiên bản v2 và TD đã duyệt. Chỉ review TC-021 đến TC-030.
Trả các mã đã đọc, mục thiếu expected, thay đổi đề xuất và liên kết RTM.
Không sinh lại mã cũ. Kết thúc bằng danh sách ID còn lại của lô này.
```

Khi ghép, so tập ID thực tế với danh sách gốc. Tìm mã thiếu, trùng hoặc ngoài phạm vi. Gộp liên kết theo ID item duy nhất trước khi tính tỷ lệ. Nếu chưa đọc hết, ghi rõ số đã xử lý và số còn lại. Khi hết ngữ cảnh, tiếp tục từ ID chưa xử lý đầu tiên, giữ câu hỏi mở.

## Khi debug

Gửi lệnh, tên case, assertion đầu tiên sai và đoạn log sát lỗi đã loại thông tin nhạy cảm. Chỉ bổ sung trace, DOM hoặc payload cần thiết để phân biệt nguyên nhân. Giới hạn thử của runner vẫn áp dụng giữa các lượt.
