# AGENTS.md

AI-powered QE testing kit for ShopBase. Two-phase workflow: generate test cases from requirements → AI executes them like a manual tester.

## Read first

Đọc [quy tắc QA dùng chung](docs/qe/QA_AUTOMATION.md) trước khi review, tạo hoặc sửa test. Chọn hướng dẫn theo tác vụ trong đó. Giữ các quy tắc riêng của từng runner.

| File                             | Why                                                          |
| -------------------------------- | ------------------------------------------------------------ |
| `CLAUDE.md`                      | Router — tells you which path to use (AG vs CLI)             |
| `GEMINI.md`                      | Global rules, anti-patterns, Definition of Done              |
| `.agent/rules/*.md`              | Mandatory rules: POM, locator strategy, Playwright specifics |
| `playwright-agent-cli/CLAUDE.md` | CLI path locked decisions, viewport, selector tiers          |
| `playwright-agent-cli/AGENTS.md` | CLI path conventions (SKILLs, slash commands, loop control)  |

## Two paths — pick the right one

| Path                     | Working dir                            | Tool                           | Config source                                                     |
| ------------------------ | -------------------------------------- | ------------------------------ | ----------------------------------------------------------------- |
| **AG native**            | `qe-testing-kit/` (this root)          | Antigravity `browser_subagent` | `.agent/` (rules, skills, workflows)                              |
| **Playwright Agent CLI** | `qe-testing-kit/playwright-agent-cli/` | `npx playwright-cli` v0.1.13   | `playwright-agent-cli/.claude/` (single source for all AI agents) |

→ If working with `playwright-cli`, switch to `playwright-agent-cli/` and follow its `CLAUDE.md`. Do NOT touch root `.agent/`.

## Folder map

| Directory               | Purpose                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| `.agent/`               | AG native brain: rules, skills (13), workflows (22 slash commands)    |
| `automation-suite/`     | Playwright TS code: `pages/` (POM), `tests/`, `playwright.config.ts`  |
| `test_cases/`           | CSV test cases per block/feature (shared across paths)                |
| `test_reports/`         | TOML execution reports (shared, AG benchmarks here)                   |
| `specs/`                | Requirements/spec docs per block (90+ modules)                        |
| `plans/`                | 6-step workflows: `manual/` (AI-RBT) and `automation/` (context→code) |
| `prompt_templates/`     | Reusable prompt templates for common QA tasks                         |
| `playwright-agent-cli/` | CLI path — isolated, has own AGENTS.md + CLAUDE.md + docs/            |
| `report-compare-figma/` | Figma vs live UI comparison outputs                                   |
| `chore/`                | POCs and experiments (playwright-cli, stagehand)                      |

## Test case format

CSV in `test_cases/`. Header: `case_id,module_id,case_code,case_name,...,step_action,step_input_data,step_expected_result,step_sort`. Steps are multiline within cells. Pre-conditions describe required state.

## Commands

### automation-suite/

```bash
cd automation-suite
npm install                    # install deps
npx playwright test            # run all tests
npx playwright test --headed   # run headed (debug)
npx playwright test tests/breadcrumb/  # run single suite
npx playwright show-report     # open HTML report
```

Config: `playwright.config.ts` — 1920×1080 viewport, 180s test timeout, 30s action timeout, chromium only, workers=1, retries=0.

### playwright-agent-cli/

```bash
cd playwright-agent-cli
npm install
npx playwright-cli open --headed        # start daemon
npx playwright-cli resize 1920 1080     # CSS viewport
npx playwright-cli state-load .cache/auth.json  # skip re-login
npx playwright-cli close                # stop daemon
```

## Env vars

automation-suite: `TEST_ENV` (see `.env.example`).

playwright-agent-cli: `TEST_BUILDER_URL`, `TEST_EMAIL`, `TEST_PASSWORD`, `TEST_SF_URL` (see `playwright-agent-cli/.env.example`). Credentials are from `.env` only, never hardcode.

## Critical conventions

- **Language**: All communication, reports, and comments in Vietnamese.
- **POM mandatory**: Applies to `automation-suite/` Playwright TS tests only. The `playwright-agent-cli/` AI runner follows its SKILL workflow instead.
- **Viewport**: 1920×1080. Debug in headed mode; headless only after tests pass headed.
- **No hard sleep**: Use Playwright smart waits (`expect().toBeVisible()`, etc.), never `waitForTimeout`.
- **No locator guessing**: Inspect real DOM before writing any selector. Verify on live browser before committing.
- **Test data**: All unique fields (email, username, ID) must be random + traceable. Format: `test_<name>_<timestamp>@auto.test`.
- **Self-fix cap**: Tối đa 3 lần thử mỗi bước, kể cả lần đầu. Dừng và ghi bằng chứng khi hết lượt. Với CLI, theo quy tắc phân loại và ghi FAIL của runner. Không biến lỗi assertion thành SKIP.
- **Step timeout**: 60s → skip with reason.
- **3 consecutive skips** → stop entire run (setup issue).
- **WB DnD**: For `playwright-agent-cli/`, always follow `playwright-agent-cli/.claude/skills/drag-drop-block/SKILL.md`. Do not summarize or reimplement the DnD internals here.
- **TC isolation**: Do NOT cleanup before test. Verify by delta on `data-block-id` (6-char random). Reset between TCs: navigate back + accept dialog.
- **Standalone vs nested blocks**: Only operate on standalone (top-level, user-added) blocks. Skip nested (template-owned) blocks.
- **Save vs Publish**: Save = draft preview (`?theme_preview_id=...`). Publish = live SF. Most TCs verify after Save.

## Output naming

`<YYYYMMDDTHHMMSS>_<type>_<scope>-<client>.<ext>`

- Types: `run` (single TC), `execution` (multi-TC), `action_log`
- Client suffix: `-cli`, `-mcp`, `-ag`, `-cursor`, `-mimo-cli`, `-haiku-cli`

## Anti-patterns (forbidden)

| Bad                               | Good                             |
| --------------------------------- | -------------------------------- |
| Guess selector                    | Inspect DOM first                |
| `waitForTimeout` / `Thread.sleep` | Smart waits                      |
| Copy old selector without verify  | Always verify on current browser |
| Commit failing test               | Only commit when PASS stable     |
| Leave debug logs / commented code | Clean up before deliver          |
| Hardcoded test data               | Random + traceable               |
| Let AI self-fix loop forever      | 3 attempts max, then stop        |

## Bug classification

Phân biệt lỗi dữ liệu, cấu hình và yêu cầu chưa rõ theo [bảng chẩn đoán](docs/qe/DEBUGGING.md) trước khi quy lỗi cho ứng dụng hoặc script. Trong CLI, bảng này hỗ trợ phân tích sau lượt chạy và giữ nguyên quy trình A/B/C.

- **Automation bug** (selector miss, timing) → log in per-run action-log
- **App bug** (render wrong, expected mismatch) → file in `playwright-agent-cli/docs/app-bugs/` (Google Sheet tracking, NOT JIRA)
