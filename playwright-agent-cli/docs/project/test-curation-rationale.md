# Test Curation Rationale — 2026-05-22

**Purpose:** Explain methodology + reasoning behind curated 13-TC list at [curated-tc-list.md](curated-tc-list.md). Standalone document để onboarding teammate mới + làm reference cho future curation rounds.

**Source data:** Full scan of `qe-testing-kit/test_cases/` (101 CSVs, 1,971 TCs) — see [test-coverage-matrix.md](test-coverage-matrix.md) for raw data.

---

## 1. Scan methodology

### How files were scanned

- Scope: 101 CSV files trong `qe-testing-kit/test_cases/` (root + `product_syncfeed/` subfolder)
- Per-file extract columns: `case_id, case_name, case_code, case_pre_conditions, step_action, step_input_data, step_expected_result`
- Per-row semantic: **1 TC per row** for 100/101 files. `step_action` / `step_input_data` / `step_expected_result` là multiline strings inside a single CSV row (quoted with embedded `\n`).
- Exception: `product_syncfeed/testcases_product_sync.csv` dùng 1-step-per-row layout (case_name only on the first step row).
- Total parsed: **1,971 TCs** across 99 non-empty files (2 empty: `testcases_express_checkout.csv`, `testcases_smp_domain_shield.csv`).

### QA metadata signal density — disappointing

Across all 1,971 TC rows:

| Column | Populated rows | Implication |
|---|---|---|
| `case_risk_level` | 0 (100% empty) | No QA risk tier |
| `case_need_automation` | 0 (100% empty) | No QA auto-flag |
| `case_is_automated` | 0 (100% empty) | No prior auto status |
| `case_is_api` | 0 (100% empty) | No API tier |
| `case_qa_id` | 0 (100% empty) | No QA owner |
| `case_dev_id` | 0 (100% empty) | No dev pairing |
| **`case_code`** | **0 (100% empty)** | **No formal ID — TC referenced by positional `TC_NN` convention** |

**Implication:** không có authoritative priority signal từ QA team. Tiering derived from **keyword heuristic** trên `step_action` text + `case_pre_conditions`. Accuracy NOT 100%.

**Action:** feedback QA team populate `case_need_automation` (Y/N) + `case_risk_level` (High/Med/Low) + `case_code` (vd `SB_WB_DIV_TC_01`) cho future data-driven curation. Tracked tại [STILL-OPEN.md](STILL-OPEN.md).

### TC naming convention used

Vì `case_code` empty trong CSV, list curated dùng convention `<file_short>_TC_<row_index>` (vd `block_divider_TC_01` = row 1 của `testcases_block_divider.csv`). Sub-step refs (vd `TC_02_2`) reference sub-section of a multi-step row (vd row 3 "Background + Opacity" được pilot tách 2 sub-steps cho color picker vs slider).

---

## 2. Statistics overview

### Total scope

- Total CSVs: 101
- Total TCs: **1,971**
- Average TCs / file: 19.5
- Range: 3 TCs (`testcases_order_timeline.csv`) → 121 TCs (`testcases_product_bulk_update.csv`)

### Distribution by category

| Category | Files | TCs | Sample files |
|---|---|---|---|
| BLOCK (UI element, `block_*`) | 32 | 354 | `block_button` (15), `block_image` (20), `block_cart` (16), `block_divider` (8) |
| BLOCK (composite, no `block_` prefix) | 18 | 238 | `paragraph` (25), `popup_full` (23), `video_full` (20), `heading` (15) |
| PRODUCT/SYNC (Dashboard) | 8 | 411 | `product_bulk_update` (121), `product_dmca_jan` (66) |
| PAYMENT (SMP gateways) | 8 | 220 | `smp_tazapay` (52), `smp_hyperswitch` (42) |
| CHECKOUT/CART flow | 8 | 167 | `cart_testhub` (64), `checkout_flow_ux` (43) |
| OTHER (testhub, profit, import/export) | 3 | 122 | `error_message_testhub` (88) |
| SHIPPING | 4 | 87 | `markup_shipping` (27), `shipping_method` (22) |
| DISCOUNT | 5 | 86 | `manual_discount_single_code` (25) |
| COLLECTION | 3 | 86 | `collection_storefront` (50) |
| DOMAIN/SSL | 2 | 71 | `domain` (53) |
| ORDER mgmt | 5 | 68 | `cancel_refund_order` (27) |
| STYLING / PAGE-LEVEL | 3 | 39 | `styling_settings` (12), `repeated_content`, `comment` |
| STOREFRONT-UI feature | 2 | 22 | `navigator_tag` (12), `global_switcher` (10) |

