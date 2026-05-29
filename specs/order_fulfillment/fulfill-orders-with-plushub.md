# Fulfill orders with PlusHub

## User story

As a merchant, I want to fulfill multiple orders with ShopBase Fulfillment service so that I can save time for fulfilling orders

## Wireframe

- [Fulfillment page](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=sA6BC956CE51609229027730) (old)
- Fulfillment flow (update): [https://whimsical.com/fulfillment-flow-Qt3vifHcdpbCwHH3ezJdN6@7YNFXnKbYieDb6fSG5E99](https://whimsical.com/fulfillment-flow-Qt3vifHcdpbCwHH3ezJdN6@7YNFXnKbYieDb6fSG5E99)
- Order timeline: [https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s03D48199D11609225089209](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s03D48199D11609225089209)

## Design

- [Order list (Old)](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/OmaRLYw)
- Order list: [https://www.sketch.com/s/49cf4429-9217-4dbd-8aa2-37b2198bcd65/a/v8KJrpe](https://www.sketch.com/s/49cf4429-9217-4dbd-8aa2-37b2198bcd65/a/v8KJrpe)
- Fulfill orders: [https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/p/F4731D21-18B3-4E10-9FA4-ABDDF8E83710](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/p/F4731D21-18B3-4E10-9FA4-ABDDF8E83710)
- Product mapping:   
    [https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/bgOGaej](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/bgOGaej)  
    [https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/WKY2n5k](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/WKY2n5k)
- UI app PlusHub mới được update theo specs[ Improve app PlusHub](https://docs.ocg.to/books/shopbase-specs/page/improve-app-plushub/13654)

## Pre-condition

- Trên màn hình order list, merchant lựa chọn action `Fulfill with` &gt;&gt; `ShopBase Fulfillment` &gt;&gt; navigate merchant đến trang Fulfill orders.
- Trên màn hình order detail, merchant chọn action `Fulfill with` &gt;&gt; `ShopBase Fulfillment` &gt;&gt; navigate merchant đến trang Fulfill orders, tực lọc theo order name.

## Acceptance Criteria

- Merchant chỉ có thể fulfill các đơn order line items có payment status là `Paid` và fulfillment status là `Unfulfilled`.
- <span style="background-color: #ffff99;">Nếu merchant [edit order](https://docs.ocg.to/books/shopbase-specs/page/edit-order/6778) khiến payment status chuyển từ `Paid` về `Partially Paid`:</span>
    - <span style="background-color: #ffff99;">Các line items của order sẽ không hiển thị trong danh sách order có thể được fulfill.</span>
    - <span style="background-color: #ffff99;">Sau khi payment status chuyển lại về Paid, merchant có thể fulfill các order này qua ShopBase Fulfillment.</span>
- <span style="background-color: #ffff99;">Nếu merchant [edit order](https://docs.ocg.to/books/shopbase-specs/page/edit-order/6778) mà payment status của order vẫn là Paid thì update lại thông tin order, tính toán lại shipping fee và basecost:</span>  
    
    - <span style="background-color: #ffff99;">Nếu merchant đổi quantity thì update quantity cần fulfill.</span>
    - <span style="background-color: #ffff99;">Nếu merchant thay đổi variant thì update lại warehouse sản phẩm được mapping.</span>
    - <span style="background-color: #ffff99;"><span style="background-color: #ffff99;">Tính toán lại shipping fee và basecost. Xem [Calculate shipping fee and basecost](https://docs.ocg.to/books/shopbase-specs/page/calculation-shipping-fee-and-basecost/8759)</span></span>
- Merchant có thể fulfill orders từ nhiều store. (Ref [Manage orders &amp; claims from multiple stores](https://docs.ocg.to/books/shopbase-specs/page/manage-orders-claims-from-multiple-stores/5874))
- Merchant can search &amp; filter order line items on each tab: 
    - Merchant can search each line item by 
        - order name
        - product name: product name of line item
        - warehouse item: product name of warehouse item.
    - Merchant can filter order line item by the following filter options: 
        - Order date.
        - Product name.
        - Warehouse item.
        - Order country.
        - Tags.
        - <span style="background-color: #eccafa;">Shipping Address Error: Cannot ship to this address, Wrong format shipping</span>
            - <span style="background-color: #eccafa;">Chọn 1 và chỉ 1 </span>
        - <span style="background-color: #eccafa;">Aliexpress Error: list ra các error code khi purchase Ali hệ thống define được</span>
            - <span style="background-color: #eccafa;">Chọn 1 và chỉ 1 </span>
        - <span style="background-color: #eccafa;">Seller response: Responded/No responded/Waiting/Notify seller</span>
            - <span style="background-color: #eccafa;">Cho phép multiple select </span>
- Các order sẵn sàng để fulfill hiển thị ở tab `<strong>To fulfill</strong>`: 
    - Contain order line items that met all the following conditions: 
        - Store product variants has been mapped with warehouse items.
        - [Valid shipping address](https://docs.ocg.to/books/beespecs-archive/page/customer-details/4350)
            - Check nếu country = United State thì trường phone number không required. Đảm bảo các đơn được ship tới US không có status là Cannot fulfill do thiếu số điện thoại khi fulfill orders.
            - Không bắt buộc customer phải có cả First name và Last name. Đảm bảo đơn không có status Cannot fulfill do thiếu first name hoặc last name.
        - Shipping address was supported by logistics partner. The list of country and states which are supported by logistics partner were [configured in Delivery methods on Odoo](https://docs.ocg.to/books/beespecs-archive/page/crosspanda%3Afulfillment%3Aorders%3Aupdate_shipping_method/4351)
    - Merchant có thể nhìn thấy các thông tin sau:  
        
        - Order name
        - Order date: the day order was created.
        - Line item: show product name &amp; variant.
        - Warehouse item: warehouse item that was mapped with line item.
        - Quantity: line item fulfillable quantity in order.
        - Shipping: shipping fee, estimate delivery, shipping method. Xem cách tính [shipping fee và basecost](https://docs.ocg.to/books/shopbase-specs/page/calculation-shipping-fee-and-basecost/8759).
        - Base cost per line item. Xem cách tính [shipping fee và basecost](https://docs.ocg.to/books/shopbase-specs/page/calculation-shipping-fee-and-basecost/8759).
    - Merchant có thể thay đổi shipping method for từng order:
    - Merchant có thể thay đổi mapping sản phẩm: 
        - Merchant click Change mapping &gt;&gt; navigate to [Product mapping page](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/WKY2n5k) so that merchant can change mapping for the current item.
        - If merchant delete variant or product of an order, disable `Change mapping` button, when merchant hover to the button, show tooltip: `This product or variant was deleted, you cannot change mapping but can still fulfill orders.`
    - Merchant có thể [Replace warehouse items](https://docs.ocg.to/books/shopbase-specs/page/replace-warehouse-items/6652)

- <span style="background-color: #bfedd2;">Bổ sung thêm tab **Need to review** </span>
    - <span style="background-color: #bfedd2;">Tab Need to review là tổng hợp tất cả các order tạo fail trên Ali (theo luồng [auto purchase Ali](https://docs.ocg.to/books/shopbase-specs/page/plb-auto-purchase-order-aliexpress/13561))</span>
        - <span style="background-color: #bfedd2;">Order Ali tạo fail sẽ chuyển về tab này, đồng thời **auto gửi alert đến seller** nếu erros là 1 trong các error sau</span>
            1. <span style="background-color: #bfedd2;">"Could not find product variant. May be the variant has been changed/deleted) ([alert](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=4819-33727&t=brMmfWxDPLBd5xCd-4))</span>
            2. <span style="background-color: #bfedd2;">"Variant is out of stock." (tìm thấy product variant nhưng quantity = 0) (chung kiểu [alert với error 1](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=4819-33727&t=brMmfWxDPLBd5xCd-4))</span>
            3. <span style="background-color: #bfedd2;">"Could not find product %v. Maybe the product has been delete." (product link die, [alert)](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=4819-33718&t=brMmfWxDPLBd5xCd-4)</span>
            4. <span style="background-color: #bfedd2;">"Not found shipping carrier." (không tìm thấy shipping country) ([alert](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=4819-33743&t=brMmfWxDPLBd5xCd-4)) </span>
            5. <span style="background-color: #bfedd2;">"Invalid delivery method." (không ship được đến địa chỉ của buyer) (chung kiểu [alert với error 5](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=4819-33743&t=brMmfWxDPLBd5xCd-4)) </span>
            6. <span style="background-color: #bfedd2;">Alert hiển thị tại màn Home, product list, product detail, order list, order detail tương tự spec [Update alert for merchant regarding issues in order fulfillment](https://docs.ocg.to/books/shopbase-specs/page/plb-update-alert-for-merchant-regarding-issues-in-order-fulfillment/14256)) </span>
    - <span style="color: #000000; background-color: #bfedd2;">Bổ sung tab Need to review là nơi chứa các order do hệ thống auto detech không thể fulfill sau khi order được tạo (spec [Update alert for merchant regarding issues in order fulfillment](https://docs.ocg.to/books/shopbase-specs/page/plb-update-alert-for-merchant-regarding-issues-in-order-fulfillment/14256))</span>
        - <span style="color: #000000; background-color: #bfedd2;">Bỏ cột Shipping method </span>
        - <span style="text-decoration: line-through; background-color: #bfedd2;"><span style="color: #000000; text-decoration: line-through;">Bổ sung action **Send alert**</span></span>
            - <span style="text-decoration: line-through; background-color: #bfedd2;"><span style="color: #000000; text-decoration: line-through;">Action này chỉ hiển thị với những order có error từ 5 đến 9 theo [sheet](https://docs.google.com/spreadsheets/d/1XOpYJx27AuqGEmyBptLJZBmDVpnx_Ozdv7VnmpsKi8U/edit?usp=sharing) này</span></span>
            - <span style="text-decoration: line-through; background-color: #bfedd2;"><span style="color: #000000; text-decoration: line-through;">Action này chỉ enable với order chưa có bất kỳ alert nào được gửi đến seller và order erros = `Ali price > quotation price. Please check!`</span></span>
            - <span style="text-decoration: line-through; background-color: #bfedd2;"><span style="color: #000000; text-decoration: line-through;">Nhấn vào -&gt; gửi alert đến seller </span></span>  
                
                - <span style="text-decoration: line-through; background-color: #bfedd2;"><span style="color: #000000; text-decoration: line-through;">Alert được thể hiện trên các màn của Dashboard tương tự case Cost tăng (spec [Update alert for merchant regarding issues in order fulfillment)](https://docs.ocg.to/books/shopbase-specs/page/plb-update-alert-for-merchant-regarding-issues-in-order-fulfillment/14256)</span></span>
        - <span style="color: #000000; background-color: #bfedd2;">Bổ sung thêm các cột: Warehouse item, Seller response, trong đó</span>
            - <span style="color: #000000; background-color: #bfedd2;">Seller response hiển thị status phản hồi của seller sau khi nhận alert</span>
            - <span style="color: #000000; background-color: #bfedd2;">Các status gồm </span>
                - <span style="color: #000000; background-color: #bfedd2;">Waiting: Alert của order đã được gửi cho seller (hệ thống auto hoặc seller nhấn Send alert) và chờ phản hồi </span>
                - <span style="color: #000000; background-color: #bfedd2;">Responded: Alert của order đã được seller phản hồi (chuyển từ waiting sang). Nhấn vào -&gt; mở [pop-up](https://docs.ocg.to/Seller%20responses%20Product:%20Cute%20Gingerbread%20Man%20Drinking%20Cup%20https:/www.aliexpress.us/item/3256804391662950.html%20https:/www.aliexpress.us/item/3256804391662950.html%20https:/www.aliexpress.us/item/3256804391662950.html%20https:/www.aliexpress.us/item/3256804391662950.html%20https:/www.aliexpress.us/item/3256804391662950.html%20https:/www.aliexpress.us/item/3256804391662950.html%20Cancel) để xem phản hồi của seller </span>
                - <span style="color: #000000; background-color: #bfedd2;">No responded: Alert dù đã quá thời gian cho phép của order nhưng vẫn chưa nhận được phản hồi (chuyển từ waiting sang)</span>
                - <span style="color: #000000; background-color: #bfedd2;">No alert: Chưa có alert nào được gửi đến seller cho order này </span>
        - <span style="color: #000000; background-color: #bfedd2;">Bổ dung action Change mapping tương tự tab To-fulfill, nhấn vào -&gt; mở ra màn [Product mapping](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=5576-34315&t=brMmfWxDPLBd5xCd-4) </span>
            - <span style="color: #000000; background-color: #bfedd2;">Tại warehouse, list ra các product generate từ alternative link do seller response</span>
            - <span style="color: #000000; background-color: #bfedd2;">Ops có thể map line product với warehouse product generate từ alternative link do seller response</span>
            - <span style="color: #000000; background-color: #bfedd2;">Done mapping -&gt; auto send SO của warehouse product dc map</span>
        - <span style="color: #000000; background-color: #bfedd2;">Cột Erros, các case hệ thông auto validate faild 4 điều kiện (theo spec <span style="color: #236fa1;">[Update alert for merchant regarding issues in order fulfillment](https://docs.ocg.to/books/shopbase-specs/page/plb-update-alert-for-merchant-regarding-issues-in-order-fulfillment/14256))</span> mã lỗi tương tự các case tạo faild khi auto purchase Ali</span>
        - <span style="color: #000000; background-color: #bfedd2;">Cột Order: bổ sung link dẫn sang page order detail cho từng order line </span>
- Merchant có thể thấy danh sách các line item chưa được mapping ở tab **`Need mapping`**: 
    - Contains order line items which **are not mapped** with warehouse items.
    - Show the following information of each order: 
        - Order name
        - Order date: the day order was created.
        - Line item: show product name &amp; variant.
        - Quantity: line item quantity in order.
    - Merchant có thể [map product](https://www.sketch.com/s/4f5ebd60-7020-4121-9892-b70c3eb71a31/a/WKY2n5k). 
        - If merchant deleted variant or product of an order, merchant không thể mapping cho product variant đó. Tuy nhiên merchant có thể [Replace warehouse items](https://docs.ocg.to/books/shopbase-specs/page/replace-warehouse-items/6652).
        - If merchant discard mapping &gt;&gt; back to `Need mapping` tab.
    - Merchant có thể [Replace warehouse items](https://docs.ocg.to/books/shopbase-specs/page/replace-warehouse-items/6652).
- **`Cannot fulfill`** 
    - **Orders** that met all the following conditions:  
        
        - Invalid shipping address.
        - Shipping address is not supported by logistics partner.
    - Merchant can see following information: 
        - Order name
        - Order date: the day order was created.
        - Line item: show product name &amp; variant.
        - Warehouse item.
        - Quantity: line item quantity in order.
    - Merchant can [Edit shipping address](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s30DCC4524C1615173690488). after merchant update shipping address, re[validate shipping address](https://docs.ocg.to/books/beespecs-archive/page/customer-details/4350)
- Bổ sung thêm các tab **Sent fulfillment request, Awaiting stock, Processing** và **Fulfilled** trong màn hình Fulfill orders. 
    - Tab `Sent fulfillment request` bao gồm những line item đã được gửi fulfill thành công nhưng chưa được update trạng thái luôn.
    - Tab Awaiting stock bao gồm những line item đang ở trạng thái Awaiting stock. Hiển thị nút cancel fulfillment cho từng fulfillment. Khi merchant click `Cancel fulfillment` , mở popup Cancel fulfillment. Xem thông tin về [Cancel fulfillment tại đây](https://docs.ocg.to/books/shopbase-specs/page/fulfill-orders-in-order-detail-with-shopbase-fulfillment/5617).
    - Tab Processing chứa những line item có fulfillment status ở trạng thái Processing. Hiển thị nút cancel fulfillment cho từng fulfillment.
    - Tab Fulfilled chứa những line item có fulfillment status ở trạng thái Fulfilled. Hiển thị nút File a claim ở từng fulfillment. Click vào nút File a claim sẽ navigate merchant đến trang file a claim của orders đó.
- Merchant can only Fulfill orders while on the `To fulfill` tab, if merchant is on others tab &gt;&gt; disable `Fulfill orders` button. Open **Review** sidebar 
    - Show amount of line items that can be fulfill / amount of line items request to fulfill.
    - Show amount of line items that cannot be fulfill / amount of line items request to fulfill.
    - Show list of warehouse items, quantity needed to purchase and product cost (product cost = base cost \* quantity).
    - Show checkbox `Auto purchase enough items to fulfill`
- After merchant click Checkout, open [Pay by ShopBase balance](https://docs.ocg.to/books/shopbase-specs/page/unify-payment-flow-to-use-balance-for-all-shopbase-services/5210) popup to charge: 
    - If the fulfillment request includes a purchase order: 
        - Charge shipping fee of all items and additional product cost of Out of stock items.
        - Invoice type: `Charge shipping fee and purchase order ShopBase Fulfillment`.
        - Invoice detail: `Paid for purchasing x items and shipping of y orders`
    - If the fulfillment request does not include a purchase order: 
        - Charge shipping fee of all items.
        - Invoice type: `Charge shipping fee ShopBase Fulfillment`
        - Invoice detail: `Paid for shipping of x orders`
    - Please note that some merchant have option to Pay Later. (Ref: [Unify payment flow to use Balance for all ShopBase services](https://docs.ocg.to/books/shopbase-specs/page/unify-payment-flow-to-use-balance-for-all-shopbase-services/5210))
- If charge successfully: 
    - Create Purchase order to buy Out of stock items
    - Change line item fulfillment status to **Sent fulfillment request**
    - After fulfillment request had been processed, change fulfillment status of of Out of stock items to **Awaiting Stock.** When Purchase agent done DO OUT, change fulfillment status to Processing. (Ref [Odoo - Done DO INs](https://docs.ocg.to/books/shopbase-specs/page/done-receipts-%28do-in%29/8798))
    - After fulfillment request had been processed, change the fulfillment status of In stock items to **Processing**  
        
        - Create a Delivery order with status `Processing` in Odoo.
- Sau khi meAll actions will be logged in [order timeline](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s03D48199D11609225089209)  
    
    - Merchants send fulfillment request (success)
    - Order chuyển trạng thái processing
    - ShopBase fulfillment fulfills the order.

## References

- [Odoo - Done DO OUTs](https://docs.ocg.to/books/shopbase-specs/page/odoo---done-do-outs/8805)
- [Odoo - Done DO INs](https://docs.ocg.to/books/shopbase-specs/page/done-receipts-%28do-in%29/8798)
- [Odoo - Generate tracking number](https://docs.ocg.to/books/shopbase-specs/page/odoo%3A-generate-tracking-number/8806)
- [SBFF - Calculate shipping method and basecost.](https://docs.ocg.to/books/shopbase-specs/page/calculation-shipping-fee-and-basecost/8759)
- [Odoo - Config shipping method](https://docs.ocg.to/books/beespecs-archive/page/crosspanda%3Afulfillment%3Aorders%3Aupdate_shipping_method/4351)
- [Replace warehouse items](https://docs.ocg.to/books/shopbase-specs/page/replace-warehouse-items/6652).
- [Manage orders &amp; claims from multiple stores](https://docs.ocg.to/books/shopbase-specs/page/manage-orders-claims-from-multiple-stores/5874)
- [Unify payment flow to use Balance for all ShopBase services](https://docs.ocg.to/books/shopbase-specs/page/unify-payment-flow-to-use-balance-for-all-shopbase-services/5210)

## Future improvement

- Merchant can create custom filter on Fulfill order page.
- Update logic calculating shipping fee so merchant can prioritize line item that have enough stock in the warehouse.

## Test case

- Test design: [https://docs.ocg.to/books/qa---test-design/page/update-fulfill-order/8034](https://docs.ocg.to/books/qa---test-design/page/update-fulfill-order/8034)
- Test case: [https://docs.google.com/spreadsheets/d/1RSIR\_rRHp3WYhO5rWRoYzjzG1QjK-IakL-SGNh7ywAc/edit#gid=0](https://docs.google.com/spreadsheets/d/1RSIR_rRHp3WYhO5rWRoYzjzG1QjK-IakL-SGNh7ywAc/edit#gid=0)