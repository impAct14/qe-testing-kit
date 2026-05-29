# Product Finder

As a seller, I want my buyers, especially new visitors to have another product finding method to access products that fit their needs so that my store's conversion rate may be better

## Resource

[WF](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/Web-Builder-Wireframe?type=design&node-id=48455-121234&mode=design&t=faWA0B4IrU2u0yUW-4)

[ERD](https://www.figma.com/file/fD2zVqzXLvThHWr7ZQjZbL/ERD---Filter-and-product-finder?type=whiteboard&node-id=0%3A1&t=27uqM1Fd6xnL7tq8-1)

# Acceptance criteria

* User có thể lựa chọn filter option trong Filter < Navigation trong dashboard để hiển thị như tiêu chí  tìm kiếm product 
  * Các filter option được chọn có thể chỉnh sửa được label text và text color của filter option (Leading message) 
    * Default: Leading message = Filter name trong Navigation < Dashboard
    * ==Mặc định luôn select value đầu tiên của filter option==
      * ==Filter option: Price không cần show giá trị default==
  * User khi chọn filter options thì cần chọn luôn filter values họ muốn hiển thị. Giới hạn chỉ cho chọn và show ra 10 filter values
  * Các filter option có filter values sync với Navigation của dashboard. User không thể thêm, sửa, xoá các filter values trong sidebar setting của WB 
    * Khi user thêm bớt filter values trong dashboard thì sẽ sync tương ứng values đó vào block product finder
    * Nếu user sửa filter name trong dashboard thì phần leading message ở block product finder không bị ảnh hưởng theo
* User có thể chỉnh sửa label text của button tìm kiếm 
* User có thể design cho block product finder với các common settings như Align, width, height, background, border, opacity, radius, shadow, padding, margin
* Khi user click vào button của block thì direct họ đến trang All products mà được filter sẵn các filter values được chọn ở block product finder
* Với trường hợp all products > 5000 thì chỉ support hiển thị custom filter options do không query được default filter options.
* Block Product finder nằm trong Navigation của Insert panel.
* ==Buyer có thể chọn nhiều filter value cùng lúc nếu enable setting Multi-select==
  * ==Đối với layout step-by-step, buyer có thể bỏ qua filter option mà không select vào value nào==

    \


\

\