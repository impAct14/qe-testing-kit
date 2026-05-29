# Product Feed Admin Management

As an admin, I would like to customize product feed settings to help user manage and sync product data to sales channels more easily and effectively.

## Wireframe

* [Product feed list](https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9?inspect#screen=s37D6128B4B1636432195773)
* [Product feed details - Tab Info](https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9?inspect#screen=sBB136E2A5D1636432357839)
* [\[LATER\] Product feed details - Tab Settings](https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9?inspect#screen=sBB136E2A5D1636432357839)
* [Product feed details - Tab Content](https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9?inspect#screen=s55255992591636438368929)

## Acceptance Criteria

* Build a tool on Hive where admin can setup for feature product feed on Dashboard
* In product feed list management, admin can:
  * View main information of a product feed (sales channel, sync method, etc.)
  * Filter product feed by id, sales channel, sync method, etc.
* Admin can add or edit a product feed by:
  * Setting up Info
    * Name & describe the sales channel supported by the feed to show for merchants
    * Select UI to show on Dashboard
    * Define the sync method:
      * sync product data automatically via API. Whenever a new-channel feed integration is done, this method will be available for the channel
      * generate a file containing product data which merchants can use by uploading manually to sales channels
    * Set up the sync schedule for each feed:
      * Min: every 4 hours
      * Max: every 24 hours
    * Set up Limitation to ensure that the product feed can always run stably
      * 3 limit types:
        * Feed limitation: number of product feed each merchant is able to create for the sales channel
        * Variant limitation: maximum of variant number included in the product feed
        * File limitation: maximum of each file size generated in the product feed
      * Admin can select how to do when each limit is exceeded:
        * Disable sales channel in Dashboard: merchants cannot choose the sales channel to create more product feed
        * Stop when reaching limit: allow merchants to save feed settings normally, then create feed but stop whenever reaching the limit, there the feed will only contain the limited variants
        * Split into more links (applied for feed file only): allow merchants to save feed settings normarlly, then generate more than 1 links belonging to the product feed
  * \[LATER\] Setting up Settings to modify the UI in page Set up product feed on Dashboard where merchants update settings for product feed data
    * All available fields will be pre-defined by product team
    * Admin can show/hide, change position or requirement of input fields
  * Seting up Contents to define data structure in feed
    * Add a new data for feed file or remove outdated data
    * Enter data name, then map to the corresponding param to get exact data for syncing/exporting in feed
    * Select data type
    * Adjust the order of each data in feed to make it more clear for merchants

**Testcase**

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=731&include_submodules=1>

**Update feed TikTok:**

**+ Testdesign:**

<https://docs.ocg.to/books/qa---test-design/page/feed---google-merchant-center/11098>

**+ Testcase:**

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1175&include_submodules=1>