# Block Identification Mechanism — for delta verify pattern

Verified: 2026-05-21 (source code scan only, không runtime verify)
Source: `web-builder/src` (Vue), `storefront/src/components/builder` (Qwik)

## Attribute name

Storefront preview iframe expose DOM attributes theo `element.type` — cùng ID namespace (`createRandomId`) nhưng KHÁC attribute name:

| Element type | DOM attribute | Source file |
|---|---|---|
| Section (top-level) | `data-section-id={config.id}` | `storefront/src/components/builder/components/WebBuilderRenderSection.tsx:103`, `Sections.tsx:25`, `WebBuilderPreviewSection.tsx:478` |
| Row | `data-row-id={config.id}` | `storefront/src/components/builder/components/WebBuilderRenderSection.tsx:132` |
| Column | `data-column-id={...}` (referenced trong query selector, emit point chưa xác định trong scan này — xem "Edge cases") | selector ref: `storefront/src/components/builder/components/WebBuilderNameIndicator.tsx:205` |
| Block container (isContainer) | `data-block-id={block.id}` trên `DragContainer` | `storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:451` |
| Block leaf (non-container) | `data-block-id={block.id}` trên `<section class="block block-wrapper">` | `storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:547` |
| Block (via RenderSection path) | `data-block-id={config.id}` + `data-section-id={sectionId}` (cả 2 trên cùng div) | `storefront/src/components/builder/components/WebBuilderRenderSection.tsx:307-309` |
| Group block | `data-group-id={block.id}` chỉ set khi `block.type === "group"` (bổ sung cho `data-block-id`) | `WebBuilderPreviewBlock.tsx:549` |
| (Bonus) Component name | `data-block-component={block.component}` (vd "divider", "container", "featured_products", "repeated") | `WebBuilderPreviewBlock.tsx:402, 452, 548` |

WB canvas (Vue side): KHÔNG render canvas riêng — Web Builder load Storefront qua iframe và toàn bộ preview chính là Storefront. Attribute giống nhau.

WB layer panel: render component `LayerItemAction.vue` + `LayersList.vue` (Vue side, không có iframe), KHÔNG expose `data-block-id` ở DOM (chỉ có class `w-builder__drag-handle` và state internal qua props). Không dùng được làm verify selector.

## ID format

