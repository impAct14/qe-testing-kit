# Action Log Format Spec

**Updated**: 2026-05-22
**Supersedes**: [`docs/_action-log-format-spec.md`](../_action-log-format-spec.md) (old version, will be `git mv` to archive)
**Companion**: [log-format.md](./log-format.md) (event schema), [toml-report-schema.md](./toml-report-schema.md) (TOML summary)

Action-log = **structured per-step audit trail của mỗi TC run** + **embedded feedback-loop events** (self-correction + loop-fix HARD STOP). TOML giữ compact (id/result/note/duration/loop), action-log chứa toàn bộ detail + evidence + events.

---

## Why this format

1. **Audit AI work**: confirm AI thực sự invoke tool + verify, không bluff "PASS".
2. **Training signal**: pattern phát hiện step nào AI hay sai → trigger retro.
3. **Debug regression**: TC fail sau N tuần → đọc action-log để biết step nào regressed.
4. **Fair model compare**: smaller model (MiMo) có viết detail như Opus không → SKILL discipline signal.
5. **Single source of truth per run**: feedback events + evidence + steps đều trong 1 file → không cross-file race.
6. **Retro-driven dedup**: YAML frontmatter `status` field cho retro skill scan O(N file).

---

## When to create

BẮT BUỘC tạo cho **mỗi TC run** (full mode hay smoke mode). Reference từ TOML report qua field `action_log` ở `[info]` section.

```toml
[info]
...
action_log = "logs/action-logs/20260522T165700_action_log_block_divider_TC_01_opus-cli.md"
```

Field này optional ở TOML schema (backward compat), MANDATORY cho mọi run mới từ 2026-05-22.

---

## File location + naming

**Path** (gitignored runtime folder): `qe-testing-kit/playwright-agent-cli/logs/action-logs/<filename>.md`

**Filename**: `<YYYYMMDDTHHMMSS>_action_log_<tc_id>_<ai_short>.md`

- Timestamp **front-loaded** để natural sort theo thời gian.
- `<tc_id>`: e.g. `block_divider_TC_01`
- `<ai_short>`: e.g. `opus-cli`, `mimo-cli`, `mimo-mcp`, `sonnet-cli`, `gemini-ag`
- Convention: kebab cho ai short, underscore cho tc_id segments (preserve giống TOML report).

**Example**: `20260522T165700_action_log_block_divider_TC_01_opus-cli.md`

**Migration note**: trước 2026-05-22 file ở `docs/action-logs/` và check-in git. Từ giờ ở `logs/action-logs/` và **gitignored**. Retro / archive script tự move + flip `status: archived` khi cần preserve.

Tạo folder `logs/action-logs/` (+ sub `screenshots/`, `dom/`, `console/`) nếu chưa tồn tại.

---

## YAML frontmatter

```yaml
---
status: pending          # pending | processed | archived
run_id: 20260522T165700_run_block_divider_TC_01_opus-cli
processed_at: ""         # ISO 8601 set by /retro-skill-improve
processed_by: ""         # e.g. "/retro-skill-improve@claude-opus-4-7"
---
```

Semantic:

| Field | Filled by | Purpose |
|---|---|---|
| `status` | runner (init `pending`), retro skill (flip `processed`), archive script (flip `archived`) | Dedup driver — retro skill chỉ scan `pending` |
| `run_id` | runner | TOML report basename (no extension) — 1:1 link |
| `processed_at` | retro skill | ISO 8601 timestamp |
| `processed_by` | retro skill | Identifier of skill + model |

---

## Body structure (template)

```markdown
---
status: pending
run_id: <run_id>
processed_at: ""
processed_by: ""
---

# Action Log — <tc_id>

**Run ID**: <run_id>
**TC**: <tc_id> — <scenario>
**AI**: <ai_client> + <ai_model> (effort: <ai_effort>)
**Tool layer**: <CLI | MCP | AG>
**Started**: <timestamp_start>
**Ended**: <timestamp_end>
**Total**: <total_duration_ms> ms
**Result**: PASS | FAIL | SKIP
**Loop iterations**: <count>

---

## Planned steps

Plan is written **before execution starts** so headed users can follow Chrome UI and headless users can audit intended flow after the run.

| # | Step title | Source | Expected evidence |
|---|---|---|---|
| 0 | Setup — daemon/auth/viewport/iframe/baseline | runner | Setup table populated |
| 1 | <step title from CSV or pre-condition> | CSV `step_action` / pre-condition | <DOM/style/screenshot/report evidence expected> |
| 2 | <step title from CSV> | CSV `step_action` | <expected evidence> |

Rules:
- Every planned step must have a matching `### Step N — ...` or `### Pre-Step N — ...` block under `## Steps` unless it is explicitly marked SKIP with reason.
- Do not combine planned steps later (e.g. planned Step 1 + 2 cannot become `### Step 1 & 2`).
- If runtime discovers an extra required pre-step, add it to `## Planned steps` before executing it and mark Source = `runtime-precondition`.

