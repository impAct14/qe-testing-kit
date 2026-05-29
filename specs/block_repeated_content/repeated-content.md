# Repeated Content

As a user, I want to have an option to create sections with recurring content patterns like a list of logos and featured promotions and make these sections shorter on mobile, so that I can display more important content without requiring excessive scrolling.

### Resource:

* [WF](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?type=design&node-id=38578-370204&t=WR4yjeapipXTk3B6-4)
* [Prototype](https://www.figma.com/proto/sK4pE5fKKd4BrnIGsUXzNo/%5B-Prototype-%5D-Website-Builder?page-id=586%3A74550&type=design&node-id=623-84698&viewport=-3952%2C-7529%2C0.36&scaling=min-zoom&starting-point-node-id=623%3A81732 "‌")
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64379-281775&mode=design&t=3ostMYRfxy7xTZrW-11)

### Acceptance Criteria:

* User có thể kéo Repeated Content từ nhóm Layout trong Insert Panel
  * Click vào dấu cộng "Create a new section" thì sẽ mở nhóm layout trong Insert panel, trong đó có Repeated Content
* Layer từ ngoài vào trong của 1 repeated content bao gồm: Repeated Content<Item 1 (2,3,...)<Block (image, heading,...)
* User có thể drag and drop một số block khác vào repeated content
  * Bao gồm: Heading, Paragraph, Image, Icon, Button, Video, Rating, Divider
    * Nếu user kéo block không cho phép vào item từ Insert Panel thì khi kéo vào sẽ không thay đổi gì, kèm theo hiển thị message: "You can drag and drop some certain blocks into Repeated content"
  * By Default, khi kéo 1 block, giả sử block image vào 1 item nào đó của block repeated content thì tất cả item còn lại đều chứa block image
  * User chỉ có thể drag and drop để thay đổi vị trí các block trong 1 item, không thể drag and drop một block trong item này sang item khác
  * Đồng bộ tất cả style (thuộc tab design) của tất cả child block bên trong các item của repeated content
  * Không đồng bộ những setting trong tab "Content" của các block kéo vào item
* Bên tab "Content" của Repeated Content, user có thể:
  * Add số lượng item tuỳ ý: sao cho width của mỗi item đều bằng nhau và được chia đều trong repeated content
  * Remove item: Width của mỗi item còn lại bằng nhau và được chia đều trong repeated content
  * Thay đổi vị trí các item
  * User có thể chỉnh sửa tên của item, tên default là "item 1,2,3,..."
* User có thể thay đổi layout của Repeated Content. Layout gồm 2 loại:
  * Grid: Các item xếp lần lượt theo hàng ngang, xác định bởi:
    * User có thể xác định số lượng item trên 1 hàng thông qua setting "Item per row"
      * Số lượng item per row tối đa là 6 trên desktop, là 2 trên mobile
    * Số lượng hàng được xác định bằng số lượng item chia cho "Item per row"
    * Là giá trị default trên desktop và mobile
  * Slideshow: Các item được xếp vào slider
    * User có thể xác định số lượng item trên 1 slide thông qua settings "Item per slide"
      * Số lượng item per row tối đa là 6 trên desktop, là 2 trên mobile
    * Số lượng slide được xác định bằng số lượng item chia cho "Item per slide"
    * User có thể lựa chọn kiểu hiện thị lấp ló item trước và sau của các item được nhìn thấy trọn vẹn thông qua setting Show item partially
      * Item được nhìn thấy trọn vẹn là những item được tính trong "Item per slide"
    * User có thể bật tắt việc show navigation của slider thông qua 2 setting: Slide Nav (dots) và Arrows
  * User có thể select vào layer của 1 item để thay đổi
    * Layout cho content bên trong item là Horizontal và Vertical (default)
      * Align toàn bộ block trong tất cả item thông qua setting "Align items". Có 3 giá trị: Left, Center, Right
      * Spacing giữa các block bên trong item. Giá trị spacing lớn nhất có thể set là 32px
  * User có thể xác định khoảng cách giữa các item thông qua setting Spacing ở layer Repeated Content. Giá trị spacing lớn nhất có thể set là 64px
  * User có thể lựa chọn background color cho Repeated Content và cho các item
  * User có thể điều chỉnh padding, margin đồng loạt cho tất cả item thông qua việc config setting Padding, Margin ở layer của một item bất kỳ

### Ideas for next updates

User có thể ngừng sync style của 1 item với style của các item khác để style riêng cho nó (Default style khi chưa có item nào ngừng sync được xem là master)