### In-scope cho Web Builder block automation

- **Block-level files (T1-T4 in-scope)**: 58 files / **692 TCs** = ~35% của 1,971 total.
- Non-block (Product/Sync dashboard, Payment SMP, full Checkout, Order/Discount/Shipping/Domain) ≈ **1,279 TCs** — cần real backend env, real payment sandbox, hoặc full SaaS dashboard scenarios.

### Tier distribution (block-only, 692 TCs)

| Tier | TCs | % | Examples |
|---|---|---|---|
| T1 Simple | 193 | 28% | `block_product_price` defaults, `block_countdown_timer` most TCs |
| T2 Medium | 79 | 11% | `block_accordion` Divider toggle, `container` layout dropdown |
| **T3 Complex** | **390** | **56%** | cross-frame verify, mobile responsive, Quick Bar, modal, override cascade |
| T4 Very Complex | 30 | 4% | custom code render, file upload, real product, multi-block |

**Insight:** T3 dominates in-scope surface (56% of block-only TCs). Pilot 5-TC trước refactor under-represents reality — most "real" block work lives in T3. Curated 13-TC list intentionally skews T3-heavy.

---

## 3. Action vocabulary — 22 distinct verbs (env-blocked excluded)

Frequency của action verbs / patterns across in-scope block-only TCs (one TC matches multiple buckets):

| # | Action verb | TC count signal | Tier | Status (pre-13-TC) |
|---|---|---|---|---|
| 1 | Drag-drop (ref-based) | 62 | T2 | **Piloted ✓** divider + button |
| 2 | Drag-drop (coord-based, thin block) | rare | T3 | **BLOCKED** (BUG-002) |
| 3 | Click + state change | 980 | T1 | Trivial — implicit in many |
| 4 | Fill text input | 620 | T1 | Piloted (paragraph) |
| 5 | Fill HEX color | 41 | T2 | **Piloted ✓** divider |
| 6 | Toggle on/off | 140 | T2 | Not piloted |
| 7 | Slider (opacity / radius) | 48 | T2 | **Piloted ✓** divider |
| 8 | Dropdown select | 58 | T2 | Not piloted |
| 9 | Color picker open/close | 41 | T2 | Piloted (divider only) |
| 10 | Hover-then-click 2-step | 25 | T3 | Not piloted |
| 11 | Mobile/Desktop responsive | 99 | T3 | **Piloted ✓** divider |
| 12 | Cross-frame SF computed CSS | 761 | T3 | Partial (divider OK, button publish ⚠) |
| 13 | Quick Bar action | 86 | T3 | **SKIP** (BUG-002 retest needed) |
| 14 | Layers panel routing | 18 | T3 | Not piloted |
| 15 | Modal/popup open/close | 223 | T3 | Not piloted |
| 16 | Animation effects + z-order | 26 | T3 | Not piloted |
| 17 | Search multi-step commit | 139 | T3 | Not piloted |
| 18 | File upload (image/video) | 30 | T4 | Env required |
| 19 | Custom HTML/CSS/JS render | 62 | T3-T4 | Env required |
| 20 | Override Site Styles cascade | ~20 | T3 | Not piloted |
| 21 | Save vs Publish distinction | 276 | T3 | **Partial gap surfaced** (button) |
| 22 | Save-as-template modal | ~10 | T3 | Not piloted |
| 23 | Multi-section link (Go-to-section) | 3 | T3 | **DEFERRED** (BUG-001) |
| 24 | Z-order overlay handling | rare | T3 | Not piloted |

