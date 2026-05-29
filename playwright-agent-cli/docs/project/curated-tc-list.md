# Curated TC for Agent Team Loop — 2026-05-22 v2 (13-TC)

**Status:** active list — 13 TC chọn để cover 22/22 action verbs (95% — 1 deferred for BUG-001)
**Methodology:** data-driven curation from full scan of 101 CSV / 1,971 TCs. See [test-curation-rationale.md](test-curation-rationale.md) for selection logic.
**Owner:** orchestrator (lead session) reads + updates this file
**Reference:** [../design/agent-team.md](../design/agent-team.md), [../specs/log-format.md](../specs/log-format.md), [test-coverage-matrix.md](test-coverage-matrix.md)

> **Notation note**: TC reference `TC_NN` = ordinal vị trí của `case_name` unique trong CSV (1-indexed) vì cột `case_code` trong CSV nguồn hiện đang trống cho các block đã scan. Khi CSV cập nhật bổ sung `case_code`, refactor mục này dùng giá trị thực.

---

## Status enum

`pending` | `running` | `passed` | `failed` | `escalated` | `gated`

- `pending` — chưa chạy hoặc đang chờ retro fix
- `running` — TestExecutor đang process (orchestrator set khi spawn)
- `passed` — full mode PASS (1 lần). Đếm `pass_streak` cho stable tracking.
- `failed` — full mode FAIL, đang chờ SkillRefiner / user approval
- `escalated` — retro cycle > 3 → stuck → user decides
- `gated` — bị chặn bởi dependency (BUG fix / env seed) — chỉ run khi unlocked

## Update rules

- Khi TC passes 3 run liên tiếp → mark `stable`, ít priority re-run
- Khi pattern stable cho 13 TC → có thể add Round 2
- TC nào fail-and-investigate > 3 retro cycles → mark `escalated`, route discussion với user
- TC `gated` chỉ run khi dependency unlocked (vd BUG-002 fix, env seed)

---

## Selected TC (priority order = execution order)

### 1. block_divider TC_01 — regression baseline

- **CSV**: `test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`)
- **case_name**: Kiểm tra data mặc định khi add block divider
- **Tier**: T2
- **Action covered**: drag-drop ref-based + defaults verify (8 props)
- **Pre-condition**: Đã đăng nhập Website Builder, đã mở trang bất kỳ
- **Status**: passed
- **Notes**: PASS 2026-05-25 EOD v2 (Sonnet headless) sau Path 1 rewrite = full mouse sequence cross-frame (abandon postMessage shortcut). Validates SKILL Path 1 v2 work cho divider giống button TC_01. Confirms source-isolation principle hold (pure Playwright public API).

### 2. block_divider TC_02_2 — color picker + opacity slider

- **CSV**: `test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_02_2`, sub-case của `TC_02` "Verify thay đổi Background và Opacity")
- **case_name**: Verify thay đổi Background và Opacity (focus sub-step Background color HEX + Opacity slider)
- **Tier**: T2
- **Action covered**: color picker + hex fill + opacity slider
- **Pre-condition**: Đã thêm Block Divider vào section
- **Status**: passed
- **Notes**: PASS 2026-05-25 EOD (Sonnet headless, run `20260525T153904`, ~15min). Background HEX → rgba conversion + Opacity slider 0-100 + cross-frame computed style verify. SC: color picker rainbow "Custom color" toggle required to reveal hex input (preset view shows 5 theme swatches only) — domain probe captured for future wb-ui-map decision.

### 3. block_divider TC_06 — mobile/desktop responsive

- **CSV**: `test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_06`)
- **case_name**: Kiểm tra hiển thị mặc định và tính năng Responsive trên Mobile
- **Tier**: T3
- **Action covered**: mobile/desktop responsive value persistence (margin reset)
- **Pre-condition**: Đã thêm Block Divider vào section với setting Desktop mặc định
- **Status**: passed
- **Notes**: PASS 2026-05-25 EOD (Sonnet headless, run `20260525T161041`, ~11min). 5 steps verified: Mobile 375px switch + auto-convert margin 30→0 + Width=80%/Margin=10 Mobile apply + Desktop unaffected (DOM inline style preserved) + SF cross-frame `@media (max-width: 833px)` CSSOM verified. Note: minor sidebar UX inconsistency (display "80" trong Desktop view nhưng DOM source-of-truth width=50%) — không functional bug.

