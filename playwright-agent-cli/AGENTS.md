# AGENTS.md — AI Agent Conventions

Workspace dùng được bởi mọi AI coding agent (Claude Code, Antigravity, Cursor, Windsurf, OpenCode, etc.).

`.claude/` folder name historical (Claude Code native) nhưng content tool-agnostic — mọi AI agent có thể đọc.

Đọc [quy tắc QA dùng chung](../docs/qe/QA_AUTOMATION.md) nếu chưa đọc từ thư mục gốc. Khi chạy CSV, áp dụng giới hạn dừng và cách ghi nhận kết quả trong mục Loop control bên dưới.

## Tool layer

**Microsoft Playwright Agent CLI** (`npx playwright-cli`). Daemon-based browser automation. Invoke qua Bash tool.

Alternative: Playwright MCP server (xem `.claude/commands/run-tc-mcp.md`) cho MCP-capable agents.

## SKILLs (instruction markdown)

Location: `.claude/skills/<name>/SKILL.md`

Mỗi SKILL có YAML frontmatter:

```yaml
---
name: <skill-name>
description: <1-line summary>
---
```

Major SKILLs (auto-discover hoặc read manual):

- `istqb-td-tc` — [thiết kế và review TD/TC](.claude/skills/istqb-td-tc/SKILL.md) trước giai đoạn chạy.
- `drag-drop-block` — canonical WB drag-add workflow. Read the SKILL directly before any drag-add step; do not copy DnD internals into this file.
- `csv_tc_runner` — orchestration với action-log embedded events (self-correction + loop-fix per-run, not global)
- `execute_tc_for_block_wb` — main TC workflow
- `iframe_pointer_fix` — inline JS script (no external `fix.js` file)
- `wb_auth_state` — state-load/save (SPA quirk: DOM `!hasLoginForm` check, NOT URL regex)
- `save_spinner_wait`, `wb_dom_helper`, `wb_block_cleanup` — supporting SKILLs

## Slash commands (Claude Code native, manual paste cho agent khác)

Location: `.claude/commands/<name>.md`

| Command                                                 | Purpose                                                               |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| `/generate_td_tc_istqb` | Sinh TD, TC và RTM theo từng item |
| `/run-tc <csv> <scope> [--builder] [--sf] [--headless]` | Run single TC                                                         |
| `/run-tc-mcp`                                           | MCP variant cho cross-frame edge cases                                |
| `/retro-skill-improve`                                  | 3-phase retro: verify app-bug + failure analysis + selector aggregate |
| `/start-loop`                                           | Agent team auto-loop 13-TC curated                                    |

## Specs (format documentation)

Location: `docs/specs/`

- `log-format.md` — log entry schema (embedded per-run)
- `action-log-format.md` — per-run action-log với YAML frontmatter + per-step fields (Selector, Domain probes, stderr, evidence)
- `toml-report-schema.md` — TOML report fields
- `manual-verify-template.md` — pre-retro user verify app-bug template
- `app-bug-template.md` — Google Sheet companion format

## Working conventions

### TC execution

- **TC isolation**: KHÔNG cleanup pre-condition. Verify bằng delta trên `data-block-id` (6-char random `createRandomId()`)
- **Standalone vs Nested block**: chỉ thao tác standalone (top-level), skip nested (template-owned)
- **Reset between TCs**: `playwright-cli goto $TEST_BUILDER_URL` + `dialog-accept` (NOT cleanup)

### Loop control

- **Per-step cap 3 attempts** → HARD STOP → auto-classify Pattern A/B/C:
  - **A** = automation issue (selector miss, timing) → loop-fix event embedded in action-log
  - **B** = app bug (BCR=0, element missing) → auto-create `docs/app-bugs/BUG-NNN_*.md` status=needs_user_verify, continue run
  - **C** = setup cascade (auth/viewport/daemon) → STOP run, escalate user
- **Per-step timeout**: 60s → SKIP
- **Consecutive SKIP 3 TCs** → STOP run

### WB DnD critical

WB drag-add is a high-risk workflow with previous stale variants. Do **not** summarize or reimplement the steps here.

Before any drag-add step, read and follow `.claude/skills/drag-drop-block/SKILL.md` as the single source of truth.

Hard bans remain:

- Do not use `playwright-cli drag <src> <tgt>`.
- Do not use `page.locator(...).dragTo(...)` via run-code.
- Do not dispatch internal `DROP_TEMPLATE` postMessage manually unless the current `drag-drop-block` SKILL explicitly says so.

### App-bug tracking

Google Sheet (NOT JIRA). Per-bug file ở `docs/app-bugs/BUG-NNN_<slug>.md`. Status enum: `needs_user_verify | open | sheet-logged | fixed | wontfix`.

### Save vs Publish

- **Save** = draft preview URL (`?theme_preview_id=...`)
- **Publish** = live SF URL (no preview param)
- Most TCs verify ở SF cross-frame sau Save (draft). Action TCs (button click trên live) cần Publish.

### Output filename convention

`<YYYYMMDDTHHMMSS>_<type>_<scope>-<client>.<ext>`

- Timestamp: ISO compact `YYYYMMDDTHHMMSS` (no separator)
- Type: `run` (single TC) | `execution` (multi-TC) | `action_log` | etc.
- Client suffix: `-cli` (Claude Code + CLI), `-mcp` (Claude Code + MCP), `-ag` (Antigravity), `-cursor`, `-mimo-cli`, `-haiku-cli`, etc.

## Per-AI client conventions

| Client      | Slash command?               | SKILL discovery                 | Notes                           |
| ----------- | ---------------------------- | ------------------------------- | ------------------------------- |
| Claude Code | Yes (native `/run-tc`)       | Auto-discover `.claude/skills/` | Primary client, full automation |
| Cursor      | Custom command file possible | Manual paths trong prompt       | Adapt template tương tự AG      |
| Windsurf    | Workflow YAML possible       | Manual paths trong prompt       | Adapt template                  |
| OpenCode    | Slash command if support     | Manual or auto                  | Verify per version              |

## Read first cho any AI agent

1. `CLAUDE.md` — locked decisions (CLI-specific viewport, selector tiers, TC isolation, etc.)
2. `docs/project/session-handover.md` — bối cảnh lịch sử, kiểm tra lại với code hiện tại
3. `docs/project/active-work-tracker.md` — open items + tech debt
4. AGENTS.md (this file) — workspace conventions

## Env vars (`.env`)

Chỉ cần cho thực thi Web Builder, không cần cho thiết kế và kiểm tra offline:

- `TEST_BUILDER_URL` — Web Builder URL
- `TEST_SF_URL` — Storefront preview URL
- `TEST_EMAIL` — login email
- `TEST_PASSWORD` — login password

Optional override via command flags `--builder=<url>` `--sf=<url>` (xem `/run-tc` spec). Email/password ALWAYS từ `.env` (security).

## Phạm vi

Xem [cách đọc CSV và kiểm tra offline](README.md). Dùng `.claude/` tại thư mục này cho runner, xem [quy tắc CLI](CLAUDE.md) trước khi chạy. Dùng tài liệu phiên trước làm nguồn tham khảo, kiểm chứng lại trạng thái hiện tại.
