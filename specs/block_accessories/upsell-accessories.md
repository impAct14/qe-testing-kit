# Upsell - Accessories

As a merchant, I want to customize the display of Accessories offers on my store, so that it fits best with the visual of my store and effectively recommend recommend related products to buyers, thus increase AOV & AOI.

## Resources

* [Wireframes](https://www.figma.com/file/7BZeiPqMsXSNGZhlrSdRXE/ShopBase-App-%26-App-Store?node-id=7976%3A166097&t=80RKeIIrXsuUabnl-0)
* [Design](https://www.figma.com/file/29Rxtp2FFBF9qIXVMTzQc1/Upsell---Dashboard?type=design&node-id=707-53224&mode=design&t=3O7cNsN8B1gBdY1F-11)

## Acceptance Criteria

* Default show tối đa 3 products trong offer
* Nếu có nhiều hơn 3 products -> show button *View more products* để hiển thị toàn bộ product trong offer
* Nếu có nhiều hơn 1 offer được gắn với target product -> show button *Next/Back*

#### Style

* Block có đủ settings common của 1 basic block trong WB
* User có thể chọn các option alignment cho content của offer
* User có thể thay đổi shape cho khung hiển thị offer, button Add và button Next/Back

#### Settings

* Accessories mặc định được gắn với page data
  * Khi chuyển đổi data source của section chứa accessories sang 1 entity khác (không phải product mặc định) -> accessories offer sẽ hiển thị recommended products của entity mới
    * VD user kéo Accessories block vào section mới với data source = A -> check list offer có target product = A -> show ra các offer đó theo thứ tự ưu tiên
* User có thể bật/tắt heading của offer
  * Default = bật
* User có thể settings CTA action khi buyer click vào button Add trong offer:
  * Go to Checkout page
  * Go to Cart page
  * Continue shopping
    * Đây là default option

## Note (optional)

## Ideas for next updates

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.