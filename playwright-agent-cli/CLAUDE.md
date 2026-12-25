# Playwright Agent CLI — Context

Đây là **CLI path** của QE testing kit. Folder isolation: KHÔNG cross-reference root `qe-testing-kit/.agent/` (đó là AG path).

Nếu chưa nạp từ thư mục gốc, đọc [quy tắc QA dùng chung](../docs/qe/QA_AUTOMATION.md). Khi chạy CSV, giữ nguyên giới hạn dừng, phân loại A/B/C và mẫu báo cáo của CLI. Sau HARD STOP, chỉ phân tích sâu ở lượt retro.

## Working scope

- **SKILLs**: `.claude/skills/` — single source of truth cho mọi AI agent (Claude Code, Antigravity, Cursor, etc.). 15 QE SKILL + 1 MS `playwright-cli` skill từ `install --skills`.

  **Working mode 2026-05-25+**: `.agent/` bridge folder DELETED. `.claude/` là single source cho AI agent (Claude Code, AG, Cursor, etc.). KHÔNG còn cần sync 2 folders. Tracked previously trong TD-9 (now closed) — xem [docs/project/active-work-tracker.md](docs/project/active-work-tracker.md).

- **Slash commands / Workflows**: `.claude/commands/` (20 file, gen-_ + execute*test*_).
- **Rules reference**: `.claude/docs/rules/` (automation, figma_comparison, locator_strategy, playwright_rules) — đọc khi liên quan
- **Source**: `src/` (csv-parser, toml-reporter, smoke)
- **Reports**: `reports/` (TOML output, committed) + `reports/archive/` (legacy pattern preserved)
- **Docs** (committed knowledge): `docs/`
  - `docs/specs/` — log/action-log/toml/manual-verify/app-bug format specs
  - `docs/design/` — agent-team, block-identification, skill-mapping, workflow-drift
  - `docs/reference/` — ms-skills-inventory, testid-audit, wb-ui-map (future)
  - `docs/project/` — goal, report, session-handover, curated-tc-list, RETRO, STILL-OPEN, retro-summary
  - `docs/app-bugs/` — BUG-NNN\_\*.md (Google Sheet companion)
  - `docs/fix-proposals/` — applied SKILL fix proposals history
  - `docs/archive/` — deprecated docs + legacy-logs/
- **Logs** (GITIGNORED runtime): `logs/`
  - `logs/action-logs/` — per-TC audit + screenshots/dom/console/processed/archive subfolders
  - `logs/aggregates/` — retro analysis output
- **Cache**: `.cache/` (auth.json, gitignored)

## Tool — Microsoft Playwright Agent CLI v0.1.13

Repo: https://github.com/microsoft/playwright-cli  
Docs: https://playwright.dev/agent-cli/introduction

Daemon-based, ref-based a11y snapshot, designed FOR coding agents. Verb inventory: [docs/reference/ms-skills-inventory.md](docs/reference/ms-skills-inventory.md).

## Read first

- [.claude/commands/execute_test_block_wb.md](.claude/commands/execute_test_block_wb.md) — CLI workflow
- [.claude/docs/rules/locator_strategy.md](.claude/docs/rules/locator_strategy.md) — locator priority + fallback
- [.claude/docs/rules/playwright_rules.md](.claude/docs/rules/playwright_rules.md) — Playwright best practice
- [docs/README.md](docs/README.md) — docs/ navigation index
- [docs/specs/log-format.md](docs/specs/log-format.md) — log entry schema (per-run embedded)
- [docs/specs/action-log-format.md](docs/specs/action-log-format.md) — action-log frontmatter + structure
- [docs/design/skill-mapping.md](docs/design/skill-mapping.md) — SKILL ↔ MS CLI mapping + DECISIONS
- [docs/design/block-identification.md](docs/design/block-identification.md) — `data-block-id` mechanism (Option C verify)
- [docs/project/STILL-OPEN.md](docs/project/STILL-OPEN.md) — open items + priority
- [docs/project/RETRO.md](docs/project/RETRO.md) — known issues + workarounds (shared with AG)

## Locked decisions (CLI-specific)

- **Architecture**: 3-layer — AI client / SKILL+Rule markdown / playwright-cli verb. SKILL gọi Playwright Agent CLI qua Bash; drag-add là exception đặc biệt và phải đi qua SKILL `drag-drop-block`, không dùng `playwright-cli drag`/`dragTo()`. Sang tool khác → fork SKILL trong folder khác (folder isolation, không sửa folder này).
- **Viewport**: 1920×1080 — phải set CẢ HAI:
  - **CSS viewport** via `playwright-cli resize 1920 1080`
  - **OS window** via CDP `Browser.setWindowBounds` qua `run-code` (xem `.claude/skills/execute_tc_for_block_wb/SKILL.md` Bước 1)
