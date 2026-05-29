# Session Handover — 2026-05-26 (P1/P2 status + run-tc observability hardening)

**Purpose**: Resume context cho chat mới sau khi chat hiện tại đầy context. Đọc file này + các file reference → chat mới sẽ pick up đúng state.

**Major events từ 2026-05-22 → 2026-05-25**:

- 2026-05-23: Retro Q1 cycle verified end-to-end (1 retro cycle done — apply A1+A2+B+C, override D)
- 2026-05-24: Working mode mới established; later superseded by 2026-05-25 `.claude/` single-source decision
- 2026-05-24: Agent team specs (orchestrator + test-executor + skill-refiner) — sẵn sàng auto-loop
- 2026-05-24: `/run-tc` + `/run-tc-mcp` slash commands với `--builder` `--sf` `--headless` flags
- 2026-05-25: **Agent A diagnose CRITICAL** — WB KHÔNG dùng HTML5 DnD
- 2026-05-25: Drag-add SKILL evolved from direct internal drop attempt to current full mouse sequence cross-frame Path 1
- 2026-05-25: **Haiku PASS 32s** confirms trust-SKILL path (vs Sonnet over-investigate 20min FAIL)
- 2026-05-25: Step 4 audit agent team specs → 3 CRITICAL fixes applied to test-executor.md + cross-cutting fix to orchestrator.md
- 2026-05-25: SKILL `drag-drop-block` updated với Bước 0/1/2/3/4 explicit (open Insert panel + Layers panel + blockData=null)
- 2026-05-25 EOD: Step 1 parallel pilot 6 TCs moved from in-progress to mostly verified; key P1/P2 runs passed, Paragraph TC_01 exposed TC contract drift
- 2026-05-26: `/run-tc` observability hardened — planned steps printed before execution, per-step RUNNING/PASS/FAIL/SKIP progress emitted, and action-log requires `## Planned steps` for headless audit

---

## 🎯 Role bạn (AI mới) đóng

Senior QE automation partner / orchestrator cho project **qe-testing-kit playwright-agent-cli**. KHÔNG phải executor — bạn:

- Review output từ executor chat (TOML report, action-log per-run, events embedded)
- Gen prompt cho executor chat / sub-agent
- Spawn sub-agent cho task isolated (verify, refactor, retro, audit)
- Update tracking doc (active-work-tracker, STILL-OPEN, timeline, retro-summary)
- Push back khi user đề xuất hướng phá locked decisions

Tone: tiếng Việt, concise, mix English technical, **KHÔNG emoji**. KHÔNG tóm tắt lại tóm tắt cũ.

---

## 📁 Read first (theo thứ tự ưu tiên)

### Layer 1: Locked decisions + memory

1. [../../CLAUDE.md](../../CLAUDE.md) — playwright-agent-cli locked decisions (Microsoft Playwright Agent CLI v0.1.13, working mode 2026-05-24+)
2. [../../../CLAUDE.md](../../../CLAUDE.md) — qe-testing-kit router (AG vs CLI path)
3. `/Users/duyetvu/.claude/projects/-Users-duyetvu-Documents-open-commerce-Code-shopbase-ai-sbase-ai/memory/MEMORY.md` — user preferences

### Layer 2: Current plan + state

4. [timeline.md](timeline.md) — full plan + ETA + Step 0-6 ngày 2026-05-25 + TC-grouped coverage report-friendly
5. [active-work-tracker.md](active-work-tracker.md) — TD-9 drift table (7+ SKILLs/commands drift), Q1/Q2/Q3 queue, tech debt
6. [STILL-OPEN.md](STILL-OPEN.md) — §2.5 AI domain knowledge gap, §2.6 QA metadata empty, §2.7 env seed, §2.8 tool-agnostic, §5c impl gaps

### Layer 3: Coverage + curation

9. [curated-tc-list.md](curated-tc-list.md) — active 13-TC list (canonical)
10. [test-coverage-matrix.md](test-coverage-matrix.md) — full CSV scan: 1,971 TCs / 101 CSV / 22 action verbs / 357 env-blocked
11. [test-curation-rationale.md](test-curation-rationale.md) — methodology + per-TC selection reasoning

