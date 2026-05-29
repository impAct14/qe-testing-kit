---
name: wb_auth_state
description: Persist Web Builder authenticated session bằng `playwright-cli state-save` / `state-load` (Microsoft Playwright Agent CLI v0.1.13). Mục tiêu — skip re-login cho mọi smoke / TC run sau lần login đầu, giảm thời gian setup và tránh rate-limit login endpoint. Reactive: chỉ re-login khi auth invalid.
---

# WB Auth State (Storage State Replay)

Mỗi lần daemon `playwright-cli open --headed` khởi động hoặc reset, browser context là blank → mọi cookie + localStorage WB session bị mất → workflow phải chạy lại full login flow (`goto $LOGIN_URL` → fill email → fill password → submit → wait redirect). Bước này tốn 5–10s mỗi run, fail nhiều khi mạng chậm, và spam login endpoint. Skill này dùng `state-save` / `state-load` (MS verb sẵn có) để cache auth context và replay ở các session sau.

---

## When to invoke

- **Fresh first-time setup**: Sau khi login WB thành công lần đầu (URL đã ở `$TEST_BUILDER_URL`, không bị redirect về `/login`) → gọi `state-save` để cache.
- **Mỗi session start (preferred path)**: Trước khi `playwright-cli goto $TEST_BUILDER_URL`, nếu file cache tồn tại → `state-load` để skip login.
- **Auth expired mid-run**: Khi sau `goto` bị redirect về login page (URL chứa `/login` / `/signin` / `/auth`) → fallback re-login + re-save cache.
- **Integration callers** (xem § Integration):
  - `execute_tc_for_block_wb` Bước 1 (Khởi tạo) — invoke `wb_auth_state` thay vì raw login flow.
  - `csv_tc_runner` — mỗi TC start bằng `goto $TEST_BUILDER_URL`; kèm `wb_auth_state` thì skip re-login giữa TC.

---

## Auth file path

Canonical: `qe-testing-kit/playwright-agent-cli/.cache/auth.json`

- Thư mục `.cache/` ở cấp `playwright-agent-cli/` (cùng level với `.env`), **không** check-in.
- File chứa cookie + localStorage + sessionStorage của WB origin (xem schema trong MS reference `references/storage-state.md`). Có thể leak session token → phải đảm bảo `.cache/` trong `.gitignore` trước khi save lần đầu (xem § Edge cases — Gitignore precondition).
- Đặt `.cache/` (không phải `.auth/` hay tên khác) để consistent với pattern Playwright ecosystem (`playwright/.cache/` đã có sẵn trong root `.gitignore` line ~70).

---

## Verb signature (MS CLI v0.1.13 — verified)

Quote từ `qe-testing-kit/playwright-agent-cli/docs/reference/ms-skills-inventory.md` line 25:

> `playwright-cli / storage-state` | "Manage cookies, localStorage, sessionStorage, and full browser storage state for auth replay." | `state-save`, `state-load`, `cookie-*`, `localstorage-*`, `sessionstorage-*` | `references/storage-state.md`

Exact syntax từ `references/storage-state.md` (path: `playwright-agent-cli/node_modules/@playwright/cli/skills/playwright-cli/references/storage-state.md`):

```bash
# Save current browser state to file (relative path OK; resolved from daemon CWD)
playwright-cli state-save .cache/auth.json

# Load state from file (cookies + localStorage + sessionStorage)
playwright-cli state-load .cache/auth.json
```

Notes:

- `state-save` (no filename) → auto-generates `storage-state-{timestamp}.json` ở daemon CWD. **Tránh** dạng auto trong skill này để filename predictable.
- `state-save <file>` sẽ overwrite atomically nếu file đã tồn tại.
- `state-load` **không** auto-reload page — phải `goto` ngay sau để cookie/localStorage apply.

---

## Workflow

Daemon đã `open --headed` xong (Bước 1 của `execute_tc_for_block_wb` set CSS viewport + OS window) trước khi vào workflow này.

### Step 1 — Check cache file existence

```bash
test -f qe-testing-kit/playwright-agent-cli/.cache/auth.json && echo "HAS_CACHE" || echo "NO_CACHE"
```

### Step 2a — Path A: Cache exists → load + verify

