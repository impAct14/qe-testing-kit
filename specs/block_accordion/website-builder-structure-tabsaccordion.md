# Website Builder - Structure - Tabs/Accordion

As a merchant, I want to organize complex content as tabs/accordion so that the website looks neat but still contain a lot of info for users to explore if desired.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=22930%3A317673&t=ZpLItjTylwH5HtnV-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-214183&mode=design&t=3ostMYRfxy7xTZrW-11)
* [Entity relationship](https://www.figma.com/file/5H0iCqJ1PLig69WbPh7bUB/Website-builder-R%26D?node-id=1897%3A5463&t=OOcF6ivyZAbT8zTq-1)

## Context

* Tab/Accordion là 1 loại Structure [(](https://docs.ocg.to/books/shopbase-specs/page/website-builder---structure/13706)[Spec](/doc/website-builder-structure-NuU9t8BpmI))
* Từng tab/accordion item tương đương với từng structure item, cũng chia làm 2 phần: item name & item content

## Acceptance Criteria

Follow các rule về **Insert, Drag & Drop, Size & Resize** của Structure element [(Spec).](https://docs.ocg.to/books/shopbase-specs/page/website-builder---structure/13706) Giới hạn chỉ nest tab/accordion đến max 2 level, nếu insert đến level thứ 3 -> ko cho insert, hiện erros message `You can't add a tab or accordion inside another more than 2 levels, try other block type`

##### **INTERACTION**

* Click vào item name để switch sang các item content tương ứng
  * Đồng thời focus select tab/accordion -> hiện sidebar setting & quickbar setting của tab/accordion
* User có thể double click từng item name để edit như [wireframe,](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=22799%3A316585&t=9EWVs34eDjLVyzNl-1) hiện quickbar có behavior tương tự [heading & paragraph block](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---heading-paragraph/12587)
  * Ngoài ra, trên quickbar bổ sung option Insert Icon, mặc định icon được insert nằm ở ngoài cùng bên trái trong  item name
* Click vào item content để focus -> hiện quickbar & sidebar setting của từng item
  * Sidebar setting
    * User có thể setting style: [background](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---background/12581), [border](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting---border/12580), [padding](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-padding/12583), [margin](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-margin/12584) (tương tự block)
    * User có thể setting connect datasource đến từng item content, chi tiết tại [spec](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335)
    * User có thể click Remove section để xoá item của block đồng thời xoá item đó ở list item tại Sidebar tab Content của block.
  * Quickbar setting, user có thể
    * Nhấn vào button"Edit layout", mở ra layout setting cho item content tương tự section ([spec](https://docs.ocg.to/books/shopbase-specs/page/website-builder---section/12340#bkmrk-section-layout))
    * Duplicate item:
      * Nhân bản các thiết lập và toàn bộ nội dung của item
        * Webfront view: Đặt item mới ở ngay phía dưới/ngay bên phải item cũ. Select item mới, tự động scroll đến vị trí của item đấy nằm chính giữa preview area.
      * Layers management: Layer item mới nằm ở ngay dưới layer item cũ
    * Hide item: Switcher on/off hiển thị của Item
    * Delete item -> Popup confirm -> Xóa item. Các Item được dồn tiếp từ dưới lên trên nếu tab/accordion có direction = vertical, phải sang trái nếu direction = horizontal

##### **SETTING**

**SIDEBAR SETTING**

* Tab & Accordion về mặt UI là 2 block, nhưng về technical thì là 1 block
* User có thể setting block với Display = Tab/Accordion. Tùy theo display mà block sẽ hiển thị các widget setting tương ứng
  * Display = Tab
    * Style
      * User có thể setting theme (light/dark)
      * User có thể setting layout
        * Direction = Horizontal (default): Các tab item name nằm ngang với nhau
          * Style: Underline (default) /Topline/Text/Box/Round/Folder
          * Tab width: Thiết lập độ rộng của các tab item name (đều nhau)
            * Tab width = fit (default). Tổng width của tất cả tab item name = width của tab
            * Tab width = custom
              * hiện slider để kéo giá trị with
              * hiện setting alighment để căn vị trí của tất cả tab item name so với tab: trái (default), phải, giữa
        * Direction = Vertical: Các tab item name nằm dọc với nhau
          * Style: Underline/Text/Box (default) /Round
          * Tab height: Thiết lập độ cao của các tab item name (đều nhau)
            * Tab height = fit (default). Tổng height của tất cả tab item name = height của tab
            * Tab height = custom
              * hiện slider để kéo giá trị height
              * hiện setting alighment để căn vị trí của tất cả tab item name so với tab: trên (default), dưới, giữa
        * \
          * \
            * ==Khi tổng width của các Tab items cộng lại > width của block==\n==Tab header sẽ có thêm Next & Previous Arrow==\n==User có thể scroll ngang = chuột hoặc swipe (mobile)==\n==Khi active tab nằm ở vị trí đầu hoặc cuối thì disable arrow button ở phía tương ứng.==
              * ==Nếu đang tại Tab header đầu tiên, tap Previous thì navigate đến Tab header cuối cùng==
              * ==Nếu đang tại Tab header cuối cùng, tap Next thì navigate đến Tab header đầu tiên==
    * Setting: Manage item
      * Setting từng card Item gồm
        * Item name (default, read only)
        * Button Duplicate item -> nhân bản card item nằm ngay phía dưới và tương tự quickbar setting ở trên
        * Button Delete item -> xóa card item, các card bên dưới đẩy lên trên và tương tự quickbar setting ở trên
        * Button Move -> nhấn giữ để sắp xếp vị trí giữa các card
        * Nhấn vào từng card item > mở ra sidebar setting & auto focus & mở ra quickbar setting của từng item content (tương tự xem chi tiết INTERACTION ở trên)
      * User click vào nút "Add item" Để thêm 1 item mới. item mới thêm có các Default setting.
      * Maximum có 10 items -> Đến Item thứ 10 thì ẩn nút "Add more"
  * Display = Accordion
    * Style
      * User có thể setting theme (light/dark)
      * User có thể setting style: line (defaul)/round
      * User có thể setting open/close icon cho tất cả các item
        * Có 4 option: None/Plus/Arrow/Chevron (default)
        * Vị trí của icon trên thanh item name: Left/Right
    * Setting
      * Tương tự tab nhưng có thêm 2 setting
        * Allow open multiple (default switch off): Allow multiple item to be opened simultaneously
        * Item default open: có thể check nhiều hoặc uncheck toàn bộ (default), số lượng các option dynamic theo phần manage item ở trên
  * Lưu các giá trị đã setting khi switch giữa 2 loại display

**QUICKBAR SETTING**

* Tương tự [Quickbar common setting của block](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571)
* Riêng Save to library as template, tab/accordion được lưu tại structure template (spec phần [library detail,](https://docs.ocg.to/books/shopbase-specs/page/website-builder---library---library-detail/12434) spec luồng [save to library](https://docs.ocg.to/books/shopbase-specs/page/website-builder---library---save-as-template/12363))

## Note

Block Accordion cũ đổi tên thành Toggle list -> update các vị trí hiển thị tên của block này trên web builder, behavior thì ko đổi. ([Spec](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---toggle-list/12734))