# Test Coverage Matrix — 2026-05-22

Scope: full scan of 101 CSV test case files under `qe-testing-kit/test_cases/` (root + `product_syncfeed/`). Goal: data-driven ETA + curated TC selection for P1 Stable workflow.

## CSV format verified

- Column structure (unchanged from pre-pull):
  - `case_id, module_id, case_code, case_name, case_is_approved, case_approved_by_id, case_description, case_pre_conditions, case_need_automation, case_is_automated, case_is_api, case_risk_level, case_ordering, case_qa_id, case_dev_id, collection_id, step_action, step_input_data, step_expected_result, step_sort`
- Per-row semantic: **1 TC per row** for 100/101 files. `step_action`/`step_input_data`/`step_expected_result` are multiline strings inside a single CSV row (quoted with embedded `\n`).
  - Exception: `product_syncfeed/testcases_product_sync.csv` uses 1-step-per-row layout (case_name only on the first step row, steps continue on subsequent rows with empty case_name).
- Notable fields — disappointing signal density:
  - `case_risk_level`: **100 % empty** across all 1,971 TCs (QA team has not populated risk tier).
  - `case_need_automation`: **100 % empty**.
  - `case_is_automated`, `case_is_api`, `case_qa_id`, `case_dev_id`: all empty.
  - Conclusion: there is no QA-provided priority/risk metadata we can lean on; tiering must be derived from `case_pre_conditions` + `step_action` text heuristics.
- Changes vs pre-pull format: **none** — header identical.

## Statistics

- Total CSV files: 101
- Total TCs (rows with non-empty `case_name`): **1,971**
- Average TCs per file: 19.5
- File size range: 3 TCs (`testcases_order_timeline.csv`) → 121 TCs (`testcases_product_bulk_update.csv`).
- 2 empty files: `testcases_express_checkout.csv`, `testcases_smp_domain_shield.csv` (0 TCs each).

### Distribution by category

| Category | Files | TCs | Sample files |
|---|---|---|---|
| BLOCK (UI element, `block_*`) | 32 | 354 | `block_button` (15), `block_image` (20), `block_cart` (16), `block_divider` (8) |
| BLOCK (composite, no `block_` prefix) | 18 | 238 | `paragraph` (25), `popup_full` (23), `video_full` (20), `heading` (15) |
| PRODUCT/SYNC (Dashboard) | 8 | 411 | `product_bulk_update` (121), `product_dmca_jan` (66), `product_request_cj` (59), `product_sync` (35) |
| PAYMENT (SMP gateways) | 8 | 220 | `smp_tazapay` (52), `smp_hyperswitch` (42), `smp_paypal_applepay` (34), `smp_paypal_redirect` (31) |
| CHECKOUT/CART flow | 8 | 167 | `cart_testhub` (64), `checkout_flow_ux` (43), `abandoned_checkout` (23) |
| OTHER (testhub, profit, import/export) | 3 | 122 | `error_message_testhub` (88), `import_export_dropship_product` (22) |
| SHIPPING | 4 | 87 | `markup_shipping` (27), `shipping_method` (22) |
| DISCOUNT | 5 | 86 | `manual_discount_single_code` (25), `create_automatic_discount` (20) |
| COLLECTION | 3 | 86 | `collection_storefront` (50), `collection_detail_dashboard` (22) |
| DOMAIN/SSL | 2 | 71 | `domain` (53), `domain_auto_charge` (18) |
| ORDER mgmt | 5 | 68 | `cancel_refund_order` (27), `order_fulfillment` (12) |
| STYLING/PAGE-LEVEL | 3 | 39 | `repeated_content`, `comment`, `styling_settings` (12 each) |
| STOREFRONT-UI feature | 2 | 22 | `navigator_tag` (12), `global_switcher` (10) |

In-scope for Web Builder block automation (BLOCK + composite + select page-level files like `styling_settings`, `popup`, `section`, `global_switcher`, `back_to_top`, `comment`, `repeated_content`, `post_navigation`, `variant_picker`, `product_gallery`, `collection_list`, `checkout_footer`, `navigator_tag`): **58 files / 692 TCs**.

The remaining ~1,279 TCs (Product/Sync dashboard, Payment SMP, full Checkout flows, Order/Discount/Shipping/Domain) need either real backend env, real payment sandbox, or full SaaS dashboard scenarios — see Env-blocked.