---

## Setup

| Item | Value | Verified |
|---|---|---|
| OS window | 1920×1080 | yes via `outerWidth` check |
| CSS viewport | 1920×1080 | yes via `innerWidth` check |
| Auth method | state-load / fresh-login | yes via DOM `!hasLoginForm` |
| Iframe pointer fix | injected | yes via `pointerEvents="auto"` |
| Baseline snapshot | N blocks captured | yes |

---

## Steps

### Step 1 — <step_name>

**REQUIRED fields (bắt buộc — missing → invalid log + retro warn)**:

- **Tool invoked**: `<exact bash command or tool call>` — KHÔNG paraphrase, copy raw command
- **Selector**: `<exact selector string used, or "N/A" nếu step non-DOM (URL nav, wait, etc.)>` — empty string KHÔNG acceptable
- **Result**: PASS | FAIL | RETRY → PASS (attempt N/3) | SKIP
- **Duration**: ~<seconds>s

**CONDITIONAL fields (bắt buộc khi điều kiện)**:

- **stderr**: `<exact playwright-cli stderr>` — REQUIRED khi Result = FAIL hoặc RETRY. Omit nếu PASS clean.
- **Args**: `<key args>` — REQUIRED nếu Tool có args. Skip nếu trivial verb (vd `playwright-cli close`).
- **Evidence**: `<DOM query result | count | computed style | snapshot ref>` — REQUIRED cho verify step. Skip cho setup step thuần.

**OPTIONAL fields**:

- **Domain probes**: only nếu AI scan/explore UI để hiểu surface, KHÔNG phải retry vì error. Format:
  - probe 1: `<action AI took to explore>` → `<observation>`
  - probe 2: ...
  - inference: `<conclusion AI drew về UI behavior>`
- **Note**: only if non-trivial context

### Step 2 — <step_name>
...

(Repeat per step. **Anti-pattern**: 1 mega-step "all defaults verified" hoặc combine "Step 1 & 2: Add Divider" — split per assertion / per action. Mỗi step = 1 atomic action.)

### Domain probes — placement lock (BẮT BUỘC 2026-05-26)

**PER-STEP INLINE ONLY** — Domain probes là field **inline trong step** nơi exploration xảy ra, KHÔNG phải top-level section.

**Anti-pattern**:
- ❌ KHÔNG tạo top-level `## Domain probes` section — phá retro Phase B aggregation per-surface (action-log-format.md line 189 routes probes by surface)
- ❌ KHÔNG split probe vào file riêng — probe + step context BẮT BUỘC cùng 1 step block
- ❌ KHÔNG ghi top-level section "Domain probes" rồi reference vào step — duplicate + drift

Probe luôn belong to 1 specific step exploration context. Surface them as inline field:

```
### Step N — <step_name>
- ...
- **Domain probes**:
  - probe 1: <action> → <observation>
  - probe 2: <action> → <observation>
  - inference: <conclusion>
- ...
```

### Domain probes — khi nào log

Log section này khi AI phải **explore UI để hiểu cách tương tác**, KHÔNG phải retry vì error. Examples:

- AI snapshot Quick Bar → không thấy → click block → re-snapshot → Quick Bar visible → inference: "Quick Bar mounts AFTER block selection, not on hover"
- AI tìm Save button → có 2 candidates `[data-testid=save]` + `header > button:contains("Save")` → thử cả 2 → header button is dimmed/disabled, testid one works → inference: "Use testid Save, header Save is for stage save not block"
- AI mở Override toggle → toggle vô hiệu → check pre-condition → cần active theme → inference: "Override Site Styles requires active theme first"

Nếu KHÔNG có exploration → KHÔNG cần log field này (giảm noise).

