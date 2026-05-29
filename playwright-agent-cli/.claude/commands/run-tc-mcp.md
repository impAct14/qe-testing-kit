---
name: run-tc-mcp
description: Execute test case(s) qua Playwright MCP server (variant của /run-tc cho khi CLI gặp issue, vd cross-frame drag). Outputs action-log + TOML report theo same spec, suffix `-mcp` để distinguish.
---

# /run-tc-mcp — Execute Test Case via Playwright MCP

## Usage

```
/run-tc-mcp <csv-name> <scope> [--builder=<url>] [--sf=<url>] [--email=<email>] [--password=<password>] [--headless]
```

Args: same as [/run-tc](run-tc.md) — `<csv-name>` (without `testcases_` prefix và `.csv` extension) + `<scope>` (`TC_NN` hoặc `full`).

Optional flags:

- `--builder=<url>` — Override Web Builder URL. Default: `.env` `TEST_BUILDER_URL`
- `--email=<email>` — Override login email. Default: `.env` `TEST_EMAIL`. ⚠ Security: credentials xuất hiện trong chat history — chỉ dùng cho sandbox accounts.
- `--password=<password>` — Override login password. Default: `.env` `TEST_PASSWORD`. Same security caveat.
- `--sf=<url>` — Override Storefront preview URL. Default: `.env` `TEST_SF_URL`
- `--headless` — Run browser trong headless mode. Default: **headed**. Headless tiết kiệm RAM ~30% + faster ~10-20%, dùng cho parallel runs hoặc CI scheduled.

**MCP-specific caveat headless**: MCP server có thể không expose CDP `Browser.setWindowBounds` cleanly → CSS viewport only (`browser_resize`), bỏ OS window verify. Same behavior pattern như /run-tc headless.

**Email + password default từ `.env`** (`TEST_EMAIL` + `TEST_PASSWORD`). Optional override qua `--email` + `--password` cho multi-account test (security warning trên).

Examples:

- `/run-tc-mcp block_divider TC_01` — smoke test MCP variant (default URLs từ .env)
- `/run-tc-mcp block_button_full TC_18` — single TC qua MCP (default URLs)
- `/run-tc-mcp paragraph TC_01` — fallback khi CLI drag fail
- `/run-tc-mcp block_divider TC_01 --builder=http://localhost:9001/dev/storefronts/10328468/design/builder/site/2147211` — override builder URL only
- `/run-tc-mcp block_button_full TC_18 --builder=http://localhost:9001/.../site/2147212 --sf=http://shop2.localhost:3006/` — override cả 2, parallel với `/run-tc` chat khác trên WB instance khác

### Khi nào dùng URL override

- **Parallel runs**: pair với một `/run-tc` (CLI) hoặc `/run-tc-mcp` khác chạy đồng thời, mỗi chat trỏ WB instance khác → tránh conflict edit cùng WB.
- **Test specific shop**: TC requires specific storefront state.
- **Multi-env**: dev/staging/specific tenant.

### Anti-pattern

- KHÔNG hard-code URL trong CSV `step_action`
- KHÔNG override email/password qua args (security)
- KHÔNG dùng URL có trailing space hoặc path khác convention

## Khi nào dùng /run-tc-mcp vs /run-tc

| Scenario                                               | Recommend tool                                              |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Default execution                                      | `/run-tc` (CLI) — primary path                              |
| Drag-add block FAIL với CLI `drag-drop-block` workflow | `/run-tc-mcp` — MCP có evidence work cross-frame drag       |
| Cross-iframe event-heavy action                        | `/run-tc-mcp`                                               |
| Console capture cần in-depth                           | `/run-tc-mcp` (MCP có `browser_console_messages` dedicated) |
| Multi-tab orchestration phức tạp                       | `/run-tc-mcp` (MCP `browser_tabs` mature)                   |

→ Default vẫn `/run-tc`. `/run-tc-mcp` là fallback hoặc smoke test khi nghi vấn CLI-specific issue.

