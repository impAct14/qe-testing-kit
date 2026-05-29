---
name: Execute for Webbuilder Block
description: Skill này cung cấp các hướng dẫn chuyên sâu, chiến lược tối ưu và các quy tắc bắt buộc để thực thi test automation (hoặc thao tác thủ công qua Browser Subagent) cho các khối (blocks) bên trong môi trường Web Builder của ShopBase.
---

## ⚠️ 1. Lưu ý quan trọng & Quy tắc cốt lõi

### 1.1. Kéo thả Block (Drag & Drop) siêu chuẩn xác và dứt khoát

- **Không bao giờ dùng Click để Add**: Block chỉ có thể thêm bằng cách kéo thả (Drag & Drop) vào Canvas/Iframe preview.
- **Kéo thả dứt khoát, có quãng nghỉ và cự ly phù hợp**:
  - **Mouse Down (Nhấn giữ)**: Nhấp chuột và nhấn giữ chính xác vào **tâm của phần tử cha (draggable container)** của block cần test trong Insert Panel (ví dụ minh họa: container của `p.sb-text-body-medium:has-text("Account")` đối với Account block, hoặc `p:has-text("Divider")` đối với Divider block) thay vì nhấn lệch hay nhấn vào text.
  - **Tăng cự ly mỗi bước nhích (Step Size)**: Khi di chuyển chuột về phía Canvas, **KHÔNG di chuyển nhích quá ít/quá nhỏ** (tránh chia thành 30-40 bước siêu nhỏ gây treo event). Hãy di chuyển chuột theo **các bước vừa phải (khoảng 10-15 bước trung gian, mỗi bước nhích khoảng 20px - 35px)**, giữa mỗi bước nghỉ từ **100ms - 200ms** để trình duyệt cập nhật tọa độ kịp thời.
  - **Mouse Up (Dứt khoát nhả chuột)**: Sau khi kéo con trỏ chuột đến đúng tọa độ đích mong muốn trong Iframe (ví dụ: X=450, Y=300), **BẮT BUỘC thực hiện thao tác Mouse Up (nhả chuột) dứt khoát** để hoàn thành hành động Drop. Tránh tình trạng kéo xong quên nhả chuột khiến block bị dính chặt vào con trỏ không dứt ra được.
  - **Tọa độ đích**: Tọa độ X, Y khi kéo vào Iframe mặc định phải nằm trong khoảng **0 đến 999** (ví dụ: X=400, Y=300). Tuyệt đối không truyền tọa độ > 999 (ví dụ: X=1020) vì sẽ gây crash lỗi `invalid_args` trong trình duyệt ảo.

### 1.2. Xác thực đồng bộ hiển thị trên Preview (Canvas/Iframe)

- **Bắt buộc Verify Trực Quan/DOM trên Preview**: Khi thay đổi bất kỳ cài đặt nào ở Sidebar (Content/Design), **PHẢI** xác thực xem block hiển thị trong Iframe có thay đổi tương ứng hay chưa.
  - _Ví dụ minh họa_: Sau khi tích chọn thêm các Member pages trong tab Content của Account block (hoặc thêm các sản phẩm đại diện ở Product List block), phải click/interact hoặc kiểm tra xem menu popover/danh sách hiển thị ở block trên Canvas/Iframe có hiển thị đúng số lượng và nội dung của các trang đó hay không (có thể hiển thị trực quan hoặc nhấn vào mới hiển thị). Bất kỳ thay đổi gì từ Sidebar đều phải được check hiển thị thực tế ở block trên preview canvas.
  - Không chỉ kiểm tra trạng thái Sidebar, phải kiểm tra hiển thị thực tế trên Canvas.