Anti-pattern:
- KHÔNG log probe khi đơn thuần là syntax retry (vd `playwright-cli testid=foo` → `playwright-cli run-code with locator`) — đó là Self-correction event category=cli-syntax, không phải domain probe
- KHÔNG log probe khi simple selector miss + retry với fallback — đó là Self-correction category=tool-misuse

---

## PASS criteria (BẮT BUỘC — strict)

TC mark `Result: PASS` chỉ khi **TẤT CẢ 3 điều kiện** đều satisfy:

1. **All assertions verified** — mọi property trong Verifications table có `Status: yes` (Actual match Expected). 1 mismatch = FAIL toàn TC.
2. **Cross-frame match** (nếu TC require SF verify) — `getComputedStyle` ở SF iframe match WB sidebar value. Nếu SF "block not found" / "cache delay" / "timeout" → **FAIL** hoặc **SKIP với reason explicit**, KHÔNG PASS.
3. **No anomalies in evidence** — KHÔNG có console error chưa explain, KHÔNG có DOM rendered collapsed (BCR=0), KHÔNG có inconsistency giữa sidebar value vs DOM source-of-truth.

**Anti-pattern PASS**:
- Mark PASS khi SF cross-frame fail với reason "cache delay" — đây phải SKIP với `skip_reason: "SF cache delay — cannot verify cross-frame"` hoặc FAIL nếu TC contract require live verify.
- Mark PASS khi 10/11 checks PASS + 1 FAIL — đây là FAIL toàn TC. Nếu fail là TC contract drift (CSV expected sai vs app source) → category `tc-contract-drift` + escalate QA, KHÔNG mark PASS.
- Mark PASS không có Verifications table — verify step phải explicit document.

→ Validator pre-report (csv_tc_runner SKILL) check 3 conditions trên trước khi write Result field.

---

## Verifications

Section này chỉ được xuất hiện **sau khi tất cả `### Step N` / `### Pre-Step N` blocks đã kết thúc**. KHÔNG chèn Step block mới sau `## Verifications`.

Per spec của TC (vd default settings):

| # | Property | Expected | Actual | Source | Status |
|---|---|---|---|---|---|
| 1 | Width | 50% | 50% | sidebar input value + DOM `width:50%` | yes |
| 2 | Height | 2px | 2px | sidebar input + DOM `height:2px` | yes |
| 3 | Background | Color [5] | rgb(23,8,8) | DOM `background-color` | yes |

---

## Self-correction events

