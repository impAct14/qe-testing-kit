---
name: csv_tc_runner
description: Orchestrate CSV test-case execution — parse → per-step plan → invoke verb → verify → record. Drives one block test suite end-to-end.
---

# CSV TC Runner

End-to-end orchestrator: nhận một file CSV test-case của Web Builder block, parse từng dòng, plan action cho mỗi step, gọi `playwright-cli` verb tương ứng, verify, ghi kết quả ra TOML report. Đây là entry point khi user yêu cầu "chạy CSV block X" hoặc "execute test cases for block X".

---

## Inputs

| Input            | Required | Notes                                                                                                                                                    |
| ---------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--csv <path>`   | yes      | Đường dẫn tới CSV TC, ví dụ `qe-testing-kit/test_cases/testcases_block_divider.csv`.                                                                     |
| `--block <name>` | yes      | Block name không ghi hoa (ví dụ `divider`). Dùng cho selector `[data-testid="<name>"]` và `[data-block-component="<name>"]`.                             |
| `.env`           | yes      | File `qe-testing-kit/playwright-agent-cli/.env` phải có: `TEST_BUILDER_URL`, `TEST_EMAIL`, `TEST_PASSWORD`, `TEST_SF_URL`. Nếu thiếu → STOP, không chạy. |

---

## Workflow (per TC)

1. **Pre-condition**:
   - Verify daemon đang chạy (`playwright-cli list` hoặc tương đương). Nếu chưa → start `playwright-cli open --headed` với URL `TEST_BUILDER_URL`.
   - Resize viewport: `playwright-cli resize 1920 1080`.
   - Login nếu chưa auth: `playwright-cli fill <email-ref> $TEST_EMAIL`, `playwright-cli fill <pass-ref> $TEST_PASSWORD`, `playwright-cli click <submit-ref>`. (Nếu có `state-save`/`state-load` cho auth state, replay — xem SKILL `wb_auth_state` khi có.)
   - Wait WB load xong (Layer panel + Preview hiển thị).
   - Inject Iframe Fix (SKILL `iframe_pointer_fix`).
   - Cleanup: tìm `[data-block-component="<block>"]` trong `#preview`; nếu có → delete via Quick Bar + Save + chờ SKILL `save_spinner_wait`.
   - Drag-add block via SKILL `drag-drop-block` (lần đầu, dùng làm pre-condition cho hầu hết TC).

2. **For each step trong TC**:
   1. `playwright-cli snapshot` (top frame) — lấy summary ref-indexed (~50–300 lines). KHÔNG paste full YAML vào prompt — full YAML được cache vào disk; nếu cần detail, đọc cached YAML qua Read tool hoặc grep.
   2. Decide ONE action từ step text + snapshot (locator priority: role → text → testid → css). Format locator spec:
      ```
      role=button[name=Save]            preferred — semantic
      text=Save                         contains-match by visible text
      label=Email                       form label
      placeholder=Search products…      input placeholder
      testid=submit-btn                 data-testid
      .css-class > button[type=submit]  raw CSS / xpath (last resort)
      ```
   3. Invoke verb tương ứng:
      - Click/Hover/Fill: `playwright-cli click|hover|fill <ref-or-selector>` (target accepts ref hoặc unique selector positional).
      - Drag-add: follow SKILL `drag-drop-block`; invoke the documented `playwright-cli run-code` mouse sequence, not `playwright-cli drag`.
      - Sidebar input: `playwright-cli fill <input-ref> <v>`.
      - Toggle: `playwright-cli click <switch-ref>` (`.w-builder__switch`).
      - Color picker: open via click, `playwright-cli fill <hex-input-ref> <hex>`.
      - Mobile toggle: `playwright-cli click <mobile-icon-ref>` (hoặc `resize`).
      - Save: `playwright-cli click <save-ref>` → SKILL `save_spinner_wait`.
      - SF verify: `playwright-cli tab-new $TEST_SF_URL` → wait load → `eval` computed CSS → assert → `tab-close`.
   4. Re-`snapshot` to verify expected state change. Verify CSS / DOM thay vì pixel khi có thể (DOM-first rule).
   5. If assertion fail → `playwright-cli screenshot fail_<TC>_step<N>` và retry với locator khác (xem Loop control).
3. **Post-TC cleanup** (trừ TC cuối nếu là Delete case): delete block via Quick Bar + Save + chờ spinner; re-inject iframe fix nếu cần.

---

## Loop control (HARD CAPS — không được vi phạm)

