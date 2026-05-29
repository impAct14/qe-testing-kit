# Log Entry Format Spec

**Updated**: 2026-05-22
**Supersedes**: [`docs/_log-format-spec.md`](../_log-format-spec.md) (old global-file convention, deprecated — will be `git mv` to archive)

Canonical schema cho 2 loại feedback-loop event: **self-correction** và **loop-fix (HARD STOP)**. Trước đây 2 loại event này ghi vào 2 file global riêng (`docs/self-correction-log.md` + `docs/loop-fix-log.md`). **Từ 2026-05-22**, cả 2 event đều **embed vào per-run action-log file**, không còn ghi vào global files nữa.

---

## Why this changed

| Vấn đề (global files) | Giải pháp (embed in action-log) |
|---|---|
| 2 process song song ghi cùng 1 file → race condition / merge conflict | Mỗi run 1 file riêng → không có shared writer |
| Parallel TC runs (pilot benchmark) trộn entry → khó trace entry thuộc run nào | Entry thuộc file action-log của chính TC đó → 1:1 mapping |
| Dedup phải scan toàn file global → chậm khi file lớn | Dedup ở scope per-run (file YAML frontmatter `status`) → O(N file) thay vì O(N entry) |
| Khó "freeze" entry sau handled — mất context | Action-log lock toàn bộ context (steps + events + evidence) trong 1 nơi |
| Khó archive theo batch | Action-log có `status: archived` ở YAML → retro skill di chuyển file nguyên cục |

**Net effect**: 1 run = 1 action-log file = single source of truth cho cả audit step lẫn feedback loop event. Global files trở thành historical-only.

---

## Self-correction event schema

Ghi nhận khi AI tried syntax X → fail → tried Y → pass (signal SKILL có ambiguity / thiếu example). Entry này nằm trong section `## Self-correction events` của action-log file (xem [action-log-format.md](./action-log-format.md)).

```markdown
### entry-<YYYYMMDD>-<HHMMSS>-<short-uuid>

- skill: <SKILL name, e.g. execute_tc_for_block_wb>
- section: <SKILL section heading, e.g. Sidebar (Settings Panel)>
- step_ref: <Step N của action-log này — cross-link inline>
- tried: `<exact command that failed>`
- failed_error: "<exact error message>"
- corrected_to: `<exact command that worked>`
- proposed_fix: "<1-2 sentence description of SKILL edit needed>"
- handled_by: ""           # filled by /retro: "YYYY-MM-DD SKILL.md edit + optional commit hash"
```

### Field semantics

- `entry-<id>` — H3 heading, unique trong file (timestamp + uuid đủ unique scope per-run).
- `skill` + `section` — locate exact SKILL file + heading to edit.
- `step_ref` — link tới step trong action-log nơi event xảy ra (helps reviewer mở đúng context).
- `tried` / `corrected_to` — concrete diff để propose AFTER text trong SKILL.
- `failed_error` — exact stderr (giữ raw, không paraphrase).
- `proposed_fix` — AI's 1-line gợi ý sửa SKILL (retro proposer dùng làm seed).
- `handled_by` — empty cho đến khi `/retro-skill-improve` apply edit; format: `"YYYY-MM-DD via /retro-skill-improve, edit applied to <SKILL name>[, commit <hash>]"`.

### Per-attempt mandate — Retry chain → SC count (CANONICAL RULE 2026-05-26)

**Rule**: A step với N documented attempts (different command / arg / approach) **MUST produce N-1 SC entries** — one per failed attempt that led to next try.

- **Inline annotation "attempt N — FAIL" KHÔNG replace SC entry** — cả 2 đều required:
  - Inline = audit trail tại step (reviewer thấy retry context)
  - SC entry = retro signal cho Phase A aggregation
- **Pre-Step retries count same as Step retries** — nếu setup phase có 3 drag attempts trước khi PASS attempt thứ 4, vẫn count = 3 failed attempts → 3 SC entries needed (1 per failed attempt).
- **Different command / arg / approach** = different attempt. Same command + retry (timing flake) KHÔNG count.

**Example violation (retro 2026-05-25 detected button TC_02)**:
- Inline: "Pre-Step 4 attempt 1 FAIL, attempt 2 FAIL, attempt 3 FAIL, attempt 4 PASS"
- SC events section: chỉ có 1 entry (Vue v-model SC)
- **Missing 3 SC entries** cho 3 failed drag attempts → discipline gap, retro Phase A miss signal.

