# Collection list

As a ShopBase merchant, I want to add collection list to my website, so that buyer can view collections that I want to promote.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=18918%3A280715)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-177526&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context (optional)

* Merchant add collection list vào 1 page trong website.

## Flows, Scenarios (optional)

### Main Flows

### Other Flows, Cases

## Acceptance Criteria

* Merchant có thể kéo block collection list vào web builder từ insert panel.
* Merchant có thể chỉnh sửa design của block collection list. Styles được chia thành 3 phần chính
  * Layout: Bao gồm setting layout: Grid, Carousel, Mix, Content outside. Tùy từng layout sẽ có thêm các setting item per row, spacing, overlay tùy từng layout (xem kỹ design để hiểu thêm)
  * Item radius: radius của từng collection
  * Nếu merchant insert block vào 1 page khác All collection thì họ có thể chỉnh style của button view all (xem chi tiết trong design). Ở ngoài webfront, nếu buyer click vào button "View all" thì sẽ dẫn tới trang "All collection"
  * Content style: size, position, content color, background color, button style.
  * [Common settings](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) của 1 block trừ height, height của block sẽ luôn auto.
* Merchant có thể chỉnh sửa label của button view all (mặc định điền "View all") hoặc button shop (mặc định điền "Shop now") ở từng collection.
  * Nếu block đang được đặt ở trang "All collections" thì không hiện seting button "View all"
* Khi merchant insert block vào page All collections, block sẽ hiện tất cả các collection đang available trong shop theo thứ tự ở trong dashboard.
* Khi merchant insert block này vào bất kỳ page nào khác, merchant thể lựa chọn list các collection được add vào block
  * Khi merchant mới tắt thì webfront preview sẽ hiển thị placeholder cho các collection.
  * Merchant có thể tìm kiếm collection theo tên. List collection ở ô search theo thứ tự như trong admin (products > collections).
  * Merchant có thể overwrite title của collection. Nếu để trống thì mặc định sẽ dùng title của collection.
  * ==Merchant có thể set up ảnh featured image của từng collection thông qua upload hoặc select from gallery (xem chi tiết ở block ảnh). Mặc định sẽ dùng collection thumbnail image trong dashboard (nếu user chỉ tải ảnh cover thì mặc định lấy ảnh cover)==
  * Merchant có thể add tối đa 50 collection. Nếu đạt giới hạn thì disable action add collection đi.
* Merchant có thể chỉnh sửa label của button ở tab content của block
* Merchant chỉ có thể resize block theo chiều ngang.
* Các giá trị default của block khi mới được merchant add vào trong website builder sẽ được define kỹ hơn trong design

## Note (optional)

* Các layout brick, Image & Text chưa được làm.

## Ideas for next updates

Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.

* List thêm các ý tưởng và hướng phát triển tiếp theo của feature
  * Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin
* Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.