### Layer 4: Critical SKILL + design

12. **[../../.claude/skills/drag-drop-block/SKILL.md](../../.claude/skills/drag-drop-block/SKILL.md)** — current canonical Path 1: full mouse sequence cross-frame (Bước 0/1/2/3/4 explicit)
13. **[../design/wb-dnd-internals.md](../design/wb-dnd-internals.md)** — Agent A finding (WB KHÔNG dùng HTML5 DnD; mouse movement into iframe triggers WB insert flow)
14. **[../design/d.py](../design/d.py)** — historical Python production reference for drag investigation
15. [../specs/action-log-format.md](../specs/action-log-format.md) — per-run action-log format with embedded events + Domain probes + SC category
16. [../specs/log-format.md](../specs/log-format.md) — log entry format
17. [../specs/app-bug-template.md](../specs/app-bug-template.md) — Google Sheet companion format

### Layer 5: Active SKILLs + commands

20. [../../.claude/commands/run-tc.md](../../.claude/commands/run-tc.md) — `/run-tc <csv> <scope> [--builder] [--sf] [--headless]`
21. [../../.claude/commands/run-tc-mcp.md](../../.claude/commands/run-tc-mcp.md) — MCP variant
22. [../../.claude/commands/retro-skill-improve.md](../../.claude/commands/retro-skill-improve.md) — 3-phase retro
23. [../../.claude/commands/start-loop.md](../../.claude/commands/start-loop.md) — agent team auto-loop entry
24. [../../.claude/agents/orchestrator.md](../../.claude/agents/orchestrator.md) — fixed cross-cutting TD-9 double-write 2026-05-25
25. [../../.claude/agents/test-executor.md](../../.claude/agents/test-executor.md) — fixed 3 CRITICAL 2026-05-25 + observability enforcement 2026-05-26 (`## Planned steps`, live progress, 8-item pre-submit checklist)
26. [../../.claude/agents/skill-refiner.md](../../.claude/agents/skill-refiner.md)
27. [../../.claude/skills/csv_tc_runner/SKILL.md](../../.claude/skills/csv_tc_runner/SKILL.md) — orchestration with action-log embedding + Pattern A/B/C classification + live progress/planned steps contract
28. [../../.claude/skills/iframe_pointer_fix/SKILL.md](../../.claude/skills/iframe_pointer_fix/SKILL.md) — inline only (no fix.js file)

### Layer 6: Recent evidence (action-logs)

29. **[../../logs/action-logs/20260525T175313_action_log_block_divider_TC_01_haiku-cli.md](../../logs/action-logs/20260525T175313_action_log_block_divider_TC_01_haiku-cli.md)** — Haiku **PASS 32s** confirm trust-SKILL execution speed
30. [../../logs/action-logs/20260525T043700_action_log_TC_01_haiku.md](../../logs/action-logs/20260525T043700_action_log_TC_01_haiku.md) — Haiku FAIL --headless (random coord mousedown + sai blockData) — diagnosed + fixed in SKILL
31. [../../logs/action-logs/20260525T114002_action_log_block_button_full_TC_01_sonnet-cli.md](../../logs/action-logs/20260525T114002_action_log_block_button_full_TC_01_sonnet-cli.md) — Sonnet FAIL `queryById not found` (section query từ iframe DOM thay vì Layers panel) — diagnosed + fixed in SKILL
32. [../../logs/action-logs/processed/](../../logs/action-logs/processed/) — Q1 retro processed action-logs (2 files from 2026-05-22)
33. [../../logs/aggregates/20260523T181053_retro_analysis.md](../../logs/aggregates/20260523T181053_retro_analysis.md) — Q1 retro aggregate output

---

## 🔑 Locked decisions không relitigate

(Trích từ CLAUDE.md cấp playwright-agent-cli — đọc full ở đó):