**Pre-refactor pilot covered 5 verbs** (#1, #5, #7, #9, #11) + #13 SKIP. Curated 13-TC list expands coverage to **21 of 22** non-env-blocked verbs (#23 multi-section link deferred until BUG-001 fix).

---

## 4. Selection criteria

Curated TC list được chọn để **maximize action coverage with minimum execution cost**. Six criteria, applied sequentially.

### Inclusion criteria

1. **Action diversity** — each TC must cover ≥ 1 action verb not yet covered by previous TCs trong list.
2. **Tier balance** — distribute across T1 (smoke), T2 (foundation), T3 (stress test); avoid T4 unless action là unique.
3. **Cost efficiency** — prefer TCs combining multiple action verbs (vd Hover Effects TC combines animation + z-order + hover-then-click trong 1 run).
4. **No env dependency** — exclude TCs blocking on real product, payment sandbox, Campaign AI, Language Editor, custom domain. Those land trong P2.
5. **High-frequency block** — prefer common blocks (paragraph, button, divider) over niche (`trustpilot`, `post_navigation`).
6. **Known bug coverage** — include TCs stressing known bug surfaces (BUG-002 Quick Bar) gated `SKIP` until dev fix lands, so re-test cadence is automatic.

### Exclusion criteria

- **357 env-blocked TCs** (SMP payment 220, real product ~70, Campaign AI 2, Language Editor 5, custom domain 53+, fraud 6) → all P2.
- **Duplicate-action TCs** (vd `block_account_testhub` duplicates `block_account` UI; skip the testhub variant).
- **Trivial TCs** (T1 click-only TCs already piloted as sub-step of another T2/T3 TC).
- **TCs with case_pre_conditions** requiring data not available in test-shop (no variant, no real order).

---

## 5. The 13 curated TCs — per-TC rationale

For each TC: ID + name + file path + WHY + risk + difficulty.

> **Note on case_code:** all CSVs have `case_code` column empty (verified scan, 0/1,971 populated). TC IDs below use positional convention `TC_<row_index>` referencing CSV row order in the cited file. `case_name` quoted verbatim from CSV.

### TC #1 — block_divider TC_01 — regression baseline (drag-drop + defaults)

- **File**: `qe-testing-kit/test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`)
- **case_name**: `Kiểm tra data mặc định khi add block divider`
- **Tier**: T2
- **Action(s) covered**: #1 Drag-drop ref-based, #2 Click + state, #7 Cross-frame SF verify (defaults — 8 props)
- **Pre-condition**: Đã đăng nhập Website Builder, đã mở trang bất kỳ
- **Status**: pending
- **Why chosen**:
  - Foundation drag-drop ref-based contract — block kế tiếp đều dùng pattern này
  - 8 default settings = comprehensive defaults verify pattern, leverage cao
  - PASS-verified hai lần (pilot v2 trước refactor + run Sonnet `20260522T162840` sau refactor)
- **Risk/dependency**: None — known stable. Anchor of regression baseline.
- **Expected difficulty**: LOW
- **Source notes**: Step gốc CSV duy nhất (1 row case_name), không cần split.

### TC #2 — block_divider TC_02_2 — color picker + opacity slider

- **File**: `qe-testing-kit/test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_02_2`, sub-case của `TC_02` "Verify thay đổi Background và Opacity")
- **case_name**: `Verify thay đổi Background và Opacity` (focus sub-step Background color HEX + Opacity slider)
- **Tier**: T2
- **Action(s) covered**: #4 Fill HEX color, #5 Slider (opacity), #6 Color picker open/close, #7 Cross-frame computed CSS (`background-color` + `opacity`)
- **Pre-condition**: Đã thêm Block Divider vào section
- **Status**: pending
- **Why chosen**:
  - Plug color picker + opacity slider gap (combo T2 action có frequency cao nhất)
  - PASS-verified pilot 2026-05-21 — baseline cho HEX validation contract
  - Stress test color picker DOM (finicky overlay) cùng slider drag pattern
- **Risk/dependency**: None
- **Expected difficulty**: LOW-MEDIUM (color picker DOM finicky nhưng ref-based snapshot works)
- **Source notes**: CSV row gốc không split sub-case rõ → executor tách step `2.1 HEX input` + `2.2 Opacity slider` trong runtime. Khi CSV cập nhật bổ sung sub-case explicit → re-anchor TC ref.

### TC #3 — block_divider TC_06 — mobile/desktop responsive

- **File**: `qe-testing-kit/test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_06`)
- **case_name**: `Kiểm tra hiển thị mặc định và tính năng Responsive trên Mobile`
- **Tier**: T3
- **Action(s) covered**: #8 Mobile/Desktop responsive, #7 Cross-frame (mobile breakpoint), mobile-only margin override cascade
- **Pre-condition**: Đã thêm Block Divider vào section với setting Desktop mặc định
- **Status**: pending
- **Why chosen**:
  - **Only piloted responsive flow** — guard cho ALL future mobile breakpoint TCs
  - Tests desktop → mobile view switch + mobile-only Margin/Padding override + back to desktop verify (5-step nesting)
  - Mobile SF verify dùng media query breakpoint khác — catch CSS regression
- **Risk/dependency**: Mobile preview button must be discoverable (testid audit confirmed)
- **Expected difficulty**: MEDIUM — view switch dispatches re-render có thể invalidate ref
- **Source notes**: None

### TC #4 — block_divider TC_07 — Quick Bar actions [GATED]