## Action vocabulary

Frequency of action verbs / patterns across all 1,971 TCs (one TC can match multiple buckets):

| Bucket | TCs | Notes |
|---|---|---|
| conditional / hidden / visibility | 1,161 | Mostly "verify X hiển thị" — natural language for expected result |
| click | 980 | Plain click action — T1 baseline |
| cross_frame (SF / Preview / Webfront verify) | 761 | **High** — almost every block TC needs WB→SF verify |
| fill_input | 620 | Text/number/url inputs |
| cart_checkout | 578 | Cart drawer + checkout flow + order |
| payment (paypal/stripe/...) | 301 | Heavy concentration in SMP files |
| save_publish | 276 | Save vs Publish distinction live in many TCs |
| modal_popup | 223 | T3 surface |
| email | 171 | Mostly AC recovery + order email |
| toggle_switch | 140 | T2 baseline |
| search | 139 | Includes multi-step commit pattern |
| api_call / payload check | 136 | Verify API payload (campaign_ai, AC, etc.) |
| database / order_detail / dashboard | 128 | Cross-surface DB verify |
| real_product / variant / physical / digital | 119 | Env-blocked candidate |
| responsive (mobile/desktop/tablet) | 99 | T3 surface |
| quickbar (duplicate/hide/move/save-as-template) | 86 | **T3 with BCR caveat** for thin blocks |
| custom_code (html/css/js) | 62 | T4 (custom render verify) |
| drag_drop | 62 | **Only 62 TCs** explicit drag — many block setups assume pre-added block |
| dropdown | 58 | T2 |
| slider (opacity/radius) | 48 | T2 |
| color_picker | 41 | T2 |
| file_upload | 30 | T4 |
| animation/effects | 26 | T3 |
| hover-then-click | 25 | T3 |
| layers panel | 18 | T3 |
| language_editor | 5 | Env-blocked |
| multi_section (go to section target) | 3 | T3 |
| campaign_ai | 2 | Env-blocked |

## Complexity tier distribution

Heuristic-derived (text + pre-conditions match against tier keyword lists). Overall:

| Tier | TCs | % of 1,971 |
|---|---|---|
| T1 Simple | 691 | 35 % |
| T2 Medium | 145 | 7 % |
| T3 Complex | 684 | 35 % |
| T4 Very Complex | 451 | 23 % |
| (subset) Env-blocked | 357 | 18 % |

In-scope **block-only** TCs (692 total):
- T1: 193 (28 %)
- T2: 79 (11 %)
- T3: 390 (56 %) — **majority**
- T4: 30 (4 %)

### T1 Simple — 691 TCs

Examples (block-level dominant):
- `block_wishlist` — defaults + tab settings (8 TCs)
- `block_product_price` — all 6 TCs T1 (single-display block)
- `block_countdown_timer` — most TCs T1
- `block_account` / `block_account_testhub` — content/design defaults
- `abandoned_checkout` — pure dashboard list / filter / validation (TC `Cart Null`, `Email/phone sai định dạng`)

### T2 Medium — 145 TCs

Examples:
- `block_accordion` — Divider toggle setting (T2 split tested)
- `block_variant_picker` — radio/dropdown setting
- `container` / `container_block` — toggle layout + dropdown
- `back_to_top` — brightness auto color (slider + computed)
- `block_wishlist` — Save-as-template open (modal partial)

### T3 Complex — 684 TCs (most populated tier)

Grouped by sub-pattern:
- **Cross-frame verify** (every "Save và kiểm tra ngoài SF" TC): `block_divider TC_02-05`, `block_button_full TC_*`, `block_html_code` (10 TCs), `block_estimated_delivery` (all 8 T3 due to cross-frame variant logic).
- **Mobile/Desktop responsive**: `block_divider TC_06` (mobile margin inherit), `block_accordion`, `back_to_top`, `block_button_full`, `block_image` mobile gallery.
- **Quick Bar**: `block_divider TC_07` (Move/Duplicate/Hide/Save-template/Delete — known BUG-002 BCR for thin blocks), `block_accordion`, `block_image`, `paragraph`, etc.
- **Modal/popup focus**: `popup` (10 TCs), `popup_full` (22 TCs all T3), `block_discount_code` apply popup.
- **Animation/effects**: `block_button_full` effect tab, `slideshow`, `back_to_top`.
- **Search multi-step commit**: `block_product_search`, `block_menu` search field, `block_bullet` icon library search.
- **Layers panel routing**: `container`, `container_block`, `section`, `tabs_accordion`.
- **Override site styles** (T3 inherit/cascade): `styling_settings` 9 of 12 TCs, `repeated_content` 8 of 15.

