# STILL OPEN — Items chưa cover

Last updated: 2026-05-24

Trace từ orchestrator initial findings + RETRO 2026-05-20. Update mỗi khi item move sang DONE hoặc có item mới phát hiện trong pilot.

---

## Critical — design debt phát hiện 2026-05-21

### 0. SKILL ecosystem coupled với playwright-cli (BREAK framework-agnostic principle)

- **Source**: User report 2026-05-21 — AG path hỏi "playwright-cli ở đâu?"
- **Severity**: CRITICAL — vi phạm core philosophy lock trong CLAUDE.md ("workflow + SKILL + Rule portable across tools")
- **Symptom**: 7+ SKILL hard-code `playwright-cli <verb>` trực tiếp trong invoke section (execute_tc_for_block_wb, drag-drop-block, iframe_pointer_fix, wb_dom_helper, csv_tc_runner, save_spinner_wait, wb_block_cleanup). AG path không có `playwright-cli` → break
- **Fix proper**: refactor SKILL dùng abstract verb (vd `INVOKE_DRAG`, `INVOKE_EVAL`) + tạo `docs/reference/tool-invocation-map.md` (CLI / MCP / AG mapping)
- **Estimate**: 3-4h refactor + verify
- **Workaround current**: skip AG path, dùng benchmark TOML sẵn có (`test_reports/execution_report_block_divider_20260513_124500.toml`) làm data point AG
- **Trigger fix**: sau khi xong pilot 2-3 block (button/accordion), trước onboard QE

---

## High severity (blocker cho pilot block 2/3)

### 1. WB widgets thiếu stable `data-testid` (RETRO #2)

- **Source**: orchestrator finding (a), `../reference/testid-audit.md` proposed 145 element
- **Severity**: HIGH — block khi pilot block có color picker / settings panel phức tạp (button, image, featured_collection)
- **Status**: PLAN — `../reference/testid-audit.md` ready, **CHƯA IMPLEMENT**. Wave 0 (Base UI pass-through) là blocker chung
- **Owner**: FE team (chat khác đang xử lý)
- **Blocks**: pilot block 2/3 stability, Tier 2 spec gen reliability

### 2. Picker overlay phá nth-selector của `input[type=number]` (RETRO #3)

- **Source**: orchestrator finding (b), RETRO #3
- **Severity**: HIGH — pilot button/image/featured sẽ chạm
- **Status**: WORKAROUND — dùng `[data-block-id="..."]` scope (smoke CP6 work), fragile khi nhiều input cùng panel
- **Fix permanent**: phụ thuộc Wave 1 testid (color-hex-input, length-number-input, spacing-display-input)
- **Blocks**: same as #1

### 2.5. AI domain knowledge gap — WB UI lifecycle (HIGH PRIORITY)

- **Status**: ✅ **GATE PASSED 2026-05-25 — build `wb-ui-map.md` confirmed needed**
- **Decision applied**: 2026-05-25 (retro 20260525T172737)
- **Evidence triggering gate**: 62.5% (5/8) TCs in retro 20260525T172737 showed domain-knowledge signals; previous retro 20260525T081105 showed 58%. Trend confirms persistent gap, well past 20% threshold across two retro runs.
- **Next action**: Schedule build of `docs/reference/wb-ui-map.md` per the 3-tier hybrid approach (pre-batch source scan + inline runtime updates + retro gap detection). Separate ticket; not auto-built by this retro.
- **Source**: User report 2026-05-22 + observed across multiple pilot TCs
- **Severity**: HIGH — main contributor to loop-fix iterations + HARD STOP failures
- **Estimated impact**: 30-50% of failed automation attempts attributable to discovery problem (not actual app bugs)

**Symptoms observed**:

- TC_03 divider v2: AI loop 3 attempt tìm Quick Bar toolbar (BCR=0 thin block), không biết fallback Layers panel — ~8 phút wasted
- TC_15 button: 3 approach để reach section settings (preview coord / Layers hover / Layers click) — ~12 phút wasted
- TC_13 button: Auto-effect button bị Hover dropdown overlay che, AI mò 2 attempt — ~5 phút wasted
- TC_07 button: Search input cần pattern `click → fill "" → fill "Button"` multi-step commit, AI gen single `fill` fail — ~3 phút wasted

