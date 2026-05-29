# Dashboard - Collection Detail - Edit

### **Story**

As a merchant, I want to edit collections to change their informations.

[Edit/view manual collection](https://wr8et8.axshare.com/#g=1&p=edit_manual_collections) - [Edit/view automated collection](https://wr8et8.axshare.com/#g=1&p=edit_automated_collections)

### **Acceptance criteria**

* The merchant can set to hide current collection from \`All Collections Page\` by enable the option \`Hide from All Collections Page\` in Collection Visibility block
  * Update enable/disable, the visibility status will be updated instantly in All Collections Page of storefront
* Click `View`:
  * open storefront/collection listing page in new window/tab
  * open with the Primary domain set up in [Domains](https://docs.ocg.to/apps/shopbase_backend/online_store/domains)
* Click `Create another collection`: direct to [Create collection screen](https://docs.ocg.to/apps/shopbase_backend/collections/create_collection)
* Display Products in collection with data in [Wireframe](https://www.figma.com/file/HcVc1H489L995ZV3VkZiXO/ShopBase-Dashboard-Wireframe?node-id=421%3A4247)
  * Position data: If user change position of product, auto-update position data
  * Image
  * Product title
  * Image: Display product thumbnail
  * Status:
    * Available
    * Unavailable
  * Khi hover vào từng product, hiển thị droplist cạnh \[Status value\] => click hiển thị Product availability. Product availability cấu hình ở Product detail.
    * Nếu Online shop listing pages hoặc Search Engine Bot Crawlers, Sitemap files hoặc cả 2 được checked: hiển thị option được checked.
    * Nếu không option nào được check, hiển thị message: `No option is selected. Please check Product availability configuration in Product detail.`
* Sorting product in collection:
  * Best selling: Sort by the number of selling (total Net quantity) of Product
  * Product title A-Z
  * Product title Z-A
  * Highest price
  * Lowest price
  * Newest : sort by created date time
  * Oldest: sort by created date time
  * Manually: Can drag and drop to sort
* Search engine listing preview section:
  * Edit website SEO: View [Add SEO meta data for shop's storefront](https://docs.ocg.to/apps/shopbase_backend/common_components/add_seo_meta_data_for_shop_s_storefront)
  * URL and handle: show the link with the Primary domain set up in [Domains](https://docs.ocg.to/apps/shopbase_backend/online_store/domains)
  * View more about [Handle](https://docs.ocg.to/apps/shopbase_backend/common_components/handle)
* `<del>`Warn user of unsaved changes before leaving page by \[\[[https://wr8et8.axshare.com/#g=1&p=dc_-_leave_page_popup|Leave](https://wr8et8.axshare.com/#g=1&p=dc_-_leave_page_popup%7CLeave) page popup\]`</del>`\]

Test design:

<https://docs.ocg.to/books/beespecs-archive/page/dashboard---collection/2885>

Test case:

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1474&include_submodules=1>