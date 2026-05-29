# Calculate Profit per Order for PlusBase

# Use cases

* Merchant PlusBase sẽ muốn nhận profit ngay khi order được place
  * Profit sẽ được trừ theo công thức giống với PrintBase
  * Profit sau đó sẽ được update hiển thị trong balance, analytics, order detail
* Trường hợp profit của merchant bị âm và các khoản phí SB thu của merchant cũng âm
  * Khi basecost = price
  * Khi basecost <= total discount (discount price + freeship)
  * Khi merchant áp dụng freeship nhưng phí ship quá cao => dù fee này do merchant chịu tuy nhiên vẫn ảnh hưởng đến công thức tính processing fee

# Specs

## User Story

* **As** a PlusBase Merchant
* **I want to** receive my profit after my customers place orders
* **So That** I can request payout as soon as possible

## Resources

* Wireframe
  * [PlusBase config rate in Hive](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s29FEFCE7431618917000063)
  * [Order details](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sCA1658B55A1620358253141)

## Acceptance Criteria

### ==Update new pricing - Apply cho Plusbase global (exclude Vietnam)==

**<https://kb.ocg.to/doc/plb-pricing-for-global-users-G4ZwINls0t>**


---

### 1. Formula for PlusBase merchant profit

> **Profit = Revenue - Basecost - Shipping cost - Handling fee**