**Missing knowledge AI cần**:

- Quick Setting / Quick Bar — khi nào mở, trigger nào, BCR caveat cho thin block
- Add / Duplicate / Delete buttons — vị trí, khi nào visible, fallback path
- Settings Panel vs Layers Panel routing — when each is the right surface
- Search input commit pattern (multi-step)
- Z-order overlay handling (popover che adjacent button)
- Mobile/Desktop toggle behavior + responsive value persistence
- Save state vs Publish state (draft vs live)

**Current workaround**: AI mò qua loop 3 attempts → HARD STOP → mark SKIP. Cost ~5-15 phút wasted per missing-knowledge case.

**Approach — wait-and-see + verify via retro pattern (decided 2026-05-24)**:

1. **KHÔNG build wb-ui-map trước** — chưa biết AI có thực sự cần guide. Tránh over-engineer trước khi có evidence.

2. **Run pilot 13-TC** với current SKILL stack (xem [curated-tc-list.md](curated-tc-list.md))

3. **Retro analyze action-logs**:
   - Detect pattern "AI tried locator A, B, C để hiểu surface trước khi success"
   - Count frequency per surface (Quick Bar, Layers panel, Override toggle, etc.)
   - Confirm via **Domain probes field** trong action-log (added 2026-05-24 — xem [../specs/action-log-format.md](../specs/action-log-format.md))
   - Classification: Self-correction events có `category: domain-knowledge` flag

4. **Decision gate post-pilot**:
   - **< 20% TCs hit domain probe** → KHÔNG build wb-ui-map, AI runs smooth → close entry as resolved
   - **≥ 20% TCs có domain probes** → CONFIRM cần usage guide → build 3-tier hybrid (pre-batch wb-ui-map + inline runtime updates + retro gap detection)

5. **Why retro alone KHÔNG generate doc**: action-log chỉ chứa symptoms (selector failed, drag delta=0), không có source code knowledge. Doc generation = AI runtime với source access (Tier 1 pre-batch hoặc Tier 2 inline) — NOT retro.

**Effort if confirmed needed**:

- 2-4h batch source scan (web_builder/ + storefront/)
- 1-2h verify critical surfaces qua headed run
- 30-60 min per new TC inline updates (incremental)

**Effort if NOT needed (best case)**:

- 0 — close entry, no further action

**Decision date**: post pilot 13-TC completion (~10-12 working days from Q3 start)

**Related**:

- Action-log Domain probes field spec: [../specs/action-log-format.md](../specs/action-log-format.md)
- Retro skill Phase A: [../../.claude/commands/retro-skill-improve.md](../../.claude/commands/retro-skill-improve.md)
- User feedback source: archived note `docs/archive/Next_step.md` L3-10

### 2.6. QA metadata empty 100% across 1,971 TCs (HIGH PRIORITY — external feedback)

- **Source**: CSV scan 2026-05-22 — see [test-coverage-matrix.md](test-coverage-matrix.md) § "QA metadata signal density"
- **Severity**: HIGH (blocks scale-out)
- **Symptom**: All 1,971 TCs across 101 CSV files have empty values trong:
  - `case_risk_level` (High/Med/Low) — empty
  - `case_need_automation` (Y/N) — empty
  - `case_is_automated` — empty
  - `case_is_api` — empty
  - `case_qa_id`, `case_dev_id` — empty
- **Impact**:
  - Không có authoritative priority signal từ QA team
  - Curation phải dùng keyword heuristic trên `step_action` text — accuracy không cao
  - Round 2+ curation rounds sẽ không data-driven without metadata fill
- **Workaround current**: Heuristic tiering qua keyword match (xem [test-curation-rationale.md](test-curation-rationale.md))
- **Proper fix**: Feedback QA team fill ít nhất 2 field cho all 1,971 TCs:
  - `case_need_automation` = Y / N
  - `case_risk_level` = High / Med / Low
