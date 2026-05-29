# Feature blog posts & Post list

As a seller, I want to customize list of blog posts and add to whatever place I want in website so that my website is more professional

# Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?type=design&node-id=19989%3A295528&t=dfv9AZD6UiBhQAk6-1)
* Designs
  * [Feature blog posts](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-231213&mode=design)
  * [Post list](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-240955&mode=design)
* [Spec Website builder - Editor view for blog, blog posts](https://docs.ocg.to/books/shopbase-specs/page/website-builder---editor-view-for-blog-blog-posts/13554)
* [Spec Website Builder - Block Setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571)
* [Spec variables, datasource](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335)

# Acceptance Criteria

## Phân biệt 2 block featured blog posts & post list

* 2 block này đều dùng để hiển thị các blog post lên trên website, phần lớn bộ setting sẽ giống nhau tuy nhiên được tách riêng ra do use case khác nhau.
* Block `Featured blog posts` cho phép kéo thả ở nhiều page: [design](https://www.figma.com/file/XfMIrjHfp7ymkjqHvcFQSg/Update-block-post-list?type=design&node-id=20999-417930&mode=design&t=fp8SvWDyqWOY90mj-4). Đây là [1 single-source block](https://kb.ocg.to/doc/website-builder-data-sources-variables-LGzifbM3FS#h-single-source-blocks). Data source là 1 blog.
* Block `Post list` sẽ chỉ nằm trong page Blog, ko cho phép kéo thả, xóa: [design](https://www.figma.com/file/XfMIrjHfp7ymkjqHvcFQSg/Update-block-post-list?type=design&node-id=20999-417930&mode=design&t=fp8SvWDyqWOY90mj-4)

## Các setting chung của 2 block

Content setttings

* **Post card:** Chọn các element sẽ hiển thị trong các post card
  * Element gồm có: Excerpt, Author name, Published time, Tags, Feature image, Readmore label
  * Default check tất cả các element

Design settings

* Content position xác định vị trí của các text so với ảnh: dưới hoặc phải.


* Post per row với layout grid, post per slide với layout carousel
  * Manual:
    * Nếu content position là bottom: Value 2-6, default = 4
    * Nếu content position là right: Value 2-3, default = 2
    * > Về mobile chuyển về 1 cột
  * Auto: Tự tính width của block tương quan với min width của post card để điều chỉnh số lượng item trên 1 hàng > Về mobile chuyển về 1 cột


* Post card
  * `Text alignment`: set phần text của post card căn trái/chính giữa,/phải. Mặc định căn trái
  * `Radius`: làm tròn góc  feature image.
  * `Spacing`: khoảng cách giữa các blog post. Min: 0, Max: 32.
* `Common`**:** bao gồm các setting chung của 1 block, trừ height. Height của block luôn auto hug content.


* Merchant có thể resize width của block: Block sẽ có 1 min width ở trên desktop và mobile, user không để kéo width nhỏ hơn min width.

## Setting riêng của Featured blog posts

* `Data source`**:** Gán data source cho block.
* `Layout` **(**nested trong **Post Card):**
  * Grid hoặc Carousel. Mặc định = grid
  * Layout = Carousel > hiển thị các post dạng slide 1 hàng ngang, có các button mũi tên trái phải để xem các post.
    * `Content position` dùng để xác định vị trí của các text so với ảnh: dưới hoặc phải.
    * `Post per slide`: số lượng post show trong từng slide. Chi tiết xem trong [design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/Website-Builder?type=design&node-id=57166%3A183319&mode=design&t=bLO6IxPm5D1J9Y3g-1)
    * `Slide nav`: tắt bật dots ở bên dưới carousel.
    * `Arrows`: tắt bật mũi tên ở dưới carousel.
  * Layout = Grid > hiển thị các post dạng grid
* `Posts to show:`setting để chọn số bài post hiển thị, min = 1, default = 3
  * Nếu setting block connect datasource của section là 1 blog cụ thể => Max post to show = {{total number of post}} của blog đó.
    * Phần block hiển thị các bài post theo published time mới nhất từ trái sang phải
  * Nếu setting block disconnect datasource & switch on Show recent post=> Max post to show = 30.
    * Phần block hiển thị các bài post mà web visitor xem gần thời điểm hiện tại nhất theo thứ tự trái sang phải
  * Nếu setting block disconnect datasource & switch off Show recent post=> Max post to show = 30
    * Phần block hiển thị các sample post
* Quickbar của block gồm các setting: Up & Down, Delete, Duplicate, Save to library, Visible, Setting (spec [Quickbar setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571))
  * Nhấn vào setting > mở ra block setting ở sidebar

## Setting riêng của Post list

* `Page load`: Chọn 1 trong 2 options: Paging, Infinite load. Default = Infinite load. Chi tiết xem trong [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/Website-Builder?type=design&node-id=57166%3A190648&mode=design&t=bLO6IxPm5D1J9Y3g-1).
* Quickbar của block gồm setting: Up & Down (spec [Quickbar setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571))

## Cơ chế resize chung

* Khi setting `post per row/slide` = Manual (vd: 2, 3, 4…) > Width của các post sẽ cố định và có giá trị bằng: (Width của block - spacings) / số lượng post user chọn. 
  * Min width của item: Khi content bottom = 150px, content right = 300px
* Khi setting post per row/slide = Auto > Các item sẽ fill width của container. Riêng trường hợp số lượng post hiển thị nhỏ hơn 3 > Width của các post sẽ có giá trị bằng: (Width của block - spacings) / số lượng post được tính bởi cơ chế auto.
  * Min width của item: Khi content bottom = 256px, content right = 352 px

## Design

* [Featured blog post](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-231213&mode=design&t=baZ0fMTR5rSTik3E-0)
* [Post list](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/Website-Builder?type=design&node-id=62057-150569&mode=design&t=WokwdaHUmuJ49lhG-11)

# Ideas for next update

Cần check lại specs này với PD xem có outdate không

* `Page loading` (chỉ hiện khi set layout = grid)
  * Chọn 1 trong 2 option loading: With page number / With see more button. Mặc định chọn with page number
    * Chọn With page number > hiện setting Rows per page: min = 1, max = 10, default = 3. Phần block hiển thị pagination
    * Chọn With see number > hiện setting Rows per click: min = 1, max = 10, default = 3. Phần block hiển thị See more button, button này sẽ ẩn đi trên storefront khi đã hiện hết post
* `Page load (chỉ post list được add ở blog page)`: Chọn 1 trong 2 options: Paging, Infinite load. Default = Infinite load. Chi tiết xem trong Design
  * Chọn Infinite load -> hiện setting Posts per load: min 1, default 12, max 50
  * Chọn Paging -> hiện setting Post per page: min 1, default 12, max 50
* `Image placement:` set cho {{feature image}} hiển thị bên trên hoặc bên trái text của post. Mặc định hiện ảnh bên trên text
  * Nếu post ko có feature image > hiện dạng placeholder image