**Evidence**: Pre-refactor 2026-05-22 MiMo + MCP PASS TC_01 trong 227s (file `reports/archive/run_block_divider_TC_01_mcp_20260522T010954.toml`). MCP là fallback khi CLI `drag-drop-block` workflow gặp issue cần cross-frame drag handling khác tool layer.

## Pre-flight checks

1. Verify MCP server connected: gọi `mcp__playwright__browser_snapshot` — nếu throw "MCP server not available" → exit + ask user start MCP server first.
2. Verify CWD = `qe-testing-kit/playwright-agent-cli/` (action-log + reports relative paths).
3. Verify `.env` exists (default credentials nếu không có override args). Missing `.env` + missing `--email`/`--password` → ERROR.
   3.5. **Resolve URLs + credentials + browser mode** (dynamic args + .env fallback):
   - Parse `--builder=<url>`, `--sf=<url>`, `--email=<email>`, `--password=<password>`, `--headless` flags
   - `email`: override > `.env TEST_EMAIL` > ERROR
   - `password`: override > `.env TEST_PASSWORD` > ERROR
   - Print resolved config (mask password). Log security warning nếu credentials đến từ cli-override.
   - `builder_url`: override hoặc `.env TEST_BUILDER_URL`. Missing both → ERROR
   - `sf_url`: override hoặc `.env TEST_SF_URL`. Missing both → ERROR
   - `browser_mode`: `headless` nếu `--headless` flag, else `headed` (default)
   - Print resolved config trước khi run:
     ```
     Resolved config:
     - Builder URL: <url>     (source: cli-override | .env)
     - SF URL:      <url>     (source: cli-override | .env)
     - Browser:     <headed | headless>
     - Email:       <email from .env>
     - CSV:         <csv-name>
     - Scope:       <scope>
     - Tool layer:  MCP
     ```
4. Locate CSV at `../test_cases/testcases_<csv-name>.csv`. Missing → list available.
5. Parse scope:
   - `TC_NN` → verify TC exists trong CSV. Missing → list available ordinals.
   - `full` → count TCs. Nếu > 10 → ask user confirm trước proceed.

### Headless mode trong MCP (caveat)

MCP server start với mode được set khi server boot, KHÔNG per-invocation. Implication:

- Nếu MCP server đang chạy **headed** + user pass `--headless` → command output cảnh báo + tiếp tục headed (cannot toggle without restart)
- Để chạy MCP headless thật → user phải restart MCP server với headless config
- Recommend: dùng `/run-tc --headless` (CLI variant) khi cần headless control rõ ràng, MCP variant prefer headed cho debug

## Read first (auto-loaded)

Order matters — locked decisions first, then format specs, then SKILLs, then TC data.

1. [CLAUDE.md](../../CLAUDE.md)
2. [docs/specs/action-log-format.md](../../docs/specs/action-log-format.md)
3. [docs/specs/toml-report-schema.md](../../docs/specs/toml-report-schema.md)
4. [docs/specs/app-bug-template.md](../../docs/specs/app-bug-template.md)
5. [.claude/skills/execute_tc_for_block_wb/SKILL.md](../skills/execute_tc_for_block_wb/SKILL.md) — treat `playwright-cli <verb>` reference as MCP equivalent per mapping table below
6. [.claude/skills/csv_tc_runner/SKILL.md](../skills/csv_tc_runner/SKILL.md) — orchestration; substitute CLI verbs with MCP tools
7. [.claude/skills/drag-drop-block/SKILL.md](../skills/drag-drop-block/SKILL.md) — canonical CLI drag-add workflow; MCP variant may substitute the drag step with `mcp__playwright__browser_drag` only within this command
8. [.claude/skills/iframe_pointer_fix/SKILL.md](../skills/iframe_pointer_fix/SKILL.md) — inject inline script via `mcp__playwright__browser_run_code_unsafe`
9. [.claude/skills/wb_auth_state/SKILL.md](../skills/wb_auth_state/SKILL.md) — NOTE: MCP không có `state-save`/`state-load` native → dùng Option A fresh login (xem § Auth flow)
10. `../test_cases/testcases_<csv-name>.csv` → filter by scope

