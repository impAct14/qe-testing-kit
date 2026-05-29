# Upload and purchase paid theme

As a theme designer, I want to set pricing for my theme and upload it to theme store, so that I can make money from theme

As a merchant, I want to purchase paid theme, so that i can save time set up my storefront 

## Resources

* Account template design: __[designteam@beeketing.net](mailto:designteam@beeketing.net)__
* Guide build và publish theme: __[Build template in Website Builder - Google Docs](https://docs.google.com/document/d/1k83dRessaJ4ICzEogu7_F3GKxukUBNb1G24epSekxBs/edit?pli=1&tab=t.0)__
* Wireframe: __<https://www.figma.com/design/HcVc1H489L995ZV3VkZiXO/ShopBase-Dashboard-(wireframe)?node-id=28975-5860&t=19Hndo12Uzy5urbx-1>__ 
* Feature review docs: <https://docs.google.com/document/d/1eu0NbBC9lV3mlncdUAGu6bfvMyCBqGJahGeOLQZNOqU/edit?usp=sharing>
* Design <https://www.figma.com/design/LtnwFZDaVWKoeAkyiyhScf/ShopBase-Dashboard-(design)?node-id=29310-10425&t=eyM6gVr6mzSSTFzm-11>

## Flows, Scenarios (optional)

### Có 3 flow chính cần làm


1. Cho store template set pricing trên mỗi theme

   
   1. Current: vào store webbase.onshopbase.com để quản lý template
2. Trừ tiền vào balance user khi mua theme
3. Tracking

   
   1. Cho phép PM + Rev team query đc các store đang sử dụng theme nào

## Acceptance Criteria

### 1. Cho phép PD upload và set up giá cho theme

**WEB TEMPLATE**

Current flow như cũ: Vào store WEBBASE > Online store > Edit library > Click vào edit info theme 

 ![](attachments/63e740d3-a719-409f-93f3-6c77b3489c81.png)

Tại pop up edit theme:

* Thay đổi field Selling type sang Business type
* Thêm option set Price
  * Free (mặc định) -→ đối với các theme đã live trc feature này thì mặc định select FREE
  * Paid: cho phép PD set giá theo USD
    * Giá phải > 0
    * Nhập và hiển thị tới số thập phân thứ 2, ví dụ $99.99

### 2. Cho phép merchant view và purchase theme

* Tại màn browse template (cả trong admin dashboard lẫn website <https://templates.shopbase.com/>)
  * Thêm filter FREE, PAID
  * Show giá của mỗi template
* User có thể preview và apply theme như bình thường
* Khi apply 1 paid theme, theme này sẽ hiển thị trong admin là 1 THEME TRIAL
  * User không thể publish theme trial
  * User không thể: rename, duplicate, edit language, save as template, mark as public/private như theme bình thường
  * User ko thể view theme ID để tránh copy theme sang 1 store khác
  * User có thể dùng WB để customize theme và preview
* ==User có thể customize theme trial nhưng không thể và cần ẩn các action sau==
  * ==Save page as template==
  * ==Copy section / block==
  * ==Save section / block as template==
* Để unlock các chức năng trên, user cần mua theme
  * Khi ấn BUY, show pop up confirm purchase gồm các thông tin theme name, giá thành
  * Khi thanh toán thành công, số tiền trừ ngay vào balance của seller 
* Các theme đc apply ở trạng thái trial vẫn sẽ bị update giá bán 

### 3. Transaction purchase

* Invoice name và detail giống nhau: Purchase theme {template_name} 
* Thực hiện transaction OUT vào tài khoản available to payout, vào đúng funding source tùy vào loại store là SB PLB PB
* Khi balance ko đủ số dư, tiếp tục charge như thường - xử lý theo flow balance âm sẵn có

### 4. Purchase theme thành công

Khi đã mua theme, tại admin > online store, hiển thị theme này như 1 theme bthg, user ko bị giới hạn các tính năng như khi là theme trial

User có thể publish theme, save as template và share template ID như thường

Theme store:

* ==Lưu trạng thái purchase theo store, theme đã mua sẽ ko show giá nữa mà có show trạng thái "purchased"==
* ==Lưu trạng thái mua theme theo storefront== 
  * ==TH user có nhiều storefront thì sẽ phải mua lại cho 1 storefront khác (seller có thể tự workaround bằng cách share template ID do vẫn allow share như thường, nhưng về hệ thống thì theme ở storefront khác sẽ ko tự về trạng thái purchased)==

  \

### 5. Data tracking

* Cho phép PM + Rev team monitor các shop đang sử dụng theme nào 
* Tạo metabase table view mới, hoặc add thêm info về theme vào database redshift
  * *(Dev có thể check thêm với DA)*

## Note (optional)

### 

## Risks (to be monitor)

* Seller có thể mua theme 1 lần và share theme này cho các store khác

## Ideas for next updates

### 1. Update version theme (như cũ)

* PD có thể sửa/ update template gốc
  * Các update này sẽ đc sync vào theme trong theme store và ko sync vào theme seller đã apply → Hạn chế này khiến seller ko đc cập nhật version mới nhất của theme → note for future consideration

### 2. Publish được custom layout

* Khi copy paste template của store khác vào, thì ko lấy được custom layout của theme gốc


## Technical Note

!!Quality Checklist!!

* !!Viết dạng free form hoặc link tới các doc chưa technical design, note.!!
* !!Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.!!