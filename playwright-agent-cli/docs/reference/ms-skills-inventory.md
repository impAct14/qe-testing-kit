# MS Playwright Agent CLI — Skill Inventory

**Source:** CLI-derived via `npx playwright-cli install --skills` (v0.1.13), run inside
`qe-testing-kit/playwright-agent-cli/tmp-ms-skills/` on 2026-05-21.
Skills were dumped to `.claude/skills/playwright-cli/`.
This is NOT a doc-derived fallback — it reflects what the CLI actually installs.

---

The `install --skills` command installs **one Claude Code skill** (`playwright-cli`) with a
main `SKILL.md` and **10 reference sub-topic files**. All rows below are from that single
installed skill bundle. "Skill name" for reference files uses `playwright-cli / <topic>`.

---

| Skill name | Purpose (1 line) | Verbs used | Source file |
|---|---|---|---|
| `playwright-cli` | "Automate browser interactions, test web pages and work with Playwright tests." | `open`, `attach`, `close`, `detach`, `goto`, `type`, `click`, `dblclick`, `fill`, `drag`, `drop`, `hover`, `select`, `upload`, `check`, `uncheck`, `snapshot`, `eval`, `dialog-accept`, `dialog-dismiss`, `resize`, `delete-data`, `go-back`, `go-forward`, `reload`, `press`, `keydown`, `keyup`, `mousemove`, `mousedown`, `mouseup`, `mousewheel`, `screenshot`, `pdf`, `tab-list`, `tab-new`, `tab-close`, `tab-select`, `state-load`, `state-save`, `cookie-*`, `localstorage-*`, `sessionstorage-*`, `requests`, `request`, `route`, `route-list`, `unroute`, `network-state-set`, `console`, `run-code`, `tracing-start`, `tracing-stop`, `video-start`, `video-stop`, `video-chapter`, `show`, `generate-locator`, `highlight`, `install`, `install-browser`, `list`, `close-all`, `kill-all` | `SKILL.md` |
| `playwright-cli / element-attributes` | "Inspect element `id`, `class`, `data-*`, and other DOM properties not visible in the snapshot via `eval`." | `eval`, `snapshot` | `references/element-attributes.md` |
| `playwright-cli / playwright-tests` | "Run and debug Playwright test files using `npx playwright test` and reporter flags." | `run-code` (spawns `npx playwright test`) | `references/playwright-tests.md` |
| `playwright-cli / request-mocking` | "Intercept, mock, modify, and block network requests via route patterns." | `route`, `route-list`, `unroute`, `requests`, `request`, `request-headers`, `request-body`, `response-headers`, `response-body` | `references/request-mocking.md` |
| `playwright-cli / running-code` | "Execute arbitrary Playwright code snippets for advanced scenarios not covered by CLI verbs." | `run-code` | `references/running-code.md` |
| `playwright-cli / session-management` | "Run multiple isolated named browser sessions concurrently with persistent profiles." | `open -s=<name>`, `close -s=<name>`, `list`, `close-all`, `kill-all`, `delete-data`, `attach` | `references/session-management.md` |
| `playwright-cli / spec-driven-testing` | "End-to-end workflow: plan (explore app → spec file) → generate (spec → Playwright test files) → heal (fix broken locators)." | `snapshot`, `goto`, `click`, `fill`, `generate-locator`, `run-code` | `references/spec-driven-testing.md` |
| `playwright-cli / storage-state` | "Manage cookies, localStorage, sessionStorage, and full browser storage state for auth replay." | `state-save`, `state-load`, `cookie-*`, `localstorage-*`, `sessionstorage-*` | `references/storage-state.md` |
| `playwright-cli / test-generation` | "Auto-generate Playwright test code by recording browser interactions in real time." | `open`, `goto`, click/fill/press interactions, `run-code` | `references/test-generation.md` |
| `playwright-cli / tracing` | "Capture detailed execution traces (DOM snapshots, screenshots, network, console) for debugging." | `tracing-start`, `tracing-stop` | `references/tracing.md` |
| `playwright-cli / video-recording` | "Record browser automation sessions as WebM video for debugging or documentation." | `video-start`, `video-stop`, `video-chapter` | `references/video-recording.md` |

---

## Summary

- **Total skills installed:** 1 (`playwright-cli`)
- **Total reference sub-topics:** 10
- **Allowed tools in Claude Code:** `Bash(playwright-cli:*)`, `Bash(npx:*)`, `Bash(npm:*)`
- **Our strategy:** We do NOT load this skill directly. Custom SKILLs in `.agent/skills/` will
  invoke `playwright-cli` verbs via `Bash(playwright-cli:*)`. This keeps WB-specific context
  (iframe overlay fix, block cleanup, TOML reporting) in our SKILLs without polluting MS's skill.
