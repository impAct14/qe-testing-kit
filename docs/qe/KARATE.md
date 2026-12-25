# Bảo trì API với Karate và Java

Dùng cho dự án đã có Karate. Kho này không kèm runner Java hay dịch vụ mẫu. Đọc runner, cấu hình môi trường, feature tương tự và helper dùng chung của dự án đích trước khi chọn lệnh chạy.

## Trước khi sửa feature

1. Đối chiếu đường dẫn feature và tag của scenario với bộ lọc trong runner. Kiểm tra cả tag loại trừ. Nếu báo cáo ghi 0 scenario, xử lý lỗi chọn test trước.
2. Đọc `Background`, dữ liệu từng dòng `Examples` và các feature được gọi. Phân biệt bước chuẩn bị lỗi với API đang kiểm thử trả sai.
3. Giữ cách lấy URL, token và fixture của dự án. Dùng lại cơ chế xác thực hiện có, không ghi bí mật vào feature hoặc báo cáo.
4. So request thực gửi với hợp đồng về kiểu dữ liệu, trường vắng mặt, `null` và chuỗi rỗng. Chọn `match ==` khi cần khớp toàn bộ, `match contains` khi hợp đồng cho phép trả thêm trường.

## Ví dụ đối chiếu với [Playwright](PLAYWRIGHT.md)

Giả sử cấu hình đã cấp `baseUrl` và fixture `EXPIRED_DEMO` đã hết hạn. Hợp đồng yêu cầu HTTP 200 và từ chối đúng mã với lý do hết hạn.

```gherkin
Feature: Kiểm tra điều kiện dùng mã giảm giá

  @coupon_expired
  Scenario: Từ chối mã giảm giá hết hạn
    Given url baseUrl
    And path 'coupons', 'EXPIRED_DEMO'
    When method get
    Then status 200
    And match response contains { code: 'EXPIRED_DEMO', eligible: false, reason: 'EXPIRED' }
```

Nếu HTTP 200 đi cùng `eligible: true`, giữ nguyên kiểm tra nghiệp vụ. Xác minh thời điểm hết hạn, múi giờ và dữ liệu thực tế. Nếu sửa helper xác thực, chạy thêm case có quyền và case thiếu quyền để kiểm tra cả hai hướng.

Ghi tag, số scenario thực chạy và kết quả trước/sau theo [quy trình bảo trì](WORKFLOW.md).
