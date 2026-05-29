---
name: run-tc
description: Execute test case(s) for a block CSV file using playwright-cli (Microsoft v0.1.13). Single TC or full suite mode. Outputs action-log + TOML report per current spec.
---

# /run-tc — Execute Test Case(s) [shorthand command]

## STRICT TOOL CONSTRAINT (BẮT BUỘC — đọc trước tiên)

Workflow này dùng **Microsoft Playwright Agent CLI v0.1.13** qua Bash. KHÔNG dùng native browser tools của AI agent client (vd Antigravity's `browser_subagent`, browser_navigate, browser_click, browser_drag, etc. — full list dưới).

### Allowed tools

- `Bash` tool để chạy `npx playwright-cli <verb>` commands
- `Read` / `Write` cho file IO (action-log, TOML, evidence)
- `SendMessage` (nếu trong agent team context)

### BANNED tools (dù AG/Cursor/Windsurf có native browser tools)

- `browser_navigate`, `browser_click`, `browser_drag`, `browser_drop`
- `browser_snapshot`, `browser_evaluate`, `browser_take_screenshot`
- `browser_fill_form`, `browser_type`, `browser_hover`, `browser_press_key`
- `browser_select_option`, `browser_wait_for`, `browser_tabs`, `browser_close`
- `browser_console_messages`, `browser_network_request(s)`
- `browser_run_code_unsafe`, `browser_handle_dialog`, `browser_file_upload`
- Bất kỳ MCP `mcp__playwright__*` tools (đó là dành cho `/run-tc-mcp`, KHÔNG cho `/run-tc`)

### Why strict

- **Reproducibility**: playwright-cli daemon là single source — output deterministic
- **TOML report compatibility**: action-log spec assume playwright-cli verb invocation
- **Cross-client portability**: spec work cho mọi AI agent (Claude Code, AG, Cursor, etc.) nếu tất cả dùng same tool layer
- **Evidence**: pilot evidence (Sonnet PASS, Haiku PASS) dùng playwright-cli — tránh state drift

### Verify Step 0 (BẮT BUỘC trước Pre-flight)

```bash
npx playwright-cli --version
```

Expect: `v0.1.13` (hoặc compatible patch). Nếu version sai hoặc lỗi `command not found` → STOP, escalate user check `package.json` + `npm install`.

### Fallback nếu AI agent KHÔNG support Bash

Nếu client không có Bash tool (rare) → STOP và inform user. Workflow này KHÔNG có fallback sang native browser tools — đó là `/run-tc-mcp` (separate command).

---

## AI-agent portability note

Nếu client của bạn **không support slash command** như `/run-tc`, hãy đọc file này như một **execution spec** và thực thi workflow tương đương bằng tay.

- **Không giả định** các SKILL/spec được auto-load — hãy **explicitly read** toàn bộ files trong mục **Read first** trước khi chạy.
- **Giữ nguyên tool layer constraints** của file này: chỉ dùng **Bash + `npx playwright-cli ...`**. Nếu client không support workflow Bash-based này, **STOP** và report blocker thay vì tự chuyển sang MCP/native browser tools.
- **CLI override precedence is HARD**: nếu user đã pass đủ `--builder` + `--sf` + `--email` + `--password`, agent **MUST NOT read `.env` at all**. Không được mở `.env` để "check", "confirm", hay "inspect" nữa vì mọi required runtime inputs đã được resolve từ CLI args.

## Usage

```
/run-tc <csv-name> <scope> [--builder=<url>] [--sf=<url>] [--headless]
```

Args:

- `<csv-name>` — CSV filename WITHOUT `testcases_` prefix và `.csv` extension. Examples:
  - `block_divider`
  - `block_button_full`
  - `popup`
  - `paragraph`
  - `block_html_code`
  - `styling_settings`
- `<scope>` — One of:
  - `TC_NN` — Single TC by ordinal (e.g. `TC_01`, `TC_02_2`, `TC_06`, `TC_18`)
  - `full` — All TCs in the CSV (cascade with stop conditions)
- `--builder=<url>` — Optional. Override Web Builder URL. Default: `.env` `TEST_BUILDER_URL`
- `--sf=<url>` — Optional. Override Storefront preview URL. Default: `.env` `TEST_SF_URL`
- `--email=<email>` — Optional. Override login email. Default: `.env` `TEST_EMAIL`
- `--password=<password>` — Optional. Override login password. Default: `.env` `TEST_PASSWORD`
- `--headless` — Optional. Run browser trong headless mode (no visible window). Default: **headed** (visible window, dễ debug).

### ⚠ Security note credentials override

`--email` + `--password` args giúp test multi-account (vd test tenant khác / sandbox khác). NHƯNG có risks:

- **Chat history persist**: credentials xuất hiện trong conversation log → đừng commit chat log
- **Logs**: tránh paste vào public Slack / GitHub issue
- **Default behavior**: nếu KHÔNG cần multi-account → bỏ flag, dùng `.env` (an toàn hơn — credentials không vào chat)

**Recommend**: chỉ dùng `--email`/`--password` cho sandbox test accounts hoặc isolated tenants, KHÔNG cho production credentials.

### Headed vs Headless

| Mode                        | When to use                                                                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Headed** (default)        | Single run, debug, develop SKILL, manual verify visual. Có thể thấy browser window thật → easier diagnose flaky steps.                                   |
| **Headless** (`--headless`) | Parallel runs (5+ chat song song KHÔNG đủ màn hình cho 5 browser windows), CI/cron scheduled runs, full-suite batch. Tiết kiệm RAM ~30%, faster ~10-20%. |

**Caveat headless**:

- KHÔNG dùng được CDP `Browser.setWindowBounds` (no OS window) → chỉ set CSS viewport via `playwright-cli resize 1920 1080`
- Một số TC drag-add có thể khác behavior giữa headed/headless. Luôn follow SKILL `drag-drop-block`; nếu lệch mode thì log action-log thay vì đổi strategy tự phát.

Examples:

- `/run-tc block_divider TC_01` — Single TC, **headed** (default)
- `/run-tc block_divider TC_01 --headless` — Single TC, **headless** mode
- `/run-tc block_divider full --headless` — Full suite headless (faster)
- `/run-tc block_divider TC_01 --builder=URL_A --headless` — Override builder + headless
- `/run-tc block_button_full TC_18 --builder=URL_B --sf=SF_URL_B --headless` — Full override cho parallel runs (3+ chat đồng thời ko clutter screen)

### Khi nào dùng URL override

- **Parallel runs**: 2+ chat chạy đồng thời, mỗi chat dùng WB instance khác → tránh conflict edit cùng WB. Pair với `/run-tc-mcp` runs trên instance khác để chia tải.
- **Test specific shop**: TC requires specific storefront state (vd shop có product setup, theme khác).
- **Multi-env**: dev/staging/specific tenant.

### Anti-pattern

- KHÔNG hard-code URL trong CSV `step_action`
- KHÔNG override email/password qua args (security)
- KHÔNG dùng URL có trailing space hoặc path khác convention

## Pre-flight checks

1. Verify CWD = `qe-testing-kit/playwright-agent-cli/`. Nếu sai → exit + ask user `cd` first.
2. **Resolve URLs + credentials + mode** (dynamic args + `.env` fallback).
   - Parse `--builder=<url>`, `--sf=<url>`, `--email=<email>`, `--password=<password>`, `--headless` flags từ args trước.
   - **Nếu đã có đủ 4 override** `--builder` + `--sf` + `--email` + `--password` → **KHÔNG đọc `.env`**.
   - Chỉ đọc/check `.env` cho các giá trị còn thiếu sau khi parse CLI overrides.
   - Nếu sau bước resolve vẫn thiếu giá trị required thì mới ERROR.
     2.5. **Resolve URLs + credentials + mode** (dynamic args + `.env` fallback):
   - Parse `--builder=<url>`, `--sf=<url>`, `--email=<email>`, `--password=<password>`, `--headless` flags từ args
   - `builder_url`:
     - If `--builder=<url>` provided → use override
     - Else → use `.env` `TEST_BUILDER_URL`
     - If both missing → ERROR `"TEST_BUILDER_URL required (set in .env or pass --builder=<url>)"`
   - `sf_url`:
     - If `--sf=<url>` provided → use override
     - Else → use `.env` `TEST_SF_URL`
     - If both missing → ERROR `"TEST_SF_URL required (set in .env or pass --sf=<url>)"`
   - `email`:
     - If `--email=<email>` provided → use override (security warning logged)
     - Else → use `.env` `TEST_EMAIL`
     - If both missing → ERROR `"TEST_EMAIL required (set in .env or pass --email=<email>)"`
   - `password`:
     - If `--password=<password>` provided → use override (security warning logged)
     - Else → use `.env` `TEST_PASSWORD`
     - If both missing → ERROR `"TEST_PASSWORD required (set in .env or pass --password=<password>)"`
   - `browser_mode`:
     - If `--headless` present → `headless`
     - Else → `headed` (default)
   - Verify URLs match pattern `http(s)://...` (basic format check). Trailing space → trim + warn.
   - **Print resolved config trước run** (mask password):
     ```
     Resolved config:
     - Builder URL: <url>          (source: cli-override | .env)
     - SF URL:      <url>          (source: cli-override | .env)
     - Email:       <email>        (source: cli-override | .env)
     - Password:    *****          (source: cli-override | .env)
     - Browser:     <headed | headless>
     - CSV:         <csv-name>
     - Scope:       <scope>
     - AI:          <model + effort>
     ```
   - Nếu credentials đến từ cli-override → log security warning "credentials in chat history, recommend .env cho daily use".
3. Locate CSV at `../test_cases/testcases_<csv-name>.csv`. Nếu missing → list available CSVs trong `../test_cases/` matching `testcases_*<csv-name-fragment>*.csv`.
4. Parse scope:
   - If `TC_NN` → verify TC exists trong CSV (count unique `case_name` rows, find ordinal). Nếu missing → list available TC ordinals.
   - If `full` → count TCs in CSV. Nếu > 10 → ask user confirm (may take > 1h) trước khi proceed.
5. Verify Q2 SKILL fixes runtime-ready (csv_tc_runner has `frameLocator.evaluate` + console subscribe + screenshot regex — verified W3a2):
   ```bash
   grep -q "frameLocator.*evaluate.*outerHTML" .claude/skills/csv_tc_runner/SKILL.md && echo "Q2 fixes detected ✓"
   ```

### Print resolved config (BẮT BUỘC trước khi run)

```
Resolved config for this run:
- Builder URL: <url>          (source: <cli-override | .env>)
- SF URL:      <url>          (source: <cli-override | .env>)
- Browser:     <headed | headless>
- Email:       <email from .env>
- CSV:         <csv-name>
- Scope:       <scope>
- AI:          <model + effort>
```

→ User có thể abort ngay nếu URL sai trước khi chạy 30+ phút. Bound tất cả CLI invocations dưới đây tới `builder_url` / `sf_url` đã resolve, KHÔNG re-read `$TEST_BUILDER_URL` / `$TEST_SF_URL` env directly.

### Live progress output (BẮT BUỘC — user monitor Chrome/headless)

Sau khi parse CSV + scope, nhưng **trước daemon/auth/step execution**, output plan cho phiên chạy:

```
Planned steps for <tc_id> (<N> steps):
0. Setup — daemon/auth/viewport/iframe/baseline
1. <CSV step_action or pre-condition action>
2. <CSV step_action>
...
```

Trong lúc chạy, emit progress line trước và sau mỗi atomic step/pre-step:

```
RUNNING Step <i>/<N> — <step title>
PASS Step <i>/<N> — <short evidence>; action-log updated: <path>
FAIL Step <i>/<N> — <reason>; evidence: <paths>; action-log updated: <path>
SKIP Step <i>/<N> — <reason>; action-log updated: <path>
```

Rules:

- Không expose password/token trong progress output.
- Headed mode: progress line giúp user map Chrome UI với step đang chạy.
- Headless mode: progress line + action-log là observability chính; không chạy silent 5+ phút nếu đang execute step dài.
- Nếu phát sinh retry/probe trong cùng step, print `RETRY Step <i>/<N> attempt <m>/3 — <reason>` trước retry.

## Read first (auto-loaded)

Order matters — locked decisions first, then format specs, then SKILLs, then TC data.

1. [CLAUDE.md](../../CLAUDE.md)
2. [docs/specs/action-log-format.md](../../docs/specs/action-log-format.md)
3. [docs/specs/toml-report-schema.md](../../docs/specs/toml-report-schema.md)
4. [docs/specs/app-bug-template.md](../../docs/specs/app-bug-template.md)
5. [.claude/skills/execute_tc_for_block_wb/SKILL.md](../skills/execute_tc_for_block_wb/SKILL.md)
6. [.claude/skills/csv_tc_runner/SKILL.md](../skills/csv_tc_runner/SKILL.md) — BẮT BUỘC đọc kỹ §:
   - "Action log per TC" (frontmatter + per-step format)
   - "Per-run log embedding" (events embed in same file)
   - "Evidence capture on FAIL" (DOM frameLocator, console subscribe, screenshot regex)
   - "HARD STOP auto-classification" (Pattern A/B/C)
   - "Domain probes" (when to log)
   - "Self-correction event category" (cli-syntax | tool-misuse | domain-knowledge | other)
   - "Loop control" (3-attempt HARD STOP cap)
7. [.claude/skills/drag-drop-block/SKILL.md](../skills/drag-drop-block/SKILL.md) — canonical drag-add workflow; read before any drag-add step
8. [.claude/skills/iframe_pointer_fix/SKILL.md](../skills/iframe_pointer_fix/SKILL.md)
9. [.claude/skills/wb_auth_state/SKILL.md](../skills/wb_auth_state/SKILL.md)
10. `../test_cases/testcases_<csv-name>.csv` → filter by scope

## Execute workflow

Follow `execute_tc_for_block_wb` workflow + `csv_tc_runner` orchestration:

1. **Daemon start** — invoke theo `browser_mode` resolved ở Pre-flight 2.5:
   - **headed (default)**: `npx playwright-cli open --headed "<resolved_builder_url>"`
   - **headless** (`--headless` flag): `npx playwright-cli open "<resolved_builder_url>"` (KHÔNG --headed flag)
   - Use `builder_url` từ Pre-flight 2.5 (KHÔNG dùng `$TEST_BUILDER_URL` env directly nếu override provided)

2. **Auth flow** — try `state-load .cache/auth.json` first. Verify via DOM `!!document.querySelector('input[type=password]')` (SPA auth quirk). Nếu invalid → fresh login dùng resolved `email` + `password` từ Pre-flight 2.5 → `state-save .cache/auth.json` (chỉ save nếu credentials từ `.env`, KHÔNG save khi credentials đến từ cli-override để tránh persist credentials vào cache file).

3. **Viewport setup** — dual verify (only **CSS viewport** trong headless mode):
   - CSS viewport: `playwright-cli resize 1920 1080` (cả 2 modes)
   - OS window: CDP `Browser.setWindowBounds` qua `run-code` — **CHỈ headed mode** (headless không có OS window)
   - Verify headed: `eval` returns `{inner: "1920x1080", outer: "1920x1080"}`
   - Verify headless: `eval` returns `{inner: "1920x1080"}` (skip outer check)

4. **Iframe pointer fix** — inject SKILL `iframe_pointer_fix` trước khi tương tác với `#preview`.

5. **Baseline snapshot** — `playwright-cli run-code` → `frameLocator('#preview').locator('body').evaluate(...)` extract all `data-block-id` → baseline cho delta verify.

6. **Per-TC loop**:
   - Read CSV row for current TC
   - Build `## Planned steps` + print `Planned steps for <tc_id>` before executing any step
   - Execute steps theo `step_action` text
   - Drag-add default = follow SKILL `drag-drop-block` Path 1 via `playwright-cli run-code` full mouse sequence
   - Settings verify via sidebar + DOM
   - SF cross-frame verify — `playwright-cli tab-new "<resolved_sf_url>"`. Use `sf_url` từ Pre-flight check 2.5 (KHÔNG dùng `$TEST_SF_URL` env directly nếu override provided). Then `getComputedStyle` on `[data-block-id]`.
   - Save → wait save spinner stop (SKILL `save_spinner_wait`)
   - TC isolation reset (between TCs): `dialog-accept` → `goto <resolved_builder_url>`

7. **Per-step rules**:
   - Before each step, print `RUNNING Step <i>/<N> — <step title>`
   - Log Tool / Selector / [Domain probes if exploring] / Args / Result / [stderr if fail] / Evidence / Duration
   - Append action-log immediately after each step, then print terminal progress `PASS/FAIL/SKIP Step <i>/<N> — ...; action-log updated: <path>`
   - Self-fix cap 3 attempts → HARD STOP → auto-classify Pattern A/B/C
   - Per-step timeout 60s → SKIP với reason
   - Evidence capture on every FAIL attempt (screenshot + DOM via `frameLocator.evaluate` + console buffer)

## Mandatory outputs

### Single TC mode (`TC_NN`)

1. **TOML report**: `reports/<YYYYMMDDTHHMMSS>_run_<tc_id>_<ai_short>.toml`
   - Schema: [docs/specs/toml-report-schema.md](../../docs/specs/toml-report-schema.md)
   - Fields: `timestamp_start`/`end`, `total_duration_ms`, `ai_client`/`model`/`effort`/`provider`, `action_log` path, `[[test_cases]]` với `duration_ms` + `loop_iterations`

2. **Action log**: `logs/action-logs/<YYYYMMDDTHHMMSS>_action_log_<tc_id>_<ai_short>.md`
   - YAML frontmatter: `status: pending`, `run_id`, `processed_at: ""`, `processed_by: ""`
   - Sections theo [action-log-format.md](../../docs/specs/action-log-format.md) spec
   - Append REALTIME (mỗi step, không write 1 lần cuối)

3. **App-bug candidate** (only if Pattern B HARD STOP):
   - `docs/app-bugs/BUG-NNN_<slug>.md`
   - Status: `needs_user_verify`
   - Theo template [docs/specs/app-bug-template.md](../../docs/specs/app-bug-template.md)

### Full mode (`full`)

1. Per-TC outputs (1+2 above) cho mỗi TC trong CSV
2. PLUS execution suite report: `reports/<YYYYMMDDTHHMMSS>_execution_<csv-name>.toml`
   - Aggregate result of all TCs
   - Multi-TC `[[test_cases]]` array

## Constraints (HARD)

- KHÔNG cleanup pre-condition (TC isolation principle — delta verify only)
- KHÔNG write to global `docs/loop-fix-log.md` / `docs/self-correction-log.md` (deprecated, frozen archive)
- KHÔNG cleanup standalone blocks tự động — chỉ Delete nếu TC contract yêu cầu rõ
- KHÔNG sync `.agent/skills/` (working mode 2026-05-24+)
- KHÔNG modify SKILL files trong khi run (read-only on SKILLs)
- KHÔNG pause hỏi user verify khi HARD STOP — auto-create BUG candidate + continue/SKIP
- Loop fix cap 3 → HARD STOP → KHÔNG investigate console/DOM thêm trong cùng run

## Stop conditions

- Single TC: TC done (PASS/FAIL/SKIP) → daemon close → output summary
- Full mode:
  - All TCs done → daemon close
  - 3 TCs liên tiếp SKIP/FAIL (Pattern C cascade) → STOP, escalate user
  - Per-TC timeout 30 min → SKIP TC, mark, next
  - Setup cascade fail (auth/viewport/daemon) → STOP, escalate

## Output summary

Sau khi done, output:

```
TC executed: <count>
Result: PASS=<x> FAIL=<y> SKIP=<z>
Duration: <ms>
Action logs: <list paths>
Reports: <list paths>
App-bugs created: <count if any>
Next: /retro-skill-improve to process pending events
```

## Anti-patterns

- KHÔNG bỏ qua read first list (lazy load → SKILL drift)
- KHÔNG run multiple TCs trong single mode (use `full` thay vì loop manual)
- KHÔNG write action-log post-mortem (REALTIME append rule)
- KHÔNG skip Domain probes section khi AI thực sự explored UI (log có giá trị cho retro Phase A)
- KHÔNG mix category SC events (vd `cli-syntax` SC mà label `domain-knowledge`)
- KHÔNG modify retro-skill-improve, agent specs, hay any SKILL file trong run

## Related

- Workflow execute: [.claude/skills/execute_tc_for_block_wb/SKILL.md](../skills/execute_tc_for_block_wb/SKILL.md)
- Orchestration: [.claude/skills/csv_tc_runner/SKILL.md](../skills/csv_tc_runner/SKILL.md)
- Output format: [docs/specs/action-log-format.md](../../docs/specs/action-log-format.md)
- TOML schema: [docs/specs/toml-report-schema.md](../../docs/specs/toml-report-schema.md)
- App-bug template: [docs/specs/app-bug-template.md](../../docs/specs/app-bug-template.md)
- Curated 13-TC list (recommended TCs): [docs/project/curated-tc-list.md](../../docs/project/curated-tc-list.md)
- MCP variant (parallel-run capable, dùng URL override tương tự): [/run-tc-mcp](run-tc-mcp.md)
- Post-run retro: `/retro-skill-improve`
- Auto-loop multiple TCs via agent team: `/start-loop` (uses `.claude/agents/orchestrator.md`)
