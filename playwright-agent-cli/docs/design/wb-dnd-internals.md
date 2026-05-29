# WB Drag-Drop Internals — Diagnostic Findings 2026-05-25

**Purpose**: Diagnose tại sao Playwright `dragTo()` không trigger WB drop handler khi kéo block từ Insert Panel (Web Builder, top frame) vào Preview (Storefront, iframe). Input cho fix SKILL `drag-drop-block` + tool-agnostic refactor.

**Verdict (TL;DR)**: WB không dùng HTML5 Drag-and-Drop API. Toàn bộ drag chạy trên **mouse-event pipeline (`mousedown` / `mousemove` / `mouseup`) cross-frame qua `postMessage`**. Playwright `dragTo()` (mặc định dùng HTML5 DnD path: `dragstart` → `dragover` → `drop`) bypass hoàn toàn pipeline này, nên drop handler không bao giờ được gọi và `data-block-id` không bao giờ được commit. Fix bắt buộc: phải mô phỏng mouse stream (`mouse.down` → `mouse.move` nhiều bước → `mouse.up`) đi qua iframe.

---

## 1. WB DnD library/approach

- **Library**: **Custom — fork của `smooth-dnd`** (không phải react-dnd, vue-draggable, sortablejs). Lưu local trong storefront, không phải npm package.
- **Approach**: **Mouse-event-based** (`mousedown` / `mousemove` / `mouseup` + touch tương đương). **Không dùng HTML5 DnD events** (`dragstart` / `dragover` / `drop`) cho phép block-add. `dataTransfer` API hoàn toàn không tham gia.
- **Source file (storefront)**: `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/smooth-dnd/mediator.ts`
- **Source code snippet** (mediator.ts:18-20):

```ts
const grabEvents = ['mousedown', 'touchstart'];
const moveEvents = ['mousemove', 'touchmove'];
const releaseEvents = ['mouseup', 'touchend'];
```

- HTML5 `drag` event chỉ được dùng để **hủy** drag nếu user dùng native browser DnD (mediator.ts:337-339, `onHTMLDrag → deregisterEvent`). Nghĩa là Playwright `dragTo()` khi fire `dragstart` thực tế là **chủ động làm WB hủy state drag**.

---

## 2. Drop handler implementation

- **Element listening drop**: **`window.document`** của iframe Storefront (không phải một element cụ thể).
- **Source file**: `storefront/src/components/builder/smooth-dnd/mediator.ts:53-86`
- **Event subscribed**: `mouseup` / `touchend` (gọi `onMouseUp` → `handleDropElement`). KHÔNG subscribe `drop`.
- **Listener code** (mediator.ts:53-61, 83-87, 1053-1077):

```ts
function addGrabListeners() {
  grabEvents.forEach((e) => {
    window.document.addEventListener(e, onMouseDown as any, { passive: false } as any);
  });
}

function addReleaseListeners() {
  releaseEvents.forEach((e) => {
    window.document.addEventListener(e, onMouseUp, { passive: false });
  });
}

function onMouseUp() {
  removeMoveListeners();
  removeReleaseListeners();
  if (handleScroll) { handleScroll({ reset: true }); }
  if (cursorStyleElement) { removeStyle(cursorStyleElement); cursorStyleElement = null; }
  if (draggableInfo) {
    containerRectableWatcher.stop();
    handleMissedDragFrame();
    dropAnimationStarted = true;
    handleDropElement();   // <-- commits insertQuery + DROP_TEMPLATE postMessage to WB
  }
  ...
}
```

- `handleDropElement` (mediator.ts:269-305) gọi `container.handleDrop(draggableInfo)` — đây là chỗ block thực sự được commit vào tree và `data-block-id` được gán.

---

## 3. DataTransfer expectations

- **Keys checked**: **KHÔNG có**. Không một dòng nào trong `smooth-dnd/` đọc `dataTransfer.types` / `dataTransfer.getData(...)`. Toàn bộ "payload" của drag là một biến module-scoped `grabbedElement: ElementX` + signal `previewState.insertData` (đã được setup từ trước qua postMessage).
- **Mime types expected**: **N/A**.
- **Source dragstart populates với**: **N/A** — dragstart không được fire bởi WB và không có data nào set vào dataTransfer.
- **Drop handler reads với**: **N/A** — drop handler đọc từ DOM (`document.getElementById("insert-from-dashboard")?.firstElementChild`) và signal state, không phải từ dataTransfer.

