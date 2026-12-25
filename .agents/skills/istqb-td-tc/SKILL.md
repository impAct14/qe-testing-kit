---
name: istqb-td-tc
description: "Phân tích yêu cầu, sinh hoặc review Test Design (TD), Test Case (TC) và ma trận truy vết (RTM) theo ISTQB CTFL cho API, UI và luồng nghiệp vụ. Dùng khi cần thiết kế theo rủi ro, kiểm tra độ phủ, cập nhật case cũ hoặc xuất CSV."
---

# Thiết kế và viết test case

Viết bằng tiếng Việt trừ khi người dùng chọn ngôn ngữ khác. Ưu tiên đưa ra sản phẩm kiểm thử. Chỉ chạy test hoặc sửa ứng dụng khi có yêu cầu riêng. Đọc [kỹ thuật và tiêu chí bao phủ](references/techniques.md) trước khi chọn kỹ thuật.

## Chọn đầu ra

- **TD** — phân tích yêu cầu, rủi ro, điều kiện kiểm thử, mục cần phủ và kết quả mong đợi. Dừng trước khi tạo TC.
- **TC từ TD** — kiểm tra TD đầu vào và giữ nguyên ID. Nếu chỉ có yêu cầu, lập TD ngắn trước khi viết TC.
- **TD + TC** — mặc định khi được giao thiết kế và viết case. Tạo cả RTM và báo cáo khoảng trống.
- **Review hoặc cập nhật** — chỉ rõ yêu cầu thay đổi, ID cần giữ, sửa, thêm hoặc đề nghị ngừng dùng. Trình bày bằng chứng. Không tự xóa case, đổi ID đã dùng hoặc ghi đè bản đã duyệt.

## 1. Xác lập cơ sở kiểm thử

1. Ghi nguồn, phiên bản và phạm vi. Tách từng quy tắc hoặc tiêu chí chấp nhận thành REQ có ID và vị trí cụ thể. Giữ ID gốc nếu đã có. Ghi rõ ID do người viết đặt khi nguồn chưa đánh số.
2. Phân biệt yêu cầu được xác nhận với hành vi quan sát từ code, UI, log và TC cũ. Nếu các nguồn mâu thuẫn, nêu khác biệt và câu hỏi có thể quyết định expected. Tách phần chưa rõ thành REQ có câu hỏi, giữ các phần độc lập để tiếp tục.
3. Nếu không có cơ sở kiểm thử, xin nội dung hoặc file cần phân tích. Không tạo nghiệp vụ, SLA, mã lỗi hay giới hạn giả. Dùng dữ liệu tổng hợp, không sao chép bí mật hoặc thông tin cá nhân vào báo cáo.

## 2. Thiết kế TD

- Với mỗi REQ đã rõ, xác định điều kiện cần kiểm tra, môi trường, dữ liệu cần có và rủi ro. Dựa trên khả năng xảy ra và mức ảnh hưởng. Đánh dấu đánh giá tạm thời khi thiếu dữ kiện. Tách mức rủi ro của điều kiện khỏi thứ tự ưu tiên thực thi TC.
- Chọn kỹ thuật phù hợp và giải thích lý do. Mỗi TD dùng một kỹ thuật. Liệt kê các mục cần phủ **trước khi** tạo TC, mỗi mục có ID duy nhất, đầu vào hoặc chuyển trạng thái và kết quả quan sát được. Một REQ có thể cần nhiều TD.
- Xem xét luồng hợp lệ, bị từ chối, biên và lỗi phụ thuộc khi có căn cứ. Kiểm tra kết quả phụ quan trọng như thay đổi trạng thái, số lần ghi hoặc tính toàn vẹn dữ liệu. Nêu điều kiện loại trừ và lý do. Không lấy số lượng TC cố định làm mục tiêu.
- Khi được yêu cầu duyệt TD, xuất TD và đợi phản hồi. Với lô lớn, chốt danh sách ID và giữ phần chưa xử lý trong RTM.

## 3. Viết TC từ TD

- Mỗi TC có ID ổn định, liên kết item, mục tiêu cụ thể, tiền điều kiện, dữ liệu, các cặp hành động và kết quả, ưu tiên. Đảm bảo độc lập và có cách khôi phục dữ liệu nếu test thay đổi trạng thái.
- Chỉ gộp các item nếu một bộ dữ liệu và các assertion thực sự kiểm tra được tất cả. Tách từng lỗi đầu vào khi lỗi này có thể che lỗi khác. Không dùng “đúng như mong đợi” làm expected.
- API cần đối chiếu hợp đồng, mã HTTP và kết quả nghiệp vụ. UI cần mô tả trạng thái quan sát được sau hành động, quyền của vai trò và trạng thái lưu khi liên quan. Chỉ suy ra selector sau khi kiểm tra DOM ở giai đoạn automation.
- Nếu chỉ có dữ liệu thiết kế, không báo PASS/FAIL hay tuyên bố đã chạy.

## 4. Kiểm tra và bàn giao

Xuất theo [hợp đồng dữ liệu](references/format.md). Trong môi trường có file, tạo JSON dựa trên [ví dụ giả lập](examples/coupon.json) rồi chạy `scripts/export.mjs` trong thư mục kỹ năng. Khi chỉ có chat, trả các bảng tương đương và ghi rõ chưa chạy kiểm tra tự động.

Đối chiếu REQ → TD → item → TC và truy ngược từ từng TC. Kiểm tra thủ công tính đúng của dữ liệu, từng expected và tập item so với nguồn. Báo riêng mục thiếu TC, yêu cầu thiếu TD, câu hỏi chưa chốt và phạm vi loại trừ. Nếu có lỗi, sửa đầu vào rồi kiểm tra lại. Không xóa yêu cầu hoặc thu nhỏ mẫu số để làm đẹp kết quả.