### T4 Very Complex — 451 TCs

Grouped by external dependency:
- **Real payment sandbox** (PayPal/Stripe/Hyperswitch/Tazapay): all 220 SMP TCs are T4.
- **Campaign AI metadata** (image_preview_id, fulfill_artwork): `block_button TC_11`.
- **Language Editor / Translate label**: `block_button TC_09`, scattered TCs in `paragraph`, `heading`.
- **Custom HTML/CSS/JS render**: `block_html_code` (≈10 TCs), `repeated_content` custom code injection.
- **Cart drawer / Cart Page render**: `block_cart` 3 of 16 TCs.
- **Real product variant (Add to Cart / Buy Now / Sold Out / Unavailable / Dynamic Checkout)**: `block_button TC_02-06, 12-13`, `block_button_full TC_*`, `block_variant_picker`, `block_product_finder` autosuggest.
- **Image/video upload + CDN**: `block_image` background upload, `block_video` self-host, `slideshow` image lib, `styling_settings` button background upload.
- **AC Recovery email/SMS scheduled**: `abandoned_checkout` 5 TCs (timing+email infra).
- **Order detail / Dashboard cross-surface**: most `cancel_refund_order`, `order_fulfillment`, `fraud_order` TCs.

### Env-blocked — 357 TCs (overlap with T4)

Cannot be automated by AI/Playwright alone; need external setup:
- **Real payment gateway** (300+ TCs): All `smp_*` files; `autofill_checkout` PayPal Redirect; `abandoned_checkout` card-decline log; `block_button` Dynamic Checkout, Buy Now.
- **Campaign AI access** (2 TCs): `block_button TC_11`.
- **Language Editor reachable path** (5 TCs): `block_button TC_09`, `paragraph`, `heading`.
- **Real custom/public domain + SSL**: `abandoned_checkout` (Custom Domain link), `domain` (53 TCs entire file).
- **Real fraud rule / chargeback**: `fraud_order` (6 TCs), parts of `cancel_refund_order`.
- **Multiple storefronts**: AC tests with multi-SF, `global_switcher`.
- **Real shipping zone + tax + currency**: `markup_shipping`, `shipping_method`, `pod_shipping`, `smp_*` checkout setups.

## Block-level files — tier breakdown (in-scope WB automation surface)

