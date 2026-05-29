# Website Builder - Website Settings - Cart Goal

As a merchant, I want to be able to set up cart goal in web builder, so that I can display cart goal on my store and motivate buyers to reach a certain order value.

## Resources

Update May 2024: Task

* Wireframe


* Wireframes
  * [Tắt cart goal](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=18944%3A281494&t=FWXrRoKGQfHerDUb-0)
  * [Bật cart goal](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=18944%3A281417&t=FWXrRoKGQfHerDUb-0)
* [Design](https://www.figma.com/file/OEoIHguXcouQpAaxI2NaGT/Website-Builder?type=design&node-id=1301-423206&mode=design&t=CSPY85ZGddOEvQct-11)
* [Test design](https://docs.ocg.to/books/qa---test-design/page/new-ecom---cart-block-cart-page-cart-goal/13656)

## Acceptance Criteria

* User có thể vào mục Website Settings để cấu hình Cart goal trong Web Builder
* User có thể cấu hình color của Cart goal bằng color picker của WB
* User có thể select icon cho Cart goal
* User có thể cấu hình goal amount trong Cart goal
  * Mặc định là 150
  * Chỉ cho nhập dạng number, > hoặc = 0
* ==User có thể set up discount cho block cart trong website settings. Discount này work như 1 upsell discount, khi subtotal của cart thỏa mãn điều kiện, discount được apply ngay ở trong cart==
  * Logic apply discount tham khảo spec [Stack discount](https://kb.ocg.to/doc/stack-discount-eKHY0wvNMb) 
* User có thể on/off offer discount
  * Mặc định = OFF
  * Khi off, block cart goal vẫn hiển thị trên storefront theo setting discount này nhưng buyer sẽ ko được áp dụng discount code
  * Khi on, nếu buyer có subtotal (tổng giá sp chưa qua discount) = goal amount setting của block thì discount code sẽ được hiển thị từ bước cart
* User có thể lựa chọn discount type: Percentage, Amount, Free shipping
  * Mặc định = FREE SHIPPING
* Hiển thị text sau với từng loại discount 

| Discount type | Khi chưa reach goal | Khi reach goal |
|----|----|----|
| Percentage | Buy {currency_sign}{`Cart_goal` - `Subtotal`} more to get {discount_value} OFF entire order | Congrats! You are eligible for {discount_value} OFF entire order |
|    | *Ví dụ: Buy **$48** more to get **15% OFF** entire order* | *Ví dụ: Congrats! You are eligible for **15% OFF** entire order* |
| Amount | Buy {currency_sign}{`Cart_goal` - `Subtotal`} more to get {currency_sign}{discount_value} OFF entire order | Congrats! You are eligible for {discount_value} OFF entire order |
|    | *Ví dụ: Buy **$48** more to get **$23 OFF** entire order* | *Ví dụ: Congrats! You are eligible for **$23 OFF** entire order* |
| Free shipping | Buy {currency_sign}{`Cart_goal` - `Subtotal`} more to enjoy FREE SHIPPING | Congrats! You are eligible for FREE SHIPPING |

* \

## Note (optional)

## Ideas for next updates

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.