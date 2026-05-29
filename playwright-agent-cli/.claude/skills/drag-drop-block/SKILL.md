---
name: drag-drop-block
description: Kéo block từ Web Builder Insert Panel vào preview iframe bằng Playwright mouse sequence, không dùng HTML5 drag/drop.
---

# drag-drop-block — Web Builder drag-add workflow

## Scope

Dùng skill này cho mọi step cần add block từ Insert Panel vào Web Builder preview iframe trong `playwright-agent-cli`.

Runtime chỉ dùng Playwright public API qua `playwright-cli run-code`: locator, frameLocator, mouse, DOM state check. Không gọi internal app API, không dispatch internal postMessage payload.

## Required preconditions

1. Đã mở Web Builder đúng URL.
2. Đã inject `iframe_pointer_fix` trước khi tương tác với `#preview`.
3. Viewport đã set 1920×1080 theo `CLAUDE.md`.
4. Auth state valid, không còn login form.
5. TC baseline snapshot đã capture danh sách `[data-block-id]` trước drag để verify delta sau drag.

## Hard bans

- Không dùng `playwright-cli drag <src> <target>`.
- Không dùng `page.locator(...).dragTo(...)`.
- Không dùng HTML5 events: `dragstart`, `dragover`, `drop`, `dataTransfer`.
- Không dispatch `DROP_TEMPLATE` hoặc payload nội bộ bằng `window.postMessage`.
- Không dùng coord-drag random, không mousedown ở góc tile.
- Không cleanup block trước test; verify bằng delta `data-block-id`.

## Decision gate

| Case                                               | Path                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------------- |
| Preview iframe có ít nhất 1 section/body drop area | Path 1 — full mouse sequence cross-frame                                |
| Canvas thật sự blank, không có section nào         | Path 2 — coord fallback, chỉ dùng sau khi Path 1 không có target hợp lệ |

Default luôn là Path 1.

## Path 1 — full mouse sequence cross-frame

### Step 0 — Check ready state and cleanup stuck drag state

```bash
playwright-cli run-code "async page => {
  await page.locator('#preview').waitFor({ timeout: 10000 });
  const hasLoginForm = await page.locator('input[type=password]').count();
  if (hasLoginForm) throw new Error('Auth invalid: login form visible');

  const stuck = await page.evaluate(() =>
    !!document.querySelector('.w-builder__insert-basic-preview--inserting')
  );
  if (stuck) {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    return { status: 'reloaded-stuck-inserting' };
  }
  return { status: 'ready' };
}"
```

Nếu page reload ở bước này, re-run `iframe_pointer_fix` trước khi tiếp tục.

### Step 1 — Open Insert Panel, search block, scroll tile into viewport

```bash
playwright-cli click "[data-testid='insert']"
```

Sau đó search block theo TC, rồi resolve tile:

```bash
playwright-cli run-code "async page => {
  const tile = page.getByTestId('<block-name>').first();
  await tile.scrollIntoViewIfNeeded();
  const box = await tile.boundingBox();
  if (!box) throw new Error('Insert tile bounding box not found');
  if (box.y < 0 || box.y > 1080) throw new Error('Insert tile still outside viewport');
  return { tileBox: box };
}"
```

`<block-name>` là test id của tile trong Insert Panel, ví dụ `divider`, `button`, `paragraph` nếu snapshot xác nhận đúng.

### Step 2 — Mousedown tile center and verify ghost

```bash
playwright-cli run-code "async page => {
  const tile = page.getByTestId('<block-name>').first();
  const box = await tile.boundingBox();
  if (!box) throw new Error('Insert tile bounding box not found');

  const sx = box.x + box.width / 2;
  const sy = box.y + box.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.waitForTimeout(500);

  const hasGhost = await page.evaluate(() =>
    !!document.querySelector('.w-builder__insert-dragging-item')
  );
  if (!hasGhost) {
    await page.mouse.up();
    throw new Error('Drag ghost not rendered after mousedown');
  }

  return { sx, sy, hasGhost };
}"
```

Nếu `hasGhost=false`, không đổi sang drag method khác. Reload page, re-inject `iframe_pointer_fix`, rồi retry từ Step 0.

### Step 3 — Move cursor into preview iframe with many steps