- **TC isolation principle**: KHÔNG cleanup trang trước test trừ khi TC contract yêu cầu Delete. Verify bằng **delta** trên `data-block-id`, không bằng absolute count. AI auto-cleanup = sai logic.
- **Standalone vs Nested block**: Trang test luôn có nested template block (vd divider trong product card của Featured Products). Chỉ thao tác với **standalone** block (user/test thêm, top-level). Nested = template-owned, skip.
- **Selector tiering**:
  - **Tier 1 (AI runtime delta verify)**: dynamic `data-block-id` từ snapshot diff (6-char random `createRandomId`, gen client-side khi drag-drop)
  - **Tier 2 (generated stable spec.ts)**: semantic chain (`section[data-section-id="..."] > [data-block-component="divider"]:nth-of-type(N)`). KHÔNG dùng dynamic ID làm hardcoded selector.
  - Output cache TC PASS phải capture cả 2 tier.
- **TC isolation reset**: giữa các TC, reset state bằng `playwright-cli goto $TEST_BUILDER_URL` (WB không persist unsaved blocks). KHÔNG cleanup. `goto` trigger `beforeunload` dialog → BẮT BUỘC `playwright-cli dialog-accept` trước.
- **Auth state persist**: SKILL `wb_auth_state` dùng `state-save .cache/auth.json` / `state-load` để skip re-login giữa session. **SPA auth quirk**: check `!!document.querySelector('input[type=password]')` thay vì URL regex.
- **Thin-block click**: blocks có height nhỏ (divider 2px) → click bằng abs_coord miss. Phải `frameLocator().locator('[data-block-id="..."]').click({ force: true })`.

## Common commands

Chạy trong `playwright-agent-cli/`:

```
playwright-cli open --headed         # start daemon (visible)
playwright-cli resize 1920 1080      # set CSS viewport (KHÔNG resize OS window)
playwright-cli state-load .cache/auth.json   # skip re-login
playwright-cli state-save .cache/auth.json   # cache auth sau login
playwright-cli install --skills      # dump MS skill reference
playwright-cli close                 # stop daemon
```

## Loop fix rule (HARD CAPS)

- **Self-fix per step**: max 3 attempt → sau attempt #3 fail **HARD STOP**, log embedded inside per-run action-log tại `logs/action-logs/<ts>_action_log_*.md § Loop-fix events` + mark FAIL + skip next. **KHÔNG investigate console/DOM thêm trong cùng run.** Anti-pattern + format log: xem [.claude/skills/csv_tc_runner/SKILL.md](.claude/skills/csv_tc_runner/SKILL.md) § Loop control. Action-log schema: [docs/specs/action-log-format.md](docs/specs/action-log-format.md).
- **Timeout per step**: 60s → SKIP với reason `"Timeout: <step text>"`.
- **Consecutive SKIP**: 3 TC liên tiếp SKIP → STOP toàn run (setup issue).

## Constraints

- **KHÔNG động** root `qe-testing-kit/.agent/` (đó là AG path, isolated)
- KHÔNG động source app (`web-builder/`, `storefront/`, `api/`, `dashboard/`)
- Loop fix cap = HARD STOP, không tự investigate sau cap

## When in doubt

- SKILL invoke pattern → [.claude/skills/](.claude/skills/) (Claude Code native location)
- Slash command (workflows) → [.claude/commands/](.claude/commands/)
- Rule reference → [.claude/docs/rules/](.claude/docs/rules/)
- Bug workaround → [docs/project/RETRO.md](docs/project/RETRO.md)
- Skill drift → [docs/design/workflow-drift-report.md](docs/design/workflow-drift-report.md)
- Block identification → [docs/design/block-identification.md](docs/design/block-identification.md)
- App bug registry → [docs/app-bugs/](docs/app-bugs/) (uses Google Sheet for tracking, not JIRA)
- Format specs → [docs/specs/](docs/specs/)
- Per-run audit trail → [logs/action-logs/](logs/action-logs/) (gitignored runtime; AI reads from disk)
- Retro skill (failure + selector analysis 3-phase) → [.claude/commands/retro-skill-improve.md](.claude/commands/retro-skill-improve.md). Trigger sau pilot run hoặc batch.
