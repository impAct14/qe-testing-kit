# Manual Verify Template — Pre-retro app-bug confirmation

**Updated**: 2026-05-22
**Companion**: [app-bug-template.md](./app-bug-template.md), [log-format.md](./log-format.md), [action-log-format.md](./action-log-format.md)

Template + workflow cho **pre-retro user-verification gate** áp dụng cho mọi candidate app-bug AI auto-classify ra trong run.

---

## Why this gate

Pattern thực tế:

1. AI execute TC → step N fail 3 lần HARD STOP.
2. AI tự classify root cause (xem `classification` field trong loop-fix event):
   - `loop-fix` → SKILL / selector issue, retro skill xử lý.
   - `app-bug-candidate` → BCR (block change rate) = 0, element not-in-DOM, render-collapsed, semantic check fail nhưng tool call thành công… → **có thể là app bug thật**.
3. Vấn đề: AI có thể nhầm. Tỉ lệ false-positive cao nếu auto-promote candidate → confirmed bug.
4. Vấn đề 2: Pausing run mỗi lần candidate → break pilot comparison (model nào hỏi nhiều = chậm = không fair).

**Giải pháp**: AI tạo `docs/app-bugs/BUG-NNN_*.md` ngay với `status: needs_user_verify` **mà không pause run**. Sau khi run xong toàn bộ, **trước khi gõ `/retro-skill-improve`**, user verify manually batch một lượt. Retro skill Phase 0 sẽ prompt user verify nếu vẫn còn pending.

---

## Auto-detect classifier (csv_tc_runner pattern B)

Khi step HARD STOP, AI dùng heuristic này để classify `app-bug-candidate`:

| Signal | Trigger condition |
|---|---|
| BCR = 0 | After drag/insert action, baseline diff = 0 blocks added |
| Element not-in-DOM | Verification query `document.querySelector(...)` returns null sau khi step PASS theo CLI |
| Render-collapsed | Element exists nhưng `getBoundingClientRect()` width/height = 0 (rendered nhưng invisible) |
| Semantic mismatch | DOM property khác expected (vd width = "100%" thay vì "50%") nhưng tool call success |

Nếu match ≥ 1 signal → AI:

1. Append loop-fix event vào action-log với `classification: app-bug-candidate`.
2. Tạo `docs/app-bugs/BUG-NNN_<short-slug>.md` với `status: needs_user_verify` (schema: [app-bug-template.md](./app-bug-template.md)).
3. Capture evidence: screenshot + DOM snapshot + last-5s console → `logs/action-logs/{screenshots,dom,console}/`.
4. **Tiếp tục run** (mark TC FAIL, skip next steps trong TC, move sang TC tiếp theo).

KHÔNG pause, KHÔNG ask user inline.

---

## Pre-retro verify reminder (Phase 0 of /retro-skill-improve)

Khi user gõ `/retro-skill-improve`, skill Phase 0 scan `docs/app-bugs/` và đếm file có `status: needs_user_verify`. Nếu N > 0 → emit prompt sau và **HALT** retro:

```markdown
## Pre-retro app-bug verification

Bạn có N app-bug pending cần verify trước khi retro:

### BUG-002 — Divider không render khi width = 100%
- **Status**: needs_user_verify
- **Found at**: `logs/action-logs/20260522T165700_action_log_block_divider_TC_03_opus-cli.md` step 7
- **Action log evidence**:
  - Screenshot: `logs/action-logs/screenshots/20260522T170214_step7_fail.png`
  - DOM snapshot: `logs/action-logs/dom/20260522T170214_step7_dom.json`
  - Console (last 5s): `logs/action-logs/console/20260522T170214_step7_console.json`
- **Reproduce steps**:
  1. Open WB → drag Divider block vào body
  2. Sidebar → Width → đổi sang 100%
  3. Quan sát preview iframe
- **AI observed**: Element `[data-block-component="divider"]` exists trong DOM nhưng `getBoundingClientRect().height = 0`.
- **Question**: Bạn thấy divider không khi thao tác manually trên browser?

### BUG-003 — <next title>
...

Reply per bug:
- "BUG-002 confirmed" → genuine app bug, ready to log Google Sheet
- "BUG-002 rejected" → not app bug, reclassify thành loop-fix event
- "BUG-002 edge-case" → app bug edge case, capture more detail

Hoặc reply gộp:
- "all confirmed" / "all rejected" / "002 confirmed, 003 rejected, 004 edge-case"

Retro flow sẽ resume sau khi nhận reply.
```

