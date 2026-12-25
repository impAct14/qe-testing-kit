# Từ quy tắc đến TC

Ví dụ cho miền số nguyên. REQ-01 quy định số lượng từ 1 đến 10, ngoài khoảng trả 422 QTY. Với mã còn hạn và khách là thành viên, REQ-02 quy định trả 200 khi số lượng hợp lệ.

| TD | Mục cần phủ | TC dùng lại |
|---|---|---|
| TD-01 · Phân lớp tương đương | Nhỏ hơn 1, từ 1 đến 10, lớn hơn 10 | TC-01, TC-02 hoặc TC-03, TC-04 |
| TD-02 · Biên hai giá trị | 0, 1, 10, 11 | TC-01 đến TC-04 |

TC-02 gửi qty=1 với mã còn hạn cho thành viên. Kiểm tra HTTP 200, eligible=true, reason=OK và trạng thái mã không đổi. TC này còn phủ luật D-TT trong bảng quyết định của TD-03. Có ba liên kết đến cùng một TC.

Đọc [yêu cầu và dữ liệu mẫu](../../.agents/skills/istqb-td-tc/examples/coupon.json), xem [RTM](../../.agents/skills/istqb-td-tc/examples/output/rtm.csv), sau đó dùng [prompt 17](../../prompt_templates/prompt_17_generate_td_tc_istqb.txt) cho tài liệu của bạn.
