# Docs — Navigation Index

Committed knowledge cho project. Runtime logs ở [../logs/](../logs/) (gitignored).

## Folder map

| Folder                           | Purpose                                   | Examples                                                                                                             |
| -------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [specs/](specs/)                 | Format + schema documentation             | `log-format.md`, `action-log-format.md`, `toml-report-schema.md`, `manual-verify-template.md`, `app-bug-template.md` |
| [design/](design/)               | Architecture + system design              | `agent-team.md`, `block-identification.md`, `skill-mapping.md`, `workflow-drift-report.md`                           |
| [reference/](reference/)         | External + lookup references              | `ms-skills-inventory.md`, `testid-audit.md`                                                                          |
| [project/](project/)             | Goals, reports, handover, open items      | `session-handover.md`, `curated-tc-list.md`, `STILL-OPEN.md`, `RETRO.md`                                             |
| [app-bugs/](app-bugs/)           | App bug registry (Google Sheet companion) | `BUG-001_*.md`, `BUG-002_*.md`                                                                                       |
| [fix-proposals/](fix-proposals/) | Applied SKILL fix proposals (history)     | `<ts>_<topic>.md`                                                                                                    |
| [archive/](archive/)             | Deprecated docs + screenshots             | `log-run.md`, `legacy-logs/`, `screenshots/`                                                                         |

## Naming convention

| File type               | Pattern                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| TOML run report         | `<YYYYMMDDTHHMMSS>_run_<tc_id>_<ai_short>.toml` (in `reports/`)      |
| TOML execution multi-TC | `<YYYYMMDDTHHMMSS>_execution_<block>.toml` (in `reports/`)           |
| Action log              | `<YYYYMMDDTHHMMSS>_action_log_<tc>_<ai>.md` (in `logs/action-logs/`) |
| Fix proposal            | `<YYYYMMDDTHHMMSS>_<topic>.md` (in `docs/fix-proposals/`)            |
| App bug                 | `BUG-<NNN>_<slug>.md` (in `docs/app-bugs/`)                          |
| Pilot analysis          | `pilot_<block>_<version>.md` (in `docs/pilot-analysis/`)             |
| Spec/design/reference   | `<topic>.md` kebab-case                                              |

**Timestamp**: `YYYYMMDDTHHMMSS` compact ISO, no separator, no Z suffix.

## Read first

- [../CLAUDE.md](../CLAUDE.md) — CLI locked decisions
- [specs/log-format.md](specs/log-format.md) — log entry schema
- [specs/action-log-format.md](specs/action-log-format.md) — per-run audit trail format
- [project/STILL-OPEN.md](project/STILL-OPEN.md) — open items + priority
- [project/RETRO.md](project/RETRO.md) — known issues + workarounds
