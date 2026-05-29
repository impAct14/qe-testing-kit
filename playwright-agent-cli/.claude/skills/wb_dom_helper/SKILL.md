---
name: WB DOM Helper
description: WB DOM diagnostic helper — proactive debug mode (inspect DOM before action) + reactive heal mode (after failed locator, heal via fuzzy match).
---

# WB DOM Helper

Unified WB-aware DOM diagnostic skill. Two complementary modes:

- **Mode 1 — Proactive debug**: inspect DOM *before* an action to pick a stable locator and verify element state. Use when planning an interaction on a live page (preferred for any new TC step).
- **Mode 2 — Reactive heal**: invoked *after* a locator failed at runtime. Inspect current DOM, find a replacement, validate uniqueness, then write the fix back into the Page Object.

Both modes share the same WB-specific rules: iframe context awareness, overlay pointer-events fix pre-step, and the WB sidebar selector taxonomy.

---

## Mode 1 — Proactive debug

### When to Use

Use this mode when tasks involve:

- Exploring UI elements on a live web page
- Debugging UI automation tests (element not found, wrong element)
- Analyzing DOM structure to find stable locators
- Capturing UI state before/after interactions
- Verifying element visibility, enabled state, text content

### Workflow

#### 1. Open Target Page
- Use `playwright-cli open --headed` (or `playwright-cli attach` to an existing session) to navigate to the target URL.
- Set viewport to desktop size (1920x1080) as required by rules: `playwright-cli resize 1920 1080`.
- Use headed mode for debugging.

#### 2. Inspect DOM
- Use `playwright-cli snapshot` to get an accessibility snapshot of the DOM tree (writes YAML cache to disk, returns a ref-indexed summary).
- For attributes not in the snapshot (`id`, `class`, `data-*`, computed styles), use `playwright-cli eval "<expr>"` against the element ref.
- Identify element attributes: `id`, `data-testid`, `name`, `aria-label`, `role`, `placeholder`.
- Capture the HTML structure of target elements.
- For elements **inside `#preview` iframe**, see "WB iframe context" below — top-frame `snapshot` will not reach them without the iframe fix and a frame-scoped query.
<!-- v0.1.13 has no frame-* verbs; use run-code + frameLocator instead -->
- Frame-scoped aria-snapshot for inside `#preview`:
  `playwright-cli run-code "async page => { return await page.frameLocator('#preview').locator('body').ariaSnapshot(); }"`

#### 3. Generate Locators
- Apply locator priority from `.agent/rules/locator_strategy.md`.
- For Playwright: prefer semantic locators (`getByRole`, `getByLabel`, etc.). Use `playwright-cli generate-locator <ref>` to synthesize directly from a snapshot ref.
- For Selenium: prefer `id`, `data-testid`, `name`, then CSS.
- Validate locator uniqueness on the page.

#### 4. Execute & Verify
- Interact with elements via `playwright-cli click <ref>` / `fill <ref> <v>` / `hover <ref>` to verify locators work.
- Check element state (visible, enabled, text content) via `playwright-cli eval`.
- Capture before/after screenshots via `playwright-cli screenshot <name>` if needed.
- Use `playwright-cli highlight <ref>` for visual confirmation of the selected target.

### Inputs

The skill may receive:

- Application URL
- Specific page or module to inspect
- DOM elements or HTML snippets
- UI steps to execute
- Screenshots for reference

### Output

- Locator suggestions (primary + fallback)
- UI element analysis (attributes, state, hierarchy)
- Automation recommendations (Page Object structure)
- DOM structure report

---

## Mode 2 — Reactive heal

Purpose: Automatically repair broken locators when automation tests fail.

### When to Use

Use this mode when:

- A test fails with "element not found" or "element detached" errors
- UI has changed and existing locators no longer work
- After a frontend deployment that modifies DOM structure

### Responsibilities

When a locator fails:

1. Inspect current DOM or UI hierarchy
2. Compare old locator with current page structure
3. Identify updated attributes
4. Generate a replacement locator
5. Re-run test to verify the fix

### Detection Strategy

Locator is considered broken when:

- Element not found (NoSuchElementException / TimeoutError)
- Element detached from DOM
- Selector matches zero elements
- Selector matches wrong element (different text/position)

