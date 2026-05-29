# Rating

As a user (website editor/admin), I want to add icon rating look like star or heart shape to show my client's reviews.

## Resources

[https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=16294%3A224342](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=16294%3A224342)

[https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14293%3A296262](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14293%3A296262)

## Context

* User thêm Block Rating để hiển thị được rating, đánh giá của Client
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* User có thể kéo thả thêm mới Block Rating từ Insert Panel
* Block Rating chứa các Icon được hiển thị list 5 Icons sắp xếp nối tiếp nhau
* User có thể chọn kiểu Icon theo source trong SideBar setting
* Có 2 loại icon là Active và Inactive.
* Setting giá trị Rating = Số lượng Icon loại Active hiển thị ở Webfront
  * Các Icon loại Active sẽ hiển thị override lên các icon Inactive
* Các tương tác Drag and Drop hoặc setting style sẽ thực hiện lên cả 5 icon.
* Tương tác Resize sử dụng resize Fix Ratio. Khi resize thì width/height icon sẽ được kéo theo tỷ lệ.

**SETTING**

 ![image-1658465840050.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/ljGEI9toL4ojRh3o-image-1658465840050.png)

|    |    |
|----|----|
| **Change Icon** | -   User ấn vào nút "Change Icon" -> Pop-over ra library list các icon\n    -   Pop-over size: 330px x 400px\n    -   Lựa chọn 1 trong 3 icon: Star, Star (bo góc), Heart:\n        \n         ![image-1666243352283.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-10/scaled-1680-/TrR1sULi7p3K2Tx6-image-1666243352283.png) |
| **Color** | -   Sử dụng bộ Color Picker mặc định\n-   User Setting color của các Icon Active & Inactive\n    -   Icon Active fill = màu do User set\n    -   Icon Inactive setting fill = none, outline stroke = 2px\n    -   Default Color khi thêm mới: #EEA920 |
| **Rating** | -   User set giá trị Rating trong khoảng từ 0 - 5\n-   Giá trị Rating hiển thị ở Web Front tương ứng với số lượng Star tương ứng\n-   Giá trị Rating làm tròn đến hàng 0,5.\n-   User có thể kéo slider từ 0 - 5 với step 0,5\n-   Khi giá trị Rating lẻ 0,5 thì Active Icon sẽ hiển thị 1 nửa\n-   vd: Khi User setting giá trị Rating = 3,5 \n    \n     ![image-1666099543267.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-10/scaled-1680-/ZbmpvXL0TxD3aGrb-image-1666099543267.png) |
| **Spacing** | User có thể điều chỉnh khoảng cách (gap) của các Icon bên trong Block |

**DEFAULT STATE KHI THÊM MỚI**

* Những settings mặc định khi thêm mới Block:
  * Content Source:
    * Icon Star
    * Rating value = 4,5
  * Color: #EEA920
  * Width = 100px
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