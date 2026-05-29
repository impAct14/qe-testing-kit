# Skill: Execute Test Cases for Web Builder Blocks

Skill này cung cấp các hướng dẫn chuyên sâu và các đoạn mã hỗ trợ (scripts) để thực thi automation test cho các khối (blocks) bên trong môi trường Web Builder của ShopBase.

## Bước 1: Khởi tạo (BẮT BUỘC trước mọi TC)

**Set OS window AND CSS viewport — cả hai 1920×1080 (verified 2026-05-21).**

`playwright-cli open --headed` (v0.1.13) **không có flag** `--window-size` / `--viewport`. Default OS window trên Mac retina mở ở **1200×1252** (outer), không phải 1920×1080. `playwright-cli resize <w> <h>` chỉ gọi `page.setViewportSize(...)` — set CSS viewport (cái page JS/CSS nhìn thấy), KHÔNG resize OS window. Phải chain 2 bước:

1. **OS window** (qua CDP `Browser.setWindowBounds` — không có verb wrapper trong v0.1.13):
   ```bash
   playwright-cli run-code "async page => {
     const session = await page.context().newCDPSession(page);
     const { windowId } = await session.send('Browser.getWindowForTarget');
     await session.send('Browser.setWindowBounds', { windowId, bounds: { left: 0, top: 0, width: 1920, height: 1080, windowState: 'normal' } });
   }"
   ```
2. **CSS viewport**:
   ```bash
   playwright-cli resize 1920 1080
   ```
3. **Verify cả hai** (BẮT BUỘC trước khi proceed):
   ```bash
   playwright-cli eval "() => ({ inner: window.innerWidth + 'x' + window.innerHeight, outer: window.outerWidth + 'x' + window.outerHeight })"
   ```
   Expected: `{ "inner": "1920x1080", "outer": "1920x1080" }`. Nếu `outer < 1920×1080` → bước 1 đã fail, re-run CDP. Nếu `inner ≠ 1920×1080` → bước 2 đã fail, re-run `resize`.

**Phân biệt khái niệm — đừng dùng lẫn:**

- **OS window** = `window.outerWidth × outerHeight` = kích thước cửa sổ Chromium ở cấp OS, là cái human nhìn thấy trên màn hình. Chỉ resize được qua CDP `Browser.setWindowBounds` hoặc Chromium launch flag `--window-size=W,H` (cần config file `.playwright/cli.config.json` → `browser.launchOptions.args`).
- **CSS viewport** = `window.innerWidth × innerHeight` = `document.documentElement.client*` = vùng render mà page JS/CSS/media-query nhìn thấy, quyết định breakpoint Desktop ↔ Mobile và layout của block. `playwright-cli resize` set cái này (gọi `page.setViewportSize`). Verify `"1920x1080"` từ `window.innerWidth` CHỈ xác nhận CSS viewport, không xác nhận OS window — phải verify cả hai.

KHÔNG phụ thuộc viewport / window mặc định của daemon (drift giữa các session, khác nhau giữa máy dev và CI).

## . Lưu ý quan trọng

- **Tuyệt đối KHÔNG click vào block để add**: Block chỉ có thể thêm bằng drag-add workflow trong SKILL `drag-drop-block`. Không dùng `playwright-cli drag`, không dùng `dragTo()`, và không tự đổi sang strategy khác khi chưa qua loop cap/retro.
- **DOM first** luôn ưu tiên tìm trong DOM để tìm element tương tác thay vì luôn luôn phải mở layer ra để tìm, đồng thời khi verify các thuộc tính css cũng ưu tiên DOM ( ví dụ sau khi đổi backgound color thì thay vì kiểm tra UI xem đúng không, hãy kiểm tra DOM trước xem css của thẻ đó có đúng không, nêu không thấy thì mới check UI)
- **Close popup** Các popup trong tab Content hay Design muốn đóng thì hãy ấn vào BLOCK TITLE TRONG SIDEBAR, không ấn nút quay về

## 1. Cơ chế Iframe & Overlay (Kỹ thuật cốt lõi)

Web Builder sử dụng một Iframe `#preview` để hiển thị trang web. Phía trên Iframe này thường có các lớp `div` vô hình (overlay) để bắt sự kiện kéo thả. Điều này khiến các công cụ automation click nhầm vào overlay thay vì vào element bên trong Iframe.

### 📜 Iframe Fix Script (BẮT BUỘC)

Trước khi tương tác với bất kỳ phần tử nào bên trong `#preview`, bạn PHẢI inject đoạn script sau vào Top Frame qua `playwright-cli eval "<script>"` (hoặc `playwright-cli run-code` nếu `eval` có giới hạn độ dài chuỗi). Xem SKILL `iframe_pointer_fix` để biết chi tiết invoke + verification:

