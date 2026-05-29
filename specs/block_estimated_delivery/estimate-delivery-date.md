# Estimate Delivery Date

As a ShopBase merchant, I want to show the estimated delivery date so that customers will be more likely to add products to their cart, because they know when to expect to receive the product

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=20450%3A301983&t=MZrDOKjKUyTrbGJP-1).
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-141833&mode=design&t=nE2NyF7NJJNz1Z7j-11)

## Context (optional)

* Block này add vào trang product page hoặc section có data source là product

## Acceptance Criteria

* Merchant có thể kéo block estimate delivery date vào từ insert panel ở tất cả các page
* Estimate delivery date show các thông tin sau:
  * Nước được ship tới:
    * Nếu ship tới nước hiện tại của buyer thì hiển thị delivery tới nước hiện tại.
    * Nếu không ship tới nước hiện tại thì không hiển thị ETA delivery tới nước mặc định là United States. Mặc định sẽ show ship tới US trong WB.
    * Nếu nước mặc định là US không set up estimate delivery thì ẩn luôn block trên webfront.
  * Thời gian ship (start date - end date)
    * Merchant có thể hide start date ở trong WB
    * Logic show start date, end date *(giống với SB, PLB, PB hiện tại, phần này QA tổng hợp rồi bổ sung vào giúp mình nhé?)*
* Chỉ hiển thị estimate delivery date trong WB và webfront nếu thoả mãn các điều kiện sau (\*)
  * Nếu section chứa block có data source là product hoặc sử dụng product page data. Xem [data source & variables](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335)
  * Product có set up estimate delivery date. (QA bổ sung specs/link specs phần setup Estimate Delivery ở từng platform giúp em với nhé)
* Trong trường hợp không thoả mãn các điều kiện ở (\*) thì hide block ở webfront, tuy nhiên trong WB vẫn hiển thị và hiện message thông báo như [design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=25621%3A422456&t=T3xX314nD62fF9WH-1)
* Merchant có thể set up [common styles của 1 block](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571): position, align, width, background, border, opacity, radius, shadow, padding, margin.
* Merchant chỉ có resize ngang block.

TD: <https://docs.ocg.to/books/qa---test-design/page/block---estimated-delivery/13953>

TC: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1599&include_submodules=1>

## Note (optional)

## Ideas for next updates

## Technical Note