| File | T1 | T2 | T3 | T4 | Total | Priority |
|---|---|---|---|---|---|---|
| testcases_back_to_top | 1 | 1 | 6 | 0 | 8 | High (responsive + scroll) |
| testcases_block_accordion | 9 | 1 | 8 | 0 | 18 | High |
| testcases_block_account | 2 | 3 | 1 | 0 | 6 | Med |
| testcases_block_account_testhub | 2 | 3 | 1 | 0 | 6 | Med (dup of account?) |
| testcases_block_add_to_wishlist | 3 | 1 | 4 | 0 | 8 | Med |
| testcases_block_breadcrumb | 3 | 2 | 2 | 0 | 7 | Low |
| testcases_block_bullet | 5 | 1 | 4 | 1 | 11 | Med |
| testcases_block_button | 3 | 0 | 8 | 4 | 15 | **Critical** (commerce hub) |
| testcases_block_button_full | 4 | 3 | 9 | 4 | 20 | **Critical** |
| testcases_block_cart | 0 | 1 | 12 | 3 | 16 | **Critical** (env-heavy) |
| testcases_block_checkout_footer | 0 | 0 | 7 | 1 | 8 | Low |
| testcases_block_collection_list | 2 | 0 | 6 | 0 | 8 | Med |
| testcases_block_countdown_timer | 6 | 0 | 1 | 0 | 7 | Low |
| testcases_block_discount_code | 2 | 1 | 9 | 0 | 12 | High |
| testcases_block_divider | 0 | 0 | 8 | 0 | 8 | **Piloted ✓** |
| testcases_block_estimated_delivery | 0 | 0 | 8 | 0 | 8 | Med |
| testcases_block_featured_collection | 1 | 1 | 11 | 0 | 13 | High |
| testcases_block_form | 2 | 2 | 2 | 0 | 6 | Med |
| testcases_block_form_full | 1 | 1 | 2 | 0 | 4 | Med |
| testcases_block_html_code | 3 | 1 | 10 | 0 | 14 | T4 surface (custom JS render) |
| testcases_block_image | 7 | 1 | 9 | 3 | 20 | **Critical** |
| testcases_block_menu | 5 | 1 | 8 | 0 | 14 | High |
| testcases_block_navigator_tag | 6 | 1 | 6 | 0 | 13 | Med |
| testcases_block_post_list | 3 | 1 | 7 | 0 | 11 | Med |
| testcases_block_product_finder | 4 | 0 | 8 | 0 | 12 | Med |
| testcases_block_product_gallery | 3 | 2 | 3 | 0 | 8 | High |
| testcases_block_product_price | 6 | 0 | 0 | 0 | 6 | Low (smoke) |
| testcases_block_product_search | 2 | 2 | 6 | 0 | 10 | High (search multi-step) |
| testcases_block_quantity | 0 | 1 | 6 | 0 | 7 | High |
| testcases_block_rating | 2 | 4 | 12 | 0 | 18 | High |
| testcases_block_social_bar | 5 | 2 | 8 | 0 | 15 | Med |
| testcases_block_variant_picker | 2 | 3 | 5 | 0 | 10 | **Critical** |
| testcases_block_wishlist | 8 | 4 | 3 | 0 | 15 | Med |
| testcases_paragraph | 9 | 0 | 15 | 1 | 25 | High |
| testcases_heading | 5 | 1 | 8 | 1 | 15 | High |
| testcases_icon | 4 | 1 | 5 | 0 | 10 | Med |
| testcases_icon_full | 4 | 0 | 7 | 0 | 11 | Med |
| testcases_popup | 0 | 0 | 10 | 0 | 10 | **High** (focus mgmt) |
| testcases_popup_full | 1 | 0 | 22 | 0 | 23 | High (T3-heavy) |
| testcases_slideshow | 0 | 3 | 8 | 1 | 12 | Med |
| testcases_trustpilot | 1 | 0 | 10 | 0 | 11 | Low |
| testcases_video | 8 | 1 | 5 | 2 | 16 | Med |
| testcases_video_full | 9 | 0 | 8 | 3 | 20 | Med |
| testcases_tabs_accordion | 5 | 1 | 5 | 0 | 11 | Med |
| testcases_toggle_list | 0 | 2 | 10 | 0 | 12 | Med |
| testcases_container | 5 | 4 | 1 | 0 | 10 | Med |
| testcases_container_block | 5 | 3 | 3 | 0 | 11 | Med |
| testcases_section | 0 | 0 | 12 | 1 | 13 | **High** (layout root) |
| testcases_styling_settings | 2 | 0 | 9 | 1 | 12 | **Critical** (cascade) |
| testcases_repeated_content | 4 | 3 | 8 | 0 | 15 | Med |
| testcases_comment | 1 | 0 | 11 | 0 | 12 | Med |
| testcases_global_switcher | 0 | 4 | 6 | 0 | 10 | Med |
| testcases_navigator_tag | 3 | 2 | 7 | 0 | 12 | Med |
| testcases_post_navigation | 1 | 1 | 5 | 0 | 7 | Low |
| testcases_variant_picker | 4 | 3 | 5 | 1 | 13 | Med |
| testcases_product_gallery | 6 | 4 | 5 | 0 | 15 | High |
| testcases_collection_list | 8 | 2 | 3 | 1 | 14 | Med |
| testcases_checkout_footer | 6 | 0 | 2 | 2 | 10 | Low |

## Action coverage matrix (T1-T4 per common action)