### Healing Workflow

#### Step 1: Analyze the Error
- Read error log to identify which locator failed
- Identify the Page Object file and line number

#### Step 2: Inspect Current DOM
- Re-open / re-attach to the page using `playwright-cli attach` (or `open`).
- Navigate to the same state as the failing test.
- Inspect the target area in DOM via `playwright-cli snapshot` (top frame).
- For WB iframe elements, use `playwright-cli run-code "async page => { return await page.frameLocator('#preview').locator('body').ariaSnapshot(); }"`. <!-- v0.1.13 has no frame-* verbs; use run-code + frameLocator instead -->

#### Step 3: Find Alternative Locator
Try the following in priority order:

1. Accessibility attributes (`aria-label`, `role`)
2. `data-testid` / `data-test`
3. `id` (if stable, not auto-generated)
4. Semantic locator (Playwright `getByRole`, `getByLabel`)
5. `css selector` (stable attributes)
6. `xpath` (relative, not positional)

Use `playwright-cli generate-locator <ref>` after picking a candidate ref from the snapshot.

#### Step 4: Validate & Replace
- Verify the new locator matches exactly one element (`playwright-cli eval "document.querySelectorAll('<css>').length"`).
- Verify the element is the correct one (text, position, behavior) via `playwright-cli highlight <ref>` + `playwright-cli screenshot heal-verify`.
- Replace the broken locator in the Page Object class.
- Re-run the test.

### Difference between modes

| Aspect | Reactive heal (Mode 2) | Proactive debug (Mode 1) |
|--------|------------------------|--------------------------|
| **Trigger** | Test failure (reactive) | New element (proactive) |
| **Input** | Broken locator + error log | HTML/DOM element |
| **Goal** | Fix existing locator | Generate new locator |
| **Workflow** | Error → Inspect → Replace → Verify | Inspect → Generate → Validate |

### Verification

After healing:

- [ ] Locator must match exactly one element
- [ ] Element is the correct target (verify text/attributes)
- [ ] Test must pass successfully
- [ ] Locator is stable across page reloads

---

## WB iframe context (applies to both modes)

WB elements inside `#preview` are in a nested frame. Top-frame `snapshot` refs and iframe refs are distinct. `generate-locator` operates on top-frame refs by default; healing or generating a locator for an inner-iframe ref must explicitly use:

<!-- v0.1.13 has no frame-* verbs; use run-code + frameLocator instead -->
- Frame snapshot: `playwright-cli run-code "async page => { return await page.frameLocator('#preview').locator('body').ariaSnapshot(); }"`
- Frame click: `playwright-cli run-code "async page => { await page.frameLocator('#preview').locator('<selector>').click(); }"`
- Frame eval: `playwright-cli run-code "async page => { const r = await page.frameLocator('#preview').locator('<selector>').evaluate(el => <expr>); console.log(r); }"`
- Same-origin fallback only: `playwright-cli eval "document.querySelector('#preview').contentDocument.querySelector(...)"` (works only when iframe shares the top-frame origin — RETRO §5 warns it fails for cross-origin SF preview).

If you produce a Playwright locator for an inner-iframe element by hand, it MUST be prefixed with `frameLocator('#preview').locator(...)` — otherwise it breaks at runtime.

## Overlay fix pre-inspect (applies to both modes)

Before any click / hover / drag in the WB canvas, you MUST disable `pointerEvents` on overlay divs above `#preview`. See SKILL `iframe_pointer_fix` for the exact script and invoke verb. Re-inject after any WB re-render (iframe re-mount, route change).

## WB sidebar selector taxonomy

Known-stable selectors inside the WB sidebar (use these in locator priority before falling back to css/xpath):

- `.w-builder__switch` — toggle controls
- `.w-builder__color-picker` — color inputs
- `.w-builder__tabs` — Content/Design tab container
- `.w-builder__quick-bar` — block hover toolbar (verified absent in pilot 2026-05-21 — see "QB surface protocol" below; treat this selector as **legacy/unstable**, not authoritative)
- `[data-testid="<block-name-lowercase>"]` — Insert Panel block tile (drag source)
- `[data-block-component="<block-name-lowercase>"]` — block instance inside `#preview` (drag target / verification)

