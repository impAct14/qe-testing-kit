# [Manage Pages] Create new Lannding Page using Web Builder

As a merchant, I would like to create new landing page so that I can capture new leads & promote my course or any type or products later

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=8463%3A161541)
* Designs (Link to designs).

##### Testdesign:

* <https://docs.ocg.to/books/qa---test-design/page/s-82merge-chung-quan-ly-pages-landing-pages-vao-chung-mot-module/12878>

##### Testcase:

* <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1362&include_submodules=1>

## Context (optional)

* Viết các ngữ cảnh liên quan tới user story.
* Ví dụ: Purchaser thêm sản phẩm vào cart, sau đó qua trang checkout.

## Flows, Scenarios (optional)

### Main Flows

* Viết hoặc vẽ flow chart của các flow chính của feature.
* Nếu vẽ flow chart thì tham khảo bài [How to build Workflow](https://docs.ocg.to/books/leadership-management/page/how-to-build-workflow/611).
* PM nên hoàn thiện flow này để tạo ra outcome tốt, mang lại sự thống nhất cho user.

Ví dụ:


1. Purchaser pay with a new card

   
   1. Purchaser need to enter the credit card number, exp date, CVV number
2. Purchaser already have a saved card

   
   1. A list of saved cards will show up in checkout pages
   2. The purchaser can select a card to pay with
   3. Or can add a new card

### Other Flows, Cases

* Viết hoặc vẽ flow chart của các flow phụ, các trường hợp đặc biệt của feature.
* Phần này team member như QA, Dev có thể cùng xây dựng với PM.

## Acceptance Criteria

* Merchant có thể tạo chọn nhiều các template trước khi tạo page mới
* Với mỗi page, merchant có thể cấu hình được các settings ngay tại màn hình quản lý gồm
  * Title
  * URL
  * Index-able
  * Open Graph Title, Description, Thumbnail
* Merchant có thể enable/disable một page bất kỳ để giới hạn hoặc mở truy cập của khách hàng
* Merchant có thể thay đổi template của landing page bằng cách sử dụng Web Builder
* Với mỗi page, merchant có thể gắn thêm các tracking tùy ý gồm: Google Analytics & Facebook Pixel

##### Update:

* Page Status: default "Published"
* Show in search results: default: show

(Note: tất cả các thông tin upldate Pm confirm tại thread này: <https://ocgwp.slack.com/archives/CNA1C7H26/p1660710600616369>)

## Note (optional)

* Viết thêm note để làm rõ thêm về user story.
* Cho biết những việc cần làm, những mục nào thuộc phạm vi user story và những mục nào không.
* Đưa thêm các resource link hoặc file liên quan (Plact, ERD, Mindmap)

## Ideas for next updates

Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.

* List thêm các ý tưởng và hướng phát triển tiếp theo của feature
  * Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin
* Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.