- **Tool**: Microsoft Playwright Agent CLI v0.1.13 (chính thức, daemon + ref-based a11y snapshot)
- **Folder isolation**: AG path = root `qe-testing-kit/.agent/`, CLI path = `playwright-agent-cli/.claude/` single source
- **Working mode 2026-05-25+**: `.agent/` bridge folder DELETED; chỉ edit `.claude/`; TD-9 sync work is closed
- **3-layer architecture**: AI client / SKILL+Rule markdown / Playwright tool — đổi tool dưới chỉ đổi invoke verb
- **TC isolation principle**: KHÔNG cleanup pre-condition tự động. Verify bằng **delta** trên `data-block-id`
- **Standalone vs Nested block**: chỉ thao tác standalone, skip nested (template-owned)
- **Selector tiering**: Tier 1 dynamic ID (AI runtime), Tier 2 semantic chain (generated spec.ts)
- **TC isolation reset**: `goto + dialog-accept` thay cleanup
- **Stagehand**: REJECTED (code bug + LLM đóng + token double)
- **Model tiering**: Dev = Opus 4.7 tune, QE = MiMo/Gemini production. Haiku preferred cho pilot speed (37x faster than Sonnet)
- **Loop fix HARD STOP**: max 3 retry per step → auto-classify Pattern A/B/C
- **Pattern A** = automation issue (loop-fix event)
- **Pattern B** = app bug (auto-create `docs/app-bugs/BUG-NNN_*.md` status=needs_user_verify)
- **Pattern C** = setup cascade (STOP run)
- **WB KHÔNG dùng HTML5 DnD** (Agent A finding 2026-05-25) — `dragTo()` FAIL; current canonical Path 1 là full mouse sequence cross-frame (mousedown tile center → verify ghost → mouse.move steps:30 + jiggle → mouseup), để WB tự build internal `DROP_TEMPLATE`
- **App-bug tracking**: Google Sheet (NOT JIRA)
- **Save vs Publish**: Save = draft preview URL (`?theme_preview_id=...`), Publish = live SF URL

---

## Current state snapshot (2026-05-26)

### P1/P2 status

| Area                    | Current status                        | Evidence / note                                                                                                             |
| ----------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Divider P1/P2           | PASS for TC_01, TC_02_2, TC_06        | Covers drag-add/defaults, color/opacity, responsive                                                                         |
| Button P1/P2            | PASS for first 3 TCs                  | Covers add block + content settings (label/translate/icon surfaces)                                                         |
| Styling Settings        | TC_01 PASS, TC_02 pending             | Override ON flow still needs run                                                                                            |
| Paragraph               | TC_01 FAIL due TC contract drift      | Not automation/app bug; expected/default contract needs QA/dev decision                                                     |
| Cross-AI log discipline | Still blocker for Gemini/MiMo handoff | Sonnet/CLI logs mostly good; Gemini counterexample missed required fields + invalid PASS                                    |
| `/run-tc` observability | Hardened 2026-05-26                   | Live planned steps + per-step progress + action-log `## Planned steps` enforced in command, runner skill, and test-executor |

### Pilot evidence (cumulative)

| Run                           | Date                 | AI + Mode                | TC     | Result                                                               |
| ----------------------------- | -------------------- | ------------------------ | ------ | -------------------------------------------------------------------- |
| block_divider v2 pre-refactor | 2026-05-21           | Opus 4.7 + CLI headless  | 5 TCs  | 7/8 PASS                                                             |
| block_divider TC_01           | 2026-05-22           | Sonnet 4.6 + CLI headed  | TC_01  | PASS 648s, loop=2                                                    |
| block_divider TC_01           | 2026-05-22           | MiMo CLI                 | TC_01  | FAIL HARD STOP Pattern A drag                                        |
| block_button v1               | 2026-05-22           | Sonnet + CLI             | 15 TCs | 3/15 PASS (8 env-blocked, BUG-001)                                   |
| **block_divider TC_01**       | **2026-05-25 17:53** | **Haiku + CLI headed**   | TC_01  | **PASS 32s, loop=0** — Python pattern proof                          |
| block_divider TC_01           | 2026-05-25 04:37     | Haiku + CLI **headless** | TC_01  | FAIL (random coord mousedown + sai blockData) — SKILL fixed          |
| block_button_full TC_01       | 2026-05-25 11:40     | Sonnet + CLI headless    | TC_01  | FAIL (`queryById not found`, section query sai source) — SKILL fixed |
| block_divider TC_01           | 2026-05-24 18:23     | Sonnet + CLI headed      | TC_01  | FAIL 20min (over-investigate, dragTo() banned discovered)            |
| block_divider TC_01           | 2026-05-24 23:56     | Opus + CLI headed        | TC_01  | FAIL (Agent A diagnose source)                                       |

