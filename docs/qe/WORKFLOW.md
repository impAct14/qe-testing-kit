# Bảo trì test theo từng case

Dùng cùng [quy tắc QA](QA_AUTOMATION.md). Đây là quy trình bảo trì test có sẵn. Khi chỉ được yêu cầu review, dừng ở phân tích và đề xuất.

1. **Chốt phạm vi.** Đối chiếu ID trong tài liệu, CSV hoặc ticket với tên test, tag và runner. Chọn case đại diện cho từng nhóm lỗi. Với bộ lớn, chia theo luồng nghiệp vụ và lưu danh sách ID đã xử lý.
2. **Chạy trước khi sửa.** Kiểm tra môi trường, quyền, dữ liệu và khả năng chạy lại an toàn. Ghi lệnh hoặc bộ lọc, phiên bản, số case thực chạy và kết quả ban đầu. Nếu không chạy được, nêu lý do. Không khẳng định đã tái hiện lỗi.
3. **Xác định điểm sai đầu tiên.** So sánh expected với actual và [phân loại theo bằng chứng](DEBUGGING.md). Nếu nhiều case cùng lỗi khởi tạo, báo sớm số case bị ảnh hưởng và kiểm tra nguyên nhân chung trước khi sửa từng script.
4. **Sửa đúng phạm vi.** Với lỗi automation đã xác định, sửa tối thiểu tại nguyên nhân. Nếu phải sửa helper dùng chung, chọn thêm một case đang PASS dùng helper đó để phát hiện hồi quy. Với lỗi sản phẩm, giữ assertion và lưu bằng chứng.
5. **Chạy lại và đối chiếu.** Dùng cùng bộ lọc và điều kiện tương đương, tạo lại dữ liệu độc lập nếu cần. Kiểm tra số case được chọn, kết quả nghiệp vụ và các lần thử. Ghi riêng thay đổi về dữ liệu, cấu hình hoặc phiên bản. Áp dụng tiêu chí ổn định của luồng đang dùng.
6. **Chốt từng case.** Báo kết quả trước và sau, thay đổi, bằng chứng và rủi ro còn lại. Sang case độc lập tiếp theo trừ khi đã chạm điều kiện dừng toàn lượt.

## Báo cáo ngắn

Dùng phần tóm tắt này bên cạnh báo cáo bắt buộc của runner. Giữ nguyên schema và trạng thái hiện có. Tách số case chưa chạy khỏi số case runner đã ghi SKIP. Không cộng số lần retry vào tổng số case.

Ví dụ giả lập cho một bộ 6 case, trong đó runner đã xử lý 4 case.

| Phạm vi | Trước | Sau | Bằng chứng và quyết định |
|---|---|---|---|
| TC-01 | FAIL | PASS | Bộ lọc lấy nhầm đơn. Đã giới hạn theo mã đơn và kiểm tra lại cả tổng tiền. |
| TC-02 | PASS | PASS | Case đối chứng dùng chung helper vẫn trả đúng đơn. |
| TC-03 | FAIL | FAIL | Mã hết hạn vẫn được áp dụng. Giữ assertion, gửi bằng chứng để xác minh lỗi sản phẩm. |
| TC-04 | SKIP | SKIP | Thiếu dữ liệu đầu vào. Cần tạo lại fixture. |
| TC-05, TC-06 | Chưa chạy | Chưa chạy | Ngoài đợt kiểm tra này. |

Kết quả sau sửa gồm 2 PASS, 1 FAIL, 1 SKIP và 2 case chưa chạy. Chưa thể kết luận cả bộ đạt.