- **ƯU TIÊN VERIFY TRONG DOM & PHÂN ĐOẠN KIỂM THỬ TỪNG BƯỚC (Mandatory Step-by-Step DOM Verification)**:
  - **Quy tắc phân đoạn bắt buộc**: Khi kiểm thử một chuỗi nhiều thiết lập trên Sidebar (ví dụ: Width/Height/Align, Background/Opacity, Radius/Shadow, v.v.), **PHẢI** chia quá trình kiểm thử thành từng phân đoạn riêng biệt. Sau khi hoàn thành tương tác với một nhóm cài đặt trên Sidebar, **BẮT BUỘC phải thực hiện lệnh inspect DOM (như evaluate lấy CSS) và chụp ảnh màn hình xác thực ngay lập tức** rồi mới được phép click chuyển tiếp sang tương tác với nhóm cài đặt kế tiếp. Nghiêm cấm tuyệt đối việc click liên tục một mạch qua nhiều thuộc tính mà không có bất kỳ bước kiểm tra DOM/CSS trung gian nào.
  - **Cách Verify DOM**: Sử dụng câu lệnh evaluate trong preview iframe để trích xuất các thuộc tính CSS thực tế của block (như `width`, `height`, `justify-content`, `background-color`, `opacity`, `border-radius`, `box-shadow`, `padding`, `margin`) để in ra log hoặc đối chiếu chính xác.
  - **Lý do**: Đôi khi trên giao diện trực quan (UI), các thay đổi này có thể bị che khuất bởi các phần tử khác, hoặc giá trị thay đổi quá nhỏ (ví dụ: border 1px, opacity 99%, radius 2px) không thể nhận biết rõ ràng bằng mắt thường qua screenshot. Việc kiểm tra thuộc tính CSS thực tế trong DOM là phương pháp verify chính xác nhất.

- **Sự động thích ứng của Agent (Adaptive UI Rule)**:
  - Giao diện của Web Builder có thể thay đổi động (thêm hoặc bớt một số cài đặt tùy thuộc vào loại block hoặc phiên bản cập nhật). Ví dụ: Mục căn lề (Align) đôi khi ngoài Horizontal Align còn có thêm Vertical Align ở bên trên, hoặc một số nút cài đặt được gom nhóm lại hoặc ẩn hiện khác đi.
  - **Bắt buộc**: Agent/Subagent không được sử dụng tọa độ cứng nhắc một cách mù quáng. Phải luôn inspect DOM của Sidebar, tự động thích ứng (adapt) để định vị và tương tác chính xác với tất cả các control đang hiển thị thực tế trên giao diện.

### 1.3. Khám phá và Kiểm thử Toàn diện Cài đặt (3 Tầng Settings)

- **Kiểm tra sâu 3 tầng cài đặt**: Đối với mỗi setting phức tạp (có các subsetting và sub-subsetting con), **PHẢI** click vào và cấu hình/kiểm tra toàn bộ 3 tầng để đảm bảo cover đầy đủ tính năng:
  - _Tầng 1 (Main Setting)_: Nhấp vào control chính (Ví dụ: Border).
  - _Tầng 2 (Sub-setting)_: Lựa chọn các kiểu hoặc kích thước (Ví dụ: Border Thickness, Border Style, Border Side).
  - _Tầng 3 (Sub-sub-setting)_: Cấu hình giá trị cụ thể hoặc custom (Ví dụ: Nhập số pixel custom, chọn màu sắc cụ thể).
- _Ngoại lệ_: Các trường hợp subsetting trùng lặp không có sự khác biệt về mặt chi tiết logic (ví dụ: nhiều nút chọn màu sắc cùng dùng chung một Color Picker) thì không cần kiểm thử lặp đi lặp lại tất cả các chip màu, chỉ cần chọn một vài mẫu đại diện.

## 2. Quy chuẩn kiểm thử chi tiết cho từng loại Thiết lập (Settings Playbook)

Khi thực hiện kiểm thử thiết bị trên Sidebar (Settings Panel), **PHẢI** gom tất cả các cài đặt thành một quy chuẩn đồng bộ và kiểm thử đầy đủ, chi tiết từng loại thuộc tính như dưới đây:

### 2.1. Căn lề (Align)

- **Quy tắc kiểm thử**: **PHẢI** lần lượt click chọn và kiểm chứng ngoài Preview **toàn bộ các tùy chọn căn lề** (Left - Trái, Center - Giữa, Right - Phải) có sẵn của block.
- **Xác thực**: Đối chiếu xem dải phân cách/nội dung block có di chuyển tương ứng sang Trái, Giữa, Phải ngoài Preview canvas hay không. Cấm tuyệt đối việc chỉ click chọn đại diện một tùy chọn rồi bỏ qua.

### 2.2. Chiều rộng (Width) & Chiều cao (Height)

