# AGENTS.md — AI Agent Conventions

Workspace dùng được bởi mọi AI coding agent (Claude Code, Antigravity, Cursor, Windsurf, OpenCode, etc.).

`.claude/` folder name historical (Claude Code native) nhưng content tool-agnostic — mọi AI agent có thể đọc.

Đọc [quy tắc QA dùng chung](../docs/qe/QA_AUTOMATION.md) nếu chưa đọc từ thư mục gốc. Khi chạy CSV, áp dụng giới hạn dừng và cách ghi nhận kết quả trong mục Loop control bên dưới.

## Tool layer

**Microsoft Playwright Agent CLI v0.1.13** (`npx playwright-cli`). Daemon-based browser automation. Invoke qua Bash tool.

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
2. `docs/project/session-handover.md` — current state context (updated cuối mỗi work session)
3. `docs/project/timeline.md` — active plan + ETA
4. `docs/project/active-work-tracker.md` — open items + tech debt
5. AGENTS.md (this file) — workspace conventions

## Env vars (`.env`)

Required:

- `TEST_BUILDER_URL` — Web Builder URL
- `TEST_SF_URL` — Storefront preview URL
- `TEST_EMAIL` — login email
- `TEST_PASSWORD` — login password

Optional override via command flags `--builder=<url>` `--sf=<url>` (xem `/run-tc` spec). Email/password ALWAYS từ `.env` (security).

## Folder structure

```
playwright-agent-cli/
├── AGENTS.md                    ← THIS FILE — workspace convention
├── CLAUDE.md                    ← locked decisions
├── .claude/                     ← single source SKILLs + commands cho mọi AI agent
│   ├── skills/<name>/SKILL.md
│   ├── commands/<name>.md
│   ├── agents/                  ← Claude Code agent team (orchestrator + executor + refiner)
│   └── docs/rules/              ← Playwright rules reference
├── docs/
│   ├── README.md                ← docs navigation index
│   ├── specs/                   ← format documentation
│   ├── reference/               ← external refs
│   ├── design/                  ← architecture (wb-dnd-internals, agent-team, workflow-drift, etc.)
│   ├── project/                 ← active state (timeline, session-handover, etc.)
│   ├── pilot-analysis/          ← pilot outputs
│   ├── app-bugs/                ← BUG-NNN_*.md registry
│   ├── fix-proposals/           ← applied SKILL fix proposals
│   └── archive/                 ← deprecated docs + legacy logs
├── logs/                        ← GITIGNORED runtime
│   ├── action-logs/             ← per-TC audit
│   └── aggregates/              ← retro analysis output
├── reports/                     ← TOML reports committed
├── src/                         ← TypeScript helpers (toml-reporter, etc.)
└── .cache/                      ← auth state (gitignored)
```

## Note

Root `qe-testing-kit/.agent/` (one level up) = Antigravity native path với `browser_subagent` SKILLs — separate convention, KHÔNG dùng cho playwright-cli workflow.

Workspace này (`playwright-agent-cli/`) focus playwright-cli + cross-tool AI agent support.

---

**Last updated**: 2026-12-25