```javascript
(() => {
  const iframe = document.querySelector("#preview");
  if (iframe) {
    iframe.style.pointerEvents = "auto";
    const previewContainer = document.querySelector(".w-builder__preview");
    if (previewContainer) {
      previewContainer.querySelectorAll("div").forEach((el) => {
        const isAside = el.closest("aside") || el.tagName === "ASIDE";
        if (
          !isAside &&
          el.id !== "preview" &&
          !el.classList.contains("w-builder__preview-desktop")
        ) {
          el.style.pointerEvents = "none";
        }
      });
    }
    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      if (iframeDoc) {
        iframeDoc.querySelectorAll("div").forEach((el) => {
          el.style.pointerEvents = "auto";
        });
      }
    } catch (e) {
      console.error("Iframe access error:", e);
    }
  }
})();
```

## 2. Chiến thuật tương tác (Interaction Strategy)

### Baseline Snapshot (Delta Verify Pre-condition)

**Principle**: TC isolation — KHÔNG cleanup trang trước test trừ khi TC contract yêu cầu rõ Delete (xem CLAUDE.md § Locked decisions). Verify bằng **delta** trên `data-block-id` (chi tiết mechanism: `playwright-agent-cli/docs/design/block-identification.md`). Block tồn tại sẵn (nested template artifact hoặc TC trước thêm vào) KHÔNG động vào — chỉ verify trên block vừa thêm.

**Workflow:**

1. **Snapshot baseline TRƯỚC mọi action** — capture list mọi `[data-block-id]` trong `#preview` iframe (id + component + parentBlockId + sectionId + isStandalone):
   ```bash
   playwright-cli run-code "async page => {
     return await page.frameLocator('#preview').locator('body').evaluate(body => {
       return Array.from(body.querySelectorAll('[data-block-id]')).map(el => {
         const parentBlockEl = el.parentElement?.closest('[data-block-id]');
         return {
           id: el.dataset.blockId,
           component: el.dataset.blockComponent,
           parentBlockId: parentBlockEl?.dataset.blockId ?? null,
           sectionId: el.closest('[data-section-id]')?.dataset.sectionId ?? null,
           isStandalone: parentBlockEl === null,
         };
       });
     });
   }"
   ```
   Lưu output vào biến `baseline`.

2. **Thực hiện TC action** (drag-add, edit setting, click Save, v.v.).

3. **Snapshot after**: re-run script trên → `after`.

4. **Diff lấy block mới**:
   ```
   newBlocks = after.filter(b => !baseline.find(x => x.id === b.id))
   newStandalone = newBlocks.filter(b => b.isStandalone && b.component === '<name>')
   ```

