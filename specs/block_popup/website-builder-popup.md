# Website builder - Popup

User có thể tạo popup để chứa nội dung bất kỳ nằm đè lên web page nhằm giúp visitor tập trung vào nội dung.

Wireframe: [Popup wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=16595%3A237206 "Popup wireframe")

Design: [Design](https://www.figma.com/file/OEoIHguXcouQpAaxI2NaGT/Website-Builder?type=design&node-id=1341-504777&mode=design&t=6ACMlYVEMruTV5kZ-11)

Test design: [link](https://docs.ocg.to/books/qa---test-design/page/web-builder---popup/13542)

Testcase: [link](https://test-hub.ocg.to/admin/th/case/?include_submodules=1&tags__pk__exact=82)

#### **Acceptance Criteria**

##### Insert Popup

* User có thể insert popup tử Insert Panel.
* Vị trí khi drop:
  * Website: Header
  * Landing: Header (trên cùng)

Popup position

* 9 vị trí: top-left, top-center, top-right, middle-left, middle-center, middle-right, bottom-left, bottom-center, bottom-right. (default: middle-center).
  * Trong đó cs 3 vị trí: Top-left, Top-center, Top-right nếu được chọn sẽ có thêm setting (push page down) giúp nội dung của page không bị popup che bằng cách đẩy page xuống (mặc định off).
    * Khi bật Push page down, Popup sẽ rộng hết màn hình (giống section), setting width lúc này apply cho container.
* Popup có z-index cao hơn sections.
* Vị trí popup so với viewport.

##### Bật tắt overlay

* Overlay là một lớp màu đen (#000000) có opacity tăng giảm được từ 0% -> 100% nằm ngay dưới popup, giúp user tập trung hơn vào nội dung trong popup. (default 24%).
* Overlay về 0% tức là không có overlay, khi này user có thể tương tác được với các nội dung khác ngoài popup.
  * Trong Website builder, khi đang selected Popup thì sẽ không trigger được vào các sections/blocks ngoài Popup.
* Click vào overlay sẽ tắt popup.

Kích thước popup

* Kích thước tối thiểu: min-width: 500px, min-height: 64px
* **Width Đối với hệ số "Px"** Min-width = 20px  Max-width resize = 1000px **Đối với hệ số "%"** Max-width = 100% VW \*\* Height\*\* **Đối với hệ số "Px"** Min-height = 64px Max height resize = 1000px **Đối với hệ số "%"** Max height = 100% VH
* **Khi chuyển từ px -> %**  popup sẽ giữ tỷ lệ và tính theo % của viewport **Chuyển từ % -> px**  Popup sẽ giữ nguyên tỷ lệ và quy đổi từ % sang px so với viewport. Tỷ lệ quy đổi quá lớn sẽ quy về = 1000px
* Khi set kích thước popup lớn hơn kích thước viewport, popup sẽ hiển thị bằng viewport.
* Khi nội dung cao hơn popup, xuất hiện thành cuộn.
* Height của popup auto hug content. Nếu user chỉnh height thì popup sẽ giữ tỷ lệ đó và content trong popup sẽ scroll

Border

* Độ dày border có 4 options: none, S, M, L (default: none)
* User có thể custom độ dày từ 0px -> 24px (default: 1px)
* Style border có 2 options: solid, dashed (default: solid)
* Border side có 7 options: all, top, bottom, left, right, top + bottom, left + right (default: all)
* User có thể chọn màu border. (default: color 5)

Shadow

* Popup shadow có 4 options: none, small, medium, large (default: Medium)

Radius

* User có thể chỉnh từ 0px -> 50px (default: 0px)

Background

* User có thể sử dụng màu hoặc ảnh làm background cho popup.

Padding

* User có thể chỉnh được padding 4 cạnh của popup.

Margin

* User có thể chỉnh được margin 4 cạnh của popup.

Popup name

* User có thể đặt tên cho popup (default: Popup).
* Tối đa 100 ký tự.

##### Trigger hiện Popup.

* Delay
  * Khi chọn option này sẽ hiện thêm setting để user chọn delay time.
  * Delay time: custom trong khoảng 0s -> 60s.
* Page scroll
  * Cuộn được bao nhiêu % so với chiều cao của page.
  * 0% -> 100%
* Exit intent (user muốn back, close tab, nhập address).
  * Desktop: vị trí chuột đi ra khỏi viewport.
  * Mobile: khi user nhấn back hoặc scroll lên.
* Customer
  * Tất cả.
  * New visitors.
  * Returning visitors.
    * Hiện thêm setting hiện với khách rời đi sau bao lâu kể từ khi rời đi:
    * Có 4 options: immediate, 1 day (24h), 1 week, custom (0 -> 30 ngày).
* Mouse click
  * User có thể click vào button/link/block để mở popup bằng cách set target cho button là Open Popup, sau đó chọn tên popup.

***\* Lưu ý:***

* _Popup chỉ hiện một lần trong một phiên truy cập website (nếu trigger là tự động hiện) _
* *Nếu là merchant preview website từ Website Builder thì Popup luôn hiện mà không bị ảnh hưởng bởi setting Customer Trigger.*
* *Khi bật Popup có overlay thì không cuộn page.*

##### Thứ tự ưu tiên nếu có nhiều popup hiện lên cùng 1 thời điểm

* Popup sẽ hiển thị ưu tiên theo thứ tự Trigger sau: Click/Exit Intent sẽ được hiển thị phía trên sau đó đến Delay, Page scroll *(Click và Exit Intent là 2 event độc lập, xảy ra cái này thì không xảy ra cái kia)*
* Popup có overlay hiện trên popup không có overlay
* Những popup hiện ra trước sẽ nằm ở trước trong layer panel

##### Trigger tắt popup cho button.

* Button trong popup sẽ có thêm setting trigger để tắt Popup.

##### Tắt Popup trong Website builder

* Ấn Back trên sidebar settings.
* Ấn Done trên quickbar settings.
* Ấn Close button trên Popup.

##### Insert block vào trong Popup

* Giống insert block vào section.

##### Edit layout của Popup

##### Save Popup to Library

Delete Popup

Popup name

* Default: Popup
* User có thể đổi tên Popup tại Settings panel.
* User có theẻ đổi icon Popup tại Settings panel.

#### Note update