---
name: wb_block_cleanup
description: Explicit delete loop cho standalone (body-level) block-component cùng loại. KHÔNG dùng làm pre-condition tự động — TC isolation principle (CLAUDE.md) yêu cầu delta verify, không cleanup-first. Chỉ invoke khi TC contract yêu cầu Delete rõ ràng hoặc end-of-suite cleanup manual.
---

# WB Block Cleanup

Composable delete step: với input là `<block-name>` (lowercase, ví dụ `divider`), xoá hết các **standalone** instance trong `#preview` iframe. Trả về `{ removed, remainingStandalone, remainingNested, exitReason }` cho caller.

---

## When to invoke

**Default: KHÔNG invoke.** TC isolation principle (CLAUDE.md § Locked decisions) yêu cầu delta verify trên `data-block-id`, không cleanup-first. Pre-condition mặc định = `playwright-cli goto $TEST_BUILDER_URL` để reset (WB không persist unsaved blocks).

Invoke chỉ trong 3 case sau:

- **TC contract yêu cầu Delete action rõ ràng** (vd TC_05 "Test Delete block functionality") — invoke như một step của TC, không phải pre-condition.
- **End-of-suite cleanup** (optional, post-test) nếu cần giữ environment sạch cho session sau.
- **Manual user request** — user gõ "cleanup all dividers" thì invoke.

**KHÔNG invoke trong các case sau** (anti-pattern, vi phạm TC scope):

- ❌ "TC yêu cầu fresh state" → dùng `goto builder URL` thay vì cleanup.
- ❌ "Over-drop recovery" sau drag → verify ONE instance, ignore others (xem `drag-drop-block` § Verify).
- ❌ "Cleanup giữa TC để TC sau chạy được" → reset bằng `goto`.

---

## Inputs

| Input              | Required            | Notes                                                                          |
| ------------------ | ------------------- | ------------------------------------------------------------------------------ |
| `<block-name>`     | yes                 | Lowercase, khớp giá trị `data-block-component`. Ví dụ: `divider`, `slideshow`. |
| `max_iters`        | no, default `10`    | Loop cap — tránh infinite loop nếu QB không bao giờ surface.                   |
| `total_timeout_ms` | no, default `60000` | Total wall-clock cap (60s) — nếu vượt → exit FAIL kèm reason.                  |

---

## Workflow

```
iframe_pointer_fix  (pre-step)
       │
       ▼
recount standalone  ──► count == 0  ──► EXIT SUCCESS
       │
       ▼ (count > 0)
loop_iter = 0; t_start = now()
       │
       ▼
LOOP:
  - target = first standalone block (scroll into view)
  - hover target → wait 1500ms
  - probe top-frame for Delete/Duplicate/Move/Hide button (xem wb_dom_helper "QB surface protocol")
  - if QB button found:
        → click Delete
        → click Save (top-frame `[data-testid=save]`)
        → wait for save_spinner_wait (max 10s)
        → recount standalone
        → if count_after < count_before → "removed" += diff; continue
        → if count_after == count_before → suspect "delete didn't take effect", escalate (see below)
  - if QB button NOT found:
        → escalation (see below)
  - loop_iter += 1
  - if loop_iter >= max_iters → EXIT FAIL reason="max_iters exceeded"
  - if (now - t_start) > total_timeout_ms → EXIT FAIL reason="total_timeout exceeded"
  - if count == 0 → EXIT SUCCESS
       ▼
EXIT
```

## Standalone-only contract (KHÔNG xoá nested template artifacts)

BẮT BUỘC chỉ target standalone blocks. Selector qua helper trong SKILL `wb_dom_helper` "Standalone vs nested block":

```bash
playwright-cli run-code "async page => {
  const iframe = page.frameLocator('#preview');
  const res = await iframe.locator('body').evaluate((body, name) => {
    const all = Array.from(body.querySelectorAll('[data-block-component=\"' + name + '\"]'));
    return all.filter(el => { let p = el.parentElement; while (p && p !== body) { if (p.hasAttribute('data-block-component')) return false; p = p.parentElement; } return true; }).length;
  }, '<block-name>');
  return res;
}"
```

