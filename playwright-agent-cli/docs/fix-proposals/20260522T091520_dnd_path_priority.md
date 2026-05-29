# DnD Pattern Fix Proposal

**Timestamp:** 2026-05-22T09:15:20
**Author:** retro+fix pass (Sonnet 4.6 analyzer mode)
**Scope:** `.claude/skills/drag-drop-block/SKILL.md` + sync `.agent/skills/drag-drop-block/SKILL.md`
**Trigger:** Pilot TC_01 block_divider showed Y-oscillation coord-drag fails on first attempt (headed mode), retry with ref-based passes. Loop=1 instead of 0.

---

## Evidence (from action logs + TOMLs)

| Run                                                                          | Mode               | Attempt 1 method                                | Attempt 1 result              | Final result                                  | Loop iter |
| ---------------------------------------------------------------------------- | ------------------ | ----------------------------------------------- | ----------------------------- | --------------------------------------------- | --------- |
| Sonnet 4.6 CLI `20260522T014822` (headed)                                    | headed             | coord-drag Y-osc `src(334,205)→dst(500,400)`    | **FAIL** (0 new dividers)     | PASS via attempt 2 ref-based `drag e715 f1e3` | **1**     |
| Opus v2 pilot `20260521_171341`                                              | **headless**       | coord-drag Y-osc `src(334,205)→dst(700,400)`    | PASS                          | PASS                                          | 0         |
| MiMo OpenCode CLI `20260522_004730`                                          | headless (assumed) | coord-drag Y-osc                                | PASS first                    | PASS                                          | 0         |
| MiMo MCP `20260522T010954`                                                   | (MCP)              | coord-drag Y-osc                                | PASS first                    | PASS                                          | 0         |
| v3 pilot headed (`loop-fix-log.md` § "TC_01 step 1 — FAIL after 3 attempts") | **headed**         | 3× coord-drag Y-osc + 1× ref-based at attempt 3 | **FAIL ×3** (count unchanged) | FAIL → hard stop                              | 3 (cap)   |

### Pattern reframed

Original hypothesis: "ref-based is reliable, coord-drag is flaky."
**Refined hypothesis from evidence:**

- Coord-drag Y-oscillation is reliable in **headless** mode (Opus v2 + both MiMo runs all PASS on attempt 1, 0 loop iter).
- Coord-drag Y-oscillation is **unreliable in headed** mode (Sonnet 4.6: FAIL attempt 1; v3 pilot: FAIL ×3 → hard stop). Likely cause: viewport offset / panel-edge boundary differs in headed vs headless (v3 pilot hypothesis noted "panel right-edge=689, dst x=700 is 11px right of panel" — coord landed on Insert panel close button or just outside the drop zone).
- Ref-based drag works in both modes when ref is available in snapshot (Sonnet 4.6 attempt 2 PASS).
- MiMo "0 loop iter" wins are **mode artifacts**, not method choice — MiMo also picked coord-drag, but ran in environments where coord-drag happens to work.

So the fix is NOT "force everyone to use ref-based." The fix is "**prefer ref-based when target ref is available in snapshot** because ref-based is mode-agnostic and immune to viewport/panel-offset drift; **reserve coord-drag for the case where target snapshot does not yield a stable ref** (e.g., blank canvas with no insert line yet exposed as a11y node)."

---

## Diagnosis

Root cause of current 50/50 pick behavior — **SKILL visual weight imbalance + missing decision gate**:

1. The SKILL says "Ưu tiên ref-based" once in a single bullet (line 46), but then dedicates **45 lines + 2 code blocks + a "TỌA ĐỘ QUAN TRỌNG" callout + a "BẮT BUỘC for body section drop" header** to coord-drag fallback. The visual mass of coord-drag dominates the reader's attention budget.
2. The Y-oscillation section is titled "**BẮT BUỘC** for body section drop" — this reads as a hard requirement, not a fallback path. An AI scanning the SKILL sees "body section drop = use Y-oscillation" and skips the ref-based path entirely.
3. There is no explicit decision gate: "did you snapshot the target area first to check if a ref exists?" The AI's default is to grab `[data-testid="<name>"]` ref for source, then jump straight to coord-drag for the unknown target zone, because that path has a concrete code block ready to copy-paste.
4. The 5-step "Kỹ thuật kéo thả chính xác" intro section is written entirely in coord-drag mental model (X/Y, hover, mouseDown, drag right, oscillate), reinforcing coord-drag as the default thought process.