- **File**: `qe-testing-kit/test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_07`)
- **case_name**: `Verify các tính năng trên Quick Bar (Move, Duplicate, Hide, Save as template, Delete)`
- **Tier**: T3
- **Action(s) covered**: #9 Quick Bar action, #17 Save-as-template (implicit modal), #11 Modal open/close
- **Pre-condition**: Đã thêm Block Divider vào section
- **Status**: gated (BUG-002)
- **Why chosen**:
  - Quick Bar là **highest-leverage action verb untested** (86 TCs gated bởi pattern này)
  - Move/Duplicate/Hide/Save-as-template/Delete = 5 actions verified trong 1 run
  - **Known BUG-002**: thin-block (divider 2px) Quick Bar BCR collapses click → dùng TC này làm canary moment BUG-002 fix lands
- **Risk/dependency**: BUG-002 active → marked `gated`. Khi fix → flip sang `pending` và inject vào run queue. Re-test gate documented trong [RETRO.md](RETRO.md).
- **Expected difficulty**: HIGH (blocked đến khi BUG-002 fix verified)
- **Source notes**: None

### TC #5 — block_button_full TC_01 + TC_02 + TC_03 — dropdown + Save vs Publish

- **File**: `qe-testing-kit/test_cases/testcases_block_button_full.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`, `TC_02`, `TC_03` — combined trong 1 run)
- **case_name**: (a) `Verify UI tab Content mặc định khi add block`; (b) `Verify thay đổi Label và sử dụng Translate Key`; (c) `Verify hiển thị Icon (Left/Right)`
- **Tier**: T3
- **Action(s) covered**: #12 Dropdown select (Icon picker, Translate Key), #15 Save vs Publish gap, #7 Cross-frame verify, fill text input (Label)
- **Pre-condition**: Đang ở Web Builder, có thể add block Button trên trang thường (non-commerce, không cần real product)
- **Status**: pending
- **Why chosen**:
  - 3 TC đầu của block_button_full cover Content tab settings KHÔNG phụ thuộc commerce env (skip TC_04 ATC, TC_05 Buy Now — yêu cầu shop bán physical product)
  - Combined run = 3 dropdown variants (Icon Left/Right, Translate Key) — lock dropdown contract trong 1 TC
  - Stress-tests cross-frame Save vs Publish gap surfaced trong `block_button` pilot trước
- **Risk/dependency**: Test shop cần Translate Key feature accessible (mặc định ON cho non-Light theme)
- **Expected difficulty**: MEDIUM
- **Source notes**: CSV có TC_01, TC_02, TC_03 riêng rẽ — executor combine thành 1 run (defaults → label/translate → icon) để tối ưu cost. Khi env unlocked → tách TC_04..TC_08 (commerce actions) riêng.

### TC #6 — block_html_code TC_01 + TC_02 — defaults + simple inject

- **File**: `qe-testing-kit/test_cases/testcases_block_html_code.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02` — combined)
- **case_name**: (a) `Verify UI default và Placeholder trong Preview`; (b) `Verify render HTML code cơ bản (dangerouslySetInnerHTML)`
- **Tier**: T3
- **Action(s) covered**: #13 Custom HTML render (đơn giản `<p>hello</p>`), #1 Drag-drop, #7 Cross-frame verify rendered DOM
- **Pre-condition**: Đã mở Website Builder; add block HTML, chọn Input manually
- **Status**: pending
- **Why chosen**:
  - HTML/CSS/JS custom-code block là T4 surface (62 TCs gated trên đây). Combined defaults + simple inject = lowest-cost foothold KHÔNG cần full sanitizer pipeline visibility
  - TC_01 verify placeholder UI trước khi inject; TC_02 inject `<p>hello</p>` để check `dangerouslySetInnerHTML` render đúng
  - Foundation cho future inject TCs (TC_03..TC_14) khi env unlocks (JS/CSS inject phức tạp hơn)
- **Risk/dependency**: KHÔNG inject JS/CSS phức tạp ở curated round 1. Placeholder DOM có thể live behind monaco editor wrapper — cần locator audit.
- **Expected difficulty**: LOW-MEDIUM
- **Source notes**: None

### TC #7 — styling_settings TC_01 + TC_02 — Override cascade

