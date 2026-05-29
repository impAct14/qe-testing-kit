---
name: save_spinner_wait
description: Wait for WB header Save cloud-icon to stop spinning before navigating to Storefront verify. Reactive — call after every Save click.
---

# Save Spinner Wait

Web Builder Save (header cloud icon) là async. Sau khi click Save, icon hiển thị trạng thái spinning trong khi WB gọi backend persist. Nếu chuyển sang Storefront preview/verify trước khi spinner xong → SF render bản chưa publish → false negative TC. Skill này gate bước verify SF sau khi spinner idle.

---

## When to invoke

- **Bắt buộc** ngay sau bất kỳ `playwright-cli click <save-button-ref>` nào trên header WB.
- **Trước khi**: mở SF preview (`playwright-cli tab-new $TEST_SF_URL`), đọc CSS computed trên SF, chuyển page trong builder, chuyển viewport Desktop ↔ Mobile (vì WB re-render preview iframe).
- Reactive only — không gọi pre-emptively khi chưa Save (sẽ luôn idle, không có giá trị).

---

## Detection strategy

**Preferred — a11y snapshot poll**:

1. `playwright-cli snapshot` (top frame).
2. Trên save button (role=button, name chứa "Save" / "Saving" / "Saved"), kiểm tra:
   - Nếu accessible name == `"Saving..."` hoặc có attribute `aria-busy="true"` → chưa xong.
   - Nếu accessible name == `"Saved"` / `"Save"` và không có `aria-busy` → done.
3. Re-snapshot mỗi 500ms cho tới khi state == done hoặc timeout.

**Fallback — `playwright-cli eval` query cloud icon class**:

Nếu snapshot không expose trạng thái spinner, dùng eval poll DOM. Selector ứng viên (kiểm tra trên DOM thực tế, không hardcode):

```bash
playwright-cli eval "(() => {
  const btn = document.querySelector('.w-builder__header [data-testid=\"save-button\"], .w-builder__header button[aria-label*=\"Save\"]');
  if (!btn) return 'no-save-button';
  // Saving state markers (try in order):
  if (btn.classList.contains('is-saving')) return 'saving';
  if (btn.querySelector('.spinner, .is-loading, [class*=\"loading\"]')) return 'saving';
  if (btn.getAttribute('aria-busy') === 'true') return 'saving';
  return 'idle';
})()"
```

Poll mỗi 500ms (qua re-invoke eval) cho tới khi trả về `idle` hoặc timeout. Avoid hard sleep — không dùng `sleep 5` giữa các poll; gap 500ms là minimal coordination, không phải fixed wait.

**Anti-pattern**: KHÔNG dùng `sleep 5` rồi assume Save xong — backend latency biến thiên (mạng, payload size); fixed sleep gây false PASS khi network chậm.

---

## Timeout

- Max **10 giây** total. Nếu hết 10s mà spinner vẫn còn → mark step FAIL với reason `"Save did not complete within 10s"` và screenshot `fail_save_timeout_<TC>_<step>`.
- Nếu fallback eval trả về `'no-save-button'` (tức không tìm thấy Save button) → FAIL với reason `"Save button not found in WB header"` (có thể đã navigate khỏi WB, hoặc selector cần update).

---

## Reference

- SKILL `execute_tc_for_block_wb` § 5 "Danh sách các lỗi thường gặp (Common Pitfalls)" → bullet "Loading State" — quy tắc gốc: đợi icon Save (cloud icon) dừng xoay trước khi xem Storefront.
- `qe-testing-kit/docs/RETRO.md` — không có section đặc tả riêng cho Save spinner (chỉ có ghi nhận "Save OK" ở TC status lines 69–71); nếu cần ghi retro mới, thêm dưới `## Issue` với heading đề xuất `### Loading state — Save spinner before SF view`.
- SKILL `csv_tc_runner` — gọi skill này như post-Save gate trước khi SF verify.