**Cross-reference**: `csv_tc_runner SKILL § "MUST log ALL retry attempts"` (canonical home for the rule).

---

## Loop-fix event schema

Ghi nhận HARD STOP sau 3 retries fail. Entry nằm trong section `## Loop-fix events` của action-log file.

```markdown
### <TC_ID> step <N> — FAIL after 3 attempts (timestamp)

- step_text: <raw step text>
- attempts:
  1. <invoke> → <stderr / error>
  2. <invoke> → <stderr / error>
  3. <invoke> → <stderr / error>
- hypothesis: <1-2 lines AI guess>
- classification: loop-fix | app-bug-candidate | unclassified
- handled_by: ""
```

### Field semantics

- `step_text` — raw step content (retro có context không cần mở TOML).
- `attempts` — 3 dòng numbered, exact invoke + stderr.
- `hypothesis` — AI's best guess về root cause.
- `classification` — pattern-classified ở fail moment:
  - `loop-fix` — selector/syntax issue, retro skill sẽ tune SKILL.
  - `app-bug-candidate` — BCR=0 / element not-in-DOM / render-collapsed → cần [manual-verify](./manual-verify-template.md) trước retro. Run tiếp tục, file `docs/app-bugs/BUG-NNN_*.md` được tạo song song.
  - `unclassified` — AI không tự classify được, retro skill quyết định.
- `handled_by` — same format as self-correction event.

---

## File-level dedup (YAML frontmatter)

Action-log file có YAML frontmatter ở đầu:

```yaml
---
status: pending          # pending | processed | archived
run_id: <TOML report basename, no extension>
processed_at: ""         # ISO 8601 when /retro-skill-improve processed file
processed_by: ""         # e.g. "/retro-skill-improve@claude-opus-4-7"
---
```

`/retro-skill-improve` chỉ scan file có `status: pending`. Sau khi process → flip thành `processed`. Sau N ngày → archive script (manual) flip thành `archived` + move file sang `logs/action-logs/archive/`.

Detail schema xem [action-log-format.md](./action-log-format.md).

---

## Consistency rules

1. Cả 2 event type dùng cùng `handled_by` semantic.
2. `timestamp` luôn ISO-8601 (UTC hoặc local-with-offset, không trộn).
3. Entry là H3 (`###`) heading trong section H2 — parser split theo H3 dưới H2 đã biết.
4. `handled_by` chỉ filled bởi `/retro-skill-improve`, không filled manual.
5. KHÔNG xoá entry sau handled — preserve history. Archive bằng cách flip file-level `status`.
6. KHÔNG ghi cùng event vào nhiều action-log file — event thuộc đúng 1 run.

---

## Cross-link map

| File | Vai trò |
|---|---|
| [action-log-format.md](./action-log-format.md) | Full action-log schema (frontmatter + steps + embedded events) |
| [toml-report-schema.md](./toml-report-schema.md) | TOML compact summary; action-log path nằm ở `[info].action_log` |
| [manual-verify-template.md](./manual-verify-template.md) | Pre-retro verify flow cho app-bug candidate |
| [app-bug-template.md](./app-bug-template.md) | Schema `docs/app-bugs/BUG-NNN_*.md` |

---

## Anti-patterns

- KHÔNG ghi self-correction / loop-fix event vào global `docs/self-correction-log.md` / `docs/loop-fix-log.md` nữa — 2 file này frozen.
- KHÔNG copy-paste entry sang nhiều file — single source per run.
- KHÔNG bỏ `handled_by` field → retro skill skip entry.
- KHÔNG inline-edit SKILL file ngay khi log entry — phải đi qua `/retro-skill-improve` để Dev approve.
- KHÔNG reuse entry ID — mỗi issue 1 entry mới.
- KHÔNG ghi entry không có `classification` (loop-fix event) — retro skill cần signal để route.

---

## Deprecated files reference

Sau migration:

- `docs/archive/legacy-logs/loop-fix-log.md` — historical entry trước 2026-05-22, frozen, read-only.
- `docs/archive/legacy-logs/self-correction-log.md` — historical entry trước 2026-05-22, frozen, read-only.

Retro skill có thể đọc 2 file này (one-time backlog scan), nhưng entry mới KHÔNG được append vào đó.

Old spec `docs/_log-format-spec.md` được giữ tạm để diff reference, sẽ `git mv` sang `docs/archive/specs/` bởi orchestrator.