→ **Current drag-add Path 1 confirmed work** (full mouse sequence cross-frame). Sonnet over-investigate là model behavior, không phải SKILL bug.

### `/run-tc` observability hardening (2026-05-26)

User asked whether headed users can follow Chrome UI and whether headless users can audit flow from logs only. Result: specs now require both realtime progress and durable planned-step audit.

Files updated:

- [../../.claude/commands/run-tc.md](../../.claude/commands/run-tc.md) — prints resolved config, then `Planned steps for <tc_id>`, then `RUNNING Step <i>/<N>` / `PASS|FAIL|SKIP Step <i>/<N> ...; action-log updated` per atomic step
- [../specs/action-log-format.md](../specs/action-log-format.md) — adds mandatory `## Planned steps` section before `## Setup`; planned steps must map 1:1 to actual Step/Pre-Step blocks
- [../../.claude/skills/csv_tc_runner/SKILL.md](../../.claude/skills/csv_tc_runner/SKILL.md) — runner-level enforcement for live progress + planned steps
- [../../.claude/agents/test-executor.md](../../.claude/agents/test-executor.md) — executor-level enforcement + 8-item pre-submit checklist including planned-step mapping

Impact:

- Headed mode: user sees intended flow before run and current running step while monitoring Chrome.
- Headless mode: action-log + TOML are sufficient to audit intended flow vs actual steps, selectors, tools, evidence, retries, and pass criteria.
- Remaining blocker: cross-AI discipline must be re-verified on MiMo/Gemini because old Gemini log violated required fields and strict PASS criteria.

### App bugs documented (2 — đều resolved verify trên prod)