Bằng chứng (mediator.ts:430-448):

```ts
function onMouseDown(event: MouseEvent & TouchEvent & Dictionary) {
  const e = getPointerEvent(event);
  isDragFromDashboard = !!e.data;                       // <-- "From dashboard" được nhận biết qua custom `.data` property gắn vào MouseEvent
  const target = isDragFromDashboard ? e.data.target : e.target;
  ...
  if (isDragFromDashboard) {
    grabbedElement = document
      .getElementById("insert-from-dashboard")           // <-- nhân bản từ DOM hidden element
      ?.firstElementChild?.cloneNode(true) as ElementX;
  } else {
    grabbedElement = Utils.getParent(target as Element, "." + constants.wrapperClass) as ElementX;
  }
  ...
}
```

→ Điều kiện duy nhất để mediator phân biệt "drag from dashboard" với "sort within preview" là: **MouseEvent có property `.data` non-null**. Đây là property tự bịa, không phải DOM API chuẩn. Playwright `dragTo()` sẽ không tạo property này.

---

## 4. Insert panel drag source

- **Tile element file**: `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/InsertPreview.vue`
- **Drag activation**: **`@mousedown="handleStartDragTemplate"`** — không có attribute `draggable="true"` và không có `@dragstart`. (InsertPreview.vue:61, 104, 158, 172)
- **dragstart populates dataTransfer with**: **N/A**. Thay vào đó, `handleStartDragTemplate` (InsertPreview.vue:475-556) làm 3 việc:
  1. Gọi `setInsertTemplate({ type, data })` trên WB pinia/composable state.
  2. Tạo một ghost element `cloneNode(true)` của tile, append vào `document.body` của **top frame** (WB), animate theo `mousemove` của top frame.
  3. **Không** post message ngay với mouse event — thay vào đó `usePreview.ts:520-537` watcher post `CHANGE_INSERT_STATE` xuống iframe khi `state.insertTemplate` thay đổi.

```ts
const handleStartDragTemplate = async (e: MouseEvent, item: TemplateData) => {
  ...
  setInsertTemplate({ type: elementType, data });               // state → triggers postMessage CHANGE_INSERT_STATE
  ...
  const target = e.currentTarget as HTMLElement;
  const ghost = target.cloneNode(true) as HTMLElement;
  ghost.className = ' w-builder__insert-dragging-item';
  ghost.style.transform = getMatrixTransform(e.clientX, e.clientY);
  document.body.appendChild(ghost);                              // ghost lives in WB top frame
  document.body.style.cursor = 'grabbing';
  ghostEl.value = ghost;
  ...
};
```

- Storefront iframe sau khi nhận `CHANGE_INSERT_STATE` (preview.tsx:241-253) sẽ:
  - Set `previewState.insertingTemplateType` + `previewState.insertData`
  - Render hidden element `#insert-from-dashboard` chứa block placeholder (WebBuilderPreviewSections.tsx:2368-2386)
  - Bắt `mousemove` của riêng iframe và post `SEND_DRAG_POSITION` ngược lên WB (WebBuilderPreviewSections.tsx:1510-1514 + 414-424)

---

## 5. Cross-frame handling