- **Self-fix attempts per step**: tối đa **3**. Mỗi attempt thử locator/strategy khác (ví dụ: role → text → testid → css).

  **Sau attempt #3 fail — HARD STOP rule**:
  1. **DỪNG NGAY** mọi tool call cho step đó. **KHÔNG** chạy thêm Bash để check console log, **KHÔNG** snapshot/eval thêm để "investigate root cause", **KHÔNG** thử variant kỹ thuật khác (vd "thử CDP", "thử run-code thay click"). Đây là **rule cứng** — investigation là việc của Dev offline, không phải AI trong run.
  2. Mark step FAIL với:
     - `reason`: 1 dòng tóm tắt error message của attempt #3 (raw, không paraphrase)
     - `last_invoke`: command + args của attempt #3
     - `screenshot_path`: nếu có
  3. **Embed entry vào per-run action-log § Loop-fix events** (xem § Per-run log embedding) theo format:
     ```
     ## <TC_ID> step <N> — FAIL after 3 attempts (timestamp)
     step_text: <raw step text từ CSV>
     attempts:
       1. <invoke args> → <error 1 dòng>
       2. <invoke args> → <error 1 dòng>
       3. <invoke args> → <error 1 dòng>
     hypothesis (1-2 dòng AI guess root cause, KHÔNG verify):
       <text>
     ```
  4. **Skip sang TC tiếp theo** (hoặc STOP toàn suite nếu chỉ 1 TC). KHÔNG tiếp tục step khác trong cùng TC nếu step quan trọng (vd drag-add fail → không verify settings được).

  **Anti-pattern (vi phạm hard cap)**:
  - ❌ "Để tôi check console log xem có hint gì" — KHÔNG, log đã đủ trong attempt history
  - ❌ "Thử thêm 1 variant nữa cho chắc" — KHÔNG, cap 3 là cứng
  - ❌ "Để tôi debug DOM xem state thật ra sao" — KHÔNG, Dev sẽ làm offline khi đọc log
  - ✅ Hành động duy nhất sau attempt #3 fail: ghi log + mark FAIL + next TC/STOP

- **Timeout per step**: 60s. Nếu một step quá 60s không tiến triển → mark SKIP với reason `"Timeout: <step text>"` và move on.
- **Consecutive SKIP threshold**: nếu 3 TC consecutive bị SKIP → STOP toàn bộ run và report (nhiều khả năng là setup issue — `.env`, login, daemon — không phải per-TC).
- **Stale Element**: nếu click không có hiệu lực hoặc element detached, re-inject `iframe_pointer_fix` rồi `snapshot` lại để lấy ref mới — tính là 1 attempt trong 3.

---

## Evidence capture on FAIL

Mỗi step FAIL (attempt N với N ≥ 1) → MUST capture evidence trước khi retry:

1. **Screenshot**:

   **Filename pattern (BẮT BUỘC)**:

   ```
   <YYYYMMDDTHHMMSS>_step<N>(_attempt<M>)?_<event>.png
   ```

   Regex enforced: `^\d{8}T\d{6}_step\d+(_attempt\d+)?_[a-z_]+\.png$`

   Examples:
   - `20260522T162840_step18_settings_verified.png` ✓ (step + event, no attempt for non-fail)
   - `20260522T095257_step3_attempt1_fail.png` ✓ (step + attempt + fail event)
   - `20260522T162840_step_settings_verified.png` ✗ (THIẾU step number — invalid)
   - `screenshot_settings.png` ✗ (THIẾU timestamp + step — invalid)

   **Command**:

   ```js
   await page.screenshot({
   	path: 'logs/action-logs/screenshots/<filename>.png',
   });
   ```

   **KHÔNG dùng**: `playwright-cli screenshot <path>` — positional arg interpreted as CSS selector (verified Sonnet SC-2 2026-05-22). Always use `run-code` với `page.screenshot({ path })`.

   **Anti-pattern**:
   - KHÔNG bỏ step number trong filename — retro skill cần map screenshot → step
   - KHÔNG dùng underscores trong event part (vd `step1_attempt3_fail_after_drag.png` confusing) — use single event token
   - KHÔNG ghi vào `.cache/` hoặc folder khác — always `logs/action-logs/screenshots/`

2. **DOM snapshot**:

   **For cross-origin iframes** (vd `#preview` of SF subdomain) — capture inside `run-code`, return payload, write từ orchestration layer:

   ```js
   // Inside playwright-cli run-code (ESM context — no fs access)
   const html = await page
   	.frameLocator('#preview')
   	.locator('body')
   	.evaluate((body) => body.outerHTML);
   return { dom: { frame: '#preview', html } };
   ```

   Then từ shell (orchestration):

   ```bash
   playwright-cli run-code "..." > /tmp/_runcode_out.json
   # extract `.dom` field + write
   jq -r '.dom' /tmp/_runcode_out.json > logs/action-logs/dom/<ts>_step<N>_attempt<M>_fail.json
   ```

   **For same-origin DOM** (top frame) — same pattern:

   ```js
   return { dom: { frame: 'top', html: document.documentElement.outerHTML } };
   ```

   **Anti-pattern**:
   - KHÔNG dùng `require('fs').writeFileSync(...)` / `import('fs')` trong `run-code` — context là ESM sandbox, không có Node.js core module access. Verified FAIL `ReferenceError: require is not defined` (SC-4 run `20260525T120723`). Pattern đúng: `return` payload → orchestration layer write file.
   - KHÔNG dùng `iframe.contentDocument.documentElement.outerHTML` cho cross-origin `#preview` — SOP blocks → returns null hoặc throws. Always use `frameLocator.evaluate` cho iframe content.

