# Account

As a ShopBase merchant, I want to add a log in function to my website, so that buyer can log in and manage their account (profile, orders, loyalty & rewards,...) on my sites.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=23223%3A315341&t=nL7EB6Km478Ig0H6-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-120981&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context (optional)

## Flows, Scenarios (optional)

### Main Flows

### Other Flows, Cases

## Acceptance Criteria

* Merchant có thể kéo thả block account từ insert pane
* Merchant có thể sửa type của block avatar & text, avatar only, text only.
* Merchant có thể sửa màu text và màu của icon ở trạng thái chưa đăng nhập
* Merchant có thể chỉnh sửa các common styles của 1 block, bao gồm: position, align, background, border, opacity, radius, shadow, padding, margin (width và height đang consider để auto hết, không cho merchant chỉnh sửa)
* Merchant có thể lựa chọn add các shortcut tới các **member pages** nào sẽ xuất hiện ở trong popover.
  * List các member pages bao gồm: [My profile](https://docs.ocg.to/books/shopbase-specs/page/website-builder---pages---my-profile/13703), [My products](https://docs.ocg.to/books/shopbase-specs/page/website-builder---pages---my-products/13841), [Order history](https://docs.ocg.to/books/shopbase-specs/page/website-builder---pages---order-history-JKa/13722). Option `My products` chỉ hiện thị ở store Creator.
  * Popover ở trạng thái chưa sign in thì sẽ chứa 2 action là sign in, sign up lần lượt link đến 2 trang [Sign in](https://docs.ocg.to/books/shopbase-specs/page/website-builder---pages---sign-in/13717), [Sign up](https://docs.ocg.to/books/shopbase-specs/page/website-builder---pages---sign-up/13725).
  * Popover ở trạng thái signed in thì sẽ có action log out để buyer logged out.
* Behavior của block trên webfront
  * Nếu buyer chưa sign in mà click vào shortcut thì direct user tới trang đăng nhập. Nếu signed in thì đến thẳng page tương ứng.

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