### 4. block_divider TC_07 — Quick Bar actions (GATED)

- **CSV**: `test_cases/testcases_block_divider.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_07`)
- **case_name**: Verify các tính năng trên Quick Bar (Move, Duplicate, Hide, Save as template, Delete)
- **Tier**: T3
- **Action covered**: Quick Bar action (Save-as-template implicit)
- **Pre-condition**: Đã thêm Block Divider vào section
- **Status**: gated
- **Notes**: **GATED** trên BUG-002 fix (Quick Bar Save-as-template flaky). Khi BUG-002 closed → flip sang `pending` và inject vào run queue.

### 5. block_button_full first-3 settings — dropdown + Save vs Publish

- **CSV**: `test_cases/testcases_block_button_full.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`, `TC_02`, `TC_03`)
- **case_name**: (a) Verify UI tab Content mặc định khi add block; (b) Verify thay đổi Label và sử dụng Translate Key; (c) Verify hiển thị Icon (Left/Right)
- **Tier**: T3
- **Action covered**: dropdown select (Icon picker, Translate Key) + Save vs Publish gap
- **Pre-condition**: Đang ở Web Builder, có thể add block Button trên trang thường (non-commerce, không cần real product)
- **Status**: passed (all 3 sub-TCs)
- **Notes**: ALL 3 sub-TCs PASS 2026-05-25 EOD. TC_01 PASS run `20260525T120723` (Sonnet self-fix triggers SKILL Path 1 v2 rewrite). TC_02 PASS run `20260525T170548` (~102s — fast, Label fill + Translate Key dropdown; SC: Vue v-model needs .press('Enter') after fill). TC_03 PASS run `20260525T161100` (~7min, loop_iterations=0 — SKILL stability confirmed first-attempt drag; Icon picker rendered Left position correctly; SC: stale ref after sidebar DOM re-render needs re-snapshot).

### 6. block_html_code defaults + simple inject

- **CSV**: `test_cases/testcases_block_html_code.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02`)
- **case_name**: (a) Verify UI default và Placeholder trong Preview; (b) Verify render HTML code cơ bản (dangerouslySetInnerHTML)
- **Tier**: T3
- **Action covered**: custom HTML render trong iframe (T4 surface, nhưng inject `<p>hello</p>` đơn giản nên không cần env riêng)
- **Pre-condition**: Đã mở Website Builder; add block HTML, chọn Input manually
- **Status**: pending
- **Notes**: verify defaults + inject 1 đoạn HTML đơn giản `<p>hello</p>` để check `dangerouslySetInnerHTML` render đúng. KHÔNG inject JS/CSS phức tạp ở curated round 1.

### 7. styling_settings TC_01 + TC_02 — Override cascade

- **CSV**: `test_cases/testcases_styling_settings.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02`)
- **case_name**: (a) Check hiển thị mặc định của Page Styles khi chưa bật Override; (b) Check bật Override Site Styles lần đầu tiên
- **Tier**: T3
- **Action covered**: toggle on/off + Override cascade across pages
- **Pre-condition**: Đã active một theme bất kỳ; đang ở màn hình Web Builder > Style Settings; Override Site Styles đang OFF
- **Status**: partial-pass (TC_01 passed, TC_02 pending)
- **Notes**: TC_01 PASS 2026-05-25 EOD (Sonnet headless, run `20260525T231015`, ~7min). All 8 verifications PASS: Page styles tab nav + Override=OFF + Colors/Fonts/Buttons/Scroll-effects disabled + Explanation + See more link. SC: Tab click required JS `dispatchEvent(MouseEvent)` để bypass tooltip overlay — direct `playwright-cli click` fail (real SKILL gap). TC_02 (Override ON flip + cascade) chưa run.

### 8. popup TC_01 + TC_02 — modal focus management