3. **Console messages last 5s before fail**:

   **Setup (once per TC run)** — subscribe to console events at TC start:

   ```js
   // In csv_tc_runner orchestration, after daemon start before first step:
   const consoleBuffer = [];
   page.on('console', (msg) => {
   	consoleBuffer.push({
   		ts: Date.now(),
   		type: msg.type(),
   		text: msg.text(),
   		location: msg.location(),
   	});
   	// Keep only last 100 messages OR last 30s — prune older
   	const cutoff = Date.now() - 30000;
   	while (
   		consoleBuffer.length > 100 ||
   		(consoleBuffer.length > 0 && consoleBuffer[0].ts < cutoff)
   	) {
   		consoleBuffer.shift();
   	}
   });
   ```

   **On step FAIL** — extract last 5s + return (orchestration writes file):

   ```js
   const failAt = Date.now();
   const last5s = consoleBuffer.filter((m) => m.ts >= failAt - 5000);
   return {
   	console: { window_ms: 5000, captured_at: failAt, messages: last5s },
   };
   ```

   Orchestration layer pipes stdout JSON → `logs/action-logs/console/<ts>_step<N>_attempt<M>_fail.json` (same `jq` extract pattern as DOM snapshot).

   **Alternative (if page.on not available trong CLI run-code context)**: use CDP `Runtime.consoleAPICalled` via `page.context().newCDPSession(page)`:

   ```js
   const cdp = await page.context().newCDPSession(page);
   await cdp.send('Runtime.enable');
   cdp.on('Runtime.consoleAPICalled', (evt) =>
   	consoleBuffer.push({ ts: evt.timestamp, type: evt.type, args: evt.args }),
   );
   ```

   **Anti-pattern**: KHÔNG `import('chrome-remote-interface')` trong `run-code` — ESM blocked. KHÔNG capture console reactively post-fail (event đã đi qua, buffer rỗng) — phải subscribe TRƯỚC khi step run.

After HARD STOP (attempt 3 fail), evidence paths recorded in action-log § Evidence captures section.

Folders `logs/action-logs/{screenshots,dom,console}/` đã exist; nếu missing → create via `mkdir -p`.

---

## HARD STOP auto-classification

Sau HARD STOP (3-attempt cap exhausted), AI MUST classify failure pattern trước khi mark FAIL:

### Pattern A — Discovery/Automation problem

Signals:

- Selector miss / timeout chờ element xuất hiện
- Coord-based action không trigger event
- Cross-iframe communication fail
- Auth state expired

→ Action: log to action-log § Loop-fix events với `status: pending`. Retro skill sẽ process.

### Pattern B — App bug candidate

Signals:

- Element có trong DOM nhưng `getBoundingClientRect() = {width: 0, height: 0}` (render-collapsed)
- Element selector matches NHƯNG `offsetParent === null` (display:none parent)
- Expected element completely missing from DOM khi page state đúng spec
- Visual UI behavior diverges from CSV expected (silent mutation, missing warning)

→ Action:

1. Log to action-log § Loop-fix events
2. **Auto-create app-bug candidate**: `docs/app-bugs/BUG-NNN_<slug>.md` với `status: needs_user_verify` theo template `docs/specs/app-bug-template.md`
3. Link evidence (screenshot/DOM/console) vào BUG file
4. **KHÔNG pause run** — continue/SKIP next TC. User verify sau qua `/retro-skill-improve` Phase 0.

### Pattern C — Setup cascade fail

Signals: viewport / auth / daemon issue → 3 TC liên tiếp fail same way

→ Action: STOP toàn run, escalate user (env issue).

## Anti-pattern HARD

- KHÔNG pause run hỏi user verify ngay khi fail — auto-classify + log, verify deferred to pre-retro
- KHÔNG auto-mark BUG status=open — phải `needs_user_verify` chờ user confirm
- KHÔNG skip evidence capture — required cho user verify sau
- KHÔNG investigate root cause của Pattern B trong cùng run (HARD STOP rule)

---

## Timing measurement (per TC)

Mục đích: capture per-TC duration + loop iteration count để feed vào **model tiering benchmark** (Opus 4.7 vs MiMo vs Gemini — Topic 4). Bắt buộc cho mọi run từ giờ.

Rule:

- **Trước mỗi TC** (sau pre-condition, ngay trước step 1): capture `t_start = Date.now()`.
- **Khởi tạo** `loop_iterations = 0` cho TC này. Mỗi lần một step thực hiện self-fix attempt (retry locator khác / re-snapshot do stale element / etc.) → `loop_iterations += 1`. Attempt đầu tiên (PASS lần đầu) KHÔNG tính — chỉ đếm các attempt thêm. TC PASS sạch lần đầu → `loop_iterations = 0`.
- **Sau mỗi TC** (PASS/FAIL/SKIP, sau post-TC cleanup): capture `t_end = Date.now()`, compute `duration_ms = t_end - t_start`.
- Push values vào TestCaseResult object kèm `id`/`scenario`/`result`/`note`:
  ```ts
  results.push({
  	id: tc.id,
  	scenario: tc.scenario,
  	result: 'PASS',
  	note: '...',
  	duration_ms: t_end - t_start,
  	loop_iterations: attemptCount,
  });
  ```
