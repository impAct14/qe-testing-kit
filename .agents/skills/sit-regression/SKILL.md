---
name: sit-regression
description: Đối chiếu kế hoạch TD/TC với kết quả SIT hoặc regression, tìm lỗi mới, phân tích nhóm lỗi, kiểm tra retry và bàn giao trước/sau khi bảo trì Playwright hoặc Karate.
---

# Đối chiếu regression theo TC

Đọc [quy tắc chung](../../../docs/qe/QA_AUTOMATION.md) của kit. Chỉ phân tích khi người dùng giao review. Chỉ sửa hoặc chạy trong phạm vi đã giao. Giữ nguyên kết quả gốc của runner.

## 1. Chốt phạm vi

- Đối chiếu phiên bản yêu cầu, artifact, môi trường, bộ lọc, dữ liệu và danh sách ID dự kiến. Với Jenkins, xác định đúng build, stage và artifact của lượt đó. Job xanh vẫn có thể chạy 0 case.
- Chia bộ lớn theo luồng và lưu ID theo lô. Khi ghép kết quả, kiểm tra ID thiếu, trùng, ngoài kế hoạch. Tách môi trường hoặc biến thể có cùng ID thành các lượt riêng.
- Kiểm tra expected từng case trước khi đếm FAIL. Một response từ chối có thể đúng với case âm. HTTP 200 vẫn có thể sai mã nghiệp vụ hoặc sai trạng thái sau thao tác.

## 2. Đối chiếu offline

Dùng kế hoạch JSON đầy đủ theo [định dạng TD/TC](../istqb-td-tc/references/format.md). Chọn đúng một kế hoạch đã duyệt cho cả hai lượt. Nếu khác phiên bản hoặc chưa có ánh xạ ID đáng tin cậy, báo giới hạn và so thủ công từng phần. Không dựng kết quả để lấp chỗ trống.

Từ thư mục gốc, chạy bằng Node.js 20.6+ với đối số theo thứ tự kế hoạch, hiện tại, trước đó (tùy chọn).

```bash
node .agents/skills/sit-regression/scripts/report.mjs .agents/skills/istqb-td-tc/examples/coupon.json .agents/skills/sit-regression/examples/after.json .agents/skills/sit-regression/examples/before.json
```

Lệnh mẫu trả mã 1 vì còn hai FAIL. Đối chiếu [báo cáo mẫu](examples/report.md). Để xem riêng lần đầu, dùng [before.json](examples/before.json) làm kết quả hiện tại và bỏ đối số cuối.

Đầu vào từng lượt là mảng JSON đã chuẩn hóa theo [ví dụ](examples/after.json). Công cụ không đọc trực tiếp XML, log Jenkins hoặc trace. Dùng báo cáo được phép xử lý để trích đúng ba trường sau. Giữ bằng chứng chi tiết tại môi trường gốc.

| Trường | Quy ước |
|---|---|
| id | Mỗi ID kế hoạch có tối đa một dòng trong một lượt. Thiếu dòng được ghi NO_RESULT, cần xác minh vì có thể mất báo cáo. |
| attempts | Mảng kết quả theo thứ tự, từ 1 đến 3 phần tử theo giới hạn kit. SKIP đứng riêng. Chỉ retry sau FAIL. Lần cuối quyết định PASS hoặc FAIL. Không gộp các lần chạy độc lập vào retry. |
| signal | Tùy chọn khi có FAIL. Ghi triệu chứng SETUP, DATA, TIMEOUT, TRANSPORT, BUSINESS hoặc OTHER. Bỏ trống bằng cách bỏ trường khi chưa rõ. |

Mã 0 khi toàn bộ TC PASS ngay lần đầu. Mã 1 khi còn FAIL, SKIP, thiếu kết quả hoặc PASS sau retry. Mã 2 khi lỗi đầu vào. Đây là kết quả đối chiếu, chưa xác nhận tính đúng đắn của assertion. Không thay thế tiêu chí nghiệm thu của dự án.

## 3. Phân tích và bàn giao

1. Ưu tiên lỗi mới và nhóm lỗi ảnh hưởng nhiều case. Nếu nhiều case dừng ở setup, báo sớm phạm vi và bước xác minh chung. Chọn một case đại diện và một đối chứng. Cùng mã lỗi có thể do nhiều nguyên nhân.
2. Dùng [bảng chẩn đoán](../../../docs/qe/DEBUGGING.md) để tách lỗi script, sản phẩm, dữ liệu, môi trường và yêu cầu chưa rõ. Ví dụ khi một tính năng có điều kiện luôn bị từ chối, đối chiếu cấu hình bật tính năng và fixture đủ điều kiện trước khi sửa assertion.
3. Nếu được giao sửa, theo [quy trình từng case](../../../docs/qe/WORKFLOW.md) và hướng dẫn [Karate](../../../docs/qe/KARATE.md) hoặc [Playwright](../../../docs/qe/PLAYWRIGHT.md). Chạy lại đúng phạm vi, thêm case đối chứng khi đổi helper. Tôn trọng điều kiện dừng của runner.
4. Báo số liệu, ID mới FAIL, ID vẫn FAIL, PASS sau retry, SKIP, thiếu kết quả, bằng chứng và việc cần xác minh. Đánh dấu rõ dữ liệu mô phỏng.

**Ví dụ bàn giao Coupon** — Lần sau có 7/9 PASS. TC-05 vẫn FAIL, TC-06 mới FAIL. Cả hai liên quan REQ-02. Đối chiếu điều kiện thành viên, hiệu lực mã và lý do trả về trước khi kết luận. TC-02 và TC-03 đã PASS, cần bằng chứng riêng để biết vì sao.