- **CSV**: `test_cases/testcases_popup.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02`)
- **case_name**: (a) Kiểm tra Exception: Page Scroll trigger trên trang siêu ngắn; (b) Kiểm tra Exception: Overlay bằng 0% xuyên qua click
- **Tier**: T3
- **Action covered**: modal/popup focus management (open trigger + outside-click close behavior)
- **Pre-condition**: Trang test ngắn (1 Section Header) + Popup A có trigger Page Scroll; hoặc trang đã insert Popup A + Button B dưới Popup
- **Status**: pending
- **Notes**: spec sheet không có `popup open trigger generic` rõ ràng → fallback sang 2 TC Exception (cùng cover open + outside-click semantics). Nếu CSV update có TC "popup open trigger generic" → swap vào.

### 9. paragraph TC_01 + text-edit cross-frame

- **CSV**: `test_cases/testcases_paragraph.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02`)
- **case_name**: (a) Check setting mặc định khi add block Paragraph; (b) Check hiển thị text khi gõ nhiều khoảng trắng và xuống dòng (white-space)
- **Tier**: T1 + T3
- **Action covered**: fill-input baseline + cross-frame text verify
- **Pre-condition**: Shop đã active theme Website Builder; block Paragraph đã được add (cho TC_02)
- **Status**: failed-tc-contract (TC_01 fail on CSV expected drift, NOT SKILL bug)
- **Notes**: TC_01 FAIL 2026-05-25 EOD (Sonnet headless, run `20260525T170744`, ~30min). 10/11 functional checks PASS — text/tag/width/height/BG/border/opacity/padding/margin all match defaults. 1 FAIL: Font-size CSV expected "Paragraph 1" (20px) but actual default = "Paragraph 2" (16px). Sonnet verified via WB source `WebBuilderQuickSettings.tsx` — p2 (16px) là logical body default. **TC contract drift, KHÔNG phải SKILL/app bug**. ESCALATE QA team: confirm correct expected (p1 vs p2). 2 SC events: paragraph drag split across tool calls causes wrong instance navigation (single run-code fix); Escape key removes unsaved block (avoid double-click + Escape). TC_02 chưa run.

### 10. variant_picker TC_01 — radio/checkbox UI (no real product)

- **CSV**: `test_cases/testcases_block_variant_picker.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01`)
- **case_name**: Verify Defaults và hiển thị cơ bản (Initial State)
- **Tier**: T2
- **Action covered**: radio + checkbox interaction (WB level UI defaults only)
- **Pre-condition**: Đang ở trang Product Detail (Product có chứa các variant khác nhau), có 1 blank section
- **Status**: pending
- **Notes**: chỉ verify UI render + radio/checkbox widget interaction. KHÔNG verify variant logic (cart sync, URL param) — cần real product seed. Nếu env không có product variant → SKIP với reason ghi rõ.

### 11. block_product_search TC_01 + TC_02 — search multi-step commit

- **CSV**: `test_cases/testcases_block_product_search.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_01` + `TC_02`)
- **case_name**: (a) Verify Defaults và hiển thị cơ bản (Initial State); (b) Verify thiết lập Content (Placeholder, Button Toggle & Label)
- **Tier**: T3
- **Action covered**: search multi-step commit (click → clear → fill)
- **Pre-condition**: Đang ở trang Home hoặc bất kỳ trang nào trong WB; block Product Search đã được thêm (cho TC_02)
- **Status**: pending
- **Notes**: file `testcases_block_product_search.csv` exists (verified). TC_01 verify defaults, TC_02 thay đổi Placeholder + Button Label = multi-step commit pattern (click input → clear → fill). KHÔNG cần thực hiện search query thật (yêu cầu product seed).

### 12. block_button_full hover effects — animation + z-order + hover-then-click

- **CSV**: `test_cases/testcases_block_button_full.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_18`, vị trí TC "Verify Hover Effects (Glow/Shake/Pulse)" trong list unique names)
- **case_name**: Verify Hover Effects (Glow/Shake/Pulse)
- **Tier**: T3
- **Action covered**: animation effects + z-order overlay + hover-then-click 2-step (3 actions combined)
- **Pre-condition**: Tab Effects; block Button đã được add
- **Status**: pending
- **Notes**: chọn 1 hiệu ứng Hover (vd Pulse) + rê chuột vào button trên Preview/SF + verify CSS animation class apply + verify click vẫn trigger sau hover. Cover combined: animation + hover routing + click-through.

