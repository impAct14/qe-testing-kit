# BUG-002 — Thin block toolbar BCR=0 (Quick Bar không surface cho block height ≤ 2px)

## Status
- **Status**: verify_deferred
- **Verified**: deferred — orchestrator override 2026-05-24 (retro 20260523T181053). Evidence từ v2 pilot loop-fix-log Iter 12 (BCR=0×0 across 6 `.w-builder__element-action` containers) là factual, không invented. "No new action-log to verify against" là procedural reason, KHÔNG phải basis to reject.
- **Verified at**: (pending TC_03 retest with new csv_tc_runner SKILL)
- **Verified by**: (pending)
- **Retest plan**: Schedule TC_03 retest trong Q3 D9-D10 với new csv_tc_runner SKILL. After retest:
  - BCR > 0 → flip status to `fixed` (dev side đã fix)
  - BCR still 0 → flip to `open` + log Google Sheet

## Discovery
- **TC**: SB_WEB_BUILDER_BD_TC_03 (Quick Bar action — Duplicate/Move/Hide/Save-as-template)
- **Block**: divider (h=2px) — likely affects all thin blocks (spacer, line break)
- **Found by**: Claude Opus 4.7 + playwright-cli (Claude Code)
- **Found at**: 2026-05-21
- **Pilot report**: [execution_report_block_divider_v2_20260521_171341.toml](../../reports/execution_report_block_divider_v2_20260521_171341.toml) (will move to `reports/archive/` post-refactor)
- **Action log**: (chưa có — v2 pilot ran before per-run action-log convention; evidence ở loop-fix-log § Iter 12)

## Symptom

Sau khi:
1. Drag divider thành công vào canvas
2. Click chọn divider → block đạt state `is-selected-element="true"` + class `...active`

Thì:
- Top-frame DOM `.w-builder__element-action` containers tồn tại (6 element) NHƯNG tất cả render với `getBoundingClientRect() = {width: 0, height: 0}` → toolbar visually KHÔNG xuất hiện
- Thử `page.mouse.move` tới divider center force hover toolbar → vẫn BCR=0
- Right-click context menu → không có menu
- Layers panel `.w-builder__layers-body` cũng `width=0` (collapsed/inactive tab)

## Impact
- User KHÔNG thể thao tác Duplicate / Move / Hide / Save-as-template trên thin block qua Quick Bar UI
- Block QE automation TC_03-style cho mọi thin block
- Workaround duy nhất hiện tại: Layers panel (cần explicit activation, multi-step)

## Reproduce
1. Mở WB tại TEST_BUILDER_URL
2. Drag-add Divider block từ Insert Panel vào body section
3. Click chọn divider trong preview
4. Kỳ vọng: Quick Bar (toolbar) hiện phía trên block với buttons Duplicate / Move / Hide / Save-as-template
5. Thực tế: KHÔNG thấy toolbar (BCR=0×0)

## Evidence captured
(v2 pilot ran before evidence capture convention — paths sẽ có sau khi re-run TC_03 với new csv_tc_runner SKILL)
- Loop-fix log section: [docs/archive/legacy-logs/loop-fix-log.md](../archive/legacy-logs/loop-fix-log.md) § "Full TC suite v2 — Iter 12 — TC_03 Quick Bar attempt" (frozen historical)
- Pilot comparison: [docs/pilot-analysis/pilot_divider_v2.md](../pilot-analysis/pilot_divider_v2.md) § TC_03

## Recommendation cho dev

WB toolbar component có 1 trong 2 vấn đề:

1. **Layout race**: BCR chưa được calculate post-select khi block height nhỏ — toolbar mount nhưng styles chưa flush
2. **Position dependency on sentinel rect**: toolbar position computed từ block bbox; với h=2px, sentinel rect cho toolbar có thể bị clip / overflow:hidden parent / position negative → resolve về 0×0

**Đề xuất fix**:
- Đặt min-height cho `.w-builder__element-action` container (vd 32px) độc lập với block bbox
- Hoặc compute toolbar position từ block bbox **expanded** thêm padding khi block.height < 32px
- Đảm bảo toolbar surface độc lập với block thin/tall

## Recommendation cho QE automation (workaround)

Trước khi dev fix:
- Sử dụng `waitForFunction` trên BCR > 0 với timeout 3s
- Nếu vẫn 0 → fallback Layers panel với explicit tab activation (skill `wb_dom_helper`)

## Tracking
- **Google Sheet entry**: chưa log
- **Status sync date**: (chưa)

---

## Related

- BUG-001 — Silent target reassignment ([BUG-001_button_tc15_silent_target_reassignment.md](BUG-001_button_tc15_silent_target_reassignment.md)) — sẽ được tạo bởi agent khác
- STILL-OPEN entry: #5b — TC_03 Quick Bar surfacing