5. **Verify rules**:
   - `newStandalone.length === 1` → PASS. Dùng `[data-block-id="${newStandalone[0].id}"]` làm scope root cho mọi verify settings (tránh RETRO #3 nth collision).
     - **Thin-block click strategy** (verified 2026-05-21 smoke): Với block có chiều cao nhỏ (divider 2px, spacer, separator…), click bằng abs_coord trên iframe có thể miss → mở settings panel sai. BẮT BUỘC dùng `frameLocator` + force:
       ```bash
       playwright-cli run-code "async page => {
         await page.frameLocator('#preview').locator('[data-block-id=\"${id}\"]').click({ force: true });
       }"
       ```
   - `newStandalone.length === 0` + `newBlocks.length > 0` → drop landed inside container/template → FAIL với reason `"drop landed inside <parentComponent> instead of standalone"`. KHÔNG cleanup.
   - `newStandalone.length > 1` → over-drop. Verify ONE (`newStandalone[0]`), ignore others. KHÔNG cleanup (vi phạm TC scope). Note `"over-drop detected, verified first instance"` trong report.
   - `newStandalone.length === 0 && newBlocks.length === 0` → drag không trigger. Re-inject `iframe_pointer_fix`, retry max 3 lần (xem `csv_tc_runner` self-fix rule).

### Reset state giữa TC

Dùng `playwright-cli goto $TEST_BUILDER_URL` để reset — WB KHÔNG persist unsaved blocks, reload = state fresh. Nhanh + sạch hơn cleanup, đồng thời tôn trọng TC isolation.

**BẮT BUỘC handle beforeunload dialog** (verified 2026-05-21 smoke): khi đã thêm block nhưng chưa Save, `goto` trigger Chrome "unsaved changes" confirm dialog. Phải accept dialog để reload thực sự chạy:

```bash
playwright-cli dialog-accept    # pre-arm để accept dialog tiếp theo
playwright-cli goto "$TEST_BUILDER_URL"
```

Hoặc gộp qua `run-code` với `page.on('dialog', d => d.accept())` trước khi gọi goto.

KHÔNG invoke `wb_block_cleanup` làm pre-condition tự động. Cleanup chỉ chạy khi TC contract yêu cầu Delete (vd TC_05 "Test Delete block") hoặc end-of-suite manual request.

### Drag & Drop Block

1. **Mở Insert Panel** (BẮT BUỘC — panel không open by default): click button `[data-testid="insert"]` ở top toolbar (vị trí ~X=82, Y=24). Snapshot trước để lấy ref ổn định: `playwright-cli snapshot` → tìm element có `testid="insert"` → `playwright-cli click <insert-ref>`. Panel hiện ra mới có thể search/drag.

   **Anti-pattern (cli-syntax, verified Sonnet SC-1 2026-05-22)**: KHÔNG dùng Playwright engine syntax với `playwright-cli click`:
   - ✗ `playwright-cli click testid=insert` → `Error: Unknown engine "testid"`
   - ✗ `playwright-cli click role=button[name=Insert]` → same engine error
   - ✓ `playwright-cli click e677` (ref từ snapshot)
   - ✓ `playwright-cli click "[data-testid=\"insert\"]"` (CSS form, quote properly cho shell)

   `playwright-cli` v0.1.13 chỉ accept ref hoặc CSS selector — engine prefix (`testid=`, `role=`, `text=`) chưa enable.
   Sau đó: nhấn vào ô search input rồi type block name (luôn clear ô input trước khi nhập). Dùng `playwright-cli fill <search-ref> "<name>"`.
   - **ĐỊNH VỊ CHÍNH XÁC NGUỒN KÉO (SOURCE BLOCK)**: Các block xuất hiện trong kết quả tìm kiếm ở side panel sẽ có thuộc tính `data-testid="tên block không ghi hoa"` (Ví dụ: tìm Divider thì block nguồn sẽ có `data-testid="divider"`). BẮT BUỘC phải lấy đúng ref của element này (qua `playwright-cli snapshot`) để làm nguồn (source) khi kéo thả, tránh kéo nhầm các element rác xung quanh.
2. Thực hiện drag-add bằng SKILL `drag-drop-block`. Skill này là single source cho DnD runtime; không copy lại sequence ở đây để tránh drift.
3. Trước khi thực hiện drag-add, đảm bảo đã chạy `Iframe Fix Script` (SKILL `iframe_pointer_fix`) thành công để bỏ chặn overlay.
4. **Verify**: Kiểm tra xem block có xuất hiện trong DOM của Iframe `#preview` hay không.
   - _Cách check DOM_: Các block trong DOM thường là thẻ `section`, chứa thuộc tính `data-block-component="tên block không ghi hoa"` (Ví dụ: Divider thì tìm `[data-block-component="divider"]`). Verify qua `frameLocator` (BẮT BUỘC — `#preview` là cross-origin SF subdomain, `contentDocument` returns null do SOP):
     ```bash
     playwright-cli run-code "async page => {
       const found = await page.frameLocator('#preview').locator('[data-block-component=\"<name>\"]').count();
       return found > 0;
     }"
     ```
     **Anti-pattern**: KHÔNG dùng `document.querySelector('#preview').contentDocument...` — cross-origin SOP block, returns null. Mirror rule `csv_tc_runner` § DOM snapshot.
   - Nếu tìm kiếm trong DOM không có thì mới kiểm tra sidebar (`playwright-cli snapshot` trên top frame).
   - Nếu sau khi Drag & Drop mà vẫn không thấy block trong DOM, hãy thực hiện lại bước 'Inject Iframe Fix Script' một lần nữa trước khi thử kéo thả lại.
   - [ ] **Storefront Verification**: Khi sinh test case, nếu hành động thay đổi setting ở Web Builder có ảnh hưởng đến hiển thị/hành vi của khách hàng, phải bổ sung bước kiểm tra trên Storefront (mở tab mới qua `playwright-cli tab-new <SF_URL>`, đọc CSS qua `eval`, sau đó `playwright-cli tab-close`) để đảm bảo dữ liệu được đồng bộ chính xác.

### Sidebar (Settings Panel)

- **Tab Content/Design**: Chuyển đổi qua lại bằng cách `playwright-cli click <tab-ref>` vào các tab có class chứa `w-builder__tabs`.
- **Vue v-model commit** (verified 2026-05-25 button_full TC_02 SC-1; also block_divider TC_06 PASS path): Sau `playwright-cli fill <ref> "value"`, sidebar input update DOM `.value` nhưng Vue v-model binding KHÔNG re-evaluate (KHÔNG fire `input`/`change` event). Preview iframe sẽ NOT update. **BẮT BUỘC** chain `press('Enter')` hoặc `press('Tab')` ngay sau `fill` để commit:
  ```bash
  playwright-cli fill <input-ref> "Shop Now"
  playwright-cli press <input-ref> Enter   # OR Tab
  ```
  Verify preview update qua frameLocator DOM (KHÔNG screenshot — visual quirk):
  ```bash
  playwright-cli run-code "async page => {
    return await page.frameLocator('#preview').locator('[data-block-id=\"<id>\"]').evaluate(el => el.textContent?.trim());
  }"
  ```
  Note: Pattern này áp dụng cho **mọi text input bound qua v-model** trong sidebar (Label, Width, Height, Margin, Padding, hex color text). Numeric stepper widget có thể auto-commit on blur, nhưng explicit press an toàn.
- **Selectors** (định vị qua `playwright-cli snapshot` rồi tương tác qua `playwright-cli click|fill <ref>`):
  - Input: `input[type="text"]`, `input[type="number"]`.
  - Toggle: `.w-builder__switch`.
  - Color Picker: `.w-builder__color-picker`.
    - **Hex input prerequisite** (verified 2026-05-25 block_divider_TC_02_2): Click chip swatch (`.w-builder__chip--color`) chỉ mở preset picker với 5 theme swatches. Để type hex code, BẮT BUỘC click rainbow Custom toggle TRƯỚC: `playwright-cli click "[data-testid=\"color-custom-toggle\"]"` → full picker với hex input mount. Alpha input cạnh hex (smaller, same row).
    - **Set hex pattern**:
      ```bash
      # Step 1: open chip
      playwright-cli click ".w-builder__chip--color"
      # Step 2: switch to custom picker mode
      playwright-cli click "[data-testid=\"color-custom-toggle\"]"
      # Step 3: type hex (use locator targeting hex input; coord fallback if testid missing)
      playwright-cli run-code "async page => {
        const hexInput = page.locator('[data-testid=\"color-custom-toggle\"]').locator('xpath=ancestor::*[contains(@class,\"w-builder__widget--background\")]//input[@type=\"text\"]').first();
        await hexInput.click();
        await page.keyboard.press('Control+a');
        await page.keyboard.type('6B5C5C');
        await page.keyboard.press('Enter');
      }"
      ```

### Quick Bar (Toolbar nổi)

- Khi `playwright-cli click <block-ref>` vào một block trên Canvas, một thanh toolbar sẽ xuất hiện.
- Selector thường là `.w-builder__quick-bar` hoặc các button nổi phía trên block.
- **Thứ tự**: Luôn test Duplicate/Move trước, Delete sau cùng.

## 3. Mobile Testing

- `playwright-cli click <mobile-icon-ref>` vào icon Mobile trên Top Bar (hoặc `playwright-cli resize <mobile-width> <mobile-height>` nếu cần force viewport).
- Web Builder sẽ resize vùng preview.
- Lưu ý: Một số thuộc tính như Margin/Padding có thể có giá trị khác nhau giữa Desktop và Mobile (Logic ghi đè).

## 4. Quy tắc Báo cáo (Reporting)

Mỗi lần chạy test phải xuất ra file `.toml` trong thư mục `test_reports/` với cấu trúc:

```toml
[info]bar
block_name = "Divider"
timestamp = "2026-05-13T10:00:00"
status = "PASS"

[[test_cases]]
id = "SB_WEB_BUILDER_BD_TC_01"
scenario = "Check default settings"
result = "PASS"
note = "Default width 50% confirmed."
```

## 5. Danh sách các lỗi thường gặp (Common Pitfalls)

- **Stale Element**: Web Builder thường re-render Iframe. Hãy re-inject Iframe Fix Script (SKILL `iframe_pointer_fix`) và `playwright-cli snapshot` lại để lấy ref mới nếu thấy click không ăn.
  - **Sidebar Vue re-render** (verified 2026-05-25 TC03 SC-1): Sau MỌI sidebar interaction làm thay đổi structure (tab switch Content↔Design, select option trong segmented widget, toggle switch, mở/đóng popover) → **BẮT BUỘC `playwright-cli snapshot` lại trước click kế tiếp**. Ref cũ trỏ DOM node đã detach trong Vue render cycle → `TimeoutError: element was detached from the DOM`. Anti-pattern: tái sử dụng ref `e1330` từ snapshot trước khi vừa click option `e1254` ở step trước.
- **Loading State**: Đợi icon Save (cloud icon) dừng xoay trước khi xem Storefront — dùng SKILL `save_spinner_wait` (không hard sleep).
- **Context Switch**: Luôn đảm bảo bạn đang interact với đúng frame (frameLocator `#preview`); v0.1.13 has no frame-* verbs — dùng `playwright-cli run-code "async page => { return await page.frameLocator('#preview').locator('body').ariaSnapshot(); }"`. KHÔNG fallback sang `document.querySelector('#preview').contentDocument` — `#preview` là cross-origin (SF subdomain) → SOP blocks, returns null. Always use `frameLocator`.