- `toml-reporter` sẽ ghi 2 field này ra report (xem section "TOML output" + `toml-reporter.ts`). Cả 2 field là optional — TC nào chưa capture được sẽ skip field, không break schema cũ.

Anti-pattern:

- ❌ Capture `t_start` ở pre-condition (login + drag-add lần đầu) → inflate duration của TC đầu tiên. `t_start` PHẢI ở đầu step 1 của riêng TC đó.
- ❌ Đếm cả attempt PASS lần đầu vào `loop_iterations` → mọi TC sẽ có ≥1, mất signal.

---

## Action log per TC (BẮT BUỘC, observability requirement)

Mỗi TC run **MUST** tạo 1 file action-log markdown ghi chi tiết per-step. Format spec: `docs/specs/action-log-format.md` (template + anti-pattern).

**Path naming**: `logs/action-logs/<YYYYMMDDTHHMMSS>_action_log_<tc_id>_<ai_short>.md`

- Timestamp format `YYYYMMDDTHHMMSS` (compact ISO, no underscores between date/time, no `Z`).
- `<ai_short>` examples: `opus-cli`, `mimo-cli`, `mimo-mcp`, `sonnet-cli`, `gemini-ag`

**YAML frontmatter (BẮT BUỘC)** — top of file:

```yaml
---
status: pending
run_id: <YYYYMMDDTHHMMSS>_<tc_id>_<ai_short>
processed_at: ''
processed_by: ''
---
```

**Append step-by-step trong khi chạy** (resilient nếu crash), không phải write 1 lần ở cuối.

### Live progress + planned steps (BẮT BUỘC — 2026-05-26)

Trước khi chạy step đầu tiên:

1. Build step plan từ CSV `step_action` + required pre-conditions (daemon/auth/viewport/iframe/baseline/drag-add nếu TC pre-condition cần block).
2. Print ra user-visible output:
   ```
   Planned steps for <tc_id> (<N> steps):
   0. Setup — daemon/auth/viewport/iframe/baseline
   1. <step title>
   2. <step title>
   ```
3. Write cùng plan vào action-log section `## Planned steps` trước `## Setup` / `## Steps`.

Trong khi chạy:

- Before each step/pre-step: print `RUNNING Step <i>/<N> — <step title>`.
- On retry: print `RETRY Step <i>/<N> attempt <m>/3 — <reason>`.
- After action-log append for that step: print `PASS|FAIL|SKIP Step <i>/<N> — <short evidence/reason>; action-log updated: <path>`.

Anti-pattern:
- KHÔNG chạy silent nhiều phút khi user cần monitor Chrome UI.
- KHÔNG chỉ ghi progress vào chat mà quên action-log; chat progress là realtime monitor, action-log mới là audit trail.
- KHÔNG combine planned steps khi ghi actual steps (`Step 1 & 2`) — planned step count phải map được sang actual step blocks.

**Reference từ TOML** ở `[info]` section:

```toml
[info]
...
action_log = "logs/action-logs/<YYYYMMDDTHHMMSS>_action_log_<tc_id>_<ai_short>.md"
```

⚠️ **MANDATORY content** (theo spec):

- Setup verifications (viewport, auth, iframe fix, baseline) — mỗi item 1 row với evidence
- Steps — **mỗi major step 1 entry** với: tool invoked + args + `Selector:` field (locator dùng) + result + evidence + duration. Khi FAIL/RETRY → thêm `stderr:` field (raw error 1 dòng).
- Verifications — **per assertion** (vd 8 default settings = 8 row, không gộp 1 dòng)
- `## Verifications` chỉ được write sau khi đã append xong toàn bộ step/pre-step blocks; không append Step mới sau section này
- Header `Loop iterations` trong action-log MUST equal TOML `[[test_cases]].loop_iterations` cho cùng TC
- Embedded sections (xem § Per-run log embedding):
  - `## Self-correction events`
  - `## Loop-fix events`
  - `## Evidence captures`
- SF cross-frame verify (nếu có)

**Per-step entry example**:

```
### Step 3 — Click Save button — PASS (attempt 2/3)
Tool: playwright-cli click
Args: role=button[name=Save]
Selector: role=button[name=Save]
Duration: 1240ms
Evidence: logs/action-logs/screenshots/20260522T091230_step3_attempt2_ok.png
stderr (attempt 1): TimeoutError: locator.click: Timeout 30000ms exceeded
```

**Anti-pattern (vi phạm spec)**:

- ❌ Tổng kết "All N items verified" trong 1 dòng — phải split per item với evidence riêng
- ❌ Skip step bash đã invoke
- ❌ Hide retry (RETRY → PASS attempt 2/3 phải ghi rõ)
- ❌ Write log 1 lần cuối — phải append realtime
- ❌ Skip `Selector:` hoặc `stderr:` field khi FAIL/RETRY