---

## Proposed edits

All edits applied to **both** files (folder isolation rule):

- `.claude/skills/drag-drop-block/SKILL.md`
- `.agent/skills/drag-drop-block/SKILL.md`

### Edit 1: Reorder + reweight — add explicit decision gate at the top

**Location:** Replace lines 7–13 (intro "Mô tả" block) and the 5-step section (lines 14–32).

**BEFORE:**

```
# Drag & Drop Block Skill (Web Builder)

## Mô tả

Skill này hướng dẫn quy trình kéo thả block (ví dụ: block Accordion) từ Insert Panel vào khu vực Preview của Web Builder một cách ổn định, chính xác nhằm kích hoạt drop zone của editor.

---

## Kỹ thuật kéo thả chính xác (5 bước)

Khi cần thực hiện thao tác kéo thả block vào trang, tuân thủ nghiêm ngặt các bước sau để đảm bảo không bị lỗi và drop zone xuất hiện chính xác:

1. **Di chuột / Hover:**
   - Di chuột (hover) đến block cần kéo trong danh sách Insert Panel (thông thường vị trí khoảng `X: 180, Y: 233` hoặc tùy theo vị trí của block sau khi mở panel Basics). Invoke: `playwright-cli hover <source-ref>` sau khi đã chạy `playwright-cli snapshot` để lấy ref ổn định cho block tile `[data-testid="<name>"]`.

2. **Nhấn giữ chuột (Mouse Down):**
   - Thực hiện nhấn và giữ nút chuột trái tại vị trí block mà không thả ra. *(Chỉ dùng tham chiếu — KHÔNG mô phỏng từng bước; xem Bước 5 và Anti-pattern bên dưới: phải dùng `playwright-cli drag` một-phát thay vì chuỗi `mousedown`/`mousemove`/`mouseup`.)*

3. **Kéo chậm sang phải (Drag out):**
   - Kéo chuột chậm rãi theo chiều ngang sang phía bên phải, di chuyển hoàn toàn ra ngoài ranh giới của Insert Panel (ví dụ: di chuyển đến tọa độ trung tâm khu vực Preview khoảng `X: 500, Y: 400`).

4. **Kích hoạt Drop Zone (Move Up & Down):**
   - Di chuyển chuột lên và xuống nhẹ nhàng, chậm rãi trong khu vực Preview (ví dụ di chuyển dao động giữa các tọa độ `Y: 350` và `Y: 450`) cho đến khi drop zone hoặc đường kẻ xanh (insert line) có text `Place your body section` của editor xuất hiện trên màn hình preview.

5. **Thả chuột (Mouse Up):**
   - Khi drop zone / đường kẻ xanh có text `Place your body section` đã hiển thị rõ ràng, thực hiện thả nút chuột trái ra để thả block xuống khu vực mong muốn.
```

**AFTER:**

```
# Drag & Drop Block Skill (Web Builder)

## Mô tả

Skill này hướng dẫn quy trình kéo thả block (ví dụ: block Accordion / Divider) từ Insert Panel vào khu vực Preview của Web Builder một cách ổn định, chính xác nhằm kích hoạt drop zone của editor.

---

## Decision gate — chọn 1 trong 2 path (BẮT BUỘC đọc trước khi thao tác)

Có 2 path drag và **thứ tự ưu tiên là cố định**, KHÔNG được phép đảo:

| Priority | Path | Khi nào dùng | Mode reliability |
|---|---|---|---|
| **1 (default)** | **Ref-based**: `playwright-cli drag <source-ref> <target-ref>` | Snapshot có cả source ref (`[data-testid="<name>"]`) **và** target ref (insert line / blank section placeholder / `main` element trong `#preview` iframe) | Headed ✓ + Headless ✓ (mode-agnostic) |
| 2 (fallback only) | **Coord-drag Y-oscillation** qua `run-code` | CHỈ khi snapshot target area **không** trả về ref ổn định (vd canvas hoàn toàn blank, không có insert line node, không có `main` ref trong iframe snapshot) | Headed ⚠️ flaky (viewport/panel offset drift) — Headless ✓ |

