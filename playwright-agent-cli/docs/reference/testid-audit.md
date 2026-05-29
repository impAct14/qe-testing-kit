# Testid Audit — 2026-05-21

## Need review

- data-testid convention naming

## Verified-needed (PASS-run evidence, retro 20260525T081105 + 20260525T172737)

These existing P0 entries are confirmed blocking automation maintainability — PASS runs accessed them via fragile snapshot refs / textContent traversal. No priority change (already P0), annotate as **verified-needed** to FE team:

- `widgets/Length.vue` → `length-number-input` — Width/Height/Radius spinbutton (evidence: 20260525T074840 Step 8.1/8.2/8.5, refs e1126/e1152/e1218)
- `widgets/Spacing.vue` → `spacing-display-input` — Padding/Margin textbox (evidence: Step 8.7/8.8, refs e1267/e1289)
- `widgets/Slider.vue` → `widget-stepper-input` — Opacity spinbutton (evidence: Step 8.4, ref e1191)
- `widgets/Shadow.vue` → `shadow-dropdown-toggle` — Shadow type button (evidence: Step 8.6, ref e1240)
- `widgets/Color.vue` / `ColorPicker.vue` → `color-chip-trigger` / `color-swatch-button` — Background swatch (evidence: Step 8.3, `aside [style*="background"] div.color` CSS class) — **re-affirmed retro 20260525T172737** (block_divider_TC_02_2 again accessed via `.w-builder__chip--color` T6 CSS class)
- `widgets/SegmentedItem.vue` → `segmented-option-button` — Align option (evidence: Step 8.9, `textContent === 'Align' → parentElement` T-fragile traversal — HIGHEST automation pain)

## Deployed / verified (already shipped — no FE action needed)

These testids are **present in production** as of the noted retro date — annotated for tracking only:

- `components/ColorPicker.vue:17` → `color-custom-toggle` — Custom-color mode toggle in BG picker. **DEPLOYED**, verified retro 20260525T172737 (block_divider_TC_02_2 Step 3 used T4 selector `[data-testid="color-custom-toggle"]` directly).

## Candidates (investigate before submitting to FE)

- `widgets/Align.vue` (or label wrapper of SegmentedItem group) — suggested `data-testid="align-widget"` on label container. Justification: current selector path uses textContent traversal which breaks on i18n + label rename.

## Summary

- web-builder: 98 element thiếu testid (P0=90, P1=8, P2=0, P3=0)
- storefront: 47 element thiếu testid (P0=0, P1=0, P2=12, P3=35)
- Estimate workload: web-builder ~1.6h, storefront ~0.8h
- Tổng: 145 element (dưới ngưỡng dừng 500). 3 entry cần human review.

## P0 — Widget controls (Web Builder)

- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/SegmentedItem.vue:23 | div.widget-size\_\_thickness-item | suggested_testid: segmented-option-button | reason: @click handler trên option item — base component dùng cho align/size/shape
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Shadow.vue:14 | sb-button type="select" | suggested_testid: shadow-dropdown-toggle | reason: Popover trigger — RETRO #2 nhắc shadow popover element chỉ load sau khi click
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Shadow.vue:51 | sb-tooltip @click.native | suggested_testid: shadow-type-option | reason: Shadow type selector — cần phân biệt none/light/medium/heavy
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Shadow.vue:78 | div.widget-size\_\_thickness-item | suggested_testid: shadow-size-button | reason: Shadow size selector, hiện đang bị block test do nth-child rỗng khi popover chưa mount
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Color.vue:12 | div.sb-pointer @click | suggested_testid: color-chip-trigger | reason: Color swatch click mở picker — root cause RETRO #3 nth overlay
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/ColorPicker.vue:11 | Chip @click | suggested_testid: color-swatch-button | reason: Preset color chip — RETRO #2 noted 8 swatches indistinguishable
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/ColorPicker.vue:17 | Chip type="rainbow" @click | suggested_testid: color-custom-toggle | reason: Custom color mode toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/ColorPicker.vue:19 | Chip type="none" @click | suggested_testid: color-none-button | reason: Transparent/None swatch — RETRO #4 silent clear bug
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue:25 | Chip @click | suggested_testid: color-palette-swatch | reason: Palette swatch loop (v-for)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue:29 | SbSketch | suggested_testid: color-sketch-picker | reason: Inline color picker — nguồn input[type=number] gây RETRO #3 collision
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue:30 | SbInput | suggested_testid: color-hex-input | reason: Hex code input — primary verify target trong TC divider background
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue:34 | sb-button @click | suggested_testid: color-save-library-btn | reason: Save to library action
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue:78 | div @click | suggested_testid: color-library-preset | reason: Library preset color row, v-for
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Border.vue:14 | sb-button type="select" | suggested_testid: border-dropdown-toggle | reason: Border settings popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Border.vue:56 | sb-button @click.native | suggested_testid: border-thickness-button | reason: Border thickness selector items
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Length.vue:3 | sb-input | suggested_testid: length-number-input | reason: Numeric length input — used in Width/Height/Radius
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Length.vue:12 | sb-select | suggested_testid: length-unit-select | reason: Unit dropdown (px/%/rem)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Spacing.vue:13 | sb-input | suggested_testid: spacing-display-input | reason: Spacing numeric input (Padding/Margin)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Spacing.vue:36 | Slider | suggested_testid: spacing-slider | reason: Spacing position slider
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Size.vue:23 | div.widget-size\_\_thickness-item @click | suggested_testid: size-thickness-button | reason: Size preset option (auto/small/medium/large)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Size.vue:31 | Slider | suggested_testid: size-custom-slider | reason: Custom size slider
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Position.vue:3 | sb-select | suggested_testid: position-select | reason: Position mode dropdown
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/PositionSelect.vue:3 | PositionSelect | suggested_testid: position-grid-select | reason: 9-cell position grid picker
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Slider.vue:8 | SbSlider | suggested_testid: widget-slider-input | reason: Generic slider range — fallback selector của opacity/spacing
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Slider.vue:19 | sb-stepper | suggested_testid: widget-stepper-input | reason: Numeric stepper bên cạnh slider — RETRO #3 collision risk
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Switch.vue:9 | SbSwitch @change | suggested_testid: toggle-switch | reason: Boolean toggle widget (Auto/Manual...)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Radio.vue:3 | SbRadio @change | suggested_testid: radio-button-option | reason: Radio group option
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Checkbox.vue:3 | sb-checkbox @change | suggested_testid: checkbox-toggle | reason: Checkbox widget
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:3 | SbButtonGroup | suggested_testid: button-type-group | reason: Button variant selector (filled/outline/text)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:7 | SbSelect | suggested_testid: button-font-select | reason: Button font dropdown
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:18 | Color | suggested_testid: button-text-color | reason: Button text color picker
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:27 | Select | suggested_testid: button-shape-select | reason: Button shape (rounded/square/pill)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:39 | SbSelect | suggested_testid: button-size-select | reason: Button size dropdown
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:49 | Background | suggested_testid: button-background-color | reason: Button background color
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:58 | Border | suggested_testid: button-border-settings | reason: Button border nested control
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue:69 | Shadow | suggested_testid: button-shadow-settings | reason: Button shadow nested control
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonIconGroup.vue:6 | sb-button @click | suggested_testid: icon-button-option | reason: Icon-only button option in group
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/EffectGroup.vue:16 | sb-button | suggested_testid: effect-dropdown-toggle | reason: Effect selector popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/EffectGroup.vue:44 | div.widget-animation\_\_type @click | suggested_testid: effect-option-button | reason: Animation effect selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/EffectGroup.vue:62 | sb-button | suggested_testid: effect-preview-button | reason: Preview play button
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/EffectGroup.vue:78 | sb-switch | suggested_testid: effect-snap-toggle | reason: Snap-to effect toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:46 | SbButtonGroup | suggested_testid: font-tab-selector | reason: Heading/paragraph tab switcher
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:51 | sb-popover trigger | suggested_testid: font-family-dropdown | reason: Font family popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:68 | sb-input | suggested_testid: font-search-input | reason: Font family search box
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:80 | div @click | suggested_testid: font-item-option | reason: Font family selection row, v-for
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:93 | SbSelect | suggested_testid: font-style-select | reason: Font style/weight dropdown
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:123 | Slider | suggested_testid: font-size-slider | reason: Font size adjustment
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:134 | sb-button | suggested_testid: font-save-library-btn | reason: Save font to library
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue:168 | div @click | suggested_testid: font-library-preset | reason: Font library preset row
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/PopoverGroup.vue:14 | sb-button | suggested_testid: popover-trigger-button | reason: Generic popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/PopoverGroup.vue:29 | Widget | suggested_testid: popover-nested-widget | reason: Nested widget host inside popover
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/TextInput.vue:6 | sb-input | suggested_testid: text-input-field | reason: Generic text input widget
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/TextareaZoom.vue:20 | OpenFull icon @click | suggested_testid: textarea-expand-button | reason: Open zoom modal
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/TextareaZoom.vue:23 | sb-input textarea | suggested_testid: textarea-input-field | reason: Multiline text input
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/TextareaZoom.vue:39 | SbIcon close-line @click.native | suggested_testid: textarea-disconnect-variable | reason: Disconnect bound variable
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Tags.vue:10 | div @click | suggested_testid: tag-remove-button | reason: Remove tag X button
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/Tags.vue:15 | textarea | suggested_testid: tags-input-field | reason: Tags input textarea
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectWithTooltip.vue:46 | sb-select | suggested_testid: select-with-tooltip | reason: Dropdown select wrapped với tooltip
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectMultiple.vue:14 | sb-button | suggested_testid: select-multiple-trigger | reason: Multi-select dropdown trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectMultiple.vue:38 | sb-checkbox | suggested_testid: select-multiple-option | reason: Checkbox per option
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue:24 | icon @click | suggested_testid: locale-key-popover-trigger | reason: Locale key selector popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue:27 | sb-input | suggested_testid: locale-key-search | reason: Locale key search input
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue:49 | sb-selection | suggested_testid: locale-key-option | reason: Locale key option row
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue:60 | sb-input | suggested_testid: locale-key-display | reason: Selected locale key display
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue:66 | suffix-icon @click | suggested_testid: locale-key-clear | reason: Clear selected locale key
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:24 | sb-button | suggested_testid: layout-dropdown-toggle | reason: Layout popover trigger
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:56 | div.item-icon @click | suggested_testid: layout-option-button | reason: Layout type selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:68 | Select | suggested_testid: layout-direction-select | reason: Layout direction (row/col)
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:77 | select-with-tooltip | suggested_testid: layout-rows-select | reason: Rows count selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:92 | select-with-tooltip | suggested_testid: layout-columns-select | reason: Columns count selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:118 | Slider | suggested_testid: layout-size-slider | reason: Layout size slider
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:141 | SegmentedItem | suggested_testid: layout-card-size-selector | reason: Card size selector segment
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:157 | Select | suggested_testid: layout-review-per-page | reason: Reviews per page selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:172 | Align | suggested_testid: layout-align-cards | reason: Card alignment selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:186 | Slider | suggested_testid: layout-quantity-slider | reason: Item quantity slider
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:202 | Layout | suggested_testid: layout-arrow-settings | reason: Arrow position nested control
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:213 | sb-switch | suggested_testid: layout-arrow-toggle | reason: Arrow visibility toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:221 | sb-switch | suggested_testid: layout-pagination-toggle | reason: Pagination visibility toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:231 | sb-switch | suggested_testid: layout-slide-nav-toggle | reason: Slide nav toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:241 | SegmentedItem | suggested_testid: layout-autoplay-selector | reason: Autoplay mode segment
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:254 | sb-switch | suggested_testid: layout-loop-toggle | reason: Loop playback toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:264 | Select | suggested_testid: layout-nav-type-select | reason: Navigation type selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:281 | Select | suggested_testid: layout-nav-position-select | reason: Navigation position selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:302 | SegmentedItem | suggested_testid: layout-nav-size-selector | reason: Navigation size selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:316 | Color | suggested_testid: layout-unit-color | reason: Unit color picker
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:328 | SegmentedItem | suggested_testid: layout-segment-selector | reason: Generic segment option selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:342 | Color | suggested_testid: layout-overlay-color | reason: Overlay color picker
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:355 | Select | suggested_testid: layout-shape-select | reason: Shape/border style selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:371 | SegmentedItem | suggested_testid: layout-object-fit-selector | reason: Image object-fit selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:385 | Select | suggested_testid: layout-unit-position-select | reason: Unit position selector
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:399 | sb-switch | suggested_testid: layout-partial-toggle | reason: Partial display toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:415 | Color | suggested_testid: layout-number-color | reason: Number color picker
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:428 | sb-switch | suggested_testid: layout-show-colon-toggle | reason: Show colon toggle
- [P0] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue:439 | Slider | suggested_testid: layout-spacing-slider | reason: Layout spacing slider