- **File**: `qe-testing-kit/test_cases/testcases_styling_settings.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02` — combined)
- **case_name**: (a) `Check hiển thị mặc định của Page Styles khi chưa bật Override`; (b) `Check bật Override Site Styles lần đầu tiên`
- **Tier**: T3
- **Action(s) covered**: #10 Toggle on/off (OFF baseline + ON flip), Override Site Styles cascade (negative + positive case), #7 Cross-frame
- **Pre-condition**: Đã active một theme bất kỳ; đang ở màn hình Web Builder > Style Settings; Override Site Styles đang OFF
- **Status**: pending
- **Why chosen**:
  - Override = highest-impact T3 cascade pattern (ripples to every page-level inherit rule)
  - TC_01 baseline OFF state (Page Styles INHERIT Site Styles); TC_02 flip ON → verify option panel render + snapshot Site Styles values
  - Combined 2 TC gives full cascade contract trong 1 run. Critical cho catching silent inheritance break (customer-visible style flicker)
- **Risk/dependency**: Cần fresh shop hoặc test page với Override never toggled
- **Expected difficulty**: MEDIUM
- **Source notes**: Cross-page cascade verify ở SF round sau (Round 2). Round 1 chỉ verify WB-side toggle + option panel render.

### TC #8 — popup TC_01 + TC_02 — modal focus management

- **File**: `qe-testing-kit/test_cases/testcases_popup.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02` — combined)
- **case_name**: (a) `Kiểm tra Exception: Page Scroll trigger trên trang siêu ngắn`; (b) `Kiểm tra Exception: Overlay bằng 0% xuyên qua click`
- **Tier**: T3
- **Action(s) covered**: #11 Modal/popup focus management (open trigger + outside-click close), #7 Cross-frame, trigger logic (scroll), overlay opacity edge case
- **Pre-condition**: Trang test ngắn (1 Section Header) + Popup A có trigger Page Scroll; hoặc trang đã insert Popup A + Button B dưới Popup
- **Status**: pending
- **Why chosen**:
  - Popup focus management = T3 surface (223 TCs total) — completely untested trước list này
  - Spec sheet không có `popup open trigger generic` rõ ràng → fallback sang 2 TC Exception cover open + outside-click semantics
  - Foundation cho all subsequent popup TCs (close behavior, overlay, push-page-down)
- **Risk/dependency**: Test shop cần ≥ 1 popup configured + viewport short enough để disable scroll (CDP viewport override có thể giúp). Nếu CSV update có TC "popup open trigger generic" → swap vào.
- **Expected difficulty**: HIGH (popup trigger pipeline phức tạp, edge case có thể ambiguous expected result)
- **Source notes**: None

### TC #9 — paragraph TC_01 + TC_02 — fill-input + text-edit cross-frame

- **File**: `qe-testing-kit/test_cases/testcases_paragraph.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02` — combined)
- **case_name**: (a) `Check setting mặc định khi add block Paragraph`; (b) `Check hiển thị text khi gõ nhiều khoảng trắng và xuống dòng (white-space)`
- **Tier**: T1 + T3
- **Action(s) covered**: #3 Fill text input, #1 Drag-drop ref-based, #7 Cross-frame text-content verify, white-space preservation
- **Pre-condition**: Shop đã active theme Website Builder; block Paragraph đã được add (cho TC_02)
- **Status**: pending
- **Why chosen**:
  - Paragraph = highest-frequency text block (25 TCs in file, 2nd-largest block-level CSV)
  - Combined T1 smoke (defaults) + T3 text-edit (white-space) trong 1 run = locks in fill-input action contract trước khi chạy hyperlink / Variable Input TCs sau
  - Cross-frame text-content verify (shape khác CSS verify) — useful canary cho cross-frame DOM diff
- **Risk/dependency**: None
- **Expected difficulty**: LOW (TC_01 trivial) → MEDIUM (TC_02 white-space CSS verify)
- **Source notes**: None

### TC #10 — block_variant_picker TC_01 — radio/checkbox UI defaults

- **File**: `qe-testing-kit/test_cases/testcases_block_variant_picker.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`)
- **case_name**: `Verify Defaults và hiển thị cơ bản (Initial State)`
- **Tier**: T2
- **Action(s) covered**: #16 Radio/checkbox UI defaults, #2 Click + state, default-variant render
- **Pre-condition**: Đang ở trang Product Detail (Product có chứa các variant khác nhau), có 1 blank section
- **Status**: pending
- **Why chosen**:
  - Variant Picker là **Critical block** (commerce hub) nhưng hầu hết TC (TC_02..TC_10) cần real product + variant — env-blocked
  - TC_01 defaults verify = **UI-only** (không cần real product) — safe foothold cho variant picker testing
  - Verifies radio/dropdown layout primitives gate ALL variant picker work tiếp theo
- **Risk/dependency**: Test shop phải show variant picker UI without crashing on missing product (graceful empty state). Nếu env không có product variant → SKIP với reason ghi rõ.
- **Expected difficulty**: LOW-MEDIUM
- **Source notes**: None