Mục đích: audit AI work + training data cho retro + fair compare giữa model. Pilot v1 button (MiMo + Sonnet) trước miss action-log → không verify được "AI actually verified hay bluff PASS". Bắt đầu 2026-05-22 mandate.

### MUST log ALL retry attempts (BẮT BUỘC)

KHÔNG được skip log retry nếu cuối cùng có 1 approach work. Mỗi attempt:

- Khác command (vd `--filename=A.js` → `--filename=B.js`) → log 1 SC event riêng
- Khác argument (vd `playwright-cli drag e1 t1` → `drag e2 t1`) → log 1 SC event riêng
- Khác approach (vd file-based → inline) → log 1 SC event riêng

Format mỗi SC event:

```yaml
### SC-N — Step <N>: <title>
- **category**: cli-syntax | tool-misuse | domain-knowledge | other
- **tried**: `<exact command attempted>`
- **failed_error**: `<exact error message or symptom>`
- **corrected_to**: `<command đã work>` (chỉ điền nếu attempt tiếp theo work; nếu đây là attempt cuối FAIL → để empty)
- **proposed_fix**: `<1-2 sentence SKILL improvement suggestion>`
- **handled_by**: ""
```

#### Anti-pattern (HARD)

- KHÔNG gộp 3 retry attempts vào 1 step "PASS với approach Y"
- KHÔNG skip log khi attempt fail nhanh (vd ENOENT trong < 1s) — vẫn phải log
- KHÔNG log attempts giống hệt nhau (dedup chỉ khi exact same command + same error)
- KHÔNG log "lúc đầu confused" — chỉ log những attempts thực sự executed (có command + error/result)

#### Why mandatory

Retro skill scan SC events để phát hiện pattern lặp → propose SKILL improvement. Nếu retry không log → pattern invisible → SKILL không được fix → AI cứ lặp lại lỗi.

#### Example — path resolution drift (2026-05-24 evidence)

Sonnet trying inject iframe_pointer_fix script:

WRONG action-log (đã xảy ra):

```
### Step 2 — Iframe pointer fix
- Tool invoked: playwright-cli eval "() => document.querySelector('#preview').style.pointerEvents = 'auto'"
- Result: PASS
```

(Missed 3 retries before final inline approach.)

CORRECT action-log:

```
### Step 2 — Iframe pointer fix

- Tool invoked (attempt 1): playwright-cli run-code --filename=../.agent/skills/iframe_pointer_fix/fix.js
- Selector: N/A
- Result: FAIL
- stderr: Error: ENOENT '/Users/.../sbase-ai/qe-testing-kit/.agent/skills/iframe_pointer_fix/fix.js'
- Duration attempt 1: ~1s

- Tool invoked (attempt 2): playwright-cli run-code --filename=qe-testing-kit/.agent/skills/iframe_pointer_fix/fix.js
- Result: FAIL
- stderr: Error: ENOENT '/Users/.../playwright-agent-cli/qe-testing-kit/.agent/skills/iframe_pointer_fix/fix.js'
- Duration attempt 2: ~1s

- Tool invoked (attempt 3): playwright-cli run-code --filename=../../.agent/skills/iframe_pointer_fix/fix.js
- Result: FAIL
- stderr: Error: ENOENT '/Users/.../sbase-ai/.agent/skills/iframe_pointer_fix/fix.js'
- Duration attempt 3: ~1s

- Tool invoked (attempt 4 — fallback inline): playwright-cli run-code "async page => { await page.evaluate(...) }"
- Result: PASS
- Evidence: document.querySelector('#preview').style.pointerEvents === 'auto'
- Duration attempt 4: ~1s

## Self-correction events

### SC-1 — Step 2: Path resolution drift cho fix.js
- category: tool-misuse
- tried: --filename với 3 path khác nhau (`.agent/...`, `qe-testing-kit/.agent/...`, `../../.agent/...`)
- failed_error: ENOENT — all 3 paths resolve sai CWD
- corrected_to: Bỏ --filename, inline JS trực tiếp vào run-code
- proposed_fix: "Bỏ file fix.js dependency, SKILL iframe_pointer_fix chỉ document inline approach"
- handled_by: ""
```

---

## Per-run log embedding (replaces global logs)

DEPRECATED — Do NOT write to `docs/self-correction-log.md` or `docs/loop-fix-log.md`. Those files moved to `docs/archive/legacy-logs/` (frozen historical).

NEW — All failure events embedded inside per-run action-log file at:

```
logs/action-logs/<YYYYMMDDTHHMMSS>_action_log_<tc>_<ai>.md
```

YAML frontmatter (BẮT BUỘC):

```yaml
---
status: pending
run_id: <YYYYMMDDTHHMMSS>_<tc>_<ai>
processed_at: ''
processed_by: ''
---
```

Sections embedded in action-log:

- `## Self-correction events` — syntax X fail → Y pass entries
- `## Loop-fix events` — HARD STOP after 3 attempts entries
- `## Evidence captures` — paths to screenshot/DOM/console

Format spec: `docs/specs/action-log-format.md`

