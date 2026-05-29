# Dashboard - Collections - Create new collection

### **Story**

As a merchant, I want to have collections to create a process of discovery for my customers — which may encourage them to buy more or stumble upon products they didn't even know they wanted

[Wireframe](https://wr8et8.axshare.com/#g=1&p=create_collections)

### **Acceptance criteria**

* The merchant can set to hide current collection from \`All Collections Page\` by enable the option \`Hide from All Collections Page\` in Collection Visibility block
* Description: similar to [Create base product screen](https://docs.ocg.to/apps/shopbase_backend/products/create_base_product)
* 2 Collection types:
  * Manual collection
  * Automated collection: [Conditions for automated collections](https://docs.google.com/spreadsheets/d/1pr0UXL9pHajbXJjWL2uGGX5xaDUA9dkqS-loueRqCqs/edit#gid=0)
* Warn user of unsaved changes before leaving page by [Leave page popup](https://wr8et8.axshare.com/#g=1&p=dc_-_leave_page_popup)
* Search engine listing preview section:
* Edit website SEO: View [Add SEO meta data for shop's storefront](https://docs.ocg.to/apps/shopbase_backend/common_components/add_seo_meta_data_for_shop_s_storefront)
* Error message: [wireframe](https://wr8et8.axshare.com/#g=1&p=error_message_1)
* After creating collection:
  * Automatically add products which matches the condition to automated collections
  * User'll be directed to [Edit collection screen](https://docs.ocg.to/apps/shopbase_backend/collections/edit_collection)
* Add Collection created into navigation: Select menu to add collection:
  * WF: <https://wr8et8.axshare.com/#g=1&p=create_collections>
  * WF: <https://wr8et8.axshare.com/#g=1&p=add_collection_to_menu> Collection will be appeared as item of menu selected
* User có thể upload ảnh collection thumbnail và collection cover image
  * Trên storefront block collection list mặc định sẽ lấy ảnh collection thumbnail image
    * Nếu không có ảnh thumbnail thì sẽ tự động lấy ảnh cover
    * Trường hợp ko có cả hai thì tự động lấy ảnh của variant của product đầu tiên của collection
* Trong dashboard, User có thể sort collection by
  * Best selling: Đưa collection có tổng số purchased count của products lớn hơn lên trước (trong vòng 3 tháng gần nhất)


  * Collection title (A-Z, Z-A)
  * Creation Date (Newest first, Oldest first): ngày tạo collection
  * Most viewed (More to less, Less to more): Số lượng click vào collection
    * Kết quả sort by most viewed hiển thị khi release feature tính từ thời điểm tracking 3 tháng trước khi release
  * Product count (Low to high, High to low)
* Trong WB, user có thể quyết định hiển thị collection nào sẽ hiển thị và hiển thị như thế nào trong trang all collections
  * Default list tất cả collection xuất hiện trong trang collections
  * User có thể hiển thị collection theo các tiêu chí thông qua setting "Sort collection by"
    * Best selling
    * Alphabetically (A-Z, Z-A)
    * Creation date (oldest first, newest first) - ngày tạo collection
    * Most viewed
    * Product count (high to low, low to high)
  * User cũng thể manually lựa chọn collection nào để show trong trang Collection theo thứ tự được add vào: Collection được add trước thì hiển thị trước. Lúc này không có setting sort collection theo các tiêu chí trên 
    * User có thể search collection để tìm được collection trong danh sách

Test design:

<https://docs.ocg.to/books/beespecs-archive/page/dashboard---collection/2885>

Test case:

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1474&include_submodules=1>