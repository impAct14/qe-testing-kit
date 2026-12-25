# Playwright Agent CLI cho QA

Thư mục này gồm công cụ đọc CSV, tạo báo cáo TOML và hướng dẫn cho agent điều khiển Web Builder. Lệnh npm dùng để kiểm tra code và đọc dữ liệu. Lệnh bắt đầu bằng dấu / dùng trong chat của agent hỗ trợ lệnh đó.

## Kiểm tra offline

Chạy trong `playwright-agent-cli/` với Node.js 20.6+. Các bước này không dùng thông tin đăng nhập và không mở browser.

```bash
npm ci
npm run typecheck
npm test
npm run smoke
npm run parse-csv -- ../test_cases/testcases_block_divider.csv
```

`parse-csv` in JSON ra terminal. Không đưa output có dữ liệu thật vào chat hoặc log công khai. Smoke chỉ kiểm tra bộ đọc và ghi báo cáo bằng dữ liệu giả lập.

## Thiết kế và đọc test case

- Dùng [generate_td_tc_istqb](.claude/commands/generate_td_tc_istqb.md) để lập TD, TC và RTM. Xem [ví dụ 9 TC](../.agents/skills/istqb-td-tc/examples/output/tc.csv). Kiểm tra CSV không đồng nghĩa đã chạy ứng dụng.
- File chuẩn có TC ID, Test Scenario hoặc Test Title, Test Steps và Expected Result. CSV 9 cột có thêm module, risk, tiền điều kiện, dữ liệu và ưu tiên. Giữ mã trong file.
- TestHub 20 cột dùng case_name, step_action và step_expected_result. Dòng thiếu tên có thể là bước tiếp theo. Parser dùng case_code, sau đó case_id, cuối cùng là TC_01, TC_02 theo thứ tự. Dấu % là mã giữ chỗ. ID theo thứ tự chỉ ổn định khi giữ nguyên thứ tự bản xuất.
- File trống, mã trùng, bước mồ côi hoặc case thiếu hành động hay expected sẽ gây lỗi. Đối chiếu nguồn khi có lỗi, không tự bổ sung kết quả theo actual.

### Rà một thư mục CSV

Dùng `npm run audit:csv` để kiểm tra các file CSV ngay trong `../test_cases/`, hoặc `npm run audit:csv -- <thư-mục-chứa-TC>`. Lệnh không duyệt thư mục con. Chỉ chọn nơi chứa file TC, tránh trộn TD hoặc RTM vào cùng đợt quét. Lệnh trả mã 1 khi có lỗi và chỉ tính TC trong các file đọc trọn vẹn. Việc đọc thành công chưa xác minh logic nghiệp vụ.

## Chạy Web Builder

Cấu hình `TEST_BUILDER_URL`, `TEST_SF_URL`, `TEST_EMAIL` và `TEST_PASSWORD` trong môi trường cục bộ theo [.env.example](.env.example). Giữ xác thực ngoài repo và chat. Đọc [quy ước](AGENTS.md) và [quy tắc chạy](CLAUDE.md).

Ví dụ gửi cho agent trong thư mục này sau khi kiểm tra môi trường.

```text
/run-tc block_divider TC_01
```

[Xem quy trình run-tc](.claude/commands/run-tc.md). Lệnh dành cho Web Builder. Khi viết hoặc chạy API, dùng [hướng dẫn Playwright](../docs/qe/PLAYWRIGHT.md) hoặc [Karate](../docs/qe/KARATE.md) trong dự án tương ứng.

Xem [mẫu báo cáo TOML](docs/specs/toml-report-schema.md) và [log theo lượt](docs/specs/action-log-format.md). Tách phần chưa chạy, SKIP và FAIL. Không công bố PASS khi danh sách rỗng, thiếu assertion hoặc có case bị bỏ qua.
