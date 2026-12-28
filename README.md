# QE Testing Kit

Bộ công cụ hỗ trợ QA phân tích yêu cầu, thiết kế kiểm thử, viết test case và bảo trì automation. Có thể dùng riêng phần thiết kế cho API hoặc UI. Các ví dụ Web Builder trong `specs/` và `test_cases/` thuộc dự án mẫu, cần đối chiếu phiên bản trước khi dùng lại.

## Bắt đầu với Test Design (TD) và Test Case (TC)

Đưa cho AI tài liệu có phiên bản, phạm vi, quy tắc nghiệp vụ và mẫu output nếu có. Chọn một trong bốn chế độ của [istqb-td-tc](.agents/skills/istqb-td-tc/SKILL.md) — chỉ TD, viết TC từ TD, sinh cả hai hoặc review bộ cũ.

| Nơi làm việc | Cách gọi |
|---|---|
| Agent đọc repo | Yêu cầu đọc `.agents/skills/istqb-td-tc/SKILL.md` rồi giao nhiệm vụ |
| Claude Code tại gốc hoặc trong `playwright-agent-cli/` | `/istqb-td-tc` kèm phạm vi và tài liệu |
| Antigravity tại gốc hoặc lệnh trong thư mục CLI | [Quy trình /generate_td_tc_istqb](.agent/workflows/generate_td_tc_istqb.md) · [Lệnh CLI](playwright-agent-cli/.claude/commands/generate_td_tc_istqb.md) |
| AI chỉ nhận văn bản | Dán [prompt 17](prompt_templates/prompt_17_generate_td_tc_istqb.txt) cùng phần yêu cầu đã loại thông tin nhạy cảm |

Ví dụ giao việc theo hai lượt khi cần duyệt thiết kế trước khi viết TC.

```text
/istqb-td-tc Chỉ sinh TD cho API theo hợp đồng v2 đính kèm.
Tách từng REQ, ghi nguồn và rủi ro. Chọn kỹ thuật theo dữ liệu và quy tắc.
Ghi câu hỏi nếu thiếu expected. Dừng sau TD để tôi review.
```

```text
/istqb-td-tc Sinh TC từ TD đã duyệt. Giữ nguyên mã, mỗi bước có expected.
Xuất TC, ma trận truy vết và danh sách mục chưa có TC. Chưa chạy API.
```

## Xem một bộ hoàn chỉnh

Ví dụ [Coupon v1](.agents/skills/istqb-td-tc/examples/coupon.json) dùng dữ liệu giả lập. Với số lượng nguyên từ 1 đến 10, các giá trị 0, 1, 10, 11 kiểm tra hai phía biên. TC-02 vừa kiểm tra qty=1, vừa kiểm tra lớp hợp lệ và luật giảm giá cho thành viên. Mỗi mục chỉ được tính một lần khi tổng hợp.

| Đầu ra | Nội dung ví dụ |
|---|---|
| [td.csv](.agents/skills/istqb-td-tc/examples/output/td.csv) | 3 yêu cầu, 4 TD, 13 mục cần phủ |
| [tc.csv](.agents/skills/istqb-td-tc/examples/output/tc.csv) | 9 TC có dữ liệu và expected theo bước |
| [rtm.csv](.agents/skills/istqb-td-tc/examples/output/rtm.csv) | 15 liên kết REQ → TD → item → TC |
| [coverage.md](.agents/skills/istqb-td-tc/examples/output/coverage.md) | Số mục có TC theo từng kỹ thuật. Chưa chạy test. |

AI hoặc QA thực hiện phần phân tích và viết [kế hoạch JSON](.agents/skills/istqb-td-tc/references/format.md). Script kiểm tra cấu trúc và xuất file, không cần tài khoản, mạng hoặc thư viện ngoài. Chạy từ gốc với Node.js 20.6+ và thư mục đích mới.

```bash
node .agents/skills/istqb-td-tc/scripts/export.mjs .agents/skills/istqb-td-tc/examples/coupon.json out/coupon
node --test tests/istqb.test.mjs
```

Dùng `--td-only` cho bản thiết kế hoặc `--allow-gaps` cho bản nháp còn thiếu liên kết. Mặc định công cụ báo lỗi khi còn câu hỏi mở hoặc liên kết thiếu. Xem [kỹ thuật theo ISTQB CTFL v4.0.1](.agents/skills/istqb-td-tc/references/techniques.md) và [chuyển đổi TestHub](plans/manual/06_template_mapping/README.md). Mẫu CSV và cách đặt ID là quy ước của kit.

## Dùng Codex sau mỗi lượt regression

Mở Codex ở gốc repo. Chọn lệnh theo mục tiêu. Các ví dụ bên dưới chỉ dùng dữ liệu Coupon giả lập.

| Mục tiêu | Nội dung gửi Codex |
|---|---|
| Tìm lỗi mới | `$sit-regression So sánh after.json với before.json trong ví dụ Coupon. Nêu ID mới FAIL, yêu cầu liên quan và cách kiểm tra. Chỉ review.` |
| Cải thiện kit | `$qe-improve-kit Khi lần chạy sau chỉ có SKIP, không được coi lỗi trước đã sửa xong. Kiểm tra quy tắc hiện có, bổ sung test đối chứng nếu thiếu và chạy lại offline.` |

Xem [báo cáo trước và sau](.agents/skills/sit-regression/examples/report.md), [quy ước dữ liệu](.agents/skills/sit-regression/SKILL.md) và [mẫu ghi bài học](.agents/skills/qe-improve-kit/SKILL.md). Nhập một tình huống tổng quát do bạn tự viết, quy tắc mong muốn và một phản ví dụ. Giữ Memory, mã nguồn nội bộ, log và dữ liệu thật ngoài repo. Hai lệnh trên chỉ làm việc khi được gọi trong ngữ cảnh có đủ file của kit.

Chạy bộ kiểm tra thiết kế và regression tại gốc với Node.js 20.6+.

```bash
node --test tests/istqb.test.mjs tests/sit-regression.test.mjs
```

## Chọn phần cần dùng

- **Review và thiết kế** — [6 bước theo rủi ro](plans/manual/README.md), [thư viện prompt](prompt_templates/README.md) và [chia lô theo ID](TIPS_QUOTA.md).
- **Automation** — [quy trình từng case](docs/qe/WORKFLOW.md), [chẩn đoán lỗi](docs/qe/DEBUGGING.md), [Playwright TypeScript](docs/qe/PLAYWRIGHT.md), [Karate Java](docs/qe/KARATE.md). Repo có suite Playwright mẫu. Hướng dẫn Karate dùng với dự án Java đã có runner.
- **Thực thi Web Builder** — chọn [Antigravity](.agent/workflows/) hoặc [Playwright Agent CLI](playwright-agent-cli/README.md). Xem [phạm vi từng công cụ](agent_architecture_overview.md) trước khi sửa hành vi chạy.

## Kiểm tra cục bộ

Từ thư mục gốc, dùng lockfile của từng package. Các lệnh sau không cần đăng nhập và không chạy UI.

```bash
cd playwright-agent-cli
npm ci
npm run typecheck
npm test
npm run smoke
npm run parse-csv -- ../.agents/skills/istqb-td-tc/examples/output/tc.csv
cd ../automation-suite
npm ci
npm test -- --list
```

Chỉ chạy trên môi trường đã xác định với dữ liệu kiểm thử. Không commit token, cookie, file .env, dữ liệu nhận dạng hay trace chưa được kiểm tra. Đọc [quy tắc QA](docs/qe/QA_AUTOMATION.md) trước khi sửa test hoặc kết luận lỗi.