- **Iframe source**: WB load Storefront vào `<iframe id="preview">` (utility wrapper `web-builder/src/utils/iframe.ts`). Iframe nằm trong dashboard host page.
- **Event propagation strategy**: **Hybrid — `window.postMessage` cho state + synthetic MouseEvent dispatch trong iframe**.

  Flow đầy đủ khi user kéo từ Insert Panel:
  1. WB top frame: `@mousedown` trên tile → `setInsertTemplate(...)` → watch trigger → `Iframe.post('preview', { type: CHANGE_INSERT_STATE, data, elementType })` (usePreview.ts:217, 520-537 + utils/iframe.ts:24-28).
  2. Storefront iframe: `MessageEvent` listener (`context/preview.tsx:241`) set `previewState.insertingTemplateType = "block"`, `insertData = blockData`. Triggers render `#insert-from-dashboard` placeholder.
  3. User di chuyển chuột trong **WB top frame** → vẫn nằm trong top frame, KHÔNG có gì tới iframe. Chỉ khi cursor cross vào iframe rectangle, browser native sẽ fire `mouseenter` trên iframe document.
  4. Storefront iframe: `onMouseEnter$` trên `#wb-main` (`WebBuilderPreviewSections.tsx:2210` → `handleMouseEnterWebfront` line 1488-1498) **dispatch synthetic `mousedown` lên document của iframe**:

     ```ts
     const handleMouseEnterWebfront = $((e: Event) => {
     	const isDraggingBlock =
     		previewState.insertingTemplateType.value === ELEMENT_TYPE.BLOCK;
     	if (isDraggingBlock && !isRaisedDragEvent.value) {
     		const event: MouseEvent & { data?: any } = new MouseEvent('mousedown');
     		event.data = e; // <-- KEY: gắn property `data` để mediator nhận ra "from dashboard"
     		document.dispatchEvent(event); // <-- vào pipeline smooth-dnd
     		isRaisedDragEvent.value = true;
     		isDroppedBlockFromDashboard.value = false;
     	}
     });
     ```

     Đây là **điểm vào smooth-dnd** cho drag-from-dashboard. `mediator.onMouseDown` thấy `e.data` truthy → set `isDragFromDashboard = true` → đọc `#insert-from-dashboard` cloneNode → bắt đầu drag.

  5. Mỗi lần chuột move trong iframe → `mousemove` listener (storefront WBPS.tsx:1510-1514) → `sendMousePositionEditor({x, y})` → `Iframe.postParent({ type: SEND_DRAG_POSITION, position })` (utils/website-builder.ts:225) → WB watcher (`usePreview.ts:1161-1164`) cập nhật `state.dragPosition` → InsertPreview.vue:742-759 watcher move ghost element trong top frame.

  6. Khi mouseup, smooth-dnd `onMouseUp` → `handleDropElement` → `container.handleDrop(draggableInfo)` commit block + post `DROP_TEMPLATE { insertQuery, blockData }` ngược lên WB (`utils/website-builder.ts:195`). WB nhận, gọi `setDropTemplate`, addElement vào tree → tree update → re-render iframe với block mới có `data-block-id`.

- **Cross-origin notes**: WB `Iframe.post` dùng `postMessage(data, '*')` (utils/iframe.ts:27) — cho phép cross-origin. Tuy nhiên synthetic MouseEvent dispatch là **bên trong iframe** (step 4), không cross-frame. Quan trọng: pointer-events trên iframe phải enable cho events đi vào (xem skill `iframe_pointer_fix`).

---

## 6. Why Playwright `dragTo()` fails

Dựa trên findings 1-5, root cause analysis:

1. **Playwright `dragTo()` dùng HTML5 DnD code path (`dragstart` → `dragover` → `drop`)**. WB Insert tile chỉ subscribe `@mousedown`, không có `draggable=true` và không subscribe `@dragstart` → tile **không bắt đầu drag pipeline của WB**. `setInsertTemplate` không bao giờ được gọi → `CHANGE_INSERT_STATE` không bao giờ tới iframe → `previewState.insertingTemplateType` vẫn `""` → `#insert-from-dashboard` placeholder không được render trong iframe → mediator `onMouseDown` sẽ tìm `cloneNode` trên element không tồn tại → drag fail từ bước 1.

2. **Ngay cả khi tile fire `mousedown` đúng**, Playwright `dragTo()` chỉ fire 1 lần `mousedown` ở source rồi nhảy tới HTML5 `drop` ở target. Pipeline WB cần **stream `mousemove` liên tục** giữa source và target để: (a) update ghost position, (b) cập nhật `previewState.dragPosition` qua `SEND_DRAG_POSITION`, (c) `handleDragStartConditions` trong mediator yêu cầu mouse di chuyển > `moveThreshold` (1px) trong cùng phiên `mousedown` để chuyển sang state "actually dragging" (mediator.ts:312-322). Không có move stream → `callCallback`/`initiateDrag` không bao giờ chạy.

3. **`onMouseEnter` trên `#wb-main` chỉ fire khi cursor thực sự enter iframe element**. Playwright `dragTo()` không di chuyển con trỏ thật — nó chỉ dispatch DOM events. → `handleMouseEnterWebfront` (synthetic `mousedown` injector) không chạy → mediator never receives "from dashboard" entry signal.