## P1 — Block toolbar

- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerItemAction.vue:15 | button @click.stop="$emit('toggle-visibility')" | suggested_testid: layer-hide-btn | reason: Hide/show toggle per layer — primary block toolbar action
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerItemAction.vue:31 | span.w-builder\_\_drag-handle @mousedown | suggested_testid: layer-drag-handle | reason: Drag handle để reorder layer trong layer panel
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerItemAction.vue:40 | button.w-builder\_\_element-hidden-state | suggested_testid: layer-hidden-indicator | reason: Hidden state indicator, test verify trạng thái sau hide
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue:4 | span.sb-pointer @click="$emit('back')" | suggested_testid: layer-settings-back-btn | reason: Back navigation từ settings panel
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue:88 | a.sb-pointer @click="handleHelpText" | suggested_testid: layer-settings-help-design-link | reason: Design tab help link (1)
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue:106 | a.sb-pointer @click="handleHelpText" | suggested_testid: layer-settings-help-content-link | reason: Content tab help link (2)
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue:113 | sb-button @click="removeElement" | suggested_testid: layer-delete-btn | reason: Delete block action — critical, destructive
- [P1] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue:135 | span.sb-pointer @click="handleActiveApp" | suggested_testid: layer-settings-activate-app-link | reason: Activate app action link
- [P1] web-builder (path TBD — investigate `.w-builder__header-style-btn`) | Style Settings panel toggle button (Top Bar) | suggested_testid: style-settings-toggle | reason: Currently T6 CSS class `.w-builder__header-style-btn`; breaks under FE refactor. Used 1x styling_settings_TC_01 (retro 20260525T172737). Added via retro 20260525T172737.
- [P1] web-builder (path TBD — investigate `.sb-tab-navigation__item` Style Settings instance) | Style Settings tab navigation items (Website styles / Page styles) | suggested_testid: style-settings-tab-${slug} | reason: Currently accessed via `.sb-tab-navigation__item` + textContent match; tooltip overlay intercepts pointer events (verified retro 20260525T172737, styling_settings_TC_01 SC-1 required `dispatchEvent` fallback). Added via retro 20260525T172737.

