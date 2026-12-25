# Chẩn đoán test thất bại

Xác định bước đầu tiên khác kỳ vọng. Lưu ID case, bước lỗi, expected, actual và bằng chứng đã che dữ liệu nhạy cảm. Đọc từ hàng phù hợp nhất, rồi chọn một phép kiểm tra có thể bác bỏ giả thuyết.

| Dấu hiệu | Kiểm tra phân biệt | Hành động khi có đủ bằng chứng |
|---|---|---|
| Lệnh kết thúc thành công nhưng chạy 0 case | So ID, đường dẫn, tag, bộ lọc loại trừ và báo cáo của chính lượt này | Sửa cách chọn case. Báo chưa chạy, không ghi PASS. |
| Nhiều case cùng dừng ở đăng nhập hoặc khởi tạo | Kiểm tra môi trường, quyền và một case đối chứng đã biết, trong giới hạn runner | Báo lỗi thiết lập chung, phạm vi ảnh hưởng và điều kiện chạy lại. |
| Chỉ lỗi với một bộ dữ liệu | Đối chiếu trạng thái, thời hạn và quyền sở hữu fixture với tiền điều kiện | Khôi phục dữ liệu test hợp lệ. Giữ nguyên mục tiêu của case âm. |
| Thao tác đúng khi kiểm tra độc lập nhưng script đọc sai | Đối chiếu DOM, request thực gửi, đường dẫn JSON hoặc thứ tự chờ với test | Sửa script hoặc helper và kiểm tra hồi quy. |
| Đầu vào hợp lệ, hành vi tái hiện được và trái yêu cầu | So kết quả thực tế với quy tắc nghiệp vụ đúng phiên bản và một case đối chứng | Giữ FAIL, lập ứng viên lỗi sản phẩm theo quy trình dự án. |
| Tài liệu, test và hành vi mâu thuẫn | Xác định nguồn nào quy định expected cho phiên bản đang test | Ghi điểm mâu thuẫn, yêu cầu xác nhận nếu chưa phân định được. |

**Nếu chưa đủ dữ kiện**, ghi giả thuyết và bằng chứng còn thiếu. Một lần chạy lại thành công chưa chứng minh lỗi đã được sửa. Khi runner đã yêu cầu dừng, chỉ dùng bằng chứng đã thu thập và để phép kiểm tra tiếp theo cho lượt được phép.

## Ví dụ phân biệt nguyên nhân và triệu chứng

Có 8/10 case trả HTTP 401. Một case kiểm tra thiếu xác thực đang mong đợi 401. Bảy case còn lại cần phiên hợp lệ.

- Đối chiếu expected từng case trước khi đếm lỗi. Case âm còn phải khớp mã lỗi nghiệp vụ.
- Với 7 case kia, kiểm tra phiên có được tạo thành công và request có mang thông tin xác thực hay không. Chỉ ghi trạng thái có hoặc thiếu.
- Nếu helper bỏ sót header, sửa helper rồi chạy lại cả case dương và case âm. Nếu dịch vụ cấp phiên đang lỗi, báo ảnh hưởng chung. Không đổi cả 7 expected thành 401.

Quay lại [quy trình bảo trì](WORKFLOW.md) để ghi kết quả.