```bash
playwright-cli run-code "async page => {
  const iframeEl = await page.locator('#preview').elementHandle();
  const iframeBox = await iframeEl.boundingBox();
  if (!iframeBox) throw new Error('#preview iframe bounding box not found');

  const tile = page.getByTestId('<block-name>').first();
  const srcBox = await tile.boundingBox();
  if (!srcBox) throw new Error('Insert tile bounding box not found during move');

  const sx = srcBox.x + srcBox.width / 2;
  const sy = srcBox.y + srcBox.height / 2;

  const targetX = iframeBox.x + iframeBox.width / 2;
  const targetY = iframeBox.y + iframeBox.height / 2;

  await page.mouse.move(sx + 5, sy + 5, { steps: 5 });
  await page.waitForTimeout(300);
  await page.mouse.move(targetX, targetY, { steps: 30 });
  await page.waitForTimeout(200);
  await page.mouse.move(targetX + 20, targetY + 20, { steps: 10 });
  await page.mouse.move(targetX, targetY, { steps: 10 });
  await page.waitForTimeout(200);

  return { targetX, targetY };
}"
```

Nếu TC cần drop vào section cụ thể, target phải nằm trong bounding box của section đó trong iframe, nhưng vẫn dùng cùng mouse sequence và `steps` cao.

### Step 4 — Mouseup and wait for commit

```bash
playwright-cli run-code "async page => {
  await page.mouse.up();
  await page.waitForTimeout(3000);
  return { status: 'mouseup-done' };
}"
```

Không dispatch postMessage thủ công sau mouseup. Web Builder phải tự commit block khi mouse sequence hợp lệ.

## Verify after drag — delta-id protocol

Sau drag, capture snapshot mới trong `#preview` iframe và diff với baseline trước drag.

Expected pass condition:

```text
newStandalone.length === 1
newStandalone[0].component === '<expected-component>'
```

Rules:

- `newStandalone.length === 1` → PASS, dùng `[data-block-id="<new-id>"]` cho các verify tiếp theo.
- `newStandalone.length === 0` và không có block mới → retry cùng Path 1 sau khi re-inject `iframe_pointer_fix`, tối đa theo loop cap.
- Block mới landed inside container/template → FAIL current TC step; không cleanup tự động.
- Nhiều hơn 1 block mới → verify instance đầu tiên, log over-drop trong action-log; không cleanup tự động.

Không dùng absolute count theo `data-block-component` vì page có thể có nested template blocks cùng component.

## Path 2 — blank canvas fallback only

Chỉ dùng nếu iframe không có section/body drop area hợp lệ. Nếu có section, không dùng Path 2.

```bash
playwright-cli run-code "async page => {
  const src = { x: <srcX>, y: <srcY> };
  const dst = { x: <dstX>, y: <dstY> };
  await page.mouse.move(src.x, src.y);
  await page.mouse.down();
  await page.mouse.move(src.x + 5, src.y + 5, { steps: 5 });
  await page.mouse.move(dst.x, dst.y, { steps: 30 });
  for (let i = 0; i < 6; i++) {
    await page.mouse.move(dst.x, dst.y + (i % 2 ? 80 : -80), { steps: 8 });
  }
  await page.mouse.move(dst.x + 1, dst.y + 1, { steps: 5 });
  await page.mouse.up();
}"
```

Path 2 là fallback experimental. Nếu fail, hard stop và route retro; không invent thêm drag strategy trong cùng run.

## Failure handling

Max 3 attempts per step. Sau attempt 3 fail:

1. Log loop-fix event vào per-run action-log.
2. Classify Pattern A/B/C theo `csv_tc_runner`.
3. Stop current step; không tiếp tục inspect DOM/source để tự nghĩ drag method mới.

Diagnostic evidence nên capture:

```bash
playwright-cli run-code "async page => {
  return await page.evaluate(() => ({
    hasGhost: !!document.querySelector('.w-builder__insert-dragging-item'),
    hasInsertingClass: !!document.querySelector('.w-builder__insert-basic-preview--inserting'),
    title: document.title
  }));
}"
```

Use diagnostic output for action-log only; do not use it to bypass the public mouse workflow.

## Caller guidance

When `csv_tc_runner` or `execute_tc_for_block_wb` reaches a drag-add step:

1. Read this SKILL before acting.
2. Execute Path 1 unless decision gate says blank canvas.
3. Verify with delta-id protocol.
4. Continue TC using the new block's `data-block-id`.
