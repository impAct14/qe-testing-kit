# Retro Summary

Append-only log mỗi lần Dev gõ `/retro-skill-improve` → record SKILL edit đã apply.

**Format:** mỗi session 1 H2 block, format chuẩn:

```
## YYYY-MM-DD retro session
- Handled <N> entries → fixed <M> SKILL(s)
- SKILL: <name> → <brief change>
- Entries: <id-1>, <id-2>, ...
```

**Related:**

- Per-run action-log `../../logs/action-logs/<ts>_*.md` § "Self-correction events" — source pending entries (status driver)
- Per-run action-log § "Loop-fix events" (cùng file) — HARD STOP retry log (also feeds retro)
- [../specs/log-format.md](../specs/log-format.md) — entry schema

---

<!-- Retro sessions appended below this line -->

## 2026-05-22 retro session — DnD path priority fix

- Handled 1 entry → fixed 1 SKILL (`drag-drop-block`, synced to both `.claude/` + `.agent/` folders)
- SKILL: drag-drop-block → reweight ref-based as path 1 default with Decision gate at top + demote coord-drag to path 2 fallback with headed-mode caveat + add Insert-panel-edge x-coord caution. Target: TC_01 block_divider loop_iterations 1→0 on headed runs.
- Entries: entry-20260522-091520-dnd-path-priority
- Proposal: docs/fix-proposals/20260522T091520_dnd_path_priority.md

## 2026-05-24 retro session (id: 20260523T181053)

- Phase 0 verified: 1 app-bug (confirmed=0, rejected=0, edge-case=0, deferred=1) — BUG-002 → `verify_deferred` (orchestrator override re-classify, scheduled TC_03 retest Q3 D9-D10)
- Phase A: handled 6 signatures (2 SC + 1 loop-fix from action-logs, 3 virtual §5c gaps) → 3/3 §5c gaps confirmed RESOLVED by 2026-05-22 W3a2 wave; NEW cross-SKILL drift discovered + fixed
- SKILL: execute_tc_for_block_wb (`.claude/` only — TD-9 deferred sync) → A1: anti-pattern callout cho Playwright engine syntax (`testid=`, `role=`, `text=`) với `playwright-cli click`. A2: replace stale `contentDocument` refs với `frameLocator` ở 2 spots (line 168 verify, line 214 context switch).
- Phase B: 1 testid addition proposed → `wb-insert-search-input` (P2, Insert Panel search box, 2 uses across pending action-logs). Convention split awareness flagged: WB `data-testid` vs Dashboard `data-test-id`.
- Phase A duplicates skipped: A3 (csv_tc_runner screenshot regex) — verified already patched 2026-05-22 W3a2 (line 105 regex).
- Action-logs processed: 2 (mimo-cli + sonnet-cli) — moved to `logs/action-logs/processed/`
- Aggregate analysis: `logs/aggregates/20260523T181053_retro_analysis.md`
- STILL-OPEN updates: §5c Gap 1+2+3 marked RESOLVED. NEW §5d added (testid attribute naming convention split awareness, LOW severity).
- Entries: sonnet-cli SC-1 + SC-2 + mimo-cli LF-1 + §5c Gap 1/2/3
- Sync status: TD-9 drift log updated — execute_tc_for_block_wb pending batch sync

## 2026-05-25 retro session (id: 20260525T081105)

- Phase 0 verified: 0 app-bugs needs_user_verify (BUG-001 open/verified; BUG-002 verify_deferred — unchanged)
- Phase A: scanned 12 pending action-logs (11 SC events + 11 loop-fix events) → 10 already-fixed by 2026-05-25 EOD v2 manual direct updates (postMessage abandoned, layer testid singular, --inserting cleanup, SPA double-navigate, source isolation). 2 NEW SKILL edits proposed + applied:
  - A1: `csv_tc_runner/SKILL.md` § Evidence capture — replaced `require('fs').writeFileSync(...)` recipe with `return` payload + orchestration `jq` shell-write pattern. Added ESM anti-pattern note explicit. Evidence: SC-4 run 20260525T120723 `ReferenceError: require is not defined`.
  - A2: `test-executor.md` lines 23 + 32 — replaced stale "postMessage DROP_TEMPLATE" Path 1 wording with current "full mouse sequence" 5-step workflow. Drift cleanup against Fix #2 + Fix #5.