## P2 — Block container / layer

- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/Dropdown.tsx:111 | div.pointer.wb-dropdown\_\_select onClick$={toggle} | suggested_testid: dropdown-select-toggle | reason: Quick Settings dropdown trigger trong storefront preview
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/Dropdown.tsx:134 | button.wb-dropdown\_\_back | suggested_testid: dropdown-back-btn | reason: Quick Settings back navigation
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/DropdownItem.tsx:10 | div.pointer.wb-dropdown\_\_item onClick$ | suggested_testid: dropdown-item-${index} | reason: Dropdown option row, v-for cần index modifier
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/Toggle.tsx:19 | label.pointer.wb-preview\_\_toggle-button | suggested_testid: quick-toggle-button | reason: Inline toggle trên Quick Settings
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/WidgetLink.tsx:447 | button[type=button].w-100 onClick$ | suggested_testid: widget-link-apply-btn | reason: Apply button cho link config
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/InsertBlockIndicator.tsx:32 | div.absolute.insert-block-indicator onClick$ | suggested_testid: insert-block-indicator | reason: Drop zone "Drop here" giữa các section — RETRO #7 cần để xác định blank slot
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/AddItemIndicator.tsx:12 | div.add-item-indicator.absolute onClick$ | suggested_testid: add-item-indicator | reason: Add item zone cho repeated/list blocks
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:372 | Draggable onClick$={handleClick} | suggested_testid: block-container-${block.id} | reason: Block container wrapper với click selection — verify drag drop layer tree
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:417 | DragContainer groupName="block" data-block-id={block.id} | suggested_testid: block-container-drag-zone-${block.id} | reason: Container drop target cho child blocks
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:495 | div.empty-column isHovered | suggested_testid: empty-block-container-${block.id} | reason: Empty container placeholder zone
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx:511 | section.block.block-wrapper data-block-id={block.id} | suggested_testid: block-section-${block.component} | reason: Non-container block wrapper — primary verify target sau khi drag divider
- [P2] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/ResizeSpacing.tsx:~548 | margin/spacing resize handle (top/bottom/left/right) | suggested_testid: resize-spacing-${position} | reason: Drag handle để chỉnh margin/padding inline
- [P2] web-builder/src/components/InsertPanel/Search.* (path needs confirm) | search input role=textbox[name=Search] | suggested_testid: wb-insert-search-input | reason: Insert Panel search box — gateway cho mọi drag-add TC. Hiện chỉ có `role=textbox[name=Search]` (T5 label-based, breaks under i18n / theme rename). Used 2x across pending action-logs (mimo-cli + sonnet-cli 2026-05-22). Added via retro 20260523T181053.
- [P2] web-builder (path TBD — investigate Background widget chip swatch, distinct from preset `color-chip-trigger`) | Background widget entry chip `.w-builder__chip--color` | suggested_testid: widget-background-chip | reason: Currently T6 CSS class; used 1x block_divider_TC_02_2 (retro 20260525T172737) for Background widget. `color-chip-trigger` P0 covers the *preset picker* chip; this is the *widget-level entry* chip — distinct surface. Added via retro 20260525T172737.

