# App Bug File Template

**Updated**: 2026-05-22
**Path**: `docs/app-bugs/BUG-NNN_<short-slug>.md`
**Companion**: [manual-verify-template.md](./manual-verify-template.md), [log-format.md](./log-format.md), [action-log-format.md](./action-log-format.md)

Schema cho file ghi nhận **app-bug candidate** AI phát hiện trong TC run. Tracking system thực tế = **Google Sheets** (user own). File markdown này là **pre-Sheet artifact**: lưu evidence + user verification gate, sau khi confirmed mới sync lên Sheet.

---

## Why a separate file (not directly to Google Sheet)

1. **Evidence colocation**: action-log + screenshot + DOM nằm cùng repo → reviewer mở file là thấy đủ context, không phải bounce qua Sheet.
2. **Verify gate**: file có `status: needs_user_verify` cho phép retro skill scan + prompt user batch (xem [manual-verify-template.md](./manual-verify-template.md)).
3. **Avoid Sheet noise**: false-positive (AI nhầm) không leak lên Sheet team dev.
4. **Diffable history**: Git track file → audit ai phát hiện bug nào lúc nào.
5. **Reclassify path**: rejected candidate có thể được reclassify thành loop-fix event cho retro skill xử lý, không xóa file.

---

## Filename convention

- Format: `BUG-NNN_<short-slug>.md`
- `NNN` — zero-padded sequential, scope per-repo (next free number).
- `<short-slug>` — kebab-case, ≤ 6 words, mô tả ngắn.
- Example: `BUG-002_divider-not-render-100pct-width.md`

Tạo folder `docs/app-bugs/` nếu chưa có.

---

## Template

```markdown
# BUG-NNN — <short title>

## Status
- **Status**: needs_user_verify | open | sheet-logged | fixed | wontfix
- **Verified**: yes (confirmed) | yes (rejected) | no (pending)
- **Verified at**: <date or empty>
- **Verified by**: <user/AI note>

## Discovery
- **TC**: <TC_ID>
- **Block**: <block_name>
- **Found by**: <AI model + client>
- **Found at**: <date>
- **Pilot report**: [<filename>](../../reports/<filename>.toml)
- **Action log**: [<filename>](../../logs/action-logs/<filename>.md) — Step <N>

## Symptom
<what AI observed>

## Impact
<user-visible consequences>

## Reproduce
1. ...
2. ...

## Evidence captured
- Screenshot: `logs/action-logs/screenshots/<filename>.png`
- DOM snapshot: `logs/action-logs/dom/<filename>.json`
- Console (last 5s before fail): `logs/action-logs/console/<filename>.json`

## Recommendation cho dev
<recommended fix>

## Tracking
- **Google Sheet entry**: <URL or "chưa log">
- **Status sync date**: <date>
```

---

## Field reference

### `## Status`

