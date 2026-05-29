# Website builder - Block - Variant picker

As a ShopBase merchant, I want to  customize the style of the variant, so that I can design my product page beautifully

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=18119%3A268875)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-129976&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context (optional)

* Merchant vào web builder để design trang product page

## Flows, Scenarios (optional)

### Main Flows

### Other Flows, Cases

## Acceptance Criteria

* Merchant có thể insert được block variant picker từ insert panel
  * Block chỉ nhận biến product variant.
  * Nếu section hoặc page hiện tại đang lấy data source từ 1 product thì block sẽ tự động được map với biến product variant của product đó.
  * Thứ tự hiển thị của option tuân theo thứ tự của options trong product detail.
  * Nếu merchant chọn option có Preview button ở setting Personalization preview (Dashboard > Setting > Print-on-Demand) và sản phẩm có custom option & merchant chọn thì các option này cũng sẽ hiển thị cùng với nút Preview your design.
* Variant picker là 1 single source block theo concept [data sources and variables](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-sources-variables/13335#bkmrk-connect-block-force-)
* Merchant có thể chỉnh sửa styles của block ở tab design bên sidebar setting
  * Option label color: màu của option label. VD: Style, Size
  * Layout: dạng dropdown hoặc button
  * ==Thumbnail preview: ô chọn variant option sẽ có thể preview dưới dạng thumbnail. Thumbnail có thể là màu hoặc ảnh==
  * ==Với thumbnail only: user có thể set image ratio với các preset: 1:1, 3:4, 4:3 với kích thước to rõ ràng hơn trước (Với Type = Dropdown thì ko có layout này)==
  * ==Cả 3 layout đều có thể show các variant options trong slider==\n==User có thể custom với từng variant color, variant image, variant kiểu text sẽ show trong slider hay không==
  * Logic swatch variant
    * Color : merchant setup product option - value có các giá trị theo [hướng dẫn](https://help.shopbase.com/en/article/enable-color-swatches-1khlct7/#3-a-prepare-your-products) thì khi chỉnh setting này, các option value sẽ hiện thị thumbnail màu.
      * logic color swatch: 
        * khi các value trong option variant (color, colors, colour, colours, không phân biệt hoa thường) đều match với bảng màu thì có thể swatch color 
        * chỉ cần 1 value không match với bảng màu thì sẽ hiện text chứ không swatch
    * Image : merchant cần upload image cho từng variant theo [hướng dẫn](https://help.shopbase.com/en/article/create-and-enable-variant-group-swatches-1d6d5ks/#3-a-create-variant-group-swatches) thì khi chỉnh setting này, các option value mới hiển thị dạng ảnh. 
      * logic image swatch: image swatch sẽ được show theo option varaint được chọn làm variant group trong product detail http://joxi.ru/4AkXN1viV5vJQr
        * điều kiện để swatch được image:

             + tất cả các group đều có ảnh

             + tất cả các value trong 1 group đều cùng ảnh
          * ảnh của group này không được tồn tại ở các group khác
      * Lưu ý:
        * khi trong cùng 1 option variant vừa có image swatch vừa có color swatch thì ưu tiên swatch theo color
        * variant type dropdown chỉ có 2 value: text và image/color + text. variant type button có thêm value image/color only
      *  Ưu tiên color preview trước image preview khi hiển thị ngoài storefront.
  * Spacing between options: khoảng cách giữa 2 option với nhau.
  * Spacing between variants: khoảng cách giữa 2 variant trong cùng 1 option với nhau.
  * Ngoài các thuộc tính trên, merchant có thể chỉnh sửa các thuộc tính common của 1 block: width, background, radius, opacity, shadow, border, padding, margin.
* Merchant chỉ có thể resize width của block
  * Block có 1 min width, merchant không thể kéo bé hơn min width
  * Height của block sẽ luôn auto hug content.
* Behavior trên webfront
  * Buyer chỉ chọn được các variant available và không bị sold out.
    * Nếu buyer select 2 cặp option - value mà variant đó không xuất hiện trong product admin thì button add to cart và buy now sẽ chuyển sang trạng thái unavailable.
  * Nếu được setting đúng thì size chart sẽ hiển thị trên webfront trong block product variant picker. Logic setting theo từng platform như sau
    * Với SB:
      * Nếu sản phẩm có option Size: Size chart sẽ hiển thị cạnh option này khi và chỉ khi merchant tạo và enable size chart theo [hướng dẫn sau](https://help.shopbase.com/en/article/how-to-create-your-own-size-chart-rfzy82/).
      * Nếu sản phẩm không có option Size, size chart không hiển thị
    * Với PB
      * Size chart của PB được lấy từ hive-pbase → size chart
      * Với PB không có option enable size chart trong variant picker, chỉ cần có config sẽ show size chart
      * Có hỗ trợ convert từ inch-> cm
    * Với PLB
      * Size chart của PLB được lấy từ shop template
      * Size chart được enable tùy theo option được config, k bắt buộc phải là option Size
      * Với PLB không có option enable size chart trong variant picker, chỉ cần có config sẽ show size chart
      * Có hỗ trợ convert từ inch → cm
      * [Specs size chart của PLB](https://docs.ocg.to/books/shopbase-specs/page/plb-build-size-chart-tool-in-shop-template/10675)
  * Custom option: với custom option upload file, nếu đi qua layout của printbase/printhub thì sẽ mở popup crop image, còn shopbase thì không. Nguyên nhân do printbase/printhub có ratio nhất định nên cần phải crop ảnh theo ratio, còn shopbase thì không nên không cần crop ảnh.
* Default styles & settings khi add 1 block mới, xem trong design

## Note

* Đối với product không có variant:
  * Default lúc kéo block: ô vuông gạch chéo như design <https://imgur.com/nEQxI2G> (chỉ hiện ở WB, không hiện SF)
  * Sold out: ô vuông gạch như design <https://imgur.com/nEQxI2G> (chỉ hiện ở WB, không hiện SF), btn Add to cart => Sold out
* Đối với product có nhiều variant:
  * Sold out tất cả variant: hiện đủ variant, btn Add to cart => Sold out
* Đối với product có 1 variant:
  * Khi "Hide selector when option has one value" turn **ON**
    * Default lúc kéo block: block trống
    * Sold out: block trống, btn Add to cart => Sold out
  * Khi "Hide selector when option has one value" turn **OFF**
    * Default lúc kéo block: hiện 1 variant
    * Sold out: hiện 1 variant, btn Add to cart => Sold out

## Ideas for next updates

* Disable unavailable combination: nếu bật option này thì sẽ disable unavailable variant. VD: Nếu Option A chọn value 1 thì chỉ sẽ active những value của Option B mà tạo thành variant. Disable những value không tạo thành variant.

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.