## Standalone vs nested block (CRITICAL)

WB theme templates thường nest block-component nodes bên trong block-component khác (vd: `[data-block-component="featured-product"]` chứa `[data-block-component="divider"]` ở mẫu product card). Khi inspect / cleanup / verify, BẮT BUỘC distinguish:

- **Standalone (body-level)** — block là direct child của một section trong body, không có ancestor `[data-block-component]` nào (ngoài chính nó). Đây là block do TC drag-add hoặc tổng số body blocks user thấy. QB surfacing & DOM interaction theo flow chuẩn.
- **Nested template artifact** — block nằm trong một block khác (theo template config). KHÔNG select được như standalone, KHÔNG surface QB qua flow chuẩn, phải xử lý qua parent block's settings panel. KHÔNG đếm vào count khi verify drop-add.

Helper detect:
```bash
playwright-cli run-code "async page => {
  const iframe = page.frameLocator('#preview');
  return await iframe.locator('body').evaluate((body, name) => {
    const all = Array.from(body.querySelectorAll('[data-block-component=\"' + name + '\"]'));
    return {
      total: all.length,
      standalone: all.filter(el => { let p = el.parentElement; while (p && p !== body) { if (p.hasAttribute('data-block-component')) return false; p = p.parentElement; } return true; }).length,
      nested: all.filter(el => { let p = el.parentElement; while (p && p !== body) { if (p.hasAttribute('data-block-component')) return true; p = p.parentElement; } return false; }).length
    };
  }, '<name>');
}"
```

## QB surface protocol (Mode 1 & Mode 2 — for standalone blocks)

Pilot 2026-05-21 evidence:
- `frameLocator('#preview').locator('[data-block-component=\"divider\"]').first().click({ force: true })` → returned `"clicked"`, KHÔNG surface QB element nào trong top frame hoặc iframe (probes `[class*=quick-bar]`, `[class*=toolbar]`, `[class*=floating-action]`, `[role=toolbar]` đều == 0).
- Sau hover (`target.hover({ force: true })`) + wait `1500ms` → top-frame DOM xuất hiện 1 button `"Delete block"` ở (16, 1032) với class `sb-button sb-relative sb-flex-inline sb-flex-items-center sb-flex-justify-center`. **Trạng thái: untested cho việc thực sự delete** — chưa xác nhận đây là QB delete hay keyboard-shortcut hint bar ở chân màn hình.

Recommended surface order khi cần interact với block (đặc biệt cleanup):

1. **Pre-check**: dùng helper Standalone vs nested ở trên để xác định target có phải standalone không. Nếu nested → STOP, không follow flow này.
2. **Scroll into view**: `target.scrollIntoViewIfNeeded()`.
3. **Hover, không click**: `target.hover({ force: true })` rồi `page.waitForTimeout(1500)`.
4. **Probe top-frame** cho button có text/aria/title chứa `delete|duplicate|move up|move down|hide`:
   ```js
   document.querySelectorAll('button') | filter(b => /(delete|duplicate|move (up|down)|hide)/i.test((b.innerText||'') + (b.getAttribute('aria-label')||'') + (b.title||'')))
   ```
5. Nếu không có → fallback click với position center của block, wait 1500ms, probe lại.
6. Nếu vẫn không có → escalation (xem SKILL `wb_block_cleanup` exit reason `"QB surface failure"`).

Lưu ý: pilot không xác nhận QB cho **divider nested trong featured-product** (template artifact). Standalone divider mới được drag chưa được test để confirm full flow — đó là next-iteration validation.

## Important Rules

- **NEVER guess selectors** — Always inspect real DOM via `snapshot` or `eval`.
- **Headed mode for debug** — Only headless after tests pass.
- **Desktop viewport** — Use 1920x1080 for UI debugging.
- **Smart waits only** — No hard sleep or fixed delays.

---

## Rules References

- `.agent/rules/playwright_rules.md` — Playwright browser setup and locator rules
- `.agent/rules/locator_strategy.md` — Master locator priority map
- `.agent/rules/selenium_rules.md` — Selenium locator and wait rules
- `.agent/rules/automation_rules.md` — General automation best practices
