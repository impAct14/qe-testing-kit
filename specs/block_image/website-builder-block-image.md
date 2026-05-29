# Website Builder - Block - Image

As a user ShopBase merchant, I want to insert image and adjust it to be fit with my site so that my site look more lively.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=13600%3A202784)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64342-167751&mode=design&t=2oYuM3KaprbDn2CO-11)

 ![image.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-09/scaled-1680-/rNJoGQAjCm6dvnhB-image.png)

## Context

* User insert block image khi edit website.
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Seller có thể chỉnh sửa các [common setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) của block ảnh
* Khi user select block ảnh, nếu họ click vào block image thì mở tab Setting ở sidebar.
* Seller có thể resize block và chỉnh sửa cách hiển thị vùng nội dung của ảnh theo các setting sau:
  * Width: còn 3 unit là px, %, fill
    * Loại bỏ width: auto
  * Ratio:
    * Original: theo ratio của ảnh gốc
    * Square - 1:1
    * Portrait - 4:3
    * Landscape - 16:9
  * Height: chỉ tính theo đơn vị px
    * Ratio là Original, square, landscape thì disable setting height đi để user không sửa được.
    * Tự động tính toán height của image theo width và ratio đã chọn
  * Object fit: xác định property sets how the content of a replaced image should be resized to fit its container.
    * Fill (default): The image is resized to fill the given dimension
    * Fit: The image keeps its aspect ratio, but is resized to fit within the given dimension
  * Image position:
    * User có thể set vị trí hiển thị vùng content nhìn thấy của ảnh theo 9 option: left-top, center-top, right-top, left-center, center-center (default), right-center, left-bottom, center-bottom, right-bottom
  * Nếu ratio của ảnh set original thì không hiển thị setting object fit và image position
* Seller có thể chọn shape để mask lên ảnh:
  * Shape là hình mặt nạ của ảnh - quy định vùng ảnh sẽ hiển thị.
  * Có các option shapes. [Link shape](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=6119%3A179121)
    * Rectangle: là shape mặc định
    * Parallelogram: hình bình hành
    * Five-points Star
    * Circle: hình tròn
    * Rounded Arch
    * Horizontal Rounded Arch
    * Camber: hình chữ nhật đứng, bo tròn cạnh & góc trên
    * Top Left Curve
    * Top Right Curve
    * Bottom Left Curve
    * Bottom Right Curve
    * Trefoil Arch: hình chữ nhật đứng, bo tròn cạnh & góc trên 3 vòng cung
    * Four Petal Flower
    * Stepped Cross
    * Flower
    * Twelve-points Star
    * Window
    * Gear
    * Four-points Star
  * Khi user đổi shape thì width and height của shape sẽ tự động điều chỉnh width height để fit với width height của block (xem [wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=7497%3A157544))
  * *Nếu seller chọn shape khác rectangle, 2 style **radius & border** sẽ bị ẩn đi.*
    * Shape = rectangle, nếu seller set border và radius khác none thì border sẽ ôm sát ảnh bo góc
  * Khi user resize block thì shape cũng sẽ scale, stretch hoặc squeeze theo (xem [wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=7497%3A157544))
* Seller có thể chỉnh sửa source ảnh ([wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=4773%3A126825)):
  * TH chưa có ảnh: user có thể Upload hoặc Select from gallery.
  * TH đã có ảnh: khi user hover vào ảnh sẽ hiện 3 action: Upload, Select from gallery hoặc Remove.
  * Seller click upload thì mở trình upload ảnh trên từng hệ điều hành
    * Chỉ được upload 1 file ảnh
    * Chấp nhập các file .png, .jpg, .jpeg.
    * Kích thước file ảnh tối đa là 10MB. Hiển thị error message khi ảnh vượt quá dung lượng.
    * Show progress bar upload ảnh ở phần image preview trong quá trình upload,
    * Hiển thị feedback indicator trong quá trình upload và sau khi upload xong.
    * Update ảnh trên setting và webfront preview sau khi tải ảnh xong.
    * Ảnh được tải lên đồng thời sẽ được lưu vào gallery.
  * Seller chọn "Select from gallery" thì mở [gallery](https://docs.ocg.to/books/shopbase-specs/page/website-builder---image-gallery/12790) để seller chọn ảnh. Sau khi user insert ảnh vào thì cần update ảnh ở webfront và setting preview trong vòng 0.5s.
  * Khi seller chọn remove ảnh thì remove ảnh ở setting và webfront preview, sau đó hiển thị placeholder ở setting và webfront preview.
* Seller có thể chỉnh sửa alt text của ảnh:
  * Hover vào icon thì sẽ có tooltip: `Write a brief description of this image to improve SEO and accessibility for visually impaired customers`
  * Trường nhập văn bản, cho phép user nhập văn bản
  * Chấp nhận ký tự thường, ký tự đặc biệt và số, viết hoa viết thường
  * Tối đa 100 ký tự.
* Seller có thể chỉnh sửa event khi user click vào ảnh thông qua setting "Link". Link có 4 options:
  * Go to a page: link đến page ở website hiện tại.
  * Open a pop-up: mở 1 popup lên.
  * Go to a section: scroll tới 1 section trên trang hiện tại.
  * Open a link: mở url bên ngoài, thường sẽ hiếm gặp hơn.

|    |    |
|----|----|
| **Option** | **Mô tả** |
| Open a pop-up | -   Hiển thị setting để user chọn popup đang có.\n-   Trong trường hợp popup được chọn đã xoá thì cần remove popup đó khỏi dropdown options, chuyển popup về trạng thái mặc định. |
| Go to a section | -   Hiển thị dropdown để user chọn section đang có trên page hiện tại.\n-   Nếu section được chọn bị xoá thì cần remove section đó ra khỏi dropdown options, chuyển dropdown section về trạng thái mặc định. |
| Open a link | -   Input URL cần validate [link](https://www.regextester.com/94502).\n-   Nếu user điền link invalid thì show validation message. |

**DEFAULT STATE KHI THÊM MỚI**

* Những settings mặc định khi thêm mới Block:
  * Content Source: default image
  * Shape: Rectangle
  * Width = 50%
  * Ratio: original
  * Height = Auto
  * Border = none
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront

## Ideas for next updates