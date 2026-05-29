# Featured Collection

As a ShopBase Ecom merchant, I want to add featured collection to some page on my website so that I can promote that collection.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=17895%3A267043)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-166315&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context (optional)

* Merchant add được block featured collection vào trong bất kỳ trang nào của website. Featured collection sẽ show danh sách các sản phẩm của collection được chọn.

## Flows, Scenarios (optional)

### Main Flows

### Other Flows, Cases

## Acceptance Criteria

* Merchant có thể add block này vào bất kỳ page nào trên website của shop dạng Ecom.
* Merchant click vào block thì sẽ hiển thị quick bar và side bar setting của block.
* Merchant có thể bind danh sách sản phẩm trong block với 1 collection thông qua cơ chế [variable](https://docs.ocg.to/books/shopbase-specs/page/sb---variable-input/13335)
  * Nếu data source của section là collection thì cần auto bind với collection đó.
  * No data source / Data source is not a collection:
    * Hiển thị message thông báo merchant cần connect section với 1 data source dạng collection.
    * Merchant có thể click vào message để back về chọn section, phần đó chọn data source sẽ được highlight lên để merchant có thể dễ dàng nhận biết họ cần sửa ở đâu.
* Merchant có thể chỉnh sửa "products to show" max số lượng sản phẩm được show sẽ hiển thị trên webfront
* Merchant có thể chỉnh sửa setting của button "View more". Button này chỉ hiển thị trên webfront nếu collection có nhiều sản phẩm hơn "products to show".
  * Button label: mặc định sẽ để là "View more". Nếu merchant để trống thì sẽ hide button này đi.
  * Button style: primary hoặc secondary theo [web/page styles](https://docs.ocg.to/books/shopbase-specs/page/website-builder---styles/12599)
  * Position: bottom, top right.
* Merchant có thể chỉnh sửa được style của featured collection
  * Layout *(designer có thể bổ sung thêm)*
    * Layout trên desktop: Grid, Slider, Mix. Layout trên mobile: Grid, Slider. Merchant để layout mix trên desktop sang mobile sẽ chuyển thành Grid.
    * Với từng loại layout thì sẽ có những setting tương ứng
      * Grid: Spacing, Product per row
      * ==Slider: Spacing, Product per slide, row per slide, slide nav, arrows, loops==
        * **==Trên desktop có setting:==**
          * ==Number of row: setting số hàng trong một lần slide (có setting cho cả desktop và mobile)==
            * ==Default: 1== 
          * ==Product per row: có các option 2, 3, 4, 5, 6, auto (==[==design==](https://www.figma.com/file/4WMOdoBYjNiKeB01PlflE1/Update-setting-row-cho-layout-slide?type=design&node-id=64365-166663&mode=design&t=jXZYq7xOKV3UsFNJ-4)==)==
            * ==Default: 4==
        * **==Trên mobile có setting: ==**
          * ==Number of row:==
            * ==Default: 1== 
          * ==Số sản phẩm trên 1 hàng sẽ phụ thuộc vào size card. *Ví dụ: nếu chọn size: Small => có 2 card/row, nếu Large có 1 card trên 1 row*==
      * Grid: Spacing
    * Spacing: khoảng cách giữa các product card ở trong product list.
    * Product per row: số lượng sản phẩm trên 1 dòng. Trên mobile desktop sẽ có min, max khác nhau.
  * Common: bao gồm các [setting chung](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) của 1 block. Height sẽ chỉ nhận giá trị auto.
* Style của product card sẽ đuọc define trong [product card](https://docs.ocg.to/books/shopbase-specs/page/website-builder---settings---product-card/13524) ở trong web/page style. Style này sẽ được apply lên tất cả các block product list, upsell product list.
* Merchant có thể chỉ có thể resize width:
  * Block sẽ có 1 min width ở trên desktop và mobile, user không để kéo width nhỏ hơn min width.
* Behavior trên webfront của block
  * Có các behavior của [product card](https://docs.ocg.to/books/shopbase-specs/page/website-builder---settings---product-card/13524).
  * Click vào nút "View more" sẽ mở trang collection detail.
  * Nếu layout là dạng slider thì click 2 button trái phải sẽ scroll list product sang chiều tương ứng.
  * Có thể swipe trên mobile.
* Default các setting khi add block mới vào (update later)

## Note (optional)

* Viết thêm note để làm rõ thêm về user story.
* Cho biết những việc cần làm, những mục nào thuộc phạm vi user story và những mục nào không.
* Đưa thêm các resource link hoặc file liên quan (Plact, ERD, Mindmap)

## Ideas for next updates

* Merchant có thể handpick sản phẩm.

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.