- **Quy tắc kiểm thử**:
  1. **Đơn vị (Unit)**: Nhấp thử và kiểm tra các đơn vị đo khác nhau (nếu có dropdown chọn đơn vị như `px`, `%`, `auto`).
  2. **Trị số (Value)**: Click focus ô nhập số ➔ Nhấn `Ctrl + A` ➔ Phím `Backspace`/`Delete` để xóa sạch giá trị cũ ➔ Gõ giá trị số mới (ví dụ: Width `100%`, Height `10px`) ➔ **Nhấn phím `Enter`** để kích hoạt Vue reactivity.
  3. **Verify Preview**: Kiểm tra dải phân cách/nội dung block có dày lên đúng số pixel đã gõ (ví dụ: 10px) và chiều rộng giãn ra đúng tỷ lệ phần trăm (ví dụ: 100%) ngoài Preview.

### 2.3. Màu nền (Background)

- **Quy tắc kiểm thử**:
  1. **Tab Color (Màu sắc)**: Chọn tab Color, click bảng chọn màu (Color Picker).
     - **Thanh trượt Hue (Sắc độ)**: Kéo/click di chuyển thanh trượt Hue để đổi màu sắc khác nhau.
     - **Thanh trượt Alpha/Opacity (Độ trong suốt)**: **Bắt buộc tương tác di chuyển thanh trượt opacity** nằm ngay dưới Hue để verify bóng mờ.
     - **Mã màu Hex & Độ mờ số**: Nhập thử mã màu Hex mới (ví dụ: `#6B5C5C`) và trị số phần trăm độ mờ (ví dụ: `81`), sau đó nhấn `Enter`.
  2. **Tab Image (Ảnh nền)**: **Bắt buộc click chuyển sang tab Image** bên cạnh tab Color để kiểm tra giao diện tải ảnh nền và các tùy chọn căn lề ảnh nền đi kèm (nếu có).
  3. **Verify Preview**: Đối chiếu màu nền và độ mờ thực tế hiển thị ngoài Preview.

### 2.4. Viền (Border) - 3 Tầng nâng cao

- **Quy tắc kiểm thử**:
  1. **Tầng 1 (Kích hoạt popover)**: Click vào biểu tượng/ô cấu hình Border để mở bảng lựa chọn Border Popover.
  2. **Tầng 2 (Thiết lập kiểu dáng)**: Lần lượt chọn đầy đủ **Border Thickness** (S, M, L hoặc nhập số px custom), **Border Style** (Solid, Dashed, Dotted, v.v.), và **Border Side** (All, Top, Bottom, Left, Right).
  3. **Tầng 3 (Chọn màu viền)**: Click Color chip trong Border Popover để chọn màu sắc viền đại diện.
  4. **Verify Preview**: Kiểm tra đường viền bao quanh block hiển thị đúng độ dày, kiểu nét vẽ và màu sắc đã cài đặt.

### 2.5. Bo góc (Radius) & Độ mờ (Opacity)

- **Quy tắc kiểm thử**:
  1. Nhấp focus ô Radius hoặc Opacity visible trên Sidebar.
  2. Nhấn `Ctrl + A` ➔ Phím `Backspace`/`Delete` để xóa sạch giá trị cũ.
  3. Gõ giá trị số mới (ví dụ: Radius `12`, Opacity `50`).
  4. **Nhấn phím `Enter`** để kích hoạt Vue reactivity.
  5. **Verify Preview**: Kiểm tra xem các góc của block có bo cong tròn (Radius) và toàn bộ block có mờ đi 50% (Opacity) ngoài Preview hay không.

### 2.6. Đổ bóng (Shadow)

- **Quy tắc kiểm thử**:
  1. **Kiểu bóng**: Thử đầy đủ **cả 3 kiểu bóng** có sẵn: `None` (không bóng), `Soft Shadow` (bóng mềm - icon thứ 2), và **`Hard Shadow` (bóng cứng - icon thứ 3)**.
  2. **Kích thước (Size)**: Nhấp thử đầy đủ cả 3 kích thước **S**, **M**, và **L** để kiểm chứng độ phủ bóng ngoài Preview.
  3. **Hướng bóng (Direction)**: Click vào dropdown Direction để chọn thử các hướng bóng khác nhau (ví dụ: `Bottom Right`, `Top Right`, `Top Left`, v.v.).
  4. **Verify Preview**: Đối chiếu hiệu ứng bóng đổ, kích thước và hướng bóng thực tế phản ánh chính xác ngoài Preview canvas.

### 2.7. Khoảng cách (Padding & Margin)