| Field | Values | Set by |
|---|---|---|
| `Status` | `needs_user_verify` (initial) → `open` (confirmed, ready to Sheet) → `sheet-logged` (synced) → `fixed` (dev fixed) / `wontfix` (rejected / won't fix) | AI initial, then user via /retro-skill-improve |
| `Verified` | `no (pending)` (initial) → `yes (confirmed)` / `yes (rejected)` / `no (pending — edge-case capture)` | User via verify gate |
| `Verified at` | ISO date when verify happened | Verify gate (auto-fill) |
| `Verified by` | E.g. `"duyetvu"`, `"duyetvu — manual repro on Chrome 130"` | Verify gate |

State machine:

```
needs_user_verify
    ├── confirmed → open ──→ sheet-logged ──→ fixed
    ├── rejected → wontfix (+ reclassify event)
    └── edge-case → needs_user_verify (loop, accumulate detail)
```

### `## Discovery`

| Field | Format | Note |
|---|---|---|
| `TC` | TC ID | 1:1 với action-log filename segment |
| `Block` | block_name | Cùng giá trị TOML `[info].block_name` |
| `Found by` | `<ai_model> + <ai_client>` | E.g. `claude-opus-4-7 + Claude Code` |
| `Found at` | ISO date | Khi AI tạo file (run timestamp) |
| `Pilot report` | Relative link tới TOML | Hyperlink form `[filename](../../reports/filename.toml)` |
| `Action log` | Relative link + step ref | E.g. `[20260522T165700_action_log_block_divider_TC_03_opus-cli.md](../../logs/action-logs/20260522T165700_action_log_block_divider_TC_03_opus-cli.md) — Step 7` |

### `## Symptom` / `## Impact` / `## Reproduce` / `## Recommendation cho dev`

Plain markdown, AI auto-fill khi tạo. User có thể edit khi verify (`edge-case` flow).

- `Symptom` — exact observed (vd "Element exists in DOM but height = 0").
- `Impact` — user-visible (vd "User không thấy divider khi đổi width sang 100%").
- `Reproduce` — numbered list, bước tối thiểu để repro.
- `Recommendation cho dev` — optional, AI gợi ý 1-2 dòng (vd "Check CSS rule `.divider[data-width='100%']` — có thể missing `display: block`").

### `## Evidence captured`

Paths relative to `playwright-agent-cli/`:

- Screenshot: `logs/action-logs/screenshots/<filename>.png`
- DOM snapshot: `logs/action-logs/dom/<filename>.json`
- Console (last 5s before fail): `logs/action-logs/console/<filename>.json`

Filename pattern: `<YYYYMMDDTHHMMSS>_step<N>_<artifact>.{png|json}`.

### `## Tracking`

| Field | Note |
|---|---|
| `Google Sheet entry` | URL của row Sheet (user paste khi log), hoặc `"chưa log"` cho confirmed-pending-log state. **Field name = "Google Sheet" — KHÔNG dùng "JIRA"** (user team dùng Sheet). |
| `Status sync date` | Date khi flip `sheet-logged` |

---

## Example file (filled)

```markdown
# BUG-002 — Divider không render khi width = 100%

## Status
- **Status**: open
- **Verified**: yes (confirmed)
- **Verified at**: 2026-05-22
- **Verified by**: duyetvu — manual repro on Chrome 130

## Discovery
- **TC**: block_divider_TC_03
- **Block**: divider
- **Found by**: claude-opus-4-7 + Claude Code
- **Found at**: 2026-05-22
- **Pilot report**: [20260522T165700_execution_divider.toml](../../reports/20260522T165700_execution_divider.toml)
- **Action log**: [20260522T165700_action_log_block_divider_TC_03_opus-cli.md](../../logs/action-logs/20260522T165700_action_log_block_divider_TC_03_opus-cli.md) — Step 7

## Symptom
Element `[data-block-component="divider"]` exists in DOM nhưng `getBoundingClientRect().height = 0` khi width = 100%. Visual: invisible trong preview iframe.

## Impact
User đổi divider width sang 100% trong Web Builder → divider biến mất khỏi preview, không reproduce sau khi save vào Storefront. Misleading: user nghĩ block bị xoá.

## Reproduce
1. Mở Web Builder, vào page test.
2. Drag Divider block từ Insert panel vào body.
3. Click vào divider để mở Sidebar.
4. Đổi `Width` từ `50%` → `100%`.
5. Quan sát preview iframe — divider mất.

## Evidence captured
- Screenshot: `logs/action-logs/screenshots/20260522T170214_step7_fail.png`
- DOM snapshot: `logs/action-logs/dom/20260522T170214_step7_dom.json`
- Console (last 5s before fail): `logs/action-logs/console/20260522T170214_step7_console.json`

## Recommendation cho dev
Check CSS rule với selector `.divider[style*="width: 100%"]` — có khả năng `height: 0` cascading từ parent flex container. Verify ở `web-builder/src/blocks/Divider/styles.ts`.

## Tracking
- **Google Sheet entry**: chưa log
- **Status sync date**: 
```

---

## Anti-patterns

- KHÔNG đặt tracking URL JIRA — team dùng Google Sheet. Field name phải là `Google Sheet entry`.
- KHÔNG tự flip status `confirmed` mà không qua verify gate (xem [manual-verify-template.md](./manual-verify-template.md)).
- KHÔNG xoá file khi rejected — flip `wontfix` + thêm note "Reclassified as loop-fix" để giữ history.
- KHÔNG để Evidence paths trống — nếu AI không capture được screenshot/DOM/console, ghi `"N/A — capture failed: <reason>"` (vẫn explicit).
- KHÔNG inline-edit Status / Verified manually trừ khi qua /retro-skill-improve verify gate — break audit trail.
- KHÔNG dùng absolute path cho `Pilot report` / `Action log` / Evidence — luôn relative để repo move-safe.
- KHÔNG tạo BUG file với `Status: open` ngay từ đầu — initial luôn là `needs_user_verify`.
- KHÔNG quên `Found by` field — pilot comparison cần biết model nào phát hiện bug nào.

---

## Cross-link map

| File | Vai trò |
|---|---|
| [manual-verify-template.md](./manual-verify-template.md) | Pre-retro verify gate workflow |
| [log-format.md](./log-format.md) | Loop-fix event với `classification: app-bug-candidate` |
| [action-log-format.md](./action-log-format.md) | Action-log nơi event embed + evidence paths |
| [toml-report-schema.md](./toml-report-schema.md) | TOML report ↔ BUG file via `Pilot report` link |
