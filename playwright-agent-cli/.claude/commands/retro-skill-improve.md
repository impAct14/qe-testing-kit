---
name: retro-skill-improve
description: 3-phase retro loop — (0) verify pending app-bugs, (A) aggregate self-correction + loop-fix events từ action-logs → propose SKILL edits, (B) aggregate selector usage → propose data-testid additions. Mark action-logs processed after approval.
---

# /retro-skill-improve — SKILL improvement retro loop (3-phase)

## AI-agent portability note

Nếu client của bạn **không support slash command** như `/retro-skill-improve`, hãy đọc file này như một **execution spec** và thực thi workflow tương đương bằng tay.

- **Không giả định** agent/sub-agent specs hoặc referenced docs được auto-load — hãy **explicitly read** toàn bộ files trong mục **Read first** trước khi chạy.
- OpenCode/QE flow nên gọi trực tiếp file này trong prompt: `.claude/commands/retro-skill-improve.md`.
- Retro được phép đọc/write các runtime/doc files được liệt kê trong spec, nhưng **KHÔNG được apply SKILL edits, testid-audit updates, hoặc move/mark action-logs processed trước khi user approve proposal**.
- **STOP ở proposal stage** sau khi tạo `logs/aggregates/<timestamp>_retro_analysis.md`; chờ user approve/reject/partial approve rồi mới chạy Apply phase.

## Read first

Đọc theo thứ tự sau trước khi scan logs hoặc propose edits:

1. `CLAUDE.md` — CLI path, folder isolation, logs/docs location
2. `docs/specs/action-log-format.md` — action-log frontmatter, sections, embedded events, PASS criteria
3. `docs/specs/log-format.md` — self-correction / loop-fix event schema
4. `docs/specs/manual-verify-template.md` — Phase 0 app-bug verification prompt
5. `docs/specs/app-bug-template.md` — `docs/app-bugs/BUG-NNN_*.md` schema
6. `.claude/agents/skill-refiner.md` — detailed retro agent contract, dedup, source-isolation guard, apply rules
7. `docs/project/retro-summary.md` — history dedup; avoid re-proposing same SKILL+section fix
8. `docs/project/STILL-OPEN.md` — known implementation gaps + domain-knowledge decision gates
9. `docs/reference/testid-audit.md` — selector/testid priority plan for Phase B
10. `logs/action-logs/*.md` — pending runtime action-logs only; skip `processed/`, `archive/`, and evidence subfolders
11. `docs/app-bugs/*.md` — pending app-bug candidates for Phase 0

## Overview

Workflow này thay thế cách cũ (đọc 2 file log global). Bây giờ:

- Self-correction + loop-fix events EMBED bên trong từng action-log per-run tại `logs/action-logs/*.md` (gitignored runtime).
- App-bug candidates auto-tạo tại `docs/app-bugs/BUG-NNN_*.md` với `status: needs_user_verify`.
- Old global log files (`docs/self-correction-log.md`, `docs/loop-fix-log.md`) **deprecated** → moved sang `docs/archive/legacy-logs/` (frozen historical). KHÔNG đọc folder này.

Retro chạy theo thứ tự bắt buộc: **Phase 0 → Phase A → Phase B → Aggregate → Apply (sau user approval)**.

---

## Phase 0 — Pre-retro app-bug verify reminder

**Goal**: Reminder user verify pending app-bugs TRƯỚC khi proceed với retro analysis. Tránh noise do bug chưa được phân loại.

### Steps

1. Scan `docs/app-bugs/*.md` files.
2. Filter entries có YAML frontmatter `status: needs_user_verify`.
3. Với mỗi pending bug, output theo template `docs/specs/manual-verify-template.md`:

   ```
   ### BUG-<NNN> — <title>

   **Reproduce steps**:
   1. <step 1>
   2. <step 2>
   ...

   **Evidence**:
   - Screenshot: <path>
   - DOM dump: <path>
   - Console log: <path>

   **Ask user**: Verify manually rồi chọn 1 trong 3:
   - `confirmed` → mark Status=open, ready for Google Sheet logging
   - `rejected` → reclassify thành loop-fix event (move sang action-log § Loop-fix events để re-analyze ở Phase A)
   - `edge-case` → app bug edge case, capture more detail (giữ status=needs_user_verify, append note)
   ```

4. Apply user answers → update YAML frontmatter của từng bug file:
   - `confirmed` → `status: open`, append `verified_at: <ts>`, `verified_by: <user>`
   - `rejected` → `status: rejected_app_bug`, append entry vào target action-log section `## Loop-fix events` (re-analyze sau)
   - `edge-case` → giữ `status: needs_user_verify`, append note vào file body