## CLI → MCP verb mapping

| Action                 | CLI command                           | MCP tool                                                                      |
| ---------------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| Navigate               | `playwright-cli open <url>`           | `mcp__playwright__browser_navigate({url})`                                    |
| Click                  | `playwright-cli click <ref>`          | `mcp__playwright__browser_click({element, ref})`                              |
| Type / fill            | `playwright-cli fill <ref> <text>`    | `mcp__playwright__browser_type({element, ref, text})`                         |
| Snapshot a11y tree     | `playwright-cli snapshot`             | `mcp__playwright__browser_snapshot()`                                         |
| Drag-add fallback      | `drag-drop-block` SKILL workflow      | `mcp__playwright__browser_drag({startElement, startRef, endElement, endRef})` |
| Eval JS (return value) | `playwright-cli eval "<js>"`          | `mcp__playwright__browser_evaluate({function})`                               |
| Run arbitrary JS       | `playwright-cli run-code "<js>"`      | `mcp__playwright__browser_run_code_unsafe({code})`                            |
| Resize viewport        | `playwright-cli resize 1920 1080`     | `mcp__playwright__browser_resize({width: 1920, height: 1080})`                |
| Screenshot             | `playwright-cli screenshot`           | `mcp__playwright__browser_take_screenshot({fullPage, filename})`              |
| Console messages       | (subscribe via run-code)              | `mcp__playwright__browser_console_messages()` — dedicated built-in            |
| Wait                   | (manual setTimeout in run-code)       | `mcp__playwright__browser_wait_for({text, time, textGone})`                   |
| Press key              | `playwright-cli press-key <key>`      | `mcp__playwright__browser_press_key({key})`                                   |
| Hover                  | `playwright-cli hover <ref>`          | `mcp__playwright__browser_hover({element, ref})`                              |
| Select option          | `playwright-cli select <ref> <value>` | `mcp__playwright__browser_select_option({element, ref, values})`              |
| Tabs                   | (single tab)                          | `mcp__playwright__browser_tabs({action, index})`                              |
| Dialog                 | `playwright-cli dialog-accept`        | `mcp__playwright__browser_handle_dialog({accept: true})`                      |
| Network log            | (manual via run-code)                 | `mcp__playwright__browser_network_requests()`                                 |
| Close                  | `playwright-cli close`                | `mcp__playwright__browser_close()`                                            |

## Auth flow (MCP variant)

MCP không có `state-save`/`state-load` built-in. KHÔNG mix `.cache/auth.json` (CLI-format) với MCP run — auth state handling khác.

### Option A (preferred) — Fresh login mỗi MCP run

```
1. browser_navigate({url: TEST_BUILDER_URL})
2. browser_wait_for({text: "Sign in"})  # or password input visible
3. browser_snapshot()  # capture email/password input refs
4. browser_type({element: "Email input", ref: <ref>, text: TEST_EMAIL})
5. browser_type({element: "Password input", ref: <ref>, text: TEST_PASSWORD})
6. browser_click({element: "Sign in button", ref: <ref>})
7. browser_wait_for({text: "Web Builder"})  # builder shell loaded
8. Verify: browser_evaluate({function: "() => !document.querySelector('input[type=password]')"}) → true
```

Overhead ~5s acceptable cho MCP smoke runs.

### Option B (advanced, deferred) — Cookie injection

Complex (MCP không expose `context.addCookies` trực tiếp), defer khi cần. Hiện tại stick Option A.

→ Recommend Option A cho simplicity.

## Drag-add flow (MCP variant — KEY DIFFERENCE)

