# Active Work Tracker — Last updated 2026-05-26

**Purpose**: Single-source-of-truth cho tất cả pending/in-progress/blocked items. Mỗi entry link về source doc canonical. Update status sau khi resolve (KHÔNG xoá — preserve audit trail).

**Status legend**:

- 🟢 ready — can start now, no blocker
- 🟡 in-progress — đang work
- ✅ resolved — done, kept for audit
- 🔵 blocked — đang chờ dependency
- ⏸ deferred — defer cho future round
- ⚠ flagged — needs decision/discussion

---

## A. Immediate next-action queue (sequenced)

### Q1 — Verify `/run-tc` observability contract (fresh run, 20-40 min)

- **Status**: 🟢 ready
- **Source**: 2026-05-26 user request: headed users need step progress; headless users need action-log/report auditability
- **Scope**: Run 1 known-stable TC (recommended Divider TC_01 or TC_02_2) and verify:
  - user-visible output prints `Planned steps for <tc_id>` before execution
  - each atomic step prints `RUNNING Step <i>/<N>` then `PASS|FAIL|SKIP Step <i>/<N> ...; action-log updated`
  - action-log contains `## Planned steps` before `## Setup`
  - planned rows map 1:1 to actual `### Step N` / `### Pre-Step N` blocks
- **Resolved when**: one fresh action-log/report proves the new contract end-to-end

### Q2 — Cross-AI log discipline re-check (MiMo/Gemini, 30-60 min each)

- **Status**: 🟢 ready after Q1
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) §2.9 Cross-AI workflow verification
- **Why**: Sonnet/CLI logs are mostly audit-sufficient, but Gemini counterexample missed required fields and marked PASS despite SF verify failure
- **Scope**: Re-run a small stable TC with MiMo/Gemini using current `/run-tc` + action-log spec; inspect for required fields, strict PASS criteria, `## Planned steps`, and embedded SC/loop-fix events
- **Resolved when**: MiMo/Gemini produce valid action-log + TOML, or concrete model-specific discipline gaps are logged for retro/spec fix

### Q3 — Finish remaining P1/P2 correctness gaps (1-2h)

- **Status**: 🟢 ready
- **Source**: 2026-05-26 P1/P2 status review
- **Items**:
  - Run Styling Settings TC_02 (Override ON flow) after TC_01 PASS
  - Resolve Paragraph TC_01 contract drift (QA/dev decision: update CSV expected vs app default behavior)
- **Resolved when**: Styling TC_02 has PASS/FAIL/SKIP evidence and Paragraph TC_01 has explicit contract decision

### Q4 — Smoke `/start-loop` agent team (after Q1/Q2 sanity)

- **Status**: 🔵 blocked on Q1/Q2
- **Source**: [../design/agent-team.md](../design/agent-team.md), [../../.claude/commands/start-loop.md](../../.claude/commands/start-loop.md)
- **Scope**: 2-3 TCs not yet deeply piloted (e.g. html_code, popup, variant_picker) through orchestrator/test-executor loop
- **Resolved when**: orchestrator can dispatch executor, receive valid action-log/report paths, and route failures without manual relay

---

## B. Internal doc consistency

### W1b — Rationale doc mismatch với curated-tc-list canonical

- **Status**: 🟡 in-progress (W1b sub-agent running)
- **Source**: Discrepancy detected post-spawn comparison giữa [test-curation-rationale.md](test-curation-rationale.md) và [curated-tc-list.md](curated-tc-list.md)
- **Detail**: rationale doc có 13 TC nhưng entries khác với curated (button_full split TC_09/10/11 vs canonical TC_01-03 combined; thiếu product_search, animation, container)
- **Action**: Fix rationale Section 5 align với curated
- **Resolved when**: 13 entries trong rationale match curated TC #1-13

---

## C. Tech debt / implementation gaps (post-refactor 2026-05-22)

### Gap 1 — DOM cross-origin snapshot blocked

