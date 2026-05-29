# Workflow Drift Report — `execute_test_block_wb.md`

**Date:** 2026-05-21  
**Scope:** Cross-check `.agent/workflows/execute_test_block_wb.md` vs SKILL refactor (2026-05-21)  
**Method:** Read-only — không sửa workflow hoặc SKILL  
**SKILLs added:** `execute_tc_for_block_wb` (Bước 1+2 rewrite), `drag-drop-block` (delta-id verify), `wb_block_cleanup` (re-purpose), `wb_dom_helper` (merge), `iframe_pointer_fix`, `save_spinner_wait`, `csv_tc_runner`  
**SKILLs deleted:** `qa_automation_engineer`, `ui_debug_agent`, `locator_healer_agent`

---

## Executive Summary

| Severity | Count |
| -------- | ----- |
| BLOCKING | 4     |
| MINOR    | 5     |

**Estimate effort fix:** ~45–60 phút. Workflow cần rewrite ~40% nội dung (khoảng 25–30 dòng thay đổi/bổ sung trong tổng 66 dòng). Phần cấu trúc (5 bước) giữ nguyên; chủ yếu là rewrite Bước 1, Bước 2 verify block, Bước 5 cleanup, và thêm SKILL reference đúng.

---

## Drift Detail

### DRIFT-01 — Mandatory SKILL sai tên + sai path

**Severity:** BLOCKING  
**Location:** Line 9  
**Stale text:**

```
Bạn PHẢI nạp và đọc kỹ nội dung của skill **`smart-locator-agent`**
(tại `.agent/skills/execute_tc_for_block_wb/SKILL.md`)
```

**Problems:**

1. Tên `smart-locator-agent` (hyphen) không khớp với SKILL directory `smart_locator_agent` (underscore). `smart_locator_agent` là SKILL sinh locator tổng quát, KHÔNG phải execution workflow.
2. Path `.agent/skills/execute_tc_for_block_wb/SKILL.md` trỏ đúng file nhưng SKILL đó là `execute_tc_for_block_wb`, không phải `smart-locator-agent`.
3. Kết quả: agent bị confused — tên và path trỏ hai SKILL khác nhau.

**Recommendation:** Edit — đổi thành:

```
Bạn PHẢI nạp và đọc kỹ nội dung của skill **`execute_tc_for_block_wb`**
(tại `.agent/skills/execute_tc_for_block_wb/SKILL.md`)
```

---

### DRIFT-02 — Bước 1 thiếu OS window CDP protocol

**Severity:** BLOCKING  
**Location:** Lines 22–25 (Bước 1 toàn bộ)  
**Stale text:**

```
2. Thiết lập Viewport `1920x1080` ngay lập tức.
```

**Problem:** Workflow chỉ đề cập viewport chung chung. SKILL `execute_tc_for_block_wb` § Bước 1 (verified 2026-05-21) quy định 2-step bắt buộc:

1. **OS window** via CDP `Browser.setWindowBounds` (Mac retina default = 1200×1252 outer — `playwright-cli resize` KHÔNG set OS window)
2. **CSS viewport** via `playwright-cli resize 1920 1080`
3. **Verify cả hai**: `window.innerWidth/outerWidth` phải đều = `1920x1080`

Thiếu bước này → OS window ở 1200×1252 → visual matching sai → SKILL `execute_tc_for_block_wb` Bước 1 verify sẽ fail.

**Recommendation:** Edit — Thêm 3 sub-step CDP + resize + verify vào Bước 1, cross-ref SKILL `execute_tc_for_block_wb` § "Bước 1".

---

### DRIFT-03 — Bước 2: `browser_subagent` không tồn tại

**Severity:** BLOCKING  
**Location:** Line 31  
**Stale text:**

```
Sử dụng tool `browser_subagent` hoặc `page.evaluate` để chạy script gỡ bỏ pointer-events overlay
```

**Problem:** `browser_subagent` không có trong MS Playwright CLI v0.1.13 verb inventory. SKILL `iframe_pointer_fix` quy định invoke đúng là:

```bash
playwright-cli run-code --filename=qe-testing-kit/.agent/skills/iframe_pointer_fix/fix.js
```

Agent theo workflow sẽ attempt gọi verb không tồn tại → crash hoặc hallucinate.

**Recommendation:** Edit — Thay bằng: "Invoke SKILL `iframe_pointer_fix` (file form: `playwright-cli run-code --filename=...fix.js`). Xem SKILL `iframe_pointer_fix` § How to invoke."

---

### DRIFT-04 — Bước 2: Verify block bằng count-delta, thiếu delta-id protocol

**Severity:** BLOCKING  
**Location:** Lines 33–35  
**Stale text:**

```
Thực hiện kéo thả (Drag & Drop) để thêm block vào một Section trống.
Xác nhận block đã xuất hiện trong **Layers panel** và trên **Canvas**.
```

**Problem:** Verify bằng "xuất hiện trong Layers panel" = count-based (absolute count), đã bị replace bởi delta-id protocol. SKILL `execute_tc_for_block_wb` § "Baseline Snapshot" và SKILL `drag-drop-block` § "Verify sau drop" đều quy định:

1. Snapshot baseline `[data-block-id]` TRƯỚC drag
2. Drag
3. Snapshot after → diff → lấy `newStandalone`
4. Đánh giá `newStandalone.length`: 1=PASS, 0=FAIL, >1=over-drop

