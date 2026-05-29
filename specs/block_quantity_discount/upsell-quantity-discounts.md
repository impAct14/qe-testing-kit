# Upsell - Quantity Discounts

As a merchant, I want to customize the display of Quantity discounts offers on my store, so that it fits best with the visual of my store and effectively push buyers to buy more and increase AOV & AOI.

## Resources

* Quantity discount
  * [Wireframes](https://www.figma.com/file/7BZeiPqMsXSNGZhlrSdRXE/ShopBase-App-%26-App-Store?node-id=7694%3A152594&t=80RKeIIrXsuUabnl-0)
  * [Design](https://www.figma.com/file/29Rxtp2FFBF9qIXVMTzQc1/Upsell---Dashboard?type=design&node-id=707-49494&mode=design&t=3O7cNsN8B1gBdY1F-11)
* Enhanced quantity discount
  * [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/Web-Builder-Wireframe?type=design&node-id=51064%3A59155&mode=design&t=QVz7jkAUTgxVnPze-1)
  * Design

## Acceptance Criteria

#### Style

* Block có đủ settings common của 1 basic block trong WB
* User có thể chọn các option alignment cho Heading của offer
* User có thể thay đổi shape cho khung hiển thị offer và button Add

#### Settings

* Quantity discounts mặc định được gắn với page data
  * User không thể thay đổi data source trong block
  * Khi chuyển đổi data source của section chứa Quantity discounts sang 1 entity khác (không phải product mặc định) -> Quantity discounts block sẽ hiển thị offer của entity mới
    * VD user kéo Quantity discounts block vào section mới với data source = A -> check list offer có target product = A -> show ra offer có ưu tiên cao nhất
* User có thể bật/tắt Heading:
  * Default = bật
* User có thể bật/tắt Total price (gồm giá gạch và giá đã giảm):
  * Default = bật
* ==User có thể bật/tắt "Add to cart" button==
  * ==Default = bật==
  * ==Khi bật -> User có thể settings CTA action khi buyer click vào button Add trong offer:==
    * ==Go to Cart page==
    * ==Continue shopping==
      * ==Đây là default option==
* ==User có thể bật/tắt hiển thị Badge==
  * ==Default = bật==
  * ==Khi bật → User có thể thay đổi label của badge và vị trí hiển thị badge== 
    * ==Mặc định:  Most popular==
    * ==Vị trí mặc định:== 
      * ==Nếu chỉ có 1 offer thì offer đó hiển thị badge==
      * ==Nếu có từ 2 offer trở lên thì hiển thị badge ở offer thứ 2==

#### Enhanced quantity discount

* Block enhanced quantity discount cũng show list các discount của 1 upsell offer có type là quantity discount nhưng layout sẽ khác. 
  * Thuộc [concept single-source block](https://kb.ocg.to/doc/website-builder-data-sources-variables-LGzifbM3FS#h-single-source-blocks) với data source là product
* Block show những thông tin sau
  * Ảnh của từng offer discount. 
  * Offer discount name: có format là "Min quantity x product name"
  * Total price before discount. Total price =quantiy của offer discount x price per item của selected variant (pick first variant by default)
  * Total price after discount.
  * Price per item before discount.
  * % saving là % chênh lệch giữa `total price after discount` vs `total price before discount`
* Trong WB ngoài bộ setting basic seller có thể: 
  * Sửa được label của offer discount được mark là popular. Default show `Recommended deal` 
  * Sửa được label của `Buy now` button. Default show `Buy now`
* Ở ngoài storefront
  * Most popular offer discount hiển thị đầu tiên.
  * Buyer chọn offer discount thì sẽ chọn được variant, by default chọn variant đầu tiên.
  * Buyer chọn offer discount có x quantity thì sẽ chọn được variant của từng line item.
* Click button `Buy now` thì sẽ add to cart các sản phẩm được chọn và checkout luôn. 

## Note (optional)

* Nếu block Quantity discounts được kéo ra 1 section riêng không chứa block Variant selector. Khi buyer click button Add:
  * Nếu product có chứa custom option -> show message "Please select variants."
  * Nếu block không có selected variant -> show message "Please select variants."
  * Nếu block có selected variant -> add product vào cart với selected variants như bình thường.

## Ideas for next updates

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.