### Domain probes (NEW 2026-05-24)

Per-step action-log MAY include optional `Domain probes:` field if AI phải explore UI để hiểu cách tương tác (NOT retry vì error).

Khi nào log:

- AI thử nhiều locator/action sequence để discover UI structure
- AI infer behavior từ DOM state changes (vd "Quick Bar mounts after click, not on hover")
- AI hit pre-condition lock (vd "Override toggle needs active theme")

Khi nào KHÔNG log:

- Plain syntax retry (`testid=` engine miss) → log as Self-correction category=cli-syntax
- Selector fallback (`.cls` miss → `[data-testid]`) → Self-correction category=tool-misuse

Format:

    - **Domain probes** (optional):
      - probe 1: <action> → <observation>
      - inference: <conclusion>

### Self-correction event category (NEW 2026-05-24)

Mỗi SC event MUST có `category` field:

- `cli-syntax` — wrong CLI verb/flag/selector syntax
- `tool-misuse` — right syntax wrong tool
- `domain-knowledge` — lacking app UI knowledge
- `other` — edge case

Retro Phase A filter by category để route appropriate fix:

- `cli-syntax` → update SKILL examples
- `tool-misuse` → update SKILL decision gate
- `domain-knowledge` → flag for STILL-OPEN.md #2.5 evaluation (wb-ui-map needed?)
- `other` → user review

---

## Session-level metadata capture (BẮT BUỘC, không phải optional)

Mục đích: capture session-level timing + AI metadata để feed vào model tiering benchmark (Topic 4 — Opus 4.7 vs MiMo vs Gemini) + so sánh 3 tools (AG / MCP / CLI).

⚠️ **MUST capture** — KHÔNG skip. Pilot v1 block_button (2026-05-21) bị miss timing fields → không so sánh được wall-clock với pilot khác. Lần này MUST follow đầy đủ:

- `timestamp_start` ghi NGAY khi bắt đầu run (trước cả pre-condition của TC đầu)
- `timestamp_end` ghi SAU KHI tất cả TC done, TRƯỚC writeReport
- `total_duration_ms` = `Date.parse(end) - Date.parse(start)`
- Per-TC `duration_ms` cũng MUST capture mỗi TC (xem § Timing measurement above)

Anti-pattern: bỏ qua field timing vì "không liên quan TC pass/fail" — sai. Timing là dữ liệu primary của benchmark, không phải nice-to-have.

**Bắt đầu run** (trước pre-condition của TC đầu tiên): capture vào `ReportInfo` object (top-level fields của `Report`).

**AI auto-introspect** (KHÔNG yêu cầu env var, AI tự fill từ context):

- `timestamp_start = new Date().toISOString()`
- `ai_client` — AI biết client của mình:
  - Có tool `Bash`, `Read`, `Edit`, `Write`, `Agent` → **`"Claude Code"`**
  - Có tool `browser_subagent` → **`"Antigravity"`**
  - Có tool `mcp__playwright__*` (chỉ MCP, không có Bash native) → **`"Claude (MCP-only client)"`**
  - Khác → AI write best guess + flag note
- `ai_model` — AI biết model của mình từ system prompt:
  - Claude session: nội dung "You are powered by the model named ..." → extract model ID (vd `"claude-opus-4-7"`, `"claude-sonnet-4-6"`, `"claude-haiku-4-5"`)
  - Gemini / GPT / khác: tương tự
- `ai_effort` — derive from model + client convention:
  - Claude Code Opus 4.7 default → **`"xhigh"`**
  - Claude Code Sonnet 4.6 default → **`"high"`**
  - Override nếu user set custom effort
- `ai_provider` — derive từ model name:
  - `claude-*` → **`"Anthropic"`**
  - `gemini-*` → **`"Google"`**
  - `gpt-*` → **`"OpenAI"`**
  - `qwen-*`, `mimo-*` → **`"Alibaba"` / `"Xiaomi"`**

**Override qua env var (fallback)** — chỉ khi AI không tự knows (vd AI chạy direct API không có system prompt):

- `process.env.AI_CLIENT` override `ai_client`
- `process.env.AI_MODEL` override `ai_model`
- `process.env.AI_EFFORT` override `ai_effort`
- `process.env.AI_PROVIDER` override `ai_provider`

Priority: env var > AI introspect > fallback default `"Claude Code"` / `"claude-opus-4-7"` / `"xhigh"` / `"Anthropic"`.

**Cuối run** (sau khi tất cả TC done, trước khi gọi `writeReport`):

- `timestamp_end = new Date().toISOString()`
- `total_duration_ms = Date.parse(timestamp_end) - Date.parse(timestamp_start)`

**Token usage**:

- Nếu AI client (Claude Code) expose token count qua env var hoặc API → capture cuối run vào `prompt_tokens`, `completion_tokens`, `total_tokens`.
- Nếu không có → để `undefined` (optional, `toml-reporter` sẽ skip rendering — không ghi key vào TOML).
- **TODO**: hiện tại Claude Code chưa expose token count realtime cho subagent. Defer mechanism này — khi nào CLI/SDK có hook báo token, plumb thẳng vào ReportInfo. Trong khi đó để undefined.

