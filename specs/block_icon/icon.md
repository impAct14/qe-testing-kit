# Icon

As a ShopBase merchant, I want to add icon from library to symbolize for some contents so that make my web more attractive and lively.

## Resources

* [Wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=5181%3A133477)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64354-198843&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context

* User insert block icon để minh họa cho các nội dung trên website
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Sau khi drop block icon từ Insert Panel vào User có thể chỉnh sửa style và settings của icon
* Styles bao gồm các thuộc tính:
  * icon color: thuộc tính này sử dụng widget [color picker](https://docs.ocg.to/books/shopbase-specs/page/website-builder---vue-block---widgets/12700#bkmrk-color-picker-0), khi user đổi màu thì sẽ đổi màu của block icon.
  * [Position](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---change-the-block-position/12352), [align](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---alignment/13092), [width, height](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---size-resize-the-block/12355), [background](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---background/12581), [border](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---border/12580), [opacity](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---opacity/12585), [radius](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---radius/12586), [shadow](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---shadow/12582), [padding](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---padding/12583), [margin](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---margin/12584).
* Setting bao gồm các thuộc tính
  * Icon: thuộc tính này sử dụng widget [icon.](https://docs.ocg.to/books/shopbase-specs/page/website-builder---vue-block---widgets/12700#bkmrk-icon) Merchant có thể chọn icon từ list các icon mà ShopBase cung cấp. Merchant có thể search icon theo tên. Hover vào icon thì sẽ hiện tên của icon đó.
  * Action:
    * merchant có thể lựa chọn xem việc click vào icon sẽ scroll đến 1 section, mở 1 link hay không xảy ra behavior gì. Mặc định giá trị là Select.
    * Tùy thuộc vào giá trị mà merchant set up ở action thì target sẽ khác nhau
      * Action = Select thì hide trường Target.
      * Action = Go to a section thì show dropdown để user có thể lựa chọn section trên trang hiện tại, kể cả section đã bị hide.
      * Action = Open a link thì show input để merchant điền link
        * Nếu để trống: không có action gì xảy ra khi click vào icon ở webfront
        * Nếu full path (Ex: https://...) thì click vào icon ở webfront sẽ mở link đó.
        * Nếu điền định dạng không phải link full path thì dẫn đến relative path.
        * Merchant có thể set up mở link ở tab mới.
* Nguồn library icon: <https://fonts.google.com/icons>
  * Thứ tự của icon sắp xếp theo tiêu chí most popular của Google
* Merchant chỉ có thể resize width của block icon
  * Khi merchant resize width thì kích cỡ của icon cũng sẽ tự động điều chỉnh theo mà vẫn giữ nguyên ratio.
  * Khi merchant chỉnh sửa width thì kích cỡ của icon cũng sẽ tự động điều chỉnh theo mà vẫn giữ nguyên ratio.
* Ở quick bar setting show action Change icon [như design](https://fonts.google.com/icons), khi merchant click vào action này thì mở tab Settings.
* Những settings mặc định khi thêm mới Block:
  * Icon check
  * Action: Select
  * Color: Màu \[3\]
  * Size: 24px
  * Width = 24px
  * Height = Auto
  * Background = none
  * Border = none
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront