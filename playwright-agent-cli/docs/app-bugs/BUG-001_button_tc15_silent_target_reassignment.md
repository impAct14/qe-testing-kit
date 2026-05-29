# BUG-001 — Silent target reassignment khi delete "Go to section" target

## Status

- **Status**: open
- **Verified**: yes (confirmed via pilot evidence — visual reproducer rõ ràng, không cần re-verify)
- **Verified at**: 2026-05-21
- **Verified by**: Sonnet 4.6 (Claude Code) — caught silent mutation trong pilot execution

## Discovery

- **TC**: SB_WEB_BUILDER_BUTTON_TC_15
- **Block**: button
- **Found by**: Sonnet 4.6 (Claude Code)
- **Found at**: 2026-05-21
- **Pilot report**: [execution_report_block_button_v1_20260521T180739Z.toml](../../reports/archive/execution_report_block_button_v1_20260521T180739Z.toml)
- **Action log**: (chưa có — pilot ran before per-run action-log convention; evidence tổng hợp trong pilot-analysis)

## Symptom

Button config có action "Go to section" trỏ tới "Announcement bar - Desktop". Sau khi delete section "Announcement bar - Desktop":

- **Expected**: Button action trở thành invalid (warning hiện ra hoặc action bị clear)
- **Actual**: WB **silently** reassign target sang "Announcement bar - Mobile" mà không warning user

## Impact

- User không biết action đã thay đổi → button có thể navigate sang section sai trên storefront
- Khó debug nếu user expect button click "Announcement bar - Desktop" specific behavior
- Data integrity issue — reference target mutation không có audit trail

## Reproduce

1. Mở WB, drag-add button block
2. Settings → Action → "Go to section" → chọn target có ít nhất 2 section cùng tên prefix (vd "Announcement bar - Desktop" + "Announcement bar - Mobile")
3. Chọn target = "Announcement bar - Desktop"
4. Delete section "Announcement bar - Desktop"
5. Re-open button settings → action target đã reassign sang "Announcement bar - Mobile" mà không có warning

## Evidence captured

Pilot ran trước evidence-capture convention. Evidence available:

- Pilot TOML: [execution_report_block_button_v1_20260521T180739Z.toml](../../reports/archive/execution_report_block_button_v1_20260521T180739Z.toml) TC_15 row

## Recommendation cho dev

- Khi target section bị delete → invalidate action (set null hoặc disable button)
- Hiện warning UI: "Button action target đã bị xoá. Vui lòng chọn lại."
- KHÔNG silent reassign sang section khác cùng tên
- Add audit log cho reference mutations để debug data integrity

## Tracking

- **Google Sheet entry**: chưa log
- **Status sync date**: (chưa)

---

## Related

- BUG-002 — Thin block toolbar BCR=0 ([BUG-002_thin_block_toolbar_bcr_zero.md](BUG-002_thin_block_toolbar_bcr_zero.md))
- Template: [../specs/app-bug-template.md](../specs/app-bug-template.md)