4. **`dataTransfer` toàn bộ irrelevant**. Vì mediator không đọc nó, mọi attempt populate dataTransfer (Playwright internal) cũng vô tác dụng. Drag preview clone (`.wb-dnd-draggable-wrapper.block-drag`) xuất hiện trong target section nhưng KHÔNG có `data-block-id` đúng như evidence của user — vì đây có thể chỉ là sản phẩm phụ của Playwright tự tạo ghost của HTML5 DnD, không phải ghost của smooth-dnd, và `container.handleDrop` không bao giờ chạy.

5. **HTML5 `drag` event làm WB chủ động hủy drag**. Trong mediator.ts:337-339 và 355-358, listener `drag` (HTML5 event) tự động gọi `deregisterEvent` → bất kỳ rò rỉ HTML5 DnD nào trong khi smooth-dnd đang track sẽ làm smooth-dnd **dừng** track.

---

## 7. Recommendations for SKILL fix

### Recommendation 1 (HIGH priority) — Force-fallback Playwright về mouse-event mode

Playwright `locator.dragTo()` chấp nhận option `force: true` + (Chromium devtools protocol path) nhưng vẫn dùng HTML5 trên phần lớn cases. Cách reliable: **không dùng `dragTo()`**, thay bằng manual mouse sequence:

```ts
// SKILL drag-drop-block — refactored mouse-only sequence

const tile = page.getByTestId('divider'); // hoặc role-based locator của tile
const tileBox = await tile.boundingBox();
const target = frame.locator('[data-section-id="..."]');
const targetBox = await target.boundingBox();
const targetIframe = page.frameLocator('#preview');
const iframeElement = await page.locator('#preview').elementHandle();
const iframeBox = await iframeElement.boundingBox();

// 1. Press on tile (top frame coords) — fires @mousedown → setInsertTemplate
await page.mouse.move(
	tileBox.x + tileBox.width / 2,
	tileBox.y + tileBox.height / 2,
);
await page.mouse.down();

// 2. CRITICAL: small jiggle in top frame to pass moveThreshold (>1px)
//    + give WB watcher time to postMessage CHANGE_INSERT_STATE to iframe
await page.mouse.move(tileBox.x + 10, tileBox.y + 10, { steps: 5 });
await page.waitForTimeout(150); // let CHANGE_INSERT_STATE round-trip

// 3. Move into iframe → trigger onMouseEnter → synthetic mousedown w/ .data
//    Coords are page-relative; iframe content's clientX/Y will be calc'd by browser
const targetPageX = iframeBox.x + targetBox.x + targetBox.width / 2;
const targetPageY = iframeBox.y + targetBox.y + targetBox.height / 2;
await page.mouse.move(targetPageX, targetPageY, { steps: 25 }); // multi-step is REQUIRED

// 4. Multiple mousemove inside target to let mediator handleDrag run frames
await page.mouse.move(targetPageX + 5, targetPageY + 5, { steps: 5 });
await page.waitForTimeout(100);

// 5. Drop
await page.mouse.up();

// 6. Wait for DROP_TEMPLATE round-trip + tree re-render committing data-block-id
await targetIframe
	.locator(`[data-block-component="divider"][data-block-id]`)
	.waitFor({ timeout: 5000 });
```

Key callouts cho SKILL:

- **NEVER use `locator.dragTo()`** trong WB context — luôn dùng `page.mouse.down/move/up`.
- **Steps > 1** trong mọi `mouse.move` cross-distance — `steps: 25` cho cross-frame move. Single-step move sẽ bypass `mousemove` event burst mà mediator cần.
- **Wait between cross-frame events**: 100-200ms sau `mouse.down` để CHANGE_INSERT_STATE đến iframe và render `#insert-from-dashboard` placeholder. Không đợi → mediator `onMouseDown` cloneNode null → drag fail im lặng.
- **Asserts on `[data-block-id]`** ngay sau commit là cách duy nhất biết drop đã thực sự success.

### Recommendation 2 (MEDIUM priority) — Pre-check fail-fast conditions

Trước khi drag, SKILL nên verify:

- Iframe `#preview` đã ready: `await frameLocator('#preview').locator('#wb-main').waitFor()`.
- Pointer-events trên iframe overlay không bị block: apply `iframe_pointer_fix` skill trước drag.
- Insert panel có tile target: tile element exists + visible.

