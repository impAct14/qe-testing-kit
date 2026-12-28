# AGENTS.md

Bộ công cụ QA cho API và UI. Các ví dụ Web Builder chỉ áp dụng cho luồng tương ứng.

## Read first

Đọc [quy tắc QA dùng chung](docs/qe/QA_AUTOMATION.md) trước khi review, tạo hoặc sửa test. Chọn hướng dẫn theo tác vụ trong đó. Giữ các quy tắc riêng của từng runner.

| File                             | Why                                                          |
| -------------------------------- | ------------------------------------------------------------ |
| `CLAUDE.md`                      | Router — tells you which path to use (AG vs CLI)             |
| `GEMINI.md`                      | Global rules, anti-patterns, Definition of Done              |
| `.agent/rules/*.md`              | Mandatory rules: POM, locator strategy, Playwright specifics |
| `playwright-agent-cli/CLAUDE.md` | CLI path locked decisions, viewport, selector tiers          |
| `playwright-agent-cli/AGENTS.md` | CLI path conventions (SKILLs, slash commands, loop control)  |

## Phân tích và thiết kế

Đọc [istqb-td-tc](.agents/skills/istqb-td-tc/SKILL.md) để lập TD, sinh TC, review hoặc cập nhật bộ cũ. Khi cần duyệt từng phần dùng [kế hoạch manual](plans/manual/README.md). Giữ REQ ID, TD ID, item ID và TC ID. Tách câu hỏi mở cùng phần thiếu liên kết. Tuyệt đối không xem số lượng TC đã sinh là số test đã chạy.

## Regression và cải tiến kit

- Khi đối chiếu kết quả, theo [sit-regression](.agents/skills/sit-regression/SKILL.md). Đếm theo TC ID, tách retry, SKIP và thiếu kết quả. Giữ liên kết với yêu cầu.
- Khi được yêu cầu biến bài học QA thành thay đổi của kit, theo [qe-improve-kit](.agents/skills/qe-improve-kit/SKILL.md). Tạo ví dụ giả lập và đối chứng. Không nhập Memory hoặc log nội bộ vào repo.

## Chọn công cụ

- Antigravity tại gốc dùng quy tắc, skill và workflow trong `.agent/`.
- Khi dùng Playwright Agent CLI, làm việc trong `playwright-agent-cli/`, đọc hướng dẫn tại đó và dùng riêng `.claude/` của CLI. Không thay đổi quy trình Antigravity để sửa lỗi runner CLI.
- Với code TypeScript trong `automation-suite/`, dùng Playwright Test và POM. Xem [sơ đồ các thành phần](agent_architecture_overview.md).
- Xác minh phiên bản nguồn trước khi tái dùng tài liệu trong `specs/` và bộ cũ trong `test_cases/`. Dữ liệu mới để trong thư mục phiên bản riêng, không commit dữ liệu nội bộ hoặc runtime logs.

## CSV

Giữ bản 9 cột và ma trận truy vết. Bộ đọc hỗ trợ cả CSV cũ và TestHub 20 cột. Đối chiếu ID, số case, thứ tự bước và expected theo [hướng dẫn CLI](playwright-agent-cli/README.md). Dừng nếu file rỗng, không xác định được định dạng hoặc thiếu expected.

## Commands

### automation-suite/

```bash
cd automation-suite
npm ci                    # install deps
npm test -- --list              # chỉ liệt kê test
npx playwright test --headed   # run headed (debug)
npx playwright test tests/breadcrumb/  # run single suite
npx playwright show-report     # open HTML report
```

Config: `playwright.config.ts` — 1920×1080 viewport, 180s test timeout, 30s action timeout, chromium only, workers=1, retries=0.

### playwright-agent-cli/

```bash
cd playwright-agent-cli
npm ci
npm run typecheck
npm test
npm run smoke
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
- **App bug** (render wrong, expected mismatch) → ghi bằng chứng theo [mẫu lỗi ứng dụng](playwright-agent-cli/docs/specs/app-bug-template.md) và theo quy trình dự án.
