# Website Builder - Block - Countdown

As a user (website editor/admin), I want to add a countdown clock to countdown to a specific moment so that I can urge my customer take an action.

## Resources

* [Wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=7478%3A156774)
* [Design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=5332%3A169729)

 ![image-1659597848268.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-08/scaled-1680-/jIr7trCp9Y895O4u-image-1659597848268.png)

## Context

* User insert block countdown và thiết lập thời gian để thúc đẩy customer ra hành động trên website.
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Cấu trúc Countdown Blocks
  * Thời gian đếm ngược
    * Ngày
    * Giờ
    * Phút
    * Giây
* User có thể thay đổi màu sắc của text Number và Unit
* Font Style mặc định:
  * Number Font: Heading 4  & Color = A1 (Slot 1 trong Web/Page Style)
  * Unit Font: Paragraph 3 & Color = A1 60%
  * User có thể thay đổi Font-Family
* User có thể resize / chỉnh sửa width/height của block. Logic chỉnh sửa width, height như ảnh dưới

 ![Logic resize.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-10/scaled-1680-/9HPkfqNGspmVHIhx-logic-resize.png)

**SETTING**

 ![image-1658465858090.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-07/scaled-1680-/boxfTtKyZuCa6wqr-image-1658465858090.png)

**SIDE BAR SETTING**

Thiết lập đếm ngược

* Exact time:
  * Mặc định sẽ lựa chọn ngày, giờ, phút, giây ở thời điểm hiện tại.
  * User lựa chọn Ngày và Giờ xác định đến từng giây bằng Time picker của hệ thống
  * Nếu User chỉ chọn Ngày thì đếm ngược từ 00:00:00s của ngày được chọn.
  * Thời gian đếm ngược hiển thị và tính theo Location Time của End-User.
  * Khi đồng hồ đếm ngược kết thúc thì hiển thị giá trị mặc định: 00:00:00:00
  * User không thể chọn được ngày trong quá khứ.
* Custom:
  * User tự nhập số Giờ và Phút
    * Giá trị mặc định của giờ và phút là 23:59.
    * User chỉ có thể nhâp số nguyên dương tối đa 4 chữ số. User không thể nhập nhiều hơn 4 chữ số.
    * Sau khi user nhập giờ và phút thì tự động convert thành ngày:
      * Nếu số ngày lớn hơn 1 thì hiển thị ngày
      * Nếu user nhập giờ < 24 thì tự động hide ngày ở block, tự động điều chỉnh lại block để căn nội dung center theo chiều dài.
  * User có thể select 1 trong 2 setting reset:
    * Restart when Page loaded: Countdown luôn bắt đầu khi End-user truy cập vào Page
    * Restart when countdown end: Countdown bắt đầu lại sau khi kết thúc
* Khi user chuyển từ thiết lập đếm ngược từ exact time sang custom và ngược lại thì cần nhớ giá trị set up trước đó.
* Sau khi user thiết lập xong thì countdown sẽ bắt đầu đếm ngược ở bên webfront preview trong vòng 0.3s.

**DEFAULT STATE KHI THÊM MỚI**


* Những settings mặc định khi thêm mới Block:
  * Number Color: Màu \[5\]
  * Unit Color: Màu \[5\]
  * Width = Auto
  * Height = Auto
  * Background = none
  * Border = none, tuy nhiên màu mặc định là màu C4.
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront
  * Type Custom
  * Hour: 2
  * Minutes: Blank
  * Restart when: Page Loaded