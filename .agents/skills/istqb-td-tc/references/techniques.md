# Chọn kỹ thuật theo ISTQB CTFL

Dựa trên [CTFL v4.0.1, mục 1.4, chương 4, mục 5.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) và [trang CTFL của ISTQB](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/). Các cột CSV, định danh, thang High/Medium/Low và cách tách TD thành file riêng là quy ước của kit.

## Kỹ thuật hộp đen

| Mã | Khi dùng | Mục cần phủ và cách kiểm tra |
|---|---|---|
| EP | Các nhóm dữ liệu có cùng hành vi | Chia miền thành các lớp không giao nhau, gồm lớp hợp lệ và không hợp lệ. Chọn đại diện từng lớp. Với nhiều tham số, phủ từng lớp của từng tham số chưa đảm bảo phủ tổ hợp. |
| BVA2 | Miền có thứ tự và ranh giới rõ | Với từng giá trị biên, chọn chính nó và giá trị gần nhất ở lớp kề. Liệt kê biên của các lớp và gộp giá trị trùng. |
| BVA3 | Rủi ro sai toán tử, làm tròn, lệch một đơn vị | Với mỗi giá trị biên đã xác định, lấy nó và cả hai láng giềng. Ghi rõ đơn vị, độ chính xác và miền có thể biểu diễn. |
| DT | Kết quả phụ thuộc tổ hợp điều kiện | Dựng bảng điều kiện và hành động. Liệt kê từng cột khả thi, giải thích tổ hợp bất khả thi và chỉ gộp khi điều kiện không ảnh hưởng kết quả. Mỗi luật còn lại là một item. |
| STATE | Hành vi phụ thuộc lịch sử | Lập bảng trạng thái hiện tại, sự kiện, điều kiện, trạng thái sau và tác động. Chọn rõ tiêu chí phủ trạng thái, chuyển hợp lệ hay mọi chuyển. Với mọi chuyển, tính cả các chuyển không hợp lệ cần thử. Tách mỗi lần thử chuyển sai thành một case khi có thể. |

Ví dụ với số nguyên, hai lớp `x ≤ 10` và `x ≥ 11` có các giá trị biên 10 và 11. BVA2 chọn 10, 11. BVA3 quanh cả hai biên chọn 9, 10, 11, 12 sau khi loại trùng. Nếu chỉ mô tả một phía biên, ghi rõ giới hạn đó. Với tiền hoặc thời gian, xác minh bước nhảy hợp lệ trước khi chọn hai láng giềng.

### Bảng quyết định cho ví dụ Coupon

Tiền điều kiện là số lượng hợp lệ. Đọc từng cột theo quy tắc đã ghi trong REQ-02.

| Điều kiện hoặc hành động | D-TT | D-TF | D-FT | D-FF |
|---|---|---|---|---|
| Mã còn hạn | Có | Có | Không | Không |
| Khách là thành viên | Có | Không | Có | Không |
| Được áp dụng | Có | Không | Không | Không |
| Lý do | OK | MEMBER_ONLY | EXPIRED | EXPIRED |

Giữ cả D-FF để kiểm tra ưu tiên khi hai điều kiện cùng sai. TC-02 và TC-03 cùng phủ D-TT, chỉ tính cột này một lần.

## Kỹ thuật bổ sung

- **ERROR** dùng kinh nghiệm lỗi cũ để dự đoán tình huống có thể tái hiện. **CHECKLIST** gắn mỗi mục với điều kiện kiểm tra cụ thể. **ATDD** dùng ví dụ chấp nhận có tiền điều kiện, hành động và kết quả đã thống nhất.
- Khi mới thăm dò, mô tả mục tiêu, giới hạn thời gian và ghi chú phiên khám phá. Không biến giả thuyết chưa kiểm chứng thành TC có expected cố định.
- Nếu có mã nguồn và yêu cầu đo phủ câu lệnh hoặc nhánh, cần công cụ đo trên bản chạy xác định. Số lượng case và liên kết RTM không thay thế kết quả đo.

## Cách đọc số liệu

Báo từng kỹ thuật bằng số item riêng biệt đã liên kết TC trên số item đã nhận diện của kỹ thuật đó. Phân biệt với số item đã thực sự được kiểm thử. Nếu còn câu hỏi hoặc chưa biết mẫu số, nêu rõ vùng chưa đánh giá. Ma trận liên kết đủ vẫn có thể thiếu điều kiện, sai dữ liệu hoặc sai expected.