| Action | T1 example | T2 example | T3 example | T4 example | Status |
|---|---|---|---|---|---|
| Drag-drop (ref-based) | — | `block_divider TC_01` add divider | `block_button` over-drop into iframe | — | **Piloted ✓** divider+button |
| Drag-drop (coord-based, thin block) | — | — | `block_divider TC_07` Quick Bar BCR | — | **BLOCKED** (BUG-002) |
| Click + state change | `block_product_price` defaults | — | — | — | Trivial |
| Fill text input | `block_paragraph` text change | — | — | — | Piloted |
| Fill HEX color | — | `block_divider TC_02_2` background HEX | — | — | **Piloted ✓** |
| Toggle on/off | — | `block_accordion` Divider toggle | `styling_settings` Override toggle | — | Not piloted |
| Slider (opacity / radius) | — | `block_divider TC_02_2` opacity slider | — | — | **Piloted ✓** |
| Dropdown select | — | `block_button` action dropdown | `block_button` Go-to-section target | — | Not piloted |
| Color picker open/close | — | `block_divider TC_02_2` | `styling_settings` Save to Library | — | Piloted divider only |
| Hover-then-click 2-step | — | — | `block_button_full` effect hover | — | Not piloted |
| Mobile/Desktop responsive | — | — | `block_divider TC_06` mobile margin reset | — | **Piloted ✓** (divider) |
| Cross-frame SF computed CSS | — | — | `block_divider TC_02_3` SF verify | `block_button` SF publish gap | Partial (divider OK, button publish ⚠) |
| Quick Bar action | — | — | `block_divider TC_07` thin-block BCR | — | **SKIP** (BUG-002 retest needed) |
| Layers panel routing | — | — | `container` reorder | — | Not piloted |
| Modal/popup open/close | — | — | `popup` 10 TCs entire file | — | Not piloted |
| Animation effects + z-order | — | — | `block_button_full` pulse+glow | — | Not piloted |
| Search multi-step commit | — | — | `block_product_search` | — | Not piloted |
| File upload (image/video) | — | — | — | `block_image` background upload | Env required |
| Custom HTML/CSS/JS render | — | — | — | `block_html_code` 10 TCs | Env required |
| Real product Add-to-Cart | — | — | — | `block_button TC_02-06` | **Env-blocked** |
| Real payment checkout | — | — | — | All SMP files (220 TCs) | **Env-blocked** |
| Language Editor translate | — | — | — | `block_button TC_09` | **Env-blocked** |
| Campaign AI metadata | — | — | — | `block_button TC_11` | **Env-blocked** |
| Cart drawer / Cart Page | — | — | — | `block_cart` 3 TCs | Env required |
| Override Site Styles cascade | — | — | `styling_settings TC_01-04` | — | Not piloted |
| Save vs Publish distinction | — | — | Most block TCs imply this | `block_button` publish gap | **Partial gap surfaced** |
| Save-as-template modal | — | — | `block_divider TC_07.4`, `block_wishlist` | — | Not piloted |
| Multi-section link (Go-to-section) | — | — | `block_button` go-to-section target | — | Not piloted |
| Z-order overlay handling | — | — | `block_button_full` effect overlay | — | Not piloted |

## Curated TC recommendation for next round

Replace the 5-TC pilot list with **10 TC**, picked to maximize action coverage / cost ratio. Order = execution priority.

1. **`block_divider TC_01`** (T2, drag-drop ref-based) — keep, regression baseline.
2. **`block_divider TC_02_2`** (T2, color picker + slider) — keep, sliders+hex coverage.
3. **`block_divider TC_06`** (T3, mobile/desktop responsive) — keep, only piloted responsive flow.
4. **`block_divider TC_07`** (T3, Quick Bar — `SKIP` until BUG-002 retest) — keep as **gated**; flip to RUN once dev fix lands. Use as Quick Bar canary.
5. **`block_button_full` first 3 settings TCs** (T3, click+dropdown+save+SF verify) — **new**: covers dropdown action picker + non-commerce link action (no real product needed), plugs cross-frame publish gap.
6. **`block_html_code TC_01` defaults + 1 simple HTML inject TC** (T3, custom code render verify within iframe) — **new**: stress custom-render in SF without real product.
7. **`styling_settings TC_01` (Override OFF) + `TC_02` (Override ON cascade)** (T3, toggle + cascade verify in SF) — **new**: covers Override toggle, cascade across pages.
8. **`popup TC_01` open + `TC_02` close-on-outside-click** (T3, modal focus mgmt) — **new**: covers modal surface, completely untested.
9. **`block_paragraph TC_01` defaults + 1 text-edit TC** (T1+T3 baseline) — **new**: smoke for fill-input action + cross-frame text verify (very high-frequency block).
10. **`block_variant_picker TC_01` defaults (no real product)** (T2, radio/dropdown UI default) — **new**: covers radio/checkbox interaction at WB level without env (skips Add-to-Cart sub-tests).