## Convention split (awareness — NOT actionable here)

- Web Builder dùng `data-testid` (no hyphen). Vd: `data-testid="insert"`, `data-testid="save"`, `data-testid="divider"`.
- Dashboard auth pages dùng `data-test-id` (hyphenated). Vd: `data-test-id="email"`, `data-test-id="password"`, `data-test-id="submit"`.
- Selector strategy phải nhớ chọn đúng attribute theo surface. Cross-surface tests cần handle cả hai.
- Decision pending: unify convention vs document split — defer cho orchestrator.

## P3 — Form input

- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/login/index.tsx:58 | Input id="email-address" | suggested_testid: login-email-input | reason: Login golden path — critical E2E
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/login/index.tsx:72 | Input id="password" | suggested_testid: login-password-input | reason: Login golden path — critical E2E
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/login/index.tsx:98 | Button | suggested_testid: login-submit-btn | reason: Login submit — golden path
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx:69 | Input id="first-name" | suggested_testid: signup-firstname-input | reason: Signup first name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx:82 | Input id="last-name" | suggested_testid: signup-lastname-input | reason: Signup last name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx:96 | Input id="email-address" | suggested_testid: signup-email-input | reason: Signup email
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx:110 | Input id="password" | suggested_testid: signup-password-input | reason: Signup password
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx:138 | Button | suggested_testid: signup-submit-btn | reason: Signup submit
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:765 | Input id="email" | suggested_testid: checkout-email-input | reason: Checkout email — golden path
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:778 | Checkbox id="createAccount" | suggested_testid: checkout-create-account-checkbox | reason: Create account on checkout
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:802 | select id="country" | suggested_testid: checkout-country-select | reason: Country selector — golden path
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:827 | Input id="firstName" | suggested_testid: checkout-firstname-input | reason: Shipping first name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:846 | Input id="lastName" | suggested_testid: checkout-lastname-input | reason: Shipping last name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:865 | Input id="company" | suggested_testid: checkout-company-input | reason: Shipping company (optional)
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:882 | Input id="streetAddress" | suggested_testid: checkout-street-input | reason: Shipping street
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:901 | Input id="streetAddress2" | suggested_testid: checkout-street2-input | reason: Shipping street line 2
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:915 | Input id="city" | suggested_testid: checkout-city-input | reason: Shipping city
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:934 | Input id="zipCode" | suggested_testid: checkout-zipcode-input | reason: Shipping zipcode
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:950 | select id="state" | suggested_testid: checkout-state-select | reason: Shipping state/province
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx:989 | Input id="phoneNumber" | suggested_testid: checkout-phone-input | reason: Shipping phone
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/Search.tsx:70 | input type="search" | suggested_testid: search-input | reason: Search bar text input
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/Search.tsx:85 | button.btn-primary | suggested_testid: search-submit-btn | reason: Search submit
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/ContactUs.tsx:198 | BaseInput name="name" | suggested_testid: contact-name-input | reason: Contact name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/ContactUs.tsx:210 | BaseInput name="email" | suggested_testid: contact-email-input | reason: Contact email
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/ContactUs.tsx:224 | BaseInput name="phone" | suggested_testid: contact-phone-input | reason: Contact phone
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/ContactUs.tsx:238 | BaseSelect name="issue_type" | suggested_testid: contact-issue-type-select | reason: Contact issue type select
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/blocks/BlockForm.tsx:489 | Fields dynamic input/select/textarea | suggested_testid: form-field-${fieldName} | reason: Dynamic form block — cần testid theo field name
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/BaseInput.tsx:91 | input — không pass-through data-testid | suggested_testid: require prop pass-through | reason: Base input component — block toàn bộ usage site nếu không pass-through
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/BaseSelect.tsx:71 | select — không pass-through data-testid | suggested_testid: require prop pass-through | reason: Base select component pass-through
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/BaseTextarea.tsx:68 | textarea — không pass-through data-testid | suggested_testid: require prop pass-through | reason: Base textarea pass-through
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/ui/input/input.tsx:14 | input — không pass-through data-testid | suggested_testid: require prop pass-through | reason: UI Input component pass-through (blocker chung)
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/ui/checkbox/checkbox.tsx:9 | input[type=checkbox] — không pass-through data-testid | suggested_testid: require prop pass-through | reason: UI Checkbox pass-through
- [P3] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/ui/button/button.tsx:39 | button — không pass-through data-testid | suggested_testid: require prop pass-through | reason: UI Button pass-through (blocker chung — chặn mọi P3 submit btn nếu chưa fix)

