---
description: Quy trình thực thi automation test cho các Block trong Web Builder (ShopBase/PrintBase). Đảm bảo vượt qua các rào cản về Iframe, Overlay và tương tác mượt mà.
---

# Workflow: Thực thi Automation Test cho Block Web Builder

Workflow này được thiết kế để hướng dẫn Agent thực hiện các bộ test case (CSV) cho từng block cụ thể trong môi trường Web Builder, đảm bảo tính ổn định cao và xử lý được các đặc thù kỹ thuật (Iframe, Drag & Drop).

**BẮT BUỘC (MANDATORY SKILL):** Bạn PHẢI nạp và đọc kỹ nội dung của skill **`smart-locator-agent`** (tại `.agent/skills/execute_tc_for_block_wb/SKILL.md`) trước khi bắt đầu thực hiện tác vụ này.

## ⚠️ Lưu ý quan trọng

- Luôn chạy ở viewport **1920x1080**.
- Phải inject **Iframe Fix Script** trước khi tương tác với Preview.
- Các test case về Toolbar (Duplicate, Move, Delete) luôn chạy cuối cùng.

---

## Các bước thực hiện

### Bước 1: Khởi tạo và Đăng nhập

1. Truy cập URL Web Builder do người dùng cung cấp.
2. Thiết lập Viewport `1920x1080` ngay lập tức.
3. Thực hiện đăng nhập (nếu yêu cầu) và đợi trang Web Builder load hoàn toàn (Layer panel và Preview hiển thị).

### Bước 2: Chuẩn bị môi trường Test (Recon)

1. Kiểm tra danh sách các Test Case từ file CSV.
2. Tìm kiếm block cần test trong panel **Insert (+)**.
3. **Inject Iframe Fix Script**: Sử dụng tool `browser_subagent` hoặc `page.evaluate` để chạy script gỡ bỏ pointer-events overlay trên `#preview`.
4. Thực hiện kéo thả (Drag & Drop) để thêm block vào một Section trống.
5. Xác nhận block đã xuất hiện trong **Layers panel** và trên **Canvas**.

### Bước 3: Thực thi các Test Case (Execution)

Lặp lại các bước sau cho từng Test Case trong danh sách:

1. **Verify Default / Design / Content**:
   - Tương tác với Sidebar bên trái (Tab Content/Design).
   - Thay đổi các giá trị bên tab Design, phải thay đổi cả những giá trị con theo testcase.
   - Kiểm tra thay đổi hiển thị trên Preview (trong iframe `#preview`).
2. **Verify Storefront (SF)**:
   - Nhấn **Save** (nếu cần).
   - Mở bản Preview Storefront hoặc link SF thực tế.
   - Kiểm tra hiển thị và chức năng (Click, Hover, Redirect).
3. **Verify Mobile Responsiveness**:
   - Chuyển sang Mobile view trong Web Builder.
   - Kiểm tra logic kế thừa hoặc ghi đè (Override) thuộc tính.
4. **Verify Toolbar (Quick Bar)**:
   - Click vào block trên Canvas để hiện Quick Bar.
   - Thực hiện các action: Move Up/Down, Duplicate, Hide, Save as template.
   - **Delete** luôn thực hiện ở case cuối cùng của suite.

### Bước 4: Xử lý lỗi và Chụp ảnh bằng chứng

- Nếu một step thất bại, chụp ảnh màn hình ngay lập tức.
- Nếu gặp Overlay chặn click, chạy lại script Iframe Fix.
- Nếu timeout quá 1 phút, skip case và ghi rõ lý do.

### Bước 5: Tổng hợp và Báo cáo

1. Xóa block test để dọn dẹp môi trường (nếu không phải case Delete).
2. Xuất báo cáo ra file `.toml` theo định dạng: `test_reports/execution_report_<block_name>_<timestamp>.toml`.
3. Tóm tắt kết quả cho người dùng: Tổng số case Pass/Fail/Skip.