- Generator: `createRandomId(size = 6)` tại [web-builder/src/utils/string.ts:3-22](web-builder/src/utils/string.ts#L3-L22)
- Implementation: `crypto.getRandomValues(new Uint8Array(6))` → mỗi byte map sang charset `0-9a-zA-Z_-` (mini-nanoid kiểu custom)
- Độ dài cố định: **6 ký tự**
- Regex match: `/^[0-9a-zA-Z_-]{6}$/`
- Ví dụ ID hợp lệ: `aB3xK_`, `abcdef`, `7Hk-9p`, `Xy12_-`
- KHÔNG phải UUID v4, KHÔNG dùng `nanoid` package, KHÔNG incremental int
- Cùng namespace cho mọi loại element (section/row/column/block/group) — type phân biệt qua `element.type` trong data + attribute name khác nhau trong DOM

## ID generation timing

- **Client-side, ngay tại thời điểm thêm element** — KHÔNG đợi backend response
- 3 entry point chính trong WB ([web-builder/src/utils/builder.ts](web-builder/src/utils/builder.ts)):
  1. `sanitizeLayerIds(element)` (line 129): regenerate ID cho element + đệ quy toàn bộ children — gọi khi clone/duplicate/insert từ template
  2. `getDefaultColumn(...)` (line 217): tạo column mới với `id: createRandomId()`
  3. `getDefaultRow(...)` (line 234): tạo row mới với `id: createRandomId()`
- Khi user kéo 1 block/section từ Insert panel vào canvas: WB clone schema → `sanitizeLayerIds(cloneDeep(...))` → ID mới được gán cho cả element gốc và mọi child trước khi insert vào page tree
- Flow drop từ iframe:
  1. SF iframe send `INSERT_ELEMENT` event qua postMessage ([storefront/src/utils/website-builder.ts:198-206](storefront/src/utils/website-builder.ts#L198))
  2. WB nhận tại [usePreview.ts:1109](web-builder/src/core/usePreview.ts#L1109), set `insertQuery` và mở tab Insert
  3. User chọn variant trong Insert panel → `dropTemplate` hoặc `applyDragActions` → useSettings.ts `addElement` → `sanitizeLayerIds(cloneDeep(items[...]))` (xem [useSettings.ts:1389, 1634-1638](web-builder/src/core/useSettings.ts#L1389)) sinh ID cuối cùng
- Backend chỉ nhận và persist khi user click Save — ID không thay đổi từ thời điểm drop tới khi save

KHÔNG có concept "draft block" / "saved block" tách bạch: từ lúc drop xong là block có ID stable và xuất hiện trong DOM. State chỉ phân biệt qua "modified" flag ở level page/site, không ở level block.

## Standalone vs Nested distinction

Block là **standalone** khi parent `[data-block-id]` gần nhất KHÔNG tồn tại trong cùng section (tức block sit trực tiếp trong `<section data-section-id>` hoặc trong column/row của section đó).

Block là **nested** khi block nằm trong 1 block khác có `data-block-component` thuộc nhóm container/template (vd `container`, `repeated`, `featured_products`, `product_list`, v.v.).

### Detection selector cho delta verify

```javascript
// Lấy snapshot mọi block đang render trong iframe preview, kèm parentInfo
Array.from(
  document.querySelector('#preview').contentDocument
    .querySelectorAll('[data-block-id]')
).map(el => {
  // closest('[data-block-id]') match chính nó → cần lùi 1 cấp
  const parentBlockEl = el.parentElement?.closest('[data-block-id]');
  return {
    id: el.dataset.blockId,
    component: el.dataset.blockComponent,
    parentBlockId: parentBlockEl?.dataset.blockId ?? null,
    parentComponent: parentBlockEl?.dataset.blockComponent ?? null,
    sectionId: el.closest('[data-section-id]')?.dataset.sectionId ?? null,
    // Standalone = không có parent block trong section
    isStandalone: parentBlockEl === null,
  };
});
```

### Selector pattern recommend

```css
/* Standalone divider — không có block ancestor cùng iframe */
[data-block-component="divider"]:not([data-block-id] [data-block-id][data-block-component="divider"])

/* Hoặc trong JS, dùng filter sau khi querySelectorAll:
   els.filter(el => !el.parentElement.closest('[data-block-id]'))
*/

/* Divider nested trong template featured-products */
[data-block-component="featured_products"] [data-block-id][data-block-component="divider"]
```

## Edge cases

- **Nested template block inside `featured-products`**: khi user drop template `featured-products`, WB call `sanitizeLayerIds` đệ quy → MỌI child (product card, divider, image, button bên trong) đều có ID 6-char mới. ID của nested divider KHÔNG trùng standalone divider ID — namespace flat nhưng ID đủ random để không va chạm thực tế. Pattern parent: `data-block-component="featured_products"` hoặc `data-block-component="product_list"`.
- **Section-level block** (vd 1 section "Heading" mà người dùng kéo từ Insert Section): đây là `<section data-section-id>` — KHÔNG có `data-block-id` ở level section. Section chứa các block bên trong.
- **Page-level**: trong [Sections.tsx:15-31](storefront/src/components/builder/components/Sections.tsx#L15), page render qua `<div id={id} class="content">` → không có `data-*-id` ở level page. Page section đặc biệt (loại `pageSection`) render thành `<section data-section-id={section._id || section.id}>` chứa `<Slot/>`.
- **Group block**: ngoài `data-block-id` còn có `data-group-id` (cùng giá trị) — chỉ set khi `block.type === "group"`. Có thể filter group bằng `[data-group-id]`.
- **Column ID**: selector reference trong `WebBuilderNameIndicator.tsx:205` dùng `[data-column-id="..."]` nhưng emit point chưa xác định trong file đã scan (`WebBuilderRenderSection.tsx` chỉ có row, không có column attr). Có thể được set bởi `column` case ở [WebBuilderRenderSection.tsx](storefront/src/components/builder/components/WebBuilderRenderSection.tsx) sau line 144 (chưa scan đầy đủ) — cần verify khi thực sự render layout có column. **Khuyến nghị**: cho TC divider, KHÔNG dựa vào column-id; dùng section-id + block-id là đủ.
- **`_id` vs `id`**: trong `Sections.tsx:25` xuất hiện fallback `section._id || section.id`. Một số section legacy có thể có `_id` (mongo-style) thay vì `id`. Builder mới luôn dùng `id` (6-char). Nếu test trên data legacy, cần handle cả 2.

## Recommendation cho SKILL delta verify

1. **Trước drag-add (baseline snapshot)**: capture mọi `[data-block-id]` trong iframe preview kèm `id`, `component`, `parentBlockId`, `sectionId` (script ở mục "Detection selector"). Lưu vào biến `baseline`.
2. **Drag-add divider**: thực hiện drag normally như TC.
3. **Sau drag-add (post snapshot)**: re-run snapshot script. Lưu vào `after`.
4. **Diff**: `newBlocks = after.filter(b => !baseline.find(x => x.id === b.id))` → tập block mới.
5. **Filter standalone**: chỉ giữ `newBlocks.filter(b => b.parentBlockId === null && b.component === 'divider')`.
   - Nếu drop đúng spec (standalone giữa các section): tập filter có đúng 1 entry → verify settings của entry đó.
   - Nếu tập filter > 1 entry: cảnh báo "drag dropped multiple dividers, possible iframe re-render race"; verify cái có `sectionId` match expected drop zone.
   - Nếu tập filter = 0 nhưng `newBlocks.length > 0`: drop bị nhận vào nested template (RETRO #7) → fail TC với message "drop landed inside container `<parentComponent>` thay vì standalone".
6. **Verify settings**: dùng `[data-block-id="${newId}"]` làm scope root cho mọi `frame-eval` / `frame-locator` cho settings panel verification (tránh RETRO #3 nth selector collision).
7. **KHÔNG cleanup**: tôn trọng TC scope — pilot trước fail vì cleanup nhầm 2 nested template dividers.

### Workaround cho iframe cross-origin (RETRO #5)

Snapshot script ở mục 1 chỉ chạy được nếu iframe same-origin. Nếu cross-origin (store-1.mixc.co), thay bằng:
```
playwright-cli frame-eval --frame preview --script "<above script>"
```
(verb `frame-eval` đang là TODO trong RETRO #5 — nếu chưa có thì dùng `frame-snapshot` aria-snapshot + parse YAML cache, nhưng kém deterministic hơn).