**Revenue = subtotal + shipping buyer - discount (if any) - insured shipping (if any) + tip - tax included - refund** (khi order được tạo thì refund = 0) (xem thêm tại specs [Order detail](https://docs.ocg.to/books/shopbase-specs/page/order-detail/10793))

* subtotal = order subtotal = raw price \* qty
* discount = total discounts (if any)
* shipping buyer = khoản shipping fee merchant charge buyer
  * Khi buyer chọn apply [insured shipping khi checkout](https://docs.ocg.to/books/shopbase-specs/page/plb-insured-shipping-to-show-at-checkout/12622), shipping fee sẽ được cộng thêm khoản insured shipping này
* shipping insurance = khoản insurance buyer đã chọn khi checkout. ([see wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sknjpv8cwn489iq07))
* tip = order tip (if any), cách tính tip [tại đây](https://docs.ocg.to/books/shopbase-specs/page/tipping-options-for-orders/6159)
* tax included = subtotal \* tax rate / (1 + tax rate) \~ when merchant enable option __Show all prices with taxes included, do tax include không tính vào revenue của merchant.
* refund = update theo khi [Cancel/Refund order](https://docs.ocg.to/books/shopbase-specs/page/cancelrefund-order/10799)-   Shipping cost: shipping fee PLB charge merchant.
* Basecost (product cost) = Tổng product cost của các line item trong order. Product cost của mỗi line item = product cost per unit \* quantity khi order được tạo (tính cả item đã removed) - refund product cost.
  * Merchant được apply giá discount basecost với sản phẩm flashsales khi buyer checkout product đó trên storefront nếu như product nằm trong [chương trình Flash sales](https://docs.ocg.to/books/shopbase-specs/page/flashsales-in-catalog/11309)
  * Chỉ áp dụng discounted price khi chương trình Flash sales chưa kết thúc

**Handling fee = Processing fee + Payment fee**

**Processing_fee = gross profit \* processing rate (y%)**

* Gross profit = revenue - basecost - shipping cost - payment fee (Gross profit = profit ko tính processing fee)

y (%) = total processing fee of all line items / total gross profit of all line items

**Payment fee = order value \* x% (default x = 3)**

* order_value = checkout total = subtotal + shipping buyer + tip - item discount (if any) - insured shipping (if any) + tax excluded (if any)
* tax excluded = subtotal \* tax rate \~ when merchant does NOT enable option Show all prices with taxes included
* Note: Trong trường hợp merchant set tax include in price thì subtotal đã bao gồm tax rồi nên không có khoản cộng trừ phần tax include

### 2. Khi có auto upsell

Khi order có item auto upsell ([specs về auto upsell](https://docs.ocg.to/books/shopbase-specs/page/plb-set-up-automated-upsell-for-plb-catalog-product/12304)) thì profit của các sản phẩm upsell sẽ được tính như sau:

* **Selling price**
  * Selling price set up từ Odoo
  * Tính theo discount từ offer ([specs về set up auto upsell](https://docs.ocg.to/books/shopbase-specs/page/plb-set-up-automated-upsell-for-plb-catalog-product/12304)) nếu offer được enable discount
  * Giá trị discount từ auto upsell sẽ được tính như là discount product thường tương tự như khi merchant tự set up discount offer
* **Shipping fee**
  * Shipping fee tính theo công thức từ shipping method Odoo ([specs về công thức shipping fee](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-build-product-detail-in-catalog/10771)) trong trường hợp không có markup từ offer
  * Tính theo markup trong offer ([specs về set up auto upsell](https://docs.ocg.to/books/shopbase-specs/page/plb-set-up-automated-upsell-for-plb-catalog-product/12304)) nếu offer được enable shipping discount tương tự như khi merchant [set markup shipping fee](https://docs.ocg.to/books/shopbase-specs/page/update-product-detail-to-config-shipping-fee/10788)
  * Giá trị markup shipping sẽ được tính như là merchant markup shipping product thường
* **Profit (auto upsell item)** = Subtotal (selling price full price) + shipping (đã được markup) - discount (discount selling price) - insured shipping (if any) + tip - tax included - refund - Basecost - Shipping cost (shipping PLB charges full cost) - Handling fee

### 3. Công thức tính profit cho từng line item

> **Profit line item = (selling price - payment fee - basecost + tip +/- markup shipping - tax include - refunded - insured shipping) \* (1 - processing fee rate)**

* Processing rate = rate được config theo sản phẩm từ Odoo theo [product level](https://docs.ocg.to/books/shopbase-specs/page/plb-set-product-level-dynamic-processing-fee/10678)
* shipping insurance = khoản insurance buyer đã chọn khi checkout. ([see wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sknjpv8cwn489iq07))
* Khi tính basecost cho line item, sử dụng Discounted price khi tính basecost nếu như product variant được buyer purchased là product nằm trong [chương trình Flash sales](https://docs.ocg.to/books/shopbase-specs/page/flashsales-in-catalog/11309)
* Chỉ áp dụng discounted price khi chương trình Flash sales chưa kết thúc- PlusBase user admin có thể vào Hive > Package để cấu hình processing fee
  * Config biến số *y* - Processing rate (%)
    * Format mặc định là dạng số, không được sử dụng text, default = 4 (không cho set giá trị này = 0 hoặc negative number, làm tròn đến chữ số thập phân thứ 1)
    * Sau khi user config số % thì áp dụng vào công thức tính processing fee trong profit
  * Config **Minimum processing fee** (default currency = $)
    * Format mặc định là dạng số, không được sử dụng text, không cho set giá trị này = 0 hoặc negative number, làm tròn đến chữ số thập phân thứ 1
    * Khi processing fee của order item < 0, set processing fee = minimum processing fee đã config trên Hive, các chỉ số khác giữ nguyên không thay đổi
    * Minimum processing fee sẽ được trừ vào balance của merchant
    * Khi order bị cancel/refund thì thực hiện refund processing fee đúng với giá trị minimum đã được tính ban đầu
    * Minimum processing fee khi apply vào line item:
      * Chỉ thực hiện replace minimum processing fee vào order total processing fee, không apply vào processing fee của từng line (để tránh việc lệch giữa order processing và total processing fee of all line items)
      * 1 số line hoặc tất cả các line có processing fee < 0 và order total processing fee < 0
        * Apply order processing fee = min processing fee & chia đều minimum processing fee vào từng line item
        * Không apply minimum processing fee vào từng line item
    * Các thay đổi về processing fee khi có minimum processing fee cần được update vào analytics và sales report. Đảm bảo data luôn đồng bộ giữa profit trong order, analytics & sales report

### 4. Merchant có thể nhìn thấy profit của order ngay khi order được tạo

* Khi merchant click dropdown sẽ hiển thị toàn bộ công thức tính profit
* Hiển thị profit PlusBase với tất cả orders thuộc store type PlusBase all region và all location
* **Profit sẽ được re-calculate khi có sự thay đổi trong order trường hợp buyer cancel/refund all/some items in order (specs về [Orders Management)](https://docs.ocg.to/books/shopbase-specs/page/order-management/10794)**
  * Nếu PLB staff thực hiện cancel order/refund order trên store template,
    * **Refunded** trong formula sẽ được cập nhật tương ứng với amount đã thao tác
      * Refunded = selling price + shipping fee
    * **Shipping cost** của công thức original sẽ được trừ đi tương ứng cho item được removed khỏi order
  * New profit = Original profit - refunded

> Net profit = original net profit - refunded for buyer from seller + refunded for seller
>
> Refunded for seller = refunded basecost \* qty **- shipping cost** + refunded payment fee + refunded processing fee + refunded tax included
>
> Refunded for buyer from seller = refunded selling price **+ refund shipping fee** + refunded tip +/- markup shipping - insured shipping (if any)
>
> Refunded for buyer = refunded selling price - recover payment fee + refunded shipping (include insured shipping if any) refunded tax excluded + refunded tip

* Merchant có thể nhìn thấy profit được cập nhật tại ShopBase Balance
  * Update add profit của order vừa tạo vào account balance tại **Pending to review** ngay khi order được tạo
    * Tạo 1 invoice với số tiền add vào balance = đúng số profit của order đó
      * Khi profit > 0 => Tạo invoice với giá trị + profit vào balance
      * Khi profit < 0 => Tạo invoice với giá trị - profit vào balance
      * Flow handle negative balance khi trừ profit vào balance phía sau sẽ theo quy trình có sẵn của ShopBase ([specs về việc handle negative balance](https://docs.ocg.to/books/beespecs-archive/page/handle-negative-balance-update-logic-charge-by-balance/3169))
    * Nếu merchant chưa activate PlusBase plan => profit sẽ bị hold tại **Pending to review** cho đến khi merchant activate plan
  * Quy trình review và chuyển trạng thái của khoản profit từ order PlusBase theo quy trình có sẵn của ShopBase
* Merchant có thể theo dõi được profit dưới dạng report trong Analytics
  * [Update analytic pages to display PlusBase profit](https://docs.ocg.to/books/shopbase-specs/page/update-analytic-pages-to-display-plusbase-profit/10820)
* Khi order line có product AliExpress từ flow [Improve private request flow - Allow merchants to import Ali products to store](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-improve-private-request-flow---allow-merchants-to-import-ali-products-to-store/10778)
  * Không hiển thị order profit cho đơn hàng khi luồng [Xử lý custom request](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-customer-request/10776) chưa được hoàn thành
    * Update message hiển thị khi order chưa update được profit theo [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sEE3411BF901637776963625)
  * Update tính lại công thức profit khi order có line item bị canceled
    * Khi các line item ở trạng thái **Unfulfilled** cần được calculate profit

**Test design**

<https://docs.ocg.to/books/qa---test-design/page/calculate-profit-per-order-for-plusbase/11282>

**Test cases**

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1194&include_submodules=1>

**Test cases Optimize pricing**

* Test design: <https://docs.ocg.to/books/qa---test-design/page/optimize-pricing/12667>
* Test case: <https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1299&include_submodules=1>