```bash
# Load cached state into current context
playwright-cli state-load .cache/auth.json

# Navigate to builder
playwright-cli goto "$TEST_BUILDER_URL"

# SPA redirect workaround (2026-05-25): WB Vue Router có thể auto-redirect về
# last-visited page lưu trong session cache sau state-load.
# Wait + verify URL stay; nếu drift → re-navigate.
playwright-cli run-code "async page => {
  await page.waitForTimeout(3000);
  const target = process.env.TEST_BUILDER_URL || '';
  const targetTail = target.split('/').slice(-2).join('/');
  const currentUrl = page.url();
  if (target && !currentUrl.includes(targetTail)) {
    console.warn('[wb_auth_state] SPA auto-redirected from target; re-navigating');
    await page.goto(target, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
  }
  return { url: page.url(), drift: !currentUrl.includes(targetTail) };
}"

# Verify NOT on login page — KIỂM TRA DOM, không chỉ URL (xem SPA quirk dưới)
playwright-cli eval "() => ({ url: location.href, hasLoginForm: !!document.querySelector('input[type=password]'), title: document.title })"
```

Expected: `{ "url": "<TEST_BUILDER_URL or subroute>", "hasLoginForm": false, "title": "Web Builder ..." }`.

**SPA auth quirk (verified 2026-05-21 smoke)**: WB là SPA, URL không thay đổi sang `/login` khi auth invalid — login gate render in-place tại cùng URL. URL regex `/login|signin|auth/` sẽ MISS. Phải check **DOM** (`!!document.querySelector('input[type=password]')`) hoặc **title** sau hydration. Nếu cần check ngay sau goto, đợi hydration xong (1-2s hoặc poll DOM) — pre-hydration frame có thể show "Sign in to the Mesbox Dashboard" rồi mới render builder canvas.

- Nếu `isLogin: false` → **DONE**, proceed với workflow caller (Bước 2+ của `execute_tc_for_block_wb`).
- Nếu `isLogin: true` → auth đã expire / token invalid → fallthrough Step 3 (fresh login).

### Step 2b — Path B: No cache → fresh login

Skip Step 2a, go to Step 3.

### Step 3 — Fresh login flow + cache

```bash
# Ensure .cache/ exists trước khi save (state-save không auto-create parent dir)
mkdir -p qe-testing-kit/playwright-agent-cli/.cache

# Navigate to login (hoặc TEST_BUILDER_URL — app sẽ redirect về login nếu unauthenticated)
playwright-cli goto "$TEST_BUILDER_URL"

# Snapshot to get refs for email/password/submit
playwright-cli snapshot

# Fill credentials (refs từ snapshot — không hardcode)
playwright-cli fill <ref-email> "$TEST_EMAIL"
playwright-cli fill <ref-password> "$TEST_PASSWORD"
playwright-cli click <ref-submit>

# Wait redirect away from /login (poll URL — KHÔNG sleep cứng)
# Loop: snapshot → eval URL → break khi không còn match /login/i
# (caller workflow chịu trách nhiệm poll; ví dụ wait tới khi `.w-builder__preview` xuất hiện)

# Verify đã ở builder
playwright-cli eval "() => ({ url: location.href, hasBuilder: !!document.querySelector('.w-builder__preview, #preview') })"
# Expected: { url: "<builder url>", hasBuilder: true }

# Save state để các session sau replay
playwright-cli state-save .cache/auth.json
```

### Step 4 — Retry budget

- Fresh login (Step 3) chỉ retry **tối đa 1 lần** sau khi Step 2a phát hiện auth invalid. Lần thứ 2 fail → escalate FAIL với reason `"wb_auth_state: fresh login failed after cache invalidation"`, attach snapshot + screenshot `fail_wb_auth_<timestamp>`.
- Không loop fix — login fail nhiều lần thường là credential sai / endpoint down / SSO unexpected — không phải workflow self-heal được.

---

## Edge cases

