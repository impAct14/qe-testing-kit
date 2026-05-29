# TC Contract Issue — paragraph_TC_01 default Font-size mismatch

**Created**: 2026-05-25
**Source retro**: 20260525T172737
**Action-log**: `logs/action-logs/processed/20260525T170744_action_log_paragraph_TC_01_sonnet-cli.md` Step 6 (lines 96-107)
**Classification**: TC contract drift (NOT SKILL bug, NOT app bug — CSV expected vs WB source actual mismatch verified)

## Summary

paragraph TC_01 verify "default settings" Step 6 FAIL on Font-size verify: CSV expects `Paragraph 1` (p1, 20px) but actual WB default rendered is `Paragraph 2` (p2, 16px). Source code confirms p2 is the intentional body default — TC contract likely stale.

## Evidence

| Field | Value |
|---|---|
| CSV expected | Font-size = **Paragraph 1** (p1, font_size: 20px) |
| WB rendered actual | `<p class="p2">` = **Paragraph 2** (p2, font_size: 16px) |
| WB source authoritative | `WebBuilderQuickSettings.tsx`: `{ key: "p2", label: "Paragraph 2" }` for body default |
| Verify method | DOM class read + cross-ref source enum (no inference) |

## Why this is contract drift, NOT a bug

- p2 (16px) is the **logical default for body paragraph text** — matches typographic norms.
- Source enum declares both p1 and p2; p2 chosen as default — intentional, not regression.
- No FE-side defect; no automation-tool-side defect.
- Most likely: TC authored when default was p1, later changed to p2 in app but CSV not updated.

## Escalation — needs QE team action

QE team confirm correct expected default for paragraph block "default settings" Font-size:

- **Option A** (likely): App default changed deliberately p1 → p2. Update CSV: Font-size expected = "Paragraph 2".
- **Option B** (less likely): Default p2 is an unintentional FE regression. Escalate FE team to revert to p1.
- **Option C**: Default is intentionally dynamic / theme-dependent. CSV needs richer expected (multi-value) or this assertion should be removed.

**Owner**: QE lead + paragraph block PO/dev to confirm.

**Decision target**: before next paragraph TC pilot pass (Q3 D7-D8 window).

## Related files

- CSV: `test_cases/paragraph.csv` (TC_01 row)
- Action-log: `logs/action-logs/processed/20260525T170744_action_log_paragraph_TC_01_sonnet-cli.md`
- WB source: `web-builder/src/components/.../WebBuilderQuickSettings.tsx` (per action-log Step 6)