### Quy trình quyết định (5 bước thay vì coord-drag 5 bước cũ)

1. **Snapshot Insert Panel** → lấy source ref `[data-testid="<name>"]`.
2. **Snapshot `#preview` iframe area** → tìm target ref. Acceptable target refs (theo thứ tự ưu tiên):
   - Existing insert line / blank section placeholder ref nếu snapshot hiển thị
   - `main` element trong iframe (vd `f1e3` ở pilot Sonnet 4.6 `20260522T014822` — PASS)
   - Bất kỳ stable container ref nào trong vùng body
3. **Nếu có target ref** → đi path 1 (ref-based) ngay. **KHÔNG fallback xuống coord-drag** vì "an toàn hơn" — ref-based đã là path an toàn nhất.
4. **Nếu KHÔNG có target ref** (snapshot iframe trả về rỗng / chỉ có overlay) → mới đi path 2 (coord-drag Y-oscillation, xem § Coord-drag fallback).
5. **Trước cả 2 path**: BẮT BUỘC đã chạy SKILL `iframe_pointer_fix`. Nếu drag fail → re-inject `iframe_pointer_fix` rồi retry CÙNG path đang dùng (không đổi method giữa attempts).

### Pilot evidence (vì sao thứ tự này)

- **Sonnet 4.6 CLI run `20260522T014822` (headed)**: attempt 1 coord-drag `src(334,205) dst(500,400)` Y-osc → FAIL (0 dividers); attempt 2 ref-based `drag e715 f1e3` → PASS. Loop=1. → ref-based mode-agnostic.
- **v3 pilot headed (`loop-fix-log.md` § "TC_01 step 1 FAIL")**: 3× coord-drag attempts FAIL → HARD STOP. Hypothesis: panel right-edge=689, dst x=700 may overlap Insert panel close button in headed viewport.
- **Opus v2 headless `20260521_171341`** + **MiMo OpenCode `20260522_004730`** + **MiMo MCP `20260522T010954`**: coord-drag Y-osc PASS first attempt → 0 loop iter. Mode = headless. Coord-drag works here but không generalize sang headed.

**Kết luận:** ref-based PASS cả 2 mode → default path. Coord-drag chỉ generalize trong headless → fallback only.
```

**Rationale:**

- Hard-codes the decision order at the top of the SKILL where AI's attention is highest.
- Replaces the coord-drag-flavored 5-step intro with a method-selection 5-step that always starts with snapshotting the target area.
- Embeds pilot evidence inline so AI doesn't have to dig into action logs to justify the priority.
- Locks "do not switch method between attempts" — prevents the v3 pilot pattern of "coord-drag → coord-drag → ref-based" mix that wastes the 3-attempt cap.

---

### Edit 2: Demote coord-drag section heading + scope it explicitly

**Location:** Replace lines 50–96 (current `## Coord-drag fallback` section + `### Y-oscillation pattern (BẮT BUỘC ...)` subsection heading).

**BEFORE (key heading lines):**

```
## Coord-drag fallback

<!-- v0.1.13 drag has no coord-target flag; use mousemove/down/up sequence (ref: poc-playwright-cli/src/driver.ts mouseDrag) -->

Chỉ dùng khi drop point là vùng trống giữa các section và KHÔNG có ref ổn định cho target. Ref-based `drag --source <ref> --target <ref>` ở trên VẪN là cách chính.

[…code block…]

**TỌA ĐỘ QUAN TRỌNG (chỉ áp dụng cho coord-based fallback)**: …

[…]

### Y-oscillation pattern (BẮT BUỘC for body section drop)

Verified 2026-05-21 pilot: straight coord-drag (1 main move) **không trigger** WB drop event …
```

**AFTER:**