- **`.cache/` folder chưa tồn tại**: `state-save` sẽ fail nếu parent dir missing. Workflow Step 3 đã có `mkdir -p` precondition.
- **Gitignore precondition**: Trước commit đầu tiên có file SKILL này, verify `qe-testing-kit/playwright-agent-cli/.gitignore` (hoặc root `.gitignore`) có 1 trong các pattern: `.cache/`, `playwright-agent-cli/.cache/`, hoặc `*auth*.json`. Nếu không → add `.cache/` vào `playwright-agent-cli/.gitignore`. **KHÔNG** check-in `auth.json` — file chứa session token, là sensitive credential.
- **Auth expire mid-test (multi-TC run)**: `csv_tc_runner` chạy nhiều TC sequential; nếu session expire ở giữa run (vd TC #5/10 redirect về login sau `goto`), per-TC reset phải re-invoke `wb_auth_state` workflow Step 2a, fallthrough Step 3 khi cần. Retry budget 1 áp dụng per-TC, không per-run — TC #5 retry login OK thì TC #6 tiếp tục với cache mới.
- **SSO redirect (`mixc.co`)**: `TEST_BUILDER_URL` mặc định là `cc-dev.mixc.co/shopbase/storefronts/.../builder/...`. Nếu login bị redirect qua external SSO provider (vd Google/Microsoft auth), fresh login Step 3 sẽ fail vì không thể fill credential vào external domain. **TODO** — chưa support; khi gặp, document case trong `docs/project/RETRO.md` và defer skill này (workflow caller phải làm raw login thủ công). Detect bằng URL check sau click submit: nếu URL leave `cc-dev.mixc.co` → SSO branch.
- **Cookie expiry mismatch**: File `auth.json` lưu `expires` Unix timestamp. Nếu daemon system clock skew lớn so với server, cookie có thể bị browser reject ngay khi load. Đây là OS-level issue — defer, không workaround trong skill.
- **Storage state ↔ viewport interaction**: `state-load` **không** reset CSS viewport / OS window. Bước 1 (Khởi tạo) của `execute_tc_for_block_wb` (set window 1920×1080 + viewport 1920×1080) **phải chạy trước** `wb_auth_state`, không sau — `state-load` sau `resize` không revert size.
- **Iframe pointer fix re-inject**: Sau `goto` (Step 2a hoặc Step 3 cuối), preview iframe re-mount → caller PHẢI gọi `iframe_pointer_fix` SKILL trước khi tương tác với canvas. `wb_auth_state` không tự gọi `iframe_pointer_fix` (separation of concerns).

---

## Integration

- **`execute_tc_for_block_wb` Bước 1 (Khởi tạo)** — sau khi set viewport/window xong, thay vì raw login flow inline, invoke `wb_auth_state` workflow. Caller pseudocode:

  ```
  1. open --headed
  2. CDP setWindowBounds 1920×1080
  3. resize 1920 1080
  4. verify viewport == 1920×1080
  5. INVOKE wb_auth_state  # ← replaces raw login section
  6. INVOKE iframe_pointer_fix
  7. proceed with TC steps
  ```

- **`csv_tc_runner`** — Mỗi TC reset state bằng `playwright-cli goto $TEST_BUILDER_URL` (theo CLAUDE.md "TC isolation reset"). Nếu `wb_auth_state` đã set state ở session-start, `goto` sẽ stay logged in (cookie attached). Không cần re-invoke `wb_auth_state` per-TC trừ khi Step 2a verify fail mid-run (xem Edge cases — Auth expire mid-test).

---

## Reference

- MS CLI inventory: [`playwright-agent-cli/docs/reference/ms-skills-inventory.md`](../../../docs/reference/ms-skills-inventory.md) line 25 — `playwright-cli / storage-state` skill row.
- MS verb reference: `playwright-agent-cli/node_modules/@playwright/cli/skills/playwright-cli/references/storage-state.md` — § "Storage State" + § "Common Patterns / Authentication State Reuse".
- Skill mapping decision: [`playwright-agent-cli/docs/design/skill-mapping.md`](../../../docs/design/skill-mapping.md) — DECISIONS section, P2 candidate `wb_auth_state` (RETRO #9, STILL-OPEN #3).
- Env vars: `playwright-agent-cli/.env.example` → `TEST_EMAIL`, `TEST_PASSWORD`, `TEST_BUILDER_URL`.
- Caller skills: [`execute_tc_for_block_wb/SKILL.md`](../execute_tc_for_block_wb/SKILL.md) Bước 1, [`csv_tc_runner/SKILL.md`](../csv_tc_runner/SKILL.md) § Preconditions.
- Related: [`iframe_pointer_fix/SKILL.md`](../iframe_pointer_fix/SKILL.md) — invoke sau `wb_auth_state` để re-prime canvas.