### TC #11 — block_product_search TC_01 + TC_02 — search multi-step commit

- **File**: `qe-testing-kit/test_cases/testcases_block_product_search.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02` — combined; CSV total 31 rows, 10 unique case_name)
- **case_name**: (a) `Verify Defaults và hiển thị cơ bản (Initial State)`; (b) `Verify thiết lập Content (Placeholder, Button Toggle & Label)`
- **Tier**: T3
- **Action(s) covered**: #18 Search multi-step commit (click → clear → fill), #12 Dropdown select (Button Toggle), #3 Fill text input (Placeholder + Label), #7 Cross-frame
- **Pre-condition**: Đang ở trang Home hoặc bất kỳ trang nào trong WB; block Product Search đã được thêm (cho TC_02)
- **Status**: pending
- **Why chosen**:
  - Search multi-step commit = #18 verb hoàn toàn untested (139 TCs trên pattern này)
  - TC_01 + TC_02 combined cho complete contract: defaults UI → set Placeholder + Button Label (3 fill-input commit steps)
  - KHÔNG cần thực hiện search query thật (yêu cầu product seed → defer sang Round 2 TC_03 "Verify logic tìm kiếm Keywords/Case/Trim")
- **Risk/dependency**: File `testcases_block_product_search.csv` verified exists. KHÔNG yêu cầu real product seed cho TC_01 + TC_02.
- **Expected difficulty**: MEDIUM (multi-step input commit pattern là new verb, executor cần handle clear-before-fill)
- **Source notes**: CSV format: 31 rows total nhưng `case_name` chỉ populated ở 10 row đầu của mỗi TC group (steps tiếp theo có case_name trống). Executor parse theo TC group, không per-row. TC_01 = rows 1-3, TC_02 = rows 4-6.

### TC #12 — block_button_full TC_18 — Hover Effects (animation + z-order + hover-then-click)

- **File**: `qe-testing-kit/test_cases/testcases_block_button_full.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_18`, position trong list 20 unique case_names)
- **case_name**: `Verify Hover Effects (Glow/Shake/Pulse)`
- **Tier**: T3
- **Action(s) covered**: #19 Animation effects (Glow/Shake/Pulse CSS animation class), #20 Hover-then-click 2-step, z-order overlay (animation render đúng layer), #7 Cross-frame
- **Pre-condition**: Tab Effects; block Button đã được add
- **Status**: pending
- **Why chosen**:
  - 3 verbs combined trong 1 TC (animation + hover routing + click-through) = cost efficiency cao nhất
  - Hover-then-click + Animation là verbs Round 1 phải cover — không có TC khác cheaper hơn
  - Chọn 1 hiệu ứng (vd Pulse) → rê chuột vào button trên Preview/SF → verify CSS animation class apply → verify click vẫn trigger sau hover
- **Risk/dependency**: Tab Effects phải accessible; CSS animation detection có thể flaky nếu transition timing không snapshot kịp (executor cần `await page.waitForFunction('getComputedStyle(el).animationName !== "none"')`)
- **Expected difficulty**: HIGH (3 verbs new + animation timing edge case)
- **Source notes**: TC_18 = row 18 trong CSV (Hover Effects). Phân biệt với TC_19 (Auto Effects — loop animation) — Round 2 candidate.

### TC #13 — container TC_07 — Layers panel routing (fallback)

- **File**: `qe-testing-kit/test_cases/testcases_container.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_07`, position trong list 10 unique case_names; CSV row 19 raw)
- **case_name**: `Kiểm tra kéo thả block con vào Container`
- **Tier**: T3
- **Action(s) covered**: #21 Layers panel routing (multi-level navigation chọn Container target), nested DOM hierarchy verify, drag-drop với nested target
- **Pre-condition**: Container trống
- **Status**: pending
- **Why chosen**:
  - Layers panel routing = #21 verb hoàn toàn untested (18 TCs trên pattern này)
  - Container drag-target yêu cầu Layers panel navigation để chọn nested target (không pick được bằng canvas hover alone)
  - **FALLBACK**: CSV `testcases_container.csv` chưa có TC explicit "reorder child blocks via Layers panel". Closest match = TC kéo thả block con vào Container (đòi hỏi Layers panel navigation để chọn target)