- **Owner**: QA team (external — cross-team coordination required)
- **Decision**: defer ngay, raise với QA lead at next sync
- **Estimate** (QA effort): ~4-8h fill metadata cho 1,971 TCs assuming pre-existing classification knowledge

### 2.9. Cross-AI workflow verification — Gemini/MiMo log discipline (HIGH PRIORITY — handoff blocker)

- **Source**: Retro 2026-05-25 EOD #2 (`logs/aggregates/20260525T172737_retro_analysis.md`) + action-log compliance audit 2026-05-26 (Sonnet 5/8 compliant, Gemini 2/8 violate spec ~60%)
- **Severity**: **HIGH** — critical for QE end-user handoff (Gemini Vietnamese / MiMo dùng production)
- **Symptom**:
  - **Gemini AI runs violate action-log spec ~60% mandatory fields**:
    - File thin (~50 lines vs Sonnet ~150 lines)
    - Skip ## Self-correction events + ## Loop-fix events + ## Closing sections
    - Drop per-step REQUIRED fields (Tool/Selector/Args/stderr/Evidence) — chỉ 1-line summary
    - Combine multi-step ("Step 1 & 2: Add Divider") — anti-pattern
    - Mark "PASS" khi SF cross-frame fail "block not found due to cache/delay" — violate strict PASS criteria
    - Misuse Domain probes field (log result thay vì exploration)
  - MiMo runs chưa verified post-SKILL-rewrite (2026-05-25 EOD v2 Path 1 full mouse sequence + spec updates 2026-05-26)
- **Root cause** (per retro evaluation 2026-05-26):
  - **Primary = spec gap + agent spec gap**, NOT AI capability gap
  - Spec ghi structure nhưng KHÔNG enforce pre-submit validation
  - test-executor.md mandate structure cho CLI path (Sonnet ran on), nhưng KHÔNG reach Gemini-AG (different tool layer + agent prompt path)
  - Smaller models drop "secondary" fields khi prompt budget tight
- **Mitigation applied 2026-05-26**:
  - `action-log-format.md` § PASS criteria HARD + Required/Optional explicit per-step + Domain probes placement lock
  - `log-format.md` § Retry chain SC count rule (N attempts = N-1 SC entries)
  - `test-executor.md` § Pre-submit 7-item self-validation checklist + Action-log discipline anti-pattern
  - `csv_tc_runner` § Pre-report validation step với bash grep enforcement
- **Verification needed (next phase)**:
  - **Step 1**: Re-run TC_01 với Gemini (AG path) sau spec updates → check Gemini logs conform spec ≥90%
  - **Step 2**: Re-run TC_01 với MiMo (CLI path) → verify SKILL Path 1 v2 + spec updates work cho smaller model
  - **Step 3**: Compare cross-AI log structure (Sonnet baseline vs Gemini vs MiMo) — quantify gap
  - **Step 4**: Nếu vẫn drift → harden enforcement (csv_tc_runner reject report nếu missing required fields, force re-run)
- **Owner**: Self + cross-team coordination (Gemini AG path khác agent prompt route)
- **Decision gate**: Post Step 1 pilot 6/6 PASS + Step 5 `/start-loop` smoke PASS → spawn cross-AI verification batch
- **Estimate**: 4-6h re-run + analyze; +2-4h enforcement layer harden nếu cần
- **Resolved when**: Gemini + MiMo runs produce action-logs match spec compliance ≥90% (Sonnet baseline 95%+) + retro Phase A parse 100% successful cross-AI
- **Related**:
  - `feedback_slash_command_intrinsic_guards` memory — pattern detection rule
  - `feedback_qe_source_isolation` memory — Playwright public API only
  - Retro evaluation 2026-05-26 — 5 P proposals (P1-P5 all applied)

---

### 2.8. Tool-agnostic — thống nhất khác biệt CLI vs MCP (HIGH PRIORITY — long-term)

