# Website Builder - Block - Container

As a user (website editor/admin), I want to add a box that contain other blocks so that make all children blocks have same setting and properties and they will grouped up to move follow mother block.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=22444%3A309204&t=1SPMsHbu84FOLvhd-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-204977&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context

* User insert block container để chứa các đối tượng Block khác (cùng 1 nhóm).
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Block Container là một block empty, chỉ có các Common Setting
* User có thể kéo thả các Block khác vào trong Container.
* Các tương tác của Block khác với Block Container tương đồng như khi tương tác với Column:![image-1658284785550.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/heEu5zmsji3bxFRS-image-1658284785550.png)
  * Các Block khi được kéo vào được định nghĩa là con của Block Container khi: User di chuột đi qua đường biên (border) của Block Container.
  * Layer Panel cũng sắp xếp lại thứ tự/vị trí khi một Blocks con được kéo từ Column khác sang.
  * Khi User kéo thả các Block khác vào Container thì cũng sẽ check position = Auto hoặc Manual để nhận chứa và sắp xếp các Block.(QA: Hiện tại khi kéo block vào container, block luôn có position = Auto)
  * Các Block khi được thả vào trong Container mặc định sẽ có Statics = Off (Có thể dịch chuyển tự do trong Container)
  * Khi User di chuyển toàn bộ Container thì các Block con bên trong cũng thay di chuyển theo tương ứng.

\*\*SETTING \*\*

 ![image-1658466042265.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/Tjw2q35Emtk3mtxc-image-1658466042265.png)

* Merchant có thể điều chỉnh được layout của cho các block bên trong giữa 2 option: Horizontal & Vertical
  * Khi Direction được set `Horizontal`
    * Các block bên trong container được tự động sắp xếp theo hướng từ left → right
    * Default Alignment = Left
  * Khi Direction được set `Vertical`
    * Các block bên trong container được tự động sắp xếp theo hướng từ top → bottom
    * Default Alignment = Top
* Merchant có thể thiết lập thêm được layout của các block nằm trong container
  * Direction: Vertical, Horizontal
    * Thứ tự sắp xếp của block dựa trên vị trí hiện tại của block
  * Align: Là alignment với các block ở trong. Nếu direction = Vertical thì có align Top, Middle, Bottom. Nếu direction = Horizontal thì có align Left, Center, Right.
  * Spacing
    * Merchant có thể set được giá trị khoảng cách giữa các block
    * Giá trị min = 0, max 32px.
* Clip content: Nút Clipping Content switch giữa  2 trạng thái: On/Off
  * On: Các nội dung nằm ngoài Containter (ngoài đường biên của Block) sẽ bị ẩn
  * Off: Các nội dung nằm ngoài Containter (ngoài đường biên của Block) vẫn hiển thị.
  * Default: ON
* Logic drag & drop, behavior về width height khi thay đổi layout direction của block sẽ làm theo Framer
* Layout chỉ apply với các block có position auto ở trong container
* Setting Alignment của từng block sẽ thay đổi tuỳ theo layout của container
  * Nếu layout vertical: alignment setting của block sẽ là Left, Center, Right.
  * Nếu layout horizontal: alignment setting của block sẽ là Top, Middle, Bottom.

**DEFAULT STATE KHI THÊM MỚI**


* Styles:
  * Layout: mặc định Vertical, Alignment giữa, Spacing = 0.
  * Clipping Content: Off
  * Align: Giữa
  * Width = 100%
  * Height = 250px
  * Background = Màu C1
  * Border = none
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront
* Setting: Setting mặc định của data source sẽ theo [specs sau](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335#bkmrk-trong-entity-pages-%28)