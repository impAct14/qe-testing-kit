---
name: run-tc
description: Execute test case(s) for a block CSV file using playwright-cli. Single TC or full suite mode. Outputs action-log + TOML report per current spec.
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
- URL có thể lấy từ tham số, thông tin xác thực chỉ lấy tại môi trường cục bộ.

## Usage

```
/run-tc <csv-name> <scope> [--builder=<url>] [--sf=<url>] [--headless]
```

Args:

- `<csv-name>` — dùng tên ngắn như `block_divider` hoặc đường dẫn tương đối tới CSV trong `../test_cases/` như `divider/v2/tc.csv`. Kiểm tra đường dẫn đã chuẩn hóa nằm trong thư mục này.
- `<scope>` — ID cụ thể theo kết quả parser, hoặc `full` cho cả file. Chỉ dùng thứ tự TC_NN khi file không có ID.
- `--builder=<url>`, `--sf=<url>` — URL của môi trường được chọn.
- `--headless` — mặc định chạy headed. Không truyền thông tin đăng nhập qua tham số hoặc chat.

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

1. Chạy trong `playwright-agent-cli/`. Với tên ngắn, dùng `../test_cases/testcases_<csv-name>.csv`. Với đường dẫn, lấy tương đối từ `../test_cases/`. Kiểm tra đúng file, không tự thay bằng file gần giống.
2. Chạy `npm run parse-csv -- "<đường dẫn CSV>"`. Dừng khi parse lỗi, bộ rỗng hoặc scope không khớp. Xác minh đây là TC Web Builder. Lấy ID và số TC từ output, không đếm dòng CSV. Không đưa toàn bộ dữ liệu vào log.
3. Với `full` trên 10 TC, xác nhận phạm vi lớn trước khi chạy. Với một TC, kiểm tra đúng ID và giữ mã đó trong log.
4. Kiểm tra URL từ tham số hoặc TEST_BUILDER_URL và TEST_SF_URL trong môi trường. Chỉ lấy TEST_EMAIL và TEST_PASSWORD từ môi trường cục bộ. Nếu thiếu, báo tên biến cần thiết. Không in giá trị đăng nhập, token, cookie hoặc query nhạy cảm.
5. Chọn headed mặc định, headless khi có cờ tương ứng. Đọc quy tắc runner và kiểm tra tiền điều kiện trước khi bắt đầu.

### Print resolved config (BẮT BUỘC trước khi run)

```
Resolved config for this run:
- Builder URL: <url>          (source: <cli-override | .env>)
- SF URL:      <url>          (source: <cli-override | .env>)
- Browser:     <headed | headless>
- Email:       [đã ẩn]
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
10. Dùng danh sách case đã parse và lọc ở Pre-flight.

## Execute workflow

Follow `execute_tc_for_block_wb` workflow + `csv_tc_runner` orchestration:

1. **Daemon start** — invoke theo `browser_mode` resolved ở Pre-flight:
   - **headed (default)**: `npx playwright-cli open --headed "<resolved_builder_url>"`
   - **headless** (`--headless` flag): `npx playwright-cli open "<resolved_builder_url>"` (KHÔNG --headed flag)
   - Use `builder_url` từ Pre-flight (KHÔNG dùng `$TEST_BUILDER_URL` env directly nếu override provided)

2. **Auth flow** — try `state-load .cache/auth.json` first. Verify via DOM `!!document.querySelector('input[type=password]')` (SPA auth quirk). Nếu phiên cũ hết hạn, dùng tài khoản test được cấu hình cục bộ. Không in thông tin đăng nhập hoặc lưu cache vào git.

3. **Viewport setup** — dual verify (only **CSS viewport** trong headless mode):
   - CSS viewport: `playwright-cli resize 1920 1080` (cả 2 modes)
   - OS window: CDP `Browser.setWindowBounds` qua `run-code` — **CHỈ headed mode** (headless không có OS window)
   - Verify headed: `eval` returns `{inner: "1920x1080", outer: "1920x1080"}`
   - Verify headless: `eval` returns `{inner: "1920x1080"}` (skip outer check)

4. **Iframe pointer fix** — inject SKILL `iframe_pointer_fix` trước khi tương tác với `#preview`.

5. **Baseline snapshot** — `playwright-cli run-code` → `frameLocator('#preview').locator('body').evaluate(...)` extract all `data-block-id` → baseline cho delta verify.

6. **Per-TC loop**:
   - Read parsed TC object for current ID
   - Build `## Planned steps` + print `Planned steps for <tc_id>` before executing any step
   - Execute steps theo `step_action` text
   - Drag-add default = follow SKILL `drag-drop-block` Path 1 via `playwright-cli run-code` full mouse sequence
   - Settings verify via sidebar + DOM
   - SF cross-frame verify — `playwright-cli tab-new "<resolved_sf_url>"`. Use `sf_url` từ Pre-flight (KHÔNG dùng `$TEST_SF_URL` env directly nếu override provided). Then `getComputedStyle` on `[data-block-id]`.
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

### Single TC mode (ID từ parser)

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
