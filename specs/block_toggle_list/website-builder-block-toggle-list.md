# Website Builder - Block - Toggle list

As a user (website editor/admin), I want to add a Q&A content, it's include question list and the linked answers so that is very helpful for my clients explore more information.

## Resources

[https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=6693%3A140633](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=6693%3A140633)

 ![image-1659283501123.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/btzMrLAHk8RQMhEL-image-1659283501123.png)

[Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64354-208420&mode=design&t=2oYuM3KaprbDn2CO-11)

## Acceptance Criteria

* Cấu trúc từng Item
  * Tiêu đề
  * Đoạn văn bản
  * Button "Expand"
* Default setting:
  * Tiêu đề = H4 / Sample Text: "Input your Title here"
  * Đoạn văn bản = P2 / Sample Text: "Input your paragraph here"
* Expand button có 2 trạng thái Expand và Collapse
  * Expand -> Hiển thị Đoạn văn bản
  * Collapse -> Ẩn đoạn văn bản
  * Button cũng thay đổi theo trạng thái của Item
* User có thể click vào Icon để expand từng item ra để preview
* User click vào vùng text của Tiêu đề hoặc Đoạn văn bản để edit nội dung
* User click vào nút "Add more" Để thêm 1 item mới. item mới thêm có các Default setting.
* Maximum có 10 items -> Đến Item thứ 10 thì ẩn nút "Add more"

**SETTING**

 ![image-1659284672418.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/TViTUTGGocEXcD9D-image-1659284672418.png)

* Side bar setting - User có thể đổi màu cho Tiêu đề và Đoạn văn bản
* User có thể setting Block hiển thị mặc định ở 1 trong 2 trạng thái:
  * ON: Tự động expand toàn bộ Item
  * OFF: Đóng toàn bộ các Item, User tự expand/collapse manual.

**RESPONSIVE**

 ![image-1659284796127.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/5NTYci8KGOS1p9bX-image-1659284796127.png)

* User chỉ điều chỉnh được độ rộng của Block
* Chiều cao của Block tăng/giảm theo số lượng item
* Khi tăng/giảm chiều rộng của Block thì các text cũng xuống dòng theo chiều rộng thực tế.

**DEFAULT STATE KHI THÊM MỚI**


* Những settings mặc định khi thêm mới Block:
  * 3 items
  * "Input your Title here"
  * "Input your Paragraph here"
  * Title Color: Màu \[4\]
  * Paragraph Color: Màu \[5\]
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
  * Default Expand = ON