- Phase A domain-knowledge signal: 7/12 TCs = 58% (≥20% gate). Surfaces flagged: Insert tile, Layers panel, Vue queryMap, WB URL redirect. STILL-OPEN.md §2.5 build wb-ui-map flip — NOT auto-applied, awaits user confirm.
- Phase B: 3 PASS runs analyzed (074840 divider sonnet, 120723 button sonnet recovery, 175313 divider haiku). Tier distribution: T4 testid ~50%, T5 snapshot ref ~36%, T6 CSS class ~36%, T-fragile textContent 1 (Align widget). 6 existing P0 testid-audit entries annotated as **verified-needed** (length-number-input, spacing-display-input, widget-stepper-input, shadow-dropdown-toggle, color-chip-trigger/color-swatch-button, segmented-option-button). 1 NEW candidate (`align-widget` label container) — investigate widgets/Align.vue first.
- Action-logs processed: 12 (flipped frontmatter pending → processed + moved to `logs/action-logs/processed/`)
- Aggregate analysis: `logs/aggregates/20260525T081105_retro_analysis.md`
- Manual direct fix log referenced: drag-drop-block Bước 2.1 (layer testid singular), Path 1 rewrite (full mouse sequence), Bước 0.5 (--inserting cleanup), wb_auth_state Step 2a (SPA double-navigate), test-executor.md § Source code isolation
- Sync status: working mode `.claude/` only (TD-9 closed); `.agent/` bridge deleted 2026-05-25

## 2026-05-25 retro session (id: 20260525T172737)

- Phase 0 verified: 0 app-bugs needs_user_verify (BUG-001 open/verified; BUG-002 verify_deferred — unchanged)
- Phase A: scanned 8 pending action-logs (6 SC events across 6 TCs, 0 loop-fix events, 1 FAIL on TC contract drift). Pre-propose dedup found 1 already-fixed (drag split → already covered by `drag-drop-block` Path 1 single run-code mandate). 3 NEW SKILL edits applied (cap reached):
  - A1: `execute_tc_for_block_wb/SKILL.md` § 5 Common Pitfalls "Stale Element" → added Sidebar Vue re-render sub-callout (mandate re-snapshot after every sidebar interaction). Evidence: TC03 SC-1 (`e1330` detached after option select `e1254`).
  - A2: `execute_tc_for_block_wb/SKILL.md` § Sidebar Selectors → added Color Picker hex-input prerequisite (must click `[data-testid="color-custom-toggle"]` rainbow toggle TRƯỚC khi hex input mount) + complete set-hex pattern (3-step). Evidence: block_divider_TC_02_2 SC (3 domain probes burned).
  - A3: `execute_tc_for_block_wb/SKILL.md` § Sidebar (new "Vue v-model commit" sub-section) → mandate `press(Enter)` or `press(Tab)` chain after every `fill` on v-model-bound input (Label/Width/Height/Margin/Padding/hex). Evidence: button_full_TC_02 SC-1 + cross-reference TC_06 PASS path (line 108 `fill e1126 "80" + Tab`).
- Phase A domain-knowledge signal: 5/8 TCs = 62.5% (≥20% gate, second retro confirming trend after 58% prior). **STILL-OPEN.md §2.5 gate FLIPPED**: status updated to "GATE PASSED 2026-05-25 — build wb-ui-map.md confirmed needed".
- Phase A deferred (next cycle): D1 Style Settings tab dispatchEvent fallback (tooltip intercept), D2 Escape key removes unsaved block (paragraph TC_01 SC-2).
- Phase B: tier distribution T4 testid ~55%, T1 dynamic-id ~15%, T6 CSS class ~17%, T3 coord ~5% (confined to MCP color-picker run), T2 semantic ~3%, T5 text ~2%. Healthy distribution. 5 testid-audit updates applied: 1 re-affirm `color-chip-trigger` verified-needed; 1 new section "Deployed/verified" for `color-custom-toggle` (shipped, no FE action); 3 NEW candidates (`style-settings-toggle` P1, `style-settings-tab-${slug}` P1, `widget-background-chip` P2).
- TC-contract drift routed: 1 new file `docs/tc-issues/20260525_paragraph_TC_01_paragraph_contract.md` (CSV "Paragraph 1" vs WB source default "Paragraph 2" verified — escalate QE).
- Anomalies noted: TC_01_G31P (Gemini Pro override) marked PASS but reported SF "block not found due to cache/delay" — soft anomaly, not actionable. block_button_full_TC_02 Pre-Step 4 had 2 FAIL drag attempts not logged as SC events — worth future audit on logging discipline.
- Action-logs processed: 8 (flipped frontmatter pending → processed + moved to `logs/action-logs/processed/`)
- Aggregate analysis: `logs/aggregates/20260525T172737_retro_analysis.md`
- Sync status: working mode `.claude/` only (TD-9 closed); `.agent/` bridge deleted 2026-05-25. No batch-sync drift this round.