## Cần human review

- [P?] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/Draggable.tsx:51 | div.wb-dnd-draggable-wrapper {...rest} | reason: Có thể interactive tuỳ parent onClick$ — không xác định độc lập được, cần xem usage site
- [P?] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewSections.tsx:235 | div onClick$={handleFreeClick} | reason: Root preview container — nếu là iframe body wrapper thì cần testid để verify deselect target
- [P?] /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/preview/ResizeGroup.tsx:135 | div.resizers > div.resizer | reason: Resize handles có data-resize attr nội bộ nhưng wrapper/handle có cần testid riêng không tuỳ scope test (visual vs functional)

## Top 10 file ưu tiên

1. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/LayoutItem.vue — 25 element
2. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/checkout/[checkoutId]/index.tsx — 13 element
3. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/FontGroup.vue — 7 element
4. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ButtonGroup.vue — 7 element
5. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/ColorGroup.vue — 5 element
6. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/SelectLocaleKey.vue — 5 element
7. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/components/LayerSettings.vue — 5 element
8. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/routes/signup/index.tsx — 5 element
9. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/storefront/src/components/builder/components/WebBuilderPreviewBlock.tsx — 4 element
10. /Users/duyetvu/Documents/open-commerce/Code/shopbase-ai/sbase-ai/web-builder/src/widgets/EffectGroup.vue — 4 element

## Risk nặng nhất cho test automation

- **Color picker overlay collision** (RETRO #3): khi mở picker, các `input[type=number]` của alpha/opacity nội bộ chèn vào DOM cùng selector `input[type=number]` của widget đang test → `fill input[type=number] nth=2` trỏ sai vào picker thay vì opacity. Fix bằng wrapper testid (`color-sketch-picker`) + scope query trong wrapper widget.
- **Shadow popover delayed mount** (RETRO #2): selector `.widget-shadow__grid > .widget-shadow:nth-child(2)` rejected vì element chưa load lúc click. Cần `shadow-dropdown-toggle` để mở rồi `shadow-light/medium/heavy` để chọn — TC_02_3 đang stuck đúng case này.
- **Transparent swatch silent clear** (RETRO #4): swatch cuối palette là "no fill", click nhầm → divider biến mất khỏi canvas không warning. Cần `color-none-button` rõ ràng + tách khỏi palette grid chính.
- **Base UI component không pass-through data-testid** (P3 pass-through entries): nếu Input/Button/Checkbox tại `storefront/src/components/ui/*` không nhận prop `data-testid` thì mọi usage site (login, signup, checkout) đều không thể add testid — fix component-level TRƯỚC, sau đó mới add testid tại usage site, nếu không sẽ phải làm lại.
- **Iframe cross-origin block JS eval** (RETRO #5): không liên quan testid trực tiếp nhưng làm verify P2 block container khó — cần testid trên `block-section-*` để frame-locator match deterministic, không phụ thuộc JS eval.