- **Source**: User feedback 2026-05-24 — sau khi compare CLI vs MCP reliability
- **Severity**: HIGH (long-term goal — framework-agnostic principle locked trong CLAUDE.md)
- **Symptom**: SKILL hiện tại hard-code lệnh `playwright-cli <verb>` → chỉ work với CLI tool. AG path + MCP path KHÔNG dùng được same SKILL.
- **Impact**:
  - Workflow không transfer giữa tools — phải rewrite SKILL khi đổi tool
  - Bugs CLI-specific (vd ref translation drift) không reproduce ở MCP, nhưng SKILL không phân biệt được
  - Cản trở migrate sang tool tốt hơn nếu phát hiện sau này
- **Goal**:
  - Abstract SKILL khỏi tool-specific verbs
  - Mỗi SKILL invoke qua abstract verb (`INVOKE_DRAG`, `INVOKE_EVAL`, `INVOKE_SNAPSHOT`)
  - Bridge file `docs/reference/tool-invocation-map.md` map abstract verb → concrete tool command (CLI / MCP / AG / etc.)
- **Approach** (multi-phase):
  - Phase 1: Identify CLI-specific quirks vs Playwright-generic patterns (sau Q3 pilot có evidence)
  - Phase 2: Define abstract verb vocabulary (~10-15 verbs cover 95% use case)
  - Phase 3: Refactor 1-2 SKILL pilot (vd drag-drop-block + execute_tc_for_block_wb) qua abstract verbs
  - Phase 4: Update remaining SKILLs incremental
- **Owner**: Self (refactor work)
- **Decision**: defer — trigger sau pilot 13-TC stable (cần data evidence về CLI vs MCP differences)
- **Estimate**: 1-2 week refactor work (sau khi có pilot evidence)
- **Related**: TD-1 (SKILL ecosystem coupled với playwright-cli) — entry này là PROPER FIX, TD-1 là workaround current

---

### 2.7. Env seed priority list cho P2 (357 env-blocked TCs)

- **Source**: CSV scan 2026-05-22 — see [test-coverage-matrix.md](test-coverage-matrix.md) § "Env-blocked"
- **Severity**: HIGH (blocks 18% of all TCs)
- **Symptom**: 357/1,971 TCs (18%) cannot be automated by AI alone — need external setup
- **Impact**:
  - Realistic AI-only ceiling = 662 block-level in-scope TCs (out of 1,971 total)
  - 1,279 non-block TCs + 30 in-block T4 TCs require external env
- **Priority list** (parallel track với P1):

| Priority | Env to seed                                         | TCs unlocked                                 | Owner          | Estimate                |
| -------- | --------------------------------------------------- | -------------------------------------------- | -------------- | ----------------------- |
| 1        | Real product với variant trong test-shop            | ~70                                          | Dev            | 1-2 day                 |
| 2        | PayPal/Stripe sandbox + buyer account               | ~220 (all smp\_\*)                           | Dev + Payment  | 3-5 day (sandbox setup) |
| 3        | Real custom domain + SSL                            | ~70 (domain, abandoned_checkout)             | DevOps         | 1-2 day                 |
| 4        | Custom HTML/CSS/JS sanitizer pipeline visible in SF | 14 (block_html_code)                         | FE team        | 1 day                   |
| 5        | Campaign AI access path + sample image_preview_id   | 2 (block_button TC_11)                       | Marketing team | 0.5 day                 |
| 6        | Language Editor enable shop config + sample keys    | 5 (block_button TC_09 + paragraph + heading) | i18n team      | 1 day                   |
| 7        | Real fraud rule + chargeback simulation             | 6 (fraud_order)                              | Risk team      | 2-3 day                 |

- **Decision**: parallel track with P1 — start P0+P1 (real product) immediately if possible
- **Action**: cross-team coordination — propose env seed in next QA-Dev sync
- **Owner**: Dev team lead + QA lead

---

## High priority — Immediate next action queue

Sequenced 3-step next-action queue from post-verify analysis (2026-05-22).

### Q1. Invoke `/retro-skill-improve` end-to-end test (30-45 min) — VERIFY RETRO

Inputs ready in `logs/action-logs/`:

- 1 pending action-log Sonnet (2 self-correction events `status: pending`)
- 1 pending action-log MiMo (1 loop-fix event `status: pending`, classification = Pattern A)
- 0 app-bugs `needs_user_verify` → Phase 0 skip
- ~12 selectors used → Phase B aggregation test

Expected output: `logs/aggregates/<ts>_retro_analysis.md` với:

- Phase A: propose SKILL edits cho 3 events (CLI syntax fix, screenshot path enforcement, drag verify-and-retry pattern)
- Phase B: selector tier distribution (T1 dynamic-id + T4 data-testid heavy)
- 3 implementation gap entries from §5c integrated nếu retro reads STILL-OPEN

Purpose: End-to-end verify retro skill cycle Test → Log → Fix → Re-run. Hiện chưa test cycle nào.

### Q2. Fix 2 implementation gaps (DOM cross-origin + console capture) (1-2h)

Process from Q1 retro output:

- Update `csv_tc_runner` SKILL với frameLocator.evaluate template cho DOM snapshot
- Research + implement CDP `Runtime.consoleAPICalled` subscribe path cho console capture
- Re-run TC_01 verify gaps closed (evidence DOM + console paths populated thay vì "N/A")

Purpose: Close evidence capture gaps trước khi pilot 13-TC scale-out.

### Q3. Start 13-TC curated pilot (8-12 working days)

Execute curated-tc-list.md theo order:

- D1-D2: TC #1-#3 regression baseline (divider 4-TC, already prove + new SKILL)
- D3-D4: TC #5 (button_full settings + Save-vs-Publish gap)
- D5-D6: TC #7 (styling_settings Override cascade) + TC #8 (popup focus)
- D7-D8: TC #6 (html_code custom render) + TC #9 (paragraph fill-input) + TC #10 (variant_picker UI)
- D9-D10: TC #4 BUG-002 retest gate; TC #11 (search multi-step); TC #12 (animation+z-order); TC #13 (layers panel)
- Buffer 1-2 days: retro audit + selector quality assess

Purpose: Cover 21/22 action verbs, foundation cho OpenCode full coverage.

**Status**: Q1 ready to invoke immediately; Q2 depends on Q1 output; Q3 sequential after Q1+Q2 stable.

---

## Medium severity

### 3. Login state không persist giữa daemon session (RETRO #9)

- **Source**: orchestrator finding (e), RETRO #9
- **Severity**: MEDIUM — waste ~30s mỗi smoke + risk SSO interrupt
- **Status**: SKILL CREATED ✓ — `.agent/skills/wb_auth_state/SKILL.md` (161 dòng, 2026-05-21). Verb signature verified từ MS CLI inventory. Smoke test pending Dev manual run.
- **Precondition trước smoke**: tạo `playwright-agent-cli/.gitignore` với `.cache/` + `screenshots/` (folder mới chưa gitignore)
- **Smoke test 2 step**: (1) login + `state-save .cache/auth.json` (2) close daemon, re-launch, `state-load .cache/auth.json` + goto + verify URL không redirect /login

### 4. Model tiering benchmark Opus vs MiMo vs Gemini — **PARTIAL achievement 2026-05-22**

- **Source**: Topic 4 chốt session 1, locked decision `model_tiering`
- **Severity**: MEDIUM — Definition of done không đạt được dù pilot PASS
- **Status**: **PARTIAL** — TC_01 divider chạy MiMo (OpenCode) PASS 214s, 0 loop iter (`reports/run_block_divider_TC_01_opencode_mimo_20260522_004730.toml`). **Definition of Done "MiMo chạy ngang Opus, không còn loop fix" → ACHIEVED for TC_01**.
- **Còn lại**:
  - Re-run TC_01 với Opus sau SKILL fix timing (run trước duration_ms = 0 → bug, không fair compare)
  - Run Gemini (Antigravity) cho TC_01 → 3-way data point
  - Extend sang TC khác (TC_02_2 color, button TC, accordion TC) khi env ready
- **Estimate còn lại**: 2-3h cho re-run Opus + Gemini cùng TC_01

### 5. Doc so sánh tool cho QE

