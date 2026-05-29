# Stack Discount

As a merchant, I want to offer multiple discounts to my customers so that the conversion rate can increase.

## Wireframes

**Store front**

* [Checkout page](https://www.figma.com/file/oUFGL2ifDmoC6bYvEAimKV/PrintBase-Dashboard-Wireframe?type=design&node-id=3138%3A3146&mode=design&t=yGGPFRD9unvQ6qW5-1)

**Dashboard**

* [Discount detail](https://www.figma.com/file/oUFGL2ifDmoC6bYvEAimKV/PrintBase-Dashboard-Wireframe?type=design&node-id=4340-194&mode=design&t=7f1g5OOHH2zLJeyp-4)
* [Discount analytics](https://www.figma.com/file/oUFGL2ifDmoC6bYvEAimKV/PrintBase-Dashboard-Wireframe?type=design&node-id=3144%3A3395&mode=design&t=yGGPFRD9unvQ6qW5-1)

## Acceptance Criteria

### Storefront display

* Khi check out order, đơn của buyer có thể được apply tối đa số lượng các discount như sau:
  * Product discount + shipping discount: Tối đa 5 discount
  * Boost upsell discount
    * Quantity discount: Tối đa 1 và sẽ chọn cái có giá trị lớn hơn
    * Bundle discount, upsell discount, smart upsell 
  * Upsell discount, Smart upsell, Bundle discount: Không giới hạn
* Chi tiết logic apply discount ở trang checkout xem ở specs [Order Summary](https://kb.ocg.to/doc/website-builder-builder-block-order-summary-7xrZSxjRAY)

#### Order detail:

* Bổ sung Show discounts như trong -  [wireframe](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s73512C27C91624719018470)

#### Discount logic khi áp dụng stack discount

* Vẫn kế thừa [specs discount logic](https://kb.ocg.to/doc/discount-price-rule-uc06cpRkG9)

### Combination setting

* Truy cập tab discount trong side menu → chọn tab combination - [Link to wireframe](https://www.figma.com/file/oUFGL2ifDmoC6bYvEAimKV/PrintBase-Dashboard-Wireframe?type=design&node-id=4340%3A194&mode=design&t=WH001wPV3GQlSMQz-1)
  * Toàn bộ các discount còn active trong thời điểm truy cập vào bảng này sẽ được hiển thị trong bảng.
  * Các discount được hiển thị trong bảng bao gồm
    * Manual discount
    * Automatic discount
    * Upsell offer
    * Quantity discount
    * Bundle discount
  * Seller có thể switching sang chế độ combination để cho phép discount được tạo có thể sử dụng kết hợp với các discount khác
    * Seller chỉ có thể bật/tắt combination cho discount manual
    * Các discount còn lại sẽ auto bật combination khi tạo discount và không thể tắt                                                                                                                                                                                                                                                                                                                                                                                            
    * Seller có thể click vào discount tittle của các discount trong bảng này để chuyển nhanh đến discount detail pages của các discount đó
* ==(Not start)Trong trường hợp các discount không có combination với nhau được apply vào order==
  * Trường hợp discount nhập sau có value lớn hơn discount nhập trước. Sẽ replace discount trước bằng discount sau 
  * Trường hợp discount nhập sau có value nhỏ hơn discount nhập trước. Sẽ chặn discount sau được apply và show message
* Lưu ý: Ở màn Cart thì mới chỉ có Automatic discount và Boost upsell discount 
  * Nếu automatic discount không được bật combination thì lúc này hệ thống sẽ so sánh giá trị của automatic discount với total giá trị của các boost upsell discount để quyết định xem sẽ apply discount nào (Nếu giá trị automatic discount lớn hơn total value của các boost upsell discount thì lấy automatic discount, trường hợp ngược lại lấy các boost upsell discount)
* ==Nếu discount đang là shipping discount thì ẩn option set combine với shipping discount. Nếu seller đổi lại thành dạng product discount thì có lại hiện.==

##### **~~Trường hợp 1: Merchant không set automatic discount, buyer apply manual discounts:~~**

* ~~Buyer có thể apply tối đa 1 manual shipping discount và 1 manual product discount~~
* ~~Nếu buyer đã nhập 1 discount và nhập tiếp 1 discount cùng loại khác, thì sẽ tự động thay đổi discount hiện tại thành discount cùng loại mới~~

~~Ví dụ: Store abc có 3 manual discount codes~~

~~Discount 1: Test1 - giảm $5 khi mua sản phẩm áo123~~

~~Discount 2: Test2 - giảm 10% khi order trên $50~~

~~Discount 3: Freeship - Free ship cho tất cả order đến US~~

~~Order gồm 2 sản phẩm: áo123 ($30), giày ($40), ship đến US, phí ship = $10~~

~~Các trường hợp buyer có thể apply discounts cho order này~~


1. ~~Case 1: Áp dụng discount 1: Test1 và discount 3: Freeship --> order được giảm $15 (gồm $5 cho sản phẩm áo và $10 phí ship)~~
2. ~~Case 2: Áp dụng discount 2: Test2  và discount 3: Freeship --> order được giảm $17 (gồm $7 cho total order và $10 phí ship)~~

* ~~Không thể áp dụng 2 discounts Test1 và Test2 cùng lúc hoặc 3 discounts trên cùng lúc~~
* ~~Nếu buyer apply thêm Test2 khi cho case 1 ở trên, thì tắt discount 1: Test1 và thay đổi thành discount 2: Test2, và trở thành case 2~~

##### **~~Trường hợp 2: Đơn đủ điều kiện 1 apply automatic discount:~~**

**~~Trường hợp 2.1: Merchant set 1 automatic discount~~**

* ~~Tự động apply automatic discount, khi buyer checkout~~
* ~~Nếu automatic discount là product discount~~
  * ~~Buyer có thể apply thêm 1 manual shipping discount và có thể apply thay đổi product discount khác theo điều kiện ở~~ [~~specs discount logic~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)
* ~~Nếu automatic discount là shipping discount~~
  * ~~Buyer có thể apply thêm 1 manual product discount và có thể apply thay đổi shipping discount khác theo điều kiện ở~~ [~~specs discount logic~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)

**~~Trường hợp 2.2: Merchant set nhều automatic discount cùng loại~~**

* ~~So sánh tất cả discounts cùng loại và tự động apply discount có giá trị lớn nhất~~
  * ~~Nếu 2 discounts cùng loại có giá trị bằng nhau:~~
    * ~~Ưu tiên apply discount theo id lớn hớn - thời gian tạo mới nhất~~
* ~~Buyer có thể apply manual discount như trường hợp 2~~

**~~Trường hợp 2.3: Merchant set nhều automatic discount khác loại nhau, nhưng đơn chỉ đủ điều kiện apply 1 trong loại discount~~**

* ~~So sánh tất cả discounts cùng loại và tự động apply discount có giá trị lớn nhất~~
* ~~Nếu 2 discounts khác loại giá trị bằng nhau, lấy theo~~ [~~logic discount hiện tại~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)

##### **~~Trường hợp 3: Đơn đủ điều kiện apply 2 loại automatic discounts:~~**

**~~Trường hợp 3.1: Merchant set 2 automatic discounts khác loại~~**

* ~~Tự động apply cả 2 loại automatic discounts khác loại khi buyer check out~~
* ~~Buyer có thể thay đổi cả 2 loại automatic discounts bằng manual discount: shipping và product bằng manual discount, theo điều kiện~~ [~~specs discount logic~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)

**~~Trường hợp 3.2: Merchant set nhiều automatics discounts khác loại~~**

* ~~So sánh và apply product discount và shipping discount có giá trị lớn nhất~~
* ~~Buyer có thể thay đổi cả 2 loại automatic discounts bằng manual discount: shipping và product bằng manual discount, theo điều kiện~~ [~~specs discount logic~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)

**~~Trường hợp 3.3: Merchant set nhiều automatics discounts khác loại, sau khi apply discount lớn nhất thì đơn không đủ điều kiện apply discount còn lại~~**

* ~~Thay đổi thứ tự apply discounts~~
  * ~~Nếu có thể apply được cả 2 discounts khác loại lớn nhất thì kết thúc~~
  * ~~Nếu không thể apply được cả 2 discounts khác loại lớn nhất, thì tiến hành so sánh để lấy tổ hợp 2 discounts khác loại cho ra giá trị lớn nhất đủ điều kiện.~~
    * ~~Nếu không có tổ hợp stacked discounts thì apply 1 automatic discount có giá trị lớn nhất~~
      * ~~Nếu 2 discounts khác loại giá trị bằng nhau, lấy theo~~ [~~logic discount hiện tại~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)
    * ~~Nếu có tổ hợp stacked discounts, và~~
      * ~~Giá trị tổ hợp stacked discounts >= 1 discount đủ điều kiện lớn nhất, apply stack discount~~
      * ~~Giá trị tổ hợp stacked discounts < 1 discount đủ điều kiện lớn nhất, apply 1 discount đủ điều kiện lớn nhất~~
* ~~Buyer có thể thay đổi cả 2 loại hoặc 1 automatic discounts bằng manual discount: shipping và product bằng manual discount, theo điều kiện~~ [~~specs discount logic~~](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Adiscount_logic/2941)

### Technical Note

* **Manual discount**: code discount merchant set ở dashboard và platform discount ops set up trên hive

## TD

<https://drive.google.com/file/d/1_j2SSIDA6am17bAoHxWG2fswJP82jH73/view?usp=drive_link> 

## TC

* Dashboard: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1785&include_submodules=1>
* UI-SF: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1817&include_submodules=1>
* Setting: <https://test-hub.ocg.to/admin/th/case/?include_submodules=1&module__pk__exact=1816>
* Checkout Sbase: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1753&include_submodules=1>
* Checkout Pbase: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1754&include_submodules=1>
* Checkout Plbase: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1755&include_submodules=1>