---
name: iframe_pointer_fix
description: Inject pointer-events fix script to unblock interactions with WB Iframe `#preview`. Use before any click/drag inside the preview iframe.
---

# Iframe Pointer Fix (WB `#preview`)

Web Builder phủ một lớp `div` overlay vô hình lên trên iframe `#preview` để bắt event drag/drop. Khi không xử lý, các verb `playwright-cli click | drag | hover` sẽ trúng overlay thay vì element trong iframe. Skill này inject một đoạn JS để mở khoá pointer-events trước khi tương tác.

---

## When to invoke

- **Mỗi lần trước** khi tương tác lần đầu với phần tử bên trong `#preview` (sau khi vào Web Builder, sau khi load lại trang).
- **Re-inject** ngay khi một interaction (click / drag / hover) trong canvas thất bại với dấu hiệu "click trúng overlay" — ví dụ verify DOM sau click không thay đổi, hoặc snapshot báo overlay vẫn còn `pointer-events: auto`.
- **Re-inject** sau bất kỳ WB re-render lifecycle event nào: thay đổi route, save xong, đổi viewport (Desktop ↔ Mobile), hoặc chuyển page trong builder.
- Các SKILL khác (`drag-drop-block`, `execute_tc_for_block_wb`, `wb_dom_helper`) PHẢI gọi skill này như pre-step.

---

## The fix script

Đoạn JavaScript dưới đây là bản chính thức — copy nguyên văn từ `execute_tc_for_block_wb`:

```javascript
(() => {
	const iframe = document.querySelector('#preview');
	if (iframe) {
		iframe.style.pointerEvents = 'auto';
		const previewContainer = document.querySelector('.w-builder__preview');
		if (previewContainer) {
			previewContainer.querySelectorAll('div').forEach((el) => {
				const isAside = el.closest('aside') || el.tagName === 'ASIDE';
				if (
					!isAside &&
					el.id !== 'preview' &&
					!el.classList.contains('w-builder__preview-desktop')
				) {
					el.style.pointerEvents = 'none';
				}
			});
		}
		try {
			const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
			if (iframeDoc) {
				iframeDoc.querySelectorAll('div').forEach((el) => {
					el.style.pointerEvents = 'auto';
				});
			}
		} catch (e) {
			console.error('Iframe access error:', e);
		}
	}
})();
```

---

## How to invoke (BẮT BUỘC inline, KHÔNG dùng file)

Dùng `playwright-cli run-code` với inline JS — script wrap trong `async page => { await page.evaluate(...) }`:

```bash
playwright-cli run-code "async page => {
  await page.evaluate(() => {
    const iframe = document.querySelector('#preview');
    if (iframe) {
      iframe.style.pointerEvents = 'auto';
      const previewContainer = document.querySelector('.w-builder__preview');
      if (previewContainer) {
        previewContainer.querySelectorAll('div').forEach((el) => {
          const isAside = el.closest('aside') || el.tagName === 'ASIDE';
          if (!isAside && el.id !== 'preview' && !el.classList.contains('w-builder__preview-desktop')) {
            el.style.pointerEvents = 'none';
          }
        });
      }
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        if (iframeDoc) {
          iframeDoc.querySelectorAll('div').forEach((el) => {
            el.style.pointerEvents = 'auto';
          });
        }
      } catch (e) {
        console.error('Iframe access error:', e);
      }
    }
    return { fixed: !!iframe, pointerEvents: iframe?.style?.pointerEvents };
  });
}"
```

- KHÔNG dùng `run-code` với `frameLocator` cho script này — script PHẢI chạy ở top frame để truy cập cả `.w-builder__preview` ngoài iframe và `iframe.contentDocument` bên trong (xem RETRO §5 về same-origin requirement cho `iframe.contentDocument`).
- Script self-IIFE wrapped trong `page.evaluate`, idempotent — chạy lại nhiều lần an toàn.
- Dùng single-quote (`'...'`) cho string literal bên trong để tránh phải escape double-quote khi bọc toàn bộ trong `"..."` của shell.

### KHÔNG dùng `--filename` flag

**Lý do**: file path resolution không ổn định khi CWD khác. AI từng gặp lỗi:

- `Error: ENOENT '/Users/.../qe-testing-kit/.agent/skills/iframe_pointer_fix/fix.js'`
- Try `../.agent/...` → resolve sai
- Try `qe-testing-kit/.agent/...` → resolve sai (CWD đã là `qe-testing-kit/playwright-agent-cli`)

Inline approach KHÔNG phụ thuộc CWD → luôn work. File `fix.js` đã được remove khỏi SKILL folder (2026-05-24) — single source of truth là đoạn JavaScript trong section "The fix script" và "How to invoke" ở trên.

---

## Verification

Sau khi inject:

1. Chạy lại `playwright-cli snapshot` (top frame) — `#preview` xuất hiện như landmark, không có overlay block phủ phía trên.
2. Thử quick verify pointer-events đã bật:
   ```bash
   playwright-cli eval "() => document.querySelector('#preview').style.pointerEvents"
   # Expected: "auto"
   ```
3. Thử một click test (ví dụ click vào một element block đã biết tồn tại trong iframe) — không bị overlay nuốt.

Nếu verification fail, có thể overlay đã re-render lại (xem Common failure modes).

---

## Common failure modes

- **Re-render của iframe**: Sau mỗi property change / Save / route change trong WB, iframe có thể bị unmount-remount. Overlay sẽ được dựng lại với `pointer-events: auto` mặc định. → Phải re-inject script.
- **Aside elements wrongly disabled**: Nếu UI sidebar/aside cũng bị `pointer-events: none` sau khi inject, kiểm tra script — đoạn `isAside` check phải đúng. Hiện script đã loại trừ `aside`/`ASIDE`, không touch sidebar.
- **Cross-origin iframe block**: Nếu `#preview` chạy origin khác top frame, `iframe.contentDocument` sẽ throw — block `try/catch` đã handle, nhưng các div bên trong iframe sẽ KHÔNG được bật pointer-events. Trong trường hợp này, cần load WB và preview cùng origin (test env) trước khi chạy automation.
- **Script chạy quá sớm**: Nếu inject trước khi `#preview` mount, `document.querySelector("#preview")` sẽ null → script no-op. Wait cho WB load xong (Layer panel + Preview hiển thị) rồi mới inject.

---

## Reference

- SKILL `execute_tc_for_block_wb` — workflow chính sử dụng fix này
- SKILL `drag-drop-block` — yêu cầu fix trước khi drag
- SKILL `wb_dom_helper` — mode 1 & 2 đều cần fix trước khi inspect / heal trên canvas
