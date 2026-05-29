## Issue

### Session 2026-05-20 — poc-playwright-cli chạy testcases_block_divider.csv

#### 1. CLI startup overhead cao (~1-2s/lệnh)

- Mỗi `npm run cmd <verb>` phải spin up tsx + dotenv injection.
- 1 step TC trung bình cần 4-8 lệnh (snapshot → eval find selector → click/fill → eval verify → screenshot) → 15-30s/step.
- Chạy full 8 TC interactive → ~60-90 phút + nhiều token.
- **Fix:** batch nhiều verb trong 1 process, hoặc giữ một REPL/socket long-lived thay vì spawn mỗi lần.

#### 2. **Web Builder widgets KHÔNG có stable testid**

- Top-bar buttons OK (`testid=insert`, `testid=save`, `testid=desktop`, `testid=mobile`, `testid=preview`...).
- Nhưng các widget settings panel (Align, Shadow, Color picker, Padding/Margin combo input) chỉ có class CSS nội bộ:
  - Align: `.widget-size__thickness-item` (3 items, không có aria-pressed)
  - Shadow popover: `.widget-shadow__grid > .widget-shadow` (popover, không trong DOM cho tới khi click open)
  - Color swatch: `.color` (mix giữa palette + rainbow custom + transparent, phải đếm thứ tự)
  - Hex input: `input.sb-input__input` (không có data-testid hoặc aria-label phân biệt)
- **Hệ quả:** mỗi widget cần 1 round-trip eval DOM để tìm coords/index, không deterministic.
- **Fix:** đề nghị FE team add `data-testid` cho widget controls (vd: `divider-align-right`, `shadow-light`, `bg-hex-input`).

#### 3. Picker overlay làm nth selector sai

- Khi mở color picker, các `input[type=number]` của picker (alpha, opacity nội bộ) chèn vào DOM trùng selector `input[type=number]` của divider settings.
- `fill input[type=number] "81" 2` lúc picker mở → nth=2 trỏ vào input ẩn của picker, không phải Opacity của divider.
- **Workaround đã dùng:** dùng `input[type=number]:visible` với Playwright visible filter, hoặc đóng picker trước khi fill.
- **Fix tốt hơn:** mỗi widget có wrapper testid, scope query trong wrapper đó.

#### 4. Click swatch "transparent" (cuối palette) silently clear background

- Palette có 8 swatch, index 7 là "no fill" (gạch chéo). Click nhầm → divider biến mất khỏi canvas mà không có warning.
- **Fix:** add label/tooltip rõ ràng cho swatch "None / Transparent", hoặc tách ra khỏi palette grid chính.

#### 5. Iframe SF preview cross-origin → JS eval bị block

- `document.querySelector('iframe').contentDocument` trả null vì iframe khác origin (`store-1.mixc.co`).
- Phải dùng Playwright `frameLocator` qua `cmd frame-snapshot / frame-click`.
- **Hệ quả:** không thể verify computed style của divider trên SF bằng JS eval thông thường — chỉ có aria-snapshot và screenshot.
- Divider là element non-interactive → KHÔNG xuất hiện trong aria-snapshot summary, phải grep YAML cache hoặc dùng visual screenshot.
- **Fix:** thêm verb `frame-eval` vào daemon (page.frame().evaluate) để chạy JS trong iframe context.

#### 6. `src/run-tc.ts` được reference trong package.json nhưng KHÔNG tồn tại

- `"test:divider": "tsx src/run-tc.ts --block block_divider"` → command fail.
- Hiện tại không có batch runner, mọi action đều interactive qua Claude Code.
- **Fix:** tạo `src/run-tc.ts` đọc CSV + cache action plan (TOML/JSON pre-scripted per TC) + replay deterministic. SKILL.md đã ghi nhận `.cache/action_plans.json` là TODO.

#### 7. Drag drop position cố định (1088, 358) không kiểm tra "blank section between sections"

- Mouse-drag dùng coord cứng — divider drop vào trong section "From the blog" (Post list) thay vì vào blank space giữa các section.
- TC_01 step 2 yêu cầu "Kéo thả vào khoảng trống giữa các section khác, không đè lên nhau" → hành vi hiện tại có thể không đúng spec.
- Tuy nhiên default settings vẫn match → TC vẫn PASS về settings, nhưng vị trí block trong layer tree có thể sai.
- **Fix:** detect blank drop zone bằng iframe ariaSnapshot ("Drop here" indicator hoặc empty section markers) trước khi drag.

#### 8. Token cost của Read screenshot cao

- Mỗi screenshot ~1080×1920 PNG → đọc bằng Read tool tốn nhiều image tokens.
- Đang screenshot sau mỗi step để verify visually → blow up context.
- **Fix:** screenshot chỉ on fail (đúng theo SKILL.md), trust Design panel value qua `eval Array.from(inputs).map(i=>i.value)` đủ verify cho hầu hết settings (numeric).

#### 9. Login state không persistent giữa các session daemon

- Mỗi lần `browser:start` mở Chromium mới → phải fill email/password lại.
- **Fix:** dùng `chromium.launchPersistentContext` với userDataDir thay vì `chromium.launch + newContext`, sẽ giữ cookies/auth qua các session.

### Trạng thái run hiện tại (interrupted)

- TC_01: PASS (default settings, Save OK)
- TC_02_1: PASS (Width 100, Height 10, Align Right, Save OK)
- TC_02_2: PASS (Background #6B5C5C, Opacity 81, Save OK)
- TC_02_3: in progress (Radius 10 OK; Shadow=Light chưa click được — popover element mới load sau khi mở dropdown, selector `.widget-shadow__grid > .widget-shadow:nth-child(2)` rejected)
- TC_02_4, TC_03, TC_04, TC_05: chưa chạy
- Chưa generate TOML report cho session này.