Nếu count_standalone == 0 NHƯNG count_total > 0 → đó là toàn bộ nested artifacts; EXIT SUCCESS với note `"all instances are nested template artifacts, no cleanup needed"`. KHÔNG cố xoá nested — sẽ phá template.

---

## Loop control (HARD limits)

- `max_iters` = 10. Mỗi iter target 1 standalone block. Nếu một block không xoá được sau 1 iter, đến iter sau target block khác (advance, không retry same target).
- `total_timeout_ms` = 60 000. Wall-clock từ lúc bắt đầu loop. Bao gồm cả thời gian Save + spinner.
- Per-iter timeout = 12s (hover 1.5s + probe + click + save + spinner ≤ 10s).
- **No retry-same-target**: nếu target X không có QB → đánh dấu fail-on-X, sang target Y. Cuối loop nếu vẫn còn target X, escalate.

---

## Exit reasons (escalation matrix)

| Reason                 | Khi nào                                                                                                       | Output cho caller                                                                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `success`              | count_standalone == 0 trong cap                                                                               | `{ removed: N, remainingStandalone: 0, remainingNested: M, exitReason: "success" }`                                                                                                                          |
| `all_nested`           | count_standalone == 0 từ đầu, chỉ còn nested                                                                  | `{ removed: 0, remainingStandalone: 0, remainingNested: M, exitReason: "all_nested" }`                                                                                                                       |
| `qb_surface_failure`   | Đã thử hover+1500ms + click fallback cho ALL remaining standalone, không probe ra Delete button cho block nào | `{ removed: N, remainingStandalone: K, remainingNested: M, exitReason: "qb_surface_failure" }` — caller nên SKIP TC với reason "Pre-condition cleanup not possible: QB does not surface for this block type" |
| `delete_no_op`         | QB found + Delete clicked + Save xong, nhưng count không giảm sau ≥ 2 lần                                     | `{ removed: N, remainingStandalone: K, …, exitReason: "delete_no_op" }` — caller SKIP với reason "Delete invoked but DOM unchanged; needs WB FE investigation"                                               |
| `max_iters`            | Loop chạy ≥ `max_iters` mà count > 0                                                                          | caller SKIP với reason "cleanup loop iterations exceeded"                                                                                                                                                    |
| `total_timeout`        | Wall-clock > `total_timeout_ms`                                                                               | caller SKIP với reason "cleanup total timeout exceeded"                                                                                                                                                      |
| `save_spinner_timeout` | `save_spinner_wait` SKILL trả FAIL trong iter                                                                 | caller SKIP với reason "Save did not complete within 10s during cleanup"                                                                                                                                     |

**KHÔNG fabricate workaround** (vd: refresh page, navigate away/back) trong loop — đó là behavior change cần WB FE coordinate. Exit + escalate.

---

## Pilot status (2026-05-21)

- **Standalone-vs-nested helper** — verified mechanics OK (`page.frameLocator('#preview').locator('body').evaluate(...)` chạy được).
- **QB surface protocol** — verified runtime 2026-05-21 (`reports/verify_skill_fix_20260521_090338.toml` CP4 PASS). 2 coord finding QUAN TRỌNG khi impl Delete flow:
  - **QB hover coord**: phải dùng `abs_coords = iframeOffset + iframeInternalRect`, KHÔNG phải iframeInternalRect alone. CP2 fail vì sai coord, CP4 PASS vì correct.
  - **"Delete block" button click target**: SKILL document `(16, 1032)` = bounding rect top-left → click không trúng. Phải target **center `(83, 1048)`** mới ăn.
- **Loop cap mechanics** — spec đầy đủ, chưa exercise end-to-end (TC isolation pattern hiện không invoke cleanup làm pre-condition).

---

## References

- SKILL `iframe_pointer_fix` — pre-step
- SKILL `wb_dom_helper` § "Standalone vs nested block" + § "QB surface protocol"
- SKILL `drag-drop-block` § "Verify sau drop" (count-delta protocol gọi cleanup khi over-drop)
- SKILL `save_spinner_wait` — gate after Delete + Save
- SKILL `execute_tc_for_block_wb` § "Cleanup (Dọn dẹp môi trường)" — caller spec
- SKILL `csv_tc_runner` § Pre-condition — invoke point
