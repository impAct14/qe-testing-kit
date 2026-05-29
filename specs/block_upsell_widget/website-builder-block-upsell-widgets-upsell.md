# Website Builder - Block - Upsell Widgets (Upsell)

As a merchant, I want to customize upsell widgets across the pages, so that I can recommend upsell products to my buyers in a trustworthy and attractive way.

## Resources

* [Wireframes](https://www.figma.com/file/7BZeiPqMsXSNGZhlrSdRXE/ShopBase-App-%26-App-Store?node-id=8282%3A166145&t=80RKeIIrXsuUabnl-0)
* [Designs](https://www.figma.com/file/29Rxtp2FFBF9qIXVMTzQc1/Upsell---Dashboard?type=design&node-id=707-50243&mode=design&t=3O7cNsN8B1gBdY1F-11)

## Acceptance Criteria

#### ==Update widget products from same collection==

* Update để hiển thị mỗi collection thành 1 tab menu với block upsell Widget > type: Product from same collections
  * Product chỉ ở trong 1 collection thì ko hiển thị tab menu
* Tại page product detail: khi buyer ấn ATC tự jump to xuống mục upsell widget /hoặc featured collection
  * Nếu ko có upsell widget trong page thì jump block featured collection
  * Trg hợp ATC được set để go to cart thì ko jump to
  * Trên desktop: trg hợp ấn ATC → show success message / open cart drawer đều có thể jump được
    * Phần cart drawer có update để user thao tác scroll kể cả khi drawer open
  * Trên mobile chỉ jump to widget khi ATC show success message

#### Style

* User có thể chỉnh sửa những settings common của 1 basic block
* User có thể lựa chọn layout type cho block
  * Slider: Spacing, Product per slide, row per slide, slide nav, arrows, loops
    * **Trên desktop có setting:**
      * Number of row: setting số hàng trong một lần slide (có setting cho cả desktop và mobile)
        * Default: 1 
      * Product per row: có các option 2, 3, 4, 5, 6, auto ([design](https://www.figma.com/file/4WMOdoBYjNiKeB01PlflE1/Update-setting-row-cho-layout-slide?type=design&node-id=64365-166663&mode=design&t=jXZYq7xOKV3UsFNJ-4))
        * Default: 4
    * **Trên mobile có setting:** 
      * Number of row:
        * Default: 1 
      * Số sản phẩm trên 1 hàng sẽ phụ thuộc vào size card. *Ví dụ: nếu chọn size: Small => có 2 card/row, nếu Large có 1 card trên 1 row*
* User có thể lựa chọn tổng số lượng sản phẩm được show trong widget
* User có thể lựa chọn số lượng sản phẩm được show trên 1 hàng

#### Settings

* User có thể lựa chọn type của Upsell widgets
  * Hiện widget type tương đương với list widget trong dashboard app
  * Default = Best sellers
  * Nếu user chọn type = Handpicked products, Who bought this also bought, Products from the same collections
    * Bắt buộc phải bind section chứa block với data source là 1 product cụ thể hoặc page data là page product
* User có thể lựa chọn bật/tắt Add to cart button
  * Default = bật

## Note (optional)

## Ideas for next updates

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.