Khác với /run-tc Path 1 trong SKILL `drag-drop-block` (full mouse sequence qua `playwright-cli run-code`), MCP variant dùng **dedicated `browser_drag` tool** có internal cross-frame event handling:

```
1. browser_click Insert Panel toggle
2. browser_type search "Divider"
3. browser_snapshot → find divider tile ref (top frame)
4. browser_snapshot iframe context → find target section ref (#preview iframe)
5. browser_drag({
     startElement: "Divider tile in Insert Panel",
     startRef: "<ref from snapshot>",
     endElement: "Section X drop zone in preview iframe",
     endRef: "<ref from iframe snapshot>"
   })
6. browser_evaluate verify delta-id (compare new `data-block-id` vs baseline)
```

**Why MCP drag may work better than CLI**:

- MCP server có internal cross-frame event handling (built-in feature)
- Pre-refactor evidence: TC_01 MCP run PASS 227s (`reports/archive/run_block_divider_TC_01_mcp_20260522T010954.toml`)
- CLI variant remains primary; if `drag-drop-block` workflow fails for tool-layer reasons, MCP can be used as fallback evidence path

## Execute workflow

Follow `execute_tc_for_block_wb` + `csv_tc_runner` orchestration nhưng SUBSTITUTE mọi `playwright-cli <verb>` bằng MCP equivalent từ mapping table.

Workflow steps:

1. **Pre-flight checks** (above)
2. **Auth** — Option A fresh login
3. **Viewport setup** — `browser_resize({width: 1920, height: 1080})`. NOTE: MCP không expose OS-level CDP `Browser.setWindowBounds` cleanly — CSS viewport đủ cho hầu hết case. Nếu cần OS-level → `browser_run_code_unsafe` invoke CDP qua `window.__cdp` không available; defer.
4. **Iframe pointer fix** — `browser_run_code_unsafe({code: <inline script from iframe_pointer_fix SKILL>})` trước khi tương tác `#preview`
5. **Baseline snapshot** — `browser_evaluate({function: "() => Array.from(document.querySelector('#preview').contentDocument.querySelectorAll('[data-block-id]')).map(e => e.dataset.blockId)"})` để baseline cho delta verify
6. **Per-TC loop**:
   - Read CSV row for current TC
   - Execute steps theo `step_action` text
   - Drag default = `mcp__playwright__browser_drag` (MCP-native cross-frame)
   - Settings verify via sidebar + DOM (`browser_evaluate`)
   - SF cross-frame verify (`browser_tabs({action: "new"})` → `browser_navigate(TEST_SF_URL)` → `browser_evaluate` getComputedStyle on `[data-block-id]`)
   - Save → wait save spinner stop (port `save_spinner_wait` logic qua `browser_wait_for`)
   - TC isolation reset (giữa TCs): `browser_handle_dialog({accept: true})` → `browser_navigate(TEST_BUILDER_URL)`
7. **Per-step rules**:
   - Log Tool / Selector / [Domain probes if exploring] / Args / Result / [stderr if fail] / Evidence / Duration — REALTIME append
   - Self-fix cap 3 attempts → HARD STOP → auto-classify Pattern A/B/C
   - Per-step timeout 60s → SKIP với reason
   - Evidence capture on every FAIL: `browser_take_screenshot` + `browser_evaluate` DOM extract + `browser_console_messages`

## Mandatory outputs (SAME spec as /run-tc, suffix `-mcp`)

### Single TC mode (`TC_NN`)

1. **TOML report**: `reports/<YYYYMMDDTHHMMSS>_run_<tc_id>_<ai_short>-mcp.toml`
   - Suffix `-mcp` để distinguish CLI vs MCP run
   - Schema: [docs/specs/toml-report-schema.md](../../docs/specs/toml-report-schema.md)
   - **Tool layer field**: `tool_layer = "MCP (Microsoft Playwright MCP server)"` thay vì `"playwright-cli v0.1.13"`