**User chạy benchmark khác model**:

```bash
AI_MODEL="claude-sonnet-4-6" AI_EFFORT="medium" npm run tc:divider
AI_MODEL="gemini-2.5-pro" AI_PROVIDER="Google" npm run tc:divider
AI_CLIENT="Antigravity" AI_MODEL="claude-opus-4-7" npm run tc:divider
```

Anti-pattern:

- ❌ Hardcode model name trong code thay vì đọc env → mất khả năng benchmark.
- ❌ Reset `timestamp_start` giữa run → `total_duration_ms` sẽ chỉ tính TC cuối.

---

## Pre-report validation (BẮT BUỘC — 2026-05-26)

Trước khi finalize TC result + write TOML report + SendMessage orchestrator, run self-check action-log compliance per `docs/specs/action-log-format.md`:

### Required field check (per-step)

Đối với mỗi step trong action-log:

- ✓ `Tool invoked:` field present + non-empty (exact bash command)
- ✓ `Selector:` field present (raw selector string hoặc "N/A" cho non-DOM step)
- ✓ `Result:` field present (PASS | FAIL | RETRY → PASS | SKIP)
- ✓ `Duration:` field present (`~Ns` format)

Conditional:

- ✓ `stderr:` present nếu Result = FAIL hoặc RETRY (omit cho PASS clean)
- ✓ `Args:` present nếu Tool có args (omit cho trivial verb)
- ✓ `Evidence:` present cho verify step (omit cho pure setup step)

### Action-log structure check

- ✓ YAML frontmatter present (status, run_id, processed_at, processed_by)
- ✓ Header info: Run ID, TC, AI, Tool layer (CLI/MCP/AG), Started, Ended, Total, Result, Loop iterations
- ✓ Setup table: 5 items (OS window, CSS viewport, Auth, Iframe pointer fix, Baseline snapshot)
- ✓ Verifications table per assertion (Property | Expected | Actual | Source | Status)
- ✓ Self-correction events section (literal "None" nếu không có)
- ✓ Loop-fix events section (literal "None" nếu không có)
- ✓ Evidence captures section (paths hoặc "N/A")
- ✓ Closing: daemon close + state saved + report TOML path

### PASS criteria check (strict)

Trước khi set Result = PASS, verify:

1. ALL rows trong Verifications table có Status: yes
2. Cross-frame SF verify (nếu TC require): SF computed style match WB sidebar value
3. KHÔNG có anomaly chưa explain (vd "block not found", "cache delay", "timeout") — anomaly = FAIL hoặc SKIP với reason explicit

Nếu vi phạm → set Result = FAIL hoặc SKIP với skip_reason. KHÔNG mark PASS soft.

### Anti-pattern report (HARD)

- KHÔNG report PASS khi action-log violate Required field check — invalid log
- KHÔNG combine multi-step (vd "Step 1 & 2: Add Divider + Verify defaults") — anti-pattern documented action-log-format.md
- KHÔNG misuse Domain probes field cho simple result — chỉ log probes khi explore UI behavior
- KHÔNG skip Self-correction events khi self-fix work (retro evidence button TC_02 2 FAIL drag không log SC events → discipline gap)

### Concrete bash validation snippet (BẮT BUỘC chạy pre-submit)

Trước khi flip run state to complete, run bash check trên action-log (paste vào Bash tool, replace `$LOG`):

```bash
LOG=logs/action-logs/<filename>.md

# PASS criterion: no negative qualifiers when Result=PASS
if grep -q "^\*\*Result\*\*: PASS" "$LOG"; then
  grep -nE "(not found|cache/delay|unverified|assume|should be|likely)" "$LOG" && echo "VIOLATION: negative qualifier in PASS run"
fi

# Retry chain mandate: N attempts → N-1 SC entries (per log-format.md § Per-attempt mandate)
ATTEMPTS=$(grep -cE "attempt [2-9]\b" "$LOG")
SC_COUNT=$(grep -cE "^### (SC-[0-9]|entry-)" "$LOG")
if [ "$ATTEMPTS" -gt 0 ] && [ "$SC_COUNT" -lt "$ATTEMPTS" ]; then
  echo "VIOLATION: $ATTEMPTS inline attempts but only $SC_COUNT SC entries (need ≥$ATTEMPTS-1)"
fi

# Mandatory sections present
for s in "## Self-correction events" "## Loop-fix events" "## Closing"; do
  grep -q "$s" "$LOG" || echo "VIOLATION: missing section $s"
done

# Header block 9 keys check
for k in "Run ID" "TC" "AI" "Tool layer" "Started" "Ended" "Total" "Result" "Loop iterations"; do
  grep -q "\*\*${k}\*\*:" "$LOG" || echo "VIOLATION: missing header key '$k'"
done

# YAML frontmatter 4 fields
head -10 "$LOG" | grep -q "status: pending" || echo "VIOLATION: frontmatter status missing"
head -10 "$LOG" | grep -q "run_id:" || echo "VIOLATION: frontmatter run_id missing"
```