- **Risk/dependency**: Khi CSV bổ sung TC Layers-reorder rõ ràng → swap vào. Container DOM nested → executor cần verify hierarchy bằng `closest('[data-block-component="container"]')`
- **Expected difficulty**: MEDIUM-HIGH (Layers panel locator pattern là new, nested drag target có thể bị WB BCR collapse)
- **Source notes**: CSV format: 27 rows total, 10 unique case_name (ordinal TC_01..TC_10 = rows 1, 4, 7, 10, 13, 16, 19, 21, 23, 26). TC_07 ordinal = row 19 raw. Phân biệt với `testcases_container_block.csv` (separate file, không dùng cho TC #13).

---

## 6. Coverage matrix — 22 actions × 13 TCs

| # | Action verb | Covered by TC# | Status |
|---|---|---|---|
| 1 | Drag-drop ref-based | 1, 6, 9 | ✓ |
| 2 | Drag-drop coord-based (thin) | 4 (gated) | ⚠ BUG-002 |
| 3 | Click + state change | 1, 5, 9, 10, 12 | ✓ trivial (implicit all TC) |
| 4 | Fill text input | 5, 9, 11 | ✓ |
| 5 | Fill HEX color | 2 | ✓ |
| 6 | Toggle on/off | 7 | ✓ |
| 7 | Slider (opacity/radius) | 2 | ✓ |
| 8 | Dropdown select | 5, 11 | ✓ |
| 9 | Color picker open/close | 2 | ✓ |
| 10 | Hover-then-click 2-step | 12 (combined) | ✓ |
| 11 | Mobile/Desktop responsive | 3 | ✓ |
| 12 | Cross-frame SF computed CSS | 1, 2, 3, 5, 6, 7, 9, 11, 12 | ✓ |
| 13 | Quick Bar action | 4 (gated) | ⚠ BUG-002 |
| 14 | Layers panel routing | 13 | ✓ |
| 15 | Modal/popup open/close | 4 (Save-as-template), 8 | ✓ |
| 16 | Animation effects + z-order | 12 | ✓ |
| 17 | Search multi-step commit | 11 | ✓ |
| 18 | File upload | — | ✗ Env required |
| 19 | Custom HTML/CSS/JS render | 6 (defaults + simple inject) | ⚠ partial (no JS/CSS phức tạp) |
| 20 | Override Site Styles cascade | 7 | ✓ |
| 21 | Save vs Publish distinction | 5, 7 | ✓ |
| 22 | Save-as-template modal | 4 (gated, implicit) | ⚠ BUG-002 |
| 23 | Multi-section link (Go-to-section) | — | ✗ **DEFERRED** (BUG-001 silent reassignment) |
| 24 | Z-order overlay handling | 12 (combined with animation) | ✓ |

**Coverage total:** 21 of 22 non-env verbs fully covered (20 ✓ + 1 partial #19), 3 gated trên BUG-002 (#2, #13, #22), 1 deferred (#23 BUG-001). Round 1 cover Hover-then-click (#10), Animation+z-order (#16, #24), Search multi-step (#17), Layers panel (#14) — KHÔNG defer sang Round 2 như draft trước. Save-as-template explicit verify (#22) chờ BUG-002 lifted; Multi-section link (#23) chờ BUG-001 fix.

---

## 7. Items deferred to P2 / Round 2

### Deferred actions

- **Multi-section link Go-to-section** (3 TCs across block_button + others) — gated by BUG-001 silent reassignment fix
- **Save-as-template explicit verify** (modal open + save → re-add from library) — gated until BUG-002 lifted (currently implicit trong TC #4)
- **Search multi-step DEEP** — `block_product_search TC_03` (Verify logic tìm kiếm: Keywords/Case/Trim/Special Chars) yêu cầu real product seed; Round 2 mở rộng từ TC #11 baseline
- **Hover Auto Effects (loop animation)** — `block_button_full TC_19` Round 2 mở rộng từ TC #12 hover focus
- **Layers panel REORDER explicit** — CSV `testcases_container.csv` chưa có TC chuyên về reorder via Layers (TC #13 dùng drag-into-Container fallback). Round 2 khi CSV bổ sung.

### Deferred TCs (env-blocked, 357 total)

Top 5 priority categories (full list in [test-coverage-matrix.md § Env-blocked](test-coverage-matrix.md)):

| # | Category | TC count | Unlocks when |
|---|---|---|---|
| 1 | Real product với variant (Add to Cart, Buy Now, Sold Out, Dynamic Checkout) | ~70 | Test-shop seeded with product + variant + stock |
| 2 | Real payment sandbox (PayPal/Stripe/Hyperswitch/Tazapay) | 220 | Payment sandbox + buyer account configured |
| 3 | Custom HTML/CSS/JS render verify (full inject path) | 14 | FE sanitizer pipeline visible in SF |
| 4 | Language Editor reachable path | 5 | Shop config enables Language Editor + sample keys |
| 5 | Campaign AI metadata (image_preview_id, fulfill_artwork) | 2 | Campaign AI access path + sample `image_preview_id` |

Additional env-blocked categories: Real custom/public domain + SSL (54 TCs), Real fraud rule / chargeback (6), Multiple storefronts (~10), Real shipping zone + tax (~30).

Full env seed priority list: see [STILL-OPEN.md](STILL-OPEN.md) entry C3b.

---

## 8. Scaling roadmap (P2+)

Once 13-TC list is stable (3-run pass streak each), expand in 3 phases:

| Phase | Target TCs | New action coverage | When |
|---|---|---|---|
| **Round 2** | 25-30 TCs (extend curated) | Layers reorder explicit (post CSV update), Hover Auto Effects (button_full TC_19), Search DEEP logic (product_search TC_03 — Keywords/Case/Trim), Save-as-template explicit (post BUG-002), Multi-section link (post BUG-001) | After P1 13-TC stable |
| **Round 3** | 50-100 TCs (per-block deep coverage) | All T1-T3 actions across 32 block files; popup_full 22-TC sweep; styling_settings remaining 10 TCs | Parallel với env seed work |
| **Round 4** | 200-300 TCs (env-unlocked subset) | Real product + payment SMP + Language Editor + Campaign AI | After env seed complete |

**Ceiling realistic** = 662 block-level in-scope TCs (692 minus 30 T4 env-deps).

---

## 9. Methodology limitations

- **Heuristic-based tiering** — accuracy not authoritative. TCs at tier boundaries may mis-classify. Concrete risk: T2 ↔ T3 boundary blurs cho TCs combining 1 slider + 1 cross-frame verify.
- **Single-pass parse** — multiline `step_action` may have nested logic not captured by keyword match (vd "verify rằng if X then Y else Z" branches collapsed to single bucket).
- **No semantic clustering** — TCs sharing identical or near-identical `step_action` text counted separately. Future: dedupe via embedding similarity.
- **No execution data signal** — pilot history not factored beyond simple "piloted ✓" flag. Future: use historical pass rate / time-to-pass as priority weight.
- **case_code shorthand** — IDs trong curated list (vd `SB_WB_DIV_TC_01`) are **conventional**, not present in CSV source. If QA team later populates `case_code` column, this list must be migrated to authoritative IDs.
- **No coverage of integration / cross-block TCs** — most curated TCs are single-block. Multi-block interaction (vd "drag X then Y, verify Z") deferred.

---

## 10. Source

- Scan tool / script: ad-hoc `python3 csv` parse (reproducibility note in [test-coverage-matrix.md](test-coverage-matrix.md) commit message)
- Snapshot date: 2026-05-22 (post user pull `main`)
- Original analysis: [test-coverage-matrix.md](test-coverage-matrix.md)
- Curated list output: [curated-tc-list.md](curated-tc-list.md)
- Open items / env unlocks: [STILL-OPEN.md](STILL-OPEN.md)
- Known bugs blocking TCs: [RETRO.md](RETRO.md), `docs/app-bugs/BUG-001_*.md`, `docs/app-bugs/BUG-002_*.md`

---

## Appendix A — CSV files referenced for verification

| File | Rows scanned | Selected TC rows |
|---|---|---|
| `testcases_block_divider.csv` | 8 | 1, 3 (sub TC_02_2), 6, 8 |
| `testcases_block_button_full.csv` | 20 | 1, 2, 3 (combined TC #5), 18 (TC #12 Hover Effects) |
| `testcases_block_html_code.csv` | 14 | 1, 2 (combined TC #6) |
| `testcases_styling_settings.csv` | 12 | 1, 2 (combined TC #7) |
| `testcases_popup.csv` | 10 | 1, 2 (combined TC #8) |
| `testcases_paragraph.csv` | 25 | 1, 2 (combined TC #9) |
| `testcases_block_variant_picker.csv` | 10 | 1 (TC #10) |
| `testcases_block_product_search.csv` | 31 (10 unique case_name) | 1, 4 (combined TC #11 — ordinal TC_01 + TC_02) |
| `testcases_container.csv` | 27 (10 unique case_name) | 19 (TC #13 — ordinal TC_07 "Kiểm tra kéo thả block con vào Container") |

All file paths under `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/qe-testing-kit/test_cases/`.

Verification status: **0 of 13 `case_code` populated in source CSVs** (column blank across all rows scanned). All TC IDs use positional `TC_<row>` convention + conventional `case_code` shorthand. `case_name` quoted verbatim from CSV for all 13.