2. **Action log**: `logs/action-logs/<YYYYMMDDTHHMMSS>_action_log_<tc_id>_<ai_short>-mcp.md`
   - YAML frontmatter: `status: pending`, `run_id`, `processed_at: ""`, `processed_by: ""`, `tool_variant: mcp`
   - Sections theo [action-log-format.md](../../docs/specs/action-log-format.md)
   - Append REALTIME (mỗi step)

3. **App-bug candidate** (only if Pattern B HARD STOP):
   - `docs/app-bugs/BUG-NNN_<slug>.md`
   - Theo [docs/specs/app-bug-template.md](../../docs/specs/app-bug-template.md)

### Full mode (`full`)

1. Per-TC outputs (1+2) cho mỗi TC, suffix `-mcp`
2. Execution suite report: `reports/<YYYYMMDDTHHMMSS>_execution_<csv-name>-mcp.toml`

## Constraints (HARD — same as /run-tc + MCP-specific)

- KHÔNG cleanup pre-condition (TC isolation principle)
- KHÔNG write to global `docs/loop-fix-log.md` / `docs/self-correction-log.md` (deprecated)
- KHÔNG sync `.agent/skills/` (working mode 2026-05-24+)
- KHÔNG modify SKILL files trong khi run (read-only)
- KHÔNG pause hỏi user verify khi HARD STOP — auto-create BUG candidate
- Loop fix cap 3 → HARD STOP
- **MCP-specific**:
  - KHÔNG mix MCP + CLI tools trong cùng run (consistency, auth state khác format)
  - KHÔNG load `.cache/auth.json` (CLI-format) trong MCP run
  - Nếu MCP server disconnect mid-run → STOP escalate user (không restart auto)
  - `browser_drag` preferred over manual `run-code` drag dispatch (use built-in MCP capability)

## Stop conditions

Same as /run-tc:

- Single TC: TC done (PASS/FAIL/SKIP) → `browser_close` → output summary
- Full mode:
  - All TCs done → close
  - 3 TCs liên tiếp SKIP/FAIL (Pattern C cascade) → STOP escalate
  - Per-TC timeout 30 min → SKIP, mark, next
  - Setup cascade fail (auth/viewport) → STOP escalate

Plus MCP-specific:

- MCP server disconnect → STOP escalate user

## Output summary

```
Run mode: MCP
TC executed: <count>
Result: PASS=<x> FAIL=<y> SKIP=<z>
Duration: <ms>
Action logs: <list paths>
Reports: <list paths>
App-bugs created: <count>
Next: /retro-skill-improve to process pending events
```

## Anti-patterns (MCP-specific)

- KHÔNG dùng MCP tools trong /run-tc (CLI command) hoặc ngược lại — folder isolation cho tool layer
- KHÔNG copy state file giữa MCP/CLI runs (auth format khác)
- KHÔNG assume MCP behavior giống CLI mọi case — verify từng tool semantics (vd `browser_type` vs `playwright-cli fill` có khác về clear-before-type)
- KHÔNG bỏ suffix `-mcp` trong output filename — retro pipeline phân biệt CLI vs MCP run qua suffix
- KHÔNG write action-log post-mortem (REALTIME append rule)

## Related

- CLI variant: [/run-tc](run-tc.md)
- Post-run retro: `/retro-skill-improve`
- Agent team auto-loop (CLI only hiện tại): `/start-loop`
- Shared SKILLs: [execute_tc_for_block_wb](../skills/execute_tc_for_block_wb/SKILL.md), [csv_tc_runner](../skills/csv_tc_runner/SKILL.md), [drag-drop-block](../skills/drag-drop-block/SKILL.md), [iframe_pointer_fix](../skills/iframe_pointer_fix/SKILL.md), [wb_auth_state](../skills/wb_auth_state/SKILL.md)
- Pre-refactor MCP evidence: `reports/archive/run_block_divider_TC_01_mcp_20260522T010954.toml`
- Curated 13-TC list: [docs/project/curated-tc-list.md](../../docs/project/curated-tc-list.md)
