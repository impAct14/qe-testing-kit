# Website Builder - Block - Discount code

As a merchant, I want to display all discounts have been applied and could be applied manually, so that my customers are encouraged to purchase

## Resources

* [Trello card (April 2024)](https://trello.com/c/UNGEOt7R/11063-s41-optimize-atc-flow-wb-block-discount-code-merge-quantity-discount?filter=member:dao_viet_phuong)
  * [Wireframe](https://www.figma.com/file/HcVc1H489L995ZV3VkZiXO/ShopBase-Dashboard-Wireframe?type=design&node-id=23461%3A17996&mode=design&t=hMduVjP0n5Y2vqLX-1)
  * [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=79305-19819&mode=design&t=9X6V35L2po2qyRAz-0)

## Flows, Scenarios (optional)

Block discount code lấy data discount từ modules Discount và Quantity upsell. Block có thể include 3 loại discount sau:

* Discount code `public`: loại cần buyer phải tự copy paste để apply
* Automatics code: tự apply nếu đơn hàng thỏa mãn điều kiện

## Acceptance Criteria

### Design

* Block này có thể kéo ra được từ insert panel vào product page, cart page, checkout
  * Khi ở các page khác thì trong insert panel ko hiển thị block này
  * Có thể kéo nhiều hơn 1 block vào trang
  * Block này cho vào mục product trong insert panel

    ![](attachments/17db3d03-582c-4da5-bde3-f2ad27758cb1.png " =147x154")
* Format ticket/tag/list bao gồm:

  ![](attachments/45549ee6-df28-408c-9f93-94b3409a1a29.png)
  * 1/ `{Discount type - value}` → thay đổi theo Discount type

    ![](attachments/ff312be8-5ed8-44d0-89b1-e9f411e9fb7f.png " =442x158")
    * Type = Percentage → hiển thị = {value}% OFF
      * Ví dụ: **15% OFF**
    * Type = Fixed amount → hiển thị = SAVE {currency_sign}{value} 
      * Currency lấy theo global switch trên storefront
      * Ví dụ: **SAVE __đ__15,000** 
    * Type = Free shipping → hiển thị = **FREE SHIPPING**
    * Type = Buy X get Y → hiển thị = BUY {quantity of X} GET {quantity of X} FOR FREE/{percentage} OFF
      * Ví dụ: **BUY 1 GET 2 FOR FREE / BUY 1 GET 2 FOR 50% OFF**

        ![](attachments/d7ba149d-aa20-4fbd-b54b-e7f5fcb6f610.png " =368x239")
  * 2/ `{Fixed text theo condition}`→ thay đổi theo Minimum requirement

    ![](attachments/7ce77a26-acd1-4247-bd68-c8efbd8e7740.png " =442x112")
    * Requirement = None → hiển thị = When purchase the product
    * Requirement = Min purchase amount → hiển thị = When purchase {currency_sign}{value}
    * Requirement = Min purchase items → hiển thị = When purchase {number} items
    * Đối với type = Buy X get Y ko có min requirement → hiển thị = When purchase the product
  * 3/ `{Apply to}` → thay đổi theo mục Apply to, riêng với type Freeship là mục country

    ![](attachments/971988aa-e90a-4142-957c-989ab99f3a36.png " =515x111")
    * Entire order → hiển thị: Apply to entire order
    * Specific collections + Specific product→ hiển thị: Apply to this product
    * Với case Type = Free shipping thì field này hiển thị country được app dụng
      * All country → Hiển thị = Apply to this product
      * Specific countries → Hiển thị = Apply when shipping to {number} countries. Nếu chỉ set 1 country đc free ship thì hiển thị = Apply when shipping to {country_name}
  * 4/ `{Usage limit}` (nếu có) → thay đổi thay mục Usage limit

    ![](attachments/02ca338c-a66a-4624-a15a-b2eee4386def.png " =515x113")
    * Limit to 1 use per customer → Hiển thị = One time use
    * Limit no of times this discount can be used → Hiển thị = Only {number} uses left
      * Ví dụ: Only 5 uses left
    * Nếu ko tick vào checkbox nào thì ko hiển thị text field này
  * 5/ `{Active date}` (nếu có)→ thay đổi theo mục active date

    ![](attachments/d01a35de-11ea-4c07-aa42-b52a4adfe45c.png " =294x152")
    * Nếu ko có end date → Không hiển thị text cho field này
    * Nếu có end date → Hiển thị = From {date} to {date}
      *  Ví dụ: From Mar 23, 2023 to April 26, 2023 ==(cần QE check lại format date nhé)==

### Design setting của block

* Bao gồm các setting design common
* User có thể select 3 types:
  * Tag
  * Ticket
  * List

### Get data

* Block discount code lấy data discount từ modules Discount. Block include 2 loại discount sau
  * (1) Discount code (public): loại cần buyer phải tự copy paste để apply
    * Tại Discount thêm tính năng public/private discount code
      * Discount code manual sẽ ko tự apply vào cart
      * Nếu code được public thì sẽ hiển thị trong block Discount Code

        ![Trong màn Discount > Code > Create/edit code](attachments/7a18681a-058a-4e2c-a214-da900954de00.png " =499x251")
  * (2) Automatics code: tự apply nếu đơn hàng thỏa mãn điều kiện
* Block discount code **không** bao gồm
  * Discount code private 
  * Discount code và Auto code chỉ dành cho specific customers
  * Discount code và Auto code có status `Inactive`
* Trên UI show ra 2 loại, ưu tiên show theo thứ tự
  * Các discount `Collected`: là discount automatics, thỏa mãn sản phẩm source của block
  * Các discount cần đc apply manual: là discount manual, thỏa mãn sản phẩm source của block

### Setting content của block

* Có thể chọn và thay đổi data source cho block:
  * Specific product → hiển thị các discount apply cho sản phẩm đó, bao gồm các discount apply to
    * Entire order: áp dụng đc cho mọi sp nên show
    * Specific collections: nếu sản phẩm thuộc collection đc chọn thì hiển thị discount
    * Specific product: Nếu có sp hoặc có variant được chọn thì hiển thị discount

      ![](attachments/a1290d53-f8dd-4525-9a8b-e042c20a19d8.png " =368x253")
  * ==Technical limit:== [==Thread==](https://ocgwp.slack.com/archives/C2SAH41PB/p1712841007826609?thread_ts=1712834208.669409&cid=C2SAH41PB) 
    * Chỉ show được các discount apply cho default variant của sản phẩm
    * Chỉ show được discount của max 100 collections. Trong case user có > 100 collections thì ko query được các collection đằng sau
  * Products in cart → hiển thị các discount apply cho các sản phẩm in cart
    * Discount nào apply cho nhiều sản phẩm thì chỉ hiển thị 1 lần. Ví dụ: discount entire order, discount cho specific collection trong đó có product A B được add vào cart → chỉ hiển thị 1 ticket duy nhất
  * All product → hiển thị các discount có thể apply được cho mọi sản phẩm, exclude các discount cho specific collection và specific product
* Nếu block được kéo vào product page: Source mặc định là `specific product`, là product nào thì lấy theo source của section
  * Nếu source của section ko phải là 1 product cụ thể (source = collection, blog,…) thì block discount code hiển thị placeholder với status missing data
* Nếu block kéo vào cart page và checkout: Source mặc định là `Products in cart`
* User có thể set để show/hide các discount `collected`![](attachments/8721cb82-b207-4246-82c7-adac4681babc.png)

## Note (optional)


## Risks

!!Quality Checklist!!

* !!Liệt kê các risk, highlight các risk khả năng xảy ra cao để Dev & QE team nắm được và liên kế hoạch tương ứng!!

## Ideas for next updates

!!Quality Checklist!!

!!Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.!!

* !!List thêm các ý tưởng và hướng phát triển tiếp theo của feature!!
  * !!Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin!!
* !!Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)!!

## Technical Note

!!Quality Checklist!!

* !!Viết dạng free form hoặc link tới các doc chưa technical design, note.!!
* !!Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.!!