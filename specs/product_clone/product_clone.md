# TÀI LIỆU YÊU CẦU NGHIỆP VỤ (BRD) - MODULE CLONE PRODUCT

## 1. Tổng quan
Tài liệu này mô tả các yêu cầu chức năng và quy tắc nghiệp vụ cho tính năng Clone Product (Sao chép sản phẩm/campaign). Tính năng này cho phép người dùng chuyển đổi dữ liệu sản phẩm từ một cửa hàng gốc sang một cửa hàng đích trên các nền tảng Printbase và Plusbase, nhằm mục đích tiết kiệm thời gian thiết lập và đồng nhất dữ liệu giữa các cửa hàng trong cùng hệ thống.

## 2. Yêu cầu chức năng

### 2.1. Lựa chọn và Lọc sản phẩm
- Hệ thống phải cho phép người dùng chọn một hoặc nhiều sản phẩm/campaign tại cửa hàng gốc để thực hiện clone.
- Hỗ trợ bộ lọc tìm kiếm sản phẩm theo từ khóa (Keyword) hoặc trạng thái hiển thị (Available) trước khi thực hiện hành động clone.

### 2.2. Sao chép giữa các nền tảng
- Tính năng phải hoạt động ổn định giữa các cặp nền tảng sau:
    - Từ Printbase sang Printbase (PB to PB)
    - Từ Printbase sang Plusbase (PB to PLB)
    - Từ Plusbase sang Plusbase (PLB to PLB)
    - Từ Plusbase sang Printbase (PLB to PB)

### 2.3. Cấu hình tính năng Remove Variant
- Khi tính năng Remove Variant được bật tại cửa hàng gốc hoặc trong cấu hình clone, hệ thống phải đảm bảo các biến thể (variants) đã bị xóa ở cửa hàng gốc sẽ không xuất hiện tại cửa hàng đích sau khi clone thành công.

### 2.4. Xử lý trùng lặp Handle (Conflict Resolution)
Khi sản phẩm được clone có handle (đường dẫn định danh) đã tồn tại ở cửa hàng đích, hệ thống cung cấp 3 lựa chọn xử lý:
- Ghi đè (Override product): Cập nhật thông tin của sản phẩm hiện có tại cửa hàng đích bằng dữ liệu từ cửa hàng gốc (bao gồm giá, biến thể, mockup).
- Giữ cả hai (Keep both product): Tạo một sản phẩm mới tại cửa hàng đích. Hệ thống tự động sinh hậu tố cho handle mới (ví dụ: -1) để tránh trùng lặp.
- Bỏ qua (Skip product): Không thực hiện clone đối với các sản phẩm đã tồn tại handle tại cửa hàng đích. Các sản phẩm không trùng vẫn được clone bình thường.

### 2.5. Kiểm tra sau khi Clone
- Dữ liệu tại cửa hàng đích phải nhất quán với cửa hàng gốc về: Tiêu đề, Mô tả, Hình ảnh mockup, Artwork, Giá bán và các tùy chọn biến thể.
- Sản phẩm sau khi clone phải hiển thị đúng trên Storefront của cửa hàng đích.
- Cho phép khách hàng thực hiện checkout với sản phẩm đã clone, ghi nhận đúng doanh thu (Profit) và xử lý mockup/artwork không lỗi trên hệ thống quản trị (Hive/Admin).

## 3. Quy tắc trường dữ liệu

### 3.1. Thông tin sản phẩm (Product Info)
- Handle: Phải là duy nhất. Nếu chọn Keep both, handle mới = handle cũ + hậu tố tăng dần.
- Trạng thái sản phẩm: Campaign chưa được Available vẫn cho phép clone sang cửa hàng đích.

### 3.2. Thông tin biến thể (Variant Info)
- Dữ liệu biến thể: Bao gồm SKU, thuộc tính (Size, Color), và giá bán phải được ánh xạ chính xác.
- Quy tắc loại bỏ: Các biến thể nằm trong danh sách remove variant phải bị loại bỏ hoàn toàn khỏi dữ liệu shop đích.

### 3.3. Dữ liệu đơn hàng (Order Data)
- Profit: Phải tính toán đúng dựa trên giá bán và base cost tại shop đích.
- Render: Mockup và Artwork của đơn hàng phải được hệ thống render chính xác dựa trên cấu hình campaign đã clone.

## 4. Luồng xử lý (Processing Flows)

### 4.1. Luồng Clone sản phẩm cơ bản
- Bước 1: Người dùng truy cập danh sách sản phẩm tại shop gốc.
- Bước 2: Sử dụng bộ lọc hoặc chọn trực tiếp các sản phẩm cần sao chép.
- Bước 3: Chọn chức năng Import to another store.
- Bước 4: Lựa chọn shop đích từ danh sách các cửa hàng được phân quyền.
- Bước 5: Cấu hình phương thức xử lý trùng lặp (Override/Keep both/Skip).
- Bước 6: Nhấn xác nhận và theo dõi tiến trình clone.
- Bước 7: Hệ thống thông báo kết quả (Success/Failed/Skipped).

### 4.2. Luồng xử lý Ghi đè (Override)
- Hệ thống tìm kiếm sản phẩm có handle trùng tại shop đích.
- Xóa bỏ hoặc cập nhật đè toàn bộ dữ liệu cũ của sản phẩm tại shop đích.
- Ghi nhận dữ liệu mới từ shop gốc vào sản phẩm đó.

### 4.3. Luồng Kiểm tra thanh toán (Checkout Verification)
- Khách hàng truy cập link sản phẩm tại shop đích.
- Chọn biến thể và hoàn tất thanh toán.
- Hệ thống tạo đơn hàng, kiểm tra tính hợp lệ của dữ liệu sản phẩm trong đơn hàng (so sánh với cấu hình gốc).
- Kiểm tra tính đúng đắn của Profit và các tài liệu in ấn (nếu có).
