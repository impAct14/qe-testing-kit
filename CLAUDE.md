# QE Testing Kit — Router

## What this is

AI-powered testing workflow cho team QE ShopBase. 2 phase:

1. **Gen test case** từ nghiệp vụ → `test_cases/`
2. **AI execute test case** như tester (thay manual)

## Quy tắc QA cho cả hai luồng

@docs/qe/QA_AUTOMATION.md

Áp dụng quy tắc chung cùng hướng dẫn của luồng đã chọn. Giữ nguyên giới hạn dừng và định dạng báo cáo của từng runner.

## Core philosophy — Framework-agnostic workflow

Asset chính = **workflow + SKILL + Rule** (markdown trong `.agent/`). Tools ở layer dưới (Antigravity / Microsoft Playwright Agent CLI / Playwright MCP) là interchangeable. SKILL chỉ đổi invoke layer, không đổi logic.

Để tránh tool-coupling và preserve working flow → **folder isolation**: mỗi tool có folder + `.agent/` riêng. SKILL không cross-contaminate.

## 2 path — chọn path đúng theo tool đang dùng

| Path | Working dir | Tool | Context file load |
|---|---|---|---|
| **AG native (Antigravity)** | `qe-testing-kit/` (root) | `browser_subagent` (AG native) | This file + `qe-testing-kit/.agent/` (AG convention) |
| **AI agent unified (Playwright Agent CLI)** | `qe-testing-kit/playwright-agent-cli/` | `playwright-cli` v0.1.13 (Microsoft) | `playwright-agent-cli/CLAUDE.md` + `playwright-agent-cli/.claude/` — single source cho Claude Code + AG + Cursor + Windsurf etc. (`.agent/` bridge folder DELETED 2026-05-25) |

→ **Nếu đang chạy/làm việc với playwright-cli** → switch sang `qe-testing-kit/playwright-agent-cli/` và follow CLAUDE.md ở đó. KHÔNG động vào root `.agent/`.

→ **Nếu chạy AG** → ở root, dùng workflow `.agent/workflows/execute_test_with_subagent_browser_only.md` hoặc `execute_test_block_wb.md` (AG-compatible original).

## Folder map

- `.agent/` — **AG native path SKILLs + workflows** (root original, không sửa — Antigravity browser_subagent based)
- `playwright-agent-cli/` — **AI agent unified path** (isolated; có CLAUDE.md + `.claude/` + docs/ + logs/ riêng). `.claude/` là single source cho Claude Code + AG + Cursor + Windsurf etc. (bridge `playwright-agent-cli/.agent/` DELETED 2026-05-25)
- `test_cases/` — CSV test case per block (shared)
- `test_reports/` — TOML execution report (shared, AG benchmark đây)

## Read first (project-wide)

Project-wide knowledge has been consolidated into [playwright-agent-cli/docs/](playwright-agent-cli/docs/). See:
- [playwright-agent-cli/docs/project/RETRO.md](playwright-agent-cli/docs/project/RETRO.md) — known issues + workarounds
- [playwright-agent-cli/docs/project/STILL-OPEN.md](playwright-agent-cli/docs/project/STILL-OPEN.md) — open items + priority
- [playwright-agent-cli/docs/reference/testid-audit.md](playwright-agent-cli/docs/reference/testid-audit.md) — FE testid audit
- [playwright-agent-cli/docs/app-bugs/](playwright-agent-cli/docs/app-bugs/) — app bug registry

## Locked decisions (project-wide, apply cho cả 2 path)

- **Tool-agnostic principle**: workflow + SKILL + Rule portable, KHÔNG hard-code tool verb vào SKILL ở level project. Mỗi path có folder riêng để evolve độc lập.
- **Model tiering theo persona**:
  - Dev — Claude Opus 4.7 → tune workflow
  - QE end-user — MiMo / Gemini → chạy production, tiết kiệm chi phí
  - Definition of done: MiMo chạy ngang Opus, không còn loop fix
- **Stagehand**: rejected (xem `docs/StageHand.md`)
- **Phân biệt 2 loại bug**:
  - **Playwright/AI loop bug** — AI gen selector sai, cross-iframe fail, drag không trigger → log embedded inside per-run action-log tại `playwright-agent-cli/logs/action-logs/<ts>_action_log_*.md § Loop-fix events` (global log file deprecated, frozen ở `playwright-agent-cli/docs/archive/legacy-logs/`)
  - **Dev bug** — app render sai, verify expected mismatch → log vào `playwright-agent-cli/docs/app-bugs/` (registry markdown) + tracking qua Google Sheet (NOT JIRA)

## Path-specific decisions

CLI-specific (delta-id, viewport CDP, selector tiering, common commands, etc.) → đọc [playwright-agent-cli/CLAUDE.md](playwright-agent-cli/CLAUDE.md).

AG path chưa có locked decision riêng — dùng workflow + SKILL gốc của `.agent/`.

## Constraints (project-wide)

- **Folder isolation rule**: SKILL trong `.agent/` (root, AG native) **KHÔNG được reference verb tool-specific** (vd `playwright-cli ...`). Nếu cần CLI-specific → viết ở `playwright-agent-cli/.claude/skills/` (unified single source, `.agent/` bridge folder đã DELETED 2026-05-25).
- KHÔNG động source app (`web-builder/`, `storefront/`, `api/`, `dashboard/`) trừ khi yêu cầu rõ.

## When in doubt

- Đang dùng AG → đọc workflow/skill trong `.agent/`
- Đang dùng CLI → switch sang `playwright-agent-cli/` và đọc CLAUDE.md ở đó
- Bug workaround → [playwright-agent-cli/docs/project/RETRO.md](playwright-agent-cli/docs/project/RETRO.md)