- **Quy tắc kiểm thử**:
  - Thử thay đổi khoảng cách cả 4 cạnh riêng biệt (Top, Right, Bottom, Left) hoặc chung.
  - Nhập số ➔ **Nhấn phím `Enter`** cho từng ô.
  - **Verify Preview**: Xác nhận vùng đệm khoảng cách ngoài Preview canvas giãn ra chính xác theo số px đã nhập.

### 2.8. Kiểu hiển thị / Layout (Dropdown/Select Type)

- **Quy tắc kiểm thử**:
  - Lần lượt click chọn **từng** tùy chọn trong dropdown/select (ví dụ minh họa: `Avatar only`, `Avatar & Text`, `Text only` của Account block; hoặc các kiểu layout tương tự ở các block khác).
  - **Kiểm tra ràng buộc logic ẩn/hiện**: Xác nhận khi chọn một tùy chọn nhất định thì các cấu hình con không liên quan phải tự động ẩn đi trên Sidebar (ví dụ: chọn `Text only` thì ẩn `Icon size`, chọn Border là `None` thì ẩn `Border Color`) để giao diện gọn gàng.
  - **Verify Preview**: Xác thực cấu trúc của block ngoài Preview thay đổi tương ứng.

---

## 3. Chiến thuật tương tác nâng cao (Interaction Strategy)

### 3.1. Dọn dẹp môi trường (Cleanup)

- **MANDATORY**: Ngay sau khi vào Web Builder, kiểm tra xem có block cùng loại tồn tại không. Nếu có, click vào để hiển thị Quick Bar, chọn **Delete**, rồi nhấn **Save** để dọn dẹp môi trường trước khi chạy test case mới.

### 3.2. Đóng Popover/Dropdown trong Sidebar

- Để đóng các popover hoặc danh sách lựa chọn trong tab Content/Design, click vào **BLOCK TITLE** (Tiêu đề block ở trên cùng Sidebar), **KHÔNG** bấm nút quay lại để tránh bị chuyển tab ngoài ý muốn.

### 3.3. Kéo thả Reorder & Thao tác Quick Bar

- **Reorder chính xác**: Khi thay đổi thứ tự (reorder) các item trong danh sách (ví dụ: member pages):
  - **Bắt buộc** nhấn giữ chuột chính xác vào biểu tượng 6 dấu chấm (drag handle `.widget-select__reorder-icon` hoặc `[data-testid="reorder-handle"]`).
  - **Không** nhấn giữ ở giữa hàng/item row để tránh hệ thống hiểu nhầm thành hành động click chọn/edit.
- **Quick Bar**: Khi click vào block trên Canvas để hiện Quick Bar, thực hiện các action theo thứ tự: Move Up/Down ➔ Duplicate ➔ Hide. Hành động **Delete** luôn thực hiện cuối cùng của bộ test.

---

## 4. Quy tắc Báo cáo trung thực (Reporting & Integrity)

### 4.1. Tuyệt đối không báo cáo PASS khống

- **Nguyên tắc trung thực**: Nếu Subagent chưa thực hiện thao tác tương tác thực tế thành công (ví dụ: mới chỉ click focus vào ô nhập Opacity/Radius nhưng chưa gõ giá trị thực tế, hoặc chưa ấn chọn Option `Text only` để verify), thì **BẮT BUỘC** phải báo cáo trường hợp đó là **FAIL** hoặc **SKIP (ghi rõ lý do chưa thực hiện)**. Tuyệt đối không được báo cáo PASS khống.
- **Xác thực kết quả gõ phím**: Sau khi gõ một giá trị, phải đối chiếu lại ảnh chụp màn hình hoặc kiểm tra DOM để chắc chắn giá trị gõ vào đã được nhận và Preview đã thay đổi tương ứng.

### 4.2. Cấu trúc báo cáo file .toml

Mỗi lần thực thi test phải xuất báo cáo ra file `.toml` nằm trong thư mục `test_reports/` theo định dạng: `test_reports/execution_report_<block_name>_<timestamp>.toml`.

---

## 5. Danh sách các lỗi thường gặp (Common Pitfalls)

- **Stale Element**: Web Builder thường re-render Iframe. Hãy click lại block nếu thấy selector không nhận diện được.
- **Loading State**: Đợi icon Save (mây lưu trạng thái) hoàn thành việc lưu trước khi chuyển đổi trang.
