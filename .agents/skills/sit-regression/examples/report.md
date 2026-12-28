# Đối chiếu kết quả regression

**Cần xem lại**

Phạm vi 9 TC · PASS 7 · FAIL 2 · SKIP 0 · NO_RESULT 0

- PASS sau retry (đã tính trong PASS) — Không có
- Mới FAIL từ PASS — TC-06
- Vẫn FAIL — TC-05
- Từ FAIL sang PASS — TC-02, TC-03

## Triệu chứng của các TC còn FAIL

- BUSINESS (2) — TC-05, TC-06

Cùng triệu chứng chưa đủ để kết luận cùng nguyên nhân.

## Truy vết

| TC | Yêu cầu | Trước | Hiện tại |
|---|---|---|---|
| TC-01 | REQ-01 | PASS | PASS |
| TC-02 | REQ-01, REQ-02 | FAIL | PASS |
| TC-03 | REQ-01, REQ-02 | FAIL | PASS |
| TC-04 | REQ-01 | PASS | PASS |
| TC-05 | REQ-02 | FAIL | FAIL |
| TC-06 | REQ-02 | PASS | FAIL |
| TC-07 | REQ-02 | PASS (retry) | PASS |
| TC-08 | REQ-03 | SKIP | PASS |
| TC-09 | REQ-03 | NO_RESULT | PASS |