---

## User reply → action mapping

| User reply | Action taken by /retro-skill-improve |
|---|---|
| `<BUG-ID> confirmed` | Flip `status: open` + `Verified: yes (confirmed)` + `Verified at: <today>` → bug ready để user log Google Sheet. Retro skill **không** tự log Sheet — chỉ flip status. |
| `<BUG-ID> rejected` | Flip `status: wontfix` + `Verified: yes (rejected)` + thêm "Reclassified as loop-fix" note. Đồng thời tìm event loop-fix tương ứng trong action-log, đổi `classification: loop-fix`, đẩy vào retro queue. |
| `<BUG-ID> edge-case` | Giữ `status: needs_user_verify` + `Verified: no (pending — edge-case capture)` + append note. Skill prompt user mô tả thêm scenario reproduce, lưu vào `## Reproduce` section. Retro resume sau khi user confirm chốt. |
| `all confirmed` | Apply `confirmed` cho mọi pending bug. |
| `all rejected` | Apply `rejected` cho mọi pending bug. |
| Partial (`002 confirmed, 003 rejected`) | Parse từng entry, apply tương ứng. Báo lại entry nào chưa nhận reply. |
| Empty / unrelated reply | Skill re-prompt (max 2 lần) → nếu vẫn không có reply, defer retro với note. |

Sau khi tất cả pending bug được resolve (status ≠ `needs_user_verify`) → retro skill chuyển sang Phase 1 (scan action-logs `status: pending` cho self-correction + loop-fix event).

---

## Resolution flow diagram

```
TC run
  → HARD STOP step N
  → classifier signals app-bug-candidate
  → create docs/app-bugs/BUG-NNN_*.md (status: needs_user_verify)
  → capture evidence
  → continue run

... (run completes, TOML + action-logs written) ...

user → /retro-skill-improve
  → Phase 0: scan docs/app-bugs/ for needs_user_verify
  → if N > 0: emit verify prompt, HALT
       ← user reply
       → classify: confirmed | rejected | edge-case
       → update BUG file status + Verified fields
       → if rejected: reclassify event in action-log as loop-fix
       → loop until all resolved
  → Phase 1: scan logs/action-logs/ status=pending for events
  → propose SKILL edits ...
```

---

## Anti-patterns

- KHÔNG verify ở fail moment — break run flow, không fair cho pilot comparison.
- KHÔNG auto-mark `confirmed` mà không có user input — false-positive sẽ làm dev mất thời gian.
- KHÔNG skip verify gate trước retro — retro skill mà process app-bug-candidate event như loop-fix sẽ tune SKILL theo bug app, sai hướng.
- KHÔNG delete BUG file ngay cả khi `rejected` — lưu lại với `wontfix` + note để training data về false-positive pattern.
- KHÔNG verify sau khi đã log Google Sheet — verify gate phải đứng TRƯỚC log Sheet (Sheet log = confirmed bug only).
- KHÔNG batch verify nhiều bug bằng "yes" / "ok" — phải có BUG-ID rõ trong reply (skill cần parse).
- KHÔNG để retro skill ghi vào Google Sheet — user own tracking system, skill chỉ flip file status.

---

## Cross-link map

| File | Vai trò |
|---|---|
| [app-bug-template.md](./app-bug-template.md) | Schema BUG file |
| [log-format.md](./log-format.md) | Loop-fix event với `classification` field |
| [action-log-format.md](./action-log-format.md) | Action-log nơi event embed |
| [toml-report-schema.md](./toml-report-schema.md) | TOML report — cross-link qua `action_log` |