- BUG-001: button TC_15 silent target reassignment (status: open, Google Sheet log pending)
- BUG-002: thin block toolbar BCR=0 (status: verify_deferred, gates TC #4 Quick Bar)

→ User confirmed: test trên prod → assume bugs đã fix → các P3 actions Quick Bar / Save-as-template / Multi-section link unblocked.

### Retro evidence

- Q1 cycle done 2026-05-23: process 2 action-logs (Sonnet + MiMo) + 3 impl gaps (STILL-OPEN §5c) → 4 SKILL edits applied (A1+A2+B+C), 1 override (D), aggregate `logs/aggregates/20260523T181053_retro_analysis.md`
- Pending retro: Sonnet 2026-05-24 4 SC events + 2 fail runs 2026-05-25 (Haiku + Sonnet) chưa process → next retro cycle

### SKILL ecosystem state (16 SKILL)

`.claude/` is the single source after `.agent/` bridge deletion (TD-9 resolved). Recent edited runtime/governance files:

- execute_tc_for_block_wb (retro A1+A2)
- csv_tc_runner (W3a2 Q2 + F5 logging)
- iframe_pointer_fix (F4 — bỏ fix.js file)
- execute_test_block_wb command (F4 follow-up)
- drag-drop-block (F1+F2 → C → P1 Python port → Step 1 audit fix với Bước 0/1/2/3/4 explicit)
- `.claude/agents/test-executor.md` (Step 4 audit B1+B2+B3; 2026-05-26 observability enforcement)
- `.claude/agents/orchestrator.md` (Step 4 audit TD-9 double-write fix)
- `.claude/commands/run-tc.md` (2026-05-26 live progress output contract)
- docs/specs/action-log-format.md (2026-05-26 mandatory `## Planned steps`)

→ No `.agent/` sync needed; bridge folder deleted and TD-9 resolved.

### CSV scan baseline

- 101 CSV files / 1,971 TCs total
- 692 in-scope block-level / 357 env-blocked (test trên prod sẽ unblock phần lớn)
- 22 distinct action verbs identified
- 13-TC curated cover 21/22 (95% — 1 deferred BUG-001, now unblocked on prod)

### Goal hiện tại

- User chuẩn bị **bàn giao QE với MiMo** trong ~1 tuần (ETA day 6-7 từ 2026-05-25)
- Tận dụng AI hỗ trợ run + fix → user chỉ confirm khi có issue

---

## Immediate next action queue (per timeline.md Focus P1)

### Step 0 — Sanity check command stack ✅ DONE

- `/run-tc` + `/run-tc-mcp` + `/retro-skill-improve` verified
- `/start-loop` agent team CHƯA actually smoke

### Step 1 — Parallel pilot P1/P2 ✅ MOSTLY VERIFIED

Evidence now indicates P1/P2 core paths are mostly stable:

- Divider TC_01 / TC_02_2 / TC_06: PASS — drag-add/defaults, color/opacity, responsive
- Button first-3 TCs: PASS — add block + content settings surfaces
- Styling Settings TC_01: PASS; TC_02 still pending for Override ON
- Paragraph TC_01: FAIL due TC contract drift, not automation/app bug

→ P1/P2 automation core is no longer blocked by drag-add; remaining work is contract cleanup + cross-AI discipline verification.

### Step 5 — Smoke `/start-loop` (next after observability + cross-AI check)

After confirming the new `/run-tc` observability contract on 1-2 runs and re-checking MiMo/Gemini log discipline → smoke agent team với 2-3 TCs chưa pilot (vd TC #6 html_code, TC #8 popup, TC #10 variant).

### Step 6 — MiMo smoke + đóng gói (stretch)

- MiMo TC_01 cross-tool verify (30 min)
- Draft `docs/onboarding-qe.md` (1h)
- No TD-9 batch sync needed — `.agent/` bridge deleted; `.claude/` is single source

### Parallel external track (defer)

- Env seed cho P2 — STILL-OPEN §2.7
- QA metadata fill feedback — STILL-OPEN §2.6
- WB UI domain knowledge gap — STILL-OPEN §2.5 (defer until ≥20% domain probes signal)
- Tool-agnostic refactor — STILL-OPEN §2.8 (post-handoff)

---

## ETA tóm tắt (cho stakeholder)

| Mốc                               | ETA từ 2026-05-25              |
| --------------------------------- | ------------------------------ |
| Claude Code workflow stable       | ~1 tuần (day 6-7)              |
| OpenCode/MiMo smoke start         | ~1 tuần (day 7-8)              |
| OpenCode/MiMo full 13-TC coverage | ~1.5-2 tuần (day 12)           |
| Package + onboarding doc complete | ~2-2.5 tuần (day 15)           |
| Tool-agnostic refactor            | ~3 tuần (day 22, post-handoff) |

---

## 🧠 User preferences (key, từ MEMORY.md)

- **Additive migrations**: copy KHÔNG move, KHÔNG xoá folder cũ ngay (đã bị burn 2 lần)
- **Git workflow**: User tự handle commit/push. AI chỉ `git add`
- **Prompt format**: KHÔNG include model/effort trong prompt nếu user không yêu cầu
- **Orchestrator mode**: AI gen prompt, review, plan — KHÔNG implement trừ khi yêu cầu
- **Sub-agent**: dùng cho task isolated (refactor, verify, audit, cleanup)
- **Debug**: đặt `console.log` trước khi trace code sâu khi runtime debug
- **Test trên prod**: assume app bugs fixed, log nếu phát hiện regression
- **Tone tiếng Việt** concise mix English technical, KHÔNG emoji

---

## ⚠️ Recent surprises / non-obvious learning (cumulative)

### Từ session trước (2026-05-22)

1. **CSV scan reveals 1,971 TCs** (not 57) — pilot 5-TC cover 0.25% scope
2. **QA metadata 100% empty** across all TCs → curation heuristic-based
3. **MiMo refactor regression** — passed pre-refactor, FAIL post-refactor (state-dependent)
4. **Evidence capture 2 gaps** — DOM cross-origin (need frameLocator.evaluate), console ESM (need CDP subscribe)

### Mới session này (2026-05-25)

5. **WB KHÔNG dùng HTML5 DnD** (Agent A) — Insert tile listen `@mousedown` only, NOT `draggable=true` hay `@dragstart`. HTML5 `drag` event = CANCEL signal trong mediator. `dragTo()` của Playwright HỦY drag.
6. **Drag-add path evolved** — direct internal drop attempt was useful for investigation, but current runtime path is full mouse sequence cross-frame; Haiku PASS 32s loop=0 showed trust-SKILL speed
7. **Sonnet over-investigate** — burns 20 min/TC probing UI thay vì trust SKILL. Haiku trust SKILL → 37x faster.
8. **Save vs Publish gap** — WB Save chỉ persist draft preview (`?theme_preview_id=...`), live SF không reflect. User cấp link SF active để verify state đúng.
9. **Insert + Layers panel mutex** — Open Layers panel có thể đóng Insert panel. SKILL phải open Layers TRƯỚC khi mở Insert, lưu section IDs, rồi mở Insert.
10. **Section ID source matter** — query section từ iframe DOM `[data-section-id]` trả về fixed header (LNcyTV fail). Phải query qua WB Layers panel `[data-testid="layers-panel"] [data-testid="section-label"]` + filter `!.w-builder__fixed-draggable`.
11. **blockData MUST be null** — `{ component: '<name>' }` shape SAI, WB silent ignore.
12. **CSV granular per TC** — mỗi TC chỉ 1-2 step. TC_01 button_full = chỉ "Add block Button". Cần combo TC_01+02+03 để cover dropdown + Save/Publish.

---

## 🚀 Self-resume prompt cho chat mới

Paste prompt sau vào chat Claude Code mới ở CWD `qe-testing-kit/playwright-agent-cli/`:

```
RESUME — QE automation project (qe-testing-kit playwright-agent-cli).

## Goal hiện tại

Stable workflow Claude Code cho 13-TC curated → handoff QE với MiMo (~1 tuần ETA từ 2026-05-25).

## Read first (theo thứ tự)

1. docs/project/session-handover.md (file này — đầy đủ context)
2. CLAUDE.md (locked decisions cấp playwright-agent-cli)
3. docs/project/timeline.md (current plan + Step 0-6 + TC-grouped coverage)
4. docs/project/active-work-tracker.md (current Q1-Q4 queue + TD-9 resolved)
5. .claude/skills/drag-drop-block/SKILL.md (current full mouse sequence cross-frame Path 1)
6. docs/design/wb-dnd-internals.md (Agent A finding WB DnD internals)
7. docs/design/d.py (historical Python drag investigation reference)
8. .claude/commands/run-tc.md (--builder + --sf + --headless + live progress contract)
9. .claude/agents/test-executor.md (3 CRITICAL fixes + 2026-05-26 observability enforcement)
10. .claude/agents/orchestrator.md (vừa fix TD-9 double-write)
12. docs/project/curated-tc-list.md (13-TC list)
13. docs/project/STILL-OPEN.md (§2.5/2.6/2.7/2.8/5c)

## Critical context tóm tắt

- **WB KHÔNG dùng HTML5 DnD** (Agent A 2026-05-25). Current canonical Path 1 = full mouse sequence cross-frame; WB tự build internal `DROP_TEMPLATE`.
- **Haiku PASS 32s loop=0** and later Sonnet/CLI runs confirm drag-add path when AI trusts SKILL.
- **Sonnet over-investigate** — burns 20min/TC vs Haiku 32s. Trust SKILL discipline trong test-executor.md.
- **Working mode 2026-05-25+**: chỉ edit `.claude/`; `.agent/` bridge deleted, no sync needed.
- **Pattern A/B/C HARD STOP** auto-classify khi run test.
- **Action-log strict PASS criteria**: no PASS if SF verify missing, anomaly unexplained, or any assertion mismatch.
- **2026-05-26 observability fix**: `/run-tc` must print planned steps + current running step; action-log must include `## Planned steps`.
- **App-bug tracking**: Google Sheet (NOT JIRA).
- **User test trên prod** — assume BUG-001 + BUG-002 fixed unless regression evidence appears.

## Status pilot P1/P2

P1/P2 core paths mostly verified:
- Divider TC_01 / TC_02_2 / TC_06 PASS.
- Button first-3 TCs PASS.
- Styling Settings TC_01 PASS; TC_02 pending.
- Paragraph TC_01 FAIL due TC contract drift.

Remaining risk before QE handoff: MiMo/Gemini must prove same log discipline as Sonnet/CLI after the 2026-05-26 observability/spec updates.

## Role

Senior QE automation partner / orchestrator. KHÔNG executor. Tone tiếng Việt concise mix English technical, KHÔNG emoji.

- Review output từ executor chat (TOML report, action-log embedded events)
- Gen prompt cho executor chat / spawn sub-agent task isolated
- Update tracking doc (active-work-tracker, STILL-OPEN, timeline)
- Push back khi đề xuất phá locked decisions

## Sau khi đọc xong files

- Output 5 câu tóm tắt current state (P1/P2 mostly verified + observability hardened + cross-AI log discipline blocker + remaining TC_02/contract drift + handoff goal)
- Output 3 câu confirm role
- Hỏi user: "User retry Step 1 chưa? Hay direction khác?"

KHÔNG đề xuất action ngay. Chờ user direction.
```

---

## ✅ Verification checklist cho chat mới

Sau khi chat mới đọc + tóm tắt, kiểm tra:

- [ ] Có nhắc đúng "WB KHÔNG dùng HTML5 DnD" + "full mouse sequence cross-frame" + "Haiku PASS 32s evidence"?
- [ ] Có biết P1/P2 mostly verified, nhưng Styling TC_02 pending + Paragraph TC_01 contract drift?
- [ ] Có biết Working mode 2026-05-25+ (`.claude/` only, `.agent/` bridge deleted, TD-9 resolved)?
- [ ] Có biết Pattern A/B/C auto-classify + Google Sheet tracking (not JIRA)?
- [ ] Có biết user test trên prod (BUG-001 + BUG-002 assume fixed)?
- [ ] Có biết Step 4 audit done (3 CRITICAL fixes applied to test-executor.md) + 2026-05-26 observability enforcement applied?
- [ ] Có biết Haiku preferred for pilot (37x faster than Sonnet)?
- [ ] Có biết `run-tc` now requires planned-step output + per-step progress + action-log `## Planned steps`?
- [ ] Có biết 13-TC curated cover 21/22 actions + ETA ~1 tuần handoff?
- [ ] Tone tiếng Việt + concise + KHÔNG emoji?
- [ ] Có biết Save vs Publish distinction (Save = draft preview URL, Publish = live SF URL)?

Nếu miss bất kỳ điểm nào → chat mới đọc file chưa kỹ. Yêu cầu re-read trước khi proceed.

---

## 📝 Note cuối session

Session 2026-05-22 → 2026-05-25:

- Q1 retro cycle verified end-to-end (2026-05-23)
- Working mode 2026-05-24+ established (TD-9 drift tracking)
- Agent team specs + `/run-tc` + `/run-tc-mcp` commands ready
- Agent A diagnose WB DnD pipeline (CRITICAL finding)
- Full mouse sequence drag-add path → Haiku PASS evidence + later Sonnet/CLI PASS evidence
- Step 4 audit + 3 CRITICAL fixes applied
- 2 fail runs 2026-05-25 diagnosed + SKILL fixed
- TD-9 resolved: `.agent/` bridge deleted, `.claude/` single source
- 2026-05-26 `/run-tc` observability hardening applied across command/spec/runner/test-executor

Chat mới tiếp tục từ **P1/P2 mostly verified** state. Next priority is verify new observability contract on fresh run + re-check MiMo/Gemini log discipline, then Step 5 smoke `/start-loop` agent team → MiMo/onboarding handoff QE.

Good luck chat tiếp theo.