- **Status**: ✅ resolved (captured in csv_tc_runner + test-executor evidence templates)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 5c — Gap 1
- **Symptom**: `iframe.contentDocument` blocked by browser SOP (cross-origin SF subdomain)
- **Fix**: `frameLocator('#preview').locator('body').evaluate(body => body.outerHTML)` template trong `csv_tc_runner` SKILL § "Evidence capture on FAIL"
- **Effort**: 30 min SKILL edit + 1 verify run
- **Resolved when**: action-log evidence DOM path populated thay vì N/A

### Gap 2 — Console capture ESM restriction

- **Status**: ✅ resolved (CDP via Playwright template captured in test-executor evidence section)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 5c — Gap 2
- **Symptom**: `playwright-cli run-code` script context có ESM module restrictions — `import('chrome-remote-interface')` / `page._client` blocked
- **Fix**: CDP `Runtime.consoleAPICalled` subscribe via `page.context().newCDPSession(page)` — concrete template trong `csv_tc_runner` SKILL
- **Effort**: 1-2h research + SKILL edit + 1 verify run
- **Resolved when**: action-log evidence console path populated

### Gap 3 — Screenshot filename inconsistency (cosmetic)

- **Status**: ✅ resolved (filename regex enforced in test-executor evidence section)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 5c — Gap 3
- **Symptom**: Sonnet gen `<ts>_step_settings_verified.png` (no step number) vs spec `<ts>_step<N>_attempt<M>_<event>.png`. MiMo gen đúng.
- **Fix**: Enforced regex template `<ts>_step<N>(_attempt<M>)?_(<event>).png` trong `csv_tc_runner` SKILL § "Evidence capture"
- **Effort**: 15 min SKILL edit
- **Resolved when**: subsequent runs match regex

### TD-1 — SKILL ecosystem coupled với playwright-cli (CRITICAL design debt)

- **Status**: 🔵 blocked — defer until pilot 2-3 block stable
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 0 (Critical)
- **Severity**: CRITICAL — vi phạm framework-agnostic principle (CLAUDE.md lock)
- **Symptom**: 7+ SKILL hard-code `playwright-cli <verb>` trực tiếp (execute_tc_for_block_wb, drag-drop-block, iframe_pointer_fix, wb_dom_helper, csv_tc_runner, save_spinner_wait, wb_block_cleanup) → AG path không có `playwright-cli` → break
- **Fix proper**: refactor SKILL dùng abstract verb (`INVOKE_DRAG`, `INVOKE_EVAL`) + tạo `docs/reference/tool-invocation-map.md` (CLI / MCP / AG mapping)
- **Effort**: 3-4h refactor + verify
- **Workaround**: skip AG path, dùng benchmark TOML sẵn có làm data point AG
- **Resolved when**: trigger fix sau pilot 2-3 block (button/accordion) + trước onboard QE

### TD-2 — WB widgets thiếu stable `data-testid`