Sau drag, verify:

- `[data-block-id]` với component đúng tồn tại trong section đích (proof of commit).
- `#insert-from-dashboard` đã unmount (proof of clean state reset).

### Recommendation 3 (LOW priority) — Add tool-agnostic abstraction

Vì WB DnD là custom + cross-frame phức tạp, SKILL nên expose 1 helper duy nhất:

```ts
await wbDragBlockFromInsertPanel(page, {
  tileSelector,            // top-frame locator for Insert tile
  targetSectionSelector,   // iframe locator for target section
  targetPosition?: 'before' | 'after' | 'inside',
  expectedBlockComponent,  // for post-drop assertion
});
```

Internal sequence khớp Recommendation 1 + 2. Mọi caller (manual TC, CSV runner, smoke test) chỉ gọi helper này.

---

## 8. Files audited

- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/smooth-dnd/mediator.ts` — toàn file (1406 lines) — Mediator state machine, mousedown/mousemove/mouseup handlers, `isDragFromDashboard` detection via `e.data`, `handleDropElement` commit logic.
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/smooth-dnd/` — `container.ts`, `dropHandlers.ts`, `constants.ts`, `types.ts` (listed only — confirmed no HTML5 DnD references via grep).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewSections.tsx` — lines 400-424 (mousemove → SEND_DRAG_POSITION), 1427-1498 (handleMouseup + handleMouseEnterWebfront with synthetic `MouseEvent + .data`), 1500-1539 (visibleTask register), 2200-2390 (`#wb-main` + `#insert-from-dashboard` placeholder render).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/context/preview.tsx` — lines 225-260 (CHANGE_INSERT_STATE / DROP_TEMPLATE message dispatch).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/utils/website-builder.ts` — line 195 (post DROP_TEMPLATE up), 225 (post SEND_DRAG_POSITION up).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/utils/builder-comm.ts` — lines 10-86 (IFRAME_POST_EVENT / IFRAME_LISTEN_EVENT enums).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/InsertPreview.vue` — lines 61, 104, 158, 172 (`@mousedown="handleStartDragTemplate"` — NO `@dragstart`), 475-556 (handleStartDragTemplate: setInsertTemplate + DOM ghost in top frame), 612-623 (handleGhostPosition watch), 625-685 (endInsert → dropTemplateFromDashboard), 740-759 (dragPosition watcher animates ghost in top frame).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/core/usePreview.ts` — lines 217-224 (postMessage helper), 520-537 (CHANGE_INSERT_STATE watcher), 594-601 (dropTemplateFromDashboard), 1161-1169 (SEND_DRAG_POSITION + DROP_TEMPLATE listeners).
- `/Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/utils/iframe.ts` — toàn file 87 lines (postMessage + listen helpers, `'*'` origin).
- Grep verified: **no `dragstart` / `dataTransfer` / `setData` / `getData` references** in either `web-builder/src/` or `storefront/src/components/builder/smooth-dnd/`. Only HTML5 `drag` event mention is a defensive `deregisterEvent` in mediator.ts:337-339 (cancels smooth-dnd on stray native drag).

---

## 9. Confidence level

- **HIGH** — Tất cả critical findings được verify bằng grep + direct file reads. Pipeline cross-frame được trace end-to-end (WB tile → setInsertTemplate → postMessage CHANGE_INSERT_STATE → iframe insertData render → onMouseEnter synthetic mousedown → mediator → onMouseUp → DROP_TEMPLATE postback → tree commit). Root cause Playwright `dragTo()` fail là deterministic (HTML5 path vs mouse path mismatch + threshold + ghost-clone-from-DOM dependency).

  Một số notes giảm độ chắc chắn:
  - **MEDIUM uncertainty** ở cơ chế cuối cùng commit `data-block-id`: chỉ confirm gián tiếp qua `container.handleDrop(draggableInfo)` được gọi trong `handleDropElement` (mediator.ts:294). Logic addElement thực tế nằm trong WB `usePreview.ts` xử lý `DROP_TEMPLATE` message, không inspect chi tiết — nhưng đủ cho fix recommendation.
  - **Untested**: Recommendation 1 sequence chưa chạy thực tế, dựa trên reading code. Cần pilot 1 lần.
