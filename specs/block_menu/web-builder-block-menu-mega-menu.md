# Web Builder - Block - Menu & Mega Menu

As a merchant, I would like to have a navigation function so that my customers can access which part I want to promote to them first

## Resources

* [ERD](https://www.figma.com/file/34xJeOlwb4o8PQvyw4s8NE/ERD---Menu?type=whiteboard&node-id=0%3A1&t=Z5tFBEOFnH4YiGIq-1)


* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=16851%3A242344&t=WxnW7579ZhNaFPYL-1) (Link to wireframe).
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64358-132334&mode=design&t=2oYuM3KaprbDn2CO-11) (Link to designs).


## Acceptance Criteria

* Merchant có thể add menu bar block và hamburger menu block từ insert panel
  * Khi Menu block được add vào Web Builder với default data để giúp merchant dễ hình dung về cách thức sử dụng
  * Default mở tab setting của block
* ==2 block này đều có thể add tới 3 item level==
* Merchant có thể add thêm menu items hoặc submenu item sử dụng sidebar
  * Có thể add submenu đến level 3
  * ==Check== [==ERD==](https://www.figma.com/file/34xJeOlwb4o8PQvyw4s8NE/ERD---Menu?type=whiteboard&node-id=0%3A1&t=Z5tFBEOFnH4YiGIq-1) ==để thấy điều kiện ràng buộc giữa các item type và việc cho phép add item level 3 và các thuộc tính riêng của từng item level==
* Merchant có thể điều chỉnh vị trí của các menu items trên sidebar bằng action drag
  * Có thể drag các menu item giữa các level khác nhau
  * Các menu item cùng level chỉ có thể thay đổi vị trí cho nhau chứ không nest được vào sub level tương ứng
  * Các item level 2 trở xuống không thể set chuyển thành level 1 item
* Với block menu bar, merchant có thể lựa chọn direction của menu là Horizontal hoặc Vertical
* Merchant có thể điều chỉnh các setting tương ứng của từng menu item & sub menu item bằng việc lựa chọn item tương ứng tại sidebar setting
  * Đối menu item ở tất cả level 1
    * Merchant có thể thiết lập các giá trị hiển thị chung sau

| Settings | Mô tả |
|----|----|
| Label | Text hiển thị của item trên storefront |
| Icon | Icon hiển thị bên cạnh tên của Menu Item, có thể để trống |
| Link | Link dẫn đến các page trong website, có thể để trống |
| New tab | Sub option cho link, nếu được enable, các link được gán cho menu item sẽ được mở trong new tab |
| Badge | Tag hiển thị theo bên cạnh menu item, có thể cấu hình theo preset Hot, New, Flashsale |
  * Đối với menu item level 1, có thêm các option sau
    * Merchant có thể lựa chọn được sub menu type giữa 2 option
      * Dropdown
        * Với giá trị này, các sub menu item (nếu có) của menu item level 1 sẽ hiển thị dạng list trong box fit với nội dung đang chứa bên trong
      * Mega menu
        * Với giá trị này, các sub menu item (nếu có) của menu item level 1 sẽ được hiển thị dạng mega menu ngay sát bên dưới Menu Block
        * Submenu có thể hiển thị full width của website hoặc hiển thị dạng box fit vừa đủ với content chứa bên trong
        * Khi submenu được hiển thị dưới dạng mega menu
          * Các sub menu item khi được add vào bên dưới menu item level 1 mặc định chiếm 1/số cột width của section
            * Sub Menu được đặt từ trái sang phải
            * Layout của Mega Menu có thể hiển thị từ 1-6 sub menu item level 2 tuỳ theo theo setting Layout đang set hiển thị layout bao nhiêu columns (Xem chi tiết setting layout bên dưới)
    * ==User có thể setup layout cho menu bar và hamburger menu thông qua==
      * ==Đối với hamburger menu, user có thể xác định layout thông qua setting Layout để xác định Items per row. Các sub item sẽ xếp vào các slot theo setting Items per row ở item level 1 này==
      * ==Đối với mega menu, user có thể xác định layout thông qua số columns, còn dạng dropdown thì không có setting này==
  * Đối với menu item level 2+, có thêm các option sau
    * Merchant có thể điều chỉnh các settings của item level 2+ gồm
      * Display as title: option này được enable sẽ thay đổi style hiển thị của Sub Menu Item trong menu (theo design)
      * Item Type: merchant có thể thay đổi type của sub menu item giữa các type:
        * Text: Sub Item chỉ hiển thị dưới dạng text
        * Product: Sub Item hiển thị sản phẩm dưới dạng card 
        * Collection: Sub Item hiển thị thông tin collection dưới dạng card
        * Image: Sub Item hiển thị dạng ảnh
      * Mỗi Item Type có các setting khác nhau
        * Text
          * Sử dụng các setting common của menu item
        * Product/Collection/Image type: 
          * Merchant có thể thay đổi layout của hiển thị vị trí image và text đối với dạng item type = {Image, Product, Collection}:
            * ~~No Image~~
            * Image Only
            * Image above text
            * Image below text
            * Image on top
            * ==Image with overlay: Text nằm trên ảnh và có lớp overlay==
            * ==User có thể config size của image với các preset: S, M, L==
            * ==User có thể show item như 1 dạng card (có thêm background, border…design tính)==
        * Product
          * Merchant có thể chọn product để hiển thị trên menu item
          * Merchant có thể thay đổi layout hiển thị của product card
          * Click vào product card sẽ chuyển hướng buyer qua trang chi tiết của sản phẩm tương ứng
        * Collection
          * Merchant có thể chọn Collection để hiển thị trên menu item
          * Click vào thumbnail của Collection hoặc tên Collection sẽ chuyển hướng buyer qua trang chi tiết của Collection tương ứng
          * Nếu item layout của menu item lv 2 là No image thì:
            *  On hover sẽ hiện item lv 3.
            * Min height = 40px
        * Imagg
          * Merchant có thể lựa chọn upload image hoặc lựa chọn image từ gallery để hiển thị menu
          * Sau khi đã upload ảnh (gọi là ảnh Gốc, merchant có thể enable option Swap image & chọn upload ảnh thứ 2 lên (gọi là ảnh Swap)
            * Khi option Swap được enable & có image được upload lên, khi buyer hover vào ảnh trên menu, ảnh Swap sẽ được hiển thị thay thế cho ảnh Gốc với hiệu ứng Fade In, khi chuột out focus thì sẽ chuyển lại ảnh Gốc
          * Merchant có thể không thêm label cho item nhưng vẫn giữ nguyên vị trí của nó trên webfront và sidebar ([use case](https://capture.dropbox.com/xZoDQ0OxL9QEXglb))
        * ==Button:==
          * ==User có thể config cho item giống như với 1 button với các setting như: background, icon, border, opacity, radius==
        * ==Account:==
          * ==Mở ra popup sign in khi user click vào== 
          * ==Nếu buyer đã login thì hiện tên account==
          * ==Nếu buyer đã logout thì hiện action là login in==
        * ==Language/Currency swicher:==
          * ==Work theo config trong Language của Website setting==
          * ==Click hiện ra popup cho phép buyer thay đổi language và currency của website==
        * ==Social media==
          * ==User có thể add các social link, detect link để hiển thị icon của social media tương ứng==
          * ==User có thể reorder thứ tự hiển thị, remove các social link này==
        * ==Custom HTML==
          * ==User có thể add đoạn code HTML==  
      * ==Việc seller chuyển đổi giữa type của của các item có thể sẽ làm cho item level 3 không được hiển thị, khi đó cần có confirmation modal thông báo cho user biết==
        * ==Logic ẩn hiện item level 3, check tại== [==ERD==](https://www.figma.com/file/34xJeOlwb4o8PQvyw4s8NE/ERD---Menu?type=whiteboard&node-id=0-1&t=RFBKBeiagICG98XN-0)
* Merchant có thể tuỳ chỉnh text của menu item level 1 và 2 theo các setting sau:
  * Font-size: preset S, M, L và customed (max 48px)
  * Uppercase: Yes or No (default: no)
  * Color

**Default data:**

* Level 1: **Shop All**
  * Backpacks (collection image)
    * School backpacks
    * Travel & hiking backpacks
    * Laptop backpacks
  * Handbags (collection image)
    * Tote bags
    * Clutch bags
    * Crossbody bags
    * Shoulder bags
  * Luggage (collection image)
    * Carry-on luggage
    * Duffel bags
    * Briefcases
  * Accessories (collection image)
    * Keychains
    * Wallets
    * Others
* Level 1: **Collections**
  * Party and outdoor (hình ảnh collection)
  * Sports and Fitness
  * Work and Business
  * School and Education
* Level 1: **Trending**
  * Level 2: New arrival (item type = collection)
  * Level 2: Must have
    * Signature
    * Best sellers
  * Level 2: On sale
    * Outlet
* Level 1: **About us**

**Migrate menu data from legacy template**

* Khi chuyển từ theme ver2 sang ver3, merchant có thể import data từ Menu đã tạo trong Navigation của dashboard sang block menu của theme ver3 trong WB
  * User cần phải chọn menu muốn migrate trước
  * Data từ menu trong Navigation sẽ được import sang thành content của menu trong tab "Content" của WB với Menu Type là Dropdown cho tất cả menu item level 1
  * User đã import data thì vẫn hiện CTA Import để user có thể thay đổi lựa chọn của mình
  * [WF](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?type=design&node-id=38740-376352&t=nvWMQ42ZtIAHXJbL-4)

## Note (optional)

* Viết thêm note để làm rõ thêm về user story.
* Cho biết những việc cần làm, những mục nào thuộc phạm vi user story và những mục nào không.
* Đưa thêm các resource link hoặc file liên quan (Plact, ERD, Mindmap)

## Ideas for next updates

Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.

* List thêm các ý tưởng và hướng phát triển tiếp theo của feature
  * Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin
* Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.