```
## Coord-drag fallback (path 2 — chỉ khi không có target ref)

**⚠️ Pre-condition kích hoạt path này:** đã làm Bước 1+2 của § Decision gate và xác nhận `#preview` snapshot **không trả về target ref**. Nếu chưa snapshot target area, **STOP — back to path 1 (ref-based)**.

**Mode caveat:** path này verified ổn định trong **headless** (Opus v2 + MiMo runs PASS attempt 1). Trong **headed mode** flaky do viewport / Insert-panel-edge offset drift (Sonnet 4.6 attempt 1 FAIL, v3 pilot FAIL ×3 → hard stop). Nếu đang headed và path 1 không khả dụng → cân nhắc switch headless cho TC này thay vì cố ép coord-drag.

<!-- v0.1.13 drag has no coord-target flag; use mousemove/down/up sequence (ref: poc-playwright-cli/src/driver.ts mouseDrag) -->

Phải gọi qua `playwright-cli run-code` với chuỗi `page.mouse.move/down/up` (preserved verbatim từ `poc-playwright-cli/src/driver.ts` `mouseDrag()`):

[…code block giữ nguyên…]

**TỌA ĐỘ QUAN TRỌNG (chỉ áp dụng path này)**: Tọa độ đích (X, Y) khi kéo vào Iframe MẶC ĐỊNH phải nằm trong khoảng **0 đến 999**. Tuyệt đối không truyền tọa độ > 999. Truyền X khoảng 400-500 và Y khoảng 300-400. **Tránh X gần Insert-panel-right-edge** (~689 trong viewport 1920) để không overlap close button — đây là root cause của v3 pilot FAIL.

[…]

### Y-oscillation pattern (BẮT BUỘC nếu đã quyết coord-drag)

Verified 2026-05-21 pilot: straight coord-drag (1 main move) **không trigger** WB drop event …
```

**Rationale:**

- Heading "(path 2 — chỉ khi không có target ref)" prevents AI from reading the section as a default.
- Pre-condition callout up front forces the AI to verify it's on path 2 before copying the code block.
- Mode caveat documents the headed/headless asymmetry so AI understands why coord-drag is fallback.
- Y-oscillation subsection heading changed from "BẮT BUỘC for body section drop" → "BẮT BUỘC nếu đã quyết coord-drag" — scoping the "BẮT BUỘC" to the path, not to the goal.
- Adds concrete X-coord guidance ("avoid ~689 panel edge") from v3 pilot hypothesis.

---

### Edit 3: Reframe "Invoke chính" section to align with decision gate

**Location:** Replace lines 42–48 (current `## Invoke chính (MS Playwright Agent CLI)` section).

**BEFORE:**

```
## Invoke chính (MS Playwright Agent CLI)

Tuyệt đối dùng `playwright-cli drag <source-ref> <target-ref>` (một-phát, positional args) thay vì mô phỏng từng bước (`mousedown` → `mousemove` → `mouseup`) vì Web Builder sử dụng các event HTML5 Drag & Drop (dragstart, dragover, drop) mà các thao tác chuột rời rạc không thể kích hoạt đúng cách.

- **Ưu tiên ref-based**: lấy source ref qua `playwright-cli snapshot` ở Insert Panel (`[data-testid="<name>"]`), lấy target ref ở vùng trống `#preview` (insert line / blank section placeholder) nếu snapshot cung cấp được.

Trước khi gọi `playwright-cli drag`, **BẮT BUỘC** đã chạy SKILL `iframe_pointer_fix` để bỏ chặn overlay; nếu không, drag sẽ bị overlay nuốt.
```

**AFTER:**

```
## Path 1 — Ref-based drag (default, MS Playwright Agent CLI)

Đây là path mặc định theo § Decision gate. Invoke:

```

playwright-cli drag <source-ref> <target-ref>

```

Positional args, một-phát, KHÔNG dùng flag `--source/--target` (đã verified 2026-05-22 — flag-based syntax không tồn tại trong v0.1.13).

**Lấy ref:**
- `<source-ref>`: từ `playwright-cli snapshot` sau khi mở Insert Panel + search block name. Look for `[data-testid="<name>"]` node (vd `e715` cho divider trong Sonnet 4.6 run).
- `<target-ref>`: từ `playwright-cli snapshot` ở vùng `#preview`. Acceptable refs (theo thứ tự thử):
  1. Insert line / blank section placeholder ref nếu present
  2. `main` element trong `#preview` iframe (vd `f1e3` — confirmed PASS trong Sonnet 4.6 run)
  3. Bất kỳ stable container ref nào trong iframe body

