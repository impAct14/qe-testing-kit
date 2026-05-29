---
name: Smart Locator Agent
description: Skill sinh locator ổn định và dễ bảo trì cho UI automation, hỗ trợ Playwright, Selenium và Appium.
---

# Smart Locator Agent

Purpose: Generate stable and maintainable locators for UI automation.

Applicable frameworks:

- Playwright
- Selenium
- Appium

---

## When to Use

Use this skill when:

- Generating locators for new UI elements
- Reviewing existing locators for stability
- Migrating locators between frameworks

---

## Responsibilities

The agent must:

1. Inspect the DOM or mobile UI hierarchy (NEVER guess) — use `playwright-cli snapshot` for web DOM, `playwright-cli eval` for attributes not in the snapshot (`id`, `class`, `data-*`, computed styles). For mobile, use Appium driver introspection.
2. Identify stable attributes
3. Generate a reliable locator — for Playwright path, use `playwright-cli generate-locator <ref>` against a snapshot ref to synthesize directly.
4. Validate locator uniqueness via `playwright-cli eval "document.querySelectorAll('<css>').length"` and confirm visually with `playwright-cli highlight <ref>`.
5. Provide fallback locator if primary is fragile.

> **WB iframe note**: For elements inside `#preview`, top-frame `snapshot` / `generate-locator` will not reach them. <!-- v0.1.13 has no frame-* verbs; use run-code + frameLocator instead --> Use `playwright-cli run-code "async page => { return await page.frameLocator('#preview').locator('body').ariaSnapshot(); }"` (or, only for same-origin iframes, fallback `playwright-cli eval` with `document.querySelector('#preview').contentDocument...`) and ALWAYS prefix the produced Playwright locator with `frameLocator('#preview').locator(...)`.

---

## Locator Priority

Use the following priority order:

1. Accessibility attributes (aria-label, role)
2. `data-testid` / `data-test` / `data-qa`
3. `id`
4. `name`
5. Framework semantic locator
6. `css selector`
7. `xpath` (last option)

> **Note:** For detailed rules, refer to `.agent/rules/locator_strategy.md`.

---

## Playwright Locators

Preferred locator methods:

1. `getByRole()` — Best for semantic elements
2. `getByLabel()` — Best for form fields with labels
3. `getByPlaceholder()` — Best for inputs with placeholder text
4. `getByText()` — Best for text content
5. `getByTestId()` — Best when data-testid is available

Example:
```typescript
page.getByRole("button", { name: "Submit" })
page.getByLabel("Email")
page.getByPlaceholder("Enter your password")
```

For Playwright synthesis, prefer `playwright-cli generate-locator <ref>` from a `playwright-cli snapshot` ref (returns a ready-to-paste Playwright locator string). Validate with `playwright-cli highlight <ref>`.

> **Note:** For detailed rules, refer to `.agent/rules/playwright_rules.md`.

---

## Selenium Locators

Preferred order:

1. `id`
2. `data-testid`
3. `name`
4. `cssSelector`
5. `xpath`

Example:
```java
driver.findElement(By.id("login-button"));
driver.findElement(By.cssSelector("button[data-testid='submit-btn']"));
```

> **Note:** For detailed rules, refer to `.agent/rules/selenium_rules.md`.

---

## Appium Locators

Preferred order:

1. `accessibility id`
2. `resource-id`
3. `id`
4. `iOS predicate string`
5. `class chain`
6. `xpath`

Example:
```java
driver.findElement(AppiumBy.accessibilityId("login_button"));
driver.findElement(AppiumBy.id("com.app:id/login_button"));
driver.findElement(AppiumBy.iOSNsPredicateString("label == 'Login'"));
```

> **Note:** For detailed rules, refer to `.agent/rules/appium_rules.md`.

---

## Validation Rules

Before using a locator, ensure:

- [ ] It matches exactly one element
- [ ] The element is visible and interactable
- [ ] It is stable across page reloads
- [ ] It survives cosmetic DOM changes (layout, styling)
- [ ] It does NOT use dynamic class names or positional xpath

---

## Output Format

When generating locators, provide:

1. **Primary locator** — The best, most stable option
2. **Fallback locator** — Alternative if primary breaks
3. **Reasoning** — Why this locator was chosen

---

## Rules References

- `.agent/rules/locator_strategy.md` — Master locator priority map
- `.agent/rules/playwright_rules.md` — Playwright-specific locator rules
- `.agent/rules/selenium_rules.md` — Selenium-specific locator rules
- `.agent/rules/appium_rules.md` — Appium-specific locator rules