→ Zero violations output = safe to SendMessage orchestrator + write TOML. Else fix log first.

→ Action-log quality = tool-checkable property (bash grep), NOT discipline property. Closes Gemini structural gaps + Sonnet missing-SC gaps deterministically.

→ Validation fail → log warning vào action-log § Closing + still write TOML (don't block forever), nhưng flag report TOML field `validation_warning: true` để retro Phase A detect + downgrade Result PASS → FAIL nếu PASS criterion violation.

---

## Output

- Mỗi TC append vào in-memory result array với fields: `id`, `scenario`, `result` (`PASS`/`FAIL`/`SKIP`), `note`, optional `screenshot_path`, optional `retry_count`, optional `duration_ms` (NEW), optional `loop_iterations` (NEW — xem "Timing measurement").
- Final step gọi `toml-reporter` từ `qe-testing-kit/playwright-agent-cli/src/toml-reporter.ts` để ghi file TOML report:
  - **Single-TC run**: `qe-testing-kit/playwright-agent-cli/reports/<YYYYMMDDTHHMMSS>_run_<tc_id>_<ai_short>.toml`
  - **Multi-TC suite**: `qe-testing-kit/playwright-agent-cli/reports/<YYYYMMDDTHHMMSS>_execution_<block>.toml`
  - Timestamp format: `YYYYMMDDTHHMMSS` (compact ISO, no underscores between date/time, no `Z`).
- Schema khớp AG benchmark tại `qe-testing-kit/test_reports/execution_report_block_divider_20260513_124500.toml`, kèm các field optional mới (backward compatible — TOML cũ không có các field này vẫn parse được):

  ```toml
  [info]
  block_name = "Divider"
  timestamp_start = "2026-05-22T09:00:00.000Z"   # NEW, optional — session start
  timestamp_end = "2026-05-22T09:18:42.512Z"     # NEW, optional — session end
  total_duration_ms = 1122512                    # NEW, optional — session wall-clock
  timestamp = "2026-05-13T10:00:00"
  status = "PASS"
  ai_client = "Claude Code"                      # NEW, optional
  ai_model = "claude-opus-4-7"                   # NEW, optional
  ai_effort = "xhigh"                            # NEW, optional
  ai_provider = "Anthropic"                      # NEW, optional
  prompt_tokens = 124500                         # NEW, optional — skipped if undefined
  completion_tokens = 18230                      # NEW, optional — skipped if undefined
  total_tokens = 142730                          # NEW, optional — skipped if undefined

  [[test_cases]]
  id = "SB_WEB_BUILDER_BD_TC_01"
  scenario = "Check default settings"
  result = "PASS"
  note = "Default width 50% confirmed."
  duration_ms = 12340     # optional — per-TC wall-clock (ms)
  loop_iterations = 1     # optional — self-fix attempts within TC
  ```

---

## Token-saving rules

- **Never** paste full `.cache/snapshot_*.yml` vào prompt. Dùng summary do `cmd snapshot` print. Nếu cần detail on one element → grep cached YAML.
- Screenshot **chỉ** khi assertion fail hoặc end-of-TC milestone (không screenshot mỗi step).
- Khi TC PASS, append working action sequence vào `.cache/action_plans.json` keyed by `{tc_id, step_index, page_url}` để future iteration replay deterministic mà không cần re-snapshot.

---

## Anti-patterns

- ❌ Pasting full aria-snapshot YAML vào conversation — eats prompt budget.
- ❌ Calling `playwright-cli goto` lại trên một page đã loaded (per GEMINI.md).
- ❌ Hard sleeps (`sleep 5` giữa các verb) — `playwright-cli` đã có auto-wait.
- ❌ Hardcoded test data (dùng `${TC_ID}_${unix_ts}` cho unique values).
- ❌ Tự nghĩ drag strategy hoặc dùng `playwright-cli drag` / `dragTo()`; drag-add phải follow SKILL `drag-drop-block`.
- ❌ Click để add block (phải drag — xem `execute_tc_for_block_wb`).

---

## End of session

`playwright-cli close` (hoặc `close-all`) — đóng daemon + browser. Verify final TOML đã được ghi đúng path.

---

## References

- SKILL `execute_tc_for_block_wb` — WB-specific rules áp dụng inline
- SKILL `drag-drop-block` — drag protocol
- SKILL `iframe_pointer_fix` — pre-step before interacting with `#preview`
- SKILL `save_spinner_wait` — gate trước khi verify SF
- SKILL `wb_dom_helper` — proactive inspect / reactive heal khi locator fail
- `playwright-agent-cli/src/csv-parser.ts` — CSV parsing
- `playwright-agent-cli/src/toml-reporter.ts` — TOML output writer

## Related

- Format spec: `docs/specs/action-log-format.md`
- Manual verify template: `docs/specs/manual-verify-template.md`
- App-bug template: `docs/specs/app-bug-template.md`
- Retro command: `.claude/commands/retro-skill-improve.md`