(Embed entry inline theo schema [log-format.md § Self-correction event schema](./log-format.md#self-correction-event-schema). Nếu không có event → ghi "None".)

### entry-20260522-165800-a1b2c3

- skill: execute_tc_for_block_wb
- section: Sidebar (Settings Panel)
- step_ref: Step 4
- category: cli-syntax
- tried: `playwright-cli click --ref e5`
- failed_error: "Unknown flag --ref"
- corrected_to: `playwright-cli click e5`
- proposed_fix: "Update SKILL example to remove --ref flag — verb dùng positional"
- handled_by: ""

### SC category enum

- **cli-syntax**: AI dùng sai CLI verb / flag / selector syntax. Examples: `testid=foo` engine not supported, screenshot path as positional arg interpreted as CSS selector, `--source/--target` flag instead of positional. Fix: update SKILL với correct example.

- **tool-misuse**: AI dùng đúng CLI syntax nhưng wrong tool cho job. Examples: `playwright-cli click` cho thin-block instead of `frameLocator.click({force:true})`, `eval` instead of `run-code` for async. Fix: update SKILL với decision gate (when to use which tool).

- **domain-knowledge**: AI thiếu kiến thức về app UI behavior. Examples: tried locator A then B because didn't know Quick Bar mounts AFTER click, missed Override toggle requires active theme. Fix: post-pilot retro decide if wb-ui-map.md needed (xem STILL-OPEN.md #2.5).

- **other**: Edge cases không fit 3 categories trên. Should be rare.

Retro Phase A filter by `category` → group "domain-knowledge" SC events + Domain probes → count frequency per surface → decision gate cho usage guide.

---

## Loop-fix events

(Embed entry inline theo schema [log-format.md § Loop-fix event schema](./log-format.md#loop-fix-event-schema). Nếu không có HARD STOP → ghi "None".)

### block_divider_TC_03 step 7 — FAIL after 3 attempts (2026-05-22T17:02:14Z)

- step_text: "Drag accordion block into preview body"
- attempts:
  1. `playwright-cli drag e5 e9` → "Source ref not draggable"
  2. `playwright-cli drag e5 e9` (retry post snapshot refresh) → "Target dropzone not visible"
  3. `playwright-cli drag e5 e9` → "Source ref not draggable"
- hypothesis: "Insert-panel ref invalidate sau snapshot refresh — need re-resolve ref pre-drag"
- classification: loop-fix
- handled_by: ""

---

## Evidence captures

(Paths relative to `playwright-agent-cli/`. Optional — only if AI captured.)

Label đúng theo artifact type, KHÔNG gắn `at fail` nếu đó là success/preview evidence.

- Screenshot at fail: `logs/action-logs/screenshots/20260522T170214_step7_fail.png`
- DOM snapshot at fail: `logs/action-logs/dom/20260522T170214_step7_dom.json`
- Console (last 5s before fail): `logs/action-logs/console/20260522T170214_step7_console.json`
- Preview screenshot: `logs/action-logs/screenshots/20260522T165940_step4_preview.png`
- Storefront verification snapshot: `logs/action-logs/screenshots/20260522T170102_step5_sf.png`

---

## SF cross-frame verify (nếu có)

- **URL**: <test_sf_url>
- **Computed CSS**: <key properties verified>
- **Status**: yes / no

---

## Closing

- Daemon close: yes
- State saved: yes (`.cache/auth.json`)
- Report TOML: `reports/<report_filename>.toml`
```

---

## Field reference — new fields (vs old spec)

| Field | Where | Purpose |
|---|---|---|
| YAML `status` | frontmatter | Dedup driver for retro skill |
| YAML `run_id` | frontmatter | TOML 1:1 link |
| YAML `processed_at` / `processed_by` | frontmatter | Audit trail of retro processing |
| `## Planned steps` | section | Expected flow written before execution; maps planned steps to actual step blocks for headed/headless audit |
| Step `Selector:` | per-step | Raw selector string used — retro skill aggregates pattern (no per-step assessment) |
| Step `stderr:` | per-step (FAIL/RETRY only) | Exact CLI stderr — preserves raw debug context |
| `## Self-correction events` | section | Embedded events (was in global file) |
| `## Loop-fix events` | section | Embedded HARD STOP entries (was in global file) |
| `## Evidence captures` | section | Paths to screenshot/DOM/console for fail / app-bug detect |

---

## Anti-patterns

- KHÔNG thiếu `## Planned steps` — headless audit phải biết expected flow trước actual steps.
- KHÔNG đặt `### Step N` block sau `## Verifications` — tất cả step/pre-step phải nằm trọn trong `## Steps`.
- KHÔNG để `Loop iterations` ở action-log header lệch với `loop_iterations` trong TOML `[[test_cases]]` — retry count phải sync 1:1.
- KHÔNG label sai artifact trong `## Evidence captures` (vd preview screenshot nhưng ghi `Screenshot at fail`).
- KHÔNG ghi "All settings verified" 1 dòng — split per verification với evidence riêng.
- KHÔNG bỏ tool call exact (vd "click insert" không có bash command) — phải có invoked command đầy đủ.
- KHÔNG hide retry — phải ghi "RETRY → PASS (attempt N/3)" để audit AI loop.
- KHÔNG trùng lặp với TOML — action-log là **detail**, TOML là **summary**.
- KHÔNG tạo log sau khi xong toàn bộ — phải append step-by-step trong khi chạy (resilient nếu crash).
- KHÔNG ghi selector assessment / quality judgment ở step — **raw selector only**. Retro skill chịu trách nhiệm aggregate + đánh giá.
- KHÔNG quên YAML frontmatter — file không có `status:` → retro skill skip.
- KHÔNG ghi event vào global `docs/self-correction-log.md` / `docs/loop-fix-log.md` (deprecated, xem [log-format.md](./log-format.md)).
- KHÔNG paraphrase stderr — copy raw, kể cả ANSI escape.

---

## Related files

| File | Vai trò |
|---|---|
| [log-format.md](./log-format.md) | Event schema embedded trong action-log |
| [toml-report-schema.md](./toml-report-schema.md) | TOML compact summary |
| [manual-verify-template.md](./manual-verify-template.md) | Pre-retro verify cho app-bug candidate |
| [app-bug-template.md](./app-bug-template.md) | `docs/app-bugs/BUG-NNN_*.md` schema |