P2 deferred (Env-blocked, do not attempt until env unlock):
- All `block_button TC_02-06, 09, 11, 13` (real product + Campaign AI + Language Editor).
- All `block_cart` cart-drawer flow.
- All `block_image` real-image-upload flow.
- All SMP/payment SMP files (220 TCs).
- All `abandoned_checkout` email-recovery + card-decline log TCs.
- Full `domain`, `fraud_order`, `markup_shipping`, `cancel_refund_order` files.

## Blockers cho OpenCode coverage

- **357 env-blocked TCs (18 % of total)** can never run on AI-only smoke. Unlocks needed:
  - Real PayPal/Stripe sandbox + buyer account → 220 SMP TCs + ~25 checkout/AC TCs.
  - Campaign AI access path + sample image_preview_id → 2 TCs.
  - Language Editor enable in shop config + sample keys → 5 TCs.
  - Real shop with physical product + variant + stock + custom domain → ~70 TCs across block_button, block_cart, block_variant_picker, autofill_checkout, abandoned_checkout.
  - Custom HTML/CSS/JS sanitizer pipeline verifiable in SF → 14 TCs (`block_html_code`).
  - Fraud rule + chargeback simulation → 6 TCs.
- **T4 patterns not yet attempted**: custom code render, file upload, modal focus mgmt, animation effects, language editor, cart drawer, multi-section link, layers panel routing.

## Risk assessment

- Coverage piloted today: **5 / 1,971 TCs = 0.25 %** total; **5 / 692 = 0.72 %** of block-level surface.
- Action coverage piloted: drag-drop (ref), color picker, opacity slider, mobile-responsive, Quick Bar (SKIP). ~5 of ~25 distinct action verbs touched.
- Coverage gap to "stable workflow" (P1 goal): need action vocab to cover at minimum dropdown, toggle, modal, search-multi-step, cross-frame publish, custom-code-render, override-cascade. Curated list above plugs all except real-product/payment.
- Coverage gap to "QE replacement" (final goal): only achievable after env seed (sandbox payment + real product + Language Editor + Campaign AI). Until then, AI realistic ceiling ≈ 692 block-level TCs minus 30 T4 env-deps ≈ **662 in-scope TCs**.

## Recommendation cho timeline P1

- **5-day pilot** (current) is insufficient — only 0.25 % piloted, no modal/cascade/dropdown/custom-code coverage.
- **Recommend 8-12 working days** to drive the 10-TC curated list above through Stable workflow:
  - Days 1-2: rerun divider 4-TC suite end-to-end as regression baseline (already piloted).
  - Days 3-4: `block_button_full` settings TCs (dropdown + non-commerce action) + cross-frame publish-gap fix.
  - Days 5-6: `styling_settings` Override cascade + `popup` focus mgmt.
  - Days 7-8: `block_html_code` custom-render + `block_paragraph` fill-input + `block_variant_picker` UI default.
  - Days 9-10: BUG-002 Quick Bar retest gate; if dev fix lands → run `block_divider TC_07`; else log + defer.
  - Buffer 1-2 days: action-log audit + self-heal selector audit.
- **Env seed priority** (parallel track, doesn't block P1):
  1. Real product + variant in `test-shop` (unblocks 70 TCs).
  2. PayPal sandbox + buyer (unblocks 220 SMP).
  3. Custom HTML pipeline visibility (unblocks 14 `block_html_code`).
- **T4 critical-path flag**: `styling_settings` Override-cascade is T3 but its failure ripples to every page-level inherit logic — prioritize this in curated list (item 7 above).
- **Format observation feedback to QA**: `case_risk_level`, `case_need_automation` columns are empty in 100 % of rows. Ask QA team to populate at least `case_need_automation = Y/N` and `case_risk_level = High/Med/Low` — this would let us auto-curate without keyword heuristics next round.

---

Source data: scan of `qe-testing-kit/test_cases/` snapshot 2026-05-22 (post main pull). Numbers reproducible via `python3` script in this report's commit message / build pipeline.