- **Status**: 🔵 blocked on FE team
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 1 (RETRO #2)
- **Severity**: HIGH — block pilot block 2/3 stability
- **Detail**: `../reference/testid-audit.md` proposed 145 elements. Wave 0 (Base UI pass-through) là blocker chung.
- **Owner**: FE team (chat khác đang xử lý)
- **Resolved when**: Wave 0 testid landed → unblock pilot button/image/featured_collection

### TD-3 — Picker overlay phá nth-selector của `input[type=number]`

- **Status**: 🔵 blocked on TD-2
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 2 (RETRO #3)
- **Severity**: HIGH
- **Workaround**: dùng `[data-block-id="..."]` scope (fragile khi nhiều input cùng panel)
- **Fix permanent**: phụ thuộc Wave 1 testid (color-hex-input, length-number-input, spacing-display-input)
- **Resolved when**: Wave 1 testid landed

### TD-4 — TC_03 Quick Bar surfacing toolbar BCR=0 (new from pilot v2)

- **Status**: ⏸ deferred — observe pattern for thin blocks
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 5b
- **Symptom**: `.w-builder__element-action` containers report 0×0 BCR ngay cả khi divider `is-selected-element="true"`
- **Recommendation**: `waitForFunction` on BCR > 0 trước click; fallback Layers panel
- **Resolved when**: pilot 1-2 block khác xác nhận pattern → propose universal fix

### TD-5 — Login state không persist giữa daemon session (PARTIAL FIX)

- **Status**: 🟡 in-progress (SKILL impl PASS, smoke pending Dev manual run)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 3 (RETRO #9)
- **Detail**: `wb_auth_state` SKILL impl + smoke PASS (`reports/smoke_wb_auth_state_20260521T102713Z.toml`). SPA auth quirk: DOM `input[type=password]` check thay URL regex.
- **Resolved when**: end-to-end Dev manual smoke confirm

### TD-6 — Model tiering benchmark (PARTIAL achievement)

- **Status**: 🟡 partial
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 4 (Topic 4 session 1)
- **Detail**: TC_01 MiMo PASS 214s pre-refactor; FAIL post-refactor HARD STOP step 1 (Pattern A drag verify). Cần re-run Opus + Gemini cho 3-way data point.
- **Effort**: 2-3h cho re-run Opus + Gemini cùng TC_01
- **Resolved when**: 3-way (Opus + MiMo + Gemini) PASS cùng TC_01 sau Q2 SKILL fix

### TD-7 — Doc so sánh tool cho QE

- **Status**: 🔵 blocked on pilot 2 block stable
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 5
- **Effort**: 1-2h
- **Resolved when**: onboard QE doc gen + reviewed

### TD-8 — Loop fix protocol centralize (ELEVATED LOW → MEDIUM)

- **Status**: 🟡 partial fix in-place
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 6
- **Detail**: csv_tc_runner + drag-drop-block patched với HARD STOP rule explicit + anti-pattern list (2026-05-21). Centralize thành `docs/reference/loop_fix_protocol.md` vẫn pending.
- **Effort**: 30 phút (sau khi có thêm 1-2 pilot data)
- **Resolved when**: rule file centralized + ref từ mọi SKILL relevant

### TD-9 — Batch sync `.agent/skills/` (RESOLVED 2026-05-25)

- **Status**: ✅ resolved
- **Resolution**: `.agent/` bridge folder DELETED 2026-05-25. Working mode shifted to `.claude/` only as single source. No more sync needed.
- **Original goal**: cập nhật `.agent/skills/` định kỳ với latest `.claude/skills/` content
- **Why obsolete**: user xác nhận không tool nào còn rely on `.agent/` bridge. `.claude/` đủ cho mọi AI agent (Claude Code auto-discover, AG via AGENTS.md, Cursor manual prompt). Folder isolation principle vẫn preserve qua AG native root `qe-testing-kit/.agent/`.
- **Drift entries**: keep cho audit trail nhưng KHÔNG còn actionable

### Updated SKILLs (drift accumulation log — RESOLVED, audit trail only)

Track SKILLs đã edit trong `.claude/` sau 2026-05-24 (historical record; sync target `.agent/` đã DELETED 2026-05-25):

| SKILL                           | Last edit                                             | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Sync status             |
| ------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| execute_tc_for_block_wb         | 2026-05-24 (retro 20260523T181053)                    | A1: anti-pattern engine syntax với `playwright-cli click` (Sonnet SC-1). A2: replace `contentDocument` → `frameLocator` ở line 168 + 214 (cross-SKILL drift fix, sync với csv_tc_runner).                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Resolved — .claude single source   |
| iframe_pointer_fix              | 2026-05-24 (F4)                                       | Bỏ fix.js file dependency, chỉ giữ inline script                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Resolved — .claude single source   |
| csv_tc_runner                   | 2026-05-24 (F5)                                       | Strict log all retry attempts as SC events, no skipping                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Resolved — .claude single source   |
| execute_test_block_wb (command) | 2026-05-24 (F4 follow-up)                             | Bỏ --filename=fix.js, dùng SKILL reference inline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-24 (F1+F2)                                    | Section-targeted drag với dragTo() bypass CLI ref translation. Bỏ Path 1 playwright-cli drag verb.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-25 (C)                                        | Bước 2 enumerate sections từ baseline snapshot, không cần Layers panel toggle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-25 (historical direct-drop attempt)            | Historical investigation step: replaced dragTo() with direct internal drop attempt. Later superseded by full mouse sequence cross-frame Path 1 below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Superseded              |
| .claude/agents/test-executor.md | 2026-05-25 (Step 4 audit fix)                         | B1 add drag-drop-block SKILL ref + B2 Trust SKILL discipline + B3 Save vs Publish awareness                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | N/A (no .agent/ mirror) |
| .claude/agents/orchestrator.md  | 2026-05-25 (Step 4 audit fix)                         | Remove TD-9 double-write — SkillRefiner is single owner                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | N/A (no .agent/ mirror) |
| drag-drop-block                 | 2026-05-25 (Step 1 pilot fix)                         | Add Bước 1 prerequisites (open Insert panel + tile center mousedown) + Bước 2 explicit Layers panel query + blockData=null reinforce + Bước 0 wait WB ready                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-25 EOD (sonnet rerun Bug 1+3 fix)             | Bước 2.1 testid `layer` singular (verified Header.vue:127) + Bước 2.2 selector `.w-builder__layers-body [data-id]` (verified LayersList.vue:59) + Bước 0.5 pre-drag `--inserting` stuck class cleanup + Bước 2.4b instrumentation dump queryMap evidence cho Bug 2 unresolved                                                                                                                                                                                                                                                                                                                                                               | Resolved — .claude single source   |
| wb_auth_state                   | 2026-05-25 EOD (sonnet rerun Bug 4 fix)               | Step 2a add SPA auto-redirect workaround — wait 3s + verify URL stay target + re-navigate nếu drift về last-visited page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-25 EOD (Bug 2 ROOT CAUSE fix)                 | Bước 2 switch primary section ID source từ Layers panel `[data-id]` (Vue internal layer ID, WRONG namespace) sang iframe `[data-section-id]` (config.id, MATCH queryMap key). Verified HIGH confidence: buildQueryDataMap line 358-390 + WebBuilderPreviewSection.tsx:478 cùng `config.id` namespace. Layers query deprecated to fallback only. Anti-pattern Bước 2 inverted.                                                                                                                                                                                                                                                               | Resolved — .claude single source   |
| drag-drop-block                 | 2026-05-25 EOD v2 (Path 1 REWRITE — direction change) | Abandon direct postMessage DROP_TEMPLATE approach entirely (verified FAIL multiple runs: queryById never resolves regardless of section ID source — iframe + Layers IDs are same namespace but neither matches queryMap key). Rewrite Path 1 = full mouse sequence cross-frame per wb-dnd-internals.md Rec 1 + button TC_01 PASS evidence (`20260525T120723` self-fix path). New Bước 1: scroll tile into viewport. Bước 2: mousedown + verify hasGhost. Bước 3: cross-frame mouse.move steps:30 + jiggle (KEY trigger handleMouseEnterWebfront). Bước 4: mouseup + 3s wait. Smooth-dnd tự build insertQuery + post DROP_TEMPLATE internal. | Resolved — .claude single source   |

---

## D. App bugs

### BUG-001 — Button TC_15 silent target reassignment

- **Status**: 🟢 open (needs Google Sheet log)
- **Source**: [docs/app-bugs/BUG-001_button_tc15_silent_target_reassignment.md](../app-bugs/BUG-001_button_tc15_silent_target_reassignment.md)
- **Detail**: WB silent target reassignment khi delete "Go to section" target. Phát hiện trong button pilot v1.
- **Action**: log Google Sheet entry + raise với Dev
- **Blocks**: TC #22 (multi-section link Go-to-section) trong action coverage matrix → deferred
- **Resolved when**: Dev fix lands + retest TC_15 + Multi-section link action unblocked

### BUG-002 — Thin block toolbar BCR=0

- **Status**: ⏸ verify_deferred (retro 20260523T181053 — orchestrator override re-classify rejection)
- **Source**: [docs/app-bugs/BUG-002_thin_block_toolbar_bcr_zero.md](../app-bugs/BUG-002_thin_block_toolbar_bcr_zero.md)
- **Gates**: TC #4 (Quick Bar) + Save-as-template action coverage
- **Action**: Schedule TC_03 retest trong Q3 D9-D10 với new csv_tc_runner SKILL. BCR>0 → fixed; BCR=0 → open + Google Sheet log.
- **Resolved when**: Retest produces action-log + decision → log Google Sheet (if open) → Dev fix lands → TC #4 retest

---

## E. Curated 13-TC pilot tracking

(Brief status only — full detail trong [curated-tc-list.md](curated-tc-list.md))

### TC #1 — block_divider TC_01 (regression baseline)

- **Status**: ✅ PASS
- **Source**: [curated-tc-list.md](curated-tc-list.md) §1
- **Notes**: PASS evidence exists across Sonnet/CLI and later pilot runs; good candidate for Q1 observability fresh-run verification.

### TC #2 — block_divider TC_02_2 (color picker + opacity slider)

- **Status**: ✅ PASS
- **Source**: [curated-tc-list.md](curated-tc-list.md) §2
- **Notes**: color picker + opacity slider covered in P1/P2 status review.

### TC #3 — block_divider TC_06 (mobile/desktop responsive)

- **Status**: ✅ PASS
- **Source**: [curated-tc-list.md](curated-tc-list.md) §3
- **Notes**: responsive desktop/mobile behavior covered in P1/P2 status review.

### TC #4 — block_divider TC_07 (Quick Bar actions)

- **Status**: 🔵 gated on BUG-002 fix
- **Source**: [curated-tc-list.md](curated-tc-list.md) §4
- **Notes**: Flip sang pending khi BUG-002 closed.

### TC #5 — block_button_full first-3 settings (dropdown + Save vs Publish)

- **Status**: ✅ PASS
- **Source**: [curated-tc-list.md](curated-tc-list.md) §5
- **Notes**: first-3 Button TCs covered add block + content settings surfaces; continue to treat Save vs Publish distinction as mandatory for any live-SF TC.

### TC #6 — block_html_code defaults + simple inject

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §6
- **Notes**: inject `<p>hello</p>` đơn giản. Skip JS/CSS phức tạp round 1.

### TC #7 — styling_settings TC_01 + TC_02 (Override cascade)

- **Status**: 🟡 partial — TC_01 PASS, TC_02 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §7
- **Notes**: TC_01 baseline OFF verified. Next: TC_02 flip ON + verify option panel render.

### TC #8 — popup TC_01 + TC_02 (modal focus management)

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §8
- **Notes**: fallback sang 2 Exception TCs (CSV không có "popup open trigger generic").

### TC #9 — paragraph TC_01 + text-edit cross-frame

- **Status**: ⚠ contract drift
- **Source**: [curated-tc-list.md](curated-tc-list.md) §9
- **Notes**: TC_01 failed due TC expected/default contract drift, not automation/app bug. Needs QA/dev decision before rerun.

### TC #10 — variant_picker TC_01 (radio/checkbox UI, no real product)

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §10
- **Notes**: chỉ verify UI render. Nếu env không có product variant → SKIP với reason.

### TC #11 — block_product_search TC_01 + TC_02

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §11
- **Notes**: TC_02 multi-step commit pattern (click → clear → fill). KHÔNG search query thật.

### TC #12 — block_button_full hover effects (animation + z-order)

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §12
- **Notes**: Pulse + hover routing + click-through. 3 actions combined.

### TC #13 — container reorder via Layers panel

- **Status**: 🟢 pending
- **Source**: [curated-tc-list.md](curated-tc-list.md) §13
- **Notes**: FALLBACK — CSV chưa có TC chuyên về Layers panel reorder. Closest match dùng tạm.

### TC #22 (deferred) — Multi-section link Go-to-section

- **Status**: ⏸ deferred — blocked on BUG-001
- **Source**: [curated-tc-list.md](curated-tc-list.md) § "Action coverage check" row #22
- **Resolved when**: BUG-001 fixed → add TC vào curated list round 2

---

## F. External feedback queue (cross-team, parallel track)

### F1 — QA metadata 100% empty

- **Status**: 🟢 ready (need to send feedback)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 2.6
- **Detail**: All 1,971 TCs across 101 CSVs empty `case_risk_level`, `case_need_automation`, `case_is_automated`, `case_is_api`, `case_qa_id`, `case_dev_id`
- **Owner**: QA team (external)
- **Action**: Raise tại next QA sync — request fill `case_need_automation` + `case_risk_level` cho 1,971 TCs
- **Estimate** (QA effort): ~4-8h
- **Resolved when**: ≥50% TCs have metadata filled

### F2 — Env seed priority list cho P2 (357 env-blocked TCs)

- **Status**: 🟢 ready (parallel track)
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 2.7
- **Owner**: Cross-team (Dev/Payment/DevOps/FE/Marketing/i18n/Risk)
- **Priority list** (7 items với TC count unlock):
  1. Real product với variant trong test-shop (~70 TCs) — Dev, 1-2 day
  2. PayPal/Stripe sandbox + buyer account (~220 smp\_\*) — Dev + Payment, 3-5 day
  3. Real custom domain + SSL (~70 domain/abandoned_checkout) — DevOps, 1-2 day
  4. Custom HTML/CSS/JS sanitizer pipeline visible SF (14 block_html_code) — FE, 1 day
  5. Campaign AI access + sample image_preview_id (2 block_button TC_11) — Marketing, 0.5 day
  6. Language Editor enable + sample keys (5 button/paragraph/heading) — i18n, 1 day
  7. Real fraud rule + chargeback simulation (6 fraud_order) — Risk, 2-3 day
- **Resolved when**: At least Priority 1 (real product + variant) seeded

---

## G. Future design (deferred — no active work)

### AI domain knowledge gap (WB UI lifecycle)

- **Status**: ⏸ deferred — will revisit after pilot 13-TC + retro evaluates need
- **Source**: [STILL-OPEN.md](STILL-OPEN.md) § 2.5
- **Detail**: Missing knowledge (Quick Setting/Quick Bar lifecycle, Add/Duplicate/Delete buttons, Settings vs Layers routing, search multi-step commit, z-order overlay, Mobile/Desktop responsive persist, Save vs Publish). Estimated impact 30-50% of failed automation attempts.
- **Approach pending**: Wait for pilot 13-TC + retro to detect "domain probe" pattern. If pattern confirmed → build `docs/reference/wb-ui-map.md` + slash command `/wb-ui-research`. If AI runs smooth → no doc needed.
- **Decision gate**: post-Q3 retro analysis
- **Estimate** (when ready to build): 1-2 day investigate + 2-3 day skeleton + ongoing iterative population

### Agent team build (Orchestrator + TestExecutor + SkillRefiner)

- **Status**: ⏸ deferred — manual workflow OK trong P1
- **Source**: [../design/agent-team.md](../design/agent-team.md)
- **Trigger**: After Q3 stable, consider build to automate manual relay chat workflow

---

## H. Resolved items (audit trail)

(Format: list của items đã ✅ resolved gần đây, keep for traceability — KHÔNG xoá)

- ✅ 2026-05-22 — Refactor folder structure + naming convention applied (11/13 fully verified, 2 partial gaps tracked in §C — Gap 1, Gap 2)
- ✅ 2026-05-22 — CSV scan complete (1,971 TCs / 101 CSV files / 22 distinct action verbs / 357 env-blocked / curated 13-TC ready)
- ✅ 2026-05-22 — STILL-OPEN.md updated với 5 new entries (#2.6 QA metadata, #2.7 env seed, #5c implementation gaps, Q1/Q2/Q3 next-action queue)
- ✅ 2026-05-22 — session-handover.md updated với post-verify state
- ✅ 2026-05-22 — TC_01 divider OpenCode + MiMo PASS 214s, 0 loop iter — SKILL ecosystem stable enough cho smaller model first-try, validate framework-agnostic (workflow portable Claude Code ↔ OpenCode)
- ✅ 2026-05-22 — SKILL csv_tc_runner timing instruction strengthen ("MUST capture" + anti-pattern explicit)
- ✅ 2026-05-26 — `/run-tc` observability hardening applied: planned steps printed, per-step progress emitted, action-log `## Planned steps` required, test-executor checklist upgraded to 8 items.
- ✅ 2026-05-26 — P1/P2 status reviewed: Divider TC_01/TC_02_2/TC_06 PASS, Button first-3 PASS, Styling TC_01 PASS/TC_02 pending, Paragraph TC_01 contract drift.
- ✅ 2026-05-22 — `docs/app-bugs/` registry created (Google Sheet companion). BUG-001 logged.
- ✅ 2026-05-21 — RETRO #5 cross-origin iframe + non-interactive divider → fixed via run-code + frameLocator + delta-id pattern
- ✅ 2026-05-21 — RETRO #7 drag drop coord cứng → fixed via Y-oscillation + delta-id (smoke 7/7 PASS)
- ✅ 2026-05-21 — Stagehand evaluation → rejected (xem docs/StageHand.md)
- ✅ 2026-05-21 — TC isolation principle → CLAUDE.md locked, SKILL refactored
- ✅ 2026-05-21 — Block identification mechanism scan → `docs/design/block-identification.md`
- ✅ 2026-05-21 — Selector tiering decision → CLAUDE.md locked (Tier 1 dynamic ID + Tier 2 semantic chain)
- ✅ 2026-05-21 — Per-TC timing measurement → `csv_tc_runner/SKILL.md` § Timing + `toml-reporter.ts` 2 optional field (`duration_ms`, `loop_iterations`)
- ✅ 2026-05-21 — Pilot block_divider v2 → 7/8 PASS (benchmark AG 5/8). Pattern delta-id + goto-reset + force-click validated end-to-end.
- ✅ 2026-05-21 — RETRO #9 login persist → `wb_auth_state` SKILL impl + smoke PASS. SPA auth quirk: DOM check thay URL regex.
- ✅ 2026-05-21 — Workflow file drift fix → `.agent/workflows/execute_test_block_wb.md` resolved 9 drift (4 BLOCKING + 5 MINOR).
- (Add more as items resolve)

---

## I. How to update this file

1. Khi item resolved → flip status to ✅ + add timestamp + 1-line outcome (move entry vào § H Resolved items)
2. KHÔNG xoá entry → preserve audit trail
3. New items discovered → add to appropriate section (A-G) với 🟢/🔵/⚠
4. Update "Last updated" header date
5. Cross-reference source doc luôn (vd "Source: [STILL-OPEN.md](STILL-OPEN.md) § X") — relative path từ `docs/project/active-work-tracker.md`
6. Re-sync với source docs định kỳ (weekly) để catch drift
7. Khi count items thay đổi (vd thêm TC vào pilot, BUG mới) → update count summary trong commit message

---

## J. Section count summary (snapshot 2026-05-26)

| Section              | Items                       | Status breakdown                                      |
| -------------------- | --------------------------- | ----------------------------------------------------- |
| A. Immediate queue   | 4                           | 3 ready, 1 blocked                                    |
| B. Doc consistency   | 1                           | 1 in-progress                                         |
| C. Tech debt / gaps  | 11                          | 3 resolved, remaining blocked/partial/deferred/design |
| D. App bugs          | 2                           | 1 open, 1 verify_deferred                             |
| E. 13-TC pilot       | 14 (13 active + 1 deferred) | 4 PASS, 1 partial, 1 contract drift, rest pending/gated/deferred |
| F. External feedback | 2                           | 2 ready (need raise)                                  |
| G. Future design     | 2                           | 2 deferred                                            |
| H. Resolved          | 19                          | audit trail (since 2026-05-21)                        |