Lý do thay đổi: count-based confuse nested template artifacts (featured_products chứa nested divider → count tổng tăng dù TC không drag thêm — RETRO #3 nth collision). Verify "Layers panel" cũng không reliable vì nested block cũng show trong Layers.

**Recommendation:** Edit — Thay toàn bộ verify step bằng delta-id workflow 4 bước, cross-ref SKILL `drag-drop-block` § "Verify sau drop" và SKILL `execute_tc_for_block_wb` § "Baseline Snapshot".

---

### DRIFT-05 — Bước 3: Save không có `save_spinner_wait` gate

**Severity:** MINOR  
**Location:** Line 43–44  
**Stale text:**

```
Nhấn **Save** (nếu cần).
Mở bản Preview Storefront hoặc link SF thực tế.
```

**Problem:** Không có gate chờ Save hoàn tất trước khi mở SF. SKILL `save_spinner_wait` là bắt buộc sau mỗi `click --ref <save-ref>` (xem SKILL `execute_tc_for_block_wb` § Common Pitfalls "Loading State"). Thiếu gate → SF render bản chưa publish → false negative.

**Recommendation:** Edit — Thêm sau "Nhấn Save": "→ Invoke SKILL `save_spinner_wait` (gate tối đa 10s trước khi mở SF)."

---

### DRIFT-06 — Bước 4: "Iframe Fix" không reference SKILL đúng tên

**Severity:** MINOR  
**Location:** Line 58  
**Stale text:**

```
Nếu gặp Overlay chặn click, chạy lại script Iframe Fix.
```

**Problem:** Không reference SKILL `iframe_pointer_fix` theo tên canonical. Agent có thể improvise script thay vì load SKILL file chuẩn.

**Recommendation:** Edit — Đổi thành "→ Re-invoke SKILL `iframe_pointer_fix`."

---

### DRIFT-07 — Bước 5 step 1: Cleanup-first anti-pattern (vi phạm TC isolation)

**Severity:** BLOCKING  
**Location:** Line 63  
**Stale text:**

```
Xóa block test để dọn dẹp môi trường (nếu không phải case Delete).
```

**Problem:** Đây là cleanup-first anti-pattern, vi phạm TC isolation principle (CLAUDE.md § Locked decisions):

- "KHÔNG có pre-cleanup side-effect"
- "TC reset bằng `playwright-cli goto $TEST_BUILDER_URL` (WB không persist unsaved blocks)"
- SKILL `wb_block_cleanup` frontmatter: "Default: KHÔNG invoke. Invoke chỉ khi TC contract yêu cầu Delete rõ ràng"
- SKILL `execute_tc_for_block_wb` § "Reset state giữa TC": "KHÔNG invoke `wb_block_cleanup` làm pre-condition tự động"

Nếu agent follow workflow line 63, sẽ invoke cleanup giữa TC → vi phạm scope → over-delete → test environment corrupt.

**Recommendation:** Edit — Thay bằng:

```
Reset state: `playwright-cli dialog-accept` → `playwright-cli goto $TEST_BUILDER_URL`
(WB không persist unsaved blocks — reload = fresh state).
Invoke SKILL `wb_block_cleanup` CHỈ khi TC contract yêu cầu Delete rõ ràng
(vd TC_05 "Test Delete block") hoặc end-of-suite cleanup manual.
```

---

### DRIFT-08 — Không mention `csv_tc_runner` làm primary entry point

**Severity:** MINOR  
**Location:** Workflow header / Bước 3  
**Problem:** `csv_tc_runner` là SKILL orchestrate end-to-end một block test suite từ CSV. Workflow không đề cập, khiến user/agent không biết dùng SKILL nào khi "chạy CSV block X".

**Recommendation:** Edit — Thêm note ở đầu workflow hoặc Bước 3: "Khi user yêu cầu chạy toàn bộ CSV block, invoke SKILL `csv_tc_runner`."

---

### DRIFT-09 — Không mention `wb_dom_helper` (SKILL mới thay thế ui_debug_agent + locator_healer_agent)

**Severity:** MINOR  
**Location:** Bước 4 (Error handling)  
**Problem:** `wb_dom_helper` là SKILL mới merge từ `ui_debug_agent` và `locator_healer_agent` (đã deleted). Khi step fail do locator bị stale/broken, workflow chỉ nói "chụp ảnh màn hình" mà không hướng dẫn dùng `wb_dom_helper` Mode 2 (reactive heal).

**Recommendation:** Edit — Thêm vào Bước 4: "Nếu locator bị stale/broken, invoke SKILL `wb_dom_helper` Mode 2 — Reactive heal."

---

## Checklist: deleted SKILLs vẫn còn reference?

| Deleted SKILL            | Có trong workflow? | Verdict  |
| ------------------------ | ------------------ | -------- |
| `qa_automation_engineer` | Không              | ✅ Clean |
| `ui_debug_agent`         | Không              | ✅ Clean |
| `locator_healer_agent`   | Không              | ✅ Clean |

Không có reference trực tiếp đến 3 SKILL đã deleted. Rủi ro chính là gián tiếp: khi agent cần debug locator, workflow (Bước 4) chưa hướng dẫn SKILL thay thế (`wb_dom_helper`) → agent có thể tự improvise hoặc lookup tên cũ → DRIFT-09.

---

## Fix Priority Order

1. **DRIFT-01** (Mandatory SKILL line) — sửa trước, 1 line, unblock toàn bộ session
2. **DRIFT-02** (OS window CDP) — Bước 1, ~10 lines thêm
3. **DRIFT-04** (delta-id verify) — Bước 2, rewrite ~6 lines
4. **DRIFT-03** (browser_subagent) — Bước 2, 1 line
5. **DRIFT-07** (cleanup anti-pattern) — Bước 5, rewrite ~3 lines
6. **DRIFT-05, DRIFT-06, DRIFT-08, DRIFT-09** — MINOR, bundle vào cùng PR fix
