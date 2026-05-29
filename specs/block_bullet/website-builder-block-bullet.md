# Website Builder - Block - Bullet

As a user (website editor/admin), I want to add a list with variant bullet icon so that make my paragraph to be ordering and lively

## Resources

[https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=5551%3A131916](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=5551%3A131916)

 ![image-1658222828232.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/1udVFQjon3pDOtdD-image-1658222828232.png)

[Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64354-202009&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context

* User insert block bullet để minh họa cho các khối nội dung lớn khi edit website.
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Bản chất Block Bullet giống như [Block Text](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---text/12587) dạng listing song có các điều chỉnh và thiết lập riêng
* Khi User kéo thêm mới 1 Block Bullet vào sẽ hiển thị mặc định:
  * 3 đoạn paragraph
  * (Update) Font-Style = Paragraph 2
  * 3 icon mặc định [\[Dot\]](https://icons.getbootstrap.com/icons/dot/)
  * Sample text: "Bullet 1, Bullet 2, Bullet 3" tương ứng với 3 đoạn văn

**SETTING**

 ![image-1658465910392.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/kuN4GrkqE1rP7Vw2-image-1658465910392.png)

**QUICK BAR SETTING**

* Cho phép đổi màu text
* Cho User chọn Font Style Paragraph 1, 2, 3
  * Text decoration:
  * Bold
  * Italic
  * Strikethrought
  * Underline
* Text align:
  * Right
  * Left
  * Center
* Hyperlink:
  * Cho phép user gán liên kết cho 1 text hoặc cả đoạn paragraph
  * User có thể remove đường link bằng cách ấn nút X

**SIDE BAR SETTING**

* Hiệu chỉnh Bullet Color theo cả 2 option bộ màu preset sẵn của Website Style và màu custom
* User có thể add thêm hoặc xóa Bullet ở Side bar. WebFront cũng thêm / xóa 1 đoạn paragraph tương ứng.
* Ngược lại, User biên tập text ở Webfront nếu thêm/xóa đoạn thì Side bar cũng thêm/xóa tương ứng.
* Bullet mới thêm có biểu tượng như Bullet trước nó
* Icon của Bullet có size mặc định 20x20px

**DEFAULT STATE KHI THÊM MỚI**


* Những settings mặc định khi thêm mới Block:
  * 3 items
  * Content Source: Icon Play Circle
  * Color: Màu \[3\]
  * Text Color: Màu \[5\]
  * Width = 50%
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