5. Nếu user muốn skip verify → mark `status: verify_deferred` cho từng bug và continue. **WARN user**: "Retro có thể produce noise nếu chưa verify — recommend verify trước khi run Phase A."

### Hard rule

- **KHÔNG proceed sang Phase A** nếu user nói muốn verify nhưng chưa trả lời cho hết các pending bugs. Wait.
- Nếu 0 pending app-bug → skip Phase 0 cleanly, log "No pending app-bugs to verify ✓" và sang Phase A.

---

## Phase A — Failure events analysis (from action-logs)

**Goal**: Aggregate self-correction + loop-fix events across all pending action-logs → propose SKILL edits theo signature lặp.

**Default behavior** (intrinsic — user KHÔNG cần guard prompt): Auto-discover ALL `logs/action-logs/*.md` (top-level, skip `processed/` + `archive/` + evidence subfolders) với frontmatter `status: pending`. **Pre-propose dedup**: read current SKILL state + semantic-diff proposed_fix against current content → skip already-fixed (per skill-refiner.md § "Pre-propose dedup"). **Source isolation**: proposed runtime steps PHẢI pure Playwright public API (per `feedback_qe_source_isolation` — see skill-refiner.md § "Constraint on proposed runtime steps").

### Additional input sources (NEW 2026-05-24)

Beyond per-run action-logs, Phase A also reads:

1. **`docs/project/STILL-OPEN.md` §5c "Implementation gaps from post-refactor verify runs"** — known impl gaps NOT trong action-log SC event nào (vd DOM cross-origin, console ESM, screenshot regex). Đây là cross-run observations cần SKILL edits.

   Process từng gap như virtual SC event với category derived từ gap description:
   - "DOM cross-origin" → category: tool-misuse (wrong recipe)
   - "Console ESM" → category: tool-misuse
   - "Screenshot regex" → category: cli-syntax (filename pattern enforcement)

   Treat each gap as 1 SC entry equivalent. Propose SKILL edit per gap.

2. **Pending app-bug entries** (handled by Phase 0 separately).

→ Output proposals cho các gap này song song với action-log-derived proposals.

### Steps

1. Scan `logs/action-logs/*.md`, filter file có YAML frontmatter `status: pending`.

   Sample frontmatter (actual format post-refactor 2026-05-22):

   ```yaml
   ---
   status: pending
   run_id: <YYYYMMDDTHHMMSS>_<tc_id>_<ai_short>
   processed_at: ''
   processed_by: ''
   ---
   ```

   Note: `run_id` encodes tc_id + ai_short + timestamp (vd `20260522T162840_block_divider_TC_01_sonnet-cli`).

2. Per file: extract 3 categories:
   - `## Self-correction events` (entries có category field: cli-syntax | tool-misuse | domain-knowledge | tc-contract-drift | other)
   - `## Loop-fix events` (Pattern A discovery / Pattern B app-bug / Pattern C cascade)
   - Per-step **`Domain probes:`** field (inline, optional — chỉ logged khi AI explored UI để hiểu surface)

3. **Categorize entries by source**:
   - Self-correction events grouped by `category` field
   - Loop-fix events grouped by `classification` (Pattern A / B / C)
   - Domain probes aggregated per surface (Quick Bar, Layers panel, Override toggle, etc.)

   Domain-knowledge signals:
   - SC events với `category: domain-knowledge`
   - Domain probes inferences (vd "Quick Bar mounts AFTER block click")
   - Loop-fix Pattern A có selector exploration trong hypothesis

   → Aggregate domain-knowledge signal count per surface — input cho STILL-OPEN.md §2.5 decision gate (≥20% TCs có signal → cần build wb-ui-map).

4. Group entries cross-file theo **(category, signature)** = `(SC.category + skill + section + tried-command pattern)`.

   Route proposal type theo category:
   - **cli-syntax** → propose SKILL example update (correct syntax in CONTEXT hoặc anti-pattern callout)
   - **tool-misuse** → propose SKILL decision gate update (when to use tool X vs Y)
   - **domain-knowledge** → flag entry vào output section "STILL-OPEN.md §2.5 candidate evidence" — NOT a SKILL edit. Retro KHÔNG generate wb-ui-map; chỉ flag signal count.
   - **tc-contract-drift** → route to NEW folder `docs/tc-issues/<YYYYMMDD>_<tc_id>_<component>_contract.md`. Append summary: CSV expected vs WB source actual + escalate QA team confirm correct expected. **KHÔNG propose SKILL edit** — đây KHÔNG phải SKILL bug, KHÔNG phải app bug (verified actual via WB source code). Example: paragraph TC_01 Font-size CSV "Paragraph 1" actual WB default "Paragraph 2" (verified WebBuilderQuickSettings.tsx).
   - **other** → user review, no auto-route

   Ví dụ signature: `cli-syntax + drag-drop-block + § Path 1 Ref-based + testid= engine attempted on data-testid selector`.

5. Cross-reference evidence paths trong từng entry (screenshot / DOM dump / console log) — đảm bảo proposal có ground truth, không invent.

6. Output proposals grouped theo SKILL:

   ```
   ## SKILL: <name>
   Pending signatures: <N>

   ### Edit 1
   - Entries: <action_log_filename_1>, <action_log_filename_2>
   - Category: cli-syntax | tool-misuse | other
   - Section: <SKILL section heading>
   - Pattern detected: <description ngắn>
   - BEFORE:
     `<current SKILL text exact>`
   - AFTER:
     `<proposed SKILL text>`
   - Rationale: <1 line, vì sao change này fix signature>

   ### Edit 2
   ...
   ```

   Ngoài SKILL edits, output thêm section riêng cho domain-knowledge signals (NOT edits):

   ```
   ## Domain-knowledge signals (input cho STILL-OPEN.md §2.5 decision gate)

   | Surface | SC events (category=domain-knowledge) | Domain probes count | TCs affected |
   |---|---|---|---|
   | Quick Bar | ... | ... | ... |
   | Layers panel | ... | ... | ... |
   | ... | ... | ... | ... |

   **Total TCs có domain-knowledge signal**: <N> / <total pending action-logs scanned>
   **Decision gate threshold**: ≥20% → propose update STILL-OPEN.md §2.5 status to "build wb-ui-map" (requires user confirm separately).
   ```

### Hard rule

- KHÔNG re-process action-log có `status: processed` — dedup bắt buộc theo frontmatter.
- KHÔNG đọc deprecated `docs/archive/legacy-logs/*.md`.

---

## Phase B — Selector aggregation (NEW)

**Goal**: Aggregate selectors used across action-logs → identify fragile selectors → propose data-testid additions vào `docs/reference/testid-audit.md`.

### Steps

1. Scan **same** pending action-logs (cùng tập với Phase A).
2. Extract per-step field `Selector:` (raw selector string đã dùng).
3. Auto-classify mỗi selector theo tier:

   | Tier | Pattern          | Ví dụ                                                               |
   | ---- | ---------------- | ------------------------------------------------------------------- |
   | T1   | dynamic block-id | `[data-block-id="abc123"]`                                          |
   | T2   | semantic chain   | `section[data-section-id="..."] > [data-block-component="divider"]` |
   | T3   | coord-based      | `page.mouse.click(x, y)` hoặc `abs_coord`                           |
   | T4   | data-testid      | `[data-testid="..."]`                                               |
   | T5   | text-match       | `text=...`, `getByText(...)`                                        |
   | T6   | CSS class        | `.w-builder__...`                                                   |

4. Compute:
   - **Frequency table**: selector → count
   - **Tier distribution**: T1=X%, T2=Y%, T3=Z%, ...
   - **Failed-step selectors**: selectors xuất hiện trong step FAIL (cross-ref Phase A entries)

5. Cross-reference `docs/reference/testid-audit.md` Wave plan — selector nào trong audit chưa land, selector nào lặp fragile mà audit chưa propose.

6. Propose:
   - **data-testid additions priority update**: data-driven priority (selector lặp nhiều ở failed step → bump priority).
   - **SKILL edits**: nếu pattern selector lặp fragile (vd toàn dự T3 coord trên thin-block) → propose thêm rule selector tier vào SKILL liên quan.

### Output format

```
## Phase B — Selector analysis

### Frequency table (top 20)
| Selector | Count | Tier | Failed-step count |
|---|---|---|---|
| ... | ... | ... | ... |

### Tier distribution
- T1: X% (N selectors)
- T2: Y% (M selectors)
- ...

### Proposed testid additions (priority bump)
1. `<component>` — current audit priority P3, bump → P1 (used N times, M failed)
2. ...

### Proposed SKILL edits (selector pattern)
1. SKILL: <name>, Section: <heading>
   - Pattern: <description>
   - BEFORE / AFTER / Rationale như Phase A format
```

---

## Aggregate output file

Write toàn bộ analysis vào: `logs/aggregates/<YYYYMMDDTHHMMSS>_retro_analysis.md`

Cấu trúc:

```markdown
# Retro Analysis — <YYYYMMDDTHHMMSS>

**Scanned**: <N> action-logs (status=pending)
**App-bugs verified this session**: confirmed=<X>, rejected=<Y>, edge-case=<Z>, deferred=<W>

## Phase A — Failure events

<grouped proposals theo SKILL như format ở Phase A>

## Phase B — Selector analysis

<frequency table + tier distribution + propose testid + propose SKILL edits theo selector pattern>

## Proposed actions (consolidated)

1. SKILL edits: <list SKILL names + edit count>
2. testid_audit.md updates: <list component + new priority>
3. New BUG candidates (from rejected verify reclassified): <list>
4. TC-contract issues (escalate QA — NOT edits): <list count>

## TC-contract issues (escalate QA — expected value mismatch, NOT SKILL/app bug)

| TC ID   | Component   | Expected (CSV) | Actual (WB source)                | Issue file                                                 |
| ------- | ----------- | -------------- | --------------------------------- | ---------------------------------------------------------- |
| <tc_id> | <component> | <CSV value>    | <WB source value + verified path> | docs/tc-issues/<YYYYMMDD>_<tc_id>_<component>\_contract.md |
```

→ Output file path cho user → **STOP, hỏi user**: "Approve consolidated actions này không? (yes / no / partial — chỉ rõ items)".

**Retro pauses here** và waits for user approval before proceeding to Apply phase. Nếu chạy trong agent team thì SkillRefiner gửi proposal về Orchestrator; nếu chạy standalone bằng OpenCode/QE prompt thì chính agent đang chạy phải output proposal path + ask user approve/reject/partial. KHÔNG auto-proceed.

---

## Final apply step (sau user approval)

Chỉ chạy khi user explicitly approve. Steps:

1. **Apply SKILL edits** vào `.claude/skills/<name>/SKILL.md` ONLY (working mode 2026-05-24+).

   **Folder isolation note**: `.agent/skills/` sẽ được batch-sync từ `.claude/` ở 1 lần riêng — KHÔNG sync per-edit (save effort + avoid race conditions). Tracked như deferred task trong active-work-tracker.md.

   Snapshot of byte-identical pair at 2026-05-22: csv_tc_runner + drag-drop-block + wb_auth_state + execute_tc_for_block_wb. Sau mỗi retro session, drift expected — re-sync khi user trigger batch.

2. **Update mỗi action-log đã process**:
   - Edit YAML frontmatter: `status: pending` → `status: processed`
   - Append: `processed_at: <ts>`
   - Append: `processed_by: retro session <ts>`

3. **Move processed action-log files**:
   - From: `logs/action-logs/<file>.md`
   - To: `logs/action-logs/processed/<file>.md`

4. **Update `docs/reference/testid-audit.md`** priority nếu Phase B propose changes (apply theo approved list).

5. **Append summary** vào `docs/project/retro-summary.md`:

   ```
   ## <YYYY-MM-DD> retro session
   - Phase 0 verified: <N> app-bugs (confirmed=<X>, rejected=<Y>, edge-case=<Z>, deferred=<W>)
   - Phase A: handled <M> failure signatures → fixed <K> SKILL(s)
   - Phase B: proposed <L> testid additions to testid-audit.md
   - Action-logs processed: <N>
   - Aggregate analysis: logs/aggregates/<YYYYMMDDTHHMMSS>_retro_analysis.md
   ```

6. **Final output** cho user:
   - SKILLs updated: <list>
   - Action-logs processed: <N>
   - testid-audit updates: <list>
   - Aggregate analysis path: `logs/aggregates/<ts>_retro_analysis.md`
   - Remaining pending action-logs: <N> (sẽ pick lên ở retro session sau)
   - Next retro recommended: sau next pilot run

---

## Anti-patterns (HARD rules)

- **KHÔNG** re-process action-log có `status: processed` (dedup bắt buộc theo frontmatter).
- **KHÔNG** silently edit SKILL without user approval — STOP ở proposal output, wait approve.
- **KHÔNG** delete hoặc modify content của action-log — chỉ flip field `status` trong YAML frontmatter và move file sang `processed/`.
- **KHÔNG** modify root `qe-testing-kit/.agent/` (AG path isolated, folder isolation rule).
- **KHÔNG** đọc deprecated `docs/archive/legacy-logs/*.md` (frozen historical only).
- **KHÔNG** proceed past Phase 0 nếu user muốn verify nhưng chưa trả lời cho hết pending bugs — wait.
- **KHÔNG** pre-create `logs/aggregates/` files trước khi có analysis — runtime output only.

---

## Style notes

- Vietnamese mix English technical terms, no emoji.
- Concrete output examples ở mọi phase (BEFORE/AFTER block, YAML frontmatter sample, frequency table).
- Mỗi proposal phải có evidence path từ action-log (ground truth, không invent).
