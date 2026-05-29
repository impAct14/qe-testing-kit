# Website Builder - Block - Cart

As a merchant, I would like to have a cart indicator on my website, so that buyers can have quick access to items they intend to purchase and manage them easily.

## Resources

* Wireframes
  * [Add block](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=18944%3A281248&t=c9RT8KfUcCR4boAn-0)
  * [Cart button style](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=19009%3A282380&t=c9RT8KfUcCR4boAn-0)
  * [Mini cart style](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=20600%3A305119&t=c9RT8KfUcCR4boAn-0)
  * [Settings (with Mini cart)](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=20151%3A298316&t=c9RT8KfUcCR4boAn-0)
  * [Settings (without Mini cart)](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=20600%3A305669&t=c9RT8KfUcCR4boAn-0)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-193341&mode=design&t=2oYuM3KaprbDn2CO-11)
* [Test design](https://docs.ocg.to/books/qa---test-design/page/new-ecom---cart-block-cart-page-cart-goal/13656)

## Acceptance Criteria

* User có thể kéo Insert Cart block từ mục Navigation
* Cần có fake data để user có thể preview đầy đủ tính năng
* User có thể chỉnh sửa style cho Cart button:
  * Position của label mặc định nằm bên phải so với cart icon
  * Settings vị trí position của quantity được chọn từ 4 vị trí
    * Default = bottom right
  * Có thể sửa màu background của quantity badge bằng color picker
  * Có thể sửa màu số của quantity badge bằng color picker
  * Ngoài ra, Cart block có đủ các Style settings cơ bản của 1 block trong WB
* Trong Settings:
  * User có thể select icon hiển thị cho Cart
    * Default = Cart
  * User có thể thêm label bên cạnh icon Cart
    * Label này có key được cấu hình trong Language editor
  * User có thể cấu hình khi click block Cart thì sẽ xảy ra action gì:
    * Open Cart drawer
      * Đây là default option
    * Open Mini cart
    * Go to Cart page
    * Go to Checkout page
  * Khi user cấu hình settings Action *=* *Open Cart drawer*
    * Tự động mở luôn cart drawer bên phần preview
  * Khi user cấu hình settings Action *=* *Open Mini cart*
    * Tự động mở luôn mini cart bên phần preview
    * User có thể bật/tắt Cart goal trong mini cart
      * Default = on
    * User có thể bật/tắt Price compare trong mini cart
      * Default = on
    * User có thể bật/tắt button Remove item trong mini cart
      * Default = on
    * User có thể bật/tắt button Go to cart trong mini cart
      * Default = on
    * User có thể bật/tắt button Checkout trong mini cart
      * Default = on
    * User có thể bật/tắt Cart note trong mini cart
      * Default = on
      * Khi bật -> show text "Shipping fee calculated at checkout"
  * Khi user cấu hình settings Action = các option còn lại
    * Giữ preview ở nguyên trang hiện tại
    * Không có settings gì thêm