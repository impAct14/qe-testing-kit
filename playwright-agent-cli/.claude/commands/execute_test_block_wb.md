---
description: Quy trình thực thi automation test cho các Block trong Web Builder (ShopBase/PrintBase). Đảm bảo vượt qua các rào cản về Iframe, Overlay và tương tác mượt mà.
---

# Workflow: Thực thi Automation Test cho Block Web Builder

Workflow này được thiết kế để hướng dẫn Agent thực hiện các bộ test case (CSV) cho từng block cụ thể trong môi trường Web Builder, đảm bảo tính ổn định cao và xử lý được các đặc thù kỹ thuật (Iframe, Drag & Drop).

**BẮT BUỘC (MANDATORY SKILL):** Bạn PHẢI nạp và đọc kỹ nội dung của skill **`execute_tc_for_block_wb`** (tại `.agent/skills/execute_tc_for_block_wb/SKILL.md`) trước khi bắt đầu thực hiện tác vụ này.

**Entry orchestrator cho CSV suite:** Khi user yêu cầu chạy toàn bộ CSV của một block, invoke SKILL **`csv_tc_runner`** (tại `.agent/skills/csv_tc_runner/SKILL.md`) làm entry point — SKILL này parse CSV → step plan → invoke verbs theo từng TC, đồng thời enforce self-fix loop rule.

## ⚠️ Lưu ý quan trọng

- Luôn chạy ở viewport **1920x1080** (cả OS window via CDP `Browser.setWindowBounds` lẫn CSS viewport via `playwright-cli resize` — xem SKILL `execute_tc_for_block_wb` § Bước 1).
- Phải invoke SKILL **`iframe_pointer_fix`** trước khi tương tác với Preview.
- Các test case về Toolbar (Duplicate, Move, Delete) luôn chạy cuối cùng.

---

## Các bước thực hiện

### Bước 1: Khởi tạo và Đăng nhập

1. Truy cập URL Web Builder do người dùng cung cấp.
2. **Thiết lập Viewport `1920x1080` — BẮT BUỘC 2-step protocol** (chi tiết: SKILL `execute_tc_for_block_wb` § Bước 1):
   - **(a) OS window** via CDP `Browser.setWindowBounds` qua `playwright-cli run-code` (default Chromium trên Mac retina mở ở 1200×1252, KHÔNG phải 1920×1080).
   - **(b) CSS viewport** via `playwright-cli resize 1920 1080`.
   - **(c) Dual-verify** qua `playwright-cli eval`: `window.outerWidth/outerHeight` và `window.innerWidth/innerHeight` phải **đều = 1920×1080**. Nếu outer < 1920×1080 → re-run (a); nếu inner ≠ 1920×1080 → re-run (b).
3. Thực hiện đăng nhập (nếu yêu cầu) và đợi trang Web Builder load hoàn toàn (Layer panel và Preview hiển thị).

### Bước 2: Chuẩn bị môi trường Test (Recon)

1. Kiểm tra danh sách các Test Case từ file CSV.
2. Tìm kiếm block cần test trong panel **Insert (+)**.
3. **Inject Iframe Fix Script**: Invoke SKILL **`iframe_pointer_fix`** (BẮT BUỘC inline form qua `playwright-cli run-code "<async page => {...}>"`, KHÔNG dùng `--filename` vì file `fix.js` đã bị xóa per F4 fix 2026-05-24) để gỡ bỏ pointer-events overlay trên `#preview`. Xem SKILL [iframe_pointer_fix](../skills/iframe_pointer_fix/SKILL.md) § "How to invoke (BẮT BUỘC inline, KHÔNG dùng file)" để get inline script chuẩn.
4. **Baseline snapshot TRƯỚC khi drag**: Capture list mọi `[data-block-id]` trong `#preview` iframe (id + component + parentBlockId + sectionId + isStandalone) — chi tiết script: SKILL `execute_tc_for_block_wb` § "Baseline Snapshot". Lưu vào biến `baseline`.
5. Thực hiện kéo thả (Drag & Drop) để thêm block vào một Section trống. Tham chiếu SKILL **`drag-drop-block`** cho drop strategy chi tiết.
6. **Verify bằng delta-id protocol** (KHÔNG verify bằng Layers panel / Canvas count):
   - Snapshot lại sau drag → `after`.
   - Diff: `newBlocks = after.filter(b => !baseline.find(x => x.id === b.id))`; `newStandalone = newBlocks.filter(b => b.isStandalone && b.component === '<name>')`.
   - `newStandalone.length === 1` → PASS. Dùng `[data-block-id="${newStandalone[0].id}"]` làm scope root cho mọi verify settings.
   - `length === 0 && newBlocks.length > 0` → drop landed inside container/template → FAIL.
   - `length > 1` → over-drop, verify first instance only.
   - `length === 0 && newBlocks.length === 0` → drag không trigger → re-invoke `iframe_pointer_fix` và retry (max 3 lần per `csv_tc_runner` rule).

### Bước 3: Thực thi các Test Case (Execution)

Lặp lại các bước sau cho từng Test Case trong danh sách (orchestrate qua SKILL **`csv_tc_runner`** khi chạy full CSV):

1. **Verify Default / Design / Content**:
   - Tương tác với Sidebar bên trái (Tab Content/Design).
   - Thay đổi các giá trị bên tab Design, phải thay đổi cả những giá trị con theo testcase.
   - Kiểm tra thay đổi hiển thị trên Preview (trong iframe `#preview`) — ưu tiên verify DOM/CSS trước UI visual.
2. **Verify Storefront (SF)**:
   - Nhấn **Save** (nếu cần).
   - **Gate**: Invoke SKILL **`save_spinner_wait`** (gate tối đa 10s — đợi cloud icon dừng xoay) trước khi mở SF. Bỏ qua gate → SF render bản chưa publish → false negative.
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
- Nếu gặp Overlay chặn click, re-invoke SKILL **`iframe_pointer_fix`**.
- Nếu locator bị stale/broken (snapshot ref expired, element re-render), invoke SKILL **`wb_dom_helper`** Mode 2 (Reactive heal) để inspect DOM + tái sinh locator chính xác.
- Nếu timeout quá 1 phút, skip case và ghi rõ lý do.

### Bước 5: Tổng hợp và Báo cáo

1. **Reset state giữa TC (KHÔNG cleanup-first)**: TC isolation principle (xem `qe-testing-kit/CLAUDE.md` § Locked decisions) — reset bằng:
   ```bash
   playwright-cli dialog-accept    # pre-arm accept beforeunload
   playwright-cli goto "$TEST_BUILDER_URL"
   ```
   WB không persist unsaved blocks → reload = fresh state. Nhanh + sạch hơn cleanup và tôn trọng scope TC.
   Invoke SKILL **`wb_block_cleanup`** **CHỈ KHI** TC contract yêu cầu Delete rõ ràng (vd `TC_05` "Test Delete block") hoặc end-of-suite cleanup manual. Default: KHÔNG invoke.
2. Xuất báo cáo ra file `.toml` theo định dạng: `test_reports/execution_report_<block_name>_<timestamp>.toml`.
3. Tóm tắt kết quả cho người dùng: Tổng số case Pass/Fail/Skip.