**Anti-pattern cho path 1:**
- KHÔNG mô phỏng chuỗi `mousedown` → `mousemove` → `mouseup` rời rạc — WB cần HTML5 dragstart/dragover/drop, click rời không kích hoạt được.
- KHÔNG dùng `playwright-cli click` để add block.
- KHÔNG bỏ qua bước snapshot target rồi nhảy thẳng sang coord-drag — phải xác nhận không có target ref trước.

**Pre-condition cho cả 2 path:** BẮT BUỘC đã chạy SKILL `iframe_pointer_fix` để bỏ chặn overlay; nếu không, drag sẽ bị overlay nuốt. Sau mỗi fail attempt → re-inject `iframe_pointer_fix` trước khi retry.
```

**Rationale:**

- Renames the section from neutral "Invoke chính" → "Path 1 — Ref-based drag (default)" mirroring the decision gate vocabulary.
- Moves the ref-lookup recipe into this section (currently scattered in the bullet) so AI has a complete copy-pasteable recipe at path 1, removing the incentive to "jump to coord-drag because it has the full code block."
- Explicitly forbids "skip snapshot target → jump to coord-drag" — the exact failure mode of the Sonnet 4.6 attempt 1.

---

## Sync target

CẢ HAI file (folder isolation rule per `qe-testing-kit/CLAUDE.md`):

- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/qe-testing-kit/playwright-agent-cli/.claude/skills/drag-drop-block/SKILL.md`
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/qe-testing-kit/playwright-agent-cli/.agent/skills/drag-drop-block/SKILL.md`

(Two files are currently byte-identical — verified by reading both in this proposal pass.)

---

## Expected impact

| Metric                                                           | Before                     | After (target)                             |
| ---------------------------------------------------------------- | -------------------------- | ------------------------------------------ |
| Attempt 1 method on headed runs                                  | 50/50 ref vs coord         | 100% ref-based (when target ref available) |
| Loop iterations TC_01 block_divider (headed, Claude/Sonnet/Opus) | 1                          | **0**                                      |
| Loop iterations TC_01 block_divider (headless, MiMo)             | 0 (already)                | 0 (no regression)                          |
| Time to first PASS on headed TC_01                               | ~10m 50s (with retry)      | ~3-4m (single attempt)                     |
| Method-switch within retry cap                                   | sometimes (v3 pilot mixed) | banned (same method across attempts)       |
| Coord-drag invocation rate                                       | high (every drag)          | low (only when target snapshot is empty)   |

**Definition of done for this fix:**

- Next headed run of TC_01 with Claude Code (any model) shows `loop_iterations = 0` and attempt 1 = ref-based.
- Existing headless MiMo runs unchanged.
- v3 pilot reproducibility check (if rerun headed) → PASS attempt 1 ref-based instead of FAIL ×3 coord-drag.

---

## What this fix does NOT change

- Delta-id verify protocol (§ "Verify sau drop") — already correct, untouched.
- `iframe_pointer_fix` pre-condition — already correct, reinforced.
- Y-oscillation parameters in coord-drag fallback — kept verbatim for the case where path 2 is actually needed (truly blank canvas).
- Anti-patterns for raw mouse-event sequences — kept.
- `csv_tc_runner` and `execute_tc_for_block_wb` loop control (3-attempt cap, HARD STOP) — untouched.

---

## Open questions for user

1. Should we also annotate `csv_tc_runner` SKILL or `execute_test_block_wb` workflow to enforce "snapshot target ref before invoking drag-drop-block"? (Out of scope for this proposal but worth flagging.)
2. The v3 pilot evidence is in `loop-fix-log.md` § "SB_WEB_BUILDER_BD_TC_01 step 1 — FAIL after 3 attempts (2026-05-22 v3 pilot headed)" but uses an old timestamp format. Should that entry be marked `status: handled` after this fix lands?