### 13. container reorder via Layers panel

- **CSV**: `test_cases/testcases_container.csv`
- **case_code**: (CSV trống — fallback ordinal `TC_07` "Kiểm tra kéo thả block con vào Container")
- **case_name**: Kiểm tra kéo thả block con vào Container (fallback — CSV chưa có TC chuyên về Layers panel reorder)
- **Tier**: T3
- **Action covered**: layers panel routing (multi-level navigation)
- **Pre-condition**: Container trống
- **Status**: pending
- **Notes**: **FALLBACK**: CSV `testcases_container.csv` không có TC explicit "reorder child blocks via Layers panel". Closest match = TC kéo thả block con vào Container (đòi hỏi Layers panel navigation để chọn target). Executor cần invoke Layers panel để select Container target + verify nested DOM hierarchy. Khi CSV bổ sung TC Layers-reorder rõ ràng → swap vào.

---

## Action coverage check (22/22 actions)

| #   | Action                           | Covered by TC                              | Status    |
| --- | -------------------------------- | ------------------------------------------ | --------- |
| 1   | Drag-drop ref-based              | #1                                         | ✓         |
| 2   | Click + state                    | All TC                                     | ✓ trivial |
| 3   | Fill text input                  | #9                                         | ✓         |
| 4   | Fill HEX color                   | #2                                         | ✓         |
| 5   | Slider                           | #2                                         | ✓         |
| 6   | Color picker                     | #2                                         | ✓         |
| 7   | Cross-frame SF verify            | #1, #5, #6, #7, #9                         | ✓         |
| 8   | Mobile/Desktop responsive        | #3                                         | ✓         |
| 9   | Quick Bar action                 | #4 (gated BUG-002)                         | gated     |
| 10  | Toggle on/off                    | #7                                         | ✓         |
| 11  | Modal/popup focus                | #8                                         | ✓         |
| 12  | Dropdown select                  | #5                                         | ✓         |
| 13  | Custom code render               | #6                                         | ✓         |
| 14  | Override cascade                 | #7                                         | ✓         |
| 15  | Save vs Publish gap              | #5                                         | ✓         |
| 16  | Radio/checkbox                   | #10                                        | ✓         |
| 17  | Save-as-template                 | #4 (implicit)                              | gated     |
| 18  | Search multi-step commit         | #11                                        | ✓         |
| 19  | Animation effects + z-order      | #12                                        | ✓         |
| 20  | Hover-then-click 2-step          | #12 (combined)                             | ✓         |
| 21  | Layers panel routing             | #13                                        | ✓         |
| 22  | Multi-section link Go-to-section | **DEFERRED** (BUG-001 silent reassignment) | deferred  |

→ 21/22 cover ngay, 1 defer (multi-section link) chờ BUG-001 fix.

---

## Pre-flight check (lead must verify before kick-off)

- [ ] `playwright-cli open --headed` daemon running
- [ ] `.cache/auth.json` valid (or fallback re-login OK)
- [ ] `TEST_BUILDER_URL` env var set
- [ ] Viewport 1920×1080 (cả CSS + OS window per playwright-agent-cli/CLAUDE.md)
- [ ] Theme active có Style Settings panel (cho TC #7)
- [ ] Trang Product Detail có variant available (cho TC #10) — nếu thiếu → SKIP TC #10 với reason
- [ ] BUG-002 status check trước khi inject TC #4 vào queue

---

## Loop cap (HARD)

| Cap                          | Value   | Action when hit                                |
| ---------------------------- | ------- | ---------------------------------------------- |
| Per-TC retro cycle           | 3       | mark `escalated`, log STILL-OPEN, move next    |
| Per-TC wall-clock            | 30 phút | STOP TC, mark `failed`, log                    |
| Session wall-clock           | 8h      | STOP loop, save state                          |
| Consecutive SKIP (env issue) | 3 TC    | STOP loop, escalate user (setup likely broken) |