- **Source**: Topic 6 chốt session 1
- **Severity**: MEDIUM — chưa onboard QE được
- **Status**: BLOCKED bởi pilot 2 block stable
- **Estimate**: 1-2h

---

## Medium severity (cont.)

### 5b. TC_03 Quick Bar surfacing — toolbar BCR=0 (new from pilot v2)

- **Source**: Pilot block_divider v2 (`reports/execution_report_block_divider_v2_20260521_171341.toml`)
- **Severity**: MEDIUM — block các TC test toolbar action (Duplicate/Move/Hide/Save-as-template) cho thin blocks
- **Symptom**: `.w-builder__element-action` containers report 0×0 BCR ngay cả khi divider `is-selected-element="true"`
- **Recommendation** (từ legacy loop-fix-log §7, archived ở `docs/archive/legacy-logs/loop-fix-log.md`): `waitForFunction` on BCR > 0 trước click; fallback Layers panel
- **Status**: NEW, defer xử lý sau khi pilot 1-2 block khác để xem pattern có chung cho thin blocks không

### 5c. Implementation gaps from post-refactor verify runs (2026-05-22 Sonnet + MiMo)

- **Source**: 2 verify runs after 2026-05-22 refactor — see [logs/action-logs/20260522T162840_action_log_block_divider_TC_01_sonnet-cli.md](../../logs/action-logs/20260522T162840_action_log_block_divider_TC_01_sonnet-cli.md) + [logs/action-logs/20260522T095257_action_log_block_divider_TC_01_mimo-cli.md](../../logs/action-logs/20260522T095257_action_log_block_divider_TC_01_mimo-cli.md)
- **Severity**: MEDIUM (3 SKILL-level gaps detected at runtime)

**Gap 1 — Cross-origin iframe DOM snapshot blocked**

- **Status**: ✅ RESOLVED 2026-05-22 (W3a2 patch wave) — verified retro 20260523T181053. `csv_tc_runner` SKILL lines 127-139 đã có `frameLocator.evaluate` template + anti-pattern callout.
- **Follow-up**: Cross-SKILL drift fixed retro 20260523T181053 — `execute_tc_for_block_wb` SKILL lines 168 + 214 đã update từ `contentDocument` → `frameLocator` (sync với `csv_tc_runner` rule).

**Gap 2 — Console log capture fail (ESM restriction in run-code)**

- **Status**: ✅ RESOLVED 2026-05-22 (W3a2 patch wave) — verified retro 20260523T181053. `csv_tc_runner` SKILL lines 141-179 đã có `page.on('console', ...)` buffer template + CDP `Runtime.consoleAPICalled` alternative + anti-pattern (KHÔNG `import('chrome-remote-interface')` trong run-code).

**Gap 3 — Screenshot filename inconsistency**

- **Status**: ✅ RESOLVED 2026-05-22 (W3a2 patch wave) — verified retro 20260523T181053. `csv_tc_runner` SKILL line 105 đã có regex `^\d{8}T\d{6}_step\d+(_attempt\d+)?_[a-z_]+\.png$` enforced + filename pattern spec line 100-112.

**Retro 20260523T181053 outcome**: 3/3 §5c gaps confirmed resolved. NEW cross-SKILL drift (execute_tc_for_block_wb stale `contentDocument` refs) discovered + fixed cùng pass. Sonnet SC-1 (engine syntax anti-pattern) added vào execute_tc_for_block_wb § Insert Panel.

---

### 5d. Testid attribute naming convention split (awareness — 2026-05-23)

- **Source**: Retro 20260523T181053 Phase B selector audit
- **Severity**: LOW (awareness only — not breaking current tests, but causes selector strategy confusion)
- **Finding**: Web Builder dùng `data-testid` (no hyphen). Dashboard auth pages dùng `data-test-id` (hyphenated). Selector logic must remember switch theo surface.
- **Decision needed**: unify convention vs document split — defer to orchestrator.
- **Status**: Logged trong `docs/reference/testid-audit.md` § Convention split.

---

## Low severity

### 6. Loop fix protocol centralize

