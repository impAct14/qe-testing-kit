# Playwright và TypeScript

## Chọn đúng luồng

| Tác vụ | Cách làm |
|---|---|
| Bảo trì test UI trong `automation-suite/` | Mở UI ở chế độ headed, kiểm tra DOM thật, đặt locator và thao tác trong Page Object. Đặt assertion nghiệp vụ trong test. Chờ trạng thái quan sát được bằng `expect`, tránh chờ cứng. Kiểm tra ổn định theo tiêu chí bàn giao của dự án. |
| Thực thi CSV trong `playwright-agent-cli/` | Theo `AGENTS.md`, `CLAUDE.md` và hướng dẫn của runner trong thư mục đó. Giữ phân loại A/B/C, action-log, báo cáo TOML và giới hạn dừng. Không áp quy trình sinh Page Object cho lượt chạy CSV. |
| Kiểm thử API bằng Playwright Test | Dùng fixture `request` hoặc client sẵn có. Đối chiếu status, đúng đối tượng và kết quả nghiệp vụ. Kiểm tra tác động sau yêu cầu ghi nếu hợp đồng yêu cầu. |

Ví dụ chọn một file UI có sẵn, chạy từ `automation-suite/` sau khi cài dependencies và cấu hình môi trường test.

```bash
npx playwright test tests/breadcrumb/breadcrumb_content.spec.ts --list
npx playwright test tests/breadcrumb/breadcrumb_content.spec.ts --headed
```

Đối chiếu danh sách với phạm vi được giao trước khi chạy. Lệnh `--list` chỉ liệt kê test. Khi sửa test UI của kit, xác minh ít nhất hai lần PASS liên tiếp ở chế độ headed trước khi bàn giao.

## Ví dụ API với dữ liệu giả lập

Giả sử dự án đã cấu hình `baseURL` cho API và tạo sẵn mã `EXPIRED_DEMO`. Hợp đồng trả HTTP 200 kèm lý do từ chối khi mã hết hạn. Đây là ví dụ cho dự án có API tương ứng, không phải endpoint của kit.

```typescript
import { test, expect } from '@playwright/test'

test('Từ chối mã giảm giá hết hạn', async ({ request }) => {
  const response = await request.get('/coupons/EXPIRED_DEMO')
  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({
    code: 'EXPIRED_DEMO',
    eligible: false,
    reason: 'EXPIRED',
  })
})
```

Nếu API trả đúng status nhưng cho áp dụng mã, test phải FAIL. Nếu fixture chưa hết hạn, [xác minh lại tiền điều kiện](DEBUGGING.md) trước khi kết luận lỗi sản phẩm.