- **Source**: Topic 2 chốt session 1 + incident 2026-05-21 (AI vi phạm hard cap, tự investigate sau 3/3 fail)
- **Severity**: ELEVATED LOW → **MEDIUM** — incident chứng minh wording soft khiến AI không stop. Đã patch csv_tc_runner + drag-drop-block với HARD STOP rule explicit + anti-pattern list (2026-05-21)
- **Status**: PARTIAL FIX in-place. Centralize thành `docs/reference/loop_fix_protocol.md` vẫn pending để áp dụng cho mọi SKILL future
- **Estimate**: 30 phút (sau khi có thêm 1-2 pilot data)

---

## Verify queue

- [x] **Workflow file `.agent/workflows/execute_test_block_wb.md`** — verify done + fixed. 9/9 drift resolved (4 BLOCKING + 5 MINOR). 5-step structure preserved. Grep clean (0 stale references). Sub-agent fix ~5 phút.
- [x] **wb_auth_state smoke test** — PASS ✓ (`reports/smoke_wb_auth_state_20260521T102713Z.toml`). SPA auth quirk discovered → SKILL updated dùng DOM check thay vì URL regex.
- [x] **`playwright-agent-cli/.gitignore`** — done

---

## Move to DONE

(Track items moved out của STILL-OPEN, để verify regression)

- ✅ 2026-05-21 — RETRO #5 cross-origin iframe + non-interactive divider → fixed via run-code + frameLocator + delta-id pattern
- ✅ 2026-05-21 — RETRO #7 drag drop coord cứng → fixed via Y-oscillation + delta-id (smoke 7/7 PASS)
- ✅ 2026-05-21 — Stagehand evaluation → rejected (xem docs/StageHand.md)
- ✅ 2026-05-21 — TC isolation principle → CLAUDE.md locked, SKILL refactored
- ✅ 2026-05-21 — Block identification mechanism scan → `playwright-agent-cli/docs/design/block-identification.md`
- ✅ 2026-05-21 — Selector tiering decision → CLAUDE.md locked (Tier 1 dynamic ID + Tier 2 semantic chain)
- ✅ 2026-05-21 — Per-TC timing measurement → `csv_tc_runner/SKILL.md` § Timing measurement + `toml-reporter.ts` 2 optional field (`duration_ms`, `loop_iterations`), TypeScript clean, backward compat OK
- ✅ 2026-05-21 — Pilot block_divider v2 → **7/8 PASS** (benchmark AG 5/8). TC_01-02_4 + TC_04 + TC_05 PASS. TC_03 SKIP (new blocker — Quick Bar BCR=0). TC_04 Mobile bug của benchmark đã được fix (Padding-sharing). Pattern delta-id + goto-reset + force-click validated end-to-end (`reports/execution_report_block_divider_v2_20260521_171341.toml`)
- ✅ 2026-05-21 — RETRO #9 login persist → `wb_auth_state` SKILL impl + smoke PASS. SPA auth quirk: dùng DOM `input[type=password]` thay URL regex (`reports/smoke_wb_auth_state_20260521T102713Z.toml`)
- ✅ 2026-05-21 — Workflow file drift fix → `.agent/workflows/execute_test_block_wb.md` resolved 9 drift (4 BLOCKING + 5 MINOR). Reference đúng 7 SKILL mới, không còn stale (browser_subagent, qa_automation_engineer, ui_debug_agent, smart-locator-agent)
- ✅ 2026-05-22 — TC_01 divider OpenCode + MiMo PASS 214s, 0 loop iter → SKILL ecosystem stable enough cho smaller model first-try. Validate framework-agnostic (workflow portable Claude Code ↔ OpenCode).
- ✅ 2026-05-22 — SKILL csv_tc_runner timing instruction strengthen ("MUST capture" + anti-pattern explicit). Lý do: pilot button v1 + CLI v3 đều skip timing fields → không so sánh được wall-clock.
- ✅ 2026-05-22 — `docs/app-bugs/` registry created (Google Sheet companion for tracking). BUG-001 logged: WB silent target reassignment khi delete "Go to section" target (TC_15 button pilot v1)
